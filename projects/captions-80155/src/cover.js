// Lexus reel cover: lego-pain top / Lexus bottom, diagonal split. node src/cover.js <priceK> → renders/cover/lexus_cover_<k>k.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), F = path.join(ROOT, '../car-merge/assets/fonts/vazirmatn');
const b64 = (p, m) => `data:${m};base64,` + fs.readFileSync(p).toString('base64');
const K = process.argv[2] || '40', CAR_ONLY = process.argv.includes('--car-only');
const fonts = [['Vazir', '700', b64(path.join(F, 'Vazirmatn-Bold.ttf'), 'font/ttf')], ['Vazir', '900', b64(path.join(F, 'Vazirmatn-Black.ttf'), 'font/ttf')],
  ['Inter', '600', b64('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 'font/otf')], ['Inter', '800', b64('/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf', 'font/otf')]];
const imgs = { car: b64(path.join(ROOT, 'cache/cover_bg.png'), 'image/png'), lego: b64(path.join(ROOT, 'cache/lego.png'), 'image/png') };
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>');
  const d = await p.evaluate(async ([fonts, imgs, K, CAR_ONLY]) => {
    for (const [f, w, s] of fonts) { const ff = new FontFace(f, `url(${s})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    const I = {}; for (const [k, s] of Object.entries(imgs)) { const im = new Image(); im.src = s; await im.decode(); I[k] = im; }
    const c = document.getElementById('c'), x = c.getContext('2d'), W = 1080, H = 1920, LIME = '#B6FF3B', RED = '#FF4A3D';
    const fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    const T = (s, cx, cy, size, col, w = 900, o = {}) => { x.save(); x.font = `${w} ${size}px ${o.en ? 'Inter' : 'Vazir'}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = o.en ? 'ltr' : 'rtl';
      x.lineJoin = 'round'; if (!o.noStroke) { x.lineWidth = o.sw || 14; x.strokeStyle = 'rgba(0,0,0,0.8)'; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 24; x.shadowOffsetY = 6; x.strokeText(s, cx, cy); x.shadowColor = 'transparent'; }
      if (o.glow) { x.shadowColor = col; x.shadowBlur = o.glow; } x.fillStyle = col; x.fillText(s, cx, cy); x.restore(); };
    // Lexus, moved down so the car sits low (blurred copy fills the top gap)
    x.save(); x.filter = 'blur(30px) brightness(0.8)'; x.drawImage(I.car, -60, -260, W + 120, H + 120); x.restore();
    let g;
    if (CAR_ONLY) { const oc = document.createElement('canvas'); oc.width = W; oc.height = H; const o = oc.getContext('2d'); o.drawImage(I.car, 0, 0, W, H);
      o.globalCompositeOperation = 'destination-in'; const m = o.createLinearGradient(0, 0, 0, 420); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); o.fillStyle = m; o.fillRect(0, 0, W, H); x.drawImage(oc, 0, 200); }
    else { x.drawImage(I.car, 0, 200, W, H); g = x.createLinearGradient(0, 560, 0, 1150); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 560, W, 600); }
    if (!CAR_ONLY) {
    // Lego panel with diagonal bottom edge
    const yl = 660, yr = 560;
    x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, yr); x.lineTo(0, yl); x.closePath(); x.clip();
    x.drawImage(I.lego, -80, -800, W + 160, (W + 160) * 1920 / 1080);
    g = x.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(0,0,0,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 420); x.restore();
    x.save(); x.strokeStyle = LIME; x.lineWidth = 12; x.shadowColor = LIME; x.shadowBlur = 24; x.beginPath(); x.moveTo(0, yl); x.lineTo(W, yr); x.stroke(); x.restore();
    }
    // pill
    x.font = '600 32px Inter'; const pw = x.measureText('khazar.motor').width + 100; x.beginPath(); x.roundRect(W / 2 - pw / 2, 262, pw, 68, 34); x.fillStyle = 'rgba(18,20,19,0.85)'; x.fill();
    x.fillStyle = LIME; x.beginPath(); x.arc(W / 2 - pw / 2 + 38, 296, 10, 0, 7); x.fill(); T('khazar.motor', W / 2 + 17, 297, 32, '#fff', 600, { en: true, noStroke: true });
    if (!CAR_ONLY) {
    // "ouch" sticker
    x.save(); x.translate(250, 470); x.rotate(-10 * Math.PI / 180); x.beginPath(); x.roundRect(-120, -58, 240, 116, 30); x.fillStyle = RED; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 20; x.fill(); x.restore();
    x.save(); x.translate(250, 470); x.rotate(-10 * Math.PI / 180); T('آخ!', 0, 6, 84, '#fff', 900, { noStroke: true }); x.restore();
    }
    // punchline
    const dy = CAR_ONLY ? -150 : 0;
    if (CAR_ONLY) { const g2 = x.createLinearGradient(0, 0, 0, 1100); g2.addColorStop(0, 'rgba(0,0,0,0.5)'); g2.addColorStop(0.65, 'rgba(0,0,0,0.38)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(0, 0, W, 1100); }
    T('درد واقعی اینه که ندونی', W / 2, 760 + dy, CAR_ONLY ? 72 : 66, '#fff', 900);
    T(`با ${fa(K)} هزار دلار`, W / 2, 900 + dy, CAR_ONLY ? 150 : 132, LIME, 900, { glow: 26, sw: 18 });
    T('لکسوس RX 450h F Sport می‌گیری', W / 2, 1035 + dy, CAR_ONLY ? 58 : 54, '#fff', 900);
    return c.toDataURL('image/png');
  }, [fonts, imgs, K, CAR_ONLY]);
  fs.mkdirSync(path.join(ROOT, 'renders/cover'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, `renders/cover/lexus_cover_${K}k${CAR_ONLY ? '_car' : ''}.png`), Buffer.from(d.split(',')[1], 'base64'));
  await b.close(); console.log('cover', K);
})();
