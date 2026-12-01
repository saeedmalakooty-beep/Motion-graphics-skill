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
