"""The data side of training: standard library only, no model, no real prompts."""

import json
import math
import os
import random
import stat
import tempfile
import unittest
from pathlib import Path

import judge_data as jd
from train_judge import length_batches

EMOJI = chr(0x1F600)  # two UTF-16 units
HIGH_SURROGATE = chr(0xD83D)


def entry(session, n, oracle=None, decider="laya", decision=None, second=None):
    line = {"v": 1, "session": session, "n": n, "decider": decider, "project": "/p/" + session,
            "decision": decision or {"tier": "standard", "confidence": 0.5}, "contextTokens": 1200}
    if oracle is not None:
        line["oracle"] = {"decision": oracle}
    if second is not None:
        line["second"] = second
    return line


class ConfigDir:
    """A throwaway Claude config folder holding a pignon corpus and decision log."""

    def __init__(self, root, name):
        self.path = Path(root) / name
        (self.path / "pignon" / "corpus").mkdir(parents=True)
        (self.path / "pignon" / "decisions").mkdir(parents=True)

    def keep(self, session, n, text):
        (self.path / "pignon" / "corpus" / ("%s-%d.json" % (session, n))).write_text(
            json.dumps({"v": 1, "session": session, "n": n, "at": 1, "chars": len(text), "text": text}))

    def log(self, session, *lines):
        with open(self.path / "pignon" / "decisions" / (session + ".jsonl"), "a") as f:
            for line in lines:
                f.write(json.dumps(line) + "\n")


class GatherTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)

    def test_joins_prompts_with_opus_and_counts_each_filter(self):
        a = ConfigDir(self.tmp.name, ".claude")
        a.keep("s1", 1, "debug why the nightly job deadlocks in production")
        a.keep("s1", 2, "and the other one too, please")
        a.keep("s1", 3, "a prompt the oracle never answered")
        a.keep("s1", 4, "debug why the nightly job deadlocks in production")  # duplicate of 1
        a.keep("s1", 5, "ok go")
        (a.path / "pignon" / "corpus" / "s1-6.json").write_text("{not json")
        a.log("s1",
              entry("s1", 1, {"tier": "hard", "confidence": 0.8}, second={"decision": {"tier": "trivial", "confidence": 0.6}}),
              entry("s1", 2, {"tier": "same", "confidence": 0.9}),
              entry("s1", 3),
              entry("s1", 4, {"tier": "hard", "confidence": 0.8}),
              entry("s1", 5, {"tier": "trivial", "confidence": 0.9}))
        b = ConfigDir(self.tmp.name, ".claude-perso")
        b.keep("s1", 1, "rename foo to bar in utils.ts, every call site")
        b.log("s1", entry("s1", 1, {"tier": "trivial", "confidence": 0.7}, decider="haiku",
                          decision={"tier": "trivial", "confidence": 0.9}))

        rows, counts = jd.gather([a.path, b.path])

        self.assertEqual(counts, {"kept": 7, "unreadable": 1, "keep_tier": 1, "unlabelled": 1, "duplicate": 1,
                                  "short": 1, "clean": 2, "tier_hard": 1, "tier_trivial": 1})
        first, second = rows
        self.assertEqual(first["group"], ".claude/s1")
        self.assertEqual(second["group"], ".claude-perso/s1")  # same session id, another folder
        self.assertEqual((first["tier"], first["confidence"], first["haiku"]), ("hard", 0.8, "trivial"))
        self.assertEqual(second["haiku"], "trivial")
        self.assertEqual(first["context_tokens"], 1200)

    def test_keeps_only_what_the_local_model_reads(self):
        a = ConfigDir(self.tmp.name, ".claude")
        a.keep("s", 1, "x" * 5000)
        a.log("s", entry("s", 1, {"tier": "standard", "confidence": 0.6}))
        (row,), _ = jd.gather([a.path])
        self.assertEqual(len(row["text"]), jd.LOCAL_PROMPT_CHARS)
        self.assertEqual(row["chars"], 5000)

    def test_counts_hold_no_prompt_text(self):
        a = ConfigDir(self.tmp.name, ".claude")
        a.keep("s", 1, "a secret token sk-live-123 pasted in a prompt")
        a.log("s", entry("s", 1, {"tier": "standard", "confidence": 0.6}))
        _, counts = jd.gather([a.path])
        self.assertNotIn("secret", json.dumps(counts))


class LocalInputTest(unittest.TestCase):
    def test_cuts_utf16_units_as_javascript_slice_does(self):
        cut = jd.local_input("a" * 399 + EMOJI + "tail")
        self.assertEqual(len(cut), 400)
        self.assertEqual(cut[-1], HIGH_SURROGATE)  # alone, as JS leaves it

    def test_short_text_is_unchanged(self):
        self.assertEqual(jd.local_input("héllo"), "héllo")


class FoldsTest(unittest.TestCase):
    def rows(self):
        rng = random.Random(3)
        rows = []
        for g in range(40):
            for _ in range(rng.randint(1, 8)):
                rows.append({"group": "g%d" % g, "tier": rng.choice(["trivial", "standard", "standard", "hard"])})
        return rows

    def test_a_session_never_spans_two_folds(self):
        rows = self.rows()
        fold_of = jd.assign_folds(rows, 5, seed=0)
        self.assertEqual(set(fold_of), {r["group"] for r in rows})
        self.assertEqual(set(fold_of.values()), set(range(5)))

    def test_hard_prompts_are_spread_across_folds(self):
        rows = self.rows()
        fold_of = jd.assign_folds(rows, 5, seed=0)
        hard = [sum(1 for r in rows if r["tier"] == "hard" and fold_of[r["group"]] == k) for k in range(5)]
        biggest_session = max(sum(1 for r in rows if r["group"] == g and r["tier"] == "hard") for g in fold_of)
        self.assertLessEqual(max(hard) - min(hard), biggest_session)

    def test_rows_are_spread_across_folds(self):
        rows = self.rows()
        fold_of = jd.assign_folds(rows, 5, seed=0)
        size = [sum(1 for r in rows if fold_of[r["group"]] == k) for k in range(5)]
        biggest_session = max(sum(1 for r in rows if r["group"] == g) for g in fold_of)
        self.assertLessEqual(max(size) - min(size), biggest_session)

    def test_same_seed_same_folds(self):
        rows = self.rows()
        self.assertEqual(jd.assign_folds(rows, 5, seed=1), jd.assign_folds(rows, 5, seed=1))


class TargetsTest(unittest.TestCase):
    def test_soft_target_keeps_opus_tier_on_top(self):
        for got, want in zip(jd.soft_target("hard", 0.85), [0.075, 0.075, 0.85]):
            self.assertAlmostEqual(got, want)
        low = jd.soft_target("trivial", 0.2)  # raised to the floor
        self.assertEqual(low[0], 0.4)
        self.assertGreater(low[0], low[1])
        self.assertEqual(jd.soft_target("standard", 1.0)[1], 0.95)
        self.assertEqual(jd.soft_target("standard", None)[1], 0.7)
        for target in (low, jd.soft_target("hard", 0.6)):
            self.assertAlmostEqual(sum(target), 1.0)

    def test_tier_weights_favour_the_rare_tier_and_average_one(self):
        rows = [{"tier": "standard"}] * 6 + [{"tier": "trivial"}] * 3 + [{"tier": "hard"}]
        w = jd.tier_weights(rows)
        self.assertGreater(w["hard"], w["trivial"])
        self.assertGreater(w["trivial"], w["standard"])
        self.assertAlmostEqual(sum(w[r["tier"]] for r in rows) / len(rows), 1.0)


class CalibrationTest(unittest.TestCase):
    def test_fit_temperature_recovers_a_known_one(self):
        rng = random.Random(7)
        logits, labels = [], []
        for _ in range(3000):
            z = [rng.gauss(0, 3) for _ in range(3)]
            labels.append(rng.choices(range(3), weights=jd.softmax(z, 2.0))[0])
            logits.append(z)
        self.assertAlmostEqual(jd.fit_temperature(logits, labels), 2.0, delta=0.25)

    def test_fit_temperature_stays_within_laya_bounds(self):
        logits = [[5.0, 0.0, 0.0]] * 50
        self.assertLessEqual(jd.fit_temperature(logits, [1] * 50), 5.0 + 1e-6)
        self.assertGreaterEqual(jd.fit_temperature(logits, [0] * 50), 0.5 - 1e-6)

    def test_ece_is_zero_when_confidence_matches_accuracy(self):
        self.assertAlmostEqual(jd.ece([0.75] * 4, [1, 1, 1, 0]), 0.0)
        self.assertAlmostEqual(jd.ece([0.95] * 4, [1, 0, 1, 0]), 0.45)


class ScoringTest(unittest.TestCase):
    def test_counts_under_routing_and_hard_sent_to_trivial(self):
        s = jd.score_tiers(["trivial", "standard", "hard", "trivial"], ["hard", "hard", "hard", "trivial"])
        self.assertEqual((s["correct"], s["under"], s["hard"], s["hard_to_trivial"]), (2, 2, 3, 1))
        self.assertEqual(s["confusion"]["hard"]["standard"], 1)

    def test_probabilities_score_the_top_tier_and_the_bar(self):
        s = jd.score_probabilities([[0.8, 0.1, 0.1], [0.2, 0.5, 0.3]], ["trivial", "hard"])
        self.assertEqual((s["correct"], s["past_bar"], s["past_bar_accuracy"]), (1, 1, 1.0))

    def test_scorecard_fails_a_judge_below_haiku(self):
        trained = {"all": {"accuracy": 0.7, "hard_to_trivial_rate": 0.0, "under_rate": 0.05, "ece": 0.05},
                   "on_haiku_rows": {"accuracy": 0.7}}
        checks = jd.scorecard(trained, {"accuracy": 0.74}, {"accuracy": 0.68})
        self.assertEqual([c["passed"] for c in checks], [False, True, True, True, True])

    def test_wilson_interval_brackets_the_rate(self):
        lo, hi = jd.wilson(74, 100)
        self.assertLess(lo, 0.74)
        self.assertGreater(hi, 0.74)


class FilesTest(unittest.TestCase):
    def test_written_files_are_private_and_strict_json(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = jd.private_dir(Path(tmp) / "training")
            jd.write_private(folder / "report.json", jd.to_json({"x": float("nan"), "y": [1.0, math.inf]}))
            self.assertEqual(json.loads((folder / "report.json").read_text()), {"x": None, "y": [1.0, None]})
            self.assertEqual(stat.S_IMODE(os.stat(folder).st_mode), 0o700)
            self.assertEqual(stat.S_IMODE(os.stat(folder / "report.json").st_mode), 0o600)

    def test_rows_with_a_lone_surrogate_round_trip(self):
        with tempfile.TemporaryDirectory() as tmp:
            rows = [{"text": jd.local_input("a" * 399 + EMOJI)}]
            jd.write_rows(Path(tmp) / "d.jsonl", rows)
            self.assertEqual(jd.read_rows(Path(tmp) / "d.jsonl"), rows)


class BatchesTest(unittest.TestCase):
    def test_every_row_once_within_the_token_budget(self):
        lengths = [random.Random(i).randint(20, 900) for i in range(200)]
        batches = length_batches(lengths, 4096, shuffle=True, rng=random.Random(0))
        self.assertEqual(sorted(i for b in batches for i in b), list(range(200)))
        for b in batches:
            self.assertLessEqual(max(lengths[i] for i in b) * len(b), 4096)


if __name__ == "__main__":
    unittest.main()
