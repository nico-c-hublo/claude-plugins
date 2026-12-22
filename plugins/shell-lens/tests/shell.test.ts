import { expect, test } from 'claude-code/testing'

import { annotate, breakLine, countSteps, details, firstDanger, explainScript, pretty, separatorsOf, foldHeredocs, places } from '../hooks/shell'
import { plain, render } from '../hooks/screen'
import { MAX_LINES, parse, prompt } from '../hooks/explain'
import { worstDanger } from '../hooks/glossary'

// The breakdown: commands split where the shell splits them, joined as the shell joins them.

test('a pipeline and && chain become steps with their joiners', async () => {
  const steps = explainScript('cd /repo && git log --oneline -n 5 | head -3')
  expect(steps.map(s => [s.joiner, s.text])).toEqual([
    ['first', 'cd /repo'],
    ['and', 'git log --oneline -n 5'],
    ['pipe', 'head -3'],
  ])
  expect(steps[1]!.what).toBe('show commit history')
  expect(steps[1]!.explain).toContain('--oneline: one line per commit')
})

test('bundled short flags and redirections are explained', async () => {
  const [grep] = explainScript('grep -rn TODO src 2>/dev/null > out.txt')
  expect(grep!.explain).toContain('-r: in folders, recursively')
  expect(grep!.explain).toContain('-n: show line numbers')
  expect(grep!.notes).toEqual(['2>/dev/null: discard errors', '>out.txt: write output to out.txt (overwrite)'])
})

test('quotes keep their operators: a | inside quotes is no pipe', async () => {
  const steps = explainScript(`grep -E 'a|b' file.txt; echo "x && y"`)
  expect(steps.map(s => s.text)).toEqual([`grep -E 'a|b' file.txt`, `echo "x && y"`])
})

test('nested scripts are explained one level deeper', async () => {
  const [step] = explainScript(`bash -c 'cd /tmp && rm -rf build'`)
  expect(step!.explain).toBe('run a bash script given inline')
  expect(step!.nested.map(s => s.text)).toEqual(['cd /tmp', 'rm -rf build'])
  expect(step!.nested[1]!.explain).toContain('delete files')

  const [sub] = explainScript('echo "branch: $(git rev-parse --abbrev-ref HEAD)"')
  expect(sub!.nested[0]!.text).toBe('git rev-parse --abbrev-ref HEAD')

  const [find] = explainScript(`find . -name '*.tmp' -exec rm {} \\;`)
  expect(find!.nested[0]!.text).toBe('rm {}')

  const steps = explainScript(`git ls-files | xargs -I{} wc -l {}`)
  expect(steps[1]!.nested[0]!.text).toBe('wc -l {}')
  expect(countSteps(steps)).toBe(3)
})

test('wrappers explain the command they run', async () => {
  const [step] = explainScript('timeout 30 env FOO=1 pnpm nx test api')
  expect(step!.explain).toContain('time limit')
  expect(step!.nested[0]!.explain).toContain('with the environment set')
  expect(step!.nested[0]!.nested[0]!.explain).toContain('run a project’s tests')
})

test('a heredoc body is not read as commands', async () => {
  const steps = explainScript("cat > f.txt <<'EOF'\nrm -rf /\nEOF\nls")
  expect(steps.map(s => s.text)).toEqual(["cat >f.txt <<'EOF'", 'ls'])
})

test('pretty lays one command per line, joiners leading', async () => {
  expect(pretty('cd /a && npm test | tee log; echo done')).toBe('cd /a\n&& npm test\n| tee log\necho done')
  expect(pretty('for f in *.ts; do wc -l $f; done')).toBe('for f in *.ts\ndo\n  wc -l $f\ndone')
})

test('command -v looks a command up, and runs nothing', async () => {
  const [step] = explainScript('command -v bun node')
  expect(step!.what).toBe('say where a command is found')
  expect(step!.nested).toEqual([])
  expect(firstDanger(explainScript('command -v rm'))).toBeNull()
  expect(explainScript('command rm x')[0]!.nested[0]!.text).toBe('rm x')
})

test('a heredoc says where its text goes', async () => {
  const what = (command: string) => explainScript(command)[0]!.what
  expect(what("cat > out.txt <<'EOF'\nhi\nEOF")).toBe('write the text below to out.txt, replacing it')
  expect(what('cat >> out.txt <<EOF\nhi\nEOF')).toBe('add the text below to the end of out.txt')
  expect(what('cat <<EOF\nhi\nEOF')).toBe('print the text below')
  expect(what("python3 - a <<'PY'\nprint(1)\nPY")).toBe('run the Python script below')
  expect(what('node <<EOF\n1\nEOF')).toBe('run the JavaScript script below')
  expect(what('python3 x.py <<EOF\n1\nEOF')).toBe('run Python')
  expect(what('cat notes.txt <<EOF\n1\nEOF')).toBe('print file contents')
  expect(details(explainScript("cat > out.txt <<'EOF'\nhi\nEOF")[0]!)).toBe('')
})

test('an echo of a separator is a title, not a step to explain', async () => {
  const separator = (command: string) => separatorsOf(explainScript(command))[0]
  expect(separator('echo "--- HEAD not yet in origin/main:"')).toEqual({ title: 'HEAD not yet in origin/main', printed: '--- HEAD not yet in origin/main:' })
  expect(separator('echo ---')?.title).toBe('')
  expect(separator('echo "=== $f ==="')?.title).toBe('$f')
  expect(separator('echo -e "\\n== sizes"')?.title).toBe('sizes')
  expect(separator('echo done')).toBeNull()
  expect(separator('echo --- > notes.md')).toBeNull()
  expect(separator('echo "--- $(date)"')).toBeNull()
})

test('an echo said on a condition, or piped on, stays a step', async () => {
  const titles = (command: string) => separatorsOf(explainScript(command)).map(s => s?.title ?? null)
  expect(titles('a && echo --- && b')).toEqual([null, '', null])
  expect(titles('for f in *; do echo "== $f"; cat $f; done')).toEqual([null, '$f', null])
  expect(titles('a && echo "== OK"')).toEqual([null, null])
  expect(titles('a && echo "== OK" || echo "== KO"')).toEqual([null, null, null])
  expect(titles('echo "== x" | wc')).toEqual([null, null])
  expect(titles('if a; then echo "== x"; fi')).toEqual([null, null])
})

test('each pipeline is numbered, and says which one it waits for', async () => {
  const of = (command: string) => places(explainScript(command), () => true).map(p => [p.number, p.lead])
  expect(of('a | b && c; d')).toEqual([[1, ''], [null, ''], [2, 'if 1 worked: '], [3, '']])
  expect(of('a && b && c || d')).toEqual([[1, ''], [2, 'if 1 worked: '], [3, 'if 2 worked: '], [4, 'if that failed: ']])
  expect(of('a || b && c')).toEqual([[1, ''], [2, 'if 1 failed: '], [3, 'if that worked: ']])
  expect(of('a; b &&  c')).toEqual([[1, ''], [2, ''], [3, 'if 2 worked: ']])
  // One pipeline alone needs no number.
  expect(of('a | b')).toEqual([[null, ''], [null, '']])
  // A step that is not shown takes none.
  expect(places(explainScript('cd x && ls && pwd'), (_, i) => i > 0).map(p => [p.number, p.lead])).toEqual([[null, ''], [1, ''], [2, 'if 1 worked: ']])
})

test('a long heredoc is folded to its first lines', async () => {
  const long = ['cat <<EOF', '1', '2', '3', '4', '5', '6', 'EOF', 'ls'].join('\n')
  expect(foldHeredocs(long)).toEqual({ code: ['cat <<EOF', '1', '2', '3', '… 3 more lines', 'EOF', 'ls'].join('\n'), isFolded: true })
  const short = 'cat <<EOF\n1\n2\nEOF'
  expect(foldHeredocs(short)).toEqual({ code: short, isFolded: false })
  expect(foldHeredocs('grep x <<<"$y"').isFolded).toBe(false)
})

// The output: replayed as a terminal would leave it.

test('a spinner redrawn with \\r shows its last frame', async () => {
  const screen = render('working |\rworking /\rworking -\rdone.    \nnext line\n')
  expect(screen.lines.map(plain)).toEqual(['done.', 'next line'])
})

test('a menu redrawn with cursor-up and erase-line shows its final state, in colour', async () => {
  const frame = (pick: number) =>
    ['apple', 'banana', 'cherry'].map((f, i) => (i === pick ? `\x1b[36m> ${f}\x1b[0m` : `  ${f}`)).join('\n') + '\n'
  const out = frame(0) + '\x1b[3A\x1b[2K' + frame(2).replace(/\n/g, '\n\x1b[2K')
  const screen = render(out)
  expect(screen.lines.map(plain)).toEqual(['  apple', '  banana', '> cherry'])
  expect(screen.lines[2]![0]!.fg).toBe('#11a8cd')
})

test('a full-screen app keeps its last frame apart', async () => {
  const screen = render('before\n\x1b[?1049h\x1b[2J\x1b[H  Select a file\n> a.ts\x1b[?1049lafter\n')
  expect(screen.lines.map(plain)).toEqual(['before', 'after'])
  expect(screen.fullScreen?.map(plain)).toEqual(['  Select a file', '> a.ts'])
})

test('256 and true colours, bold and links', async () => {
  const screen = render('\x1b[1;38;5;196mred\x1b[0m \x1b[38;2;0;128;255mblue\x1b[0m \x1b]8;;https://x.y\x07link\x1b]8;;\x07')
  const [line] = screen.lines
  expect(line!.map(s => s.text)).toEqual(['red', ' ', 'blue', ' link'])
  expect(line![0]).toEqual({ text: 'red', bold: true, fg: '#ff0000' })
  expect(line![2]!.fg).toBe('#0080ff')
})

test('danger names the first destructive step, nested steps included', async () => {
  expect(firstDanger(explainScript('rm -rf dist'))).toBe('DELETE')
  expect(firstDanger(explainScript('git push --force origin main'))).toBe('FORCE')
  expect(firstDanger(explainScript('find . -name "*.tmp" -exec rm {} \;'))).toBe('DELETE')
  expect(firstDanger(explainScript('git reset --hard HEAD~1'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git checkout -- src/app.ts'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git checkout .'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git restore src/app.ts'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git restore --staged --worktree src/app.ts'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git stash drop'))).toBe('DELETE')
  expect(firstDanger(explainScript('git stash clear'))).toBe('DELETE')
  expect(firstDanger(explainScript('git rebase -i HEAD~3'))).toBe('REWRITE')
  expect(firstDanger(explainScript('git clean -fd'))).toBe('DELETE')
  expect(firstDanger(explainScript('truncate -s 0 app.log'))).toBe('DISCARD')
  expect(firstDanger(explainScript('truncate --size=0 app.log'))).toBe('DISCARD')
  expect(firstDanger(explainScript('dd if=/dev/zero of=disk.img bs=1M count=1'))).toBe('REWRITE')
  expect(firstDanger(explainScript('echo hi > notes.txt'))).toBe('REWRITE')
  expect(firstDanger(explainScript('echo hi > /tmpfiles/notes.txt'))).toBe('REWRITE')
  expect(firstDanger(explainScript('sudo sort data > "out file.txt"'))).toBe('REWRITE')
  expect(firstDanger(explainScript('cat ubuntu.iso > /dev/disk4'))).toBe('REWRITE')
  expect(firstDanger(explainScript('dd if=ubuntu.iso of=/dev/sda bs=4M'))).toBe('REWRITE')
  expect(firstDanger(explainScript('make >& build.log'))).toBe('REWRITE')
  expect(firstDanger(explainScript('echo x > /tmp/../Users/me/.zshrc'))).toBe('REWRITE')
  expect(firstDanger(explainScript('git checkout -f main'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git checkout --force main'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git checkout -p'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git checkout HEAD~1 -- src/'))).toBe('DISCARD')
  expect(firstDanger(explainScript('truncate -s 0K app.log'))).toBe('DISCARD')
  expect(firstDanger(explainScript('truncate -s -1G app.log'))).toBe('DISCARD')
  expect(firstDanger(explainScript("truncate -s '<1M' app.log"))).toBe('DISCARD')
  expect(firstDanger(explainScript('truncate -s /2 app.log'))).toBe('DISCARD')
  expect(firstDanger(explainScript('truncate -cs0 app.log'))).toBe('DISCARD')
  expect(firstDanger(explainScript('git rebase --continue'))).toBe('REWRITE')
  expect(firstDanger(explainScript('cat new.cfg | tee ~/.config/app.cfg'))).toBe('REWRITE')
  expect(firstDanger(explainScript('ls -la && git status'))).toBeNull()
})

test('the safe forms of those commands raise no danger', async () => {
  expect(firstDanger(explainScript('git checkout main'))).toBeNull()
  expect(firstDanger(explainScript('git checkout -b feature'))).toBeNull()
  expect(firstDanger(explainScript('git restore --staged src/app.ts'))).toBeNull()
  expect(firstDanger(explainScript('git stash list'))).toBeNull()
  expect(firstDanger(explainScript('git stash pop'))).toBeNull()
  expect(firstDanger(explainScript('git clean -n'))).toBeNull()
  expect(firstDanger(explainScript('git clean -nd'))).toBeNull()
  expect(firstDanger(explainScript('truncate -s 10M disk.img'))).toBeNull()
  expect(firstDanger(explainScript('dd if=disk.img of=/dev/null bs=1M'))).toBeNull()
  expect(firstDanger(explainScript('echo hi >> notes.txt'))).toBeNull()
  expect(firstDanger(explainScript('make > /dev/null 2>&1'))).toBeNull()
  expect(firstDanger(explainScript('make 2>/dev/stderr'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test > /tmp/test.log 2>&1'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test > /private/tmp/test.log'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test > "$TMPDIR/test.log"'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test > ${TMPDIR:-/tmp}/test.log'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test > /var/folders/xy/T/test.log'))).toBeNull()
  expect(firstDanger(explainScript('cat <<EOF\nhi\nEOF'))).toBeNull()
  expect(firstDanger(explainScript('dd if=disk.img of=/dev/stdout'))).toBeNull()
  expect(firstDanger(explainScript('make >/dev/tty 2>&1'))).toBeNull()
  expect(firstDanger(explainScript('make 3>&-'))).toBeNull()
  expect(firstDanger(explainScript('git checkout main --'))).toBeNull()
  expect(firstDanger(explainScript('truncate -s +1G disk.img'))).toBeNull()
  expect(firstDanger(explainScript('git rebase --abort'))).toBeNull()
  expect(firstDanger(explainScript('git rebase --quit'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test | tee -a run.log'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test | tee /tmp/run.log'))).toBeNull()
  expect(firstDanger(explainScript('pnpm test | tee'))).toBeNull()
})

test('writing into a temp folder held in a variable raises no danger', async () => {
  const danger = (command: string) => firstDanger(explainScript(command))
  expect(danger('S=/private/tmp/x; echo a > $S/f')).toBeNull()
  expect(danger('S=/tmp/x\necho a > "${S}/f"')).toBeNull()
  expect(danger('S=$(mktemp -d); echo a | tee $S/f')).toBeNull()
  // Not known to be temporary where it is used: the warning stays.
  expect(danger('echo a > $S/f')).toBe('REWRITE')
  expect(danger('S=/tmp/x; S=$HOME; echo a > $S/f')).toBe('REWRITE')
  expect(danger('S=/tmp/x; read -r S; echo a > $S/f')).toBe('REWRITE')
  expect(danger('false || S=/tmp/x; echo a > $S/f')).toBe('REWRITE')
  expect(danger('if x; then y; S=/tmp/x; fi; echo a > $S/f')).toBe('REWRITE')
  expect(danger('S=/tmp/x & echo a > $S/f')).toBe('REWRITE')
  expect(danger('S=/tmp/x echo a > $S/f')).toBe('REWRITE')
  expect(danger('S=/tmp/x; for S in a b; do echo a > $S/f; done')).toBe('REWRITE')
  expect(danger('S=/tmp/x/../../etc; echo a > $S/f')).toBe('REWRITE')
})

test('danger comes from the glossary entry, never from the words of the command', async () => {
  // A program name in capitals is not a warning.
  expect(firstDanger(explainScript('./scripts/FORCE-sync.sh'))).toBeNull()
  // -D deletes, by force: the kind of loss wins, whatever the order of the words.
  expect(firstDanger(explainScript('git branch -D old'))).toBe('DELETE')
  // The safe form of a forced push is written "force" and stays safe.
  expect(firstDanger(explainScript('git push --force-with-lease'))).toBeNull()
  // The step carries the kind; its explanation is in plain case.
  const [step] = explainScript('git reset --hard HEAD~1')
  expect(step!.danger).toBe('discard')
  expect(step!.explain).toContain('--hard: discard all changes')
})

test('when a step has several dangers, a fixed order picks one', async () => {
  expect(worstDanger('force', 'delete')).toBe('delete')
  expect(worstDanger('delete', 'force')).toBe('delete')
  expect(worstDanger('merge', 'rewrite')).toBe('rewrite')
  expect(worstDanger(null, 'merge')).toBe('merge')
  expect(worstDanger(null, null)).toBeNull()
})

// Each line of the laid-out command beside the step it runs.

const lines = (rows: ReturnType<typeof annotate>) => rows?.map(r => [r.code, r.step?.text ?? null])

test('annotate puts each step beside its line', async () => {
  const rows = annotate('cd /a && grep -rn x src 2>/dev/null | head -20')
  expect(lines(rows)).toEqual([
    ['cd /a', 'cd /a'],
    ['&& grep -rn x src 2>/dev/null', 'grep -rn x src 2>/dev/null'],
    ['| head -20', 'head -20'],
  ])
})

test('annotate leaves loop and if keywords without a step', async () => {
  expect(lines(annotate('for f in *.ts; do wc -l $f; done'))).toEqual([
    ['for f in *.ts', 'for f in *.ts'],
    ['do', null],
    ['  wc -l $f', 'wc -l $f'],
    ['done', null],
  ])
  expect(lines(annotate('if grep -q x f; then echo yes; else echo no; fi'))).toEqual([
    ['if grep -q x f', 'grep -q x f'],
    ['then', null],
    ['  echo yes', 'echo yes'],
    ['else', null],
    ['  echo no', 'echo no'],
    ['fi', null],
  ])
})

test('annotate leaves heredoc bodies and comments without a step', async () => {
  expect(lines(annotate("cat > f.txt <<'EOF'\nrm -rf /\nEOF\nls"))).toEqual([
    ["cat > f.txt <<'EOF'", "cat >f.txt <<'EOF'"],
    ['rm -rf /', null],
    ['EOF', null],
    ['ls', 'ls'],
  ])
  expect(annotate("cat > f.txt <<'EOF'\nrm -rf /\nEOF\nls")!.map(r => r.input ?? null)).toEqual([null, 'body', 'end', null])
  expect(lines(annotate('# list them\nls'))).toEqual([
    ['# list them', null],
    ['ls', 'ls'],
  ])
})

test('annotate gives up where lines and steps do not match one to one', async () => {
  expect(annotate('( cd x; ls )')).toBeNull()
  expect(annotate('sleep 1 & echo hi')).toBeNull()
})

test('a step says what it does apart from its flags and redirections', async () => {
  const [grep] = explainScript('grep -rn TODO src 2>/dev/null')
  expect(grep!.what).toBe('search text for a pattern')
  expect(grep!.flags).toEqual(['-r: in folders, recursively', '-n: show line numbers'])
  expect(details(grep!)).toBe('-r in folders, recursively · -n show line numbers · 2>/dev/null discard errors')
  const [, then] = explainScript('if true; then ls -a; fi')
  expect(then!.what).toBe('then list files')
})

test('commands agents commonly run are annotated, not left to the fallback', async () => {
  const commands = [
    'cd /repo && git diff --stat main...HEAD',
    'grep -rn "TODO" src --include=*.ts | wc -l',
    'pnpm nx test api --skip-nx-cache 2>&1 | tail -40',
    'find . -name "*.test.ts" -not -path "*/node_modules/*" | head -20',
    'git add -A && git commit -m "fix: handle empty list" && git push -u origin HEAD',
    'for f in src/*.ts; do echo "== $f"; wc -l "$f"; done',
    'if [ -f package.json ]; then jq .scripts package.json; else echo none; fi',
    'gh pr checks 25 2>&1 || true',
    'echo "branch: $(git rev-parse --abbrev-ref HEAD)"',
    'git ls-files | xargs -I{} wc -l {} | sort -n | tail -5',
    'export FOO=1; node scripts/run.js --dry-run',
    'while read -r l; do echo "$l"; done < list.txt',
    'timeout 60 pnpm vitest run src/a.test.ts',
    'git diff HEAD~1 -- src/ \\\n  | grep "^+" \\\n  | head',
  ]
  for (const command of commands) expect([command, annotate(command) !== null]).toEqual([command, true])
})

test("parse reads Haiku's numbered lines, 0-based, and drops the rest", () => {
  expect(parse('1: a\nbruit\n3) c\n9: hors bornes', 3)).toEqual({ summary: null, lines: { 0: 'a', 2: 'c' } })
})

test("parse reads Haiku's line 0 as the whole command's summary", () => {
  expect(parse('0: count the TODOs\n2. b\n0: again', 3)).toEqual({ summary: 'count the TODOs', lines: { 1: 'b' } })
})

test('prompt numbers the laid-out lines from 1, at most 40', () => {
  expect(prompt('', 'cd a && ls')).toMatch(/\(none\)[\s\S]*\n1: cd a\n2: && ls$/)
  const long = Array.from({ length: 45 }, (_, i) => `echo ${i}`).join('\n')
  expect(prompt('d', long)).toMatch(new RegExp(`\\n${MAX_LINES}: echo 39\\n\\(5 more lines not shown\\)$`))
})

test('breakLine cuts a long line at a space or after a slash, never mid-word', () => {
  expect(breakLine('ls -la', 40)).toBe('ls -la')
  const line = 'ls -la /private/tmp/claude-501/s/241131215744/scratchpad/trial/work/sub/x.ts /private/tmp/y.ts'
  const broken = breakLine(line, 40)
  const parts = broken.split('\n')
  expect(parts.length).toBeGreaterThan(1)
  for (const p of parts) expect(p.length).toBeLessThanOrEqual(40)
  // Each piece but the last ends at a word or path boundary.
  for (const p of parts.slice(0, -1)) expect(p).toMatch(/(\/|[^ ])$/)
  expect(parts[0]).toBe('ls -la /private/tmp/claude-501/s/')
  // Following pieces sit two past the line's indent; joined back, nothing is lost.
  expect(parts[1]).toMatch(/^ {2}\S/)
  expect(parts.join('').replace(/ /g, '')).toBe(line.replace(/ /g, ''))
  expect(breakLine('  echo aaaa bbbb cccc dddd eeee ffff', 16).split('\n')[1]).toMatch(/^ {4}\S/)
})

test('breakLine cuts at the edge a word longer than the room', () => {
  expect(breakLine('x'.repeat(30), 12).split('\n').map(p => p.trim().length)).toEqual([12, 10, 8])
})
