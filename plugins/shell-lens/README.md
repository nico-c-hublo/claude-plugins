# shell-lens

A live pane beside the transcript that shows every shell command Claude and its subagents run, laid out so you can follow along.

![shell-lens: the pane beside the transcript, a delete flagged, a subagent's commands, and inline mode](https://raw.githubusercontent.com/nico-c-hublo/claude-plugins/main/demos/shell-lens/shell-lens.gif)

For each of the last 40 commands, newest first:

- **What it is for**: the agent's own description, which subagent ran it (`⑂` with its type, and its task once open; Claude's own commands carry no tag), how long it took, and its exit code.
- **The command, each line explained**: syntax-highlighted, one command per line, with `&&`, `||` and `|` at the start of the line they join, and loop bodies indented. Beside each line is what it does in plain words (under the line instead when the pane leaves the words fewer than 30 columns beside the code, which takes its longest line, up to 55% of the card); a line too long for its column goes on under itself, broken at a space or after a `/` (mid-word when neither falls past the first third of the line), never cut, then its flags and redirections, dim: `-r in folders, recursively · 2>/dev/null discard errors`. Nested scripts are explained under their line, one notch in: `$(...)`, backticks, `bash -c '...'`, `xargs CMD`, `find -exec CMD`, `timeout` / `env` / `sudo` wrappers. Words that delete or rewrite (`rm`, `git reset --hard`, `push --force`) are in capitals. A command whose lines cannot be matched one to one with its steps (`a & b` on one line, a `( ... )` group) shows its code, then its steps apart, with how each joins the next.
- **Explained by Haiku** (optional): for commands of three steps or more, with a nested script, or longer than 160 characters, Haiku explains each line of the command: what it does and why it matters here. Its words take the place of the built-in ones beside their line, marked `✦`; the flags and redirections under them stay the built-in ones. A line Haiku leaves out keeps the built-in explanation. It arrives a moment after the command starts and never delays it. In the `inline` transcript mode with the pane hidden, it is asked instead when you first open the command's card, since most cards there are never opened; the card shows a dim `✦ asking Haiku…` line under its header until the answer is back, with the built-in explanations meanwhile. Each command is asked about once, however often its card is opened, in the transcript or in the pane. Where the lines cannot be matched to the steps, Haiku's lines come apart, under the steps, each after its line of code.
- **Output**: what the command printed, replayed through a small terminal emulator, so you see the screen it left rather than raw escape codes. Colours are kept; a spinner or progress bar redrawn with `\r` shows its last frame; a menu redrawn with cursor moves shows its final selection; a full-screen app (alternate screen) shows its last frame on its own. Errors (stderr) are shown apart, in red, when the command succeeds; when it fails, Claude Code hands back its output and errors as one text, shown together as its output. Long output shows its last lines, with a **Full output** button (the last 64,000 characters). File paths in it (`src/app.ts:12:3`, `./lib/x.js`, `/tmp/out`) are links to the file, relative ones read from the session's folder; a click opens the file where the terminal or the app opens links, at its top rather than at the line.

While a command runs, its card shows a spinner in place of the output.

Only the newest command is open; the others fold to one row each, in columns: status, time, the subagent's type (`⑂ Explore`), the description, then `exit N` when it failed (`exit ?` when Claude Code's error text did not give the code) and `▲ DELETE` (or `FORCE`, `REWRITE`, `DISCARD`, `MERGE`) when it deletes or rewrites something. Press a row to open or fold it. Press its `⑂` tag to open that subagent's conversation in the main view, as `/tasks` does; if Claude Code cannot open it (the agent is gone from the tasks list), a toast says why. The line at the top (how many commands, how many running) stays put while the cards scroll under it. When a subagent's conversation is in the main view, the pane follows it and shows that agent's commands only. Your next prompt then goes to that subagent: **Back to main**, at the top of the pane, switches back to the main conversation.

**In the transcript**, under each Bash row, the mod adds `▲ DELETE` (or the other words above) when the command deletes or rewrites something, and Haiku's one-line summary of the whole command, marked `✦`, once it is back. A safe command that Haiku did not explain gets no extra line. Claude Code folds a run of tool calls into one line (`Listed 1 directory, ran 2 shell commands`). By default the run stays folded, so Claude's prose stays easy to read and the details stay in the pane. The marks of its Bash calls go on one dim line under the run's line: each warning once, then the newest summary. With the **Tool runs in the transcript** option set to `unfold`, the mod unfolds such a run instead, so each mark shows under its own row. That unfolds the whole run, with its other calls and their output. Either way, a run of safe, plain commands stays as Claude Code draws it. Set to `inline`, each shell command is drawn in the transcript as its card from the pane, in place of its row and its output, folded to its header row: status, time, subagent, description, `exit N` and `▲ DELETE`, so the transcript does not scroll past whole cards while Claude works. Press the row to open the card: the command laid out with each line explained, Haiku's summary, and the output through the terminal emulator. **Collapse** folds it again. Opening or folding a card there leaves the pane as it is. With the pane shown, Haiku is asked when the command starts, as in the other modes, so the pane's newest card gets its `✦` lines; with the pane hidden, when you first open the card, in the transcript or in the pane, or when the pane is shown again and draws it open (its newest card is open by default). A run holding a shell command opens, its other calls too, so the cards show. A command older than the last 100 keeps Claude Code's row. Point at a Bash row and its card in the pane lights up, and the other way round.

The list is kept with the conversation: resume it or fork it and the pane shows its last 40 commands again (fewer when they hold a lot of text), each output cut to its last 2,000 characters. A command still running when the conversation closed comes back as ended without a result (`?`, grey, no time), with a note that its result was not kept: it may have succeeded as well as failed.

Output arrives when the command ends: Claude Code gives a mod no stream of a running foreground command. A command run in the background is different: its output file is read again every 2 seconds for up to 30 minutes.

**Shell blocks in Claude's replies** get a **Copy** button under them (blocks marked `bash`, `sh`, `zsh`, `shell`, `console` or `fish`, or with no language). It copies the block exactly as written. While the pane is docked the transcript is narrower, and a long command wraps; copied with the mouse, it would come out with line breaks in it.

## Use

| Command or key | What it does |
| --- | --- |
| `/shell-lens` | Opens the pane beside the transcript, or again after you close it. |
| `/shell-lens full` | Opens it over the whole window. `Esc` puts it back. |
| `/shell-lens close` | Closes it. |
| `/shell-lens settings` | Lists its options, each with the `/config` line that changes it. |
| `/shell-lens help` | Lists these commands and the keys. |
| `Ctrl+X Tab` | Moves the keyboard to the pane: the arrows scroll, `c` copies the open command, `o` shows its full output, `x` collapses it, `b` goes back to the main conversation from a subagent's view, `Esc` gives the keyboard back. |

What `/shell-lens` prints is for you alone: none of it goes to Claude.

The pane opens when a session starts in a terminal at least 144 columns wide, or 110 if you opened it with `/shell-lens` before and have not closed it since; in a narrower terminal it waits until the terminal widens or you open it. `/shell-lens` opens it at any width, docked beside the transcript in a fullscreen terminal at least 110 columns wide, above the prompt otherwise. Over the whole window, each line of code always has its explanation beside it, and output lines wrap instead of being cut at the edge.

While commands run and the pane is closed (or behind another pane), the status line under the prompt counts them: `◐ 2 running`. In the desktop app, the pane minimized shows the running count and the newest command, with its status and time. While the pane has the keyboard, the open card nearest the top answers `c`, `o` (full output, or back to the last lines) and `x`; its buttons show their keys (`c: Copy command`). Copying says whether it worked. The empty pane names these commands, so they are there to find before the first command runs.

## Options

Set them in `/config`, where each has a row (`shell-lens.openAtStart`, `shell-lens.explain`, `shell-lens.transcript`, `shell-lens.outputLines`), or in one line: `/config shell-lens.transcript=inline`. `/shell-lens settings` lists their values and those lines. They are on the plugin's page in `/plugin` too. A change takes effect at once: the plugin reloads with it.

| Option | Default | What it does |
| --- | --- | --- |
| Open the pane at start | on | Off: open it with `/shell-lens` when you want it. |
| Model explanation | `complex` | `complex`: Haiku explains commands of three or more steps, with a nested script, or longer than 160 characters. `always`: every command. `off`: the built-in breakdown only, no model calls. In the `inline` transcript mode with the pane hidden, a command is explained when you first open its card, not when it starts. |
| Tool runs in the transcript | `compact` | `compact`: a folded run of tool calls stays one line, with its warnings and Haiku's summary on a dim line under it. `unfold`: a run with a warning or a summary opens, all its calls and their output. `inline`: each shell command is drawn as its pane card in place of its row and output, folded to its header row until you press it. |
| Output lines | `15` | How many of the last output lines each command shows before you press **Full output**. |

The Haiku explanation sends the command text (its first 40 lines) and its description to Haiku, on your session's account.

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

`claude plugin test` runs the tests but checks no types: `tsc` type-checks the hooks (`register.tsx` included), the state contract in `types/` and the tests. It reads the types Claude Code writes to `.claude-plugin/types/` (ignored by git) when it loads the plugin from this folder; in a fresh clone or worktree, start one session with `claude --plugin-dir plugins/shell-lens` first.

`hooks/shell.ts` reads the shell, `hooks/glossary.ts` holds the command and flag explanations (add the tools you use there), `hooks/screen.ts` is the terminal emulator, `hooks/explain.ts` writes the question to Haiku and reads its answer, `hooks/paths.ts` finds the file paths in the output, `hooks/outcome.ts` turns the Bash tool's result into the call's status, exit code, output and note, `hooks/format.ts` writes durations, `hooks/command.ts` reads `/shell-lens`'s argument and writes what it prints, `hooks/history.ts` keeps the calls and the history saved with the conversation (it alone writes them), `hooks/card.tsx` draws one call's card, open or folded, from the call and a context that holds everything it reads, and `hooks/register.tsx` holds the hooks: what each event does, Haiku's requests, and the pane's layout around the cards.

The engine reads a hooks module before it runs it, and two of its rules shape how the code is split. A state atom is read and written only in the file that declares it, so each module declares the atoms it uses. A function that another file calls with `$` is a `function` declaration, not an arrow function, because past an import the engine follows `$` only into declarations.

To mark a command, sub-command or flag as destructive, give its glossary entry a `danger`: `delete`, `discard`, `rewrite`, `force` or `merge`. A flag then takes the form `{ what, danger }` in place of its text, for example `'--hard': { what: 'discard all changes', danger: 'discard' }`. That field, not the wording, raises the `▲` warning, so write the text in plain case. When only some uses of a command destroy something, its `danger` is a rule over the words that follow it, for example `args => (args.includes('--') ? 'discard' : null)` for `git checkout`. A redirection or a `tee` that overwrites a file is a `rewrite`, unless it appends (`>>`, `tee -a`) or writes to a stream (`/dev/null`, `/dev/stdout`, `/dev/stderr`, `/dev/tty`, `/dev/fd/N`) or a temp folder (`/tmp`, `$TMPDIR`, `/var/folders`). When a step has more than one danger, the first in that list wins.
