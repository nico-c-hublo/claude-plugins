# shell-lens

A live pane beside the transcript that shows every shell command Claude and its subagents run, laid out so you can follow along.

![shell-lens: the pane beside the transcript, a delete flagged, a subagent's commands, and inline mode](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/shell-lens.gif)

## The pane

The pane lists the last 40 commands, newest first. The newest is open as a card; the others fold to one row. The count at the top (commands, running) stays put while the cards scroll under it.

### A command's card

**Header**: the agent's description of the command (without one, its first line, past any leading `cd`: the folder is named before a `$` only when it is not the one the command started in), the subagent that ran it (`⑂` with its type; Claude's own commands have no tag), its duration and its exit code.

**The command, each line explained**

- Syntax-highlighted, one command per line. `&&`, `||` and `|` start the line they join; loop bodies are indented.
- Each line has a plain-words explanation beside it, or under it when fewer than 30 columns are left. In a terminal, a vertical rule sets the explanation apart from the code. Long lines wrap; they are never cut.
- An open card shows its title whole.
- A command of several pipelines numbers them, and says what each waits for: `if 1 worked`, `if 2 failed`.
- A leading `cd` is not a step: the card says `in plugins/shell-lens` when it leads to another folder, and nothing otherwise.
- An `echo "--- tests"` that marks a part shows as a title, in the steps and in the output. One said on a condition (`&& echo "== OK" || echo "== KO"`) stays a step.
- A heredoc of more than five lines shows its first three; **Full input** shows the rest.
- Flags and redirections are listed dim under the explanation: `-r in folders, recursively · 2>/dev/null discard errors`.
- Nested scripts are explained under their line, one notch in: `$(...)`, backticks, `bash -c '...'`, `xargs CMD`, `find -exec CMD`, and the `timeout`, `env` and `sudo` wrappers.
- Words that delete or rewrite (`rm`, `git reset --hard`, `push --force`) are in capitals.
- When lines cannot be matched one to one with steps (`a & b` on one line, a `( ... )` group), the card shows the code, then the steps apart, with how each joins the next.

**Explained by Haiku** (optional)

- By default, for commands of three steps or more, with a nested script, or longer than 160 characters.
- Haiku's words replace the built-in explanation beside each line, marked `✦`. Flags and redirections keep the built-in text, and so does any line Haiku leaves out.
- It arrives a moment after the command starts and never delays it. Each command is asked about once.

| Model explanation `complex` (default) | Model explanation `off` |
| --- | --- |
| ![The card with Haiku's explanations, marked ✦, beside each line](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/readme/explain-complex.png) | ![The same card with the built-in explanations only](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/readme/explain-off.png) |

**Output**

- Replayed through a small terminal emulator, so you see the screen the command left, not raw escape codes: colours kept, a spinner or progress bar at its last frame, a menu at its final selection, a full-screen app at its last frame.
- When the command succeeds, stderr is shown apart, in red. When it fails, Claude Code returns output and errors as one text, shown together.
- Output lines wrap. Long output shows its first and last lines, a long line its first three rows, with a **Full output** button (the last 64,000 characters). The same button unfolds a long heredoc.
- File paths (`src/app.ts:12:3`, `./lib/x.js`, `/tmp/out`) are links that open the file at its top. Relative paths are read from the session's folder.
- A running command shows a spinner. Its output arrives when it ends: Claude Code gives a mod no stream of a foreground command. A background command's output file is read every 2 seconds, for up to 30 minutes.

### Large view

In a terminal pane, **Expand** on an open card, or `e` on a folded row, shows that command alone over the other panes:

- Each pipeline is said in words, with its code under them.
- What it printed stands beside them on a wide window, under them on a narrow one. The shorter column stays in sight while the other scrolls.
- A line at the top says how it went, and warns when a command exited 0 but printed an error.

`↑` `↓` `PgUp` `PgDn` or the wheel scroll, `c` copies the command, `o` shows a long heredoc whole, `q` or `Esc` closes it.

### Folded rows

Each row has columns: status, time, subagent type (`⑂ Explore`), description, then `exit N` on failure (`exit ?` when the code is unknown) and `▲ DELETE` (or `FORCE`, `REWRITE`, `DISCARD`, `MERGE`) for a destructive command. Press a row to open or fold it.

### Subagents

- Press a `⑂` tag to open that subagent's conversation in the main view, as `/tasks` does. If the agent is gone from the tasks list, a toast says so.
- While a subagent's conversation is in the main view, the pane shows only its commands, and your next prompt goes to that subagent. **Back to main**, at the top of the pane, switches back.

### History

The list is saved with the conversation. Resume or fork it and the pane shows its last 40 commands again (fewer if they hold a lot of text), each output cut to its last 2,000 characters. A command still running when the conversation closed comes back as `?`, grey, with no time and a note that its result was not kept.

## In the transcript

Under each Bash row, the mod adds:

- `▲ DELETE` (or another warning above) when the command deletes or rewrites something;
- Haiku's one-line summary of the command, marked `✦`, once it is back.

A safe command Haiku did not explain gets nothing. Pointing at a Bash row lights up its card in the pane, and the other way round.

Claude Code folds runs of tool calls into one line (`Listed 1 directory, ran 2 shell commands`). The **Tool runs in the transcript** option decides what happens to them:

| Mode | What it does |
| --- | --- |
| `compact` (default) | The run stays folded, so Claude's prose stays easy to read. Its marks go on one dim line under it: each warning once, then the newest summary. |
| `unfold` | A run with a mark unfolds, with all its calls and their output, so each mark shows under its own row. |
| `inline` | Each shell command is drawn as its pane card, folded to its header row, in place of its row and output. Press the row to open the card; **Collapse** folds it. The pane is not affected. Runs holding a shell command open. Commands older than the last 100 keep Claude Code's row. |

In every mode, a run of safe, plain commands stays as Claude Code draws it.

| `compact` | `unfold` |
| --- | --- |
| ![Folded runs, with Haiku's summary and the DELETE warning on a dim line under each](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/readme/transcript-compact.png) | ![Each Bash row unfolded with its output, the summary and the warning under it](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/readme/transcript-unfold.png) |

`inline`, folded to its header row, then opened:

![A shell command drawn as one folded row in the transcript](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/readme/transcript-inline.png)

![The same card opened in the transcript: the command explained line by line, and its output](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/readme/transcript-inline-open.png)

In `inline` mode with the pane hidden, Haiku is asked only when you first open a card (in the transcript, or in the pane when it is shown again), since most cards are never opened. Until the answer is back, the card shows a dim `✦ asking Haiku…` line and the built-in explanations.

## Copy button for shell blocks

Shell blocks in Claude's replies (`bash`, `sh`, `zsh`, `shell`, `console`, `fish`, or no language) get a **Copy** button that copies the block exactly as written. This matters while the pane is docked: the narrower transcript wraps long commands, and a mouse copy would include the line breaks.

## Use

| Command or key | What it does |
| --- | --- |
| `/shell-lens` | Opens the pane beside the transcript, or again after you close it. |
| `/shell-lens full` | Opens it over the whole window. `Esc` puts it back. |
| `/shell-lens close` | Closes it. |
| `/shell-lens settings` | Lists its options, each with the `/config` line that changes it. |
| `/shell-lens help` | Lists these commands and the keys, those of the terminal pane when you use it. |
| `Ctrl+X Tab` | Moves the keyboard to the pane (see below), or opens it once closed. |
| `▸ Bash pane`, in the footer | Click it to open the pane. It shows only while the pane is closed. |

What `/shell-lens` prints is for you alone: none of it goes to Claude.

**Keys in the pane** (after `Ctrl+X Tab`). They act on the open card nearest the top, whose buttons show their key (`c: Copy command`).

| Key | Action |
| --- | --- |
| Arrows | Scroll |
| `c` | Copy the command (says whether it worked) |
| `o` | Full output and heredocs, or folded again |
| `x` | Collapse the card |
| `b` | Back to the main conversation from a subagent's view |
| `Esc` | Give the keyboard back |

**When the pane opens**

- At session start, in a terminal at least 144 columns wide, or 110 if you opened it before, with `/shell-lens` or the footer's button, and have not closed it since. In a narrower terminal it waits until the terminal widens or you open it.
- `/shell-lens` opens it at any width: docked beside the transcript in a fullscreen terminal at least 110 columns wide, above the prompt otherwise.
- Over the whole window (`full`), explanations are always beside their line and a long output line is shown whole.

**In a terminal pane**: with the option *Where the pane opens* set to `terminal`, and Claude Code running in a multiplexer ([which ones](#multiplexers)), the pane opens in a pane of its own there, right of Claude Code's and 35% of the width, without taking the keyboard, instead of beside the transcript. Commands show there as they start, with their output when they end and Haiku's lines when they arrive. It closes with Claude Code, a crash included, with `/shell-lens close`, or by hand; `/shell-lens`, `Ctrl+X Tab` or the footer's button opens it again. `/clear` and `/resume` keep it, and a reload of the plugin opens it again. A `claude -p` run opens none. It is drawn by `viewer/viewer.js`, run by `bun` or `node` 22 or newer, looked for on the `PATH`, then where bun, mise, Volta and asdf install them. Outside a multiplexer, with neither runtime, or when the terminal pane does not start, the pane opens in Claude Code, with a note saying why.

`/shell-lens` moves the keyboard to the terminal pane when it is open, and so does `Ctrl+X Tab`. `/shell-lens full` zooms it to the multiplexer's whole window. A bar marks the row the keyboard is on; the keys act on it, and its buttons show theirs.

| Key in the terminal pane | Action |
| --- | --- |
| `↑` `↓` | Go from row to row, through an open card taller than the pane |
| `PgUp` `PgDn` | Scroll by a page |
| `Enter` | Open or fold the row |
| `c` | Copy the command (says whether it worked) |
| `o` | Full output and heredocs of the open card, or folded again |
| `e` | Show the command in the [large view](#large-view) |
| `x` | Collapse the open card |
| `a` | On a subagent's row (`⑂`): offer its conversation in Claude Code |
| `b` | From a subagent's view: offer the main conversation |
| `Esc` | Give the keyboard back to Claude Code, out of the zoom as well |
| `q` | Close the pane, until you open it again |

The mouse works there too: click a row to open or fold it, or a button to do what its key does, and scroll with the wheel. Because the viewer takes the mouse, a plain drag no longer selects text: hold `Shift` while you drag (`Option` in some terminals, such as iTerm2).

`a` and `b`, or a click on `⑂` or **Back to main**, take you to Claude Code, where a line above the prompt offers the switch for 30 seconds: press `1` in the empty prompt, or click it. Claude Code changes its view only on a key pressed in Claude Code itself, because your next prompt then goes to that subagent.

**While the pane is closed**, waits for a wider terminal or is behind another pane's tab, a `▸ Bash pane` button stands at the right of the footer, under the prompt. Click it to open the pane where *Where the pane opens* says, at any width. It counts the running commands: `◐ 2 running · Bash pane`. Claude Code takes clicks in its fullscreen layout only; elsewhere, use `Ctrl+X Tab` or `/shell-lens`.

`Ctrl+X Tab` opens the closed pane too, and leaves the keyboard in the prompt: press it again to move there. Beside the transcript, it needs the width the pane needs at session start: 144 columns after you closed the pane by hand. In a narrower terminal, a toast points to the button. While the pane is closed, the chord reaches neither another mod's open pane nor the buttons it draws above the prompt: click there instead.

In the desktop app, the minimized pane shows the running count and the newest command with its status and time.

### Multiplexers

| Multiplexer | Large view | To know |
| --- | --- | --- |
| [Rex](https://www.superlogical.com/rex/docs) | A floating pane | A pane closed in the Rex app runs on while Rex can undo the close: it counts as closed all the same, undoing brings it back, and opening a pane ends it. |
| [Herdr](https://herdr.dev), in a terminal | A pane zoomed over the tab, Claude Code's included | Its CLI focuses the pane next to another: if you moved the two apart, a short flash shows as the keyboard goes from one to the other. |
| The Herdr app | A window over the tab | When the app's window or the tab is out of sight as the pane opens, the pane takes half of the width. In a tab out of sight that is split already, it opens right of the last pane. |
| tmux, 3.2 or newer | A popup | With tmux's `mouse` option off, the mouse works in the pane only once the keyboard is there. |

With one run in another, the pane opens in the inner one.

## Options

Set them in `/config` (rows `shell-lens.openAtStart`, `shell-lens.pane`, `shell-lens.explain`, `shell-lens.transcript`, `shell-lens.outputLines`), in one line such as `/config shell-lens.transcript=inline`, or on the plugin's page in `/plugin`. A change takes effect at once.

| Option | Default | What it does |
| --- | --- | --- |
| Open the pane at start | on | Off: open it with `/shell-lens` when you want it. |
| Where the pane opens | `app` | `app`: beside the transcript, drawn by Claude Code. `terminal`: in a terminal pane beside Claude Code's (see [Use](#use)). |
| Model explanation | `complex` | `complex`: Haiku explains commands of three or more steps, with a nested script, or longer than 160 characters. `always`: every command. `off`: built-in breakdown only, no model calls. |
| Tool runs in the transcript | `compact` | `compact`, `unfold` or `inline`: see [In the transcript](#in-the-transcript). |
| Output lines | `15` | How many rows of output each command shows before **Full output**: a third from its start, the rest from its end. |

**Privacy**: the Haiku explanation sends the command text (its first 40 lines) and its description to Haiku, on your session's account.

## Install

At the prompt of a terminal session:

```
/plugin install shell-lens --marketplace nico-c-hublo/claude-plugins
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install shell-lens --marketplace nico-c-hublo/claude-plugins
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `nico-c-hublo/claude-plugins`, then Add plugin.

## Develop

```
claude plugin validate plugins/shell-lens
claude plugin test plugins/shell-lens
npx -p typescript tsc -p plugins/shell-lens
```

The viewer has tests of its own, run by bun (the version in `viewer/.tool-versions`), and a bundle that CI rebuilds and compares with the committed one. After a change to `viewer/src` or to what `hooks/card.tsx` imports:

```
cd plugins/shell-lens/viewer
bun install
bun test
bun run build
npx tsc -p .
```

`bun test` runs the committed `viewer.js` under bun and node as well: build before it. `node viewer.js tests/fixture.json` draws the test fixture in a terminal (piped, it draws once and ends). `node viewer.js --bridge` is the bridge the mod starts: it says which socket it listens on, then relays each line on its input, one state, to `node viewer.js <socket>`, which draws each as it comes; what the person does there comes back on its output, an `action` line each. It ends with its input, or once its viewer left.

`claude plugin test` runs the tests but checks no types: `tsc` type-checks the hooks (`register.tsx` included), the state contract in `types/` and the tests. It reads the types Claude Code writes to `.claude-plugin/types/` (ignored by git) when it loads the plugin from this folder; in a fresh clone or worktree, start one session with `claude --plugin-dir plugins/shell-lens` first.

### Layout

| File | Role |
| --- | --- |
| `hooks/shell.ts` | Reads the shell. |
| `hooks/glossary.ts` | Command and flag explanations (add the tools you use here). |
| `hooks/screen.ts` | The terminal emulator. |
| `hooks/explain.ts` | Writes the question to Haiku and reads its answer. |
| `hooks/paths.ts` | Finds file paths in the output. |
| `hooks/outcome.ts` | Turns the Bash tool's result into status, exit code, output and note. |
| `hooks/title.ts` | Names a call's row: its description, or its first command past the leading `cd`s. |
| `hooks/format.ts` | Writes durations. |
| `hooks/command.ts` | Reads `/shell-lens`'s argument and writes what it prints. |
| `hooks/history.ts` | Keeps the calls and the saved history (the only writer). |
| `hooks/card.tsx` | Draws one call's card, open or folded, from the call and a context holding everything it reads, and the pane around the cards: its header and list. |
| `hooks/register.tsx` | The hooks: what each event does, Haiku's requests, and the pane's state. |
| `hooks/terminal.ts` | The terminal pane: finds a runtime, starts the bridge, opens the pane, sends it the state and reads the person's actions back. |
| `hooks/hosts/` | The multiplexers the terminal pane opens in (`rex.ts`, `herdr.ts`, `herdr-app.ts`, `tmux.ts`), behind one `Host` interface. `index.ts` finds the one Claude Code runs in. |
| `viewer/` | The viewer, which draws the pane in a terminal pane: `card.tsx` with Ink versions of its elements, built into the committed `viewer/viewer.js`, which is the bridge as well (`src/bridge.ts`, `src/follow.ts`). `src/large.ts` draws the large view from what `src/reading.ts` makes of a command, `src/app.ts` answers the keys and the mouse, `src/scroll.ts` says where they lead, `src/mouse.ts` reads the mouse and `src/press.ts` finds the button under it. |

Two engine rules shape the split, because the engine reads a hooks module before running it:

- A state atom is read and written only in the file that declares it, so each module declares the atoms it uses.
- A function another file calls with `$` is a `function` declaration, not an arrow function: past an import, the engine follows `$` only into declarations.

### Marking a command destructive

Give its glossary entry (command, sub-command or flag) a `danger`: `delete`, `discard`, `rewrite`, `force` or `merge`. That field, not the wording, raises the `▲` warning, so write the text in plain case.

- A flag then takes the form `{ what, danger }`: `'--hard': { what: 'discard all changes', danger: 'discard' }`.
- When only some uses destroy something, `danger` is a rule over the words that follow: `args => (args.includes('--') ? 'discard' : null)` for `git checkout`.
- A redirection or `tee` that overwrites a file is a `rewrite`, unless it appends (`>>`, `tee -a`) or writes to a stream (`/dev/null`, `/dev/stdout`, `/dev/stderr`, `/dev/tty`, `/dev/fd/N`) or a temp folder (`/tmp`, `$TMPDIR`, `/var/folders`), named directly or through a variable the script set to one (`S=/tmp/x; … > $S/log`, `S=$(mktemp -d)`).
- When a step has more than one danger, the first in the list above wins.
