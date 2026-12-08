#!/usr/bin/env bash
# Crops the stills in out/ to the README's option illustrations, in readme/.
# The boxes are pixels of the 1600x900 VHS screenshots: the pane is at x=886, the transcript at x=30.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p readme
# A still whose scene was never recorded (options.tape is not in the video) leaves its illustration as it is.
crop() {
  [ -f "out/$1" ] || { echo "skipping readme/$2: no out/$1 (record its scene first)" >&2; return 0; }
  ffmpeg -v error -y -i "out/$1" -vf "crop=$3" "readme/$2"
}
crop 1-explained.png explain-complex.png      674:456:886:104
crop 8-off.png       explain-off.png          674:360:886:104
crop 2-delete.png    transcript-compact.png   850:555:30:155
crop 7-unfold.png    transcript-unfold.png    850:665:30:125
crop 4-inline.png    transcript-inline.png    1540:75:30:155
crop 5-opened.png    transcript-inline-open.png 1540:720:30:68
ls -lh readme
