'use strict';
/* Pasar la bomba: quien la trae la contagia al tocar otro coche; cuando se acaba la mecha, vuela. Queda uno */
const BABIL=['tur','tur','tur','cub','sal','ace','ond','emp'];
Object.assign(Combat.prototype,{
  bSetup(){const G=this.G;for(const v of G.riv){v.team=v.n+1;v.kills=0;this.spawn(v,{hp:100,gun:''});v.inv=0}
    for(let i=0;i<9;i++){const[x,z]=this.place(0);this.sp.push(this.spot(x,z,this.roll()))}
    this.bo={f:null,t:0,mx:1,cool:0,wait:1.6,fly:0,from:V3(),last:null,tick:0};this.pass=this.all_=0;this.safe=0;this.place_=0;this.round=0;
    if(!this.bomb){this.bomb=new THREE.Mesh(Arms.geo('bom'),this.amat);this.bomb.castShadow=true;this.bomb.userData.dyn=1;this.root.add(this.bomb)}this.bomb.visible=false},
  bAlive(){return this.all().filter(f=>!f.dead&&!f.out)},
  bGive(f,from){const b=this.bo,G=this.G;b.from.copy(from?from.ph.p:f.ph.p).y+=from?1.6:9;b.fly=0;b.last=from||null;b.f=f;b.cool=.9;f.tt=0;if(from)this.all_++;
    if(from){b.t=Math.max(b.t,3.2);if(from.me){this.pass++;this.score+=100;this.kills++;G.trick('¡Se la pasaste a '+f.name+'!','+100');PAD.kick(.8)}this.sfx('ram',f.ph.p)}
    if(f.me){this.hurt=.7;G.trick('¡Tienes la bomba!','Choca con alguien para pasarla');G.shake(.5);this.sfx('aviso');PAD.kick(1)}else if(f.p2)this.tell(f,'¡Tienes la bomba!','Choca con alguien');else if(!from||!from.me)G.trick(f.name+' tiene la bomba','')},
  /* contacto entre dos coches */
  bTouch(a,b){const B=this.bo;if(!B?.f||B.cool>0||B.fly<1||this.ended)return;const f=B.f===a?b:B.f===b?a:null;if(!f||f.dead||f.out)return;const g=B.f;if(f.sh>0){f.sh=0;B.cool=.8;g.ph.v.multiplyScalar(.5);this.sfx('emp',f.ph.p);if(f.me)this.G.trick('El escudo la rechazó','');return}
    f.st=.35;g.inv=1;this.bGive(f,g);this.spark(f.ph.p,16);g.ph.v.addScaledVector(g.ph.t.fw,2)},
  bRules(dt){const G=this.G,B=this.bo,me=this.me,L=this.bAlive(),R=Math.random;if(this.ended)return;
    if(!me.dead&&B.f&&B.f!==me){this.safe+=dt;this.score+=dt*5}
    if(this.p2&&(me.dead>2.4||this.p2.dead>2.4||this.p2.out)){const a=!me.dead,b=!this.p2.dead&&!this.p2.out;this.winF=a&&!b?me:b&&!a?this.p2:null;this.done(a);return}if(me.dead&&!this.p2){if(me.dead>2.6)this.done(false);return}
    if(L.length<2){this.winF=L[0];this.score+=600;this.done(true);return}
    if(!B.f){if((B.wait-=dt)<=0){this.round++;const C=L.filter(f=>f!==this.lastB&&(this.round>1||!f.me));const f=C[R()*C.length|0]||L[0];this.lastB=f;B.mx=B.t=Math.max(13,25-this.round*2);this.bGive(f);G.snd.beep(660,.15)}return}
    B.cool-=dt;B.fly=Math.min(1,B.fly+dt*(B.last?4.5:1.6));if(B.fly<1)return;B.t-=dt;
    const f=B.f,p=f.ph.p,w=f.ph.t.fw;for(const o of L)if(o!==f){const dx=o.ph.p.x-p.x,dz=o.ph.p.z-p.z,a=Math.abs(dx*w.x+dz*w.z),s=Math.abs(dx*w.z-dz*w.x);if(a<4.55&&s<2.15&&Math.abs(o.ph.p.y-p.y)<1.7){this.bTouch(f,o);break}}
    if((B.tick-=dt)<0){B.tick=clamp(B.t/B.mx*.95,.13,.8);const v=this.p2?.7:clamp(1.1-G.cam.position.distanceTo(p)/70,.12,1);G.snd.burst(B.t<4?2600:1700,.32*v,.045,'bandpass');if(f.me)PAD.kick(B.t<4?.55:.22)}
    if(R()<dt*60){const q=this.bTip();G.emit(q.x,q.y,q.z,(R()-.5)*3+f.ph.v.x*.8,1+R()*3,(R()-.5)*3+f.ph.v.z*.8,.03+R()*.03,0,.25+R()*.25,C3(10,5.5,1.4),1,2,8,.4)}
    if(B.t<=0){B.f=null;B.wait=2.6;this.bomb.visible=false;f.by=null;this.place_=L.length;this.kill(f);this.boom(p.clone(),11,0,null,2.4);if(f.me)this.place_=L.length;else{this.score+=150;G.big('¡Fuera '+f.name+'!')}}},
  bTip(){return this.bomb.localToWorld(V3(.24,.98,0))},
  /* hacia dónde maneja cada rival: el portador persigue, los demás huyen o buscan cajas */
  bGoal(v){const B=this.bo,p=v.ph.p,W=this.G.world,A=W.ar;if(B.f===v){let b=null,bs=1e9;for(const o of this.bAlive())if(o!==v){const d=o.ph.p.distanceTo(p)+(o===B.last&&B.t>5?16:0)+(o.sh>0?25:0)+(o.me?[14,7,0][this.G.cfg.dif]:0);if(d<bs){bs=d;b=o}}v.tg=b;if(!b)return[0,0,40];const d=b.ph.p.distanceTo(p),l=Math.min(1,d/24);return[b.ph.p.x+b.ph.v.x*l,b.ph.p.z+b.ph.v.z*l,d]}
    v.tg=B.f;const c=B.f?.ph;if(c){const cx=c.p.x+c.v.x*.5,cz=c.p.z+c.v.z*.5,d=Math.hypot(p.x-cx,p.z-cz);if(d<36){let b=[0,0],bs=-1e9;for(let i=0;i<12;i++){const a=i*.5236,x=p.x+Math.cos(a)*18,z=p.z+Math.sin(a)*18,mx=p.x+Math.cos(a)*9,mz=p.z+Math.sin(a)*9;let s=Math.hypot(x-cx,z-cz)+Math.min(12,Math.hypot(mx-cx,mz-cz))*1.3+(Math.cos(a)*v.ph.t.fw.x+Math.sin(a)*v.ph.t.fw.z)*7;const e=W.edge(x,z);if(e>-4)s-=(e+4)*2.6;for(const o of A.obs)if(Math.hypot(o[0]-mx,o[1]-mz)<o[2]+2.5)s-=14;for(const h of A.haz)if((h.t=='lava'||h.t=='sierras')&&Math.hypot(mx,mz)<(h.r||6)+3)s-=20;if(s>bs){bs=s;b=[x,z]}}return[...b,30]}}
    let q=null,qs=60;if(!v.ab)for(const s of this.sp)if(s.on){const d=Math.hypot(s.x-p.x,s.z-p.z);if(d<qs){qs=d;q=s}}if(q)return[q.x,q.z,40];const a=v.n*1.3+this.t*.12;return[Math.cos(a)*A.R*.55,Math.sin(a)*A.R*.55,40]},
  bUse(v,a,d){if(!v.ab||v.abT>0)return;const B=this.bo,c=B.f===v,t=B.f&&!c?B.f.ph.p.distanceTo(v.ph.p):99,k=v.ab;if(k=='tur'?c?Math.abs(a)<.3&&d>8:t<18:k=='cub'?!c&&t<12:k=='sal'?!c&&t<9:k=='ace'?!c&&t<16:c?d<16&&d>5:t<13){this.use(v);v.abT=3+Math.random()*3}},
  bDraw(dt){const B=this.bo,m=this.bomb;if(!B.f){m.visible=false;return}const f=B.f,k=smooth(0,1,B.fly),S=f.m.geo.userData.f(-.4,3),to=V3(0,S+.02-f.ph.cg,-.4).applyQuaternion(f.m.group.quaternion).add(f.me?this.G.phys.p:f.ph.p);to.copy(f.m.group.localToWorld(V3(0,S+.02,-.4)));m.visible=true;m.position.lerpVectors(B.from,to,k);m.position.y+=Math.sin(k*Math.PI)*2.4;m.quaternion.copy(f.m.group.quaternion);if(k<1)m.rotateX(k*9);const hot=B.t<5?1+.12*Math.max(0,Math.sin(this.t*(6+(5-B.t)*4))):1;m.scale.setScalar(1.12*hot)},
  bHud(set){const B=this.bo,G=this.G,f=B.f,n=this.bAlive().length,mine=f===this.me;set('time',f?Math.max(0,B.t).toFixed(1):'–');set('pos','Quedan '+n);set('split',!f?'Prepárate':mine?'¡La traes tú!':'La trae '+f.name);root.classList.toggle('mine',mine);$('czF').textContent='';if(mine&&B.t<5)this.hurt=Math.max(this.hurt,.35+.25*Math.sin(this.t*7))}
});
