"""Does a change of effort cost Claude Code's prompt cache? Read from the transcripts already on this Mac.

pignon's cache guard treats a change of effort like a change of model: a full miss on the
context. This script checks that against what happened. In each session transcript it
follows the main loop's requests in order and, for each one, compares its model and effort
with the request before it and takes the share of its prompt that was read from the cache.
A change of model is the control: it must show a miss.

Only pairs of requests less than 50 minutes apart, both with a prompt of 30,000 tokens or
more and no compaction between them, are counted: a small prompt is mostly the shared
system prompt, and an older cache may have expired on its own.

    python3 effort_cache.py --config-dir ~/.claude --config-dir <other config dir>

Standard library only. It reads token counts, models and effort levels, no text.
"""

import argparse
import json
import sys
from collections import defaultdict
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from eval_vegaml import config_home  # noqa: E402

MIN_PROMPT_TOKENS = 30_000
MAX_GAP_SECONDS = 3000
MISS = 0.5  # under half of the prompt read from the cache


def main_loop_requests(lines):
    """The main loop's requests of one transcript, in order; None marks a compaction.

    Each is (seconds, model, effort, tokens read from the cache, prompt tokens).
    """
    sources, seen, out = {}, set(), []
    for line in lines:
        if '"api-request"' not in line and '"assistant"' not in line and "compact" not in line:
            continue
        try:
            row = json.loads(line)
        except ValueError:
            continue
        if not isinstance(row, dict):
            continue
        if row.get("type") == "api-request":
            sources[row.get("id")] = row.get("querySource")
        elif row.get("type") == "system" and "compact" in str(row.get("subtype", "")):
            out.append(None)
        elif row.get("type") == "assistant" and not row.get("isSidechain"):
            message = row.get("message") or {}
            usage = message.get("usage")
            if not isinstance(usage, dict) or row.get("requestId") in seen or not str(message.get("model", "")).startswith("claude"):
                continue
            seen.add(row.get("requestId"))  # one request, several content blocks
            ref = row.get("requestRef")
            source = sources.get(ref.get("id") if isinstance(ref, dict) else ref)
            if source is not None and source != "repl_main_thread":
                continue
            try:
                at = datetime.fromisoformat(row["timestamp"].replace("Z", "+00:00")).timestamp()
            except (KeyError, ValueError, AttributeError):
                continue
            read = usage.get("cache_read_input_tokens", 0)
            out.append((at, message["model"], row.get("effort"), read,
                        read + usage.get("cache_creation_input_tokens", 0) + usage.get("input_tokens", 0)))
    return out


def transitions(requests):
    """(kind, share of the prompt read from the cache) for each counted pair of requests."""
    out, previous = [], None
    for request in requests:
        if request is None:
            previous = None
            continue
        if (previous and request[0] - previous[0] < MAX_GAP_SECONDS and previous[4] >= MIN_PROMPT_TOKENS
                and request[4] >= MIN_PROMPT_TOKENS and request[2] and previous[2]):
            kind = "model changed" if request[1] != previous[1] else "effort changed" if request[2] != previous[2] else "nothing changed"
            out.append((kind, request[3] / request[4]))
        previous = request
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--config-dir", action="append", help="a Claude config folder with session transcripts (repeatable)")
    args = parser.parse_args()
    shares, files = defaultdict(list), 0
    for config_dir in args.config_dir or [str(config_home())]:
        for path in sorted((Path(config_dir) / "projects").glob("*/*.jsonl")):
            files += 1
            with open(path, encoding="utf-8", errors="replace") as f:
                for kind, share in transitions(main_loop_requests(f)):
                    shares[kind].append(share)
    print("%d transcripts · share of the prompt read from the cache, by what changed since the request before" % files)
    for kind in ("nothing changed", "effort changed", "model changed"):
        values = sorted(shares[kind])
        if not values:
            print("   %-16s no such request" % kind)
            continue
        missed = sum(v < MISS for v in values)
        print("   %-16s %6d requests · median %3.0f%% · lowest %3.0f%% · under %d%%: %d (%.1f%%)"
              % (kind, len(values), 100 * values[len(values) // 2], 100 * values[0], 100 * MISS, missed, 100 * missed / len(values)))


if __name__ == "__main__":
    main()
