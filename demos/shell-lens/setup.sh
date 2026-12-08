#!/usr/bin/env bash
# Builds the throwaway project the demo is recorded in. Run again to reset it.
set -euo pipefail
DEMO_DIR="${SHELL_LENS_DEMO_DIR:-/tmp/acme-api}"
MARKER=.shell-lens-demo
# Delete only a folder this script made: it leaves a marker file in it.
if [ -e "$DEMO_DIR" ] && [ ! -f "$DEMO_DIR/$MARKER" ]; then
  echo "$DEMO_DIR exists and is not a shell-lens demo project: not deleting it." >&2
  exit 1
fi
rm -rf "$DEMO_DIR"
mkdir -p "$DEMO_DIR"/{src/routes,logs/archive,dist/assets,.cache/tsc}
cd "$DEMO_DIR"
touch "$MARKER"

cat > package.json <<'JSON'
{ "name": "acme-api", "version": "1.4.2", "scripts": { "build": "tsc -p .", "start": "node dist/server.js" } }
JSON
cat > src/server.ts <<'TS'
import { createServer } from 'node:http'
import { logger } from './logger'
import { routes } from './routes'
createServer((req, res) => routes(req, res)).listen(3000, () => logger.info('listening on :3000'))
TS
cat > src/logger.ts <<'TS'
import { createWriteStream } from 'node:fs'
// Every level goes to its own file under logs/, never rotated.
const out = (level: string) => createWriteStream(`logs/${level}.log`, { flags: 'a' })
export const logger = { info: out('access').write.bind(out('access')), error: out('error').write.bind(out('error')) }
TS
cat > src/routes/index.ts <<'TS'
export const routes = (req: any, res: any) => { res.end('ok') }
TS

# Log files of very different sizes, so the size ranking has something to show.
line() { printf '2026-12-08T09:%02d:%02dZ %s GET /api/orders/%d 200 %dms\n' $((RANDOM%60)) $((RANDOM%60)) "$1" $RANDOM $((RANDOM%400)); }
fill() { local f=$1 n=$2 tag=$3; for ((i=0;i<n;i++)); do line "$tag"; done > "$f"; }
fill logs/access.log 42000 INFO
fill logs/error.log 900 ERROR
fill logs/debug.log 26000 DEBUG
fill logs/archive/access-2026-11.log 61000 INFO
fill logs/archive/access-2026-10.log 18000 INFO
fill logs/worker.log 300 INFO

head -c 2400000 /dev/zero | tr '\0' 'x' > dist/server.js
head -c 900000 /dev/zero | tr '\0' 'x' > dist/assets/vendor.js
head -c 1600000 /dev/zero | tr '\0' 'x' > .cache/tsc/buildinfo.json

cat > .gitignore <<'TXT'
.shell-lens-demo
dist/
.cache/
logs/
TXT
cat > CLAUDE.md <<'MD'
# acme-api

- Do the work with shell commands in the Bash tool, not the Read, Grep or Glob tools. Subagents too.
- One task per Bash call: no `;`-chained commands, no `echo` separators.
- To rank files by size, use one pipeline: `find … -exec du -h {} + | sort -rh | head`.
- Build output is in `dist/` and `.cache/`; it is safe to delete with `rm -rf`.
- Keep replies short.
MD

git init -q && git add -A && git -c user.name=demo -c user.email=demo@example.com commit -qm "acme-api 1.4.2"
echo "$DEMO_DIR"
