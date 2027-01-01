/* واحدة ونص: score reading, Egyptian rhythm section, chart building. No audio or drawing here. */
(function (G) {
'use strict';
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])([#bqt]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : m[2] === 'q' ? -0.5 : m[2] === 't' ? .5 : 0); };
const len = (s, u) => s === undefined ? u : s.includes('/') ? s.split('/')[0] / s.split('/')[1] : +s;
function parse(str, u) {
  let p = 0; const out = [];
  for (const t of str.trim().split(/\s+/)) {
    if (t === '|') { p = Math.round(p * 12) / 12; continue; }
    const m = /^(-|[A-G][#bqt]?\d)(?::([\d./]+))?$/.exec(t), d = len(m[2], u || 2);
    if (m[1] !== '-') out.push({ s: p, d, m: midi(m[1]) });
    p += d;
  }
  return { notes: out, total: Math.round(p) };
}
const Q = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], 5: [0, 7, 12] };
function parseChords(str, bar) {
  const out = []; let p = 0;
  for (const tok of str.trim().split(/\s+/)) {
    const parts = tok.split('/'), end = parts.every(q => q.includes(':')) ? null : p + bar;
    for (const q of parts) {
      const [nm, l] = q.split(':'), d = l ? +l : bar / parts.length, m = /^([A-G])([#b]?)(.*)$/.exec(nm);
      const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12;
      out.push({ s: p, d, root, iv: Q[m[3]] || Q[''] }); p += d;
    }
    if (end != null) p = end;
  }
  return out;
}

/* ---------- rhythms. D dum, T tak, k/t ghost, S slap, R finger roll. Four layers = four intensity levels ---------- */
const E16 = '................';
const RH = {
  maqsoum: { nm: 'مقسوم', len: 16, tb: ['D.T...T.D...T...', 'D.T.kkT.D.kkT.kk', 'D.TkkkT.Dkk.TkTk', 'DkT.kkT.DkkkTkTk'], fl: ['D.T.kkT.D.TkTkTk', 'D.T.kkT.R...T...', 'D.T...T.TkTkTkTk'],
    rq: ['', 's.s.T.s.s.s.T.s.', 's.s.T.s.s.s.T.ss', 'sssTs.sssssTs.ss'], sg: ['', '', '..c...c...c...c.', 'c.c.o.c.c.c.o.c.'], cl: ['', '', '', '....x.......x...'], bs: ['R.......R...5...', 'R.....5.R...5...', 'R.....5.R...5.8.', 'R..R..5.R..R5.8.'], st: ['', '', '....x.....x.....', '..x...x...x...x.'] },
  baladi: { nm: 'بلدي', len: 16, tb: ['D.D...T.D...T...', 'D.D.kkT.D.kkT.kk', 'D.D.kkT.D.kkT.kk', 'D.DkkkT.Dkk.TkTk'], fl: ['D.D.kkT.D.TkTkTk', 'D.D.kkT.R...T...'],
    rq: ['', 's...T...s...T...', 's.s.T.s.s.s.T.s.', 's.s.T.s.s.s.T.ss'], sg: ['', '', '....c.......c...', '..c...c...c...c.'], cl: ['', '', '', ''], bs: ['R.......5.......', 'R.......5...8...', 'R.....5.8...5...', 'R.....5.8...5...'], st: ['', '', '', '....x.......x...'] },
  saidi: { nm: 'صعيدي', len: 16, tb: ['D.T...D.D...T...', 'D.T.kkD.D.kkT.kk', 'D.TkkkD.Dkk.TkTk', 'DkTkkkD.DkkkTkTk'], fl: ['D.T.kkD.D.TkTkTk', 'D.T.TkTkR...T...'],
    tl: ['', 'D.....D.D.......', 'D.t.t.D.D.t.t.t.', 'D.t.ttD.D.ttt.tt'], rq: ['', '....T.......T...', 's.s.T.s.s.s.T.s.', 's.s.T.s.s.s.T.ss'], sg: ['', '', '', '..c...c...c...c.'], cl: ['', '', '....x.......x...', 'x...x...x...x...'], bs: ['R.....R.R.......', 'R.....R.R...5...', 'R.....R.R...5...', 'R...5.R.R...5.5.'], st: ['', '', '', '....x.......x...'] },
  zaffa: { nm: 'زفّة', len: 16, tb: ['D.tkT.T.D.T.T...', 'D.tkT.T.D.T.T.tk', 'DktkT.TkD.TkT.tk', 'DktkT.TkD.TkTktk'], fl: ['D.tkT.T.TkTkTkTk', 'D.tkT.T.R...T...'],
    tl: ['D...t.t.D.t.t...', 'D...t.t.D.t.t...', 'D.t.t.t.D.t.t.t.', 'D.ttt.t.D.t.tttt'], rq: ['', '....T.T...T.T...', 's.ssT.T.s.T.T.s.', 's.ssT.T.s.T.T.ss'], sg: ['', '....c.c...c.c...', 'o...c.c.o.c.c...', 'o.ccc.c.o.c.c.c.'], cl: ['', '', '....x.x...x.x...', '....x.x...x.x...'], bs: ['R...5...R...5...', 'R...5...R...5...', 'R...5.5.R...5...', 'R...5.5.R.5.8...'], st: ['', '', '..x...x...x...x.', '..x...x...x...x.'] },
  malfouf: { nm: 'ملفوف', len: 16, tb: ['D..T..T.D..T..T.', 'DkkTkkT.DkkTkkTk', 'DkkTkkTkDkkTkTTk', 'DkkTkTTkDkkTkTTk'], fl: ['DkkTkkT.TkTkTkTk', 'D..T..T.R...T...'],
    rq: ['', '...T..T....T..T.', 's.sT.sT.s.sT.sT.', 'sssTssTssssTssTs'], sg: ['', '', '...c..c....c..c.', 'c..c..c.c..c..c.'], cl: ['', '', '', '...x..x....x..x.'], bs: ['R.......R.......', 'R..5..5.R..5..5.', 'R..5..5.R..5..8.', 'R..5..8.R..5..8.'], st: ['', '', '..x...x...x...x.', '..x...x...x...x.'] },
  ayoub: { nm: 'أيوب', len: 16, tb: ['D..kD.T.D..kD.T.', 'D.kkD.T.D.kkD.Tk', 'DkkkD.TkDkkkD.Tk', 'DkkkDkTkDkkkDkTk'], fl: ['D.kkD.T.TkTkTkTk', 'D.kkD.T.R...T...'],
    rq: ['', '....s.T.....s.T.', 's..ss.T.s..ss.T.', 's.sss.Tss.sss.Ts'], sg: ['', '', '...c..c....c..c.', 'o..cc.c.o..cc.c.'], cl: ['', '', '', '......x.......x.'], bs: ['R..53.5.R..53.5.', 'R..53.5.R..53.5.', 'R..53.5.R..53.5.', 'R..53.5.R..58.5.'], st: ['', '', '', '......x.......x.'] },
  ayoub16: { nm: 'أيوب بيجري', len: 16, tb: ['D...D.T.D...D.T.', 'D..kD.T.D..kD.T.', 'D.kkD.TkD.kkD.Tk', 'DkkkDkTkDkkkDkTk'], fl: ['D.kkD.T.TkTkTkTk', 'D.kkD.T.R...T...'],
    tl: ['', '', 'D...D.t.D...D.t.', 'D..tD.t.D..tD.tt'], rq: ['', '......T.......T.', 's.s.s.T.s.s.s.T.', 'sss.s.Tssss.s.Ts'], sg: ['', '', '..c...c...c...c.', '..c...c...c...c.'], cl: ['', '', '', '....x.......x...'], bs: ['R...5...R...5...', 'R...5...R...5...', 'R..5R.5.R..5R.5.', 'R.R.5.5.R.R.5.5.'], st: ['....x.......x...', '..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.'], kt: ['', '', '', 'K...S...K.K.S...'], ht: ['', '', '', '..h...h...h...H.'] },
  fellahi: { nm: 'فلاحي', len: 16, tb: ['DT.TD.T.DT.TD.T.', 'DTkTDkT.DTkTDkTk', 'DTkTDkTkDTkTDkTk', 'DTkTDkTkDTkTDTTk'], fl: ['DTkTDkT.TkTkTkTk', 'DTkTDkT.R...T...'],
    rq: ['', '....T.......T...', 's.s.T.s.s.s.T.s.', 'sss.T.sssss.T.ss'], sg: ['', '', '..c...c...c...c.', 'c.c.o.c.c.c.o.c.'], cl: ['', '', '....x.......x...', '....x.......x...'], bs: ['R...5...R...5...', 'R...5...R...5...', 'R.8.5.8.R.8.5.8.', 'R.8.5.8.R.8.5.8.'], st: ['', '..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.'] },
  gallop: { nm: 'صعيدي سريع', len: 16, tb: ['D.tkD.T.D.tkD.T.', 'D.tkD.TkD.tkD.Tk', 'DktkD.TkDktkD.Tk', 'DktkDkTkDktkDkTk'], fl: ['D.tkD.T.TkTkTkTk', 'D.tkD.T.R...T...'],
    tl: ['', 'D...D...D...D...', 'D.ttD.t.D.ttD.t.', 'D.ttD.t.D.ttD.tt'], rq: ['', '....T.......T...', 's.ssT.s.s.ssT.s.', 's.ssT.sss.ssT.ss'], sg: ['', '', '', '..c...c...c...c.'], cl: ['', '', '....x.......x...', '....x.......x...'], bs: ['R...5...R...5...', 'R...5...R...5...', 'R.R.5...R.R.5...', 'R.R.5.5.R.R.5.5.'], st: ['', '..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.'] },
  darig: { nm: 'سماعي دارج', len: 12, tb: ['D...T.T.....', 'D...T.T.k.T.', 'D.k.T.T.k.T.', 'D.kkT.T.kkTk'], fl: ['D.k.T.TkTkTk'], rq: ['', '....s.....s.', 's...T.s...T.', 's.s.T.s.s.T.'], sg: ['', '', '', '....c.....c.'], cl: ['', '', '', ''],
    bs: ['R.....5.....', 'R.....5.....', 'R...5.8...5.', 'R...5.8...5.'], st: ['..x.x...x.x.', '..x.x...x.x.', '..x.x...x.x.', '..x.x...x.x.'] },
  samai: { nm: 'سماعي ثقيل ١٠/٨', len: 20, tb: ['D.....T...D.D.T.....', 'D..k.kT.k.D.D.T..k.k', 'D.kk.kTkk.D.D.T.k.kk', 'DkkkkkTkkkD.D.TkkkTk'], fl: ['D..k.kT.k.D.D.TkTkTk'],
    rq: ['', '......T.......T.....', 's.s.s.T.s.s.s.T.s.s.', 's.s.ssT.s.s.s.T.s.ss'], sg: ['', '', '......c.......c.....', 'o.....c...c.c.o.....'], cl: ['', '', '', ''], bs: ['R.....5...R.R.5.....', 'R.....5...R.R.5.....', 'R...5.8...R.R.5...5.', 'R...5.8...R.R.5...5.'], st: ['', '', '......x.......x.....', '......x.......x.....'] },
  nuba: { nm: 'نوبي', len: 16, tb: ['', '..k...k...k...k.', 'k.k.T.k.k.k.T.k.', 'k.kkT.k.k.kkT.kk'], fl: ['k.kkT.k.TkTkTkTk'], df: ['D..T..D...T.D...', 'D..T..D...T.D.T.', 'D..T.TD...T.D.T.', 'D.TT.TD.T.T.D.TT'],
    rq: ['', '', '..s...s...s...s.', 's.s.s.s.s.s.s.s.'], sg: ['', '', '', ''], cl: ['', '....x..x....x...', '..x.x..x..x.x...', 'x.x.x..xx.x.x..x'], bs: ['R.....5.....R...', 'R..R..5...8.5...', 'R..R..5...8.5...', 'R..R..5.R.8.5.8.'], st: ['', '', '....x..x....x...', '....x..x....x...'] },
  simsimrh: { nm: 'بمبوطي', len: 16, tb: ['D.T.T...D.T.T...', 'D.TkT.T.D.TkT...', 'D.TkT.TkD.TkT.kk', 'DkTkTkTkDkTkT.TT'], fl: ['D.TkT.T.TkTkTkTk', 'D.TkT.T.R...T...'],
    rq: ['', '....s.......s...', 's.s.T.s.s.s.T.s.', 's.s.T.sss.s.T.ss'], sg: ['', '', '', '..c...c...c...c.'], cl: ['..x...x...x.x...', '..x...x...x.x...', 'x.x..x..x.x.x...', 'x.x.xx.xx.x.x.xx'], bs: ['R.......5.......', 'R.....5.R...5...', 'R.....5.R...5...', 'R..R..5.R..R5...'], st: ['', '..x...x...x...x.', '..x...x...x...x.', '..x...x...x...x.'] },
  mahragan: { nm: 'مهرجانات', len: 16, tb: ['............T.TT', '..T...T...kkT.kk', '..TkkkT.kkT.TkTk', '..TkTTT.kkTkTkTk'], fl: ['TkTkTkTkTTTTTTTT', '..T...T.R...R...', 'T.TT.TT.TkTkTkTk'],
    kt: ['K.S...S.K...S...', 'K.S...S.K.K.S...', 'K.SK..S.K.K.S..K', 'K.SK.KS.K.K.S.SS'], ht: ['', '..h...h...h...h.', 'h.h.h.h.h.h.h.H.', 'hhh.hhh.hhh.hhH.'], rq: ['', '', '', 's.s.s.s.s.s.s.s.'], sg: ['', '', '', ''], cl: ['', '', '..x...x.....x...', '..x...x.....x...'], bs: ['R.....R.R.......', 'R..R..R.R..R....', 'R..R..R.R..R..8.', 'R..R.RR.R..R.R8.'], st: ['', '', '', '..x...x.....x...'] },
  ripple: { nm: 'رايق', len: 16, tb: ['', '', 'D.......T...k...', 'D.....k.T...k.k.'], fl: ['D.....k.T.k.T.kk'], rq: ['', 's.......s.......', 's...s...T...s...', 's.s.s.s.T.s.s.s.'], sg: ['', 'o...............', 'o.......c.......', 'o...c...o...c...'], cl: ['', '', '', ''], bs: ['R.......R.......', 'R.......R.......', 'R.......R...5...', 'R.......R...5...'], st: ['', '', '', ''] },
  desert: { nm: 'وحدة كبيرة', len: 16, tb: ['', '', 'D...........k...', 'D.....k.T...k...'], fl: ['D.....k.T.k.T.k.'], df: ['D...............', 'D.......T.......', 'D.....D.T.......', 'D.....D.T...D...'], rq: ['', '', 's.......s.......', 's...s...s...s...'], sg: ['', 'o...............', 'o.......c.......', 'o.......c.......'], cl: ['', '', '', ''], bs: ['R...............', 'R...............', 'R.......5.......', 'R.......5.......'], st: ['', '', '', ''] },
};
const MAP = { tb: { D: ['D1', 'D2'], T: ['T1', 'T2'], S: ['S1', 'S2'], k: ['K1', 'K2'], t: ['T2', 'T1'], R: ['R1'] }, rq: { D: ['riqD'], T: ['riqT1', 'riqT2'], s: ['riqS1', 'riqS2'] }, sg: { c: ['sagC'], o: ['sagO'] }, cl: { x: ['clap1', 'clap2', 'clap3'] },
  tl: { D: ['tblD'], t: ['tblT'] }, df: { D: ['dufD'], T: ['dufT'] }, kt: { K: ['kick'], S: ['snr'] }, ht: { h: ['hhC'], H: ['hhO'] } };
const GAIN = { tb: 1, rq: .8, sg: .55, cl: .5, tl: .95, df: .9, kt: 1, ht: .6 };
G.RH = RH;
const rnd = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
G.rnd = rnd; G.hash = hash;

/* ---------- arrangement: one loop of backing events, each tagged with the intensity levels it belongs to ---------- */
function arrange(song) {
  if (song._arr) return song._arr;
  const mel = parse(song.mel, song.u), total = mel.total, chords = parseChords(song.ch, song.bar), R = RH[song.rh], ev = [], r = rnd(hash(song.id));
  const L = R.len, phrase = L * 4, cuts = song.cuts || [], rows = []; // [start, end, number, start of its section]
  for (let k = 0, a = 0, n = 0; k <= cuts.length; a = cuts[k++]) { const z = k < cuts.length ? cuts[k] : total; for (let s0 = a; s0 < z; s0 += L) rows.push([s0, Math.min(z, s0 + L), n++, a]); }
  for (const lay of Object.keys(MAP)) {
    if (!R[lay]) continue;
    for (let lv = 0; lv < 4; lv++) {
      const p = R[lay][lv]; if (!p) continue;
      for (const [s0, e0, bar, c0] of rows) {
        let q = p;
        const last = s0 + L >= e0 && (e0 === total || cuts.includes(e0)), fillHere = lay === 'tb' && (last || (s0 - c0 + L) % phrase === 0) && lv > 0;
        if (fillHere) q = R.fl[(bar * 7 + lv + (last ? 1 : 0)) % R.fl.length];
        for (let i = 0; i < L; i++) {
          const c = q[i]; if (!c || c === '.' || s0 + i >= e0) continue;
          const opt = MAP[lay][c]; if (!opt) continue;
          const ghost = lay === 'tb' && (c === 'k' || c === 't');
          const acc = i % 8 === 0 ? 1 : i % 4 === 0 ? .92 : i % 2 === 0 ? .84 : .74;
          ev.push({ s: s0 + i, k: 'p', n: opt[Math.floor(r() * opt.length)], v: GAIN[lay] * (ghost ? .55 : 1) * acc * (.93 + .14 * r()), lv: 1 << lv, lay });
        }
      }
    }
  }
  // cymbal splash and zaghrouta spots are added live by the game (stars), so only a soft crash on phrase tops here
  for (let s0 = 0; s0 < total; s0 += phrase * 2) if (s0) ev.push({ s: s0, k: 'p', n: 'crash', v: .35, lv: 12, lay: 'cr' });
  // bass
  const chordAt = q => { let c = chords[0]; for (const x of chords) { if (x.s <= q + .01) c = x; else break; } return c; };
  const bassNote = (pc, deg) => { let m = 36 + ((pc + 12 - 0) % 12); if (m > 43) m -= 12; return m + deg; };
  for (let lv = 0; lv < 4; lv++) {
    const p = R.bs[lv];
    for (const [s0, e0] of rows) for (let i = 0; i < L; i++) {
      const c = p[i]; if (c === '.' || s0 + i >= e0) continue;
      const ch = chordAt(s0 + i), deg = c === 'R' ? 0 : c === '5' ? (ch.iv.includes(6) ? 6 : 7) : c === '8' ? 12 : ch.iv[1];
      let j = i + 1; while (j < L && p[j] === '.') j++;
      ev.push({ s: s0 + i, k: 'b', m: bassNote(ch.root, deg), d: Math.min(j - i, 7), v: (i === 0 ? 1 : .85) * (.95 + .1 * r()), lv: 1 << lv });
    }
  }
  // strings: soft held chords from level 1, staccato answers higher up
  const voice = (ch, base) => ch.iv.slice(0, 4).map(x => { let m = base + ((ch.root + x - base) % 12 + 12) % 12; return m; }).sort((a, b) => a - b);
  for (const ch of chords) ev.push({ s: ch.s, k: 'c', ms: voice(ch, 55), d: ch.d, v: .8, lv: song.rh === 'mahragan' ? 8 : 14 });
  for (let lv = 0; lv < 4; lv++) {
    const p = R.st[lv]; if (!p) continue;
    for (const [s0, e0] of rows) for (let i = 0; i < L; i++) if (p[i] === 'x' && s0 + i < e0) ev.push({ s: s0 + i, k: 's', ms: voice(chordAt(s0 + i), 60), d: 1.2, v: .8, lv: 1 << lv });
  }
  // answers (lazma) and a singing line where the song has one
  for (const [b, off, str] of song.fill || []) { const base = b * song.bar + off; for (const n of parse(str, 1).notes) ev.push({ s: base + n.s, k: 'f', m: n.m, d: n.d, v: .8, lv: 15 }); }
  if (song.sing) for (const n of parse(song.sing).notes) ev.push({ s: n.s, k: 'v', m: n.m, d: n.d, v: .9, lv: 15 });
  ev.sort((a, b) => a.s - b.s);
  return song._arr = { total, notes: mel.notes, chords, ev, chordAt, voice, rows };
}
G.arrange = arrange;

/* ---------- tempo table: seconds at every sixteenth of a loop ---------- */
G.LOOPSPEED = [1, 1.12, 1.24, 1.35, 1.45, 1.54, 1.62, 1.7];
function tempoTable(song, loop, rate) {
  const { total } = arrange(song), f = G.LOOPSPEED[Math.min(loop, 7)] * (rate || 1) * (loop > 7 ? 1 + (loop - 7) * .04 : 1), t = new Float64Array(total + 1);
  for (let i = 0; i < total; i++) { const bpm = song.acc ? song.acc[0] + (song.acc[1] - song.acc[0]) * Math.pow(i / total, 1.15) : song.bpm; t[i + 1] = t[i] + 60 / (bpm * f) / 4; }
  return t;
}
G.tempoTable = tempoTable;

/* ---------- chart: which tile, which lane, which notes it plays ---------- */
const GAP = [.36, .255, .165, .098], HOLD = [.9, .80, .72, .64], DBL = [0, .12, .30, .5];
G.APPROACH = [1.75, 1.45, 1.2, 1.02];
function chart(song, diff, loop, opt) {
  opt = opt || {};
  const A = arrange(song), T = tempoTable(song, loop, opt.rate), r = rnd(hash(song.id + diff + '.' + loop + (opt.salt || '')));
  const at = q => { const i = Math.min(A.total - 1, Math.floor(q)); return T[i] + (T[i + 1] - T[i]) * (q - i); };
  if (opt.drum) return drumChart(song, diff, loop, A, at, r);
  let src = A.notes.map(n => ({ s: n.s, d: n.d, m: n.m }));
  if (diff >= 2 && song.fill) { for (const [b, off, str] of song.fill) { const base = b * song.bar + off; for (const n of parse(str, 1).notes) src.push({ s: base + n.s, d: n.d, m: n.m, fill: 1 }); } src.sort((a, b) => a.s - b.s); }
  const gap = GAP[diff] * (loop ? .94 : 1), tiles = []; let cur = null;
  for (const n of src) {
    const t = at(n.s);
    if (cur && t - cur.t < gap - .004) { cur.notes.push({ o: n.s - cur.s, d: n.d, m: n.m }); continue; }
    cur = { s: n.s, t, notes: [{ o: 0, d: n.d, m: n.m }], d: 0, ln: 0 }; tiles.push(cur);
  }
  // long tiles
  tiles.forEach((x, i) => {
    const n = x.notes; if (n.length > 1) return;
    const nx = tiles[i + 1], end = Math.min(n[0].s + n[0].d || x.s + n[0].d, nx ? nx.s : A.total), t2 = at(Math.min(A.total, end));
    if (t2 - x.t >= HOLD[diff]) x.d = Math.max(1, (end - x.s) - Math.min(1.5, (end - x.s) * .22));
  });
  // lanes follow the melody contour
  let L = 1 + Math.floor(r() * 2), P = tiles.length ? tiles[0].notes[0].m : 60, holdLane = -1, holdEnd = -1, run = 0;
  tiles.forEach((x, i) => {
    const p = x.notes[0].m, dt = i ? x.t - tiles[i - 1].t : 1, iv = p - P; let c;
    if (!i) c = L;
    else if (iv === 0 && dt >= .30 && r() < .30 && run < 1) c = L;
    else if (iv === 0) c = (L + (r() < .5 ? 1 : 3)) % 4;
    else {
      const step = Math.abs(iv) >= 6 ? 2 : 1; c = L + (iv > 0 ? step : -step);
      if (c > 3) c = iv > 0 && L === 3 ? (r() < .55 ? 0 : 1) : 3; if (c < 0) c = L === 0 ? (r() < .55 ? 3 : 2) : 0;
    }
    if (c === L && dt < .30) c = (L + 1 + Math.floor(r() * 3)) % 4;
    if (c === holdLane && x.s < holdEnd + .5) c = (c + 1 + Math.floor(r() * 3)) % 4;
    run = c === L ? run + 1 : 0; x.ln = c; L = c; P = p;
    if (x.d) { holdLane = c; holdEnd = x.s + x.d; }
  });
  // doubles on strong beats: melody plus a chord tone
  const out = tiles.slice(), dbl = DBL[diff] + (loop ? .06 * Math.min(loop, 3) : 0) + (opt.pairs || 0), beat = song.bar === 6 ? 6 : song.bar === 20 ? 10 : 8;
  tiles.forEach((x, i) => {
    const nx = tiles[i + 1], pv = tiles[i - 1], room = Math.min(nx ? nx.t - x.t : 9, pv ? x.t - pv.t : 9);
    const strong = x.s % (opt.pairs ? 4 : beat) < .02, need = diff === 3 ? .20 : .27;
    if (!strong || room < need || r() > dbl * (x.s % 16 < .02 ? 1.5 : 1)) return;
    const busy = [x.ln, nx && nx.t - x.t < .3 ? nx.ln : -1, pv && x.t - pv.t < .3 ? pv.ln : -1];
    let b = [0, 1, 2, 3].filter(l => !busy.includes(l)).sort((p, q) => Math.abs(q - x.ln) - Math.abs(p - x.ln)); if (!b.length) return;
    const ln = b[r() < .7 ? 0 : b.length - 1], ch = A.chordAt(x.s), v = A.voice(ch, Math.max(48, Math.floor(x.notes[0].m) - 12)).filter(m => m < x.notes[0].m - 2);
    out.push({ s: x.s, t: x.t, d: x.d, ln, notes: [{ o: 0, d: x.notes[0].d, m: v.length ? v[v.length - 1] : x.notes[0].m - 12 }], pair: x, ex: 1 }); x.pair = out[out.length - 1];
  });
  // tabla fills for the brave: drum tiles inside long gaps and holds
  if (diff >= 2) tiles.forEach((x, i) => {
    const nx = tiles[i + 1]; if (!nx) return; const g = nx.t - x.t, lim = diff === 3 ? .52 : .8; if (g < lim || r() > (diff === 3 ? .8 : .45)) return;
    const span = nx.s - x.s, unit = span / Math.max(2, Math.round(g / (diff === 3 ? .24 : .38))); let l0 = x.ln, a = 0;
    for (let q = x.s + unit; q < nx.s - unit * .6 && a < 4; q += unit, a++) { const o = [0, 1, 2, 3].filter(l => l !== x.ln && l !== nx.ln && l !== l0 && !(x.pair && x.pair.ln === l)); if (!o.length) break; const l = o[Math.floor(r() * o.length)]; l0 = l; out.push({ s: Math.round(q * 2) / 2, t: at(Math.round(q * 2) / 2), d: 0, ln: l, notes: [], tb: a % 2 ? 'K1' : 'T1' }); }
  });
  return finish(out, A, r, opt, diff);
}
function drumChart(song, diff, loop, A, at, r) {
  const R = RH[song.rh], LN = { D: 1, T: 2, t: 2, k: 0, S: 3, R: 3, c: 3, x: 3 }, lay = R.tb[1] && /[DT]/.test(R.tb[1]) ? R.tb : R.df || R.tb, lv = Math.min(3, diff + (loop > 1 ? 1 : 0)), out = [];
  const phrase = R.len * 4; let lastT = -9, lastL = -1;
  for (const [s0, e0, bar, c0] of A.rows) {
    const isFill = diff > 0 && (s0 - c0 + R.len) % phrase === 0, p = isFill ? R.fl[bar % R.fl.length] : lay[Math.max(diff ? 1 : 0, lv)] || lay[1] || lay[3], kt = !R.tb[0] || R.kt;
    for (let i = 0; i < R.len && s0 + i < e0; i++) {
      let c = p[i]; if (R.kt && c === '.') { const k = R.kt[1][i]; if (k === 'K') c = 'D'; else if (k === 'S') c = 'S'; }
      if (!c || c === '.') continue; const t = at(s0 + i), g = GAP[diff] * .92;
      if (t - lastT < g - .004) { if (!(c === 'D' && lastL !== 1) || diff < 2) continue; }
      if (diff === 0 && (c === 'k' || c === 't')) continue;
      let ln = LN[c] ?? 2; if (ln === lastL && c !== 'D' && t - lastT < .28) ln = ln === 2 ? 3 : 2;
      out.push({ s: s0 + i, t, d: 0, ln, notes: [], tb: { D: 'D1', T: 'T1', t: 'T2', k: 'K1', S: 'S1', R: 'R1' }[c] || 'T1', lb: { D: 'دُم', T: 'تَك', t: 'تَك', k: 'كَ', S: 'سَك', R: 'رشّة' }[c] || 'تَك' }); lastT = t; lastL = ln;
      if (diff >= 2 && c === 'D' && i === 0 && r() < .5) out.push({ s: s0 + i, t, d: 0, ln: 3, notes: [], tb: 'sagO', lb: 'صاج' });
    }
  }
  return finish(out, A, r, {}, diff);
}
function finish(out, A, r, opt, diff) {
  out.sort((a, b) => a.s - b.s || a.ln - b.ln);
  // never two things in one lane at once
  const end = [-1, -1, -1, -1], keep = [];
  for (const x of out) { if (x.t < end[x.ln] - .001) { const f = [0, 1, 2, 3].filter(l => x.t >= end[l] - .001 && !keep.some(k => k.s === x.s && k.ln === l)); if (!f.length || x.tb) continue; x.ln = f[Math.floor(r() * f.length)]; } end[x.ln] = x.t + (x.d ? x.d * .14 : .06); keep.push(x); }
  if (opt.mirror) keep.forEach(x => x.ln = 3 - x.ln);
  // lucky coin tiles
  keep.forEach((x, i) => { x.i = i; if (!x.d && !x.tb && r() < .045) x.coin = 1; });
  // chilli tiles: do not touch
  let bombs = [];
  if (opt.chili) { const byT = keep; for (let i = 6; i < byT.length - 1; i++) { const x = byT[i], nx = byT[i + 1]; if (x.d || r() > opt.chili) continue; const used = byT.filter(k => Math.abs(k.t - x.t) < .32 || (k.d && k.s <= x.s && k.s + k.d >= x.s)).map(k => k.ln), f = [0, 1, 2, 3].filter(l => !used.includes(l)); if (f.length) bombs.push({ s: x.s, t: x.t, d: 0, ln: f[Math.floor(r() * f.length)], notes: [], bomb: 1 }); } }
  return { tiles: keep, bombs, total: A.total };
}
G.chart = chart; G.midi = midi; G.parseNotes = parse;
})(typeof window !== 'undefined' ? (window.WN = window.WN || {}) : (globalThis.WN = globalThis.WN || {}));
