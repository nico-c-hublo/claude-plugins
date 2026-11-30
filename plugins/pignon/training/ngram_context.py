"""Does a fuller input help a judge trained on this corpus's own labels? Two inputs, tried in turn.

The simplest judge there is, a bag-of-n-grams logistic regression, on the first 400
characters of the prompt (what the local model reads: the 62.6% baseline of 2026-11-22,
same recipe), then with one more input each time. Same folds, whole sessions held out,
nothing tuned. Each bar was set before its run.

- The conversation before the prompt, as eval_s1r rebuilds it from the transcripts (files
  in play, tools used, the newest 3,000 characters). Bar: 3 points more of Opus's tier on
  the prompts that have a context.
- The first 4,000 characters of the prompt, which is what Haiku and Opus read. Bar: 2
  points more on all prompts. The other thing they read, the tier in force, is `none` on
  every line of a shadow-mode log, so it cannot tell prompts apart.

    SPY=~/.cache/pignon-s1r/bin/python
    $SPY ngram_context.py --out <training folder> --config-dir ~/.claude --config-dir <other config dir>

Needs numpy only. Python's sockets are closed to anything but this Mac from the first line
of main. The report holds figures only.
"""

import argparse
import math
import random
import re
import sys
from collections import Counter
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import eval_s1r as es  # noqa: E402
import judge_data as jd  # noqa: E402
from eval_vegaml import config_home, forbid_network, pct  # noqa: E402
from probe_qwen import progress, say  # noqa: E402

MIN_GAIN = 0.03
MIN_GAIN_FULL = 0.02
JUDGE_PROMPT_CHARS = 4000  # hooks/register.tsx PROMPT_CHARS
SURE = 0.75  # Opus's confidence from which Haiku agrees with it about nine times in ten
VOCABULARY = 30000
STEPS = 400
RESAMPLES = 2000


def ngrams(text):
    """Words, word pairs, runs of 3 to 5 characters and a length bucket, as the 2026-11-22 baseline."""
    t = text.lower()
    out = Counter()
    words = re.findall(r"[\w'/.-]+", t)
    for w in words:
        out["w:" + w] += 1
    for a, b in zip(words, words[1:]):
        out["b:" + a + " " + b] += 1
    s = " " + re.sub(r"\s+", " ", t) + " "
    for n in (3, 4, 5):
        for i in range(len(s) - n + 1):
            out["c:" + s[i:i + n]] += 1
    out["len:%d" % min(9, int(math.log2(1 + len(text))))] += 3
    return out


def block(features, train, rows_idx):
    """One text's TF-IDF matrix, fitted on the training rows, each row scaled to length 1."""
    import numpy as np

    df = Counter(k for i in train for k in features[i])
    vocab = {k: j for j, (k, c) in enumerate(df.most_common(VOCABULARY)) if c >= 2}
    idf = {k: math.log((1 + len(train)) / (1 + df[k])) + 1 for k in vocab}
    X = np.zeros((len(rows_idx), len(vocab)), dtype=np.float32)
    for a, i in enumerate(rows_idx):
        for k, c in features[i].items():
            j = vocab.get(k)
            if j is not None:
                X[a, j] = (1 + math.log(c)) * idf[k]
        norm = np.linalg.norm(X[a])
        if norm:
            X[a] /= norm
    return X


def fit_predict(blocks, y, train, test, weighted, l2=1.0):
    """Tier probabilities for the test rows, from a classifier trained on the training rows."""
    import numpy as np

    ones = lambda n: np.ones((n, 1), dtype=np.float32)  # noqa: E731
    Xtr = np.hstack([block(f, train, train) for f in blocks] + [ones(len(train))])
    Xte = np.hstack([block(f, train, test) for f in blocks] + [ones(len(test))])
    Y = np.eye(3, dtype=np.float32)[y[train]]
    sw = np.ones(len(train), dtype=np.float32)
    if weighted:
        count = np.bincount(y[train], minlength=3)
        sw = (len(train) / (3 * count))[y[train]].astype(np.float32)
    W = np.zeros((Xtr.shape[1], 3), dtype=np.float32)
    m, v = np.zeros_like(W), np.zeros_like(W)
    for t in range(1, STEPS + 1):
        Z = Xtr @ W
        Z -= Z.max(1, keepdims=True)
        P = np.exp(Z)
        P /= P.sum(1, keepdims=True)
        G = Xtr.T @ ((P - Y) * sw[:, None]) / len(train) + l2 * W / len(train)
        m = 0.9 * m + 0.1 * G
        v = 0.999 * v + 0.001 * G * G
        W -= 0.05 * (m / (1 - 0.9 ** t)) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
    Z = Xte @ W
    Z -= Z.max(1, keepdims=True)
    P = np.exp(Z)
    return P / P.sum(1, keepdims=True)


def gain_interval(right_a, right_b, groups, idx, seed=0):
    """95% interval of b's accuracy minus a's on idx, resampling whole sessions."""
    by_group = {}
    for i in idx:
        by_group.setdefault(groups[i], []).append(i)
    names = sorted(by_group)
    rng = random.Random(seed)
    gains = []
    for _ in range(RESAMPLES):
        picked = [i for g in rng.choices(names, k=len(names)) for i in by_group[g]]
        gains.append(sum(right_b[i] - right_a[i] for i in picked) / len(picked))
    gains.sort()
    return gains[int(0.025 * RESAMPLES)], gains[int(0.975 * RESAMPLES) - 1]


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(config_home() / "pignon" / "training"), help="folder holding dataset.jsonl")
    parser.add_argument("--config-dir", action="append", help="a Claude config folder with the corpus and the transcripts (repeatable)")
    parser.add_argument("--folds", type=int, default=5)
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--limit", type=int, help="only the first N prompts: a check of the mechanics")
    args = parser.parse_args()
    forbid_network()

    import numpy as np

    out = jd.private_dir(Path(args.out) / "ngram-context")
    rows = jd.read_rows(Path(args.out) / "dataset.jsonl")
    if args.limit:
        rows = rows[: args.limit]
    say("N-grams with and without the conversation · %d prompts from %d sessions · the context must add %s · network off"
        % (len(rows), len({r["group"] for r in rows}), pct(MIN_GAIN)))

    say("\n== Rebuild each prompt's context")
    inputs = es.build_inputs(rows, args.config_dir or [str(config_home())])
    has_context = [i for i, item in enumerate(inputs) if item["context"]]
    say("   %d of %d prompts have a context to read" % (len(has_context), len(rows)))

    prompt = [ngrams(r["text"]) for r in rows]
    context = [ngrams(item["context"]) if item["context"] else Counter({"none": 1}) for item in inputs]
    full = [ngrams(jd.local_input(item["text"], JUDGE_PROMPT_CHARS)) for item in inputs]
    sets = {"prompt alone": [prompt], "prompt and context": [prompt, context], "context alone": [context],
            "prompt, 4,000 characters": [full]}
    long_prompts = [i for i, r in enumerate(rows) if r["chars"] > jd.LOCAL_PROMPT_CHARS]
    y = np.array([jd.RANK[r["tier"]] for r in rows])
    fold_of = jd.assign_folds(rows, args.folds, args.seed)
    fold = np.array([fold_of[r["group"]] for r in rows])
    everything = np.arange(len(rows))
    reference = [r["tier"] for r in rows]
    groups = [r["group"] for r in rows]
    sure = [i for i, r in enumerate(rows) if (r.get("confidence") or 0) >= SURE]
    sure_with_context = sorted(set(sure) & set(has_context))
    with_haiku = [i for i, r in enumerate(rows) if r.get("haiku")]

    say("\n== Train and score, whole sessions held out")
    predicted = {}
    jobs = [(name, weighted, k) for name in sets for weighted in (False, True) for k in range(args.folds)]
    for name, weighted, k in progress(jobs, len(jobs), "training"):
        probs = predicted.setdefault((name, weighted), np.zeros((len(rows), 3)))
        train, test = everything[fold != k], everything[fold == k]
        probs[test] = fit_predict(sets[name], y, train, test, weighted)

    def scored(key, idx):
        tiers = [jd.TIERS[int(predicted[key][i].argmax())] for i in idx]
        return jd.score_tiers(tiers, [reference[i] for i in idx])

    subsets = {"all": list(everything), "with_context": has_context, "sure": sure, "sure_with_context": sure_with_context,
               "haiku_rows": with_haiku, "long": long_prompts}
    report = {"date": date.today().isoformat(), "rows": len(rows), "limited": bool(args.limit), "min_gain": MIN_GAIN,
              "sizes": {k: len(v) for k, v in subsets.items()}, "judges": {}, "gain": {}}
    for (name, weighted), _ in predicted.items():
        label = "%s, %s" % (name, "weighted" if weighted else "plain")
        report["judges"][label] = {k: scored((name, weighted), idx) for k, idx in subsets.items()}
    haiku = {k: jd.score_tiers([rows[i]["haiku"] for i in idx if rows[i].get("haiku")],
                               [reference[i] for i in idx if rows[i].get("haiku")]) for k, idx in subsets.items()}
    report["haiku"] = haiku
    report["always_standard"] = {k: jd.score_tiers(["standard"] * len(idx), [reference[i] for i in idx]) for k, idx in subsets.items()}
    for weighted in (False, True):
        right = {name: (predicted[(name, weighted)].argmax(1) == y).astype(float) for name in sets}
        for what, other, subset in (("context", "prompt and context", "with_context"), ("context", "prompt and context", "sure_with_context"),
                                    ("4,000 characters", "prompt, 4,000 characters", "all"), ("4,000 characters", "prompt, 4,000 characters", "long")):
            idx = subsets[subset]
            a, b = right["prompt alone"], right[other]
            gain = float(sum(b[i] - a[i] for i in idx) / len(idx)) if idx else float("nan")
            lo, hi = gain_interval(a, b, groups, idx, args.seed) if idx else (float("nan"), float("nan"))
            report["gain"]["%s on %s, %s" % (what, subset, "weighted" if weighted else "plain")] = {"gain": gain, "interval": [lo, hi], "n": len(idx)}
    headline = report["gain"]["context on with_context, plain"]
    headline_full = report["gain"]["4,000 characters on all, plain"]
    report["passed"] = headline["gain"] >= MIN_GAIN
    report["passed_full_prompt"] = headline_full["gain"] >= MIN_GAIN_FULL
    jd.write_private(out / "report.json", jd.to_json(report))

    say("\n== Results: picks Opus's tier")
    columns = [("all", "all %d" % len(rows)), ("with_context", "%d with context" % len(has_context)),
               ("long", "%d over 400 chars" % len(long_prompts)), ("sure", "%d Opus is sure of" % len(sure)),
               ("sure_with_context", "%d sure, with context" % len(sure_with_context))]
    say("   %-36s %s" % ("", "  ".join("%-22s" % c[1] for c in columns)))
    for label, scores in report["judges"].items():
        say("   %-36s %s" % (label, "  ".join("%-22s" % pct(scores[c[0]]["accuracy"]) for c in columns)))
    say("   %-36s %s" % ("Haiku (where it judged)", "  ".join("%-22s" % pct(haiku[c[0]]["accuracy"]) for c in columns)))
    say("   %-36s %s" % ("always standard", "  ".join("%-22s" % pct(report["always_standard"][c[0]]["accuracy"]) for c in columns)))
    say("")
    for label, g in report["gain"].items():
        say("   what it adds: %s, n=%d: %+.1f points (%+.1f to %+.1f)"
            % (label, g["n"], 100 * g["gain"], 100 * g["interval"][0], 100 * g["interval"][1]))
    for label in ("prompt alone, plain", "prompt and context, plain", "prompt, 4,000 characters, plain"):
        s = report["judges"][label]["all"]
        say("   %s: hard found %d of %d · hard sent to trivial %d · sent below Opus's tier %s"
            % (label, s["confusion"]["hard"]["hard"], s["hard"], s["hard_to_trivial"], pct(s["under_rate"])))
    say("")
    say("Verdict: the context adds %+.1f points where there is one: %s"
        % (100 * headline["gain"], "at or above the %s bar, a judge that reads it is worth training" % pct(MIN_GAIN)
           if report["passed"] else "below the %s bar, the input is not the lever" % pct(MIN_GAIN)))
    say("Verdict: the first 4,000 characters add %+.1f points on all prompts: %s"
        % (100 * headline_full["gain"], "at or above the %s bar, the local model's 400 characters cost it" % pct(MIN_GAIN_FULL)
           if report["passed_full_prompt"] else "below the %s bar, the cut at 400 characters is not the lever" % pct(MIN_GAIN_FULL)))
    if args.limit:
        say("This run used --limit: a check of the mechanics, not a result.")
    say("Wrote %s" % (out / "report.json"))


if __name__ == "__main__":
    main()
