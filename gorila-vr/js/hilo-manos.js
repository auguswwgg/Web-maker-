// Worker clásico: la detección corre aparte para que el juego no se trabe.
let det;
onmessage = async ({ data }) => {
  if (data.base) {
    try {
      const { HandLandmarker } = await import(data.base + 'vision_bundle.mjs');
      const rutas = { wasmLoaderPath: data.base + 'vision_wasm_internal.js', wasmBinaryPath: data.base + 'vision_wasm_internal.wasm' };
      const crea = delegate => HandLandmarker.createFromOptions(rutas, { baseOptions: { modelAssetPath: data.base + 'hand_landmarker.task', delegate }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.45, minHandPresenceConfidence: 0.45, minTrackingConfidence: 0.4 });
      try { det = await crea('GPU'); } catch { det = await crea('CPU'); }
      postMessage({ listo: true });
    } catch (e) { postMessage({ error: String(e?.message || e) }); }
    return;
  }
  try {
    const r = det.detectForVideo(data.img, data.t);
    postMessage({ id: data.id, w: data.img.width, h: data.img.height, marcas: r.landmarks, mundo: r.worldLandmarks });
  } catch (e) { postMessage({ id: data.id, falla: String(e?.message || e) }); }
  data.img.close();
};
