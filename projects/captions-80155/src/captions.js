// Animated Persian captions → transparent PNG frames. node src/captions.js [--from s --to s --fps n --scale k --out dir --jpg]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
const ROOT = path.join(__dirname, '..'), FONTS = path.join(ROOT, '../car-merge/assets/fonts/vazirmatn');
const b64 = (p, m) => `data:${m};base64,` + fs.readFileSync(p).toString('base64');
const fonts = [['Vazir', '800', path.join(FONTS, 'Vazirmatn-ExtraBold.ttf'), 'font/ttf'], ['Vazir', '900', path.join(FONTS, 'Vazirmatn-Black.ttf'), 'font/ttf'],
  ['Inter', '800', '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', 'font/otf']].map(([f, w, p, m]) => [f, w, b64(p, m)]);

// chunks: [[word, start, end, tag]], tag: k = lime keyword, r = red keyword, en = latin. pos: 'low' | 'top'
const W = (w, s, e, t = '') => ({ w, s, e, t });
const CHUNKS = [
  { pos: 'low', words: [W('دیدی', 0.53, 1.11), W('وقتی', 1.11, 1.45)] },
  { pos: 'low', words: [W('پات', 1.45, 1.69), W('اشتباهی', 1.69, 2.37)] },
  { pos: 'low', words: [W('می‌ره', 2.37, 2.57), W('روی', 2.57, 2.71), W('لگو', 2.71, 3.19, 'k')] },
  { pos: 'low', words: [W('چقدر', 3.19, 4.35), W('درد', 4.35, 4.71, 'r'), W('داره؟', 4.71, 4.97)] },
  { pos: 'low', words: [W('اما', 5.91, 6.59), W('درد', 6.59, 7.19, 'r'), W('واقعی', 7.19, 7.79, 'r')] },
  { pos: 'low', words: [W('اینه', 7.79, 8.27), W('که', 8.27, 8.51), W('ندونی', 8.51, 9.07)] },
  { pos: 'low', words: [W('می‌شه', 9.07, 9.25), W('با', 9.25, 9.45)] },
  { pos: 'low', words: [W('۴۰', 9.45, 9.8, 'k'), W('هزار', 9.8, 10.15, 'k'), W('دلار', 10.15, 10.47, 'k')] },
  { pos: 'low', words: [W('یه', 10.47, 11.31), W('دونه', 11.31, 11.55)] },
  { pos: 'low', words: [W('لکسوس', 11.55, 12.05, 'k')] },
  { pos: 'low', words: [W('RX 450h', 12.05, 13.57, 'en')] },
  { pos: 'low', words: [W('F SPORT', 13.57, 14.29, 'en')] },
  { pos: 'low', words: [W('فول', 14.29, 14.81, 'k'), W('داشته', 14.81, 15.15), W('باشی', 15.15, 15.53)] },
  { pos: 'low', words: [W('تا', 15.53, 16.21), W('بتونی', 16.21, 16.47)] },
  { pos: 'low', words: [W('کل', 16.47, 16.83), W('جاده‌های', 16.83, 17.29), W('شمال', 17.29, 17.59, 'k'), W('رو', 17.59, 17.7)] },
  { pos: 'low', words: [W('رانندگی', 17.7, 18.25), W('کنی', 18.25, 18.61)] },
  { pos: 'top', words: [W('الانم', 18.61, 19.37), W('سریع', 19.37, 19.61)] },
  { pos: 'top', words: [W('ما', 19.61, 19.69), W('رو', 19.69, 19.83), W('فالو', 19.83, 20.03, 'k'), W('کن', 20.03, 20.23, 'k')] },
  { pos: 'top', words: [W('برو', 20.35, 20.63), W('تو', 20.63, 20.73), W('وب‌سایت', 20.73, 21.13), W('ما', 21.13, 21.31)] },
  { pos: 'top', words: [W('خودروی', 21.31, 22.19, 'k'), W('آینده‌تو', 22.19, 22.69, 'k')] },
  { pos: 'top', words: [W('پیدا', 22.69, 22.93), W('کن', 22.93, 23.17)] },
];
CHUNKS.forEach((c, i) => { c.t0 = c.words[0].s; c.t1 = CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1].words[0].s, c.words.at(-1).e + 1.0) : c.words.at(-1).e + 0.9; });

const PAGE = (CHUNKS) => {
  const Wd = 1080, LIME = '#B6FF3B', RED = '#FF4A3D', c = document.getElementById('c'), x = c.getContext('2d');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), prog = (t, a, d) => clamp((t - a) / d);
  const eOut = k => 1 - Math.pow(1 - k, 3), eBack = (k, s = 2.2) => (k <= 0 ? 0 : 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2));
  const Y = { low: 1430, top: 330 }, SIZE = 92;
  const font = w => w.t === 'en' ? `800 ${SIZE * 0.9}px Inter` : `900 ${w.t ? SIZE * 1.18 : SIZE}px Vazir`;
  return (t, S) => {
    x.setTransform(S, 0, 0, S, 0, 0); x.clearRect(0, 0, Wd, 1920);
    for (const ch of CHUNKS) {
      if (t < ch.t0 - 0.02 || t > ch.t1 + 0.2) continue;
      const out = prog(t, ch.t1, 0.18), y0 = Y[ch.pos] - eOut(out) * 30;
      const gap = 34, ws = ch.words.map(w => { x.font = font(w); x.letterSpacing = w.t === 'en' ? '6px' : '0px'; return x.measureText(w.w).width; });
      const hl = w => w.t === 'k' || w.t === 'r' || w.t === 'en', slot = ch.words.map((w, i) => ws[i] + (hl(w) ? 52 : 0));
      const total = slot.reduce((p, q) => p + q, 0) + gap * (ws.length - 1);
      const sc0 = total > 940 ? 940 / total : 1;
      let edge = Wd / 2 + total * sc0 / 2;                     // RTL: first word on the right
      ch.words.forEach((w, i) => {
        const ww = slot[i] * sc0, cx = edge - ww / 2; edge -= ww + gap * sc0;
        const k = prog(t, w.s - 0.06, 0.28); if (k <= 0) return;
        const active = t >= w.s && t < w.e + 0.05, kb = eBack(k);
        const sc = sc0 * (0.55 + 0.45 * kb) * (active && !w.t ? 1.06 : 1);
        x.save(); x.globalAlpha = clamp(k * 3) * (1 - out); x.translate(cx, y0 + (1 - eOut(k)) * 40); x.scale(sc, sc);
        x.filter = `blur(${(1 - eOut(k)) * 8 + out * 8}px)`;
        x.font = font(w); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = w.t === 'en' ? 'ltr' : 'rtl'; x.letterSpacing = w.t === 'en' ? '6px' : '0px';
        const tw = ws[i], hh = (w.t ? SIZE * 1.18 : SIZE) * 1.05;
        if (w.t === 'k' || w.t === 'r' || w.t === 'en') {           // highlight block wipes in from the right
          const kw = eOut(prog(t, w.s, 0.22)), col = w.t === 'r' ? RED : LIME, pw = tw + 44;
          x.save(); x.rotate(-2.5 * Math.PI / 180); x.beginPath(); x.roundRect(pw / 2 - pw * kw, -hh / 2, pw * kw, hh, 18);
          x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 28; x.fill(); x.restore();
          x.fillStyle = w.t === 'r' ? '#fff' : '#0c0f0d'; x.fillText(w.w, 0, 4);
        } else {
          x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = 'rgba(0,0,0,0.85)'; x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 22; x.shadowOffsetY = 6;
          x.strokeText(w.w, 0, 4); x.shadowColor = 'transparent';
          x.fillStyle = active ? LIME : '#fff'; x.fillText(w.w, 0, 4);
        }
        x.restore();
      });
    }
  };
};

(async () => {
  const from = +opt('from', 0), to = +opt('to', 25.4), fps = +opt('fps', 30), S = +opt('scale', 1), out = opt('out', 'cache/cap'), jpg = a.includes('--jpg');
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent(`<canvas id="c" width="${1080 * S}" height="${1920 * S}"></canvas>`);
  await p.evaluate(async fonts => { for (const [fam, w, src] of fonts) { const f = new FontFace(fam, `url(${src})`, { weight: w }); await f.load(); document.fonts.add(f); } }, fonts);
  await p.addScriptTag({ content: `window.DRAW = (${PAGE.toString()})(${JSON.stringify(CHUNKS)});` });
  if (jpg) await p.addScriptTag({ content: `window.BG = null;` });
  const n = Math.round((to - from) * fps);
  for (let i = 0; i < n; i++) {
    const d = await p.evaluate(([t, S, jpg]) => { window.DRAW(t, S); const c = document.getElementById('c');
      if (!jpg) return c.toDataURL('image/png'); const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d'); g.fillStyle = '#7a7f7b'; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, 0, 0); return o.toDataURL('image/jpeg', 0.85); }, [from + i / fps, S, jpg]);
    fs.writeFileSync(path.join(out, String(i).padStart(5, '0') + (jpg ? '.jpg' : '.png')), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log(`captions ${n} frames -> ${out}`);
})();
