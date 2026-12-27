'use strict';
// ───────── Mandamientos, memoria del mundo y hazañas ─────────

// ─── Mandamientos: el teléfono escacharrado más largo del mundo ───
// S.mandatos = [{ id, t, x, v: [{ p, x, h: [[año, texto, quéPasó]] }] }]. Cada pueblo guarda su copia y vive según lo que ponga en ella.
TITULOS.palabra = 'Quien Habla sin Boca';
VERS.palabra = ['habló una voz sin boca, y cada cual entendió lo que ya pensaba', 'se oyó una ley en todas partes a la vez, y hubo que buscar a alguien que supiera escribir', 'el cielo dijo algo muy claro, y por eso lo apuntamos tres personas distintas'];

const CAMBIOS = { no: ['ya no','casi no'], siempre: ['a veces','los jueves','siempre que se pueda'], nunca: ['casi nunca','nunca antes de comer','de vez en cuando'], amad: ['armad','amasad'], ama: ['arma','amasa'], amar: ['armar','amasar'], amaos: ['armaos','amasaos'], amor: ['arroz','tambor','sudor'], paz: ['pez','pan'], pan: ['plan','pavo'], vecino: ['becerro','pepino'], vecinos: ['pepinos','becerros','cochinos'], dios: ['dos','adiós'], guerra: ['sierra','tierra'], matar: ['atar','maquillar'], mates: ['ates','mires'], matéis: ['atéis'], comer: ['correr','coser'], comed: ['coged','corred'], robar: ['rodar','rogar'], robes: ['rondes','ruedes'], robéis: ['rodéis','roguéis'], mentir: ['sentir','mentar'], mientas: ['sientas'], todos: ['los que quepan','todos menos tres','tordos'], cielo: ['suelo','ciervo'], agua: ['abuela','aguja'], fuego: ['juego','huevo'], sed: ['seda'], buenos: ['bueyes','buenos días'], respeta: ['recuesta','receta'], respetad: ['recostad'], padre: ['padrón','pastor'], madre: ['madera'], animales: ['animales pequeños','canales'], gatos: ['patos','gatos enormes'], gato: ['pato','gato enorme'], perros: ['puerros','cerros'], perro: ['puerro','cerro'], casa: ['caza','capa'], trabajo: ['atajo','trabajo ajeno'], trabajad: ['trasnochad'], mar: ['bar','mal'], sol: ['sal','col'], luna: ['tuna','lana'], hijo: ['higo','hijo mayor'], hijos: ['higos'], muerte: ['suerte','puerta'], vida: ['bebida','viga'], ayuda: ['ayuna','ayuda a distancia'], ayudad: ['ayunad'], ayudaos: ['ayunad'], hermano: ['ermitaño','hermano del medio'], hermanos: ['ermitaños'], corazón: ['calzón','corazón de alcachofa'], verdad: ['verdura','mitad'], miedo: ['medio'], plantad: ['plantaos','pintad'], planta: ['pinta','plancha'], árboles: ['árbitros','albañiles'], árbol: ['árbitro'], barcos: ['barrios','charcos'], barco: ['barro','charco'], conquistad: ['conquistad con dulzura','consultad'], pueblos: ['muebles','pueblos pequeños'], mundo: ['mudo','mundo, o parte,'], cuidad: ['ciudad','cuidado con'], rezad: ['regad','rizad'], reza: ['riza'], construid: ['constipad'], templos: ['tiempos','ejemplos'], templo: ['ejemplo'], noche: ['coche','leche'], día: ['tía'], queso: ['beso','queso curado'], leed: ['reed','lloved'], libros: ['limones','litros'], pensad: ['prensad','peinad'], felices: ['perdices','felinos'], bailad: ['bajad','bailad sentados'], dormid: ['dorad'], pobres: ['potros','cobres'], ricos: ['rizos'], rey: ['buey'], reyes: ['bueyes'], mundos: ['mudos'], luchad: ['duchaos'], perdonad: ['perdonad, pero apuntadlo,'], compartid: ['compadeced','competid'], enemigos: ['encinas','enemigos de lejos'], enemigo: ['enebro'], montañas: ['castañas'], ríos: ['tíos'], bosque: ['bizcocho'], bosques: ['bizcochos'] };
const COLAS = ['excepto los martes','si no llueve','con sombrero','y lavaos los pies','dijo, o algo así','en silencio','pero sin pasarse','los días impares','mirando al norte','y llevad postre','(aquí hay una mancha)','salvo que venga visita','tres veces','y no se lo contéis a los de al lado','según mi cuñado','previo pago','y que conste','hasta que se pase','en ayunas','con testigos'];
const MALSON = /puta|puto|caca|pene\b|culo|mierd|nazi|polla|teta|coñ|joder|viola|marica|zorra|negro|moro|gitan|jud[ií]o/i;
const limpiaPal = x => x.toLowerCase().replace(/[^a-záéíóúñü]/g, '');
// v.q recuerda lo ya tocado, para que la frase siga siendo legible: ninguna palabra nueva se vuelve a romper, dos coletillas como mucho y una letra bailada.
function deforma(v) { // una copia más, un error más: devuelve [texto, quéPasó, notas]
  const q = { toc: { ...v.q?.toc }, let: v.q?.let || 0 }, t = v.x; for (let k = 0; k < 6; k++) { const r = deforma1(t, q); if (r && r[0] !== t && r[0].length < 165 && !(MALSON.test(r[0]) && !MALSON.test(t))) return [r[0], r[1], r[2] || q]; } return [t, null, q];
}
const marcaTocada = (q, nu, de) => { const l = nu.split(' '), n = { ...q, toc: { ...q.toc } }; for (const w of l) n.toc[limpiaPal(w)] = l.length > 1 ? '' : de; return n; };
function cambiaPal(w, i, nu) { const fin = w[i].match(/[^a-záéíóúñü]*$/i)[0], ini = w[i].match(/^[^a-záéíóúñü]*/i)[0], may = /^[A-ZÁÉÍÓÚÑ]/.test(w[i].slice(ini.length)); const c = [...w]; c[i] = ini + (may ? Mayus(nu) : nu) + fin; return c.join(' '); }
function deforma1(t, q) {
  const w = t.split(' '), r = az(), cs = COLAS.filter(c => t.includes(', ' + c));
  if (r < .5) { const l = w.map((x, i) => [i, limpiaPal(x)]).filter(a => CAMBIOS[a[1]] && !(a[1] in q.toc)); if (!l.length) return null; const [i, k] = elige(l), nu = elige(CAMBIOS[k]); return [cambiaPal(w, i, nu), 'copista', marcaTocada(q, nu, k)]; }
  if (r < .6) { const l = w.map((x, i) => [i, q.toc[limpiaPal(x)]]).filter(a => CAMBIOS[a[1]]?.length > 1); if (!l.length) return null; const [i, k] = elige(l), nu = elige([...CAMBIOS[k], k]); return [cambiaPal(w, i, nu), nu === k ? 'corrige' : 'copista', marcaTocada(q, nu, k)]; }
  if (r < .7) { const i = w.findIndex(x => /^(no|nunca)$/i.test(x)); if (i < 0 || w.length < 2) return null; const pal = w[i].toLowerCase(); w.splice(i, 1); if (!i) w[0] = Mayus(w[0]); return [w.join(' '), pal]; }
  if (r < .9) { const c = COLAS.filter(c => !t.includes(c)); if (cs.length < 2) return [t.replace(/[.!]?$/, '') + ', ' + elige(c), 'cola']; const f = elige(cs); return prob(.4) ? [t.replace(', ' + f, ''), 'poda'] : [t.replace(f, elige(c)), 'cola']; }
  if (q.let) return null; const l = w.map((_, i) => i).filter(i => limpiaPal(w[i]).length > 5 && !/^(vuestr|nuestr|junto|entre|desde|cuando|sobre|contra|delante|dentro)/.test(limpiaPal(w[i])) && !(limpiaPal(w[i]) in q.toc) && !cs.some(c => c.includes(limpiaPal(w[i])))); if (!l.length) return null;
  const i = elige(l), x = w[i], vs = [...x].map((c, j) => [c, j]).filter(([c, j]) => j > 0 && 'aeiou'.includes(c)).map(a => a[1]); if (!vs.length) return null; const k = elige(vs), nu = x.slice(0, k) + elige([...'aeiou'].filter(v => v !== x[k])) + x.slice(k + 1); w[i] = nu; const n = marcaTocada(q, limpiaPal(nu), ''); n.let++; return [w.join(' '), 'letra', n];
}

// Qué entiende un pueblo al leer su copia. Un «no» delante le da la vuelta.
const TEMAS = {
  guerra: [/^(mat|guerr|pele|luch|conquist|destru|quem|veng|sangr|odi|invad|atac|espad|arma|aplast|dispar|castig|sierra)/, 'la guerra'], paz: [/^(paz|paces|ama$|amad|amaos|amar|amor|perdon|abraz|abrac|compart|respet|herman|bes[aoe]|ayud|cuid|quer[eé])/, 'la paz'],
  mar: [/^(mar$|mares|barc|naveg|isla|océan|ocean|pez|peces|pesc|ola$|olas|puert|viaj|explor)/, 'el mar'], bosque: [/^(árbol|arbol|bosqu|plant|flor|jard|sembr|sembrad|animal|rega|rieg)/, 'los bosques'],
  saber: [/^(lee|leed|estudi|aprend|pens|piens|pregunt|libr|sab[ei]|verdad|cienci|escuel|invent|escrib)/, 'el saber'], obra: [/^(constru|templ|muro|torre|casa|casas|piedra|trabaj|puente|ciudad)/, 'las obras'],
  mesa: [/^(com[ae]|comed|comer|pan$|panes|cen[ae]|ques|fiest|bail|cant|beb|arroz|vino|sopa|postre|bizcoch|pavo|huev|higo)/, 'la buena mesa'], siesta: [/^(duerm|dorm|descans|siest|sueñ|silenc|calla)/, 'la siesta'], cielo: [/^(rez|reza|dios|cielo|cre[ea]|ador|ofrend|milagr)/, 'el cielo'], gatos: [/^(gat[oa]|michi|patos?$|perr[oa])/, 'los animales de compañía']
};
const _temas = new Map();
function temasDe(t) { // { guerra: 1, mar: -1 }
  let r = _temas.get(t); if (r) return r; r = {}; for (const f of t.toLowerCase().split(/[,.;:!?()]+/)) { let neg = 0, lejos = 0; for (const w of f.split(/\s+/).map(limpiaPal).filter(Boolean)) { if (/^(no|nunca|jamás|jamas|prohibido|prohibida|ni|sin|tampoco|dejad|deja)$/.test(w)) { neg = 1; lejos = 0; continue; } if (++lejos > 4) neg = 0; for (const k in TEMAS) if (TEMAS[k][0].test(w)) r[k] = neg ? -1 : 1; } }
  if (r.guerra) { r.paz = r.paz === 1 && r.guerra === 1 ? 0 : -r.guerra; } else if (r.paz) r.guerra = -r.paz; if (!r.paz) delete r.paz; if (_temas.size > 900) _temas.clear(); _temas.set(t, r); return r;
}
const LEE = { guerra: ['Ya hay quien afila cosas.','Los herreros hacen horas extra.','Alguien encarga un himno con muchos tambores.'], paz: ['Los generales aprenden a tejer.','Las espadas acaban de percheros.','Se abrazan hasta los que se debían dinero.'], mar: ['Medio pueblo se construye una barca. La otra mitad vende remos.','Los astilleros no dan abasto.'], bosque: ['Plantan árboles hasta en los tejados.','Multan a quien pisa una margarita.'], saber: ['Se agotan las velas de leer.','Abren once escuelas y un debate.'], obra: ['Todo el mundo levanta un muro; luego preguntan dónde va.','Se ponen a construir antes de tener planos.'], mesa: ['Declaran sagrada la hora de comer.','El banquete dura hasta que se acaba el año.'], siesta: ['Se decreta la siesta obligatoria.','Baja mucho el ruido y un poco el imperio.'], cielo: ['Rezan más, por si acaso.','Suben el campanario otro piso.'], gatos: ['Un gato entra en el consejo de sabios. Vota en contra.','Nombran ministro a un animal y mejora la gestión.'] };
const leido = t => { const r = temasDe(t), l = Object.keys(r).filter(k => r[k] && !(k === 'paz' && r.paz < 0) && !(k === 'guerra' && r.guerra < 0)).map(k => r[k] < 0 ? 'nada de ' + TEMAS[k][1] : TEMAS[k][1]); return l.length ? l.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' y $1') : ''; };

const COSTE_LEY = 15, COSTE_REPITE = 10;
const cobraFe = n => { if (S.libre) return true; if (S.fe < n) { UI.aviso(`Te falta fe: necesitas ${n}`, 'mal'); SON.no(); return false; } S.fe -= n; return true; };
function dicta(t) {
  t = Mayus(String(t).replace(/[<>«»]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120).replace(/[\s.,;:]+$/, '')); if (!t || !vivos().length) return null;
  const m = { id: S.ids++, t: S.t, x: t, v: [] }, r = temasDe(t); (S.mandatos ||= []).push(m); if (S.mandatos.length > 12) S.mandatos.shift();
  for (const p of vivos()) { m.v.push({ p: p.id, x: t, h: [[S.t, t, '']] }); p.fe = lim(p.fe + 6, 0, 100); if (!p.dios) funda(p, 'palabra'); p.dogma.push({ t: S.t, tipo: 'palabra', x: '', d: false }); obedece(p, r, 1); const c = ciud(p.capital); if (c) emite('luz', { c: c.c }); }
  if (r.paz > 0) for (const g of S.guerras) if (!g.fin && prob(.5)) paz(g, 'Lo dijo el cielo, y con muy buena letra.');
  S.record.mandatos = (S.record.mandatos || 0) + 1; S.actos.push({ t: S.t, tipo: 'palabra' });
  anota('palabra', `Se oye una voz en todas partes a la vez: «${t}». ${r.guerra > 0 ? 'Hay quien lleva años esperando esa excusa.' : r.paz > 0 ? 'Se hace un silencio bueno.' : di(['Todos asienten. Nadie ha entendido lo mismo.','Lo apuntan deprisa y con mala letra.','Un niño pregunta por qué. Lo mandan a dormir.'])}`, null, 3); return m;
}
function obedece(p, r, k) { // k: 1 al leerlo por primera vez, poco cada año
  if (r.guerra) p.belico = lim(p.belico + r.guerra * .3 * k, 0, 1); if (r.mar) p.viajero = lim(p.viajero + r.mar * .3 * k, 0, 1); if (r.saber) p.curioso = lim(p.curioso + r.saber * .25 * k, 0, 1); if (r.cielo) p.devoto = lim(p.devoto + r.cielo * .25 * k, 0, 1); if (r.siesta > 0) { p.belico = lim(p.belico - .15 * k, 0, 1); p.curioso = lim(p.curioso - .1 * k, 0, 1); }
}
function vivenSegun(p, r) { // efectos pequeños, todos los años
  obedece(p, r, .004); if (r.saber) p.saber = Math.max(0, p.saber + r.saber * .018); if (r.cielo) p.fe = lim(p.fe + r.cielo * .06, 0, 100); if (r.gatos > 0) p.fe = lim(p.fe + .02, 0, 100);
  if (!r.bosque && !r.mesa && !r.obra) return; for (const x of ciudadesDe(p)) { if (r.mesa) x.pob *= 1 + r.mesa * .0016; if (r.obra > 0 && x.pob > 15) x.muro = Math.min(2, x.muro + .02); if (r.bosque && (S.t + x.id) % 9 === 0) for (const [i] of enRadio(x.c, 2.4)) if (!esMar(i)) S.veg[i] = lim(S.veg[i] + r.bosque * .16, .02, 1); }
}
function copia(m, v, t, q, notas) { v.x = t; v.q = notas; v.h.push([S.t, t, q]); if (v.h.length > 40) v.h.splice(1, 1); }
const mismaLey = (a, b) => { const A = temasDe(a), B = temasDe(b); for (const k in TEMAS) if ((A[k] || 0) !== (B[k] || 0)) return false; return true; };
const cuandoCopia = ['Lo ha copiado alguien con prisa.','El copista estaba mirando a un pájaro.','Se le cayó sopa encima al original.','Lo dictó un abuelo sin dientes.','El nuevo traductor pone mucho de su parte.','Era una letra muy bonita y muy poco clara.','Nadie quiso llevar la contraria al copista.'];
function pasoMandatos() {
  const L = S.mandatos; if (!L?.length) return; const ritmo = .024 / (1 + .3 * (L.length - 1));
  for (const m of L) {
    for (const v of m.v) {
      const p = pueb(v.p); if (!p || p.fin) continue; vivenSegun(p, temasDe(v.x)); if (!prob(ritmo)) continue;
      const [t, q, notas] = deforma(v); if (!q) continue; const antes = v.x, igual = mismaLey(antes, t), a = temasDe(antes), b = temasDe(t); copia(m, v, t, q, notas); S.record.erratas = (S.record.erratas || 0) + 1; const c = ciud(p.capital)?.c;
      if (!igual) { const k = Object.keys(b).find(k => b[k] > 0 && !(a[k] > 0)); obedece(p, b, 1); const vuelco = b.guerra > 0 && !(a.guerra > 0); if (vuelco) S.record.vuelcos = (S.record.vuelcos || 0) + 1;
        anota('palabra', `${q === 'no' || q === 'nunca' ? `Un copista ${delPueblo(p)} se salta un «${q}».` : `Cambia la ley ${delPueblo(p)}. ${di(cuandoCopia)}`} Ahora dice: «${t}». ${k ? di(LEE[k]) : Object.keys(b).length ? di(['Los mayores juran que antes decía otra cosa.','La cumplen igual, por si acaso.','Se discute una tarde y se cumple un siglo.']) : di(['Nadie sabe ya para qué servía.','La recitan de memoria y no la entienden.','La bordan en los manteles.'])}`, c, vuelco ? 3 : k && prob(.5) ? 2 : 1, p.id); }
      else if (prob(.25)) anota('palabra', `${Mayus(elPueblo(p))} ${plural(p) ? 'copian' : 'copia'} tu mandamiento otra vez. Ya va por: «${t}».`, c, 1, p.id);
      if (v.h.length > 4 && prob(.05)) { const o = m.v.find(o => o !== v && o.x !== v.x && pueb(o.p) && !pueb(o.p).fin && !enGuerra(o.p, p.id) && dist(ciud(pueb(o.p).capital)?.c ?? 0, c ?? 0) < 60); if (o) { const us = new Set(S.guerras.map(g => g.n)), n = ['la Guerra de la Errata','la Guerra de la Coma','la Guerra de las Dos Copias','la Guerra del Pie de Página','la Guerra de la Mala Letra','la Guerra del Borrón'].filter(n => !us.has(n)); if (n.length && declara(p, pueb(o.p), elige(n))) { S.record.herejias = (S.record.herejias || 0) + 1; anota('palabra', `El motivo: unos leen «${v.x}» y otros, «${o.x}».`, c, 2, p.id); } } }
    }
    for (const p of vivos()) if (!m.v.some(v => v.p === p.id)) { // hijos de un cisma heredan la copia; los demás la oyen de un vecino
      const a = m.v.find(v => v.p === p.padre); if (a && p.nace >= m.t) { m.v.push({ p: p.id, x: a.x, q: structuredClone(a.q), h: [[p.nace, a.x, 'hereda']] }); continue; }
      if (prob(.006)) { const o = m.v.filter(o => { const q = pueb(o.p); return q && !q.fin && (p.rel[q.id] || 0) > 5; })[0]; if (o) { m.v.push({ p: p.id, x: o.x, q: structuredClone(o.q), h: [[S.t, o.x, 'vecino']] }); obedece(p, temasDe(o.x), 1); anota('palabra', `${Mayus(elPueblo(p))} ${plural(p) ? 'aprenden' : 'aprende'} tu ley de oídas, por ${elPueblo(pueb(o.p))}: «${o.x}».`, ciud(p.capital)?.c, 1, p.id); } } }
    const viv = m.v.filter(v => { const p = pueb(v.p); return p && !p.fin; }), dis = new Set(viv.map(v => v.x));
    if (dis.size > 2 && prob(.0016)) { const g = elige(viv), n = viv.filter(v => v !== g && v.x !== g.x && !enGuerra(v.p, g.p) && prob(.6)); if (n.length) { for (const v of n) copia(m, v, g.x, 'concilio', structuredClone(g.q)); S.record.concilios = (S.record.concilios || 0) + 1; const p = pueb(g.p); anota('palabra', `Concilio en ${ciud(p.capital)?.n || 'un granero'} para acordar qué dijiste. ${di(['Tras cuarenta días gana la versión de quien aguanta más sin ir al baño','Se vota tres veces y se cuenta mal las tres','Queda aprobado por agotamiento'])}: «${g.x}».`, ciud(p.capital)?.c, 2, p.id); } }
    if (S.ruinas?.length && prob(.0009)) { const v = viv.filter(v => v.x !== m.x)[0], r = elige(S.ruinas), p = v && pueb(v.p); if (p) { if (prob(.5)) { copia(m, v, m.x, 'original'); obedece(p, temasDe(m.x), 1); anota('palabra', `En las ruinas de ${r.n} aparece la tabla original: «${m.x}». ${Mayus(elPueblo(p))} ${plural(p) ? 'corrigen' : 'corrige'} cien años de costumbres en una tarde.`, r.c, 3, p.id); } else anota('palabra', `En las ruinas de ${r.n} aparece la tabla original: «${m.x}». ${Mayus(elPueblo(p))} la ${plural(p) ? 'declaran' : 'declara'} falsa, porque contradice todo lo que ${plural(p) ? 'saben' : 'sabe'}.`, r.c, 2, p.id); } }
  }
}
function repite(m) { // lo vuelves a decir, más alto: solo escucha quien aún te tiene fe
  let si = 0, no = 0; for (const p of vivos()) { let v = m.v.find(v => v.p === p.id); if (p.fe > 32 || p.miedo > 60) { si++; if (!v) m.v.push(v = { p: p.id, x: m.x, h: [[S.t, m.x, '']] }); else if (v.x !== m.x) { copia(m, v, m.x, 'voz'); obedece(p, temasDe(m.x), 1); } } else no++; }
  anota('palabra', `Repites, más alto: «${m.x}». ${no ? `${si ? num(si) : 'Ningún'} ${si === 1 ? 'pueblo corrige' : si ? 'pueblos corrigen' : 'pueblo corrige'} su copia. ${no === 1 ? 'Otro' : `Otros ${num(no)}`} ${no === 1 ? 'dice' : 'dicen'} que ha sido un trueno.` : 'Todos corrigen su copia y fingen que siempre decía eso.'}`, null, 2);
}

// ─── Panel ───
const QUEPASO = { copista: 'se confunde una palabra', no: 'se pierde un «no»', nunca: 'se pierde un «nunca»', corrige: 'un sabio lo corrige', cola: 'alguien añade algo', letra: 'baila una letra', poda: 'alguien quita algo', hereda: 'lo heredan al separarse', vecino: 'lo oyen de un vecino', concilio: 'lo decide un concilio', original: 'encuentran la tabla original', voz: 'lo repites tú' };
const marcaCambios = (a, b) => { const v = a ? new Set(a.split(' ').map(limpiaPal)) : null; return b.split(' ').map(w => v && !v.has(limpiaPal(w)) ? `<mark>${esc(w)}</mark>` : esc(w)).join(' '); };
const IDEAS = ['No robes el pan de tu vecino', 'Amad a todos los animales', 'Plantad árboles junto al mar', 'Nunca hagáis la guerra', 'Leed libros y dormid la siesta', 'Construid barcos, no muros', 'Conquistad el mundo', 'Cuidad de los gatos'];
function panelLeyes() {
  const L = [...(S.mandatos || [])].reverse(), hay = vivos().length;
  return `<h2>Mandamientos</h2><p>Dicta una frase. Cada pueblo la copia a mano, siglo tras siglo, y vive según lo que ponga en su copia.</p>${hay ? `<form id="ley"><textarea id="leyt" maxlength="120" rows="2" aria-label="Tu mandamiento" placeholder="${esc(IDEAS[(S.t + L.length) % IDEAS.length])}">${esc(UI.leyb || '')}</textarea><button class="acc">Dictar (${COSTE_LEY} de fe)</button></form>` : '<p>Todavía no hay nadie que sepa escribir. Dale la chispa a una criatura.</p>'}
  ${L.map(m => { const v = m.v.filter(v => pueb(v.p)).sort((a, b) => !!pueb(a.p).fin - !!pueb(b.p).fin || b.h.length - a.h.length), cam = v.some(v => v.x !== m.x && !pueb(v.p).fin); return `<section class="ley"><h3>«${esc(m.x)}»</h3><p class="sub">Dictado en ${esc(enAnio(m.t))}</p>${v.map(v => { const p = pueb(v.p), q = leido(v.x), ab = UI.leya === m.id + '-' + p.id; return `<div class="copia${p.fin ? ' muerto' : ''}" style="--c:${css(rgbDe(p))}"><button data-l="${m.id}-${p.id}" aria-expanded="${ab}"><small>${esc(Mayus(elPueblo(p)))}${p.fin ? ', ya desaparecidos' : ''}</small><span>${marcaCambios(m.x, v.x)}</span><small>${q ? `${plural(p) ? 'Entienden' : 'Entiende'}: ${esc(q)}. ` : ''}${v.h.length < 2 ? 'Sin cambios' : `${v.h.length - 1} ${v.h.length === 2 ? 'cambio' : 'cambios'}`}</small></button>${ab ? `<ol>${v.h.map((h, i) => `<li><b>${esc(anio(h[0]))}</b><span>${marcaCambios(i ? v.h[i-1][1] : null, h[1])}${h[2] ? `<small>${esc(Mayus(QUEPASO[h[2]] || ''))}</small>` : ''}</span></li>`).join('')}</ol>` : ''}</div>`; }).join('')}${cam && hay ? `<button class="rep" data-r="${m.id}">Repetirlo más alto (${COSTE_REPITE} de fe)</button>` : ''}</section>`; }).join('')}`;
}
function pintaLeyes() {
  const P = $('#panel'); P.innerHTML = `<button class="cerrar" aria-label="Cerrar panel">${ico('x')}</button>${panelLeyes()}`; P.querySelector('.cerrar').onclick = cierraPanel;
  const f = P.querySelector('#ley'), t = P.querySelector('#leyt'); if (f) { const va = () => { if (!t.value.trim()) t.value = t.placeholder; if (!cobraFe(COSTE_LEY)) return; if (dicta(t.value)) { UI.leyb = ''; SON.luz(); pintaPanel(); } }; f.onsubmit = e => { e.preventDefault(); va(); }; t.oninput = () => UI.leyb = t.value; t.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); va(); } else if (e.key === 'Escape') { t.blur(); cierraPanel(); } }; }
  P.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { UI.leya = UI.leya === b.dataset.l ? null : b.dataset.l; const y = P.scrollTop; pintaPanel(); P.scrollTop = y; }); P.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const m = S.mandatos.find(m => m.id === +b.dataset.r); if (m && cobraFe(COSTE_REPITE)) { repite(m); SON.trueno(.5); pintaPanel(); } });
};
// La ley, tal como la leen hoy: cierra sus escrituras y está en una placa en cada plaza
const leyesDe = id => (S.mandatos || []).map(m => m.v.find(v => v.p === id)).filter(Boolean).map(v => ({ x: v.h.filter(h => h[0] <= S.t).at(-1)?.[1] })).filter(v => v.x); // la copia que había en el año que se mira
const leyEscrita = p => { const l = leyesDe(p.id); return l.length ? `<h3>La Ley</h3>${l.map((v, i) => `<p><sup>${i + 1}</sup> ${esc(v.x)}${/[.!?]$/.test(v.x) ? '' : '.'}</p>`).join('')}` : ''; };
const placaDe = x => { const v = leyesDe(x.p).at(-1); return v ? `<p class="placa">En la plaza hay una placa: «${esc(v.x)}».</p>` : ''; };
UI.ev.dicta = () => { if (UI.panel !== 'leyes') abrePanel('leyes'); $('#leyt')?.focus(); };

// ───────── Memoria del mundo: instantáneas ligeras para rebobinar y puntos de retorno completos ─────────
// S.hist = { id, cada, n: { idCiudad: datos fijos }, b: altura inicial, u: última altura, l: [{ t, o: dueños comprimidos, c: ciudades, p: pueblos, cl, mar, d: cambios de altura }] }
const MEM = { ptos: [], otra: null }, QH = 20000, cuanta = h => Math.round(lim(h, -1.6, 1.6) * QH);
const nuevaHist = () => { const b = Int16Array.from(S.h, cuanta); return { id: semillaDe(S.nombre + S.mundo + Math.random()), cada: 4, n: {}, b, u: b.slice(), l: [] }; };
function guardaHistoria(ya) {
  if (UI.hist) return; const H = S.hist?.b ? S.hist : (S.hist = nuevaHist()); if (!ya && S.t % H.cada || H.l.at(-1)?.t === S.t) return;
  const cs = S.ciudades.slice(0, 254), idx = new Map(cs.map((x, i) => [x.id, i + 1])), o = []; let ant = -1, n = 0;
  for (let i = 0; i < G.N; i++) { const k = S.dueno[i] === -1 ? 0 : idx.get(S.dueno[i]) || 0; if (k === ant) n++; else { if (n) o.push(n << 8 | ant); ant = k; n = 1; } } o.push(n << 8 | ant);
  const di_ = [], dv = []; for (let i = 0; i < G.N; i++) { const q = cuanta(S.h[i]); if (Math.abs(q - H.u[i]) > 40) { di_.push(i); dv.push(q); H.u[i] = q; } }
  for (const x of cs) { const e = H.n[x.id] ||= { n: x.n, sig: x.sig, fund: x.fund, or: x.or, giro: x.giro, costa: x.costa }; if (x.mar && !e.mar) e.mar = { ...x.mar }; }
  H.l.push({ t: S.t, o: Uint32Array.from(o), c: cs.map(x => [x.id, x.c, x.p, +x.pob.toFixed(1), x.templo, +x.muro.toFixed(1)]), p: vivos().map(p => [p.id, p.ed, p.capital]), cl: +(S.clima + S.co2).toFixed(2), mar: S.mar, d: di_.length ? { i: Uint16Array.from(di_), v: Int16Array.from(dv) } : null });
  if (H.l.length > 320) { const l = []; let pend = null; H.l.forEach((h, i) => { const d = juntaD(pend, h.d); if (i % 2 && i < H.l.length - 1) { pend = d; return; } h.d = d; pend = null; l.push(h); }); H.l = l; H.cada *= 2; }
}
function juntaD(a, b) { if (!a) return b; if (!b) return a; const m = new Map(); a.i.forEach((c, k) => m.set(c, a.v[k])); b.i.forEach((c, k) => m.set(c, b.v[k])); return { i: Uint16Array.from(m.keys()), v: Int16Array.from(m.values()) }; }
// Puntos de retorno: el mundo entero, para poder cambiar la historia desde ahí
const claveP = t => `p:${S.hist.id}:${t}`;
const sinHist = () => { const { hist, ...r } = S; return structuredClone(r); };
function guardaPunto() {
  if (UI.hist || S.t % 60 || !S.hist || MEM.ptos.at(-1)?.t === S.t) return; MEM.ptos.push({ t: S.t, s: sinHist() }); S.hist.pt = MEM.ptos.map(p => p.t); BD.pon(claveP(S.t), MEM.ptos.at(-1).s).catch(() => {});
  if (MEM.ptos.length > 9) { let k = 1, m = 1e9; for (let i = 1; i < MEM.ptos.length - 1; i++) { const g = (MEM.ptos[i + 1].t - MEM.ptos[i - 1].t); const peso = g / (S.t - MEM.ptos[i].t + 60); if (peso < m) { m = peso; k = i; } } borraBD([claveP(MEM.ptos[k].t)]); MEM.ptos.splice(k, 1); S.hist.pt = MEM.ptos.map(p => p.t); }
}
async function borraBD(claves) { try { const d = await BD.abre(), t = d.transaction('m', 'readwrite').objectStore('m'); for (const k of claves) t.delete(k); } catch {} }
async function iniciaMemoria() { // al entrar en un mundo, nuevo o guardado
  MEM.ptos = []; MEM.otra = null; if (!S.hist?.b) S.hist = null; guardaHistoria(true); const H = S.hist, id = H.id;
  try { const d = await BD.abre(), ks = await new Promise((o, x) => { const r = d.transaction('m').objectStore('m').getAllKeys(); r.onsuccess = () => o(r.result); r.onerror = x; }); borraBD(ks.filter(k => String(k).startsWith('p:') && !String(k).startsWith(`p:${id}:`)));
    const l = []; for (const t of H.pt || []) { const s = await BD.lee(`p:${id}:${t}`); if (s) l.push({ t, s }); } const o = await BD.lee('otra'); if (S.hist !== H) return; MEM.ptos = [...l, ...MEM.ptos.filter(p => !l.some(q => q.t === p.t))].sort((a, b) => a.t - b.t); if (o?.hist?.id === id) MEM.otra = { s: o, ptos: [] }; else if (o) borraBD(['otra']); } catch {}
}

// El pasado se ve de verdad: se fabrica un S de aquel año y el planeta se dibuja con él
function creaPasado(R) {
  const N = G.N, cero = new Float32Array(N); return { ...R, real: R, h: new Float32Array(N), T: new Float32Array(N), dueno: new R.dueno.constructor(N).fill(-1), fuego: cero, lava: cero, ceniza: cero, lluvia: cero, manadas: [], bestias: [], unidades: [], plegarias: [], caminos: [], bolas: null, sueno: 0, invierno: 0, retumbar: 0, co2: 0, volcanes: R.volcanes.map(v => ({ ...v })) };
}
function ponPasado(k, todo) { // S ya es el pasado
  const R = S.real, H = R.hist, h = H.l[k], de = UI.hist.puesto; let cam = todo;
  if (todo || k < de) { for (let i = 0; i < G.N; i++) S.h[i] = H.b[i] / QH; for (let q = 0; q <= k; q++) cam = aplicaD(H.l[q].d) || cam; if (!todo && !cam) cam = H.l.slice(k + 1, de + 1).some(q => q.d); } else for (let q = de + 1; q <= k; q++) cam = aplicaD(H.l[q].d) || cam;
  UI.hist.puesto = k; S.t = h.t; S.mar = h.mar; const clima = Math.abs(S.clima - h.cl) > .04; S.clima = h.cl;
  const sig = H.l[k + 1], des = sig && new Map(sig.c.map(c => [c[0], c[3]])), fr = UI.hist.fr || 0;
  G.mPue = new Map(R.pueblos.map(p => [p.id, p])); S.pueblos = h.p.map(([id, ed, cap]) => { const o = G.mPue.get(id); if (!o) return null; const p = Object.create(o); rgbDe(o); Object.assign(p, { fin: 0, ed, capital: cap, id }); const l = (o.lideres || []).filter(l => l.desde <= h.t).at(-1); if (l) p.lider = l; G.mPue.set(id, p); return p; }).filter(Boolean);
  S.ciudades = h.c.map(([id, c, p, pob, templo, muro]) => { const e = H.n[id]; return { id, c, p, pob: des?.has(id) ? mezcla(pob, des.get(id), fr) : pob, templo, muro, K: 20, plaga: 0, seca: 0, ...e, mar: e.mar && e.mar.t <= h.t ? e.mar : null }; }).filter(x => G.mPue.has(x.p)); G.mCiu = new Map(S.ciudades.map(x => [x.id, x]));
  let i = 0; for (const r of h.o) { const q = r & 255, n = r >>> 8, id = q ? h.c[q - 1][0] : -1; S.dueno.fill(id, i, i + n); i += n; } for (const p of S.pueblos) p.pob = 0; for (const x of S.ciudades) G.mPue.get(x.p).pob += x.pob;
  S.ruinas = (R.ruinas || []).filter(r => r.t <= h.t); S.guerras = R.guerras.filter(g => g.ini <= h.t).map(g => g.fin > h.t ? { ...g, fin: 0 } : g); S.cronica = R.cronica.filter(e => e.t <= h.t); S.caminos = (R.caminos || []).filter(c => G.mCiu.has(c.a) && G.mCiu.has(c.b)); G.caminosSucios = true;
  if (cam) G.terrenoSucio = true; else if (clima) calculaClima(false); G.capaSucia = G.casasSucias = true;
}
function aplicaD(d) { if (!d) return false; d.i.forEach((c, k) => S.h[c] = d.v[k] / QH); return true; }
function cambiaHistoria(t) { // vuelve a aquel año de verdad; la línea que dejas se guarda por si te arrepientes
  const R = S, p = MEM.ptos.filter(p => p.t <= t).at(-1); if (!p) return null; MEM.otra = { s: R, ptos: MEM.ptos }; BD.pon('otra', R).catch(() => {}); const H = R.hist; S = structuredClone(p.s); S.hist = { ...H, n: { ...H.n }, l: H.l.filter(h => h.t <= p.t), b: H.b, u: H.b.slice() }; S.hist.l = S.hist.l.map(h => ({ ...h })); for (const { d } of S.hist.l) if (d) d.i.forEach((c, k) => S.hist.u[c] = d.v[k]);
  MEM.ptos = MEM.ptos.filter(q => q.t <= p.t); S.hist.pt = MEM.ptos.map(q => q.t); S.r = (S.r ^ semillaDe('rama' + performance.now())) | 0; S.record.ramas = (R.record.ramas || 0) + 1; prepara(); G.ev.length = 0;
  anota('tiempo', `Algo tira del tiempo hacia atrás. ${di(['Nadie recuerda lo que iba a pasar, menos un perro, que mira al cielo con reproche.','Todos sienten que ya han vivido este martes.','Las campanas suenan una vez de más. Nadie sabe por qué se alegra.'])}`, null, 3); guarda(); return p.t;
}
function otraLinea() { const o = MEM.otra; if (!o) return; MEM.otra = { s: S, ptos: MEM.ptos }; BD.pon('otra', S).catch(() => {}); S = o.s; MEM.ptos = o.ptos; S.hist.pt = MEM.ptos.map(p => p.t); for (const p of MEM.ptos) BD.pon(claveP(p.t), p.s).catch(() => {}); prepara(); G.ev.length = 0; guarda(); }

// Un año de todo esto: lo llama pasoExtra()
function pasoHistoria() { if (vivos().length < 5 || S.guerras.some(g => !g.fin)) S.ultGuerra = S.t; pasoMandatos(); guardaHistoria(); guardaPunto(); }

// ───────── Hazañas: [nombre, qué hay que hacer, progreso] ─────────
const intacta = () => { let m = 0; for (const l of S.mandatos || []) for (const v of l.v) if (v.h.length < 2 && !pueb(v.p)?.fin) m = Math.max(m, S.t - v.h[0][0]); return m; };
const HAZANAS = [
  ['Primera palabra', 'Un pueblo aprende a hablar', () => S.pueblos.length > 0 && !!MUNDOS[S.mundo].vida], ['Atención al cliente', 'Responde a diez plegarias', () => [S.record.ruegos || 0, 10]], ['Buzón vacío', 'Responde a cincuenta plegarias en un mundo', () => [S.record.ruegos || 0, 50]],
  ['Un millón de almas', 'Que haya un millón de personas a la vez', () => [S.ciudades.reduce((a, c) => a + c.pob, 0) * 120, 1e6]], ['Bip', 'Alguien pone algo en órbita', () => (S.record.hito || 0) > 0], ['Vecinos arriba', 'Llegan a vivir en la luna', () => !!S.luna], ['Mil años', 'Un mundo cumple mil años', () => [S.t, 1000]],
  ['Arca de Noé', 'Ochenta especies vivas a la vez', () => [S.especies.filter(e => e.pob).length, 80]], ['Se te fue la mano', 'Provoca veinte desastres en un mundo', () => [S.record.desastres, 20]], ['Páginas negras', 'Un millón de muertos en un mundo', () => [S.record.muertes * 120, 1e6]], ['Era de hielo', 'Provoca una glaciación', () => !!S.record.glac],
  ['Pacifista', 'Trescientos años seguidos sin guerras, con cinco pueblos o más', () => [S.t - (S.ultGuerra ?? S.t), 300]], ['Monocultivo', 'Queda un solo pueblo de seis o más', () => S.pueblos.length > 5 && vivos().length === 1],
  ['Diez mandamientos', 'Dicta diez mandamientos en un mundo', () => [S.record.mandatos || 0, 10]], ['Errata histórica', 'Tus mandamientos sufren treinta cambios en un mundo', () => [S.record.erratas || 0, 30]], ['No era eso', 'Una errata convierte tu mandamiento en una orden de guerra', () => !!S.record.vuelcos], ['La Guerra de la Coma', 'Dos pueblos luchan por cómo se escribe tu ley', () => !!S.record.herejias], ['Cuarenta días discutiendo', 'Un concilio decide qué quisiste decir', () => !!S.record.concilios], ['Al pie de la letra', 'Un pueblo guarda tu ley sin una errata durante cien años', () => [intacta(), 100]],
  ['Segunda oportunidad', 'Rebobina y cambia la historia', () => !!S.record.ramas], ['Sesión de tarde', 'Mira veinte escenas de documental', () => [HZ.escenas || 0, 20]],
  ['Jinete', 'Vuela sobre el planeta', () => !!S.record.vuelo], ['Todos los aros', 'Completa un circuito de aros', () => !!S.record.aros], ['Aquí mando yo', 'Quema diez ciudades volando', () => [S.record.quemadas || 0, 10]], ['Zoológico imposible', 'Cinco bestias sueltas a la vez', () => [S.bestias.length, 5]], ['Combate del siglo', 'Dos bestias se pelean', () => Object.keys(S.duelos || {}).length > 0], ['Miau', 'Suelta al gato gigante', () => S.bestias.some(b => b.tipo === 'gato')],
  ['Turista', 'Juega en cinco mundos distintos', () => [HZ.mundos.length, 5]], ['Lo he visto todo', 'Juega en todos los mundos', () => [HZ.mundos.length, Object.keys(MUNDOS).length]], ['Deseo concedido', 'Pide un deseo a Shenlong', () => !!S.bolasPiedra], ['El suelo tiembla', 'Pon en marcha el Retumbar', () => !!S.retumbar]
];
let HZ = { ok: {}, mundos: [] }; try { HZ = { ...HZ, ...JSON.parse(localStorage.getItem('planeta-hazanas') || '{}') }; } catch {}
const guardaHZ = () => { try { localStorage.setItem('planeta-hazanas', JSON.stringify(HZ)); } catch {} };
const logro = h => { const r = h[2](); return Array.isArray(r) ? lim(r[0] / r[1], 0, 1) : r ? 1 : 0; };
function miraHazanas() { if (UI.hist) return; if (!HZ.mundos.includes(S.mundo)) { HZ.mundos.push(S.mundo); guardaHZ(); } for (const h of HAZANAS) if (!HZ.ok[h[0]] && logro(h) >= 1) { HZ.ok[h[0]] = S.nombre; guardaHZ(); emite('hazana', { h }); } }
const colaHz = []; function sacaHz() { const h = colaHz[0]; if (!h) return; if (UI.doc || UI.hist) return void setTimeout(sacaHz, 2000); const e = $('#haza'); e.innerHTML = `${ico('copa')}<div><small>Hazaña</small><b>${esc(h[0])}</b><span>${esc(h[1])}</span></div>`; e.hidden = false; SON.milagro(); setTimeout(() => { e.hidden = true; colaHz.shift(); setTimeout(sacaHz, 300); }, 4600); }
UI.ev.hazana = ({ h }) => { colaHz.push(h); if (colaHz.length === 1) sacaHz(); };
function panelHazanas() { const L = HAZANAS.map(h => [h, HZ.ok[h[0]], logro(h)]).sort((a, b) => !!b[1] - !!a[1] || b[2] - a[2]), n = L.filter(l => l[1]).length; return `<h2>Hazañas</h2><p>${n} de ${L.length}. Se guardan entre mundos.</p><span class="bar"><i style="width:${n / L.length * 100}%"></i></span>${L.map(([h, si, k]) => `<div class="haz${si ? ' si' : ''}">${ico(si ? 'copa' : 'reloj')}<div><b>${esc(h[0])}</b>${esc(h[1])}.${si ? ` Conseguida en ${esc(si)}.` : k > 0 && k < 1 ? `<span class="bar"><i style="width:${k * 100}%"></i></span>` : ''}</div></div>`).join('')}`; }
