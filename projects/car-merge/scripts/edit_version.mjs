#!/usr/bin/env node
// Builds a test version of the X7 reel from src/overlay_data.js.
// node scripts/edit_version.mjs --version b|c  → renders/final/x7_version_<v>.mp4 (1080x1920, music from the user's export)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const VER = opt('version', 'b'); process.env.VERSION = VER;
const require = createRequire(import.meta.url);
const O = require('../src/overlay_data.js');
const T = `cache/v_${VER}`, V = 'assets/kling/videos', S = 'assets/kling/stills';
mkdirSync(T, { recursive: true }); mkdirSync('renders/final', { recursive: true });
const ff = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
const FIT = 'scale=1080:1914:flags=lanczos,pad=1080:1920:0:3,fps=30,setsar=1';
const ENC = ['-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p'];
const files = [];
for (const c of O.CUTS) {
  const f = `${T}/${c.id}.mp4`; files.push(f);
  if (c.src.startsWith('kb:')) {
    const n = Math.round(c.dur * 30);
    ff('-loop', '1', '-t', String(c.dur), '-i', `${S}/${c.src.slice(3)}.png`, '-vf',
      `scale=2160:3826:flags=lanczos,zoompan=z='1+0.06*on/${n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1914:fps=30,pad=1080:1920:0:3,setsar=1`, ...ENC, f);
  } else if (c.src === 'merge') {
    ff('-i', 'cache/merge_fast.mp4', '-t', String(c.dur), '-vf', 'fps=30,setsar=1,tpad=stop_mode=clone:stop_duration=1', '-t', String(c.dur), ...ENC, f);
  } else if (c.src === 'end') {
    ff('-f', 'lavfi', '-t', String(c.dur), '-i', 'color=c=0x0c0f0d:s=1080x1920:r=30', ...ENC, f);
  } else if (c.speed === 'extend') {
    ff('-ss', String(c.inn), '-i', `${V}/${c.src}.mp4`, '-vf', `${FIT},tpad=stop_mode=clone:stop_duration=${c.dur}`, '-t', String(c.dur), ...ENC, `${T}/${c.id}_raw.mp4`);
    execFileSync('python3', ['-I', 'scripts/smooth_push.py', `${T}/${c.id}_raw.mp4`, `${T}/${c.id}_push.avi`, '0.07'], { stdio: 'inherit' });
    ff('-i', `${T}/${c.id}_push.avi`, '-vf', 'setsar=1', ...ENC, f);
  } else {
    ff('-ss', String(c.inn), '-t', String(c.dur), '-i', `${V}/${c.src}.mp4`, '-vf', FIT, ...ENC, f);
  }
}
writeFileSync(`${T}/list.txt`, files.map(f => `file '${f.split('/').pop()}'`).join('\n'));
ff('-f', 'concat', '-safe', '0', '-i', `${T}/list.txt`, '-c', 'copy', `${T}/base.mp4`);
execFileSync('node', ['src/render_overlay.js', '--version', VER, '--fps', '30', '--out', `${T}/ovl`], { stdio: 'inherit' });
ff('-i', `${T}/base.mp4`, '-framerate', '30', '-i', `${T}/ovl/%05d.png`, '-filter_complex', '[0:v][1:v]overlay=0:0:shortest=1,format=yuv420p[v]', '-map', '[v]', ...ENC, `${T}/video.mp4`);
if (O.INTRO_ONLY) { // opener + the user's own video (their voice/music start exactly where their video starts)
  const USER = 'assets/footage/user_1201/1201.mp4', cuts = O.CUTS.slice(1).map(c => c.t0);
  const wh = cuts.map((t, i) => `anoisesrc=d=0.28:c=pink:r=48000:a=0.35,highpass=f=500,lowpass=f=7000,afade=t=in:d=0.2:curve=exp,afade=t=out:st=0.2:d=0.08,adelay=${Math.round((t - 0.2) * 1000)}|${Math.round((t - 0.2) * 1000)}[w${i}]`);
  const fin = `anoisesrc=d=0.5:c=pink:r=48000:a=0.5,highpass=f=300,lowpass=f=6000,afade=t=in:d=0.4:curve=exp,afade=t=out:st=0.42:d=0.08,adelay=${Math.round((O.DURATION - 0.5) * 1000)}|${Math.round((O.DURATION - 0.5) * 1000)}[wf]`;
  const g = [...wh, fin, `anullsrc=r=48000:cl=stereo,atrim=0:${O.DURATION}[z]`, `[z]${cuts.map((_, i) => `[w${i}]`).join('')}[wf]amix=inputs=${cuts.length + 2}:normalize=0,atrim=0:${O.DURATION},pan=stereo|c0=c0|c1=c0[a]`].join(';');
  ff('-filter_complex', g, '-map', '[a]', '-ar', '48000', `${T}/intro_audio.wav`);
  ff('-i', `${T}/video.mp4`, '-i', `${T}/intro_audio.wav`, '-vf', 'scale=2160:3840:flags=lanczos,setsar=1', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-t', String(O.DURATION), `${T}/intro_4k.mp4`);
  const out = `renders/final/x7_version_${VER}.mp4`;
  ff('-i', `${T}/intro_4k.mp4`, '-i', USER, '-filter_complex', '[0:v]setsar=1,fps=30[v0];[1:v]setsar=1,fps=30[v1];[1:a]aresample=48000[a1];[v0][0:a][v1][a1]concat=n=2:v=1:a=1[v][a]',
    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out);
  console.log('done →', out); process.exit(0);
}
// audio: the user's music bed (+ merge chimes under the fast merge game in version b), faded out, -14 LUFS
const D = O.DURATION.toFixed(3), fo = (O.DURATION - 1.2).toFixed(3);
let graph, ins;
if (VER === 'b') {
  const m = O.CUTS[0].dur.toFixed(3);
  ins = ['-i', 'cache/music_user.wav', '-i', 'cache/vb/merge_fast_sfx.wav'];
  graph = `[0:a]atrim=0:${D},volume='if(lt(t,${m}),0.3,0.3+0.7*min(1,(t-${m})/0.6))':eval=frame,afade=t=out:st=${fo}:d=1.2[m];[1:a]apad,atrim=0:${D}[s];[m][s]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]`;
} else {
  ins = ['-i', 'cache/music_user.wav'];
  graph = `[0:a]atrim=0:${D},afade=t=in:d=0.05,afade=t=out:st=${fo}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11[a]`;
}
ff(...ins, '-filter_complex', graph, '-map', '[a]', '-ar', '48000', `${T}/audio.wav`);
const out = `renders/final/x7_version_${VER}.mp4`;
ff('-i', `${T}/video.mp4`, '-i', `${T}/audio.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out);
console.log('done →', out, O.DURATION.toFixed(2), 's');
