'use strict';
/* Suspensiones del Taller. u: cuánto sube la carrocería (m), t: recorrido extra, k: tamaño de llanta, w: ancho extra, paso: altura de piedra que trepan las ruedas */
const SUSP=[{n:'De serie',d:'La altura original de cada coche.'},
 {n:'Levantada',d:'Sube un poco y pasa sobre piedras chicas.',u:.08,t:.08,k:1.08,w:.02,paso:.55,off:1.12,s:[0,1,0]},
 {n:'Todoterreno 4x4',d:'Más alta, llantas grandes y resortes largos. Trepa piedras medianas.',u:.17,t:.17,k:1.17,w:.05,paso:.95,off:1.24,s:[0,2,0]},
 {n:'Extrema',d:'La más alta, con llantas enormes. Trepa piedras grandes y aguanta saltos fuertes.',u:.28,t:.27,k:1.28,w:.09,paso:1.6,off:1.36,s:[0,3,0]}];
/* devuelve la ficha del coche con esa suspensión. yc: centro del hueco de la rueda; alt: centro de la rueda en reposo; sube: cuánto se alejó del suelo */
function conSusp(S,i){const e=SUSP[i];if(!e||!e.u||S.hw||S.tank)return S;const r0=S.r,yc=r0+(S.lift||0),r=Math.min(r0*e.k,S.arch>.1?S.arch*.98+e.u*.45:9);
  return{...S,sus:i,yc,alt:yc-e.u,sube:e.u+r-r0,r,tw:S.tw+e.w,travel:(S.travel||.34)+e.t,largo:S.travel||0,paso:e.paso,off:Math.max(S.off||1,e.off),stat:S.stat.map((v,k)=>clamp(v+e.s[k],1,10))}}
