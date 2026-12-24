#!/bin/zsh
# seq.sh dir out crop : contact sheet of the frames, in order
cd "$(dirname "$0")"; args=(); n=0
for f in $(ls $1/*.png | sort -t t -k3 -V); do args+=(-i $f); n=$((n+1)); done
c=8; g=""; for i in $(seq 0 $((n-1))); do g+="[$i]crop=540:620:0:340,scale=300:-1[c$i];"; done
rows=$((n/c)); s=""; for r in $(seq 0 $((rows-1))); do for k in $(seq 0 7); do g+="[c$((r*8+k))]"; done; g+="hstack=8[r$r];"; s+="[r$r]"; done
[ $rows -gt 1 ] && g+="${s}vstack=$rows" || g="${g%\[r0\];}"
ffmpeg -v error -y $args -filter_complex "$g" $2
