/* واحدة ونص: sampler, takht player and transport (Web Audio). */
(function (G) {
'use strict';
const INST = { // g gain, sus sustained instrument, rel release, tr tremolo while a long tile is held, lo/hi comfortable range
  piano: { g: 1.0, rel: .22, lo: 46, hi: 96, wet: .22 }, oud: { g: 1.15, rel: .10, tr: 12.5, lo: 38, hi: 82, wet: .2 }, qanun: { g: 1.05, rel: .16, tr: 13, lo: 48, hi: 93, wet: .3 }, simsim: { g: 1.05, rel: .10, tr: 11, lo: 50, hi: 88, wet: .2 },
  nay: { g: 1.05, sus: 1, rel: .09, lo: 55, hi: 91, wet: .42 }, mizmar: { g: .82, sus: 1, rel: .06, lo: 55, hi: 88, wet: .2 }, accordion: { g: .92, sus: 1, rel: .07, lo: 50, hi: 91, wet: .18 }, kaman: { g: 1.0, sus: 1, rel: .10, lo: 53, hi: 94, wet: .32 },
  org: { g: .80, sus: 1, rel: .05, lo: 50, hi: 91, wet: .16 }, brass: { g: .9, sus: 1, rel: .08, lo: 53, hi: 86, wet: .28 }, bell: { g: .95, rel: .35, lo: 70, hi: 99, wet: .3 },
  pad: { g: 1, sus: 1, rel: .30, wet: .3 }, bass: { g: 1, sus: 1, rel: .07, wet: 0 }, perc: { g: 1, wet: .07 }, fx: { g: 1, wet: .1 },
};
G.INST = INST;
const MIX = { p: .60, b: .62, c: .26, s: .34, f: .50, v: .80, lead: 1.0, dbl: .42 };
const A = G.audio = { ctx: null, bufs: {}, man: null, vol: { music: 1, sfx: 1 }, live: new Set(), base: '' };

A.init = function () {
  if (A.ctx) { if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); return A.ctx; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
  try { A.ctx = new C({ latencyHint: 'interactive' }); } catch (e) { A.ctx = new C(); } // a tap must be heard at once
  build(A, A.ctx); A.ctx.resume && A.ctx.resume().catch(() => {}); hum(A.ctx);
  return A.ctx;
};
/* a breath far below hearing keeps the phone's sound output awake between two taps */
function hum(c) { try { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), r = G.rnd(3); for (let i = 0; i < d.length; i++) d[i] = (r() - .5) * 2e-5; const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.connect(c.destination); s.start(); } catch (e) {} }
A.wake = () => { const c = A.ctx; if (c && c.state !== 'running') c.resume().catch(() => {}); };
function build(o, c) {
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .16;
  const out = c.createGain(); out.gain.value = .80; comp.connect(out); out.connect(c.destination);
  o.music = c.createGain(); o.fxBus = c.createGain(); o.stopBus = c.createGain(); o.music.connect(o.stopBus); o.stopBus.connect(comp); o.fxBus.connect(comp);
  const n = Math.floor(c.sampleRate * 1.35), ir = c.createBuffer(2, n, c.sampleRate), r = G.rnd(9);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n, a = .55 - .42 * t; lp += a * ((r() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - t, 2.6) * (i < 400 ? i / 400 : 1); } for (const [ms, g] of [[11 + ch * 3, .5], [23 + ch * 5, .36], [37 - ch * 4, .26]]) d[Math.floor(ms / 1000 * c.sampleRate)] += g; }
  o.rev = c.createConvolver(); o.rev.buffer = ir; o.revIn = c.createGain(); o.revIn.gain.value = .55; if (!A.light) { o.revIn.connect(o.rev); o.rev.connect(o.stopBus); }
  o.setVol = () => { o.music.gain.value = A.vol.music; o.fxBus.gain.value = A.vol.sfx; }; o.setVol();
}
/* ---------- loading ---------- */
const pend = {}, raw = {};
A.pre = name => raw[name] || (raw[name] = fetch(A.base + 'snd/' + name + '.mp3').then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).catch(e => { delete raw[name]; throw e; })); // bytes only, before the first touch
A.manifest = async () => A.man || (A.man = await (await fetch(A.base + 'snd/snd.json')).json());
A.load = function (name) {
  if (A.bufs[name]) return Promise.resolve(); if (pend[name]) return pend[name];
  return pend[name] = (async () => {
    await A.manifest(); const ab = await A.pre(name); delete raw[name];
    const buf = await new Promise((ok, no) => { const p = A.ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
    const d = buf.getChannelData(0), lim = Math.floor(buf.sampleRate * .22); let k = 0; while (k < lim && Math.abs(d[k]) < .38) k++; if (k >= lim) k = Math.floor(.05 * buf.sampleRate);
    const off = k / buf.sampleRate, quick = INST[name] && INST[name].sus && name !== 'pad' && name !== 'bass', keys = Object.entries(A.man[name].n).map(([m, [o, l]]) => { const j = quick ? speak(d, Math.floor((o + off) * buf.sampleRate), buf.sampleRate) : 0; return { m: isNaN(m) ? m : +m, o: o + off + j, d: l - j, f: j ? .007 : 0 }; });
    A.bufs[name] = { buf, keys, map: Object.fromEntries(keys.map(x => [x.m, x])) };
  })().catch(e => { delete pend[name]; throw e; });
};
A.loadAll = async (names, cb) => { let n = 0; await Promise.all(names.map(x => A.load(x).then(() => cb && cb(++n / names.length)))); };
A.need = (song, lead) => [...new Set(['perc', 'fx', 'bass', 'pad', lead || song.lead, song.dbl, 'nay'])];

/* seconds until a blown or bowed sample really speaks */
function speak(d, i0, sr) { const w = Math.floor(sr * .004), n = Math.floor(.4 * sr / w), e = []; let mx = 0; for (let k = 0; k < n; k++) { let q = 0; for (let i = i0 + k * w; i < i0 + (k + 1) * w; i++) q += d[i] * d[i]; e.push(Math.sqrt(q / w)); } for (const x of e) mx = Math.max(mx, x); for (let k = 0; k < n; k++) if (e[k] >= mx * .5) return k < 3 ? 0 : (k - 1) * w / sr; return 0; }

/* ---------- voices ---------- */
function spawn(o, I, k, when, rate, vel, bus, dur) {
  const c = o.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = I.buf; s.playbackRate.value = rate; g.gain.value = vel; s.connect(g); g.connect(bus);
  const t = Math.max(when, c.currentTime); s.start(t, k.o, k.d + .02); if (k.f) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + k.f); } const v = { s, g, t, rate, vel, end: t + k.d / rate }; o.live.add(v); s.onended = () => { o.live.delete(v); try { g.disconnect(); } catch (e) {} };
  return v;
}
function release(o, v, at, rel) {
  const c = o.ctx, t = Math.max(at, c.currentTime); if (t > v.end) return;
  try { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.vel, t); v.g.gain.linearRampToValueAtTime(0, t + rel); v.s.stop(t + rel + .03); } catch (e) {}
}
A.hit = function (name, when, vel, toFx, o) { // percussion and fx one-shots
  o = o || A; const isFx = A.bufs.fx && A.bufs.fx.map[name], I = isFx ? A.bufs.fx : A.bufs.perc; if (!I) return; const k = I.map[name]; if (!k) return;
  const v = spawn(o, I, k, when || 0, 1, vel == null ? 1 : vel, toFx || isFx ? o.fxBus : o.music); v.fx = !!(toFx || isFx);
  if (!isFx && !toFx) { const w = o.ctx.createGain(); w.gain.value = .09; v.g.connect(w); w.connect(o.revIn); }
  return v;
};
A.fx = (n, v, d) => { if (A.ctx && A.ctx.state === 'running') return A.hit(n, A.ctx.currentTime + (d || 0), v == null ? 1 : v, true); };
A.note = function (inst, m, when, dur, vel, x, o) {
  o = o || A; const I = A.bufs[inst], D = INST[inst]; if (!I) return null; x = x || {};
  let best = I.keys[0], bd = 99; for (const k of I.keys) { const q = Math.abs(k.m - m); if (q < bd) { bd = q; best = k; } }
  const rate = Math.pow(2, (m - best.m) / 12), v = spawn(o, I, best, when, rate, vel * D.g, o.music), t = v.t;
  if (D.wet) { const w = o.ctx.createGain(); w.gain.value = D.wet; v.g.connect(w); w.connect(o.revIn); }
  const pr = v.s.playbackRate;
  if (x.grace) { const up = rate * Math.pow(2, x.grace / 12); pr.setValueAtTime(rate, t); pr.setValueAtTime(rate, t + .075); pr.linearRampToValueAtTime(up, t + .092); pr.setValueAtTime(up, t + .135); pr.linearRampToValueAtTime(rate, t + .155); }
  else if (x.from != null && Math.abs(x.from - m) <= 4 && x.from !== m) { pr.setValueAtTime(rate * Math.pow(2, (x.from - m) / 12), t); pr.exponentialRampToValueAtTime(rate, t + .045); }
  if (dur != null) release(o, v, t + Math.max(.05, dur), D.rel);
  return v;
};
/* best octave so a melody sits inside an instrument */
A.fit = function (song, inst) {
  const D = INST[inst], ns = G.arrange(song).notes; let best = 0, bs = 1e9;
  for (const o of [0, 12, -12, 24]) { let c = Math.abs(o) * .02; for (const n of ns) { const m = n.m + o; if (m < D.lo) c += D.lo - m; else if (m > D.hi) c += m - D.hi; } if (c < bs) { bs = c; best = o; } }
  return best;
};
/* neighbour tone of the maqam for ornaments */
A.neighbour = function (song, m) {
  const [r, sc] = song.sc; let best = 2; const p = ((m - r) % 12 + 12) % 12; for (const x of [...sc, 12]) { if (x > p + .2) { best = x - p; break; } } return Math.min(best, 3);
};

/* ---------- player of the lead line: ornaments, slides, choke, tremolo ---------- */
A.Lead = class {
  constructor(song, inst, o) { this.song = song; this.o = o || A; this.set(inst); this.r = G.rnd(77); this.last = null; this.prev = null; this.voices = []; }
  set(inst) { this.inst = inst; this.oct = A.fit(this.song, inst); this.dbl = this.song.dbl === inst ? this.song.lead : this.song.dbl; this.octD = A.fit(this.song, this.dbl); }
  choke(at) { const D = INST[this.inst]; for (const v of this.voices) release(this.o, v, at, D.rel); this.voices = []; }
  play(m, when, sec, x) {
    x = x || {}; const D = INST[this.inst], t = Math.max(when, this.o.ctx.currentTime); if (!x.soft) this.choke(t);
    const orn = !this.song.noorn && sec > .30 && !x.soft && this.r() < .34 ? A.neighbour(this.song, m) : 0;
    const v = A.note(this.inst, m + this.oct, t, D.sus ? (x.hold ? null : sec * .97) : (x.soft ? null : null), (x.vel || 1) * MIX.lead * (x.soft ? .6 : 1), { grace: orn, from: D.sus && this.prev && t - this.prev.t < .7 ? this.prev.m + this.oct : null }, this.o);
    if (v) { this.voices.push(v); if (x.hold) v.hold = 1; }
    if (x.lv >= 2 && this.dbl && A.bufs[this.dbl] && !x.soft) { const E = INST[this.dbl]; const w = A.note(this.dbl, m + this.octD, t + .004, E.sus ? sec * .95 : Math.min(sec, .6), MIX.dbl, null, this.o); if (w && x.hold) this.voices.push(w); }
    this.prev = { m, t }; return v;
  }
};

/* ---------- one thing the band plays. dur(q, d) turns sixteenths into seconds; gives back the voices it started ---------- */
A.fire = function (song, e, t, dur, o, mute, k) {
  o = o || A; k = k || 1; const out = [], put = v => { if (v) out.push(v); };
  switch (e.k) {
    case 'p': if (!(mute && mute[e.lay])) put(A.hit(e.n, t, e.v * MIX.p * k, false, o)); break;
    case 'b': put(A.note('bass', e.m, t, dur(e.s, e.d) * .92, e.v * MIX.b * k, null, o)); break;
    case 'c': for (const m of e.ms) put(A.note('pad', m, t, dur(e.s, e.d) * .98, e.v * MIX.c * k, null, o)); break;
    case 's': for (const m of e.ms) put(A.note('pad', m + 12, t, .11, e.v * MIX.s * k, null, o)); break;
    case 'f': put(A.note(A.bufs.qanun ? 'qanun' : (song.dbl || 'pad'), e.m + (e.m < 66 ? 12 : 0), t, null, e.v * MIX.f * k, null, o)); break;
    case 'v': put(A.note('nay', e.m, t, dur(e.s, e.d) * .97, e.v * MIX.v * k, null, o)); break;
  }
  return out;
};

/* ---------- transport: plays a whole song by itself, for the preview on the song page only ---------- */
A.Transport = class {
  constructor(song, opt) {
    this.song = song; this.opt = Object.assign({ rate: 1, loop: 0, level: () => 0 }, opt); this.arr = G.arrange(song); this.total = this.arr.total; this.on = false; this.o = opt.o || A;
    this.cr = G.rnd(5); if (opt.auto) this.lead = opt.lead || new A.Lead(song, opt.inst || song.lead, this.o);
  }
  table(loop) { const k = loop; this.tabs = this.tabs || {}; return this.tabs[k] || (this.tabs[k] = G.tempoTable(this.song, loop, this.opt.rate)); }
  start(loop, q, lead) { // position q of loop sounds `lead` seconds from now
    const c = this.o.ctx, T = this.table(loop); this.segs = [{ loop, t0: c.currentTime + lead - this.sec(T, q), T }]; this.on = true; this.closed = 0; this.sLoop = loop; const ev = this.arr.ev; let i = 0; while (i < ev.length && ev[i].s < q - 1e-6) i++; this.i = i; this.ni = this.arr.notes.findIndex(n => n.s >= q - 1e-6); if (this.ni < 0) this.ni = this.arr.notes.length;
    this.o.stopBus.gain.cancelScheduledValues(0); this.o.stopBus.gain.setValueAtTime(1, c.currentTime); this.tick();
  }
  sec(T, q) { const i = Math.max(0, Math.min(this.total - 1, Math.floor(q))); return T[i] + (T[i + 1] - T[i]) * (q - i); }
  seg(loop) { for (const s of this.segs) if (s.loop === loop) return s; let l = this.segs[this.segs.length - 1]; while (l.loop < loop) { l = { loop: l.loop + 1, t0: l.t0 + l.T[this.total], T: this.table(l.loop + 1) }; this.segs.push(l); } if (this.segs.length > 4) this.segs.splice(0, this.segs.length - 4); return this.segs.find(s => s.loop === loop) || l; }
  time(loop, q) { const s = this.seg(loop); return s.t0 + this.sec(s.T, q); } // context time of a position
  pos(t) { // {loop,q} at context time t
    let s = this.segs[0]; for (const x of this.segs) if (x.t0 <= t) s = x; while (t >= s.t0 + s.T[this.total]) s = this.seg(s.loop + 1);
    const r = t - s.t0, T = s.T; if (r <= 0) return { loop: s.loop, q: r / (T[1] - T[0]) }; let a = 0, b = this.total; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= r) a = m; else b = m; } return { loop: s.loop, q: a + (r - T[a]) / (T[a + 1] - T[a]) };
  }
  tick(look) {
    if (!this.on) return; const o = this.o, c = o.ctx, hor = c.currentTime + (look || .22), ev = this.arr.ev; let guard = 0;
    while (guard++ < 4000) {
      if (this.i >= ev.length && (!this.opt.auto || this.ni >= this.arr.notes.length)) { if (this.opt.once) { return; } if (this.opt.endLoop && this.sLoop + 1 >= this.opt.endLoop) { const te = this.time(this.sLoop + 1, 0); if (!this.closed && te <= hor + .2) { this.closed = 1; this.close(te); } break; } if (this.time(this.sLoop + 1, 0) > hor + .3) break; this.sLoop++; this.i = 0; this.ni = 0; continue; }
      let did = false;
      if (this.i < ev.length) { const e = ev[this.i], t = this.time(this.sLoop, e.s); if (t <= hor) { this.i++; did = true; if (t > c.currentTime - .03) this.fire(e, t); } }
      if (this.opt.auto && this.ni < this.arr.notes.length) { const n = this.arr.notes[this.ni], t = this.time(this.sLoop, n.s); if (t <= hor) { this.ni++; did = true; if (t > c.currentTime - .03) this.lead.play(n.m, t, this.dur(n.s, n.d), { lv: this.opt.level(this.sLoop, n.s / this.total), vel: this.opt.leadVel || 1 }); } }
      if (!did) break;
    }
  }
  close(t) { const o = this.o, c = this.arr.chords[0], six = (this.table(this.sLoop)[this.total] - this.table(this.sLoop)[this.total - 4]) / 4, m = 36 + (c.root % 12); for (const [n, k, v] of [['D1', 0, 1], ['T1', 2, .8], ['D1', 4, 1], ['crash', 4, .34], ['sagO', 4, .4]]) A.hit(n, t + k * six, v * MIX.p * 1.2, false, o); for (const k of [0, 4]) A.note('bass', m > 43 ? m - 12 : m, t + k * six, k ? 1.3 : six * 1.5, MIX.b, null, o); for (const x of this.arr.voice(c, 55)) A.note('pad', x, t + 4 * six, 1.5, .8 * MIX.c * 1.3, null, o); }
  dur(q, d) { const T = this.table(this.sLoop), e = Math.min(this.total, q + d); return this.sec(T, e) - this.sec(T, q); }
  fire(e, t) { const lv = this.opt.level(this.sLoop, e.s / this.total); if (!(e.lv & (1 << lv))) return; const h = (this.cr() - .5) * .006; A.fire(this.song, e, e.k === 'p' && e.v <= .8 ? t + h : t, (q, d) => this.dur(q, d), this.o, this.opt.mute); }
  stop(fade) { if (!this.on) return; this.on = false; const o = this.o, c = o.ctx, t = c.currentTime, f = fade == null ? .06 : fade; o.stopBus.gain.cancelScheduledValues(t); o.stopBus.gain.setValueAtTime(o.stopBus.gain.value, t); o.stopBus.gain.linearRampToValueAtTime(0, t + f); const L = [...o.live].filter(v => !v.fx); setTimeout(() => { for (const v of L) try { v.s.stop(); } catch (e) {} if (!A.keepQuiet) o.stopBus.gain.setValueAtTime(1, c.currentTime + .02); }, f * 1000 + 30); }
};

/* ---------- smooth clock: audible time ---------- */
let est = 0, lastP = 0, lastC = -1; A.offset = 0;
A.lat = () => { const c = A.ctx; if (!c) return 0; const l = (c.outputLatency > 0 ? c.outputLatency : 0) || (c.baseLatency > 0 ? c.baseLatency + .012 : .02); return Math.min(.28, l); };
A.now = function (stamp) { // smoothed context time, optionally for a past event timestamp
  const c = A.ctx; if (!c) return 0; const p = performance.now(), raw = c.currentTime;
  if (c.state !== 'running') { est = raw; lastP = p; return est; }
  est += (p - lastP) / 1000; lastP = p; const e = raw - est; if (Math.abs(e) > .06) est = raw; else est += e * (raw !== lastC ? .08 : 0); lastC = raw;
  return stamp && stamp > 0 && p - stamp < 200 && p >= stamp ? est - (p - stamp) / 1000 : est;
};
A.heard = stamp => A.now(stamp) - A.lat() - A.offset; // context time that is reaching the ear now
A.build = build; A.MIX = MIX; A.release = release;
})(window.WN = window.WN || {});
