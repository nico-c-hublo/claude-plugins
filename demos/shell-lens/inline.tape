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
Wait+Screen@180s /✦/
Sleep 15s
Show
Sleep 6s
Screenshot out/4-inline.png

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
Screenshot out/5-copy.png

Hide
Ctrl+C
Ctrl+C
