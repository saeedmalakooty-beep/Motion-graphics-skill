// Edit data for the X7 reels: shot list + on-screen text, per version (Khazar Lexus-reel style).
// Version from window.VERSION (browser) or process.env.VERSION (node). Default 'a' = the long cinematic cut.
//   a: cinematic cut that follows the merge animation (the user's 1201 export)
//   b: hook = fast merge game "از X2 تا X7" → quick cinematic cuts → price → site
//   c: hook = "حدس بزن تا پشت فنس چند؟" over fast detail cuts → reveal → price → site
(function (root) {
  const V = (typeof window !== 'undefined' && window.VERSION) || (typeof process !== 'undefined' && process.env.VERSION) || 'a';
  // [id, source, in, dur, speed]   source: Kling clip | kb:<still> (push-in) | merge (pre-rendered fast merge game) | end (site card)
  const SHOTS = {
    a: [['a', 'v0', 0.0, 3.0], ['b', 'v1b', 0.3, 3.0], ['c', 'kb:s2', 0, 2.0], ['d', 'v3b', 0.4, 3.0], ['e', 'v4', 0.5, 3.0],
      ['f', 'v5b', 0.3, 3.0], ['g', 'kb:s6', 0, 2.0], ['h', 'v7', 0.8, 3.4], ['i', 'v0', 1.8, 5.6, 'extend'], ['k', 'end', 0, 4.5]],
    // b: 4 s opener of fast detail cuts, then the user's own video (with their voice) follows untouched
    b: [['e', 'v4', 1.0, 0.7], ['g', 'kb:s6', 0, 0.6], ['c', 'kb:s2', 0, 0.6], ['h', 'v7', 1.6, 0.7], ['f', 'v5b', 1.4, 0.7], ['d', 'v3b', 2.4, 0.7]],
    c: [['h', 'v7', 1.5, 1.2], ['e', 'v4', 1.2, 1.0], ['g', 'kb:s6', 0, 0.8], ['c', 'kb:s2', 0, 0.8], ['f', 'v5b', 1.0, 1.3],
      ['b', 'v1b', 1.0, 1.5], ['d', 'v3b', 1.2, 1.4], ['a', 'v0', 0.3, 1.6], ['i', 'v0', 1.8, 4.8, 'extend'], ['k', 'end', 0, 3.2]],
  }[V];
  let t = 0; const CUTS = SHOTS.map(s => { const c = { id: s[0], src: s[1], inn: s[2], dur: s[3], speed: s[4] || 1, t0: t }; t += s[3]; return c; });
  const DURATION = t;
  const at = id => (CUTS.find(c => c.id === id) || { t0: 999 }).t0;
  const YEAR = ['مدل', '۲۰۲۰', { count: [1990, 2020, '#'] }], KM = ['کارکرد', '۱۷۰ هزار کیلومتر', { count: [0, 170, '# هزار کیلومتر'] }];
  const PAINT = ['بدنه', 'بی‌رنگ', { dot: true }], ENGINE = ['موتور', '۳ لیتری توربو', {}], TYPE = ['نوع', 'شاسی‌بلند · بنزینی', {}], IN = ['داخل', 'چرم کنیاکی', {}];
  // big spec line: [start, end, label, value, opts]
  const S = (t0, t1, x) => [t0, t1, ...x];
  const SPECS = {
    a: [S(0.5, at('b') + 1.4, YEAR), S(at('b') + 1.4, at('d'), KM), S(at('d'), at('e'), PAINT), S(at('e'), at('f'), ENGINE), S(at('f'), at('h'), TYPE), S(at('h'), at('i'), IN)],
    b: [],
    c: [S(at('f') + 0.2, at('b') + 0.7, YEAR), S(at('b') + 0.7, at('d') + 0.6, KM), S(at('d') + 0.6, at('a') + 0.6, PAINT), S(at('a') + 0.6, at('i'), TYPE)],
  }[V];
  // centre hook (big, clear): lines = [text, size, color]; sub = small lime line under it
  const HOOK = {
    a: null,
    b: { t0: 0.1, t1: 3.65, y: 940, lines: [['رئیس بزرگ خانواده X', 92, '#fff'], ['فقط ۲۶ هزار دلار؟', 124, '#B6FF3B']], sub: 'تا آخر ببین', dim: 0.5 },
    c: { t0: 0.1, t1: 3.0, y: 930, lines: [['حدس بزن', 104, '#fff'], ['تا پشت فنس چند؟', 112, '#B6FF3B']], sub: 'قبل از آخر ویدیو، کامنت کن', dim: 0.55 },
  }[V];
  const TITLE_IN = { a: 0.3, b: 999, c: 3.0 }[V];
  const PRICE_IN = at('i') + 0.3, END_IN = at('k');
  const INTRO_ONLY = V === 'b';
  const O = { V, INTRO_ONLY, CUTS, DURATION, SPECS, PRICE_IN, END_IN, TITLE_IN, HOOK };
  if (typeof module !== 'undefined') module.exports = O; else root.OVERLAY = O;
})(typeof window !== 'undefined' ? window : globalThis);
