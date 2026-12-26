'use strict';
{
const $ = id => document.getElementById(id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V3 = THREE.Vector3, v3 = (x, y, z) => new V3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Mangas ---------- */
const PAL = {
  Amanecer: { sun: [.62, .17, -.62], sc: ['#ffb877', 3.1], top: '#5b93bd', hor: '#f7c39c', deep: '#063743', mid: '#12707a', glow: '#58d8ae', land: '#3f5a44', nub: .5, ex: .78 },
  Día: { sun: [.42, .72, -.5], sc: ['#fff1d8', 2.9], top: '#1f6fc4', hor: '#bfdcec', deep: '#02425c', mid: '#0a8a9c', glow: '#58efd2', land: '#3c6b3a', nub: .43, ex: .72 },
  Atardecer: { sun: [.8, .1, -.5], sc: ['#ff8a45', 3.6], top: '#54518f', hor: '#f79a69', deep: '#0c2b48', mid: '#1d5f78', glow: '#86c49a', land: '#4b3d45', nub: .56, ex: .8 },
  Tormenta: { sun: [.3, .42, -.7], sc: ['#dfe9ea', 1.25], top: '#5d727d', hor: '#a9b8ba', deep: '#0a2c33', mid: '#22605f', glow: '#7cc9a4', land: '#33473f', nub: .8, ex: .86 }
};
const LV = [
  { n: 'Amanecer', d: 'Ola mansa', H: 3.8, c: 9.5, goal: 8000, pal: 'Amanecer', vie: .15 },
  { n: 'Arrecife', d: 'Tubos largos', H: 4.6, c: 11, goal: 18000, pal: 'Día', vie: .3 },
  { n: 'Atardecer', d: 'Pared rápida', H: 5.3, c: 12.2, goal: 30000, pal: 'Atardecer', vie: .25 },
  { n: 'Tormenta', d: 'Ola gigante', H: 6.4, c: 13.6, goal: 45000, pal: 'Tormenta', vie: .95 },
  { n: 'Ola libre', d: 'A tu medida', H: 4.6, c: 11, goal: 0, pal: 'Día', vie: .3 }
];
const HEAT = 90, EL = Surfista.ELENCO;
const KD = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', cut: 'KeyZ', gir: 'KeyX', act: 'Space', sp: 'KeyE', flo: 'KeyQ', der: 'KeyF', est: 'KeyT', cam: 'KeyC' };
let save = { un: 1, best: [0, 0, 0, 0], r: {}, ola: { H: 4.6, c: 11, vie: .3, pal: 'Día', m: 0 }, keys: { ...KD }, mus: .7, fx: .9, cam: 0, cal: 1, forma: 0, lado: {}, pla: {}, oi: 6, sen: 1, asis: 1, inv: 0, vib: 1, camp: null, tit: [0, 0, 0], gira: [], rec: {}, p2: 3 };
try { const s = JSON.parse(localStorage.getItem('rompiente') || 'null'); if (s && Array.isArray(s.best)) save = Object.assign(save, s, { keys: Object.assign({ ...KD }, s.keys), ola: Object.assign(save.ola, s.ola) }); } catch (e) {}
if (!PAL[save.ola.pal]) save.ola.pal = 'Día';
const store = () => { try { localStorage.setItem('rompiente', JSON.stringify(save)); } catch (e) {} };

/* ---------- Forma de la ola: perfiles (z, y) en unidades de altura.
   q = distancia al punto de rotura; v = posición a lo largo del perfil (0 frente, 6 pared alta, 10 labio, 16 atrás) ---------- */
const PA = [[60,0],[8,0],[3.6,.02],[2.7,.08],[2,.22],[1.35,.45],[.75,.68],[.45,.79],[.25,.85],[.1,.885],[0,.9],[-.1,.9],[-.3,.885],[-.9,.72],[-2.2,.3],[-6,0],[-60,0]];
const PB = [[60,0],[8,0],[2.5,-.02],[1.5,.02],[.8,.17],[.36,.45],[.14,.74],[.1,.88],[.13,.95],[.2,.99],[.27,1],[.2,1.03],[0,1.04],[-.6,.85],[-1.9,.4],[-6,0],[-60,0]];
const PC = [[60,0],[8,0],[2.5,-.02],[1.25,0],[.68,.12],[.22,.4],[.12,.68],[.32,.9],[.75,1],[1.25,.85],[1.62,.03],[1.74,.6],[1.05,1.13],[-.2,1.03],[-1.9,.45],[-6,0],[-60,0]];
const PD = [[60,0],[8,0],[3,0],[2.5,.06],[2.2,.24],[1.8,.38],[1.5,.44],[1.25,.48],[1,.5],[.8,.51],[.6,.52],[.4,.52],[0,.52],[-.7,.45],[-2,.22],[-6,0],[-60,0]];
const ARC = [0,0,0,0,0,0,0,.1,.35,.7,1,.8,.35,.05,0,0,0];
/* FO: forma de la ola, de -1 (gorda, cae rodando) a 1 (tubo largo y redondo). FT: metros que se corre la espuma */
let FO = 0, FT = 0; const forma = f => { FO = f; FT = f > 0 ? 14 * f : 8 * f; };
function ctrl(q) {
  const go = Math.max(0, -FO) * .88, tu = Math.max(0, FO);
  const a = lerp(ss(3, 30, q), 1, go), t = ss(3.5, -5, q) * (1 - go), d = ss(-16 - FT, -25 - FT, q);
  const h = (1 - .5 * ss(22, 70, q)) * (1 - ss(70, 150, q)) * (1 - ss(-45, -110, q)), b = Math.sin(Math.PI * t), o = [];
  for (let i = 0; i < 17; i++) {
    let z, y;
    if (q > 3.5) { z = lerp(PB[i][0], PA[i][0], a); y = lerp(PB[i][1], PA[i][1], a); }
    else {
      z = lerp(PB[i][0], PC[i][0], t) + b * .3 * ARC[i]; y = lerp(PB[i][1], PC[i][1], t) + b * .3 * ARC[i];
      if (tu) { const k = tu * t; z += k * [0, 0, 0, 0, -.12, -.3, -.34, -.2, .1, .3, .42, .42, .2, 0, 0, 0, 0][i]; y += k * [0, 0, 0, 0, 0, 0, 0, .05, .09, .09, 0, .1, .07, .02, 0, 0, 0][i]; }
      z = lerp(z, PA[i][0], go); y = lerp(y, PA[i][1], go); z = lerp(z, PD[i][0], d); y = lerp(y, PD[i][1], d);
    }
    o.push([z, y * h]);
  }
  return o;
}
function evalP(c, v, H) {
  v = clamp(v, 0, 15.999); const i = Math.floor(v), t = v - i;
  const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(16, i + 2)];
  const f = k => { // tangentes limitadas: evita que el tramo largo del mar deforme la pared
    const d = p2[k] - p1[k], lim = 3 * Math.abs(d) + .02;
    const m1 = clamp((p2[k] - p0[k]) / 2, -lim, lim), m2 = clamp((p3[k] - p1[k]) / 2, -lim, lim), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[k] + (t3 - t2) * m2;
  };
  return { z: f(0) * H, y: f(1) * H };
}
function surf(q, v) { // punto, tangente hacia arriba y normal
  const c = ctrl(q), p = evalP(c, v, L.H), a = evalP(c, v - .06, L.H), b = evalP(c, v + .06, L.H);
  const dz = b.z - a.z, dy = b.y - a.y, m = Math.hypot(dz, dy) || 1e-6;
  return { z: p.z, y: p.y, tz: dz / m, ty: dy / m, len: m / .12 };
}

/* ---------- Escena ---------- */
let R;
try { R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('menu').innerHTML = '<div><h2>No se pudo iniciar el 3D</h2><p>Este navegador tiene WebGL desactivado. Actívalo o abre el juego en otro navegador.</p></div>'; throw e; }
R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const dprM = () => save.cal === 3 ? Math.min(3840 / Math.max(innerWidth, innerHeight), 2160 / Math.min(innerWidth, innerHeight)) : Math.min(devicePixelRatio || 1, [1, 1.6, 2][save.cal]); let dpr = dprM();
/* Imagen final: escena HDR con suavizado de bordes, resplandor de luces y mapeo de tonos */
const post = (() => {
  const T = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.HalfFloatType, format: THREE.RGBAFormat }, D0 = { ...T, depthBuffer: false }, oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), qd = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qd.frustumCulled = false; sc.add(qd); let A = null, B = [], w = 0, h = 0;
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false });
  const br = mk({ t: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,u+o*p).rgb,vec3(20.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.);}');
  const bl = mk({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  const fi = mk({ t: { value: null }, a: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() } }, `uniform sampler2D t,a,b;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb,n=(texture2D(t,u+vec2(p.x,0.)).rgb+texture2D(t,u-vec2(p.x,0.)).rgb+texture2D(t,u+vec2(0.,p.y)).rgb+texture2D(t,u-vec2(0.,p.y)).rgb)*.25;
    c=max(c+clamp(c-n,-.12,.12)*.35,0.);c+=texture2D(a,u).rgb*.16+texture2D(b,u).rgb*.2;vec2 v=u-.5;c*=1.-dot(v,v)*.42;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`);
  const paso = (m, o) => { qd.material = m; R.setRenderTarget(o); R.render(sc, oc); };
  return (s, c) => {
    if (!save.cal || !R.capabilities.isWebGL2) return R.render(s, c); const W = R.domElement.width, H = R.domElement.height;
    if (!A || W !== w || H !== h) { [A, ...B].forEach(x => x && x.dispose()); w = W; h = H; A = new THREE.WebGLMultisampleRenderTarget(W, H, { ...T, stencilBuffer: true }); A.samples = 4; B = [4, 4, 12, 12].map(k => new THREE.WebGLRenderTarget(Math.ceil(W / k), Math.ceil(H / k), D0)); }
    const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(A); R.clear(); R.render(s, c); const am = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
    br.uniforms.t.value = A.texture; br.uniforms.p.value.set(1 / W, 1 / H); paso(br, B[0]);
    const d = (i, o, x, y) => { bl.uniforms.t.value = B[i].texture; bl.uniforms.d.value.set(x / B[o].width, y / B[o].height); paso(bl, B[o]); }; d(0, 1, 1, 0); d(1, 0, 0, 1); d(0, 2, 1, 0); d(2, 3, 0, 1); d(3, 2, 1.6, 0); d(2, 3, 0, 1.6);
    R.toneMapping = tm; fi.uniforms.t.value = A.texture; fi.uniforms.a.value = B[0].texture; fi.uniforms.b.value = B[3].texture; fi.uniforms.p.value.set(1 / W, 1 / H); paso(fi, null); R.shadowMap.autoUpdate = am;
  };
})();
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .1, 3000);
const C = () => new THREE.Color(), Y = v3(0, 1, 0);
const U = { t: { value: 0 }, xc: { value: 0 }, H: { value: 4 }, vie: { value: .3 }, nub: { value: .5 }, sun: { value: v3(0, 1, 0) }, sunC: { value: C() }, top: { value: C() }, hor: { value: C() }, deep: { value: C() }, mid: { value: C() }, glow: { value: C() }, land: { value: C() }, px: { value: 1 } };
U.cz = { value: null }; U.ft0 = { value: 0 }; const mar = crearMar(R, scene, U, { ctrl, evalP }), NT = mar.NT, tp = mar.tp, ta = mar.ta, tu = mar.tu; const costa = crearCosta(scene, U); let trail = [], dist = 0, ems = [], evs = []; const emit = (...a) => { mar.emit(...a); if (mode === 'play') ems.push(a); }; const poder = crearPoderes(scene, U);
function burst(n, p, sp, size = .5) { for (let i = 0; i < n * 2.4; i++) { const g = Math.random() < .62; emit(p.x + rnd(-.5, .5), p.y + rnd(0, .3), p.z + rnd(-.5, .5), S.sp * .6 + rnd(-sp, sp), rnd(.2, 1.25) * sp, rnd(-sp, sp), g ? rnd(.1, .26) : rnd(.4, 1.1) * size, rnd(.4, 1), 9, g ? .95 : .3); } }
/* ---------- Luces y surfista ---------- */
const hemi = new THREE.HemisphereLight(0xffffff, 0x3f8f98, .35), dl = new THREE.DirectionalLight(0xffffff, 1.6); scene.add(hemi, dl, dl.target);
dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024); { const c = dl.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; c.near = 1; c.far = 90; } dl.shadow.bias = -.0006; dl.shadow.normalBias = .015;
Surfista.aniso(Math.min(16, R.capabilities.getMaxAnisotropy()));
if (save.ev !== 6) { save.ev = 6; const a = save.r, i = a.per >= 0 ? a.per % EL.length : Object.keys(a).some(k => k in Surfista.DEF && JSON.stringify(a[k]) !== JSON.stringify(Surfista.DEF[k])) ? -1 : 0; if (i >= 0) save.r = { ...Surfista.DEF, ...EL[i][2], per: i }; }
const rider = new Surfista.Rider(save.r), man = rider.g; scene.add(man);
let TB = Surfista.TABLA[rider.cfg.tabla];
function setPose(dt) {
  const air = S.st === 'air', sw = S.sw ? -1 : 1, up = v3(0, 1, 0).applyQuaternion(man.quaternion.clone().invert()), gr = air && S.grab > 0;
  rider.pose({ dx: sw, ws: -sw, up, l: -S.turn * sw, air, g: gr || S.pop > .3 && S.st === 'face', gt: S.pop > .3 && !air ? 4 : S.gt, tube: S.tube, hand: I.act && !S.hs, wipe: S.st === 'wipe', est: S.est > 0 || air && S.aE > 0 && I.est && !I.act || S.fe > 0, nar: S.nar > 0, hs: S.hs > 0, cel: S.cel > 0 && Math.abs(I.x) < .2 && !S.tube, acel: S.ac * (S.tube ? 0 : 1), freno: S.fr, pared: S.ct > .08 && S.ct < .45 || S.td > 0 || S.cm > .12 || S.c3 > 0, spin: air ? clamp(S.rv * .16, -1, 1) : S.g3 ? 1 : clamp(S.sl || 0, -1, 1) * -.8, c: S.st === 'wipe' ? .3 : air ? (gr ? .95 : .58) : S.pop > .3 ? 1 : S.hs ? .1 : S.bol ? 1 : S.td || S.c3 || S.ct ? .82 : S.g3 ? .7 : S.cs && S.ca > .15 ? .72 : S.nar ? .2 : S.flo ? .6 : S.tube ? .82 : S.est ? .12 : clamp(.42 + S.charge * .5 + (I.up ? .16 * (1 + Math.sin(U.t.value * 5) * .5) : 0) + Math.abs(S.turn) * .3 + (S.t < .35 && S.cae ? .4 : 0) + Math.sin(T * 13) * .012 * Math.min(1, S.sp / 12), 0, 1), fast: 10 }, dt);
}

/* ---------- Poderes: se encienden al caer un especial y dan una ventaja durante 10 segundos ---------- */
let furia = null; const PIP = ['luz', 'viento', 'agua', 'tierra', 'luz', 'tierra', 'agua', 'tierra', 'rayo', 'viento', 'sombra'], tipoP = () => PODERES.DE[rider.cfg.per] || PIP[rider.cfg.mpiel] || 'luz', con = t => furia && furia.t === t;
function activa() { const t = tipoP(); furia = { t, q: PODERES.DURA }; poder.estalla(t, S, L.H); if (mode === 'play') { evs.push(t); vida.pod[t] = 1; say('Poder: ' + PODERES[t].n); sfx('poder'); sfx(t); } }
const PTC = ['handL', 'handR', 'footL', 'footR', 'chest', 'head', 'pelvis'], NBO = GENTE.bones, puntosC = () => PTC.map(n => v3(0, 0, 0).add(rider.R[n].h).applyMatrix4(rider.bones[NBO.indexOf(n)].matrixWorld).applyQuaternion(man.quaternion).add(man.position));
let dest = 0, exB = 1, trT = 6; // relámpago lejano: destello, exposición base y espera
function efectos(dt) {
  const t = cine.on ? cine.fu : furia ? furia.t : S.fl ? tipoP() : '', f = S.st === 'wipe' || !t ? 0 : S.fl && !furia ? 1 : .8; if (f && dt > .0005) poder.aura(t, f, puntosC(), S.sp, dt);
  if (L.pal === 'Tormenta' && !ed && mode !== 'pause' && (trT -= dt) < 0) { trT = rnd(9, 20); const x = S.x + rnd(130, 380), z = -rnd(60, 340); for (let i = 0; i < 3; i++) poder.rayo(v3(x + rnd(-30, 30), 150, z), v3(x + rnd(-12, 12), 0, z), .3, .09); dest = calm ? 0 : .55; if (mode === 'play') sfx('trueno'); }
  dest *= Math.exp(-dt * 5); R.toneMappingExposure = exB * (1 + dest); poder.paso(dt, cam, S);
}

/* ---------- Estado y física ---------- */
const I = { x: 0, up: 0, down: 0, cut: 0, gir: 0, act: 0, sp: 0, flo: 0, der: 0, est: 0 };
let J = { tipo: 'manga', t: HEAT }, L = LV[1], lvl = 1, mode = 'menu', S = {}, xc = 0, T = 0, tl = HEAT, score = 0, spec = 0, combo = [], comboT = 0, comboLost = 0, stats = {}, shake = 0, banked = 0;
let palA = '', forA = '';
const flags = () => ({ tube: 0, tmax: 0, air: 0, spin: 0, combo: 0, wipes: 0 });
function spawn() { S = { st: 'face', x: xc + 11, v: 5, th: 0, sp: L.c * 1.15, turn: 0, charge: 0, tube: 0, tubeT: 0, sw: 0, flo: 0, der: 0, sl: 0, est: 0, nar: 0, bol: 0, tr: 0, man: 0, bf: 0, bt: 0, aE: 0, fe: 0, hs: 0, cs: 0, ca: 0, cm: 0, cv: 5, cth: 0, cN: 0, cT: -9, cG: -9, c3: 0, cf: 0, cg: 0, tap: 9, eP: 0, aP: 0, ol: 0, td: 0, exT: 9, dP: 0, pop: .7, cel: 0, spP: 1, cae: 0, rot: 0, rv: 0, grab: 0, gT: 0, gt: 0, fl: 0, flip: 0, hi: 0, topT: 9, cut: 0, safe: 1.2, vz: 0, vy: 0, y: 0, z: 0, t: 0 }; trail = []; Object.assign(S, pick()); man.visible = true; rider.board.position.set(0, 0, 0); rider.board.rotation.set(0, 0, 0); }
const pick = () => { const s = surf(S.x - xc, S.v); return { y: s.y, z: s.z }; };
function start(i, m) { lvl = i; L = { ...LV[i] }; mode = m; xc = 0; T = 0; tl = J.t; score = 0; spec = 0; combo = []; comboT = 0; stats = flags(); banked = 0;
  if (i === 4) Object.assign(L, save.ola); const p = PAL[L.pal];
  for (const k of ['top', 'hor', 'deep', 'mid', 'glow', 'land']) U[k].value.set(p[k]).convertSRGBToLinear(); U.sunC.value.set(p.sc[0]).convertSRGBToLinear().multiplyScalar(p.sc[1]); U.sun.value.set(...p.sun).normalize(); U.H.value = L.H; U.vie.value = L.vie; U.nub.value = p.nub; exB = p.ex; dest = 0; furia = null; poder.limpiar(); rec.length = 0; mejor = null; ems = []; evs = [];
  dl.color.copy(U.sunC.value).multiplyScalar(1 / p.sc[1]).lerp(new THREE.Color(1, 1, 1), .35); dl.intensity = .5 + p.sc[1] * .55; if (palA !== L.pal) { mar.cielo(); palA = L.pal; }
  costa.armar(L, { Amanecer: .45, Atardecer: 1, Tormenta: .8 }[L.pal] || 0); costa.calidad(save.cal);
  R.domElement.style.transform = L.m === 1 && m !== 'taller' ? 'scaleX(-1)' : ''; // las derechas son la misma ola en espejo
  forma(J.k === 'tubo' ? Math.max(0, save.forma) : clamp((L.f || 0) + save.forma, -1, 1)); U.ft0.value = FT; const kf = L.H + '|' + FO; if (forA !== kf) { mar.malla(L); forA = kf; } mar.limpiar(); spawn(); basis.set(0, 0, 0, 1); camP.set(-1e4, 0, 0); }
function trick(n, p) {
  const rep = combo.filter(c => c.n === n || n.startsWith('Tubo') && c.n.startsWith('Tubo')).length; p = Math.round(p / (1 + rep) / 10) * 10;
  combo.push({ n, p }); comboT = 2.4; comboLost = 0; spec = Math.min(1, spec + p / (con('luz') ? 1300 : 2600)); if (mode === 'play') { sfx('trick'); suceso(n); }
}
const comboSum = () => combo.reduce((a, c) => a + c.p, 0), comboMul = () => Math.min(5, 1 + (combo.length - 1) * .5);
function bank() { if (!combo.length) return; const t = Math.round(comboSum() * comboMul() * (con('fuego') ? 1.5 : 1)); if (mode === 'play') { vida.pts += t; if (t > (mejor ? mejor.t : 0)) mejor = { t, n: combo.map(c => c.n).slice(-4).join(' + '), F: rec.slice() }; } score += t; stats.combo = Math.max(stats.combo, t); combo = []; if (mode === 'play') { say('+' + fmt(t)); sfx('bank'); if (t > 2500) { sfx('publico'); if (S.st === 'face') S.cel = 1.1; } banco(t); } }
function wipe(why) {
  if (S.st === 'wipe') return; if (con('sombra')) { furia = null; poder.estalla('sombra', S, L.H); if (mode === 'play') { evs.push('sombra'); say('La sombra te salvó'); sfx('sombra'); } spawn(); S.safe = 1.6; S.lx = undefined; return; } furia = null; S.st = 'wipe'; S.t = 0; S.tube = 0; stats.wipes++; comboLost = combo.length ? 1.6 : 0; comboT = 0; spec *= .5; shake = calm ? 0 : 1;
  burst(120, { x: S.x, y: S.y, z: S.z }, 5, .8); if (mode === 'play') { say(why); sfx('wipe'); }
}
const GN = ['Agarre al canto', 'Agarre de punta', 'Agarre de cola', 'Agarre de talón', 'Agarre doble', 'Sin manos', 'Agarre cruzado', 'Agarre estirado'];
const FM = () => MITOS.FIRMA[Math.max(0, rider.cfg.per)] || MITOS.FIRMA[0], EN = ['', 'Mortal', 'Tornillo', 'Mortal al frente', 'Doble mortal', 'Remolino', 'Tornillo inverso', 'Firma'], EP = [0, 2600, 3000, 2800, 4200, 3400, 3200, 5200], EA = [null, [0, 0, 1], [1, 0, 0], [0, 0, -1], [0, 0, 1], [.78, .62, 0], [-1, 0, 0], null], EV = [0, 1, 1, 1, 2, 1, 1, 2], ED = [0, .85, .85, .85, 1.3, .95, .85, 1.25];
const BF = ['', 'Tabla giratoria', 'Tabla inversa', 'Tabla en trompo'], BP = [0, 520, 640, 780];
/* Catálogo: nombre, cómo se hace (las teclas se escriben con su nombre interno entre llaves) */
const TRU = {
  Pared: [['Golpe al labio', 'Sube a la cresta y baja'], ['Golpe vertical', 'Llega a la cresta casi recto y baja'], ['Golpe tendido', '{est} al golpear el labio'], ['Cola al aire', '{der} al golpear el labio'], ['Giro de fondo', 'Baja a la base y sube con {left}'], ['Carving', 'Mantén {left} o {right} en media pared y suelta'], ['Carving de potencia', 'Carving con mucha velocidad'], ['Carving con mano al agua', 'Carving con {est}'], ['Giros enlazados', 'Tres giros seguidos, arriba y abajo. Cuentan los golpes al labio'], ['Carving 360', '{flo} + {down} en media pared'], ['Corte de regreso', '{cut}. También {down} + {left}, luego {right}'], ['Rebote en la espuma', '{cut} cerca de la espuma'], ['Giro 180 en la pared', '{gir}, un toque'], ['Giro 360 en la pared', 'Mantén {gir}'], ['Derrape', '{der} al girar'], ['Trompo', '{sp} en la pared, usa un tercio de la barra'], ['Flotante', '{flo} en la cresta'], ['Flotante con estilo', '{flo} + {est} en la cresta'], ['Estilo', 'Mantén {est}'], ['Paseo a la punta', '{est} + {up}, vale doble con Longboard'], ['Bola', '{est} + {down}'], ['Salto en la pared', 'Toca {act} en media pared. Con más carga, más alto'], ['Parado de manos', '{est} + {act}'], ['Cambio de guardia', 'Dos toques a {est}'], ['Derrape tendido', '{der} + {est} al girar'], ['Cola firme', '{der} + {down}, mantiene vivo el combo']],
  Tubo: [['Tubo', '{down} pisa la cola y te frena hasta que la ola te cubra. {up} para salir'], ['Estilo en el tubo', '{est} dentro'], ['Mano en la pared', '{act} dentro'], ['Trompo en el tubo', '{sp} dentro']],
  Aire: [['Aéreo', 'Sal por el labio con velocidad'], ['Giro 180 a 1080', '{gir}: cada toque suma 180, mantener sigue girando. También {left} o {right}'], [GN[0], '{act}. Cada toque hace un truco distinto'], [GN[1], '{act} + {up}'], [GN[2], '{act} + {down}'], [GN[3], '{act} + {flo}'], [GN[4], '{act} + {der}'], [GN[5], '{act} + {est}'], [GN[6], '{act} + {flo} + {down}'], [GN[7], '{act} + {flo} + {up}'], [BF[1], '{der}'], [BF[2], '{der} + {down}'], [BF[3], '{der} + {up}'], ['Pose en el aire', '{est}'], ['Giro con agarre', 'Agarre y giro de 360 o más'], ['Cambio de agarre', 'Dos agarres en el mismo salto'], ['Tabla doble', '{der} dos veces en el mismo salto'], ['Caída de revés', 'Cae mirando atrás'], ['Del tubo al aire', 'Despega al salir del tubo']],
  'Especial, con la barra llena': [[EN[1], '{sp}'], [EN[2], '{sp} + {down}'], [EN[3], '{sp} + {up}'], [EN[4], '{sp} + {flo}, pide mucha altura'], [EN[5], '{sp} + {est}'], [EN[6], '{sp} + {der}'], [EN[7], '{sp} + {flo} + {est}, distinta en cada personaje']]
};
/* Carving: un giro sostenido sobre el canto. Cuenta el ángulo recorrido, dónde empieza y cómo se enlaza con el anterior */
function carva(dt, der, tube) {
  const s = Math.abs(S.turn) > .5 && !der && !tube && !S.flo && !S.hs ? Math.sign(S.turn) : 0; if (S.cut || S.hi) S.cL = T;
  if (s === S.cs) { if (s) { S.ca += dt; if (I.est) S.cm += dt; } return; }
  const w = Math.abs(S.th - S.cth), o = S.cs; if (o) {
    if (o > 0 && w > .8 && S.cv < 4 && S.cth < -.15) { trick('Giro de fondo', 70); burst(24, S, 4); enlaza(o); }
    else if (w > .95 && S.v < 6.6 && !(T - S.cL < .5)) { const m = S.cm > .22, f = S.sp > L.c * 1.32; trick(m ? 'Carving con mano al agua' : f ? 'Carving de potencia' : 'Carving', m ? 360 : f ? 320 : 180); burst(f ? 70 : 45, S, 6, .5); enlaza(o); }
  }
  S.cs = s; S.ca = S.cm = 0; S.cth = S.th; S.cv = S.v;
}
function enlaza(o) { S.cN = T - S.cT < 2.6 && o !== S.cO ? S.cN + 1 : 1; S.cT = T; S.cO = o; if (S.cN >= 3) trick('Giros enlazados', 150 + Math.min(S.cN, 6) * 90); }
function step(dt) {
  if (furia && (furia.q -= dt) <= 0) furia = null; T += dt; xc += (L.c + Math.sin(T * .37) * L.c * .07 + Math.sin(T * .9) * L.c * .04 + (S.tube ? clamp(S.tubeT - 4, 0, 4) * 1.2 : 0)) * dt; const q = S.x - xc; S.safe -= dt;
  const cE = I.cut && !S.cP, gE = I.gir && !S.gP; S.cP = I.cut; S.gP = I.gir; S.ac = lerp(S.ac || 0, S.st === 'face' && I.up ? 1 : 0, Math.min(1, dt * 7)); S.fr = lerp(S.fr || 0, S.st === 'face' && I.down ? 1 : 0, Math.min(1, dt * 9));
  if (S.st === 'face' && S.ct) { // corte de regreso: arco hacia la espuma y vuelta
    const a = S.ct; S.ct = Math.min(1, S.ct + dt / 1.3); const k = S.ct < .5; S.th = k ? lerp(S.c0, 2.35, ss(0, .5, S.ct)) : lerp(2.35, -.25, ss(.5, 1, S.ct)); S.turn = (k ? 1 : -1) * Math.min(1, Math.sin(Math.PI * (S.ct * 2 % 1)) * 1.5); S.x += (L.c * .98 + Math.cos(S.th) * 3.6) * dt; S.v = clamp(S.v + Math.sin(S.th) * 2 * dt, 3, 6.5); Object.assign(S, pick());
    if (Math.random() < dt * (k ? 110 : 60)) for (let i = 0; i < 6; i++) emit(S.x + Math.cos(S.th) * .7, S.y + .1, S.z, rnd(1, 7), rnd(2, 6), rnd(0, 4), i % 3 ? rnd(.06, .16) : rnd(.35, .8), rnd(.4, .9));
    if (a < .5 && !k) { shake = calm ? 0 : .22; S.cq = q; } if (S.ct >= 1) { S.ct = 0; S.turn = 0; S.sp = Math.max(S.sp * .92, L.c * 1.04); trick('Corte de regreso', 420); if (S.cq < 5.5) trick('Rebote en la espuma', 520); enlaza(1); }
  } else if (S.st === 'face' && S.c3) { // vuelta entera sobre el canto
    S.c3 = Math.min(1, S.c3 + dt / 1.15); const e = S.c3 * S.c3 * (3 - 2 * S.c3); S.th = S.c0 + e * Math.PI * 2; S.turn = 1; S.x += (L.c * .97 + Math.cos(S.th) * 3.4) * dt; S.v = clamp(S.v + Math.sin(S.th) * 2.2 * dt, 2.6, 6.4); Object.assign(S, pick());
    if (Math.random() < dt * 90) for (let i = 0; i < 5; i++) emit(S.x - Math.cos(S.th) * .8, S.y + .1, S.z, rnd(-2, 4), rnd(2, 5), rnd(0, 4), i % 3 ? rnd(.06, .16) : rnd(.3, .7), rnd(.4, .9));
    if (S.c3 >= 1) { S.c3 = 0; S.th -= Math.PI * 2; S.turn = 0; S.sp = Math.max(S.sp * .9, L.c); trick('Carving 360', 900); }
  } else if (S.st === 'face') {
    const s = surf(q, S.v), tube = FO > -.45 && q < -1 && S.v < 7.2; if (!tube && S.v < 7.2 && q < -14 - FT && S.safe < 0) return wipe('Te alcanzó la espuma');
    // dirección: con mando libre la tabla busca sola la media pared
    const der = I.der && Math.abs(I.x) > .3 && S.sp > 8 && !tube; if (der) { S.der += dt; S.sp -= 3.5 * dt; if (I.est) S.td += dt; } else if (S.der) { if (S.der > .3) { trick(S.td > .25 ? 'Derrape tendido' : 'Derrape', (S.td > .25 ? 380 : 160) + Math.min(S.der, 1.2) * 280); burst(40, S, 5); } S.der = S.td = 0; }
    S.sl += ((der ? I.x : 0) - S.sl) * Math.min(1, dt * 8);
    S.exT += dt; S.tap += dt; S.pop = Math.max(0, S.pop - dt); S.cel = Math.max(0, S.cel - dt); if (S.cg) S.cg = Math.max(0, S.cg - dt * 3);
    if (I.est && !S.eP) { if (S.tap < .32 && !tube && !S.flo) { S.sw = S.sw ? 0 : 1; S.cg = 1; S.tap = 9; trick('Cambio de guardia', 150); } else S.tap = 0; } S.eP = I.est;
    const hs = I.est && I.act && !tube && !S.flo; if (hs) { S.hs += dt; S.charge = 0; } else { if (S.hs > .6) trick('Parado de manos', 420 + Math.min(S.hs, 3) * 380); S.hs = 0; }
    const cf = I.der && I.down && Math.abs(I.x) < .3 && !tube && !S.flo; if (cf) { S.cf += dt; S.sp -= 1.2 * dt; if (S.cf < 3) comboT = Math.max(comboT, 1); } else { if (S.cf > .5) trick('Cola firme', 120 + Math.min(S.cf, 3) * 160); S.cf = 0; }
    if (S.aP && !I.act && S.charge > .25 && S.v < 6.3 && !tube && !S.flo && !S.hs && !S.tr) { S.st = 'air'; S.t = 0; S.vy = (5.4 + S.charge * 3.2) * TB.a * (con('viento') ? 1.15 : 1); S.vx = Math.max(S.sp * Math.cos(S.th), L.c * .97); S.rot = S.rv = S.gT = S.fl = S.flip = S.bf = S.bt = S.aE = S.nar = S.bol = S.man = S.est = S.charge = S.hi = S.cut = S.top = S.cf = 0; S.bn = []; S.gs = {}; S.ol = 1; S.g3 = S.gk = S.aA = 0; S.gk = -1; S.gq = undefined; S.y0 = S.y; S.aP = 0; burst(35, S, 4); if (mode === 'play') sfx('air'); return; } S.aP = I.act;
    const nar = I.est && I.up && !tube && !S.flo && Math.abs(I.x) < .3, bol = I.est && I.down && !S.flo && !hs;
    if (nar) S.nar += dt; else { if (S.nar > .6) trick('Paseo a la punta', (150 + Math.min(S.nar, 3) * 230) * (rider.cfg.tabla === 2 ? 2 : 1)); S.nar = 0; }
    if (bol) S.bol += dt; else { if (S.bol > .5) trick('Bola', 120 + Math.min(S.bol, 2.5) * 130); S.bol = 0; }
    if (tube && I.act) S.man += dt; else { if (S.man > .5) trick('Mano en la pared', 160 + Math.min(S.man, 3) * 190); S.man = 0; }
    if (I.sp && !S.spP && !S.tr && spec >= .34 && !S.flo) { S.tr = .001; spec -= .34; if (mode === 'play') sfx('tube'); } S.spP = I.sp;
    if (S.tr) { S.tr += dt / .75; if (S.tr >= 1) { S.tr = 0; trick(tube ? 'Trompo en el tubo' : 'Trompo', tube ? 1300 : 650); burst(40, S, 5); } }
    if (cE && !tube && !S.flo && !S.hs && !S.tr && !S.g3 && S.v < 6.7) { S.ct = .001; S.c0 = S.th; S.cs = 0; S.cL = T; if (mode === 'play') sfx('air'); return; }
    if (gE && !tube && !S.flo && !S.hs && !S.tr && !S.g3) { S.g3 = .001; S.g2 = 0; if (mode === 'play') sfx('air'); }
    if (S.g3) { S.g3 += dt / .42; if (S.g3 >= 1) { if (I.gir && !S.g2) { S.g2 = 1; S.g3 = .001; } else { S.g3 = 0; S.sp = Math.max(S.sp * .95, 4); if (!S.g2) S.sw = S.sw ? 0 : 1; trick(S.g2 ? 'Giro 360 en la pared' : 'Giro 180 en la pared', S.g2 ? 560 : 240); burst(40, S, 5); } } }
    if (I.est && S.flo) S.fe += dt;
    if (I.est && !S.flo && !nar && !bol && !hs && !der && !S.cs) S.est += dt; else { if (S.est > .5) trick(tube ? 'Estilo en el tubo' : 'Estilo', (tube ? 220 : 90) + Math.min(S.est, 2.5) * (tube ? 260 : 110)); S.est = 0; }
    const rate = 3 * save.sen * TB.g * (1 - .25 * S.charge) * (der ? 1.4 : 1) * (S.est ? .55 : 1); S.turn += (I.x - S.turn) * Math.min(1, dt * 9);
    if (Math.abs(I.x) > .15) S.th += S.turn * rate * dt; else S.th += (clamp((5 - S.v) * .3, -.5, .5) - S.th) * Math.min(1, dt * 2.6);
    // mantener ← lleva al ángulo de despegue; ↓ + ← permite el corte de regreso
    if (S.th > 1.1 && !I.down) S.th += (1.1 - S.th) * Math.min(1, dt * 14);
    S.th = clamp(S.th, -1.5, 2.6);
    if (I.flo && I.down && !tube && !S.flo && !S.hs && S.v > 3.3 && S.v < 6 && q > -1 && T - S.cG > 2) { S.c3 = .001; S.c0 = S.th; S.cs = 0; S.cG = T; if (mode === 'play') sfx('tube'); return; }
    carva(dt, der, tube);
    const sl = Math.max(0, s.ty), eq = L.c * 1.2 * TB.v * (con('rayo') ? 1.15 : 1), k = 6.4 / (eq * eq);
    let ac = 7.6 * sl * (Math.cos(S.th) > -.2 ? 1 : .3) - 9.8 * s.ty * Math.sin(S.th) * (S.th > 0 ? .62 : 1) - k * S.sp * S.sp - Math.abs(S.turn) * .8;
    if (I.up) ac += 7.5; if (I.down && !cf) ac -= tube ? 7 : 13; if (q > 30) ac -= (q - 30) * .4;
    S.sp = clamp(S.sp + ac * dt, 4, L.c * 2);
    S.x += S.sp * Math.cos(S.th) * dt; let vs = S.sp * Math.sin(S.th);
    S.v += vs / s.len * dt; if (S.t < 9) S.t += dt;
    // flotante sobre la cresta
    if (I.flo && !tube && (S.flo || S.v > 6.2) && S.sp > L.c * .72 && S.flo < 3) { S.flo += dt; S.v += (8.3 - S.v) * Math.min(1, dt * 7); S.th += (0 - S.th) * Math.min(1, dt * 9); S.sp -= 1.1 * dt; S.hi = 0; if (Math.random() < dt * 50) emit(S.x - .5, S.y, S.z, rnd(1, 4), rnd(1, 3), rnd(0, 3), rnd(.4, .9), .7); }
    else if (S.flo) { if (S.flo > .4) trick((S.fe > .4 ? 'Flotante con estilo ' : 'Flotante ') + S.flo.toFixed(1) + ' s', 160 + S.flo * 330 + Math.min(S.fe, 3) * 220); S.flo = S.fe = 0; S.v = 6.7; S.th = -.75; S.hi = 0; burst(40, S, 4); }
    if (S.v < 2.35) { S.v = 2.35; S.th = Math.max(S.th, 0); S.sp -= 5 * dt; }
    S.charge = clamp(S.charge + (I.act ? dt * 1.6 : -dt * 4), 0, 1);
    // tubo
    if (tube) {
      if (!S.tube) { S.tube = 1; S.tubeT = 0; if (mode === 'play') sfx('tube'); } S.tubeT += dt; stats.tube += dt; stats.tmax = Math.max(stats.tmax, S.tubeT); comboT = Math.max(comboT, 1.2);
      S.v = clamp(S.v, 3.3, 6.7); S.th += Math.sin(T * 3.1) * .35 * dt; if (S.v >= 6.7) S.th = Math.min(S.th, .1);
      if (q < -14 - FT && S.safe < 0) return wipe('Te alcanzó la espuma');
    } else if (S.tube) { S.tube = 0; if (S.tubeT > .45) S.exT = 0; if (S.tubeT > .45) { trick('Tubo ' + S.tubeT.toFixed(1) + ' s', (250 + S.tubeT * 420) * (con('agua') ? 2 : 1)); burst(40, S, 4); } }
    // maniobras de labio y corte de regreso
    if (S.v > 6 && S.th > .5) { if (!S.hi) S.hiM = 0; S.hi = 1; S.topT = 0; S.hiM = Math.max(S.hiM, S.th); } S.topT += dt;
    if (S.hi && S.th < -.12 && !tube) { S.hi = 0; if (S.topT < .9) { { const ca = I.der, ve = S.hiM > 1.02; trick(ca ? 'Cola al aire' : I.est ? 'Golpe tendido' : ve ? 'Golpe vertical' : 'Golpe al labio', (ca ? 420 : I.est ? 380 : ve ? 240 : 160) + S.sp * 14); } enlaza(-1); burst(60, S, 6, .55); shake = calm ? 0 : .25; } }
    if (S.topT > 1.2) S.hi = 0;
    if (S.th > 1.9) S.cut = 1; if (S.cut && S.th < .7) { S.cut = 0; trick('Corte de regreso', 420); if (q < 3) trick('Rebote en la espuma', 520); burst(50, S, 5); }
    // despegue
    if (S.v > 7 && !tube && !S.flo) {
      vs = S.sp * Math.sin(S.th);
      if (vs > 4.2) { S.st = 'air'; S.t = 0; S.vy = Math.min(12.5, 1.6 + (vs * .74 + S.charge * 2.8) * TB.a) * (con('viento') ? 1.15 : 1); S.vx = Math.max(S.sp * Math.cos(S.th), L.c * .97); S.rot = 0; S.rv = 0; S.gT = 0; S.gs = {}; S.fl = 0; S.flip = 0; S.bf = S.bt = S.aE = S.nar = S.bol = S.man = S.tr = S.est = S.hs = S.cf = S.ol = S.cg = 0; S.bn = []; S.tub = S.exT < 2.2; S.y0 = S.y; S.g3 = S.aA = 0; S.gk = -1; S.gq = undefined; S.top = 0; S.charge = 0; S.hi = 0; S.cut = 0; burst(50, S, 5); if (mode === 'play') sfx('air'); }
      else { S.v = 7; S.th -= dt * 6; }
    }
    if (S.st === 'face') Object.assign(S, pick());
    if (Math.random() < dt * (20 + 90 * Math.abs(S.turn)) && S.sp > 7) for (let i = 0; i < 6; i++) emit(S.x - Math.cos(S.th) * .8, S.y + .1, S.z, S.sp * .45 + rnd(-1, 1), rnd(1, 3) + Math.abs(S.turn) * 3, rnd(0, 2) + S.turn * 3, i % 3 ? rnd(.06, .16) : rnd(.25, .6), rnd(.3, .8));
  } else if (S.st === 'air') {
    S.t += dt; S.vy -= 13 * dt; S.y += S.vy * dt; S.x += S.vx * dt; const s = surf(q, 5.2); S.z += (s.z + .3 - S.z) * Math.min(1, dt * 1.8); S.top = Math.max(S.top, S.y - S.y0);
    const rem = S.vy / 13 + Math.sqrt(Math.max(0, S.vy * S.vy + 26 * (S.y - s.y))) / 13; // segundos que faltan para caer
    if (gE && rem > .42) { S.gd = I.x < -.3 ? -1 : 1; S.gq = (S.gq === undefined ? Math.round(S.rot / Math.PI) * Math.PI : S.gq) + Math.PI * S.gd; S.gh = 0; }
    if (S.gq !== undefined) { S.gh += dt; const d = S.gq - S.rot; if (I.gir && S.gh > .18 && Math.abs(d) < .6 && rem > .55) S.gq += Math.PI * S.gd; S.rv = 8 * Math.sign(d); if (Math.abs(d) <= 8 * dt) { S.rot = S.gq; S.gq = undefined; S.rv = 0; } else S.rot += S.rv * dt; }
    else { S.rv += (I.x * 6.6 - S.rv) * Math.min(1, dt * 7); S.rot += S.rv * dt; }
    if (I.act && !S.aA) S.gk = (S.gk === undefined ? -1 : S.gk) + 1; S.aA = I.act;
    if (S.gq === undefined && Math.abs(I.x) < .15) { const e = Math.round(S.rot / Math.PI) * Math.PI - S.rot; S.rot += e * Math.min(1, dt * [2, 3.5, 8][save.asis]); }
    if (I.act && S.t > .12) { S.gt = I.flo ? (I.up ? 7 : I.down ? 6 : 3) : I.der ? 4 : I.est ? 5 : I.up ? 1 : I.down ? 2 : [0, 3, 1, 4, 7, 2, 6][Math.max(0, S.gk) % 7]; S.grab = 1; S.gT += dt; S.gs[S.gt] = (S.gs[S.gt] || 0) + dt; } else S.grab = 0;
    if (I.sp && spec >= 1 && !S.fl) { S.fl = I.flo && I.est ? 7 : I.flo ? 4 : I.est ? 5 : I.der ? 6 : I.down ? 2 : I.up ? 3 : 1; spec = 0; if (mode === 'play') { say('¡' + (S.fl === 7 ? FM()[0] : EN[S.fl]) + '!'); sfx('tube'); } }
    if (S.bf && S.bt >= 1 && I.der && !S.dP && S.bn.length < 1) { S.bn.push(S.bf); S.bf = 0; } S.dP = I.der;
    if (I.der && !I.act && !I.sp && !S.bf && S.t > .1 && !S.fl) { S.bf = I.up ? 3 : I.down ? 2 : 1; S.bt = 0; } if (S.bf && S.bt < 1) S.bt = Math.min(1, S.bt + dt / .6);
    if (I.est && !I.act && !S.fl) S.aE += dt;
    if (S.fl && S.flip < 1) S.flip = Math.min(1, S.flip + dt / ED[S.fl]);
    if (S.vy < 0 && S.y <= s.y + .05) land(q);
  } else {
    S.t += dt; S.x += L.c * .5 * dt * Math.max(0, 1 - S.t); if (S.t > .25) S.y = Math.max(.1, S.y - dt * 3); if (S.t > 1.9) { combo = []; spawn(); }
  }
  if (combo.length && S.st === 'face' && !S.tube) { comboT -= dt; if (comboT <= 0) bank(); }
  if (comboLost > 0) comboLost -= dt;
  // espuma de la ola
  const h = L.H / 4.6, w = 1 + L.vie;
  for (let k = 0; k < 3; k++) if (Math.random() < dt * 110) { const a = rnd(-15, -2), e = surf(a, 10); emit(xc + a, Math.max(.2, e.y), e.z + .4, rnd(2, 6), rnd(3, 9) * h, rnd(1, 6), rnd(1.2, 3) * h, rnd(.8, 1.7), 7, .5); emit(xc + a, Math.max(.3, e.y), e.z + .4, rnd(0, 8), rnd(4, 11) * h, rnd(-1, 7), rnd(.1, .3), rnd(.7, 1.4), 9.8, .95); }
  for (let k = 0; k < 4; k++) if (Math.random() < dt * 55 * w) { const a = rnd(-2, 9), e = surf(a, 11), g = k > 1; emit(xc + a, e.y + .1, e.z, rnd(1, 4), rnd(1, 3.5) * w, rnd(-9, -3) * w, g ? rnd(.09, .2) : rnd(.7, 1.9), rnd(.7, 1.6), g ? 7 : 2.4, g ? .9 : .28); }
  for (let k = 0; k < 2; k++) if (Math.random() < dt * 60) { const a = rnd(-9, 0), e = surf(a, 10); emit(xc + a, e.y, e.z, rnd(-1, 2), rnd(-3, 0), rnd(0, 2), rnd(.12, .34), rnd(.4, .9), 9, .9); }
  for (let k = 0; k < 4; k++) if (Math.random() < dt * 60) { const a = rnd(-42, -17), e = surf(a, rnd(4, 9)), g = k > 2; emit(xc + a, e.y, e.z, rnd(2, 7), rnd(3, 8) * h, rnd(0, 5), g ? rnd(.12, .3) : rnd(1.4, 3.4) * h, rnd(.6, 1.4), 8, g ? .9 : .5); }
  for (let k = 0; k < 4; k++) if (Math.random() < dt * 60) { const a = rnd(-24, -5), e = surf(a, rnd(1.6, 2.6)); emit(xc + a, Math.max(.2, e.y), e.z, rnd(1, 6), rnd(3, 8) * h, rnd(-1, 6), rnd(1, 2.6) * h, rnd(.6, 1.3), 8, .5); }
}
function land(q) {
  const n = Math.round(S.rot / Math.PI), err = Math.abs(S.rot - n * Math.PI) * 57.2958;
  S.grab && (S.late = 1); const late = I.act && S.gT > .15 && S.grab;
  if (q < -2.5) return wipe('Caíste detrás del labio');
  if (S.fl && S.flip < .9) return wipe('Mortal incompleto');
  if (S.bf && S.bt < .85) return wipe('La tabla no terminó de girar');
  if (err > 62 * TB.e * (con('tierra') ? 1.7 : 1) * [.75, 1, 1.4][save.asis]) return wipe('Tabla cruzada');
  if (late && err > 30 && !con('tierra')) return wipe('Soltaste tarde');
  const deg = Math.abs(n) * 180, clean = err < 32 * TB.e && !late; stats.air = Math.max(stats.air, S.top); stats.spin = Math.max(stats.spin, deg);
  if (S.fl) { trick(EN[S.fl], EP[S.fl]); activa(); } if (S.bn.length) { trick(BF[S.bn[0]], BP[S.bn[0]]); if (S.bf) trick('Tabla doble', 1100); } if (S.bf) trick(BF[S.bf], BP[S.bf]); if (S.aE > .3) trick('Pose en el aire', 140 + S.aE * 380);
  for (const g in S.gs) if (S.gs[g] > .15) trick(GN[g], 150 + S.gs[g] * 420);
  if (deg) trick('Giro ' + deg, [0, 220, 560, 1000, 1700, 2600, 3600][Math.min(6, Math.abs(n))]); else if (!S.gT && !S.fl && !S.bf) trick(S.ol ? 'Salto en la pared' : 'Aéreo', 90 + S.top * 40);
  if (Object.values(S.gs || {}).filter(x => x > .15).length > 1) trick('Cambio de agarre', 520);
  if (n % 2 && !S.ol) trick('Caída de revés', 160); if (S.tub) trick('Del tubo al aire', 900);
  if (S.gT > .4 && deg >= 360) trick('Giro con agarre', 350 + deg);
  if (clean && (deg || S.fl || S.bf)) trick('Caída limpia', 200);
  if (n % 2) S.sw = S.sw ? 0 : 1; S.rot = 0; S.st = 'face'; S.tube = 0; S.v = 5.2; S.th = -.45; S.turn = 0; S.ct = S.g3 = 0; S.gq = undefined; S.grab = 0; S.flip = 0; S.fl = 0; S.safe = .8; S.t = 0; S.cae = 1; S.flo = S.der = S.est = S.sl = S.nar = S.bol = S.tr = S.man = S.bf = S.bt = S.aE = S.fe = S.ol = S.hs = S.cf = S.cg = S.td = S.cs = S.c3 = S.cm = 0; S.tub = 0; S.spP = 1; S.bn = []; S.aP = 0; S.exT = 9; rider.golpe(clean ? 5 : 8);
  S.sp = Math.max(L.c * (clean ? 1.3 : .95), S.vx); burst(70, S, 5, .6); shake = calm ? 0 : .35; if (mode === 'play') { sfx('land'); if (!clean) say('Caída justa'); }
}

/* ---------- Piloto automático del menú ---------- */
const bot = { plan: 'pump', t: 0, n: 0 };
function drive(o, dt) {
  const q = S.x - xc; o.x = o.up = o.cut = o.gir = o.down = o.act = o.sp = o.flo = o.der = o.est = 0; bot.t += dt;
  if (S.st === 'air') { const goal = bot.n % 3 === 1 ? Math.PI : 2 * Math.PI, rem = S.vy / 13 + Math.sqrt(Math.max(0, S.vy * S.vy + 26 * (S.y - surf(q, 5.2).y))) / 13; if (S.rot < goal - .55 && rem > .3) o.x = 1; else if (rem > .5 && bot.n % 2) o.act = 1; if (spec >= 1 && rem > 1) o.sp = 1; bot.plan = 'pump'; bot.t = 0; return; }
  if (S.st === 'wipe') { bot.plan = 'pump'; bot.t = 0; return; }
  if (bot.plan === 'pump') { o.up = 1; if (bot.t > 1.3 && q > 4) { bot.n++; bot.plan = bot.n % 3 === 0 ? 'tube' : 'down'; bot.t = 0; } }
  else if (bot.plan === 'tube') { if (q > -5 && bot.t < 6) o.down = q > -3 ? 1 : 0; else { o.up = 1; if (q > 5) { bot.plan = 'down'; bot.t = 0; } } if (bot.t > 7) o.up = 1; }
  else if (bot.plan === 'down') { o.up = 1; o.act = 1; if (S.v > 3.5) o.x = S.th > -.8 ? -1 : 0; else { bot.plan = 'up'; bot.t = 0; } if (bot.t > 2) bot.plan = 'up'; }
  else { o.up = 1; o.act = 1; o.x = S.th < 1 ? 1 : 0; if (o.x === 0) o.x = .16; if (o.x) o.x = Math.max(o.x, S.th < 1 ? 1 : .16); if (bot.t > 2.5) { bot.plan = 'pump'; bot.t = 0; } }
}

/* ---------- Dibujo por cuadro ---------- */
const basis = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), M = new THREE.Matrix4(), camP = v3(-1e4, 0, 0), camL = v3(0, 0, 0); let tc = 0;
function draw(dt) {
  U.t.value += dt; U.xc.value = xc; mar.sea.position.x = xc; if (ed) return estudio(dt);
  const q = S.x - xc, s = surf(q, S.st === 'air' ? 5.2 : S.v), n = v3(0, -s.tz, s.ty), up = v3(0, s.ty, s.tz);
  if (n.y < 0 && n.z < 0) n.negate();
  let F, N;
  if (S.st === 'air') { F = v3(1, clamp(S.vy * .035, -.4, .5), -.05).normalize(); N = v3(0, 1, .18); }
  else { F = v3(Math.cos(S.th), 0, 0).addScaledVector(up, Math.sin(S.th)); N = n.clone(); const rt = v3(0, 0, 0).crossVectors(F, N); N.addScaledVector(rt, -S.turn * (.42 + .3 * Math.min(1, S.cs ? S.ca * 2.4 : S.c3 ? 1 : 0))).normalize(); }
  const Z = v3(0, 0, 0).crossVectors(F, N).normalize(); N.crossVectors(Z, F).normalize(); M.makeBasis(F, N, Z); qa.setFromRotationMatrix(M);
  basis.slerp(qa, 1 - Math.exp(-dt * (S.st === 'air' ? 5 : 14))); man.quaternion.copy(basis);
  man.quaternion.multiply(qb.setFromAxisAngle(Y, S.rot + (S.sw ? Math.PI : 0)));
  if (S.st === 'face' && Math.abs(S.sl) > .01) man.quaternion.multiply(qb.setFromAxisAngle(Y, S.sl * .75));
  if (S.flip) man.quaternion.multiply(qb.setFromAxisAngle(v3(...(S.fl === 7 ? FM()[1] : EA[S.fl])).normalize(), ss(0, 1, S.flip) * Math.PI * 2 * (S.fl === 7 ? FM()[2] : EV[S.fl]) * (S.sw ? -1 : 1)));
  if (S.g3) man.quaternion.multiply(qb.setFromAxisAngle(Y, (S.g2 + ss(0, 1, S.g3)) * Math.PI));
  if (S.st === 'face' && (S.fr > .02 || S.ac > .02) && !S.cf) man.quaternion.multiply(qb.setFromAxisAngle(v3(0, 0, 1), (S.fr * .2 - S.ac * .05) * (S.sw ? -1 : 1))); // pisar la cola levanta la punta
  if (S.cf) man.quaternion.multiply(qb.setFromAxisAngle(v3(0, 0, 1), Math.min(1, S.cf * 5) * .3 * (S.sw ? -1 : 1)));
  if (S.cg) man.quaternion.multiply(qb.setFromAxisAngle(Y, S.cg * Math.PI));
  if (S.tr) man.quaternion.multiply(qb.setFromAxisAngle(Y, ss(0, 1, S.tr) * Math.PI * 2));
  if (S.st !== 'wipe') { const k = S.st === 'air' && S.bf && S.bt < 1 ? S.bt : 0, e = ss(0, 1, k) * Math.PI * 2; rider.board.position.y = -.34 * Math.sin(Math.PI * k); rider.board.rotation.set(S.bf < 3 ? e * (S.bf === 2 ? -1 : 1) : 0, S.bf === 3 ? e : 0, 0); }
  if (S.st === 'wipe') { const w = S.t; man.quaternion.multiply(qb.setFromEuler(new THREE.Euler(w * 5, w * 3, w * 6))); rider.board.position.set(-w * 1.5, w * 2.6 - w * w * 2, w * 1.9); rider.board.rotation.set(w * 4, w * 5, w * 3); if (w > .95) man.visible = false; }
  man.position.set(S.x, S.y, S.z).addScaledVector(n, S.st === 'face' ? .045 : 0); setPose(dt);
  // estela
  if (cine.on && !cine.av && trail.length > 1) trail.shift(); dist += S.sp * dt; if (S.st === 'face') { trail.unshift({ x: S.x - Math.cos(S.th) * .7, v: S.v, w: .17 + Math.abs(S.turn) * .34 + Math.abs(S.sl) * .5, d: dist }); } else trail.unshift({ x: S.x, v: S.v, w: 0, d: dist });
  if (trail.length > NT) trail.length = NT;
  for (let i = 0; i < NT; i++) {
    const p = trail[Math.min(i, trail.length - 1)]; if (i < trail.length) { p.v = Math.min(9.4, p.v + dt * .55); p.w += p.w ? dt * .45 : 0; }
    const e = surf(p.x - xc, p.v), ny = -e.tz, nz = e.ty, k = p.w ? (1 - i / NT) : 0, w = p.w;
    tp.set([p.x, e.y - e.ty * w + ny * .05, e.z - e.tz * w + nz * .05, p.x, e.y + e.ty * w + ny * .05, e.z + e.tz * w + nz * .05], i * 6); ta[i * 2] = ta[i * 2 + 1] = k * .95 * (i ? 1 : .3); tu[i * 4] = -1; tu[i * 4 + 2] = 1; tu[i * 4 + 1] = tu[i * 4 + 3] = p.d;
  }
  mar.estela(); mar.parts(dt);
  // cámara
  // la cámara corta al interior del tubo y sale por la boca, sin cruzar el labio
  const den = S.st === 'face' && (S.tube && S.tubeT > .22 || S.den && q < 5.2); if (den && tc < .5 || !den && S.den && S.st !== 'face') { tc = den ? 1 : 0; camP.x = -1e4; } S.den = den; tc += ((den ? 1 : 0) - tc) * (1 - Math.exp(-dt * 4)); const h = L.H, por = innerWidth < innerHeight ? 1.25 : 1;
  const ax = S.st === 'air' ? 1 : 0, cm = save.cam, out = cm === 1 ? v3(S.x - 6.6 * por, Math.max(1.5, S.y * .55 + h * .36 + .7 + ax * .5), Math.max(S.z, 0) * .45 + h * 1.12 + 2.2 * por)
    : cm === 2 ? v3(S.x + 1.5, Math.max(1.3, S.y * .6 + h * .2 + .5), Math.max(S.z, 0) + h * .55 + 3 * por) : v3(S.x - 3.3 * por, Math.max(1.3, S.y * .8 + h * .13 + .75 + ax * .2), Math.max(S.z, 0) * .8 + h * .45 + 1.5 * por);
  out.z = Math.max(out.z, lerp(0, h * 2.05 + 1.4, ss(5, -1, out.x - xc))); // fuera de la cortina del labio
  if (S.st === 'wipe') { out.y += 1.4; out.z += 3; out.x += 1.5; }
  if (mode === 'menu') out.set(S.x + 3.2, S.y * .5 + 1.1, Math.max(S.z, 0) * .6 + h * 1.05 + 2.6);
  const cq = Math.max(q - 4.3, -14.6 - Math.max(0, FT)), ins = v3(xc + cq, h * .4, h * .74), want = out.lerp(ins, mode === 'menu' ? 0 : tc), look = v3(S.x + lerp([por > 1 ? 1.7 : 2.5, por > 1 ? 3 : 4.4, .2, 1.7][cm], 5, tc), lerp(S.y + .5 - ax * (cm === 2 ? 1.2 : .3), h * .36, tc), lerp(S.z + (por > 1 ? -.3 : [.7, 1.5, -.4, 0][cm]), h * .62, tc));
  if (mode === 'menu') look.set(S.x - (innerWidth > 800 ? 2.7 : 0), S.y * .6 + (innerWidth > 800 ? 1 : -.4), S.z * .5);
  if (camP.x < -9e3) { camP.copy(want); camL.copy(look); }
  camP.x += S.lx === undefined ? 0 : clamp(S.x - S.lx, -1, 60); camL.x += S.lx === undefined ? 0 : clamp(S.x - S.lx, -1, 60); S.lx = S.x;
  camP.lerp(want, 1 - Math.exp(-dt * 6)); camL.lerp(look, 1 - Math.exp(-dt * 8)); cam.position.copy(camP);
  shake = Math.max(0, shake - dt * 2); if (shake) cam.position.add(v3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(shake * .14));
  cam.fov = lerp(por > 1 ? 70 : 56, 80, tc) + clamp((S.sp - L.c) * 1.2, 0, 13) * (1 - tc); cam.updateProjectionMatrix(); cam.lookAt(camL);
  { const pp = cm === 3 && mode === 'play' && S.st !== 'wipe'; rider.head.visible = !pp; if (pp) { const hp = v3(0, .1, 0).add(rider.R.head.h).applyMatrix4(rider.bones[5].matrixWorld).applyQuaternion(man.quaternion).add(man.position); cam.position.copy(hp).add(v3(.12, .12, .05)); cam.fov = 84; cam.updateProjectionMatrix(); cam.lookAt(hp.x + 6, hp.y - .5 + S.th * 1.6, hp.z + .5 - S.turn * .8); } }
  if (cine.on) cineCam(dt); efectos(dt);
  mar.sky.position.copy(cam.position); costa.mover(cam.position.x);
  dl.position.copy(U.sun.value).multiplyScalar(30).add(man.position); dl.position.z += 26; dl.target.position.copy(man.position);
  mar.sombra(dl); post(scene, cam);
}

/* ---------- Repetición: guarda los últimos 11 segundos y los reproduce con cámaras de cine ---------- */
const rec = []; let mejor = null, recT = 0;
function graba(dt) { rec.push({ dt, S: { ...S }, I: { ...I }, xc, T, em: ems, ev: evs, fu: furia ? furia.t : S.fl ? tipoP() : '' }); ems = []; evs = []; recT = 0; for (let i = rec.length - 1; i >= 0; i--) if ((recT += rec[i].dt) > 11) { rec.splice(0, i); break; } }
const cine = { on: 0, fu: '', av: 1, t: 0, dur: 0, pau: 0, vel: .5, cam: 0, a: .7, h: .16, d: 7.5, k: -1, corte: 1 }, CC = ['Automática', 'Dron', 'A ras de agua', 'Detrás', 'Libre'], CV = [.25, .5, 1], LS = ['x', 'y', 'z', 'th', 'rot', 'turn', 'v', 'sp', 'flip', 'bt', 't', 'ct', 'c3', 'g3', 'hs', 'sl', 'tr', 'cg', 'ac', 'fr'];
function abreCine(F, tit) {
  if (!F || F.length < 20) return; cine.g = { S, xc, T, I: { ...I }, mode, trail, dist, furia, bv: boya.g.visible }; boya.g.visible = false; cine.F = F; cine.dur = F.reduce((a, f) => a + f.dt, 0) - F[F.length - 1].dt; Object.assign(cine, { on: 1, t: 0, pau: 0, vel: .5, cam: 0, i: 0, acu: 0 }); mode = 'cine'; furia = null; rebobina();
  $('over').hidden = $('hud').hidden = true; $('cine').hidden = false; $('ctit').textContent = tit; pinta(); $('cp').focus({ preventScroll: true });
}
function rebobina() { mar.limpiar(); poder.limpiar(); trail = []; camP.x = -1e4; cine.i = 0; cine.acu = 0; cine.corte = 1; S = { ...cine.F[0].S, lx: undefined }; xc = cine.F[0].xc; man.visible = true; }
function cierraCine() { const g = cine.g; cine.on = 0; $('cine').hidden = true; $('foto').hidden = true; mar.limpiar(); poder.limpiar(); S = g.S; xc = g.xc; T = g.T; mode = g.mode; trail = g.trail; dist = g.dist; furia = g.furia; Object.assign(I, g.I); boya.g.visible = g.bv; camP.x = -1e4; S.lx = undefined; man.visible = S.st !== 'wipe' || S.t < .95; $('over').hidden = $('hud').hidden = false; $('b1').focus(); }
function pasoCine(dt) {
  const F = cine.F, d = cine.pau ? 0 : dt * cine.vel; cine.t += d; if (cine.t >= cine.dur) { cine.t = 0; rebobina(); }
  const i0 = cine.i; while (cine.i < F.length - 2 && cine.acu + F[cine.i].dt <= cine.t) { cine.acu += F[cine.i].dt; cine.i++; const f = F[cine.i]; for (const e of f.em) mar.emit(...e); for (const e of f.ev) poder.estalla(e, f.S, L.H); if (f.S.cae && !F[cine.i - 1].S.cae) rider.golpe(5); }
  cine.av = cine.i !== i0; const a = F[cine.i], b = F[cine.i + 1], u = clamp((cine.t - cine.acu) / a.dt, 0, 1), lx = S.lx; S = { ...a.S, lx }; if (a.S.st === b.S.st) for (const k of LS) { const q = b.S[k] - a.S[k]; if (Math.abs(q) < (k === 'x' ? 3 : k === 't' ? .2 : .8)) S[k] = a.S[k] + q * u; } xc = lerp(a.xc, b.xc, u); T = a.T; cine.fu = a.fu; Object.assign(I, a.I); man.visible = S.st !== 'wipe' || S.t < .95; rider.body.visible = true;
  draw(cine.pau ? .0001 : Math.max(d, .0001)); if (!cine.arr) $('cr').value = cine.t / cine.dur * 1000;
}
function salta(k) { const f = clamp(k, 0, .999) * cine.dur; rebobina(); cine.t = f; while (cine.i < cine.F.length - 2 && cine.acu + cine.F[cine.i].dt <= f) { cine.acu += cine.F[cine.i].dt; cine.i++; const g = cine.F[cine.i]; if (f - cine.acu < .5) for (const e of g.em) mar.emit(...e); } S = { ...cine.F[cine.i].S, lx: undefined }; }
const cP = v3(0, 0, 0), cL = v3(0, 0, 0);
function cineCam(dt) {
  const h = L.H, por = innerWidth < innerHeight ? 1.5 : 1, P = man.position, tramo = Math.floor(cine.t / 3.4) % 2, k = cine.cam ? cine.cam : S.tube && S.tubeT > .2 ? 5 : S.st === 'air' ? 2 : tramo ? 1 : 3, W = v3(0, 0, 0), t = cine.t;
  if (k === 1) W.set(P.x + 6.4 - t * .25, P.y * .5 + h * .55 + 1.6, Math.max(P.z, 0) + 6.6 * por); else if (k === 2) W.set(P.x + 4.4, 1.15 + h * .06, Math.max(P.z, 0) + 3.4 * por + h * .4); else if (k === 3) W.set(P.x - 4.6 * por, P.y * .8 + 1.5, Math.max(P.z, 0) + h * .42 + 2 * por);
  else if (k === 5) W.set(P.x + 5.4, h * .34, h * .66); else { const d = cine.d * por; W.set(P.x + Math.sin(cine.a) * Math.cos(cine.h) * d, P.y + .5 + Math.sin(cine.h) * d, P.z + Math.cos(cine.a) * Math.cos(cine.h) * d); }
  if (k !== 5) { const q = W.x - xc; W.z = Math.max(W.z, lerp(h * .5, h * 2.05 + 1.4, ss(5, -1, q))); } W.y = Math.max(W.y, .7);
  const M2 = v3(P.x + (k === 3 ? .8 : 0), P.y + (S.st === 'wipe' ? -.1 : k === 4 || k === 5 ? .4 : .25), P.z), dx = cine.px === undefined ? 0 : clamp(P.x - cine.px, -1, 60); if (cine.corte || k !== cine.k) { cP.copy(W); cL.copy(M2); cine.corte = 0; } else { cP.x += dx; cL.x += dx; const e = 1 - Math.exp(-Math.max(dt / (cine.pau ? .01 : cine.vel), .001) * 5); cP.lerp(W, cine.cam === 4 ? 1 : e); cL.lerp(M2, 1 - (1 - e) ** 2); } cine.px = P.x; cine.k = k;
  cam.position.copy(cP); cam.fov = k === 5 ? 58 : 40; cam.updateProjectionMatrix(); cam.lookAt(cL); rider.head.visible = true;
}
function pinta() { $('cp').textContent = cine.pau ? 'Seguir' : 'Pausa'; $('cc').textContent = 'Cámara: ' + CC[cine.cam]; $('cv').textContent = 'Velocidad: ' + { .25: '1/4', .5: '1/2', 1: 'normal' }[cine.vel]; }
function foto() { draw(.0001); const a = R.domElement, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = a.width; c.height = a.height; if (L.m === 1) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(a, 0, 0); const u = c.toDataURL('image/jpeg', .94); $('fi').src = u; $('fd').href = u; $('fd').textContent = 'Guardar foto'; $('foto').hidden = false; cine.pau = 1; pinta(); vida.fot++; store(); trofeos(); $('fx').focus(); }
$('cp').onclick = () => { cine.pau = !cine.pau; pinta(); }; $('cc').onclick = () => { cine.cam = (cine.cam + 1) % 5; pinta(); }; $('cv').onclick = () => { cine.vel = CV[(CV.indexOf(cine.vel) + 1) % 3]; pinta(); }; $('cf').onclick = foto; $('cx').onclick = cierraCine; $('fx').onclick = () => { $('foto').hidden = true; $('cf').focus(); };
let baja = null; if (window.claude && claude.use) claude.use('downloads').then(d => baja = d, () => 0);
$('fd').onclick = e => { if (!baja) return; e.preventDefault(); const b = atob($('fd').href.split(',')[1]), u = Uint8Array.from(b, c => c.charCodeAt(0)), t = m => $('fd').textContent = m; baja.save({ filename: 'rompiente.jpg', data: new Blob([u], { type: 'image/jpeg' }) }).then(() => t('Foto guardada'), x => t(x && x.code === 'declined' ? 'Guardar foto' : 'No se pudo guardar')); };
$('cr').addEventListener('input', e => { cine.arr = 1; salta(e.target.value / 1000); }); $('cr').addEventListener('change', () => cine.arr = 0); $('b4').onclick = () => mode === 'pause' ? abreCine(rec.slice(), 'Repetición') : mejor && abreCine(mejor.F, 'Tu mejor momento: ' + fmt(mejor.t));
{ let px = null, py = 0; const c = $('c'); c.addEventListener('pointerdown', e => { if (cine.on) { px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); } }); c.addEventListener('pointermove', e => { if (!cine.on || px === null) return; if (cine.cam !== 4) { cine.cam = 4; pinta(); } cine.a = clamp(cine.a - (e.clientX - px) * .007 * (L.m === 1 ? -1 : 1), -1.5, 1.5); cine.h = clamp(cine.h + (e.clientY - py) * .005, -.05, 1.2); px = e.clientX; py = e.clientY; }); addEventListener('pointerup', () => px = null); c.addEventListener('wheel', e => { if (cine.on) { cine.cam = 4; pinta(); cine.d = clamp(cine.d * (1 + e.deltaY * .001), 3, 16); } }, { passive: true }); }

/* ---------- Taller: vista del surfista ---------- */
const est = new THREE.Scene(), giro = { a: .5, h: .12, d: 5.2, v: 0 }; let ed = 0;
{ const f = new THREE.Mesh(new THREE.CircleGeometry(120, 64), new THREE.MeshStandardMaterial({ color: 0x8f7752, roughness: .95, bumpMap: (t => (t.needsUpdate = true, t.repeat.set(70, 70), t))(U.wt.value.clone()), bumpScale: .01 })); f.rotation.x = -Math.PI / 2; f.position.y = -.42; f.receiveShadow = true;
  const l = new THREE.DirectionalLight(0xfff0dc, 2.1); l.position.set(3, 6, 5); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -2.4; c.right = c.top = 2.4; c.far = 20; l.shadow.normalBias = .015; l.shadow.bias = -.0006; const s = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), mar.skyMat); est.add(f, l, s); }
function estudio(dt) {
  est.environment = mar.envTex(); if (man.parent !== est) est.add(man); man.visible = true; const tb = ed === 'tabla'; giro.v *= Math.exp(-dt * 3); giro.a += giro.v * dt + (giro.v ? 0 : 0);
  man.position.set(0, tb ? .55 : 0, 0); man.quaternion.setFromEuler(new THREE.Euler(tb ? Math.PI / 2.4 : 0, 0, tb ? 0 : 0)); rider.body.visible = !tb; rider.board.position.set(0, 0, 0); rider.board.rotation.set(0, tb ? 0 : 0, 0);
  rider.pose({ dx: 1, ws: -1, up: v3(0, 1, 0), c: .4 + Math.sin(U.t.value * .9) * .12, l: Math.sin(U.t.value * .6) * .3, spin: 0 }, dt);
  const w = innerWidth > 800, d = tb ? 3.9 * Math.max(1, rider.S.L / 2) : giro.d * (w ? 1 : 1.5); cam.fov = 34; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
  cam.position.set(Math.sin(giro.a) * Math.cos(giro.h) * d, (tb ? .55 : .75) + Math.sin(giro.h) * d, Math.cos(giro.a) * Math.cos(giro.h) * d); cam.lookAt(0, tb ? .55 : .75, 0);
  if (w) cam.setViewOffset(innerWidth, innerHeight, -innerWidth * .19, 0, innerWidth, innerHeight); else cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .24, innerWidth, innerHeight); post(est, cam); cam.clearViewOffset();
}
{ let px = null, py = 0; const c = $('c'); c.addEventListener('pointerdown', e => { if (ed) { px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); } }); c.addEventListener('pointermove', e => { if (ed && px !== null) { giro.a -= (e.clientX - px) * .009; giro.v = -(e.clientX - px) * .35; giro.h = clamp(giro.h + (e.clientY - py) * .005, -.05, 1.1); px = e.clientX; py = e.clientY; } }); addEventListener('pointerup', () => px = null); c.addEventListener('wheel', e => { if (ed) giro.d = clamp(giro.d * (1 + e.deltaY * .001), 2.2, 8); }, { passive: true }); }

/* ---------- Sonido ---------- */
let AC = null, master, busM, busF, out0, seaG, seaF, mute = false, nextN = 0, beat = 0;
function audio() {
  if (AC) { AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = mute ? 0 : .8; master.connect(AC.destination); busM = AC.createGain(); busF = AC.createGain(); busM.connect(master); busF.connect(master); vol(); out0 = busF;
    const b = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; audio.nb = b;
    const s = AC.createBufferSource(); s.buffer = b; s.loop = true; seaF = AC.createBiquadFilter(); seaF.type = 'lowpass'; seaF.frequency.value = 900; seaG = AC.createGain(); seaG.gain.value = .12; s.connect(seaF).connect(seaG).connect(busF); s.start(); nextN = AC.currentTime + .1;
  } catch (e) { AC = null; }
}
const vol = () => { if (AC && busM) { busM.gain.value = save.mus; busF.gain.value = save.fx; } };
function tone(f, t, d, g, type = 'triangle', f2) { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(out0); o.start(t); o.stop(t + d); }
function hiss(t, d, g, f, type = 'bandpass') { const s = AC.createBufferSource(), k = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = audio.nb; k.type = type; k.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(k).connect(a).connect(out0); s.start(t, Math.random()); s.stop(t + d); }
const vibra = (d, f) => { if (save.vib) try { const p = [...navigator.getGamepads()].find(Boolean), v = p && p.vibrationActuator; if (v) v.playEffect('dual-rumble', { duration: d, strongMagnitude: f, weakMagnitude: f * .6 }); else if (document.body.classList.contains('touch') && navigator.vibrate) navigator.vibrate(d * f); } catch (e) {} };
function sfx(k) { if (k === 'land') vibra(140, .6); if (k === 'wipe') vibra(420, 1); if (!AC) return; const t = AC.currentTime;
  if (k === 'trick') { tone(660, t, .12, .08); tone(990, t + .06, .16, .07); } if (k === 'bank') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .06, .25, .08));
  if (k === 'wipe') { hiss(t, 1.4, .7, 500, 'lowpass'); tone(170, t, .5, .2, 'sine', 45); } if (k === 'land') hiss(t, .5, .45, 1100); if (k === 'air') hiss(t, .6, .25, 2400); if (k === 'tube') tone(220, t, .7, .08, 'sine', 640);
  if (k === 'poder') { tone(110, t, .9, .22, 'sine', 440); tone(220, t + .1, .8, .06, 'sawtooth', 880); hiss(t, .9, .25, 3000); }
  if (k === 'rayo') { hiss(t, .25, .7, 5200); hiss(t + .08, 1.6, .5, 160, 'lowpass'); } if (k === 'trueno') { const q = t + rnd(.5, 1.4); hiss(q, 3, .75, 130, 'lowpass'); hiss(q + .35, 2.6, .5, 90, 'lowpass'); }
  if (k === 'fuego') { hiss(t, 1.2, .5, 700); hiss(t + .15, 1.3, .3, 1400); } if (k === 'agua') for (let i = 0; i < 7; i++) tone(rnd(300, 900), t + i * .07, .16, .05, 'sine', rnd(900, 1600)); if (k === 'tierra') { tone(70, t, 1.1, .5, 'sine', 32); hiss(t, .8, .5, 220, 'lowpass'); }
  if (k === 'viento') { hiss(t, 1.4, .4, 900); hiss(t + .3, 1.2, .35, 1800); } if (k === 'luz') [523, 784, 1047, 1568].forEach((f, i) => tone(f, t + i * .05, 1.2, .05, 'sine')); if (k === 'sombra') { tone(330, t, 1.2, .12, 'sine', 60); tone(311, t, 1.2, .1, 'sine', 56); }
  if (k === 'publico') for (let i = 0; i < 9; i++) { hiss(t + i * .05, 1.5, .05, rnd(700, 1900)); tone(rnd(260, 520), t + rnd(0, .3), rnd(.5, 1.1), .012, 'sawtooth', rnd(420, 800)); } if (k === 'gaviota') { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) tone(rnd(1500, 1700), t + i * .26, .2, .018, 'sawtooth', 980); } if (k === 'trofeo') [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .09, .5, .09)); }
let MU = null; const music = () => { if (!AC || AC.state !== 'running' || !save.mus) return; if (!MU) MU = MUSICA.crear(AC, busM); MU.elige(L.pal, save.tema); MU.hasta(AC.currentTime + .2); };
// dentro del tubo los efectos suenan con eco y el mar se apaga
let ecG = null; const eco = () => { if (!AC || !busF) return; if (!ecG) { const d = AC.createDelay(.5), g = AC.createGain(), k = AC.createBiquadFilter(); ecG = AC.createGain(); ecG.gain.value = 0; d.delayTime.value = .085; g.gain.value = .55; k.type = 'lowpass'; k.frequency.value = 1500; busF.connect(ecG); ecG.connect(d); d.connect(k); k.connect(g); g.connect(d); k.connect(master); } ecG.gain.setTargetAtTime(S.tube && mode === 'play' ? .7 : 0, AC.currentTime, .12); if (mode === 'play' && L.pal !== 'Tormenta' && Math.random() < .0016) sfx('gaviota'); };

/* ---------- Pantallas ---------- */
const fmt = n => Math.round(n).toLocaleString('es-PE'); let msgT = 0;
const say = t => { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = 1.3; };
const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const cb = $('combo').children;
function hud(dt) {
  msgT -= dt; if (msgT < 0) $('msg').style.opacity = 0;
  put($('score'), fmt(score)); put($('goal'), J.tipo !== 'manga' ? rotulo() : score >= L.goal ? 'Meta cumplida' : 'Meta: ' + fmt(L.goal)); const s = Math.max(0, Math.ceil(tl)); put($('time'), !J.t ? '' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); $('time').className = J.t && s <= 10 ? 'low' : '';
  put($('spd'), Math.round(S.sp * 3.6) + ' km/h'); $('meter').firstElementChild.style.width = (furia ? furia.q / PODERES.DURA : spec) * 100 + '%'; $('meter').className = furia ? 'fu' : spec >= 1 ? 'full' : ''; if (furia) $('meter').style.setProperty('--fu', `linear-gradient(90deg,${PODERES[furia.t].b},${PODERES[furia.t].a})`); put($('mlab'), furia ? PODERES[furia.t].n + ': ' + PODERES[furia.t].d : spec >= 1 ? 'Especial listo: ' + tecla('sp') + ' en el aire' : 'Especial');
  if ($('lat').innerHTML !== latH) $('lat').innerHTML = latH;
  const lost = comboLost > 0; $('combo').className = lost ? 'lost' : '';
  let a = '', b = '';
  if (S.tube && S.tubeT > .3) { a = 'Tubo ' + S.tubeT.toFixed(1) + ' s'; }
  else if (S.flo > .2) a = 'Flotante ' + S.flo.toFixed(1) + ' s';
  else if (S.tr) a = 'Trompo';
  else if (S.hs > .2) a = 'Parado de manos';
  else if (S.cf > .2) a = 'Cola firme';
  else if (S.nar > .2) a = 'Paseo a la punta';
  else if (S.bol > .2) a = 'Bola';
  else if (S.der > .15) a = 'Derrape';
  else if (S.est > .3) a = 'Estilo';
  else if (S.st === 'air') { const d = Math.floor((Math.abs(S.rot) * 57.3 + 20) / 180) * 180; a = [S.fl ? S.fl === 7 ? FM()[0] : EN[S.fl] : '', S.bf ? BF[S.bf] : '', d ? 'Giro ' + d : '', S.grab ? GN[S.gt] : ''].filter(Boolean).join(' + '); }
  if (combo.length) { b = combo.slice(-4).map(c => c.n).join(' + '); if (!a) a = fmt(comboSum()) + ' × ' + String(comboMul()); }
  else if (!a && S.st === 'face' && S.x - xc > 30) b = 'Te alejaste del pico: frena';
  put(cb[0], a); put(cb[1], b);
}
function menu() {
  salirEd(); J = { tipo: 'manga', t: HEAT }; if (alt) { alt = 0; rider.set(save.r); TB = Surfista.TABLA[rider.cfg.tabla]; } $('modos').hidden = true; boya.g.visible = false; start(Math.min(save.un - 1, 3), 'menu'); $('menu').hidden = false; $('over').hidden = $('hud').hidden = $('mini').hidden = true; $('mini').hidden = true; $('pad').className = '';
  const u = Math.min(save.un - 1, 3), bur = ([c, s, m, a], y) => `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="${c}"/><circle cx="50" cy="${y}" r="15" fill="${s}"/><path fill="${m}" d="M0 46C16 26 34 34 44 48S66 60 80 48V80H0Z"/><path fill="${a}" d="M0 60C18 46 32 56 46 64S68 70 80 62V80H0Z"/></svg>`, CB = [['#ffc79a', '#fff4dc', '#2a9d96', '#0f6a70'], ['#7fd0ea', '#ffe08a', '#18a7a5', '#0b6f86'], ['#e8557a', '#ffd978', '#7a3b78', '#45265c'], ['#8fa3a6', '#dfe6e2', '#3f706e', '#23484c'], ['#ffb13b', '#fff4dc', '#ff7a4d', '#d8436b']];
  $('go7').className = save.esc || save.best[0] ? '' : 'nu'; $('ya').innerHTML = `A surfear<small>${LV[u].n}, ${LV[u].H} m</small>`; $('como').hidden = true; $('go6').setAttribute('aria-expanded', 'false');
  $('lv').innerHTML = LV.slice(0, 4).map((l, i) => `<button data-i="${i}" class="${i === u ? 'next' : ''}" ${i >= save.un ? 'disabled' : ''}>${bur(CB[i], [36, 20, 38, 22][i])}${l.n}<small>${i >= save.un ? 'Cerrada' : save.best[i] ? 'Récord ' + fmt(save.best[i]) : 'Meta ' + fmt(l.goal)}</small></button>`).join('') + `<button data-i="libre">${bur(CB[4], 26)}Ola libre<small>A tu medida</small></button>`;
}
function play(i, o = { tipo: i === 4 ? 'libre' : 'manga', t: i === 4 ? 0 : HEAT }) { J = o; Object.assign(J, { nb: 0, notas: [], hechos: new Set(), ok: null, nt: 0 }); prepara(); salirEd(); $('modos').hidden = true; audio(); start(i, 'play'); boya.on = 0; boya.w = 2; latH = lateral(); for (const k in I) I[k] = 0; $('menu').hidden = $('over').hidden = true; $('hud').hidden = $('mini').hidden = false; $('pad').className = 'play'; document.activeElement && document.activeElement.blur(); say(J.titulo || LV[i].n); }
function over(p) {
  $('over').hidden = false; $('mini').hidden = true; $('pad').className = '';
  if (p) { mode = 'pause'; $('ot').textContent = 'Pausa'; acc2 = () => play(lvl, J); $('res').textContent = LV[lvl].n + ': ' + fmt(score) + ' puntos'; $('b1').textContent = 'Seguir'; $('b2').textContent = 'Reiniciar'; }
  else {
    bank(); mode = 'end'; vida.man++; vida.per[rider.cfg.per] = 1; if (J.tipo === 'playa') vida.ola[L.n] = 1; vida.lim += stats.wipes ? 0 : 1; setTimeout(trofeos, 0); if (J.tipo === 'libre') return menu(); $('b4').hidden = !mejor || mejor.F.length < 60; $('b4').textContent = 'Tu mejor momento'; if (J.tipo !== 'manga') return fin(); acc2 = () => play(lvl); const ok = score >= L.goal, rec = score > save.best[lvl]; if (rec) save.best[lvl] = score; if (ok) save.un = Math.max(save.un, Math.min(4, lvl + 2)); store();
    $('ot').textContent = ok ? (lvl === 3 ? 'Campeonato completo' : 'Meta cumplida') : 'Faltaron ' + fmt(L.goal - score) + ' puntos';
    $('res').innerHTML = [`<b style="font-size:34px">${fmt(score)} puntos${rec ? ', récord' : ''}</b>`, `Mejor combo: ${fmt(stats.combo)}`, `Tiempo en tubo: ${stats.tube.toFixed(1)} s`, `Aéreo más alto: ${stats.air.toFixed(1)} m`, `Mayor giro: ${stats.spin}°`, `Caídas: ${stats.wipes}`].map(x => `<span>${x}</span>`).join('');
    const nx = ok && lvl < 3; acc1 = () => play(nx ? lvl + 1 : lvl); $('b1').textContent = nx ? 'Siguiente: ' + LV[lvl + 1].n : 'Repetir'; $('b2').textContent = 'Repetir'; $('b2').hidden = !nx;
  }
  $('b4').hidden = p ? rec.length < 60 : !mejor || mejor.F.length < 60; $('b4').textContent = p ? 'Repetición' : 'Tu mejor momento'; if (p) $('b2').hidden = J.tipo === 'camp' || J.tipo === 'duelo'; $('b1').focus();
}
const resume = () => { mode = 'play'; $('over').hidden = true; $('mini').hidden = false; $('pad').className = 'play'; $('b1').blur(); audio(); };
$('lv').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) b.dataset.i === 'libre' ? taller('ola') : play(+b.dataset.i); });
$('ya').onclick = () => play(Math.min(save.un - 1, 3));
$('b1').onclick = () => mode === 'pause' ? resume() : acc1();
$('b2').onclick = () => acc2(); $('b3').onclick = menu; $('bp').onclick = () => mode === 'play' && over(true);
const setMute = () => { mute = !mute; if (AC) master.gain.value = mute ? 0 : .8; $('bm').textContent = 'Sonido: ' + (mute ? 'no' : 'sí'); }; $('bm').onclick = e => { setMute(); e.currentTarget.blur(); };

/* ---------- Trofeos ---------- */
const vida = save.vida = Object.assign({ pts: 0, man: 0, lim: 0, tub: 0, fot: 0, tr: {}, per: {}, ola: {}, pod: {} }, save.vida); save.tro = save.tro || {}; const nk = o => Object.keys(o).length;
const TROF = [['Primera espuma', 'Termina una manga', () => vida.man >= 1], ['Graduado', 'Termina la escuela', () => save.esc], ['Bajo techo', 'Tubo de 2 s', () => stats.tmax >= 2], ['Casa de agua', 'Tubo de 5 s', () => stats.tmax >= 5], ['Inquilino', 'Suma 60 s dentro del tubo', () => vida.tub >= 60],
  ['Despegue', 'Aéreo de 3 m', () => stats.air >= 3], ['Sin gravedad', 'Aéreo de 6 m', () => stats.air >= 6], ['Trompo humano', 'Giro de 540°', () => stats.spin >= 540], ['Novecientos', 'Giro de 900°', () => stats.spin >= 900], ['Cadena', 'Combo de 5,000', () => stats.combo >= 5000], ['Cadena de oro', 'Combo de 15,000', () => stats.combo >= 15000],
  ['Seis cifras', '100,000 puntos en una manga', () => score >= 100000], ['Millonario', 'Suma 1,000,000 de puntos', () => vida.pts >= 1e6], ['Intacto', 'Termina una manga sin caídas', () => vida.lim >= 1], ['Repertorio', 'Haz 20 trucos distintos', () => nk(vida.tr) >= 20], ['Enciclopedia', 'Haz 45 trucos distintos', () => nk(vida.tr) >= 45],
  ['Chispa divina', 'Enciende un poder', () => nk(vida.pod) >= 1], ['Siete elementos', 'Enciende los 7 poderes', () => nk(vida.pod) >= 7], ['Panteón', 'Termina una manga con 10 criaturas', () => nk(vida.per) >= 10], ['Orgullo costero', 'Surfea 5 olas de Perú', () => OLAS.filter(o => o.m !== 'mundo' && vida.ola[o.n]).length >= 5], ['Pasaporte', 'Surfea 15 olas del mapa', () => nk(vida.ola) >= 15],
  ['Campeón', 'Gana un circuito', () => save.tit.some(Boolean)], ['Gira completa', 'Cumple 24 objetivos de la gira', () => save.gira.flat().filter(Boolean).length >= 24], ['Fotógrafo', 'Toma una foto en la repetición', () => vida.fot >= 1]];
const cola = []; let coT = 0;
function trofeos() { let y = 0; for (const [n, d, f] of TROF) if (!save.tro[n] && f()) { save.tro[n] = 1; cola.push([n, d]); y = 1; } if (y) store(); if (!coT && cola.length) muestraT(); }
function muestraT() { const c = cola.shift(); if (!c) { coT = 0; $('tro').className = ''; return; } $('tro').innerHTML = `<b>${c[0]}</b><small>${c[1]}</small>`; $('tro').className = 'on'; sfx('trofeo'); coT = setTimeout(muestraT, 2800); }

/* ---------- Escuela: una clase paso a paso ---------- */
const CLASE = [['Acelera', 'Mantén {up} hasta pasar 50 km/h', () => S.sp * 3.6 > 50], ['Frena', 'Mantén {down} hasta bajar de 25 km/h. Así dejas que te alcance el tubo', () => S.st === 'face' && S.sp * 3.6 < 25], ['Golpe al labio', 'Baja con {right}. Sube con {left} hasta la cresta y baja otra vez', /^(Golpe|Cola al)/], ['Carving', 'En media pared, mantén {left} o {right} y suelta', /^Carving/], ['Cutback', 'Pulsa {cut}', /^Corte de regreso/], ['Giro en la pared', 'Toca {gir}. Si lo mantienes, giras 360', /en la pared$/],
  ['Aéreo', 'Mantén {act} para agacharte y suelta para saltar', () => stats.air > 0], ['Giro en el aire', 'Salta y toca {gir} arriba', /^Giro \d+$/], ['Agarre', 'Salta por el labio con velocidad, mantén {act} arriba y suelta antes de caer', /^(Agarre|Sin manos)/], ['Tubo', 'Frena con {down} hasta que la ola te cubra. Sal con {up}', /^Tubo/], ['Especial', 'La barra está llena. Salta alto y pulsa {sp}. Al caer se enciende tu poder', () => !!furia]];
const teclas = t => t.replace(/\{(\w+)\}/g, (_, x) => tecla(x)), escuela = () => play(0, { tipo: 'esc', t: 0, paso: 0, titulo: 'Escuela' });
function clase(n) { const c = CLASE[J.paso]; if (!c || J.sal) return; if (n ? c[2] instanceof RegExp && c[2].test(n) : typeof c[2] === 'function' && c[2]()) { J.paso++; stats.air = 0; furia = J.paso < CLASE.length ? null : furia; latH = lateral(); sfx('bank'); if (J.paso === CLASE.length) { save.esc = 1; store(); J.sal = 3; } else say('Bien. ' + CLASE[J.paso][0]); } }

/* ---------- Modos ---------- */
let acc1 = () => {}, acc2 = () => {}, latH = '', alt = 0, tabM = 'camp'; const { CIRC, PTS, ZONAS, RETOS } = MODOS; for (const z of ZONAS) LV.push({ ...z, goal: 0 });
const O0 = LV.length, SECO = { palm: 14, arb: 0, roca: '#b48c60', hier: '#bd9c6c', are: '#dfc89c' }, FRIO = { palm: 0, arb: 500, roca: '#6a6660', hier: '#5a7444', are: '#cdb98f', sombr: 6 }, TROP = { palm: 360, hier: '#3f8a34', are: '#eedcb4' };
OLAS.forEach((o, i) => LV.push({ ...o, goal: 0, cos: { ...(o.m !== 'mundo' || ['Skeleton Bay', 'El Gringo', 'Anchor Point'].includes(o.n) ? SECO : ['Mavericks', 'Punta de Lobos', 'Nazaré', 'Supertubos', 'Mundaka', 'Hossegor', 'Bells Beach', 'Raglan', 'Jeffreys Bay'].includes(o.n) ? FRIO : TROP), sem: 200 + i * 7, alt: 60 + i * 37 % 120, acan: .25 + i * 23 % 60 / 100 } }));
const lado = o => o.d === 'd' ? 1 : o.d === 'i' ? 0 : save.lado[o.n] || 0, playa = i => { LV[O0 + i].m = lado(OLAS[i]); play(O0 + i, { tipo: 'playa', o: i, t: 120, titulo: OLAS[i].n }); };
const boya = { on: 0, w: 2, x: 0, v: 5, g: new THREE.Group() }; { const m = (g, c, e) => { const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: .35, emissive: e || 0 })); o.castShadow = true; boya.g.add(o); return o; }; m(new THREE.SphereGeometry(.42, 24, 16), 0xe8380d, 0x4a0d00); m(new THREE.CylinderGeometry(.43, .43, .14, 24), 0xffffff); m(new THREE.CylinderGeometry(.025, .025, .9, 8), 0x222222).position.y = .75; m(new THREE.BoxGeometry(.36, .22, .02), 0xffc21a, 0x553300).position.set(.18, 1.08, 0); boya.g.visible = false; scene.add(boya.g); }
const nom = i => EL[i][0], f1 = x => x.toFixed(1), azar = a => a[Math.random() * a.length | 0], mejor2 = a => [...a].sort((x, y) => y - x).slice(0, 2).reduce((x, y) => x + y, 0);
const TODOS = Object.values(TRU).flat().map(x => x[0]).filter(n => !['Tubo', 'Giro 180 a 1080', 'Firma', 'Del tubo al aire', 'Doble mortal'].includes(n)), COMO = n => { const t = Object.values(TRU).flat().find(x => x[0] === n); return t ? t[1].replace(/\{(\w+)\}/g, (_, x) => tecla(x)) : ''; };
const OBJ = { pts: n => `Haz ${fmt(n)} puntos`, combo: n => `Combo de ${fmt(n)}`, boyas: n => `Junta ${n} boyas`, tmax: n => `Tubo de ${f1(n)} s`, aire: n => `Aéreo de ${f1(n)} m`, giro: n => `Giro de ${n}°`, truco: n => `Truco: ${n}`, caidas: n => n ? `Termina con ${n} caída o menos` : 'Termina sin caídas' };
const LOGRO = { pts: n => score >= n, combo: n => stats.combo >= n, boyas: n => J.nb >= n, tmax: n => stats.tmax >= n, aire: n => stats.air >= n, giro: n => stats.spin >= n, truco: n => J.hechos.has(n), caidas: () => false };
const abre = z => !z || (save.gira[z - 1] || []).filter(Boolean).length >= 3;
function prepara() { // cada modo arma aquí su estado inicial
  if (J.tipo === 'camp') { const C = CIRC[save.camp.c]; J.riv = save.camp.riv.map(r => { const a = []; for (let t = rnd(8, 18); t < J.t; t += rnd(13, 24)) a.push({ t, n: clamp(C.hab + r.h + (Math.random() + Math.random() + Math.random() - 1.5) * 3, .5, 9.9) }); return { i: r.i, a }; }); }
  if (J.tipo === 'duelo') { alt = 1; rider.set(J.turno % 2 ? { ...Surfista.DEF, ...EL[save.p2][2], per: save.p2 } : save.r); TB = Surfista.TABLA[rider.cfg.tabla]; }
  if (J.k === 'truco') J.pide = azar(TODOS); J.usaB = J.k === 'boyas' || J.tipo === 'gira' && L && ZONAS[J.z].o.some(o => o[0] === 'boyas');
}
const tablaC = () => { const e = J.t - tl; return [{ yo: 1, n: mejor2(J.notas) }, ...J.riv.map(r => ({ i: r.i, n: mejor2(r.a.filter(x => x.t <= e).map(x => x.n)) }))].sort((a, b) => b.n - a.n); };
function rotulo() { switch (J.tipo) { case 'camp': return 'Tus dos mejores: ' + f1(mejor2(J.notas)); case 'gira': return ZONAS[J.z].n; case 'duelo': return 'Jugador ' + (J.turno % 2 + 1) + ', ronda ' + ((J.turno >> 1) + 1); case 'playa': return L.n + ', récord ' + fmt(save.pla[L.n] || 0); case 'libre': return 'Ola libre, ' + String(L.H) + ' m'; case 'esc': return 'Escuela: ' + Math.min(J.paso + 1, CLASE.length) + ' de ' + CLASE.length; case 'pra': return 'Práctica: barra siempre llena';
  case 'reto': return J.k === 'tubo' ? 'Mejor tubo: ' + f1(stats.tmax) + ' s' : J.k === 'vuelo' ? 'Mejor aéreo: ' + f1(stats.air) + ' m' : J.k === 'boyas' ? 'Boyas: ' + J.nb : J.k === 'vidas' ? 'Vidas: ' + Math.max(0, 3 - stats.wipes) : 'Trucos: ' + J.nt; } return ''; }
function lateral() {
  if (J.tipo === 'esc') { const c = CLASE[J.paso]; return c ? `<div class="si" style="font-size:22px;font-weight:900">${c[0]}</div><div style="font-size:16px">${teclas(c[1])}</div>` : '<div class="si" style="font-size:22px;font-weight:900">Clase terminada</div>'; }
  if (J.tipo === 'gira') return ZONAS[J.z].o.map(([k, n], i) => { const y = J.ok && J.ok[i] || (save.gira[J.z] || [])[i]; return `<div class="${y ? 'si' : ''}">${y ? '✓ ' : ''}${OBJ[k](n)}${k === 'boyas' && !y ? ` (${J.nb})` : ''}</div>`; }).join('');
  if (J.tipo === 'camp') return tablaC().slice(0, 5).map((r, i) => `<div class="${r.yo ? 'si' : ''}">${i + 1}. ${r.yo ? 'Tú' : nom(r.i)} ${f1(r.n)}</div>`).join('') + (tablaC().findIndex(r => r.yo) > 4 ? `<div class="si">${tablaC().findIndex(r => r.yo) + 1}. Tú ${f1(mejor2(J.notas))}</div>` : '');
  if (J.k === 'truco') return `<div class="si" style="font-size:22px;font-weight:900">${J.pide}</div><div>${COMO(J.pide)}</div>`; if (J.tipo === 'duelo') return J.pts.map((p, i) => `<div>Jugador ${i + 1}: ${fmt(p)}</div>`).join(''); return '';
}
function suceso(n) { const b = TODOS.concat('Firma', 'Del tubo al aire', 'Doble mortal').filter(t => n.startsWith(t)).sort((a, c) => c.length - a.length)[0] || n; J.hechos.add(b); vida.tr[b] = 1; if (n.startsWith('Tubo ')) vida.tub += S.tubeT; if (J.tipo === 'esc') clase(n); if (J.k === 'truco' && b === J.pide) { J.nt++; tl = Math.min(40, tl + Math.max(6, 13 - J.nt * .5)); say('¡Bien! ' + J.nt); sfx('bank'); let x; do x = azar(TODOS); while (x === J.pide); J.pide = x; } }
function banco(t) { if (J.tipo !== 'camp') return; const n = 10 * (1 - Math.exp(-t / CIRC[save.camp.c].k)); J.notas.push(n); say('Nota ' + f1(n)); }
let latT = 0;
function reglas(dt) {
  if (J.tipo === 'pra') spec = 1; if (J.tipo === 'esc') { if (J.paso === CLASE.length - 1 && !furia && !S.fl && S.st === 'face') spec = 1; clase(); if (J.sal && (J.sal -= dt) <= 0) return over(false); } if (J.k === 'vidas') { L.c = Math.min(17, L.c + dt * .035); if (stats.wipes >= 3 && S.st !== 'wipe') return over(false); }
  if (J.usaB) { const b = boya; if (!b.on) { b.g.visible = false; if ((b.w -= dt) < 0) { b.on = 1; b.x = S.x + 42; b.v = rnd(3.6, 6.6); } } else { const e = surf(clamp(b.x - xc, -2, 70), b.v), px = b.x, py = e.y + .35 * e.ty + .25, pz = e.z + .3; b.g.position.set(px, py, pz); b.g.rotation.set(Math.sin(T * 2.2) * .18, T, Math.cos(T * 1.8) * .18); b.g.visible = true; if (Math.abs(px - S.x) < 1.5 && Math.hypot(py - S.y, pz - S.z) < 2.2) { b.on = 0; b.w = .8; J.nb++; burst(30, S, 4); if (J.k !== 'truco') say('Boya ' + J.nb); sfx('bank'); } else if (px < S.x - 5) { b.on = 0; b.w = .8; } } } else boya.g.visible = false;
  if (J.tipo === 'gira') { J.ok = J.ok || []; ZONAS[J.z].o.forEach(([k, n], i) => { if (!J.ok[i] && !(save.gira[J.z] || [])[i] && LOGRO[k](n)) { J.ok[i] = 1; const a = save.gira[J.z] = save.gira[J.z] || []; a[i] = 1; store(); say('✓ ' + OBJ[k](n)); sfx('bank'); } }); }
  if ((latT -= dt) < 0) { latT = .3; latH = lateral(); trofeos(); }
}
function fin() {
  const R0 = (t, l, a, b) => { $('ot').textContent = t; $('res').innerHTML = l.map(x => `<span>${x}</span>`).join(''); $('b1').textContent = a[0]; acc1 = a[1]; $('b2').hidden = !b; if (b) { $('b2').textContent = b[0]; acc2 = b[1]; } $('b1').focus(); }, big = x => `<b style="font-size:34px">${x}</b>`, otra = () => play(lvl, J); boya.g.visible = false;
  if (J.tipo === 'esc') return R0('Clase terminada', [big('11 de 11'), 'Ya sabes todo lo básico. Los demás trucos están en Cómo se juega.'], ['Primera manga', () => play(0)], ['Práctica', () => play(1, { tipo: 'pra', t: 0, titulo: 'Práctica' })]);
  if (J.tipo === 'gira') { const a = save.gira[J.z] = save.gira[J.z] || []; ZONAS[J.z].o.forEach(([k, n], i) => { if (k === 'caidas' && stats.wipes <= n && score >= ZONAS[J.z].o[0][1] / 2) a[i] = 1; }); store(); const c = a.filter(Boolean).length, sig = J.z < 7 && abre(J.z + 1); return R0(c === 6 ? 'Zona completa' : c + ' de 6 objetivos', [big(fmt(score) + ' puntos'), ...ZONAS[J.z].o.map(([k, n], i) => (a[i] ? '✓ ' : '○ ') + OBJ[k](n)), sig || J.z === 7 ? '' : 'Cumple 3 para abrir la zona siguiente'], sig ? ['Siguiente: ' + ZONAS[J.z + 1].n, () => gira(J.z + 1)] : ['Repetir', otra], sig ? ['Repetir', otra] : ['Zonas', () => modos('gira')]); }
  if (J.tipo === 'playa') { const b = save.pla[L.n] || 0; if (score > b) { save.pla[L.n] = score; store(); } return R0(L.n, [big(fmt(score) + ' puntos' + (score > b ? ', récord' : '')), `Mejor combo: ${fmt(stats.combo)}`, `Tiempo en tubo: ${stats.tube.toFixed(1)} s`, `Aéreo más alto: ${stats.air.toFixed(1)} m`, `Caídas: ${stats.wipes}`], ['Repetir', otra], ['Elegir otra ola', () => modos('mapa')]); }
  if (J.tipo === 'reto') { const v = { tubo: stats.tmax, vuelo: stats.air, boyas: J.nb, vidas: score, truco: J.nt }[J.k], r = RETOS.find(x => x.k === J.k), b = save.rec[J.k] || 0, tx = x => (r.u === ' s' || r.u === ' m' ? f1(x) : fmt(x)) + r.u; if (v > b) { save.rec[J.k] = v; store(); } return R0(r.n, [big(tx(v) + (v > b ? ', récord' : '')), 'Récord: ' + tx(Math.max(v, b)), `Puntos: ${fmt(score)}`], ['Repetir', otra], ['Retos', () => modos('retos')]); }
  if (J.tipo === 'duelo') { J.pts[J.turno % 2] += score; if (J.turno < 5) { const n = (J.turno + 1) % 2 + 1; return R0('Turno del jugador ' + n, [big(fmt(score) + ' puntos'), ...J.pts.map((p, i) => `Jugador ${i + 1}: ${fmt(p)}`), 'Pasa el control'], ['Empezar', () => duelo(J.turno + 1, J.pts)]); } const [a, b] = J.pts; return R0(a === b ? 'Empate' : 'Gana el jugador ' + (a > b ? 1 : 2), J.pts.map((p, i) => big(`Jugador ${i + 1}: ${fmt(p)}`)), ['Revancha', () => duelo(0, [0, 0])]); }
  if (J.tipo === 'camp') { tl = 0; const c = save.camp, t = tablaC(), pos = t.findIndex(r => r.yo) + 1; t.forEach((r, i) => { if (r.yo) c.yo += PTS[i]; else c.riv.find(x => x.i === r.i).p += PTS[i]; }); c.e++; const g = general(), fi = c.e > 3, gp = g.findIndex(r => r.yo) + 1; if (fi) { if (gp === 1) save.tit[c.c]++; save.camp = null; } store();
    return R0(fi ? (gp === 1 ? 'Ganaste el ' + CIRC[c.c].n : 'Terminaste ' + gp + '.º') : 'Quedaste ' + pos + '.º', [...t.map((r, i) => `${i + 1}. ${r.yo ? '<b>Tú</b>' : nom(r.i)}: ${f1(r.n)} (+${PTS[i]})`), `<b>Tabla general: ${gp}.º con ${c.yo} puntos</b>`], fi ? ['Campeonatos', () => modos('camp')] : ['Fecha ' + (c.e + 1) + ' de 4', fecha], fi ? null : ['Tabla general', () => modos('camp')]); }
}
const general = () => save.camp ? [{ yo: 1, p: save.camp.yo }, ...save.camp.riv].sort((a, b) => b.p - a.p || (b.yo || 0) - (a.yo || 0)) : [];
const gira = z => play(5 + z, { tipo: 'gira', z, t: 120, titulo: ZONAS[z].n }), duelo = (turno, pts) => play(1, { tipo: 'duelo', turno, pts, t: 45, titulo: 'Jugador ' + (turno % 2 + 1) }), fecha = () => { const c = save.camp; play(CIRC[c.c].ola[c.e], { tipo: 'camp', t: 120, titulo: 'Fecha ' + (c.e + 1) + ' de 4' }); };
function nuevoC(c) { const ids = EL.map((_, i) => i).filter(i => i !== rider.cfg.per).sort(() => Math.random() - .5).slice(0, 7); save.camp = { c, e: 0, yo: 0, riv: ids.map((i, j) => ({ i, p: 0, h: 1.2 - j * .4 })) }; store(); }
/* Mapa: en Perú y Lima los nombres van en el mar con una línea a su playa; en el mundo, puntos y lista */
function mapaO() {
  const o = OLAS[save.oi] || OLAS[6], M = MAPAS[mz], L0 = OLAS.map((x, i) => ({ ...x, i })).filter(x => x.m === mz), T = { peru: 'Perú', lima: 'Lima', mundo: 'Mundo' }, sel = i => i === save.oi ? ' class="on"' : ''; let s = '';
  if (mz === 'mundo') s = L0.map(x => `<g data-o="${x.i}"${sel(x.i)}><circle class="hit" cx="${x.p[0]}" cy="${x.p[1]}" r="16"/><circle class="pt" cx="${x.p[0]}" cy="${x.p[1]}" r="${x.i === save.oi ? 10 : 6}"/></g>`).join('');
  else { const S0 = [...L0].sort((a, b) => a.p[1] - b.p[1]), hh = Math.min(27, (M.h - 20) / S0.length); let y = []; S0.forEach((x, i) => y[i] = Math.max(i ? y[i - 1] + hh : 16, x.p[1] - (mz === 'peru' ? 40 : 0))); const ex = y[y.length - 1] - (M.h - 14); if (ex > 0) for (let i = y.length - 1, t = M.h - 14; i >= 0; i--, t -= hh) y[i] = Math.min(y[i], t);
    s = S0.map((x, i) => { const w = x.n.length * 7.4 + 22; return `<g data-o="${x.i}"${sel(x.i)}><path class="ln" d="M${10 + w} ${y[i]}C${(10 + w + x.p[0]) / 2} ${y[i]} ${(10 + w + x.p[0]) / 2} ${x.p[1]} ${x.p[0]} ${x.p[1]}"/><circle class="pt" cx="${x.p[0]}" cy="${x.p[1]}" r="4.5"/><rect x="10" y="${y[i] - 12}" width="${w}" height="24" rx="12"/><text x="21" y="${y[i] + 4.6}">${x.n}</text></g>`; }).join(''); }
  const d = o.d === 'i' ? 'Izquierda' : o.d === 'd' ? 'Derecha' : '', ld = lado(o), rc = save.pla[o.n];
  return `<div class="zs">${Object.keys(T).map(k => `<button data-z="${k}" aria-pressed="${k === mz}">${T[k]}</button>`).join('')}</div><div class="mp ${mz}"><svg width="${M.w}" height="${M.h}" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Mapa de olas: ${T[mz]}"><path class="ti" d="${M.t}"/><path class="pe" d="${M.p || 'M0 0'}"/>${s}</svg><div class="fi"><h3>${o.n}</h3><p>${o.t}</p><p>${f1(o.H)} m, ${fnom(o.f).toLowerCase()}${rc ? '<br>Récord ' + fmt(rc) : ''}</p>${d ? `<p><b>${d}</b></p>` : `<div class="zs"><button data-l="0" aria-pressed="${!ld}">Izquierda</button><button data-l="1" aria-pressed="${!!ld}">Derecha</button></div>`}<button class="go" data-m="playa">Surfear</button></div></div>${mz === 'mundo' ? '<div class="zs li">' + L0.map(x => `<button data-o="${x.i}" aria-pressed="${x.i === save.oi}">${x.n}</button>`).join('') + '</div>' : ''}<p style="font-size:12px;opacity:.8">Lugares: © colaboradores de OpenStreetMap. La altura y la forma son ajustes del juego.</p>`;
}
let mz = 'peru';
function modos(t = tabM) {
  tabM = t; menu(); $('menu').hidden = true; $('modos').hidden = false; const T = { camp: 'Campeonato', gira: 'Gira arcade', retos: 'Retos', duelo: 'Duelo', trof: 'Trofeos' }, c = save.camp; let h = '';
  if (t === 'mapa') h = mapaO();
  if (t === 'camp') { h = '<p>Cuatro fechas contra siete rivales. Los jueces puntúan cada combo de 0 a 10 y suman tus dos mejores notas.</p>'; if (c) h += `<h3>${CIRC[c.c].n}: fecha ${c.e + 1} de 4</h3><ol>` + general().map(r => `<li class="${r.yo ? 'si' : ''}">${r.yo ? 'Tú' : nom(r.i)}: ${r.p}</li>`).join('') + '</ol><div class="row"><button class="go" data-m="fecha">Competir</button><button data-m="deja">Abandonar circuito</button></div>'; else h += '<div class="el">' + CIRC.map((x, i) => `<button data-m="camp" data-i="${i}" ${i && !save.tit[i - 1] ? 'disabled' : ''}>${x.n}<small>${i && !save.tit[i - 1] ? 'Gana el circuito anterior' : x.d + (save.tit[i] ? '. Títulos: ' + save.tit[i] : '')}</small></button>`).join('') + '</div>'; }
  if (t === 'gira') h = '<p>Ocho zonas de dos minutos con seis objetivos cada una. Cumple tres para abrir la siguiente.</p><div class="el">' + ZONAS.map((z, i) => `<button data-m="gira" data-i="${i}" ${abre(i) ? '' : 'disabled'}>${z.n}<small>${abre(i) ? z.d + ', ' + f1(z.H) + ' m. ' + (save.gira[i] || []).filter(Boolean).length + ' de 6' : 'Cerrada'}</small></button>`).join('') + '</div>';
  if (t === 'retos') h = '<div class="el">' + RETOS.map((r, i) => `<button data-m="reto" data-i="${i}">${r.n}<small>${r.d}${save.rec[r.k] ? '. Récord: ' + (r.u === ' s' || r.u === ' m' ? f1(save.rec[r.k]) : fmt(save.rec[r.k])) + r.u : ''}</small></button>`).join('') + '<button data-m="esc">Escuela<small>Aprende lo básico en 11 pasos</small></button><button data-m="pra">Práctica<small>Sin límite y con la barra siempre llena</small></button></div>';
  if (t === 'trof') h = `<p>${nk(save.tro)} de ${TROF.length}. Puntos acumulados: ${fmt(vida.pts)}. Trucos distintos: ${nk(vida.tr)}.</p><div class="tf">` + TROF.map(([n, d]) => `<div class="${save.tro[n] ? 'si' : ''}">${save.tro[n] ? '✓ ' : ''}${n}<small>${d}</small></div>`).join('') + '</div>';
  if (t === 'duelo') h = `<p>Dos jugadores, tres turnos de 45 segundos cada uno en el mismo equipo. Gana quien sume más puntos.</p>${sw('Jugador 1', rider.cfg.per >= 0 ? nom(rider.cfg.per) : 'Tu surfista', 'p1')}${sw('Jugador 2', nom(save.p2), 'p2')}<div class="row"><button class="go" data-m="duelo">Empezar</button></div>`;
  $('mt').textContent = t === 'mapa' ? 'Mapa de olas' : 'Modos'; $('mtabs').hidden = t === 'mapa'; $('mtabs').innerHTML = Object.keys(T).map(k => `<button data-mt="${k}" aria-pressed="${k === t}">${T[k]}</button>`).join(''); $('mops').innerHTML = h;
}
const elige = i => { save.oi = i; mz = OLAS[i].m; store(); const y = $('modos').scrollTop; modos('mapa'); $('modos').scrollTop = y; };
$('modos').addEventListener('click', e => { const sg = e.target.closest('svg [data-o]'); if (sg) return elige(+sg.dataset.o);  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, i = +d.i, N = EL.length; if (d.mt) return modos(d.mt); if (d.x) return menu(); if (d.z) { mz = d.z; if (OLAS[save.oi].m !== mz) save.oi = OLAS.findIndex(o => o.m === mz); return modos('mapa'); } if (d.o) return elige(+d.o); if (d.l) { save.lado[OLAS[save.oi].n] = +d.l; store(); return modos('mapa'); } if (d.m === 'playa') return playa(save.oi);
  if (d.p1) { const per = (Math.max(0, rider.cfg.per) + +d.p1 + N) % N; rider.set({ ...Surfista.DEF, ...EL[per][2], per }); viste({}); return modos(); } if (d.p2) { save.p2 = (save.p2 + +d.p2 + N) % N; store(); return modos(); }
  if (d.m === 'camp') { nuevoC(i); fecha(); } if (d.m === 'fecha') fecha(); if (d.m === 'deja') { save.camp = null; store(); modos(); } if (d.m === 'gira') gira(i); if (d.m === 'duelo') duelo(0, [0, 0]);
  if (d.m === 'reto') { const r = RETOS[i]; play(r.l, { tipo: 'reto', k: r.k, t: r.t, titulo: r.n }); } if (d.m === 'esc') escuela(); if (d.m === 'pra') play(1, { tipo: 'pra', t: 0, titulo: 'Práctica' }); });
$('go7').onclick = escuela; $('go5').onclick = () => modos(tabM === 'mapa' ? 'camp' : tabM); $('go9').onclick = () => { mz = OLAS[save.oi] ? OLAS[save.oi].m : 'peru'; modos('mapa'); }; $('go6').onclick = () => { const c = $('como'); c.hidden = !c.hidden; $('go6').setAttribute('aria-expanded', String(!c.hidden)); if (!c.hidden) c.scrollIntoView({ block: 'nearest' }); };

/* ---------- Controles ---------- */
let KM = {}; const K = {}, TK = {}; const mapa = () => { KM = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' }; for (const k in save.keys) KM[save.keys[k]] = k; }; mapa();
const TN = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espacio', ShiftLeft: 'Shift', ShiftRight: 'Shift der.', ControlLeft: 'Ctrl', Enter: 'Intro', Tab: 'Tab' }, tecla = k => { const c = save.keys[k]; return TN[c] || c.replace(/^(Key|Digit)/, ''); };
const CN = ['Cámara cercana', 'Cámara lejana', 'Cámara lateral', 'Cámara en primera persona'], camb = () => { save.cam = (save.cam + 1) % 4; store(); say(CN[save.cam]); };
let cap = null;
addEventListener('keydown', e => { if (cine.on) { if (!$('foto').hidden) { if (e.code === 'Escape') $('fx').click(); return; } const q = { Escape: 'cx', KeyC: 'cc', KeyV: 'cv', KeyG: 'cf' }[e.code]; if (q) $(q).click(); else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') $('cp').click(); else if (/^Arrow(Left|Right)$/.test(e.code) && e.target.id !== 'cr') salta((cine.t + (e.code === 'ArrowLeft' ? -.6 : .6)) / cine.dur); else return; if (e.target.tagName !== 'BUTTON') e.preventDefault(); return; } if (cap) { e.preventDefault(); if (e.code !== 'Escape' && !['KeyP', 'KeyM', 'KeyR'].includes(e.code)) { for (const k in save.keys) if (save.keys[k] === e.code) save.keys[k] = save.keys[cap]; save.keys[cap] = e.code; mapa(); store(); } cap = null; taller(); return; }
  const k = KM[e.code]; if (mode === 'play') { if (k) { if (k === 'cam' && !e.repeat) camb(); K[k] = 1; e.preventDefault(); } if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && J.tipo !== 'camp' && J.tipo !== 'duelo') play(lvl, J); } if (e.repeat) return; if (e.code === 'KeyM') setMute(); if (e.code === 'Escape' && (ed || !$('modos').hidden)) return menu(); if (e.code === 'KeyP' || e.code === 'Escape') mode === 'play' ? over(true) : mode === 'pause' && resume(); });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) K[k] = 0; });
const drop = () => { for (const o of [K, TK]) for (const k in o) o[k] = 0; }; addEventListener('blur', drop);
document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); if (mode === 'play') over(true); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
document.querySelectorAll('#pad button').forEach(b => { const s = on => e => { e.preventDefault(); TK[b.dataset.k] = on; b.classList.toggle('on', !!on); }; b.addEventListener('pointerdown', e => { s(1)(e); try { b.setPointerCapture(e.pointerId); } catch (x) {} }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, s(0)); });
addEventListener('contextmenu', e => e.target.id !== 'fi' && e.preventDefault());
let padP = 0, padC = 0;
function input() {
  const g = k => K[k] || TK[k] ? 1 : 0; let x = g('left') - g('right'), up = g('up'), dn = g('down'), act = g('act'), cut = g('cut'), gir = g('gir'), sp = g('sp'), flo = g('flo'), der = g('der'), est = g('est');
  try { const p = [...navigator.getGamepads()].find(Boolean); if (p) { const b = i => p.buttons[i] && p.buttons[i].pressed ? 1 : 0, ax = p.axes[0] || 0, ay = p.axes[1] || 0; if (Math.abs(ax) > .2) x = -ax; if (b(14)) x = 1; if (b(15)) x = -1; up |= b(12) | b(7) | (ay < -.5); dn |= b(13) | b(6) | (ay > .5); act |= b(0); cut |= b(2); gir |= b(3); sp |= b(4); flo |= b(1); der |= b(5); est |= b(10) | b(11); if (b(8) && !padC && mode === 'play') camb(); padC = b(8); if (b(9) && !padP) mode === 'play' ? over(true) : mode === 'pause' && resume(); padP = b(9); } } catch (e) {}
  I.x = !save.inv === (L.m !== 1) ? x : -x; I.up = up; I.down = dn; I.act = act; I.cut = cut; I.gir = gir; I.sp = sp; I.flo = flo; I.der = der; I.est = est;
}

/* ---------- Taller: opciones ---------- */
const O = Surfista.OPT, CA = Surfista.CARA, TAB = {
  elenco: ['Personajes', []],
  surfista: ['Surfista', [['Cuerpo', 'cuerpo'], ['Postura', 'postura'], ['Edad', 'edad'], ['Físico', 'fisico'], ['Piel', 'piel'], ['Ojos', 'ojo'], ['Peinado', 'pelo'], ['Color de pelo', 'cPelo', 1], ['Barba', 'barba'], ['Sombrero', 'gorro'], ['Ropa', 'traje'], ['Corte de licra o traje', 'corte'], ['Color principal', 'c1', 1], ['Color secundario', 'c2', 1], ['Estampado de bermuda', 'tela'], ['Fondo de bermuda', 'c3', 1], ['Dibujo de bermuda', 'c4', 1]]],
  rostro: ['Rostro y cuerpo', []],
  mito: ['Criatura', [['Cabeza', 'bestia'], ['Piel', 'mpiel'], ['Color del lomo', 'mA', 1], ['Color del vientre', 'mB', 1], ['Color de ojos y brillo', 'mE', 1], ['Tamaño', 'talla'], ['Arma en la espalda', 'arma']]],
  tabla: ['Tabla', [['Forma', 'tabla'], ['Diseño', 'arte'], ['Color 1', 't1', 1], ['Color 2', 't2', 1], ['Color 3', 't3', 1], ['Quillas y antideslizante', 'quilla', 1]]],
  ola: ['Ola libre', []], trucos: ['Trucos', []], ajustes: ['Ajustes', []]
}, AN = { left: 'Subir / girar a la izquierda', right: 'Bajar / girar a la derecha', up: 'Adelante: más velocidad', down: 'Atrás: pisar la cola y frenar', cut: 'Cutback', gir: 'Giro 180 y 360', act: 'Trucos en el aire', sp: 'Especial', flo: 'Flotar en la cresta', der: 'Derrape', est: 'Estilo', cam: 'Cambiar cámara' };
const BD = ['Equilibrada: gira y salta bien', 'Más velocidad en olas chicas', 'Muy estable, gira y salta menos', 'La más rápida, para olas grandes'];
const sw = (t, v, a) => `<div class="op"><span>${t}</span><button data-${a}="-1" aria-label="${t}: anterior">‹</button><b>${v}</b><button data-${a}="1" aria-label="${t}: siguiente">›</button></div>`;
const rg = (t, k, a, b, st, v, u) => `<label class="op"><span>${t}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step="${st}" value="${v}"><b>${u}</b></label>`;
const D = window.GENTE, pc = v => (v > 0 ? '+' : '') + Math.round(v * 100);
const fnom = f => Math.abs(f) < .05 ? 'Normal' : (f < 0 ? 'Gorda ' : 'Tubo ') + Math.round(Math.abs(f) * 100) + ' %';
function perfil() { const o = FO; forma(save.forma); const c = ctrl(-5), p = []; for (let v = 2; v <= 15; v += .15) { const e = evalP(c, v, 1); p.push((130 + e.z * 62).toFixed(1) + ' ' + (92 - e.y * 62).toFixed(1)); } forma(o); return 'M' + p.join('L') + 'L-20 130H300Z'; }
const fola = () => `<svg id="perf" viewBox="0 0 300 120" aria-hidden="true"><circle cx="246" cy="34" r="19" fill="#ffd978"/><path fill="#18a7a5" stroke="#fff4dc" stroke-width="4" stroke-linejoin="round" d="${perfil()}"/></svg>` + rg('Forma de la ola', 'forma', -1, 1, .1, save.forma, fnom(save.forma)) + '<div class="gt"><span>Más gorda</span><span>Más tubo</span></div>';
function taller(t = ed) {
  if (!ed) mode = 'taller'; ed = t; $('menu').hidden = true; $('tal').hidden = false; const c = rider.cfg, o = save.ola; const fx = document.activeElement && document.activeElement.dataset, key = fx && JSON.stringify(fx);
  $('tabs').innerHTML = Object.keys(TAB).map(k => `<button data-t="${k}" aria-pressed="${k === t}">${TAB[k][0]}</button>`).join('');
  const oc = c.bestia ? ['edad', 'ojo', 'pelo', 'cPelo', 'barba', 'gorro'].concat(c.mpiel ? 'piel' : []) : []; // lo que una cabeza de monstruo tapa
  let h = TAB[t][1].filter(e => !oc.includes(e[1])).map(([n, k, col]) => col ? `<label class="op"><span>${n}</span><input type="color" data-c="${k}" value="${c[k]}"></label>` : sw(n, O[k][c[k]], 'o="' + k + '" data-d')).join('');
  if (t === 'tabla') { const T = Surfista.TABLA[c.tabla], b = (n, v, m) => `<div class="bar"><span>${n}</span><i><u style="width:${Math.round(clamp((v - .6) / (m - .6), .05, 1) * 100)}%"></u></i></div>`; h += `<p>${BD[c.tabla]}</p>` + b('Velocidad', T.v * .9, 1) + b('Giro', T.g, 1.1) + b('Salto', T.a, 1.1) + b('Estabilidad', T.e, 1.4); }
  if (t === 'surfista' || t === 'tabla' || t === 'mito') h += '<div class="row"><button data-x="azar">Al azar</button><button data-x="base">Restablecer</button></div>';
  if (t === 'mito') h += '<p>Con cabeza y piel humanas vuelven peinado, barba, sombrero y ojos en Surfista.</p>';
  if (t === 'elenco') h = `<p>${EL.length} monstruos de la mitología. Cada uno trae su tabla y un poder que se enciende 10 s al caer un especial. Todo se cambia en las otras pestañas.</p><p>` + Object.values(PODERES).filter(x => x.n).map(x => `<b>${x.n}</b>: ${x.d.toLowerCase()}`).join('. ') + '.</p><div class="el">' + EL.map((e, i) => `<button data-e="${i}" aria-pressed="${c.per === i}">${e[0]}<small>${e[1]}. ${PODERES[PODERES.DE[i]].n}</small></button>`).join('') + '</div>';
  if (t === 'rostro') h = rg('Estatura', 'c:alto', -1, 1, .05, c.alto, pc(c.alto)) + Object.keys(CA).map(k => rg(CA[k], 'c:' + k, D.f[k][0] ? -1 : 0, 1, .05, c.f[k] || 0, pc(c.f[k] || 0))).join('') + '<div class="row"><button data-x="azar">Al azar</button><button data-x="base">Restablecer</button></div>';
  if (t === 'trucos') h = Object.keys(TRU).map(k => `<h3>${k}</h3><dl>` + TRU[k].map(([a, b]) => `<dt>${a}</dt><dd>${b.replace(/\{(\w+)\}/g, (_, x) => tecla(x))}</dd>`).join('') + '</dl>').join('');
  $('th').textContent = { ajustes: 'Ajustes', ola: 'Ola libre', trucos: 'Trucos', elenco: 'Personajes' }[t] || 'Tu estilo';
  if (t === 'ola') h = fola() + rg('Tamaño', 'H', 2, 9, .2, o.H, o.H.toFixed(1) + ' m') + rg('Velocidad', 'c', 8, 16, .2, o.c, Math.round(o.c * 3.6) + ' km/h') + rg('Viento', 'vie', 0, 1, .05, o.vie, Math.round(o.vie * 100) + ' %') + sw('Hora y clima', o.pal, 'p') + sw('Rompe hacia', o.m ? 'la derecha' : 'la izquierda', 'ld') + '<p>Sin límite de tiempo ni meta.</p><div class="row"><button class="go" data-x="libre">Surfear esta ola</button></div>';
  if (t === 'ajustes') h = fola() + sw('Cámara', CN[save.cam].replace('Cámara ', ''), 'k') + sw('Calidad', ['Rápida', 'Alta', 'Máxima', '4K'][save.cal], 'q') + `<p>Resolución actual: ${R.domElement.width} × ${R.domElement.height}</p>` + rg('Música', 'mus', 0, 1, .05, save.mus, Math.round(save.mus * 100) + ' %') + sw('Tema', save.tema ? MUSICA.TEMAS[save.tema - 1] : 'Según la hora', 'tm') + rg('Efectos', 'fx', 0, 1, .05, save.fx, Math.round(save.fx * 100) + ' %') + rg('Sensibilidad de giro', 'sen', .6, 1.4, .05, save.sen, Math.round(save.sen * 100) + ' %') + sw('Ayuda al caer', ['Experto', 'Normal', 'Fácil'][save.asis], 'as') + sw('Izquierda y derecha', save.inv ? 'Invertidas' : 'Normales', 'in') + sw('Vibración', save.vib ? 'Sí' : 'No', 'vb') + '<h3>Teclas</h3><div class="row"><button data-pk="0">Flechas</button><button data-pk="1">WASD + JKL</button></div>' + Object.keys(AN).map(k => `<div class="op"><span>${AN[k]}</span><button class="key" data-key="${k}">${cap === k ? 'Pulsa una tecla' : tecla(k)}</button></div>`).join('') + '<div class="row"><button data-x="teclas">Teclas originales</button></div>';
  $('ops').innerHTML = h; if (key && key !== '{}') { const f = [...$('tal').querySelectorAll('button,input')].find(e => JSON.stringify(e.dataset) === key); f && f.focus(); }
}
function salirEd() { if (!ed) return; ed = 0; cap = null; $('tal').hidden = true; scene.add(man); rider.body.visible = true; camP.x = -1e4; }
const viste = d => { rider.set(Object.assign({}, rider.cfg, d)); save.r = rider.cfg; TB = Surfista.TABLA[rider.cfg.tabla]; store(); };
$('tal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, n = (v, k, m) => (v + +k + m) % m;
  if (d.t) { cap = null; $('tal').scrollTop = 0; return taller(d.t); } if (d.e) { rider.set({ ...Surfista.DEF, ...EL[d.e][2], per: +d.e }); viste({}); return taller(); } if (d.o) { if (d.o === 'bestia') rider.cfg.ex = undefined; viste({ [d.o]: n(rider.cfg[d.o], d.d, O[d.o].length) }); return taller(); }
  if (d.p) { const P = Object.keys(PAL); save.ola.pal = P[n(P.indexOf(save.ola.pal), d.p, 4)]; store(); start(4, 'taller'); return taller(); }
  if (d.ld) { save.ola.m = save.ola.m ? 0 : 1; store(); return taller(); }
  if (d.k) { save.cam = n(save.cam, d.k, 4); store(); return taller(); } if (d.q) { save.cal = n(save.cal, d.q, 4); dpr = dprM(); size(); store(); return taller(); }
  if (d.tm) { save.tema = n(save.tema || 0, d.tm, MUSICA.TEMAS.length + 1); store(); audio(); return taller(); }
  if (d.as) { save.asis = n(save.asis, d.as, 3); store(); return taller(); } if (d.in) { save.inv = save.inv ? 0 : 1; store(); return taller(); } if (d.vb) { save.vib = save.vib ? 0 : 1; store(); return taller(); }
  if (d.pk) { save.keys = d.pk === '1' ? { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', cut: 'KeyJ', gir: 'KeyK', act: 'Space', sp: 'KeyO', flo: 'KeyL', der: 'KeyU', est: 'KeyI', cam: 'KeyC' } : { ...KD }; mapa(); store(); return taller(); }
  if (d.key) { cap = d.key; return taller(); }
  if (d.x === 'libre') return play(4); if (d.x === 'volver') return menu(); if (d.x === 'teclas') { save.keys = { ...KD }; mapa(); store(); return taller(); }
  if (ed === 'rostro') { const f = {}; if (d.x === 'azar') for (const k in CA) if (Math.random() < .5) f[k] = Math.round(rnd(D.f[k][0] ? -.6 : 0, .6) * 20) / 20; viste({ f, alto: d.x === 'azar' ? Math.round(rnd(-.8, .8) * 20) / 20 : 0 }); return taller(); }
  const ks = TAB[ed][1]; if (d.x === 'base') { const o = {}; ks.forEach(([, k]) => o[k] = Surfista.DEF[k]); if (ed === 'mito') { const E = EL[rider.cfg.per]; ks.forEach(([, k]) => E && k in E[2] && (o[k] = E[2][k])); o.ex = E ? E[2].ex : undefined; } viste(o); return taller(); }
  if (d.x === 'azar') { const o = {}, hx = () => '#' + new THREE.Color().setHSL(Math.random(), rnd(.25, .85), rnd(.2, .75)).getHexString(), pel = ['#17110d', '#3a2415', '#6b4524', '#c99b55', '#a8492a', '#d9d2c5']; ks.forEach(([, k, col]) => o[k] = k === 'cPelo' ? pel[Math.random() * 6 | 0] : col ? hx() : Math.random() * O[k].length | 0); if (ed === 'mito') { o.ex = undefined; o.bestia = o.bestia || 1; o.mpiel = o.mpiel || 2; } viste(o); return taller(); }
});
let pin = 0;
$('tal').addEventListener('input', e => { const d = e.target.dataset, v = e.target.value; if (d.c) { clearTimeout(pin); pin = setTimeout(() => viste({ [d.c]: v }), 60); } if (d.r && d.r.startsWith('c:')) { const k = d.r.slice(2); e.target.nextElementSibling.textContent = pc(+v); clearTimeout(pin); pin = setTimeout(() => viste(k === 'alto' ? { alto: +v } : { f: { ...rider.cfg.f, [k]: +v } }), 90); return; } if (d.r) { const o = d.r in save.ola ? save.ola : save; o[d.r] = +v; vol(); store(); const u = e.target.nextElementSibling; if (d.r === 'forma') $('perf').lastElementChild.setAttribute('d', perfil()); u.textContent = d.r === 'forma' ? fnom(+v) : d.r === 'H' ? (+v).toFixed(1) + ' m' : d.r === 'c' ? Math.round(v * 3.6) + ' km/h' : Math.round(v * 100) + ' %'; } });
$('go0').onclick = () => taller('elenco'); $('go4').onclick = () => taller('trucos'); $('go1').onclick = () => taller('surfista'); $('go3').onclick = () => taller('ajustes');

/* ---------- Bucle ---------- */
const luces = []; function size() { costa.calidad(save.cal); const ms = [1024, 1024, 2048, 4096][save.cal]; for (const l of luces) if (l.shadow.mapSize.x !== ms) { l.shadow.mapSize.set(ms, ms); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } } R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); U.px.value = innerHeight * dpr * .9; } addEventListener('resize', () => { if (save.cal === 3) dpr = dprM(); size(); });
function tick(dt) {
  if (mode === 'menu') drive(I, dt); else if (mode === 'play') { if (G.auto) drive(I, dt); else input(); }
  if (mode === 'menu' || mode === 'play') { const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) step(dt / n); }
  if (mode === 'play') { reglas(dt); if (mode === 'play' && J.t) { tl -= dt; if (tl <= 0 && S.st !== 'air' && !S.tube || tl < -6) over(false); } }
}
let last = 0, slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (G.stop) return; const dt = clamp(raw, .001, .04);
  slow = lerp(slow, raw > .5 ? .016 : raw, .03); if (slow > .03 && dpr > .7 && save.cal < 2) { dpr = Math.max(.7, dpr * .8); slow = .016; size(); if (dpr <= .7) costa.calidad(0); }
  if (mode === 'pause') input(); if (mode === 'cine') return pasoCine(dt); tick(dt); if (mode === 'play') graba(dt); draw(mode === 'pause' ? .0001 : dt); if (mode === 'play') hud(dt); if (mode === 'play' || mode === 'end') music(); eco();
  if (AC) { seaF.frequency.value = S.tube ? 420 : 700 + S.sp * 45; seaG.gain.value = mode === 'pause' ? .03 : S.tube ? .3 : .1 + S.sp * .004; }
}
const G = window.rompiente = { poder, activa, cine, abreCine, pasoCine, cierraCine, graba, foto, escuela, trofeos, TROF, CLASE, rec, vida, efectos, get mejor() { return mejor; }, get furia() { return furia; }, get trail() { return trail; }, costa, modos, gira, duelo, fecha, nuevoC, over, save, boya, TODOS, get J() { return J; }, set tl(v) { tl = v; }, set score(v) { score = v; }, stats: () => stats, TRU, GN, EN, BF, set spec(v) { spec = v; }, get LV() { return LV; }, auto: false, stop: false, tick, draw, hud, play, over, taller, viste, rider, cam, I, retrato(v, f) { cam.fov = 22; cam.updateProjectionMatrix(); cam.position.copy(v).addScaledVector(f, 1.05); cam.lookAt(v); post(est, cam); }, set s(o) { Object.assign(S, o); }, get s() { return { ...S, q: S.x - xc, score, tl, mode, stats, spec, combo }; } };
luces.push(dl, est.children[1]); size(); menu(); requestAnimationFrame(frame);
}
