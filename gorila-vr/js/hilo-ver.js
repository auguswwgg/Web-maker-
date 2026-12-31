// Worker: convierte cuadros del video en vectores que se comparan con frases ("dos personas peleando").
let ses, ort; const M = [0.48145466, 0.4578275, 0.40821073], S = [0.26862954, 0.26130258, 0.27577711], n = 224 * 224;
onmessage = async ({ data: m }) => {
  try {
    if (m.base) { ort = await import(m.base + 'profundidad/ort.webgpu.min.mjs'); ort.env.wasm.wasmPaths = m.base + 'profundidad/'; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error'; ses = await ort.InferenceSession.create(m.base + 'acciones/ver.onnx', { executionProviders: ['wasm'] }); return postMessage({ listo: true }); }
    const x = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[i + c * n] = (m.d[i * 4 + c] / 255 - M[c]) / S[c];
    postMessage({ r: Float32Array.from((await ses.run({ pixel_values: new ort.Tensor('float32', x, [1, 3, 224, 224]) })).image_embeds.data) });
  } catch (e) { postMessage({ error: String(e?.message || e) }); }
};
