'use strict';
/* Compañía Hilacha, enemigos y vecinos. Todos miran hacia +z. */
const elip = (x, y, z, d = 28) => { const g = new THREE.SphereGeometry(1, d, Math.round(d * .7)); g.scale(x, y, z); g.computeVertexNormals(); return g; };
const grupo = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (p) p.add(g); return g; };
const mate = (c, r = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const PEL = (p, geo, x, y, z, o) => { const m = peludo(geo, o); m.position.set(x, y, z); p.add(m); return m; };

function ojos(p, x, y, z, r, iris, o = {}) {
  const l = [];
  for (const s of [-1, 1]) {
    const g = grupo(p, s * x, y, z); g.rotation.y = s * (o.ab ?? .3);
    malla(elip(r, r * 1.1, r * .8), new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: .12, clearcoat: 1 }), 0, 0, 0, g).castShadow = false;
    const i = malla(elip(r * .55, r * .6, r * .2, 18), mate(iris, .2), -s * r * .18, 0, r * .68, g), k = malla(elip(r * .3, r * .36, r * .12, 14), MAT.negro, -s * r * .18, 0, r * .83, g); i.castShadow = k.castShadow = false;
    malla(new THREE.SphereGeometry(r * .1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), -s * r * .05, r * .22, r * .93, g).castShadow = false;
    const pg = new THREE.SphereGeometry(r * 1.13, 22, 12, 0, 2 * PI, 0, PI * .5), t = malla(pg, mate(o.parp ?? 0x6b4a35), 0, 0, 0, g); t.scale.z = .84; t.rotation.x = o.lid ?? -.25; t.rotation.z = -s * (o.ceja ?? .22); t.userData.b = t.rotation.x; l.push(t);
  }
  return l;
}

/* ---------- Armas ---------- */
function arma(tipo) {
  const g = new THREE.Group(), H = (r, l, m, z, y = 0) => { const c = malla(new THREE.CylinderGeometry(r, r, l, 20), m, 0, y, z, g); c.rotation.x = PI / 2; return c; };
  const verde = mate(0x3e4a2c, .5); let boca = .8;
  if (tipo === 'alfileres') { malla(new THREE.RoundedBoxGeometry(.13, .19, .52, 3, .03), verde, 0, 0, 0, g); H(.035, .5, MAT.acero, .45, .03); H(.055, .12, MAT.negro, .68, .03); const t = malla(new THREE.CylinderGeometry(.13, .13, .16, 24), MAT.rojo, 0, -.13, .08, g); t.rotation.z = PI / 2; malla(new THREE.RoundedBoxGeometry(.07, .16, .28, 2, .02), MAT.madera, 0, -.03, -.36, g); for (let i = 0; i < 5; i++) malla(new THREE.SphereGeometry(.03, 8, 6), plast(COLBOT[i]), .08, .02, -.16 + i * .08, g); boca = .76; }
  if (tipo === 'botones') { for (const x of [-.06, .06]) { const c = H(.06, .72, MAT.acero, .32, .03); c.position.x = x; } malla(new THREE.RoundedBoxGeometry(.24, .18, .3, 3, .04), MAT.oro, 0, 0, -.08, g); malla(new THREE.RoundedBoxGeometry(.12, .2, .4, 3, .05), MAT.madera, 0, -.06, -.38, g); malla(new THREE.RoundedBoxGeometry(.2, .1, .26, 3, .04), MAT.madera, 0, -.06, .3, g); boca = .72; }
  if (tipo === 'pompon') { H(.15, 1.15, verde, .1, .06); const a = malla(new THREE.CylinderGeometry(.24, .15, .2, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8b13a, side: THREE.DoubleSide, roughness: .4 }), 0, .06, .74, g); a.rotation.x = PI / 2; PEL(g, new THREE.IcosahedronGeometry(.13, 3), 0, .06, .74, { color: 0xf0508a, largo: .07, dens: 45, capas: 10 }); malla(new THREE.BoxGeometry(.06, .2, .08), MAT.negro, 0, -.14, .05, g); boca = .9; }
  if (tipo === 'aguja') { H(.022, 1.25, MAT.acero, .55, .03); malla(new THREE.ConeGeometry(.022, .16, 12), MAT.acero, 0, .03, 1.25, g).rotation.x = PI / 2; malla(new THREE.RoundedBoxGeometry(.09, .13, .62, 3, .03), MAT.madera, 0, -.02, -.12, g); H(.05, .36, MAT.negro, 0, .15); H(.058, .03, new THREE.MeshStandardMaterial({ color: 0xff5030, emissive: 0xff3010, emissiveIntensity: 2 }), .19, .15); const c = malla(new THREE.CylinderGeometry(.075, .075, .13, 20), mate(0x4a2b7a), 0, -.1, .16, g); c.rotation.z = PI / 2; boca = 1.32; }
  if (tipo === 'ovillo') { H(.13, .42, verde, .36, .02); H(.17, .22, MAT.oro, .02, .02); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; malla(new THREE.SphereGeometry(.055, 12, 8), mate(COLBOT[i]), Math.cos(a) * .12, .02 + Math.sin(a) * .12, .14, g); } H(.155, .05, MAT.negro, .57, .02); malla(new THREE.RoundedBoxGeometry(.09, .16, .34, 3, .04), MAT.madera, 0, -.04, -.26, g); boca = .62; }
  g.userData.boca = boca; return g;
}

/* ---------- Fichas ---------- */
const TROPA = [
  { id: 'facundo', nombre: 'Sargento Facundo', animal: 'Llama', lema: 'Veinte años de servicio y me pagan en hilo.', arma: 'Fusil de alfileres', hab: 'Globo de lana', habTxt: 'Se infla, sube y flota.', vel: 8.2, salto: 10.6, vida: 5, d: { t: 'alfileres', cad: .105, dano: 9, vel: 75, cargador: 32, disp: .018, rec: 1.2, radio: .25 }, enfr: 8, tono: 150, barras: [3, 3, 4, 3], tela: [0x5a6535, 0x3a4526, 0x8a8450, 0x2b3020] },
  { id: 'brigida', nombre: 'Cabo Brígida', animal: 'Jabalí', lema: 'Yo no toco la puerta. La puerta me toca a mí.', arma: 'Escopeta de botones', hab: 'Embestida', habTxt: 'Carga y arrolla lo que haya delante.', vel: 7.6, salto: 10, vida: 6, d: { t: 'botones', cad: .75, dano: 11, vel: 58, cargador: 6, disp: .085, n: 8, rec: 1.5, radio: .3, vida: .38 }, enfr: 5, tono: 105, barras: [2, 5, 5, 2], tela: [0xb08a55, 0x7a5a34, 0xd8bd88, 0x5b4630] },
  { id: 'renata', nombre: 'Soldado Renata', animal: 'Rana', lema: 'Salto primero y pregunto en el aire.', arma: 'Bazuca de pompones', hab: 'Salto bomba', habTxt: 'Salto enorme con impacto al caer. Tiene doble salto.', vel: 8.6, salto: 11.2, vida: 4, d: { t: 'pompon', cad: .95, dano: 48, vel: 34, cargador: 4, disp: .008, rec: 1.7, radio: .35, expl: 4.2, grav: 3 }, enfr: 7, tono: 235, barras: [4, 2, 5, 3], tela: [0x3d6b8c, 0x27465f, 0x7fa9bf, 0x1c2f42] },
  { id: 'zarza', nombre: 'Teniente Zarza', animal: 'Zorra', lema: 'Si me viste, es que ya terminé.', arma: 'Aguja de precisión', hab: 'Camuflaje', habTxt: 'Invisible y con doble daño por unos segundos.', vel: 9.4, salto: 10.8, vida: 4, d: { t: 'aguja', cad: .8, dano: 62, vel: 150, cargador: 5, disp: .001, rec: 1.5, radio: .28, zoom: 1 }, enfr: 11, tono: 205, barras: [5, 2, 4, 5], tela: [0x4d3d5e, 0x2f2540, 0x7c6b8f, 0x211a2e] },
  { id: 'armando', nombre: 'Capitán Armando', animal: 'Armadillo', lema: 'Mi plan es simple: que se cansen ellos.', arma: 'Lanzaovillos', hab: 'Modo bola', habTxt: 'Rueda blindado a toda velocidad.', vel: 7.2, salto: 9.8, vida: 7, d: { t: 'ovillo', cad: .5, dano: 30, vel: 27, cargador: 6, disp: .02, rec: 1.8, radio: .3, expl: 3.2, grav: 16 }, enfr: 8, tono: 88, barras: [1, 5, 4, 3], tela: [0x4b5a5c, 0x2e3a3c, 0x7d8d8c, 0x23292b] }
];

function crearSoldado(f, capas = 18) {
  const G = new THREE.Group(), R = { G, f }, tx = camuflaje(f.tela.map(c => '#' + new THREE.Color(c).getHexString())), tela = new THREE.MeshStandardMaterial({ map: tx, roughness: .92, bumpMap: tx, bumpScale: .5 }), cuero = mate(0x3a2618, .55), id = f.id;
  const an = { facundo: 1, brigida: 1.25, renata: 1, zarza: .86, armando: 1.12 }[id], piel = { facundo: 0xf0dcc0, brigida: 0x6a4630, renata: 0x55b53c, zarza: 0xe8702a, armando: 0xc99a78 }[id];
  const pelo = (p, g, x, y, z, o = {}) => id === 'renata' || id === 'armando' ? malla(g, id === 'renata' ? plast(o.color ?? piel, .32) : mate(o.color ?? piel, .6), x, y, z, p) : PEL(p, g, x, y, z, Object.assign({ color: g.attributes.color ? 0xffffff : piel, largo: .06, dens: 48, capas }, o));
  R.cad = grupo(G, 0, .78, 0); R.tor = grupo(R.cad, 0, .02, 0); R.piernas = []; R.brazos = [];
  for (const s of [-1, 1]) {
    const l = grupo(R.cad, s * .2 * an, 0, 0), ro = grupo(l, 0, -.36, 0); malla(new THREE.CapsuleGeometry(.155 * an, .24, 6, 18), tela, 0, -.16, 0, l); malla(new THREE.CapsuleGeometry(.125 * an, .18, 6, 16), tela, 0, -.08, 0, ro);
    malla(new THREE.CylinderGeometry(.135, .14, .2, 18), cuero, 0, -.27, 0, ro); malla(new THREE.RoundedBoxGeometry(.25, .17, .42, 4, .07), cuero, 0, -.34, .07, ro); malla(new THREE.RoundedBoxGeometry(.27, .06, .45, 2, .02), MAT.negro, 0, -.42, .07, ro); l.userData.ro = ro; R.piernas.push(l);
  }
  /* Torso y equipo */
  malla(elip(.4 * an, .5, .34 * an, 32), tela, 0, .3, 0, R.tor);
  const ch = malla(new THREE.CylinderGeometry(.385 * an, .435 * an, .44, 32, 1, true), new THREE.MeshStandardMaterial({ color: f.tela[1], roughness: .85, side: THREE.DoubleSide }), 0, .36, 0, R.tor); ch.scale.z = .87;
  const ci = malla(new THREE.CylinderGeometry(.42 * an, .42 * an, .09, 32), cuero, 0, .06, 0, R.tor); ci.scale.z = .88; malla(new THREE.RoundedBoxGeometry(.13, .1, .05, 2, .015), MAT.oro, 0, .06, .375 * an, R.tor);
  for (const x of [-.2, 0, .2]) { const b = malla(new THREE.RoundedBoxGeometry(.15, .17, .1, 3, .03), mate(f.tela[2], .9), x * an, .24, .355 * an - Math.abs(x) * .16, R.tor); b.rotation.y = x * 1.1; }
  for (const x of [-.18, .18]) { const c = malla(new THREE.CapsuleGeometry(.035, .42, 4, 8), cuero, x * an, .52, .27 * an, R.tor); c.rotation.x = -.42; }
  const mo = malla(new THREE.RoundedBoxGeometry(.46 * an, .5, .24, 4, .07), tela, 0, .38, -.42 * an, R.tor); const ro = malla(new THREE.CylinderGeometry(.1, .1, .52 * an, 18), mate(f.tela[2]), 0, .7, -.42 * an, R.tor); ro.rotation.z = PI / 2; mo.visible = ro.visible = id !== 'armando';
  const me = grupo(R.tor, .15 * an, .49, .345 * an); malla(new THREE.CylinderGeometry(.035, .035, .015, 16), MAT.oro, 0, 0, 0, me).rotation.x = PI / 2; malla(new THREE.BoxGeometry(.04, .06, .012), MAT.rojo, 0, .055, 0, me);
  for (const s of [-1, 1]) {
    const b = grupo(R.tor, s * .43 * an, .56, .02), an2 = grupo(b, 0, -.27, 0); malla(new THREE.SphereGeometry(.15, 18, 14), tela, 0, 0, 0, b); malla(new THREE.CapsuleGeometry(.105, .2, 6, 16), tela, 0, -.13, 0, b); malla(new THREE.CapsuleGeometry(.09, .14, 6, 14), tela, 0, -.08, 0, an2); pelo(an2, elip(.1, .11, .1, 18), 0, -.24, 0, { largo: .035, capas: 10 }); malla(new THREE.CylinderGeometry(.105, .105, .06, 16), cuero, 0, -.15, 0, an2); b.userData.an = an2; R.brazos.push(b);
  }
  R.arma = arma(f.d.t); R.pa = grupo(R.tor, -.2, .34, .42); R.pa.add(R.arma);
  R.cab = grupo(R.tor, 0, .78, 0); const C = R.cab;
  const orejas = R.orejas = [];
  if (id === 'facundo') {
    pelo(R.tor, elip(.24, .34, .22), 0, .86, 0, { largo: .12, dens: 24 }); C.position.y = 1.2; const hd = grupo(C, 0, .06, .05);
    pelo(hd, elip(.23, .25, .27), 0, 0, 0, { largo: .07 }); pelo(hd, elip(.135, .115, .2), 0, -.07, .28, { color: 0xfff0dc, largo: .025, capas: 10 });
    malla(elip(.055, .03, .03, 14), MAT.negro, 0, -.01, .47, hd); const bo = malla(new THREE.TorusGeometry(.07, .012, 6, 20, PI), MAT.negro, 0, -.1, .455, hd); bo.rotation.set(.3, 0, PI); for (const x of [-.028, .028]) malla(new THREE.RoundedBoxGeometry(.05, .07, .025, 2, .008), MAT.blanco, x, -.17, .44, hd);
    R.lid = ojos(hd, .125, .07, .2, .085, 0x7a4a1e, { parp: 0xc9a680, lid: .25 });
    for (const s of [-1, 1]) { const o = grupo(hd, s * .15, .2, -.03); o.rotation.z = -s * .28; pelo(o, elip(.055, .2, .04, 16), 0, .17, 0, { largo: .03, capas: 10 }); malla(elip(.03, .14, .02, 12), mate(0xe59a8c), 0, .17, .045, o); orejas.push(o); }
    const cs = malla(new THREE.SphereGeometry(.29, 28, 14, 0, 2 * PI, 0, PI * .48), tela, 0, .06, -.03, hd); cs.rotation.x = -.12; malla(new THREE.TorusGeometry(.285, .025, 8, 32), cuero, 0, .07, -.03, hd).rotation.x = PI / 2 - .12;
    pelo(hd, elip(.13, .08, .1, 16), 0, .2, .2, { largo: .13, dens: 26, caida: 1 });
    pelo(R.cad, elip(.12, .13, .13, 16), 0, .1, -.38, { largo: .12, dens: 28 });
  }
  if (id === 'brigida') {
    C.position.y = .92; const g = pintar(elip(.36, .32, .33), (x, y) => y > .16 ? 0x35211a : 0x7a523a); pelo(C, g, 0, .06, .02, { largo: .08, dens: 34, caida: .7 });
    pelo(C, elip(.2, .17, .2), 0, -.03, .32, { color: 0x8a6046, largo: .03, capas: 10 }); const na = malla(new THREE.CylinderGeometry(.13, .15, .1, 26), plast(0xd98a86, .35), 0, -.01, .54, C); na.rotation.x = PI / 2; for (const x of [-.05, .05]) malla(elip(.026, .038, .02, 12), MAT.negro, x, -.01, .595, C);
    for (const s of [-1, 1]) { const q = malla(new THREE.TorusGeometry(.11, .032, 10, 16, 1.7), MAT.blanco, s * .17, -.05, .42, C); q.rotation.set(0, -s * .5, s > 0 ? -.9 : PI - .8); const o = grupo(C, s * .27, .27, -.02); o.rotation.z = -s * .6; pelo(o, elip(.09, .14, .04, 16), 0, .08, 0, { color: 0x4a2e20, largo: .04, capas: 10 }); orejas.push(o); }
    R.lid = ojos(C, .15, .12, .27, .08, 0x3a7a3a, { parp: 0x5a3a28, ceja: .45, lid: .12 });
    pelo(C, elip(.07, .13, .3, 20), 0, .34, -.08, { color: 0x24140e, largo: .22, dens: 24, caida: -.3 });
    const p = malla(new THREE.CylinderGeometry(.352, .372, .1, 36, 1, true), new THREE.MeshStandardMaterial({ color: 0xc8202c, roughness: .8, side: THREE.DoubleSide }), 0, .21, .0, C); p.rotation.x = -.18; p.scale.set(1.04, 1, 1.02); for (const s of [-.6, .6]) { const t = malla(new THREE.BoxGeometry(.09, .32, .02), p.material, s * .12, .1, -.4, C); t.rotation.set(.3, 0, s * .6); }
  }
  if (id === 'renata') {
    C.position.y = .9; pelo(C, elip(.4, .25, .33, 36), 0, .02, .04); malla(elip(.36, .15, .31, 30), plast(0xd9e8a0, .35), 0, -.08, .07, C);
    const bo = malla(new THREE.TorusGeometry(.33, .013, 6, 40, PI * .9), mate(0x1f4a18), 0, .01, .06, C); bo.rotation.set(PI / 2 + .1, 0, PI * .05); 
    for (const s of [-1, 1]) { malla(new THREE.SphereGeometry(.15, 22, 16), plast(piel, .32), s * .2, .22, .08, C); malla(elip(.05, .03, .02, 10), mate(0xf08a90), s * .29, -.0, .27, C); malla(elip(.012, .01, .01, 8), MAT.negro, s * .04, .1, .36, C); }
    R.lid = ojos(C, .2, .24, .13, .125, 0xe0a020, { parp: 0x3f9430, lid: -.45, ab: .15, ceja: .1 });
    for (let i = 0; i < 7; i++) malla(elip(.05 + i % 3 * .015, .012, .05, 12), mate(0x2f7a28, .4), Math.sin(i * 2.4) * .2, .235 - Math.abs(Math.sin(i * 2.4)) * .07, -.1 - i % 3 * .05, C);
    const go = grupo(C, 0, .3, -.1); const b = malla(elip(.24, .07, .22, 28), mate(0x8c1f2c), 0, .05, 0, go); b.rotation.z = .25; malla(new THREE.CylinderGeometry(.18, .18, .05, 28), cuero, 0, 0, 0, go); malla(new THREE.CylinderGeometry(.035, .035, .02, 12), MAT.oro, .08, .03, .17, go).rotation.x = PI / 2;
  }
  if (id === 'zarza') {
    C.position.y = .92; const g = pintar(elip(.3, .27, .28), (x, y, z) => y < -.03 && z > -.08 ? 0xfff2e0 : 0xe8702a); pelo(C, g, 0, .05, 0, { largo: .08, dens: 40 });
    const mz = new THREE.ConeGeometry(.15, .36, 24, 4); mz.rotateX(PI / 2); pelo(C, pintar(mz, (x, y) => y < 0 ? 0xfff2e0 : 0xe8702a), 0, -.02, .35, { largo: .025, capas: 10 }); malla(elip(.045, .035, .035, 14), MAT.negro, 0, -.01, .54, C);
    for (const s of [-1, 1]) { const o = grupo(C, s * .18, .22, -.02); o.rotation.z = -s * .28; const c = new THREE.ConeGeometry(.12, .32, 18, 4); c.scale(1, 1, .5); pelo(o, pintar(c, (x, y) => y > .05 ? 0x24160f : 0xe8702a), 0, .13, 0, { largo: .035, capas: 10 }); const i = malla(new THREE.ConeGeometry(.07, .22, 14), mate(0xffe2cc), 0, .11, .05, o); i.scale.z = .4; orejas.push(o); pelo(C, elip(.08, .1, .08, 14), s * .25, -.07, .04, { color: 0xfff2e0, largo: .1, dens: 32, capas: 12 }); }
    R.lid = ojos(C, .13, .08, .21, .08, 0x2f9e6b, { parp: 0xb04e18, ceja: .4, lid: .15 });
    const b = malla(new THREE.TorusGeometry(.24, .085, 12, 30), mate(0x7a2440, .95), 0, .77, 0, R.tor); b.rotation.x = PI / 2; const pa = malla(new THREE.CylinderGeometry(.09, .09, .02, 22), MAT.negro, -.14, .1, .295, C); pa.rotation.set(PI / 2, 0, .25); const ti = malla(new THREE.TorusGeometry(.295, .012, 6, 40), MAT.negro, 0, .12, 0, C); ti.rotation.set(PI / 2 - .1, .25, 0);
    R.cola = grupo(R.cad, 0, .05, -.3); R.cola.rotation.x = -.7; const co = new THREE.CapsuleGeometry(.14, .5, 8, 20); co.translate(0, -.4, 0); pelo(R.cola, pintar(co, (x, y) => y < -.6 ? 0xfff2e0 : 0xe8702a), 0, 0, 0, { largo: .16, dens: 24 }); R.cola.rotation.x = .9;
  }
  if (id === 'armando') {
    C.position.set(0, .88, .06); pelo(C, elip(.25, .24, .27), 0, .05, 0); const h = new THREE.ConeGeometry(.15, .4, 24); h.rotateX(PI / 2); pelo(C, h, 0, -.02, .34); malla(elip(.05, .04, .04, 14), plast(0x7a4038), 0, -.02, .54, C);
    for (const s of [-1, 1]) { const o = grupo(C, s * .19, .2, -.06); o.rotation.z = -s * .55; malla(elip(.06, .17, .035, 16), mate(0xc28a6c), 0, .15, 0, o); malla(elip(.035, .12, .02, 12), mate(0xe8a898), 0, .15, .025, o); orejas.push(o); }
    R.lid = ojos(C, .13, .08, .2, .078, 0x5a6a8a, { parp: 0x9a6e50, lid: .3, ceja: .3 }); 
    for (const s of [-1, 1]) { const b = malla(new THREE.CapsuleGeometry(.03, .11, 4, 10), mate(0xe8e2d8, .95), s * .075, -.075, .42, C); b.rotation.z = PI / 2 + s * .35; }
    const cs = malla(new THREE.SphereGeometry(.31, 32, 16, 0, 2 * PI, 0, PI * .5), new THREE.MeshStandardMaterial({ color: 0x5d6b52, metalness: .35, roughness: .5 }), 0, .1, -.03, C); malla(new THREE.CylinderGeometry(.31, .35, .035, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x4d5a44, metalness: .35, roughness: .5, side: THREE.DoubleSide }), 0, .1, -.03, C); for (const x of [-.04, .04]) malla(new THREE.BoxGeometry(.025, .1, .02), MAT.oro, x, .24, .24, C).rotation.x = -.5; cs.rotation.x = -.05;
    for (let i = 0; i < 7; i++) { const t = i / 6, k = malla(new THREE.SphereGeometry(.47 - Math.abs(t - .45) * .2, 30, 10, 0, PI, .55, 2.05), new THREE.MeshPhysicalMaterial({ color: i % 2 ? 0x8a6248 : 0xb58562, roughness: .42, clearcoat: .4, side: THREE.DoubleSide }), 0, .02 + t * .66, -.13, R.tor); k.rotation.y = PI; k.scale.set(1.05, .34, .95); }
    R.cola = grupo(R.cad, 0, -.02, -.4); for (let i = 0; i < 6; i++) { const t = malla(new THREE.CylinderGeometry(.075 - i * .011, .085 - i * .011, .12, 16), mate(i % 2 ? 0x8a6248 : 0xb58562), 0, -i * .09, -i * .06, R.cola); t.rotation.x = .55; }
    R.bola = grupo(G, 0, .62, 0); for (let i = 0; i < 9; i++) { const a = (i - 4) / 4.6 * PI / 2; const t = malla(new THREE.TorusGeometry(.56 * Math.cos(a) + .02, .1, 10, 34), new THREE.MeshPhysicalMaterial({ color: i % 2 ? 0x8a6248 : 0xb58562, roughness: .4, clearcoat: .5 }), Math.sin(a) * .56, 0, 0, R.bola); t.rotation.y = PI / 2; } malla(new THREE.SphereGeometry(.52, 24, 18), mate(0x6a4a36), 0, 0, 0, R.bola); R.bola.visible = false;
  }
  /* Paracaídas de pañuelo */
  const pc = R.par = grupo(G, 0, 3.7, 0), pg = new THREE.SphereGeometry(1.5, 32, 10, 0, 2 * PI, 0, 1.15), cols = [0xd8483f, 0xf6ead2]; malla(pintar(pg.toNonIndexed(), (x, y, z) => cols[Math.floor((Math.atan2(z, x) + PI) / (PI / 4) + .001) % 2]), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 }), 0, -.9, 0, pc);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, A = new V3(Math.cos(a) * 1.36, -.29, Math.sin(a) * 1.36), B = new V3(Math.cos(a) * .3, -2.3, Math.sin(a) * .2), c = malla(new THREE.CylinderGeometry(.012, .012, A.distanceTo(B), 4), MAT.crema, 0, 0, 0, pc); c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), A.clone().sub(B).normalize()); }
  pc.visible = false; R.fase = azar(6); R.parp = azar(3); R.golpe = 0; R.ret = 0; return R;
}
/* Animación por estado: v velocidad, aire, apunta, pitch */
function animarSoldado(R, dt, e) {
  const v = Math.min(1.2, e.v / 8); R.fase += dt * (2 + e.v * 1.45); const s = Math.sin(R.fase), c = Math.cos(R.fase), t = U.uT.value, sv = 1 - Math.exp(-dt * 14), h = R.salud || 0;
  R.piernas.forEach((l, i) => { const k = i ? -1 : 1; let a = -s * k * .95 * v, r = Math.max(0, c * k) * 1.3 * v + .05; if (e.aire) { a = i ? -.9 : .35; r = i ? 1.3 : .7; } l.rotation.x = mez(l.rotation.x, a, sv); l.userData.ro.rotation.x = mez(l.userData.ro.rotation.x, r, sv); });
  R.cad.position.y = .78 + Math.abs(c) * .075 * v + Math.sin(t * 2.2 + R.parp) * .012 * (1 - v); R.cad.rotation.z = s * .045 * v; R.tor.rotation.x = mez(R.tor.rotation.x, .16 * v + (e.aire ? .08 : 0), sv); R.tor.rotation.y = s * .07 * v;
  R.golpe = Math.max(0, R.golpe - dt * 3.2); R.ret = Math.max(0, R.ret - dt * 7); const g = Math.sin(R.golpe * PI), p = e.pitch || 0;
  R.pa.rotation.set(-p - R.tor.rotation.x * .8 - R.ret * .1 + g * .5, -g * 1.6, h * .9); R.pa.position.set(-.2 + g * .25, .34 + p * .12, .42 - R.ret * .1 + g * .3);
  const ap = -1.15 - p * .7; R.brazos[0].rotation.set(ap + .35 - g, 0, .12); R.brazos[0].userData.an.rotation.x = -.75; R.brazos[1].rotation.set(ap - .1 - g * .6, 0, -.5); R.brazos[1].userData.an.rotation.x = -.25;
  if (h > 0) { R.brazos[1].rotation.set(-2.5, 0, .5); R.brazos[1].userData.an.rotation.x = -1.3; }
  R.cab.rotation.x = -R.tor.rotation.x * .8 - p * .45 + Math.sin(t * 1.4 + R.parp) * .02; R.cab.rotation.y = Math.sin(t * .6 + R.parp) * .1 * (1 - v);
  R.orejas.forEach((o, i) => { o.rotation.x = -.35 * v + Math.sin(t * 2 + i * 2) * .05 + (e.aire ? -.4 : 0); });
  if (R.cola) R.cola.rotation.z = Math.sin(t * 2.5 + (v ? R.fase : 0)) * .3;
  R.parp -= dt; const ci = R.parp < .12 ? 1.35 : 0; if (R.parp < 0) R.parp = azar(1.5, 4.5); R.lid.forEach(l => l.rotation.x = mez(l.rotation.x, l.userData.b + ci, .6));
}

/* ---------- Polillas ---------- */
const TEX_ALA = lienzo(256, 256, (g, w) => {
  g.clearRect(0, 0, w, w); g.beginPath(); g.moveTo(4, 150); g.bezierCurveTo(40, 10, 190, -10, 250, 40); g.bezierCurveTo(262, 110, 220, 150, 196, 158); g.bezierCurveTo(240, 190, 190, 262, 130, 246); g.bezierCurveTo(70, 238, 20, 200, 4, 150); g.clip();
  const r = g.createRadialGradient(10, 150, 10, 30, 140, 260); r.addColorStop(0, '#5a3f5c'); r.addColorStop(.45, '#b89a86'); r.addColorStop(.75, '#e6cfa6'); r.addColorStop(1, '#6d4560'); g.fillStyle = r; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(60,30,50,.45)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(4, 150); g.lineTo(256, i * 34 - 10); g.stroke(); }
  for (const [x, y, q] of [[170, 74, 30], [138, 200, 21]]) for (const [k, c] of [[1, '#2c1530'], [.74, '#f0a030'], [.5, '#2c1530'], [.2, '#fff']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, q * k, 0, 7); g.fill(); }
});
TEX_ALA.wrapS = TEX_ALA.wrapT = THREE.ClampToEdgeWrapping;
function crearPolilla(o = {}) {
  const G = new THREE.Group(), c = o.color ?? 0xa88f9c, k = o.capas || 12, E = { G }, q = grupo(G);
  PEL(q, pintar(elip(.3, .3, .44, 24), (x, y, z) => z < -.05 && Math.sin(z * 30) > 0 ? 0x4e3650 : c), 0, 0, -.18, { largo: .1, dens: 24, capas: k }); PEL(q, elip(.25, .25, .24, 22), 0, .06, .28, { color: 0xe9d8c4, largo: .1, dens: 28, capas: k });
  const ro = o.furia; E.lid = ojos(q, .13, .12, .45, .12, ro ? 0xff3a20 : 0xb02a50, { parp: 0x4e3650, ceja: .5, lid: .1, ab: .25 }); malla(elip(.05, .03, .04, 10), MAT.negro, 0, -.03, .54, q);
  E.alas = []; const ma = new THREE.MeshStandardMaterial({ map: TEX_ALA, alphaTest: .5, side: THREE.DoubleSide, roughness: .8, emissive: 0xffffff, emissiveMap: TEX_ALA, emissiveIntensity: .12 });
  for (const s of [-1, 1]) { const a = grupo(q, s * .14, .16, 0), g = new THREE.PlaneGeometry(1.15, 1.15, 1, 1); g.translate(.56, 0, 0); g.rotateX(-PI / 2); const m = malla(g, ma, 0, 0, .1, a); m.scale.x = s; E.alas.push(a); const t = malla(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(), new V3(s * .06, .25, .05), new V3(s * .25, .34, .2)), 10, .013, 5), MAT.negro, s * .08, .24, .36, q); for (let i = 0; i < 5; i++) malla(new THREE.BoxGeometry(.09, .008, .008), MAT.negro, s * (.03 + i * .045), .15 + i * .045, .04 + i * .035, t); }
  if (!o.sinSombrero) { const h = grupo(q, 0, .3, .28); h.rotation.x = -.1; malla(new THREE.CylinderGeometry(.25, .25, .025, 24), MAT.negro, 0, 0, 0, h); malla(elip(.16, .16, .16, 20), MAT.negro, 0, .05, 0, h); malla(new THREE.CylinderGeometry(.162, .162, .04, 24), MAT.rojo, 0, .03, 0, h); }
  if (o.corona) { const h = grupo(q, 0, .3, .28); malla(new THREE.CylinderGeometry(.17, .15, .09, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0xffb52e, metalness: 1, roughness: .25, side: THREE.DoubleSide }), 0, .04, 0, h); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; malla(new THREE.ConeGeometry(.04, .13, 8), MAT.oro, Math.cos(a) * .16, .13, Math.sin(a) * .16, h); malla(new THREE.SphereGeometry(.022, 8, 6), plast(0xe02050), Math.cos(a) * .16, .2, Math.sin(a) * .16, h); } PEL(q, new THREE.TorusGeometry(.25, .09, 10, 28), 0, .02, .1, { color: 0xfff4e4, largo: .13, dens: 24, capas: k }); }
  E.q = q; return E;
}
function crearTijera() {
  const G = new THREE.Group(), q = grupo(G, 0, .1, 0), E = { G, q, hojas: [] }, pl = plast(0xe04038, .3);
  for (const s of [-1, 1]) { const h = grupo(q, 0, .95, s * .035), S = new THREE.Shape(); S.moveTo(-.06, 0); S.lineTo(.1 * s + .02, .1); S.lineTo(.02 * s, -.98); S.lineTo(-.05, -.9); S.closePath(); malla(new THREE.ExtrudeGeometry(S, { depth: .035, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }), MAT.acero, 0, 0, 0, h); malla(new THREE.TorusGeometry(.22, .065, 12, 28), pl, s * .2, .42, 0, h); malla(new THREE.CapsuleGeometry(.06, .2, 5, 10), pl, s * .07, .17, 0, h).rotation.z = -s * .4; E.hojas.push(h); }
  malla(new THREE.CylinderGeometry(.075, .075, .16, 18), MAT.oro, 0, .97, 0, q).rotation.x = PI / 2; E.lid = ojos(q, .15, 1.13, .13, .11, 0xd08010, { parp: 0x8c1f1a, ceja: .55, lid: .1, ab: .05 }); return E;
}

/* ---------- Vecinos ---------- */
const VECINOS = {
  metro() { const G = new THREE.Group(), p = plast(0xb7c26a, .35); const c = malla(new THREE.CapsuleGeometry(.3, 1.1, 8, 22), p, 0, .26, .1, G); c.rotation.x = PI / 2; c.scale.set(1.1, 1, .8); const cu = malla(new THREE.CapsuleGeometry(.23, .6, 8, 20), p, 0, .72, .72, G); cu.rotation.x = .15; const k = grupo(G, 0, 1.15, .82); malla(elip(.27, .25, .26), p, 0, 0, 0, k); for (const s of [-1, 1]) malla(new THREE.CylinderGeometry(.035, .05, .3, 10), p, s * .13, .28, .05, k); const l = ojos(k, .13, .46, .08, .12, 0x6a4a1e, { parp: 0x8c9648, lid: .2 }); const bi = malla(new THREE.CapsuleGeometry(.045, .22, 5, 12), MAT.blanco, 0, -.04, .25, k); bi.rotation.z = PI / 2;
    const tx = lienzo(1024, 64, (g, w, h) => { g.fillStyle = '#e8b62c'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 30px sans-serif'; for (let i = 0; i < 64; i++) { g.fillRect(i * 16, 0, 2, i % 4 ? 14 : 26); if (i % 4 === 0) g.fillText(i / 4 + 1, i * 16 + 6, 54); } }); const ca = malla(new THREE.CylinderGeometry(.72, .72, .5, 48), [new THREE.MeshStandardMaterial({ map: tx, roughness: .5 }), plast(0xd8483f), plast(0xd8483f)], 0, .98, -.25, G); ca.rotation.z = PI / 2; for (const x of [-.27, .27]) { const t = malla(new THREE.TorusGeometry(.4, .05, 8, 32), MAT.acero, x, .98, -.25, G); t.rotation.y = PI / 2; } const s = grupo(k, 0, .2, 0); malla(new THREE.CylinderGeometry(.16, .16, .22, 20), MAT.negro, 0, .1, -.04, s); malla(new THREE.CylinderGeometry(.24, .24, .02, 20), MAT.negro, 0, 0, -.04, s); return { G, k, l }; },
  porfirio() { const G = new THREE.Group(), g = elip(.72, .6, .72, 30); malla(g, new THREE.MeshStandardMaterial({ color: 0xc8242f, roughness: .95 }), 0, .62, 0, G); for (let i = 0; i < 8; i++) { const a = i / 8 * PI, t = malla(new THREE.TorusGeometry(.61, .016, 6, 44), MAT.crema, 0, .62, 0, G); t.rotation.y = a; t.scale.set(1.19, 1, 1); } for (let i = 0; i < 26; i++) { const y = 1 - i / 26 * .9, a = i * 2.4, r = Math.sqrt(1 - y * y), d = new V3(Math.cos(a) * r, y, Math.sin(a) * r); if (d.z > .55 && y < .8) continue; const c = malla(new THREE.CylinderGeometry(.013, .013, .45, 6), MAT.acero, d.x * .85, .62 + d.y * .72, d.z * .85, G); c.quaternion.setFromUnitVectors(new V3(0, 1, 0), d); malla(new THREE.SphereGeometry(.06, 12, 8), plast(COLBOT[i % 6]), d.x * 1.07, .62 + d.y * .94, d.z * 1.07, G); } const k = grupo(G, 0, .72, .52); const l = ojos(k, .2, .1, .08, .16, 0x2f6fa0, { parp: 0x8c1a22, lid: .05, ceja: -.25 }); const b = malla(new THREE.TorusGeometry(.12, .025, 8, 20, PI), MAT.negro, 0, -.27, .15, k); for (const s of [-1, 1]) malla(new THREE.RoundedBoxGeometry(.3, .16, .4, 4, .07), MAT.madera, s * .28, .08, .12, G); return { G, k, l, b }; },
  abuela() { const G = new THREE.Group(); PEL(G, elip(.55, .6, .5, 30), 0, .85, 0, { color: 0xfff8ec, largo: .24, dens: 17, capas: 20, caida: .2 }); malla(new THREE.CylinderGeometry(.5, .72, .5, 32), mate(0x4a6a9a), 0, .3, 0, G); const k = grupo(G, 0, 1.55, .12); PEL(k, elip(.24, .27, .25), 0, 0, 0, { color: 0x4a3a34, largo: .02, capas: 8 }); PEL(k, elip(.27, .18, .25), 0, .2, -.08, { color: 0xfff8ec, largo: .17, dens: 20 }); const l = ojos(k, .11, .05, .2, .075, 0x6a8a4a, { parp: 0x3a2c28, lid: .3 }); for (const s of [-1, 1]) { malla(new THREE.TorusGeometry(.1, .014, 8, 24), MAT.oro, s * .115, .04, .28, k); const o = malla(elip(.18, .055, .07, 14), mate(0x4a3a34), s * .33, .06, -.02, k); o.rotation.z = -s * .35; const a = malla(new THREE.CapsuleGeometry(.08, .35, 5, 12), mate(0x4a3a34), s * .42, .85, .42, G); a.rotation.set(1.2, 0, s * .5); const n = malla(new THREE.CylinderGeometry(.018, .018, .8, 8), MAT.acero, s * .14, .95, .72, G); n.rotation.set(.5, 0, s * .7); } PEL(G, new THREE.IcosahedronGeometry(.16, 3), 0, .82, .8, { color: 0xd8483f, largo: .07, dens: 34, capas: 10 }); return { G, k, l }; },
  cajero() { const G = new THREE.Group(), e = crearPolilla({ color: 0x9a94b0, capas: 14 }); e.G.position.y = 1.5; G.add(e.G); malla(new THREE.RoundedBoxGeometry(1.9, 1, .8, 4, .06), MAT.madera, 0, .5, .75, G); malla(new THREE.RoundedBoxGeometry(2.1, .1, 1, 3, .04), MAT.oro, 0, 1.05, .75, G); for (let i = 0; i < 5; i++) malla(new THREE.BoxGeometry(.4, .05, .3), MAT.blanco, -.6 + (i % 2) * .04, 1.13 + i * .055, .75, G).rotation.y = i * .2; malla(elip(.1, .09, .1, 16), MAT.oro, .6, 1.13, .85, G); return { G, k: e.G, l: e.lid, alas: e.alas }; }
};
function crearOvilloOro() {
  const G = new THREE.Group(), m = MAT.oro; malla(new THREE.SphereGeometry(.5, 26, 18), m, 0, 0, 0, G);
  for (let i = 0; i < 22; i++) { const t = malla(new THREE.TorusGeometry(.5, .035, 6, 40), m, 0, 0, 0, G); t.rotation.set(i * 1.3, i * 2.1, i * .7); t.castShadow = false; } return G;
}
