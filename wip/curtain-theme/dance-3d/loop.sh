#!/bin/zsh
# loop.sh name V frag frames : renders a seamless loop in two parallel halves, then encodes mp4 + poster
cd "$(dirname "$0")"; export PATH=/opt/homebrew/bin:$PATH
n=$4; h=$((n/2)); mkdir -p fr_$1
(FRAG=$3 V=$2 node --experimental-websocket render.mjs fr_$1 900 1600 4 all:$n:0:$h > log_$1.a 2>&1) & 
(FRAG=$3 V=$2 node --experimental-websocket render.mjs fr_$1 900 1600 4 all:$n:$h:$n > log_$1.b 2>&1) & wait
c=$(ls fr_$1 | wc -l); echo "$1 frames $c / $n"; [ $c -eq $n ] || exit 1
B='format=gbrp,split[a][b];[b]curves=all=0/0 0.4/0.04 1/1,gblur=sigma=22[g];[a][g]blend=all_mode=screen:all_opacity=0.5,format=yuv420p'
mkdir -p final
ffmpeg -v error -y -framerate 30 -i fr_$1/%04d.png -vf "$B" -c:v libx264 -preset slow -crf 25 -profile:v high -movflags +faststart -an final/$1.mp4
ffmpeg -v error -y -i final/$1.mp4 -frames:v 1 final/$1.png
ls -la final/$1.*
