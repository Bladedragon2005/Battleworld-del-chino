'use strict';
// ───────── Música: cada mundo y cada pueblo tienen su tema, escrito a partir de su nombre ─────────
const MUS = (() => {
  const ESC = { original: [0,2,4,7,9], trebol: [0,2,3,5,7,9,10], onepiece: [0,2,4,5,7,9,11], naruto: [0,1,5,7,8], titanes: [0,2,3,5,7,8,11], dragonball: [0,2,4,7,9], alquimia: [0,2,3,5,7,8,10], cazadores: [0,1,5,7,8], cazador: [0,2,4,6,7,9,11], choque: [0,3,5,7,10] };
  const RAIZ = { original: 50, trebol: 48, onepiece: 53, naruto: 50, titanes: 45, dragonball: 52, alquimia: 46, cazadores: 48, cazador: 51, choque: 47 };
  const hzN = n => 440 * Math.pow(2, (n - 69) / 12), azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const memo = new Map(); let tema = null, paso = 0, prox = 0, desc = 0, vuelta = 0, ten = 0, himno = null, ult = 0, son = 0;
  // cuatro frases de ocho corcheas: A A' B A
  function escribe(txt, esc) {
    const k = txt + esc.length + esc[1]; if (memo.has(k)) return memo.get(k); const r = azar(semillaDe(txt)), L = esc.length; const frase = (ini, fin) => { const f = []; let g = ini; for (let i = 0; i < 8; i++) { const fuerte = i % 4 === 0; if (i === 7 || !fuerte && r() < .42) { f.push(null); continue; } f.push(g); const s = r(); g += s < .38 ? 1 : s < .72 ? -1 : s < .84 ? 2 : s < .95 ? -2 : 4; g = lim(g, -2, L + 3); } if (fin != null) { f[6] = fin; f[5] = f[5] ?? fin + 1; } return f; };
    const A = frase(Math.floor(r() * 3), null), A2 = [...A.slice(0, 4), ...frase(A[3] ?? 2, L > 5 ? 4 : 3).slice(4)], B = frase(L - 1 + Math.floor(r() * 2), 1), F = [...A.slice(0, 5), 1, 0, null], ac = [0, Math.floor(r() * 2) ? 3 : 2, [4, 1, 2][Math.floor(r() * 3)], 0]; const t = { n: [...A, ...A2, ...B, ...F], ac, esc, bpm: 66 + Math.floor(r() * 24) }; if (memo.size > 60) memo.clear(); memo.set(k, t); return t;
  }
  const grado = (t, g, menor) => { const L = t.esc.length, o = Math.floor(g / L); let s = t.esc[((g % L) + L) % L]; if (menor) s = s === 4 ? 3 : s === 9 ? 8 : s === 11 ? 10 : s; return s + o * 12; };
  // timbres por época: flauta, cuerda, fuelle y máquina
  function nota(f, t, d, v, ed) {
    const o = { t, dst: SON.amb }; if (ed <= 1) { SON.tono(f, { ...o, d: d * 1.5, v, a: .05 }); SON.tono(f * 2, { ...o, d: d * .9, v: v * .16, a: .07 }); SON.ruido({ t, d: .12, v: v * .22, f: f * 2, tipo: 'bandpass', q: 3, a: .02, dst: SON.amb }); }
    else if (ed <= 3) { SON.tono(f, { ...o, d: d * 2.2 + .4, v: v * 1.1, tipo: 'triangle', a: .004 }); SON.tono(f * 2.003, { ...o, d: d * 1.1, v: v * .3, a: .003 }); SON.tono(f * 3.01, { ...o, d: .16, v: v * .22, a: .002 }); }
    else if (ed === 4) { SON.tono(f, { ...o, d: d * 1.4, v: v * .32, tipo: 'square', a: .04 }); SON.tono(f * 1.006, { ...o, d: d * 1.4, v: v * .7, tipo: 'triangle', a: .05 }); }
    else { SON.tono(f, { ...o, d: d * 1.8, v: v * .2, tipo: 'sawtooth', a: .02 }); SON.tono(f * 1.007, { ...o, d: d * 1.8, v: v * .2, tipo: 'sawtooth', a: .03 }); SON.tono(f, { ...o, d: d * 2.6, v: v * .7, a: .01 }); }
  }
  const tambor = (t, v, g) => { SON.tono(g ? 92 : 150, { t, d: g ? .5 : .24, v, f2: g ? 42 : 88, a: .003, dst: SON.amb }); SON.ruido({ t, d: g ? .09 : .06, v: v * .5, f: g ? 500 : 1500, a: .002, dst: SON.amb }); };
  function mide_() { // qué pasa cerca de donde miras
    if (!UI.listo) return { ten: 0, ed: 2 }; const x = cercana(C.cel ?? 0, 24), p = x && pueb(x.p), du = UI.jin?.du; let g = 0; for (const w of S.guerras) if (!w.fin) g = Math.max(g, p && (w.a === p.id || w.b === p.id) ? .75 : .3); if (x?.plaga) g = Math.max(g, .15); return { ten: du ? 1 : UI.za ? 0 : g, ed: p ? p.ed : 0, p, du };
  }
  function tic() {
    const X_ = SON.x; if (X_ && !SON.mudo && SON.volM > 0 && !document.hidden && X_.state === 'running') {
      const ahora = X_.currentTime; if (prox < ahora - .5) prox = ahora + .1; if (ahora - ult > 1) { ult = ahora; const m = MUS.m = mide_(); ten += (m.ten - ten) * (m.ten > ten ? .6 : .25); MUS.ten = ten; }
      while (prox < ahora + .35) toca(prox - ahora); }
    setTimeout(tic, 110);
  }
  function toca(t) {
    const m = MUS.m || { ten: 0, ed: 2 }, mu = typeof S === 'object' && S ? S.mundo : 'original', q = paso % 32; if (q === 0) { if (himno) { tema = himno.t; } else tema = m.p && UI.pie ? escribe(m.p.id + m.p.n, ESC[mu] || ESC.original) : escribe((S?.nombre || 'Raro') + mu, ESC[mu] || ESC.original); vuelta++; }
    const T = tema, raiz = (RAIZ[mu] || 50) + (himno ? himno.r : 0), me = ten > .5 && !himno, bpm = himno ? 104 : m.du ? 150 : T.bpm + ten * 44, d = 30 / bpm, b = Math.floor(q / 8), i = q % 8, ed = himno ? himno.ed : m.ed; prox += d; const calla = !himno && ten < .2 && vuelta % 3 === 2;
    if (i === 0) { const g = T.ac[b]; for (const [j, w] of [[g - T.esc.length, 1], [g, .7], [g + 2, .55], [g + 4, .4]]) { const f = hzN(raiz + grado(T, j, me)); SON.tono(f, { t, d: d * 9, v: .034 * w, a: d * 2.2, tipo: 'triangle', dst: SON.amb }); SON.tono(f * 1.004, { t, d: d * 8, v: .022 * w, a: d * 3, dst: SON.amb }); } }
    const n = T.n[q]; if (n != null && !calla && !(m.du && !himno && vuelta % 2)) nota(hzN(raiz + 12 + grado(T, n, me)), t + (himno ? 0 : Math.random() * .012), d * 1.5, (himno ? .11 : .05 + ten * .02) * (i % 4 ? .8 : 1), ed);
    if (!himno && ed >= 2 && !calla && i % 2 && Math.random() < .7) nota(hzN(raiz + grado(T, T.ac[b] + [0,2,4,2][i >> 1], me)), t, d, .018, Math.max(2, ed));
    if (himno) { if (i % 4 === 0) tambor(t, .16, 1); if (i % 4 === 2) tambor(t, .06, 0); if (q === 31 && --himno.v <= 0) { himno = null; paso = -1; prox += d * 6; } }
    else if (ten > .22) { const v = .1 + ten * .22; if (i === 0 || i === 3 || i === 6 && ten > .6) tambor(t, v, 1); if ((i === 2 || i === 5 || i === 7) && ten > .45) tambor(t, v * .45, 0); if (ten > .85) { SON.tono(hzN(raiz - 12 + grado(T, T.ac[b], true)), { t, d: d * .9, v: .07, tipo: 'sawtooth', a: .005, dst: SON.amb }); if (i % 2) tambor(t + d / 2, v * .3, 0); } }
    paso++; son++;
  }
  return { ten: 0, escribe, inicia() { if (!son && !MUS.on) { MUS.on = 1; tic(); } }, himno(p) { himno = { t: escribe(p.id + p.n, ESC[S.mundo] || ESC.original), ed: p.ed, r: Math.floor(hz(p.id, 8) * 7) - 3, v: 1 }; paso = 0; prox = 0; UI.aviso(`Suena el himno de ${elPueblo(p)}`.replace('de el ', 'del ')); }, get notas() { return son; } };
})();
