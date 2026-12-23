'use strict';
/* Violencia: tinta, trozos, descosedora, ejecuciones, furia, fuego y ruinas. Todo es tela, relleno e hilo rojo. */

/* ---------- Tiempo: golpe seco y cámara lenta ---------- */
const RIT = { seco: 0, lento: 0, k: 1 };
const seco = t => { RIT.seco = Math.max(RIT.seco, t); }, lento = (t, k = .28) => { RIT.lento = Math.max(RIT.lento, t); RIT.k = k; };
function ritmo(dt) { if (est !== 'juego') return dt; if (RIT.seco > 0) { RIT.seco -= dt; return dt * .06; } if (RIT.lento > 0) { RIT.lento -= dt; return dt * mez(1, RIT.k, Math.min(1, RIT.lento * 6)); } return dt; }

/* ---------- Tinta: gotas que manchan el suelo ---------- */
const SANGRE = (() => {
  const N = 1500, ND = 520, M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), up = new V3(0, 1, 0), n = new V3(), pv = new V3(), giro = new THREE.Quaternion();
  const rojo = new THREE.MeshPhysicalMaterial({ color: 0x5c0105, roughness: .18, clearcoat: .7, clearcoatRoughness: .1, emissive: 0x1c0001, emissiveIntensity: .5 });
  const g = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), rojo, N); g.frustumCulled = false; g.castShadow = true; g.count = 0; escena.add(g);
  const G = Array.from({ length: N }, () => ({ v: 0, p: new V3(), d: new V3(), t: 1 }));
  /* Atlas de cuatro manchas */
  const tx = lienzo(1024, 1024, (c, w) => {
    let k = 5; const r = () => (k = (k * 16807) % 2147483647) / 2147483647; c.clearRect(0, 0, w, w); c.fillStyle = '#fff';
    for (let j = 0; j < 4; j++) {
      const X = (j % 2) * 512 + 256, Y = (j >> 1) * 512 + 256, R = 88 + j * 11; c.beginPath(); const f = [r() * 6, r() * 6, r() * 6]; for (let i = 0; i <= 90; i++) { const a = i / 90 * 2 * PI, l = R * (1 + .16 * Math.sin(a * 3 + f[0]) + .11 * Math.sin(a * 7 + f[1]) + .07 * Math.sin(a * 13 + f[2])); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); } c.fill();
      for (let i = 0; i < 46; i++) { const a = r() * 2 * PI, l = R * (.8 + r() * r() * 1.75), t = (3 + r() * 15) * (1 - (l / R - .8) * .32), e = 1 + r() * 2.4; c.save(); c.translate(X + Math.cos(a) * l, Y + Math.sin(a) * l); c.rotate(a); c.beginPath(); c.ellipse(0, 0, t * e, t, 0, 0, 7); c.fill(); if (r() < .5) { c.fillRect(-l * .4, -t * .2, l * .4, t * .4); } c.restore(); }
    }
  }); tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping;
  const dm = new THREE.MeshPhysicalMaterial({ specularIntensity: .22, map: tx, color: 0x5a0105, roughness: .5, metalness: 0, envMapIntensity: .3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 });
  dm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aT;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=uv*.5+aT;'); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'float al=texture2D(map,vMapUv).a; if(al<.3)discard; diffuseColor.a*=smoothstep(.3,.6,al)*.93; diffuseColor.rgb*=mix(1.7,.75,smoothstep(.5,1.,al));'); };
  const pg = new THREE.PlaneGeometry(1, 1, 3, 3).rotateX(-PI / 2), aT = new Float32Array(ND * 2); for (let i = 0; i < ND; i++) { aT[i * 2] = (i % 2) * .5; aT[i * 2 + 1] = ((i >> 1) % 2) * .5; } pg.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 2));
  const D = new THREE.InstancedMesh(pg, dm, ND); D.frustumCulled = false; D.receiveShadow = true; D.count = 0; D.renderOrder = 1; escena.add(D); const cre = []; let k = 0, kd = 0, sucio = false;
  const O = {
    n: 0,
    mancha(x, z, t, ya) { const h = suelo(x, z); if (h < .6 || Math.hypot(x - LAGO.x, z - LAGO.z) < 30) return; n.set(suelo(x - .5, z) - suelo(x + .5, z), 1, suelo(x, z - .5) - suelo(x, z + .5)).normalize(); const o = { i: kd, p: new V3(x, h + .025 + (kd % 9) * .0025, z), q: new THREE.Quaternion().setFromUnitVectors(up, n).multiply(giro.setFromAxisAngle(up, azar(6))), t, e: ya ? 1 : .25 }; kd = (kd + 1) % ND; D.count = Math.max(D.count, o.i + 1); O.n++; for (let i = cre.length - 1; i >= 0; i--) if (cre[i].i === o.i) cre.splice(i, 1); cre.push(o); },
    echar(p, c, o = {}) { for (let i = 0; i < c * 2.2; i++) { const a = G[k]; k = (k + 1) % N; a.p.copy(p); a.d.set(azar(-1, 1), azar(-.3, 1.2), azar(-1, 1)).multiplyScalar(o.f ?? 5); if (o.v) a.d.add(o.v); a.t = (.008 + .03 * Math.random() ** 2.5) * (o.t ?? 1); a.v = 3; } },
    limpia() { for (const a of G) a.v = 0; D.count = 0; cre.length = 0; kd = 0; },
    paso(dt) {
      let c = 0; for (const a of G) { if (a.v <= 0) continue; a.v -= dt; a.d.y -= 17 * dt; a.p.addScaledVector(a.d, dt); const h = suelo(a.p.x, a.p.z); if (a.p.y < h) { a.v = 0; if (Math.random() < .2) O.mancha(a.p.x, a.p.z, (.012 + a.t) * azar(14, 34)); continue; } const l = a.d.length(); q.setFromUnitVectors(up, pv.copy(a.d).divideScalar(l || 1)); g.setMatrixAt(c++, M.compose(a.p, q, s.set(a.t, a.t * (1.2 + Math.min(7, l * .55)), a.t))); }
      g.count = c; g.instanceMatrix.needsUpdate = c > 0;
      if (cre.length) { for (let i = cre.length - 1; i >= 0; i--) { const o = cre[i]; o.e = Math.min(1, o.e + dt * 2.4); const e = o.t * (1 - (1 - o.e) ** 2); D.setMatrixAt(o.i, M.compose(o.p, o.q, s.set(e, 1, e))); if (o.e >= 1) cre.splice(i, 1); } D.instanceMatrix.needsUpdate = true; }
    }
  }; O.mat = rojo; return O;
})();
/* Surtidores: chorros que laten unos segundos desde un punto móvil */
const CHORROS = []; const chorro = (fn, t, f = 1) => CHORROS.push({ fn, t, f, a: 0 });

/* ---------- Salpicadura en la lente ---------- */
const salpica = (() => { const c = document.getElementById('gotas'), g = c.getContext('2d'); c.width = 960; c.height = 540; let v = 0, t = 0; const f = n => { v = 4.5; for (let i = 0; i < n; i++) { const a = azar(2 * PI), l = Math.sqrt(azar(.18, 1.1)), x = 480 + Math.cos(a) * l * 480, y = 270 + Math.sin(a) * l * 270, r = 2 + Math.random() ** 3 * 26, k = g.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r * 1.5), e = azar(6), z = azar(6); k.addColorStop(0, '#8e080ce6'); k.addColorStop(1, '#3a0004e0'); g.fillStyle = k; g.beginPath(); for (let j = 0; j < 40; j++) { const b = j / 40 * 2 * PI, q = r * (1 + .24 * Math.sin(b * 3 + e) + .16 * Math.sin(b * 5 + z) + .8 * Math.max(0, Math.cos(b - a)) ** 9); g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.fill(); for (let j = 0; j < 9; j++) { const b = a + azar(-.7, .7), d = r * azar(1.5, 4.2), t = r * azar(.05, .2); g.beginPath(); g.ellipse(x + Math.cos(b) * d, y + Math.sin(b) * d, t * 2.2, t, b, 0, 7); g.fill(); } } }; f.paso = dt => { if (v <= 0) return; v -= dt; if ((t += dt) > .07) { t = 0; g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.075)'; g.fillRect(0, 0, 960, 540); g.globalCompositeOperation = 'source-over'; } if (v <= 0) g.clearRect(0, 0, 960, 540); }; return f; })();

/* ---------- Trozos: cada modelo se parte por sus huesos ---------- */
const CORTES = {
  polilla: [['cab', ['cab', 'ant0', 'ant1']], ['abd', ['q', 'abd', 'raiz']], ['pata0', ['pata0']], ['pata1', ['pata1']]],
  tijera: [['hoja0', ['hoja0']], ['hoja1', ['hoja1']], ['cab', ['cab', 'q', 'raiz']]],
  soldado: [['cab', ['cab', 'oreja0', 'oreja1']], ['tor', ['tor', 'panza', 'cad', 'raiz', 'cola0', 'cola1', 'cola2', 'cola3']], ['brazo0', ['brazo0', 'ante0', 'mano0']], ['brazo1', ['brazo1', 'ante1', 'mano1']], ['muslo0', ['muslo0', 'cani0', 'pie0']], ['muslo1', ['muslo1', 'cani1', 'pie1']]]
};
CORTES.baronesa = CORTES.polilla;
const MAT_CARNE = new THREE.MeshPhysicalMaterial({ color: 0x8c0a10, roughness: .2, clearcoat: .8, clearcoatRoughness: .1 }), MAT_HUESO = new THREE.MeshStandardMaterial({ color: 0xe8d9b8, roughness: .5 }), MAT_RELL = tejido(new THREE.MeshStandardMaterial({ color: 0xc98a86, roughness: 1 }), 'fieltro', 5, 1.4);
const PLANT = {};
function plantilla(id, camu) {
  if (PLANT[id]) return PLANT[id]; const r = horno(id), li = r.M.huesos.map(h => h[0]), T = {}, pos = {}; r.M.huesos.forEach(h => pos[h[0]] = h[2]); const mt = matTaller(camu); mt.userData.cam.uSan.value = .62;
  for (const [n, hs] of CORTES[id] || CORTES.soldado) {
    const set = new Set(hs.map(h => li.indexOf(h)).filter(i => i >= 0)), G = new THREE.Group(), P = pos[n], caja = new THREE.Box3(), v = new V3(); let hay = false;
    for (const c in r.capas) {
      const g0 = r.capas[c], pe = /^pelo/.test(c), I = g0.index.array, [nT, nL] = g0.userData.r, a = pe ? nT : 0, b = pe ? nT + nL : nT, si = g0.attributes.skinIndex.array, sw = g0.attributes.skinWeight.array, L = [];
      const hu = i => { let m = 0; for (let k = 1; k < 4; k++) if (sw[i * 4 + k] > sw[i * 4 + m]) m = k; return si[i * 4 + m]; }; for (let i = a; i < b; i += 3) if (set.has(hu(I[i]))) L.push(I[i], I[i + 1], I[i + 2]); if (!L.length) continue; hay = true;
      const g = pe ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'aC', 'aM']) g.setAttribute(k, g0.attributes[k]); g.setIndex(L); for (let i = 0; i < L.length; i += 5) caja.expandByPoint(v.fromBufferAttribute(g0.attributes.position, L[i]));
      let m = mt; if (pe) { const K = 7; g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(K).map((_, i) => i / (K - 1)), 1)); g.instanceCount = K; m = matPelo({ dens: 40, cae: .7 }); m.userData.pelo.uSan.value = .6; }
      const o = new THREE.Mesh(g, m); o.castShadow = !pe || id !== 'tijera'; o.receiveShadow = true; o.frustumCulled = false; o.position.set(-P[0], -P[1], -P[2]); G.add(o);
    }
    if (!hay) continue; const cen = caja.getCenter(new V3()).sub(v.set(...P)), tam = caja.getSize(new V3()), R = Math.min(tam.x, tam.y, tam.z) * .5; G.children.forEach(o => o.position.sub(cen));
    /* Muñón: carne, hueso, relleno y tripas de hilo */
    const X = new THREE.Group(), w = lim(R * .55, .05, .17), ca = [new THREE.SphereGeometry(w, 12, 8)], re = [], une = (l, m) => { const o = malla(THREE.mergeGeometries(l.map(g => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h; })), m, 0, 0, 0, X); o.castShadow = false; }; X.position.copy(cen).negate(); G.add(X);
    for (let i = 0; i < 4; i++) { const g = new THREE.IcosahedronGeometry(w * .42, 1); g.translate(Math.cos(i * 1.7) * w * .8, Math.sin(i * 2.3) * w * .6, Math.sin(i * 1.7) * w * .8); (i % 2 ? re : ca).push(g); }
    if (/abd|tor|cab/.test(n)) for (let i = 0; i < (n === 'cab' ? 2 : 4); i++) { const pts = []; let q = new V3((i - 1.5) * w * .4, 0, 0); for (let k = 0; k < 7; k++) { pts.push(q.clone()); q = q.clone().add(new V3(Math.sin(k * 2.1 + i * 2) * w * .7, -w * .75, Math.cos(k * 1.7 + i) * w * .7)); } ca.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, w * .16, 6)); }
    une(ca, MAT_CARNE); une(re, MAT_RELL); if (id !== 'tijera') { const h = malla(new THREE.CapsuleGeometry(w * .26, w * 1.5, 4, 8), MAT_HUESO, 0, 0, -w * .4, X); h.rotation.x = 1.2; h.castShadow = false; }
    if (n === 'cab') { const Y = new THREE.Group(); Y.position.copy(cen).negate(); G.add(Y); const oj = ponOjos(Y, P, r.M.ojos, r.M.dat.ojo); for (const e of oj) { e.p.rotation.set(-.35, 0, e.s * .3); e.q.rotation.set(.35, 0, 0); e.b.rotation.set(-.5, e.s * .55, 0); if (e.ceja) e.ceja.position.set(0, e.r * 1.2, e.r * .72); } if (/poli|baro/.test(id)) colmillos(Y); }
    T[n] = { G, cen: cen.add(v.set(...P)), R: Math.max(.06, R * .8) };
  }
  if (/poli|baro/.test(id)) { const G = new THREE.Group(), m = malla(GEO_ALA, MAT_ALA, -.5, 0, .1, G); G.scale.setScalar(1); malla(new THREE.SphereGeometry(.05, 10, 8), MAT_CARNE, -.5, 0, 0, G); T.ala = { G, cen: new V3(.5, .14, 0), R: .03 }; }
  return PLANT[id] = T;
}
/* Dientes de polilla */
const GEO_COLM = THREE.mergeGeometries([[-.13, -.2, 1.25], [-.055, -.215, .8], [.055, -.215, .8], [.13, -.2, 1.25]].map(([x, y, k]) => { const g = new THREE.ConeGeometry(.026, .15, 7); g.rotateX(PI - .15); g.scale(k, k, k); g.translate(x, y, .3); return g; }));
function colmillos(c) { malla(GEO_COLM, MAT_HUESO, 0, 0, 0, c).castShadow = false; }

const PICAS = [], TROZOS = [], MAXT = 44;
function trozo(id, n, p, rot, esc, v, o = {}) {
  const T = plantilla(id, o.camu)[n]; if (!T) return; const g = T.G.clone(); g.scale.setScalar(esc); const c = _tz.copy(T.cen); if (o.lado) c.x *= o.lado; g.position.copy(c.multiplyScalar(esc).applyAxisAngle(_ey, rot)).add(p); g.rotation.set(0, rot, 0); if (o.lado) g.children[0].scale.x = o.lado; escena.add(g);
  TROZOS.push({ g, p: g.position, v: v.clone(), w: new V3(azar(-9, 9), azar(-7, 7), azar(-9, 9)), r: T.R * esc, t: 0, sang: o.sang ?? 1.6, sue: 0 }); if (TROZOS.length > MAXT) { escena.remove(TROZOS[0].g); TROZOS.shift(); } return TROZOS.at(-1);
}
const _tz = new V3(), _ey = new V3(0, 1, 0), _u1 = new V3(), _u2 = new V3();
function despieza(id, p, rot, esc, imp, f, o = {}) {
  for (const [n] of CORTES[id] || CORTES.soldado) if (!(o.sin || []).includes(n)) { const v = _u1.set(azar(-1, 1), azar(.5, 1.5), azar(-1, 1)).multiplyScalar(f).add(imp || _u2.set(0, 0, 0)); trozo(id, n, p, rot, esc, v, o); }
  if (/poli|baro/.test(id)) for (const s of [-1, 1]) if (!(o.sin || []).includes('ala' + s)) trozo(id, 'ala', p, rot, esc, _u1.set(s * f * .8, azar(1, 4), azar(-1, 1) * f), { lado: s, sang: .4 });
}
function pasoTrozos(dt) {
  for (let i = TROZOS.length - 1; i >= 0; i--) {
    const a = TROZOS[i]; a.t += dt; a.g.visible = a.p.distanceToSquared(cam.position) < 2600; if (a.sue) continue; a.v.y -= 19 * dt; a.p.addScaledVector(a.v, dt); a.g.rotation.x += a.w.x * dt; a.g.rotation.y += a.w.y * dt; a.g.rotation.z += a.w.z * dt; const h = suelo(a.p.x, a.p.z);
    if (a.t < a.sang && Math.random() < dt * 34) SANGRE.echar(a.p, 1, { f: 1.4, t: 1.1 }); if (h < .2) { a.sue = 1; escena.remove(a.g); TROZOS.splice(i, 1); continue; }
    if (a.p.y < h + a.r) { a.p.y = h + a.r; if (a.v.y < -3) { SON.f('carne'); SANGRE.mancha(a.p.x, a.p.z, azar(.5, 1.1)); } a.v.y *= -.32; a.v.x *= .55; a.v.z *= .55; a.w.multiplyScalar(.45); if (a.v.lengthSq() < .5) { a.sue = 1; SANGRE.mancha(a.p.x, a.p.z, azar(.9, 1.7)); } }
  }
  for (let i = CHORROS.length - 1; i >= 0; i--) { const c = CHORROS[i]; c.t -= dt; c.a += dt; const p = c.fn(); if (!p || c.t <= 0) { CHORROS.splice(i, 1); continue; } const k = .35 + .65 * Math.max(0, Math.sin(c.a * 13)); SANGRE.echar(p, Math.ceil(3 * k * c.f), { f: 1.1, v: _u1.set(azar(-1, 1), 7.5 * k * Math.sqrt(c.f), azar(-1, 1)), t: 1.2 }); }
  for (const g of PICAS) g.visible = g.position.distanceToSquared(cam.position) < 1500;
  SANGRE.paso(dt); salpica.paso(dt);
}
/* Cuerpo sin cabeza: el enemigo sigue en pie unos instantes antes de caer */
const FIAMBRES = [];
function pasoFiambres(dt) {
  for (let i = FIAMBRES.length - 1; i >= 0; i--) { const f = FIAMBRES[i], G = f.E.G; f.t -= dt; f.a += dt; const h = suelo(G.position.x, G.position.z); G.rotation.y += dt * 9 * Math.sin(f.a * 5); G.rotation.z = Math.sin(f.a * 31) * .3; G.position.y = Math.max(h + .4, G.position.y + (f.t > .4 ? Math.sin(f.a * 8) * dt : -7 * dt)); if (f.E.alas) { const q = Math.sin(f.a * 46) * .9; f.E.alas[0].rotation.z = -q; f.E.alas[1].rotation.z = q; } if (f.t <= 0) { escena.remove(G); RAICES.delete(G); despieza(f.id, G.position, G.rotation.y, f.gr, null, 2.2, { sin: ['cab'] }); FIAMBRES.splice(i, 1); } }
}

/* ---------- Muertes ---------- */
const GRITOS = { cabeza: ['¡Sin cabeza!', '¡Decapitada!', '¡Se le voló el sombrero!', 'La cabeza, por favor'], trizas: ['¡Picadillo!', '¡Hecho trizas!', '¡Llueve relleno!', 'Recojan eso'], mitad: ['¡Partida en dos!', '¡Descosida!', '¡Corte y confección!', 'Talla única'] };
const RACHA = [, , '¡Doble matanza!', '¡Triple matanza!', '¡Carnicería!', '¡Masacre!', '¡La abuela llora!', '¡Exterminio!', '¡Cierren la isla!'];
const LADRA = { facundo: ['¡Al siguiente le escupo primero!', 'Veinte años de servicio y sigo disfrutando esta parte.'], brigida: ['¡Eso crujió! ¡Me encanta que cruja!', '¿Alguien más quiere conocer el piso?'], renata: ['¡Tengo un ojo en la boca! ¡Y no es mío!', '¡Otra vez, otra vez!'], zarza: ['No sintió nada. Mentira: lo sintió todo.', 'Quedó mejor así.'], armando: ['Dije que se cansarían ellos. Míralos, qué quietos.', 'Que alguien traiga un trapeador. O una pala.'] };
const una = l => l[Math.floor(azar(l.length))]; let racha = 0, rachaT = 0, ladraT = 6, gritoT = 0;
function grita(t, k) { const e = $('grito'); e.textContent = t; e.className = ''; void e.offsetWidth; e.className = k ? 'v g' : 'v'; gritoT = 1.3; }
function mancha_(R, k) { for (const n in R.ms) { const u = R.ms[n].material.userData, w = u.cam || u.pelo; if (w && w.uSan) w.uSan.value = lim(w.uSan.value + k, 0, .92); } }
const limpiaS = R => mancha_(R, -9);
function matar(e, desde, modo, al) {
  const id = e.tipo, G = e.E.G, p = e.p.clone(), imp = _u2.copy(e.p).sub(desde).setY(0).normalize().multiplyScalar(modo === 'trizas' ? 7 : 4).clone(), rot = G.rotation.y; if (id === 'tijera') p.y += .1; RAICES.delete(G); const sin = []; if (e.mut) sin.push('ala' + e.mut);
  if (e.kami) { escena.remove(G); explota(p, 4.4, 70, !al || 'al'); }
  if (modo === 'cabeza') { e.E.H.cab.visible = false; e.E.H.cab.scale.setScalar(.001); trozo(id, 'cab', p, rot, e.gr, _u1.copy(imp).multiplyScalar(.7).setY(azar(8, 12))); FIAMBRES.push({ E: e.E, id, t: 1.15, a: 0, gr: e.gr }); chorro(() => G.parent && _tz.copy(G.position).setY(G.position.y + (id === 'tijera' ? 1.1 : .25) * e.gr), 1.2, 1.7 * e.gr); if (e.bomba) e.bomba.visible = false; }
  else { escena.remove(G); despieza(id, p, rot, e.gr, imp, modo === 'trizas' ? 6.5 : 3.4, { sin }); if (modo === 'mitad') chorro(() => p, .8, 2.4); }
  const c = modo === 'trizas' || modo === 'mitad' ? 60 : 34; SANGRE.echar(p, c * Math.sqrt(e.gr), { f: modo === 'trizas' ? 8 : 5.5, v: imp, t: 1.35 }); SANGRE.mancha(p.x, p.z, azar(1.8, 3) * e.gr); PART.echar(p, 16, [0xd9b0a8, 0xe9d8c4, 0x7a0a10], { f: 6, r: .3, t: 1.5 }); SON.f(modo === 'cabeza' ? 'cabeza' : 'reventar'); SON.f('grito');
  const d = p.distanceTo(J.p); if (d < 6) { salpica(Math.round((6 - d) * 1.6)); mancha_(J.R, .1 * (1.3 - d / 6)); } for (const a of ALI) if (a.p.distanceTo(p) < 5) mancha_(a.R, .09);
  if (al) return; racha = rachaT > 0 ? racha + 1 : 1; rachaT = 3.2; J.furia = Math.min(1, J.furia + (modo === 'mitad' ? .18 : modo ? .11 : .08) + racha * .008); seco(modo ? .07 : .04); temblor = Math.max(temblor, modo ? .4 : .24);
  if (racha > 1) { grita(RACHA[Math.min(racha, RACHA.length - 1)], 1); if (racha === 3 || racha === 6) lento(.5); } else if (modo) grita(una(GRITOS[modo])); if (ladraT < 0 && Math.random() < .3) { ladraT = 13; radio(J.f.nombre + ':', una(LADRA[J.f.id])); }
}
/* Mutilación en vida: pierde un ala y se arrastra */
function mutila(e, desde) { const s = Math.random() < .5 ? -1 : 1; e.mut = s; e.sang = 9; e.E.alas[s < 0 ? 0 : 1].visible = false; trozo('polilla', 'ala', e.p, e.E.G.rotation.y, e.gr, _u1.copy(e.p).sub(desde).setY(0).normalize().multiplyScalar(3).setY(6), { lado: s, sang: 1 }); chorro(() => e.hp > 0 && _tz.copy(e.p).setY(e.p.y + .15), 1.6, 1); SON.f('desgarra'); SON.f('grito'); }

/* ---------- Descosedora: motosierra para costuras ---------- */
function crearSierra() {
  const g = new THREE.Group(), cu = plast(0xb8321a, .45), ne = MAT.negro, D = []; malla(new THREE.RoundedBoxGeometry(.2, .22, .36, 4, .05), cu, 0, .0, .02, g); malla(new THREE.RoundedBoxGeometry(.13, .1, .22, 3, .03), MAT.acero, .04, .12, .03, g); for (let i = 0; i < 4; i++) malla(new THREE.BoxGeometry(.15, .012, .2), ne, .04, .1 + i * .022, .03, g); malla(new THREE.TorusGeometry(.12, .022, 8, 18, PI), ne, 0, .1, .13, g).rotation.y = PI / 2; malla(new THREE.TorusGeometry(.085, .024, 8, 18), ne, 0, -.05, -.2, g).rotation.y = PI / 2; const es = malla(new THREE.CylinderGeometry(.03, .035, .16, 10), MAT.acero, -.12, .05, .0, g); es.rotation.z = 1.2;
  const L = 1.0, a = .085, s = new THREE.Shape(); s.moveTo(0, -a); s.lineTo(L, -a); s.absarc(L, 0, a, -PI / 2, PI / 2); s.lineTo(0, a); const b = new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1 }); b.translate(0, 0, -.011); b.rotateY(-PI / 2); malla(b, new THREE.MeshStandardMaterial({ color: 0xaeb2ba, metalness: 1, roughness: .28 }), 0, .0, .18, g); const sa = malla(b, MAT_CARNE, 0, 0, .3, g); sa.scale.set(1.12, .8, .82);
  const N = 34, di = new THREE.InstancedMesh(new THREE.ConeGeometry(.026, .07, 4), MAT.acero, N); g.add(di); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), un = new V3(1, 1, 1), p = new V3(), per = 2 * L + PI * a;
  g.userData = { boca: 1.2, atras: [0, -.08, -.2], delante: [0, .2, .13], gira(t) { for (let i = 0; i < N; i++) { let u = (i / N * per + t) % per, y, z, r; if (u < L) { z = u; y = a; r = 0; } else if (u < L + PI * a) { const k = (u - L) / a; z = L + Math.sin(k) * a; y = Math.cos(k) * a; r = k; } else { z = L - (u - L - PI * a); y = -a; r = PI; } di.setMatrixAt(i, M.compose(p.set(0, y + Math.cos(r) * .02, .18 + z + Math.sin(r) * .02), q.setFromEuler(e.set(r + .5, 0, 0)), un)); } di.instanceMatrix.needsUpdate = true; } }; g.userData.gira(0); di.castShadow = true; return g;
}
let siT = 0, siG = 0, siS = 0;
function sacaSierra(s) { if (J.sie === s) return; J.sie = s; montaArma(J.R, s ? 'sierra' : J.d.t); if (s) SON.f('arranca'); }
const aEjecutar = () => { let m = null, b = 3.6; for (const e of EN) if (e.hp > 0 && !e.kami && (e.mut || e.hp < e.hp0 * .45)) { const d = e.p.distanceTo(J.p); if (d < b) { b = d; m = e; } } return m; };
function pasoSierra(dt) {
  if (J.arrolla || J.par) { sacaSierra(false); return; }
  if (P1.KeyQ && !J.ej) { const e = aEjecutar(); if (e) { J.ej = { e, t: 0, l: Math.random() < .5 ? -1 : 1 }; e.ej = 1; e.hp = Math.max(1, e.hp); sacaSierra(true); SON.f('grito'); return; } }
  if (!T.KeyQ) { sacaSierra(false); return; }
  sacaSierra(true); siG += dt * 5; J.R.arma.userData.gira(siG); J.tDisp = .3; J.R.golpe = .32 + .22 * Math.sin(U.uT.value * 9); if ((siS -= dt) < 0) { siS = .075; SON.f('sierra'); }
  if ((siT -= dt) < 0) { siT = .1; let da = false; for (const e of [...EN, B]) { if (e.hp <= 0 || e === B && !B.activa) continue; const d = tmp.copy(e.p).sub(J.p), h = Math.hypot(d.x, d.z); if (h < (e === B ? 4.4 : 2.9) && Math.abs(d.y) < 3.2 && (d.x * Math.sin(yaw) + d.z * Math.cos(yaw)) / (h || 1) > .2) { const q = e.p.clone(); danar(e, e === B ? 16 : 21, J.p, q, false, 'mitad'); da = true; SANGRE.echar(q, 7, { f: 4, v: _u1.set(-d.x / h * 4, 3, -d.z / h * 4), t: 1 }); } } if (da) { temblor = Math.max(temblor, .2); SON.f('carne'); if (Math.random() < .3) salpica(2); } }
}
/* Ejecución: dura algo más de un segundo y no se puede recibir daño */
function pasoEjecucion(dt) {
  const x = J.ej, e = x.e; x.t += dt; J.inv = .3; J.calma = 9; J.v.set(0, 0, 0); if (!x.hecho && (e.hp <= 0 || !EN.includes(e))) x.hecho = x.t;
  if (!x.hecho) { const d = tmp.copy(e.p).sub(J.p).setY(0), h = d.length() || 1; d.divideScalar(h); J.dir = Math.atan2(d.x, d.z); const k = 1 - Math.exp(-dt * 12), nx = J.p.x + d.x * (h - 1.25) * k, nz = J.p.z + d.z * (h - 1.25) * k; if (suelo(nx, nz) > 3.3) { J.p.x = nx; J.p.z = nz; J.p.y = mez(J.p.y, Math.max(suelo(nx, nz), J.base ? J.p.y : -9), k); } e.p.y = mez(e.p.y, J.p.y + (e.tipo === 'tijera' ? .1 : 1.15), k); e.E.G.position.x += Math.sin(x.t * 80) * .018; e.E.G.rotation.z = Math.sin(x.t * 50) * .12;
    siG += dt * 7; if ((siS -= dt) < 0) { siS = .06; SON.f('sierra'); } if (x.t > .22 && Math.random() < dt * 30) { SANGRE.echar(_u2.copy(e.p), 5, { f: 3, v: _u1.set(-d.x * 3, 5, -d.z * 3) }); salpica(1); temblor = Math.max(temblor, .16); }
    if (x.t > .75) { x.hecho = x.t; e.hp = 0; e.v.set(0, 0, 0); matarYa(e, J.p, 'mitad'); J.vida = J.vmax; J.esc = Math.min(100, J.esc + 25); lento(.55, .22); salpica(14); mancha_(J.R, .16); PART.echar(J.p, 14, 0xff3020, { f: 3, brillo: 3, g: -3, vida: .8 }); } }
  J.R.golpe = x.hecho ? Math.max(0, .9 - (x.t - x.hecho) * 3) : .05 + Math.sin(x.t * 70) * .03; if (J.sie) J.R.arma.userData.gira(siG);
  const R = J.R; R.G.visible = true; R.G.position.copy(J.p); R.G.rotation.y = J.dir; animarSoldado(R, dt, { v: 0, aire: false, pitch: 0 }); if (x.hecho && x.t - x.hecho > .32) { yaw = J.dir; J.ej = null; J.inv = 1; sacaSierra(false); }
}
/* ---------- Furia ---------- */
function pasoFuria(dt) { rachaT -= dt; ladraT -= dt; if (J.carn > 0) { J.carn -= dt; J.furia = Math.max(0, J.carn / 9); J.vida = Math.min(J.vmax, J.vida + dt * 9); if (J.carn <= 0) { J.carn = 0; J.furia = 0; SON.furia(false); } } else if (P1.KeyX && J.furia >= 1 && !J.muerto) { J.carn = 9; lento(.6, .3); grita('¡Modo carnicería!', 1); SON.f('rugido'); SON.furia(true); temblor = .8; salpica(10); PART.echar(tmp.copy(J.p).setY(J.p.y + 1), 50, [0xff2010, 0xff8020], { f: 9, brillo: 3, g: 0 }); J.rec = 0; J.mun = J.d.cargador; } $('furor').style.opacity = J.carn > 0 ? .5 + .2 * Math.sin(U.uT.value * 9) : 0; if ((gritoT -= dt) < 0 && $('grito').className) $('grito').className = ''; }

/* ---------- Fuego, humo y brasas ---------- */
const FUEGOS = [];
{
  semilla = 313; const L = []; ARBOLES.forEach((a, i) => { if (i % 3 === 0) L.push([a.x, a.y - .2, a.z, a.r * 2.3]); }); for (const c of CRATER) if (rnd() < .28) L.push([c.x + (rnd() - .5) * c.R, suelo(c.x, c.z), c.z + (rnd() - .5) * c.R, 1 + rnd()]); for (const [x, z, y] of [[-10, 50, 4.6], [11.5, 37.5, 4], [7, 59.5, 3.6]]) L.push([x, suelo(x, z) + y, z, 3.2]); FUEGOS.push(...L);
  const cuad = (n, vs, fs, bl) => { const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.instanceCount = n; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: bl, uniforms: { t: U.uT, nb: U.uNiebla }, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; escena.add(m); return g; };
  const R = `varying vec2 v;varying float s,ds;uniform float t;uniform vec3 nb;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`, V = (w, a) => `attribute vec4 aP;varying vec2 v;varying float s,ds;uniform float t;void main(){v=uv;s=aP.x*3.7+aP.z*1.3;vec3 c=aP.xyz;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=c+r*position.x*aP.w*${w}+vec3(${a},0.,0.)*uv.y*uv.y*aP.w+vec3(0.,uv.y*aP.w*${w === '1.' ? '1.7' : '9.'},0.);ds=length(p-cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const gf = cuad(L.length, V('1.', '.15'), R + `void main(){vec2 p=vec2(v.x-.5,v.y);float a=n(vec2(p.x*5.+s,p.y*3.5-t*2.6+s))*.6+n(vec2(p.x*11.-s,p.y*7.-t*4.4))*.4;float w=.42*(1.-p.y)*smoothstep(0.,.12,p.y+.06);float f=smoothstep(0.,.32,w-abs(p.x+(a-.5)*.35*p.y)+(a-.5)*.55*(1.-p.y*.4)-p.y*.05)*smoothstep(0.,.06,v.y)*smoothstep(1.,.7,v.y)*smoothstep(.5,.38,abs(p.x));vec3 c=mix(vec3(2.4,.2,.01),vec3(7.,2.8,.5),smoothstep(.35,1.,f));gl_FragColor=vec4(c*f*exp(-ds*.007),f);}`, THREE.AdditiveBlending); gf.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(L.flat()), 4));
  const H = L.filter((_, i) => i % 2 === 0).map(([x, y, z, k]) => [x, y + k * .8, z, k * 1.25]); for (let i = 0; i < 9; i++) { const a = i * .7 + .3; H.push([Math.cos(a) * 125, -2, Math.sin(a) * 125, 8 + (i % 3) * 3]); }
  const gh = cuad(H.length, V('2.6', '3.'), R + `void main(){vec2 p=vec2(v.x-.5,v.y);float a=n(vec2(p.x*4.+s,p.y*7.-t*.42+s))*.55+n(vec2(p.x*9.-s,p.y*15.-t*.75))*.3+n(vec2(p.x*19.,p.y*30.-t*1.1))*.15;float w=.06+.3*pow(max(p.y,0.),.7);float f=smoothstep(0.,.16,w-abs(p.x+(n(vec2(s,p.y*3.-t*.25))-.5)*.25*p.y)+(a-.5)*.3)*smoothstep(0.,.07,v.y)*smoothstep(1.,.35,v.y)*smoothstep(.5,.36,abs(p.x))*.92;vec3 c=mix(vec3(.02,.016,.018),vec3(.34,.12,.06),smoothstep(.45,.9,a)*(1.-p.y*.6));c=mix(nb,c,exp(-ds*.0035));gl_FragColor=vec4(c,f);}`, THREE.NormalBlending); gh.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(H.flat()), 4));
  /* Brasas y ceniza alrededor de la cámara */
  const N = 900, pg = new THREE.BufferGeometry(), o = new Float32Array(N * 3).map(() => rnd()); pg.setAttribute('position', new THREE.BufferAttribute(o, 3)); const pt = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uT }, vertexShader: 'uniform float t;varying float k,a;void main(){k=step(.6,fract(position.x*71.3));vec3 L=vec3(46.,20.,46.),w=position*L+vec3(sin(t*.7+position.y*40.)*1.2+t*1.1,mix(-t*.7,t*1.5,k),cos(t*.6+position.x*40.)*1.2);w=cameraPosition+mod(w-cameraPosition+L*.5,L)-L*.5;vec4 m=viewMatrix*vec4(w,1.);a=smoothstep(23.,12.,length(m.xyz))*smoothstep(.6,2.,length(m.xyz));gl_PointSize=min(7.,mix(46.,34.,k)/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float k,a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.2,.17,.16),vec3(4.,.9,.12),k),a*smoothstep(.5,.15,d));}' })); pt.frustumCulled = false; escena.add(pt);
}
/* ---------- Ruinas: picas, cruces y alambre de púas ---------- */
{
  semilla = 909; const libre = (x, z, m = 3.4) => suelo(x, z) > 2.8 && pendiente(x, z) < .5 && distCinta(x, z) > m && Math.hypot(x - LAGO.x, z - LAGO.z) > 34 && Math.hypot(x - ARENA.x, z - ARENA.z) > 29 && Math.hypot(x - TORRE.x, z - TORRE.z) > 14 && !COL.some(c => Math.hypot(c.x - x, c.z - z) < c.r + .7);
  const T = plantilla('polilla').cab, asta = new THREE.CylinderGeometry(.035, .06, 2.5, 7), pica = (x, z) => { const y = suelo(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set((rnd() - .5) * .2, rnd() * 6, (rnd() - .5) * .2); PICAS.push(g); escena.add(g); malla(asta, MAT.madera, 0, 1.2, 0, g); const c = T.G.clone(); c.position.y = 2.45; c.rotation.set(-.25, rnd() - .5, (rnd() - .5) * .5); g.add(c); SANGRE.mancha(x, z, 1.5, 1); cil(x, z, .12, y - 1, y + 2.4); };
  for (const [x, z] of [[-2.9, 30], [2.9, 27.5], [-3, 18], [3.1, -13], [-3.1, -18], [3, -27], [-3.2, -29], [16, 9], [27, .5], [-13, 8.5]]) pica(x + (rnd() - .5) * .3, z);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), un = new V3(1, 1, 1), A = new THREE.BoxGeometry(.16, 1.5, .05), C = new THREE.BoxGeometry(.72, .15, .05); C.translate(0, .32, .04); const cr = new THREE.InstancedMesh(THREE.mergeGeometries([A, C]), tejido(new THREE.MeshStandardMaterial({ color: 0xb59a74, roughness: .9 }), 'madera', 1.4, .8), 84); let n = 0; for (let k = 0; k < 900 && n < 84; k++) { const cx = (rnd() - .5) * 130, cz = (rnd() - .5) * 130; if (!libre(cx, cz, 5)) continue; for (let i = 0; i < 9 && n < 84; i++) { const x = cx + (i % 3) * 1.5 + rnd() * .3, z = cz + ((i / 3) | 0) * 1.9 + rnd() * .3; if (rnd() < .2 || !libre(x, z)) continue; cr.setMatrixAt(n++, M.compose(new V3(x, suelo(x, z) + .6, z), q.setFromEuler(e.set((rnd() - .5) * .35, (rnd() - .5) * .5, (rnd() - .5) * .45)), un)); } } cr.count = n; cr.castShadow = cr.receiveShadow = true; escena.add(cr);
  const pts = []; for (let i = 0; i <= 260; i++) { const a = i / 260 * 2 * PI * 9; pts.push(new V3(i / 260 * 5 - 2.5, .42 + Math.cos(a) * .42, Math.sin(a) * .42)); } const al = [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 420, .013, 4)]; for (let i = 3; i < 260; i += 5) { const b = new THREE.ConeGeometry(.012, .13, 3); b.rotateX(i); b.rotateZ(i * 1.7); b.translate(pts[i].x, pts[i].y, pts[i].z); al.push(b); } for (const x of [-2.5, 0, 2.5]) { const b = new THREE.CylinderGeometry(.04, .05, 1.3, 6); b.translate(x, .5, 0); al.push(b); }
  const w = new THREE.InstancedMesh(THREE.mergeGeometries(al.map(g => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h; })), new THREE.MeshStandardMaterial({ color: 0x5a4a44, metalness: .8, roughness: .5 }), 26); n = 0; for (let k = 0; k < 4000 && n < 26; k++) { const x = (rnd() - .5) * 120, z = (rnd() - .5) * 110; if (!libre(x, z, 4.6) || distCinta(x, z) > 11) continue; const d = 1, gx = distCinta(x + d, z) - distCinta(x - d, z), gz = distCinta(x, z + d) - distCinta(x, z - d), ro = Math.atan2(gx, gz); const c = Math.cos(ro), s = Math.sin(ro); if (Math.abs(suelo(x + c * 2.5, z - s * 2.5) - suelo(x - c * 2.5, z + s * 2.5)) > .7) continue; w.setMatrixAt(n++, M.compose(new V3(x, suelo(x, z), z), q.setFromEuler(e.set(0, ro, 0)), un)); } w.count = n; w.castShadow = true; escena.add(w);
  for (const c of CRATER) if (rnd() < .5) SANGRE.mancha(c.x + rnd() * 2, c.z + rnd() * 2, 1.5 + rnd() * 1.6, 1);
}
