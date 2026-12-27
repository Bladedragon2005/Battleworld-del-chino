'use strict';
// ───────── Lo que se ve de los mundos nuevos: monumentos, glicinas, círculos y efectos ─────────
Object.assign(ICO, {
  eclipse: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM14.500 5.500a7 7 0 0 1 0 13M12 1v1M12 22v1M1 12h1M22 12h1M4 4l.7.7M19.300 19.300l.7.7M20 4l-.7.7M4.700 19.300l-.7.7',
  glicina: 'M3 5c5-3 13-3 18 0M7 4v4M12 3v6M17 4v4M7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 9a2.300 2.300 0 1 0 0 4.600A2.300 2.300 0 0 0 12 9zM17 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 12v4M12 14v6M17 12v4',
  fusion: 'M5 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM5 8v7l-2 6M19 8v7l2 6M5 10l7 2 7-2M12 12v0M5 15l3 5M19 15l-3 5M12 6v2M9 7l1 1.500M15 7l-1 1.500'
});
Object.assign(COLB, { reyhormiga: [[.46,.66,.42],[.24,.30,.44]] });

const _creaModelos = creaModelos;
creaModelos = function () {
  _creaModelos(); const P = () => new Pieza(), T = (n, p, c) => MOD[n] = new Tropa(p.geo(), c);
  // El Rey: casco, cola con aguijón y muy buena postura
  { const p = P().add(Q.cajaC, [0,1.12,0], [.36,.5,.22]).add(Q.cajaC, [0,.98,.02], [.3,.12,.23], [0,0,0], { t: TB }).add(Q.esf, [0,1.56,.03], [.155,.18,.16], [0,0,0], { liso: 1 }).add(Q.esf, [0,1.68,-.03], [.21,.15,.22], [0,0,0], { t: TB, liso: 1 }).add(Q.esf, [.17,1.6,-.02], [.05,.13,.1], [0,0,0], { t: TB }).add(Q.esf, [-.17,1.6,-.02], [.05,.13,.1], [0,0,0], { t: TB }).add(Q.esf, [.06,1.57,.17], .026, [0,0,0], { t: [.5,0,.9], e: .7 }).add(Q.esf, [-.06,1.57,.17], .026, [0,0,0], { t: [.5,0,.9], e: .7 });
    for (const s of [1,-1]) p.add(Q.pata, [s*.11,.86,0], [.095,.86,.1], [0,0,0], { a: [.45,.86,s>0?0:3.14] }).add(Q.pata, [s*.25,1.33,0], [.075,.68,.075], [0,0,s*.16], { a: [.4,1.33,s>0?3.14:0] }).add(Q.esfb, [s*.23,1.35,0], [.12,.1,.12], [0,0,0], { t: TB });
    for (let k = 0; k < 9; k++) p.add(Q.esfb, [Math.sin(k*.5)*.12,.86-Math.sin(k*.42)*.3+k*.045,-.16-k*.115], .1-k*.006, [0,0,0], { t: k % 2 ? TB : TA, a: [.12,.8,k*.5] }); p.add(Q.cono, [Math.sin(4)*.12,1.3,-1.16], [.05,.32,.05], [-.7,0,0], { t: GR(.05), a: [.12,.8,4.2] }); T('reyhormiga', p, 2); }
  // Glicina: tronco torcido y racimos que cuelgan
  { const p = P().add(Q.cil, [0,0,0], [.05,.5,.05], [.1,0,.16], { t: TB }).add(Q.cil, [-.07,.44,.04], [.035,.26,.035], [-.2,0,-.5], { t: TB }).add(Q.esfb, [0,.76,0], [.34,.2,.34]).add(Q.esfb, [.2,.7,.12], [.2,.15,.2]).add(Q.esfb, [-.18,.72,-.12], [.22,.16,.2]); for (let k = 0; k < 14; k++) { const a = k * 2.4, r = .1 + (k % 4) * .09; p.add(Q.cono, [Math.cos(a)*r,.72,Math.sin(a)*r], [.07,.34+(k%4)*.07,.07], [3.14,0,0], { t: (x, y) => [y < .52 ? 1.25 : .95,0,0], a: [.10,.72,k] }); } T('glicina', p, 128); }
  // Torre Celestial: 251 pisos y una fila de recepción larguísima
  { const p = P().add(Q.cil, [0,0,0], [.66,.3,.66], [0,0,0], { t: GR(.5) }); for (let k = 0; k < 12; k++) { const r = .46 - k * .021; p.add(Q.cil, [0,.3+k*.5,0], [r,.44,r], [0,0,0], { t: TA }).add(Q.cil, [0,.72+k*.5,0], [r+.07,.08,r+.07], [0,0,0], { t: TB }); for (let q = 0; q < 8; q++) { const a = q * .785 + k * .2; p.add(Q.cajaC, [Math.cos(a)*r*.97,.52+k*.5,Math.sin(a)*r*.97], [.09,.2,.09], [0,-a,0], { t: GR(.06), e: 1.1 }); } } p.add(Q.domo, [0,6.3,0], [.3,.34,.3], [0,0,0], { t: TB }).add(Q.cono, [0,6.6,0], [.05,1,.05], [0,0,0], { t: GR(.7) }).add(Q.esf, [0,7.6,0], .07, [0,0,0], { t: [1,0,.2], e: 2 }); T('celestial', p, 2); }
  // Árbol del Mundo: más alto que las nubes
  { const p = P().add(Q.cilf, [0,-.3,0], [.62,3.2,.62], [0,0,0], { t: TB }).add(Q.cilf, [0,2.8,0], [.42,2.6,.42], [.05,0,.04], { t: TB }); for (let k = 0; k < 6; k++) { const a = k * 1.047; p.add(Q.cono, [Math.cos(a)*.5,-.3,Math.sin(a)*.5], [.26,1.3,.26], [Math.sin(a)*.5,0,-Math.cos(a)*.5], { t: TB }).add(Q.cil, [0,3+k*.3,0], [.12,1.5,.12], [Math.sin(a)*1.05,0,-Math.cos(a)*1.05], { t: TB }).add(Q.esfb, [Math.cos(a)*1.4,4+k*.26,Math.sin(a)*1.4], [.9,.52,.9], [0,k,0], { t: [.86+k*.05,0,0] }); } p.add(Q.esfb, [0,5.7,0], [1.35,.85,1.35]).add(Q.esfb, [.3,6.4,.1], [.8,.5,.8], [0,1,0], { t: [1.15,0,0] }); T('arbolmundo', p, 2); }
  // Fuerte Briggs: un muro que no ha caído nunca
  { const p = P(); for (let k = -3; k <= 3; k++) p.add(Q.caja, [k*.72,-.6,-Math.abs(k)*.1], [.74,1.75,.42], [0,-k*.09,0], { t: GR(.5+(k&1)*.05) }).add(Q.caja, [k*.72,1.15,-Math.abs(k)*.1], [.3,.14,.44], [0,0,0], { t: GR(.6) }).add(Q.cajaC, [k*.72,.75,.22-Math.abs(k)*.1], [.2,.1,.02], [0,0,0], { t: GR(.05), e: 1.2 }); for (const s of [1,-1]) p.add(Q.caja, [s*.95,1,-.1], [.4,.75,.5], [0,0,0], { t: GR(.45) }).add(Q.cil, [s*.95,1.6,.1], [.045,.8,.045], [1.3,0,0], { t: GR(.12) }); p.add(Q.cil, [0,1.15,-.1], [.025,1.2,.025], [0,0,0], { t: GR(.12) }).add(Q.cajaC, [.28,2.15,-.1], [.54,.36,.02], [0,0,0], { t: TB }); T('briggs', p, 2); }
};
const HITO = { celestial: [[.90,.80,.66],[.74,.30,.24]], arbolmundo: [[.20,.48,.20],[.40,.29,.19]], briggs: [[1,1,1],[.20,.33,.60]] };
const TROPAS_MUNDOS = ['glicina','celestial','arbolmundo','briggs'];

// Cinta luminosa que se amolda al terreno. L: polilíneas de puntos [x,z] en unidades desde la celda c
function cintaLuz(c, L, w, col, alto = .16, op = 0) {
  const p = [], ix = [], o = {}; const pt = (x, z) => { enPlano(c, x, z, o); const r = Math.max(o.r, radioH(S.mar)) + alto; p.push(o.x*r, o.y*r, o.z*r); };
  for (const l of L) { let base = -1; for (let i = 0; i < l.length; i++) { const a = l[Math.max(0, i-1)], b = l[Math.min(l.length-1, i+1)], dx = b[0]-a[0], dz = b[1]-a[1], q = w / (Math.hypot(dx, dz) || 1) / 2, v = p.length / 3; pt(l[i][0]-dz*q, l[i][1]+dx*q); pt(l[i][0]+dz*q, l[i][1]-dx*q); if (base >= 0) ix.push(base, base+1, v, base+1, v+1, v); base = v; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: op ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { c: { value: new V3(...col) }, a: { value: 1 } }, vertexShader: 'void main(){ gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 c; uniform float a; void main(){ gl_FragColor = vec4(c*a,${op ? op.toFixed(2) : '1.'}); }` })); m.frustumCulled = false; m.renderOrder = 24; V.esc.add(m); return m;
}
const quitaCinta = m => { V.esc.remove(m); m.geometry.dispose(); m.material.dispose(); };
const arco_ = (x, z, r, a0, a1, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
const recta = (a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => [mezcla(a[0], b[0], i/n), mezcla(a[1], b[1], i/n)]);
function transmuta(r, giro = 0) { // dos círculos, un hexagrama y seis sellos
  const L = [arco_(0, 0, r, 0, 6.2832), arco_(0, 0, r * .86, 0, 6.2832), arco_(0, 0, r * .3, 0, 6.2832, 30)], v = Array.from({ length: 6 }, (_, k) => [Math.cos(giro + k * 1.0472) * r * .86, Math.sin(giro + k * 1.0472) * r * .86]); for (const s of [0, 1]) for (let k = 0; k < 3; k++) L.push(recta(v[s + k*2], v[(s + k*2 + 2) % 6])); for (const q of v) L.push(arco_(q[0]*.5, q[1]*.5, r * .1, 0, 6.2832, 16)); return L;
}

let circuloVivo = null;
const _pasaCasas = pasaCasas;
pasaCasas = function () {
  _pasaCasas(); for (const t of TROPAS_MUNDOS) MOD[t].vacia(); const M = MUNDOS[S.mundo], o = {}, rm = radioH(S.mar) + .04;
  for (const [t, d, dx, dz, s] of M.hitos || []) { let c; if (typeof d === 'string') { const x = S.ciudades.find(x => x.n === d); if (!x) continue; c = x.c; } else { c = celdaLL(d[0], d[1], true); if (esMar(c)) continue; } enPlano(c, dx, dz, o); if (o.r < rm) enPlano(c, 0, 0, o); MOD[t].pon(o.x, o.y, o.z, o.r - .05, o.n[0], o.n[1], o.n[2], s, ...HITO[t]); }
  for (const x of S.ciudades) if (x.glicina) { const n = Math.round(lim(3 + Math.pow(x.pob, .72) * 1.05, 3, 58)), R = .5 + .335 * Math.sqrt(n) + .75, m = Math.round(R * 4.4); for (let i = 0; i < m; i++) { const a = i / m * 6.283 + hz(x.id, i) * .3, r = R + hz(x.id, i + 9) * .7; enPlano(x.c, Math.cos(a) * r, Math.sin(a) * r, o); if (o.r < rm) continue; const j = hz(x.id, i + 30); MOD.glicina.pon(o.x, o.y, o.z, o.r - .02, Math.cos(a * 3), Math.sin(a * 3), .3, .95 + j * .5, [.62+j*.12,.42+j*.1,.86], [.34,.26,.22]); } }
  for (const t of TROPAS_MUNDOS) MOD[t].fin();
  if (circuloVivo) { quitaCinta(circuloVivo); circuloVivo = null; } const K = S.circ; if (K?.n) { const L = []; for (let k = 0; k < K.n; k++) { const a = -1.5708 + k * 1.2566; L.push(arco_(0, 0, RCIRC, a, a + 1.2566, 26), arco_(Math.cos(a) * RCIRC, Math.sin(a) * RCIRC, 1.1, 0, 6.2832, 16)); } if (K.n >= 5) for (let k = 0; k < 5; k++) L.push(recta([0, 1].map(j => [Math.cos, Math.sin][j](-1.5708 + k * 1.2566) * RCIRC), [0, 1].map(j => [Math.cos, Math.sin][j](-1.5708 + (k + 2) * 1.2566) * RCIRC), 40)); circuloVivo = cintaLuz(centroCirculo(), L, .5, K.n >= 5 ? [1.5,.06,.04] : [.42,.02,.02], .16, .8); }
};

Object.assign(EF, {
  circulo({ c, col, r }) { const L = transmuta(r, Math.random() * 6), m = cintaLuz(c, L, .17, col, .22), b = cintaLuz(c, L, .6, col.map(x => x * .16), .2); actua(4.2, k => { const a = Math.min(1, k * 7) * Math.pow(1 - k, .7) * (.85 + .15 * Math.sin(k * 90)); m.material.uniforms.a.value = a * 1.6; b.material.uniforms.a.value = a; }, () => { quitaCinta(m); quitaCinta(b); });
    nube(c, 160, k => { const a = k * .393, q = r * (k % 2 ? 1 : .86); return { dx: Math.cos(a) * q, dz: Math.sin(a) * q, h: .2, vl: [rn(.3), rn(.3), 1 + Math.random() * 3], col, t: .8 + Math.random() * 1.8, s0: .28, s1: .02, luz: 1 }; }); actua(.5, () => {}, () => columna(c, col, 1, 1.6, 26)); actua(1.6, () => { if (Math.random() < .3) { const a = Math.random() * 6.283; nube(c, 8, () => ({ dx: Math.cos(a) * r * .9, dz: Math.sin(a) * r * .9, h: .3, vl: [rn(2.5), rn(2.5), rn(2) + 2], col: col.map(x => x * 1.4), t: .25, s0: .3, s1: .02, luz: 1 })); } }); sac(c, .4); SON.luz(); },
  eclipse({ c }) { UI.noche = .85; actua(9, () => {}, () => { if (!UI.shen) UI.noche = 0; }); C.vuelo = null; const L = transmuta(RCIRC, .52), m = cintaLuz(c, L, .5, [2.6,.12,.08], .3), b = cintaLuz(c, L, 1.7, [.4,.02,.015], .28); actua(8, k => { const a = Math.min(1, k * 2.4) * Math.min(1, (1 - k) * 6); m.material.uniforms.a.value = a; b.material.uniforms.a.value = a; }, () => { quitaCinta(m); quitaCinta(b); });
    actua(6, () => nube(c, 5, () => { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * RCIRC; return { dx: Math.cos(a) * q, dz: Math.sin(a) * q, h: .4, vl: [0, 0, 2 + Math.random() * 3], col: [2.2,.2,.15], t: 2.4, s0: .5, s1: .05, luz: 1 }; }), () => { columna(c, [2.4,.3,.2], 3.5, 2.4, 90); anillo(c, 30, [1.6,.2,.15], 2.4); C.sacude = 1; SON.impacto(); }); SON.grave(); SON.retumba(1); },
  petalos({ c }) { actua(3.4, () => nube(c, 3, () => ({ dx: rn(3.6), dz: rn(3.6), h: 2.2 + Math.random() * 1.6, vl: [.7 + rn(.4), rn(.5), -.5 - Math.random() * .5], col: Math.random() < .3 ? [1.05,.8,1.1] : [.74,.46,1.0], a: .9, t: 2.6 + Math.random(), s0: .2, s1: .13 }))); anillo(c, 4.5, [.6,.35,.9], 1.8); SON.brota(); },
  amanecer({ c }) { anillo(c, 95, [1.5,.85,.35], 4.2, 2); anillo(c, 95, [1,.4,.3], 5, 1); columna(c, [2.2,1.5,.7], 6, 3, 90); actua(3.4, () => nube(c, 7, () => { const a = Math.random() * 6.283, q = Math.random() * 34; return { dx: Math.cos(a) * q, dz: Math.sin(a) * q, h: 1 + Math.random() * 2, vl: [0, 0, .6 + Math.random()], col: [2.2,1.3,.5], t: 2, s0: .5, s1: .05, luz: 1 }; })); SON.milagro(); },
  fusion({ a, b }) { const A = new V3(...dirCelda(a)), B = new V3(...dirCelda(b)), r = Math.max(radioH(S.h[a]), radioH(S.h[b])) + 1; columna(a, [2,1.2,.4], .8, 1.6, 20); columna(b, [.4,1.1,2], .8, 1.6, 20); actua(1.5, k => { for (const [d, e, col] of [[A, B, [2.4,1.4,.4]], [B, A, [.4,1.2,2.6]]]) for (let q = 0; q < 4; q++) { const p = d.clone().lerp(e, k * .5).normalize().multiplyScalar(r + Math.sin(k * 3.14) * 5); chispa_({ x: p.x + rn(.4), y: p.y + rn(.4), z: p.z + rn(.4), v: [rn(1), rn(1), rn(1)], col, t: .9, s0: .9, s1: .05, luz: 1 }); } }, () => { const c = celdaEn(...A.clone().add(B).normalize().toArray(), a); columna(c, [2.4,2,1], 2, 2, 50); anillo(c, 13, [1.5,1.2,.6], 1.8); nube(c, 130, k => { const a = k * .3, v = 3 + Math.random() * 5; return { h: 3, vl: [Math.cos(a) * v, Math.sin(a) * v, rn(3) + 2], col: k % 2 ? [2.4,1.4,.4] : [.4,1.2,2.6], t: 1.4, s0: .5, s1: .03, luz: 1, f: .7 }; }); C.sacude = .5; SON.impacto(); }); SON.kame(); }
});

// Si los poderes de anime no caben en la barra, pasan a su propia fila
const filas = () => { if (!$('#fila')) { const f = document.createElement('div'); f.id = 'fila'; f.innerHTML = '<div id="espec"></div>'; $('#poderes').before(f); f.prepend($('#fe')); } const L = [...document.querySelectorAll('.pod.esp')], n = document.querySelectorAll('.pod').length, dos = L.length > 0 && (n - L.length) * 62 + L.length * 86 + 34 > innerWidth; document.body.classList.toggle('dosfilas', dos); (dos ? $('#espec') : $('#poderes')).append(...L); };
const _pintaPoderes = pintaPoderes;
pintaPoderes = function () { if ($('#espec')) $('#espec').innerHTML = ''; _pintaPoderes(); filas(); };
addEventListener('resize', filas);
