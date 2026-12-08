#!/usr/bin/env bash
# Starts Claude Code in the demo project with this checkout of shell-lens, fullscreen.
# Usage: claude.sh [compact|inline]
HERE="$(cd "$(dirname "$0")" && pwd)"
SETTINGS="$HERE/settings.json"; [ "${1:-}" = inline ] && SETTINGS="$HERE/settings-inline.json"
cd "${SHELL_LENS_DEMO_DIR:-/tmp/acme-api}" || { echo "No demo project: run ./setup.sh first." >&2; exit 1; }
clear
CLAUDE_CODE_NO_FLICKER=1 exec claude --model sonnet --plugin-dir "$HERE/../../plugins/shell-lens" --settings "$SETTINGS"
