/* ارقص يا سلطان: is there a newer version? The Android app asks, downloads and installs; a web page is always the newest already. */
(function (G) {
'use strict';
const U = G.ui, S = G.store, A = G.audio, V = G.VER, ar = G.ar, $ = s => document.querySelector(s), W = () => window.WahdaApp, can = () => { const w = W(); return !!(w && w.upCheck); };
const esc = t => String(t == null ? '' : t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])), nm = t => esc(t).replace(/\d/g, d => ar(+d)).replace(/\./g, '٫');
let N = null, st = 'idle', pct = 0, asked = false, seen = 0, lastAt = 0, hid = 0, shown = false; // st: idle, load, ready, allow, in
const idle = () => !$('#boot') && !$('#pop').classList.contains('on') && !$('#sheet').classList.contains('on') && !$('#stage').classList.contains('on') && !$('#res').classList.contains('on');
const news = L => `<ul class="news">${(L || []).slice(0, 6).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`, cat = k => `<img class="cat" src="img/c/${k}.webp" alt="">`;
const up = G.upd = {
  get on() { return N; },
  check() { if (!can()) return; lastAt = Date.now(); try { W().upCheck(); } catch (e) {} },
  /* the app gives back the text of update.json, or null when there is no net */
  got(t) {
    let o = null; try { o = JSON.parse(t); } catch (e) {} const was = asked; asked = false;
    if (o && o.code > V.code && /^https:/.test(o.url) && /^[0-9a-f]{64}$/.test(o.sha256)) { const first = !N || N.code !== o.code; N = o; if (first) { st = 'idle'; if (U.tab === 'songs') U.go('songs', true); } if (was) up.card(); else if (seen && !shown) up.open(); return; }
    if (was) U.pop(`${cat(o ? 'sultan' : 'lose')}<h2>${o ? 'عندك آخر نسخة' : 'مفيش نت'}</h2><p>${o ? 'النسخة ' + nm(V.name) + '، ومفيش أجدد منها دلوقتي.' : 'اتأكد من النت وجرّب تاني.'}</p><div class="col"><button class="btn" data-a="settings">تمام</button></div>`);
  },
  ask() { asked = true; U.pop(`${cat('sultan')}<h2>بنشوف الجديد</h2><p>ثانية واحدة</p>`); up.check(); setTimeout(() => { if (asked) up.got(null); }, 15000); },
  /* every opening: first the newer version if there is one, otherwise what this one brought */
  open() {
    seen = 1; if (!idle()) { if (N) setTimeout(() => { if (!shown) up.open(); }, 1500); return; } if (N) { shown = true; return up.card(); }
    if (S.d.ver !== V.code) { const old = S.d.ver || S.d.stat.songs; S.d.ver = V.code; S.save(); if (old) U.pop(`${cat('win')}<h2>الجديد في اللعبة</h2>${news(V.news)}<div class="col"><button class="btn" data-a="unpop">يلا بينا</button></div>`); }
  },
  card() {
    if (!N) return up.ask(); const mb = N.size ? '، حجمها ' + ar(Math.max(1, Math.round(N.size / 1048576))) + ' ميجا' : '';
    const b = { idle: ['حدّث اللعبة', 'upget'], ready: ['ثبّت التحديث', 'upin'], allow: ['ثبّت التحديث', 'upin'], in: ['ثبّت التحديث', 'upin'] }[st];
    U.pop(`${cat('win')}<h2>حدّث اللعبة</h2><p>${st === 'load' ? 'بتنزل دلوقتي، خليك معانا' : st === 'allow' ? 'مرة واحدة بس: اسمح لـ«ارقص يا سلطان» تثبّت التحديثات، وارجع هنا.' : 'نزلت نسخة جديدة. حدّث عشان تشوف الجديد.'}</p>${st === 'load' ? `<div class="bar3"><span style="transform:scaleX(${pct})"></span></div><p class="st3">${ar(Math.round(pct * 100))}٪</p>` : news(N.news)}<p class="vr">النسخة ${nm(N.name)}${mb}. نجومك وأغانيك هتفضل زي ما هي.</p><div class="col">${b ? `<button class="btn" data-a="${b[1]}">${b[0]}</button>` : ''}<button class="btn sm teal" data-a="uplate">${st === 'load' ? 'كمّل لعب وهي بتنزل' : 'بعدين'}</button></div>`).dataset.up = 1;
  },
  late() { U.unpop(); },
  get() { if (!N) return; st = 'load'; pct = 0; up.card(); try { W().upGet(N.url, N.sha256, N.code); } catch (e) { up.step('bad'); } },
  install() { st = 'in'; try { W().upInstall(N.code); } catch (e) { up.step('fail'); } },
  /* news from the app while it works */
  step(k, v) {
    const mine = () => $('#pop').classList.contains('on') && !!$('#pop .vr');
    if (k === 'pct') { pct = v; const b = $('#pop .bar3 span'), p = $('#pop .st3'); if (mine() && b) { b.style.transform = `scaleX(${v})`; p.textContent = ar(Math.round(v * 100)) + '٪'; } return; }
    if (k === 'ready') { st = 'ready'; if (mine()) { up.card(); up.install(); } else if (idle()) up.card(); else U.toast('التحديث نزل', 'خلّص دورك وثبّته من أول صفحة', 'u/drum'); if (U.tab === 'songs' && !$('#stage').classList.contains('on')) U.go('songs', true); return; }
    if (k === 'allow') { st = 'allow'; if (mine() || idle()) up.card(); return; } if (k === 'cancel') { st = 'ready'; if (mine()) up.card(); return; }
    st = k === 'fail' ? 'ready' : 'idle'; const T = { net: ['التنزيل وقف', 'اتأكد من النت وجرّب تاني.'], space: ['الموبايل مليان', 'فضّي شوية مساحة وجرّب تاني.'], fail: ['التثبيت ماكملش', 'جرّب تاني. لو فضلت كده، نزّل النسخة الجديدة من صفحة اللعبة.'] }[k] || ['الملف ماوصلش سليم', 'جرّب تنزّله تاني.'];
    if (mine() || idle()) U.pop(`${cat('lose')}<h2>${T[0]}</h2><p>${T[1]}</p><div class="col"><button class="btn" data-a="${st === 'ready' ? 'upin' : 'upget'}">جرّب تاني</button><button class="btn sm teal" data-a="uplate">بعدين</button></div>`); else U.toast(T[0], T[1], 'c/lose');
  },
  /* back from the background: that is an opening too */
  sleep() { hid = Date.now(); }, wake() { if (!can() || !hid) return; const away = Date.now() - hid; hid = 0; if (away < 20 * 60e3) return; shown = false; if (N && idle()) up.open(); else if (Date.now() - lastAt > 20 * 60e3) up.check(); },
  strip: () => N ? `<button class="upd patch c-saf s-red" data-a="upcard">${G.icon('spark')}<span class="tx"><b>${st === 'ready' || st === 'allow' ? 'ثبّت التحديث' : 'حدّث اللعبة'}</b><small>نسخة جديدة مستنياك</small></span></button>` : '',
  line: () => `<div class="li"><span>نسخة ${nm(V.name)}<small>${can() ? (N ? 'فيه أجدد منها' : 'اللعبة بتشوف الجديد كل ما تفتحها') : 'الصفحة بتفتح على آخر نسخة لوحدها'}</small></span>${can() ? `<button class="btn sm ${N ? '' : 'teal'}" data-a="${N ? 'upcard' : 'upcheck'}">${N ? 'حدّث' : 'شوف التحديث'}</button>` : ''}</div>`,
};
})(window.WN = window.WN || {});
