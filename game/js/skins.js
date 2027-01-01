/* واحدة ونص: builds the sprite atlas at the exact size of this screen. */
(function (G) {
'use strict';
/* where a tile picture may be stretched: b border, p plain field above the ornament, o ornament, q plain field below (fractions of the height) */
const S0 = { b: .062, p: [.08, .20], o: [.215, .755], q: [.79, .915] };
G.SLICE = { khayam: S0, piano: { b: .058, p: [.76, .90], o: [.27, .72], q: [.76, .90] }, baladi: { b: .052, p: [.075, .20], o: [.215, .77], q: [.79, .92] }, kilim: { b: .062, p: [.09, .23], o: [.245, .75], q: [.77, .91] }, tuktuk: { b: .055, p: [.775, .905], o: [.22, .755], q: [.775, .905] }, sadaf: { b: .056, p: [.08, .215], o: [.23, .732], q: [.75, .92] }, nahas: { b: .046, p: [.075, .215], o: [.228, .738], q: [.75, .925] }, neon: { b: .06, p: [.08, .22], o: [.232, .752], q: [.77, .92] }, dahab: { b: .056, p: [.08, .205], o: [.212, .745], q: [.76, .92] }, kaset: { b: .115, p: [.74, .86], o: [.285, .715], q: [.74, .86] } };
G.slice = id => G.SLICE[id] || S0;
const cache = {};
G.img = src => cache[src] || (cache[src] = new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => { delete cache[src]; no(new Error('image ' + src)); }; i.src = (G.base || '') + src; }));
G.keep = w => { for (const k in cache) if (k.startsWith('img/w/') && !k.includes('/' + w + '_') && !k.includes('tent')) delete cache[k]; }; // only one stage stays in memory
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const TAU = Math.PI * 2;
function star(x, cx, cy, n, R, r, a) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n, k = i % 2 ? r : R; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(q) * k, cy + Math.sin(q) * k); } x.closePath(); }
G.starPath = star;
/* soft shapes drawn once */
const SHAPES = {
  white: [8, 8, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); }],
  glow: [128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(.55, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }],
  ring: [160, 160, (x, w, h) => { x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; const n = 20; for (let i = 0; i < n; i++) { x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 8, i / n * TAU, (i + .58) / n * TAU); x.stroke(); } }], // a ring of running stitches
  sparkle: [64, 64, (x, w, h) => { x.fillStyle = '#fff'; star(x, w / 2, h / 2, 4, w / 2 - 1, w * .07, 0); x.fill(); const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .3); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }],
  sequin: [40, 40, (x, w, h) => { const g = x.createConicGradient ? x.createConicGradient(.4, w / 2, h / 2) : x.createLinearGradient(0, 0, w, h); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#fff' : '#c9c1ae'); x.fillStyle = g; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 1, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(w / 2, h / 2, w * .09, 0, TAU); x.fill(); }],
  thread: [64, 18, (x, w, h) => { x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(5, h * .7); x.bezierCurveTo(w * .35, -h * .3, w * .6, h * 1.4, w - 5, h * .35); x.stroke(); }],
  stitch: [40, 14, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#f3ead6'); g.addColorStop(1, '#a99a7c'); x.fillStyle = g; x.beginPath(); const r = h / 2 - 1; x.arc(r + 1, h / 2, r, Math.PI / 2, -Math.PI / 2); x.arc(w - r - 1, h / 2, r, -Math.PI / 2, Math.PI / 2); x.fill(); x.strokeStyle = 'rgba(90,60,30,.35)'; x.lineWidth = 1.2; for (let i = 8; i < w - 6; i += 6) { x.beginPath(); x.moveTo(i, 2); x.lineTo(i + 4, h - 2); x.stroke(); } }],
  petal: [44, 44, (x, w, h) => { const g = x.createRadialGradient(w * .35, h * .35, 2, w / 2, h / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e9e2d0'); x.fillStyle = g; x.beginPath(); x.moveTo(w * .5, 2); x.bezierCurveTo(w * .98, h * .25, w * .86, h * .86, w * .5, h - 2); x.bezierCurveTo(w * .14, h * .86, w * .02, h * .25, w * .5, 2); x.fill(); }],
  feather: [70, 30, (x, w, h) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(2, h * .55); x.bezierCurveTo(w * .3, -4, w * .8, 0, w - 2, h * .45); x.bezierCurveTo(w * .7, h, w * .3, h + 2, 2, h * .55); x.fill(); x.strokeStyle = 'rgba(120,120,130,.5)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, h * .58); x.quadraticCurveTo(w * .5, h * .36, w, h * .45); x.stroke(); }],
  conf: [22, 30, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(2, 2, w - 4, h - 4); x.fillStyle = 'rgba(0,0,0,.10)'; x.fillRect(2, h / 2, w - 4, h / 2 - 2); }],
  puff: [160, 160, (x, w, h) => { const r = G.rnd(31); for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * w * .26, q = w * (.10 + r() * .14), cx = w / 2 + Math.cos(a) * d, cy = h / 2 + Math.sin(a) * d, g = x.createRadialGradient(cx, cy, 0, cx, cy, q); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } }],
  beam: [128, 256, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.5, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }],
};
G.UIMG = ['coin', 'chili', 'star', 'tarb', 'drum', 'sagat'];
/* draws every sprite into one sheet. o: {tw: tile width in device px, skin, words:[...], extra:{name:[img,w]}} */
G.atlas = async function (o) {
  const tw = Math.max(80, Math.min(320, Math.round(o.tw))), th = Math.round(tw * 1.5), list = [];
  const [tile, ...ic] = await Promise.all([G.img('img/t/' + o.skin + '.webp').catch(() => G.img('img/t/khayam.webp')), ...G.UIMG.map(n => G.img('img/u/' + n + '.webp'))]);
  const add = (n, w, h, f) => list.push({ n, w: Math.ceil(w), h: Math.ceil(h), f });
  add('tile', tw, th, (x, w, h) => { x.imageSmoothingQuality = 'high'; x.drawImage(tile, 0, 0, w, h); });
  const tint = (n, f) => add(n, tw, th, (x, w, h) => { x.imageSmoothingQuality = 'high'; x.drawImage(tile, 0, 0, w, h); x.globalCompositeOperation = 'source-atop'; f(x, w, h); });
  tint('lit', (x, w, h) => { x.fillStyle = 'rgba(255,196,70,.55)'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h * .6); g.addColorStop(0, 'rgba(255,250,225,.75)'); g.addColorStop(1, 'rgba(255,220,130,.05)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  tint('dead', (x, w, h) => { x.fillStyle = 'rgba(200,16,26,.72)'; x.fillRect(0, 0, w, h); });
  tint('hot', (x, w, h) => { x.fillStyle = 'rgba(250,236,206,.93)'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b3141f'; x.lineWidth = Math.max(2, w * .03); x.setLineDash([w * .075, w * .05]); x.lineCap = 'round'; const m = w * .075, r = w * .05; x.beginPath(); x.moveTo(m + r, m); x.arcTo(w - m, m, w - m, h - m, r); x.arcTo(w - m, h - m, m, h - m, r); x.arcTo(m, h - m, m, m, r); x.arcTo(m, m, w - m, m, r); x.closePath(); x.stroke(); }); // the chilli tile is the pale one, so it can never pass for a normal tile
  add('shade', tw, tw * .5, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(w * .02, 0, w * .96, h); });
  G.UIMG.forEach((n, i) => { const im = ic[i], k = tw * .74 / Math.max(im.width, im.height); add(n, im.width * k, im.height * k, (x, w, h) => { x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h); }); });
  for (const n in SHAPES) add(n, SHAPES[n][0], SHAPES[n][1], SHAPES[n][2]);
  for (const t of o.words || []) { const f = Math.round(tw * (t.length > 4 ? .34 : .42)); add('w:' + t, tw * 1.05, f * 1.55, (x, w, h) => { x.font = `${f}px Rakkas, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.lineJoin = 'round'; x.lineWidth = f * .2; x.strokeStyle = '#3a0508'; x.strokeText(t, w / 2, h * .54); x.fillStyle = '#fff3d6'; x.fillText(t, w / 2, h * .54); }); }
  for (const n in o.extra || {}) { const [im, w] = o.extra[n]; add(n, w, w * im.height / im.width, (x, W, H) => { x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H); }); }
  list.sort((a, b) => b.h - a.h); let W = 1024, H; const pad = 3; // shelf packing
  for (; ;) { let x = pad, y = pad, row = 0; for (const s of list) { if (x + s.w + pad > W) { x = pad; y += row + pad; row = 0; } s.x = x; s.y = y; x += s.w + pad; row = Math.max(row, s.h); } H = y + row + pad; if (H <= W || W >= 4096) break; W *= 2; }
  let P = 256; while (P < H) P *= 2; const c = cv(W, P), map = {}; for (const s of list) { const t = cv(s.w, s.h); s.f(t.getContext('2d'), s.w, s.h); c.getContext('2d').drawImage(t, s.x, s.y); map[s.n] = { x: s.x, y: s.y, w: s.w, h: s.h }; }
  return { cv: c, map };
};
})(window.WN = window.WN || {});
