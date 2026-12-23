'use strict';
/* Mundo: isla de tela, cielo, agua, pasto, pelaje por capas y utilería. */
const V3 = THREE.Vector3, PI = Math.PI;
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
const mez = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
let semilla = 7;
const rnd = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };

const ruido = (() => {
  const g = new Float32Array(65536); for (let i = 0; i < 65536; i++) g[i] = rnd() * 2 - 1;
  const v = (x, y) => g[((y & 255) << 8) | (x & 255)];
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y); let f = x - i, h = y - j;
    f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h);
    return mez(mez(v(i, j), v(i + 1, j), f), mez(v(i, j + 1), v(i + 1, j + 1), f), h);
  };
})();
const fbm = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1, y * 2.1) * .28 + ruido(x * 4.3, y * 4.3) * .14;

/* ---------- Geografía ---------- */
const ALDEA = { x: 0, z: 45 }, LAGO = { x: -60, z: 0 }, TORRE = { x: 62, z: -5 }, ARENA = { x: 0, z: -64, r: 25, y: 8 };
const NIVEL_LAGO = 3;
const CINTAS = [[0, 52, 0, 8], [0, 8, -31, 0], [0, 8, 50, -3], [0, 8, 0, -44]];
function distCinta(x, z) {
  let m = 1e9;
  for (const [a, b, c, d] of CINTAS) {
    const ux = c - a, uz = d - b, t = lim(((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz), 0, 1);
    m = Math.min(m, Math.hypot(x - a - ux * t, z - b - uz * t));
  }
  return m;
}
function alturaCruda(x, z) {
  const r = Math.hypot(x, z);
  let h = 4.2 + fbm(x * .03, z * .03) * 6 + ss(.12, .24, ruido(x * .035 + 40, z * .035)) * 5;
  h = mez(h, 4 + 4 * ss(-14, -38, z) + 2 * ss(24, 48, x), 1 - ss(3, 11, distCinta(x, z)));
  h = mez(-7, h, 1 - ss(80, 97, r + ruido(x * .07, z * .07) * 7));
  const plano = (c, a, b, y) => { h = mez(h, y, 1 - ss(a, b, Math.hypot(x - c.x, z - c.z))); };
  plano(ALDEA, 17, 27, 4); plano({ x: 0, z: 8 }, 6, 14, 4); plano(TORRE, 17, 25, 6); plano(ARENA, 28, 35, ARENA.y);
  plano(LAGO, 32, 38, 5.2); plano(LAGO, 25, 29.5, -2.5); plano(LAGO, 5, 7.5, 5.2);
  return h;
}
/* Cráteres de artillería: hunden el terreno y lo dejan quemado. */
const CRATER = []; { let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = [[0, 8, 11], [-25, 1, 11], [47, -2.5, 11], [ALDEA.x, ALDEA.z, 9], [TORRE.x, TORRE.z, 11], [ARENA.x, ARENA.z, 33], [LAGO.x, LAGO.z, 35]]; for (let i = 0; i < 3000 && CRATER.length < 64; i++) { const x = (r() - .5) * 170, z = (r() - .5) * 170, R = 2.2 + r() * 2.6; if (L.some(c => Math.hypot(x - c[0], z - c[1]) < c[2] + R) || CRATER.some(c => Math.hypot(x - c.x, z - c.z) < c.R + R + 1)) continue; CRATER.push({ x, z, R }); } }
const hundido = (x, z) => { let h = 0; for (const c of CRATER) { const d = Math.hypot(x - c.x, z - c.z) / c.R; if (d < 1.7) h += -.34 * c.R * ss(1, .1, d) * .8 + .13 * c.R * Math.exp(-((d - 1.05) ** 2) * 22); } return h; };
const quemado = (x, z) => { let q = ss(.08, .34, ruido(x * .055 + 9, z * .055) + ruido(x * .3, z * .3) * .12) * .9; for (const c of CRATER) { const d = Math.hypot(x - c.x, z - c.z) / c.R; if (d < 2) q = Math.max(q, ss(1.75, .85, d + ruido(x * .9, z * .9) * .22)); } return q; };
const LADO = 240, NG = 320, ALT = new Float32Array((NG + 1) * (NG + 1));
for (let j = 0; j <= NG; j++) for (let i = 0; i <= NG; i++) { const x = (i / NG - .5) * LADO, z = (j / NG - .5) * LADO, h = alturaCruda(x, z); ALT[j * (NG + 1) + i] = h + (h > 2 ? hundido(x, z) : 0); }
function suelo(x, z) {
  const u = lim((x / LADO + .5) * NG, 0, NG - .001), v = lim((z / LADO + .5) * NG, 0, NG - .001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * (NG + 1) + i;
  return mez(mez(ALT[k], ALT[k + 1], f), mez(ALT[k + NG + 1], ALT[k + NG + 2], f), g);
}
const pendiente = (x, z) => Math.hypot(suelo(x + .5, z) - suelo(x - .5, z), suelo(x, z + .5) - suelo(x, z - .5));

/* Retazos: la misma cuenta existe en el shader del terreno. */
const RET = new Uint8Array(64 * 64 * 4); for (let i = 0; i < RET.length; i++) RET[i] = rnd() * 256;
function retazo(x, z) {
  const u = x / 12 + .28 * Math.sin(z * .09 + 1), v = z / 12 + .28 * Math.sin(x * .1), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j;
  const k = (((j % 64) + 64) % 64 * 64 + ((i % 64) + 64) % 64) * 4;
  return { c: Math.min(7, RET[k] >> 5), b: Math.min(f, 1 - f, g, 1 - g) * 12 };
}

/* ---------- Uniformes compartidos ---------- */
const U = {
  uT: { value: 0 }, uNoche: { value: 0 }, uSol: { value: new V3(-.66, .4, .5).normalize() }, uJug: { value: new V3() }, uCam: { value: new V3() },
  uRet: { value: null }, uQue: { value: null }, uAlt: { value: null }, uNiebla: { value: new THREE.Color() }
};
U.uRet.value = new THREE.DataTexture(RET, 64, 64); U.uRet.value.wrapS = U.uRet.value.wrapT = THREE.RepeatWrapping; U.uRet.value.needsUpdate = true;
{
  const n = 512, qm = new Uint8Array(n * n), d = new Uint16Array(n * n * 2), hf = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + .5) / n - .5) * LADO, z = ((j + .5) / n - .5) * LADO, h = suelo(x, z), r = retazo(x, z);
    let m = r.c < 5 ? 1 : 0;
    m *= ss(.5, 1.4, r.b) * ss(2.2, 3.4, distCinta(x, z)) * (1 - ss(.45, .8, pendiente(x, z))) * ss(1.2, 2, h);
    m *= ss(27, 31, Math.hypot(x - ARENA.x, z - ARENA.z)) * ss(9, 13, Math.hypot(x - ALDEA.x, z - ALDEA.z)) * ss(8, 10, Math.hypot(x - TORRE.x, z - TORRE.z));
    const qe = quemado(x, z); qm[j * n + i] = qe * 255; m *= 1 - ss(.1, .5, qe) * .96;
    d[(j * n + i) * 2] = hf(h); d[(j * n + i) * 2 + 1] = hf(m);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uAlt.value = t;
  const tq = new THREE.DataTexture(qm, n, n, THREE.RedFormat); tq.minFilter = tq.magFilter = THREE.LinearFilter; tq.needsUpdate = true; U.uQue.value = tq;
}
const GLSL_CIELO = `
uniform float uT,uNoche; uniform vec3 uSol;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 cielo(vec3 d,float nubes){
  float y=max(d.y,0.),s=max(dot(d,uSol),0.);
  vec3 dia=mix(vec3(.72,.33,.17),vec3(.27,.17,.165),smoothstep(0.,.26,y)); dia=mix(dia,vec3(.055,.05,.07),smoothstep(.15,.8,y));
  dia+=vec3(1.,.50,.18)*(pow(s,5.)*.42+pow(s,40.)*.6);
  vec3 no=mix(vec3(.30,.045,.03),vec3(.03,.01,.016),smoothstep(0.,.5,y));
  vec3 c=mix(dia,no,uNoche);
  if(nubes>0.&&d.y>.02){
    vec2 q=d.xz/(d.y+.16)*1.1+uT*.006; float n=fb(q+fb(q*2.)*.35),m=smoothstep(.5,.78,n);
    float l=smoothstep(.1,-.12,fb(q+uSol.xz*.16)-n);
    vec3 nb=mix(mix(vec3(.10,.065,.075),vec3(.95,.36,.15),l*l),mix(vec3(.05,.01,.02),vec3(.36,.06,.05),l),uNoche);
    c=mix(c,nb,m*smoothstep(.02,.2,d.y)*.9);
    vec2 e=floor(d.xz/(d.y+.4)*130.); c+=uNoche*step(.9965,hs(e))*(1.-m)*(.6+.4*sin(uT*2.+hs(e+3.)*40.));
  }
  c+=mix(vec3(9.,6.2,3.4),vec3(.9,.9,1.3),uNoche)*smoothstep(.9993,.9997,s)*nubes;
  return c;
}`;
const COL_NIEBLA = [new THREE.Color(.33, .185, .14), new THREE.Color(.17, .03, .04)];

/* ---------- Pelaje por capas ---------- */
const PELOS = [];
function peludo(geo, o = {}) {
  const n = o.capas || 16, ms = o.mats || [new THREE.Matrix4()], g = geo.clone(), s = new Float32Array(n * ms.length);
  const mat = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, roughness: .95, vertexColors: !!geo.attributes.color }); mat.alphaToCoverage = true;
  const u = { uLen: { value: o.largo ?? .1 }, uDens: { value: (o.dens ?? 34) * (ms.length > 1 ? 1 : 1.45) }, uCaida: { value: o.caida ?? .4 } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uT: U.uT });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute float aS; uniform float uLen,uCaida,uT; varying vec3 vO; varying float vS;`)
      .replace('#include <begin_vertex>', `vO=position; vS=aS; vec3 transformed=position+normal*uLen*aS; float cu=uLen*aS*aS;
transformed.y-=cu*uCaida; transformed.x+=cu*.35*sin(uT*2.3+position.y*3.+position.x*2.); transformed.z+=cu*.25*sin(uT*1.9+position.x*4.);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uDens; varying vec3 vO; varying float vS;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 an=abs(vO); vec2 qf=(an.x>an.y&&an.x>an.z?vO.zy:an.y>an.z?vO.xz+3.7:vO.xy+7.1)*uDens*1.7; qf+=.35*sin(qf.yx*.41); vec2 cf=floor(qf); float rf=fract(sin(dot(cf,vec2(127.1,311.7)))*4375.5),r2=fract(rf*57.3),al=1.;
if(vS>.01){ float d=length(fract(qf)-vec2(rf,r2)*.4-.3),h=.5+.5*fract(rf*91.7),ra=.72*pow(max(0.,1.-vS/h),.55),w=max(fwidth(qf.x)+fwidth(qf.y),.02)*.5; al=smoothstep(ra+w*.5,ra-w*.5,d)*step(vS,h+.02); if(al<.12)discard; }
diffuseColor.rgb*=mix(.42,1.16,vS)*(.84+.3*rf); diffuseColor.a=al;`);
  };
  const m = new THREE.InstancedMesh(g, mat, n * ms.length), c = new THREE.Color();
  /* Capas en orden salteado: recortar `count` baja el detalle sin acortar el pelo. */
  const ord = [0, n - 1]; for (const p of [4, 2, 1]) for (let k = p; k < n - 1; k += p) if (!ord.includes(k)) ord.push(k);
  for (let k = 0; k < n; k++) for (let i = 0; i < ms.length; i++) {
    const q = k * ms.length + i; s[q] = ord[k] / (n - 1); m.setMatrixAt(q, ms[i]);
    if (o.colores) m.setColorAt(q, c.set(o.colores[i % o.colores.length]));
  }
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 1));
  m.castShadow = o.sombra ?? true; m.receiveShadow = true; m.frustumCulled = false; m.userData.u = u; PELOS.push(m);
  /* La sombra solo necesita la capa base. */
  let act = n * ms.length; m.userData.lod = f => act = Math.max(2, Math.ceil(n * f)) * ms.length; m.onBeforeShadow = () => { m.count = ms.length; }; m.onAfterShadow = () => { m.count = act; };
  return m;
}
/* Conjunto de pompones: cerca con todas las capas, lejos con pocas; se reordena según la cámara. */
const ARBOLEDA = [];
function arboleda(ms, colores, { geo, capas, largo, dens, caida, dCerca }) {
  const N = ms.length, pos = ms.map(m => new V3().setFromMatrixPosition(m)), col = colores.map(c => new THREE.Color(c)), hace = (g, n) => { const p = peludo(g, { mats: ms, capas: n, largo, dens, caida }); for (let i = 0; i < p.count; i++) p.setColorAt(i, col[0]); p.onBeforeShadow = p.onAfterShadow = () => { }; escena.add(p); return p; }, A = hace(geo, capas), B = hace(geo, Math.max(3, Math.round(capas * .33))), aS = p => p.geometry.attributes.aS;
  const pon = (p, l, n) => { const s = aS(p); let k = 0; for (let c = 0; c < n; c++) for (const i of l) { p.setMatrixAt(k, ms[i]); p.setColorAt(k, col[i]); s.array[k++] = c / (n - 1); } p.count = k; p.instanceMatrix.needsUpdate = p.instanceColor.needsUpdate = s.needsUpdate = true; const b = l.length; p.onBeforeShadow = () => { p.count = b; }; p.onAfterShadow = () => { p.count = k; }; };
  const nB = Math.max(3, Math.round(capas * .33)), uv = new V3(1e9, 0, 0), dir = new V3(); ARBOLEDA.push((cam, d) => { if (uv.distanceToSquared(cam.position) < 9 && dir.dot(d) > .9) return; uv.copy(cam.position); dir.copy(d); const a = [], b = []; for (let i = 0; i < N; i++) { const x = pos[i].x - uv.x, y = pos[i].y - uv.y, z = pos[i].z - uv.z, l = Math.hypot(x, y, z); if (l > 14 && (x * d.x + y * d.y + z * d.z) / l < .1) continue; (l < dCerca ? a : b).push(i); } pon(A, a, capas); pon(B, b, nB); });
}
/* Pinta vértices de una geometría según su posición. */
function pintar(geo, fn) {
  const p = geo.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { k.set(fn(p.getX(i), p.getY(i), p.getZ(i))); c.set([k.r, k.g, k.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}

/* ---------- Texturas dibujadas ---------- */
function lienzo(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }

/* ---------- Escena ---------- */
const escena = new THREE.Scene();
escena.fog = new THREE.FogExp2(0xffffff, .0098);
const sol = new THREE.DirectionalLight(0xffe2b4, 4.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 190 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .05;
const relleno = new THREE.HemisphereLight(0x9fc0ff, 0xc98a55, .55);
const contra = new THREE.DirectionalLight(0x9cd0ff, .9); contra.position.set(60, 38, -62); escena.add(sol, sol.target, relleno, contra);
const matCielo = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: U.uT, uNoche: U.uNoche, uSol: U.uSol },
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;${GLSL_CIELO}void main(){gl_FragColor=vec4(cielo(normalize(d),1.),1.);}`
});
const cupula = new THREE.Mesh(new THREE.SphereGeometry(100, 48, 24), matCielo); cupula.frustumCulled = false; cupula.renderOrder = -1; escena.add(cupula);
function ambiente(ren) {
  const s = new THREE.Scene(), m = matCielo.clone(); m.uniforms = { uT: { value: 0 }, uNoche: { value: 0 }, uSol: U.uSol }; m.vertexShader = 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  s.add(new THREE.Mesh(cupula.geometry, m)); const pi = new THREE.Mesh(new THREE.CircleGeometry(90, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(.16, .10, .07) })); pi.rotation.x = -PI / 2; pi.position.y = -9; s.add(pi); const p = new THREE.PMREMGenerator(ren); escena.environment = p.fromScene(s, .02).texture; p.dispose();
}

/* ---------- Terreno ---------- */
{
  const g = new THREE.PlaneGeometry(LADO, LADO, NG, NG); g.rotateX(-PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, ALT[i]); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ roughness: .96 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uRet: U.uRet, uQue: U.uQue, uTela: TELAS, uT: U.uT });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vNW=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uRet,uQue; uniform float uT; float gBrasa=0.; uniform mediump sampler2DArray uTela; varying vec3 vW,vNW; vec3 gInc=vec3(0.); float gOc=1.;
float esc(float x,float e){float w=fwidth(x)*.75+1e-4;return clamp((e-abs(x))/w+.5,0.,1.);}
vec3 pal(int i){
 if(i==0)return vec3(.20,.29,.08);if(i==1)return vec3(.30,.33,.10);if(i==2)return vec3(.11,.22,.10);if(i==3)return vec3(.26,.24,.10);
 if(i==4)return vec3(.18,.36,.16);if(i==5)return vec3(.36,.22,.09);if(i==6)return vec3(.24,.07,.05);return vec3(.34,.26,.17);}
void cinta(vec2 p,vec4 s,inout float m,inout float l){vec2 u=s.zw-s.xy;float L=length(u),t=clamp(dot(p-s.xy,u)/(L*L),0.,1.);float d=length(p-s.xy-u*t);if(d<m){m=d;l=t*L;}}`)
      .replace('#include <color_fragment>', `
vec2 P=vW.xz; vec2 q=vec2(P.x/12.+.28*sin(P.y*.09+1.),P.y/12.+.28*sin(P.x*.1)),ce=floor(q),f=q-ce;
vec4 az=texelFetch(uRet,ivec2(mod(ce,64.)),0); int ci=int(min(7.,floor(az.r*255./32.)));
vec3 col=pal(ci); vec2 r=P*mat2(.8,.6,-.6,.8); float capa=az.b<.3?2.:az.b<.55?1.:az.b<.8?3.:7.; float eT=capa==2.?.34:capa==1.?.62:capa==3.?.4:.42;
if(az.g<.25)col*=.84+.26*esc(abs(fract(r.x*.4)-.5)-.0,.25); else if(az.g<.45)col=mix(col,col*1.35+.06,esc(length(fract(r*.45)-.5),.27));
else if(az.g<.62)col*=.8+.17*esc(fract(r.x*.35)-.5,.25)+.17*esc(fract(r.y*.35)-.5,.25);
vec4 tl=texture(uTela,vec3(r*eT,capa)); col*=(.66+.6*tl.z)*(.9+.2*tl.w);
vec2 e=min(f,1.-f)*12.; float b=min(e.x,e.y); vec2 sg=sign(f-.5),dv=e.x<e.y?vec2(sg.x,0.):vec2(0.,sg.y); float lado=e.x<e.y?P.y:P.x;
float fru=exp(-b*1.5)*sin(lado*5.6+sin(lado*1.7)*2.); gInc.xz=dv*(exp(-b*1.15)*1.35)+(dv.yx)*fru*.42; gOc=mix(.42,1.,smoothstep(0.,.75,b))*(1.-.18*exp(-b)*(.5+.5*fru));
col=mix(col,col*.35,esc(b,.05));
vec2 pu=vec2(abs(b-.6),abs(fract(lado*.8)-.5)/.8-.0); float pd=length(vec2(pu.x,max(0.,pu.y-.34)))-.075; float pt=clamp(.5-pd/(fwidth(b)+.004),0.,1.); gOc*=mix(1.,.62,smoothstep(.12,.0,pd)*(1.-pt));
col=mix(col,vec3(1.,.93,.78)*(.8+.2*sin((lado+b*2.)*46.)),pt); gInc.xz=mix(gInc.xz,dv*(b-.6)*-9.,pt); vec2 tn=(tl.xy*2.-1.)*mat2(.8,-.6,.6,.8); gInc.xz-=tn*(1.-pt)*.75;
float rc=smoothstep(.72,.6,normalize(vNW).y); float yb=vW.y*1.5+sin(P.x*.35)*.35+sin(P.y*.3)*.35; float k=fract(yb),id=floor(yb);
vec3 ro=mix(vec3(.42,.15,.10),vec3(.56,.36,.20),fract(id*.37)); ro=mix(ro,vec3(.26,.10,.14),step(.7,fract(id*.61))); vec4 tr=texture(uTela,vec3((abs(vNW.x)>abs(vNW.z)?vW.zy:vW.xy)*.45,3.)); ro*=(.45+.65*sqrt(max(0.,sin(k*3.1416))))*(.72+.5*tr.z);
col=mix(col,ro,rc); gInc=mix(gInc,vec3((tr.xy*2.-1.)*-.4,0.)+vec3(0.,(k-.5)*-1.3,0.),rc); gOc=mix(gOc,.55+.45*sin(k*3.1416),rc);
float dc=1e9,lc=0.; ${CINTAS.map(c => `cinta(P,vec4(${c.map(v => v.toFixed(1)).join(',')}),dc,lc);`).join('')}
float bd=2.-dc,en=esc(dc,2.); vec3 ct=vec3(.36,.26,.12); vec4 tc=texture(uTela,vec3(P*.6,1.)); float mk=fract(lc*2.)-.5,gr=esc(fract(lc*.5)-.5,.03),me=esc(mk,.05);
ct=mix(ct,vec3(.09,.06,.08),esc(bd-.55,mix(.17,.46,gr))*max(me,gr)); ct=mix(ct,vec3(.96,.5,.06),esc(bd-.12,.045)); ct*=(.76+.42*tc.z)*(.94+.12*tc.w);
gOc=mix(gOc*mix(.5,1.,smoothstep(2.,2.7,dc)),mix(.8,1.,smoothstep(0.,.3,bd)),en); col=mix(col,ct,en*(1.-rc)); gInc=mix(gInc,vec3(-(tc.x*2.-1.),0.,-(tc.y*2.-1.))*.45,en*(1.-rc));
float da=length(P-vec2(${ARENA.x}.,${ARENA.z}.)); vec4 ta=texture(uTela,vec3(P*.4,7.)); vec3 lo=mix(vec3(.085,.03,.035),vec3(.15,.05,.045),esc(fract(da*.25)-.5,.25));
float an=atan(P.y-(${ARENA.z}.),P.x-${ARENA.x}.); lo=mix(lo,vec3(.88,.64,.22),smoothstep(.12,.06,abs(da-20.-sin(an*16.)*.7))+smoothstep(.12,.06,abs(da-8.-sin(an*8.)*1.))); lo*=.66+.55*ta.z;
float ea=smoothstep(26.2,26.,da); col=mix(col,lo,ea); gInc=mix(gInc,vec3(-(ta.x*2.-1.),0.,-(ta.y*2.-1.))*.5,ea); gOc=mix(gOc,1.,ea);
col=mix(vec3(.95,.76,.46),col,smoothstep(.7,2.1,vW.y+sin(P.x)*.15)); 
float qz=texture(uQue,P/${LADO}.+.5).r; float nq=fract(sin(dot(floor(P*9.),vec2(12.9,78.2)))*437.5); float qb=smoothstep(.12,.62,qz+(tl.w-.5)*.35)*step(.5,vW.y)*(1.-ea); col=mix(col,vec3(.030,.024,.026)*(.5+1.3*tl.z),qb*.95);
gBrasa=smoothstep(.10,.0,abs(qb-.45))*(1.-ea)*smoothstep(.45,.75,tl.w)*(.55+.45*sin(uT*2.3+P.x*1.7+P.y*2.1))*step(.35,nq);
diffuseColor.rgb=col;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(2.6,.42,.04)*gBrasa;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gInc,0.)).xyz);').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gOc; reflectedLight.directDiffuse*=mix(1.,gOc,.6); reflectedLight.indirectSpecular*=gOc*.5;');
  };
  const t = new THREE.Mesh(g, m); t.receiveShadow = true; t.castShadow = true; escena.add(t);
}

/* ---------- Pasto ---------- */
const pasto = (() => {
  const g = new THREE.InstancedBufferGeometry(), N = 60000, vs = [], ix = [];
  for (let b = 0; b < 4; b++) {
    const a = b * 1.7, x = Math.cos(a) * .13, z = Math.sin(a) * .13, cx = Math.cos(a + 1.2) * .05, cz = Math.sin(a + 1.2) * .05, k = vs.length / 3, h = .7 + .3 * ((b * 37) % 10) / 10;
    vs.push(x - cx, 0, z - cz, x + cx, 0, z + cz, x * 1.3 - cx * .7, h * .55, z * 1.3 - cz * .7, x * 1.3 + cx * .7, h * .55, z * 1.3 + cz * .7, x * 1.9, h, z * 1.9);
    ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(vs.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix);
  const o = new Float32Array(N * 4); for (let i = 0; i < o.length; i++) o[i] = rnd(); g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = N;
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uAlt: U.uAlt, uCam: U.uCam, uJug: U.uJug, uT: U.uT });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aO; uniform sampler2D uAlt; uniform vec3 uCam,uJug; uniform float uT; varying vec3 vC;')
      .replace('#include <begin_vertex>', `const float T=72.; vec2 w=uCam.xz+mod(aO.xy*T-uCam.xz+T*.5,T)-T*.5; vec4 tx=texture2D(uAlt,w/${LADO}.+.5);
float el=tx.g*smoothstep(T*.5,T*.36,length(w-uCam.xz)); el*=step(aO.w*.8,tx.g); float an=aO.z*6.283; mat2 R=mat2(cos(an),sin(an),-sin(an),cos(an));
vec3 transformed=position; transformed.xz=R*transformed.xz*(.8+aO.w); transformed.y*=(.3+.36*aO.w*aO.z+.12*sin(w.x*.3)*sin(w.y*.27))*el; float q=position.y*position.y*el;
vec2 vi=vec2(sin(uT*1.7+w.x*.28+w.y*.2),cos(uT*1.3+w.y*.3))*.16+.08*sin(uT*5.+w.x*2.); vec2 ju=w-uJug.xz; float dj=length(ju); vi+=ju/max(dj,.1)*smoothstep(1.5,.2,dj)*.6*step(abs(uJug.y-tx.r),1.5);
transformed.xz+=vi*q; transformed+=vec3(w.x,tx.r-.03-(1.-step(.05,el))*3.,w.y);
vC=mix(vec3(.08,.13,.04),mix(vec3(.25,.30,.09),vec3(.56,.44,.16),aO.w*aO.w),position.y)*(.82+.36*aO.z);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;').replace('#include <color_fragment>', 'diffuseColor.rgb=vC;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vC.g*.12;\n#include <opaque_fragment>');
  };
  const p = new THREE.Mesh(g, m); p.frustumCulled = false; p.receiveShadow = true; escena.add(p); return p;
})();

/* ---------- Agua ---------- */
function agua(geo, y, somb, claro, tinte) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, uNoche: U.uNoche, uSol: U.uSol, uAlt: U.uAlt, uNiebla: U.uNiebla, uA: { value: new THREE.Color(somb) }, uB: { value: new THREE.Color(claro) }, uY: { value: y }, uK: { value: tinte ? 1 : 0 } },
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec3 w;uniform sampler2D uAlt;uniform vec3 uA,uB,uNiebla;uniform float uY,uK;${GLSL_CIELO}
float ol(vec2 p){return ns(p*.55+uT*.35)*.6+ns(p*1.3-uT*.5)*.3+ns(p*3.1+uT*.8)*.12;}
void main(){vec3 v=cameraPosition-w;float ds=length(v);v/=ds;float e=.12+ds*.004;float a=ol(w.xz);float am=mix(.5,.28,uK)/(1.+ds*.02);
vec3 n=normalize(vec3((a-ol(w.xz+vec2(e,0)))/e*am,1.,(a-ol(w.xz+vec2(0,e)))/e*am));
vec2 uv=w.xz/${LADO}.+.5;float in1=step(max(abs(uv.x-.5),abs(uv.y-.5)),.5);float pr=mix(8.,uY-texture2D(uAlt,uv).r,in1);
float fr=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);
vec3 c=mix(uB,uA,smoothstep(0.,4.5,pr))*mix(1.,.25,uNoche);c+=uB*.35*smoothstep(.55,.95,a)*(1.-uNoche*.7);
c=mix(c,cielo(r,0.),fr*.85);c+=vec3(1.,.75,.45)*pow(max(dot(r,uSol),0.),260.)*7.*(1.-uNoche*.8);
float es=smoothstep(.75,.0,pr-.35*sin(uT*1.4+a*9.))*step(.35,ns(w.xz*2.6+uT*.3));es=max(es,smoothstep(.1,.0,abs(pr-1.5-.4*sin(uT*.8+w.x*.2)))*step(.45,fract((w.x+w.z)*.6)));
c=mix(c,vec3(1.,.95,.88)*mix(1.,.35,uNoche),es*.85);
float fg=1.-exp(-ds*ds*.0098*.0098);gl_FragColor=vec4(mix(c,uNiebla,fg),1.);}`
  });
  const a = new THREE.Mesh(geo.rotateX(-PI / 2), m); a.position.y = y; escena.add(a); return a;
}
agua(new THREE.CircleGeometry(700, 64), 0, 0x06203f, 0x2b9a9c);
{ const a = agua(new THREE.CircleGeometry(31, 48), NIVEL_LAGO, 0x1c0003, 0x7a060c, true); a.position.x = LAGO.x; a.position.z = LAGO.z; }

/* ---------- Colisionadores (cilindros) y utilería ---------- */
const COL = [];
const cil = (x, z, r, y0, y1, extra) => { const c = Object.assign({ x, z, r, y0, y1, dx: 0, dy: 0, dz: 0 }, extra); COL.push(c); return c; };
const MAT = {
  acero: new THREE.MeshStandardMaterial({ color: 0xd4d9e2, metalness: 1, roughness: .22 }), oro: new THREE.MeshStandardMaterial({ color: 0xffb52e, metalness: 1, roughness: .25, emissive: 0x7a3a00, emissiveIntensity: .35 }),
  madera: tejido(new THREE.MeshStandardMaterial({ color: 0xd98a44, roughness: .5 }), 'madera', .7, .5), negro: new THREE.MeshStandardMaterial({ color: 0x15141a, roughness: .35 }), blanco: new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: .5 }),
  crema: tejido(new THREE.MeshStandardMaterial({ color: 0xfbeccb, roughness: .85 }), 'tela', 3, .7), rojo: tejido(new THREE.MeshStandardMaterial({ color: 0xd8302e, roughness: .8 }), 'fieltro', 3, .8)
};
const plast = (c, r = .28) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: .7, clearcoatRoughness: .2 });
const malla = (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
const GEO_BOTON = (() => {
  const s = new THREE.Shape(); s.absarc(0, 0, 1, 0, 2 * PI);
  for (const [a, b] of [[.22, .22], [-.22, .22], [.22, -.22], [-.22, -.22]]) { const h = new THREE.Path(); h.absarc(a, b, .11, 0, 2 * PI, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -.27); g.rotateX(-PI / 2);
  const t = new THREE.TorusGeometry(.8, .07, 6, 28); t.rotateX(PI / 2); t.translate(0, .0, 0); return THREE.mergeGeometries([g, t.toNonIndexed()]);
})();
const COLBOT = [0xa3241c, 0xb87716, 0x27545f, 0xb5a58a, 0x46305f, 0x3b5a34], ARBOLES = [];
function boton(x, y, z, r, k, mov) {
  const m = malla(GEO_BOTON, plast(COLBOT[k % 6]), x, y, z, escena); m.scale.set(r, 1.2, r);
  return cil(x, z, r * 1.04, y - .4, y, { malla: m, bx: x, by: y, bz: z, mov, hund: 0 });
}
function carrete(x, z, r, h, color, y = suelo(x, z)) {
  const g = new THREE.Group(); g.position.set(x, y, z); escena.add(g); const f = Math.min(.9, h * .1);
  malla(new THREE.CylinderGeometry(r * 1.3, r * 1.3, f, 48), MAT.madera, 0, f / 2, 0, g); malla(new THREE.CylinderGeometry(r * 1.3, r * 1.3, f, 48), MAT.madera, 0, h - f / 2, 0, g);
  malla(new THREE.TorusGeometry(r * 1.3, .05 + f * .12, 10, 64).rotateX(PI / 2), MAT.madera, 0, f, 0, g); malla(new THREE.TorusGeometry(r * 1.3, .05 + f * .12, 10, 64).rotateX(PI / 2), MAT.madera, 0, h, 0, g);
  const pr = [], pa = h > 9 ? .3 : .15, nv = Math.round((h - 2 * f) / pa); for (let i = 0; i < nv * 5; i++) { const q = i / 5 % 1; pr.push(new THREE.Vector2(r - pa * .42 + pa * .42 * Math.sqrt(Math.max(0, 1 - (q * 2 - 1) ** 2)) + pa * .12 * Math.sin(i * .07), i / 5 * pa - (h - 2 * f) / 2)); }
  const lg = new THREE.LatheGeometry(pr, 56), lp = lg.attributes.position, lc = new Float32Array(lp.count * 3); for (let i = 0; i < lp.count; i++) { const q = (i % pr.length) / 5 % 1, k = .38 + .62 * Math.sqrt(Math.max(0, 1 - (q * 2 - 1) ** 2)); lc[i * 3] = lc[i * 3 + 1] = lc[i * 3 + 2] = k; } lg.setAttribute('color', new THREE.BufferAttribute(lc, 3));
  malla(lg, tejido(new THREE.MeshStandardMaterial({ color, roughness: .7, vertexColors: true }), 'tela', 1.6, .9), 0, h / 2, 0, g);
  cil(x, z, r, y - 1, y + h - f); cil(x, z, r * 1.3, y + h - f, y + h); cil(x, z, r * 1.3, y - 1, y + f); return g;
}
/* Tronco con pompón */
{
  const mt = [], ma = [], cols = [], capas = 12, C = [0x8f2418, 0x8a4a16, 0x2b2422, 0x3c4a22, 0x5a4a20, 0x3a1c1c];
  let n = 0, i = 0; semilla = 99;
  while (n < 52 && i++ < 4000) {
    const x = (rnd() - .5) * 180, z = (rnd() - .5) * 180, y = suelo(x, z);
    if (y < 2.6 || pendiente(x, z) > .5 || distCinta(x, z) < 5 || Math.hypot(x - LAGO.x, z - LAGO.z) < 34 || Math.hypot(x - TORRE.x, z - TORRE.z) < 17 || Math.hypot(x - ARENA.x, z - ARENA.z) < 30 || Math.hypot(x - ALDEA.x, z - ALDEA.z) < 19 || COL.some(c => Math.hypot(c.x - x, c.z - z) < 4.5)) continue;
    const h = 2.6 + rnd() * 2.6, r = 1.1 + rnd() * .9;
    mt.push(new THREE.Matrix4().compose(new V3(x, y + h / 2, z), new THREE.Quaternion(), new V3(1, h, 1))); ma.push(new THREE.Matrix4().compose(new V3(x, y + h + r * .5, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new V3(r, r * .94, r))); cols.push(C[(rnd() * 6) | 0]); ARBOLES.push({ x, y: y + h, z, r });
    cil(x, z, .28, y - 1, y + h); cil(x, z, r * .85, y + h, y + h + r * 1.4); n++;
  }
  const mb = [], cb = [], n1 = n; for (let k = 0, i = 0; k < 90 && i < 5000; i++) { const x = (rnd() - .5) * 180, z = (rnd() - .5) * 180, y = suelo(x, z); if (y < 2.8 || pendiente(x, z) > .7 || distCinta(x, z) < 3.6 || Math.hypot(x - LAGO.x, z - LAGO.z) < 33 || Math.hypot(x - TORRE.x, z - TORRE.z) < 14 || Math.hypot(x - ARENA.x, z - ARENA.z) < 29 || Math.hypot(x - ALDEA.x, z - ALDEA.z) < 17) continue; const r = .34 + rnd() * .36; mb.push(new THREE.Matrix4().compose(new V3(x, y + r * .45, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new V3(r * 1.15, r * .85, r * 1.15))); cb.push([0x39471f, 0x4e4a1e, 0x26301c, 0x6e3a18, 0x2a2020][(rnd() * 5) | 0]); k++; }
  arboleda(mb, cb, { geo: new THREE.IcosahedronGeometry(1, 3), capas: 10, largo: .34, dens: 5, caida: .4, dCerca: 20 });
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .24, 1.1, 20), MAT.madera, n); mt.forEach((m, k) => tr.setMatrixAt(k, m)); tr.castShadow = tr.receiveShadow = true; escena.add(tr);
  arboleda(ma, cols, { geo: new THREE.IcosahedronGeometry(1, 5), capas: 18, largo: .34, dens: 8.5, caida: .35, dCerca: 30 });
}
/* Alfileres clavados */
{
  const c = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .05, 1, 8), MAT.acero, 90), b = new THREE.InstancedMesh(new THREE.SphereGeometry(.26, 20, 14), plast(0xffffff, .15), 90), M = new THREE.Matrix4(), q = new THREE.Quaternion(), k = new THREE.Color(); let n = 0;
  const pin = (x, z, h, inc = .16) => { const y = suelo(x, z); q.setFromEuler(new THREE.Euler((rnd() - .5) * inc, 0, (rnd() - .5) * inc)); const up = new V3(0, 1, 0).applyQuaternion(q); c.setMatrixAt(n, M.compose(new V3(x, y, z).addScaledVector(up, h / 2 - .2), q, new V3(1, h, 1))); b.setMatrixAt(n, M.compose(new V3(x, y, z).addScaledVector(up, h - .2), q, new V3(1, 1, 1))); b.setColorAt(n, k.set(COLBOT[n % 6])); n++; };
  for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI; if (Math.abs(Math.atan2(Math.sin(a - PI / 2), Math.cos(a - PI / 2))) < .2) continue; pin(ARENA.x + Math.cos(a) * 26, ARENA.z + Math.sin(a) * 26, 3.2 + rnd(), .1); }
  while (n < 90) { const x = (rnd() - .5) * 170, z = (rnd() - .5) * 170; if (suelo(x, z) > 2.5 && distCinta(x, z) > 3 && Math.hypot(x - ARENA.x, z - ARENA.z) > 28 && Math.hypot(x - LAGO.x, z - LAGO.z) > 30) pin(x, z, 1.2 + rnd() * 1.6, .5); }
  c.castShadow = b.castShadow = true; escena.add(c, b);
}
/* Aldea de dedales */
const VENTANAS = new THREE.MeshStandardMaterial({ color: 0xffd58a, emissive: 0xff9d3c, emissiveIntensity: 1.1 });
{
  const tx = lienzo(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = (i + (j % 2) * .5) * 32 + 8, y = j * 32 + 16, r = g.createRadialGradient(x, y, 1, x, y, 11); r.addColorStop(0, '#222'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(x - 12, y - 12, 24, 24); } });
  tx.repeat.set(3, 1.6); tx.colorSpace = THREE.NoColorSpace;
  const perfil = [[1, 0], [1.06, .03], [1.06, .16], [1, .19], [.9, 1.5], [.82, 1.85], [.6, 2.08], [.3, 2.17], [0, 2.2]].map(p => new THREE.Vector2(...p)), g = new THREE.LatheGeometry(perfil, 48);
  [[-10, 50, 2.5, 0x9a6a2c], [10.5, 49, 2.9, 0x84878c], [-11, 37, 2.1, 0x8a4a32], [11.5, 37.5, 2.2, 0x9a6a2c], [-3.5, 60, 2.6, 0x84878c], [7, 59.5, 1.9, 0x8a4a32]].forEach(([x, z, s, c]) => {
    const y = suelo(x, z), G = new THREE.Group(); G.position.set(x, y - .1, z); G.rotation.y = Math.atan2(-x, 45 - z); escena.add(G);
    malla(g, new THREE.MeshStandardMaterial({ color: c, metalness: .85, roughness: .34, bumpMap: tx, bumpScale: 6 }), 0, 0, 0, G).scale.setScalar(s);
    const p = malla(new THREE.CylinderGeometry(.62, .62, .2, 28), plast(0x8c2f2a), 0, .85, s * .97, G); p.rotation.x = PI / 2; malla(new THREE.BoxGeometry(1.24, .9, .2), p.material, 0, .4, s * .97, G); malla(new THREE.SphereGeometry(.08, 10, 8), MAT.oro, .36, .8, s * .97 + .14, G);
    for (const a of [-.75, .75]) { const v = malla(new THREE.CylinderGeometry(.34, .34, .16, 20), VENTANAS, Math.sin(a) * s * .93, s * .95, Math.cos(a) * s * .93, G); v.rotation.set(PI / 2, 0, -a, 'YXZ'); v.rotation.order = 'YXZ'; v.rotation.set(PI / 2, a, 0); const m = malla(new THREE.TorusGeometry(.36, .06, 8, 24), MAT.madera, Math.sin(a) * s * .97, s * .95, Math.cos(a) * s * .97, G); m.rotation.y = a; }
    cil(x, z, s, y - 1, y + s * 1.9); cil(x, z, s * .55, y + s * 1.9, y + s * 2.17);
  });
  carrete(-6.5, 32, 1, 1.7, 0x2f8fa8); carrete(6.5, 31.5, .8, 1.3, 0xd8483f); carrete(15.5, 44, 1.2, 2.2, 0xe5a52f); carrete(-15.5, 44, 1.1, 1.8, 0x8d4fb5);
  /* Tendederos con banderines */
  const tela = [0x5a1a18, 0x4a4038, 0x2a2624, 0x6a5a40, 0x3a1614, 0x33382a].map(c => tejido(new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .9 }), 'tela', 2.2, .9)), tri = new THREE.BufferGeometry().setFromPoints([new V3(-.28, 0, 0), new V3(.28, 0, 0), new V3(0, -.6, 0)]); tri.computeVertexNormals();
  for (const [a, b] of [[[-10, 9, 50], [10.5, 10, 49]], [[-11, 8.4, 37], [11.5, 8.6, 37.5]]]) {
    const A = new V3(...a), B = new V3(...b), pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, p = A.clone().lerp(B, t); p.y -= Math.sin(t * PI) * 1.5; pts.push(p); if (i && i < 24) { const f = malla(tri, tela[i % 6], p.x, p.y, p.z, escena); f.rotation.y = -.05; } }
    malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .03, 5), MAT.crema, 0, 0, 0, escena);
  }
}
/* Torre Carrete */
const TORRE_H = 34;
carrete(TORRE.x, TORRE.z, 5.6, TORRE_H, 0x7c1620, 6);
for (let i = 0; i < 12; i++) { const a = PI + i * .56; boton(TORRE.x + Math.cos(a) * 9.4, 7.3 + i * 1.45, TORRE.z + Math.sin(a) * 9.4, 1.65, i, i % 4 === 3 ? { t: 'y', a: .9, v: 1.1 } : null); }
const CORRIENTES = [];
{ const a = PI + 12.15 * .56; CORRIENTES.push({ x: TORRE.x + Math.cos(a) * 11, z: TORRE.z + Math.sin(a) * 11, r: 3.1, y0: 6, y1: 6 + TORRE_H + 6 }); }
/* Botones flotantes del lago */
for (let i = 0; i < 15; i++) { const t = i / 14, a = -.05 + t * 4.9, r = 24.5 - t * 14.5; boton(LAGO.x + Math.cos(a) * r, NIVEL_LAGO + .45, LAGO.z + Math.sin(a) * r, 1.9 - t * .35, i + 2, i % 5 === 3 ? { t: 'r', a: 1.6, v: .9, an: a } : { t: 'f', a: .12, v: 1.3 + i * .1 }); }
/* Lámparas de la arena */
const LAMPARAS = [], LUZ_LAMP = new THREE.PointLight(0xffa850, 0, 34, 1.5), LUZ_BOCA = new THREE.PointLight(0xffb060, 0, 9, 2); escena.add(LUZ_LAMP, LUZ_BOCA);
for (let i = 0; i < 4; i++) {
  const a = PI / 4 + i * PI / 2, x = ARENA.x + Math.cos(a) * 16, z = ARENA.z + Math.sin(a) * 16, y = ARENA.y, g = new THREE.Group(); g.position.set(x, y, z); escena.add(g);
  malla(new THREE.CylinderGeometry(.9, 1.1, .35, 28), MAT.oro, 0, .17, 0, g); malla(new THREE.CylinderGeometry(.11, .14, 4, 12), MAT.oro, 0, 2.2, 0, g);
  const pant = malla(new THREE.CylinderGeometry(.7, 1.35, 1.3, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xf3d9a8, emissive: 0xffa040, emissiveIntensity: 0, side: THREE.DoubleSide, roughness: .8 }), 0, 4.6, 0, g);
  const foco = malla(new THREE.SphereGeometry(.34, 18, 14), new THREE.MeshStandardMaterial({ color: 0x776a55, emissive: 0xffc36b, emissiveIntensity: 0 }), 0, 4.4, 0, g); foco.castShadow = false;
  cil(x, z, .5, y, y + 5.2); LAMPARAS.push({ x, y: y + 4.5, z, pant, foco, on: 0, espera: 0 });
}
/* Barrera de cremallera del banco */
const PUERTA = new THREE.Group(); PUERTA.position.set(0, ARENA.y, ARENA.z + 26); escena.add(PUERTA);
{ const GEO_DIENTE = new THREE.RoundedBoxGeometry(.31, .3, .3, 3, .07); for (let i = 0; i < 17; i++) for (const s of [0, 1]) malla(GEO_DIENTE, MAT.oro, (i - 8) * .6 + s * .3, 1.55 + (s ? .16 : -.16), 0, PUERTA); for (const y of [.7, 2.4]) malla(new THREE.RoundedBoxGeometry(10.6, 1.35, .16, 3, .06), tejido(new THREE.MeshStandardMaterial({ color: 0x6a2f9a, roughness: .9 }), 'pana', 1, 1), 0, y, 0, PUERTA); for (const x of [-5.6, 5.6]) { carrete(x, ARENA.z + 26, .9, 5.4, 0x8d2f52, ARENA.y); } }

/* ---------- Hilachas (partículas) ---------- */
const PART = (() => {
  const N = 700, m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.035, .16, 2, 5), new THREE.MeshStandardMaterial({ roughness: .8 }), N), P = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new V3(), c = new THREE.Color(); m.frustumCulled = false; escena.add(m);
  for (let i = 0; i < N; i++) { P.push({ v: 0, m: 1, p: new V3(), d: new V3(), g: 0, r: azar(9), t: 1 }); m.setColorAt(i, c.set(0xffffff)); m.setMatrixAt(i, M.makeScale(0, 0, 0)); }
  let k = 0;
  return {
    echar(p, n, col, o = {}) { for (let i = 0; i < n; i++) { const a = P[k]; a.p.copy(p); if (o.r) a.p.add(s.set(azar(-1, 1), azar(-1, 1), azar(-1, 1)).multiplyScalar(o.r)); a.d.set(azar(-1, 1), azar(-.4, 1.3), azar(-1, 1)).multiplyScalar(o.f ?? 5); if (o.v) a.d.add(o.v); a.g = o.g ?? 9; a.m = a.v = azar(.4, 1) * (o.vida ?? .9); a.t = (o.t ?? 1) * azar(.6, 1.4); m.setColorAt(k, c.set(Array.isArray(col) ? col[i % col.length] : col).multiplyScalar(o.brillo ?? 1)); k = (k + 1) % N; } m.instanceColor.needsUpdate = true; },
    paso(dt) { for (let i = 0; i < N; i++) { const a = P[i]; if (a.v <= 0) continue; a.v -= dt; a.d.y -= a.g * dt; a.d.multiplyScalar(1 - dt * 1.2); a.p.addScaledVector(a.d, dt); const h = a.v <= 0 ? 0 : a.t * Math.min(1, a.v / a.m * 2); q.setFromEuler(e.set(a.r + a.v * 7, a.r * 2, a.v * 5)); m.setMatrixAt(i, M.compose(a.p, q, s.set(h, h, h))); } m.instanceMatrix.needsUpdate = true; }
  };
})();

/* ---------- Flores de fieltro, cuentas y nubes de algodón ---------- */
const cojin = (w, h, d, n = 14) => { const g = new THREE.BoxGeometry(2, 2, 2, n, 6, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const e = Math.pow(Math.max(0, (1 - x ** 4) * (1 - z ** 4)), .42), pe = 1 - .1 * (1 - Math.abs(z)) * Math.abs(x) ** 3, pf = 1 - .1 * (1 - Math.abs(x)) * Math.abs(z) ** 3; p.setXYZ(i, x * pe * w / 2, y * (.07 + .93 * e) * h / 2, z * pf * d / 2); } g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = THREE.mergeVertices(g, 1e-4); m.computeVertexNormals(); return m; };
{
  semilla = 4242; const N = 620, petalo = new THREE.SphereGeometry(.1, 7, 4), partes = [], tinta = (g, c) => pintar(g.toNonIndexed(), () => c); petalo.scale(1, .32, .72);
  for (let i = 0; i < 6; i++) { const g = petalo.clone(); g.rotateZ(.35); g.translate(.115, .02, 0); g.rotateY(i * PI / 3); g.translate(0, .34, 0); partes.push(tinta(g, 0xffffff)); }
  const ce = new THREE.SphereGeometry(.062, 8, 5); ce.scale(1, .7, 1); ce.translate(0, .355, 0); partes.push(tinta(ce, 0x120a0c)); const ta = new THREE.CylinderGeometry(.012, .016, .36, 5, 1, true); ta.translate(0, .17, 0); partes.push(tinta(ta, 0x2f3a1c));
  const fl = new THREE.InstancedMesh(THREE.mergeGeometries(partes), tejido(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), 'fieltro', 5, 1), N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), co = [0xc01818, 0xa81010, 0x8a0c10, 0xd8c9ae, 0xb02014, 0x5c1420]; let n = 0;
  for (let k = 0; n < N && k < 9000; k++) { const gx = (rnd() - .5) * 176, gz = (rnd() - .5) * 176, cl = (rnd() * 6) | 0; for (let i = 0; i < 7 && n < N; i++) { const x = gx + (rnd() - .5) * 3.4, z = gz + (rnd() - .5) * 3.4, y = suelo(x, z); if (y < 2.6 || pendiente(x, z) > .6 || distCinta(x, z) < 2.7 || Math.hypot(x - LAGO.x, z - LAGO.z) < 31 || Math.hypot(x - ARENA.x, z - ARENA.z) < 28 || Math.hypot(x - TORRE.x, z - TORRE.z) < 9) continue; const e = .9 + rnd() * .9; fl.setMatrixAt(n, M.compose(new V3(x, y - .02, z), q.setFromEuler(new THREE.Euler((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5)), new V3(e, e, e))); fl.setColorAt(n++, c.set(co[cl])); } }
  fl.count = n; fl.receiveShadow = true; escena.add(fl);
  const cu = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), plast(0xffffff, .12), 170); n = 0; for (let k = 0; n < 170 && k < 4000; k++) { const x = (rnd() - .5) * 176, z = (rnd() - .5) * 176, y = suelo(x, z), d = distCinta(x, z); if (y < 2.2 || d < 2.4 || (d > 4.2 && rnd() > .12) || Math.hypot(x - LAGO.x, z - LAGO.z) < 31 || Math.hypot(x - ARENA.x, z - ARENA.z) < 28) continue; const e = .07 + rnd() * .13; cu.setMatrixAt(n, M.compose(new V3(x, y + e * .7, z), q.identity(), new V3(e, e * .92, e))); cu.setColorAt(n, c.set(COLBOT[n % 6])); n++; } cu.count = n; cu.receiveShadow = true; escena.add(cu);
}
const NUBES = [];
{ const m = new THREE.MeshStandardMaterial({ color: 0x57423f, roughness: 1, emissive: 0x6a2412, emissiveIntensity: .3, fog: false }); NUBES.mat = m; for (let i = 0; i < 13; i++) { const a = i * 2.4, R = 95 + (i * 37 % 90), e = 5 + (i * 7 % 5), o = new THREE.Mesh(horno('nube' + i % 2).capas.cuerpo, m); o.position.set(Math.cos(a) * R, 52 + (i * 13 % 34), Math.sin(a) * R); o.scale.set(e, e * .85, e); o.rotation.y = i * 1.9; escena.add(o); NUBES.push(o); } }
