// Elegir qué parte del video se usa. Devuelve { ini, fin } en segundos, o null si se cancela.
const $ = i => document.getElementById(i), hm = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
export async function elegirParte(archivo, max) {
  if (!archivo.type.startsWith('video/') && archivo.type) return { ini: 0, fin: 0 };
  const v = $('parte-v'), url = URL.createObjectURL(archivo), A = $('parte-a'), B = $('parte-b'); $('parte').hidden = false; $('parte-t').textContent = 'Abriendo el video…'; $('parte-ok').disabled = true;
  v.muted = false; v.playsInline = true; v.src = url;
  return new Promise(ok => {
    let dur = 0, mueve = 0;
    const fin = r => { v.pause(); v.onloadedmetadata = v.onerror = v.ontimeupdate = null; v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); $('parte').hidden = true; ok(r); };
    const texto = () => { const a = +A.value, b = +B.value; $('parte-t').textContent = `Del ${hm(a)} al ${hm(b)} (${(b - a).toFixed(1)} s)`; const r = $('parte-r').style; r.left = a / dur * 100 + '%'; r.width = (b - a) / dur * 100 + '%'; };
    const cuida = quien => { let a = +A.value, b = +B.value; const min = Math.min(1, dur); if (quien === 'a') { a = Math.min(a, dur - min); if (b < a + min) b = a + min; if (b > a + max) b = a + max; } else { b = Math.max(b, min); if (a > b - min) a = b - min; if (a < b - max) a = b - max; } A.value = a; B.value = b; v.pause(); $('parte-ver').textContent = 'Ver esa parte'; clearTimeout(mueve); mueve = setTimeout(() => { v.currentTime = quien === 'a' ? +A.value : Math.max(0, +B.value - 0.05); }, 40); texto(); };
    v.onloadedmetadata = async () => {
      if (!isFinite(v.duration)) await new Promise(r => { v.ondurationchange = () => { if (isFinite(v.duration)) { v.ondurationchange = null; r(); } }; v.currentTime = 1e6; setTimeout(r, 2500); }); // grabaciones sin duración escrita
      dur = isFinite(v.duration) ? v.duration : max; v.currentTime = 0.01; for (const e of [A, B]) { e.max = dur; e.step = 0.1; } A.value = 0; B.value = Math.min(dur, max); $('parte-n').textContent = dur > max ? `Mueve el inicio y el final. Caben hasta ${max} segundos.` : 'Mueve el inicio y el final, o usa todo.'; $('parte-ok').disabled = false; texto();
    };
    v.onerror = () => { $('parte-t').textContent = 'Tu navegador no puede abrir ese video. Prueba con un MP4.'; };
    v.ontimeupdate = () => { if (!v.paused && v.currentTime >= +B.value) v.currentTime = +A.value; };
    A.oninput = () => cuida('a'); B.oninput = () => cuida('b');
    $('parte-ver').onclick = () => { if (v.paused) { if (v.currentTime < +A.value || v.currentTime > +B.value - 0.2) v.currentTime = +A.value; v.play().catch(() => {}); $('parte-ver').textContent = 'Pausa'; } else { v.pause(); $('parte-ver').textContent = 'Ver esa parte'; } };
    $('parte-ok').onclick = () => fin({ ini: +A.value, fin: +B.value }); $('parte-no').onclick = () => fin(null);
  });
}
