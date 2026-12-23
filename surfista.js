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
  tabla: ['Shortboard', 'Fish', 'Longboard', 'Gun'], arte: ['Liso', 'Franjas', 'Rayos', 'Retro', 'Olas', 'Mármol', 'Cuadros', 'Puntas']
};
const HK = ['short02', 'short04', 'short01', 'short03', 'bob01', 'long01', 'ponytail01', 'afro01', 'braid01', null, 'culturalibre_hair_02', 'rehmanpolanski_hair_bun_brown', null];
const RK = ['bowtie', 'cruzado', 'kimono', 'tunica', 'flapper', 'elegante', 'obrero', 'casual'], EK = ['brown', 'blue', 'green', 'grey'];
const PIEL = [['caucasian', 1.06, 1.03, 1], ['asian', 1, 1, 1], ['caucasian', .8, .69, .6], ['african', 1.45, 1.4, 1.35], ['african', 1, 1, 1], ['african', .66, .63, .62]];
/* Rostro: cada valor va de -1 a 1 */
const CARA = { cuadrada: 'Cara cuadrada', redonda: 'Cara redonda', rectangular: 'Cara alargada', triangular: 'Cara triangular', frente: 'Frente', pomulos: 'Pómulos', mejillas: 'Mejillas', hundidas: 'Mejillas hundidas', mandibula: 'Mandíbula', menton: 'Ancho del mentón', mentonAlto: 'Alto del mentón', mentonSal: 'Mentón saliente', hoyuelo: 'Hoyuelo', cejas: 'Altura de cejas', cejasAng: 'Ángulo de cejas', cejasSal: 'Arco de cejas', ojos: 'Tamaño de ojos', ojosAlto: 'Apertura de ojos', ojosSep: 'Separación de ojos', ojosAng: 'Inclinación de ojos', ojeras: 'Ojeras', parpado: 'Párpado caído', nariz: 'Alto de nariz', narizAncho: 'Ancho de nariz', narizLargo: 'Largo de nariz', narizHueso: 'Hueso de nariz', narizPunta: 'Punta de nariz', narizCurva: 'Curva de nariz', boca: 'Ancho de boca', labioSup: 'Labio superior', labioInf: 'Labio inferior', sonrisa: 'Sonrisa', surcos: 'Líneas de expresión', orejas: 'Orejas', orejasPunta: 'Orejas en punta', orejasSal: 'Orejas salientes', cuello: 'Cuello', espalda: 'Espalda', pecho: 'Pecho', barriga: 'Barriga' };
/* Elenco original: nombre, lema, aspecto */
const ELENCO = [
  ['Centella', 'Vuela más alto que nadie', { fisico: 1, piel: 2, ojo: 2, pelo: 2, cPelo: '#c98a2b', traje: 0, corte: 2, c1: '#23262d', c2: '#f5a81c', tabla: 3, arte: 2, t1: '#23262d', t2: '#f5a81c', t3: '#fff3d0', quilla: '#f5a81c', alto: .6, f: { cuadrada: .5, mandibula: .5, nariz: .3, cejasAng: .4, espalda: .6, sonrisa: .3 } }],
  ['Don Salitre', 'Cincuenta temporadas en el agua', { edad: 2, fisico: 2, piel: 3, pelo: 11, cPelo: '#e9e4d8', barba: 4, traje: 4, tela: 1, c3: '#d8c39a', c4: '#7c3b23', tabla: 2, arte: 3, t1: '#f3e6c6', t2: '#7c3b23', t3: '#2d5b4c', quilla: '#7c3b23', f: { rectangular: .5, narizHueso: .5, narizAncho: .4, sonrisa: .5, surcos: .7, orejas: .5 } }],
  ['Medianoche', 'Detective, galán, última ola de la noche', { edad: 1, piel: 0, ojo: 2, pelo: 0, cPelo: '#9a7440', barba: 2, gorro: 1, traje: 6, c1: '#c9c3bb', tabla: 0, arte: 1, t1: '#15151a', t2: '#8d8d95', t3: '#5a1522', quilla: '#5a1522', alto: .8, f: { rectangular: .7, hoyuelo: .8, narizCurva: .5, narizLargo: .3, ojosSep: .3, parpado: .4, boca: .4 } }],
  ['Marea', 'Lee el mar antes que el radar', { cuerpo: 1, piel: 4, pelo: 7, cPelo: '#1a120e', traje: 1, corte: 1, c1: '#0f7f86', c2: '#f7d046', tabla: 1, arte: 4, t1: '#f7f2e2', t2: '#0f7f86', t3: '#f7d046', f: { pomulos: .5, labioSup: .4, labioInf: .4, sonrisa: .5 } }],
  ['Coral', 'Rápida en olas chicas', { cuerpo: 1, postura: 1, piel: 2, ojo: 0, pelo: 8, cPelo: '#4a1f16', traje: 2, corte: 1, c1: '#ff7a5c', c2: '#fff0dc', tela: 2, c3: '#5b1f3a', c4: '#ff9d7f', tabla: 1, arte: 7, t1: '#fff0dc', t2: '#ff7a5c', t3: '#5b1f3a', f: { redonda: .4, ojos: .4, narizPunta: .5, mejillas: .3 } }],
  ['Tifón', 'Calma antes del giro', { fisico: 1, piel: 1, pelo: 11, cPelo: '#120f10', barba: 3, traje: 7, c1: '#5f7fb8', tabla: 3, arte: 5, t1: '#f4efe4', t2: '#22304f', t3: '#8c9bb8', quilla: '#22304f', f: { cuadrada: .6, cejasSal: .5, cejasAng: .4, narizAncho: .2, mandibula: .4 } }],
  ['Bruma', 'Aparece dentro del tubo', { cuerpo: 1, fisico: 2, piel: 0, ojo: 3, pelo: 5, cPelo: '#15171c', traje: 0, corte: 2, c1: '#5c6670', c2: '#cfd8de', tabla: 0, arte: 5, t1: '#e8edf0', t2: '#5c6670', t3: '#aebac4', alto: .4, f: { rectangular: .4, hundidas: .5, ojosAng: .4, labioInf: .3, narizHueso: .3 } }],
  ['Cobre', 'Fuerza bruta en la pared', { fisico: 1, piel: 0, ojo: 1, pelo: 1, cPelo: '#8f3a18', barba: 4, traje: 2, corte: 0, c1: '#2f4a3a', c2: '#d08a3c', tela: 3, c3: '#4a2a1a', c4: '#d08a3c', tabla: 3, arte: 1, t1: '#e9d9b8', t2: '#b1481c', t3: '#2f4a3a', alto: .5, f: { cuadrada: .5, narizAncho: .5, cejasSal: .4, mejillas: .3 } }],
  ['Faro', 'Guardián del rompiente', { edad: 2, fisico: 3, piel: 0, ojo: 1, pelo: 0, cPelo: '#d9d6cf', barba: 4, traje: 11, c1: '#ffffff', tabla: 2, arte: 1, t1: '#ffffff', t2: '#c23b2a', t3: '#c23b2a', quilla: '#c23b2a', f: { redonda: .4, narizAncho: .6, narizPunta: .3, orejas: .4, surcos: .5, barriga: .2 } }],
  ['Perla', 'Baila hasta la punta', { cuerpo: 1, piel: 0, ojo: 2, pelo: 4, cPelo: '#1c0f0c', traje: 9, c1: '#ffffff', tabla: 2, arte: 6, t1: '#f6ead2', t2: '#151515', t3: '#c9a24a', quilla: '#c9a24a', f: { triangular: .5, ojos: .5, cejas: .4, boca: -.4, labioSup: .3 } }],
  ['Obsidiana', 'Nadie le quita la prioridad', { cuerpo: 1, fisico: 1, piel: 5, pelo: 12, traje: 0, corte: 3, c1: '#0d0e12', c2: '#8c4be0', tabla: 3, arte: 7, t1: '#0d0e12', t2: '#8c4be0', t3: '#3a1d63', quilla: '#8c4be0', alto: .6, f: { pomulos: .7, mandibula: .3, cuello: -.3, ojosAng: .4, labioSup: .3 } }],
  ['Trueno', 'Hace temblar la espuma', { fisico: 3, piel: 4, pelo: 7, cPelo: '#120d0b', barba: 3, traje: 4, tela: 2, c3: '#7a1f2b', c4: '#f3c14b', tabla: 2, arte: 2, t1: '#f3c14b', t2: '#7a1f2b', t3: '#1c1c22', alto: 1, f: { redonda: .5, narizAncho: .5, cuello: .7, sonrisa: .5 } }],
  ['Junco', 'Liviano como la espuma', { fisico: 2, postura: 1, piel: 1, pelo: 1, cPelo: '#2a1c14', traje: 3, corte: 1, c1: '#e8f0c8', c2: '#5f8f3a', tela: 1, c3: '#2f4d24', c4: '#a9c96a', tabla: 0, arte: 3, t1: '#f3f6e2', t2: '#5f8f3a', t3: '#d9b23c', alto: .9, f: { rectangular: .6, orejasSal: .7, narizLargo: .3, cuello: -.5 } }],
  ['Olivo', 'Filósofo de la marea', { edad: 1, piel: 2, pelo: 2, cPelo: '#4b382a', barba: 4, traje: 8, c1: '#ffffff', tabla: 2, arte: 0, t1: '#b98d5c', t2: '#7b5836', t3: '#e8dcc0', quilla: '#5d6b36', f: { narizHueso: .5, narizCurva: .3, frente: .4, ojeras: .3 } }],
  ['Gala', 'Llega tarde y gana', { cuerpo: 1, edad: 1, piel: 3, ojo: 0, pelo: 11, cPelo: '#2b1610', traje: 10, c1: '#ffffff', tabla: 0, arte: 7, t1: '#fbf4ea', t2: '#a31545', t3: '#e3b04b', quilla: '#a31545', f: { pomulos: .5, cejasAng: .4, mentonSal: .3, labioInf: .4 } }],
  ['Brindis', 'Surfea sin despeinarse', { piel: 3, ojo: 0, pelo: 10, cPelo: '#0f0c0b', barba: 1, traje: 5, c1: '#ffffff', tabla: 3, arte: 1, t1: '#101216', t2: '#ffffff', t3: '#c9a24a', quilla: '#c9a24a', alto: .3, f: { triangular: .3, menton: -.3, sonrisa: .7, narizLargo: .2, cejas: .2 } }],
  ['Tuerca', 'Arregla tablas con cinta', { edad: 1, fisico: 3, piel: 2, pelo: 9, barba: 2, cPelo: '#2a1a12', traje: 11, c1: '#c8d6ea', tabla: 1, arte: 6, t1: '#f2c21a', t2: '#222222', t3: '#222222', quilla: '#444444', f: { narizAncho: .5, narizPunta: .4, mejillas: .4, orejas: .3, barriga: .15 } }],
  ['Duna', 'Vino del desierto a buscar agua', { piel: 3, ojo: 2, pelo: 0, cPelo: '#1b130f', barba: 1, traje: 12, c1: '#ffffff', tabla: 0, arte: 4, t1: '#f0dcb4', t2: '#c98b4a', t3: '#7a4a2a', f: { rectangular: .3, narizLargo: .4, ojosAng: .3, cejasSal: .3 } }],
  ['Ámbar', 'Reina de los aéreos', { cuerpo: 1, piel: 0, ojo: 1, pelo: 6, cPelo: '#d8a850', traje: 1, corte: 3, c1: '#ffb52e', c2: '#3b1d5a', tabla: 0, arte: 2, t1: '#fff4d6', t2: '#ffb52e', t3: '#3b1d5a', f: { cuadrada: .3, sonrisa: .5, narizPunta: .3, hoyuelo: .3 } }],
  ['Sargazo', 'Mitad gente, mitad arrecife', { fisico: 2, piel: 1, ojo: 2, pelo: 5, cPelo: '#2f7d4a', traje: 0, corte: 1, c1: '#1d3b2f', c2: '#7fc46a', tabla: 1, arte: 5, t1: '#1d3b2f', t2: '#7fc46a', t3: '#d7e8a0', quilla: '#7fc46a', f: { triangular: .6, orejasPunta: 1, pomulos: .5, ojosAng: .5, ojos: .3 } }],
  ['Abisal', 'Conoce el fondo', { cuerpo: 1, postura: 1, piel: 4, ojo: 3, pelo: 5, cPelo: '#6a3fa0', traje: 0, corte: 3, c1: '#141a3a', c2: '#e05ad0', tabla: 3, arte: 4, t1: '#141a3a', t2: '#6a3fa0', t3: '#e05ad0', quilla: '#e05ad0', f: { pomulos: .6, orejasPunta: .8, ojos: .4, labioSup: .4, labioInf: .3 } }],
  ['Volcán', 'Erupción garantizada', { fisico: 1, piel: 3, pelo: 9, cPelo: '#1a0f0c', barba: 3, traje: 1, corte: 1, c1: '#b3201a', c2: '#1a1a1a', tabla: 3, arte: 2, t1: '#1a1a1a', t2: '#b3201a', t3: '#ff8a1c', quilla: '#ff8a1c', f: { cuadrada: .7, mandibula: .6, cejasAng: .6, cejasSal: .5, narizAncho: .4, cuello: .6 } }],
  ['Plenilunio', 'Setenta años, cero caídas', { cuerpo: 1, edad: 2, piel: 1, ojo: 0, pelo: 6, cPelo: '#e6e6ea', traje: 3, corte: 1, c1: '#2b3a67', c2: '#e6e6ea', tela: 3, c3: '#2b3a67', c4: '#9fb0d8', tabla: 2, arte: 5, t1: '#eef0f6', t2: '#2b3a67', t3: '#9fb0d8', f: { redonda: .4, sonrisa: .7, surcos: .5, parpado: .3 } }]
];
const DEF = { cuerpo: 0, postura: 0, piel: 2, pelo: 1, cPelo: '#3a2415', traje: 2, corte: 1, c1: '#f2efe6', c2: '#e2452b', tela: 2, c3: '#12404f', c4: '#f0b94a', tabla: 0, arte: 1, t1: '#fbf8ef', t2: '#e2452b', t3: '#0f5f73', quilla: '#16313a', edad: 0, fisico: 0, ojo: 0, barba: 0, gorro: 0, alto: 0, per: -1, f: {} };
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
const CAB = `uniform vec3 sL,c1,c2,cP;uniform float sC,chY;uniform vec4 pB;varying vec3 vZ;varying vec4 vR,vP;float vSuit=0.;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float hn(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`;
const SUIT = `#ifdef USE_UV
  { vec3 z=vZ; float fa=max(fwidth(z.x),.002),fl=max(fwidth(z.y),.002),fn=max(fwidth(z.z),.004);
    float s=smoothstep(sL.x+fa,sL.x-fa,z.x)*smoothstep(sL.y+fl,sL.y-fl,z.y)*smoothstep(sL.z+fn,sL.z-fn,z.z); vSuit=s;
    vec3 c=c1; float k=0.; if(sC>.5&&sC<1.5)k=smoothstep(.055-fa,.055+fa,z.x); if(sC>1.5&&sC<2.5)k=smoothstep(.02,.0,vR.w); if(sC>2.5)k=smoothstep(.004,-.004,abs(vR.y-chY)-.055)*step(z.x,.02);
    c=mix(c,c2,k); float ed=max(smoothstep(.012,.004,abs(z.x-sL.x+.012)),max(smoothstep(.012,.004,abs(z.y-sL.y+.012)),smoothstep(.07,.03,abs(z.z-sL.z+.07)))); float sm=smoothstep(.0035,.0012,abs(vR.w-.0))*step(1.5,sC); c*=1.-.45*ed-.35*sm;
    float bb=max(max(vP.x*pB.x,vP.y*pB.y),vP.z*pB.z),pl=max(bb,vP.w*pB.w); vec2 hc=vec2(atan(vR.x,vR.z-.04)*95.,vR.y*150.);
    float hb=hn(vec2(hc.x*3.2,hc.y*.55))*.6+hn(hc*vec2(6.,1.3))*.4; pl=smoothstep(.3,1.05,pl*(.45+1.05*hb)); diffuseColor.rgb=mix(diffuseColor.rgb,cP*(.55+.9*hb),pl*.96*clamp(max(pB.x,max(pB.y,max(pB.z,pB.w))),0.,1.));
    diffuseColor.rgb=mix(diffuseColor.rgb,c,s); }
#endif`;
class Rider {
  constructor(cfg) { this.g = new THREE.Group(); this.board = new THREE.Group(); this.body = new THREE.Group(); this.g.add(this.board, this.body);
    this.bones = D.bones.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; }); this.sk = new THREE.Skeleton(this.bones, this.bones.map(() => new THREE.Matrix4()));
    this.U = { sL: { value: V() }, sC: { value: 0 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, chY: { value: 1.3 }, pB: { value: new THREE.Vector4() }, cP: { value: new THREE.Color() }, nk: { value: new THREE.Vector2() } };
    this.p = { c: .4, l: 0, a: 0, g: 0, tu: 0, es: 0, tw: 0, st: 0, w: 0, f: 0, nr: 0, cv: 0, lv: 0, hs: 0, ce: 0, pa: 0 }; this.cvB = document.createElement('canvas'); this.cvC = document.createElement('canvas'); this.t = 0; this.set(cfg); }
  skin(g, m) { const s = new THREE.SkinnedMesh(g, m); s.bindMode = 'detached'; s.bind(this.sk, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; this.body.add(s); return s; }
  set(cfg) {
    const c = this.cfg = Object.assign({}, DEF, cfg), sx = c.cuerpo ? 'F' : 'M'; for (const k in OPT) if (!(c[k] >= 0 && c[k] < OPT[k].length)) c[k] = DEF[k];
    for (const G of [this.body, this.board]) while (G.children.length) { const o = G.children[0]; G.remove(o); o.geometry && o.geometry.dispose(); }
    const lin = x => new THREE.Color(x).convertSRGBToLinear(), [race, r, gg, bb] = c.piel === 3 && c.edad ? ['caucasian', .62, .48, .39] : PIEL[c.piel], U = this.U;
    const mc = { viejo: [0, .4, .8][c.edad] }; if (c.fisico) mc[['', 'musculo', 'flaco', 'gordo'][c.fisico]] = [0, .9, .8, .55][c.fisico]; if (race !== 'caucasian') mc[race === 'asian' ? 'asiatico' : 'africano'] = .7; else mc.caucasico = .6;
    const P = forma(sx, mc, c.f, c.alto), N = normales(P, IX, NV, VI);
    // articulaciones en reposo, medidas sobre el cuerpo ya formado
    const J = l => { const v = V(); for (const i of l) v.add(V(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); return v.divideScalar(l.length); }; this.R = {}; for (const k in D.bn) this.R[k] = { h: J(D.bn[k][0]), t: J(D.bn[k][1]) };
    const rp = c.traje > 4 ? RK[c.traje - 5] : null, tj = rp ? 4 : c.cuerpo && c.traje === 4 ? 2 : c.traje;
    U.sL.value.set(...[[.965, .93, .35], [.27, .2, .3], [.27, .1, .0], [.965, .1, .0], [-1, -1, -1]][tj]); U.sC.value = c.corte; U.c1.value.copy(lin(c.c1)); U.c2.value.copy(lin(c.c2)); U.chY.value = this.R.chest.h.y + .02; U.nk.value.set(this.R.neck.h.y + .012, this.R.neck.h.z);
    const ba = c.cuerpo ? 0 : c.barba; U.pB.value.set([0, .5, 0, 0, 1.15][ba], [0, .5, 1.2, 1.1, 1.1][ba], [0, .5, 0, 1.15, 1.15][ba], c.pelo === 12 ? 0 : c.pelo === 9 ? .62 : .8); U.cP.value.copy(lin(c.cPelo)).multiplyScalar(.75);
    const ed = c.edad === 1 && !c.cuerpo && race !== 'asian' ? 'middleage' : c.edad ? 'old' : 'young', sk = tex(`skin_${ed}_${race}_${sx}`);
    const m = new THREE.MeshPhysicalMaterial({ map: sk, bumpMap: sk, bumpScale: .0016, color: new THREE.Color(r, gg, bb), roughness: .56, clearcoat: .12, clearcoatRoughness: .42, skinning: true });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec3 zona;attribute vec4 pel;uniform vec3 sL;uniform vec2 nk;uniform vec4 pB;varying vec3 vZ;varying vec4 vR,vP;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vZ=zona*2.5-1.; vZ.z=(position.y-nk.x+(position.z-nk.y)*.4)/.1; vP=pel; vR=vec4(position,min(abs(position.z-(position.y>.95?-.012:-.02))-.022,1.)); transformed+=normal*.0045*step(vZ.x,sL.x)*step(vZ.y,sL.y)*step(vZ.z,sL.z); transformed+=normal*.0055*max(0.,max(max(pel.x*pB.x,pel.y*pB.y),pel.z*pB.z)-.55);`);
      s.fragmentShader = CAB + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + SUIT)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.62,vSuit);')
        .replace('vec3 outgoingLight =', 'reflectedLight.indirectDiffuse*=mix(vec3(1.22,1.02,.97),vec3(1.),vSuit);\nvec3 outgoingLight ='); };
    m.customProgramCacheKey = () => 'cuerpo3';
    let ix = IX; if (rp) { const x = new Uint8Array(NV); for (const i of bin(D.ropa[rp].x, Uint16Array)) x[i] = 1; const a = []; for (let i = 0; i < IX.length; i += 3) if (!(x[VI[IX[i]]] && x[VI[IX[i + 1]]] && x[VI[IX[i + 2]]])) a.push(IX[i], IX[i + 1], IX[i + 2]); ix = new Uint16Array(a); }
    const bg = mk(pick3(P, VI), pick3(N, VI), me('uv', () => bin(D.uv, Uint16Array)), ix, me('si', () => bin(D.si, Uint8Array)), me('sw', () => bin(D.sw, Uint8Array)));
    bg.setAttribute('zona', new BA(me('z' + sx, () => bin(D.body[sx].z, Uint8Array)), 3, true)); bg.setAttribute('pel', new BA(me('pel', () => bin(D.pel, Uint8Array)), 4, true)); this.skin(bg, m);
    if (rp) { const w = D.ropa[rp], t = tex('ropa_' + rp); this.skin(ajuste(rp, w, P, 1), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .003, color: lin(c.c1), roughness: .72, side: THREE.DoubleSide, alphaTest: w.a ? .5 : 0, skinning: true })); }
    else if (tj >= 2) { cloth(this.cvC, c.tela, c.c3, c.c4); const t = new THREE.CanvasTexture(this.cvC); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; this.skin(bermuda(sx, P, N, this.R.thighL.h.y), new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: THREE.DoubleSide, skinning: true })); }
    this.head = new THREE.Group(); this.head.matrixAutoUpdate = false; this.body.add(this.head);
    const add = (k, d, mt, sh) => { const o = new THREE.Mesh(ajuste(k, d, P), mt); o.frustumCulled = false; o.castShadow = !!sh; o.receiveShadow = true; this.head.add(o); return o; };
    add('ojos', D.ojos, new THREE.MeshPhysicalMaterial({ map: tex('eyes_' + EK[c.ojo]), roughness: .12, clearcoat: 1, clearcoatRoughness: .03, transparent: true }));
    const pf = (k, d, t, col) => add(k, d, new THREE.MeshStandardMaterial({ map: tex(t), color: col, roughness: .8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: 2 }));
    pf('ceja' + sx, D['ceja' + sx], 'brow' + sx, lin(c.cPelo).multiplyScalar(.6)); pf('pest', D.pest, 'lash', new THREE.Color(.05, .035, .03));
    let ala = 9; if (c.gorro) { const g = add('fed', D.fedora, new THREE.MeshStandardMaterial({ map: tex('ropa_fedora'), color: lin(c.c1), roughness: .8, side: 2 }), 1).geometry; g.computeBoundingBox(); ala = g.boundingBox.min.y + .035; }
    const hk = HK[c.pelo]; if (hk) { const col = lin(c.cPelo).multiplyScalar(1.35), ht = tex('hair_' + hk), o = add('h' + hk, D.hair[hk], new THREE.MeshStandardMaterial({ map: ht, bumpMap: ht, bumpScale: .0008, color: col, roughness: .62, alphaTest: .5, side: THREE.DoubleSide }), 1), o2 = new THREE.Mesh(o.geometry, o.material.clone()); Object.assign(o2.material, { alphaTest: .03, transparent: true, depthWrite: false }); o2.frustumCulled = false; o2.renderOrder = 2; this.head.add(o2);
      const hy = this.R.head.h.y; for (const mt of [o.material, o2.material]) { mt.customProgramCacheKey = () => 'pelo' + hy.toFixed(3) + ala.toFixed(3); mt.onBeforeCompile = s => { s.uniforms.tt = this.tt; s.vertexShader = 'uniform float tt;varying float vHy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHy=position.y;float q=smoothstep(' + (hy + .06).toFixed(3) + ',' + (hy - .16).toFixed(3) + ',position.y);transformed.xz+=q*vec2(sin(tt*7.+position.y*19.),cos(tt*6.+position.y*15.))*.014;'); s.fragmentShader = 'varying float vHy;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if(vHy>' + ala.toFixed(3) + ')discard;\n#include <map_fragment>'); }; } }
    // tabla
    const B = this.S = SH[c.tabla]; art(this.cvB, c); const bt = new THREE.CanvasTexture(this.cvB); bt.encoding = THREE.sRGBEncoding; bt.anisotropy = aniso; const bm = new THREE.Mesh(boardGeo(B), new THREE.MeshPhysicalMaterial({ map: bt, roughness: .34, clearcoat: .9, clearcoatRoughness: .08 })); this.board.add(bm);
    const pm = new THREE.MeshStandardMaterial({ color: new THREE.Color(c.quilla).convertSRGBToLinear(), roughness: .85 }); if (c.tabla !== 2) this.board.add(new THREE.Mesh(padGeo(B), pm));
    const fm = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c.quilla).convertSRGBToLinear(), roughness: .25, clearcoat: 1, side: THREE.DoubleSide });
    B.f.forEach(([s, z, h]) => { const f = new THREE.Mesh(finGeo(h), fm); f.position.set(bx(B, s), rk(B, s) - th(B, s) * .4, z); f.rotation.set(-Math.sign(z) * .1, -Math.sign(z) * -.05, 0); this.board.add(f); });
    this.lg = new THREE.BufferGeometry(); this.lp = new Float32Array(20 * 5 * 3); this.lg.setAttribute('position', new THREE.BufferAttribute(this.lp, 3)); const li = []; for (let i = 0; i < 19; i++) for (let j = 0; j < 5; j++) { const a = i * 5 + j, d = i * 5 + (j + 1) % 5; li.push(a, d, a + 5, d, d + 5, a + 5); } this.lg.setIndex(li); this.lg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(300).fill(.577), 3));
    const lm = new THREE.Mesh(this.lg, new THREE.MeshStandardMaterial({ color: new THREE.Color(c.t3).convertSRGBToLinear(), roughness: .4, side: 2 })); lm.frustumCulled = false; this.body.add(lm); this.lm = lm;
    this.board.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    this.len = {}; for (const s of ['L', 'R']) { const R = this.R, d = (a, b) => R[a + s].h.distanceTo(R[b + s].h); this.len[s] = { t: d('thigh', 'shin'), s: d('shin', 'foot'), u: d('uarm', 'farm'), f: d('farm', 'hand') }; }
    this.mh = this.R.thighL.h.clone().add(this.R.thighR.h).multiplyScalar(.5);
  }
  /* Estado: c agache, l giro, air, g/gt agarre, tube, hand mano en pared, dx sentido de marcha (±1), ws lado de la ola, up vector vertical local */
  golpe(v) { this.p.cv += v; }
  pose(s, dt) {
    const P = this.p, k = 1 - Math.exp(-dt * (s.fast || 9)); this.t += dt; this.tt.value += dt; const T = this.t;
    for (let i = 0, n = Math.max(1, Math.ceil(Math.min(dt, .12) / .015)), e = Math.min(dt, .12) / n; i < n; i++) { P.cv += ((s.c - P.c) * 130 - P.cv * 15) * e; P.c += P.cv * e; P.lv += ((s.l - P.l) * 95 - P.lv * 13) * e; P.l += P.lv * e; } P.c = clp(P.c, -.05, 1.08); P.hs += ((s.hs ? 1 : 0) - P.hs) * k * .8; P.ce += ((s.cel ? 1 : 0) - P.ce) * k; P.pa += ((s.pared ? 1 : 0) - P.pa) * k; P.a += ((s.air ? 1 : 0) - P.a) * k; P.g += ((s.g ? 1 : 0) - P.g) * Math.min(1, k * 1.3); P.tu += ((s.tube ? 1 : 0) - P.tu) * k; P.f += ((s.wipe ? 1 : 0) - P.f) * k; P.es += ((s.est ? 1 : 0) - P.es) * k; P.st += ((s.idle ? 1 : 0) - P.st) * k; P.tw += ((s.spin || 0) - P.tw) * k; P.nr += ((s.nar ? 1 : 0) - P.nr) * k * .35;
    const { c, l, a, g, tu, f, st } = P, dx = this.dx = (this.dx || 1) + (s.dx - (this.dx || 1)) * k, cz = this.cfg.postura ? -1 : 1, X = V(1, 0, 0), Z = V(0, 0, cz), Yv = V(0, 1, 0), tr = V(dx, 0, 0), B = this.S;
    const u = Yv.clone().addScaledVector(s.up || Yv, (1 - a) * .8).normalize(); if (u.y < .5) { u.y = .5; u.normalize(); }
    u.addScaledVector(V(0, 0, 1), l * .16 * (1 - a)).normalize();
    const fr = (fw, up) => { const lf = V().crossVectors(up, fw).normalize(), f2 = V().crossVectors(lf, up).normalize(), m = new THREE.Matrix4().makeBasis(lf, up, f2); return Q4().setFromRotationMatrix(m); };
    const dirv = y => Z.clone().multiplyScalar(Math.cos(y)).addScaledVector(X, Math.sin(y) * dx);
    const tors = (yaw, pit) => { const fw = dirv(yaw), up = u.clone().multiplyScalar(Math.cos(pit)).addScaledVector(fw, Math.sin(pit)).normalize(); return fr(fw, up); };
    const br = Math.sin(T * 1.7) * .012, tz = l * cz * .35;
    const qp = tors(mix(.45, .2, g) + tz + P.tw * .2, mix(.18, .62, c) + tu * .1), qc = tors(mix(.85, .35, g) + tz * 1.8 + P.tw * .5, mix(.2, .95, c) + g * .2 - tu * .12 + br), qh = tors(mix(1.22, .8, g) + tz * 1.5 + P.tw * .95, mix(.02, .22, c) + g * .25);
    const R = this.R, pos = {}, rot = {}, set = (n, p, q) => { pos[n] = p; rot[n] = q; }, fk = (par, n) => pos[par].clone().add(R[n].h.clone().sub(R[par].h).applyQuaternion(rot[par]));
    const legL = this.len.L.t + this.len.L.s, sole = R.footL.h.y, hgt = mix(legL * .93, legL * .46, c) + br * .3;
    const deck = s2 => deckY(B, s2, 0), nx = P.nr * ((1 - CEN) * B.L * .86 - .3), fs = [.335 + nx, -.4 + nx * 1.18], mid = u.clone().multiplyScalar(hgt + sole).add(V(-.03, deck(.43), 0)).addScaledVector(Z, -.24 * c - .02).addScaledVector(V(0, 0, 1), l * .12).addScaledVector(X, dx * (.03 - .05 * tu) + nx * 1.08);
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
      h.addScaledVector(u, clp(P.cv, -6, 6) * (front ? .035 : .045)).addScaledVector(X, -lead * clp(P.lv, -6, 6) * (front ? .02 : -.03));
      if (P.pa > .01 && !front) h.lerp(V(-.25 * lead, .25, (s.ws || 1) * .75), P.pa);
      if (st > .01) h.lerp(sh.clone().addScaledVector(u, -al * .9).addScaledVector(X, sg * .2).addScaledVector(Z, .1), st);
      if (tu > .01) h.lerp(front ? sh.clone().addScaledVector(X, lead * al * .8).addScaledVector(u, -al * .3).addScaledVector(Z, .1) : sh.clone().addScaledVector(V(0, 0, 1), s.ws * al * (.8 + .1 * (s.hand ? 1 : 0))).addScaledVector(X, -lead * al * .25).addScaledVector(u, -al * (s.hand ? .3 : .05)), tu);
      if (P.es > .01) h.lerp(sh.clone().addScaledVector(u, al * (front ? .8 : .72)).addScaledVector(X, (front ? .3 : -.42) * lead * al).addScaledVector(Z, .08), P.es);
      if (P.ce > .01) h.lerp(sh.clone().addScaledVector(u, al * (.86 + .08 * Math.sin(T * 14))).addScaledVector(X, sg * .3 * al), P.ce);
      const gt = s.gt || 0, mine = gt === 4 ? true : gt === 5 ? false : gt === 1 || gt === 3 || gt === 7 ? front : !front; if (g > .01) { if (mine) { const gx = (gt === 4 ? (front ? .3 : -.34) : [.04, .52, -.62, -.1, 0, 0, .16, .72][gt]) * lead, gs = clp(CEN + gx / B.L, .05, .95), sd = gt === 3 || gt === 6 ? -cz : cz; h.lerp(V(gx, deck(gs) - .02, sd * (hw(B, gs) + .015)), g); } else h.lerp(sh.clone().addScaledVector(X, (front ? 1 : -1) * lead * al * (gt === 5 ? .97 : .5)).addScaledVector(u, al * (gt === 5 ? .12 : .72)).addScaledVector(Z, -al * .1), g); }
      if (f > .02) h.lerp(sh.clone().add(V(sg * .3 + .2 * Math.sin(T * 11 + sg), .35 * Math.cos(T * 9 + sg * 3), .25 * Math.sin(T * 10))), f);
      if (P.hs > .01) h.lerp(V(pos.chest.x + (front ? .2 : -.2) * lead, pos.chest.y + al * .92, pos.chest.z * .35), P.hs);
      const ad = V().subVectors(h, sh).normalize(), rest = R['uarm' + s2].t.clone().sub(R['uarm' + s2].h).normalize().applyQuaternion(qc), sw = Q4().setFromUnitVectors(rest, ad); cq.premultiply(Q4().slerp(sw, .28)); set('clav' + s2, sh0, cq); const sj = fk('clav' + s2, 'uarm' + s2);
      const ep = u.clone().multiplyScalar(-1).addScaledVector(dirv(.6), -.55).addScaledVector(X, sg * .25), e = ik(sj, h, n.u, n.f, ep); lim('uarm' + s2, sj, V().subVectors(e.m, sj), e.p, V(0, -.25, -1)); lim('farm' + s2, e.m, V().subVectors(e.e, e.m), e.p, V(0, -.25, -1));
      set('hand' + s2, e.e, rot['farm' + s2]); const rf = rot['farm' + s2], hd = R['hand' + s2].t.clone().sub(R['hand' + s2].h).normalize(), ax = V().crossVectors(hd, V(0, -1, 0)).normalize(), cu1 = mix(.32, 1.05, mine ? g : 0) + .05 * Math.sin(T * 3 + sg), bend = v => rf.clone().multiply(Q4().setFromAxisAngle(ax, v));
      set('fa' + s2, fk('hand' + s2, 'fa' + s2), bend(cu1)); set('fb' + s2, fk('fa' + s2, 'fb' + s2), bend(cu1 * 2)); set('th' + s2, fk('hand' + s2, 'th' + s2), bend(cu1 * .4));
    }
    const m = this.m || (this.m = new THREE.Matrix4()), one = V(1, 1, 1); for (const n in pos) { const M = this.bones[BN[n]].matrixWorld; M.compose(pos[n], rot[n], one); M.multiply(m.makeTranslation(-R[n].h.x, -R[n].h.y, -R[n].h.z)); } this.sk.update(); this.head.matrix.copy(this.bones[BN.head].matrixWorld); this.head.matrixWorldNeedsUpdate = true;
    // parado de manos: el cuerpo se invierte sobre los brazos
    { const w = P.hs * P.hs * (3 - 2 * P.hs), y = pos.chest.y + (this.len.L.u + this.len.L.f) * .92 + .15; this.body.rotation.z = Math.PI * w; this.body.position.set(0, y * w, 0); this.lm.visible = P.hs < .05; }
    // correa de tobillo
    const A = V(bx(B, .035) + B.nk, deck(.035) + .01, 0), C = back.clone().add(V(0, .03, 0)), pt = t => A.clone().lerp(C, t).add(V(-.22 * Math.sin(Math.PI * t) * 1, .05 * Math.sin(Math.PI * t) + .012 * Math.sin(t * 9 + T * 8), .16 * Math.sin(Math.PI * t) * Math.cos(T * 2)));
    for (let i = 0; i < 20; i++) { const p = pt(i / 19); for (let j = 0; j < 5; j++) { const w = j * 1.2566; this.lp.set([p.x + Math.cos(w) * .0045, p.y + Math.sin(w) * .0045, p.z + Math.sin(w + 1) * .003], (i * 5 + j) * 3); } } this.lg.attributes.position.needsUpdate = true;
  }
}
Rider.prototype.tt = { value: 0 };
return { Rider, OPT, DEF, TABLA, PIEL, CARA, ELENCO, aniso: n => aniso = n };
})();
