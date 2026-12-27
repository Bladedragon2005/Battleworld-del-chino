'use strict';
// ───────── La vida: manadas con genoma que derivan hasta ser otra especie ─────────
const RASGOS = ['tam','cuello','cola','cuernos','orejas','lomo','lana','gordo','patron','vel'];
function genAzar(medio) {
  const g = { medio, patas: medio === 'a' ? 0 : medio === 'v' ? 2 : elige([2,4,4,4,6]), ojos: elige([2,2,2,2,2,2,1,3]), tonoA: az(), tonoB: az(), luz: azr(.35, .75), carne: prob(.25) ? 1 : 0, tOpt: azr(2, 28), ingenio: azr(0, .1) };
  for (const r of RASGOS) g[r] = Math.pow(az(), 1.3); g.tam = azr(.25, .7); return g;
}
function muta(g, k = 1) {
  const m = { ...g }; for (const r of RASGOS) if (prob(.5)) m[r] = lim(m[r] + gauss() * .14 * k, 0, 1);
  m.tonoA = (m.tonoA + gauss() * .05 * k + 1) % 1; m.tonoB = (m.tonoB + gauss() * .07 * k + 1) % 1; m.luz = lim(m.luz + gauss() * .06 * k, .2, .85);
  m.tOpt = lim(m.tOpt + gauss() * 2 * k, -8, 34); m.ingenio = Math.max(0, m.ingenio + (gauss() + .25) * .05 * k);
  if (prob(.006 * k) && m.medio === 't') m.patas = lim(m.patas + elige([-2, 2]), 2, 8); if (prob(.004 * k)) m.ojos = lim(m.ojos + elige([-1, 1]), 1, 5);
  if (prob(.008 * k)) m.carne = 1 - m.carne; return m;
}
function lejania(a, b) { let s = 0; for (const r of RASGOS) s += Math.abs(a[r] - b[r]); let d = Math.abs(a.tonoA - b.tonoA); s += Math.min(d, 1 - d) * 3; return s + (a.patas !== b.patas ? .8 : 0) + (a.ojos !== b.ojos ? .5 : 0) + (a.carne !== b.carne ? .5 : 0) + (a.medio !== b.medio ? 2 : 0); }
const COLOR = t => ['rojo','anaranjado','dorado','amarillo','lima','verde','esmeralda','turquesa','celeste','azul','añil','violeta','púrpura','rosado','carmesí'][Math.floor(t * 15) % 15];
function nombraEspecie(g) {
  const base = g.medio === 'a' ? elige(['Aletón','Nadador','Coletazo','Burbujero','Escamón']) : g.medio === 'v' ? elige(['Planeador','Aleteo','Ventolero','Nubero','Chillón']) : g.patas === 2 ? elige(['Zancón','Andarín','Bípedo','Pisón','Zanquero']) : g.patas === 4 ? elige(['Trotón','Rumiador','Pastador','Brincador','Lomudo']) : g.patas === 6 ? elige(['Seispiés','Hexápodo','Taconeo']) : elige(['Ochopiés','Multipiés']);
  const o = [[g.cuernos, 'cornudo'], [g.cuello, 'cuellilargo'], [g.lana, 'lanudo'], [g.orejas, 'orejudo'], [g.cola, 'colilargo'], [g.lomo, 'crestado'], [g.gordo, 'panzudo'], [g.ojos === 1 ? .8 : 0, 'tuerto'], [g.ojos > 2 ? .85 : 0, 'de ' + g.ojos + ' ojos'], [g.carne ? .72 : 0, 'colmilludo'], [g.tam > .7 ? g.tam : 0, 'gigante'], [g.tam < .22 ? .9 : 0, 'enano']].sort((a, b) => b[0] - a[0]);
  const col = COLOR(g.tonoA), usados = new Set(S.especies.map(e => e.nombre));
  const c = [`${base} ${o[0][1]}`, `${base} ${o[0][1]} ${col}`, `${base} ${o[1][1]}`, `${base} ${o[1][1]} ${col}`, `${base} ${col}`, `${base} ${o[2][1]} ${col}`];
  return c.find(n => !usados.has(n)) || `${base} ${col} de ${elige(['la bruma','los charcos','la noche','las cumbres','nadie','la hierba alta','los lunes','las piedras'])}`;
}
const espec = id => G.mEsp.get(id);
function nuevaEspecie(g, padre) {
  const e = { id: S.ids++, nombre: nombraEspecie(g), g, padre: padre || 0, nace: S.t, muere: 0, pob: 0, sap: false };
  S.especies.push(e); G.mEsp.set(e.id, e); return e;
}
function nuevaManada(e, c, n = 25) { const m = { id: S.ids++, e: e.id, c, c0: c, tm: S.t, n, g: { ...e.g } }; S.manadas.push(m); return m; }
const vale = (g, i) => g.medio === 'a' ? (esMar(i) && S.h[i] > -.75 && S.T[i] > -10) : g.medio === 'v' ? true : !esMar(i);
function gusto(g, i) { return lim(1.15 - Math.abs(S.T[i] - g.tOpt) / 22, 0, 1); }
function sitioPara(g, cerca) { let m = -1, b = -1; for (let k = 0; k < 500; k++) { const i = azi(G.N); if (!vale(g, i) || S.dueno[i] >= 0) continue; const v = gusto(g, i) * (g.medio === 'a' ? .5 : S.veg[i]) + az() * .2 - (cerca != null ? dist(i, cerca) * .02 : 0); if (v > b) { b = v; m = i; } } return m; }
function siembraVida(n = 9) {
  G.mEsp = new Map(); const med = ['t','t','t','t','a','a','v','t','t','a','v'];
  for (let k = 0; k < n; k++) { const g = genAzar(med[k % med.length]); if (k < 3) g.carne = 0; const c = sitioPara(g); if (c < 0) continue; g.tOpt = S.T[c]; const e = nuevaEspecie(g); for (let q = 0; q < 3; q++) nuevaManada(e, enRadio(c, 6).map(a => a[0]).filter(i => vale(g, i)).at(q * 7) ?? c, 25); }
}
const TOPE_MANADAS = 150;
function pasoVida() {
  const occ = new Map(); for (const m of S.manadas) if (m.n >= 1) { let l = occ.get(m.c); if (!l) occ.set(m.c, l = []); l.push(m); }
  const nac = []; const cont = { t: 0, a: 0, v: 0 }; for (const m of S.manadas) cont[m.g.medio]++;
  for (const m of S.manadas) {
    const e = espec(m.e), g = m.g, i = m.c;
    if (!vale(g, i)) { m.n *= .7; }
    let com;
    if (g.carne && g.medio !== 'a') { com = .16; for (const [j] of enRadio(i, 2.3)) for (const o of occ.get(j) || []) if (!o.g.carne && o.n > 3 && o.g.medio !== 'a') { const k = Math.min(o.n * .08, 1.6); o.n -= k; com += k * .32; if (com > .7) break; } }
    else if (g.medio === 'a') com = .55; else { com = S.veg[i] * .95; S.veg[i] = Math.max(.05, S.veg[i] - m.n * .0008); }
    if (S.fuego[i] || S.lava[i] > .2) com = -.8; if (S.dueno[i] >= 0) com -= .28; // los pueblos cazan
    const den = (occ.get(i)?.length || 1) - 1;
    m.n = Math.min(100, m.n * (1 + .13 * (Math.min(com, .9) * gusto(g, i) - .27 - den * .1 - cont[g.medio] / TOPE_MANADAS * .25)) + (cont[g.medio] < 6 ? .4 : 0));
    if ((S.t + m.id) % 6 === 0) {
      m.g = muta(g, .55);
      let mj = i, mv = -9; const pr = (j) => { if (!vale(g, j)) return; let v = gusto(g, j) * (g.medio === 'a' ? .4 : g.carne ? .3 : S.veg[j]) + az() * .3 - (occ.get(j)?.length || 0) * .35 - (S.dueno[j] >= 0 ? .5 : 0) - S.lava[j] - S.fuego[j] * 2; if (g.carne) for (const [q] of enRadio(j, 2)) for (const o of occ.get(q) || []) if (!o.g.carne) v += .12; if (v > mv) { mv = v; mj = j; } };
      pr(i); vecinos(i, pr); m.c0 = i; m.c = mj; m.tm = S.t;
      if (lejania(m.g, e.g) > 2.1 && S.manadas.length > 4 && S.t - e.nace > 40) { const nu = nuevaEspecie({ ...m.g }, e.id); m.e = nu.id; for (const o of S.manadas) if (o.e === e.id && (dist(o.c, m.c) < 7 || lejania(o.g, m.g) < 1)) { o.e = nu.id; o.g = { ...muta(m.g, .4) }; } if (S.especies.length < 22 || prob(.12)) anota('vida', `Aparece ${unA(nu)}, descendiente ${deA(e)}.`, i, 1); }
      if (m.n > 62 && cont[g.medio] + nac.length < (g.medio === 't' ? 80 : 34)) { m.n /= 2; const k = { ...m, id: S.ids++, g: muta(m.g, .8), c0: i }; let z = null; vecinos(i, j => { if (vale(g, j) && (!z || prob(.4))) z = j; }); if (z !== null) k.c = z; nac.push(k); }
      if (e.sap === false && m.g.ingenio > 1 && S.t > 200 && !S.pueblos.length && g.medio !== 'a' && MUNDOS[S.mundo].vida) { despierta(e, m, false); return; }
    }
  }
  S.manadas = S.manadas.filter(m => m.n >= 2).concat(nac);
  if (S.t % 5 === 0) {
    for (const e of S.especies) e.pob = 0; for (const m of S.manadas) espec(m.e).pob += m.n;
    for (const e of S.especies) if (!e.pob && !e.sap && !e.muere) { e.muere = S.t; if (S.t - e.nace > 260) anota('vida', `Se extingue ${elA(e)} tras ${num(S.t - e.nace)} años. ${di(['Nadie lo echa de menos todavía.','El último miró al cielo un buen rato.','Deja huesos y un hueco en la hierba.','Era bonito, a su manera.','Alguien guarda una pluma sin saber de qué es.','Las crías de otros aprenden a no tener miedo de esa sombra.','Los insectos que vivían en su lomo buscan casa.','La hierba crece donde dormía.'])}`, null, 1); }
    // si la tierra se vacía, algo sale del agua
    if (!S.manadas.some(m => m.g.medio === 't')) { const p = S.manadas.find(m => m.g.medio === 'a'); const g = p ? { ...muta(p.g, 2), medio: 't', patas: 4 } : genAzar('t'); g.carne = 0; const c = sitioPara(g); if (c >= 0) { g.tOpt = S.T[c]; const e = nuevaEspecie(g, p && p.e); for (let k = 0; k < 3; k++) nuevaManada(e, c, 30); anota('vida', `${Mayus(unA(e))} sale del agua y decide quedarse.`, c, 2); } }
    if (!S.manadas.some(m => m.g.medio === 'a')) { const g = genAzar('a'), c = sitioPara(g); if (c >= 0) { g.tOpt = S.T[c]; const e = nuevaEspecie(g); nuevaManada(e, c); nuevaManada(e, c); } }
    // olvida ramas muertas muy antiguas y sin hijos vivos
    if (S.especies.length > 160) { const util = new Set(); for (const e of S.especies) if (e.pob || e.sap) { let q = e; while (q && !util.has(q.id)) { util.add(q.id); q = espec(q.padre); } } S.especies = S.especies.filter(e => util.has(e.id)); G.mEsp = new Map(S.especies.map(e => [e.id, e])); }
  }
}
const unA = e => 'el ' + e.nombre.toLowerCase();
const deA = e => 'del ' + e.nombre.toLowerCase();
const elA = e => 'el ' + e.nombre.toLowerCase();
