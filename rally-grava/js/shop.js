'use strict';
/* Tienda: monedas del juego (no hay dinero real) y artículos guardados en este navegador */
const SHOP=[...CARS.filter(c=>c.shop||c.code).sort((a,b)=>(a.shop||0)-(b.shop||0)).map(c=>({g:'Coches',id:'c-'+c.id,n:c.name,d:c.desc,p:c.shop?[c.shop]:[],code:c.code})),
 {g:'Coches',id:'k-llave',n:'Skin: Llave parlante',d:'Convierte a la Velocirráptor en la llave dorada con cara. Grita al arrancar, al caer de un salto y con el claxon (H).',p:[],need:'c-coyote'},
 {g:'Mejoras',id:'motor',n:'Motor de competencia',d:'5 % más potencia por nivel, en todos los coches.',p:[400,1000,2000]},
 {g:'Mejoras',id:'grip',n:'Llantas de competencia',d:'3 % más agarre por nivel, en todos los coches.',p:[350,900,1800]},
 {g:'Mejoras',id:'susp',n:'Suspensión',d:'Sube el coche, pone llantas más grandes y trepa piedras. Nivel 1: levantada. Nivel 2: todoterreno 4x4. Nivel 3: extrema. Sirve en todos los coches.',p:[500,1200,2500]},
 {g:'Calcomanías exclusivas',id:'d7',n:'Galaxia',d:'Estrellas y nebulosas que giran despacio.',p:[500]},
 {g:'Calcomanías exclusivas',id:'d8',n:'Lava',d:'Roca negra con grietas encendidas.',p:[650]},
 {g:'Calcomanías exclusivas',id:'d9',n:'Ojos',d:'Algo te mira desde la pintura.',p:[800]},
 {g:'Calcomanías exclusivas',id:'d10',n:'Camuflaje digital',d:'Bloques de guerra que se reacomodan.',p:[450]},
 {g:'Calcomanías exclusivas',id:'d11',n:'Plasma',d:'Energía que recorre la carrocería con tus colores de luz.',p:[700]},
 {g:'Armería: mejoras',id:'blin',n:'Blindaje',d:'20 puntos más de vida por nivel.',p:[300,700,1400]},
 {g:'Armería: mejoras',id:'dano',n:'Munición perforante',d:'12 % más daño por nivel.',p:[400,900,1800]},
 {g:'Armería: mejoras',id:'muni',n:'Cargadores grandes',d:'25 % más munición por nivel.',p:[250,600,1200]},
 {g:'Armería: mejoras',id:'iman',n:'Imán de cajas',d:'Recoges armas y habilidades desde más lejos.',p:[450]},
 {g:'Armería: mejoras',id:'vida',n:'Segunda vida',d:'Una resurrección por partida en Oleadas y Supervivencia.',p:[1200]},
 {g:'Armería: empieza equipado',id:'i-mg',n:'Ametralladoras',d:'Dos en el cofre. Fuego rápido.',p:[500]},
 {g:'Armería: empieza equipado',id:'i-esc',n:'Escopetas gemelas',d:'Brutales de cerca.',p:[650]},
 {g:'Armería: empieza equipado',id:'i-lan',n:'Lanzallamas',d:'Quema a todos los que tengas enfrente.',p:[800]},
 {g:'Armería: empieza equipado',id:'i-mis',n:'Lanzamisiles',d:'Persiguen a su objetivo.',p:[1000]},
 {g:'Armería: empieza equipado',id:'i-ray',n:'Rayo Tesla',d:'Salta de un coche a otro.',p:[1100]},
 {g:'Armería: empieza equipado',id:'i-can',n:'Cañón',d:'Lento y devastador.',p:[1200]},
 {g:'Armería: empieza equipado',id:'i-pic',n:'Parachoques con picos',d:'Tus embestidas hacen más del doble de daño.',p:[600]},
 {g:'Armería: empieza equipado',id:'i-sie',n:'Sierras',d:'Cortan mientras estés pegado al enemigo.',p:[900]},
 {g:'Armería: empieza equipado',id:'i-cub',n:'Escudo',d:'Siete segundos casi sin daño.',p:[500]},
 {g:'Armería: empieza equipado',id:'i-emp',n:'Pulso eléctrico',d:'Apaga a los enemigos cercanos.',p:[600]},
 {g:'Armería: empieza equipado',id:'i-min',n:'Minas',d:'Suelta tres detrás de ti.',p:[450]},
 {g:'Explosiones',id:'b1',n:'Confeti',d:'Explosiones de colores.',p:[350]},
 {g:'Explosiones',id:'b2',n:'Neón',d:'Explosiones azules y moradas.',p:[350]},
 {g:'Equipo para el terror',id:'lint',n:'Linterna potente',d:'La criatura huye en la mitad del tiempo.',p:[450]},
 {g:'Equipo para el terror',id:'faros',n:'Faros de largo alcance',d:'Ves mucho más lejos en el bosque.',p:[500]},
 {g:'Equipo para el terror',id:'caja',n:'Caja de herramientas',d:'Menos piezas que reparar en cada avería.',p:[600]},
 {g:'Equipo para el terror',id:'beng',n:'Bengala',d:'La aleja por un rato. Se gasta al usarla, llevas hasta 5.',p:[90],use:5}];
/* los coches de serie son de todos; los demás se compran */
const ownCar=i=>!!CARS[i]&&(!CARS[i].shop&&!CARS[i].code||wallet.lvl('c-'+CARS[i].id)>0),carOf=id=>CARS.findIndex(c=>'c-'+c.id==id);
/* el código no está aquí: solo su huella */
const CODE_H='beabe7f4baf7302d',codeOk=t=>{let a=0x9e3779b9,b=0x6a09e667;const s=[...t.toUpperCase()].filter(c=>/[A-Z0-9]/.test(c)).map(c=>c.charCodeAt());if(s.length!=16)return false;for(let k=0;k<4000;k++)for(const c of s){a=Math.imul(a^c^k,2654435761);a^=a>>>15;b=Math.imul(b+a^c,1597334677);b^=b>>>13}const h=v=>(v>>>0).toString(16).padStart(8,'0');return h(a)+h(b)==CODE_H};
const wallet={
  has(i){return this.lvl(i.need||i.id)},
  s:(()=>{const s=store.get('shop',null)||{};return{coins:Number.isFinite(s.coins)?Math.max(0,s.coins):300,own:s.own&&typeof s.own=='object'?s.own:{}}})(),
  /* el nitro ya no existe: devuelve lo pagado */
  refund(){const n=+this.s.own.nitro||0;if(!n)return;delete this.s.own.nitro;this.earn([300,1200,3000][Math.min(n,3)-1])},
  save(){store.set('shop',this.s)},
  lvl(id){return +this.s.own[id]||0},
  earn(n){n=Math.round(n);this.s.coins+=n;this.save();return n},
  price(i){const l=this.lvl(i.id);return i.use?(l<i.use?i.p[0]:null):l<i.p.length?i.p[l]:null},
  buy(i){const p=this.price(i);if(p==null||p>this.s.coins)return false;this.s.coins-=p;this.s.own[i.id]=this.lvl(i.id)+1;this.save();return true},
  use(id){if(!this.lvl(id))return false;this.s.own[id]--;this.save();return true}
};
wallet.refund();
