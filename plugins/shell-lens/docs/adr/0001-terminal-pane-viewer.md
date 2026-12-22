# The terminal pane is an Ink viewer that reuses card.tsx, fed through a bridge

The terminal pane, opened by the multiplexer beside Claude Code's pane, is drawn by a viewer written in TypeScript with Ink. It reuses `card.tsx` as is, giving it Ink versions of the six elements it takes, so commands are laid out by one piece of code in both panes. The viewer ships as one committed bundle (Ink and React inside), runnable by `bun` or `node` with no install step, because Claude Code copies a plugin's folder as is and does not install dependencies for a plugin loaded in place.

The mod talks to the viewer through a bridge: the same bundle run with `--bridge`, held by the mod with `$.process.open`, listening on a Unix socket that the viewer connects to. The socket is in a private temp folder, a new one for each bridge: at a path used again, a bridge ending late removes the socket of the next one. The mod sends the whole state on each change. The bridge's output comes back to the mod: where it listens, then that the viewer connected, and later the viewer's actions. The mod answers an action with a new state: which cards are open or show their full output is the mod's, shared with the in-app pane and kept across a reload; which row the keyboard is on, and the scrolling, are the viewer's.

Switching Claude Code's view to a subagent is the one action the mod cannot do for the viewer. `$.ui.view` answers only the person's own input in Claude Code, since the viewed agent takes the prompt's next Enter, and an action off the bridge is refused (`not person-initiated`). So the mod moves the keyboard to Claude Code's pane and offers the switch above the prompt, one key away. Having the multiplexer type that key for the person would pass the check by defeating it.

The pane lives as long as the bridge. When Claude Code ends, even by a crash, the bridge's input closes, the bridge exits, and the viewer and its pane close with it. When the viewer leaves, its pane closed by hand, the bridge exits too, which tells the mod. The Rex app holds a closed pane, its viewer running, while the close can be undone, so the mod also asks Rex for the pane each second. A reload of the mod ends the bridge, so the mod opens a new pane.

## Considered options

- A Python viewer, as bash-feed has: no JavaScript runtime needed, but every part of the card's rendering written twice.
- Files instead of a bridge: simpler to debug, but command output written to disk, actions read back every 2 seconds, and the viewer left to watch Claude Code's process itself.
- Dependencies installed by Claude Code from a `package.json` and lockfile instead of a committed bundle: no generated file in the repo, but nothing installed when the plugin is loaded in place.
