'use strict';
/* Materiales de taller: telas, fieltro, cuero y madera con relieve filtrado; piel con luz difusa y pelaje por hebras. */
const PAT = { liso: 0, tela: 1, punto: 2, fieltro: 3, cuero: 4, madera: 5, camu: 6, pana: 7 };
const TELAS = (() => {
  const N = 512, C = 8, D = new Uint8Array(N * N * 4 * C), H = new Float32Array(N * N), tau = 2 * Math.PI;
  let s = 11; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647, g = new Float32Array(4096).map(rn);
  const vr = (x, y, m) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, h = y - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const q = (a, b) => g[((((b % m) + m) % m) * 61 + ((a % m) + m) % m * 17) & 4095]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - h) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * h; };
  const cue = Array.from({ length: 420 }, () => [rn(), rn()]), rej = {}; cue.forEach((c, i) => { const k = (c[0] * 20 | 0) + ',' + (c[1] * 20 | 0); (rej[k] ??= []).push(c); });
  const F = [
    () => .5,
    (u, v) => { const n = 30, x = u * n, y = v * n, a = Math.floor(x), b = Math.floor(y), fx = x - a - .5, fy = y - b - .5, o = (a + b) & 1, h = Math.sqrt(Math.max(0, 1 - 3.3 * (o ? fx * fx : fy * fy))) * (.62 + .38 * Math.cos((o ? fy : fx) * Math.PI)); return h * (.86 + .28 * vr(o ? x * 6 : x, o ? y : y * 6, 180)); },
    (u, v) => { const x = u * 14, a = Math.floor(x), f = (x - a - .5) * 2, y = v * 20 + Math.abs(f) * .75, q = y - Math.floor(y) - .5, l = Math.abs(f) - .48, d = 1 - (l * l) / .25 - q * q * 2.6; return Math.sqrt(Math.max(0, d)) * (.88 + .12 * Math.sin((l * 3 + q * 1.4) * 9)) * (.9 + .2 * vr(x * 5, v * 100, 70)); },
    (u, v) => { let h = 0; for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.round(Math.cos(a) * 4), y = Math.round(Math.sin(a) * 4), p = (u * x + v * y) * 16 + vr(u * 8, v * 8, 8) * 2.4, q = (v * x - u * y) * 2.5 + i * 7; h += Math.pow(1 - Math.abs(2 * vr(p, q, 64) - 1), 2); } return .25 + h * .085 + vr(u * 24, v * 24, 24) * .2; },
    (u, v) => { let a = 9, b = 9; const i = u * 20 | 0, j = v * 20 | 0; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) for (const c of rej[((i + x + 20) % 20) + ',' + ((j + y + 20) % 20)] || []) { let dx = Math.abs(c[0] - u), dy = Math.abs(c[1] - v); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.min(1, (b - a) * 46) * .7 + .3 * vr(u * 60, v * 60, 60); },
    (u, v) => { const w = vr(u * 4, v * 2, 4) * 1.6 + vr(u * 9, v * 3, 9) * .3, r = (u * 9 + w) % 1; return .55 + .3 * Math.pow(r, 2.4) + .22 * vr(u * 110, v * 5, 110); },
    null,
    (u, v) => { const x = u * 15, f = x - Math.floor(x) - .5; return Math.pow(Math.max(0, 1 - 4 * f * f), .5) * (.8 + .2 * vr(x * 5, v * 90, 90)); }
  ];
  const FU = [0, 1.5, 3.2, 1.6, 1.8, 1.3, 1.5, 3.4];
  for (let c = 0; c < C; c++) {
    const f = F[c] || F[1]; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = f(i / N, j / N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = H[j * N + (i + 1) % N] - H[j * N + (i + N - 1) % N], b = H[((j + 1) % N) * N + i] - H[((j + N - 1) % N) * N + i], k = (c * N * N + j * N + i) * 4, z = x => Math.max(0, Math.min(255, 127.5 + 127.5 * x * FU[c])); D[k] = z(a); D[k + 1] = z(b); D[k + 2] = Math.max(0, Math.min(255, H[j * N + i] * 255)); D[k + 3] = 255 * vr(i / N * 6, j / N * 6, 6); }
  }
  const t = new THREE.DataArrayTexture(D, N, N, C); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return { value: t };
})();
const GLSL_TELA = `
uniform mediump sampler2DArray uTela; uniform vec3 uCam0,uCam1,uCam2,uCam3; varying vec3 vP,vNr; vec3 gWrap=vec3(0.); float gAO=1.;
float gH=.5,gVar=.5; vec3 gG=vec3(0.);
void teje(vec3 p,vec3 n,float capa){ vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z; vec4 X=texture(uTela,vec3(p.zy,capa)),Y=texture(uTela,vec3(p.xz,capa)),Z=texture(uTela,vec3(p.xy,capa));
 vec2 a=X.xy*2.-1.,b=Y.xy*2.-1.,c=Z.xy*2.-1.; gG=w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c.xy,0.); gH=X.z*w.x+Y.z*w.y+Z.z*w.z; gVar=X.w*w.x+Y.w*w.y+Z.w*w.z; }
float hv(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float nv3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,17.)*i.z;float a=mix(mix(hv(u),hv(u+vec2(1,0)),f.x),mix(hv(u+vec2(0,1)),hv(u+1.),f.x),f.y);u+=vec2(37.,17.);return mix(a,mix(mix(hv(u),hv(u+vec2(1,0)),f.x),mix(hv(u+vec2(0,1)),hv(u+1.),f.x),f.y),f.z);}
vec3 camu(vec3 p){p*=6.5;p+=nv3(p*2.3)*.55;float a=nv3(p),b=nv3(p*1.1+19.),c=nv3(p*1.3+47.),e=.02+length(fwidth(p))*.5;vec3 k=uCam0;k=mix(k,uCam1,smoothstep(.56-e,.56+e,a));k=mix(k,uCam2,smoothstep(.63-e,.63+e,b));return mix(k,uCam3,smoothstep(.7-e,.7+e,c));}
vec3 relieve(vec3 N,vec3 pos,vec3 g,float fd){vec3 sx=dFdx(pos),sy=dFdy(pos),R1=cross(sy,N),R2=cross(N,sx);float d=dot(sx,R1)*fd;vec3 q=sign(d)*(dot(g,dFdx(vP))*R1+dot(g,dFdy(vP))*R2);vec3 r=abs(d)*N-q;float l=dot(r,r);return l>1e-24&&l<1e12?normalize(mix(N,r/sqrt(l),.999)):N;}
`;
const LUZ_FIS = THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', m => 'reflectedLight.directDiffuse += saturate((dot(geometryNormal,directLight.direction)+gWrap)/(1.+gWrap))*directLight.color*mix(1.,gAO,.45)*BRDF_Lambert(material.diffuseColor);');
const OCL = `reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=gAO*gAO;
{ float fz=pow(1.-saturate(dot(geometryNormal,geometryViewDir)),2.6); reflectedLight.indirectDiffuse+=gFelpa*fz*(diffuseColor.rgb*.8+.018)*(.35+.65*saturate(geometryNormal.y*.5+.5))*gAO; }`;
const VERT_P = 'vP=position;vNr=normal;';

/* Material con color, oclusión y tipo de tela por vértice. */
function matTaller(cam = [0x808080, 0x808080, 0x808080, 0x808080]) {
  const m = new THREE.MeshStandardMaterial({ roughness: .8 }), u = { uTela: TELAS, uSan: { value: 0 } }; cam.forEach((c, i) => u['uCam' + i] = { value: new THREE.Color(c) });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC,aM; varying vec4 vC_; varying vec2 vRM_; flat varying float vPat; varying vec3 vP,vNr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_P + 'vC_=vec4(pow(aC.rgb,vec3(2.2)),aC.a);vRM_=aM.yz;vPat=floor(aM.x*255.+.5);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC_; varying vec2 vRM_; flat varying float vPat; uniform float uSan; float gFelpa=0.;' + GLSL_TELA).replace('#include <lights_physical_pars_fragment>', LUZ_FIS)
      .replace('#include <color_fragment>', `vec4 vC=clamp(vC_,0.,1.); vec2 vRM=clamp(vRM_,0.,1.); float pt=vPat; float es=pt==2.?5.2:pt==3.?3.2:pt==4.?3.4:pt==5.?1.6:pt==7.?3.:6.5; vec3 nr=normalize(vNr);
gAO=vC.a; vec3 kc=vC.rgb; float fuerza=0.; if(pt>.5){ teje(vP*es,nr,pt); if(pt==6.) kc=camu(vP); kc*=mix(1.,.62+.62*gH,pt==4.||pt==5.?.45:.8)*(.93+.14*gVar); fuerza=pt==4.?.0016:pt==5.?.002:pt==2.?.007:.0035; }
gFelpa=pt==4.||pt==5.||pt==0.?0.:pt==0.?.0:.55; gWrap=pt==0.&&vRM.y<.1?vec3(.38,.16,.1):pt==4.||pt==5.?vec3(0.):vec3(.16); diffuseColor.rgb*=kc; float sn=nv3(vP*6.)*.62+nv3(vP*17.)*.38; float gSan=smoothstep(1.02-uSan*.6,1.08-uSan*.6,sn); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.002,.004),gSan*.94);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(clamp(vRM.x+(pt==4.?(.5-gH)*.35:0.),.05,1.),.22,gSan);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRM.y;')
      .replace('#include <normal_fragment_maps>', 'if(fuerza>0.)normal=relieve(normal,-vViewPosition,gG*es*fuerza*14.,faceDirection);').replace('#include <aomap_fragment>', OCL);
  };
  m.customProgramCacheKey = () => 'taller'; m.userData.cam = u; return m;
}
/* Tela sobre geometría común. pat: tipo; esc: repeticiones por metro; f: relieve. */
function tejido(mat, pat, esc = 1, f = 1, felpa = pat === 'cuero' || pat === 'madera' ? 0 : .45) {
  const u = { uTela: TELAS, uEs: { value: esc }, uF: { value: f }, uFe: { value: felpa }, uCam0: { value: 0 }, uCam1: { value: 0 }, uCam2: { value: 0 }, uCam3: { value: 0 } }; for (let i = 0; i < 4; i++) u['uCam' + i].value = new THREE.Color();
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vNr;').replace('#include <begin_vertex>', `#include <begin_vertex>
mat4 mm=modelMatrix;
#ifdef USE_INSTANCING
mm=mm*instanceMatrix;
#endif
vec3 se=vec3(length(mm[0].xyz),length(mm[1].xyz),length(mm[2].xyz)); vP=position*se; vNr=normal/se;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uEs,uF,uFe; float gFelpa=0.;' + GLSL_TELA).replace('#include <lights_physical_pars_fragment>', LUZ_FIS)
      .replace('#include <color_fragment>', `#include <color_fragment>\nteje(vP*uEs,normalize(vNr),${PAT[pat]}.); diffuseColor.rgb*=${pat === 'madera' ? '.62+.62*gH' : pat === 'cuero' ? '.8+.3*gH' : '.58+.66*gH'}; diffuseColor.rgb*=.92+.16*gVar; gFelpa=uFe; gWrap=vec3(uFe*.35);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=relieve(normal,-vViewPosition,gG*uF*.05,faceDirection);').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + OCL);
  };
  mat.customProgramCacheKey = () => 'tejido' + pat; return mat;
}
/* Pelaje: capas instanciadas con hebras cónicas, peinado, viento y contraluz. */
function matPelo(o = {}) {
  const u = { uTela: TELAS, uDens: { value: o.dens ?? 62 }, uLar: { value: o.largo ?? .4 }, uCae: { value: o.cae ?? .55 }, uSan: { value: 0 }, uT: null }; for (let i = 0; i < 4; i++) u['uCam' + i] = { value: new THREE.Color() };
  const m = new THREE.MeshStandardMaterial({ roughness: .82 }); m.alphaToCoverage = true;
  m.onBeforeCompile = sh => {
    u.uT = U.uT; Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC,aM; attribute float aS; uniform float uLar,uCae,uT; varying vec4 vC_; varying vec3 vP,vNr; varying float vS,vLa_;')
      .replace('#include <begin_vertex>', `${VERT_P} vC_=vec4(pow(aC.rgb,vec3(2.2)),aC.a); vS=aS; vLa_=aM.w*uLar; vec3 pe=vec3(sin(uT*2.1+position.y*5.)*.18,-uCae,-uCae*.35+sin(uT*1.7+position.x*6.)*.12); pe-=normal*dot(pe,normal)*.8;
vec3 transformed=position+(normal*aS*(1.-.25*aS*uCae)+pe*aS*aS*.8)*vLa_;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDens,uSan; varying vec4 vC_; varying float vS,vLa_; float gFelpa=0.;' + GLSL_TELA).replace('#include <lights_physical_pars_fragment>', LUZ_FIS)
      .replace('#include <color_fragment>', `vec4 vC=clamp(vC_,0.,1.); float vLa=clamp(vLa_,0.,.5); vec3 nr=normalize(vNr),an=abs(nr); vec2 q=an.x>an.y&&an.x>an.z?vP.zy:an.y>an.z?vP.xz+3.7:vP.xy+7.1; float den=uDens*mix(1.5,1.,smoothstep(.02,.09,vLa)); q=q*den; q+=.35*sin(q.yx*.37); vec2 c0=floor(q); float r=hv(c0),al=1.;
if(vS>.001){ if(vLa<.004)discard; vec2 jt=vec2(r,hv(c0+9.3))*.5+.25; float d=length(fract(q)-jt),h=.5+.5*hv(c0+4.1),ra=.62*pow(max(0.,1.-vS/h),.6); float w=max(fwidth(q.x)+fwidth(q.y),.02)*.5; al=smoothstep(ra+w*.5,ra-w*.5,d)*step(vS,h+.02); if(al<.12)discard; }
float me=nv3(vP*9.); gAO=vC.a*mix(.42,1.05,smoothstep(0.,.75,vS+smoothstep(.05,.0,vLa)*.8)); diffuseColor.rgb*=vC.rgb*(.8+.3*r)*(.86+.26*me)*mix(.62,1.16,mix(1.,vS,smoothstep(.0,.05,vLa))); float sn=nv3(vP*6.)*.62+nv3(vP*17.)*.38; float gSan=smoothstep(1.02-uSan*.6,1.08-uSan*.6,sn); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.003,.005)*(.5+.7*vS),gSan*.9); diffuseColor.a=al; gFelpa=.5; gWrap=vec3(.3,.26,.22);`)
      .replace('#include <aomap_fragment>', OCL + 'reflectedLight.indirectSpecular*=.35; reflectedLight.directSpecular*=.35;');
  };
  m.customProgramCacheKey = () => 'pelo'; m.userData.pelo = u; return m;
}

/* ---------- Modelos esculpidos ---------- */
const HORNO = {};
function horno(id) {
  if (HORNO[id]) return HORNO[id]; const M = MODELOS[id], r = { M, capas: {} };
  for (const n in M.capas) {
    const c = M.capas[n], s = atob(c.b), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); let k = 0; const co = l => { const x = b.slice(k, k + l); k += l; return x; }, N = c.n;
    const q = new Uint16Array(co(N * 6).buffer), P = new Float32Array(N * 3); for (let i = 0; i < P.length; i++) P[i] = q[i] / 65535 * c.e + c.o[i % 3];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(co(N * 3).buffer), 3, true)); g.setAttribute('aC', new THREE.BufferAttribute(co(N * 4), 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(co(N * 4), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(co(N * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(co(N * 4), 4, true)); /* El índice lleva detrás una versión simplificada (vértices agrupados por celda y orientación) para lejos y para sombras. */
    const T = new Uint16Array(co(c.t * 6).buffer), nr = g.attributes.normal.array, ce = new Map(), rep = new Uint16Array(N), q0 = r.M.capas.ropa ? .05 : /^nube/.test(id) ? .6 : /^a_/.test(id) ? .034 : .06, L = [];
    for (let i = 0; i < N; i++) { const a = i * 3, k = Math.floor(P[a] / q0) + ',' + Math.floor(P[a + 1] / q0) + ',' + Math.floor(P[a + 2] / q0) + (nr[a] > 0 ? 'a' : 'b') + (nr[a + 2] > 0 ? 'c' : 'd'); if (!ce.has(k)) ce.set(k, i); rep[i] = ce.get(k); }
    for (let i = 0; i < T.length; i += 3) { const a = rep[T[i]], b = rep[T[i + 1]], d = rep[T[i + 2]]; if (a !== b && b !== d && a !== d) L.push(a, b, d); }
    const X = new Uint16Array(T.length + L.length); X.set(T); X.set(L, T.length); g.setIndex(new THREE.BufferAttribute(X, 1)); g.setDrawRange(0, T.length); g.userData.r = [T.length, L.length]; r.capas[n] = g;
  }
  return HORNO[id] = r;
}
const ESFERA_L = new THREE.Sphere(new THREE.Vector3(0, 1.1, 0), 2.4);
/* Monta un modelo: grupos como huesos, una malla por grupo de material y pelaje. */
function monta(id, o = {}) {
  const r = horno(id), G = new THREE.Group(), H = {}, li = r.M.huesos, pos = {}; li.forEach(([n, p, q]) => { const g = H[n] = new THREE.Group(); pos[n] = q; const a = p ? pos[p] : [0, 0, 0]; g.position.set(q[0] - a[0], q[1] - a[1], q[2] - a[2]); (p ? H[p] : G).add(g); });
  const sk = new THREE.Skeleton(li.map(([n]) => H[n]), li.map(([, , q]) => new THREE.Matrix4().makeTranslation(-q[0], -q[1], -q[2]))), mt = matTaller(o.camu), I = new THREE.Matrix4(), ms = {};
  for (const n in r.capas) {
    const g0 = r.capas[n], pe = /^pelo/.test(n); let g = g0, m = mt; const K = o.capas || 22;
    if (pe) { g = new THREE.InstancedBufferGeometry(); for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); g.setIndex(g0.index); const s = new Float32Array(K), or = [0, K - 1]; for (const p of [8, 4, 2, 1]) for (let k = p; k < K - 1; k += p) if (!or.includes(k)) or.push(k); or.forEach((x, i) => s[i] = x / (K - 1)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 1)); g.instanceCount = K; m = matPelo(o.pelo); }
    const s = new THREE.SkinnedMesh(g, m); s.bind(sk, I); s.boundingSphere = o.esfera || ESFERA_L; s.castShadow = s.receiveShadow = true; G.add(s); ms[n] = s;
    const [nT, nL] = g0.userData.r; let act = K, lej = false; s.userData.u = 1; s.userData.lod = f => { lej = f < .45; act = Math.max(3, Math.ceil(K * f)); };
    s.onBeforeRender = () => { g.setDrawRange(lej ? nT : 0, lej ? nL : nT); if (pe) g.instanceCount = act; }; s.onBeforeShadow = () => { g.setDrawRange(nT, nL); if (pe) g.instanceCount = 1; };
  }
  return { G, H, pos, ms, M: r.M };
}

/* ---------- Ojos ---------- */
const matOjo = iris => {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .3, clearcoat: 1, clearcoatRoughness: .02 }), u = { uIris: { value: new THREE.Color(iris) }, uPup: { value: .42 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=normalize(position);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; uniform vec3 uIris; uniform float uPup; float ho(float x){return fract(sin(x*91.7)*4371.);} float no(float x){float i=floor(x);return mix(ho(i),ho(i+1.),smoothstep(0.,1.,fract(x)));}')
      .replace('#include <color_fragment>', `vec3 O=normalize(vO); float r=acos(clamp(O.z,-1.,1.))/.74,an=atan(O.y,O.x),w=fwidth(r)+.012; vec3 es=mix(vec3(.93,.92,.9),vec3(.8,.56,.5),smoothstep(1.2,2.4,r));
float fi=.6+.55*no((an+3.1416)*12.)*no((an+3.1416)*29.+r*3.); vec3 ir=uIris*fi*(1.25-.35*r)+uIris*uIris*1.3*smoothstep(.2,-1.,O.y/max(.05,length(O.xy)))*smoothstep(.35,.8,r); ir=mix(ir,uIris*.12,smoothstep(.74,1.,r)); ir=mix(vec3(.008,.006,.01),ir,smoothstep(uPup-w,uPup+w,r));
diffuseColor.rgb=mix(ir,es,smoothstep(1.-w,1.+w*1.5,r));`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.09;')
      .replace('#include <opaque_fragment>', '{ vec2 b=(normalize(vNormal).xy-vec2(-.3,.36)); outgoingLight+=vec3(2.4)*smoothstep(.135,.1,length(b*vec2(1.,.9))); outgoingLight+=vec3(.5)*smoothstep(.07,.04,length(normalize(vNormal).xy-vec2(.26,-.3))); }\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'ojo'; m.userData.ojo = u; return m;
};
const GEO_PARP = (() => { const p = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * .5; p.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a) * 1.1), Math.cos(a) * 1.1)); } for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI; p.push(new THREE.Vector2(1.06 + Math.cos(a) * .045, -Math.sin(a) * .045)); } for (let i = 0; i <= 6; i++) { const a = Math.PI * .5 * (1 - i / 6); p.push(new THREE.Vector2(Math.max(1e-4, Math.sin(a) * 1.015), Math.cos(a) * 1.015)); } return new THREE.LatheGeometry(p.reverse(), 40); })();
/* c: [[centro, radio]…] en coordenadas del modelo; o: iris, parp, ab (apertura lateral), ceja */
function ponOjos(padre, base, ojos, o) {
  const L = [], mp = tejido(new THREE.MeshStandardMaterial({ color: o.parp, roughness: .75 }), 'fieltro', 6, .6, .3), mc = o.ceja ? tejido(new THREE.MeshStandardMaterial({ color: o.ceja, roughness: .95 }), 'fieltro', 9, 2) : 0;
  ojos.forEach(([c, r], i) => {
    const s = c[0] < 0 ? -1 : 1, g = new THREE.Group(), S = (ge, m, p) => { const x = new THREE.Mesh(ge, m); x.receiveShadow = true; p.add(x); return x; }; g.position.set(c[0] - base[0], c[1] - base[1], c[2] - base[2]); g.rotation.y = s * (o.ab ?? .2); padre.add(g);
    const b = new THREE.Group(); g.add(b); S(new THREE.SphereGeometry(r, 40, 28), matOjo(o.iris), b); const p = new THREE.Group(), q = new THREE.Group(); g.add(p, q); const a = S(GEO_PARP, mp, p), z = S(GEO_PARP, mp, q); a.scale.setScalar(r); z.scale.set(r * .99, -r * .99, r * .99); a.material = z.material = mp; mp.side = THREE.DoubleSide; a.castShadow = true;
    const e = { g, b, p, q, s, r }; if (mc) { const cu = new THREE.CatmullRomCurve3([-1, -.45, .2, .85].map((x, k) => new THREE.Vector3(s * x * r * -1.05, [0, .26, .3, .1][k] * r, [-.1, .1, .1, -.12][k] * r))), k = e.ceja = S(new THREE.TubeGeometry(cu, 18, r * (o.cejaG ?? .2), 10), mc, g); const P = k.geometry.attributes.position, N = 11; for (let j = 0; j < 19; j++) { const t = j / 18, f = Math.sin(Math.PI * Math.min(1, .12 + t * .86)) ** .6, C = cu.getPointAt(t); for (let n = 0; n < N; n++) { const id = j * N + n; P.setXYZ(id, C.x + (P.getX(id) - C.x) * f, C.y + (P.getY(id) - C.y) * f * 1.25, C.z + (P.getZ(id) - C.z) * f); } } k.geometry.computeVertexNormals(); k.castShadow = true; }
    L.push(e);
  });
  L.abre = 0; L.t = Math.random() * 4; L.mx = L.my = 0; L.sx = L.sy = 0; L.ts = 0; return L;
}
/* animo: -1 enojo … 1 sorpresa; cierra 0..1 */
function animarOjos(L, dt, animo = 0, mx = null, my = 0) {
  L.t -= dt; const ci = L.t < .13 ? Math.sin(Math.max(0, L.t) / .13 * Math.PI) : 0; if (L.t < 0) L.t = 1.4 + Math.random() * 3.6; if ((L.ts -= dt) < 0) { L.ts = .5 + Math.random() * 1.8; L.sx = (Math.random() - .5) * .34; L.sy = (Math.random() - .5) * .18; }
  const k = 1 - Math.exp(-dt * 22); L.mx += ((mx ?? L.sx) - L.mx) * k; L.my += ((mx === null ? L.sy : my) - L.my) * k; L.an = (L.an ?? animo) + (animo - (L.an ?? animo)) * (1 - Math.exp(-dt * 9)); const a = L.an;
  for (const e of L) { e.b.rotation.set(-L.my, L.mx - e.g.rotation.y * .7, 0); const ab = .8 + a * (a > 0 ? .2 : .12); e.p.rotation.set(-ab + ci * 1.4 + L.my * -.3, 0, e.s * Math.max(0, -a) * .45); e.q.rotation.set(.78 - Math.max(0, -a) * .2 - ci * .2, 0, 0); if (e.ceja) { e.ceja.position.set(0, e.r * (1.2 + a * .28 - ci * .1), e.r * .72); e.ceja.rotation.set(-.15, 0, e.s * (-.1 - a * .55)); } }
}
