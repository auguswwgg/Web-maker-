// Worker clásico: la detección corre aparte para que el juego no se trabe.
let det, crea, modo = 'GPU', n = 0, suma = 0, otro = null, msGPU = 0;
// Mide la gráfica; si va lenta (la comparte con el juego) prueba el procesador y se queda con el mejor.
async function medir(ms) {
  if (modo === 'fijo' || ++n < 4) return; suma += ms; const k = n - 3, m = suma / k;
  if (modo === 'GPU' && (k >= 10 || (k >= 2 && m > 150))) {
    if (m < 30) { modo = 'fijo'; return; }
    msGPU = m; modo = 'fijo'; try { otro = await crea('CPU'); [det, otro] = [otro, det]; modo = 'CPU'; n = suma = 0; } catch {}
  } else if (modo === 'CPU' && k >= 10) { if (m > msGPU) [det, otro] = [otro, det]; otro.close(); otro = null; modo = 'fijo'; }
}
onmessage = async ({ data }) => {
  if (data.base) {
    try {
      const { HandLandmarker } = await import(data.base + 'vision_bundle.mjs');
      const rutas = { wasmLoaderPath: data.base + 'vision_wasm_internal.js', wasmBinaryPath: data.base + 'vision_wasm_internal.wasm' };
      crea = delegate => HandLandmarker.createFromOptions(rutas, { baseOptions: { modelAssetPath: data.base + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.45, minHandPresenceConfidence: 0.45, minTrackingConfidence: 0.4 });
      try { det = await crea('GPU'); } catch { det = await crea('CPU'); modo = 'fijo'; }
      postMessage({ listo: true });
    } catch (e) { postMessage({ error: String(e?.message || e) }); }
    return;
  }
  try {
    const t0 = performance.now(), r = det.detectForVideo(data.img, data.t); medir(performance.now() - t0);
    postMessage({ id: data.id, w: data.img.width, h: data.img.height, marcas: r.landmarks, mundo: r.worldLandmarks });
  } catch (e) { postMessage({ id: data.id, falla: String(e?.message || e) }); }
  data.img.close();
};
