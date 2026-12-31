// Caja negra «Jupiter 2011 Incident (Recovered Audio)»: subtítulos originales en inglés, sincronizados con el audio.
import { IMG } from './media.js';
import * as A from './audio.js';

export const CREW = {
  algo: { n: 'Mateo O Algo', r: 'RECON UNIT', end: 12.1, st: 'PRESUMED DEAD' },
  case: { n: 'Case Owen Baker', r: 'CAPTAIN', end: 103.5, st: 'INJURED' },
  joe: { n: 'Joseph Bartolozzi', r: 'COMMS SPEC', end: 37.4, st: 'DECEASED' },
  speed: { n: 'Darren Watkins Jr.', r: 'CAM OPS', end: 127.9, st: 'DECEASED' },
  kreek: { n: 'Forrest Waldron', r: 'PILOT', end: 54, st: 'PRESUMED DEAD' },
};
// [inicio, fin, texto] en segundos del video original
const C = {
  algo: [[3.8, 6.2, '"HELP! THE KIES ARE CHASING ME!"'], [6.4, 8.3, "['KIES' WAR CHANT]"], [8.3, 10.5, '"O ALGO!"'], [10.6, 11.9, '"O A-"']],
  joe: [[15.3, 16.9, '[KNOCKING]'], [17.2, 18.6, '(CASE O. BAKER: "What\'s that noise?")'], [19.4, 19.9, '[GASP]'], [19.9, 21.5, '"WHAT THE F**K IS THAT!?"'], [22.2, 23.6, '"WHAT THE F**K WAS THAT?"'], [23.7, 24.9, '(CASE O. BAKER: "That\'s an entity!")'], [25.2, 26.7, '"THEY\'RE RIGHT OUTSIDE!"'], [26.8, 27.6, '[OPENS DOOR]'], [27.7, 28.6, '"Hello!?"'], [29.3, 30.1, '"Hello?"'], [31, 31.8, '"Hello?"'], [32.6, 33.4, '[HEAVY IMPACT] [SCREAMING]'], [33.4, 34.8, '[SCREAMING]'], [34.9, 35.8, '"HELP ME!" (BAKER SCREAMING)'], [35.8, 36.7, '"HELP ME!"'], [36.7, 37.2, '"HELP-"']],
  kreek: [[42.6, 43.4, '"What is this?"'], [45.5, 46.4, '"Is that a Gubby?"'], [47.2, 48.1, '[ALARM BLARING] "WOAH, WOAH, WOAH, WOAH"'], [48.1, 49.4, '"WOAH, WOAH, WOAH, NO, NO, NO, NO, NO, NO"'], [49.4, 51.5, '"NO, NO!" [BANG] "NOO!"'], [51.6, 52.3, '[UNKNOWN AUDIO]'], [52.3, 54, '"NOOOOO!" [\'KIES\' WAR CHANT]']],
  case: [[59.7, 61.1, '"I\'m- I\'m- I\'m horrified."'], [61.1, 61.9, '"I\'m horrified."'], [61.9, 63, '"I\'m actually horrified."'], [63.7, 65.3, '[KNOCKING]'], [65.5, 66.6, '"What\'s that noise?"'], [67.7, 68.3, '[J. BARTOLOZZI GASPS]'], [68.3, 70, '(J. BARTOLOZZI: "WHAT THE F**K IS THAT!?")'], [70.7, 72.1, '(J. BARTOLOZZI: "WHAT THE F**K WAS THAT?")'], [72.5, 73.5, '"That\'s an entity!"'], [73.9, 75.3, '(J. BARTOLOZZI: "THEY\'RE RIGHT OUTSIDE!")'], [75.4, 76.1, '[DOOR OPENING]'], [76.2, 76.9, '(J. BARTOLOZZI: "Hello!?")'], [77.9, 78.4, '(J. BARTOLOZZI: "Hello?")'], [79.5, 80.1, '(J. BARTOLOZZI: "Hello?")'], [81.1, 82, '[HEAVY IMPACT] (J. BARTOLOZZI SCREAMING)'], [82, 83.2, '(J. BARTOLOZZI SCREAMING) "Oh my god!"'], [83.5, 84.1, '(J. BARTOLOZZI: "HELP ME!")'], [84.1, 84.8, '[SCREAMING] (J. BARTOLOZZI: "HELP ME!")'], [85.1, 85.7, '[J. BARTOLOZZI IMPALED]'], [85.7, 87.8, '"NOOOOOO!"'], [87.9, 90.9, '"GET AWAY FROM ME YOU DISGUSTING CREATURE!"'], [91.2, 92.4, '"I GOT A GUN!"'], [92.5, 94.3, '[GUNSHOTS]'], [94.3, 96.8, '[GUNSHOTS] [SCREAMING]'], [96.8, 97.5, "[GUNSHOTS] [SCREAMING] ['KIES' WAR CHANT]"], [97.5, 98.4, "['KIES' WAR CHANT]"], [98.4, 99.6, '"RELOADING!"'], [99.6, 103, '[GUNSHOTS]']],
  speed: [[110.3, 111.2, '"What is this?"'], [112.9, 114.4, '"What the f**k was that!?"'], [116, 116.6, '"Yo, I just seen a-"'], [116.6, 117.2, '[COMMS INTERRUPTED]'], [117.3, 117.8, '"Bro."'], [119.1, 119.8, '[SCREAMING]'], [120.2, 120.7, '"WHAT THE F**K-"'], [121, 122.7, '[IMPALED]'], [123.1, 127.7, '[SCREAMING]']],
  j67: [[1.75, 2.8, '"I- I don\'t"'], [2.8, 3.4, '"I don\'t remember"'], [3.4, 5, '*unexplained*'], [5.1, 6.4, '"HELLO?"'], [6.5, 7.8, '"HELLO?" x2'], [7.9, 9.4, '"HELLO?" x3'], [9.4, 12.9, '*inaudible*'], [13, 14.1, '*heavy breathing*'], [14.2, 15.5, '"I killed everybody"'], [15.6, 17, '"I- I murdered them all"'], [17.1, 18.3, '"I murdered them all.."'], [18.4, 19.2, '*Explosion*'], [19.2, 20.6, '*Scream*']],
};
const OUT1 = 'Out of the 5 crew members on the ship, only 1 made it back alive. Captain Case Owen Baker managed to get into an escape pod and launched back toward Earth.';
const OUT2 = "In 2167, Joseph Bartolozzi embarked on a mysterious mission to Jupiter. Nobody knows what he was searching for, but strange signals had been detected beneath the planet's massive storms. On October 17, 2167, he sent his final transmission before all contact was lost. Nobody really knows what happened to him.";
// b: archivo de audio, o: segundo del video en que empieza ese archivo
export const TAPE = {
  full: { t: 'Jupiter 2011 Incident', s: '(Recovered Audio) — black box, all channels', a: 0.8, z: 133, b: 'box', o: 0.8, who: ['algo', 'case', 'joe', 'speed', 'kreek'], out: OUT1 },
  algo: { t: CREW.algo.n, s: 'RECON UNIT', a: 2.9, z: 13, b: 'box', o: 0.8, who: ['algo'] },
  joe: { t: CREW.joe.n, s: 'COMMS SPEC', a: 14.8, z: 38.4, b: 'box', o: 0.8, who: ['joe'] },
  kreek: { t: CREW.kreek.n, s: 'PILOT', a: 41.9, z: 55, b: 'box', o: 0.8, who: ['kreek'] },
  case: { t: CREW.case.n, s: 'CAPTAIN', a: 59, z: 104.6, b: 'box', o: 0.8, who: ['case'] },
  speed: { t: CREW.speed.n, s: 'CAM OPS', a: 109.6, z: 129, b: 'box', o: 0.8, who: ['speed'] },
  j67: { t: 'Joseph Bartolozzi (2167)', s: 'Final transmission — October 17, 2167', a: 1.75, z: 20.6, b: 'j67', o: 1.75, who: ['j67'], out: OUT2 },
};
export const PHOTO = {
  crew: ['Crew of Jupiter 2011', 'Launch night. All five aboard.'], case: [CREW.case.n, 'CAPTAIN — status: INJURED'], joe: [CREW.joe.n, 'COMMS SPEC — status: DECEASED'], speed: [CREW.speed.n, 'CAM OPS — status: DECEASED'],
  kreek: [CREW.kreek.n, 'PILOT — status: PRESUMED DEAD'], algo: [CREW.algo.n, 'RECON UNIT — status: PRESUMED DEAD'], j67: ['Joseph Bartolozzi, 2167', 'Last known photograph.'],
};
const el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };

/** Tablero sincronizado: fichas con foto, estado y [VOX], como el video original. */
export class Board {
  constructor(root) { this.root = root; this.k = null; }
  play(k, from) {
    this.stop(); const T = TAPE[k]; this.k = k; this.T = T; this.a = from ?? T.a; this.root.textContent = ''; this.root.hidden = false; this.root.classList.toggle('one', T.who.length === 1);
    const hd = el('header'); hd.append(el('b', '', T.t), el('span', '', T.s)); this.root.append(hd); const gr = el('div', 'cards'); this.root.append(gr);
    this.cards = T.who.map((w) => { const c = el('article'), im = el('img'), tx = el('div'), q = CREW[w]; im.src = IMG[w]; im.alt = ''; const o = { w, c, st: el('small'), vx: el('p'), v: null, s: null }; tx.append(el('b', '', q ? q.n : 'Joseph Bartolozzi'), el('small', '', 'ROLE: ' + (q ? q.r : 'UNKNOWN')), o.st, o.vx); c.append(im, tx); gr.append(c); return o; });
    this.t0 = performance.now(); this.h = A.tape(T.b, this.a - T.o, T.z - this.a); this.tick(); return T.z - this.a;
  }
  /** Devuelve false cuando la cinta termina. */
  tick(paused) {
    if (!this.k) return false; const T = this.T; let e = A.tapeTime(this.h); if (e === null) { if (paused) this.t0 += 16; e = (performance.now() - this.t0) / 1000; } const t = this.a + e; this.p = Math.min(1, e / (T.z - T.a));
    for (const o of this.cards) { const q = CREW[o.w], off = q && t >= q.end, v = off ? '[VOX]: OFFLINE' : '[VOX]: ' + (C[o.w].find((x) => t >= x[0] && t < x[1])?.[2] || ''), s = 'STATUS: ' + (q ? (off ? q.st : 'ACTIVE') : t > 19.2 ? 'SIGNAL LOST' : 'ACTIVE'); if (v !== o.v) { o.vx.textContent = o.v = v; o.c.classList.toggle('talk', v.length > 7 && !off); } if (s !== o.s) { o.st.textContent = o.s = s; o.c.classList.toggle('off', !!off); } }
    if (t < T.z) return true; this.k = null; return false;
  }
  outro() { const s = this.T?.out; if (s) { this.root.textContent = ''; this.root.append(el('p', 'out', s)); } return !!s; }
  stop() { A.stopVoice(); this.k = null; this.root.hidden = true; }
}
export { IMG };
