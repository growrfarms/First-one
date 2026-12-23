'use strict';
/* Compañía Hilacha, enemigos y vecinos. Todos miran hacia +z. */
const elip = (x, y, z, d = 28) => { const g = new THREE.SphereGeometry(1, d, Math.round(d * .7)); g.scale(x, y, z); g.computeVertexNormals(); return g; };
const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
const mate = (c, r = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const PEL = (p, geo, x, y, z, o) => { const m = peludo(geo, o); m.position.set(x, y, z); p.add(m); return m; };

function arma(tipo) {
  if (tipo === 'sierra') return crearSierra();
  const S = monta('a_' + tipo), g = new THREE.Group(), D = S.M.dat; g.add(S.G); for (const n in S.ms) { const m = S.ms[n]; m.material.envMapIntensity = 1.6; }
  if (tipo === 'pompon') PEL(g, new THREE.IcosahedronGeometry(.15, 5), 0, .06, .78, { color: 0xf0407e, largo: .075, dens: 40, capas: 14 });
  Object.assign(g.userData, { boca: D.boca, atras: D.atras, delante: D.delante }); return g;
}

/* ---------- Fichas ---------- */
const TROPA = [
  { id: 'facundo', nombre: 'Sargento Facundo', animal: 'Llama', lema: 'Veinte años matando y todavía me deben el uniforme.', arma: 'Fusil de alfileres', hab: 'Globo de lana', habTxt: 'Se infla, sube y flota.', vel: 8.2, salto: 10.6, vida: 5, d: { t: 'alfileres', cad: .105, dano: 9, vel: 75, cargador: 32, disp: .018, rec: 1.2, radio: .25 }, enfr: 8, tono: 150, barras: [3, 3, 4, 3], tela: [0x5a6535, 0x3a4526, 0x8a8450, 0x2b3020] },
  { id: 'brigida', nombre: 'Cabo Brígida', animal: 'Jabalí', lema: 'No tomo prisioneros. Ocupan espacio.', arma: 'Escopeta de botones', hab: 'Embestida', habTxt: 'Carga y arrolla lo que haya delante.', vel: 7.6, salto: 10, vida: 6, d: { t: 'botones', cad: .75, dano: 11, vel: 58, cargador: 6, disp: .085, n: 8, rec: 1.5, radio: .3, vida: .38 }, enfr: 5, tono: 105, barras: [2, 5, 5, 2], tela: [0xb08a55, 0x7a5a34, 0xd8bd88, 0x5b4630] },
  { id: 'renata', nombre: 'Soldado Renata', animal: 'Rana', lema: 'Si salpica, está bien hecho.', arma: 'Bazuca de pompones', hab: 'Salto bomba', habTxt: 'Salto enorme con impacto al caer. Tiene doble salto.', vel: 8.6, salto: 11.2, vida: 4, d: { t: 'pompon', cad: .95, dano: 48, vel: 34, cargador: 4, disp: .008, rec: 1.7, radio: .35, expl: 4.2, grav: 3 }, enfr: 7, tono: 235, barras: [4, 2, 5, 3], tela: [0x3d6b8c, 0x27465f, 0x7fa9bf, 0x1c2f42] },
  { id: 'zarza', nombre: 'Teniente Zarza', animal: 'Zorra', lema: 'Si me viste, ya tienes un agujero.', arma: 'Aguja de precisión', hab: 'Camuflaje', habTxt: 'Invisible y con doble daño por unos segundos.', vel: 9.4, salto: 10.8, vida: 4, d: { t: 'aguja', cad: .8, dano: 62, vel: 150, cargador: 5, disp: .001, rec: 1.5, radio: .28, zoom: 1 }, enfr: 11, tono: 205, barras: [5, 2, 4, 5], tela: [0x4d3d5e, 0x2f2540, 0x7c6b8f, 0x211a2e] },
  { id: 'armando', nombre: 'Capitán Armando', animal: 'Armadillo', lema: 'Mi plan: que se acaben ellos primero.', arma: 'Lanzaovillos', hab: 'Modo bola', habTxt: 'Rueda blindado a toda velocidad.', vel: 7.2, salto: 9.8, vida: 7, d: { t: 'ovillo', cad: .5, dano: 30, vel: 27, cargador: 6, disp: .02, rec: 1.8, radio: .3, expl: 3.2, grav: 16 }, enfr: 8, tono: 88, barras: [1, 5, 4, 3], tela: [0x4b5a5c, 0x2e3a3c, 0x7d8d8c, 0x23292b] }
];

/* ---------- Polillas ---------- */
const TEX_ALA = lienzo(512, 512, (g, w) => {
  g.clearRect(0, 0, w, w); g.scale(2, 2); g.beginPath(); g.moveTo(4, 150); g.bezierCurveTo(40, 10, 190, -10, 250, 40); g.bezierCurveTo(262, 110, 220, 150, 196, 158); g.bezierCurveTo(240, 190, 190, 262, 130, 246); g.bezierCurveTo(70, 238, 20, 200, 4, 150); g.clip();
  const r = g.createRadialGradient(10, 150, 10, 30, 140, 250); for (const [p, c] of [[0, '#7a4a78'], [.3, '#c08fa8'], [.55, '#f2cfae'], [.74, '#f8e6c2'], [.84, '#c26a86'], [1, '#6a2f62']]) r.addColorStop(p, c); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { const x = rnd() * 256, y = rnd() * 256, a = Math.atan2(y - 150, x - 4); g.strokeStyle = rnd() > .5 ? 'rgba(255,240,215,.14)' : 'rgba(80,25,70,.13)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
  g.strokeStyle = 'rgba(110,45,90,.4)'; for (let i = 0; i < 9; i++) { g.lineWidth = 2.6; g.beginPath(); g.moveTo(4, 150); g.quadraticCurveTo(120, 150 + (i - 4) * 14, 256, i * 34 - 10); g.stroke(); }
  for (const [x, y, q] of [[172, 74, 31], [140, 198, 23]]) for (const [k, c] of [[1, '#4a1c4e'], [.82, '#ffb43a'], [.6, '#e0467a'], [.42, '#2c1238']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, q * k, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(163, 65, 5, 0, 7); g.arc(133, 191, 4, 0, 7); g.fill();
});
TEX_ALA.wrapS = TEX_ALA.wrapT = THREE.ClampToEdgeWrapping;
const MAT_ALA = tejido(new THREE.MeshStandardMaterial({ map: TEX_ALA, alphaTest: .5, side: THREE.DoubleSide, roughness: .85, emissive: 0xffffff, emissiveMap: TEX_ALA, emissiveIntensity: .1 }), 'fieltro', 2.4, 1);
const GEO_ALA = (() => { const g = new THREE.PlaneGeometry(1.15, 1.15, 10, 10); g.translate(.56, 0, 0); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .1 * Math.sin(x * 2.6) - .07 * x * x + .035 * Math.sin(z * 9) * x); } g.computeVertexNormals(); return g; })();
function crearPolilla(o = {}) {
  const S = monta(o.corona ? 'baronesa' : o.id || 'polilla', { capas: o.capas || 14, esfera: new THREE.Sphere(new V3(), 1.2), pelo: { dens: 48, cae: .3 } }), { G, H, pos, M } = S, q = H.q, E = { G, q, H, ms: S.ms, alas: [] };
  if (o.color && !o.corona) { const c = new THREE.Color(o.color), l = Math.max(c.r, c.g, c.b); S.ms.pelo.material.color.setRGB(mez(1, c.r / l, .75), mez(1, c.g / l, .75), mez(1, c.b / l, .75)); }
  E.ojos = E.lid = ponOjos(H.cab, pos.cab, M.ojos, M.dat.ojo); E.furia = o.id ? .1 : -.95; if (!o.id) { colmillos(H.cab); for (const e of E.ojos) { const m = e.b.children[0].material; m.emissive.setHex(0xff1a04); m.emissiveIntensity = o.corona ? 1.1 : .75; } }
  for (const s of [-1, 1]) { const a = grupo(q, s * .14, .14, .02), m = malla(GEO_ALA, MAT_ALA, 0, 0, .1, a); m.scale.x = s; E.alas.push(a); }
  return E;
}
function animarBicho(E, dt, t) { animarOjos(E.ojos, dt, E.furia); if (!E.H.pata0) return; E.H.abd.rotation.x = .12 + Math.sin(t * 5) * .09; for (const i of [0, 1]) { E.H['pata' + i].rotation.x = .25 + Math.sin(t * 7 + i * 2) * .22; E.H['ant' + i].rotation.x = Math.sin(t * 9 + i) * .13; E.H['ant' + i].rotation.z = Math.sin(t * 6 + i * 3) * .06; } }
function crearTijera() {
  const S = monta('tijera', { esfera: new THREE.Sphere(new V3(0, .9, 0), 1.6) }), { G, H, pos, M } = S, E = { G, q: H.q, H, hojas: [H.hoja0, H.hoja1], furia: -.95 }; E.ojos = E.lid = ponOjos(H.cab, pos.cab, M.ojos, M.dat.ojo); for (const e of E.ojos) { const m = e.b.children[0].material; m.emissive.setHex(0xff1a04); m.emissiveIntensity = .7; } E.ms = S.ms; return E;
}

/* ---------- Vecinos ---------- */
const vecino = (id, k, o) => { const S = monta(id, Object.assign({ capas: 26 }, o)); const c = S.H[S.H.cab ? 'cab' : 'raiz']; return Object.assign(S, { k: k ? S.H[k] : c, l: ponOjos(c, S.pos.cab, S.M.ojos, S.M.dat.ojo) }); };
const VECINOS = {
  metro() { const S = vecino('metro'), G = S.G; const tx = lienzo(1024, 64, (g, w, h) => { g.fillStyle = '#e8b62c'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 30px sans-serif'; for (let i = 0; i < 64; i++) { g.fillRect(i * 16, 0, 2, i % 4 ? 14 : 26); if (i % 4 === 0) g.fillText(i / 4 + 1, i * 16 + 6, 54); } }); const ca = malla(new THREE.CylinderGeometry(.72, .72, .5, 48), [new THREE.MeshStandardMaterial({ map: tx, roughness: .5 }), plast(0xd8483f), plast(0xd8483f)], 0, .98, -.25, G); ca.rotation.z = PI / 2; for (const x of [-.27, .27]) { const t = malla(new THREE.TorusGeometry(.4, .05, 8, 32), MAT.acero, x, .98, -.25, G); t.rotation.y = PI / 2; } return S; },
  porfirio() { return vecino('porfirio'); },
  abuela() { return vecino('abuela', 0, { pelo: { dens: 30, cae: .25 } }); },
  cajero() { const G = new THREE.Group(), e = crearPolilla({ id: 'cajero', capas: 18 }); e.furia = .1; e.G.position.y = 1.5; G.add(e.G); malla(new THREE.RoundedBoxGeometry(1.9, 1, .8, 4, .06), MAT.madera, 0, .5, .75, G); malla(new THREE.RoundedBoxGeometry(2.1, .1, 1, 3, .04), MAT.oro, 0, 1.05, .75, G); for (let i = 0; i < 5; i++) malla(new THREE.RoundedBoxGeometry(.4, .05, .3, 2, .015), MAT.crema, -.6 + (i % 2) * .04, 1.13 + i * .055, .75, G).rotation.y = i * .2; malla(elip(.1, .09, .1, 16), MAT.oro, .6, 1.13, .85, G); return { G, k: e.G, l: e.ojos, alas: e.alas, e }; }
};
function crearOvilloOro() {
  const G = new THREE.Group(), m = MAT.oro; malla(new THREE.SphereGeometry(.5, 26, 18), m, 0, 0, 0, G);
  for (let i = 0; i < 22; i++) { const t = malla(new THREE.TorusGeometry(.5, .035, 6, 40), m, 0, 0, 0, G); t.rotation.set(i * 1.3, i * 2.1, i * .7); t.castShadow = false; } return G;
}
