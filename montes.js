'use strict';
/* Montañas y recorridos de nieve, sin dibujo: se puede probar sin 3D.
   Posición y altitud de cada montaña: © colaboradores de OpenStreetMap. Los recorridos son inventados. */
const MONTES = (() => {
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, sst = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  /* n nombre, m mapa, p posición en el mapa, e altitud, t texto, pal luz, inc pendiente, pol nieve polvo (0 a 1), pin pinos (0 a 1), roca color, hie bloques de hielo */
  const L = [
    ['Huascarán', 'peru', [211.9, 196.9], 6768, 'La montaña más alta del Perú', 'Mañana', 1.12, 0.5, 0, 0.5, '#6b6258'],
    ['Alpamayo', 'peru', [210.9, 192.0], 5947, 'Pirámide de hielo de la Cordillera Blanca', 'Día', 1.2, 0.4, 0, 0.8, '#5d5a5a'],
    ['Pastoruri', 'peru', [220.2, 213.3], 5240, 'Glaciar en retroceso, al sur de Huaraz', 'Día', 0.92, 0.2, 0, 0.9, '#4c4a4c'],
    ['Yerupajá', 'peru', [225.9, 220.2], 6635, 'La más alta de la cordillera Huayhuash', 'Atardecer', 1.16, 0.4, 0, 0.6, '#6a5348'],
    ['Huaytapallana', 'peru', [262.9, 253.4], 5557, 'Nevado de Junín, cerca de Huancayo', 'Nevada', 1, 0.7, 0, 0.4, '#55565a'],
    ['Salcantay', 'peru', [313.1, 282.3], 6271, 'La más alta de la cordillera Vilcabamba', 'Mañana', 1.1, 0.6, 0, 0.5, '#5c5550'],
    ['Ausangate', 'peru', [339.4, 291.5], 6384, 'La montaña sagrada del Cusco', 'Atardecer', 1.05, 0.3, 0, 0.6, '#7a4a3c'],
    ['Coropuna', 'peru', [310.8, 327.1], 6425, 'Volcán cubierto de hielo en Arequipa', 'Noche', 1.04, 0.3, 0, 0.4, '#4a4344'],
    ['Aconcagua', 'mundo', [222.2, 210.3], 6961, 'La más alta de América', 'Día', 1.12, 0.2, 0, 0.3, '#7b5f4c'],
    ['Catedral Norte', 'mundo', [218.9, 229.3], 2092, 'La montaña de esquí de Bariloche', 'Mañana', 1, 0.5, 0.6, 0, '#5f5a55'],
    ['Monte Blanco', 'mundo', [393.0, 35.9], 4806, 'Sobre el valle de Chamonix', 'Mañana', 1.08, 0.5, 0.8, 0.4, '#5d5f66'],
    ['Cervino', 'mundo', [394.8, 35.6], 4478, 'La pirámide de Zermatt', 'Atardecer', 1.12, 0.4, 0.7, 0.2, '#5a5552'],
    ['Whistler', 'mundo', [104.5, 26.5], 2181, 'Bosques de la costa de Canadá', 'Día', 1, 0.6, 1, 0, '#585c5c'],
    ['Monte Logan', 'mundo', [65.8, 3.2], 5959, 'La más alta de Canadá', 'Nevada', 1.18, 0.9, 0, 0.7, '#4d5055'],
    ['Monte Yotei', 'mundo', [690.7, 42.6], 1898, 'Volcán frente a Niseko, tierra de nieve polvo', 'Nevada', 0.96, 1, 1, 0, '#4a4a4e'],
    ['Monte Fuji', 'mundo', [686.1, 59.2], 3776.2, 'La más alta de Japón', 'Atardecer', 1.05, 0.3, 0.4, 0, '#54434a'],
    ['Aoraki', 'mundo', [755.9, 234.7], 3724, 'La más alta de Nueva Zelanda', 'Día', 1.14, 0.5, 0, 0.8, '#5c5e62'],
    ['Elbrus', 'mundo', [472.1, 41.4], 5642, 'Volcán del Cáucaso', 'Noche', 1, 0.4, 0, 0.4, '#45434a'],
    ['Kilimanjaro', 'mundo', [460.8, 144.6], 5895, 'La más alta de África', 'Mañana', 0.95, 0.1, 0, 0.9, '#5a4a42'],
    ['Everest', 'mundo', [570.9, 75.6], 8848.86, 'La más alta del mundo', 'Noche', 1.22, 0.6, 0, 0.6, '#4a4a52']
  ].map((a, i) => ({ n: a[0], m: a[1], p: a[2], e: a[3], t: a[4], pal: a[5], inc: a[6], pol: a[7], pin: a[8], hie: a[9], roca: a[10], s: 11 + i * 17 }));
  const PAL = {
    Mañana: { sun: [.6, .36, -.62], sc: ['#ffdcae', 3.1], top: '#2b72c0', hor: '#d8e8f4', deep: '#31537c', mid: '#7fa6cc', glow: '#bfe2ff', land: '#5b5a62', nub: .3, ex: .6 },
    Día: { sun: [.34, .7, -.52], sc: ['#fff3df', 3], top: '#1a5fb6', hor: '#c6def0', deep: '#31537c', mid: '#7fa6cc', glow: '#bfe2ff', land: '#54545e', nub: .24, ex: .54 },
    Atardecer: { sun: [.8, .15, -.5], sc: ['#ff8f4e', 3.8], top: '#45468f', hor: '#f6a27c', deep: '#3a3a72', mid: '#9a7fb0', glow: '#ffc9a8', land: '#4b3d49', nub: .46, ex: .74 },
    Nevada: { sun: [.35, .5, -.6], sc: ['#e9eff5', 1.15], top: '#8596a6', hor: '#bcc8d2', deep: '#4c5f74', mid: '#9fb2c2', glow: '#dbe8f2', land: '#4d5159', nub: .9, ex: .82 },
    Noche: { sun: [.5, .46, -.6], sc: ['#a9c3ff', 1.05], top: '#0b1638', hor: '#22335f', deep: '#0d1633', mid: '#223764', glow: '#6fd8b8', land: '#141726', nub: .16, ex: 1.2 }
  };
  /* L largo en metros, g pendiente media, w medio ancho del terreno abierto, pa alto de las paredes de los lados. Todo es nieve virgen: nada está pisado, marcado ni cercado */
  const TIPOS = {
    desc: { n: 'Freeride', d: 'De cumbre a valle, sin pista', L: 1500, g: .42, w: 42, s: 1, pa: 1 },
    parque: { n: 'Línea natural', d: 'Labios, cornisas y troncos', L: 1300, g: .33, w: 30, s: 2, pa: 1.5 },
    tubo: { n: 'Quebrada', d: 'De pared a pared', L: 400, g: .3, w: 11, s: 3, pa: 0 },
    gigante: { n: 'Cornisa', d: 'Los dos mejores de tres', L: 330, g: .3, w: 24, s: 4, pa: 2 },
    slalom: { n: 'Canaleta', d: 'Pasa entre las rocas', L: 900, g: .35, w: 12.5, s: 5, pa: 13 },
    alud: { n: 'Avalancha', d: 'Que no te alcance', L: 1900, g: .41, w: 34, s: 6, pa: 4 }
  };
  const XA = -150, COLA = 620, KT = [ // rampas: alto, largo, medio ancho, alto de la mesa, mesa, caída, curva
    { h: 1.5, l: 7, w: 2.6, hd: .9, T: 11, D: 26, p: 1.7 }, { h: 2.4, l: 10, w: 3.1, hd: 1.6, T: 17, D: 34, p: 1.8 }, { h: 3.6, l: 14, w: 3.6, hd: 2.5, T: 23, D: 42, p: 1.9 }, { h: 7.4, l: 26, w: 4.6, hd: 5.4, T: 34, D: 54, p: 2 }];
  const PIPE = { b: 3.7, r: 6.7, f: 1.41 }; PIPE.a = PIPE.b + PIPE.r * Math.sin(PIPE.f); PIPE.h = PIPE.r * (1 - Math.cos(PIPE.f));
  /* ruido suave repetible */
  const tab = new Float32Array(65536); { let q = 12345; for (let i = 0; i < 65536; i++) { q = Math.imul(q ^ q >>> 15, 2246822519) + 0x9e37 | 0; tab[i] = (q >>> 8 & 0xffff) / 65536; } }
  const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const h = (u, v) => tab[(u * 131 + v * 977) & 65535]; return mix(mix(h(i, j), h(i + 1, j), a), mix(h(i, j + 1), h(i + 1, j + 1), a), b); };
  const fb = (x, z, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vn(x, z); x = x * 2.03 + 17; z = z * 2.03 + 9; a *= .5; } return s / (1 - Math.pow(.5, o)); };

  function traza(tipo, m) {
    const T = TIPOS[tipo] || TIPOS.parque; let sd = (m.s * 7919 + T.s * 104729) | 0; const rs = () => { sd = Math.imul(sd ^ sd >>> 15, 2246822519) + 0x9e37 | 0; return (sd >>> 8 & 0xffff) / 65536; }, ra = (a, b) => a + rs() * (b - a), az = a => a[rs() * a.length | 0]; for (let i = 0; i < 9; i++) rs();
    const Lx = T.L, n = Lx - XA + COLA + 4, G = new Float32Array(n), PY = new Float32Array(n), PC = new Float32Array(n), PW = new Float32Array(n), PS = new Float32Array(n), PL = new Float32Array(n).fill(1), EX = new Float32Array(n), K = [], RI = [], PU = [], AR = [], RO = [], CO = [], at = x => cl(Math.round(x - XA), 0, n - 1), f1 = rs() * 90, f2 = rs() * 90, rec = tipo === 'tubo' || tipo === 'gigante';
    const inc = T.g * (tipo === 'tubo' || tipo === 'gigante' ? 1 : m.inc);
    for (let i = 0; i < n; i++) { const x = i + XA; G[i] = inc + (rec ? 0 : (fb(x / 95 + f1, 3.3, 2) - .5) * .16); PW[i] = T.w * (rec ? 1 : .8 + .5 * fb(x / 130 + f2, 8.8, 2)); }
    const pon = (a, b, v, bor = 10) => { for (let i = at(a - bor); i <= at(b + bor); i++) { const x = i + XA, k = sst(a - bor, a, x) * (1 - sst(b, b + bor, x)); G[i] = mix(G[i], v, k); } }, suma = (a, b, f) => { for (let i = at(a); i <= at(b); i++) EX[i] += f(i + XA - a, b - a); };
    const calma = (a, b, v = 0, bor = 14) => { for (let i = at(a - bor); i <= at(b + bor); i++) { const q = i + XA; PL[i] = Math.min(PL[i], mix(1, v, sst(a - bor, a, q) * (1 - sst(b, b + bor, q)))); } }; // donde se salta y se cae, el relieve se alisa
    const rampa = (x, u, t, o = {}) => { const k = { x, u, t, ...KT[t], ...o }; K.push(k); if (k.T) { calma(x - k.l - 12, x + k.T + k.D + 4); pon(x - k.l - 24, x - k.l * .6, .185, 14); pon(x + k.T * .75, x + k.T + k.D + 8, t > 1 ? .45 : .4, 9); } return k; };
    const cuna = (x, u, h, w, l = 2.8) => K.push({ x, u, t: -1, h, l, w, hd: 0, T: 0, D: 0, p: 1.15 });
    const riel = (x, u, lar, t, h, o = {}) => { t = 'tronco'; calma(x - 12, x + lar + 6); cuna(x, u, h + .04, t === 'tubo' ? .75 : .95); RI.push({ x0: x + .05, x1: x + lar, u0: u, u1: u + (o.du || 0), h, t, q: o.q || 0 }); };
    /* piezas del recorrido */
    const PZ = {
      k1: x => { rampa(x, ra(-3, 3), 0); return 64; }, k2: x => { rampa(x, ra(-3, 3), 1); return 84; }, k3: x => { rampa(x, ra(-1.5, 1.5), 2); return 108; },
      par: x => { rampa(x, -5, 0); rampa(x + 4, 4.6, 1); return 88; },
      cor: x => { x = Math.round(x); const h = ra(2.8, tipo === 'desc' ? 5 : 4.2); suma(x - 9, x + 6, d => d < 9 ? .55 * sst(0, 9, d) : .55 - (h + .55) * sst(9, 15, d)); for (let i = at(x + 6) + 1; i < n; i++) EX[i] -= h; pon(x + 7, x + 28, .42, 6); CO.push({ x, h }); return 62; },
      ola: x => { const c = 3 + (rs() * 2 | 0), la = 23; suma(x, x + c * la, d => .5 * (1 - Math.cos(d / la * 6.2832))); return c * la + 16; },
      tro: x => { const u = ra(-4, 4); riel(x, u, ra(8, 12), 'tronco', .5); return 44; }, caj: x => { riel(x, ra(-4, 4), 9, 'caja', .42); return 42; },
      bar: x => { riel(x, ra(-4, 4), ra(11, 15), 'tubo', .62); return 48; }, mul: x => { riel(x, -5.6, 9, 'caja', .42); riel(x + 2, 0, 13, 'tubo', .66); riel(x, 5.6, 10, 'tronco', .5); return 52; },
      dia: x => { const s = rs() < .5 ? 1 : -1; riel(x, -3 * s, 13, 'caja', .45, { du: 4 * s }); return 50; },
      bos: x => { for (let q = x + 12; q < x + 100; q += 11) { let u = ra(-15, 15); if (Math.abs(u) < 2.4) u = 2.4 * Math.sign(u || 1) + u; AR.push({ x: q + ra(-3, 3), u, k: ra(.8, 1.15), o: 1 }); } return 125; },
      roc: x => { const s = rs() < .5 ? 1 : -1; RO.push({ x: x + 3, u: s * ra(1, 3), k: ra(1.5, 2.1), o: 1 }); return 40; }
    };
    if (tipo === 'desc' || tipo === 'alud' || tipo === 'parque' || tipo === 'esc') {
      const S = { desc: ['k1', 'cor', 'k2', 'ola', 'tro', 'k3', 'bos', 'cor', 'k2', 'caj', 'k3', 'par'], alud: ['ola', 'cor', 'k1', 'roc', 'cor', 'bos', 'k2', 'ola', 'roc', 'cor', 'k1'], parque: ['k1', 'mul', 'k2', 'dia', 'par', 'bar', 'k3', 'mul', 'k2'], esc: ['k1', 'caj', 'k2', 'k1', 'bar', 'k2', 'caj', 'k3'] }[tipo], q = [...S];
      if (tipo !== 'esc') for (let i = q.length - 1; i > 1; i--) { const j = 1 + (rs() * i | 0);[q[i], q[j]] = [q[j], q[i]]; } if (!m.pin) q.forEach((v, i) => v === 'bos' && (q[i] = 'roc'));
      let x = tipo === 'parque' || tipo === 'esc' ? 84 : 96, i = 0; while (x < Lx - 120) { x += PZ[q[i++ % q.length]](x) + ra(6, 22) * (tipo === 'parque' ? .4 : 1); }
    }
    if (tipo === 'gigante') { pon(4, 78, .62, 14); K.push({ x: 128, u: 0, t: 3, ...KT[3] }); pon(98, 118, .1, 14); pon(150, 218, .6, 12); pon(250, 330, .12, 20); }
    if (tipo === 'slalom') { let s = rs() < .5 ? 1 : -1; for (let x = 66; x < Lx - 40; x += ra(23, 29)) { const u = s * ra(3, 5.6); PU.push({ x, u, s }); for (const d of [-1, 1]) RO.push({ x: x + ra(-.5, .5), u: u + d * ra(4, 4.4), k: ra(1.1, 1.35), g: 1 }); s = -s; } }
    // salida y llegada
    pon(XA, -14, .06, 12); if (!rec) pon(-2, 26, .36, 8); if (tipo === 'tubo') pon(-2, 14, .42, 6); pon(Lx + 26, Lx + COLA, .1, 40);
    calma(XA, 26, .15); calma(Lx - 8, Lx + 60, .35, 20); if (tipo === 'gigante') PL.fill(0);
    let y = 0; for (let i = 0; i < n; i++) { PY[i] = y; y -= G[i]; } const y0 = PY[at(0)]; for (let i = 0; i < n; i++) PY[i] += EX[i] - y0;
    // eje con curvas
    const A = rec ? 0 : { desc: 24, parque: 9, slalom: 7, alud: 26, esc: 7 }[tipo] || 9, o1 = rs() * 6.28, o2 = rs() * 6.28; for (let i = 0; i < n; i++) { const x = i + XA, k = sst(10, 160, x); PC[i] = A * k * (Math.sin(x / 74 + o1) * .62 + Math.sin(x / 41 + o2) * .24 * (tipo === 'parque' ? .3 : 1)) - A * k * 0; }
    // en las rampas grandes el eje va recto para salir y caer en línea
    for (const k of K) if (k.t > 0) { const a = at(k.x - k.l - 18), b = at(k.x + k.T + k.D + 6), c0 = PC[a], c1 = PC[b], s0 = (PC[Math.min(n - 1, at(k.x - k.l))]), d = (c1 - c0) / (b - a); for (let i = a; i <= b; i++) { const e = sst(a, a + 16, i) * (1 - sst(b - 16, b, i)); PC[i] = mix(PC[i], c0 + d * (i - a), e); } }
    for (let i = 1; i < n - 1; i++) PS[i] = cl((PC[i + 1] - 2 * PC[i] + PC[i - 1]) * 34, -.16, .16); // peralte hacia adentro de la curva
    for (let v = 0; v < 6; v++) for (let i = 1; i < n - 1; i++) PS[i] = (PS[i - 1] + PS[i] * 2 + PS[i + 1]) / 4;
    const C = { tipo, m, L: Lx, X0: XA, n, PY, PC, PW, PS, PL, pa: T.pa || 1.5, K, RI, PU, AR, RO, CO, pipe: tipo === 'tubo' ? { x0: 26, x1: Lx - 46, ...PIPE } : null };
    // labios de viento a los costados: saltos fuera de la línea central
    if (tipo === 'desc' || tipo === 'parque' || tipo === 'alud') for (let x = 120, s = 1; x < Lx - 90; x += ra(38, 70), s = -s) { const w = PW[at(x)]; if (w > 16) K.push({ x, u: s * ra(10, w - 5), t: 0, ...KT[rs() < .6 ? 0 : 1], T: 0, D: 0, hd: 0, lat: 1 }); }
    K.sort((a, b) => a.x - b.x); C.cer = Array.from({ length: Math.ceil(n / 40) + 1 }, (_, i) => K.filter(k => k.x + k.T + k.D + 3 > XA + i * 40 && k.x - k.l - 3 < XA + i * 40 + 40));
    // decorado a los lados
    const lej = (x, a, b) => { const s = rs() < .5 ? -1 : 1; return s * (C.w(x) + a + (b - a) * Math.pow(rs(), 1.7)); }; Object.assign(C, funciones(C));
    if (m.pin) for (let i = 0; i < (n - 60) * .95 * m.pin; i++) { const x = ra(XA, Lx + COLA - 60), u = lej(x, tipo === 'tubo' ? 9 : 5.5, 105); if (vn(x / 23, u / 23 + 40) > .28) AR.push({ x, u, k: ra(.62, 1.5) }); }
    for (let i = 0; i < n * (m.pin ? .055 : .13); i++) { const x = ra(XA, Lx + COLA - 60); RO.push({ x, u: lej(x, 5, 90), k: ra(.7, 3.6) * (m.pin ? .8 : 1.2), h: !m.pin && rs() < m.hie }); }
    // dentro del terreno: pinos sueltos, peñascos y rocas que asoman en el filo de las cornisas
    if (tipo !== 'tubo' && tipo !== 'gigante') {
      const libre = (x, u) => !K.some(k => k.t >= 0 && x > k.x - k.l - 20 && x < k.x + (k.T ? k.T + k.D + 8 : 30) && Math.abs(u - k.u) < k.w + 5) && !RI.some(r => x > r.x0 - 16 && x < r.x1 + 12 && Math.abs(u - r.u0) < 5), de = (x, a) => (rs() < .5 ? -1 : 1) * ra(a, Math.max(a + 1, C.w(x) + 3));
      if (tipo !== 'slalom') { if (m.pin) for (let i = 0; i < Lx * .24 * m.pin; i++) { const x = ra(46, Lx - 20), u = de(x, 5.5); if (vn(x / 27 + 5, u / 19 + 90) > .46 && libre(x, u)) AR.push({ x, u, k: ra(.6, 1.25), o: 1 }); }
        for (let i = 0; i < Lx * (m.pin ? .035 : .07); i++) { const x = ra(46, Lx - 20), u = de(x, 7); if (libre(x, u)) RO.push({ x, u, k: ra(.7, 2.6), h: !m.pin && rs() < m.hie * .5, o: 1 }); } }
      for (const c of CO) for (let u = -C.w(c.x) - 4; u < C.w(c.x) + 4; u += ra(2.2, 6)) if (Math.abs(u) > 4.5) { const z = C.eje(c.x) + u, x = c.x + 5.4 - C.torc(c.x + 5, z); if (libre(x, u)) RO.push({ x, u, k: ra(1.1, c.h * .62), o: Math.abs(u) < 9 ? 1 : 0 }); }
    }
    return C;
  }
  /* Alturas. base: nieve pisada, orillas y mesas; rampa: solo la cuña; alto: la superficie que se pisa */
  function funciones(C) {
    const { PY, PC, PW, PS, PL, X0, n, pipe } = C, cub = (A, x) => { x = cl(x - X0, 1, n - 3); const i = Math.floor(x), t = x - i, a = A[i - 1], b = A[i], c = A[i + 1], d = A[i + 2]; return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
    const lin = (A, x) => { x = cl(x - X0, 0, n - 2); const i = Math.floor(x); return mix(A[i], A[i + 1], x - i); }, eje = x => cub(PC, x), w = x => lin(PW, x), pol = C.m.pol;
    const kp = x => pipe ? sst(pipe.x0, pipe.x0 + 26, x) * (1 - sst(pipe.x1, pipe.x1 + 26, x)) : 0, perf = a => a <= pipe.b ? 0 : a >= pipe.a ? pipe.h : pipe.r - Math.sqrt(pipe.r * pipe.r - (a - pipe.b) ** 2);
    /* el filo de cornisas y lomas no es recto: se adelanta o se atrasa según el lado */
    const torc = (x, z) => { const k = lin(PL, x), a = Math.abs(z - eje(x)); return k && !pipe ? k * (vn(x / 31 + 9, z / 12 + 33) - .5) * 9 * sst(2, 11, a) : 0; };
    function suelo0(x, z) { // sin mesas ni rampas
      const u = z - eje(x), a = Math.abs(u); let y = cub(PY, pipe ? x : x + torc(x, z));
      if (pipe) { const e = Math.max(0, a - pipe.a - 5); return y + perf(a) * kp(x) + (1 - kp(x)) * 3.2 * (1 - Math.exp(-((Math.max(0, a - 9) / 7) ** 2))) + (e ? 3.4 * (1 - Math.exp(-((e / 9) ** 2))) + (fb(x / 19, z / 19 + 60, 3) - .5) * 5 * sst(0, 30, e) + e * .1 : 0); }
      const e = a - w(x), ll = lin(PL, x), pa = C.pa; y += lin(PS, x) * Math.max(-14, Math.min(14, u)) * (1 - sst(12, 30, a)); y += (vn(x / 7.5, z / 6.5) - .5) * (.12 + .2 * pol);
      // espinas y canales que bajan con la pendiente, lomas anchas y nieve amontonada por el viento
      if (ll) y += ll * ((fb(x / 62 + 3, z / 15 + 20, 3) - .5) * 7.5 * sst(3, 15, a) + (fb(x / 34, z / 25 + 70, 2) - .5) * 4.2 * sst(0, 6, a) + (vn(x / 11 + 40, z / 4.6) - .5) * .5 * sst(4, 10, a));
      if (e > 0) y += pa * (1 - Math.exp(-((e / (pa > 9 ? 6.5 : 9)) ** 2))) + (fb(x / 27, z / 27 + 60, 4) - .5) * 17 * sst(0, 42, e) + (vn(x / 4.2, z / 4.2 + 9) - .5) * .6 * sst(1, 8, e) + e * .17 * sst(0, 30, e); return y; }
    const mesa = (k, x, z) => { if (!k.T) return 0; const d = x - k.x; if (d < -k.l || d > k.T + k.D) return 0; const lat = 1 - sst(k.w * 1.15 + .4, k.w * 1.5 + 3.4, Math.abs(z - eje(k.x) - k.u - (eje(x) - eje(k.x)) * .5)); return lat ? lat * (d < 0 ? Math.min(k.hd, k.h * Math.pow(1 + d / k.l, k.p) * .97) : k.hd * (1 - sst(k.T, k.T + k.D, d))) : 0; };
    const cerca = x => C.cer[cl(Math.floor((x - X0) / 40), 0, C.cer.length - 1)], uk = k => eje(k.x) + k.u, rh = (k, x) => { const s = 1 + (x - k.x) / k.l; return s <= 0 ? 0 : k.h * Math.pow(s, k.p); };
    const base = (x, z) => { let y = suelo0(x, z); for (const k of cerca(x)) y += mesa(k, x, z); return y; };
    const enR = (k, x, z, g = 0) => x > k.x - k.l && x <= k.x + g && Math.abs(z - uk(k)) <= k.w;
    /* rampa que se pisa en ese punto, o null */
    const cual = (x, z) => { for (const k of cerca(x)) if (enR(k, x, z)) return k; return null; };
    const alto = (x, z) => { const k = cual(x, z), y = base(x, z); return k ? Math.max(y, suelo0(x, z) + rh(k, x)) : y; };
    /* altura y pendientes sin cruzar el borde de la rampa ni el del tubo */
    function piso(x, z) {
      const k = cual(x, z), e = .3; if (k) { const f = (a, b) => suelo0(a, b) + rh(k, a), y = f(x, z), b = base(x, z); if (y >= b - .02) return { y, gx: (f(x + e, z) - f(x - e, z)) / (2 * e), gz: (f(x, z + e) - f(x, z - e)) / (2 * e), k }; }
      const y = base(x, z), gx = (base(x + e, z) - base(x - e, z)) / (2 * e); if (pipe) { const u = z - eje(x), a = Math.abs(u); if (a > pipe.b && a < pipe.a) { const s = (a - pipe.b) / pipe.r; return { y, gx, gz: Math.sign(u) * s / Math.sqrt(1 - s * s) * kp(x), pa: a }; } if (a >= pipe.a) return { y, gx, gz: a > pipe.a + 5 ? (base(x, z + e) - base(x, z - e)) / (2 * e) : 0, pa: a }; }
      return { y, gx, gz: (base(x, z + e) - base(x, z - e)) / (2 * e), k: null };
    }
    return { torc, eje, w, base, alto, piso, cual, cerca, uk, rh, kp, suelo0, mesa, vn, fb };
  }
  return { L, PAL, TIPOS, KT, PIPE, traza, vn, fb };
})();
