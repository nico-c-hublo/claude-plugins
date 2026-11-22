"""Does a frozen Qwen3.5-0.8B hold what Opus judges on? A linear probe on its internal states.

No fine-tune. Each prompt is read once by the reader vegaml uses (already downloaded and
vetted), and its internal states are kept at three depths, averaged over the prompt and at
the last token: six feature sets. A linear classifier on them is trained and scored with
whole sessions held out. For each held-out fold, the feature set, the regularisation and
the tier weighting are chosen on another fold, so the headline figure is one honest number.

The bar was set before running: below 66% of Opus's tier (n-grams make 62.6%), a local judge
is dropped for good.

    VPY=~/.cache/pignon-vegaml/bin/python
    $VPY probe_qwen.py --out <training folder>              # extract (~2 min), then probe
    $VPY probe_qwen.py --out <training folder> --limit 60   # checks the mechanics

Offline from the start, with eval_vegaml's network guard on once the reader is loaded.
The features are derived from the prompts, so they are written to a file only you can read,
in the training folder; the report holds figures only.
"""

import argparse
import hashlib
import json
import math
import os
import sys
import time
from datetime import date
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge_data as jd  # noqa: E402
import selective as sel  # noqa: E402
from eval_vegaml import config_home, forbid_network, pct  # noqa: E402

READER = "Qwen/Qwen3.5-0.8B"
FRAME = ("A developer sent this request to a coding agent:\n\n{text}\n\n"
         "Which model tier should handle it: trivial, standard or hard? Answer:")
DEPTHS = (0.5, 0.75, 1.0)  # of the reader's layers
LAMBDAS = (1e-4, 1e-3, 1e-2, 1e-1, 1.0, 10.0)
KILL_BAR = 0.66
NGRAM_BASELINE = 0.626
FEATURES_KEY = hashlib.sha256(json.dumps([READER, FRAME, DEPTHS]).encode()).hexdigest()[:12]

EXPLAIN = {
    "extract": "The reader reads each prompt once, framed as a question about its tier. We keep its internal "
               "state at three depths, averaged over the prompt's own tokens and at the last token.",
    "probe": "For each of five folds of sessions: a linear classifier is trained on three, the best feature set, "
             "regularisation and weighting are picked on the fourth, and it is scored on the fifth.",
}


# ------------------------------------------------------------------------ display


def say(text=""):
    print(text, flush=True)


def progress(items, total, label):
    """rich's progress bar in a terminal, a line every 10% otherwise."""
    if sys.stdout.isatty():
        try:
            from rich.progress import track

            yield from track(items, total=total, description=label)
            return
        except ImportError:
            pass
    step = max(1, total // 10)
    for i, item in enumerate(items, 1):
        yield item
        if i % step == 0 or i == total:
            say("   %s %d/%d" % (label, i, total))


# --------------------------------------------------------------------- extraction


def write_private_npz(path, **arrays):
    import numpy as np

    tmp = path.with_name("." + path.name + ".tmp")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "wb") as f:
        np.savez(f, **arrays)
    os.replace(tmp, path)


def extract(rows, device, path):
    """Six feature sets per prompt, cached in `path`; returns ({name: array [n, d]}, layers)."""
    import numpy as np

    if path.exists():
        z = np.load(path, allow_pickle=False)
        if str(z["key"]) == FEATURES_KEY and list(z["ids"]) == [r["id"] for r in rows]:
            say("   features already extracted for these %d prompts: reusing %s" % (len(rows), path))
            names = [n for n in z.files if "@" in n]
            return {n: z[n] for n in names}, [int(x) for x in z["layers"]]

    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    t0 = time.time()
    tok = AutoTokenizer.from_pretrained(READER)
    model = AutoModelForCausalLM.from_pretrained(READER, dtype=torch.float32).to(device).eval()
    forbid_network()
    say("   reader loaded on %s in %.0f s · network now off" % (device, time.time() - t0))

    start = FRAME.index("{text}")
    feats, layers = {}, None
    timings = []
    with torch.inference_mode():
        for row in progress(rows, len(rows), "reading prompts"):
            text = FRAME.format(text=row["text"])
            enc = tok(text, return_tensors="pt", return_offsets_mapping=True)
            offsets = enc.pop("offset_mapping")[0].tolist()
            end = start + len(row["text"])
            span = [i for i, (a, b) in enumerate(offsets) if b > start and a < end] or list(range(len(offsets)))
            t = time.perf_counter()
            hidden = model(**{k: v.to(device) for k, v in enc.items()}, output_hidden_states=True).hidden_states
            timings.append(time.perf_counter() - t)
            if layers is None:
                n = len(hidden) - 1
                layers = sorted({max(1, round(d * n)) for d in DEPTHS})
            for layer in layers:
                h = hidden[layer][0].float()
                feats.setdefault("mean@%d" % layer, []).append(h[span].mean(0).cpu().numpy())
                feats.setdefault("last@%d" % layer, []).append(h[-1].cpu().numpy())
    feats = {k: np.stack(v) for k, v in feats.items()}
    timings.sort()
    say("   %.0f ms per prompt (median)" % (1000 * timings[len(timings) // 2]))
    write_private_npz(path, key=np.array(FEATURES_KEY), ids=np.array([r["id"] for r in rows]),
                      layers=np.array(layers), **feats)
    return feats, layers


# -------------------------------------------------------------------------- probe


def fit(X, y, w, lam):
    """Multinomial logistic regression with an L2 penalty, by L-BFGS. Returns (W, b)."""
    import torch
    import torch.nn.functional as F

    W = torch.zeros(X.shape[1], 3, dtype=X.dtype, requires_grad=True)
    b = torch.zeros(3, dtype=X.dtype, requires_grad=True)
    opt = torch.optim.LBFGS([W, b], lr=1, max_iter=300, history_size=20, line_search_fn="strong_wolfe")

    def closure():
        opt.zero_grad()
        loss = (F.cross_entropy(X @ W + b, y, reduction="none") * w).sum() / w.sum() + lam * (W * W).sum()
        loss.backward()
        return loss

    opt.step(closure)
    return W.detach(), b.detach()


def probe(feats, rows, folds, seed):
    """Nested, cross-fitted probe. Returns (probs per row, choices per fold, per-set probs)."""
    import torch

    torch.manual_seed(seed)
    y_all = torch.tensor([jd.RANK[r["tier"]] for r in rows])
    balanced = jd.tier_weights(rows)
    weightings = {
        "plain": torch.ones(len(rows), dtype=torch.float64),
        "balanced": torch.tensor([balanced[r["tier"]] for r in rows], dtype=torch.float64),
    }
    fold_of = jd.assign_folds(rows, folds, seed)
    fold = [fold_of[r["group"]] for r in rows]
    nested = [None] * len(rows)
    per_set = {name: [None] * len(rows) for name in feats}
    choices = []
    configs = [(name, wname, lam) for name in feats for wname in weightings for lam in LAMBDAS]
    jobs = [(k, c) for k in range(folds) for c in configs]
    fitted = {}
    for k, (name, wname, lam) in progress(jobs, len(jobs), "training probes"):
        cal = (k + 1) % folds
        train = [i for i in range(len(rows)) if fold[i] not in (k, cal)]
        X = torch.tensor(feats[name], dtype=torch.float64)
        mu, sd = X[train].mean(0), X[train].std(0) + 1e-6
        Z = (X - mu) / sd
        W, b = fit(Z[train], y_all[train], weightings[wname][train], lam)
        probs = torch.softmax(Z @ W + b, -1)
        cal_idx = [i for i in range(len(rows)) if fold[i] == cal]
        nll = -torch.log(probs[cal_idx, y_all[cal_idx]].clamp_min(1e-12)).mean().item()
        fitted[(k, name, wname, lam)] = (nll, probs)
    for k in range(folds):
        test = [i for i in range(len(rows)) if fold[i] == k]
        best = min(configs, key=lambda c: fitted[(k,) + c][0])
        choices.append({"fold": k, "features": best[0], "weighting": best[1], "lambda": best[2],
                        "cal_nll": fitted[(k,) + best][0]})
        for i in test:
            nested[i] = fitted[(k,) + best][1][i].tolist()
        for name in feats:
            mine = min((c for c in configs if c[0] == name), key=lambda c: fitted[(k,) + c][0])
            for i in test:
                per_set[name][i] = fitted[(k,) + mine][1][i].tolist()
    return nested, choices, per_set, fold


# --------------------------------------------------------------------------- main


def summarise(probs, rows):
    reference = [r["tier"] for r in rows]
    result = jd.score_probabilities(probs, reference)
    with_haiku = [i for i, r in enumerate(rows) if r.get("haiku")]
    result["on_haiku_rows"] = jd.score_tiers([sel.top_tier(probs[i]) for i in with_haiku],
                                             [reference[i] for i in with_haiku])
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(config_home() / "pignon" / "training"), help="folder holding dataset.jsonl")
    parser.add_argument("--device", default=None, help="mps, cpu or cuda (default: mps when available)")
    parser.add_argument("--folds", type=int, default=5)
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--limit", type=int, help="only the first N prompts: a check of the mechanics")
    args = parser.parse_args()

    import torch

    device = args.device or ("mps" if torch.backends.mps.is_available() else "cpu")
    out = jd.private_dir(Path(args.out) / "probe")
    rows = jd.read_rows(Path(args.out) / "dataset.jsonl")
    if args.limit:
        rows = rows[: args.limit]
    say("Linear probe on %s · %d prompts from %d sessions · bar %s (n-grams %s)"
        % (READER, len(rows), len({r["group"] for r in rows}), pct(KILL_BAR), pct(NGRAM_BASELINE)))

    say("\n== Extract the reader's states\n   " + EXPLAIN["extract"])
    feats, layers = extract(rows, device, out / ("features-%d.npz" % len(rows)))

    say("\n== Train and score the probes\n   " + EXPLAIN["probe"])
    t0 = time.time()
    nested, choices, per_set, fold = probe(feats, rows, args.folds, args.seed)
    say("   done in %.0f s" % (time.time() - t0))

    best = summarise(nested, rows)
    sets = {name: summarise(p, rows) for name, p in per_set.items()}
    haiku = sel.haiku_score(range(len(rows)), rows)
    tiers = [sel.top_tier(p) for p in nested]
    top = [max(p) for p in nested]
    accept, bars = sel.crossfit(top, tiers, rows, fold)
    hybrid = sel.hybrid_score(range(len(rows)), accept, tiers, rows)
    passed = best["accuracy"] >= KILL_BAR

    report = {
        "date": date.today().isoformat(), "reader": READER, "rows": len(rows), "limited": bool(args.limit),
        "layers": layers, "bar": KILL_BAR, "passed": passed, "probe": best, "per_feature_set": sets,
        "choices": choices, "haiku": haiku, "hybrid": hybrid, "hybrid_bars": {str(k): v for k, v in bars.items()},
        "always_standard": jd.score_tiers(["standard"] * len(rows), [r["tier"] for r in rows]),
    }
    jd.write_private(out / "report.json", jd.to_json(report))

    say("\n== Results (every prompt scored by a probe that never saw its session)")
    for name in sorted(sets, key=lambda n: (n.split("@")[0], int(n.split("@")[1]))):
        say("   %-10s %s" % (name, pct(sets[name]["accuracy"])))
    lo, hi = best["interval"]
    say("")
    say("   probe, choices made on other folds  %s  (%s to %s)" % (pct(best["accuracy"]), pct(lo), pct(hi)))
    say("   where Haiku judged: probe %s, Haiku %s" % (pct(best["on_haiku_rows"]["accuracy"]), pct(haiku["accuracy"])))
    say("   hard found %d of %d · hard sent to trivial %d · sent below Opus's tier %s"
        % (best["confusion"]["hard"]["hard"], best["hard"], best["hard_to_trivial"], pct(best["under_rate"])))
    say("   always standard %s · n-grams %s" % (pct(report["always_standard"]["accuracy"]), pct(NGRAM_BASELINE)))
    say("   decides alone at Haiku's level: %d of %d prompts" % (hybrid["accepted"], hybrid["n"]))
    say("   chosen per fold: %s" % ", ".join("%s/%s/%g" % (c["features"], c["weighting"], c["lambda"]) for c in choices))
    say("")
    say("Verdict: %s" % ("above the %s bar: worth combining with conversation context" % pct(KILL_BAR) if passed
                         else "below the %s bar: drop the local judge" % pct(KILL_BAR)))
    if args.limit:
        say("This run used --limit: a check of the mechanics, not a result.")
    say("Wrote %s" % (out / "report.json"))


if __name__ == "__main__":
    main()
