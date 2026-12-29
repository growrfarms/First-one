'use strict';
/* Carreteras de downhill, sin dibujo: se puede probar sin 3D. Los lugares existen; los recorridos son inventados.
   s: metros recorridos; u: metros a la derecha del eje; k: curvatura, positiva a la derecha; a: rumbo, 0 hacia +x */
const RUTAS = (() => {
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  /* n nombre, m zona, t texto, pal luz, cor cordillera nevada al fondo, inc pendiente media, hor proporción de horquillas, R radio menor, veg vegetación, col hierba, tierra y roca, al relieve, lin color de la línea central */
  const L = [
    ['Abra Málaga', 'peru', 'Paso del Cusco, entre Ollantaytambo y la selva', 'Mañana', 1, .125, .5, 19, 'puna', ['#8f8a45', '#8a6a4a', '#6a5e54'], 1, '#f2b51e'],
    ['Punta Callán', 'peru', 'De la Cordillera Negra a Huaraz', 'Atardecer', 1, .12, .42, 21, 'puna', ['#a08c48', '#94694a', '#6b5a50'], .9, '#f2b51e'],
    ['Ticlio', 'peru', 'Lo más alto de la Carretera Central', 'Día', 1, .115, .3, 24, 'piedra', ['#7f7a56', '#8b5d49', '#7a5a50'], 1.1, '#f2b51e'],
    ['Pasamayo', 'peru', 'El serpentín sobre el mar, al norte de Lima', 'Día', 0, .1, .1, 34, 'arena', ['#c9a877', '#c2a071', '#a58a68'], 1.1, '#f2b51e'],
    ['Costa Verde', 'peru', 'Los acantilados de Lima', 'Atardecer', 0, .095, .16, 28, 'costa', ['#6f8443', '#a98e6b', '#9b866c'], .6, '#f2b51e'],
    ['Carpish', 'peru', 'Bosque de neblina de Huánuco', 'Nevada', 0, .12, .4, 20, 'selva', ['#3f6a2c', '#7a4f36', '#4f4c42'], 1, '#f2b51e'],
    ['Stelvio', 'mundo', 'Las horquillas de los Alpes italianos', 'Mañana', 1, .125, .72, 17, 'alpes', ['#5f7a36', '#7d6a52', '#77736e'], 1.1, '#f1efe8'],
    ['Trollstigen', 'mundo', 'La escalera de los trolls, en Noruega', 'Día', 1, .13, .6, 18, 'alpes', ['#58733b', '#6c6254', '#5e6264'], 1.2, '#f1efe8'],
    ['Transfăgărășan', 'mundo', 'Cruza los Cárpatos de Rumanía', 'Atardecer', 1, .115, .46, 20, 'alpes', ['#6b7a38', '#7d664c', '#6a6864'], 1, '#f1efe8'],
    ['Teutônia', 'mundo', 'Una bajada muy rápida del sur de Brasil', 'Día', 0, .14, 0, 60, 'selva', ['#4f7a2e', '#a2583a', '#6d5648'], .6, '#f2b51e'],
    ['Maryhill', 'mundo', 'Los lazos de Maryhill, en Washington', 'Atardecer', 0, .1, .4, 24, 'pasto', ['#b09a55', '#9a7a55', '#6f6458'], .5, '#f2b51e'],
    ['Tianmen', 'mundo', 'La subida de las 99 curvas, en China', 'Nevada', 0, .135, .75, 16, 'selva', ['#46702f', '#80644a', '#7b7a72'], 1.3, '#f2b51e']
  ].map((a, i) => ({ n: a[0], m: a[1], t: a[2], pal: a[3], cor: a[4], inc: a[5], hor: a[6], R: a[7], veg: a[8], col: a[9], al: a[10], lin: a[11], s: 23 + i * 31 }));
  const TIPOS = {
    carrera: { n: 'Carrera', d: 'Seis corredores', L: 2600 }, elim: { n: 'Eliminación', d: 'Cada 14 s cae el último', L: 2600 },
    crono: { n: 'Contrarreloj', d: 'Contra tu fantasma', L: 2600 }, kilo: { n: 'Kilómetro lanzado', d: 'Solo velocidad', L: 1500 }
  };
  const W = 5, LIM = 1.5, PRE = 60, COLA = 320, G = 9.81 * 2.3; // medio ancho, tierra hasta la baranda, tramos antes y después, gravedad de arcade
  const FIS = { rod: .25, pie: .00235, aer: .0015, agarre: 11.5, derrape: 21 };
  const tab = new Float32Array(65536); { let q = 987; for (let i = 0; i < 65536; i++) { q = Math.imul(q ^ q >>> 15, 2246822519) + 0x9e37 | 0; tab[i] = (q >>> 8 & 0xffff) / 65536; } }
  const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const h = (u, v) => tab[(u * 131 + v * 977) & 65535]; return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b); };
  const fb = (x, z, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vn(x, z); x = x * 2.03 + 17; z = z * 2.03 + 9; a *= .5; } return s / (1 - Math.pow(.5, o)); };

  function traza(tipo, m) {
    const kilo = tipo === 'kilo', Lx = kilo ? TIPOS.kilo.L : 2600, n = Lx + PRE + COLA + 2; let sd = m.s * 7919 + (kilo ? 5 : 0) | 0; const rs = () => { sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e37 | 0; return (sd >>> 8 & 0xffff) / 65536; }, ra = (a, b) => a + rs() * (b - a); for (let i = 0; i < 9; i++) rs();
    const K0 = new Float32Array(n), K = new Float32Array(n), A = new Float32Array(n), X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n), Gr = new Float32Array(n), B = new Float32Array(n), CU = [];
    // rectas y curvas; el rumbo se mantiene a menos de 85 grados del sentido general para que la ruta no se cruce
    let s = PRE + (kilo ? 90 : 130), a = 0, lado = rs() < .5 ? 1 : -1; const mx = 1.46, fin = PRE + Lx - (kilo ? 260 : 90);
    while (s < fin) {
      const hq = !kilo && rs() < m.hor; let R, ob; if (hq) { ob = -Math.sign(a || lado) * ra(1.15, mx); if (Math.abs(a) < .6) ob = lado * ra(1, mx); R = m.R * ra(1, 1.3); } else { R = kilo ? ra(170, 320) : Math.max(m.R * 1.9, ra(44, 120)); ob = cl(-Math.sign(a || lado) * ra(.05, kilo ? .35 : .95), -mx, mx); }
      const d = ob - a, sg = Math.sign(d) || 1, th = Math.abs(d); if (th < .12) { a = a; s += 20; lado = -lado; continue; } const l = Math.max(12, th * R), e = Math.round(s + l); if (e > fin + 40) break;
      for (let i = Math.round(s); i < e; i++) K0[i] = d / (e - Math.round(s)); if (l > 14 && R < 110) CU.push({ a: Math.round(s) - PRE, b: e - PRE, k: sg / R, R, hq: R < 34 ? 1 : 0 }); a = ob; lado = -lado; s = e + (hq ? ra(55, 130) : ra(30, kilo ? 160 : 150));
    }
    const q = 9; { let c = 0; for (let i = 0; i < n; i++) { c = 0; let w = 0; for (let j = -q; j <= q; j++) { const f = q + 1 - Math.abs(j); c += f * (K0[i + j] || 0); w += f; } K[i] = c / w; } }
    const inc = kilo ? .165 : m.inc, f1 = rs() * 90; for (let i = 0; i < n; i++) { const x = i - PRE; Gr[i] = Math.max(.05, inc * (.72 + .56 * fb(x / 170 + f1, 4.4, 2)) * (1 - .22 * cl(Math.abs(K[i]) * 28))) * mix(.35, 1, sst(-30, 60, x)) * mix(1, -.12, sst(Lx + 30, Lx + 130, x)); B[i] = cl(K[i] * 2.6, -.1, .1); }
    a = 0; let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { X[i] = x; Y[i] = y; Z[i] = z; A[i] = a; const am = a + K[i] / 2; x += Math.cos(am); z += Math.sin(am); y -= Gr[i]; a += K[i]; }
    const x0 = X[PRE], y0 = Y[PRE], z0 = Z[PRE]; for (let i = 0; i < n; i++) { X[i] -= x0; Y[i] -= y0; Z[i] -= z0; }
    const it = (T, s) => { const i = cl(s + PRE, 0, n - 1.001), j = Math.floor(i); return T[j] + (T[j + 1] - T[j]) * (i - j); };
    const en = (s, o = {}) => { o.x = it(X, s); o.y = it(Y, s); o.z = it(Z, s); o.a = it(A, s); o.k = it(K, s); o.g = it(Gr, s); o.b = it(B, s); return o; };
    const pos = (s, u, o = {}) => { en(s, o); const c = Math.cos(o.a), d = Math.sin(o.a); o.x += -d * u; o.z += c * u; o.y -= u * o.b; return o; };
    // velocidad ideal: límite de cada curva con derrape y frenado anticipado; tiempo de referencia
    const VM = new Float32Array(n).fill(99); for (let i = 0; i < n; i++) VM[i] = Math.min(70, Math.sqrt(FIS.derrape * .96 / Math.max(1e-4, Math.abs(K[i])))); for (let i = n - 2; i >= 0; i--) VM[i] = Math.min(VM[i], Math.sqrt(VM[i + 1] ** 2 + 2 * 6.4));
    let ref = 0, vf = 0; { let v = 3, s = 0; while (s < Lx && ref < 400) { v = Math.min(it(VM, s), v + ((G * it(Gr, s) - FIS.rod - FIS.aer * v * v) + (v < 12 ? 3 : 0)) * .02); s += v * .02; ref += .02; } vf = v; }
    // relieve: cerca, el promedio de la ruta; lejos, ladera hacia un lado y valle hacia el otro
    const PC = [], CE = {}, cla = (x, z) => Math.floor(x / 24) + ',' + Math.floor(z / 24), sm = m.s % 2 ? 1 : -1; for (let i = 0; i < n; i += 36) PC.push([X[i], Y[i], Z[i]]); for (let i = 0; i < n; i += 3) (CE[cla(X[i], Z[i])] = CE[cla(X[i], Z[i])] || []).push(i);
    const cerca = { d: 999, i: 0 }; // punto de la ruta más próximo, hasta 48 m
    function busca(x, z) { cerca.d = 999; const a = Math.floor(x / 24), b = Math.floor(z / 24); for (let p = -2; p < 3; p++) for (let r = -2; r < 3; r++) { const l = CE[(a + p) + ',' + (b + r)]; if (l) for (const i of l) { const d = Math.hypot(X[i] - x, Z[i] - z); if (d < cerca.d) { cerca.d = d; cerca.i = i; } } } return cerca; }
    function alto(x, z) {
      let w = 0, y = 0, zz = 0, mi = 1e9; for (const p of PC) { const d = (p[0] - x) ** 2 + (p[2] - z) ** 2, q = 1 / (d + 500) ** 2; w += q; y += q * p[1]; zz += q * p[2]; if (d < mi) mi = d; } y /= w; zz /= w; const rel = (z - zz) * sm, r = 1 - Math.abs(fb(x / 130 + m.s, z / 130, 4) * 2 - 1); const le = y + m.al * (rel > 0 ? rel * .42 : rel * .5) + m.al * r * r * 58 * sst(20, 260, Math.sqrt(mi)) + (fb(x / 30, z / 30, 3) - .5) * 9;
      const c = busca(x, z), d = c.d; if (d > 47) return le; let ww = 0, yy = 0; const a = Math.floor(x / 24), b = Math.floor(z / 24); for (let p = -2; p < 3; p++) for (let r = -2; r < 3; r++) { const l = CE[(a + p) + ',' + (b + r)]; if (l) for (const i of l) { const q = 1 / (Math.max(0, Math.hypot(X[i] - x, Z[i] - z) - 6) ** 2 + 3) ** 2; ww += q; yy += q * Y[i]; } } yy /= ww;
      const i = c.i, u = (x - X[i]) * -Math.sin(A[i]) + (z - Z[i]) * Math.cos(A[i]), f = (x - X[i]) * Math.cos(A[i]) + (z - Z[i]) * Math.sin(A[i]), pl = Y[i] - f * Gr[i] - cl(u, -8, 8) * B[i]; const nz = (fb(x / 17, z / 17, 3) - .5) * 5 * sst(9, 26, d);
      return mix(mix(pl - .35, yy + nz, sst(W + 3, W + 11, d)), le, sst(12, 47, d));
    }
    return { tipo, m, L: Lx, n, PRE, W, LIM, X, Y, Z, A, K, Gr, B, VM, CU, ref, vf, en, pos, it, alto, busca, vm: s => it(VM, s), kk: s => it(K, s), sm };
  }
  return { L, TIPOS, FIS, G, W, LIM, traza, vn, fb };
})();
if (typeof module !== 'undefined') module.exports = RUTAS;
