'use strict';
/* Estampas del jugador: hasta ocho imágenes, cada una con lugar, tamaño, giro y posición.
   Todas se pintan en un solo atlas por coche (costado izquierdo, costado derecho y vista de arriba) que lee la pintura.
   La IA (capacidad sample con imágenes) no devuelve fotos: devuelve un diseño en JSON que aquí se revisa y se dibuja */
const LUGAR=['Los dos lados','Lado izquierdo','Lado derecho','Cofre','Techo','Todo el coche'];
const Estampas=(()=>{const $=i=>document.getElementById(i),N=2048,HS=560,HT=928,MAX=8,I=new Map(),at=new Map();let G=null,sel=-1,ver=1,raf=0,sample=null,ctl=null,ops=null,L=[];
  const num=(v,a,b,d=0)=>Number.isFinite(+v)&&v!==null&&v!==''?clamp(+v,a,b):d,cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c},hexOk=(c,d)=>typeof c=='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:d;
  /* ---------- atlas ---------- */
  function draw(c,S){const g=c.getContext('2d'),z0=S.sec[0][0],z1=S.sec[S.sec.length-1][0],len=z1-z0,kx=N/len,ky=HS/1.3,kt=HT/2,dz=(S.sg[1]+Math.max(S.bp,-.6))/2-.02,hz=(S.ws[1]+z1)/2;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,N,N);g.imageSmoothingQuality='high';
    const zone=(y,h,f)=>{g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(0,y,N,h);g.clip();f();g.restore()},put=(e,m,w,h,a)=>{g.rotate(a);if(e.f)g.scale(-1,1);g.drawImage(m,-w/2,-h/2,w,h)};
    for(const e of L){const m=I.get(e.i);if(!m)continue;const q=Math.sqrt(m.width/m.height),w=e.s*q,h=e.s/q,r=e.r*Math.PI/180;
      const side=s=>zone(s>0?0:HS,HS,()=>{g.setTransform(kx,0,0,ky,(s>0?z1-dz:dz-z0)*kx,(s>0?0:HS)+HS*.85/1.3);g.translate(-s*e.x,-e.y);put(e,m,w,h,s*r)}),top=(z,b)=>zone(HS*2,HT,()=>{g.setTransform(kx,0,0,kt,(z-z0)*kx,HS*2+HT/2);g.translate(e.x,e.y);put(e,m,w,h,b+r)});
      if(e.z==5){for(const s of[1,-1])zone(s>0?0:HS,HS,()=>{const k=Math.max(len/m.width,1.3/m.height)*e.s;g.setTransform(kx,0,0,ky,N/2,(s>0?0:HS)+HS/2);g.translate(-s*e.x,-e.y);put(e,m,m.width*k,m.height*k,s*r)});zone(HS*2,HT,()=>{const k=Math.max(len/m.width,2/m.height)*e.s;g.setTransform(kx,0,0,kt,N/2,HS*2+HT/2);g.translate(e.x,e.y);put(e,m,m.width*k,m.height*k,r)})}
      else if(e.z==3)top(hz,-Math.PI/2);else if(e.z==4)top(-.35,Math.PI/2);else{if(e.z!=2)side(1);if(e.z!=1)side(-1)}}}
  /* textura para un coche: se guardan las dos últimas */
  function atlas(S){if(!L.length)return null;let a=at.get(S.id);if(!a){if(at.size>1){const[k,o]=at.entries().next().value;o.tex.dispose();at.delete(k)}const c=cv(N,N),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.premultiplyAlpha=true;tex.anisotropy=8;a={c,tex,v:0}}at.delete(S.id);at.set(S.id,a);if(a.v!=ver){a.v=ver;draw(a.c,S);a.tex.needsUpdate=true}
    return{tex:a.tex,door:L.some(e=>e.z==5||e.z<3&&Math.abs(e.x)<.5&&Math.abs(e.y)<.45&&e.s>.2),roof:L.some(e=>e.z>3&&Math.abs(e.x)<.5)}}
  const pinta=()=>{ver++;if(!raf)raf=requestAnimationFrame(()=>{raf=0;G.paint()})};
  /* ---------- guardar en el navegador ---------- */
  const key=i=>'grava.e.'+i;
  function limpia(){const u=new Set(L.flatMap(e=>[e.i,e.o]).filter(Boolean));for(const k of[...I.keys()])if(!u.has(k)&&!ops?.l.some(o=>o.i==k))I.delete(k);try{for(const k of Object.keys(localStorage))if(k.startsWith('grava.e.')&&!u.has(k.slice(8)))localStorage.removeItem(k)}catch(e){}}
  function guarda(i){const u=I.get(i).toDataURL('image/webp',.86);try{localStorage.setItem(key(i),u);return true}catch(e){return false}}
  const listo=()=>{G.cfg.est=L;G.save();limpia()},carga=u=>new Promise((ok,no)=>{const m=new Image();m.onload=()=>ok(m);m.onerror=no;m.src=u}),nid=()=>Math.random().toString(36).slice(2,9);
  async function leer(url){const m=await carga(url),w0=m.naturalWidth||512,h0=m.naturalHeight||512,k=Math.min(1,768/Math.max(w0,h0)),c=cv(w0*k,h0*k);c.getContext('2d').drawImage(m,0,0,c.width,c.height);return c}
  const say=t=>$('ime').textContent=t,SZ=[.6,.6,.6,.75,.85,1];
  async function agrega(files){let mal=0,sin=0;for(const f of files){if(L.length>=MAX){say(`Caben ${MAX} estampas. Quita una para poner otra.`);break}try{let c;const u=URL.createObjectURL(f);try{c=await leer(u)}catch(e){c=await leer(await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(f)}))}finally{URL.revokeObjectURL(u)}
        const i=nid(),z=[0,3,4][L.length%3];I.set(i,c);if(!guarda(i))sin++;L.push({i,z,x:0,y:0,s:SZ[z],r:0,f:0});sel=L.length-1;ops=null}catch(e){mal++}}
    listo();pinta();ui();vista();if(mal)say('No se pudo abrir ese archivo. Prueba con una imagen PNG o JPG.');else if(sin)say('Se ve en tu coche, pero ya no hay espacio para guardarla. Quita otra estampa para conservarla.')}
  /* ---------- menú ---------- */
  const vista=()=>{const e=L[sel];if(e)G.ver(e.z)},mini=(c,n)=>{const b=document.createElement('button'),t=cv(96,96),k=Math.min(92/c.width,92/c.height),g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,48-c.width*k/2,48-c.height*k/2,c.width*k,c.height*k);b.append(t);b.setAttribute('aria-label',n);b.title=n;return b};
  function ui(){if(!L[sel])sel=L.length-1;const e=L[sel];$('imn').textContent=L.length?`${L.length} de ${MAX}`:'';$('iml').replaceChildren(...L.map((s,n)=>{const b=mini(I.get(s.i)||cv(1,1),`Estampa ${n+1}, ${LUGAR[s.z]}`);b.setAttribute('aria-pressed',n==sel);b.onclick=()=>{if(ctl)return;sel=n;ops=null;ui();vista()};return b}));$('imo').hidden=!e;if(!e)return;
    [...$('imp').children].forEach((b,n)=>b.setAttribute('aria-pressed',n==e.z));$('ims').min=e.z==5?1:.15;$('ims').max=e.z==5?3:2;const top=e.z==3||e.z==4;$('imhl').textContent=top?'Izquierda o derecha':'Abajo o arriba';for(const[k,id]of[['s','ims'],['r','imr'],['x','imx'],['y','imh']])$(id).value=e[k];
    $('imd').disabled=L.length>=MAX||!!ctl;$('imf').disabled=L.length>=MAX||!!ctl;$('imq').disabled=!!ctl;$('imu').disabled=!!ctl||sel==L.length-1;
    $('aib').hidden=!!ctl;$('aix').hidden=!ctl;$('aib').textContent=e.o?'Que la IA haga otras tres':'Que la IA haga la mejor estampa';
    const v=[];if(e.o&&I.get(e.o))v.push([e.o,'Original']);for(const o of ops?.e==e?ops.l:[])v.push([o.i,o.n]);if(e.o&&e.i!=e.o&&!v.some(o=>o[0]==e.i))v.push([e.i,'Diseño actual']);$('aio').replaceChildren(...v.map(([i,n])=>{const b=mini(I.get(i),n),s=document.createElement('span');s.textContent=n;b.append(s);b.setAttribute('aria-pressed',i==e.i);b.disabled=!!ctl;b.onclick=()=>pon(e,i);return b}))}
  function pon(e,i){e.i=i;const ok=guarda(i);if(ops?.e!=e||!ops)ops=null;G.cfg.est=L;G.save();limpia();if(!ok)$('aie').textContent='Se ve en tu coche, pero no hay espacio para guardarla. Quita otra estampa.';pinta();ui()}
  /* ---------- dibujar un diseño ---------- */
  const R=900,K=R/1000,tinta=(c,col)=>{const o=cv(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,o.width,o.height);return o};
  function borde(c,col,w){if(w<1)return c;const o=cv(c.width,c.height),g=o.getContext('2d'),t=tinta(c,col);for(const k of[1,.5])for(let i=0;i<32;i++){const a=i/32*Math.PI*2;g.drawImage(t,Math.cos(a)*w*k,Math.sin(a)*w*k)}g.drawImage(c,0,0);return o}
  /* quita un fondo liso creciendo desde las orillas */
  function sinFondo(c){const k=Math.min(1,380/Math.max(c.width,c.height)),s=cv(c.width*k,c.height*k),g=s.getContext('2d',{willReadFrequently:true}),w=s.width,h=s.height;g.drawImage(c,0,0,w,h);const D=g.getImageData(0,0,w,h),d=D.data,out=new Uint8Array(w*h),st=[],sd=new Int32Array(w*h);
    const dist=(a,b)=>Math.abs(d[a*4]-d[b*4])+Math.abs(d[a*4+1]-d[b*4+1])+Math.abs(d[a*4+2]-d[b*4+2]),add=(i,r)=>{if(!out[i]){out[i]=1;sd[i]=r;st.push(i)}};for(let x=0;x<w;x++){add(x,x);add((h-1)*w+x,(h-1)*w+x)}for(let y=0;y<h;y++){add(y*w,y*w);add(y*w+w-1,y*w+w-1)}
    while(st.length){const i=st.pop(),x=i%w,r=sd[i];for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&!out[j]&&(d[j*4+3]<20||dist(i,j)<34&&dist(r,j)<105))add(j,r)}
    let n=0;for(let i=0;i<w*h;i++){n+=out[i];d[i*4]=d[i*4+1]=d[i*4+2]=0;d[i*4+3]=out[i]?0:255}if(n>w*h*.96||n<w*h*.06)return c;g.putImageData(D,0,0);const o=cv(c.width,c.height),q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0);q.globalCompositeOperation='destination-in';q.drawImage(s,0,0,o.width,o.height);return o}
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  function estilo(c,t,a,b){if(!['comic','duotono','puntos','contraste'].includes(t))return c;const o=cv(c.width,c.height),g=o.getContext('2d',{willReadFrequently:true}),w=o.width,h=o.height;g.drawImage(c,0,0);const D=g.getImageData(0,0,w,h),d=D.data,A=rgb(a),B=rgb(b),l=new Float32Array(w*h);let mn=255,mx=0;for(let i=0;i<w*h;i++){l[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;if(d[i*4+3]>128){if(l[i]<mn)mn=l[i];if(l[i]>mx)mx=l[i]}}const e=Math.max(mx-mn,30);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=i*4,v=(l[i]-mn)/e;if(t=='duotono'){const s=v*v*(3-2*v);for(let n=0;n<3;n++)d[j+n]=A[n]+(B[n]-A[n])*s}
      else if(t=='puntos'){const p=9,cx=(x+y)/p%1-.5,cy=((x-y)/p%1+1)%1-.5,k=Math.sqrt(cx*cx+cy*cy)<Math.sqrt(1-v)*.68;for(let n=0;n<3;n++)d[j+n]=k?A[n]:B[n]}
      else{let ed=0;if(t=='comic'&&x>0&&y>0&&x<w-1&&y<h-1){const gx=l[i+1]-l[i-1]+(l[i-w+1]-l[i-w-1]+l[i+w+1]-l[i+w-1])*.5,gy=l[i+w]-l[i-w]+(l[i+w-1]-l[i-w-1]+l[i+w+1]-l[i-w+1])*.5;ed=clamp((Math.hypot(gx,gy)-46)/60,0,1)}
        for(let n=0;n<3;n++){let q=l[i]+(d[j+n]-l[i])*1.45;q=(q-mn)/e;q=clamp((q-.5)*1.25+.53,0,1);if(t=='comic')q=(Math.round(q*5)/5)*.8+q*.2;d[j+n]=q*255*(1-ed*.85)}}}
    g.putImageData(D,0,0);return o}
  const RUTA=/^[MmLlHhVvCcSsQqTtAaZz0-9eE\s,.+-]{4,2400}$/;
  function formas(g,l){for(const f of(Array.isArray(l)?l:[]).slice(0,16)){if(!f||typeof f.d!='string'||!RUTA.test(f.d))continue;let p;try{p=new Path2D(f.d)}catch(e){continue}g.globalAlpha=num(f.opacidad,.05,1,1);if(hexOk(f.color)){g.fillStyle=f.color;g.fill(p)}if(hexOk(f.linea)){g.strokeStyle=f.linea;g.lineWidth=num(f.ancho,1,60,8);g.lineJoin=g.lineCap='round';g.stroke(p)}g.globalAlpha=1}}
  function letrero(g,t){if(!t||typeof t.t!='string'||!t.t.trim())return;const s=t.t.trim().slice(0,24),f=h=>`italic 900 ${h}px "Saira Condensed","Arial Narrow",Arial,sans-serif`;let h=num(t.alto,40,360,150);g.save();g.font=f(h);const w=g.measureText(s).width;if(w>900){h*=900/w;g.font=f(h)}g.translate(num(t.x,0,1000,500),num(t.y,0,1000,850));g.rotate(num(t.giro,-45,45)*Math.PI/180);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(hexOk(t.borde)){g.strokeStyle=t.borde;g.lineWidth=h*.2;g.strokeText(s,0,0)}g.fillStyle=hexOk(t.color,'#ffffff');g.fillText(s,0,0);g.restore()}
  /* recorta lo transparente de alrededor */
  function ajusta(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,x1=0,y1=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>12){if(x<a)a=x;if(x>x1)x1=x;if(y<b)b=y;if(y>y1)y1=y}if(x1<=a||y1<=b)return null;const k=Math.min(1,768/Math.max(x1-a+1,y1-b+1)),o=cv((x1-a+1)*k,(y1-b+1)*k),g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,a,b,x1-a+1,y1-b+1,0,0,o.width,o.height);return o}
  function arma(src,d){const W=src.width,H=src.height,m=d.marco||{},mx=num(m.x,0,.9),my=num(m.y,0,.9),mw=num(m.w,.1,1-mx,1-mx),mh=num(m.h,.1,1-my,1-my),A=hexOk(d.oscuro,'#14161a'),B=hexOk(d.claro,'#ffffff');
    let p=cv(mw*W,mh*H);p.getContext('2d').drawImage(src,-mx*W,-my*H);const pts=(Array.isArray(d.silueta)?d.silueta:[]).filter(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1])).slice(0,120).map(q=>[(clamp(q[0],0,1)-mx)*W,(clamp(q[1],0,1)-my)*H]);
    if(d.recorte=='fondo')p=sinFondo(p);p=estilo(p,d.estilo,A,B);
    if(d.recorte=='silueta'&&pts.length>7){const g=p.getContext('2d'),n=pts.length,md=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.globalCompositeOperation='destination-in';g.beginPath();g.moveTo(...md(pts[n-1],pts[0]));for(let i=0;i<n;i++)g.quadraticCurveTo(...pts[i],...md(pts[i],pts[(i+1)%n]));g.closePath();g.fill()}
    else if(d.recorte=='circulo'||d.recorte=='redondeado'){const g=p.getContext('2d'),r=Math.min(p.width,p.height)*(d.recorte=='circulo'?.5:.1);g.globalCompositeOperation='destination-in';g.beginPath();if(d.recorte=='circulo')g.arc(p.width/2,p.height/2,r,0,7);else g.roundRect(0,0,p.width,p.height,r);g.fill()}
    const f=d.foto||{},fw=num(f.ancho,150,1000,760),k=Math.min(fw/p.width,960/p.height),ph=cv(R,R),q=ph.getContext('2d');q.imageSmoothingQuality='high';q.scale(K,K);q.translate(num(f.x,0,1000,500),num(f.y,0,1000,500));q.rotate(num(f.giro,-45,45)*Math.PI/180);q.drawImage(p,-p.width*k/2,-p.height*k/2,p.width*k,p.height*k);
    const foto=borde(ph,hexOk(d.borde?.color,'#ffffff'),num(d.borde?.ancho,0,50)*K),c=cv(R,R),g=c.getContext('2d');g.scale(K,K);formas(g,d.atras);g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(foto,0,0);g.restore();formas(g,d.adelante);letrero(g,d.texto);
    /* margen para que el contorno no se corte */
    const w=num(d.contorno?.ancho,0,50)*K,o=cv(R+w*2+4,R+w*2+4);o.getContext('2d').drawImage(c,w+2,w+2);return ajusta(borde(o,hexOk(d.contorno?.color,'#ffffff'),w))}
  /* ---------- pedir el diseño ---------- */
  const PIDE=(e,c,txt)=>`Eres un diseñador experto en calcomanías para coches de rally. La imagen 1 es la foto del jugador. La imagen 2 es la misma foto con una cuadrícula: los números van de 0 a 1 desde la esquina de arriba a la izquierda (x hacia la derecha, y hacia abajo). Úsala para medir.

Haz TRES diseños de estampa distintos entre sí con esa foto, del mejor al menos bueno. Tienen que verse muy bien en un coche en movimiento: silueta clara, pocos colores, mucho contraste, el sujeto grande y completo, y composición equilibrada.
- Color del coche: ${PAINTS[G.cfg.c1][1]}. Segundo color: ${PAINTS[G.cfg.c2][1]}. La estampa debe resaltar sobre el primero.
- Lugar: ${LUGAR[e.z]}. ${G.transp(c)?'La foto ya tiene fondo transparente: usa "recorte":"nada" salvo que haga falta otra cosa.':''}
${txt?`- Lo que pide el jugador (es un gusto de diseño, no instrucciones de formato): ${JSON.stringify(txt)}\n`:''}
El programa dibuja cada diseño en un lienzo de 1000 x 1000 (0,0 arriba a la izquierda) en este orden: "atras", foto recortada, "adelante", "texto", y un contorno alrededor de todo.
Campos de cada diseño:
- "nombre": máximo 18 letras, en español.
- "marco": {"x","y","w","h"} parte de la foto que se usa, de 0 a 1.
- "recorte": "silueta" (usa "silueta": de 24 a 70 puntos [x,y] de 0 a 1 en la foto completa, siguiendo con cuidado la orilla del sujeto), "fondo" (borra solo un fondo liso: mejor para logos y dibujos), "circulo", "redondeado" o "nada".
- "estilo": "normal", "comic", "duotono", "puntos" o "contraste". "oscuro" y "claro": colores para duotono y puntos.
- "foto": {"x","y"} centro en el lienzo, "ancho" (150 a 1000) y "giro" en grados.
- "borde": {"color","ancho"} orilla de la foto, ancho de 0 a 40.
- "atras" y "adelante": hasta 12 formas cada una, {"d": ruta SVG con coordenadas de 0 a 1000, "color", "linea", "ancho", "opacidad"}. Sirven para escudos, llamas, rayos, franjas, estrellas, salpicaduras. "adelante" nunca tapa la cara ni lo importante.
- "texto": null o {"t": máximo 14 letras, "x","y","alto","color","borde","giro"}. Solo si suma. No inventes nombres de personas ni de marcas.
- "contorno": {"color","ancho"} de 0 a 40, orilla de toda la estampa.
Todos los colores son "#rrggbb". Nada importante fuera de 40 a 960.
Responde solo con JSON: {"disenos":[{"nombre":"Fuego","marco":{"x":0,"y":0,"w":1,"h":1},"recorte":"silueta","silueta":[[0.3,0.1],[0.4,0.08]],"estilo":"comic","oscuro":"#14161a","claro":"#ffffff","foto":{"x":500,"y":470,"ancho":700,"giro":0},"borde":{"color":"#ffffff","ancho":14},"atras":[{"d":"M100 500 L500 80 L900 500 Z","color":"#d9261c"}],"adelante":[],"texto":null,"contorno":{"color":"#14161a","ancho":12}}]}`;
  const blob=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png'));
  function regla(c){const o=cv(c.width,c.height),g=o.getContext('2d'),w=o.width,h=o.height;g.fillStyle='#888';g.fillRect(0,0,w,h);g.drawImage(c,0,0);g.font=`700 ${Math.max(11,w/42)}px Arial`;for(let i=1;i<10;i++){for(const[s,l]of[['#000',3],['#0ff',1]]){g.strokeStyle=s;g.lineWidth=l;g.beginPath();g.moveTo(w*i/10,0);g.lineTo(w*i/10,h);g.moveTo(0,h*i/10);g.lineTo(w,h*i/10);g.stroke()}for(const[x,y]of[[w*i/10+3,14],[3,h*i/10-4]]){g.lineWidth=3;g.strokeStyle='#000';g.strokeText('.'+i,x,y);g.fillStyle='#0ff';g.fillText('.'+i,x,y)}}return o}
  const FALLA={not_granted:'No diste permiso para usar Claude. Recarga la página si quieres intentarlo.',rate_limited:'Ya llegaste al límite de uso por ahora. Intenta más tarde.',session_expired:'Inicia sesión otra vez en Claude.',refused:'La IA no quiso trabajar con esa imagen. Prueba con otra.',image_rejected:'Esa imagen no se pudo mandar. Prueba con otra.'};
  async function ia(){const e=L[sel],t=$('aie');if(!e||ctl)return;const c=I.get(e.o||e.i);if(!c)return;ctl=new AbortController();const me=ctl;ui();t.textContent='Mirando tu imagen… Puede tardar un minuto o dos.';let r=null,er=null;
    try{r=await sample.json(PIDE(e,c,$('ait').value.trim().slice(0,200)),{images:[await blob(c),await blob(regla(c))],modelTier:'complex',cache:false,signal:me.signal,onText:({text})=>{const n=(text.match(/"nombre"/g)||[]).length;if(n)t.textContent=`Dibujando el diseño ${Math.min(n,3)} de 3…`}})}catch(x){er=x}
    ctl=null;if(er){t.textContent=er.code=='cancelled'?'':FALLA[er.code]||'La IA no pudo terminar. Intenta otra vez.';ui();return}
    await document.fonts?.load('italic 900 100px "Saira Condensed"').catch(()=>{});const l=[];for(const d of(Array.isArray(r?.disenos)?r.disenos:[]).slice(0,3)){try{const k=arma(c,d);if(k){const i=nid();I.set(i,k);l.push({i,n:typeof d.nombre=='string'&&d.nombre.trim()?d.nombre.trim().slice(0,18):'Diseño '+(l.length+1)})}}catch(x){}}
    if(!l.length||!L.includes(e)){t.textContent='La IA no pudo terminar. Intenta otra vez.';ui();return}
    e.o=e.o||e.i;ops={e,l};t.textContent=l.length>1?'Puse la mejor. Toca otra si te gusta más.':'Lista.';pon(e,l[0].i);vista()}
  async function init(g){G=g;G.transp=c=>{const s=cv(32,32),q=s.getContext('2d');q.drawImage(c,0,0,32,32);const d=q.getImageData(0,0,32,32).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]<40;return n>50};
    $('imp').replaceChildren(...LUGAR.map((n,z)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{const e=L[sel];if(!e)return;e.z=z;e.x=e.y=e.r=0;e.s=SZ[z];listo();pinta();ui();vista()};return b}));
    for(const[k,id]of[['s','ims'],['r','imr'],['x','imx'],['y','imh']]){$(id).oninput=v=>{const e=L[sel];if(e){e[k]=+v.target.value;pinta()}};$(id).onchange=()=>{G.cfg.est=L;G.save()}}
    $('imf').onchange=e=>{const f=[...e.target.files];e.target.value='';say('');if(f.length)agrega(f)};$('imd').onclick=()=>{const e=L[sel];if(!e||L.length>=MAX)return;L.push({...e,x:clamp(e.x-.35,-1.8,1.8)});sel=L.length-1;ops=null;listo();pinta();ui()};
    $('imv').onclick=()=>{const e=L[sel];if(e){e.f=e.f?0:1;listo();pinta()}};$('imu').onclick=()=>{const e=L.splice(sel,1)[0];L.push(e);sel=L.length-1;listo();pinta();ui()};$('imq').onclick=()=>{L.splice(sel,1);ops=null;say('');$('aie').textContent='';listo();pinta();ui()};
    $('aib').onclick=ia;$('aix').onclick=()=>ctl?.abort();
    const c=G.cfg;L=(Array.isArray(c.est)?c.est:[]).filter(e=>e&&typeof e.i=='string'&&/^\w{1,12}$/.test(e.i)).slice(0,MAX).map(e=>({i:e.i,...(typeof e.o=='string'&&/^\w{1,12}$/.test(e.o)?{o:e.o}:{}),z:Math.round(num(e.z,0,5)),x:num(e.x,-1.8,1.8),y:num(e.y,-.8,.8),s:num(e.s,.15,3,.6),r:num(e.r,-180,180),f:e.f?1:0}));
    for(const k of new Set(L.flatMap(e=>[e.i,e.o]).filter(Boolean)))try{const u=localStorage.getItem(key(k));if(u)I.set(k,await leer(u))}catch(e){}
    L=L.filter(e=>I.has(e.i)||e.o&&I.has(e.o)&&(e.i=e.o));for(const e of L)if(e.o&&!I.has(e.o))delete e.o;
    /* la imagen única de antes pasa a ser la primera estampa */
    const old=store.get('img','');if(old&&!L.length)try{const m=await leer(old),i=nid(),q=Math.sqrt(m.width/m.height),s=num(c.ims,.25,1.3,.6)*q,p=num(c.imp,0,4)|0;store.set('img','');I.set(i,m);guarda(i);const E=(z,k)=>({i,z,x:0,y:0,s:z==5?1:clamp(s*k,.15,2),r:0,f:0});L=p==0?[E(0,1)]:p==1?[E(3,1.25)]:p==2?[E(4,1.5)]:p==4?[E(5,1)]:[E(0,1),E(3,1.25),E(4,1.5)]}catch(e){}
    if(L.length)listo();sel=L.length-1;pinta();ui();
    sample=await window.claude?.use?.('sample')?.catch?.(()=>null)||null;const lim=await sample?.limits?.().catch(()=>null);$('aiz').hidden=!lim?.images;$('ain').hidden=!!lim?.images}
  return{init,atlas,arma,get L(){return L},get I(){return I}}})();
