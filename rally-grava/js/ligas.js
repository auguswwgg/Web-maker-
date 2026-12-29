'use strict';
/* Ligas, campeonatos y retos diarios: todo se guarda en este navegador */
const LIGAS=[['Barrio','#9a6b3f',.7],['Estatal','#7f8a96',.79],['Nacional','#c99700',.87],['Continental','#1f9a90',.93],['Mundial','#6a46d8',.99],['Leyenda','#d9261c',1.04]];
const PTS=[10,8,6,5,4,3,2,1,0,0],PILOTOS=['Beto','Nayeli','Iker','Ximena','Rulo','La Güera','Chucho','Itzel','Don Memo','Zaira','El Flaco','Renata','Toño','Yuli','Paco Turbo','Citlali','El Compa','Maru','Gael','Tía Lencha','Ponchado','Dulce','Kike','La Jefa'];
const COPAS={
 grava:{n:'Copa Grava',d:'Cuatro clásicas para empezar.',sk:.76,pr:600,r:[['bosque','dia'],['desierto','tarde'],['nieve','dia'],['bosque','tormenta']]},
 extrema:{n:'Copa Extrema',d:'Saltos enormes, dos rutas y la marea de lava.',sk:.86,pr:900,r:[['diablo','tarde'],['volcan','tarde'],['rampas','dia'],['diablo','amanecer']]},
 cerros:{n:'Copa Cerros',d:'Subidas y bajadas con lluvia, nieve y viento.',sk:.86,pr:1000,r:[['cumbre','dia'],['caida','viento'],['mojada','tormenta'],['nevado','nevada']]},
 planetas:{n:'Copa Planetas',d:'Luna, Júpiter y una sala gigante.',sk:.9,pr:1100,r:[['luna','dia'],['casa','dia'],['jupiter','tarde'],['luna','noche']]},
 nocturna:{n:'Copa Nocturna',d:'Todo de noche, con faros, lluvia y neón.',sk:.94,pr:1300,r:[['ciudad','noche'],['bosque','noche'],['volcan','noche'],['ciudad','tormenta']]},
 gran:{n:'Gran Copa',d:'Seis carreras contra los mejores. Se abre con tres trofeos.',sk:1,pr:2500,lock:3,r:[['bosque','dia'],['ciudad','noche'],['volcan','tarde'],['luna','dia'],['nieve','tormenta'],['jupiter','tarde']]}};
const hoy=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const Serie={
  L:null,C:null,
  /* ---------- liga: diez pilotos, cinco fechas; suben tres y bajan tres ---------- */
  liga(){if(this.L)return this.L;const s=store.get('liga',null);return this.L=s&&s.r?s:this.season(0)},
  season(d,old){const R=Math.random,sh=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=R()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l},maps=['bosque','desierto','nieve','diablo','jupiter','luna','volcan','ciudad','casa'].filter(m=>STAGES.some(s=>s.id==m)),pool=d<1?maps.slice(0,3).concat('casa','luna'):maps,cl=['dia','tarde','amanecer','noche','tormenta'];
    const s={d,j:0,me:0,n:(old?.n||0)+1,top:Math.max(d,old?.top||0),r:sh(PILOTOS).slice(0,9).map(n=>({n,p:0})),cal:sh(pool).slice(0,5).map(m=>[m,cl[R()*(d<1?3:5)|0]])};store.set('liga',s);return this.L=s},
  copa(id){const all=this.C||(this.C=store.get('copas',{st:{},tr:{}}));const c=all.st[id]||(all.st[id]={j:0,me:0,r:PILOTOS.slice(0,5).map(n=>({n,p:0}))});return c},
  trofeos(){this.copa('grava');return Object.keys(this.C.tr).length},
  abierta(id){return this.trofeos()>=(COPAS[id].lock||0)},
  /* carrera que toca según el modo elegido */
  round(cfg){if(cfg.mode=='liga'){const s=this.liga(),c=s.cal[s.j%s.cal.length];return{k:'liga',stage:c[0],mood:c[1],sk:LIGAS[s.d][2],s,n:s.cal.length}}if(cfg.mode=='copa'){const D=COPAS[cfg.copa],s=this.copa(cfg.copa),c=D.r[s.j%D.r.length];return{k:'copa',stage:c[0],mood:c[1],sk:D.sk,s,n:D.r.length,D}}return null},
  /* quién corre contra ti: en la liga rotan, con prioridad a los de arriba */
  rivals(e,n){if(e.k=='copa')return e.s.r.slice(0,n).map(p=>p.n);const L=[...e.s.r].sort((a,b)=>b.p-a.p),a=L.slice(0,n-1),b=L.slice(n-1);return[...a,b[(e.s.j*3+e.s.n)%b.length]].map(p=>p.n)},
  table(s,hl){const L=[...s.r.map(p=>({...p})),{n:'Tú',p:s.me,me:1}].sort((a,b)=>b.p-a.p||(b.me?1:0)-(a.me?1:0));return{L,pos:1+L.findIndex(p=>p.me)}},
  html(s,liga){const{L}=this.table(s),n=L.length;return`<table class="tb">${L.map((p,i)=>`<tr class="${p.me?'me ':''}${liga?i<3?'up':i>n-4?'dw':'':i<3?'up':''}"><td>${i+1}. ${p.n}</td><td>${p.p}</td></tr>`).join('')}</table>`},
  /* order: nombres en orden de llegada; devuelve título, html y monedas */
  result(cfg,order){const e=this.round(cfg),s=e.s;order.forEach((n,i)=>{const p=PTS[i]||0;if(n=='Tú')s.me+=p;else{const r=s.r.find(r=>r.n==n);if(r)r.p+=p}});
    for(const r of s.r)if(!order.includes(r.n))r.p+=[0,1,2,3,4,5,6,8][Math.random()*8|0];s.j++;const P=1+order.indexOf('Tú'),{pos}=this.table(s),end=s.j>=e.n,tab=this.html(s,e.k=='liga');
    if(!end){e.k=='liga'?store.set('liga',s):store.set('copas',this.C);return{t:P==1?'¡Ganaste!':P+'.º lugar',h:`<p>Fecha ${s.j} de ${e.n}. Vas en ${pos}.º lugar.</p>${tab}`,n:[180,130,100,70,50,40][P-1]*e.sk*1.2,next:1,P}}
    if(e.k=='liga'){const d=s.d,up=pos<=3&&d<LIGAS.length-1,dw=pos>=8&&d>0,champ=pos==1,nd=d+(up?1:dw?-1:0),n=([700,450,320][pos-1]||80)*(1+d*.5);this.season(nd,s);this.last={up,dw,pos,d};
      return{t:champ?'¡Campeón de la liga '+LIGAS[d][0]+'!':up?'¡Subes de liga!':dw?'Bajas de liga':'Fin de la temporada',h:`${this.badge(nd,1)}<p>Terminaste ${pos}.º en la liga ${LIGAS[d][0]}. ${up?'La próxima temporada corres en la liga '+LIGAS[nd][0]+'.':dw?'Toca volver a la liga '+LIGAS[nd][0]+'.':d==LIGAS.length-1&&pos<=3?'Ya estás en la cima: ahora defiende tu lugar.':'Sigues en la misma liga.'}</p>${tab}`,n,next:1,P,end:1}}
    const old=this.C.tr[cfg.copa]||9;if(pos<=3)this.C.tr[cfg.copa]=Math.min(old,pos);delete this.C.st[cfg.copa];store.set('copas',this.C);return{t:pos==1?'¡Campeón de la '+e.D.n+'!':'Fin de la '+e.D.n,h:`${pos<=3?this.cup(pos,84):''}<p>Terminaste ${pos}.º de ${s.r.length+1}.</p>${tab}`,n:e.D.pr*([1,.6,.4][pos-1]||.1),P,end:1}},
  reset(cfg){if(cfg.mode=='copa'){this.copa(cfg.copa);delete this.C.st[cfg.copa];store.set('copas',this.C)}},
  badge(d,big){const[n,c]=LIGAS[d];return`<span class="lg${big?' big':''}" style="--c:${c}"><svg viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2 37 8v14c0 11-8 17-17 20C11 39 3 33 3 22V8Z" fill="${c}" stroke="#14161a" stroke-width="3" stroke-linejoin="round"/>${Array.from({length:d%3+1},(_,i)=>{const y=[[22],[18,27],[14,22,30]][d%3][i];return`<path d="M11 ${y}l9-5 9 5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`}).join('')}</svg>${n}</span>`},
  cup(p,s=26){const c=['#f0b400','#b9c2cb','#b8733a'][p-1];return`<svg class="cup" viewBox="0 0 40 40" width="${s}" height="${s}" role="img" aria-label="Trofeo de ${['oro','plata','bronce'][p-1]}"><path d="M10 5h20v11a10 10 0 0 1-20 0ZM17 25h6v6h-6ZM11 31h18v5H11Z" fill="${c}" stroke="#14161a" stroke-width="2.4" stroke-linejoin="round"/><path d="M10 9H4v3a7 7 0 0 0 7 7M30 9h6v3a7 7 0 0 1-7 7" fill="none" stroke="#14161a" stroke-width="2.4"/></svg>`}
};
/* ---------- retos diarios ---------- */
const RETOS=[['salto',45,'Haz un salto de 45 m',160,1],['salto',70,'Haz un salto de 70 m',260,1],['derrape',2500,'Junta 2500 puntos de derrape',180],['gana',1,'Gana una carrera',180],['gana',2,'Gana 2 carreras',300],['mata',6,'Destruye 6 coches en la arena',180],['gol',3,'Mete 3 goles',200],['km',8,'Recorre 8 km',160],['km',15,'Recorre 15 km',260],['aro',8,'Pasa por 8 aros en Saltos 4x4',180],['rally',2,'Termina 2 etapas de rally',200],['terror',1,'Sobrevive una noche de terror',320],['bulto',5,'Entrega 5 bultos en Carga',200],['alud',1,'Escapa de una avalancha',240],['serie',1,'Corre una fecha de liga o copa',150],['pirueta',2,'Haz 2 piruetas completas',220],['bomba',3,'Pasa la bomba 3 veces',180]];
const Reto={
  s:null,on:null,
  get(){const d=hoy();if(!this.s)this.s=store.get('retos',null);if(!this.s||this.s.d!=d){const r=RNG(d),L=[...RETOS.keys()],q=[];while(q.length<3){const i=L.splice(r()*L.length|0,1)[0];if(!q.some(j=>RETOS[j][0]==RETOS[i][0]))q.push(i)}this.s={d,q,v:[0,0,0],ok:[0,0,0],all:0};store.set('retos',this.s)}return this.s},
  hit(k,n=1){const s=this.get();let ch=0;s.q.forEach((i,j)=>{const r=RETOS[i];if(r[0]!=k||s.ok[j])return;const v=r[4]?Math.max(s.v[j],n):s.v[j]+n;if(v==s.v[j])return;s.v[j]=v;ch=1;if(v>=r[1]){s.ok[j]=1;const c=wallet.earn(r[3]);this.on?.('Reto cumplido: '+r[2]+'. +'+c+' monedas')}});if(ch){if(s.ok.every(x=>x)&&!s.all){s.all=1;const c=wallet.earn(300);setTimeout(()=>this.on?.('¡Los tres retos del día! +'+c+' monedas'),2600)}store.set('retos',s)}},
  html(){const s=this.get();return s.q.map((i,j)=>{const r=RETOS[i],k=clamp(s.v[j]/r[1],0,1);return`<div class="rt${s.ok[j]?' ok':''}"><b>${r[2]}</b><em>${s.ok[j]?'Listo':'+'+r[3]}</em><i style="--v:${(k*100).toFixed(0)}%"></i></div>`}).join('')}
};
