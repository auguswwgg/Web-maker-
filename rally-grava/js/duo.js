'use strict';
/* Dos jugadores en la misma pantalla: segundo coche, segunda cámara, controles de cada quien y marcadores.
   El coche del Jugador 2 vive en la lista de rivales (p2:1), así que choca, levanta polvo y sale en el mapa como los demás */
class Duo{
  constructor(G){this.G=G;this.cam=new THREE.PerspectiveCamera(62,1,.15,2600);this.wins=[0,0];this.p=V3();this.q=new THREE.Quaternion();this.cD=V3(0,0,1);this.cP=V3();this.st=[0,0];this.old=[{},{}];this.t=[{},{}];this.k={};this.fin=[0,0];
    const h=this.el=document.getElementById('duo');h.replaceChildren();this.ui=[0,1].map(i=>{const e=document.createElement('div');e.className='dp p'+(i+1);e.innerHTML='<div class="dh"><em></em><b></b><i></i></div><div class="ds"><b>0</b><span>km/h</span><em>1</em></div><p></p><div class="dt"><button data-k="l" aria-label="Izquierda">‹</button><button data-k="r" aria-label="Derecha">›</button><button data-k="b">Freno</button></div>';h.append(e);
      for(const b of e.querySelectorAll('button')){const s=v=>x=>{x.preventDefault();this.t[i][b.dataset.k]=v;b.classList.toggle('on',v)};b.addEventListener('pointerdown',x=>{b.setPointerCapture(x.pointerId);s(true)(x)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,s(false));b.addEventListener('contextmenu',x=>x.preventDefault())}
      const $=q=>e.querySelector(q);return{e,pos:$('.dh em'),nm:$('.dh b'),inf:$('.dh i'),v:$('.ds b'),g:$('.ds em'),msg:$('p'),mT:0}});this.ui[0].nm.textContent='Jugador 1';this.ui[1].nm.textContent='Jugador 2'}
  /* pantalla partida: arriba y abajo, o lado a lado si cabe */
  side(){return this.G.cfg.lay=='v'&&innerWidth>innerHeight}
  rect(i,W,H){return this.side()?[i*W/2,0,W/2,H]:[0,(1-i)*H/2,W,H/2]} // origen abajo a la izquierda, como WebGL
  start(v){this.v=v;this.fin=[0,0];this.endT=0;this.mode=0;this.shake=0;this.off=[0,0];this.old=[{},{}];this.t=[{},{}];this.st=[0,0];this.pose(1);this.snap();
    const n=this.pads();for(const i of[0,1])this.msg(i,this.G.touch()?'Acelera solo: tú giras y frenas':n[i]?'Control: gatillos y stick, A freno de mano, B volver':i?'Flechas para manejar, Enter freno de mano, punto (.) volver':'W A S D para manejar, Espacio freno de mano, R volver',9)}
  msg(i,t,s=2.5){const u=this.ui[i];u.msg.textContent=t;u.msg.className='on';u.mT=s}
  /* un control: es del Jugador 2. Dos controles: uno para cada quien */
  pads(){let L=[];try{L=[...navigator.getGamepads?.()||[]].filter(g=>g&&g.connected)}catch(e){}return L.length>1?[L[0],L[1]]:[null,L[0]||null]}
  read(i,dt,keys){const k=(...a)=>a.some(x=>keys[x]),t=this.t[i],tc=this.G.touch(),K=i?[k('ArrowLeft'),k('ArrowRight'),k('ArrowUp'),k('ArrowDown'),k('Enter','Numpad0','NumpadEnter')]:[k('KeyA'),k('KeyD'),k('KeyW'),k('KeyS'),k('Space')];
    const s=(K[0]||t.l?1:0)-(K[1]||t.r?1:0),r=dt*(s?4.2:7);this.st[i]+=clamp(s-this.st[i],-r,r);const o={steer:this.st[i],thr:K[2]?1:0,brk:K[3]||t.b?1:0,hb:K[4]?1:0},g=this.pads()[i];
    if(g){const p=PAD.raw(g,this.old[i],dt,this.G.cfg);if(p.steer)o.steer=p.steer;o.thr=Math.max(o.thr,p.thr);o.brk=Math.max(o.brk,p.brk);o.hb=Math.max(o.hb,p.hb);for(const a of p.down)a=='res'?this.G.reset(i):a=='cam'?this.G.nextCam(i):a=='pause'?this.G.pause():0}
    if(tc&&!o.brk&&!g)o.thr=1;return this.fin[i]?{steer:o.steer*.6,thr:0,brk:(i?this.v.ph:this.G.ph()).speed>3?.6:0,hb:(i?this.v.ph:this.G.ph()).speed>3?0:1}:o}
  pose(a){const v=this.v;this.p.lerpVectors(v.p0,v.ph.p,a);this.q.slerpQuaternions(v.q0,v.ph.q,a)}
  snap(){const f=this.cD.set(0,0,1).applyQuaternion(this.v.ph.q);f.y=0;f.normalize();this.cP.copy(this.v.ph.p).addScaledVector(f,-6.1).add(V3(0,2.3,0));this.G.cut()}
  /* misma cámara de persecución del juego, para el Jugador 2 */
  lens(dt,W,cut,time){const c=this.cam,p=this.p,ph=this.v.ph,S=ph.S,f0=V3(0,0,1).applyQuaternion(this.q),up=V3(0,1,0).applyQuaternion(this.q);let fov;c.up.set(0,1,0);
    if(this.mode==2){let hy=0;for(let z=.5;z<1.7;z+=.2)hy=Math.max(hy,this.v.m.geo.userData.f(z,3)-(z-.62)*.12);const o=V3(0,hy+.2-ph.cg,.62).applyQuaternion(this.q);c.position.copy(p).add(o);c.up.copy(up);c.lookAt(p.clone().add(o).addScaledVector(f0,10).addScaledVector(up,-.5));fov=74}
    else{const v=V3(ph.v.x,0,ph.v.z),sp=v.length(),f=V3(f0.x,0,f0.z).normalize(),D=this.cD,P=this.cP;if(ph.onGround===0&&sp>4)f.copy(v).divideScalar(sp);else if(sp>4&&ph.vf>0)f.lerp(v.divideScalar(sp),.3*smooth(4,12,sp)).normalize();const a=Math.atan2(D.x,D.z);let d=Math.atan2(f.x,f.z)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const n=a+d*(1-Math.exp(-dt*7.5));D.set(Math.sin(n),0,Math.cos(n));
      const far=((this.mode==1?8.8:6.1)+(S.cam||0)*2)*(c.aspect<1?1.3:1),h=(this.mode==1?3.1:2.15)+(S.lift||0)*2+(S.cam||0),ty=p.y+h;P.x=p.x-D.x*far;P.z=p.z-D.z*far;P.y+=(ty-P.y)*(1-Math.exp(-dt*11));P.y=Math.max(clamp(P.y,ty-.9,ty+.9),W.ground(P.x,P.z)+.7);c.position.copy(P);c.lookAt(p.x+D.x*2,p.y+.75,p.z+D.z*2);fov=60+smooth(8,50,sp)*20}
    if(!this.G.calm){this.shake*=Math.exp(-dt*5);const a=this.shake*.05+Math.min(ph.speed,45)*.00006;c.rotateX(W.noise(time*17,31)*a);c.rotateZ(W.noise(51,time*15)*a)}
    if(c.aspect<1)fov=Math.min(fov*1.22,96);c.fov+=(fov-c.fov)*(cut?1:1-Math.exp(-dt*5));c.updateProjectionMatrix();c.updateMatrixWorld()}
  hits(snd){const h=this.v.ph.hits;for(const[k,f]of h)if(f>.12){snd.hit(f*.7);this.shake=Math.max(this.shake,this.G.calm?f*.2:f*(k=='aterriza'?1.5:1));if(k=='aterriza'&&f>.45)snd.burst(160,.5*f,.5)}h.length=0}
  /* motor del Jugador 2, cargado a la derecha */
  sound(snd,on){const A=snd.ctx;if(!A)return;if(!this.en){if(!on)return;const g=A.createGain(),l=A.createBiquadFilter();g.gain.value=0;l.type='lowpass';this.os=[1,.5].map((k,i)=>{const o=A.createOscillator(),q=A.createGain();o.type='sawtooth';q.gain.value=i?.5:.35;o.connect(q).connect(l);o.start();return{o,k}});l.connect(g);if(A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=.7;g.connect(p).connect(snd.out)}else g.connect(snd.out);this.en=g;this.lp=l}
    const t=A.currentTime,p=this.v?.ph;if(!on||!p){this.en.gain.setTargetAtTime(0,t,.08);return}for(const o of this.os)o.o.frequency.setTargetAtTime(p.rpm/60*2*1.12*o.k,t,.02);this.lp.frequency.setTargetAtTime(380+p.thr*2000+p.rpm*.2,t,.05);this.en.gain.setTargetAtTime(.07+p.thr*.09,t,.04)}
  hud(dt,I){for(const i of[0,1]){const u=this.ui[i],x=I[i];u.v.textContent=Math.round(x.ph.speed*3.6);u.g.textContent=x.ph.rev?'R':x.ph.gear;const s=this.fin[i]?I.fmt(this.fin[i]):x.txt;if(u.s!==s)u.inf.textContent=u.s=s;const q=x.pos+'.º';if(u.q!==q){u.pos.textContent=u.q=q;u.e.classList.toggle('w',x.pos==1)}if(u.mT>0&&(u.mT-=dt)<=0)u.msg.className=''}}
}
