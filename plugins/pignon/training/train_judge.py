"""Train laya-conductor on your own prompts, labelled by Opus, and score it against Haiku.

Runs on this Mac only. It reads pignon's corpus and decision log, never sends a prompt
anywhere, and writes everything it produces (the dataset, the report, a checkpoint) to a
folder only you can enter. Run it with the Python of pignon's own venv, which already
holds laya-mlx and MLX, installed from the daemon's hash-checked lock:

    PY=~/.claude/pignon/venv/bin/python
    $PY train_judge.py gather   --config-dir ~/.claude --config-dir ~/perso/.claude-perso
    $PY train_judge.py crossval      # five fine-tunes, calibration, scorecard
    $PY train_judge.py final         # only once the scorecard passes

The model reads what pignon sends it at run time: the first 400 characters of the
prompt and the context size. The lower encoder layers stay frozen. Their output is
computed once and reused, so each fine-tune trains the top layers and the decision head.
"""

import argparse
import hashlib
import importlib.util
import json
import math
import os
import random
import shutil
import statistics
import sys
import time
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge_data as jd  # noqa: E402

# The wording laya-conductor was fine-tuned on (daemon/pignon_decider/mlx_scorer.py).
# Training keeps it: the head learned to read these options.
ROLE_QUESTION = {
    "role": {
        "type": "choice",
        "instructions": "How much reasoning effort does this coding request need?",
        "criteria": {
            "smol": "trivial mechanical edit: rename, typo, format, commit message, one-liner, add import",
            "default": "normal coding: implement a well-defined feature, fix a bug with known cause, write a test",
            "slow": "hard: debug an unknown cause, architecture or design, large refactor, security review",
        },
    }
}
# The options, in the order the head scores them, and the tier each stands for.
OPTION_TIERS = ("trivial", "standard", "hard")  # smol, default, slow


def config_home():
    return Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude").expanduser()


def load_pins():
    """The checkpoint pins the daemon enforces, read from its own file."""
    path = HERE.parent / "daemon" / "pignon_decider" / "checkpoint.py"
    spec = importlib.util.spec_from_file_location("pignon_checkpoint", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.REPO, module.REVISION, module.SHA256


def sha256_of(path):
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def log(message):
    print(message, flush=True)


# ---------------------------------------------------------------------------- gather


def cmd_gather(args):
    dirs = [Path(d).expanduser() for d in (args.config_dir or [config_home()])]
    missing = [str(d) for d in dirs if not (d / "pignon").is_dir()]
    if missing:
        sys.exit("No pignon folder in: %s" % ", ".join(missing))
    rows, counts = jd.gather(dirs)
    out = jd.private_dir(args.out)
    jd.write_rows(out / "dataset.jsonl", rows)
    jd.write_private(out / "gather.json", json.dumps({"config_dirs": [str(d) for d in dirs], "counts": counts}, indent=2) + "\n")
    log("Read %d kept prompts from %d folder(s)." % (counts.get("kept", 0), len(dirs)))
    for key, label in (
        ("unreadable", "unreadable files"),
        ("unlabelled", "no answer from Opus"),
        ("keep_tier", "Opus said keep the tier"),
        ("duplicate", "exact duplicates"),
        ("short", "under %d characters" % jd.MIN_CHARS),
    ):
        if counts.get(key):
            log("  -%d %s" % (counts[key], label))
    log(
        "%d clean rows: %d trivial, %d standard, %d hard, from %d sessions."
        % (
            counts["clean"],
            counts.get("tier_trivial", 0),
            counts.get("tier_standard", 0),
            counts.get("tier_hard", 0),
            len({r["group"] for r in rows}),
        )
    )
    log("Wrote %s" % (out / "dataset.jsonl"))


# ----------------------------------------------------------------------------- model


class Judge:
    """laya-conductor split in two: a frozen bottom, run once per prompt, and a trained top."""

    def __init__(self, model_dir, train_layers):
        import laya_mlx
        import mlx.core as mx

        self.mx = mx
        self.model_dir = Path(model_dir)
        _repo, self.revision, self.pins = load_pins()
        self.agent = laya_mlx.load(
            str(self.model_dir), local_files_only=True, expected_sha256=self.pins, dtype="float32"
        )
        self.model = self.agent.model
        if self.model.parallel:
            raise SystemExit("This checkpoint uses the parallel option layout, which training does not handle.")
        layers = len(self.model.encoder.layers)
        if not 0 < train_layers <= layers:
            raise SystemExit("--train-layers must be between 1 and %d" % layers)
        self.split = layers - train_layers
        self.window = self.model.encoder.config.local_attention
        self.base_temperature = float(self.agent.temperature[0])  # qtype 0 is "choice"
        self.internal = {"role": self.agent._question("role", ROLE_QUESTION["role"])}
        self.model.freeze()
        for layer in self.model.encoder.layers[self.split:]:
            layer.unfreeze()
        for part in (self.model.encoder.final_norm, self.model.head, self.model.type_emb, self.model.scorer):
            part.unfreeze()
        self.initial = self.snapshot()

    def snapshot(self):
        from mlx.utils import tree_map

        return tree_map(lambda x: x, self.model.trainable_parameters())

    def restore(self, weights):
        self.model.update(weights)
        self.mx.eval(self.model.parameters())

    def encode(self, row):
        """Token ids and marker positions, built exactly as agent.predict builds them."""
        state = {"request": row["text"]}
        if row.get("context_tokens") is not None:
            state["context_tokens"] = row["context_tokens"]
        (item,) = self.agent._encode_state(state, ["role"], self.internal)
        if len(item["markers"]) != 3:
            raise RuntimeError("expected 3 option markers, got %d" % len(item["markers"]))
        return item

    def _masks(self, valid):
        from laya_mlx.model import attention_masks

        return attention_masks(valid, self.window)

    def bottom(self, rows, max_tokens):
        """Hidden states after the frozen layers, per row, without padding; kept in memory."""
        mx = self.mx
        items = [self.encode(r) for r in rows]
        features = [None] * len(rows)
        for batch in length_batches([len(it["ids"]) for it in items], max_tokens, shuffle=False):
            length = max(len(items[i]["ids"]) for i in batch)
            ids = [list(items[i]["ids"]) + [self.agent.tok.pad_token_id] * (length - len(items[i]["ids"])) for i in batch]
            valid = [[True] * len(items[i]["ids"]) + [False] * (length - len(items[i]["ids"])) for i in batch]
            ids, valid = mx.array(ids, dtype=mx.int32), mx.array(valid)
            masks = self._masks(valid)
            x = self.model.encoder.embeddings(ids)
            for layer in self.model.encoder.layers[: self.split]:
                x = layer(x, masks[layer.attention_type])
            mx.eval(x)
            for j, i in enumerate(batch):
                features[i] = x[j, : len(items[i]["ids"])]
        markers = [list(it["markers"]) for it in items]
        qtypes = [int(it["qtype"]) for it in items]
        return Features(features, markers, qtypes)

    def top(self, x, valid, marker_pos, qtype):
        """DecisionModel.__call__ from the first trained layer on (sequential layout)."""
        mx = self.mx
        m = self.model
        masks = self._masks(valid)
        for layer in m.encoder.layers[self.split:]:
            x = layer(x, masks[layer.attention_type])
        h = m.encoder.final_norm(x)
        h = h + m.type_emb(qtype)[:, None, :]
        h = m.head(h, valid[:, None, None, :])
        picked = h[mx.arange(h.shape[0])[:, None], marker_pos]
        return m.scorer(picked).squeeze(-1).astype(mx.float32)

    def logits(self, feats, indices, max_tokens):
        """Raw option logits for the given rows, in row order, as plain lists."""
        out = {}
        for batch in length_batches([feats.length(i) for i in indices], max_tokens, shuffle=False):
            rows = [indices[b] for b in batch]
            x, valid, marker_pos, qtype = feats.collate(rows, self.mx)
            z = self.top(x, valid, marker_pos, qtype)
            self.mx.eval(z)
            for j, i in enumerate(rows):
                out[i] = [float(v) for v in z[j].tolist()[:3]]
        return [out[i] for i in indices]

    def check_against_runtime(self, rows, feats, count=3):
        """Our split forward must give the runtime's own probabilities on the untouched model."""
        indices = list(range(min(count, len(rows))))
        ours = self.logits(feats, indices, 4096)
        for i, z in zip(indices, ours):
            state = {"request": rows[i]["text"]}
            if rows[i].get("context_tokens") is not None:
                state["context_tokens"] = rows[i]["context_tokens"]
            theirs = self.agent.predict(state, ROLE_QUESTION)["answers"]["role"]["probabilities"]
            mine = jd.softmax(z, self.base_temperature)
            gap = max(abs(a - b) for a, b in zip(mine, (theirs["smol"], theirs["default"], theirs["slow"])))
            if gap > 2e-3:
                raise SystemExit("The training forward pass disagrees with laya's runtime by %.4f; stopping." % gap)


class Features:
    """The frozen layers' output for each row, and what the top needs to finish the pass."""

    def __init__(self, hidden, markers, qtypes):
        self.hidden, self.markers, self.qtypes = hidden, markers, qtypes

    def length(self, i):
        return self.hidden[i].shape[0]

    def collate(self, rows, mx):
        length = max(self.length(i) for i in rows)
        dims = self.hidden[rows[0]].shape[1]
        padded = [
            mx.concatenate([self.hidden[i], mx.zeros((length - self.length(i), dims), dtype=self.hidden[i].dtype)])
            if self.length(i) < length
            else self.hidden[i]
            for i in rows
        ]
        x = mx.stack(padded)
        valid = mx.array([[True] * self.length(i) + [False] * (length - self.length(i)) for i in rows])
        marker_pos = mx.array([self.markers[i] for i in rows], dtype=mx.int32)
        qtype = mx.array([self.qtypes[i] for i in rows], dtype=mx.int32)
        return x, valid, marker_pos, qtype


def length_batches(lengths, max_tokens, shuffle, rng=None):
    """Index batches of similar length whose padded size stays within max_tokens."""
    order = sorted(range(len(lengths)), key=lambda i: lengths[i])
    batches, current, longest = [], [], 0
    for i in order:
        if current and max(longest, lengths[i]) * (len(current) + 1) > max_tokens:
            batches.append(current)
            current, longest = [], 0
        current.append(i)
        longest = max(longest, lengths[i])
    if current:
        batches.append(current)
    if shuffle:
        (rng or random).shuffle(batches)
    return batches


# -------------------------------------------------------------------------- training


def train(judge, feats, rows, train_idx, cal_idx, args, epochs, label, seed):
    """Fine-tunes the top from the initial weights; returns (best epoch, its weights, history)."""
    import mlx.core as mx
    import mlx.nn as nn
    import mlx.optimizers as optim

    judge.restore(judge.initial)
    weights = jd.tier_weights([rows[i] for i in train_idx])
    targets = {i: jd.soft_target(rows[i]["tier"], rows[i]["confidence"]) for i in set(train_idx) | set(cal_idx)}
    rng = random.Random(seed)
    lengths = [feats.length(i) for i in train_idx]
    steps_per_epoch = len(length_batches(lengths, args.max_tokens, shuffle=False))
    total = max(1, steps_per_epoch * epochs)
    warm = max(1, total // 10)

    def schedule(peak):
        return optim.join_schedules(
            [optim.linear_schedule(peak / 100, peak, warm), optim.cosine_decay(peak, max(1, total - warm))], [warm]
        )

    optimizer = optim.MultiOptimizer(
        [optim.AdamW(learning_rate=schedule(args.lr_head), weight_decay=0.01),
         optim.AdamW(learning_rate=schedule(args.lr_encoder), weight_decay=0.01)],
        [lambda path, _w: not path.startswith("encoder.")],
    )

    def loss_fn(model, x, valid, marker_pos, qtype, target, weight):
        z = judge.top(x, valid, marker_pos, qtype)[:, :3]
        ce = -(target * nn.log_softmax(z, axis=-1)).sum(axis=-1)
        return (ce * weight).sum() / weight.shape[0]

    loss_and_grad = nn.value_and_grad(judge.model, loss_fn)

    def cal_loss():
        if not cal_idx:
            return float("nan")
        z = judge.logits(feats, cal_idx, args.max_tokens)
        total_loss = 0.0
        for i, row in zip(cal_idx, z):
            logp = [math.log(max(p, 1e-12)) for p in jd.softmax(row)]
            ce = -sum(t * lp for t, lp in zip(targets[i], logp))
            total_loss += ce * weights[rows[i]["tier"]]
        return total_loss / len(cal_idx)

    best = (cal_loss(), 0, judge.snapshot())
    history = [{"epoch": 0, "cal_loss": best[0]}]
    started = time.time()
    for epoch in range(1, epochs + 1):
        seen, running = 0, 0.0
        for batch in length_batches(lengths, args.max_tokens, shuffle=True, rng=rng):
            idx = [train_idx[b] for b in batch]
            x, valid, marker_pos, qtype = feats.collate(idx, mx)
            target = mx.array([targets[i] for i in idx], dtype=mx.float32)
            weight = mx.array([weights[rows[i]["tier"]] for i in idx], dtype=mx.float32)
            loss, grads = loss_and_grad(judge.model, x, valid, marker_pos, qtype, target, weight)
            grads, _norm = optim.clip_grad_norm(grads, 1.0)
            optimizer.update(judge.model, grads)
            mx.eval(judge.model.trainable_parameters(), optimizer.state, loss)
            running += float(loss) * len(idx)
            seen += len(idx)
        held = cal_loss()
        history.append({"epoch": epoch, "train_loss": running / max(1, seen), "cal_loss": held})
        held_text = ", held-out loss %.3f" % held if cal_idx else ""
        log("  %s epoch %d/%d: train loss %.3f%s (%.0fs)" % (label, epoch, epochs, running / max(1, seen), held_text, time.time() - started))
        if not cal_idx or held < best[0]:
            best = (held, epoch, judge.snapshot())
    return best[1], best[2], history


def predict(judge, feats, indices, temperature, max_tokens):
    return [jd.softmax(z, temperature) for z in judge.logits(feats, indices, max_tokens)]


def calibrate(judge, feats, rows, cal_idx, max_tokens):
    z = judge.logits(feats, cal_idx, max_tokens)
    return jd.fit_temperature(z, [jd.RANK[rows[i]["tier"]] for i in cal_idx])


def summarise(probabilities, rows, indices):
    """The judge's figures over all rows, and over the rows where Haiku also answered."""
    reference = [rows[i]["tier"] for i in indices]
    with_haiku = [j for j, i in enumerate(indices) if rows[i]["haiku"]]
    return {
        "all": jd.score_probabilities(probabilities, reference),
        "on_haiku_rows": jd.score_probabilities([probabilities[j] for j in with_haiku], [reference[j] for j in with_haiku]),
    }


def setup(args):
    rows = jd.read_rows(Path(args.out) / "dataset.jsonl")
    if args.limit:
        rows = random.Random(args.seed).sample(rows, min(args.limit, len(rows)))
    model_dir = Path(args.model).expanduser()
    log("Loading laya-conductor from %s and checking it against the daemon's pins..." % model_dir)
    judge = Judge(model_dir, args.train_layers)
    started = time.time()
    log("Running the %d frozen layers over %d prompts once..." % (judge.split, len(rows)))
    feats = judge.bottom(rows, args.max_tokens)
    judge.check_against_runtime(rows, feats)
    log("  done in %.0fs; the split forward matches laya's runtime." % (time.time() - started))
    return rows, judge, feats


def cmd_crossval(args):
    rows, judge, feats = setup(args)
    fold_of = jd.assign_folds(rows, args.folds, args.seed)
    fold = [fold_of[r["group"]] for r in rows]
    everything = list(range(len(rows)))

    log("Scoring laya-conductor as it ships...")
    original = predict(judge, feats, everything, judge.base_temperature, args.max_tokens)

    test_probs = [None] * len(rows)
    folds = []
    for k in range(args.folds):
        test_idx = [i for i in everything if fold[i] == k]
        cal_idx = [i for i in everything if fold[i] == (k + 1) % args.folds]
        train_idx = [i for i in everything if fold[i] not in (k, (k + 1) % args.folds)]
        log("Run %d/%d: train %d, calibrate %d, test %d" % (k + 1, args.folds, len(train_idx), len(cal_idx), len(test_idx)))
        best_epoch, best_weights, history = train(judge, feats, rows, train_idx, cal_idx, args, args.epochs, "run %d" % (k + 1), args.seed + k)
        judge.restore(best_weights)
        temperature = calibrate(judge, feats, rows, cal_idx, args.max_tokens)
        for i, p in zip(test_idx, predict(judge, feats, test_idx, temperature, args.max_tokens)):
            test_probs[i] = p
        folds.append({"run": k + 1, "train": len(train_idx), "calibrate": len(cal_idx), "test": len(test_idx), "best_epoch": best_epoch, "temperature": temperature, "history": history})
        log("  best epoch %d, temperature %.2f" % (best_epoch, temperature))

    project_holdout = None
    projects = {}
    for r in rows:
        projects[r["project"]] = projects.get(r["project"], 0) + 1
    largest = max(projects, key=projects.get)
    if not args.skip_project_check and 0 < projects[largest] < len(rows):
        held = [i for i in everything if rows[i]["project"] == largest]
        rest = [i for i in everything if rows[i]["project"] != largest]
        cal_idx = [i for i in rest if fold[i] == 0]
        train_idx = [i for i in rest if fold[i] != 0]
        log("Unseen-project check: %d prompts from the largest project held out" % len(held))
        best_epoch, best_weights, _history = train(judge, feats, rows, train_idx, cal_idx, args, args.epochs, "unseen project", args.seed + 99)
        judge.restore(best_weights)
        temperature = calibrate(judge, feats, rows, cal_idx, args.max_tokens)
        probs = predict(judge, feats, held, temperature, args.max_tokens)
        project_holdout = jd.score_probabilities(probs, [rows[i]["tier"] for i in held])
        project_holdout["project"] = largest
    judge.restore(judge.initial)

    with_haiku = [i for i in everything if rows[i]["haiku"]]
    haiku = jd.score_tiers([rows[i]["haiku"] for i in with_haiku], [rows[i]["tier"] for i in with_haiku])
    standard = jd.score_tiers(["standard"] * len(rows), [r["tier"] for r in rows])
    trained = summarise(test_probs, rows, everything)
    shipped = summarise(original, rows, everything)
    checks = jd.scorecard(trained, haiku, project_holdout)
    report = {
        "date": date.today().isoformat(),
        "rows": len(rows),
        "sessions": len({r["group"] for r in rows}),
        "limited": bool(args.limit),
        "base": {"revision": judge.revision, "temperature": judge.base_temperature},
        "settings": {k: getattr(args, k) for k in ("folds", "epochs", "train_layers", "lr_encoder", "lr_head", "max_tokens", "seed")},
        "folds": folds,
        "trained": trained,
        "shipped": shipped,
        "haiku": haiku,
        "always_standard": standard,
        "project_holdout": project_holdout,
        "checks": checks,
        "passed": all(c["passed"] for c in checks),
    }
    out = jd.private_dir(args.out)
    jd.write_private(out / "report.json", jd.to_json(report))
    print_scorecard(report)
    log("Wrote %s" % (out / "report.json"))


def pct(x):
    return "  n/a" if x is None or (isinstance(x, float) and math.isnan(x)) else "%5.1f%%" % (100 * x)


def print_scorecard(report):
    t, s, h, a = report["trained"]["all"], report["shipped"]["all"], report["haiku"], report["always_standard"]
    log("")
    log("Picks Opus's tier, on %d prompts from %d sessions:" % (report["rows"], report["sessions"]))
    lo, hi = t["interval"]
    log("  trained laya    %s  (%s to %s)" % (pct(t["accuracy"]), pct(lo).strip(), pct(hi).strip()))
    log("  Haiku           %s  on the %d prompts it judged; trained laya there: %s" % (pct(h["accuracy"]), h["n"], pct(report["trained"]["on_haiku_rows"]["accuracy"]).strip()))
    log("  laya as shipped %s" % pct(s["accuracy"]))
    log("  always standard %s" % pct(a["accuracy"]))
    log("Hard prompts sent to trivial: trained %d of %d, Haiku %d of %d" % (t["hard_to_trivial"], t["hard"], h["hard_to_trivial"], h["hard"]))
    log("Past the 0.7 downgrade bar: %d prompts, %s right" % (t["past_bar"], pct(t["past_bar_accuracy"]).strip()))
    log("")
    for c in report["checks"]:
        log("  [%s] %s: %s (bar %s)" % ("pass" if c["passed"] else "FAIL", c["check"], pct(c["value"]).strip(), pct(c["bar"]).strip()))
    if report["limited"]:
        log("This run used --limit: a check of the mechanics, not a result.")


# ----------------------------------------------------------------------------- final


def cmd_final(args):
    import mlx.core as mx
    from mlx.utils import tree_flatten

    report_path = Path(args.out) / "report.json"
    if not report_path.is_file():
        sys.exit("No report.json yet: run crossval first.")
    report = json.loads(report_path.read_text())
    if report.get("limited"):
        sys.exit("The report comes from a --limit run; run crossval on the whole dataset first.")
    if not report["passed"] and not args.force:
        sys.exit("The scorecard did not pass; nothing to ship. (--force trains anyway, for inspection.)")
    epochs = max(1, round(statistics.median(f["best_epoch"] or 1 for f in report["folds"])))
    temperature = statistics.median(f["temperature"] for f in report["folds"])
    args.limit = None
    rows, judge, feats = setup(args)
    everything = list(range(len(rows)))
    log("Training on all %d prompts for %d epoch(s); temperature %.2f from the cross-validation." % (len(rows), epochs, temperature))
    _best, weights, _history = train(judge, feats, rows, everything, [], args, epochs, "final", args.seed)
    judge.restore(weights)
    reference = predict(judge, feats, everything, temperature, args.max_tokens)

    stamp = date.today().strftime("%Y%m%d")
    target = jd.private_dir(Path(args.out) / ("checkpoint-" + stamp))
    original = mx.load(str(judge.model_dir / "model.safetensors"))
    dtype = next(iter(original.values())).dtype
    params = {name: value.astype(dtype) for name, value in tree_flatten(judge.model.parameters())}
    mx.save_safetensors(str(target / "model.safetensors"), params)
    cfg = json.loads((judge.model_dir / "rl_agent_config.json").read_text())
    cfg["temperature"] = [temperature] + list(cfg.get("temperature", [1.0, 1.0, 1.0]))[1:]
    cfg["pignon_training"] = {
        "date": date.today().isoformat(),
        "base_revision": judge.revision,
        "rows": len(rows),
        "epochs": epochs,
        "train_layers": args.train_layers,
        "report_sha256": sha256_of(report_path),
    }
    (target / "rl_agent_config.json").write_text(json.dumps(cfg, indent=2) + "\n")
    for sub in ("encoder", "tokenizer"):
        if (target / sub).exists():
            shutil.rmtree(target / sub)
        shutil.copytree(judge.model_dir / sub, target / sub)
    pins = {name: sha256_of(target / name) for name in judge.pins}
    jd.write_private(target / "pins.json", json.dumps(pins, indent=2) + "\n")
    for path in target.rglob("*"):
        os.chmod(path, 0o700 if path.is_dir() else 0o600)

    log("Reloading the checkpoint the way the daemon does (float16, pinned) to check it...")
    import laya_mlx

    agent = laya_mlx.load(str(target), local_files_only=True, expected_sha256=pins)
    sample = random.Random(args.seed).sample(everything, min(200, len(everything)))
    agree, gap, times = 0, 0.0, []
    for i in sample:
        state = {"request": rows[i]["text"]}
        if rows[i].get("context_tokens") is not None:
            state["context_tokens"] = rows[i]["context_tokens"]
        started = time.perf_counter()
        p = agent.predict(state, ROLE_QUESTION)["answers"]["role"]["probabilities"]
        times.append(time.perf_counter() - started)
        got = [p["smol"], p["default"], p["slow"]]
        agree += max(range(3), key=got.__getitem__) == max(range(3), key=reference[i].__getitem__)
        gap = max(gap, max(abs(a - b) for a, b in zip(got, reference[i])))
    times.sort()
    p95 = times[int(0.95 * (len(times) - 1))] * 1000
    log("  same tier as in training on %d of %d prompts; largest probability gap %.3f; p95 %.0f ms" % (agree, len(sample), gap, p95))
    if agree < 0.98 * len(sample):
        log("  The float16 copy disagrees too often with the trained model: do not adopt it.")
    log("Wrote %s" % target)
    log("To try it, pin these hashes in daemon/pignon_decider/checkpoint.py and point the daemon at the folder,")
    log("then run it in shadow mode first. The weights were trained on your prompts: keep them on this Mac.")


# ------------------------------------------------------------------------------- cli


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(config_home() / "pignon" / "training"), help="private working folder")
    sub = parser.add_subparsers(dest="command", required=True)

    gather = sub.add_parser("gather", help="join the corpora with their labels into dataset.jsonl")
    gather.add_argument("--config-dir", action="append", help="a Claude config folder holding pignon/ (repeatable)")

    for name, help_text in (("crossval", "fine-tune per fold, calibrate and score"), ("final", "train on everything and write a checkpoint")):
        p = sub.add_parser(name, help=help_text)
        p.add_argument("--model", default=str(config_home() / "pignon" / "model"), help="the pinned laya-conductor folder")
        p.add_argument("--folds", type=int, default=5)
        p.add_argument("--epochs", type=int, default=3)
        p.add_argument("--train-layers", type=int, default=6, help="encoder layers trained, counted from the top")
        p.add_argument("--lr-encoder", type=float, default=2e-5)
        p.add_argument("--lr-head", type=float, default=1e-4)
        p.add_argument("--max-tokens", type=int, default=4096, help="padded tokens per batch")
        p.add_argument("--seed", type=int, default=0)
        p.add_argument("--limit", type=int, help="use only this many rows: a quick check of the mechanics")
        if name == "crossval":
            p.add_argument("--skip-project-check", action="store_true")
        else:
            p.add_argument("--force", action="store_true", help="train even if the scorecard failed")

    args = parser.parse_args(argv)
    {"gather": cmd_gather, "crossval": cmd_crossval, "final": cmd_final}[args.command](args)


if __name__ == "__main__":
    main()
