'use strict';
/* Rutas de vuelo en wingsuit, sin dibujo: se pueden probar sin 3D. Los lugares existen; los recorridos son inventados.
   s: metros de avance en horizontal; u: metros a la derecha del eje; h: metros sobre el eje de vuelo; a: rumbo; g: caída por metro */
const VUELOS = (() => {
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, { fb } = MONTES;
  /* n nombre, m zona, t texto, pal luz, arb árbol, col suelo, tierra y roca, nev altura relativa de la nieve (9: no hay), mez mezcla de tramos, inc caída, mat planta baja */
  const L = [
    ['La Esfinge', 'peru', 'Pared de granito en la Cordillera Blanca, Áncash', 'Mañana', 'pino', ['#7d7a3e', '#80664a', '#a59a8e'], 150, { canon: 3, bosque: 1, agujas: 2, cueva: 1, rajas: 2, filo: 1 }, .47, 'ichu'],
    ['Cañón del Colca', 'peru', 'Uno de los cañones más profundos del mundo, Arequipa', 'Día', '', ['#a08a4c', '#9a7350', '#8d6a52'], 9e3, { canon: 5, bosque: 0, agujas: 2, cueva: 2, rajas: 3, filo: 1 }, .45, 'ichu'],
    ['Huayhuash', 'peru', 'Agujas de hielo y roca entre Huánuco, Lima y Áncash', 'Atardecer', '', ['#8d874e', '#6f5d50', '#5f5a5c'], 40, { canon: 2, bosque: 0, agujas: 5, cueva: 1, rajas: 2, filo: 2 }, .5, 'ichu'],
    ['Gocta', 'peru', 'Los farallones de la catarata, en la selva de Amazonas', 'Nevada', 'selva', ['#3d6a2a', '#74503a', '#8c7a62'], 9e3, { canon: 2, bosque: 5, agujas: 1, cueva: 2, rajas: 1, filo: 1 }, .46, 'helecho'],
    ['Lauterbrunnen', 'mundo', 'El valle de las setenta y dos cascadas, en Suiza', 'Mañana', 'pino', ['#5c7a34', '#77644c', '#8d8a86'], 170, { canon: 2, bosque: 5, agujas: 1, cueva: 1, rajas: 1, filo: 2 }, .44, 'pasto'],
    ['Trollveggen', 'mundo', 'La pared de los trolls, en Noruega', 'Nevada', 'pino', ['#5a6e3c', '#655c50', '#54565a'], 120, { canon: 3, bosque: 2, agujas: 4, cueva: 1, rajas: 2, filo: 1 }, .52, 'pasto'],
    ['Tianmen', 'mundo', 'La puerta del cielo: un arco natural en lo alto de China', 'Nevada', 'selva', ['#446e2e', '#7b6248', '#948b7c'], 9e3, { canon: 1, bosque: 2, agujas: 5, cueva: 4, rajas: 1, filo: 0 }, .48, 'helecho'],
    ['Moab', 'mundo', 'Torres y arcos de arenisca roja, en Utah', 'Atardecer', '', ['#b59a7c', '#a67c60', '#a06a4e'], 9e3, { canon: 3, bosque: 0, agujas: 4, cueva: 2, rajas: 3, filo: 1 }, .43, 'mata']
  ].map((a, i) => ({ n: a[0], m: a[1], t: a[2], pal: a[3], arb: a[4], col: a[5], nev: a[6], mez: a[7], inc: a[8], mat: a[9], s: 31 + i * 37 }));
  const TIPOS = { carrera: { n: 'Carrera', d: 'Seis voladores', L: 3000 }, crono: { n: 'Contrarreloj', d: 'Contra tu fantasma', L: 3000 }, rasante: { n: 'Rasante', d: 'Puntos por pasar cerca', L: 3000 }, vida: { n: 'Una vida', d: 'Hasta que te estrelles', L: 7000 } };
  const ROCA = 172, PRE = 90, COLA = 620, G = 23.5, FIS = { kd: .00255, psi: .78, sube: .55, baja: .7, r: .8 };
  const vTer = (g, k = 1) => Math.sqrt(G * Math.sin(Math.atan(g)) / (FIS.kd * k));
  const perf = (o, y) => o.k === 2 ? o.r * cl(1 - (y / o.H) ** 1.2 * .8, .06) : o.k === 1 ? o.r * (1.25 - .25 * cl(y / (o.H * .12)) - .82 * (y / o.H) ** 2.2) : 0; // radio de una aguja o de una estalactita

  function traza(tipo, m) {
    const Lx = TIPOS[tipo === 'vida' ? 'vida' : 'carrera'].L, n = Lx + PRE + COLA + 2; let sd = m.s * 6151 + (tipo === 'vida' ? 77 : 0) | 0; const rs = () => { sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e37 | 0; return (sd >>> 8 & 0xffff) / 65536; }, ra = (a, b) => a + rs() * (b - a); for (let i = 0; i < 9; i++) rs();
    const F = () => new Float32Array(n), K0 = F(), K = F(), A = F(), X = F(), Y = F(), Z = F(), Gr = F(), W = F(), Cl = F(), H0 = F(), H1 = F(), LU = F(), LH = F(), SE = [], HU = [], OB = [], PT = [];
    /* Tramos en secuencia */
    const mz = Object.keys(m.mez).filter(k => m.mez[k]), pri = mz.map(k => [rs() / m.mez[k], k]).sort((a, b) => a[0] - b[0]).map(x => x[1]), tot = mz.reduce((a, k) => a + m.mez[k], 0), sac = ult => { if (pri.length) return pri.shift(); for (;;) { let x = rs() * tot; for (const k of mz) if ((x -= m.mez[k]) < 0) { if (k !== ult || mz.length < 3) return k; break; } } };
    const DEF = { canon: () => [ra(300, 430), ra(15, 21), ra(26, 40), ra(95, 170), ra(95, 170)], bosque: () => [ra(330, 460), ra(46, 66), ra(11, 14), ra(30, 70), ra(30, 70)], agujas: () => [ra(330, 480), ra(50, 74), ra(40, 58), ra(70, 130), ra(70, 130)], cueva: () => [ra(260, 330), ra(19, 24), ra(24, 32), ra(85, 120), ra(85, 120)], rajas: () => [ra(330, 400), ra(22, 28), ra(28, 38), ra(85, 130), ra(85, 130)], filo: () => [ra(220, 300), ra(60, 80), ra(9, 12), ra(12, 40), ra(50, 110)] };
    { let s = 330, u = ''; while (s < Lx - 190) { const k = sac(u), d = DEF[k](); u = k; if (s + d[0] > Lx - 60) d[0] = Lx - 60 - s; if (d[0] < 200) break; SE.push({ k, a: s, b: s + d[0], w: d[1], c: d[2], h0: d[3], h1: d[4] }); s += d[0]; } }
    const ini = { k: 'salto', a: -PRE, b: 330, w: 62, c: 46, h0: 90, h1: 90 }, fin = { k: 'fin', a: SE[SE.length - 1].b, b: Lx + COLA, w: 90, c: 46, h0: 60, h1: 60 }; SE.unshift(ini); SE.push(fin);
    { let j = 0; for (let i = 0; i < n; i++) { const s = i - PRE; while (j < SE.length - 1 && s > SE[j].b) j++; const e = SE[j]; W[i] = e.w; Cl[i] = e.c; H0[i] = e.h0; H1[i] = e.h1; } }
    const suave = (T, q) => { let a = 0, O = F(); for (let i = -q; i <= q; i++) a += T[cl(i, 0, n - 1)]; for (let i = 0; i < n; i++) { O[i] = a / (2 * q + 1); a += T[cl(i + q + 1, 0, n - 1)] - T[cl(i - q, 0, n - 1)]; } T.set(O); };
    for (const T of [W, Cl, H0, H1]) { suave(T, 22); suave(T, 14); }
    /* Rumbo y caída */
    { let s = 150, a = 0; while (s < Lx - 40) { const l = ra(150, 330), R = ra(290, 620), ob = cl(a + (rs() < .5 ? -1 : 1) * l / R, -1.15, 1.15), k = (ob - a) / l; for (let i = PRE + Math.round(s); i < PRE + s + l && i < n; i++) K0[i] = k; a = ob; s += l + ra(20, 120); } } K.set(K0); suave(K, 26); suave(K, 16);
    const f1 = rs() * 90; for (let i = 0; i < n; i++) { const s = i - PRE; Gr[i] = m.inc * (.78 + .44 * fb(s / 210 + f1, 3.1, 2)) * sst(-2, 34, s) * mix(1, .55, sst(Lx, Lx + 200, s)); }
    { let a = 0, x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { X[i] = x; Y[i] = y; Z[i] = z; A[i] = a; const am = a + K[i] / 2; x += Math.cos(am); z += Math.sin(am); y -= Gr[i]; a += K[i]; } const x0 = X[PRE], y0 = Y[PRE], z0 = Z[PRE]; for (let i = 0; i < n; i++) { X[i] -= x0; Y[i] -= y0; Z[i] -= z0; } }
    const it = (T, s) => { const i = cl(s + PRE, 0, n - 1.001), j = Math.floor(i); return T[j] + (T[j + 1] - T[j]) * (i - j); };
    const en = (s, o = {}) => { o.x = it(X, s); o.y = it(Y, s); o.z = it(Z, s); o.a = it(A, s); o.k = it(K, s); o.g = it(Gr, s); return o; };
    const pos = (s, u, h, o = {}) => { en(s, o); o.x -= Math.sin(o.a) * u; o.z += Math.cos(o.a) * u; o.y += h; return o; };
    /* Línea que siempre pasa: primero se dibuja ella y los obstáculos se ponen alrededor */
    { const P = [[-PRE, 0, 0], [230, 0, 0]]; for (const e of SE) { if (e.k === 'salto' || e.k === 'fin') continue; const d = { canon: 105, bosque: 84, agujas: 100, cueva: 120, rajas: 104, filo: 110 }[e.k]; let s = e.a + 40, l = rs() < .5 ? 1 : -1; while (s < e.b - 25) { const q = e.k === 'canon' ? e.w - 8 : e.k === 'bosque' ? 15 : e.k === 'agujas' ? 19 : e.k === 'cueva' ? 6 : e.k === 'rajas' ? 11 : 16, h = e.k === 'bosque' ? [-4, 2] : e.k === 'filo' ? [-4, 1] : e.k === 'cueva' ? [-5, 7] : [-12, 10]; P.push([s, l * ra(.4, 1) * q, ra(...h)]); l = rs() < .8 ? -l : l; s += d * ra(.88, 1.14); } } P.push([Lx - 20, 0, 0], [Lx + COLA, 0, 4]);
      let j = 0; for (let i = 0; i < n; i++) { const s = i - PRE; while (j < P.length - 2 && s > P[j + 1][0]) j++; const a = P[j], b = P[j + 1], k = sst(a[0], b[0], s); LU[i] = mix(a[1], b[1], k); LH[i] = mix(a[2], b[2], k); } suave(LU, 9); suave(LH, 9); PT.push(...P.slice(2, -2)); }
    const lu = s => it(LU, s), lh = s => it(LH, s);
    /* Macizos con un hueco por el que se pasa: cuevas, arcos y rajas */
    for (const e of SE) {
      const q = PT.filter(p => p[0] > e.a + 30 && p[0] < e.b - 20);
      if (e.k === 'cueva') { const c = (e.a + e.b) / 2, lar = rs() < .35 ? ra(16, 26) : ra(80, 150), ru = ra(8.5, 11.5), rh = ra(8, 11); HU.push({ a: c - lar / 2, b: c + lar / 2, ru, rh, top: lar < 30 ? ra(30, 44) : ra(62, 90), n: lar < 30 ? 'Arco' : 'Cueva', p: 2.2 }); }
      if (e.k === 'rajas') for (const p of q.slice(0, 4)) { const lar = ra(7, 20), v = rs() < .72; HU.push({ a: p[0] - lar / 2, b: p[0] + lar / 2, ru: v ? ra(5, 6.4) : ra(13, 17), rh: v ? ra(22, 30) : ra(4.8, 6), top: ra(46, 74), n: 'Raja', p: 2.6 }); }
      if (e.k === 'canon' && rs() < .5 && q.length > 1) { const p = q[1], lar = ra(9, 16); HU.push({ a: p[0] - lar / 2, b: p[0] + lar / 2, ru: ra(8, 10.5), rh: ra(9, 13), top: ra(34, 52), n: 'Arco', p: 2.1 }); }
    }
    HU.sort((a, b) => a.a - b.a); const fuera = (o, s, u, h) => { const du = Math.abs(u - lu(cl(s, o.a, o.b))) / o.ru, dh = Math.abs(h - lh(cl(s, o.a, o.b)) - o.rh * .12) / o.rh; return (du ** o.p + dh ** o.p) ** (1 / o.p); }; // menos de 1: dentro del hueco
    const hueco = s => { for (const o of HU) if (s > o.a - 5 && s < o.b + 5) return o; return null; };
    /* Altura del terreno sobre el eje de vuelo */
    const DW = 24; function base(s, u) {
      const au = Math.abs(u), l = u < 0 ? 0 : 1, w = it(W, s), c = it(Cl, s), H = it(l ? H1 : H0, s), e = au - w + (fb(s / 24 + l * 57, u / 60 + 4, 3) - .5) * 9; let y = -c + (fb(s / 21 + 9, u / 21, 3) - .5) * Math.min(7, c * .5) + Math.max(0, au - w * .45) * .09;
      if (e > 0) { const k = e / DW; y += H * (k < 1 ? k + .035 * Math.sin(k * 19 + s * .02 + l) * Math.sin(k * 3.14) : 1); if (k > 1) { const d = e - DW; y += d * .16 + (fb(s / 70 + l * 9, u / 70, 4) - .42) * 95 * sst(0, 110, d); } }
      return y;
    }
    function alto(s, u) {
      let y = s < 40 ? mix(ROCA + (fb(s / 9, u / 9, 2) - .5) * 1.2 * sst(2, 6, Math.abs(u) + Math.abs(s + 5)) - Math.max(0, Math.abs(u) - 16) * .9 - Math.max(0, Math.abs(u) - 34) * 2.5, base(s, u), sst(.4, 13, s + (fb(u / 7, 3, 2) - .5) * 5 * sst(1.5, 5, Math.abs(u)))) : base(s, u); if (s < 13) y = Math.max(y, base(s, u));
      const o = hueco(s); if (o) { const k = Math.min(sst(o.a - 4, o.a, s), 1 - sst(o.b, o.b + 4, s)); if (k > 0) { const t = o.top + (fb(s / 15 + 3, u / 13, 3) - .5) * 26 + Math.abs(u) * .25; y = Math.max(y, mix(-it(Cl, s), t, k)); } } return y;
    }
    /* Obstáculos sueltos. k 0 pino, 3 árbol ancho, 1 aguja, 2 estalactita, 4 viga de roca o tronco entre dos puntos */
    const mar = (s, u, r) => { let d = 1e9; for (let q = -6; q <= 6; q += 3) d = Math.min(d, Math.abs(u - lu(s + q))); return d - r; };
    const arbol = (s, u, alt) => { const b = alto(s, u), ha = Math.abs(alto(s, u + 2) - b) + Math.abs(alto(s + 2, u) - b); if (ha > 5 || hueco(s)) return; const H = alt, sel = m.arb === 'selva', r = H * (sel ? .27 : .165), y = lh(s) - b, cer = y < H + 5; if (cer && mar(s, u, sel ? r : r * cl(1.05 - y / H, .2, 1)) < 3.1) return; OB.push({ k: sel ? 3 : 0, s, u, b: b - .5, H, r }); };
    for (const e of SE) {
      const lar = e.b - e.a, q = PT.filter(p => p[0] > e.a + 20 && p[0] < e.b - 10), ar = m.arb ? 1 : 0;
      if (ar) { const nn = { bosque: lar * .95, filo: lar * .2, canon: lar * .07, agujas: lar * .3, cueva: lar * .1, rajas: lar * .1, salto: 130, fin: 190 }[e.k]; for (let i = 0; i < nn; i++) { const s = ra(e.k === 'salto' ? 40 : e.a, Math.min(e.b, Lx + 420)), u = ra(-1, 1) * (e.w - 2); arbol(s, u, ra(17, 30) * (e.k === 'bosque' ? 1.06 : .9)); }
        for (let i = 0; i < lar * .45; i++) { const s = ra(Math.max(20, e.a), e.b), u = (rs() < .5 ? -1 : 1) * (e.w + DW + 4 + rs() ** 1.6 * 110); arbol(s, u, ra(13, 24)); } }
      if (e.k === 'bosque' && ar) for (let i = 1; i < q.length; i++) for (let j = -1; j < 2; j++) arbol(q[i][0] + j * 9 + ra(-3, 3), q[i - 1][1] + j * 5 + ra(-2, 2), ra(24, 32)); // tapan el camino recto
      if (e.k === 'agujas' || e.k === 'canon' || e.k === 'bosque' && !ar) { const ag = (s, u, r, ex) => { const b = alto(s, u), H = lh(s) - b + ex; if (hueco(s) || hueco(s + r) || hueco(s - r) || H < 12) return; const o = { k: 1, s, u, b: b - 4, H: H + 4, r }; if (mar(s, u, perf(o, lh(s) - o.b)) < 3.6) return; for (const x of OB) if (x.k === 1 && Math.hypot(x.s - s, x.u - u) < (x.r + r) * .8) return; OB.push(o); };
        if (e.k === 'agujas') { for (let i = 1; i < q.length; i++) { ag((q[i][0] + q[i - 1][0]) / 2 + 30, q[i - 1][1] * .8, ra(6, 10), ra(22, 46)); ag(q[i][0], q[i][1] + (rs() < .5 ? -1 : 1) * ra(13, 20), ra(6, 11), ra(25, 55)); } for (let i = 0; i < lar / 9; i++) ag(ra(e.a + 10, e.b - 10), ra(-1, 1) * (e.w - 4), ra(5, 13), ra(2, 55)); }
        else for (let i = 0; i < lar / 60; i++) ag(ra(e.a + 20, e.b - 20), ra(-1, 1) * (e.w - 1), ra(3.5, 6), ra(4, 30)); }
      if (e.k === 'canon' || e.k === 'filo' || e.k === 'bosque') for (let i = 0; i < q.length; i++) if (rs() < .6) { const s = q[i][0] + ra(25, 45), sb = rs() < .5, h = lh(s) + (sb ? ra(8, 13) : -ra(7.5, 11)), a = e.k === 'canon' ? e.w + 6 : ra(14, 22), c = e.k === 'canon' ? 0 : lu(s); if (e.k !== 'canon' && (!ar || !sb && h < alto(s, c) + 1) || hueco(s) || s > e.b - 10) continue; OB.push({ k: 4, s, u: c - a, h: h + ra(-4, 4) * (sb ? .6 : .4) + (sb ? 2 : -2), u1: c + a, h1: h + (sb ? 2 : -2) * .5, r: e.k === 'canon' ? ra(1.8, 3) : ra(.5, .8), tr: e.k !== 'canon' }); }
    }
    for (const o of HU) if (o.b - o.a > 60) for (let s = o.a + 14; s < o.b - 10; s += ra(8, 15)) { const u = lu(s) + ra(-.85, .85) * o.ru, t = lh(s) + o.rh * 1.1 * Math.sqrt(Math.max(.1, 1 - ((u - lu(s)) / o.ru) ** 2)), r = ra(.5, 1.1), H = ra(3, 7), ab = rs() < .3; const c = { k: 2, s, u, b: ab ? 2 * lh(s) + o.rh * .24 - t - .6 : t + .6, H, r, ab: ab ? 1 : -1 }; const pu = ab ? c.b + H : c.b - H; if (Math.abs(pu - lh(s)) < 3.2 && mar(s, u, r) < 2.8 || (ab ? pu > lh(s) + 3 : pu < lh(s) - 3) && mar(s, u, r) < 2.8) continue; OB.push(c); }
    OB.sort((a, b) => a.s - b.s); const BU = {}; for (const o of OB) { const a = Math.floor((o.s - 16) / 20), b = Math.floor((o.s + 16) / 20); for (let i = a; i <= b; i++) (BU[i] = BU[i] || []).push(o); }
    /* Distancia a un obstáculo; negativa: dentro */
    function dis(o, s, u, h) {
      const ds = s - o.s; if (o.k === 4) { const k = cl((u - o.u) / (o.u1 - o.u)), hh = o.h + (o.h1 - o.h) * k, uu = o.u + (o.u1 - o.u) * k; return Math.hypot(ds, h - hh, u - uu) - o.r; }
      const du = u - o.u, rr = Math.hypot(ds, du), y = o.ab === -1 ? o.b - h : h - o.b; if (o.k === 3) return Math.min(Math.hypot(rr, (y - o.H * .74) * 1.25) - o.r * .92, y < o.H * .74 && y > -3 ? rr - .55 : 99);
      if (y > o.H) return Math.hypot(rr, y - o.H); if (y < -3) return Math.hypot(rr, y); if (o.k) return rr - perf(o, Math.max(0, y)) * .94; return y < o.H * .16 ? rr - .5 : rr - o.r * (1 - (y / o.H - .16) / .84) * .86;
    }
    const cerca = { d: 99, o: null }; function cer(s, u, h) { cerca.d = 99; cerca.o = null; const l = BU[Math.floor(s / 20)]; if (l) for (const o of l) { const d = dis(o, s, u, h); if (d < cerca.d) { cerca.d = d; cerca.o = o; } } return cerca; }
    /* Qué toca un cuerpo de radio r: '' nada, o el nombre de lo que golpeó */
    const NO = ['Un pino', 'Una aguja de roca', 'Una estalactita', 'Un árbol', 'Una viga de roca'];
    function choca(s, u, h, r) { const o = hueco(s), y = alto(s, u); if (o && s > o.a - 4.5 && s < o.b + 4.5) { if (fuera(o, s, u, h) > 1 - r / Math.min(o.ru, o.rh) * .8 && h < o.top + 20 && h < y + r) return o.n === 'Cueva' ? 'La pared de la cueva' : o.n === 'Arco' ? 'El arco' : 'La raja'; } else if (h - y < r) { const g = Math.abs(alto(s, u + 1) - y) + Math.abs(alto(s + 1, u) - y); return o || g > 2.2 ? 'La pared' : 'El suelo'; } const c = cer(s, u, h); return c.d < r ? c.o.tr ? 'Un tronco' : NO[c.o.k] : ''; }
    /* Distancia a lo más cercano, para premiar el vuelo rasante */
    function roce(s, u, h) { const o = hueco(s); let d = cer(s, u, h).d; if (o && s > o.a - 4.5 && s < o.b + 4.5) return Math.min(d, Math.max(0, (1 - fuera(o, s, u, h)) * Math.min(o.ru, o.rh))); d = Math.min(d, h - alto(s, u)); for (const q of [3, 6]) for (const l of [-q, q]) if (alto(s, u + l) > h) d = Math.min(d, q); return Math.max(0, d); }
    /* Del mundo a la ruta, cerca de s0 */
    function loc(x, z, s0) { let s = s0; for (let i = 0; i < 4; i++) { const p = en(s, {}); s += (x - p.x) * Math.cos(p.a) + (z - p.z) * Math.sin(p.a); } const p = en(s, {}); return { s, u: -(x - p.x) * Math.sin(p.a) + (z - p.z) * Math.cos(p.a) }; }
    let ref = 0; for (let s = 0; s < Lx; s += 5) ref += 5 / Math.cos(Math.atan(it(Gr, s))) / Math.max(40, vTer(Math.max(.2, it(Gr, s)))); ref += 1.2;
    return { L: Lx, m, tipo, n, PRE, COLA, X, Y, Z, A, SE, HU, OB, PT, ROCA, DW, en, pos, lu, lh, alto, base, hueco, fuera, cer, choca, roce, loc, dis, ref, ancho: s => it(W, s), claro: s => it(Cl, s), kk: s => it(K, s), gr: s => it(Gr, s) };
  }
  return { L, TIPOS, traza, FIS, G, vTer, perf, ROCA };
})();
