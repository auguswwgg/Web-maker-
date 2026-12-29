/* Trabajador: separa la voz de un sonido con Spleeter, en el aparato del jugador. Recibe {l, r} (44.1 kHz) y contesta {p: avance 0..1} y al final {l, r}: solo la voz.
   Los dos modelos (voz y resto) van uno por uno para no llenar la memoria del teléfono */
import*as ort from'./ort.mjs';
const N=4096,H=1024,B=1024,T=512,M=24,PASO=T-2*M;
const cs=new Float32Array(N/2),sn=new Float32Array(N/2),rev=new Uint16Array(N),win=new Float32Array(N);for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=Math.sin(2*Math.PI*i/N)}for(let i=0;i<N;i++){let r=0;for(let b=0;b<12;b++)r|=(i>>b&1)<<11-b;rev[i]=r;win[i]=.5-.5*Math.cos(2*Math.PI*i/N)}
function fft(a,b){for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=a[i];a[i]=a[j];a[j]=t;t=b[i];b[i]=b[j];b[j]=t}}for(let s=2;s<=N;s*=2){const h=s/2,k=N/s;for(let i=0;i<N;i+=s)for(let j=0;j<h;j++){const c=cs[j*k],d=-sn[j*k],p=i+j,q=p+h,x=a[q]*c-b[q]*d,y=a[q]*d+b[q]*c;a[q]=a[p]-x;b[q]=b[p]-y;a[p]+=x;b[p]+=y}}}
const trae=async(u,f)=>{const r=await fetch(u);if(!r.ok)throw Error('red');const n=+r.headers.get('content-length')||2e7,L=[];let k=0;const s=r.body?.getReader();if(!s){f(1);return new Uint8Array(await r.arrayBuffer())}for(;;){const{done,value}=await s.read();if(done)break;L.push(value);k+=value.length;f(Math.min(1,k/n))}const o=new Uint8Array(k);k=0;for(const b of L){o.set(b,k);k+=b.length}return o};
onmessage=async({data:{l,r}})=>{try{
  const n=l.length,F=Math.ceil((n+N)/H)+1,C=Math.max(1,Math.ceil((F-2*M)/PASO)),va=(f,t)=>postMessage({p:f,t}),mag=[new Float32Array(F*B),new Float32Array(F*B)],a=new Float32Array(N),b=new Float32Array(N);
  /* las dos orejas van juntas en una sola transformada (una real y otra imaginaria) */
  const marco=f=>{const o=f*H-N/2-H;for(let i=0;i<N;i++){const p=o+i,w=win[i];a[i]=p>=0&&p<n?l[p]*w:0;b[i]=p>=0&&p<n?r[p]*w:0}fft(a,b)};
  for(let f=0;f<F;f++){marco(f);for(let k=0;k<B;k++){const j=N-k&N-1,lr=(a[k]+a[j])/2,li=(b[k]-b[j])/2,rr=(b[k]+b[j])/2,ri=(a[j]-a[k])/2;mag[0][f*B+k]=Math.hypot(lr,li);mag[1][f*B+k]=Math.hypot(rr,ri)}}
  ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmBinary=(await trae(new URL('ort.wasm',import.meta.url),x=>va(x*.08,'baja'))).buffer;
  const E=[];for(const[q,f]of['voz','resto'].entries()){const m=await trae(new URL(f+'.onnx',import.meta.url),x=>va(.08+q*.46+x*.08,'baja')),s=await ort.InferenceSession.create(m,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableMemPattern:false}),o=[new Float32Array(F*B),new Float32Array(F*B)],x=new Float32Array(2*T*B);
    for(let c=0;c<C;c++){const f0=c*PASO;for(const h of[0,1]){const v=mag[h].subarray(f0*B,Math.min(F,f0+T)*B);x.fill(0,h*T*B,(h+1)*T*B);x.set(v,h*T*B)}const R=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',x,[2,1,T,B])}),y=R[s.outputNames[0]].data;
      for(const h of[0,1]){const i0=c?M:0,i1=Math.min(c==C-1?T:T-M,F-f0);if(i1>i0)o[h].set(y.subarray((h*T+i0)*B,(h*T+i1)*B),(f0+i0)*B)}R[s.outputNames[0]].dispose?.();va(.16+q*.46+(c+1)/C*.38,'separa')}
    await s.release();E.push(o)}
  /* máscara: qué parte de cada tono es voz. Arriba de 11 kHz la IA no opina: se sigue lo que dijo de los últimos tonos */
  const L=new Float32Array(n),R=new Float32Array(n),nm=new Float32Array(n+N),g=[new Float32Array(N/2+1),new Float32Array(N/2+1)],G=1/N/1.5;
  for(let f=0;f<F;f++){marco(f);for(const h of[0,1]){let s=0;for(let k=0;k<B;k++){const v=E[0][h][f*B+k]**2,x=E[1][h][f*B+k]**2,m=(v+5e-11)/(v+x+1e-10);g[h][k]=m;if(k>B-160)s+=m}g[h].fill(s/159,B)}
    /* se separan las orejas, se aplica su máscara y se juntan otra vez para la vuelta */
    for(let k=0;k<=N/2;k++){const j=N-k&N-1,lr=(a[k]+a[j])/2*g[0][k],li=(b[k]-b[j])/2*g[0][k],rr=(b[k]+b[j])/2*g[1][k],ri=(a[j]-a[k])/2*g[1][k];a[k]=lr-ri;b[k]=li+rr;if(j!=k){a[j]=lr+ri;b[j]=rr-li}}
    /* inversa: conjugar, transformar, conjugar */for(let i=0;i<N;i++)b[i]=-b[i];fft(a,b);const o=f*H-N/2-H;for(let i=0;i<N;i++){const p=o+i;if(p<0||p>=n)continue;const w=win[i]*G;L[p]+=a[i]*w;R[p]-=b[i]*w}}
  postMessage({l:L,r:R},[L.buffer,R.buffer])}catch(e){postMessage({e:String(e?.message||e)})}};
