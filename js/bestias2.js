'use strict';
// ───────── Hidra y hormigas quimera (detrás de extras.js) ─────────
(() => {
  const E = { hidra: { n: 'hidra', a: 'una', vel: .8, hp: 160, tam: 2.1, nada: 1, paso: pasoHidra }, hormiga: { n: 'hormiga quimera', a: 'una', vel: 1.2, hp: 70, tam: 1.5, paso: pasoHormiga }, reyhormiga: { n: 'rey de las hormigas', a: 'un', vel: 1.6, hp: 420, tam: 1.9, paso: pasoHormiga } };
  const N = { hidra: ['Las Hermanas','Consenso','Siete Opiniones','La Asamblea'], hormiga: ['Pouf','Pitou','Youpi','Zazan','Leol','Colt','Rammot','Welfin'], reyhormiga: ['Meruem'] };
  for (const k in E) { BESTIAS[k] = { ...BESTIAS[k], ...E[k] }; NB[k] = N[k]; }
  const cercanaA = (b, r = 99) => { let x = null, m = r; for (const y of S.ciudades) { const d = dist(y.c, b.c); if (d < m && y.id !== b.no) { m = d; x = y; } } return [x, m]; };
  function acercate(b, x, B) { const a = b.c, ll = haciaCelda(b, x.c, B); if (b.c === a && !ll) { b.no = x.id; return false; } return ll || dist(b.c, x.c) < 1.7; }
  const come = (b, x, k) => { const m = x.pob * k; x.pob -= m; S.record.muertes += m; return m; };
  function pasoHidra(b, B) {
    if (S.t - b.nace > 220) { S.bestias = S.bestias.filter(o => o !== b); anota('bestia', `${b.n} vota si seguir despierta. Gana dormir por una cabeza.`, b.c, 1); return; }
    if (b.siesta > 0) { b.siesta--; return; } const [x] = cercanaA(b); if (!x) { b.no = 0; return; } if (!acercate(b, x, B)) return;
    const p = pueb(x.p), f = Math.sqrt(x.pob) * (1 + p.ed * .5) * azr(.6, 1.7); come(b, x, .07); b.cab ||= 5; if (hiere(b, f, `la guardia de ${x.n}, que cauterizó a tiempo`)) return;
    if (b.cab < 9 && prob(.22)) { b.cab++; b.hp += 26; if (prob(.6)) anota('bestia', `En ${x.n} le cortan una cabeza a ${b.n}. Salen dos. Ya son ${b.cab}, y ninguna está de acuerdo.`, x.c, 2, p.id); }
    if (prob(.12)) { b.no = x.id; b.siesta = 5 + azi(9); }
  }
  function pasoHormiga(b, B) {
    const rey = b.tipo === 'reyhormiga', ed = S.t - b.nace;
    if (rey && ed > 45 && prob(.05)) { const l = S.bestias.filter(o => o.tipo === 'hormiga'), x = cercana(b.c, 60); S.bestias = S.bestias.filter(o => o !== b && o.tipo !== 'hormiga'); emite('luz', { c: b.c }); anota('nen', `${b.n} pierde al gungi contra una niña ciega${x ? ' de ' + x.n : ''}. Pide la revancha, vuelve a perder y se olvida de conquistar el mundo.${l.length ? ' Las demás hormigas no saben qué hacer y se van.' : ''}`, b.c, 3, x?.p); return; }
    if (!rey && ed > 95) { hiere(b, 9999, 'el frío'); return; }
    const [x] = cercanaA(b); if (!x) { b.no = 0; return; } if (!acercate(b, x, B)) return; const p = pueb(x.p); come(b, x, rey ? .16 : .07); b.com = (b.com || 0) + 1; emite('batalla', { c: x.c });
    if (hiere(b, Math.sqrt(x.pob) * (1 + p.ed * .5) * azr(.2, rey ? .8 : 1.1), `los cazadores de ${x.n}`)) return;
    if (b.com % 7 === 0 && S.bestias.filter(o => o.tipo === 'hormiga').length < 6 && prob(rey ? .7 : .35)) { const h = nuevaBestia('hormiga', b.c); if (prob(.7)) anota('nen', `Nace otra hormiga junto a ${x.n}. Se llama ${h.n} y ya sabe ${di(['hacer preguntas incómodas','el nombre de todos los que faltan','sumar, que es peor','tocar el violín'])}.`, x.c, 1, p.id); }
    if (prob(.25)) b.no = x.id;
  }
})();
