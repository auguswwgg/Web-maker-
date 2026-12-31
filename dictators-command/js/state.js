// Estado persistente, economía diaria, países y guardado.
import { G, clamp, rng } from './core.js';
const KEY = 'dictators-command-v1';
export const COUNTRIES = [
  { id: 'nordhal', n: 'República de Nordhal', cap: 'Isfjord', pres: 'Solvei Arn', gov: 'Parlamento con calefacción', ideo: 'Tecnocracia melancólica', pop: 31, gdp: 78, army: 62, res: 'Gas y muebles', c: '#5b8fb0', s: [.2, .2], rel: 38, stab: 84 },
  { id: 'zentria', n: 'Unión de Zentria', cap: 'Marelle', pres: 'Octave Brumel', gov: 'Coalición de once partidos', ideo: 'Burocracia romántica', pop: 58, gdp: 88, army: 55, res: 'Vino y normativa', c: '#8a7fc0', s: [.42, .3], rel: 52, stab: 61 },
  { id: 'talassa', n: 'Imperio de Talassa', cap: 'Puerto Coral', pres: 'Emperatriz Idrisa IV', gov: 'Monarquía naval', ideo: 'Nostalgia marítima', pop: 44, gdp: 70, army: 74, res: 'Astilleros y perlas', c: '#3f9c98', s: [.14, .66], rel: 45, stab: 72 },
  { id: 'brumania', n: 'Brumania', cap: 'Vosk', pres: 'Mariscal Teo Ruskin', gov: 'Junta de primos', ideo: 'Patriotismo por contrato', pop: 27, gdp: 34, army: 68, res: 'Carbón y rencor', c: '#a06a4a', s: [.6, .16], rel: 30, stab: 40 },
  { id: 'sahrum', n: 'República de Sahrum', cap: 'Al-Zenir', pres: 'Karim Dosal', gov: 'Consejo de los pozos', ideo: 'Pragmatismo solar', pop: 19, gdp: 52, army: 47, res: 'Litio y sal', c: '#d0a24a', s: [.36, .6], rel: 24, stab: 55 },
  { id: 'quimera', n: 'Quimera Unida', cap: 'Neón Mayor', pres: 'Directora Vale Oxton', gov: 'Consejo de accionistas', ideo: 'Democracia por suscripción', pop: 66, gdp: 97, army: 81, res: 'Chips y publicidad', c: '#c05a8a', s: [.84, .3], rel: 48, stab: 66 },
  { id: 'perlan', n: 'Islas Perlán', cap: 'Bahía Exenta', pres: 'Gobernador Fitz Morel', gov: 'Gestoría soberana', ideo: 'Neutralidad rentable', pop: 2, gdp: 91, army: 9, res: 'Cuentas discretas', c: '#e0d6b0', s: [.62, .84], rel: 63, stab: 90 },
  { id: 'tundravia', n: 'Tundravia', cap: 'Kholm', pres: 'Anciana Mirka Yel', gov: 'Asamblea de ancianos', ideo: 'Silencio organizado', pop: 9, gdp: 29, army: 33, res: 'Uranio y paciencia', c: '#a8bcc4', s: [.82, .1], rel: 50, stab: 77 },
  { id: 'mecanos', n: 'Mecanostán', cap: 'Engranaje', pres: 'Ingeniero General Pavo Lind', gov: 'Comité de turnos', ideo: 'Productivismo sentimental', pop: 38, gdp: 60, army: 59, res: 'Acero y tractores', c: '#8a8f5a', s: [.72, .56], rel: 41, stab: 58 },
  { id: 'solana', n: 'Confederación Solana', cap: 'Villa Siesta', pres: 'Paloma Reverte', gov: 'Federación de ferias', ideo: 'Optimismo fiscal', pop: 49, gdp: 57, army: 38, res: 'Fruta y turismo', c: '#e0784a', s: [.9, .72], rel: 57, stab: 49 },
];
export const CI = Object.fromEntries(COUNTRIES.map(c => [c.id, c]));

export function fresh(sex = 'm', name = 'Varek') {
  return { v: 1, name, sex, money: 6000, day: 1, time: 8.2, pos: null, treasury: 420, tax: 24, wage: 100, debt: 180, corr: 38, owed: 3, prop: 10, maint: 20, contracts: [], army: { sold: 48, tank: 60, air: 34, sea: 22, exp: 0 }, morale: 46, stab: 55, fac: 52, rep: { pueblo: 45, ejercito: 50, elite: 52, mundo: 45 }, ash: 0, alert: 1, c: Object.fromEntries(COUNTRIES.map(c => [c.id, { rel: c.rel, stab: c.stab, army: c.army, treaty: false, sanc: false, war: null, dead: false }])), npc: {}, done: {}, choice: {}, flags: {}, log: [], own: [], outfit: 'gala', weapons: ['pistol'], hist: [], evDay: 0, played: 0, contacts: [] };
}
export const has = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
export function save(silent) { const S = G.S; if (!S || G.miRun) return false; S.day = G.day; S.time = G.time; const P = G.player; if (P) S.pos = P.veh ? [P.veh.p.x + 3, P.veh.p.z, P.ry] : [P.p.x, P.p.z, P.ry]; S.own = G.vehicles.filter(v => v.owned && !v.dead).map(v => ({ kind: v.kind, x: +v.p.x.toFixed(1), z: +v.p.z.toFixed(1), ry: +v.ry.toFixed(2), color: v.color, hp: Math.round(v.hp) })); try { localStorage.setItem(KEY, JSON.stringify(S)); if (!silent) G.ui.toast('Partida guardada'); return true; } catch { if (!silent) G.ui.toast('No se pudo guardar en este navegador', 'bad'); return false; } }
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? Object.assign(fresh(), s) : null; } catch { return null; } }

// Memoria y relaciones de NPC
export const nst = id => G.S.npc[id] || (G.S.npc[id] = { r: 50, love: 0, mem: [], st: null });
export function remember(id, k, dr = 0, note) { const n = nst(id); n.r = clamp(n.r + dr, 0, 100); if (k) { n.mem = n.mem.filter(m => m.k !== k); n.mem.push({ k, d: G.day, note }); if (n.mem.length > 12) n.mem.shift(); } return n; }
export const recalls = (id, k) => G.S.npc[id]?.mem.find(m => m.k === k);

const LBL = { pueblo: 'Pueblo', ejercito: 'Ejército', elite: 'Élite', mundo: 'Mundo', treasury: 'Tesoro', money: 'Tu bolsillo', stab: 'Estabilidad', morale: 'Moral', corr: 'Corrupción', fac: 'Instalaciones', debt: 'Deuda' };
export function effect(e, quiet) {
  const S = G.S, out = []; for (const k in e) { const v = e[k]; if (!v) continue; if (k in S.rep) S.rep[k] = clamp(S.rep[k] + v, 0, 100); else if (['stab', 'morale', 'corr', 'fac'].includes(k)) S[k] = clamp(S[k] + v, 0, 100); else S[k] = Math.max(k === 'treasury' ? -999 : 0, S[k] + v); out.push([LBL[k] || k, v, k === 'corr' || k === 'debt' ? v < 0 : v > 0, k === 'money' ? ' ₭' : k === 'treasury' || k === 'debt' ? ' M' : '']); }
  if (!quiet && out.length) G.ui?.deltas(out); G.ui?.hud(true);
}
export function rel(id, d) { const c = G.S.c[id]; if (c && !c.dead) c.rel = clamp(c.rel + d, 0, 100); }
export function news(t) { G.S.log.unshift({ d: G.day, t }); G.S.log.length = Math.min(G.S.log.length, 40); G.ui?.news(t); }

export function budget() { // ingresos y gastos diarios en millones
  const S = G.S, alive = COUNTRIES.filter(c => !S.c[c.id].dead), trade = alive.reduce((a, c) => a + (S.c[c.id].treaty ? 3.2 : 0) + (S.c[c.id].sanc ? -1.6 : 0) + S.c[c.id].rel * .008, 0), wars = Object.values(S.c).filter(c => c.war && !c.dead).length;
  const inc = { Impuestos: S.tax * .95 * (1 - S.corr * .005) * (.55 + S.stab / 220), Comercio: Math.max(0, trade), Contratos: S.contracts.reduce((a, c) => a + c.inc, 0) }, A = S.army, up = (A.sold + A.tank + A.air + A.sea) * .035;
  const exp = { Salarios: S.wage * .115, 'Operación militar': up, Mantenimiento: S.maint * .22, Propaganda: S.prop * .16, 'Intereses de deuda': S.debt * .012, 'Guerras en curso': wars * 7, 'Sobres sin remitente': S.corr * .05 };
  const s = o => Object.values(o).reduce((a, b) => a + b, 0); return { inc, exp, net: s(inc) - s(exp) };
}
export function dailyTick() {
  const S = G.S, b = budget(), R = Math.random; S.treasury += b.net; if (S.treasury < 0) { S.debt += -S.treasury; S.treasury = 0; }
  if (S.wage >= 90 && S.treasury > 0) { S.owed = Math.max(0, S.owed - 1); } else S.owed = Math.min(9, S.owed + 1);
  const d = (k, t, s) => S[k] = clamp(S[k] + clamp(t - S[k], -s, s), 0, 100); d('morale', 30 + S.wage * .35 - S.owed * 5 + S.fac * .12, 4); d('fac', 15 + S.maint * 1.6, 3); S.rep.pueblo = clamp(S.rep.pueblo + (26 - S.tax) * .09 + (S.prop - 12) * .05 - S.corr * .012, 0, 100); S.rep.ejercito = clamp(S.rep.ejercito + (S.morale - 48) * .06, 0, 100); d('stab', (S.rep.pueblo + S.rep.ejercito + S.rep.elite * .5 + S.morale * .5) / 3, 3); S.ash = Math.max(0, S.ash - .5);
  for (const c of COUNTRIES) { const s = S.c[c.id]; if (s.dead) continue; s.stab = clamp(s.stab + (R() - .5) * 4 - (s.sanc ? 1.5 : 0), 0, 100); if (s.treaty) s.rel = clamp(s.rel + .7, 0, 100); if (s.war) warTick(c, s); }
  S.hist.push([G.day, Math.round(S.treasury), Math.round(S.stab)]); if (S.hist.length > 40) S.hist.shift(); if (S.owed >= 5 && !S.flags.huelga) { S.flags.huelga = 1; news('La tropa lleva ' + S.owed + ' pagas sin cobrar. Aparecen pancartas en el patio.'); } if (S.owed < 3 && S.flags.huelga && S.flags.huelga !== 2) S.flags.huelga = 0; G.world?.flags(); G.npcs?.resched(true); save(true);
}
export const power = () => { const S = G.S, A = S.army; return (A.sold * .3 + A.tank * .28 + A.air * .27 + A.sea * .15 + A.exp * .3) * (.55 + S.morale / 110); };
function warTick(c, s) { const adv = (power() - s.army * (.6 + s.stab / 200)) * .16 + (Math.random() - .5) * 9; s.war.f = clamp(s.war.f + adv, 0, 100); s.war.days++; s.army = Math.max(5, s.army - 1.6 - Math.max(0, adv) * .15); const A = G.S.army; A.sold = Math.max(5, A.sold - .9); A.tank = Math.max(5, A.tank - .8); G.S.morale = clamp(G.S.morale - .8, 0, 100); if (s.war.f >= 100) endWar(c.id, true); else if (s.war.f <= 0) endWar(c.id, false); }
export function endWar(id, win) { const s = G.S.c[id], c = CI[id]; s.war = null; if (win) { s.sub = true; s.rel = 25; s.stab = 20; effect({ treasury: 90, ejercito: 10, mundo: -12, elite: 5 }); news(`${c.n} firma la rendición. Varkovia administra sus recursos: ${c.res.toLowerCase()}.`); } else { s.rel = 15; effect({ treasury: -70, ejercito: -14, pueblo: -12, stab: -12 }); news(`Derrota ante ${c.n}. La Oficina de Prensa la llama «avance hacia atrás».`); } }
export function startWar(id, by = 'you') { const s = G.S.c[id]; if (s.war || s.dead) return; s.war = { f: 50, days: 0 }; s.treaty = false; s.rel = 0; G.S.alert = Math.max(G.S.alert, 3); effect({ mundo: by === 'you' ? -14 : 4, ejercito: 4, pueblo: -4 }); news(by === 'you' ? `Varkovia declara la guerra a ${CI[id].n}.` : `${CI[id].n} declara la guerra a Varkovia.`); }
