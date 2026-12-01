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
    b: [['m', 'merge', 0, 10.05], ['a', 'v0', 0.0, 2.0], ['b', 'v1b', 0.5, 1.6], ['c', 'kb:s2', 0, 1.0], ['d', 'v3b', 1.0, 1.6],
      ['e', 'v4', 0.8, 1.4], ['f', 'v5b', 0.6, 1.6], ['g', 'kb:s6', 0, 0.9], ['h', 'v7', 1.0, 2.0], ['i', 'v0', 1.8, 4.6, 'extend'], ['k', 'end', 0, 3.5]],
    c: [['h', 'v7', 1.5, 1.2], ['e', 'v4', 1.2, 1.0], ['g', 'kb:s6', 0, 0.8], ['c', 'kb:s2', 0, 0.8], ['f', 'v5b', 1.0, 1.3],
      ['b', 'v1b', 1.0, 1.5], ['d', 'v3b', 1.2, 1.4], ['a', 'v0', 0.3, 1.6], ['i', 'v0', 1.8, 4.8, 'extend'], ['k', 'end', 0, 3.2]],
  }[V];
  let t = 0; const CUTS = SHOTS.map(s => { const c = { id: s[0], src: s[1], inn: s[2], dur: s[3], speed: s[4] || 1, t0: t }; t += s[3]; return c; });
  const DURATION = t;
  const at = id => CUTS.find(c => c.id === id).t0;
  const YEAR = ['مدل', '۲۰۲۰', { count: [1990, 2020, '#'] }], KM = ['کارکرد', '۱۷۰ هزار کیلومتر', { count: [0, 170, '# هزار کیلومتر'] }];
  const PAINT = ['بدنه', 'بی‌رنگ', { dot: true }], ENGINE = ['موتور', '۳ لیتری توربو', {}], TYPE = ['نوع', 'شاسی‌بلند · بنزینی', {}], IN = ['داخل', 'چرم کنیاکی', {}];
  // big spec line: [start, end, label, value, opts]
  const S = (t0, t1, x) => [t0, t1, ...x];
  const SPECS = {
    a: [S(0.5, at('b') + 1.4, YEAR), S(at('b') + 1.4, at('d'), KM), S(at('d'), at('e'), PAINT), S(at('e'), at('f'), ENGINE), S(at('f'), at('h'), TYPE), S(at('h'), at('i'), IN)],
    b: [S(at('a') + 0.4, at('b') + 0.8, YEAR), S(at('b') + 0.8, at('d'), KM), S(at('d'), at('e') + 0.6, PAINT), S(at('e') + 0.6, at('h'), TYPE), S(at('h'), at('i'), IN)],
    c: [S(at('f') + 0.2, at('b') + 0.7, YEAR), S(at('b') + 0.7, at('d') + 0.6, KM), S(at('d') + 0.6, at('a') + 0.6, PAINT), S(at('a') + 0.6, at('i'), TYPE)],
  }[V];
  // centre hook (big, clear): lines = [text, size, color]; sub = small lime line under it
  const HOOK = {
    a: null,
    b: { t0: 0.25, t1: 3.6, y: 1560, lines: [['از X2 تا X7', 104, '#fff']], sub: 'ببین آخرش چی می‌شه', dim: 0.0, panel: true },
    c: { t0: 0.1, t1: 3.0, y: 930, lines: [['حدس بزن', 104, '#fff'], ['تا پشت فنس چند؟', 112, '#B6FF3B']], sub: 'قبل از آخر ویدیو، کامنت کن', dim: 0.55 },
  }[V];
  const TITLE_IN = { a: 0.3, b: at('a') + 0.15, c: 3.0 }[V];
  const PRICE_IN = at('i') + 0.3, END_IN = at('k');
  const O = { V, CUTS, DURATION, SPECS, PRICE_IN, END_IN, TITLE_IN, HOOK };
  if (typeof module !== 'undefined') module.exports = O; else root.OVERLAY = O;
})(typeof window !== 'undefined' ? window : globalThis);
