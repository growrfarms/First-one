'use strict';
/* Costa 3D: terreno, vegetación, rocas, pueblo, faro, muelle, botes y aves. Se repite cada P metros. Requiere THREE. */
function crearCosta(scene, U) {
const P = 2400, NC = 1024, mix = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sst = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const BASE = { sem: 1, alt: 90, acan: .45, palm: 230, arb: 1150, roca: '#7d6a55', hier: '#4f7a35', are: '#d8bd8c', casas: 34, faro: 1, muelle: 1, islas: 6, sombr: 40, botes: 9 };
const LUG = {
  Amanecer: { sem: 3, alt: 80, acan: .35 }, Arrecife: { sem: 11, alt: 150, acan: .5, palm: 330, hier: '#3f8a34', roca: '#5f5a50', are: '#ecd9b0' }, Atardecer: { sem: 21, alt: 100, acan: .55, roca: '#8d5f45', hier: '#6f7440' }, Tormenta: { sem: 31, alt: 170, acan: .85, palm: 0, roca: '#4d5254', hier: '#48613f', casas: 12, sombr: 0, botes: 2 },
  'Caleta Vieja': { sem: 41, alt: 60, acan: .2, casas: 60, botes: 16 }, 'Punta Espina': { sem: 52, alt: 120, acan: .75, roca: '#a08562', hier: '#7c8a48', palm: 90 }, 'Faro Roto': { sem: 63, alt: 90, acan: .95, palm: 0, roca: '#5a5d5c', casas: 6, sombr: 0, muelle: 0, faro: 2, botes: 2 }, 'Bahía Cobriza': { sem: 74, alt: 130, acan: .5, roca: '#9a5636', hier: '#7a7038', are: '#d79a68' },
  'Los Tres Picos': { sem: 85, alt: 330, acan: .5, palm: 300, hier: '#2f7a38', roca: '#565048', islas: 9 }, 'Isla Vidrio': { sem: 96, alt: 110, acan: .15, palm: 420, are: '#f3e6cb', hier: '#4b9440', faro: 0 }, 'Muro Negro': { sem: 107, alt: 210, acan: 1, palm: 0, arb: 260, roca: '#33363a', hier: '#3f5142', are: '#4a4846', casas: 0, sombr: 0, muelle: 0, botes: 0, islas: 10 }, 'La Catedral': { sem: 118, alt: 280, acan: .9, roca: '#8a6a58', palm: 60, casas: 14, islas: 12 }
};
let sd = 1; const rs = () => { sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e37 | 0; return (sd >>> 8 & 0xffff) / 65536; }, ra = (a, b) => a + rs() * (b - a);
/* ruido repetible en x */
let tab = new Float32Array(65536); const val = (i, j, n) => tab[((((i % n) + n) % n) * 131 + ((j % 499) + 499) % 499 * 977 + n * 13) & 65535];
const rn = (x, z, n) => { const s = n / P; x *= s; z *= s; const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return mix(mix(val(i, j, n), val(i + 1, j, n), a), mix(val(i, j + 1, n), val(i + 1, j + 1, n), a), b); };
const fbm = (x, z, n, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * rn(x, z + i * 71, n); n *= 2; a *= .5; } return s / (1 - Math.pow(.5, o)); };
let C = BASE; const punta = x => { const v = fbm(x, 0, 5, 2); return sst(.56, .8, v); };
const orilla = x => 112 + (fbm(x, 900, 8, 3) - .5) * 70 - punta(x) * 62, acant = x => sst(1 - C.acan - .16, 1 - C.acan + .16, fbm(x, 1700, 9, 2) * .8 + punta(x) * .55);
function alto(x, z) { const u = z - orilla(x), k = acant(x); if (u < 0) return u * mix(.055, .5, k);
  const ri = 1 - Math.abs(fbm(x, z, 14, 5) * 2 - 1), cer = sst(20, 420, u) * C.alt * (.25 + 1.25 * ri * ri), du = sst(28, 60, u) * (2.2 + 3 * fbm(x, z, 60, 3)), pl = Math.min(u, 34) * .075 + du + cer;
  const w = u + (fbm(x, z, 90, 4) - .5) * 15, hc = (10 + 26 * fbm(x, 300, 24, 3)) * (.7 + punta(x) * .7), esc = Math.min(1, Math.max(0, w) / 11), ter = mix(esc, Math.floor(esc * 5) / 5 + sst(.55, 1, esc * 5 % 1) / 5, .6), ac = ter * hc + (fbm(x, z, 160, 3) - .5) * 5 * sst(0, 4, u) + sst(12, 60, u) * 4 + cer; return mix(pl, ac, k); }

/* ---------- Sombreado común ---------- */
const COM = 'uniform float t;uniform sampler2D ft,wt;uniform samplerCube env;uniform vec3 sun,sunC,hor;uniform float nub;', FIN = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
const LUZ = `float nubo(vec2 p){return mix(1.,.45,smoothstep(.45,.62,texture2D(ft,p*.0011+t*.0016).b)*smoothstep(.2,.6,nub));}
vec3 amb(vec3 n){return textureCubeLodEXT(env,normalize(n+vec3(0.,.45,0.)),7.).rgb;}
vec3 aire(vec3 c,vec3 P){vec3 d=P-cameraPosition;float l=length(d);d/=l;vec3 h=textureCubeLodEXT(env,normalize(vec3(d.x,max(d.y,.02),d.z)),3.).rgb;return mix(c,h,(1.-exp(-pow(l*.00115,1.35)))*mix(1.,.55,clamp(P.y*.004,0.,1.)));}`;
const cz = new THREE.DataTexture(new Float32Array(NC * 4), NC, 1, THREE.RGBAFormat, THREE.FloatType); cz.wrapS = THREE.RepeatWrapping; cz.minFilter = cz.magFilter = THREE.NearestFilter; U.cz.value = cz;
const own = { roca: { value: new THREE.Color() }, hier: { value: new THREE.Color() }, are: { value: new THREE.Color() }, noche: { value: 0 } }, UU = Object.assign({}, U, own);
const tm = new THREE.ShaderMaterial({ uniforms: UU, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: 'attribute float u;varying vec3 P,N;varying float W;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normal;W=u;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: `precision highp float;varying vec3 P,N;varying float W;uniform vec3 roca,hier,are;${COM}${LUZ}
  vec4 tr3(vec3 p,float s){vec3 b=abs(normalize(N));b=pow(b,vec3(4.));b/=b.x+b.y+b.z;return texture2D(ft,p.zy*s)*b.x+texture2D(ft,p.xz*s)*b.y+texture2D(ft,p.xy*s)*b.z;}
  vec4 tri(float s){return tr3(P,s);}
  float rel(vec3 p,float ce){vec4 q=tr3(p,.047);return q.b*3.2+q.r*1.1+tr3(p,.21).b*.75*ce;}
  void main(){vec3 n=normalize(N);float dist=length(cameraPosition-P);vec4 a=tri(.011),b=tri(.047),c=tri(.21);float ce=1./(1.+dist*.006);
    vec3 T1=normalize(cross(n,vec3(.31,.2,.93))),T2=cross(n,T1);float ee=.3+dist*.0035,h0=rel(P,ce);vec3 gr=(T1*(rel(P+T1*ee,ce)-h0)+T2*(rel(P+T2*ee,ce)-h0))/ee;float pe=1.-n.y;
    float es=smoothstep(.2,.46,pe+(b.b-.5)*.32);vec3 m=normalize(n-gr*mix(.25,1.05,es));
    float ban=P.y*.42+a.b*5.+b.b*1.2,st=smoothstep(.2,.8,abs(fract(ban)-.5)*2.);vec3 rc=roca*mix(.55,1.25,st*.5+c.b*.35+a.b*.25)*mix(vec3(1.),vec3(1.16,.98,.82),texture2D(ft,vec2(P.y*.021,.3)).b);rc*=1.-.45*smoothstep(.62,.95,b.r);rc=mix(rc,hier*.36,smoothstep(.56,.75,b.b)*.5*smoothstep(4.,16.,P.y));
    vec3 pa=hier*vec3(.92,.74,.8)*mix(.35,1.05,a.b*.5+c.a*.3+b.a*.35);pa=mix(pa,hier*vec3(1.5,1.02,.62),smoothstep(.5,.75,a.a+b.b*.2-.1)*.6);vec4 cp=texture2D(ft,P.xz*.085),cq=texture2D(ft,P.xz*.031+.4);float bo=smoothstep(.42,.58,cq.b*.55+a.b*.45+smoothstep(20.,120.,P.y)*.22-.06)*(1.-es);float copa=cp.g*.65+c.g*.35*ce+.12;pa=mix(pa,hier*mix(vec3(.13,.2,.13),vec3(.62,.72,.42),copa*copa)*(.75+.5*cq.a),bo);
    vec3 ar=are*(.82+.25*c.a+.1*b.b);float ola=sin(t*.55+P.x*.021+a.b*5.)*.5+.5,mo=smoothstep(1.35,.35,P.y);ar*=mix(1.,.5,mo);
    float ha=smoothstep(2.4,4.2,P.y+(b.b-.5)*3.+(c.b-.5)*1.4);vec3 col=mix(ar,pa,ha);col=mix(col,rc*mix(.55,1.,smoothstep(.3,2.6,P.y+b.b)),es);
    float ndl,wr=max(dot(m,sun)*.6+.4,0.)*.35,ao=mix(.55,1.,smoothstep(.25,.6,a.b*.4+b.b*.6));float so=nubo(P.xz);
    m=normalize(m+(vec3(cp.r,.5,cp.b)-.5)*1.1*bo);ndl=max(dot(m,sun),0.);vec3 l=amb(m)*.8*ao+sunC*so*(ndl*.62+wr*ha*(1.-es)*.4);col*=l;
    vec3 V=normalize(cameraPosition-P);col+=textureCubeLodEXT(env,reflect(-V,vec3(0.,1.,0.)),3.).rgb*mo*(1.-es)*.28*pow(1.-max(V.y,0.),3.);
    float li=.12+ola*.75+(b.b-.5)*.5,fo=smoothstep(li+.05,li-.08,P.y)*smoothstep(.12,.55,c.r+b.b*.4+smoothstep(li-.28,li,P.y)*.5);col=mix(col,amb(vec3(0.,1.,0.))*.75+sunC*.28*so,fo*.9*(1.-es*.6));
    float sal=es*smoothstep(1.6+ola*2.,.2,P.y+b.b*1.5);col=mix(col,amb(vec3(0.,1.,0.))*.75+sunC*.28,sal*.85);
    gl_FragColor=vec4(aire(col,P),1.);${FIN}}` });
/* c: rgb + a (0..1 mece con el viento, 2 ala, 3 flota, 4 ventana, 5 roca, 6 luz de faro) */
const om = new THREE.ShaderMaterial({ uniforms: UU, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: `attribute vec4 c;varying vec3 P,N,K,O;varying float A,I;uniform float t,vie;void main(){mat4 m=modelMatrix;float id=0.;vec3 p=position,n=normal;
  #ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix;id=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
  #endif
  if(c.a>1.5&&c.a<2.5)p.y+=abs(p.x)*sin(t*(6.+id*3.)+id*40.)*.62;vec4 w=m*vec4(p,1.);if(c.a<1.5)w.xz+=vec2(sin(t*1.3+w.x*.06+id*6.),cos(t*1.1+w.z*.07+id*9.))*c.a*(.12+.5*vie)+vec2(.5*vie*c.a,0.);if(c.a>2.5&&c.a<3.5)w.y+=sin(t*.8+id*9.)*.22;
  P=w.xyz;O=p;N=normalize(mat3(m)*n);K=c.rgb;A=c.a;I=id;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `precision highp float;varying vec3 P,N,K,O;varying float A,I;uniform vec3 roca,hier;uniform float noche;${COM}${LUZ}
  void main(){vec3 n=normalize(N),V=normalize(cameraPosition-P);if(!gl_FrontFacing)n=-n;vec3 col=K;float so=nubo(P.xz),tr=0.,ao=1.;
    if(A<1.5&&A>.02){float g=texture2D(ft,P.xy*.31+P.zz*.17).g,h=texture2D(ft,P.xz*.23).b;col*=mix(.5,1.35,g*.55+h*.45);col*=mix(vec3(.85,.95,.7),vec3(1.25,1.08,.75),I);tr=.5;ao=mix(.4,1.,clamp(n.y*.5+.55,0.,1.));n=normalize(n+vec3(g-.5,h-.5,g-h)*.9);}
    if(A>4.5&&A<5.5){vec4 b=texture2D(ft,P.xy*.05+P.zz*.031),c=texture2D(ft,P.xz*.17);col=roca*mix(.45,1.3,b.b*.6+c.b*.4)*mix(.4,1.,smoothstep(.2,2.,P.y));col=mix(col,hier*.34,smoothstep(.6,.9,n.y)*smoothstep(7.,14.,P.y+b.b*6.));n=normalize(n+(vec3(b.b,c.b,b.g)-.5)*.9);col=mix(col,vec3(1.1),smoothstep(1.4+sin(t*.6+I*9.)*.6,.2,P.y+c.b*1.2)*.8);}
    vec3 l=amb(n)*.8*ao+sunC*so*(max(dot(n,sun),0.)*.62+tr*(max(dot(-n,sun),0.)*.5+pow(max(dot(-V,sun),0.),4.)*.5));col*=l;
    if(A>3.5&&A<4.5)col=mix(textureCubeLodEXT(env,reflect(-V,n),2.).rgb*.5,vec3(2.6,1.5,.55)*step(.35,fract(I*7.+floor(O.x*.7)*.37)),noche);
    if(A>5.5)col=vec3(3.,2.4,1.4)*(.4+2.4*pow(max(0.,cos(t*1.1)),24.));
    gl_FragColor=vec4(aire(col,P),1.);${FIN}}` });

/* ---------- Piezas ---------- */
const col = h => new THREE.Color(h).convertSRGBToLinear(), qq = new THREE.Quaternion(), MM = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), qq.setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
function une(ps) { const p = [], n = [], c = []; for (let [g, m, h, a] of ps) { g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); const q = col(h), k = g.attributes.position.count; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); for (let i = 0; i < k; i++) c.push(q.r, q.g, q.b, typeof a === 'function' ? a(p[p.length - 3 * (k - i) + 1]) : a || 0); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('c', new THREE.Float32BufferAttribute(c, 4)); return o; }
const caja = new THREE.BoxGeometry(1, 1, 1), cil = (a, b, h, n = 10, m = 1) => new THREE.CylinderGeometry(a, b, h, n, m);
function hojas() { const p = [], n = [], T = (a, b, c) => { p.push(...a, ...b, ...c); const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); if (u.y < 0) u.negate(); u.y += .6; u.normalize(); for (let i = 0; i < 3; i++) n.push(u.x, u.y, u.z); };
  for (let f = 0; f < 15; f++) { const a = f * 2.4, el = .9 - (f % 5) * .3, L = 3.5 + rs() * .8, ca = Math.cos(a), sa = Math.sin(a), at = s => { const r = L * s * (1 - .14 * s), y = L * (el * s - (el + 1.05) * .75 * s * s); return [ca * r + 1.1, 9 + y, sa * r]; };
    for (let i = 0; i < 11; i++) { const s = .1 + i * .083, A = at(s), B = at(s + .07), D = at(Math.min(1, s + .2)), w = .95 * Math.sin(Math.PI * Math.min(1, s * .86 + .12)); for (const g of [-1, 1]) T(A, B, [D[0] - sa * w * g, D[1] - .28 * w, D[2] + ca * w * g]); } }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return o; }
function bulto(s, d = 1, k = .3) { const g = new THREE.IcosahedronGeometry(1, d).toNonIndexed(), a = g.attributes.position, N = []; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), f = 1 + k * (Math.sin(x * 3.1 + s) * Math.cos(z * 2.7 + s * 2) + .5 * Math.sin(y * 5 + s * 3 + x * 4)); a.setXYZ(i, x * f, y * f, z * f); } g.computeVertexNormals(); if (d) for (let i = 0; i < a.count; i++) { const v = new THREE.Vector3(a.getX(i), a.getY(i), a.getZ(i)).normalize(), m = new THREE.Vector3(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)).lerp(v, k < .25 ? .3 : .6).normalize(); g.attributes.normal.setXYZ(i, m.x, m.y, m.z); } return g; }
const tronco = cil(.13, .24, 9.2, 7, 7); { const a = tronco.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) + 4.6, s = y / 9.2; a.setXYZ(i, a.getX(i) * (1 + .1 * Math.sin(y * 9)) + 1.1 * s * s, y, a.getZ(i)); } tronco.computeVertexNormals(); }
const techo = new THREE.CylinderGeometry(.01, .78, .55, 4, 1); techo.rotateY(Math.PI / 4);
const vela = new THREE.BufferGeometry(); vela.setAttribute('position', new THREE.Float32BufferAttribute([.15, 1.3, 0, .15, 9, 0, -3.2, 1.4, .5, .4, 1.2, 0, .3, 8, 0, 3.4, 1, .35], 3)); vela.computeVertexNormals();
const casco = new THREE.SphereGeometry(1, 14, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2), ala = new THREE.BufferGeometry(); ala.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .22, 0, 0, -.22, 1.15, .1, -.18, 0, 0, .22, 0, 0, -.22, -1.15, .1, -.18, -.07, 0, .5, .07, 0, .5, 0, 0, -.55], 3)); ala.computeVertexNormals();
const casa = (p, t) => une([[caja, MM(0, 1.6, 0, 6, 3.2, 5), p], [techo, MM(0, 4.1, 0, 6.6, 3.2, 5.6), t], [caja, MM(-1.6, 1.7, -2.52, 1.2, 1.1, .06), '#222', 4], [caja, MM(1.6, 1.7, -2.52, 1.2, 1.1, .06), '#222', 4], [caja, MM(0, 1, -2.52, 1, 2, .08), '#5a3a22'], [caja, MM(-3.02, 1.7, 0, .06, 1.1, 1.6), '#222', 4], [caja, MM(0, .12, -3.6, 6, .2, 2.4), '#8a6a48'], [caja, MM(0, 3, -3.7, 6.2, .1, 2.3, 0, .16), t]]);
sd = 5; const GEO = { palma: une([[tronco, null, '#7a6047', y => cl(y / 9) ** 2 * .9 + .021], [hojas(), null, '#41682a', 1]]), arbol: une([[cil(.18, .3, 3, 6), MM(0, 1.5, 0), '#4a3827'], [bulto(1), MM(0, 4, 0, 2.6, 1.9, 2.5), '#3f6f2a', .35], [bulto(2), MM(1.6, 3.1, .7, 1.7, 1.3, 1.7), '#4b7d2f', .3], [bulto(3), MM(-1.5, 3.3, -.6, 1.8, 1.3, 1.6), '#386526', .3]]), mata: une([[bulto(4), MM(0, .5, 0, 1.3, .9, 1.2), '#54803a', .25]]),
  roca: une([[bulto(7, 2, .2), null, '#fff', 5]]), casa: [casa('#efe6d4', '#a4492f'), casa('#6fa3ad', '#6b6f73'), casa('#e2b45c', '#8a3f2d'), casa('#f4f1ea', '#40606b')], bote: une([[casco, MM(0, .7, 0, 4.4, 1.3, 1.25), '#f3f1ea', 3], [caja, MM(0, .72, 0, 7.4, .08, 2), '#a77f52', 3], [caja, MM(-1, 1.1, 0, 2.2, .8, 1.3), '#ffffff', 3], [cil(.05, .07, 9.4, 6), MM(.2, 5.2, 0), '#8c8c8c', 3], [vela, null, '#fbf7ec', 3]]), sombrilla: ['#e8380d', '#ffc21a', '#1c8fb0', '#f4f1ea'].map(h => une([[cil(.03, .03, 2.1, 5), MM(0, 1, 0), '#ddd'], [new THREE.ConeGeometry(1.3, .55, 10, 1, true), MM(0, 2.1, 0), h], [caja, MM(1.3, .2, 0, .7, .1, 1.8), '#fff']])), ave: une([[ala, MM(0, 0, 0, 1.25), '#f4f4f0', 2]]),
  faro: une([[cil(1.9, 3, 5.4, 20), MM(0, 2.7, 0), '#f2eee4'], [cil(1.62, 1.95, 5.4, 20), MM(0, 8.1, 0), '#c23a22'], [cil(1.35, 1.65, 5.4, 20), MM(0, 13.5, 0), '#f2eee4'], [cil(2.1, 2.1, .35, 20), MM(0, 16.4, 0), '#33383b'], [cil(1, 1, 1.9, 12), MM(0, 17.5, 0), '#fff', 6], [new THREE.ConeGeometry(1.6, 1.3, 16), MM(0, 19.1, 0), '#8f2a18'], [caja, MM(5, 1.5, 0, 5, 3, 4), '#efe9da'], [techo, MM(5, 3.8, 0, 5.6, 3, 4.6), '#8f2a18']]), roto: une([[cil(2.1, 3, 5.4, 20), MM(0, 2.7, 0), '#c9c4b6'], [cil(1.75, 2.1, 4.6, 20), MM(.1, 7.6, 0, 1, 1, 1, 0, 0, -.03), '#8f4a3a'], [cil(1.2, 1.7, 2.2, 5), MM(.5, 10.6, .3, 1, 1, 1, .4, .2, -.25), '#b7b2a6'], [bulto(3, 1, .2), MM(4, .6, -2, 1.3), '#b7b2a6'], [bulto(9, 1, .2), MM(-3.4, .5, -3, 1), '#8f4a3a']]),
  muelle: une([[caja, MM(0, 3, -30, 3.4, .25, 62), '#8a7152'], ...Array.from({ length: 22 }, (_, i) => [cil(.17, .2, 6, 7), MM(i % 2 ? 1.5 : -1.5, .2, -3 - (i >> 1) * 5.4), '#5d4a37']), ...[-1.6, 1.6].map(x => [caja, MM(x, 4, -30, .08, .1, 62), '#a88a63']), ...Array.from({ length: 24 }, (_, i) => [caja, MM(i % 2 ? 1.6 : -1.6, 3.5, -2 - (i >> 1) * 5.2, .09, 1, .09), '#a88a63']), [caja, MM(0, 4.6, -57, 4, 3, 4), '#d9d1bd'], [techo, MM(0, 6.8, -57, 5, 3, 5), '#2f6f80']]) };

/* ---------- Armado ---------- */
const tr = [new THREE.Group(), new THREE.Group()]; tr.forEach(g => scene.add(g)); let inst = [], act = '', q0 = 1, aves = [], avm = null;
function pone(g, ms, fijo) { if (!ms.length) return; for (const t of tr) { const m = new THREE.InstancedMesh(g, om, ms.length); ms.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; m.fijo = fijo; m.tot = ms.length; t.add(m); inst.push(m); } }
function armar(L, noche) {
  own.noche.value = noche; const k = L.n; if (act === k) return; act = k; C = { ...BASE, ...(LUG[k] || L.cos || {}) }; sd = C.sem * 7919; for (let i = 0; i < 65536; i++) tab[i] = rs();
  for (const t of tr) { for (const m of [...t.children]) { t.remove(m); if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); } } inst = []; own.roca.value.copy(col(C.roca)); own.hier.value.copy(col(C.hier)); own.are.value.copy(col(C.are));
  for (let i = 0; i < NC; i++) cz.image.data[i * 4] = orilla(i / NC * P); cz.needsUpdate = true;
  const us = [-40, -20, -9, -3]; for (let u = 0; u < 24; u += 1.15) us.push(u); for (let u = 24, d = 2; u < 900; d *= 1.115, u += d) us.push(u); const nx = 600, m = us.length, p = new Float32Array((nx + 1) * m * 3), w = new Float32Array((nx + 1) * m), ix = [];
  for (let i = 0, o = 0; i <= nx; i++) { const x = i * P / nx, oz = orilla(x); for (let j = 0; j < m; j++, o++) { p[o * 3] = x; p[o * 3 + 1] = alto(x % P, oz + us[j]); p[o * 3 + 2] = oz + us[j]; w[o] = us[j]; if (i && j) ix.push(o, o - m, o - 1, o - 1, o - m, o - m - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('u', new THREE.BufferAttribute(w, 1)); g.setIndex(ix); g.computeVertexNormals(); { const n = g.attributes.normal; if (n.getY(m * 9 + 30) < 0) for (let i = 0; i < n.array.length; i++) n.array[i] *= -1; for (let j = 0; j < m; j++) { const a = nx * m + j; for (let c = 0; c < 3; c++) n.array[j * 3 + c] = n.array[a * 3 + c] = (n.array[j * 3 + c] + n.array[a * 3 + c]) / 2; } }
  for (const t of tr) { const e = new THREE.Mesh(g, tm); e.frustumCulled = false; t.add(e); }
  const busca = (n, u0, u1, ok, f, pot = 1) => { const r = []; for (let i = 0, c = 0; i < n * 30 && c < n; i++) { const x = rs() * P, u = u0 + (u1 - u0) * Math.pow(rs(), pot), z = orilla(x) + u, y = alto(x, z), s = Math.abs(alto(x, z + 1.5) - y) / 1.5 + Math.abs(alto((x + 1.5) % P, z) - y) / 1.5; if (ok(x, u, y, s)) { r.push(f(x, y, z)); c++; } } return r; };
  const an = () => rs() * 6.283;
  pone(GEO.palma, busca(C.palm, 19, 95, (x, u, y, s) => y > 1.7 && s < .75, (x, y, z) => MM(x, y - .2, z, ra(.75, 1.25), ra(.7, 1.3), ra(.75, 1.25), an()), 1.5));
  pone(GEO.arbol, busca(C.arb, 34, 430, (x, u, y, s) => y > 3.5 && s < 1 && fbm(x, u, 40, 2) > .47, (x, y, z) => { const k = ra(.8, 1.9); return MM(x, y - .3, z, k, k * ra(.85, 1.2), k, an()); }, 1.6));
  pone(GEO.mata, busca(C.arb, 14, 130, (x, u, y, s) => y > 2.4 && s < 1.3 && fbm(x, u, 40, 2) > .42, (x, y, z) => MM(x, y - .1, z, ra(.6, 1.7), ra(.6, 1.5), ra(.6, 1.7), an()), 1.4));
  pone(GEO.roca, busca(170, -16, 9, (x, u) => acant(x) > .5, (x, y, z) => { const k = Math.pow(rs(), 2.2) * 4.6 + .7; return MM(x, Math.max(-.4, y * .6), z, k * ra(.8, 1.4), k * ra(.7, 1.5), k, an(), ra(-.3, .3)); }).concat(Array.from({ length: C.islas }, (_, i) => { const k = ra(6, 17), x = (i + rs()) * P / C.islas, f = i % 3 === 1; return MM(x, -k * .15, f ? orilla(x) - ra(26, 46) : -ra(150, 620), f ? k * .5 : k * ra(1, 2.4), k * ra(.9, 2.3) * (f ? .7 : 1.5), f ? k * .5 : k * ra(1, 1.8), an()); })), 1);
  const cs = busca(C.casas, 42, 125, (x, u, y, s) => y > 2.6 && s < .42, (x, y, z) => MM(x, y - .25, z, ra(.9, 1.35), ra(.9, 1.5), ra(.9, 1.3), ra(-.35, .35))); GEO.casa.forEach((h, i) => pone(h, cs.filter((_, j) => j % 4 === i), 1));
  const so = busca(C.sombr, 9, 21, (x, u, y, s) => acant(x) < .25 && y > .9, (x, y, z) => MM(x, y, z, 1, 1, 1, an(), ra(-.12, .12))); GEO.sombrilla.forEach((h, i) => pone(h, so.filter((_, j) => j % 4 === i), 1));
  pone(GEO.bote, Array.from({ length: C.botes }, () => { const x = rs() * P; return rs() < .6 ? MM(x, 0, orilla(x) - ra(24, 42), ra(.7, 1.3), ra(.7, 1.3), ra(.7, 1.3), an()) : MM(x, 0, -ra(140, 520), 1.7, 1.7, 1.7, an()); }), 1);
  if (C.faro) { let b = 0, v = -1; for (let x = 0; x < P; x += 8) { const e = punta(x) + acant(x) * .4 - Math.abs(x / P - .3) * .6; if (e > v) { v = e; b = x; } } const z = orilla(b) + 17; pone(C.faro > 1 ? GEO.roto : GEO.faro, [MM(b, Math.min(alto(b, z), alto(b, z + 3)) - .6, z, 1.35, 1.35, 1.35, .6)], 1); }
  if (C.muelle) { let b = 0, v = 9; for (let x = 0; x < P; x += 8) { const e = acant(x) + punta(x) + Math.abs(x / P - .62) * .5; if (e < v) { v = e; b = x; } } pone(GEO.muelle, [MM(b, 0, orilla(b) + 24, 1.1, 1, 1)], 1); }
  if (avm) scene.remove(avm); avm = new THREE.InstancedMesh(GEO.ave, om, 34); avm.frustumCulled = false; scene.add(avm); aves = Array.from({ length: 34 }, () => ({ c: rs() * 5 | 0, a: an(), r: ra(5, 30), v: ra(.2, .42), h: ra(9, 27) })); calidad(q0);
}
function calidad(q) { q0 = q; for (const m of inst) m.count = m.fijo ? m.tot : Math.ceil(m.tot * [.35, .7, 1, 1][q]); }
function mover(x, ver) { const i = Math.floor((x - 600) / P); tr[0].position.x = i * P; tr[1].position.x = (i + 1) * P; const t = U.t.value; if (avm) { aves.forEach((b, j) => { const a = b.a + t * b.v, cx = Math.floor(x / 420 + b.c - 1) * 420 + 170 + b.c * 31, cz = 48 + b.c % 3 * 22; avm.setMatrixAt(j, MM(cx + Math.cos(a) * b.r, b.h + Math.sin(a * 2 + j) * 2, cz + Math.sin(a) * b.r * .7, 1, 1, 1, -a, 0, .35)); }); avm.instanceMatrix.needsUpdate = true; } }
return { armar, mover, calidad, tr, kit: { une, caja, cil, bulto, MM, col }, ver(b) { for (const g of tr) g.visible = b; if (avm) avm.visible = b; } };
}
