/* واحدة ونص: the stage itself. Boards, tiles, judging, twists, sparks. */
(function (G) {
'use strict';
const A = G.audio, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), $ = (t, c, p, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (p) p.appendChild(e); return e; };
const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const W1 = .075, W2 = .15, PTS = [10, 20, 30], COST = [10, 20, 40]; // W: how far a touch strays from the player's own beat, wherever on the screen he likes to tap
const LIVES = [3, 3, 2, 1]; // tiles that may get away before the round stops
const speed = l => G.LOOPSPEED[Math.min(l, 7)] * (l > 7 ? 1 + (l - 7) * .04 : 1);
const buzz = p => { if (G.store.d.set.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} };
G.buzz = buzz;

/* ================= one playing field: four lanes, its own score ================= */
class Board {
  constructor(g, o) { Object.assign(this, { g, rot: 0, name: '' }, o); this.tiles = []; this.head = 0; this.press = [0, 0, 0, 0]; this.pt = new Map(); this.score = 0; this.combo = 0; this.best = 0; this.cnt = [0, 0, 0]; this.lives = this.max = 3; this.out = false; this.fever = 0; this.fevT = 0; this.fevN = 0; this.coins = 0; this.holds = 0; this.hits = 0; this.errs = 0; this.lastHit = -9; this.lastTap = -9; this.off = null; this.quiet = 1; this.shake = 0; this.seg = [0, 0, 0]; }
  box(x, y, w, h) { this.x = x; this.y = y; this.w = w; this.h = h; this.lw = w / 4; this.th = Math.min(this.lw * 1.62, h * .235); this.hit = h * .72; this.path = this.hit + this.th * .55; }
  ty(p, now) { const g = this.g, d = p - now; return this.hit - d * this.path * (g.mod.matab ? 1 + .24 * Math.sin(g.abs * 1.9) : 1); } // local y of a point of the song
  hOf(x) { return clamp(Math.min(x.gp, x.gn) * this.path * .985, this.lw * .62, this.th); }
  lane(x, y) { // lane position, tiles may wander on their way
    if (x.l0 == null || x.st) return x.ln; const k = clamp((y / this.hit - .30) / .26, 0, 1); return lerp(x.l0, x.ln, ease(k));
  }
  fx(u, v) { return this.rot ? [this.x + this.w - u, this.y + this.h - v] : [this.x + u, this.y + (this.g.mod.alba ? this.h - v : v)]; } // local to screen
  local(px, py) { let u = px - this.x, v = py - this.y; if (this.rot) { u = this.w - u; v = this.h - v; } else if (this.g.mod.alba) v = this.h - v; return [u, v]; }
  slice(n, u, v, w, h, s0, s1, c, c1) { const L = this.g.gl; if (h <= 0) return; if (this.rot) { const m = L.map[n], X = this.x + this.w - u, Y = this.y + this.h - v; L.quad(X, Y, X - w, Y, X - w, Y - h, X, Y - h, m.x / L.aw, (m.y + s0 * m.h) / L.ah, (m.x + m.w) / L.aw, (m.y + s1 * m.h) / L.ah, c, c1); } else if (this.g.mod.alba) L.part(n, this.x + u, this.y + this.h - v - h, w, h, s1, s0, c1 === undefined ? c : c1, c); else L.part(n, this.x + u, this.y + v, w, h, s0, s1, c, c1); }
  spr(n, u, v, w, h, c, r) { const [X, Y] = this.fx(u, v); this.g.gl.spr(n, X, Y, w, h, c, (r || 0) + (this.rot ? Math.PI : 0)); }
  rect(u, v, w, h, c0, c1) { const L = this.g.gl; if (this.rot) L.rect(this.x + this.w - u - w, this.y + this.h - v - h, w, h, c1 === undefined ? c0 : c1, c0); else if (this.g.mod.alba) L.rect(this.x + u, this.y + this.h - v - h, w, h, c1 === undefined ? c0 : c1, c0); else L.rect(this.x + u, this.y + v, w, h, c0, c1); }
}

/* ================= the show ================= */
G.Play = class {
  constructor(cv, hud) { this.cv = cv; this.hudBox = hud; this.gl = new G.GL(cv); this.gl.map = {}; this.parts = []; this.state = 'off'; this.on = {}; this.pulse = 0; this.tm = 0; this.mix = 0; this.mixTo = 0; this.fevK = 0; this.mod = {}; this.boards = []; this.bind(); }

  /* ---------- getting ready ---------- */
  async load(cfg, prog) {
    const s = cfg.song; this.boards = []; this.b = null; this.cfg = cfg; this.mod = {}; for (const m of cfg.mods || []) this.mod[m] = 1; if (cfg.drum && !s.mine) this.mod.tabl = 1; if (s.mine) delete this.mod.tabl; this.drum = !!this.mod.tabl; this.duel = cfg.mode === 'duel'; this.inst = cfg.inst || s.lead || 'qanun'; this.world = G.WORLDS[s.w]; this.ac = G.rgb(this.world.ac).map(v => v / 255);
    const tap = cfg.tap || G.store.d.set.tap; let n = 0; const names = s.mine ? ['perc', 'fx', ...(G.INST[tap] ? [tap] : [])] : [...new Set([...A.need(s, this.inst), 'qanun'])], tot = names.length + 3 + (s.mine ? 2 : 0), up = k => prog && prog((n += k || 1) / tot);
    const [a, b] = s.flip ? ['n', 'd'] : ['d', 'n'], im = k => G.img('img/w/' + s.w + '_' + k + '.webp').catch(() => G.img('img/w/' + s.w + '_' + (k === 'd' ? 'n' : 'd') + '.webp')).catch(() => G.img('img/w/tent.webp'));
    if (s.mine) { await G.tracks.ready(s); up(2); } await A.loadAll(names, null).then(() => up(names.length));
    const [ia, ib] = await Promise.all([im(a).then(i => (up(), i)), im(b).then(i => (up(), i))]); this.imgs = [ia, ib]; await this.fit(true); up();
  }
  size() { const r = this.cv.parentNode.getBoundingClientRect(); return [Math.max(200, r.width), Math.max(300, r.height)]; }
  async fit(force) {
    const [W, H] = this.size(), d = Math.min(window.devicePixelRatio || 1, G.store.d.set.hq ? 2.5 : 1.5); this.W = W; this.H = H; this.gl.resize(W, H, d); const bw = Math.min(W, H * .64), lw = bw / 4;
    this.bw = bw; if (this.boards.length) this.place();
    if (!this.cfg) return; const key = [Math.round(lw * d), G.store.d.skin, this.mod.zahma ? 1 : 0].join(); if (key === this.akey && !force) return; if (key !== this.akey) { const extra = {}; if (this.mod.zahma) { const [m, t] = await Promise.all(['micro', 'tuk'].map(n => G.img('img/u/' + n + '.webp').catch(() => null))); if (m) extra.micro = [m, lw * d * 2.7]; if (t) extra.tuk = [t, lw * d * 2.0]; } const at = await G.atlas({ tw: lw * d * .95, skin: G.store.d.skin, words: ['ابدأ', 'دُم', 'تَك', 'كَ', 'سَك', 'رشّة', 'صاج'], extra }); this.gl.atlas(at.cv, at.map); this.akey = key; }
    if (this.imgs) { this.gl.bg(0, this.imgs[0]); this.gl.bg(1, this.imgs[1]); }
  }
  place() { const { W, H, bw } = this, x = (W - bw) / 2; if (this.duel) { this.boards[0].box(x, H / 2, bw, H / 2); this.boards[1].box(x, 0, bw, H / 2); } else this.boards[0].box(x, 0, bw, H); }
  appr(l) { return G.APPROACH[this.cfg.lv] / speed(l) / (this.mod.fast ? 1.14 : 1) * (this.duel ? .86 : 1); }
  begin() { // the first tile waits for the finger
    const c = this.cfg, s = c.song; this.rate = this.mod.fast ? 1.32 : 1; this.base = [0]; this.pb = [0]; this.gen = 0; this.mix = this.mixTo = 0; this.parts.length = 0; this.stars = 0; this.crowns = 0; this.loop = 0; this.revs = 0; this.pure = true; this.clean = true; this.over = false; this.endAt = 0; this.cars = []; this.carAt = 3; this.fl = 0; this.secs = 0; this.goalOk = false; this.fevK = 0; this.r = G.rnd(G.hash(s.id + Date.now()));
    this.maxLoop = c.practice || c.mode === 'battle' || c.mode === 'duel' || c.mode === 'daily' ? 1 : c.mode === 'stage' ? (c.goal.goal === 'crown' ? c.goal.n + 1 : 1) : 99;
    this.boards = [new Board(this, { id: 0 })]; if (this.duel) this.boards.push(new Board(this, { id: 1, rot: 1 })); this.b = this.boards[0]; this.vs = this.duel || c.mode === 'battle'; if (!this.vs) this.b.lives = this.b.max = c.practice ? 99 : this.mod.strict ? 1 : LIVES[c.lv]; this.place();
    if (this.src) this.src.free(); this.auto = G.store.d.set.play !== 'mine'; this.src = s.mine ? new G.Tune(this) : this.auto ? new G.Band(this) : new G.Synth(this); this.bot = c.bot ? this.mkBot(c.bot) : null;
    this.more(); this.abs = this.b.tiles[0].abs; this.floor = this.abs; this.np = this.P(this.abs); this.hud(); this.state = 'ready'; this.coach = c.coach; this.readyAt = performance.now();
  }
  level(l, f) { let v = l === 0 ? (f < .12 ? 0 : f < .34 ? 1 : f < .67 ? 2 : 3) : f < .05 ? 1 : 3; if (this.b && this.b.fevT > 0) v++; return Math.min(3, v); }
  P(abs) { const B = this.base; let i = this.gen; while (i > 0 && B[i] > abs) i--; return this.pb[i] + (abs - B[i]) / this.appr(i); } // distance of the song in screens
  more() { // tiles for the next loop
    const c = this.cfg, l = this.gen, B = this.base[l], len = this.src.len(l); this.base[l + 1] = B + len; this.pb[l + 1] = this.pb[l] + len / this.appr(l); this.gen = l + 1; const all = l >= this.maxLoop ? [] : this.src.tiles(l), r = G.rnd(G.hash(c.song.id + l + 'w'));
    for (const b of this.boards) { const add = all.map(z => ({ z, ln: z.ln, d: z.d, tb: z.tb, lb: z.lb, coin: z.coin && !this.vs, bomb: z.bomb, ex: z.ex, pair: !!z.pair, loop: l, abs: B + z.t, end: B + z.te, st: 0, l0: this.mod.move && r() < .5 && !z.d ? clamp(z.ln + (r() < .5 ? -1 : 1), 0, 3) : null }));
      for (const x of add) { x.p = this.P(x.abs); x.pe = x.d ? this.P(x.end) : x.p; } const prev = b.tiles.length ? b.tiles[b.tiles.length - 1] : null; let last = prev ? prev.p : -9; add.forEach((x, i) => { let j = i - 1; while (j >= 0 && add[j].p > x.p - 1e-6) j--; const a = j >= 0 ? add[j].p : last; j = i + 1; while (j < add.length && add[j].p < x.p + 1e-6) j++; x.gp = Math.max(.01, x.p - a); x.gn = j < add.length ? add[j].p - x.p : 9; }); b.tiles.push(...add); }
  }
  start(px) { // the first touch starts the song
    A.init(); A.wake(); const x = this.b.tiles[0]; this.state = 'play'; this.floor = x.abs; this.src.start(x.abs, 0); this.abs = x.abs; for (const b of this.boards) b.off = 0;
    const b = px ? px.b : this.b; for (const q of this.duel ? this.boards : [b]) for (const y of q.tiles) { if (y.abs > x.abs + .001) break; if (!y.bomb) this.score(q, y, 0, q === b && px ? px.id : null); } for (const q of this.boards) q.off = null; this.hudStart(); // the next touch shows where this player likes to tap
  }

  /* ---------- time ---------- */
  at(stamp) { const t = this.src.abs(stamp); while (this.gen <= this.loopAt(t) + 1) this.more(); return t; }
  loopAt(abs) { let i = 0; while (i + 1 < this.base.length && this.base[i + 1] <= abs + 1e-6) i++; return i; }
  qAt(abs) { const l = this.loopAt(abs); return [l, this.src.qAt(l, abs - this.base[l])]; }

  /* ---------- touches ---------- */
  bind() {
    const c = this.cv, pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height]; };
    c.addEventListener('pointerdown', e => { if (this.state === 'off') return; e.preventDefault(); const [x, y] = pos(e), b = this.duel ? this.boards[y >= this.H / 2 ? 0 : 1] : this.b; if (!b) return; const [u, v] = b.local(x, y); if (u < -b.lw * .8 || u > b.w + b.lw * .8) return; this.tap(b, clamp(u, 1, b.w - 1), v, e.pointerId, e.timeStamp); }, { passive: false });
    const up = e => { for (const b of this.boards) { const h = b.pt.get(e.pointerId); if (h) { b.pt.delete(e.pointerId); this.lift(b, h); } } }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    const K = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 }; window.addEventListener('keydown', e => { if (this.state === 'off' || e.repeat || K[e.code] == null) { if (e.code === 'Escape' && this.state === 'play') this.pause(); return; } e.preventDefault(); this.tap(this.b, (K[e.code] + .5) * this.b.lw, null, 'k' + e.code, e.timeStamp); }); window.addEventListener('keyup', e => { if (K[e.code] != null) up({ pointerId: 'k' + e.code }); });
    c.addEventListener('contextmenu', e => e.preventDefault()); c.addEventListener('touchstart', e => { if (this.state !== 'off') e.preventDefault(); }, { passive: false });
  }
  tap(b, u, v, id, stamp) { // u, v: where the finger landed on this board; v is null for a key
    const ln = clamp(Math.floor(u / b.lw), 0, 3); b.press[ln] = 1; if (this.state === 'ready') { if (performance.now() - this.readyAt > 180) this.start({ b, id }); return; }
    if ((this.state !== 'play' && this.state !== 'count') || b.out) return; const t = Math.max(this.floor, this.at(stamp)), [x, bomb] = this.pick(b, u, v, t);
    if (bomb) { bomb.st = 1; bomb.at = this.tm; this.wrong(b, 'bomb', bomb, ln); return; } if (x) { this.score(b, x, t - x.abs, id); return; } this.stray(b, ln, t);
  }
  /* which tile did the finger mean? Any tile that can be seen may be touched, anywhere on it or close to it.
     A thumb resting low on the screen also counts: then the lane decides. */
  pick(b, u, v, t) {
    const np = this.P(t), lw = b.lw, th = b.th; let best = null, cost = 9, first = null, bomb = null, low = null;
    for (let i = b.head; i < b.tiles.length; i++) {
      const x = b.tiles[i], y = b.ty(x.p, np), h = b.hOf(x) / 2; if (y + h < 0) break; if (x.st || x.dead) continue; const l = b.lane(x, y) * lw, dx = Math.max(0, l - u, u - l - lw) / lw, top = x.d ? Math.min(y - h, b.ty(x.pe, np)) : y - h, dy = v == null ? 0 : Math.max(0, top - v, v - y - h) / th;
      if (x.bomb) { if (dx === 0 && (v == null ? Math.abs(x.abs - t) < .16 : dy === 0) && !bomb) bomb = x; continue; } if (!first) first = x;
      if (dx <= .42 && dy <= 1.2) { const c = dx * 1.7 + dy + Math.min(1, (x.abs - first.abs) * .7); if (c < cost) { cost = c; best = x; } }
      if (!low && dx === 0 && (x.abs <= first.abs + .08 || x.abs - t < .5)) low = x;
    }
    const x = best || low; return x ? (bomb && cost > .05 ? [null, bomb] : [x, null]) : [null, bomb];
  }
  stray(b, ln, t) { // a touch on empty cloth: a dull knock, and on the easy levels nothing else
    if (this.state !== 'play' || t - b.lastHit < .16) return; A.hit('K2', A.ctx.currentTime, .18, true); const w = this.cfg.practice ? 0 : this.cfg.lv; if (w < 2) return; if (w === 2) { if (b.combo > 4) b.combo = Math.floor(b.combo / 2); return; }
    let near = null; for (let i = b.head; i < b.tiles.length; i++) { const x = b.tiles[i]; if (x.abs - t > .20) break; if (!x.st && !x.bomb && !x.dead) { near = x; break; } } if (near) this.wrong(b, 'blank', near, ln); // the hardest level is as strict as the classic game
  }
  lift(b, x) { if (x.st !== 2) return; if (this.state !== 'play') { x.st = 3; return; } const t = this.at(), L = x.endT - x.t0; if (x.endT - t < Math.max(.22, L * .3)) this.doneHold(b, x); else { x.st = 3; x.half = 1; x.at = this.tm; x.pc = this.P(t) + (b.hit - x.hy) / b.path; this.src.lift(x, b, false); } }
  score(b, x, dt, id) { // dt: how long after its moment the tile was touched. What counts is a steady hand, not a place on the screen
    const own = b.off == null ? dt : b.off, e = dt - own, a = Math.abs(e), j = a <= W1 ? 2 : a <= W2 ? 1 : 0; b.off = own + clamp(e, -.3, .3) * .3; if (this.mod.strict && !j && b.hits > 3) { this.wrong(b, 'weak', x, x.ln); return; }
    x.st = x.d ? 2 : 1; x.at = this.tm; x.j = j; b.lastHit = this.at(); b.quiet = 0; b.hits++; b.combo++; b.best = Math.max(b.best, b.combo); b.cnt[j]++; if (j < 2 && this.loop === 0) b.notPure = 1;
    const y = clamp(b.ty(x.p, this.P(x.abs + dt)), b.th * .5, b.h * .96); x.hy = y; this.src.hit(x, b, { e, j, dt });
    b.score += (PTS[j] + Math.min(20, Math.floor(b.combo / 25) * 2)) * (b.fevT > 0 ? 2 : 1);
    if (x.d) { x.t0 = x.abs + dt; x.endT = x.end + clamp(dt, -2, .3); x.pid = id; if (id != null) b.pt.set(id, x); else x.auto = 1; }
    if (x.coin) { b.coins++; A.fx('coin', .55); this.toCoin(b, x); }
    if (b.fevT <= 0) { b.fever = Math.min(1, b.fever + [0, .011, .023][j]); if (b.fever >= 1) this.saltana(b); }
    this.burst(b, x, j); this.judge(b, j); const w = G.TXT.combo[b.combo]; if (w) { this.banner(w, 'combo', b); if (b.combo >= 50) A.fx(b.combo % 100 === 0 ? 'zagh1' : 'crown', .4); }
    if (j === 2) buzz(8); if (this.cfg.mode === 'stage') this.checkGoal();
  }
  doneHold(b, x) { x.st = 3; x.at = this.tm; b.holds++; b.score += 20 * (b.fevT > 0 ? 2 : 1); if (x.pid != null) b.pt.delete(x.pid); this.src.lift(x, b, true); this.burst(b, x, 2, true); }
  saltana(b) { b.fevT = 9; b.fever = 1; b.fevN++; A.fx('zagh', .55); buzz([20, 40, 20]); this.banner('سلطنة!', 'fever', b); this.shower(b, 46); }
  wrong(b, kind, x, ln) { // a tile that got away, or a chilli
    if (this.over || b.out) return; b.combo = 0; b.fever *= .5; b.errs++; this.clean = false; b.notPure = 1; b.shake = 1; buzz(60); const T = G.TXT, say = G.pick(kind === 'miss' ? T.missed : kind === 'blank' ? T.blank : kind === 'bomb' ? T.bomb : T.weak);
    if (this.cfg.practice || --b.lives > 0) { if (kind !== 'blank') { x.dead = 1; x.st = 4; x.at = this.tm; } A.fx('off', this.cfg.practice ? .14 : .26); this.banner(say, 'bad', b); this.hudLives(b); return; }
    this.hudLives(b); if (this.vs) { x.dead = 1; if (kind !== 'blank') { x.st = 4; x.at = this.tm; } A.fx('off', .7); b.out = true; for (const y of b.pt.values()) y.st = 3; b.pt.clear(); if (this.duel) { this.banner('خلّصت الفرص!', 'bad', b); if (this.boards.every(q => q.out)) this.finish(.9); } else this.finish(.6); return; }
    this.state = 'fail'; this.src.stop(.14); A.fx('fail', .9); x.dead = 1; if (kind !== 'miss') x.back = 1; x.st = kind === 'bomb' ? 4 : 0; this.failX = { x, kind, ln, from: this.abs, t: this.tm, to: kind === 'miss' ? x.abs : this.abs, say }; for (const q of this.boards) { for (const y of q.pt.values()) if (y.st === 2) y.st = 3; q.pt.clear(); }
    this.banner(say, 'bad', b);
  }

  /* ---------- pause, revive, finish ---------- */
  pause() { if (this.state !== 'play' && this.state !== 'count') return; this.state = 'pause'; this.src.stop(.05); this.absP = this.abs; for (const b of this.boards) { for (const y of b.pt.values()) if (y.st === 2) y.st = 3; b.pt.clear(); } this.on.pause && this.on.pause(); }
  resume() { this.goFrom(this.absP); }
  revive() { const x = this.failX.x, a = this.failX.kind === 'miss' ? x.abs : Math.min(x.abs, this.failX.from); this.revs++; x.dead = 0; if (this.failX.kind === 'bomb') x.st = 4; for (const b of this.boards) { b.lives = Math.max(b.lives, Math.min(b.max, this.cfg.lv < 2 ? 2 : 1)); this.hudLives(b); } this.goFrom(a); }
  goFrom(a) { // three knocks, then the tiles roll again from just before a
    const bt = clamp(this.cfg.song.mine ? 60 / this.cfg.song.bpm : 60 / (this.cfg.song.bpm || 100), .36, .62), from = a - .7, lead = bt * 3 + .1;
    for (const b of this.boards) { b.head = Math.max(0, b.head - 30); for (let k = b.head; k < b.tiles.length; k++) { const x = b.tiles[k]; if (x.abs > a + 4) break; if (x.abs < a - .001 && x.st !== 4) { if (!x.st || x.st === 2) x.gone = 1; x.st = 3; } } b.lastHit = -9; b.off = null; b.quiet = 1; }
    A.wake(); const now = A.ctx.currentTime + .08; ['K1', 'K1', 'T1'].forEach((n, k) => A.hit(n, now + k * bt, .9, true)); this.floor = -9; this.src.start(from, lead); this.state = 'count'; this.cnt = { t: performance.now() / 1000 + .08, bt }; this.abs = this.at(); this.np = this.P(this.abs);
  }
  quit() { if (this.src) this.src.stop(.08); this.state = 'off'; this.over = true; }
  finish(wait) { if (this.over) return; this.over = true; this.state = 'end'; this.endAt = this.tm + (wait || 2.1); this.endV = 1; for (const b of this.boards) { for (const y of b.pt.values()) if (y.st === 2) this.doneHold(b, y); b.pt.clear(); } const s = this.src; setTimeout(() => s.stop(wait && wait < 1 ? .3 : .8), wait && wait < 1 ? 0 : 1500); }
  result() {
    const b = this.b, c = this.cfg, o = { song: c.song, lv: c.lv, mode: c.mode, drum: this.drum, mods: c.mods || [], practice: !!c.practice, stage: c.stage, goal: c.goal, inst: this.inst, score: b.score, stars: this.stars, crowns: this.crowns, loop: this.loop, combo: b.best, great: b.cnt[2], good: b.cnt[1], ok: b.cnt[0], hits: b.hits, errs: b.errs, coins: b.coins, holds: b.holds, fever: b.fevN, sec: this.secs, pure: !b.notPure && this.stars >= 3 && !this.revs && !b.errs, clean: this.clean, revs: this.revs, goalOk: this.goalOk };
    if (this.bot) { o.bot = { id: c.bot, score: this.bot.score, out: this.bot.out }; o.won = this.bot.out ? b.lives > 0 : b.lives > 0 && b.score > this.bot.score; o.draw = !this.bot.out && b.lives > 0 && b.score === this.bot.score; } if (this.duel) o.two = this.boards.map(q => ({ score: q.score, combo: q.best, great: q.cnt[2], out: q.out, lives: q.lives }));
    return o;
  }
  checkGoal() { const g = this.cfg.goal, b = this.b; if (!g || this.goalOk) return; const v = { stars: this.stars, combo: b.best, great: b.cnt[2], crown: this.crowns, clean: this.clean && !this.revs && this.stars >= 1 ? 1 : 0 }[g.goal]; if (v >= g.n) { this.goalOk = true; if (this.h.goal) this.h.goal.classList.add('ok'); if (!this.cfg.bot) { A.fx('crown', .7); this.banner('الهدف اتحقق!', 'star', b); } } else if (this.h.goalN && (g.goal === 'combo' || g.goal === 'great')) this.h.goalN.textContent = G.ar((g.goal === 'combo' ? b.combo : v) + '/' + g.n); }

  /* ---------- rival ---------- */
  mkBot(id) { const B = G.BOTS[id], r = G.rnd(G.hash(id + Date.now())), n = this.cfg.lv; return { id, B, r, i: 0, score: 0, combo: 0, fever: 0, fevT: 0, out: false, ko: r() < B.err * 5 ? .55 + r() * .4 : 9, slip: r() < .7 ? .15 + r() * .7 : 9, sk: clamp(B.sk + (r() - .5) * .10 - (3 - n) * .01, .3, .95) }; }
  botRun(dt) {
    const o = this.bot, T = this.b.tiles, k = this.abs / this.base[1]; if (!o || o.out) return; if (o.fevT > 0) o.fevT -= dt; if (k > o.ko) { o.out = true; A.fx('off', .5); this.banner(G.BAND.find(b => b.id === o.id).nm + ' غلط تلات مرات!', 'star', this.b); this.finish(1.2); return; }
    if (k > o.slip) { o.slip = 9; o.combo = 0; this.botSay(G.pick(['آه! فلتت مني.', 'الشمس في عيني.', 'مين زقّني؟'])); }
    while (o.i < T.length && T[o.i].abs < this.abs - .02) { const x = T[o.i++]; if (x.bomb) continue; const q = o.r(), j = q < o.sk ? 2 : q < o.sk + (1 - o.sk) * .62 ? 1 : 0; o.combo++; o.score += (PTS[j] + Math.min(20, Math.floor(o.combo / 25) * 2)) * (o.fevT > 0 ? 2 : 1); if (x.d) o.score += o.r() < o.sk ? 20 + Math.round((x.end - x.abs) / .15) * 5 : 10; if (o.fevT <= 0) { o.fever += [0, .011, .023][j]; if (o.fever >= 1) { o.fever = 0; o.fevT = 9; this.botSay(G.pick(o.B.l)); } } }
  }

  /* ---------- sparks ---------- */
  add(o) { if (this.parts.length > 260) this.parts.shift(); this.parts.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0, a: 1, c: [255, 255, 255], add: 0, s1: null }, o)); }
  burst(b, x, j, tail) {
    const y = x.hy == null ? b.hit : x.hy, [X, Y] = b.fx((x.ln + .5) * b.lw, y), R = Math.random, w = b.lw, ac = this.ac.map(v => v * 255), hot = b.fevT > 0, n = still() ? 2 : [3, 7, 13][j] + (hot ? 4 : 0);
    this.add({ n: 'glow', x: X, y: Y, w: w * (1.5 + j * .5), life: .26, c: hot ? [255, 210, 120] : ac, a: .5 + .2 * j, add: 1, s1: 1.5 }); this.add({ n: 'ring', x: X, y: Y, w: w * .5, life: .34 + j * .04, c: j === 2 ? [255, 226, 150] : [255, 246, 226], a: .95, s1: 3 + j * .5, vr: 1.5, r: R() * 6 }); if (j === 2) this.add({ n: 'sparkle', x: X, y: Y, w: w * 1.5, life: .22, c: [255, 244, 210], a: .9, add: 1, s1: .3, r: R() });
    const cols = [[255, 196, 60], [214, 34, 44], [26, 164, 160], [255, 243, 214]]; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.6, v = (150 + R() * 330) * (b.h > 500 ? 1 : .7), q = i % 3 ? 'thread' : 'sequin', c = cols[Math.floor(R() * 4)], s = b.rot ? -1 : 1; this.add({ n: q, x: X + (R() - .5) * w * .5, y: Y, w: q === 'thread' ? w * (.16 + R() * .14) : w * (.07 + R() * .07), k: q === 'thread' ? .28 : 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * s, g: 900 * s, r: R() * 6, vr: (R() - .5) * 14, life: .45 + R() * .35, c }); }
  }
  shower(b, n) { if (still()) return; const R = Math.random, cols = [[255, 196, 60], [224, 40, 52], [30, 170, 165], [255, 243, 214], [240, 110, 160]]; for (let i = 0; i < n; i++) this.add({ n: 'conf', x: b.x + R() * b.w, y: b.y - R() * b.h * .35, w: 6 + R() * 7, k: 1.35, vx: (R() - .5) * 70, vy: 170 + R() * 200, g: 40, r: R() * 6, vr: (R() - .5) * 9, life: 2.4 + R() * 1.4, c: cols[Math.floor(R() * 5)] }); }
  toCoin(b, x) { const [X, Y] = b.fx((x.ln + .5) * b.lw, x.hy == null ? b.hit : x.hy), e = $('i', 'flyCoin', this.hudBox); e.animate([{ transform: `translate(${X}px,${Y}px) scale(1)`, opacity: 1 }, { transform: `translate(${this.W - 40}px,${54}px) scale(.45)`, opacity: .9 }], { duration: 620, easing: 'cubic-bezier(.5,-.2,.7,1)' }).onfinish = () => { e.remove(); this.hudCoins(); }; }
  air(dt) { // what floats around the place
    const k = this.world && this.world.fx; if (!k || still() || !this.cfg) return; this.airT = (this.airT || 0) - dt; if (this.airT > 0) return; const R = Math.random, W = this.W, H = this.H, T = { dust: ['glow', .22, 7, [255, 226, 170], -12, 1], petal: ['petal', .55, 13, [255, 250, 240], 42, 0], confetti: ['conf', .3, 8, [[255, 196, 60], [224, 40, 52], [30, 170, 165], [240, 110, 160]][Math.floor(R() * 4)], 60, 0], spark: ['glow', .25, 6, [255, 200, 110], -22, 1], smoke: ['puff', 1.3, 120, [230, 220, 205], -20, 0], feather: ['feather', 1.4, 24, [255, 255, 255], 30, 0], star: ['sparkle', .35, 12, [255, 246, 214], 0, 1], sand: ['glow', .16, 6, [255, 206, 130], 4, 1], neon: ['glow', .2, 9, [[255, 70, 190], [60, 220, 255], [190, 255, 70]][Math.floor(R() * 3)], -30, 1] }[k];
    this.airT = T[1]; this.add({ n: T[0], x: R() * W, y: T[4] > 0 ? -10 + R() * H * .3 : H * (.1 + R() * .5), w: T[2] * (.7 + R() * .7), k: T[0] === 'feather' ? .43 : T[0] === 'conf' ? 1.35 : 1, vx: (R() - .5) * 26 + (k === 'sand' ? 70 : 0), vy: T[4], sw: 18, r: R() * 6, vr: T[0] === 'glow' || k === 'smoke' ? 0 : (R() - .5) * 1.6, life: 4 + R() * 3, c: T[3], a: k === 'smoke' ? .22 : .75, add: T[5], fade: 1, air: 1 });
  }
  runParts(dt) { const L = this.gl, P = this.parts; let k = 0; for (let i = 0; i < P.length; i++) { const p = P[i]; p.t += dt; if (p.t >= p.life) continue; P[k++] = p; p.vy += p.g * dt; p.x += (p.vx + (p.sw ? Math.sin(p.t * 1.7 + p.r) * p.sw : 0)) * dt; p.y += p.vy * dt; p.r += p.vr * dt; const q = p.t / p.life, w = p.w * (p.s1 == null ? 1 : lerp(1, p.s1, 1 - (1 - q) * (1 - q))), a = p.a * (p.fade ? Math.min(1, q * 5, (1 - q) * 3) : 1 - q * q); L.spr(p.n, p.x, p.y, w, w * (p.k || 1), L.col(p.c[0], p.c[1], p.c[2], a, p.add), p.r); } P.length = k; }

  /* ---------- a frame ---------- */
  frame(ts) {
    const dt = clamp((ts - (this.ts || ts)) / 1000, 0, .05); this.ts = ts; this.tm += dt; if (this.state === 'off' || !this.src) return; const L = this.gl; if (L.lost) return;
    const st = this.state; if (st === 'play' || st === 'count' || st === 'end') { this.src.tick(); let a = this.at(); if (st === 'play') a = Math.max(a, this.floor); this.abs = a; }
    if (st === 'count' && performance.now() / 1000 > this.cnt.t + this.cnt.bt * 3) { this.state = 'play'; this.floor = -9; }
    if (st === 'fail') { const f = this.failX, k = clamp((this.tm - f.t - .12) / .5, 0, 1); this.abs = lerp(f.from, f.to, ease(k)); if (this.tm - f.t > 1.25 && !f.done) { f.done = 1; this.on.fail && this.on.fail({ cost: COST[this.revs], n: this.revs, say: f.say, kind: f.kind }); } }
    this.np = this.P(this.abs); this.loop = Math.min(this.loopAt(this.abs), Math.max(0, this.maxLoop)); if (st === 'play') { this.secs += dt; this.run(dt); if (this.bot) this.botRun(dt); }
    if (st === 'end' && this.tm > this.endAt && this.endV) { this.endV = 0; this.on.end && this.on.end(this.result()); }
    const live = st === 'play' || st === 'count' || st === 'end'; this.pulse = live ? Math.exp(-this.src.beat(this.abs) * 3) : .25 + .2 * Math.sin(this.tm * 3); this.draw(dt); this.hudRun(dt);
  }
  run(dt) { // stars, misses, long tiles. On the easy levels one finger is enough for a pair
    const B1 = this.base[1], c = this.cfg; this.mix += clamp(this.mixTo - this.mix, -dt * .34, dt * .34);
    if (this.stars < 3 && this.abs >= B1 * (this.stars + 1) / 3 - .02) { this.stars++; this.mixTo = [0, .4, .72, 1][this.stars]; this.award('star', this.stars - 1); if (!this.vs && !c.practice && this.b.lives < this.b.max) { this.b.lives++; this.hudLives(this.b); } this.checkGoal(); if (this.stars === 3) this.loopTop(0); }
    while (this.stars >= 3 && this.loop >= 1 && this.abs >= this.base[this.loop] && this.loop > (this.seenLoop || 0)) { this.seenLoop = this.loop; if (this.loop > 1) { if (this.crowns < 3) { this.crowns++; this.award('crown', this.crowns - 1); } this.mixTo = this.loop % 2 ? 1 : 0; this.checkGoal(); this.loopTop(this.loop - 1); } }
    if (this.gen <= this.loop + 1 && this.base[this.gen] - this.abs < 6) this.more();
    for (const b of this.boards) {
      if (b.fevT > 0) { b.fevT -= dt; b.fever = clamp(b.fevT / 9, 0, 1); if (b.fevT <= 0) b.fever = 0; } let due = null;
      for (let i = b.head; i < b.tiles.length; i++) { const x = b.tiles[i], y = b.ty(x.p, this.np); if (y < -b.th * 2) break;
        if (x.st === 2) { this.holdTick(b, x, dt); this.src.hold(x, b); if (this.abs >= x.endT - .02) this.doneHold(b, x); } else if (!x.st && !b.out) { if (x.bomb) { if (y > b.h + b.th) x.st = 3; } else if (y - b.hOf(x) / 2 > b.h) { if (x.ex && c.lv < 2 && b.lastHit > x.abs - .9) { x.st = 4; x.at = this.tm; x.dead = 1; continue; } this.wrong(b, 'miss', x, x.ln); if (this.state !== 'play') return; } else if (!due && !x.dead) due = x; }
        if (i === b.head && (x.st === 1 || x.st >= 3 || b.out) && b.ty(x.pe, this.np) > b.h + 8) b.head++;
      }
      if (due && !b.quiet && this.abs > due.abs + Math.max(-.2, b.off || 0) + .28 && ![...b.pt.values()].some(x => x.st === 2)) { b.quiet = 1; this.src.idle(b); } // no finger, no music
    }
    if (this.loop >= this.maxLoop) this.finish(); if (this.mod.zahma) this.traffic(dt); if (this.mod.khamsin && (this.windT = (this.windT || 0) - dt) < 0) { this.windT = 5.5; A.fx('wind', .4); }
  }
  holdTick(b, x, dt) { x.acc = (x.acc || 0) + dt; while (x.acc > .15) { x.acc -= .15; b.score += 5 * (b.fevT > 0 ? 2 : 1); } if (still()) return; x.sp = (x.sp || 0) - dt; if (x.sp < 0) { x.sp = .055; const [X, Y] = b.fx((x.ln + .5) * b.lw, x.hy == null ? b.hit : x.hy), R = Math.random, s = b.rot ? -1 : 1; this.add({ n: R() < .5 ? 'thread' : 'sequin', x: X + (R() - .5) * b.lw * .6, y: Y, w: b.lw * (.06 + R() * .12), k: 1, vx: (R() - .5) * 240, vy: -(120 + R() * 240) * s, g: 700 * s, r: R() * 6, vr: 8, life: .5, c: [255, 190 + R() * 50, 60 + R() * 120] }); } }
  award(k, i) { const T = G.TXT, b = this.b; A.fx(k === 'star' ? 'star' : 'crown', .95); A.fx('applause', k === 'star' ? .5 : .75, .1); if (k === 'crown' || i === 2) { A.fx('zagh', .7, .25); this.shower(b, 60); } buzz([15, 30, 15]); for (const q of this.duel ? this.boards : [b]) this.banner(k === 'star' ? T.star[i] : T.crown[i], k, q, i); this.hudStars(); }
  loopTop(l) { if (this.maxLoop <= l + 1) return; const m = G.TXT.loop[Math.min(l, 3)]; setTimeout(() => { if (this.state === 'play') this.banner(l >= 3 ? 'الدور ' + G.ar(l + 2) + '.. ' + m : m, 'loop', this.b); }, 1500); }
  traffic(dt) { this.carAt -= dt; if (this.carAt < 0) { this.carAt = 5.5 + this.r() * 4; const m = this.r() < .6 ? 'micro' : 'tuk'; if (this.gl.has(m)) { const d = this.r() < .5 ? 1 : -1, w = this.b.lw * (m === 'micro' ? 2.7 : 2.0); this.cars.push({ m, d, w, h: w * this.gl.map[m].h / this.gl.map[m].w, x: d > 0 ? -w : this.W + w, y: this.b.y + this.b.h * (.24 + this.r() * .26), v: this.W * (.46 + this.r() * .2) }); A.fx('horn', .6); } } }

  /* ---------- drawing ---------- */
  tile(b, spr, u, v, w, h, a, plain) { // stretchable patch, v = top
    const L = this.gl, S = G.slice(this.skinId), F = w * 1.5, c = L.col(255, 255, 255, a), bb = S.b * F, o0 = S.o[0], o1 = S.o[1], or = (o1 - o0) * F; let rest = h - 2 * bb - or, k = 1; if (plain) { const e = Math.min(bb, h * .3); b.slice(spr, u, v, w, e, 0, S.b, c); b.slice(spr, u, v + e, w, h - 2 * e, S.p[0], S.p[1], c); b.slice(spr, u, v + h - e, w, e, 1 - S.b, 1, c); return; }
    if (rest < 0) { k = h / (h - rest); rest = 0; } const B = bb * k, O = or * k; let y = v; b.slice(spr, u, y, w, B, 0, S.b, c); y += B; if (rest) { b.slice(spr, u, y, w, rest / 2, S.b, o0, c); y += rest / 2; } b.slice(spr, u, y, w, O, o0, o1, c); y += O; if (rest) { b.slice(spr, u, y, w, rest / 2, o1, 1 - S.b, c); y += rest / 2; } b.slice(spr, u, y, w, B, 1 - S.b, 1, c);
  }
  strip(b, spr, u, v0, v1, w, a) { // plain cloth of any length
    const S = G.slice(this.skinId), L = this.gl, c = L.col(255, 255, 255, a), seg = (S.p[1] - S.p[0]) * w * 1.5; let y = v1, f = 0; while (y > v0 + .5) { const h = Math.min(seg, y - v0), k = h / seg; if (f) b.slice(spr, u, y - h, w, h, S.p[1], S.p[1] - (S.p[1] - S.p[0]) * -0 - (S.p[1] - S.p[0]) * k, c); else b.slice(spr, u, y - h, w, h, S.p[1] - (S.p[1] - S.p[0]) * k, S.p[1], c); y -= h; f ^= 1; }
  }
  drawTile(b, x, y) {
    const L = this.gl, lw = b.lw, m = lw * .028, w = lw - m * 2, h = b.hOf(x), u = b.lane(x, y) * lw + m, cx = u + w / 2, age = this.tm - (x.at || 0); let a = 1;
    if (this.mod.sarab && !x.st && !x.dead) a = 1 - ease(clamp((y / b.hit - .42) / .24, 0, 1)) * .97; if (b.out) a *= .25;
    if (x.d) return this.drawLong(b, x, y, h, u, w, cx, a, age);
    if (x.st === 1) { if (x.bomb || x.gone) return; const k = age / .24; if (k >= 1) return; const g = 1 + k * .16, ww = w * g, hh = h * g, yy = Math.min(y, b.h * .97); b.slice('lit', cx - ww / 2, yy - hh / 2, ww, hh, 0, 1, L.col(255, 255, 255, (1 - k) * .95)); return; }
    if (x.st === 3) return; const dead = x.dead && (x.st === 4 || Math.sin((this.tm - (this.failX ? this.failX.t : 0)) * 16) > -.1), v = y - h / 2;
    if (x.st === 4) { a *= clamp(1 - age / .8, 0, 1); } b.slice('shade', u, v + h - 2, w, lw * .16, 0, 1, L.col(255, 255, 255, .5 * a));
    const go = this.state === 'ready' && x.abs === b.tiles[0].abs, ic = x.bomb || x.coin || x.tb || go; this.tile(b, dead ? 'dead' : x.bomb ? 'hot' : 'tile', u, v, w, h, a, !!ic && !dead);
    if (ic && !dead && !go) { const s = Math.min(w * .7, h * .72), c = L.col(255, 255, 255, a); if (x.bomb) b.spr('chili', cx, y, s, s, c, Math.sin(this.tm * 5 + x.p * 9) * .12); else if (x.coin) { b.spr('glow', cx, y, s * 2, s * 2, L.col(255, 190, 60, .35 * a, 1)); b.spr('coin', cx, y, s * (.55 + .45 * Math.abs(Math.cos(this.tm * 2.4 + x.p * 7))), s, c); } else { const z = s * (1 + this.pulse * .05); b.spr(x.tb === 'sagO' ? 'sagat' : 'drum', cx, y, z, z, c); if (x.lb) { const W = L.map['w:' + x.lb]; if (W) { const q = w * .92; b.spr('w:' + x.lb, cx, y, q, q * W.h / W.w, c); } } } }
  }
  drawLong(b, x, y, h, u, w, cx, a, age) {
    const L = this.gl, S = G.slice(this.skinId), F = w * 1.5, bb = S.b * F, or = Math.min((S.o[1] - S.o[0]) * F, h * .72), ye = b.ty(x.pe, this.np), hold = x.st === 2, dead = x.dead && (x.st === 4 || Math.sin((this.tm - (this.failX ? this.failX.t : 0)) * 16) > -.1); if (x.gone) return;
    const hy = x.hy == null ? b.hit : x.hy; if (x.st === 3 && !x.half) { const k = age / .22; if (k < 1) b.slice('lit', u, hy - h / 2, w, h, 0, 1, L.col(255, 255, 255, 1 - k)); return; } if (x.half) a *= .32; if (x.st === 4) a *= clamp(1 - age / .8, 0, 1);
    const v0 = Math.min(ye, y - h / 2 - bb), sp = dead ? 'dead' : hold ? 'lit' : 'tile', head = hold ? hy : x.half ? b.ty(x.pc, this.np) : y, v1 = hold ? Math.max(v0 + bb * 2, hy) : x.half ? Math.max(v0 + bb * 2, head) : head + h / 2, c = L.col(255, 255, 255, a);
    if (!hold) b.slice('shade', u, v1 - 2, w, b.lw * .16, 0, 1, L.col(255, 255, 255, .5 * a)); b.slice(sp, u, v0, w, bb, 0, S.b, c); this.strip(b, sp, u, v0 + bb, v1 - (hold ? 0 : bb), w, a); if (!hold) b.slice(sp, u, v1 - bb, w, bb, 1 - S.b, 1, c);
    const top = v0 + bb + w * .30, bot = hold ? hy : head - or / 2, st = b.lw * .24, sc = hold ? L.col(190, 30, 34, a) : L.col(255, 196, 70, a); for (let v = bot - st * .7; v > top + w * .18; v -= st) b.spr('stitch', cx, v, st * .66, st * .2, sc, Math.PI / 2); if (bot - top > w * .1) b.spr('star', cx, top, w * .4, w * .39, c);
    if (hold) { const p = 1 + .08 * Math.sin(this.tm * 26), q = L.col(255, 206, 110, .75, 1); b.spr('glow', cx, hy, w * 2.1 * p, w * 2.1 * p, q); b.spr('ring', cx, hy, w * .95 * p, w * .95 * p, L.col(255, 246, 220, .95), this.tm * 3); b.slice(sp, cx - or / 2 * 1.02, hy - or / 2, or * 1.02, or, S.o[0], S.o[1], L.col(255, 255, 255, 0)); b.spr('sequin', cx, hy, w * .34, w * .34, L.col(255, 214, 110, 1), this.tm * 5); }
    else b.slice(sp, u, head - or / 2, w, or, S.o[0], S.o[1], c);
  }
  field(b, dt) {
    const L = this.gl, lw = b.lw, ac = this.ac, hx = b.fevT > 0 ? [255, 200, 90] : ac.map(v => v * 255), d = this.duel ? .34 : .17; b.rect(0, 0, b.w, b.h, L.col(10, 4, 8, d * .35), L.col(10, 4, 8, d)); if (b.out) b.rect(0, 0, b.w, b.h, L.col(6, 2, 4, .6));
    for (let i = 0; i < 4; i++) { b.press[i] = Math.max(0, b.press[i] - dt * 5.5); if (b.press[i] > 0) { const p = b.press[i]; b.slice('beam', i * lw, b.h * .34, lw, b.h * .66, 0, 1, L.col(hx[0], hx[1], hx[2], p * .40, 1)); } }
    const n = Math.ceil(b.h / 26), lc = L.col(255, 240, 214, .30); for (let i = 1; i < 4; i++) for (let k = 0; k < n; k++) b.spr('stitch', i * lw, (k + .5) * 26, 13, 3.2, lc, Math.PI / 2);
    const p = this.pulse, g = b.th * 1.15, on = L.col(255, 190, 84, .10 + .13 * p, 1), no = L.col(255, 190, 84, 0, 1); b.rect(0, b.hit - g, b.w, g, no, on); b.rect(0, b.hit, b.w, g, on, no);
  }
  veil(b) { // darkness, sand
    const L = this.gl, m = this.mod; if (m.dark) { const f = Math.sin(this.tm * 1.13) + Math.sin(this.tm * 2.71) > 1.55 ? .35 : 1, k = this.state === 'ready' ? .55 : 1, a = .965 * f * k, z = b.hit - b.h * .30, c = L.col(3, 2, 8, a), n = L.col(3, 2, 8, 0); b.rect(0, 0, b.w, z, c); b.rect(0, z, b.w, b.h * .15, c, n); b.rect(0, b.hit + b.h * .10, b.w, b.h * .20, n, L.col(3, 2, 8, a * .8)); const X = b.w * (.5 + .22 * Math.sin(this.tm * .9)); b.spr('glow', X, b.hit - b.h * .05, b.w * 1.5, b.h * .42, L.col(255, 238, 190, .26, 1)); }
    if (m.khamsin) { const t = this.tm, w = .55 + .45 * Math.sin(t * .8) * Math.sin(t * .37 + 1); b.rect(0, 0, b.w, b.h * .74, L.col(214, 150, 72, .50 * w + .12), L.col(214, 150, 72, .10 * w)); for (let i = 0; i < 9; i++) { const v = 60 + i * 17, X = ((t * v + i * 173) % (b.w + 360)) - 180, Y = b.h * (.05 + .075 * i) + Math.sin(t * .9 + i * 2) * 26, s = 210 + i * 16; b.spr('puff', X, Y, s * 1.5, s, L.col(232, 176, 100, .85 * w + .15)); } if (!still()) for (let i = 0; i < 2; i++) this.add({ n: 'glow', x: this.b.x - 20, y: b.y + Math.random() * b.h * .8, w: 5 + Math.random() * 6, vx: 420 + Math.random() * 380, vy: 30, life: 1.3, c: [255, 214, 140], a: .8, air: 1 }); }
  }
  draw(dt) {
    const L = this.gl; this.skinId = G.store.d.skin; L.begin(); const fv = this.b.fevT > 0 ? 1 : 0; this.fevK += (fv - this.fevK) * Math.min(1, dt * 5); L.stage({ mix: this.mix, beat: this.pulse * (this.level(this.loop, .5) / 3), t: this.tm, dim: this.duel ? .5 : .40, fever: this.fevK, ac: this.ac }); this.air(dt);
    for (const b of this.boards) { b.shake = Math.max(0, b.shake - dt * 3.2); const ox = b.x; if (this.duel) L.clip(0, b.y, this.W, b.h); if (b.shake > 0) b.x += Math.sin(this.tm * 70) * 7 * b.shake; this.field(b, dt); const T = b.tiles, vis = []; for (let i = b.head; i < T.length; i++) { const y = b.ty(T[i].p, this.np); if (y < -b.th) break; vis.push([T[i], y]); } for (const [x, y] of vis) if (x.d) this.drawTile(b, x, y); for (const [x, y] of vis) if (!x.d) this.drawTile(b, x, y);
      for (let i = 1; i < vis.length; i++) { const p = vis[i - 1], q = vis[i]; if (p[0].pair && q[0].pair && p[0].abs === q[0].abs && !p[0].st && !q[0].st && !this.mod.sarab) { const a = Math.min(p[0].ln, q[0].ln), z = Math.max(p[0].ln, q[0].ln); for (let u = (a + 1) * b.lw - 2; u < z * b.lw; u += 14) b.spr('stitch', u + 5, q[1], 11, 3.4, L.col(255, 196, 70, .9)); } }
      if (this.state === 'ready') for (const x of T) { if (x.abs > T[0].abs) break; if (x.bomb) continue; const k = 1 + .06 * Math.sin(this.tm * 5), W = L.map['w:ابدأ'], w = b.lw * 1.02 * k; b.spr('ring', (x.ln + .5) * b.lw, b.hit, b.lw * 1.25 * k, b.lw * 1.25 * k, L.col(255, 214, 110, .9), this.tm); b.spr('w:ابدأ', (x.ln + .5) * b.lw, b.hit, w, w * W.h / W.w, L.col(255, 255, 255, 1)); }
      this.veil(b); b.x = ox; } if (this.duel) L.clip();
    for (const c of this.cars) { c.x += c.v * c.d * dt; const bob = Math.sin(this.tm * 14) * 1.6, m = L.map[c.m]; if (c.d > 0) { const u0 = (m.x + m.w) / L.aw, u1 = m.x / L.aw, x = c.x - c.w / 2, y = c.y - c.h / 2 + bob, k = L.col(255, 255, 255, 1); L.quad(x, y, x + c.w, y, x + c.w, y + c.h, x, y + c.h, u0, m.y / L.ah, u1, (m.y + m.h) / L.ah, k); } else L.spr(c.m, c.x, c.y + bob, c.w, c.h, L.col(255, 255, 255, 1)); if (Math.random() < .3) this.add({ n: 'puff', x: c.x - c.d * c.w * .5, y: c.y + c.h * .35, w: 26, vx: -c.d * 30, vy: -14, life: .8, c: [150, 140, 135], a: .5, s1: 2.4 }); } this.cars = this.cars.filter(c => c.x > -c.w * 1.5 && c.x < this.W + c.w * 1.5);
    this.runParts(dt); if (this.duel) { const y = this.H / 2; for (let i = 0; i < 26; i++) L.spr('stitch', (i + .5) * this.W / 26, y, this.W / 26 * .66, 5, L.col(255, 196, 70, 1)); }
    if (this.W > this.bw + 2) { const x = (this.W - this.bw) / 2, c = L.col(6, 2, 4, .55), n = L.col(6, 2, 4, .55); L.rect(0, 0, x, this.H, c, n); L.rect(this.W - x, 0, x, this.H, c, n); }
    L.flush();
  }

  /* ---------- the words on top ---------- */
  hud() {
    const H = this.hudBox, c = this.cfg; H.innerHTML = ''; H.className = 'hud on' + (this.duel ? ' duel' : '') + (this.mod.alba ? ' alba' : ''); this.h = { side: [] }; this.seenLoop = 0;
    if (!this.duel) {
      const top = $('div', 'hTop', H), bar = $('div', 'hBar', top); this.h.fill = $('i', 'hFill', bar); this.h.marks = [1, 2, 3].map(i => { const e = $('b', 'mk', bar); e.style.insetInlineStart = (i * 33.33) + '%'; return e; }); this.h.score = $('div', 'hScore', top, '٠'); this.h.pause = $('button', 'hPause', top, '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'); this.h.pause.setAttribute('aria-label', 'وقّف'); this.h.pause.onclick = () => { A.fx('btn'); this.pause(); };
      if (!this.vs && !c.practice && this.b.max < 9) this.h.lv = $('div', 'hLv', top, '<i></i>'.repeat(this.b.max)); this.h.coins = $('div', 'hCoins', top, '<i class="ic-coin"></i><span>٠</span>'); this.h.fev = $('div', 'hFev', top, '<i></i><span>سلطنة ×٢</span>'); const chips = $('div', 'hChips', top); if (c.goal && !c.bot) { this.h.goal = $('div', 'chip goal', chips, '<span>' + G.goalText(c.goal) + '</span>'); if (c.goal.goal === 'combo' || c.goal.goal === 'great') this.h.goalN = $('em', '', this.h.goal, G.ar('0/' + c.goal.n)); } for (const m of c.mods || []) $('div', 'chip', chips, G.icon(G.MODS[m].ic) + '<span>' + G.MODS[m].nm + '</span>'); if (c.practice) $('div', 'chip', chips, '<span>تدريب من غير خسارة</span>');
      if (this.bot) { const m = G.BAND.find(b => b.id === c.bot); this.h.rope = $('div', 'hRope', H, `<div class="me"><img src="${G.base || ''}img/c/sultan.webp" alt=""><b>إنت</b><span>٠</span></div><div class="rp"><i></i></div><div class="bt"><img src="${G.base || ''}img/c/${m.id}.webp" alt=""><b>${m.nm}</b><span>٠</span></div><p></p>`); this.h.rk = this.h.rope.querySelector('.rp i'); this.h.rs = this.h.rope.querySelectorAll('span'); this.h.say = this.h.rope.querySelector('p'); }
    }
    this.boards.forEach((b, i) => { const s = $('div', 'side s' + i, H); this.h.side[i] = { el: s, judge: $('div', 'hJudge', s, '<b></b><span></span>'), ban: $('div', 'hBan', s), lives: null, score: null }; if (this.duel) { this.h.side[i].score = $('div', 'dScore', s, '٠'); } if (this.duel || this.bot) { this.h.side[i].lives = $('div', 'hLives', s, '<i></i><i></i><i></i>'); } });
    this.h.cnt = $('div', 'hCount', H); this.h.hint = $('div', 'hHint', H, this.duel ? 'أي حد يدوس.. والاتنين يبدأوا' : 'دوس على البلاطة عشان تبدأ'); this.h.coach = $('div', 'hCoach', H); this.sv = 0; this.hudStars();
  }
  hudStart() { this.h.hint.classList.add('out'); }
  hudStars() { const h = this.h; if (!h.marks) return; const cr = this.stars >= 3 && this.maxLoop > 1; h.marks.forEach((e, i) => { e.className = 'mk ' + (cr ? 'tb ' + (i < this.crowns ? 'on' : '') : i < this.stars ? 'on' : ''); }); }
  hudLives(b) { const l = this.h.side[b.id].lives || this.h.lv; if (l) [...l.children].forEach((e, i) => e.classList.toggle('off', i >= b.lives)); }
  hudCoins() { if (this.h.coins) { this.h.coins.classList.add('on'); this.h.coins.lastChild.textContent = G.ar(this.b.coins); } }
  judge(b, j) { const s = this.h.side[b.id]; if (!s) return; const e = s.judge; e.className = 'hJudge j' + j; e.firstChild.textContent = G.TXT.judge[j]; e.lastChild.textContent = b.combo > 1 ? '×' + G.ar(b.combo) : ''; if (e.an) e.an.cancel(); e.an = e.animate([{ transform: 'translateX(-50%) scale(.6)', opacity: .2 }, { transform: 'translateX(-50%) scale(1.14)', opacity: 1, offset: .22 }, { transform: 'translateX(-50%) scale(1)', opacity: 1, offset: .5 }, { transform: 'translateX(-50%) scale(.98)', opacity: 0 }], { duration: 760, easing: 'ease-out', fill: 'forwards' }); }
  banner(t, k, b, i) { const s = this.h.side[b.id]; if (!s) return; const e = s.ban; e.className = 'hBan ' + k; e.innerHTML = (k === 'star' && i != null ? '<i class="ic-star"></i>' : k === 'crown' && i != null ? '<i class="ic-tarb"></i>' : '') + '<b></b>'; e.lastChild.textContent = t; if (e.an) e.an.cancel(); const big = k !== 'bad' && k !== 'loop'; e.an = e.animate([{ transform: 'translate(-50%,-50%) scale(' + (big ? .3 : .8) + ') rotate(' + (big ? -8 : 0) + 'deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.08) rotate(-2deg)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-2deg)', opacity: 1, offset: .74 }, { transform: 'translate(-50%,-62%) scale(.96) rotate(-2deg)', opacity: 0 }], { duration: k === 'loop' ? 2100 : k === 'bad' ? 1500 : 1500, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' }); }
  botSay(t) { const e = this.h.say; if (!e) return; e.textContent = t; if (e.an) e.an.cancel(); e.an = e.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 2600 }); }
  tell(k, y) { const d = G.store.d, e = this.h.coach; if (!this.coach && d.coach[k]) return; if (d.coach[k] >= 2) return; if (this.tk === k && this.tm - this.tkAt < 6) return; d.coach[k] = (d.coach[k] || 0) + 1; this.tk = k; this.tkAt = this.tm; e.textContent = G.TXT.coach[k]; if (e.an) e.an.cancel(); e.an = e.animate([{ opacity: 0, transform: 'translate(-50%,10px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: .1 }, { opacity: 1, transform: 'translate(-50%,0)', offset: .85 }, { opacity: 0, transform: 'translate(-50%,-6px)' }], { duration: 2600, fill: 'forwards' }); }
  hudRun(dt) {
    const h = this.h, b = this.b; if (!h || !b) return; const put = (e, v) => { if (e && e.v !== v) { e.v = v; e.textContent = G.arn(v); } };
    if (h.score) { this.sv += (b.score - this.sv) * Math.min(1, dt * 14); if (b.score - this.sv < 1) this.sv = b.score; put(h.score, Math.round(this.sv)); const l = this.loop, k = this.maxLoop > 1 && l >= 1 ? clamp((l - 1 + (this.abs - this.base[l]) / (this.base[l + 1] - this.base[l] || 1)) / 3, 0, 1) : clamp(this.abs / this.base[1], 0, 1); h.fill.style.transform = 'scaleX(' + (l >= 1 && this.maxLoop <= 1 ? 1 : k).toFixed(4) + ')'; h.fev.classList.toggle('on', b.fevT > 0); h.fev.firstChild.style.transform = 'scaleX(' + b.fever.toFixed(3) + ')'; }
    this.boards.forEach((q, i) => put(h.side[i].score, q.score)); if (h.rope) { const o = this.bot, d = (b.score - o.score) / Math.max(900, (b.score + o.score) * .35); this.rk = (this.rk || 0) + (clamp(d, -1, 1) - (this.rk || 0)) * Math.min(1, dt * 4); h.rk.style.transform = `translateX(${(this.rk * 38).toFixed(1)}cqw)`; put(h.rs[0], b.score); put(h.rs[1], o.score); }
    if (this.state === 'count') { const n = 3 - Math.floor((performance.now() / 1000 - this.cnt.t) / this.cnt.bt), t = n >= 1 && n <= 3 ? G.ar(n) : ''; if (h.cnt.v !== t) { h.cnt.v = t; h.cnt.textContent = t; if (t) h.cnt.animate([{ transform: 'translate(-50%,-50%) scale(1.7)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-50%) scale(.9)', opacity: .2 }], { duration: this.cnt.bt * 1000, fill: 'forwards' }); } } else if (h.cnt.v) { h.cnt.v = ''; h.cnt.textContent = ''; }
    if (this.state === 'play' && !this.duel) for (let i = b.head; i < b.tiles.length; i++) { const x = b.tiles[i], y = b.ty(x.p, this.np); if (y < b.h * .2) break; if (x.st) continue; const k = x.bomb ? 'bomb' : x.d ? 'hold' : x.coin ? 'coin' : x.pair ? 'pair' : x.tb && !this.drum ? 'tabla' : i < 6 ? 'tap' : null; if (k) { this.tell(k, y); break; } }
  }
};
})(window.WN = window.WN || {});
