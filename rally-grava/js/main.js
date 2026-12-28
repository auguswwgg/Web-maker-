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
const GOLD={bosque:[143,158,182],desierto:[138,152,174],nieve:[182,200,228],rampas:[0,0,0],diablo:[0,0,0],estadio:[0,0,0],parque:[0,0,0]};
const JGOLD=[14000,8000,4000],JTIME=150,DIF=[['Fácil',.74],['Normal',.85],['Difícil',.96]],MODE={rally:'Rally original',carrera:'Carrera',power:'Power ups',arena:'Destrucción',bomba:'Pasar la bomba',terror:'Terror',crono:'Contrarreloj',saltos:'Saltos 4x4'};
const PILOT=['Beto','Nayeli','Iker','Ximena','Rulo'];
const mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let img=null,pic=null,tab='car',lookA=0,lookE=0,lookOn=false,scrT=0;const pV=V3(),inCab=()=>state=='menu'?tab=='cab':state=='race'&&camMode==5&&!onFoot(),road=()=>state=='race'&&camMode==6&&!onFoot(),onFoot=()=>!!tz&&tz.on&&(tz.ph=='foot'||tz.resume);const LUGAR=['Puertas','Cofre','Techo','En los tres','Todo el coche'];
let ap=false,specK=-1,specV=null;
const cfg=Object.assign({dec:1,lz:0,eng:0,rin:0,vln:0,ped:0,acc:[],cit:0,cin:['per','dad'],cis:1,cam0:0,camT:5,imp:0,ims:.5,car:0,c1:2,c2:1,liv:2,fin:0,num:'7',stage:'bosque',mode:'rally',dif:1,slo:!calm,mood:'tarde',q:mobile?'baja':'alta',ctl:mobile?'volante':'teclado',auto:false,mb:!calm,dyn:true,ghost:true,arena:'coliseo',vari:'olas',afi:mobile,aG:'',aF:'',aA:'',boom:0},store.get('cfg',{}));
if(!QUAL[cfg.q])cfg.q='alta';if(!MOODS[cfg.mood])cfg.mood='tarde';if(!STAGES.some(s=>s.id==cfg.stage))cfg.stage='bosque';if(!CARS[cfg.car])cfg.car=0;for(const[k,l]of[['cit',TAPIZ],['cis',SEATS],['imp',LUGAR],['dec',DECALS],['lz',LUCES],['eng',ENGINES],['rin',RIMS],['vln',WHEELS],['ped',PEDALS]])if(!l[cfg[k]])cfg[k]=0;if(!Array.isArray(cfg.acc))cfg.acc=[];if(!Array.isArray(cfg.cin))cfg.cin=[];if(!MODE[cfg.mode])cfg.mode='carrera';if(!DIF[cfg.dif])cfg.dif=1;if(!['volante','botones','teclado'].includes(cfg.ctl))cfg.ctl='teclado';
// una sola vez: el rally original vuelve a ser el modo de entrada
if(store.get('cfg',null)&&!cfg.v5){cfg.mode='rally';if(!CLASICAS.includes(cfg.stage))cfg.stage='bosque'}cfg.v5=1;if(!LUGARES[cfg.lugar])cfg.lugar='bosque';if(!ARENAS[cfg.arena])cfg.arena='coliseo';if(!VARIA[cfg.vari])cfg.vari='olas';if(cfg.cic){cfg.cam0=5;delete cfg.cic}if(!(cfg.cam0>=0&&cfg.cam0<7))cfg.cam0=0;if(cfg.camT!=6)cfg.camT=5;
if(cfg.dec>6&&!wallet.lvl('d'+cfg.dec))cfg.dec=0;
const isAr=()=>cfg.mode=='arena'||cfg.mode=='bomba',save=()=>store.set('cfg',cfg);
const terr=()=>cfg.mode=='terror'&&!demo;let tz=null,fuel=1,nitro=0;

let r,scene,cam,sun,hemi,spot,sky,post,planar,parts,wx,skids,world,car,ghost,phys,snd=new Sound(),q;
let state='load',sub='',time=0,acc=0,last=0,camMode=0,cut=true,idx=0,prog=0,lapStart=0,raceT=0,splits=[],nextSp=0,noteI=0,rec=[],best=null,recT=0,off=0,drift=0,driftT=0,driftTot=0,maxV=0,hitsN=0,shake=0,dirt=0,cd=0,scale=1,frames=[],stab=0,ceil=1,ground=true,orbit={a:2.5,e:.2,d:6.4},demo=false,tv=null,paceN=0;
let riv=[],total=0,laps=1,notes=[],lead=0,pos=1,air=null,trT=0,trBest=0,score=0,rings=0,ts=1,sloB=0,airK=0,done=[];
let lookC=0;const camP=V3(),camL=V3(),camD=V3(0,0,1),prevP=V3(),prevQ=new THREE.Quaternion(),rP=V3(),rQ=new THREE.Quaternion(),lens=[0,0,0,0];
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
  Expo.init({get cam(){return cam},r,scene,get car(){return car},get world(){return world},get rP(){return rP},get orbit(){return orbit},look,combat:()=>theCombat(),emit:(...a)=>parts.emit(...a)});ui();root.classList.toggle('touch',cfg.ctl!='teclado');root.classList.toggle('wheel',cfg.ctl=='volante');setQ();addEventListener('resize',()=>resize());
  $('c').addEventListener('webglcontextlost',e=>{e.preventDefault();dialog('Se perdió la gráfica','<p>El navegador liberó la tarjeta gráfica. Recarga la página para seguir.</p>',[['Recargar',()=>location.reload()]])});
  loadStage().then(()=>{if(state=='load')toMenu();last=performance.now();r.setAnimationLoop(frame)}).catch(e=>{console.error(e);$('ltxt').textContent='No se pudo iniciar: '+e.message});
}
function setQ(){q=QUAL[cfg.q];Q.shTaps=q.taps;sun.shadow.mapSize.set(q.sh,q.sh);sun.shadow.map?.dispose();sun.shadow.map=null;post?.free();post=new Post(r,q);planar?.rt?.dispose();planar=new Planar(r,q.refl);if(parts){parts.mesh.removeFromParent();parts.g.dispose();parts.m.dispose()}parts=new Particles(q.parts);scene.add(parts.mesh);scale=ceil=1;tier=0;resize()}
let tier=0,fc=0;
function resize(){const w=innerWidth||1,h=innerHeight||1,d=Math.min(devicePixelRatio||1,q.dpr);r.setPixelRatio(Math.min(devicePixelRatio||1,Math.max(q.dpr,2)));r.setSize(w,h,false);cam.aspect=w/h;const W=Math.max(16,Math.round(w*d*scale)),H=Math.max(16,Math.round(h*d*scale));post.size(W,H);planar.size(W,H);cut=true}
const MOODA={},spec=()=>{const k=cfg.car*10+cfg.eng;if(specK!==k){specK=k;const c=CARS[cfg.car],e=ENGINES[cfg.eng];specV={...c,power:c.power*e.p*(1+.05*wallet.lvl('motor')),grip:c.grip*(1+.03*wallet.lvl('grip')),mass:c.mass+e.m,stat:c.stat.map((v,i)=>clamp(v+e.s[i],1,10)),eng:cfg.eng}}return specV},stage=()=>{const s=STAGES.find(s=>s.id==cfg.stage);return isAr()?ARENAS[cfg.arena].stg:cfg.mode=='terror'?TERRORES[cfg.lugar]||TERRORES.bosque:cfg.mode=='rally'?clasica(s):s},skey=s=>s.id+(s.classic?'.o':''),mood=()=>cfg.mode=='terror'?(state=='race'?LAB(cfg.lugar)?mazeMood(cfg.lugar):roadMood(cfg.lugar):MOODS.noche):isAr()?(MOODA[cfg.mood]||(MOODA[cfg.mood]={...MOODS[cfg.mood],k:MOODS[cfg.mood].k*.3,den:MOODS[cfg.mood].den*.6,vol:MOODS[cfg.mood].vol*.4,el:Math.max(27,MOODS[cfg.mood].el),env:MOODS[cfg.mood].env*1.15})):MOODS[cfg.mood];
async function loadStage(){
  const was=state;setState('load');prog_(.03,'Preparando la etapa');await tick();
  world?.dispose();world=new World(r,stage(),q);await world.build(prog_);scene.add(world.group);tier=0;
  if(cfg.mode=='terror'){prog_(.92,'Algo despierta en el bosque');await tick();theTerror().ready()}
  prog_(.93,'Encendiendo el sol');await tick();setMood();newCar();drawMap();
  prog_(.97,'Compilando shaders');await tick();placeCar();lensUpdate(0);world.update(cam,car.group.position);
  return was;
}
function setMood(){const M=mood(),st=world.st;sky.set(M,st,q.sky);scene.environment=sky.env.texture;scene.environmentIntensity=M.env;sun.color.copy(hex(M.sun));sun.intensity=M.sunI;post.grade(M);if(st.snow&&!M.night)post.fin.uniforms.uExp.value*=.8;
  U.uWet.value=M.rain&&!st.snow&&!st.canyon?1:0;U.uWind.value=M.rain?2.4:1;wx.set(M.rain?(st.snow?1:st.canyon?2:0):M.night?(st.snow?1:4):st.snow?1:3);if(st.snow&&!M.rain)wx.g.instanceCount=st.lone?2600:700;
  skids.m.uniforms.uC.value.copy(hex(st.mud)).multiplyScalar((st.snow?.34:.3)*(M.night?.07:M.rain?.45:1));cut=true}
const env=()=>({rain:!!mood().rain&&!world.st.snow&&!world.st.canyon});
const look=()=>({c1:cfg.c1,c2:cfg.c2,liv:cfg.liv,fin:cfg.fin,num:cfg.num||'0',dec:cfg.dec,lz:cfg.lz,eng:cfg.eng,rin:cfg.rin,vln:cfg.vln,ped:cfg.ped,acc:cfg.acc,cit:cfg.cit,cin:cfg.cin,pic,img:img&&{...img,mode:cfg.imp+1,size:cfg.ims}});
function newCar(){Expo.hide();car?.dispose();car=new CarModel(spec(),look());scene.add(car.group);car.u.uDirtC.value.copy(hex(world.st.mud));dirt=0;placeCar()}
function placeCar(){phys=new CarPhysics(spec(),world,env());idx=world.track.w(world.startIdx-6);phys.locked=true;phys.place(idx);for(let i=0;i<150;i++)phys.step({steer:0,thr:0,brk:1,hb:1});phys.hits=[];syncPrev();pose(1);cut=true}
function syncPrev(){prevP.copy(phys.p);prevQ.copy(phys.q)}

/* ---------- carrera ---------- */
const isBo=()=>cfg.mode=='bomba',race=()=>(cfg.mode=='carrera'||cfg.mode=='power')&&!demo,arena=()=>isAr()&&!demo,duel=()=>Z&&Z.on,jam=()=>cfg.mode=='saltos'&&!demo;
const gkey=()=>'best.'+cfg.stage+(cfg.mode=='rally'?'.o':'')+(env().rain?'.w':'');
let Z=null;function theCombat(){return Z||(Z=new Combat({get world(){return world},get phys(){return phys},get car(){return car},get cam(){return cam},get scene(){return scene},get snd(){return snd},get prog(){return prog},get idx(){return idx},get riv(){return riv},get sub(){return state=='race'?sub:''},cfg,keys,emit:(...a)=>parts.emit(...a),trick,
  shake:v=>{PAD.kick(v*.8);shake=Math.max(shake,calm?v*.2:v)},big:t=>{$('big').textContent=t;$('big').className='mid';setTimeout(()=>{if($('big').textContent==t){$('big').textContent='';$('big').className=''}},1500)},
  respawn:(x,z,a)=>{phys=new CarPhysics(spec(),world,env());phys.placeAt(x,z,a);car.look(look());dirt=0;syncPrev();camSnap()},over:overArena}))}
function overArena(win,S){if(state!='race')return;sub='done';snd.beep(win?1320:220,.5);S.score=Math.round(S.score);const va=isBo()?'bomba':cfg.vari,k='arena.'+va+'.'+cfg.arena,old=store.get(k,0),n=S.score>old;if(n)store.set(k,S.score);if(win)store.set('arenaw.'+va+'.'+cfg.arena,Math.max(cfg.dif+1,store.get('arenaw.'+va+'.'+cfg.arena,0)));
  const tr=(a,b,c)=>`<tr${c?' class="me"':''}><td>${a}</td><td>${b}</td></tr>`,T=isBo()?tr('Tu lugar',win?'1.º':S.place_+'.º de '+(riv.length+1))+tr('Bombas pasadas',S.pass)+tr('Tiempo a salvo',Math.round(S.safe)+' s'):cfg.vari=='todos'?S.all().sort((a,b)=>b.kills-a.kills).map((f,i)=>tr((i+1)+'. '+f.name,f.kills,f.me)).join(''):tr('Oleada',S.wave)+tr('Coches destruidos',S.kills)+tr('Mejor racha','×'+Math.max(1,S.best));
  dialog(isBo()?win?'¡El último en pie!':'Te explotó':win?'¡Dueño de la arena!':cfg.vari=='todos'?'Perdiste':'Tu coche no aguantó',`<div class="t">${S.score}</div><table>${T}${tr('Récord',Math.max(old,S.score))}</table>${coin((S.kills*14+S.score/45+(win?220:0))*[.8,1,1.35][cfg.dif])}`,[['Repetir',()=>startRace()],['Garaje',toMenu,1]])}
function clearRivals(){for(const v of riv)v.m.dispose();riv=[]}
function theTerror(){return tz||(tz=new Terror({get world(){return world},get phys(){return phys},get car(){return car},get cam(){return cam},get scene(){return scene},get snd(){return snd},get prog(){return prog},get idx(){return idx},get rP(){return rP},get rQ(){return rQ},get sub(){return state=='race'?sub:''},get spec(){return spec()},cfg,root,keys,get sky(){return sky.mesh},get wx(){return wx.mesh},
  shake:v=>shake=Math.max(shake,calm?v*.2:v),jump:p=>{const T=world.track;prog=p;idx=T.w(world.startIdx+p);phys.place(idx);for(let i=0;i<60;i++)phys.step({steer:0,thr:0,brk:1,hb:1});phys.hits=[];syncPrev();pose(1);cut=true},
  zero:()=>{phys.v.set(0,0,0);phys.w.set(0,0,0);phys.locked=true},free:()=>{phys.locked=false},
  crank:(d=.6)=>{for(let i=0;i<Math.round(d/.12);i++)setTimeout(()=>{snd.burst(260,.4,.09);snd.burst(1300,.12,.05,'bandpass')},i*120)},
  emit:(...a)=>parts.emit(...a),over:(cp,again,why)=>{sub='done';dialog('Te atrapó',`<p>${cp<0?'Te quedaste en '+LUGARES[cfg.lugar].n+' para siempre.':(why?why+' ':'')+'Recorriste el '+clamp(Math.round(prog/world.track.n*100),0,99)+'% del camino.'}</p>${coin(cp<0?tz.si*30:cp*30)}`,[['Reintentar',()=>{sub='run';phys.locked=false;if(cp<=0)startRace();else again()}],['Garaje',toMenu,1]])},
  win:()=>{const lk=cfg.lugar=='bosque'?'terror':'terror.'+cfg.lugar,f=!store.get(lk,0);store.set(lk,1);tz.stop();sub='done';dialog('Sobreviviste',`<div class="t">${fmt(raceT)}</div><p>${!LAB(cfg.lugar)?'Saliste de '+LUGARES[cfg.lugar].n+'.'+(tz.flips?' Coches fantasma volcados: '+tz.flips+'.':'')+(tz.kills?' Monstruos derribados: '+tz.kills+'.':''):'Encontraste la salida. ¿Seguro que esta es tu casa?'}</p>${coin(f?800:400)}`,[['Otra vez',()=>startRace()],['Garaje',toMenu,1]])}}))}
/* monedas ganadas, como renglón del resultado */
const coin=n=>n>0&&!demo?`<p class="cn">+${wallet.earn(n)} monedas. Tienes ${wallet.s.coins}.</p>`:'';
const boo=()=>dialog('Modo de terror','<p>Primera persona, de noche y con sustos repentinos y sonidos fuertes. Mejor con audífonos.</p><p>'+LUGARES[cfg.lugar].d+' No habrá avisos: guíate por el oído. Si algo se acerca, voltea y alúmbralo.</p>',[['Entrar',()=>{cfg.sof=false;save();startRace()}],['Con sustos suaves',()=>{cfg.sof=true;save();startRace()},1],['Volver',()=>{},1]]);
function toMenu(){Expo.hide();tz?.stop();Z?.stop();clearRivals();if(world.ringMesh)world.ringMesh.visible=false;ts=1;setState('menu');demo=false;if(cfg.mode=='terror')setMood();$('dlg').hidden=true;ghost?.dispose();ghost=null;skids.clear();placeCar();dirt=0;snd.hush();refresh();if(tab=='shop')pickIt(selI)}
function startRace(d=false){Expo.hide();demo=d;if(d&&(cfg.mode=='terror'||isAr())){cfg.mode='rally';loadStage().then(()=>startRace(true));return}tz?.stop();Z?.stop();$('big').className='';fuel=1;nitro=0;camMode=d?0:cfg.cam0;lookA=lookE=0;root.classList.toggle('demo',d);wheelA=0;for(const k in touch)touch[k]=false;snd.start();ghost?.dispose();ghost=null;best=store.get(gkey(),null);placeCar();skids.clear();dirt=0;raceT=0;setupRace();splits=[];nextSp=0;noteI=0;rec=[];recT=0;drift=driftTot=driftT=0;maxV=0;hitsN=0;off=0;paceN=0;
  if(best&&cfg.ghost&&!demo&&(cfg.mode=='crono'||cfg.mode=='rally')&&best.s&&CARS[best.car]){ghost=new CarModel(CARS[best.car],{c1:3,c2:3,liv:0,fin:0,num:'00'},true);scene.add(ghost.group)}
  $('split').textContent='';$('split').className='';$('time').textContent=fmt(0);$('big').textContent='';$('dlg').hidden=true;$('note').className='';setState('race');sub='count';cd=3.6;camSnap();tv=null;hintT=d?0:7;root.classList.toggle('nit',!d&&wallet.lvl('nitro')>0);
  if(terr()){setMood();camMode=cfg.camT;sub='run';cd=0;phys.locked=false;$('pos').textContent='';theTerror().start(0)}}
function setupRace(){
  const T=world.track;clearRivals();laps=demo||cfg.mode=='saltos'?1:world.st.laps||1;total=T.n*laps;notes=[];for(let l=0;l<laps;l++)for(const n of world.pace)notes.push({...n,d:n.d+l*T.n});
  air=null;trT=trBest=score=rings=0;ts=1;sloB=0;airK=0;done=[];for(const g of world.ringL)g.on=true;world.setRings();world.ringMesh.visible=jam();$('pos').textContent='';$('trick').className='';
  let back=6;
  if(arena()){const nr=cfg.q=='baja'?3:5;for(let i=0;i<nr;i++){const ci=(cfg.car+1+i*3)%CARS.length,lk={c1:(cfg.c1+3+i*2)%12,c2:(i*5+4)%12,rival:1,liv:1+(i+2)%5,fin:(i+1)%4,num:String(13+i*19),dec:[1,3,2,0,5][i],lz:(i*2+1)%6,rin:(i+1)%5,acc:[['par'],['ban','def'],['esc','def'],['ale'],['def','par']][i]},m=new CarModel(CARS[ci],lk);scene.add(m.group);m.u.uDirtC.value.copy(hex(world.st.mud));m.lights(mood().night?.6:.2,0,mood().night);const ph=new CarPhysics(CARS[ci],world,env());ph.placeAt(0,0,0);riv.push({ph,m,sp:CARS[ci],look:lk,nm:PILOT[i],name:PILOT[i],n:i,k:i,prog:0,in:{steer:0,thr:0,brk:1,hb:1},p0:ph.p.clone(),q0:ph.q.clone(),dirt:0})}
    const R=world.ar.R*.74;for(const a of[2.2,1,3.4,4.6,.3]){const x=Math.cos(a)*R,z=Math.sin(a)*R;if(world.ar.obs.every(o=>Math.hypot(o[0]-x,o[1]-z)>o[2]+4)&&!world.ar.ramps.some(p=>Math.hypot(p.x-x,p.z-z)<11)){phys.placeAt(x,z,Math.atan2(-x,-z)+.35);break}}phys.locked=true;for(let i=0;i<60;i++)phys.step({steer:0,thr:0,brk:1,hb:1});phys.hits=[];syncPrev();pose(1);theCombat().start(isBo()?'bomba':cfg.vari);return}
  if(race()){const x4=!!spec().x4,pool=CARS.map((c,i)=>i).filter(i=>!!CARS[i].x4==x4),nr=cfg.q=='baja'?3:5;
    for(let i=0;i<nr;i++){const ci=pool[(i+cfg.car+1)%pool.length],m=new CarModel(CARS[ci],{c1:(cfg.c1+2+i*2)%12,c2:(i*5+3)%12,rival:1,liv:1+(i+2)%5,fin:i%4,num:String(11+i*17),dec:[0,3,2,0,5][i],lz:(i*2+1)%6,rin:(i+1)%5,acc:[['led'],['ban'],['par'],['ale'],['led','ban']][i]});scene.add(m.group);m.u.uDirtC.value.copy(hex(world.st.mud));m.lights(mood().night?.6:.2,0,mood().night);
      const ph=new CarPhysics(CARS[ci],world,env()),b=6+i*6.5;ph.place(T.w(world.startIdx),b,i%2?2.3:-2.3);ph.locked=true;for(let k=0;k<60;k++)ph.step({steer:0,thr:0,brk:1,hb:1});ph.hits=[];
      riv.push({ph,m,name:PILOT[i],rt:world.routes[Math.random()<.5?1:0],idx:-1,prog:-b,mi:T.w(world.startIdx-Math.round(b)),skill:DIF[cfg.dif][1]+(.05-i*.022),lane:i%2?1.7:-1.7,in:{steer:0,thr:0,brk:1,hb:1},n:i,stuck:0,p0:ph.p.clone(),q0:ph.q.clone(),dirt:0})}
    back=6+nr*6.5}
  if(jam()&&world.st.park){phys.place(T.w(world.startIdx),6)}else phys.place(T.w(world.startIdx),back,race()?(riv.length%2?2.3:-2.3):0);
  phys.locked=true;for(let i=0;i<60;i++)phys.step({steer:0,thr:0,brk:1,hb:1});phys.hits=[];syncPrev();pose(1);prog=-back;idx=T.w(world.startIdx-Math.round(back));for(const v of riv)poseR(v,1);if(cfg.mode=='power'&&!demo)theCombat().start('power')}
function stepRival(v){const T=world.track,ph=v.ph,R=v.rt;if(v.idx<0)v.idx=R.w(R.nearest(ph.p.x,ph.p.z,world.startIdx,70));
  if((v.n=(v.n+1)%5)==0&&!ph.locked){v.idx=R.nearest(ph.p.x,ph.p.z,v.idx,14);const mi=R.to(v.idx);let d=mi-v.mi;if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;v.prog+=d;v.mi=mi;
    const gap=clamp((prog-v.prog)*.0011,-.12,.1),sk=clamp(v.skill+gap,.5,1.04);let ln=v.lane;
    for(const o of[phys,...riv.map(x=>x.ph)]){if(o===ph)continue;const dx=o.p.x-ph.p.x,dz=o.p.z-ph.p.z,f=dx*ph.t.fw.x+dz*ph.t.fw.z,l=dx*ph.t.fw.z-dz*ph.t.fw.x;if(f>1&&f<13&&Math.abs(l)<2.3&&o.speed<ph.speed+1)ln=l>0?-2.9:2.9}
    v.ln=lerp(v.ln??v.lane,ln,.09);v.in=autopilot(ph,world,v.idx,sk*sk,R,v.ln);v.in.thr*=clamp(.72+sk*.3+gap,.6,1);if(v.fin)v.in={steer:v.in.steer,thr:0,brk:.5,hb:0};
    const lost=ph.speed<1.5||Math.abs(world.latAt(ph.p.x,ph.p.z))>20;v.stuck=lost&&!v.fin?v.stuck+5*DT:0;if(v.stuck>3||ph.flip>1.2||ph.bad){ph.bad=false;const i=v.idx;ph.placeAt(R.x[i],R.z[i],Math.atan2(R.tx[i],R.tz[i]));v.stuck=0}
    if(v.prog>=total&&!v.fin){v.fin=raceT;done.push(v)}}
  ph.step(duel()?Z.mod(v,v.in):v.in);ph.hits.length=0}
function poseR(v,a){const o=V3(0,-v.ph.cg,0),q=new THREE.Quaternion().slerpQuaternions(v.q0,v.ph.q,a);v.m.pose(V3().lerpVectors(v.p0,v.ph.p,a).add(o.applyQuaternion(q)),q);v.m.wheels.forEach((w,i)=>{const h=v.ph.wh[i];w.p.position.y=h.l.y+v.ph.cg-h.len;w.p.rotation.y=h.front?v.ph.steer:0;w.sp.rotation.x=h.spin})}
/* saltos: distancia, altura y piruetas */
function tricks(dt){
  if(phys.onGround===0){if(!air)air={p:phys.p.clone(),t:0,h:0,a:0,b:0};air.t+=dt;air.h=Math.max(air.h,phys.p.y-world.ground(phys.p.x,phys.p.z)-phys.cg);air.a+=phys.w.dot(phys.t.lf)*dt;air.b+=phys.w.dot(phys.t.fw)*dt}
  else if(air&&phys.onGround>1){const A=air;air=null;sloB=0;if(A.t>.75&&phys.t.up.y>.3){const d=Math.hypot(phys.p.x-A.p.x,phys.p.z-A.p.z),f=Math.floor((Math.abs(A.a)+.9)/6.283),b=Math.floor((Math.abs(A.b)+.9)/6.283);let pts=Math.round(d*8+A.h*60);const nm=[];
      if(f){pts+=1500*f*f;nm.push((f>1?f+'× ':'')+(A.a>0?'Mortal al frente':'Mortal atrás'))}if(b){pts+=1300*b*b;nm.push((b>1?b+'× ':'')+'Tonel')}
      score+=pts;trBest=Math.max(trBest,d);trick((nm.length?nm.join(' + '):'Salto de '+Math.round(d)+' m'),(nm.length?Math.round(d)+' m, ':'')+A.t.toFixed(1)+' s en el aire'+(jam()?', +'+pts:''))}
    else if(A.t>1&&jam())trick('Te caíste','Aterriza sobre las llantas')}
  if(jam())for(const g of world.ringL)if(g.on&&Math.abs(phys.p.x-g.x)<4&&Math.abs(phys.p.z-g.z)<4&&phys.p.distanceTo(g)<4){g.on=false;rings++;score+=500;world.setRings();snd.beep(1180,.12);setTimeout(()=>snd.beep(1570,.2),90);trick('Aro +500',rings+' de '+world.ringL.length)}
}
function trick(a,b){$('trick').innerHTML='';const x=document.createElement('b'),y=document.createElement('span');x.textContent=a;y.textContent=b;$('trick').append(x,y);$('trick').className='on';trT=2.4}
function camSnap(){camD.copy(V3(0,0,1).applyQuaternion(phys.q));camD.y=0;camD.normalize();camP.copy(phys.p).addScaledVector(camD,-6.1).add(V3(0,2.3,0));camL.copy(phys.p);cut=true}
function toRoad(){if(arena()){if(Z.me.dead)return;const f=phys.t.fw,x=phys.p.x,z=phys.p.z;if(phys.bad){phys=new CarPhysics(spec(),world,env());phys.placeAt(world.ar.R*.6,0,0)}else phys.placeAt(x,z,Math.atan2(f.x,f.z));air=null;syncPrev();return}if(jam()){const f=phys.t.fw;if(phys.bad){phys=new CarPhysics(spec(),world,env());phys.place(idx)}else if(phys.depth>1.1){idx=world.track.nearestAll(phys.p.x,phys.p.z);phys.place(idx)}else phys.placeAt(phys.p.x,phys.p.z,Math.atan2(f.x,f.z))}else phys.place(idx);air=null;syncPrev();camSnap();drift=0;off=0;const T=world.track;for(let i=0;i<60;i++)phys.step({steer:0,thr:0,brk:1,hb:1});syncPrev();cut=true}
function finish(){sub='done';snd.beep(1320,.5);const T=raceT,g=gkey(),old=best?.t,rec_=!demo&&(!best||T<best.t);
  if(demo){toMenu();return}
  if(cfg.mode!='crono'&&cfg.mode!='rally'){endRace(T);return}
  if(rec_)store.set(g,{t:T,sp:splits,car:cfg.car,s:rec});
  const gd=medals(),md=T<=gd[0]?3:T<=gd[1]?2:T<=gd[2]?1:0;
  setTimeout(()=>{if(state!='race')return;const tr=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
    dialog(rec_?'Nueva mejor marca':'Etapa terminada',`<div class="t">${fmt(T)}</div><span class="medal m${md}">${['Sin medalla','Bronce','Plata','Oro'][md]}</span><table>${splits.map((s,i)=>tr('Parcial '+(i+1),fmt(s))).join('')}${old?tr('Mejor anterior',fmt(old)):''}${tr('Para '+(md>=3?'el oro bastaba':'subir de medalla'),fmt(gd[md>=3?0:2-md]))}${tr('Velocidad máxima',Math.round(maxV*3.6)+' km/h')}${tr('Puntos de derrape',Math.round(driftTot+drift))}${tr('Golpes',hitsN)}</table>${coin([60,120,190,280][md]+(rec_?40:0))}`,[['Repetir',()=>startRace()],['Garaje',toMenu,1]])},1600)}
function endRace(T){const tr=(a,b,c)=>`<tr${c?' class="me"':''}><td>${a}</td><td>${b}</td></tr>`,btn=[['Repetir',()=>startRace()],['Garaje',toMenu,1]];
  if(jam()){const k='jam.'+cfg.stage,old=store.get(k,0),n=score>old;if(n)store.set(k,score);const md=score>=JGOLD[0]?3:score>=JGOLD[1]?2:score>=JGOLD[2]?1:0;
    setTimeout(()=>state=='race'&&dialog(n?'Nuevo récord':'Se acabó el tiempo',`<div class="t">${score}</div><span class="medal m${md}">${['Sin medalla','Bronce','Plata','Oro'][md]}</span><table>${tr('Salto más largo',Math.round(trBest)+' m')}${tr('Aros',rings+' de '+world.ringL.length)}${tr('Récord',Math.max(old,score))}${md<3?tr('Siguiente medalla',JGOLD[2-md]):''}</table>${coin(Math.min(400,score/40))}`,btn),900);return}
  const ahead=done.length,P=ahead+1,rest=riv.filter(v=>!v.fin).sort((a,b)=>b.prog-a.prog);const L=[...done.map(v=>[v.name,fmt(v.fin)]),['Tú',fmt(T),1],...rest.map(v=>[v.name,'+'+Math.max(1,Math.round(total-v.prog))+' m'])];
  if(P==1)store.set('win.'+cfg.stage,Math.max(cfg.dif+1,store.get('win.'+cfg.stage,0)));
  setTimeout(()=>state=='race'&&dialog(P==1?'¡Ganaste!':P+'.º lugar',`<div class="t">${fmt(T)}</div><table>${L.map((l,i)=>tr((i+1)+'. '+l[0],l[1],l[2])).join('')}${trBest>5?tr('Salto más largo',Math.round(trBest)+' m'):''}${tr('Velocidad máxima',Math.round(maxV*3.6)+' km/h')}</table>${coin([300,200,140,90,70,60][P-1]*[1,1.25,1.6][cfg.dif])}`,btn),1600)}
const medals=()=>{const k=mood().rain?1.09:1;return (GOLD[cfg.stage]||[0,0,0]).map(v=>v*k)};
function dialog(t,b,a){$('dT').textContent=t;$('dB').innerHTML=b;$('dA').replaceChildren(...a.map(([n,f,s])=>{const e=document.createElement('button');e.textContent=n;if(s)e.className='sec';e.onclick=()=>{$('dlg').hidden=true;f()};return e}));$('dlg').hidden=false;$('dA').firstChild?.focus()}
function pause(){if(state!='race'||sub=='done'||!$('dlg').hidden)return;const s=sub;sub='pause';snd.hush();dialog('Pausa','<p>El reloj está detenido.</p>',[['Seguir',()=>{sub=s;last=performance.now()}],['Reiniciar',()=>startRace(demo),1],['Control: '+(PAD.used?PAD.name(PAD.g):CTL[cfg.ctl]),()=>{const k=Object.keys(CTL);setCtl(k[(k.indexOf(cfg.ctl)+1)%3]);sub=s;pause()},1],...(terr()||arena()?[]:[['Foto',()=>photo(s),1]]),['Garaje',toMenu,1]])}
function photo(s){sub='pause';photoBack=s||'run';orbit={a:Math.atan2(cam.position.x-rP.x,cam.position.z-rP.z),e:.25,d:6};setState('photo')}
let photoBack='run';
function unphoto(){setState('race');sub=photoBack;last=performance.now();cut=true}

const NAMES=['','horquilla','cerrada dos','media tres','media cuatro','rápida cinco','a fondo seis'];
function noteText(n){if(n.type=='c')return[(n.sg>0?'Izquierda ':'Derecha ')+n.g,n.g==1?'Horquilla':n.long?'Se alarga':'']; if(n.type=='salto'){n.sub2='entra a '+Math.round(n.v*.36)*10;return[jumpName(n.J),'Entra a '+Math.round(n.v*.36)*10+' km/h']}if(n.type=='ruta')return['Dos rutas',(n.sg>0?'Izquierda':'Derecha')+': saltos']; return n.type=='salto'?['Salto','']:n.type=='vado'?['Vado','Levanta el pie']:['Hielo','Sin volantazos']}
function raceLogic(dt){
  if(terr()){const T=world.track,n=world.mainIdx(phys.p.x,phys.p.z,idx);let d=n-idx;if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;prog+=d;idx=n;raceT+=dt;const la=Math.abs(world.latAt(phys.p.x,phys.p.z));if(tz.ph!='scare'&&(phys.flip>1.6||phys.bad||la>24||phys.depth>1.15)){if(phys.bad){phys=new CarPhysics(spec(),world,env());phys.place(idx)}toRoad()}
    const tp=$('tip');if((hintT-=dt)>0){tp.textContent=howTo();tp.className='on'}else tp.className='';tz.step(dt);return}
  tricks(dt);const T=world.track;
  if(arena()){raceT+=dt;hintT-=dt;camTip-=dt;const tp=$('tip');if(camTip>0){tp.textContent='Cámara: '+CAMS[camMode];tp.className='on'}else if(raceT<9){tp.textContent=cfg.ctl=='teclado'?isBo()?'Si traes la bomba, choca con alguien. Si no, huye. Q usa la habilidad':'Recoge un arma: E dispara, Q usa la habilidad':isBo()?'Si traes la bomba, choca con alguien. Si no, huye':'Recoge un arma. '+(cfg.afi?'Dispara sola al apuntar':'Toca Disparar')+' y embiste';tp.className='on'}else tp.className='';if(!Z.me.dead&&(phys.flip>1.3||phys.bad||Math.abs(phys.p.y-AF)>60))toRoad();return}
  if(jam()){raceT+=dt;maxV=Math.max(maxV,phys.speed);$('time').textContent=fmt(Math.max(0,JTIME-raceT));$('split').textContent=score+' puntos';if(raceT>=JTIME){finish();return}
    hintT-=dt;camTip-=dt;const tp=$('tip');if(camTip>0){tp.textContent='Cámara: '+CAMS[camMode];tp.className='on'}else if(raceT<9){tp.textContent='Rampas y aros dan puntos. En el aire, Mano + gas, freno o giro hace piruetas';tp.className='on'}else tp.className='';
    if(phys.flip>1.6||phys.depth>1.15||phys.bad)toRoad();return}
  const ni=world.mainIdx(phys.p.x,phys.p.z,idx);let d=ni-idx;if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;prog+=d;idx=ni;
  raceT+=dt;maxV=Math.max(maxV,phys.speed);$('time').textContent=fmt(raceT);
  const sp=[total/4,total/2,total*3/4];if(nextSp<3&&prog>=sp[nextSp]){splits.push(raceT);const b=best?.sp?.[nextSp],e=$('split');if(b){const x=raceT-b;e.textContent=(x<0?'−':'+')+Math.abs(x).toFixed(2);e.className=x<0?'up':'dn'}else e.textContent='Parcial '+(nextSp+1)+': '+fmt(raceT);snd.beep(990,.12);nextSp++}
  if(prog>=total){finish();return}
  if(riv.length){pos=1+riv.filter(v=>v.fin||v.prog>prog).length;$('pos').textContent=pos+'.º / '+(riv.length+1)}if(laps>1)$('split').textContent='Vuelta '+Math.min(laps,1+Math.max(0,Math.floor(prog/T.n)))+' de '+laps;
  // notas
  const N=notes,ahead=clamp(phys.speed*3.1,34,120);while(noteI<N.length&&N[noteI].d-prog<ahead){const n=N[noteI],[a,b]=noteText(n);showNote(n,a,b);const nx=N[noteI+1];snd.say(a.toLowerCase()+(n.v?', '+n.sub2:n.g==1?', horquilla':n.long?', se alarga':'')+(nx&&nx.d-n.d<45?', y':''));noteI++}
  if(noteI>0){const n=N[noteI-1],m=n.d-prog;$('nsub').textContent=m>4?Math.round(m/5)*5+' m':n.sub||'';if(m<-22)$('note').className=''}
  // fantasma
  if((recT+=dt)>=1/15){recT-=1/15;const p=phys.p,k=phys.q;rec.push(+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),+k.x.toFixed(3),+k.y.toFixed(3),+k.z.toFixed(3),+k.w.toFixed(3))}
  const lat=Math.abs(world.latAt(phys.p.x,phys.p.z));off=lat>16||phys.speed<1.2&&raceT>4?off+dt:0;
  if(phys.flip>2||phys.depth>1.15||lat>39&&off>5||phys.bad||(demo&&off>4)){if(phys.bad){phys=new CarPhysics(spec(),world,env());phys.place(idx)}toRoad();raceT+=demo?0:2}
  const tp=$('tip');hintT-=dt;camTip-=dt;if(camTip>0){tp.textContent='Cámara: '+CAMS[camMode];tp.className='on'}else if(hintT>0&&raceT<7){tp.textContent=howTo();tp.className='on'}else if(slow&&raceT%20<5){tp.textContent='Va lento: elige una calidad menor en Ajustes';tp.className='on'}else if(off>2.2&&!demo){tp.textContent=PAD.used?(PAD.wheel?'Pulsa el botón de volver para regresar al camino':'Pulsa B para regresar al camino'):cfg.ctl!='teclado'?'Toca “Volver” para regresar al camino':'Pulsa R para regresar al camino';tp.className='on'}else tp.className='';
  // derrapes
  const sl=Math.abs(phys.slipA);if(!jam()&&sl>.2&&phys.speed>9&&phys.onGround>1&&phys.vf>0){drift+=sl*phys.speed*dt*14*(1+driftT*.25);driftT+=dt;$('drift').textContent='Derrape '+Math.round(drift);$('drift').className=drift>25?'on':''}else if(drift){if((driftT-=dt*3)<0||sl<.08){driftTot+=drift;drift=0;driftT=0;$('drift').className=''}}
}
const ARW={1:'M20 56V26a12 12 0 0 1 24 0v18M34 36l10 10 10-10',2:'M18 56V26h30M38 14l12 12-12 12',3:'M20 56V38L44 18M28 16h18v18',4:'M22 56V40L42 18M27 15h17v17',5:'M26 56V38l12-24M25 20l14-8 6 15',6:'M29 56V34l6-22M22 23l13-12 9 15'};
function showNote(n,a,b){n.sub=b;const e=$('arrow');if(n.type=='c'){e.setAttribute('d',ARW[n.g]);e.setAttribute('transform',n.sg>0?'translate(64 0) scale(-1 1)':'')}else{e.setAttribute('transform','');if(n.type=='ruta')e.setAttribute('d','M32 58V38L14 16M32 38l18-22M12 28V14h14M38 14h14v14');else e.setAttribute('d',n.type=='salto'?'M8 50h16l14-20M46 26l10 24M30 14h20M42 6l9 8-9 8':'M6 22q8-10 17 0t17 0 17 0M6 42q8-10 17 0t17 0 17 0')}$('nmain').textContent=a;$('note').className='on'+(n.type!='c'||n.g<=2?' hot':'')}

/* ---------- entrada ---------- */
let steerK=0,wheelA=0,wheelOn=false,hintT=0;
const WMAX=1.9,CTL={volante:'volante',botones:'botones',teclado:'teclado'},CAMS=['Persecución','Lejana','Cofre','Helicóptero','Televisión','Cabina','Solo camino'],CAMO=[0,1,5,6,2,3,4];
function setCtl(c){cfg.ctl=c;save();root.classList.toggle('touch',c!='teclado');root.classList.toggle('wheel',c=='volante');wheelA=0;if(world)refresh()}
{const w=$('wheel');let a0=0;const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)};
  w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);wheelOn=e.pointerId;a0=ang(e)});
  w.addEventListener('pointermove',e=>{if(wheelOn!==e.pointerId)return;const a=ang(e);let d=a-a0;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;a0=a;wheelA=clamp(wheelA+d,-WMAX,WMAX)});
  for(const t of['pointerup','pointercancel','lostpointercapture'])w.addEventListener(t,e=>{if(wheelOn===e.pointerId)wheelOn=false});w.addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointerdown',e=>{if(e.pointerType=='touch'&&cfg.ctl=='teclado')setCtl('volante')},true);
function input(dt){if(wheelOn===false)wheelA*=Math.exp(-dt*9);if(cfg.ctl=='volante')$('wheel').style.transform=`rotate(${wheelA}rad)`;const k=(...a)=>a.some(x=>keys[x]);let s=(k('KeyA','ArrowLeft')||touch.l?1:0)-(k('KeyD','ArrowRight')||touch.r?1:0),t=k('KeyW','ArrowUp')||touch.t?1:0,b=k('KeyS','ArrowDown')||touch.b?1:0,h=k('Space')||touch.h?1:0;
  steerK+=clamp(s-steerK,-dt*(s?4.2:7),dt*(s?4.2:7));let st=steerK;
  const G=PAD.read(dt,HK);if(G){if(G.steer||PAD.wheel)st=G.steer;t=Math.max(t,G.thr);b=Math.max(b,G.brk);h=Math.max(h,G.hb)}
  if(cfg.ctl=='volante'&&Math.abs(wheelA)>.01&&!(G&&G.steer))st=-Math.sign(wheelA)*Math.pow(Math.abs(wheelA)/WMAX,1.15);
  if(demo&&sub=='run'&&(t||b||h||Math.abs(st)>.3)){startRace();return{steer:0,thr:0,brk:0,hb:0}}
  if(cfg.auto&&!b&&!h&&!demo&&sub!='count')t=1;
  if(state=='race'&&terr()&&tz.on)return tz.mod({steer:st,thr:t,brk:b,hb:h});
  return{steer:st,thr:t,brk:b,hb:h}}
/* nitro: 2.5 s de empuje que se recargan solos */
function boost(dt){const l=wallet.lvl('nitro'),w=l&&!demo&&sub=='run'&&!phys.locked&&!tzBusy()&&(keys.ShiftLeft||keys.ShiftRight||touch.n||PAD.nit),on=w&&fuel>(nitro?0:.12);if(on&&!nitro)snd.burst(2400,.45,.7,'bandpass');nitro=on?1:0;fuel=clamp(fuel+dt*(on?-.4:.07),0,1);$('bNit').style.setProperty('--n',fuel);if(on&&phys.onGround>0&&phys.speed<62)phys.v.addScaledVector(phys.t.fw,(3.4+l*1.8)*dt);
  if(on){const e=car.exPos.clone();e.y-=phys.cg;e.applyQuaternion(rQ).add(rP);for(let i=0;i<2;i++)parts.emit(e.x,e.y,e.z,phys.v.x*.92-phys.t.fw.x*3,.1,phys.v.z*.92-phys.t.fw.z*3,.09,.45,.13,C3(.9,3.4,11),.75,1,0,0)}}
const play=()=>cfg.mode=='terror'?boo():startRace();
const nextCam=()=>{if(terr()){if(tzBusy())return;cfg.camT=camMode=camMode==5?6:5}else{camMode=CAMO[(CAMO.indexOf(camMode)+1)%7];if(!demo)cfg.cam0=camMode}save();refresh();cut=true;camSnap();tv=null;camTip=1.6};let camTip=0;const tzBusy=()=>terr()&&tz&&!/^(drive|chase)$/.test(tz.ph);
addEventListener('keydown',e=>{if(/INPUT/.test(e.target.tagName)&&e.target.type!='range')return;if(e.repeat&&!/Arrow|Space/.test(e.code))return;keys[e.code]=true;
  if(state=='race'){if(/Arrow|Space/.test(e.code)&&$('dlg').hidden)e.preventDefault();if($('dlg').hidden){if(e.code=='KeyC')nextCam();if(e.code=='KeyR'&&sub=='run'&&!demo&&!tzBusy())toRoad();if(e.code=='KeyF'&&sub=='run'&&!terr()&&!arena())photo('run');if(e.code=='Escape'||e.code=='KeyP')pause()}}
  else if(state=='photo'&&(e.code=='Escape'||e.code=='KeyF'))unphoto();else if(state=='menu'&&e.code=='Enter'&&e.target.tagName!='BUTTON'&&$('dlg').hidden)play()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{touchZ.f=touchZ.a=false;for(const k in keys)keys[k]=false;for(const k in touch)touch[k]=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();snd.ctx?.suspend()}else snd.ctx?.resume()});
{let d=null;const c=$('c');const cabLook=e=>{if(!d||!inCab()&&!road())return false;lookOn=true;lookA=clamp(lookA+(e.clientX-d[0])*.005,-2,2);lookE=clamp(lookE+(e.clientY-d[1])*.004,-.9,.6);d=[e.clientX,e.clientY];return true};c.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(cabLook(e))return;if(!d||state!='photo'&&state!='menu')return;orbit.a-=(e.clientX-d[0])*.006;orbit.e=clamp(orbit.e+(e.clientY-d[1])*.005,.03,1.3);orbit.hold=4;d=[e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])c.addEventListener(t,()=>{d=null;lookOn=false});c.addEventListener('wheel',e=>{orbit.d=clamp(orbit.d*(1+Math.sign(e.deltaY)*.1),3.6,state=='photo'?45:9);e.preventDefault()},{passive:false})}

/* ---------- cámaras ---------- */
function lensUpdate(dt){const pk=PAD.used&&state=='race'&&!onFoot()?PAD.look:null,pb=pk&&PAD.back;if(pk&&(inCab()||road())){if(Math.abs(pk[0])+Math.abs(pk[1])>.02||pb){lookA+=((pb?2.6:-pk[0]*1.7)-lookA)*(1-Math.exp(-dt*10));lookE+=(-pk[1]*.6-lookE)*(1-Math.exp(-dt*10));lookOn='p'}else if(lookOn=='p')lookOn=false}{const w=pk?pb?Math.PI:-pk[0]*2.4:0;lookC+=(w-lookC)*(cut?1:1-Math.exp(-dt*9))}
  const p=rP,qn=rQ,W=world,fw=V3(0,0,1).applyQuaternion(qn),up=V3(0,1,0).applyQuaternion(qn);let fov=60;cam.up.set(0,1,0);cam.clearViewOffset();
  cam.near=.15;
  if(inCab()&&car.cab){ // cabina: más atrás y abierta, se puede mirar alrededor arrastrando
    const[,sx,sz,sf]=SEATS[cfg.cis],e=car.eye,tall=cam.aspect<1,rc=state=='race',o=V3(lerp(e.x,0,sx),e.y+(rc?.085:.06)-phys.cg,e.z-sz+(tall&&rc?.12:0)).applyQuaternion(qn);if(state=='race'&&!lookOn){lookA*=Math.exp(-dt*5);lookE*=Math.exp(-dt*5)}
    const y=lookE-(rc?tall?.1:.07:.16),l=V3(Math.sin(lookA)*Math.cos(y),Math.sin(y),Math.cos(lookA)*Math.cos(y)).applyQuaternion(qn);cam.near=.04;cam.position.copy(p).add(o);cam.up.copy(up);cam.lookAt(l.add(cam.position));fov=tall?Math.min(96,sf+14):sf;if(state=='race')fov+=smooth(8,50,phys.speed)*6;if(tall)fov/=1.22;
    if(state=='menu'){const w=innerWidth,h=innerHeight;if(w>760)cam.setViewOffset(w,h,-Math.min(400,w*.46)/2,0,w,h);else{cam.setViewOffset(w,h,0,h*.2,w,h);fov=98}}}
  else if(state=='menu'||state=='load'||state=='photo'){
    if(state=='menu'){if(orbit.hold>0)orbit.hold-=dt;else if(!calm)orbit.a+=dt*.13;orbit.d=Math.min(orbit.d,10);fov=38+(spec().cam||0)*9;const w=innerWidth,h=innerHeight;if(w>760){const pw=Math.min(400,w*.46);cam.setViewOffset(w,h,-pw/2,0,w,h)}else cam.setViewOffset(w,h,0,h*.27,w,h);if(w<=760)fov=Expo.prop()?50:76}
    const e=state=='menu'?clamp(orbit.e,.06,.7):orbit.e,c=V3(p.x+Math.sin(orbit.a)*Math.cos(e)*orbit.d,p.y+.05+Math.sin(e)*orbit.d,p.z+Math.cos(orbit.a)*Math.cos(e)*orbit.d);c.y=Math.max(c.y,W.ground(c.x,c.z)+.35);cam.position.copy(c);cam.lookAt(p.x,p.y+(Expo.prop()?.42:.1),p.z)}
  else if(camMode==4){ // cámara de televisión junto al camino
    if(!tv||tv.distanceTo(p)>78||tv.t+9<time&&tv.distanceTo(p)>30){const T=W.track,i=T.w(idx+38+Math.random()*16|0),s=(Math.random()<.5?-1:1)*(9+Math.random()*5),x=T.x[i]+T.tz[i]*s,z=T.z[i]-T.tx[i]*s;tv=V3(x,Math.max(W.ground(x,z),0)+1.4+Math.random()*3.2,z);tv.t=time;cut=true}
    cam.position.copy(tv);cam.lookAt(p.x,p.y+.3,p.z);fov=clamp(900/Math.max(tv.distanceTo(p),6)+8,16,62)}
  else if(camMode==6){ // solo camino: a la altura de los ojos y sin nada del coche
    const o=V3(0,1.32+(spec().lift||0)-phys.cg,.35).applyQuaternion(qn),y=lookE-.06;if(!lookOn){lookA*=Math.exp(-dt*5);lookE*=Math.exp(-dt*5)}cam.near=.08;cam.position.copy(p).add(o);cam.up.copy(up);cam.lookAt(V3(Math.sin(lookA)*Math.cos(y),Math.sin(y),Math.cos(lookA)*Math.cos(y)).applyQuaternion(qn).add(cam.position));fov=68+smooth(8,50,phys.speed)*12}
  else if(camMode==2){let hy=0;for(let z=.5;z<1.7;z+=.2)hy=Math.max(hy,car.geo.userData.f(z,3)-(z-.62)*.12);const o=V3(0,hy+.2-phys.cg,.62).applyQuaternion(qn);cam.position.copy(p).add(o);cam.up.copy(up);const l=p.clone().add(o).addScaledVector(fw,10).addScaledVector(up,-.5);cam.lookAt(l);fov=74}
  else if(camMode==3){camP.lerp(V3(p.x-fw.x*20,p.y+26,p.z-fw.z*20),1-Math.exp(-dt*2.2));cam.position.copy(camP);cam.lookAt(p.x+phys.v.x*.35,p.y,p.z+phys.v.z*.35);fov=52}
  else{const v=V3(phys.v.x,0,phys.v.z),sp=v.length(),f=V3(fw.x,0,fw.z).normalize();if(phys.onGround===0&&sp>4)f.copy(v).divideScalar(sp);else if(sp>4&&phys.vf>0)f.lerp(v.divideScalar(sp),.3*smooth(4,12,sp)).normalize();{const a=Math.atan2(camD.x,camD.z);let d=Math.atan2(f.x,f.z)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const n=a+d*(1-Math.exp(-dt*7.5));camD.set(Math.sin(n),0,Math.cos(n))}
    const nr=cam.aspect<1?1.3:1,far=((camMode==1?8.8:6.1)+(spec().cam||0)*2)*nr*(1+airK*.22),h=(camMode==1?3.1:2.15)+(spec().lift||0)*2+(spec().cam||0)-airK*1.5,cx=camD.x*Math.cos(lookC)+camD.z*Math.sin(lookC),cz=camD.z*Math.cos(lookC)-camD.x*Math.sin(lookC),t=V3(p.x-cx*far,p.y+h,p.z-cz*far);camP.x=t.x;camP.z=t.z;camP.y+=(t.y-camP.y)*(1-Math.exp(-dt*11));camP.y=clamp(camP.y,t.y-.9,t.y+.9);if(W.ar&&state=='race')W.camIn(camP);camP.y=Math.max(camP.y,W.ground(camP.x,camP.z)+.7);
    cam.position.copy(camP);cam.lookAt(p.x+cx*2,p.y+.75,p.z+cz*2);fov=60+smooth(8,50,sp)*20+airK*7}
  if(state=='race')fov+=nitro*7;
  if(state=='race'&&!calm){shake*=Math.exp(-dt*5);const a=(shake*.05+(camMode<3?Math.min(phys.speed,45)*.00006:0));cam.rotateX((W.noise(time*17,3)*a));cam.rotateZ(W.noise(5,time*15)*a)}
  if(cam.aspect<1&&state!='menu')fov=Math.min(fov*1.22,96);cam.fov+=((fov-cam.fov)*(cut?1:1-Math.exp(-dt*5)));if(state=='race'&&terr()&&tz&&(tz.on||tz.ph=='scare')){if(!tz.camera(cam,dt)&&tzLast)cam.fov=fov;tzLast=/^(fix[12]|scare|foot)$/.test(tz.ph)}cam.updateProjectionMatrix();cam.updateMatrixWorld();
}let tzLast=false;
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
  if(spec().eng!=3&&phys.shifted&&phys.thr>.7&&R()<(spec().eng?1:.6)){const e=car.exPos.clone();e.y-=phys.cg;e.applyQuaternion(rQ).add(rP);for(let i=0;i<3;i++)parts.emit(e.x,e.y,e.z,v.x*.9-phys.t.fw.x*2,.2,v.z*.9-phys.t.fw.z*2,.07+R()*.06,.5,.12,C3(9,3.2,.6),.8,1,0,0)}
  for(const[k,f]of phys.hits){if(f>.12){snd.hit(f);PAD.kick(Math.min(1,.25+f));shake=Math.max(shake,f*(k=='aterriza'?1.5:1));if(k!='aterriza'&&k!='golpe'){hitsN++;drift=0;if(navigator.vibrate&&mobile)navigator.vibrate(60)}if(k=='aterriza'&&f>.45){for(let i=0;i<26*f;i++){const a=R()*6.28,q=5+R()*7*f;parts.emit(phys.p.x+Math.cos(a),phys.p.y-phys.cg+.3,phys.p.z+Math.sin(a),v.x*.35+Math.cos(a)*q,.8+R()*1.6,v.z*.35+Math.sin(a)*q,.6,3.4,1.8+R(),dustC,.3,0,0,2.2)}snd.burst(160,.7*f,.5)}for(let i=0;i<8*f;i++)parts.emit(phys.p.x+(R()-.5)*2,phys.p.y,phys.p.z+(R()-.5)*2,v.x*.3+(R()-.5)*4,1+R()*2,v.z*.3+(R()-.5)*4,.4,1.8,1.3,dustC,.3,0,0,1.5)}}phys.hits.length=0;
}
function tickPhysics(dt){acc=Math.min(acc+dt,.1);while(acc>=DT){prevP.copy(phys.p);prevQ.copy(phys.q);phys.step(duel()?Z.mod(Z.me,ap&&!arena()?autopilot(phys,world,idx,.9):inp):demo||ap?autopilot(phys,world,idx,.9):inp);for(const v of riv){v.p0.copy(v.ph.p);v.q0.copy(v.ph.q);v.ph.locked=phys.locked;if(phys.locked)v.ph.step({steer:0,thr:0,brk:1,hb:1});else if(arena())Z.ai(v);else stepRival(v)}
  if(arena()){const h=world.wall(phys);if(h>1.5)phys.hits.push([world.ar.id=='ring'?'cuerdas':'muro',clamp(h/14,0,1)])}
  for(let i=0;i<riv.length;i++){const a=riv[i];if(a.out)continue;const h=carHit(phys,a.ph);if(h>1.2){phys.hits.push(['coche',clamp(h/12,0,1)])}if(h&&duel())Z.ram(Z.me,a,h);for(let j=i+1;j<riv.length;j++){const b=riv[j];if(b.out)continue;const g=carHit(a.ph,b.ph);if(g&&duel())Z.ram(a,b,g)}}
  acc-=DT}pose(acc/DT);for(const v of riv)if(!v.out)poseR(v,acc/DT)}
function rivalFx(v,dt){const p=v.ph,sp=p.speed;v.dirt=Math.min(.8,v.dirt+dt*sp*.0004);v.m.u.uDirt.value=v.dirt;v.m.u.uBrake.value=v.in.brk>.05?1:0;if(p.p.distanceToSquared(cam.position)>16000||sp<3)return;
  for(const w of[p.wh[2],p.wh[3]])if(w.on&&Math.random()<dt*60*.22*(q.parts/600)*Math.min(1,sp/18+w.slip)){const R=Math.random;if(w.depth>0)parts.emit(w.pt.x,.05,w.pt.z,p.v.x*.5+(R()-.5)*7,2+R()*4,p.v.z*.5+(R()-.5)*7,.1,.7,.7,wc,.3,1,9,.6);else parts.emit(w.pt.x,w.pt.y+.2,w.pt.z,p.v.x*.22+(R()-.5)*1.6,.6+R(),p.v.z*.22+(R()-.5)*1.6,.4,2+sp*.05,1.5+R()*1.4,dustC,U.uWet.value?.12:.2,0,-.1,1.5)}}
/* lo que el mando puede hacer en el juego */
const HK={cfg,state:()=>state,terr:()=>terr()&&!!tz&&tz.on,tz:()=>tz,pause,cam:()=>nextCam(),reset:()=>sub=='run'&&!demo&&!tzBusy()&&toRoad(),photo:()=>sub=='run'&&!terr()&&!arena()&&photo('run'),
  orbit:(x,y,dt,z=0)=>{if(Math.abs(x)+Math.abs(y)>.02){if(inCab()){lookA=clamp(lookA-x*dt*2.2,-2,2);lookE=clamp(lookE-y*dt*1.6,-.9,.6)}else{orbit.a-=x*dt*2.4;orbit.e=clamp(orbit.e+y*dt*1.6,.03,1.3);orbit.hold=4}}if(z)orbit.d=clamp(orbit.d*(1+z*dt*1.4),3.6,state=='photo'?45:9)},
  found:(n,w,ok)=>{toast(n+(w?ok?' listo':' conectado. Configúralo en Ajustes':' conectado'));refresh()},lost:()=>{toast('Se desconectó el control');pause();refresh()}};
let toT=0;function toast(t){const e=$('toast');e.textContent=t;e.className='on';clearTimeout(toT);toT=setTimeout(()=>e.className='',3200)}
let inp={steer:0,thr:0,brk:0,hb:0};

/* ---------- cuadro ---------- */
let roadOn=false;
function raceFrame(dt){
    if(sub=='count'){const a=Math.ceil(cd);cd-=dt;const b=Math.ceil(cd);if(b!=a&&b>0&&b<4)snd.beep(660);if(cd<=0){sub='run';phys.locked=false;snd.beep(1320,.4)}$('big').textContent=cd>3?'':cd>0?b:'¡Ya!';phys.locked=cd>0;const keep=inp;inp={steer:keep.steer,thr:cd>0?keep.thr:keep.thr,brk:cd>0?1:keep.brk,hb:cd>0?1:keep.hb};if(cd>0){const d=demo;demo=false;tickPhysics(dt);demo=d}else tickPhysics(dt)}
    else{if(sub=='done')inp={steer:0,thr:0,brk:.8,hb:0};const d=demo;if(sub=='done')demo=false;tickPhysics(dt);demo=d;if($('big').textContent&&raceT>.8)$('big').textContent='';if(sub=='run')raceLogic(dt)}
    if(state=='race'){if(sub=='count')Expo.work();boost(dt);effects(dt);if(PAD.used&&!demo&&sub=='run'){let q=0;for(const w of phys.wh)if(w.on)q+=(w.surf==2?.3:1)*smooth(4,40,phys.speed)*.05+w.slip*.09;PAD.feel(dt,nitro?.4:q*.8,q+phys.rpm/8000*.05)}for(const v of riv)if(!v.out)rivalFx(v,dt);if(duel())Z.logic(dt)}
    if(ghost){const f=raceT*15,i=Math.floor(f)*7,s=best.s;if(s[i+13]!==undefined&&sub!='done'){const t=f%1,c=CARS[best.car],a=V3(s[i],s[i+1],s[i+2]).lerp(V3(s[i+7],s[i+8],s[i+9]),t),k=new THREE.Quaternion(s[i+3],s[i+4],s[i+5],s[i+6]).normalize().slerp(new THREE.Quaternion(s[i+10],s[i+11],s[i+12],s[i+13]).normalize(),t);a.add(V3(0,-cgOf(c),0).applyQuaternion(k));ghost.pose(a,k);ghost.group.visible=a.distanceTo(car.group.position)>4.5}else ghost.group.visible=false}
    parts.update(dt,world);
}
function frame(now){
  let raw=(now-last)/1000;last=now;if(raw<=0||state=='load')return;const dt=Math.min(raw,.1);time+=calm&&state=='menu'?dt*.3:dt;U.uTime.value=time;
  inp=input(dt);const M=mood();
  if(state=='race'&&sub!='pause'){
    const rdt=dt;{const big=air&&air.t>.32&&air.h>3&&sub=='run'&&!phys.locked;let g=1;if(big&&cfg.slo&&sloB<.95){sloB+=rdt;g=.34}ts+=(g-ts)*(1-Math.exp(-rdt*(g<1?9:5)));if(ts>.985)ts=1;airK+=((big?1:0)-airK)*(1-Math.exp(-rdt*3.2));if((trT-=rdt)<0&&$('trick').className)$('trick').className=''}
    raceFrame(rdt*ts)
  }else if(state=='menu'){Expo.step(dt,calm);parts.update(dt,world)}if(tab=='opt'&&state=='menu')PAD.panel();
  snd.mood=terr()&&state=='race'||sub=='pause'&&state=='race'?'off':state=='race'?'race':cfg.mode=='terror'?'off':'menu';const tn=state=='race'&&terr()&&tz.on?tz:null;snd.update(phys,env(),state=='race'&&sub!='pause'&&!tn?.dead);
  lensUpdate(dt);hud();
  const ic=inCab(),rd=road();if(rd)car.group.visible=false;else if(roadOn&&!(tn&&tn.ph=='fix1'))car.group.visible=true;roadOn=rd;root.classList.toggle('cabin',ic&&state=='race');car.inside(ic,M.night,tn?.16+.6*tn.L:1);if(ic){const A=V3().copy(phys.v).sub(pV).multiplyScalar(1/dt),mn=state=='menu',sway=calm?0:1,cl=v=>clamp(v,-14,14);car.drive(mn?{steer:Math.sin(time*.8)*.22*sway,thr:0,brk:0,rpm:1100+Math.sin(time*9)*30,spd:0,gear:0,hb:1,ax:Math.sin(time*1.7)*2.2*sway,ay:Math.sin(time*5)*4*sway,az:Math.sin(time*1.1)*sway}:{steer:cfg.ctl=='volante'&&!demo?-wheelA/WMAX:phys.steer/.55,thr:phys.thr,brk:phys.brk,rpm:phys.rpm,spd:Math.abs(phys.vf||0)*3.6,gear:phys.gear,hb:phys.hb>.1,ax:cl(A.dot(phys.t.lf)),ay:cl(A.y),az:cl(A.dot(phys.t.fw))},dt);if(time-scrT>.09||time<scrT){scrT=time;cabScreen()}}pV.copy(phys.v);
  car.u.uDirt.value=state=='menu'?0:dirt;const hl=M.night?(tn?tn.L:1):M.rain||cfg.mood=='amanecer'?.75:.12;car.lights(hl,phys.brk>.05||phys.hb>.1?1:0,M.night&&state!='menu'||M.night);
  const fw=V3(0,0,1).applyQuaternion(rQ),hp=V3(0,(spec().x4?spec().hl[2]+.08-phys.cg:.35+(spec().lift||0)),spec().hz||1.85).applyQuaternion(rQ).add(rP);spot.position.copy(hp).addScaledVector(fw,.1);spot.target.position.copy(hp).addScaledVector(fw,20).add(V3(0,-.85,0));spot.intensity=M.night?620:M.rain?60:0;wx.m.uniforms.uHL.value=tn&&tn.ph!='fix2'?2.4*tn.L:0;const tl=tn?tn.light(spot,cam):null;if(!tn){spot.angle=.7;spot.penumbra=.7;spot.decay=1.15}
  U.uCar.value.copy(rP);world.wMat.uniforms.uCarV.value=clamp(phys.speed/6,0,1);wx.m.uniforms.uCarV.value.copy(state=='race'?phys.v:V3());
  world.update(cam);
  // sombra centrada delante de la cámara y ajustada a téxeles
  {const f=V3();cam.getWorldDirection(f);const near=state=='menu'||state=='photo',c=V3().copy(near?rP:cam.position).addScaledVector(V3(f.x,0,f.z).normalize(),near?0:SHADOW_W*.4);c.y=rP.y;const s=U.uSunDir.value,t=SHADOW_W/q.sh,x=V3().crossVectors(V3(0,1,0),s).normalize(),y=V3().crossVectors(s,x);const a=c.dot(x),b=c.dot(y);c.addScaledVector(x,Math.round(a/t)*t-a).addScaledVector(y,Math.round(b/t)*t-b);sun.target.position.copy(c);sun.position.copy(c).addScaledVector(s,SHADOW_D*.55);sun.updateMatrixWorld();sun.target.updateMatrixWorld()}
  r.info.reset();fc++;r.shadowMap.needsUpdate=tier<2||fc%2==0||cut;
  world.waterMesh.visible=true;const wd=world.group.visible?world.waterNear(cam):999;if(wd<340){if(tier<1||fc%2||cut||!world.wMat.uniforms.tR.value)planar.render(scene,cam,[world.waterMesh,world.grassMesh,parts.mesh,wx.mesh,skids.mesh]);world.wMat.uniforms.tR.value=planar.rt.texture;world.wMat.uniforms.uRM.value.copy(planar.m)}else world.waterMesh.visible=false;
  post.render(scene,cam,sun,{t:time,head:tl?tl.i:M.night?.075:M.rain?.03:0,hp:tl?.p||hp,hd:tl?.d||V3().copy(fw).add(V3(0,-.06,0)).normalize(),mb:cfg.mb&&q.mb&&!cut&&state=='race'?clamp(.55*(1/60)/dt,.12,1.1):0,cut,speed:state=='race'?smooth(18,52,phys.speed):0,wet:U.uWet.value&&state=='race'&&camMode<3?1:0,night:M.night||M.rain,dof:cfg.q!='baja'&&(state=='menu'&&!ic||state=='photo')?cam.position.distanceTo(rP):0,fade:tn?tn.fade:state=='race'&&terr()?0:1});
  cut=false;perf(raw);
}
/* FPS y resolución dinámica */
let slow=false;function setTier(t){tier=t;const g=world.grassMesh?.geometry;if(g){g.userData.n??=g.instanceCount;g.instanceCount=Math.round(g.userData.n*[1,.6,.35][t])}for(const m of world.extra||[])m.visible=t<2}
let fT=0,fN=0,lowT=0;
function perf(raw){fT+=raw;fN++;if(fT<.5)return;const f=fN/fT;fT=fN=0;$('fps').textContent=Math.round(f)+' FPS'+(scale<1?' · '+Math.round(scale*100)+' %':'');
  if(!cfg.dyn||document.hidden)return;if(f<54){stab=0;if(++lowT>=2){lowT=0;const mn=Math.min(1,Math.max(.72,.9/Math.min(devicePixelRatio||1,q.dpr)));
    if(tier<1)setTier(1);else if(scale>.86){ceil=scale;scale=Math.max(mn,.85);resize()}else if(tier<2)setTier(2);else if(scale>mn){ceil=scale;scale=mn;resize()}else if(f<30&&cfg.q!='baja')slow=true}}else{lowT=0;if(++stab>16&&scale<Math.min(1,ceil*.97)){scale=Math.min(1,scale*1.1);stab=0;resize()}else if(stab>90){ceil=1.05;stab=0}}}

/* ---------- HUD ---------- */
let mapBg=null,mapF=null,hudT=0;
function arMap(){const A=world.ar,c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d'),s=136/A.R;mapF=(x,z)=>[150-x*s,150-z*s];g.beginPath();if(A.sq)g.rect(14,14,272,272);else g.arc(150,150,136,0,7);g.fillStyle='#14161ac0';g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();const d=(x,z,r,k)=>{const p=mapF(x,z);g.beginPath();g.arc(p[0],p[1],r*s,0,7);g.fillStyle=k;g.fill()};for(const h of A.haz)if(h.t=='lava')d(0,0,h.r,'#ff5a14');else if(h.t=='sierras')d(0,0,h.r+1,'#ff5a1455');else if(h.t=='lanzas')d(h.x,h.z,h.r,'#ff5a1455');for(const p of A.ramps){const q=mapF(p.x,p.z);g.save();g.translate(...q);g.rotate(-Math.atan2(p.dx,p.dz));g.fillStyle='#ffd21f88';g.fillRect(-p.W*s,0,p.W*2*s,p.L*s);g.restore()}for(const o of A.obs)d(o[0],o[1],o[2]+.3,'#aeb6bf');mapBg=c}
function drawMap(){if(world.ar)return arMap();const T=world.track,c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const v of world.ramps){a=Math.min(a,v.x);b=Math.max(b,v.x);d=Math.min(d,v.z);e=Math.max(e,v.z)}for(let i=0;i<T.n;i++){a=Math.min(a,T.x[i]);b=Math.max(b,T.x[i]);d=Math.min(d,T.z[i]);e=Math.max(e,T.z[i])}const s=268/Math.max(b-a,e-d);mapF=(x,z)=>[150+(x-(a+b)/2)*s,150+(z-(d+e)/2)*s];
  g.lineJoin='round';for(const[w,col]of[[15,'#14161a'],[7,'#fff']]){g.beginPath();for(let i=0;i<=T.n;i+=4)g.lineTo(...mapF(T.x[T.w(i)],T.z[T.w(i)]));g.closePath();g.lineWidth=w;g.strokeStyle=col;g.stroke()}for(const A of T.alts){for(const[w,col]of[[13,'#14161a'],[5,'#ffd21f']]){g.beginPath();for(let i=0;i<A.m;i+=3)g.lineTo(...mapF(T.x[A.at+i],T.z[A.at+i]));g.lineWidth=w;g.strokeStyle=col;g.stroke()}}g.fillStyle='#ff7a1a';for(const v of world.ramps){const q=mapF(v.x,v.z);g.save();g.translate(...q);g.rotate(-v.a);g.fillRect(-4,-9,8,18);g.restore()}
  const p=mapF(T.x[world.startIdx],T.z[world.startIdx]);g.fillStyle='#d9261c';g.fillRect(p[0]-7,p[1]-7,14,14);mapBg=c}
/* pantalla del tablero */
function cabScreen(){const t=car.scr;if(!t||!mapBg)return;const c=t.image,g=c.getContext('2d'),L=LUCES[cfg.lz][1],F='"Saira Condensed",Arial';g.fillStyle='#07090c';g.fillRect(0,0,384,232);g.drawImage(mapBg,8,8,216,216);const dot=(v,k,r)=>{const q=mapF(v.x,v.z);g.beginPath();g.arc(8+q[0]*.72,8+q[1]*.72,r,0,7);g.fillStyle=k;g.fill();g.lineWidth=3;g.strokeStyle='#07090c';g.stroke()};for(const v of riv)dot(v.ph.p,'#ff6a55',7);dot(phys.p,'#ffd21f',9);
  g.textAlign='right';g.fillStyle='#fff';g.font='italic 900 82px '+F;g.fillText(Math.round(Math.abs(phys.vf||0)*3.6),372,78);g.font='700 22px '+F;g.fillStyle=L;g.fillText('km/h',372,102);g.font='italic 900 66px '+F;g.fillStyle='#ffd21f';g.fillText(phys.rev?'R':state=='menu'?'N':phys.gear,372,166);g.font='700 28px '+F;g.fillStyle='#fff';g.fillText(state=='race'&&riv.length?pos+'.º de '+(riv.length+1):state=='race'&&cfg.mode=='saltos'?score+' pts':spec().name,372,212,150);t.needsUpdate=true}
function hud(){if(state!='race')return;$('kmh').textContent=Math.round(Math.abs(phys.vf||0)*3.6);$('gear').textContent=phys.rev?'R':phys.gear;const p=phys.rpm/8000;$('rpm').style.width=Math.min(100,p*100)+'%';$('rpm').className=p>.9?'red':'';
  if(time-hudT<.05)return;hudT=time;const g=$('map').getContext('2d');g.clearRect(0,0,300,300);g.drawImage(mapBg,0,0);const dot=(v,c)=>{const q=mapF(v.x,v.z);g.beginPath();g.arc(q[0],q[1],11,0,7);g.fillStyle=c;g.fill();g.lineWidth=4;g.strokeStyle='#14161a';g.stroke()};if(arena())for(const s of Z.sp)if(s.on){const q=mapF(s.x,s.z);g.fillStyle={gun:'#ff9a3c',fr:'#ff4a3a',ab:'#5aa8ff',rep:'#5dff7a'}[kindOf(s.id)];g.fillRect(q[0]-7,q[1]-7,14,14)}for(const v of riv)if(!v.out&&!v.dead)dot(v.ph.p,'#ff6a55');if(ghost?.group.visible)dot(ghost.group.position,'#c9d2da');dot(phys.p,'#ffd21f')}

/* ---------- menú ---------- */
function ui(){
  const T=['car','mod','cab','stage','shop','opt'];T.forEach(t=>$('t-'+t).onclick=()=>{tab=t;if(t=='shop'){shopUI();pickIt(selI,true)}else Expo.hide();lookA=lookE=0;cut=true;root.classList.toggle('cabtab',t=='cab');T.forEach(u=>{$('t-'+u).setAttribute('aria-selected',u==t);$('p-'+u).hidden=u!=t})});
  const opts=(id,l,key,val,fn)=>{$(id).replaceChildren(...l.map((x,i)=>{const b=document.createElement('button');b.append(...[].concat(x));const v=val(i);b.dataset.v=v;b.onclick=()=>{if(cfg[key]===v)return;cfg[key]=v;save();fn&&fn();refresh()};return b}));$(id).dataset.key=key};
  const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e},paint=()=>car.look(look());
  for(const c of['c1','c2']){opts(c,PAINTS.map(()=>''),c,i=>i,paint);[...$(c).children].forEach((b,i)=>{b.style.background=PAINTS[i][1];b.setAttribute('aria-label',PAINTS[i][0]);b.title=PAINTS[i][0]})}
  opts('liv',LIVERIES,'liv',i=>i,paint);opts('fin',FINISH.map(f=>f[0]),'fin',i=>i,paint);
  const mo=Object.keys(MODE);opts('mode',Object.values(MODE),'mode',i=>mo[i],()=>{let re=false;if(cfg.mode=='rally'&&!CLASICAS.includes(cfg.stage))cfg.stage='bosque';if(isAr()){re=true}if(cfg.mode=='saltos'){if(!spec().x4){cfg.car=CARS.findIndex(c=>c.x4);newCar()}if(!stage().jump){cfg.stage='parque';re=true}}save();if(re||skey(stage())!=skey(world.st))loadStage().then(toMenu);else setMood()});
  // calcomanía con imagen propia: se queda en este navegador
  const setImg=(url,keep)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,768/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round((i.naturalWidth||512)*k)),h=Math.max(1,Math.round((i.naturalHeight||512)*k)),t=canvasTex(w,h,g=>g.drawImage(i,0,0,w,h));t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;img?.tex.dispose();img={tex:t,asp:w/h};const u=t.image.toDataURL('image/webp',.88);$('imv').src=u;if(!keep)store.set('img',u);$('imx').hidden=$('imo').hidden=false;$('ime').textContent='';paint();ok()};i.onerror=no;i.src=url});
  $('imf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),bad=()=>$('ime').textContent='No se pudo abrir ese archivo. Prueba con una imagen PNG o JPG.';setImg(u).catch(()=>{const r=new FileReader();r.onload=()=>setImg(r.result).catch(bad);r.onerror=bad;r.readAsDataURL(f)}).finally(()=>URL.revokeObjectURL(u))};
  $('imx').onclick=()=>{img?.tex.dispose();img=null;store.set('img','');$('imx').hidden=$('imo').hidden=true;paint()};$('ims').value=cfg.ims;$('ims').oninput=e=>{cfg.ims=+e.target.value;save();paint()};
  const picOn=()=>{$('pix').hidden=!pic};$('pif').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const rd=new FileReader(),bad=()=>$('pie').textContent='No se pudo abrir ese archivo. Prueba con una imagen PNG o JPG.';rd.onerror=bad;rd.onload=()=>setPic(rd.result).catch(bad);rd.readAsDataURL(f)};
  const setPic=(url,keep)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,512/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round((i.naturalWidth||512)*k)),h=Math.max(1,Math.round((i.naturalHeight||512)*k)),t=canvasTex(w,h,g=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(i,0,0,w,h)});pic?.tex.dispose();pic={tex:t,asp:w/h};if(!keep){store.set('pic',t.image.toDataURL('image/webp',.88));if(!cfg.cin.includes('fot')){cfg.cin=[...cfg.cin,'fot'];save()}}$('pie').textContent='';picOn();newCar();refresh();ok()};i.onerror=no;i.src=url});
  $('pix').onclick=()=>{pic?.tex.dispose();pic=null;store.set('pic','');picOn();newCar()};{const o=store.get('pic','');if(o)setPic(o,true).catch(()=>{})}
  opts('cis',SEATS.map(x=>x[0]),'cis',i=>i,()=>cut=true);opts('cit',TAPIZ.map(()=>''),'cit',i=>i,()=>newCar());[...$('cit').children].forEach((b,i)=>{b.style.background=TAPIZ[i][1];b.setAttribute('aria-label',TAPIZ[i][0]);b.title=TAPIZ[i][0]});
  $('cin').replaceChildren(...CABIN.map(([k,n])=>{const b=el('button',n);b.dataset.v=k;b.onclick=()=>{cfg.cin=cfg.cin.includes(k)?cfg.cin.filter(x=>x!=k):[...cfg.cin,k];save();newCar();refresh()};return b}));
  opts('imp',LUGAR,'imp',i=>i,paint);const old=store.get('img','');if(old)setImg(old,true).catch(()=>{});
  const re=()=>{newCar()};opts('dec',DECALS,'dec',i=>i,paint);shopUI();opts('lz',LUCES.map(()=>''),'lz',i=>i,re);[...$('lz').children].forEach((b,i)=>{b.style.background=LUCES[i][1];b.setAttribute('aria-label',LUCES[i][0]);b.title=LUCES[i][0]});
  opts('eng',ENGINES.map(e=>[el('b',e.n),el('span',e.d)]),'eng',i=>i,re);opts('rin',RIMS,'rin',i=>i,re);
  const svg=i=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','-100 -100 200 200');e.innerHTML=wheelArt(i);return e};
  opts('vln',WHEELS.map((n,i)=>[svg(i),n]),'vln',i=>i,()=>{gear();re()});opts('ped',PEDALS.map((n,i)=>{const d=el('i','');d.dataset.ped=i;return[d,n]}),'ped',i=>i,()=>{gear();re()});
  $('acc').replaceChildren(...ACCS.map(([k,n])=>{const b=el('button',n);b.dataset.v=k;b.onclick=()=>{cfg.acc=cfg.acc.includes(k)?cfg.acc.filter(x=>x!=k):[...cfg.acc,k];save();re();refresh()};return b}));gear();
  opts('dif',DIF.map(d=>d[0]),'dif',i=>i);
  opts('stage',STAGES.map(s=>[el('b',s.name),el('span',s.desc)]),'stage',i=>STAGES[i].id,()=>loadStage().then(toMenu));
  const mk=Object.keys(MOODS);opts('mood',mk.map(k=>MOODS[k].name),'mood',i=>mk[i],()=>{setMood();placeCar()});
  const qk=Object.keys(QUAL);opts('qual',qk.map(k=>QUAL[k].name),'q',i=>qk[i],()=>{setQ();loadStage().then(toMenu)});
  const mv=d=>{do cfg.car=(cfg.car+d+CARS.length)%CARS.length;while(cfg.mode=='saltos'&&!spec().x4);save();newCar();refresh()};$('carPrev').onclick=()=>mv(-1);$('carNext').onclick=()=>mv(1);
  $('num').value=cfg.num;$('num').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'');cfg.num=e.target.value;save();paint()};
  $('rnd').onclick=()=>{const R=n=>Math.random()*n|0;cfg.c1=R(12);do cfg.c2=R(12);while(cfg.c2==cfg.c1);cfg.liv=R(6);cfg.fin=R(4);cfg.dec=R(7);cfg.lz=R(6);cfg.rin=R(5);cfg.vln=R(5);cfg.ped=R(4);cfg.acc=ACCS.map(a=>a[0]).filter(()=>Math.random()<.4);cfg.num=''+(1+R(99));$('num').value=cfg.num;save();newCar();refresh()};
  $('vol').value=snd.vol;$('vol').oninput=e=>{snd.setVol(+e.target.value);$('snd').textContent=snd.vol>0?'Sonido':'Silencio'};$('voz').checked=snd.voice;$('voz').onchange=e=>{snd.voice=e.target.checked;store.set('voz',snd.voice)};
  for(const[i,k]of[['mbl','mb'],['afi','afi'],['dyn','dyn'],['gho','ghost'],['aut','auto'],['slo','slo']]){$(i).checked=cfg[k];$(i).onchange=e=>{cfg[k]=e.target.checked;save();if(k=='dyn'&&!cfg.dyn){scale=ceil=1;resize()}}}
  {for(const[i,d]of[['wsn',2.2],['psn',1]]){$(i).value=cfg[i]??=d;$(i).oninput=e=>{cfg[i]=+e.target.value;save()}}$('vib').checked=cfg.vib??=true;$('vib').onchange=e=>{cfg.vib=e.target.checked;save();if(cfg.vib)PAD.rumble(.6,.6,200)};$('prst').onclick=()=>{PAD.forget();toast('Ajustes del control borrados')};$('pcal').onclick=calib}
  $('cic').onchange=e=>{cfg.cam0=e.target.checked?5:0;save();refresh()};$('mus').checked=snd.music;$('mus').onchange=e=>snd.setMusic(e.target.checked);const mute=()=>{snd.setVol(snd.vol>0?0:.7);$('vol').value=snd.vol;$('snd').textContent=snd.vol>0?'Sonido':'Silencio';$('snd').setAttribute('aria-pressed',snd.vol>0)};$('snd').textContent=snd.vol>0?'Sonido':'Silencio';$('snd').onclick=mute;$('menu').addEventListener('click',e=>{if(e.target.closest('button'))snd.tick_()});
  {const k=Object.keys(LUGARES);opts('lugar',k.map(i=>LUGARES[i].n),'lugar',i=>k[i],()=>{if(skey(stage())!=skey(world.st))loadStage().then(toMenu)})}{const k=Object.keys(ARENAS);opts('arena',k.map(i=>[el('b',ARENAS[i].n),el('span',ARENAS[i].d)]),'arena',i=>k[i],()=>loadStage().then(toMenu));const v=Object.keys(VARIA);opts('vari',v.map(i=>VARIA[i][0]),'vari',i=>v[i])}opts('cam0',CAMO.map(i=>CAMS[i]),'cam0',i=>CAMO[i]);opts('ctl',['Volante','Botones','Teclado o mando'],'ctl',i=>['volante','botones','teclado'][i],()=>setCtl(cfg.ctl));$('take').onclick=()=>startRace();$('go').onclick=play;$('demo').onclick=()=>{camMode=0;startRace(true)};$('bCam').onclick=nextCam;$('bRes').onclick=()=>sub=='run'&&!demo&&!tzBusy()&&toRoad();$('bPause').onclick=pause;$('phX').onclick=unphoto;
  for(const[i,k]of[['bFire','f'],['bAb','a']]){const b=$(i),s=v=>e=>{e.preventDefault();touchZ[k]=v;if(v)touchZ[k+'1']=1;b.classList.toggle('dn',v)};b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);s(true)(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,s(false));b.addEventListener('contextmenu',e=>e.preventDefault())}
  document.querySelectorAll('#touch button,#bNit').forEach(b=>{const k=b.dataset.k,s=v=>e=>{e.preventDefault();touch[k]=v;b.classList.toggle('on',v)};b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);s(true)(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,s(false));b.addEventListener('contextmenu',e=>e.preventDefault())});
}
/* asistente para volante y pedales */
function calib(){let w=null;const done=ok=>{$('dlg').hidden=true;if(ok)toast('Volante configurado')},show=(t,i,n,sk)=>{const p=document.createElement('p');p.textContent=t;p.className='ask';dialog('Paso '+i+' de '+n,'',[...(sk?[['Omitir',()=>{$('dlg').hidden=false;w.skip()},1]]:[]),['Cancelar',()=>w.stop(),1]]);$('dB').replaceChildren(p);document.activeElement?.blur()};w=PAD.wizard(show,done)}
/* tienda */
const howTo=()=>PAD.used?PAD.wheel?'Usa tu volante y tus pedales':'RT acelera, LT frena, stick izquierdo gira, A freno de mano':cfg.ctl=='volante'?'Gira el volante con un dedo y pisa Gas':cfg.ctl=='botones'?'Flechas para girar, Gas para acelerar':'W o ↑ acelera, A y D giran, S frena';
const coins=()=>{$('coins').textContent=wallet.s.coins+' monedas'};
const CAT=[['Coche',/Mejoras$|^Calco|^Explo/],['Armas',/equipado/],['Combate',/Armería: mejoras/],['Terror',/terror/]];let selI=SHOP[0],catI=0;
const useOf=it=>{const v=it.id;return/^i-/.test(v)?[{gun:'aG',fr:'aF',ab:'aA'}[kindOf(v.slice(2))],v.slice(2),'']:/^b\d/.test(v)?['boom',+v.slice(1),0]:/^d\d/.test(v)?['dec',+v.slice(1),0]:null};
function shopUI(){const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
  $('scat').replaceChildren(...CAT.map(([n],i)=>{const b=el('button',n);b.setAttribute('aria-pressed',i==catI);b.onclick=()=>{catI=i;shopUI();pickIt(SHOP.find(s=>CAT[i][1].test(s.g)))};return b}));
  $('shop').replaceChildren(...SHOP.filter(i=>CAT[catI][1].test(i.g)).map(it=>{const lv=wallet.lvl(it.id),p=wallet.price(it),b=el('button','','card'),im=el('i','','th'),pr=el('em',p==null?(it.use?'Lleno':'Tuyo'):p+'');if(lv)b.classList.add('own');if(p!=null&&p>wallet.s.coins)pr.className='no';
    if(!Expo.thumb(it,u=>im.style.backgroundImage=`url(${u})`))im.classList.add('d'+it.id.slice(1));b.append(im,el('b',it.n),pr);if(lv&&(it.use||it.p.length>1))b.append(el('u',it.use?'×'+lv:lv+'/'+it.p.length));b.dataset.i=it.id;b.setAttribute('aria-pressed',it===selI);b.onclick=()=>pickIt(it);return b}));coins()}
function pickIt(it,keep){selI=it;const lv=wallet.lvl(it.id),p=wallet.price(it),u=useOf(it),on=u&&cfg[u[0]]===u[1];for(const b of $('shop').children)b.setAttribute('aria-pressed',b.dataset.i==it.id);$('seln').textContent=it.n;$('seld').textContent=it.d+(it.p.length>1?' Nivel '+lv+' de '+it.p.length+'.':it.use&&lv?' Llevas '+lv+'.':'');
  const b=$('selb');b.textContent=p==null?(it.use?'Lleno':lv&&it.p.length>1?'Al máximo':'Ya es tuyo'):p>wallet.s.coins?'Te faltan '+(p-wallet.s.coins):(it.p.length>1&&lv?'Mejorar por ':'Comprar por ')+p;b.disabled=p==null||p>wallet.s.coins;
  b.onclick=()=>{if(!wallet.buy(it))return;snd.beep(1180,.1);setTimeout(()=>snd.beep(1570,.16),80);specK=-1;if(u){cfg[u[0]]=u[1];save()}if(/^(motor|grip)$/.test(it.id)){const o=Expo.id;Expo.hide();newCar();if(o)Expo.show(o)}shopUI();pickIt(it,true);refresh()};
  $('selu').hidden=!u||!lv;$('selu').textContent=on?'Quitar':'Usar';$('selu').onclick=()=>{cfg[u[0]]=on?u[2]:u[1];save();if(u[0]=='dec')car.look({...look(),dec:u[1]});pickIt(it,true);refresh()};
  if(tab=='shop'&&state=='menu'&&(!keep||Expo.id!=it.id))Expo.show(it.id)}
/* diseños de volante para el control en pantalla */
function wheelArt(i){const L=LUCES[cfg.lz][1],rim=(a,b,w=17)=>`<circle r="82" fill="none" stroke="#14161a" stroke-width="26"/><circle r="82" fill="none" stroke="${a}" stroke-width="${w}"/>`,hub=(a,b)=>`<circle r="30" fill="#14161a"/><circle r="22" fill="${a}"/><path d="M-9 8 0-11 9 8" fill="none" stroke="${b}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`,sp=(d,a,w=9)=>`<path d="${d}" stroke="#14161a" stroke-width="${w+13}" fill="none"/><path d="${d}" stroke="${a}" stroke-width="${w}" fill="none"/>`,hit='<circle r="99" fill="transparent"/>';
  return hit+[()=>rim('#3a3f46')+'<path d="M-13-82h26" stroke="#ffd21f" stroke-width="19"/>'+sp('M-72 4H72M0 0V72','#8a9199')+hub('#ffd21f','#14161a'),
   ()=>{const d='M-58 62A85 85 0 1 1 58 62Z';return`<path d="${d}" fill="none" stroke="#14161a" stroke-width="27" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#2b2d32" stroke-width="18" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#6b7078" stroke-width="2" stroke-dasharray="5 6"/><path d="M-10-85h20" stroke="#ffd21f" stroke-width="20"/>`+sp('M-74 0H74M0 0V56','#d9261c',13)+hub('#d9261c','#fff')},
   ()=>{const d='M-84-40Q-84-56-68-56H-40M40-56H68Q84-56 84-40V40Q84 58 66 58H-66Q-84 58-84 40V-40';return`<path d="${d}" fill="none" stroke="#14161a" stroke-width="29" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3a3f46" stroke-width="20" stroke-linecap="round"/><rect x="-62" y="-34" width="124" height="68" rx="12" fill="#14161a"/><rect x="-30" y="-24" width="60" height="26" rx="4" fill="${L}"/>`+[['-46','-14','#d9261c'],['46','-14','#6dff2e'],['-46','14','#ffd21f'],['46','14','#19b3ff'],['-14','18','#c9ced4'],['14','18','#c9ced4']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join('')},
   ()=>rim('#8a4c20',0,18)+'<circle r="86" fill="none" stroke="#b8713a" stroke-width="4"/>'+sp('M0 0V-72M0 0 62 36M0 0-62 36','#d9dde1',11)+['M0-26V-56','M22 13 48 28','M-22 13-48 28'].map(d=>`<path d="${d}" stroke="#14161a" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round"/>`).join('')+hub('#d9dde1','#8a4c20'),
   ()=>rim('#1c1f25')+`<circle r="82" fill="none" stroke="${L}" stroke-width="5"/><path d="M-13-82h26" stroke="#fff" stroke-width="8"/>`+sp('M-72 4H72M0 0V72',L,4)+hub(L,'#14161a')][i]()}
/* equipo de salida para la arena: solo lo que ya compraste */
function equip(){const box=$('eqb'),el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e},L=[];for(const[k,t,o]of[['aG','Arma de salida',GUNS],['aF','Defensa de salida',FRONTS],['aA','Habilidad de salida',ABIL]]){const own=Object.keys(o).filter(i=>wallet.lvl('i-'+i));if(!own.length)continue;const c=el('div','');c.className='chips';for(const i of['',...own]){const b=el('button',i?o[i].n:'Nada');b.setAttribute('aria-pressed',(cfg[k]||'')==i);b.onclick=()=>{cfg[k]=i;save();refresh()};c.append(b)}L.push(el('h3',t),c)}
  const bo=[0,1,2].filter(i=>!i||wallet.lvl('b'+i));if(bo.length>1){const c=el('div','');c.className='chips';for(const i of bo){const b=el('button',['Fuego','Confeti','Neón'][i]);b.setAttribute('aria-pressed',cfg.boom==i);b.onclick=()=>{cfg.boom=i;save();refresh()};c.append(b)}L.push(el('h3','Explosiones'),c)}
  if(!L.length)L.push(Object.assign(el('p','En la Tienda puedes comprar armas y habilidades para empezar equipado.'),{className:'hint'}));box.replaceChildren(...L)}
function gear(){$('wheel').innerHTML=wheelArt(cfg.vln);root.dataset.pd=cfg.ped;root.style.setProperty('--lz',LUCES[cfg.lz][1]);const L=C3().copy(hex(LUCES[cfg.lz][1])),hit='<circle r="99" fill="transparent"/>',im=u=>hit+`<image href="${u}" x="-102" y="-102" width="204" height="204"/>`,lz=cfg.lz,face=[0,0,-1];
  [...$('vln').children].forEach((b,i)=>Expo.want('v'+i+'-'+lz,()=>Expo.snap(Gear.wheel(i,L),i==cfg.vln?420:300,face,.98,1),u=>{if(lz!=cfg.lz)return;b.firstChild.innerHTML=im(u);if(i==cfg.vln)$('wheel').innerHTML=im(u)},i==cfg.vln));
  [...$('ped').children].forEach((b,i)=>Expo.want('p'+i+'-'+lz,()=>Expo.snap(Gear.pedal(i,0,L),240,[0,.12,-1],1,1),u=>{if(lz==cfg.lz)b.firstChild.style.setProperty('background-image',`url(${u})`,'important')}));
  for(const k of[0,1])Expo.want('q'+k+cfg.ped+'-'+lz,()=>Expo.snap(Gear.pedal(cfg.ped,k,L),300,[0,.05,-1],1,1),u=>{root.style.setProperty(k?'--pb':'--pg',`url(${u})`);if(k)root.classList.add('px')},1)}
function refresh(){gear();$('cic').checked=cfg.cam0==5;for(const b of $('cin').children)b.setAttribute('aria-pressed',cfg.cin.includes(b.dataset.v));for(const b of $('acc').children)b.setAttribute('aria-pressed',cfg.acc.includes(b.dataset.v));$('difb').hidden=!/carrera|power|arena|bomba/.test(cfg.mode);$('arb').hidden=!isAr();$('varb').hidden=$('eqb').hidden=$('afb').hidden=isBo();equip();$('varh').textContent=VARIA[cfg.vari][1];$('modeh').textContent={rally:'El rally de siempre: tú solo contra el reloj, con copiloto, lomas y vados.',terror:LUGARES[cfg.lugar].d+' Solo en primera persona.',carrera:'Tú contra '+(cfg.q=='baja'?3:5)+' rivales. Gana el primero en llegar.',crono:'Tú contra el reloj y tu fantasma.',power:'Carrera contra '+(cfg.q=='baja'?3:5)+' rivales con cajas sorpresa: misiles, escudos, turbo, minas, aceite y rayos.',arena:'Destruye coches enemigos con lo que recojas: armas, picos, sierras y habilidades.',bomba:'Alguien trae la bomba. Chócale a otro para pasarla antes de que explote. Gana el último en pie.',saltos:'Dos minutos y medio para sumar puntos con rampas, aros y piruetas en 4x4.'}[cfg.mode];$('lugb').hidden=cfg.mode!='terror';[...$('stage').children].forEach((b,i)=>b.hidden=cfg.mode=='saltos'&&!STAGES[i].jump||cfg.mode=='rally'&&!CLASICAS.includes(STAGES[i].id));for(const i of['stage','mood'])$(i).hidden=$(i).previousElementSibling.hidden=cfg.mode=='terror'||i=='stage'&&isAr();[...$('dec').children].forEach((b,i)=>b.hidden=i>6&&!wallet.lvl('d'+i));coins();
  for(const i of['cis','cit','imp','dec','lz','eng','rin','vln','ped','mode','dif','c1','c2','liv','fin','stage','mood','qual','ctl','cam0','lugar','arena','vari'])for(const b of $(i).children)b.setAttribute('aria-pressed',b.dataset.v==String(cfg[$(i).dataset.key]));
  const s=spec();$('carName').textContent=s.name;$('carDesc').textContent=s.desc+(s.x4?' Todoterreno.':' Tracción '+(s.drive=='4x4'?'4x4.':'trasera.'));$('stats').replaceChildren(...['Potencia','Agarre','Agilidad'].map((n,i)=>{const d=document.createElement('div'),v=document.createElement('i');d.append(n,v);v.style.setProperty('--v',s.stat[i]*10+'%');return d}));
  const b=store.get(gkey(),null),m=medals();const wn=store.get('win.'+cfg.stage,0);$('rec').textContent=isAr()?`${(w=>w?'Ya ganaste aquí en '+DIF[w-1][0].toLowerCase()+'.':cfg.vari=='sin'&&!isBo()?'':'Aún no ganas en esta arena.')(store.get('arenaw.'+(isBo()?'bomba':cfg.vari)+'.'+cfg.arena,0))} Tu récord: ${store.get('arena.'+(isBo()?'bomba':cfg.vari)+'.'+cfg.arena,0)} puntos.`:cfg.mode=='terror'?`${store.get(cfg.lugar=='bosque'?'terror':'terror.'+cfg.lugar,0)?'Ya lograste salir una vez.':'Nadie ha salido todavía.'}`:/carrera|power/.test(cfg.mode)?`${(world.track.len*(world.st.laps||1)/1000).toFixed(1)} km. ${wn?'Ya ganaste en '+DIF[wn-1][0].toLowerCase()+'.':'Aún no ganas aquí.'}`:cfg.mode=='saltos'?`Oro con ${JGOLD[0]} puntos. Tu récord: ${store.get('jam.'+cfg.stage,0)}.`:`${(world.track.len/1000).toFixed(1)} km. Oro en ${fmt(m[0])}, plata en ${fmt(m[1])}, bronce en ${fmt(m[2])}. ${b?'Tu mejor marca: '+fmt(b.t)+'.':'Aún sin marca propia.'}`;
  $('qhint').textContent={baja:'Para celulares y gráficas integradas: sin oclusión ambiental ni motion blur, pero con bordes suavizados.',media:'Todos los efectos con menos muestras.',alta:'Recomendada para gráficas dedicadas.',ultra:'Sombras de 4096, reflejos y volumétrica al máximo.'}[cfg.q]}

window.grava={get Z(){return Z},touchZ,get tz(){return tz},wallet,get fuel(){return fuel},get scene(){return scene},get spot(){return spot},get world(){return world},get phys(){return phys},get car(){return car},get post(){return post},get r(){return r},get cam(){return cam},cfg,startRace,toMenu,frame,CARS,
  set(o){Object.assign(cfg,o)},reload:()=>loadStage().then(toMenu),setMood,newCar,setQ,get state(){return[state,sub,raceT,prog,idx]},set camMode(v){camMode=v},get wheel(){return wheelA},get inp(){return inp},get demo(){return demo},get riv(){return riv},get ts(){return ts},get score(){return score},get air(){return air},get tier(){return[tier,scale]},set dirt(v){dirt=v},set ap(v){ap=v},get pos(){return pos},get rings(){return rings},orbit,
  sim(ci,skill,rain,ri=0){const p=new CarPhysics(CARS[ci],world,{rain}),T=world.routes[ri],pw=[];let i=T.w(world.startIdx-6),pr=-6,t=0,re=0,mx=0,off=0,air=0,hits={};p.locked=false;p.place(i);const tr=[];
    while(pr<T.n&&t<400){p.step(autopilot(p,world,i,skill,T));t+=DT;const n=T.nearest(p.p.x,p.p.z,i,12);let d=n-i;if(d>T.n/2)d-=T.n;if(d<-T.n/2)d+=T.n;pr+=d;i=n;mx=Math.max(mx,p.speed);air=Math.max(air,p.air);const la=Math.abs(world.latAt(p.p.x,p.p.z));off=la>14||p.speed<1&&t>3?off+DT:0;for(const h of p.hits)hits[h[0]]=(hits[h[0]]||0)+1;p.hits.length=0;if(p.bad||p.flip>1||off>3){re++;tr.push([Math.round(pr),+la.toFixed(1),p.bad?'nan':p.flip>1?'vuelco':'fuera']);p.bad=false;p.placeAt(T.x[i],T.z[i],Math.atan2(T.tx[i],T.tz[i]));off=0;t+=2}}
    return{t:+t.toFixed(1),pr,re,mx:+(mx*3.6).toFixed(0),air:+air.toFixed(2),hits,tr}}};
boot();
}
