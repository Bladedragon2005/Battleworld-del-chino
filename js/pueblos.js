'use strict';
// ───────── Los pueblos: ciudades, saber, reyes, religión, guerras y cismas ─────────
const EDADES = [[0,'de piedra'],[26,'del bronce'],[70,'del hierro'],[135,'de las velas'],[215,'del vapor'],[300,'eléctrica'],[395,'de las estrellas']];
const edad = p => { let e = 0; while (e < 6 && p.saber >= EDADES[e + 1][0]) e++; return e; };
const pueb = id => G.mPue.get(id), ciud = id => G.mCiu.get(id);
const ciudadesDe = p => S.ciudades.filter(c => c.p === p.id);
const vivos = () => S.pueblos.filter(p => !p.fin);
const fem = (g, a, o) => g === 'a' ? a : o;
const elPueblo = p => p.pais ? p.pais : `los ${p.n}`;
const delPueblo = p => p.pais ? (p.pais.startsWith('el ') ? 'del ' + p.pais.slice(3) : 'de ' + p.pais) : `de los ${p.n}`;
const alPueblo = p => p.pais ? (p.pais.startsWith('el ') ? 'al ' + p.pais.slice(3) : 'a ' + p.pais) : `a los ${p.n}`;
const plural = p => !p.pais || /^(los|las) /.test(p.pais);
const v = (p, sing, plu) => plural(p) ? plu : sing;
G.ev = []; const emite = (tipo, d) => { if (G.ev.length < 400) G.ev.push({ tipo, ...d }); };
function anota(k, x, c = null, imp = 2, p = null) {
  const e = { id: S.ids++, t: S.t, k, x, c, imp, p }; S.cronica.push(e);
  if (S.cronica.length > 1400) { const q = S.cronica.findIndex(o => o.imp <= 1); S.cronica.splice(q < 0 || q > 900 ? 0 : q, 1); }
  emite('noticia', { e }); return e;
}
function indexa() { G.mPue = new Map(S.pueblos.map(p => [p.id, p])); G.mCiu = new Map(S.ciudades.map(c => [c.id, c])); G.mEsp = new Map(S.especies.map(e => [e.id, e])); }

const EPITETOS = [['la Paciente','el Paciente'],['la Alta','el Alto'],['la Sorda','el Sordo'],['la del Sombrero','el del Sombrero'],['la Breve','el Breve'],['la Insomne','el Insomne'],['la Puntual','el Puntual'],['la Segunda Opción','el Segunda Opción'],['la Generosa','el Generoso'],['la de Buen Comer','el de Buen Comer'],['la Callada','el Callado'],['la Casi Grande','el Casi Grande'],['la Que Contaba Nubes','el Que Contaba Nubes'],['la Tuerta','el Tuerto'],['la Bienpeinada','el Bienpeinado']];
function nuevoLider(p, dado) {
  const q = dado ? { n: dado[0], g: dado[1] } : persona(p.L), e = dado ? null : elige(EPITETOS);
  p.lider = { n: q.n, g: q.g, ep: dado ? (dado[2] || '') : e[q.g === 'a' ? 0 : 1], desde: S.t, vida: 18 + azi(45), hechos: 0 }; (p.lideres ||= []).push(p.lider); if (p.lideres.length > 60) p.lideres.shift();
}
const cargo = (l, p) => { const t = fem(l.g, p.tit[0], p.tit[1]); return l.ep.includes(t) ? 'al frente' : t; };
const nomLider = l => l.n + (l.ep ? (/^(el|la) /.test(l.ep) ? ' ' : ', ') + l.ep : '');
let COLP = [[.02,.72,.56],[.56,.62,.5],[.13,.8,.52],[.8,.5,.58],[.38,.5,.44],[.92,.68,.66],[.48,.6,.46],[.07,.75,.6],[.68,.55,.62],[.25,.6,.5],[0,.0,.85],[.6,.25,.32],[.96,.75,.42],[.52,.7,.7]];
function nuevoPueblo(o) {
  const L = o.L || creaLengua(); if (o.gente) { L.gente = o.gente; L.mas = o.mas; } const usados = new Set(vivos().map(p => p.col)); let col = COLP.findIndex((_, i) => !usados.has(i)); if (col < 0) col = azi(COLP.length);
  let n = o.n; if (!n) { let k = 0; do n = une(persona(L).n.toLowerCase(), silaba(L, true)); while (S.pueblos.some(p => p.n === n) && k++ < 9); }
  const p = { id: S.ids++, n, pais: o.pais || '', esp: o.esp, L, col, rgb: o.rgb || null, saber: o.saber || 0, nace: S.t, fin: 0, padre: o.padre || 0,
    belico: o.belico ?? az(), curioso: az(), viajero: az(), devoto: az(), fe: o.fe ?? 20, miedo: o.miedo ?? 0, dios: o.dios || null, dogma: [], rel: {}, ed: 0, estilo: azi(4), capital: 0, fijo: !!o.n, cans: 0, tit: o.tit || ['reina', 'rey'], marca: o.marca || '' };
  S.pueblos.push(p); G.mPue.set(p.id, p); nuevoLider(p, o.lider); return p;
}
function nuevaCiudad(p, c, o = {}) {
  const q = o.n ? { n: o.n, sig: o.sig || '' } : nombraLugar(p.L, c);
  const x = { id: S.ids++, c, p: p.id, n: q.n, sig: q.sig, pob: o.pob || 5, K: 20, fund: S.t, templo: 0, plaga: 0, seca: 0, muro: 0, mar: null, giro: az() };
  let mr = false; vecinos(c, j => { if (esMar(j)) mr = true; }); x.costa = mr; x.or = p.id;
  S.ciudades.push(x); G.mCiu.set(x.id, x); if (!p.capital) p.capital = x.id; S.veg[c] *= .3; G.terrSucio = true; emite('ciudad', { c }); return x;
}
function despierta(e, m, porDios) {
  e.sap = true; const c = m.c; let sitio = c, b = -1;
  for (const [i] of enRadio(c, 5)) if (!esMar(i) && S.dueno[i] < 0) { const f = fertil(i); if (f > b) { b = f; sitio = i; } } if (esMar(sitio)) return null;
  const p = nuevoPueblo({ esp: e.id, fe: porDios ? 45 : 12 }); const x = nuevaCiudad(p, sitio, { pob: 7 });
  if (porDios) { funda(p, 'chispa'); anota('chispa', `Un dedo de luz toca a ${elA(e).replace(/^el /, 'un ')}. Mira sus manos, mira el cielo y hace la primera pregunta. Nacen los ${p.n}.`, sitio, 3, p.id); }
  else anota('chispa', `${Mayus(elA(e).replace(/^el /, 'un '))} se queda mirando el fuego más de la cuenta. Nadie le ha ayudado. Nacen los ${p.n}, que fundan ${x.n}.`, sitio, 3, p.id);
  S.manadas = S.manadas.filter(o => o !== m); emite('luz', { c: sitio }); return p;
}
function fertil(i) { if (esMar(i)) return 0; const h = S.h[i] - S.mar; let c = false; vecinos(i, j => { if (esMar(j)) c = true; }); return lim((.12 + S.hum[i] * .75 + S.lluvia[i] * .6 + (G.rio[i] ? .35 : 0) + (c ? .2 : 0)) * suave(-12, 9, S.T[i]) * (1 - suave(30, 46, S.T[i]) * .8) * (1 - suave(.25, .65, h)) - S.lava[i] - S.fuego[i] * .5, 0, 1.3); }

function territorios() {
  const N = G.N, M = new Monton(), co = G._co ||= new Float32Array(N); co.fill(99); S.dueno.fill(-1); const L = [];
  for (const x of S.ciudades) { co[x.c] = 0; M.mete(0, x.c); S.dueno[x.c] = x.id; x.K = 0; x.vec = null; }
  while (M.n) {
    const i = M.saca(), k = M.ultima; if (k > co[i]) continue; const x = G.mCiu.get(S.dueno[i]); L.push(i);
    const lm = 1.5 + Math.log2(1 + x.pob) * .62;
    vecinos(i, j => { if (esMar(j)) return; const q = k + 1 + Math.abs(S.h[i] - S.h[j]) * 9 + (S.T[j] < -8 ? 1 : 0); if (q < co[j] && q <= lm) { co[j] = q; S.dueno[j] = x.id; M.mete(q, j); } });
  }
  for (let i = 0; i < N; i++) if (S.cult[i]) S.cult[i] = Math.max(0, S.cult[i] - .25);
  G.roces = new Map();
  for (const i of L) {
    const x = G.mCiu.get(S.dueno[i]), p = pueb(x.p), f = fertil(i), e = p.ed; x.K += f * [3.4,4.6,6,7.5,11,15,19][e];
    if (e > 0 && f > .33 && co[i] > .5 && co[i] < 1.4 + e * .45 && co[i] < 3.6) S.cult[i] = Math.min(1, S.cult[i] + .5);
    vecinos(i, j => { const d = S.dueno[j]; if (d >= 0 && d !== x.id) { const y = G.mCiu.get(d); if (y.p !== x.p) { const k = x.p + '|' + y.p; G.roces.set(k, (G.roces.get(k) || 0) + 1); } } });
  }
  G.capaSucia = true; G.terrSucio = false;
}
function camino(a, b, nav, tope = 60) {
  const M = new Monton(), co = new Map([[a, 0]]), de = new Map(); M.mete(0, a); let n = 0;
  while (M.n && n++ < 5000) { const i = M.saca(); if (i === b) { const r = [b]; let q = b; while (q !== a) { q = de.get(q); r.push(q); } return r.reverse(); }
    const k = co.get(i); if (k > tope) continue;
    vecinos(i, j => { const mr = esMar(j); if (mr && !nav) return; const q = k + (mr ? (S.T[j] < -11 ? 3 : .75) : 1 + Math.abs(S.h[i] - S.h[j]) * 12) + (mr !== esMar(i) ? 1.2 : 0); if (!co.has(j) || q < co.get(j) - 1e-6) { co.set(j, q); de.set(j, i); M.mete(q + dist(j, b) * .7, j); } }); }
  return null;
}
function buscaSitio(x, p) {
  const nav = p.ed >= 3 || (p.ed >= 1 && p.viajero > .6), R = nav && x.costa ? 12 + p.ed * 6 : 8.5; let m = -1, b = .34;
  const cand = R > 9 ? Array.from({ length: 220 }, () => { const a = az() * 6.283, d = 4 + az() * R, [e, n] = tangentes(...dirCelda(x.c)), P = dirCelda(x.c), s = d / (G.f * .87); return celdaEn(P[0]+(e[0]*Math.cos(a)+n[0]*Math.sin(a))*s, P[1]+(e[1]*Math.cos(a)+n[1]*Math.sin(a))*s, P[2]+(e[2]*Math.cos(a)+n[2]*Math.sin(a))*s, x.c); }) : enRadio(x.c, R).map(a => a[0]);
  for (const i of cand) { if (esMar(i) || S.dueno[i] >= 0 && G.mCiu.get(S.dueno[i])?.p !== p.id || dist(i, x.c) < 4) continue; let s = 0; vecinos(i, j => s += fertil(j)); s = s / 6 * .7 + fertil(i) * .5 - dist(i, x.c) * .012 + az() * .1; if (s > b) { let ok = true; for (const y of S.ciudades) if (dist(y.c, i) < 4.2) { ok = false; break; } if (ok) for (const u of S.unidades) if (u.tipo === 'colonos' && dist(u.b, i) < 4.2) { ok = false; break; } if (ok) { b = s; m = i; } } }
  return m;
}

const CAUSAS = ['de la Cabra Robada','de los Tres Inviernos','del Puente','de la Carta Mal Traducida','de las Dos Bodas','del Pozo','de la Sal','de los Mapas','de la Barba','del Saludo','de las Campanas','del Río Movido','de la Silla Vacía','de los Hermanos','de la Última Cosecha','del Malentendido','de la Estatua','del Queso','de las Banderas Parecidas','del Eclipse'];
function nombraGuerra() { const us = new Set(S.guerras.map(g => g.n)), prop = (MUNDOS[S.mundo].guerras || []).find(n => !us.has(n)); if (prop) return prop; const lib = CAUSAS.filter(c => !us.has('la Guerra ' + c)); if (lib.length) return 'la Guerra ' + elige(lib); const c = elige(CAUSAS); let k = 2; while (us.has(`la ${ORD[k]} Guerra ${c}`)) k++; return `la ${ORD[k] || 'Enésima'} Guerra ${c}`; }
const ORD = ['', '', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima'];
const cercana = (c, r) => { let m = null, b = r; for (const x of S.ciudades) { const d = dist(x.c, c); if (d <= b) { b = d; m = x; } } return m; };
const enGuerra = (a, b) => S.guerras.find(g => !g.fin && (g.a === a && g.b === b || g.a === b && g.b === a));
function relacion(p, q, d) { p.rel[q.id] = lim((p.rel[q.id] || 0) + d, -100, 100); q.rel[p.id] = p.rel[q.id]; return p.rel[q.id]; }
function declara(p, q, causa) {
  if (enGuerra(p.id, q.id)) return; const n = causa || nombraGuerra();
  const g = { id: S.ids++, a: p.id, b: q.id, n, ini: S.t, fin: 0, muertos: 0, tomas: 0 }; S.guerras.push(g); relacion(p, q, -60);
  anota('guerra', `${Mayus(elPueblo(p))} ${v(p, 'declara', 'declaran')} la guerra ${alPueblo(q)}. La llamarán ${n}.`, ciud(p.capital)?.c, 3, p.id); return g;
}
function paz(g, motivo) {
  g.fin = S.t; const p = pueb(g.a), q = pueb(g.b); p.rel[q.id] = q.rel[p.id] = -12; S.unidades = S.unidades.filter(u => !(u.tipo === 'ejercito' && (u.p === p.id && ciud(u.obj)?.p === q.id || u.p === q.id && ciud(u.obj)?.p === p.id)));
  if (p.fin || q.fin) return; anota('paz', `Termina ${g.n} entre ${elPueblo(p)} y ${elPueblo(q)}, tras ${S.t - g.ini} años y ${g.muertos * 120 < 1 ? 'ni un solo muerto' : num(g.muertos * 120) + ' muertos'}. ${motivo || elige(['Nadie recuerda bien por qué empezó.','Firman la paz con la mano izquierda, por si acaso.','Las madres de ambos lados plantan el mismo árbol.','Los dos bandos se declaran vencedores.','El tratado se pierde al día siguiente, pero todos lo cumplen.'])}`, ciud(p.capital)?.c, 2, p.id);
}
const fuerza = (x, p) => Math.pow(x.pob, .8) * (1 + p.ed * .55) * (.7 + p.belico * .6);
function batalla(u) {
  const x = ciud(u.obj), p = pueb(u.p); if (!x || !p || p.fin || x.p === u.p) return; const q = pueb(x.p), g = enGuerra(p.id, q.id); if (!g) return;
  const A = u.n * (1 + p.ed * .55) * (.7 + p.belico * .6) * azr(.6, 1.5), D = fuerza(x, q) * (.55 + x.muro * .25) * azr(.5, 1.3), mu = Math.min(u.n, x.pob) * azr(.2, .5); g.muertos += mu; if (g.tomas > 3 && prob(.2)) { paz(g); return; } S.record.muertes += mu; x.pob = Math.max(2, x.pob - mu * .5); emite('batalla', { c: x.c });
  if (A > D) {
    g.tomas++; const cap = q.capital === x.id, solo = ciudadesDe(q).length === 1;
    if (x.pob < 6 && prob(.4)) { destruye(x, null); anota('guerra', `${Mayus(elPueblo(p))} ${v(p, 'arrasa', 'arrasan')} ${x.n}. Donde estaba la plaza ahora crece hierba.`, x.c, 2, p.id); }
    else { x.p = p.id; x.pob += u.n * .3; anota('guerra', `${nomLider(p.lider)} toma ${x.n}${cap ? `, capital ${delPueblo(q)}` : ''}. ${di(['Cambian las banderas, no las goteras.','El panadero sigue abriendo a la misma hora.','Los niños aprenden dos idiomas y a callar en ambos.','Hay silencio en el mercado.','Alguien esconde la bandera vieja debajo del colchón.','Los mapas se corrigen a lápiz.','El primer decreto prohíbe las canciones antiguas. Se cantan más que nunca.'])}`, x.c, cap ? 3 : 2, p.id); p.lider.hechos++; if (p.lider.hechos === 2 && !p.fijo) p.lider.ep = fem(p.lider.g, 'la Conquistadora', 'el Conquistador'); }
    G.terrSucio = true; if (cap) q.capital = ciudadesDe(q).sort((a, b) => b.pob - a.pob)[0]?.id || 0; if (solo) extingue(q, p); else if (prob(.3)) paz(g);
  } else { if (prob(.4)) anota('guerra', `${x.n} resiste el asedio ${delPueblo(p)}. ${di(['Una anciana tiró la olla que decidió la batalla.','Aún cantan aquella noche.','El muro se reconstruye torcido, con orgullo.'])}`, x.c, 1, q.id); if (p.lider.vida > 3 && prob(.18)) { anota('guerra', `${nomLider(p.lider)} cae ante las puertas de ${x.n}.`, x.c, 2, p.id); p.lider.fin = S.t; nuevoLider(p); } }
}
function destruye(x, msg) { S.ciudades = S.ciudades.filter(c => c !== x); G.mCiu.delete(x.id); S.plegarias = S.plegarias.filter(q => q.ciudad !== x.id); S.caminos = (S.caminos || []).filter(k => k.a !== x.id && k.b !== x.id); G.caminosSucios = G.terrSucio = true; (S.ruinas ||= []).push({ c: x.c, n: x.n, t: S.t }); if (S.ruinas.length > 60) S.ruinas.shift(); const p = pueb(x.p); if (p.capital === x.id) p.capital = ciudadesDe(p).sort((a, b) => b.pob - a.pob)[0]?.id || 0; emite('ruina', { c: x.c }); if (msg) anota('ruina', msg, x.c, 2, p.id); if (!ciudadesDe(p).length && msg !== null) extingue(p); }
function extingue(p, por) {
  if (p.fin) return; p.fin = S.t; S.unidades = S.unidades.filter(u => u.p !== p.id); for (const g of S.guerras) if (!g.fin && (g.a === p.id || g.b === p.id)) g.fin = S.t;
  const id = elige(['madre','agua','estrella','mañana','pan']), w = palabra(p.L, id);
  anota('fin', `Desaparecen ${plural(p) ? elPueblo(p) : 'para siempre ' + elPueblo(p)}, ${S.t - p.nace} años después de nacer${por ? `, absorbidos por ${elPueblo(por)}` : ''}. ${p.L.gente ? di(['Quedan sus canciones, mal cantadas por otros.','Queda una receta sin firmar.','Quedan las piedras y un par de apellidos.']) : `Queda una palabra suya que aún se usa: «${w}», ${id}.`}`, null, 3, p.id);
}
function cisma(p) {
  const cs = ciudadesDe(p), cap = ciud(p.capital); if (!cap || cs.length < 5) return; const lejos = cs.filter(c => c !== cap).sort((a, b) => dist(b.c, cap.c) - dist(a.c, cap.c))[0]; if (dist(lejos.c, cap.c) < 8) return;
  const L = deriva(p.L), fan = !!p.L.gente; if (fan) { L.gente = p.L.gente; L.mas = p.L.mas; } const q = nuevoPueblo({ n: fan ? 'libres de ' + lejos.n : '', pais: fan ? elige(['la República de ','la Liga de ','el Ducado de ']) + lejos.n : '', esp: p.esp, L, padre: p.id, saber: p.saber * .97, fe: lim(p.fe + azr(-25, 25), 0, 100), miedo: p.miedo, dios: p.dios ? { ...p.dios } : null, belico: lim(p.belico + gauss() * .3, 0, 1) }); q.estilo = p.estilo; q.ed = p.ed; q.dogma = [...p.dogma];
  for (const c of cs) if (c !== cap && dist(c.c, lejos.c) < dist(c.c, cap.c) * .75) c.p = q.id; q.capital = lejos.id; G.terrSucio = true; const g = prob(.45);
  if (q.dios && !fan) q.dios.n = Mayus(palabra(L, 'dios'));
  anota('cisma', `${lejos.n} se separa ${delPueblo(p)}. ${di(['La discusión empezó por un impuesto y acabó por un acento.','Llevaban años diciendo «allí» en vez de «aquí».','La carta de independencia tiene once faltas de ortografía; ahora son las normas.'])} ${fan ? `Nace ${q.pais}.` : (w => `Nacen los ${q.n}, ${w ? `que ya dicen «${palabra(L, w)}» donde antes se decía «${palabra(p.L, w)}»` : 'que de momento hablan igual, pero más alto'}.`)(['pan', 'agua', 'casa', 'paz', 'sol', 'madre', 'mar'].find(w => palabra(L, w) !== palabra(p.L, w)))}`, lejos.c, 3, q.id); 
  if (g) declara(p, q); else relacion(p, q, -20);
}

// ───────── Religión ─────────
const TITULOS = { lluvia: 'Quien Llora desde Arriba', rayo: 'Quien Señala con Fuego', meteorito: 'Quien Arroja Montañas', milagro: 'Quien Pinta la Noche', volcan: 'Quien Despierta la Tierra', bosque: 'Quien Planta sin Manos', elevar: 'Quien Dobla el Suelo', hundir: 'Quien Abre el Mar', peste: 'Quien Cuenta los Muertos', chispa: 'Quien Encendió la Primera Pregunta', criatura: 'Quien Amasa Bestias', frio: 'Quien Sopla el Invierno', calor: 'Quien Aviva el Sol', especial: 'Quien Cambia las Reglas' };
const FALSOS = ['una piedra con forma de pato','un árbol que cruje','la segunda nube empezando por la izquierda','un pozo que contesta','el invierno, por educación','una abuela muy convincente','su propia sombra a mediodía','un pez que nadie ha visto dos veces','la palabra «quizá»','un agujero bastante hondo'];
const BUENOS = new Set(['lluvia','bosque','milagro','chispa','criatura','calor']);
function funda(p, tipo) { const antes = p.idolo; p.dios = { n: p.L.gente ? 'la Voz' : Mayus(palabra(p.L, 'dios')), tit: TITULOS[tipo] || TITULOS.especial, desde: S.t, por: tipo }; p.idolo = ''; return antes; }
function reacciona(c, radio, tipo, daño = false) {
  let algun = null; const vis = new Set(), nuevos = []; S.record[daño ? 'desastres' : 'milagros']++;
  for (const x of S.ciudades) { const d = dist(x.c, c); if (d > radio + 7) continue; algun ||= x; const p = pueb(x.p), cerca = d <= radio + 1.5; if (vis.has(p.id)) continue; vis.add(p.id);
    if (!p.dios && tipo !== 'chispa') { const a = funda(p, tipo); nuevos.push([x, p, a]); }
    if (daño && cerca) { p.miedo = lim(p.miedo + 16, 0, 100); p.fe = lim(p.fe + (p.devoto > .5 ? 5 : -9), 0, 100); } else p.fe = lim(p.fe + (daño ? 2 : 9), 0, 100);
    p.dogma.push({ t: S.t, tipo, x: x.n, d: daño && cerca }); if (p.dogma.length > 40) p.dogma.splice(1, 1); }
  if (nuevos.length) { const [x, p, a] = nuevos[0], l = nuevos.map(q => q[0].n), y = l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l.at(-1) : l[0]; anota('fe', `En ${y} lo han visto todo. ${l.length > 1 ? `Cada uno te pone un nombre distinto; en ${x.n} eres` : `${a ? `Dejan de adorar ${a} y` : 'Ahora'} rezan a`} ${p.dios.n}, «${p.dios.tit}».${l.length > 1 ? '' : ' Eres tú.'}`, x.c, S.record.conv ? 1 : 3, p.id); S.record.conv = 1; }
  S.actos.push({ t: S.t, tipo, c, x: algun?.n || '' }); if (S.actos.length > 200) S.actos.shift(); return algun;
}
const RUEGOS = { lluvia: ['lluvia para los campos', 'Lluvia'], cura: ['que se vaya la peste', 'Milagro'], ira: ['un castigo para sus enemigos', 'Rayo'], senal: ['una señal, la que sea', 'Milagro'], bosque: ['árboles', 'Bosque'], caza: ['algo que cazar', 'Criatura'] };
function ruega(x, tipo) { if (S.plegarias.length > 5 || S.plegarias.some(q => q.ciudad === x.id)) return; let obj = 0; if (tipo === 'ira') { const g = S.guerras.find(g => !g.fin && (g.a === x.p || g.b === x.p)); if (!g) return; const en = g.a === x.p ? g.b : g.a; obj = S.ciudades.filter(c => c.p === en).sort((a, b) => dist(a.c, x.c) - dist(b.c, x.c))[0]?.id; if (!obj) return; } S.plegarias.push({ id: S.ids++, ciudad: x.id, tipo, seg: 60, obj }); emite('ruego', { c: x.c }); }
function cumple(tipo, c, radio) {
  const m = { lluvia: ['lluvia'], milagro: ['cura', 'senal'], rayo: ['ira', 'senal'], meteorito: ['ira'], volcan: ['ira'], peste: ['ira'], bosque: ['bosque'], criatura: ['caza'] }[tipo] || [];
  for (const q of [...S.plegarias]) { const x = ciud(q.ciudad); if (!x || !m.includes(q.tipo)) continue; const o = q.tipo === 'ira' ? ciud(q.obj) : x; if (!o || dist(o.c, c) > radio + 2) continue; const p = pueb(x.p); S.plegarias.splice(S.plegarias.indexOf(q), 1); p.fe = lim(p.fe + 22, 0, 100); S.fe = Math.min(120, S.fe + 14); S.record.ruegos = (S.record.ruegos || 0) + 1;
    anota('fe', `${x.n} pidió ${RUEGOS[q.tipo][0]} y ${p.dios?.n || 'el cielo'} contestó. ${di(['Nadie duerme esa noche.','Lo cuentan ya tres versiones distintas.','Quien no creía mira al suelo.','Ponen tu nombre a un puente, a dos niños y a un perro.'])}`, x.c, 2, p.id); emite('cumplida', { c: x.c }); }
}
function pasoSegundos(dt) { // tiempo real: fe y plegarias
  let f = 0, n = 0; for (const p of vivos()) { f += p.fe; n++; } S.fe = Math.min(120, S.fe + dt * (.7 + (n ? f / n * .016 : 0) + Math.min(n, 8) * .05));
  for (const q of [...S.plegarias]) { q.seg -= dt; if (q.seg <= 0) { S.plegarias.splice(S.plegarias.indexOf(q), 1); const x = ciud(q.ciudad); if (x) { const p = pueb(x.p); p.fe = lim(p.fe - 7, 0, 100); if (prob(.4)) anota('fe', `${x.n} pidió ${RUEGOS[q.tipo][0]}. ${di(['No hubo respuesta. Hubo, eso sí, un pájaro.','El cielo estaba ocupado.','Deciden arreglárselas solos.','Un filósofo aprovecha para hacerse famoso.'])}`, x.c, 1, p.id); } } }
}

// ───────── Un año de historia ─────────
const MARAVILLAS = [['el Faro','torre'],['la Biblioteca','cupula'],['la Gran Escalera','piramide'],['el Coloso','coloso'],['el Jardín Colgado','jardin'],['la Puerta','arco'],['el Observatorio','cupula'],['la Pirámide','piramide'],['la Aguja','torre'],['el Arco','arco']];
const INVENTOS = ['', 'aprenden a fundir metal. Lo primero que hacen es una espada; lo segundo, una olla','dominan el hierro. Los arados y las discusiones se vuelven más profundos','construyen barcos capaces de perder de vista la costa','encierran el vapor en una caja y la caja echa a andar. El cielo empieza a ponerse gris','encienden la noche. Desde arriba se ve como si el suelo tuviera estrellas','lanzan algo hacia arriba y no vuelve a caer'];
function pasoPueblos() {
  const viv = vivos(), t = S.t, sueno = S.sueno > t;
  if (G.terrSucio || t % 5 === 0) territorios();
  let humo = 0; for (const x of S.ciudades) if (x.fija) x.K = Math.max(x.K, 32);
  for (const x of S.ciudades) {
    const p = pueb(x.p), e = p.ed; if (x.plaga > 0) { x.plaga -= .06; x.pob *= 1 - .05 * x.plaga; if (x.plaga <= 0) x.plaga = 0; if (prob(.05 * x.plaga)) for (const k of S.caminos || []) if (k.a === x.id || k.b === x.id) { const y = ciud(k.a === x.id ? k.b : k.a); if (y && !y.plaga && !(y.inm > t)) { y.plaga = .8; y.inm = t + 120; } } }
    x.pob += x.pob * (.028 + e * .003) * (1 - x.pob / Math.max(2, x.K)); if (S.fuego[x.c]) x.pob *= .93; if (S.lava[x.c] > .15) x.pob *= .6;
    if (e >= 4) humo += x.pob * (e === 6 ? .25 : 1);
    if (esMar(x.c)) { destruye(x, `El mar se queda con ${x.n}. En los días claros se ven los tejados bajo el agua.`); continue; }
    if (x.pob < 1.2) { destruye(x, `${x.n} queda vacía. ${di(['La última persona cerró la puerta con llave.','Se quedaron los gatos.','El viento aprende a usar las ventanas.'])}`); continue; }
    if (prob(.009) && !x.vol) { const seca = S.hum[x.c] + S.lluvia[x.c] < .42; const g = S.guerras.some(g => !g.fin && (g.a === p.id || g.b === p.id)); if (p.dios || prob(.3)) ruega(x, x.plaga ? 'cura' : g && prob(.6) ? 'ira' : seca ? 'lluvia' : S.veg[x.c] < .2 && prob(.4) ? 'bosque' : prob(.25) ? 'caza' : 'senal'); }
    if (x.pob > 8 && prob(.012 + p.viajero * .012) && x.pob > x.K * .55 && S.ciudades.length < 120) { const s = buscaSitio(x, p); if (s >= 0) { const c = camino(x.c, s, p.ed >= 1, 50); if (c) { S.unidades.push({ id: S.ids++, tipo: 'colonos', p: p.id, cam: c, i: 0, b: s, de: x.id, n: x.pob * .22 }); x.pob *= .78; } } }
    if (x.templo < 5 && p.fe > 30 + x.templo * 13 && p.dios && x.pob > 10 + x.templo * 14 && prob(.03)) { x.templo++; emite('ciudad', { c: x.c }); if (x.templo === 3) anota('fe', `${x.n} levanta un templo a ${p.dios.n}. ${di(['El arquitecto pide que no lo mires muy de cerca.','Tiene una ventana en el techo, por si quieres asomarte.','Cabe todo el mundo menos el que lo pagó.'])}`, x.c, 1, p.id); }
    if (!x.mar && x.pob > 60 && ciudadesDe(p).filter(c => c.mar).length < 1 + p.ed / 3 && prob(.004)) { const us = new Set(S.ciudades.map(c => c.mar?.n)), m = elige(MARAVILLAS), n = m[0] + ' de ' + x.n; if (!us.has(n)) { x.mar = { n, f: m[1], t }; emite('ciudad', { c: x.c }); anota('maravilla', `Terminan ${n}. ${di(['Tardaron tres generaciones y un presupuesto y medio.','Se ve desde el mar. Tú la ves desde más lejos.','Quien hizo los planos no llegó al final; quien llegó al final no entendió los planos.','El primer visitante pregunta dónde está el baño.','Sobró una piedra. Nadie quiere hablar de la piedra.','Dicen que es para ti. La placa dice que es para el alcalde.'])}`, x.c, 2, p.id); } }
    if (!x.plaga && !(x.inm > t) && x.pob > 40 && e < 5 && prob(.0007)) { x.plaga = 1; x.inm = t + 150; anota('peste', `Llega la peste a ${x.n}. ${di(['Venía en un barco de telas.','Culpan a los gatos, luego a las ratas, luego a los gatos.','Las campanas se cansan.','Los médicos recetan cebolla. Sube el precio de la cebolla.','Las puertas se cierran por dentro.','Quien puede se va; quien no puede, cuida.'])}`, x.c, 2, p.id); }
    x.muro = e >= 1 && x.pob > 18 ? Math.min(2, x.muro + .02) : x.muro;
  }
  S.co2 = lim(S.co2 + humo * 2.6e-6 - S.co2 * .0035, 0, 9);
  for (const p of viv) {
    if (p.fin) continue; const cs = ciudadesDe(p); if (!cs.length) { extingue(p); continue; } if (!ciud(p.capital) || ciud(p.capital).p !== p.id) p.capital = cs.sort((a, b) => b.pob - a.pob)[0].id;
    let pob = 0; for (const c of cs) pob += c.pob; p.pob = pob; let dif = 0;
    p.fe = lim(p.fe + (p.dios ? (p.devoto - .62) * .1 : 0) - (p.ed >= 4 ? .04 : 0), 0, 100); p.miedo *= .994;
    if (!p.dios && !p.idolo && !MUNDOS[S.mundo].serio && prob(.012)) { p.idolo = elige(FALSOS); anota('fe', `${Mayus(elPueblo(p))} ${v(p, 'empieza', 'empiezan')} a adorar ${p.idolo}. No andan muy cerca.`, ciud(p.capital).c, 1, p.id); }
    for (const q of viv) if (q !== p && !q.fin) {
      const k = G.roces?.get(p.id + '|' + q.id) || 0; if (k || (p.ed > 2 && q.ed > 2)) { dif = Math.max(dif, q.saber - p.saber); if (p.id < q.id) { const r = relacion(p, q, (k ? -.10 * (p.belico + q.belico) - .02 * Math.min(k, 12) * .3 : .1) + (p.dios && q.dios && p.dios.tit === q.dios.tit ? .16 : -.02) + (p.curioso + q.curioso) * .05 + gauss() * 1.4);
        const g = enGuerra(p.id, q.id); if (!g && !sueno && r < -46 && k && prob(.03)) { const [a, b] = p.belico * p.pob > q.belico * q.pob ? [p, q] : [q, p]; declara(a, b); }
        else if (g) { const d = t - g.ini; if (prob(.005 + d * .0012)) paz(g); else if (p.ed >= 5 && q.ed >= 5 && !MUNDOS[S.mundo].serio && prob(.004)) bombas(g, p, q); }
        else if (r > 62 && !p['al' + q.id] && prob(.02)) { p['al' + q.id] = q['al' + p.id] = 1; anota('paz', `${Mayus(elPueblo(p))} y ${elPueblo(q)} se hacen aliados. ${di(['Intercambian recetas, semillas y un par de insultos cariñosos.','Los traductores brindan los primeros.','El puente nuevo tiene dos nombres.'])}`, ciud(p.capital).c, 2, p.id); } } }
    }
    p.saber += .026 + .0125 * Math.log(1 + pob) * (.6 + p.curioso * .8) + Math.min(dif, 80) * .0018;
    const e = edad(p); if (e > p.ed) { p.ed = e; const pri = !S.record['e' + e]; S.record['e' + e] = 1; if (pri || e > 3) anota('saber', `${Mayus(elPueblo(p))} ${INVENTOS[e].replace(/^(\w+)/, w => plural(p) ? w : w.replace(/en$/, 'e').replace(/an$/, 'a'))}.${pri ? ` Empieza la Edad ${EDADES[e][1]}.` : ''}`, ciud(p.capital).c, pri ? 3 : 1, p.id); for (const c of cs) emite('ciudad', { c: c.c }); G.casasSucias = true; }
    if (p.ed === 6) espacio(p);
    const l = p.lider; if (t - l.desde > l.vida) { l.fin = t; nuevoLider(p); const lar = l.vida > 48; if (lar || prob(.12)) anota('rey', `Muere ${nomLider(l)}, ${cargo(l, p)} ${delPueblo(p)} durante ${l.vida} años. Le sucede ${nomLider(p.lider)}. ${di(['El funeral dura más que algunas guerras.','Pidió que no le hicieran estatua. Le hicieron cuatro.','Sus últimas palabras fueron «¿ya?».','Deja un reino, dos deudas y una silla muy incómoda.','Hubo sopa para todo el mundo.','El perro sigue esperando en la puerta.','Lloran incluso quienes habían preparado un discurso.','La primera orden del reinado nuevo es abrir las ventanas.','Dejó escrito dónde estaba el tesoro, con muy mala letra.','Tres personas dicen ser su mejor amigo.','El retrato oficial no se le parece, y así se le recordará.','Paran los molinos un día entero.','Su caballo no deja que lo monte nadie más.','Nadie se pone de acuerdo sobre si fue un buen reinado, y eso ya es decir mucho.'])}`, ciud(p.capital).c, 1, p.id); }
    for (const g of S.guerras) if (!g.fin && (g.a === p.id || g.b === p.id) && prob(.13)) { const en = g.a === p.id ? g.b : g.a; let A = null, B = null, m = 45; for (const a of cs) if (a.pob > 5) for (const b of S.ciudades) if (b.p === en) { const d = dist(a.c, b.c) - a.pob * .02; if (d < m) { m = d; A = a; B = b; } } if (A && S.unidades.length < 60) { const c = camino(A.c, B.c, p.ed >= 2, 55); if (c) { const n = A.pob * .3; A.pob -= n * .5; S.unidades.push({ id: S.ids++, tipo: 'ejercito', p: p.id, cam: c, i: 0, obj: B.id, b: B.c, n }); } } }
    if (cs.length >= 5 && prob(.0018 + (cs.length > 12 ? .004 : 0)) && viv.length < 13) cisma(p);
    if (p.ed > 0 && cs.length > 1 && prob(.05)) { const a = elige(cs), b = cs.filter(c => c !== a).sort((x, y) => dist(x.c, a.c) - dist(y.c, a.c))[0]; S.caminos ||= []; const k = S.caminos.find(k => k.a === a.id && k.b === b.id || k.a === b.id && k.b === a.id); if (!k) { const c = camino(a.c, b.c, false, 26); if (c) { S.caminos.push({ a: a.id, b: b.id, cam: c }); G.caminosSucios = true; } } else if (S.unidades.length < 50) S.unidades.push({ id: S.ids++, tipo: 'caravana', p: p.id, cam: k.a === a.id ? k.cam : [...k.cam].reverse(), i: 0, b: b.c, n: 1 }); }
    if (p.ed >= 3 && prob(.06) && S.unidades.length < 50) { const a = elige(cs.filter(c => c.costa).concat(null)); const b = a && elige(S.ciudades.filter(c => c.costa && c !== a && dist(c.c, a.c) < 45 && !enGuerra(p.id, c.p)).concat(null)); if (b) { const c = camino(a.c, b.c, true, 50); if (c && c.filter(esMar).length > c.length * .6) S.unidades.push({ id: S.ids++, tipo: 'barco', p: p.id, cam: c, i: 0, b: b.c, n: 1 }); } }
  }
  for (const u of [...S.unidades]) {
    u.i += (u.tipo === 'ejercito' ? .9 : 1.1) * (1 + (pueb(u.p)?.ed || 0) * .12);
    if (u.i >= u.cam.length - 1) { S.unidades.splice(S.unidades.indexOf(u), 1); const p = pueb(u.p); if (!p || p.fin && u.tipo !== 'colonos') continue;
      if (u.tipo === 'colonos' && !esMar(u.b) && !S.ciudades.some(c => dist(c.c, u.b) < 3)) { const x = nuevaCiudad(p, u.b, { pob: Math.max(3, u.n) }), lej = dist(u.b, ciud(u.de)?.c ?? u.b) > 12; const n = ciudadesDe(p).length; const pri = lej && !p.ultramar; if (lej) p.ultramar = 1; if (n <= 2 || pri || prob(.12)) anota('ciudad', `${Mayus(elPueblo(p))} ${v(p, 'funda', 'fundan')} ${x.n}${x.sig.startsWith('«') ? ` (${x.sig})` : ''}${pri ? ', muy lejos de casa. Nadie les cree cuando lo cuentan' : ''}.`, x.c, pri ? 2 : 1, p.id); }
      else if (u.tipo === 'ejercito') batalla(u); else if (u.tipo === 'barco') { const x = S.ciudades.find(c => c.c === u.b); if (x && x.p !== u.p) relacion(p, pueb(x.p), 4); } }
  }
}
function bombas(g, p, q) {
  const o = [p, q].map(a => ciudadesDe(a).sort((x, y) => y.pob - x.pob)[0]).filter(Boolean); g.fin = S.t; p.rel[q.id] = q.rel[p.id] = 5;
  for (const x of o) { emite('bomba', { c: x.c }); S.record.muertes += x.pob * .8; g.muertos += x.pob * .8; x.pob *= .2; for (const [i, d] of enRadio(x.c, 2.5)) { S.ceniza[i] = 1; S.veg[i] = 0; } } S.clima -= 3.5; S.invierno = S.t + 60; G.climaSucio = true;
  anota('guerra', `${Mayus(g.n)} termina en una tarde. ${o.map(x => x.n).join(' y ')} brillan más que el sol durante un segundo. Empieza el Invierno Largo.`, o[0]?.c, 3, p.id);
}
const HITOS = [[8,'pone en órbita una bola de metal que dice «bip». Es lo más cerca que han estado de ti','cohete'],[24,'manda a {P} más arriba que nadie. Mira hacia abajo, luego hacia arriba, y saluda por si acaso','cohete'],[48,'camina sobre la luna. Deja una huella y una bandera, y se trae una piedra','luna'],[85,'enciende las primeras ventanas en la luna','luna'],[140,'termina el Arca. Mil personas se despiden sin saber de quién. Suben despacio, sin mirar atrás, a buscar otro cielo. Quizá otro dios','arca']];
function espacio(p) { p.esp0 ||= S.t; const k = p.hito || 0; if (k < 5 && S.t - p.esp0 > HITOS[k][0] && prob(.12)) { p.hito = k + 1; if ((S.record.hito || 0) > k) return; S.record.hito = k + 1; const c = ciud(p.capital), q = persona(p.L); if (k >= 3) S.luna = (S.luna || 0) + 1; emite(HITOS[k][2] === 'arca' ? 'arca' : 'cohete', { c: c.c }); let x = HITOS[k][1].replace('{P}', q.n); if (k === 2) { x = `${q.n}, ${delPueblo(p)}, ${x}`; } else x = `${elPueblo(p)} ${plural(p) ? x.replace(/^pone/, 'ponen').replace(/^manda/, 'mandan').replace(/^enciende/, 'encienden').replace(/^termina/, 'terminan').replace(/^camina/, 'caminan') : x}`; anota('estrella', Mayus(x) + '.', c.c, 3, p.id); } }

// ───────── Sucesos del mundo ─────────
function pasoMundo() {
  const t = S.t;
  for (const o of S.volcanes) if (t >= o.prox) { o.prox = t + 250 + azi(900); if (!esMar(o.c)) { erupcion(o.c, .8, false); } }
  if (S.invierno && t > S.invierno) { S.clima += 3.5; S.invierno = 0; G.climaSucio = true; anota('clima', 'Termina el Invierno Largo. Alguien encuentra una flor y no la arranca.', null, 2); }
  if (vivos().length && prob(.0022)) { emite('cometa', {}); const p = elige(vivos()); anota('estrella', `Un cometa cruza el cielo. Para ${elPueblo(p)} es ${di(['una bendición','una amenaza','la prueba de que alguien fuma ahí arriba','el alma de un rey con prisa','una mancha en la lente'])}.`, ciud(p.capital)?.c, 1, p.id); }
  if (t % 20 === 0 || G.climaSucio) {
    const antes = S.mar, marN = lim((S.clima + S.co2) * .0065, -.06, .075); S.mar += lim(marN - S.mar, -.004, .004); calculaClima(G.climaSucio || t % 100 === 0); if (Math.abs(antes - S.mar) > .0005) { G.capaSucia = true; } G.climaSucio = false;
    if (S.co2 > 2 && !S.record.calor) { S.record.calor = 1; anota('clima', 'El humo se queda arriba. Los veranos se alargan y las playas se acortan.', null, 3); } if (S.co2 > 4.5 && !S.record.calor2) { S.record.calor2 = 1; anota('clima', 'El hielo de los polos se rinde. Hay islas que ya solo existen en los mapas.', null, 3); }
  }
}
function erupcion(c, k, dios) { const r = 1.4 + k * 1.8; for (const [i, d] of enRadio(c, r + 2)) { if (d < r) { S.lava[i] = Math.max(S.lava[i], 1.1 - d / r * .7); S.veg[i] = 0; } else if (!esMar(i) && prob(.25)) prende(i); S.ceniza[i] = 1; } emite('volcan', { c }); G.capaSucia = true; const x = S.ciudades.filter(q => dist(q.c, c) < r + 5)[0]; if (!dios) anota('volcan', x ? `La montaña que mira a ${x.n} se abre. ${di(['Llueve ceniza durante un mes.','El río baja caliente.','Los perros lo sabían desde el martes.'])}` : 'Un volcán despierta donde nadie puede contarlo.', c, x ? 2 : 1); }

function paso() { // un año
  S.t++; pasoNaturaleza(); pasoVida(); if (S.pueblos.length) pasoPueblos(); pasoBestias(); pasoMundo(); MUNDOS[S.mundo].anual?.(); pasoExtra();
  if (S.t === 420 && !S.pueblos.length && MUNDOS[S.mundo].vida) { const m = S.manadas.filter(m => m.g.medio === 't').sort((a, b) => b.g.ingenio - a.g.ingenio)[0]; if (m) despierta(espec(m.e), m, false); }
  if (S.pueblos.length && S.t % 30 === 0 && !vivos().length) { let c = -1, b = .15; for (let k = 0; k < 900; k++) { const i = azi(G.N); if (!esMar(i) && fertil(i) > b) { b = fertil(i); c = i; } } if (c >= 0) { const u = S.pueblos[0], p = nuevoPueblo({ esp: u.esp, gente: u.L.gente, n: u.L.gente ? 'supervivientes ' + (S.pueblos.length) : '', pais: u.L.gente ? 'los Últimos' : '' }), x = nuevaCiudad(p, c, { pob: 8 }); anota('chispa', `Creías que no quedaba nadie. Salen de una cueva, parpadean y llaman ${x.n} al primer sitio donde da el sol.`, c, 3, p.id); } }
  // otras tribus de la misma especie despiertan poco después
  if (S.pueblos.length && S.pueblos.length < 5 && S.t % 12 === 0 && S.ciudades.length < 14 && MUNDOS[S.mundo].vida) { const e = espec(S.pueblos[0].esp), c0 = S.ciudades[0]?.c; let m = S.manadas.find(m => m.e === e.id && S.dueno[m.c] < 0 && !esMar(m.c)); if (!m && c0 != null) { let b = -9, s = -1; for (let k = 0; k < 160; k++) { const i = azi(G.N); if (esMar(i) || S.dueno[i] >= 0) continue; let near = 99; for (const x of S.ciudades) near = Math.min(near, dist(x.c, i)); if (near < 9) continue; const f = fertil(i) - Math.abs(near - 18) * .02; if (f > b) { b = f; s = i; } } if (s >= 0) m = { c: s }; }
    if (m) { const p = nuevoPueblo({ esp: e.id }), x = nuevaCiudad(p, m.c, { pob: 6 }); S.manadas = S.manadas.filter(o => o !== m); anota('chispa', `Lejos de allí, otros de los suyos también aprenden a hablar, pero otra cosa. Son los ${p.n} y viven en ${x.n}.`, x.c, 2, p.id); } }
}
