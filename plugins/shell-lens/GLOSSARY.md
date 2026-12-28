# shell-lens

A Claude Code mod that shows every shell command Claude and its subagents run, laid out to read, beside the conversation.

## Panes

**In-app pane**:
The shell-lens pane that Claude Code itself draws, docked beside the transcript, above the prompt, or over the whole window.
_Avoid_: docked pane (docked is one of its layouts), internal pane

**Terminal pane**:
A pane of the multiplexer, opened beside the pane where Claude Code runs, that shows the same commands as the in-app pane, in its place.
_Avoid_: external pane, side pane, block (Rex's word), window

**Viewer**:
The program that runs in the terminal pane and draws the commands.
_Avoid_: client, renderer

**Large view**:
One command shown over the multiplexer's window, in words and code beside what it printed, until the person closes it. Opened from the terminal pane, where the multiplexer can.
_Avoid_: float, overlay, popup, expanded card (a card opened in a pane)

**Multiplexer**:
The program that holds Claude Code's pane and can open the terminal pane beside it: Rex, Herdr, the Herdr app or tmux.
_Avoid_: host, terminal

**Herdr**, **the Herdr app**:
Two programs of the same makers. Herdr runs in a terminal (`herdr`); the Herdr app is a desktop window (`herdr-app`) over terminals its core runs (`hc`).
_Avoid_: Herdr for the app
