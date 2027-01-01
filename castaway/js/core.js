// Estado global serializable, eventos y utilidades compartidas.
import * as THREE from 'three';
export {clamp,lerp,smooth,hash2,rng,noise2} from './world.js';
export const V3=THREE.Vector3;
export const G={};// referencias vivas (no se guardan)
export const newState=()=>({v:3,seed:Math.random()*1e6|0,t:0,day:1,hour:8.2,name:'Alex',look:{body:'player_m',skin:0,hair:0,hairC:0},looks:{jake:{},mandy:{}},
  p:{x:20,y:4,z:1020,yaw:0,hunger:72,thirst:62,energy:80,sleep:86,temp:36.8,health:78,stress:45,hyg:70,wet:0,wounds:[],sick:0,poison:0},
  inv:[],hand:null,tool:null,taken:{},trees:[],coco:{},builds:[],sites:[],items:[],fires:[],flags:{},quest:{main:0,step:0,done:[],side:{}},journal:[],found:{},
  npc:{jake:{on:0,x:20,z:1014,rel:46,rom:0,romS:'',trust:50,mood:40,hunger:70,thirst:60,energy:75,health:62,stress:55,mem:[],order:'',known:{}},mandy:{on:0,x:300,z:925,rel:42,rom:0,romS:'',trust:46,mood:35,hunger:70,thirst:60,energy:75,health:80,stress:60,mem:[],order:'',known:{}}},
  jm:{rel:52,mood:0},weather:{k:'claro',cloud:.35,storm:0,fog:0,rain:0,wind:1,next:3},animals:{},promises:[],stats:{fish:0,trees:0,built:0,cooked:0,km:0},rescue:0,ending:'',veh:[],free:{},av:null});
export let S=newState();export const setState=s=>{S=s;return s};
const L={};export const on=(e,f)=>(L[e]||=[]).push(f);export const emit=(e,...a)=>(L[e]||[]).forEach(f=>f(...a));
export const rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);export const pick=a=>a[Math.random()*a.length|0];export const chance=p=>Math.random()<p;
export const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const angD=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const isNight=()=>S.hour<5.7||S.hour>18.7;
export const fmtH=h=>`${String(h|0).padStart(2,'0')}:${String((h%1)*60|0).padStart(2,'0')}`;
export const sleep=s=>({wait:s});

// ---------- carácter: cambia ánimo, tareas preferidas, conversación, estrés y vínculos
export const PERS={
 natural:{n:'Original',d:'Se comporta como en la historia.'},
 alegre:{n:'Alegre',d:'Sonríe, busca conversación y se le quiere antes.',w:{hablar:1.6,duo:1.4},mood:12,stress:.8,gain:1.15,e:{smile:.35}},
 sereno:{n:'Sereno',d:'Aguanta tormentas y noches sin alterarse. Perdona rápido.',w:{descanso:1.4,plantas:1.3},stress:.55,forgive:.5,e:{smile:.1}},
 valiente:{n:'Valiente',d:'Tala, explora y pesca sin que se lo pidas. Se asusta poco.',w:{talar:1.8,pescar:1.5,madera:1.2,descanso:.7},stress:.6,trust:-8,e:{browDown:.12}},
 timido:{n:'Tímido',d:'Habla menos y tarda más en abrirse. Prefiere las plantas.',w:{hablar:.4,duo:.6,plantas:1.5,solo:1.5},stress:1.3,gain:.85,rom:.8,e:{browSad:.18}},
 grunon:{n:'Gruñón',d:'Le cuesta sonreír y se ofende más, pero construye sin parar.',w:{hablar:.6,construir:1.6,duo:1.2},mood:-12,gain:.8,forgive:1.6,e:{browDown:.3,press:.2}},
 trabajador:{n:'Trabajador',d:'Junta leña, construye y cocina. Se cansa menos.',w:{madera:1.8,construir:1.8,talar:1.5,cocinar:1.4,descanso:.5},energy:.7},
 carinoso:{n:'Cariñoso',d:'Se acerca, conversa y crea lazos con facilidad.',w:{hablar:1.4,cocinar:1.3},mood:6,gain:1.1,rom:1.35,e:{smile:.25,browUp:.1}}};
export const per=w=>PERS[(w==='p'?S.look:S.looks?.[w])?.per]||PERS.natural;
