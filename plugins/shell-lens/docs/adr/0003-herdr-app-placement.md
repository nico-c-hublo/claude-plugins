# In the Herdr app, the viewer is started by its core with the tab's labels

The Herdr app has two ways to put a program in a pane, and neither does all the terminal pane needs. A terminal its core starts (`hc run`) with a tab's labels gets a pane there without moving the keyboard, in the folder asked for, but always right of the tab's last pane. The app's own `pane.split` puts one right of any pane, but gives it the keyboard and starts it in the folder of the pane it splits.

The first is used when Claude Code's pane is the last of its tab, as in a tab of one pane, or when the tab is out of sight: there the keyboard could not be given back without showing the tab, and the person would come back to it typing in the viewer. The second is used otherwise, with the keyboard given back at once, and a shell that changes folder first, as a `bunfig.toml` in the project's could have bun run its scripts.

Both halve Claude Code's pane. `pane.resize` then moves the border by a number of pixels worked out from the pane's columns and the app's font size. It starts from the last drawing, and reports success with nothing moved when the split is not drawn yet, so the mod first waits for Claude Code's pane to lose columns.

The app says nowhere in its commands which pane is zoomed, so the mod reads it from `view.json`, a file the app's guide lists as its own. Without the file, only leaving the zoom is lost.

## Considered options

- `pane.split` alone: one way instead of two, but the keyboard leaves Claude Code at each session start, and stays away in a tab out of sight.
- Labels alone: never touches the keyboard, but beside a shell the viewer would get a corner of the shell's pane instead of a place beside Claude Code.
- Writing the app's layout document in its core: any place and width, but it is the app's private format.
