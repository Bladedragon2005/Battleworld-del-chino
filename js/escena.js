'use strict';
// ───────── Lo que vive encima: árboles, casas, gente, barcos y bestias ─────────
const hz = (i, k) => { let h = Math.imul(i * 7 + k * 131 + 17, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
function enPlano(c, dx, dz, o = {}) { // punto a (dx,dz) unidades del centro de una celda
  const P = dirCelda(c), [e, n] = tangentes(...P), k = 1 / G.R; let x = P[0]+(e[0]*dx+n[0]*dz)*k, y = P[1]+(e[1]*dx+n[1]*dz)*k, z = P[2]+(e[2]*dx+n[2]*dz)*k; const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; const q = celdaEn(x, y, z, c); o.x = x; o.y = y; o.z = z; o.c = q; o.r = radioEn(x, y, z, q); o.e = e; o.n = n; return o;
}
let huecos = null;
function pasaHuecos() { // posiciones de árbol, 3 por celda
  const N = G.N; if (!huecos) huecos = { p: new Float32Array(N * 9), r: new Float32Array(N * 3), h: new Float32Array(N).fill(-9) };
  const H = huecos, o = {}; for (let i = 0; i < N; i++) { if (S.h[i] < S.mar - .05) continue; let s = S.h[i]; vecinos(i, j => s += S.h[j]); if (Math.abs(s - H.h[i]) < 1e-5) continue; H.h[i] = s; for (let k = 0; k < 3; k++) { const a = hz(i, k) * 6.283, d = .25 + hz(i, k + 9) * .85; enPlano(i, Math.cos(a) * d, Math.sin(a) * d, o); const q = 3 * (3 * i + k); H.p[q] = o.x; H.p[q+1] = o.y; H.p[q+2] = o.z; H.r[3*i+k] = o.r; } }
}
function pasaArboles() {
  const L = ['pino','roble','palma','cactus'].map(n => MOD[n]); L.forEach(t => t.vacia()); const [pi, ro, pa, ca] = L, H = huecos, rm = radioH(S.mar) + .03, oc = G.ocup || new Set(), mx = V.movil ? 1.6 : 3;
  for (let i = 0; i < G.N; i++) { const h = S.h[i]; if (h < S.mar) continue; const ve = S.veg[i], T = S.T[i], w = S.hum[i]; const des = w < .27 && T > 16; if (ve < (des ? .02 : .2) || oc.has(i)) continue; let n = des ? (hz(i, 30) < .22 ? 1 : 0) : Math.min(mx, Math.floor(ve * mx * 1.05 + hz(i, 31) * .9 - .25)); if (S.cult[i] > .3) n = Math.min(n, hz(i, 32) < .3 ? 1 : 0);
    for (let k = 0; k < n; k++) { const q = 3 * i + k, r = H.r[q]; if (r < rm) continue; const x = H.p[3*q], y = H.p[3*q+1], z = H.p[3*q+2], a = hz(i, k + 20), b = hz(i, k + 40), s = (.55 + a * .6) * (des ? 1 : .55 + ve * .6), f = a * 6.283, fx = Math.cos(f), fy = Math.sin(f), fz = b - .5;
      if (des) ca.pon(x, y, z, r, fx, fy, fz, s, [.30,.47,.24], [0,0,0]); else if (T < 9 + b * 3) pi.pon(x, y, z, r, fx, fy, fz, s * 1.15, T < -4 ? [.72,.80,.82] : [.15+b*.13,.33+a*.15,.23+b*.09], [.33,.24,.18], f, .8 + a * .5); else if (T > 21 && b < .38) pa.pon(x, y, z, r, fx, fy, fz, s * 1.2, [.23+b*.2,.47+a*.13,.19], [.5,.38,.25], f, .9 + a * .5); else { const j = lim((T - 12) / 14, 0, 1), o = a * .13 - .02 + (b > .86 ? .1 : 0); ro.pon(x, y, z, r, fx, fy, fz, s, G.otoño ? [.7,.4,.15] : [mezcla(.40,.18,j)+o, mezcla(.56,.42,j)+o*.8, mezcla(.20,.17,j)+b*.04], [.35,.25,.18], f, .7 + a * .5); } } }
  L.forEach(t => t.fin());
}
const TIPOS_CASA = ['choza','casa','adobe','pagoda','bloque','rasca','fabrica','templo','torre','piramide','cupula','coloso_','jardin','arco','muro','bandera','ruina'];
function casaDe(p, x, i, n) {
  const e = p.ed, est = p.gente === 'jp' || p.L.gente === 'jp' ? 3 : p.estilo, b = est === 3 ? 'pagoda' : S.hum[x.c] < .3 && S.T[x.c] > 14 ? 'adobe' : est === 2 ? 'adobe' : 'casa'; if (e === 0) return 'choza'; if (e < 4) return e === 1 && i > n * .5 ? 'choza' : b;
  const a = hz(x.id, i); if (i % 7 === 5) return 'fabrica'; if (e >= 5 && i < n * (e === 6 ? .3 : .18)) return 'rasca'; if (i < n * .5) return 'bloque'; return a < .8 ? b : 'bloque';
}
function pasaCasas() {
  TIPOS_CASA.forEach(t => MOD[t].vacia()); const o = {}, oc = G.ocup = new Set(), so = G.solidos = [], rm = radioH(S.mar) + .06; const PAR = [[.86,.76,.62],[.80,.66,.52],[.90,.86,.78],[.88,.82,.74]];
  for (const x of S.ciudades) { const p = pueb(x.p), col = rgbDe(p), n = Math.round(lim(3 + Math.pow(x.pob, .72) * 1.05, 3, 58)), giro = hz(x.id, 1) * 6.283, em = x.templo ? 1.05 : .5; oc.add(x.c);
    const par = PAR[p.estilo], pon = (t, dx, dz, s, A = par, B = col, sy = s) => { enPlano(x.c, dx, dz, o); if (o.r < rm) return false; const a = giro + (Math.round(hz(x.id, dx * 100 | 0) * 4) * 1.5708), c = Math.cos(a), q = Math.sin(a); MOD[t].pon(o.x, o.y, o.z, o.r - .02, o.e[0]*c+o.n[0]*q, o.e[1]*c+o.n[1]*q, o.e[2]*c+o.n[2]*q, s, A, B, 0, 0, sy); if (t !== 'bandera') so.push([o.x, o.y, o.z, s * ({ templo: .95, piramide: 1.1, cupula: 1.05, arco: .2, fabrica: .55 }[t] || .36) + .07]); return true; };
    if (x.templo) pon('templo', 0, 0, .34 + x.templo * .13); else pon('bandera', 0, 0, .9);
    if (x.mar) { const a = giro + 2; for (let k = 0; k < 8; k++) if (pon({ torre: 'torre', cupula: 'cupula', piramide: 'piramide', coloso: 'coloso_', jardin: 'jardin', arco: 'arco' }[x.mar.f], Math.cos(a+k*.8)*1.5, Math.sin(a+k*.8)*1.5, .8)) break; }
    for (let i = 0; i < n; i++) { const a = giro + i * 2.39996, r = em + .335 * Math.sqrt(i + .6), t = casaDe(p, x, i, n), j = hz(x.id, i + 60), s = (t === 'choza' ? .8 : t === 'rasca' ? .42 + j * .2 : t === 'bloque' ? .5 : t === 'fabrica' ? .55 : .68) * (.85 + j * .3); pon(t, Math.cos(a) * r, Math.sin(a) * r, s, [par[0]*(.9+j*.16), par[1]*(.9+j*.16), par[2]*(.9+j*.16)], t === 'choza' ? [.62+j*.1,.5,.28] : hz(x.id, i + 90) < .6 ? col : [col[0]*.6+.25, col[1]*.6+.2, col[2]*.6+.18], t === 'rasca' ? s * (.8 + j) : s); }
    if (x.muro >= 1 && p.ed < 4) { const R = em + .335 * Math.sqrt(n) + .3, m = Math.round(R * 6.283 / .6); for (let i = 0; i < m; i++) { if (i % Math.ceil(m / 4) === 0) continue; const a = i / m * 6.283; enPlano(x.c, Math.cos(a)*R, Math.sin(a)*R, o); if (o.r < rm) continue; MOD.muro.pon(o.x, o.y, o.z, o.r - .05, o.e[0]*Math.cos(a)+o.n[0]*Math.sin(a), o.e[1]*Math.cos(a)+o.n[1]*Math.sin(a), o.e[2]*Math.cos(a)+o.n[2]*Math.sin(a), 1, par, col); so.push([o.x, o.y, o.z, .3]); } }
    if (R_ocupa(n) > 1) vecinos(x.c, j => oc.add(j)); }
  for (const u of S.ruinas || []) if (!esMar(u.c)) { for (let k = 0; k < 3; k++) { enPlano(u.c, (hz(u.c, k)-.5)*1.4, (hz(u.c, k+5)-.5)*1.4, o); MOD.ruina.pon(o.x, o.y, o.z, o.r, 1, k, .3, .9, [.5,.5,.5], [.5,.5,.5]); } }
  TIPOS_CASA.forEach(t => MOD[t].fin());
  // Los tres muros de Paradis
  const M = MOD.granmuro; M.vacia(); if (S.muros != null && !S.retumbar) for (const R of [4.2, 8.6, 13.6]) { const m = Math.round(R * 6.283 / 1.0); for (let i = 0; i < m; i++) { const a = i / m * 6.283; enPlano(S.muros, Math.cos(a)*R, Math.sin(a)*R, o); if (o.r < rm) continue; M.pon(o.x, o.y, o.z, o.r, o.e[0]*Math.cos(a)+o.n[0]*Math.sin(a), o.e[1]*Math.cos(a)+o.n[1]*Math.sin(a), o.e[2]*Math.cos(a)+o.n[2]*Math.sin(a), 1, [1,1,1], [1,1,1]); } } M.fin();
}
const R_ocupa = n => .5 + .335 * Math.sqrt(n);

// ─── Lo que se mueve ───
const _a = new V3(), _b = new V3(), _o = {};
function entre(c0, c, k) { _a.set(G.p[3*c0], G.p[3*c0+1], G.p[3*c0+2]); _b.set(G.p[3*c], G.p[3*c+1], G.p[3*c+2]); const f = _b.clone().sub(_a); _a.lerp(_b, k).normalize(); return [_a, f]; }
const suelo = (x, y, z, c) => { const i = celdaEn(x, y, z, c); return Math.max(radioEn(x, y, z, i), radioH(S.mar)); };
function pasaVivos(frac) {
  const t = S.t + frac, T = U.uT.value, cam = V.cam.position, lej = cam.length(), usadas = new Set(), lod = C.d > 190 ? 1 : 0;
  for (const m of S.manadas) {
    const [p, f] = entre(m.c0, m.c, lim((t - m.tm) / 6, 0, 1)); if (p.dot(cam) < 90) continue; const e = espec(m.e); if (!e) continue; const tr = tropaDe(e); if (!usadas.has(tr)) { tr.vacia(); usadas.add(tr); } const g = e.g, A = colA(g), B = colB(g), n = lod ? 1 : Math.min(5, 2 + Math.floor(m.n / 28)), mov = m.c !== m.c0 && t - m.tm < 6, s0 = (.34 + g.tam * .55) * (lod ? 1.7 : 1); if (f.lengthSq() < 1e-9) f.set(hz(m.id, 1)-.5, hz(m.id, 2)-.5, hz(m.id, 3)-.5);
    for (let k = 0; k < n; k++) { const h = hz(m.id, k), h2 = hz(m.id, k + 20), v = T * (.05 + h * .06) + h * 40; let dx = (h - .5) * 1.7 + Math.sin(v) * .3, dz = (h2 - .5) * 1.7 + Math.cos(v * .8) * .3, alto = 0, fx = f.x + Math.cos(v)*.006, fy = f.y, fz = f.z - Math.sin(v)*.006;
      if (g.medio === 'v') { const a = T * (.35 + h * .15) + h * 6.283; dx = Math.cos(a) * 1.3; dz = Math.sin(a) * 1.3; alto = 1.5 + h2 * 1.1 + Math.sin(T + h * 9) * .1; }
      const [e1, n1] = tangentes(p.x, p.y, p.z); let x = p.x+(e1[0]*dx+n1[0]*dz)*.01, y = p.y+(e1[1]*dx+n1[1]*dz)*.01, z = p.z+(e1[2]*dx+n1[2]*dz)*.01; const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
      if (g.medio === 'v') { const a = T * (.35 + h * .15) + h * 6.283; fx = -Math.sin(a)*e1[0]+Math.cos(a)*n1[0]; fy = -Math.sin(a)*e1[1]+Math.cos(a)*n1[1]; fz = -Math.sin(a)*e1[2]+Math.cos(a)*n1[2]; }
      const c = celdaEn(x, y, z, m.c); let r; if (g.medio === 'a') { if (!esMar(c)) continue; const sl = Math.sin(T * (.9 + h * .5) + h2 * 20); r = radioH(S.mar) - .34 + Math.max(0, sl) * .55 * s0; } else { r = Math.max(radioEn(x, y, z, c), radioH(S.mar) - .1) + alto; }
      tr.pon(x, y, z, r, fx, fy, fz, s0 * (.82 + h2 * .36), A, B, h * 6.3, g.medio === 'v' ? 7 : g.medio === 'a' ? 6 : mov ? 7 + g.vel * 5 : 1.6); } }
  // gente paseando cerca de la cámara
  G_GENTE.length = 0; const co = UI.pie?.con;
  if (lej < 175 && S.ciudades.length) { const L = S.ciudades.map(x => [G.p[3*x.c]*C.f.x + G.p[3*x.c+1]*C.f.y + G.p[3*x.c+2]*C.f.z, x]).filter(a => a[0] > .93).sort((a, b) => b[0] - a[0]).slice(0, 14);
    for (const [, x] of L) { const p = pueb(x.p), e = espec(p.esp); if (!e) continue; const tr = tropaDe(e); if (!usadas.has(tr)) { tr.vacia(); usadas.add(tr); } const n = lim(4 + x.pob * .14 | 0, 4, 20), R = R_ocupa(Math.round(lim(3 + Math.pow(x.pob, .72) * 1.05, 3, 58))) + .25, A = e.g.humano ? piel(x.id) : colA(e.g), B = e.g.humano ? rgbDe(p) : colB(e.g); for (let k = 0; k < n; k++) { const h = hz(x.id, k), v = (.05 + h * .05) * (k % 2 ? 1 : -1), q_ = co && co.x_ === x.id && co.k === k, T1 = q_ ? co.T : T, a = h * 6.283 + T1 * v * (UI.pie ? .7 : 1.6), r = R * (.35 + .75 * hz(x.id, k + 30)) + Math.sin(T1 * .3 + k) * .15; enPlano(x.c, Math.cos(a) * r, Math.sin(a) * r, _o); if (_o.r < radioH(S.mar)) continue; if (UI.pie?.sol) for (let w = 0; w < 2; w++) for (const s of UI.pie.sol) { const X = _o.x - s[0], Y = _o.y - s[1], Z = _o.z - s[2], q = Math.hypot(X, Y, Z) * _o.r; if (q < s[3] + .05 && q > 1e-5) { const f = (s[3] + .05) / q; _o.x = s[0] + X * f; _o.y = s[1] + Y * f; _o.z = s[2] + Z * f; } } const s = Math.sign(v), fx = -Math.sin(a) * s, fz = Math.cos(a) * s; if (UI.pie) G_GENTE.push({ x: _o.x, y: _o.y, z: _o.z, r: _o.r, x_: x.id, k, T: T1 }); if (q_) { const D = UI.pie.d; tr.pon(_o.x, _o.y, _o.z, _o.r, D.x - _o.x, D.y - _o.y, D.z - _o.z, e.g.humano ? .30 : .26 + e.g.tam * .1, e.g.humano ? piel(x.id + k) : A, B, 0, e.g.humano ? 0 : 1.4); continue; } tr.pon(_o.x, _o.y, _o.z, _o.r, _o.e[0]*fx+_o.n[0]*fz, _o.e[1]*fx+_o.n[1]*fz, _o.e[2]*fx+_o.n[2]*fz, e.g.humano ? .30 : .26 + e.g.tam * .1, e.g.humano ? piel(x.id + k) : A, B, h * 6, 8); } } }
  // caravanas, ejércitos y barcos
  for (const q of ['barco','vapor','carro']) MOD[q].vacia(); const ban = MOD.estand ||= new Tropa(MOD.bandera.geo, 64); ban.vacia();
  for (const u of S.unidades) { const p = pueb(u.p); if (!p) continue; const e = espec(p.esp), i = Math.min(u.cam.length - 1.001, u.i + frac * 1.1), a = u.cam[Math.floor(i)], b = u.cam[Math.floor(i) + 1] ?? a, [d, f] = entre(a, b, i % 1); if (d.dot(cam) < 95) continue; const c = celdaEn(d.x, d.y, d.z, a), col = rgbDe(p), gr = lod ? 1.7 : 1;
    if (esMar(c)) { MOD[p.ed >= 4 ? 'vapor' : 'barco'].pon(d.x, d.y, d.z, radioH(S.mar) - .02 + Math.sin(T * 1.6 + u.id) * .03, f.x, f.y, f.z, 1.15 * gr, col, col, 0, 0); continue; }
    const r = radioEn(d.x, d.y, d.z, c); if (u.tipo === 'caravana' || u.tipo === 'barco') { MOD.carro.pon(d.x, d.y, d.z, r, f.x, f.y, f.z, .9 * gr, col, col); continue; }
    if (u.tipo === 'colonos') MOD.carro.pon(d.x, d.y, d.z, r, f.x, f.y, f.z, .8 * gr, col, col); if (!e) continue; const tr = tropaDe(e); if (!usadas.has(tr)) { tr.vacia(); usadas.add(tr); } const n = u.tipo === 'ejercito' ? 12 : 4, F = f.clone().normalize(), L = new V3().crossVectors(d, F); if (u.tipo === 'ejercito') ban.pon(d.x, d.y, d.z, r, L.x, L.y, L.z, 1.05 * gr, col, col);
    for (let k = 0; k < n; k++) { const lx = ((k % 4) - 1.5) * .22, lz = -Math.floor(k / 4) * .26 - .2, x = d.x + (L.x*lx + F.x*lz) * .01, y = d.y + (L.y*lx + F.y*lz) * .01, z = d.z + (L.z*lx + F.z*lz) * .01, l = Math.hypot(x, y, z); tr.pon(x/l, y/l, z/l, suelo(x/l, y/l, z/l, c), f.x, f.y, f.z, (e.g.humano ? .34 : .3 + e.g.tam * .1) * gr, e.g.humano ? piel(u.id + k) : colA(e.g), e.g.humano ? col : colB(e.g), k, 10); } }
  for (const q of ['barco','vapor','carro']) MOD[q].fin(); ban.fin();
  for (const [id, tr] of tropas) { if (usadas.has(tr)) tr.fin(); else { tr.m.visible = false; if (performance.now() - tr.uso > 60000 || !G.mEsp.has(id)) { tr.quita(); tropas.delete(id); } } }
  pasaBestiasVista(frac, T);
  const bo = MOD.bola; bo.vacia(); if (S.bolas && !S.bolasPiedra) for (const b of S.bolas) if (!b.ok) { const P = dirCelda(b.c); bo.pon(...P, radioH(S.h[b.c]) + .5 + Math.sin(T * 1.5 + b.k) * .15, 1, .2, .3, lim(C.d * .013, .8, 3), [1.0,.62,.12], [1,1,1]); } bo.fin();
}
const PIELES = [[.93,.76,.62],[.85,.64,.48],[.70,.49,.35],[.53,.35,.25],[.96,.82,.70]]; const piel = i => PIELES[i * 7 % 5];
const COLB = { dragon: [[.72,.17,.13],[.95,.55,.18]], kraken: [[.62,.22,.40],[.90,.50,.55]], fenix: [[1,.45,.08],[1,.78,.25]], coloso: [[.50,.52,.50],[.30,.52,.22]], ballena: [[.42,.56,.76],[.88,.92,.96]], gusano: [[.78,.55,.38],[.60,.36,.30]], demonio: [[.16,.12,.18],[.45,.06,.14]], titan: [[.90,.70,.58],[.35,.24,.16]], colosal: [[.72,.27,.22],[.60,.20,.17]], gato: [[.93,.62,.28],[.98,.93,.84]], hidra: [[.22,.52,.42],[.80,.78,.42]], unicornio: [[.97,.95,.98],[.86,.52,.86]], hormiga: [[.42,.52,.30],[.78,.70,.42]] };
const COLBIJU = [[[.78,.66,.42],[.30,.32,.55]],[[.25,.38,.80],[.10,.14,.30]],[[.38,.60,.52],[.75,.35,.38]],[[.72,.25,.18],[.55,.42,.30]],[[.92,.90,.84],[.62,.55,.75]],[[.70,.86,.88],[.45,.65,.80]],[[.24,.48,.62],[.95,.62,.25]],[[.62,.42,.40],[.85,.70,.60]],[[.93,.45,.12],[.20,.10,.08]]];
function pasaBestiasVista(fr, T) {
  const us = new Set(); for (const b of S.bestias) { if (b.mont) continue; const B = BESTIAS[b.tipo], n = b.tipo === 'biju' ? 'biju' + b.colas : b.tipo, tr = MOD[n]; if (!us.has(tr)) { tr.vacia(); us.add(tr); } const [d, f] = entre(b.c0, b.c, suave(0, 1, fr) * .5 + fr * .5); if (b.c !== b.c0) b.f = [f.x, f.y, f.z]; const F = b.f || [hz(b.id,1)-.5, hz(b.id,2)-.5, hz(b.id,3)-.5]; const c = celdaEn(d.x, d.y, d.z, b.c), mv = b.c !== b.c0; let r = B.vuela ? suelo(d.x, d.y, d.z, c) + (b.tipo === 'ballena' ? 3.6 : b.tipo === 'dragon' && b.c === b.nido && !mv ? .1 : 2.4) + Math.sin(T * .8 + b.id) * .25 : B.mar ? radioH(S.mar) - .25 + Math.sin(T * .7 + b.id) * .2 : Math.max(radioEn(d.x, d.y, d.z, c), radioH(S.mar) - 1.2);
    const [A, Bb] = b.tipo === 'biju' ? COLBIJU[b.colas - 1] : COLB[b.tipo]; tr.pon(d.x, d.y, d.z, r, ...F, B.tam * lim(C.d * .012, 1, 1.9), A, Bb, b.id % 7, b.tipo === 'ballena' ? 1.1 : B.vuela ? 4.2 : mv ? 5.5 : 1.4); b._d = [d.x, d.y, d.z, r + B.tam]; }
  for (const n of [...Object.keys(BESTIAS).filter(k => k !== 'biju'), 1,2,3,4,5,6,7,8,9].map(k => typeof k === 'number' ? 'biju' + k : k)) { const tr = MOD[n]; if (us.has(tr)) tr.fin(); else tr.m.visible = false; }
}
