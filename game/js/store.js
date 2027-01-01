/* واحدة ونص: what the player owns and has done. Lives on this phone only. */
(function (G) {
'use strict';
const KEY = 'wahda-w-nos.v1';
const fresh = () => ({ v: 1, coins: 60, xp: 0, songs: {}, skin: 'khayam', skins: ['khayam', 'piano'], band: ['piano', 'oud'], lead: {}, journey: {}, medals: {}, stat: { songs: 0, great: 0, combo: 0, saltana: 0, win: 0, coin: 0, taps: 0, sec: 0 }, day: { n: 0, prog: {}, claim: [], done: 0 }, streak: { last: 0, n: 0, best: 0 }, gift: { last: 0, i: 0 }, week: { n: 0, pts: {}, prize: null }, coach: {}, last: null, ver: 0, cat: 0, set: { music: 1, sfx: .9, vib: 1, offset: 0, easy: 0, hq: 1, tap: 'tabla', play: 'auto' } });
const S = G.store = { d: fresh(), ok: true };
const merge = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], b[k]); else if (b[k] !== undefined) a[k] = b[k]; return a; };
S.load = raw => { try { const t = raw || localStorage.getItem(KEY); if (t) { const o = typeof t === 'string' ? JSON.parse(t) : t; if (o && o.v === 1) S.d = merge(fresh(), o); } } catch (e) { S.ok = false; } S.rollDay(); return S.d; };
let tm = 0; S.save = now => { clearTimeout(tm); const w = () => { try { localStorage.setItem(KEY, JSON.stringify(S.d)); } catch (e) { S.ok = false; } }; if (now) w(); else tm = setTimeout(w, 250); };
S.reset = () => { const set = S.d.set; S.d = fresh(); S.d.set = set; S.rollDay(); S.save(true); };
/* one record per song and mode: s stars, c tarbooshes, hi score, cb combo, lv highest level with a star, sl stars per level */
S.rec = (id, drum) => S.d.songs[id + (drum ? '~t' : '')] || { s: 0, c: 0, hi: 0, cb: 0, sl: [0, 0, 0, 0], n: 0 };
S.setRec = (id, drum, r) => { S.d.songs[id + (drum ? '~t' : '')] = r; };
S.stars = () => G.SONGS.reduce((a, s) => a + S.rec(s.id).s + S.rec(s.id).c, 0);
S.coin = n => { S.d.coins = Math.max(0, S.d.coins + n); S.on && S.on('coins', n); S.save(); };
S.pay = n => { if (S.d.coins < n) return false; S.coin(-n); return true; };
/* day roll-over: missions, daily challenge and gift */
S.rollDay = () => { const t = G.today(), d = S.d; if (d.day.n !== t) { d.day = { n: t, prog: {}, claim: [], done: 0 }; } if (d.streak.last && t - d.streak.last > 1) d.streak.n = 0; };
/* weekly league against the band: your best round of every song counts, the rivals climb through the week */
const wk = () => Math.floor((G.today() + 5) / 7); // weeks turn on Saturday
S.rival = (id, w, part) => { const r = G.rnd(G.hash(id + w)), full = 5200 + G.BOTS[id].sk * 24000 * (.62 + r() * .7); let a = 0; for (let d = 0; d < 7; d++) a += .6 + r(); let b = 0; const q = G.rnd(G.hash(id + w)); q(); for (let d = 0; d < 7; d++) { const x = .6 + q(); b += x * Math.max(0, Math.min(1, part * 7 - d)); } return Math.round(full * b / a / 10) * 10; };
S.table = (w, part, pts) => [...Object.keys(G.BOTS).map(id => ({ id, p: S.rival(id, w, part) })), { id: 'me', p: Object.values(pts).reduce((a, b) => a + b, 0) }].sort((a, b) => b.p - a.p);
S.league = () => { const w = wk(), k = S.d.week; if (k.n !== w) { if (k.n && Object.keys(k.pts).length) { const i = S.table(k.n, 1, k.pts).findIndex(x => x.id === 'me'); k.prize = { rank: i + 1, c: [200, 120, 80, 50, 40, 30, 20, 20, 15, 10][i] }; } k.n = w; k.pts = {}; S.save(); } const d = new Date(), day = (d.getDay() + 1) % 7, part = (day + d.getHours() / 24) / 7; return { rows: S.table(w, part, k.pts), left: 7 - day, prize: k.prize }; };
S.takePrize = () => { const p = S.d.week.prize; if (!p) return 0; S.d.week.prize = null; S.coin(p.c); S.save(true); return p; };
S.missions = () => { S.rollDay(); return G.dayMissions(S.d.day.n).map((m, i) => ({ ...m, i, p: Math.min(m.n, S.d.day.prog[m.id] || 0), got: S.d.day.claim.includes(i) })); };
S.bump = (k, n, max) => { const p = S.d.day.prog; p[k] = max ? Math.max(p[k] || 0, n) : (p[k] || 0) + n; };
S.claim = i => { const m = S.missions()[i]; if (!m || m.got || m.p < m.n) return 0; S.d.day.claim.push(i); S.coin(m.c); return m.c; };
S.giftReady = () => S.d.gift.last !== G.today();
S.takeGift = () => { if (!S.giftReady()) return 0; const g = S.d.gift, t = G.today(); if (g.last && t - g.last > 1) g.i = 0; const n = G.GIFTS[g.i % 7]; g.last = t; g.i = (g.i + 1) % 7; S.coin(n); S.save(true); return n; };
S.giftIndex = () => { const g = S.d.gift, t = G.today(); return g.last && t - g.last > 1 ? 0 : g.i % 7; };
S.medal = id => { if (S.d.medals[id]) return null; const m = G.MEDALS.find(x => x.id === id); S.d.medals[id] = G.today(); S.d.coins += m.c; S.save(); return m; };
/* journey: j[station] = array of stars per stage (0 = not passed) */
S.stageDone = (i, k) => !!(S.d.journey[i] && S.d.journey[i][k]);
S.stageOpen = (i, k) => k > 0 ? S.stageDone(i, k - 1) : i === 0 || S.stageDone(i - 1, 3);
S.passStage = (i, k) => { const j = S.d.journey[i] = S.d.journey[i] || []; const first = !j[k]; j[k] = 1; S.save(); return first; };
S.journeyAt = () => { for (let i = 0; i < G.JOURNEY.length; i++) for (let k = 0; k < 4; k++) if (!S.stageDone(i, k)) return [i, k]; return [G.JOURNEY.length - 1, 3]; };
S.leadOf = song => { const l = S.d.lead[song.id]; return l && S.d.band.includes(l) ? l : song.lead; };
/* everything that follows from one finished round; returns what to celebrate */
S.finish = r => {
  const d = S.d, out = { coins: r.coins || 0, medals: [], best: false, xp: 0, newStars: 0 }, id = r.song.id; d.stat.songs++; d.stat.great += r.great; d.stat.combo = Math.max(d.stat.combo, r.combo); d.stat.saltana += r.fever; d.stat.coin += r.coins || 0; d.stat.taps += r.hits; d.stat.sec += Math.round(r.sec || 0);
  const M = x => { const m = S.medal(x); if (m) out.medals.push(m); };
  S.bump('songs', 1); S.bump('great', r.great); S.bump('combo', r.combo, true); S.bump('coin', r.coins || 0); S.bump('saltana', r.fever); S.bump('hold', r.holds || 0); if (r.drum) S.bump('drum', 1); if (r.song.al === 'turath') S.bump('turath', 1); if (r.won) { d.stat.win++; S.bump('win', 1); }
  if (!r.practice) {
    if (r.mode !== 'battle') { S.league(); const q = d.week.pts; q[id] = Math.max(q[id] || 0, r.score); } S.bump('stars', r.stars); const o = S.rec(id, r.drum), n = { ...o, sl: o.sl.slice() }; n.n++;
    if (r.mode !== 'battle') { out.best = r.score > o.hi && o.hi > 0; out.old = o.hi; n.hi = Math.max(o.hi, r.score); } n.cb = Math.max(o.cb, r.combo); n.s = Math.max(o.s, r.stars); n.c = Math.max(o.c, r.crowns); n.sl[r.lv] = Math.max(o.sl[r.lv], r.stars);
    out.newStars = Math.max(0, r.stars - o.s) + Math.max(0, r.crowns - o.c); const bonus = Math.max(0, r.stars - o.s) * 10 + Math.max(0, r.crowns - o.c) * 20 + Math.max(0, r.stars - o.sl[r.lv]) * (3 + r.lv * 2); out.bonus = bonus + (r.won ? 20 : 0); S.setRec(id, r.drum, n);
    out.xp = Math.round(Math.min(r.score / 25, 120 + r.score / 100) + r.stars * 12 + r.crowns * 20 + (r.won ? 25 : 0)); const t0 = G.title(d.xp); d.xp += out.xp; const t1 = G.title(d.xp); out.title = t1.i > t0.i ? t1 : null;
    if (r.stars) M('first'); if (r.combo >= 50) M('c50'); if (r.combo >= 150) M('c150'); if (r.combo >= 300) M('c300'); if (r.pure) M('pure'); if (r.crowns) M('crown'); if (r.crowns >= 3) M('crown3'); if (r.loop >= 5) M('l6'); if (r.lv === 3 && r.stars >= 3) M('hard'); if (id === 'bee' && r.stars >= 3) M('bee'); if (r.drum && r.stars >= 3) M('drum');
    if (d.stat.saltana >= 25) M('fever'); if (d.stat.win >= 10) M('win10'); if (G.SONGS.filter(s => s.al === 'turath').every(s => S.rec(s.id).s >= 3)) M('turath'); if (G.SONGS.every(s => S.rec(s.id).s >= 1)) M('all');
  } else out.bonus = 0;
  d.coins += out.coins + (out.bonus || 0); d.last = id; S.save(true); return out;
};
S.dailyDone = () => { const d = S.d, t = G.today(); if (d.day.done) return null; d.day.done = 1; d.streak.n = d.streak.last === t - 1 ? d.streak.n + 1 : 1; d.streak.last = t; d.streak.best = Math.max(d.streak.best, d.streak.n); const c = G.daily(t).reward + Math.min(50, (d.streak.n - 1) * 10); d.coins += c; const m = d.streak.n >= 5 ? S.medal('streak') : null; S.save(true); return { c, m, n: d.streak.n }; };
})(window.WN = window.WN || {});
