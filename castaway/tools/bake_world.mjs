// Precalcula el relieve: node tools/bake_world.mjs (requiere el paquete three instalado)
import * as W from '../js/world.js';import fs from 'node:fs';
W.bake();const n=W.RES*W.RES;const b=Buffer.alloc(n*4);const h=new Int16Array(n);for(let i=0;i<n;i++){h[i]=Math.round(W.H[i]*100);b[n*2+i]=W.AUX[i*4];b[n*3+i]=W.AUX[i*4+1]}Buffer.from(h.buffer).copy(b,0);fs.writeFileSync(new URL('../assets/world.bin',import.meta.url),b);console.log('world.bin',b.length);
