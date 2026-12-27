'use strict';
// ───────── Dibujo: escena, materiales y atmósfera ─────────
THREE.ColorManagement.enabled = false;
const V3 = THREE.Vector3, V = {};
const U = { uSol: { value: new V3(1, .3, .5).normalize() }, uT: { value: 0 }, uMar: { value: 0 }, uRuido: { value: null }, uCam: { value: new V3() }, uMapa: { value: 0 }, uNubes: { value: 1 }, uPausa: { value: 0 }, uRoja: { value: 0 }, uSom: { value: null }, uSmat: { value: new THREE.Matrix4() }, uSomOn: { value: 0 }, uCorta: { value: 0 }, uJug: { value: new V3() } };
const GLSL = `
precision highp float; precision highp sampler3D;
uniform vec3 uSol, uCam; uniform float uT, uMar, uMapa, uNubes, uRoja; uniform sampler3D uRuido; uniform sampler2D uSom; uniform mat4 uSmat; uniform float uSomOn;
vec3 gP = vec3(0.);
float sombraEn(vec3 n){ if(uSomOn<.01) return 1.; vec4 q = uSmat*vec4(gP+n*.07,1.); vec3 u = q.xyz*.5+.5; vec2 b = abs(q.xy); float bo = max(b.x,b.y); if(bo>1.||u.z>1.) return 1.; float s = 0.; vec2 t = u.xy*2048.-.5, fr = fract(t); ivec2 o = ivec2(floor(t)); for(int i=-1;i<=2;i++) for(int j=-1;j<=2;j++){ float k = (i==-1?1.-fr.x:i==2?fr.x:1.)*(j==-1?1.-fr.y:j==2?fr.y:1.); s += k*step(u.z-.0012, texelFetch(uSom,clamp(o+ivec2(i,j),ivec2(0),ivec2(2047)),0).r); } return mix(1., s/9., uSomOn*smoothstep(1.,.8,bo)); }
float rad(float h){ return 100. + (h>0. ? h*8.5 : h*6.); }
float nubeEn(vec3 d){
  float a = uT*.0035; vec3 p = d; p.xz = mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
  vec3 w = texture(uRuido, p*.33+.1).rgb-.5;
  float n = texture(uRuido, p*.42+w*.16+vec3(0,uT*.0004,0)).r*.62 + texture(uRuido, p*1.25+w*.3).g*.27 + texture(uRuido, p*3.6).r*.13;
  float b = .035*cos(p.y*9.5);
  return smoothstep(.535,.72,n+b)*uNubes;
}
vec3 luzSol(vec3 dir){ float e = dot(dir,uSol); return mix(vec3(1.,.42,.18), vec3(1.,.95,.86), smoothstep(-.02,.38,e))*smoothstep(-.12,.16,e)*1.55; }
vec3 ambiente(vec3 dir){ float e = smoothstep(-.25,.4,dot(dir,uSol)); return mix(vec3(.075,.108,.215), vec3(.31,.39,.50), e) + uRoja*vec3(.22,.01,.02); }
vec3 ilumina(vec3 alb, vec3 n, vec3 dir){
  float s = 1. - .62*nubeEn(normalize(dir+uSol*.045));
  float l = max(dot(n,uSol),0.);
  return alb*(luzSol(dir)*(l*.92*sombraEn(dir)+.08)*s + ambiente(dir)*(.75+.25*dot(n,dir)));
}
float noche(vec3 dir){ return 1.-smoothstep(-.16,.12,dot(dir,uSol)); }
`;
function creaRuido3D() { // textura 3D periódica
  const n = 64, a = new Uint8Array(n * n * n * 4), r = creaAzar(77);
  const capa = per => { const t = new Float32Array(per ** 3 * 3); for (let i = 0; i < t.length; i += 3) { let x, y, z, l; do { x = r()*2-1; y = r()*2-1; z = r()*2-1; l = x*x+y*y+z*z; } while (l > 1 || l < .01); l = Math.sqrt(l); t[i] = x/l; t[i+1] = y/l; t[i+2] = z/l; } return { per, t }; };
  const fd = t => t*t*t*(t*(t*6-15)+10);
  const mu = (c, x, y, z) => { const p = c.per, X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x-X, fy = y-Y, fz = z-Z, u = fd(fx), v = fd(fy), w = fd(fz); let s = 0; for (let k = 0; k < 8; k++) { const i = k&1, j = k>>1&1, l = k>>2, q = (((X+i)%p) + ((Y+j)%p)*p + ((Z+l)%p)*p*p)*3; s += (c.t[q]*(fx-i) + c.t[q+1]*(fy-j) + c.t[q+2]*(fz-l)) * (i?u:1-u) * (j?v:1-v) * (l?w:1-w); } return s; };
  const C = [0,1,2].map(() => [capa(5), capa(10), capa(20)]);
  let q = 0; for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { for (let c = 0; c < 3; c++) { let s = 0, am = .6; for (const L of C[c]) { s += am * mu(L, x/n*L.per, y/n*L.per, z/n*L.per); am *= .5; } a[q+c] = lim(128 + s * 150, 0, 255); } a[q+3] = 255; q += 4; }
  const t = new THREE.Data3DTexture(a, n, n, n); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

const VS_TERR = GLSL + `
attribute vec4 a1, a2, a3; attribute float a4; varying vec3 vD, vN, vP; varying vec4 v1, v2, v3; varying float v4;
void main(){ vD = position; vN = normal; v1 = a1; v2 = a2; v3 = a3; v4 = a4; vP = position*rad(a1.x); gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS_TERR = GLSL + `
varying vec3 vD, vN, vP; varying vec4 v1, v2, v3; varying float v4;
void main(){ gP = vP;
  vec3 d = normalize(vD); float alt = length(uCam-vP);
  vec4 g = texture(uRuido, d*2.3), f = texture(uRuido, d*11.), m = texture(uRuido, d*47.), z = texture(uRuido, d*150.);
  float cerca = 1.-smoothstep(12.,70.,alt), n1 = (g.r+f.g)*.5-.5, n2 = f.r*.6+m.g*.4-.5, n3 = mix(.0, z.r-.5, cerca);
  float h = v1.x-uMar, T = v1.y+n1*14.+n2*5., w = v1.z+n2*.22+n1*.16, veg = v1.w+n2*.3;
  vec3 n = normalize(normalize(vN) + (m.rgb-.5)*.42*smoothstep(-.02,.25,h) + (f.rgb-.5)*.28 + (z.rgb-.5)*.5*cerca);
  float pend = 1.-dot(normalize(vN),d);
  vec3 arena = mix(vec3(.80,.58,.33), vec3(.88,.70,.45), f.r), estepa = mix(vec3(.55,.47,.22), vec3(.62,.55,.28), m.r), prado = mix(vec3(.24,.41,.12), vec3(.36,.50,.16), f.b);
  vec3 selva = mix(vec3(.05,.24,.08), vec3(.10,.33,.10), m.g), tundra = mix(vec3(.36,.36,.27), vec3(.45,.43,.33), f.r), taiga = vec3(.13,.25,.16), roca = mix(vec3(.30,.26,.24), vec3(.43,.38,.34), m.b), nieve = vec3(.90,.94,.99);
  vec3 c = mix(arena, estepa, smoothstep(.2,.36,w)); c = mix(c, prado, smoothstep(.36,.52,w));
  c = mix(c, mix(taiga, selva, smoothstep(8.,22.,T)), smoothstep(.42,.85,veg));
  c = mix(tundra, c, smoothstep(-3.,7.,T));
  c = mix(c, roca, clamp(smoothstep(.30,.56,h+n2*.2)+smoothstep(.05,.14,pend+n2*.03),0.,1.)*.92);
  c = mix(c, arena*1.05, (1.-smoothstep(.008,.024,h+n2*.022))*smoothstep(-2.,6.,T));
  c = mix(c, nieve, smoothstep(-7.,-12.,T+n2*9.)*(1.-smoothstep(.06,.16,pend)*.6));
  // campos de cultivo
  vec3 q = floor(d*62.+g.rgb*3.); float hs = fract(sin(dot(q,vec3(12.98,78.23,37.71)))*43758.5); vec3 ej = normalize(vec3(hs-.513,fract(hs*7.)-.5,fract(hs*13.)-.5)); float ray = .5+.5*sin(dot(d,ej)*2600.)*cerca;
  vec3 campo = mix(mix(vec3(.72,.58,.20),vec3(.40,.50,.15),step(.4,hs)), vec3(.52,.33,.18), step(.8,hs))*(.82+.25*ray);
  c = mix(c, campo, smoothstep(.42,.6,v2.w+n2*.9+n1*.5)*step(.0,h)*smoothstep(-8.,0.,T));
  c = mix(c, vec3(.075,.065,.07), clamp(v2.z*(.8+n2),0.,.92));
  c *= 1.+n3*.35;
  float muy = 1.-smoothstep(5.,26.,alt); if(muy>0. && h>0.){ vec4 k = texture(uRuido, d*430.), y = texture(uRuido, d*1150.); float br = (k.r-.5)*.9+(y.g-.5)*.8; c *= 1.+br*muy*.75; c = mix(c, c*vec3(1.35,1.18,.62), smoothstep(.52,.72,k.b)*muy*.5); n = normalize(n+(k.rgb-.5)*.5*muy); }
  vec3 emi = vec3(0.);
  if(h<0.){ c = mix(vec3(.62,.55,.38), vec3(.05,.14,.20), smoothstep(0.,-.22,h)); }
  float gr = smoothstep(.62,.40,abs(f.g-.5)*2.+abs(m.r-.5)*1.6);
  float lv = clamp(v2.y,0.,1.4); c = mix(c, vec3(.05,.03,.03), smoothstep(.05,.3,lv)); { vec3 dl = d+(f.rgb-.5)*.012; float g1 = abs(texture(uRuido,dl*38.+vec3(0.,uT*.004,0.)).r-.5), g2 = abs(texture(uRuido,dl*92.-vec3(uT*.006,0.,0.)).g-.5); float gri = smoothstep(.10,.0,g1)+.55*smoothstep(.09,.0,g2)*smoothstep(.3,.1,g1); emi += lv*(vec3(2.7,.50,.05)*gri*(.85+.25*sin(uT*1.4+g.r*40.))+vec3(.16,.018,.0)*(.6+gr)); }
  emi += vec3(2.6,.75,.10)*v2.x*smoothstep(.42,.75,texture(uRuido,d*70.+vec3(0,uT*.25,0)).r+v2.x*.12);
  // mapa político
  float bor = smoothstep(.32,.5,v3.a)*(1.-smoothstep(.5,.68,v3.a)); vec3 tc = v3.rgb*v3.rgb/max(v3.a*v3.a,.05);
  c = mix(c, tc, step(.0,h)*clamp(uMapa*.72*smoothstep(.3,.5,v3.a)+bor*(.20+.62*uMapa),0.,1.));
  c = pow(max(c,0.), vec3(1.5,1.42,1.5))*1.12;
  vec3 col = ilumina(c, n, d);
  float nn = noche(d); col += nn*v4*vec3(1.7,.95,.38)*(pow(m.r,3.)*3.2+pow(z.g,3.)*3.*cerca+.05);
  gl_FragColor = vec4(col+emi*(1.-.45*(1.-nn)),1.);
}`;
const VS_MAR = GLSL + `
attribute vec4 a1; varying vec3 vD, vP; varying float vH, vTe;
void main(){ vD = position; vH = a1.x; vTe = a1.y; vP = position*rad(uMar); gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const FS_MAR = GLSL + `
varying vec3 vD, vP; varying float vH, vTe;
void main(){
  float pr = uMar-vH; if(pr<-.02) discard; vec3 d = normalize(vD); float alt = length(uCam-vP), cerca = 1.-smoothstep(20.,120.,alt);
  vec3 a = texture(uRuido, d*9.+vec3(uT*.0030,0.,uT*.002)).rgb, b = texture(uRuido, d*31.-vec3(0.,uT*.008,uT*.006)).rgb, c = texture(uRuido, d*95.+vec3(uT*.021,uT*.012,0.)).rgb;
  vec3 n = normalize(d + (a-.5)*.10 + (b-.5)*.13 + (c-.5)*.22*cerca);
  float som = exp(-pr*36.);
  vec3 col = mix(vec3(.008,.055,.13), vec3(.02,.24,.30), exp(-pr*6.)); col = mix(col, vec3(.07,.42,.40), som*.9);
  vec3 v = normalize(uCam-vP); float fr = pow(1.-max(dot(v,n),0.),4.);
  float sb = 1.-.6*nubeEn(normalize(d+uSol*.045));
  vec3 L = ilumina(col, n, d); vec3 hz = normalize(uSol+v); float sp = pow(max(dot(n,hz),0.),260.)*.95+pow(max(dot(n,hz),0.),40.)*.05;
  L += luzSol(d)*sp*sb + ambiente(d)*fr*.75;
  float ola = sin(pr*230.-uT*1.1+a.r*9.); float esp = smoothstep(.035,.0,pr)*smoothstep(.1,.8,ola*.5+.5+(b.g-.5)*2.2); esp = max(esp, smoothstep(.008,.0,pr)*.8);
  L = mix(L, ilumina(vec3(.92,.97,1.),d,d), esp*.75);
  float al = mix(.6,.985,smoothstep(0.,.11,pr)); al = max(al, esp);
  float te = vTe+(a.r-.5)*12.; float hie = smoothstep(-10.,-13.,te); float gri = smoothstep(.02,.07,abs(b.r-.5)+abs(c.g-.5)*.4*cerca);
  L = mix(L, ilumina(mix(vec3(.45,.68,.80),vec3(.90,.95,1.),gri), normalize(d+(b-.5)*.2), d), hie); al = max(al, hie);
  gl_FragColor = vec4(L, al*smoothstep(-.02,.002,pr));
}`;
const FS_NUBE = GLSL + `
varying vec3 vD, vP;
void main(){ vec3 d = normalize(vD); float a = nubeEn(d); if(a<.01) discard; float b = nubeEn(normalize(d+uSol*.018)); float dd = length(uCam-vP);
  float l = clamp(1.05-(b-.15*a)*.62,0.,1.); vec3 c = luzSol(d)*l*.98*vec3(1.,.99,.98) + ambiente(d)*.85; 
  gl_FragColor = vec4(c, a*.93*smoothstep(14.,46.,dd)); }`;
const VS_ESF = GLSL + `varying vec3 vD, vP; void main(){ vD = normalize(position); vP = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`;

// Objetos instanciados: tinte = pesos de color A, B y brillo propio; emi = ventanas; ani = (amplitud, pivote, fase), ani.x<0 → ala
const VS_OBJ = GLSL + `
attribute vec3 tinte, ani; attribute float emi; attribute vec3 iA, iB; attribute vec2 iX; varying vec3 vN, vP, vC_; varying float vE;
void main(){ vec3 p = position, n = normal;
  if(ani.x>0.){ float a = sin(uT*iX.y+iX.x+ani.z)*ani.x; float c = cos(a), s = sin(a); p.y -= ani.y; p.yz = mat2(c,s,-s,c)*p.yz; p.y += ani.y; n.yz = mat2(c,s,-s,c)*n.yz; }
  if(ani.x<0.){ float a = (sin(uT*iX.y+iX.x)*.75+.15)*-ani.x*sign(p.x); float c = cos(a), s = sin(a); p.x -= ani.y*sign(position.x); p.y -= ani.z; p.xy = mat2(c,s,-s,c)*p.xy; p.x += ani.y*sign(position.x); p.y += ani.z; n.xy = mat2(c,s,-s,c)*n.xy; }
  vec4 w = modelMatrix*instanceMatrix*vec4(p,1.); vP = w.xyz; vN = normalize(mat3(modelMatrix)*mat3(instanceMatrix)*n);
  vC_ = iA*iA*tinte.x + iB*iB*tinte.y + vec3(tinte.z); vE = emi; gl_Position = projectionMatrix*viewMatrix*w; }`;
const FS_OBJ = GLSL + `
uniform float uFijo, uCorta; uniform vec3 uJug; varying vec3 vN, vP, vC_; varying float vE;
void main(){ gP = vP; if(uCorta>0.){ float az_ = fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec3 e = uJug-uCam; float L = length(e), t = dot(vP-uCam,e)/(L*L); if(t>0. && t<1.-.30/L){ float ra = length(vP-uCam-e*t); if(smoothstep(.16,.50,ra)<az_) discard; } if(length(uCam-vP)<uCorta*(.6+.8*az_)) discard; } vec3 d = normalize(vP), n = vN/max(length(vN),1e-4); if(!gl_FrontFacing) n = -n; vec3 c, vC = clamp(vC_,0.,1.6);
  if(uFijo>.5){ float l = max(dot(n,normalize(vec3(.4,.8,.6))),0.); c = vC*(l*1.15+.42); }
  else { c = ilumina(vC, n, d); c += vE>1.1 && vE<1.5 ? vC*.7 : vE*(vE>1.5 ? vC*2.2 : noche(d)*vec3(2.1,1.25,.5)); }
  gl_FragColor = vec4(clamp(c,0.,24.),1.); }`;
const VS_CINTA = GLSL + `attribute vec3 color; varying vec3 vP, vC; varying float vU; attribute float u; void main(){ vP = position; vC = color; vU = u; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }`;
const FS_CINTA = GLSL + `varying vec3 vP, vC; varying float vU; uniform float uRio; void main(){ vec3 d = normalize(vP); vec3 c = ilumina(vC,d,d); if(uRio>.5){ vec3 h = normalize(uSol+normalize(uCam-vP)); float r = texture(uRuido, d*60.+vec3(uT*.02)).r; c += luzSol(d)*pow(max(dot(normalize(d+(r-.5)*.3),h),0.),60.)*.12; } gl_FragColor = vec4(c, smoothstep(1.,.7,abs(vU))*.95); }`;

const FS_POST = `
precision highp float; precision highp sampler3D; varying vec2 vUv; uniform sampler2D uC, uD, uB; uniform mat4 uInv; uniform vec3 uCam, uSol; uniform vec2 uNF; uniform float uTan, uDia; uniform float uAlto, uT, uZa, uZr, uRoja, uCalma; uniform vec2 uZc;
float lin(float z){ return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-(z*2.-1.)*(uNF.y-uNF.x)); }
float hueco(float z){ float w = lin(z); if(w>170.) return 1.; float g = 6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), o = 0.;
  for(int i=0;i<8;i++){ float a = g+float(i)*.3927*2.4, r = .0045+.0165*fract((float(i)+.5)*.618+g*.159); vec2 q = vec2(cos(a)/uAlto,sin(a))*r; float a1 = w/lin(texture2D(uD,vUv+q).r), a2 = w/lin(texture2D(uD,vUv-q).r); float h = (a1+a2-2.)/r*uTan; o += clamp(h*1.5-.10,0.,1.)*smoothstep(9.,2.,h); }
  return 1.-o/8.*.62*smoothstep(170.,90.,w); }
vec2 esf(vec3 o, vec3 d, float r){ float b = dot(o,d), c = dot(o,o)-r*r, h = b*b-c; if(h<0.) return vec2(1e9,-1e9); h = sqrt(h); return vec2(-b-h,-b+h); }
float azar(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec3 c = texture2D(uC,vUv).rgb; float z = texture2D(uD,vUv).r;
  if(z<.99999) c *= hueco(z);
  vec4 q = uInv*vec4(vUv*2.-1., z*2.-1., 1.); vec3 p = q.xyz/q.w, d = normalize(p-uCam); float t = z>=.99999 ? 1e9 : length(p-uCam);
  vec4 q2 = uInv*vec4(vUv*2.-1., .5, 1.); if(t>1e8) d = normalize(q2.xyz/q2.w-uCam);
  if(t>1e8){ float s = max(dot(d,uSol),0.); c += vec3(1.,.82,.55)*(smoothstep(.99955,.9998,s)*14.+pow(s,900.)*1.4+pow(s,60.)*.05); }
  vec2 e = esf(uCam,d,113.); vec2 pl = esf(uCam,d,99.4); if(pl.x>0. && pl.x<t) t = pl.x;
  float a = max(e.x,0.), b = min(e.y,t);
  if(b>a){ const int N = 12; float ds = (b-a)/float(N); vec3 s = vec3(0.); float od = 0.; float mu = dot(d,uSol);
    for(int i=0;i<N;i++){ vec3 x = uCam+d*(a+(float(i)+.5)*ds); float r = length(x); float den = exp(-max(r-100.,0.)/2.7)*ds; float el = dot(x/r,uSol); float li = smoothstep(-.20,.22,el);
      od += den; vec3 col = mix(vec3(1.05,.36,.13), vec3(.17,.42,1.), smoothstep(-.08,.34,el)); s += col*li*den*exp(-od*.022); }
    float f = .75+.45*mu*mu+.6*pow(max(mu,0.),24.); c = c*exp(-od*vec3(.0045,.0085,.0165)) + s*f*(z>=.99999 ? .031+.034*uDia : .0145); if(z>=.99999) c += vec3(.045,.125,.30)*uDia*(1.-smoothstep(.0,1.,max(dot(d,normalize(uCam)),0.))*.45); }
  c += texture2D(uB,vUv).rgb*.42;
  c = mix(c, c*vec3(1.15,.55,.6)+vec3(.02,.0,.004), uRoja*.7);
  // curva suave que respeta el color
  c = max(c,0.); float m = max(c.r,max(c.g,c.b)); float k = m<.7 ? m : .7+(1.-exp(-(m-.7)/.42))*.3; c *= k/max(m,1e-4); c = mix(c, vec3(k), smoothstep(1.2,5.,m)*.6);
  c = max(mix(vec3(dot(c,vec3(.25,.62,.13))), c, 1.07),0.); c = pow(c, vec3(1./2.15));
  if(uZa>0.){ vec2 v = (vUv-uZc)*vec2(uAlto,1.); float r = length(v); float in_ = smoothstep(uZr,uZr-.04,r); vec3 inv = 1.-c; inv = mix(inv, inv.brg, .55); float gr = dot(c,vec3(.3,.59,.11)); vec3 par = mix(vec3(gr)*vec3(.82,.86,1.05), inv, uZa>1. ? uZa-1. : 0.); c = mix(c, par, in_); c += exp(-pow((r-uZr)*26.,2.))*vec3(.9,.8,.5)*step(uZr,2.2); }
  vec2 vv = vUv-.5; c *= 1.-dot(vv,vv)*.32; c += (azar(gl_FragCoord.xy+uT)-.5)*.014;
  gl_FragColor = vec4(c,1.);
}`;
const FS_BAJA = `precision highp float; varying vec2 vUv; uniform sampler2D uC; uniform vec2 uP; uniform float uU; void main(){ vec3 s = vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ vec3 c = min(texture2D(uC,vUv+vec2(i,j)*uP).rgb, vec3(12.)); s += c*(i==0?2.:1.)*(j==0?2.:1.); } s = clamp(s/16.,0.,12.); if(uU>0.){ float m = max(s.r,max(s.g,s.b)); s *= max(m-uU,0.)/max(m,1e-4); } gl_FragColor = vec4(s,1.); }`;
const FS_SUBE = `precision highp float; varying vec2 vUv; uniform sampler2D uC; uniform vec2 uP; void main(){ vec3 s = vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s += texture2D(uC,vUv+vec2(i,j)*uP).rgb*(i==0?2.:1.)*(j==0?2.:1.); gl_FragColor = vec4(s/16.,1.); }`;
const VS_PANT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`;

function mat(vs, fs, o = {}, u = {}) { return new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...U, ...u }, ...o }); }
function iniciaVista(lienzo) {
  const r = V.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', stencil: false }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
  V.movil = matchMedia('(pointer: coarse)').matches; V.px = Math.min(devicePixelRatio || 1, V.movil ? 1.5 : 1.75); U.uRuido.value = creaRuido3D();
  V.esc = new THREE.Scene(); V.esc.matrixWorldAutoUpdate = true; V.cam = new THREE.PerspectiveCamera(38, 1, .1, 1500);
  V.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: V.movil ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), generateMipmaps: false });
  V.bl = [0,1,2,3,4].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); q.frustumCulled = false; V.pan = new THREE.Scene(); V.pan.add(q); V.quad = q; V.camP = new THREE.Camera();
  V.mPost = new THREE.ShaderMaterial({ vertexShader: VS_PANT, fragmentShader: FS_POST, depthTest: false, depthWrite: false, uniforms: { uC: { value: V.rt.texture }, uD: { value: V.rt.depthTexture }, uB: { value: V.bl[0].texture }, uInv: { value: new THREE.Matrix4() }, uCam: U.uCam, uSol: U.uSol, uT: U.uT, uAlto: { value: 1 }, uNF: { value: new THREE.Vector2(.1, 1500) }, uTan: { value: 1 }, uDia: { value: 0 }, uZa: { value: 0 }, uZr: { value: 0 }, uZc: { value: new THREE.Vector2(.5, .5) }, uRoja: U.uRoja } });
  V.mBaja = new THREE.ShaderMaterial({ vertexShader: VS_PANT, fragmentShader: FS_BAJA, depthTest: false, depthWrite: false, uniforms: { uC: { value: null }, uP: { value: new THREE.Vector2() }, uU: { value: 0 } } });
  V.mSube = new THREE.ShaderMaterial({ vertexShader: VS_PANT, fragmentShader: FS_SUBE, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, uniforms: { uC: { value: null }, uP: { value: new THREE.Vector2() } } });
  // Terreno y mar comparten malla
  const N = G.N, g = V.gTerr = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(G.p, 3)); g.setIndex(new THREE.BufferAttribute(G.tri, 1));
  const at = (n, k, T = Float32Array, norm = false) => { const a = new THREE.BufferAttribute(new T(N * k), k, norm); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  V.aN = at('normal', 3); V.a1 = at('a1', 4); V.a2 = at('a2', 4); V.a3 = at('a3', 4, Uint8Array, true); V.a4 = at('a4', 1);
  const pon = (m, o = 0) => { m.frustumCulled = false; m.renderOrder = o; V.esc.add(m); return m; };
  V.terr = pon(new THREE.Mesh(g, mat(VS_TERR, FS_TERR)));
  V.mar = pon(new THREE.Mesh(g, mat(VS_MAR, FS_MAR, { transparent: true, depthWrite: true })), 5);
  V.nub = pon(new THREE.Mesh(new THREE.SphereGeometry(107.2, 96, 64), mat(VS_ESF, FS_NUBE, { transparent: true, depthWrite: false, side: THREE.DoubleSide })), 20);
  V.mObj = mat(VS_OBJ, FS_OBJ, { side: THREE.DoubleSide }, { uFijo: { value: 0 } }); V.mFijo = mat(VS_OBJ, FS_OBJ, { side: THREE.DoubleSide }, { uFijo: { value: 1 } });
  V.rio = pon(new THREE.Mesh(new THREE.BufferGeometry(), mat(VS_CINTA, FS_CINTA, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, { uRio: { value: 1 } })), 2);
  V.cam_ = pon(new THREE.Mesh(new THREE.BufferGeometry(), mat(VS_CINTA, FS_CINTA, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, { uRio: { value: 0 } })), 3);
  // Estrellas y luna
  { const n = 5200, p = new Float32Array(n * 3), c = new Float32Array(n * 3), a = creaAzar(5); for (let i = 0; i < n; i++) { let x = a()*2-1, y = a()*2-1, z = a()*2-1; if (i % 2) { const k = a() * 6.283; x = Math.cos(k); z = Math.sin(k) ; y = x * .5 + (a() + a() + a() - 1.5) * .34; } const l = Math.hypot(x, y, z) || 1; p.set([x/l*900, y/l*900, z/l*900], 3*i); const b = Math.min(.93, Math.pow(a(), 5) * 2 + .16), t = a(); c.set([b*(.8+.4*t), b*.92, b*(1.2-.4*t)], 3*i); }
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(p, 3)); e.setAttribute('color', new THREE.BufferAttribute(c, 3)); V.est = pon(new THREE.Points(e, new THREE.ShaderMaterial({ vertexShader: `attribute vec3 color; varying vec3 c; uniform float px; void main(){ c = color; gl_Position = projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position.z = gl_Position.w*.999999; gl_PointSize = px*(1.1+color.g*1.5); }`, fragmentShader: `varying vec3 c; uniform float br; void main(){ float r = length(gl_PointCoord-.5); gl_FragColor = vec4(c*br*smoothstep(.5,.1,r),1.); }`, uniforms: { px: { value: V.px }, br: { value: 1 } }, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })), -10); }
  V.luna = pon(new THREE.Mesh(new THREE.SphereGeometry(9, 48, 32), mat(VS_ESF, GLSL + `uniform float uLuces; varying vec3 vD, vP; void main(){ vec3 d = normalize(vD); vec4 a = texture(uRuido,d*.35), b = texture(uRuido,d*1.1); vec3 n = normalize(d+(b.rgb-.5)*.6); float l = max(dot(n,uSol),0.); vec3 c = mix(vec3(.42,.40,.42),vec3(.78,.75,.70),smoothstep(.4,.6,a.r))*(.75+b.g*.5); c = c*(l*1.35+.012); c = mix(c, vec3(1.3,.09,.05)*(.45+b.g+a.r*.4), uRoja); float s = texture(uRuido,d*4.).r; c += uLuces*vec3(1.6,1.,.45)*smoothstep(.74,.82,s)*(1.-smoothstep(0.,.15,l))*step(d.y,.4); gl_FragColor = vec4(c,1.); }`, {}, { uLuces: { value: 0 } })), 0);
  V.rtS = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); U.uSom.value = V.rtS.depthTexture; V.camS = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);
  V.mSom = new THREE.ShaderMaterial({ vertexShader: VS_OBJ, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }', uniforms: { ...U, uSom: { value: null } }, side: THREE.DoubleSide });
  creaModelos(); mide(); addEventListener('resize', mide);
}
function mide() { const w = innerWidth, h = innerHeight, p = V.px, W = Math.max(2, Math.round(w * p)), H = Math.max(2, Math.round(h * p)); V.w = w; V.h = h; V.r.setPixelRatio(p); V.r.setSize(w, h, false); V.rt.setSize(W, H); V.bl.forEach((b, i) => b.setSize(Math.max(2, W >> i + 1), Math.max(2, H >> i + 1))); V.cam.aspect = w / h; V.cam.fov = w < h ? 50 : 38; V.cam.updateProjectionMatrix(); V.mPost.uniforms.uAlto.value = w / h; }

// ─── Datos del mundo → atributos ───
function pasaTerreno() { // altura y normales
  const N = G.N, P = G.p, n = V.aN.array, h = S.h, t = G.tri; n.fill(0);
  const R = G._R ||= new Float32Array(N); for (let i = 0; i < N; i++) R[i] = radioH(h[i]) + (h[i] > 0 ? h[i] * 7 : 0); // relieve algo exagerado en la luz
  for (let k = 0; k < t.length; k += 3) { const a = t[k]*3, b = t[k+1]*3, c = t[k+2]*3, ra = R[t[k]], rb = R[t[k+1]], rc = R[t[k+2]]; const ax = P[a]*ra, ay = P[a+1]*ra, az_ = P[a+2]*ra, ux = P[b]*rb-ax, uy = P[b+1]*rb-ay, uz = P[b+2]*rb-az_, vx = P[c]*rc-ax, vy = P[c+1]*rc-ay, vz = P[c+2]*rc-az_, x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx; for (const q of [a, b, c]) { n[q] += x; n[q+1] += y; n[q+2] += z; } }
  for (let i = 0; i < N; i++) { const l = Math.hypot(n[3*i], n[3*i+1], n[3*i+2]) || 1; n[3*i] /= l; n[3*i+1] /= l; n[3*i+2] /= l; } V.aN.needsUpdate = true;
}
function rgbDe(p) { if (p._c) return p._c; let c; if (p.rgb) { const h = parseInt(p.rgb.slice(1), 16); c = [(h>>16)/255, (h>>8&255)/255, (h&255)/255]; } else { const [h, s, l] = COLP[p.col % COLP.length]; c = hsl(h, s, l); } Object.defineProperty(p, '_c', { value: c, enumerable: false }); return c; }
function hsl(h, s, l) { const f = n => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; }
const css = c => `rgb(${c.map(x => Math.round(x * 255)).join(',')})`;
function pasaCapas() {
  const N = G.N, a = V.a1.array, b = V.a2.array, c = V.a3.array, l = V.a4.array; l.fill(0);
  for (let i = 0; i < N; i++) { const q = 4*i; a[q] = S.h[i]; a[q+1] = S.T[i]; a[q+2] = S.hum[i] + S.lluvia[i]; a[q+3] = S.veg[i]; b[q] = S.fuego[i]; b[q+1] = S.lava[i]; b[q+2] = S.ceniza[i]; b[q+3] = S.cult[i]; const d = S.dueno[i]; const x = d >= 0 ? G.mCiu.get(d) : null; if (x) { const r = rgbDe(pueb(x.p)); c[q] = r[0]*255; c[q+1] = r[1]*255; c[q+2] = r[2]*255; c[q+3] = 255; } else c[q] = c[q+1] = c[q+2] = c[q+3] = 0; }
  for (const x of S.ciudades) { const e = pueb(x.p).ed, k = [.1,.16,.2,.28,.55,1.5,2.1][e] * lim(x.pob / 60, .25, 1.6); l[x.c] = Math.max(l[x.c], k); if (e > 3) vecinos(x.c, j => { if (!esMar(j)) { l[j] = Math.max(l[j], k * .55); if (e > 4 && x.pob > 120) vecinos(j, m => { if (!esMar(m)) l[m] = Math.max(l[m], k * .3); }); } }); }
  V.a1.needsUpdate = V.a2.needsUpdate = V.a3.needsUpdate = V.a4.needsUpdate = true;
}
function cinta(caminos, geo) { // [{pts:[[x,y,z]...], w:[...], col}]
  const p = [], c = [], u = [], ix = [];
  for (const k of caminos) { const n = k.pts.length; for (let i = 0; i < n; i++) { const a = k.pts[Math.max(0, i-1)], b = k.pts[Math.min(n-1, i+1)], o = k.pts[i], l = Math.hypot(...o); let tx = b[0]-a[0], ty = b[1]-a[1], tz = b[2]-a[2]; let sx = o[1]*tz-o[2]*ty, sy = o[2]*tx-o[0]*tz, sz = o[0]*ty-o[1]*tx; const m = Math.hypot(sx, sy, sz) || 1, w = k.w[i] / m; sx *= w; sy *= w; sz *= w; const q = 1 + .05 / l; p.push((o[0]+sx)*q, (o[1]+sy)*q, (o[2]+sz)*q, (o[0]-sx)*q, (o[1]-sy)*q, (o[2]-sz)*q); c.push(...k.col, ...k.col); u.push(1, -1); if (i) { const v = p.length / 3 - 4; ix.push(v, v+1, v+2, v+1, v+3, v+2); } } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setAttribute('u', new THREE.Float32BufferAttribute(u, 1)); geo.setIndex(ix); geo.computeBoundingSphere();
}
const ptoCelda = i => { const r = radioH(S.h[i]); return [G.p[3*i]*r, G.p[3*i+1]*r, G.p[3*i+2]*r]; };
const mezP = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
function alisa(l) { const P = l.map(ptoCelda), r = [P[0]]; for (let i = 0; i < P.length - 1; i++) { r.push(mezP(P[i], P[i+1], .25), mezP(P[i], P[i+1], .75)); } r.push(P.at(-1)); return r; }
function pasaRios() {
  const R = G.rio, hij = new Uint8Array(G.N), L = []; for (let i = 0; i < G.N; i++) if (R[i] && G.baja[i] >= 0) hij[G.baja[i]] = 1;
  const vis = new Uint8Array(G.N); for (let i = 0; i < G.N; i++) if (R[i] && !hij[i] && S.T[i] > -9) { const l = []; let j = i; while (j >= 0) { l.push(j); if (vis[j] || !R[j]) break; vis[j] = 1; j = G.baja[j]; } if (l.length > 2) { const p = alisa(l); L.push({ pts: p, w: p.map((_, q) => { const c = l[Math.min(l.length - 1, Math.floor(q / 2))]; return lim(.05 + Math.sqrt(R[c] || R[l[Math.max(0, l.length - 2)]]) * .021, .08, .42) * Math.min(1, .3 + q * .2); }), col: [.04,.20,.29] }); } }
  cinta(L, V.rio.geometry); G.riosSucios = false;
}
function pasaCaminos() { cinta((S.caminos || []).filter(k => k.cam.length > 1).map(k => { const p = alisa(k.cam); const e = pueb(ciud(k.a)?.p)?.ed || 0; return { pts: p, w: p.map(() => .05 + e * .006), col: e > 4 ? [.16,.16,.18] : [.50,.38,.24] }; }), V.cam_.geometry); G.caminosSucios = false; }

// ─── Cámara ───
const C = { f: new V3(0, 0, 1), n: new V3(0, 1, 0), d: 330, dm: 330, giro: 0, incl: 0, vuelo: null, sacude: 0 };
const incl = () => lim(mezcla(0, 1.12, 1 - suave(14, 120, C.d)) + C.incl, 0, 1.36);
function mueve(dx, dy) { // desplaza el foco en unidades del mundo
  const e = new V3().crossVectors(C.n, C.f); C.f.addScaledVector(e, dx / G.R).addScaledVector(C.n, dy / G.R).normalize(); C.n.addScaledVector(C.f, -C.n.dot(C.f)).normalize();
}
function rota(a) { C.n.applyAxisAngle(C.f, a); }
function vuela(c, d) { const p = new V3(...dirCelda(c)); C.vuelo = { a: C.f.clone(), b: p, t: 0, d0: C.dm, d1: d ?? Math.min(C.dm, 60), dur: lim(C.f.angleTo(p) * .9 + .6, .8, 2.4) }; }
function camara(dt) {
  if (C.vuelo) { const v = C.vuelo; v.t += dt / v.dur; const k = suave(0, 1, v.t), an = v.a.angleTo(v.b); if (an > 1e-4) { const s = Math.sin(an); C.f.copy(v.a).multiplyScalar(Math.sin((1-k)*an)/s).addScaledVector(v.b, Math.sin(k*an)/s).normalize(); } C.n.addScaledVector(C.f, -C.n.dot(C.f)); if (C.n.lengthSq() < 1e-6) C.n.set(1, 0, 0); C.n.normalize(); C.dm = mezcla(v.d0, v.d1, k) + Math.sin(k * Math.PI) * an * 45; if (v.t >= 1) C.vuelo = null; }
  C.d += (C.dm - C.d) * Math.min(1, dt * 7);
  // endereza el norte cuando se ve el planeta entero
  if (C.d > 130 && !C.vuelo) { const nr = new V3(0, 1, 0).addScaledVector(C.f, -C.f.y); if (nr.lengthSq() > .02) { nr.normalize(); C.n.lerp(nr, Math.min(1, dt * .8)).addScaledVector(C.f, -C.n.dot(C.f)).normalize(); } }
  const p = incl(), cel = C.cel = celdaEn(C.f.x, C.f.y, C.f.z, C.cel || 0), rs = Math.max(radioEn(C.f.x, C.f.y, C.f.z, cel), radioH(S.mar)); C.rs = C.rs ? C.rs + (rs - C.rs) * Math.min(1, dt * 5) : rs;
  const F = C.f.clone().multiplyScalar(mezcla(C.rs, G.R * .0, suave(150, 330, C.d))); const cam = V.cam, dd = C.d + (C.rs - F.length());
  cam.position.copy(F).addScaledVector(C.f, Math.cos(p) * dd).addScaledVector(C.n, -Math.sin(p) * dd);
  const q = cam.position.clone().normalize(), cc = celdaEn(q.x, q.y, q.z, cel), mn = Math.max(radioEn(q.x, q.y, q.z, cc), radioH(S.mar)) + .8; if (cam.position.length() < mn) cam.position.setLength(mn);
  if (C.sacude > 0) { C.sacude = Math.max(0, C.sacude - dt * .9); const k = C.sacude * C.sacude * Math.min(3, C.d * .012); cam.position.x += Math.sin(U.uT.value * 71) * k; cam.position.y += Math.sin(U.uT.value * 83 + 1) * k; }
  cam.up.copy(p > 1.2 ? C.f : C.n); cam.up.copy(C.n).multiplyScalar(Math.cos(p)).addScaledVector(C.f, Math.sin(p)); cam.lookAt(F);
  const dy = C.desY = mezcla(C.desY || 0, UI.hist ? .1 : 0, Math.min(1, dt * 4)); if (C.despl || dy > .001) { cam.setViewOffset(V.w, V.h, (C.despl || 0) * V.w, dy * V.h, V.w, V.h); } else if (cam.view) cam.clearViewOffset();
  const alt = Math.max(.6, cam.position.length() - 101); cam.near = lim(alt * .12, .06, 40); cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
}
function rayoEn(x, y) { // píxel → dirección en el planeta, o null
  const o = V.cam.position, d = new V3(x / V.w * 2 - 1, 1 - y / V.h * 2, .5).unproject(V.cam).sub(o).normalize(); let R = G.R + .5, p = null;
  for (let k = 0; k < 7; k++) { const b = o.dot(d), c = o.lengthSq() - R * R, h = b * b - c; if (h < 0) return p; p = o.clone().addScaledVector(d, -b - Math.sqrt(h)).normalize(); const i = celdaEn(p.x, p.y, p.z, C.cel || 0); R = Math.max(radioEn(p.x, p.y, p.z, i), radioH(S.mar)); } return p;
}
function aPantalla(v) { const p = v.clone().project(V.cam); return [(p.x + 1) / 2 * V.w, (1 - p.y) / 2 * V.h, p.z]; }
const visible = d => { const c = V.cam.position; return d.dot(c) > G.R * .985; };

function sombras() { // mapa de sombras alrededor de lo que se mira
  const f = 1 - suave(95, 150, C.d), e = C.f.dot(U.uSol.value); U.uSomOn.value = f * suave(-.02, .12, e); if (U.uSomOn.value < .01) return;
  const k = V.camS, E = UI.pie ? 8 : lim(C.d * 1.25, 14, 95), F = C.f.clone().multiplyScalar(C.rs).addScaledVector(C.n, UI.pie ? 3.6 : C.d * .35 * Math.sin(incl())); k.left = k.bottom = -E; k.right = k.top = E; k.position.copy(F).addScaledVector(U.uSol.value, 110); k.up.copy(C.n); k.lookAt(F); k.updateProjectionMatrix(); k.updateMatrixWorld(); U.uSmat.value.copy(k.projectionMatrix).multiply(k.matrixWorldInverse);
  const r = V.r; k.layers.set(1); V.esc.overrideMaterial = V.mSom; r.setRenderTarget(V.rtS); r.clear(); r.render(V.esc, k); V.esc.overrideMaterial = null;
}
function pinta() {
  sombras(); { const h = V.cam.position.length(); V.est.material.uniforms.br.value = 1 - .97 * lim((165 - h) / 50, 0, 1) * suave(-.12, .2, V.cam.position.dot(U.uSol.value) / h) * (1 - (UI.nocheK || 0)); } const r = V.r; r.setRenderTarget(V.rt); r.setClearColor(0x000000, 1); r.clear(); r.render(V.esc, V.cam);
  const paso_ = (m, dst) => { V.quad.material = m; r.setRenderTarget(dst); r.render(V.pan, V.camP); };
  let src = V.rt.texture, w = V.rt.width, h = V.rt.height; for (let i = 0; i < V.bl.length; i++) { V.mBaja.uniforms.uC.value = src; V.mBaja.uniforms.uP.value.set(1 / w, 1 / h); V.mBaja.uniforms.uU.value = i ? 0 : .95; r.setRenderTarget(V.bl[i]); r.clear(); paso_(V.mBaja, V.bl[i]); src = V.bl[i].texture; w = V.bl[i].width; h = V.bl[i].height; }
  for (let i = V.bl.length - 1; i > 0; i--) { V.mSube.uniforms.uC.value = V.bl[i].texture; V.mSube.uniforms.uP.value.set(1 / V.bl[i].width, 1 / V.bl[i].height); paso_(V.mSube, V.bl[i-1]); }
  { const u = V.mPost.uniforms, h = V.cam.position.length(), sb = lim((150 - h) / 44, 0, 1), di_ = suave(-.08, .28, V.cam.position.dot(U.uSol.value) / h); u.uNF.value.set(V.cam.near, V.cam.far); u.uTan.value = 1 / (2 * Math.tan(V.cam.fov * RAD / 2)); u.uDia.value = sb * di_ * (1 - (UI.nocheK || 0)); }
  V.mPost.uniforms.uInv.value.copy(V.cam.projectionMatrix).multiply(V.cam.matrixWorldInverse).invert(); paso_(V.mPost, null);
}
