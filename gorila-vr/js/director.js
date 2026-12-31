// Claude mira cuadros del video, cuenta qué pasa y diseña un juego a la medida (escenario, objetos, personajes y misiones).
// Todo lo que responde se limpia aquí: sólo pasan números con límites, colores, claves conocidas y textos cortos.
let sample, lim; export const listo = (async () => { try { sample = await window.claude?.use?.('sample'); lim = sample && await sample.limits(); if (!lim?.images) sample = null; } catch { sample = null; } return !!sample; })();
export const VERBOS = ['lanzar', 'golpear', 'atrapar', 'esquivar', 'juntar', 'llevar', 'frotar', 'copiar', 'perseguir', 'huir', 'viajar', 'acercarse', 'saltar'];
const PISOS = ['pasto', 'arena', 'nieve', 'madera', 'concreto', 'azulejo', 'agua', 'tierra', 'alfombra'], FORMAS = ['esfera', 'caja', 'cilindro', 'cono', 'dona', 'capsula'], HECHOS = ['pelea', 'baile', 'musica', 'cocina', 'tiro', 'bateo', 'portero', 'escalar', 'deporte'];

const PIDE = (n, dur, asp) => `Eres quien diseña juegos para "Gorila Lab", un juego 3D de realidad virtual para celular. La persona subió un video y quiere VIVIR lo que pasa en él. Las imágenes son hojas con ${n} cuadros del video en orden, numerados desde 1 (cada uno con su segundo). El video dura ${dur.toFixed(1)} s y es ${asp < 1 ? 'vertical' : 'horizontal'}.

PRIMERO entiende el video comparando los cuadros: qué cambia de uno a otro, quién le hace qué a quién, con qué objeto, en qué lugar y cómo acaba. Lee los textos que salgan en pantalla. Puede ser cualquier cosa: una broma, una caída, un truco, un videojuego, una caricatura, un oficio, un animal, un paisaje. Sé concreto: "un niño le embarra pastel en la cara a su hermano", nunca "personas jugando". No digas nombres de personas reales; descríbelas por su ropa o su papel. Si algo no se ve claro, dilo en "resumen" en vez de inventar.

DESPUÉS diseña un juego donde el jugador HACE lo que pasa en el video, con sus objetos y su lugar. Cada persona o animal importante es alguien que el jugador puede ser, con sus propias misiones según su papel (quien lanza el pastel, lo lanza; quien lo recibe, lo esquiva).

El jugador está en x=0, z=5 y mira hacia z negativo. Metros. y es altura; el piso es y=0. Los demás personajes son gorilas de 1.4 m vestidos con el color que digas.

Verbos para las misiones ("cosa" es el objeto que se usa y "blanco" es a qué o a quién; los dos son claves de "cosas", y "blanco" también puede ser "persona:N", contando desde 0 en la lista "personas"):
- lanzar: tiras "cosa" a "blanco"
- golpear: pegas, cortas, rompes, aplastas o picas; "blanco" son objetos que salen frente a ti, o una persona
- atrapar: "blanco" te lanza "cosa" y la atrapas
- esquivar: "blanco" te lanza "cosa" y la evitas o la bloqueas
- juntar: caminas y recoges "cosa" regadas por el lugar
- llevar: cargas "cosa" y la pones en "blanco" (ordenar, construir, servir, alimentar, meter en algo)
- frotar: mueves las manos sobre "blanco" (limpiar, pintar, acariciar, mezclar, arreglar, maquillar, peinar, amasar, tocar)
- copiar: haces los mismos movimientos de la persona del video (bailar, ejercicio, trucos, señas)
- perseguir: alcanzas a "blanco"
- huir: "blanco" te persigue
- viajar: avanzas a toda velocidad, recoges "cosa" y esquivas "blanco" (manejar, correr, volar, patinar, esquiar, nadar)

- acercarse: vas con "blanco", que te espera en varios sitios (abrazar, saludar, chocar las manos, entregar, visitar, ayudar)
- saltar: brincas sobre "cosa", que viene hacia ti por el piso

Responde SÓLO con un JSON así:
{"resumen":"1 o 2 frases con lo que pasa, en español sencillo","titulo":"máximo 4 palabras",
"lugar":{"piso":"${PISOS.join('|')}","cuarto":true si es interior,"noche":false,"cielo":"#rrggbb (pared si es interior)","suelo":"#rrggbb"},
"cosas":{"pastel":{"nombre":"pastel","piezas":[["cilindro",0,0.1,0,0.3,0.2,0.3,0,0,0,"#fff0dc"],["esfera",0,0.23,0,0.06,0.06,0.06,0,0,0,"#e5383b"]]}},
"decorado":[["mesa",-2.5,1,0]],
"personas":[{"quien":"el niño de playera roja","hace":"le embarra pastel a su hermano","cuadro":3,"x":0.3,"y":0.5,"ropa":"#d03030","lleva":"pastel","animal":false,"frase":"¡Toma!","misiones":[{"texto":"Lánzale pastel a tu hermano","verbo":"lanzar","cosa":"pastel","blanco":"persona:1","meta":6}]}],
"hecho":null}
Reglas:
- piezas: [forma, x, y, z, ancho, alto, fondo, giroX, giroY, giroZ, color]; giros en grados; formas: ${FORMAS.join(', ')}. De 3 a 9 piezas por cosa, con sus colores reales y su tamaño real, que se reconozca a primera vista. La base va en y=0. Los animales del video también se construyen como cosa.
- cosas: de 3 a 8; incluye las que hacen reconocible el lugar. decorado: de 4 a 12 lugares [clave, x, z, giroY], con x entre -7 y 7 y z entre -5 y 2; deja libre el centro (|x|<1.6 con z>0).
- personas: de 1 a 3, primero la más importante. "cuadro", "x" y "y" dicen en qué cuadro se ve mejor y dónde está su cara o pecho (0 a 1 dentro de ese cuadro). Un animal lleva "animal":true y "cuerpo":"clave de su cosa". Si no sale nadie, pon una sola llamada "tú".
- misiones: de 2 a 4 por persona, en el orden en que pasan en el video, con verbos distintos si se puede. "texto" es una orden corta que diga exactamente qué hacer. meta de 3 a 10.
- "hecho": pon una de estas palabras SÓLO si el video es exactamente eso: ${HECHOS.join(', ')}. Si no, null.
- Si el video trae violencia, hazlo de caricatura, sin sangre ni daño real.`;

const txt = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '', num = (v, a, b, d = 0) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }, hex = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d, lista = v => Array.isArray(v) ? v : [];
export function limpia(j) {
  if (!j || typeof j !== 'object') return null; const R = { resumen: txt(j.resumen, 320), titulo: txt(j.titulo, 34) || 'Tu video', cosas: {}, decorado: [], personas: [], hecho: HECHOS.includes(j.hecho) ? j.hecho : null }, L = j.lugar || {};
  R.lugar = { piso: PISOS.includes(L.piso) ? L.piso : 'pasto', cuarto: L.cuarto === true, noche: L.noche === true, cielo: hex(L.cielo, '#8fc7e8'), suelo: hex(L.suelo, '#7d9a5a') };
  for (const [k, c] of Object.entries(j.cosas && typeof j.cosas === 'object' ? j.cosas : {}).slice(0, 12)) { const piezas = lista(c?.piezas).slice(0, 14).filter(p => Array.isArray(p) && FORMAS.includes(p[0])).map(p => [p[0], ...p.slice(1, 4).map(v => num(v, -4, 4)), ...[4, 5, 6].map(i => num(p[i], 0.01, 6, 0.2)), ...[7, 8, 9].map(i => num(p[i], -360, 360) * Math.PI / 180), hex(p[10], '#c9b8a0')]); if (piezas.length) R.cosas[k] = { nombre: txt(c.nombre, 30) || k.slice(0, 30), piezas }; }
  const hay = k => typeof k === 'string' && Object.hasOwn(R.cosas, k) ? k : null; for (const d of lista(j.decorado).slice(0, 16)) if (Array.isArray(d) && hay(d[0])) R.decorado.push([d[0], num(d[1], -9, 9), num(d[2], -7, 4), num(d[3], -360, 360) * Math.PI / 180]);
  const P = lista(j.personas).slice(0, 3).filter(p => p && typeof p === 'object'); P.forEach((p, i) => {
    const q = { quien: txt(p.quien, 44) || `Persona ${i + 1}`, hace: txt(p.hace, 70), cuadro: num(p.cuadro, 1, 99, 1) | 0, x: num(p.x, 0, 1, 0.5), y: num(p.y, 0, 1, 0.4), ropa: hex(p.ropa, ['#d03030', '#2a6fd0', '#3aa060'][i]), lleva: hay(p.lleva), cuerpo: p.animal === true ? hay(p.cuerpo) : null, frase: txt(p.frase, 40), misiones: [] };
    for (const m of lista(p.misiones).slice(0, 5)) { if (!m || !VERBOS.includes(m.verbo)) continue; const r = /^persona:(\d)$/.exec(m.blanco), per = r && +r[1] !== i && +r[1] < P.length ? +r[1] : null; q.misiones.push({ texto: txt(m.texto, 70) || 'Hazlo como en el video', verbo: m.verbo, cosa: hay(m.cosa), blanco: hay(m.blanco), persona: per, meta: num(m.meta, 2, 12, 6) | 0 }); }
    R.personas.push(q);
  });
  const con = R.personas.find(p => p.misiones.length); if (!con || !R.resumen) return null; for (const p of R.personas) if (!p.misiones.length) p.misiones = con.misiones.map(m => ({ ...m, persona: null })); return R;
}

// Hojas con cuadros numerados
export async function hojas(v, va, ini, dur) {
  const asp = v.videoWidth / v.videoHeight, cols = asp < 0.8 ? 4 : asp < 1.3 ? 3 : 2, filas = asp < 0.8 ? 2 : asp < 1.3 ? 2 : 3, max = Math.min(3, lim.images.maxCount), n = Math.min(cols * filas * max, Math.max(cols * filas, Math.round(dur * 3))), k = Math.ceil(n / (cols * filas)), w = Math.round(Math.min(1240 / cols, 1240 / filas * asp)), h = Math.round(w / asp), out = [], t = [], N = k * cols * filas;
  for (let q = 0; q < k; q++) { const c = document.createElement('canvas'); c.width = cols * w; c.height = filas * h; const x = c.getContext('2d'); for (let i = 0; i < cols * filas; i++) { const j = q * cols * filas + i, s = dur * (j + 0.5) / N; await va(ini + s); const X = i % cols * w, Y = (i / cols | 0) * h; x.drawImage(v, X, Y, w, h); x.strokeStyle = '#fff'; x.lineWidth = 2; x.strokeRect(X, Y, w, h); x.fillStyle = '#000c'; x.fillRect(X, Y, 96, 24); x.fillStyle = '#ff0'; x.font = 'bold 17px sans-serif'; x.fillText(`${j + 1}  ${s.toFixed(1)}s`, X + 6, Y + 18); t.push(s); } out.push(await new Promise(r => c.toBlob(r, 'image/jpeg', 0.86))); }
  return { images: out, t, dur, asp };
}
export const RAZON = { not_granted: 'No diste permiso para que Claude vea el video. Si cambias de idea, recarga la página.', sampling_disabled: 'Claude no está disponible en tu cuenta.', images_unavailable: 'Aquí Claude no puede ver imágenes.', rate_limited: 'Llegaste al límite de uso de Claude por ahora.', refused: 'Claude prefirió no usar este video.', session_expired: 'Tu sesión de Claude caducó.' };
export async function entender(H, extra = [], signal, avisa) {
  if (!await listo) throw { code: 'images_unavailable' }; const turnos = [{ role: 'user', content: PIDE(H.t.length, H.dur, H.asp) }, ...extra]; let n = 0;
  const j = await sample.json(turnos.length > 1 ? turnos : turnos[0].content, { images: H.images, signal, onText: ({ text }) => { const m = /"resumen"\s*:\s*"((?:[^"\\]|\\.)*)"/.exec(text); if (m && !n) { n = 1; avisa?.(txt(m[1], 320)); } } }), r = limpia(j); if (!r) throw { code: 'invalid_json' }; r.crudo = JSON.stringify(j).slice(0, 14000); return r;
}
