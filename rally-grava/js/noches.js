'use strict';
/* Terror, tercera parte: noches con reglas distintas, encuentros donde se decide y un director que evita repetir.
   NOCHES: carretera · NOCHESL: lugares a pie · ENC: encuentros nuevos {ini, paso → distancia o undefined al terminar, fin} */
const NOCHES={rescate:['Noche de rescate','Hay tres personas en el camino. No todas son personas.'],ciega:['Noche ciega','Un faro roto y mucha niebla. A ellos también les cuesta verte.'],caza:['Noche de caza','Una sola criatura te sigue toda la noche. Y aprende.'],
  desarmada:['Noche sin armas','No hay armas en ningún lado. Si sales, ganas 300 monedas más.'],inquieta:['Noche inquieta','Esta noche no se está quieto nada.'],voces:['Noche de voces','No le creas todo a la radio.']},
 NOCHESL={piezas:['Coche desarmado','Busca las piezas, repara tu coche y sal.'],palancas:['Sin corriente','Sube las cuatro palancas para abrir la salida. Hacen mucho ruido.'],oscuras:['Sin luz','Las lámparas no van a volver. Busca pilas para tu linterna.'],hambre:['Tiene hambre','Si lo espantas, regresa mucho más pronto.']},
 CLAVES=['Cometa','Bugambilia','Tecolote','Marimba','Canela','Relámpago','Colibrí','Nopal'];
/* en qué se nota que quien pide ayuda no es una persona */
const SENAS={luz:'Radio: “…los nuestros traen lámpara amarilla. El otro la trae roja…”',alto:'Radio: “…si es demasiado alto, no es una persona…”',ojos:'Radio: “…si le brillan los ojos, no te detengas…”'};
const ENC={
  /* un semáforo en medio del bosque: en rojo, alto total */
  semaforo:{ini(T,e){const M=T.mats(),G=T.G;e.at=G.prog;e.n=e.f=0;e.c='verde';e.ct=4.5;e.g=[];e.lam=[];{const d=90;const p=T.road(d,-5.4),g=new THREE.Group(),b=(w,h,D,m,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,D),m);q.position.set(x,y,z);g.add(q);return q};b(.12,5,.12,M.dk,0,2.5,0);b(2.6,.1,.1,M.dk,1.25,4.9,0);b(.42,1.2,.3,M.blk,2.4,4.4,0);const L=['rojo','ambar','verde'].map((c,i)=>{const m=new THREE.MeshBasicMaterial({color:0}),q=new THREE.Mesh(new THREE.SphereGeometry(.14,16,12),m),s=T.halo();q.position.set(2.4,4.78-i*.37,-.17);s.position.copy(q.position);s.position.z-=.12;s.scale.setScalar(1.7);g.add(q,s);return{c,m,s}});e.lam.push(...L);e.lz=T.glow();e.lz.scale.setScalar(5);e.lz.position.set(2.4,4.4,-.4);g.add(e.lz);g.position.set(p.x,p.y,p.z);g.rotation.y=p.a;G.scene.add(g);e.g.push(g)}this.pon(e);T.say((G.world.bloques?'Un semáforo que todavía funciona':'Un semáforo en medio de la nada')+'. En rojo no te muevas.',5)},
    mueve(T,e){const v=T.G.phys.speed,p=T.road(clamp(v*v/13+v+17,24,95),-5.4),g=e.g[0];g.position.set(p.x,p.y,p.z);g.rotation.y=p.a},
    pon(e){const C={rojo:[6,.12,.05],ambar:[5,2.4,.1],verde:[.2,4.5,1]};for(const l of e.lam){const o=l.c==e.c,k=C[l.c];l.m.color.setRGB(...(o?k:[.02,.02,.02]));l.s.visible=o;l.s.material.color.setRGB(k[0]/6,k[1]/6,k[2]/6)}const k=C[e.c];e.lz.material.color.setRGB(k[0]/6,k[1]/6,k[2]/6)},
    paso(T,e,dt){const G=T.G,C=T.cr,v=G.phys.speed;if((e.ct-=dt)<0){const R=Math.random;if(e.c=='verde'){e.c='ambar';e.ct=1.5;this.mueve(T,e);G.snd.beep(520,.2)}else if(e.c=='ambar'){e.c='rojo';e.ct=5.4+R()*2;e.T=e.ct;e.x=0;T.swap();C.pose_={};C.group.visible=true;C.u.uFl.value=.07;T.sting();T.say('Rojo. No te muevas.',2.5);G.snd.beep(300,.4)}else{e.c='verde';e.ct=4+R()*2.5;e.n++;C.group.visible=false;T.flick(.4);G.snd.beep(760,.2);if(e.n>=3)return T.finEn('Quedó atrás. +80 monedas.',80);T.say('Verde. ¡Avanza!',2)}this.pon(e)}
      if(e.c!='rojo')return G.prog>e.at+420?T.finEn('Quedó atrás.',0):30;T.still=Math.min(T.still,0);const k=1-e.ct/e.T,d=lerp(27,4,k*k*(3-2*k)),p=T.road(d,Math.sin(k*5)*.8);C.place(p.x,p.y,p.z,0);T.face();const q=e.T-e.ct;C.update(dt,d<11?'reach':'walk',.3);C.lookAt(G.cam.position);if((e.tw=(e.tw||0)-dt)<0){e.tw=.7;T.twig(1-d/40)}
      if(q>2.7&&v>1.4&&!e.x){e.x=1;e.f++;T.scream(.5);G.shake(.9);if(e.f>1){T.finEn();return T.caza(20)}T.say('Te vio moverte. Otra vez y va por ti.',3)}return d},
    fin(T,e){for(const g of e.g){g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});g.removeFromParent()}T.cr.u.uFl.value=0;T.cr.group.visible=false}},
  /* sigue la luz: hay que apagar los faros */
  oscuras:{ini(T,e){e.lit=0;T.faro=1;T.say('Algo viene siguiendo tu luz. ¡Apaga los faros!',5);T.growl(.6);T.swap()},op:T=>[[T.faro?'Apagar faros':'Prender faros',()=>T.luces()]],
    paso(T,e,dt){const G=T.G,C=T.cr,t=e.t-4.8,D=11;T.still=Math.min(T.still,0);if(t<0)return 26;const k=t/D;if(k>=1)return T.finEn('Pasó de largo. +70 monedas.',70);const p=T.road(lerp(44,-7,smooth(0,1,k)),Math.sin(k*7)*5.5);C.group.visible=true;C.place(p.x,p.y,p.z,p.a+Math.PI+Math.cos(k*7)*.8);C.u.uFl.value=T.faro?.05:.3;C.update(dt,'walk',.2);C.lookAt(G.cam.position);if((e.tw=(e.tw||0)-dt)<0){e.tw=.6;T.twig(.8);if(Math.random()<.2)T.growl(.35)}
      if(T.faro){e.lit+=dt;if(!e.w&&e.lit>.5){e.w=1;T.sting();T.say('¡La luz! ¡Apágala!',2)}if(e.lit>2.1){T.finEn();return T.caza(19)}}return Math.max(4,C.group.position.distanceTo(G.rP))},
    fin(T){T.faro=1;T.pw=1;T.cr.u.uFl.value=0;T.cr.group.visible=false}},
  /* cuerpos dormidos sobre el camino: despacio y sin pisarlos */
  dormidos:{ini(T,e){if(!T.dollG){T.crowd()}T.uncrowd();e.at=T.G.prog;e.r=0;e.l=[];for(let i=0;i<13;i++){const p=T.road(100+i*9+Math.random()*2,(i%2?1:-1)*(1.3+Math.random()*2.3)),g=new THREE.Group(),q=new THREE.Group();for(const[a,m]of T.dollG){const o=new THREE.Mesh(a,m);o.castShadow=o.receiveShadow=true;q.add(o)}q.rotation.x=-HPI;q.position.y=.16;g.add(q);g.position.set(p.x,p.y,p.z);g.rotation.y=p.a+Math.random()*6.28;T.G.scene.add(g);e.l.push({g,q,b:Math.random()*6})}T.say('Están dormidos en el camino. Pasa a menos de 40 y no pises a ninguno.',6)},
    paso(T,e,dt){const G=T.G,P=G.rP,v=G.phys.speed;let n=99;for(const o of e.l){const d=Math.hypot(P.x-o.g.position.x,P.z-o.g.position.z);n=Math.min(n,d);o.q.scale.z=1+.05*Math.sin(e.t*1.6+o.b)}
      if(n<24)e.r=clamp(e.r+(Math.max(0,v-11.4)*.12-.07)*dt,0,1);T.pB.hidden=n>40;T.pI.style.width=e.r*100+'%';if(n<30&&(e.br=(e.br||0)-dt)<0){e.br=1.7;T.au?.breath(.35,(Math.random()-.5))}if(e.r>.55&&!e.w){e.w=1;T.say('Se están moviendo. ¡Más despacio!',2.5);T.au?.knock(.6)}
      if(n<1.7||e.r>=1){T.dolls=e.l.map(o=>{o.q.rotation.x=0;o.q.position.y=0;o.g.rotation.y=Math.atan2(P.x-o.g.position.x,P.z-o.g.position.z);return{g:o.g,v:null,w:V3(),a:0}});T.dollP=G.prog;e.l=[];T.finEn();return T.caza(21,'¡Los despertaste! ¡Acelera!')}
      if(G.prog>e.at+222)return T.finEn('No despertó ninguno. +90 monedas.',90);return Math.max(8,n)},
    fin(T,e){for(const o of e.l)o.g.removeFromParent();T.pB.hidden=true}},
  /* alguien pide ayuda: hay que fijarse antes de abrirle */
  persona:{ini(T,e){const G=T.G,R=Math.random;e.no=T.falsos?.length?T.falsos.pop():R()<.5;e.se=Object.keys(SENAS)[R()*3|0];e.sd=R()<.5?1:-1;e.at=G.prog+105;const p=T.road(105,e.sd*2.7),big=e.no&&e.se=='alto'?1.5:1;const im=new THREE.InstancedMesh(personGeo(1),T.pmat||(T.pmat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),{key:'tzman',vertPars:'attribute float aK;',begin:PERSON_GLSL+'if(position.y>1.3&&abs(position.x)>.2)transformed.z+=sin(uTime*3.)*.14;'})),1);im.setMatrixAt(0,new THREE.Matrix4().compose(V3(p.x,p.y,p.z),new THREE.Quaternion().setFromAxisAngle(V3(0,1,0),p.a+Math.PI-e.sd*.5),V3(1,big,1)));im.setColorAt(0,C3(['#5b6b52','#8a4a3a','#4a5a78'][R()*3|0]));im.frustumCulled=false;im.castShadow=true;e.g=new THREE.Group();e.g.add(im);
      const s=T.halo();s.scale.setScalar(1.5);s.material.color.set(e.no&&e.se=='luz'?'#ff1408':'#ffc04a');s.position.set(p.x-Math.cos(p.a)*e.sd*.45,p.y+1.0,p.z+Math.sin(p.a)*e.sd*.45);e.g.add(s);if(e.no&&e.se=='ojos')for(const q of[-1,1]){const o=T.halo();o.scale.setScalar(.2);o.material.color.setRGB(1.6,1.7,1.8);o.position.set(p.x+Math.cos(p.a)*q*.045-Math.sin(p.a)*.16,p.y+1.66,p.z-Math.sin(p.a)*q*.045-Math.cos(p.a)*.16);e.g.add(o)}
      e.p=p;G.scene.add(e.g);T.radio(SENAS[e.se]);T.cola.push([5.5,'Alguien pide ayuda más adelante. Fíjate bien antes de parar.'])},
    op:(T,e)=>e.ce?[['Subirlo',()=>{T.finEn();if(e.no){T.pasa()}else{T.salv++;wallet.earn(120);if(T.sg)T.sh+=4;T.buttons();T.say(T.sg?'“¡Gracias! Traigo cartuchos.” +4 cartuchos y +120 monedas.':'“¡Gracias! Creí que no pararías.” +120 monedas.',4.5)}}],['Dejarlo',()=>this_deja(T,e)]]:[],
    paso(T,e,dt){const G=T.G,d=Math.hypot(e.p.x-G.rP.x,e.p.z-G.rP.z),c=d<24&&G.phys.speed<3.2;if(c!=e.ce){e.ce=c;T.buttons()}if(d<26)T.still=Math.min(T.still,0);if(d<26&&(e.w=(e.w||0)+dt)>16){T.finEn();return e.no?T.caza(20,'Se cansó de esperar.'):undefined}if(G.prog>e.at+13)return this_deja(T,e);return e.no?clamp(d,9,99):60},
    fin(T,e){e.g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});e.g.removeFromParent()}},
  /* la radio da una orden; la clave de la noche dice si es de fiar */
  llamada:{ini(T,e){const R=Math.random;e.si=R()<(T.noche=='voces'?.35:.5);const x=e.si?T.clave:T.shuffle(CLAVES.filter(c=>c!=T.clave))[0];e.f=0;T.G.snd.beep(900,.12);T.radio(`Radio: “Soy de la patrulla. Clave ${x}. Hay algo adelante. Para el coche y no hagas ruido.”`);T.txT=11},
    op:(T,e)=>e.f?[]:[['Hacerle caso',()=>{e.f=1;e.q=0;e.ft=0;T.say('Frena por completo y espera.',4);T.buttons()}],['No creerle',()=>this_sigue(T,e)]],
    paso(T,e,dt){const G=T.G;if(!e.f)return e.t>12?this_sigue(T,e):40;e.ft+=dt;T.still=Math.min(T.still,0);if(G.phys.speed<1.3)e.q+=dt;if(e.q<4)return e.ft>12?this_sigue(T,e):25;
      if(!e.si){T.finEn();T.say('Esa no era la clave.',3);return T.caza(17,'Esa no era la clave. ¡Acelera!')}if(!e.c){e.c=1;T.swap();T.cr.pose_={};T.cr.group.visible=true;T.sting()}const C=T.cr,k=(e.q-4)/4.5,p=T.road(15,lerp(12,-12,k));C.place(p.x,p.y,p.z,p.a-HPI);C.update(dt,'walk',.2);if((e.tw=(e.tw||0)-dt)<0){e.tw=.6;T.twig(.7)}if(k>1){if(T.sg)T.sh+=6;T.buttons();return T.finEn('Cruzó y no te vio. La patrulla te dejó '+(T.sg?'6 cartuchos y ':'')+'100 monedas.',100)}return 12},
    fin(T){T.cr.group.visible=false}},
  /* un coche sin conductor viene de frente */
  contrario:{ini(T,e){const g=T.gh||(T.gh=T.ghMake());if(!g.m.group.parent)T.G.scene.add(g.m.group);e.n=0;e.hit=0;this.lanza(T,e);T.au?.ghostHorn();T.say('Viene de frente y no trae conductor. ¡Quítate!',4)},
    lanza(T,e){e.s=T.G.prog+150;e.l=(Math.random()-.5)*5;e.v=15+e.n*2.5;e.ok=0;T.gh.m.group.visible=true},
    paso(T,e,dt){const G=T.G,W=G.world,g=T.gh,S=g.S,me=clamp(W.latAt(G.phys.p.x,G.phys.p.z),-5.4,5.4);if(e.w>0){if((e.w-=dt)<=0)this.lanza(T,e);return 40}e.s-=e.v*dt;const rel=e.s-G.prog;if(rel>46)e.l+=(me-e.l)*(1-Math.exp(-dt*1.6));const r=T.roadF(e.s,e.l),h=(d,l)=>{const q=T.roadF(e.s+d,e.l+l);return W.hAt(q.x,q.z)},f=V3(-r.tx,(h(-1.4,0)-h(1.4,0))/2.8,-r.tz).normalize(),lf=V3(-r.tz,0,r.tx),up=V3().crossVectors(f,lf).normalize();lf.crossVectors(up,f).normalize();g.m.pose(V3(r.x,(h(1.4,0)+h(-1.4,0)+h(0,0))/3+cgOf(S)+.02,r.z),new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lf,up,f)));for(const w of g.m.wheels)w.sp.rotation.x+=e.v*dt/(S.r||.33);
      const d=g.m.group.position.distanceTo(G.rP);T.au?.ghost(clamp(1.2-d/60,.05,1),0,e.v+10);T.still=Math.min(T.still,0);if(rel<62&&!e.b){e.b=1;T.au?.ghostHorn()}
      if(!e.ok&&Math.abs(rel)<3.8&&Math.abs(e.l-me)<1.85){e.ok=1;e.hit++;const sd=me>=e.l?1:-1;G.phys.v.multiplyScalar(.35);G.phys.v.x+=r.tz*sd*4-r.tx*3;G.phys.v.z+=-r.tx*sd*4-r.tz*3;G.shake(1.8);G.snd.burst(200,1,.5);G.snd.burst(1700,.7,.25,'bandpass');T.puff(r.x,G.rP.y+.4,r.z,C3(5,2.6,.8),16);if(e.hit>1){T.on=false;T.fade=0;T.finEn();G.over(T.cp,()=>T.start(T.cp),'El coche sin conductor te embistió.');return}T.say('Otro golpe así y no sales de aquí.',3)}
      if(rel<-14){e.b=0;e.n++;g.m.group.visible=false;T.au?.ghost(0);if(e.n>=3)return T.finEn(e.hit?'Ya no volvió. +50 monedas.':'Los esquivaste todos. +130 monedas.',e.hit?50:130);T.say(['','Dio la vuelta. Ahí viene otra vez.','Una más. Viene más rápido.'][e.n],2.5);e.w=1.4}return clamp(d,6,60)},
    fin(T){if(T.gh)T.gh.m.group.visible=false;T.au?.ghost(0)}}
};
function this_deja(T,e){const n=e.no;return T.finEn(n?'Hiciste bien. No era una persona. +70 monedas.':'Era una persona. Todavía se oye cómo grita.',n?70:0)}
function this_sigue(T,e){if(e.si){T.finEn();return T.caza(18,'La clave era la correcta. ¡Había algo adelante!')}return T.finEn('Bien pensado. Esa no era la clave. +70 monedas.',70)}
{const P=Terror.prototype,o={};for(const k of['start','stop','step','newPlan','buttons','see','canExit','goal_','meet','pick','light','enterMaze','next','spot_','drop','flee','mzStep','setPh'])o[k]=P[k];
addEventListener('keydown',ev=>{const T=ENC.T;if(!T?.on||T.G.sub!='run'||ev.repeat)return;const n=ev.code=='Digit1'?0:ev.code=='Digit2'?1:ev.code=='KeyL'&&T.en?.k=='oscuras'?0:-1;if(n>=0)T.ops()[n]?.[1]()});
Object.assign(P,{
  halo(){const s=this.glow();s.position.y=0;s.scale.setScalar(1.1);s.material.opacity=.9;return s},
  /* ---------- director: primero lo que llevas más tiempo sin ver ---------- */
  nuevo(l,n){const V=this.vis||(this.vis=store.get('tz.vis',{})||{}),R=Math.random;return l.map(k=>[(V[k]||0)+R()*1.6,k]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1])},
  visto(k){const V=this.vis||(this.vis={});V[k]=this.nn;store.set('tz.vis',V)},
  newPlan(){o.newPlan.call(this);const G=this.G,R=Math.random,lab=LAB(G.cfg.lugar);this.nn=(store.get('tz.n',0)||0)+1;store.set('tz.n',this.nn);this.salv=this.apr=0;this.clave=CLAVES[R()*CLAVES.length|0];this.falsos=null;this.fija=null;
    const ops=Object.keys(lab?NOCHESL:NOCHES).filter(k=>!(k=='desarmada'&&G.coop?.()));this.noche=this.nuevo(ops.map(k=>'n.'+k),1)[0].slice(2);this.visto('n.'+this.noche);if(lab)return;
    const casas=!!G.world.homes?.length,n=[1,2,3][G.cfg.ave??1],av=[...(casas?this.nuevo(['llanta','empujar','gasolina','bateria','tronco'],1):[]),...this.nuevo(['motor','luces','radiador'],3)].slice(0,n);
    let l=this.nuevo(['fantasma','persec','maniquies','pasajero','semaforo','oscuras','dormidos','persona','llamada','contrario',...ENCX(this)],6-n);
    if(this.noche=='rescate'){l=['persona','persona','persona',...l.filter(k=>k!='persona')].slice(0,Math.max(3,6-n));this.falsos=this.shuffle([true,false,R()<.5])}
    if(this.noche=='voces')l=['llamada','llamada','persona',...l.filter(k=>!/llamada|persona/.test(k))].slice(0,Math.max(3,6-n));
    const fin=this.nuevo(['cacería','fantasma','contrario','semaforo'].filter(k=>!l.includes(k)),1)[0];
    // las averías nunca abren la noche ni salen seguidas, y no se repite lo mismo dos veces al hilo
    const ok=p=>!JOBS[p[0]]&&p.every((k,i)=>!i||k!=p[i-1]&&!(JOBS[k]&&JOBS[p[i-1]]));for(let i=0;i<300;i++){this.plan=[...this.shuffle([...l,...av]),fin];if(ok(this.plan))break}
    const m=this.plan.length;this.frac=this.plan.map((_,i)=>lerp(.085,.85,i/(m-1))+(R()-.5)*.03);
    if(this.noche=='caza')this.fija=o.pick.call(this);if(this.noche=='desarmada')for(const x of this.loot?.values()||[])for(const q of x)if(/escopeta|cartuchos|pistola|hacha/.test(q.k))q.k='monedas'},
  /* sustos chicos entre encuentros: una baraja que no repite carta en toda la noche */
  events(cp){const R=Math.random,sd=()=>R()<.5?1:-1,E=[()=>this.see('stand',{d:50+R()*8,l:sd()*(8+R()*2),v:19}),()=>this.see('stand',{d:58,l:0,v:26}),()=>this.see('peek',{d:44,l:sd()*8.8,v:14}),()=>{const s=sd();this.see('cross',{d:34+R()*12,l:15*s,l1:-15*s})},()=>this.see('pace',{l:sd()*9}),()=>this.see('side',{l:sd()}),()=>this.bang(),
      ()=>{this.flick(3);this.say('Las luces fallan.',2.5)},()=>{this.G.snd.beep(330,1.1);this.G.snd.beep(415,1.1);this.say('El claxon suena solo.',2.5)},()=>this.radio(this.lines.pop()),()=>this.radio(this.lines.pop()),
      ()=>{for(let i=0;i<5;i++)this.cola.push([i*.55,'',()=>{this.au?.knock(.5+i*.12,i/5-.4);this.G.shake(.25)}]);this.cola.push([3,'Algo camina en el techo.'])},()=>{this.mirror(1);this.esp=2.6;this.sting()},()=>{this.au?.giggle(.7,sd()*.8);this.cola.push([1.6,'',()=>this.au?.giggle(.9,0)])},()=>{for(let i=0;i<3;i++)this.cola.push([1+i*1.3,'',()=>this.radio(['Radio: “…tres…”','Radio: “…dos…”','Radio: “…uno…”'][i])]);this.cola.push([5.6,'',()=>R()<.5?this.scream(.5):this.say('Nada. Solo silencio.',2)])},()=>{const h=this.hist;this.G.snd.say(h?'Ya te vi.':this.clave,.5,.3);this.cola.push([1.5,h?'Alguien habló desde el asiento de atrás. No hay nadie.':'Alguien dijo la clave. Y no fue la radio.'])}];
    this.lines=this.shuffle(['Radio: “…es más alto que un hombre… no lo alumbren si…”','Radio: “…encontraron el coche, pero adentro no había nadie…”','Radio: “…si se te apaga el motor, no te bajes…”','Radio: “…camina cuando no la miras…”','Radio: “…esa carretera cerró hace treinta años…”','Radio: “…ya van cuatro coches iguales al tuyo…”','Radio: “…no contesten si dice su nombre…”']);
    const ev=cp?[]:[[.02,()=>{this.radio(`Radio: “La clave de esta noche es ${this.clave}. No confíen en nadie que no la diga.”`);this.txT=8}]];let last=null,mz=[],a=cp?this.frac[cp-1]:.035;const saca=()=>{if(!mz.length)mz=this.shuffle(E);return mz.pop()};
    for(let n=cp;n<this.plan.length;n++){const b=this.frac[n],q=this.noche=='inquieta'?4:R()<.4?3:2;for(let i=0;i<q;i++)ev.push([lerp(a+.03,b-.012,(i+.25+R()*.5)/q),saca()]);ev.push([b,()=>this.meet(n+1)]);a=b}
    if(cp)ev.unshift([this.frac[cp-1],()=>this.meet(cp)]);return ev},
  start(cp=0){ENC.T=this;this.cola=[];this.esp=0;this.falsa=0;o.start.call(this,cp);const L=LAB(this.G.cfg.lugar),N=(L?NOCHESL:NOCHES)[this.noche];if(this.fogB===undefined)this.fogB=U.uFogDen.value;if(this.noche=='desarmada'){this.sg=false;this.sh=0;this.buttons()}if(!cp&&N){const hint=this.tx.textContent;this.say(N[0]+'. '+N[1],6.5);if(this.noche!='desarmada'||L)this.cola.push([6.8,hint,,1])}},
  stop(){this.finEn();if(this.fogB!==undefined){if(this.noche=='ciega')U.uFogDen.value=this.fogB;this.fogB=undefined}for(const p of this.pal||[])p.m.removeFromParent();this.pal=null;this.cola=[];o.stop.call(this)},
  /* ---------- encuentros ---------- */
  meet(n){const k=this.plan[n-1];this.visto(k);if(!ENC[k]){o.meet.call(this,n);if(this.ph=='chase'){if(this.noche=='caza')this.gap=Math.max(17,this.gap-3*this.apr++);if(this.noche=='ciega')this.gap+=7}return}
    this.cp=n;if(this.act)this.hide();this.hide();const e={k,t:0};this.en=e;ENC[k].ini(this,e);this.buttons()},
  /* termina el encuentro: limpia, paga y avisa */
  finEn(s,m){const e=this.en;if(!e)return;this.en=null;ENC[e.k].fin?.(this,e);if(m)wallet.earn(m);if(s)this.say(s,3.5);if(this.on)this.buttons();this.still=Math.min(this.still||0,0)},
  /* castigo común: te persigue un rato */
  caza(g,s){this.swap();this.gap=g-(this.noche=='caza'?2*this.apr++:0)+(this.noche=='ciega'?5:0);this.mini=14;this.setPh('chase');this.scream(.7);this.flick(.6);this.say(s||'¡Te encontró! ¡Acelera!',3)},
  pasa(){const n=this.cp,k=this.plan[n-1];this.plan[n-1]='pasajero';o.meet.call(this,n);this.plan[n-1]=k;this.say('Se sentó atrás. No respira.',4)},
  luces(){this.faro=this.faro?0:1;this.pw=this.faro?1:.05;this.G.snd.burst(1400,.3,.05,'bandpass');this.buttons()},
  ops(){const e=this.en;return e&&this.ph=='drive'?ENC[e.k].op?.(this,e)||[]:[]},
  buttons(){o.buttons.call(this);const l=this.ops();if(!l.length)return;const key=this.G.cfg.ctl=='teclado';this.ac.prepend(...l.map(([n,f],i)=>{const b=document.createElement('button');b.textContent=n+(key?` (${i+1})`:'');if(!i)b.className='hot';b.onclick=f;return b}))},
  see(k,a){if(this.en)return;return o.see.call(this,k,a)},
  canExit(){return !this.en&&o.canExit.call(this)},
  goal_(){this.finEn();if(this.pas){this.pas=null;this.mirror(0)}o.goal_.call(this)},
  pick(){return this.fija||o.pick.call(this)},
  light(sp,cam){const r=o.light.call(this,sp,cam);if(r&&this.noche=='ciega'&&!this.mz&&/^(drive|chase|stall)/.test(this.ph))sp.intensity*=.62;return r},
  step(dt){if(!this.on)return;if(this.noche=='ciega'&&!this.mz&&this.fogB!==undefined)U.uFogDen.value=this.fogB*2+.006;
    for(const c of[...this.cola])if((c[0]-=dt)<=0){if(c[3]&&(this.en||this.ph!='drive'&&!this.mz)){c[0]=3;continue}this.cola.splice(this.cola.indexOf(c),1);if(c[1])this.say(c[1],4);c[2]?.()}if(this.esp>0&&(this.esp-=dt)<=0&&!this.pas)this.mirror(0);
    let n;const e=this.en;if(e){if(this.ph!='drive')this.finEn();else{e.t+=dt;n=ENC[e.k].paso(this,e,dt);if(!this.on)return}}
    o.step.call(this,dt);if(typeof n=='number'&&this.on)this.near+=(n-this.near)*(1-Math.exp(-dt*5))},
  /* ---------- lugares a pie ---------- */
  enterMaze(id){o.enterMaze.call(this,id);const m=this.mz;if(this.noche=='oscuras'){this.black=1;this.bk=1e9;const q=m.far(2,4,this.items);this.put('pila',q.x,q.z)}
    if(this.noche!='palancas')return;for(const i of this.items.filter(i=>i.job))this.kill_(i);const M=this.mats();this.pal=[];for(let i=0;i<4;i++){const q=m.far(5+i*2,9+i*3,this.pal),g=new THREE.Group(),b=(w,h,d,t,x,y,z)=>{const e=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),t);e.position.set(x,y,z);g.add(e);return e};b(.09,1.1,.09,M.dk,0,.55,0);b(.42,.52,.16,M.blk,0,1.25,0);b(.34,.05,.17,M.met,0,1.44,0);const h=b(.05,.3,.05,M.red,0,1.12,.12);h.rotation.x=.7;const s=this.halo();s.material.color.set('#ff3018');s.position.set(0,1.62,0);g.add(s);g.position.set(q.x,0,q.z);m.group.add(g);this.pal.push({x:q.x,z:q.z,m:g,h,s})}
    this.steps=[...this.pal.map((_,i)=>({p:'pal'+i,o:`Sube la palanca (${i+1} de 4)`,a:'Subir la palanca',s:1.7,q:'met'})),this.steps[this.steps.length-1]];this.si=0;this.buttons()},
  drop(k,...a){return o.drop.call(this,this.noche=='desarmada'&&k=='pistola'?'monedas':k,...a)},
  spot_(p){return /^pal/.test(p)?this.pal[+p[3]]:o.spot_.call(this,p)},
  next(){const s=this.steps[this.si],p=/^pal/.test(s.p||'')?this.pal[+s.p[3]]:null;if(p){p.h.rotation.x=-.7;p.h.position.y=1.36;p.s.material.color.set('#30ff70');this.au?.bang();this.G.shake(.6);if(!this.c2.on)this.c2.cool=Math.min(this.c2.cool,1.8)}o.next.call(this)},
  flee(t){o.flee.call(this,this.noche=='hambre'?t*.35:t)},
  /* resumen para la pantalla de victoria */
  premio(){const L=LAB(this.G.cfg.lugar),N=(L?NOCHESL:NOCHES)[this.noche];if(!N)return'';const D=store.get('tz.noches',{})||{},f=!D[this.noche];D[this.noche]=1;store.set('tz.noches',D);let m=f?200:0;if(this.noche=='desarmada')m+=300;if(m)wallet.earn(m);const T=Object.keys({...NOCHES,...NOCHESL}),h=T.filter(k=>D[k]).length;return`<p>${N[0]} superada.${this.salv?' Personas a salvo: '+this.salv+'.':''}${m?' Premio: '+m+' monedas.':''} Llevas ${h} de ${T.length} noches distintas.</p>`}
});}
