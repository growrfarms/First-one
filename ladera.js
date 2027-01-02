'use strict';
/* Dibujo de la montaña fuera de pista: nieve virgen, pinos, rocas, hielo, labios de viento, troncos, huella y alud. Requiere THREE y montes.js */
function crearLadera(X) {
const { U, scene, clamp, lerp, ss, kit } = X, { une, caja, cil, bulto, MM, col } = kit, v3 = (x, y, z) => new THREE.Vector3(x, y, z), G = new THREE.Group(); G.visible = false; scene.add(G);
let sd = 5; const rs = () => { sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e37 | 0; return (sd >>> 8 & 0xffff) / 65536; }, ra = (a, b) => a + rs() * (b - a);
const NL = 12, own = { bru: { value: 1 }, noc: { value: 0 }, roca: { value: new THREE.Color() }, lam: { value: Array.from({ length: NL }, () => v3(0, -999, 0)) }, pol: { value: .3 } }, UU = Object.assign({}, U, own);
/* ---------- Luz común ---------- */
const FIN = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n';
const COM = `uniform float t,nub,bru,noc,pol;uniform sampler2D ft,wt,shm;uniform samplerCube env;uniform vec3 sun,sunC,hor;uniform mat4 shM;uniform vec3 lam[${NL}];
#include <packing>
float hs(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float sha(vec3 P){vec4 s=shM*vec4(P,1.);s.xyz/=s.w;if(s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;float r=0.;for(int i=0;i<9;i++){vec2 o=vec2(mod(float(i),3.)-1.,floor(float(i)/3.)-1.)*.0018;r+=step(s.z-.0007,unpackRGBAToDepth(texture2D(shm,s.xy+o)));}return r/9.;}
float nubo(vec2 p){return mix(1.,.5,smoothstep(.5,.66,texture2D(ft,p*.0009+t*.0013).b)*smoothstep(.2,.6,nub));}
vec3 amb(vec3 n){return textureCubeLodEXT(env,normalize(n+vec3(0.,.4,0.)),7.).rgb;}
vec3 faros(vec3 P,vec3 n){vec3 s=vec3(0.);if(noc>.5)for(int i=0;i<${NL};i++){vec3 d=lam[i]-P;float q=dot(d,d);if(q<1600.)s+=vec3(.62,.58,.5)*max(dot(n,normalize(d))*.8+.2,0.)*(1.-q/1600.)/(1.+q*.012);}return s;}
vec3 aire(vec3 c,vec3 P){vec3 d=P-cameraPosition;float l=length(d);d/=l;vec3 h=textureCubeLodEXT(env,normalize(vec3(d.x,max(d.y,.015),d.z)),3.5).rgb;return mix(c,h,1.-exp(-pow(l*.00092*bru,1.4)));}`;
/* ---------- Nieve ---------- */
const NFR = `precision highp float;varying vec3 P,N;varying vec4 A;uniform sampler2D mapa;uniform vec3 roca;${COM}
  void main(){vec3 n=normalize(N),toC=cameraPosition-P;float dist=length(toC);vec3 V=toC/dist;float ce=1./(1.+dist*.045),cl=1./(1.+dist*.008),pis=A.y,som=1.;vec2 p=P.xz;vec3 tinte=vec3(0.);float ti=0.,hue=0.;
  #ifdef RAMPA
    pis=.1;
  #else
    vec2 mu=vec2(A.w,A.x/112.+.5);if(abs(A.x)<55.6){vec4 k=texture2D(mapa,mu);som=k.r;}
  #endif
    vec4 a1=texture2D(ft,p*.039),a2=texture2D(ft,p*.16+.3),a3=texture2D(ft,p*.63+.7);
    vec2 g=vec2(texture2D(ft,p*.039+vec2(.012,0.)).b-a1.b,texture2D(ft,p*.039+vec2(0.,.012)).b-a1.b)*mix(8.,1.1,pis);
    g+=vec2(texture2D(ft,p*.16+vec2(.313,.3)).b-a2.b,texture2D(ft,p*.16+vec2(.3,.313)).b-a2.b)*mix(5.2,1.25,pis)*cl;
    g+=vec2(texture2D(ft,p*.63+vec2(.713,.7)).b-a3.b,texture2D(ft,p*.63+vec2(.7,.713)).b-a3.b)*mix(2.6,1.5,pis)*ce;
    // nieve trabajada por el viento: escamas alargadas y bordes cortados
    float vr=texture2D(ft,vec2(p.x*.021+a1.b*.12,p.y*.062)).b,v2=texture2D(ft,vec2(p.x*.021+a1.b*.12+.011,p.y*.062)).b,vz=smoothstep(.42,.66,texture2D(ft,p*.0061+.3).b);g.x+=(v2-vr)*11.*vz*cl;
    float ro=0.;
    #ifndef RAMPA
    {vec4 q=texture2D(ft,vec2(P.x*.05,P.z*.05+P.y*.09)),q2=texture2D(ft,vec2(P.x*.19+P.y*.23,P.z*.19));float in2=1.-n.y;ro=smoothstep(.3,.42,in2-A.z*.16+(q.b-.5)*(.24+.5*A.z)+(q2.b-.5)*(.16+.2*A.z));hue=mix(.8,2.,q.b*.6+q2.b*.4);g+=(vec2(q.b,q2.b)-.5)*1.5*ro;}
    #endif
    vec3 m=normalize(n-vec3(g.x,0.,g.y)*.62);float so=nubo(p)*som*sha(P+n*.03),ndl=dot(m,sun),dif=max(ndl*.86+.14,0.),ao=mix(.58,1.,smoothstep(.25,.62,a1.b*.55+a2.b*.45));
    vec3 cn=mix(vec3(.93,.955,.99),vec3(.88,.93,.985),pis*.5);
    vec3 am=amb(normalize(mix(n,m,.3)));float la=dot(am,vec3(.3,.5,.2));am=mix(am,vec3(la)*vec3(.8,.98,1.24),.45);
    cn=mix(cn,roca*hue,ro);
    vec3 l=am*.92*ao+sunC*so*dif*.64+faros(P,m);l+=sunC*vec3(.02,.06,.13)*smoothstep(-.35,.25,ndl)*(1.-dif)*so;
    vec3 c=cn*l;c=mix(c,tinte*l*1.05,ti*(.82+.18*a3.b));
    // brillo de los cristales: puntos que se encienden según el ángulo
    vec3 H=normalize(V+sun);float des=0.;{float lo=max(0.,log2(dist*.3)),e0=floor(lo),fl=lo-e0;for(int i=0;i<2;i++){float k=exp2(-(e0+float(i)));vec2 q=p*66.*k,id=floor(q);vec3 r=vec3(hs(id),hs(id+37.),hs(id+91.));vec3 mm=normalize(m+(r-.5)*1.5);float s=pow(max(dot(mm,H),0.),900.)*smoothstep(.4,.12,length(fract(q)-.5-(r.xy-.5)*.4));des+=s*(i==0?1.-fl:fl);}}
    c+=sunC*des*8.*so*(1.-ro)*exp(-dist*.012);c+=sunC*pow(max(dot(m,H),0.),mix(18.,42.,pis))*mix(.05,.13,pis)*so*max(ndl,0.)*(1.-ro);
    float fr=pow(1.-max(dot(m,V),0.),4.);c=mix(c,textureCubeLodEXT(env,reflect(-V,m),4.5).rgb,fr*.22*pis);
    gl_FragColor=vec4(aire(c,P),1.);${FIN}}`, NVS = 'attribute vec4 a;varying vec3 P,N;varying vec4 A;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normal;A=a;gl_Position=projectionMatrix*viewMatrix*w;}';
const blanco = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); t.needsUpdate = true; return t; })();
const matN = (tex, def) => new THREE.ShaderMaterial({ uniforms: Object.assign({}, UU, { mapa: { value: tex || blanco } }), defines: def || {}, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: NVS, fragmentShader: NFR }), mR = matN(null, { RAMPA: 1 });
/* ---------- Objetos. c.a: 0 liso, 1 follaje con nieve, 3 hielo, 4 ventana, 5 roca, 6 foco, 7 tela, 8 metal, 9 liso con nieve encima ---------- */
const mO = new THREE.ShaderMaterial({ uniforms: UU, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: `attribute vec4 c;varying vec3 P,N,K,O;varying float A,I;uniform float t;void main(){mat4 m=modelMatrix;float id=.5;vec3 p=position;
  #ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix;id=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
  #endif
  if(c.a>6.5&&c.a<7.5){float k=clamp(abs(p.z)*1.2,0.,1.);p.x+=sin(t*7.+p.z*5.+id*30.)*.09*k;p.y+=cos(t*6.+p.z*4.+id*20.)*.03*k;}vec4 w=m*vec4(p,1.);if(c.a>.5&&c.a<1.5)w.xz+=vec2(sin(t*1.1+id*9.),cos(t*.9+id*7.))*.012*p.y;
  P=w.xyz;O=p;N=normalize(mat3(m)*normal);K=c.rgb;A=c.a;I=id;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `precision highp float;varying vec3 P,N,K,O;varying float A,I;uniform vec3 roca;${COM}
  void main(){vec3 n=normalize(N),V=normalize(cameraPosition-P);if(!gl_FrontFacing)n=-n;vec3 c=K,ni=vec3(.92,.95,.99);float so=nubo(P.xz)*sha(P+n*.04),tr=0.,ao=1.,nv=0.,br=0.;vec4 b=texture2D(ft,P.xz*.21+P.y*.11),d=texture2D(ft,P.xy*.33+P.z*.23);
    if(A>.5&&A<1.5){c*=mix(.55,1.4,d.g*.6+b.b*.4)*mix(.85,1.2,I);nv=smoothstep(.22,.5,n.y+(b.b-.5)*1.1+(d.b-.5)*.5)*(.62+.38*pol);ao=mix(.38,1.,clamp(n.y*.5+.55,0.,1.))*mix(.62,1.,clamp(length(O.xz)*.55,0.,1.));n=normalize(n+vec3(d.b-.5,b.b-.5,d.g-.5)*.8);tr=.3;}
    if(A>4.5&&A<5.5){vec4 e=texture2D(ft,P.xy*.06+P.z*.04);c=roca*mix(.42,1.25,e.b*.6+b.b*.4);n=normalize(n+(vec3(e.b,b.b,d.b)-.5)*1.1);nv=smoothstep(.42,.62,n.y+(b.b-.5)*.6);}
    if(A>8.5)nv=smoothstep(.55,.8,n.y+(b.b-.5)*.25);
    c=mix(c,ni,nv);vec3 am=amb(n);am=mix(am,vec3(dot(am,vec3(.3,.5,.2)))*vec3(.84,.98,1.18),nv*.5);float df=dot(n,sun);vec3 l=am*.86*ao+sunC*so*(max(df*mix(1.,.86,nv)+.14*nv,0.)*.63+tr*(max(-df,0.)*.4))+faros(P,n);l+=vec3(.86,.93,1.)*hor*.16*max(-n.y*.5+.5,0.);
    if(A>2.5&&A<3.5){float f=pow(1.-max(dot(n,V),0.),3.);vec3 hi=mix(vec3(.12,.42,.62),vec3(.62,.86,.96),b.b*.7+f*.5+smoothstep(.1,.8,n.y)*.5);l=am+sunC*so*(max(df,0.)*.5+.16+.5*pow(max(dot(-V,sun),0.),3.));c=hi*l+textureCubeLodEXT(env,reflect(-V,n),2.).rgb*(.08+.4*f);c=mix(c,ni*(am*.9+sunC*so*max(df,0.)*.62),smoothstep(.45,.75,n.y+(b.b-.5)*.4));}
    else c*=l;
    if(A>7.5&&A<8.5)c=c*.55+textureCubeLodEXT(env,reflect(-V,n),2.5).rgb*(K*.7+.1)+sunC*pow(max(dot(n,normalize(V+sun)),0.),60.)*.7*so;
    if(A>3.5&&A<4.5)c=mix(textureCubeLodEXT(env,reflect(-V,n),2.).rgb*.45+K*l*.2,vec3(2.6,1.55,.6),max(noc,smoothstep(1.4,.9,dot(sunC,vec3(.4)))*.8));
    if(A>5.5&&A<6.5)c=mix(K*l,vec3(9.,6.8,4.2),noc);
    gl_FragColor=vec4(aire(c,P),1.);${FIN}}` });
/* ---------- Piezas ---------- */
const dep = (h, f) => (y => f(y));
function pino(ti, sg, s) { const P = [], T = (a, b, c) => P.push(...a, ...b, ...c); let q = s * 97 + 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < ti; i++) { const k = i / (ti - 1), y = .75 + Math.pow(k, .92) * 6.9, R = lerp(1.95, .34, Math.pow(k, .85)) * (.92 + r() * .16), h = lerp(2.1, 1.25, k), of = r() * 6.28, ox = (r() - .5) * .16, oz = (r() - .5) * .16, pt = []; for (let j = 0; j < sg; j++) { const a = of + j / sg * 6.2832, l = j % 2 ? .66 : 1, w = R * l * (.88 + r() * .24); pt.push([ox + Math.cos(a) * w, y - (j % 2 ? -.12 : .3 + r() * .16) * (1.1 - k * .6), oz + Math.sin(a) * w]); } const ap = [ox * .5, y + h, oz * .5], ce = [ox, y + .34, oz]; for (let j = 0; j < sg; j++) { const A = pt[j], B = pt[(j + 1) % sg]; T(ap, B, A); T(ce, A, B); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < n.count; i++) { const v = v3(n.getX(i), n.getY(i), n.getZ(i)); if (v.y > 0) v.lerp(v3(p.getX(i), .9, p.getZ(i)).normalize(), .35).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return une([[g, null, ['#29452f', '#31503a', '#263f33'][s % 3], 1], [cil(.1, .2, 1.7, 6), MM(0, .55, 0), '#4b3828', 0]]); }
const GEO = { pino: [pino(8, 12, 1), pino(7, 12, 2), pino(9, 10, 3)], pinoL: [pino(4, 6, 1), pino(4, 6, 2), pino(4, 6, 3)], roca: une([[bulto(7, 2, .26), null, '#fff', 5]]), hielo: une([[bulto(3, 1, .34), MM(0, .35, 0, .8, 1.25, .7), '#9fd4ea', 3], [bulto(8, 1, .3), MM(.7, .1, .4, .5, .7, .5), '#9fd4ea', 3]]), peni: une([[new THREE.ConeGeometry(.2, 1, 4, 1), MM(0, .42, 0, 1, 1, .42, 0, 0, -.18), '#cfe9f4', 3]]),
  poste: une([[cil(.05, .05, 1.5, 6), MM(0, .72, 0), '#e8380d', 0], [cil(.053, .053, .18, 6), MM(0, 1.25, 0), '#fff', 0]]), foco: une([[cil(.07, .11, 8.4, 7), MM(0, 4.2, 0), '#59626b', 8], [caja, MM(.4, 8.3, 0, 1.1, .22, .5, 0, 0, -.3), '#353b42', 0], [caja, MM(.42, 8.16, 0, .92, .08, .4, 0, 0, -.3), '#fff6df', 6]]),
  cabana: une([[caja, MM(0, 1.7, 0, 7, 3.6, 5.4), '#7a4a2c', 0], [caja, MM(0, .2, 0, 7.5, .6, 5.9), '#6b6660', 5], [new THREE.CylinderGeometry(.01, 3.9, 3.1, 4, 1).rotateY(Math.PI / 4), MM(0, 4.95, 0, 1.55, 1, 1.24), '#51331f', 9], [caja, MM(2.2, 5.4, .8, .7, 2.2, .7), '#6b6660', 9], [caja, MM(-1.9, 1.9, 2.72, 1.3, 1.2, .06), '#ffcf7a', 4], [caja, MM(1.7, 1.9, 2.72, 1.3, 1.2, .06), '#ffcf7a', 4], [caja, MM(0, 1.3, 2.74, .95, 2, .06), '#3c2415', 0], [caja, MM(-3.52, 1.9, 0, .06, 1.2, 1.6), '#ffcf7a', 4], [caja, MM(3.52, 1.9, 0, .06, 1.2, 1.6), '#ffcf7a', 4], [caja, MM(0, .3, 3.6, 7, .2, 1.8), '#8a5a36', 9]]),
  torre: une([[cil(.26, .44, 12.4, 10), MM(0, 6.2, 0), '#7c868f', 8], [caja, MM(0, 12.3, 0, .5, .4, 5.4), '#5d666e', 8], ...[-2.3, 2.3].map(z => [caja, MM(0, 12.62, z, 1.9, .24, .24), '#39414a', 0])]), silla: une([[cil(.035, .035, 2.5, 6), MM(0, -1.2, 0), '#48525b', 8], [caja, MM(0, -2.75, 0, .5, .1, 2), '#d8436b', 9], [caja, MM(-.26, -2.35, 0, .08, .8, 2), '#d8436b', 0], [cil(.03, .03, 2, 6), MM(.42, -2.3, 0, 1, 1, 1, 0, Math.PI / 2), '#ffd978', 0]]),
  alpaca: ['#f3ece0', '#8c5a3a', '#d8c3a2'].map((c, i) => une([[bulto(2 + i, 2, .1), MM(0, 1, 0, .62, .46, .4), c, 0], [cil(.13, .19, .85, 9), MM(.5, 1.52, 0, 1, 1, 1, 0, 0, -.22), c, 0], [bulto(5 + i, 1, .08), MM(.66, 2, 0, .25, .17, .16), c, 0], [bulto(4, 1, .08), MM(.88, 1.95, 0, .13, .1, .1), '#4a3a30', 0], ...[-.08, .08].map(z => [new THREE.ConeGeometry(.05, .22, 5), MM(.56, 2.24, z), c, 0]), ...[[.36, .2], [.36, -.2], [-.36, .2], [-.36, -.2]].map(([x, z]) => [cil(.075, .06, .8, 6), MM(x, .36, z), c, 0]), [cil(.205, .22, .16, 10), MM(.47, 1.34, 0, 1, 1, 1, 0, 0, -.22), ['#d8436b', '#18a7a5', '#ffb13b'][i], 0], [caja, MM(.42, 1.12, .2, .1, .4, .05), ['#d8436b', '#18a7a5', '#ffb13b'][i], 0]])) };

/* ---------- Armado de una montaña ---------- */
let C = null, clave = '', sucio = [], inst = [], seg = [], q0 = 1, lams = []; const nBase = GEO.pino.length;
const quita = () => { for (const m of sucio) { G.remove(m); if (m.isInstancedMesh) m.dispose(); else { m.geometry.dispose(); if (m.material.uniforms && m.material.uniforms.mapa && m.material !== mR) { m.material.uniforms.mapa.value.dispose(); m.material.dispose(); } if (m.material.map) { m.material.map.dispose(); m.material.dispose(); } } } sucio = []; inst = []; seg = []; };
const mete = m => { m.frustumCulled = m.frustumCulled && !m.isInstancedMesh; G.add(m); sucio.push(m); return m; };
/* Instancias repartidas en tramos de 90 m para no dibujar lo que queda atrás o lejos */
function pone(g, l, o = {}) { if (!l.length) return; const S = {}; for (const e of l) (S[Math.floor((e.x + 200) / 90)] = S[Math.floor((e.x + 200) / 90)] || []).push(e.m); for (const k in S) { const mk = ge => { const m = new THREE.InstancedMesh(ge, mO, S[k].length); S[k].forEach((x, i) => m.setMatrixAt(i, x)); m.tot = S[k].length; m.fijo = o.fijo; m.visible = false; return mete(m); }; seg.push({ a: k * 90 - 200, m: mk(g), l: o.lej ? mk(o.lej) : null, lim: o.lim || 700 }); } }
const TIL = 128, PXM = 6, AN = 56; // cada pieza del mapa de sombras cubre 128 m por 112 m
function mapas(sol) {
  const n = Math.ceil((C.L + 60 - C.X0) / TIL), cs = Array.from({ length: n }, () => { const c = document.createElement('canvas'), k = q0 ? 1 : .5; c.width = TIL * PXM * k; c.height = 2 * AN * PXM * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.k = k; return { c, g }; });
  const en = (xa, xb, f) => { for (let i = Math.max(0, Math.floor((xa - C.X0) / TIL)); i <= Math.min(n - 1, Math.floor((xb - C.X0) / TIL)); i++) f(cs[i].g, C.X0 + i * TIL, cs[i].g.k * PXM); };
  /* silueta proyectada en el suelo: (altura, ancho) pasa a (x, u) con la inclinación local */
  const pinta = (x, z, al, an, camino, a = .34) => { const e = 1.5, gx = (C.base(x + e, z) - C.base(x - e, z)) / (2 * e), gz = (C.base(x, z + e) - C.base(x, z - e)) / (2 * e), q = Math.max(.1, sol.y - gx * sol.x - gz * sol.z), dx = -sol.x / q, dz = -sol.z / q, ed = C.eje(x + .5) - C.eje(x - .5), hl = Math.hypot(dx, dz) || 1, px = -dz / hl, pz = dx / hl, kl = Math.min(1, 46 / (al * hl)); const u0 = z - C.eje(x), x1 = x + dx * al * kl; if (Math.abs(u0) > 90) return;
    en(Math.min(x, x1) - an, Math.max(x, x1) + an, (g, xi, s) => { for (const [ox, k] of [[-.05, 1.06], [.05, 1], [0, .92]]) { g.setTransform(dx * kl * s, (dz - ed * dx) * kl * s, px * s * k, (pz - ed * px) * s * k, (x + ox - xi) * s, (u0 + AN) * s); g.globalAlpha = a; g.fillStyle = '#0ff'; g.beginPath(); camino(g); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; }); };
  for (const g of cs) g.g.globalCompositeOperation = 'multiply';
  const copa = k => g => { g.moveTo(0, -.12 * k); for (const s of [-1, 1]) { const l = []; for (let i = 0; i < 6; i++) { const y = .8 + i * 1.32, r = 1.9 * (1 - i / 6.4); l.push([y * k, r * k * s], [(y + 1) * k, r * .56 * k * s]); } if (s > 0) l.reverse(); if (s < 0) for (const [a, b] of l) g.lineTo(a, b); else { g.lineTo(9.3 * k, 0); for (const [a, b] of l) g.lineTo(a, b); } } g.lineTo(0, .12 * k); };
  for (const a of C.AR) if (Math.abs(a.u) < 85) pinta(a.x, C.eje(a.x) + a.u, 9.3 * a.k, 2 * a.k, copa(a.k)); for (const r of C.RO) if (Math.abs(r.u) < 60) pinta(r.x, C.eje(r.x) + r.u, r.k * (r.h ? 1.9 : .9), r.k, g => { g.moveTo(-.2, -r.k * .95); g.quadraticCurveTo(r.k * 1.1, -r.k * .8, r.k * (r.h ? 1.7 : .8), 0); g.quadraticCurveTo(r.k * 1.1, r.k * .8, -.2, r.k * .95); }, .36);
  for (const e of C.som) pinta(e.x, e.z, e.h, e.w, g => { for (const [a, b, c, d] of e.r) g.rect(a, c, b - a, d - c); }, e.a || .36);
  return cs.map(({ c }) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
}
const MITAD = (() => { const a = []; for (let u = .85; u < 14; u += .85) a.push(u); for (let u = 15, d = 1.1; u < 52; d = Math.min(1.7, d * 1.05), u += d) a.push(u); a.push(54, 57, 61, 66, 73, 82, 94, 112, 150, 210); return a; })(), MTUB = (() => { const a = [.9, 1.8, 2.7, 3.4], P = MONTES.PIPE; for (let i = 0; i <= 13; i++) a.push(P.b + P.r * Math.sin(P.f * i / 13)); a.push(P.a + .3, P.a + 1.4, P.a + 3, P.a + 5, P.a + 6.5, P.a + 8, 20, 22, 24.5, 27.5, 31, 36, 43, 52, 65, 85, 115, 160, 220); return a; })();
function relieve(tex) {
  const M2 = C.pipe ? MTUB : MITAD, co = [...M2.map(x => -x).reverse(), 0, ...M2], m = co.length, L2 = 64, ixs = {}, idx = r => ixs[r] || (ixs[r] = (() => { const a = []; for (let i = 1; i < r; i++) for (let j = 1; j < m; j++) { const o = i * m + j; a.push(o, o - m, o - 1, o - 1, o - m, o - m - 1); } return new THREE.BufferAttribute(new Uint16Array(a), 1); })());
  const mats = tex.map(t => matN(t)), mF = matN(blanco), xf = C.L + MONTES_COLA - 6;
  for (let x0 = C.X0 + 2; x0 < xf; x0 += L2) { const fin = x0 > C.L + 40, st = fin ? 4 : 1, r = L2 / st + 1, H = new Float32Array((r + 2) * m), E = [], p = new Float32Array(r * m * 3), n = new Float32Array(r * m * 3), a = new Float32Array(r * m * 4), ti = Math.min(tex.length - 1, Math.floor((x0 + 1 - C.X0) / TIL)), xt = C.X0 + ti * TIL;
    for (let i = -1; i <= r; i++) { const x = x0 + i * st, e = C.eje(x); E.push(e); for (let j = 0; j < m; j++) H[(i + 1) * m + j] = C.base(x, e + co[j]); }
    for (let i = 0, o = 0; i < r; i++) { const x = x0 + i * st, e = E[i + 1], w = C.w(x); for (let j = 0; j < m; j++, o++) { const k = (i + 1) * m + j, ja = Math.max(0, j - 1), jb = Math.min(m - 1, j + 1), dz = co[jb] - co[ja], dy = H[(i + 1) * m + jb] - H[(i + 1) * m + ja], ez = E[i + 2] - E[i], ey = H[k + m] - H[k - m], ex = 2 * st, gz = dy / dz, gx = (ey - gz * ez) / ex, l = Math.hypot(gx, 1, gz), bor = j < 1 || j > m - 2;
        p[o * 3] = x; p[o * 3 + 1] = H[k] - (bor ? 70 : 0); p[o * 3 + 2] = e + co[j]; n[o * 3] = -gx / l; n[o * 3 + 1] = 1 / l; n[o * 3 + 2] = -gz / l; const au = Math.abs(co[j]); a[o * 4] = co[j]; a[o * 4 + 1] = 0; a[o * 4 + 2] = C.pipe ? 1 : 0; a[o * 4 + 3] = (x - xt) / TIL; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setIndex(idx(r)); g.computeBoundingSphere(); mete(new THREE.Mesh(g, x0 + 1 < C.X0 + tex.length * TIL ? mats[ti] : mF)); }
}
const MONTES_COLA = 616;
/* Labios de nieve hechos por el viento: sin pintura, con los costados tendidos */
function rampas() { for (const k of C.K) { const nx = Math.max(6, Math.round(k.l * 1.6)), nz = 8, p = [], a = [], ix = [], zc = C.uk(k), top = (i, j) => { const x = k.x - k.l * (1 - i / nx), z = zc + (j / nz * 2 - 1) * k.w; return [x, C.suelo0(x, z) + C.rh(k, x) + .02, z]; };
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { p.push(...top(i, j)); a.push(i / nx, j / nz * 2 - 1, 0, 0); if (i && j) { const o = i * (nz + 1) + j; ix.push(o, o - nz - 1, o - 1, o - 1, o - nz - 1, o - nz - 2); } }
    const cara = (l, f = 0) => { const o = p.length / 3; l.forEach(([x, y, z], i) => { const b = Math.min(C.base(x - .3, z), C.base(Math.min(x + .02, k.x + .4), z)) - .5; const h = Math.max(0, y - b - .4) * 1.25 * f, zb = z + h, bb = f ? Math.min(b, C.base(x - .3, zb) - .3) : b; p.push(x, y, z, x - Math.abs(h) * .25, bb, zb); a.push(.5, 0, 0, 0, .5, 0, 0, 0); if (i) { const q = o + i * 2; ix.push(q, q - 2, q + 1, q + 1, q - 2, q - 1); } }); };
    cara(Array.from({ length: nx + 1 }, (_, i) => top(i, 0)), -1); cara(Array.from({ length: nx + 1 }, (_, i) => top(i, nz)), 1); cara(Array.from({ length: nz + 1 }, (_, j) => top(nx, j)));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 4)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < (nx + 1) * (nz + 1); i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); g.computeBoundingSphere(); mete(new THREE.Mesh(g, mR)); } }
/* Barandas, cajones y troncos */
function rieles() { const ps = []; for (const r of C.RI) { const a = v3(r.x0, r.y0, r.z0), b = v3(r.x1, r.y1, r.z1), d = b.clone().sub(a), l = d.length(), qu = new THREE.Quaternion().setFromUnitVectors(v3(1, 0, 0), d.clone().normalize()), en = (g, x, y, z, sx, sy, sz, c, t, rot) => { const m = new THREE.Matrix4().compose(a.clone().add(v3(x * l, y, z).applyQuaternion(qu)), rot ? qu.clone().multiply(rot) : qu, v3(sx, sy, sz)); ps.push([g, m, c, t]); }, gi = new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), Math.PI / 2);
    if (r.t === 'caja') { en(caja, .5, -.05, 0, l, .1, .62, '#f4efe4', 0); for (const s of [-1, 1]) en(caja, .5, -.04, s * .31, l, .13, .045, '#9aa4ad', 8); for (let i = 0; i < 6; i++) en(caja, .08 + i * .168, .003, 0, l * .055, .012, .56, ['#d8436b', '#ff7a4d', '#ffb13b', '#18a7a5', '#ff7a4d', '#d8436b'][i], 0); en(caja, .5, -r.h * .55 - .1, 0, l * .97, r.h + .25, .5, '#451a2c', 9); }
    else if (r.t === 'tubo') { en(cil(.085, .085, 1, 14), .5, -.085, 0, 1, l, 1, '#ff7a4d', 8, gi); for (const x of [.03, .27, .5, .73, .97]) en(cil(.045, .05, 1, 8), x, -r.h * .5 - .3, 0, 1, r.h + .7, 1, '#59626b', 8); }
    else { en(cil(.24, .27, 1, 12), .5, -.24, 0, 1, l, 1, '#6d4a30', 9, gi); en(cil(.23, .23, .05, 12), 0, -.24, 0, 1, 1, 1, '#c79a6a', 0, gi); en(cil(.26, .26, .05, 12), 1, -.24, 0, 1, 1, 1, '#c79a6a', 0, gi); for (const x of [.14, .5, .86]) en(caja, x, -r.h * .5 - .34, 0, .4, r.h + .3, .7, '#4b3828', 9); } }
  if (ps.length) { const m = mete(new THREE.Mesh(une(ps), mO)); m.frustumCulled = false; } }
function armar(c, luz, calidad) {
  const k = c.m.n + '|' + c.tipo + '|' + luz.nom + '|' + (calidad ? 1 : 0); q0 = calidad; if (k === clave) { calid(calidad); return; } clave = k; quita(); C = c; sd = c.m.s * 31 + 7; own.roca.value.copy(col(c.m.roca)); own.noc.value = luz.nom === 'Noche' ? 1 : 0; own.bru.value = luz.nom === 'Nevada' ? 3.1 : luz.nom === 'Noche' ? 1.15 : 1; own.pol.value = c.m.pol; const e = C.eje, Y = (x, u) => C.base(x, e(x) + u), M = (x, u, d, ...r) => MM(x, Y(x, u) + d, e(x) + u, ...r), an = () => rs() * 6.283;
  for (const r of C.RI) { r.z0 = e(r.x0) + r.u0; r.z1 = e(r.x1) + r.u1; r.y0 = C.suelo0(r.x0, r.z0) + r.h; r.y1 = C.suelo0(r.x1, r.z1) + r.h; } C.som = [];
  for (const r of C.RI) { const n = Math.ceil((r.x1 - r.x0) / 1.5), w = { caja: .32, tubo: .09, tronco: .26 }[r.t]; for (let i = 0; i < n; i++) { const q = (i + .5) / n; C.som.push({ x: lerp(r.x0, r.x1, q), z: lerp(r.z0, r.z1, q), h: r.h, w: 1, r: [[r.t === 'tubo' ? r.h - .17 : 0, r.h, -.8, .8]], a: .3 }); } }
  for (const k of C.K) if (k.t >= 0) C.som.push({ x: k.x, z: C.uk(k), h: k.h, w: k.w, r: [[0, k.h - k.hd * .2, -k.w, k.w]], a: .2 });
  lams = [];
  // pinos en tres formas, con versión liviana para lo lejano
  const P = [[], [], []]; for (const a of C.AR) P[rs() * 3 | 0].push({ x: a.x, m: M(a.x, a.u, -.35 * a.k, a.k * ra(.9, 1.12), a.k, a.k * ra(.9, 1.12), an(), ra(-.03, .03), ra(-.03, .03)) }); P.forEach((l, i) => pone(GEO.pino[i], l, { lej: GEO.pinoL[i], lim: 620 }));
  pone(GEO.roca, C.RO.filter(r => !r.h).map(r => ({ x: r.x, m: M(r.x, r.u, r.k * .12, r.k * ra(.85, 1.3), r.k * ra(.7, 1.1), r.k, an(), ra(-.2, .2)) })), { fijo: 1 }); pone(GEO.hielo, C.RO.filter(r => r.h).map(r => ({ x: r.x, m: M(r.x, r.u, 0, r.k * 1.1, r.k * ra(1, 1.6), r.k, an()) })), { fijo: 1 });
  if (C.m.hie > .4) { const l = []; for (let i = 0; i < 60; i++) { const x0 = ra(-60, C.L + 60), s = rs() < .5 ? -1 : 1, u0 = s * (C.w(x0) + (C.pipe ? 12 : 6) + rs() * 20); for (let j = 0; j < 14; j++) { const x = x0 + ra(-3, 3), u = u0 + ra(-3, 3), k2 = ra(.6, 1.7); l.push({ x, m: M(x, u, -.05, k2, k2 * ra(.8, 1.5), k2, ra(-.3, .3)) }); } } pone(GEO.peni, l, { lim: 260 }); }
  rampas(); rieles();
  { const l = []; for (let i = 0; i < 2; i++) { const s = i % 2 ? 1 : -1, x = C.L + 40 + i * 26, u = s * (15 + i * 5); l.push({ x, m: M(x, u, -.7, 1.25, 1.25, 1.25, (s > 0 ? Math.PI : 0) + ra(-.4, .4)) }); C.som.push({ x, z: e(x) + u, h: 7, w: 5, r: [[0, 4, -4.4, 4.4], [4, 7, -2, 2]] }); } pone(GEO.cabana, l, { fijo: 1, lim: 900 }); }
  // un refugio al final de la bajada, con alpacas
  { const A = [[], [], []], jn = (x, u, n) => { for (let i = 0; i < n; i++) { const xx = x + ra(-5, 5), uu = u + ra(-1.6, 1.6); A[rs() * 3 | 0].push({ x: xx, m: M(xx, uu, -.04, 1, 1, 1, (u > 0 ? Math.PI / 2 : -Math.PI / 2) + ra(-.5, .5)) }); C.som.push({ x: xx, z: e(xx) + uu, h: 2, w: 1, r: [[.7, 1.35, -.6, .6], [0, .8, -.4, -.2], [0, .8, .2, .4], [1.2, 2.1, .3, .7]] }); } }; jn(C.L + 26, 13, 6); A.forEach((l, i) => pone(GEO.alpaca[i], l, { fijo: 1, lim: 240 })); }
  relieve(mapas(luz.sol)); calid(calidad); rastro.limpia();
}
function calid(q) { q0 = q; for (const s of seg) for (const m of [s.m, s.l]) if (m) m.count = m.fijo ? m.tot : Math.ceil(m.tot * [.45, .8, 1, 1][q]); }
/* Cada cuadro: tramos visibles y luz del casco */
function mover(p) { const LD = [90, 150, 230, 320][q0]; for (const s of seg) { const d = s.a - p.x, ve = d > -170 && d < s.lim; if (s.l) { const ce = d < LD; s.m.visible = ve && ce; s.l.visible = ve && !ce; } else s.m.visible = ve; } if (own.noc.value) for (let i = 0; i < NL; i++) i < 3 ? own.lam.value[i].set(p.x + [2, 11, 25][i], p.y + [2.4, 1.5, -1.5][i], p.z) : own.lam.value[i].set(0, -9999, 0); copos.material.uniforms.o.value.copy(p); }

/* ---------- Nieve que cae ---------- */
const copos = (() => { const N = 2600, p = new Float32Array(N * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < N * 3; i++) p[i] = Math.random(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { t: U.t, px: U.px, sunC: U.sunC, env: U.env, o: { value: v3(0, 0, 0) }, can: { value: 1 }, vto: { value: v3(1.5, 0, 2) } }, transparent: true, depthWrite: false,
  vertexShader: 'uniform float t,px,can;uniform vec3 o,vto;varying float k;void main(){vec3 b=vec3(26.,18.,26.);float id=fract(position.x*91.7+position.y*37.1);vec3 q=position*b+vec3(sin(t*1.3+id*40.)*.5,-t*(1.6+id*1.3),cos(t*1.1+id*30.)*.5)+vto*t;vec3 w=mod(q-o,b)-b*.5+o;vec4 m=viewMatrix*vec4(w,1.);float d=length(w-o);k=step(id,can)*smoothstep(13.,8.,d)*smoothstep(.7,2.4,-m.z);gl_PointSize=k<=0.?0.:clamp((.022+.03*id)*px/max(.5,-m.z),1.,px*.02);gl_Position=projectionMatrix*m;}',
  fragmentShader: `uniform vec3 sunC;uniform samplerCube env;varying float k;void main(){float r=length(gl_PointCoord-.5);vec3 a=textureCubeLodEXT(env,vec3(0.,1.,.2),7.).rgb;gl_FragColor=vec4(a*.9+sunC*.35,smoothstep(.5,.12,r)*k*.85);${FIN}}` })); m.frustumCulled = false; m.renderOrder = 4; G.add(m); return m; })();

/* ---------- Huella de la tabla ---------- */
const rastro = (() => { const N = 520, p = new Float32Array(N * 6), o = new Float32Array(N * 2), uv = new Float32Array(N * 4), ix = [], g = new THREE.BufferGeometry(); for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('o', new THREE.BufferAttribute(o, 1)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: UU, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6, vertexShader: 'attribute float o;varying float k;varying vec2 w;varying vec3 P;void main(){k=o;w=uv;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying float k;varying vec2 w;varying vec3 P;${COM}void main(){float e=abs(w.x);vec4 b=texture2D(ft,vec2(w.y*.31,w.x*.21)),d=texture2D(ft,vec2(w.y*1.3,w.x*.6+.3));float su=smoothstep(.86,.6,e+(d.b-.5)*.2),bo=smoothstep(.62,.8,e+(d.b-.5)*.18)*smoothstep(1.,.86,e);float al=max(su*.62,bo*.7)*smoothstep(0.,.2,k);if(al<.02)discard;vec3 am=amb(vec3(0.,1.,0.));am=mix(am,vec3(dot(am,vec3(.3,.5,.2)))*vec3(.74,.95,1.28),.6);float so=sha(P);vec3 c=mix(am*.86+sunC*so*(.2+.16*sign(w.x)*sign(-sun.z)*smoothstep(.1,.7,e)),am*.95+sunC*so*.62,bo)*(.86+.22*d.b)+faros(P,vec3(0.,1.,0.))*.8;gl_FragColor=vec4(aire(c*.93,P),al);${FIN}}` })); m.frustumCulled = false; m.renderOrder = 1; G.add(m);
  let l = [], ult = null, dis = 0; const pinta = () => { for (let i = 0; i < N; i++) { const q = l[Math.min(i, l.length - 1)]; if (!q) { o[i * 2] = o[i * 2 + 1] = 0; continue; } p.set(q.p, i * 6); o[i * 2] = o[i * 2 + 1] = i < l.length ? q.k * (1 - Math.pow(i / N, 4)) : 0; uv[i * 4] = -1; uv[i * 4 + 2] = 1; uv[i * 4 + 1] = uv[i * 4 + 3] = q.d; } for (const k of ['position', 'o', 'uv']) g.attributes[k].needsUpdate = true; };
  /* x, z: centro; w: medio ancho; dx, dz: dirección en el suelo; k: 0 en el aire */
  return { limpia() { l = []; ult = null; pinta(); }, pasa(x, z, w, dx, dz, k) { if (!C) return; const m2 = Math.hypot(dx, dz) || 1, px = -dz / m2 * w, pz = dx / m2 * w, q = { p: [x - px, C.alto(x - px, z - pz) + .015, z - pz, x + px, C.alto(x + px, z + pz) + .015, z + pz], k, d: dis }; if (ult && Math.hypot(x - ult[0], z - ult[1]) < .32) { if (l.length) l[0] = q; } else { if (ult) dis += Math.hypot(x - ult[0], z - ult[1]); q.d = dis; ult = [x, z]; l.unshift(q); if (l.length > N) l.length = N; } pinta(); } }; })();

/* ---------- Alud: frente que rueda, con nube de polvo ---------- */
const alud = (() => { const nx = 22, nz = 46, p = [], ix = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { p.push(i / nx, 0, j / nz * 2 - 1); if (i && j) { const o = i * (nz + 1) + j; ix.push(o, o - nz - 1, o - 1, o - 1, o - nz - 1, o - nz - 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(p.length), 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: UU, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec3 P,N;void main(){P=position;N=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec3 P,N;${COM}void main(){vec3 n=normalize(N),V=normalize(cameraPosition-P);if(n.y<0.)n=-n;vec4 a=texture2D(ft,P.zy*.045+vec2(0.,t*.22)),b=texture2D(ft,P.zy*.12+vec2(.3,t*.42)),c=texture2D(ft,P.xz*.05-vec2(t*.2,0.));n=normalize(n+(vec3(a.b,b.b,c.b)-.5)*1.7);float r=a.b*.5+b.b*.5;vec3 am=amb(n);am=mix(am,vec3(dot(am,vec3(.3,.5,.2)))*vec3(.82,.98,1.2),.5);vec3 k=vec3(.94,.96,1.)*(am*mix(.62,1.08,smoothstep(.3,.7,r))+sunC*max(dot(n,sun)*.6+.4,0.)*.6*mix(.6,1.,r))+faros(P,n);gl_FragColor=vec4(aire(k,P),1.);${FIN}}` })); m.frustumCulled = false; m.visible = false; G.add(m); const pos = g.attributes.position, fila = new Float32Array(nz + 1);
  return { m, pon(xa, al) { const e = C.eje, t = U.t.value; for (let i = 0, o = 0; i <= nx; i++) for (let j = 0; j <= nz; j++, o++) { const v = j / nz * 2 - 1, k = i / nx, x0 = xa - k * 30 + 5 * (1 - v * v) - 2, u = v * 52, zz = e(x0) + u, n1 = C.vn(u * .16 + 7, k * 5 - t * 1.6) - .5, n2 = C.vn(u * .5, k * 13 - t * 3.4 + 50) - .5, f = Math.pow(Math.sin(Math.PI * Math.min(1, k * 1.5 + .001) * .5), .55), h = al * f * (1 - .45 * v * v) * (1 + n1 * .75 + n2 * .4) + (k > .7 ? 0 : 0); let x = x0 + (1 - k) * (n1 * 7 + n2 * 2.6); if (i) x = Math.min(x, fila[j] - .14); fila[j] = x; pos.setXYZ(o, x, C.base(x, zz) - .4 + h, zz); } pos.needsUpdate = true; g.computeVertexNormals(); m.visible = true; } }; })();

return { G, armar, mover, calid, own, copos, rastro, alud, get C() { return C; }, ver(b) { G.visible = b; } };
}
