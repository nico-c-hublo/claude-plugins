"""Does an effort classifier that reads the conversation tell Opus's tier? System1Router's, as it ships.

Valkea/System1Router-effort is a 32M encoder trained on one developer's Claude Code sessions
to predict the effort a turn needs (low to max) from the prompt and the conversation before
it. Every judge scored so far read the prompt alone. This script rebuilds, for each prompt of
the corpus, the context that model was trained on from the session transcripts still on this
Mac, runs the model with and without it, and asks whether its five scores carry Opus's tier:
a linear classifier on them, trained and scored with whole sessions held out, as probe_qwen
does. Its own labels are efforts, not tiers, so its answers are never used directly, except
for one mapping fixed beforehand (low: trivial, medium: standard, high and above: hard).

The bar was set before running, the same as the probe's: 66% of Opus's tier.

    SPY=~/.cache/pignon-s1r/bin/python
    $SPY eval_s1r.py --out <training folder> --config-dir ~/.claude --config-dir <other config dir>
    $SPY eval_s1r.py --out <training folder> --limit 60     # checks the mechanics

The venv holds onnxruntime, tokenizers, numpy and rich from s1r-requirements.lock (hashes
checked). The model's three files were vetted at commit 9c9e326 and are checked against the
hashes below before loading. Python's sockets are closed to anything but this Mac from the
first line of main. The predictions file holds ids and scores, no text; the report holds
figures only.

The context is rendered as System1Router's experiments/dataset_extract.py renders it
(MIT, Valkea/System1Router at 291a882): files in play, tools used, the newest 3,000
characters of conversation, secrets redacted.
"""

import argparse
import bisect
import hashlib
import json
import os
import re
import sys
import time
from collections import Counter, defaultdict
from datetime import date, datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge_data as jd  # noqa: E402
import selective as sel  # noqa: E402
from eval_vegaml import config_home, forbid_network, pct  # noqa: E402
from probe_qwen import progress, say, summarise  # noqa: E402

MODEL = "ettin-32m-effort-v1"
MODEL_SHA256 = {
    MODEL + ".onnx": "940f313b8378af1484be58c3d9c75ed9708662ee76abfe121298615bd9f05be9",
    MODEL + ".tokenizer.json": "6c8aaa9a542084f2457eab775d4eeb51f92a70c0fd9de28d5edb0ddec3c08d30",
}
EFFORTS = ("low", "medium", "high", "xhigh", "max")
EFFORT_TIER = ("trivial", "standard", "hard", "hard", "hard")  # fixed before the run
KILL_BAR = 0.66
NGRAM_BASELINE = 0.626
LAMBDAS = (1e-4, 1e-3, 1e-2, 1e-1, 1.0)

# How far a transcript message may sit from the corpus's timestamp: with the same text,
# and with another text (a prompt the transcript wraps or rewrites).
SAME_TEXT_MS = 120_000
ANY_TEXT_MS = 2_000
CORPUS_PROMPT_CHARS = 32_000

EXPLAIN = {
    "context": "Each prompt is looked up in the session transcripts by its text and time. Everything before it "
               "in that transcript is replayed into the context the model was trained on.",
    "model": "The model reads each prompt twice: with that context, and alone. Each reading gives five scores, "
             "one per effort level.",
    "probe": "For each of five folds of sessions: a linear classifier on those scores is trained on three, its "
             "settings are picked on the fourth, and it is scored on the fifth.",
}


# ------------------------------------------------- context, as System1Router renders it

SECRETS = [
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*?-----END [A-Z ]*PRIVATE KEY-----", re.S),
    re.compile(r"\b(?:sk|pk|rk)-[A-Za-z0-9_-]{16,}"),
    re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{35}\b|\bxox[abprs]-[A-Za-z0-9-]{10,}"),
    re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}"),
    re.compile(r"(?i)\b(password|passwd|secret|token|api[_-]?key|credential)s?\b(\s*[:=]\s*)(\"[^\"]{4,}\"|'[^']{4,}'|[^\s,;]{6,})"),
]
CONTEXT_CHARS = 3000
PROMPT_CHARS = 2000


def redact(text):
    for pattern in SECRETS:
        text = pattern.sub(lambda m: (m.group(1) + m.group(2) + "[REDACTED]") if m.re.groups == 3 else "[REDACTED]", text)
    return text


def clip(text, limit):
    text = text.strip()
    return text if len(text) <= limit else text[:limit] + "…"


def render(history, files, tools):
    recent = lambda values, n: list(dict.fromkeys(reversed(values)))[:n]  # noqa: E731
    parts = []
    if files:
        parts.append("Files in play: " + ", ".join(recent(files, 8)))
    if tools:
        parts.append("Tools used: " + ", ".join(recent(tools, 10)))
    tail, size = [], 0
    for entry in reversed(history):  # only as many entries as the newest 3,000 characters need
        tail.append(entry)
        size += len(entry) + 2
        if size >= CONTEXT_CHARS:
            break
    conversation = "\n\n".join(reversed(tail))[-CONTEXT_CHARS:]
    if conversation:
        parts.append("Recent conversation:\n" + conversation)
    return redact("\n".join(parts))


def user_text(row):
    """A transcript row's typed text, or None for anything else (tool results, side chains)."""
    if row.get("type") != "user" or row.get("isSidechain") or row.get("isMeta"):
        return None
    content = (row.get("message") or {}).get("content")
    if isinstance(content, list):
        blocks = [b for b in content if isinstance(b, dict)]
        if any(b.get("type") == "tool_result" for b in blocks):
            return None
        content = "\n".join(b.get("text", "") for b in blocks if b.get("type") == "text")
    return content.strip() if isinstance(content, str) else None


def is_typed(row):
    source = row.get("promptSource")
    return (source in ("typed", "queued", "suggestion_accepted") or (source is None and row.get("entrypoint") == "cli")
            or (source == "sdk" and row.get("entrypoint") == "claude-desktop"))


def replay(lines, wanted):
    """The context before each wanted line of a transcript: {line number: text}.

    Follows dataset_extract.claude_items: the conversation starts at the first typed prompt,
    tool results are cut at 500 characters, turns at 900, tool inputs at 180.
    """
    history, files, tools, started, out = [], [], [], False, {}
    for number, line in enumerate(lines):
        if number in wanted:
            out[number] = render(history, files, tools)
            if len(out) == len(wanted):
                break
        try:
            row = json.loads(line)
        except ValueError:
            continue
        if not isinstance(row, dict) or row.get("isSidechain") or row.get("isMeta") or row.get("type") not in ("user", "assistant"):
            continue
        content = (row.get("message") or {}).get("content")
        blocks = [b for b in content if isinstance(b, dict)] if isinstance(content, list) else []
        if row["type"] == "user":
            texts = [content] if isinstance(content, str) else [b.get("text", "") for b in blocks if b.get("type") == "text"]
            if any("Request interrupted" in t for t in texts if t):
                continue
            results = [b for b in blocks if b.get("type") == "tool_result"]
            if results:
                for block in results:
                    body = block.get("content")
                    if not isinstance(body, str):
                        body = "\n".join(i.get("text", "") for i in body or [] if isinstance(i, dict))
                    history.append("Tool result:\n" + clip(body, 500))
                continue
            text = "\n".join(t for t in texts if t and not t.startswith("<")).strip()
            if text and is_typed(row):
                started = True
                history.append("User:\n" + clip(text, 900))
        elif started:
            parts = []
            for block in blocks:
                if block.get("type") == "text" and (block.get("text") or "").strip():
                    parts.append(clip(block["text"], 900))
                elif block.get("type") == "tool_use":
                    name = block.get("name", "tool")
                    tools.append(name)
                    given = block.get("input") or {}
                    target = next((given[k] for k in ("file_path", "path", "notebook_path", "filePath")
                                   if isinstance(given.get(k), str)), None) if isinstance(given, dict) else None
                    if target:
                        files.append(target)
                    parts.append("Tool %s: %s" % (name, clip(json.dumps(given, ensure_ascii=False), 180)))
            if parts:
                history.append("Assistant:\n" + "\n".join(parts))
    return out


# --------------------------------------------------------------- finding each prompt


def stamp_ms(value):
    return datetime.fromisoformat(value.replace("Z", "+00:00")).timestamp() * 1000


def index_transcripts(projects):
    """Every typed message under a projects folder, sorted by time: [(ms, text, file, line)]."""
    found = []
    for path in sorted(Path(projects).glob("*/*.jsonl")):
        with open(path, encoding="utf-8", errors="replace") as f:
            for number, line in enumerate(f):
                if '"user"' not in line:
                    continue
                try:
                    row = json.loads(line)
                    text = user_text(row) if isinstance(row, dict) else None
                    at = stamp_ms(row["timestamp"]) if text is not None else None
                except (ValueError, KeyError, TypeError, AttributeError):
                    continue
                if text is not None:
                    found.append((at, text, str(path), number))
    found.sort(key=lambda m: m[0])
    return found


def locate(text, at, messages, times):
    """Where a kept prompt sits in the transcripts: (file, line, how), or (None, None, 'none').

    'text': a message with the same text within two minutes, the nearest one. 'time': no such
    message, but one within two seconds, which is the same prompt in another wording.
    """
    text = text.strip()
    near = messages[bisect.bisect_left(times, at - SAME_TEXT_MS):bisect.bisect_right(times, at + SAME_TEXT_MS)]
    cut = len(text) >= CORPUS_PROMPT_CHARS - 1000
    same = [m for m in near if m[1] == text or (cut and m[1].startswith(text[:1000]))]
    if same:
        best = min(same, key=lambda m: abs(m[0] - at))
        return best[2], best[3], "text"
    close = [m for m in near if abs(m[0] - at) <= ANY_TEXT_MS]
    if close:
        best = min(close, key=lambda m: abs(m[0] - at))
        return best[2], best[3], "time"
    return None, None, "none"


def build_inputs(rows, config_dirs):
    """For each row: the prompt as the model reads it, as the corpus kept it, its context, and how it was found."""
    roots = {Path(d).name: Path(d) for d in config_dirs}
    indexes = {}
    for name, root in roots.items():
        messages = index_transcripts(root / "projects")
        indexes[name] = (messages, [m[0] for m in messages])
        say("   %s: %d typed messages in the transcripts" % (name, len(messages)))
    inputs, wanted = [], defaultdict(set)
    for row in rows:
        source, rest = row["id"].split("/", 1)
        item = {"prompt": clip(redact(row["text"]), PROMPT_CHARS), "text": row["text"], "context": "", "found": "none",
                "file": None, "line": None}
        try:
            kept = json.loads((roots[source] / "pignon" / "corpus" / (rest + ".json")).read_text(encoding="utf-8"))
            item["prompt"] = clip(redact(kept["text"]), PROMPT_CHARS)
            item["text"] = kept["text"]  # as kept: up to 32,000 characters
            item["file"], item["line"], item["found"] = locate(kept["text"], kept["at"], *indexes[source])
        except (OSError, ValueError, KeyError):
            item["found"] = "no corpus file"
        if item["file"]:
            wanted[item["file"]].add(item["line"])
        inputs.append(item)
    contexts = {}
    for path in progress(sorted(wanted), len(wanted), "replaying transcripts"):
        with open(path, encoding="utf-8", errors="replace") as f:
            contexts[path] = replay(f, wanted[path])
    for item in inputs:
        if item["file"]:
            item["context"] = contexts[item["file"]].get(item["line"], "")
    return inputs


# ----------------------------------------------------------------------- the model


def check_model(folder):
    for name, expected in MODEL_SHA256.items():
        digest = hashlib.sha256((Path(folder) / name).read_bytes()).hexdigest()
        if digest != expected:
            raise SystemExit("eval_s1r: %s is not the vetted file (sha256 %s)" % (name, digest))


def encode(tokenizer, prompt, context, manifest):
    """[CLS] request [SEP] newest context [SEP], as train_classifier.encode builds it."""
    limit = manifest["maxLength"]
    request = tokenizer.encode(prompt, add_special_tokens=False).ids[: limit // 3]
    tail = tokenizer.encode(context[-manifest["contextChars"]:], add_special_tokens=False).ids if context else []
    room = limit - len(request) - 3
    tail = tail[-room:] if room > 0 else []
    return [manifest["cls"], *request, manifest["sep"], *tail, manifest["sep"]]


def run_model(inputs, folder, threads):
    """Five scores per prompt, with its context and alone: ([n, 5], [n, 5], median ms)."""
    import numpy as np
    import onnxruntime as ort
    from tokenizers import Tokenizer

    check_model(folder)
    manifest = json.loads((Path(folder) / (MODEL + ".json")).read_text())
    if tuple(manifest["efforts"]) != EFFORTS:
        raise SystemExit("eval_s1r: the manifest's effort levels are not the expected five")
    tokenizer = Tokenizer.from_file(str(Path(folder) / (MODEL + ".tokenizer.json")))
    options = ort.SessionOptions()
    options.intra_op_num_threads = threads
    session = ort.InferenceSession(str(Path(folder) / (MODEL + ".onnx")), options, providers=["CPUExecutionProvider"])

    def scores(prompt, context):
        ids = np.array([encode(tokenizer, prompt, context, manifest)], dtype=np.int64)
        return session.run(None, {"input_ids": ids, "attention_mask": np.ones_like(ids)})[0][0]

    with_context, alone, timings = [], [], []
    for item in progress(inputs, len(inputs), "reading prompts"):
        t = time.perf_counter()
        with_context.append(scores(item["prompt"], item["context"]))
        timings.append(time.perf_counter() - t)
        alone.append(scores(item["prompt"], ""))
    timings.sort()
    return np.stack(with_context), np.stack(alone), 1000 * timings[len(timings) // 2]


# --------------------------------------------------------------------------- probe


def fit(X, y, w, lam, steps=1500):
    """Multinomial logistic regression with an L2 penalty, by accelerated gradient descent."""
    import numpy as np

    n, d = X.shape
    Xb = np.hstack([X, np.ones((n, 1))])
    target = np.eye(3)[y]
    penalty = np.ones((d + 1, 1))
    penalty[-1] = 0.0  # the bias is not penalised
    share = (w / w.sum())[:, None]
    step = 1.0 / (0.5 * np.linalg.eigvalsh((Xb * share).T @ Xb)[-1] + 2 * lam)
    W = np.zeros((d + 1, 3))
    ahead, momentum = W.copy(), 1.0
    for _ in range(steps):
        z = Xb @ ahead
        p = np.exp(z - z.max(1, keepdims=True))
        p /= p.sum(1, keepdims=True)
        new = ahead - step * (Xb.T @ ((p - target) * share) + 2 * lam * penalty * ahead)
        following = (1 + (1 + 4 * momentum * momentum) ** 0.5) / 2
        ahead = new + (momentum - 1) / following * (new - W)
        W, momentum = new, following
    return W


def predict(W, X):
    import numpy as np

    z = np.hstack([X, np.ones((len(X), 1))]) @ W
    p = np.exp(z - z.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


def probe(feats, rows, folds, seed):
    """Nested, cross-fitted probe, as probe_qwen's: (probs per row, choices, per-set probs, fold)."""
    import numpy as np

    y = np.array([jd.RANK[r["tier"]] for r in rows])
    balanced = jd.tier_weights(rows)
    weightings = {"plain": np.ones(len(rows)), "balanced": np.array([balanced[r["tier"]] for r in rows])}
    fold_of = jd.assign_folds(rows, folds, seed)
    fold = np.array([fold_of[r["group"]] for r in rows])
    configs = [(name, wname, lam) for name in feats for wname in weightings for lam in LAMBDAS]
    fitted = {}
    jobs = [(k, c) for k in range(folds) for c in configs]
    for k, (name, wname, lam) in progress(jobs, len(jobs), "training probes"):
        cal = (k + 1) % folds
        train = (fold != k) & (fold != cal)
        X = feats[name]
        Z = (X - X[train].mean(0)) / (X[train].std(0) + 1e-6)
        probs = predict(fit(Z[train], y[train], weightings[wname][train], lam), Z)
        held = fold == cal
        nll = float(-np.log(np.clip(probs[held, y[held]], 1e-12, None)).mean())
        fitted[(k, name, wname, lam)] = (nll, probs)
    nested, per_set, choices = [None] * len(rows), {name: [None] * len(rows) for name in feats}, []
    for k in range(folds):
        test = [i for i in range(len(rows)) if fold[i] == k]
        best = min(configs, key=lambda c: fitted[(k,) + c][0])
        choices.append({"fold": k, "features": best[0], "weighting": best[1], "lambda": best[2]})
        for i in test:
            nested[i] = fitted[(k,) + best][1][i].tolist()
        for name in feats:
            mine = min((c for c in configs if c[0] == name), key=lambda c: fitted[(k,) + c][0])
            for i in test:
                per_set[name][i] = fitted[(k,) + mine][1][i].tolist()
    return nested, choices, per_set, fold.tolist()


def auc(scores, positive):
    """The chance that a positive row outscores a negative one (ties count half)."""
    order = sorted(range(len(scores)), key=scores.__getitem__)
    ranks, i = [0.0] * len(scores), 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and scores[order[j + 1]] == scores[order[i]]:
            j += 1
        for k in range(i, j + 1):
            ranks[order[k]] = (i + j) / 2 + 1
        i = j + 1
    pos = sum(positive)
    neg = len(positive) - pos
    if not pos or not neg:
        return float("nan")
    return (sum(r for r, p in zip(ranks, positive) if p) - pos * (pos + 1) / 2) / (pos * neg)


# ---------------------------------------------------------------------------- main


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(config_home() / "pignon" / "training"), help="folder holding dataset.jsonl")
    parser.add_argument("--config-dir", action="append", help="a Claude config folder with the corpus and the transcripts (repeatable)")
    parser.add_argument("--model-dir", default=str(Path.home() / ".cache" / "pignon-s1r" / "model"))
    parser.add_argument("--threads", type=int, default=4)
    parser.add_argument("--folds", type=int, default=5)
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--limit", type=int, help="only the first N prompts: a check of the mechanics")
    args = parser.parse_args()
    forbid_network()

    import numpy as np

    out = jd.private_dir(Path(args.out) / "s1r")
    rows = jd.read_rows(Path(args.out) / "dataset.jsonl")
    if args.limit:
        rows = rows[: args.limit]
    say("System1Router's effort classifier on %d prompts from %d sessions · bar %s (n-grams %s) · network off"
        % (len(rows), len({r["group"] for r in rows}), pct(KILL_BAR), pct(NGRAM_BASELINE)))

    say("\n== Rebuild each prompt's context\n   " + EXPLAIN["context"])
    inputs = build_inputs(rows, args.config_dir or [str(config_home())])
    found = Counter(item["found"] for item in inputs)
    with_context = [i for i, item in enumerate(inputs) if item["context"]]
    say("   found by text %d · by time only %d · not found %d · with a context to read %d of %d"
        % (found["text"], found["time"], len(rows) - found["text"] - found["time"], len(with_context), len(rows)))

    say("\n== Run the model\n   " + EXPLAIN["model"])
    ctx, alone, median_ms = run_model(inputs, args.model_dir, args.threads)
    say("   %.1f ms per prompt with its context (median, %d threads)" % (median_ms, args.threads))
    jd.write_private(out / "predictions.jsonl", "".join(
        json.dumps({"id": r["id"], "found": item["found"], "context_chars": len(item["context"]),
                    "with_context": [round(float(x), 4) for x in a], "alone": [round(float(x), 4) for x in b]}) + "\n"
        for r, item, a, b in zip(rows, inputs, ctx, alone)))

    say("\n== Train and score the probes\n   " + EXPLAIN["probe"])
    feats = {"with context": ctx, "prompt alone": alone, "both": np.hstack([ctx, alone])}
    nested, choices, per_set, fold = probe(feats, rows, args.folds, args.seed)

    reference = [r["tier"] for r in rows]
    best = summarise(nested, rows)
    sets = {name: summarise(p, rows) for name, p in per_set.items()}
    on_found = {name: jd.score_tiers([sel.top_tier(p[i]) for i in with_context], [reference[i] for i in with_context])
                for name, p in per_set.items()}
    efforts = ctx.argmax(1).tolist()
    mapped = jd.score_tiers([EFFORT_TIER[e] for e in efforts], reference)
    expected = (np.exp(ctx - ctx.max(1, keepdims=True)) / np.exp(ctx - ctx.max(1, keepdims=True)).sum(1, keepdims=True)) @ np.arange(5)
    expected_alone = (np.exp(alone - alone.max(1, keepdims=True)) / np.exp(alone - alone.max(1, keepdims=True)).sum(1, keepdims=True)) @ np.arange(5)
    signal = {
        "auc_hard_with_context": auc(expected.tolist(), [t == "hard" for t in reference]),
        "auc_hard_alone": auc(expected_alone.tolist(), [t == "hard" for t in reference]),
        "auc_trivial_with_context": auc((-expected).tolist(), [t == "trivial" for t in reference]),
        "auc_trivial_alone": auc((-expected_alone).tolist(), [t == "trivial" for t in reference]),
        "efforts_by_tier": {t: dict(Counter(EFFORTS[e] for e, r in zip(efforts, reference) if r == t)) for t in jd.TIERS},
    }
    haiku = sel.haiku_score(range(len(rows)), rows)
    tiers = [sel.top_tier(p) for p in nested]
    accept, bars = sel.crossfit([max(p) for p in nested], tiers, rows, fold)
    hybrid = sel.hybrid_score(range(len(rows)), accept, tiers, rows)
    passed = best["accuracy"] >= KILL_BAR

    report = {
        "date": date.today().isoformat(), "model": MODEL, "rows": len(rows), "limited": bool(args.limit),
        "found": dict(found), "with_context": len(with_context), "median_ms": median_ms, "bar": KILL_BAR, "passed": passed,
        "probe": best, "per_feature_set": sets, "per_feature_set_where_context": on_found, "choices": choices,
        "fixed_mapping": mapped, "signal": signal, "haiku": haiku, "hybrid": hybrid,
        "hybrid_bars": {str(k): v for k, v in bars.items()},
        "always_standard": jd.score_tiers(["standard"] * len(rows), reference),
    }
    jd.write_private(out / "report.json", jd.to_json(report))

    say("\n== Results (every prompt scored by a probe that never saw its session)")
    say("   %-14s %-10s %s" % ("scores read", "all", "the %d with a context" % len(with_context)))
    for name in feats:
        say("   %-14s %-10s %s" % (name, pct(sets[name]["accuracy"]), pct(on_found[name]["accuracy"])))
    lo, hi = best["interval"]
    say("")
    say("   probe, choices made on other folds  %s  (%s to %s)" % (pct(best["accuracy"]), pct(lo), pct(hi)))
    say("   where Haiku judged: probe %s, Haiku %s" % (pct(best["on_haiku_rows"]["accuracy"]), pct(haiku["accuracy"])))
    say("   hard found %d of %d · hard sent to trivial %d · sent below Opus's tier %s"
        % (best["confusion"]["hard"]["hard"], best["hard"], best["hard_to_trivial"], pct(best["under_rate"])))
    say("   its own answer, mapped beforehand (low: trivial, medium: standard, above: hard)  %s" % pct(mapped["accuracy"]))
    say("   expected effort ranks hard above the rest: AUC %.2f with context, %.2f alone · trivial below: %.2f, %.2f"
        % (signal["auc_hard_with_context"], signal["auc_hard_alone"], signal["auc_trivial_with_context"], signal["auc_trivial_alone"]))
    say("   always standard %s · n-grams %s" % (pct(report["always_standard"]["accuracy"]), pct(NGRAM_BASELINE)))
    say("   decides alone at Haiku's level: %d of %d prompts" % (hybrid["accepted"], hybrid["n"]))
    say("   chosen per fold: %s" % ", ".join("%s/%s/%g" % (c["features"], c["weighting"], c["lambda"]) for c in choices))
    say("")
    say("Verdict: %s" % ("above the %s bar: its recipe is worth repeating on this corpus" % pct(KILL_BAR) if passed
                         else "below the %s bar as it ships" % pct(KILL_BAR)))
    if args.limit:
        say("This run used --limit: a check of the mechanics, not a result.")
    say("Wrote %s" % (out / "report.json"))


if __name__ == "__main__":
    main()
