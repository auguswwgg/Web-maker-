'use strict';
/* Un audio del jugador como música o como claxon. Se guarda en IndexedDB de este navegador, junto a los videos */
const Musica=(()=>{const $=i=>document.getElementById(i);let G=null,a=null,url='',nodo=null,ga=null,oye=false,calla=false;
  const say=t=>$('mue').textContent=t,modo=()=>G.cfg.mum?1:0;
  function carga(b){suelta();url=URL.createObjectURL(b);a=document.createElement('video');a.className='vid';a.playsInline=true;a.preload='auto';a.src=url;document.body.append(a);a.onended=()=>{oye=false;ui()};return new Promise((ok,no)=>{const t=setTimeout(no,15000);a.onloadedmetadata=()=>{clearTimeout(t);ok()};a.onerror=()=>{clearTimeout(t);no()};a.load()})}
  function suelta(){if(!a)return;a.pause();a.remove();nodo?.disconnect();ga?.disconnect();URL.revokeObjectURL(url);a=nodo=ga=null;oye=false;if(G)G.snd.propia=false}
  function cable(){const s=G.snd;if(!a||!s.ctx)return false;if(!nodo){nodo=s.ctx.createMediaElementSource(a);ga=s.ctx.createGain();nodo.connect(ga).connect(s.out)}ga.gain.value=(G.cfg.muv??.6)*(modo()?s.clv:1);return true}
  const toca=()=>{if(cable())a.play().catch(()=>{})};
  function claxon(){if(!a||!modo()||!cable())return false;a.loop=false;a.currentTime=0;toca();return true}
  /* la música sigue al juego: calla en pausa, en el modo de terror y si se apaga la música */
  function sigue(off){if(!a)return;const si=!modo()&&!Panel.oyendo()&&G.snd.music&&!off&&!document.hidden;G.snd.propia=!modo();if(modo()){if(a.loop){a.loop=false;a.pause()}return}if(oye)return;a.loop=true;if(si&&a.paused&&G.snd.ctx?.state=='running'){if(!calla){calla=true;setTimeout(()=>calla=false,1500);toca()}}else if(!si&&!a.paused)a.pause()}
  function ui(){$('muo').hidden=!a;[...$('mum').children].forEach((b,n)=>b.setAttribute('aria-pressed',n==modo()));$('muv').value=G.cfg.muv??.6;$('mup').hidden=!modo();$('mup').textContent=oye?'Parar':'Escuchar'}
  function init(g){G=g;$('muf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>4e7){say('Ese audio pesa demasiado. Usa uno de menos de 40 MB.');return}try{await carga(f);say(await Panel.pon('sonido',f)?'Guardado en este aparato.':'Suena, pero no hay espacio para guardarlo.')}catch(x){suelta();say('No se pudo abrir ese audio. Prueba con MP3, M4A o WAV.')}ui()};
    [...$('mum').children].forEach((b,n)=>b.onclick=()=>{G.cfg.mum=n;if(a)a.pause();oye=false;G.save();ui()});$('muv').oninput=e=>{G.cfg.muv=+e.target.value;cable()};$('muv').onchange=()=>G.save();
    $('mup').onclick=()=>{if(oye){a.pause();oye=false}else if(cable()){a.currentTime=0;oye=true;toca()}ui()};$('muq').onclick=()=>{suelta();Panel.borra('sonido');say('');ui()};ui();Panel.lee('sonido').then(b=>b&&!a&&carga(b).then(ui,()=>suelta()))}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)a?.pause()});
  /* el motor de sonido se hizo de nuevo: el reproductor tiene que ser otro */
  addEventListener('otrosonido',()=>{if(a)Panel.lee('sonido').then(b=>b?carga(b).then(ui,()=>suelta()):suelta())});
  return{init,claxon,sigue,get a(){return a}}})();
