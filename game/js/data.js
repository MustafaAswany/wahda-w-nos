/* واحدة ونص: places, band, journey, challenges and every word the game says. */
(function (G) {
'use strict';
/* ---------- places: ac accent, fx what floats in the air ---------- */
G.WORLDS = {
  hara: { nm: 'الحارة', ac: '#ffb43a', fx: 'dust' }, reef: { nm: 'الريف', ac: '#ffd24a', fx: 'dust' }, bayt: { nm: 'بيت قديم', ac: '#ff9d4d', fx: 'petal' }, farah: { nm: 'فرح في الشارع', ac: '#ffc83d', fx: 'confetti' },
  hussein: { nm: 'خان الخليلي', ac: '#ffb02e', fx: 'spark' }, ahwa: { nm: 'القهوة', ac: '#ffae42', fx: 'smoke' }, nile: { nm: 'ع النيل', ac: '#ffc861', fx: 'dust' }, bakhera: { nm: 'الباخرة', ac: '#ffd36b', fx: 'spark' },
  qarun: { nm: 'بحيرة قارون', ac: '#ffbe6e', fx: 'feather' }, mokattam: { nm: 'المقطم', ac: '#ff8f3f', fx: 'spark' }, moulid: { nm: 'المولد', ac: '#ffd23e', fx: 'confetti' }, ataba: { nm: 'العتبة', ac: '#ffc02e', fx: 'dust' },
  wust: { nm: 'وسط البلد', ac: '#ffcf5a', fx: 'spark' }, siwa: { nm: 'سيوة', ac: '#ffe0a0', fx: 'star' }, shamm: { nm: 'الجنينة', ac: '#ffd84a', fx: 'petal' }, saeed: { nm: 'المرماح', ac: '#ff9f3b', fx: 'sand' },
  haram: { nm: 'الهرم', ac: '#ffc24f', fx: 'sand' }, luxor: { nm: 'الأقصر', ac: '#ffb93f', fx: 'sand' }, tuktuk: { nm: 'ليلة مهرجانات', ac: '#ff4fc3', fx: 'neon' }, aswan: { nm: 'أسوان', ac: '#ffb347', fx: 'dust' },
  portsaid: { nm: 'بورسعيد', ac: '#ffd05c', fx: 'feather' }, alex: { nm: 'إسكندرية', ac: '#ffd98a', fx: 'feather' },
};
/* the five cats who dance when you win: eight poses each, sq the order of the dance, bt seconds a pose */
G.CATS = [
  { id: 'sultan', nm: 'سلطان', bt: .30, sq: [2, 3, 2, 3, 0, 1, 0, 1, 5, 4, 5, 6, 7, 7], say: ['سلطان بيحيّيك يا نجم', 'الليلة ليلتك'] },
  { id: 'osta', nm: 'الأسطى', bt: .24, sq: [0, 1, 0, 1, 2, 3, 3, 4, 5, 4, 5, 6, 6, 7, 7], say: ['الأسطى بيطبّلك ببلاش', 'العدّاد مقفول النهارده'] },
  { id: 'boss', nm: 'المعلم', bt: .36, sq: [0, 1, 2, 1, 2, 4, 4, 5, 5, 6, 7, 7], say: ['المعلم بيرقص.. ودي مابتحصلش', 'شاي النجم على حسابه'] },
  { id: 'dj', nm: 'توتو', bt: .30, sq: [0, 1, 0, 1, 2, 2, 3, 4, 5, 4, 5, 6, 6, 7, 7], say: ['توتو صحي من التابوت عشانك', 'سكراتش بالعيش البلدي'] },
  { id: 'diva', nm: 'الست لولا', bt: .32, sq: [0, 0, 1, 2, 1, 2, 3, 4, 1, 2, 5, 6, 6, 7, 7], say: ['الست لولا نزلت من ع المسرح عشانك', 'صاجات وشرف'] },
];
/* this version, and what the card tells about it */
G.VER = { code: 5, name: '1.3', news: ['شلة قطط جديدة: كل ما تكسب، واحد منهم يطلع يرقصلك.', 'الأغنية شغالة لوحدها وإنت بتدوس معاها. ولو عايزها تطلع من دوستك، غيّرها من الإعدادات.', 'تطبيق الأندرويد بقى يقولك لما تنزل نسخة جديدة، ويتحدّث من جوّاه.'] };
G.LEVELS = [{ nm: 'ع الرايق', c: '#2f9e8f' }, { nm: 'ماشي الحال', c: '#e0a01c' }, { nm: 'جامد', c: '#e2622b' }, { nm: 'يا لهوي', c: '#c21f2f' }];

/* ---------- the band: every member leads with an instrument ---------- */
G.BAND = [
  { id: 'piano', nm: 'نوسة', an: 'الفارة', ins: 'بيانو', cost: 0, say: 'صوابعي صغيرة.. بس بتوصل لآخر البيانو.' },
  { id: 'oud', nm: 'وردة', an: 'الجاموسة', ins: 'عود', cost: 0, say: 'مدّيني كوباية شاي وسيبيني أسلطن.' },
  { id: 'qanun', nm: 'صابر', an: 'الجمل', ins: 'قانون', cost: 150, say: '٧٨ وتر وصابر.. والله صابر.' },
  { id: 'accordion', nm: 'تمسوح', an: 'التمساح', ins: 'أكورديون', cost: 200, say: 'بضحك بسناني كلها، متخافش.' },
  { id: 'nay', nm: 'أبو قردان', an: 'صاحب الفلاح', ins: 'ناي', cost: 250, say: 'نفَسي طويل زي رجليّا.' },
  { id: 'mizmar', nm: 'شحاتة', an: 'الحمار', ins: 'مزمار', cost: 300, say: 'أنا اللي بصحّي الفرح كله.' },
  { id: 'simsim', nm: 'الريّس بلطي', an: 'البجعة', ins: 'سمسمية', cost: 350, say: 'بنغني للسمك.. فبييجي لوحده.' },
  { id: 'kaman', nm: 'زيزي', an: 'الوزّة', ins: 'كمان', cost: 400, say: 'أنا بعيّط ع الكمان عشان محدش يعيّط.' },
  { id: 'org', nm: 'عنتر', an: 'الكلب', ins: 'أورج', cost: 500, say: 'ارفع الصوت يا باشا، الجيران صحاب.' },
];
G.INSNAME = { piano: 'بيانو', oud: 'عود', qanun: 'قانون', accordion: 'أكورديون', nay: 'ناي', mizmar: 'مزمار', simsim: 'سمسمية', kaman: 'كمان', org: 'أورج', brass: 'نحاس', bell: 'أجراس', perc: 'طبلة' };

/* ---------- tiles you can dress ---------- */
G.SKINS = [
  { id: 'khayam', nm: 'خيامية', cost: 0, d: 'شغل الخيّامين الأصلي' }, { id: 'piano', nm: 'بيانو', cost: 0, d: 'الكلاسيك الأسود' }, { id: 'baladi', nm: 'بلاط بلدي', cost: 250, d: 'بلاط بيت ستّك' },
  { id: 'kaset', nm: 'شريط كاسيت', cost: 350, d: 'وش أول ووش تاني' }, { id: 'kilim', nm: 'كليم', cost: 400, d: 'من نول أسيوط' }, { id: 'tuktuk', nm: 'توكتوك', cost: 500, d: 'كلاكسات ونيون' },
  { id: 'sadaf', nm: 'صدف', cost: 700, d: 'علبة صدف من خان الخليلي' }, { id: 'nahas', nm: 'نحاس منقوش', cost: 800, d: 'صينية النحاسين' }, { id: 'neon', nm: 'نيون الفرح', cost: 900, d: 'ينوّر الشارع كله' }, { id: 'dahab', nm: 'دهب فرعوني', cost: 1500, d: 'لقية بجد' },
];

/* ---------- challenge twists ---------- */
G.MODS = {
  fast: { nm: 'ع السريع', d: 'كل حاجة أسرع', ic: 'bolt' }, dark: { nm: 'النور قطع', d: 'مفيش غير كشّاف الموبايل', ic: 'bulb' }, mirror: { nm: 'مراية', d: 'الأغنية بالمعكوس', ic: 'mirror' }, zahma: { nm: 'زحمة', d: 'ميكروباصات معدّية ع البلاط', ic: 'bus' },
  khamsin: { nm: 'خماسين', d: 'تراب وريح في وشك', ic: 'wind' }, matab: { nm: 'مطبّات', d: 'السرعة بتهدّي وتنطّ', ic: 'bump' }, strict: { nm: 'ممنوع الغلط', d: 'عظمة أو جامد بس', ic: 'eye' }, shatta: { nm: 'شطّة', d: 'متلمسش القرن الأحمر', ic: 'chili' },
  move: { nm: 'بلاط بيتنقّل', d: 'البلاطة بتغيّر رأيها', ic: 'swap' }, sarab: { nm: 'سراب', d: 'البلاط بيختفي وهو نازل', ic: 'ghost' }, dobl: { nm: 'دوبل', d: 'بإيديك الاتنين', ic: 'two' }, tabl: { nm: 'طبّال', d: 'إنت الطبلة', ic: 'drum' }, alba: { nm: 'قلبة', d: 'الشاشة اتقلبت', ic: 'flip' },
};

/* ---------- the Nile journey: south at the bottom, sea at the top. song level goal [mods] ---------- */
const st = (w, nm, d, ...s) => ({ w, nm, d, st: s.map(x => { const [song, lv, goal, mods, bot] = x.split(' '); const m = /^([a-z]+)(\d*)$/.exec(goal); return { song, lv: +lv, goal: m[1], n: +m[2] || 0, mods: mods && mods !== '-' ? mods.split('+') : [], bot }; }) });
G.JOURNEY = [
  st('aswan', 'أسوان', 'الشمس هنا بتتكسف تغيب', 'aswan 0 stars1', 'zorouni 0 stars2', 'helwa 0 great25', 'aswan 1 stars1 - oud'),
  st('luxor', 'الأقصر', 'تلت العالم.. والباقي طبلة', 'aida 0 stars2', 'salma 1 combo30', 'moon 0 stars3 dark', 'zein 1 stars2 - qanun'),
  st('saeed', 'المرماح', 'الخيل بترقص قبل الناس', 'mizmar 1 stars1', 'mizmar 1 stars2 tabl', 'shedd 1 combo40', 'tell 1 stars2 matab mizmar'),
  st('qarun', 'الفيوم', 'البجع بيعوم والسواقي بتغني', 'swan 1 stars2', 'mahla 1 great60', 'shalabia 1 stars2 sarab', 'swan 1 stars2 - nay'),
  st('haram', 'الهرم', 'أربعين قرن بيتفرجوا عليك', 'carmen 1 stars2', 'king 1 stars1', 'carmen 1 stars2 khamsin', 'carmen 2 stars1 mirror kaman'),
  st('hussein', 'خان الخليلي', 'فضّة ونحاس وبخور وقانون', 'bafta 1 stars2', 'lamma 1 stars2', 'khafif 1 clean1', 'rondo 2 stars2 - qanun'),
  st('ataba', 'العتبة', 'لو عدّيت من هنا تعدّي من أي حتة', 'shedd 1 stars2', 'ent 1 stars2 zahma', 'ahu 2 stars2', 'bee 1 stars2 zahma org'),
  st('wust', 'وسط البلد', 'فاترينات وسينما وآخر حفلة', 'jingle 2 stars2', 'ent 2 stars1', 'jingle 2 great90 move', 'ent 2 stars2 dark piano'),
  st('moulid', 'المولد', 'حمّص وحلاوة ومراجيح', 'zein 2 stars2', 'joy 2 combo80', 'cancan 2 stars2 shatta', 'cancan 2 stars2 alba accordion'),
  st('reef', 'الدلتا', 'الساقية دايرة والعصافير صاحية', 'mahla 2 stars3', 'helwa 2 stars2 strict', 'shalabia 2 stars2', 'mahla 2 crown1 - oud'),
  st('portsaid', 'بورسعيد', 'المراكب بترد ع السمسمية', 'canal 2 stars2', 'canal 2 stars2 tabl', 'tuktuk 2 stars2 zahma+fast', 'canal 2 crown1 - simsim'),
  st('alex', 'إسكندرية', 'وصلنا البحر.. سمّعه', 'bahary 2 stars3', 'king 2 stars2 dark', 'salma 2 crown1', 'bahary 3 stars2 - accordion'),
];
G.goalText = s => { const n = G.ar(s.n); return { stars: s.n === 1 ? 'هات نجمة' : s.n === 2 ? 'هات نجمتين' : 'هات التلات نجوم', combo: 'كومبو ' + n + ' ورا بعض', great: n + ' عظمة في الدور', clean: 'نجمة من غير ولا غلطة', crown: 'خلّص الدور وهات طربوش' }[s.goal]; };

/* ---------- rivals (the phone plays them) ---------- */
G.BOTS = {
  oud: { sk: .52, err: .05, l: ['على مهلك يا ضنايا.', 'مووو.. قصدي برافو.'] }, qanun: { sk: .60, err: .045, l: ['الصبر مفتاح القانون.', 'أنا مش مستعجل.'] }, mizmar: { sk: .66, err: .06, l: ['هاااا! سمعتني؟', 'أنا اللي بدأت الزفّة.'] },
  nay: { sk: .70, err: .04, l: ['خد نفَس يا أستاذ.', 'رجل واحدة كفاية عليك.'] }, kaman: { sk: .75, err: .035, l: ['إيه الخفّة دي يا حبيبي.', 'أنا وزّة بس بعضّ.'] }, org: { sk: .72, err: .04, l: ['سمّعني صوتك يا نجم.', 'هوهو.. ده كومبو.'] },
  piano: { sk: .80, err: .03, l: ['صغيرة بس خطيرة.', 'فين جبنتي؟'] }, accordion: { sk: .84, err: .028, l: ['قرّب.. قرّب كمان.', 'دموعي؟ دموع تماسيح.'] }, simsim: { sk: .88, err: .024, l: ['الموج عالي عليك.', 'اتعلّم من البحر.'] },
};

/* ---------- daily missions and medals ---------- */
const cnt = (n, one, two, few) => n === 1 ? one : n === 2 ? two : G.ar(n) + ' ' + few; // Egyptian counting: one, a pair, a few
G.cnt = cnt;
G.MISSIONS = [
  { id: 'songs', n: [3, 4, 5], t: n => 'العب ' + cnt(n, 'دور', 'دورين', 'أدوار'), c: 25 }, { id: 'great', n: [120, 200, 300], t: n => 'جيب ' + G.ar(n) + ' عظمة', c: 30 }, { id: 'combo', n: [40, 60, 90], t: n => 'وصّل كومبو ' + G.ar(n), c: 30 }, { id: 'coin', n: [8, 12, 18], t: n => 'لمّ ' + G.ar(n) + ' فكّة من ع البلاط', c: 25 },
  { id: 'saltana', n: [2, 3, 5], t: n => 'ادخل السلطنة ' + cnt(n, 'مرة', 'مرتين', 'مرات'), c: 30 }, { id: 'win', n: [1, 2, 3], t: n => 'اكسب ' + cnt(n, 'باتل', 'باتلين', 'باتلات'), c: 35 }, { id: 'stars', n: [5, 8, 10], t: n => 'اجمع ' + G.ar(n) + ' نجوم', c: 30 }, { id: 'drum', n: [1, 2, 3], t: n => 'العب ' + cnt(n, 'دور', 'دورين', 'أدوار') + ' طبّال', c: 30 },
  { id: 'hold', n: [15, 25, 40], t: n => 'ثبّت ' + G.ar(n) + ' بلاطة طويلة للآخر', c: 25 }, { id: 'turath', n: [1, 2, 2], t: n => 'العب ' + cnt(n, 'أغنية', 'أغنيتين', 'أغاني') + ' من التراث', c: 25 },
];
G.MEDALS = [
  { id: 'first', nm: 'أول دقّة', d: 'خلّص أول دور', c: 20 }, { id: 'c50', nm: 'إيد خفيفة', d: 'كومبو ٥٠', c: 20 }, { id: 'c150', nm: 'إيد حرير', d: 'كومبو ١٥٠', c: 40 }, { id: 'c300', nm: 'مابيغلطش', d: 'كومبو ٣٠٠', c: 100 },
  { id: 'pure', nm: 'على الشعرة', d: 'نجمة كاملة كلها عظمة', c: 60 }, { id: 'crown', nm: 'أبو طربوش', d: 'هات أول طربوش', c: 30 }, { id: 'crown3', nm: 'تلات طرابيش', d: 'هات التلات طرابيش في أغنية', c: 80 }, { id: 'l6', nm: 'نفَسه طويل', d: 'وصّل للدور السادس', c: 120 },
  { id: 'hard', nm: 'يا لهوي!', d: 'تلات نجوم في أصعب مستوى', c: 80 }, { id: 'bee', nm: 'ملك العتبة', d: 'تلات نجوم في نحلة في العتبة', c: 50 }, { id: 'drum', nm: 'طبّال الحتة', d: 'تلات نجوم وإنت الطبّال', c: 40 }, { id: 'fever', nm: 'مسلطن', d: 'ادخل السلطنة ٢٥ مرة', c: 50 },
  { id: 'win10', nm: 'فتوّة المزيكا', d: 'اكسب ١٠ باتلات', c: 70 }, { id: 'streak', nm: 'زبون الصبح', d: 'خلّص تحدي اليوم ٥ أيام ورا بعض', c: 80 }, { id: 'turath', nm: 'ابن سيد درويش', d: 'تلات نجوم في كل التراث', c: 80 }, { id: 'band', nm: 'صاحب الفرقة', d: 'لمّ الفرقة كلها', c: 100 },
  { id: 'nile', nm: 'ابن النيل', d: 'خلّص الرحلة من أسوان لإسكندرية', c: 200 }, { id: 'all', nm: 'أسطى الأساطي', d: 'نجمة على الأقل في كل الأغاني', c: 150 },
];
G.GIFTS = [15, 20, 25, 30, 40, 50, 120];
G.TITLES = [[0, 'سمّيع'], [150, 'صبي طبّال'], [400, 'طبّال'], [900, 'أسطى'], [1700, 'مزيكاتي'], [3000, 'ريّس الفرقة'], [5000, 'مايسترو'], [8000, 'معلّم كبير'], [12000, 'أسطورة الحتة']];
G.title = xp => { let i = 0; while (i + 1 < G.TITLES.length && xp >= G.TITLES[i + 1][0]) i++; const a = G.TITLES[i][0], b = G.TITLES[i + 1] ? G.TITLES[i + 1][0] : a; return { i, nm: G.TITLES[i][1], k: b > a ? (xp - a) / (b - a) : 1, next: b > a ? b - xp : 0 }; };

/* ---------- words ---------- */
G.TXT = {
  judge: ['حلو', 'جامد', 'عظمة'],
  combo: { 25: 'الله!', 50: 'الله عليك!', 75: 'يا سلام!', 100: 'يا جاااامد!', 150: 'كمان كمان!', 200: 'ده إنت حكاية!', 300: 'مش طبيعي!', 400: 'أسطورة!', 500: 'حد يوقّفه!' },
  star: ['أول نجمة!', 'نجمة كمان!', 'التلات نجوم!'], crown: ['أول طربوش!', 'طربوش تاني!', 'تلات طرابيش!'], loop: ['الدور التاني.. أسرع شوية', 'الدور التالت.. شدّ حيلك', 'الدور الرابع.. يا لهوي', 'مكمّل؟ مكمّل!'],
  missed: ['عدّت من جنبك!', 'سرحت في إيه؟', 'دي كانت بتاعتك!', 'البلاطة زعلت منك', 'كنت بتشرب شاي؟', 'ركّز يا نجم!'], blank: ['دوست ع الفاضي!', 'مفيش بلاطة هنا', 'إيدك سبقتك!', 'براحة ع الشاشة!'], bomb: ['حرّاقة! شطّة بلدي', 'قلنالك متلمسهاش!', 'هات ميّة بسرعة!'], weak: ['«حلو» مش كفاية هنا', 'ممنوع الغلط يعني ممنوع'],
  end: [['ولا يهمك، جرّب تاني', 'أول مرة بتبقى كده', 'الطبلة لسه بتسخن'], ['بداية حلوة', 'إيدك بتتفك أهي', 'قرّبت!'], ['شغل نضيف', 'الجيران بيصقّفوا', 'كمان دور؟'], ['الله الله الله!', 'ده شغل أسطوات', 'الفرقة كلها بتحييك'], ['إنت الفرقة كلها!', 'عايزين إيه بعد كده؟', 'لفّوا الطربوش للراجل ده']],
  win: ['كسبت يا معلّم!', 'اتعلّموا منه!', 'سكّت الكل!'], lose: ['خيرها في غيرها', 'دورك الجاي عليه', 'خليهاله المرة دي'], draw: ['تعادل! ولا غالب ولا مغلوب'],
  tips: ['دوس في أي حتة ع البلاطة: فوق، تحت، مش فارقة.', 'عايز المزيكا تطلع من صباعك إنت؟ الاختيار ده في الإعدادات.', 'البلاطة الطويلة: دوس وثبّت لحد ما تخلص.', 'خليك ماشي على نفس الإيقاع عشان تاخد «عظمة».', 'عندك أغنية بتحبها؟ هاتها من موبايلك من صفحة الأغاني.', 'سماعة البلوتوث بتأخّر الصوت عن إيدك. سماعة الموبايل أسرع.', 'لما عدّاد السلطنة يتملي، كل حاجة بتتحسب باتنين.', 'غيّر العازف من صفحة الأغنية.. نفس اللحن بروح تانية.', 'البلاطة اللي عليها فكّة بتنزل في جيبك على طول.', 'إيدين اتنين أحسن من إيد، وصباعين أحسن من صباع.', 'خلّص الدور، والدنيا تليّل والأغنية تجري.', 'طلّع الموبايل من الصامت.. اللعبة دي بتتسمع.'],
  coach: { tap: 'دوس في أي حتة ع البلاطة', hold: 'الطويلة: دوس وثبّت', pair: 'اتنين مع بعض: بإيديك الاتنين', coin: 'دي عليها فكّة!', tabla: 'دقّة طبلة ليك إنت', bomb: 'القرن الأحمر شطّة.. متلمسوش' },
};
const AD = '٠١٢٣٤٥٦٧٨٩';
G.ar = n => String(n).replace(/\d/g, d => AD[d]).replace(/\./g, '٫');
G.arn = n => G.ar(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
G.pick = (a, r) => a[Math.floor((r == null ? Math.random() : r) * a.length) % a.length];
G.song = id => G.SONGS.find(s => s.id === id) || (G.MY || []).find(s => s.id === id);
/* a day number and the deterministic plan of a day */
G.today = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); };
G.daily = day => { const r = G.rnd(day * 7919 + 13), S = G.SONGS, wk = ((day % 7) + 7) % 7, m1 = Object.keys(G.MODS).filter(k => k !== 'tabl' || wk === 4), a = m1.splice(Math.floor(r() * m1.length), 1)[0], b = wk > 3 ? m1[Math.floor(r() * m1.length)] : null, clash = (x, y) => x && y && ((x === 'dark' && y === 'sarab') || (x === 'sarab' && y === 'dark') || (x === 'dark' && y === 'khamsin') || (x === 'khamsin' && y === 'dark')); return { day, song: S[Math.floor(r() * S.length)].id, lv: wk < 2 ? 1 : wk < 6 ? 1 + Math.floor(r() * 2) : 2, mods: [a, ...(b && !clash(a, b) ? [b] : [])], reward: 40 + wk * 5 }; };
G.dayMissions = day => { const r = G.rnd(day * 104729 + 5), a = G.MISSIONS.slice(), o = []; for (let i = 0; i < 3; i++) { const m = a.splice(Math.floor(r() * a.length), 1)[0], k = Math.floor(r() * 3); o.push({ id: m.id, n: m.n[k], c: m.c + k * 10, t: m.t(m.n[k]) }); } return o; };
})(window.WN = window.WN || {});
