"""effort_cache on made-up transcript lines: standard library only."""

import json
import unittest

import effort_cache as ec


def request(second, model, effort, read, write, request_id, sidechain=False):
    return json.dumps({"type": "assistant", "isSidechain": sidechain, "requestId": request_id, "effort": effort,
                       "timestamp": "2026-11-01T10:00:%02dZ" % second,
                       "message": {"model": model, "usage": {"cache_read_input_tokens": read, "cache_creation_input_tokens": write, "input_tokens": 0}}})


class Transitions(unittest.TestCase):
    def test_names_what_changed_and_the_share_read(self):
        lines = [request(0, "claude-opus-5-5", "medium", 0, 40_000, "a"),
                 request(1, "claude-opus-5-5", "medium", 40_000, 0, "b"),
                 request(1, "claude-opus-5-5", "medium", 40_000, 0, "b"),  # the same request's second block
                 request(2, "claude-opus-5-5", "high", 39_000, 1_000, "c"),
                 request(3, "claude-haiku-5-5", "high", 8_000, 32_000, "d"),
                 request(4, "claude-haiku-5-5", "low", 40_000, 0, "e", sidechain=True)]
        self.assertEqual(ec.transitions(ec.main_loop_requests(lines)),
                         [("nothing changed", 1.0), ("effort changed", 0.975), ("model changed", 0.2)])

    def test_a_compaction_or_a_small_prompt_breaks_the_pair(self):
        lines = [request(0, "claude-opus-5-5", "medium", 0, 40_000, "a"),
                 json.dumps({"type": "system", "subtype": "compact_boundary"}),
                 request(1, "claude-opus-5-5", "high", 0, 40_000, "b"),
                 request(2, "claude-opus-5-5", "low", 10_000, 0, "c")]
        self.assertEqual(ec.transitions(ec.main_loop_requests(lines)), [])


if __name__ == "__main__":
    unittest.main()
