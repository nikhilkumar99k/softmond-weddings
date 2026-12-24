#!/bin/zsh
# loop.sh name W H AA N : seamless loop, two halves at once
cd "$(dirname "$0")"; export PATH=/opt/homebrew/bin:$PATH
d=fr_$1; rm -rf $d; h=$(($5/2))
node --experimental-websocket render.mjs $d $2 $3 $4 all:$5:0:$h > $1.a.log 2>&1 & 
node --experimental-websocket render.mjs $d $2 $3 $4 all:$5:$h:$5 > $1.b.log 2>&1 &
wait
ls $d | wc -l
ffmpeg -v error -y -framerate 30 -i $d/%04d.png -vf "format=gbrp,split[a][b];[b]gblur=sigma=14,eq=brightness=-0.12:contrast=1.2,format=gbrp[c];[a][c]blend=all_mode=screen:all_opacity=0.28,format=yuv420p" -c:v libx264 -preset slow -crf 24 -tune film -movflags +faststart -an $1.mp4
ffmpeg -v error -y -i $1.mp4 -frames:v 1 $1.png; ls -la $1.mp4
