// Elegir qué parte del video se usa. Devuelve { ini, fin } en segundos, o null si se cancela.
// Una tira con cuadros del video: tocas cualquier punto, arrastras la ventana amarilla o sus orillas.
const $ = i => document.getElementById(i), hm = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`, lim = (x, a, b) => Math.min(b, Math.max(a, x));
export async function elegirParte(archivo, max) {
  if (!archivo.type.startsWith('video/') && archivo.type) return { ini: 0, fin: 0 };
  const v = $('parte-v'), url = URL.createObjectURL(archivo), tira = $('parte-tira'), cv = $('parte-c'), mini = document.createElement('video'); $('parte').hidden = false; $('parte-t').textContent = 'Abriendo el video…'; $('parte-n').textContent = ''; $('parte-ok').disabled = true; cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
  v.muted = false; v.playsInline = true; v.src = url;
  return new Promise(ok => {
    let dur = 0, ini = 0, fin = 0, vivo = true, cuadro = 0, min = 1, pide = null;
    const cierra = r => { vivo = false; cancelAnimationFrame(cuadro); for (const m of [v, mini]) { m.onloadedmetadata = m.onerror = m.onseeked = m.ondurationchange = null; m.pause(); m.removeAttribute('src'); m.load(); } URL.revokeObjectURL(url); $('parte').hidden = true; ok(r); };
    // el video sólo busca un punto a la vez; si llegan más, se queda con el último
    const ve = t => { t = lim(t, 0, Math.max(0, dur - 0.05)); if (v.seeking) pide = t; else v.currentTime = t; }; v.onseeked = () => { if (pide !== null) { const t = pide; pide = null; v.currentTime = t; } };
    const pinta = () => { $('parte-t').textContent = `Del ${hm(ini)} al ${hm(fin)} (${(fin - ini).toFixed(1)} s)`; const r = $('parte-r').style; r.left = ini / dur * 100 + '%'; r.width = (fin - ini) / dur * 100 + '%'; for (const [id, t] of [['parte-a', ini], ['parte-b', fin]]) { const e = $(id); e.setAttribute('aria-valuemax', dur.toFixed(1)); e.setAttribute('aria-valuenow', t.toFixed(1)); e.setAttribute('aria-valuetext', hm(t)); } };
    const corre = t => { const L = fin - ini; ini = lim(t, 0, dur - L); fin = ini + L; pinta(); }; // mueve la ventana completa
    const inicio = t => { ini = lim(t, 0, dur - min); fin = lim(fin, ini + min, Math.min(dur, ini + max)); pinta(); }, final = t => { fin = lim(t, min, dur); ini = lim(ini, Math.max(0, fin - max), fin - min); pinta(); };
    const para = () => { v.pause(); }, reloj = () => { if (!vivo) return; cuadro = requestAnimationFrame(reloj); if (!dur) return; $('parte-p').style.left = v.currentTime / dur * 100 + '%'; $('parte-ver').textContent = v.paused ? 'Reproducir' : 'Pausa'; $('parte-h').textContent = hm(v.currentTime); if (solo && !v.paused && (v.currentTime >= fin || v.currentTime < ini - 0.3)) ve(ini); }; let solo = false;
    v.onloadedmetadata = async () => {
      if (!isFinite(v.duration)) await new Promise(r => { v.ondurationchange = () => { if (isFinite(v.duration)) { v.ondurationchange = null; r(); } }; v.currentTime = 1e6; setTimeout(r, 2500); }); // grabaciones sin duración escrita
      if (!vivo) return; dur = isFinite(v.duration) ? v.duration : max; min = Math.min(1, dur); ini = 0; fin = Math.min(dur, max); ve(0.01); pinta(); reloj(); $('parte-ok').disabled = false; $('parte-n').textContent = `Toca la tira donde está lo que buscas, o arrastra lo amarillo. ${dur > max ? `Caben hasta ${max} segundos.` : ''}`; tiraDe();
    };
    v.onerror = () => { $('parte-t').textContent = 'Tu navegador no puede abrir ese video. Prueba con un MP4.'; };
    const tiraDe = async () => { // miniaturas, sin estorbar al video grande
      mini.muted = mini.playsInline = true; mini.preload = 'auto'; await new Promise(r => { mini.onloadeddata = r; mini.onerror = r; setTimeout(r, 6000); mini.src = url; }); if (!vivo || !mini.videoWidth) return; const k = 10; cv.width = 800; cv.height = 80; const x = cv.getContext('2d'), w = 80, e = Math.max(w / mini.videoWidth, 80 / mini.videoHeight), W = mini.videoWidth * e, H = mini.videoHeight * e;
      for (let i = 0; i < k && vivo; i++) { await new Promise(r => { const l = setTimeout(r, 2500); mini.onseeked = () => { clearTimeout(l); r(); }; mini.currentTime = Math.max(0.01, dur * (i + 0.5) / k - 0.02); }); if (!vivo) return; x.save(); x.beginPath(); x.rect(i * w, 0, w, 80); x.clip(); x.drawImage(mini, i * w + (w - W) / 2, (80 - H) / 2, W, H); x.restore(); }
    };
    // ---------- dedo sobre la tira ----------
    let g = null; const seg = e => { const r = tira.getBoundingClientRect(); return lim((e.clientX - r.left) / r.width, 0, 1) * dur; };
    tira.onpointerdown = e => {
      if (!dur) return; e.preventDefault(); try { tira.setPointerCapture(e.pointerId); } catch {} para(); solo = false; const t = seg(e), q = e.target.id === 'parte-a' ? 'a' : e.target.id === 'parte-b' ? 'b' : 'v'; g = { q, d: q === 'a' ? t - ini : q === 'b' ? t - fin : 0, x: e.clientX, id: e.pointerId };
      if (q === 'v') { if (t < ini || t > fin) corre(t - Math.min(1, (fin - ini) / 2)); g.d = t - ini; g.t = t; ve(t); }
    };
    tira.onpointermove = e => { if (!g || g.id !== e.pointerId) return; const t = seg(e); if (g.q === 'a') { inicio(t - g.d); ve(ini); } else if (g.q === 'b') { final(t - g.d); ve(fin); } else if (g.mueve || Math.abs(e.clientX - g.x) > 6) { g.mueve = true; corre(t - g.d); ve(ini); } };
    tira.onpointerup = tira.onpointercancel = () => { g = null; };
    for (const [id, f, de] of [['parte-a', inicio, () => ini], ['parte-b', final, () => fin]]) $(id).onkeydown = e => { const k = { ArrowLeft: -0.1, ArrowRight: 0.1, PageDown: -1, PageUp: 1 }[e.key]; if (!k || !dur) return; e.preventDefault(); para(); f(de() + k); ve(de()); };
    // ---------- botones ----------
    $('parte-ver').onclick = () => { solo = false; v.paused ? v.play().catch(() => {}) : para(); }; $('parte-solo').onclick = () => { solo = true; ve(ini); v.play().catch(() => {}); };
    $('parte-aqui').onclick = () => { const L = fin - ini, t = v.currentTime; ini = lim(t, 0, dur - min); fin = lim(fin > ini + min ? fin : ini + L, ini + min, Math.min(dur, ini + max)); pinta(); }; $('parte-hasta').onclick = () => { const L = fin - ini, t = lim(v.currentTime, min, dur); if (t < ini + min) ini = Math.max(0, t - L); fin = t; ini = lim(ini, Math.max(0, fin - max), fin - min); pinta(); };
    const salta = k => { para(); solo = false; ve((pide ?? v.currentTime) + k); }; $('parte-menos').onclick = () => salta(-0.5); $('parte-mas').onclick = () => salta(0.5);
    $('parte-ok').onclick = () => cierra({ ini, fin }); $('parte-no').onclick = () => cierra(null);
  });
}
