"""eval_s1r's model-free parts: finding a prompt in transcripts and replaying its context. No real prompts."""

import json
import unittest

import eval_s1r as es


def user(text, at="2026-11-01T10:00:00Z", **extra):
    return json.dumps({"type": "user", "timestamp": at, "promptSource": "typed", "message": {"content": text}, **extra})


def assistant(*blocks):
    return json.dumps({"type": "assistant", "message": {"content": list(blocks)}})


def tool_result(text):
    return json.dumps({"type": "user", "message": {"content": [{"type": "tool_result", "content": text}]}})


class Replay(unittest.TestCase):
    def test_context_holds_only_what_came_before_the_wanted_line(self):
        lines = [
            user("fix the parser"),
            assistant({"type": "text", "text": "Looking."}, {"type": "tool_use", "name": "Read", "input": {"file_path": "a.py"}}),
            tool_result("def parse(): ..."),
            user("now the tests"),
            assistant({"type": "text", "text": "Later."}),
        ]
        context = es.replay(lines, {0, 3})
        self.assertEqual(context[0], "")
        self.assertEqual(context[3], "Files in play: a.py\nTools used: Read\nRecent conversation:\n"
                                     "User:\nfix the parser\n\nAssistant:\nLooking.\nTool Read: {\"file_path\": \"a.py\"}\n\n"
                                     "Tool result:\ndef parse(): ...")

    def test_skips_side_chains_and_what_precedes_the_first_typed_prompt(self):
        lines = [
            assistant({"type": "text", "text": "before any prompt"}),
            user("<task-notification>done</task-notification>"),
            user("hello"),
            json.dumps({"type": "assistant", "isSidechain": True, "message": {"content": [{"type": "text", "text": "subagent"}]}}),
            user("next"),
        ]
        self.assertEqual(es.replay(lines, {4})[4], "Recent conversation:\nUser:\nhello")

    def test_keeps_the_newest_characters_and_redacts(self):
        turns = [assistant({"type": "text", "text": "b" * 5000})] * 5  # each cut at 900 characters
        lines = [user("a" * 900), *turns, user("token = abcdef123456"), user("x")]
        context = es.replay(lines, {7})[7]
        self.assertTrue(context.endswith("User:\ntoken = [REDACTED]"))
        self.assertEqual(len(context), len("Recent conversation:\n") + es.CONTEXT_CHARS - len("abcdef123456") + len("[REDACTED]"))
        self.assertNotIn("aaa", context)


class Locate(unittest.TestCase):
    def setUp(self):
        self.messages = [(1000.0, "first", "a.jsonl", 0), (5000.0, "second", "a.jsonl", 4),
                         (60000.0, "second", "b.jsonl", 2), (500000.0, "<task-notification>x", "c.jsonl", 9)]
        self.times = [m[0] for m in self.messages]

    def test_same_text_takes_the_nearest_in_time(self):
        self.assertEqual(es.locate(" second\n", 58000, self.messages, self.times), ("b.jsonl", 2, "text"))

    def test_another_text_only_within_two_seconds(self):
        self.assertEqual(es.locate("task done", 501000, self.messages, self.times), ("c.jsonl", 9, "time"))
        self.assertEqual(es.locate("task done", 510000, self.messages, self.times), (None, None, "none"))


class Encode(unittest.TestCase):
    class Tokens:
        def encode(self, text, add_special_tokens=False):
            return type("E", (), {"ids": [ord(c) for c in text]})

    manifest = {"maxLength": 12, "contextChars": 6, "cls": 1, "sep": 2}

    def test_request_keeps_a_third_and_context_its_newest_end(self):
        ids = es.encode(self.Tokens(), "abcdefgh", "0123456789", self.manifest)
        self.assertEqual(ids, [1, *map(ord, "abcd"), 2, *map(ord, "56789"), 2])

    def test_no_context(self):
        self.assertEqual(es.encode(self.Tokens(), "ab", "", self.manifest), [1, ord("a"), ord("b"), 2, 2])


class Signal(unittest.TestCase):
    def test_auc(self):
        self.assertEqual(es.auc([0.1, 0.9, 0.5], [False, True, False]), 1.0)
        self.assertEqual(es.auc([0.5, 0.5], [False, True]), 0.5)

    def test_fit_separates_three_clusters(self):
        try:
            import numpy as np
        except ImportError:
            self.skipTest("numpy is only in the evaluation venv")
        rng = np.random.default_rng(0)
        y = np.repeat([0, 1, 2], 40)
        X = rng.normal(size=(120, 2)) * 0.3 + np.array([[0, 0], [3, 0], [0, 3]])[y]
        probs = es.predict(es.fit(X, y, np.ones(120), 1e-3), X)
        self.assertGreater((probs.argmax(1) == y).mean(), 0.98)


if __name__ == "__main__":
    unittest.main()
