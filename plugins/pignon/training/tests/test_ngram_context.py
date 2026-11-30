"""ngram_context's parts on made-up text: no real prompts."""

import unittest
from collections import Counter

import ngram_context as nc


class Features(unittest.TestCase):
    def test_words_pairs_characters_and_length(self):
        f = nc.ngrams("Fix the bug")
        self.assertEqual((f["w:fix"], f["b:fix the"], f["c: fi"], f["len:3"]), (1, 1, 1, 3))


class Gain(unittest.TestCase):
    def test_interval_resamples_whole_sessions(self):
        a = [0.0, 0.0, 1.0, 1.0]
        b = [1.0, 1.0, 1.0, 1.0]
        lo, hi = nc.gain_interval(a, b, ["s1", "s1", "s2", "s2"], [0, 1, 2, 3])
        self.assertEqual((lo, hi), (0.0, 1.0))  # a session is gained whole or not at all


class Classifier(unittest.TestCase):
    def test_learns_a_word_and_ignores_an_empty_block(self):
        try:
            import numpy as np
        except ImportError:
            self.skipTest("numpy is only in the evaluation venv")
        words = ["rename", "refactor", "architecture"]
        texts = [nc.ngrams("please %s this %d" % (words[i % 3], i)) for i in range(60)]
        empty = [Counter({"none": 1})] * 60
        y = np.array([i % 3 for i in range(60)])
        train, test = np.arange(45), np.arange(45, 60)
        probs = nc.fit_predict([texts, empty], y, train, test, weighted=False)
        self.assertEqual(probs.argmax(1).tolist(), y[test].tolist())


if __name__ == "__main__":
    unittest.main()
