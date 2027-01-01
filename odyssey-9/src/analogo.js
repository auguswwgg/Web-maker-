// Señal intrusa: algo corta la cinta y transmite avisos, instrucciones y fotos que nadie grabó.
import * as A from './audio.js';
import { clamp } from './util.js';

// Voz en inglés; el texto en pantalla va en español
export const LINES = {
  x1: [null, 'Esto no es una prueba. Si alguien a bordo le habla, no conteste.'], x2: [null, 'Tripulación registrada: cinco. Respirando: uno. Moviéndose: seis.'], x3: [null, 'Cómo reconocer una llave. Tiene la voz de alguien que conoce. Ya está adentro.'],
  x4: [null, 'Esta persona no es parte de la tripulación.'], x5: [null, 'Hora de la muerte: tres diecisiete. ¿Quién sostiene la cámara?'],
};
let BW = 480, BH = 360, ox = 0, oy = 0; // lienzo real: llena la pantalla; los dibujos se centran en 480×360
const W = 480, H = 360, AZ = '#1018a8';
/* Cada página: [segundos, dibujo(g, t)] */
const txt = (g, s, y, k = 30, a = 'center') => { g.font = `${k}px "Courier New",monospace`; g.textAlign = a; g.fillText(s, a === 'center' ? W / 2 : 46, y); };
const fondo = (g, c, f = '#e8e6da') => { g.fillStyle = c; g.fillRect(-ox, -oy, BW, BH); g.fillStyle = f; };
const PROG = {
  aviso: { v: 'x1', p: [[1.9, (g) => { fondo(g, AZ); txt(g, 'RED DE EMERGENCIA', 150, 32); txt(g, 'ORBITAL', 190, 32); txt(g, '14 AGO 2011   03:31', 250, 20); }], [2.1, (g) => { fondo(g, AZ); txt(g, 'ESTO NO ES', 165, 42); txt(g, 'UNA PRUEBA', 215, 42); }], [3.6, (g, t) => { fondo(g, '#050505'); txt(g, 'SI ALGUIEN A BORDO', 150, 28); txt(g, 'LE HABLA', 184, 28); if (t > 1.3) txt(g, 'NO CONTESTE', 262, 44); }]] },
  conteo: { v: 'x2', p: [[7, (g, t) => { fondo(g, '#07070a'); txt(g, 'ODYSSEY-9', 74, 24, 'left'); txt(g, 'TRIPULACIÓN ...... 5', 140, 28, 'left'); if (t > 2.4) txt(g, 'RESPIRANDO ....... 1', 190, 28, 'left'); if (t > 4.3) txt(g, 'MOVIÉNDOSE ....... 6', 240, 28, 'left'); }]] },
  guia: { v: 'x3', p: [[2.4, (g) => { fondo(g, '#d9d4bf', '#17150f'); txt(g, 'CÓMO RECONOCER', 60, 26); txt(g, 'UNA LLAVE', 90, 26); llave(g, 0); }], [2.5, (g) => { fondo(g, '#d9d4bf', '#17150f'); txt(g, 'TIENE LA VOZ DE', 60, 26); txt(g, 'ALGUIEN QUE CONOCE', 90, 26); llave(g, 1); }], [3, (g, t) => { fondo(g, t > 2.7 ? '#17150f' : '#d9d4bf', t > 2.7 ? '#d9d4bf' : '#17150f'); txt(g, 'YA ESTÁ ADENTRO', 76, 32); llave(g, 2); }]] },
  cara: { v: 'x4', p: [[1.3, (g) => { ['#b8b8b0', '#b4b020', '#20b0b0', '#20a830', '#a828a8', '#a82820', '#2028a8'].forEach((c, i) => { g.fillStyle = c; g.fillRect((i * BW) / 7 - ox, -oy, BW / 7 + 1, BH); }); }], [5.2, (g, t, S) => { fondo(g, '#000'); const z = 300 + t * 16, c = S.caras[0]; g.filter = 'grayscale(1) contrast(1.7) blur(1.2px)'; g.globalAlpha = clamp(t * 1.2); g.drawImage(c, W / 2 - z / 2, 148 - z / 2, z, z * 1.12); g.globalAlpha = 1; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 296, W, 64); g.fillStyle = '#e8e6da'; txt(g, 'NO ES PARTE DE LA TRIPULACIÓN', 332, 21); }]] },
  camara: { v: 'x5', p: [[2.9, (g) => { fondo(g, '#050505'); txt(g, 'CASE OWEN BAKER', 130, 30); txt(g, 'HORA DE LA MUERTE', 196, 22); txt(g, '03:17', 244, 46); }], [1.8, (g) => { fondo(g, '#050505'); txt(g, 'HORA DE ESTA GRABACIÓN', 196, 22); txt(g, '03:41', 244, 46); }], [3, (g) => { fondo(g, '#050505'); txt(g, '¿QUIÉN SOSTIENE', 170, 32); txt(g, 'LA CÁMARA?', 212, 32); }]] },
};
/** Diagrama de manual: una llave, la llave con boca, la llave dentro de una persona */
function llave(g, n) {
  g.save(); g.translate(W / 2, 220); g.lineWidth = 4; g.strokeStyle = '#17150f'; g.fillStyle = '#17150f'; const k = (s) => { g.save(); g.scale(s, s); g.beginPath(); g.arc(0, -52, 30, 0, 7); g.stroke(); g.fillRect(-7, -22, 14, 104); g.fillRect(7, 50, 22, 10); g.fillRect(7, 68, 30, 10); g.restore(); };
  if (n < 2) { k(1); if (n) { g.beginPath(); g.ellipse(0, -48, 15, 9, 0, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(20, -48, 30 + i * 16, -0.6, 0.6); g.stroke(); } } } else { g.beginPath(); g.arc(0, -84, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-26, 112); g.lineTo(-30, 20); g.lineTo(-66, 60); g.moveTo(26, 112); g.lineTo(30, 20); g.lineTo(66, 60); g.moveTo(-44, -46); g.lineTo(44, -46); g.lineTo(30, 20); g.moveTo(-44, -46); g.lineTo(-30, 20); g.stroke(); g.translate(0, 8); k(0.5); } g.restore();
}

export class Senal {
  constructor(el, caras, opt) { this.el = el; this.caras = caras; this.opt = opt; this.c = document.createElement('canvas'); this.b = document.createElement('canvas'); el.append(this.c); el.onclick = () => this.salta(); this.on = false; }
  lanza(k, fin) { const a = innerWidth / innerHeight; BW = a > 4 / 3 ? Math.round(360 * a) : 480; BH = a > 4 / 3 ? 360 : Math.round(480 / a); ox = Math.round((BW - W) / 2); oy = Math.round((BH - H) / 2); for (const c of [this.c, this.b]) { c.width = BW; c.height = BH; } this.P = PROG[k]; this.fin = fin; this.on = true; this.t = 0; this.i = -1; this.pt = 0; this.f = 0; this.el.hidden = false; A.hush(1); A.sfx('sw', null, 1); A.tono(0.9); }
  salta() { if (this.on && this.t > 1) this.corta(); }
  corta(mudo) { if (!this.on) return; this.on = false; this.el.hidden = true; const f = this.fin; this.fin = null; A.stopVoice(); if (!mudo) { A.sfx('sw', null, 1); f?.(); } }
  tick(dt) {
    if (!this.on) return; this.t += dt; const { P } = this, E = 0.35; if (this.t < E) return this.pinta((g) => fondo(g, '#000'), 1); if (this.i < 0) this.i = 0; this.pt += dt; if (this.pt > P.p[this.i][0]) { this.pt = 0; if (++this.i >= P.p.length) return this.corta(); } if (!this.v && this.t > 1.25) { this.v = 1; A.voice(P.v, { g: 1.1 }); } if (this.t < 1) this.v = 0;
    this.pinta((g) => P.p[this.i][1](g, this.pt, this), this.pt < 0.1 ? 0.5 : 0.05);
  }
  /** Pasa el dibujo por una cinta gastada: renglones corridos, color sucio y nieve */
  pinta(f, n) {
    if (this.opt.fl) n *= 0.3; if (++this.f % 2) return; const g = this.b.getContext('2d'), o = this.c.getContext('2d'); g.setTransform(1, 0, 0, 1, ox, oy); f(g); o.globalCompositeOperation = 'source-over'; const rt = (this.t * 60) % (BH + 80) - 40; for (let y = 0; y < BH; y += 4) { const d = (Math.random() - 0.5) * 1.6 + Math.sin(y * 0.03 + this.t * 2) * 1.2 + (Math.abs(y - rt) < 14 ? (Math.random() - 0.5) * 26 : 0) + (y > BH - 12 ? 18 : 0) + n * (Math.random() - 0.5) * 60; o.drawImage(this.b, 0, y, BW, 4, d, y, BW, 4); }
    o.globalCompositeOperation = 'lighter'; o.globalAlpha = 0.16; o.drawImage(this.b, 5, 0); o.globalAlpha = 1; for (let i = 0; i < (260 + n * 9000) * BW * BH / 172800; i++) { const v = Math.random() * 70 + n * 120; o.fillStyle = `rgb(${v},${v},${v})`; o.fillRect(Math.random() * BW, Math.random() * BH, 2 + Math.random() * 7, 1); } o.globalCompositeOperation = 'source-over';
  }
}
