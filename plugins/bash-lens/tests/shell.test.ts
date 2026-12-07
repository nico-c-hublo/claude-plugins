import { expect, test } from 'claude-code/testing'

import { countSteps, danger, explainScript, pretty } from '../hooks/shell'
import { plain, render } from '../hooks/screen'

// The breakdown: commands split where the shell splits them, joined as the shell joins them.

test('a pipeline and && chain become steps with their joiners', async () => {
  const steps = explainScript('cd /repo && git log --oneline -n 5 | head -3')
  expect(steps.map(s => [s.joiner, s.text])).toEqual([
    ['first', 'cd /repo'],
    ['and', 'git log --oneline -n 5'],
    ['pipe', 'head -3'],
  ])
  expect(steps[1]!.explain).toContain('git log: show commit history')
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
  expect(step!.nested[1]!.explain).toContain('DELETE files')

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

test('danger names the first destructive word, nested steps included', async () => {
  expect(danger(explainScript('rm -rf dist'))).toBe('DELETE')
  expect(danger(explainScript('git push --force origin main'))).toBe('FORCE')
  expect(danger(explainScript('find . -name "*.tmp" -exec rm {} \;'))).toBe('DELETE')
  expect(danger(explainScript('git reset --hard HEAD~1'))).toBe('DISCARD')
  expect(danger(explainScript('ls -la && git status'))).toBeNull()
})
