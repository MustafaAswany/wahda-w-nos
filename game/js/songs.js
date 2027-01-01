/* واحدة ونص: the song book.
   Notation: note[:length] with length in sixteenths (fractions allowed), "-" is a rest, "|" checks the bar.
   Accidentals: # sharp, b flat, q quarter-flat, t quarter-sharp (the real maqam tones).
   Every melody here is either public domain (composer died before 1925 / traditional) or written for this game. */
(function (G) {
'use strict';
const x2 = s => s + ' ' + s;
const oct = (s, n) => s.replace(/([A-G][#bqt]?)(\d)/g, (_, a, o) => a + (+o + n));

/* ---------- تراث ---------- */
const helwa = `D4 G4 F#4 G4 A4:4 Bb4 A4 | G4:4 A4 G4 F#4:4 G4 F#4 | Eb4:4 F#4 Eb4 D4:4 -:4 | D4 G4 F#4 G4 A4:4 A4:4 |
A4 A4 D5:4 A4:4 A4:4 | Bb4 A4 G4 A4 Bb4:3 A4:1 Bb4:4 | Bb4 Bb4:4 A4 Bb4:4 Bb4 A4 | Bb4:4 C5 Bb4 A4:4 A4 G4 |
A4 A4 Bb4 A4 G4:4 G4 F#4 | G4:4 A4 G4 F#4:4 F#4 Eb4 | F#4 F#4 G4 F#4 Eb4:4 Eb4 D4 | Eb4:4 F#4 Eb4 D4:4 -:4 |
- G4 G4 F#4 G4:6 G4 | A4 G4 F#4 Eb4 F#4:4 -:4 | D4 F#4:4 F#4 F#4:4 F#4:4 | G4 F#4 Eb4 D4 Eb4:4 -:4 |
D4 Eb4:4 D4 Eb4 F#4 G4 F#4 | F#4 Eb4 Eb4 D4 Eb4 D4 C4:4 | C4 Eb4:4 D4 Eb4 F#4 G4 F#4 | F#4 Eb4 Eb4 D4 D4:4 -:4 |
A4 A4:4 A4 A4 G4 F#4 G4 | A4 Bb4 A4 G4 A4 G4 F#4:4 | A4 A4:4 A4 A4 G4 F#4 G4 | A4 Bb4 A4 G4 A4 G4 F#4:4 |
G4 G4:4 G4 G4:4 G4:4 | A4 G4 F#4 Eb4 F#4:6 G4:4 Eb4 C4 D4 Eb4:4 G4 F#4 | F#4 Eb4 Eb4 D4 D4:4 -:4 |`;

const mahlaC = `-:4 E5:4 D5:4 C5:4 | D5 E5 D5 C5 C5 B4 C5:4 | G4:4 C5:4 D5:4 E5:4 | D5:4 C5 E5 D5:8 |
C5:4 C5 D5 E5 F5 E5 D5 | D5:1 C5:1 D5:1 E5:1 D5 C5 C5:4 G4:4 | G5:4 G5 F5 E5:4 E5 D5 | D5:1 C5:1 D5:1 E5:1 D5 C5 C5:8 |`;
const mahlaV = `-:4 E5 F5 G5 F5 E5 F5 | G5 F5 E5 F5 G5:4 C5:4 | C5:4 A5:4 A5:4 G5:4 | F5:3 G5:1 E5 F5 G5:8 |
-:4 F5 G5 A5 G5 F5 E5 | G5 F5 E5 D5 F5 E5 D5:4 | -:4 C5 D5 E5:1 D5:1 E5:1 F5:1 E5 D5 | D5:1 C5:1 D5:1 E5:1 D5 C5 C5:8 |`;

const lamA = `G4:4 A4:1 Bb4:1 C5:1 Bb4:1 Bb4:1 A4:1 A4:1 G4:1 G4:1 F#4:1 G4:4 D4 | G4:4 A4:1 Bb4:1 C5:1 Bb4:1 Bb4:1 A4:1 A4:1 G4:1 G4:1 F#4:1 G4:4 A4:1 Bb4:1 |
C5:4 D5 Bb4:3 A4:1 A4:1 G4:1 G4:1 F#4:1 G4:4 A4 | F#4:4 G4 Eb4:3 D4:1 Eb4:1 D4:1 Eb4:1 F#4:1 D4:4 Eb4:1 D4:1 | C4:4 D4:1 C4:1 Bb3:3 A3:1 A3:1 G3:1 G3:1 F#3:1 G3:4 D4 |`;
const lamB = `G4:4 A4:1 Bb4:1 C5:1 Bb4:1 Bb4:1 A4:1 A4:1 G4:1 F#4:1 A4:1 G4:4 D4 | G4:4 A4:1 Bb4:1 C5:1 Bb4:1 Bb4:1 A4:1 A4:1 G4:1 F#4:1 A4:1 G4:4 Bb4 |
Bb4:4 Bb4 Bb4:4 C5:1 Bb4:1 A4:1 C5:1 Bb4:4 C5 | D5:4 C5 D5:1 C5:1 C5:1 Bb4:1 Bb4:1 A4:1 G4:1 Bb4:1 A4:4 G4:1 A4:1 | Bb4:4 Bb4 Bb4:4 C5:1 Bb4:1 A4:1 C5:1 Bb4:4 A4:1 Bb4:1 |
C5:4 D5 Bb4:3 A4:1 A4:1 G4:1 G4:1 F#4:1 G4:4 A4 | F#4:4 G4 Eb4:3 D4:1 Eb4:1 D4:1 Eb4:1 F#4:1 D4:4 Eb4:1 D4:1 | C4:4 D4:1 C4:1 Bb3:3 A3:1 A3:1 G3:1 G3:1 F#3:1 G3:6 |`;

/* زوروني كل سنة مرة */
const zoB = `F#4:4 A4:6 G4:4 F#4 | E4:6 F#4:1 G4:1 A4 G4 F#4 E4 | D4:4 G4:4 G4:4 - D4 | G4:4 B4:6 A4:4 G4 | F#4:4 A4:6 G4:4 F#4 | G4:1 F#4:1 E4:1 F#4:1 E4 F#4:1 G4:1 A4 G4 F#4 E4 | D4:4 B4:6 A4:4 G4 | G4:4 D4 E5:4 D5:4 C5 | `;
const zo = k => `G4:4 B4:6 A4:4 G4 | ${zoB}B4:4 A4:4 ${k ? 'G4:8' : 'G4:6 D4'} |`;
/* سالمة يا سلامة */
const saR = `D4:8 | D4:4 D4:4 | C4:4 D4:4 | D4:4 C4 Bq3 | C4 D4 C4 Bq3 | C4 D4 C4 Bq3 | C4:4 D4:4 | D4:4 G3:4 |`;
const saV = `D4:8 | D4:4 D4:4 | C4:4 D4:4 | D4:4 D5:4 | D5:4 D5:4 | E5 D5 D5:4 | D5:4 E5 D5 | D5:4 C5:4 | D5 C5 C5 Bq4 | C5 Bq4 Bq4 A4 | G4:4 G4:4 | D4 D5 D5 D5 | E5:4 D5:4 | - D5 D5 D5 | E5 D5 D5 C5 | D5 C5 C5 Bq4 |
C5 Bq4 Bq4 A4 | Bq4 A4 A4 G4 | G4 G4 D4:4 | - C5 D5:4 | Bq4:4 C5:4 | A4:4 Bq4:4 | G4:4 D5:4 | Bq4:4 C5:4 | A4:4 Bq4:4 | G4:4 A4:4 | F4:4 G4:4 | Eq4:4 F4 Eq4 | G4 F4 Eq4 D4 |`;
const saRc = 'D5 D5 C5/D5 D5/G5 C5 G5 C5/D5 D5/G5 ', saVc = 'D5 D5 C5/D5 D5 D5 C5/D5 D5 D5/F F/G5 G5/F Gm D5 C5/D5 D5 C5 F/G5 G5/F G5 G5/D5 D5 G5/C5 F/G5 G5/D5 G5/C5 F/G5 G5/F F/G5 C5 G5/D5 ';
/* أهو ده اللي صار */
const ahA = `A3:4 G4 A4 G4:4 A4:4 | - A4:4 C5 Bb4 A4 G4 F4 | E4 D4 C4 D4 E4:1 F4:1 E4:1 D4:1 E4:4 | D4 E4:4 F4 G4 E4:1 F4:1 G4:4 | A4 G4:4 F4 E4:4 C4 D4 | E4 C4:4 D4 C4 Bb3 Bb3 A3 |`;
const ahB = `A4:4 D4:1 G4:2 G4:1 A4:4 A4:4 | A4:4 G4 C5 Bb4 A4 A4:4 | -:3 A4:3 A4:2 G4:1 F4:3 F4:4 | C4:4 F4:1 F4:2 E4:1 G4:4 F4:4 |`;
const ahC = `- E4:4 F4 G4:6 G4 | G4 G4 F4 G4 A4:4 A4:4 | C5 Bb4 A4 G4 F4 E4 C4 D4 | E4:4 C4 D4 C4 Bb3 Bb3 A3 | A3:4 -:12 |`;
const ahAc = 'Dm:4/C:4/Gm:4/Dm:4 F:8/Bb:4/Dm:4 C:8/A5:8 Bb:8/C:8 Dm:4/Gm:4/C:8 C:8/Gm:6/A5:2 ', ahBc = 'Dm F:6/Gm:6/Dm:4 F/Bb F:8/C:4/F:4 ';
/* خفيف الروح */
const khE = `E4 Ft4:4 G4 A4:6 G4:4 E4:4 C4 D4:4 E4:2/3 D4:2/3 C4:2/3 D4:4 Bq3:4 D4 C4:4 Bq3 A3 | `, khF = khE.replace('Ft4:4', 'F4:4'), khP = `A3:4 - D4 G4:4 Ft4 G4 | `;
const khR = `A4:4 A4 A4:1 Bq4:1 G4:4 C5:4 | Bq4 Bq4:4 A4 G4 Ft4 G4:1 Ft4:1 E4:1 Ft4:1 | ${khE}`;
const khV = `A4:4 - A4 Ft4 G4 A4:4 | - A4:4 Bq4 G4 Ft4:1 E4:1 D4 C5:4 C5 Bq4 C5 Bq4:4 A4 Bq4:4 A4 G4 A4 G4 Ft4 E4 G4:1 A4:1 | F4:3 E4:1 D4 D5 D5 Bq4 C5:1 A4:1 Bq4:1 G4:1 | `;
const khafif = `-:6 D4 G4:4 Ft4 G4 | ${khR}${khP}${khR}A3:4 - A4 Ft4 G4 A4:1 Bq4:1 A4:1 G4:1 | ${khV}${khV}A4:4 - A4 Ft4 G4 A4 A4:4 A4:4 A4:1 Bq4:1 G4:4 C5:6 Bq4:4 A4 G4 Ft4 G4:1 Ft4:1 E4:1 Ft4:1 | ${khF}${khP}${khR}A3:4 -:12 |`;
const khEc = 'A5 C5/D5 G5:8/C5:4/A5:4 ', khRc = 'A5:8/G5:4/C5:4 G5/D5 ' + khEc, khVc = 'A5/D5 A5:6/G5:4/D5:4/C5:2 C5/G5 G5:8/D5:4/A5:4 Dm/G5 ', khafC = 'D5/G5 ' + khRc + 'A5/G5 ' + khRc + 'A5/D5 ' + khVc + khVc + 'A5/D5 A5:8/G5:4/C5:4 G5/D5 ' + khEc + 'A5/G5 ' + khRc + 'A5';
/* شد الحزام: two bars of the song are longer than the others */
const shA = `- C#5 A#4 G4 | F#4 E4 F#4 G4 | A#4 B4 A#4 G4 | F#4:8 |`;
const shd = `${shA} ${shA} - B4 B4 B4 | A#4 B4 C#5:4 | C#5 D5 C#5 B4 | A#4 B4 C#5:4 | - C#5 A#4 G4 | F#4 E4 F#4 G4 | A#4 B4 C#5:3 A#4:1 B4:3 G4:1 |
F#4 F#4 B4 C#5 | D5 C#5 B4 A#4 | B4:16 | - D5 C#5 B4 | B4 A#4 G4 F#4 | E4:16 | - E5 D5 C#5 | B4 A#4 G4 A#4 | B4:16 | - D5 C#5 B4 | B4 A#4 G4 F#4 | E4:16 | E4:4 F#4 F#4 | G4 G4 A#4 A#4 | B4 B4 C#5 D5 | E5 D5 C#5 A#4 | B4:4 F#5:4 | D5 E5 C#5 D5 | B4 C#5 A#4 B4 | G4 A#4 F#4 F#4 | G4:3 F#4:1 E4 E4:1 E4:1 | G4:4 F#4 G4 A#4 B4 |`;
const shAc = 'F#:6/G:2 F# F#:6/G:2 F# ', shc = shAc + shAc + 'Bm F# Bm F# F#:6/G:2 F# F#:8/G:4 F#/Bm Bm:6/F#:2 Bm Bm Bm Em:6/F#:2 Em Em Em Em:6/F#:2 Bm Bm Bm Em:6/F#:2 Em Em Em/F# G/F# Bm Em/F# Bm Bm Bm:4/F#:2/Bm:2 G/F# Em G:4/F#:6/G:2';
/* آه يا زين */
const zeA = k => `G4:12 E4 F4 | G4:12 E4 F4 | G4 Ab4 G4 F4 G4 Ab4 G4 F4 | E4:12 Ab4 G4 | F4:12 E4 F4 | G4 Ab4 G4 F4 E4 Db4 C4:4 | G4 F4 F4 E4 E4 Db4 Db4 C4 | C4:12 E4 F4 | G4 Ab4 G4 F4 E4 Db4 C4:4 | G4 F4 F4 E4 E4 Db4 Db4 C4 | C4:12 ${k ? '-:4' : 'E4 F4'} |`;
const zeC = 'C C C/Fm C:12/Fm:4 Fm:12/C:4 Fm/C C/Bbm C Fm/C C/Bbm C ';
/* بفتة هندي */
const baB = `G4:4 G4:4 Ab4:4 F4:4 | F4:4 F4:4 G4:4 Eb4:4 | Eb4:4 Eb4:4 F4:4 Eb4:4 | `, baA = `C5:4 C5:4 G4:4 G4:4 | C5:4 C5:4 G4:4 G4:4 | G4:4 G4:4 Ab4:4 C5:4 | B4:4 Ab4:4 G4:8 | ${baB}D4:4 C4:4 G4:8 | ${baB}D4:4 C4:4 C4:8 |`;
const baC = 'Cm Cm Cm/Fm G/Cm Cm/Fm G7/Cm Cm/Fm G/Cm Cm/Fm G7/Cm Cm/Fm G/Cm ';
/* البنت الشلبية */
const biB = `G4 F4:1 Eb4:1 G4:1 F4:1 Eb4:1 D4:1 | C4 D4:1 Eb4:1 F4:1 Eb4:1 Eb4:1 D4:1 | `, biA = `- G4 G4 G4 | Ab4:1 G4:1 F4:1 Ab4:1 G4:4 | - G4 Ab4 C5 | B4:1 Ab4:1 Ab4:1 G4:1 F4:4 | - Ab4:1 G4:1 Ab4 G4:1 F4:1 | ${biB}D4:1 C4:1 C4:1 B3:1 C4:1 D4:1 Eb4:1 F4:1 | G4 Ab4:1 G4:1 Ab4 G4:1 F4:1 | ${biB}D4:1 C4:1 C4:1 B3:1 C4:4 |`;
const biC = 'Cm Fm/Cm Cm/Fm G/Fm Fm Cm/G Cm/Fm G/Cm Cm/Fm Cm/G Cm/Fm G/Cm ';

/* ---------- الخواجة في مصر ---------- */
const joyA = `B4:4 B4:4 C5:4 D5:4 | D5:4 C5:4 B4:4 A4:4 | G4:4 G4:4 A4:4 B4:4 | `, joy1 = `B4:6 A4 A4:8 |`, joy2 = `A4:6 G4 G4:8 |`;
const joyB = `A4:4 A4:4 B4:4 G4:4 | A4:4 B4 C5 B4:4 G4:4 | A4:4 B4 C5 B4:4 A4:4 | G4:4 A4:4 D4:8 |`;
const joyV = `B4 C5 B4 A4 C5 B4 D5 C5 | D5 E5 C5 D5 B4 C5 A4 B4 | G4 A4 G4 F#4 A4 G4 B4 A4 | `, joyV1 = `B4 C5 B4 A4 A4:8 |`, joyV2 = `A4 B4 A4 G4 G4:8 |`;
const joyW = `A4 B4 A4 G#4 B4 A4 G4 F#4 | A4:4 B4 C5 B4 C5 G4 A4 | A4:4 B4 C5 B4 C5 A4 B4 | G4 B4 A4 C5 D4:8 |`;

const ronA = `C5 - D5:1 C5:1 B4:1 C5:1 | E5 - F5:1 E5:1 D#5:1 E5:1 | B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1 | C6:4 A5 C6 | B5 A5 G5 A5 | B5 A5 G5 A5 | B5 A5 G5 F#5 | `;
const ronP = `B4:1 A4:1 G#4:1 A4:1 |`;
const ronB = `G5 G5 A5:1 G5:1 F5:1 E5:1 | D5:4 E5 F5 | G5 G5 A5:1 G5:1 F5:1 E5:1 | D5:4 C5 D5 | E5 E5 F5:1 E5:1 D5:1 C5:1 | B4:4 C5 D5 | E5 E5 F5:1 E5:1 D5:1 C5:1 | B4:4 ${ronP}`;
const ronE = `C5 - D5:1 C5:1 B4:1 C5:1 | E5 - F5:1 E5:1 D#5:1 E5:1 | B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1 | C6:4 A5 B5 | C6 B5 A5 G#5 | A5 E5 F5 D5 | C5:4 B4:3 A4:1 | A4:4 `;
const ronC = `C#6:4 A5 B5 | C#6 B5 A5 G#5 | F#5 G#5 A5 B5 | G#5 E5 A5 B5 | C#6:4 A5 B5 | C#6 B5 A5 G#5 | F#5 B5 G#5 E5 | A5:4 `;

const eliT = `E5 D#5 E5 B4 D5 C5 | A4:2 - C4 E4 A4 | B4:2 - E4 G#4 B4 | C5:2 - E4 E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4:2 - C4 E4 A4 | B4:2 - E4 C5 B4 | `;
const eliM = `E5:3 G4 F5 E5 | D5:3 F4 E5 D5 | C5:3 E4 D5 C5 | B4:2 - E4 E5 - | - E5 E6 -:2 D#5 | E5 -:2 D#5 E5 D#5 |`;

const canon = `F#5:4 E5:4 D5:4 C#5:4 | B4:4 A4:4 B4:4 C#5:4 | D5:4 C#5:4 B4:4 A4:4 | G4:4 F#4:4 G4:4 E4:4 |
D4 F#4 A4 G4 F#4 D4 F#4 E4 | D4 B3 D4 A4 G4 B4 A4 G4 | F#4 D4 E4 C#5 D5 F#5 A5 A4 | B4 G4 A4 F#4 D4 D5 D5:3 C#5:1 |
D5:1 C#5:1 D5:1 D4:1 C#4:1 A4:1 E4:1 F#4:1 D4:1 D5:1 C#5:1 B4:1 C#5:1 F#5:1 A5:1 B5:1 | G5:1 F#5:1 E5:1 G5:1 F#5:1 E5:1 D5:1 C#5:1 B4:1 A4:1 G4:1 F#4:1 E4:1 G4:1 F#4:1 E4:1 |
D4:1 E4:1 F#4:1 G4:1 A4:1 E4:1 A4:1 G4:1 F#4:1 B4:1 A4:1 G4:1 A4:1 G4:1 F#4:1 E4:1 | D4:1 B3:1 B4:1 C#5:1 D5:1 C#5:1 B4:1 A4:1 G4:1 F#4:1 E4:1 B4:1 A4:1 B4:1 A4:1 G4:1 |`;
const canonF = `A5 F#5:1 G5:1 A5 F#5:1 G5:1 A5:1 A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 G5:1 | F#5 D5:1 E5:1 F#5 F#4:1 G4:1 A4:1 B4:1 A4:1 G4:1 A4:1 F#4:1 G4:1 A4:1 |
G4 B4:1 A4:1 G4 F#4:1 E4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 | G4 B4:1 A4:1 B4 C#5:1 D5:1 A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 G5:1 A5:1 |`;

/* Bach: five voices per half bar, broken 1 2 3 4 5 3 4 5 */
const bachH = `C4 E4 G4 C5 E5,C4 D4 A4 D5 F5,B3 D4 G4 D5 F5,C4 E4 G4 C5 E5,C4 E4 A4 E5 A5,C4 D4 F#4 A4 D5,B3 D4 G4 D5 G5,B3 C4 E4 G4 C5,A3 C4 E4 G4 C5,D3 A3 D4 F#4 C5,G3 B3 D4 G4 B4,G3 Bb3 E4 G4 C#5,F3 A3 D4 A4 D5,F3 Ab3 D4 F4 B4,E3 G3 C4 G4 C5,E3 F3 A3 C4 F4,D3 F3 A3 C4 F4,G2 D3 G3 B3 F4,C3 E3 G3 C4 E4,C3 G3 Bb3 C4 E4,F2 F3 A3 C4 E4,F#2 C3 A3 C4 Eb4,Ab2 F3 B3 C4 D4,G2 F3 G3 B3 D4,G2 E3 G3 C4 E4,G2 D3 G3 C4 F4,G2 D3 G3 B3 F4,G2 Eb3 A3 C4 F#4,G2 E3 G3 C4 G4,G2 D3 G3 C4 F4,G2 D3 G3 B3 F4,C3 C3 G3 Bb3 E4,C3 F3 A3 C4 F4,C3 F3 G3 B3 D4`.split(',').map(s => s.split(' '));
const bach = bachH.map((v, i) => [0, 1, 2, 3, 4, 2, 3, 4].map(k => (i > 14 && i < 34 ? oct(v[k], 1) : v[k]) + ':1').join(' ')).join(' | ') + ' | C5:8 |';

const swA = `E5:8 A4 B4 C5 D5 | E5:6 C5 E5:6 C5 | E5:6 A4 C5 A4 F4 C5 | A4:8 - `;
const swB = `E5:3 F5:1 E5 D5 C#5 D5 E5:4 | F5:3 E5:1 D5 C#5 Bb4 C#5 D5:4 | E5 C#5 D5 Bb4 C#5 A4 Bb4 G4 | A4:4 C#5 E5 A5:8 |
E5:3 F5:1 E5 D5 C#5 D5 E5:4 | G5 F5 E5 D5 F5 E5 D5 C#5 | D5 C#5 Bb4 A4 Bb4 C#5 D5 Bb4 | A4:8 -:8 |`;

const kgA = `D4 E4 F4 G4 A4 F4 A4:4 | G#4 E4 G#4:4 G4 Eb4 G4:4 | D4 E4 F4 G4 A4 F4 A4 D5 | C5 A4 F4 A4 C5:8 |`;
const kgB = `A4 B4 C#5 D5 E5 C#5 E5:4 | F5 C#5 F5:4 E5 C#5 E5:4 | A4 B4 C#5 D5 E5 C#5 E5:4 | F5 C#5 F5:4 E5:8 |`;

const ccA = `D5:8 | E5 G5 F#5 E5 | A5:4 A5:4 | A5 B5 F#5 G5 | E5:4 E5:4 | E5 G5 F#5 E5 | D5 D6 C#6 B5 | A5 G5 F#5 E5 |
D5:8 | E5 G5 F#5 E5 | A5:4 A5:4 | A5 B5 F#5 G5 | E5:4 E5:4 | E5 G5 F#5 E5 | D5 A5 E5 F#5 | D5:8 |`;
const ccB = `F#5 F#5:1 F#5:1 F#5 G5 | E5 E5:1 E5:1 E5 F#5 | D5 D5:1 D5:1 D5 E5 | C#5 D5 E5:4 | F#5 F#5:1 F#5:1 F#5 G5 | A5 B5 A5 G5 | F#5 E5 D5 C#5 | D5:4 -:4 |
F#5:1 G5:1 F#5:1 E5:1 D5 F#5 | E5:1 F#5:1 E5:1 D5:1 C#5 E5 | D5:1 E5:1 D5:1 C#5:1 B4 D5 | C#5 D5 E5:4 | F#5:1 G5:1 F#5:1 E5:1 D5 F#5 | A5:1 B5:1 A5:1 G5:1 F#5 A5 | G5 E5 C#5 E5 | D5:4 -:4 |`;

const beI = `E6 D#6 D6 C#6 D6 C#6 C6 B5 | C6 B5 Bb5 A5 G#5 G5 F#5 F5 | E5 D#5 D5 C#5 D5 C#5 C5 B4 | C5 B4 Bb4 A4 G#4 G4 F#4 F4 |
E4 D#4 D4 C#4 D4 C#4 C4 B3 | E4 D#4 D4 C#4 D4 C#4 C4 B3 | E4 D#4 D4 C#4 C4 F4 E4 D#4 | E4 D#4 D4 C#4 C4 C#4 D4 D#4 |`;
const beT = `E5 D#5 D5 C#5 C5 F5 E5 D#5 | E5 D#5 D5 C#5 C5 C#5 D5 D#5 | E5 D#5 D5 C#5 C5 F5 E5 D#5 | E5 D#5 D5 C#5 C5 C#5 D5 D#5 |
E5 D#5 D5 C#5 D5 C#5 C5 B4 | C5 C#5 D5 D#5 E5 F5 E5 D#5 | E5 D#5 D5 C#5 D5 C#5 C5 B4 | C5 C#5 D5 D#5 E5 F#5 G5 G#5 |`;
const beU = `A5 G#5 G5 F#5 F5 Bb5 A5 G#5 | A5 G#5 G5 F#5 F5 F#5 G5 G#5 | A5 G#5 G5 F#5 F5 Bb5 A5 G#5 | A5 G#5 G5 F#5 F5 F#5 G5 G#5 |
A5 G#5 G5 F#5 G5 F#5 F5 E5 | F5 F#5 G5 G#5 A5 Bb5 A5 G#5 | A5 G#5 G5 F#5 G5 F#5 F5 E5 | F5 F#5 G5 G#5 A5 G#5 A5 B5 |`;
const beZ = `A5 Bb5 A5 G#5 A5 Bb5 A5 G#5 | A5 Bb5 A5 G#5 A5 Bb5 A5 G#5 | A5 G#5 G5 F#5 F5 E5 Eb5 D5 | C#5 C5 B4 Bb4 A4 G#4 G4 F#4 |
E4 F4 F#4 G4 G#4 A4 Bb4 B4 | C5 C#5 D5 D#5 E5 F5 F#5 G5 | G#5 A5 Bb5 B5 C6 C#6 D6 D#6 | E6:4 E5:4 |`;

const jin = `B4:4 B4:4 B4:8 | B4:4 B4:4 B4:8 | B4:4 D5:4 G4:6 A4 | B4:8 D5 E5 D5 B4 | C5:4 C5:4 C5:6 C5 | C5:4 B4:4 B4:4 B4 B4 | B4:4 A4:4 A4:4 B4:4 | A4:8 D5:8 |
B4:4 B4:4 B4:8 | B4:4 B4:4 B4:8 | B4:4 D5:4 G4:6 A4 | B4:8 D5 E5 D5 B4 | C5:4 C5:4 C5:6 C5 | C5:4 B4:4 B4:4 B4 B4 | D5:4 D5:4 C5:4 A4:4 | G4:8 B4 A4 G4 E4 |
D4:4 B4:4 A4:4 G4:4 | D4:8 E4 D4 D4 D4 | D4:4 B4:4 A4:4 G4:4 | E4:8 G4 E4 G4 A4 | E4:4 C5:4 B4:4 A4:4 | F#4:8 A4 F#4 A4 C5 | D5:4 D5:4 C5:4 A4:4 | B4:8 D5 B4 A4 G4 |
D4:4 B4:4 A4:4 G4:4 | D4:8 E4 D4 E4 D4 | D4:4 B4:4 A4:4 G4:4 | E4:8 -:4 E4:4 | E4:4 C5:4 B4:4 A4:4 | D5:4 D5:4 D5:4 D5:4 | E5:4 D5:4 C5:4 A4:4 | G4:8 D5:8 |`;

const T = (...g) => g.map(s => { const [n, k] = s.split('*'); const [a, b, c] = n.split(','); return `${a}:4/3 ${b}:4/3 ${c}:4/3 `.repeat(+k || 1); }).join('') + '| ';
const moon1 = T('G#3,C#4,E4*4') + T('G#3,C#4,E4*4') + T('A3,C#4,E4*2', 'A3,D4,F#4*2') + T('G#3,C4,F#4', 'G#3,C#4,E4', 'G#3,C#4,D#4', 'F#3,C4,D#4');
const moon2 = T('E3,G#3,C#4', 'G#3,C#4,E4*3') + T('G#3,D#4,F#4*4') + T('G#3,C#4,E4*2', 'A3,C#4,F#4*2') + T('G#3,B3,E4*2', 'A3,B3,D#4*2') + T('G#3,B3,E4*4') + T('A3,C#4,E4*2', 'A3,C#4,F#4*2') + T('G#3,C4,F#4*2', 'G#3,C4,D#4*2') + T('G#3,C#4,E4*3', 'E4,C#4,G#3');
const moonMel = `-:64 -:12 G#4:3 G#4:1 G#4:12 G#4:3 G#4:1 G#4:8 A4:8 G#4:8 F#4:4 B4:4 E4:16 A4:8 F#4:8 G#4:8 F#4:4 D#4:4 C#4:16`;

const spP = `G#5 G#5 G#5 F#5:1 E5:1 B5:6 B5:1 A5:1 | G#5 G#5 G#5 F#5:1 E5:1 B5:6 B5:1 A5:1 | G#5 A5:1 B5:1 A5 G#5 F#5 D#5 B4 E5 |`;
const spR = `B5 A5:1 G#5:1 A5 B5 C#6 B5:4 E5 | B5 A5:1 G#5:1 A5 B5 C#6 B5:4 E5 | C#6 B5 A5 G#5 F#5:1 E5:1 F#5:3 E5:1 E5:8 -:8 `;
const spV = `B5:1 C#6:1 B5:1 C#6:1 B5:4 G#5:1 A5:1 G#5:1 A5:1 G#5:4 | E5:1 G#5:1 B5:1 G#5:1 E5:1 G#5:1 B5:1 G#5:1 F#5:1 A5:1 C#6:1 A5:1 F#5:1 A5:1 C#6:1 A5:1 | B5:1 C#6:1 B5:1 C#6:1 B5:4 G#5:1 A5:1 G#5:1 A5:1 G#5:4 | B5:1 A5:1 G#5:1 F#5:1 E5:1 F#5:1 G#5:1 A5:1 B5:4 - E5 |`;

const teP = `B4 B4:1 B4:1 B4 B4:1 B4:1 | B4 E5 F#5 G#5 | B4 B4:1 B4:1 B4 B4:1 B4:1 | E5 G#5:1 G#5:1 F#5 D#5 | B4 B4:1 B4:1 B4 B4:1 B4:1 | B4 E5 F#5 G#5 | E5:1 G#5:1 B5:3 A5:1 G#5:1 F#5:1 | E5 G#5 E5 `;
const teQ = `C#5 C#5:1 C#5:1 C#5 C#5:1 C#5:1 | C#5 E5 F#5 G#5 | A5 G#5:1 F#5:1 G#5 F#5:1 E5:1 | F#5 E5:1 D#5:1 E5 B4:1 B4:1 | C#5 C#5:1 C#5:1 C#5 C#5:1 C#5:1 | C#5 E5 F#5 G#5 | B5 A5:1 G#5:1 A5 G#5:1 F#5:1 | E5:4 - B4:1 B4:1 |`;
const teM = `E5:4 F5:1 E5:1 D5:1 E5:1 | F5:4 G#5:1 F5:1 E5:1 F5:1 | G#5 A5 G#5:1 F5:1 E5 | F5:1 E5:1 D5:1 C5:1 B4:4 | E5:4 F5:1 E5:1 D5:1 E5:1 | F5:4 G#5:1 F5:1 E5:1 F5:1 | B5 A5:1 G#5:1 A5 G#5:1 F5:1 | E5:4 - B4:1 B4:1 |`;
const teU = `B4:1 B4:1 |`;

const enA = `E5:1 C6 E5:1 C6 E5:1 C6:6 C6:1 D6:1 D#6:1 | E6:1 C6:1 D6:1 E6 B5:1 D6 C6:6 D5:1 D#5:1 | E5:1 C6 E5:1 C6 E5:1 C6:7 A5:1 G5:1 | F#5:1 A5:1 C6:1 E6 D6:1 C6:1 A5:1 D6:6 D5:1 D#5:1 |
E5:1 C6 E5:1 C6 E5:1 C6:6 C6:1 D6:1 D#6:1 | E6:1 C6:1 D6:1 E6 B5:1 D6 C6:6 C6:1 D6:1 | E6:1 C6:1 D6:1 E6 C6:1 D6:1 C6:1 E6:1 C6:1 D6:1 E6 C6:1 D6:1 C6:1 | E6:1 C6:1 D6:1 E6 B5:1 D6 C6:6 `;
const enB = `G5:1 Ab5:1 G5:1 F5 E5:1 F5 G5:6 F5:1 G5:1 | Ab5:1 G5:1 F5:1 E5 Db5:1 E5 F5:6 E5:1 F5:1 | G5:1 F5:1 E5:1 Db5 E5:1 F5 G5:4 Ab5 G5 | F5:1 E5:1 Db5:1 C5 B4:1 Db5 C5:6 `;

const caA = `C5:4/3 C5:4/3 C5:4/3 B4 Bb4 | A4:3 A4:1 Ab4 G4 | F4 E4:1 F4:1 G4 F4 | E4:4 D5 C#5 | C5:4/3 C5:4/3 C5:4/3 B4 Bb4 | A4:3 A4:1 G4 F4 | E4 D4:1 E4:1 F4 E4 | D4:4 `;
const caB = `F#4:3 A4:1 F#4 E4 | D4:3 E4:1 F#4 G4 | A4:1 A4:1 A4:1 A4:1 B4 A4 | G4:3 B4:1 E4 F#4 | G4:3 B4:1 G4 F#4 | E4:3 F#4:1 G4 A4 | B4:1 B4:1 B4:1 B4:1 C#5 B4 | A4:4 `;

const aiT = (a, b, c) => `${a}:4/3 ${b}:4/3 ${c}:4/3`;
const aiA = `Ab4:12 ${aiT('Bb4', 'Eb4', 'Bb4')} | C5:4 C5:4 C5:4 ${aiT('C5', 'Db5', 'Ab4')} | C5:6 Bb4 Ab4:4 -:4 | Bb4 C5 C5:3 Bb4:1 Ab4 - Bb4:3 C5:1 | C5:4 Bb4:3 C5:1 C5:4 `;
const aiB = `Ab4:12 ${aiT('Ab4', 'Eb4', 'Ab4')} | Bb4:3 Eb4:1 Eb4:8 ${aiT('Ab4', 'Eb4', 'Ab4')} | Bb4:3 Eb4:1 Eb4:8 ${aiT('Ab4', 'Eb4', 'Ab4')} | Bb4:3 Eb5:1 Eb5:7 Bb4:1 Bb4:7 Eb4:1 Eb4:3 Eb4:1 Eb4:3 Eb4:1 Eb4:3 Eb4:1 |`;
const aiC = `B4:12 ${aiT('C#5', 'F#4', 'C#5')} | D#5:4 D#5:4 D#5:4 ${aiT('D#5', 'E5', 'B4')} | D#5:6 C#5 B4:4 -:4 | C#5 D#5 D#5:3 C#5:1 B4 - C#5:3 D#5:1 | D#5:4 C#5:3 D#5:1 D#5:4 `;

/* ---------- بلدي أوي (originals) ---------- */
const mhH = `D5 D5:1 Eb5:1 D5 C5:1 D5:1 Eb5 D5:1 C5:1 Bb4 A4 | Bb4 Bb4:1 C5:1 Bb4 A4:1 Bb4:1 C5 Bb4:1 A4:1 G4 F#4 | G4 A4:1 Bb4:1 A4 G4 F#4 G4:1 A4:1 G4 F#4 | Eb4 F#4 G4 F#4:1 Eb4:1 D4:4 D5:1 D5:1 D5 |`;
const mhV = `D5:3 D5:1 D5 C5 D5 Eb5 D5:4 | C5:3 C5:1 C5 Bb4 C5 D5 C5:4 | Bb4:3 Bb4:1 Bb4 A4 Bb4 C5 Bb4:4 | A4 G4 F#4 G4 A4:4 A4:1 A4:1 A4 |`;
const mhW = `D5:3 D5:1 D5 C5 D5 Eb5 F#5:4 | G5 F#5 Eb5 D5 C5 D5 Eb5:4 | D5 C5 Bb4 A4 Bb4 C5 D5 Bb4 | A4 G4:1 F#4:1 G4 F#4:1 Eb4:1 D4:4 D4:1 D4:1 D4 |`;
const mhR = `D4:1 D4:1 D4 F#4 D4 G4 D4 A4 G4:1 F#4:1 | D4:1 D4:1 D4 F#4 D4 Bb4 A4 G4 F#4 | D4:1 D4:1 D4 F#4 D4 G4 D4 A4 Bb4:1 C5:1 | D5 C5:1 Bb4:1 A4 G4:1 F#4:1 G4 F#4:1 Eb4:1 D4:4 |`;

const as1 = `G4 A4 B4:4 A4 G4 A4:4 | E4 G4 A4:4 G4 E4 D4:4 | G4 A4 B4:4 D5 B4 A4:4 | G4 E4 G4:4 G4:8 |`;
const as2 = `D5:3 B4:1 D5 E5 D5 B4 A4:4 | B4:3 A4:1 G4 A4 B4 A4 G4:4 | E4 G4 A4 B4 A4 G4 E4 D4 | E4 G4 A4 G4 G4:8 |`;
const as3 = `- D5 D5 E5 D5:4 B4:4 | - B4 B4 D5 B4:4 A4:4 | - A4 A4 B4 A4 G4 E4 G4 | D4 E4 G4 A4 G4:8 |`;
const as4 = `E5:4 D5 E5 G5 E5 D5:4 | D5:4 B4 D5 E5 D5 B4:4 | A4 B4 D5 B4 A4 G4 E4 G4 | A4 G4 E4 D4 G4:8 |`;

const ss1 = `D4 F4 G4 F4 G4 A4 G4:4 | F4 G4 F4 Eq4 F4 Eq4 D4:4 | D4 F4 G4 F4 G4 A4 Bb4 A4 | G4 F4 Eq4 F4 D4:8 |`;
const ss2 = `A4 A4:1 A4:1 A4 G4 A4 Bb4 A4 G4 | G4 G4:1 G4:1 G4 F4 G4 A4 G4 F4 | F4 F4:1 F4:1 F4 Eq4 F4 G4 F4 Eq4 | D4 Eq4 F4 Eq4 D4:4 -:4 |`;
const ss3 = `D5:4 C5 D5 C5 Bb4 A4:4 | C5:4 Bb4 C5 Bb4 A4 G4:4 | A4 Bb4 A4 G4 F4 G4 A4 F4 | G4 F4 Eq4 D4 Eq4:4 D4:4 |`;
const ss4 = `D4:1 D4:1 F4 D4:1 D4:1 G4 D4:1 D4:1 A4 G4 F4 | C4:1 C4:1 Eq4 C4:1 C4:1 F4 C4:1 C4:1 G4 F4 Eq4 | D4:1 D4:1 F4 D4:1 D4:1 G4 D4:1 D4:1 A4 Bb4 A4 | G4 F4 Eq4 F4 D4:8 |`;

const al1 = `C4 D4 Eq4 F4 G4:4 A4 G4 | F4 G4 F4 Eq4 D4:4 Eq4 D4 | C4 Eq4 D4 F4 Eq4 G4 F4 A4 | G4:4 F4:1 Eq4:1 D4 C4:8 |`;
const al2 = `G4:3 A4:1 Bq4 A4 G4 A4 G4 F4 | Eq4:3 F4:1 G4 F4 Eq4 F4 Eq4 D4 | C5 Bq4 A4 G4 A4 G4 F4 Eq4 | D4 F4 Eq4 D4 C4:8 |`;
const al3 = `C5:4 D5 C5 Bq4 C5 A4 Bq4 | C5 D5 Eq5 D5 C5:4 Bq4 A4 | G4 A4 Bq4 C5 D5 C5 Bq4 A4 | G4 A4:1 G4:1 F4 Eq4 D4:4 C4:4 |`;
const al4 = `C5:1 C5:1 Bq4:1 C5:1 D5 C5 Bq4:1 Bq4:1 A4:1 Bq4:1 C5 Bq4 | A4:1 A4:1 G4:1 A4:1 Bq4 A4 G4:1 G4:1 F4:1 G4:1 A4 G4 | F4:1 F4:1 Eq4:1 F4:1 G4 F4 Eq4:1 Eq4:1 D4:1 Eq4:1 F4 Eq4 | D4 F4 Eq4 D4 C4:8 |`;

const sd1 = `D5:4 F5 Eq5 D5:4 C5 D5 | F5 G5 F5 Eq5 D5:8 | G5:4 F5 G5 A5 G5 F5 Eq5 | F5 Eq5 D5 C5 D5:8 |`;
const sd2 = `A5:6 G5:1 A5:1 Bb5 A5 G5:4 | G5:6 F5:1 G5:1 A5 G5 F5:4 | F5 G5 A5 G5 F5 Eq5 D5 Eq5 | F5 Eq5:1 F5:1 Eq5 C5 D5:8 |`;
const sd3 = `D5 D5:1 D5:1 F5 D5 G5 F5:1 Eq5:1 D5 C5 | D5 D5:1 D5:1 F5 G5 A5 G5:1 F5:1 Eq5 D5 | D5 D5:1 D5:1 F5 D5 G5 F5:1 Eq5:1 D5 C5 | G5 F5:1 Eq5:1 F5 Eq5:1 D5:1 C5 D5 D5:4 |`;
const sd4 = `D6:8 C6 Bb5 A5 G5 | A5:8 Bb5:1 A5:1 G5:1 F5:1 G5:4 | G5:8 A5 G5 F5 Eq5 | F5 G5:1 F5:1 Eq5 C5 D5:8 |`;

const CN = 'D:4/A:4/Bm:4/F#m:4 G:4/D:4/G:4/A:4 ', HJ = [0, 1, 4, 5, 7, 8, 10], MJ = [0, 2, 4, 5, 7, 9, 11], MN = [0, 2, 3, 5, 7, 8, 10], BY = [0, 1.5, 3, 5, 7, 8, 10], RS = [0, 2, 3.5, 5, 7, 9, 10.5], NH = [0, 2, 3, 5, 7, 8, 11], PT = [0, 2, 4, 7, 9];

/* id, title, composer line, album, world, bpm, bar (sixteenths), rhythm, maqam label, scale [root pitch class, steps], default lead, doubling lead, stars rating 1-5 */
G.SONGS = [
 { id: 'helwa', t: 'الحلوة دي', by: 'سيد درويش', al: 'turath', w: 'hara', flip: 1, bpm: 100, bar: 16, rh: 'maqsoum', maq: 'حجاز', sc: [2, HJ], lead: 'oud', dbl: 'kaman', lv: 1, mel: helwa,
   ch: 'D Gm/D Cm/D D D Gm Eb Eb/D D/Gm Gm/D D/Eb Cm/D Gm D D Eb Eb Eb/Cm Cm D D Gm/D D Gm/D Gm D Cm D',
   fill: [[2, 12, 'A4:1 G4:1 F#4:1 G4:1'], [11, 12, 'D4:1 F#4:1 A4:1 C5:1'], [13, 12, 'F#4:1 G4:1 A4:1 D5:1'], [15, 12, 'Eb4:1 G4:1 Bb4:1 G4:1'], [19, 12, 'D5:1 C5:1 Bb4:1 A4:1'], [27, 12, 'D4:1 Eb4:1 F#4:1 G4:1']] },
 { id: 'mahla', t: 'طلعت يا محلا نورها', by: 'سيد درويش', al: 'turath', w: 'reef', flip: 1, bpm: 104, bar: 16, rh: 'maqsoum', maq: 'عجم', sc: [0, MJ], lead: 'accordion', dbl: 'oud', lv: 1, mel: [mahlaC, mahlaV, mahlaV, mahlaC].join(' '),
   ch: 'C G/C C G C G/C C G/C C C F:12/C:4 F:4/C:4/G:8 F C/G C:12/G:4 G/C C C F:12/C:4 F:4/C:4/G:8 F C/G C:12/G:4 G/C C G/C C G C G/C C G/C', fill: [[3, 12, 'G4:1 A4:1 B4:1 D5:1'], [11, 12, 'G5:1 F5:1 E5:1 D5:1'], [19, 12, 'C5:1 E5:1 G5:1 E5:1'], [27, 12, 'G4:1 A4:1 B4:1 D5:1']] },
 { id: 'lamma', t: 'لما بدا يتثنّى', by: 'موشّح تراثي', al: 'turath', w: 'bayt', flip: 0, bpm: 76, bar: 20, rh: 'samai', maq: 'نهاوند', sc: [7, NH], lead: 'qanun', dbl: 'nay', lv: 3, mel: `-:18 D4 | ${lamA} ${lamA} ${lamB}`,
   ch: ['Gm', ...Array(2).fill('Gm:6/Cm:4/D7:4/Gm:6 Gm:6/Cm:4/D7:4/Gm:6 Cm:6/Eb:4/D7:4/Gm:6 D7:6/Cm:8/D:6 Cm:6/Eb:4/D7:4/Gm:6'), 'Gm:6/Cm:4/D7:4/Gm:6 Gm:6/Cm:4/D7:4/Gm:6 Eb:20 Eb:14/D7:6 Eb:20 Cm:6/Eb:4/D7:4/Gm:6 D7:6/Cm:8/D:6 Cm:6/Eb:4/D7:4/Gm:6'].join(' ') },

 { id: 'zorouni', t: 'زوروني كل سنة مرة', by: 'سيد درويش', al: 'turath', w: 'shamm', flip: 1, bpm: 112, bar: 16, rh: 'maqsoum', maq: 'عجم', sc: [7, MJ], lead: 'piano', dbl: 'nay', lv: 1, mel: `-:14 D4 | ${zo()} ${zo()} ${zo(1)}`,
   ch: 'D7 ' + 'G D7 C/Am G G D7 Am G G/C D7/G '.repeat(3).trim(), fill: [[4, 12, 'D5:1 B4:1 G4:1'], [10, 12, 'B4:1 D5:1 G5:1'], [14, 12, 'D5:1 B4:1 G4:1'], [20, 12, 'B4:1 D5:1 G5:1'], [24, 12, 'D5:1 B4:1 G4:1']] },
 { id: 'salma', t: 'سالمة يا سلامة', by: 'سيد درويش', al: 'turath', w: 'alex', flip: 1, bpm: 108, bar: 8, rh: 'malfouf', maq: 'بياتي', sc: [2, BY], lead: 'accordion', dbl: 'oud', lv: 1, mel: `${saR} ${saR} ${saV} ${saR} ${saR}`,
   ch: (saRc + saRc + saVc + saRc + saRc).trim() },
 { id: 'ahu', t: 'أهو ده اللي صار', by: 'سيد درويش', al: 'turath', w: 'ahwa', flip: 1, bpm: 88, bar: 16, rh: 'maqsoum', maq: 'كرد', sc: [9, [0, 1, 3, 5, 7, 8, 10]], lead: 'oud', dbl: 'nay', lv: 2, mel: `${ahA} ${ahA} A3 A4:1 G4:1 F#4 G4 A4:4 F#4 G4 | ${ahB} ${ahB} ${ahC}`,
   ch: ahAc + ahAc + 'D ' + ahBc + ahBc + 'C C/F F:4/Gm:4/Dm:4/Bb:4 C:8/Gm:6/A5:2 A5' },
 { id: 'khafif', t: 'خفيف الروح', by: 'سيد درويش', al: 'turath', w: 'bayt', flip: 1, bpm: 104, bar: 16, rh: 'maqsoum', maq: 'بياتي', sc: [9, [0, 1.5, 3, 5, 7, 8.5, 10]], lead: 'qanun', dbl: 'nay', lv: 3, mel: khafif, ch: khafC },
 { id: 'shedd', t: 'شد الحزام', by: 'سيد درويش', al: 'turath', w: 'ataba', flip: 0, bpm: 100, bar: 8, cuts: [124, 324], rh: 'malfouf', maq: 'حجاز', sc: [6, HJ], lead: 'simsim', dbl: 'mizmar', lv: 2, mel: shd, ch: shc },
 { id: 'zein', t: 'آه يا زين', by: 'تراث', al: 'turath', w: 'moulid', flip: 0, bpm: 118, bar: 16, rh: 'maqsoum', maq: 'حجاز', sc: [0, HJ], lead: 'kaman', dbl: 'qanun', lv: 1, mel: `-:12 E4 F4 | ${zeA()} ${zeA()} ${zeA(1)}`, ch: 'C ' + zeC + zeC + zeC.trim() },
 { id: 'bafta', t: 'بفتة هندي', by: 'تراث', al: 'turath', w: 'hussein', flip: 0, bpm: 138, bar: 16, rh: 'fellahi', maq: 'نهاوند', sc: [0, NH], lead: 'qanun', dbl: 'accordion', lv: 1, mel: x2(baA) + ' ' + baA, ch: (baC + baC + baC).trim() },
 { id: 'shalabia', t: 'البنت الشلبية', by: 'تراث شامي', al: 'turath', w: 'reef', flip: 0, bpm: 84, bar: 8, rh: 'malfouf', maq: 'نهاوند', sc: [0, NH], lead: 'oud', dbl: 'kaman', lv: 2, mel: [biA, biA, oct(biA, 1), biA].join(' '), ch: (biC + biC + biC + biC).trim() },

 { id: 'joy', t: 'نشيد الفرح', sub: 'في فرح شعبي', by: 'بيتهوفن', al: 'khawaga', w: 'farah', bpm: 116, bar: 16, rh: 'zaffa', maq: 'عجم', sc: [7, MJ], lead: 'mizmar', dbl: 'brass', lv: 1,
   mel: joyA + joy1 + joyA + joy2 + joyB + joyA + joy2 + joyV + joyV1 + joyV + joyV2 + joyW + oct(joyA + joy2, 0),
   ch: 'G D G G/D G D G D/G D D/G D/G A7/D G D G D/G G D G G/D G D G D/G D D/G D/G A7/D G D G D/G' },
 { id: 'rondo', t: 'موتسارت في الحسين', by: 'موتسارت', al: 'khawaga', w: 'hussein', bpm: 122, bar: 8, rh: 'malfouf', maq: 'نهاوند', sc: [9, NH], lead: 'qanun', dbl: 'piano', lv: 3,
   mel: `-:4 ${ronP} ${ronA}E5:4 ${ronP} ${ronA}E5:4 E5 F5 | ${ronB} ${ronE}A5 B5 | ${ronC}A5 B5 | ${ronC}${ronP} ${ronE}-:4 |`,
   ch: 'Am Am Am Am Am Em Em B7 Em Am Am Am Am Em Em B7 Em C G C G Am E Am E7 Am Am Am Am F Dm Am/E7 Am A A D E A A D/E A A A D E A A D/E A Am Am Am Am F Dm Am/E7 Am' },
 { id: 'elise', t: 'بيتهوفن ع القهوة', by: 'بيتهوفن', al: 'khawaga', w: 'ahwa', bpm: 69, bar: 6, u: 1, rh: 'darig', maq: 'نهاوند', sc: [9, NH], lead: 'oud', dbl: 'nay', lv: 2,
   mel: `-:4 E5 D#5 | ${eliT}A4:4 E5 D#5 | ${eliT}A4:2 - B4 C5 D5 | ${eliM} ${eliT}A4:2 - B4 C5 D5 | ${eliM} ${eliT}A4:6 |`,
   ch: 'Am E7 Am E7 Am E7 Am E7 Am E7 Am E7 Am E7 Am E7 Am C G Am E7 E7 E7 E7 Am E7 Am E7 Am E7 Am C G Am E7 E7 E7 E7 Am E7 Am E7 Am E7 Am' },
 { id: 'canon', t: 'كانون ع القانون', by: 'باكلبل', al: 'khawaga', w: 'nile', bpm: 84, bar: 16, rh: 'baladi', maq: 'عجم', sc: [2, MJ], lead: 'qanun', dbl: 'kaman', lv: 2, mel: canon + canonF + canonF + ' F#5:4 E5:4 D5:4 C#5:4 | B4:4 A4:4 B4:4 C#5:4 |',
   ch: CN.repeat(6) + 'D/A Bm/F#m G/D G/A D/A Bm/F#m G/D G/A ' + CN.trim() },
 { id: 'bach', t: 'باخ في الباخرة', by: 'باخ', al: 'khawaga', w: 'bakhera', bpm: 74, bar: 8, rh: 'ripple', maq: 'عجم', sc: [0, MJ], lead: 'piano', dbl: 'qanun', lv: 1, mel: bach, noorn: 1,
   ch: 'C Dm7 G7 C Am D7 G Cmaj7 Am7 D7 G A7 Dm Bdim C F Dm7 G7 C C7 F F#dim Bdim G7 C G7 G7 F#dim C G7 G7 C7 F G7 C' },
 { id: 'swan', t: 'بحيرة البجع في الفيوم', by: 'تشايكوفسكي', al: 'khawaga', w: 'qarun', bpm: 92, bar: 16, rh: 'maqsoum', maq: 'نهاوند / حجاز', sc: [9, NH], lead: 'nay', dbl: 'kaman', lv: 2, mel: `${swA}D5 C5 B4 | ${swA}-:6 | ${swB} ${swA}D5 C5 B4 | ${swA}-:6 |`,
   ch: 'Am Am/F Am/F Am/E Am Am/F Am/F Am A A/Dm Gm A A Gm/Dm Gm A Am Am/F Am/F Am/E Am Am/F Am/F Am' },
 { id: 'king', t: 'ملك الجبل في المقطم', by: 'جريج', al: 'khawaga', w: 'mokattam', bpm: 104, acc: [100, 196], bar: 16, rh: 'ayoub16', maq: 'كرد', sc: [2, MN], lead: 'org', dbl: 'kaman', lv: 4, noorn: 1, mel: [x2(kgA), x2(kgB), x2(kgA), oct([x2(kgA), x2(kgB), x2(kgA)].join(' '), 1)].join(' '),
   ch: ('Dm E/Eb Dm Dm/C Dm E/Eb Dm Dm/C A A7/A A A Dm? '.replace(' Dm? ', ' A A7/A A A ') + 'Dm E/Eb Dm Dm/C Dm E/Eb Dm Dm/C ').repeat(2).trim() },
 { id: 'cancan', t: 'كان كان يا ما كان', by: 'أوفنباخ', al: 'khawaga', w: 'moulid', bpm: 132, bar: 8, rh: 'fellahi', maq: 'عجم', sc: [2, MJ], lead: 'accordion', dbl: 'bell', lv: 3, mel: [ccA, ccB, ccA, ccA].join(' '),
   ch: ('D A7 D D A7 A7 D A7 D A7 D D A7 A7 D/A7 D ' + 'Bm A G A Bm D G/A D Bm A G A Bm D G/A D ' + 'D A7 D D A7 A7 D A7 D A7 D D A7 A7 D/A7 D '.repeat(2)).trim() },
 { id: 'bee', t: 'نحلة في العتبة', by: 'ريمسكي كورساكوف', al: 'khawaga', w: 'ataba', bpm: 126, bar: 8, u: 1, rh: 'malfouf', maq: 'كروماتيك', sc: [9, MN], lead: 'kaman', dbl: 'nay', lv: 5, noorn: 1, mel: [beI, beT, beU, beZ, beT, beU, beZ].join(' '),
   ch: 'E7 E7 E7 E7 E7 E7 Am Am ' + 'Am Am Am Am Am E7 Am E7 Dm Dm Dm Dm Dm A7 Dm A7 A7 A7 A7 A7 E7 E7 E7 Am '.repeat(2).trim() },
 { id: 'jingle', t: 'جينجل بلز وسط البلد', by: 'بيربونت', al: 'khawaga', w: 'wust', bpm: 126, bar: 16, rh: 'maqsoum', maq: 'عجم', sc: [7, MJ], lead: 'bell', dbl: 'accordion', lv: 1, mel: jin,
   ch: 'G G G G C G A7 D G G G G C G D G G G G C Am D D G G G G C Am D D G/D' },
 { id: 'moon', t: 'سوناتا القمر في سيوة', by: 'بيتهوفن', al: 'khawaga', w: 'siwa', bpm: 64, bar: 16, rh: 'desert', maq: 'نهاوند', sc: [1, NH], lead: 'oud', dbl: 'piano', lv: 2, noorn: 1, mel: moon1 + moon2 + oct(moon2, 1), sing: moonMel + ' ' + oct(moonMel.replace('-:64 ', ''), 1),
   ch: 'C#m C#m A/D G#7/C#m:4/G#7:4 C#m G#7 C#m/F#m E/B7 E A/F#m G#7 C#m C#m G#7 C#m/F#m E/B7 E A/F#m G#7 C#m' },
 { id: 'spring', t: 'ربيع فيفالدي في شم النسيم', by: 'فيفالدي', al: 'khawaga', w: 'shamm', bpm: 104, bar: 16, rh: 'maqsoum', maq: 'عجم', sc: [4, MJ], lead: 'kaman', dbl: 'qanun', lv: 3, mel: `-:14 E5 | ${spP} ${spP} ${spR}E5 | ${spV} ${spP} ${spR}E5 | ${spV}`,
   ch: 'E E E E/B E E E/B E E A/B E E A/E E B E E E/B E E A/B E E A/E E B' },
 { id: 'tell', t: 'وليام تِل في المرماح', by: 'روسّيني', al: 'khawaga', w: 'saeed', bpm: 136, bar: 8, rh: 'gallop', maq: 'عجم / حجاز', sc: [4, MJ], lead: 'mizmar', dbl: 'brass', lv: 4, mel: `-:6 ${teU} ${teP}${teU} ${teP}${teU} ${teQ} ${teP}${teU} ${teM} ${teP}${teU} ${teQ} ${teP}-:2 |`,
   ch: 'E ' + 'E E E E/B E E B E '.repeat(2) + 'C#m C#m A/E B C#m C#m B E ' + 'E E E E/B E E B E ' + 'E F E Am/E E F E E ' + 'E E E E/B E E B E ' + 'C#m C#m A/E B C#m C#m B E ' + 'E E E E/B E E B E' },
 { id: 'ent', t: 'المونولوجست في عماد الدين', by: 'سكوت جوبلين', al: 'khawaga', w: 'wust', bpm: 86, bar: 16, rh: 'maqsoum', maq: 'عجم / حجازكار', sc: [0, MJ], lead: 'piano', dbl: 'accordion', lv: 4, noorn: 1, mel: `-:14 D5:1 D#5:1 | ${enA}G5:1 F5:1 | ${enB}G5:1 F5:1 | ${enB}D5:1 D#5:1 | ${enA}-:2 |`,
   ch: 'C C/F C:4/G7:4/C:8 C/F D7/G C/F C:4/G7:4/C:8 C C:4/G7:4/C:8 C Fm C C#/C C Fm C C#/C C/F C:4/G7:4/C:8 C/F D7/G C/F C:4/G7:4/C:8 C C:4/G7:4/C:8' },
 { id: 'carmen', t: 'كارمن في شارع الهرم', by: 'بيزيه', al: 'khawaga', w: 'haram', bpm: 72, bar: 8, rh: 'ayoub', maq: 'كروماتيك / عجم', sc: [2, NH], lead: 'kaman', dbl: 'oud', lv: 2, noorn: 1, mel: `-:8 | -:4 D5 C#5 | ${caA}D5 C#5 | ${caA}D4 E4 | ${caB}D4 E4 | ${caB}D5 C#5 | ${caA}D5 C#5 | ${caA}-:4 |`,
   ch: 'Dm Dm ' + 'Dm Dm Gm/A A Dm Dm/Gm A7 Dm '.repeat(2) + 'D D D A7 A7 A7 A7 D '.repeat(2) + 'Dm Dm Gm/A A Dm Dm/Gm A7 Dm '.repeat(2).trim() },
 { id: 'aida', t: 'عايدة في الأقصر', by: 'فيردي', al: 'khawaga', w: 'luxor', bpm: 112, bar: 16, rh: 'saidi', maq: 'عجم', sc: [8, MJ], lead: 'brass', dbl: 'mizmar', lv: 2, noorn: 1,
   mel: `-:12 Eb4:4 | ${aiA}Ab4:3 Bb4:1 | Bb4:12 Eb4:4 | ${aiA}${aiT('Bb4', 'C5', 'Bb4')} | ${aiB} ${aiA}${aiT('Bb4', 'C5', 'Bb4')} | Ab4 - Ab4 -:1 Ab4:1 Ab4 - F#4:4 | ${aiC}B4:3 C#5:1 | C#5:12 F#4:4 | ${aiC}${aiT('C#5', 'D#5', 'C#5')} | B4:12 -:4 |`,
   ch: 'Ab Ab Ab/Db Ab Eb/Ab Ab/Fm Eb Ab Ab/Db Ab Eb/Ab Ab/Eb Ab Eb Eb Eb Eb Ab Ab/Db Ab Eb/Ab Ab/Eb Ab/F# B B/E B F#/B B/G#m F# B B/E B F#/B B/F# B' },

 { id: 'tuktuk', t: 'مهرجان التوكتوك', by: 'لحن أصلي', al: 'baladi', w: 'tuktuk', bpm: 104, bar: 16, rh: 'mahragan', maq: 'حجاز', sc: [2, HJ], lead: 'org', dbl: 'mizmar', lv: 4, mel: [mhH, mhH, mhV, mhW, mhR, mhR, mhH, mhW].join(' '),
   ch: 'D Gm/D Gm/Cm D D Gm/D Gm/Cm D D Cm Bb D D Cm Bb/Gm D D D D D D D D D D Gm/D Gm/Cm D D Cm Bb/Gm D' },
 { id: 'aswan', t: 'شمس أسوان', by: 'لحن أصلي', al: 'baladi', w: 'aswan', bpm: 112, bar: 16, rh: 'nuba', maq: 'خماسي نوبي', sc: [7, PT], lead: 'oud', dbl: 'simsim', lv: 2, mel: [as1, as1, as2, as3, as4, as2, as3, as1].join(' '),
   ch: 'G Em/D G/D G G Em/D G/D G G Em Am/D G G G/D Am/Em D/G Em G Am/Em D/G G Em Am/D G G G/D Am/Em D/G G Em/D G/D G' },
 { id: 'canal', t: 'سمسمية القنال', by: 'لحن أصلي', al: 'baladi', w: 'portsaid', bpm: 124, bar: 16, rh: 'simsimrh', maq: 'بياتي', sc: [2, BY], lead: 'simsim', dbl: 'accordion', lv: 3, mel: [ss1, ss1, ss2, ss3, ss4, ss4, ss2, ss1].join(' '),
   ch: 'D5 F/D5 Gm C5/D5 D5 F/D5 Gm C5/D5 D5 Gm F D5 Gm/D5 C5/Gm F C5/D5 D5 C5 D5 Gm/D5 D5 C5 D5 Gm/D5 D5 Gm F D5 D5 F/D5 Gm C5/D5' },
 { id: 'bahary', t: 'رقصة بحري', by: 'لحن أصلي', al: 'baladi', w: 'alex', bpm: 108, bar: 16, rh: 'maqsoum', maq: 'راست', sc: [0, RS], lead: 'accordion', dbl: 'kaman', lv: 3, mel: [al1, al1, al2, al3, al4, al4, al2, al1].join(' '),
   ch: 'C5 G5 C5/F5 G5/C5 C5 G5 C5/F5 G5/C5 G5 C5 F5 G5/C5 C5 C5/F5 G5 G5/C5 C5 F5 C5 G5/C5 C5 F5 C5 G5/C5 G5 C5 F5 G5/C5 C5 G5 C5/F5 G5/C5' },
 { id: 'mizmar', t: 'مزمار الصعيد', by: 'لحن أصلي', al: 'baladi', w: 'saeed', bpm: 100, bar: 16, rh: 'saidi', maq: 'بياتي', sc: [2, BY], lead: 'mizmar', dbl: 'org', lv: 3, mel: [sd1, sd1, sd2, sd3, sd4, sd3, sd2, sd1].join(' '),
   ch: 'D5 D5 Gm C5/D5 D5 D5 Gm C5/D5 D5 Gm F/D5 C5/D5 D5 D5 D5 C5/D5 Gm D5 Gm C5/D5 D5 D5 D5 C5/D5 D5 Gm F/D5 C5/D5 D5 D5 Gm C5/D5' },
];
G.SONGS.forEach(s => { s.mel = s.mel.replace(/\|/g, ' | ').trim(); });
G.ALBUMS = [
 { id: 'turath', t: 'أغانينا', d: 'سيد درويش والتراث، بلحنهم زي ما هو' },
 { id: 'baladi', t: 'بلدي أوي', d: 'ألحان جديدة اتعملت للعبة' },
 { id: 'khawaga', t: 'الخواجة في مصر', d: 'أشهر ألحان الدنيا.. بس ع الطبلة' },
];
})(typeof window !== 'undefined' ? (window.WN = window.WN || {}) : (globalThis.WN = globalThis.WN || {}));
