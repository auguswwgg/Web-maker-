// Worker: calcula la profundidad de cada cuadro con Depth Anything V2 Small.
let ses, ort, base, gpu = false;
const crea = ep => ort.InferenceSession.create(base + 'profundidad.onnx', { executionProviders: [ep] });
async function correr(d, w, h) {
  const x = new Float32Array(3 * w * h), n = w * h;
  for (let i = 0; i < n; i++) { x[i] = (d[i * 4] / 255 - 0.485) / 0.229; x[i + n] = (d[i * 4 + 1] / 255 - 0.456) / 0.224; x[i + 2 * n] = (d[i * 4 + 2] / 255 - 0.406) / 0.225; }
  const r = (await ses.run({ pixel_values: new ort.Tensor('float32', x, [1, 3, h, w]) })).predicted_depth;
  return r.getData ? r.getData() : r.data;
}
onmessage = async ({ data: m }) => {
  try {
    if (m.base) {
      base = m.base; ort = await import(base + 'ort.webgpu.min.mjs'); ort.env.wasm.wasmPaths = base; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error';
      try { gpu = !!(await navigator.gpu?.requestAdapter())?.features.has('shader-f16'); } catch { gpu = false; }
      if (gpu) try { ses = await crea('webgpu'); } catch { gpu = false; }
      ses ||= await crea('wasm'); return postMessage({ listo: true, gpu });
    }
    let r = null;
    try { r = await correr(m.d, m.w, m.h); if (gpu && !r.some(v => v > 0)) throw 0; } catch (e) { if (!gpu) throw e; gpu = false; ses = await crea('wasm'); r = await correr(m.d, m.w, m.h); }
    const s = Float32Array.from(r); postMessage({ r: s }, [s.buffer]);
  } catch (e) { postMessage({ error: String(e?.message || e) }); }
};
