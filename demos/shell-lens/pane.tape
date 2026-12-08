# Scene 1: the pane beside the transcript. Run from this folder: vhs pane.tape
Output out/pane.mp4
Require claude
Set Shell bash
Set FontSize 14
Set Width 1600
Set Height 900
Set Padding 24
Set WindowBar Colorful
Set TypingSpeed 35ms

Hide
Type "./setup.sh >/dev/null && ./claude.sh compact" Enter
# First run: the trust dialog, where Down picks "Yes". Already trusted: Down and Enter on an empty prompt do nothing.
Wait+Screen@60s /trust this folder|No shell commands yet/
Sleep 500ms
Down Enter
Wait+Screen@30s /No shell commands yet/
Sleep 2s
Show

# Beat 1: a pipeline, each line explained, Haiku's lines marked ✦.
Sleep 1.5s
Type "W"
Ctrl+L
Sleep 150ms
Type "hich log files are eating the disk? Show me the 5 biggest."
Sleep 600ms
Enter
Sleep 2s
Hide
Wait+Screen@120s /running/
Show
Sleep 4s
Hide
Wait+Screen@180s /done [0-9]+:[0-9]+/
Sleep 3s
Show
Sleep 5s
Screenshot out/1-explained.png

# Beat 2: a delete gets flagged, in the pane and under the transcript row.
Type "N"
Ctrl+L
Sleep 150ms
Type "ow clear out the build output."
Sleep 600ms
Enter
Sleep 2s
Hide
Wait+Screen@180s /DELETE/
Sleep 8s
Show
Sleep 5s
Screenshot out/2-delete.png

# Beat 3: a subagent's commands carry its tag.
Type "U"
Ctrl+L
Sleep 150ms
Type "se an Explore subagent to find where these logs are written and why they never rotate."
Sleep 600ms
Enter
Sleep 2s
Hide
Wait+Screen@180s /⑂ Explore/
Show
Sleep 4s
Hide
Wait+Screen@300s /Agent ".*" finished/
Sleep 15s
Show
Sleep 6s
Screenshot out/3-subagent.png

Hide
Ctrl+C
Ctrl+C
