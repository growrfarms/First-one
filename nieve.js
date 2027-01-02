'use strict';
/* Nieve: física de la tabla, trucos, modos y pantallas. Requiere THREE, montes.js, ladera.js y aire.js.
   Se baja hacia +x; +z queda a la derecha. S.th: rumbo sobre la superficie, positivo hacia la izquierda */
function crearNieve(X) {
const { $, clamp, lerp, ss, v3, rnd, calm, fmt, f1, azar, big, U, cam, camP, camL, mar, man, rider, I, emit, sfx, son, say, store, trick, bank, wipe, con, FM, AO, AIRE, orienta, setPose, primera, basis, save, vida, luzDe, cuenta0, teclas } = X;
const NV = save.nv, { L: MT, PAL, TIPOS } = MONTES, GR = 9.81, GA = 10.5, PI = Math.PI;
let ter = null, C = null, cC = '', S = X.S, T = 0, obs = [], pun = [], latW = 0;
let nx = 0, ny = 1, nz = 0, ax = 1, ay = 0, az = 0, bx = 0, by = 0, bz = 1;
const dif = (a, b) => { const d = (a - b) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
/* Normal y ejes sobre la superficie: a, pendiente abajo; b, derecha */
function ejes(p) { const l = Math.hypot(p.gx, 1, p.gz); nx = -p.gx / l; ny = 1 / l; nz = -p.gz / l; const q = Math.sqrt(1 - nx * nx); ax = q; ay = -nx * ny / q; az = -nx * nz / q; bx = ay * nz - az * ny; by = az * nx - ax * nz; bz = ax * ny - ay * nx; }
const pon = (v, th) => { const c = Math.cos(th) * v, s = Math.sin(th) * v; S.vx = c * ax - s * bx; S.vy = c * ay - s * by; S.vz = c * az - s * bz; };
const rumbo = x => -Math.atan((C.eje(x + 7) - C.eje(x - 1)) / 8), rv = () => rider.cfg.postura ? -1 : 1;

/* ---------- Catálogo de trucos sobre la nieve ---------- */
const TRU = {
  Nieve: [['Carving', 'Inclina la palanca a un lado y suelta'], ['Carving de potencia', 'Carving a más de 70 km/h'], ['Carving tendido', 'Mantén {cut} con la palanca a un lado'], ['Mano en la nieve', 'Carving con {est}'], ['Curvas enlazadas', 'Tres curvas seguidas, a un lado y al otro. Dan velocidad'], ['Slash', '{cut}'], ['Frenazo', 'Mantén {cut} con la palanca atrás'], ['Giro 180 en la nieve', '{gir}, un toque'], ['Giro 360 en la nieve', 'Mantén {gir}'], ['Derrape', 'Mantén {gir} con la palanca a un lado'], ['Trompo en la nieve', '{cut} y {gir} a la vez. Gasta un tercio de la barra'], ['Nose press', 'Mantén {est} con la palanca adelante'], ['Tail press', 'Mantén {est} con la palanca atrás'], ['Butter 360', '{gir} y {est} a la vez'], ['Estilo', 'Mantén {est}'], ['Cambio de guardia', 'Dos toques a {est}'], ['Ollie', 'Carga con {act} y suelta'], ['Nollie', 'Ollie con la palanca adelante'], ['Entre los pinos', 'Pasa muy cerca de un pino a toda velocidad']],
  Troncos: [['50-50', 'Súbete a un tronco y sigue derecho'], ['Boardslide', 'Mantén {cut}'], ['Lipslide', 'Mantén {cut} con la palanca a un lado, o cae ya cruzado'], ['Noseslide', 'Mantén {cut} con la palanca adelante'], ['Tailslide', 'Mantén {cut} con la palanca atrás'], ['Nose press en el tronco', 'Mantén {est} con la palanca adelante'], ['Tail press en el tronco', 'Mantén {est} con la palanca atrás'], ['Estilo en el tronco', 'Mantén {est}'], ['Giro en el tronco', 'Toca {gir}'], ['Tronco completo', 'Recórrela de punta a punta']],
  Quebrada: [['Aéreo en el tubo', 'Sube por la pared de la quebrada. Mantén {act} en la curva para ganar fuerza y suelta en el borde'], ['Altura', 'Sal al menos 2 m por encima del borde'], ['Slash en el borde', '{cut} al llegar al borde con poca fuerza'], ['Handplant', '{est} al llegar al borde con poca fuerza']],
  Salto: [['Salto', 'Suelta {act} justo en el filo para llegar más lejos'], ['Frontside', 'Giro hacia el lado del pecho: {gir}'], ['Backside', 'Giro hacia la espalda: {gir} con la palanca a la derecha; a la izquierda si vas goofy'], ['Giro con agarre', 'Agarre y giro de 360 o más'], ['Cambio de agarre', 'Dos agarres en el mismo salto'], ['Caída de revés', 'Cae mirando atrás'], ['Caída limpia', 'Cae derecho y sin agarrar'], ['Caída perfecta', 'Cae justo en la línea']]
};
let NOM = null; const nombres = () => NOM || (NOM = [...new Set(Object.values(TRU).flat().map(x => x[0]))].sort((a, b) => b.length - a.length));

/* ---------- Estado ---------- */
const nuevo = o => Object.assign(AIRE.entra({ st: 'face', nie: 1, x: 0, y: 0, z: 0, vx: 4, vy: 0, vz: 0, v: 5, th: 0, sp: 4, turn: 0, charge: 0, sw: 0, sl: 0, re: 0, sep: 0, safe: 1.2, tap: 9, cP: 1, gP: 1, eP: 1, aP: 0, rl: -9, rc: 0, cT: -9, cN: 0, cO: 0, cs: 0, ca: 0, cm: 0, cth: 0, lb: 1, cL: -9 }, I), LIB, { st: 'face' }, o);
/* Todo lo que se corta al salir al aire, subir a una baranda o caer */
const LIB = { charge: 0, sl: 0, sla: 0, td: 0, fz: 0, dO: 0, dT: 0, der: 0, g3: 0, g2: 0, tr: 0, bu: 0, np: 0, tp: 0, est: 0, mn: 0, cg: 0, cs: 0, cm: 0, ri: 0, hp: 0, pip: 0, tube: 0, sep: 0, re: 0, cel: 0, flo: 0, hs: 0, hi: 0, ac: 0, fr: 0, rem: 0, ol: 0, nar: 0, bol: 0, cf: 0, ct: 0, c3: 0, sn: 0, fl: 0 };
function coloca(x, v, th = 0) { const z = C.eje(x), p = C.piso(x, z); S = X.S = nuevo({ x, y: p.y, z }); ejes(p); S.th = rumbo(x) + th; pon(v, S.th); S.sp = v; man.visible = true; rider.board.position.set(0, 0, 0); rider.board.rotation.set(0, 0, 0); if (ter) ter.rastro.limpia(); }
/* Vuelve a la bajada después de una caída, lejos de rampas y árboles */
function nace() {
  const J = X.J; if (J.nieve === 'gigante') { coloca(0, 5); return; }
  let x = S.x + 3; for (const k of C.K) if (k.t >= 0 && x > k.x - k.l - 34 && x < k.x + k.T + 6) x = k.x + k.T + k.D * .5; for (const r of C.RI) if (x > r.x0 - 9 && x < r.x1) x = r.x1 + 2; if (C.pipe && C.kp(x) > .5) { coloca(x, 13, Math.random() < .5 ? .95 : -.95); } else coloca(x, 9); S.safe = 1.4;
}

/* ---------- Física ---------- */
function step(dt) {
  S = X.S; if (X.furia && (X.furia.q -= dt) <= 0) X.furia = null; T = X.T += dt; S.safe -= dt; S.t += dt; S.tap += dt;
  const cE = I.cut && !S.cP, gE = I.gir && !S.gP, eE = I.est && !S.eP, su = S.st === 'face'; S.cP = I.cut; S.gP = I.gir; S.eP = I.est; S.ac = lerp(S.ac || 0, su && !S.ri ? I.up : 0, Math.min(1, dt * 7)); S.fr = lerp(S.fr || 0, su && !S.ri ? I.down : 0, Math.min(1, dt * 9)); S.cel = Math.max(0, S.cel - dt);
  if (su) S.ri ? baranda(dt, gE) : S.hp ? planta(dt) : suelo(dt, cE, gE, eE); else if (S.st === 'air') aire(dt); else caido(dt);
  S = X.S; if (X.combo.length && S.st === 'face' && !S.ri) { X.comboT -= dt; if (X.comboT <= 0) bank(); }
  if (X.comboLost > 0) X.comboLost -= dt; ambiente(dt);
}
/* Nieve que levanta el canto. k: fuerza; s: hacia qué lado sale (1 derecha) */
function polvo(n, k, s) { for (let i = 0; i < n; i++) { const f = rnd(-.75, .75), c = Math.cos(S.th + (S.re || 0)), d = Math.sin(S.th + (S.re || 0)), g = i % 3; emit(S.x + (c * ax - d * bx) * f, S.y + .05 + (c * ay - d * by) * f, S.z + (c * az - d * bz) * f, S.vx * .45 + bx * s * k * rnd(1.5, 5) + rnd(-1, 1), S.vy * .45 + ny * rnd(1, 2.6) * k + by * s * k * 3 + rnd(0, 1), S.vz * .45 + bz * s * k * rnd(1.5, 5) + rnd(-1, 1), g ? rnd(.03, .1) : rnd(.28, .7) * (.7 + k * .5), rnd(.35, .95), g ? 8 : 2.6, g ? .95 : .5); } }
function nube(n, f = 4, t = .7) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(.3, 1) * f, g = i % 3; emit(S.x + rnd(-.5, .5), S.y + .1, S.z + rnd(-.5, .5), S.vx * .5 + Math.cos(a) * v, rnd(.2, .8) * f + Math.max(-3, S.vy * .3), S.vz * .5 + Math.sin(a) * v, g ? rnd(.04, .13) : rnd(.4, 1.1) * t, rnd(.4, 1.1), g ? 9 : 2.8, g ? .95 : .5); } }
const TB = () => X.TB, PIERDE = 'La montaña te frenó';

function suelo(dt, cE, gE, eE) {
  let p = C.piso(S.x, S.z); ejes(p); const P = C.pipe, enP = P && C.kp(S.x) > .6, u = S.z - C.eje(S.x), au = Math.abs(u), fue = P ? 0 : ss(.4, 4, au - C.w(S.x)), hc = rumbo(S.x), tb = TB(), fin = S.x > C.L + 3;
  const a0 = S.vx * ax + S.vy * ay + S.vz * az, b0 = -(S.vx * bx + S.vy * by + S.vz * bz); let tv = Math.atan2(b0, a0), v = Math.hypot(a0, b0);
  const hx = Math.abs(I.rx) > .38 && Math.abs(I.ry) < .72, aba = I.ry < -.55, arr = I.ry > .55, lib = !S.g3 && !S.tr && !S.bu && !S.sla && !S.fz, sg = Math.sign(I.rx || S.turn || S.lb), enR = p.k && p.k.t >= 0;
  // dos botones a la vez: trompo o butter
  if ((cE && I.gir || gE && I.cut) && !S.tr && !S.bu && S.sla < .5 && S.g3 < .6) { if (X.spec >= .34) { X.spec -= .34; Object.assign(S, { sla: 0, g3: 0, dO: 0, td: 0, fz: 0, tr: .001 }); son('tube'); } else AO.aviso('Falta barra'); }
  else if ((eE && I.gir || gE && I.est) && !S.bu && !S.tr && S.g3 < .6) { Object.assign(S, { g3: 0, dO: 0, est: 0, np: 0, tp: 0, bu: .001, sd: sg }); son('nieve'); }
  else {
    if (cE && lib) { if (aba) S.fz = .001; else if (!hx) { S.sla = .001; S.sd = -(S.sd || 1); if (Math.abs(I.rx) > .2) S.sd = sg; S.cL = T; son('corte'); } }
    if (gE && lib) { if (hx) { S.dO = 1; S.dT = 0; } else { S.g3 = .001; S.g2 = 0; S.sd = sg; son('nieve'); } }
    if (eE) { if (S.tap < .32 && lib) { S.sw = S.sw ? 0 : 1; S.cg = 1; S.tap = 9; trick('Cambio de guardia', 120); } else S.tap = 0; }
  }
  if (S.dO) { S.dT += dt; if (!I.gir) { if (S.dT < .17 && lib) { S.g3 = .001; S.g2 = 0; S.sd = sg; } S.dO = 0; } } if (S.cg) S.cg = Math.max(0, S.cg - dt * 3);
  if (S.tr) { S.tr += dt / .8; if (S.tr >= 1) { S.tr = 0; trick('Trompo en la nieve', 700); polvo(26, 1.2, 1); } }
  if (S.bu) { S.bu += dt / 1; if (S.bu >= 1) { S.bu = 0; trick('Butter 360', 620); } }
  if (S.g3) { S.g3 += dt / .46; if (S.g3 >= 1) { if (I.gir && !S.g2) { S.g2 = 1; S.g3 = .001; } else { S.g3 = 0; if (!S.g2) S.sw = S.sw ? 0 : 1; trick(S.g2 ? 'Giro 360 en la nieve' : 'Giro 180 en la nieve', S.g2 ? 480 : 200); polvo(16, .8, sg); } } }
  if (S.sla) { S.sla += dt / .55; v -= 3.6 * dt; polvo(Math.random() < dt * 220 ? 5 : 0, 1.5, S.sd); if (S.sla >= 1) { S.sla = 0; trick('Slash', 160 + v * 9); enlaza(S.sd); } }
  if (S.fz) { S.fz += dt; v = Math.max(1.5, v - 15 * dt); polvo(Math.random() < dt * 260 ? 6 : 0, 1.6, S.lb); if (!I.cut || v < 3) { if (S.fz > .35) trick('Frenazo', 140 + S.fz * 200); S.fz = 0; } }
  const der = S.dO && S.dT > .12 && Math.abs(I.x) > .25 && v > 5; if (der) { S.der += dt; v -= 3.4 * dt; } else if (S.der) { if (S.der > .3) trick('Derrape', 150 + Math.min(S.der, 1.3) * 280); S.der = 0; } S.sl += ((der ? I.x : 0) - S.sl) * Math.min(1, dt * 8);
  const td = I.cut && hx && lib && !der && !S.dO && v > 6; if (td) { S.td += dt; if (S.td > .1) polvo(Math.random() < dt * 130 ? 4 : 0, 1, -Math.sign(S.turn || 1)); } else { if (S.td > .4) { trick('Carving tendido', 240 + Math.min(S.td, 2.2) * 330); S.cL = T; enlaza(S.cs || sg); } S.td = 0; }
  // posturas sobre una punta y estilo
  const np = I.est && arr && lib && !td, tp = I.est && aba && lib, es = I.est && lib && !np && !tp && !hx && !S.cg && S.t > .2;
  const suma = (k, si, n, b, r, m = .45) => { if (si) S[k] += dt; else { if (S[k] > m) trick(n, b + Math.min(S[k], 3) * r); S[k] = 0; } }; suma('np', np, 'Nose press', 130, 250); suma('tp', tp, 'Tail press', 130, 250); suma('est', es, 'Estilo', 80, 110, .6);
  // rumbo: a más palanca, curva más cerrada; suelta, la tabla sigue la pista, o la velocidad si va por el medio tubo
  const agar = lerp(24, 16, fue) * (td ? 1.32 : 1) * tb.g * (con('tierra') ? 1.15 : 1), w = ss(.04, .24, Math.abs(I.x)), rate = Math.min(2.7, agar * 1.22 / Math.max(v, 5)) * save.sen * (der ? 1.3 : 1) * (1 - .25 * S.charge); S.turn += ((fin ? 0 : I.x) - S.turn) * Math.min(1, dt * 11);
  const meta = enP ? tv : hc + (fin ? clamp(u * .03, -.3, .3) : guia(u, hc)); S.th += S.turn * rate * dt * w + dif(meta, S.th) * Math.min(1, dt * (enP ? 5 : [.9, 1.7, 2.6][save.asis])) * (1 - w); { const m = enP ? 1.5 : 1.72; S.th = hc + clamp(dif(S.th, hc), -m, m); }
  carva(dt, der, td, v);
  // el canto lleva la velocidad hacia donde apunta la tabla; lo que no alcanza a girar, derrapa y frena
  { const e = dif(S.th, tv), m = agar / Math.max(v, 3) * dt; tv += clamp(e, -m, m); const q = Math.abs(dif(S.th, tv)); if (q > .05) { v -= 5.6 * Math.min(1, q * 1.3) * dt; if (Math.random() < dt * 60) polvo(3, Math.min(1.4, q * 1.6), -Math.sign(e)); } }
  const ray = con('rayo'), k = (.0078 - .0018 * I.up) / (tb.v * tb.v * (ray ? 1.32 : 1)), pol = fue * (rider.cfg.tnv === 2 ? .025 : .06);
  v += (I.up * .6 + (ray ? .8 : 0) - k * v * v - (.035 + pol) * GR * ny - (fin ? 5 : 9 * I.down * (enP ? .7 : 1)) - Math.abs(S.turn) * .35) * dt; if (v < 5 && !I.down && !S.fz && !fin) v += 4 * dt; v = Math.max(fin ? 0 : .8, v);
  if (enP) { const ve = Math.sqrt(v * v + 2 * GR * Math.max(0, S.y - C.base(S.x, C.eje(S.x)))), q = 14.6 * tb.v; if (au > P.b) v += (2 + (I.act ? 4 : 0) + 1.5 * I.up) * clamp((q - ve) / 4, 0, 1) * dt; if (ve > q) v -= (ve - q) * 3 * dt; } // bombeo en la curva
  S.lb = Math.abs(S.turn) > .3 ? Math.sign(S.turn) : S.lb || 1; const re = S.tr ? ss(0, 1, S.tr) * 2 * PI * S.sd : S.bu ? ss(0, 1, S.bu) * 2 * PI * S.sd : S.sla ? Math.sin(PI * S.sla) * 1.25 * S.sd : S.fz ? 1.4 * S.lb * Math.min(1, S.fz * 7) : S.fr * 1.05 * S.lb; S.re = S.tr || S.bu ? re : S.re + (re - S.re) * Math.min(1, dt * 14); if (S.fr > .3 && v > 5) polvo(Math.random() < dt * 90 * S.fr ? 4 : 0, .9, -S.lb);
  pon(v, tv); S.vx += GR * ny * nx * dt; S.vy += GR * (ny * ny - 1) * dt; S.vz += GR * ny * nz * dt;
  // saltar
  S.charge = clamp(S.charge + (I.act ? dt * 1.9 : -dt * 4), 0, 1); const suel = S.aP && !I.act, cg = S.qc || 0; S.aP = I.act; if (I.act) S.qc = S.charge;
  if (suel && cg > .12) { if (enR || enP && au > P.b + 1.2) { S.rl = T; S.rc = cg; } else if (lib || S.td) { S.vx += nx * (2.2 + 2.9 * cg) * tb.a; S.vy += ny * (2.2 + 2.9 * cg) * tb.a * (con('viento') ? 1.15 : 1); S.vz += nz * (2.2 + 2.9 * cg) * tb.a; return despega({ ol: arr ? 2 : 1 }); } }
  const ox = S.x, oz = S.z; S.x += S.vx * dt; S.z += S.vz * dt; const yb = S.y + S.vy * dt;
  if (enP) { const u2 = S.z - C.eje(S.x), s = Math.sign(u2); if (Math.abs(u2) >= P.a - .03 && au < P.a + .2 && S.vz * s > 0) return borde(s, yb); }
  for (const i of rielesCerca()) if (Math.abs(S.x - i.r.x0) < .6 && Math.abs(S.z - i.r.z0) < i.tol) { S.y = yb; return sube(i); }
  p = C.piso(S.x, S.z); let dy = yb - p.y;
  if (dy > .1 + .009 * v) { S.y = yb; return despega({ k: p0k(ox, oz) }); } // se acabó la rampa
  if (dy < -(.32 + .022 * v)) { S.z = oz; S.x = ox + S.vx * dt * .3; S.vz *= -.5; S.vx *= .82; S.th = hc; p = C.piso(S.x, S.z); if (S.y - p.y < -.7) { S.x = ox - .1; p = C.piso(S.x, S.z); } } // el costado de una rampa
  ejes(p); S.y = p.y; const v1 = Math.hypot(S.vx, S.vy, S.vz), vn = S.vx * nx + S.vy * ny + S.vz * nz; S.sep = Math.max(0, S.sep + vn - GR * ny * dt); S.vx -= nx * vn; S.vy -= ny * vn; S.vz -= nz * vn;
  const v2 = Math.hypot(S.vx, S.vy, S.vz); if (v2 > .1 && Math.abs(vn) < .15 * v1) { const q = v1 / v2; S.vx *= q; S.vy *= q; S.vz *= q; } S.sp = Math.hypot(S.vx, S.vy, S.vz);
  if (S.sep > 1.7) { S.vx += nx * S.sep; S.vy += ny * S.sep; S.vz += nz * S.sep; return despega({}); }
  choca(); if (fue > .5 && Math.random() < dt * S.sp * 1.6) polvo(2, .7, Math.random() < .5 ? 1 : -1); if (Math.abs(S.turn) > .45 && S.sp > 7 && Math.random() < dt * 70 * Math.abs(S.turn)) polvo(3, .45 + S.sp * .025, -Math.sign(S.turn));
}
const p0k = (x, z) => C.cual(x, z);
/* Con la palanca suelta, la tabla busca el centro y se alinea con la próxima rampa o baranda */
function guia(u, hc) { const f = pun.find(q => q.x > S.x + .5); if (f && f.x - S.x < 34 && Math.abs(f.u - u) < f.t + save.asis * .7) return clamp((u - f.u) / Math.max(5, f.x - S.x) * 1.5, -.32, .32); const q = Math.abs(u) - C.w(S.x) * .7; return q > 0 ? clamp(Math.sign(u) * q * .03, -.3, .3) * save.asis : 0; }
function carva(dt, der, td, v) {
  const s = Math.abs(S.turn) > .4 && !der && !S.g3 && !S.sla && !S.tr && !S.bu ? Math.sign(S.turn) : 0; if (s === S.cs) { if (s) { S.ca += dt; if (I.est && !td) S.cm += dt; } return; }
  const w = Math.abs(dif(S.th, S.cth)); if (S.cs && w > .55 && S.ca > .3 && T - S.cL > .4) { const m = S.cm > .25, f = v > 19.4; trick(m ? 'Mano en la nieve' : f ? 'Carving de potencia' : 'Carving', m ? 300 : f ? 240 : 130); enlaza(S.cs); }
  S.cs = s; S.ca = S.cm = 0; S.cth = S.th;
}
function enlaza(o) { S.cN = T - S.cT < 2.8 && o !== S.cO ? S.cN + 1 : 1; S.cT = T; S.cO = o; if (S.cN > 1) { const q = 1 + .5 / Math.max(6, S.sp); S.vx *= q; S.vy *= q; S.vz *= q; } if (S.cN >= 3) trick('Curvas enlazadas', 120 + Math.min(S.cN, 6) * 80); }

/* ---------- Aire ---------- */
/* Segundos que faltan para tocar la nieve, y dónde */
const cae = { x: 0, z: 0, gx: 0, gz: 0 };
function falta() { let t = 0, d0 = S.y - C.base(S.x, S.z); for (let i = 0; i < 90; i++) { const t1 = t + .06, x = S.x + S.vx * t1, z = S.z + S.vz * t1, d = S.y + S.vy * t1 - GA * t1 * t1 / 2 - C.base(x, z); if (d <= 0 && (S.vy - GA * t1 < 0)) { t += .06 * clamp(d0 / (d0 - d || 1), 0, 1); break; } d0 = d; t = t1; } cae.x = S.x + S.vx * t; cae.z = S.z + S.vz * t; return t; }
function despega(o) {
  const k = o.k, tb = TB(), vi = con('viento') ? 1.15 : 1, pf = k && T - S.rl < .22, sale = Math.hypot(S.vx, S.vz) || 1, p0 = S.vy / sale; let pop = 0;
  if (k && k.t >= 0) { // las piernas absorben el exceso de la rampa; la salida a tiempo suma altura
    const g = (C.suelo0(S.x + 2, S.z) - C.suelo0(S.x - 4, S.z)) / 6, l = Math.hypot(1, g), w = (S.vy - g * S.vx) / l, m = 7 + k.t * .9; pop = (pf ? 1 + 1.2 * S.rc : I.act ? .3 + .7 * S.charge : .1) * tb.a * vi + (w > m ? (m - w) * .8 : 0); S.vx -= g / l * pop; S.vy += pop / l;
  }
  const y = S.y; AIRE.entra(S, I); Object.assign(S, LIB, { st: 'air', y, y0: y, top: 0, p0: clamp(p0, -.8, .9), th: Math.atan2(-S.vz, S.vx), ol: o.ol || 0, kt: k ? k.t : -2, x0: S.x, pip: 0, gr: 0 }, o.x); S.sp = Math.hypot(S.vx, S.vy, S.vz); S.rem = 0;
  nube(k || o.ol ? 14 : 5, 2.4, .6); son('air'); if (pf) { X.stats.perf++; AO.aviso('¡Despegue perfecto!'); }
}
function aire(dt) {
  { const k = 1 - .0048 * Math.hypot(S.vx, S.vz) * dt * (S.pip ? 0 : 1); S.vx *= k; S.vz *= k; } S.vy -= GA * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.z += S.vz * dt; S.sp = Math.hypot(S.vx, S.vy, S.vz); const P = C.pipe, r = falta(); S.gr = r; S.top = Math.max(S.top, S.y - (S.pip ? C.base(S.x, C.eje(S.x) + S.pip * (P.a + .5)) : C.base(S.x, S.z)));
  AIRE.paso(S, I, dt, r, AO); if (S.vy < 2 && S.t > .12) for (const i of rielesCerca()) { const q = i.q, y = lerp(i.r.y0, i.r.y1, q), z = lerp(i.r.z0, i.r.z1, q); if (q >= -.02 && q < .97 && Math.abs(S.z - z) < i.tol && S.y < y + .12 && S.y > y - .6 + S.vy * dt) return sube(i); }
  if (choca()) return; const p = C.piso(S.x, S.z); if (S.y <= p.y && S.t > .03) aterriza(p);
}
const nomG = n => (S.sw ? 'Switch ' : '') + (n * rv() * (S.sw ? -1 : 1) > 0 ? 'Frontside' : 'Backside'), opc = t => ({ tol: TB().e * (con('tierra') ? 1.7 : 1) * t, asis: save.asis, firme: con('tierra'), firma: FM(), nom: nomG });
function aterriza(p) {
  ejes(p); const vn = -(S.vx * nx + S.vy * ny + S.vz * nz), sue = S.y - p.y, c = AIRE.cae(S, opc(1)); if (c.mal) { S.y = p.y; return wipe(c.mal); } if (vn > 17.5 + 2.5 * save.asis + (con('tierra') ? 5 : 0)) { S.y = p.y; return wipe('Caída plana'); }
  const st = X.stats, algo = c.L.length, pip = S.pip, to = S.top, lar = Math.hypot(S.x - S.x0, S.z - S.z0 || 0), J = X.J, t = S.t, fl = S.fl, ol = S.ol; st.air = Math.max(st.air, to); st.spin = Math.max(st.spin, c.deg); st.vuelo = Math.max(st.vuelo || 0, t); if (pip) st.borde = Math.max(st.borde || 0, to);
  const dob = pip && con('agua') ? 2 : 1; for (const [n, q, x] of c.L) trick(n, q * dob, x); if (fl) X.activa(); if (!algo && (t > .55 || ol)) trick(ol ? (ol > 1 ? 'Nollie' : 'Ollie') : pip ? 'Aéreo en el tubo' : 'Salto', 60 + to * 45); if (pip && to > 2) trick('Altura ' + f1(to) + ' m', to * 90 * dob); if (c.n % 2) trick('Caída de revés', 140);
  const pf = algo && c.limpio && c.err < 6; if (pf) { trick('Caída perfecta', 320); st.perf++; } else if (c.limpio && algo) trick('Caída limpia', 170);
  const du = vn > 13 && !con('tierra'); S.y = p.y; S.vx += nx * vn; S.vy += ny * vn; S.vz += nz * vn; const q = (pf ? 1.03 : !algo || c.limpio ? 1 : .86) * (du ? .8 : 1); S.vx *= q; S.vy *= q; S.vz *= q;
  const sw = c.n % 2 ? 1 - (S.sw ? 1 : 0) : S.sw; AIRE.entra(S, I); Object.assign(S, LIB, { st: 'face', sw, cae: 1, safe: .4, turn: 0, tap: 9, aP: I.act, qc: 0 }); const a = S.vx * ax + S.vy * ay + S.vz * az, b = -(S.vx * bx + S.vy * by + S.vz * bz); S.th = Math.atan2(b, a); S.cth = S.th; S.sp = Math.hypot(a, b);
  rider.golpe(clamp(vn * .7, 3, 9)); nube(clamp(vn * 5, 8, 60) | 0, clamp(vn * .45, 1.5, 5.5), .8); X.shake = calm ? 0 : clamp(vn * .035, .05, .45); son('suelo'); if (X.mode === 'play' && t > .6) say(pf ? '¡Caída perfecta!' : du ? 'Caída dura' : algo && !c.limpio ? 'Caída justa' : ''); if (J.nieve === 'gigante' && t > .8) J.lar = lar;
}
/* Borde del medio tubo: con fuerza se sale; sin ella, se vuelve o se planta la mano */
function borde(s, yb) {
  const P = C.pipe, e = C.eje(S.x), gp = (C.base(S.x + 1, e) - C.base(S.x - 1, e)) / 2, sub = S.vy - gp * S.vx, pf = T - S.rl < .24, tb = TB(); S.z = e + s * (P.a - .04); S.y = Math.min(yb, C.base(S.x, e + s * (P.a + .2)));
  if (sub < 7 && I.cut) return vuelve(s, gp, 'Slash en el borde', 420); if (sub < 8.2 && I.est) { Object.assign(S, LIB, { hp: .001, pip: s }); S.sp = 0; son('nieve'); return; }
  if (sub > 2.2) { S.vy += (pf ? .6 + S.rc : I.act ? .2 + .5 * S.charge : 0) * tb.a * (con('viento') ? 1.15 : 1); S.vz = -s * .42; despega({ x: { pip: s } }); S.p0 = 3; if (pf) { X.stats.perf++; AO.aviso('¡Despegue perfecto!'); } return; }
  vuelve(s, gp, '', 0);
}
function vuelve(s, gp, n, q) { S.vx = Math.max(S.vx * .8, 4); S.vy = gp * S.vx - 1.2; S.vz = -s * .35; ejes(C.piso(S.x, S.z)); S.th = s * .75; S.turn = 0; S.sp = Math.hypot(S.vx, S.vy, S.vz); polvo(24, 1.3, s); if (n) { trick(n, q); S.cL = T; son('corte'); } }
function planta(dt) { S.hp = Math.min(1, S.hp + dt / 1.05); S.x += 2.2 * dt; const e = C.eje(S.x), s = S.pip; S.z = e + s * (C.pipe.a - .05); S.y = C.base(S.x, e + s * (C.pipe.a + .2)) - .02; if (S.hp >= 1) { S.hp = 0; S.pip = 0; const gp = (C.base(S.x + 1, e) - C.base(S.x - 1, e)) / 2; S.vx = 5; vuelve(s, gp, 'Handplant', 900); } }

/* ---------- Barandas, cajones y troncos ---------- */
const rielesCerca = () => { const l = []; for (let i = 0; i < C.RI.length; i++) { const r = C.RI[i]; if (S.x > r.x0 - 1 && S.x < r.x1 + .3) l.push({ i, r, q: (S.x - r.x0) / (r.x1 - r.x0), tol: { tubo: .52, tronco: .6, caja: .7 }[r.t] + save.asis * .14 }); } return l; };
function sube({ i, r, q }) {
  let ini = 0; if (S.st === 'air') { const m = S.rot / PI, x = m - Math.round(m); if (Math.abs(x) > .27 && S.fA >= S.fq) { S.rot -= x * PI; ini = Math.sign(x); } const c = AIRE.cae(S, opc(1.4)); if (c.mal) return wipe(c.mal); for (const [n, a, t] of c.L) trick(n, a, t); if (S.fl) X.activa(); if (c.n % 2) S.sw = S.sw ? 0 : 1; if (!c.L.length && S.ol) trick(S.ol > 1 ? 'Nollie' : 'Ollie', 90); }
  const l = Math.hypot(r.x1 - r.x0, r.y1 - r.y0, r.z1 - r.z0), v = Math.max(5, Math.hypot(S.vx, S.vz)), sw = S.sw; AIRE.entra(S, I); Object.assign(S, LIB, { st: 'face', sw, ri: i + 1, rs: clamp(q, 0, .96) * l, rn: clamp(q, 0, 1), rl0: l, rk: ini ? 'Lipslide' : '', rT: {}, ini, sp: v, re: ini * PI / 2, safe: .3, turn: 0, tap: 9, aP: I.act, qc: 0, t: 0 }); son('riel'); vida.ri = vida.ri || 0;
}
function baranda(dt, gE) {
  const r = C.RI[S.ri - 1], l = S.rl0, d = [(r.x1 - r.x0) / l, (r.y1 - r.y0) / l, (r.z1 - r.z0) / l], arr = I.ry > .5, aba = I.ry < -.5; S.sp = Math.max(4, S.sp + (-GA * d[1] - .35 - 4 * I.down + 1.2 * I.up) * dt); S.rs += S.sp * dt; vida.ri += S.sp * dt; X.comboT = Math.max(X.comboT, 1.2);
  if (gE && !S.g3) { S.g3 = .001; S.g2 = 0; S.sd = Math.sign(I.rx) || 1; } if (S.g3) { S.g3 += dt / .4; if (S.g3 >= 1) { S.g3 = 0; S.sw = S.sw ? 0 : 1; trick('Giro en el tronco', 330); } }
  if (!I.cut && !S.ini) S.lado = 0; if (I.cut) S.ini = 0; if (!S.lado) S.lado = Math.abs(I.rx) > .3 ? Math.sign(I.rx) : rv(); const cru = I.cut || S.ini, k = cru ? S.ini || Math.abs(I.rx) > .45 && Math.abs(I.ry) < .5 ? 'Lipslide' : arr ? 'Noseslide' : aba ? 'Tailslide' : 'Boardslide' : I.est ? arr ? 'Nose press en el tronco' : aba ? 'Tail press en el tronco' : 'Estilo en el tronco' : '50-50';
  S.rk = k; S.rT = { ...S.rT, [k]: (S.rT[k] || 0) + dt }; S.re += ((cru ? (S.ini || S.lado) * PI / 2 : 0) - S.re) * Math.min(1, dt * 13); S.np = k.startsWith('Nose p') ? S.np + dt : 0; S.tp = k.startsWith('Tail p') ? S.tp + dt : 0; S.est = k.startsWith('Est') ? S.est + dt : 0; S.off = (S.off || 0) + ((k === 'Noseslide' ? -.5 : k === 'Tailslide' ? .5 : 0) - (S.off || 0)) * Math.min(1, dt * 10);
  const q = S.rs / l; S.vx = d[0] * S.sp; S.vy = d[1] * S.sp; S.vz = d[2] * S.sp; S.x = r.x0 + (r.x1 - r.x0) * q; S.y = r.y0 + (r.y1 - r.y0) * q; S.z += (r.z0 + (r.z1 - r.z0) * q - S.z) * Math.min(1, dt * 16); S.th = Math.atan2(-d[2], d[0]);
  if (r.t !== 'caja' && Math.random() < dt * 70) emit(S.x - .3, S.y + .02, S.z, S.vx * .4 + rnd(-1, 1), rnd(.5, 2), rnd(-1, 1), rnd(.02, .05), rnd(.2, .5), 9, .95);
  S.charge = clamp(S.charge + (I.act ? dt * 2.2 : -dt * 4), 0, 1); const suel = S.aP && !I.act, cg = S.qc || 0; S.aP = I.act; if (I.act) S.qc = S.charge; if (q >= 1 || suel && cg > .1) baja(q >= 1 ? 0 : cg, q >= 1);
}
function baja(cg, fin) {
  const o = S.off, dob = con('agua') ? 2 : 1; if (S.t > .18) { let n = 0; for (const k in S.rT) if (S.rT[k] > (k === '50-50' ? .45 : .16)) { n++; trick(k, ((k === '50-50' ? 90 : /slide/.test(k) ? 230 : 180) + S.rT[k] * (k === '50-50' ? 200 : /slide/.test(k) ? 520 : 420)) * dob); } if (fin && S.rn < .2) trick('Tronco completo', 240 * dob); }
  const cru = Math.abs(S.re) > .7 ? Math.sign(S.re) : 0, sw = S.sw; S.vy += .9 + (cg ? 1.6 + 2.6 * cg : 0) * TB().a; despega({ ol: 0 }); S.sw = sw; S.off = 0; if (cru) { S.rot = cru * .5 * PI; S.gq = 0; S.gd = -cru; S.gh = -9; S.gv = 7; } if (o) S.x -= 0;
}

/* ---------- Choques y caídas ---------- */
function choca() {
  if (S.safe > 0) return 0; const b = Math.floor((S.x - C.X0) / 8); for (let j = b - 1; j <= b + 1; j++) for (const o of obs[j] || []) { const d = Math.hypot(S.x - o.x, S.z - o.z); if (d < o.r + .22 && S.y < o.y + o.h) { if (S.sp > [5, 6.5, 9][save.asis]) { son('arbol'); nube(40, 5); wipe(o.p ? 'Contra un pino' : 'Contra una roca'); return 1; } const n = 1 / (d || 1); S.x = o.x + (S.x - o.x) * n * (o.r + .3); S.z = o.z + (S.z - o.z) * n * (o.r + .3); S.vx *= .3; S.vz *= .3; } else if (o.p && o.c && !o.v && d < o.r + 1.5 && S.sp > 13 && S.x > o.x) { o.v = 1; trick('Entre los pinos', 220); } }
  return 0;
}
function caido(dt) {
  const k = Math.exp(-dt * 1.5); S.vx *= k; S.vz *= k; S.vy -= GA * dt; S.x += S.vx * dt; S.z += S.vz * dt; S.y += S.vy * dt; const y = C.alto(S.x, S.z) + .22; if (S.y < y) { S.y = y; const g = (C.base(S.x + .5, S.z) - C.base(S.x - .5, S.z)); S.vy = Math.max(g * S.vx, S.vy < -4 ? -S.vy * .28 : g * S.vx); if (S.t < 1.2 && Math.random() < dt * 40) nube(6, 3, .8); } S.sp = Math.hypot(S.vx, S.vy, S.vz);
  if (S.t > 1.75 && !X.J.sal) { X.combo0(); if (X.J.nieve === 'gigante') return; nace(); }
}

/* ---------- Avalancha ---------- */
function ambiente(dt) {
  const J = X.J; if (J.nieve !== 'alud') return; if (J.xa === undefined) { J.xa = -40; J.va = 9; }
  const d = S.x - J.xa, me = lerp(16.4, 23, clamp(J.xa / C.L, 0, 1)) * Math.sqrt(C.m.inc) + (d > 85 ? (d - 85) * .25 : 0) - (d < 14 ? 1.6 : 0); J.va += (me - J.va) * Math.min(1, dt * .8); if (S.x > 4 || J.xa > -40) J.xa += J.va * dt; J.al = lerp(9, 14, clamp(J.xa / 500, 0, 1));
  for (let i = 0; i < 6; i++) if (Math.random() < dt * 85) { const u = rnd(-1, 1), q = i < 3 ? 0 : Math.random(), x = J.xa + 4.5 - q * 13 - 4 * u * u, z = C.eje(x) + u * 42; emit(x, C.base(x, z) + J.al * (.12 + q * rnd(.5, 1.05)), z, J.va + rnd(-5, 5), rnd(1, 6), rnd(-3, 3), rnd(2.4, 6.5), rnd(.9, 2), 1.4, .42); }
  if (d < 26 && !calm) X.shake = Math.max(X.shake, (26 - d) * .012); if (d < 1 && !J.sal && X.mode === 'play' && S.x < C.L) { J.cae = 1; J.sal = 1.5; S.safe = -1; if (S.st !== 'wipe') wipe('Te alcanzó la avalancha'); son('alud'); } if (d < 1 && X.mode === 'menu') J.xa = S.x - 60;
}

/* ---------- Piloto automático ---------- */
const bt = { n: 0, e: 0, l: 1, r: 0 }, BTN = [['act', 0, 0], ['gir', 0, 0], ['cut', 0, 0], ['act', 1, 0], ['gir', 0, -1], ['est', 0, 0], ['cut', -1, 0], ['gir', 0, 1], ['act', -1, -1], ['est', 1, 1], ['cut', 0, -1], ['gir', 1, 0], ['est', -1, 0], ['cut', 1, 1], ['act', 0, 1], ['gir', -1, -1]];
function piloto(o, dt) {
  S = X.S; const J = X.J; Object.assign(o, { x: 0, y: 0, dx: 0, dy: 0, act: 0, cut: 0, gir: 0, est: 0 });
  if (S.st === 'air') { const r = S.gr || falta(), [b, dx, dy] = BTN[bt.n % BTN.length], t = AIRE.nieve[b][AIRE.dir(dx, dy)]; if (S.t < .1) bt.e = 0; if (X.spec >= 1 && r > 1.75 && !AIRE.hace(S) && !bt.e) o.act = o.cut = 1; else if (S.t > .13 && !S.fl && (bt.e || r > AIRE.falta(S, t) + .4)) { if (!bt.e) { bt.e = S.t; bt.n++; bt.k = [b, dx, dy, t]; } const [q, x, y, tt] = bt.k, a = S.t - bt.e; if (tt.k === 'g' ? r > .34 : a < .12) o[q] = 1; if (a < .12) { o.dx = x; o.dy = y; } } return; }
  if (S.st === 'wipe' || S.hp) return; if (S.ri) { const q = S.rs / S.rl0; if (q > .12 && q < .86) o[S.ri % 2 ? 'cut' : 'est'] = 1; if (S.ri % 3 === 0) o.y = 1; return; }
  const u = S.z - C.eje(S.x), hc = rumbo(S.x); o.y = 1;
  if (C.pipe && C.kp(S.x) > .55) { const P = C.pipe, au = Math.abs(u), s = Math.sign(u) || 1; if (au < P.b) { const l = Math.abs(S.th) > .15 ? Math.sign(S.th) : bt.l; bt.l = l; o.x = clamp((l * 1.12 - S.th) * 3, -1, 1); } else { const sub = S.th * -s > 0; o.act = sub && au < P.a - .5 ? 1 : 0; if (sub) o.x = clamp((-s * 1.2 - S.th) * 2, -1, 1); } return; }
  const f = pun.find(q => q.x > S.x + 1), g = J.nieve === 'slalom' && C.PU.find(q => q.x > S.x + .5); let m = 0, d = 40; if (g) { m = g.u; d = g.x - S.x; const n = C.PU[C.PU.indexOf(g) + 1]; if (d < 6 && n) { m = lerp(m, n.u, .35); } } else if (f && f.x - S.x < 60) { m = f.u; d = f.x - S.x; }
  for (const a of C.oc) if (a.x > S.x && a.x - S.x < 26 && Math.abs(a.u - m) < 2.3) m = a.u + (u > a.u ? 2.8 : -2.8);
  const th = hc + Math.atan2(u - m, Math.max(7, d * .8)); o.x = clamp(dif(th, S.th) * 3.2, -1, 1); if (Math.abs(o.x) < .12) o.x = 0; if (g && S.sp > 17) o.y = 0;
  const k = C.cual(S.x, S.z); if (k && k.t >= 0) o.act = (k.x - S.x) / Math.max(5, S.vx) > .1 ? 1 : 0; else if (f && f.k && f.x - f.k.l - S.x < 12 && f.k.t > 0) o.act = 1;
}

/* ---------- Dibujo por cuadro ---------- */
const F = v3(1, 0, 0), N = v3(0, 1, 0), D = v3(1, 0, 0), Vp = v3(0, 0, 0), up = v3(0, 1, 0);
function cuadro(dt) {
  S = X.S; const J = X.J, mode = X.mode, cine = X.cine, por = innerWidth < innerHeight, P = C.pipe; U.xc.value = S.x; let off = .016, kb = 16;
  if (S.st === 'air') {
    if (S.pip) { const s = S.pip; F.set(S.vx, S.vy, 0).normalize(); N.set(0, .1, -s); kb = 9; }
    else { const k = S.t / (S.t + (S.gr || .01)), e = 1, c = Math.cos(S.th), q = Math.sin(S.th), gx = (C.base(cae.x + e, cae.z) - C.base(cae.x - e, cae.z)) / 2, gz = (C.base(cae.x, cae.z + e) - C.base(cae.x, cae.z - e)) / 2, p1 = clamp(gx * c - gz * q, -.8, .3); F.set(c, lerp(S.p0 * .85, p1, ss(.05, .92, k)), -q).normalize(); N.set(0, 1, -clamp(gz, -.4, .4) * k); kb = 8; }
  } else if (S.ri) { const r = C.RI[S.ri - 1]; F.set(r.x1 - r.x0, r.y1 - r.y0, r.z1 - r.z0).normalize(); N.set(0, 1, 0); off = .012; kb = 18; }
  else {
    const p = C.piso(S.x, S.z); ejes(p); const c = Math.cos(S.th), q = Math.sin(S.th), le = clamp(S.turn * (.34 + .42 * Math.min(1, S.sp / 17)) * (S.td > .05 ? 1.9 : 1) + (S.fr > .1 || S.fz ? .34 * S.lb * Math.max(S.fr, S.fz ? 1 : 0) : 0), -1.35, 1.35) * (S.st === 'wipe' ? 0 : 1); F.set(c * ax - q * bx, c * ay - q * by, c * az - q * bz); const rx = v3(q * ax + c * bx, q * ay + c * by, q * az + c * bz);
    if (S.hp) { const s = S.pip, a = PI * Math.pow(Math.sin(PI * S.hp), .7) * 1.02; F.set(1, 0, 0); N.set(0, Math.sin(a) * -.2 - Math.cos(a) * 0 + (1 - Math.cos(a)) * -.5, -s * Math.cos(a * .5)); off = .75 * Math.sin(PI * S.hp) + .1; N.normalize(); man.position.set(S.x, S.y + .95 * Math.sin(PI * S.hp), S.z - s * .25); }
    else { N.set(nx, ny, nz).addScaledVector(rx, -le).normalize(); off += .127 * Math.sin(Math.atan(Math.abs(le))) + .16 * Math.min(1, (S.np + S.tp) * 5) * .9 - (P ? 0 : .05 * ss(.4, 3, Math.abs(S.z - C.eje(S.x)) - C.w(S.x))); }
  }
  const n0 = v3(N.x, N.y, N.z); orienta(F, N, dt, kb); if (!S.hp) { man.position.set(S.x, S.y, S.z); if (S.st === 'air') man.position.addScaledVector(n0, .016); else if (S.st !== 'wipe') man.position.addScaledVector(v3(nx, ny, nz), S.ri ? 0 : off); if (S.ri) { man.position.y += off; if (S.off) man.position.addScaledVector(v3(1, 0, 0).applyQuaternion(man.quaternion), S.off * (S.re > 0 ? 1 : 1)); } } setPose(dt);
  // huella, tramos visibles y partículas
  if (dt > .0005) { const w = S.st === 'face' && !S.ri && !S.hp ? 1 : 0, ay2 = Math.abs(Math.sin(S.re || 0)) * .5 + Math.abs(S.sl || 0) * .35; ter.rastro.pasa(S.x, S.z, .13 + ay2 + Math.min(.12, Math.abs(S.turn) * .1), S.vx, S.vz, w * (1 - .55 * Math.abs(S.turn) * (S.td ? .2 : 1))); }
  Vp.set(S.x, S.y, S.z); ter.mover(Vp); mar.parts(dt); ter.alud.m.visible = J.nieve === 'alud'; if (J.nieve === 'alud') ter.alud.pon(J.xa === undefined ? -40 : J.xa, J.al || 9); ter.copos.material.uniforms.can.value = calm ? .15 : C.luz === 'Nevada' ? 1 : [.12, .2, .3, .3][save.cal]; if (cine.on) return;
  // cámara: sigue la marcha; en el medio tubo va por el centro
  const enP = P && C.kp(S.x) > .4, cm = save.cam, ai = S.st === 'air' ? ss(0, .5, S.t) * ss(.5, 3, S.top) : 0, W = v3(0, 0, 0), M = v3(0, 0, 0), kh = Math.hypot(S.vx, S.vz) || 1; if (S.st !== 'wipe' && S.sp > 1.5) { const k = 1 - Math.exp(-dt * (enP ? 2 : 3.4)); up.set(enP ? 1 : S.vx / kh, 0, enP ? 0 : S.vz / kh); D.lerp(up, camP.x < -9e3 ? 1 : k).normalize(); }
  const fb = por ? 72 : 60, fv = mode === 'menu' ? 46 : fb + clamp((S.sp - 11) * .85, 0, 15), kd = mode === 'menu' ? 1 : Math.tan(fb * PI / 360) / Math.tan(fv * PI / 360); // al abrir el ángulo se acerca: el personaje conserva su tamaño
  if (mode === 'menu') { const q = innerWidth > 800 ? [-.75, 6, .7, -.3, 1.5] : [-.75, 10.5, .8, -1.5, 1.1], a = q[0] + Math.sin(U.t.value * .22) * .12, f = v3(Math.sin(a), 0, -Math.cos(a) * rv()), dd = q[1], lt = q[4]; W.set(S.x - f.x * dd, C.alto(S.x - f.x * dd, S.z - f.z * dd) + q[2], S.z - f.z * dd); M.set(S.x + f.z * lt * rv(), S.y + q[3], S.z - f.x * lt * rv()); }
  else if (enP) { const e = C.eje(S.x), u = S.z - e, y0 = C.base(S.x, e), so = Math.max(0, S.y - y0 - P.h), d = ([6, 8.8, 4.2, 6][cm] * (por ? 1.25 : 1) + so * .2) * kd; W.set(S.x - d, lerp(y0 + 3.2, S.y + 1.2, .5) + so * .42 + .8, e + u * (cm === 2 ? .1 : .3)); M.set(S.x + 1.5, S.y + .35 - so * .24, e + u * .88); }
  else { // en el aire se acerca y se abre hacia el pecho, para ver el agarre
    const d = [4.9, 7.6, 3.3, 4.9][cm] * (por ? 1.22 : 1) * kd * (1 - .16 * ai), h = [1.95, 2.9, 1.35, 1.95][cm] * lerp(1, kd, .6) - ai * (cm === 2 ? .3 : .55), sd = cm === 2 ? 3.5 - ai * .5 : ai * 1.7 * rv(), ad = lerp(cm === 2 ? 1.2 : 3.4, .9, ai); W.set(S.x - D.x * d - D.z * sd, S.y + h, S.z - D.z * d + D.x * sd); M.set(S.x + D.x * ad, S.y + .55 + ai * .1, S.z + D.z * ad); }
  if (J.ver > 0 && mode === 'play') { W.set(S.x + 6.4, S.y + 1.3, S.z + 2.4); M.set(S.x - 9, S.y + 3.9, S.z - .8); } // arranque: se mira atrás, hacia la avalancha
  if (S.st === 'wipe') { W.y += .8; M.set(S.x, S.y + .2, S.z); } if (J.cae) { const x = J.xa + 17; W.set(x, C.base(x, C.eje(x)) + 5.5, C.eje(x) + 6); M.set(J.xa, C.base(J.xa, C.eje(J.xa)) + 5, C.eje(J.xa) - 2); if (!J.cv) { J.cv = 1; camP.x = -1e4; } }
  if (camP.x < -9e3) { camP.copy(W); camL.copy(M); } else if (S.lx !== undefined) { const q = [S.x - S.lx, S.y - S.ly, S.z - S.lz]; if (Math.abs(q[0]) < 8) { camP.x += q[0]; camL.x += q[0]; camP.y += q[1] * .8; camL.y += q[1] * .86; if (!enP) { camP.z += q[2] * .9; camL.z += q[2] * .9; } } else { camP.copy(W); camL.copy(M); } } S.lx = S.x; S.ly = S.y; S.lz = S.z;
  camP.lerp(W, 1 - Math.exp(-dt * 5.5)); camL.lerp(M, 1 - Math.exp(-dt * 8)); cam.position.copy(camP); { const g = C.alto(cam.position.x, cam.position.z) + (mode === 'menu' ? .5 : .85); if (cam.position.y < g) cam.position.y = g; }
  X.shake = Math.max(0, X.shake - dt * 2); if (X.shake) cam.position.add(v3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(X.shake * .13)); cam.fov = fv; cam.updateProjectionMatrix(); cam.lookAt(camL);
  if (cm === 3 && mode === 'play' && S.st !== 'wipe' && !S.hp) primera(D.x * 6, clamp(S.vy / kh, -1.2, 1) * 4 - .4, D.z * 6);
}
const agache = () => S.hp ? .5 : S.ri ? clamp(.42 + S.charge * .5 + (S.np || S.tp ? .15 : 0), 0, 1) : clamp(.3 + S.charge * .6 + I.up * .4 * (1 - Math.abs(S.turn)) + Math.abs(S.turn) * .28 + (S.td > .05 ? .5 : 0) + (S.fr || 0) * .3 + (S.sla || S.fz ? .35 : 0) + (S.np || S.tp || S.bu ? .2 : 0) - (S.est > .1 ? .2 : 0) + (S.t < .45 && S.cae ? .55 * (1 - S.t / .45) : 0) + Math.sin(T * 17) * .014 * Math.min(1, S.sp / 14), 0, 1);

/* ---------- Repetición ---------- */
const graba = () => X.J.nieve === 'alud' ? { xa: X.J.xa, al: X.J.al, fx: S.gr } : { fx: S.gr };
function repone(a, b, u = 0) { if (!a) return; const J = X.J; if (a.xa !== undefined) { J.xa = b && b.xa !== undefined ? lerp(a.xa, b.xa, u) : a.xa; J.al = a.al; } S = X.S; if (S.st === 'air') { S.gr = a.fx || 0; falta(); S.gr = a.fx || .01; } }
function camara(W, k, P, por, t) { if (k === 1) W.set(P.x + 5.6 - t * .2, P.y + 2.4, P.z + 5 * por); else if (k === 2) W.set(P.x + 4.6, P.y + .2, P.z + 2.6 * por); else if (k === 3) W.set(P.x - 4.8 * por, P.y + 1.7, P.z + .9); else if (k === 5) W.set(P.x + 5, P.y + 1, P.z); if (C.pipe && k !== 4) W.z = C.eje(W.x) + clamp(P.z - C.eje(P.x), -3, 3) * -.6; W.y = Math.max(W.y, C.alto(W.x, W.z) + .4); }

/* ---------- Sonido ---------- */
function sonido(f, g) { const m = X.mode, su = S.st === 'face', q = Math.abs(S.turn || 0) + (S.fr || 0) + (S.sla || S.fz || S.der ? .8 : 0); f.frequency.value = S.ri ? 3400 : su ? 420 + S.sp * 60 + q * 900 : 300 + S.sp * 30; let v = m === 'pause' ? .01 : m === 'menu' ? .03 : S.ri ? .16 : su ? .03 + S.sp * .0045 + q * .07 : .03 + S.sp * .003; if (X.J.nieve === 'alud' && m === 'play') v += clamp(.34 - (S.x - (X.J.xa || -50)) * .004, 0, .32); g.gain.value = v; }

/* ---------- Partida ---------- */
const val = (J = X.J) => TIPOS[J.nieve] && ['slalom'].includes(J.nieve) ? J.tt + J.fal * 2 : J.nieve === 'alud' ? clamp(S.x, 0, C.L) : J.nieve === 'gigante' ? (J.sa || []).slice().sort((a, b) => b - a).slice(0, 2).reduce((a, b) => a + b, 0) : X.score;
/* Metas de bronce, plata y oro. En canaleta, segundos; en avalancha, metros; en lo demás, puntos */
const META = { desc: [15000, 40000, 80000], parque: [15000, 40000, 80000], tubo: [18000, 45000, 90000], gigante: [3500, 8000, 14000], alud: [.4, .75, 1], slalom: [1.25, 1.07, .95] };
const metas = (t, m) => t === 'slalom' ? META.slalom.map(k => Math.round(k * MONTES.TIPOS.slalom.L / (14.6 * Math.sqrt(MT[m].inc)) * 10) / 10) : t === 'alud' ? META.alud.map(k => Math.round(k * MONTES.TIPOS.alud.L)) : META[t];
const medalla = (t, m, v) => { let n = 0; metas(t, m).forEach((q, i) => { if (t === 'slalom' ? v <= q : v >= q) n = i + 1; }); return n; }, MD = ['Sin medalla', 'Bronce', 'Plata', 'Oro'], ME = ['', '🥉', '🥈', '🥇'];
const dice = (t, v) => t === 'slalom' ? f1(v) + ' s' : t === 'alud' ? fmt(v) + ' m' : fmt(v), cl = (m, t) => MT[m].n + '|' + t, reg = (m, t) => NV.r[cl(m, t)];
function arranca(t, m, modo) {
  const J = X.J, mt = MT[m], luz = J.luz || mt.pal, k = m + '|' + t; if (cC !== k) { C = MONTES.traza(t, mt); cC = k; } C.luz = luz; X.mode = modo; cuenta0(); luzDe(PAL[luz], 'n' + luz, 1); ter.armar(C, { nom: luz, sol: U.sun.value }, save.cal);
  obs = []; const mete = (a, p, r, h) => { if (Math.abs(a.u) > C.w(a.x) + 60) return; const z = C.eje(a.x) + a.u, i = Math.floor((a.x - C.X0) / 8); (obs[i] = obs[i] || []).push({ x: a.x, z, y: C.base(a.x, z), r, h, p, c: a.o }); }; for (const a of C.AR) mete(a, 1, .2 * a.k + .22, 7 * a.k); for (const a of C.RO) mete(a, 0, a.k * .74, a.k * (a.h ? 1.5 : .72)); C.oc = C.AR.concat(C.RO).filter(a => a.o);
  pun = C.K.filter(q => q.t >= 0 && !q.lat).map(q => ({ x: q.x, u: C.uk(q) - C.eje(q.x), t: q.w * .7, k: q })).concat(C.RI.map(r => ({ x: r.x0, u: r.u0, t: 1.1, r }))).sort((a, b) => a.x - b.x);
  coloca(0, 5); mar.limpiar(); basis.set(0, 0, 0, 1); camP.set(-1e4, 0, 0); D.set(1, 0, 0); X.lente = 0; if (modo === 'menu') { const f = pun[0]; if (f) coloca(Math.max(0, f.x - 46), 13); }
}
function juega(o) {
  const tp = o.nieve; o = { nieve: tp, mt: o.mt === undefined ? NV.mt : o.mt, luz: o.luz, copa: o.copa, tipo: 'nieve', t: 0, tt: 0, fal: 0, pas: 0, ip: 0, sal: 0, sa: [], paso: 0, vm: 0, hechos: new Set() }; o.titulo = tp === 'esc' ? 'Escuela de nieve' : TIPOS[tp].n + ', ' + MT[o.mt].n; if (tp === 'alud') o.ver = 2.6; X.J = o; X.salirEd(); $('modos').hidden = true; X.audio(); X.deporte(1); arranca(tp, o.mt, 'play');
  for (const k in I) I[k] = 0; X.lateral0(lat()); $('menu').hidden = $('over').hidden = true; $('hud').hidden = $('mini').hidden = false; $('pad').className = 'play'; X.ponPad(); document.activeElement && document.activeElement.blur(); say(o.titulo);
}
function reglas(dt) {
  const J = X.J; S = X.S; if (J.ver > 0 && (J.ver -= dt) <= 0) { J.ver = 0; camP.x = -1e4; say('¡Corre!'); } J.vm = Math.max(J.vm, S.sp); if (S.x > 0 && S.x < C.L && !J.sal) J.tt += dt;
  if (J.nieve === 'slalom') while (J.ip < C.PU.length && S.x > C.PU[J.ip].x) { const g = C.PU[J.ip++], ok = Math.abs(S.z - C.eje(g.x) - g.u) < 2.8; if (ok) { J.pas++; sfx('puerta'); } else { J.fal++; say('Te saltaste un paso, +2 s'); sfx('wipe'); } }
  if (J.nieve === 'esc') { escu(); if (J.sal && (J.sal -= dt) <= 0) return X.over(false); if (S.x > C.L - 60 && !J.sal) { const s = S.sp; coloca(0, s * .6); camP.x = -1e4; } if ((latW -= dt) < 0) { latW = .25; X.lateral0(lat()); X.trofeos(); } return; }
  if (J.nieve === 'gigante') { // cada intento termina al frenar, al caer o al pasar la zona
    const kx = C.K[C.K.length - 1].x, listo = !J.sal && (S.st === 'wipe' && S.t > 1.5 || S.st === 'face' && S.x > kx + 12 && !X.combo.length); if (S.st === 'face' && S.x > kx + 12 && X.combo.length) X.comboT = Math.min(X.comboT, .7);
    if (listo) { const p = X.score - (J.pv || 0); J.pv = X.score; J.sa.push(Math.round(p)); say('Salto ' + J.sa.length + ': ' + fmt(p)); J.sal = 1.5; J.fx = J.sa.length >= 3; }
    if (J.sal && (J.sal -= dt) <= 0) { J.sal = 0; if (J.fx) return X.over(false); X.combo0(); coloca(0, 5); camP.x = -1e4; }
  } else { if (S.x >= C.L && !J.sal && !J.cae) { J.sal = 1.7; J.lleg = 1; if (J.nieve === 'desc') { const b = Math.max(0, Math.round((C.L / (13.2 * Math.sqrt(C.m.inc)) - J.tt) * 25) * 10); if (b) { J.bon = b; X.score += b; } } say(J.nieve === 'slalom' ? f1(val()) + ' s' : '¡Llegaste!'); sfx('publico'); } if (J.sal && (J.sal -= dt) <= 0) return X.over(false); }
  if ((latW -= dt) < 0) { latW = .25; X.lateral0(lat()); X.trofeos(); }
}
function lat() {
  const J = X.J; if (J.nieve === 'esc') { const c = PASOS[J.paso]; return c ? `<div class="si" style="font-size:22px;font-weight:900">${c[0]}</div><div style="font-size:16px">${teclas(c[1])}</div>` : '<div class="si" style="font-size:22px;font-weight:900">Clase terminada</div>'; }
  const t = J.nieve, q = metas(t, J.mt), v = val(J), n = t === 'slalom' ? (v <= q[2] ? 2 : v <= q[1] ? 1 : v <= q[0] ? 0 : -1) : q.findIndex(x => v < x), si = t === 'slalom' ? n < 0 ? '' : `${MD[n + 1]} hasta ${dice(t, q[n])}` : n < 0 ? 'Oro asegurado' : `${MD[n + 1]}: ${dice(t, q[n])}`, r = reg(J.mt, t);
  const l = [t === 'slalom' ? `Pasos ${J.pas} de ${C.PU.length}${J.fal ? ', perdidas ' + J.fal : ''}` : t === 'gigante' ? J.sa.map((p, i) => `Salto ${i + 1}: ${fmt(p)}`).join('<br>') : t === 'alud' ? '' : `Faltan ${fmt(Math.max(0, C.L - S.x))} m`, si, r ? 'Récord: ' + dice(t, r.v) : '']; return l.filter(Boolean).map(x => `<div>${x}</div>`).join('');
}
function fin() {
  const J = X.J, t = J.nieve, m = J.mt, st = X.stats; if (t === 'esc') { NV.esc = 1; store(); X.trofeos(); return X.elige2('Clase terminada', [big(PASOS.length + ' de ' + PASOS.length), 'Los demás trucos están en Cómo se juega, Ver todos los trucos.'], ['Primera bajada', () => juega({ nieve: 'desc' })], ['Línea natural', () => juega({ nieve: 'parque' })]); }
  const v = Math.round(val(J) * 10) / 10, nulo = t === 'slalom' && !J.lleg, md = nulo ? 0 : medalla(t, m, v), a = reg(m, t), mej = !nulo && v > 0 && (!a || (t === 'slalom' ? v < a.v : v > a.v)); vida.nev = (vida.nev || 0) + 1; vida.mon = vida.mon || {}; vida.mon[MT[m].n] = 1; if (mej) NV.r[cl(m, t)] = { v, m: Math.max(md, a ? a.m : 0) }; else if (a && md > a.m) a.m = md; if (t === 'slalom' && !J.fal) vida.sla = 1; if (t === 'alud' && J.lleg) vida.alu = 1; store(); X.trofeos();
  const L = [big(`${ME[md]} ${dice(t, v)}${t === 'slalom' || t === 'alud' ? '' : ' puntos'}${mej ? ', récord' : ''}`), `<b>${MD[md]}</b>${md < 3 ? `. ${MD[md + 1]}: ${dice(t, metas(t, m)[md])}` : ''}`, t === 'slalom' ? `Pasos: ${J.pas} de ${C.PU.length}` : `Mejor combo: ${fmt(st.combo)}`, J.bon ? `Por velocidad: +${fmt(J.bon)}` : '', t === 'gigante' ? J.sa.map((p, i) => `Salto ${i + 1}: ${fmt(p)}`).join(', ') : `Velocidad máxima: ${Math.round(J.vm * 3.6)} km/h`, `Vuelo más largo: ${f1(st.vuelo || 0)} s`, `Mayor giro: ${st.spin}°`, `Caídas: ${st.wipes}`];
  if (J.copa) return copaFin(v, L); X.elige2(J.cae ? 'Te alcanzó la avalancha' : md === 3 ? '¡Oro!' : md ? 'Medalla de ' + MD[md].toLowerCase() : 'Bajada terminada', L, ['Repetir', () => juega({ ...J })], ['Otra montaña', mapa]);
}

/* ---------- Escuela ---------- */
const PASOS = [['Dobla', 'Inclina la palanca a {left} y a {right}. A más palanca, curva más cerrada', () => Math.abs(S.turn) > .6 && S.t > .4], ['Acelera', 'Palanca adelante ({up}) hasta pasar 60 km/h', () => S.sp * 3.6 > 60], ['Frena', 'Palanca atrás ({down}) hasta bajar de 25 km/h', () => S.st === 'face' && S.sp * 3.6 < 25], ['Ollie', 'Mantén {act} para agacharte y suelta', /^(Ollie|Nollie)/], ['Salto con agarre', 'Suelta {act} en el filo del labio. Arriba, mantén {act} con una dirección y suelta antes de caer', () => 0], ['Giro', 'En el aire, toca {gir}: cada toque suma 180. Mantén para seguir girando', /^(Switch )?(Frontside|Backside)/], ['Mortal', 'En el aire, toca {gir} con la palanca adelante o atrás', /^(Mortal|Rodeo|Misty|Barrel)/], ['Tronco', 'Entra derecho a un tronco. Mantén {cut} para cruzar la tabla', /^(50-50|Boardslide|Lipslide|Noseslide|Tailslide)/], ['En la nieve', 'Mantén {gir} para girar 360 sin saltar', /^Giro 360 en la nieve/], ['Especial', 'La barra está llena. Salta y pulsa dos botones a la vez, por ejemplo {act} y {cut}', () => !!X.furia]];
const AGA = new Set(AIRE.nieve.act.concat(AIRE.nieve.est).map(t => t.n));
function escu(n) { const J = X.J, c = PASOS[J.paso]; if (!c || J.sal) return; if (J.paso === PASOS.length - 1 && !X.furia && !S.fl) X.spec = 1; const ok = n ? c[2] instanceof RegExp ? c[2].test(n) : J.paso === 4 && AGA.has(n) : typeof c[2] === 'function' && c[2](); if (!ok) return; J.paso++; if (J.paso < PASOS.length) X.furia = null; X.lateral0(lat()); sfx('bank'); if (J.paso === PASOS.length) J.sal = 3; else say('Bien. ' + PASOS[J.paso][0]); }
function suceso(n, t) { const b = t ? t.n : nombres().find(x => n.startsWith(x)) || n.replace(/^Switch /, '').replace(/ \d+$/, ''), J = X.J; J.hechos.add(b); vida.trn = vida.trn || {}; vida.trn[b] = 1; if (J.nieve === 'esc') escu(b === n ? n : /^(Switch )?(Front|Back)/.test(n) ? n : b); }

/* ---------- Copa: cuatro pruebas contra siete rivales ---------- */
const COPA = [['slalom', 'Canaleta'], ['parque', 'Línea natural'], ['tubo', 'Quebrada'], ['gigante', 'Cornisa']], NIV = [['Copa Andina', 'Rivales principiantes', [7, 5, 0, 1]], ['Copa del Pacífico', 'Rivales con experiencia', [9, 12, 16, 15]], ['Copa del Mundo', 'La élite', [10, 13, 14, 19]]], PTS = MODOS.PTS;
function nuevaCopa(c) { const n = X.EL.length, ids = Array.from({ length: n }, (_, i) => i).filter(i => i !== rider.cfg.per).sort(() => Math.random() - .5).slice(0, 7); NV.copa = { c, e: 0, yo: 0, riv: ids.map((i, j) => ({ i, p: 0, h: j })) }; store(); pruebaCopa(); }
const pruebaCopa = () => { const c = NV.copa; juega({ nieve: COPA[c.e][0], mt: NIV[c.c][2][c.e], copa: 1 }); };
function copaFin(v, L) {
  const c = NV.copa, t = COPA[c.e][0], q = metas(t, NIV[c.c][2][c.e]), men = t === 'slalom', ran = c.riv.map(r => { const f = [.55, .85, 1.12][c.c] - r.h * .07 + rnd(-.09, .09); return { i: r.i, v: men ? q[2] * (1 + Math.max(-.08, (1.05 - f) * .42)) : q[2] * Math.max(.06, f) }; }), tb = [{ yo: 1, v }, ...ran].sort((a, b) => men ? a.v - b.v : b.v - a.v), pos = tb.findIndex(r => r.yo) + 1; tb.forEach((r, i) => { if (r.yo) c.yo += PTS[i]; else c.riv.find(x => x.i === r.i).p += PTS[i]; }); c.e++;
  const g = [{ yo: 1, p: c.yo }, ...c.riv].sort((a, b) => b.p - a.p || (b.yo || 0) - (a.yo || 0)), gp = g.findIndex(r => r.yo) + 1, fi = c.e > 3; if (fi) { NV.tit = NV.tit || [0, 0, 0]; if (gp === 1) { NV.tit[c.c]++; vida.cop = 1; } NV.copa = null; } store(); X.trofeos();
  X.elige2(fi ? gp === 1 ? '¡Ganaste la ' + NIV[c.c][0] + '!' : 'Terminaste ' + gp + '.º' : 'Quedaste ' + pos + '.º', [...tb.map((r, i) => `${i + 1}. ${r.yo ? '<b>Tú</b>' : X.EL[r.i][0]}: ${dice(t, r.v)} (+${PTS[i]})`), `<b>Tabla general: ${gp}.º con ${c.yo} puntos</b>`], fi ? ['Copas', () => modos('copa')] : ['Prueba ' + (c.e + 1) + ' de 4: ' + COPA[c.e][1], pruebaCopa], fi ? null : ['Tabla general', () => modos('copa')]);
}

/* ---------- Menú, mapa y pantallas ---------- */
const ICO = { desc: '<path fill="#fff4dc" d="M0 80V52L26 18 44 42 56 28 80 58V80Z"/><path fill="none" stroke="#d8436b" stroke-width="5" stroke-linecap="round" d="M27 30C44 40 16 50 34 60S28 72 40 80"/>', parque: '<path fill="#fff4dc" d="M0 58C20 58 34 54 46 34V80H0ZM56 52C66 54 70 62 80 66V80H56Z"/><path stroke="#ff7a4d" stroke-width="5" stroke-linecap="round" d="M52 24L74 14"/>', tubo: '<path fill="#fff4dc" d="M0 20C4 52 20 62 40 62S76 52 80 20V80H0Z"/><path fill="none" stroke="#d8436b" stroke-width="5" stroke-linecap="round" d="M9 34C18 70 60 72 70 14"/>', gigante: '<path fill="#fff4dc" d="M0 26C22 34 28 62 46 44V80H0ZM60 58L80 74V80H60Z"/><path fill="none" stroke="#d8436b" stroke-width="5" stroke-dasharray="7 8" stroke-linecap="round" d="M47 40C58 18 70 26 76 60"/>', slalom: '<path fill="#fff4dc" d="M0 40C30 34 50 50 80 42V80H0Z"/><path stroke="#d8436b" stroke-width="4" d="M20 66V28l14 6-14 6M56 74V36l14 6-14 6"/>', alud: '<path fill="#fff4dc" d="M0 80V20L30 44C36 34 50 38 50 48 60 44 68 54 62 62 72 64 72 78 62 80Z"/><circle cx="70" cy="50" r="5" fill="#fff4dc"/><circle cx="76" cy="66" r="3.4" fill="#fff4dc"/>' }, CI = { desc: '#5aa9d8', parque: '#e8557a', tubo: '#18a7a5', gigante: '#ffb13b', slalom: '#5b6fb8', alud: '#6b86a0' };
const ico = t => `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="${CI[t]}"/>${ICO[t]}</svg>`, alt = m => MT[m].e ? fmt(MT[m].e) + ' m' : '';
function menu() {
  const tp = TIPOS[NV.tp] ? NV.tp : 'desc'; X.J = { nieve: tp, mt: NV.mt, tipo: 'nieve', t: 0, tt: 0, sa: [], hechos: new Set(), fal: 0 }; X.deporte(1); arranca(tp, NV.mt, 'menu'); $('go7').className = NV.esc || Object.keys(NV.r).length ? '' : 'nu'; $('ya').innerHTML = `A la nieve<small>${TIPOS[tp].n}, ${MT[NV.mt].n}</small>`;
  $('lv').innerHTML = Object.keys(TIPOS).map(t => { const r = reg(NV.mt, t); return `<button data-n="${t}" class="${t === tp ? 'next' : ''}">${ico(t)}${TIPOS[t].n}<small>${r ? ME[r.m] + ' ' + dice(t, r.v) : TIPOS[t].d}</small></button>`; }).join('');
}
const elige = t => { NV.tp = t; store(); juega({ nieve: t }); }, empieza = () => juega({ nieve: TIPOS[NV.tp] ? NV.tp : 'desc' }), escuela = () => juega({ nieve: 'esc', mt: 12 });
let mz = 'peru', tm = 'copa'; const panel = (t, tabs, h) => { X.menu(); $('menu').hidden = true; $('modos').hidden = false; $('mt').textContent = t; $('mtabs').hidden = !tabs; $('mtabs').innerHTML = tabs || ''; $('mops').innerHTML = h; };
function mapa() {
  mz = MT[NV.mt].m; const M = MAPAS[mz], T0 = { peru: 'Perú', mundo: 'Mundo' }, l = MT.map((x, i) => ({ ...x, i })).filter(x => x.m === mz), o = MT[NV.mt], sel = i => i === NV.mt ? ' class="on"' : '', tri = (x, r) => `<path class="pt" d="M${x.p[0]} ${x.p[1] - r}L${x.p[0] + r} ${x.p[1] + r * .8}H${x.p[0] - r}Z"/>`; let s = '';
  if (mz === 'mundo') s = l.map(x => `<g data-mo="${x.i}"${sel(x.i)}><circle class="hit" cx="${x.p[0]}" cy="${x.p[1]}" r="17"/>${tri(x, x.i === NV.mt ? 13 : 9)}</g>`).join('');
  else { const q = [...l].sort((a, b) => a.p[1] - b.p[1]), y = []; q.forEach((x, i) => y[i] = Math.max(i ? y[i - 1] + 30 : 40, x.p[1] - 30)); s = q.map((x, i) => { const w = x.n.length * 7.4 + 22; return `<g data-mo="${x.i}"${sel(x.i)}><path class="ln" d="M${10 + w} ${y[i]}C${(10 + w + x.p[0]) / 2} ${y[i]} ${(10 + w + x.p[0]) / 2} ${x.p[1]} ${x.p[0]} ${x.p[1]}"/>${tri(x, 6)}<rect x="10" y="${y[i] - 12}" width="${w}" height="24" rx="12"/><text x="21" y="${y[i] + 4.6}">${x.n}</text></g>`; }).join(''); }
  const tp = TIPOS[NV.tp] ? NV.tp : 'desc', b = (t, k, on) => `<button data-${k}="${t}" aria-pressed="${on}">`, r = reg(NV.mt, tp);
  panel('Montañas', '', `<div class="zs">${Object.keys(T0).map(k => b(k, 'mz', k === mz) + T0[k] + '</button>').join('')}</div><div class="mp ${mz}"><svg width="${M.w}" height="${M.h}" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Mapa de montañas: ${T0[mz]}"><path class="ti" d="${M.t}"/><path class="pe" d="${M.p || 'M0 0'}"/>${s}</svg><div class="fi"><h3>${o.n}</h3><p>${o.t}</p><p>${alt(NV.mt)}${alt(NV.mt) ? ', ' : ''}luz: ${o.pal.toLowerCase()}</p><div class="zs">${Object.keys(TIPOS).map(t => { const q = reg(NV.mt, t); return b(t, 'mt2', t === tp) + TIPOS[t].n + (q && q.m ? ' ' + ME[q.m] : '') + '</button>'; }).join('')}</div><p>${TIPOS[tp].d}. Oro: ${dice(tp, metas(tp, NV.mt)[2])}${r ? '<br>Récord: ' + dice(tp, r.v) : ''}</p><button class="go" data-ir="1">Bajar</button></div></div>${mz === 'mundo' ? '<div class="zs li">' + l.map(x => b(x.i, 'mo', x.i === NV.mt) + x.n + '</button>').join('') + '</div>' : ''}<p style="font-size:12px;opacity:.8">Lugares y altitudes: © colaboradores de OpenStreetMap. Los recorridos son inventados.</p>`);
}
function modos(t = tm) {
  tm = t; const Tt = { copa: 'Copa', rec: 'Récords', tro: 'Trofeos' }, c = NV.copa; let h = '';
  if (t === 'copa') { h = '<p>Canaleta, línea natural, quebrada y cornisa contra siete rivales.</p>'; if (c) h += `<h3>${NIV[c.c][0]}: prueba ${c.e + 1} de 4, ${COPA[c.e][1].toLowerCase()}</h3><ol>` + [{ yo: 1, p: c.yo }, ...c.riv].sort((a, b) => b.p - a.p).map(r => `<li class="${r.yo ? 'si' : ''}">${r.yo ? 'Tú' : X.EL[r.i][0]}: ${r.p}</li>`).join('') + '</ol><div class="row"><button class="go" data-cs="1">Competir</button><button data-cd="1">Abandonar copa</button></div>'; else h += '<div class="el">' + NIV.map((x, i) => { const no = i && !(NV.tit || [])[i - 1]; return `<button data-cn="${i}" ${no ? 'disabled' : ''}>${x[0]}<small>${no ? 'Gana la copa anterior' : x[1] + ((NV.tit || [])[i] ? '. Títulos: ' + NV.tit[i] : '')}</small></button>`; }).join('') + '</div>'; }
  if (t === 'rec') { const l = Object.keys(NV.r), n = k => l.filter(x => NV.r[x].m === k).length; h = `<p>Oros: ${n(3)}. Platas: ${n(2)}. Bronces: ${n(1)}. Hay ${MT.length * Object.keys(TIPOS).length} medallas de cada color.</p><table class="duo"><tr><th>Montaña</th>${Object.keys(TIPOS).map(k => `<th>${TIPOS[k].n}</th>`).join('')}</tr>${MT.map((m, i) => `<tr><td><button class="tx" data-mo="${i}">${m.n}</button></td>${Object.keys(TIPOS).map(k => { const r = reg(i, k); return `<td>${r ? ME[r.m] + ' ' + dice(k, r.v) : '·'}</td>`; }).join('')}</tr>`).join('')}</table>`; }
  if (t === 'tro') { const L = X.TROF.filter(x => x[3] === 1); h = `<p>${L.filter(x => save.tro[x[0]]).length} de ${L.length}. Trucos distintos en la nieve: ${Object.keys(vida.trn || {}).length}.</p><div class="tf">` + L.map(([n, d]) => `<div class="${save.tro[n] ? 'si' : ''}">${save.tro[n] ? '✓ ' : ''}${n}<small>${d}</small></div>`).join('') + '</div>'; }
  panel('Modos', Object.keys(Tt).map(k => `<button data-nt="${k}" aria-pressed="${k === t}">${Tt[k]}</button>`).join(''), h);
}
function toque(e) {
  const g = e.target.closest('[data-mo]'), b = e.target.closest('button'), d = b ? b.dataset : {}, y = $('modos').scrollTop; if (g) { NV.mt = +g.dataset.mo; store(); mapa(); $('modos').scrollTop = y; return true; } if (!b || b.disabled) return !b; if (d.x) return false;
  if (d.mz) { if (MT[NV.mt].m !== d.mz) NV.mt = MT.findIndex(x => x.m === d.mz); store(); mapa(); } else if (d.mt2) { NV.tp = d.mt2; store(); mapa(); $('modos').scrollTop = y; } else if (d.ir) empieza(); else if (d.nt) modos(d.nt); else if (d.cn) nuevaCopa(+d.cn); else if (d.cs) pruebaCopa(); else if (d.cd) { NV.copa = null; store(); modos('copa'); } return true;
}
X.TROF.push(...[['Primera nieve', 'Termina una bajada', () => vida.nev >= 1], ['Instructor', 'Termina la escuela de nieve', () => NV.esc], ['Sin freno', 'Pasa de 100 km/h', () => S.sp * 3.6 > 100], ['Tiempo de vuelo', 'Vuela 2.5 s seguidos', () => X.stats.vuelo >= 2.5], ['Tres vueltas', 'Giro de 1080°', () => X.stats.spin >= 1080], ['Riel eterno', 'Suma 200 m sobre troncos', () => vida.ri >= 200], ['Por las nubes', 'Sal 4 m por encima de la quebrada', () => X.stats.borde >= 4], ['Puerta a puerta', 'Termina una canaleta sin saltarte un paso', () => vida.sla], ['Más rápido que la nieve', 'Escapa de la avalancha', () => vida.alu], ['Andinista', 'Baja 5 montañas de Perú', () => MT.filter(m => m.m === 'peru' && (vida.mon || {})[m.n]).length >= 5], ['Techo del mundo', 'Baja el Everest', () => (vida.mon || {}).Everest], ['Trotacumbres', 'Baja 12 montañas', () => Object.keys(vida.mon || {}).length >= 12], ['Vitrina', 'Gana 10 medallas', () => Object.values(NV.r).filter(r => r.m).length >= 10], ['Oro puro', 'Gana 6 oros', () => Object.values(NV.r).filter(r => r.m === 3).length >= 6], ['Copa en mano', 'Gana una copa', () => vida.cop], ['Repertorio de invierno', 'Haz 40 trucos distintos en la nieve', () => Object.keys(vida.trn || {}).length >= 40]].map(t => [...t, 1]));

/* ---------- Textos en pantalla ---------- */
const rotulo = () => { const J = X.J; return J.nieve === 'esc' ? 'Escuela: ' + Math.min(J.paso + 1, PASOS.length) + ' de ' + PASOS.length : MT[J.mt].n + ', ' + TIPOS[J.nieve].n.toLowerCase(); };
const reloj = () => { const J = X.J; if (J.nieve === 'esc') return ''; if (J.nieve === 'gigante') return Math.min(3, J.sa.length + (J.sal ? 0 : 1)) + ' de 3'; if (J.nieve === 'alud') return J.xa === undefined ? '' : 'a ' + Math.max(0, Math.round(S.x - J.xa)) + ' m'; const s = J.tt, m = Math.floor(s / 60); return m + ':' + (s % 60 < 10 ? '0' : '') + f1(Math.floor(s % 60 * 10) / 10); };
const gesto = () => S.ri ? S.rk + ' ' + f1(S.t) + ' s' : S.hp ? 'Handplant' : S.tr ? 'Trompo' : S.bu ? 'Butter' : S.td > .2 ? 'Carving tendido' : S.np > .2 ? 'Nose press' : S.tp > .2 ? 'Tail press' : S.fz > .2 ? 'Frenazo' : S.der > .15 ? 'Derrape' : S.est > .3 ? 'Estilo' : '';
function rotulos() {
  const hx = Math.abs(I.rx) > .38 && Math.abs(I.ry) < .72, ab = I.ry < -.55, ar = I.ry > .55; if (S.st === 'wipe') return { act: 'Ollie', cut: 'Slash', gir: '180/360', est: 'Estilo' };
  if (S.ri) return { act: 'Saltar', cut: hx ? 'Lipslide' : ar ? 'Noseslide' : ab ? 'Tailslide' : 'Boardslide', gir: 'Giro 180', est: ar ? 'Nose press' : ab ? 'Tail press' : 'Estilo' };
  const P = C.pipe && C.kp(S.x) > .6 && Math.abs(S.z - C.eje(S.x)) > C.pipe.b; if (P) return { act: 'Impulso', cut: 'Slash', gir: '180/360', est: 'Handplant' };
  return { act: ar ? 'Nollie' : 'Ollie', cut: ab ? 'Frenazo' : hx ? 'Tendido' : 'Slash', gir: hx ? 'Derrape' : '180/360', est: ar ? 'Nose press' : ab ? 'Tail press' : hx ? 'Mano a la nieve' : 'Estilo' };
}
const como = `<dt>Palanca</dt><dd>Es analógica: mientras más la inclinas, más cerrada la curva. Suelta, la tabla baja por la pendiente. No hay pista: elige tu línea.</dd>
    <dt>Adelante y atrás</dt><dd>Adelante te agachas y corres más. Atrás, frenas.</dd>
    <dt>Ollie</dt><dd>Mantén para cargar y suelta. En un labio de nieve o una cornisa, suelta justo en el filo. Arriba, agarres.</dd>
    <dt>Slash</dt><dd>Levanta la nieve. Con la palanca a un lado, carving tendido. Sobre un tronco, cruza la tabla. Arriba, corks y volteretas.</dd>
    <dt>180/360</dt><dd>Un toque, 180. Mantener, 360. Arriba, giros y mortales.</dd>
    <dt>Estilo</dt><dd>Estilo y presses. Al borde de la quebrada, handplant. Arriba, más agarres.</dd>
    <dt>En el aire</dt><dd>Cada botón tiene nueve trucos: uno por dirección de la palanca. Dos botones a la vez son otros seis, y con la barra llena, un especial.</dd>
    <dt>Teclado</dt><dd>Flechas o WASD, Espacio (Ollie), Z (Slash), X (180/360), C (Estilo), V (cámara), P, M y R.</dd>
    <dt>Mando</dt><dd>Palanca izquierda, botones ✕ □ ○ △ y gatillos para acelerar y frenar.</dd>`;
const zs = t => `<div class="zs"><button data-tr="0" aria-pressed="${!t}">Olas</button><button data-tr="1" aria-pressed="${t === 1}">Nieve</button><button data-tr="2" aria-pressed="${t === 2}">Downhill</button><button data-tr="4" aria-pressed="${t === 4}">Skatepark</button><button data-tr="3" aria-pressed="${t === 3}">Wingsuit</button></div>`;
return { get lista() { return ter; }, TRU: [TRU], como, zs, ver(b) { if (b && !ter) ter = crearLadera(X); if (ter) ter.ver(b); if (!b) U.nie.value = 0; }, pal: () => 'Nieve' + (C && C.luz === 'Noche' ? 'N' : ''), calidad(q) { if (ter && C) ter.calid(q); }, menu, empieza, elige, juega, escuela, modos, mapa, toque, fin, hud() { S = X.S; }, rotulo, reloj, gesto, sonido, step, reglas, suceso, banco() {}, nace, piloto, agache, cuadro, rotulos, graba, repone, camara, metas, get C() { return C; }, get pun() { return pun; }, coloca, val, PASOS, nombres };
}
