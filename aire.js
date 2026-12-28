'use strict';
/* Trucos en el aire, compartidos por surf y nieve. Ninguno pide más de dos botones:
   uno con una dirección de la palanca, o dos a la vez. Dos botones con la barra llena hacen un especial.
   Direcciones: 0 centro, 1 ↑, 2 ↗, 3 →, 4 ↘, 5 ↓, 6 ↙, 7 ←, 8 ↖ */
const AIRE = (() => {
  const FL = ['', '↑', '↗', '→', '↘', '↓', '↙', '←', '↖'], BT = ['act', 'cut', 'gir', 'est'], PI = Math.PI, VENT = .16, T = [null];
  const dir = (x, y) => Math.hypot(x, y) < .42 ? 0 : (Math.round(Math.atan2(x, y) / (PI / 4)) + 8) % 8 + 1;
  const mk = (k, n, d, o) => { const t = { k, n, d, ...o, id: T.length }; T.push(t); return t; };
  /* Agarre o pose. m: mano de adelante y de atrás sobre la tabla [metros hacia la punta, canto: 1 dedos, -1 talones];
     tw: la tabla se acomoda respecto al cuerpo [vuelco, giro, cabeceo]; c: qué tan recogido; l: torso hacia la punta; pie: pies fuera de la tabla */
  const g = (n, d, m, tw, c, o) => mk('g', n, d, { m, tw, c, l: 0, ...o });
  /* Vueltas. y: medias vueltas; f: mortales; ax: eje del mortal [x: tornillo, z: positivo atrás, negativo al frente]; i: cuánto se inclina el eje; t: segundos */
  const r = (n, d, o) => mk('r', n, d, { y: 0, f: 0, i: 0, ax: [0, 1], ...o });
  /* Tabla suelta bajo los pies: vueltas a lo largo, en plano y de punta a cola */
  const b = (n, d, v, t, p, o) => mk('b', n, d, { v, t, p, ...o });
  const s = (n, d, z) => mk('s', n, d, { z });

  const indy = g('Indy', 'Mano de atrás al canto de los dedos', [0, [.02, 1]], [.12, 0, 0], .95), nose = g('Nose grab', 'Mano de adelante a la punta', [[.66, 1], 0], [0, 0, .5], .95, { l: .45 }), slob = g('Slob', 'Mano de adelante al canto, pierna estirada', [[.24, 1], 0], [-.1, .3, -.3], .9),
    stale = g('Stalefish', 'Mano de atrás al canto de los talones', [0, [-.08, -1]], [.42, -.15, 0], .95), roast = g('Roast beef', 'Mano de atrás entre las piernas', [0, [.1, -1]], [.2, .25, .12], 1.02), tail = g('Tail grab', 'Mano de atrás a la cola', [0, [-.66, 1]], [0, 0, -.5], .95, { l: -.45 }),
    method = g('Method', 'Mano de adelante a los talones y tabla atrás', [[.08, -1], 0], [1.15, -.35, .1], .98), mute = g('Mute', 'Mano de adelante al canto de los dedos', [[.06, 1], 0], [.05, .22, 0], .95), melon = g('Melon', 'Mano de adelante al canto de los talones', [[.1, -1], 0], [.5, -.1, .05], .95),
    rocket = g('Rocket', 'Las dos manos a la punta', [[.6, 1], [.52, -1]], [0, 0, .8], 1, { l: .5 }), japan = g('Japan', 'Mute con las rodillas atrás', [[-.02, 1], 0], [1.2, .5, 0], 1.04), stiffy = g('Stiffy', 'Piernas estiradas y mano al canto', [0, [.05, 1]], [-.8, 0, 0], .24, { pi: 1.1 }), crail = g('Crail', 'Mano de atrás a la punta', [0, [.6, 1]], [.1, .42, .35], .98, { l: .35 }),
    doble = g('Agarre doble', 'Una mano en cada canto', [[.1, -1], [-.02, 1]], [.1, 0, 0], 1.04, { p: 260 });
  const act = [indy, nose, slob, stale, roast, tail, method, mute, melon];

  /* ---------- Surf ---------- */
  const mar = {
    act,
    cut: [b('Kickflip', 'La tabla rueda bajo los pies', [1, 0, 0], .5, 620), b('Shuvit', 'La tabla gira en plano', [0, 1, 0], .5, 560), b('Impossible', 'La tabla da la vuelta de punta a cola', [0, 0, 1], .58, 900), b('Varial', 'Kickflip y shuvit juntos', [1, 1, 0], .62, 980), b('Varial inverso', 'Heelflip y shuvit juntos', [-1, -1, 0], .62, 980), b('Heelflip', 'La tabla rueda hacia el talón', [-1, 0, 0], .5, 640), b('Doble kickflip', 'Dos vueltas a lo largo', [2, 0, 0], .82, 1250), b('Shuvit doble', 'Dos vueltas en plano', [0, 2, 0], .82, 1200), b('Dolphin', 'La punta se clava y la tabla da la vuelta', [0, 0, -1], .58, 880)],
    gir: [s('Giro', 'Cada toque suma 180; mantener sigue girando', 0), r('Mortal al frente', 'Vuelta hacia adelante', { f: 1, ax: [0, -1], t: .74, p: 1300 }), r('Misty', 'Mortal al frente con 180', { f: 1, ax: [0, -1], y: 1, t: .9, p: 1900 }), s('Giro a la derecha', 'Cada toque suma 180', 1), r('Cork', 'Giro de 360 con el cuerpo tumbado', { y: 2, i: 1.3, t: .84, p: 1500 }), r('Mortal atrás', 'Vuelta hacia atrás', { f: 1, t: .74, p: 1200 }), r('Rodeo', 'Mortal atrás con 180', { f: 1, y: 1, t: .9, p: 2000 }), s('Giro a la izquierda', 'Cada toque suma 180', -1), r('Barrel roll', 'Vuelta de costado', { f: 1, ax: [1, 0], t: .78, p: 1400 })],
    est: [g('Pose en el aire', 'Estilo puro, sin agarrar', [0, 0], [0, 0, 0], .5, { es: 1 }), g('Estirado', 'Las dos manos a la tabla y el cuerpo volando atrás', [[.3, 1], [.3, -1]], [0, 0, -.12], .5, { sup: 1, p: 420 }), rocket, g('Airwalk', 'Mano a la punta y pies que caminan', [[.6, 1], 0], [0, 0, .35], .75, { l: .3, pie: [[.24, .2, .12], [-.26, .3, -.12]], p: 260 }), g('Judo', 'Pie de adelante al frente', [[.1, -1], 0], [.25, 0, .1], .8, { pie: [[.36, .26, .3], 0], p: 240 }), g('Sin manos', 'Encogido y con los brazos abiertos', [0, 0], [0, 0, 0], 1.02, { ab: 1 }), japan, stiffy, crail],
    duo: { 'act+cut': [b('Finger flip', 'Tomas la punta y haces girar la tabla con la mano', [0, 1, 0], .6, 1100, { con: 'punta' }), r('Remolino', 'Dos vueltas tumbado sobre la ola', { y: 4, i: 1.1, t: 1, p: 3400, e: 1 })],
      'act+gir': [r('Giro agarrado', 'Un 360 con Indy en un solo gesto', { y: 2, t: .8, p: 900, con: 'act' }), r('Doble tornillo', 'Dos vueltas de costado', { f: 2, ax: [1, 0], t: 1.15, p: 4000, e: 1 })],
      'act+est': [doble, r('Vuelo de Ícaro', 'Estirado y con un 360', { y: 2, t: 1, p: 3600, e: 1, con: 'sup' })],
      'cut+gir': [b('Big spin', 'La tabla da un 360 y el cuerpo un 180', [0, 1, 0], .6, 1300, { y: 1 }), r('Doble mortal', 'Dos vueltas atrás', { f: 2, t: 1.25, p: 4200, e: 1 })],
      'cut+est': [g('Sin pies', 'Los pies se sueltan y las manos sostienen la tabla', [[.34, 1], [.34, -1]], [0, 0, .2], .7, { pie: [[.05, .34, .3], [-.12, .38, -.3]], p: 420 }), r('Caída del titán', 'Mortal al frente con 360 y brazos abiertos', { f: 1, ax: [0, -1], y: 2, t: 1.05, p: 3800, e: 1, con: 'ab' })],
      'gir+est': [r('Layout', 'Mortal atrás con el cuerpo estirado', { f: 1, t: .92, p: 1700, con: 'es' }), r('Firma', 'Distinta en cada criatura', { t: 1.25, p: 5200, e: 1, firma: 1 })] }
  };
  /* ---------- Nieve: los pies van fijos, así que el segundo botón combina giros y mortales ---------- */
  const nieve = {
    act,
    cut: [r('Cork 540', 'Vuelta y media con el cuerpo tumbado', { y: 3, i: 1.35, t: 1, p: 2100 }), r('Tamedog', 'Mortal por encima de la punta', { f: 1, ax: [.25, -1], t: .78, p: 1500 }), r('Misty 540', 'Mortal al frente con vuelta y media', { f: 1, ax: [0, -1], y: 3, t: 1.15, p: 2900 }), r('Cork 720', 'Dos vueltas con el cuerpo tumbado', { y: 4, i: 1.35, t: 1.28, p: 3000 }), r('Rodeo 720', 'Mortal atrás con dos vueltas', { f: 1, y: 4, t: 1.4, p: 3700 }), r('Wildcat', 'Mortal por encima de la cola', { f: 1, ax: [.25, 1], t: .78, p: 1500 }), r('Cork 900', 'Dos vueltas y media con el cuerpo tumbado', { y: 5, i: 1.35, t: 1.55, p: 4000 }), r('Rodeo 540', 'Mortal atrás con vuelta y media', { f: 1, y: 3, t: 1.15, p: 2900 }), r('Underflip 540', 'Mortal cruzado con vuelta y media', { f: 1, ax: [.7, .7], y: 3, t: 1.15, p: 2950 })],
    gir: mar.gir,
    est: [g('Shifty', 'La tabla gira y el torso se queda', [0, 0], [0, 1.1, 0], .5, { ab: .6 }), rocket, g('Nuclear', 'Mano de atrás al talón de adelante', [0, [.34, -1]], [.45, -.2, .1], .98, { l: .15 }), g('Seatbelt', 'Mano de adelante a la cola', [[-.6, 1], 0], [0, -.35, -.3], .98, { l: -.3 }), g('Truck driver', 'Una mano en cada canto', [[.2, -1], [.16, 1]], [.1, 0, 0], 1.04, { p: 240 }), g('Cannonball', 'Una mano en cada punta', [[.64, 1], [-.64, 1]], [0, 0, 0], 1.08, { p: 300 }), japan, stiffy, crail],
    duo: { 'act+cut': [r('Cork agarrado', 'Un cork con Indy en un solo gesto', { y: 2, i: 1.3, t: .9, p: 1900, con: 'act' }), r('Triple cork 1440', 'Cuatro vueltas y tres veces tumbado', { y: 8, f: 1, i: 1.2, t: 1.75, p: 6200, e: 1 })],
      'act+gir': [mar.duo['act+gir'][0], r('Doble cork 1080', 'Tres vueltas y dos mortales', { y: 6, f: 2, t: 1.6, p: 5000, e: 1 })],
      'act+est': [doble, mar.duo['act+est'][1]],
      'cut+gir': [r('Rodeo 360', 'Mortal atrás con una vuelta', { f: 1, y: 2, t: 1, p: 2300 }), r('Doble rodeo', 'Dos mortales atrás con 720', { f: 2, y: 4, t: 1.55, p: 4800, e: 1 })],
      'cut+est': [g('Un pie', 'El pie de atrás se suelta', [[.1, -1], 0], [.2, 0, .15], .8, { pie: [0, [-.1, .2, .42]], p: 420 }), mar.duo['cut+est'][1]],
      'gir+est': mar.duo['gir+est'] }
  };

  /* Pose que acompaña a una vuelta con nombre */
  const CON = { punta: nose, sup: mar.est[1], ab: mar.est[5], es: g('Layout', '', [0, 0], [0, 0, 0], .08, { ab: .5, pi: -.35 }) };

  /* ---------- Motor ---------- */
  const entra = (S, I) => Object.assign(S, { t: 0, rot: 0, rv: 0, gq: undefined, gv: 8, gd: 0, gh: 0, fA: 0, fq: 0, fv: 1, fi: 0, iA: 0, iv: 1, im: 0, is: 1, gi: 0, gl: 0, gw: 0, gb: '', gT: 0, gs: {}, bi: 0, bt: 0, hb: [], hr: [], yn: 0, cp: 0, cq: 0, cx: Math.hypot(I.dx, I.dy) > .3 ? 1 : 0, fl: 0, // cx: la palanca que venía inclinada no gira hasta que vuelve al centro
    pb: {}, pv: { act: I.act, cut: I.cut, gir: I.gir, est: I.est }, an: null, lb: '', ld: 0 });
  const base = S => S.gq === undefined ? Math.round(S.rot / PI) * PI : S.gq;
  const falta = (S, t) => t.k === 's' ? (Math.abs(base(S) - S.rot) + PI) / 8 : t.t || .3;
  const foto = S => ({ gq: S.gq, gv: S.gv, gd: S.gd, fA: S.fA, fq: S.fq, fv: S.fv, fi: S.fi, iA: S.iA, iv: S.iv, im: S.im, gi: S.gi, gb: S.gb, bi: S.bi, bt: S.bt, hb: [...S.hb], hr: [...S.hr], yn: S.yn, cp: S.cp, cq: S.cq, gs: { ...S.gs }, gT: S.gT });
  function inicia(S, I, t, bt, rem, o) {
    if (t.k === 'g') { S.gi = t.id; S.gb = bt; return 1; }
    if (t.k === 'b' && S.bi && S.bt < 1 || t.f && S.fA < S.fq || t.i && S.iA || t.firma && S.fA < S.fq) return 0;
    if (rem < falta(S, t) + .05 && o.asis) { o.aviso('Más altura'); return 0; }
    const sg = Math.abs(I.rx) > .3 ? Math.sign(I.rx) : S.gd || o.lado || -1;
    if (t.con && t.con !== 'act') { S.cp = CON[t.con].id; S.cq = t.t * (t.con === 'punta' ? .45 : .95); }
    if (t.k === 's') { S.gq = base(S) + sg * PI; S.gd = sg; S.gh = 0; S.gv = 8; return 1; }
    if (t.k === 'b') { S.bi = t.id; S.bt = .001; S.hb.push(t.id); if (t.y) { S.gq = base(S) + sg * PI * t.y; S.gd = sg; S.gh = -9; S.gv = PI * t.y / t.t; S.yn += sg * t.y; } return 1; }
    if (t.y) { S.gq = base(S) + sg * PI * t.y; S.gd = sg; S.gh = -9; S.gv = Math.max(PI * t.y / t.t, 6); S.yn += sg * t.y; }
    if (t.f || t.firma) { S.fA = 0; S.fq = t.firma ? o.firma[2] : t.f; S.fv = S.fq / t.t; S.fi = t.id; }
    if (t.i) { S.iA = .001; S.iv = 1 / t.t; S.im = t.i; S.is = sg; }
    if (t.con === 'act') { S.gi = indy.id; S.gb = bt; } S.hr.push(t.id); return 1;
  }
  function paso(S, I, dt, rem, o) { // rem: segundos que faltan para caer. o: { tb, asis, lleno, gasta(t), aviso(txt), lado, firma }
    const d = dir(I.dx, I.dy); if (Math.hypot(I.dx, I.dy) < .3) S.cx = 0;
    for (const k of BT) {
      if (!I[k]) { S.pb[k] = S.pv[k] = 0; continue; }
      if (S.pb[k] || S.pv[k] && S.t < .12) continue;
      S.pv[k] = 0; const q = BT.find(x => x !== k && I[x] && S.pb[x] && S.t - S.pb[x] < VENT); S.pb[k] = S.t || .001;
      if (q) { // dos botones a la vez: anula lo que empezó el primero
        const key = BT.indexOf(q) < BT.indexOf(k) ? q + '+' + k : k + '+' + q, [n1, e1] = o.tb.duo[key]; if (S.an) Object.assign(S, S.an, { an: null });
        if (o.lleno && !S.fl && rem > falta(S, e1) + .05) { if (inicia(S, I, e1, k, rem, o)) { S.fl = e1.id; o.gasta(e1); } } else inicia(S, I, n1, k, rem, o); S.lb = ''; S.cx = d ? 1 : 0; continue;
      }
      S.an = foto(S); S.lb = k; S.ld = d; if (d && Math.abs(S.rv) < 2.5) S.cx = 1; inicia(S, I, o.tb[k][d], k, rem, o);
    }
    if (S.lb && I[S.lb] && !S.ld && d && S.t - S.pb[S.lb] < .11 && S.an) { const k = S.lb; Object.assign(S, S.an); S.ld = d; S.cx = 1; inicia(S, I, o.tb[k][d], k, rem, o); } // la dirección llegó un instante después del botón
    if (S.gq !== undefined) { S.gh += dt; const e = S.gq - S.rot; if (I.gir && S.gh > .18 && Math.abs(e) < .6 && rem > .55) S.gq += PI * S.gd; S.rv = S.gv * Math.sign(e); if (Math.abs(e) <= S.gv * dt) { S.rot = S.gq; S.gq = undefined; S.rv = 0; } else S.rot += S.rv * dt; }
    else { const x = S.cx || S.fl ? 0 : I.x; S.rv += (x * 6.6 - S.rv) * Math.min(1, dt * 7); S.rot += S.rv * dt; if (Math.abs(x) < .15) S.rot += (Math.round(S.rot / PI) * PI - S.rot) * Math.min(1, dt * [2, 3.5, 8][o.asis]); }
    if (S.fA < S.fq) { S.fA = Math.min(S.fq, S.fA + S.fv * dt); const t = T[S.fi]; if (S.fA > S.fq - .12 && I.gir && t.f === 1 && !t.y && !t.e && rem > 1 / S.fv + .12) { S.fq++; S.hr.push(t.id); } }
    if (S.iA) { S.iA += S.iv * dt; if (S.iA >= 1) S.iA = 0; }
    if (S.bi && S.bt < 1) S.bt = Math.min(1, S.bt + dt / T[S.bi].t);
    if (S.gi) { if (I[S.gb] && S.t > .1) { S.gT += dt; S.gs[S.gi] = (S.gs[S.gi] || 0) + dt; } else if (!I[S.gb]) S.gi = 0; }
    if (S.cq > 0) { S.cq -= dt; if (!S.gi) S.gl = S.cp; } if (S.gi) S.gl = S.gi; S.gw += ((S.gi || S.cq > 0 ? 1 : 0) - S.gw) * Math.min(1, dt * 9);
  }
  /* Caída: o bien { mal: motivo }, o la lista de trucos con sus puntos */
  function cae(S, o) { // o: { tol, asis, firme, firma, nom(medias) }
    const n = Math.round(S.rot / PI), err = Math.abs(S.rot - n * PI) * 57.2958, tarde = !!S.gi && S.gT > .15;
    if (S.fA < S.fq - .1 || S.iA && S.iA < .86) return { mal: 'Vuelta incompleta' };
    if (S.bi && S.bt < .85) return { mal: 'La tabla no terminó de girar' };
    if (err > 62 * o.tol * [.75, 1, 1.4][o.asis]) return { mal: 'Tabla cruzada' };
    if (tarde && err > 30 && !o.firme) return { mal: 'Soltaste tarde' };
    const L = [], ya = {}, deg = Math.abs(n) * 180, lib = n - S.yn;
    for (const i of S.hr) ya[i] = (ya[i] || 0) + 1;
    for (const i in ya) { const t = T[i], c = ya[i]; L.push([t.firma ? 'Firma: ' + o.firma[0] : (c > 2 ? 'Triple ' : c > 1 ? 'Doble ' : '') + (c > 1 ? t.n.toLowerCase() : t.n), t.p * c * (c > 1 ? 1.5 : 1), t]); }
    for (const i of S.hb) L.push([T[i].n, T[i].p, T[i]]); if (S.hb.length > 1) L.push(['Tabla doble', 700]);
    for (const i in S.gs) if (S.gs[i] > .15) L.push([T[i].n, 150 + (T[i].p || 0) + S.gs[i] * 420, T[i]]);
    if (lib) { const k = Math.abs(lib); L.push([o.nom(lib) + ' ' + k * 180, k < 9 ? [0, 220, 560, 1000, 1700, 2600, 3600, 4700, 6000][k] : 6000 + (k - 8) * 1400]); }
    if (Object.values(S.gs).filter(x => x > .15).length > 1) L.push(['Cambio de agarre', 520]); if (S.gT > .4 && deg >= 360) L.push(['Giro con agarre', 350 + deg]);
    return { n, deg, tarde, limpio: err < 32 * o.tol && !tarde, err, L };
  }
  const hace = S => S.fA < S.fq || S.iA || S.gq !== undefined || S.bi && S.bt < 1; // hay algo a medio girar
  /* Lo que se lee mientras vuela */
  function texto(S, firma) {
    const a = [], n = Math.floor((Math.abs(S.rot) * 57.3 + 20) / 180) * 180, u = S.hr[S.hr.length - 1]; if (S.fl) a.push(T[S.fl].firma ? firma[0] : T[S.fl].n); else if (u) a.push(T[u].n);
    if (S.bi) a.push(T[S.bi].n); if (n && !u) a.push('Giro ' + n); if (S.gi) a.push(T[S.gi].n); return a.join(' + ');
  }
  return { FL, BT, T, dir, mar, nieve, entra, paso, cae, hace, texto, falta };
})();
