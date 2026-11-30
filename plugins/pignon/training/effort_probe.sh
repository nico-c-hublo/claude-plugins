#!/usr/bin/env bash
# Does a change of effort made by a mod's turn.step hook keep Claude Code's prompt cache?
#
# pignon applies a tier in live mode by rewriting the main loop's request in turn.step.
# This runs one conversation on Opus with `claude -p --resume`, one short turn each, the
# session's own effort staying at medium. Each turn loads a throwaway mod that rewrites
# the request's effort and nothing else: medium three times, then low twice, then high
# twice. The first turn carries pignon's README, so the cached conversation is far larger
# than one turn. pignon itself is turned off for these runs, so it judges and logs nothing.
#
#   training/effort_probe.sh <out-dir>      # about $0.55 at list price, 7 requests to Claude
#
# Read the result in the table it prints: `effort` is what the request carried, taken from
# the session transcript, and `read` the share of the prompt served from the cache. A turn
# that follows a change and still reads nearly all of its prompt kept the cache. Turn 2
# re-writes part of the prompt whatever the effort: the first --resume re-renders the session.
set -euo pipefail
[[ $# -eq 1 ]] || { echo "usage: $0 <out-dir>" >&2; exit 2; }
out=$(mkdir -p "$1" && cd "$1" && pwd)
readme=$(cd "$(dirname "$0")/.." && pwd)/README.md
mkdir -p "$out/work"
rm -f "$out/sid"

for level in medium low high; do
  mod=$out/mods/probe-$level
  mkdir -p "$mod/.claude-plugin" "$mod/hooks"
  printf '{ "name": "probe-%s", "version": "0.1.0", "description": "Test fixture: every main-loop request at %s effort, through turn.step" }\n' "$level" "$level" > "$mod/.claude-plugin/plugin.json"
  printf '{ "modules": ["./register.ts"] }\n' > "$mod/hooks/hooks.json"
  cat > "$mod/hooks/register.ts" <<EOF
import type { Register } from 'claude-code'

export const register: Register = on => {
  on('turn.step', async function* (\$, e, next) {
    return yield* next(e.agentId === undefined ? { ...e, effort: '$level' } : e)
  })
}
EOF
done

prompt='Reply with exactly one word: ok'
turn() {  # turn <label> <level>
  local label=$1 level=$2 text=$prompt
  local resume=()
  if [[ -f "$out/sid" ]]; then resume=(--resume "$(cat "$out/sid")"); else
    text="Here are a project's docs, for later questions.

$(cat "$readme")

$prompt"
  fi
  (cd "$out/work" && claude -p --output-format json --model opus --effort medium --plugin-dir "$out/mods/probe-$level" \
    --settings '{"enabledPlugins":{"pignon@nico-c":false,"pignon@inline":false}}' \
    ${resume[@]+"${resume[@]}"} "$text" < /dev/null > "$out/$label.json")
  [[ -f "$out/sid" ]] || jq -r .session_id "$out/$label.json" > "$out/sid"
}

turn 1-medium medium
turn 2-medium medium
turn 3-medium medium
turn 4-low low
turn 5-low low
turn 6-high high
turn 7-high high

transcript=$(ls "${CLAUDE_CONFIG_DIR:-$HOME/.claude}"/projects/*/"$(cat "$out/sid")".jsonl)
python3 -I - "$transcript" <<'EOF'
import json, sys

requests, turn = {}, 0
print("%-5s %-8s %8s %8s %8s %6s" % ("turn", "effort", "prompt", "read", "written", "read"))
for line in open(sys.argv[1], errors="replace"):
    try:
        row = json.loads(line)
    except ValueError:
        continue
    if row.get("type") == "api-request":
        requests[row.get("id")] = row
    elif row.get("type") == "assistant" and (row.get("message") or {}).get("usage"):
        usage, ref = row["message"]["usage"], row.get("requestRef")
        sent = requests.get(ref.get("id") if isinstance(ref, dict) else ref) or {}
        effort = ((sent.get("params") or {}).get("output_config") or {}).get("effort", "?")
        read, written = usage["cache_read_input_tokens"], usage["cache_creation_input_tokens"]
        total = read + written + usage["input_tokens"]
        turn += 1
        print("%-5d %-8s %8d %8d %8d %5.0f%%" % (turn, effort, total, read, written, 100 * read / total))
EOF
