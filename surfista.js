'use strict';
/* Surfista con esqueleto, trajes, peinados y tablas a medida. Requiere THREE y GENTE. */
const Surfista = (() => {
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q4 = () => new THREE.Quaternion(), mix = (a, b, t) => a + (b - a) * t, clp = (x, a, b) => Math.min(b, Math.max(a, x));
const bin = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
const D = window.GENTE, BN = {}; D.bones.forEach((n, i) => BN[n] = i);
const texs = {}, TT = {}; let aniso = 8;
/* Cada textura vive en tex/<nombre>.js y se pide solo cuando un personaje la usa */
window.TEX = (n, d) => { const t = TT[n]; if (!t) return; const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = d; };
function tex(n) { if (texs[n]) return texs[n]; const t = new THREE.Texture(); t.encoding = THREE.sRGBEncoding; t.anisotropy = aniso; t.wrapS = t.wrapT = THREE.RepeatWrapping; TT[n] = t; const v = document.createElement('canvas'); v.width = v.height = 4; if (/^(skin|ropa)/.test(n)) { const x = v.getContext('2d'); x.fillStyle = n[0] === 's' ? (n.includes('african') ? '#6b4634' : '#b98d74') : '#77777c'; x.fillRect(0, 0, 4, 4); } t.image = v; t.needsUpdate = true; const e = document.createElement('script'); e.src = 'tex/' + n + '.js'; document.head.appendChild(e); return texs[n] = t; }
/* Datos descomprimidos una sola vez */
const mem = {}, me = (k, f) => mem[k] || (mem[k] = f()), NV = 19158, NB = 13380;
const VI = bin(D.vi, Uint16Array), IX = bin(D.idx, Uint16Array);
const dlt = (k, o) => me('d' + k, () => { const g = bin(o.i, Uint16Array), d = bin(o.d, Int8Array), i = new Uint16Array(g.length); let a = 0; for (let j = 0; j < g.length; j++) i[j] = a += g[j]; return { i, d, e: o.e }; });
function suma(P, o, w) { if (!w) return; const { i, d, e } = o, k = e * w; for (let j = 0; j < i.length; j++) { const v = i[j] * 3; P[v] += d[j * 3] * k; P[v + 1] += d[j * 3 + 1] * k; P[v + 2] += d[j * 3 + 2] * k; } }
function forma(sx, m, f, alto) {
  const b = D.body[sx], P = Float32Array.from(bin(b.p, Int16Array), x => x / 9000), k = b.k;
  for (const n in m) suma(P, dlt(sx + n, D.m[sx][n]), m[n] * k); for (const n in f) if (D.f[n] && f[n]) suma(P, dlt(n + (f[n] < 0 ? 0 : 1), D.f[n][f[n] < 0 ? 0 : 1]), Math.abs(f[n]) * k);
  const e = 1 + .07 * alto; let y0 = 9; for (let i = 0; i < NB; i++) y0 = Math.min(y0, P[i * 3 + 1]); for (let i = 0; i < NV; i++) { P[i * 3] *= e; P[i * 3 + 1] = (P[i * 3 + 1] - y0) * e; P[i * 3 + 2] *= e; } return P;
}
/* Volumen de gigante: aleja la piel del eje de cada hueso, con barriga muscular al centro; manos y pies crecen desde su articulación */
let wB = null; const MOLE = { uarm: .55, farm: .5, farm2: .3, thigh: .2, shin: .28, clav: .4, chest: .2, sp2: .12 };
function mole(P, m) {
  if (!wB) { wB = new Int32Array(NB).fill(-1); for (let i = NV - 1; i >= 0; i--) wB[VI[i]] = i; } const si = bin(D.si, Uint8Array), sw = bin(D.sw, Uint8Array), J = l => { let x = 0, y = 0, z = 0; for (const i of l) { x += P[i * 3]; y += P[i * 3 + 1]; z += P[i * 3 + 2]; } return [x / l.length, y / l.length, z / l.length]; };
  const B = D.bones.map(n => { const h = J(D.bn[n][0]), t = J(D.bn[n][1]), b = n.replace(/[LR]$/, ''), g = /^(hand|d\d[abc])/.test(b) ? 1 : b === 'foot' ? 2 : 0; return { h: g === 1 ? J(D.bn['hand' + n.slice(-1)][0]) : h, t, k: MOLE[b] || 0, g, d: [t[0] - h[0], t[1] - h[1], t[2] - h[2]] }; });
  for (let i = 0; i < NB; i++) { const v = wB[i]; if (v < 0) continue; let x = 0, y = 0, z = 0; const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    for (let j = 0; j < 4; j++) { const w = sw[v * 4 + j] / 255; if (!w) continue; const b = B[si[v * 4 + j]], r = [p[0] - b.h[0], p[1] - b.h[1], p[2] - b.h[2]]; if (b.g) { const k = w * m * (b.g === 1 ? .3 : .16); x += r[0] * k; y += (b.g === 2 ? 0 : r[1]) * k; z += r[2] * k; continue; } if (!b.k) continue;
      const l2 = b.d[0] ** 2 + b.d[1] ** 2 + b.d[2] ** 2, t = Math.min(1, Math.max(0, (r[0] * b.d[0] + r[1] * b.d[1] + r[2] * b.d[2]) / l2)), k = w * m * b.k * (.35 + .65 * Math.sin(Math.PI * t)); x += (r[0] - b.d[0] * t) * k; y += (r[1] - b.d[1] * t) * k; z += (r[2] - b.d[2] * t) * k; }
    P[i * 3] += x; P[i * 3 + 1] += y; P[i * 3 + 2] += z; }
}
function normales(P, ix, n, mp) { const N = new Float32Array(n * 3); for (let t = 0; t < ix.length; t += 3) { let a = ix[t], b = ix[t + 1], c = ix[t + 2]; if (mp) { a = mp[a]; b = mp[b]; c = mp[c]; } a *= 3; b *= 3; c *= 3; const x1 = P[b] - P[a], y1 = P[b + 1] - P[a + 1], z1 = P[b + 2] - P[a + 2], x2 = P[c] - P[a], y2 = P[c + 1] - P[a + 1], z2 = P[c + 2] - P[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const v of [a, b, c]) { N[v] += x; N[v + 1] += y; N[v + 2] += z; } }
  for (let i = 0; i < n * 3; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
const pick3 = (A, v) => { const o = new Float32Array(v.length * 3); for (let i = 0; i < v.length; i++) { const a = v[i] * 3; o[i * 3] = A[a]; o[i * 3 + 1] = A[a + 1]; o[i * 3 + 2] = A[a + 2]; } return o; };
const pick4 = (A, v) => { const o = new Uint8Array(v.length * 4); for (let i = 0; i < v.length; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = A[v[i] * 4 + j]; return o; };
const BA = THREE.BufferAttribute, mk = (p, n, uv, ix, si, sw) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new BA(p, 3)); g.setAttribute('normal', new BA(n, 3)); g.setAttribute('uv', new BA(uv, 2, uv instanceof Uint16Array)); g.setIndex(new BA(ix, 1)); if (si) { g.setAttribute('skinIndex', new BA(si, 4)); g.setAttribute('skinWeight', new BA(sw, 4, true)); } return g; };
/* Malla ajustada al cuerpo (pelo, ojos, ropa): sigue cualquier forma de cara o complexión */
function ajuste(k, o, P, piel) {
  const d = me('r' + k, () => ({ r: bin(o.r, Uint16Array), w: bin(o.w, Int16Array), o: bin(o.o, Int16Array), v: bin(o.v, Uint16Array), u: bin(o.u, Uint16Array), i: bin(o.i, Uint16Array), si: bin(o.si, Uint8Array), sw: bin(o.sw, Uint8Array) }));
  const s = o.s.map(([a, b, x], j) => Math.abs(P[a * 3 + j] - P[b * 3 + j]) / x * o.om), n = d.r.length / 3, X = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { let x = d.o[i * 3 + c] * s[c]; for (let j = 0; j < 3; j++) x += P[d.r[i * 3 + j] * 3 + c] * d.w[i * 3 + j] / 8000; X[i * 3 + c] = x; }
  const N = normales(X, d.i, n, d.v); return mk(pick3(X, d.v), pick3(N, d.v), d.u, d.i, piel && pick4(d.si, d.v), piel && pick4(d.sw, d.v));
}
function bermuda(sx, P, N, hip) {
  const b = D.body[sx], v = bin(b.sv, Uint16Array), t = bin(b.si, Uint16Array), e = bin(b.se, Uint16Array), n = v.length, B0 = pick3(P, v), Nn = pick3(N, v), S = new Float32Array(n * 3), ct = new Float32Array(n);
  for (let i = 0; i < n; i++) { const l = clp((hip - B0[i * 3 + 1]) / .42, 0, 1); for (let c = 0; c < 3; c++) S[i * 3 + c] = B0[i * 3 + c] + Nn[i * 3 + c] * (.007 + .02 * l); } for (const x of e) ct[x]++;
  for (let it = 0; it < 14; it++) { const A = new Float32Array(n * 3); for (let j = 0; j < e.length; j += 2) for (let c = 0; c < 3; c++) { A[e[j] * 3 + c] += S[e[j + 1] * 3 + c]; A[e[j + 1] * 3 + c] += S[e[j] * 3 + c]; } for (let i = 0; i < n; i++) { let dd = 0; for (let c = 0; c < 3; c++) { const q = i * 3 + c; S[q] = S[q] * .5 + A[q] / Math.max(ct[i], 1) * .5; dd += (S[q] - B0[q]) * Nn[q]; } const ps = Math.max(0, .006 - dd); for (let c = 0; c < 3; c++) S[i * 3 + c] += Nn[i * 3 + c] * ps; } }
  const M = normales(S, t, n), uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { uv[i * 2] = S[i * 3] * 1.4 + (M[i * 3 + 2] > 0 ? .25 : .75); uv[i * 2 + 1] = (S[i * 3 + 1] - hip + .4) * 1.6; }
  const fst = me('fst', () => { const f = new Int32Array(NV).fill(-1); for (let i = 0; i < VI.length; i++) if (f[VI[i]] < 0) f[VI[i]] = i; return f; }), rv = Array.from(v, x => fst[x]); return mk(S, M, uv, t, pick4(me('si', () => bin(D.si, Uint8Array)), rv), pick4(me('sw', () => bin(D.sw, Uint8Array)), rv));
}
/* Opciones de personalización */
const OPT = {
  cuerpo: ['Hombre', 'Mujer'], postura: ['Regular', 'Goofy'], edad: ['Joven', 'Madura', 'Mayor'], fisico: ['Atlético', 'Muy musculoso', 'Delgado', 'Corpulento'],
  piel: ['Clara', 'Media', 'Canela', 'Morena', 'Oscura', 'Muy oscura'], ojo: ['Marrones', 'Azules', 'Verdes', 'Grises'],
  pelo: ['Corto', 'Despeinado', 'Con volumen', 'Al costado', 'Melena corta', 'Largo', 'Cola', 'Afro', 'Trenza', 'Rapado', 'Hacia atrás', 'Moño', 'Sin pelo'],
  barba: ['Sin barba', 'De días', 'Bigote', 'Candado', 'Completa'], gorro: ['Sin sombrero', 'Sombrero de ala'],
  traje: ['Traje largo', 'Traje corto', 'Licra y bermuda', 'Licra larga y bermuda', 'Bermuda', 'Gala con corbatín', 'Traje cruzado', 'Kimono', 'Túnica', 'Flecos', 'Elegante', 'De taller', 'De calle'],
  corte: ['Liso', 'Mangas', 'Laterales', 'Pecho'], tela: ['Lisa', 'Rayas', 'Hojas', 'Cuadros'],
  tabla: ['Shortboard', 'Fish', 'Longboard', 'Gun'], bestia: MITOS.CABEZAS, mpiel: MITOS.PIELES, talla: ['Normal', 'Grande', 'Coloso'], arma: MITOS.ARMAS,
  tnv: ['Todo terreno', 'Parque', 'Nieve polvo', 'Carving'],
  tsk: ['Clásica', 'Curvera', 'Crucera', 'Bala'],
  arte: ['Liso', 'Franjas', 'Rayos', 'Retro', 'Olas', 'Mármol', 'Cuadros', 'Puntas']
};
const HK = ['short02', 'short04', 'short01', 'short03', 'bob01', 'long01', 'ponytail01', 'afro01', 'braid01', null, 'culturalibre_hair_02', 'rehmanpolanski_hair_bun_brown', null];
const RK = ['bowtie', 'cruzado', 'kimono', 'tunica', 'flapper', 'elegante', 'obrero', 'casual'], EK = ['brown', 'blue', 'green', 'grey'];
const PIEL = [['caucasian', 1.06, 1.03, 1], ['asian', 1, 1, 1], ['caucasian', .8, .69, .6], ['african', 1.45, 1.4, 1.35], ['african', 1, 1, 1], ['african', .66, .63, .62]];
/* Rostro: cada valor va de -1 a 1 */
const CARA = { cuadrada: 'Cara cuadrada', redonda: 'Cara redonda', rectangular: 'Cara alargada', triangular: 'Cara triangular', frente: 'Frente', pomulos: 'Pómulos', mejillas: 'Mejillas', hundidas: 'Mejillas hundidas', mandibula: 'Mandíbula', menton: 'Ancho del mentón', mentonAlto: 'Alto del mentón', mentonSal: 'Mentón saliente', hoyuelo: 'Hoyuelo', cejas: 'Altura de cejas', cejasAng: 'Ángulo de cejas', cejasSal: 'Arco de cejas', ojos: 'Tamaño de ojos', ojosAlto: 'Apertura de ojos', ojosSep: 'Separación de ojos', ojosAng: 'Inclinación de ojos', ojeras: 'Ojeras', parpado: 'Párpado caído', nariz: 'Alto de nariz', narizAncho: 'Ancho de nariz', narizLargo: 'Largo de nariz', narizHueso: 'Hueso de nariz', narizPunta: 'Punta de nariz', narizCurva: 'Curva de nariz', boca: 'Ancho de boca', labioSup: 'Labio superior', labioInf: 'Labio inferior', sonrisa: 'Sonrisa', surcos: 'Líneas de expresión', orejas: 'Orejas', orejasPunta: 'Orejas en punta', orejasSal: 'Orejas salientes', cuello: 'Cuello', espalda: 'Espalda', pecho: 'Pecho', barriga: 'Barriga' };
const ELENCO = MITOS.ELENCO;
const DEF = { cuerpo: 0, postura: 0, piel: 2, pelo: 1, cPelo: '#3a2415', traje: 2, corte: 1, c1: '#f2efe6', c2: '#e2452b', tela: 2, c3: '#12404f', c4: '#f0b94a', tabla: 0, tsk: 0, arte: 1, t1: '#fbf8ef', t2: '#e2452b', t3: '#0f5f73', quilla: '#16313a', edad: 0, fisico: 0, ojo: 0, barba: 0, gorro: 0, alto: 0, per: -1, f: {}, bestia: 0, mpiel: 0, mA: '#4a5a86', mB: '#c3d2ea', mE: '#5cffe0', talla: 0, arma: 0, tnv: 0, casco: '#e8e4da' };
// comportamiento por tabla: velocidad, giro, salto, estabilidad
const TABLAN = [{ v: 1.03, g: 1, a: 1, e: 1.1 }, { v: 1, g: 1.12, a: 1.1, e: 1 }, { v: .98, g: .9, a: 1.04, e: 1.25 }, { v: 1.08, g: .94, a: .92, e: .95 }];
const TABLA = [{ v: 1, g: 1.08, a: 1.08, e: .9 }, { v: 1.05, g: 1, a: .98, e: 1 }, { v: .97, g: .74, a: .72, e: 1.35 }, { v: 1.1, g: .86, a: .94, e: 1.12 }];

/* ---------- Tablas ---------- */
const SH = [
  { L: 1.86, T: .062, w: [[0, .075], [.03, .115], [.1, .158], [.25, .215], [.5, .243], [.72, .2], [.88, .115], [.96, .05], [1, 0]], nk: 0, r: .13, f: [[.155, .15, .115], [.155, -.15, .115], [.045, 0, .112]] },
  { L: 1.72, T: .066, w: [[0, .13], [.03, .15], [.1, .185], [.25, .235], [.5, .265], [.72, .23], [.88, .145], [.96, .07], [1, 0]], nk: .15, r: .09, f: [[.14, .165, .135], [.14, -.165, .135]] },
  { L: 2.75, T: .075, w: [[0, .1], [.03, .145], [.1, .195], [.25, .25], [.5, .285], [.72, .265], [.88, .195], [.96, .115], [.99, .055], [1, 0]], nk: 0, r: .1, f: [[.09, 0, .23], [.17, .17, .08], [.17, -.17, .08]] },
  { L: 2.3, T: .068, w: [[0, 0], [.02, .035], [.1, .11], [.28, .19], [.5, .235], [.72, .185], [.88, .095], [.96, .04], [1, 0]], nk: 0, r: .17, f: [[.17, .115, .12], [.17, -.115, .12], [.07, 0, .125]] }
];
const hw = (b, s) => { const w = b.w; let i = 0; while (i < w.length - 2 && s > w[i + 1][0]) i++; const a = w[i], c = w[i + 1], t = (s - a[0]) / (c[0] - a[0]), p = w[Math.max(0, i - 1)], n = w[Math.min(w.length - 1, i + 2)]; const h = c[0] - a[0], m1 = i ? (c[1] - p[1]) / (c[0] - p[0]) * h : (c[1] - a[1]) * 1.4, m2 = i < w.length - 2 ? (n[1] - a[1]) / (n[0] - a[0]) * h : (c[1] - a[1]) * 1.7, t2 = t * t, t3 = t2 * t; return Math.max(0, (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2); };
/* Tablas de nieve: las dos puntas levantadas, cantos rectos y fijaciones */
const TN = [
  { L: 1.52, T: .015, cen: .5, nk: 0, r: 0, nv: 1, k: .085, w: [[0, 0], [.012, .055], [.05, .112], [.12, .149], [.3, .134], [.5, .127], [.7, .134], [.88, .149], [.95, .112], [.988, .055], [1, 0]], f: [] },
  { L: 1.58, T: .015, cen: .48, nk: 0, r: 0, nv: 1, k: .09, w: [[0, 0], [.012, .055], [.05, .11], [.11, .146], [.3, .132], [.5, .126], [.7, .136], [.86, .153], [.94, .118], [.986, .056], [1, 0]], f: [] },
  { L: 1.6, T: .016, cen: .42, nk: 0, r: 0, nv: 1, k: .11, w: [[0, 0], [.014, .07], [.05, .12], [.12, .15], [.3, .14], [.5, .137], [.7, .152], [.84, .172], [.93, .135], [.985, .062], [1, 0]], f: [] },
  { L: 1.7, T: .015, cen: .47, nk: 0, r: 0, nv: 1, k: .065, w: [[0, .06], [.02, .1], [.06, .118], [.12, .132], [.3, .116], [.5, .108], [.7, .118], [.88, .134], [.95, .102], [.988, .05], [1, 0]], f: [] }
];
/* Tablas largas de downhill: casi planas, con ejes y ruedas */
const SK = [[1.02, .118, 1, 1.02], [1, .124, .985, 1.09], [1.06, .13, .97, 1.13], [1.1, .112, 1.025, .96]].map(([L, w, v, g]) => ({ v, g, L, T: .021, cen: .5, nk: 0, r: 0, nv: 2, k: .016, w: [[0, 0], [.012, w * .42], [.05, w * .74], [.12, w * .9], [.22, w * .86], [.34, w], [.5, w * 1.02], [.66, w], [.78, w * .86], [.88, w * .9], [.95, w * .74], [.988, w * .42], [1, 0]], f: [] }));
function ruedas(B, col) { const P = [], q = B === CALLE, r = q ? .027 : .037, y = q ? -.07 : -.085, z0 = q ? .083 : .118, ci = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n).rotateX(Math.PI / 2); for (const s of [-1, 1]) { const x = s * B.L * (q ? .27 : .385); P.push([cajaN(q ? .09 : .2, .012, q ? .058 : .075), mat4(x, -.017, 0), col], [cajaN(.045, .045, .05), mat4(x, y * .55, 0, 0, 0, s * .5), '#9aa3aa'], [ci(.011, .011, z0 * 2.5, 8), mat4(x + s * .012, y + .003, 0), '#c5ccd2']); for (const z of [-1, 1]) P.push([ci(r, r, q ? .034 : .052, 22), mat4(x + s * .012, y, z * z0), q ? '#f6efdc' : '#ff7a4d'], [ci(r * .5, r * .5, q ? .039 : .058, 14), mat4(x + s * .012, y, z * z0), q ? '#d8436b' : '#f3ecdc']); } return junta(P); }
const CALLE = { v: 1, g: 1, L: .82, T: .014, cen: .5, nk: 0, r: 0, nv: 2, k: .052, w: [[0, 0], [.012, .05], [.05, .082], [.12, .1], [.3, .104], [.5, .104], [.7, .104], [.88, .1], [.95, .082], [.988, .05], [1, 0]], f: [] }; // tabla corta del skatepark
const CEN = .43; // la postura queda sobre este punto de la tabla
const bx = (b, s) => (s - (b.cen || CEN)) * b.L, rk = (b, s) => b.nv ? b.k * (Math.max(0, Math.abs(2 * s - 1) - .72) / .28) ** 1.8 : b.r * Math.max(0, (s - .42) / .58) ** 2.5 + .045 * Math.max(0, (.32 - s) / .32) ** 2, th = (b, s) => b.T * (1 - (b.nv ? .4 : .78) * Math.abs(2 * s - 1) ** 2.8);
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
function art(cv, c, nv) {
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
    if (nv) { g.strokeStyle = '#1b2226'; g.lineWidth = 10; g.strokeRect(0, 0, h, H); g.restore(); continue; } // canto de acero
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

/* ---------- Equipo de nieve ---------- */
const cajaN = (x, y, z) => new THREE.BoxGeometry(x, y, z).toNonIndexed();
function junta(ps) { const p = [], n = [], c = [], si = [], sw = []; for (const [g0, m, h, w] of ps) { const g = g0.index ? g0.toNonIndexed() : g0; if (m) g.applyMatrix4(m); const q = new THREE.Color(h).convertSRGBToLinear(), a = g.attributes.position, k = a.count; for (let i = 0; i < k; i++) { p.push(a.getX(i), a.getY(i), a.getZ(i)); n.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); c.push(q.r, q.g, q.b); if (w) { const e = w(a.getX(i), a.getY(i), a.getZ(i)); si.push(e[0], e[1], 0, 0); sw.push(1 - e[2], e[2], 0, 0); } } }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (si.length) { o.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(si, 4)); o.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); } return o; }
const mat4 = (x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V(x, y, z), Q4().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
/* Bota: medida sobre el pie y la canilla del cuerpo ya formado; la caña sigue a la canilla */
function bota(R, s, P, col, sue, baja) {
  const si = bin(D.si, Uint8Array), pb = BN['foot' + s], sb = BN['shin' + s], an = R['foot' + s].h, sh = R['shin' + s].h, ax = sh.clone().sub(an).normalize(), mn = V(9, 9, 9), mx = V(-9, -9, -9), rd = [];
  for (let i = 0; i < VI.length; i++) { const b = si[i * 4], v = V(P[VI[i] * 3], P[VI[i] * 3 + 1], P[VI[i] * 3 + 2]); if (b === pb) { mn.min(v); mx.max(v); } if (b === sb) { const d = v.clone().sub(an), h = d.dot(ax); if (h > .03 && h < .22) rd.push(d.addScaledVector(ax, -h).length()); } }
  rd.sort((a, b) => a - b); const ra = (rd[Math.floor(rd.length * .92)] || .055) + .02, lz = mx.z - mn.z + .035, lx = Math.min(mx.x - mn.x, .13) + .02, cx = (mn.x + mx.x) / 2, cz = (mn.z + mx.z) / 2, y0 = mn.y - .004, hh = Math.max(.1, an.y - mn.y + .03), pie = new THREE.SphereGeometry(1, 22, 14), a = pie.attributes.position;
  for (let i = 0; i < a.count; i++) { const e = (v, k) => Math.sign(v) * Math.abs(v) ** k, x = a.getX(i), y = a.getY(i), z = a.getZ(i), Zz = e(z, .72); a.setXYZ(i, e(x, .7) * lx / 2 * (1 - .12 * Math.max(0, -Zz)), Math.max(-1, e(y, .6)) * hh * .5 * (y > 0 ? 1 - .34 * Math.max(0, Zz) : 1), Zz * lz / 2); } pie.computeVertexNormals();
  const ca = new THREE.CylinderGeometry(ra * 1.06, ra, .2, 20, 4, true), t = ca.attributes.position, q = Q4().setFromUnitVectors(V(0, 1, 0), ax); for (let i = 0; i < t.count; i++) { const v = V(t.getX(i), t.getY(i) + .1 + .01, t.getZ(i) * 1.08).applyQuaternion(q).add(an); t.setXYZ(i, v.x, v.y, v.z); } ca.computeVertexNormals();
  const bo = new THREE.TorusGeometry(ra * 1.03, .009, 8, 22), wf = () => [pb, sb, 0], wc = (x, y, z) => [pb, sb, clp((V(x, y, z).sub(an).dot(ax) - .02) / .12, 0, 1)]; bo.applyMatrix4(new THREE.Matrix4().compose(an.clone().addScaledVector(ax, .21), q.clone().multiply(Q4().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)), V(1, 1.08, 1)));
  const co = (z, y, w) => [cajaN(lx * 1.06, w, .034), mat4(cx, y, z, 0, -.28), '#20262a', wf];
  return junta([[pie, mat4(cx, y0 + hh * .5, cz), col, wf], [cajaN(lx * .96, baja ? .026 : .02, lz * .94), mat4(cx, y0 - .004, cz), baja ? '#efeade' : '#17191b', wf], ...(baja ? [0, 1, 2].map(i => [cajaN(lx * .5, .008, .012), mat4(cx, y0 + hh * (.8 + i * .11), cz + lz * (.2 - i * .085), 0, .42), '#f4f1e8', wf]) : [[ca, null, col, wc], [bo, null, sue, wc], co(cz + lz * .2, y0 + hh * .74, .03), co(cz - lz * .02, y0 + hh * .98, .034)])]);
}
/* Fijación: base, respaldo y disco */
function fijacion(col) { const r = new THREE.CylinderGeometry(.062, .074, .17, 16, 1, true, Math.PI * .62, Math.PI * .76); return junta([[cajaN(.1, .014, .25), mat4(0, .016, .012), '#1c2124'], [new THREE.CylinderGeometry(.05, .05, .01, 18), mat4(0, .027, 0), '#5c666c'], [r, mat4(0, .11, -.045, 0, -.18), col], [cajaN(.112, .034, .02), mat4(0, .036, -.108), '#1c2124'], [cajaN(.012, .04, .1), mat4(.054, .036, -.06), '#1c2124'], [cajaN(.012, .04, .1), mat4(-.054, .036, -.06), '#1c2124']]); }

/* ---------- Construcción ---------- */
const CAB = `uniform vec3 sL,c1,c2,cP,cT;uniform float sC,chY,gr,hY;uniform vec4 pB;varying vec3 vZ;varying vec4 vR,vP;float vSuit=0.;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float hn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`;
const SUIT = `#ifdef USE_UV
  { vec3 z=vZ; float fa=max(fwidth(z.x),.002),fl=max(fwidth(z.y),.002),fn=max(fwidth(z.z),.004);
    float s=smoothstep(sL.x+fa,sL.x-fa,z.x)*smoothstep(sL.y+fl,sL.y-fl,z.y)*smoothstep(sL.z+fn,sL.z-fn,z.z); float gu=gr>1.5?smoothstep(.9-fa,.9+fa,z.x):0.; s=max(s,gu); vSuit=s;
    vec3 c=c1; float k=0.; if(sC>.5&&sC<1.5)k=smoothstep(.055-fa,.055+fa,z.x); if(sC>1.5&&sC<2.5)k=smoothstep(.02,.0,vR.w); if(sC>2.5)k=smoothstep(.004,-.004,abs(vR.y-chY)-.055)*step(z.x,.02);
    c=mix(c,c2,k); float ed=max(smoothstep(.012,.004,abs(z.x-sL.x+.012)),max(smoothstep(.012,.004,abs(z.y-sL.y+.012)),smoothstep(.07,.03,abs(z.z-sL.z+.07)))); float sm=smoothstep(.0035,.0012,abs(vR.w-.0))*step(1.5,sC); c*=1.-.45*ed-.35*sm;
    float bb=max(max(vP.x*pB.x,vP.y*pB.y),vP.z*pB.z),pl=max(bb,vP.w*pB.w); vec2 hc=vec2(atan(vR.x,vR.z-.04)*95.,vR.y*150.);
    float hb=hn(vec2(hc.x*3.2,hc.y*.55))*.6+hn(hc*vec2(6.,1.3))*.4; pl=smoothstep(.3,1.05,pl*(.45+1.05*hb)); diffuseColor.rgb=mix(diffuseColor.rgb,cP*(.55+.9*hb),pl*.96*clamp(max(pB.x,max(pB.y,max(pB.z,pB.w))),0.,1.));
    if(gr>1.5){float pa=smoothstep(hY+.004,hY-.004,vR.y)*step(z.x,.02);c=mix(c,cT,pa);float pl2=hn(vec2(vR.x*13.+vR.z*9.,vR.y*34.+vR.x*7.))*.6+hn(vR.xy*vec2(40.,70.))*.4;c*=.74+.46*pl2;c*=1.-.5*smoothstep(.01,.003,abs(vR.y-hY))*step(z.x,.02);if(gr>4.)c*=1.-.55*smoothstep(.0035,.0015,abs(vR.x))*step(0.,vR.z)*step(hY,vR.y)*(1.-step(.0,z.x));}
    c=mix(c,vec3(.02,.022,.026)*(.8+.6*hn(vR.xy*240.)),gu);
    diffuseColor.rgb=mix(diffuseColor.rgb,c,s); }
#endif`;
class Rider {
  constructor(cfg, nv = 0) { this.nv = nv; this.g = new THREE.Group(); this.board = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.board, this.body);
    this.bones = D.bones.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; }); this.sk = new THREE.Skeleton(this.bones, this.bones.map(() => new THREE.Matrix4()));
    this.U = { sL: { value: V() }, sC: { value: 0 }, gr: { value: 1 }, hY: { value: 1 }, cT: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, chY: { value: 1.3 }, pB: { value: new THREE.Vector4() }, cP: { value: new THREE.Color() }, mT: { value: 0 }, tt: this.tt, mA: { value: new THREE.Color() }, mB: { value: new THREE.Color() }, mE: { value: new THREE.Color() }, nk: { value: new THREE.Vector2() } };
    this.p = { c: .4, l: 0, a: 0, g: 0, tu: 0, es: 0, tw: 0, st: 0, w: 0, f: 0, nr: 0, cv: 0, lv: 0, hs: 0, ce: 0, pa: 0, ac: 0, fr: 0 }; this.cvB = document.createElement('canvas'); this.cvC = document.createElement('canvas'); this.t = 0; this.set(cfg); }
  skin(g, m) { const s = new THREE.SkinnedMesh(g, m); s.bindMode = 'detached'; s.bind(this.sk, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; this.body.add(s); return s; }
  set(cfg) {
    const c = this.cfg = Object.assign({}, DEF, cfg), sx = c.cuerpo ? 'F' : 'M'; for (const k in OPT) if (!(c[k] >= 0 && c[k] < OPT[k].length)) c[k] = DEF[k];
    for (const G of [this.body, this.board]) while (G.children.length) { const o = G.children[0]; G.remove(o); o.geometry && o.geometry.dispose(); }
    const lin = x => new THREE.Color(x).convertSRGBToLinear(), [race, r, gg, bb] = c.piel === 3 && c.edad ? ['caucasian', .62, .48, .39] : PIEL[c.piel], U = this.U;
    const mc = { viejo: [0, .4, .8][c.edad] }; if (c.fisico) mc[['', 'musculo', 'flaco', 'gordo'][c.fisico]] = [0, .9, .8, .55][c.fisico] * (c.bestia && c.fisico !== 2 ? c.masa || 1 : 1); if (c.bestia && c.talla) mc.gordo = (mc.gordo || 0) + [0, .12, .28][c.talla]; if (race !== 'caucasian') mc[race === 'asian' ? 'asiatico' : 'africano'] = .7; else mc.caucasico = .6;
    const tam = [1, 1.1, 1.2][c.talla], mt = c.bestia > 0, P = forma(sx, mc, mt ? { espalda: .7, cuello: .7, ...c.f } : c.f, c.alto + (tam - 1) / .07); if (c.mole) mole(P, c.mole); const N = normales(P, IX, NV, VI);
    // articulaciones en reposo, medidas sobre el cuerpo ya formado
    const J = l => { const v = V(); for (const i of l) v.add(V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); return v.divideScalar(l.length); }; this.R = {}; for (const k in D.bn) this.R[k] = { h: J(D.bn[k][0]), t: J(D.bn[k][1]) };
    const nv = this.nv, rp = c.traje > 4 && nv !== 3 ? RK[c.traje - 5] : null, tj = nv === 3 ? c.bestia ? 9 : 0 : rp ? 4 : nv === 1 ? c.traje < 2 || !c.bestia ? 0 : 9 : nv === 2 && !c.bestia ? 2 : c.cuerpo && c.traje === 4 ? 2 : c.traje;
    U.sL.value.set(...[[.965, .93, .35], [.27, .2, .3], [.27, .1, .0], [.965, .1, .0], [-1, -1, -1]][tj] || [.02, .93, -(this.R.neck.h.y - this.R.pelvis.h.y - .07) / .1]); U.sC.value = c.corte; U.gr.value = nv && !rp && !c.bestia ? [0, 4.6, 2.6, 1.7][nv] : 1; U.hY.value = this.R.pelvis.h.y + .01; U.cT.value.copy(lin(c.c3)); if (U.gr.value > 2) U.sC.value = nv === 2 && c.corte === 1 ? 1 : 0; U.c1.value.copy(lin(c.c1)); U.c2.value.copy(lin(c.c2)); U.chY.value = this.R.chest.h.y + .02; U.mT.value = c.mpiel; for (const k of ['mA', 'mB', 'mE']) U[k].value.copy(lin(c[k])); U.nk.value.set(this.R.neck.h.y + .012, this.R.neck.h.z);
    const ba = c.cuerpo ? 0 : c.barba; U.pB.value.set([0, .5, 0, 0, 1.15][ba], [0, .5, 1.2, 1.1, 1.1][ba], [0, .5, 0, 1.15, 1.15][ba], c.pelo === 12 ? 0 : c.pelo === 9 ? .62 : .8); U.cP.value.copy(lin(c.cPelo)).multiplyScalar(.75);
    const ed = c.edad === 1 && !c.cuerpo && race !== 'asian' ? 'middleage' : c.edad ? 'old' : 'young', sk = tex(`skin_${ed}_${race}_${sx}`);
    const m = new THREE.MeshPhysicalMaterial({ map: sk, bumpMap: sk, bumpScale: .0016, color: new THREE.Color(r, gg, bb), roughness: .56, clearcoat: .12, clearcoatRoughness: .42, skinning: true });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec3 zona;attribute vec4 pel;uniform vec3 sL;uniform float gr;uniform vec2 nk;uniform vec4 pB;varying vec3 vZ;varying vec4 vR,vP;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vZ=zona*2.5-1.; vZ.z=(position.y-nk.x+(position.z-nk.y)*.4)/.1; vP=pel; vR=vec4(position,min(abs(position.z-(position.y>.95?-.012:-.02))-.022,1.)); transformed+=normal*.0045*mix(gr,1.,smoothstep(.5,.9,vZ.x))*step(vZ.x,sL.x)*step(vZ.y,sL.y)*step(vZ.z,sL.z); transformed+=normal*.0055*max(0.,max(max(pel.x*pB.x,pel.y*pB.y),pel.z*pB.z)-.55);`);
      MITOS.piel(s, {}, 1);
      s.fragmentShader = CAB + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + SUIT)
        .replace('vec3 outgoingLight =', 'reflectedLight.indirectDiffuse*=mix(vec3(1.22,1.02,.97),vec3(1.),max(vSuit,step(.5,mT)));\nvec3 outgoingLight ='); };
    m.customProgramCacheKey = () => 'cuerpo5';
    let ix = IX; if (rp) { const x = new Uint8Array(NV); for (const i of bin(D.ropa[rp].x, Uint16Array)) x[i] = 1; const a = []; for (let i = 0; i < IX.length; i += 3) if (!(x[VI[IX[i]]] && x[VI[IX[i + 1]]] && x[VI[IX[i + 2]]])) a.push(IX[i], IX[i + 1], IX[i + 2]); ix = new Uint16Array(a); }
    if (mt) { const si = bin(D.si, Uint8Array), hb = BN.head, a = []; for (let i = 0; i < ix.length; i += 3) if (!(si[ix[i] * 4] === hb && si[ix[i + 1] * 4] === hb && si[ix[i + 2] * 4] === hb)) a.push(ix[i], ix[i + 1], ix[i + 2]); ix = new Uint16Array(a); }
    const bg = mk(pick3(P, VI), pick3(N, VI), me('uv', () => bin(D.uv, Uint16Array)), ix, me('si', () => bin(D.si, Uint8Array)), me('sw', () => bin(D.sw, Uint8Array)));
    bg.setAttribute('zona', new BA(me('z' + sx, () => bin(D.body[sx].z, Uint8Array)), 3, true)); bg.setAttribute('pel', new BA(me('pel', () => bin(D.pel, Uint8Array)), 4, true)); this.skin(bg, m);
    if (rp) { const w = D.ropa[rp], t = tex('ropa_' + rp); this.skin(ajuste(rp, w, P, 1), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .003, color: lin(c.c1), roughness: .72, side: THREE.DoubleSide, alphaTest: w.a ? .5 : 0, skinning: true })); }
    else if (tj >= 2 && tj < 5) { cloth(this.cvC, c.tela, c.c3, c.c4); const t = new THREE.CanvasTexture(this.cvC); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; this.skin(bermuda(sx, P, N, this.R.thighL.h.y), new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: THREE.DoubleSide, skinning: true })); }
    this.head = new THREE.Group(); this.head.matrixAutoUpdate = false; this.body.add(this.head);
    if (mt) MITOS.crear(this.R, c, BN, U, (g, m) => this.skin(g, m), tam * (1 + .07 * c.alto), P); else {
    const add = (k, d, mt, sh) => { const o = new THREE.Mesh(ajuste(k, d, P), mt); o.frustumCulled = false; o.castShadow = !!sh; o.receiveShadow = true; this.head.add(o); return o; };
    add('ojos', D.ojos, new THREE.MeshPhysicalMaterial({ map: tex('eyes_' + EK[c.ojo]), roughness: .12, clearcoat: 1, clearcoatRoughness: .03, transparent: true }));
    const pf = (k, d, t, col) => add(k, d, new THREE.MeshStandardMaterial({ map: tex(t), color: col, roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: 2 }));
    pf('ceja' + sx, D['ceja' + sx], 'brow' + sx, lin(c.cPelo).multiplyScalar(.6)); pf('pest', D.pest, 'lash', new THREE.Color(.05, .035, .03));
    let ala = 9; if (c.gorro) { const g = add('fed', D.fedora, new THREE.MeshStandardMaterial({ map: tex('ropa_fedora'), color: lin(c.c1), roughness: .8, side: 2 }), 1).geometry; g.computeBoundingBox(); ala = g.boundingBox.min.y + .035; }
    if (nv > 1) ala = this.casco(c, P, add, lin);
    const hk = HK[c.pelo]; if (hk) { const col = lin(c.cPelo).multiplyScalar(1.35), ht = tex('hair_' + hk), o = add('h' + hk, D.hair[hk], new THREE.MeshStandardMaterial({ map: ht, bumpMap: ht, bumpScale: .0008, color: col, roughness: .62, alphaTest: .5, side: THREE.DoubleSide }), 1), o2 = new THREE.Mesh(o.geometry, o.material.clone()); Object.assign(o2.material, { alphaTest: .03, transparent: true, depthWrite: false }); o2.frustumCulled = false; o2.renderOrder = 2; this.head.add(o2);
      const hy = this.R.head.h.y; for (const mt of [o.material, o2.material]) { mt.customProgramCacheKey = () => 'pelo' + hy.toFixed(3) + ala.toFixed(3); mt.onBeforeCompile = s => { s.uniforms.tt = this.tt; s.vertexShader = 'uniform float tt;varying float vHy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHy=position.y;float q=smoothstep(' + (hy + .06).toFixed(3) + ',' + (hy - .16).toFixed(3) + ',position.y);transformed.xz+=q*vec2(sin(tt*7.+position.y*19.),cos(tt*6.+position.y*15.))*.014;'); s.fragmentShader = 'varying float vHy;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vHy>' + ala.toFixed(3) + ')discard;\n#include <map_fragment>'); }; } }
    }
    // tabla
    const B = this.S = nv === 2 ? this.calle ? CALLE : SK[c.tsk || 0] : nv ? TN[c.tnv] : SH[c.tabla]; art(this.cvB, c, nv); const bt = new THREE.CanvasTexture(this.cvB); bt.encoding = THREE.sRGBEncoding; bt.anisotropy = aniso; const bm = new THREE.Mesh(boardGeo(B), new THREE.MeshPhysicalMaterial({ map: bt, roughness: .34, clearcoat: .9, clearcoatRoughness: .08 })); this.board.add(bm);
    const pm = new THREE.MeshStandardMaterial({ color: new THREE.Color(c.quilla).convertSRGBToLinear(), roughness: .85 }); if (!nv && c.tabla !== 2) this.board.add(new THREE.Mesh(padGeo(B), pm));
    const fm = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c.quilla).convertSRGBToLinear(), roughness: .25, clearcoat: 1, side: THREE.DoubleSide });
    B.f.forEach(([s, z, h]) => { const f = new THREE.Mesh(finGeo(h), fm); f.position.set(bx(B, s), rk(B, s) - th(B, s) * .4, z); f.rotation.set(-Math.sign(z) * .1, -Math.sign(z) * -.05, 0); this.board.add(f); });
    this.lg = new THREE.BufferGeometry(); this.lp = new Float32Array(20 * 5 * 3); this.lg.setAttribute('position', new THREE.BufferAttribute(this.lp, 3)); const li = []; for (let i = 0; i < 19; i++) for (let j = 0; j < 5; j++) { const a = i * 5 + j, d = i * 5 + (j + 1) % 5; li.push(a, d, a + 5, d, d + 5, a + 5); } this.lg.setIndex(li); this.lg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(300).fill(.577), 3));
    const lm = new THREE.Mesh(this.lg, new THREE.MeshStandardMaterial({ color: new THREE.Color(c.t3).convertSRGBToLinear(), roughness: .4, side: 2 })); lm.frustumCulled = false; this.body.add(lm); this.lm = lm;
    this.buf = null; if (nv === 2) this.board.add(new THREE.Mesh(ruedas(B, c.quilla), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .15 }))); if (nv) {
      const vc = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: 2, ...o }), h = '#' + new THREE.Color(c.quilla).getHexString(), cz = c.postura ? -1 : 1;
      for (const s of ['L', 'R']) { this.skin(bota(this.R, s, P, c.t3, c.t2, nv === 2), vc({ skinning: true })); const sg = (s === 'L' ? 1 : -1) * cz, f = new THREE.Mesh(fijacion(h), vc({ metalness: .1 })), x = sg * .26; f.position.set(x, deckY(B, B.cen + x / B.L, 0), 0); f.visible = nv === 1; f.rotation.y = (cz > 0 ? 0 : Math.PI) + sg * cz * (sg > 0 ? .33 : .16); this.board.add(f); }
      if (nv === 1) {
      // bufanda: aro al cuello y una punta que flamea
      const si = bin(D.si, Uint8Array), nh = this.R.neck.h, rd = []; for (let i = 0; i < VI.length; i += 3) if (si[i * 4] === BN.neck) { const x = P[VI[i] * 3] - nh.x, z = P[VI[i] * 3 + 2] - nh.z; if (Math.abs(P[VI[i] * 3 + 1] - nh.y - .02) < .05) rd.push(Math.hypot(x, z)); } rd.sort((a, b) => a - b); const rn = Math.min(.17, (rd[Math.floor(rd.length * .9)] || .07) + (c.bestia ? .022 : -.006));
      const mb = new THREE.MeshStandardMaterial({ color: lin(c.t2), roughness: .9, side: 2 }), an = new THREE.Mesh(new THREE.TorusGeometry(rn, .034, 10, 26), mb); an.rotation.x = Math.PI / 2 - .3; an.position.set(nh.x, nh.y + .012, nh.z + .012); an.scale.set(1, 1.1, 1); an.castShadow = true; const g = new THREE.Group(); g.matrixAutoUpdate = false; g.add(an); this.body.add(g);
      const bg2 = new THREE.BufferGeometry(), N = 15, p = new Float32Array(N * 6), cc = new Float32Array(N * 6), ix2 = [], a = lin(c.t2), b = lin(c.t1); for (let i = 0; i < N; i++) { const q = i % 5 > 2 ? b : a; cc.set([q.r, q.g, q.b, q.r, q.g, q.b], i * 6); if (i) ix2.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } bg2.setAttribute('position', new THREE.BufferAttribute(p, 3)); bg2.setAttribute('color', new THREE.BufferAttribute(cc, 3)); bg2.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); bg2.setIndex(ix2);
      const co = new THREE.Mesh(bg2, vc({ roughness: .9 })); co.frustumCulled = false; co.castShadow = true; this.body.add(co); this.buf = { g, co, p, N, rn }; }
    }
    this.board.visible = nv !== 3; this.ala = this.moch = null; if (nv === 3) this.traje(c, lin);
    this.board.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    this.len = {}; for (const s of ['L', 'R']) { const R = this.R, d = (a, b) => R[a + s].h.distanceTo(R[b + s].h); this.len[s] = { t: d('thigh', 'shin'), s: d('shin', 'foot'), u: d('uarm', 'farm'), f: d('farm', 'hand') }; }
    // marco de cada mano y ejes de flexión de cada dedo, medidos en reposo
    this.H = {}; for (const s of ['L', 'R']) { const R = this.R, dr = n => R[n + s].t.clone().sub(R[n + s].h).normalize(), hd = dr('hand'), ra = R['d2a' + s].h.clone().sub(R['d5a' + s].h).normalize(), pn = V().crossVectors(hd, ra).normalize(); if (pn.dot(dr('d3c').sub(dr('d3a'))) < 0) pn.negate();
      const o = this.H[s] = { hd, pn, ra, fa: R['hand' + s].h.clone().sub(R['farm' + s].h).normalize(), ej: [], g: [.2, .3, .4, .5, .1, .3], h: null, v: V(), fd: null, pw: null };
      for (let i = 1; i < 6; i++) { const a = dr(`d${i}a`); o.ej.push(V().crossVectors(a, i > 1 ? pn : ra.clone().multiplyScalar(-.75).addScaledVector(pn, .45)).normalize()); } }
    this.mh = this.R.thighL.h.clone().add(this.R.thighR.h).multiplyScalar(.5);
  }
  /* Casco abierto de skate, a la medida de la cabeza. Devuelve la altura a la que se oculta el pelo */
  casco(c, P, add, lin) {
    const h = this.R.head.h, si = bin(D.si, Uint8Array), a = V(9, 9, 9), b = V(-9, -9, -9); for (let i = 0; i < VI.length; i++) if (si[i * 4] === BN.head) { const v = V(P[VI[i] * 3], P[VI[i] * 3 + 1], P[VI[i] * 3 + 2]); if (Math.abs(v.x - h.x) < .078) { a.min(v); b.max(v); } }
    const cy = b.y - (b.y - a.y) * .44, cz = (a.z + b.z) / 2 - .006, rx = .092, ry = b.y - cy + .006, rz = (b.z - a.z) / 2 + .012, pt = (u, v, k) => { const t = u * Math.PI * 2, bajo = .5 * Math.PI * (1 + .1 * Math.cos(t * 2) - .17 * Math.max(0, Math.sin(t)) + .2 * Math.max(0, -Math.sin(t))), f = v * bajo; const sf = Math.sin(f) ** .84, cf = Math.sign(Math.cos(f)) * Math.abs(Math.cos(f)) ** .8; return V(sf * Math.cos(t) * (rx + k), cy + cf * (ry + k), cz + sf * Math.sin(t) * (rz + k)); };
    const sup = k => { const n = 48, m = 20, p = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) p.push(...pt(i / n, j / m, k).toArray()); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    const pon = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; this.head.add(o); };
    pon(sup(.006), new THREE.MeshPhysicalMaterial({ color: lin(c.casco), roughness: .38, clearcoat: .8, clearcoatRoughness: .12, side: 2 })); const ne = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: .85, side: 2 });
    const bd = []; for (let i = 0; i < 64; i++) bd.push(pt(i / 64, 1, .004)); pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bd, true), 96, .0052, 7, true), ne);
    for (const x of [-1, 1]) for (const z of [-.28, .28]) { const A = pt(x > 0 ? z * .2 + (z < 0 ? 1 : 0) : .5 - z * .2, 1, 0), B = V(x * .05, a.y + .012, h.z + .035), M = A.clone().lerp(B, .5).add(V(x * .012, 0, 0)); pon(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 14, .0035, 5), ne); }
    return cy - .03;
  }
  deporte(nv, calle) { nv = +nv || 0; calle = calle ? 1 : 0; if ((this.nv || 0) !== nv || (this.calle || 0) !== calle) { this.nv = nv; this.calle = calle; this.set(this.cfg); } }
  /* Muñeca y dedos. Gesto: flexión de índice, medio, anular y meñique; pulgar; apertura */
  /* Traje de alas: membranas de dos caras entre brazo y costado y entre las piernas, y la mochila del paracaídas */
  traje(c, lin) {
    const N = 12, M = 7, g = new THREE.BufferGeometry(), nv = 3 * 2 * (N + 1) * (M + 1), cc = new Float32Array(nv * 3), ix = [], a = lin(c.c1), b = lin(c.c2), d = lin(c.bestia ? c.t1 : c.c3), q = new THREE.Color(); let k = 0;
    for (let p = 0; p < 3; p++) for (let l = 0; l < 2; l++) { const b0 = k; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++, k++) { const u = i / N, v = j / M; q.copy(p < 2 ? (u > .8 ? b : Math.abs(v - .45) < .1 ? d : a) : Math.abs(v - .5) < .16 ? b : a); if (l) q.multiplyScalar(.72); if (i % 3 === 0) q.multiplyScalar(.82); cc.set([q.r, q.g, q.b], k * 3); if (i && j) { const o = b0 + i * (M + 1) + j; ix.push(o, o - 1, o - M - 1, o - 1, o - M - 2, o - M - 1); } } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.setIndex(ix);
    const m = this.ala = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.NM = [N, M]; this.body.add(m);
    const e = c.bestia ? 1.35 : 1, h = this.R.chest.h, mo = this.moch = new THREE.Group(), bx = new THREE.SphereGeometry(1, 20, 14), ps = bx.attributes.position; for (let i = 0; i < ps.count; i++) { const f = x => Math.sign(x) * Math.abs(x) ** .45; ps.setXYZ(i, f(ps.getX(i)) * .145 * e, f(ps.getY(i)) * .215 * e, f(ps.getZ(i)) * .06 * e); } bx.computeVertexNormals(); const o = new THREE.Mesh(bx, new THREE.MeshStandardMaterial({ color: lin(c.t2), roughness: .7 })); o.position.set(h.x, h.y - .05, h.z - .15 * e); o.castShadow = true; mo.matrixAutoUpdate = false; mo.add(o); this.body.add(mo);
  }
  /* Vuelo. s: ab alas abiertas (0 cerradas, 1 extendidas), gi giro a la derecha (±1), pr boca abajo (0 de pie, 1 tendido), fl flameo, c rodillas al estar de pie */
  vuela(s, dt) {
    const k = 1 - Math.exp(-dt * (s.fast || 11)), P = this.pv || (this.pv = { ab: 0, gi: 0, pr: 0, c: .2, co: 0 }), T = this.t += dt, R = this.R, pos = {}, rot = {}, set = (n, p, q) => { pos[n] = p; rot[n] = q; }, fk = (a, n) => pos[a].clone().add(R[n].h.clone().sub(R[a].h).applyQuaternion(rot[a])); for (const n of ['ab', 'gi', 'pr', 'c', 'co']) P[n] += ((s[n] || 0) - P[n]) * k; this.tt.value += dt;
    const fr = (fw, up) => { const lf = V().crossVectors(up, fw).normalize(), f2 = V().crossVectors(lf, up).normalize(); return Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lf, up.clone().normalize(), f2)); }, pr = P.pr, ab = P.ab;
    const U0 = V(.16 + .25 * P.c, 1, 0).lerp(V(1, .03, 0), pr).normalize(), F0 = V(1, -.2, 0).lerp(V(.03, -1, 0), pr); F0.addScaledVector(U0, -F0.dot(U0)).normalize(); const Lx = V().crossVectors(U0, F0).normalize(), gira = (v, a) => v.clone().applyAxisAngle(U0, a), arq = .16 * pr * (.5 + .5 * ab);
    const qp = fr(gira(F0, -P.gi * .1).addScaledVector(U0, -arq * .5), U0.clone().addScaledVector(F0, arq * .5)), fc = gira(F0, P.gi * .16), uc = U0.clone().addScaledVector(F0, -arq), qc = fr(fc, uc), fh = V(1, -.06, 0).lerp(V(.8, -.6, 0), pr).addScaledVector(Lx, -P.gi * .25).normalize(), uh = V(.06, 1, 0).lerp(V(.6, .8, 0), pr).addScaledVector(Lx, P.gi * -.1), qh = fr(fh, uh);
    const len = this.len, lg = len.L.t + len.L.s, sole = R.footL.h.y, hip = V(0, lg * mix(.985, .62, P.c) + sole, 0).lerp(V(-.3, 0, 0), pr); set('pelvis', hip.clone().sub(this.mh.clone().sub(R.pelvis.h).applyQuaternion(qp)), qp);
    const sl = t => Q4().copy(qp).slerp(qc, t); set('sp1', fk('pelvis', 'sp1'), sl(.35)); set('sp2', fk('sp1', 'sp2'), sl(.7)); set('chest', fk('sp2', 'chest'), qc); set('neck', fk('chest', 'neck'), Q4().copy(qc).slerp(qh, .5)); set('head', fk('neck', 'head'), qh);
    const bas = (d, r) => { const x = d.clone().normalize(), y = r.clone().addScaledVector(x, -r.dot(x)).normalize(), z = V().crossVectors(x, y); return Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }, lim = (n, p, d, ref, ref0) => set(n, p, bas(d, ref).multiply(bas(R[n].t.clone().sub(R[n].h), ref0).invert()));
    const ik = (A, C, l1, l2, pole) => { const d = V().subVectors(C, A), L = clp(d.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .996); d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return { m: A.clone().addScaledVector(d, x).addScaledVector(p, h), e: A.clone().addScaledVector(d, L), p }; };
    const PZ = { ac: 0, fr: 0, ae: 0, pa: 0, es: 0, ce: 0, f: 0, hs: 0 }, ww = Math.sin(T * 31) * .006 * (s.fl || 0);
    for (const s2 of ['L', 'R']) { const sg = s2 === 'L' ? 1 : -1, n = len[s2], ou = Lx.clone().multiplyScalar(sg), gi = P.gi * -sg, hp = fk('pelvis', 'thigh' + s2); // gi > 0: lado interior del giro
      const sp = mix(.04, .3, ab), ta = V(hp.x + .06 - .1 * sg * P.c, sole, hp.z + ou.z * .05).lerp(hp.clone().addScaledVector(U0, -Math.cos(sp) * lg * .992).addScaledVector(ou, Math.sin(sp) * lg).addScaledVector(F0, -(.05 + .05 * gi) * lg + ww * 3), pr); if (P.co > .01) { const w = T * 11 + (sg > 0 ? 0 : Math.PI); ta.add(V(Math.cos(w) * .36, Math.max(0, Math.sin(w)) * .26, 0).multiplyScalar(P.co * (1 - pr))); } const q = ik(hp, ta, n.t, n.s, V(1, .1, 0).lerp(F0, pr)); lim('thigh' + s2, hp, V().subVectors(q.m, hp), q.p, V(0, 0, 1)); lim('shin' + s2, q.m, V().subVectors(q.e, q.m), q.p, V(0, 0, 1)); set('foot' + s2, q.e, fr(V(1, 0, 0).addScaledVector(ou, .12), V(0, 1, 0)).slerp(fr(U0.clone().multiplyScalar(-1).addScaledVector(F0, .3), F0), pr));
      const sh0 = fk('chest', 'clav' + s2), cu = V(0, 1, 0).applyQuaternion(qc), cf = V(0, 0, 1).applyQuaternion(qc), sh = pos.chest.clone().add(R['uarm' + s2].h.clone().sub(R.chest.h).applyQuaternion(qc)), al = n.u + n.f, d = ou.clone().multiplyScalar(.34).addScaledVector(cu, -.93).addScaledVector(cf, .08).lerp(ou.clone().multiplyScalar(mix(.24, .9, ab)).addScaledVector(cu, mix(-.96, -.36 - .16 * gi, ab)).addScaledVector(cf, -.05 - .1 * gi * ab), pr); if (P.co > .01) d.addScaledVector(cf, Math.cos(T * 11 + (sg > 0 ? Math.PI : 0)) * .5 * P.co); if (s.cu) d.copy(ou).multiplyScalar(.5).addScaledVector(cu, .86); d.normalize();
      const rs = R['uarm' + s2].t.clone().sub(R['uarm' + s2].h).normalize().applyQuaternion(qc), cq = Q4().copy(qc).premultiply(Q4().slerp(Q4().setFromUnitVectors(rs, d), .25)); set('clav' + s2, sh0, cq); const sj = fk('clav' + s2, 'uarm' + s2), e = ik(sj, sh.addScaledVector(d, al * (.97 - .1 * (1 - pr))).addScaledVector(cf, ww), n.u, n.f, cf.clone().multiplyScalar(-1).addScaledVector(cu, -.35)); lim('uarm' + s2, sj, V().subVectors(e.m, sj), e.p, V(0, -.25, -1)); lim('farm' + s2, e.m, V().subVectors(e.e, e.m), e.p, V(0, -.25, -1));
      this.mano(s2, { e, sg, front: 0, lead: 1, X: V(1, 0, 0), Z: V(0, 0, 1), u: cf.clone().negate(), W: V(0, 0, 1), P: PZ, bt: 0, tt: 0, arr: 0, st: 0, tu: 0, a: pr, g: 0, gz: 1, s, T, k: Math.min(1, k), set, fk, rot, bas }); }
    const one = V(1, 1, 1), m = this.m || (this.m = new THREE.Matrix4()); for (const n in pos) { const M = this.bones[BN[n]].matrixWorld; M.compose(pos[n], rot[n], one); M.multiply(m.makeTranslation(-R[n].h.x, -R[n].h.y, -R[n].h.z)); } this.sk.update(); this.head.matrix.copy(this.bones[BN.head].matrixWorld); this.head.matrixWorldNeedsUpdate = true; this.moch.matrix.copy(this.bones[BN.chest].matrixWorld); this.moch.matrixWorldNeedsUpdate = true; this.body.rotation.z = 0; this.body.position.set(0, 0, 0); this.lm.visible = false;
    // membranas infladas por el aire
    const [N, M] = this.ala.NM, A = this.ala.geometry.attributes.position, p = A.array; let c = 0; const pl = (L, t) => { const x = t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); return L[i].clone().lerp(L[i + 1], x - i); }, dz = F0.clone().negate(), cad = s2 => fk('pelvis', 'thigh' + s2);
    for (let q = 0; q < 3; q++) { let ld, tr; if (q < 2) { const s2 = 'LR'[q], o = Lx.clone().multiplyScalar(q ? -1 : 1), b0 = pos['uarm' + s2]; ld = [b0.clone().addScaledVector(o, .01), pos['farm' + s2], pos['hand' + s2].clone()]; const h = cad(s2).addScaledVector(o, .07), kn = pos['shin' + s2].clone().addScaledVector(o, .035); tr = [b0.clone().addScaledVector(U0, -.1).addScaledVector(o, -.015), pos.sp2.clone().addScaledVector(o, .1), h, h.clone().lerp(kn, .5), kn.lerp(pos['foot' + s2], .15)]; } else { ld = [cad('L').addScaledVector(Lx, -.02), pos.shinL, pos.footL]; tr = [cad('R').addScaledVector(Lx, .02), pos.shinR, pos.footR]; }
      for (let l = 0; l < 2; l++) for (let i = 0; i <= N; i++) { const t = i / N, a = pl(ld, t), b = pl(tr, t); for (let j = 0; j <= M; j++, c += 3) { const v = j / M, an = a.distanceTo(b), bo = Math.sin(Math.PI * v), e = bo * an * .13 * (.4 + .6 * ab) + bo * (i % 3 ? .012 : 0) + Math.sin(T * 38 + v * 9 + i * 1.3 + q) * .008 * (s.fl || 0) * t * bo; const h = e + (l ? -1 : 1) * .03 * (bo * .8 + .2) * (1 - .6 * t); p[c] = a.x + (b.x - a.x) * v + dz.x * h; p[c + 1] = a.y + (b.y - a.y) * v + dz.y * h; p[c + 2] = a.z + (b.z - a.z) * v + dz.z * h; } } }
    A.needsUpdate = true; this.ala.geometry.computeVertexNormals();
  }
  mano(s2, o) {
    const { e, sg, front, lead, X, Z, u, W, P, bt, tt, arr, st, tu, a, g, gz, s, T, k, set, fk, rot, bas } = o, H = this.H[s2], R = this.R, fw = V().subVectors(e.e, e.m).normalize(), dn = u.clone().negate();
    const G = { flojo: [.12, .28, .42, .5, .1, .25], abierta: [-.12, -.06, 0, .06, -.25, 1], agarre: [1, 1.1, 1.15, 1.2, .7, 0], shaka: [1.35, 1.5, 1.45, -.12, -.55, .5], pared: [-.05, .02, .1, .16, -.1, .7], punta: [-.02, .22, .4, .5, .15, .2], puno: [1.45, 1.5, 1.5, 1.5, 1.05, 0], plana: [-.2, -.2, -.2, -.2, -.3, .8] };
    // reposo: adelante apunta a la línea con la palma abajo; atrás cuelga suelta desde la muñeca
    let gs = front ? 'punta' : 'flojo', fd = fw.clone().addScaledVector(u, front ? .16 : .1), pw = dn.clone().addScaledVector(front ? Z : X, front ? -.2 : lead * .25);
    const mz = (w, f2, p2, g2) => { if (w < .02) return; fd = fd.normalize().lerp(f2.normalize(), w); pw = pw.normalize().lerp(p2.normalize(), w); if (w > .45) gs = g2; };
    mz(P.ac * .8, X.clone().multiplyScalar(lead).addScaledVector(u, .1), dn.clone(), 'punta'); if (P.fr > .3 && !front) gs = 'abierta';
    if (arr) mz(bt, fw.clone().addScaledVector(X, -lead * .5), W.clone().add(dn.clone().multiplyScalar(.6)), 'pared'); else mz(Math.max(bt, tt) * .8, fw.clone().addScaledVector(u, front ? -.1 : .45), dn.clone().addScaledVector(X, front ? 0 : lead * .5), 'abierta');
    mz(a * .8, fw.clone().addScaledVector(u, .25), dn.clone(), 'abierta');
    if (P.ae > .01) mz(P.ae, fw.clone(), X.clone().multiplyScalar(-sg * .6).addScaledVector(u, .8), 'flojo');
    if (P.pa > .01 && !front) mz(P.pa, X.clone().multiplyScalar(-lead).addScaledVector(W, .5), W.clone().addScaledVector(dn, .5), 'pared');
    mz(st, dn.clone().addScaledVector(X, lead * .15), X.clone().multiplyScalar(-sg).addScaledVector(Z, -.35), 'flojo');
    mz(tu, front ? fw.clone().addScaledVector(X, lead * .6).addScaledVector(u, .2) : X.clone().multiplyScalar(-lead * .8).addScaledVector(u, .5).addScaledVector(W, .2), front ? dn.clone() : W.clone(), front ? 'abierta' : 'pared');
    if (P.es > .01) mz(P.es, front ? u.clone().addScaledVector(X, lead * .25) : fw.clone(), front ? Z.clone().addScaledVector(X, lead * .5) : dn.clone(), front ? 'shaka' : 'flojo');
    if (P.ce > .01) mz(P.ce, u.clone().addScaledVector(X, sg * .2), Z.clone(), front ? 'shaka' : 'puno');
    if (g > .01) mz(g, V(0, -.75, -gz * .75), V(0, .5, -gz), 'agarre');
    if (P.f > .01) mz(P.f, fw.clone(), dn.clone(), 'abierta');
    if (P.hs > .01) mz(P.hs, X.clone().multiplyScalar(sg * .5).addScaledVector(Z, -.8), V(0, 1, 0), 'plana');
    // suaviza orientación y dedos
    const q = Math.min(1, k * 1.2); fd.normalize(); pw.normalize(); if (!H.fd) { H.fd = fd.clone(); H.pw = pw.clone(); } H.fd.lerp(fd, q).normalize(); H.pw.lerp(pw, q).normalize(); for (let i = 0; i < 6; i++) H.g[i] += (G[gs][i] - H.g[i]) * q;
    // límite natural de la muñeca y torsión repartida en el antebrazo
    const ro = rot['farm' + s2], an = H.fd.angleTo(fw), lm = P.hs > .3 ? 1.45 : g > .3 || P.pa > .3 ? 1 : .5, dir = an > lm ? fw.clone().applyAxisAngle(V().crossVectors(fw, H.fd).normalize(), lm) : H.fd.clone();
    let hq = bas(dir, H.pw).multiply(bas(H.hd, H.pn).invert()); const tw = Q4().copy(ro).invert().multiply(hq), d = tw.x * H.fa.x + tw.y * H.fa.y + tw.z * H.fa.z; let t = 2 * Math.atan2(d, tw.w); if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI;
    const tl = clp(t, -1.7, 1.7); if (tl !== t) hq = Q4().setFromAxisAngle(fw, tl - t).multiply(hq);
    set('farm2' + s2, fk('farm' + s2, 'farm2' + s2), ro.clone().multiply(Q4().setFromAxisAngle(H.fa, tl * .55))); set('hand' + s2, e.e, hq); rot['farm' + s2] = ro.clone().multiply(Q4().setFromAxisAngle(H.fa, tl * .12));
    for (let i = 1; i < 6; i++) { const v = i > 1 ? H.g[i - 2] + .05 * Math.sin(T * 2.1 + i * .9 + sg) : H.g[4], ab = i > 1 ? Q4().setFromAxisAngle(H.pn, (3.4 - i) * -.11 * H.g[5] * Math.sign(V().crossVectors(H.hd, H.ra).dot(H.pn)) * -1) : Q4(); let pa = 'hand' + s2, qa = hq.clone().multiply(ab), ac = 0;
      'abc'.split('').forEach((c, j) => { ac += v * (i > 1 ? [.8, 1.12, .7] : [.45, .5, .7])[j]; const n = `d${i}${c}${s2}`; set(n, fk(pa, n), qa.clone().multiply(Q4().setFromAxisAngle(H.ej[i - 1], ac))); pa = n; }); }
  }
  /* Estado: c agache, l giro, air, g/gt agarre, tube, hand mano en pared, dx sentido de marcha (±1), ws lado de la ola, up vector vertical local */
  golpe(v) { this.p.cv += v; }
  pose(s, dt) {
    const P = this.p, k = 1 - Math.exp(-dt * (s.fast || 9)); this.t += dt;
    // agarres y poses: cada valor pasa suave de un truco a otro
    const AG = this.aj || (this.aj = { w: [0, 0], x: [.1, -.1], e: [1, 1], l: 0, pi: 0, sup: 0, ab: 0, es: 0, su: 0, tw: [0, 0, 0], pie: [[0, 0, 0], [0, 0, 0]] }), G0 = s.agr || null, gw = G0 ? clp(s.gw, 0, 1) : 0, ka = 1 - Math.exp(-Math.min(dt, .2) * 14), va = (o, j, v) => { o[j] += (v - o[j]) * ka; };
    for (let i = 0; i < 2; i++) { const m = G0 && G0.m[i], q = G0 && G0.pie && G0.pie[i], n = AG.w[i] < .08; va(AG.w, i, m ? gw : 0); if (m) { AG.x[i] = n ? m[0] : AG.x[i] + (m[0] - AG.x[i]) * ka; AG.e[i] = n ? m[1] : AG.e[i] + (m[1] - AG.e[i]) * ka; } for (let j = 0; j < 3; j++) va(AG.pie[i], j, q ? q[j] * gw : 0); }
    for (const j of ['l', 'pi', 'sup', 'ab', 'es']) va(AG, j, G0 && G0[j] ? G0[j] * gw : 0); for (let j = 0; j < 3; j++) va(AG.tw, j, G0 ? G0.tw[j] * gw : 0); va(AG, 'su', s.suel || 0); this.tt.value += dt; const T = this.t;
    for (let i = 0, n = Math.max(1, Math.ceil(Math.min(dt, .12) / .015)), e = Math.min(dt, .12) / n; i < n; i++) { P.cv += ((s.c - P.c) * 130 - P.cv * 15) * e; P.c += P.cv * e; P.lv += ((s.l - P.l) * 95 - P.lv * 13) * e; P.l += P.lv * e; } P.c = clp(P.c, -.05, 1.08); P.hs += ((s.hs ? 1 : 0) - P.hs) * k * .8; P.ce += ((s.cel ? 1 : 0) - P.ce) * k; P.pa += ((s.pared ? 1 : 0) - P.pa) * k; P.ac += ((s.acel ? 1 : 0) - P.ac) * k * .7; P.fr += ((s.freno ? 1 : 0) - P.fr) * k * .8; P.a += ((s.air ? 1 : 0) - P.a) * k; P.g = Math.max(AG.w[0], AG.w[1]); P.la = (P.la || 0) + ((s.tend ? 1 : 0) - (P.la || 0)) * k; P.tu += ((s.tube ? 1 : 0) - P.tu) * k; P.f += ((s.wipe ? 1 : 0) - P.f) * k; P.es += (Math.max(s.est ? 1 : 0, AG.es) - P.es) * k; P.st += ((s.idle ? 1 : 0) - P.st) * k; P.tw += ((s.spin || 0) - P.tw) * k; P.ae = (P.ae || 0) + ((s.aero || 0) - (P.ae || 0)) * k * .8; P.nr += ((s.nar ? 1 : 0) - P.nr) * k * .35;
    const { c, l, a, g, tu, f, st } = P, dx = this.dx = (this.dx || 1) + (s.dx - (this.dx || 1)) * k, cz = this.cfg.postura ? -1 : 1, X = V(1, 0, 0), Z = V(0, 0, cz), Yv = V(0, 1, 0), tr = V(dx, 0, 0), B = this.S;
    const u = Yv.clone().addScaledVector(s.up || Yv, (1 - a) * .8).normalize(); if (u.y < .5) { u.y = .5; u.normalize(); }
    u.addScaledVector(V(0, 0, 1), l * .16 * (1 - a)).addScaledVector(V(0, 0, s.ws || 1), P.la * .5 * (1 - a)).normalize();
    // la tabla se acomoda y el cuerpo compensa casi todo; rm: remando boca abajo
    const lead = Math.sign(dx || 1), nv = this.nv, cn = B.cen || CEN, rm = Math.min(1, Math.max(0, ((s.rem || 0) - .24) / .22)), sp = Math.max(AG.sup, rm), qt = this.qt = Q4().setFromAxisAngle(X, AG.tw[0] * cz).multiply(Q4().setFromAxisAngle(Yv, -AG.tw[1] * cz * lead)).multiply(Q4().setFromAxisAngle(V(0, 0, 1), AG.tw[2] * lead)), qi = Q4().slerp(qt.clone().invert(), .85);
    u.applyQuaternion(qi).addScaledVector(X, lead * AG.l * .6).normalize();
    const fr = (fw, up) => { const lf = V().crossVectors(up, fw).normalize(), f2 = V().crossVectors(lf, up).normalize(), m = new THREE.Matrix4().makeBasis(lf, up, f2); return Q4().setFromRotationMatrix(m); };
    const dirv = y => Z.clone().multiplyScalar(Math.cos(y)).addScaledVector(X, Math.sin(y) * dx).applyQuaternion(qi), boca = (q, al) => sp > .001 ? q.slerp(fr(V(lead * Math.sin(al), -Math.cos(al), 0), V(lead * Math.cos(al), Math.sin(al), 0)), sp) : q;
    const tors = (yaw, pit) => { const fw = dirv(yaw), up = u.clone().multiplyScalar(Math.cos(pit)).addScaledVector(fw, Math.sin(pit)).normalize(); return fr(fw, up); };
    const br = Math.sin(T * 1.7) * .012, tz = l * cz * .35;
    const ae = P.ae, qp = boca(tors(mix(.45, .2, g) + tz + P.tw * .2 + ae * .45, mix(.18, .62, c) + ae * .18 + tu * .1 + AG.pi * .4), .02), qc = boca(tors(mix(.85, .35, g) + tz * 1.8 + P.tw * .5 + ae * .5, mix(.2, .95, c) + ae * .3 + g * .42 * (1 - AG.sup) - tu * .12 + br + AG.pi * .6), rm ? .42 : .2), qh = boca(tors(mix(1.22, .8, g) + tz * 1.5 + P.tw * .95 + ae * .3, mix(.02, .22, c) + ae * .02 + g * .25), 1);
    const R = this.R, pos = {}, rot = {}, set = (n, p, q) => { pos[n] = p; rot[n] = q; }, fk = (par, n) => pos[par].clone().add(R[n].h.clone().sub(R[par].h).applyQuaternion(rot[par]));
    const legL = this.len.L.t + this.len.L.s, sole = R.footL.h.y, hgt = mix(legL * .93, legL * .46, c) + br * .3 - legL * .1 * g;
    const deck = s2 => deckY(B, s2, 0), nx = nv ? 0 : P.nr * ((1 - CEN) * B.L * .86 - .3), fs = nv ? this.calle && nv === 2 ? [.21, -.24] : [.26, -.26] : [.335 + nx, -.4 + nx * 1.18], mid = u.clone().multiplyScalar(hgt + sole).add(V(nv ? 0 : -.03, deck(cn) + (nv ? .035 : 0), 0)).addScaledVector(Z, -.24 * c - .02).addScaledVector(V(0, 0, 1), l * .12).addScaledVector(X, dx * (.03 - .05 * tu) + nx * 1.08);
    if (f > .01) mid.add(V(0, .12 * f, .1 * f)); mid.addScaledVector(X, lead * AG.l * .2); if (AG.sup > .001) mid.lerp(V(-.3 * lead, .5, 0), AG.sup); if (rm) mid.lerp(V(-.14 * lead, deck(.4) + .13, 0), rm);
    set('pelvis', mid.clone().sub(this.mh.clone().sub(R.pelvis.h).applyQuaternion(qp)), qp);
    const sl = t => Q4().copy(qp).slerp(qc, t); set('sp1', fk('pelvis', 'sp1'), sl(.3)); set('sp2', fk('sp1', 'sp2'), sl(.65)); set('chest', fk('sp2', 'chest'), qc); set('neck', fk('chest', 'neck'), Q4().copy(qc).slerp(qh, .5)); set('head', fk('neck', 'head'), qh);
    const bas = (d, r) => { const x = d.clone().normalize(), y = r.clone().addScaledVector(x, -r.dot(x)).normalize(), z = V().crossVectors(x, y); return Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
    const lim = (n, p, d, ref, ref0) => set(n, p, bas(d, ref).multiply(bas(R[n].t.clone().sub(R[n].h), ref0).invert()));
    const ik = (A, C, l1, l2, pole) => { const d = V().subVectors(C, A), L = clp(d.length(), Math.abs(l1 - l2) + .02, (l1 + l2) * .995); d.normalize(); const x = (L * L + l1 * l1 - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return { m: A.clone().addScaledVector(d, x).addScaledVector(p, h), e: A.clone().addScaledVector(d, L), p }; };
    const F0 = V(0, 0, 1);
    let back;
    for (const s2 of ['L', 'R']) {
      const sg = (s2 === 'L' ? 1 : -1) * cz, front = sg === lead, fx = sg > 0 ? fs[0] : fs[1], n = this.len[s2], cs = clp(cn + fx / B.L, .03, .97), pf = AG.pie[front ? 0 : 1];
      const toe = nv ? Z.clone().addScaledVector(X, sg > 0 ? .34 : -.16) : front ? Z.clone().multiplyScalar(.8).addScaledVector(X, .6 * lead) : Z.clone().addScaledVector(X, -.12 * lead); toe.normalize();
      const an = V(fx, deck(cs) + sole + (nv ? .036 : .003), 0).addScaledVector(toe, nv ? -.05 : -.075).addScaledVector(X, lead * pf[0]).addScaledVector(Yv, pf[1] + .17 * AG.su).addScaledVector(Z, pf[2]); if (f > .02) an.add(V(sg * .1, .3 + .22 * Math.sin(T * 9 + sg * 2), .25 * Math.cos(T * 8 + sg)).multiplyScalar(f));
      if (s.emp && !front) { const w = Math.sin(Math.PI * s.emp), f2 = s.emp * 2 - 1; an.addScaledVector(X, lead * (.42 * w - .62 * w * (f2 + .6))).addScaledVector(Z, .26 * w); an.y -= .125 * Math.min(1, w * 1.5); }
      const hp = pos.pelvis.clone().add(R['thigh' + s2].h.clone().sub(R.pelvis.h).applyQuaternion(qp)), pole = Z.clone().multiplyScalar(1).addScaledVector(X, front ? .55 * lead : .42 * lead).addScaledVector(Yv, .35); if (sp > .001) { an.lerp(V(hp.x - lead * legL * .96, hp.y + (rm ? .02 : .05), hp.z * .9), sp); pole.lerp(V(0, -1, 0), sp); } const q = ik(hp, an, n.t, n.s, pole);
      lim('thigh' + s2, hp, V().subVectors(q.m, hp), q.p, F0); lim('shin' + s2, q.m, V().subVectors(q.e, q.m), q.p, F0);
      set('foot' + s2, q.e, sp > .001 ? fr(toe, Yv).slerp(fr(V(-lead, -.25, 0), V(0, -1, 0)), sp * .9) : fr(toe, Yv)); if (!front) back = q.e;
      // brazos: ri > 0 giro de fondo, ri < 0 giro arriba; una mano busca el agua y la otra abre
      const cq = Q4().copy(qc), sh0 = fk('chest', 'clav' + s2), cu = Yv.clone().applyQuaternion(qc), sh = pos.chest.clone().add(R['uarm' + s2].h.clone().sub(R.chest.h).applyQuaternion(qc)), al = n.u + n.f, H = this.H[s2], ws = s.ws || 1, W = V(0, 0, ws);
      const ri = clp(l * ws, -1, 1), bt = Math.max(0, ri), tt = Math.max(0, -ri), arr = (cz * ws > 0) !== front, mz = Math.sin(T * 1.5 + (front ? 0 : 1.9)), wob = mz * .022 + Math.sin(T * 3.7 + sg * 2) * .008 * (1 - st);
      // mano en el marco del pecho [afuera, adelante, arriba], en largos de brazo: así el brazo nunca cruza ni rompe el hombro
      const Ox = V(s2 === 'L' ? 1 : -1, 0, 0).applyQuaternion(qc), Oz = V(0, 0, 1).applyQuaternion(qc), q3 = front ? [.56, .56, -.34] : [.7, .22, -.34], mq = (w, o, f2, u2) => { if (w > .005) { w = Math.min(1, w); q3[0] += (o - q3[0]) * w; q3[1] += (f2 - q3[1]) * w; q3[2] += (u2 - q3[2]) * w; } }, lo = p => { const d = p.clone().sub(sh).divideScalar(al); return [d.dot(Ox), d.dot(Oz), d.dot(cu)]; };
      if (nv) mq(1, front ? .55 : .62, front ? .46 : .14, front ? -.5 : -.52); q3[2] += .1 * c; q3[1] += .05 * mz; q3[2] += wob / al; mq(a * .85, front ? .74 : .8, front ? .34 : .04, front ? .12 : .22);
      if (arr) mq(bt * .9, .62, .42, -.5); else mq(bt * .9, .78, .2, .02); if (front) mq(tt * .8, .5, .68, -.2); else mq(tt * .85, .84, .08, .16);
      if (s.emp) { const w = Math.sin(Math.PI * 2 * s.emp); q3[1] += (front ? -.3 : .34) * w; }
      q3[0] += Math.abs(P.tw) * .06; q3[1] += P.tw * (front ? .16 : -.16); q3[2] += clp(P.cv, -6, 6) * .03;
      mq(P.ac * .7, front ? .5 : .66, front ? .66 : .3, (front ? -.24 : -.3) + .1 * Math.sin(T * 10 + (front ? 0 : 1))); mq(P.fr * .7, front ? .74 : .66, front ? .36 : -.1, front ? -.1 : -.42);
      mq(tu, front ? .4 : .7, front ? .78 : .5, front ? -.26 : .05); if (tu > .01 && !front) { const w = lo(sh.clone().addScaledVector(V(0, 0, 1), s.ws * al * .88).addScaledVector(X, -lead * al * .2).addScaledVector(u, -al * (s.hand ? .25 : .05))); mq(tu * .7, w[0], w[1], w[2]); }
      if (ae > .01) { const w = lo(pos.pelvis.clone().addScaledVector(Oz, -.17).addScaledVector(cu, .13).addScaledVector(Ox, .05)); mq(ae, w[0], w[1], w[2]); } if (P.pa > .01 && !front) { const w = lo(V(-.25 * lead, .25, (s.ws || 1) * .75)); mq(P.pa, w[0], w[1], w[2]); } else mq(P.pa, .8, .22, .12);
      mq(st, .22, .1, -.92); mq(P.es, front ? .34 : .34, front ? .3 : -.24, front ? .82 : -.84); mq(P.ce, front ? .3 : .62, .26, (front ? .84 : .5) + .07 * Math.sin(T * 9 + (front ? 0 : 1.4)));
      // topes de un hombro real: no atraviesa el pecho, no pasa por detrás de la espalda ni sube por atrás
      { let [x, y, z] = q3; y = Math.max(y, z > .1 ? -.12 : -.56); x = Math.max(x, y > .3 ? -.12 : y > 0 ? .12 : .2 - .5 * ae); const L = Math.hypot(x, y, z), m = L > .965 ? .965 / L : L < .5 ? .5 / Math.max(L, .1) : 1; q3[0] = x * m; q3[1] = y * m; q3[2] = z * m; }
      let h = sh.clone().addScaledVector(Ox, q3[0] * al).addScaledVector(Oz, q3[1] * al).addScaledVector(cu, q3[2] * al);
      // inercia: la mano llega un poco después que el cuerpo
      { const re = V().subVectors(h, sh), dd = Math.min(dt, .12); if (!H.h || dt > .5) { H.h = re.clone(); H.v.set(0, 0, 0); } for (let i = 0, N = Math.max(1, Math.ceil(dd / .015)), e = dd / N; i < N; i++) { H.v.addScaledVector(V().subVectors(re, H.h), 125 * e).multiplyScalar(Math.exp(-14 * e)); H.h.addScaledVector(H.v, e); } h = sh.clone().add(H.h); }
      // brazos abiertos, agarre de esta mano y brazo libre
      const wg = AG.w[front ? 0 : 1]; if (AG.ab > .01) h.lerp(sh.clone().addScaledVector(X, (front ? 1 : -1) * lead * al * .95).addScaledVector(u, al * .18), AG.ab);
      if (g > .01 && wg < .99) h.lerp(sh.clone().addScaledVector(X, (front ? 1 : -1) * lead * al * .5).addScaledVector(u, al * .6).addScaledVector(Z, -al * .16), g * (1 - wg) * (1 - AG.ab) * (1 - AG.sup));
      if (wg > .01) { const gx = AG.x[front ? 0 : 1] * lead, gs = clp(cn + gx / B.L, .04, .96); h.lerp(V(gx, deck(gs) - .015, cz * AG.e[front ? 0 : 1] * (hw(B, gs) + .015)), wg); }
      if (rm) { const w = T * 5.4 + (sg > 0 ? 0 : Math.PI); h.lerp(V(sh.x + lead * al * .62 * Math.cos(w), deck(.6) + .03 + .2 * Math.max(-.7, Math.sin(w)), sh.z + Math.sign(sh.z || sg) * .13), rm); }
      if (f > .02) h.lerp(sh.clone().add(V(sg * .3 + .2 * Math.sin(T * 11 + sg), .35 * Math.cos(T * 9 + sg * 3), .25 * Math.sin(T * 10))), f);
      if (P.hs > .01) h.lerp(V(pos.chest.x + (front ? .2 : -.2) * lead, pos.chest.y + al * .92, pos.chest.z * .35), P.hs);
      const ad = V().subVectors(h, sh).normalize(), rest = R['uarm' + s2].t.clone().sub(R['uarm' + s2].h).normalize().applyQuaternion(qc), sw = Q4().setFromUnitVectors(rest, ad); cq.premultiply(Q4().slerp(sw, .28)); set('clav' + s2, sh0, cq); const sj = fk('clav' + s2, 'uarm' + s2);
      // codo: abajo, atrás y afuera del pecho; con la mano arriba se abre hacia el costado
      const hd = V().subVectors(h, sj).normalize(), hu = hd.dot(cu), hz = hd.dot(Oz), ep = cu.clone().multiplyScalar(-.85 + .55 * Math.max(0, hu)).addScaledVector(Oz, -.55 - .5 * Math.max(0, -hu) + .75 * Math.max(0, -hz)).addScaledVector(Ox, .42 + .55 * Math.max(0, hu) + .7 * Math.max(0, -hz)), e = ik(sj, h, n.u, n.f, ep); lim('uarm' + s2, sj, V().subVectors(e.m, sj), e.p, V(0, -.25, -1)); lim('farm' + s2, e.m, V().subVectors(e.e, e.m), e.p, V(0, -.25, -1));
      this.mano(s2, { e, sg, front, lead, X, Z, u, W, P, bt, tt, arr, st, tu, a, g: wg, gz: cz * Math.sign(AG.e[front ? 0 : 1] || 1), s, T, k, set, fk, rot, bas });
    }
    const m = this.m || (this.m = new THREE.Matrix4()), one = V(1, 1, 1); for (const n in pos) { const M = this.bones[BN[n]].matrixWorld; M.compose(pos[n], rot[n], one); M.multiply(m.makeTranslation(-R[n].h.x, -R[n].h.y, -R[n].h.z)); } this.sk.update(); this.head.matrix.copy(this.bones[BN.head].matrixWorld); this.head.matrixWorldNeedsUpdate = true;
    // parado de manos: el cuerpo se invierte sobre los brazos
    { const w = P.hs * P.hs * (3 - 2 * P.hs), y = pos.chest.y + (this.len.L.u + this.len.L.f) * .92 + .15; this.body.rotation.z = Math.PI * w; this.body.position.set(0, y * w, 0); this.lm.visible = P.hs < .05 && !nv; }
    if (this.buf) { // la punta de la bufanda va contra la marcha
      const F2 = this.buf, nq = rot.neck, n0 = pos.neck.clone().add(V(0, .015, -F2.rn * .95).applyQuaternion(nq)), vl = s.vl || V(1, 0, 0), sv = Math.min(1, vl.length() / 13), up = s.up || Yv, d = vl.clone().normalize().multiplyScalar(-sv).addScaledVector(up, -1.1 * (1 - sv) - .12).normalize(), la = V().crossVectors(d, up); if (la.lengthSq() < .01) la.set(0, 0, 1); la.normalize(); const e2 = V().crossVectors(la, d).normalize(), n = F2.co.geometry.attributes.normal.array;
      F2.g.matrix.copy(this.bones[BN.neck].matrixWorld); F2.g.matrixWorldNeedsUpdate = true;
      for (let i = 0; i < F2.N; i++) { const t = i / (F2.N - 1), p = n0.clone().addScaledVector(d, t * .62).addScaledVector(e2, Math.sin(T * 13 - t * 7) * .075 * t * (.4 + sv)).addScaledVector(la, Math.sin(T * 9.3 - t * 5 + 1) * .05 * t), w = .042 + .012 * t; F2.p.set([p.x - la.x * w, p.y - la.y * w, p.z - la.z * w, p.x + la.x * w, p.y + la.y * w, p.z + la.z * w], i * 6); for (let j = 0; j < 2; j++) { n[i * 6 + j * 3] = e2.x; n[i * 6 + j * 3 + 1] = e2.y; n[i * 6 + j * 3 + 2] = e2.z; } } F2.co.geometry.attributes.position.needsUpdate = F2.co.geometry.attributes.normal.needsUpdate = true;
    }
    if (nv) return;
    // correa de tobillo
    const A = V(bx(B, .035) + B.nk, deck(.035) + .01, 0), C = back.clone().add(V(0, .03, 0)), pt = t => A.clone().lerp(C, t).add(V(-.22 * Math.sin(Math.PI * t) * 1, .05 * Math.sin(Math.PI * t) + .012 * Math.sin(t * 9 + T * 8), .16 * Math.sin(Math.PI * t) * Math.cos(T * 2)));
    for (let i = 0; i < 20; i++) { const p = pt(i / 19); for (let j = 0; j < 5; j++) { const w = j * 1.2566; this.lp.set([p.x + Math.cos(w) * .0045, p.y + Math.sin(w) * .0045, p.z + Math.sin(w + 1) * .003], (i * 5 + j) * 3); } } this.lg.attributes.position.needsUpdate = true;
  }
}
Rider.prototype.tt = { value: 0 };
return { Rider, OPT, DEF, TABLA, TABLAN, SK, PIEL, CARA, ELENCO, aniso: n => aniso = n };
})();
