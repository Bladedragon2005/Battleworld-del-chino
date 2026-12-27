'use strict';
// ───────── Mandamientos, hazañas, historia guardada, poderes y criaturas de la segunda tanda ─────────

// ─── Criaturas nuevas ───
Object.assign(BESTIAS, {
  gato: { n: 'gato gigante', a: 'un', vel: 1.1, hp: 300, tam: 2.6, paso: pasoGato }, hidra: { n: 'hidra', a: 'una', vel: .8, hp: 160, tam: 2.1, nada: 1 },
  unicornio: { n: 'unicornio', a: 'un', vel: 1.6, hp: 60, tam: 1.5, paso: pasoUnicornio }, hormiga: { n: 'hormiga quimera', a: 'una', vel: 1.2, hp: 90, tam: 1.5 }
});
Object.assign(NB, { gato: ['Michi','Don Bigotes','Albóndiga','Emperador Pelusa','Croqueta','Siesta'], hidra: ['Las Hermanas','Consenso','Siete Opiniones','La Asamblea'], unicornio: ['Alba','Cristal','Rumor','Primer Deseo'], hormiga: ['Pouf','Pitou','Youpi','Zazan','Leol','Colt'] });
function pasoGato(b, B) {
  if (b.siesta > 0) { b.siesta--; return; } if (b.obj < 0 || b.obj === b.c) { const l = S.ciudades.filter(x => dist(x.c, b.c) < 30 && x.id !== b.no); b.meta = l.length ? elige(l).id : 0; b.obj = b.meta ? ciud(b.meta).c : azarCerca(b.c, 16, i => !esMar(i)); }
  const antes = b.c, ll = haciaCelda(b, b.obj, B); if (b.c === antes && !ll) { b.obj = -1; b.no = b.meta; return; }
  const x = ll && ciud(b.meta); if (ll) b.obj = -1; if (!x) return; b.no = x.id; b.siesta = 6 + azi(10); const p = pueb(x.p); p.fe = lim(p.fe + 4, 0, 100); x.muro = 0; x.pob *= .97; for (const g of S.guerras) if (!g.fin && (g.a === p.id || g.b === p.id) && prob(.3)) paz(g, `${b.n} se tumbó en mitad del campo de batalla y nadie se atrevió a despertarle.`);
  anota('bestia', `${b.n} ${di([`se sienta encima de ${x.n}. Era la caja más grande que ha encontrado.`, `tira la muralla de ${x.n} con la pata, despacio y mirando a los ojos.`, `ronronea sobre ${x.n}. Se caen los platos en tres reinos.`, `trae a ${x.n} un regalo: medio kraken.`, `pide entrar en ${x.n}. Le abren. No entra.`, `duerme en la plaza de ${x.n}. Trasladan el mercado para no molestar.`])}`, x.c, 1, p.id);
}
function pasoUnicornio(b, B) { if (b.obj < 0 || b.obj === b.c) { const l = S.ciudades.filter(x => x.plaga > 0 && dist(x.c, b.c) < 40); b.obj = l.length ? l[0].c : azarCerca(b.c, 18, i => !esMar(i)); } const a = b.c; if (haciaCelda(b, b.obj, B) || a === b.c) b.obj = -1; for (const [i] of enRadio(b.c, 1.5)) if (!esMar(i)) S.veg[i] = Math.max(S.veg[i], .8); const x = cercana(b.c, 2); if (x?.plaga) { x.plaga = 0; x.inm = S.t + 80; anota('bestia', `${b.n} pasa por ${x.n} y se lleva la peste enganchada en el cuerno.`, x.c, 2, x.p); } if (S.t - b.nace > 200) { S.bestias = S.bestias.filter(o => o !== b); anota('bestia', `${b.n} entra en un bosque y no sale por el otro lado. Los unicornios se mudan así.`, b.c, 1); } }
// Dos bestias que se encuentran, se pelean
const MANSAS = new Set(['ballena','unicornio','gato','colosal']);
function pasoDuelos() {
  const L = S.bestias.filter(b => !b.mont && !MANSAS.has(b.tipo)); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.tipo === b.tipo || /hormiga/.test(a.tipo) && /hormiga/.test(b.tipo) || dist(a.c, b.c) > 5 || a.hp <= 0 || b.hp <= 0) continue; if (BESTIAS[a.tipo].mar !== BESTIAS[b.tipo].mar && dist(a.c, b.c) > 3) continue;
    const k = [a.n, b.n].sort().join('-'); if (!((S.duelos ||= {})[k] > S.t - 60)) { S.duelos[k] = S.t; anota('bestia', `${a.n} y ${b.n} se encuentran. ${di(['Solo hay sitio para una leyenda.','El suelo se queja primero.','Los pájaros se van una hora antes.','En las ciudades se cruzan apuestas.'])}`, a.c, 2); }
    if (S.t - S.duelos[k] > 14) continue; const da = 9 + BESTIAS[a.tipo].hp * .06 * azr(.6, 1.6), db = 9 + BESTIAS[b.tipo].hp * .06 * azr(.6, 1.6); emite('zarpazo', { c: a.c }); for (const [q] of enRadio(a.c, 2)) if (prob(.2)) prende(q); if (!hiere(b, da, a.n)) hiere(a, db, b.n); }
}

// ─── Poderes nuevos ───
const _tierra = PODERES.findIndex(p => p.id === 'bestia');
PODERES.splice(_tierra, 0,
  { id: 'tornado', n: 'Tornado', cos: 14, malo: true, desc: 'Baila por donde quiere durante un rato. Se lleva tejados, vacas y certezas.', fn(c) { const a = az() * 6.283; let i = c, n = 0; const pasos = 12; emite('tornado', { c, a, pasos }); const P0 = dirCelda(c), [e, q] = tangentes(...P0), cel = k => { const s = k * .021, w = Math.sin(k * .8) * .02, dx = Math.cos(a) * s - Math.sin(a) * w, dy = Math.sin(a) * s + Math.cos(a) * w; return celdaEn(P0[0] + e[0]*dx + q[0]*dy, P0[1] + e[1]*dx + q[1]*dy, P0[2] + e[2]*dx + q[2]*dy, i); };
      for (let k = 0; k < pasos; k++) G.pend.push({ en: k * .6 + .2, f() { i = cel(k); for (const [j, d] of enRadio(i, 1.5)) { S.veg[j] *= .35; S.fuego[j] = 0; } n += golpea(i, 1.8, .3); G.capaSucia = true; for (const b of [...S.bestias]) if (dist(b.c, i) < 2) hiere(b, 14, 'un tornado'); if (k === pasos - 1) { const x = cercana(c, 14); anota('tornado', x ? `Un tornado cruza las tierras de ${x.n}. ${di(['Encuentran una vaca en un campanario. Está bien.','Los tejados aparecen en el pueblo de al lado, bien puestos.','Se lleva la estatua del fundador y trae otra mejor.','Una casa aterriza lejos, de camino amarillo.'])}` : 'Un tornado baila solo donde nadie puede contarlo.', c, x ? 2 : 1, x?.p); } } }); reacciona(c, 5, 'tornado', true); } },
  { id: 'tsunami', n: 'Tsunami', cos: 24, malo: true, desc: 'Empuja el mar con la mano. Barre las costas bajas a diez casillas.', fn(c) { if (!esMar(c)) return 'Empieza en el mar, cerca de una costa'; emite('tsunami', { c }); G.pend.push({ en: 2.2, f() { let n = 0, l = []; for (const [i, d] of enRadio(c, 11)) if (!esMar(i) && S.h[i] - S.mar < .11) { S.fuego[i] = 0; S.lluvia[i] = .4; S.veg[i] *= .4; } for (const x of [...S.ciudades]) { const d = dist(x.c, c); if (d < 11 && x.costa && S.h[x.c] - S.mar < .2) { const m = x.pob * (x.muro ? .3 : .55) * (1.1 - d / 14); x.pob -= m; n += m; l.push(x); if (x.pob < 3) destruye(x, null); } } for (const p of vivos()) if (!ciudadesDe(p).length) extingue(p); S.record.muertes += n; S.unidades = S.unidades.filter(u => dist(u.cam[Math.min(u.cam.length - 1, Math.floor(u.i))], c) > 10); G.capaSucia = true; anota('tsunami', l.length ? `El mar se retira de ${l[0].n}, toma aire y vuelve. ${num(n * 120)} personas no llegan a la colina.` : 'Una ola del tamaño de una catedral rompe en una playa vacía. Las gaviotas la puntúan con un siete.', c, l.length ? 3 : 1, l[0]?.p); reacciona(c, 9, 'tsunami', true); } }); } });
Object.assign(TITULOS, { tornado: 'Quien Remueve el Aire', tsunami: 'Quien Empuja el Mar', palabra: 'Quien Dicta', dragon: 'Quien Cabalga el Fuego' });
PODERES.push({ id: 'palabra', n: 'Dictar', cos: 15, global: true, desc: 'Dicta una frase a todos los pueblos. La copiarán a mano durante siglos, con lo que eso supone.', fn() { if (!vivos().length) return 'Todavía no hay quien sepa escribir'; emite('dicta', {}); return ''; } });

function pasoExtra() { pasoHistoria(); pasoDuelos(); }

