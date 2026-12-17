# The terminal pane is an Ink viewer that reuses card.tsx, fed through a bridge

The terminal pane, opened by the multiplexer beside Claude Code's pane, is drawn by a viewer written in TypeScript with Ink. It reuses `card.tsx` as is, giving it Ink versions of the six elements it takes, so commands are laid out by one piece of code in both panes. The viewer ships as one committed bundle (Ink and React inside), runnable by `bun` or `node` with no install step, because Claude Code copies a plugin's folder as is and does not install dependencies for a plugin loaded in place.

The mod talks to the viewer through a bridge: the same bundle run with `--bridge`, held by the mod with `$.process.open`, listening on a Unix socket in the plugin's data folder that the viewer connects to. The mod sends the whole state on each change; the viewer's actions come back on the bridge's output. When Claude Code ends, even by a crash, the bridge's input closes, the bridge exits, and the viewer and its pane close with it.

## Considered options

- A Python viewer, as bash-feed has: no JavaScript runtime needed, but every part of the card's rendering written twice.
- Files instead of a bridge: simpler to debug, but command output written to disk, actions read back every 2 seconds, and the viewer left to watch Claude Code's process itself.
- Dependencies installed by Claude Code from a `package.json` and lockfile instead of a committed bundle: no generated file in the repo, but nothing installed when the plugin is loaded in place.
