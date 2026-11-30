"""The data side of training a local judge: no MLX, no numpy, standard library only.

Reads pignon's corpus and decision log, joins each kept prompt with Opus's verdict,
cleans the rows, deals sessions into folds and scores predictions. Nothing here
prints or returns a prompt's text except in the rows themselves, which stay on disk
in a private folder.
"""

import hashlib
import json
import math
import os
import random
from collections import Counter, defaultdict
from pathlib import Path

TIERS = ("trivial", "standard", "hard")
RANK = {tier: i for i, tier in enumerate(TIERS)}

# What the local model reads of a prompt: register.tsx sends text.slice(0, 400), and the
# daemon cuts again at 400 code points (server.py MAX_PROMPT_CHARS).
LOCAL_PROMPT_CHARS = 400
# Shorter prompts ("ok", "go on") take their tier from context the model never sees.
MIN_CHARS = 20
# pignon's downgrade bar for the local judge (hooks/policy.ts CONFIDENCE.laya).
LAYA_MIN_DOWNGRADE = 0.7

# The bars a trained judge has to clear (cc-pignon research notes, acceptance criteria).
MAX_HARD_TO_TRIVIAL = 0.02
MAX_UNDER_ROUTED = 0.10
MAX_ECE = 0.10
MAX_PROJECT_DROP = 0.05


def private_dir(path):
    """Creates the folder if needed and leaves it to its owner only."""
    path = Path(path)
    path.mkdir(parents=True, exist_ok=True)
    os.chmod(path, 0o700)
    return path


def write_private(path, text):
    """Writes a file only its owner can read, replacing any older one whole."""
    path = Path(path)
    temporary = path.with_name("." + path.name + ".tmp")
    fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(text)
    os.replace(temporary, path)


def local_input(text, limit=LOCAL_PROMPT_CHARS):
    """The part of a prompt the local model is given, cut as JavaScript's slice cuts it."""
    units = text.encode("utf-16-le", "surrogatepass")[: 2 * limit]
    return units.decode("utf-16-le", "surrogatepass")[:limit]


def read_log(folder):
    """Every decision line under a decision-log folder, keyed by (session, n)."""
    entries = {}
    for path in sorted(Path(folder).glob("*")):
        if not path.is_file():
            continue
        with open(path, encoding="utf-8", errors="replace") as f:
            for line in f:
                try:
                    entry = json.loads(line)
                except ValueError:
                    continue
                if isinstance(entry, dict) and "session" in entry and "n" in entry:
                    entries[(entry["session"], entry["n"])] = entry
    return entries


def oracle_verdict(entry):
    """Opus's (tier, confidence), or None when the oracle gave no answer."""
    decision = (entry.get("oracle") or {}).get("decision") or {}
    tier = decision.get("tier")
    if not isinstance(tier, str):
        return None
    confidence = decision.get("confidence")
    return tier, confidence if isinstance(confidence, (int, float)) else None


def haiku_tier(entry):
    """Haiku's tier for the prompt, whether it decided or ran second; None for a keep."""
    if entry.get("decider") == "haiku":
        decision = entry.get("decision") or {}
    else:
        second = entry.get("second")
        decision = (second.get("decision") if isinstance(second, dict) else None) or {}
    tier = decision.get("tier")
    return tier if tier in RANK else None


def gather(config_dirs):
    """Joins each config folder's corpus with its decision log; returns (rows, counts).

    The filters run in a fixed order and each count says how many rows it removed, so
    the funnel can be read back: kept, labelled, given a tier, unique, long enough.
    """
    counts = Counter()
    candidates = []
    for config_dir in config_dirs:
        base = Path(config_dir) / "pignon"
        source = Path(config_dir).name
        log = read_log(base / "decisions")
        for path in sorted((base / "corpus").glob("*.json")):
            counts["kept"] += 1
            try:
                kept = json.loads(path.read_text(encoding="utf-8"))
                session, n, text = kept["session"], kept["n"], kept["text"]
            except (ValueError, KeyError, OSError):
                counts["unreadable"] += 1
                continue
            entry = log.get((session, n))
            verdict = oracle_verdict(entry) if entry else None
            if verdict is None:
                counts["unlabelled"] += 1
                continue
            tier, confidence = verdict
            if tier not in RANK:
                counts["keep_tier"] += 1
                continue
            tokens = entry.get("contextTokens")
            candidates.append(
                {
                    "id": "%s/%s-%s" % (source, session, n),
                    "group": "%s/%s" % (source, session),
                    "project": entry.get("project") or "",
                    "at": kept.get("at") or entry.get("at"),
                    "chars": kept.get("chars", len(text)),
                    "text": local_input(text),
                    "context_tokens": tokens if isinstance(tokens, int) and not isinstance(tokens, bool) else None,
                    "tier": tier,
                    "confidence": confidence,
                    "haiku": haiku_tier(entry),
                    "_full": text.strip(),
                }
            )
    rows, seen = [], set()
    for row in candidates:
        full = row.pop("_full")
        digest = hashlib.sha256(full.encode("utf-8", "surrogatepass")).hexdigest()
        if digest in seen:
            counts["duplicate"] += 1
            continue
        seen.add(digest)
        if len(full) < MIN_CHARS:
            counts["short"] += 1
            continue
        rows.append(row)
    counts["clean"] = len(rows)
    counts.update({"tier_" + t: c for t, c in Counter(r["tier"] for r in rows).items()})
    return rows, dict(counts)


def assign_folds(rows, k=5, seed=0):
    """Deals whole sessions into k folds, spreading hard prompts and rows evenly.

    Sessions are placed largest first, each into the fold where it raises the fold's share
    of all hard prompts plus its share of all rows the least; a seeded shuffle breaks ties.
    Weighing both shares matters: by hard prompts alone, every session without one would
    land in the same fold.
    """
    groups = defaultdict(list)
    for row in rows:
        groups[row["group"]].append(row)
    order = list(groups)
    random.Random(seed).shuffle(order)
    hard_in = {g: sum(r["tier"] == "hard" for r in groups[g]) for g in order}
    total_hard, total = max(1, sum(hard_in.values())), max(1, len(rows))
    order.sort(key=lambda g: -(hard_in[g] / total_hard + len(groups[g]) / total))
    hard, size, fold_of = [0] * k, [0] * k, {}
    for group in order:
        h, s = hard_in[group], len(groups[group])
        fold = min(range(k), key=lambda i: ((hard[i] + h) / total_hard + (size[i] + s) / total, i))
        fold_of[group] = fold
        hard[fold] += h
        size[fold] += s
    return fold_of


def soft_target(tier, confidence, floor=0.4, cap=0.95, unknown=0.7):
    """Opus's verdict as a distribution: its confidence on its tier, the rest shared.

    The floor keeps Opus's tier the most likely even on its least sure answers.
    """
    p = unknown if confidence is None else min(cap, max(floor, float(confidence)))
    target = [(1.0 - p) / 2.0] * 3
    target[RANK[tier]] = p
    return target


def tier_weights(rows):
    """Inverse-frequency weight per tier, scaled so the average row weighs 1."""
    counts = Counter(r["tier"] for r in rows)
    raw = {t: len(rows) / (3.0 * counts[t]) if counts[t] else 0.0 for t in TIERS}
    mean = sum(raw[r["tier"]] for r in rows) / len(rows)
    return {t: w / mean for t, w in raw.items()}


def softmax(logits, temperature=1.0):
    scaled = [z / temperature for z in logits]
    top = max(scaled)
    exps = [math.exp(z - top) for z in scaled]
    total = sum(exps)
    return [e / total for e in exps]


def fit_temperature(logit_rows, labels, low=0.5, high=5.0):
    """The temperature that minimises the NLL of Opus's tiers, by golden-section on log T.

    The NLL is unimodal in log T for a fixed set of logits. The bounds are laya's own
    (TEMP_MIN, TEMP_MAX), so the fitted value installs unclamped.
    """
    if not logit_rows:
        return 1.0

    def nll(log_t):
        t = math.exp(log_t)
        return -sum(math.log(max(softmax(z, t)[y], 1e-12)) for z, y in zip(logit_rows, labels))

    a, b = math.log(low), math.log(high)
    ratio = (math.sqrt(5) - 1) / 2
    c, d = b - ratio * (b - a), a + ratio * (b - a)
    fc, fd = nll(c), nll(d)
    for _ in range(60):
        if fc < fd:
            b, d, fd = d, c, fc
            c = b - ratio * (b - a)
            fc = nll(c)
        else:
            a, c, fc = c, d, fd
            d = a + ratio * (b - a)
            fd = nll(d)
    return math.exp((a + b) / 2)


def ece(confidences, correct, bins=10):
    """Expected calibration error of the top probability, over equal-width bins."""
    if not confidences:
        return float("nan")
    total = 0.0
    for i in range(bins):
        lo, hi = i / bins, (i + 1) / bins
        picked = [j for j, c in enumerate(confidences) if (c >= lo if i == 0 else c > lo) and c <= hi]
        if picked:
            mean_conf = sum(confidences[j] for j in picked) / len(picked)
            mean_ok = sum(correct[j] for j in picked) / len(picked)
            total += len(picked) / len(confidences) * abs(mean_conf - mean_ok)
    return total


def wilson(k, n, z=1.96):
    """A 95% interval for a proportion k/n."""
    if n == 0:
        return (float("nan"), float("nan"))
    p = k / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return (max(0.0, centre - half), min(1.0, centre + half))


def score_tiers(predicted, reference):
    """Agreement and under-routing of predicted tiers against Opus's, as plain counts."""
    n = len(reference)
    ok = sum(p == r for p, r in zip(predicted, reference))
    under = sum(RANK[p] < RANK[r] for p, r in zip(predicted, reference))
    hard = [p for p, r in zip(predicted, reference) if r == "hard"]
    confusion = {r: {p: 0 for p in TIERS} for r in TIERS}
    for p, r in zip(predicted, reference):
        confusion[r][p] += 1
    return {
        "n": n,
        "correct": ok,
        "accuracy": ok / n if n else float("nan"),
        "interval": wilson(ok, n),
        "under": under,
        "under_rate": under / n if n else float("nan"),
        "hard": len(hard),
        "hard_to_trivial": sum(p == "trivial" for p in hard),
        "hard_to_trivial_rate": sum(p == "trivial" for p in hard) / len(hard) if hard else float("nan"),
        "confusion": confusion,
    }


def score_probabilities(probabilities, reference, bar=LAYA_MIN_DOWNGRADE):
    """score_tiers for the most likely tier, plus calibration and the share past the bar."""
    predicted = [TIERS[max(range(3), key=p.__getitem__)] for p in probabilities]
    result = score_tiers(predicted, reference)
    top = [max(p) for p in probabilities]
    correct = [float(p == r) for p, r in zip(predicted, reference)]
    result["ece"] = ece(top, correct)
    sure = [i for i, c in enumerate(top) if c >= bar]
    result["past_bar"] = len(sure)
    result["past_bar_accuracy"] = sum(correct[i] for i in sure) / len(sure) if sure else float("nan")
    return result


def scorecard(trained, haiku, project_holdout=None):
    """Each bar, the trained judge's figure and whether it passes."""
    checks = [
        {
            "check": "picks Opus's tier at least as often as Haiku",
            "value": trained["on_haiku_rows"]["accuracy"],
            "bar": haiku["accuracy"],
            "passed": trained["on_haiku_rows"]["accuracy"] >= haiku["accuracy"],
        },
        {
            "check": "hard prompts sent to the trivial tier",
            "value": trained["all"]["hard_to_trivial_rate"],
            "bar": MAX_HARD_TO_TRIVIAL,
            "passed": trained["all"]["hard_to_trivial_rate"] <= MAX_HARD_TO_TRIVIAL,
        },
        {
            "check": "prompts sent below Opus's tier",
            "value": trained["all"]["under_rate"],
            "bar": MAX_UNDER_ROUTED,
            "passed": trained["all"]["under_rate"] <= MAX_UNDER_ROUTED,
        },
        {
            "check": "calibration error (ECE)",
            "value": trained["all"]["ece"],
            "bar": MAX_ECE,
            "passed": trained["all"]["ece"] <= MAX_ECE,
        },
    ]
    if project_holdout is not None:
        drop = trained["all"]["accuracy"] - project_holdout["accuracy"]
        checks.append(
            {
                "check": "accuracy lost on a project it never saw",
                "value": drop,
                "bar": MAX_PROJECT_DROP,
                "passed": drop <= MAX_PROJECT_DROP,
            }
        )
    return checks


def to_json(value):
    """JSON text with NaN and infinities written as null, which strict readers accept."""

    def clean(v):
        if isinstance(v, float) and not math.isfinite(v):
            return None
        if isinstance(v, dict):
            return {k: clean(x) for k, x in v.items()}
        if isinstance(v, (list, tuple)):
            return [clean(x) for x in v]
        return v

    return json.dumps(clean(value), indent=2, allow_nan=False) + "\n"


def read_rows(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


def write_rows(path, rows):
    write_private(path, "".join(json.dumps(r) + "\n" for r in rows))
