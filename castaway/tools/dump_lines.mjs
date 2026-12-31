// Extrae [voz, texto] de los datos del guion para build_voices.py
import {L,DUO,SC,DOCS} from '../js/data.js';const o=new Map;const a=(s,t)=>o.set(s+'|'+t,[s,t]);
for(const s in L)for(const k in L[s])for(const t of L[s][k].flat())a(s,t);for(const k in DUO)for(const c of DUO[k])for(const[s,t]of c)a(s,t);for(const k in SC)for(const x of SC[k])if(Array.isArray(x))a(x[0],x[1]);else for(const c of x.c)a(c[3],c[4]);for(const k in DOCS)if(DOCS[k].v)a(DOCS[k].v,DOCS[k].b);process.stdout.write(JSON.stringify([...o.values()]));
