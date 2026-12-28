'use strict';
/* Bucle principal, menús, cámaras, HUD y reglas de carrera */
{
const $=i=>document.getElementById(i),root=document.documentElement;
const QUAL={
 baja:{name:'Baja',tex:512,sh:1536,taps:9,msaa:2,refl:.3,grass:.3,trees:.6,lod:.7,ao:0,vol:8,mb:0,dpr:1.5,sky:1536,parts:260},
 media:{name:'Media',tex:1024,sh:2048,taps:12,msaa:4,refl:.4,grass:.65,trees:.85,lod:.9,ao:7,vol:14,mb:6,dpr:1.75,sky:2048,parts:420},
 alta:{name:'Alta',tex:1024,sh:2048,taps:14,msaa:4,refl:.5,grass:1,trees:1,lod:1,ao:11,vol:20,mb:9,dpr:2,sky:3072,parts:600},
 ultra:{name:'Ultra',tex:1024,sh:4096,taps:16,msaa:4,refl:.8,grass:1.7,trees:1.15,lod:1.35,ao:16,vol:32,mb:14,dpr:2.5,sky:4096,parts:800}};
/* oro / plata / bronce en segundos, calibrados con el piloto automático (ver README) */
const GOLD={bosque:[143,158,182],desierto:[138,152,174],nieve:[182,200,228]};
const mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cfg=Object.assign({car:0,c1:2,c2:1,liv:2,fin:0,num:'7',stage:'bosque',mood:'tarde',q:mobile?'baja':'alta',ctl:mobile?'volante':'teclado',auto:false,mb:!calm,dyn:true,ghost:true},store.get('cfg',{}));
if(!QUAL[cfg.q])cfg.q='alta';if(!MOODS[cfg.mood])cfg.mood='tarde';if(!STAGES.some(s=>s.id==cfg.stage))cfg.stage='bosque';if(!CARS[cfg.car])cfg.car=0;if(!['volante','botones','teclado'].includes(cfg.ctl))cfg.ctl='teclado';
const save=()=>store.set('cfg',cfg);

let r,scene,cam,sun,hemi,spot,sky,post,planar,parts,wx,skids,world,car,ghost,phys,snd=new Sound(),q;
let state='load',sub='',time=0,acc=0,last=0,camMode=0,cut=true,idx=0,prog=0,lapStart=0,raceT=0,splits=[],nextSp=0,noteI=0,rec=[],best=null,recT=0,off=0,drift=0,driftT=0,driftTot=0,maxV=0,hitsN=0,shake=0,dirt=0,cd=0,scale=1,frames=[],stab=0,ceil=1,ground=true,orbit={a:2.5,e:.2,d:6.4},demo=false,tv=null,paceN=0;
const camP=V3(),camL=V3(),camD=V3(0,0,1),prevP=V3(),prevQ=new THREE.Quaternion(),rP=V3(),rQ=new THREE.Quaternion(),lens=[0,0,0,0];
const keys={},touch={};

const fmt=t=>{if(t==null||!isFinite(t))return'–';const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
const setState=s=>{state=s;root.dataset.state=s};
const prog_=(p,t)=>{$('lbar').style.width=(5+p*95)+'%';$('ltxt').textContent=t};

function boot(){
  try{r=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){$('ltxt').textContent='Este navegador no tiene WebGL 2 activo. Actívalo o prueba con Chrome, Edge o Firefox.';return}
  r.toneMapping=THREE.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;r.info.autoReset=false;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(62,1,.15,2600);
  sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;const c=sun.shadow.camera;c.left=c.bottom=-SHADOW_W/2;c.right=c.top=SHADOW_W/2;c.near=1;c.far=SHADOW_D+1;sun.shadow.bias=-.00012;sun.shadow.normalBias=.11;scene.add(sun,sun.target);
  spot=new THREE.SpotLight(hex('#ffedd0'),0,150,.7,.7,1.15);scene.add(spot,spot.target);
  sky=new Sky(r);scene.add(sky.mesh);wx=new Weather();scene.add(wx.mesh);skids=new Skids();scene.add(skids.mesh);
  ui();root.classList.toggle('touch',cfg.ctl!='teclado');root.classList.toggle('wheel',cfg.ctl=='volante');setQ();addEventListener('resize',()=>resize());
  $('c').addEventListener('webglcontextlost',e=>{e.preventDefault();dialog('Se perdió la gráfica','<p>El navegador liberó la tarjeta gráfica. Recarga la página para seguir.</p>',[['Recargar',()=>location.reload()]])});
  loadStage().then(()=>{if(state=='load')toMenu();last=performance.now();r.setAnimationLoop(frame)}).catch(e=>{console.error(e);$('ltxt').textContent='No se pudo iniciar: '+e.message});
}
function setQ(){q=QUAL[cfg.q];Q.shTaps=q.taps;sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.map?.dispose();sun.shadow.map=null;post?.free();post=new Post(r,q);planar?.rt?.dispose();planar=new Planar(r,q.refl);if(parts){parts.mesh.removeFromParent();parts.g.dispose();parts.m.dispose()}parts=new Particles(q.parts);scene.add(parts.mesh);scale=ceil=1;tier=0;resize()}
let tier=0,fc=0;
function resize(){const w=innerWidth||1,h=innerHeight||1,d=Math.min(devicePixelRatio||1,q.dpr);r.setPixelRatio(Math.min(devicePixelRatio||1,Math.max(q.dpr,2)));r.setSize(w,h,false);cam.aspect=w/h;const W=Math.max(16,Math.round(w*d*scale)),H=Math.max(16,Math.round(h*d*scale));post.size(W,H);planar.size(W,H);cut=true}
const spec=()=>CARS[cfg.car],stage=()=>STAGES.find(s=>s.id==cfg.stage),mood=()=>MOODS[cfg.mood];
async function loadStage(){
  const was=state;setState('load');prog_(.03,'Preparando la etapa');await tick();
  world?.dispose();world=new World(r,stage(),q);await world.build(prog_);scene.add(world.group);tier=0;
  prog_(.93,'Encendiendo el sol');await tick();setMood();newCar();drawMap();
  prog_(.97,'Compilando shaders');await tick();placeCar();lensUpdate(0);world.update(cam,car.group.position);
  return was;
}
function setMood(){const M=mood(),st=world.st;sky.set(M,st,q.sky);scene.environment=sky.env.texture;scene.environmentIntensity=M.env;sun.color.copy(hex(M.sun));sun.intensity=M.sunI;post.grade(M);if(st.snow&&!M.night)post.fin.uniforms.uExp.value*=.8;
  U.uWet.value=M.rain&&!st.snow&&!st.canyon?1:0;U.uWind.value=M.rain?2.4:1;wx.set(M.rain?(st.snow?1:st.canyon?2:0):M.night?(st.snow?1:4):st.snow?1:3);if(st.snow&&!M.rain)wx.g.instanceCount=700;
  skids.m.uniforms.uC.value.copy(hex(st.mud)).multiplyScalar((st.snow?.34:.3)*(M.night?.07:M.rain?.45:1));cut=true}
const env=()=>({rain:!!mood().rain&&!world.st.snow&&!world.st.canyon});
const look=()=>({c1:cfg.c1,c2:cfg.c2,liv:cfg.liv,fin:cfg.fin,num:cfg.num||'0'});
function newCar(){car?.dispose();car=new CarModel(spec(),look());scene.add(car.group);car.u.uDirtC.value.copy(hex(world.st.mud));dirt=0;placeCar()}
function placeCar(){phys=new CarPhysics(spec(),world,env());idx=world.track.w(world.startIdx-6);phys.locked=true;phys.place(idx);for(let i=0;i<150;i++)phys.step({steer:0,thr:0,brk:1,hb:1});phys.hits=[];syncPrev();pose(1);cut=true}
function syncPrev(){prevP.copy(phys.p);prevQ.copy(phys.q)}

/* ---------- carrera ---------- */
const gkey=()=>'best.'+cfg.stage+(env().rain?'.w':'');
function toMenu(){setState('menu');demo=false;$('dlg').hidden=true;ghost?.dispose();ghost=null;skids.clear();placeCar();dirt=0;snd.hush();refresh()}
function startRace(d=false){demo=d;root.classList.toggle('demo',d);wheelA=0;for(const k in touch)touch[k]=false;snd.start();ghost?.dispose();ghost=null;best=store.get(gkey(),null);placeCar();skids.clear();dirt=0;raceT=0;splits=[];nextSp=0;noteI=0;rec=[];recT=0;drift=driftTot=driftT=0;maxV=0;hitsN=0;off=0;prog=-6;idx=world.track.w(world.startIdx-6);paceN=0;
  if(best&&cfg.ghost&&!demo&&best.s&&CARS[best.car]){ghost=new CarModel(CARS[best.car],{c1:3,c2:3,liv:0,fin:0,num:'00'},true);scene.add(ghost.group)}
  $('split').textContent='';$('split').className='';$('time').textContent=fmt(0);$('big').textContent='';$('dlg').hidden=true;$('note').className='';setState('race');sub='count';cd=3.6;camSnap();tv=null;hintT=d?0:7}
function camSnap(){camD.copy(V3(0,0,1).applyQuaternion(phys.q));camD.y=0;camD.normalize();camP.copy(phys.p).addScaledVector(camD,-6.1).add(V3(0,2.3,0));camL.copy(phys.p);cut=true}
function toRoad(){phys.place(idx);syncPrev();camSnap();drift=0;off=0;const T=world.track;for(let i=0;i<60;i++)phys.step({steer:0,thr:0,brk:1,hb:1});syncPrev();cut=true}
function finish(){sub='done';snd.beep(1320,.5);const T=raceT,g=gkey(),old=best?.t,rec_=!demo&&(!best||T<best.t);
  if(demo){toMenu();return}
  if(rec_)store.set(g,{t:T,sp:splits,car:cfg.car,s:rec});
  const gd=medals(),md=T<=gd[0]?3:T<=gd[1]?2:T<=gd[2]?1:0;
  setTimeout(()=>{if(state!='race')return;const tr=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
    dialog(rec_?'Nueva mejor marca':'Etapa terminada',`<div class="t">${fmt(T)}</div><span class="medal m${md}">${['Sin medalla','Bronce','Plata','Oro'][md]}</span><table>${splits.map((s,i)=>tr('Parcial '+(i+1),fmt(s))).join('')}${old?tr('Mejor anterior',fmt(old)):''}${tr('Para '+(md>=3?'el oro bastaba':'subir de medalla'),fmt(gd[md>=3?0:2-md]))}${tr('Velocidad máxima',Math.round(maxV*3.6)+' km/h')}${tr('Puntos de derrape',Math.round(driftTot+drift))}${tr('Golpes',hitsN)}</table>`,[['Repetir',()=>startRace()],['Garaje',toMenu,1]])},1600)}
const medals=()=>{const k=mood().rain?1.09:1;return GOLD[cfg.stage].map(v=>v*k)};
function dialog(t,b,a){$('dT').textContent=t;$('dB').innerHTML=b;$('dA').replaceChildren(...a.map(([n,f,s])=>{const e=document.createElement('button');e.textContent=n;if(s)e.className='sec';e.onclick=()=>{$('dlg').hidden=true;f()};return e}));$('dlg').hidden=false;$('dA').firstChild?.focus()}
function pause(){if(state!='race'||sub=='done'||!$('dlg').hidden)return;const s=sub;sub='pause';snd.hush();dialog('Pausa','<p>El reloj está detenido.</p>',[['Seguir',()=>{sub=s;last=performance.now()}],['Reiniciar',()=>startRace(demo),1],['Control: '+CTL[cfg.ctl],()=>{const k=Object.keys(CTL);setCtl(k[(k.indexOf(cfg.ctl)+1)%3]);sub=s;pause()},1],['Foto',()=>photo(s),1],['Garaje',toMenu,1]])}
function photo(s){sub='pause';photoBack=s||'run';orbit={a:Math.atan2(cam.position.x-rP.x,cam.position.z-rP.z),e:.25,d:6};setState('photo')}
let photoBack='run';
function unphoto(){setState('race');sub=photoBack;last=performance.now();cut=true}

const NAMES=['','horquilla','cerrada dos','media tres','media cuatro','rápida cinco','a fondo seis'];
function noteText(n){if(n.type=='c')return[(n.sg>0?'Izquierda ':'Derecha ')+n.g,n.g==1?'Horquilla':n.long?'Se alarga':'']; return n.type=='salto'?['Salto','Mantén recto']:n.type=='vado'?['Vado','Levanta el pie']:['Hielo','Sin volantazos']}
function raceLogic(dt){
  const T=world.track,ni=T.nearest(phys.p.x,phys.p.z,idx,24);let d=ni-idx;if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;prog+=d;idx=ni;
  raceT+=dt;maxV=Math.max(maxV,phys.speed);$('time').textContent=fmt(raceT);
  const sp=[T.n/4,T.n/2,T.n*3/4];if(nextSp<3&&prog>=sp[nextSp]){splits.push(raceT);const b=best?.sp?.[nextSp],e=$('split');if(b){const x=raceT-b;e.textContent=(x<0?'−':'+')+Math.abs(x).toFixed(2);e.className=x<0?'up':'dn'}else e.textContent='Parcial '+(nextSp+1)+': '+fmt(raceT);snd.beep(990,.12);nextSp++}
  if(prog>=T.n){finish();return}
  // notas
  const N=world.pace,ahead=clamp(phys.speed*3.1,34,120);while(noteI<N.length&&N[noteI].d-prog<ahead){const n=N[noteI],[a,b]=noteText(n);showNote(n,a,b);const nx=N[noteI+1];snd.say(a.toLowerCase()+(n.g==1?', horquilla':n.long?', se alarga':'')+(nx&&nx.d-n.d<45?', y':''));noteI++}
  if(noteI>0){const n=N[noteI-1],m=n.d-prog;$('nsub').textContent=m>4?Math.round(m/5)*5+' m':n.sub||'';if(m<-22)$('note').className=''}
  // fantasma
  if((recT+=dt)>=1/15){recT-=1/15;const p=phys.p,k=phys.q;rec.push(+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),+k.x.toFixed(3),+k.y.toFixed(3),+k.z.toFixed(3),+k.w.toFixed(3))}
  const lat=Math.abs(world.latAt(phys.p.x,phys.p.z));off=lat>16||phys.speed<1.2&&raceT>4?off+dt:0;
  if(phys.flip>2||phys.depth>1.15||lat>39&&off>5||phys.bad||(demo&&off>4)){if(phys.bad){phys=new CarPhysics(spec(),world,env());phys.place(idx)}toRoad();raceT+=demo?0:2}
  const tp=$('tip');hintT-=dt;camTip-=dt;if(camTip>0){tp.textContent='Cámara: '+CAMS[camMode];tp.className='on'}else if(hintT>0&&raceT<7){tp.textContent=cfg.ctl=='volante'?'Gira el volante con un dedo y pisa Gas':cfg.ctl=='botones'?'Flechas para girar, Gas para acelerar':'W o ↑ acelera, A y D giran, S frena';tp.className='on'}else if(slow&&raceT%20<5){tp.textContent='Va lento: elige una calidad menor en Ajustes';tp.className='on'}else if(off>2.2&&!demo){tp.textContent=cfg.ctl!='teclado'?'Toca “Volver” para regresar al camino':'Pulsa R para regresar al camino';tp.className='on'}else tp.className='';
  // derrapes
  const sl=Math.abs(phys.slipA);if(sl>.2&&phys.speed>9&&phys.onGround>1&&phys.vf>0){drift+=sl*phys.speed*dt*14*(1+driftT*.25);driftT+=dt;$('drift').textContent='Derrape '+Math.round(drift);$('drift').className=drift>25?'on':''}else if(drift){if((driftT-=dt*3)<0||sl<.08){driftTot+=drift;drift=0;driftT=0;$('drift').className=''}}
}
const ARW={1:'M20 56V26a12 12 0 0 1 24 0v18M34 36l10 10 10-10',2:'M18 56V26h30M38 14l12 12-12 12',3:'M20 56V38L44 18M28 16h18v18',4:'M22 56V40L42 18M27 15h17v17',5:'M26 56V38l12-24M25 20l14-8 6 15',6:'M29 56V34l6-22M22 23l13-12 9 15'};
function showNote(n,a,b){n.sub=b;const e=$('arrow');if(n.type=='c'){e.setAttribute('d',ARW[n.g]);e.setAttribute('transform',n.sg>0?'translate(64 0) scale(-1 1)':'')}else{e.setAttribute('transform','');e.setAttribute('d',n.type=='salto'?'M8 50h16l14-20M46 26l10 24M30 14h20M42 6l9 8-9 8':'M6 22q8-10 17 0t17 0 17 0M6 42q8-10 17 0t17 0 17 0')}$('nmain').textContent=a;$('note').className='on'+(n.type!='c'||n.g<=2?' hot':'')}

/* ---------- entrada ---------- */
let steerK=0,wheelA=0,wheelOn=false,hintT=0;
const WMAX=1.9,CTL={volante:'volante',botones:'botones',teclado:'teclado'},CAMS=['Persecución','Lejana','Cofre','Helicóptero','Televisión'];
function setCtl(c){cfg.ctl=c;save();root.classList.toggle('touch',c!='teclado');root.classList.toggle('wheel',c=='volante');wheelA=0;if(world)refresh()}
{const w=$('wheel');let a0=0;const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);wheelOn=e.pointerId;a0=ang(e)});
  w.addEventListener('pointermove',e=>{if(wheelOn!==e.pointerId)return;const a=ang(e);let d=a-a0;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;a0=a;wheelA=clamp(wheelA+d,-WMAX,WMAX)});
  for(const t of['pointerup','pointercancel','lostpointercapture'])w.addEventListener(t,e=>{if(wheelOn===e.pointerId)wheelOn=false});w.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointerdown',e=>{if(e.pointerType=='touch'&&cfg.ctl=='teclado')setCtl('volante')},true);
function input(dt){if(wheelOn===false)wheelA*=Math.exp(-dt*9);if(cfg.ctl=='volante')$('wheel').style.transform=`rotate(${wheelA}rad)`;const k=(...a)=>a.some(x=>keys[x]);let s=(k('KeyA','ArrowLeft')||touch.l?1:0)-(k('KeyD','ArrowRight')||touch.r?1:0),t=k('KeyW','ArrowUp')||touch.t?1:0,b=k('KeyS','ArrowDown')||touch.b?1:0,h=k('Space')||touch.h?1:0;
  steerK+=clamp(s-steerK,-dt*(s?4.2:7),dt*(s?4.2:7));let st=steerK;
  try{const g=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected);if(g){const real=g.mapping!='standard'&&/wheel|volante|racing|G2\d|G9\d\d|T\d{3}|driving/i.test(g.id);if(real){const pd=i=>{const v=g.axes[i];if(v===undefined||v===0&&!touch['p'+i])return 0;touch['p'+i]=true;return clamp((1-v)/2,0,1)};t=Math.max(t,pd(2));b=Math.max(b,pd(5))}const x=g.axes[0]||0;if(Math.abs(x)>.1)st=-Math.sign(x)*Math.pow((Math.abs(x)-.1)/.9,1.4);t=Math.max(t,g.buttons[7]?.value||0);b=Math.max(b,g.buttons[6]?.value||0);h=Math.max(h,g.buttons[0]?.pressed?1:0);const e=(i,f)=>{const v=g.buttons[i]?.pressed;if(v&&!touch['g'+i])f();touch['g'+i]=v};e(3,nextCam);e(1,()=>state=='race'&&sub=='run'&&toRoad());e(9,pause)}}catch(x){}
  if(cfg.ctl=='volante'&&Math.abs(wheelA)>.01)st=-Math.sign(wheelA)*Math.pow(Math.abs(wheelA)/WMAX,1.15);
  if(demo&&sub=='run'&&(t||b||h||Math.abs(st)>.3)){startRace();return{steer:0,thr:0,brk:0,hb:0}}
  if(cfg.auto&&!b&&!h&&!demo&&sub!='count')t=1;
  return{steer:st,thr:t,brk:b,hb:h}}
const nextCam=()=>{camMode=(camMode+1)%5;cut=true;camSnap();tv=null;camTip=1.6};let camTip=0;
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName)&&e.target.type!='range')return;if(e.repeat&&!/Arrow|Space/.test(e.code))return;keys[e.code]=true;
  if(state=='race'){if(/Arrow|Space/.test(e.code)&&$('dlg').hidden)e.preventDefault();if($('dlg').hidden){if(e.code=='KeyC')nextCam();if(e.code=='KeyR'&&sub=='run'&&!demo)toRoad();if(e.code=='KeyF'&&sub=='run')photo('run');if(e.code=='Escape'||e.code=='KeyP')pause()}}
  else if(state=='photo'&&(e.code=='Escape'||e.code=='KeyF'))unphoto();else if(state=='menu'&&e.code=='Enter'&&e.target.tagName!='BUTTON')startRace()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in touch)touch[k]=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();snd.ctx?.suspend()}else snd.ctx?.resume()});
{let d=null;const c=$('c');c.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!d||state!='photo'&&state!='menu')return;orbit.a-=(e.clientX-d[0])*.006;orbit.e=clamp(orbit.e+(e.clientY-d[1])*.005,.03,1.3);orbit.hold=4;d=[e.clientX,e.clientY]});c.addEventListener('pointerup',()=>d=null);c.addEventListener('pointercancel',()=>d=null);c.addEventListener('wheel',e=>{orbit.d=clamp(orbit.d*(1+Math.sign(e.deltaY)*.1),3.6,state=='photo'?45:9);e.preventDefault()},{passive:false})}

/* ---------- cámaras ---------- */
function lensUpdate(dt){
  const p=rP,qn=rQ,W=world,fw=V3(0,0,1).applyQuaternion(qn),up=V3(0,1,0).applyQuaternion(qn);let fov=60;cam.up.set(0,1,0);cam.clearViewOffset();
  if(state=='menu'||state=='load'||state=='photo'){
    if(state=='menu'){if(orbit.hold>0)orbit.hold-=dt;else if(!calm)orbit.a+=dt*.13;orbit.d=Math.min(orbit.d,9);fov=38;const w=innerWidth,h=innerHeight;if(w>760){const pw=Math.min(400,w*.46);cam.setViewOffset(w,h,-pw/2,0,w,h)}else cam.setViewOffset(w,h,0,h*.27,w,h);if(w<=760)fov=76}
    const e=state=='menu'?clamp(orbit.e,.06,.7):orbit.e,c=V3(p.x+Math.sin(orbit.a)*Math.cos(e)*orbit.d,p.y+.05+Math.sin(e)*orbit.d,p.z+Math.cos(orbit.a)*Math.cos(e)*orbit.d);c.y=Math.max(c.y,W.ground(c.x,c.z)+.35);cam.position.copy(c);cam.lookAt(p.x,p.y+.1,p.z)}
  else if(camMode==4){ // cámara de televisión junto al camino
    if(!tv||tv.distanceTo(p)>78||tv.t+9<time&&tv.distanceTo(p)>30){const T=W.track,i=T.w(idx+38+Math.random()*16|0),s=(Math.random()<.5?-1:1)*(9+Math.random()*5),x=T.x[i]+T.tz[i]*s,z=T.z[i]-T.tx[i]*s;tv=V3(x,Math.max(W.ground(x,z),0)+1.4+Math.random()*3.2,z);tv.t=time;cut=true}
    cam.position.copy(tv);cam.lookAt(p.x,p.y+.3,p.z);fov=clamp(900/Math.max(tv.distanceTo(p),6)+8,16,62)}
  else if(camMode==2){const o=V3(0,.62+(spec().lift||0),.62).applyQuaternion(qn);cam.position.copy(p).add(o);cam.up.copy(up);const l=p.clone().add(o).addScaledVector(fw,10).addScaledVector(up,-.5);cam.lookAt(l);fov=74}
  else if(camMode==3){camP.lerp(V3(p.x-fw.x*20,p.y+26,p.z-fw.z*20),1-Math.exp(-dt*2.2));cam.position.copy(camP);cam.lookAt(p.x+phys.v.x*.35,p.y,p.z+phys.v.z*.35);fov=52}
  else{const v=V3(phys.v.x,0,phys.v.z),sp=v.length(),f=V3(fw.x,0,fw.z).normalize();if(sp>4&&phys.vf>0)f.lerp(v.divideScalar(sp),.3*smooth(4,12,sp)).normalize();{const a=Math.atan2(camD.x,camD.z);let d=Math.atan2(f.x,f.z)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const n=a+d*(1-Math.exp(-dt*7.5));camD.set(Math.sin(n),0,Math.cos(n))}
    const nr=cam.aspect<1?1.3:1,far=(camMode==1?8.8:6.1)*nr,h=(camMode==1?3.1:2.15)+(spec().lift||0)*2,t=V3(p.x-camD.x*far,p.y+h,p.z-camD.z*far);camP.x=t.x;camP.z=t.z;camP.y+=(t.y-camP.y)*(1-Math.exp(-dt*11));camP.y=clamp(camP.y,t.y-.9,t.y+.9);camP.y=Math.max(camP.y,W.ground(camP.x,camP.z)+.7);
    cam.position.copy(camP);cam.lookAt(p.x+camD.x*2,p.y+.75,p.z+camD.z*2);fov=60+smooth(8,50,sp)*20}
  if(state=='race'&&!calm){shake*=Math.exp(-dt*5);const a=(shake*.05+(camMode<3?Math.min(phys.speed,45)*.00006:0));cam.rotateX((W.noise(time*17,3)*a));cam.rotateZ(W.noise(5,time*15)*a)}
  if(cam.aspect<1&&state!='menu')fov=Math.min(fov*1.22,96);cam.fov+=((fov-cam.fov)*(cut?1:1-Math.exp(-dt*5)));cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
function pose(a){rP.lerpVectors(prevP,phys.p,a);rQ.slerpQuaternions(prevQ,phys.q,a);const s=spec(),o=V3(0,-phys.cg,0).applyQuaternion(rQ);car.pose(V3().copy(rP).add(o),rQ);
  car.wheels.forEach((w,i)=>{const h=phys.wh[i];w.p.position.y=h.l.y+phys.cg-h.len;w.p.rotation.y=h.front?phys.steer:0;w.sp.rotation.x=h.spin})}

/* ---------- efectos ---------- */
const dustC=C3(),wc=C3(.8,.88,.92),mc=C3();
function effects(dt){
  const v=phys.v,sp=phys.speed,W=world,st=W.st,wet=U.uWet.value,R=Math.random;dustC.copy(hex(st.dust));mc.copy(hex(st.mud)).multiplyScalar(.6);
  phys.wh.forEach((w,i)=>{const p=w.pt;if(!w.on){skids.last[i]=null;return}
    const lx=phys.t.lf.x,lz=phys.t.lf.z;if(w.surf<2&&w.depth<=0)skids.add(i,p,w.n,lx,lz,clamp(.16+w.slip*.6,0,.65)*smooth(1,5,sp));else skids.last[i]=null;
    if(w.depth>0){if(sp>2){const n=Math.min(4,1+sp/7|0);for(let k=0;k<n;k++){const sd=(i%2?-1:1);parts.emit(p.x+(R()-.5)*.4,.05,p.z+(R()-.5)*.4,v.x*.5+lx*sd*(1+R()*sp*.22)+(R()-.5)*2,1.2+R()*sp*.2,v.z*.5+lz*sd*(1+R()*sp*.22)+(R()-.5)*2,.03+R()*.12,.35+R()*.6,.45+R()*.45,wc,.28,1,9,.6)}}return}
    const rate=(w.surf==2?.25:1)*(sp*.028+w.slip*Math.min(sp+4,16)*.075)*(wet?.32:1)*(st.canyon?1.3:1);
    if(sp>1.5||w.slip>.4&&phys.thr>.3)if(R()<rate*dt*60*(q.parts/600)*.62)parts.emit(p.x+(R()-.5)*.3,p.y+.18,p.z+(R()-.5)*.3,v.x*.24+(R()-.5)*1.6,.5+R()*1.1,v.z*.24+(R()-.5)*1.6,.32+R()*.3,1.5+R()*1.5+sp*.035,wet?.7:1.5+R()*1.5,dustC,(wet?.16:.2)+w.slip*.14,0,-.12,1.5);
    if(w.slip>.35&&sp>3&&R()<.5*dt*60)parts.emit(p.x,p.y+.1,p.z,v.x*.5-phys.t.fw.x*(2+R()*4)+(R()-.5)*3,1.6+R()*3,v.z*.5-phys.t.fw.z*(2+R()*4)+(R()-.5)*3,.018+R()*.035,0,.9,mc,1,2,10,.2);
    dirt=Math.min(1,dirt+dt*sp*(wet?.0011:.00045)*(w.surf==1?2:1)*(st.snow?.5:1))});
  if(phys.depth>.05&&sp>1)dirt=Math.max(0,dirt-dt*.5); // el vado lava el coche
  if(phys.shifted&&phys.thr>.7&&R()<.6){const e=car.exPos.clone();e.y-=phys.cg;e.applyQuaternion(rQ).add(rP);for(let i=0;i<3;i++)parts.emit(e.x,e.y,e.z,v.x*.9-phys.t.fw.x*2,.2,v.z*.9-phys.t.fw.z*2,.07+R()*.06,.5,.12,C3(9,3.2,.6),.8,1,0,0)}
  for(const[k,f]of phys.hits){if(f>.12){snd.hit(f);shake=Math.max(shake,f*(k=='aterriza'?.7:1));if(k!='aterriza'&&k!='golpe'){hitsN++;drift=0;if(navigator.vibrate&&mobile)navigator.vibrate(60)}for(let i=0;i<8*f;i++)parts.emit(phys.p.x+(R()-.5)*2,phys.p.y,phys.p.z+(R()-.5)*2,v.x*.3+(R()-.5)*4,1+R()*2,v.z*.3+(R()-.5)*4,.4,1.8,1.3,dustC,.3,0,0,1.5)}}phys.hits.length=0;
}
function tickPhysics(dt){acc=Math.min(acc+dt,.1);while(acc>=DT){prevP.copy(phys.p);prevQ.copy(phys.q);phys.step(demo?autopilot(phys,world,idx,.92):inp);acc-=DT}pose(acc/DT)}
let inp={steer:0,thr:0,brk:0,hb:0};

/* ---------- cuadro ---------- */
function frame(now){
  let raw=(now-last)/1000;last=now;if(raw<=0||state=='load')return;const dt=Math.min(raw,.1);time+=calm&&state=='menu'?dt*.3:dt;U.uTime.value=time;
  inp=input(dt);const M=mood();
  if(state=='race'&&sub!='pause'){
    if(sub=='count'){const a=Math.ceil(cd);cd-=dt;const b=Math.ceil(cd);if(b!=a&&b>0&&b<4)snd.beep(660);if(cd<=0){sub='run';phys.locked=false;snd.beep(1320,.4)}$('big').textContent=cd>3?'':cd>0?b:'¡Ya!';phys.locked=cd>0;const keep=inp;inp={steer:keep.steer,thr:cd>0?keep.thr:keep.thr,brk:cd>0?1:keep.brk,hb:cd>0?1:keep.hb};if(cd>0){const d=demo;demo=false;tickPhysics(dt);demo=d}else tickPhysics(dt)}
    else{if(sub=='done')inp={steer:0,thr:0,brk:.8,hb:0};const d=demo;if(sub=='done')demo=false;tickPhysics(dt);demo=d;if($('big').textContent&&raceT>.8)$('big').textContent='';if(sub=='run')raceLogic(dt)}
    if(state=='race')effects(dt);
    if(ghost){const f=raceT*15,i=Math.floor(f)*7,s=best.s;if(s[i+13]!==undefined&&sub!='done'){const t=f%1,c=CARS[best.car],a=V3(s[i],s[i+1],s[i+2]).lerp(V3(s[i+7],s[i+8],s[i+9]),t),k=new THREE.Quaternion(s[i+3],s[i+4],s[i+5],s[i+6]).normalize().slerp(new THREE.Quaternion(s[i+10],s[i+11],s[i+12],s[i+13]).normalize(),t);a.add(V3(0,-.42-(c.lift||0)*.7,0).applyQuaternion(k));ghost.pose(a,k);ghost.group.visible=a.distanceTo(car.group.position)>4.5}else ghost.group.visible=false}
    parts.update(dt,world);
  }else if(state=='menu')parts.update(dt,world);
  snd.update(phys,env(),state=='race'&&sub!='pause');
  lensUpdate(dt);hud();
  car.u.uDirt.value=state=='menu'?0:dirt;const hl=M.night?1:M.rain||cfg.mood=='amanecer'?.75:.12;car.lights(hl,phys.brk>.05||phys.hb>.1?1:0,M.night&&state!='menu'||M.night);
  const fw=V3(0,0,1).applyQuaternion(rQ),hp=V3(0,.35+(spec().lift||0),1.85).applyQuaternion(rQ).add(rP);spot.position.copy(hp).addScaledVector(fw,.1);spot.target.position.copy(hp).addScaledVector(fw,20).add(V3(0,-.85,0));spot.intensity=M.night?620:M.rain?60:0;
  U.uCar.value.copy(rP);world.wMat.uniforms.uCarV.value=clamp(phys.speed/6,0,1);wx.m.uniforms.uCarV.value.copy(state=='race'?phys.v:V3());
  world.update(cam);
  // sombra centrada delante de la cámara y ajustada a téxeles
  {const f=V3();cam.getWorldDirection(f);const near=state=='menu'||state=='photo',c=V3().copy(near?rP:cam.position).addScaledVector(V3(f.x,0,f.z).normalize(),near?0:SHADOW_W*.4);c.y=rP.y;const s=U.uSunDir.value,t=SHADOW_W/q.sh,x=V3().crossVectors(V3(0,1,0),s).normalize(),y=V3().crossVectors(s,x);const a=c.dot(x),b=c.dot(y);c.addScaledVector(x,Math.round(a/t)*t-a).addScaledVector(y,Math.round(b/t)*t-b);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(s,SHADOW_D*.55);sun.updateMatrixWorld();sun.target.updateMatrixWorld()}
  r.info.reset();fc++;r.shadowMap.needsUpdate=tier<2||fc%2==0||cut;
  world.waterMesh.visible=true;const wd=world.waterNear(cam);if(wd<340){if(tier<1||fc%2||cut||!world.wMat.uniforms.tR.value)planar.render(scene,cam,[world.waterMesh,world.grassMesh,parts.mesh,wx.mesh,skids.mesh]);world.wMat.uniforms.tR.value=planar.rt.texture;world.wMat.uniforms.uRM.value.copy(planar.m)}else world.waterMesh.visible=false;
  post.render(scene,cam,sun,{t:time,head:M.night?.075:M.rain?.03:0,hp,hd:V3().copy(fw).add(V3(0,-.06,0)).normalize(),mb:cfg.mb&&q.mb&&!cut&&state=='race'?clamp(.55*(1/60)/dt,.12,1.1):0,cut,speed:state=='race'?smooth(18,52,phys.speed):0,wet:U.uWet.value&&state=='race'&&camMode<3?1:0,fade:1});
  cut=false;perf(raw);
}
/* FPS y resolución dinámica */
let slow=false;function setTier(t){tier=t;const g=world.grassMesh?.geometry;if(g){g.userData.n??=g.instanceCount;g.instanceCount=Math.round(g.userData.n*[1,.6,.35][t])}}
let fT=0,fN=0,lowT=0;
function perf(raw){fT+=raw;fN++;if(fT<.5)return;const f=fN/fT;fT=fN=0;$('fps').textContent=Math.round(f)+' FPS'+(scale<1?' · '+Math.round(scale*100)+' %':'');
  if(!cfg.dyn||document.hidden)return;if(f<54){stab=0;if(++lowT>=2){lowT=0;const mn=Math.min(1,Math.max(.72,.9/Math.min(devicePixelRatio||1,q.dpr)));
    if(tier<1)setTier(1);else if(scale>.86){ceil=scale;scale=Math.max(mn,.85);resize()}else if(tier<2)setTier(2);else if(scale>mn){ceil=scale;scale=mn;resize()}else if(f<30&&cfg.q!='baja')slow=true}}else{lowT=0;if(++stab>16&&scale<Math.min(1,ceil*.97)){scale=Math.min(1,scale*1.1);stab=0;resize()}else if(stab>90){ceil=1.05;stab=0}}}

/* ---------- HUD ---------- */
let mapBg=null,mapF=null,hudT=0;
function drawMap(){const T=world.track,c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');let a=1e9,b=-1e9,d=1e9,e=-1e9;for(let i=0;i<T.n;i++){a=Math.min(a,T.x[i]);b=Math.max(b,T.x[i]);d=Math.min(d,T.z[i]);e=Math.max(e,T.z[i])}const s=268/Math.max(b-a,e-d);mapF=(x,z)=>[150+(x-(a+b)/2)*s,150+(z-(d+e)/2)*s];
  g.lineJoin='round';for(const[w,col]of[[15,'#14161a'],[7,'#fff']]){g.beginPath();for(let i=0;i<=T.n;i+=4)g.lineTo(...mapF(T.x[T.w(i)],T.z[T.w(i)]));g.closePath();g.lineWidth=w;g.strokeStyle=col;g.stroke()}const p=mapF(T.x[world.startIdx],T.z[world.startIdx]);g.fillStyle='#d9261c';g.fillRect(p[0]-7,p[1]-7,14,14);mapBg=c}
function hud(){if(state!='race')return;$('kmh').textContent=Math.round(Math.abs(phys.vf||0)*3.6);$('gear').textContent=phys.rev?'R':phys.gear;const p=phys.rpm/8000;$('rpm').style.width=Math.min(100,p*100)+'%';$('rpm').className=p>.9?'red':'';
  if(time-hudT<.05)return;hudT=time;const g=$('map').getContext('2d');g.clearRect(0,0,300,300);g.drawImage(mapBg,0,0);const dot=(v,c)=>{const q=mapF(v.x,v.z);g.beginPath();g.arc(q[0],q[1],11,0,7);g.fillStyle=c;g.fill();g.lineWidth=4;g.strokeStyle='#14161a';g.stroke()};if(ghost?.group.visible)dot(ghost.group.position,'#c9d2da');dot(phys.p,'#ffd21f')}

/* ---------- menú ---------- */
function ui(){
  const T=['car','stage','opt'];T.forEach(t=>$('t-'+t).onclick=()=>T.forEach(u=>{$('t-'+u).setAttribute('aria-selected',u==t);$('p-'+u).hidden=u!=t}));
  const opts=(id,l,key,val,fn)=>{$(id).replaceChildren(...l.map((x,i)=>{const b=document.createElement('button');b.append(...[].concat(x));const v=val(i);b.dataset.v=v;b.onclick=()=>{if(cfg[key]===v)return;cfg[key]=v;save();fn&&fn();refresh()};return b}));$(id).dataset.key=key};
  const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e},paint=()=>car.look(look());
  for(const c of['c1','c2']){opts(c,PAINTS.map(()=>''),c,i=>i,paint);[...$(c).children].forEach((b,i)=>{b.style.background=PAINTS[i][1];b.setAttribute('aria-label',PAINTS[i][0]);b.title=PAINTS[i][0]})}
  opts('liv',LIVERIES,'liv',i=>i,paint);opts('fin',FINISH.map(f=>f[0]),'fin',i=>i,paint);
  opts('stage',STAGES.map(s=>[el('b',s.name),el('span',s.desc)]),'stage',i=>STAGES[i].id,()=>loadStage().then(toMenu));
  const mk=Object.keys(MOODS);opts('mood',mk.map(k=>MOODS[k].name),'mood',i=>mk[i],()=>{setMood();placeCar()});
  const qk=Object.keys(QUAL);opts('qual',qk.map(k=>QUAL[k].name),'q',i=>qk[i],()=>{setQ();loadStage().then(toMenu)});
  const mv=d=>{cfg.car=(cfg.car+d+CARS.length)%CARS.length;save();newCar();refresh()};$('carPrev').onclick=()=>mv(-1);$('carNext').onclick=()=>mv(1);
  $('num').value=cfg.num;$('num').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'');cfg.num=e.target.value;save();paint()};
  $('rnd').onclick=()=>{const R=n=>Math.random()*n|0;cfg.c1=R(12);do cfg.c2=R(12);while(cfg.c2==cfg.c1);cfg.liv=R(6);cfg.fin=R(4);cfg.num=''+(1+R(99));$('num').value=cfg.num;save();paint();refresh()};
  $('vol').value=snd.vol;$('vol').oninput=e=>snd.setVol(+e.target.value);$('voz').checked=snd.voice;$('voz').onchange=e=>{snd.voice=e.target.checked;store.set('voz',snd.voice)};
  for(const[i,k]of[['mbl','mb'],['dyn','dyn'],['gho','ghost'],['aut','auto']]){$(i).checked=cfg[k];$(i).onchange=e=>{cfg[k]=e.target.checked;save();if(k=='dyn'&&!cfg.dyn){scale=ceil=1;resize()}}}
  opts('ctl',['Volante','Botones','Teclado o mando'],'ctl',i=>['volante','botones','teclado'][i],()=>setCtl(cfg.ctl));$('take').onclick=()=>startRace();$('go').onclick=()=>startRace();$('demo').onclick=()=>{camMode=0;startRace(true)};$('bCam').onclick=nextCam;$('bRes').onclick=()=>sub=='run'&&!demo&&toRoad();$('bPause').onclick=pause;$('phX').onclick=unphoto;
  document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k,s=v=>e=>{e.preventDefault();touch[k]=v;b.classList.toggle('on',v)};b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);s(true)(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,s(false));b.addEventListener('contextmenu',e=>e.preventDefault())});
}
function refresh(){for(const i of['c1','c2','liv','fin','stage','mood','qual','ctl'])for(const b of $(i).children)b.setAttribute('aria-pressed',b.dataset.v==String(cfg[$(i).dataset.key]));
  const s=spec();$('carName').textContent=s.name;$('carDesc').textContent=s.desc+' Tracción '+(s.drive=='4x4'?'4x4.':'trasera.');$('stats').replaceChildren(...['Potencia','Agarre','Agilidad'].map((n,i)=>{const d=document.createElement('div'),v=document.createElement('i');d.append(n,v);v.style.setProperty('--v',s.stat[i]*10+'%');return d}));
  const b=store.get(gkey(),null),m=medals();$('rec').textContent=`${(world.track.len/1000).toFixed(1)} km. Oro en ${fmt(m[0])}, plata en ${fmt(m[1])}, bronce en ${fmt(m[2])}. ${b?'Tu mejor marca: '+fmt(b.t)+'.':'Aún sin marca propia.'}`;
  $('qhint').textContent={baja:'Para celulares y gráficas integradas: sin oclusión ambiental ni motion blur, pero con bordes suavizados.',media:'Todos los efectos con menos muestras.',alta:'Recomendada para gráficas dedicadas.',ultra:'Sombras de 4096, reflejos y volumétrica al máximo.'}[cfg.q]}

window.grava={get world(){return world},get phys(){return phys},get car(){return car},get post(){return post},get r(){return r},get cam(){return cam},cfg,startRace,toMenu,frame,CARS,
  set(o){Object.assign(cfg,o)},reload:()=>loadStage().then(toMenu),setMood,newCar,setQ,get state(){return[state,sub,raceT,prog,idx]},set camMode(v){camMode=v},get wheel(){return wheelA},get inp(){return inp},get demo(){return demo},get tier(){return[tier,scale]},set dirt(v){dirt=v},orbit,
  sim(ci,skill,rain){const p=new CarPhysics(CARS[ci],world,{rain}),T=world.track;let i=T.w(world.startIdx-6),pr=-6,t=0,re=0,mx=0,off=0,air=0,hits={};p.locked=false;p.place(i);const tr=[];
    while(pr<T.n&&t<400){p.step(autopilot(p,world,i,skill));t+=DT;const n=T.nearest(p.p.x,p.p.z,i,12);let d=n-i;if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;pr+=d;i=n;mx=Math.max(mx,p.speed);air=Math.max(air,p.air);const la=Math.abs(world.latAt(p.p.x,p.p.z));off=la>14||p.speed<1&&t>3?off+DT:0;for(const h of p.hits)hits[h[0]]=(hits[h[0]]||0)+1;p.hits.length=0;if(p.bad||p.flip>1||off>3){re++;tr.push([Math.round(pr),+la.toFixed(1),p.bad?'nan':p.flip>1?'vuelco':'fuera']);p.bad=false;p.place(i);off=0;t+=2}}
    return{t:+t.toFixed(1),pr,re,mx:+(mx*3.6).toFixed(0),air:+air.toFixed(2),hits,tr}}};
boot();
}
