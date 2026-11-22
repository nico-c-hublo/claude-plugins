"""Score vegaml, as it ships, as pignon's judge on the corpus, with a live view of the run.

No training. vegaml (github.com/NandhaKishorM/vegaml) reads each prompt with a frozen
language model and lets a small engine settle on one of the three tiers. This script
asks it the tier of every prompt in the dataset `train_judge.py gather` wrote, caches
each answer, then answers one question: is there a share of prompts, picked by vegaml's
confidence, where it picks Opus's tier at least as often as Haiku? On those, pignon could
skip the Haiku call; the rest would go to Haiku as today.

vegaml is not in pignon's venv. Vet it first (the vetting plugin), then give it its own:

    python3 -m venv ~/.cache/pignon-vegaml && VPY=~/.cache/pignon-vegaml/bin/python
    $VPY -m pip install "vegaml==0.18.0" rich
    $VPY eval_vegaml.py run --allow-download --limit 20   # fetches the reader once, checks the mechanics
    $VPY eval_vegaml.py run                               # the whole dataset; resumes if stopped
    $VPY eval_vegaml.py score --open                      # figures again, and the HTML report

    python3 eval_vegaml.py run --fake    # the live view on a made-up judge, nothing to install

Privacy. The reader is downloaded before the dataset is opened; from then on the script
refuses any connection that is not to this Mac (a guard on Python's sockets; native code
that opens its own sockets is not covered, so the Hugging Face offline switches are set
too). Predictions, the report and the HTML page hold tiers and counts, never a prompt's
text, and are written to a folder only you can enter. The live view shows the start of
each prompt only with --show-text.
"""

import argparse
import hashlib
import html
import ipaddress
import json
import math
import os
import random
import socket
import statistics
import subprocess
import sys
import time
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge_data as jd  # noqa: E402
import selective as sel  # noqa: E402

# pignon's own tier criteria (hooks/policy.ts TIERS), so vegaml is asked what Haiku is asked.
QUESTION = {
    "tier": {
        "type": "choice",
        "instructions": "A developer sent this request to a coding agent. Which model tier should handle it?",
        "criteria": {
            "trivial": "mechanical edit, rename, one-line fix, single lookup, a question answered in a few lines",
            "standard": "localized change across a few files, routine feature or test, explaining code, running and fixing a known command",
            "hard": "multi-step investigation, debugging an unclear failure, cross-cutting design or refactor, a plan with real trade-offs",
        },
    }
}
QUESTION_HASH = hashlib.sha256(json.dumps(QUESTION, sort_keys=True).encode()).hexdigest()[:12]
READERS = {"0.8b": None, "4b": "4b", "gemma-1b": "gemma-1b"}  # vegaml.load() names
READER_LABEL = {"0.8b": "Qwen3.5-0.8B", "4b": "Qwen3.5-4B", "gemma-1b": "gemma-3-1b-it", "fake": "a made-up judge"}
HAIKU_MEDIAN_MS = 1500  # decision logs, 2026-11-22


def config_home():
    return Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude").expanduser()


# --------------------------------------------------------------------------- network


def forbid_network():
    """From here on, Python sockets may reach this Mac only (loopback or Unix sockets)."""
    real_connect, real_connect_ex = socket.socket.connect, socket.socket.connect_ex

    def check(sock, address):
        if getattr(socket, "AF_UNIX", None) is not None and sock.family == socket.AF_UNIX:
            return
        host = address[0] if isinstance(address, tuple) else str(address)
        try:
            loopback = ipaddress.ip_address(str(host).split("%")[0]).is_loopback
        except ValueError:
            loopback = False
        if not loopback:
            raise PermissionError("eval_vegaml: blocked a connection to %s while prompts are loaded" % host)

    def connect(self, address):
        check(self, address)
        return real_connect(self, address)

    def connect_ex(self, address):
        check(self, address)
        return real_connect_ex(self, address)

    socket.socket.connect = connect
    socket.socket.connect_ex = connect_ex


# ---------------------------------------------------------------------------- judges


def parse_answer(answer):
    """vegaml's answer to the tier question, as {probs, abstain, unbound, set, choice}.

    vegaml 0.18 documents `choice`, `probs` and `abstain`; the names of the conformal set
    and the unbound flag are read under the spellings its README uses, and left None if
    absent. Probabilities come as a dict keyed by option, or a list in the criteria's order.
    """
    probs = answer.get("probs", answer.get("probabilities"))
    if isinstance(probs, dict):
        p = [float(probs[t]) for t in jd.TIERS]
    elif isinstance(probs, (list, tuple)) and len(probs) == 3:
        p = [float(x) for x in probs]
    else:
        raise ValueError("no tier probabilities in vegaml's answer; its keys: %s" % ", ".join(sorted(answer)))
    total = sum(p)
    if not total > 0:
        raise ValueError("vegaml's probabilities sum to %r" % total)
    p = [x / total for x in p]
    found = answer.get("prediction_set", answer.get("set"))
    return {
        "probs": p,
        "abstain": bool(answer.get("abstain", False)),
        "unbound": bool(answer["unbound"]) if "unbound" in answer else None,
        "set": [str(x) for x in found] if isinstance(found, (list, tuple)) else None,
        "choice": answer.get("choice"),
    }


def state_of(row):
    """What vegaml reads: what laya reads (the first 400 characters and the context size)."""
    state = {"request": row["text"]}
    if row.get("context_tokens") is not None:
        state["context_tokens"] = row["context_tokens"]
    return state


class VegaJudge:
    def __init__(self, reader, device):
        import vegaml

        kw = {"device": device} if device else {}
        self.model = vegaml.load(READERS[reader], **kw)
        self.version = getattr(vegaml, "__version__", "?")

    def judge(self, row):
        out = self.model.decide(state_of(row), QUESTION)
        return parse_answer(out["answers"]["tier"])


class FakeJudge:
    """Right more often than not, unsure now and then: enough to see the live view move."""

    version = "fake"

    def judge(self, row):
        rnd = random.Random(row["id"])
        time.sleep(rnd.uniform(0.01, 0.04))
        logits = [rnd.gauss(0, 1) for _ in range(3)]
        logits[jd.RANK[row["tier"]]] += rnd.choice((0.2, 1.0, 2.5))
        p = jd.softmax(logits)
        return {"probs": p, "abstain": max(p) < 0.55, "unbound": False,
                "set": [t for t, x in zip(jd.TIERS, p) if x >= 0.2], "choice": sel.top_tier(p)}


# ------------------------------------------------------------------------ live views


PHASES = ("Load the reader", "Read the dataset", "Judge each prompt", "Score")
EXPLAIN = {
    "Load the reader": "vegaml loads a frozen language model (the reader) and its 14M-parameter decision engine. "
                       "This is the only moment the network is allowed.",
    "Read the dataset": "Each row is a prompt (its first 400 characters) with Opus's tier and, when it ran, Haiku's.",
    "Judge each prompt": "The reader reads the prompt and the three tier descriptions once; the engine places it in a "
                         "space where each tier is a well and lets it settle. Where it settles gives the probabilities; "
                         "vegaml abstains when no well clearly wins.",
    "Score": "Is there a share of prompts, picked by vegaml's confidence, where it does as well as Haiku? "
             "The bar is chosen on four folds of sessions and checked on the fifth.",
}


def pct(x):
    return "n/a" if x is None or (isinstance(x, float) and math.isnan(x)) else "%.1f%%" % (100 * x)


class PlainView:
    """Line-by-line view, used when rich is missing or the output is not a terminal."""

    def __init__(self, title, show_text):
        self.show_text = show_text
        print(title, flush=True)

    def phase(self, name, detail=""):
        print("\n== %s%s\n   %s" % (name, " · " + detail if detail else "", EXPLAIN.get(name, "")), flush=True)

    def done(self, name, detail):
        print("   done: %s" % detail, flush=True)

    def start_judging(self, total, already):
        self.total, self.t0, self.count = total, time.time(), already

    def judged(self, tally, row, prediction):
        self.count += 1
        if self.count % 25 == 0 or self.count == self.total:
            print("   %d/%d · Opus's tier %s · Haiku %s on the same prompts · abstains %s · %.0f ms median"
                  % (self.count, self.total, pct(tally.correct / tally.n), pct(_haiku(tally)),
                     pct(tally.abstained / tally.n), tally.latency(0.5)), flush=True)

    def close(self):
        pass


def _haiku(t):
    return t.haiku_correct / t.haiku_rows if t.haiku_rows else float("nan")


class RichView:
    """A live dashboard: the phases, a progress bar, running figures, the confusion matrix,
    and the last decisions."""

    TIER_STYLE = {"trivial": "green", "standard": "yellow", "hard": "red"}

    def __init__(self, title, show_text):
        from rich.console import Console
        from rich.live import Live

        self.console = Console()
        self.title = title
        self.show_text = show_text
        self.status = {p: ("pending", "") for p in PHASES}
        self.current = None
        self.tally = None
        self.progress = None
        self.live = Live(self._render(), console=self.console, refresh_per_second=6, transient=False)
        self.live.start()

    # phases
    def phase(self, name, detail=""):
        self.status[name] = ("running", detail)
        self.current = name
        self.live.update(self._render())

    def done(self, name, detail):
        self.status[name] = ("done", detail)
        self.live.update(self._render())

    # judging
    def start_judging(self, total, already):
        from rich.progress import BarColumn, MofNCompleteColumn, Progress, TextColumn, TimeElapsedColumn, TimeRemainingColumn

        self.progress = Progress(TextColumn("[bold]prompts"), BarColumn(), MofNCompleteColumn(),
                                 TextColumn("·"), TimeElapsedColumn(), TextColumn("· left"), TimeRemainingColumn())
        self.task = self.progress.add_task("judge", total=total, completed=already)

    def judged(self, tally, row, prediction):
        self.tally = tally
        self.progress.advance(self.task)
        self.live.update(self._render())

    def close(self):
        self.live.update(self._render())
        self.live.stop()

    # drawing
    def _render(self):
        from rich.console import Group
        from rich.panel import Panel
        from rich.table import Table
        from rich.text import Text

        steps = Table.grid(padding=(0, 1))
        icon = {"pending": "[dim]○[/]", "running": "[bold cyan]●[/]", "done": "[green]✓[/]"}
        for p in PHASES:
            state, detail = self.status[p]
            steps.add_row(icon[state], ("[bold]%s[/]" if state == "running" else "%s") % p, "[dim]%s[/]" % detail)
        parts = [Panel(steps, title=self.title, border_style="cyan")]
        if self.current:
            parts.append(Text(EXPLAIN.get(self.current, ""), style="italic dim"))
        if self.progress is not None:
            parts.append(self.progress)
        t = self.tally
        if t and t.n:
            figures = Table(show_header=False, box=None, padding=(0, 2))
            figures.add_row("Picks Opus's tier", "[bold]%s[/]" % pct(t.correct / t.n), "on %d prompts" % t.n)
            figures.add_row("  where Haiku also judged", "[bold]%s[/]" % pct(t.local_on_haiku_rows / t.haiku_rows) if t.haiku_rows else "n/a",
                            "Haiku: [bold]%s[/] on the same %d" % (pct(_haiku(t)), t.haiku_rows))
            figures.add_row("Abstains", pct(t.abstained / t.n),
                            "right on %s of the rest" % pct(t.kept_correct / t.kept) if t.kept else "")
            figures.add_row("Hard sent to trivial", "%d of %d" % (t.hard_to_trivial, t.hard), "pignon's bar: 2%")
            figures.add_row("Time per decision", "%.0f ms" % t.latency(0.5), "p95 %.0f ms · Haiku ~%d ms" % (t.latency(0.95), HAIKU_MEDIAN_MS))

            matrix = Table(title="Opus said (rows) · vegaml said (columns)", title_style="dim", padding=(0, 1))
            matrix.add_column("")
            for tier in jd.TIERS:
                matrix.add_column(tier, justify="right", style=self.TIER_STYLE[tier])
            for r in jd.TIERS:
                cells = []
                for p in jd.TIERS:
                    c = t.confusion[r][p]
                    cells.append(("[bold reverse] %d [/]" if r == p else "%d") % c)
                matrix.add_row("[%s]%s[/]" % (self.TIER_STYLE[r], r), *cells)

            row_grid = Table.grid(padding=(0, 4))
            row_grid.add_row(figures, matrix)
            parts.append(Panel(row_grid, title="So far", border_style="dim"))

            recent = Table(title="Last decisions", title_style="dim", expand=True, padding=(0, 1))
            recent.add_column("", width=1)
            recent.add_column("Opus")
            recent.add_column("vegaml")
            recent.add_column("p", justify="right")
            recent.add_column("set")
            recent.add_column("Haiku")
            if self.show_text:
                recent.add_column("prompt", overflow="ellipsis", no_wrap=True, ratio=1)
            for item in reversed(t.recent):
                row, pred, tier = item["row"], item["prediction"], item["tier"]
                cells = [
                    "[green]✓[/]" if item["ok"] else "[red]✗[/]",
                    "[%s]%s[/] [dim]%s[/]" % (self.TIER_STYLE[row["tier"]], row["tier"],
                                              "%.2f" % row["confidence"] if isinstance(row.get("confidence"), (int, float)) else ""),
                    "[%s]%s[/]%s" % (self.TIER_STYLE[tier], tier, " [dim](abstains)[/]" if pred.get("abstain") else ""),
                    "%.2f" % max(pred["probs"]),
                    ",".join(pred["set"]) if pred.get("set") else "",
                    row.get("haiku") or "[dim]—[/]",
                ]
                if self.show_text:
                    cells.append(row["text"].replace("\n", " ")[:120])
                recent.add_row(*cells)
            parts.append(recent)
        return Group(*parts)


def make_view(title, show_text, plain):
    if not plain and sys.stdout.isatty():
        try:
            import rich  # noqa: F401

            return RichView(title, show_text)
        except ImportError:
            print("(rich is not installed: plain output. `pip install rich` for the live view.)")
    return PlainView(title, show_text)


# ------------------------------------------------------------------------ the run


def out_dir(args):
    return Path(args.out) / "vegaml" / ("fake" if args.fake else args.reader)


def read_predictions(path):
    done = {}
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            if line.strip():
                item = json.loads(line)
                done[item["id"]] = item
    return done


def append_private(path, line):
    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_APPEND, 0o600)
    with os.fdopen(fd, "a", encoding="utf-8") as f:
        f.write(line + "\n")


def cmd_run(args):
    if not args.allow_download:
        os.environ.setdefault("HF_HUB_OFFLINE", "1")
        os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    folder = jd.private_dir(out_dir(args))
    label = READER_LABEL["fake" if args.fake else args.reader]
    view = make_view("vegaml as pignon's judge · reader %s%s" % (label, " · FAKE" if args.fake else ""), args.show_text, args.plain)
    try:
        # 1. The reader, before any prompt is in memory.
        view.phase("Load the reader", label)
        t0 = time.time()
        try:
            judge = FakeJudge() if args.fake else VegaJudge(args.reader, args.device)
        except ImportError:
            view.close()
            sys.exit("vegaml is not installed in this Python. See the top of this file for its own venv.")
        except OSError as e:
            view.close()
            sys.exit("Could not load the reader offline (%s). Run once with --allow-download." % e)
        forbid_network()
        view.done("Load the reader", "%s · vegaml %s · %.0f s · network now off" % (label, judge.version, time.time() - t0))

        # 2. The dataset.
        view.phase("Read the dataset", str(args.dataset))
        if not Path(args.dataset).exists():
            view.close()
            sys.exit("No dataset at %s: run `train_judge.py gather` first." % args.dataset)
        rows = jd.read_rows(args.dataset)
        if args.limit:
            rows = rows[: args.limit]
        meta_path = folder / "meta.json"
        meta = {"question": QUESTION_HASH, "reader": label, "dataset": str(args.dataset)}
        if meta_path.exists() and json.loads(meta_path.read_text())["question"] != QUESTION_HASH and not args.fresh:
            view.close()
            sys.exit("The cached answers were asked another question. Pass --fresh to start over.")
        if args.fresh and (folder / "predictions.jsonl").exists():
            (folder / "predictions.jsonl").unlink()
        jd.write_private(meta_path, json.dumps(meta, indent=2) + "\n")
        done = read_predictions(folder / "predictions.jsonl")
        todo = [r for r in rows if r["id"] not in done]
        view.done("Read the dataset", "%d prompts · %d already judged · %d to go" % (len(rows), len(rows) - len(todo), len(todo)))

        # 3. Judging, cached row by row so a stopped run resumes.
        view.phase("Judge each prompt")
        tally = sel.Tally()
        by_id = {r["id"]: r for r in rows}
        for item in done.values():
            if item["id"] in by_id:
                tally.add(by_id[item["id"]], item)
        view.start_judging(len(rows), len(rows) - len(todo))
        for row in todo:
            t = time.perf_counter()
            prediction = judge.judge(row)
            prediction["latency_ms"] = (time.perf_counter() - t) * 1000
            prediction["id"] = row["id"]
            append_private(folder / "predictions.jsonl", json.dumps(prediction))
            tally.add(row, prediction)
            view.judged(tally, row, prediction)
        view.done("Judge each prompt", "%d prompts · %s median" % (tally.n, "%.0f ms" % tally.latency(0.5)))

        # 4. Scoring.
        view.phase("Score")
        report = score(rows, read_predictions(folder / "predictions.jsonl"), args, label)
        view.done("Score", "report.json and report.html written")
    finally:
        view.close()
    show_report(report, folder, args)


def cmd_score(args):
    folder = out_dir(args)
    rows = jd.read_rows(args.dataset)
    if args.limit:
        rows = rows[: args.limit]
    label = READER_LABEL["fake" if args.fake else args.reader]
    report = score(rows, read_predictions(folder / "predictions.jsonl"), args, label)
    show_report(report, folder, args)


# --------------------------------------------------------------------------- scoring


def score(rows, predictions, args, label):
    rows = [r for r in rows if r["id"] in predictions]
    if not rows:
        sys.exit("No judged prompts yet: run `eval_vegaml.py run` first.")
    preds = [predictions[r["id"]] for r in rows]
    fold_of = jd.assign_folds(rows, args.folds, args.seed)
    fold = [fold_of[r["group"]] for r in rows]
    everything = list(range(len(rows)))
    reference = [r["tier"] for r in rows]

    raw = [p["probs"] for p in preds]
    calibrated, temperatures = sel.recalibrate(raw, rows, fold)
    tiers = [sel.top_tier(p) for p in calibrated]
    top = [max(p) for p in calibrated]

    zero_shot = jd.score_probabilities(raw, reference)
    recal = jd.score_probabilities(calibrated, reference)
    haiku = sel.haiku_score(everything, rows)
    on_haiku_rows = [i for i in everything if rows[i].get("haiku")]
    vega_on_haiku = jd.score_tiers([tiers[i] for i in on_haiku_rows], [reference[i] for i in on_haiku_rows])

    accept, bars = sel.crossfit(top, tiers, rows, fold)
    hybrid = sel.hybrid_score(everything, accept, tiers, rows)
    own_accept = [not p.get("abstain") for p in preds]
    own = sel.hybrid_score(everything, own_accept, [sel.top_tier(p) for p in raw], rows)
    mine = [i for i in everything if accept[i]]
    local_alone = jd.score_tiers([tiers[i] for i in mine], [reference[i] for i in mine]) if mine else None

    latencies = sorted(p["latency_ms"] for p in preds if p.get("latency_ms") is not None)
    median_ms = statistics.median(latencies) if latencies else float("nan")
    coverage = len(mine) / len(rows)
    saved = coverage * (HAIKU_MEDIAN_MS - median_ms) if latencies else float("nan")

    report = {
        "date": date.today().isoformat(),
        "reader": label,
        "fake": bool(args.fake),
        "rows": len(rows),
        "sessions": len({r["group"] for r in rows}),
        "limited": bool(args.limit),
        "question": QUESTION_HASH,
        "zero_shot": zero_shot,
        "recalibrated": recal,
        "temperatures": temperatures,
        "vega_on_haiku_rows": vega_on_haiku,
        "haiku": haiku,
        "always_standard": jd.score_tiers(["standard"] * len(rows), reference),
        "hybrid": hybrid,
        "bars": {str(k): v for k, v in bars.items()},
        "local_alone": local_alone,
        "vegaml_abstain_hybrid": own,
        "latency_ms": {"median": median_ms, "p95": latencies[int(0.95 * (len(latencies) - 1))] if latencies else float("nan")},
        "saved_ms_per_prompt": saved,
        "coverage": coverage,
        "curve": sel.curve(top, tiers, rows),
        "worth_it": hybrid["accepted"] > 0 and sel.hybrid_holds(hybrid, haiku, 1),
    }
    folder = jd.private_dir(out_dir(args))
    jd.write_private(folder / "report.json", jd.to_json(report))
    jd.write_private(folder / "report.html", html_report(report))
    return report


def show_report(report, folder, args):
    lines = []
    z, h, hy = report["zero_shot"], report["haiku"], report["hybrid"]
    lines.append("")
    lines.append("On %d prompts from %d sessions, reader %s%s:" % (report["rows"], report["sessions"], report["reader"],
                                                                 " (FAKE)" if report["fake"] else ""))
    lines.append("  vegaml as it ships   %s  (Haiku %s on the %d it judged; vegaml there %s)"
                 % (pct(z["accuracy"]), pct(h["accuracy"]), h["n"], pct(report["vega_on_haiku_rows"]["accuracy"])))
    lines.append("  always standard      %s" % pct(report["always_standard"]["accuracy"]))
    lines.append("  hard sent to trivial %d of %d (Haiku %d of %d)" % (z["hard_to_trivial"], z["hard"], h["hard_to_trivial"], h["hard"]))
    lines.append("")
    la = report["local_alone"]
    if la:
        lines.append("Decided alone, bar chosen on other folds: %d of %d prompts (%s), vegaml right on %s of them"
                     % (la["n"], report["rows"], pct(report["coverage"]), pct(la["accuracy"])))
        lines.append("  where Haiku also judged: the mixed judge %s, Haiku alone %s" % (pct(hy["accuracy"]), pct(h["accuracy"])))
        lines.append("  saves about %.0f ms per prompt on average" % report["saved_ms_per_prompt"])
    else:
        lines.append("No confidence bar lets vegaml decide alone without doing worse than Haiku.")
    lines.append("Verdict: %s" % ("worth a shadow trial" if report["worth_it"] else "not better than Haiku alone"))
    if report["limited"]:
        lines.append("This run used --limit: a check of the mechanics, not a result.")
    if report["fake"]:
        lines.append("FAKE judge: these figures mean nothing.")
    lines.append("Wrote %s" % (folder / "report.html"))
    print("\n".join(lines))
    if args.open:
        subprocess.run(["open", str(folder / "report.html")], check=False)


# ------------------------------------------------------------------------ HTML page


def html_report(r):
    """A self-contained page (no external file, no script): figures and charts, no prompt text."""
    e = html.escape

    def chart(points, haiku_acc, chosen):
        w, hgt, left, right, top_, bottom = 640, 300, 50, 20, 20, 40
        x = lambda c: left + c * (w - left - right)
        lo = 0.3
        y = lambda a: top_ + (1 - (a - lo) / (1 - lo)) * (hgt - top_ - bottom)
        def path(key):
            pts = [(p["coverage"], p[key]) for p in points if p[key] is not None and not math.isnan(p[key]) and p["coverage"] > 0]
            pts.sort()
            return "M" + " L".join("%.1f %.1f" % (x(c), y(max(lo, a))) for c, a in pts) if pts else ""
        grid = "".join('<path d="M%d %.1fH%d" class="g"/><text x="%d" y="%.1f" class="ax" text-anchor="end">%d%%</text>'
                       % (left, y(a), w - right, left - 6, y(a) + 4, a * 100) for a in (0.4, 0.6, 0.8, 1.0))
        xs = "".join('<text x="%.1f" y="%d" class="ax" text-anchor="middle">%d%%</text>' % (x(c), hgt - 18, c * 100) for c in (0, 0.25, 0.5, 0.75, 1))
        hk = '<path d="M%d %.1fH%d" class="hk"/><text x="%d" y="%.1f" class="ax">Haiku %s</text>' % (left, y(haiku_acc), w - right, left + 6, y(haiku_acc) - 6, pct(haiku_acc))
        dot = ""
        if chosen and chosen["accepted"]:
            dot = '<circle cx="%.1f" cy="%.1f" r="6" class="dot"/>' % (x(chosen["coverage"]), y(max(lo, chosen["accuracy"])))
        return ('<svg viewBox="0 0 %d %d" role="img" aria-label="Accuracy against the share of prompts vegaml decides alone">%s%s%s'
                '<path d="%s" class="l1"/><path d="%s" class="l2"/>%s'
                '<text x="%d" y="%d" class="ax" text-anchor="middle">share of prompts vegaml decides alone</text></svg>'
                % (w, hgt, grid, xs, hk, path("local_accuracy"), path("hybrid_accuracy"), dot, (w + left) // 2, hgt - 2))

    def matrix(conf, title):
        head = "".join("<th>%s</th>" % t for t in jd.TIERS)
        body = ""
        for ref in jd.TIERS:
            total = sum(conf[ref].values()) or 1
            cells = "".join('<td class="%s" style="--a:%.2f">%d</td>' % ("diag" if p == ref else "off", conf[ref][p] / total, conf[ref][p]) for p in jd.TIERS)
            body += '<tr><th class="t-%s">%s</th>%s</tr>' % (ref, ref, cells)
        return '<div class="card"><h3>%s</h3><table class="m"><tr><th>Opus ↓ / judge →</th>%s</tr>%s</table></div>' % (e(title), head, body)

    z, h, hy, own = r["zero_shot"], r["haiku"], r["hybrid"], r["vegaml_abstain_hybrid"]
    verdict = ("vegaml can decide %s of prompts alone without doing worse than Haiku: worth a shadow trial." % pct(r["coverage"])
               if r["worth_it"] else "No share of prompts where vegaml decides alone at Haiku's level: Haiku stays the judge.")
    warn = ""
    if r["fake"]:
        warn = '<p class="warn">FAKE judge: these figures only show the page.</p>'
    elif r["limited"]:
        warn = '<p class="warn">Run with --limit: a check of the mechanics, not a result.</p>'
    rows_tbl = "".join(
        "<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>" % (e(name), pct(s["accuracy"]), "%d of %d" % (s["hard_to_trivial"], s["hard"]), pct(s["under_rate"]))
        for name, s in (
            ("Haiku (on the %d it judged)" % h["n"], h),
            ("vegaml as it ships", z),
            ("vegaml, temperature refitted per fold", r["recalibrated"]),
            ("mixed: vegaml where its bar allows, else Haiku", hy),
            ("mixed: vegaml unless it abstains, else Haiku", own),
            ("always standard", r["always_standard"]),
        )
    )
    return """<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>vegaml as pignon judge</title><style>
:root{--bg:#f5f7fa;--card:#fff;--ink:#15202c;--mute:#596676;--line:#d6dce4;--a:#2c56c9;--b:#c2620a;--ok:#23875e;--mid:#b07a0c;--bad:#c03c31}
@media (prefers-color-scheme:dark){:root{--bg:#0e1319;--card:#151c24;--ink:#e4e9ef;--mute:#95a2b0;--line:#2a3541;--a:#7f9ff2;--b:#cf7a2a;--ok:#4fc292;--mid:#e2aa3d;--bad:#ee6f63}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 -apple-system,system-ui,sans-serif}
.w{max-width:880px;margin:0 auto;padding:32px 16px 64px;display:grid;gap:28px}
h1{font-size:1.8rem;margin:0}h2{font-size:1.2rem;margin:0}h3{font-size:.95rem;margin:0 0 8px}p{margin:0;max-width:68ch}
.mute{color:var(--mute)}.warn{color:var(--bad);font-weight:600}
.v{background:var(--card);border:1px solid var(--line);border-left:4px solid %s;border-radius:8px;padding:14px 16px;font-weight:600}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.tile,.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.tile b{display:block;font-size:1.6rem;font-variant-numeric:tabular-nums}.tile span{font-size:.82rem;color:var(--mute)}
table{border-collapse:collapse;width:100%%;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line)}
th{font-size:.75rem;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)}
.tbl{overflow-x:auto;background:var(--card);border:1px solid var(--line);border-radius:10px}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.m td{text-align:center}.m td.diag{background:color-mix(in srgb,var(--ok) calc(var(--a)*70%%),transparent)}
.m td.off{background:color-mix(in srgb,var(--bad) calc(var(--a)*70%%),transparent)}
.t-trivial{color:var(--ok)}.t-standard{color:var(--mid)}.t-hard{color:var(--bad)}
svg{width:100%%;height:auto}.g{stroke:var(--line)}.ax{font-size:11px;fill:var(--mute)}
.hk{stroke:var(--ink);stroke-dasharray:6 4;opacity:.6}.l1{fill:none;stroke:var(--a);stroke-width:2}.l2{fill:none;stroke:var(--b);stroke-width:2}
.dot{fill:var(--b);stroke:var(--card);stroke-width:2}
.lg{display:flex;gap:18px;flex-wrap:wrap;font-size:.85rem;color:var(--mute)}.lg i{display:inline-block;width:16px;border-top:2px solid;margin-right:6px;vertical-align:middle}
</style></head><body><div class="w">
<header style="display:grid;gap:10px"><div class="mute">pignon · local judge · %s</div><h1>vegaml as pignon's judge</h1>
<p class="mute">Reader %s, no training. %d prompts from %d sessions, labelled by Opus. Every figure below the curve is cross-fitted: what is chosen on four folds of sessions is checked on the fifth.</p>
%s<div class="v">%s</div></header>
<div class="tiles">
<div class="tile"><b>%s</b><span>vegaml picks Opus's tier, as it ships</span></div>
<div class="tile"><b>%s</b><span>Haiku, on the %d prompts it judged</span></div>
<div class="tile"><b>%s</b><span>prompts vegaml decides alone (bar from other folds)</span></div>
<div class="tile"><b>%.0f ms</b><span>vegaml per decision (median), Haiku ~%d ms</span></div>
</div>
<section style="display:grid;gap:10px"><h2>How much can vegaml take on?</h2>
<p class="mute">Raise vegaml's confidence bar and it decides fewer prompts, more of them right. The prompts under the bar go to Haiku. The orange line is that mixed judge; it is worth having where it stays at or above the dashed Haiku line. The dot is the bar chosen on other folds.</p>
<div class="card">%s<div class="lg"><span><i style="border-color:var(--a)"></i>vegaml, on the prompts it decides</span><span><i style="border-color:var(--b)"></i>mixed judge, on every prompt</span><span><i style="border-color:var(--ink);border-top-style:dashed"></i>Haiku alone</span></div></div>
</section>
<section style="display:grid;gap:10px"><h2>Every judge on the same bars</h2><div class="tbl"><table>
<tr><th>Judge</th><th>Picks Opus's tier</th><th>Hard sent to trivial</th><th>Sent below Opus's tier</th></tr>%s</table></div>
<p class="mute">pignon's bars: at most 2%% of hard prompts to trivial, at most 10%% of prompts below Opus's tier.</p></section>
<section class="two">%s%s</section>
<p class="mute" style="font-size:.8rem">Written by training/eval_vegaml.py. Holds no prompt text. Temperatures per fold: %s. Bars per fold: %s.</p>
</div></body></html>
""" % (
        "var(--ok)" if r["worth_it"] else "var(--bad)",
        e(r["date"]), e(r["reader"]), r["rows"], r["sessions"], warn, e(verdict),
        pct(z["accuracy"]), pct(h["accuracy"]), h["n"], pct(r["coverage"]),
        r["latency_ms"]["median"] if not math.isnan(r["latency_ms"]["median"]) else 0, HAIKU_MEDIAN_MS,
        chart(r["curve"], h["accuracy"], hy),
        rows_tbl,
        matrix(z["confusion"], "vegaml as it ships"), matrix(h["confusion"], "Haiku"),
        e(", ".join("%.2f" % t for t in r["temperatures"])),
        e(", ".join("—" if b is None else "%.2f" % b for b in r["bars"].values())),
    )


# ------------------------------------------------------------------------------ main


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(config_home() / "pignon" / "training"), help="private working folder")
    parser.add_argument("--dataset", help="rows from `train_judge.py gather` (default: <out>/dataset.jsonl)")
    sub = parser.add_subparsers(dest="cmd", required=True)
    for name in ("run", "score"):
        p = sub.add_parser(name)
        p.add_argument("--reader", choices=sorted(READERS), default="0.8b", help="vegaml's reader (default 0.8b)")
        p.add_argument("--fake", action="store_true", help="a made-up judge: see the view and the page, install nothing")
        p.add_argument("--limit", type=int, help="only the first N prompts: a check of the mechanics")
        p.add_argument("--folds", type=int, default=5)
        p.add_argument("--seed", type=int, default=0)
        p.add_argument("--open", action="store_true", help="open the HTML report at the end")
        if name == "run":
            p.add_argument("--device", help="mps, cpu or cuda (default: vegaml's choice)")
            p.add_argument("--allow-download", action="store_true", help="let vegaml fetch the reader, before the dataset is read")
            p.add_argument("--fresh", action="store_true", help="forget cached answers")
            p.add_argument("--show-text", action="store_true", help="show the start of each prompt in the live view")
            p.add_argument("--plain", action="store_true", help="line-by-line output instead of the live view")
    args = parser.parse_args(argv)
    args.dataset = args.dataset or str(Path(args.out) / "dataset.jsonl")
    {"run": cmd_run, "score": cmd_score}[args.cmd](args)


if __name__ == "__main__":
    main()
