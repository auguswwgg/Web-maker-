'use strict';
/* Mandos y volantes de verdad (Gamepad API): conducción, menús, terror a pie, vibración y asistente de calibración */
const PAD=(()=>{
  const $=i=>document.getElementById(i),root=document.documentElement;
  const DEF={hb:0,res:1,ab:2,cam:3,nit:4,fire:5,photo:8,pause:9,back:11},
    ACT=[['hb','Freno de mano y aceptar en menús'],['res','Volver al camino y regresar en menús'],['fire','Disparar o usar objeto'],['ab','Usar habilidad'],['nit','Claxon y pestaña anterior'],['cam','Cambiar cámara'],['pause','Pausa']],
    WH=/wheel|volante|racing|driving force|\bG2[579]\b|G92[03]|\bT(80|128|150|248|300|500|818)\b|TMX|TS-?PC|fanatec|moza|simagic|simucube|cammus|drivehub/i;
  const P={g:null,on:false,used:false,wheel:false,blocked:false,cfg:null,look:[0,0],out:{steer:0,thr:0,brk:0,hb:0},maps:store.get('pad',{})};
  let H=null,cur=-1,prev=new Map(),act={},rep={},rum=0,rumT=0,st=0,wiz=null,seen={},held={};
  const save=()=>store.set('pad',P.maps),map=g=>P.maps[g.id]||null;
  P.isWheel=g=>!!g&&(map(g)?.wheel??WH.test(g.id));
  P.name=g=>{if(!g)return'';if(P.isWheel(g))return'Volante';const i=g.id;return/xbox|xinput|045e/i.test(i)?'Control de Xbox':/dualsense|0ce6/i.test(i)?'DualSense':/dualshock|054c|wireless controller/i.test(i)?'DualShock':g.mapping=='standard'?'Control':'Control sin perfil'};
  function pads(){try{P.blocked=false;const l=navigator.getGamepads?[...navigator.getGamepads()].filter(p=>p&&p.connected):[];return l}catch(e){P.blocked=true;return[]}}
  /* se queda con el último control que se movió */
  function choose(){const L=pads();if(!L.length){if(cur>=0){cur=-1;P.on=P.used=false;root.classList.remove('pad');H.lost()}P.g=null;prev.clear();return null}
    for(const g of L){const id=g.index??0,o=prev.get(id),b=g.buttons.some(b=>b.pressed),mv=o&&g.axes.some((v,i)=>Math.abs(v-o[i])>.25);prev.set(id,mv||!o?[...g.axes]:o);if((b||mv)&&cur!=id){cur=id;P.used=false}}
    let g=L.find(p=>(p.index??0)==cur);if(!g){g=L[0];cur=g.index??0;P.used=false}
    if(!P.used&&(g.buttons.some(b=>b.pressed)||g.axes.some((v,i)=>i<4&&Math.abs(v)>.5&&Math.abs(v)<1.01&&!(P.isWheel(g)&&i>0)))){P.used=true;P.on=true;for(const k in DEF)act[k]=true;P.wheel=P.isWheel(g);root.classList.add('pad');root.classList.toggle('rueda',P.wheel);hint();H.found(P.name(g),P.wheel,!!map(g)?.st)}
    P.g=g;P.wheel=P.isWheel(g);return g}
  const btn=(g,k)=>{const m=map(g)?.btn,i=m&&k in m?m[k]:P.wheel&&m?-1:DEF[k];return i>=0&&!!g.buttons[i]?.pressed},val=(g,i)=>g.buttons[i]?g.buttons[i].value||(g.buttons[i].pressed?1:0):0;
  /* pedal calibrado: eje o botón con reposo y fondo propios (sirve para pedales combinados e invertidos) */
  const pedal=(g,c)=>{if(!c)return 0;const v=c.b?val(g,c.i):g.axes[c.i];if(v===undefined)return 0;const k=c.i+(c.b?'b':'a');if(!c.b&&v===0&&!seen[k])return 0;seen[k]=1;const x=(v-c.r)/(c.f-c.r||1);return clamp((x-.04)/.92,0,1)};
  const hat=g=>{const v=g.mapping!='standard'?g.axes[9]:undefined;if(v===undefined||v>1.05||v<-1.05||v===0&&!seen.hat){return[0,0]}seen.hat=1;const a=Math.round((v+1)*3.5);return[[0,1,1,1,0,-1,-1,-1][a]||0,[-1,-1,0,1,1,1,0,-1][a]||0]};
  const dead=(v,d,p)=>{const a=Math.abs(v||0);return a<d?0:Math.sign(v)*Math.pow(Math.min(1,(a-d)/(.98-d)),p)};
  /* lectura por cuadro; devuelve null si no hay control en uso */
  P.read=(dt,h)=>{H=h;const g=choose();if(!g)return null;if(wiz){wiz(g,dt);return null}if(!P.used)return null;const c=h.cfg,m=map(g),o=P.out,std=g.mapping=='standard';
    if(P.wheel){const s=m?.st,x=s?2*(g.axes[s.i]-s.l)/(s.r-s.l||1)-1:g.axes[0]||0;o.steer=-clamp(dead(x,.004,1)*(c.wsn||2.2),-1,1);
      o.thr=m?.gas?pedal(g,m.gas):std?val(g,7):pedal(g,{i:2,r:1,f:-1});o.brk=m?.brk?pedal(g,m.brk):std?val(g,6):pedal(g,{i:g.axes.length>5?5:3,r:1,f:-1});P.look[0]=P.look[1]=0}
    else{const x=dead(g.axes[0],.09,1.55),k=dt*(Math.abs(x)<Math.abs(st)?11:7.5);st+=clamp(-x*(c.psn||1)-st,-k,k);o.steer=clamp(st,-1,1);o.thr=std||g.buttons.length>7?val(g,7):0;o.brk=std||g.buttons.length>7?val(g,6):0;P.look[0]=dead(g.axes[2],.14,1.4);P.look[1]=dead(g.axes[3],.14,1.4)}
    o.hb=btn(g,'hb')?1:0;o.nos=btn(g,'nit')?1:0;P.back=btn(g,'back');
    const now={};for(const k in DEF)now[k]=btn(g,k);const H2=hat(g),d=std?[(val(g,15)>.5)-(val(g,14)>.5),(val(g,13)>.5)-(val(g,12)>.5)]:H2;
    const down=k=>now[k]&&!act[k],sc=scope();
    if(sc){release();P.live={...o};o.steer=o.thr=o.brk=o.hb=0;menu(g,sc,now,down,d,dt);keep(now);return o}
    if(h.state()=='race'){
      if(h.terr())scare(g,now,down,dt);
      else{release();touchZ.f=now.fire;touchZ.a=now.ab;if(down('fire'))touchZ.f1=1;if(down('ab'))touchZ.a1=1;if(down('nit')&&!h.nos())h.horn();if(d[1]<0&&!P.up)h.horn();P.up=d[1]<0;if(down('res'))h.reset();if(down('photo'))h.photo()}
      if(down('cam')&&!(h.terr()&&h.tz().ph=='foot'))h.cam();if(down('pause'))h.pause()}
    keep(now);return o};
  const keep=n=>{act=n};
  /* terror: el control se traduce a las mismas teclas del modo */
  const key=(code,v)=>{if(!!held[code]==!!v)return;held[code]=v;dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code,bubbles:true}))},release=()=>{for(const k in held)if(held[k])key(k,false);if(P.jv){P.jv=0;const z=H.tz?.();if(z)z.jv=[0,0]}};
  P.release=()=>H&&release();
  /* dos jugadores: lectura directa de un control concreto; old guarda su estado anterior */
  P.raw=(g,old,dt,c)=>{const m=map(g),std=g.mapping=='standard',tr=std||g.buttons.length>7,o={hb:btn(g,'hb')?1:0,down:[]};
    if(P.isWheel(g)){const s=m?.st,x=s?2*(g.axes[s.i]-s.l)/(s.r-s.l||1)-1:g.axes[0]||0;o.steer=-clamp(dead(x,.004,1)*(c.wsn||2.2),-1,1);o.thr=m?.gas?pedal(g,m.gas):std?val(g,7):pedal(g,{i:2,r:1,f:-1});o.brk=m?.brk?pedal(g,m.brk):std?val(g,6):pedal(g,{i:g.axes.length>5?5:3,r:1,f:-1})}
    else{o.steer=clamp(-dead(g.axes[0],.09,1.55)*(c.psn||1),-1,1);o.thr=tr?val(g,7):0;o.brk=tr?val(g,6):0}
    for(const k of['res','cam','pause']){const v=btn(g,k);if(v&&old[k]===false)o.down.push(k);old[k]=v}return o};
  P.prime=()=>{for(const k in DEF)act[k]=true;for(const k in rep)delete rep[k]}; // al volver a los menús no cuenta lo que ya venía pulsado
  function scare(g,n,down,dt){const z=H.tz(),ph=z.ph,o=P.out;if(ph=='foot'){const f=z.f,x=dead(g.axes[0],.15,1.2),y=P.wheel?0:dead(g.axes[1],.15,1.2);if(P.wheel){z.jv=[-o.steer*.0,o.brk-o.thr];f.y+=o.steer*dt*2}else{z.jv=[x,y];f.y-=P.look[0]*dt*2.7;f.p=clamp(f.p-P.look[1]*dt*1.8,-1.1,.8)}P.jv=1}
    const x=n.ab,rt=!P.wheel&&o.thr>.5&&ph=='foot';key('KeyE',ph=='foot'||ph=='fix1'?n.hb||x:ph=='drive'?x:0);key('KeyF',n.fire||rt);key('KeyB',ph!='drive'&&ph!='foot'&&n.res);if(ph=='fix1'){const t=n.cam&&!act.cam;if(z.done>=z.need&&n.hb&&!act.hb)z.enter();else if(t)z.turn();z.lx=clamp(z.lx+P.look[0]*dt*1.2,-.7,.7);z.ly=clamp(z.ly+P.look[1]*dt*.8,-.3,.35)}if(ph=='fix3'&&down('hb'))z.crank();if(ph=='fix2'){fuse(z,g,down)}else P.fz=-1;if(ph=='drive'&&down('res'))H.reset()}
  /* fusibles: se recorren con el stick o la cruceta y se cambian con A */
  function fuse(z,g,down){const n=z.fus.length;if(!(P.fz>=0))P.fz=0;const h=hat(g),x=(Math.abs(g.axes[0])>.5?Math.sign(g.axes[0]):0)||(val(g,15)>.5)-(val(g,14)>.5)||h[0];if(x&&!rep.f)P.fz=(P.fz+(x>0?1:-1)+n)%n;rep.f=!!x;const q=z.fus[P.fz].q;z.fus.forEach((f,i)=>f.q.scale.setScalar(i==P.fz?1.14:1));if(q&&down('hb'))z.tapFuse(P.fz)}
  /* ---------- menús ---------- */
  function scope(){return!$('dlg').hidden?$('dlg'):H.state()=='menu'?$('menu'):H.state()=='photo'?$('photo'):null}
  const items=s=>[...s.querySelectorAll('button,input')].filter(e=>!e.disabled&&e.type!='file'&&!e.closest('.tabs')&&e.offsetParent&&e.getClientRects().length);
  let last=null,lr=null;
  function focus(e){if(!e)return;last?.classList.remove('pf');last=e;e.classList.add('pf');e.focus({preventScroll:true});const p=e.closest('.pane,#dlg>div');if(p){const a=e.getBoundingClientRect(),b=p.getBoundingClientRect();if(a.top<b.top+46)p.scrollTop-=b.top+46-a.top;else if(a.bottom>b.bottom-16)p.scrollTop+=a.bottom-b.bottom+16}lr=e.getBoundingClientRect()}
  const near=(L,r)=>L.map(e=>{const q=e.getBoundingClientRect();return[Math.hypot(q.left+q.width/2-r.left-r.width/2,q.top+q.height/2-r.top-r.height/2),e]}).sort((a,b)=>a[0]-b[0])[0]?.[1];
  function go(s,x,y){const L=items(s);if(!L.length)return;let c=document.activeElement;if(!L.includes(c)||!c.classList.contains('pf')){focus(last&&lr&&!L.includes(last)?near(L,lr):L.includes(last)?last:L.includes(c)?c:L[0]);return}
    if(x&&c.type=='range'){c.value=+c.value+x*(+c.step||.05)*(c.step?1:1);c.dispatchEvent(new Event('input',{bubbles:true}));return}
    if(x&&c.id=='num'){c.value=clamp((+c.value||0)+x,0,99);c.dispatchEvent(new Event('input',{bubbles:true}));return}
    const r=c.getBoundingClientRect();let b=null,bs=1e9;for(const e of L){if(e===c)continue;const q=e.getBoundingClientRect(),fw=x?(x>0?q.left-r.right:r.left-q.right):(y>0?q.top-r.bottom:r.top-q.bottom);if(fw<-6)continue;const cr=x?Math.max(0,q.top-r.bottom,r.top-q.bottom)+(Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)<4?200:0):Math.max(0,q.left-r.right,r.left-q.right)+Math.abs(q.left+q.width/2-r.left-r.width/2)*.12;const sc=Math.max(0,fw)+cr*2.4;if(sc<bs){bs=sc;b=e}}if(b)focus(b)}
  function menu(g,s,n,down,d,dt){const ax=P.wheel?0:Math.abs(g.axes[0])>.55?Math.sign(g.axes[0]):0,ay=P.wheel?0:Math.abs(g.axes[1])>.55?Math.sign(g.axes[1]):0;let x=d[0]||ax,y=d[1]||(ax?0:ay);
    if(P.wheel&&!x&&!y)y=(n.fire?1:0)-(n.nit?1:0); // paletas: sin cruceta recorren el menú
    if(s!==rep.s){rep.s=s;rep.t=.25;const L=items(s);if(s.id=='dlg'&&L[0])focus(L[0]);else if(s.id=='menu'&&!last)focus($('go'))}
    if(x||y){if(rep.x!=x||rep.y!=y){rep.x=x;rep.y=y;rep.t=.36;go(s,x,y)}else if((rep.t-=dt)<0){rep.t=.11;go(s,x,y)}}else rep.x=rep.y=0;
    if(down('hb')){const L=items(s);let e=document.activeElement;if(!L.includes(e))e=L.includes(last)?last:null;if(!e){focus(L[0]);return}const r=e.getBoundingClientRect(),tx=e.textContent;e.click();const M=scope();if(M===s&&!e.isConnected){const L2=items(s);focus(L2.find(q=>q.textContent==tx&&tx)||near(L2,r))}return}
    if(down('res')){const L=items(s);if(s.id=='dlg'){(L.find(e=>/^(Seguir|Listo|Cancelar)/.test(e.textContent))||L[L.length-1])?.click()}else if(s.id=='photo')$('phX').click();else focus($('go'));return}
    if(s.id=='menu'&&!P.wheel){const t=(down('fire')?1:0)-(down('nit')?1:0);if(t){const T=[...document.querySelectorAll('.tabs button')],i=T.findIndex(b=>b.getAttribute('aria-selected')=='true');T[(i+t+T.length)%T.length].click();const L=items(s);focus(L.find(e=>e.closest('.pane'))||L[0])}H.orbit(P.look[0],P.look[1],dt)}
    if(s.id=='photo')H.orbit(P.look[0]||dead(g.axes[0],.15,1),P.look[1]||dead(g.axes[1],.15,1),dt,(val(g,6)-val(g,7)));
    if(down('pause')){if(s.id=='menu')$('go').click();else if(s.id=='dlg'){const e=items(s).find(e=>/^Seguir/.test(e.textContent));e?.click()}}}
  addEventListener('pointerdown',e=>{last?.classList.remove('pf');if(e.pointerType=='touch')root.classList.remove('pad')},true);
  addEventListener('gamepaddisconnected',e=>{if((e.gamepad?.index??0)==cur){cur=-1;P.used=P.on=false;P.g=null;root.classList.remove('pad');H?.lost()}});
  function hint(){$('padh').textContent=P.wheel?'Paletas: moverte · botón de freno de mano: elegir':'Cruceta: moverte · A: elegir · B: regresar · LB y RB: pestañas · Menú: jugar'}
  /* ---------- vibración ---------- */
  P.rumble=(s,w=s,ms=140)=>{if(!P.used||!P.g||H?.cfg.vib===false||s+w<.03)return;const v=P.g.vibrationActuator;try{if(v?.playEffect)v.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:clamp(s,0,1),weakMagnitude:clamp(w,0,1)})?.catch?.(()=>{});else P.g.hapticActuators?.[0]?.pulse?.(clamp(s,0,1),ms)}catch(e){}};
  P.feel=(dt,s,w)=>{rumT-=dt;rum=Math.max(rum,s);if(rumT<0){rumT=.1;P.rumble(rum,w,130);rum=0}};
  P.kick=s=>{rum=Math.max(rum,s)};
  /* ---------- panel en vivo y asistente ---------- */
  P.panel=()=>{const g=pads().find(p=>(p.index??0)==cur)||pads()[0],o=P.used&&P.live||P.out;$('pst').textContent=P.blocked?'Esta vista del navegador bloquea los controles. Abre el juego en su propia pestaña para usarlos.':!('getGamepads'in navigator)?'Este navegador no admite controles.':!g?'No detecto ningún control. Conéctalo por USB o Bluetooth y pulsa cualquier botón.':(P.used?P.name(g)+' listo.':'Hay un control conectado: pulsa cualquier botón.')+(P.wheel&&P.used&&!map(g)?.st?' Configúralo una vez para que los pedales respondan bien.':'');
    $('pvs').style.transform=`translateX(${clamp(-o.steer,-1,1)*50}%)`;$('pvg').style.width=o.thr*100+'%';$('pvb').style.width=o.brk*100+'%';$('pcal').disabled=!g;$('prst').hidden=!g||!map(g);$('wsr').hidden=!P.wheel;$('psr').hidden=P.wheel};
  P.forget=()=>{const g=P.g||pads()[0];if(g){delete P.maps[g.id];save();P.wheel=P.isWheel(g)}};
  P.wizard=(show,close)=>{const g0=pads().find(p=>(p.index??0)==cur)||pads()[0];if(!g0)return;const id=g0.id,m={wheel:true,btn:{}};let i=0,t=0,b0=null,mn,mx,fi,arm=false,lastA=null,cal=0;
    const S=[['Gira el volante todo a la izquierda y mantenlo ahí.','l'],['Ahora todo a la derecha y mantenlo.','r'],['Pisa el acelerador a fondo y suéltalo.','gas'],['Pisa el freno a fondo y suéltalo.','brk'],...ACT.map(a=>['Pulsa el botón para: '+a[1]+'.',a[0],1])];
    const end=ok=>{wiz=null;held={};act={};for(const k in DEF)act[k]=true;if(ok){if(m.st)P.maps[id]=m;save();P.wheel=true;P.used=P.on=true;root.classList.add('pad','rueda');hint()}close(ok)},step=()=>{t=0;b0=null;arm=false;cal=0;if(i>=S.length)return end(true);show(S[i][0],i+1,S.length,!!S[i][2])};
    const read=g=>[...g.axes.map((v,k)=>({b:0,i:k,v})),...g.buttons.map((b,k)=>({b:1,i:k,v:b.value||(b.pressed?1:0)}))];
    wiz=(g,dt)=>{if(g.id!=id)return;const R=read(g);if(!b0){b0=R.map(r=>r.v);mn=[...b0];mx=[...b0];lastA=[...b0];fi=[...b0];return}t+=dt;const k=S[i][1];
      if(S[i][2]){const p=g.buttons.findIndex(b=>b.pressed);if(!arm){if(p<0)arm=true;return}if(p>=0){m.btn[k]=p;i++;step()}return}
      let bi=-1,bd=0;R.forEach((r,j)=>{if(!fi[j]&&!r.b)fi[j]=r.v;mn[j]=Math.min(mn[j],r.v);mx[j]=Math.max(mx[j],r.v);if((k=='l'||k=='r')&&r.b)return;if(!r.b&&r.i==9&&Math.abs(r.v)>1.05)return;if((k=='gas'||k=='brk')&&m.st&&!r.b&&r.i==m.st.i)return;const d=k=='l'||k=='r'?Math.abs(r.v-b0[j]):mx[j]-mn[j];if(d>bd){bd=d;bi=j}});if(bi<0)return;const r=R[bi],la=lastA,still=Math.abs(r.v-la[bi])<.006;lastA=R.map(r=>r.v);
      if(k=='l'||k=='r'){const J=k=='r'?m.st.i:bi,v=g.axes[J],dv=Math.abs(v-(k=='r'?m.st.l:b0[J]));cal=dv>(k=='r'?.35:.12)&&(k=='l'||Math.abs(m.st.l)<.5||-v*Math.sign(m.st.l)>.7*Math.abs(m.st.l))&&Math.abs(v-la[J])<.006?cal+dt:0;if(cal>.7){if(k=='l')m.st={i:J,l:v};else m.st.r=v;i++;step()}return}
      if(bd<.35)return;const hi=mx[bi],lo=mn[bi],end_=Math.abs(r.v-lo)<Math.abs(r.v-hi)?lo:hi,far=end_==lo?hi:lo,moved=t>.3&&Math.abs(fi[bi]-end_)<.35;cal=still&&moved&&Math.abs(r.v-end_)<.08?cal+dt:0;if(cal>.45&&P.peak?.[0]===bi){m[k]={b:r.b,i:r.i,r:r.v,f:far};P.peak=null;i++;step()}else if(Math.abs(r.v-b0[bi])>.3)P.peak=[bi]};
    step();return{skip(){i++;step()},stop(){end(false)}}};
  return P})();
