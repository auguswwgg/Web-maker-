// Video → experiencia. La IA mira el video (cuerpo, objetos, colores y ritmo), decide de qué trata
// y arma un escenario donde tú haces lo que pasa en él.
import * as T from 'three';
import { listo, hojas, entender, RAZON } from './director.js';
import { formas, Forma, fundir, M, azar } from './mundo.js';
import { rico, RELOJ, RUIDO, SALIDA, LIN } from './brillo.js';
import { recortar, atlas, malla } from './npcia.js';
import { son, vibra } from './audio.js';
import { Gente, cuerpoEn } from './gente.js';
import { abrirOjo, Actividad } from './acciones.js';
import { juegos } from './retos.js';
const V = T.Vector3, base = new URL('../lib/manos/', import.meta.url).href, a = new V(), b = new V(), c = new V(), Y = new V(0, 1, 0), m4 = new T.Matrix4();
const FS = { wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' };
export const TIPOS = {
  baile: ['Baile', 'Un gorila copia los pasos del video. Toca los círculos al ritmo.'],
  pelea: ['Pelea', 'Tu rival se mueve como la otra persona del video. Pega en los círculos y cubre los rojos.'],
  imita: ['Haz lo mismo', 'Un gorila hace lo que hace la persona del video. Pon tus manos donde van las suyas.'],
  musica: ['Banda', 'Toca los tambores o teclas que se iluminan al ritmo. También puedes tocar libre.'],
  cocina: ['Cocina', 'Corta con la mano los ingredientes que saltan.'],
  tiro: ['Tiro al blanco', 'Agarra el bláster y dales a las dianas.'],
  bateo: ['Bateo', 'Te lanzan la bola: pégale cuando llegue.'],
  portero: ['Portero', 'Detén los balones con las manos antes de que entren.'],
  escalar: ['Escalada', 'Sube la pared y llega al trofeo.'],
  deporte: ['Cancha', 'Agarra balones y mételos en los aros.'],
  mascota: ['Mascota', 'El animal cobra vida: te sigue, lo acaricias y te trae la pelota.'],
  viaje: ['Viaje', 'Avanzas a toda velocidad en una tabla: junta estrellas y esquiva muros.'],
  comida: ['Lluvia de comida', 'Atrapa todo lo que caiga antes del piso.'],
  medida: ['Hecho a tu video', 'Un juego inventado para este video, con su lugar, sus cosas y sus misiones.'],
  paisaje: ['Paseo', 'Entras al video gigante y juntas las luces.'],
};
const GRUPO = { deporte: ['sports ball', 'tennis racket', 'baseball bat', 'baseball glove', 'frisbee'], mascota: ['cat', 'dog', 'bird', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'teddy bear'], viaje: ['car', 'motorcycle', 'bus', 'truck', 'train', 'airplane', 'boat', 'bicycle', 'skateboard', 'surfboard', 'snowboard', 'skis'], comida: ['banana', 'apple', 'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'bowl'] };
const NOMBRE = { 'sports ball': 'un balón', 'tennis racket': 'una raqueta', 'baseball bat': 'un bate', 'baseball glove': 'un guante', frisbee: 'un frisbee', cat: 'un gato', dog: 'un perro', bird: 'un ave', horse: 'un caballo', sheep: 'una oveja', cow: 'una vaca', elephant: 'un elefante', bear: 'un oso', zebra: 'una cebra', giraffe: 'una jirafa', 'teddy bear': 'un peluche', car: 'un auto', motorcycle: 'una moto', bus: 'un camión', truck: 'una camioneta', train: 'un tren', airplane: 'un avión', boat: 'un barco', bicycle: 'una bici', skateboard: 'una patineta', surfboard: 'una tabla de surf', snowboard: 'una tabla de nieve', skis: 'unos esquís', banana: 'un plátano', apple: 'una manzana', sandwich: 'un sándwich', orange: 'una naranja', broccoli: 'brócoli', carrot: 'zanahoria', 'hot dog': 'un hot dog', pizza: 'pizza', donut: 'una dona', cake: 'pastel', bowl: 'un plato' };

let pose, objetos;
const vision = async () => {
  const { PoseLandmarker, ObjectDetector } = await import(base + 'vision_bundle.mjs');
  pose ||= await PoseLandmarker.createFromOptions(FS, { baseOptions: { modelAssetPath: base + 'pose.task', delegate: 'CPU' }, runningMode: 'IMAGE', numPoses: 2 });
  objetos ||= await ObjectDetector.createFromOptions(FS, { baseOptions: { modelAssetPath: base + 'objetos.tflite', delegate: 'CPU' }, scoreThreshold: 0.3, maxResults: 14 });
};

// Golpes por minuto: picos de energía del sonido y su repetición más clara.
async function ritmo(archivo, ini, fin) {
  if (archivo.size > 90e6) return null; let d;
  try { const x = new OfflineAudioContext(1, 1, 22050); d = await x.decodeAudioData(await archivo.arrayBuffer()); } catch { return null; }
  const s = d.getChannelData(0), H = Math.round(d.sampleRate / 100), i0 = Math.floor(ini * 100), n = Math.min(Math.floor(s.length / H), Math.floor(fin * 100)) - i0; if (n < 250) return null; const e = new Float32Array(n); let lp = 0, tot = 0;
  for (let i = 0; i < n; i++) { let k = 0; for (let j = 0; j < H; j++) { lp += (s[(i + i0) * H + j] - lp) * 0.06; k += lp * lp; } e[i] = Math.sqrt(k / H); tot += e[i]; } if (tot / n < 0.002) return null;
  const o = e.map((v, i) => i > 2 ? Math.max(0, v - e[i - 2]) : 0); let mejor = 0, L = 0;
  for (let l = 33; l <= 92; l++) { let k = 0; for (let i = l * 2; i < n; i++) k += o[i] * (o[i - l] + o[i - l * 2] * 0.5); k *= Math.exp(-(Math.log2(l / 52) ** 2) * 0.8); if (k > mejor) { mejor = k; L = l; } }
  if (!L) return null; let f = 0, mf = -1; for (let q = 0; q < L; q++) { let k = 0; for (let i = q; i < n; i += L) k += o[i]; if (k > mf) { mf = k; f = q; } } return { T: L / 100, fase: f / 100, bpm: Math.round(6000 / L) };
}

export class Experiencia {
  constructor(escena, J) { this.J = J; this.escena = escena; this.on = false; this.datos = null; this.manoT = [0, 0]; }
  // ---------- Mirar el video ----------
  async analizar(archivo, ini, fin, avisa) {
    this.olvidar(); this.cancelado = false; const cl = (this.pide?.usa && await listo) || false, D = { ini, fin, url: URL.createObjectURL(archivo) }, v = document.createElement('video'); D.v = v; v.muted = v.playsInline = true; v.preload = 'auto'; v.src = D.url; const sigue = () => { if (this.cancelado) throw new Error('cancelado'); };
    try {
      await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('Tu navegador no puede abrir ese video. Prueba con un MP4')); setTimeout(() => no(new Error('El video tardó demasiado en abrir')), 25000); }); await v.play().catch(() => {}); v.pause(); sigue();
      D.fin = Math.min(fin || v.duration, v.duration); D.dur = Math.max(0.3, D.fin - ini); D.asp = v.videoWidth / v.videoHeight;
      D.va = t => new Promise(ok => { const l = setTimeout(ok, 3000); v.onseeked = () => { clearTimeout(l); ok(); }; v.currentTime = Math.min(t + 0.001, v.duration - 0.03); });
      let claude = null; if (cl) { avisa('Sacando cuadros para Claude…', 0); D.hojas = await hojas(v, D.va, ini, D.dur); sigue(); claude = this.pregunta(D, this.pide.texto ? [{ role: 'user', content: `La persona que subió el video cuenta esto sobre él: "${this.pide.texto}"` }] : []); }
      avisa('Cargando la IA que sigue los movimientos (unos 40 MB la primera vez)…', 0); await vision(); sigue(); let act = null; avisa('Escuchando el ritmo…', 0); const r = await ritmo(archivo, ini, D.fin); sigue();
      const e = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement('canvas'); cv.width = Math.round(v.videoWidth * e); cv.height = Math.round(v.videoHeight * e); const x = cv.getContext('2d', { willReadFrequently: true });
      const va = D.va;
      let N = Math.max(4, Math.round(D.dur * (claude ? 6 : 8))); let hay = {}, col = [], T0 = [], G = new Gente(pose); const t0 = performance.now(); let nObj = 0;
      for (let i = 0; i < N; i++) {
        if (i === 5) { const s = (performance.now() - t0) / 5000; const n2 = Math.max(12, Math.min(N, Math.round((claude ? 28 : 55) / s))); if (n2 < N) { N = n2; hay = {}; col = []; T0 = []; G = new Gente(pose); nObj = 0; i = 0; } }
        const t = D.dur * i / N; await va(ini + t); sigue(); x.drawImage(v, 0, 0, cv.width, cv.height); T0.push(t); const det = objetos.detect(cv).detections; G.cuadro(cv, x, t, det.filter(d => d.categories[0].categoryName === 'person').map(({ boundingBox: B, categories: [k] }) => ({ s: k.score, x: B.originX / cv.width, y: B.originY / cv.height, w: B.width / cv.width, h: B.height / cv.height })));
        if (i % Math.max(1, Math.round(N / Math.min(12, N))) === 0) { nObj++; const vistos = new Set(); for (const d of det) { const k = d.categories[0].categoryName, s = d.categories[0].score; if (vistos.has(k) || s < 0.42) continue; vistos.add(k); const B = d.boundingBox, h = hay[k] ||= { n: 0, s: 0 }; h.n++; if (s > h.s) Object.assign(h, { s, t, x: (B.originX + B.width / 2) / cv.width, y: (B.originY + B.height / 2) / cv.height, w: B.width / cv.width, h: B.height / cv.height }); } this.color(x, cv, col); sigue(); }
        avisa(`Siguiendo los movimientos: ${Math.round((i + 1) / N * 100)}%`, (i + 1) / N);
      }
      if (claude) { avisa('Claude está pensando tu juego…', 1); await claude; sigue(); }
      if (!D.guion) { try { avisa('Cargando la IA que reconoce acciones (29 MB la primera vez)…', 1); await abrirOjo(); act = new Actividad(); for (let i = 0; i < 12; i++) { avisa(`Reconociendo qué hacen: ${Math.round((i + 1) / 12 * 100)}%`, (i + 1) / 12); await va(ini + D.dur * i / 12); sigue(); await act.cuadro(v, v.videoWidth, v.videoHeight); } } catch (er) { sigue(); console.error(er); act = null; } }
      D.hay = hay; D.color = this.paleta(col); D.gente = G.protagonistas(D.dur, T0); Gente.golpes(D.gente, D.asp); D.golpes = D.gente.reduce((q, z) => q + z.golpes.length, 0); if (!hay.person && Object.keys(hay).length) D.gente = []; // sin nadie a la vista, el esqueleto es un falso positivo
      this.elige(D, D.gente.reduce((q, z, i) => z.golpes.length * 2 + z.presente * z.area > D.gente[q].golpes.length * 2 + D.gente[q].presente * D.gente[q].area ? i : q, 0));
      D.T = r?.T || D.pasoCuerpo || 0.55; D.fase = r?.fase || 0; D.bpm = r?.bpm; if (D.dur / D.T < 3) D.T = Math.max(0.35, D.dur / 4);
      // ¿De qué trata?
      const p = k => Math.max(0, ...GRUPO[k].map(o => hay[o] ? hay[o].n / nObj * (0.5 + hay[o].s) : 0)), pts = { baile: D.cuerpo * (D.mov > 0.55 ? 1 : 0.4), deporte: p('deporte') * 1.7, mascota: p('mascota') * 0.95, viaje: p('viaje') * 0.75, comida: p('comida') * 0.7, paisaje: 0.16 };
      if (act?.n && (hay.cat || hay.dog)) { const [si, no] = act.gato > 0 ? ['cat', 'dog'] : ['dog', 'cat']; if (hay[no] && (!hay[si] || hay[no].n > hay[si].n)) hay[si] = hay[no]; delete hay[no]; } this.decide(D, pts, act?.n ? act.lista() : null); const cosa = k => GRUPO[k].filter(o => hay[o]).sort((i, j) => hay[j].n * hay[j].s - hay[i].n * hay[i].s)[0]; D.cosa = { deporte: cosa('deporte'), mascota: cosa('mascota'), viaje: cosa('viaje'), comida: cosa('comida') };
      const partes = []; if (D.gente.length) partes.push(['', 'a una persona', 'a dos personas', 'a tres personas'][D.gente.length]); for (const k in D.cosa) if (D.cosa[k] && hay[D.cosa[k]].n > nObj * 0.25 && (k === D.tipo || hay[D.cosa[k]].s > 0.6)) partes.push(NOMBRE[D.cosa[k]]); D.vio = (partes.length ? 'Vi ' + partes.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' y $1') : D.duda ? '' : 'No reconocí personas ni objetos') + (D.bpm ? `, con música a ${D.bpm} golpes por minuto.` : '.') + (D.duda || ''); D.vio = D.vio.replace(/^[,.\s]+(con m)?/, (_, m) => m ? 'Con m' : '');
      // Recorte del animal o la comida
      const que = D.tipo === 'mascota' ? D.cosa.mascota : D.tipo === 'comida' ? D.cosa.comida : null; if (que) { avisa(`Recortando ${NOMBRE[que]}…`, 1); await new Promise(k => setTimeout(k, 30)); D.at = await this.recorta(v, va, cv, x, ini, hay[que], D.tipo === 'mascota' ? 10 : 1, D.dur).catch(er => { console.error(er); return null; }); sigue(); }
      if (D.guion) await this.aplica(D); this.datos = D; return D;
    } catch (er) { v.removeAttribute('src'); URL.revokeObjectURL(D.url); throw er; }
  }
  // ---------- Claude ve el video ----------
  async pregunta(D, extra) { this.corta = new AbortController(); D.porque = ''; try { const g = await entender(D.hojas, extra, this.corta.signal, t => this.dice?.(t)); g.yo = 0; D.guion = g; return true; } catch (er) { console.warn('Claude', er?.code || er, er?.message || ''); D.nunca = ['not_granted', 'sampling_disabled', 'images_unavailable'].includes(er?.code); D.porque = RAZON[er?.code] || (er?.code === 'cancelled' ? '' : 'Claude no pudo responder.'); return false; } }
  cancelar() { this.cancelado = true; this.corta?.abort(); }
  async corregir(texto) { const D = this.datos, g = D.guion, u = texto ? `La persona que subió el video dice: "${texto}". Tiene razón: vuelve a mirar los cuadros con eso en mente y corrige lo que haga falta (qué pasa, quiénes son, cosas y misiones).` : 'Diseña otro juego distinto para el mismo video.', ok = await this.pregunta(D, [...(g ? [{ role: 'assistant', content: g.crudo }] : []), { role: 'user', content: u + ' Responde otra vez con el JSON completo.' }]); if (ok) await this.aplica(D); return ok; }
  // Une a cada personaje con la persona que se siguió en el video y saca su foto
  async aplica(D) {
    const G = D.guion, H = D.hojas, usados = new Set(); for (const p of G.personas) {
      const t = H.t[Math.min(H.t.length, p.cuadro) - 1], pares = p.cuerpo ? [] : D.gente.filter(g => !usados.has(g) && g.pasos.length).map(g => { const m = g.m.reduce((q, z) => Math.abs(z.t - t) < Math.abs(q.t - t) ? z : q).b; return [Math.hypot(Math.max(m.x - p.x, 0, p.x - m.x - m.w), Math.max(m.y - p.y, 0, p.y - m.y - m.h)) + Math.hypot(m.x + m.w / 2 - p.x, m.y + m.h * 0.3 - p.y) * 0.3, g]; }).sort((a, b) => a[0] - b[0]); if (pares[0]?.[0] < 0.25) { p.pista = pares[0][1]; usados.add(p.pista); }
      if (p.quien === 'tú') continue; await D.va(D.ini + t); const v = D.v, h = Math.min(v.videoHeight, v.videoWidth * 1.25) * 0.62, w = h * 0.8, f = document.createElement('canvas'); f.width = 160; f.height = 200; f.getContext('2d').drawImage(v, T.MathUtils.clamp(p.x * v.videoWidth - w / 2, 0, v.videoWidth - w), T.MathUtils.clamp(p.y * v.videoHeight - h * 0.42, 0, v.videoHeight - h), w, h, 0, 0, 160, 200); p.foto = f;
    }
    D.tipo = 'medida'; D.orden = ['medida', ...(G.hecho ? [G.hecho] : []), ...D.orden.filter(k => k !== 'medida' && k !== G.hecho)]; this.papel(D, 0);
  }
  papel(D, i) { const p = D.guion.personas[i], k = D.gente.indexOf(p.pista); D.guion.yo = i; if (k >= 0) this.elige(D, k); }
  async recorta(v, va, cv, x, ini, h, max, dur) {
    const cu = []; let px = h.x, py = h.y; const copia = () => { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; k.getContext('2d', { willReadFrequently: true }).drawImage(cv, 0, 0); return k; };
    for (let i = 0; i < max && h.t + i / 8 < dur; i++) { await va(ini + h.t + i / 8); x.drawImage(v, 0, 0, cv.width, cv.height); const img = copia(), r = await recortar(img, px, py), z = cu.at(-1)?.r; if (!r || z && (r.n < z.n * 0.55 || r.n > z.n * 1.8)) break; if (z) { px += r.cx - z.cx; py += r.cy - z.cy; } cu.push({ img, r }); }
    return cu.length ? atlas(cu) : null;
  }
  color(x, cv, col) { const d = x.getImageData(0, 0, cv.width, cv.height).data, W = cv.width, H = cv.height; for (let i = 0; i < 260; i++) { const px = Math.random() * W | 0, py = Math.random() * H | 0, k = (py * W + px) * 4; col.push([d[k] / 255, d[k + 1] / 255, d[k + 2] / 255, py / H]); } }
  paleta(col) {
    const prom = f => { const l = col.filter(f), r = [0, 0, 0]; for (const q of l) for (let i = 0; i < 3; i++) r[i] += q[i] / l.length; return new T.Color().setRGB(...r, T.SRGBColorSpace); }, h = {}, t = {}; let vivos = [];
    for (const q of col) { const k = new T.Color().setRGB(q[0], q[1], q[2], T.SRGBColorSpace).getHSL(h, T.SRGBColorSpace), w = k.s * (1 - Math.abs(k.l * 2 - 1)); if (w > 0.18) vivos.push([k.h, w]); }
    const cub = new Float32Array(18); for (const [q, w] of vivos) cub[Math.min(17, q * 18 | 0)] += w; const ord = [...cub.keys()].sort((i, j) => cub[j] - cub[i]), h1 = cub[ord[0]] ? (ord[0] + 0.5) / 18 : 0.58, o2 = ord.find(i => cub[i] > 0 && Math.min(Math.abs(i - ord[0]), 18 - Math.abs(i - ord[0])) > 2), h2 = o2 !== undefined ? (o2 + 0.5) / 18 : (h1 + 0.42) % 1;
    const arriba = prom(q => q[3] < 0.35), abajo = prom(q => q[3] > 0.7), luz = prom(() => true).getHSL(t, T.SRGBColorSpace).l; return { arriba, abajo, uno: new T.Color().setHSL(h1, 0.85, 0.55, T.SRGBColorSpace), dos: new T.Color().setHSL(h2, 0.85, 0.58, T.SRGBColorSpace), luz };
  }
  cuerpo(t, out) { return cuerpoEn(this.datos, t, this.datos.dur, out); }
  // Quién eres tú en el video
  elige(D, i) { D.yo = i; const g = D.gente[i]; D.pasos = g?.pasos || []; D.mov = g?.mov || 0; D.cuerpo = g?.presente || 0; D.pasoCuerpo = g?.pasoCuerpo; }
  otros() { const D = this.datos; return D.gente.filter((_, i) => i !== D.yo).sort((p, q) => q.golpes.length - p.golpes.length || q.presente - p.presente); }
  // Junta lo que se hace (acciones), los objetos y los golpes para elegir el juego.
  decide(D, viejo, l) {
    const S = {}; for (const k in TIPOS) if (k !== 'medida') S[k] = 0; if (!l) { for (const k in viejo) S[k] = viejo[k]; if (S.baile) { S.imita = S.baile; S.baile *= 0.6; } if (D.golpes > 1) S.pelea = 0.9; } else {
      for (const a of l) S[a.tipo] += a.p; const mas = (k, n) => { S[k] += Math.min(0.5, n); }; const bola = ['deporte', 'portero', 'bateo'].sort((i, j) => S[j] - S[i])[0]; mas(bola, viejo.deporte * 0.15); mas('viaje', viejo.viaje * 0.25); mas('comida', viejo.comida * 0.2); mas('mascota', viejo.mascota * (D.cuerpo > 0.5 ? 0.2 : 0.6));
      S.pelea *= D.gente.length > 1 && D.golpes > 1 ? 1.25 : 0.8; if (D.bpm && D.mov > 0.6) S.baile *= 1.4; if (!D.gente.length) for (const k of ['baile', 'pelea', 'imita']) S[k] *= 0.25;
    }
    D.pts = S; D.orden = Object.keys(S).sort((i, j) => S[j] - S[i]); D.tipo = D.orden[0]; D.acc = l; if (!l) return; const a = l.find(q => q.tipo === D.tipo), o = l.filter(q => q !== a && q.p > 0.08).slice(0, 2).map(q => q.texto), n = D.gente.length; D.accion = a.id;
    const que = a.id === 'mascota' && !n ? '' : a.id === 'paisaje' ? ' Es un paisaje.' : ` ${a.p > 0.45 ? '' : a.p > 0.2 ? 'Creo que ' : 'No es seguro, pero tal vez '}${n > 1 ? 'están' : 'está'} ${a.texto}.`; D.duda = que.replace(/^ ([a-zé])/, (_, z) => ' ' + z.toUpperCase()) + (que && a.p < 0.45 && o.length ? ` También podría ser ${o.join(' o ')}.` : '');
  }

  // ---------- Armar el escenario ----------
  montar(tipo) {
    const J = this.J, D = this.datos, me = tipo === 'medida', LU = me ? D.guion.lugar : {}; this.guion = D.guion; const C = me ? this.colores() : D.color, m = J.mundo; this.camina = this.lejos = false; this.tipo = tipo; this.on = true; this.g = new T.Group(); this.escena.add(this.g); this.mios = []; this.puntos = 0; this.racha = 0; this.total = 0; this.bien = 0; this.vuelta = 0; this.tp = -1; this.luz = 0; this.fijos = []; this.listo = false;
    // guarda el mundo normal
    const dep = ['mascota', 'paisaje', 'comida', 'tiro', 'bateo', 'portero', 'escalar', 'imita'].includes(tipo) || me && LU.piso === 'pasto' && !LU.cuarto; this.g0 = { formas: formas.splice(0), cosas: J.cosas.l, dron: J.cosas.dron, monos: J.monos.l, juego: J.monos.juego, trae: J.monos.trae, vis: [], uc: [m.uc.c1.value.clone(), m.uc.c2.value.clone(), m.uc.c3.value.clone()], fog: this.escena.fog.color.clone(), lej: [this.escena.fog.near, this.escena.fog.far], amb: m.amb.intensity, ambc: [m.amb.color.clone(), m.amb.groundColor.clone()], sol: m.sol.intensity };
    J.portales.quitar(); const oculta = o => { if (o) { this.g0.vis.push([o, o.visible]); o.visible = false; } }; for (const o of [m.malla, m.piso, m.hojas, m.pasto, m.flores, ...J.adornos(), ...J.cosas.l.map(e => e.o), ...J.cosas.dron.map(e => e.o)]) oculta(o); J.cosas.l = []; J.cosas.dron = [];
    J.monos.juego = false; if (J.monos.trae === 'yo') J.monos.trae = J.monos.l[0]; if (tipo === 'viaje' || me || D.modo) { for (const q of J.monos.l) oculta(q.o); J.monos.l = []; }
    // ambiente con los colores del video
    const noche = tipo === 'box' || tipo === 'baile' || tipo === 'musica' || C.luz < 0.24, n = (col, s, l) => { const h = {}; col.getHSL(h, T.SRGBColorSpace); return new T.Color().setHSL(h.h, Math.min(1, h.s * s + 0.08), l, T.SRGBColorSpace); }, puro = (u, q) => { const h = q.clone().convertLinearToSRGB(); u.value.copy(h); };
    const c1 = noche ? n(C.uno, 0.8, 0.24) : n(C.arriba, 0.9, 0.84), c2 = noche ? n(C.uno, 0.9, 0.11) : n(C.arriba, 1.3, 0.64), c3 = noche ? n(C.dos, 0.8, 0.05) : n(C.arriba, 1.5, 0.42); puro(m.uc.c1, c1); puro(m.uc.c2, c2); puro(m.uc.c3, c3); m.uc.estrella.value = noche ? 1 : 0; m.uc.nube.value = noche ? 0 : 1; this.escena.fog.color.copy(c1); this.escena.fog.near = 26; this.escena.fog.far = 95;
    m.amb.color.copy(noche ? n(C.uno, 0.6, 0.72) : new T.Color('#e6f3ff')); m.amb.groundColor.copy(n(C.dos, 0.7, 0.4)); m.amb.intensity = noche ? 1.7 : 1.7; m.sol.intensity = noche ? 1.5 : 3; this.noche = noche; if (LU.cuarto) { m.amb.color.set('#fff4e2'); m.amb.groundColor.set('#e6d3bd'); m.amb.intensity = 2.3; m.sol.intensity = LU.noche ? 1.4 : 2.2; }
    // piso
    formas.push(Object.assign(new Forma('suelo'), { portal: true })); const pis = me ? C.abajo.clone().multiplyScalar(noche ? 0.35 : 1.05) : n(C.abajo, 1.1, noche ? 0.12 : 0.45); this.modo0 = me ? { madera: 4, azulejo: 5, agua: 6 }[LU.piso] || 0 : tipo === 'baile' || tipo === 'musica' ? 1 : tipo === 'deporte' ? 2 : tipo === 'viaje' ? 3 : 0;
    this.up = { reloj: RELOJ, base: { value: pis }, uno: { value: C.uno }, dos: { value: C.dos }, golpe: { value: 0 }, modo: { value: this.modo0 }, corre: { value: 0 }, neb: { value: this.escena.fog.color } };
    const piso = new T.Mesh(new T.CircleGeometry(95, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ clipping: false, uniforms: this.up, vertexShader: 'varying vec3 w;varying float z;void main(){w=position;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;gl_Position=projectionMatrix*q;}', fragmentShader: `varying vec3 w;varying float z;uniform vec3 base,uno,dos,neb;uniform float reloj,golpe,modo,corre;${RUIDO}
      void main(){vec3 p=w;p.z-=corre;vec3 c=base*(.62+.7*fb(vec3(p.xz*.8,1.)));float af=clamp(z*.02,.004,.2);
      if(modo>.5&&modo<1.5){vec2 q=w.xz/1.1,i=floor(q),f=abs(fract(q)-.5);float bo=smoothstep(.5,.5-af*2.,max(f.x,f.y)+.03),k=az(vec3(i,floor(reloj*1.7)));vec3 l=mix(uno,dos,step(.5,az(vec3(i,3.))));float r=smoothstep(10.5,8.,length(w.xz-vec2(0.,3.)));c=mix(c,l*(.06+smoothstep(.45,1.,k)*(.35+golpe*1.1))*bo,r);}
      if(modo>1.5&&modo<2.5){float d=length(w.xz-vec2(0.,7.));float l=smoothstep(af+.05,.05,abs(d-5.))+smoothstep(af+.05,.05,abs(w.z+6.))+smoothstep(af+.05,.05,abs(abs(w.x)-9.));c=mix(c,vec3(.95),min(l,1.)*.8);}
      if(modo>3.5&&modo<4.5){vec2 q=p.xz*vec2(3.2,.42);q.y+=az(vec3(floor(q.x),7.,1.))*3.;vec2 f=fract(q);c=base*(.72+.34*az(vec3(floor(q),2.))+.3*fb(vec3(p.x*14.,p.z*1.2,3.)));c*=mix(.45,1.,smoothstep(0.,.05+af,min(f.x,1.-f.x)))*mix(.6,1.,smoothstep(0.,.012+af*.2,f.y));}
      if(modo>4.5&&modo<5.5){vec2 q=p.xz/.8,f=abs(fract(q)-.5);c=base*(.9+.14*az(vec3(floor(q),4.)));c*=mix(.62,1.,smoothstep(.5,.48-af,max(f.x,f.y)));}
      if(modo>5.5){float o=fb(vec3(p.xz*.9+vec2(reloj*.25,0.),reloj*.3)),u=fb(vec3(p.xz*2.6-vec2(0.,reloj*.4),reloj*.5));c=base*(.7+.5*o)+vec3(.5,.7,.8)*smoothstep(.56,.75,u)*.45;}
      if(modo>2.5&&modo<3.5){float v=smoothstep(6.4,5.8,abs(w.x));c=mix(c*1.1,vec3(.045,.045,.06)*(.8+.5*fb(p*3.)),v);c+=uno*smoothstep(.16+af,.1,abs(abs(w.x)-5.5))*1.6;c+=vec3(.8)*smoothstep(.09+af,.05,abs(abs(w.x)-1.9))*step(.5,fract(p.z*.16));}
      c=mix(c,neb,smoothstep(26.,95.,z));gl_FragColor=vec4(c,1.);${SALIDA}}` })); piso.position.y = 0.002; this.g.add(piso);
    // pantalla curva con el video
    const v = D.v; this.tx = new T.VideoTexture(D.modo ? document.createElement('video') : v); this.tx.colorSpace = T.NoColorSpace; const gr = tipo === 'paisaje', alt = gr ? 11 : tipo === 'viaje' ? 15 : Math.min(me ? 5.2 : 6.4, 11 / D.asp), an = alt * D.asp, R = gr ? Math.max(11, an / 2.9) : tipo === 'viaje' ? 70 : 16, th = Math.min(3.4, an / R), gp = new T.PlaneGeometry(1, 1, 48, 1), P = gp.attributes.position; const cz = gr ? 5 : tipo === 'viaje' ? 7 : 9, y0 = gr ? 0.1 : tipo === 'viaje' ? 4 : 1;
    for (let i = 0; i < P.count; i++) { const q = P.getX(i) * th; P.setXYZ(i, Math.sin(q) * R, y0 + (P.getY(i) + 0.5) * alt, cz - Math.cos(q) * R); }
    const pan = new T.Mesh(gp, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { tx: { value: this.tx }, f: { value: gr ? 1 : 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', transparent: gr, fragmentShader: `uniform sampler2D tx;uniform float f;varying vec2 u;${LIN}void main(){float a=f>.5?smoothstep(0.,.06,u.x)*smoothstep(1.,.94,u.x)*smoothstep(1.,.9,u.y):1.;gl_FragColor=vec4(lin(texture2D(tx,u).rgb),a);${SALIDA}}` })); pan.frustumCulled = false; this.pan = new T.Group(); this.g.add(this.pan); if (!D.modo) this.pan.add(pan); this.pz = cz - R;
    if (!gr && tipo !== 'viaje' && !D.modo) { const k = gp.clone(), Q = k.attributes.position; for (let i = 0; i < Q.count; i++) { Q.setY(i, Q.getY(i) < y0 + 0.1 ? y0 - 0.18 : y0 + alt + 0.18); Q.setZ(i, Q.getZ(i) - 0.12); Q.setX(i, Q.getX(i) * 1.02); } this.pan.add(new T.Mesh(k, new T.MeshBasicMaterial({ color: C.uno.clone().multiplyScalar(noche ? 1.6 : 0.9), side: T.DoubleSide }))); }
    // cerros y adorno
    if (tipo !== 'baile' && tipo !== 'musica' && tipo !== 'box' && !LU.cuarto) { const l = []; for (let i = 0; i < 20; i++) { const q = i / 20 * 6.283, r = 9 + (i * 7 % 5) * 1.6; if (tipo === 'viaje' && Math.abs(Math.sin(q)) < 0.45) continue; l.push([new T.IcosahedronGeometry(r, 4), n(C.abajo, 1.2, (noche ? 0.14 : 0.36) + (i % 3) * 0.05), M(Math.sin(q) * 46, -r * 0.35, Math.cos(q) * 46)]); } this.g.add(new T.Mesh(fundir(l), rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.4, escala: 0.8 }))); }
    if (dep) { this.prado(n(C.abajo, 1.3, noche ? 0.25 : 0.42)); }
    // marcador
    const cn = document.createElement('canvas'); cn.width = 1024; cn.height = 150; this.mx = cn.getContext('2d'); this.mt = new T.CanvasTexture(cn); this.mt.colorSpace = T.SRGBColorSpace; const ma = new T.Mesh(new T.PlaneGeometry(tipo === 'viaje' ? 9 : me ? 8 : 5.4, tipo === 'viaje' ? 1.32 : me ? 1.17 : 0.79), new T.MeshBasicMaterial({ map: this.mt, transparent: true, fog: false })); ma.position.set(0, tipo === 'viaje' ? 6.2 : gr ? 3.4 : y0 + alt + (me ? 0.95 : 0.75), tipo === 'viaje' ? -24 : gr ? -3 : this.pz + 0.4); if (D.modo) { ma.position.set(0, 4.25, -0.6); ma.scale.setScalar(0.85); } this.pan.add(ma); this.marca(TIPOS[tipo]?.[0] || '');
    this['pon_' + tipo](n); J.monos.l.forEach(q => { q.exper ??= q.pers; });
    if (tipo !== 'viaje' && !me && !D.modo) J.monos.l.filter(q => q !== this.mascota).forEach((q, i) => { const s = i % 2 ? 1 : -1, z = 4.4 - (i >> 1) * 1.9; q.p.set(s * (4.6 + (i >> 1) * 0.35), 0.6, z); q.v.set(0, 0, 0); q.ko = 0; q.salto = azar(0.5); q.pers = 'bailarin'; q.fijo = q.p.clone(); });
    v.muted = false; v.currentTime = D.ini + 0.001; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  }
  prado(col) {
    const g = this.J.mundo.pasto, N = Math.min(3600, g.count), p = new T.InstancedMesh(g.geometry, g.material, N), o = new T.Object3D(), c0 = new T.Color(); for (let i = 0; i < N; i++) { const q = azar(6.283), d = 2 + Math.pow(Math.random(), 0.7) * 26, e = azar(0.7, 1.6); o.position.set(Math.cos(q) * d, 0, 4 + Math.sin(q) * d); o.rotation.y = q * 9; o.scale.setScalar(e); o.updateMatrix(); p.setMatrixAt(i, o.matrix); p.setColorAt(i, c0.copy(col).offsetHSL(azar(-0.02, 0.03), 0, azar(-0.06, 0.08))); } p.frustumCulled = false; this.g.add(p);
  }
  marca(t, s = '') { const x = this.mx; x.clearRect(0, 0, 1024, 150); x.fillStyle = 'rgba(24,14,30,.82)'; x.beginPath(); x.roundRect(4, 4, 1016, 142, 60); x.fill(); x.fillStyle = '#fff3dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; let k = 66; do x.font = `${k--}px "Lilita One", Nunito, sans-serif`; while (x.measureText(t + s).width > 930); x.fillText(t + s, 512, 78); this.mt.needsUpdate = true; }
  bueno(p, k = 10, col = '#ffd23f') { this.puntos += k * (1 + Math.min(4, this.racha / 5 | 0)); this.racha++; this.bien++; son('agarrar'); vibra(25); this.J.cosas.chispas(p, col, 12, 2.4, 0.02); this.luz = 1; }
  toca(p, r = 0.3) { const J = this.J; return J.jug.manos.some(h => h.act && (h.pos.distanceTo(p) < r || [4, 8, 12].some(k => h.P[k].distanceTo(p) < r * 0.7))); }

  // ---------- Baile ----------
  pon_baile(n) {
    const D = this.datos, C = D.color; formas.push(new Forma('cil', new V(0, 0.15, 0), null, 3, 0.15)); const t = new T.Mesh(fundir([[new T.CylinderGeometry(3, 3.1, 0.3, 40), n(C.uno, 0.6, 0.3), M(0, 0.15, 0)]]), rico(new T.MeshLambertMaterial({ vertexColors: true }))), a0 = new T.Mesh(new T.TorusGeometry(3.05, 0.05, 8, 60).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: C.dos.clone().multiplyScalar(2) })); a0.position.y = 0.3; this.g.add(t, a0);
    this.J.cab.z = 5.6; const boc = []; for (const s of [-1, 1]) for (const y of [0, 1.15]) boc.push([new T.BoxGeometry(1.2, 1.1, 0.9), '#26222e', M(s * 6.6, 0.55 + y, -3.4, 0, -s * 0.4)], ...[-0.24, 0.24].map(q => [new T.CylinderGeometry(q < 0 ? 0.34 : 0.17, q < 0 ? 0.34 : 0.17, 0.08, 24), C.dos, M(s * 6.6 - s * 0.17, 0.55 + y + q * 1.05, -2.98, Math.PI / 2, 0, s * 0.4)])); this.g.add(new T.Mesh(fundir(boc), rico(new T.MeshLambertMaterial({ vertexColors: true }))));
    this.rayos = [-2, -1, 1, 2].map((s, i) => { const g = new T.ConeGeometry(0.9, 11, 24, 1, true).translate(0, -5.5, 0), r = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: i % 2 ? C.uno : C.dos }, k: { value: 0.3 } }, vertexShader: 'varying float y;varying vec3 n,q;void main(){y=-position.y/11.;vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);q=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: `uniform vec3 c;uniform float k;varying float y;varying vec3 n,q;void main(){float f=pow(abs(dot(normalize(n),normalize(q))),1.5);gl_FragColor=vec4(c*k,(1.-y)*f*.55);${SALIDA}}` })); r.position.set(s * 2.6, 9.5, -3); this.g.add(r); return r; });
    this.coro([[0, 0.3, 0, 1.12, C.uno], [-1.9, 0.3, -0.9, 0.82, C.dos], [1.9, 0.3, -0.9, 0.82, C.dos]]);
    // pasos: en cada compás, a dónde va cada mano (como espejo)
    const paso = D.T * Math.ceil(0.82 / D.T - 0.05); this.ev = []; let k = 0; for (let t0 = D.fase % paso + (D.dur > 4 ? Math.ceil(1.4 / paso) * paso : paso * 0.5); t0 < D.dur - 0.15; t0 += paso, k++) { const L = this.cuerpo(t0, []), A = L && this.cuerpo(Math.max(0, t0 - 0.35), []); let q = [1, 1]; if (L) q = [16, 15].map(i => L[i].distanceTo(A[i])); const dos = L ? Math.min(...q) > 0.12 || k % 4 === 3 : k % 4 === 3, m0 = Math.max(...q) < 0.08 ? k % 2 : q[1] > q[0] ? 1 : 0; for (const i of dos ? [0, 1] : [m0]) this.ev.push({ t: t0, i, p: this.blanco(L, i, k) }); } this.haceAros();
  }
  // gorilas: el del centro hace lo de la persona que elegiste; los demás, lo de las otras
  coro(l) { const o = this.otros(); this.gorilas = this.datos.pasos.length ? l.map((q, i) => { const g = new Gorila(this.g, ...q); g.quien = i ? o[(i - 1) % Math.max(1, o.length)] || null : null; g.L = []; return g; }) : []; this.L = []; }
  baila(L, dt, t) { if (L) this.gorilas.forEach(g => g.pose(g.quien && cuerpoEn(g.quien, t, this.datos.dur, g.L) || L, dt)); }
  haceAros() {
    const an = new T.TorusGeometry(0.105, 0.014, 10, 36), an2 = new T.TorusGeometry(0.105, 0.007, 8, 36), di = new T.CircleGeometry(0.098, 28); this.gDisco = di; this.gEscudo = new T.CircleGeometry(0.125, 6); this.aros = Array.from({ length: 8 }, () => { const g = new T.Group(), mt = () => new T.MeshBasicMaterial({ transparent: true, depthTest: false, fog: false, side: T.DoubleSide }), x = [new T.Mesh(di, mt()), new T.Mesh(an, mt()), new T.Mesh(an2, mt())]; x.forEach((o, i) => { o.renderOrder = 90 + i; g.add(o); }); g.visible = false; this.escena.add(g); return { g, x }; });
  }
  blanco(L, i, k = 0) { // posición de la mano del bailarín, llevada a lo que alcanza tu mano y ve la cámara
    if (!L) return new V((i ? 1 : -1) * (0.16 + 0.14 * (k % 3) / 2), -0.12 + 0.14 * Math.sin(k * 2.1 + i), -0.55); const s = b.copy(L[11]).add(L[12]).multiplyScalar(0.5), t = Math.max(0.3, s.distanceTo(c.copy(L[23]).add(L[24]).multiplyScalar(0.5))), w = L[i ? 15 : 16]; return new V(T.MathUtils.clamp((w.x - s.x) / t * 0.3, -0.34, 0.34) + (i ? 0.05 : -0.05), T.MathUtils.clamp(-0.06 + (w.y - s.y) / t * 0.2, -0.3, 0.12), -0.55);
  }
  tick_baile(dt, t) {
    const J = this.J, D = this.datos, L = this.cuerpo(t, this.L); const f = 1 - ((t - D.fase + D.T * 8) % D.T) / D.T; this.up.golpe.value = f * f; this.rayos.forEach((r, i) => { r.rotation.set(0.5 + Math.sin(t * 0.9 + i) * 0.35, 0, Math.sin(t * 1.3 + i * 2) * 0.55); r.material.uniforms.k.value = 0.5 + f * f * 1.3; }); this.baila(L, dt, t); this.ritmica(dt, t, L);
  }
  // Círculos que hay que tocar a tiempo (baile, pelea y haz lo mismo)
  ritmica(dt, t, L) {
    const J = this.J; let n = 0; this.viendo = [];
    for (const e of this.ev) {
      if (e.v !== this.vuelta) { e.v = this.vuelta; e.hecho = false; } const q = e.t - t; if (e.hecho || q > 1.15) continue; if (q < -0.35) { e.hecho = true; this.total++; this.racha = 0; this.fallo ? this.fallo(e) : this.refresca(); continue; } const A = this.aros[n++]; if (!A) break;
      const p = (e.w ||= new V()).copy(e.p).applyAxisAngle(Y, J.modo === 'tactil' ? J.yaw : 0).add(J.cab); if (J.modo === 'tactil') p.y = J.cab.y + e.p.y * 0.8 + 0.02; const k = Math.max(0, q / 1.15), cl = e.cubre ? '#ff2d3d' : e.i ? '#ff8a1f' : '#2aa7ff'; A.x[0].geometry = e.cubre ? this.gEscudo : this.gDisco; A.g.visible = true; A.g.position.copy(p); A.g.scale.setScalar(J.modo === 'tactil' ? 0.72 : 0.9); A.g.lookAt(J.cab); A.x[0].material.color.set(cl); A.x[0].material.opacity = 0.28 + (q < 0.3 ? 0.4 : 0); A.x[1].material.color.set(cl).multiplyScalar(1.7); A.x[1].material.opacity = 1; A.x[2].material.color.set('#fff'); A.x[2].material.opacity = 1 - k * 0.6; A.x[2].scale.setScalar(1 + k * 1.1); this.viendo.push(e);
      if (Math.abs(q) < 0.35 && this.toca(p, 0.17)) this.atina(e, Math.abs(q));
    }
    for (; n < this.aros.length; n++) this.aros[n].g.visible = false;
    // en táctil tus manos bailan solas y van a donde tocas
    this.manoT[0] -= dt; this.manoT[1] -= dt; if (J.modo === 'tactil') this.idea = [0, 1].map(i => this.manoT[i] > 0 && this.dest?.[i] || this.blanco(L, i));
  }
  atina(e, q) { if (this.acierto) return this.acierto(e, q); e.hecho = true; this.total++; this.bueno(e.w, q < 0.16 ? 20 : 10, e.i ? '#ff8a1f' : '#2aa7ff'); this.J.monos.l.forEach(m => { if (this.racha % 8 === 0) m.fiesta = 2; }); if (this.racha % 8 === 0) this.J.aviso(`¡${this.racha} seguidos!`, 1.2); this.refresca(); }
  refresca() { this.marca(`${this.puntos} puntos`, this.racha > 1 ? `   Racha ${this.racha}` : ''); }
  // toque en pantalla (modo táctil). Devuelve true si le pegó a un círculo.
  toque(x, y, cam, W, H) { if (!this.on) return false; if (!this.aros) return this.toqueLibre?.(x, y, cam, W, H) || false; let mejor, m = Math.max(58, H * 0.15); for (const e of this.viendo || []) { a.copy(e.w).project(cam); const d = Math.hypot((a.x + 1) / 2 * W - x, (1 - a.y) / 2 * H - y); if (a.z < 1 && d < m) { m = d; mejor = e; } } if (!mejor) return this.toqueLibre?.(x, y, cam, W, H) || false; const q = mejor.t - this.t; (this.dest ||= [])[mejor.i] = mejor.p.clone(); this.manoT[mejor.i] = 0.25; if (Math.abs(q) < 0.4) this.atina(mejor, Math.abs(q)); return true; }

  // ---------- Cancha ----------
  pon_deporte() {
    const D = this.datos, C = D.color, J = this.J, tubo = (x, y, z, h) => [new T.CylinderGeometry(0.07, 0.09, h, 12), '#4a4f63', M(x, y, z)]; const l = []; this.aro = [[0, 3, -2.6], [-3.6, 2.3, 0], [3.6, 2.3, 0]].map(([x, y, z], i) => { const g = new T.Group(); g.position.set(x, y, z); g.add(new T.Mesh(new T.TorusGeometry(0.62, 0.05, 12, 40).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#ff5d1f', roughness: 0.3, emissive: '#5a1800' }))); const red = new T.Mesh(new T.CylinderGeometry(0.6, 0.36, 0.7, 14, 4, true).translate(0, -0.36, 0), new T.MeshBasicMaterial({ color: '#fff', wireframe: true, transparent: true, opacity: 0.6 })); g.add(red); this.g.add(g); l.push(tubo(x, y / 2 - 0.2, z - 1, y + 0.6), [new T.BoxGeometry(1.9, 1.15, 0.08), '#f6f1e6', M(x, y + 0.5, z - 0.76)], [new T.BoxGeometry(0.62, 0.42, 0.02), '#e5383b', M(x, y + 0.38, z - 0.71)], [new T.BoxGeometry(0.08, 0.06, 0.2), '#4a4f63', M(x, y, z - 0.7)]); formas.push(new Forma('caja', new V(x, y + 0.5, z - 0.76), null, 0.95, 0.575, 0.05), new Forma('cil', new V(x, y / 2 - 0.2, z - 1), null, 0.09, y / 2 + 0.3)); return { p: g.position, red, v: 0, i }; });
    this.g.add(new T.Mesh(fundir(l), rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.1 }))); const go = fundir([[new T.IcosahedronGeometry(0.24, 5), '#ffffff']]); const E2 = () => rico(new T.MeshStandardMaterial({ vertexColors: true, color: '#ff8a2a', roughness: 0.55 }), { grano: 0.2, escala: 30, borde: 0.4, clave: 'balon', color: '{vec3 q=normalize(vO);float l=min(min(abs(q.x),abs(q.y)),abs(abs(q.z)-.62));diffuseColor.rgb*=mix(.12,1.,smoothstep(.015,.035,l));}' });
    this.balon = []; for (let i = 0; i < 6; i++) { const e = J.cosas.crea('pelota', go, new V((i - 2.5) * 0.7, 0.5, 4.9), 0.24, E2()); e.casa = e.p.clone(); e.rebote = 0.72; e.agarrable = true; this.balon.push(e); } if (D.pasos.length) { this.gorilas = [new Gorila(this.g, -2, 0, -3.2, 1, C.uno), new Gorila(this.g, 2, 0, -3.2, 1, C.dos)]; this.L = []; } this.marca('Canastas: 0');
  }
  tick_deporte(dt, t) {
    const L = this.L && this.cuerpo(t, this.L); if (L) this.gorilas.forEach(g => g.pose(L, dt));
    for (const o of this.aro) { o.v = Math.max(0, o.v - dt * 2); o.red.scale.set(1, 1 + o.v * 0.4, 1); }
    for (const e of this.balon) { if (e.mano) { e.quietoT = 0; e.yo = 0; e.tuya = true; continue; } if (e.tuya) { e.tuya = false; this.apunta(e); } for (const o of this.aro) { const d = Math.hypot(e.p.x - o.p.x, e.p.z - o.p.z), y = e.p.y - o.p.y; if (e.yo > 0 && y <= 0 && e.ao === o && d < 0.56) { o.v = 1; this.bueno(o.p, o.i ? 20 : 30); this.marca(`Canastas: ${this.bien}`, `   ${this.puntos} puntos`); son('banana'); this.J.aviso(this.racha > 2 ? `¡${this.racha} canastas!` : '¡Canasta!', 1.3); } if (d < 1.4) { e.ao = o; e.yo = y; } // empujoncito hacia el aro
      if (d < 1 && y > 0 && y < 1 && e.v.y < 0) { e.v.x += (o.p.x - e.p.x) * dt * 14; e.v.z += (o.p.z - e.p.z) * dt * 14; } } e.quietoT = e.p.distanceTo(e.casa) > 3 && e.v.length() < 1.2 ? (e.quietoT || 0) + dt : 0; if (e.quietoT > 2.5 || Math.hypot(e.p.x, e.p.z) > 24) { e.p.copy(e.casa).y = 1.4; e.v.set(0, 0, 0); e.quietoT = 0; this.J.cosas.chispas(e.p, '#fff', 5, 1.5, 0.04); } }
  }

  apunta(e) { // ayuda: si lanzas más o menos hacia un aro, corrige el tiro para que llegue por arriba
    const J = this.J, tac = J.modo === 'tactil', d = tac ? b.set(0, 0, -1).applyQuaternion(J.qCab) : b.copy(e.v); if (!tac && d.length() < 2.2) return; const y = Math.atan2(d.x, d.z); let o = null, m = tac ? 0.3 : 0.5;
    for (const x of this.aro) { const k = Math.atan2(x.p.x - e.p.x, x.p.z - e.p.z) - y, q = Math.abs(Math.atan2(Math.sin(k), Math.cos(k))); if (q < m) { m = q; o = x; } } if (!o) return;
    const dx = o.p.x - e.p.x, dz = o.p.z - e.p.z, D = Math.hypot(dx, dz), t = 0.75 + D * 0.07; a.set(dx / t, (o.p.y + 0.1 - e.p.y) / t + 5.5 * t, dz / t); e.v.lerp(a, tac ? 1 - Math.min(0.12, m * 0.3) : 0.8); e.lanzo = true;
  }

  // ---------- Mascota ----------
  pon_mascota() {
    const J = this.J, at = this.datos.at; if (at) { this.mascota = J.monos.nuevoIA(at, 0, 3.4, 'carinoso'); } else { this.mascota = J.monos.l[0]; this.mascota.p.set(0, 0.6, 3.4); this.mascota.exper = this.mascota.pers; this.mascota.pers = 'carinoso'; } this.mascota.perro = true; this.mascota.nueva = !!at; this.amor = 0; this.marca('Cariño: 0');
    const g = fundir([[new T.IcosahedronGeometry(0.16, 4), '#ffffff']]); this.pel = [-0.9, 0, 0.9].map((x, i) => { const e = J.cosas.crea('pelota', g, new V(x, 0.4, 5.2), 0.16, rico(new T.MeshStandardMaterial({ vertexColors: true, color: ['#d8ff3e', '#ff5d8f', '#2aa7ff'][i], roughness: 0.5 }), { grano: 0.2, escala: 40 })); e.rebote = 0.6; e.agarrable = true; e.casa = e.p.clone(); return e; });
  }
  tick_mascota(dt) {
    const J = this.J, m = this.mascota; if (!J.monos.l.includes(m)) return; m.meta2 = null; m.mimo = (m.mimo || 0) - dt;
    const cerca = J.jug.manos.some(h => h.act && h.pos.distanceTo(m.p) < 0.62 && h.vel.length() > 0.12) || J.modo === 'tactil' && J.cab.distanceTo(m.p) < 1.6 && !J.jug.manos.some(h => h.tiene) && J.acaricia > 0; if (cerca) { m.rasca = (m.rasca || 0) + dt; if (m.mimo < 0) { m.mimo = 0.45; this.amor += 5; this.bueno(a.copy(m.p).setY(m.p.y + 0.6), 5, '#ff5d8f'); J.monos.decir(m, ['¡Qué rico!', '¡Otra vez!', 'Prrr…'][Math.random() * 3 | 0]); m.v.y = Math.max(m.v.y, 1.6); this.marca(`Cariño: ${this.amor}`); } }
    if (m.boca) { const e = m.boca; if (e.mano || e.fuera) m.boca = null; else { e.p.copy(m.p); e.p.y += 0.25; e.p.addScaledVector(a.copy(J.cab).sub(m.p).setY(0).normalize(), 0.3); e.v.set(0, 0, 0); if (m.p.distanceTo(J.cab) < 1.7) { e.v.copy(a).multiplyScalar(2.2).setY(2); e.lanzada = false; m.boca = null; this.amor += 10; this.bueno(e.p.clone(), 10); J.monos.decir(m, '¡Te la traje!'); this.marca(`Cariño: ${this.amor}`); } return; } }
    for (const e of this.pel) { if (e.mano) { e.lanzada = true; continue; } if (Math.hypot(e.p.x, e.p.z) > 26) { e.p.copy(e.casa); e.v.set(0, 0, 0); } if (e.lanzada && !e.vuela && !m.mano) { m.meta2 = e.p; if (e.p.distanceTo(m.p) < 0.75 && e.v.length() < 7) { m.boca = e; e.duerme = false; son('soltar'); } break; } }
  }

  // ---------- Viaje ----------
  pon_viaje() {
    const J = this.J, C = this.datos.color, t = fundir([[new T.CapsuleGeometry(0.42, 1.3, 6, 24), C.uno, M(0, 0.12, 0, Math.PI / 2, 0, 0, 1, 1, 0.16)], [new T.CapsuleGeometry(0.3, 1.2, 6, 20), '#fff3dc', M(0, 0.165, 0, Math.PI / 2, 0, 0, 1, 1, 0.14)]]); this.tabla = new T.Group(); this.tabla.add(new T.Mesh(t, rico(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 })))); this.g.add(this.tabla); this.vx = 0; this.cor = 0;
    const es = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.17 : 0.38, q = i * Math.PI / 5; es[i ? 'lineTo' : 'moveTo'](Math.sin(q) * r, Math.cos(q) * r); } const ge = new T.ExtrudeGeometry(es, { depth: 0.1, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }).translate(0, 0, -0.05), gm = new T.BoxGeometry(2, 1, 0.6), ga = new T.TorusGeometry(6.4, 0.16, 10, 48); const me = new T.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ff9d00', emissiveIntensity: 0.9, roughness: 0.3 }), mm = rico(new T.MeshStandardMaterial({ color: '#e5383b', roughness: 0.5 }), { grano: 0.3 }), ma = new T.MeshBasicMaterial({ color: C.dos.clone().multiplyScalar(2) });
    this.cosas = []; const pon = (tipo, g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; this.g.add(o); this.cosas.push({ tipo, o, vivo: true }); }; for (let i = 0; i < 14; i++) pon('estrella', ge, me); for (let i = 0; i < 5; i++) pon('muro', gm, mm); for (let i = 0; i < 4; i++) pon('arco', ga, ma);
    let e = 0, u = 0, r = 0; for (const x of this.cosas) this.lugar(x, x.tipo === 'estrella' ? -14 - e++ * 5 : x.tipo === 'muro' ? -24 - u++ * 14 : -10 - r++ * 18); J.cab.set(0, 0.95, 7); this.marca('Estrellas: 0');
  }
  lugar(x, z) { x.vivo = true; x.o.visible = true; x.o.position.set(x.tipo === 'arco' ? 0 : x.tipo === 'muro' ? [-3, 0, 3][Math.random() * 3 | 0] : Math.sin(z * 0.09 + this.cor * 0.05) * 3.4, x.tipo === 'arco' ? 0 : x.tipo === 'muro' ? 0.5 : 0.95, z); }
  tick_viaje(dt) {
    const J = this.J, vel = 11 + Math.min(6, this.cor * 0.008); this.cor += vel * dt; this.up.corre.value = this.cor;
    if (J.modo !== 'tactil') { const g = J.yaw + J.mirada, k = Math.abs(g) < 0.06 ? 0 : -Math.sin(g) * 9; this.vx += (k - this.vx) * Math.min(1, dt * 4); J.cab.x += this.vx * dt; } else this.vx += (J.jug.v.x - this.vx) * Math.min(1, dt * 6); // gira hacia donde miras
    J.cab.x = T.MathUtils.clamp(J.cab.x, -4.6, 4.6); J.cab.z = 7; J.jug.v.z = 0; this.tabla.position.set(J.cab.x, Math.max(0.05, J.cab.y - 0.75) + Math.sin(this.cor * 0.2) * 0.015, 6.9); this.tabla.rotation.z = -this.vx * 0.06;
    for (const x of this.cosas) { const p = x.o.position, z0 = p.z; p.z += vel * dt; if (x.tipo === 'estrella') { x.o.rotation.y = Math.sin(this.cor * 0.25 + z0 * 0.1) * 0.8; if (x.vivo && (Math.abs(p.x - J.cab.x) < 0.75 && Math.abs(p.z - 6.8) < 0.7 && J.cab.y < 2.2 || this.toca(p, 0.5))) { x.vivo = x.o.visible = false; this.bueno(p, 10); this.marca(`Estrellas: ${this.bien}`, `   ${this.puntos} puntos`); } } else if (x.tipo === 'muro' && z0 < 6.6 && p.z >= 6.6 && Math.abs(p.x - J.cab.x) < 1.25) { if (J.cab.y < 1.5) { this.racha = 0; this.puntos = Math.max(0, this.puntos - 20); son('golpe'); vibra(120); J.aviso('¡Muro! Esquívalo o salta', 1.3); this.J.cosas.chispas(p, '#e5383b', 16, 4, 0.09); x.o.visible = false; } else { this.bueno(p, 15); J.aviso('¡Buen salto!', 1); } } if (p.z > 12) this.lugar(x, p.z - (x.tipo === 'arco' ? 72 : 70)); }
  }

  // ---------- Comida ----------
  pon_comida() { const at = this.datos.at, g = this.J.gBan; this.cosas = Array.from({ length: 9 }, (_, i) => { const o = at ? malla(at) : new T.Mesh(g, rico(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }))), q = new T.Group(); if (at) { o.position.y = -0.42; q.scale.setScalar(0.62); } else o.scale.setScalar(1.8); q.add(o); this.g.add(q); return { o: q, v: 0, espera: i * 0.9 }; }); this.marca('Atrapa la comida'); }
  tick_comida(dt) {
    const J = this.J; for (const x of this.cosas) { if (x.espera > 0) { x.espera -= dt; x.o.visible = false; if (x.espera <= 0) { x.v = azar(1.3, 2.3); const an = J.yaw + J.mirada + azar(-0.6, 0.6), d = J.modo === 'tactil' ? azar(1.2, 3.6) : azar(0.5, 1.3); x.o.position.set(J.cab.x - Math.sin(an) * d, 5.5, J.cab.z - Math.cos(an) * d); x.g = azar(-2, 2); x.o.visible = true; } continue; }
      const p = x.o.position; p.y -= x.v * dt; x.o.rotation.z = Math.sin(p.y * 2) * 0.35; x.o.rotation.y = Math.atan2(J.cab.x - p.x, J.cab.z - p.z) + Math.PI; if (this.toca(p, 0.42) || Math.hypot(p.x - J.cab.x, p.z - J.cab.z) < 0.75 && p.y < J.cab.y + 0.5 && p.y > 0) { this.bueno(p, 10); son('banana'); x.espera = azar(0.3, 1.2); this.marca(`Atrapadas: ${this.bien}`, `   Racha ${this.racha}`); } else if (p.y < 0.1) { this.racha = 0; son('palma'); J.cosas.chispas(p, '#ffb24d', 6, 2, 0.05); x.espera = azar(0.3, 1.5); } }
  }

  // ---------- Paseo ----------
  pon_paisaje() { const C = this.datos.color, g = new T.IcosahedronGeometry(0.13, 4); this.cosas = Array.from({ length: 12 }, (_, i) => { const o = new T.Mesh(g, new T.MeshBasicMaterial({ color: (i % 2 ? C.uno : C.dos).clone().multiplyScalar(2.4) })), q = i * 2.4, d = 2 + (i % 4) * 1.5; o.position.set(Math.cos(q) * d, 1 + (i % 3) * 0.35, 4 + Math.sin(q) * d * 0.8); this.g.add(o); return { o, y: o.position.y, vivo: true }; }); this.marca('Luces: 0 de 12'); if (this.datos.pasos.length) { this.gorilas = [new Gorila(this.g, 0, 0, -1.6, 1, C.uno)]; this.L = []; } }
  tick_paisaje(dt, t) { const J = this.J, L = this.L && this.cuerpo(t, this.L); if (L) this.gorilas[0].pose(L, dt); this.cosas.forEach((x, i) => { if (!x.vivo) return; const p = x.o.position; p.y = x.y + Math.sin(RELOJ.value * 1.4 + i) * 0.12; if (this.toca(p, 0.4) || a.copy(p).sub(J.cab).setY((p.y - J.cab.y) * 0.5).length() < 0.75) { x.vivo = x.o.visible = false; this.bueno(p, 10); this.marca(`Luces: ${this.bien} de 12`); if (this.bien === 12) { J.aviso('¡Juntaste todas las luces!', 3); son('banana'); this.bien = 0; for (const z of this.cosas) z.vivo = z.o.visible = true; } } }); }

  tick(dt) {
    if (!this.on) return; const D = this.datos, v = D.v, J = this.J; if (v.ended || v.currentTime >= D.fin - 0.03 || v.currentTime < D.ini - 0.2) { v.currentTime = D.ini + 0.001; v.play().catch(() => {}); this.t = 0; this.fin(); }
    const x = Math.max(0, v.currentTime - D.ini); this.t = v.paused ? x : x > (this.tv ?? -1) + 1e-4 || x < this.tv - 0.2 ? x : Math.min(this.t + dt, x + 0.12); this.tv = x; const gp = Math.floor((this.t - D.fase) / D.T); if (gp !== this.tp) { this.tp = gp; J.monos.golpe = 1; if (!D.bpm && this.tipo === 'baile') son('bombo'); }
    this['tick_' + this.tipo](dt, this.t);
  }
  fin() { this.vuelta++; if (this.tipo === 'baile' && this.total > 2) { const q = Math.round(this.bien / this.total * 100); this.J.aviso(q > 85 ? `¡Increíble! ${q}% de los pasos` : q > 50 ? `¡Bien bailado! ${q}% de los pasos` : `${q}% de los pasos. ¡Otra vez!`, 3); if (q > 50) this.J.monos.l.forEach(m => { m.fiesta = 3; }); this.total = this.bien = 0; } }
  desmontar() {
    if (!this.on) return; const J = this.J, g = this.g0, m = J.mundo; this.on = false; this.datos.v.pause(); for (const e of [...J.cosas.l]) J.cosas.quita(e); formas.splice(0); formas.push(...g.formas); J.cosas.l = g.cosas; J.cosas.dron = g.dron; if (this.mascota) { this.mascota.perro = false; this.mascota.meta2 = this.mascota.boca = null; if (this.mascota.nueva) J.monos.quitar(this.mascota); this.mascota = null; }
    if (this.tipo === 'viaje' || this.tipo === 'medida' || this.tipo === 'box') J.monos.l = g.monos; J.monos.juego = g.juego; J.monos.trae = J.monos.l.includes(g.trae) ? g.trae : J.monos.l[0]; for (const q of J.monos.l) { if (q.exper !== undefined) q.pers = q.exper; delete q.exper; q.fijo = null; q.p.set(azar(-7, 7), 1.5, azar(-6, 1)); q.v.set(0, 0, 0); } for (const [o, v] of g.vis) o.visible = v;
    [m.uc.c1, m.uc.c2, m.uc.c3].forEach((u, i) => u.value.copy(g.uc[i])); m.uc.estrella.value = 0; m.uc.nube.value = 1; this.escena.fog.color.copy(g.fog);[this.escena.fog.near, this.escena.fog.far] = g.lej; m.amb.intensity = g.amb; m.amb.color.copy(g.ambc[0]); m.amb.groundColor.copy(g.ambc[1]); m.sol.intensity = g.sol;
    for (const A of this.aros || []) this.escena.remove(A.g); this.aros = null; this.escena.remove(this.g); this.g.traverse(o => { if (o.geometry && o.geometry !== J.mundo.pasto.geometry && o.geometry !== J.gBan) o.geometry.dispose(); if (o.isInstancedMesh && o.material !== J.mundo.pasto.material) o.dispose(); }); this.tx.dispose(); this.mt.dispose(); this.quitaReto?.(); this.gorilas = this.L = this.idea = this.cosas = null; this.viendo = []; this.per = this.items = this.vuelos = this.dec = this.obj = this.fijo = this.carga = this.enMano = this.halo = null; this.camina = false; if (this.datos.modo) { this.datos = this.video || null; this.video = this.gori = this.pu = this.mg = this.rg = this.gG = this.ac = null; this.tapa = 0; this.J.monos.l.forEach(q => { q.fiesta = 0; }); }
  }
  olvidar() { this.desmontar(); const D = this.datos; if (D) { D.v.removeAttribute('src'); D.v.load(); URL.revokeObjectURL(D.url); } this.datos = null; }
}

Object.assign(Experiencia.prototype, juegos);

// Gorila bailarín: toma las direcciones del cuerpo del video y las pone en huesos de gorila.
export class Gorila {
  constructor(g, x, y, z, esc, color, ropa) { // ropa: color de su playera, o nada
    this.esc = esc; this.casa = new V(x, y, z); const pel = new T.Color('#4a3f58').lerp(color, 0.35), piel = '#d9b48f', mt = () => rico(new T.MeshLambertMaterial({ vertexColors: true }), { grano: 0.34, escala: 24, borde: 0.9 }), I = (r, d = 4) => new T.IcosahedronGeometry(r, d);
    this.o = new T.Group(); this.o.scale.setScalar(esc); g.add(this.o); this.torso = new T.Mesh(fundir([[I(0.27), pel, M(0, 0.2, 0, 0, 0, 0, 1.12, 1.15, 0.82)], [I(0.22), pel, M(0, -0.06, 0, 0, 0, 0, 1, 0.8, 0.85)], ropa ? [I(0.285), ropa, M(0, 0.2, 0, 0, 0, 0, 1.12, 1.12, 0.84)] : [I(0.2), piel, M(0, 0.16, 0.1, 0, 0, 0, 1, 1.15, 0.72)]]), mt());
    this.cab = new T.Mesh(fundir([[I(0.2), pel, M(0, 0.05, -0.02, 0, 0, 0, 1, 1.08, 1)], [I(0.15), piel, M(0, 0.02, 0.09, 0, 0, 0, 1.08, 0.95, 0.75)], [I(0.09), piel, M(0, -0.05, 0.17, 0, 0, 0, 1.25, 0.75, 0.8)], ...[-1, 1].flatMap(s => [[I(0.06), piel, M(s * 0.2, 0.04, -0.01)], [I(0.045), '#fffaf0', M(s * 0.066, 0.07, 0.175)], [I(0.025), '#1c1620', M(s * 0.062, 0.07, 0.212)]]), [new T.BoxGeometry(0.22, 0.035, 0.07), pel, M(0, 0.128, 0.16)]]), mt());
    const hu = fundir([[new T.CylinderGeometry(0.9, 1, 1, 14), pel]]); this.hu = new T.InstancedMesh(hu, mt(), 8); this.nu = new T.InstancedMesh(fundir([[I(1), '#ffffff']]), mt(), 12); [pel, pel, pel, pel, pel, pel, pel, pel, piel, piel, piel, piel].forEach((q, i) => this.nu.setColorAt(i, new T.Color(q))); this.hu.frustumCulled = this.nu.frustumCulled = false; this.o.add(this.torso, this.cab, this.hu, this.nu);
    this.som = new T.Mesh(new T.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#0c0814', transparent: true, opacity: 0.4, depthWrite: false })); this.som.position.y = 0.012; this.o.add(this.som); this.p = Array.from({ length: 12 }, () => new V()); this.alt = 0.7;
  }
  pose(L, dt) {
    const d = (i, j, o) => o.copy(L[j]).sub(L[i]).normalize(), ca = new V().addVectors(L[23], L[24]).multiplyScalar(0.5), ho = new V().addVectors(L[11], L[12]).multiplyScalar(0.5), up = ho.sub(ca).normalize().clone(), an = d(12, 11, new V()), fr = new V().crossVectors(an, up).normalize(), P = this.p, u = new V(); an.crossVectors(up, fr).normalize();
    const cad = new V(0, 0, 0), pe = cad.clone().addScaledVector(up, 0.42); // 0-2 brazo izq, 3-5 der, 6-8 pierna izq, 9-11 der
    [[0, 11, 13, 15, 1, 0.31, pe, 0.27], [3, 12, 14, 16, -1, 0.31, pe, 0.27], [6, 23, 25, 27, 1, 0.26, cad, 0.12], [9, 24, 26, 28, -1, 0.26, cad, 0.12]].forEach(([k, i, j, l, s, L1, o, w]) => { P[k].copy(o).addScaledVector(an, s * w); P[k + 1].copy(P[k]).addScaledVector(d(i, j, u), L1); P[k + 2].copy(P[k + 1]).addScaledVector(d(j, l, u), L1); });
    if (this.pega > 0) { const k = Math.sin(Math.min(1, this.pega) * Math.PI), z = this.pegaI ? 3 : 0; u.set(0, 0, 1).applyAxisAngle(Y, -this.o.rotation.y); const q = P[z].clone().addScaledVector(u, 0.62); q.y += 0.08; P[z + 2].lerp(q, k); P[z + 1].lerp(q.lerp(P[z], 0.5), k); } // golpe hacia ti
    const baja = Math.min(P[8].y, P[11].y, P[7].y, P[10].y); this.alt += (0.09 - baja - this.alt) * Math.min(1, dt * 18); this.o.position.set(this.casa.x + ((L.cx ?? 0.5) - 0.5) * 1.5 * this.esc, this.casa.y, this.casa.z); const sube = v => v.y += this.alt; P.forEach(sube); sube(cad); sube(pe);
    m4.makeBasis(an, up, fr); this.torso.position.copy(cad); this.torso.quaternion.setFromRotationMatrix(m4); u.addVectors(L[7], L[8]).multiplyScalar(0.5); const f2 = new V().copy(L[0]).sub(u).normalize().lerp(fr, 0.35).normalize(), x2 = new V().crossVectors(up, f2).normalize(); f2.crossVectors(x2, up); m4.makeBasis(x2, up, f2); this.cab.quaternion.setFromRotationMatrix(m4); this.cab.position.copy(pe).addScaledVector(up, 0.27).addScaledVector(fr, 0.05);
    const q = new T.Quaternion(), e = new V(); let k = 0; for (const [i, j, r] of [[0, 1, 0.085], [1, 2, 0.078], [3, 4, 0.085], [4, 5, 0.078], [6, 7, 0.1], [7, 8, 0.082], [9, 10, 0.1], [10, 11, 0.082]]) { u.copy(P[j]).sub(P[i]); const l = u.length(); q.setFromUnitVectors(Y, u.divideScalar(l)); m4.compose(e.copy(P[i]).addScaledVector(u, l / 2), q, new V(r, l, r)); this.hu.setMatrixAt(k++, m4); }
    const R = [0.12, 0.08, 0.1, 0.12, 0.08, 0.1, 0.11, 0.085, 0.1, 0.11, 0.085, 0.1], or = [0, 1, 3, 4, 6, 7, 9, 10, 2, 5, 8, 11]; or.forEach((i, n) => { const r = R[i], pie = i === 8 || i === 11; m4.compose(e.copy(P[i]).addScaledVector(fr, pie ? 0.05 : 0), this.torso.quaternion, new V(r, r * (pie ? 0.7 : 1), r * (pie ? 1.5 : 1))); this.nu.setMatrixAt(n, m4); }); this.hu.instanceMatrix.needsUpdate = this.nu.instanceMatrix.needsUpdate = true; this.som.position.x = cad.x;
  }
}
