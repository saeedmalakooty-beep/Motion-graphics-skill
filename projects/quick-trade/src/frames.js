// Style frames for the "how many Quicks?" reel → renders/style/f<n>.png  (node src/frames.js)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FONTS = path.join(ROOT, '../car-merge/assets/fonts/vazirmatn');
const b64 = (p, m) => `data:${m};base64,` + fs.readFileSync(p).toString('base64');
const fonts = [['Vazir', '500', 'Vazirmatn-Medium.ttf'], ['Vazir', '700', 'Vazirmatn-Bold.ttf'], ['Vazir', '800', 'Vazirmatn-ExtraBold.ttf'], ['Vazir', '900', 'Vazirmatn-Black.ttf']]
  .map(([f, w, file]) => [f, w, b64(path.join(FONTS, file), 'font/ttf')])
  .concat([['Inter', '600', b64('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 'font/otf')], ['Inter', '800', b64('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', 'font/otf')]]);
const images = Object.fromEntries(['quick', 'evoque', 'corolla'].map(k => [k, b64(path.join(ROOT, `assets/cut/${k}.png`), 'image/png')]));

const PAGE = () => {
  const W = 1080, H = 1920, LIME = '#B6FF3B', INK = '#0c0f0d';
  const c = document.getElementById('c'), x = c.getContext('2d'); const IMG = window.IMG;
  const T = (s, cx, cy, size, col = '#fff', w = 900, o = {}) => { x.save(); x.font = `${w} ${size}px ${o.en ? 'Inter' : 'Vazir'}`; x.fillStyle = col; x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; x.direction = o.en ? 'ltr' : 'rtl';
    if (o.glow) { x.shadowColor = col; x.shadowBlur = o.glow; } else { x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 18; x.shadowOffsetY = 4; } x.fillText(s, cx, cy); x.restore(); };
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
  const img = (k, cx, cy, w, { rot = 0, flip = false, shadow = true } = {}) => { const im = IMG[k], h = w * im.height / im.width; x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180); if (flip) x.scale(-1, 1);
    if (shadow) { x.save(); x.translate(0, h * 0.47); x.scale(1, 0.12); const g = x.createRadialGradient(0, 0, 0, 0, 0, w * 0.55); g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, w * 0.55, 0, 7); x.fill(); x.restore(); }
    x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); return h; };
  const bg = (glowY = 0.5) => { x.fillStyle = INK; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(W / 2, H * glowY, 50, W / 2, H * glowY, 1000); g.addColorStop(0, 'rgba(120,190,40,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = 0.05; x.strokeStyle = '#fff'; for (let i = 0; i < W; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let j = 0; j < H; j += 60) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } x.restore(); };
  const pill = () => { x.font = '600 34px Inter'; const pw = x.measureText('khazar.motor').width + 104; rr(W / 2 - pw / 2, 110, pw, 72, 36); x.fillStyle = 'rgba(25,28,26,0.9)'; x.fill();
    x.fillStyle = LIME; x.beginPath(); x.arc(W / 2 - pw / 2 + 40, 146, 11, 0, 7); x.fill(); T('khazar.motor', W / 2 + 18, 147, 34, '#fff', 600, { en: true }); };
  const chip = (s, cx, cy, size = 44, fill = LIME, col = INK) => { x.font = `800 ${size}px Vazir`; const w = x.measureText(s).width + size * 1.6; x.save(); rr(cx - w / 2, cy - size, w, size * 2, size); x.fillStyle = fill; x.shadowColor = fill; x.shadowBlur = 24; x.fill(); x.restore(); T(s, cx, cy + 3, size, col, 800, { glow: 0.01 }); };
  const burst = (cx, cy, r1, r2, n, col) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? r1 : r2; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fillStyle = col; x.fill(); };
  const bill = (cx, cy, w, rot = 0) => { const h = w * 0.48; x.save(); x.translate(cx, cy); x.rotate(rot * Math.PI / 180); rr(-w / 2, -h / 2, w, h, 8); x.fillStyle = '#5f9e2a'; x.fill(); x.strokeStyle = '#2f5a12'; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.ellipse(0, 0, h * 0.32, h * 0.32, 0, 0, 7); x.strokeStyle = '#d9ffa0'; x.lineWidth = 3; x.stroke(); x.restore(); };
  const check = (cx, cy, s) => { x.save(); x.strokeStyle = INK; x.lineWidth = s * 0.18; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - s * 0.4, cy); x.lineTo(cx - s * 0.1, cy + s * 0.3); x.lineTo(cx + s * 0.45, cy - s * 0.35); x.stroke(); x.restore(); };

  // scale: tilt deg (+ = left side down)
  const scale = (tilt, leftDraw, rightDraw, cy = 880) => {
    const px = W / 2, L = 315, a = tilt * Math.PI / 180;
    x.save(); x.fillStyle = '#2a2f2b'; rr(px - 150, 1500, 300, 40, 20); x.fill(); x.fillStyle = '#3a413c'; x.fillRect(px - 14, cy, 28, 620);
    x.strokeStyle = LIME; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(px - L * Math.cos(a), cy + L * Math.sin(a)); x.lineTo(px + L * Math.cos(a), cy - L * Math.sin(a)); x.stroke();
    x.fillStyle = LIME; x.beginPath(); x.arc(px, cy, 26, 0, 7); x.fill(); x.restore();
    [[-1, leftDraw], [1, rightDraw]].forEach(([s, draw]) => {
      const ex = px + s * L * Math.cos(a), ey = cy - s * L * Math.sin(a), panY = ey + 330;
      x.save(); x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(ex, ey); x.lineTo(ex - 140, panY); x.moveTo(ex, ey); x.lineTo(ex + 140, panY); x.stroke();
      x.beginPath(); x.ellipse(ex, panY, 160, 26, 0, 0, Math.PI); x.fillStyle = '#3d4540'; x.fill(); x.beginPath(); x.ellipse(ex, panY, 160, 16, 0, 0, 7); x.fillStyle = '#59635b'; x.fill(); x.restore();
      draw(ex, panY);
    });
  };

  const FRAMES = {
    // 1 · hook: the exchange board
    1: () => { bg(0.35); pill(); img('quick', W / 2, 520, 700);
      T('واحد پول جدید', W / 2, 880, 54, LIME, 800); T('کوییک!', W / 2, 1010, 190, '#fff', 900);
      rr(110, 1150, 860, 430, 36); x.fillStyle = '#060807'; x.fill(); x.strokeStyle = 'rgba(182,255,59,0.5)'; x.lineWidth = 3; x.stroke();
      T('تابلوی نرخ · ۱۱ آذر', W / 2, 1215, 38, 'rgba(255,255,255,0.7)', 700);
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(150, 1262, 780, 2);
      T('دلار', 900, 1345, 52, '#fff', 800, { align: 'right' }); T('۲۹۰ هزار', 190, 1345, 64, LIME, 900, { align: 'left', glow: 18 });
      T('کوییک صفر', 900, 1480, 52, '#fff', 800, { align: 'right' }); T('۲,۰۲۰ میلیون', 190, 1480, 64, LIME, 900, { align: 'left', glow: 18 });
      T('با کوییکت چی می‌شه خرید؟', W / 2, 1700, 62, '#fff', 900); },
    // 2 · the Quick banknote
    2: () => { bg(0.45); pill(); T('از امروز', W / 2, 360, 60, 'rgba(255,255,255,0.8)', 800); T('با کوییک حساب کن', W / 2, 470, 96, '#fff', 900);
      x.save(); x.translate(W / 2, 900); x.rotate(-6 * Math.PI / 180); const bw = 940, bh = 470;
      x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 40; rr(-bw / 2, -bh / 2, bw, bh, 22); const g = x.createLinearGradient(-bw / 2, 0, bw / 2, 0); g.addColorStop(0, '#d7ff8a'); g.addColorStop(0.5, LIME); g.addColorStop(1, '#8ed12a'); x.fillStyle = g; x.fill(); x.shadowBlur = 0;
      x.strokeStyle = '#2f5a12'; x.lineWidth = 6; rr(-bw / 2 + 22, -bh / 2 + 22, bw - 44, bh - 44, 14); x.stroke();
      for (let i = 1; i < 9; i++) { x.beginPath(); x.ellipse(0, 10, 130 + i * 14, 110 + i * 10, 0, 0, 7); x.strokeStyle = 'rgba(47,90,18,0.18)'; x.lineWidth = 2; x.stroke(); }
      x.restore();
      x.save(); x.translate(W / 2, 900); x.rotate(-6 * Math.PI / 180);
      img('quick', 0, 20, 400, { shadow: false });
      T('۱', -380, -150, 90, '#1e3d0a', 900, { glow: 0.01 }); T('۱', 380, 170, 90, '#1e3d0a', 900, { glow: 0.01 });
      T('خزر موتور', 0, -180, 42, '#1e3d0a', 900, { glow: 0.01 }); T('یک کوییک', 0, 200, 46, '#1e3d0a', 900, { glow: 0.01 });
      x.restore();
      T('۱ کوییک = ۲,۰۲۰ میلیون تومن', W / 2, 1330, 58, LIME, 900, { glow: 16 }); T('ببین با چندتاش چی می‌گیری', W / 2, 1440, 50, '#fff', 800); },
    // 3 · two Quicks clash (merge, like the X7 game)
    3: () => { bg(0.52); pill(); T('۱ کوییک + ۱ کوییک', W / 2, 420, 92, '#fff', 900);
      burst(W / 2, 1000, 200, 420, 14, 'rgba(182,255,59,0.9)'); burst(W / 2, 1000, 120, 250, 14, '#f4ffe0');
      x.save(); x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 6; x.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 860 + i * 45; x.beginPath(); x.moveTo(30, y); x.lineTo(130 + (i % 3) * 30, y); x.moveTo(W - 30, y); x.lineTo(W - 130 - (i % 3) * 30, y); x.stroke(); } x.restore();
      img('quick', 330, 1010, 560, { rot: 10 }); img('quick', 750, 1010, 560, { rot: -10, flip: true });
      T('؟', W / 2, 1450, 240, LIME, 900, { glow: 30 }); T('کدوم ماشین در میاد؟', W / 2, 1640, 56, '#fff', 800); },
    // 4 · scale: 2 Quicks vs Evoque — Quicks heavier, change comes back
    4: () => { bg(0.55); pill(); T('۲ تا کوییک بده', W / 2, 330, 100, '#fff', 900); T('رنج روور ایووک تحویل بگیر', W / 2, 455, 72, LIME, 900, { glow: 14 });
      scale(7, (cx, py) => { img('quick', cx - 70, py - 85, 200, { shadow: false }); img('quick', cx + 70, py - 85, 200, { shadow: false }); T('۲ کوییک · ۴,۰۴۰ م', cx, py + 80, 34, '#fff', 800); },
        (cx, py) => { img('evoque', cx, py - 75, 330, { shadow: false }); T('ایووک · ۳,۸۳۴ م', cx, py + 80, 34, '#fff', 800); });
      for (let i = 0; i < 6; i++) bill(760 + (i % 3) * 90 - 60, 1630 - Math.floor(i / 3) * 70 + (i % 2) * 18, 150, -20 + i * 9);
      chip('تازه ۲۰۰ میلیونم برات می‌مونه', W / 2 - 70, 1760, 46); },
    // 5 · scale balanced: 2 Quicks + cash vs Corolla
    5: () => { bg(0.55); pill(); T('۲ تا کوییک + ۳۵۰ میلیون', W / 2, 330, 86, '#fff', 900); T('کرولا ۲۰۲۲ تحویل بگیر', W / 2, 455, 76, LIME, 900, { glow: 14 });
      scale(0, (cx, py) => { img('quick', cx - 75, py - 80, 180, { shadow: false }); img('quick', cx + 45, py - 80, 180, { shadow: false }); bill(cx + 105, py - 25, 110, -12); bill(cx + 115, py - 50, 110, 8); T('+ ۳۵۰ م', cx + 60, py - 190, 40, LIME, 900, { glow: 12 }); },
        (cx, py) => { img('corolla', cx, py - 115, 290, { shadow: false }); T('کرولا ۲۰۲۲ · ۴,۳۹۱ م', cx, py + 80, 34, '#fff', 800); });
      x.save(); x.beginPath(); x.arc(W / 2 - 230, 1740, 40, 0, 7); x.fillStyle = LIME; x.fill(); x.restore(); check(W / 2 - 230, 1742, 48); T('ترازو صاف شد', W / 2 + 40, 1742, 64, '#fff', 900); },
    // 6 · the receipt
    6: () => { bg(0.4); pill(); rr(150, 300, 780, 40, 20); x.fillStyle = '#1d2220'; x.fill(); x.fillStyle = '#000'; x.fillRect(190, 314, 700, 12);
      const L = 200, R = 880, top = 320, bot = 1470; x.save(); x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 40; x.beginPath(); x.moveTo(L, top); x.lineTo(R, top); x.lineTo(R, bot);
      for (let i = 0, n = 17; i <= n; i++) x.lineTo(R - (R - L) * i / n, bot + (i % 2 ? 0 : 26)); x.closePath(); x.fillStyle = '#f5f3ec'; x.fill(); x.restore();
      const D = (yy) => { x.save(); x.strokeStyle = '#999'; x.setLineDash([10, 8]); x.lineWidth = 2; x.beginPath(); x.moveTo(L + 40, yy); x.lineTo(R - 40, yy); x.stroke(); x.restore(); };
      T('خزر موتور', W / 2, 420, 64, '#111', 900, { glow: 0.01 }); T('فاکتور معامله · KM354', W / 2, 490, 34, '#555', 700, { glow: 0.01 }); D(545);
      const row = (a, b, yy, col = '#111', w = 800) => { T(a, R - 50, yy, 40, col, w, { align: 'right', glow: 0.01 }); T(b, L + 50, yy, 40, col, w, { align: 'left', glow: 0.01 }); };
      row('کوییک صفر × ۲', '۴,۰۴۰', 620); row('رنج روور ایووک ۲۰۱۷', '− ۳,۸۳۴', 710); T('تموم‌شده تا پشت فنس', R - 50, 765, 28, '#777', 700, { align: 'right', glow: 0.01 }); D(820);
      x.fillStyle = LIME; x.fillRect(L + 30, 870, R - L - 60, 120); row('برات می‌مونه', '+ ۲۰۶', 930, '#0c0f0d', 900);
      T('(میلیون تومن)', W / 2, 1040, 30, '#777', 700, { glow: 0.01 });
      x.save(); x.translate(W / 2 + 120, 1250); x.rotate(-14 * Math.PI / 180); x.strokeStyle = '#d23b2f'; x.lineWidth = 10; rr(-210, -75, 420, 150, 24); x.stroke();
      T('معامله شد!', 0, 6, 78, '#d23b2f', 900, { glow: 0.01 }); x.restore();
      T('کوییک داری؟', W / 2, 1640, 96, '#fff', 900); T('لینک بیو · khazar-motor.com', W / 2, 1755, 44, LIME, 800, { glow: 12 }); },
  };
  return FRAMES;
};

(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>');
  await p.evaluate(async ([fonts, images]) => {
    for (const [fam, w, src] of fonts) { const f = new FontFace(fam, `url(${src})`, { weight: w }); await f.load(); document.fonts.add(f); }
    window.IMG = {}; for (const [k, src] of Object.entries(images)) { const im = new Image(); im.src = src; await im.decode(); window.IMG[k] = im; }
  }, [fonts, images]);
  await p.addScriptTag({ content: `window.FR = (${PAGE.toString()})();` });
  for (const n of [1, 2, 3, 4, 5, 6]) {
    const d = await p.evaluate(n => { const c = document.getElementById('c'); c.getContext('2d').reset(); window.FR[n](); return c.toDataURL('image/png'); }, n);
    fs.writeFileSync(path.join(ROOT, `renders/style/f${n}.png`), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log('frames done');
})();
