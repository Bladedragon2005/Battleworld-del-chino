'use strict';
// ───────── El mundo: malla geodésica, placas, clima, ríos ─────────
function creaMalla() {
  const f = G.f, t = (1 + Math.sqrt(5)) / 2;
  const V = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]];
  const F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const pos = [], tri = [], mapa = new Map();
  const vert = (x, y, z) => {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const k = Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4);
    let i = mapa.get(k); if (i === undefined) { i = pos.length / 3; pos.push(x, y, z); mapa.set(k, i); } return i;
  };
  for (const [a, b, c] of F) {
    const A = V[a], B = V[b], C = V[c], id = [];
    for (let i = 0; i <= f; i++) { id.push([]); for (let j = 0; j <= f - i; j++) { const k = f - i - j; id[i].push(vert(A[0]*k + B[0]*i + C[0]*j, A[1]*k + B[1]*i + C[1]*j, A[2]*k + B[2]*i + C[2]*j)); } }
    for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) { tri.push(id[i][j], id[i+1][j], id[i][j+1]); if (j < f - i - 1) tri.push(id[i+1][j], id[i+1][j+1], id[i][j+1]); }
  }
  const N = pos.length / 3; G.N = N; G.p = new Float32Array(pos); G.tri = new Uint32Array(tri);
  const con = Array.from({ length: N }, () => new Set());
  for (let i = 0; i < tri.length; i += 3) { const [a, b, c] = [tri[i], tri[i+1], tri[i+2]]; con[a].add(b).add(c); con[b].add(a).add(c); con[c].add(a).add(b); }
  G.nv = new Int32Array(N * 6).fill(-1); G.gr = new Uint8Array(N);
  const P = G.p;
  for (let i = 0; i < N; i++) {
    const [e1, e2] = tangentes(P[3*i], P[3*i+1], P[3*i+2]);
    const l = [...con[i]].map(j => { const dx = P[3*j]-P[3*i], dy = P[3*j+1]-P[3*i+1], dz = P[3*j+2]-P[3*i+2]; return [Math.atan2(dx*e2[0]+dy*e2[1]+dz*e2[2], dx*e1[0]+dy*e1[1]+dz*e1[2]), j]; }).sort((a, b) => a[0] - b[0]);
    G.gr[i] = l.length; l.forEach((q, k) => G.nv[6*i+k] = q[1]);
  }
}
// Base tangente: este y norte
function tangentes(x, y, z) {
  let ex = z, ez = -x, l = Math.hypot(ex, ez); if (l < 1e-6) { ex = 1; ez = 0; l = 1; } ex /= l; ez /= l;
  return [[ex, 0, ez], [y*ez, z*ex - x*ez, -y*ex]];
}
const dirCelda = i => [G.p[3*i], G.p[3*i+1], G.p[3*i+2]];
const punto = (i, j) => G.p[3*i]*G.p[3*j] + G.p[3*i+1]*G.p[3*j+1] + G.p[3*i+2]*G.p[3*j+2];
const dist = (i, j) => Math.acos(lim(punto(i, j), -1, 1)) * G.f * .87; // en casillas, aprox.
const esMar = i => S.h[i] < S.mar;
const radioH = h => G.R + (h > 0 ? h * 8.5 : h * 6);
function vecinos(i, fn) { for (let k = 0, n = G.gr[i]; k < n; k++) fn(G.nv[6*i+k]); }
function celdaEn(x, y, z, desde = 0) {
  const P = G.p; let i = desde, d = P[3*i]*x + P[3*i+1]*y + P[3*i+2]*z;
  for (;;) { let m = i; for (let k = 0, n = G.gr[i]; k < n; k++) { const j = G.nv[6*i+k], e = P[3*j]*x + P[3*j+1]*y + P[3*j+2]*z; if (e > d) { d = e; m = j; } } if (m === i) return i; i = m; }
}
// Radio exacto de la malla del terreno en una dirección
function radioEn(x, y, z, c) {
  const P = G.p, n = G.gr[c], rc = radioH(S.h[c]);
  const ax = P[3*c], ay = P[3*c+1], az_ = P[3*c+2];
  for (let k = 0; k < n; k++) {
    const i = G.nv[6*c+k], j = G.nv[6*c+(k+1)%n];
    const bx = P[3*i], by = P[3*i+1], bz = P[3*i+2], cx = P[3*j], cy = P[3*j+1], cz = P[3*j+2];
    const D = ax*(by*cz-bz*cy) - ay*(bx*cz-bz*cx) + az_*(bx*cy-by*cx);
    const u = (x*(by*cz-bz*cy) - y*(bx*cz-bz*cx) + z*(bx*cy-by*cx)) / D;
    const v = (ax*(y*cz-z*cy) - ay*(x*cz-z*cx) + az_*(x*cy-y*cx)) / D;
    const w = (ax*(by*z-bz*y) - ay*(bx*z-bz*x) + az_*(bx*y-by*x)) / D;
    if (u > -1e-3 && v > -1e-3 && w > -1e-3) return 1 / (u/rc + v/radioH(S.h[i]) + w/radioH(S.h[j]));
  }
  return rc;
}
function enRadio(c, r) { // celdas a menos de r casillas: [[celda, distancia]]
  const v = new Set([c]), l = [[c, 0]];
  for (let q = 0; q < l.length; q++) vecinos(l[q][0], j => { if (!v.has(j)) { v.add(j); const d = dist(c, j); if (d <= r) l.push([j, d]); } });
  return l;
}

function creaMundo(nombre, mundo = 'original') {
  const sem = semillaDe(nombre), M = MUNDOS[mundo];
  if (!G.p) creaMalla();
  const N = G.N, P = G.p;
  S = {
    version: 1, nombre, mundo, sem, r: sem, t: 0, mar: 0, clima: 0, co2: 0, dia: .3,
    h: new Float32Array(N), T: new Float32Array(N), hum: new Float32Array(N), veg: new Float32Array(N),
    lluvia: new Float32Array(N), fuego: new Float32Array(N), lava: new Float32Array(N), ceniza: new Float32Array(N),
    dueno: new Int32Array(N).fill(-1), cult: new Float32Array(N),
    especies: [], manadas: [], pueblos: [], ciudades: [], unidades: [], guerras: [], cronica: [], actos: [],
    ids: 1, fe: 60, volcanes: [], plegarias: [], bestias: [], caminos: [], record: { muertes: 0, milagros: 0, desastres: 0 }, puntos: []
  };
  Ruido.siembra(sem);
  G.rio = null;
  if (M.tierra) alturasDe(M); else placas();
  calculaViento(); calculaClima(true); calculaRios();
  for (let i = 0; i < N; i++) S.veg[i] = vegIdeal(i) * azr(.2, .7) * (M.vida ? 1 : 1.3);
  if (M.volcanes) for (const [a, b] of M.volcanes) S.volcanes.push({ c: celdaLL(a, b, true), prox: 60 + azi(500) });
  else for (let k = 0; k < 3; k++) { let m = -1, c = 0; for (let q = 0; q < 400; q++) { const i = azi(N), v = S.h[i]; if (v > m && !S.volcanes.some(o => dist(o.c, i) < 14)) { m = v; c = i; } } S.volcanes.push({ c, prox: 150 + azi(700) }); }
}
function placas() { // placas tectónicas
  const N = G.N, P = G.p;
  const nP = 12 + azi(6), placa = new Int8Array(N).fill(-1), frente = [], pl = [];
  for (let k = 0; k < nP; k++) { const c = azi(N); if (placa[c] >= 0) { k--; continue; } placa[c] = k; frente.push(c); pl.push({ cont: k < nP * .45, eje: [gauss(), gauss(), gauss()] }); }
  while (frente.length) { const q = azi(frente.length), c = frente[q]; const l = []; vecinos(c, j => placa[j] < 0 && l.push(j)); if (!l.length) { frente[q] = frente[frente.length-1]; frente.pop(); continue; } const j = elige(l); placa[j] = placa[c]; frente.push(j); }
  const h = S.h, est = new Float32Array(N), cola = [], dd = new Int16Array(N).fill(99);
  for (let i = 0; i < N; i++) {
    h[i] = pl[placa[i]].cont ? .32 : -.42; let s = 0, b = 0;
    vecinos(i, j => { if (placa[j] !== placa[i]) { b++; const a = pl[placa[i]].eje, o = pl[placa[j]].eje, e = [a[0]-o[0], a[1]-o[1], a[2]-o[2]], x = P[3*i], y = P[3*i+1], z = P[3*i+2]; const v = [e[1]*z-e[2]*y, e[2]*x-e[0]*z, e[0]*y-e[1]*x]; s += (v[0]*(P[3*j]-x) + v[1]*(P[3*j+1]-y) + v[2]*(P[3*j+2]-z)) * G.f; } });
    if (b) { est[i] = lim(s / b, -1.2, 1.2); dd[i] = 0; cola.push(i); }
  }
  for (let q = 0; q < cola.length; q++) { const i = cola[q]; if (dd[i] > 11) continue; vecinos(i, j => { if (dd[j] > dd[i] + 1) { dd[j] = dd[i] + 1; est[j] = est[i]; cola.push(j); } }); }
  difunde(h, 7);
  difunde(est, 3);
  for (let i = 0; i < N; i++) {
    const x = P[3*i], y = P[3*i+1], z = P[3*i+2], d = dd[i];
    const q = Ruido.fbm(x*1.7+5, y*1.7, z*1.7, 6), cr = 1 - Math.abs(Ruido.fbm(x*5, y*5+9, z*5, 4)) * 3.2;
    h[i] += q * 1.15 + (d < 12 ? est[i] * Math.exp(-d / 3.2) * (.55 + .5 * cr) : 0) + Math.max(0, cr) * .1 * (h[i] > 0 ? 1 : .3);
  }
  const orden = Float32Array.from(h).sort(), corte = orden[Math.floor(N * azr(.6, .67))], mx = orden[N-1] - corte, mn = corte - orden[0];
  for (let i = 0; i < N; i++) { const e = h[i] - corte; h[i] = e > 0 ? Math.pow(e / mx, 1.35) * 1.0 + .012 : -Math.pow(-e / mn, .8) - .012; }
  difunde(h, 1, .35);
}
function difunde(a, veces, k = .6) {
  const b = new Float32Array(a.length);
  while (veces--) { for (let i = 0; i < a.length; i++) { let s = 0; const n = G.gr[i]; for (let q = 0; q < n; q++) s += a[G.nv[6*i+q]]; b[i] = mezcla(a[i], s / n, k); } a.set(b); }
}
function calculaViento() { // de qué vecino llega el viento
  const N = G.N, P = G.p; G.bar = new Int32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const x = P[3*i], y = P[3*i+1], z = P[3*i+2], [e, n] = tangentes(x, y, z), la = Math.abs(y), sg = Math.sign(y) || 1;
    const u = la < .5 ? -1 : la < .87 ? 1 : -1, v = (la < .5 ? -.4 : la < .87 ? .35 : -.4) * sg;
    const w = [e[0]*u + n[0]*v, e[1]*u + n[1]*v, e[2]*u + n[2]*v]; let a = -9, b = -9, A = i, B = i;
    vecinos(i, j => { const d = -(w[0]*(P[3*j]-x) + w[1]*(P[3*j+1]-y) + w[2]*(P[3*j+2]-z)); if (d > a) { b = a; B = A; a = d; A = j; } else if (d > b) { b = d; B = j; } });
    G.bar[2*i] = A; G.bar[2*i+1] = B;
  }
}
function calculaClima(todo) {
  const N = G.N, P = G.p, h = S.h, T = S.T;
  for (let i = 0; i < N; i++) { const y = Math.abs(P[3*i+1]); T[i] = 31 - 47 * Math.pow(y, 2.1) - Math.max(0, h[i] - S.mar) * 34 + Ruido.n3(P[3*i]*3, P[3*i+1]*3+4, P[3*i+2]*3) * 7 + S.clima + S.co2; }
  const M = MUNDOS[S.mundo]; if (M.frio) for (let i = 0; i < N; i++) T[i] += M.frio(...latlon(i));
  if (!todo) return;
  let m = new Float32Array(N), q = new Float32Array(N);
  for (let i = 0; i < N; i++) m[i] = esMar(i) ? 1 : .3;
  for (let k = 0; k < 34; k++) {
    for (let i = 0; i < N; i++) {
      if (h[i] < S.mar) { q[i] = lim(.55 + T[i] * .018, .3, 1); continue; }
      const a = G.bar[2*i], b = G.bar[2*i+1], u = m[a] * .62 + m[b] * .38, s = Math.max(0, h[i] - (h[a] + h[b]) / 2);
      q[i] = Math.max(0, u * (.984 - s * 1.5) + S.veg[i] * .004);
    }
    [m, q] = [q, m];
  }
  difunde(m, 3);
  for (let i = 0; i < N; i++) { const y = Math.abs(P[3*i+1]); const banda = .28 * Math.exp(-Math.pow(y / .17, 2)) - .3 * Math.exp(-Math.pow((y - .43) / .13, 2)) + .1 * Math.exp(-Math.pow((y - .8) / .15, 2)); S.hum[i] = lim(m[i] * .92 + .06 + banda + Ruido.n3(P[3*i]*4+3, P[3*i+1]*4, P[3*i+2]*4) * .22 + (M.seco ? M.seco(...latlon(i)) : 0), .02, 1); }
}
function vegIdeal(i) {
  if (S.h[i] < S.mar) return 0; const t = S.T[i];
  return lim((S.hum[i] + S.lluvia[i] + (G.rio && G.rio[i] ? .22 : 0)) * 1.45 - .2, 0, 1) * suave(-9, 6, t) * (1 - suave(33, 46, t)) * (1 - suave(.45, .8, S.h[i])) * (1 - lim(S.lava[i], 0, 1));
}
function calculaRios() {
  const N = G.N, h = S.h, vis = new Uint8Array(N), M = new Monton(), baja = new Int32Array(N).fill(-1), orden = [];
  for (let i = 0; i < N; i++) if (h[i] < S.mar) { vis[i] = 1; let costa = false; vecinos(i, j => { if (h[j] >= S.mar) costa = true; }); if (costa) M.mete(h[i], i); }
  while (M.n) { const i = M.saca(), k = M.ultima; vecinos(i, j => { if (!vis[j]) { vis[j] = 1; baja[j] = i; orden.push(j); M.mete(Math.max(k, h[j]) + 1e-5, j); } }); }
  const fl = new Float32Array(N); G.rio = new Float32Array(N); G.baja = baja;
  for (let q = orden.length - 1; q >= 0; q--) { const i = orden[q]; fl[i] += Math.max(0, S.hum[i] - .2) * (S.T[i] > -8 ? 1 : .1); if (baja[i] >= 0) fl[baja[i]] += fl[i]; }
  for (let i = 0; i < N; i++) if (h[i] >= S.mar && fl[i] > 8) G.rio[i] = fl[i];
  G.riosSucios = true;
}
const BIOMAS = { mar: 'mar', costa: 'aguas someras', hielo: 'hielo', nieve: 'cumbres nevadas', roca: 'alta montaña', tundra: 'tundra', taiga: 'bosque boreal', bosque: 'bosque', pradera: 'pradera', estepa: 'estepa', desierto: 'desierto', sabana: 'sabana', selva: 'selva' };
function bioma(i) {
  const h = S.h[i] - S.mar, t = S.T[i], w = S.hum[i] + S.lluvia[i];
  if (h < 0) return t < -11 ? 'hielo' : h > -.08 ? 'costa' : 'mar';
  if (t < -11) return h > .3 ? 'nieve' : 'hielo'; if (h > .52) return 'roca'; if (t < -1) return 'tundra';
  if (t < 8) return w > .42 ? 'taiga' : 'estepa'; if (w < .23) return 'desierto';
  if (t > 22) return w > .62 ? 'selva' : 'sabana'; return w > .5 ? 'bosque' : w > .33 ? 'pradera' : 'estepa';
}
// Un año de naturaleza: cada celda se revisa una vez cada 8 años
function pasoNaturaleza() {
  const N = G.N, k0 = S.t % 8, { veg, lluvia, fuego, lava, ceniza } = S;
  for (let i = k0; i < N; i += 8) {
    if (S.h[i] < S.mar) { if (veg[i]) veg[i] = 0; continue; }
    const id = vegIdeal(i) * (S.cult[i] > .3 ? .35 : 1); veg[i] += (id - veg[i]) * (id > veg[i] ? .16 + ceniza[i] * .2 : .3);
    if (lluvia[i]) lluvia[i] = Math.abs(lluvia[i]) < .02 ? 0 : lluvia[i] * .8;
    if (ceniza[i]) ceniza[i] = ceniza[i] < .02 ? 0 : ceniza[i] * .82;
    if (lava[i]) { lava[i] = lava[i] < .03 ? 0 : lava[i] * .6; ceniza[i] = Math.max(ceniza[i], .9 * lava[i]); }
  }
  if (G.fuegos?.size) for (const i of [...G.fuegos]) {
    fuego[i] -= .3; veg[i] *= .4; ceniza[i] = 1;
    if (fuego[i] <= 0) { fuego[i] = 0; G.fuegos.delete(i); }
    else vecinos(i, j => { if (!fuego[j] && veg[j] > .35 && S.hum[j] + lluvia[j] < .75 && prob(.24)) prende(j); });
  }
  if (S.t % 10 === 0) G.capaSucia = true;
}
function prende(i) { if (esMar(i) || S.veg[i] < .1) return; (G.fuegos ||= new Set()).add(i); S.fuego[i] = 1; G.capaSucia = true; }
