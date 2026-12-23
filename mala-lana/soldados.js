'use strict';
/* Soldados: modelo esculpido, manos con cinemática inversa sobre el arma, piernas con ciclo de paso y secundarios con resorte. */
const EJE = new V3(0, 0, 1), _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _e = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const PELAJE = { facundo: { pelo: { dens: 66 } }, brigida: { pelo: { dens: 60, cae: .35 } }, renata: {}, zarza: { pelo: { dens: 74 } }, armando: {} };

function crearSoldado(f, capas = 24) {
  const id = f.id, P = PELAJE[id], S = monta(id, { camu: f.tela, capas, pelo: P.pelo }), { G, H, pos, M } = S, R = { G, f, H, M, cad: H.cad, tor: H.tor, cab: H.cab, ms: S.ms }, D = M.dat;
  R.lid = []; R.ojos = ponOjos(H.cab, pos.cab, M.ojos, D.ojo);
  const z0 = v => new V3(v[0], v[1], v[2]);
  R.br = [0, 1].map(i => { const d = z0(pos['mano' + i]).sub(z0(pos['brazo' + i])).normalize(), up = new V3().crossVectors(d, EJE).multiplyScalar(i ? -1 : 1); return { a: H['brazo' + i], b: H['ante' + i], m: H['mano' + i], d, la: D.brazo[0], lb: D.brazo[1], inv: new THREE.Matrix4().makeBasis(d, EJE, new V3().crossVectors(d, EJE)).transpose(), lado: i ? 1 : -1 }; });
  R.pi = [0, 1].map(i => ({ a: H['muslo' + i], b: H['cani' + i], m: H['pie' + i], x: pos['muslo' + i][0], px: pos['pie' + i][0], d1: z0(pos['cani' + i]).sub(z0(pos['muslo' + i])), d2: z0(pos['pie' + i]).sub(z0(pos['cani' + i])) }));
  R.pi.forEach(p => { p.la = p.d1.length(); p.lb = p.d2.length(); p.d1.normalize(); p.d2.normalize(); });
  R.y0 = H.cad.position.y; R.orejas = [0, 1].map(i => H['oreja' + i]).filter(Boolean); R.cola = [0, 1, 2, 3, 4].map(i => H['cola' + i]).filter(Boolean); for (const g of [...R.orejas, ...R.cola]) g.userData.v = new V3();
  R.pa = grupo(H.tor, -.1, .32, .3); R.pa.userData.p = R.pa.position.clone(); R.arma = arma(f.d.t); R.pa.add(R.arma);
  if (id === 'armando') { const mb = i => new THREE.MeshStandardMaterial({ color: i % 2 ? 0x9a6a4a : 0xc99468, roughness: .5 }); R.bola = grupo(G, 0, .62, 0); for (let i = 0; i < 9; i++) { const a = (i - 4) / 4.6 * PI / 2, t = malla(new THREE.TorusGeometry(.56 * Math.cos(a) + .02, .1, 14, 48), tejido(mb(i), 'cuero', 2, 1), Math.sin(a) * .56, 0, 0, R.bola); t.rotation.y = PI / 2; } malla(new THREE.SphereGeometry(.52, 32, 24), mate(0x6a4a36), 0, 0, 0, R.bola); R.bola.visible = false; }
  /* Paracaídas de pañuelo con gajos inflados */
  const pc = R.par = grupo(G, 0, 3.7, 0), pg = new THREE.SphereGeometry(1.6, 64, 16, 0, 2 * PI, 0, 1.2), q = pg.attributes.position, cols = [0xe2453c, 0xfbf0da]; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), h = 1 - .13 * Math.pow(Math.abs(Math.cos(a * 4)), 6) * Math.min(1, Math.hypot(q.getX(i), q.getZ(i))); q.setXYZ(i, q.getX(i) * h, q.getY(i) * (.9 + .1 * h), q.getZ(i) * h); }
  pg.computeVertexNormals(); malla(pintar(pg.toNonIndexed(), (x, y, z) => cols[Math.floor((Math.atan2(z, x) + PI + PI / 8) / (PI / 4) + .001) % 2]), tejido(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 }), 'tela', 2.5, 1), 0, -.95, 0, pc);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, A = new V3(Math.cos(a) * 1.42, -.36, Math.sin(a) * 1.42), Z = new V3(Math.cos(a) * .24, -2.35, Math.sin(a) * .16 - .1), c = malla(new THREE.CylinderGeometry(.012, .012, A.distanceTo(Z), 6), MAT.crema, 0, 0, 0, pc); c.position.copy(A).add(Z).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), A.clone().sub(Z).normalize()); }
  pc.visible = false; R.fase = azar(6); R.golpe = R.ret = 0; R.t = azar(9); R.vs = 0; R.air = 0; R.incl = new V3(); return R;
}
/* Dos huesos: orienta a y b para que el extremo llegue a T (en el espacio del padre de a). */
function ik(a, b, d1, d2, la, lb, T, polo) {
  _a.copy(T).sub(a.position); let L = lim(_a.length(), Math.abs(la - lb) + .01, la + lb - .002); _a.normalize(); const c = lim((la * la + L * L - lb * lb) / (2 * la * L), -1, 1); _b.copy(polo).addScaledVector(_a, -polo.dot(_a)).normalize(); _c.copy(_a).multiplyScalar(c).addScaledVector(_b, Math.sqrt(1 - c * c)); a.quaternion.setFromUnitVectors(d1, _c);
  _d.copy(_a).multiplyScalar(L).addScaledVector(_c, -la).normalize().applyQuaternion(_q.copy(a.quaternion).invert()); b.quaternion.setFromUnitVectors(d2, _d);
}
/* Orientación absoluta de la mano: dedos hacia d, pulgar hacia f. */
function mano(B, d, f) { _e.copy(d).addScaledVector(f, -d.dot(f)).normalize(); _m.makeBasis(_e, f, _b.crossVectors(_e, f)).multiply(B.inv); _q.setFromRotationMatrix(_m); _q2.copy(B.a.quaternion).multiply(B.b.quaternion).invert(); B.m.quaternion.copy(_q2).multiply(_q); }
const POLO = [new V3(-.75, -.7, -.35), new V3(.8, -.75, -.1)], POLOP = new V3(0, 0, 1), GIRO = new THREE.Euler();
const _t = new V3(), _f = new V3(), _dd = new V3();

/* e: v velocidad, aire, pitch; R.salud 0..1 saluda en el menú */
function animarSoldado(R, dt, e) {
  const H = R.H, k = r => 1 - Math.exp(-dt * r), D = R.M.dat; R.vs = mez(R.vs, e.v, k(10)); R.air = mez(R.air, e.aire ? 1 : 0, k(12)); R.t += dt; const v = lim(R.vs / 8, 0, 1.25), t = R.t, h = R.salud || 0, q = 1 - Math.min(1, v * 2.5), p = e.pitch || 0; R.fase += dt * (3.2 + R.vs * 1.25) * Math.min(1, v * 6); const F = R.fase, ai = R.air;
  /* Cadera y torso: rebote doble por ciclo, giro contrario de hombros */
  const reb = Math.abs(Math.sin(F)) * .085 * v - .05 * v, res = Math.sin(t * 2.1) * .012 * q; R.cad.position.y = R.y0 + reb + res - .02 * q - ai * .02; R.cad.position.x = Math.sin(t * .7) * .018 * q; R.cad.rotation.set(.1 * v, Math.sin(F) * .13 * v, Math.cos(F) * .06 * v + Math.sin(t * .7) * .02 * q);
  R.golpe = Math.max(0, R.golpe - dt * 3); R.ret = Math.max(0, R.ret - dt * 6.5); const g = Math.sin(Math.min(1, R.golpe * 1.15) * PI), rr = R.ret * R.ret;
  R.tor.rotation.set(mez(R.tor.rotation.x, .1 * v + ai * .1 - rr * .07 - g * -.18, k(16)), -Math.sin(F) * .2 * v - g * .75, -Math.cos(F) * .05 * v); if (!R.gm || R.gm <= 1.01) H.panza.scale.set(1 + Math.sin(t * 2.1) * .012, 1 + Math.sin(t * 2.1) * .006, 1 + Math.sin(t * 2.1) * .02);
  /* Piernas */
  R.pi.forEach((P, i) => {
    const f = F + (i ? PI : 0), z = Math.cos(f), s = Math.sin(f), al = s > 0 ? 0 : -s, x = P.px * (1 - .25 * v) - R.cad.position.x + (i ? .012 : -.012) * q, zz = z * .34 * v + (i ? .05 : -.04) * q, y = D.tobillo + al * .3 * v; _t.set(x, mez(y - R.cad.position.y, -.4 + (i ? .14 : -.02), ai), mez(zz, i ? .2 : -.14, ai)); _t.applyAxisAngle(_a.set(1, 0, 0), -R.cad.rotation.x); ik(P.a, P.b, P.d1, P.d2, P.la, P.lb, _t, POLOP);
    const pie = mez(s > 0 ? -.32 * z * v * (z > 0 ? 1 : .2) : .75 * al * v * (z < .2 ? 1 : .2), i ? .5 : .75, ai); _q.setFromEuler(GIRO.set(pie - R.cad.rotation.x, (i ? .16 : -.16) * q, 0)); P.m.quaternion.copy(_q2.copy(P.a.quaternion).multiply(P.b.quaternion).invert()).multiply(_q);
  });
  /* Arma: sigue la mirada con retroceso, balanceo e inercia */
  const o = R.pa.userData.p, u = R.arma.userData, ob = Math.sin(F * 2) * .014 * v; R.pa.rotation.set(-p - R.tor.rotation.x - R.cad.rotation.x - rr * .16 + g * .45 + (1 - v) * h * .5 + .06 * q * (1 - Math.min(1, Math.abs(p) * 5)), -R.tor.rotation.y - R.cad.rotation.y * .8 - g * 1.5, h * .35 + Math.sin(F) * .03 * v); R.pa.position.set(o.x + g * .22, o.y + p * .13 + ob + res * .6 - h * .1, o.z - rr * .12 + g * .16 - h * .03);
  R.pa.updateMatrix(); const X = _m2.copy(R.pa.matrix);
  R.br.forEach((B, i) => {
    const A = (i ? u.delante : u.atras) || (i ? [.0, -.1, .3] : [-.03, -.1, -.12]); _t.set(A[0], A[1], A[2]).applyMatrix4(X); const fz = _f.set(0, i ? .1 : .75, i ? 1 : .55).transformDirection(X), dd = _dd.set(i ? -.55 : .5, i ? .62 : .25, i ? -.1 : .85).transformDirection(X);
    if (i && h > .01) { _t.lerp(_a.copy(H.cab.position).add(_b.set(.3, .36, .2)), h); fz.lerp(_b.set(.35, .2, .9), h).normalize(); dd.lerp(_b.set(-.75, .6, .15), h).normalize(); }
    _t.addScaledVector(dd, -.085); ik(B.a, B.b, B.d, B.d, B.la, B.lb, _t, POLO[i]); mano(B, dd, fz);
  });
  /* Cabeza: estabiliza la mirada */
  H.cab.rotation.set(mez(H.cab.rotation.x, -R.tor.rotation.x - R.cad.rotation.x - p * .55 + Math.sin(t * 1.3) * .025 * q + rr * .06, k(14)), mez(H.cab.rotation.y, -R.tor.rotation.y * .8 + (Math.sin(t * .53) * Math.sin(t * .31 + 1) * .4 * q) * (1 - h), k(10)), Math.sin(t * .9) * .035 * q + Math.cos(F) * .04 * v + h * .08);
  /* Orejas y cola con resorte */
  const ax = -.5 * v - ai * .5 + Math.cos(F * 2) * .13 * v; R.orejas.forEach((n, i) => { const w = n.userData.v, m = Math.sin(t * 3.1 + i * 2) > .97 ? .35 : 0; w.x += ((ax - n.rotation.x) * 130 - w.x * 11) * dt; n.rotation.x += w.x * dt; n.rotation.z = (i ? -1 : 1) * (.12 * v + m); });
  R.cola.forEach((n, i) => { n.rotation.y = Math.sin(t * (2 + v * 5) - i * .7) * (.16 + .1 * v); n.rotation.x = Math.sin(t * 1.6 - i * .6) * .07 + (v * .1 + ai * .16) * (i ? .5 : 1); });
  animarOjos(R.ojos, dt, R.golpe > 0 || R.ret > .1 ? -.9 : h > .3 ? .6 : e.v > 3 || p ? -.35 : .1, h > .3 ? 0 : null);
}
