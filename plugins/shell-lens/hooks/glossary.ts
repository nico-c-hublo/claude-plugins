// Plain-word explanations of the commands and flags agents run most. A command it does not know
// is named, not guessed at; the model explanation (when on) covers the rest.

// What a destructive command or flag does, for the ▲ warning, gravest first. A command or flag is
// destructive because its entry says so, never because of how its text is written.
const DANGERS = ['delete', 'discard', 'rewrite', 'force', 'merge'] as const
export type Danger = (typeof DANGERS)[number]

// The graver of two dangers, by the order above: what one step shows when its command,
// sub-commands and flags have several. (Across steps, the first destructive step wins.)
export const worstDanger = (a: Danger | null, b: Danger | null): Danger | null =>
  a === null ? b : b === null ? a : DANGERS.indexOf(a) <= DANGERS.indexOf(b) ? a : b

// A flag's explanation, or its explanation and danger when it is destructive.
type Flag = string | { what: string; danger: Danger }
// An entry's danger is a kind, or a rule that reads the words after the (sub-)command when only
// some uses destroy something (git restore without --staged, dd with of=).
type Entry = { what: string; danger?: Danger | ((args: string[]) => Danger | null); flags?: Record<string, Flag>; sub?: Record<string, Entry> }

// Whether the words hold a flag, short ones bundled included (-n in -nd).
const has = (args: string[], ...flags: string[]): boolean =>
  args.some(a => flags.includes(a.split('=')[0]!) || flags.some(f => /^-[A-Za-z]$/.test(f) && /^-[A-Za-z]{2,}$/.test(a) && a.includes(f[1]!)))

// Where writing over a file loses nothing worth a warning: a stream (/dev/null, /dev/stderr; not a
// disk such as /dev/sda), or a temp folder agents write scratch output to, unless .. climbs out.
const STREAM = /^\/dev\/(null|stdout|stderr|tty|fd\/\d+)$/
const TEMP = /^(\/(private\/)?tmp\/|\/(private\/)?var\/folders\/|\$\{?TMPDIR\b)/
const harmless = (path: string): boolean => STREAM.test(path) || (TEMP.test(path) && !/(^|\/)\.\.(\/|$)/.test(path))

// The sizes truncate is given: -s N, -sN, -cs N, --size=N, --size N.
const sizesOf = (args: string[]): string[] =>
  args.flatMap((a, i) => {
    const m = /^--size=(.*)$/.exec(a) ?? /^-[a-rt-zA-Z]*s(.+)$/.exec(a)
    if (m) return [m[1]!]
    return (a === '--size' || /^-[a-rt-zA-Z]*s$/.test(a)) && args[i + 1] !== undefined ? [args[i + 1]!] : []
  })

// What a simple command does, from the glossary: the line beside its code.
export type Parts = { what: string; flags: string[]; danger: Danger | null }

// An entry's danger, its rule applied to the words that follow it.
const entryDanger = (e: Entry, args: string[]): Danger | null => (typeof e.danger === 'function' ? e.danger(args) : (e.danger ?? null))

const flagWhat = (f: Flag): string => (typeof f === 'string' ? f : f.what)
const flagDanger = (f: Flag): Danger | null => (typeof f === 'string' ? null : f.danger)

const G: Record<string, Entry> = {
  ls: { what: 'list files', flags: { '-l': 'details', '-a': 'hidden files too', '-h': 'readable sizes', '-t': 'newest first', '-R': 'recursive', '-1': 'one per line', '-d': 'the folder itself' } },
  cat: { what: 'print file contents', flags: { '-n': 'number lines' } },
  bat: { what: 'print file contents, highlighted' },
  head: { what: 'keep the first lines', flags: { '-n': 'how many lines', '-c': 'how many bytes' } },
  tail: { what: 'keep the last lines', flags: { '-n': 'how many lines', '-f': 'keep following new lines', '-F': 'keep following, across rotations' } },
  less: { what: 'page through text' },
  grep: {
    what: 'search text for a pattern',
    flags: { '-r': 'in folders, recursively', '-R': 'in folders, following links', '-n': 'show line numbers', '-i': 'ignore case', '-v': 'keep non-matching lines', '-l': 'list matching files only', '-L': 'list non-matching files', '-c': 'count matches', '-o': 'print only the match', '-E': 'extended regex', '-F': 'fixed string, no regex', '-w': 'whole words', '-x': 'whole lines', '-q': 'quiet: only the exit status', '-s': 'hide file errors', '-h': 'no file names', '-H': 'with file names', '-A': 'lines after', '-B': 'lines before', '-C': 'lines around', '-m': 'stop after N matches', '-e': 'pattern', '--include': 'only files matching', '--exclude': 'skip files matching', '--exclude-dir': 'skip folders', '--color': 'colour matches' },
  },
  rg: { what: 'search files for a pattern (ripgrep)', flags: { '-n': 'line numbers', '-i': 'ignore case', '-l': 'list files only', '-g': 'glob filter', '-t': 'file type', '-F': 'fixed string', '-w': 'whole words', '-A': 'lines after', '-B': 'lines before', '-C': 'lines around', '--hidden': 'hidden files too', '-u': 'unrestricted' } },
  sed: { what: 'edit text by rules', flags: { '-n': 'print only what is asked', '-i': 'edit the file in place', '-E': 'extended regex', '-e': 'script' } },
  awk: { what: 'process text by columns', flags: { '-F': 'field separator', '-v': 'set a variable' } },
  find: { what: 'find files', flags: { '-name': 'by name', '-iname': 'by name, any case', '-type': 'by type (f file, d folder)', '-path': 'by path', '-maxdepth': 'depth limit', '-mindepth': 'minimum depth', '-mtime': 'by age in days', '-mmin': 'by age in minutes', '-newer': 'newer than', '-size': 'by size', '-exec': 'run a command on each', '-delete': { what: 'delete matches', danger: 'delete' }, '-print0': 'NUL-separated output', '-prune': 'skip that branch', '-not': 'not', '-o': 'or', '-empty': 'empty ones' } },
  fd: { what: 'find files', flags: { '-e': 'by extension', '-t': 'by type', '-H': 'hidden too', '-x': 'run a command on each' } },
  xargs: { what: 'build commands from input', flags: { '-I': 'placeholder for each item', '-n': 'items per command', '-0': 'NUL-separated input', '-P': 'in parallel', '-r': 'skip when input is empty', '-L': 'lines per command' } },
  sort: { what: 'sort lines', flags: { '-n': 'numerically', '-r': 'reversed', '-u': 'unique', '-k': 'by column', '-t': 'column separator', '-h': 'human sizes', '-V': 'version order' } },
  uniq: { what: 'drop repeated lines', flags: { '-c': 'count them', '-d': 'only repeated ones', '-u': 'only unique ones' } },
  wc: { what: 'count', flags: { '-l': 'lines', '-w': 'words', '-c': 'bytes', '-m': 'characters' } },
  cut: { what: 'cut columns out of lines', flags: { '-d': 'separator', '-f': 'fields', '-c': 'characters' } },
  tr: { what: 'translate characters', flags: { '-d': 'delete them', '-s': 'squeeze repeats' } },
  tee: {
    what: 'copy input to a file and to output',
    // Without -a, tee writes over its files, as > does.
    danger: args => (!has(args, '-a', '--append') && args.some(a => !a.startsWith('-') && !harmless(a)) ? 'rewrite' : null),
    flags: { '-a': 'append', '--append': 'append' },
  },
  truncate: {
    what: 'set the size of files',
    // To zero (0, 0K, 0MiB) or smaller (-1G, <1M, /2): content is cut.
    danger: args => (sizesOf(args).some(v => /^(0+([KMGTPEZY](i?B)?|B)?|[-<\/].*)$/i.test(v)) ? 'discard' : null),
    flags: { '-s': 'to this size', '--size': 'to this size', '-c': 'only existing files' },
  },
  dd: { what: 'copy raw bytes', danger: args => (args.some(a => a.startsWith('of=') && !harmless(a.slice(3))) ? 'rewrite' : null) },
  jq: { what: 'query JSON', flags: { '-r': 'raw strings', '-c': 'compact', '-e': 'fail on null', '-s': 'read all into an array', '-n': 'no input', '--arg': 'set a variable' } },
  yq: { what: 'query YAML' },
  column: { what: 'align into columns', flags: { '-t': 'as a table', '-s': 'separator' } },
  diff: { what: 'compare files', flags: { '-u': 'unified format', '-r': 'folders, recursively', '-q': 'only say if they differ' } },
  cd: { what: 'change folder' },
  pushd: { what: 'change folder, remembering the last' },
  popd: { what: 'go back to the remembered folder' },
  pwd: { what: 'print the current folder' },
  echo: { what: 'print text', flags: { '-n': 'no newline', '-e': 'interpret escapes' } },
  printf: { what: 'print formatted text' },
  mkdir: { what: 'create folders', flags: { '-p': 'with parents, no error if present' } },
  rm: { what: 'delete files', danger: 'delete', flags: { '-r': 'folders too, recursively', '-f': 'force, no prompt', '-i': 'ask first' } },
  rmdir: { what: 'delete empty folders' },
  cp: { what: 'copy files', flags: { '-r': 'folders too', '-R': 'folders too', '-p': 'keep attributes', '-a': 'archive: keep everything', '-n': 'never overwrite' } },
  mv: { what: 'move or rename', flags: { '-f': 'overwrite', '-n': 'never overwrite', '-i': 'ask first' } },
  touch: { what: 'create a file or update its time' },
  chmod: { what: 'change permissions', flags: { '+x': 'make executable', '-R': 'recursively' } },
  chown: { what: 'change owner' },
  ln: { what: 'link files', flags: { '-s': 'symbolic', '-f': 'replace existing' } },
  test: { what: 'check a condition' },
  '[': { what: 'check a condition' },
  '[[': { what: 'check a condition' },
  true: { what: 'do nothing, successfully' },
  false: { what: 'do nothing, failing' },
  which: { what: 'find where a command lives' },
  type: { what: 'say what a command name is' },
  export: { what: 'set an environment variable' },
  source: { what: 'run a file in this shell' },
  '.': { what: 'run a file in this shell' },
  read: { what: 'read a line of input' },
  sleep: { what: 'wait' },
  date: { what: 'print the date' },
  basename: { what: 'strip the folder from a path' },
  dirname: { what: 'keep only the folder of a path' },
  realpath: { what: 'resolve a path' },
  readlink: { what: 'resolve a link' },
  du: { what: 'measure disk usage', flags: { '-s': 'totals only', '-h': 'readable sizes', '-d': 'depth' } },
  df: { what: 'show free disk space', flags: { '-h': 'readable sizes' } },
  ps: { what: 'list processes' },
  kill: { what: 'signal a process', flags: { '-9': 'force kill' } },
  pkill: { what: 'signal processes by name' },
  lsof: { what: 'list open files and ports', flags: { '-i': 'network', '-t': 'pids only' } },
  open: { what: 'open with the default app' },
  tar: { what: 'archive files', flags: { '-x': 'extract', '-c': 'create', '-z': 'gzip', '-f': 'archive file', '-v': 'verbose', '-t': 'list', '-C': 'in folder' } },
  unzip: { what: 'extract a zip' },
  zip: { what: 'make a zip' },
  curl: { what: 'make an HTTP request', flags: { '-s': 'silent', '-S': 'still show errors', '-L': 'follow redirects', '-o': 'save to file', '-O': 'save under its name', '-X': 'method', '-H': 'header', '-d': 'body', '-f': 'fail on HTTP errors', '-i': 'show headers', '-I': 'headers only', '-v': 'verbose', '-k': 'skip TLS check', '--data-raw': 'body', '-u': 'credentials' } },
  wget: { what: 'download', flags: { '-q': 'quiet', '-O': 'save to' } },
  ssh: { what: 'run on a remote machine' },
  scp: { what: 'copy to or from a remote machine' },
  rsync: { what: 'sync files', flags: { '-a': 'archive mode', '-v': 'verbose', '-z': 'compress', '--delete': { what: 'delete extra files at the target', danger: 'delete' }, '-n': 'dry run' } },
  make: { what: 'run a Makefile target' },
  node: { what: 'run JavaScript', flags: { '-e': 'inline script', '-p': 'print the result', '--test': 'run tests' } },
  deno: { what: 'run JavaScript/TypeScript (Deno)' },
  bun: { what: 'run JavaScript/TypeScript (Bun)' },
  tsx: { what: 'run TypeScript' },
  python: { what: 'run Python', flags: { '-c': 'inline script', '-m': 'run a module', '-I': 'isolated mode' } },
  python3: { what: 'run Python', flags: { '-c': 'inline script', '-m': 'run a module', '-I': 'isolated mode' } },
  tsc: { what: 'type-check / compile TypeScript', flags: { '-p': 'project', '-b': 'build mode', '--noEmit': 'check only' } },
  npx: { what: 'run a package binary' },
  claude: { what: 'run Claude Code', sub: { plugin: { what: 'manage plugins' }, mcp: { what: 'manage MCP servers' } }, flags: { '-p': 'print mode, non-interactive' } },
  herdr: { what: 'control herdr panes' },
  tmux: { what: 'control tmux' },
  brew: { what: 'Homebrew packages' },
  aws: { what: 'AWS CLI' },
  docker: {
    what: 'Docker',
    sub: { ps: { what: 'list containers' }, run: { what: 'start a container', flags: { '-d': 'detached', '-it': 'interactive', '--rm': 'remove after', '-p': 'publish a port', '-v': 'mount a volume', '-e': 'env var' } }, exec: { what: 'run inside a container', flags: { '-it': 'interactive' } }, logs: { what: 'show container logs', flags: { '-f': 'follow' } }, build: { what: 'build an image' }, compose: { what: 'multi-container stack' }, stop: { what: 'stop a container' }, rm: { what: 'remove a container' }, images: { what: 'list images' } },
  },
  kubectl: {
    what: 'Kubernetes',
    flags: { '-n': 'namespace', '-o': 'output format', '-l': 'label selector', '-A': 'all namespaces', '--context': 'cluster' },
    sub: { get: { what: 'list resources' }, describe: { what: 'describe a resource' }, logs: { what: 'show pod logs', flags: { '-f': 'follow' } }, apply: { what: 'apply manifests' }, delete: { what: 'delete resources', danger: 'delete' }, exec: { what: 'run inside a pod' }, rollout: { what: 'manage a rollout' } },
  },
  gh: {
    what: 'GitHub CLI',
    sub: {
      pr: { what: 'pull requests', sub: { view: { what: 'show a PR' }, create: { what: 'open a PR' }, list: { what: 'list PRs' }, checks: { what: 'show CI checks' }, diff: { what: 'show the PR diff' }, merge: { what: 'merge a PR', danger: 'merge' }, comment: { what: 'comment on a PR' }, checkout: { what: 'check the PR out' }, edit: { what: 'edit a PR' } } },
      run: { what: 'workflow runs', sub: { list: { what: 'list runs' }, view: { what: 'show a run' }, watch: { what: 'follow a run' }, rerun: { what: 're-run a run' } } },
      api: { what: 'call the GitHub API', flags: { '--jq': 'filter the JSON', '-X': 'method', '-f': 'field', '--paginate': 'all pages' } },
      issue: { what: 'issues' },
      repo: { what: 'repositories' },
      search: { what: 'search GitHub' },
    },
  },
  git: {
    what: 'git',
    flags: { '-C': 'in folder', '--no-pager': 'no pager' },
    sub: {
      status: { what: 'show the working tree state', flags: { '-s': 'short', '--short': 'short', '--porcelain': 'machine-readable', '-b': 'with branch' } },
      log: { what: 'show commit history', flags: { '--oneline': 'one line per commit', '-n': 'how many', '--graph': 'as a graph', '--stat': 'with changed files', '-p': 'with diffs', '--all': 'all branches', '--format': 'custom format', '--pretty': 'custom format', '--since': 'since a date', '--author': 'by author', '--grep': 'message matching', '--follow': 'across renames', '-S': 'adding/removing a string' } },
      diff: { what: 'show changes', flags: { '--stat': 'per-file summary', '--name-only': 'file names only', '--name-status': 'names and kind of change', '--cached': 'staged changes', '--staged': 'staged changes', '-U': 'context lines', '--word-diff': 'word by word', '--quiet': 'only the exit status' } },
      show: { what: 'show a commit or file at a commit', flags: { '--stat': 'per-file summary', '--name-only': 'file names only' } },
      add: { what: 'stage changes', flags: { '-A': 'everything', '-p': 'pick hunks', '-u': 'tracked files' } },
      commit: { what: 'record a commit', flags: { '-m': 'message', '-a': 'all tracked changes', '--amend': { what: 'rewrite the last commit', danger: 'rewrite' }, '--fixup': 'fixup for a commit', '--no-verify': 'skip hooks', '-F': 'message from file' } },
      push: { what: 'publish commits', flags: { '-u': 'set upstream', '--force': { what: 'force, overwriting remote', danger: 'force' }, '-f': { what: 'force, overwriting remote', danger: 'force' }, '--force-with-lease': 'force, if nobody else pushed' } },
      pull: { what: 'fetch and integrate', flags: { '--rebase': 'by rebasing', '--ff-only': 'fast-forward only' } },
      fetch: { what: 'download remote commits', flags: { '--all': 'all remotes', '--prune': 'drop deleted branches' } },
      checkout: {
        what: 'switch branch or restore files',
        // Files after --, the whole tree (.), or -f / -p: uncommitted changes are dropped. A file
        // named without -- cannot be told from a branch.
        danger: args => {
          const files = args.indexOf('--')
          return (files >= 0 && files < args.length - 1) || args.includes('.') || has(args, '-f', '--force', '-p', '--patch') ? 'discard' : null
        },
        flags: { '-b': 'new branch', '--': 'files follow', '-f': 'force, dropping local changes', '--force': 'force, dropping local changes', '-p': 'pick changes to drop', '--patch': 'pick changes to drop' },
      },
      switch: { what: 'switch branch', flags: { '-c': 'new branch' } },
      restore: {
        what: 'restore files',
        danger: args => (has(args, '--staged', '-S') && !has(args, '--worktree', '-W') ? null : 'discard'),
        flags: { '--staged': 'unstage', '-S': 'unstage', '--worktree': 'the working files too', '-W': 'the working files too' },
      },
      branch: { what: 'list or manage branches', flags: { '-a': 'all', '-d': 'delete', '-D': { what: 'force delete', danger: 'delete' }, '-r': 'remote', '--show-current': 'print the current one', '-v': 'with last commit' } },
      rebase: {
        what: 'replay commits onto another base',
        // --abort and the like rewrite nothing: they stop, edit the plan or show.
        danger: args => (has(args, '--abort', '--quit', '--edit-todo', '--show-current-patch') ? null : 'rewrite'),
        flags: { '-i': 'interactive', '--onto': 'onto', '--continue': 'continue', '--abort': 'abort', '--quit': 'stop, leaving HEAD where it is', '--edit-todo': 'edit the plan', '--autosquash': 'apply fixups' },
      },
      merge: { what: 'merge a branch', flags: { '--no-ff': 'always a merge commit', '--abort': 'abort', '--ff-only': 'fast-forward only' } },
      stash: { what: 'set changes aside', sub: { push: { what: 'set changes aside' }, pop: { what: 'bring changes back' }, list: { what: 'list stashes' }, apply: { what: 'apply a stash' }, drop: { what: 'drop a stash', danger: 'delete' }, clear: { what: 'drop every stash', danger: 'delete' } } },
      reset: { what: 'move the branch / unstage', flags: { '--hard': { what: 'discard all changes', danger: 'discard' }, '--soft': 'keep changes staged', '--mixed': 'keep changes unstaged' } },
      'rev-parse': { what: 'resolve a name to an id', flags: { '--show-toplevel': 'repo root', '--abbrev-ref': 'branch name', 'HEAD': 'current commit' } },
      'merge-base': { what: 'find the common ancestor' },
      remote: { what: 'manage remotes', flags: { '-v': 'with URLs' } },
      clone: { what: 'copy a repository' },
      'cherry-pick': { what: 'apply a commit here' },
      revert: { what: 'undo a commit with a new one' },
      blame: { what: 'show who last changed each line' },
      grep: { what: 'search tracked files', flags: { '-n': 'line numbers', '-i': 'ignore case', '-l': 'files only', '-w': 'whole words', '-E': 'extended regex', '-e': 'pattern' } },
      'ls-files': { what: 'list tracked files' },
      tag: { what: 'list or make tags' },
      worktree: { what: 'manage worktrees', sub: { add: { what: 'add a worktree' }, list: { what: 'list worktrees' }, remove: { what: 'remove a worktree' } } },
      config: { what: 'read or set config' },
      clean: { what: 'delete untracked files', danger: args => (has(args, '-n', '--dry-run') ? null : 'delete'), flags: { '-f': 'force', '-d': 'folders too', '-n': 'dry run', '--dry-run': 'dry run', '-x': 'ignored files too' } },
    },
  },
  npm: { what: 'npm', sub: { install: { what: 'install dependencies' }, i: { what: 'install dependencies' }, run: { what: 'run a package script' }, test: { what: 'run tests' }, ci: { what: 'clean install' }, view: { what: 'show package info' } } },
  yarn: { what: 'yarn' },
  pnpm: {
    what: 'pnpm',
    flags: { '-F': 'in workspace package', '--filter': 'in workspace package', '-C': 'in folder', '-w': 'at the workspace root', '-r': 'in every package' },
    sub: { install: { what: 'install dependencies' }, i: { what: 'install dependencies' }, add: { what: 'add a dependency' }, run: { what: 'run a package script' }, exec: { what: 'run a local binary' }, dlx: { what: 'run a package without installing' }, test: { what: 'run tests' }, nx: { what: 'run Nx' }, format: { what: 'format code' }, why: { what: 'explain why a package is installed' } },
  },
  nx: {
    what: 'Nx',
    flags: { '--skip-nx-cache': 'ignore the cache', '--output-style': 'log style', '-p': 'projects', '-t': 'targets' },
    sub: { test: { what: 'run a project’s tests' }, lint: { what: 'lint a project' }, typecheck: { what: 'type-check a project' }, build: { what: 'build a project' }, serve: { what: 'serve a project' }, 'run-many': { what: 'run a target in several projects' }, affected: { what: 'run on affected projects' }, 'format:write': { what: 'format files' }, 'format:check': { what: 'check formatting' }, show: { what: 'show project info' }, graph: { what: 'show the project graph' } },
  },
  vitest: { what: 'run Vitest tests', flags: { '-t': 'test name filter', '--run': 'once, no watch' } },
  jest: { what: 'run Jest tests' },
  prisma: { what: 'Prisma', sub: { generate: { what: 'generate the client' }, migrate: { what: 'run migrations' } } },
  ht: { what: 'hublo-tools' },
  psql: { what: 'query Postgres', flags: { '-c': 'run this SQL', '-U': 'user', '-d': 'database', '-h': 'host' } },
  sqlite3: { what: 'query SQLite' },
}

// Runners whose next word is another command of the table.
G.pnpm!.sub!.nx = G.nx!
G.pnpm!.sub!.exec = { what: 'run a local binary', sub: { nx: G.nx!, tsc: G.tsc!, vitest: G.vitest!, prisma: G.prisma! } }
G.npx!.sub = { nx: G.nx!, tsc: G.tsc!, vitest: G.vitest!, prisma: G.prisma!, jest: G.jest! }

// A command's name without its folder: /usr/bin/rm -> rm.
export const basename = (cmd: string) => cmd.slice(cmd.lastIndexOf('/') + 1)

// A redirection's stream number, then its operator: 2>, >>, <<-, &>, >&, <<< and the rest.
export const REDIRECT = /^(\d*)(<<<|<<-?|>>|>&|<&|&>>|&>|>\||<>|>|<)/

// Explains a simple command from its unquoted words: what it is and its sub-commands, then each
// flag it knows, explained ("-r: in folders, recursively"), and the gravest danger of the command,
// the sub-commands and the flags it matched.
export const describeParts = (values: string[]): Parts => {
  const name = basename(values[0]!)
  const found = G[name]
  if (!found) {
    if (name.startsWith('./') || values[0]!.includes('/')) return { what: `run the program ${name}`, flags: [], danger: null }
    return { what: `run ${name}`, flags: [], danger: null }
  }
  let entry: Entry = found
  let label = entry.what
  let pathDanger = entryDanger(entry, values.slice(1))
  const flagsSeen: string[] = []
  let flagTable: Record<string, Flag> = { ...entry.flags }
  // Walk sub-commands (git stash pop), skipping the parent's flags and their values.
  for (let i = 1; i < values.length; i++) {
    const v = values[i]!
    if (v.startsWith('-')) {
      flagsSeen.push(v)
      // -C <dir> / -F <pkg> / -n <ns>: skip the value too.
      if (/^-[A-Za-z]$/.test(v) && entry.sub && flagTable[v] && /folder|package|namespace|cluster|project/.test(flagWhat(flagTable[v]!))) i++
      continue
    }
    const sub: Entry | undefined = entry.sub?.[v]
    if (!sub) break
    entry = sub
    pathDanger = worstDanger(pathDanger, entryDanger(sub, values.slice(i + 1)))
    label = `${name} ${values.slice(1, i + 1).filter(x => !x.startsWith('-')).join(' ')}: ${sub.what}`
    flagTable = { ...flagTable, ...sub.flags }
  }
  for (const v of values.slice(1)) if (v.startsWith('-') && !flagsSeen.includes(v)) flagsSeen.push(v)
  const known = flagsSeen.flatMap(f => explainFlag(f, flagTable))
  return {
    what: label,
    flags: [...new Set(known.map(k => k.text))],
    danger: known.reduce((d, k) => worstDanger(d, k.danger), pathDanger),
  }
}

// A flag explained ("-r: in folders, recursively") with its danger; bundled short flags give one
// each. Empty when the table does not know it.
const explainFlag = (flag: string, table: Record<string, Flag>): { text: string; danger: Danger | null }[] => {
  const [key, val] = flag.includes('=') ? [flag.slice(0, flag.indexOf('=')), flag.slice(flag.indexOf('=') + 1)] : [flag, undefined]
  const f = table[key]
  if (f) return [{ text: `${key}: ${flagWhat(f)}${val ? ` ${val}` : ''}`, danger: flagDanger(f) }]
  // Bundled short flags: -rn → -r, -n. Numeric (-5) → count.
  if (/^-\d+$/.test(key)) return [{ text: `${key}: ${key.slice(1)} of them`, danger: null }]
  if (/^-[A-Za-z]{2,}$/.test(key)) {
    const each = [...key.slice(1)].map(c => `-${c}`)
    if (each.every(c => table[c])) return each.map(c => ({ text: `${c}: ${flagWhat(table[c]!)}`, danger: flagDanger(table[c]!) }))
  }
  return []
}

const REDIRECT_TARGET = new RegExp(`${REDIRECT.source}(.*)$`)

// What a redirection destroys: writing to a file (>, >|, &>, or >& followed by a file name rather
// than a stream number) replaces its content. Appending (>>) and the harmless targets lose nothing.
export const redirectDanger = (r: string): Danger | null => {
  const m = REDIRECT_TARGET.exec(r)
  if (!m) return null
  const [, , op, target] = m
  const t = target!.replace(/^['"]|['"]$/g, '')
  const writes = op === '>' || op === '>|' || op === '&>' || (op === '>&' && !/^(\d+-?|-)$/.test(t))
  return writes && t !== '' && !harmless(t) ? 'rewrite' : null
}

export const describeRedirect = (r: string): string => {
  const m = REDIRECT_TARGET.exec(r)
  if (!m) return r
  const [, fd, op, target] = m
  const t = target!.replace(/^['"]|['"]$/g, '')
  const stream = fd === '2' ? 'errors' : fd === '' || fd === '1' ? 'output' : `stream ${fd}`
  if (op === '>&' && t === '1') return `${r}: send ${stream} where output goes`
  if (op === '>&' && t === '2') return `${r}: send ${stream} where errors go`
  if ((op === '>' || op === '&>') && t === '/dev/null') return `${r}: discard ${op === '&>' ? 'output and errors' : stream}`
  switch (op) {
    case '>':
    case '>|':
      return `${r}: write ${stream} to ${t} (overwrite)`
    case '>>':
      return `${r}: append ${stream} to ${t}`
    case '&>':
      return `${r}: write output and errors to ${t}`
    case '&>>':
      return `${r}: append output and errors to ${t}`
    case '<':
      return `${r}: read input from ${t}`
    case '<<':
    case '<<-':
      return `${r}: feed the text up to ${t} as input`
    case '<<<':
      return `${r}: feed this string as input`
    default:
      return r
  }
}
