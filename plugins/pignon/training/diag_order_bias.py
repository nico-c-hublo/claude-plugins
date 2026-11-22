"""Does vegaml's tier depend on the order of the options? Prints counts only, never prompt text.

Asks the tier of the first N prompts with the options in three orders, then vegaml's own
README example as a check that the engine works at all. Runs offline, with the network
guard of eval_vegaml on, in vegaml's own venv:

    ~/.cache/pignon-vegaml/bin/python diag_order_bias.py --out <training folder> [--n 20]
"""

import argparse
import collections
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("HF_HUB_OFFLINE", "1")
os.environ.setdefault("TRANSFORMERS_OFFLINE", "1")
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import eval_vegaml as ev  # noqa: E402

ORDERS = (("trivial", "standard", "hard"), ("hard", "standard", "trivial"), ("standard", "hard", "trivial"))


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(ev.config_home() / "pignon" / "training"), help="folder holding dataset.jsonl")
    parser.add_argument("--n", type=int, default=20, help="prompts to ask (default 20)")
    args = parser.parse_args()

    import vegaml

    v = vegaml.load()
    ev.forbid_network()
    with open(Path(args.out) / "dataset.jsonl", encoding="utf-8") as f:
        rows = [json.loads(line) for line in f if line.strip()][: args.n]

    criteria = ev.QUESTION["tier"]["criteria"]
    for order in ORDERS:
        question = {"tier": dict(ev.QUESTION["tier"], criteria={k: criteria[k] for k in order})}
        got = [v.decide(ev.state_of(r), question, mode="engine")["answers"]["tier"]["choice"] for r in rows]
        print("%-24s %s" % (",".join(order), dict(collections.Counter(got))))

    out = v.decide(
        {"from": "billing@acme.com", "subject": "Invoice overdue", "body": "Third notice. Pay now."},
        {"team": {"type": "choice", "instructions": "Which team should handle this?",
                  "criteria": {"billing": "payments and invoices", "technical": "product faults", "sales": "new business"}}},
    )
    answer = out["answers"]["team"]
    print("README example: %s %s" % (answer["choice"], {k: round(x, 2) for k, x in answer["probs"].items()}))
    print("Opus on these %d: %s" % (len(rows), dict(collections.Counter(r["tier"] for r in rows))))


if __name__ == "__main__":
    main()
