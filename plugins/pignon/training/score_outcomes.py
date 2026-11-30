"""Which judge's tier says most about what the turn then took? Haiku, Opus and laya against outcomes.

Every other script here scores a judge by how often it picks Opus's tier. This one leaves
Opus's opinion aside and reads what the decision log kept of each turn once it ended: how
many requests it made, how much it wrote, how long it ran. Opus is scored like the others.

Two outcomes, with the thresholds `/pignon stats` already uses (hooks/policy.ts):
- heavy: the turn made 8 or more requests. A trivial verdict on it was too low.
- light: it answered in 2 requests or fewer, under 1,500 output tokens, within a minute.
  A hard verdict on it was too high.

For each judge, on the turns every compared judge gave a tier for: where its verdicts went,
how often each tier's turns were heavy or light, and how well its tier ranks a heavy turn
above another (AUC: 0.5 is chance), with an interval from resampling whole sessions.
Where Haiku and Opus disagree, it counts which of the two the outcome sides with.

Last, what live mode would have done with Haiku's verdicts on the Opus sessions: how many
prompts it would have moved down, at each confidence bar, with and without the cache guard,
how many of those turns ran heavy, and the share of the spend they carry (the most a
downgrade could save part of). It leaves out the cooldown and the cold-cache exceptions.

    python3 score_outcomes.py --config-dir ~/.claude --config-dir <other config dir>

Standard library only. The decision log holds no word of a prompt, and neither does the report.

What this cannot say: in shadow mode every turn ran on the session's model, so an outcome
tells how much work the task was on that model, not whether a cheaper one would have done it.
"""

import argparse
import random
import sys
from collections import Counter
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import judge_data as jd  # noqa: E402
from eval_s1r import auc  # noqa: E402
from eval_vegaml import config_home, pct  # noqa: E402

# hooks/policy.ts THRESHOLDS
LONG_TURN_STEPS = 8
SHORT_TURN_STEPS = 2
SHORT_TURN_OUTPUT_TOKENS = 1500
SHORT_TURN_MS = 60_000
RESAMPLES = 2000
CACHE_GUARD_TOKENS = 60_000  # hooks/policy.ts THRESHOLDS.cacheGuardTokens
BARS = (0.85, 0.8, 0.7, 0.6, 0.0)  # 0.85 is CONFIDENCE.haiku.minDowngrade
JUDGES = ("haiku", "opus", "laya")


def say(text=""):
    print(text, flush=True)


def effective_tier(decision):
    """hooks/policy.ts effectiveTier: a trivial verdict that must explore runs on standard."""
    if not isinstance(decision, dict) or decision.get("tier") not in jd.RANK:
        return None
    return "standard" if decision["tier"] == "trivial" and decision.get("explore") else decision["tier"]


def verdicts(entry):
    """Each judge's tier for a log line, None where it gave none (or said to keep the tier)."""
    second = entry.get("second") if isinstance(entry.get("second"), dict) else {}
    haiku = entry.get("decision") if entry.get("decider") == "haiku" else second.get("decision")
    tiers = entry.get("tiers")
    laya = max(jd.TIERS, key=lambda t: tiers.get(t, 0.0)) if isinstance(tiers, dict) and tiers else None
    return {"haiku": effective_tier(haiku), "opus": effective_tier((entry.get("oracle") or {}).get("decision")), "laya": laya}


def haiku_confidence(entry):
    second = entry.get("second") if isinstance(entry.get("second"), dict) else {}
    decision = entry.get("decision") if entry.get("decider") == "haiku" else second.get("decision")
    confidence = decision.get("confidence") if isinstance(decision, dict) else None
    return float(confidence) if isinstance(confidence, (int, float)) else 0.0


def outcome(turn):
    """(heavy, light) for a turn that ended with an answer, None for one that was cut short."""
    if not isinstance(turn, dict) or turn.get("reason") != "answer" or not isinstance(turn.get("steps"), int):
        return None
    usage = turn.get("usage") if isinstance(turn.get("usage"), dict) else None
    light = (turn["steps"] <= SHORT_TURN_STEPS and turn.get("durationMs", SHORT_TURN_MS) < SHORT_TURN_MS
             and usage is not None and usage.get("output", SHORT_TURN_OUTPUT_TOKENS) < SHORT_TURN_OUTPUT_TOKENS)
    return turn["steps"] >= LONG_TURN_STEPS, light


def load(config_dirs):
    """One item per logged turn that ended with an answer: session, verdicts, heavy, light, steps."""
    items, dropped = [], Counter()
    for config_dir in config_dirs:
        source = Path(config_dir).name
        for (session, _), entry in sorted(jd.read_log(Path(config_dir) / "pignon" / "decisions").items(), key=lambda kv: str(kv[0])):
            if entry.get("mode") != "shadow":
                dropped["not shadow mode"] += 1
                continue
            if not isinstance(entry.get("turn"), dict):
                dropped["turn not ended"] += 1
                continue
            result = outcome(entry["turn"])
            if result is None:
                dropped["aborted or failed"] += 1
                continue
            cost = (entry["turn"].get("cost") or {}).get("onSessionModel")
            items.append({"group": "%s/%s" % (source, session), "heavy": result[0], "light": result[1],
                          "steps": entry["turn"]["steps"], "chars": entry.get("promptChars", 0),
                          "on_opus": str(entry.get("model") or "").startswith("claude-opus"),
                          "context": entry.get("contextTokens") or 0, "confidence": haiku_confidence(entry),
                          "cost": cost if isinstance(cost, (int, float)) else 0.0, **verdicts(entry)})
    return items, dict(dropped)


def rate(items, flag):
    k = sum(1 for i in items if i[flag])
    return {"k": k, "n": len(items), "rate": k / len(items) if items else float("nan"), "interval": jd.wilson(k, len(items))}


def judge_scores(items, judge):
    by_tier = {t: [i for i in items if i[judge] == t] for t in jd.TIERS}
    ranks = [jd.RANK[i[judge]] for i in items]
    return {
        "share": {t: len(by_tier[t]) / len(items) for t in jd.TIERS},
        "heavy": {t: rate(by_tier[t], "heavy") for t in jd.TIERS},
        "light": {t: rate(by_tier[t], "light") for t in jd.TIERS},
        "auc_heavy": auc(ranks, [i["heavy"] for i in items]),
        "auc_light": auc([-r for r in ranks], [i["light"] for i in items]),
    }


def resample(items, statistic, seed=0):
    """95% interval of a statistic of the items, resampling whole sessions."""
    by_group = {}
    for item in items:
        by_group.setdefault(item["group"], []).append(item)
    names = sorted(by_group)
    rng = random.Random(seed)
    values = []
    for _ in range(RESAMPLES):
        value = statistic([i for g in rng.choices(names, k=len(names)) for i in by_group[g]])
        if value == value:  # not NaN
            values.append(value)
    values.sort()
    return (values[int(0.025 * len(values))], values[int(0.975 * len(values)) - 1]) if values else (float("nan"), float("nan"))


def auc_heavy(judge):
    return lambda items: auc([jd.RANK[i[judge]] for i in items], [i["heavy"] for i in items])


def trivial_heavy(judge):
    def statistic(items):
        mine = [i for i in items if i[judge] == "trivial"]
        return sum(i["heavy"] for i in mine) / len(mine) if mine else float("nan")
    return statistic


def disagreements(items, a, b):
    """Where two judges differ: how often the outcome sides with the higher or the lower verdict."""
    apart = [i for i in items if i[a] != i[b]]
    out = {"n": len(apart), a + "_right": 0, b + "_right": 0, "undecided": 0}
    for i in apart:
        higher = a if jd.RANK[i[a]] > jd.RANK[i[b]] else b
        lower = b if higher == a else a
        if i["heavy"]:
            out[higher + "_right"] += 1
        elif i["light"]:
            out[lower + "_right"] += 1
        else:
            out["undecided"] += 1
    return out


def compare(items, judges, seed):
    """Every judge on the turns all of them gave a tier for."""
    common = [i for i in items if all(i[j] for j in judges)]
    result = {"n": len(common), "sessions": len({i["group"] for i in common}),
              "base": {"heavy": rate(common, "heavy"), "light": rate(common, "light")}, "judges": {}}
    for judge in judges:
        scores = judge_scores(common, judge)
        scores["auc_heavy_interval"] = resample(common, auc_heavy(judge), seed)
        scores["trivial_heavy_interval"] = resample(common, trivial_heavy(judge), seed)
        result["judges"][judge] = scores
    result["prompt_length"] = {"auc_heavy": auc([i["chars"] for i in common], [i["heavy"] for i in common]),
                               "auc_light": auc([-i["chars"] for i in common], [i["light"] for i in common])}
    return common, result


def live_table(items):
    """What live mode would have moved down on Opus sessions, by rule: one row per rule."""
    judged = [i for i in items if i["on_opus"] and i["haiku"]]
    spend = sum(i["cost"] for i in judged) or float("nan")
    rows = []
    for guard in (True, False):
        for tiers in (("trivial",), ("trivial", "standard")):
            for bar in BARS:
                moved = [i for i in judged if i["haiku"] in tiers and i["confidence"] >= bar
                         and (not guard or i["context"] <= CACHE_GUARD_TOKENS)]
                rows.append({"tiers": list(tiers), "bar": bar, "guard": guard, "moved": len(moved),
                             "share": len(moved) / len(judged) if judged else float("nan"),
                             "heavy": sum(i["heavy"] for i in moved), "spend_share": sum(i["cost"] for i in moved) / spend})
    return {"prompts": len(judged), "spend": spend, "within_guard": sum(i["context"] <= CACHE_GUARD_TOKENS for i in judged), "rules": rows}


def show_live(live):
    say("\n== What live mode would have moved down: %d prompts Haiku judged on Opus sessions, $%.0f at list price"
        % (live["prompts"], live["spend"]))
    say("   %d of them (%s) had a context within the cache guard's %dk tokens"
        % (live["within_guard"], pct(live["within_guard"] / live["prompts"] if live["prompts"] else float("nan")), CACHE_GUARD_TOKENS // 1000))
    say("   %-20s %-10s %-12s %-22s %-18s %s" % ("verdicts moved", "bar", "cache guard", "prompts moved", "of them heavy", "share of the spend"))
    for r in live["rules"]:
        say("   %-20s %-10s %-12s %-22s %-18s %s" % (" + ".join(r["tiers"]), "%.2f" % r["bar"] if r["bar"] else "none", "on" if r["guard"] else "off",
                                                "%d (%s)" % (r["moved"], pct(r["share"])), "%d" % r["heavy"], pct(r["spend_share"])))


def show(title, result):
    say("\n== %s: %d turns from %d sessions" % (title, result["n"], result["sessions"]))
    base = result["base"]
    say("   of all of them: heavy %s · light %s" % (pct(base["heavy"]["rate"]), pct(base["light"]["rate"])))
    say("   %-7s %-26s %-36s %-34s %s" % ("judge", "sent to trivial/std/hard", "heavy among trivial/std/hard", "light among trivial/std/hard", "ranks heavy above (AUC)"))
    for judge, s in result["judges"].items():
        triple = lambda key: " / ".join(pct(s[key][t]["rate"] if key != "share" else s[key][t]) for t in jd.TIERS)  # noqa: E731
        lo, hi = s["auc_heavy_interval"]
        say("   %-7s %-26s %-36s %-34s %.3f (%.3f to %.3f)" % (judge, triple("share"), triple("heavy"), triple("light"), s["auc_heavy"], lo, hi))
    say("   prompt length alone ranks heavy above: AUC %.3f" % result["prompt_length"]["auc_heavy"])
    for judge, s in result["judges"].items():
        t = s["heavy"]["trivial"]
        lo, hi = s["trivial_heavy_interval"]
        say("   %s: %d of its %d trivial verdicts ran heavy (%s, %s to %s)" % (judge, t["k"], t["n"], pct(t["rate"]), pct(lo), pct(hi)))


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--config-dir", action="append", help="a Claude config folder with pignon's decision log (repeatable)")
    parser.add_argument("--out", default=None, help="folder for report.json (default: <first config dir>/pignon/training/outcomes)")
    parser.add_argument("--seed", type=int, default=0)
    args = parser.parse_args()
    config_dirs = args.config_dir or [str(config_home())]
    out = jd.private_dir(Path(args.out) if args.out else Path(config_dirs[0]) / "pignon" / "training" / "outcomes")

    items, dropped = load(config_dirs)
    say("Judges against what the turn took · %d turns ended with an answer · left out: %s"
        % (len(items), ", ".join("%d %s" % (n, why) for why, n in dropped.items()) or "none"))
    say("heavy: %d+ requests · light: %d requests or fewer, under %d output tokens, within a minute"
        % (LONG_TURN_STEPS, SHORT_TURN_STEPS, SHORT_TURN_OUTPUT_TOKENS))

    pair, pair_result = compare(items, ("haiku", "opus"), args.seed)
    show("Haiku and Opus, where both gave a tier", pair_result)
    gap = resample(pair, lambda sample: auc_heavy("haiku")(sample) - auc_heavy("opus")(sample), args.seed)
    apart = disagreements(pair, "haiku", "opus")
    say("   Haiku's AUC minus Opus's: %+.3f (%+.3f to %+.3f)"
        % (pair_result["judges"]["haiku"]["auc_heavy"] - pair_result["judges"]["opus"]["auc_heavy"], gap[0], gap[1]))
    say("   they differ on %d turns: the outcome sides with Haiku on %d, with Opus on %d, with neither on %d"
        % (apart["n"], apart["haiku_right"], apart["opus_right"], apart["undecided"]))

    _, trio_result = compare(items, JUDGES, args.seed)
    show("All three, where laya answered too", trio_result)

    live = live_table(items)
    show_live(live)

    report = {"date": date.today().isoformat(), "turns": len(items), "left_out": dropped, "live": live,
              "haiku_opus": pair_result, "haiku_minus_opus_auc_interval": gap, "haiku_opus_disagreements": apart,
              "all_three": trio_result}
    jd.write_private(out / "report.json", jd.to_json(report))
    say("\nWrote %s" % (out / "report.json"))


if __name__ == "__main__":
    main()
