'use strict';
/* Surfista con esqueleto, trajes, peinados y tablas a medida. Requiere THREE y GENTE. */
const Surfista = (() => {
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion(), mix = (a, b, t) => a + (b - a) * t, clp = (x, a, b) => Math.min(b, Math.max(a, x));
const bin = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const D = window.GENTE, BN = {}; D.bones.forEach((n, i) => BN[n] = i);
const texs = {}; let aniso = 8;
function tex(n) { if (texs[n]) return texs[n]; const t = new THREE.Texture(), im = new Image(); t.flipY = true; t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = D.tex[n]; return texs[n] = t; }
function geo(o, com) {
  const g = new THREE.BufferGeometry(), p = bin(o.p, Int16Array), f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] / 1e4;
  g.setAttribute('position', new THREE.BufferAttribute(f, 3)); const n8 = bin(o.n, Int8Array), n = new Float32Array(n8.length); for (let i = 0; i < n.length; i++) n[i] = n8[i] / 127; g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(bin(o.u || com.uv, Uint16Array), 2, true)); g.setIndex(new THREE.BufferAttribute(bin(o.i || com.idx, Uint16Array), 1));
  if (o.si || com) { g.setAttribute('skinIndex', new THREE.BufferAttribute(bin(o.si || com.si, Uint8Array), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(bin(o.sw || com.sw, Uint8Array), 4, true)); }
  if (o.z) g.setAttribute('zona', new THREE.BufferAttribute(bin(o.z, Uint8Array), 3, true));
  return g;
}
/* Opciones de personalización */
const OPT = {
  cuerpo: ['Hombre', 'Mujer'], postura: ['Regular', 'Goofy'],
  piel: ['Clara', 'Media', 'Canela', 'Morena', 'Oscura', 'Muy oscura'],
  pelo: ['Corto', 'Despeinado', 'Con volumen', 'Al costado', 'Melena corta', 'Largo', 'Cola', 'Afro', 'Trenza', 'Rapado'],
  traje: ['Traje largo', 'Traje corto', 'Licra y bermuda', 'Licra larga y bermuda', 'Bermuda'],
  corte: ['Liso', 'Mangas', 'Laterales', 'Pecho'], tela: ['Lisa', 'Rayas', 'Hojas', 'Cuadros'],
  tabla: ['Shortboard', 'Fish', 'Longboard', 'Gun'], arte: ['Liso', 'Franjas', 'Rayos', 'Retro', 'Olas', 'Mármol', 'Cuadros', 'Puntas']
};
const HK = ['short02', 'short04', 'short01', 'short03', 'bob01', 'long01', 'ponytail01', 'afro01', 'braid01', null];
const PIEL = [['caucasian', 1.06, 1.03, 1], ['asian', 1, 1, 1], ['caucasian', .8, .69, .6], ['african', 1.45, 1.4, 1.35], ['african', 1, 1, 1], ['african', .66, .63, .62]];
const DEF = { cuerpo: 0, postura: 0, piel: 2, pelo: 1, cPelo: '#3a2415', traje: 2, corte: 1, c1: '#f2efe6', c2: '#e2452b', tela: 2, c3: '#12404f', c4: '#f0b94a', tabla: 0, arte: 1, t1: '#fbf8ef', t2: '#e2452b', t3: '#0f5f73', quilla: '#16313a' };
// comportamiento por tabla: velocidad, giro, salto, estabilidad
const TABLA = [{ v: 1, g: 1.08, a: 1.08, e: .9 }, { v: 1.05, g: 1, a: .98, e: 1 }, { v: .97, g: .74, a: .72, e: 1.35 }, { v: 1.1, g: .86, a: .94, e: 1.12 }];

/* ---------- Tablas ---------- */
const SH = [
  { L: 1.86, T: .062, w: [[0, .075], [.03, .115], [.1, .158], [.25, .215], [.5, .243], [.72, .2], [.88, .115], [.96, .05], [1, 0]], nk: 0, r: .13, f: [[.155, .15, .115], [.155, -.15, .115], [.045, 0, .112]] },
  { L: 1.72, T: .066, w: [[0, .13], [.03, .15], [.1, .185], [.25, .235], [.5, .265], [.72, .23], [.88, .145], [.96, .07], [1, 0]], nk: .15, r: .09, f: [[.14, .165, .135], [.14, -.165, .135]] },
  { L: 2.75, T: .075, w: [[0, .1], [.03, .145], [.1, .195], [.25, .25], [.5, .285], [.72, .265], [.88, .195], [.96, .115], [.99, .055], [1, 0]], nk: 0, r: .1, f: [[.09, 0, .23], [.17, .17, .08], [.17, -.17, .08]] },
  { L: 2.3, T: .068, w: [[0, 0], [.02, .035], [.1, .11], [.28, .19], [.5, .235], [.72, .185], [.88, .095], [.96, .04], [1, 0]], nk: 0, r: .17, f: [[.17, .115, .12], [.17, -.115, .12], [.07, 0, .125]] }
];
const hw = (b, s) => { const w = b.w; let i = 0; while (i < w.length - 2 && s > w[i + 1][0]) i++; const a = w[i], c = w[i + 1], t = (s - a[0]) / (c[0] - a[0]), p = w[Math.max(0, i - 1)], n = w[Math.min(w.length - 1, i + 2)]; const h = c[0] - a[0], m1 = i ? (c[1] - p[1]) / (c[0] - p[0]) * h : (c[1] - a[1]) * 1.4, m2 = i < w.length - 2 ? (n[1] - a[1]) / (n[0] - a[0]) * h : (c[1] - a[1]) * 1.7, t2 = t * t, t3 = t2 * t; return Math.max(0, (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2); };
const CEN = .43; // la postura queda sobre este punto de la tabla
const bx = (b, s) => (s - CEN) * b.L, rk = (b, s) => b.r * Math.max(0, (s - .42) / .58) ** 2.5 + .045 * Math.max(0, (.32 - s) / .32) ** 2, th = (b, s) => b.T * (1 - .78 * Math.abs(2 * s - 1) ** 2.8);
function deckY(b, s, u) { return rk(b, s) + th(b, s) * .52 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.6), .55); }
function boardGeo(b) {
  const N = 72, M = 36, p = [], uv = [], ix = [];
  for (let i = 0; i <= N; i++) { const k = i / N, s = k < .08 ? k * k / .08 * .6 + k * .4 : k > .92 ? 1 - ((1 - k) ** 2 / .08 * .6 + (1 - k) * .4) : k, w = hw(b, s), t = th(b, s) * (i === 0 ? .25 : 1);
    for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), u = Math.sign(c) * Math.abs(c) ** .62, y = Math.sign(sn) * Math.abs(sn) ** .85 * t * (sn > 0 ? .52 : .48);
      const nk = b.nk * Math.max(0, 1 - s / .16) * (1 - Math.min(1, Math.abs(u) * 1.05)) ** 1.1;
      p.push(bx(b, s) + nk, rk(b, s) + y, u * w); uv.push(sn >= 0 ? .25 + u * .245 : .75 + u * .245, s);
      if (i && j) { const q = i * (M + 1) + j; ix.push(q, q - M - 1, q - 1, q - 1, q - M - 1, q - M - 2); } } }
  // tapa de la cola
  const c0 = p.length / 3; p.push(bx(b, 0) + b.nk, rk(b, 0), 0); uv.push(.25, 0); for (let j = 1; j <= M; j++) ix.push(c0, j, j - 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), z = a + M; for (const k of ['X', 'Y', 'Z']) { const m = (n['get' + k](a) + n['get' + k](z)) / 2; n['set' + k](a, m); n['set' + k](z, m); } } return g;
}
function padGeo(b) { const p = [], uv = [], ix = [], N = 18, M = 14, a = b.nk ? .1 : .035, z = a + .3 / b.L; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const s = mix(a, z, i / N), u = (j / M * 2 - 1) * .74, k = i === N || !i || !j || j === M ? 0 : .0045, kick = .022 * Math.max(0, 1 - i / 4) * (i ? 1 : 0); p.push(bx(b, s), deckY(b, s, u) + k + kick, u * hw(b, s)); uv.push(i / N * 5, j / M * 5); if (i && j) { const q = i * (M + 1) + j; ix.push(q, q - 1, q - M - 1, q - 1, q - M - 2, q - M - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
function finGeo(h) { const p = [], ix = [], N = 12, M = 8; for (const sd of [1, -1]) for (let i = 0; i <= N; i++) { const k = i / N, ch = h * 1.02 * (1 - k) ** .62 + .004, x0 = -h * .72 * k ** 1.55; for (let j = 0; j <= M; j++) { const c = j / M; p.push(x0 - ch * c + ch * .5, -h * k, sd * .0045 * Math.sin(Math.PI * c ** .7) * (1 - k * .7)); if (i && j) { const q = p.length / 3 - 1; ix.push(...(sd > 0 ? [q, q - 1, q - M - 1, q - 1, q - M - 2, q - M - 1] : [q, q - M - 1, q - 1, q - 1, q - M - 1, q - M - 2])); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
function art(cv, c) {
  const W = cv.width = 1024, H = cv.height = 2048, g = cv.getContext('2d'), h = W / 2, r = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1 | 0, (s >>> 8 & 65535) / 65535))(77);
  const Y = s => H * (1 - s);
  for (const k of [0, 1]) { // cubierta y fondo
    g.save(); g.beginPath(); g.rect(k * h, 0, h, H); g.clip(); g.translate(k * h, 0); g.fillStyle = k ? c.t2 : c.t1; g.fillRect(0, 0, h, H);
    const a = c.arte; g.fillStyle = k ? c.t1 : c.t2;
    if (a === 1) { [[.2, .06, c.t2], [.3, .03, c.t3], [.74, .06, c.t2], [.7, .025, c.t3]].forEach(([x, w, f]) => { g.fillStyle = k && f === c.t2 ? c.t1 : f; g.fillRect(h * x - h * w / 2, 0, h * w, H); }); }
    if (a === 2) { for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI * 2, d = .115; g.fillStyle = i % 2 ? c.t3 : k ? c.t1 : c.t2; g.beginPath(); g.moveTo(h / 2, Y(.36)); g.lineTo(h / 2 + Math.cos(t) * H, Y(.36) + Math.sin(t) * H); g.lineTo(h / 2 + Math.cos(t + d) * H, Y(.36) + Math.sin(t + d) * H); g.fill(); } }
    if (a === 3) { ['t2', 't3', 't2'].forEach((f, i) => { g.strokeStyle = k && f === 't2' ? c.t1 : c[f]; g.lineWidth = h * .085; g.beginPath(); const o = i * h * .115; g.moveTo(-10, Y(.78) + o); g.bezierCurveTo(h * .75, Y(.78) + o, h * .25, Y(.3) + o, h + 10, Y(.3) + o); g.stroke(); }); }
    if (a === 4) { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? c.t3 : k ? c.t1 : c.t2; g.globalAlpha = .92; g.beginPath(); const y0 = Y(.62 - i * .075); g.moveTo(0, H); for (let x = 0; x <= h; x += 6) g.lineTo(x, y0 + Math.sin(x / h * 9 + i * 1.7) * 46 + Math.sin(x / h * 21 + i) * 9); g.lineTo(h, H); g.fill(); } g.globalAlpha = 1; }
    if (a === 5) { for (let i = 0; i < 150; i++) { g.strokeStyle = [c.t2, c.t3, c.t1][i % 3]; g.globalAlpha = .35 + r() * .4; g.lineWidth = 3 + r() * 30; g.beginPath(); let x = r() * h, y = r() * H; g.moveTo(x, y); for (let j = 0; j < 5; j++) { const x2 = x + (r() - .5) * 260, y2 = y + r() * 220; g.quadraticCurveTo(x + (r() - .5) * 200, (y + y2) / 2, x = x2, y = y2); } g.stroke(); } g.globalAlpha = 1; }
    if (a === 6) { const n = 8, q = h / n; for (let y = 0; y < H / q; y++) for (let x = 0; x < n; x++) if ((x + y) % 2 && (y * q > Y(.36) || y * q < Y(.8))) { g.fillStyle = y * q > Y(.36) ? c.t3 : k ? c.t1 : c.t2; g.fillRect(x * q, y * q, q + 1, q + 1); } }
    if (a === 7) { const G = (y0, y1, f) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, f); q.addColorStop(1, f + '00'); g.fillStyle = q; g.fillRect(0, Math.min(y0, y1), h, Math.abs(y1 - y0)); }; G(Y(1), Y(.62), k ? c.t1 : c.t2); G(Y(0), Y(.36), c.t3); }
    g.fillStyle = '#8a5a2c'; g.globalAlpha = .75; g.fillRect(h / 2 - 2, 0, 4, H); g.globalAlpha = 1;
    if (!k) for (let i = 0; i < 5200; i++) { const y = Y(.12 + r() * .56), x = h / 2 + (r() + r() - 1) * h * .42; g.fillStyle = `rgba(255,255,250,${.05 + r() * .16})`; g.beginPath(); g.arc(x, y, 2 + r() * 6, 0, 7); g.fill(); } // cera
    g.restore();
  }
}
function cloth(cv, t, a, b) { const S = cv.width = cv.height = 512, g = cv.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, S, S); g.fillStyle = g.strokeStyle = b;
  if (t === 1) for (let i = 0; i < 6; i++) g.fillRect(0, i * S / 6, S, i % 2 ? 12 : 34);
  if (t === 2) for (let i = 0; i < 34; i++) { g.save(); g.translate((i * 197) % S, (i * 131 + (i % 5) * 40) % S); g.rotate(i * 2.4); for (let j = -3; j <= 3; j++) { g.save(); g.rotate(j * .38); g.beginPath(); g.ellipse(0, -34, 6, 30 - Math.abs(j) * 4, 0, 0, 7); g.fill(); g.restore(); } g.restore(); }
  if (t === 3) { g.globalAlpha = .55; for (let i = 0; i < 8; i++) { g.fillRect(i * 64, 0, 26, S); g.fillRect(0, i * 64, S, 26); } g.globalAlpha = 1; }
  g.globalAlpha = .07; g.fillStyle = '#000'; for (let i = 0; i < S; i += 4) { g.fillRect(i, 0, 1, S); g.fillRect(0, i, S, 1); } g.globalAlpha = 1; }

/* ---------- Construcción ---------- */
const SUIT = `#ifdef USE_UV
  { vec3 z=vZ; float fa=max(fwidth(z.x),.002),fl=max(fwidth(z.y),.002),fn=max(fwidth(z.z),.004);
    float s=smoothstep(sL.x+fa,sL.x-fa,z.x)*smoothstep(sL.y+fl,sL.y-fl,z.y)*smoothstep(sL.z+fn,sL.z-fn,z.z); vSuit=s;
    vec3 c=c1; float k=0.; if(sC>.5&&sC<1.5)k=smoothstep(.055-fa,.055+fa,z.x); if(sC>1.5&&sC<2.5)k=smoothstep(.02,.0,vR.w); if(sC>2.5)k=smoothstep(.004,-.004,abs(vR.y-chY)-.055)*step(z.x,.02);
    c=mix(c,c2,k); float ed=max(smoothstep(.012,.004,abs(z.x-sL.x+.012)),max(smoothstep(.012,.004,abs(z.y-sL.y+.012)),smoothstep(.07,.03,abs(z.z-sL.z+.07)))); float sm=smoothstep(.0035,.0012,abs(vR.w-.0))*step(1.5,sC); c*=1.-.45*ed-.35*sm;
    diffuseColor.rgb=mix(diffuseColor.rgb,c,s); }
#endif`;
class Rider {
  constructor(cfg) { this.g = new THREE.Group(); this.board = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.board, this.body);
    this.bones = D.bones.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; }); this.sk = new THREE.Skeleton(this.bones, this.bones.map(() => new THREE.Matrix4()));
    this.U = { sL: { value: V() }, sC: { value: 0 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, chY: { value: 1.3 } };
    this.p = { c: .4, l: 0, a: 0, g: 0, tu: 0, es: 0, tw: 0, st: 0, w: 0, f: 0 }; this.cvB = document.createElement('canvas'); this.cvC = document.createElement('canvas'); this.t = 0; this.set(cfg); }
  skin(g, m) { const s = new THREE.SkinnedMesh(g, m); s.bindMode = 'detached'; s.bind(this.sk, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; this.body.add(s); return s; }
  set(cfg) {
    const c = this.cfg = Object.assign({}, DEF, cfg), sx = c.cuerpo ? 'F' : 'M', b = this.b = D.body[sx];
    for (const G of [this.body, this.board]) while (G.children.length) { const o = G.children[0]; G.remove(o); o.geometry && o.geometry.dispose(); }
    // articulaciones en reposo
    this.R = {}; for (const k in b.j) this.R[k] = { h: V(...b.j[k][0]), t: V(...b.j[k][1]) };
    const [race, r, gg, bb] = PIEL[c.piel], U = this.U, tj = c.cuerpo && c.traje === 4 ? 2 : c.traje;
    U.sL.value.set(...[[.965, .93, .35], [.27, .2, .3], [.27, .1, .0], [.965, .1, .0], [-1, -1, -1]][tj]); U.sC.value = c.corte; U.c1.value.set(c.c1).convertSRGBToLinear(); U.c2.value.set(c.c2).convertSRGBToLinear(); U.chY.value = this.R.chest.h.y + .02;
    const m = new THREE.MeshStandardMaterial({ map: tex(`skin_${race}_${sx}`), color: new THREE.Color(r, gg, bb), roughness: .5, skinning: true });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec3 zona;uniform vec3 sL;varying vec3 vZ;varying vec4 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vZ=zona*2.5-1.; vR=vec4(position,min(abs(normal.x)<.0?1.:abs(position.z-(position.y>.95?-.012:-.02))-.022,1.)); transformed+=normal*.0045*step(vZ.x,sL.x)*step(vZ.y,sL.y)*step(vZ.z,sL.z);`);
      s.fragmentShader = 'uniform vec3 sL,c1,c2;uniform float sC,chY;varying vec3 vZ;varying vec4 vR;float vSuit=0.;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + SUIT)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.62,vSuit);'); };
    m.customProgramCacheKey = () => 'cuerpo'; this.skin(geo(b, D), m);
    if (tj >= 2) { cloth(this.cvC, c.tela, c.c3, c.c4); const t = new THREE.CanvasTexture(this.cvC); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; this.skin(geo(b.shorts), new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: THREE.DoubleSide, skinning: true })); }
    this.head = new THREE.Group(); this.head.matrixAutoUpdate = false; this.body.add(this.head);
    const add = (g, mt, sh) => { const o = new THREE.Mesh(geo(g), mt); o.frustumCulled = false; o.castShadow = !!sh; o.receiveShadow = true; this.head.add(o); return o; };
    add(b.eyes, new THREE.MeshStandardMaterial({ map: tex('eyes'), roughness: .12, transparent: true }));
    add(b.brow, new THREE.MeshStandardMaterial({ map: tex('brow' + sx), color: new THREE.Color(c.cPelo).convertSRGBToLinear().multiplyScalar(.6), roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: 2 }));
    const hk = HK[c.pelo]; if (hk) { const col = new THREE.Color(c.cPelo).convertSRGBToLinear().multiplyScalar(1.5); const o = add(b.hair[hk], new THREE.MeshStandardMaterial({ map: tex('hair_' + hk), color: col, roughness: .42, alphaTest: .5, side: THREE.DoubleSide }), 1); const o2 = new THREE.Mesh(o.geometry, o.material.clone()); Object.assign(o2.material, { alphaTest: .03, transparent: true, depthWrite: false }); o2.frustumCulled = false; o2.renderOrder = 2; this.head.add(o2); for (const mt of [o.material, o2.material]) mt.onBeforeCompile = s => { s.uniforms.tt = this.tt; s.vertexShader = 'uniform float tt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat q=smoothstep(' + (this.R.head.h.y + .06).toFixed(3) + ',' + (this.R.head.h.y - .16).toFixed(3) + ',position.y);transformed.xz+=q*vec2(sin(tt*7.+position.y*19.),cos(tt*6.+position.y*15.))*.014;'); }; }
    // tabla
    const B = this.S = SH[c.tabla]; art(this.cvB, c); const bt = new THREE.CanvasTexture(this.cvB); bt.encoding = THREE.sRGBEncoding; bt.anisotropy = aniso; const bm = new THREE.Mesh(boardGeo(B), new THREE.MeshPhysicalMaterial({ map: bt, roughness: .34, clearcoat: .9, clearcoatRoughness: .08 })); this.board.add(bm);
    const pm = new THREE.MeshStandardMaterial({ color: new THREE.Color(c.quilla).convertSRGBToLinear(), roughness: .85 }); if (c.tabla !== 2) this.board.add(new THREE.Mesh(padGeo(B), pm));
    const fm = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c.quilla).convertSRGBToLinear(), roughness: .25, clearcoat: 1, side: THREE.DoubleSide });
    B.f.forEach(([s, z, h]) => { const f = new THREE.Mesh(finGeo(h), fm); f.position.set(bx(B, s), rk(B, s) - th(B, s) * .4, z); f.rotation.set(-Math.sign(z) * .1, -Math.sign(z) * -.05, 0); this.board.add(f); });
    this.lg = new THREE.BufferGeometry(); this.lp = new Float32Array(20 * 5 * 3); this.lg.setAttribute('position', new THREE.BufferAttribute(this.lp, 3)); const li = []; for (let i = 0; i < 19; i++) for (let j = 0; j < 5; j++) { const a = i * 5 + j, d = i * 5 + (j + 1) % 5; li.push(a, d, a + 5, d, d + 5, a + 5); } this.lg.setIndex(li); this.lg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(300).fill(.577), 3));
    const lm = new THREE.Mesh(this.lg, new THREE.MeshStandardMaterial({ color: new THREE.Color(c.t3).convertSRGBToLinear(), roughness: .4, side: 2 })); lm.frustumCulled = false; this.body.add(lm);
    this.board.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    this.len = {}; for (const s of ['L', 'R']) { const R = this.R, d = (a, b) => R[a + s].h.distanceTo(R[b + s].h); this.len[s] = { t: d('thigh', 'shin'), s: d('shin', 'foot'), u: d('uarm', 'farm'), f: d('farm', 'hand') }; }
    this.mh = this.R.thighL.h.clone().add(this.R.thighR.h).multiplyScalar(.5);
  }
  /* Estado: c agache, l giro, air, g/gt agarre, tube, hand mano en pared, dx sentido de marcha (±1), ws lado de la ola, up vector vertical local */
  pose(s, dt) {
    const P = this.p, k = 1 - Math.exp(-dt * (s.fast || 9)); this.t += dt; this.tt.value += dt; const T = this.t;
    P.c += (s.c - P.c) * k; P.l += (s.l - P.l) * k; P.a += ((s.air ? 1 : 0) - P.a) * k; P.g += ((s.g ? 1 : 0) - P.g) * Math.min(1, k * 1.3); P.tu += ((s.tube ? 1 : 0) - P.tu) * k; P.f += ((s.wipe ? 1 : 0) - P.f) * k; P.es += ((s.est ? 1 : 0) - P.es) * k; P.st += ((s.idle ? 1 : 0) - P.st) * k; P.tw += ((s.spin || 0) - P.tw) * k;
    const { c, l, a, g, tu, f, st } = P, dx = this.dx = (this.dx || 1) + (s.dx - (this.dx || 1)) * k, cz = this.cfg.postura ? -1 : 1, X = V(1, 0, 0), Z = V(0, 0, cz), Yv = V(0, 1, 0), tr = V(dx, 0, 0), B = this.S;
    const u = Yv.clone().addScaledVector(s.up || Yv, (1 - a) * .8).normalize(); if (u.y < .5) { u.y = .5; u.normalize(); }
    u.addScaledVector(V(0, 0, 1), l * .16 * (1 - a)).normalize();
    const fr = (fw, up) => { const lf = V().crossVectors(up, fw).normalize(), f2 = V().crossVectors(lf, up).normalize(), m = new THREE.Matrix4().makeBasis(lf, up, f2); return Q4().setFromRotationMatrix(m); };
    const dirv = y => Z.clone().multiplyScalar(Math.cos(y)).addScaledVector(X, Math.sin(y) * dx);
    const tors = (yaw, pit) => { const fw = dirv(yaw), up = u.clone().multiplyScalar(Math.cos(pit)).addScaledVector(fw, Math.sin(pit)).normalize(); return fr(fw, up); };
    const br = Math.sin(T * 1.7) * .012, tz = l * cz * .35;
    const qp = tors(mix(.45, .2, g) + tz + P.tw * .2, mix(.18, .62, c) + tu * .1), qc = tors(mix(.85, .35, g) + tz * 1.8 + P.tw * .5, mix(.2, .95, c) + g * .2 - tu * .12 + br), qh = tors(mix(1.22, .8, g) + tz * .8 + P.tw * .75, mix(.02, .22, c) + g * .25);
    const R = this.R, pos = {}, rot = {}, set = (n, p, q) => { pos[n] = p; rot[n] = q; }, fk = (par, n) => pos[par].clone().add(R[n].h.clone().sub(R[par].h).applyQuaternion(rot[par]));
    const legL = this.len.L.t + this.len.L.s, sole = R.footL.h.y, hgt = mix(legL * .93, legL * .46, c) + br * .3;
    const deck = s2 => deckY(B, s2, 0), fs = [.335, -.4], mid = u.clone().multiplyScalar(hgt + sole).add(V(-.03, deck(.43), 0)).addScaledVector(Z, -.24 * c - .02).addScaledVector(V(0, 0, 1), l * .12).addScaledVector(X, dx * (.03 - .05 * tu));
    if (f > .01) mid.add(V(0, .12 * f, .1 * f));
    set('pelvis', mid.clone().sub(this.mh.clone().sub(R.pelvis.h).applyQuaternion(qp)), qp);
    const sl = t => Q4().copy(qp).slerp(qc, t); set('sp1', fk('pelvis', 'sp1'), sl(.3)); set('sp2', fk('sp1', 'sp2'), sl(.65)); set('chest', fk('sp2', 'chest'), qc); set('neck', fk('chest', 'neck'), Q4().copy(qc).slerp(qh, .5)); set('head', fk('neck', 'head'), qh);
    const bas = (d, r) => { const x = d.clone().normalize(), y = r.clone().addScaledVector(x, -r.dot(x)).normalize(), z = V().crossVectors(x, y); return Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const lim = (n, p, d, ref, ref0) => set(n, p, bas(d, ref).multiply(bas(R[n].t.clone().sub(R[n].h), ref0).invert()));
    const ik = (A, C, l1, l2, pole) => { const d = V().subVectors(C, A), L = clp(d.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .995); d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return { m: A.clone().addScaledVector(d, x).addScaledVector(p, h), e: A.clone().addScaledVector(d, L), p }; };
    const F0 = V(0, 0, 1), lead = Math.sign(dx || 1);
    let back;
    for (const s2 of ['L', 'R']) {
      const sg = (s2 === 'L' ? 1 : -1) * cz, front = sg === lead, fx = sg > 0 ? fs[0] : fs[1], n = this.len[s2], cs = clp(CEN + fx / B.L, .03, .97);
      const toe = front ? Z.clone().multiplyScalar(.8).addScaledVector(X, .6 * lead) : Z.clone().addScaledVector(X, -.12 * lead); toe.normalize();
      const an = V(fx, deck(cs) + sole + .003, 0).addScaledVector(toe, -.075); if (f > .02) an.add(V(sg * .1, .3 + .22 * Math.sin(T * 9 + sg * 2), .25 * Math.cos(T * 8 + sg)).multiplyScalar(f));
      const hp = pos.pelvis.clone().add(R['thigh' + s2].h.clone().sub(R.pelvis.h).applyQuaternion(qp)), pole = Z.clone().multiplyScalar(1).addScaledVector(X, front ? .55 * lead : .42 * lead).addScaledVector(Yv, .35); const q = ik(hp, an, n.t, n.s, pole);
      lim('thigh' + s2, hp, V().subVectors(q.m, hp), q.p, F0); lim('shin' + s2, q.m, V().subVectors(q.e, q.m), q.p, F0);
      set('foot' + s2, q.e, fr(toe, Yv)); if (!front) back = q.e;
      // brazos
      const cq = Q4().copy(qc), sh0 = fk('chest', 'clav' + s2), cu = Yv.clone().applyQuaternion(qc), sh = pos.chest.clone().add(R['uarm' + s2].h.clone().sub(R.chest.h).applyQuaternion(qc)), al = n.u + n.f;
      const wob = Math.sin(T * 2.3 + sg) * .02 + Math.sin(T * 5.1 + sg * 2) * .012 * (1 - st);
      let h = front ? sh.clone().addScaledVector(X, lead * al * .74).addScaledVector(Z, al * .3).addScaledVector(u, -al * (.22 - .1 * a) + wob) : sh.clone().addScaledVector(X, -lead * al * .55).addScaledVector(Z, al * .34).addScaledVector(u, al * (-.06 + .22 * a) - wob);
      h.addScaledVector(V(0, 0, 1), l * (front ? .3 : .22)).addScaledVector(u, -Math.abs(l) * (front ? .16 : -.12)).addScaledVector(X, -lead * P.tw * (front ? .25 : -.2));
      if (st > .01) h.lerp(sh.clone().addScaledVector(u, -al * .9).addScaledVector(X, sg * .2).addScaledVector(Z, .1), st);
      if (tu > .01) h.lerp(front ? sh.clone().addScaledVector(X, lead * al * .8).addScaledVector(u, -al * .3).addScaledVector(Z, .1) : sh.clone().addScaledVector(V(0, 0, 1), s.ws * al * (.8 + .1 * (s.hand ? 1 : 0))).addScaledVector(X, -lead * al * .25).addScaledVector(u, -al * (s.hand ? .3 : .05)), tu);
      if (P.es > .01) h.lerp(sh.clone().addScaledVector(u, al * (front ? .8 : .72)).addScaledVector(X, (front ? .3 : -.42) * lead * al).addScaledVector(Z, .08), P.es);
      const gt = s.gt || 0, mine = gt === 1 || gt === 3 ? front : !front; if (g > .01) { if (mine) { const gx = [.04, .52, -.62, -.1][gt] * lead, gs = clp(CEN + gx / B.L, .05, .95), sd = gt === 3 ? -cz : cz; h.lerp(V(gx, deck(gs) - .02, sd * (hw(B, gs) + .015)), g); } else h.lerp(sh.clone().addScaledVector(X, (front ? 1 : -1) * lead * al * .5).addScaledVector(u, al * .72).addScaledVector(Z, -al * .1), g); }
      if (f > .02) h.lerp(sh.clone().add(V(sg * .3 + .2 * Math.sin(T * 11 + sg), .35 * Math.cos(T * 9 + sg * 3), .25 * Math.sin(T * 10))), f);
      const ad = V().subVectors(h, sh).normalize(), rest = R['uarm' + s2].t.clone().sub(R['uarm' + s2].h).normalize().applyQuaternion(qc), sw = Q4().setFromUnitVectors(rest, ad); cq.premultiply(Q4().slerp(sw, .28)); set('clav' + s2, sh0, cq); const sj = fk('clav' + s2, 'uarm' + s2);
      const ep = u.clone().multiplyScalar(-1).addScaledVector(dirv(.6), -.55).addScaledVector(X, sg * .25), e = ik(sj, h, n.u, n.f, ep); lim('uarm' + s2, sj, V().subVectors(e.m, sj), e.p, V(0, -.25, -1)); lim('farm' + s2, e.m, V().subVectors(e.e, e.m), e.p, V(0, -.25, -1));
      set('hand' + s2, e.e, rot['farm' + s2]); const rf = rot['farm' + s2], hd = R['hand' + s2].t.clone().sub(R['hand' + s2].h).normalize(), ax = V().crossVectors(hd, V(0, -1, 0)).normalize(), cu1 = mix(.32, 1.05, mine ? g : 0) + .05 * Math.sin(T * 3 + sg), bend = v => rf.clone().multiply(Q4().setFromAxisAngle(ax, v));
      set('fa' + s2, fk('hand' + s2, 'fa' + s2), bend(cu1)); set('fb' + s2, fk('fa' + s2, 'fb' + s2), bend(cu1 * 2)); set('th' + s2, fk('hand' + s2, 'th' + s2), bend(cu1 * .4));
    }
    const m = this.m || (this.m = new THREE.Matrix4()), one = V(1, 1, 1); for (const n in pos) { const M = this.bones[BN[n]].matrixWorld; M.compose(pos[n], rot[n], one); M.multiply(m.makeTranslation(-R[n].h.x, -R[n].h.y, -R[n].h.z)); } this.sk.update(); this.head.matrix.copy(this.bones[BN.head].matrixWorld); this.head.matrixWorldNeedsUpdate = true;
    // correa de tobillo
    const A = V(bx(B, .035) + B.nk, deck(.035) + .01, 0), C = back.clone().add(V(0, .03, 0)), pt = t => A.clone().lerp(C, t).add(V(-.22 * Math.sin(Math.PI * t) * 1, .05 * Math.sin(Math.PI * t) + .012 * Math.sin(t * 9 + T * 8), .16 * Math.sin(Math.PI * t) * Math.cos(T * 2)));
    for (let i = 0; i < 20; i++) { const p = pt(i / 19); for (let j = 0; j < 5; j++) { const w = j * 1.2566; this.lp.set([p.x + Math.cos(w) * .0045, p.y + Math.sin(w) * .0045, p.z + Math.sin(w + 1) * .003], (i * 5 + j) * 3); } } this.lg.attributes.position.needsUpdate = true;
  }
}
Rider.prototype.tt = { value: 0 };
return { Rider, OPT, DEF, TABLA, PIEL, aniso: n => aniso = n };
})();
