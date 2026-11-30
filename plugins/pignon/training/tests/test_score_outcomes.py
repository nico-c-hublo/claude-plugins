"""score_outcomes on made-up log lines: standard library only."""

import unittest

import score_outcomes as so


def turn(steps, output=100, ms=1000, reason="answer"):
    return {"steps": steps, "reason": reason, "durationMs": ms, "usage": {"output": output}}


def item(haiku, opus, heavy=False, light=False, group="g"):
    return {"group": group, "haiku": haiku, "opus": opus, "laya": None, "heavy": heavy, "light": light, "steps": 1, "chars": 10}


class Live(unittest.TestCase):
    def test_bar_and_cache_guard_decide_what_moves(self):
        base = {"on_opus": True, "cost": 1.0, "heavy": False}
        items = [{**base, "haiku": "trivial", "confidence": 0.9, "context": 10_000, "heavy": True},
                 {**base, "haiku": "trivial", "confidence": 0.9, "context": 100_000},
                 {**base, "haiku": "standard", "confidence": 0.7, "context": 10_000},
                 {**base, "haiku": "hard", "confidence": 0.9, "context": 10_000},
                 {**base, "haiku": "trivial", "confidence": 0.9, "context": 10_000, "on_opus": False}]
        live = so.live_table(items)
        rule = lambda tiers, bar, guard: next(r for r in live["rules"] if (r["tiers"], r["bar"], r["guard"]) == (tiers, bar, guard))  # noqa: E731
        self.assertEqual((live["prompts"], live["within_guard"]), (4, 3))
        self.assertEqual((rule(["trivial"], 0.85, True)["moved"], rule(["trivial"], 0.85, True)["heavy"]), (1, 1))
        self.assertEqual(rule(["trivial"], 0.85, False)["moved"], 2)
        self.assertEqual(rule(["trivial", "standard"], 0.7, True)["spend_share"], 0.5)


class Outcome(unittest.TestCase):
    def test_heavy_light_and_neither(self):
        self.assertEqual(so.outcome(turn(8)), (True, False))
        self.assertEqual(so.outcome(turn(2)), (False, True))
        self.assertEqual(so.outcome(turn(2, output=1500)), (False, False))
        self.assertEqual(so.outcome(turn(1, ms=60_000)), (False, False))  # handed to a subagent

    def test_a_turn_cut_short_says_nothing(self):
        self.assertIsNone(so.outcome(turn(1, reason="aborted")))


class Verdicts(unittest.TestCase):
    def test_reads_each_judge_where_it_sits(self):
        entry = {"decider": "laya", "decision": {"tier": "hard"}, "tiers": {"trivial": 0.2, "standard": 0.5, "hard": 0.3},
                 "second": {"decision": {"tier": "trivial", "explore": True}}, "oracle": {"decision": {"tier": "same"}}}
        self.assertEqual(so.verdicts(entry), {"haiku": "standard", "opus": None, "laya": "standard"})

    def test_haiku_as_the_decider(self):
        self.assertEqual(so.verdicts({"decider": "haiku", "decision": {"tier": "hard"}})["haiku"], "hard")


class Scores(unittest.TestCase):
    def test_outcome_sides_with_the_higher_verdict_on_a_heavy_turn(self):
        items = [item("trivial", "hard", heavy=True), item("hard", "trivial", light=True), item("standard", "hard"), item("hard", "hard")]
        self.assertEqual(so.disagreements(items, "haiku", "opus"), {"n": 3, "haiku_right": 0, "opus_right": 2, "undecided": 1})

    def test_rates_by_tier_and_ranking(self):
        items = [item("trivial", "trivial", light=True), item("trivial", "hard", heavy=True), item("hard", "hard", heavy=True), item("hard", "hard")]
        s = so.judge_scores(items, "haiku")
        self.assertEqual((s["heavy"]["trivial"]["k"], s["heavy"]["trivial"]["n"], s["share"]["hard"]), (1, 2, 0.5))
        self.assertEqual(s["auc_heavy"], 0.5)
        self.assertEqual(so.judge_scores(items, "opus")["auc_heavy"], 0.75)


if __name__ == "__main__":
    unittest.main()
