'use strict';
/* Tele, celular como control y controles a tu gusto.
   Tele: conducir sin botones en pantalla (para AirPlay). Acomodo: mover y agrandar los controles táctiles.
   Remoto: un aparato es la pantalla y uno o dos celulares son los controles; se hablan por la sala del artefacto (capacidad room) */
const Tele=(()=>{const $=i=>document.getElementById(i),P=new Map(),T={s:0,t:0,b:0,f:0};let G=null,tap=0;
  const on=()=>!!G&&G.cfg.tele&&G.race();
  function init(g){G=g;const e=$('tele');e.addEventListener('pointerdown',v=>{v.preventDefault();e.setPointerCapture(v.pointerId);P.set(v.pointerId,{L:v.clientX<innerWidth/2,x:v.clientX,y:v.clientY,x0:v.clientX,y0:v.clientY,t:performance.now(),m:0})});
    e.addEventListener('pointermove',v=>{const p=P.get(v.pointerId);if(!p)return;p.x=v.clientX;p.y=v.clientY;p.m=Math.max(p.m,Math.hypot(p.x-p.x0,p.y-p.y0));const w=90/G.cfg.sen;p.x0=clamp(p.x0,p.x-w,p.x+w);p.y0=clamp(p.y0,p.y-64,p.y+64)});
    const up=v=>{const p=P.get(v.pointerId);if(!p)return;P.delete(v.pointerId);const n=performance.now();if(p.L&&p.m<12&&n-p.t<220){if(n-tap<380){tap=0;G.reset()}else tap=n}};for(const t of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(t,up);e.addEventListener('contextmenu',v=>v.preventDefault())}
  function read(){const a=on();$('tele').hidden=!a;if(!a){P.clear();T.f=0;return null}let s=0,t=0,b=0,f=0;for(const p of P.values()){if(p.L){const x=clamp((p.x-p.x0)/(90/G.cfg.sen),-1,1);s=-Math.sign(x)*Math.pow(Math.abs(x),1.15)}else{const y=p.y-p.y0;if(y>36)b=1;else{t=1;if(y<-36)f=1}}}T.s+=clamp(s-T.s,-.25,.25);T.t=t;T.b=b;T.f=f;T.any=P.size>0;return T}
  return{init,on,read}})();

const Acomodo=(()=>{const $=i=>document.getElementById(i),root=document.documentElement,IT={wheel:'#wheel',l:'#touch [data-k=l]',r:'#touch [data-k=r]',h:'#touch [data-k=h]',b:'#touch [data-k=b]',t:'#touch [data-k=t]',f:'#bFire',a:'#bAb',vel:'#spd',mapa:'#map',bot:'#btns'};
  let cfg,save,sel=null,back=null,add=[];const el=k=>document.querySelector(IT[k]),ori=()=>innerWidth>innerHeight?'l':'p',tab=()=>{const o=cfg.aco&&typeof cfg.aco=='object'?cfg.aco:(cfg.aco={});return o[ori()]||(o[ori()]={})};
  function apply(){const t=tab();for(const k in IT){const e=el(k),v=t[k];if(!e)continue;if(Array.isArray(v)&&v.every(Number.isFinite)){e.style.translate=`${clamp(v[0],-1,1)*innerWidth}px ${clamp(v[1],-1,1)*innerHeight}px`;e.style.scale=clamp(v[2],.6,1.9)}else e.style.translate=e.style.scale=''}}
  const vis=k=>{const e=el(k),r=e.getBoundingClientRect();return r.width&&r.height?r:null},val=k=>tab()[k]||(tab()[k]=[0,0,1]);
  /* que nada quede fuera de la pantalla */
  function cabe(k){apply();const r=vis(k),v=val(k);if(!r)return;const m=4;let x=0,y=0;if(r.left<m)x=m-r.left;else if(r.right>innerWidth-m)x=innerWidth-m-r.right;if(r.top<m)y=m-r.top;else if(r.bottom>innerHeight-m)y=innerHeight-m-r.bottom;if(x||y){v[0]+=x/innerWidth;v[1]+=y/innerHeight;apply()}}
  function pick(k){if(sel)el(sel).classList.remove('sel');sel=k;if(k)el(k).classList.add('sel');$('lay0').disabled=$('lay1').disabled=!k}
  function open(fin){back=fin;add=['touch','acomo'];if(cfg.ctl!='botones')add.push('wheel');add=add.filter(c=>!root.classList.contains(c));root.classList.add(...add);$('acom').hidden=false;pick(null)}
  function close(){pick(null);root.classList.remove(...add);$('acom').hidden=true;save();const f=back;back=null;f?.()}
  function init(c,s){cfg=c;save=s;let d=null;const A=$('acom');A.addEventListener('pointerdown',e=>{if(e.target.closest('#layB'))return;e.preventDefault();let b=null,ar=1e9;for(const k in IT){const r=vis(k);if(!r||e.clientX<r.left-6||e.clientX>r.right+6||e.clientY<r.top-6||e.clientY>r.bottom+6)continue;const a=r.width*r.height;if(a<ar){ar=a;b=k}}pick(b);if(b){A.setPointerCapture(e.pointerId);d={id:e.pointerId,x:e.clientX,y:e.clientY,v:[...val(b)]}}});
    A.addEventListener('pointermove',e=>{if(!d||d.id!=e.pointerId||!sel)return;const v=val(sel);v[0]=d.v[0]+(e.clientX-d.x)/innerWidth;v[1]=d.v[1]+(e.clientY-d.y)/innerHeight;cabe(sel)});for(const t of['pointerup','pointercancel'])A.addEventListener(t,()=>d=null);
    const z=f=>()=>{if(!sel)return;const v=val(sel);v[2]=clamp(v[2]*f,.6,1.9);cabe(sel)};$('lay0').onclick=z(1/1.12);$('lay1').onclick=z(1.12);$('layR').onclick=()=>{cfg.aco[ori()]={};pick(null);apply()};$('layX').onclick=close;addEventListener('resize',apply);apply()}
  return{init,open,close,apply,on:()=>!$('acom').hidden}})();

const Remoto=(()=>{const $=i=>document.getElementById(i),root=document.documentElement,num=(v,a,b)=>typeof v=='number'&&isFinite(v)?clamp(v,a,b):0,ACC=['cam','res','cla','pau','ir'];
  let G=null,room=null,rol='',off=null,yo='',S=[null,null],tE=0,ult='',golpes=0,tq=0;
  const say=t=>{$('rSt').textContent=t},wait=(p,ms)=>Promise.race([p,new Promise(f=>setTimeout(()=>f(null),ms))]);
  async function sala(){if(room)return room;const c=window.claude;if(!c||typeof c.use!='function')return null;try{return room=await wait(c.use('room'),65000)}catch(e){return null}}
  const nada='No se pudo conectar. Abre el juego con su enlace de Claude, con tu sesión iniciada, en los dos aparatos.';
  function init(g){G=g;$('rTv').onclick=()=>rol=='t'?salir():pantalla();$('rCt').onclick=()=>control()}
  function salir(){off?.();off=null;try{room?.presence({g:null,to:null,k:null,d:null,p:null,n:null,s:null})?.catch?.(()=>{})}catch(e){}const c=rol=='c';rol='';S=[null,null];marca();say('');if(c)cierra()}
  function marca(){const n=S.filter(Boolean).length;root.classList.toggle('conrem',rol=='t'&&n>0);$('rTv').textContent=rol=='t'?'Dejar de ser la pantalla':'Esta es la pantalla';$('rCt').hidden=rol=='t';if(rol=='t')say(n?`${n==1?'1 celular conectado':'2 celulares conectados'}: ${S.map((s,i)=>s?'Jugador '+(i+1):'').filter(Boolean).join(' y ')}.`:'Lista. Ahora abre el mismo enlace en tu celular, con tu misma cuenta, y toca “Este es el control”.')}
  const alzar=e=>{if(!off)return;const t=rol;off=null;rol='';S=[null,null];marca();if(t=='c')cierra();say(nada)};
  /* ---------- la pantalla ---------- */
  async function pantalla(){say('Conectando…');G.snd.start();const r=await sala();if(!r){say(nada);return}rol='t';ult='';r.presence({g:'t',p:['','']}).catch(()=>{});off=r.onPeers(c=>{yo=r.peers().find(p=>p.sameTab)?.peer||yo;const L=c.peers.filter(p=>!p.sameTab&&p.presence?.g=='c'&&(!p.presence.to||p.presence.to===yo));let ch=false;
      S.forEach((s,i)=>{if(s&&!L.some(p=>p.peer===s.id)){S[i]=null;ch=true;G.aviso('Se desconectó el control del Jugador '+(i+1));if(G.state()=='race')G.pause()}});
      for(const p of L){let s=S.find(s=>s&&s.id===p.peer);if(!s){const i=S.indexOf(null);if(i<0)continue;s=S[i]={id:p.peer,k:null,i};ch=true;G.aviso('Celular listo: Jugador '+(i+1))}lee(s,p.presence)}if(ch){marca();ult=''}},alzar);marca()}
  function lee(s,d){s.at=performance.now();s.d={steer:num(d.s,-1,1),thr:num(d.t,0,1),brk:num(d.b,0,1),hb:d.h?1:0,f:!!d.f,a:!!d.a};const k=d.k&&typeof d.k=='object'?d.k:{},n={};for(const a of[...ACC,'dl'])n[a]=num(k[a],0,1e9);if(s.k)for(const a in n)if(n[a]!==s.k[a])s.k[a]!==undefined&&hace(s.i,a,num(k.dx,0,9)|0);s.k=n}
  function hace(i,a,x){const D=!$('dlg').hidden;if(a=='dl'){if(D)$('dA').children[x]?.click();return}if(a=='ir'){if(D)$('dA').firstChild?.click();else if(G.state()=='menu')$('go').click();return}if(D||G.state()!='race')return;if(a=='pau')G.pause();else if(a=='cla')G.horn();else if(a=='cam')G.cam(i);else if(a=='res')G.reset(i)}
  /* lo que pide el celular i; si deja de llegar señal, el coche frena solo */
  function read(i){const s=rol=='t'?S[i]:null;if(!s||!s.d)return null;return performance.now()-s.at>2200?{steer:0,thr:0,brk:.4,hb:0,f:0,a:0}:s.d}
  function tick(dt){if(rol!='t'||(tE-=dt)>0)return;tE=.2;const D=!$('dlg').hidden,o={g:'t',p:S.map(s=>s?s.id:''),n:G.state()=='race'?D?'d':'r':'m',v:G.kmh().map(v=>Math.round(v)),z:G.armas()?1:0,x:golpes,d:D?[$('dT').textContent.slice(0,40),...[...$('dA').children].slice(0,7).map(b=>b.textContent.slice(0,28))]:null},j=JSON.stringify(o);if(j!==ult){ult=j;room.presence(o).catch(()=>{})}}
  /* ---------- el celular ---------- */
  let C=null;
  async function control(){say('Conectando…');const r=await sala();if(!r){say(nada);return}rol='c';C={s:0,t:0,b:0,h:0,f:0,a:0,k:{},ang:0,on:false,to:'',q:0,x:null};for(const a of[...ACC,'dl'])C.k[a]=0;C.k.dx=0;abre();G.motor(false);
    manda();off=r.onPeers(c=>{yo=r.peers().find(p=>p.sameTab)?.peer||yo;const T=c.peers.filter(p=>!p.sameTab&&p.presence?.g=='t');let t=T.find(p=>p.peer===C.to);if(!t){t=T.sort((a,b)=>b.updatedAt-a.updatedAt)[0];C.to=t?t.peer:'';manda()}pinta(t?.presence)},alzar);
    clearInterval(tq);tq=setInterval(()=>{if(rol!='c')return clearInterval(tq);C.q++;manda()},450);try{C.wl=await navigator.wakeLock?.request('screen')}catch(e){}}
  const manda=()=>{if(rol=='c')room.presence({g:'c',to:C.to||null,s:+C.s.toFixed(3),t:C.t,b:C.b,h:C.h,f:C.f,a:C.a,k:{...C.k},q:C.q}).catch(()=>{})};
  function abre(){const R=$('rem');R.hidden=false;root.classList.add('ctrl');R.innerHTML='<header><div id="rmB"><button data-c="cam">Cámara</button><button data-c="res">Volver</button><button data-c="cla">Claxon</button><button data-c="pau">Pausa</button></div><button id="rmX">Salir</button></header><p id="rmT" role="status">Buscando la pantalla…</p><div id="rmV"><b>0</b><span>km/h</span></div><div id="rmD" hidden></div><div id="rmA"><button data-h="f">Disparar</button><button data-h="a">Usar</button></div><div id="rmP"><button data-h="h">Mano</button><button data-h="b">Freno</button><button data-h="t">Gas</button></div>';
    const w=$('wheel').cloneNode(true);w.id='rmW';w.removeAttribute('style');w.classList.remove('sel');R.append(w);let a0=0,id=null;const ang=e=>{const q=w.getBoundingClientRect();return Math.atan2(e.clientY-q.top-q.height/2,e.clientX-q.left-q.width/2)},M=()=>1.9/G.cfg.sen,gira=()=>{w.style.transform=`rotate(${C.ang}rad)`;C.s=-Math.sign(C.ang)*Math.pow(Math.min(1,Math.abs(C.ang)/M()),1.15);manda()};
    w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);id=e.pointerId;a0=ang(e)});w.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const a=ang(e);let d=a-a0;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;a0=a;C.ang=clamp(C.ang+d,-M(),M());gira()});
    let lt=0;const vuelve=t=>{if(id!==null||rol!='c')return;const dt=Math.min(.05,(t-lt)/1000||.016);lt=t;C.ang*=Math.exp(-dt*9);if(Math.abs(C.ang)<.01)C.ang=0;gira();if(C.ang)requestAnimationFrame(vuelve)};for(const t of['pointerup','pointercancel','lostpointercapture'])w.addEventListener(t,e=>{if(e.pointerId!==id)return;id=null;lt=performance.now();requestAnimationFrame(vuelve)});
    for(const b of R.querySelectorAll('[data-h]')){const s=v=>e=>{e.preventDefault();C[b.dataset.h]=v;b.classList.toggle('on',!!v);manda()};b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);s(1)(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,s(0))}
    for(const b of R.querySelectorAll('[data-c]'))b.onclick=()=>{C.k[b.dataset.c]++;manda()};$('rmX').onclick=salir;R.addEventListener('contextmenu',e=>e.preventDefault())}
  /* lo que cuenta la pantalla: jugador, velocidad, menús y golpes */
  function pinta(p){const T=$('rmT'),D=$('rmD');if(!T)return;if(!p){T.textContent='Buscando la pantalla… Ábrelo ahí y toca “Esta es la pantalla”.';D.hidden=true;return}const L=Array.isArray(p.p)?p.p:[],i=L.indexOf(yo),v=Array.isArray(p.v)?num(p.v[Math.max(i,0)],0,999):0;$('rmV').firstChild.textContent=v|0;$('rmA').hidden=!p.z;
    T.textContent=i<0?(L.length>1&&L[0]&&L[1]?'La pantalla ya tiene dos controles.':'Conectando con la pantalla…'):'Jugador '+(i+1);
    const d=p.n=='d'&&Array.isArray(p.d)?p.d.filter(x=>typeof x=='string').slice(0,8):p.n=='m'?['Listo en la tele','Jugar']:null,j=JSON.stringify(d);D.hidden=!d||i<0;if(j!==C.dj){C.dj=j;D.replaceChildren();if(d)d.forEach((t,n)=>{const e=document.createElement(n?'button':'h2');e.textContent=t.slice(0,40);if(n)e.onclick=()=>{if(p.n=='m')C.k.ir++;else{C.k.dl++;C.k.dx=n-1}manda()};D.append(e)})}
    const x=num(p.x,0,1e9);if(C.x!==null&&x!==C.x)try{navigator.vibrate?.(70)}catch(e){}C.x=x}
  function cierra(){clearInterval(tq);$('rem').hidden=true;$('rem').replaceChildren();root.classList.remove('ctrl');try{C?.wl?.release?.()}catch(e){}C=null;G.motor(true)}
  return{init,read,tick,golpe:()=>{golpes++},hay:i=>rol=='t'&&!!S[i??0],get rol(){return rol},get dbg(){return{rol,yo,S,C}}}})();
