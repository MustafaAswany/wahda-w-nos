/* واحدة ونص: the player's own songs. Opens a file from the phone, lets the ear listen to it, cuts the tiles, keeps it here.
   Nothing is sent anywhere: the song, its tiles and its picture stay on this phone. */
(function (G) {
'use strict';
const A = G.audio, clamp = (v, a, b) => v < a ? a : v > b ? b : v, nap = ms => new Promise(r => setTimeout(r, ms || 0));
const T = G.tracks = { pcm: null, id: null };
G.MY = [];

/* ================= the drawer: songs and their files, in this browser only ================= */
const mem = { tr: new Map(), au: new Map() }; let dbp = null;
const late = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('late')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); }); // a drawer that never answers must not hold the song
const db = () => dbp || (dbp = late(new Promise((ok, no) => { let r; try { r = indexedDB.open('wahda-songs', 1); } catch (e) { return no(e); } r.onupgradeneeded = () => { r.result.createObjectStore('tr'); r.result.createObjectStore('au'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); }), 4000));
const act = async (st, mode, f) => { const d = await db(); return late(new Promise((ok, no) => { const t = d.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error('store')); }), mode === 'readonly' ? 8000 : 20000); };
const put = async (st, k, v) => { mem[st].set(k, v); try { await act(st, 'readwrite', s => s.put(v, k)); return true; } catch (e) { return false; } };
const get = async (st, k) => { if (mem[st].has(k)) return mem[st].get(k); try { return await act(st, 'readonly', s => s.get(k)); } catch (e) { return undefined; } };
T.load = async () => { try { const all = await act('tr', 'readonly', s => s.getAll()); G.MY = (all || []).filter(x => x && x.an && x.an.v === 1).sort((a, b) => b.at - a.at); } catch (e) { G.MY = []; } return G.MY; };
T.save = m => put('tr', m.id, m);
T.drop = async id => { G.MY = G.MY.filter(x => x.id !== id); mem.tr.delete(id); mem.au.delete(id); if (T.id === id) { T.id = null; T.pcm = null; } for (const st of ['tr', 'au']) try { await act(st, 'readwrite', s => s.delete(id)); } catch (e) {} };

/* ================= names and pictures written inside the file ================= */
const txt = (enc, b) => { try { return new TextDecoder(enc).decode(b).replace(/\0+$/g, '').replace(/\0/g, ' / ').trim(); } catch (e) { return ''; } };
function tags(ab) {
  const u = new Uint8Array(ab), o = {}, s4 = p => String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]), be = p => ((u[p] << 24) | (u[p + 1] << 16) | (u[p + 2] << 8) | u[p + 3]) >>> 0, ss = p => (u[p] << 21) | (u[p + 1] << 14) | (u[p + 2] << 7) | u[p + 3];
  const str = (p, n) => { const e = u[p], b = u.subarray(p + 1, p + n); return e === 1 ? txt(b[0] === 0xfe ? 'utf-16be' : 'utf-16le', b[0] >= 0xfe ? b.subarray(2) : b) : e === 2 ? txt('utf-16be', b) : e === 3 ? txt('utf-8', b) : b.some(c => c > 127) ? txt('windows-1256', b) : txt('latin1', b); };
  try {
    if (u[0] === 73 && u[1] === 68 && u[2] === 51) { const v = u[3], end = Math.min(u.length, 10 + ss(6)); let p = 10; if (u[5] & 64) p += v === 4 ? ss(10) : be(10) + 4;
      while (p + 10 < end && u[p]) { const id = s4(p), n = v === 4 ? ss(p + 4) : be(p + 4), q = p + 10; if (n <= 0 || q + n > end) break; if (id === 'TIT2') o.t = str(q, n); else if (id === 'TPE1') o.by = str(q, n); else if (id === 'APIC' && !o.pic) { let k = q + 1; while (u[k] && k < q + n) k++; const mime = txt('latin1', u.subarray(q + 1, k)) || 'image/jpeg'; k += 2; if (u[q] === 1 || u[q] === 2) { while (k + 1 < q + n && (u[k] || u[k + 1])) k += 2; k += 2; } else { while (u[k] && k < q + n) k++; k++; } o.pic = new Blob([u.slice(k, q + n)], { type: mime.includes('/') ? mime : 'image/jpeg' }); } p = q + n; } }
    else if (s4(4) === 'ftyp') { const walk = (p, end, path) => { while (p + 8 <= end) { let n = be(p), h = 8; const id = s4(p + 4); if (n === 1) { n = be(p + 8) * 4294967296 + be(p + 12); h = 16; } if (n === 0) n = end - p; if (n < 8 || p + n > end) break; const w = path + '/' + id; if (['/moov', '/moov/udta', '/moov/udta/meta', '/moov/udta/meta/ilst'].includes(w)) walk(p + h + (id === 'meta' ? 4 : 0), p + n, w); else if (path.endsWith('/ilst')) { const d = p + 8, m = be(d); if (s4(d + 4) === 'data') { const b = u.subarray(d + 16, d + m), k = u[p + 5] === 110 && u[p + 6] === 97 ? 't' : u[p + 5] === 65 && u[p + 6] === 82 ? 'by' : id === 'covr' ? 'pic' : ''; if (k === 'pic') o.pic = new Blob([b.slice()], { type: b[0] === 0x89 ? 'image/png' : 'image/jpeg' }); else if (k) o[k] = txt('utf-8', b); } } p += n; } }; walk(0, u.length, ''); }
  } catch (e) {}
  return o;
}
const plain = s => String(s || '').replace(/[<>"'`]/g, c => ({ '<': '‹', '>': '›', '"': '”', "'": '’', '`': '’' })[c]).slice(0, 80);
T.plain = plain;
const nice = s => plain(s).replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_]+/g, ' ').replace(/\s*[\[(](official|lyric|audio|video|music video|clip|hd|hq|4k|\d+ ?kbps|m4a|mp3|visualizer|كليب|حصري|فيديو كليب)[^\])]*[\])]/gi, '').replace(/\b\d{2,3} ?kbps\b/gi, '').replace(/\s{2,}/g, ' ').trim();
async function thumb(blob) { try { const im = await createImageBitmap(blob), s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 220; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 220, 220); return c.toDataURL('image/jpeg', .8); } catch (e) { return null; } }

/* ================= opening and listening ================= */
class Oops extends Error { constructor(k) { super(k); this.k = k; } }
T.Oops = Oops;
const LONG = 8 * 60; // more than this does not fit in a phone's memory at once
function len(blob) { return new Promise(ok => { const a = document.createElement('audio'), u = URL.createObjectURL(blob), end = v => { clearTimeout(t); a.removeAttribute('src'); URL.revokeObjectURL(u); ok(v); }, t = setTimeout(() => end(0), 5000); a.preload = 'metadata'; a.onloadedmetadata = () => end(isFinite(a.duration) ? a.duration : 0); a.onerror = () => end(0); a.src = u; }); }
async function open(blob) { // the sound of a file as whole numbers, half the memory
  A.init(); if (!A.ctx) throw new Oops('dead'); let ab = await blob.arrayBuffer(); const d = await len(blob); let cut = false; const u = new Uint8Array(ab, 0, 4), mp3 = (u[0] === 73 && u[1] === 68) || (u[0] === 255 && (u[1] & 224) === 224);
  if (d > LONG) { if (!mp3) throw new Oops('long'); ab = ab.slice(0, Math.floor(ab.byteLength * LONG / d)); cut = true; }
  let b; try { b = await new Promise((ok, no) => { const p = A.ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); } catch (e) { throw new Oops('dead'); } ab = null;
  const n = b.length, two = b.numberOfChannels > 1 && b.duration < 7 * 60, L = new Int16Array(n), R = two ? new Int16Array(n) : null, l = b.getChannelData(0), r = b.numberOfChannels > 1 ? b.getChannelData(1) : l, M = new Float32Array(n), Q = 1 << 20;
  for (let i = 0; i < n; i += Q) { const z = Math.min(n, i + Q); for (let k = i; k < z; k++) { const a = l[k], c = r[k], m = (a + c) * .5; M[k] = m; if (two) { L[k] = clamp(a * 32767, -32768, 32767); R[k] = clamp(c * 32767, -32768, 32767); } else L[k] = clamp(m * 32767, -32768, 32767); } await nap(); }
  return { L, R, n, sr: b.sampleRate, dur: n / b.sampleRate, M, cut };
}
function listen(x, sr, say) { // the ear works beside the page, so the screen never freezes
  return new Promise((ok, no) => { let w; try { w = new Worker((G.base || '') + 'js/ear.js'); } catch (e) {} const here = () => setTimeout(() => { try { ok(G.EAR.analyze(x.length ? x : new Float32Array(0), sr, say)); } catch (e) { no(e); } }, 30); if (!w) return here();
    let done = false, t = 0; const end = f => { if (done) return; done = true; clearTimeout(t); w.terminate(); f(); }; t = setTimeout(() => end(here), 12000); // a worker that never wakes up: listen on the page itself
    w.onmessage = e => { const d = e.data; if (d.p != null) { clearTimeout(t); t = setTimeout(() => end(() => no(new Oops('ear'))), 60000); return say && say(d.p); } end(() => d.r ? ok(d.r) : no(new Oops('ear'))); }; w.onerror = e => { e.preventDefault && e.preventDefault(); end(here); }; w.postMessage({ x, sr }); });
}
const rms = p => { let s = 0, c = 0; for (let i = 0; i < p.n; i += 7) { const v = p.L[i] / 32768; s += v * v; c++; } return Math.sqrt(s / (c || 1)); };
/* the part people wait for: the strongest stretch, starting on the first beat of a bar */
T.span = (an, from, whole) => {
  const E = an.en, L = whole ? an.z - an.a : Math.min(T.PART, an.z - an.a); let a = an.a;
  if (!whole && from == null && an.z - an.a > T.PART + 20) { const w = Math.round(L * 4); let s = 0, m = -1; const c = [0]; for (const v of E) c.push(c[c.length - 1] + v); for (let i = Math.floor(an.a * 4); i + w <= Math.ceil(an.z * 4); i++) { const v = (c[i + w] - c[i]) / w + (i < 8 ? .02 : 0) + .10 * ((c[Math.min(E.length, i + 24)] - c[i]) / 24); if (v > m) { m = v; s = i; } } a = s / 4; } else if (from != null) a = clamp(from, an.a, Math.max(an.a, an.z - L));
  let z = Math.min(an.z, a + L); const B = an.beats.filter((_, i) => i % 4 === an.bar); if (B.length > 4) { const near = t => B.reduce((p, q) => Math.abs(q - t) < Math.abs(p - t) ? q : p); if (a > an.a + 1) a = near(a); const e = near(z); if (z < an.z - 3 && e > a + 20) z = e; } return [Math.max(0, a - .02), z];
};
T.PART = 135;
T.add = async (blob, name, say, extra) => { // a file becomes a song of the game
  say = say || (() => {}); const id = 'my' + G.hash(name + '|' + blob.size).toString(36), old = G.MY.find(x => x.id === id); if (old) { if (!await get('au', id) && !old.app) await put('au', id, blob); return old; }
  say(.03, 'بنفتح الأغنية'); const tg = tags(await blob.slice(0, Math.min(blob.size, 6 << 20)).arrayBuffer()); if (!tg.t && /m4a|mp4|video/.test(blob.type + name)) Object.assign(tg, tags(await blob.arrayBuffer())); await nap(30);
  const p = await open(blob); if (p.dur < 25) throw new Oops('short'); say(.22, 'سلطان بيسمع الإيقاع'); const an = await listen(p.M, p.sr, k => say(.22 + .7 * k, k < .45 ? 'سلطان بيسمع الإيقاع' : k < .93 ? 'وبيحفظ اللحن' : 'وبيقصّ البلاط')); p.M = null; if (!an.on || an.on.length < 20) throw new Oops('quiet'); an.on = an.on.filter(o => o[1] >= .12);
  const nm = nice(name), cutAt = nm.indexOf(' - '), W = Object.keys(G.WORLDS), dens = an.on.filter(o => o[1] > .45).length / Math.max(1, an.z - an.a), art = tg.pic ? await thumb(tg.pic) : null;
  const m = { id, al: 'mine', mine: 1, t: nice((extra && extra.t) || tg.t || (cutAt > 0 ? nm.slice(cutAt + 3) : nm)) || 'أغنية من غير اسم', by: nice((extra && extra.by) || tg.by || (cutAt > 0 ? nm.slice(0, cutAt) : '')) || 'من موبايلك', w: W[G.hash(id) % W.length], bpm: an.bpm, lv: clamp(Math.round(dens * 1.05), 1, 5), an, gain: clamp(.125 / (rms(p) || .1), .25, 3), art, at: Date.now(), dur: an.dur, whole: an.z - an.a <= T.PART + 45 ? 1 : 0, from: null, app: extra && extra.app || null, name, size: blob.size, cut: p.cut ? 1 : 0 };
  T.id = id; T.pcm = p; say(.96, 'بنحفظها عندك'); G.MY.unshift(m); m.kept = await put('tr', id, m); if (!m.app) m.kept = await put('au', id, blob) && m.kept; say(1); return m;
};
T.ready = async (m, say) => { // brings the sound back before a round
  if (T.id === m.id && T.pcm) return T.pcm; T.pcm = null; T.id = null; let b = await get('au', m.id); if (!b && m.app) { const r = await fetch('/_media/' + m.app); if (!r.ok) throw new Oops('gone'); b = await r.blob(); } if (!b) throw new Oops('gone'); say && say(.2); const p = await open(b); p.M = null; T.id = m.id; T.pcm = p; return p;
};
T.hasFile = async m => !!(await get('au', m.id)) || !!m.app;

/* ================= from what the ear heard to tiles ================= */
const GAP = [.40, .27, .18, .118], HOLD = [.85, .70, .58, .50], HELD = [.8, .7, .55, .4], RATE = [1.7, 2.6, 3.7, 5.2], DBL = [0, .10, .26, .45];
G.trackTiles = function (an, o) { // o: a, z seconds of the song; v speed; lv; seed; mirror, chili, pairs
  const v = o.v || 1, r = G.rnd(G.hash(o.seed || 'x')), lv = o.lv, gap = GAP[lv], end = (o.z - o.a) / v;
  const C = an.on.map(q => ({ t: (q[0] - o.a) / v, s: q[1], g: q[2], p: q[3], h: q[4] / v, k: q[5], c: q[6] })).filter(q => q.t >= 0 && q.t < end - .25); for (const q of C) q.w = q.s * (.42 + .58 * q.g) + (q.k > .7 ? .10 : 0) + (q.p ? .05 : 0);
  for (let i = 0; i < C.length; i++) { const q = C[i]; if (q.h < HOLD[lv] || q.s < .42 || r() > HELD[lv]) continue; q.L = 1; for (let j = i + 1; j < C.length && C[j].t < q.t + Math.min(q.h, 2.6) - .12; j++) { if (C[j].p && Math.abs(C[j].p - q.p) > 1.3 && C[j].s > .7) break; C[j].w -= .45; } } // a long breath stays one long tile
  const beat = 60 / an.bpm / v, want = Math.min(RATE[lv] * Math.sqrt(clamp(.55 / beat, .7, 1.5)), 1 / gap) * end, n = C.length, prev = new Int32Array(n); for (let i = 0, j = -1; i < n; i++) { while (j + 1 < i && C[j + 1].t <= C[i].t - gap) j++; prev[i] = j; }
  const pick = lam => { const D = new Float64Array(n + 1), take = new Uint8Array(n); for (let i = 0; i < n; i++) { const a = C[i].w - lam + D[prev[i] + 1]; if (a > D[i]) { D[i + 1] = a; take[i] = 1; } else D[i + 1] = D[i]; } const out = []; for (let i = n - 1; i >= 0;) if (take[i]) { out.push(C[i]); i = prev[i]; } else i--; return out.reverse(); };
  let lo = -.2, hi = 1.4, S = pick(lo); if (S.length > want) for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; S = pick(m); if (S.length > want) lo = m; else hi = m; }
  const en = t => an.en[clamp(Math.floor((o.a + t * v) * 4), 0, an.en.length - 1)] || 0, B = an.beats.map(b => (b - o.a) / v).filter(b => b >= 0 && b < end - .3), all = []; let bi = 0;
  const wide = Math.max(1.05, beat * 2.1), fill = (a, z, h) => { const st = Math.max(gap * 1.25, beat * .95); let last = a; while (bi < B.length && B[bi] <= a + .02) bi++; for (let i = bi; i < B.length && B[i] < z - st * .8; i++) if (B[i] - last >= st - .02 && B[i] > a + (h || 0) + st * .5 && en(B[i]) > .13) { all.push({ t: B[i], p: 0, h: 0, k: .5, s: .4, g: 1, f: 1 }); last = B[i]; } }; // the drum keeps the hands busy where the singer rests
  if (!S.length || S[0].t > wide) { const z = S.length ? S[0].t : end; all.push({ t: B.length && B[0] < z - .4 ? B[0] : 0, p: 0, h: 0, k: 1, s: .6, g: 1, f: 1 }); fill(all[0].t, z, 0); }
  S.forEach((q, i) => { all.push(q); const nx = S[i + 1] ? S[i + 1].t : end - .1; if (nx - q.t > wide) fill(q.t, nx, q.h >= HOLD[lv] ? q.h : 0); });
  const L = all.map(q => ({ t: q.t, te: q.t, d: 0, ln: 0, p: q.p, k: q.k, s0: o.a + q.t * v, w: q.s, g: q.g })).sort((a, b) => a.t - b.t);
  L.forEach((x, i) => { const q = all.find(z => z.t === x.t), nx = L[i + 1] ? L[i + 1].t : end, room = nx - x.t; if (q && q.p && q.h >= HOLD[lv] * .85 && room >= HOLD[lv]) { x.d = Math.min(q.h, room - Math.min(.26, room * .28)); x.te = x.t + x.d; } });
  let P = 0, ln = 1 + Math.floor(r() * 2), run = 0; L.forEach((x, i) => { // lanes follow the voice: up to the right, down to the left
    const dt = i ? x.t - L[i - 1].t : 1; let c = ln; if (i) { if (x.p && P) { const d = x.p - P; if (Math.abs(d) < .6) c = dt > .3 && run < 1 && r() < .3 ? ln : (ln + (r() < .5 ? 1 : 3)) % 4; else { const st = Math.abs(d) >= 6 ? 2 : 1; c = ln + (d > 0 ? st : -st); if (c > 3) c = ln === 3 ? (r() < .5 ? 0 : 1) : 3; if (c < 0) c = ln === 0 ? (r() < .5 ? 3 : 2) : 0; } } else c = x.k > .75 ? (ln === 1 ? 2 : 1) : (ln + 1 + Math.floor(r() * 3)) % 4; } if (c === ln && i && dt < .3) c = (ln + 1 + Math.floor(r() * 3)) % 4; run = c === ln ? run + 1 : 0; x.ln = c; ln = c; if (x.p) P = x.p; });
  const out = L.slice(), dbl = DBL[lv] + (o.pairs || 0); L.forEach((x, i) => { const nx = L[i + 1], pv = L[i - 1], room = Math.min(nx ? nx.t - x.t : 9, pv ? x.t - pv.t : 9); if (x.g < 1 || room < (lv === 3 ? .2 : .27) || r() > dbl * (x.k > .7 ? 1.6 : .8)) return; const busy = [x.ln, nx && nx.t - x.t < .32 ? nx.ln : -1, pv && x.t - pv.t < .32 ? pv.ln : -1], f = [0, 1, 2, 3].filter(l => !busy.includes(l)).sort((a, b) => Math.abs(b - x.ln) - Math.abs(a - x.ln)); if (!f.length) return; const y = { ...x, ln: f[0], ex: 1, pair: true }; x.pair = true; out.push(y); });
  out.sort((a, b) => a.t - b.t || a.ln - b.ln); const free = [-1, -1, -1, -1], keep = []; for (const x of out) { if (x.t < free[x.ln] - .001) { const f = [0, 1, 2, 3].filter(l => x.t >= free[l] && !keep.some(k => k.t === x.t && k.ln === l)); if (!f.length) continue; x.ln = f[Math.floor(r() * f.length)]; } free[x.ln] = x.te + .1; keep.push(x); }
  keep.forEach((x, i) => { let j = i + 1; while (j < keep.length && keep[j].t < x.t + .02) j++; x.nt = j < keep.length ? keep[j].t : end + .6; if (o.mirror) x.ln = 3 - x.ln; if (!x.d && r() < .045) x.coin = 1; });
  if (o.chili) { const b = []; for (let i = 6; i < keep.length - 1; i++) { const x = keep[i]; if (x.d || r() > o.chili) continue; const used = keep.filter(k => Math.abs(k.t - x.t) < .32 || (k.t <= x.t && k.te >= x.t)).map(k => k.ln), f = [0, 1, 2, 3].filter(l => !used.includes(l)); if (f.length) b.push({ t: x.t, te: x.t, d: 0, ln: f[Math.floor(r() * f.length)], bomb: 1, s0: x.s0 }); } keep.push(...b); keep.sort((a, b) => a.t - b.t); }
  return keep;
};

/* ================= a faster round without a squeaky voice: overlap, find the best fit, add ================= */
class Stretch {
  constructor(p, v, at) { this.p = p; this.v = v; this.N = 2 * Math.round(p.sr * .023); this.H = this.N / 2; this.S = Math.round(p.sr * .010); this.q = at * p.sr; this.nat = null; this.w = new Float32Array(this.N); for (let i = 0; i < this.N; i++) this.w[i] = .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / this.N); this.t = [new Float32Array(this.H), new Float32Array(this.H)]; this.first = true; this.buf = [[], []]; this.have = 0; }
  frame() {
    const { p, N, H, S, w } = this; this.used = 1; if (this.v === 1 && this.nat != null) this.q = this.nat; let a = Math.round(this.q); const x = p.L, n = p.n; if (this.nat != null && this.v !== 1) { let best = 0, bv = -1e18; for (let d = -S; d <= S; d += 6) { const o = a + d; if (o < 0 || o + H >= n) continue; let s = 0; for (let i = 0; i < H; i += 8) s += x[o + i] * x[this.nat + i]; if (s > bv) { bv = s; best = d; } } const c = best; for (let d = c - 5; d <= c + 5; d++) { const o = a + d; if (o < 0 || o + H >= n) continue; let s = 0; for (let i = 0; i < H; i += 5) s += x[o + i] * x[this.nat + i]; if (s > bv * 1.0001 || d === c && bv < s) { bv = s; best = d; } } a += best; }
    const out = [new Float32Array(H), new Float32Array(H)]; for (let ch = 0; ch < 2; ch++) { const y = ch && p.R ? p.R : p.L, t = this.t[ch], o = out[ch]; for (let i = 0; i < H; i++) { const k = a + i; o[i] = t[i] + (k >= 0 && k < n ? y[k] / 32768 : 0) * (this.first ? 1 : w[i]); } for (let i = 0; i < H; i++) { const k = a + H + i; t[i] = (k >= 0 && k < n ? y[k] / 32768 : 0) * w[H + i]; } }
    this.first = false; this.nat = a + H < n - 2 * H ? Math.max(0, a + H) : null; this.q += H * this.v; return out;
  }
  take(n) { const L = new Float32Array(n), R = new Float32Array(n); if (this.v === 1 && !this.used) { let k = Math.round(this.q); const p = this.p, r = p.R || p.L; for (let i = 0; i < n; i++, k++) if (k >= 0 && k < p.n) { L[i] = p.L[k] / 32768; R[i] = r[k] / 32768; } this.q += n; return [L, R]; } let o = 0; while (o < n) { if (!this.cur || this.i >= this.H) { this.cur = this.frame(); this.i = 0; } const m = Math.min(n - o, this.H - this.i); L.set(this.cur[0].subarray(this.i, this.i + m), o); R.set(this.cur[1].subarray(this.i, this.i + m), o); this.i += m; o += m; } return [L, R]; }
}
T.Stretch = Stretch;

/* ================= the sound of a round: the song is behind a door, every tile touched holds it open (or it stays open, when the song plays by itself) ================= */
const SHUT = .024, OPEN = 1, DULL = 420, CLEAR = 19000;
G.Tune = class {
  constructor(p) {
    const c = p.cfg, m = c.song; this.p = p; this.m = m; this.an = m.an; this.pcm = T.pcm; [this.a, this.z] = T.span(m.an, m.from, !!m.whole); this.rate = p.rate; this.k0 = 0; this.on = false; this.srcs = []; this.seg = []; this.S = 0; this.err = null; this.dt = 0; this.n = 0; this.go = null; this.ear = 0; this.L = .06; this.tap = c.tap || G.store.d.set.tap || 'tabla';
    this.auto = p.auto; const x = A.ctx; this.door = x.createGain(); this.door.gain.value = SHUT; this.lp = x.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.Q.value = .4; this.lp.frequency.value = DULL; this.vol = x.createGain(); this.vol.gain.value = m.gain; this.lp.connect(this.door); this.door.connect(this.vol); this.vol.connect(A.music); this.bt = this.an.beats.filter(b => b >= this.a - 1 && b <= this.z + 1);
  }
  v(l) { return G.LOOPSPEED[Math.min(l, 7)] * (l > 7 ? 1 + (l - 7) * .04 : 1) * this.rate; }
  len(l) { return (this.z - this.a) / this.v(l); }
  tiles(l) { const c = this.p.cfg, m = this.p.mod; return G.trackTiles(this.an, { a: this.a, z: this.z, v: this.v(l), lv: c.lv, seed: this.m.id + c.lv + '.' + l + (c.salt || ''), mirror: m.mirror, chili: m.shatta ? .2 : 0, pairs: m.dobl ? .5 : 0 }).map(x => ({ ...x, src: this })); }
  /* S: how far the song itself runs ahead of the tiles. A player who likes to tap high on the screen gets his song earlier, so the beat is always under his finger. */
  ct(abs) { const q = this.seg; let i = q.length - 1; if (i < 0) return this.k0 + abs - this.S; while (i > 0 && q[i][1] > abs) i--; return q[i][0] + (abs - q[i][1]) / q[i][2]; } // when a moment of the song leaves the speaker's queue
  start(abs, wait) {
    A.wake(); this.cut(0); const c = A.ctx, now = c.currentTime + .04 + (wait || 0); this.k0 = now - abs; this.on = true; this.s0 = now; this.ns = 0; this.seg = []; this.st = null; this.L = Math.min(.26, A.lat()); this.vol.gain.cancelScheduledValues(0); this.vol.gain.setValueAtTime(this.m.gain, c.currentTime); this.shut(c.currentTime, .01); this.feed();
  }
  abs(stamp) { return A.now(stamp) - this.k0 - this.L - A.offset; }
  pace() { // a little faster or slower for a few seconds, until touch and sound meet
    if (this.ear) return Math.abs(this.S) > .01 ? clamp(-this.S / 1.4, -.05, .05) : 0; if (this.n < 6 || this.err == null) return 0; const a = Math.abs(this.err);
    if (!this.go && a > .07) this.go = [this.S, this.dt]; else if (this.go && a < .02) this.go = null; if (!this.go) return 0;
    const m = this.S - this.go[0]; if (Math.abs(m) > .13 && (this.dt - this.go[1]) / m < -.5) { this.ear = 1; this.go = null; return 0; } // this player follows his ear, not the tiles: leave the song where it was
    return clamp(-this.err / 1.4, this.S < -.25 ? 0 : -.06, this.S > .5 ? 0 : .06);
  }
  tick() { if (this.on) this.feed(); this.L += (Math.min(.26, A.lat()) - this.L) * .01; }
  feed() { // hands the song to the speaker in small pieces, a second ahead
    const c = A.ctx, sr = this.pcm.sr, P = this.p; let guard = 0; while (guard++ < 12 && this.s0 + this.ns / sr < c.currentTime + .8) {
      const t = this.s0 + this.ns / sr, abs = Math.max(0, t - this.k0 + this.S); while (P.gen <= P.loopAt(abs) + 1) P.more(); const l = P.loopAt(abs + 1e-4), B = P.base[l], d = this.pace(), left = (P.base[l + 1] - abs) / (1 + d); if (l >= P.maxLoop) return; if (!this.st || this.sl !== l) { this.sl = l; this.st = new Stretch(this.pcm, 1, this.a + Math.max(0, abs - B) * this.v(l)); this.fresh = true; } this.st.v = this.v(l) * (1 + d); this.seg.push([t, abs, 1 + d]); if (this.seg.length > 40) this.seg.shift();
      const n = Math.max(64, Math.min(Math.round(sr * .30), Math.round(left * sr))), [L, R] = this.st.take(n), b = c.createBuffer(2, n, sr), f = Math.min(n, Math.round(sr * .012)); if (this.fresh) { for (let i = 0; i < f; i++) { L[i] *= i / f; R[i] *= i / f; } this.fresh = false; } if (left * sr <= n + 1) for (let i = 0; i < f; i++) { const g = i / f; L[n - 1 - i] *= g; R[n - 1 - i] *= g; } b.copyToChannel ? (b.copyToChannel(L, 0), b.copyToChannel(R, 1)) : (b.getChannelData(0).set(L), b.getChannelData(1).set(R));
      const s = c.createBufferSource(); s.buffer = b; s.connect(this.lp); s.start(t); s.onended = () => { const i = this.srcs.indexOf(s); if (i >= 0) this.srcs.splice(i, 1); try { s.disconnect(); } catch (e) {} }; this.srcs.push(s); this.ns += n; if (d) { this.S += d * n / sr; this.err += d * n / sr; }
    }
  }
  beat(q) { const abs = Math.max(0, q + this.S), l = this.p.loopAt(abs), s = this.a + (abs - this.p.base[l]) * this.v(l), B = this.bt; let a = 0, b = B.length - 1; if (b < 1 || s <= B[0]) return 0; while (b - a > 1) { const m = (a + b) >> 1; if (B[m] <= s) a = m; else b = m; } return clamp((s - B[a]) / (B[a + 1] - B[a] || 1), 0, 1); }
  qAt(l, r) { return r; }
  /* the door */
  open(now, till) { if (this.auto) till = null; const g = this.door.gain, f = this.lp.frequency; for (const q of [g, f]) q.cancelScheduledValues(now); g.setTargetAtTime(OPEN, now, .006); f.setTargetAtTime(CLEAR, now, .006); if (till != null) { const t = Math.max(now + .09, till); g.setTargetAtTime(SHUT, t, .035); f.setTargetAtTime(DULL, t, .03); } }
  shut(now, tc) { if (this.auto) return this.open(now); const g = this.door.gain, f = this.lp.frequency; for (const q of [g, f]) q.cancelScheduledValues(now); g.setTargetAtTime(SHUT, now, tc || .035); f.setTargetAtTime(DULL, now, tc || .03); }
  hit(x, b, e) {
    const now = A.ctx.currentTime, B = this.p.base[x.loop], y = x.z, due = B + (y.nt == null ? y.t + 1 : y.nt); if (!b.id) { const q = e.dt + this.S; this.n++; this.err = this.err == null || this.n < 3 ? q : this.err + (q - this.err) * .35; this.dt = this.n < 3 ? e.dt : this.dt + (e.dt - this.dt) * .35; } this.open(now, Math.max(this.ct(due), now + (due - x.abs) * .9) + .17 + this.L); 
    const lead = this.ct(x.abs) - now, w = lead > 0 && lead < .06 ? now + lead : now, k = (w > now ? 1 : .92) * (this.auto ? .6 : 1), U = b.id ? 'sagat' : this.tap; if (U === 'none') { A.hit('K2', now, .22); return; } // a finger a hair early lands on the song's own beat
    if (U === 'sagat') return A.hit(y.d ? 'sagO' : 'sagC', w, .62 * k); if (U !== 'tabla' && y.p && !y.ex) { let m = y.p; const D = G.INST[U]; if (D) { while (m < D.lo + 6) m += 12; while (m > D.hi) m -= 12; A.note(U, m, w, null, .62 * k); A.hit('K1', now, .22); return; } }
    A.hit(y.k > .62 ? 'D1' : y.d ? 'S1' : (this.alt ^= 1) ? 'T1' : 'T2', w, (y.ex ? .35 : .62) * k);
  }
  hold() {}
  lift(x, b, full) { if (full || !A.ctx) return; const now = A.ctx.currentTime; this.shut(now + .06); } // let go too soon and the song goes with it
  idle() {}
  stop(fade) { if (!this.on) return; this.on = false; const c = A.ctx, f = fade == null ? .06 : fade, g = this.vol.gain, now = c.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(this.m.gain, now); g.linearRampToValueAtTime(0, now + f); this.cut(now + f + .02); }
  cut(at) { for (const s of this.srcs) try { s.onended = null; s.stop(at || 0); } catch (e) {} this.srcs = []; }
  free() { this.stop(.05); const n = [this.lp, this.door, this.vol]; setTimeout(() => n.forEach(q => { try { q.disconnect(); } catch (e) {} }), 400); }
};
/* a taste of the song on its page */
let pv = null; T.quiet = () => { if (pv) { const q = pv; pv = null; try { const n = A.ctx.currentTime; q.g.gain.cancelScheduledValues(n); q.g.gain.setTargetAtTime(0, n, .05); q.s.stop(n + .3); } catch (e) {} } };
T.preview = async m => { T.quiet(); const me = pv = { g: null, s: null }; const p = await T.ready(m); if (pv !== me) return; const c = A.ctx, [a] = T.span(m.an, m.from, !!m.whole), n = Math.min(p.n - Math.floor(a * p.sr), Math.round(p.sr * 24)), b = c.createBuffer(2, n, p.sr), o = Math.floor(a * p.sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch), s = ch && p.R ? p.R : p.L; for (let i = 0; i < n; i++) d[i] = s[o + i] / 32768 * Math.min(1, i / 8000, (n - i) / 30000); } me.g = c.createGain(); me.g.gain.value = m.gain * .85; me.s = c.createBufferSource(); me.s.buffer = b; me.s.connect(me.g); me.g.connect(A.music); me.s.start(); };
})(window.WN = window.WN || {});
