'use strict';
/* Quitar el fondo: si es liso, por color (Estampas); si no, con el modelo de recorte/ en un hilo aparte */
const Recorte=(()=>{let W=null,n=0;const esp=new Map(),ya=new WeakMap(),N=320;
  function hilo(){if(W)return W;W=new Worker('recorte/hilo.js');W.onmessage=({data:d})=>{const p=esp.get(d.n);esp.delete(d.n);d.a?p?.ok(d.a):p?.no(Error(d.e))};W.onerror=e=>{e.preventDefault?.();for(const p of esp.values())p.no(Error(e.message||'hilo'));esp.clear();W=null};return W}
  /* plan B sin hilo: la pantalla se detiene un momento */
  let dir=null;const pide=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src='recorte/'+s;e.onload=ok;e.onerror=()=>no(Error('no cargó '+s));document.head.append(e)}),directo=px=>(dir||(dir=pide('ort.wasm.min.js').then(()=>pide('hilo.js')).catch(e=>{dir=null;throw e}))).then(()=>recorteAqui(px));
  const enHilo=px=>new Promise((ok,no)=>{const k=++n,t=setTimeout(()=>{esp.delete(k);no(Error('tardó demasiado'))},60000);esp.set(k,{ok:v=>{clearTimeout(t);ok(v)},no:e=>{clearTimeout(t);no(e)}});hilo().postMessage({n:k,px})});
  const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  /* media en ventana, en tiempo constante */
  function caja(a,w,h,r){const t=new Float32Array(a.length),o=new Float32Array(a.length);for(let y=0;y<h;y++){let s=0,k=0;for(let x=-r;x<w;x++){if(x+r<w){s+=a[y*w+x+r];k++}if(x-r-1>=0){s-=a[y*w+x-r-1];k--}if(x>=0)t[y*w+x]=s/k}}for(let x=0;x<w;x++){let s=0,k=0;for(let y=-r;y<h;y++){if(y+r<h){s+=t[(y+r)*w+x];k++}if(y-r-1>=0){s-=t[(y-r-1)*w+x];k--}if(y>=0)o[y*w+x]=s/k}}return o}
  const por=(a,b)=>{const o=new Float32Array(a.length);for(let i=0;i<o.length;i++)o[i]=a[i]*b[i];return o};
  /* filtro guiado: pega la orilla del modelo (320 px) a la orilla real de la foto */
  function pega(a,c){const w=c.width,h=c.height,s=cv(N,N),g=s.getContext('2d'),D=g.createImageData(N,N);for(let i=0;i<N*N;i++)D.data[i*4+3]=a[i]*255;g.putImageData(D,0,0);const b=cv(w,h),q=b.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';q.drawImage(s,0,0,w,h);const M=q.getImageData(0,0,w,h),m=M.data,C=c.getContext('2d').getImageData(0,0,w,h).data,I=new Float32Array(w*h),P=new Float32Array(w*h);for(let i=0;i<I.length;i++){I[i]=(C[i*4]*.3+C[i*4+1]*.59+C[i*4+2]*.11)/255;P[i]=m[i*4+3]/255}
    const r=Math.max(4,Math.round(Math.max(w,h)/90)),mi=caja(I,w,h,r),mp=caja(P,w,h,r),ii=caja(por(I,I),w,h,r),ip=caja(por(I,P),w,h,r),A=new Float32Array(w*h),B=new Float32Array(w*h);for(let i=0;i<A.length;i++){A[i]=(ip[i]-mi[i]*mp[i])/(ii[i]-mi[i]*mi[i]+.0008);B[i]=mp[i]-A[i]*mi[i]}const ma=caja(A,w,h,r),mb=caja(B,w,h,r);let t=0;
    for(let i=0;i<A.length;i++){let v=ma[i]*I[i]+mb[i];v=P[i]>.97?1:P[i]<.03?0:v;v=Math.min(1,Math.max(0,(v-.35)/.3));m[i*4]=m[i*4+1]=m[i*4+2]=0;m[i*4+3]=v*255;t+=v}q.putImageData(M,0,0);b.parte=t/A.length;return b}
  /* máscara del tamaño de la imagen, o null si no hay una figura clara */
  async function mascara(c){if(ya.has(c))return ya.get(c);const s=cv(N,N),g=s.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,N,N);g.imageSmoothingQuality='high';g.drawImage(c,0,0,N,N);const px=g.getImageData(0,0,N,N).data,a=await enHilo(px).catch(e=>{if(/tardó/.test(e.message))throw e;console.warn('hilo',e);return directo(px)});const m=pega(a,c),r=m.parte>.015&&m.parte<.97?m:null;ya.set(c,r);return r}
  /* ¿las orillas son casi de un solo color? */
  function liso(c){const s=cv(64,64),g=s.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,64,64);const d=g.getImageData(0,0,64,64).data,P=[];for(let i=0;i<64;i++)for(const j of[i,63*64+i,i*64,i*64+63])P.push([d[j*4],d[j*4+1],d[j*4+2]]);const med=[0,1,2].map(k=>P.map(p=>p[k]).sort((a,b)=>a-b)[P.length>>1]);return P.filter(p=>Math.abs(p[0]-med[0])+Math.abs(p[1]-med[1])+Math.abs(p[2]-med[2])<36).length>P.length*.9}
  const aplica=(c,m)=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return o};
  return{mascara,liso,aplica}})();
