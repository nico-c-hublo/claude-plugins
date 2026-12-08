#!/usr/bin/env bash
# Records every scene with VHS and assembles out/shell-lens.mp4 and out/shell-lens.gif.
# Needs vhs, ffmpeg and a logged-in claude. Pass --assemble to reuse the recordings in out/.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
if [ "${1:-}" != --assemble ]; then
  for t in card-intro card-inline card-outro pane inline options; do echo "recording $t"; vhs "$t.tape" >/dev/null; done
fi
parts=(card-intro pane card-inline inline card-outro)
inputs=(); filter=""
for i in "${!parts[@]}"; do inputs+=(-i "out/${parts[$i]}.mp4"); filter+="[$i:v]"; done
ffmpeg -v error -y "${inputs[@]}" -filter_complex "${filter}concat=n=${#parts[@]}:v=1:a=0,format=yuv420p[v]" \
  -map '[v]' -c:v libx264 -crf 20 -movflags +faststart out/shell-lens.mp4
ffmpeg -v error -y -i out/shell-lens.mp4 -filter_complex \
  "fps=10,scale=1200:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none" \
  out/shell-lens.gif
ls -lh out/shell-lens.mp4 out/shell-lens.gif
./crop-stills.sh
