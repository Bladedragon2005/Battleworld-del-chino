'use strict';
// ───────── Idiomas inventados: cada pueblo tiene fonética, léxico y derivas ─────────
const CONS = ['p','t','k','b','d','g','m','n','s','l','r','v','f','z','sh','ch','h','y','j','kh','th','ñ'];
const VOCS = [['a','i','u'],['a','e','i','o'],['a','e','i','o','u'],['a','o','u'],['a','e','o'],['a','i','o','ü']];
const FINES = [[''],['','n','r'],['','k','t','m'],['','s','l','n'],['','r','sh','k'],['','n','m','l','r']];
function creaLengua() {
  const c = []; while (c.length < 8) { const x = CONS[Math.floor(Math.pow(az(), 1.4) * CONS.length)]; if (!c.includes(x)) c.push(x); }
  return { c, v: elige(VOCS), f: elige(FINES), pre: prob(.4), dob: prob(.18), ap: prob(.15), lex: {} };
}
function silaba(L, fin) { return elige(L.c) + (L.dob && prob(.3) ? elige(L.v) + elige(L.v) : elige(L.v)) + (fin || prob(.18) ? elige(L.f) : ''); }
function palabra(L, idea, n) {
  if (L.lex[idea]) return L.lex[idea];
  let w, k = 0; do { w = ''; const m = n || (prob(.35) ? 1 : 2); for (let i = 0; i < m; i++) w += silaba(L, i === m - 1); } while (k++ < 20 && (w.length < 2 || Object.values(L.lex).includes(w) || /puta|caca|pene|culo|mierd|nazi|puto|polla|kaka|teta|pis$/.test(w)));
  return L.lex[idea] = w;
}
function une(a, b) { const x = a.at(-1), y = b[0]; if (x === y) return a + b.slice(1); if (/[aeiouü]/.test(x) && /[aeiouü]/.test(y)) return a.slice(0, -1) + b; return a + b; }
const compon = (L, a, b) => { const A = palabra(L, a), B = palabra(L, b, 1); return Mayus(L.pre ? une(B, A) : L.ap ? A + "'" + B : une(A, B)); };
const DERIVAS = [['p','b'],['t','d'],['k','g'],['k','j'],['s','sh'],['sh','s'],['a','e'],['o','u'],['u','o'],['f','h'],['l','r'],['r','l'],['b','v'],['ch','sh'],['i','e'],['d','th'],['z','s'],['g','kh']];
function deriva(L) { // una lengua hija: mismas raíces, sonidos cambiados
  const H = { c: [...L.c], v: [...L.v], f: [...L.f], pre: L.pre, dob: L.dob, ap: L.ap, lex: {} }, usadas = [];
  while (usadas.length < 3) { const d = elige(DERIVAS); if (!usadas.includes(d)) usadas.push(d); }
  const cam = w => { for (const [a, b] of usadas) w = w.split(a).join(b); return w; };
  for (const k in L.lex) H.lex[k] = cam(L.lex[k]);
  H.c = H.c.map(cam); H.cambios = usadas.map(d => d[0] + ' → ' + d[1]); return H;
}
const NOMBRES = { jp: [['Asuka','a'],['Ren','o'],['Haru','o'],['Yuki','a'],['Kaito','o'],['Mei','a'],['Riku','o'],['Aoi','a'],['Hana','a'],['Tōma','o'],['Kiyo','a'],['Rin','a'],['Daichi','o'],['Emi','a'],['Shin','o'],['Nao','a'],['Genta','o'],['Sayuri','a'],['Takumi','o'],['Chiyo','a']],
  eu: [['Marco','o'],['Elena','a'],['Bruna','a'],['Darío','o'],['Lisa','a'],['Tomás','o'],['Vera','a'],['Nico','o'],['Greta','a'],['Hugo','o'],['Ada','a'],['Leo','o'],['Nora','a'],['Iván','o'],['Clara','a'],['Otto','o'],['Inés','a'],['Félix','o'],['Berta','a'],['Simón','o']],
  fan: [['Aldric','o'],['Mirelle','a'],['Corvo','o'],['Selene','a'],['Fanzel','o'],['Rouna','a'],['Lucan','o'],['Vessa','a'],['Thane','o'],['Elsie','a'],['Gordo','o'],['Nerine','a'],['Balto','o'],['Sorrel','a'],['Yorick','o'],['Petra','a'],['Bruno','o'],['Ilsa','a']] };
function persona(L) { if (L.gente) { const [n, g] = elige(NOMBRES[L.gente]); return { n, g }; } const g = prob(.5) ? 'a' : 'o'; let w = silaba(L) + silaba(L, true); if (w.length < 4) w += elige(L.v); return { n: Mayus(w), g }; }
function lugarDe(i) { // qué ve quien funda una ciudad aquí
  let mar = false, monte = S.h[i] - S.mar > .3; vecinos(i, j => { if (esMar(j)) mar = true; if (S.h[j] - S.mar > .38) monte = true; });
  if (G.rio[i]) return 'río'; if (S.lava[i] || S.volcanes.some(v => dist(v.c, i) < 4)) return 'fuego'; if (mar) return 'mar'; if (monte) return 'monte';
  const b = bioma(i); return { taiga: 'pino', bosque: 'bosque', selva: 'bosque', desierto: 'arena', tundra: 'nieve', hielo: 'nieve', nieve: 'nieve', roca: 'piedra', sabana: 'sol' }[b] || 'hierba';
}
const REMATE = { ciudad: 'ciudad', casa: 'casa', nuevo: 'nueva', padre: 'de los padres', puerto: 'puerto', luz: 'luz', madre: 'madre', dos: 'segunda' };
const ESP = { 'río': ['Vado','Ribera','Puente','Molino'], mar: ['Puerto','Cala','Faro','Bahía'], monte: ['Alto','Peña','Cumbre','Paso'], bosque: ['Soto','Robledal','Claro','Arboleda'], pino: ['Pinar','Leñera','Soto'], arena: ['Oasis','Pozo','Duna'], nieve: ['Refugio','Helada','Ventisca'], piedra: ['Cantera','Peñón','Roca'], sol: ['Mirador','Solana','Llano'], hierba: ['Villa','Prado','Campo'], fuego: ['Fragua','Ceniza','Caldera'] };
const ESPB = ['Viejo','Sereno','del Alba','de la Luna','Perdido','del Eco','de los Cuervos','Alegre','del Hierro','Sin Nombre','de Arriba','de Abajo','del Zorro','Dormido','de la Sal','del Trueno','de las Velas','Torcido','del Pan','de Nadie','Blanco','de los Gatos','del Regreso','Hondo'];
function nombraLugar(L, i) {
  if (L.gente) { const us = new Set(S.ciudades.map(c => c.n)), l = lugarDe(i); for (const n of L.mas || []) if (!us.has(n) && !(S.ruinas || []).some(r => r.n === n)) return { n, sig: '' };
    for (let k = 0; k < 40; k++) { let n; if (L.gente === 'jp') { const s = () => elige(['ka','ki','ku','sa','shi','su','ta','to','na','ni','no','ha','hi','ma','mi','mo','ya','yu','ra','ri','wa','go','da','ze','do']); n = Mayus(s() + s() + (prob(.4) ? s() : '') + ({ 'río': 'gawa', mar: 'hama', monte: 'yama', bosque: 'mori', arena: 'suna', nieve: 'yuki' }[l] || elige(['mura','no','saki','machi']))); } else n = elige(ESP[l] || ESP.hierba) + ' ' + elige(ESPB); if (!us.has(n)) return { n: n.replace(/^(Cala|Bahía|Ribera|Peña|Cumbre|Arboleda|Duna|Helada|Ventisca|Cantera|Roca|Solana|Villa|Fragua|Ceniza|Caldera|Leñera) (Viej|Seren|Perdid|Dormid|Torcid|Blanc|Hond)o/, '$1 $2a'), sig: '' }; } }
  const a = lugarDe(i), usados = new Set(S.ciudades.map(c => c.n));
  for (let k = 0; k < 12; k++) { const b = k < 1 ? 'ciudad' : elige(Object.keys(REMATE)); const n = compon(L, a, b); if (!usados.has(n)) return { n, sig: `«${a}» + «${REMATE[b]}»` }; }
  const p = persona(L); return { n: une(p.n, palabra(L, 'ciudad', 1)), sig: `por ${p.n}, a quien nadie recuerda` };
}
