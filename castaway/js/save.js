// Guardado automático y manual (tres espacios) en el almacenamiento local del navegador.
import {G,S,fmtH,setState,newState} from './core.js';import {ents} from './items.js';import {QUESTS} from './story.js';
const K='castaway_';const get=k=>{try{return localStorage.getItem(K+k)}catch(e){return null}};const put=(k,v)=>{try{localStorage.setItem(K+k,v);return true}catch(e){return false}};export{get,put};
export class Saver{constructor(){this.t=90}
  pack(){const P=G.pl;Object.assign(S.p,{x:P.p.x,y:P.p.y,z:P.p.z,yaw:P.cy});for(const n of['jake','mandy']){const a=G[n];if(a.live){Object.assign(S.npc[n],{x:a.p.x,y:a.p.y,z:a.p.z,yaw:a.yaw})}}S.items=ents.filter(e=>!e.key&&!e.held&&e.mesh.position.distanceTo(P.p)<2500).slice(-220).map(e=>({id:e.id,d:e.data,k:e.keep,p:e.mesh.position.toArray().map(v=>+v.toFixed(2)),q:e.mesh.quaternion.toArray().map(v=>+v.toFixed(3))}));return JSON.stringify({m:{day:S.day,h:fmtH(S.hour),c:QUESTS[S.quest.main]?.t||'Una nueva vida',at:Date.now()},s:S})}
  ok(){return G.running&&!G.av?.cur?.solo&&!G.scene_&&!G.pl.down&&!G.pl.rag&&!S.flags.wave&&!G.duets.cur&&!G.pl.climbing&&!G.pl.lad&&!G.pl.resting}
  auto(){if(!this.ok())return;if(put('auto',this.pack()))G.ui.log('Partida guardada');this.t=120}
  tick(dt){if((this.t-=dt)<0){this.t=12;this.auto()}}
  meta(k){const j=get(k);if(!j)return null;try{return JSON.parse(j).m}catch(e){return null}}
  has(k='auto'){return!!this.meta(k)}
  read(k){try{const s=JSON.parse(get(k)).s;const n=newState();for(const q in n)if(s[q]===undefined)s[q]=n[q];return s}catch(e){return null}}
  label(k){const m=this.meta(k);return m?`Día ${m.day}, ${m.h}. ${m.c}`:'Vacío'}
  /** recarga la página con la partida elegida */
  load(k){try{sessionStorage.setItem(K+'boot',k)}catch(e){}G.reload()}
  boot(){try{const k=sessionStorage.getItem(K+'boot');sessionStorage.removeItem(K+'boot');return k}catch(e){return null}}
  async menu(w){const O=w?['1','2','3']:['auto','1','2','3'];if(w&&!this.ok()){G.ui.toast('Ahora no se puede guardar.');return}const i=await G.ui.choose(w?'¿En qué espacio guardas?':'¿Qué partida cargas?',O.map(k=>`${k==='auto'?'Autoguardado':'Espacio '+k}: ${this.label(k)}`));if(i<0)return;if(w){G.ui.toast(put(O[i],this.pack())?'Partida guardada.':'El navegador no permite guardar aquí.')}else if(this.has(O[i]))return G.start?G.start(O[i]):this.load(O[i]);else G.ui.toast('Ese espacio está vacío.')}
}
