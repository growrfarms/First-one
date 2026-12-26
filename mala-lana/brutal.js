'use strict';
/* Violencia: tiempo, sangre, trozos, fuego, humo y molotov. */

/* ---------- Tiempo: golpe seco y cámara lenta ---------- */
const RIT = { seco: 0, lento: 0, k: 1 };
const seco = t => { RIT.seco = Math.max(RIT.seco, t); }, lento = (t, k = .3) => { RIT.lento = Math.max(RIT.lento, t); RIT.k = k; };
function ritmo(dt) { if (est !== 'juego') return dt; if (RIT.seco > 0) { RIT.seco -= dt; return dt * .06; } if (RIT.lento > 0) { RIT.lento -= dt; return dt * mez(1, RIT.k, Math.min(1, RIT.lento * 6)); } return dt; }

/* ---------- Tinta: gotas que manchan el suelo ---------- */
const SANGRE = (() => {
  const N = 3000, ND = 520, M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), up = new V3(0, 1, 0), n = new V3(), pv = new V3(), giro = new THREE.Quaternion();
  const rojo = new THREE.MeshPhysicalMaterial({ color: 0x3a0003, roughness: .16, clearcoat: .7, clearcoatRoughness: .1, emissive: 0x1c0001, emissiveIntensity: .5 });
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
  const dm = new THREE.MeshPhysicalMaterial({ specularIntensity: .22, map: tx, color: 0x3e0104, roughness: .42, metalness: 0, envMapIntensity: .3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 });
  dm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aT;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=uv*.5+aT;'); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'float al=texture2D(map,vMapUv).a; if(al<.3)discard; diffuseColor.a*=smoothstep(.3,.6,al)*.93; diffuseColor.rgb*=mix(1.7,.75,smoothstep(.5,1.,al));'); };
  const pg = new THREE.PlaneGeometry(1, 1, 3, 3).rotateX(-PI / 2), aT = new Float32Array(ND * 2); for (let i = 0; i < ND; i++) { aT[i * 2] = (i % 2) * .5; aT[i * 2 + 1] = ((i >> 1) % 2) * .5; } pg.setAttribute('aT', new THREE.InstancedBufferAttribute(aT, 2));
  const D = new THREE.InstancedMesh(pg, dm, ND); D.frustumCulled = false; D.receiveShadow = true; D.count = 0; D.renderOrder = 1; escena.add(D);
  /* Bruma: gotas finísimas que envuelven cada tajo */
  const NB = 420, bg = new THREE.BufferGeometry(), bp = new Float32Array(NB * 3), ba = new Float32Array(NB * 2), B = Array.from({ length: NB }, () => ({ v: 0, m: 1, t: 1, p: new V3(), d: new V3() })); let kb = 0;
  bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('aB', new THREE.BufferAttribute(ba, 2));
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 600 } }, vertexShader: 'attribute vec2 aB;uniform float h;varying float a;varying float r;void main(){a=aB.x;r=fract(aB.y*917.);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=a<=0.?0.:min(220.,aB.y*h/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;varying float r;float q(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 u=gl_PointCoord-.5;float d=length(u);float g=q(floor(gl_PointCoord*22.)+r*50.);float f=smoothstep(.5,.0,d);gl_FragColor=vec4(.2,.004,.008,a*f*(.22+.75*step(.8,g)));if(gl_FragColor.a<.01)discard;}' });
  const bn = new THREE.Points(bg, bm); bn.frustumCulled = false; bn.renderOrder = 2; escena.add(bn);
  const cre = []; let k = 0, kd = 0, sucio = false;
  const O = {
    n: 0,
    mancha(x, z, t, ya) { const h = suelo(x, z); n.set(suelo(x - .5, z) - suelo(x + .5, z), 1, suelo(x, z - .5) - suelo(x, z + .5)).normalize(); const o = { i: kd, p: new V3(x, h + .025 + (kd % 9) * .0025, z), q: new THREE.Quaternion().setFromUnitVectors(up, n).multiply(giro.setFromAxisAngle(up, azar(6))), t, e: ya ? 1 : .25 }; kd = (kd + 1) % ND; D.count = Math.max(D.count, o.i + 1); O.n++; for (let i = cre.length - 1; i >= 0; i--) if (cre[i].i === o.i) cre.splice(i, 1); cre.push(o); },
    echar(p, c, o = {}) { for (let i = 0; i < Math.floor(c * 4 + Math.random()); i++) { const a = G[k]; k = (k + 1) % N; a.p.copy(p); a.d.set(azar(-1, 1), azar(-.3, 1.2), azar(-1, 1)).multiplyScalar(o.f ?? 5); if (o.v) a.d.add(o.v); a.t = (.0028 + .0105 * Math.random() ** 4) * (o.t ?? 1); a.d.multiplyScalar(azar(.2, 1.2)); a.p.addScaledVector(a.d, Math.random() * .075); a.v = 3; } for (let i = 0; i < Math.floor(c * .3 + Math.random()); i++) { const a = B[kb]; kb = (kb + 1) % NB; a.p.copy(p); a.d.set(azar(-1, 1), azar(-.4, 1), azar(-1, 1)).multiplyScalar((o.f ?? 5) * .3); if (o.v) a.d.addScaledVector(o.v, .5); a.p.addScaledVector(a.d, Math.random() * .06); a.v = a.m = azar(.25, .6); a.t = azar(.12, .34); } },
    limpia() { for (const a of G) a.v = 0; for (const a of B) a.v = 0; D.count = 0; cre.length = 0; kd = 0; },
    paso(dt) {
      let c = 0; for (const a of G) { if (a.v <= 0) continue; a.v -= dt; a.d.y -= 17 * dt; a.p.addScaledVector(a.d, dt); const h = suelo(a.p.x, a.p.z); if (a.p.y < h) { a.v = 0; if (Math.random() < .13) O.mancha(a.p.x, a.p.z, (.016 + a.t) * azar(14, 34)); continue; } const l = a.d.length(); q.setFromUnitVectors(up, pv.copy(a.d).divideScalar(l || 1)); g.setMatrixAt(c++, M.compose(a.p, q, s.set(a.t, a.t * (1.1 + Math.min(1.5, l * .17)), a.t))); }
      bm.uniforms.h.value = ren.domElement.height * .85; for (let i = 0; i < NB; i++) { const a = B[i]; if (a.v <= 0) { ba[i * 2] = 0; continue; } a.v -= dt; a.d.multiplyScalar(1 - Math.min(.9, dt * 4)); a.d.y -= 3 * dt; a.p.addScaledVector(a.d, dt); a.p.toArray(bp, i * 3); const u = Math.max(0, a.v / a.m); ba[i * 2] = Math.min(1, u * 1.6); ba[i * 2 + 1] = a.t * (1.7 - .7 * u); } bg.attributes.position.needsUpdate = bg.attributes.aB.needsUpdate = true;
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
  escarabajo: [['cab', ['cab']], ['capa0', ['capa0', 'pata0', 'pata2', 'pata4']], ['capa1', ['capa1', 'pata1', 'pata3', 'pata5']], ['q', ['q', 'raiz']]],
  avispa: [['cab', ['cab', 'ant0', 'ant1']], ['abd', ['abd']], ['q', ['q', 'raiz', 'pata0', 'pata1']]],
  soldado: [['cab', ['cab', 'mand', 'oreja0', 'oreja1']], ['tor', ['tor', 'panza']], ['cad', ['cad', 'raiz', 'cola0', 'cola1', 'cola2', 'cola3']], ['brazo0', ['brazo0', 'ante0', 'mano0']], ['brazo1', ['brazo1', 'ante1', 'mano1']], ['muslo0', ['muslo0', 'cani0', 'pie0']], ['muslo1', ['muslo1', 'cani1', 'pie1']]]
};
const MAT_CARNE = new THREE.MeshPhysicalMaterial({ color: 0x5e080c, roughness: .26, clearcoat: .8, clearcoatRoughness: .1 }), MAT_HUESO = new THREE.MeshStandardMaterial({ color: 0xe8d9b8, roughness: .5 }), MAT_RELL = tejido(new THREE.MeshStandardMaterial({ color: 0xb08a70, roughness: 1 }), 'fieltro', 5, 1.4);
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
      const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; o.position.set(-P[0], -P[1], -P[2]); G.add(o);
    }
    if (!hay) continue; const cen = caja.getCenter(new V3()).sub(v.set(...P)), tam = caja.getSize(new V3()), R = Math.min(tam.x, tam.y, tam.z) * .5; G.children.forEach(o => o.position.sub(cen));
    /* Muñón: carne, hueso, relleno y tripas de hilo */
    const X = new THREE.Group(), w = lim(R * .55, .05, .17), ca = [new THREE.SphereGeometry(w, 12, 8)], re = [], une = (l, m) => { const o = malla(THREE.mergeGeometries(l.map(g => { const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); return h; })), m, 0, 0, 0, X); o.castShadow = false; }; X.position.copy(cen).negate(); G.add(X);
    for (let i = 0; i < 4; i++) { const g = new THREE.IcosahedronGeometry(w * .42, 1); g.translate(Math.cos(i * 1.7) * w * .8, Math.sin(i * 2.3) * w * .6, Math.sin(i * 1.7) * w * .8); (i % 2 ? re : ca).push(g); }
    if (/abd|tor|cab/.test(n)) for (let i = 0; i < (n === 'cab' ? 2 : 4); i++) { const pts = []; let q = new V3((i - 1.5) * w * .4, 0, 0); for (let k = 0; k < 7; k++) { pts.push(q.clone()); q = q.clone().add(new V3(Math.sin(k * 2.1 + i * 2) * w * .7, -w * .75, Math.cos(k * 1.7 + i) * w * .7)); } ca.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, w * .16, 6)); }
    une(ca, MAT_CARNE); une(re, MAT_RELL); { const h = malla(new THREE.CapsuleGeometry(w * .26, w * 1.5, 4, 8), MAT_HUESO, 0, 0, -w * .4, X); h.rotation.x = 1.2; h.castShadow = false; }
    if (n === 'cab') { const Y = new THREE.Group(); Y.position.copy(cen).negate(); G.add(Y); const oj = ponOjos(Y, P, r.M.ojos, r.M.dat.ojo); for (const e of oj) { e.p.rotation.set(-.35, 0, e.s * .3); e.q.rotation.set(.35, 0, 0); e.b.rotation.set(-.5, e.s * .55, 0); if (e.ceja) e.ceja.position.set(0, e.r * 1.2, e.r * .72); } }
    T[n] = { G, cen: cen.add(v.set(...P)), R: Math.max(.06, R * .8) };
  }
  return PLANT[id] = T;
}
const TROZOS = [], MAXT = 44;
function trozo(id, n, p, rot, esc, v, o = {}) {
  const T = plantilla(id, o.camu)[n]; if (!T) return; const g = T.G.clone(); g.scale.setScalar(esc); const c = _tz.copy(T.cen); if (o.lado) c.x *= o.lado; g.position.copy(c.multiplyScalar(esc).applyAxisAngle(_ey, rot)).add(p); g.rotation.set(0, rot, 0); if (o.lado) g.children[0].scale.x = o.lado; escena.add(g);
  TROZOS.push({ g, p: g.position, v: v.clone(), w: new V3(azar(-9, 9), azar(-7, 7), azar(-9, 9)), r: T.R * esc, t: 0, sang: o.sang ?? 1.6, sue: 0 }); if (TROZOS.length > MAXT) { escena.remove(TROZOS[0].g); TROZOS.shift(); } return TROZOS.at(-1);
}
const _tz = new V3(), _ey = new V3(0, 1, 0), _u1 = new V3(), _u2 = new V3();
function despieza(id, p, rot, esc, imp, f, o = {}) {
  for (const [n] of CORTES[id] || CORTES.soldado) if (!(o.sin || []).includes(n)) { const v = _u1.set(azar(-1, 1), azar(.5, 1.5), azar(-1, 1)).multiplyScalar(f).add(imp || _u2.set(0, 0, 0)); trozo(id, n, p, rot, esc, v, o); }
}
function pasoTrozos(dt) {
  for (let i = TROZOS.length - 1; i >= 0; i--) {
    const a = TROZOS[i]; a.t += dt; a.g.visible = a.p.distanceToSquared(cam.position) < 2600; if (a.sue) continue; a.v.y -= 19 * dt; a.p.addScaledVector(a.v, dt); a.g.rotation.x += a.w.x * dt; a.g.rotation.y += a.w.y * dt; a.g.rotation.z += a.w.z * dt; const h = suelo(a.p.x, a.p.z);
    if (a.t < a.sang && Math.random() < dt * 34) SANGRE.echar(a.p, 1, { f: 1.4, t: 1.1 }); 
    if (a.p.y < h + a.r) { a.p.y = h + a.r; if (a.v.y < -3) { SON.f('carne'); SANGRE.mancha(a.p.x, a.p.z, azar(.5, 1.1)); } a.v.y *= -.32; a.v.x *= .55; a.v.z *= .55; a.w.multiplyScalar(.45); if (a.v.lengthSq() < .5) { a.sue = 1; SANGRE.mancha(a.p.x, a.p.z, azar(.9, 1.7)); } }
  }
  for (let i = CHORROS.length - 1; i >= 0; i--) { const c = CHORROS[i]; c.t -= dt; c.a += dt; const p = c.fn(); if (!p || c.t <= 0) { CHORROS.splice(i, 1); continue; } const k = .35 + .65 * Math.max(0, Math.sin(c.a * 13)); SANGRE.echar(p, 62 * dt * k * c.f + Math.random() * .3, { f: 1.3, v: _u1.set(azar(-1, 1), 5.5 * k * Math.sqrt(c.f), azar(-1, 1)), t: 1.2 }); }
  SANGRE.paso(dt); salpica.paso(dt);
}
/* ---------- Fuego, humo y brasas ---------- */
const FUEGOS = []; let ATR_F, INI_F = 0;
{
  const L = FOGATAS, NF = L.length, DIN = 48; for (let i = 0; i < DIN; i++) L.push([0, -90, 0, .01]); FUEGOS.push(...L);
  const cuad = (n, vs, fs, bl) => { const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.instanceCount = n; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: bl, uniforms: { t: U.uT, nb: U.uNiebla }, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; escena.add(m); return g; };
  const R = `varying vec2 v;varying float s,ds;uniform float t;uniform vec3 nb;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`, V = (w, a) => `attribute vec4 aP;varying vec2 v;varying float s,ds;uniform float t;void main(){v=uv;s=aP.x*3.7+aP.z*1.3;vec3 c=aP.xyz;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=c+r*position.x*aP.w*${w}+vec3(${a},0.,0.)*uv.y*uv.y*aP.w+vec3(0.,uv.y*aP.w*${w === '1.' ? '1.7' : '9.'},0.);ds=length(p-cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const gf = cuad(L.length, V('1.', '.15'), R + `void main(){vec2 p=vec2(v.x-.5,v.y);float a=n(vec2(p.x*5.+s,p.y*3.5-t*2.6+s))*.6+n(vec2(p.x*11.-s,p.y*7.-t*4.4))*.4;float w=.42*(1.-p.y)*smoothstep(0.,.12,p.y+.06);float f=smoothstep(0.,.32,w-abs(p.x+(a-.5)*.35*p.y)+(a-.5)*.55*(1.-p.y*.4)-p.y*.05)*smoothstep(0.,.06,v.y)*smoothstep(1.,.7,v.y)*smoothstep(.5,.38,abs(p.x));vec3 c=mix(vec3(2.4,.2,.01),vec3(7.,2.8,.5),smoothstep(.35,1.,f));gl_FragColor=vec4(c*f*exp(-ds*.007),f);}`, THREE.AdditiveBlending); gf.setAttribute('aP', ATR_F = new THREE.InstancedBufferAttribute(new Float32Array(L.flat()), 4)); ATR_F.setUsage(THREE.DynamicDrawUsage); INI_F = NF;
  const H = HUMO.map(h => h.slice()); for (let i = 0; i < 9; i++) { const a = i * .7 + .3; H.push([Math.cos(a) * 118, 4, Math.sin(a) * 118, 7 + (i % 3) * 3]); }
  const gh = cuad(H.length, V('2.6', '3.'), R + `void main(){vec2 p=vec2(v.x-.5,v.y);float a=n(vec2(p.x*4.+s,p.y*7.-t*.42+s))*.55+n(vec2(p.x*9.-s,p.y*15.-t*.75))*.3+n(vec2(p.x*19.,p.y*30.-t*1.1))*.15;float w=.06+.3*pow(max(p.y,0.),.7);float f=smoothstep(0.,.16,w-abs(p.x+(n(vec2(s,p.y*3.-t*.25))-.5)*.25*p.y)+(a-.5)*.3)*smoothstep(0.,.07,v.y)*smoothstep(1.,.35,v.y)*smoothstep(.5,.36,abs(p.x))*.92;vec3 c=mix(vec3(.02,.016,.018),vec3(.34,.12,.06),smoothstep(.45,.9,a)*(1.-p.y*.6));c=mix(nb,c,exp(-ds*.0035));gl_FragColor=vec4(c,f);}`, THREE.NormalBlending); gh.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(H.flat()), 4));
  /* Brasas y ceniza alrededor de la cámara */
  const N = 900, pg = new THREE.BufferGeometry(), o = new Float32Array(N * 3).map(() => rnd()); pg.setAttribute('position', new THREE.BufferAttribute(o, 3)); const pt = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uT }, vertexShader: 'uniform float t;varying float k,a;void main(){k=step(.6,fract(position.x*71.3));vec3 L=vec3(46.,20.,46.),w=position*L+vec3(sin(t*.7+position.y*40.)*1.2+t*1.1,mix(-t*.7,t*1.5,k),cos(t*.6+position.x*40.)*1.2);w=cameraPosition+mod(w-cameraPosition+L*.5,L)-L*.5;vec4 m=viewMatrix*vec4(w,1.);a=smoothstep(23.,12.,length(m.xyz))*smoothstep(.6,2.,length(m.xyz));gl_PointSize=min(7.,mix(46.,34.,k)/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float k,a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(vec3(.2,.17,.16),vec3(4.,.9,.12),k),a*smoothstep(.5,.15,d));}' })); pt.frustumCulled = false; escena.add(pt);
}

/* ---------- Llamas y chispas blandas: toda partícula con brillo pasa por aquí ---------- */
{
  const N = 700, g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), c = new Float32Array(N * 4), z = new Float32Array(N), L = Array.from({ length: N }, () => ({ v: 0, p: new V3(), d: new V3(), c: new THREE.Color() })); let k = 0;
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4)); g.setAttribute('aS', new THREE.BufferAttribute(z, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 600 } }, vertexShader: 'attribute vec4 aC;attribute float aS;uniform float h;varying vec4 c;varying float r;void main(){c=aC;r=fract(position.x*7.+aS*31.);vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=aC.a<=0.?0.:min(170.,aS*h/-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;varying float r;void main(){vec2 u=gl_PointCoord-.5;float d=length(u*vec2(1.25+.5*sin(r*9.),1.));float f=smoothstep(.5,.05,d+.045*sin(u.x*17.+r*40.)*sin(u.y*13.+r*20.));gl_FragColor=vec4(c.rgb*f*f*c.a,1.);}' })); m.frustumCulled = false; escena.add(m);
  const eO = PART.echar.bind(PART), pO = PART.paso.bind(PART);
  PART.echar = (q, n, col, o = {}) => { if (!o.brillo) return eO(q, n, col, o); for (let i = 0; i < n; i++) { const a = L[k]; k = (k + 1) % N; a.p.copy(q); const r = o.r || 0; a.p.x += azar(-r, r); a.p.y += azar(-r, r); a.p.z += azar(-r, r); a.d.set(azar(-1, 1), azar(-.4, 1.3), azar(-1, 1)).multiplyScalar(o.f ?? 5); if (o.v) a.d.add(o.v); a.g = o.g ?? 9; a.m = a.v = azar(.5, 1) * (o.vida ?? .9); const t = o.t ?? 1; a.t = (t > .9 ? .3 * t : .06) * azar(.6, 1.3); a.c.set(Array.isArray(col) ? col[i % col.length] : col).multiplyScalar(o.brillo * (t > .9 ? .22 : 1.1)); } };
  PART.paso = dt => { pO(dt); m.material.uniforms.h.value = ren.domElement.height * .85; for (let i = 0; i < N; i++) { const a = L[i]; if (a.v <= 0) { c[i * 4 + 3] = 0; continue; } a.v -= dt; a.d.y -= a.g * dt; a.d.multiplyScalar(1 - dt * 1.6); a.p.addScaledVector(a.d, dt); const u = Math.max(0, a.v / a.m); a.p.toArray(p, i * 3); a.c.toArray(c, i * 4); c[i * 4 + 1] *= .35 + .65 * u; c[i * 4 + 3] = Math.min(1, u * 2.5); z[i] = a.t * (1.3 - .5 * u); } for (const n in g.attributes) g.attributes[n].needsUpdate = true; };
}
/* ---------- Charcos de fuego y botellas en vuelo ---------- */
const LUZ_BOCA = new THREE.PointLight(0xffa040, 0, 22, 1.8), LUZ_F = [0, 1].map(() => new THREE.PointLight(0xff7a28, 0, 17, 1.7)); LUZ_BOCA.position.y = -50; escena.add(LUZ_BOCA, ...LUZ_F);
const QUEMAS = [], BOTELLAS = []; let ranF = 0;
function incendia(p, R, bando) { const l = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = R * Math.sqrt(i / 9) * .9, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, k = INI_F + (ranF++ % 48); l.push({ k, x, y: suelo(x, z) - .1, z, s: azar(1, 1.8) }); } QUEMAS.push({ x: p.x, y: p.y, z: p.z, R, t: 5.5, m: 5.5, l, bando, d: 0 }); SON.f('vidrio'); SON.f('explota'); PART.echar(p, 26, [0xff7a18, 0xffb040], { f: 7, brillo: 6, vida: .5, g: 4, t: 1.4 }); LUZ_BOCA.position.copy(p).setY(p.y + 1.2); LUZ_BOCA.intensity = 90; temblor = Math.max(temblor, .3); }
function lanza(o, meta, bando, de) { const m = pieza('molotov'); m.position.copy(o); escena.add(m); const d = Math.hypot(meta.x - o.x, meta.z - o.z), t = lim(d / 13, .45, 1.25), v = new V3((meta.x - o.x) / t, (meta.y - o.y) / t + 9 * t, (meta.z - o.z) / t); BOTELLAS.push({ m, p: m.position, v, bando, de, t: 0 }); SON.f('aire'); }
function pasoFuego(dt) {
  for (let i = BOTELLAS.length - 1; i >= 0; i--) { const b = BOTELLAS[i]; b.t += dt; b.v.y -= 18 * dt; b.p.addScaledVector(b.v, dt); b.m.rotation.x += dt * 13; b.m.rotation.y += dt * 4; PART.echar(b.p, 1, 0xffa030, { f: 1, brillo: 6, vida: .25, g: -2 }); let f = b.p.y < suelo(b.p.x, b.p.z) + .1 || b.t > 4 || b.t > .12 && tapado(b.p.x, b.p.y, b.p.z, .05); if (!f) for (const a of LUCH) if (a.hp > 0 && a.bando !== b.bando && a.p.distanceTo(b.p) < 1.4 * a.esc && b.p.y < a.p.y + 2 * a.esc) { f = true; break; } if (f) { b.p.y = Math.max(suelo(b.p.x, b.p.z), b.p.y - 1); incendia(b.p.clone().setY(suelo(b.p.x, b.p.z)), 2.9, b.bando); estallaFuego(b.p, b.bando, b.de); escena.remove(b.m); BOTELLAS.splice(i, 1); } }
  let din = QUEMAS.length > 0; for (let i = QUEMAS.length - 1; i >= 0; i--) { const q = QUEMAS[i]; q.t -= dt; const e = Math.min(1, (q.m - q.t) * 5) * Math.min(1, q.t); for (const l of q.l) ATR_F.setXYZW(l.k, l.x, q.t > 0 ? l.y : -90, l.z, Math.max(.01, l.s * e)); if ((q.d -= dt) < 0) { q.d = .35; arde(q); } if (q.t <= 0) QUEMAS.splice(i, 1); } if (din) ATR_F.needsUpdate = true;
  const c = cam.position, F = FUEGOS.concat(QUEMAS.map(q => [q.x, q.y + .3, q.z, 2.6])).filter(f => f[1] > -50).map(f => [f, (f[0] - c.x) ** 2 + (f[2] - c.z) ** 2 - f[3] * 30]).sort((a, b) => a[1] - b[1]); LUZ_F.forEach((l, i) => { const f = F[i] && F[i][0]; if (!f) return; const o = l.userData.f; if (o !== f && l.intensity > 1 && !(o && o.din)) { l.intensity *= Math.exp(-dt * 14); return; } l.userData.f = f; l.position.set(f[0], f[1] + f[3] * .6, f[2]); l.intensity = mez(l.intensity, 13 * f[3] * (.8 + .25 * Math.sin(U.uT.value * 13 + i * 2) + .15 * Math.sin(U.uT.value * 29)), 1 - Math.exp(-dt * 10)); }); LUZ_BOCA.intensity *= Math.exp(-dt * 7);
}
