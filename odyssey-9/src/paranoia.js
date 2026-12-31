// Paranoia: susurros al oído, caras de un cuadro, silencios y una pantalla que miente. Funciona en los tres capítulos.
import * as THREE from 'three';
import * as A from './audio.js';
import { clamp, pick } from './util.js';

const WH = { wh1: 'Detrás de ti.', wh2: 'No voltees.', wh3: 'Te estoy viendo.', wh4: 'Capitán… capitán…', wh5: 'Déjame entrar.', wh6: 'Ya estás muerto.', wh7: 'Acércate.', wh8: 'Esa cosa trae puesta mi cara.', wh9: 'Está parada junto a ti.' };
const LIE = ['NO VOLTEES', 'YA TE VIO', 'NO ESTÁS SOLO', 'ESTÁ DETRÁS DE TI', 'DEJA DE JUGAR', 'ELLA SABE TU NOMBRE', 'NO RESPIRES', 'ESA NO ES TU RESPIRACIÓN', 'TRIPULANTES CON VIDA: 0', 'CORRE'];

/** Fotografía a la Quieta de cerca para los cuadros subliminales */
export function snapshots(renderer, m, env) {
  const S = new THREE.Scene(), c = new THREE.PerspectiveCamera(30, 1, 0.05, 20), N = 384, rt = new THREE.WebGLRenderTarget(N, N, { samples: 4 }), old = m.parent, vis = m.visible, keep = [m.position.clone(), m.rotation.clone()], out = []; S.environment = env; S.environmentIntensity = 0.12; S.background = new THREE.Color(0);
  const l = new THREE.PointLight(0xffe8d0, 7, 9, 1.4); l.position.set(0.35, 1.7, 1.1); S.add(l, m); m.visible = true; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); const px = new Uint8Array(N * N * 4);
  for (const [d, y, r, tilt] of [[1.25, 2.27, 0.1, 0.12], [0.85, 2.24, -0.25, -0.35]]) {
    c.position.set(Math.sin(r) * d, y - 0.12, Math.cos(r) * d); c.lookAt(0, y, 0.08); c.rotateZ(tilt); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(S, c); renderer.readRenderTargetPixels(rt, 0, 0, N, N, px);
    const e = document.createElement('canvas'), x = e.getContext('2d'), im = x.createImageData(N, N); e.width = e.height = N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = ((N - 1 - j) * N + i) * 4, b = (j * N + i) * 4; for (let k = 0; k < 3; k++) im.data[b + k] = 255 * Math.min(1, (px[a + k] / 255) * 2.6) ** 0.55; im.data[b + 3] = 255; } x.putImageData(im, 0, 0); out.push(e);
  }
  renderer.setRenderTarget(null); rt.dispose(); old.add(m); m.visible = vis; m.position.copy(keep[0]); m.rotation.copy(keep[1]); return out;
}

export class Paranoia {
  constructor(g, opt, el, faces, free, sub) { Object.assign(this, { g, opt, el, faces, free, sub }); this.t = 12; this.last = ''; this.ev = null; this.lie = ''; el.append(...faces); }
  reset() { this.t = 9; this.ev = null; this.lie = ''; this.el.hidden = true; }
  /** s: { on, where, p, fear, calm } en cada cuadro */
  update(dt, s) {
    if (!s.on) { if (this.ev) this.reset(); A.fear(s.fear || 0, dt); return; } A.fear(s.fear, dt); if (s.calm) A.far(dt, s.p, s.where, s.rate ?? 1); if (this.ev) return this.run(dt, s);
    this.t -= dt * (s.rate ?? 1); if (this.t > 0 || !s.calm) return; this.t = 8 + Math.random() * 11; const O = ['susurro', 'susurro', 'mentira', 'nuca', 'silencio', ...(this.opt.fl ? [] : ['cara'])].filter((k) => k !== this.last); this.start(pick(O), s);
  }
  start(k, s) { this.last = k; this.ev = { k, t: 0, s: 0 }; this.run(0, s); }
  back(s, d) { return { x: s.p.x + Math.sin(this.g.yaw) * d, y: 1.6, z: s.p.z + Math.cos(this.g.yaw) * d }; }
  run(dt, s) {
    const e = this.ev, { g } = this; e.t += dt; const once = (n, f) => { if (e.s < n) { e.s = n; f(); } }, end = () => { this.ev = null; this.lie = ''; this.el.hidden = true; };
    if (e.k === 'susurro') { once(1, () => { const k = pick(Object.keys(WH)), d = A.whisper(k, pick([-1, 1, 0]), 0.95); e.d = d || 1.5; g.gl = Math.max(g.gl, 0.12); if (this.free()) this.sub('«' + WH[k] + '»', e.d + 0.7); }); if (e.t > e.d + 0.5) end(); }
    else if (e.k === 'mentira') { once(1, () => { this.lie = pick(LIE); g.gl = Math.max(g.gl, 0.35); A.sfx('sw', null, 0.5); }); if (e.t > 1.5) { g.gl = Math.max(g.gl, 0.3); end(); } }
    else if (e.k === 'nuca') { once(1, () => A.sfx('rattle', this.back(s, 0.8), 1.7)); if (e.t > 1.7) once(2, () => A.sfx(pick(['click', 'gasp', 'laugh']), this.back(s, 0.7), 1.3)); if (e.t > 3) end(); }
    else if (e.k === 'silencio') { once(1, () => A.hush(3.4)); if (e.t > 3.1) { once(2, () => { A.sfx(pick(['knock', 'bang', 'shriek']), this.back(s, 3), 2.4); g.shake = Math.max(g.shake, 0.35); }); end(); } }
    else { // cara: un solo parpadeo de la cinta
      if (e.t > 0.05) once(1, () => { const i = Math.random() < 0.5 ? 0 : 1; this.faces.forEach((c, j) => { c.hidden = i !== j; }); this.el.hidden = false; A.sfx('gasp', null, 1.1); A.sfx('sw', null, 0.9); g.gl = Math.max(g.gl, 0.6); }); if (e.t > 0.17) this.el.hidden = true; if (e.t > 0.9) end();
    }
  }
  /** Cuadro completo a propósito (la muerte) */
  flash(i = 1) { if (this.opt.fl) return; this.faces.forEach((c, j) => { c.hidden = i !== j; }); this.el.hidden = false; setTimeout(() => { this.el.hidden = true; }, 130); }
}
export const near = (d, r) => clamp(1 - d / r);
