"""Selective judging and the vegaml script's model-free parts: standard library only, no real prompts."""

import json
import math
import random
import socket
import tempfile
import unittest
from pathlib import Path

import eval_vegaml as ev
import judge_data as jd
import selective as sel


def rows_with(tiers, haiku, groups=None):
    return [{"id": "r%d" % i, "group": (groups[i] if groups else "g%d" % (i % 10)), "tier": t, "haiku": h,
             "confidence": 0.7, "text": "x"} for i, (t, h) in enumerate(zip(tiers, haiku))]


class Hybrid(unittest.TestCase):
    def test_takes_local_tier_only_where_accepted(self):
        rows = rows_with(["hard", "trivial", "standard"], ["standard", "trivial", "standard"])
        tiers = ["hard", "standard", "standard"]
        h = sel.hybrid_score(range(3), [True, False, True], tiers, rows)
        self.assertEqual(h["correct"], 3)  # local hard, Haiku trivial, local standard
        self.assertEqual(h["accepted"], 2)

    def test_skips_rows_haiku_did_not_judge(self):
        rows = rows_with(["hard", "trivial"], [None, "trivial"])
        h = sel.hybrid_score(range(2), [True, True], ["hard", "trivial"], rows)
        self.assertEqual(h["n"], 1)

    def test_holds_needs_haiku_accuracy_and_enough_rows(self):
        haiku = {"accuracy": 0.7, "hard_to_trivial_rate": 0.0, "under_rate": 0.05}
        good = {"accepted": 30, "accuracy": 0.72, "hard_to_trivial_rate": float("nan"), "under_rate": 0.08}
        self.assertTrue(sel.hybrid_holds(good, haiku))
        self.assertFalse(sel.hybrid_holds(dict(good, accuracy=0.69), haiku))
        self.assertFalse(sel.hybrid_holds(dict(good, accepted=5), haiku))
        self.assertFalse(sel.hybrid_holds(dict(good, hard_to_trivial_rate=0.05), haiku))
        self.assertFalse(sel.hybrid_holds(dict(good, under_rate=0.2), haiku))


class Bars(unittest.TestCase):
    def setUp(self):
        # Sure local answers are right, unsure ones wrong; Haiku right 70% of the time.
        rnd = random.Random(1)
        self.rows, self.top, self.tiers = [], [], []
        for i in range(400):
            truth = rnd.choice(jd.TIERS)
            sure = rnd.random() < 0.5
            local = truth if sure else jd.TIERS[(jd.RANK[truth] + 1) % 3]
            haiku = truth if rnd.random() < 0.7 else "standard"
            self.rows.append({"id": str(i), "group": "g%d" % (i // 4), "tier": truth, "haiku": haiku})
            self.top.append(0.9 if sure else 0.45)
            self.tiers.append(local)

    def test_chosen_bar_keeps_only_sure_answers(self):
        bar = sel.choose_bar(range(400), self.top, self.tiers, self.rows)
        self.assertIsNotNone(bar)
        self.assertGreater(bar, 0.45)
        self.assertLessEqual(bar, 0.9)

    def test_no_bar_when_local_is_always_wrong(self):
        wrong = [jd.TIERS[(jd.RANK[r["tier"]] + 1) % 3] for r in self.rows]
        self.assertIsNone(sel.choose_bar(range(400), self.top, wrong, self.rows))

    def test_crossfit_uses_other_folds(self):
        fold = [i % 5 for i in range(400)]
        accept, bars = sel.crossfit(self.top, self.tiers, self.rows, fold)
        self.assertEqual(set(bars), set(range(5)))
        self.assertEqual(sum(accept), sum(t == 0.9 for t in self.top))


class Recalibrate(unittest.TestCase):
    def test_sharpens_underconfident_probabilities(self):
        rows = [{"tier": "hard"}] * 50 + [{"tier": "trivial"}] * 50
        probs = [[0.3, 0.3, 0.4]] * 50 + [[0.4, 0.3, 0.3]] * 50
        out, temps = sel.recalibrate(probs, rows, [i % 2 for i in range(100)])
        self.assertTrue(all(t < 1 for t in temps))
        self.assertGreater(out[0][2], 0.4)
        self.assertAlmostEqual(sum(out[0]), 1.0)


class ParseAnswer(unittest.TestCase):
    def test_dict_probs(self):
        a = ev.parse_answer({"choice": "hard", "probs": {"trivial": 0.1, "standard": 0.2, "hard": 0.7}, "abstain": False,
                             "prediction_set": ["hard"], "unbound": False})
        self.assertEqual(a["probs"], [0.1, 0.2, 0.7])
        self.assertEqual(a["set"], ["hard"])
        self.assertFalse(a["unbound"])

    def test_list_probs_are_normalised(self):
        a = ev.parse_answer({"probs": [1, 1, 2]})
        self.assertEqual(a["probs"], [0.25, 0.25, 0.5])
        self.assertIsNone(a["unbound"])
        self.assertIsNone(a["set"])

    def test_names_keys_when_probs_missing(self):
        with self.assertRaisesRegex(ValueError, "answer, choice"):
            ev.parse_answer({"choice": "hard", "answer": "hard"})


class Network(unittest.TestCase):
    def setUp(self):
        self.saved = socket.socket.connect, socket.socket.connect_ex

    def tearDown(self):
        socket.socket.connect, socket.socket.connect_ex = self.saved

    def test_blocks_remote_allows_loopback(self):
        server = socket.socket()
        server.bind(("127.0.0.1", 0))
        server.listen(1)
        ev.forbid_network()
        with socket.socket() as s:
            s.connect(server.getsockname())
        with socket.socket() as s, self.assertRaises(PermissionError):
            s.connect(("93.184.216.34", 443))
        server.close()


class FakeRun(unittest.TestCase):
    def test_run_then_score_writes_no_text(self):
        saved = socket.socket.connect, socket.socket.connect_ex
        try:
            with tempfile.TemporaryDirectory() as d:
                rnd = random.Random(0)
                rows = [{"id": "s%d-%d" % (i // 5, i), "group": "s%d" % (i // 5), "project": "/p", "tier": rnd.choice(jd.TIERS),
                         "confidence": 0.6, "haiku": rnd.choice(jd.TIERS), "text": "SECRET prompt %d" % i, "context_tokens": 100}
                        for i in range(120)]
                jd.write_rows(Path(d) / "dataset.jsonl", rows)
                ev.main(["--out", d, "run", "--fake", "--plain"])
                folder = Path(d) / "vegaml" / "fake"
                for name in ("predictions.jsonl", "report.json", "report.html"):
                    self.assertNotIn("SECRET", (folder / name).read_text())
                report = json.loads((folder / "report.json").read_text())
                self.assertEqual(report["rows"], 120)
                ev.main(["--out", d, "score", "--fake"])  # from the cache, no judge
        finally:
            socket.socket.connect, socket.socket.connect_ex = saved


if __name__ == "__main__":
    unittest.main()
