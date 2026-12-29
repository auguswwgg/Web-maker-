'use strict';
/* Copia de lo desbloqueado en la cuenta de Claude del jugador (capacidades db y user).
   Solo cosas permanentes (coches, mejoras, calcomanías), nunca monedas ni consumibles. Al juntar dos aparatos gana el nivel más alto: nada se pierde */
const Nube=(()=>{const FIJO=new Map(SHOP.filter(i=>!i.use&&!i.need&&!i.rb).map(i=>[i.id,Math.max(1,i.p?.length||1)]));let casa=null;const espera=new Promise(f=>casa=f);let doc=null,arriba={},tm=0,ocup=false,otra=false;
  const limpio=o=>{const r={};if(o&&typeof o=='object')for(const[k,m]of FIJO){const v=Math.floor(+o[k]);if(v>0)r[k]=Math.min(v,m)}return r},falta=()=>{const l=limpio(wallet.s.own);return Object.keys(l).some(k=>l[k]>(arriba[k]||0))};
  /* sin conexión: hasta tres intentos más, espaciados */
  let v=0;const luego=g=>{if(v++<3)setTimeout(()=>junta(g),v*15000)};
  /* baja lo guardado, lo suma a este aparato y sube lo que falte */
  async function junta(g){if(!doc)return;if(ocup){otra=true;return}ocup=true;try{const s=await doc.get();if(!(s.metadata&&s.metadata.fromCache)){arriba=limpio(s.exists?s.data().own:null);let n=0;for(const k in arriba)if(arriba[k]>wallet.lvl(k)){wallet.s.own[k]=arriba[k];n++}if(n){store.set('shop',wallet.s);try{g?.(n)}catch(e){console.error('nube',e)}}
      if(falta()){const t={...arriba};for(const[k,v]of Object.entries(limpio(wallet.s.own)))t[k]=Math.max(v,t[k]||0);await doc.set({own:t});arriba=t}Nube.ok=true;Nube.cambia?.()}else luego(g)}catch(e){Nube.ok=false;Nube.cambia?.();luego(g)}ocup=false;if(otra){otra=false;junta(g)}}
  async function init(g){const w=wallet.save;wallet.save=function(){w.call(wallet);if(doc&&falta()){clearTimeout(tm);tm=setTimeout(()=>junta(g),800)}};
    try{const c=window.claude;if(typeof c?.use!='function'){casa(null);return}const[db,u]=await Promise.all([c.use('db'),c.use('user')]);const id=db&&u?await u.id():null;casa(id?{db,id}:null);if(!id)return;doc=db.doc('data/users/'+id+'/juego');await junta(g)}catch(e){casa(null)}}
  return{init,casa:espera,ok:false,cambia:null}})();
