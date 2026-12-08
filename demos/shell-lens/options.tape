# Stills for the README's options: transcript unfold, and the pane with no model explanation.
# Run from this folder: vhs options.tape
Output out/options.mp4
Require claude
Set Shell bash
Set FontSize 14
Set Width 1600
Set Height 900
Set Padding 24
Set WindowBar Colorful
Set TypingSpeed 0ms

Hide
Type "./setup.sh >/dev/null && ./claude.sh unfold" Enter
Wait+Screen@60s /trust this folder|No shell commands yet/
Sleep 500ms
Down Enter
Wait+Screen@30s /No shell commands yet/
Sleep 2s
Type "Which log files are eating the disk? Show me the 5 biggest." Enter
Wait+Screen@180s /done [0-9]+:[0-9]+/
Sleep 3s
Type "Now clear out the build output." Enter
Wait+Screen@180s /DELETE/
Sleep 10s
Show
Sleep 1s
Screenshot out/7-unfold.png
Hide
Ctrl+C
Ctrl+C
Sleep 2s

Type "clear && ./setup.sh >/dev/null && ./claude.sh off" Enter
Wait+Screen@30s /No shell commands yet/
Sleep 2s
Type "Which log files are eating the disk? Show me the 5 biggest." Enter
Wait+Screen@180s /done [0-9]+:[0-9]+/
Sleep 3s
Show
Sleep 1s
Screenshot out/8-off.png
Hide
Ctrl+C
Ctrl+C
