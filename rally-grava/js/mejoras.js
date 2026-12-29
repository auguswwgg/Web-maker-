'use strict';
/* Más tienda: mejoras clase A (monedas) y clase B (Robux en la versión de Roblox; aquí se prueban gratis), calcomanías, cláxones, flamas y explosiones */
const CLASE_B=3; // niveles extra que suma la clase B
const MEJ=[['motor','Motor','5 % más potencia por nivel, en todos los coches.',129],['turbo','Turbo','Sale más fuerte desde abajo y cambia de marcha más rápido.',129],['nos','Nitro','Un empujón de fuego. Se usa con el botón Nitro, Shift o LB, se gasta y se llena solo. No funciona en Terror.',149],['tnq','Tanque de nitro','El nitro dura más y se llena antes.',99],['grip','Llantas','3 % más agarre por nivel, en todos los coches.',99],['fre','Frenos','12 % más frenado por nivel.',79],['lig','Carrocería ligera','3 % menos peso por nivel.',119],['aer','Control en el aire','Te mueves más hacia los lados cuando vuelas.',79],['blin','Blindaje','20 puntos más de vida por nivel en la arena.',99]];
{const P={motor:[400,1000,2000,3800,6500],turbo:[450,1100,2200,4000,6800],nos:[600,1300,2500,4500,7500],tnq:[350,800,1600,2800,4500],grip:[350,900,1800,3300,5800],fre:[250,600,1200,2200,3800],lig:[400,900,1900,3500,6000],aer:[250,600,1200,2200,3800],blin:[300,700,1400,2600,4600]};
 const at=SHOP.findIndex(s=>s.id=='susp');for(const[id,n,d]of MEJ){const e=SHOP.find(s=>s.id==id);if(e){e.p=P[id];if(id=='motor'||id=='grip')e.n=n+' de competencia'}}
 SHOP.splice(at,0,...MEJ.filter(m=>!SHOP.some(s=>s.id==m[0])).map(([id,n,d])=>({g:'Mejoras',id,n,d,p:P[id]})));
 SHOP.push(...MEJ.map(([id,n,d,rb])=>({g:'Clase B',id:'r-'+id,n:n+' clase B',d:`Suma ${CLASE_B} niveles de ${n.toLowerCase()} en todos tus coches, encima de lo que ya tengas.`,p:[],rb})));}
const mej=id=>wallet.lvl(id)+(wallet.lvl('r-'+id)?CLASE_B:0);
/* aplica las mejoras a la ficha de un coche */
const conMejoras=S=>({...S,power:S.power*(1+.05*mej('motor')),grip:S.grip*(1+.03*mej('grip')),mass:S.mass*(1-.03*mej('lig')),turbo:mej('turbo'),nos:mej('nos'),tnq:mej('tnq'),fre:mej('fre'),aer:mej('aer')});
const mejK=()=>MEJ.map(m=>mej(m[0])).join();
SHOP.push(
 {g:'Calcomanías exclusivas',id:'d12',n:'Tigre',d:'Rayas de tigre que se mueven como músculos.',p:[550]},
 {g:'Calcomanías exclusivas',id:'d13',n:'Agua',d:'Reflejos de alberca que corren por la pintura.',p:[600]},
 {g:'Calcomanías exclusivas',id:'d14',n:'Hielo',d:'Cristales congelados con grietas blancas.',p:[650]},
 {g:'Calcomanías exclusivas',id:'d15',n:'Panal',d:'Celdas que se encienden con tu color de luz.',p:[750]},
 {g:'Calcomanías exclusivas',id:'d16',n:'Lluvia digital',d:'Código verde que cae por la carrocería.',p:[900]},
 {g:'Calcomanías exclusivas',id:'d17',n:'Aurora',d:'Cortinas de luz verde y morada.',p:[1100]},
 {g:'Calcomanías exclusivas',id:'d18',n:'Oro líquido',d:'Metal dorado que fluye. Para presumir.',p:[2500]},
 {g:'Flamas de nitro',id:'n1',n:'Flama azul',d:'El nitro sale azul.',p:[300]},
 {g:'Flamas de nitro',id:'n2',n:'Flama verde',d:'El nitro sale verde tóxico.',p:[350]},
 {g:'Flamas de nitro',id:'n3',n:'Flama morada',d:'El nitro sale morado.',p:[400]},
 {g:'Flamas de nitro',id:'n4',n:'Flama arcoíris',d:'Cambia de color todo el tiempo.',p:[900]},
 {g:'Cláxones',id:'h1',n:'Tren',d:'Tres tonos que se oyen a un kilómetro.',p:[250]},
 {g:'Cláxones',id:'h2',n:'Pato',d:'Cuac cuac.',p:[200]},
 {g:'Cláxones',id:'h3',n:'Diana',d:'Una entrada de fiesta con trompetas.',p:[400]},
 {g:'Cláxones',id:'h4',n:'Sirena',d:'Sube y baja. Que se quiten.',p:[450]},
 {g:'Cláxones',id:'h5',n:'Platillo volador',d:'Un sonido que no es de aquí.',p:[500]},
 {g:'Cláxones',id:'h6',n:'Risa malvada',d:'Para después de rebasar.',p:[600]},
 {g:'Explosiones',id:'b3',n:'Hielo',d:'Explosiones blancas y heladas.',p:[450]},
 {g:'Explosiones',id:'b4',n:'Tóxica',d:'Explosiones verdes.',p:[450]},
 {g:'Explosiones',id:'b5',n:'Oro',d:'Todo estalla en dorado.',p:[1200]});
Object.assign(CLAX,{h1:[[311,.35],[311,.12],[0,.05],[311,.8]],h2:[[620,.05],[330,.13],[0,.09],[620,.05],[330,.15]],h3:[[392,.1],[523,.1],[659,.1],[784,.24],[659,.1],[784,.42]],h4:[[520,.18],[640,.18],[760,.18],[640,.18],[520,.18],[640,.18],[760,.22]],h5:[...Array(14)].map((_,i)=>[700+260*Math.sin(i*1.1),.06]),h6:[[440,.09],[0,.04],[415,.09],[0,.04],[392,.1],[0,.04],[349,.11],[0,.04],[294,.3]]});
const BOOM=['Fuego','Confeti','Neón','Hielo','Tóxica','Oro'],BOOMC={1:[[6,.4,2.4],[.4,3,6],[5,4,.3],[.6,5,.7]],2:[[.4,2,8],[2.4,.6,8]],3:[[3,5,8],[7,8,9]],4:[[1,7,.6],[3.5,7,.4]],5:[[9,5.5,.8],[8,6.5,2.4]]};
const FLAMA=[[[7,2.3,.3],'Naranja'],[[.2,1.5,6.5],'Azul'],[[.4,5,.35],'Verde'],[[2.8,.3,6.5],'Morada'],[null,'Arcoíris']];
const flamaC=t=>{const f=FLAMA[cfg0?.fla||0]||FLAMA[0];if(f[0])return C3(...f[0]);return C3(1,1,1).setHSL(t*.5%1,1,.5).multiplyScalar(9)};let cfg0=null;
/* nitro en pantalla y en el escape */
const Nitro={
 init(cfg){cfg0=cfg},
 /* barra y botón: solo si se compró */
 hud(ph,on){const b=document.getElementById('nosB'),t=ph.S.nos>0&&on;if(this.v!==t){this.v=t;document.documentElement.classList.toggle('nos',t)}if(!t)return;b.style.width=ph.nosq*100+'%';b.className=ph.nosOn?'on':ph.nosq<.15?'low':''},
 fuego(ph,car,emit,dt,snd){if(!ph.nosOn){ph.nosA=0;return}if(!ph.nosA)snd?.burst(900,.34,.5);else if((ph.nosA%.3)+dt>=.3)snd?.burst(620,.16,.42);ph.nosA=(ph.nosA||0)+dt;
  const f=ph.t.fw,c=flamaC(performance.now()/1000),e0=car.exPos||V3(0,.45,-2);car.body.updateWorldMatrix(true,false);const n=Math.min(3,Math.max(1,Math.round(dt*120)));for(const s of e0.x&&!ph.S.x4?[1,-1]:[1]){const e=V3(e0.x*s,e0.y,e0.z).applyMatrix4(car.body.matrixWorld);for(let i=0;i<n;i++){const k=4+Math.random()*5,r=()=>(Math.random()-.5)*.7;emit(e.x,e.y,e.z,ph.v.x-f.x*k+r(),ph.v.y-f.y*k+r(),ph.v.z-f.z*k+r(),.12+Math.random()*.07,.9,.13+Math.random()*.11,c,.8,1,0,0)}}}};
/* figuras para la vitrina */
{const H=Math.PI/2,botella=(a,B,C,k,n=1)=>{a(B(1,.07,.6),'d',0,.06,0);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.46;a(C(.2,.8,34),k,x,.52,0);const t=new THREE.SphereGeometry(.2,30,12,0,6.283,0,H);a(t,k,x,.92,0);a(C(.2,.05,34),'d',x,.12,0);a(C(.06,.14,18),'s',x,1.16,0);a(C(.035,.2,12),'br',x+.08,1.24,0,H*0,H);a(new THREE.TorusGeometry(.075,.016,8,22),'r',x,1.3,0,H);for(const y of[.34,.74])a(C(.207,.04,34),'s',x,y,0);a(B(.02,.2,.18),'w',x+.0,.54,.195)}};
 const trompa=(a,B,C,k)=>{for(const s of[-1,1]){for(const v of[0,1]){const c=new THREE.ConeGeometry(.24,.42,34,1,true);c.rotateX(-H);if(v){const i=c.index.array;for(let q=0;q<i.length;q+=3){const t=i[q];i[q]=i[q+1];i[q+1]=t}const n=c.attributes.normal;for(let q=0;q<n.count;q++)n.setXYZ(q,-n.getX(q),-n.getY(q),-n.getZ(q))}a(c,k,s*.27,.6,.42)}a(C(.05,.8,20),k,s*.27,.6,-.1,H);a(new THREE.TorusGeometry(.24,.022,10,40),'s',s*.27,.6,.62);a(C(.06,.05,20),'d',s*.27,.6,-.5,H)}a(B(.9,.08,.2),'d',0,.32,-.1);a(new THREE.SphereGeometry(.17,24,16),'g0',0,.5,-.62)};
 const flama=(a,B,C,k)=>{a(C(.2,.7,34,.17),'s',0,.62,-.3,H);a(new THREE.TorusGeometry(.2,.03,10,40),'d',0,.62,.05);for(let i=0;i<6;i++){const g=new THREE.ConeGeometry(.17-i*.02,.3+i*.17,14);g.rotateX(H);a(g,Array.isArray(k)?k[i%k.length]:k,Math.sin(i*2.1)*.03,.62+Math.cos(i*2.1)*.03,.2+i*.1)}};
 const bola=(a,B,C,k)=>{const R=RNG(12);for(let i=0;i<30;i++){const u=i*2.399,v=Math.acos(1-2*(i+.5)/30),g=new THREE.OctahedronGeometry(.07+.05*(i%3)*.8);const r=.42+.16*(i%2);a(g,k[i%k.length],Math.cos(u)*Math.sin(v)*r,.7+Math.cos(v)*r,Math.sin(u)*Math.sin(v)*r,R()*3)}a(new THREE.IcosahedronGeometry(.26,2),k[0],0,.7,0)};
 const pr={
  nos:(a,B,C)=>botella(a,B,C,'b2'),tnq:(a,B,C)=>botella(a,B,C,'y',2),
  turbo(a,B,C){const p=[];for(let i=0;i<=60;i++){const t=i/60*5.6,r=.42+.0*t;p.push(V3(Math.cos(t)*r,.62+Math.sin(t)*r,0))}a(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),70,.17,18),'s',0,0,0);a(C(.3,.24,40),'d',0,.62,.1,H);a(C(.24,.3,40),'s',0,.62,.13,H);for(let i=0;i<9;i++)a(B(.045,.2,.02),'br',Math.sin(i*.698)*.12,.62+Math.cos(i*.698)*.12,.29,-i*.698);a(new THREE.SphereGeometry(.06,16,12),'br',0,.62,.3);a(C(.13,.3,26),'s',.52,1.0,0)},
  fre(a,B,C){a(C(.55,.05,64),'s',0,.62,0,H);a(C(.22,.12,40),'d',0,.62,.03,H);for(let i=0;i<24;i++)a(C(.018,.056,8),'d',Math.cos(i*.2618)*(.34+.07*(i%3)),.62+Math.sin(i*.2618)*(.34+.07*(i%3)),0,H);a(B(.26,.5,.2),'r',.44,.7,0);for(let i=0;i<5;i++)a(C(.022,.05,6),'s',Math.sin(i*1.2566)*.13,.62+Math.cos(i*1.2566)*.13,.1,H)},
  lig(a,B,C){const g=new THREE.TorusGeometry(.52,.055,10,6);a(g,'d',0,.66,0);a(B(.9,.5,.05),'d',0,.66,0);for(let i=0;i<5;i++)a(B(.88,.02,.06),'s',0,.48+i*.09,0);const f=new THREE.ConeGeometry(.13,.7,4);f.scale(1,1,.16);a(f,'w',.1,1.0,.1,0,-.5);a(C(.012,.8,8),'y',.1,.98,.1,0,-.5)},
  aer(a,B,C){a(B(1.5,.05,.4),'d',0,.98,0,.12);a(B(1.3,.035,.2),'r',0,1.14,-.13,.25);for(const s of[-1,1]){a(B(.03,.34,.5),'y',s*.75,1.03,-.02);a(B(.05,.72,.12),'s',s*.35,.6,0)}a(B(1,.05,.3),'d',0,.24,0)},
  n1:(a,B,C)=>flama(a,B,C,'b'),n2:(a,B,C)=>flama(a,B,C,'cf4'),n3:(a,B,C)=>flama(a,B,C,'nm'),n4:(a,B,C)=>flama(a,B,C,['cf1','cf2','cf3','cf4','nm']),
  h1:(a,B,C)=>trompa(a,B,C,'s'),h2:(a,B,C)=>trompa(a,B,C,'y'),h3:(a,B,C)=>trompa(a,B,C,'br'),h4:(a,B,C)=>trompa(a,B,C,'r'),h5:(a,B,C)=>trompa(a,B,C,'b2'),h6:(a,B,C)=>trompa(a,B,C,'g'),
  b3:(a,B,C)=>bola(a,B,C,['w','b']),b4:(a,B,C)=>bola(a,B,C,['cf4','g']),b5:(a,B,C)=>bola(a,B,C,['br','cf3'])};
 Object.assign(PROPS,pr);for(const[id]of MEJ)PROPS['r-'+id]=(a,B,C)=>{PROPS[id](a,B,C);for(let i=0;i<8;i++)a(new THREE.OctahedronGeometry(.045),'b',Math.cos(i*.785)*.82,.12,Math.sin(i*.785)*.82);a(new THREE.TorusGeometry(.82,.02,8,60),'b',0,.05,0,H)}}
