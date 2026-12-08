# Scene 2: inline mode, each shell command drawn as its card in the transcript. Run from this folder: vhs inline.tape
Output out/inline.mp4
Require claude
Set Shell bash
Set FontSize 14
Set Width 1600
Set Height 900
Set Padding 24
Set WindowBar Colorful
Set TypingSpeed 35ms

Hide
Type "./setup.sh >/dev/null && ./claude.sh inline" Enter
# First run: the trust dialog, where Down picks "Yes". Already trusted: Down and Enter on an empty prompt do nothing.
Wait+Screen@60s /trust this folder|effort/
Sleep 500ms
Down Enter
# The pane stays closed (openAtStart off), so the transcript has the full width.
Wait+Screen@30s /effort/
Sleep 2s
Show

Sleep 1.5s
Type "W"
Ctrl+L
Sleep 150ms
Type "hich log files are eating the disk? Show me the 5 biggest."
Sleep 600ms
Enter
Sleep 2s
Hide
Wait+Screen@180s /done [0-9]+:[0-9]+/
Sleep 2s
Show
Sleep 3s
Screenshot out/4-inline.png

# The card is folded to its header row, on the line under the prompt (row 8). VHS has no
# mouse command, so the click is typed as the terminal's SGR mouse report: press, then release.
Alt+[
Type@0ms "<0;20;8M"
Alt+[
Type@0ms "<0;20;8m"
Sleep 1.5s
Hide
# With the pane hidden, Haiku is asked when the card opens: its summary starts with a capital,
# the "✦ asking Haiku…" line it replaces does not.
Wait+Screen@60s /✦ [A-Z]/
Sleep 1s
Show
Sleep 6s
Screenshot out/5-opened.png

Type "H"
Ctrl+L
Sleep 150ms
Type "ow would I run that myself? Just give me the command."
Sleep 600ms
Enter
Hide
Wait+Screen@120s /\[ Copy \]/
Sleep 4s
Show
Sleep 5s
Screenshot out/6-copy.png

Hide
Ctrl+C
Ctrl+C
