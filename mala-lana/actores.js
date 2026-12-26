'use strict';
/* Actores: luchadores con anatomía propia, armas en la mano y animación de combate por poses clave. */
const EJE = new V3(0, 0, 1), ARRIBA = new V3(0, 1, 0), _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e = new V3(), _t = new V3(), _f = new V3(), _dd = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), GIRO = new THREE.Euler();

/* ---------- Fichas ---------- */
const TROPA = [
  { id: 'facundo', nombre: 'Sargento Facundo', animal: 'Toro. Culturista de matadero', lema: 'Entré por la puerta. La puerta no quería.', arma: 'hacha', hab: 'Cornada', habTxt: 'Embiste en línea recta, atropella a todos y manda a volar al último.', vida: 130, fza: 1.2, vel: 6.6, enfr: 9, barras: [5, 3, 4, 3], camu: [0x4a4a36, 0x2e3024, 0x5c5642, 0x1e201a], tono: 105 },
  { id: 'brigida', nombre: 'Brígida Colmillo', animal: 'Jabalí. Ciento noventa kilos de mala fe', lema: 'No estoy gorda. Estoy blindada.', arma: 'comba', hab: 'Piel de hierro', habTxt: 'Durante 6 segundos casi nada le duele y cada golpe recibido rebota contra quien lo dio.', vida: 175, fza: 1.3, vel: 5.7, enfr: 14, barras: [5, 5, 2, 3], camu: [0x544a3a, 0x342c22, 0x6a5e48, 0x201a14], tono: 125 },
  { id: 'zarza', nombre: 'Zarza', animal: 'Loba. Atlética, callada y con hambre', lema: 'Si me oyes, era el viento. Si no me oyes, era yo.', arma: 'cuchillo', hab: 'Acecho', habTxt: 'Cinco segundos sin que nadie la vea. El primer golpe por la espalda vale cuádruple.', vida: 95, fza: .95, vel: 8.2, enfr: 11, barras: [2, 2, 5, 2], camu: [0x3a3e3e, 0x222626, 0x4e5250, 0x141616], tono: 210 },
  { id: 'renata', nombre: 'Renata Mandíbula', animal: 'Cocodrila. Cola pesada, mordida peor', lema: 'Muerdo primero. Pregunto con la boca llena.', arma: 'machete', hab: 'Giro mortal', habTxt: 'Gira tres segundos con cola, filo y dientes. Puedes moverte mientras trituras.', vida: 125, fza: 1.1, vel: 6.7, enfr: 11, barras: [4, 3, 3, 4], camu: [0x46482e, 0x2a2c1c, 0x5a5a3c, 0x181a10], tono: 145 },
  { id: 'armando', nombre: 'Abuelo Armando', animal: 'Gorila de espalda plateada. Puros brazos', lema: 'Me jubilaron. Los enterré.', arma: 'manopla', hab: 'Puños de trueno', habTxt: 'Salta y golpea el suelo con los dos puños: derriba y revienta todo a 7 metros.', vida: 150, fza: 1.4, vel: 6.1, enfr: 12, barras: [5, 4, 2, 4], camu: [0x40403c, 0x282826, 0x55554e, 0x181816], tono: 90 },
  { id: 'risas', nombre: 'Cabo Risas', animal: 'Hiena. Flaca, jorobada, encantada', lema: 'Me río porque ya sé cómo termina.', arma: 'cadena', hab: 'Carcajada', habTxt: 'Su risa paraliza de miedo durante 4 segundos a todos los que estén a 10 metros.', vida: 105, fza: 1, vel: 7.6, enfr: 12, barras: [3, 2, 5, 5], camu: [0x50503a, 0x323224, 0x66644a, 0x1e1e16], tono: 260 }
], FICHA = Object.fromEntries(TROPA.map(f => [f.id, f]));
const PELAJE = { facundo: { dens: 70, cae: .7 }, brigida: { dens: 58, cae: .3, largo: .5 }, zarza: { dens: 74, cae: .7 }, armando: { dens: 120, cae: .85 }, risas: { dens: 60, cae: .3, largo: .5 }, rata: { dens: 64, cae: .5 }, baronesa: { dens: 60, cae: .7 } };
const PLAGA = { rata: { camu: [0x3a342c, 0x24201c, 0x4a4238, 0x16120e] }, lanzador: { camu: [0x3e3428, 0x241e18, 0x4c4234, 0x16110c] }, bruto: { camu: [0x33302c, 0x1e1c1a, 0x44403a, 0x121110] }, baronesa: { camu: [0x3a1c1c, 0x240f10, 0x4a2a26, 0x140808] } };

/* ---------- Armas ----------
   dano, vel (ritmo), alc (alcance), arco (rad), emp (empuje), corte 0..1 (desmiembra), masa (aturde y revienta); lig: combo ligero; pes: golpe pesado */
const ARMAS = {
  manopla: { n: 'Manoplas con púas', dano: 21, vel: 1.5, alc: 1.45, arco: 1.1, emp: 5, corte: .1, masa: .5, lig: ['jabI', 'jabD', 'gancho', 'martillazo'], pes: 'demoledor', doble: 1 },
  cuchillo: { n: 'Cuchillo de trinchera', dano: 25, vel: 1.5, alc: 1.6, arco: 1.1, emp: 3, corte: .6, masa: 0, lig: ['tajoD', 'tajoI', 'estocada', 'alto'], pes: 'estocadaF' },
  machete: { n: 'Machete oxidado', dano: 34, vel: 1.18, alc: 2, arco: 1.45, emp: 4, corte: .9, masa: .1, lig: ['tajoD', 'tajoI', 'alto'], pes: 'giro' },
  espada: { n: 'Espada de la primera guerra', dano: 42, vel: 1, alc: 2.45, arco: 1.6, emp: 5, corte: 1, masa: .15, lig: ['tajoD', 'tajoI', 'alto', 'giro'], pes: 'estocadaF', man: 2 },
  hacha: { n: 'Hacha de incendios', dano: 50, vel: .9, alc: 2.2, arco: 1.4, emp: 7, corte: 1, masa: .4, lig: ['tajoD', 'tajoI', 'alto'], pes: 'altoF', man: 2 },
  martillo: { n: 'Martillo de encofrador', dano: 38, vel: 1.15, alc: 1.75, arco: 1.2, emp: 6, corte: .05, masa: .7, lig: ['tajoD', 'tajoI', 'alto'], pes: 'altoF' },
  comba: { n: 'Comba de demolición', dano: 72, vel: .72, alc: 2.45, arco: 1.6, emp: 13, corte: .1, masa: 1, lig: ['tajoD', 'tajoI', 'altoF'], pes: 'altoF', man: 2, onda: 3 },
  bate: { n: 'Bate con clavos', dano: 40, vel: 1.02, alc: 2.15, arco: 1.45, emp: 10, corte: .2, masa: .7, lig: ['tajoD', 'tajoI', 'alto'], pes: 'jonron', man: 2 },
  latigo: { n: 'Látigo de cuero crudo', dano: 27, vel: 1, alc: 5, arco: 1.1, emp: -7, corte: .35, masa: .1, lig: ['latD', 'latI', 'latA'], pes: 'latG', soga: 1 },
  cadena: { n: 'Cadena con garfio', dano: 34, vel: .95, alc: 3.7, arco: 1.5, emp: 6, corte: .55, masa: .4, lig: ['latD', 'latI', 'latA'], pes: 'latG', soga: 1 }
};
const CALIDAD = [{ n: 'Oxidada', c: '#a08a70', k: 1 }, { n: 'De guerra', c: '#9fb4c8', k: 1.25 }, { n: 'De carnicero', c: '#e0342c', k: 1.6 }, { n: 'Maldita', c: '#c86cff', k: 2.1 }];

/* ---------- Poses: mano derecha en el torso [x,y,z]·brazo, eje del arma, filo, giro e inclinación del torso, bajada ---------- */
const K = (p, w, f, ty = 0, tx = 0, b = 0) => ({ p, w, f, ty, tx, b }), S2 = Math.SQRT1_2;
const GUARDIA = { una: K([.02, -.28, .5], [.35, .75, .55], [.1, -.4, .9], -.12, .1, .05), dos: K([.12, -.3, .5], [.15, .85, .35], [.2, -.3, .9], -.3, .1, .06), puno: K([.22, .02, .5], [.75, .55, -.1], [.1, .1, 1], -.15, .16, .07), soga: K([-.15, -.3, .35], [-.1, -.55, .8], [0, -.8, -.5], -.2, .1, .05) };
/* Golpe: [cargar, impacto, salida], tC fracción de carga, tI impacto, dur segundos */
const GOLPES = {
  tajoD: { k: [K([-.6, .16, -.25], [-.45, .55, -.7], [-.6, .1, .7], -.95, 0, .06), K([.12, -.02, .92], [.1, .05, 1], [1, -.12, 0], .15, .12, .1), K([.72, -.3, .4], [.85, -.35, .1], [.1, -.2, -1], .85, .14, .08)], tC: .34, tI: .5, dur: .62, esc: 1 },
  tajoI: { k: [K([.78, .05, .25], [.75, .5, -.35], [.3, .1, -.9], .9, .02, .06), K([.15, -.08, .92], [-.05, 0, 1], [-1, -.1, 0], .05, .12, .1), K([-.62, -.2, .3], [-.95, -.1, -.1], [-.1, -.2, -1], -.85, .12, .08)], tC: .3, tI: .48, dur: .6, esc: -1 },
  alto: { k: [K([.05, .82, -.05], [.1, .45, -.9], [.05, .9, .5], -.35, -.22, 0), K([.2, .05, .92], [0, -.1, 1], [0, -1, -.1], .15, .38, .14), K([.22, -.62, .55], [.05, -.8, .6], [0, -.6, -.8], .2, .55, .2)], tC: .38, tI: .54, dur: .7, v: 1 },
  altoF: { k: [K([.1, .92, -.2], [.1, .1, -1], [0, 1, 0], -.5, -.35, -.02), K([.25, -.1, .92], [0, -.35, .95], [0, -1, -.3], .1, .62, .2), K([.25, -.72, .6], [0, -.85, .5], [0, -.5, -.85], .1, .8, .3)], tC: .52, tI: .62, dur: 1.12, v: 1, f: 1.9, onda: 1 },
  estocada: { k: [K([-.25, -.12, -.15], [.1, .08, 1], [.2, -1, 0], -.75, .06, .1), K([.32, .02, 1], [.05, .02, 1], [.2, -1, 0], .55, .22, .14), K([.28, -.02, .85], [.05, .05, 1], [.2, -1, 0], .4, .16, .12)], tC: .32, tI: .46, dur: .56, l: 1 },
  estocadaF: { k: [K([-.35, -.08, -.35], [.1, .1, 1], [.2, -1, 0], -1.1, .08, .18), K([.35, .02, 1.05], [.03, .0, 1], [.2, -1, 0], .8, .34, .22), K([.33, .05, .95], [.03, .1, 1], [.2, -1, 0], .7, .26, .2)], tC: .46, tI: .57, dur: .95, l: 1, f: 2, av: 5 },
  giro: { k: [K([-.75, .02, -.1], [-.8, .15, -.6], [-.5, 0, .8], -.9, .02, .12), K([-.5, -.05, .75], [-.6, 0, .8], [.8, 0, .6], -.1, .14, .16), K([.3, -.15, .8], [.3, 0, 1], [1, 0, -.3], .5, .12, .1)], tC: .28, tI: .52, dur: .92, f: 1.5, vuelta: 1, ar: PI * 2 },
  jonron: { k: [K([-.45, .3, -.45], [.1, .8, -.6], [-.7, 0, .7], -1.25, -.05, .12), K([.2, .0, .9], [.1, .25, 1], [1, 0, 0], .35, .06, .1), K([.7, .45, .25], [.6, .75, -.3], [.2, .3, -1], 1.2, -.1, .02)], tC: .5, tI: .6, dur: 1, f: 2, sube: 9 },
  jabD: { k: [K([.1, .0, .1], [.7, .5, .1], [0, 0, 1], -.6, .1, .08), K([.32, .1, 1], [.95, .15, 0], [.05, 0, 1], .55, .18, .1), K([.25, .05, .7], [.8, .4, 0], [.1, .05, 1], .2, .14, .08)], tC: .24, tI: .42, dur: .44, p: 0 },
  jabI: { k: [K([.1, .0, .1], [.7, .5, .1], [0, 0, 1], .55, .1, .08), K([.3, .1, 1], [.95, .15, 0], [.05, 0, 1], -.5, .18, .1), K([.25, .05, .7], [.8, .4, 0], [.1, .05, 1], -.2, .14, .08)], tC: .24, tI: .42, dur: .42, p: 1 },
  gancho: { k: [K([-.1, -.62, -.05], [.8, .1, .3], [0, -.2, 1], -.7, .32, .22), K([.36, .1, .78], [.9, -.1, .4], [0, .95, .35], .6, -.05, .0), K([.4, .62, .4], [.85, -.2, .4], [0, 1, -.1], .8, -.24, -.03)], tC: .36, tI: .52, dur: .62, p: 0, f: 1.35, sube: 6 },
  martillazo: { k: [K([.15, .85, .0], [.9, .1, 0], [0, .8, .5], -.3, -.25, 0), K([.35, -.05, .9], [.95, 0, 0], [0, -.8, .6], .3, .5, .14), K([.35, -.55, .55], [.95, 0, 0], [0, -1, .1], .3, .6, .2)], tC: .4, tI: .55, dur: .72, p: 2, f: 1.6, v: 1 },
  demoledor: { k: [K([-.35, .1, -.4], [.6, .6, 0], [-.3, 0, 1], -1.2, .05, .16), K([.38, .08, 1.02], [.95, .15, 0], [.05, 0, 1], .85, .26, .16), K([.45, .05, .85], [.95, .15, 0], [.2, 0, 1], .9, .2, .14)], tC: .48, tI: .58, dur: .9, p: 0, f: 2.4, av: 5 },
  latD: { k: [K([-.6, .45, -.3], [-.3, .4, -.85], [-.5, .4, .7], -.9, -.05, .05), K([.1, .05, .95], [.0, .05, 1], [.9, -.3, 0], .2, .14, .1), K([.6, -.3, .55], [.6, -.3, .7], [.7, -.4, -.5], .7, .16, .1)], tC: .38, tI: .54, dur: .74, s: 1 },
  latI: { k: [K([.7, .35, .05], [.6, .5, -.5], [.4, .3, -.8], .85, -.04, .05), K([.1, .05, .95], [0, .05, 1], [-.9, -.3, 0], 0, .14, .1), K([-.5, -.25, .5], [-.6, -.3, .7], [-.7, -.4, -.5], -.7, .16, .1)], tC: .36, tI: .52, dur: .72, s: -1 },
  latA: { k: [K([.0, .92, -.2], [0, .3, -.95], [0, .9, .4], -.3, -.22, 0), K([.2, .1, .95], [0, -.05, 1], [0, -1, 0], .15, .34, .12), K([.2, -.5, .6], [0, -.6, .8], [0, -.8, -.6], .15, .45, .16)], tC: .4, tI: .55, dur: .84, s: 0, v: 1, f: 1.3 },
  latG: { k: [K([-.6, .75, 0], [-.6, .5, -.4], [-.4, .3, .8], -.8, 0, .06), K([-.3, .65, .5], [-.3, .3, .9], [.9, 0, .3], .1, .06, .1), K([.4, .4, .7], [.6, .1, .8], [.9, 0, -.5], .7, .06, .06)], tC: .34, tI: .55, dur: 1.05, s: 1, f: 1.7, ar: PI * 2, vuelta: 1 },
  tira: { k: [K([-.35, .75, -.4], [.3, .9, -.2], [0, .4, .9], -.9, -.2, .05), K([.25, .55, .85], [.3, .7, .6], [0, -.3, 1], .5, .22, .08), K([.35, -.3, .7], [.4, .2, .9], [0, -.8, .5], .7, .35, .12)], tC: .42, tI: .56, dur: .72, f: 0 },
  suelo2: { k: [K([.2, 1, -.1], [.9, .1, 0], [0, .9, .3], 0, -.35, -.05), K([.35, -.5, .75], [.95, 0, 0], [0, -1, .2], 0, .85, .3), K([.35, -.7, .65], [.95, 0, 0], [0, -1, .1], 0, .95, .36)], tC: .45, tI: .6, dur: 1, p: 2, f: 0 }
};
const BLOQUEO = { una: K([.3, .12, .62], [1, .3, .05], [0, .35, .95], .05, .2, .12), puno: K([.42, .22, .42], [.3, .95, 0], [-.2, 0, 1], 0, .3, .14) };
const POSE = () => ({ p: new V3(0, -.3, .5), w: new V3(0, 1, 0), f: new V3(0, 0, 1), ty: 0, tx: 0, b: 0 }), haciaP = (o, q, k) => { o.p.lerp(_a.fromArray(q.p), k); o.w.lerp(_a.fromArray(q.w), k); o.f.lerp(_a.fromArray(q.f), k); o.ty = mez(o.ty, q.ty, k); o.tx = mez(o.tx, q.tx, k); o.b = mez(o.b, q.b, k); }, copiaP = (o, q) => { o.p.copy(q.p); o.w.copy(q.w); o.f.copy(q.f); o.ty = q.ty; o.tx = q.tx; o.b = q.b; };

/* ---------- Creación ---------- */
function crearActor(id, capas = 16) {
  const F = FICHA[id] || PLAGA[id], S = monta(id, { camu: F.camu, capas, pelo: PELAJE[id] }), { G, H, pos, M } = S, D = M.dat, R = { id, G, H, M, ms: S.ms, cad: H.cad, tor: H.tor, cab: H.cab, pos }, z0 = v => new V3(...v), g = D.mano;
  R.ojos = ponOjos(H.cab, pos.cab, M.ojos, D.ojo); R.la = D.brazo[0]; R.lb = D.brazo[1]; R.L = R.la + R.lb;
  R.br = [0, 1].map(i => { const d = z0(pos['mano' + i]).sub(z0(pos['brazo' + i])).normalize(), up = new V3().crossVectors(d, EJE).multiplyScalar(i ? 1 : -1), so = grupo(H['mano' + i]); so.position.copy(d).multiplyScalar(.13 * g).addScaledVector(up, -.035 * g); so.quaternion.setFromRotationMatrix(_m.makeBasis(_a.copy(d).negate().cross(EJE), _b.copy(d).negate(), EJE)); return { a: H['brazo' + i], b: H['ante' + i], m: H['mano' + i], so, d, la: R.la, lb: R.lb, g, inv: new THREE.Matrix4().makeBasis(d, EJE, new V3().crossVectors(d, EJE)).transpose(), lado: i ? 1 : -1 }; });
  R.pi = [0, 1].map(i => { const p = { a: H['muslo' + i], b: H['cani' + i], m: H['pie' + i], px: pos['pie' + i][0], d1: z0(pos['cani' + i]).sub(z0(pos['muslo' + i])), d2: z0(pos['pie' + i]).sub(z0(pos['cani' + i])) }; p.la = p.d1.length(); p.lb = p.d2.length(); p.d1.normalize(); p.d2.normalize(); return p; });
  R.y0 = H.cad.position.y; R.torY = H.tor.position.y; R.orejas = [0, 1].map(i => H['oreja' + i]).filter(Boolean); R.cola = [0, 1, 2, 3, 4].map(i => H['cola' + i]).filter(Boolean); R.po = POSE(); R.de = POSE(); R.fase = azar(6); R.t = azar(9); R.vx = R.vz = 0; R.gol = 0; R.gx = R.gz = 0; R.cae = 0; R.bl = 0; R.ruge = 0; R.boca = 0; R.air = 0; R.tab = D.tobillo; R.sin = {}; return R;
}
/* ---------- Arma en mano ---------- */
const MODA = {}; const pieza = id => { const h = horno('a_' + id), g = h.capas.cuerpo, o = new THREE.Mesh(g, matTaller()); o.castShadow = true; o.frustumCulled = false; return o; };
function ponArma(R, id, q = 0) {
  if (R.armaId === id && R.armaQ === q) return; for (const o of R.armaM || []) o.removeFromParent(); if (R.soga) { escena.remove(R.soga.m); if (R.soga.g) escena.remove(R.soga.g); R.soga = null; } R.armaM = []; R.armaId = id; R.armaQ = q; R.golpe = null; if (!id) return; const A = ARMAS[id], D = horno('a_' + id).M.dat;
  const a = pieza(id); R.br[0].so.add(a); R.armaM.push(a); if (A.doble) { const b = pieza(id); R.br[1].so.add(b); R.armaM.push(b); } R.izq = A.man === 2 ? D.izq : null; R.tipo = id === 'manopla' ? 'puno' : A.soga ? 'soga' : A.man === 2 ? 'dos' : 'una'; R.largo = D.largo;
  if (A.soga) { const cu = D.cuerda === 'cuero', n = cu ? 22 : 26, N = [], seg = D.cl / n; for (let i = 0; i <= n; i++) N.push({ p: new V3(), a: new V3() }); const ge = cu ? new THREE.CylinderGeometry(1, 1, 1, 7) : new THREE.TorusGeometry(.62, .2, 6, 12).scale(.8, 1.25, 1), m = new THREE.InstancedMesh(ge, cu ? MAT.cuero : MAT.hierro, n); m.frustumCulled = false; m.castShadow = true; escena.add(m); const g = cu ? null : pieza('garfio'); if (g) escena.add(g); R.soga = { N, n, seg, m, g, cu, ini: 0, largo: D.cl }; }
}
const _M = new THREE.Matrix4(), _s = new V3(), _p1 = new V3(), _p2 = new V3(), _p3 = new V3();
/* Cuerda por integración de Verlet; al golpear se estira hacia el blanco */
function pasoSoga(R, dt, k) {
  const S = R.soga; if (!S) return; const N = S.N, so = R.br[0].so; so.updateWorldMatrix(true, false); const o = _p1.set(0, 0, R.largo * .85).applyMatrix4(so.matrixWorld); if (!S.ini || o.distanceTo(N[0].p) > 6) { S.ini = 1; N.forEach((n, i) => { n.p.copy(o); n.p.y -= i * S.seg * .5; n.a.copy(n.p); }); }
  const pasos = 3, h = Math.min(dt, .034) / pasos; for (let c = 0; c < pasos; c++) { for (let i = 1; i <= S.n; i++) { const n = N[i], y = n.p.y; _p2.copy(n.p).sub(n.a).multiplyScalar(.985); n.a.copy(n.p); n.p.add(_p2); n.p.y -= 15 * h * h; } N[0].p.copy(o); for (let r = 0; r < 5; r++) for (let i = 0; i < S.n; i++) { const a = N[i].p, b = N[i + 1].p; _p2.copy(b).sub(a); const l = _p2.length() || 1e-4, e = (l - S.seg) / l; if (i) { a.addScaledVector(_p2, e * .5); b.addScaledVector(_p2, -e * .5); } else b.addScaledVector(_p2, -e); } }
  if (k) { const { u, dir, s, v } = k, al = S.largo; for (let i = 1; i <= S.n; i++) { const f = i / S.n, r = lim(u * 1.5 - f * .5, 0, 1), an = v ? 0 : s * (1 - r) * (2.1 + f) * -1, c = Math.cos(an), q = Math.sin(an); _p2.set(dir.x * c + dir.z * q, (v ? (1 - r) * 1.6 : 0) - .1 * f, -dir.x * q + dir.z * c).normalize().multiplyScalar(al * f * (.55 + .45 * r)); _p2.y += Math.sin(f * 9 - u * 16) * .12 * f; N[i].p.lerp(_p2.add(o), .75); N[i].p.y = Math.max(N[i].p.y, suelo(N[i].p.x, N[i].p.z) + .06); } }
  for (let i = 1; i <= S.n; i++) { const n = N[i], y = suelo(n.p.x, n.p.z) + .03; if (n.p.y < y) { n.p.y = y; n.a.lerp(n.p, .4); } }
  for (let i = 0; i < S.n; i++) { const a = N[i].p, b = N[i + 1].p; _p2.copy(b).sub(a); const l = _p2.length(); _q.setFromUnitVectors(ARRIBA, _p2.divideScalar(l || 1)); if (!S.cu && i % 2) _q.multiply(_q2.setFromAxisAngle(ARRIBA, PI / 2)); const r = S.cu ? .02 * (1 - i / S.n * .75) : .042; S.m.setMatrixAt(i, _M.compose(_p3.copy(a).add(b).multiplyScalar(.5), _q, S.cu ? _s.set(r, l * 1.06, r) : _s.set(r, S.seg * .72, r))); } S.m.instanceMatrix.needsUpdate = true; S.m.visible = R.G.visible; if (S.g) { const a = N[S.n].p, b = N[S.n - 1].p; S.g.visible = R.G.visible; S.g.position.copy(a); S.g.quaternion.setFromUnitVectors(EJE, _p2.copy(a).sub(b).normalize()); }
}

/* ---------- Animación ---------- */
/* Dos huesos: orienta a y b para que el extremo llegue a T (en el espacio del padre de a). */
function ik(a, b, d1, d2, la, lb, T, polo) {
  _a.copy(T).sub(a.position); let L = lim(_a.length(), Math.abs(la - lb) + .01, la + lb - .002); _a.normalize(); const c = lim((la * la + L * L - lb * lb) / (2 * la * L), -1, 1); _b.copy(polo).addScaledVector(_a, -polo.dot(_a)).normalize(); _c.copy(_a).multiplyScalar(c).addScaledVector(_b, Math.sqrt(1 - c * c)); a.quaternion.setFromUnitVectors(d1, _c);
  _d.copy(_a).multiplyScalar(L).addScaledVector(_c, -la).normalize().applyQuaternion(_q.copy(a.quaternion).invert()); b.quaternion.setFromUnitVectors(d2, _d);
}
/* Orientación absoluta de la mano: dedos hacia d, pulgar hacia f. */
function mano(B, d, f) { _e.copy(d).addScaledVector(f, -d.dot(f)).normalize(); _m.makeBasis(_e, f, _b.crossVectors(_e, f)).multiply(B.inv); _q.setFromRotationMatrix(_m); _q2.copy(B.a.quaternion).multiply(B.b.quaternion).invert(); B.m.quaternion.copy(_q2).multiply(_q); }
const POLO = [new V3(-.8, -.65, -.45), new V3(.8, -.65, -.45)], POLOP = new V3(0, 0, 1);
/* Lleva la empuñadura al punto T con pulgar f (eje del arma) y dedos d (filo) */
function agarra(B, i, T, f, d) { f.normalize(); d.addScaledVector(f, -d.dot(f)); if (d.lengthSq() < 1e-4) d.set(.1, -1, .1).addScaledVector(f, -f.y * -1); d.normalize(); _f.crossVectors(d, f).multiplyScalar(i ? 1 : -1); T.addScaledVector(d, -.13 * B.g).addScaledVector(_f, .035 * B.g); ik(B.a, B.b, B.d, B.d, B.la, B.lb, T, POLO[i]); mano(B, d, f); }
const sua = t => t * t * (3 - 2 * t), acel = t => t * t * t, fren = t => 1 - (1 - t) ** 3;
/* e: vx,vz velocidad local; aire; bloq; cae; pit */
function animar(R, dt, e = {}) {
  const H = R.H, k = r => 1 - Math.exp(-dt * r); R.t += dt; R.vx = mez(R.vx, e.vx || 0, k(12)); R.vz = mez(R.vz, e.vz || 0, k(12)); R.air = mez(R.air, e.aire ? 1 : 0, k(12)); R.bl = mez(R.bl, e.bloq ? 1 : 0, k(18)); R.ag = mez(R.ag || 0, e.ag || 0, k(15)); R.inc = mez(R.inc || 0, e.inc || 0, k(12)); R.gol = Math.max(0, R.gol - dt * 3.2); const vv = Math.hypot(R.vx, R.vz), v = lim(vv / 7, 0, 1.3), t = R.t, q = 1 - Math.min(1, v * 2.5), ai = R.air, dirX = vv > .1 ? R.vx / vv : 0, dirZ = vv > .1 ? R.vz / vv : 1; R.fase += dt * (3.4 + vv * 1.15) * Math.min(1, v * 6); const F = R.fase, P = R.po, ca = R.cae;
  /* Pose del brazo armado */
  let vuel = 0; const gu = GUARDIA[R.tipo || 'puno'];
  if (R.golpe) {
    const g = R.golpe, G = GOLPES[g.id]; g.t += dt * g.vel; const u = Math.min(1, g.t / G.dur); g.u = u; const a = G.tC, b = G.tI, [A, B, C] = G.k;
    if (u < a) { copiaP(P, g.de); haciaP(P, A, sua(u / a)); } else if (u < b) { haciaP(P, A, 1); haciaP(P, B, acel((u - a) / (b - a)) * .6 + .4 * (u - a) / (b - a)); } else { const w = (u - b) / (1 - b); haciaP(P, B, 1); if (w < .4) haciaP(P, C, fren(w / .4)); else { haciaP(P, C, 1); haciaP(P, gu, sua((w - .4) / .6) * .8); } }
    if (G.vuelta) vuel = -sua(lim((u - a) / (1 - a - .12), 0, 1)) * PI * 2; if (u >= 1) R.golpe = null;
  } else haciaP(P, R.bl > .05 ? BLOQUEO[R.tipo === 'puno' ? 'puno' : 'una'] : gu, k(R.bl > .05 ? 24 : 9));
  const pu = R.golpe ? GOLPES[R.golpe.id].p : undefined, gg = R.gol * R.gol, agi = R.golpe ? .35 : 1;
  /* Cadera y torso */
  const resp = Math.sin(t * 2.6), reb = Math.abs(Math.sin(F)) * .075 * v - .05 * v; R.cad.position.set(Math.sin(t * .8) * .02 * q, R.y0 + reb + resp * .008 * q - (P.b + R.ag * .34) * R.y0 * .7 - ai * .03 - gg * .06, 0); R.cad.rotation.set(.1 * v * dirZ + gg * R.gz * -.3, Math.sin(F) * .14 * v * agi + P.ty * .28 + vuel, Math.cos(F) * .05 * v + gg * R.gx * -.2 - .07 * v * dirX, 'YXZ');
  R.tor.rotation.set(.07 * v * dirZ + P.tx + R.inc + ai * .12 - gg * R.gz * .75 + resp * .012, P.ty * .72 - Math.sin(F) * .2 * v * agi, -gg * R.gx * .6 - Math.cos(F) * .04 * v); const rs = 1 + resp * .008; H.panza.scale.set(rs, 1, 1 + resp * .016);
  /* Piernas: el paso sigue la dirección real de avance */
  R.pi.forEach((p, i) => {
    const f = F + (i ? PI : 0), z = Math.cos(f), s = Math.sin(f), al = s > 0 ? 0 : -s, an = .04 + P.b * .3, x = p.px * (1 + an * 2 - .2 * v) - R.cad.position.x + z * .3 * v * dirX, zz = z * .38 * v * dirZ + (i ? .13 : -.12) * (1 - Math.min(1, v * 1.6)) * (1 + P.b * 2), y = R.tab + al * .3 * v; _t.set(x, mez(y - R.cad.position.y, -R.y0 * .5 + (i ? .14 : -.02), ai), mez(zz, i ? .24 : -.16, ai));
    if (ca > 0) _t.lerp(_a.set(p.px * 1.7, -R.y0 + R.tab + .05 + i * .06, i ? .12 : .02), ca); _q.copy(R.cad.quaternion).invert(); if (ca < 1) { _a.copy(_t).applyQuaternion(_q); _t.lerp(_a, 1 - ca); } ik(p.a, p.b, p.d1, p.d2, p.la, p.lb, _t, _b.set(i ? .25 : -.25, 0, 1).clone().applyQuaternion(_q.slerp(_q2.identity(), .4)));
    const pie = mez(s > 0 ? -.32 * z * v * (z > 0 ? 1 : .2) : .75 * al * v * (z < .2 ? 1 : .2), i ? .5 : .75, ai) * dirZ; _q.copy(R.cad.quaternion).invert().slerp(_q2.identity(), ca).multiply(_q2.setFromEuler(GIRO.set(pie + ca * .5, (i ? .2 : -.2) * (1 + P.b * 2), 0))); p.m.quaternion.copy(_q2.copy(p.a.quaternion).multiply(p.b.quaternion).invert()).multiply(_q);
  });
  /* Brazos */
  const L = R.L, der = R.br[0], izq = R.br[1], bom = Math.sin(F) * .16 * v * agi;
  if (ca > .55) { const c = (ca - .55) / .45; [der, izq].forEach((B, i) => { const s = i ? 1 : -1; _t.copy(B.a.position).add(_a.set(s * L * (.72 + i * .1), L * (.25 - i * .5), -L * .12)); agarra(B, i, _t, _dd.set(-s * .2, .3, 1).normalize(), _c.set(s, .3, 0).clone()); }); }
  else {
    const U = i => { const B = R.br[i], s = i ? -1 : 1; _t.copy(B.a.position).add(_a.set(P.p.x * L * s, P.p.y * L, P.p.z * L)); return [B, _t, _dd.set(P.w.x * s, P.w.y, P.w.z), _s.set(P.f.x * s, P.f.y, P.f.z)]; }, gp = (i, dz) => { const B = R.br[i], s = i ? -1 : 1, G = R.tipo === 'puno' ? GUARDIA.puno : 0; if (G) { _t.copy(B.a.position).add(_a.set(G.p[0] * L * s, (G.p[1] + Math.sin(t * 2.6 + i) * .02) * L, (G.p[2] + dz) * L)); agarra(B, i, _t, _dd.set(G.w[0] * s, G.w[1], G.w[2]), _s.set(G.f[0] * s, G.f[1], G.f[2])); } else { _t.copy(B.a.position).add(_a.set((-.12 - .1 * v) * L, (-.42 + .06 * v) * L, (.46 + dz) * L)); agarra(B, i, _t, _dd.set(-.35, .85, .1), _s.set(-.3, .1, 1)); } };
    if (R.tipo === 'puno') { const i = pu === 1 ? 1 : 0; if (R.golpe && pu === 2 || R.bl > .3) { agarra(...arr3(U(0), 0)); agarra(...arr3(U(1), 1)); } else if (R.golpe) { agarra(...arr3(U(i), i)); gp(1 - i, 0); } else { P.p.z += bom * .5; agarra(...arr3(U(0), 0)); gp(1, -bom); } }
    else { P.p.z += bom * .25; const u = U(0), f0 = _p1.copy(u[2]).normalize().clone(), d0 = u[3].clone(), g0 = _t.clone(); agarra(u[0], 0, _t, u[2], u[3]); if (R.izq !== null && R.izq !== undefined && !(R.golpe && R.golpe.id === 'tira')) { const it = g0.addScaledVector(f0, R.izq); agarra(izq, 1, _t.copy(it), _dd.copy(f0), _s.copy(d0)); } else gp(1, -bom + (R.golpe ? -P.ty * .2 : 0)); }
  }
  /* Tronco derribado */
  if (ca > 0) { const c = sua(Math.min(1, ca)), s = R.caeD ?? -1; R.cad.rotation.set(s * PI / 2 * c, R.cad.rotation.y * (1 - c), .12 * c, 'YXZ'); R.cad.position.y = mez(R.cad.position.y, .17 + .1 * R.M.dat.ancho, c); R.tor.rotation.x = mez(R.tor.rotation.x, s * -.06, c); R.tor.rotation.y *= 1 - c; }
  /* Cabeza, mandíbula, orejas, cola */
  R.ruge = Math.max(0, R.ruge - dt); R.boca = mez(R.boca, R.ruge > 0 ? 1 : R.golpe ? .55 : .12 + .1 * Math.max(0, resp), k(14)); if (H.mand) H.mand.rotation.x = R.boca * .5;
  H.cab.rotation.set(-R.tor.rotation.x * .75 - (e.pit || 0) * .4 + gg * R.gz * .5 - (R.ruge > 0 ? .3 : 0) + Math.sin(t * 1.3) * .03 * q, -(R.tor.rotation.y + (vuel ? 0 : R.cad.rotation.y)) * .85 * (1 - ca) + Math.sin(t * .6) * Math.sin(t * .37 + 1) * .25 * q, Math.cos(F) * .03 * v + gg * R.gx * .4 + ca * .5);
  R.orejas.forEach((n, i) => { n.rotation.x = mez(n.rotation.x, -.5 * v - (R.golpe || R.ruge > 0 ? .7 : 0) + Math.cos(F * 2) * .1 * v, k(10)); }); R.cola.forEach((n, i) => { n.rotation.y = Math.sin(t * (1.8 + v * 5) - i * .7) * (.13 + .08 * v) - (R.golpe ? P.ty * .25 : 0); n.rotation.x = (v * .12 + ai * .2) * (i ? .5 : 1); });
  animarOjos(R.ojos, dt, ca > .5 ? .3 : -1, ca > .5 ? 0 : null); if (R.soga) { const g = R.golpe, G = g && GOLPES[g.id]; pasoSoga(R, dt, g && g.u > G.tC && g.u < Math.min(.8, G.tI + .16) ? { u: lim((g.u - G.tC) / (G.tI - G.tC + .08), 0, 1), dir: g.dir || _p3.set(Math.sin(R.G.rotation.y), 0, Math.cos(R.G.rotation.y)), s: G.s || 1, v: G.v } : null); }
}
const arr3 = (u, i) => [u[0], i, u[1], u[2], u[3]];
/* Empieza un golpe conservando la pose actual */
function golpea(R, id, vel = 1) { const de = POSE(); copiaP(de, R.po); R.golpe = { id, t: 0, u: 0, vel, de, da: new Set() }; }
function rompe(R, dx, dz, f = 1) { const a = R.G.rotation.y, s = Math.sin(a), c = Math.cos(a); R.gx = dx * c - dz * s; R.gz = dx * s + dz * c; R.gol = Math.min(1.2, f); }

/* ---------- Estela del filo ---------- */
const ESTELAS = []; function estela(R, col = 0xffe8d0) { const n = 14, g = new THREE.BufferGeometry(), p = new Float32Array(n * 6), a = new Float32Array(n * 2), ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 1)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) } }, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform vec3 c;void main(){gl_FragColor=vec4(c*pow(v,3.)*.13,1.);}' })); m.frustumCulled = false; escena.add(m); const E = { R, m, p, a, n, h: [] }; ESTELAS.push(E); return E; }
function pasoEstelas(dt) { for (const E of ESTELAS) { const R = E.R, g = R.golpe, G = g && GOLPES[g.id], on = g && !R.soga && R.G.visible && g.u > G.tC * .8 && g.u < G.tI + .16; if (on) { const so = R.br[G.p === 1 ? 1 : 0].so; so.updateWorldMatrix(true, false); const pu = R.tipo === 'puno'; E.h.unshift({ a: new V3(0, pu ? -.03 : 0, pu ? -.05 : R.largo * .45).applyMatrix4(so.matrixWorld), b: new V3(0, pu ? -.1 : 0, pu ? .05 : R.largo).applyMatrix4(so.matrixWorld), v: 1 }); } for (const x of E.h) x.v -= dt * 6; while (E.h.length && (E.h.at(-1).v <= 0 || E.h.length > E.n)) E.h.pop(); E.m.visible = E.h.length > 1; if (!E.m.visible) continue; for (let i = 0; i < E.n; i++) { const x = E.h[Math.min(i, E.h.length - 1)]; E.p.set([x.a.x, x.a.y, x.a.z, x.b.x, x.b.y, x.b.z], i * 6); E.a[i * 2] = 0; E.a[i * 2 + 1] = i < E.h.length ? Math.max(0, x.v) : 0; } E.m.geometry.attributes.position.needsUpdate = E.m.geometry.attributes.a.needsUpdate = true; } }

/* ---------- Insectos de guerra ---------- */
const MAT_ALAV = new THREE.MeshPhysicalMaterial({ color: 0x8a6a40, transparent: true, opacity: .34, roughness: .12, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), GEO_ALAV = (() => { const g = new THREE.CircleGeometry(.5, 22); g.scale(1, .34, 1); g.translate(.5, 0, 0); g.rotateX(-PI / 2); return g; })();
function crearBicho(id) { const S = monta(id, { capas: 12, pelo: { dens: 60 }, camu: PLAGA.rata.camu }), E = { id, G: S.G, H: S.H, ms: S.ms, M: S.M, pos: S.pos, alas: [] }; E.ojos = ponOjos(S.H.cab, S.pos.cab, S.M.ojos, S.M.dat.ojo); if (id === 'avispa') for (const s of [-1, 1]) { const a = grupo(S.H.q, s * .1, .2, -.02); for (const [e, r] of [[1.15, .35], [.8, -.25]]) { const m = malla(GEO_ALAV, MAT_ALAV, 0, 0, 0, a); m.scale.set(s * e, e, e); m.rotation.y = s * -r; m.castShadow = false; } E.alas.push(a); } else S.H.q.position.y -= 0; return E; }
function animarEscarabajo(E, dt, t, v, vuelco) { animarOjos(E.ojos, dt, -1); const H = E.H; for (let i = 0; i < 6; i++) { const f = t * (4 + v * 3.2) + (i % 2) * PI + (i >> 1) * 2.1, k = Math.min(1, v); H['pata' + i].rotation.set(Math.sin(f) * .5 * k + (vuelco > .5 ? Math.sin(t * 22 + i) * .4 : 0), 0, Math.max(0, Math.cos(f)) * .35 * k * (i % 2 ? 1 : -1)); } H.q.rotation.z = vuelco * PI; H.q.position.y = .6 + Math.sin(t * 16) * .02 * Math.min(1, v) - vuelco * .1; H.cab.rotation.x = Math.sin(t * 3) * .06; }
function animarAvispa(E, dt, t, tenso) { animarOjos(E.ojos, dt, -1); const H = E.H, a = Math.sin(t * 70) * .7; E.alas[0].rotation.z = -a - .2; E.alas[1].rotation.z = a + .2; H.abd.rotation.x = Math.sin(t * 3) * .08 - tenso * 1.1; for (const i of [0, 1]) { H['ant' + i].rotation.x = Math.sin(t * 8 + i) * .12; H['pata' + i].rotation.x = .3 + Math.sin(t * 4 + i) * .12; } }
/* Nivel de detalle por distancia */
const detalle = (G, d) => { const f = d < 6 ? 1 : lim(6 / d, .12, 1); G.traverse(o => { if (o.userData.lod) o.userData.lod(f); }); };
