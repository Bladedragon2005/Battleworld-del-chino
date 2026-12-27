'use strict';
// ───────── Núcleo: azar con semilla, ruido y utilidades ─────────
// S es todo el estado del mundo (se guarda tal cual). G es lo que se calcula a partir de él.
let S = null;
const G = { f: 60, R: 100 };

function semillaDe(txt) { let h = 2166136261; for (const c of String(txt)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function creaAzar(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Azar del mundo: avanza con S.r, de modo que una partida guardada sigue igual.
function az() { S.r = (S.r + 0x6D2B79F5) | 0; let s = S.r, t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const azr = (a, b) => a + (b - a) * az();
const azi = n => Math.floor(az() * n);
const elige = a => a[azi(a.length)];
// Como elige, pero sin repetir la misma frase hasta agotar la lista
function di(l) { const u = (G.usado ||= {})[l[0].slice(0, 24)] ||= []; let q = l.map((_, i) => i).filter(i => !u.includes(i)); if (!q.length) { u.splice(0, u.length - 1); q = l.map((_, i) => i).filter(i => !u.includes(i)); } const i = elige(q); u.push(i); return l[i]; }
const prob = p => az() < p;
const gauss = () => (az() + az() + az() + az() - 2);
const lim = (x, a, b) => x < a ? a : x > b ? b : x;
const mezcla = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const Mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
const num = n => Math.round(n).toLocaleString('es-ES');

// Ruido de gradiente en 3D
const Ruido = (() => {
  const p = new Uint8Array(512);
  const g = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
  const fd = t => t * t * t * (t * (t * 6 - 15) + 10);
  function siembra(s) { const r = creaAzar(s), a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) p[i] = a[i & 255]; }
  function n3(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
    const u = fd(x), v = fd(y), w = fd(z), a = X & 255, b = Y & 255, c = Z & 255;
    const d = (i, j, k) => { const q = g[p[p[p[(a + i) & 255] + ((b + j) & 255)] + ((c + k) & 255)] % 12]; return q[0] * (x - i) + q[1] * (y - j) + q[2] * (z - k); };
    const l = mezcla;
    return l(l(l(d(0,0,0), d(1,0,0), u), l(d(0,1,0), d(1,1,0), u), v), l(l(d(0,0,1), d(1,0,1), u), l(d(0,1,1), d(1,1,1), u), v), w);
  }
  function fbm(x, y, z, o = 5) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * n3(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; a *= .5; } return s; }
  return { siembra, n3, fbm };
})();

// Montículo binario mínimo de pares (clave, valor)
class Monton {
  constructor() { this.k = []; this.v = []; }
  get n() { return this.k.length; }
  mete(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }
  saca() {
    const K = this.k, V = this.v, r = V[0]; this.ultima = K[0]; const k = K.pop(), v = V.pop(), n = K.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; }
    return r;
  }
}
