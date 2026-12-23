'use strict';
/* Guerra de colonias: zonas, escuadrón, botín, muros y radio. */
const DIF = [{ n: 'Fácil', dano: .55, hp: .7, imán: .075 }, { n: 'Normal', dano: 1, hp: 1, imán: .04 }, { n: 'Difícil', dano: 2.6, hp: 1.35, imán: .02 }]; let dif = 0;
const TELA = [{ n: 'Algodón', c: 0xf3e6cf, k: 1 }, { n: 'Lino', c: 0x35c2b4, k: 1.3 }, { n: 'Seda', c: 0xf0508a, k: 1.65 }, { n: 'Hilo de oro', c: 0xffb52e, k: 2.1 }], hexa = c => '#' + c.toString(16).padStart(6, '0');
const ZONAS = [
  { n: 'El Cruce', x: 0, z: 8, total: 12, sale: [0, 30], voz: 'El Cruce es nuestro. Lo que queda. Sigan al Muelle Rojo. Antes se llamaba Muelle Azul.' },
  { n: 'Muelle Rojo', x: -25, z: 1, total: 16, sale: [-7, 7], voz: 'Muelle tomado. Si alguien ve una pierna talla nueve, es del teniente. Queda la Torre Carrete.' },
  { n: 'Torre Carrete', x: 47, z: -2.5, total: 20, sale: [18, 4], voz: 'Tres de tres. El cuartel abrió la puerta. Es una trampa. Entren igual, ya firmé los pésames.' }
];
/* Banderas, círculos y cojines de cobertura */
const TELAS_COJ = [[0x5c5a3c, 'pana'], [0x8a7048, 'tela'], [0x434c30, 'punto'], [0x5c2c26, 'fieltro']].map(([c, t]) => tejido(new THREE.MeshStandardMaterial({ color: c, roughness: .95 }), t, 1.3, 1)), GEO_COJ = cojin(1.12, .62, .82);
ZONAS.forEach((o, k) => {
  const y = o.y = suelo(o.x, o.z), g = o.g = new THREE.Group(); g.position.set(o.x, y, o.z); escena.add(g);
  malla(new THREE.CylinderGeometry(.06, .08, 7, 12), MAT.acero, 0, 3.5, 0, g); malla(new THREE.SphereGeometry(.2, 18, 12), MAT.oro, 0, 7.1, 0, g);
  const bg = new THREE.PlaneGeometry(2.6, 1.5, 14, 6); bg.translate(1.35, 0, 0); o.band = malla(bg, tejido(new THREE.MeshStandardMaterial({ color: 0x6a1020, side: THREE.DoubleSide, roughness: .85 }), 'tela', 1.4, 1), 0, 5, 0, g); o.base = bg.attributes.position.array.slice();
  o.luz = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 2.6, 64, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(0xff2010) }, p: { value: 0 }, t: U.uT }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float p,t;void main(){float a=pow(1.-v.y,2.5)*.5;a*=.6+.4*step(.5,fract(v.x*40.+t*.3));vec3 k=mix(c,vec3(1.,.7,.15),step(v.x,p));gl_FragColor=vec4(k*a*1.6,a);}' })); o.luz.position.y = 1.1; g.add(o.luz); o.pr = 0;
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + .5 + k, R = 5.4, x = o.x + Math.cos(a) * R, z = o.z + Math.sin(a) * R, h = suelo(x, z), c = new THREE.Group(); c.position.set(x, h, z); c.rotation.y = -a + PI / 2; escena.add(c); for (let q = 0; q < 5; q++) { const m = malla(GEO_COJ, TELAS_COJ[(q + i) % 4], q < 3 ? (q - 1) * 1 : (q - 3.5) * 1, q < 3 ? .24 : .68, 0, c); m.rotation.y = (q % 2 - .5) * .14; malla(new THREE.SphereGeometry(.07, 10, 8), MAT.oro, m.position.x, m.position.y, .37, c); } for (const s of [-1, 0, 1]) cil(x - Math.sin(a) * s, z + Math.cos(a) * s, .5, h - 1, h + .92); }
});

/* ---------- Radio: avisos que no interrumpen ---------- */
const colaR = []; let radT = 0; const radio = (q, t) => colaR.push([q, t]);
function pasoRadio(dt) { const e = $('radio'); if ((radT -= dt) <= 0) { if (colaR.length) { const [q, t] = colaR.shift(); e.innerHTML = `<b>${q}</b> ${t}`; e.style.opacity = 1; radT = 2.6 + t.length * .035; for (let i = 0; i < 4; i++) setTimeout(() => SON.voz(150 + i * 10), i * 70); } else e.style.opacity = 0; } }

/* ---------- Números de daño ---------- */
const NUM = Array.from({ length: 18 }, () => { const e = document.createElement('i'); $('nums').append(e); return { e, t: 0, p: new V3() }; }); let numI = 0;
function numero(p, v, k) { const n = NUM[numI++ % NUM.length]; n.p.copy(p); n.p.x += azar(-.4, .4); n.p.y += .8; n.t = .8; n.e.textContent = Math.round(v); n.e.className = k ? 'k' : ''; }
function pasoNumeros(dt) { for (const n of NUM) { if (n.t <= 0) { if (n.e.style.opacity !== '0') n.e.style.opacity = 0; continue; } n.t -= dt; n.p.y += dt * 1.6; const s = tmp.copy(n.p).project(cam); n.e.style.opacity = s.z < 1 ? Math.min(1, n.t * 3) : 0; n.e.style.transform = `translate(${(s.x + 1) / 2 * innerWidth}px,${(1 - s.y) / 2 * innerHeight}px)`; } }

/* ---------- Armas del jugador ---------- */
Object.defineProperties(J, { ar: { get() { return J.armas[J.sl]; } }, d: { get() { return TROPA[J.ar.i].d; } }, mun: { get() { return J.ar.mun; }, set(v) { J.ar.mun = v; } } });
const nuevaArma = (i, q) => ({ i, q, mun: TROPA[i].d.cargador });
function montaArma(R, t) { R.modelos ??= { [R.f.d.t]: R.arma }; R.pa.remove(R.arma); R.arma = R.modelos[t] ??= arma(t); R.pa.add(R.arma); }
function cambiaArma(k) { if (!J.armas[k] || k === J.sl) return; J.sl = k; J.rec = 0; J.cad = .15; montaArma(J.R, J.d.t); if (J.mun <= 0) recarga(); SON.f('recarga'); hudV = ''; }
function tomaArma(a, forzar) { const ig = J.armas.findIndex(x => x.i === a.i); if (ig >= 0) { if (J.armas[ig].q >= a.q && !forzar) return J.armas[ig].q === a.q ? 'igual' : false; J.armas[ig] = a; if (ig === J.sl) J.rec = 0; } else if (J.armas.length < 3) { J.armas.push(a); if (a.q > J.ar.q) { J.sl = J.armas.length - 1; J.rec = 0; montaArma(J.R, J.d.t); } } else if (forzar) { J.armas[J.sl] = a; J.rec = 0; montaArma(J.R, J.d.t); } else return false; hudV = ''; return true; }

/* ---------- Botín y cofres ---------- */
const BOT = [];
function botin(tipo, p, o = {}) {
  const g = new THREE.Group(); let c = 0x5fc8ff;
  if (tipo === 'arma') { const q = TELA[o.a.q]; c = q.c; const m = arma(TROPA[o.a.i].d.t); m.scale.setScalar(1.25); g.add(m); }
  if (tipo === 'escudo') { for (const y of [-.2, .2]) malla(new THREE.CylinderGeometry(.22, .22, .06, 18), MAT.madera, 0, y, 0, g); malla(new THREE.CylinderGeometry(.16, .16, .36, 18), new THREE.MeshStandardMaterial({ color: 0x2f9fe8, emissive: 0x1060a0, emissiveIntensity: .8 }), 0, 0, 0, g); }
  if (tipo === 'tela') { c = 0xffb52e; for (let i = 0; i < 3; i++) malla(new THREE.RoundedBoxGeometry(.5, .1, .4, 2, .04), TELAS_COJ[i], 0, -.12 + i * .11, 0, g).rotation.y = i * .2; }
  const h = new THREE.Mesh(new THREE.CylinderGeometry(.05, .3, 1.5, 20, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); h.position.y = .3; g.add(h);
  g.position.copy(p); escena.add(g); BOT.push(Object.assign({ tipo, g, v: new V3(azar(-2.5, 2.5), 5, azar(-2.5, 2.5)), t: 45 }, o));
}
const COFRES = [[-4, 47], [5, 27], [-13, 13], [9, 1], [-29, -9], [-18, 5], [28, 9], [52, 9], [40, -9], [-7, -27], [8, -31], [LAGO.x, LAGO.z, 1], [TORRE.x, TORRE.z, 1, 6 + TORRE_H]].map(([x, z, oro, y]) => {
  const g = new THREE.Group(); g.position.set(x, y ?? suelo(x, z), z); g.rotation.y = oro ? 0 : azar(-.6, .6); escena.add(g); const m = oro ? MAT.oro : plast(0x2f9fb5, .4);
  malla(new THREE.RoundedBoxGeometry(1.15, .55, .75, 4, .1), m, 0, .3, 0, g); const t = grupo(g, 0, .56, -.36); malla(new THREE.RoundedBoxGeometry(1.2, .28, .8, 4, .12), oro ? MAT.rojo : plast(0xf3e6cf, .5), 0, .1, .37, t); malla(new THREE.SphereGeometry(.1, 14, 10), MAT.oro, 0, .06, .8, t);
  const l = malla(new THREE.BoxGeometry(1, .05, .6), new THREE.MeshStandardMaterial({ color: 0xffc860, emissive: 0xffa030, emissiveIntensity: 3 }), 0, .56, 0, g); return { g, t, l, oro, ab: 0, p: g.position };
});
function abreCofre(c) { c.ab = 1; SON.f('vida'); PART.echar(tmp.copy(c.p).setY(c.p.y + .8), 26, [0xffc040, 0xfff0b0], { f: 6, brillo: 2.5 }); const p = c.p.clone(); p.y += .9; const i = (J.ar.i + 1 + Math.floor(azar(4))) % 5; botin('arma', p, { a: nuevaArma(i, c.oro ? 3 : Math.random() < .3 ? 2 : 1) }); botin('escudo', p); botin('tela', p); }
let cerca = null;
function pasoBotin(dt) {
  const t = U.uT.value; cerca = null; for (const c of COFRES) { if (!c.ab && !J.muerto && c.p.distanceTo(J.p) < 2.3) abreCofre(c); c.t.rotation.x = mez(c.t.rotation.x, c.ab ? -1.9 : Math.max(0, Math.sin(t * 3 + c.p.x)) * -.06, .12); }
  for (let i = BOT.length - 1; i >= 0; i--) {
    const b = BOT[i], p = b.g.position; b.t -= dt; b.v.y -= 16 * dt; p.addScaledVector(b.v, dt); let y = suelo(p.x, p.z); for (const c of COL) if (!c.muro && p.y > c.y1 - .5 && c.y1 > y && Math.hypot(p.x - c.x, p.z - c.z) < c.r) y = c.y1; if (p.y < y + .65) { p.y = y + .65; b.v.set(0, 0, 0); } b.g.rotation.y += dt * 1.8;
    const d = Math.hypot(p.x - J.p.x, p.z - J.p.z), ce = b.v.lengthSq() < .1 && Math.abs(p.y - J.p.y) < 2.2 && !J.muerto; if (ce && d < 3.4 && b.tipo !== 'arma') { p.x += (J.p.x - p.x) * dt * 6; p.z += (J.p.z - p.z) * dt * 6; }
    if (ce && d < 1.5) { let ok = true; if (b.tipo === 'escudo') { if (J.esc >= 100) { ok = false; } else { J.esc = Math.min(100, J.esc + 50); SON.f('vida'); } } if (b.tipo === 'tela') { J.telas = Math.min(20, J.telas + 4); SON.f('moneda'); } if (b.tipo === 'arma') { const r = tomaArma(b.a); if (r === 'igual') { J.telas = Math.min(20, J.telas + 2); } else if (!r) { ok = false; cerca = b; } if (r) { SON.f('recarga'); if (r === true) aviso(`${TROPA[b.a.i].arma} de ${TELA[b.a.q].n.toLowerCase()}`, 1.5); } } if (ok) b.t = 0; }
    if (b.t <= 0) { escena.remove(b.g); BOT.splice(i, 1); }
  }
  if (cerca && P1.KeyE) { const b = cerca, v = J.ar; tomaArma(b.a, true); botin('arma', b.g.position.clone(), { a: v }); b.t = 0; cerca = null; P1.KeyE = 0; SON.f('recarga'); }
}

/* ---------- Muros instantáneos ---------- */
const MUROS = [], GEO_MURO = new THREE.RoundedBoxGeometry(3.6, 2.3, .28, 4, .12), TEX_MURO = lienzo(384, 256, (g, w, h) => { const c = ['#4a5560', '#8a6a34', '#7a2420', '#4c5a34', '#a8977a', '#45384f']; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.fillStyle = c[(i * 5 + j * 3 + i * j) % 6]; g.fillRect(i * 64, j * 64, 64, 64); g.setLineDash([9, 6]); g.strokeStyle = '#fff8'; g.lineWidth = 3; g.strokeRect(i * 64 + 6, j * 64 + 6, 52, 52); } });
const matMuro = tejido(new THREE.MeshStandardMaterial({ map: TEX_MURO, roughness: .95 }), 'tela', 1.3, 1); { const u = GEO_MURO.attributes.uv, p = GEO_MURO.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 3.6 + .5, p.getY(i) / 2.3 + .5); }
function ponMuro() {
  if (J.telas <= 0) { aviso('Sin tela', .8); return; } if (!J.suelo) return; J.telas--; SON.f('tela'); SON.f('cae'); const s = Math.sin(yaw), c = Math.cos(yaw), x = J.p.x + s * 2.3, z = J.p.z + c * 2.3, y = suelo(x, z); if (Math.abs(y - J.p.y) > 2) { J.telas++; return; }
  const m = malla(GEO_MURO, matMuro, x, y + 1.1, z, escena); m.rotation.y = yaw; const w = { m, hp: 110, t: 28, ap: 0, y, cs: [] }; for (let i = -2; i <= 2; i++) w.cs.push(cil(x + c * i * .75, z - s * i * .75, .3, y - 1, y + 2.25, { muro: w })); MUROS.push(w); if (MUROS.length > 8) MUROS[0].t = 0; PART.echar(tmp.set(x, y + .4, z), 14, [0xf3e6cf, 0xd8a13a, 0x5a7da8], { f: 4, vida: .5 });
}
function pasoMuros(dt) { for (let i = MUROS.length - 1; i >= 0; i--) { const w = MUROS[i]; w.t -= dt; w.ap = Math.min(1, w.ap + dt * 6); const k = w.ap < 1 ? w.ap * (1.25 - .25 * w.ap) : 1; w.m.visible = w.m.position.distanceTo(cam.position) > 2.7; w.m.scale.set(1, k, 1); w.m.position.y = w.y + 1.1 * k; if (w.t <= 0 || w.hp <= 0) { PART.echar(w.m.position, 30, [0xf3e6cf, 0xd8a13a, 0x5a7da8, 0xb8443c], { f: 5, r: 1, t: 1.5 }); escena.remove(w.m); for (const c of w.cs) COL.splice(COL.indexOf(c), 1); MUROS.splice(i, 1); } } }

/* ---------- Escuadrón aliado ---------- */
const ALI = []; const HUECOS = [[-4, 1.5], [4.6, 1.5], [-6.5, -.5], [7, -.5]];
function formaEscuadron() { ALI.length = 0; FORMACION.forEach((R, i) => { if (i === sel) return; montaArma(R, R.f.d.t); const k = ALI.length, a = { R, i, k, p: new V3(), v: 0, dir: yaw, t: azar(1, 2), ap: 0, cae: 0 }; ALI.push(a); juntaAliado(a, J.p.y > suelo(J.p.x, J.p.z) + 10); R.G.visible = true; }); }
function juntaAliado(a, alto) { const h = HUECOS[a.k], s = Math.sin(yaw), c = Math.cos(yaw); let x = J.p.x + s * h[1] - c * h[0], z = J.p.z + c * h[1] + s * h[0]; if (suelo(x, z) < 3.4 || Math.abs(suelo(x, z) - J.p.y) > 4 && !alto) { x = J.p.x; z = J.p.z; } a.p.set(x, alto ? J.p.y + azar(-3, 4) : suelo(x, z), z); }
function pasoAliados(dt) {
  for (const a of ALI) {
    a.t -= dt; const g = suelo(a.p.x, a.p.z), cae = a.p.y > g + .3; let e = null, m = 26; for (const x of EN) if (x.hp > 0) { const d = x.p.distanceTo(a.p); if (d < m) { m = d; e = x; } } if (!e && B.activa && B.est !== 'vuela') e = B;
    const h = HUECOS[a.k], s = Math.sin(yaw), c = Math.cos(yaw), z = !B.activa && ZONAS[Q.zona], enZ = z && Math.hypot(J.p.x - z.x, J.p.z - z.z) < 14; let tx = enZ ? z.x + Math.cos(a.k * 1.57 + .4) * 4 : J.p.x + s * h[1] - c * h[0], tz = enZ ? z.z + Math.sin(a.k * 1.57 + .4) * 4 : J.p.z + c * h[1] + s * h[0]; if (e) { tx += Math.sin(U.uT.value * .9 + a.k * 2) * 2.5; tz += Math.cos(U.uT.value * .8 + a.k) * 2.5; }
    const dx = tx - a.p.x, dz = tz - a.p.z, d = Math.hypot(dx, dz), dj = Math.hypot(a.p.x - J.p.x, a.p.z - J.p.z); if (dj > 32 && !cae) { if (suelo(J.p.x, J.p.z) > 3.4) juntaAliado(a); continue; }
    const vm = d > .7 ? Math.min(10, 3 + d * 1.1) : 0; a.v = mez(a.v, vm, 1 - Math.exp(-dt * 8)); if (d > .05) { const nx = a.p.x + dx / d * Math.min(d, a.v * dt), nz = a.p.z + dz / d * Math.min(d, a.v * dt); if (suelo(nx, nz) > 3.3) { a.p.x = nx; a.p.z = nz; } }
    for (const c of COL) if (a.p.y < c.y1 - .4 && a.p.y + 1.5 > c.y0) { const x = a.p.x - c.x, z = a.p.z - c.z, q = Math.hypot(x, z), r = c.r + .4; if (q < r && q > .01) { a.p.x = c.x + x / q * r - z / q * .06; a.p.z = c.z + z / q * r + x / q * .06; } } if (dj < 1.1 && dj > .01) { a.p.x += (a.p.x - J.p.x) / dj * dt * 4; a.p.z += (a.p.z - J.p.z) / dj * dt * 4; }
    /* Fuera de la línea de tiro del jugador */
    { const ax = a.p.x - cam.position.x, az = a.p.z - cam.position.z, al = ax * s + az * c, la = ax * c - az * s; if (al > -1 && al < 16 && Math.abs(la) < 1.9) { const q = (la < 0 ? -1 : 1) * dt * 7; a.p.x += c * q; a.p.z -= s * q; } }
    if (cae) { a.p.y = Math.max(g, a.p.y - (a.p.y - g > 13 ? 15 : 5) * dt); } else a.p.y = suelo(a.p.x, a.p.z); a.R.par.visible = cae && a.p.y - g < 14;
    const mira = e ? Math.atan2(e.p.x - a.p.x, e.p.z - a.p.z) : a.v > 1 ? Math.atan2(dx, dz) : a.dir, q = mira - a.dir; a.dir += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 9); let pi = 0;
    if (e) { const o = tm2.copy(a.p).setY(a.p.y + 1.25).clone(), v = e.p.clone().setY(e.p.y + (e.tipo === 'tijera' ? .8 : 0)).sub(o); pi = Math.atan2(v.y, Math.hypot(v.x, v.z)); if (a.t < 0 && !cae) { a.t = azar(.7, 1.5); a.R.ret = 1; v.normalize(); o.addScaledVector(v, .9); v.x += azar(-.05, .05); v.z += azar(-.05, .05); proyectil(a.R.f.d.t === 'aguja' ? 'aguja' : a.R.f.d.t === 'botones' ? 'botones' : 'alfileres', o, v.multiplyScalar(62), { dano: 9, aliado: true, radio: .3, vida: .8 }); if (dj < 18 && Math.random() < .5) SON.f('lejos'); } }
    a.R.G.position.copy(a.p); a.R.G.rotation.y = a.dir; a.R.G.visible = a.p.distanceTo(tmp.copy(cam.position).setY(cam.position.y - 1.2)) > 2.6; animarSoldado(a.R, dt, { v: a.v, aire: cae, pitch: pi });
  }
}

/* ---------- Zonas y oleadas ---------- */
let fogT = 3;
function oleada(o, n) { for (let i = 0; i < n && o.quedan > 0; i++) { o.quedan--; const a = azar(2 * PI); let x, z, k = 0; do { const q = a + k * .5, r = 13 + azar(6); x = o.x + Math.cos(q) * r; z = o.z + Math.sin(q) * r; } while ((suelo(x, z) < 3.6 || pendiente(x, z) > .9 || Math.hypot(x - J.p.x, z - J.p.z) < 11) && ++k < 14); if (k >= 14) { x = o.x + 3; z = o.z + 3; } const u = o.quedan, ka = u % 5 === 3 && u > 0, t = !ka && u % 4 === 2 ? 'tijera' : 'polilla', e = enemigo(t, x, z, u === 0 ? { hp: 190, gr: 1.65, color: 0x4a2030 } : ka ? { kami: 1, hp: 26, color: 0xb03020 } : { color: u % 2 ? 0x6a5570 : 0x7c6a68 }); e.est = 'persigue'; e.zona = 1; PART.echar(e.p, 14, 0x3a2020, { f: 4, vida: .5 }); } }
function pasoZonas(dt) {
  const t = U.uT.value; ZONAS.forEach((o, i) => {
    const ac = i === Q.zona, mia = i < Q.zona; o.luz.visible = ac; o.luz.material.uniforms.p.value = o.pr; o.band.material.color.setHex(mia ? 0xd8a040 : 0x7a0c16); o.band.position.y = mez(o.band.position.y, mia ? 6 : ac ? 6 - 4 * Math.abs(o.pr - .5) * -1 - 2 : 6, .05); const p = o.band.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const x = o.base[k * 3]; p.setZ(k, Math.sin(x * 2.6 - t * 5) * .16 * x); } p.needsUpdate = true; o.band.geometry.computeVertexNormals();
    if (!ac) return; const d = Math.hypot(J.p.x - o.x, J.p.z - o.z), vivos = EN.filter(e => e.zona && e.hp > 0).length; if (o.quedan === undefined) o.quedan = o.total; if (d < 30 && vivos < 3 && o.quedan > 0) oleada(o, 4);
    const rival = EN.some(e => e.hp > 0 && Math.hypot(e.p.x - o.x, e.p.z - o.z) < 9), vel = dt / (rival ? 45 : 18); o.rival = rival; const dentro = d < 8 && Math.abs(J.p.y - o.y) < 4 && !J.muerto; o.dentro = dentro; if (dentro) { o.pr = Math.min(1, o.pr + vel); if (Math.floor(o.pr * 12) > Math.floor((o.pr - vel) * 12)) SON.f('ui'); }
    if (o.pr >= 1) { Q.zona++; SON.f('oro'); aviso(`¡${o.n} es nuestro!`); lento(.7, .3); PART.echar(tmp.set(o.x, o.y + 5, o.z), 90, [0xffbe3d, 0xfff3dc, 0xd6353f, 0x35c2b4], { f: 10, t: 1.7, vida: 1.8 }); radio('General Dedal:', o.voz); const c = new V3(o.x + 1.5, o.y + 1.5, o.z + 1.5); botin('escudo', c); botin('tela', c); botin('arma', c, { a: nuevaArma(Math.floor(azar(5)), Math.min(3, i + 1)) }); if (Q.zona === 3) { Q.puerta = 1; } guardar(); }
  });
  /* Frente lejano */
  if ((fogT -= dt) < 0 && !Q.fin) { fogT = azar(1.6, 4); const a = azar(2 * PI), r = azar(38, 60), p = new V3(J.p.x + Math.cos(a) * r, J.p.y + azar(9, 20), J.p.z + Math.sin(a) * r), c = [[0xffb52e, 0xff6a20], [0xff3a10, 0xffa040]][Math.random() < .5 ? 1 : 0]; PART.echar(p, 34, c, { f: 10, t: 3, vida: 1.5, brillo: 2.2, g: 3 }); SON.f('trueno'); }
}
function limpiaGuerra() { for (const b of BOT) escena.remove(b.g); BOT.length = 0; for (const w of MUROS) w.t = 0; pasoMuros(0); ZONAS.forEach((o, i) => { o.pr = i < Q.zona ? 1 : 0; o.quedan = undefined; }); COFRES.forEach(c => c.ab = 0); colaR.length = 0; radT = 0; }
/* Menos capas de pelo cuando el personaje está lejos */
const RAICES = new Map(); function detalle(G, d) { let l = RAICES.get(G); if (!l) { l = []; G.traverse(m => { if (m.userData.u) l.push(m); }); RAICES.set(G, l); } const f = (d < 7 ? 1 : d < 15 ? .5 : .28) * (basico ? .3 : calidad ? 1 : .5); for (const m of l) { const c = m.userData.lod(f); if (m.isInstancedMesh) m.count = c; } }

/* Arranque: aquí ya están cargados todos los archivos. */
ponCalidad(calidad); poblar(); irMenu();
/* Los shaders se compilan con la pantalla de carga puesta, para que la GPU no se cuelgue en el primer cuadro. */
(async () => {
  if (!window.__manual) { $('cTxt').textContent = 'Preparando los gráficos…'; paso(.016); ren.setRenderTarget(comp.renderTarget1); const c = ren.compileAsync(escena, cam).catch(e => avisoGL(e.message)); ren.setRenderTarget(null); await Promise.race([c, new Promise(k => setTimeout(k, 25000))]); }
  ver('carga', false); LISTO = true; requestAnimationFrame(cuadro);
})();
