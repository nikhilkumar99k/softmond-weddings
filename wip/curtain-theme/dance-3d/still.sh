#!/bin/zsh
# still.sh name V frag times
cd "$(dirname "$0")"
rm -rf st_$1; FRAG=$3 V=$2 PATH=/opt/homebrew/bin:$PATH node --experimental-websocket render.mjs st_$1 720 1280 3 $4 2>&1 | grep -v Warning
B='format=gbrp,split[a][b];[b]curves=all=0/0 0.4/0.04 1/1,gblur=sigma=18[g];[a][g]blend=all_mode=screen:all_opacity=0.5'
i=0; args=(); for f in st_$1/t*.png; do ffmpeg -v error -y -i $f -vf "$B" st_$1/b$i.png; args+=(-i st_$1/b$i.png); i=$((i+1)); done
ffmpeg -v error -y $args -filter_complex "hstack=$i,scale=$((i*540)):-1" st_$1/sheet.png
