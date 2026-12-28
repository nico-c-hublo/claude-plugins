# A command can be shown large, in a view the viewer draws with Ink

The terminal pane has about a third of the window, and a long command with its output does not fit in it. Where the multiplexer can lay a temporary view over its window, **Expand** shows one command there: each pipeline in words then in code, beside what it printed. The card in the pane is unchanged and stays the main way to read.

The multiplexer is asked through one optional member of `Host`, `expand(argv, cwd)`: a view running `argv`, gone when the program ends. Rex implements it with a floating pane, tmux with a popup, the Herdr app with a peek, and Herdr, whose popups are for its own plugins, with a pane split off the viewer's and zoomed. A host without it gives the viewer no button, and nothing outside `hooks/hosts/` knows what the view is made of.

The view is a second viewer on the same bridge, told which command to show, so it follows one still running. The bridge therefore ends once the pane's viewer, the first to connect, leaves, rather than once all have.

It is drawn with Ink directly rather than through the six elements `card.tsx` takes, which cannot pin a column or scroll. This sets ADR 0001 aside for this view alone: how a command is read (`hooks/shell.ts`) and how its output is drawn (`card.tsx`) are still one piece of code.

## Considered options

- Zooming the terminal pane (`/shell-lens full`): kept, but it shows the same cards, only wider.
- The large view in place of the card's opening: the pane would no longer be enough on its own, and a multiplexer without such a view would offer less than before.
- A Herdr plugin for its popup: a true popup, but something to install in the person's Herdr for this mod.
