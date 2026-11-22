"""Is there ranking signal in vegaml's cached probabilities? Counts and AUCs only, no text.

Reads the predictions eval_vegaml.py cached, so it needs neither vegaml nor the network:
standard library only, any Python.

    python3 diag_signal.py --out <training folder> [--reader 0.8b]

- AUC per tier: does p(tier) rank Opus's prompts of that tier above the others? 0.5 is chance.
- A bias per tier on the log-probabilities, chosen on four folds of sessions and checked on the
  fifth: the best vegaml does once its lean toward one tier is corrected.
"""

import argparse
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge_data as jd  # noqa: E402

BIAS_GRID = [i / 10 for i in range(-30, 31)]


def auc(scores, positive):
    """Probability that a positive scores above a negative, ties counted half."""
    pos = [s for s, p in zip(scores, positive) if p]
    neg = [s for s, p in zip(scores, positive) if not p]
    if not pos or not neg:
        return float("nan")
    wins = sum((a > b) + 0.5 * (a == b) for a in pos for b in neg)
    return wins / (len(pos) * len(neg))


def pick(logits, bias):
    return max(range(3), key=lambda c: logits[c] + bias[c])


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(Path.home() / ".claude" / "pignon" / "training"), help="folder holding dataset.jsonl")
    parser.add_argument("--reader", default="0.8b", help="which cached run to read (default 0.8b)")
    args = parser.parse_args()

    out = Path(args.out)
    rows = {r["id"]: r for r in jd.read_rows(out / "dataset.jsonl")}
    with open(out / "vegaml" / args.reader / "predictions.jsonl", encoding="utf-8") as f:
        preds = [p for p in (json.loads(line) for line in f if line.strip()) if p["id"] in rows]
    truth = [jd.RANK[rows[p["id"]]["tier"]] for p in preds]

    for k, tier in enumerate(jd.TIERS):
        print("AUC p(%s) for Opus=%s: %.3f" % (tier, tier, auc([p["probs"][k] for p in preds], [t == k for t in truth])))
    expected = [sum(i * x for i, x in enumerate(p["probs"])) for p in preds]
    print("AUC expected tier, hard vs rest: %.3f; trivial vs rest: %.3f"
          % (auc(expected, [t == 2 for t in truth]), auc([-e for e in expected], [t == 0 for t in truth])))

    fold_of = jd.assign_folds([rows[p["id"]] for p in preds], 5, 0)
    fold = [fold_of[rows[p["id"]]["group"]] for p in preds]
    logits = [[math.log(max(x, 1e-9)) for x in p["probs"]] for p in preds]
    right = 0
    for k in range(5):
        train = [i for i in range(len(preds)) if fold[i] != k]
        best = max(
            ((b0, 0.0, b2) for b0 in BIAS_GRID for b2 in BIAS_GRID),
            key=lambda b: sum(pick(logits[i], b) == truth[i] for i in train),
        )
        right += sum(pick(logits[i], best) == truth[i] for i in range(len(preds)) if fold[i] == k)
    standard = sum(t == 1 for t in truth) / len(truth)
    print("Bias per tier, cross-fitted: picks Opus's tier %.1f%% of %d (always standard %.1f%%)"
          % (100 * right / len(preds), len(preds), 100 * standard))


if __name__ == "__main__":
    main()
