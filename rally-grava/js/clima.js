'use strict';
/* Climas nuevos y física de cada clima. climaFis() da los números; CarPhysics los usa (js/physics.js):
   mu agarre (1 = seco), aqua charcos que hacen flotar las llantas a alta velocidad, v viento, arr freno del suelo blando */
{const{dia,tormenta}=MOODS,cambia=MOODS.cambia;delete MOODS.cambia;
MOODS.nevada={...tormenta,name:'Nevada',el:24,az:-60,sun:'#e4ecf6',sunI:1.9,zen:'#8593a3',hor:'#c3ccd6',glow:'#eef2f8',glowI:.3,ground:'#6c737c',cl:'#cfd7e0',cs:'#78838f',fog:'#b7c1cc',fogS:'#cdd5dd',den:.0044,k:.006,env:1.6,exp:1,wet:0,rain:0,nieva:1,g:{lift:[0,.002,.008],gain:[.97,1,1.04],gam:1,sat:.9,con:1.06}};
MOODS.niebla={...tormenta,name:'Niebla',el:17,az:60,sun:'#e6e4dc',sunI:1.5,zen:'#a3adb4',hor:'#bcc3c6',glow:'#efeade',glowI:.35,ground:'#50544f',cl:'#c4cacc',cs:'#8c959a',fog:'#b0b8bb',fogS:'#cbcbc4',den:.0125,k:.003,vol:.5,env:1.6,exp:1.02,wet:0,rain:0,bruma:1,g:{lift:[.002,.004,.006],gain:[1,1,1],gam:1,sat:.88,con:1.04}};
MOODS.viento={...dia,name:'Ventarrón',el:29,az:-20,sun:'#ffe9cc',sunI:4.3,zen:'#4a78b0',hor:'#cfc9b8',cov:.62,cl:'#f2ead9',cs:'#7f8794',fog:'#c3bba6',fogS:'#e6d8b8',den:.0019,vol:.7,env:1.05,exp:.9,sopla:1};
MOODS.cambia=cambia}

const CLF=(n,t,mu,o)=>({n,t,mu,aqua:0,v:0,arr:0,...o});
const CLIMAS={
 tierra:{dia:CLF('Tierra seca','Agarre completo.',1),
  amanecer:CLF('Rocío','El camino amanece un poco húmedo.',.96),
  tarde:CLF('Tierra tibia','Es cuando mejor agarran las llantas.',1.03),
  noche:CLF('Tierra fría','De noche las llantas agarran un poco menos.',.95),
  tormenta:CLF('Lluvia','Resbala, frena más largo y a alta velocidad flotas en los charcos.',.64,{aqua:1,arr:.02,v:.35}),
  nevada:CLF('Nieve fresca','Muy resbaloso. Afloja antes de la curva: la nieve suelta también te frena.',.5,{arr:.05}),
  niebla:CLF('Niebla','Suelo húmedo y casi no ves lo que viene.',.9),
  viento:CLF('Ventarrón','Las ráfagas te empujan de lado, más si vas en el aire.',.98,{v:1})},
 arena:{dia:CLF('Arena firme','Agarre completo.',1),
  amanecer:CLF('Arena fresca','Compacta: agarra bien.',1.02),
  tarde:CLF('Arena caliente','Se afloja y te frena un poco.',.95,{arr:.02}),
  noche:CLF('Arena fría','Agarra un poco menos.',.96),
  tormenta:CLF('Tormenta de arena','Ráfagas fuertes y arena suelta que te frena.',.84,{v:1,arr:.045}),
  nevada:CLF('Nieve sobre arena','Muy resbaloso. Afloja antes de la curva.',.52,{arr:.05}),
  niebla:CLF('Niebla','Arena húmeda y casi no ves lo que viene.',.94),
  viento:CLF('Ventarrón','Las ráfagas te empujan de lado, más si vas en el aire.',.97,{v:1.15})},
 nieve:{dia:CLF('Nieve compacta','Resbala: frena antes y gira suave.',.8),
  amanecer:CLF('Nieve dura','La más firme del día, pero resbala.',.85),
  tarde:CLF('Nieve aguada','El sol la ablanda: resbala y te frena.',.76,{arr:.035}),
  noche:CLF('Hielo nocturno','De noche se congela: es cuando más resbala.',.64),
  tormenta:CLF('Ventisca','Nieve suelta, viento de lado y poco agarre.',.68,{v:.9,arr:.05}),
  nevada:CLF('Nieve fresca','Muy resbaloso, y la nieve suelta te frena.',.7,{arr:.06}),
  niebla:CLF('Niebla helada','Una capa de hielo y poca vista.',.72),
  viento:CLF('Viento helado','Ráfagas de lado sobre nieve resbalosa.',.77,{v:1})},
 asfalto:{tormenta:CLF('Asfalto mojado','Charcos: a alta velocidad las llantas flotan.',.74,{aqua:1}),nevada:CLF('Asfalto nevado','Casi hielo: frena muy antes.',.5,{arr:.03})}};
CLIMAS.tierra.cambia=CLF('Cambia a tormenta','Empieza seco. Cuando llueve, el camino resbala.',1);
CLIMAS.arena.cambia=CLF('Cambia a tormenta','Empieza firme. Al final, viento y arena suelta.',1);
CLIMAS.nieve.cambia=CLF('Cambia a ventisca','Empieza compacta y termina en ventisca.',.8);
const CL0=CLF('','',1);
const sinClima=s=>!!(s.moon||s.room||s.lava);
const conNieve=(M,s)=>!!M.nieva&&!s.snow&&!s.jup&&!sinClima(s);
/* clima id sobre el terreno s; k (0 a 1) mezcla del seco a la tormenta para "Cambia a tormenta" */
function climaFis(s,id,k=0){
  if(sinClima(s))return CL0;const T=s.urban?CLIMAS.asfalto:s.snow?CLIMAS.nieve:s.canyon?CLIMAS.arena:CLIMAS.tierra;
  if(s.llueve)id=id=='nevada'?id:'tormenta'; // mapas donde siempre llueve
  if(s.urban)return T[id]||T.tormenta;if(s.jup&&id=='nevada')id='dia';
  if(id=='cambia'&&k>0){const a=T.dia,b=T.tormenta,r={...T.cambia};for(const f of['mu','aqua','v','arr'])r[f]=lerp(a[f],b[f],k);return r}
  return T[id]||T.dia}
