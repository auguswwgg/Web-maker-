'use strict';
/* Tienda: monedas del juego (no hay dinero real) y artículos guardados en este navegador */
const SHOP=[
 {g:'Mejoras',id:'nitro',n:'Nitro',d:'Un empujón que se recarga solo. Botón Nitro o tecla Shift.',p:[300,900,1800]},
 {g:'Mejoras',id:'motor',n:'Motor de competencia',d:'5 % más potencia por nivel, en todos los coches.',p:[400,1000,2000]},
 {g:'Mejoras',id:'grip',n:'Llantas de competencia',d:'3 % más agarre por nivel, en todos los coches.',p:[350,900,1800]},
 {g:'Calcomanías exclusivas',id:'d7',n:'Galaxia',d:'Estrellas y nebulosas que giran despacio.',p:[500]},
 {g:'Calcomanías exclusivas',id:'d8',n:'Lava',d:'Roca negra con grietas encendidas.',p:[650]},
 {g:'Calcomanías exclusivas',id:'d9',n:'Ojos',d:'Algo te mira desde la pintura.',p:[800]},
 {g:'Equipo para el terror',id:'lint',n:'Linterna potente',d:'La criatura huye en la mitad del tiempo.',p:[450]},
 {g:'Equipo para el terror',id:'faros',n:'Faros de largo alcance',d:'Ves mucho más lejos en el bosque.',p:[500]},
 {g:'Equipo para el terror',id:'caja',n:'Caja de herramientas',d:'Menos piezas que reparar en cada avería.',p:[600]},
 {g:'Equipo para el terror',id:'beng',n:'Bengala',d:'La aleja por un rato. Se gasta al usarla, llevas hasta 5.',p:[90],use:5}];
const wallet={
  s:(()=>{const s=store.get('shop',null)||{};return{coins:Number.isFinite(s.coins)?Math.max(0,s.coins):300,own:s.own&&typeof s.own=='object'?s.own:{}}})(),
  save(){store.set('shop',this.s)},
  lvl(id){return +this.s.own[id]||0},
  earn(n){n=Math.round(n);this.s.coins+=n;this.save();return n},
  price(i){const l=this.lvl(i.id);return i.use?(l<i.use?i.p[0]:null):l<i.p.length?i.p[l]:null},
  buy(i){const p=this.price(i);if(p==null||p>this.s.coins)return false;this.s.coins-=p;this.s.own[i.id]=this.lvl(i.id)+1;this.save();return true},
  use(id){if(!this.lvl(id))return false;this.s.own[id]--;this.save();return true}
};
