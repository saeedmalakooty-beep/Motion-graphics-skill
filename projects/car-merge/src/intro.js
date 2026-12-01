// 4 s intro before the user's video: BMW X7, special price, teaser for the landed price. Transparent text layer.
(function () {
  const W = 1080, H = 1920, LIME = '#B6FF3B', FA = 'Vazir', EN = 'Inter', DUR = 4.0;
  let ctx, S = 1;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const prog = (t, a, d) => clamp((t - a) / d);
  const eOut = k => 1 - Math.pow(1 - k, 3);
  const eOutExpo = k => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
  const eBack = (k, s = 1.7) => (k <= 0 ? 0 : 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2));
  const lerp = (a, b, k) => a + (b - a) * k;
  const fa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function text(s, x, y, font, color, align = 'center', dir = 'rtl', ls = '0px') {
    ctx.save(); ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.direction = dir; ctx.letterSpacing = ls; ctx.fillText(s, x, y); ctx.restore();
  }
  const measure = (s, font, ls = '0px') => { ctx.save(); ctx.font = font; ctx.letterSpacing = ls; const w = ctx.measureText(s).width; ctx.restore(); return w; };
  function wipe(s, x, y, font, color, k, size = 50) {
    if (k <= 0) return;
    const w = measure(s, font) + 8, left = x - w / 2, kk = eOutExpo(k), ex = left + w - w * kk;
    ctx.save(); ctx.beginPath(); ctx.rect(ex, y - size, left + w - ex + 4, size * 2); ctx.clip();
    ctx.filter = `blur(${(1 - kk) * 8}px)`; text(s, x, y, font, color); ctx.restore();
    if (k < 1) { ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * kk); ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 16; ctx.fillRect(ex - 2, y - size * 0.55, 4, size * 1.1); ctx.restore(); }
  }
  function popWords(words, cx, y, font, color, t, t0, stagger = 0.12) {
    const sp = measure(' ', font), ws = words.map(w => measure(w, font)), total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let edge = cx + total / 2;
    words.forEach((wd, i) => {
      const w = ws[i], c = edge - w / 2; edge -= w + sp;
      const k = prog(t, t0 + i * stagger, 0.4); if (k <= 0) return;
      const sc = lerp(1.45, 1, eBack(k, 2.2));
      ctx.save(); ctx.globalAlpha *= clamp(k * 2.5); ctx.translate(c, y); ctx.scale(sc, sc); ctx.filter = `blur(${(1 - eOut(k)) * 10}px)`;
      text(wd, 0, 0, font, color); ctx.restore();
    });
  }

  function draw(t) {
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.filter = 'none';
    const out = prog(t, DUR - 0.3, 0.3);               // everything lifts and blurs away into the user's video
    ctx.globalAlpha = 1 - out; ctx.filter = `blur(${out * 12}px)`; ctx.translate(0, -out * 40);
    // legibility gradients
    let g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(0.7, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
    g = ctx.createLinearGradient(0, 1250, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)'); ctx.fillStyle = g; ctx.fillRect(0, 1250, W, H - 1250);
    const kd = eOut(prog(t, 1.85, 0.5));
    if (kd > 0) { const g2 = ctx.createRadialGradient(W / 2, 1180, 80, W / 2, 1180, 760); g2.addColorStop(0, `rgba(0,0,0,${0.66 * kd})`); g2.addColorStop(0.6, `rgba(0,0,0,${0.4 * kd})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H); }
    // pill
    const kp = eBack(prog(t, 0.0, 0.45), 2);
    if (kp > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(kp); ctx.translate(W - 190, 110); ctx.scale(kp, kp);
      ctx.font = `600 30px ${EN}`; const w = ctx.measureText('khazar.motor').width + 92;
      rr(-w / 2, -32, w, 64, 32); ctx.fillStyle = 'rgba(18,20,19,0.75)'; ctx.fill(); ctx.strokeStyle = 'rgba(182,255,59,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(-w / 2 + 36, 0, 9 + 2.5 * Math.sin(t * 5), 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      text('khazar.motor', -w / 2 + 60, 1, `600 30px ${EN}`, '#fff', 'left', 'ltr'); ctx.restore();
    }
    // BMW X7: big, tracks in from wide letter-spacing
    const kt = eOutExpo(prog(t, 0.1, 0.9));
    ctx.save(); ctx.globalAlpha *= kt; ctx.filter = `blur(${(1 - kt) * 10 + out * 12}px)`; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 24;
    text('BMW X7', W / 2 + lerp(30, 7, kt), 250, `800 132px ${EN}`, '#fff', 'center', 'ltr', `${lerp(60, 14, kt)}px`); ctx.restore();
    const ks = eOut(prog(t, 0.5, 0.5));
    ctx.save(); ctx.globalAlpha *= ks; text('xDRIVE40i  ·  2020', W / 2, 345 + (1 - ks) * 14, `500 34px ${EN}`, 'rgba(255,255,255,0.88)', 'center', 'ltr', '8px'); ctx.restore();
    const lw = 160 * eOutExpo(prog(t, 0.6, 0.6)); ctx.fillStyle = LIME; ctx.fillRect(W / 2 - lw / 2, 385, lw, 5);
    // special-price chip pops
    const kc = eBack(prog(t, 0.9, 0.45), 2.4);
    if (kc > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(kc); ctx.translate(W / 2, 480); ctx.scale(kc, kc);
      const cw = measure('قیمت ویژه', `800 44px ${FA}`) + 80;
      rr(-cw / 2, -38, cw, 76, 38); ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0;
      text('قیمت ویژه', 0, 3, `800 44px ${FA}`, '#0c0f0d'); ctx.restore();
    }
    // price counts up and lands with a glow
    const kn = eOut(prog(t, 1.1, 0.9)), land = prog(t, 2.0, 0.6);
    if (kn > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(kn * 3); ctx.translate(W / 2, 610); const b = 1 + 0.07 * Math.sin(Math.PI * land); ctx.scale(b, b);
      ctx.shadowColor = `rgba(182,255,59,${0.6 * Math.sin(Math.PI * land)})`; ctx.shadowBlur = 40;
      const n = Math.round(26000 * kn / 10) * 10;
      const ps = fa(n.toLocaleString('en-US')) + ' دلار';
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 4; text(ps, 0, 0, `900 136px ${FA}`, '#fff'); ctx.restore();
      text(ps, 0, 0, `900 136px ${FA}`, '#fff'); ctx.restore();
    }
    // teaser: big and centred over a soft dark spotlight, the key words in glowing lime
    const pz = 1 + 0.04 * Math.sin(Math.PI * prog(t, 2.55, 0.35));   // small punch when the lime line lands
    ctx.save(); ctx.translate(W / 2, 1120); ctx.scale(pz, pz); ctx.translate(-W / 2, -1120);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 26;
    popWords(['تا', 'پشت', 'فنس'], W / 2, 1040, `900 112px ${FA}`, '#fff', t, 1.95, 0.1); ctx.restore();
    ctx.save(); ctx.shadowColor = LIME; ctx.shadowBlur = 38;
    popWords(['چقدر', 'می‌شه؟'], W / 2, 1195, `900 150px ${FA}`, LIME, t, 2.3, 0.13); ctx.restore();
    ctx.restore();
    const ul = 260 * eOutExpo(prog(t, 2.75, 0.45)); ctx.fillStyle = LIME; ctx.fillRect(W / 2 - ul / 2, 1300, ul, 6);
    wipe('تا آخر ببین', W / 2, 1385, `800 56px ${FA}`, '#fff', prog(t, 2.8, 0.45));
    const kv = prog(t, 3.0, 0.25);
    if (kv > 0) { // bouncing chevrons
      for (let i = 0; i < 2; i++) {
        const y = 1470 + i * 26 + Math.sin(t * 7 - i * 0.8) * 8;
        ctx.save(); ctx.globalAlpha *= kv * (1 - i * 0.4); ctx.strokeStyle = LIME; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(W / 2 - 26, y - 12); ctx.lineTo(W / 2, y + 12); ctx.lineTo(W / 2 + 26, y - 12); ctx.stroke(); ctx.restore();
      }
    }
  }
  async function init(scale, assets) {
    S = scale; const cv = document.getElementById('c'); cv.width = W * S; cv.height = H * S; ctx = cv.getContext('2d');
    for (const [fam, w, src] of assets.fonts) { const f = new FontFace(fam, `url(${src})`, { weight: w }); await f.load(); document.fonts.add(f); }
    await document.fonts.ready;
  }
  window.OVL = { init, drawOverlay: draw, DURATION: DUR };
})();
