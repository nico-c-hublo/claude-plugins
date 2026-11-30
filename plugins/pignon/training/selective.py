"""Selective judging: on which prompts may a local judge decide alone, leaving the rest to Haiku?

Standard library only, like judge_data. Every function takes the local judge's tier
probabilities and the dataset rows (Opus's tier, Haiku's tier) and returns counts; none
of them reads or returns a prompt's text.

The question is not whether the local judge matches Haiku everywhere (laya-conductor
never did) but whether there is a share of prompts, picked by the judge's own confidence,
where it does at least as well as Haiku. Those prompts skip the 1.5 s Haiku call; the
others go to Haiku as today. That mixed judge is the "hybrid" below.
"""

import math
from collections import deque

import judge_data as jd

# Confidence bars tried when choosing where the local judge may decide alone.
GRID = tuple(round(0.30 + 0.01 * i, 2) for i in range(70))  # 0.30 .. 0.99
# A bar must leave the local judge at least this many prompts on the folds it is chosen on.
MIN_ACCEPTED = 20


def top_tier(probs):
    return jd.TIERS[max(range(3), key=probs.__getitem__)]


def _rate(x):
    """A rate that is NaN when nothing was counted reads as 0 for a bar."""
    return 0.0 if x is None or (isinstance(x, float) and math.isnan(x)) else x


def recalibrate(probs, rows, fold):
    """Cross-fitted temperature on the judge's log-probabilities.

    For each fold, one temperature is fitted on the other folds and applied to it, so no
    prompt's probabilities are tuned on its own label. Returns (probs, temperatures).
    """
    folds = sorted(set(fold))
    logits = [[math.log(max(p, 1e-9)) for p in ps] for ps in probs]
    out, temperatures = [None] * len(probs), []
    for f in folds:
        train = [i for i in range(len(rows)) if fold[i] != f]
        t = jd.fit_temperature([logits[i] for i in train], [jd.RANK[rows[i]["tier"]] for i in train], low=0.05, high=20.0)
        temperatures.append(t)
        for i in range(len(rows)):
            if fold[i] == f:
                out[i] = jd.softmax(logits[i], t)
    return out, temperatures


def hybrid_score(idx, accept, tiers, rows):
    """The mixed judge on rows Haiku answered: the local tier where accepted, Haiku's elsewhere."""
    idx = [i for i in idx if rows[i].get("haiku")]
    mixed = [tiers[i] if accept[i] else rows[i]["haiku"] for i in idx]
    result = jd.score_tiers(mixed, [rows[i]["tier"] for i in idx])
    result["accepted"] = sum(1 for i in idx if accept[i])
    result["coverage"] = result["accepted"] / len(idx) if idx else float("nan")
    return result


def haiku_score(idx, rows):
    idx = [i for i in idx if rows[i].get("haiku")]
    return jd.score_tiers([rows[i]["haiku"] for i in idx], [rows[i]["tier"] for i in idx])


def hybrid_holds(hybrid, haiku, min_accepted=MIN_ACCEPTED):
    """Whether the mixed judge is at least as good as Haiku alone on pignon's own bars.

    It must pick Opus's tier at least as often, and send no more hard prompts to trivial
    and no more prompts below Opus's tier than Haiku does, or than pignon's bars allow,
    whichever is looser.
    """
    if hybrid["accepted"] < min_accepted:
        return False
    if hybrid["accuracy"] < haiku["accuracy"]:
        return False
    if _rate(hybrid["hard_to_trivial_rate"]) > max(jd.MAX_HARD_TO_TRIVIAL, _rate(haiku["hard_to_trivial_rate"])):
        return False
    return _rate(hybrid["under_rate"]) <= max(jd.MAX_UNDER_ROUTED, _rate(haiku["under_rate"]))


def choose_bar(idx, top, tiers, rows, grid=GRID, min_accepted=MIN_ACCEPTED):
    """The lowest confidence bar (most prompts decided locally) at which the hybrid holds on idx.

    None when no bar holds.
    """
    haiku = haiku_score(idx, rows)
    best = None
    for bar in sorted(grid, reverse=True):
        accept = {i: top[i] >= bar for i in idx}
        if hybrid_holds(hybrid_score(idx, accept, tiers, rows), haiku, min_accepted):
            best = bar
    return best


def crossfit(top, tiers, rows, fold, grid=GRID, min_accepted=MIN_ACCEPTED):
    """Chooses the bar on the other folds and applies it to each fold in turn.

    Returns (accept, bars): accept[i] says whether the local judge decides prompt i alone,
    with a bar it never saw that prompt's label for; bars[f] is the bar used on fold f
    (None: no bar held there, so Haiku judges the whole fold).
    """
    accept, bars = [False] * len(rows), {}
    for f in sorted(set(fold)):
        train = [i for i in range(len(rows)) if fold[i] != f]
        bar = choose_bar(train, top, tiers, rows, grid, min_accepted)
        bars[f] = bar
        for i in range(len(rows)):
            if fold[i] == f:
                accept[i] = bar is not None and top[i] >= bar
    return accept, bars


def curve(top, tiers, rows, grid=GRID):
    """For each bar: share decided locally, local accuracy there, and the hybrid's accuracy.

    In-sample, for the chart only; the cross-fitted figures are the ones to trust.
    """
    idx = list(range(len(rows)))
    points = []
    for bar in grid:
        accept = [top[i] >= bar for i in idx]
        mine = [i for i in idx if accept[i]]
        local_ok = sum(tiers[i] == rows[i]["tier"] for i in mine)
        h = hybrid_score(idx, accept, tiers, rows)
        points.append(
            {
                "bar": bar,
                "coverage": len(mine) / len(idx) if idx else float("nan"),
                "local_accuracy": local_ok / len(mine) if mine else float("nan"),
                "hybrid_accuracy": h["accuracy"],
                "hybrid_coverage": h["coverage"],
            }
        )
    return points


class Tally:
    """Running figures while the judge works through the prompts, for the live view."""

    def __init__(self, recent=10):
        self.n = 0
        self.correct = 0
        self.haiku_rows = 0
        self.haiku_correct = 0
        self.local_on_haiku_rows = 0
        self.abstained = 0
        self.kept = 0
        self.kept_correct = 0
        self.hard = 0
        self.hard_to_trivial = 0
        self.latencies = []
        self.confusion = {r: {p: 0 for p in jd.TIERS} for r in jd.TIERS}
        self.recent = deque(maxlen=recent)

    def add(self, row, prediction):
        tier = top_tier(prediction["probs"])
        ok = tier == row["tier"]
        self.n += 1
        self.correct += ok
        self.confusion[row["tier"]][tier] += 1
        if row.get("haiku"):
            self.haiku_rows += 1
            self.haiku_correct += row["haiku"] == row["tier"]
            self.local_on_haiku_rows += ok
        if prediction.get("abstain"):
            self.abstained += 1
        else:
            self.kept += 1
            self.kept_correct += ok
        if row["tier"] == "hard":
            self.hard += 1
            self.hard_to_trivial += tier == "trivial"
        if prediction.get("latency_ms") is not None:
            self.latencies.append(prediction["latency_ms"])
        self.recent.append({"row": row, "prediction": prediction, "tier": tier, "ok": ok})

    def latency(self, q):
        if not self.latencies:
            return float("nan")
        ordered = sorted(self.latencies)
        return ordered[min(len(ordered) - 1, int(q * len(ordered)))]
