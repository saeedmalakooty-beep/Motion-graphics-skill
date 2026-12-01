// One cover per test version (Khazar cover style) → renders/cover/cover_version_<a|b|c>.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const b64 = (p, m) => `data:${m};base64,` + fs.readFileSync(path.join(ROOT, p)).toString('base64');
const fv = f => b64('assets/fonts/vazirmatn/' + f, 'font/ttf');
const fi = f => 'data:font/otf;base64,' + fs.readFileSync('/usr/share/fonts/opentype/inter/' + f).toString('base64');
const COVERS = {
  // A: price first, then the centre question
  a: { bg: 's1_plate', carY: 110, fit: true, dy: 0, pillY: 282, blocks: [
    ['title', 'BMW X7', 385], ['sub', 'xDRIVE40i  ·  2020', 470], ['line', 505], ['chip', 'قیمت ویژه', 585], ['big', '۲۶,۰۰۰ دلار', 700, 120, '#fff'],
    ['spot', 1500], ['big', 'تا پشت فنس', 1395, 96, '#fff'], ['big', 'چقدر می‌شه؟', 1530, 128, 'LIME'], ['line', 1625, 240]] },
  // B: the boss + price question, car under the tree
  b: { bg: 's3_plate', carY: 380, dy: 150, pillY: 300, blocks: [
    ['sub', 'BMW X7  ·  xDRIVE40i', 250], ['line', 290], ['big', 'رئیس بزرگ', 420, 130, '#fff'], ['big', 'خانواده X', 560, 130, '#fff'],
    ['big', 'فقط ۲۶ هزار دلار؟', 720, 112, 'LIME'], ['chip', 'تا آخر ببین', 860]] },
  // C: guess the landed price
  c: { bg: 's0', carY: 450, fit: true, scale: 0.86, dy: 130, pillY: 300, blocks: [
    ['sub', 'BMW X7  ·  xDRIVE40i', 230], ['line', 270], ['big', 'حدس بزن', 385, 130, '#fff'], ['big', 'تا پشت فنس چند؟', 530, 116, 'LIME'],
    ['small', 'قیمت خودرو ۲۶ هزار دلار', 640], ['chip', 'جوابتو کامنت کن', 745]] },
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent('<canvas id="c" width="1080" height="1920"></canvas>');
  const fonts = [['Vazir', '500', fv('Vazirmatn-Medium.ttf')], ['Vazir', '800', fv('Vazirmatn-ExtraBold.ttf')], ['Vazir', '900', fv('Vazirmatn-Black.ttf')],
    ['Inter', '500', fi('Inter-Medium.otf')], ['Inter', '600', fi('Inter-SemiBold.otf')], ['Inter', '800', fi('Inter-ExtraBold.otf')]];
  for (const [k, cfg] of Object.entries(COVERS)) {
    const data = await p.evaluate(async ([img, fonts, cfg]) => {
      for (const [fam, w, src] of fonts) { const f = new FontFace(fam, `url(${src})`, { weight: w }); await f.load(); document.fonts.add(f); }
      const im = new Image(); im.src = img; await im.decode();
      const c = document.getElementById('c'), x = c.getContext('2d'), W = 1080, H = 1920, LIME = '#B6FF3B';
      x.clearRect(0, 0, W, H);
      if (cfg.fit) { // move the photo down without enlarging it: blurred copy behind, sharp photo faded in from the top
        const sc = Math.max(W / im.width, H / im.height); x.save(); x.filter = 'blur(40px) brightness(0.7)'; x.drawImage(im, (W - im.width * sc) / 2, (H - im.height * sc) / 2 - 200, im.width * sc, im.height * sc); x.restore();
        const sw = W / im.width * (cfg.scale || 1), ow = Math.round(im.width * sw), oc = document.createElement('canvas'); oc.width = ow; oc.height = Math.round(im.height * sw); const o = oc.getContext('2d');
        o.drawImage(im, 0, 0, ow, oc.height); o.globalCompositeOperation = 'destination-in';
        const m = o.createLinearGradient(0, 0, 0, 380); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); o.fillStyle = m; o.fillRect(0, 0, ow, oc.height);
        if (cfg.scale && cfg.scale < 1) { const sg = o.createLinearGradient(0, 0, ow, 0); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(0.08, 'rgba(0,0,0,1)'); sg.addColorStop(0.92, 'rgba(0,0,0,1)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = sg; o.fillRect(0, 0, ow, oc.height); }
        x.drawImage(oc, (W - ow) / 2, cfg.carY);
      } else {
        const s = Math.max(W / im.width, (H + cfg.carY) / im.height); x.drawImage(im, (W - im.width * s) / 2, H - im.height * s + cfg.carY, im.width * s, im.height * s);
      }
      let g = x.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.7, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 1100);
      g = x.createLinearGradient(0, H - 420, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); x.fillStyle = g; x.fillRect(0, H - 420, W, 420);
      const T = (s, cx, cy, font, col, dir = 'rtl', ls = '0px', glow = false) => { x.save(); x.font = font; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = dir; x.letterSpacing = ls;
        x.shadowColor = 'rgba(0,0,0,0.7)'; x.shadowBlur = 28; x.shadowOffsetY = 4; x.fillText(s, cx, cy); if (glow) { x.shadowColor = col; x.shadowBlur = 40; x.shadowOffsetY = 0; x.fillText(s, cx, cy); } x.restore(); };
      // pill
      x.font = '600 34px Inter'; const pw = x.measureText('khazar.motor').width + 104;
      const PY = cfg.pillY || 300; x.beginPath(); x.roundRect(W - 40 - pw, PY - 37, pw, 74, 37); x.fillStyle = 'rgba(18,20,19,0.8)'; x.fill();
      x.fillStyle = LIME; x.beginPath(); x.arc(W - 40 - pw + 40, PY, 11, 0, 7); x.fill();
      T('khazar.motor', W - 40 - pw / 2 + 18, PY + 1, '600 34px Inter', '#fff', 'ltr');
      const DY = cfg.dy || 0;
      for (const bl0 of cfg.blocks) {
        const bl = bl0.map((v, i) => (i === (bl0[0] === 'line' || bl0[0] === 'spot' ? 1 : 2) ? v + DY : v)); const [type] = bl;
        if (type === 'title') T(bl[1], W / 2 + 7, bl[2], '800 132px Inter', '#fff', 'ltr', '14px');
        if (type === 'sub') T(bl[1], W / 2, bl[2], '500 38px Inter', 'rgba(255,255,255,0.9)', 'ltr', '9px');
        if (type === 'line') { const w = bl[2] || 160; x.fillStyle = LIME; x.fillRect(W / 2 - w / 2, bl[1], w, 6); }
        if (type === 'small') T(bl[1], W / 2, bl[2], '500 46px Vazir', 'rgba(255,255,255,0.85)');
        if (type === 'chip') { x.font = '800 46px Vazir'; const cw = x.measureText(bl[1]).width + 90; x.save(); x.beginPath(); x.roundRect(W / 2 - cw / 2, bl[2] - 42, cw, 84, 42); x.fillStyle = LIME; x.shadowColor = LIME; x.shadowBlur = 30; x.fill(); x.restore();
          x.save(); x.font = '800 46px Vazir'; x.fillStyle = '#0c0f0d'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillText(bl[1], W / 2, bl[2] + 3); x.restore(); }
        if (type === 'spot') { const r = x.createRadialGradient(W / 2, bl[1], 80, W / 2, bl[1], 760); r.addColorStop(0, 'rgba(0,0,0,0.66)'); r.addColorStop(0.6, 'rgba(0,0,0,0.4)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H); }
        if (type === 'big') { const col = bl[4] === 'LIME' ? LIME : bl[4]; T(bl[1], W / 2, bl[2], `900 ${bl[3]}px Vazir`, col, 'rtl', '0px', bl[4] === 'LIME'); }
      }
      return c.toDataURL('image/png');
    }, [b64(`assets/kling/stills/${cfg.bg}.png`, 'image/png'), fonts, cfg]);
    fs.writeFileSync(path.join(ROOT, `renders/cover/cover_version_${k}.png`), Buffer.from(data.split(',')[1], 'base64'));
    console.log('cover', k);
  }
  await b.close();
})();
