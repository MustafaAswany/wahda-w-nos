/* واحدة ونص: where the sound of a round comes from. Either the song plays by itself and the finger follows it (G.Band, the usual way), or nothing sounds without the finger (G.Synth).
   A source answers: len(loop) seconds, tiles(loop), start/abs (the clock), hit/hold/lift/idle/stop (the sound), beat(abs). */
(function (G) {
'use strict';
const A = G.audio, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ================= songs of the game: every tile carries its own piece of the band ================= */
G.Synth = class {
  constructor(p) {
    const c = p.cfg, s = c.song; this.p = p; this.song = s; this.rate = p.rate; this.arr = G.arrange(s); this.total = this.arr.total; this.tabs = {}; this.c0 = 0;
    this.lead = [new A.Lead(s, p.inst)]; if (p.duel) this.lead.push(new A.Lead(s, s.dbl === p.inst ? s.lead : s.dbl)); this.mute = p.drum ? { tb: 1, df: 1, kt: 1 } : null; this.pend = [[], []]; this.held = []; this.last = null;
  }
  T(l) { return this.tabs[l] || (this.tabs[l] = G.tempoTable(this.song, l, this.rate)); }
  sec(l, q) { const T = this.T(l), i = clamp(Math.floor(q), 0, this.total - 1); return T[i] + (T[i + 1] - T[i]) * (q - i); }
  len(l) { return this.T(l)[this.total]; }
  /* the chart, with every sound of the band handed to the tile that comes before it */
  tiles(l) {
    const c = this.p.cfg, m = this.p.mod, ch = G.chart(c.song, c.lv, l, { rate: this.rate, drum: this.p.drum, mirror: !!m.mirror, chili: m.shatta ? .2 : 0, pairs: m.dobl ? .55 : 0, salt: c.salt || '' }), out = [], gs = []; let g = null;
    for (const x of ch.tiles) { if (!g || x.s > g.s + .01) gs.push(g = { s: x.s, l, ev: [] }); const te = x.d ? this.sec(l, x.s + x.d) : x.t; out.push({ t: x.t, te, d: x.d, ln: x.ln, tb: x.tb, lb: x.lb, coin: x.coin, ex: x.ex, pair: !!x.pair, s: x.s, notes: x.notes, g, src: this }); }
    for (const x of ch.bombs) out.push({ t: x.t, te: x.t, d: 0, ln: x.ln, bomb: 1, s: x.s, notes: [] });
    let i = -1; const ev = this.p.drum ? this.arr.ev.concat(this.arr.notes.map(n => ({ s: n.s, k: 'n', m: n.m, d: n.d, lv: 15 }))).sort((a, b) => a.s - b.s) : this.arr.ev;
    for (const e of ev) { while (i + 1 < gs.length && gs[i + 1].s <= e.s + .01) i++; const h = i >= 0 ? gs[i] : this.last; if (h) h.ev.push([e, this.sec(l, e.s) + (i >= 0 ? 0 : this.len(l - 1)) - this.sec(h.l, h.s)]); }
    this.last = gs[gs.length - 1]; if (l + 1 >= this.p.maxLoop && this.last) this.last.close = this.len(l) - this.sec(l, this.last.s);
    return out.sort((a, b) => a.t - b.t || a.ln - b.ln);
  }
  /* the clock is the phone's own: the band follows the finger, not the other way round */
  start(abs, wait) { A.wake(); this.c0 = performance.now() + (wait || 0) * 1000 - abs * 1000; this.pend = [[], []]; this.held = []; for (const L of this.lead) L.prev = null; }
  abs(stamp) { const n = performance.now(); return ((stamp > 0 && stamp <= n && n - stamp < 250 ? stamp : n) - this.c0) / 1000; }
  tick() {}
  beat(abs) { if (abs < 0) return 0; const [, q] = this.p.qAt(abs); return (q % 4) / 4; }
  qAt(l, r) { const T = this.T(l); let a = 0, b = this.total; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= r) a = m; else b = m; } return a + (r - T[a]) / (T[a + 1] - T[a]); }

  /* a tile was touched: its notes sound now, and the band goes on until the next tile, at the finger's own pace */
  hit(x, b, e) {
    const c = A.ctx; if (!c) return; const P = this.p, y = x.z, now = c.currentTime, L = this.lead[b.id] || this.lead[0], l = x.loop, lv = P.level(l, y.s / this.total), at = q => this.sec(l, Math.min(this.total, q)), t0 = at(y.s), pend = this.pend[b.id];
    for (const v of pend) if (v.t > now + .015) try { v.s.stop(); A.live.delete(v); } catch (q) {} pend.length = 0;
    if (y.tb) A.hit(y.tb, now, y.lb ? 1.1 : .9); else if (!y.ex) A.hit(e.j === 2 ? 'K1' : 'K2', now, .30); // the pad of the finger itself
    (y.notes || []).forEach((n, k) => {
      const w = now + at(y.s + n.o) - t0, sec = Math.max(.09, (y.d && !k ? at(y.s + y.d) : at(y.s + n.o + n.d)) - at(y.s + n.o));
      if (y.ex) { const D = G.INST[L.inst]; A.note(L.inst, n.m + L.oct, w, D.sus ? sec * .95 : null, .55); return; }
      const v = L.play(n.m, w, sec, { hold: !!y.d && !k, lv }); if (!v) return; if (k) pend.push(v); if (y.d && !k) { x.v = v; x.m = n.m; x.nx = w + (G.INST[L.inst].tr ? 1 / G.INST[L.inst].tr : 9); }
    });
    const g = y.g; if (!g || g.used) return; g.used = 1; const lag = clamp(e.e, -.07, .07) * .7, dur = (q, d) => Math.min(at(q + d) - at(q), 2.4); // a small stumble of the finger does not shake the drum
    for (const [ev, dt] of g.ev) { if (!(ev.lv & (1 << lv))) continue; const t = dt < .03 ? now : Math.max(now, now - lag + dt);
      if (ev.k === 'n') { const v = L.play(ev.m, t, dur(ev.s, ev.d), { lv }); if (v && dt > .03) pend.push(v); continue; }
      for (const v of A.fire(this.song, ev, t, dur, A, this.mute, .92)) { if (ev.k === 'c' || ev.k === 'b' || ev.k === 'v') this.held.push(v); if (dt > .03) pend.push(v); } }
    if (g.close) this.closing(now + g.close, at(this.total) - at(this.total - 4)); if (this.held.length > 24) this.held.splice(0, this.held.length - 24);
  }
  closing(t, beat) { const six = beat / 4, c = this.arr.chords[0], m = 36 + (c.root % 12), M = A.MIX; for (const [n, k, v] of [['D1', 0, 1], ['T1', 2, .8], ['D1', 4, 1], ['crash', 4, .34], ['sagO', 4, .4]]) A.hit(n, t + k * six, v * M.p * 1.2); for (const k of [0, 4]) A.note('bass', m > 43 ? m - 12 : m, t + k * six, k ? 1.3 : six * 1.5, M.b); for (const x of this.arr.voice(c, 55)) A.note('pad', x, t + 4 * six, 1.5, .8 * M.c * 1.3); }
  hold(x, b) { // keeps a long tile alive under the finger: plucked strings shiver, winds breathe again
    const L = this.lead[b.id] || this.lead[0], D = G.INST[L.inst], now = A.ctx.currentTime; if (!x.v || x.m == null) return;
    if (D.tr) { while (x.nx < now + .10) { if (x.nx > now - .02) A.note(L.inst, x.m + L.oct, x.nx, 1.3 / D.tr, (.42 + .2 * Math.random()) * (x.k = 1 - (x.k || 0) * .16)); x.nx += (1 / D.tr) * (.94 + .12 * Math.random()); } }
    else if (D.sus && now > x.v.end - .16) { const v = A.note(L.inst, x.m + L.oct, x.v.end - .07, null, .95); if (v) { x.v = v; L.voices.push(v); } else x.v = null; }
  }
  lift(x, b, full) { if (!A.ctx) return; const L = this.lead[b.id] || this.lead[0]; x.v = null; L.choke(A.ctx.currentTime + (full ? .03 : 0)); }
  idle(b) { // the finger is late: whatever still rings lets go
    const now = A.ctx ? A.ctx.currentTime : 0; if (b.id === 0 || !this.held.length) { for (const v of this.held) A.release(A, v, now, .16); this.held.length = 0; } for (const v of this.pend[b.id]) if (v.t > now) try { v.s.stop(); A.live.delete(v); } catch (q) {} this.pend[b.id].length = 0; const L = this.lead[b.id] || this.lead[0]; L.choke(now);
  }
  stop(fade) { const c = A.ctx; if (!c) return; const now = c.currentTime, f = fade == null ? .06 : fade; for (const v of [...A.live]) if (!v.fx) { if (v.t > now) try { v.s.stop(); } catch (e) {} else A.release(A, v, now, f); } this.held.length = 0; this.pend = [[], []]; }
  free() { this.stop(.1); }
};

/* ================= the same songs, playing by themselves: the finger only follows ================= */
G.Band = class extends G.Synth {
  constructor(p) { super(p); this.k0 = 0; this.on = false; this.S = 0; this.err = null; this.dt = 0; this.n = 0; this.go = null; this.ear = 0; this.L = .06; this.all = this.arr.ev.concat(this.arr.notes.map(n => ({ s: n.s, k: 'n', m: n.m, d: n.d, lv: 15 }))).sort((a, b) => a.s - b.s); }
  /* S: how far the song runs ahead of the tiles, so that the beat meets the finger where this player likes to tap */
  start(abs, wait) { A.wake(); const now = A.ctx.currentTime + .04 + (wait || 0), P = this.p; this.k0 = now - abs; this.L = Math.min(.26, A.lat()); this.on = true; this.shut = 0; this.pend = [[], []]; this.held = []; for (const L of this.lead) L.prev = null; const q = Math.max(0, abs + this.S); this.pt = A.ctx.currentTime; this.l = P.loopAt(q + 1e-4); const B = P.base[this.l]; this.i = this.all.findIndex(e => B + this.sec(this.l, e.s) >= q - .003); if (this.i < 0) this.i = this.all.length; this.tick(); }
  abs(stamp) { return A.now(stamp) - this.k0 - this.L - A.offset; }
  tick() {
    if (!this.on) return; const c = A.ctx, now = c.currentTime, P = this.p, dt = Math.min(.1, Math.max(0, now - this.pt)); this.pt = now; this.L += (Math.min(.26, A.lat()) - this.L) * .01;
    const d = G.Tune.prototype.pace.call(this) * dt; if (d) { this.S += d; if (this.err != null) this.err += d; }
    const hor = now + .25; for (let guard = 0; guard < 3000; guard++) {
      if (this.l >= P.maxLoop) return; while (P.gen <= this.l + 1) P.more(); const B = P.base[this.l], at = q => this.sec(this.l, Math.min(this.total, q));
      if (this.i >= this.all.length) { const t = this.k0 + B + this.len(this.l) - this.S; if (this.l + 1 >= P.maxLoop) { if (!this.shut && t <= hor) { this.shut = 1; this.closing(Math.max(now, t), at(this.total) - at(this.total - 4)); } return; } if (t > hor) return; this.l++; this.i = 0; continue; }
      const e = this.all[this.i], t = this.k0 + B + at(e.s) - this.S; if (t > hor) return; this.i++; if (t < now - .05) continue; // the phone was busy: what is past is past
      const lv = P.level(this.l, e.s / this.total), dur = (q, x) => at(q + x) - at(q); if (!(e.lv & (1 << lv))) continue; const w = Math.max(now, t); if (e.k === 'n') this.lead[0].play(e.m, w, dur(e.s, e.d), { lv }); else A.fire(this.song, e, w, dur, A, this.mute, .92);
    }
  }
  beat(q) { return super.beat(Math.max(0, q + this.S)); }
  hit(x, b, e) { if (!b.id) { const q = e.dt + this.S; this.n++; this.err = this.err == null || this.n < 3 ? q : this.err + (q - this.err) * .35; this.dt = this.n < 3 ? e.dt : this.dt + (e.dt - this.dt) * .35; } const now = A.ctx.currentTime, y = x.z; if (y.tb) A.hit(y.tb, now, y.lb ? 1.1 : .9); else if (!y.ex) A.hit(e.j === 2 ? 'K1' : 'K2', now, .2); } // in the drummer's mode the drum is still the player's own
  hold() {} lift() {} idle() {}
  stop(fade) { this.on = false; super.stop(fade); }
};
})(window.WN = window.WN || {});
