'use strict';
/* Coches: carrocería lofteada por secciones; los detalles (vidrio, faros, líneas, vinilo, barro) se resuelven en el shader.
   Ejes locales: +z adelante, +y arriba, +x izquierda. Secciones: [z, bajo, cintura, techo, medioAncho, medioAnchoTecho] */
const CARS=[
 {id:'colibri',name:'Fiestón R2',desc:'Ligero y ágil. Perdona los errores.',drive:'4x4',mass:1130,power:205,grip:1.03,steer:1.08,split:.5,stat:[6,8,9],
  axF:1.27,axR:-1.22,tw:.76,r:.325,arch:.415,
  sec:[[-1.96,.4,.84,.88,.78,.58],[-1.91,.31,.92,.98,.85,.62],[-1.74,.27,.95,1.2,.87,.6],[-1.45,.24,.96,1.41,.895,.58],[-.9,.22,.95,1.475,.9,.6],[-.2,.21,.94,1.465,.9,.6],[.22,.21,.93,1.4,.9,.585],[.5,.21,.92,1.22,.9,.62],[.84,.21,.9,.97,.89,.7],[1.2,.22,.86,.9,.885,.7],[1.6,.24,.79,.83,.865,.66],[1.88,.26,.7,.74,.83,.6],[1.97,.32,.62,.66,.76,.52]],
  ws:[.24,.86],rw:[-1.86,-1.42],sg:[-1.52,.52],bp:-.42,hl:[.42,.7,.58,.7],tl:[.52,.78,.72,.9],wing:{y:1.5,z:-1.6,w:.66,h:.1,c:.3},scoop:1,pods:1},
 {id:'lince',name:'Subarro Imprenta',desc:'Sedán equilibrado con tracción integral.',drive:'4x4',mass:1230,power:235,grip:1.06,steer:1,split:.46,stat:[7,9,7],
  axF:1.32,axR:-1.24,tw:.77,r:.33,arch:.42,
  sec:[[-2.2,.38,.88,.92,.79,.6],[-2.14,.3,.95,.99,.85,.67],[-1.8,.27,.97,1.01,.87,.68],[-1.5,.24,.96,1.06,.895,.64],[-1.05,.22,.95,1.34,.9,.58],[-.62,.21,.94,1.43,.9,.585],[-.1,.21,.93,1.43,.9,.585],[.22,.21,.92,1.35,.9,.58],[.55,.21,.91,1.15,.9,.62],[.88,.21,.89,.95,.89,.7],[1.3,.22,.85,.89,.885,.7],[1.7,.24,.78,.82,.86,.66],[2,.26,.69,.73,.83,.6],[2.1,.32,.61,.65,.75,.52]],
  ws:[.24,.9],rw:[-1.46,-.98],sg:[-1.24,.56],bp:-.34,hl:[.42,.7,.58,.69],tl:[.46,.76,.77,.87],wing:{y:1.36,z:-2.02,w:.74,h:.36,c:.32},scoop:1,hood:1,pods:1},
 {id:'cobra',name:'Lanchita Estratos',desc:'Bestia de los 80. Trasera, bruta y muy rápida.',drive:'Trasera',mass:1040,power:275,grip:1,steer:1.04,split:.06,stat:[10,5,8],
  axF:1.16,axR:-1.16,tw:.82,r:.335,arch:.43,
  sec:[[-1.96,.36,.86,.9,.86,.64],[-1.9,.28,.92,.97,.93,.68],[-1.6,.25,.95,1.03,.96,.66],[-1.2,.22,.95,1.17,.97,.6],[-.75,.2,.92,1.31,.95,.56],[-.25,.19,.89,1.33,.91,.565],[.1,.19,.87,1.26,.9,.56],[.45,.19,.84,1.05,.9,.6],[.78,.19,.81,.88,.9,.68],[1.15,.2,.77,.81,.91,.7],[1.5,.22,.69,.73,.88,.66],[1.82,.25,.58,.62,.84,.6],[1.94,.3,.5,.54,.77,.53]],
  ws:[.12,.8],rw:[-1.5,-.72],sg:[-.86,.5],bp:-2,hl:[.44,.74,.5,.6],tl:[.5,.86,.7,.84],wing:{y:1.36,z:-1.78,w:.86,h:.34,c:.4},scoop:1,hood:0,pods:1},
 {id:'mula',name:'Toyoya Jailux',desc:'Alta, pesada e imparable fuera del camino.',drive:'4x4',mass:1580,power:255,grip:1.02,steer:.94,split:.5,stat:[6,10,5],off:1.28,
  axF:1.42,axR:-1.4,tw:.82,r:.41,arch:.52,lift:.14,
  sec:[[-2.2,.48,1.08,1.12,.92,.84],[-2.15,.4,1.12,1.16,.955,.86],[-1.9,.36,1.13,1.17,.965,.87],[-1.5,.33,1.12,1.17,.965,.86],[-1.1,.32,1.11,1.2,.965,.8],[-.86,.31,1.1,1.66,.965,.66],[-.3,.3,1.09,1.74,.965,.67],[.15,.3,1.08,1.7,.965,.66],[.42,.3,1.07,1.5,.965,.68],[.78,.3,1.06,1.16,.96,.76],[1.3,.32,1.03,1.09,.95,.78],[1.8,.36,.98,1.03,.93,.76],[2.06,.4,.94,.98,.91,.76],[2.15,.46,.86,.9,.86,.7]],
  ws:[.16,.8],rw:[-1.14,-.8],sg:[-.94,.46],bp:-.3,hl:[.54,.82,.72,.86],tl:[.74,.9,.76,1.02],wing:null,scoop:0,hood:1,pods:2,rack:1},
 {id:'coyote',code:1,name:'Nager Velocirráptor',desc:'La reina del desierto: el mejor coche del juego. Solo se abre con el código secreto.',drive:'4x4',mass:1880,power:740,grip:1.2,steer:1.08,split:.44,stat:[10,10,10],off:1.34,x4:1,
  travel:.62,cg:.74,cam:.5,hy:.6,ht:1.75,hz:2.3,axF:1.62,axR:-1.6,tw:.9,r:.47,arch:.6,fl:5,bed:[-2.5,-1.12],
  sec:[[-2.62,.74,1.2,1.24,.95,.87],[-2.57,.64,1.27,1.31,.985,.91],[-2.2,.6,1.29,1.33,1,.92],[-1.25,.56,1.29,1.33,1,.92],[-1.02,.55,1.29,1.36,1,.9],[-.92,.55,1.29,1.84,1,.76],[-.5,.54,1.28,1.94,1,.76],[.15,.54,1.27,1.93,1,.76],[.46,.54,1.26,1.8,1,.76],[1.04,.54,1.25,1.35,1,.87],[1.4,.55,1.23,1.33,1,.89],[2.1,.6,1.19,1.27,.99,.88],[2.4,.66,1.12,1.2,.965,.86],[2.5,.74,1.0,1.08,.93,.82]],
  ws:[.3,1.02],rw:[-1.03,-.87],sg:[-.86,.6],bp:-.14,hl:[.6,.9,.94,1.09],tl:[.8,.96,.88,1.2],wing:null,scoop:0,hood:1,pods:2,bull:1,bar:1},
 {id:'tejon',name:'Yip Rangler',desc:'Todoterreno corto y cuadrado. Trepa y salta.',drive:'4x4',mass:1620,power:250,grip:1.05,steer:1.1,split:.5,stat:[6,10,8],off:1.38,x4:1,
  travel:.58,cg:.72,cam:.45,hy:.6,ht:1.75,hz:1.75,axF:1.26,axR:-1.2,tw:.84,r:.46,arch:.57,fl:6,hr:.11,
  sec:[[-1.98,.68,1.2,1.24,.82,.76],[-1.94,.6,1.22,1.78,.84,.74],[-1.86,.57,1.22,1.89,.85,.76],[-.6,.55,1.22,1.93,.85,.77],[.24,.55,1.21,1.91,.85,.77],[.4,.55,1.2,1.84,.85,.76],[.62,.55,1.19,1.3,.845,.75],[.74,.56,1.18,1.22,.83,.74],[1.3,.58,1.16,1.2,.8,.71],[1.72,.62,1.13,1.17,.77,.69],[1.86,.66,1.09,1.13,.755,.67],[1.92,.72,1.0,1.04,.73,.64]],
  ws:[.35,.68],rw:[-3,-2.9],sg:[-1.72,.5],bp:-.5,hl:[.44,.67,.84,1.07],tl:[.62,.78,.86,1.08],wing:null,scoop:0,pods:2,bull:1,spare:1},
 {id:'titan',name:'Tumba Digger',desc:'Llantas gigantes. Pasa por encima de todo.',drive:'4x4',mass:3100,power:640,grip:1.1,steer:1,split:.5,stat:[10,10,4],off:1.42,x4:1,
  travel:.85,cg:1.12,cam:1.2,hy:1.05,ht:2.4,hz:2.2,axF:1.55,axR:-1.55,tw:1.22,r:.8,arch:.86,fl:3,bed:[-2.4,-1.12],
  sec:[[-2.5,1.46,1.86,1.9,.95,.87],[-2.45,1.36,1.93,1.97,.985,.91],[-2.1,1.32,1.95,1.99,1,.92],[-1.25,1.28,1.95,1.99,1,.92],[-1.02,1.27,1.95,2.02,1,.9],[-.92,1.27,1.95,2.48,1,.76],[-.5,1.26,1.94,2.56,1,.76],[.15,1.26,1.93,2.55,1,.76],[.46,1.26,1.92,2.43,1,.76],[1.04,1.26,1.91,2.01,1,.87],[1.4,1.27,1.89,1.99,1,.89],[2.0,1.32,1.85,1.93,.99,.88],[2.3,1.38,1.78,1.86,.965,.86],[2.4,1.46,1.66,1.74,.93,.82]],
  ws:[.3,1.02],rw:[-1.03,-.87],sg:[-.86,.6],bp:-.14,hl:[.6,.9,1.6,1.76],tl:[.8,.96,1.54,1.86],wing:null,scoop:0,hood:1,pods:2,bar:1,axle:1},
 /* de la tienda (shop: precio). st: [parrilla 0 malla·1 ninguna·2 barrotes, celdas por faro (0 = barra), calaveras 0 segmentos·1 redondas·2 barra] */
 {id:'tsurito',shop:400,name:'Nizán Tsurito',desc:'El eterno del barrio. Ligero, noble y barato.',drive:'Trasera',mass:960,power:165,grip:1.03,steer:1.1,split:.2,stat:[5,8,9],st:[0,1,0],rc:[.62,.63,.65],
  axF:1.26,axR:-1.2,tw:.73,r:.31,arch:.39,
  sec:[[-2.12,.4,.86,.9,.76,.6],[-2.06,.31,.93,.96,.82,.67],[-1.75,.27,.95,.99,.84,.69],[-1.42,.25,.95,1.02,.85,.66],[-1.05,.23,.94,1.32,.855,.6],[-.75,.22,.93,1.4,.855,.6],[-.1,.22,.92,1.405,.855,.6],[.2,.22,.91,1.35,.855,.595],[.5,.22,.9,1.14,.855,.63],[.8,.22,.88,.94,.85,.7],[1.3,.23,.85,.9,.845,.7],[1.8,.25,.8,.85,.83,.68],[2.06,.28,.73,.78,.8,.64],[2.13,.34,.64,.68,.74,.58]],
  ws:[.22,.82],rw:[-1.4,-.94],sg:[-1.2,.5],bp:-.32,hl:[.45,.75,.57,.71],hr:.015,tl:[.44,.76,.72,.87],wing:null,scoop:0,pods:0},
 {id:'vocho',shop:600,name:'Bolsvagen Vocho',desc:'Redondito y con el motor atrás. Todos lo quieren.',drive:'Trasera',mass:840,power:160,grip:1.02,steer:1.12,split:.05,stat:[5,8,10],st:[1,1,0],rc:[.8,.8,.78],
  axF:1.2,axR:-1.2,tw:.7,r:.33,arch:.41,fl:1.55,fr:.115,fx:.69,
  sec:[[-1.95,.4,.56,.6,.5,.34],[-1.86,.32,.68,.75,.59,.4],[-1.6,.27,.84,1.0,.67,.46],[-1.25,.24,.92,1.23,.72,.5],[-.85,.23,.95,1.42,.745,.53],[-.35,.22,.95,1.51,.755,.55],[.05,.22,.94,1.49,.755,.55],[.36,.22,.93,1.34,.755,.54],[.66,.22,.92,1.02,.745,.54],[1.0,.23,.88,.96,.7,.46],[1.4,.26,.78,.87,.61,.38],[1.72,.3,.62,.72,.5,.3],[1.88,.36,.48,.56,.4,.24]],
  ws:[.14,.6],rw:[-1.32,-.86],sg:[-1.08,.32],bp:-.36,hl:[3,3.1,0,.1],tl:[3,3.1,0,.1],wing:null,scoop:0,pods:0},
 {id:'jimi',shop:900,name:'Susuki Jimmy',desc:'Chiquito, cuadrado y terco. Sube por donde sea.',drive:'4x4',mass:1130,power:200,grip:1.06,steer:1.16,split:.5,stat:[5,9,10],off:1.4,x4:1,st:[2,1,0],rc:[.2,.2,.21],
  travel:.56,cg:.7,cam:.3,hy:.58,ht:1.7,hz:1.62,axF:1.12,axR:-1.1,tw:.78,r:.41,arch:.51,fl:4.2,hr:.108,
  sec:[[-1.74,.64,1.16,1.2,.78,.72],[-1.71,.58,1.18,1.74,.795,.72],[-1.64,.55,1.18,1.85,.805,.74],[-.6,.53,1.18,1.88,.81,.75],[.2,.53,1.17,1.86,.81,.75],[.36,.53,1.17,1.79,.81,.745],[.62,.53,1.16,1.27,.8,.74],[.74,.54,1.15,1.21,.795,.72],[1.3,.56,1.13,1.18,.785,.71],[1.62,.6,1.11,1.15,.77,.69],[1.7,.66,1.04,1.08,.75,.67],[1.74,.72,.94,.98,.73,.64]],
  ws:[.3,.67],rw:[-3,-2.9],sg:[-1.5,.46],bp:-.5,hl:[.45,.67,.8,1.02],tl:[.56,.74,.66,.78],wing:null,scoop:0,pods:0,spare:1},
 {id:'mustango',shop:1500,name:'Fort Mustango',desc:'Cofre largo, V8 y mucha pata trasera.',drive:'Trasera',mass:1490,power:350,grip:1.03,steer:.98,split:.05,stat:[9,6,6],st:[0,1,0],rc:[.16,.16,.17],
  axF:1.4,axR:-1.32,tw:.81,r:.34,arch:.425,
  sec:[[-2.28,.42,.9,.94,.84,.66],[-2.22,.32,.98,1.02,.9,.72],[-1.9,.27,1.0,1.04,.94,.72],[-1.5,.24,.99,1.11,.955,.65],[-1.05,.22,.95,1.28,.945,.585],[-.55,.21,.93,1.34,.93,.58],[-.1,.21,.92,1.31,.93,.575],[.2,.21,.92,1.15,.93,.61],[.52,.21,.92,.99,.93,.73],[1.0,.21,.91,.97,.935,.76],[1.6,.23,.88,.94,.93,.76],[2.05,.26,.83,.88,.905,.74],[2.28,.3,.75,.8,.87,.7],[2.36,.36,.62,.67,.81,.62]],
  ws:[-.04,.52],rw:[-1.72,-1.0],sg:[-1.2,.2],bp:-2,hl:[.56,.8,.58,.72],hr:.03,tl:[.36,.8,.74,.92],wing:{y:1.12,z:-2.08,w:.78,h:.08,c:.24},scoop:0,hood:1,pods:0},
 {id:'cubo',shop:1800,name:'Mercebes Model G',desc:'Cubo de lujo con tres diferenciales. Pesa, pero nada lo para.',drive:'4x4',mass:2250,power:430,grip:1.08,steer:.98,split:.45,stat:[9,10,6],off:1.38,x4:1,st:[0,1,0],rc:[.2,.2,.21],
  travel:.58,cg:.74,cam:.5,hy:.6,ht:1.82,hz:2.05,axF:1.44,axR:-1.4,tw:.87,r:.45,arch:.56,fl:4.4,hr:.118,
  sec:[[-2.22,.66,1.24,1.28,.89,.83],[-2.19,.6,1.26,1.86,.91,.83],[-2.11,.57,1.26,1.97,.92,.85],[-.8,.55,1.26,2.0,.925,.86],[.3,.55,1.25,1.98,.925,.86],[.46,.55,1.25,1.9,.925,.855],[.76,.55,1.24,1.37,.92,.84],[.88,.56,1.23,1.3,.915,.83],[1.6,.58,1.22,1.28,.91,.83],[2.06,.62,1.21,1.26,.9,.82],[2.15,.68,1.14,1.19,.88,.8],[2.2,.76,1.02,1.06,.86,.76]],
  ws:[.38,.81],rw:[-3,-2.9],sg:[-1.98,.58],bp:-.62,hl:[.5,.74,.86,1.1],tl:[.66,.82,.78,.94],wing:null,scoop:0,pods:0,bull:1,spare:2},
 {id:'godzi',shop:2200,name:'Nizán Escailain',desc:'Leyenda de las calles. Turbo, tracción total y alerón.',drive:'4x4',mass:1410,power:370,grip:1.12,steer:1.04,split:.36,stat:[9,10,8],st:[0,2,1],rc:[.72,.6,.3],
  axF:1.36,axR:-1.3,tw:.8,r:.335,arch:.42,
  sec:[[-2.26,.38,.9,.94,.82,.64],[-2.2,.3,.97,1.01,.88,.7],[-1.85,.26,.99,1.03,.915,.71],[-1.5,.24,.98,1.07,.93,.66],[-1.08,.22,.95,1.29,.925,.59],[-.6,.21,.93,1.36,.915,.585],[-.1,.21,.92,1.355,.91,.58],[.2,.21,.92,1.24,.91,.59],[.55,.21,.91,1.02,.91,.68],[.88,.21,.9,.95,.915,.73],[1.35,.22,.87,.92,.92,.74],[1.8,.24,.82,.87,.9,.72],[2.12,.26,.73,.78,.87,.68],[2.24,.31,.62,.66,.8,.58]],
  ws:[.08,.7],rw:[-1.56,-1.02],sg:[-1.18,.36],bp:-2,hl:[.44,.78,.6,.71],hr:.03,tl:[.36,.78,.75,.9],wing:{y:1.36,z:-2.0,w:.78,h:.34,c:.32},scoop:0,hood:1,pods:0},
 {id:'porchi',shop:2600,name:'Porchi Novecientos',desc:'Motor atrás y faros redondos. Precisión de relojero, más o menos.',drive:'Trasera',mass:1290,power:385,grip:1.13,steer:1.06,split:.08,stat:[9,9,9],st:[1,1,2],rc:[.18,.18,.19],
  axF:1.24,axR:-1.24,tw:.81,r:.335,arch:.415,
  sec:[[-2.1,.4,.72,.78,.78,.6],[-2.04,.32,.83,.89,.88,.65],[-1.75,.27,.91,1.0,.945,.62],[-1.35,.24,.94,1.15,.965,.58],[-.9,.22,.92,1.27,.94,.55],[-.4,.21,.9,1.31,.915,.55],[0,.21,.89,1.27,.91,.55],[.35,.21,.88,1.09,.905,.57],[.68,.21,.87,.92,.905,.64],[1.1,.22,.84,.87,.91,.62],[1.5,.23,.78,.81,.9,.58],[1.85,.26,.66,.69,.85,.52],[2.05,.3,.53,.56,.77,.46],[2.12,.34,.46,.5,.7,.42]],
  ws:[.1,.68],rw:[-1.6,-.84],sg:[-1.05,.38],bp:-2,hl:[.55,.79,.5,.72],hr:.108,tl:[-.1,.8,.74,.79],wing:{y:1.12,z:-1.9,w:.66,h:.16,c:.42},scoop:0,pods:0},
 {id:'tezla',shop:3000,name:'Tezla Cyberchoco',desc:'Parece dibujada con regla. Eléctrica y enorme.',drive:'4x4',mass:2750,power:590,grip:1.08,steer:.95,split:.5,stat:[10,9,4],off:1.34,x4:1,st:[1,0,2],rc:[.14,.14,.15],
  travel:.58,cg:.74,cam:.7,hy:.6,ht:1.6,hz:2.35,axF:1.66,axR:-1.62,tw:.88,r:.46,arch:.58,fl:3.6,
  sec:[[-2.6,.64,1.14,1.18,.93,.88],[-2.56,.54,1.24,1.28,.97,.9],[-1.6,.5,1.23,1.5,.98,.8],[-.15,.48,1.21,1.82,.98,.63],[0,.48,1.21,1.86,.98,.6],[.1,.48,1.205,1.86,.98,.6],[.22,.48,1.2,1.81,.98,.62],[1.2,.48,1.17,1.33,.975,.8],[1.4,.48,1.16,1.24,.97,.86],[2.3,.54,1.09,1.14,.95,.88],[2.46,.6,1.0,1.05,.93,.86],[2.52,.68,.9,.94,.9,.82]],
  ws:[.2,1.3],rw:[-3,-2.9],sg:[-1.05,.95],bp:-.25,hl:[-.1,.88,.985,1.02],hr:.004,tl:[-.1,.9,1.05,1.1],wing:null,scoop:0,pods:0},
 {id:'toraco',shop:3500,name:'Lamborgocho Toraco',desc:'Bajísimo, escandaloso y rapidísimo.',drive:'4x4',mass:1420,power:480,grip:1.15,steer:1.02,split:.34,stat:[10,9,8],st:[1,3,2],rc:[.17,.17,.18],
  axF:1.28,axR:-1.24,tw:.85,r:.335,arch:.4,
  sec:[[-2.15,.42,.82,.86,.9,.76],[-2.08,.3,.9,.94,.97,.8],[-1.7,.24,.92,.97,1.0,.76],[-1.2,.21,.91,1.05,1.0,.66],[-.7,.2,.87,1.13,.98,.57],[-.25,.19,.84,1.15,.96,.555],[.1,.19,.82,1.09,.95,.56],[.5,.19,.81,.93,.95,.64],[.9,.19,.81,.84,.955,.74],[1.3,.2,.79,.82,.96,.74],[1.65,.22,.71,.74,.94,.7],[2.0,.25,.55,.58,.89,.64],[2.18,.3,.42,.46,.82,.56]],
  ws:[.03,.8],rw:[-1.5,-.72],sg:[-.74,.4],bp:-2,hl:[.44,.84,.51,.6],hr:.01,tl:[-.1,.88,.7,.75],wing:{y:1.24,z:-1.9,w:.86,h:.34,c:.36},scoop:0,pods:0},
 {id:'corredor',shop:1300,name:'Toyoya 4Ronner',desc:'Camioneta familiar que nunca se rinde. Cómoda en terracería.',drive:'4x4',mass:2000,power:335,grip:1.08,steer:1.02,split:.46,stat:[7,10,7],off:1.4,x4:1,st:[0,1,0],rc:[.17,.17,.18],
  travel:.6,cg:.72,cam:.45,hy:.6,ht:1.75,hz:2.2,axF:1.5,axR:-1.42,tw:.88,r:.45,arch:.56,fl:4.6,hr:.03,
  sec:[[-2.42,.7,1.2,1.24,.88,.78],[-2.37,.61,1.27,1.36,.93,.8],[-2.22,.57,1.28,1.76,.95,.76],[-2.05,.55,1.28,1.86,.955,.77],[-1.2,.54,1.27,1.92,.96,.78],[-.2,.53,1.25,1.92,.96,.78],[.22,.53,1.24,1.86,.96,.77],[.9,.53,1.22,1.3,.955,.82],[1.05,.54,1.21,1.28,.95,.83],[1.7,.57,1.18,1.26,.94,.83],[2.15,.62,1.13,1.21,.92,.8],[2.34,.68,1.04,1.11,.89,.76],[2.4,.76,.92,.98,.85,.7]],
  ws:[.26,.86],rw:[-2.36,-2.1],sg:[-1.98,.5],bp:-.5,hl:[.52,.84,.94,1.07],tl:[.7,.88,.86,1.16],wing:null,scoop:0,hood:1,pods:0}
];
/* detalles propios de cada carrocería */
const EXTRA={
 corredor({add,Bx,cy,blk,met,lum,f,zF,zR}){const H=Math.PI/2,y=f(-.8,3);for(const s of[-1,1]){add(cy(.028,2.0,0,H),blk,s*.66,y+.14,-.85);for(const z of[-1.75,-.85,.05])add(Bx(.04,.14,.07,.01),blk,s*.66,y+.07,z);add(Bx(.035,.13,1.75,.015),blk,s*(f(0,4)+.008),.66,.04);add(Bx(.2,.09,.04,.02),lum(hex('#ffb347'),.9),s*.68,.72,zF-.03,0,s*.3)}for(let i=0;i<6;i++)add(Bx(1.3,.025,.06,.008),blk,0,y+.13,-1.7+i*.34);
  add(Bx(1.66,.2,.2,.05),blk,0,.7,zF-.02);add(Bx(1.76,.2,.2,.05),blk,0,.72,zR-.02);add(Bx(.94,.05,.03,.01),blk,0,1.04,zF-.02);const t=new THREE.TorusGeometry(.06,.011,8,26);t.scale(1.4,1,1);add(t,met,0,.93,zF+.03);add(Bx(1.3,.03,.22,.01),blk,0,f(-2.2,3)+.09,-2.24,.2)},
 tsurito({S,add,Bx,blk,met,f,zF,zR}){for(const s of[-1,1])add(Bx(.03,.055,2.0,.008),blk,s*(f(0,4)+.012),.62,.02);add(Bx(1.7,.13,.12,.03),blk,0,.42,zF+.03);add(Bx(1.7,.13,.12,.03),blk,0,.44,zR-.05);add(Bx(1.62,.018,.02,.004),met,0,.47,zF+.1)},
 vocho({add,Bx,cy,blk,met,pnt,f,zF,zR,lamp,red,glow}){const H=Math.PI/2;for(const s of[-1,1]){const b=new THREE.SphereGeometry(1,22,14);b.scale(.165,.2,.36);add(b,pnt,s*.65,.58,1.36);lamp(s*.66,.7,1.7,.105,-.22);const c=new THREE.SphereGeometry(1,22,14);c.scale(.165,.2,.34);add(c,pnt,s*.65,.6,-1.42);const t=new THREE.SphereGeometry(1,16,12);t.scale(.062,.1,.05);add(t,glow,s*.64,.64,-1.75);add(Bx(.2,.045,1.5,.015),blk,s*.76,.3,0);add(Bx(.02,.02,1.7,.005),met,s*(f(0,4)+.015),.8,-.1);
   for(const z of[zF+.12,zR-.12])add(cy(.024,.2),met,s*.3,.46,z+Math.sign(z)*.03)}
   for(const z of[zF+.12,zR-.12]){const g=new THREE.CapsuleGeometry(.05,1.3,6,14);g.rotateZ(H);add(g,met,0,.42,z);add(Bx(.4,.05,.2,.01),blk,0,.38,z-Math.sign(z)*.12)}
   add(Bx(.025,.02,.86,.006),met,0,f(1.25,3)+.035,1.22,.27);for(let i=-4;i<=4;i++)add(Bx(.022,.012,.2,.004),blk,i*.05,f(-1.52,3)+.04,-1.52,-.62)},
 jimi({add,Bx,blk,met,lum,f,zF,zR,S}){for(const s of[-1,1]){add(Bx(.1,.07,.03,.01),lum(hex('#ff8a1a'),.5),s*.7,.98,zF+.035);add(Bx(.04,.09,1.1,.01),blk,s*(f(0,4)+.015),.68,.02)}add(Bx(1.56,.18,.2,.04),blk,0,.66,zF+.05);add(Bx(1.56,.18,.18,.04),blk,0,.66,zR-.06);add(Bx(1.2,.42,.02,.03),this.gls,0,1.5,zR-.07);for(const s of[-1,1])add(Bx(.035,.05,1.9,.01),blk,s*.7,f(-.6,3)+.0,-.65)},
 mustango({add,Bx,blk,met,pnt,f,zF,zR}){for(const s of[-1,1]){add(Bx(.03,.12,.42,.01),blk,s*(f(-.95,4)-.0),.72,-.86,.2);add(Bx(.05,.08,1.5,.02),blk,s*(f(0,4)-.0),.25,.05)}const g=new THREE.TorusGeometry(.1,.012,8,24);add(g,met,0,.66,zF+.07);for(const x of[-.06,0,.06])add(Bx(.018,.09,.012,.003),met,x,.66,zF+.07)},
 cubo({add,Bx,cy,blk,met,pnt,lum,f,zF,zR}){const H=Math.PI/2;for(const s of[-1,1]){add(Bx(.13,.06,.24,.02),pnt,s*.76,f(1.7,3)+.03,1.72);add(Bx(.1,.045,.14,.015),lum(hex('#ff8a1a'),.5),s*.76,f(1.7,3)+.05,1.8);add(Bx(.035,.075,3.0,.012),blk,s*(f(0,4)+.012),.98,-.2);add(Bx(.02,.025,3.0,.005),met,s*(f(0,4)+.03),.98,-.2);const e=cy(.042,.5,0,H);add(e,met,s*.93,.52,-.42);for(const z of[-.1,.28,-1.05])add(cy(.017,.09),blk,s*(f(z,4)+.01),1.14,z);add(Bx(.04,.05,2.3,.012),blk,s*.78,f(-.8,3)-.035,-.8);add(Bx(.34,.42,.02,.02),this.gls,s*.62,1.6,zR-.055)}
   add(Bx(1.76,.2,.2,.04),pnt,0,.7,zR-.05);for(let i=0;i<3;i++)add(Bx(.84,.028,.03,.008),met,0,.9+i*.075,zF+.05);const t=new THREE.TorusGeometry(.095,.013,8,28);add(t,met,0,.975,zF+.075);add(Bx(.13,.13,.012,.05),met,0,.975,zF+.07,0,0,.785)},
 godzi({add,Bx,cy,blk,met,pnt,f,zF,zR}){add(Bx(1.06,.18,.04,.02),met,0,.42,zF-.005);for(let i=-5;i<=5;i++)add(Bx(.012,.16,.02,.003),blk,i*.09,.42,zF+.02);for(const s of[-1,1])add(Bx(.05,.09,1.4,.02),pnt,s*(f(0,4)+.0),.25,.03);add(cy(.075,.2,0,Math.PI/2),met,.5,.36,zR-.06)},
 porchi({add,Bx,cy,blk,met,f,zF,zR}){const H=Math.PI/2;for(let i=-6;i<=6;i++)add(Bx(.05,.012,.2,.004),blk,i*.07,f(-1.72,3)+.035,-1.72,-.38);for(const s of[-1,1]){add(Bx(.36,.11,.04,.02),blk,s*.55,.38,zF-.08,0,s*.35);for(const e of[0,.11])add(cy(.045,.16,0,H),met,s*(.3+e),.36,zR-.05);add(Bx(.05,.05,1.5,.015),blk,s*(f(0,4)-.0),.23,0)}add(Bx(1.5,.13,.05,.02),blk,0,.42,zR-.02)},
 tezla({add,Bx,blk,met,f,zF,zR}){for(let i=0;i<9;i++)add(Bx(1.42,.012,.1,.003),blk,0,f(-2.4+i*.16,3)+.045,-2.4+i*.16,.24);add(Bx(1.86,.16,.16,.02),blk,0,.66,zF+.02);add(Bx(1.86,.16,.16,.02),blk,0,.68,zR-.04)},
 toraco({add,Bx,cy,blk,met,pnt,f,zF,zR}){for(const s of[-1,1]){add(Bx(.05,.26,.5,.03),blk,s*(f(-.72,4)-.0),.62,-.68,0,s*-.07);add(Bx(.4,.12,.05,.02),blk,s*.56,.36,zF-.06,0,s*.32);add(Bx(.06,.09,1.55,.02),blk,s*(f(0,4)-.0),.21,0);add(cy(.07,.18,0,Math.PI/2),met,s*.14,.52,zR-.05)}for(let i=0;i<5;i++)add(Bx(1.0-i*.07,.03,.07,.008),blk,0,f(-1.62+i*.17,3)+.05,-1.62+i*.17,.2);add(Bx(1.5,.2,.04,.02),blk,0,.44,zR-.03)}
};
const PAINTS=[['Rojo cereza','#b3120e'],['Amarillo placa','#f2b705'],['Azul rally','#0b3f9e'],['Blanco hueso','#e9e7e0'],['Verde nopal','#1f6a3c'],['Naranja barro','#d9500f'],['Negro obsidiana','#101216'],['Turquesa','#0c8f95'],['Rosa intenso','#d4126e'],['Plata','#9aa1a8'],['Violeta','#4a2391'],['Bronce','#7a4b22']];
/* Taller: piezas y calcomanías */
const DECALS=['Ninguna','Fuego','Neón','Rayos','Circuito','Arcoíris','Píxeles','Galaxia','Lava','Ojos','Camuflaje','Plasma','Tigre','Agua','Hielo','Panal','Lluvia digital','Aurora','Oro líquido'];
const LUCES=[['Cian','#19e3ff'],['Magenta','#ff2bd0'],['Verde ácido','#6dff2e'],['Naranja','#ff7a1a'],['Violeta','#8f4bff'],['Rojo','#ff2a22']];
const ENGINES=[{n:'De serie',d:'Equilibrado, sin cambios.',p:1,m:0,s:[0,0,0]},{n:'Turbo',d:'Más potencia arriba, silbido y llamas al soltar.',p:1.16,m:25,s:[1,0,0]},{n:'V8 con compresor',d:'Mucha fuerza y sonido grave. Pesa más.',p:1.34,m:110,s:[3,0,-1]},{n:'Eléctrico',d:'Empuje inmediato y casi en silencio. Es el más pesado.',p:1.42,m:220,s:[4,0,-2]}];
const RIMS=['De serie','Estrella','Malla','Disco','Beadlock'];
const ACCS=[['led','Barra LED'],['neo','Neón inferior'],['sno','Snorkel'],['par','Parrilla de techo'],['def','Tumbaburros'],['ale','Alerón gigante'],['esc','Escapes laterales'],['ban','Bandera']];
const WHEELS=['Clásico','Rally','Yugo GT','Madera','Neón','Camionero','Avión','Cadena','Timón pirata','Dona','Diamantes'],PEDALS=['Goma','Aluminio','Carreras','Neón','Pie descalzo','Placa antiderrapante','Madera','Oro','Chocolate'];
const TAPIZ=[['Negro','#1b1d21'],['Rojo','#86170f'],['Arena','#a88c62'],['Azul','#17407f'],['Hueso','#c9c6bd'],['Militar','#414d2d']];
const CABIN=[['per','Perro cabezón'],['dad','Dados colgantes'],['pin','Pino aromático'],['gua','Guantes'],['rel','Relojes extra'],['jau','Jaula antivuelco'],['luz','Luz ambiental'],['ext','Extintor'],['fot','Foto en el tablero']];
/* x hacia el centro, z hacia atrás, campo de visión */
const SEATS=[['Cerca',0,-.1,68],['Amplia',.25,.1,80],['Panorámica',.8,.38,90]];
const LIVERIES=['Liso','Franjas','Diagonal','Retro','Camuflaje','Rayo'];
const FINISH=[['Brillante',{m:.0,r:.32,c:1}],['Metálico',{m:.75,r:.34,c:1}],['Mate',{m:.1,r:.62,c:.0}],['Perlado',{m:.35,r:.3,c:1,p:1}]];

function numberTex(n){return canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#f6f4ee';c.beginPath();c.arc(128,128,122,0,7);c.fill();c.lineWidth=7;c.strokeStyle='#14161a';c.beginPath();c.arc(128,128,110,0,7);c.stroke();c.fillStyle='#14161a';c.font='italic 900 142px "Saira Condensed","Arial Narrow",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(n,122,138)})}

function bodyGeo(S,hi){
  const st=[],s=S.sec,n=s.length,K=hi?132:84;
  const f=(z,k)=>{let i=0;while(i<n-2&&z>s[i+1][0])i++;const a=s[i],b=s[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1),p=s[Math.max(i-1,0)],q=s[Math.min(i+2,n-1)];
    const m0=(b[k]-p[k])/(b[0]-p[0]||1)*(b[0]-a[0]),m1=(q[k]-a[k])/(q[0]-a[0]||1)*(b[0]-a[0]),t2=t*t,t3=t2*t,h=(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[k]+(t3-t2)*m1;return lerp(lerp(a[k],b[k],t),h,.75)};
  const z0=s[0][0],z1=s[n-1][0];
  const ring=(z,sc)=>{const b=f(z,1),y=f(z,2),t=f(z,3),W=f(z,4)+(S.plano?.012:.03)*(Math.exp(-Math.pow((z-S.axF)/.42,4))+1.15*Math.exp(-Math.pow((z-S.axR)/.44,4))),R=f(z,5),cab=smooth(.06,.3,t-y);
    let P=[[0,b],[W*.8,b],[W*.965,b+.05],[W-.006,b+(y-b)*.42],[W+.004,y-.125],[W*.965,y],[lerp(R,W*.9,(1-cab)*.6)+.0,lerp(y+(t-y)*.55,y+(t-y)*.5,cab)],[R,t-.055*cab-.012],[R*.86,t],[0,t+.035]];
    if(S.plano){P[2]=[W*.985,b+.05];P[3]=[W,b+(y-b)*.3];P[4]=[W,y-.07];P[5]=[W*.985,y]}
    // punto intermedio de la cabina, inclinado
    P[6][0]=lerp(P[6][0],lerp(W*.955,R,.5),cab);
    for(let c=0;c<2;c++){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],d=P[i+1];Q.push([a[0]*.78+d[0]*.22,a[1]*.78+d[1]*.22],[a[0]*.22+d[0]*.78,a[1]*.22+d[1]*.78])}Q.push(P[P.length-1]);P=Q}
    if(sc!==1){const cy=(b+t)/2;P=P.map(p=>[p[0]*sc,cy+(p[1]-cy)*sc])}
    return{P,z,y,t,b}};
  st.push(ring(z0,.0),ring(z0,.55),ring(z0,.93));for(let i=0;i<=K;i++)st.push(ring(lerp(z0,z1,i/K),1));st.push(ring(z1,.93),ring(z1,.55),ring(z1,0));
  st[0].z-=.05;st[1].z-=.045;st[2].z-=.028;const e=st.length;st[e-1].z+=.06;st[e-2].z+=.052;st[e-3].z+=.03;
  const m=st[0].P.length,W=2*m-1,P=[],A=[],I=[];
  for(const r of st)for(let j=0;j<W;j++){const l=j<m,p=r.P[l?j:2*(m-1)-j];P.push(l?p[0]:-p[0],p[1],r.z);A.push(r.y,r.t,r.b)}
  for(let i=0;i<st.length-1;i++)for(let j=0;j<W-1;j++){const a=i*W+j,b=a+1,c=a+W,d=c+1;I.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();
  // suelda normales en la línea central inferior
  const N=g.attributes.normal;for(let i=0;i<st.length;i++){const a=i*W,b=a+W-1;N.setXYZ(a,0,-1,0);N.setXYZ(b,0,-1,0)}
  g.userData={f,st,W};return g;
}

class CarModel{
  constructor(spec,look,ghost){
    this.sk=look.skin&&spec.id=='coyote'?1:0;if(this.sk)spec={...spec,bull:0,hood:0,pods:0,bar:0,rc:[.8,.55,.17]};if(look.plano)spec={...spec,scoop:0,hood:0,pods:0,plano:1};this.spec=spec;this.group=new THREE.Group();this.group.userData.dyn=1;this.body=new THREE.Group();this.group.add(this.body);this.wheels=[];this.ghost=ghost;
    this.rim=look.rin||0;this.rival=look.rival;const S=spec,mask=ghost?'':'gl_FragColor.a=0.;';
    this.u={uDn:{value:[...Array(6)].map(()=>new THREE.Vector4(0,0,0,0))},uC1:{value:C3()},uC2:{value:C3()},uLiv:{value:0},uDirt:{value:0},uDirtC:{value:C3(.3,.2,.12)},uBrake:{value:0},uHead:{value:0},uRev:{value:0},uNum:{value:null},uPearl:{value:0},uDec:{value:0},uLz:{value:C3()},uCab:{value:0},uInC:{value:C3(.012,.012,.012)},uImg:{value:null},uIm:{value:V3(0,.5,1)},uPl:{value:spec.plano?1:0},
      uAx:{value:new THREE.Vector4(S.axF,S.axR,S.yc??S.r+(S.lift||0),S.arch)},uWs:{value:new THREE.Vector4(S.ws[0],S.ws[1],S.rw[0],S.rw[1])},uSg:{value:V3(S.sg[0],S.sg[1],S.bp)},uHl:{value:new THREE.Vector4(...S.hl)},uTl:{value:new THREE.Vector4(...S.tl)},uZ:{value:new THREE.Vector2(S.sec[0][0],S.sec[S.sec.length-1][0])},uHr:{value:S.hr||.035},uSt:{value:V3(...(S.st||[0,2,0]))},uBed:{value:new THREE.Vector2(...(S.bed||[9,9]))}};
    const DN='uniform vec4 uDn[6];varying float vDn;vec3 dent(vec3 p){vec3 o=vec3(0.);vDn=0.;for(int i=0;i<6;i++){vec3 q=p-uDn[i].xyz;float w=uDn[i].w*exp(-dot(q,q)*5.);vDn+=w;o+=normalize(vec3(-uDn[i].x,(1.-uDn[i].y)*.6,-uDn[i].z*.5)+.001)*w*(.8+.35*sin(p.x*17.+p.z*13.)*cos(p.y*19.));}vDn=min(vDn*5.,1.);return o;}',DIRT='float dirtM(vec3 p,float up){float n=n3(p*5.)*.6+n3(p*17.)*.4;float lo=1.-smoothstep(.25,1.15,p.y);float w=max(exp(-pow((p.z-uAx.x+.45)*1.5,2.)),exp(-pow((p.z-uAx.y+.45)*1.5,2.)));return smoothstep(0.,.34,uDirt*(.32+lo*.75+w*lo*.5+up*.1)-n*.62+uDirt*.28);}';
    this.DN=DN;
    const N3='float n3(vec3 p){return (vn(p.xy+p.z*1.7)+vn(p.zy*1.03+p.x*2.3+9.))*.5;}';
    const bm=this.bodyMat=patch(new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,shadowSide:THREE.BackSide,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.04,transparent:!!ghost,opacity:ghost?.32:1}),{key:'body'+(ghost?1:0)+(S.x4?'x':''),uniforms:this.u,
      vertPars:'attribute vec3 aB;varying vec3 vP,vNo,vB;'+DN,begin:'transformed+=dent(position);vP=position;vNo=normal;vB=aB;',
      fragPars:'varying float vDn;varying vec3 vP,vNo,vB;uniform vec3 uC1,uC2,uDirtC,uSg,uSt;uniform vec4 uAx,uWs,uHl,uTl;uniform vec2 uZ;uniform vec2 uBed;uniform vec3 uLz,uIm,uInC;uniform sampler2D uImg;uniform float uPl,uDec,uCab,uHr,uLiv,uDirt,uBrake,uHead,uRev,uPearl;uniform sampler2D uNum;'+NOISE_GLSL+N3+DIRT+
       'float bx(vec2 p,vec2 a,vec2 b,float r){vec2 c=(a+b)*.5,h=(b-a)*.5-r;vec2 d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}',
      map:`
      vec3 p=vP,no=normalize(vNo);float ax=abs(p.x);
      float da=min(length(p.zy-uAx.xz),length(p.zy-uAx.yz));if(da<uAx.w&&ax>.4)discard;
      float cab=vB.y-vB.x,tt=(p.y-vB.x)/max(cab,.02);
      float glass=0.,blk=0.,emR=0.,emW=0.,lens=0.,line=0.;
      // vidrio lateral, parabrisas y luneta
      if(cab>.1&&p.y>vB.x){
        float sideG=step(.42,abs(no.x));
        float a=smoothstep(.0,.02,min(p.z-uSg.x-tt*.12,uSg.y-tt*.5-p.z+.08))*smoothstep(.06,.1,tt)*(1.-smoothstep(.84,.88,tt))*step(.035,abs(p.z-uSg.z));
        glass=max(glass,sideG*a);
      }
      float wsx=step(ax,mix(.76,${S.x4?'.68':'.56'},smoothstep(uWs.y,uWs.x,p.z)));
      if(p.z>uWs.x&&p.z<uWs.y&&no.y>.1&&abs(no.x)<.62&&p.y>vB.x-.02)glass=max(glass,wsx*smoothstep(.0,.02,min(p.z-uWs.x,uWs.y-p.z)));
      if(p.z>uWs.z&&p.z<uWs.w&&no.y>.05&&abs(no.x)<.6&&p.y>vB.x)glass=max(glass,step(ax,.6)*smoothstep(0.,.02,min(p.z-uWs.z,uWs.w-p.z)));
      float ed=0.,hH=0.,frit=0.;
      if(p.z>uWs.x-.03&&p.z<uWs.y+.03&&no.y>.1&&abs(no.x)<.7&&cab>.05)frit=smoothstep(.075,.05,min(min(p.z-uWs.x,uWs.y-p.z),mix(.76,.6,smoothstep(uWs.y,uWs.x,p.z))-ax))*glass;
      if(uCab>.5&&p.y>vB.x+.005){if(glass>.5||p.z>uWs.x&&abs(no.x)<.8||no.y>.72&&p.z<uWs.x-.055||p.z<uWs.x-.1&&tt>.05&&tt<.93)discard;}vec3 decE=vec3(0.);
      // paneles
      if(glass<.5){if(uPl<.5){
        float lw=.0075;
        if(ax>.5&&p.y<vB.x+.02&&p.y>vB.z+.09){line=max(line,1.-smoothstep(lw*.5,lw,abs(p.z-uSg.y-.12)));line=max(line,1.-smoothstep(lw*.5,lw,abs(p.z-max(uSg.z,-.5)+.02)));line=max(line,1.-smoothstep(lw*.5,lw,abs(p.y-vB.z-.1)));
          float hd=bx(p.zy,vec2(max(uSg.z,-.5)+.06,vB.x-.17),vec2(max(uSg.z,-.5)+.22,vB.x-.135),.01);blk=max(blk,smoothstep(.004,0.,hd));}
        if(no.y>.6&&p.z>uWs.y+.03&&p.z<uZ.y-.25)line=max(line,1.-smoothstep(lw*.5,lw,abs(ax-.68+.1*(p.z-uWs.y))));
        if(no.y>.5&&ax<.66)line=max(line,1.-smoothstep(lw*.5,lw,abs(p.z-uWs.y-.05)));
        if(p.z>uZ.y-.34&&p.z<uZ.y-.05)line=max(line,(1.-smoothstep(lw*.5,lw,abs(p.z-uZ.y+.3)))*step(ax,.68)*step(.5,no.y));
        if(p.z<uZ.x+.4&&p.y<vB.x)line=max(line,1.-smoothstep(lw*.5,lw,abs(p.y-uTl.z+.05)));
        if(p.x<-.5&&abs(no.x)>.5){float fc=length(p.zy-vec2(uAx.y+.06,vB.x-.13));line=max(line,smoothstep(lw,lw*.4,abs(fc-.075)));}
        if(ax>.5&&abs(no.x)>.4)hH+=.0045*smoothstep(.035,0.,abs(p.y-vB.z-.27-.05*p.z))*smoothstep(1.25,.95,abs(p.z));
        if(no.y>.6&&p.z>uWs.y+.1&&p.z<uZ.y-.2)hH+=.006*smoothstep(.05,.0,abs(ax-.3-.12*(uZ.y-p.z)*.3));
        for(int i=0;i<2;i++){float hp=length(vec2(ax-.5,p.z-(i==0?uZ.y-.38:9.)));if(no.y>.6){ed=max(ed,smoothstep(.03,.026,hp));blk=max(blk,smoothstep(.012,.009,hp));}}
      }}else{ // marco negro y resistencias de la luneta
        if(p.z<uWs.w+.02&&p.z>uWs.z-.02&&no.y>.05&&abs(no.x)<.6)frit=max(frit,.5*smoothstep(.004,.001,abs(fract((p.z-uWs.z)*14.)-.5)/14.));
      }
      blk=max(blk,1.-step(vB.z+.075,p.y));
      if(no.y>.4&&ax<.76&&p.z>uBed.x&&p.z<uBed.y){blk=1.;line=0.;}
      // frontal
      if(p.z>uZ.y-.42){float hd=bx(vec2(ax,p.y),uHl.xz,uHl.yw,uHr);lens=smoothstep(.006,-.004,hd);
        if(p.z>uZ.y-.16){float gr=min(bx(vec2(ax,p.y),vec2(-.1,uHl.z+.0),vec2(uHl.x-.05,uHl.w-.02),.02),bx(vec2(ax,p.y),vec2(-.1,vB.z+.02),vec2(uHl.y-.1,uHl.z-.07),.03));
         float gm=(uSt.x<.5||uSt.x>1.5?smoothstep(.004,-.004,gr):0.);if(uSt.x>1.5)gm*=step(.0,.29-abs(fract(ax/.13+.5)-.5))*step(ax,.36)*step(uHl.z+.01,p.y);float sl=fract(p.y*26.),hx=min(abs(fract(p.x*17.+floor(p.y*20.)*.5)-.5),abs(fract(p.y*20.)-.5));hH+=gm*(p.y>uHl.z-.03?smoothstep(.5,.2,abs(sl-.5))*.006:smoothstep(.03,.12,hx)*-.008);ed=max(ed,gm*(p.y>uHl.z-.03?smoothstep(.42,.3,abs(sl-.5))*.35:.0));float fr=gm*smoothstep(.0,-.012,gr);ed=max(ed,(gm-fr)*.8);blk=max(blk,gm);}
        float nc=max(uSt.y,1.);vec2 q=vec2(fract((ax-uHl.x)/(uHl.y-uHl.x)*nc)-.5,(p.y-(uHl.z+uHl.w)*.5)/(uHl.y-uHl.x)*nc);float ql=length(q);if(uSt.y<.5)ql=.1;emW=lens*(smoothstep(.2,.12,ql)*1.1+smoothstep(.05,.02,abs(ql-.36))*.9+.05);hH+=lens*.004*sin(ql*46.);frit=max(frit,lens*smoothstep(.41,.46,ql)*.85);}
      if(p.z<uZ.x+.3){float td=bx(vec2(ax,p.y),uTl.xz,uTl.yw,.02);emR=smoothstep(.005,-.004,td)*step(.35,-no.z+abs(no.x)*.6);{vec2 tq=vec2((ax-uTl.x)/(uTl.y-uTl.x),(p.y-uTl.z)/(uTl.w-uTl.z));float seg=smoothstep(.5,.4,abs(fract(tq.y*3.)-.5));if(uSt.z>1.5)seg=1.;else if(uSt.z>.5){float tl=length(vec2(fract(tq.x*2.)-.5,(tq.y-.5)*(uTl.w-uTl.z)/(uTl.y-uTl.x)*2.));emR*=smoothstep(.5,.46,tl);seg=1.-.7*smoothstep(.2,.16,tl);}emR*=.22+.78*seg;hH+=.003*seg*step(.01,emR);}
        float pl=bx(vec2(ax,p.y),vec2(-.1,uTl.z-.02),vec2(.26,uTl.z+.1),.01);if(no.z<-.5)blk=max(blk,smoothstep(.003,-.003,pl));}
      // vinilo
      vec3 c=uC1;float m2=0.;float sx=sign(p.x);
      if(uLiv>.5&&uLiv<1.5){m2=step(.09,ax)*step(ax,.27)*step(.3,no.y+abs(no.z));m2=max(m2,step(abs(p.y-vB.z-.2),.035)*step(.5,ax));}
      else if(uLiv<2.5&&uLiv>1.5){float d=p.z*.62+p.y-.72+sin(p.y*3.)*.05;m2=step(d,0.);float b=step(abs(d-.06),.028);m2=max(m2,b);if(d>.0&&d<.032)m2=0.;}
      else if(uLiv<3.5&&uLiv>2.5){float d=p.y-(vB.z+.2)-max(p.z+.2,0.)*.12;float k=ax>.45&&no.y<.75?d:(no.y>.4?ax-.12:9.);if(k>0.&&k<.3){float b=floor(k/.1);c=b<.5?uC2:b<1.5?mix(uC1,uC2,.5):mix(uC2,vec3(1.),.75);}}
      else if(uLiv<4.5&&uLiv>3.5){float a=n3(p*2.6+3.),b=n3(p*2.9+11.);m2=step(.53,a);c=mix(c,c*.35,step(.56,b));}
      else if(uLiv>4.5){float w=abs(fract(p.z*1.1+.2)-.5)*2.;float d=p.y-(vB.z+.24)-w*.2+p.z*.03;m2=step(abs(d-.05),.055)*step(.4,ax);m2=max(m2,step(uZ.y-1.05-(.12-ax)*-1.2,p.z)*step(.3,no.y)*step(ax,.34));}
      c=mix(c,uC2,m2);
      // calcomanías animadas
      if(uDec>.5){float t=uTime,b0=vB.z,sd=step(.45,ax),s=uZ.y-p.z;
        if(uDec<1.5){float n=n3(vec3(p.x*2.2,p.y*3.4,p.z*1.7+t*2.2))+.5*n3(vec3(p.x*5.,p.y*7.,p.z*3.4+t*4.));float k=1.5-s*.62+(n-.75)*1.7-max(p.y-b0-.35,0.)*.5;
          float a=smoothstep(.08,.16,k);vec3 fc=mix(vec3(.75,.03,.0),vec3(1.,.33,.01),smoothstep(.15,.5,k));fc=mix(fc,vec3(1.,.62,.08),smoothstep(.6,1.7,k));c=mix(c,fc,a);decE=fc*a*(.12+.3*smoothstep(.2,1.,k));}
        else if(uDec<2.5){float w=sin(p.z*3.4-t*2.6)*.05;float d=min(abs(p.y-b0-.27-w),abs(p.y-b0-.36+w));d=mix(min(abs(ax-.3-w*.6),abs(ax-.42+w*.6)),d,sd*step(abs(no.y),.7));float pu=.35+pow(.5+.5*sin(p.z*2.-t*5.),6.)*2.;float l=smoothstep(.02,.012,d);c=mix(c,uLz,l);decE=uLz*(l*pu*2.2+exp(-d*28.)*.35*pu);}
        else if(uDec<3.5){float fr=floor(t*11.),d=9.;for(int i=0;i<2;i++){float fi=float(i);float o=(vn(vec2(p.z*3.2+fi*7.,fr+fi*3.))-.5)*.5+(vn(vec2(p.z*11.,fr*1.7+fi*9.))-.5)*.16;d=min(d,abs(mix(ax-.34,p.y-b0-.3,sd)-o-fi*.08));}
          float on=step(.38,fract(sin(fr*12.98)*43758.5));float l=smoothstep(.022,.008,d);c=mix(c*.75,vec3(.9,.97,1.),l*on);decE=(vec3(1.)*l*3.5+uLz*exp(-d*13.)*1.1)*on;}
        else if(uDec<4.5){vec3 an=abs(no);vec2 g=(an.x>.6?p.zy:an.z>.7?p.xy:p.xz)*6.;vec2 id=floor(g),q=fract(g)-.5;float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);if(h>.5)q.x=-q.x;float d=abs(q.x+q.y);float fw=max(fwidth(p.x)+fwidth(p.y)+fwidth(p.z),.001)*6.;float l=smoothstep(.07+fw,.05,d)*clamp(1.3-fw*1.6,0.,1.);
          float run=pow(.5+.5*sin((g.x+g.y)*.9-t*5.+h*2.),8.);c=mix(c,mix(c*.4,uLz,.5),l);decE=uLz*l*(.12+run*3.);}
        else if(uDec>17.5){float w=n3(p*2.2+vec3(0.,t*.1,t*.22)),b=n3(p*3.7+w*3.2-t*.12);float r=.5+.5*sin((b+w)*11.+t*.7);c=mix(vec3(.17,.075,.008),vec3(.95,.62,.12),r*r);decE=vec3(1.,.72,.2)*pow(r,14.)*.7;}
        else if(uDec>16.5){float x=p.z*1.5+n3(p*1.3+t*.1)*2.2,y=p.y-b0+.28;float r=pow(.5+.5*sin(x*3.+t*.5),3.)*smoothstep(-.1,.18,y)*(1.-smoothstep(.3,.95,y)*.7);vec3 k=mix(vec3(.08,1.,.42),vec3(.62,.15,1.),smoothstep(.05,.75,y+.25*sin(x+t*.3)));c=mix(vec3(.006,.012,.035),k*.25,r);decE=k*r*1.15;}
        else if(uDec>15.5){vec3 an=abs(no);vec2 g=(an.y>.7?p.xz:an.x>.6?p.zy:p.xy)*vec2(17.,17.);float h=h21(vec2(floor(g.x),3.));float y=an.y>.7?g.y:g.y;float f=fract((y+t*(3.+h*5.))/(9.+h*7.)+h);vec2 id=floor(g);vec2 q=fract(g);float gl=step(.42,h21(id*.7+floor(t*(1.+h*2.))+h))*step(.14,q.x)*step(q.x,.82)*step(.12,q.y);float tr=pow(1.-f,3.);c=vec3(.004,.016,.008);decE=mix(vec3(.04,.9,.2),vec3(.75,1.,.8),smoothstep(.94,1.,1.-f))*gl*tr*1.25;}
        else if(uDec>14.5){vec3 an=abs(no);vec2 g=(an.x>.6?p.zy:an.z>.7?p.xy:p.xz)*6.;vec2 r=vec2(1.,1.732),h=r*.5,a=mod(g,r)-h,b=mod(g-h,r)-h;vec2 q=dot(a,a)<dot(b,b)?a:b,id=g-q;q=abs(q);float d=max(dot(q,vec2(.5,.866)),q.x),n=h21(floor(id*4.+.5));float e=smoothstep(.41,.47,d),pu=pow(.5+.5*sin(t*(.6+n)+n*30.+p.z*2.),4.);c=mix(mix(c*.35,vec3(.02),.3),vec3(.008),e);decE=uLz*(e*.5+(1.-e)*pu*.75);}
        else if(uDec>13.5){vec3 q=p*3.1;float a=n3(q),b=n3(q*2.1+a*2.),cr=smoothstep(.055,.0,abs(b-.75))+smoothstep(.03,.0,abs(a-.72))*.8,fr=n3(p*13.);c=mix(vec3(.12,.36,.58),vec3(.62,.84,.95),smoothstep(.4,1.1,a+fr*.25));c=mix(c,vec3(.95,.98,1.),clamp(cr,0.,1.));decE=vec3(.35,.75,1.)*cr*(.1+.12*sin(t*.8+p.z*2.));}
        else if(uDec>12.5){vec3 q=p*vec3(3.2,3.8,3.2);float w=n3(q*.6+t*.12)*1.6,a=n3(q+w+vec3(0.,t*.25,t*.3)),b=n3(q*1.7-w-vec3(t*.28,0.,t*.2));float k=pow(smoothstep(.3,.0,abs(a-.75)),2.5)*.75+pow(smoothstep(.22,.0,abs(b-.75)),3.)*.6;c=mix(vec3(.004,.07,.17),vec3(.01,.27,.42),smoothstep(-.25,.6,p.y-b0+a*.2-.15));c=mix(c,vec3(.45,.9,.95),clamp(k*.7,0.,.85));decE=vec3(.3,.85,1.)*k*.22;}
        else if(uDec>11.5){float w=n3(p*1.6+vec3(0.,0.,t*.05));float r=p.z*4.4+(n3(p*vec3(1.6,2.6,1.3)+4.)-.75)*3.2+ax*.9+sin(t*.6)*.1;float q=abs(fract(r)-.5)*2.,l=smoothstep(.0,.09,q-.48-.75*smoothstep(.72,1.05,n3(p*vec3(3.4,3.,2.2)+w)));c=mix(mix(vec3(.85,.3,.02),vec3(.9,.72,.5),smoothstep(.12,-.2,p.y-b0+.18)),vec3(.012,.01,.01),l);}
        else if(uDec>10.5){float a=n3(p*2.1+vec3(0.,t*.12,t*.35)),b=n3(p*4.6-vec3(t*.3,0.,0.)+a*2.),l=smoothstep(.13,.0,abs(b-.75)),g=smoothstep(.42,.0,abs(b-.75));c=mix(vec3(.012,.012,.02),uLz*.12,g);decE=uLz*(l*1.7+g*.2)+vec3(1.)*pow(l,6.)*.5;}
        else if(uDec>9.5){vec3 an=abs(no);vec2 g=floor(((an.x>.6?p.zy:an.z>.7?p.xy:p.xz)+7.)*9.);float w=floor(t*.35+h21(floor(g*.25))*3.),n=vn(g*.17+w*3.1)*.65+vn(g*.41+w)*.35;c=n<.36?vec3(.035,.045,.025):n<.5?vec3(.12,.15,.06):n<.63?vec3(.27,.25,.14):vec3(.45,.4,.27);}
        else if(uDec>8.5){vec3 an=abs(no);vec2 g=(an.x>.6?p.zy:an.z>.7?p.xy:p.xz)*3.1;vec2 id=floor(g),q=fract(g)-.5;float h=h21(id),op=smoothstep(-.96,-.8,sin(t*(.5+h)+h*40.));q.y/=max(op,.04);float al=length(q*vec2(1.,1.9))-.36,r=length(q-vec2(sin(t*.7+h*20.)*.09,0.));float in_=smoothstep(.02,-.02,al)*step(.35,h);vec3 e=mix(vec3(.8,.72,.6),mix(uLz,vec3(.6,.3,.02),.35),smoothstep(.17,.15,r));e=mix(e,vec3(.01),max(smoothstep(.07,.05,r),smoothstep(.02,.0,abs(r-.165))));c=mix(c,vec3(.012),.88*smoothstep(.09,0.,al)*step(.35,h));c=mix(c,e,in_);decE=e*in_*.35;}
        else if(uDec>7.5){vec3 q=p*vec3(3.6,4.2,3.6);float a=n3(q+n3(q*2.3)*1.1+t*.03),cr=smoothstep(.09,.0,abs(a-.75)),gl=smoothstep(.3,.0,abs(a-.75));c=mix(vec3(.018,.015,.014),vec3(.05,.03,.025),n3(p*30.));float pu=.7+.3*sin(t*1.3+p.z*3.);decE=(vec3(1.,.22,.02)*gl*.35+vec3(1.,.5,.08)*cr*1.6)*pu;}
        else if(uDec>6.5){float sw=n3(p*1.7+vec3(0.,0.,t*.06)),s2=n3(p*3.9+sw*2.+7.);c=mix(vec3(.006,.006,.03),vec3(.16,.03,.3),smoothstep(.45,1.05,sw));c=mix(c,vec3(.02,.22,.42),smoothstep(.65,1.1,s2)*.8);vec3 an=abs(no);vec2 g=(an.x>.6?p.zy:an.z>.7?p.xy:p.xz)*24.;vec2 id=floor(g);float h=h21(id);float st=smoothstep(.16,.02,length(fract(g)-.5-(vec2(h21(id+3.),h21(id+8.))-.5)*.6))*step(.86,h)*(.45+.55*sin(t*(1.+h*3.)+h*50.));decE=c*.35+vec3(.85,.92,1.)*st*1.4;}
        else if(uDec<5.5){vec3 h=.5+.5*cos(6.283*(p.z*.32+p.y*.45-t*.22)+vec3(0.,2.1,4.2));float a=mix(smoothstep(.62,.5,ax),smoothstep(.1,.14,p.y-b0-.08+p.z*.06),sd);c=mix(c,h*h,a*.92);decE=h*h*a*.16;}
        else{vec2 id=floor(mix(p.xz,p.zy,sd)*8.5);float h=fract(sin(dot(id,vec2(41.3,289.1)))*43758.5),fl=.5+.5*sin(t*(1.5+h*4.)+h*40.);float a=step(h*.95,s*.27-.05);c=mix(c,mix(uC2,uLz,fl*fl),a);decE=uLz*a*fl*fl*fl*1.3;}
      }
      // número en puertas y techo
      {vec2 q=vec2((p.z-(uSg.y+max(uSg.z,-.6))*.5+.02)*-sx,p.y-(vB.z+vB.x)*.5-.03)/.36+.5;if(uIm.y<.5&&ax>.6&&abs(no.x)>.5&&all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){vec4 t=texture2D(uNum,q);c=mix(c,t.rgb,t.a);}
       vec2 r=vec2(-p.x,p.z+.35)/.62+.5;if(uIm.z<.5&&cab>.3&&no.y>.8&&all(greaterThan(r,vec2(0.)))&&all(lessThan(r,vec2(1.)))){vec4 t=texture2D(uNum,r);c=mix(c,t.rgb,t.a);}}
      // estampas del jugador: atlas con los dos costados y la vista de arriba
      if(uIm.x>.5){float L=uZ.y-uZ.x;vec2 q=vec2(-1.),k=vec2(1./L,.21034),kt=vec2(1./L,.22656),pt=p.zx;float t=(p.y-(vB.z+vB.x)*.5+.45)/1.3;vec2 sX=dFdx(p.zy)*k,sY=dFdy(p.zy)*k,tX=dFdx(pt)*kt,tY=dFdy(pt)*kt;vec4 e=vec4(0.);
        if(ax>.45&&abs(no.y)<.72&&abs(no.x)>.3){if(t>.002&&t<.998){q=vec2(sx>0.?(uZ.y-p.z)/L:(p.z-uZ.x)/L,1.-((sx>0.?0.:560.)+560.*(1.-t))/2048.);e=textureGrad(uImg,q,sX,sY);}}
        else if(no.y>.4&&ax<.996){q=vec2((p.z-uZ.x)/L,.453125*(p.x+1.)*.5);e=textureGrad(uImg,q,tX,tY);}
        c=c*(1.-e.a)+e.rgb;decE*=1.-e.a;}
      if(uPearl>.5){float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5);c=mix(c,c.gbr*1.1+.04,fr*.65);}
      if(vDn>.02){float sc=n3(p*vec3(5.,38.,7.)),sk=smoothstep(.66,.76,sc+vDn*.16)*smoothstep(.08,.5,vDn);c=mix(c,vec3(.3,.29,.28),sk*(1.-glass));c*=1.-.35*vDn;hH+=(n3(p*9.)*.02-sk*.003)*vDn;c=mix(c,vec3(.7),glass*step(.25,vDn)*smoothstep(.05,.0,abs(fract(n3(p*7.)*5.)-.5))*.8);}
      c=mix(c,c*.12,line);c=mix(c,vec3(.014),blk);c=mix(c,vec3(.008,.011,.013),glass);
      c=mix(c,vec3(.35),lens*.6);c=mix(c,vec3(.24,.006,.006),step(.01,emR));c=mix(c,vec3(.004),frit);c=mix(c,vec3(.55),ed);hH-=line*.006;
      if(glass<.5&&blk<.5)c*=mix(.5,1.,smoothstep(vB.z+.02,vB.z+.42,p.y))*(1.-.35*smoothstep(.09,.0,abs(p.y-vB.x))*step(.4,abs(no.x))*step(.1,cab));
      float dt=dirtM(p,step(.8,no.y))*(1.-glass*.45)*(1.-max(emW,emR)*.6);
      float wipe=0.;if(glass>.5&&p.z>0.&&abs(no.x)<.6){wipe=smoothstep(.62,.56,length(vec2(abs(ax-.1)-.18,(uWs.y-p.z)*.8)));dt*=1.-wipe;}
      bool inner=!gl_FrontFacing;if(inner){c=uInC;dt=.4*uDirt*(1.-uCab);}
      diffuseColor.rgb=mix(c,uDirtC*(.7+.5*n3(p*30.)),dt);`,
      rough:'roughnessFactor=mix(roughnessFactor,.55,blk);roughnessFactor=mix(roughnessFactor,.22,ed);roughnessFactor=mix(roughnessFactor,.12,frit);if(metalness>.05&&blk<.5&&glass<.5)roughnessFactor+=(h21(floor(vP.zy*900.)+floor(vP.x*900.))-.5)*.16*smoothstep(9.,2.,length(vViewPosition));roughnessFactor=mix(roughnessFactor,.04,max(glass,lens));roughnessFactor=mix(roughnessFactor,.94,dt);',
      metal:'metalnessFactor*=(1.-blk)*(1.-glass)*(1.-dt);metalnessFactor=max(metalnessFactor,ed*.9*(1.-dt));',
      normal:`{float HH=hH*(1.-dt*.7)+dt*.0016*n3(p*46.);if(length(vViewPosition)<34.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dd=dot(sx,R1);vec3 gg=sign(dd)*(dFdx(HH)*R1+dFdy(HH)*R2);normal=normalize(abs(dd)*normal-gg);}}`,
      emissive:`totalEmissiveRadiance+=decE*(1.-blk)*(1.-glass)*(1.-line)*(1.-dt)*(inner?0.:1.);totalEmissiveRadiance+=(vec3(1.,.05,.02)*emR*(.25+uHead*.7+uBrake*5.)+vec3(1.,.93,.8)*emW*uHead*14.)*(1.-dt*.6);`,
      lights:'material.clearcoat*=(1.-dt)*(1.-blk*.8);if(!gl_FrontFacing)material.clearcoat=0.;',
      end:mask});
    const geo=this.geo=bodyGeo(S,!look.rival&&!ghost);const shell=new THREE.Mesh(geo,bm);shell.castShadow=!ghost;shell.receiveShadow=!ghost;this.body.add(shell);
    if(ghost){this.look(look);this.addWheels(mask);return}
    // piezas de plástico/metal
    const pu={uDn:this.u.uDn,uDirt:this.u.uDirt,uDirtC:this.u.uDirtC,uAx:this.u.uAx};
    const part=(o,k)=>patch(new THREE.MeshStandardMaterial(o),{key:'part'+(k||''),uniforms:pu,vertPars:'varying vec3 vP;'+DN,begin:'if(modelMatrix[3].x>-1e8)transformed+=dent(position);vP=(modelMatrix*vec4(position,0.)).xyz+position;',fragPars:'varying vec3 vP;uniform float uDirt;uniform vec3 uDirtC;uniform vec4 uAx;'+NOISE_GLSL,color:'float dt=smoothstep(.1,.5,uDirt*.95-vn(vP.xy*9.+vP.z*7.)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,uDirtC,dt);',rough:'roughnessFactor=mix(roughnessFactor,.95,dt);',end:mask});
    const blk=part({color:0x0c0d0f,roughness:.6}),met=part({color:0x9a9da2,metalness:.9,roughness:.35}),pnt=this.pntMat=part({color:0xff0000,roughness:.34});this.partMats=[blk,met,pnt];
    const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,par=this.body)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;q.receiveShadow=true;par.add(q);return q};
    const Bx=(w,h,d,r=.02)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r*.5,bevelThickness:r,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+r);return g};
    const f=geo.userData.f,zF=S.sec[S.sec.length-1][0],zR=S.sec[0][0],yW=S.yc??S.r+(S.lift||0);
    // pasos de rueda interiores y aletas
    this.under=add(Bx(.9,.42,-zR+zF-.35),blk,0,S.x4?f(0,1)+.2:.46+(S.lift||0),(zF+zR)/2);
    if(!S.hw)for(const z of[S.axF,S.axR])for(const s of[-1,1]){const W=f(z,4);
      const fl=new THREE.TorusGeometry(S.arch+.012,S.fr||.034,S.fr?16:8,28,Math.PI*1.1);add(fl,S.id=='mula'||S.x4?blk:pnt,s*(S.fx||(S.x4?Math.max(W,S.tw-.02):W-.012)),yW,z,0,Math.PI/2,0).scale.z=S.fl||2.1;fl.rotateZ(-Math.PI*.05);
      const fp=add(new THREE.PlaneGeometry(.26,.34),this.flap||(this.flap=part({color:hex('#c41f16'),roughness:.8,side:THREE.DoubleSide},'d')),s*(S.tw+.03),yW-.13,z-S.arch-.06,.08);fp.userData.flap=1;}
    // paragolpes, faldones, espejos, escape
    add(Bx(f(zF,4)*2+.18,.05,.3,.02),blk,0,f(zF,1)-.03,zF-.1);
    for(const s of[-1,1]){add(Bx(.09,.1,S.axF-S.axR-S.arch*2-.06,.03),blk,s*(f(0,4)-.02),f(0,1)+.05,(S.axF+S.axR)/2);
      const m=add(Bx(.19,.13,.1,.04),pnt,s*(f(S.sg[1],4)+.1),f(S.sg[1],2)+.1,S.sg[1]-.06,0,s*-.15);add(Bx(.12,.03,.04,.01),blk,s*(f(S.sg[1],4)+.0),f(S.sg[1],2)+.05,S.sg[1]-.04)}
    const ex=new THREE.CylinderGeometry(.045,.05,.2,14,1,true);ex.rotateX(Math.PI/2);met.side=THREE.DoubleSide;add(ex,met,-.42,f(zR+.1,1)+.02,zR-.04);if(S.id!='colibri')add(ex,met,-.54,f(zR+.1,1)+.02,zR-.04);this.exPos=V3(-.45,f(zR+.1,1)+.02,zR-.15);
    // limpiadores, ganchos, difusor y seguros
    {const w1=S.ws[1]-.015,w0=lerp(S.ws[0],S.ws[1],.42),rod=(a,b,w,m)=>{const d=b.clone().sub(a),q=add(Bx(w,d.length(),w*.7,w*.25),m);q.position.copy(a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());q.userData.hide=1};if(!look.rival&&!S.plano)for(const x of[-.12,.42]){const A=V3(x,f(w1,3)+.05,w1),B=V3(x-.4,f(w0,3)+.055,w0),M=A.clone().lerp(B,.62);rod(A,M,.014,blk);rod(A.clone().lerp(B,.22).add(V3(-.05,.004,0)),B,.011,blk)}
      const red=this.hook||(this.hook=part({color:hex('#d9261c'),roughness:.5}));if(!S.bull){const t=new THREE.TorusGeometry(.045,.013,8,18);t.rotateY(Math.PI/2);add(t,red,.4,f(zF,1)+.07,zF+.05)}{const t=new THREE.TorusGeometry(.045,.013,8,18);t.rotateY(Math.PI/2);add(t,red,.36,f(zR,1)+.06,zR-.05)}
      for(let i=-2;i<=2;i++)add(Bx(.014,.09,.3,.004),blk,i*.16,f(zR+.1,1)-.01,zR+.1);
      for(const s of[-1,1]){const x=s*(f(S.sg[1],4)+.1),q=add(new THREE.PlaneGeometry(.15,.09),met,x,f(S.sg[1],2)+.1,S.sg[1]-.114,0,Math.PI,0);q.userData.mir=1}}
    // toma de techo y capó
    if(S.scoop){const y=f(-.15,3)+.03;add(Bx(.42,.1,.4,.035),pnt,0,y+.035,-.18,.08);add(Bx(.34,.055,.02,.01),blk,0,y+.045,.03)}
    if(S.hood){const y=f(1.15,3)+.035;add(Bx(.62,.07,.46,.03),pnt,0,y+.01,1.12,.09);add(Bx(.52,.035,.02,.01),blk,0,y+.03,1.35,.09)}
    // resortes, amortiguadores y eje de la suspensión de la tienda
    if(S.sus&&!this.ghost){const H=Math.PI/2,cy=(r,l,rz=0)=>{const g=new THREE.CylinderGeometry(r,r,l,12);g.rotateZ(rz);return g};for(const z of[S.axF,S.axR]){const y0=S.alt,y1=S.yc+.16,x=S.tw-.2-S.r*.18,h=y1-y0,sg=z>0?-1:1;if(!S.axle){add(cy(.045,S.tw*1.8,H),blk,0,y0,z);add(new THREE.SphereGeometry(.12,14,10),blk,.1,y0,z)}
      for(const q of[-1,1]){const C=new THREE.CatmullRomCurve3(Array.from({length:49},(_,i)=>V3(Math.cos(i*.785)*.062,(i/48-.5)*h,Math.sin(i*.785)*.062)));add(new THREE.TubeGeometry(C,96,.013,6),this.reM||(this.reM=part({color:hex('#ffb400'),metalness:.3,roughness:.4},'re')),q*x,y0+h/2,z+sg*.13);add(cy(.03,h),met,q*x,y0+h/2,z+sg*.13);const b=add(cy(.028,.8),met,q*(x-.12),y0+.05,z+sg*.42);b.rotation.x=H-.16*sg}}}
    // equipo todoterreno
    if(S.x4){const cy=(r,l,rz=0,rx=0)=>{const g=new THREE.CylinderGeometry(r,r,l,12);g.rotateZ(rz);g.rotateX(rx);return g},H=Math.PI/2,yb=f(zF-.1,1);
      const sk=add(Bx(1.1,.04,.6,.01),met,0,yb-.02,zF-.18,-.5);
      if(S.bull){add(Bx(1.5,.2,.2,.05),blk,0,yb+.07,zF+.08);for(const s of[-1,1])add(cy(.035,.42),blk,s*.34,yb+.32,zF+.16,-.12);add(cy(.035,.76,H),blk,0,yb+.52,zF+.13);for(const s of[-1,1])add(Bx(.05,.12,.04,.01),this.hook||(this.hook=part({color:hex('#d9261c'),roughness:.5})),s*.55,yb+.04,zF+.2)}
      if(S.bar){const y=f(-.9,2);for(const s of[-1,1]){add(cy(.045,1.02),blk,s*.72,y+.4,-1.36,-.42);add(cy(.04,.8),blk,s*.72,y+.3,-1.12)}add(cy(.045,1.5,H),blk,0,y+.72,-1.14)}
      if(S.spare){const y=S.id=='jimi'?1.06:S.spare>1?1.24:1.12,w=add(this.tyre(S.r*(S.spare>1?.86:.95)),blk,0,y,zR-.17);w.rotation.y=H;if(S.spare>1){add(cy(S.r*.84,.2,0,H),pnt,0,y,zR-.23);const q=new THREE.TorusGeometry(S.r*.84,.018,8,40);add(q,met,0,y,zR-.33)}else add(cy(.2,.1,0,H),met,0,y,zR-.27)}
      for(const s of[-1,1]){add(cy(.045,S.axF-S.axR-S.arch*2,0,H),met,s*(f(0,4)+.05),f(0,1)-.03,(S.axF+S.axR)/2)}
      if(S.axle)for(const z of[S.axF,S.axR]){add(cy(.1,S.tw*1.7,H),met,0,S.alt??S.r,z);add(new THREE.SphereGeometry(.24,16,12),blk,0,S.alt??S.r,z);for(const s of[-1,1]){add(cy(.05,.95),this.hook||(this.hook=part({color:hex('#ffd21f'),roughness:.4})),s*.62,S.r+.42,z-Math.sign(z)*.22,Math.sign(z)*.4)}}}
    // alerón
    if(S.wing){const w=S.wing,by=f(Math.max(w.z,zR+.12),3);const ws=new THREE.Shape();ws.moveTo(-w.c/2,0);ws.quadraticCurveTo(-w.c*.1,.05,w.c/2,.012);ws.quadraticCurveTo(0,-.03,-w.c/2,0);const wg=new THREE.ExtrudeGeometry(ws,{depth:w.w*2,bevelEnabled:false,curveSegments:8});wg.translate(0,0,-w.w);wg.rotateY(-Math.PI/2);wg.rotateX(-.14);wg.computeVertexNormals();
      add(wg,pnt,0,w.y,w.z);for(const s of[-1,1]){add(Bx(.018,.17,w.c+.05,.006),blk,s*w.w,w.y-.01,w.z);add(Bx(.022,Math.max(w.y-by,.05)+.04,w.c*.5,.008),blk,s*w.w*.55,(w.y+by)/2,w.z+.03,.0)}}
    // faros auxiliares
    this.podMat=part({color:0x222222,emissive:hex('#fff0d0'),emissiveIntensity:0,roughness:.15});
    const pod=(x,y,z,r)=>{const c=new THREE.CylinderGeometry(r,r*.75,.09,20);c.rotateX(Math.PI/2);add(c,blk,x,y,z).userData.hide=1;const l=new THREE.CircleGeometry(r*.86,20);add(l,this.podMat,x,y,z+.047).userData.hide=1};
    if(S.pods==1){const y=f(zF-.18,3)+.1;for(const x of[-.42,-.145,.145,.42])pod(x,y,zF-.12-Math.abs(x)*.12,.105);add(Bx(1.06,.03,.03,.01),blk,0,y-.1,zF-.17).userData.hide=1}
    else if(S.pods){const y=f(.05,3)+.14;for(const x of[-.45,-.15,.15,.45])pod(x,y,.1,.11);add(Bx(1.2,.03,.03,.01),blk,0,y-.12,.06)}
    if(S.rack){const y=f(-1.5,3);const t=new THREE.CylinderGeometry(.028,.028,1.3,8);for(const s of[-1,1]){add(t,met,s*.62,y+.2,-1.12,.55);}const b=new THREE.CylinderGeometry(.03,.03,1.26,8);b.rotateZ(Math.PI/2);add(b,met,0,y+.52,-.94);const sp=this.tyre(S.r*.92);const q=add(sp,blk,0,y+.08,-1.62);q.rotation.z=Math.PI/2;q.scale.setScalar(.95)}
    if(!this.sk&&!S.plano){const a=new THREE.CylinderGeometry(.004,.007,.55,5);add(a,blk,.3,f(-.7,3)+.28,-.75,-.35)}
    // accesorios y motor
    const ac=k=>(look.acc||[]).includes(k)&&!(this.sk&&/^(led|par|def|ale)$/.test(k)),cyl=(r,l,rz=0,rx=0,r2=r)=>{const g=new THREE.CylinderGeometry(r,r2,l,14);g.rotateZ(rz);g.rotateX(rx);return g},HP=Math.PI/2,lz=hex(LUCES[look.lz||0][1]),lum=(k,i)=>part({color:0x111111,emissive:k,emissiveIntensity:i,roughness:.3},'e'),roof=f(-.4,3),fz=zF-.55,hood=f(fz,3);
    if(ac('led')){const z=S.x4?.02:-.02,y=f(z-.12,3)+(S.pods==2?.32:.13);add(Bx(1.24,.12,.1,.03),blk,0,y,z);add(Bx(1.16,.075,.02,.008),lum(hex('#fff4dc'),5),0,y,z+.055);for(const s of[-1,1])add(cyl(.018,.3),blk,s*.55,y-.14,z-.03)}
    if(ac('sno')){const z=S.ws[0]+.12,x=-(f(z,4)*.86);add(cyl(.05,.95),blk,x,f(z,2)+.12,z,-.32);add(Bx(.15,.16,.18,.04),blk,x,f(z,2)+.62,z-.13);add(Bx(.11,.1,.02,.005),met,x,f(z,2)+.62,z-.035);add(Bx(.09,.11,.34,.03),blk,x,f(z,2)-.3,z+.2)}
    if(ac('par')){const zc=S.x4&&S.bed?-.4:-.55,L=S.bed?.86:1.25,y=roof+.13;for(const s of[-1,1]){add(cyl(.022,L,0,HP),blk,s*.56,y+.1,zc);add(cyl(.02,L,0,HP),blk,s*.56,y,zc);for(const e of[-.45,0,.45])add(cyl(.016,.2),blk,s*.56,y,zc+e*L)}for(const e of[-.5,-.25,0,.25,.5])add(cyl(.016,1.12,HP),blk,0,y,zc+e*L);add(Bx(.5,.2,.34,.04),part({color:hex('#4f5a34'),roughness:.8},'c'),-.22,y+.12,zc-.1);add(Bx(.26,.26,.2,.03),part({color:hex('#b3281c'),roughness:.6},'c'),.3,y+.15,zc+.08)}
    if(ac('def')&&!S.bull){const y=f(zF-.1,1);for(const s of[-1,1]){add(cyl(.032,.52),blk,s*.36,y+.3,zF+.12,-.1);add(cyl(.028,.4,HP*.72),blk,s*.55,y+.42,zF+.08)}for(const h of[.12,.34,.55])add(cyl(.032,.78,HP),blk,0,y+h,zF+.13-h*.05)}
    if(ac('ale')&&!S.bed){const y=Math.max(f(zR+.25,3)+.42,roof+.08),z=zR+.12,b=f(zR+.25,3);for(const[h,c]of[[0,.36],[.17,.2]])add(Bx(1.72,.03,c,.012),pnt,0,y+h,z-h*.5,.16);for(const s of[-1,1]){add(Bx(.022,.34,.46,.008),blk,s*.87,y+.05,z);add(Bx(.03,y-b+.05,.14,.01),blk,s*.42,(y+b)/2,z+.1)}}
    else if(ac('ale')){const y=roof+.24,z=-.98;add(Bx(1.5,.03,.34,.012),pnt,0,y,z,.14);for(const s of[-1,1]){add(Bx(.022,.2,.4,.008),blk,s*.76,y,z);add(Bx(.03,.26,.12,.01),blk,s*.45,y-.13,z+.08)}}
    if(ac('esc'))for(const s of[-1,1])for(const i of[0,1]){const x=s*(f(0,4)+.07+i*.0),y=f(0,1)+.13+i*.1;add(cyl(.038,(S.axF-S.axR)*.52,0,HP),met,x,y,.12);add(cyl(.045,.22,0,HP),blk,x+s*.02,y,.12-(S.axF-S.axR)*.3,0,s*-.25)}
    if(ac('ban')){const x=-f(zR+.4,4)*.78,z=zR+.35,y=f(z,3);add(cyl(.011,1.7),blk,x,y+.82,z,-.08);const g=new THREE.PlaneGeometry(.62,.36,10,1),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)+.31;q.setZ(i,Math.sin(u*11)*.035*u*2)}g.computeVertexNormals();add(g,part({color:lz.clone(),roughness:.8,side:THREE.DoubleSide,emissive:lz,emissiveIntensity:.18},'d'),x,y+1.46,z-.45,0,HP)}
    const en=look.eng||0;
    if(en==1){const y=f(zF-.1,1);add(Bx(.84,.17,.05,.015),met,0,y+.13,zF+.02);for(const s of[-1,1])add(cyl(.045,.2,HP),blk,s*.5,y+.13,zF-.03);if(!S.plano)add(Bx(.4,.05,.3,.02),blk,0,hood+.03,fz)}
    if(en==2&&!S.plano){add(Bx(.46,.2,.5,.04),met,0,hood+.08,fz);for(const z of[-.17,-.06,.05,.16])add(Bx(.48,.03,.035,.01),blk,0,hood+.18,fz+z);add(Bx(.4,.17,.34,.03),part({color:hex('#c9221a'),roughness:.35},'c'),0,hood+.27,fz-.02);for(const x of[-.11,0,.11])add(cyl(.045,.04,0,HP),blk,x,hood+.28,fz+.16);add(cyl(.1,.05,0,HP),blk,0,hood+.08,fz+.27);for(const s of[-1,1])for(const z of[-.15,-.05,.05,.15])add(cyl(.026,.3,s*.7),met,s*.3,hood+.06,fz+z)}
    if(en==3&&!S.plano){add(Bx(.56,.07,.44,.03),blk,0,hood+.025,fz);const g=new THREE.TorusGeometry(.13,.014,8,32);g.rotateX(HP);const m=lum(hex('#38b6ff'),4);add(g,m,0,hood+.065,fz);for(const s of[-1,1])add(Bx(.02,.012,.38,.004),m,s*.23,hood+.062,fz)}
    this.exPos.userEng=en;
    const xk=this.sk?'llave':S.id;if(EXTRA[xk]){this.gls=part({color:0x050708,roughness:.05,metalness:.2},'g');const glow=this.tlMat=part({color:0x5a0505,emissive:hex('#ff1a10'),emissiveIntensity:.4,roughness:.2},'e'),hl=this.hlMat=part({color:0xcfd6da,emissive:hex('#fff0d0'),emissiveIntensity:.1,roughness:.08,metalness:.3},'e');
      const lamp=(x,y,z,r,rx=0)=>{const g=new THREE.TorusGeometry(r,.016,10,32);add(g,met,x,y,z,rx);const l=new THREE.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI/2);l.rotateX(HP);l.scale(1,1,.38);add(l,hl,x,y,z,rx);add(cyl(r*.98,.16,0,HP),pnt,x,y,z-.08,rx)};
      EXTRA[xk].call(this,{S,add,Bx,cy:(r,l,rz=0,rx=0)=>cyl(r,l,rz,rx),blk,met,pnt,part,lum,f,zF,zR,lamp,glow})}
    this.merge();this.after?.();if(this.sk)this.faces(part,zF,zR);
    if(ac('neo')){const W=S.tw*2+1.5,Lg=zF-zR+1.5;const m=this.neo=new THREE.ShaderMaterial({uniforms:{c:{value:lz},uTime:U.uTime},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;uniform float uTime;void main(){vec2 d=max(abs(v)-vec2(.42,.6),0.)/vec2(.58,.4);float a=pow(max(1.-length(d),0.),2.2);gl_FragColor=vec4(c*a*(1.05+.35*sin(uTime*3.+v.y*3.)),1.);}',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
      const g=new THREE.PlaneGeometry(W,Lg);g.rotateX(-HP);const q=new THREE.Mesh(g,m);q.position.set(0,.1,(zF+zR)/2);this.group.add(q)}
    if(!look.rival)this.cabin(look,mask,Bx,cyl,f);
    this.addWheels(mask);this.look(look);
  }
  /* cabina con volante y pedales, visible solo en la cámara interior */
  cabin(look,mask,Bx,cyl,f){const S=this.spec,H=Math.PI/2,G=this.cab=new THREE.Group();G.visible=false;this.group.add(G);const top=f(-.3,3),E=this.eye=V3(.34,top-.27,Math.min(-.3,S.ws[0]-.62)),L=hex(LUCES[look.lz||0][1]);
    const fill=this.cabM=[],M=(c,r=.7,m=0,e,x)=>{const k=hex(c),q=patch(new THREE.MeshStandardMaterial({color:k,roughness:r,metalness:m,emissive:e||k,emissiveIntensity:e?1.6:.2,...x}),{key:'cabin',end:mask});if(!e)fill.push(q);return q},tint=hex(TAPIZ[look.cit||0][1]),tp=M('#'+tint.clone().lerp(C3(.3,.31,.34),.16).getHexString(),.82),dk=M('#3a3f47',.8),mt=M('#a9adb3',.35,.85),put=(p,g,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);p.add(q);return q};
    this.u.uInC.value.copy(tint).lerp(C3(.35,.36,.38),.22).multiplyScalar(.75);const it=k=>(look.cin||[]).includes(k),hw=f(E.z+.86,4),dy=E.y-.31,own=t=>(this.cabTex||(this.cabTex=[])).push(t)&&t,lit=(t,i=1)=>M('#000000',.5,0,hex('#ffffff'),{emissiveMap:t,emissiveIntensity:i}),face=(p,w,h,m,x,y,z,rx=0)=>{const g=new THREE.PlaneGeometry(w,h);g.rotateY(Math.PI);return put(p,g,m,x,y,z,rx)};
    // tablero, consola y puertas
    put(G,Bx(hw*1.8,.22,.36,.06),tp,0,E.y-.42,E.z+.87,.1);put(G,Bx(hw*1.74,.12,.24,.04),dk,0,E.y-.57,E.z+.86);put(G,Bx(.46,.1,.22,.045),dk,E.x,E.y-.285,E.z+.81);put(G,Bx(.36,.23,.05,.02),dk,-.06,E.y-.36,E.z+.715,.12);
    put(G,Bx(.22,.2,.8,.05),tp,-.02,E.y-.72,E.z+.42);put(G,Bx(.15,.02,.6,.008),dk,-.02,E.y-.615,E.z+.4);
    for(const s of[-1,1]){put(G,Bx(.05,.34,1.25,.02),tp,s*f(E.z+.3,4)*.94,E.y-.5,E.z+.3);put(G,Bx(.07,.05,.5,.02),dk,s*f(E.z+.3,4)*.91,E.y-.42,E.z+.25)}
    for(const x of[-.62,.62])put(G,Bx(.15,.075,.012,.02),dk,x*hw,E.y-.4,E.z+.682,.1);
    // asiento del copiloto
    {const q=new THREE.Group();q.position.set(-.4,E.y-.78,E.z+.08);G.add(q);put(q,Bx(.44,.13,.5,.05),tp,0,0,.06);put(q,Bx(.42,.62,.13,.05),tp,0,.34,-.2,-.16);for(const s of[-1,1]){put(q,Bx(.07,.54,.18,.03),dk,s*.2,.32,-.16,-.16);put(q,Bx(.07,.17,.46,.03),dk,s*.2,.03,.06);put(q,Bx(.05,.5,.012,.004),M('#c9221a',.7),s*.09,.36,-.115,-.16)}put(q,Bx(.25,.17,.1,.04),tp,0,.72,-.26,-.16)}
    // relojes con aguja
    const dial=(n,st,u,red)=>own(canvasTex(256,256,(c)=>{const k='#'+L.getHexString();c.fillStyle='#050608';c.fillRect(0,0,256,256);c.translate(128,128);c.strokeStyle=k;c.lineWidth=5;c.beginPath();c.arc(0,0,118,0,7);c.stroke();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='700 27px "Saira Condensed",Arial';for(let i=0;i<=n*2;i++){const a=-2.3+4.6*i/n/2,x=Math.sin(a),y=-Math.cos(a),hot=i/n/2>=red;c.strokeStyle=hot?'#ff3b22':'#fff';c.lineWidth=i%2?3:6;c.beginPath();c.moveTo(x*110,y*110);c.lineTo(x*(i%2?100:92),y*(i%2?100:92));c.stroke();if(i%2==0){c.fillStyle=hot?'#ff6a55':'#fff';c.fillText(i/2*st,x*72,y*72)}}c.fillStyle=k;c.font='700 23px "Saira Condensed",Arial';c.fillText(u,0,84)})),red=M('#ff3b22',.5,0,hex('#ff3b22')),needle=(p,x,y,z,l)=>{const g=new THREE.BoxGeometry(l*.09,l,.003);g.translate(0,l*.4,0);const q=put(p,g,red,x,y,z);put(p,cyl(l*.13,.008,0,H),dk,x,y,z-.003);return q},disc=(p,t,rad,x,y,z)=>{const g=new THREE.CircleGeometry(rad,36);g.rotateY(Math.PI);return put(p,g,lit(t,.9),x,y,z)};
    const gz=E.z+.69,gy=E.y-.325;disc(G,dial(10,20,'km/h',2),.082,E.x+.092,gy,gz);disc(G,dial(8,1,'rpm x1000',.86),.082,E.x-.092,gy,gz);this.nS=needle(G,E.x+.092,gy,gz-.007,.066);this.needle=needle(G,E.x-.092,gy,gz-.007,.066);
    // pantalla central: mapa, velocidad y marcha en vivo
    this.scr=own(canvasTex(384,232,(c,w,h)=>{c.fillStyle='#07090c';c.fillRect(0,0,w,h)}));face(G,.3,.181,lit(this.scr,1),-.06,E.y-.355,E.z+.682,.12);this.scrP=[-.06,E.y-.355,E.z+.682];
    // palanca y freno de mano
    const lev=(x,z,l,m,k)=>{const g=new THREE.Group();g.position.set(x,E.y-.61,z);G.add(g);put(g,cyl(.011,l),mt,0,l/2,0);put(g,k?new THREE.SphereGeometry(.027,18,14):cyl(.019,.1),m,0,l+(k?0:-.03),0);return g};this.lvG=lev(.02,E.z+.5,.17,M('#e9e5da',.35),1);this.lvY=this.lvG.position.y;this.lvH=lev(-.07,E.z+.34,.25,M('#c9221a',.6),0);
    // espejo
    const my=f(E.z+.52,3)-.115,mz=E.z+.52;put(G,Bx(.27,.08,.03,.02),dk,0,my,mz);face(G,.25,.062,M('#9fb0bf',.04,1),0,my,mz-.017);put(G,cyl(.01,.09),dk,0,my+.06,mz+.02);
    this.sp_=[0,0,0,0,0,0];
    // accesorios
    const hang=x=>{const g=new THREE.Group();g.position.set(x,my-.03,mz-.01);G.add(g);return g},two=it('dad')&&it('pin');
    if(it('dad')){const g=this.dice=hang(two?.05:0),t=own(canvasTex(128,128,c=>{c.fillStyle='#f6f2ea';c.fillRect(0,0,128,128);c.fillStyle='#d11f1f';for(const[x,y]of[[34,34],[94,34],[64,64],[34,94],[94,94]]){c.beginPath();c.arc(x,y,13,0,7);c.fill()}})),m=M('#ffffff',.6,0,null,{map:t});for(const[x,l,a]of[[-.03,.13,.4],[.032,.17,.9]]){put(g,cyl(.002,l),dk,x*.6,-l/2,0,0,0,x*.6);put(g,new THREE.BoxGeometry(.05,.05,.05),m,x,-l-.022,0,.2,a,.15)}}
    if(it('pin')){const g=this.pine=hang(two?-.06:0),h=new THREE.Shape();[[0,.1],[.03,.055],[.016,.055],[.042,.012],[.022,.012],[.052,-.04],[.01,-.04],[.01,-.062],[-.01,-.062],[-.01,-.04],[-.052,-.04],[-.022,.012],[-.042,.012],[-.016,.055],[-.03,.055]].forEach((q,i)=>i?h.lineTo(...q):h.moveTo(...q));put(g,cyl(.002,.09),dk,0,-.045,0);put(g,new THREE.ExtrudeGeometry(h,{depth:.005,bevelEnabled:false}),M('#2f9e44',.8),0,-.18,0,0,.25)}
    if(it('per')){const g=new THREE.Group();g.position.set(-.3,dy+.005,E.z+.8);g.rotation.y=.28;g.scale.setScalar(1.3);G.add(g);const pl=M('#b8743a',.8),da=M('#6b3a1a',.85),sn=M('#e8cfa6',.8),bk=M('#0b0b0c',.2),ball=(p,m,rx,ry,rz,x,y,z)=>put(p,new THREE.SphereGeometry(1,20,14),m,x,y,z).scale.set(rx,ry,rz);ball(g,pl,.042,.034,.055,0,.034,.02);for(const s of[-1,1]){ball(g,pl,.013,.03,.014,s*.024,.022,-.024);ball(g,sn,.015,.009,.02,s*.025,.008,-.034)}put(g,cyl(.02,.012),M('#d11f1f',.5),0,.068,-.004);
      const q=this.bob=new THREE.Group();q.position.set(0,.072,-.004);g.add(q);ball(q,pl,.045,.041,.043,0,.04,0);ball(q,sn,.024,.018,.026,0,.026,-.038);ball(q,bk,.009,.007,.007,0,.038,-.062);for(const s of[-1,1]){ball(q,bk,.0065,.008,.005,s*.018,.05,-.038);ball(q,da,.011,.03,.02,s*.046,.036,.004)}}
    if(it('rel'))[['bar',4,1],['°C',5,30],['PSI',4,40]].forEach(([u,n,st],i)=>{const x=-.06+(1-i)*.105,g=new THREE.Group();g.position.set(x,dy+.05,E.z+.77);g.rotation.x=.1;G.add(g);put(g,cyl(.046,.06,0,H),dk,0,0,.03);disc(g,dial(n,st,u,.8),.041,0,0,-.002);(this.nX||(this.nX=[])).push(needle(g,0,0,-.007,.032))});
    if(it('jau')){const m=M(look.lz!=null?LUCES[look.lz][1]:'#ffffff',.35,.2),tube=(a,b,r=.021)=>{const d=b.clone().sub(a),q=put(G,cyl(r,d.length()),m,0,0,0);q.position.copy(a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize())},zt=E.z+.5,rt=f(zt,5)*.88,yt=f(zt,3)-.075,zb=E.z+.98,xb=f(zb,4)*.82,z2=E.z-.5,r2=f(z2,5)*.88,y2=f(z2,3)-.075;tube(V3(-rt,yt,zt),V3(rt,yt,zt));for(const s of[-1,1]){tube(V3(s*xb,dy-.02,zb),V3(s*rt,yt,zt));tube(V3(s*rt,yt,zt),V3(s*r2,y2,z2));const dx=f(E.z+.3,4)*.88;tube(V3(s*dx,E.y-.62,E.z+.78),V3(s*dx,E.y-.34,E.z-.35),.017);tube(V3(s*dx,E.y-.34,E.z+.72),V3(s*dx,E.y-.66,E.z-.35),.017)}}
    if(it('luz')){const m=M('#000000',.4,0,L,{emissiveIntensity:3});put(G,Bx(hw*1.7,.007,.007,.002),m,0,E.y-.505,E.z+.72);for(const s of[-1,1])put(G,Bx(.007,.007,1.1,.002),m,s*f(E.z+.3,4)*.9,E.y-.37,E.z+.28);for(const s of[-1,1])put(G,Bx(.006,.006,.6,.002),m,-.02+s*.085,E.y-.612,E.z+.4);tp.emissive.lerp(L,.12)}
    if(it('ext')){const g=new THREE.Group();g.position.set(-.27,E.y-.6,E.z+.56);g.rotation.set(-.25,0,-.12);G.add(g);const m=M('#c81d16',.3);put(g,cyl(.05,.24),m,0,0,0);put(g,new THREE.SphereGeometry(.05,18,10),m,0,.12,0);put(g,cyl(.016,.05),dk,0,.18,0);put(g,Bx(.09,.014,.022,.004),dk,.02,.21,0,0,0,.25);put(g,cyl(.052,.05),M('#f1efe8',.6),0,.0,0);put(g,cyl(.053,.012),dk,0,-.07,0)}
    if(it('fot')){const p=look.pic,t=p?p.tex:own(numberTex(look.num)),as=p?p.asp:1,h=Math.min(.19,.26/as),w=h*as,g=new THREE.Group();g.position.set(-Math.min(.56,hw*.72),dy+h/2+.012,E.z+.79);g.rotation.set(.16,.32,0);G.add(g);put(g,Bx(w+.022,h+.022,.014,.005),mt,0,0,.009);face(g,w,h,M('#ffffff',.6,0,hex('#ffffff'),{map:t,emissiveMap:t,emissiveIntensity:.3}),0,0,-.001)}
    // volante
    const v=look.vln||0,fl={value:.3},gm=gearMat(fl,mask),O=new THREE.Group();fill.push({set emissiveIntensity(k){fl.value=k*.8},get emissiveIntensity(){return fl.value}});O.position.set(E.x,E.y-.36,E.z+.5);O.rotation.x=.38;G.add(O);const Q=this.sw=new THREE.Group();O.add(Q);put(Q,Gear.wheel(v,L),gm,0,0,0);put(O,Bx(.1,.09,.2,.02),dk,0,-.01,.2);
    for(const s of[-1,1]){const g=cylG(.0065,.13,12);g.rotateZ(HPI);const q=put(O,g,dk,s*.105,.03,.13,0,0,s*.18);put(q,cylG(.0095,.03,14).rotateZ(HPI),M(s>0?'#e8e4da':'#c9221a',.5),s*.055,0,0)}
    if(it('gua'))for(const s of[-1,1]){const g=new THREE.Group(),m=M('#1f2226',.75),n=M(LUCES[look.lz||0][1],.6);g.position.set(s*.178,.02,0);Q.add(g);put(g,Bx(.056,.1,.062,.022),m,0,0,-.006);for(let i=0;i<4;i++)put(g,Bx(.022,.02,.05,.008),m,-s*.012,-.036+i*.024,.022);put(g,Bx(.05,.022,.026,.009),m,-s*.03,.034,-.02,0,0,s*.35);put(g,Bx(.03,.06,.008,.003),n,s*.004,0,-.038);const c=put(g,cyl(.027,.13,0,H,.031),m,s*.012,-.024,-.1,-.3);put(g,cyl(.031,.022,0,H),n,s*.006,-.012,-.05,-.3)}
    // pedales
    const pd=look.ped||0;this.pdl=[];const py=E.y-.82,pz=E.z+.8;put(G,Bx(.56,.02,.5,.008),dk,E.x-.02,py-.05,pz-.02);[[-.135,-.02,-.02],[.0,.265,.03],[.13,.265,.03]].forEach(([x,y,z],k)=>{const g=new THREE.Group();g.position.set(E.x+x,py+y,pz+z);G.add(g);put(g,Gear.pedal(pd,k,L),gm,0,0,0);g.userData.k=k;this.pdl.push(g)});put(G,Gear.rest(pd),gm,E.x+.235,py+.06,pz+.03,.5)}
  inside(on,night,dim=1){if(this.cab){this.cab.visible=on;this.under.visible=!on;for(const q of this.hid)q.visible=!on;if(on)for(const m of this.cabM)m.emissiveIntensity=(night?.55:.62)*dim}this.u.uCab.value=on?1:0;this.inn=on}
  /* d: steer, thr, brk, rpm, spd, gear, hb y aceleraciones ax (lateral), ay, az (avance) */
  drive(d,dt){if(!this.cab?.visible)return;const N=k=>-2.3+4.6*clamp(k,0,1),q=this.sp_,n=Math.min(4,Math.ceil(dt/.01)),h=dt/n;this.sw.rotation.z=-d.steer*2.6;this.pdl[0].rotation.x=.42+d.thr*.3;this.pdl[1].rotation.x=-.12-d.brk*.24;this.pdl[2].rotation.x=-.12-(this.cl=Math.max(0,(this.cl||0)-dt*5))*.3;if(d.gear!==this.lg){this.lg=d.gear;this.cl=1}this.needle.rotation.z=N(d.rpm/8000);this.nS.rotation.z=N(d.spd/200);this.nX?.forEach((m,i)=>m.rotation.z=N([d.thr*.6+d.rpm/26000,.55+d.rpm/60000,.4+d.rpm/20000][i]));
    const k=.12;this.lvG.rotation.x+=((d.gear?(d.gear%2?.22:-.22):0)-this.lvG.rotation.x)*k;this.lvG.rotation.z+=((d.gear>4?-.2:d.gear>2?0:.2)-this.lvG.rotation.z)*k;this.lvH.rotation.x+=((d.hb?-.75:-.15)-this.lvH.rotation.x)*.25;
    for(let i=0;i<n;i++){const sp=(j,t,K,C)=>{q[j+1]+=((t-q[j])*K-q[j+1]*C)*h;q[j]+=q[j+1]*h};sp(0,-d.ax*.06,75,2.2);sp(2,d.az*.06,75,2.2);sp(4,-d.ay*.03+d.az*.02,260,4)}
    for(const g of[this.dice,this.pine])if(g){g.rotation.z=clamp(q[0],-1,1);g.rotation.x=clamp(q[2],-.9,.9)}if(this.bob){this.bob.rotation.x=clamp(q[4]*1.4,-.45,.45);this.bob.rotation.z=clamp(q[0]*.6,-.4,.4)}}
  /* une las piezas que comparten material: menos draw calls con rivales en pista */
  merge(){const by=new Map(),S=this.spec,bl=this.geo.userData.f(-.4,2)+.18;this.hid=[];for(const m of[...this.body.children]){if(m.material===this.bodyMat||m===this.under)continue;m.updateMatrix();let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.deleteAttribute('uv');g.applyMatrix4(m.matrix);const hd=m.userData.hide||m.position.y>bl&&m.position.z<S.ws[1]+.05,k=m.material.uuid+(hd?'h':'');if(!by.has(k))by.set(k,{mt:m.material,hd,l:[]});by.get(k).l.push(g);this.body.remove(m)}
    for(const{mt,l,hd}of by.values()){const q=new THREE.Mesh(THREE.mergeGeometries(l),mt);q.castShadow=q.receiveShadow=true;this.body.add(q);if(hd)this.hid.push(q);l.forEach(g=>g.dispose())}}
  tyre(R,hi){const w=Math.max(.115,R*.34),p=[];for(const[x,y]of[[.64,-w*.78],[.68,-w*.92],[.8,-w*1.03],[.9,-w*1.0],[.955,-w*.93],[.985,-w*.8],[1,-w*.55],[1.004,0],[1,w*.55],[.985,w*.8],[.955,w*.93],[.9,w*1.0],[.8,w*1.03],[.68,w*.92],[.64,w*.78]])p.push(new THREE.Vector2(x*R,y));const g=new THREE.LatheGeometry(p,hi?64:36);g.rotateZ(Math.PI/2);return g}
  addWheels(mask){
    const S=this.spec,R=S.r,g=this.ghost;
    const wu={uDirt:this.u.uDirt,uDirtC:this.u.uDirtC,uBl:this.uBl={value:0}};
    const wm=this.wMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,transparent:!!g,opacity:g?.32:1,side:THREE.DoubleSide}),{key:'wheel'+(g?1:0)+S.id,uniforms:wu,vertPars:'attribute float aM;varying float vM;varying vec3 vP;',begin:'vM=aM;vP=position;',fragPars:'varying float vM;varying vec3 vP;uniform float uDirt;uniform vec3 uDirtC;'+NOISE_GLSL,
      color:`float rr=length(vP.yz),an=atan(vP.y,vP.z),wH=0.;if(vM<.5&&rr>${(R*.955).toFixed(3)}){float ro=an*${S.x4?'3.501':'4.775'}+abs(vP.x)*${(1.6/R).toFixed(2)}*.6,cx=abs(fract(vP.x*${(2.2/Math.max(.115,R*.34)).toFixed(2)}+.5)-.5);float t=smoothstep(.07,.13,abs(fract(ro+step(0.,vP.x)*.5)-.5))*smoothstep(.05,.1,cx);diffuseColor.rgb*=.3+.85*t;wH=t*.009;}
       else if(vM<.5){float q=rr/${R.toFixed(3)};wH=.0012*smoothstep(.3,.5,abs(fract(q*60.)-.5));float lt=step(.775,q)*step(q,.875);float a2=an*.31831*2.;float ar=fract(a2)*13.;vec2 id=floor(vec2(ar,(q-.775)*30.));float on=lt*step(fract(a2),.62)*step(.38,h21(vec2(id.x*.73+floor(a2+9.)*0.,id.y)+3.))*step(.14,fract(ar));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.54,.5),on*step(0.,vP.x)*.75);wH+=on*.002;}
       else if(vM>1.5){float hq=min(length(vec2(fract(an*3.8197+rr*26.)-.5,(rr/${R.toFixed(3)}-.3)*7.)),length(vec2(fract(an*3.8197+rr*26.+.5)-.5,(rr/${R.toFixed(3)}-.39)*7.)));diffuseColor.rgb*=mix(.12,1.,smoothstep(.16,.22,hq))*(.8+.4*vn(vec2(rr*900.,1.)));}
       float dt=smoothstep(.1,.5,uDirt*(vM<.5?1.15:.85)-vn(vP.zy*16.)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,uDirtC,dt*.9);`,
      rough:'roughnessFactor=mix(vM>.5?.26+.1*vn(vP.zy*60.):.86,.95,dt);',metal:'metalnessFactor=vM>.5?.85*(1.-dt):0.;',normal:'if(length(vViewPosition)<22.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),R1=cross(sy,normal),R2=cross(normal,sx);float dd=dot(sx,R1);vec3 gg=sign(dd)*(dFdx(wH)*R1+dFdy(wH)*R2);normal=normalize(abs(dd)*normal-gg);}',end:mask});
    const col=(q,c,m)=>{q=q.index?q.toNonIndexed():q;q.deleteAttribute('uv');const n=q.attributes.position.count,a=new Float32Array(n*3),b=new Float32Array(n).fill(m);for(let i=0;i<n;i++)a.set(c,i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));q.setAttribute('aM',new THREE.BufferAttribute(b,1));return q};
    const rc=S.rc?S.rc:S.id=='cobra'?[.75,.6,.25]:S.id=='mula'||S.x4?[.13,.13,.14]:[.86,.86,.84],hi=!this.rival,parts=[col(this.tyre(R,hi),[.024,.024,.025],0)];const tw=Math.max(.115,R*.34);if(hi){const n=S.x4?22:30;for(let i=0;i<n;i++)for(const q of[-1,1]){const b=rbox(tw*.34,R*.03,R*(S.x4?.17:.12),R*.012);b.translate(q*tw*.84,R*.985,0);b.rotateX((i+(q>0?.5:0))/n*6.2832);parts.push(col(b,[.022,.022,.023],0))}}
    const rim=new THREE.CylinderGeometry(R*.66,R*.62,Math.max(.2,R*.5),36,1,true);rim.rotateZ(Math.PI/2);parts.push(col(rim,rc.map(v=>v*.5),1));
    const lip=new THREE.TorusGeometry(R*.655,.012,6,36);lip.rotateY(Math.PI/2);lip.translate(Math.max(.095,R*.27),0,0);parts.push(col(lip,rc,1));
    const rs=this.rim||0;if(rs){const wx=Math.max(.06,R*.17),bar=(a,w,r0,l,t=0)=>{const s=new THREE.BoxGeometry(.03,l,w);s.translate(wx,r0+l/2,0);if(t)s.translate(0,0,t);s.rotateX(a);parts.push(col(s,rc,1))};
      if(rs==1)for(let i=0;i<5;i++)bar(i*1.2566,R*.2,R*.08,R*.56);if(rs==2)for(let i=0;i<14;i++){const s=new THREE.BoxGeometry(.022,R*.62,.016);s.rotateX(i%2?.42:-.42);s.translate(wx,R*.36,0);s.rotateX((i>>1)*.8976);parts.push(col(s,rc,1))}
      if(rs==3){const d=new THREE.CylinderGeometry(R*.63,R*.6,.02,36);d.rotateZ(Math.PI/2);d.translate(wx,0,0);parts.push(col(d,rc,1));for(let i=0;i<8;i++){const h=new THREE.CylinderGeometry(R*.07,R*.07,.012,12);h.rotateZ(Math.PI/2);h.translate(wx+.012,R*.45,0);h.rotateX(i*.7854);parts.push(col(h,[.01,.01,.01],0))}}
      if(rs==4){for(let i=0;i<8;i++)bar(i*.7854,.04,0,R*.6);const t=new THREE.TorusGeometry(R*.66,.028,8,36);t.rotateY(Math.PI/2);t.translate(Math.max(.1,R*.28),0,0);parts.push(col(t,[.5,.04,.03],1));for(let i=0;i<16;i++){const h=new THREE.CylinderGeometry(.012,.012,.02,6);h.rotateZ(Math.PI/2);h.translate(Math.max(.1,R*.28)+.03,R*.66,0);h.rotateX(i*.3927);parts.push(col(h,[.8,.8,.8],1))}}}
    const n=rs?0:S.id=='mula'?6:S.id=='cobra'?10:7;for(let i=0;i<n;i++){const a=S.id=='cobra'?.018:.034,b=a*1.7,g=plate([[-b,R*.1],[b,R*.1],[a*.8,R*.3],[a*1.25,R*.64],[-a*1.25,R*.64],[-a*.8,R*.3]],S.id=='mula'?[[0,R*.5,a*.55,R*.07]]:[],.034,.006),q=g.attributes.position,wx=Math.max(.07,R*.19);g.rotateY(Math.PI/2);for(let k=0;k<q.count;k++)q.setX(k,q.getX(k)+wx+.035*smooth(R*.15,R*.6,q.getY(k)));g.rotateX(i/n*6.2832);g.computeVertexNormals();parts.push(col(g,rc,1))}
    for(let i=0;i<5;i++){const h=cylG(.0095,.024,6);h.rotateZ(Math.PI/2);h.translate(Math.max(.07,R*.2)+.024,.04,0);h.rotateX(i*1.2566);parts.push(col(h,[.5,.5,.52],1))}
    const hub=new THREE.CylinderGeometry(.055,.07,.06,16);hub.rotateZ(Math.PI/2);hub.translate(Math.max(.07,R*.2),0,0);parts.push(col(hub,rc,1));
    const disc=new THREE.CylinderGeometry(R*.44,R*.44,.02,28);disc.rotateZ(Math.PI/2);disc.translate(.0,0,0);parts.push(col(disc,[.36,.36,.37],2));
    const wg=this.wGeo=THREE.mergeGeometries(parts);
    for(const[x,z]of[[1,S.axF],[-1,S.axF],[1,S.axR],[-1,S.axR]]){const p=new THREE.Group(),w=new THREE.Mesh(wg,wm);if(S.hw)p.visible=false;w.castShadow=!g;w.receiveShadow=!g;if(x<0)w.rotation.y=Math.PI;const sp=new THREE.Group();sp.add(w);p.add(sp);p.position.set(x*S.tw,S.r,z);if(!g&&!this.rival){const c=this.cal||(this.cal=(()=>{const K=[],b=rbox(.075,R*.34,R*.2,.012);b.translate(.012,0,R*.4);K.push(b);const e=rbox(.05,R*.1,R*.26,.01);e.translate(.012,0,R*.36);K.push(e);return new THREE.Mesh(THREE.mergeGeometries(K),this.hook)})()),k=c.clone();k.rotation.y=x<0?Math.PI:0;k.rotation.x=x<0?-.4:.4;if(x<0)k.scale.z=-1;p.add(k)}this.group.add(p);this.wheels.push({p,sp})}
  }
  /* sin carrocería: quedan las ruedas y lo que el jugador puso. Va por capas para no pelear con lo que otros modos esconden */
  oculta(){const v=this.sinc?0:1,f=o=>{if(o===this.pan)return;o.layers.mask=v;o.children.forEach(f)};this.body.children.forEach(f)}
  look(l){this.sinc=!!l.sinc&&!this.rival&&!this.ghost;
    const u=this.u,c1=hex(PAINTS[l.c1][1]),c2=hex(PAINTS[l.c2][1]);u.uC1.value.copy(c1);u.uC2.value.copy(c2);u.uLiv.value=l.liv;u.uDec.value=l.dec||0;if(this.sk){l={...l,liv:0,dec:0,fin:1};u.uLiv.value=u.uDec.value=0;c1.setRGB(.8,.52,.15);c2.setRGB(.5,.3,.08);u.uC1.value.copy(c1);u.uC2.value.copy(c2)}{const e=l.est?Estampas.atlas(this.spec):null;u.uImg.value=e?.tex||null;const q=l.est?Estampas.tapa():{};u.uIm.value.set(e?1:0,q.door?1:0,q.roof?1:0);if(l.est)Panel.monta(this);this.oculta()}u.uLz.value.copy(hex(LUCES[l.lz||0][1]));
    const f=FINISH[l.fin][1];this.bodyMat.metalness=f.m;this.bodyMat.roughness=f.r;this.bodyMat.clearcoat=f.c||.001;u.uPearl.value=f.p||0;
    u.uNum.value?.dispose();u.uNum.value=numberTex(l.num);if(this.pntMat){this.pntMat.color.copy(l.liv==2?c2:c1);this.pntMat.metalness=f.m;this.pntMat.roughness=Math.min(f.r+.02,.7)}
    if(this.flap)this.flap.color.copy(l.liv?c2:hex('#c41f16'));
  }
  lights(head,brake,night){this.u.uHead.value=head;this.u.uBrake.value=brake;if(this.podMat)this.podMat.emissiveIntensity=night?9:0;if(this.hlMat){this.hlMat.emissiveIntensity=.12+head*6;this.tlMat.emissiveIntensity=.35+head*.7+brake*5}}
  /* skin Llave parlante: la imagen recortada, con grosor, al frente y acostada en el techo. Da un salto con el volumen */
  faces(part,zF,zR){if(!CarModel.llave){const t=CarModel.llave=new THREE.Texture(LLAVE_IM);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const up=()=>t.needsUpdate=true;LLAVE_IM.complete?up():LLAVE_IM.addEventListener('load',up)}
    const m=part({color:0xc4c4c4,map:CarModel.llave,alphaTest:.5,roughness:.5,metalness:.12,vertexColors:true,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:CarModel.llave,emissiveIntensity:.38},'k'),L=[];for(let i=0;i<9;i++){const g=new THREE.PlaneGeometry(446/1020,1),c=i==8||!i?1:.5;g.translate(0,0,(i-8)*.0065);g.setAttribute('color',new THREE.Float32BufferAttribute(Array(4).fill([c,c*.94,c*.8]).flat(),3));L.push(g)}
    const g=THREE.mergeGeometries(L);this.face=[];for(const[y,z,h,rx]of[[1.12,zF+.24,1.62,0],[2.1,-1.25,3.5,-Math.PI/2+.05],[1.02,zR-.1,1.5,0]]){const G=new THREE.Group(),q=new THREE.Mesh(g.clone(),m);G.position.set(0,y,z);G.scale.setScalar(h);G.rotation.set(rx,z<zR?Math.PI:0,rx?Math.PI:0);q.castShadow=q.receiveShadow=true;G.add(q);this.body.add(G);this.face.push({G,f:q})}g.dispose()}
  talk(v){if(!this.face)return;this.tv_=(this.tv_||0)+(v-(this.tv_||0))*.45;const k=this.tv_;for(const F of this.face)F.f.scale.set(1+k*.09,1+k*.05,1+k)}
  /* abolladura en coordenadas del coche; las cercanas se suman y la más vieja se recicla */
  dent(x,y,z,f){const D=this.u.uDn.value,k=clamp(f,0,1)*.17;let d=D.find(d=>d.w&&(d.x-x)**2+(d.y-y)**2+(d.z-z)**2<.3);if(d){d.w=Math.min(.26,d.w+k*.5);return}d=D.find(d=>!d.w)||D[this.dI=((this.dI??-1)+1)%6];d.set(x,y,z,k)}
  fixUp(){for(const d of this.u.uDn.value)d.w=0}
  /* ruedas en reposo, para la vitrina */
  rest(){for(const w of this.wheels)w.p.position.y=this.spec.alt??this.spec.r+(this.spec.lift||0)}
  pose(p,q){this.group.position.copy(p);this.group.quaternion.copy(q)}
  dispose(){this.group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});this.u.uNum.value?.dispose();this.cabTex?.forEach(t=>t.dispose());this.group.removeFromParent()}
}
