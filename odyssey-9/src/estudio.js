// Tus voces y llaves: el jugador graba o elige audio y video para cualquier línea y para los sonidos de las llaves.
// Todo se guarda en este navegador (IndexedDB). Nada sale del dispositivo.
import * as A from './audio.js';
import { LINES as NAVE } from './story.js';
import { LINES as JUP } from './jupiter.js';
import { LINES as TIE } from './tierra.js';
import { LINES as COL } from './colina.js';
import { LINES as GAR } from './garaje.js';
import { LINES as SEN } from './analogo.js';
import { LINES as OYE } from './oyente.js';

const $ = (i) => document.getElementById(i), MB = 60;
const KEYS = { k_grito: ['Grito del susto', 'Suena cuando la llave te salta a la cara. Si es video, la cara eres tú.', 2.6], k_asoma: ['Cuando se asoma', 'Muy bajito, desde la esquina donde te mira.', 4], k_ataque: ['Cuando ataca', 'Gruñido o grito al lanzarse sobre ti.', 2.2], k_susurro: ['Susurro al oído', 'Se oye pegado a una oreja, sin avisar.', 6] };
const WHO = { algo: 'Mateo', joe: 'Joe', speed: 'Darren', kreek: 'Forrest', oye: 'El Oyente', nino: 'El niño', vende: 'El señor de la venta', null: 'Computadora y susurros' };
/** Todas las líneas, agrupadas por personaje: { algo: [[clave, texto]…] } */
function lineas() { const L = {}, add = (w, k, s) => (L[WHO[w] ? w : null] ??= []).push([k, s]); for (const k in NAVE) add(NAVE[k][0], k, NAVE[k][1]); for (const k in JUP) add('algo', k, JUP[k]); for (const k in COL) add('algo', k, COL[k]); for (const k in GAR) add(GAR[k][0], k, GAR[k][1]); for (const k in SEN) add(null, k, SEN[k][1]); for (const k in OYE) add('oye', k, OYE[k][1]); for (const k in TIE) add(TIE[k][1] === 'j67' ? 'joe' : TIE[k][1], k, TIE[k][0]); return L; }

/* ---- Almacén ---- */
let db = null; const mem = new Map();
const open = () => new Promise((ok) => { try { const r = indexedDB.open('ody9', 1); r.onupgradeneeded = () => r.result.createObjectStore('voces'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
const tx = (m, f) => new Promise((ok) => { if (!db) return ok(null); try { const t = db.transaction('voces', m), q = f(t.objectStore('voces')); t.oncomplete = () => ok(q?.result ?? true); t.onerror = t.onabort = () => ok(null); } catch { ok(null); } });

export class Estudio {
  /** o: { stop() al abrir, back() al cerrar } */
  constructor(o) {
    this.o = o; this.urls = {}; this.k = null; this.rec = null; this.noRec = {}; this.vid = $('clipV'); this.big = $('susV'); this.lista();
    A.hook.voz = (k, d, mudo) => { const x = mem.get(k); if (!x?.video) return 0; const v = this.vid; v.src = this.url(k); v.muted = mudo; v.volume = 1; v.currentTime = 0; v.play().catch(() => {}); $('clip').hidden = false; clearTimeout(this.ct); this.ct = setTimeout(() => A.hook.fin(), d * 1000 + 150); return d; };
    A.hook.fin = () => { clearTimeout(this.ct); if ($('clip').hidden) return; $('clip').hidden = true; this.vid.pause(); };
    for (const [b, f] of [['eVoz', () => this.graba(false)], ['eVid', () => this.graba(true)], ['eArc', () => $('eFile').click()], ['eOir', () => this.oye()], ['eDel', () => this.borra()], ['eX', () => this.cierra()]]) $(b).onclick = f;
    for (const i of ['eFile', 'eCapA', 'eCapV']) $(i).onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) this.guarda(f, f.name); }; $('eFx').onchange = (e) => { const x = mem.get(this.k); this.fx = e.target.checked; if (x) { x.fx = this.fx; tx('readwrite', (s) => s.put(x, this.k)); this.mete(this.k, x); } };
  }
  async carga() { db = await open(); if (!db) return; const L = await tx('readonly', (s) => s.getAllKeys()); if (!Array.isArray(L)) return; for (const k of L) { const x = await tx('readonly', (s) => s.get(k)); if (x?.ab) { mem.set(k, x); this.mete(k, x); } } this.pinta(); }
  mete(k, x) { return A.custom(k, { ab: x.ab, fx: x.fx, video: x.video, vd: x.vd, max: KEYS[k]?.[2] || 20 }); }
  url(k) { if (!this.urls[k]) { const x = mem.get(k); this.urls[k] = URL.createObjectURL(new Blob([x.ab], { type: x.type })); } return this.urls[k]; }
  /* ---- El video del jugador como susto ---- */
  grito() { const x = mem.get('k_grito'); if (!x?.video) return 0; const v = this.big; this.carga2(); v.muted = true; v.currentTime = 0; v.hidden = false; v.play().catch(() => {}); return Math.min(KEYS.k_grito[2], Math.max(0.8, x.vd || 1.5)); }
  /** El video del susto queda cargado de antemano: tiene que salir al instante */
  carga2() { const x = mem.get('k_grito'), v = this.big; if (!x?.video || v.dataset.v === String(x.id)) return; v.dataset.v = x.id; v.preload = 'auto'; v.src = this.url('k_grito'); }
  fin() { if (this.big.hidden) return; this.big.hidden = true; this.big.pause(); }
  /* ---- Lista ---- */
  lista() {
    const box = $('estL'), row = (k, a, b) => { const e = document.createElement('button'), t = document.createElement('span'), s = document.createElement('small'); t.textContent = a; s.textContent = b; e.append(t, s); e.dataset.k = k; e.onclick = () => this.abre(k, a); return e; }, L = lineas(), h = document.createElement('h3'); h.textContent = 'Las llaves'; box.append(h, ...Object.entries(KEYS).map(([k, [a, b]]) => row(k, a, b)));
    for (const w in WHO) { const d = document.createElement('details'), s = document.createElement('summary'); s.textContent = WHO[w]; d.append(s, ...(L[w] || []).map(([k, t]) => row(k, t, ''))); box.append(d); }
  }
  pinta() { this.carga2(); for (const b of $('estL').querySelectorAll('button')) { const x = mem.get(b.dataset.k); b.classList.toggle('tuyo', !!x); const s = b.lastElementChild; s.dataset.t ??= s.textContent; s.textContent = x ? (x.video ? '● Tu video' : '● Tu audio') : s.dataset.t; } for (const d of $('estL').querySelectorAll('details')) { const n = d.querySelectorAll('.tuyo').length, s = d.firstElementChild; s.dataset.t ??= s.textContent; s.textContent = s.dataset.t + (n ? ` (${n})` : ''); } }
  abre(k, t) { this.para(true); this.k = k; const x = mem.get(k); $('eT').textContent = t; this.fx = x ? !!x.fx : k[1] === '_'; $('eFx').checked = this.fx; $('eVid').hidden = k[1] === '_' && k !== 'k_grito'; $('estP').hidden = false; $('estL').hidden = $('estI').hidden = true; this.vista(); this.dice(x ? 'Ya tienes uno. Graba o elige otro para cambiarlo.' : ''); $('eVoz').focus({ preventScroll: true }); }
  cierra() { this.para(true); A.stopVoice(); $('eV').pause(); $('estP').hidden = true; $('estL').hidden = $('estI').hidden = false; const b = $('estL').querySelector(`[data-k="${this.k}"]`); this.k = null; b?.scrollIntoView({ block: 'center' }); }
  vista() { const x = mem.get(this.k), v = $('eV'); $('eOir').hidden = $('eDel').hidden = !x; v.srcObject = null; v.classList.remove('vivo'); v.hidden = !x?.video; if (x?.video) { v.src = this.url(this.k); v.muted = true; } else v.removeAttribute('src'); }
  dice(s) { $('eS').textContent = s; }
  /* ---- Grabar aquí mismo ---- */
  async graba(video) {
    if (this.rec) return this.para(); if (this.esp) return; const cap = video ? $('eCapV') : $('eCapA'); if (this.noRec[video] || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { cap.click(); return; }
    this.esp = 1; this.dice('Pidiendo permiso…'); let st; try { st = await navigator.mediaDevices.getUserMedia(video ? { audio: true, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } } : { audio: { echoCancellation: false, noiseSuppression: false } }); } catch (e) { this.esp = 0; this.noRec[video] = 1; const no = e.name === 'NotFoundError'; this.dice(no ? 'Este aparato no tiene micrófono o cámara disponibles. Usa «Elegir archivo».' : `Aquí no se puede grabar directo. Toca otra vez «${video ? 'Grabar video' : 'Grabar voz'}» para abrir ${video ? 'la cámara' : 'la grabadora'} de tu teléfono, o elige un archivo. Si acabas de dar permiso, cierra y vuelve a abrir el juego.`); return; }
    this.esp = 0; if (!this.k || $('est').hidden) { st.getTracks().forEach((t) => t.stop()); return; }
    const max = KEYS[this.k]?.[2] || 15, T = (video ? ['video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'] : ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']).find((t) => MediaRecorder.isTypeSupported(t)); let r; try { r = new MediaRecorder(st, T ? { mimeType: T, videoBitsPerSecond: 1.5e6 } : {}); } catch { st.getTracks().forEach((t) => t.stop()); this.noRec[video] = 1; return this.dice('Este navegador no puede grabar aquí. Usa «Elegir archivo».'); }
    A.stopVoice(); A.suspend(true); const P = [], k = this.k, t0 = performance.now(), R = (this.rec = { r, st, max, t0, tira: false }); r.ondataavailable = (e) => e.data.size && P.push(e.data); r.onstop = () => { clearInterval(R.iv); st.getTracks().forEach((t) => t.stop()); A.suspend(false); if (this.rec === R) this.rec = null; const v = $('eV'); v.srcObject = null; this.botones(); if (R.tira) return; const d = (performance.now() - t0) / 1000; if (d < 0.35 || !P.length) return this.dice('Muy corto. Toca Grabar, habla y luego Detener.'); this.guarda(new Blob(P, { type: (r.mimeType || (video ? 'video/webm' : 'audio/webm')) }), '', Math.min(d, max), k, video); };
    if (video) { const v = $('eV'); v.removeAttribute('src'); v.srcObject = st; v.muted = true; v.hidden = false; v.classList.add('vivo'); v.play().catch(() => {}); } r.start(); this.botones(video); const q = () => { const s = (performance.now() - t0) / 1000; this.dice(`● GRABANDO ${s.toFixed(1)} s de ${max} s`); if (s >= max) this.para(); }; q(); R.iv = setInterval(q, 100);
  }
  botones(v) { const on = !!this.rec; $('eVoz').textContent = on && !v ? '■ Detener' : 'Grabar voz'; $('eVid').textContent = on && v ? '■ Detener' : 'Grabar video'; $('estP').classList.toggle('rec', on); $('eVoz').disabled = on && v; $('eVid').disabled = on && !v; for (const b of ['eArc', 'eOir', 'eDel']) $(b).disabled = on; }
  para(tira) { const R = this.rec; if (!R) return; R.tira = !!tira; try { R.r.stop(); } catch { R.st.getTracks().forEach((t) => t.stop()); this.rec = null; } }
  /* ---- Guardar, oír, borrar ---- */
  async guarda(b, name = '', vd = 0, k = this.k, video = b.type.startsWith('video/') || /\.(mp4|mov|webm|m4v|3gp)$/i.test(name)) {
    if (!k) return; if (b.size > MB * 1048576) return this.dice(`Pesa demasiado. El máximo son ${MB} MB: recórtalo primero.`); if (video && k[1] === '_' && k !== 'k_grito') video = false; this.dice('Preparando…'); let ab; try { ab = await b.arrayBuffer(); } catch { return this.dice('No pude leer ese archivo. Prueba con otro.'); }
    if (video && !vd) vd = await this.dura(b); if (video && vd < 0) video = false; const x = { ab, type: b.type || (video ? 'video/mp4' : 'audio/mpeg'), video, vd: vd > 0 ? vd : 0, fx: this.fx, id: Date.now() }; A.init(); const ok = await this.mete(k, x);
    if (!ok && !video) { const y = mem.get(k); if (y) this.mete(k, y); else A.custom(k, null); return this.dice('No encontré sonido ahí. Prueba con mp3, m4a, wav, mp4 o graba uno.'); }
    if (this.urls[k]) { URL.revokeObjectURL(this.urls[k]); delete this.urls[k]; } mem.set(k, x); const put = await tx('readwrite', (s) => s.put(x, k)); this.pinta(); if (this.k !== k) return; this.vista(); this.dice(put ? (ok ? 'Listo. Ya suena así en el juego.' : 'Listo. El video no traía sonido: se verá sin tu voz.') : 'Listo, pero este navegador no deja guardarlo: se borra al cerrar el juego.'); this.oye();
  }
  /** Duración de un video; -1 si no trae imagen que se pueda reproducir */
  dura(b) { return new Promise((ok) => { const v = document.createElement('video'), u = URL.createObjectURL(b), f = (d) => { clearTimeout(t); URL.revokeObjectURL(u); ok(d); }, t = setTimeout(() => f(-1), 5000); v.preload = 'metadata'; v.muted = true; v.playsInline = true; v.onloadedmetadata = () => f(v.videoWidth ? (isFinite(v.duration) ? v.duration : 5) : -1); v.onerror = () => f(-1); v.src = u; }); }
  oye() { const x = mem.get(this.k); if (!x) return; A.init(); A.suspend(false); A.stopVoice(); A.prueba(this.k); if (x.video) { const v = $('eV'); v.currentTime = 0; v.play().catch(() => {}); clearTimeout(this.ot); this.ot = setTimeout(() => v.pause(), Math.min(x.vd || 5, KEYS[this.k]?.[2] || 20) * 1000); } }
  borra() { const k = this.k; A.stopVoice(); mem.delete(k); A.custom(k, null); if (this.urls[k]) { URL.revokeObjectURL(this.urls[k]); delete this.urls[k]; } tx('readwrite', (s) => s.delete(k)); this.pinta(); this.vista(); this.dice('Borrado. Vuelve a sonar el original.'); }
}
