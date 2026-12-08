#!/usr/bin/env bash
# Starts Claude Code in the demo project with this checkout of shell-lens, fullscreen.
# Usage: claude.sh [compact|inline]
HERE="$(cd "$(dirname "$0")" && pwd)"
SETTINGS="$HERE/settings.json"; [ "${1:-}" = inline ] && SETTINGS="$HERE/settings-inline.json"
cd "${DEMO_DIR:-/tmp/acme-api}" && clear
CLAUDE_CODE_NO_FLICKER=1 exec claude --model sonnet --plugin-dir "$HERE/.." --settings "$SETTINGS"
