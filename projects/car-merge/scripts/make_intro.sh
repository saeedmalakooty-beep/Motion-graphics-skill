#!/usr/bin/env bash
# 4 s intro (BMW X7 · special price · teaser) in front of the user's export → renders/final/x7_with_intro_v1.mp4
set -e; cd "$(dirname "$0")/.."; T=cache/intro; mkdir -p $T; USER_VID=assets/footage/user_1201/1201.mp4
# background: front-3/4 arc clip, 4K, gentle sub-pixel push
ffmpeg -v error -y -ss 0.3 -t 4.0 -i assets/kling/videos/v1b.mp4 -an -vf "scale=1080:1914:flags=lanczos,pad=1080:1920:0:3,fps=30,setsar=1" -c:v libx264 -crf 14 -pix_fmt yuv420p $T/bg_1080.mp4
python3 -I scripts/smooth_push.py $T/bg_1080.mp4 $T/bg_push.avi 0.05 0.45
# text layer at 2x (2160x3840, transparent PNG)
node src/render_overlay.js --from 0 --to 4 --fps 30 --scale 2 --out $T/ovl --script src/intro.js
# whoosh into the user's video (filtered noise swell, last 0.45 s)
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.5:c=pink:r=48000:a=0.5,highpass=f=300,lowpass=f=6000,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.42:d=0.08,pan=stereo|c0=c0|c1=c0" $T/whoosh.wav
ffmpeg -v error -y -f lavfi -t 3.55 -i anullsrc=r=48000:cl=stereo -i $T/whoosh.wav -filter_complex "[0][1]concat=n=2:v=0:a=1,atrim=0:4,volume=0.6[a]" -map "[a]" $T/intro_audio.wav
ffmpeg -v error -y -i $T/bg_push.avi -framerate 30 -i $T/ovl/%05d.png -i $T/intro_audio.wav -filter_complex "[0:v]scale=2160:3840:flags=lanczos[b];[b][1:v]overlay=0:0:shortest=1,format=yuv420p,setsar=1[v]" -map "[v]" -map 2:a -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -t 4 $T/intro_4k.mp4
mkdir -p renders/final
ffmpeg -v error -y -i $T/intro_4k.mp4 -i "$USER_VID" -filter_complex "[0:v]setsar=1,fps=30[v0];[1:v]setsar=1,fps=30[v1];[1:a]aresample=48000[a1];[v0][0:a][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart renders/final/x7_with_intro_v1.mp4
ffprobe -v error -show_entries format=duration,size -of csv=p=0 renders/final/x7_with_intro_v1.mp4
