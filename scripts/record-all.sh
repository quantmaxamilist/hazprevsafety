#!/bin/bash
# Records the review clips (real time) into review/*.mp4. Needs the dev server on 4357.
set -e
cd "$(dirname "$0")/.."
TMP="${1:-/tmp/hazprev-rec}"
mkdir -p review "$TMP"
rec() { # name what width height path
  node scripts/record.mjs "$TMP/$1.webm" "$2" "$3" "$4" "$5" > /dev/null
  ffmpeg -loglevel error -y -i "$TMP/$1.webm" -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p -vf "pad=ceil(iw/2)*2:ceil(ih/2)*2" -movflags +faststart -an "review/$1.mp4"
  echo "$1 $(ffprobe -v error -show_entries format=duration -of csv=p=0 "review/$1.mp4")s"
}
rec intro-desktop intro 1440 900 /
rec intro-phone intro 390 844 /
rec turbine-desktop stage 1440 900 /
rec turbine-phone stage 390 844 /
