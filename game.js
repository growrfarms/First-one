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
const KD = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', cut: 'KeyZ', gir: 'KeyX', act: 'Space', est: 'KeyC', cam: 'KeyV' };
let save = { un: 1, best: [0, 0, 0, 0], r: {}, ola: { H: 4.6, c: 11, vie: .3, pal: 'Día', m: 0 }, keys: { ...KD }, mus: .7, fx: .9, cam: 0, cal: 1, forma: 0, lado: {}, pla: {}, oi: 6, sen: 1, asis: 1, inv: 0, vib: 1, camp: null, tit: [0, 0, 0], gira: [], rec: {}, p2: 3, viva: 1, lenta: 1, pal: 0, pt: 1, zur: 0, zm: .12, res: 1.4, dep: 0, dv: {}, nv: { mt: 0, r: {}, li: 1 } };
try { const s = JSON.parse(localStorage.getItem('rompiente') || 'null'); if (s && Array.isArray(s.best)) save = Object.assign(save, s, { keys: Object.assign({ ...KD }, s.keys), ola: Object.assign(save.ola, s.ola), nv: Object.assign(save.nv, s.nv) }); } catch (e) {}
if (save.v12 !== 1) { save.v12 = 1; save.lado = {}; for (const k in save.dv) delete save.dv[k].d; } // los lados guardados antes de verificarlos se borran
if (save.kv !== 8) { save.kv = 8; save.keys = { ...KD }; }
if (!PAL[save.ola.pal]) save.ola.pal = 'Día';
const store = () => { try { localStorage.setItem('rompiente', JSON.stringify(save)); } catch (e) {} };

/* ---------- Forma de la ola: perfiles (z, y) en unidades de altura.
   q = distancia al punto de rotura; v = posición a lo largo del perfil (0 frente, 6 pared alta, 10 labio, 16 atrás) ---------- */
const PA = [[60,0],[8,0],[3.6,.02],[2.7,.08],[2,.22],[1.35,.45],[.75,.68],[.45,.79],[.25,.85],[.1,.885],[0,.9],[-.1,.9],[-.3,.885],[-.9,.72],[-2.2,.3],[-6,0],[-60,0]];
const PB = [[60,0],[8,0],[2.5,-.02],[1.5,.02],[.8,.17],[.36,.45],[.14,.74],[.1,.88],[.13,.95],[.2,.99],[.27,1],[.2,1.03],[0,1.04],[-.6,.85],[-1.9,.4],[-6,0],[-60,0]];
const PC = [[60,0],[8,0],[2.5,-.02],[1.25,0],[.68,.12],[.22,.4],[.12,.68],[.32,.9],[.75,1],[1.25,.85],[1.62,.03],[1.74,.6],[1.05,1.13],[-.2,1.03],[-1.9,.45],[-6,0],[-60,0]];
const PD = [[60,0],[8,0],[3,0],[2.5,.06],[2.2,.24],[1.8,.38],[1.5,.44],[1.25,.48],[1,.5],[.8,.51],[.6,.52],[.4,.52],[0,.52],[-.7,.45],[-2,.22],[-6,0],[-60,0]];
const ARC = [0,0,0,0,0,0,0,.1,.35,.7,1,.8,.35,.05,0,0,0];
/* Forma de la ola: de -1 (gorda, cae rodando) a 1 (tubo largo y redondo). La ola vive: va y viene entre una
   versión abierta (FA) y otra más tubo (FB). FK: mezcla; FV: forma del momento; FT: metros que se corre la espuma */
let FA = 0, FB = 0, FK = 0, FV = 0, FT = 0;
const corre = f => f > 0 ? 14 * f : 8 * f, mezcla = k => { FK = k; FV = lerp(FA, FB, k); FT = lerp(corre(FA), corre(FB), k); U.fk.value = k; U.ft0.value = FT; };
const forma = (f, viva) => { const a = viva ? CR.ri[1] : 0; FA = clamp(f - a, -1, 1); FB = clamp(f + a, -1, 1); mezcla(FB > FA ? .5 : 0); };
const vive = () => { if (FA !== FB) mezcla(ss(-.45, .45, -Math.sin(T * CR.ri[0] + .35 * Math.sin(T * .13)))); };
/* Forma fina de cada rompiente (ver playas.js): pared, labio, ojo del tubo, hombro, escalón y hoyo */
const SH0 = [0, 0, 0, 1, 0, 0]; let SH = SH0;
/* Carácter de la ola: pk pico (cuánto baja el hombro), s2 segunda sección que se levanta adelante, cu curva de la cresta hacia la orilla, es alto de la espuma, ch rizo del viento, re espuma vieja, ar fondo visible, al algas, li líneas de fondo [alto, separación en m, sesgo], de derrame, ri ritmo [velocidad, amplitud], pi pico a dos lados, ro rocío de la cresta */
const CR0 = { pk: 0, s2: 0, cu: 0, es: 1, ch: .35, re: .36, ar: 0, al: 0, li: [.3, 80, 0], de: 0, ri: [.331, .38], pi: 0, ro: 0 }; let CR = CR0;
const KPA = [0, 0, .12, .3, .5, .6, .55, .35, .1, 0, 0, 0, 0, 0, 0, 0, 0], KLA = [0, 0, 0, 0, 0, 0, 0, .02, .07, .16, .32, .3, .1, 0, 0, 0, 0], KOJ = [0, 0, 0, -.02, -.1, -.2, -.22, -.12, 0, .04, .06, .05, 0, 0, 0, 0, 0], KHO = [0, 0, .035, .1, .07, .02, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
function ctrl(q, f = FV) {
  const [pa, la, oj, ho, es, hy] = SH;
  const go = Math.max(0, -f) * .88, tu = Math.max(0, f), FT = corre(f);
  const a = lerp(ss(3, 30 * ho, q), 1, go), t = ss(3.5, -5, q) * (1 - go), d = ss(-16 - FT, -25 - FT, q);
  const h = (1 - .5 * ss(22 * ho, 70 * ho, q)) * (1 - ss(70 * ho, 150 * ho, q)) * (CR.pk && q > 4 ? 1 - CR.pk * (1 - Math.exp(-Math.pow((q - 4) / 19, 2))) : 1) + (CR.s2 && q > 20 ? CR.s2 * Math.exp(-Math.pow((q - 78) / 24, 2)) : 0), kq = (1 - ss(18 * ho, 60 * ho, q)) * (1 - d) * (1 - ss(-45, -110, q)), b = Math.sin(Math.PI * t), o = [], bz = CR.cu ? CR.cu * Math.pow(Math.min(Math.abs(q), 160), 2) / (q > 0 ? 480 : 2600) / L.H : 0;
  for (let i = 0; i < 17; i++) {
    let z, y;
    if (q > 3.5) { z = lerp(PB[i][0], PA[i][0], a); y = lerp(PB[i][1], PA[i][1], a); }
    else {
      z = lerp(PB[i][0], PC[i][0], t) + b * .3 * ARC[i]; y = lerp(PB[i][1], PC[i][1], t) + b * .3 * ARC[i];
      if (tu) { const k = tu * t; z += k * [0, 0, 0, 0, -.12, -.3, -.34, -.2, .1, .3, .42, .42, .2, 0, 0, 0, 0][i]; y += k * [0, 0, 0, 0, 0, 0, 0, .05, .09, .09, 0, .1, .07, .02, 0, 0, 0][i]; }
      z = lerp(z, PA[i][0], go); y = lerp(y, PA[i][1], go); z = lerp(z, PD[i][0], d); y = lerp(y, PD[i][1] * CR.es, d);
    }
    if (kq > 0 && i > 1 && i < 13) { z *= 1 - pa * KPA[i] * .8 * kq; z += kq * t * (la * KLA[i] + oj * KOJ[i]); y -= kq * hy * KHO[i]; if (es) { z += kq * es * [0, 0, 0, .1, .2, .05, -.02, 0][i] || 0; y += kq * es * [0, 0, 0, .03, .07, -.05, -.02, 0][i] || 0; } }
    o.push([i && i < 16 ? z + bz : z, y * h]);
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
  const A = ctrl(q, FA), B = FA === FB ? null : ctrl(q, FB), e = w => { const m = evalP(A, w, L.H); if (B) { const n = evalP(B, w, L.H); m.z = lerp(m.z, n.z, FK); m.y = lerp(m.y, n.y, FK); } return m; }, p = e(v), a = e(v - .06), b = e(v + .06);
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
  const fi = mk({ t: { value: null }, a: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() }, l: { value: 0 }, q: { value: 0 }, w: { value: 0 } }, `uniform sampler2D t,a,b;uniform vec2 p;uniform float l,q,w;
    float hs(vec2 x){x=fract(x*vec2(.1031,.1030)+.137);x+=dot(x,x.yx+33.33);return fract((x.x+x.y)*x.x);}
    vec3 gota(vec2 v,float f,float ca,float s){vec2 g=vec2(v.x*p.y/p.x,v.y)*f;g.y+=w*ca*f*(.35+.9*hs(vec2(floor(g.x),s)));vec2 i=floor(g),c=fract(g)-.5;float r=hs(i+s);vec2 d=(c-(vec2(hs(i+3.1+s),hs(i+7.7+s))-.5)*.44)*vec2(1.12,.9);float z=.1+.2*hs(i+5.+s),k=smoothstep(z,z*.45,length(d))*step(r,l*.62);return vec3(d*k,k);}
    void main(){vec2 o=u,cc=u-.5;float br=0.;if(l>.01){vec3 g=gota(u,6.,.05,0.)+gota(u,13.,.02,9.);o-=g.xy*vec2(p.x/p.y,1.)*.5;br=g.z*.05*min(1.,l*2.);}
    vec3 c=texture2D(t,o).rgb;if(q>.01){vec2 e=cc*q*dot(cc,cc)*.16;c=(c+texture2D(t,o-e).rgb+texture2D(t,o-e*2.).rgb+texture2D(t,o-e*3.).rgb)*.25;}c+=br;
    vec3 n=(texture2D(t,o+vec2(p.x,0.)).rgb+texture2D(t,o-vec2(p.x,0.)).rgb+texture2D(t,o+vec2(0.,p.y)).rgb+texture2D(t,o-vec2(0.,p.y)).rgb)*.25;
    c=max(c+clamp(c-n,-.12,.12)*.35,0.);c+=texture2D(a,u).rgb*.16+texture2D(b,u).rgb*.2;c*=1.-dot(cc,cc)*.42;gl_FragColor=vec4(c,1.);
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
    R.toneMapping = tm; fi.uniforms.t.value = A.texture; fi.uniforms.a.value = B[0].texture; fi.uniforms.b.value = B[3].texture; fi.uniforms.p.value.set(1 / W, 1 / H); fi.uniforms.l.value = lente; fi.uniforms.q.value = tiron; fi.uniforms.w.value = U.t.value % 900; paso(fi, null); R.shadowMap.autoUpdate = am;
  };
})();
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .1, 3000);
const C = () => new THREE.Color(), Y = v3(0, 1, 0);
const U = { t: { value: 0 }, xc: { value: 0 }, H: { value: 4 }, vie: { value: .3 }, nub: { value: .5 }, sun: { value: v3(0, 1, 0) }, sunC: { value: C() }, top: { value: C() }, hor: { value: C() }, deep: { value: C() }, mid: { value: C() }, glow: { value: C() }, land: { value: C() }, px: { value: 1 } };
U.cz = { value: null }; U.ft0 = { value: 0 }; U.fk = { value: 0 }; U.nie = { value: 0 }; U.sem = { value: 0 }; let lente = 0, tiron = 0; const mar = crearMar(R, scene, U, { ctrl, evalP }), NT = mar.NT, tp = mar.tp, ta = mar.ta, tu = mar.tu; const costa = crearCosta(scene, U); let trail = [], dist = 0, ems = [], evs = []; const emit = (...a) => { mar.emit(...a); if (mode === 'play') ems.push(a); }; const poder = crearPoderes(scene, U);
function burst(n, p, sp, size = .5) { for (let i = 0; i < n * 2.4; i++) { const g = Math.random() < .62; emit(p.x + rnd(-.5, .5), p.y + rnd(0, .3), p.z + rnd(-.5, .5), S.sp * .6 + rnd(-sp, sp), rnd(.2, 1.25) * sp, rnd(-sp, sp), g ? rnd(.1, .26) : rnd(.4, 1.1) * size, rnd(.4, 1), 9, g ? .95 : .3); } }
/* ---------- Luces y surfista ---------- */
const hemi = new THREE.HemisphereLight(0xffffff, 0x3f8f98, .35), dl = new THREE.DirectionalLight(0xffffff, 1.6); scene.add(hemi, dl, dl.target);
dl.castShadow = true; dl.shadow.mapSize.set(1024, 1024); { const c = dl.shadow.camera; c.left = c.bottom = -5; c.right = c.top = 5; c.near = 1; c.far = 90; } dl.shadow.bias = -.0006; dl.shadow.normalBias = .015;
Surfista.aniso(Math.min(16, R.capabilities.getMaxAnisotropy()));
if (save.ev !== 6) { save.ev = 6; const a = save.r, i = a.per >= 0 ? a.per % EL.length : Object.keys(a).some(k => k in Surfista.DEF && JSON.stringify(a[k]) !== JSON.stringify(Surfista.DEF[k])) ? -1 : 0; if (i >= 0) save.r = { ...Surfista.DEF, ...EL[i][2], per: i }; }
const rider = new Surfista.Rider(save.r), man = rider.g; scene.add(man);
let TB = Surfista.TABLA[rider.cfg.tabla];
function setPose(dt) {
  const air = S.st === 'air', sw = S.sw ? -1 : 1, up = v3(0, 1, 0).applyQuaternion(man.quaternion.clone().invert()), g = air && S.gl ? AIRE.T[S.gl] : null, w = g ? S.gw : 0, vu = air && (S.fA < S.fq || S.iA > 0), suel = air && S.bi && S.bt < 1 ? Math.sin(Math.PI * S.bt) : 0;
  const c = S.st === 'wipe' ? .3 : air ? lerp(vu ? .84 : .56, g ? g.c : 0, w) : S.nie ? nieve.agache() : S.hs ? .1 : S.bol ? 1 : S.td || S.c3 || S.ct || S.sn || S.ten ? .82 : S.g3 ? .7 : S.cs && S.ca > .15 ? .72 : S.nar ? .2 : S.flo ? .6 : S.tube ? .82 : S.est ? .12 : clamp(.42 + S.charge * .5 + I.up * .16 * (1 + Math.sin(U.t.value * 5) * .5) + Math.abs(S.turn) * .3 + (S.t < .35 && S.cae ? .4 : 0) + Math.sin(T * 13) * .012 * Math.min(1, S.sp / 12), 0, 1);
  const ex = S.sk ? nieve.extra() : null; rider.pose({ dx: sw, ws: ex && ex.ws || -sw, aero: ex ? ex.aero : 0, emp: ex ? ex.emp : 0, up, l: -S.turn * sw, air, agr: g, gw: w, suel, rem: S.rem || 0, nieve: S.nie, tube: S.tube, hand: I.act && !S.hs, wipe: S.st === 'wipe', est: S.est > 0 || S.fe > 0, nar: S.nar > 0, hs: S.hs > 0, cel: S.cel > 0 && Math.abs(I.x) < .2 && !S.tube, acel: S.ac * (S.tube ? 0 : 1), freno: S.fr, tend: S.ten > 0 || S.td > .05, vl: v3(S.vx, S.vy, S.vz).applyQuaternion(man.quaternion.clone().invert()), pared: S.ct > .08 && S.ct < .45 || S.td > 0 || S.cm > .12 || S.c3 > 0 || S.ten > 0 || S.hB === 3 && S.hi, spin: air ? clamp(S.rv * .16, -1, 1) : S.g3 ? 1 : clamp(S.sl || 0, -1, 1) * -.8, c, fast: 10 }, dt);
  if (rider.qt) man.quaternion.multiply(rider.qt);
}

/* ---------- Poderes: se encienden al caer un especial y dan una ventaja durante 10 segundos ---------- */
let furia = null; const PIP = ['luz', 'viento', 'agua', 'tierra', 'luz', 'tierra', 'agua', 'tierra', 'rayo', 'viento', 'sombra'], tipoP = () => PODERES.DE[rider.cfg.per] || PIP[rider.cfg.mpiel] || 'luz', con = t => furia && furia.t === t;
function activa() { const t = tipoP(); furia = { t, q: PODERES.DURA }; poder.estalla(t, S, J.nieve ? 3 : L.H); if (mode === 'play') { evs.push(t); vida.pod[t] = 1; say('Poder: ' + PODERES[t].n); sfx('poder'); sfx(t); } }
const PTC = ['handL', 'handR', 'footL', 'footR', 'chest', 'head', 'pelvis'], NBO = GENTE.bones, puntosC = () => PTC.map(n => v3(0, 0, 0).add(rider.R[n].h).applyMatrix4(rider.bones[NBO.indexOf(n)].matrixWorld).applyQuaternion(man.quaternion).add(man.position));
let dest = 0, exB = 1, trT = 6; // relámpago lejano: destello, exposición base y espera
function efectos(dt) {
  const t = cine.on ? cine.fu : furia ? furia.t : S.fl ? tipoP() : '', f = S.st === 'wipe' || !t ? 0 : S.fl && !furia ? 1 : .8; if (f && dt > .0005) poder.aura(t, f, puntosC(), S.sp, dt);
  if (L.pal === 'Tormenta' && !J.nieve && !ed && mode !== 'pause' && (trT -= dt) < 0) { trT = rnd(9, 20); const x = S.x + rnd(130, 380), z = -rnd(60, 340); for (let i = 0; i < 3; i++) poder.rayo(v3(x + rnd(-30, 30), 150, z), v3(x + rnd(-12, 12), 0, z), .3, .09); dest = calm ? 0 : .55; if (mode === 'play') sfx('trueno'); }
  dest *= Math.exp(-dt * 5); R.toneMappingExposure = exB * (1 + dest); poder.paso(dt, cam, S);
}

/* ---------- Estado y física ---------- */
// x: hacia la pared (+) o la orilla (-); y: adelante (+) o atrás (-); rx, ry: lo mismo sin curva ni rampa, para elegir el truco; dx, dy: palanca tal como se ve en pantalla
const I = { x: 0, y: 0, rx: 0, ry: 0, dx: 0, dy: 0, up: 0, down: 0, act: 0, cut: 0, gir: 0, est: 0 };
let J = { tipo: 'manga', t: HEAT }, L = LV[1], lvl = 1, mode = 'menu', S = {}, xc = 0, T = 0, tl = HEAT, score = 0, spec = 0, combo = [], comboT = 0, comboLost = 0, stats = {}, shake = 0, banked = 0;
let palA = '', forA = '';
const flags = () => ({ tube: 0, tmax: 0, air: 0, spin: 0, combo: 0, wipes: 0, perf: 0 }), son = k => { if (mode === 'play') sfx(k); };
function spawn() { S = AIRE.entra({ st: 'face', x: xc + 11, v: 5, th: 0, sp: L.c * 1.15, turn: 0, charge: 0, tube: 0, tubeT: 0, sw: 0, flo: 0, der: 0, dO: 0, dT: 0, sl: 0, est: 0, nar: 0, bol: 0, tr: 0, man: 0, ten: 0, fe: 0, hs: 0, cs: 0, ca: 0, cm: 0, cv: 5, cth: 0, cN: 0, cT: -9, cG: -9, cL: -9, c3: 0, ct: 0, sn: 0, g3: 0, g2: 0, cf: 0, cg: 0, tap: 9, eP: 1, aP: 0, cP: 1, gP: 1, ol: 0, tub: 0, td: 0, exT: 9, pop: .7, rem: 1, rl: -9, rc: 0, cel: 0, cae: 0, hi: 0, hB: 0, hiM: 0, hv: 0, topT: 9, cut: 0, safe: 1.2, vz: 0, vy: 0, y: 0, z: 0 }, I); trail = []; Object.assign(S, pick()); man.visible = true; rider.board.position.set(0, 0, 0); rider.board.rotation.set(0, 0, 0); }
const pick = () => { const s = surf(S.x - xc, S.v); return { y: s.y, z: s.z }; };
/* Luz, cielo y paleta de una escena */
function luzDe(p, nom, nieve) {
  for (const k of ['top', 'hor', 'deep', 'mid', 'glow', 'land']) U[k].value.set(p[k]).convertSRGBToLinear(); U.sunC.value.set(p.sc[0]).convertSRGBToLinear().multiplyScalar(p.sc[1]); U.sun.value.set(...p.sun).normalize(); U.nub.value = p.nub; U.sem.value = p.sem || 0; U.nie.value = nieve || 0; exB = p.ex; dest = 0; furia = null; lente = 0; poder.limpiar(); rec.length = 0; mejor = null; ems = []; evs = [];
  dl.color.copy(U.sunC.value).multiplyScalar(1 / p.sc[1]).lerp(new THREE.Color(1, 1, 1), .35); dl.intensity = .5 + p.sc[1] * .55; if (palA !== nom) { mar.cielo(); palA = nom; } if (nieve) U.nie.value = 1; // 2: cielo con mar al sur, sin cordillera
}
const cuenta0 = () => { T = 0; tl = J.t; score = 0; spec = 0; combo = []; comboT = 0; stats = flags(); banked = 0; };
/* Modo dios: los cambios a la ola de cada sitio se guardan por nombre y solo afectan a ese sitio */
const dios = l => { const e = l.ag && save.dv[l.n]; if (e) { const { d, ...q } = e; Object.assign(l, q); } return l; };
/* Paleta de una rompiente: la del cielo, con su luz y su agua */
const palDe = l => l.ag ? { ...PAL[l.pal], ...l.lz, deep: l.ag[0], mid: l.ag[1], glow: l.ag[2], land: (l.cos && l.cos.hier) || PAL[l.pal].land } : PAL[l.pal];
function start(i, m) { lvl = i; L = { ...LV[i] }; mode = m; xc = 0; cuenta0();
  if (i === 4) Object.assign(L, save.ola); dios(L); SH = L.s || SH0; CR = L.cr ? { ...CR0, ...L.cr } : CR0; U.car.value.set(CR.ch, CR.re, CR.ar, CR.al); U.mr.value.set(CR.li[0], 6.283 / CR.li[1], CR.li[2], CR.de); luzDe(palDe(L), L.ag ? L.n + L.pal + L.ag : L.pal, 0); U.H.value = L.H; U.vie.value = L.vie;
  costa.armar(L, { Amanecer: .45, Atardecer: 1, Tormenta: .8 }[L.pal] || 0); costa.calidad(save.cal);
  R.domElement.style.transform = L.m === 1 && m !== 'taller' ? 'scaleX(-1)' : ''; // las derechas son la misma ola en espejo
  forma(J.k === 'tubo' ? 0 : L.f || 0, J.k === 'tubo' || L.quieta ? 0 : 1); const kf = L.H + '|' + SH + '|' + [CR.cu, CR.es, CR.pk, CR.s2] + '|' + FA + '|' + FB; if (forA !== kf) { mar.malla(L, FA, FB); forA = kf; } mar.limpiar(); spawn(); basis.set(0, 0, 0, 1); camP.set(-1e4, 0, 0); }
function trick(n, p, t) {
  const rep = combo.filter(c => c.n === n || n.startsWith('Tubo') && c.n.startsWith('Tubo')).length; p = Math.round(p / (1 + rep) / 10) * 10;
  combo.push({ n, p }); comboT = 2.4; comboLost = 0; spec = Math.min(1, spec + p / (con('luz') ? 1300 : 2600)); if (mode === 'play') { sfx('trick'); suceso(n, t); }
}
const comboSum = () => combo.reduce((a, c) => a + c.p, 0), comboMul = () => Math.min(5, 1 + (combo.length - 1) * .5);
function bank() { if (!combo.length) return; const t = Math.round(comboSum() * comboMul() * (con('fuego') ? 1.5 : 1)); if (mode === 'play') { vida.pts += t; if (t > (mejor ? mejor.t : 0)) mejor = { t, n: combo.map(c => c.n).slice(-4).join(' + '), F: rec.slice() }; } score += t; stats.combo = Math.max(stats.combo, t); combo = []; if (mode === 'play') { say('+' + fmt(t)); sfx('bank'); if (t > 2500) { sfx('publico'); if (S.st === 'face') S.cel = 1.1; } banco(t); } }
const nace = () => J.nieve ? nieve.nace() : spawn();
function wipe(why) {
  if (S.st === 'wipe') return; if (con('sombra')) { furia = null; poder.estalla('sombra', S, L.H); if (mode === 'play') { evs.push('sombra'); say('La sombra te salvó'); sfx('sombra'); } nace(); S.safe = 1.6; S.rem = 0; S.lx = undefined; return; } furia = null; S.st = 'wipe'; S.t = 0; S.tube = 0; stats.wipes++; comboLost = combo.length ? 1.6 : 0; comboT = 0; spec *= .5; shake = calm ? 0 : 1; if (!J.nieve) lente = 1;
  if (!J.alas && !J.park) burst(120, { x: S.x, y: S.y, z: S.z }, 5, .8); if (mode === 'play') { say(why); sfx('wipe'); }
}
const FM = () => MITOS.FIRMA[Math.max(0, rider.cfg.per)] || MITOS.FIRMA[0];
/* Lo que el motor de trucos aéreos necesita saber del juego */
const AO = { get tb() { return J.nieve && !J.park ? AIRE.nieve : AIRE.mar; }, get lado() { return J.nieve ? (rider.cfg.postura ? -1 : 1) * (S.sw ? -1 : 1) : -1; }, get asis() { return save.asis; }, get lleno() { return spec >= 1; }, get firma() { return FM(); }, aviso: t => { if (mode === 'play') say(t); }, gasta: t => { spec = 0; lento = .55; if (mode === 'play') { say('¡' + (t.firma ? FM()[0] : t.n) + '!'); sfx('tube'); } } };
/* Catálogo: nombre y cómo se hace (los botones se escriben con su nombre interno entre llaves). Los trucos aéreos salen de aire.js */
const TRU = {
  Pared: [['Golpe al labio', 'Sube a la cresta y baja'], ['Golpe vertical', 'Llega a la cresta casi recto y baja'], ['Cola al aire', '{cut} al golpear el labio'], ['Golpe tendido', '{cut} y {est} al golpear el labio'], ['Golpe con reverso', '{gir} al golpear el labio'], ['Giro de fondo', 'Baja a la base y sube'], ['Carving', 'Inclina la palanca a un lado en media pared y suelta'], ['Carving de potencia', 'Carving con mucha velocidad'], ['Carving con mano al agua', 'Carving con {est}'], ['Carving 360', '{cut} con la palanca atrás'], ['Giros enlazados', 'Tres giros seguidos, arriba y abajo. Dan velocidad'], ['Cutback', '{cut}'], ['Rebote en la espuma', '{cut} cerca de la espuma'], ['Quiebre', '{cut} mientras subes'], ['Giro 180 en la pared', '{gir}, un toque'], ['Giro 360 en la pared', 'Mantén {gir}'], ['Derrape', 'Mantén {gir} con la palanca a un lado'], ['Derrape tendido', 'Derrape con {est}'], ['Cola firme', 'Mantén {gir} con la palanca atrás. Mantiene vivo el combo'], ['Trompo', '{cut} y {gir} a la vez. Gasta un tercio de la barra'], ['Flotante', '{est} en la cresta'], ['Flotante con estilo', 'Flotante con la palanca adelante'], ['Estilo', 'Mantén {est}'], ['Paseo a la punta', '{est} con la palanca adelante. Vale doble con Longboard'], ['Bola', '{est} con la palanca atrás'], ['Cambio de guardia', 'Dos toques a {est}'], ['Salto en la pared', 'Carga con {act} en media pared y suelta'], ['Parado de manos', '{act} y {est} a la vez']],
  Tubo: [['Tubo', 'Palanca atrás para pisar la cola y que la ola te cubra. Adelante para salir'], ['Estilo en el tubo', '{est} dentro'], ['Mano en la pared', '{act} dentro'], ['Tubo tendido', '{cut} dentro'], ['Trompo en el tubo', '{gir} dentro. Gasta un tercio de la barra']],
  Salto: [['Aéreo', 'Sal por el labio con velocidad. Suelta {act} justo en la cresta para llegar más alto'], ['Air reverse', '{gir}: cada toque suma 180, mantener sigue girando'], ['Alley-oop', 'Giro hacia la ola: {gir} con la palanca hacia la pared'], ['Giro con agarre', 'Agarre y giro de 360 o más'], ['Cambio de agarre', 'Dos agarres en el mismo salto'], ['Tabla doble', 'Dos trucos de {cut} en el mismo salto'], ['Caída de revés', 'Cae mirando atrás'], ['Caída limpia', 'Cae derecho y sin agarrar'], ['Caída perfecta', 'Cae justo en la línea'], ['Del tubo al aire', 'Despega al salir del tubo']]
};
/* Carving: un giro sostenido sobre el canto. Cuenta el ángulo recorrido, dónde empieza y cómo se enlaza con el anterior */
function carva(dt, der, tube) {
  const s = Math.abs(S.turn) > .42 && !der && !tube && !S.flo && !S.hs ? Math.sign(S.turn) : 0; if (S.cut || S.hi) S.cL = T;
  if (s === S.cs) { if (s) { S.ca += dt; if (I.est) S.cm += dt; } return; }
  const w = Math.abs(S.th - S.cth), o = S.cs; if (o) {
    if (o > 0 && w > .8 && S.cv < 4 && S.cth < -.15) { trick('Giro de fondo', 70); burst(24, S, 4); enlaza(o); }
    else if (w > .95 && S.v < 6.6 && !(T - S.cL < .5)) { const m = S.cm > .22, f = S.sp > L.c * 1.32; trick(m ? 'Carving con mano al agua' : f ? 'Carving de potencia' : 'Carving', m ? 360 : f ? 320 : 180); burst(f ? 70 : 45, S, 6, .5); enlaza(o); }
  }
  S.cs = s; S.ca = S.cm = 0; S.cth = S.th; S.cv = S.v;
}
function enlaza(o) { S.cN = T - S.cT < 2.6 && o !== S.cO ? S.cN + 1 : 1; S.cT = T; S.cO = o; if (S.cN > 1) S.sp = Math.min(L.c * 1.7, S.sp + L.c * .05); if (S.cN >= 3) trick('Giros enlazados', 150 + Math.min(S.cN, 6) * 90); }
/* Abanico de agua que levanta el canto en un giro */
function abanico(k, n) { for (let i = 0; i < n; i++) { const f = rnd(-.9, .5); emit(S.x + Math.cos(S.th) * f, S.y + .06, S.z + Math.sin(S.th) * .1, S.sp * .5 + rnd(-1.5, 1.5), rnd(1.6, 3.2) + k * 3.4, k * 4.2 * Math.sign(S.turn || 1) + rnd(0, 2.4), i % 3 ? rnd(.05, .15) : rnd(.22, .5) * (1 + k * .5), rnd(.35, .85), 9, i % 3 ? .95 : .4); } }
const giro3 = () => { S.g3 = .001; S.g2 = 0; son('air'); };
function despega(vy, o) { const vx = Math.max(S.sp * Math.cos(S.th), L.c * .97), n = o && o.ol ? 35 : 50; AIRE.entra(S, I); Object.assign(S, { st: 'air', vy: vy * (con('viento') ? 1.15 : 1), vx, y0: S.y, top: 0, rem: 0, pop: 0, ol: 0, tub: 0, tr: 0, nar: 0, bol: 0, man: 0, ten: 0, est: 0, hs: 0, cf: 0, dO: 0, flo: 0, charge: 0, hi: 0, cut: 0, cg: 0, g3: 0, g2: 0, aP: 0 }, o); burst(n, S, 5); son('air'); }
const falta = y => S.vy / 13 + Math.sqrt(Math.max(0, S.vy * S.vy + 26 * (S.y - y))) / 13; // segundos que faltan para caer a una altura
function step(dt) {
  if (furia && (furia.q -= dt) <= 0) furia = null; T += dt; vive(dt); xc += (L.c + Math.sin(T * .37) * L.c * .07 + Math.sin(T * .9) * L.c * .04 + (S.tube ? clamp(S.tubeT - 4, 0, 4) * 1.2 : 0)) * dt; const q = S.x - xc; S.safe -= dt;
  const cE = I.cut && !S.cP, gE = I.gir && !S.gP, eE = I.est && !S.eP, face = S.st === 'face'; S.cP = I.cut; S.gP = I.gir; S.eP = I.est; S.ac = lerp(S.ac || 0, face ? I.up : 0, Math.min(1, dt * 7)); S.fr = lerp(S.fr || 0, face ? I.down : 0, Math.min(1, dt * 9));
  if (face && (cE && I.gir || gE && I.cut) && S.ct < .22 && S.g3 < .6 && !S.tr && !S.c3 && !S.flo && !S.hs && !S.tube && !S.hi && spec >= .34) { S.ct = S.g3 = S.dO = S.sn = 0; S.tr = .001; spec -= .34; son('tube'); }
  if (face && S.ct) { // corte de regreso: arco hacia la espuma y vuelta
    const a = S.ct; S.ct = Math.min(1, S.ct + dt / 1.3); const k = S.ct < .5; S.th = k ? lerp(S.c0, 2.35, ss(0, .5, S.ct)) : lerp(2.35, -.25, ss(.5, 1, S.ct)); S.turn = (k ? 1 : -1) * Math.min(1, Math.sin(Math.PI * (S.ct * 2 % 1)) * 1.5); S.x += (L.c * .98 + Math.cos(S.th) * 3.6) * dt; S.v = clamp(S.v + Math.sin(S.th) * 2 * dt, 3, 6.5); Object.assign(S, pick());
    if (Math.random() < dt * (k ? 110 : 60)) for (let i = 0; i < 6; i++) emit(S.x + Math.cos(S.th) * .7, S.y + .1, S.z, rnd(1, 7), rnd(2, 6), rnd(0, 4), i % 3 ? rnd(.06, .16) : rnd(.35, .8), rnd(.4, .9));
    if (a < .5 && !k) { shake = calm ? 0 : .22; S.cq = q; } if (S.ct >= 1) { S.ct = 0; S.turn = 0; S.sp = Math.max(S.sp * .95, L.c * 1.06); trick('Cutback', 420); if (S.cq < 5.5) trick('Rebote en la espuma', 520); enlaza(1); }
  } else if (face && S.c3) { // vuelta entera sobre el canto
    S.c3 = Math.min(1, S.c3 + dt / 1.15); const e = S.c3 * S.c3 * (3 - 2 * S.c3); S.th = S.c0 + e * Math.PI * 2; S.turn = 1; S.x += (L.c * .97 + Math.cos(S.th) * 3.4) * dt; S.v = clamp(S.v + Math.sin(S.th) * 2.2 * dt, 2.6, 6.4); Object.assign(S, pick());
    if (Math.random() < dt * 90) for (let i = 0; i < 5; i++) emit(S.x - Math.cos(S.th) * .8, S.y + .1, S.z, rnd(-2, 4), rnd(2, 5), rnd(0, 4), i % 3 ? rnd(.06, .16) : rnd(.3, .7), rnd(.4, .9));
    if (S.c3 >= 1) { S.c3 = 0; S.th -= Math.PI * 2; S.turn = 0; S.sp = Math.max(S.sp * .9, L.c); trick('Carving 360', 900); }
  } else if (face && S.sn) { // quiebre: la tabla pivota en seco y vuelve hacia abajo
    S.sn = Math.min(1, S.sn + dt / .52); S.th = lerp(S.c0, -.9, ss(0, .72, S.sn)); S.turn = -Math.sin(Math.PI * Math.min(1, S.sn * 1.25)); S.x += (L.c * .99 + Math.cos(S.th) * 3) * dt; S.v = clamp(S.v + Math.sin(S.th) * 2.6 * dt, 3, 6.6); Object.assign(S, pick()); if (S.sn < .7) abanico(1.25, Math.random() < dt * 160 ? 8 : 0);
    if (S.sn >= 1) { S.sn = 0; S.sp = Math.max(S.sp * .93, L.c * 1.02); trick('Quiebre', 300 + S.sp * 8); shake = calm ? 0 : .18; enlaza(-1); }
  } else if (face) {
    const s = surf(q, S.v), tube = FV > -.45 && q < -1 && S.v < 7.2; if (!tube && S.v < 7.2 && q < -14 - FT && S.safe < 0) return wipe('Te alcanzó la espuma');
    const hx = Math.abs(I.rx) > .38 && Math.abs(I.ry) < .62, aba = I.ry < -.55, arr = I.ry > .55, labio = S.hi || S.v > 6.2 && S.th > .3, lib = !S.flo && !S.hs && !S.tr && !S.g3;
    S.exT += dt; S.tap += dt; S.pop = Math.max(0, S.pop - dt); S.rem = Math.max(0, S.rem - dt / .95); S.cel = Math.max(0, S.cel - dt); if (S.cg) S.cg = Math.max(0, S.cg - dt * 3);
    // GIRO: toque 180, mantener 360. Con la palanca a un lado derrapa; atrás, clava la cola
    if (gE && tube && !S.tr) { if (spec >= .34) { S.tr = .001; spec -= .34; son('tube'); } else AO.aviso('Falta barra'); }
    if (gE && !tube && lib && !labio) { if (hx || aba) { S.dO = hx ? 1 : 2; S.dT = 0; } else giro3(); }
    if (S.dO) { S.dT += dt; if (!I.gir) { if (S.dT < .17 && lib) giro3(); S.dO = 0; } }
    const der = S.dO === 1 && Math.abs(I.x) > .25 && S.sp > 8 && !tube; if (der) { S.der += dt; S.sp -= 3.5 * dt; if (I.est) S.td += dt; } else if (S.der) { if (S.der > .3) { trick(S.td > .25 ? 'Derrape tendido' : 'Derrape', (S.td > .25 ? 380 : 160) + Math.min(S.der, 1.2) * 280); burst(40, S, 5); } S.der = S.td = 0; }
    S.sl += ((der ? I.x : 0) - S.sl) * Math.min(1, dt * 8);
    const cf = S.dO === 2 && S.dT > .17 && !tube && !S.flo; if (cf) { S.cf += dt; S.sp -= 1.2 * dt; if (S.cf < 3) comboT = Math.max(comboT, 1); } else { if (S.cf > .5) trick('Cola firme', 120 + Math.min(S.cf, 3) * 160); S.cf = 0; }
    if (eE) { if (S.tap < .32 && !tube && !S.flo) { S.sw = S.sw ? 0 : 1; S.cg = 1; S.tap = 9; trick('Cambio de guardia', 150); } else S.tap = 0; }
    const hs = I.est && I.act && !tube && !S.flo; if (hs) { S.hs += dt; S.charge = 0; } else { if (S.hs > .6) trick('Parado de manos', 420 + Math.min(S.hs, 3) * 380); S.hs = 0; }
    // AIRE: agacharse carga; soltar en media pared salta, soltar en la cresta despega más alto
    if (S.aP && !I.act && S.charge > .25) { if (S.v < 6.3 && !tube && lib) return despega((5.4 + S.charge * 3.2) * TB.a, { ol: 1 }); S.rl = T; S.rc = S.charge; } S.aP = I.act;
    const nar = I.est && arr && !tube && !S.flo && Math.abs(I.rx) < .4, bol = I.est && aba && !S.flo && !hs && !der;
    if (nar) S.nar += dt; else { if (S.nar > .6) trick('Paseo a la punta', (150 + Math.min(S.nar, 3) * 230) * (rider.cfg.tabla === 2 ? 2 : 1)); S.nar = 0; }
    if (bol) S.bol += dt; else { if (S.bol > .5) trick('Bola', 120 + Math.min(S.bol, 2.5) * 130); S.bol = 0; }
    if (tube && I.act) S.man += dt; else { if (S.man > .5) trick('Mano en la pared', 160 + Math.min(S.man, 3) * 190); S.man = 0; }
    if (tube && I.cut) S.ten += dt; else { if (S.ten > .4) trick('Tubo tendido', 220 + Math.min(S.ten, 3) * 260); S.ten = 0; }
    if (S.tr) { S.tr += dt / .75; if (S.tr >= 1) { S.tr = 0; trick(tube ? 'Trompo en el tubo' : 'Trompo', tube ? 1300 : 650); burst(40, S, 5); } }
    // CUTBACK: corte de regreso. Subiendo, quiebre; palanca atrás, vuelta de 360
    if (cE && !tube && lib && !labio && S.v < 6.7) {
      if (aba && S.v > 3.3 && S.v < 6 && q > -1 && T - S.cG > 2) { S.c3 = .001; S.c0 = S.th; S.cs = 0; S.cG = T; son('tube'); return; }
      if (hx && I.rx > 0 && S.v > 4.1 && S.th > .1) { S.sn = .001; S.c0 = S.th; S.cs = 0; S.cL = T; son('corte'); return; }
      S.ct = .001; S.c0 = S.th; S.cs = 0; S.cL = T; son('corte'); return;
    }
    if (S.g3) { S.g3 += dt / .42; if (S.g3 >= 1) { if (S.g2 < 0) S.g3 = S.g2 = 0; else if (I.gir && !S.g2) { S.g2 = 1; S.g3 = .001; } else { S.g3 = 0; S.sp = Math.max(S.sp * .95, 4); if (!S.g2) S.sw = S.sw ? 0 : 1; trick(S.g2 ? 'Giro 360 en la pared' : 'Giro 180 en la pared', S.g2 ? 560 : 240); burst(40, S, 5); } } }
    if (S.flo && (arr || I.act)) S.fe += dt;
    if (I.est && !S.flo && !nar && !bol && !hs && !der && !S.cs && !S.hi && !I.cut) S.est += dt; else { if (S.est > .5) trick(tube ? 'Estilo en el tubo' : 'Estilo', (tube ? 220 : 90) + Math.min(S.est, 2.5) * (tube ? 260 : 110)); S.est = 0; }
    // dirección analógica: a más palanca, giro más cerrado; con la palanca libre la tabla busca sola la media pared
    const w = ss(.04, .24, Math.abs(I.x)), rate = 3.15 * save.sen * TB.g * (1 - .25 * S.charge) * (der ? 1.4 : 1) * (S.est ? .55 : 1) * clamp(1.12 - (S.sp / L.c - 1) * .3, .8, 1.12); S.turn += (I.x - S.turn) * Math.min(1, dt * 11);
    S.th += S.turn * rate * dt * w + (clamp((5 - S.v) * .3, -.5, .5) - S.th) * Math.min(1, dt * 2.6) * (1 - w);
    // la palanca hacia la pared lleva al ángulo de despegue; con la palanca atrás permite el corte de regreso
    if (S.th > 1.1 && I.down < .5) S.th += (1.1 - S.th) * Math.min(1, dt * 14);
    S.th = clamp(S.th, -1.5, 2.6);
    carva(dt, der, tube);
    const sl = Math.max(0, s.ty), eq = L.c * 1.2 * TB.v * (con('rayo') ? 1.15 : 1), k = 6.4 / (eq * eq);
    let ac = 7.6 * sl * (Math.cos(S.th) > -.2 ? 1 : .3) - 9.8 * s.ty * Math.sin(S.th) * (S.th > 0 ? .62 : 1) - k * S.sp * S.sp - Math.abs(S.turn) * .8;
    ac += 7.5 * I.up; if (!cf) ac -= (tube ? 7 : 13) * I.down; if (q > 30) ac -= (q - 30) * .4;
    // al frenar a fondo la ola empuja antes de la espuma: se puede esperar el tubo sin que te trague; pasados 4 s dentro, la espuma gana terreno (en Experto no hay empuje)
    const vm = save.asis && Math.cos(S.th) > .5 ? L.c * (S.tube && S.tubeT > 4 ? .88 : 1) - Math.sqrt(2 * (save.asis > 1 ? 4.5 : 6.5) * Math.max(0, q + 14 + FT - 4.2)) : 4;
    S.sp = clamp(S.sp + ac * dt, clamp(vm, 4, L.c * .99), L.c * 2);
    S.x += S.sp * Math.cos(S.th) * dt; let vs = S.sp * Math.sin(S.th);
    S.v += vs / s.len * dt; if (S.t < 9) S.t += dt;
    // flotante sobre la cresta
    if (I.est && !I.cut && !I.act && !tube && (S.flo || S.v > 6.2 && I.rx > -.3) && S.sp > L.c * .72 && S.flo < 3 || S.flo && I.est && S.flo < 3 && S.sp > L.c * .72) { S.flo += dt; S.v += (8.3 - S.v) * Math.min(1, dt * 7); S.th += (0 - S.th) * Math.min(1, dt * 9); S.sp -= 1.1 * dt; S.hi = 0; if (Math.random() < dt * 50) emit(S.x - .5, S.y, S.z, rnd(1, 4), rnd(1, 3), rnd(0, 3), rnd(.4, .9), .7); }
    else if (S.flo) { if (S.flo > .4) trick((S.fe > .4 ? 'Flotante con estilo ' : 'Flotante ') + S.flo.toFixed(1) + ' s', 160 + S.flo * 330 + Math.min(S.fe, 3) * 220); S.flo = S.fe = 0; S.v = 6.7; S.th = -.75; S.hi = 0; burst(40, S, 4); }
    if (S.v < 2.35) { S.v = 2.35; S.th = Math.max(S.th, 0); S.sp -= 5 * dt; }
    S.charge = clamp(S.charge + (I.act ? dt * 1.6 : -dt * 4), 0, 1);
    // tubo
    if (tube) {
      if (!S.tube) { S.tube = 1; S.tubeT = 0; son('tube'); } S.tubeT += dt; stats.tube += dt; stats.tmax = Math.max(stats.tmax, S.tubeT); comboT = Math.max(comboT, 1.2);
      S.v = clamp(S.v, 3.3, 6.7); S.th += Math.sin(T * 3.1) * .35 * dt; if (S.v >= 6.7) S.th = Math.min(S.th, .1);
      if (q < -14 - FT && S.safe < 0) return wipe('Te alcanzó la espuma');
    } else if (S.tube) { S.tube = 0; if (S.tubeT > .45) { S.exT = 0; trick('Tubo ' + S.tubeT.toFixed(1) + ' s', (250 + S.tubeT * 420) * (con('agua') ? 2 : 1)); burst(40, S, 4); if (S.tubeT > 1.1) escupe(); } }
    // golpes de labio
    if (S.v > 6 && S.th > .5) { if (!S.hi) S.hiM = S.hB = S.hv = 0; S.hi = 1; S.topT = 0; S.hiM = Math.max(S.hiM, S.th); } S.topT += dt; if (S.hi) { S.hv = Math.max(S.hv, S.v); if (I.cut || I.gir) S.hB = I.cut ? I.est || S.hB === 3 ? 3 : 1 : 2; }
    if (S.hi && S.th < -.12 && !tube) { S.hi = 0; if (S.topT < .9) { const b = S.hB, ve = S.hiM > 1.02, pf = S.hv > 6.62 && S.topT < .42; trick(['', 'Cola al aire', 'Golpe con reverso', 'Golpe tendido'][b] || (ve ? 'Golpe vertical' : 'Golpe al labio'), ([0, 420, 440, 480][b] || (ve ? 240 : 160)) + S.sp * 14 + (pf ? 160 : 0)); if (b === 2 && !S.g3) { S.sw = S.sw ? 0 : 1; S.g3 = .001; S.g2 = -1; } enlaza(-1); burst(pf ? 100 : 60, S, pf ? 7 : 6, .55); shake = calm ? 0 : pf ? .4 : .25; son('corte'); if (pf) { stats.perf++; AO.aviso('¡Justo en el labio!'); } } }
    if (S.topT > 1.2) S.hi = 0;
    if (S.th > 1.9) S.cut = 1; if (S.cut && S.th < .7) { S.cut = 0; trick('Cutback', 420); if (q < 3) trick('Rebote en la espuma', 520); burst(50, S, 5); }
    // despegue
    if (S.v > 7 && !tube && !S.flo) {
      vs = S.sp * Math.sin(S.th);
      if (vs > 4.2) { const pf = T - S.rl < .22, ch = pf ? S.rc : S.charge; despega(Math.min(12.5, 1.6 + (vs * .74 + ch * 2.8) * TB.a) * (pf ? 1.12 : 1), { tub: S.exT < 2.2 }); if (pf) { stats.perf++; AO.aviso('¡Despegue perfecto!'); } }
      else { S.v = 7; S.th -= dt * 6; }
    }
    if (S.st === 'face') { Object.assign(S, pick()); const g = Math.abs(S.turn); if (S.sp > 7 && Math.random() < dt * (20 + 80 * g)) abanico(g * clamp(S.sp / L.c - .3, .3, 1.3), g > .55 ? 9 : 5); }
  } else if (S.st === 'air') {
    S.t += dt; S.vy -= 13 * dt; S.y += S.vy * dt; if (save.asis && q < 2) S.vx = Math.max(S.vx, L.c + (2 - q) * .8 * save.asis); S.x += S.vx * dt; const s = surf(q, 5.2); S.z += (s.z + .3 - S.z) * Math.min(1, dt * 1.8); S.top = Math.max(S.top, S.y - S.y0);
    AIRE.paso(S, I, dt, falta(s.y), AO); if (S.vy < 0 && S.y <= s.y + .05) land(q);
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
/* Soplo del tubo: el aire comprimido sale por la boca, empuja al surfista y moja la cámara */
function escupe() { for (let i = 0; i < 90; i++) { const a = rnd(-15, -4); emit(xc + a, L.H * rnd(.12, .5), L.H * rnd(.25, .75), L.c + rnd(9, 20), rnd(-.5, 2), rnd(-.5, 1.5), i % 3 ? rnd(.9, 2.4) : rnd(.08, .2), rnd(.6, 1.5), i % 3 ? 1.5 : 8, i % 3 ? .4 : .9); } S.sp = Math.max(S.sp, L.c * 1.5); lente = 1; shake = calm ? 0 : .3; son('soplo'); AO.aviso('¡El tubo te escupe!'); }
function land(q) {
  if (q < -2.5) return wipe('Caíste detrás del labio');
  const c = AIRE.cae(S, { tol: TB.e * (con('tierra') ? 1.7 : 1), asis: save.asis, firme: con('tierra'), firma: FM(), nom: n => n < 0 ? 'Air reverse' : 'Alley-oop' }); if (c.mal) return wipe(c.mal);
  stats.air = Math.max(stats.air, S.top); stats.spin = Math.max(stats.spin, c.deg); const algo = c.L.length;
  for (const [n, p, t] of c.L) trick(n, p, t); if (S.fl) activa(); if (!algo) trick(S.ol ? 'Salto en la pared' : 'Aéreo', 90 + S.top * 40);
  if (c.n % 2 && !S.ol) trick('Caída de revés', 160); if (S.tub) trick('Del tubo al aire', 900);
  const pf = algo && c.limpio && c.err < 6; if (pf) { trick('Caída perfecta', 380); stats.perf++; } else if (c.limpio && algo) trick('Caída limpia', 200);
  AIRE.entra(S, I); if (c.n % 2) S.sw = S.sw ? 0 : 1; Object.assign(S, { st: 'face', tube: 0, v: 5.2, th: -.45, turn: 0, ct: 0, g3: 0, g2: 0, c3: 0, sn: 0, dO: 0, safe: .8, cae: 1, flo: 0, der: 0, est: 0, sl: 0, nar: 0, bol: 0, tr: 0, man: 0, ten: 0, fe: 0, ol: 0, hs: 0, cf: 0, cg: 0, td: 0, cs: 0, cm: 0, tub: 0, aP: 0, exT: 9 }); rider.golpe(c.limpio ? 5 : 8);
  S.sp = Math.max(L.c * (pf ? 1.42 : c.limpio ? 1.3 : .95), S.vx); burst(pf ? 100 : 70, S, 5, .6); shake = calm ? 0 : .35; if (mode === 'play') { sfx('land'); say(pf ? '¡Caída perfecta!' : c.limpio ? '' : 'Caída justa'); }
}

/* ---------- Piloto automático del menú y de las pruebas ---------- */
const bot = { plan: 'pump', t: 0, n: 0, e: 0 }, BTA = [['gir', 0, 0], ['act', -1, -1], ['gir', 0, -1], ['act', 0, 0], ['cut', 0, 0], ['gir', 1, -1], ['est', 0, 1], ['act', -1, 0], ['gir', 0, 1], ['est', 1, 0], ['act', 0, 1], ['cut', 1, 0]];
const fijaI = o => { o.rx = o.x || -o.dx; o.ry = o.y || o.dy; o.up = Math.max(0, o.y); o.down = Math.max(0, -o.y); };
function drive(o, dt) {
  if (J.nieve) { nieve.piloto(o, dt); return fijaI(o); }
  const q = S.x - xc; Object.assign(o, { x: 0, y: 0, dx: 0, dy: 0, act: 0, cut: 0, gir: 0, est: 0 }); bot.t += dt;
  if (S.st === 'air') { // un truco distinto en cada salto, siempre que quepa en el tiempo de vuelo
    const rem = falta(surf(q, 5.2).y), [b, dx, dy] = BTA[bot.n % BTA.length], t = AIRE.mar[b][AIRE.dir(dx, dy)]; if (S.t < .1) bot.e = 0;
    if (spec >= 1 && rem > 1.55 && !AIRE.hace(S)) o.gir = o.est = 1; else if (S.t > .13 && !S.fl && (bot.e || rem > AIRE.falta(S, t) + .35)) { if (!bot.e) bot.e = S.t; const u = S.t - bot.e; if (t.k === 'g' ? rem > .42 : u < .12) o[b] = 1; if (u < .12) { o.dx = dx; o.dy = dy; } }
    bot.plan = 'pump'; bot.t = 0; return fijaI(o);
  }
  if (S.st === 'wipe') { bot.plan = 'pump'; bot.t = 0; return fijaI(o); }
  if (bot.plan === 'pump') { o.y = 1; if (bot.t > 1.3 && q > 4) { bot.n++; bot.plan = bot.n % 3 === 0 ? 'tube' : 'down'; bot.t = 0; } }
  else if (bot.plan === 'tube') { if (q > -5 && bot.t < 6) o.y = q > -3 ? -1 : 0; else { o.y = 1; if (q > 5) { bot.plan = 'down'; bot.t = 0; } } if (bot.t > 7) o.y = 1; }
  else if (bot.plan === 'down') { o.y = 1; o.act = 1; if (S.v > 3.5) o.x = S.th > -.8 ? -1 : 0; else { bot.plan = 'up'; bot.t = 0; } if (bot.t > 2) bot.plan = 'up'; }
  else { o.y = 1; o.act = 1; o.x = S.th < 1 ? 1 : .2; if (bot.t > 2.5) { bot.plan = 'pump'; bot.t = 0; } }
  fijaI(o);
}

/* ---------- Dibujo por cuadro ---------- */
const basis = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), M = new THREE.Matrix4(), camP = v3(-1e4, 0, 0), camL = v3(0, 0, 0); let tc = 0, rol = 0;
const gira3 = (x, y, z, a) => man.quaternion.multiply(qb.setFromAxisAngle(v3(x, y, z).normalize(), a));
/* De la marcha y la normal a la postura final: base, mortal, cuerpo tumbado, giro y maniobras sobre la tabla */
function orienta(F, N, dt, kb) {
  const Z = v3(0, 0, 0).crossVectors(F, N).normalize(), P2 = Math.PI * 2, sw = S.sw ? -1 : 1; N.crossVectors(Z, F).normalize(); M.makeBasis(F, N, Z); qa.setFromRotationMatrix(M); basis.slerp(qa, 1 - Math.exp(-dt * kb)); man.quaternion.copy(basis);
  if (S.fi && S.fA % 1) { const t = AIRE.T[S.fi], e = t.firma ? FM()[1] : [t.ax[0], 0, t.ax[1]]; gira3(e[0], e[1], e[2], S.fA * P2); }
  if (S.iA) gira3(1, 0, 0, Math.sin(Math.PI * S.iA) * S.im * (S.is || 1));
  gira3(0, 1, 0, S.rot + (S.sw ? Math.PI : 0) + (S.re || 0));
  if (S.st === 'face') {
    if (Math.abs(S.sl) > .01) gira3(0, 1, 0, S.sl * .75); if (S.g3) gira3(0, 1, 0, (S.g2 < 0 ? ss(0, 1, S.g3) - 1 : S.g2 + ss(0, 1, S.g3)) * Math.PI);
    if ((S.fr > .02 || S.ac > .02) && !S.cf) gira3(0, 0, 1, (S.fr * .2 - S.ac * .05) * sw); // pisar la cola levanta la punta
    if (S.cf) gira3(0, 0, 1, Math.min(1, S.cf * 5) * .3 * sw); if (S.cg) gira3(0, 1, 0, S.cg * Math.PI); if (S.tr) gira3(0, 1, 0, ss(0, 1, S.tr) * P2);
  }
  if (S.st === 'wipe') { const w = S.t; man.quaternion.multiply(qb.setFromEuler(new THREE.Euler(w * 5, w * 3, w * 6))); if (!S.nie) { rider.board.position.set(-w * 1.5, w * 2.6 - w * w * 2, w * 1.9); rider.board.rotation.set(w * 4, w * 5, w * 3); } if (w > .95 && !S.nie) man.visible = false; return; }
  const t = S.bi && S.bt < 1 ? AIRE.T[S.bi] : null, e = t ? ss(0, 1, S.bt) * P2 : 0; rider.board.position.set(0, t ? -(.34 + .5 * Math.abs(t.v[2])) * Math.sin(Math.PI * S.bt) : 0, 0); if (t) rider.board.rotation.set(t.v[0] * e, t.v[1] * e, t.v[2] * e); else rider.board.rotation.set(0, 0, 0);
}
function primera(px, py, pz) { rider.head.visible = false; const hp = v3(0, .1, 0).add(rider.R.head.h).applyMatrix4(rider.bones[5].matrixWorld).applyQuaternion(man.quaternion).add(man.position); cam.position.copy(hp).add(v3(.12, .12, .05)); cam.fov = 84; cam.updateProjectionMatrix(); cam.lookAt(hp.x + px, hp.y + py, hp.z + pz); }
function draw(dt) {
  U.t.value += dt; if (ed && ed !== 'dios') return estudio(dt); lente = Math.max(0, lente - dt * .6); rider.head.visible = true;
  if (J.nieve) nieve.cuadro(dt); else cuadroMar(dt);
  const pp = save.cam === 3 && mode === 'play' && S.st !== 'wipe'; tiron += ((mode === 'play' && !calm && !pp ? J.nieve ? clamp((S.sp - 19) / 12, 0, 1) : clamp((S.sp / L.c - 1.3) * 2, 0, 1) : 0) - tiron) * Math.min(1, dt * 4);
  rol += ((mode !== 'play' || calm || pp ? 0 : S.st === 'air' ? clamp(S.rv * .012, -.07, .07) : -S.turn * .06 * Math.min(1, S.sp / 9)) - rol) * Math.min(1, dt * 5); if (cine.on) cineCam(dt); else if (Math.abs(rol) > .001) cam.rotateZ(rol);
  efectos(dt); mar.sky.position.copy(cam.position);
  dl.position.copy(U.sun.value).multiplyScalar(30).add(man.position); if (!J.nieve) dl.position.z += 26; dl.target.position.copy(man.position); mar.sombra(dl); post(scene, cam);
}
function cuadroMar(dt) {
  U.xc.value = xc; mar.sea.position.x = xc; mar.pico(xc, CR.pi);
  if (CR.ro && dt) for (let i = Math.random() < CR.ro * dt * 90 ? 2 : 0; i--;) { const q = rnd(-3, 34), e = surf(q, 9.6); emit(xc + q, e.y, e.z, L.c * .2 + rnd(-1, 1), rnd(1.5, 4.5) * CR.ro, -rnd(3, 9) * CR.ro, rnd(.25, .9) * (.5 + L.H * .09), rnd(.7, 1.5), 1.6, .24); }
  const q = S.x - xc, s = surf(q, S.st === 'air' ? 5.2 : S.v), n = v3(0, -s.tz, s.ty), up = v3(0, s.ty, s.tz);
  if (n.y < 0 && n.z < 0) n.negate();
  let F, N;
  if (S.st === 'air') { F = v3(1, clamp(S.vy * .035, -.4, .5), -.05).normalize(); N = v3(0, 1, .18); }
  else { F = v3(Math.cos(S.th), 0, 0).addScaledVector(up, Math.sin(S.th)); N = n.clone(); const rt = v3(0, 0, 0).crossVectors(F, N); N.addScaledVector(rt, -S.turn * (.42 + .3 * Math.min(1, S.cs ? S.ca * 2.4 : S.c3 || S.sn ? 1 : 0))).normalize(); }
  orienta(F, N, dt, S.st === 'air' ? 5 : 14); man.position.set(S.x, S.y, S.z).addScaledVector(n, S.st === 'face' ? .045 : 0); setPose(dt);
  // estela
  if (cine.on && !cine.av && trail.length > 1) trail.shift(); dist += S.sp * dt; if (S.st === 'face') { trail.unshift({ x: S.x - Math.cos(S.th) * .7, v: S.v, w: .17 + Math.abs(S.turn) * .34 + Math.abs(S.sl) * .5, d: dist }); } else trail.unshift({ x: S.x, v: S.v, w: 0, d: dist });
  if (trail.length > NT) trail.length = NT;
  for (let i = 0; i < NT; i++) {
    const p = trail[Math.min(i, trail.length - 1)]; if (i < trail.length) { p.v = Math.min(9.4, p.v + dt * .55); p.w += p.w ? dt * .45 : 0; }
    const e = surf(p.x - xc, p.v), ny = -e.tz, nz = e.ty, k = p.w ? (1 - i / NT) : 0, w = p.w;
    tp.set([p.x, e.y - e.ty * w + ny * .05, e.z - e.tz * w + nz * .05, p.x, e.y + e.ty * w + ny * .05, e.z + e.tz * w + nz * .05], i * 6); ta[i * 2] = ta[i * 2 + 1] = k * .95 * (i ? 1 : .3); tu[i * 4] = -1; tu[i * 4 + 2] = 1; tu[i * 4 + 1] = tu[i * 4 + 3] = p.d;
  }
  mar.estela(); mar.parts(dt); if (S.tube && S.tubeT > .4 && Math.random() < dt * .7) lente = Math.max(lente, .4);
  // cámara: corta al interior del tubo y sale por la boca, sin cruzar el labio
  const den = S.st === 'face' && (S.tube && S.tubeT > .22 || S.den && q < 5.2); if (den && tc < .5 || !den && S.den && S.st !== 'face') { tc = den ? 1 : 0; camP.x = -1e4; } S.den = den; tc += ((den ? 1 : 0) - tc) * (1 - Math.exp(-dt * 4)); const h = L.H, por = innerWidth < innerHeight ? 1.25 : 1;
  const ax = S.st === 'air' ? 1 : 0, al = ax * Math.min(S.top || 0, 6), cm = save.cam, ac = 1 - .27 * ax * ss(0, .55, S.t) * ss(.4, 2.4, S.top || 0), // en el aire se acerca, para que se lea el truco
     out = cm === 1 ? v3(S.x - 6.6 * por, Math.max(1.5, S.y * .55 + h * .36 + .7 + ax * .5), Math.max(S.z, 0) * .45 + h * 1.12 + 2.2 * por)
    : cm === 2 ? v3(S.x + 1.5, Math.max(1.3, S.y * .6 + h * .2 + .5), Math.max(S.z, 0) + h * .55 + 3 * por) : v3(S.x - (3.3 * por + al * .16) * ac, Math.max(1.3, S.y * .8 + h * .13 + .75 + ax * .2), Math.max(S.z, 0) * .8 + (h * .45 + 1.5 * por + al * .22) * ac);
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
  if (cm === 3 && mode === 'play' && S.st !== 'wipe') primera(6, -.5 + S.th * 1.6, .5 - S.turn * .8);
  costa.mover(cam.position.x);
}

/* ---------- Repetición: guarda los últimos 11 segundos y los reproduce con cámaras de cine ---------- */
const rec = []; let mejor = null, recT = 0;
function graba(dt) { rec.push({ dt, S: { ...S }, I: { ...I }, xc, T, em: ems, ev: evs, fu: furia ? furia.t : S.fl ? tipoP() : '', fk: FK, ex: J.nieve ? nieve.graba() : 0 }); ems = []; evs = []; recT = 0; for (let i = rec.length - 1; i >= 0; i--) if ((recT += rec[i].dt) > 11) { rec.splice(0, i); break; } }
const cine = { on: 0, fu: '', av: 1, t: 0, dur: 0, pau: 0, vel: .5, cam: 0, a: .7, h: .16, d: 7.5, k: -1, corte: 1 }, CC = ['Automática', 'Dron', 'A ras del suelo', 'Detrás', 'Libre'], CV = [.25, .5, 1], LS = ['x', 'y', 'z', 'th', 'rot', 'turn', 'v', 'sp', 'bt', 't', 'ct', 'c3', 'g3', 'hs', 'sl', 'tr', 'cg', 'ac', 'fr', 'fA', 'iA', 'gw', 'sn', 'rem', 'yaw', 'can', 'vx', 'vy', 'vz', 'nx', 'ny', 'nz', 'riel'];
function abreCine(F, tit) {
  if (!F || F.length < 20) return; cine.g = { S, xc, T, fk: FK, ex: J.nieve ? nieve.graba() : 0, I: { ...I }, mode, trail, dist, furia, bv: boya.g.visible }; boya.g.visible = false; cine.F = F; cine.dur = F.reduce((a, f) => a + f.dt, 0) - F[F.length - 1].dt; Object.assign(cine, { on: 1, t: 0, pau: 0, vel: .5, cam: 0, i: 0, acu: 0 }); mode = 'cine'; furia = null; rebobina();
  $('over').hidden = $('hud').hidden = true; $('cine').hidden = false; $('ctit').textContent = tit; pinta(); $('cp').focus({ preventScroll: true });
}
function rebobina() { mar.limpiar(); poder.limpiar(); trail = []; camP.x = -1e4; cine.i = 0; cine.acu = 0; cine.corte = 1; S = { ...cine.F[0].S, lx: undefined }; xc = cine.F[0].xc; man.visible = true; }
function cierraCine() { const g = cine.g; cine.on = 0; $('cine').hidden = true; $('foto').hidden = true; mar.limpiar(); poder.limpiar(); S = g.S; xc = g.xc; T = g.T; if (J.nieve) nieve.repone(g.ex); else mezcla(g.fk); mode = g.mode; trail = g.trail; dist = g.dist; furia = g.furia; Object.assign(I, g.I); boya.g.visible = g.bv; camP.x = -1e4; S.lx = undefined; man.visible = S.st !== 'wipe' || S.t < .95; $('over').hidden = $('hud').hidden = false; $('b1').focus(); }
function pasoCine(dt) {
  const F = cine.F, d = cine.pau ? 0 : dt * cine.vel; cine.t += d; if (cine.t >= cine.dur) { cine.t = 0; rebobina(); }
  const i0 = cine.i; while (cine.i < F.length - 2 && cine.acu + F[cine.i].dt <= cine.t) { cine.acu += F[cine.i].dt; cine.i++; const f = F[cine.i]; for (const e of f.em) mar.emit(...e); for (const e of f.ev) poder.estalla(e, f.S, J.nieve ? 3 : L.H); if (f.S.cae && !F[cine.i - 1].S.cae) rider.golpe(5); }
  cine.av = cine.i !== i0; const a = F[cine.i], b = F[cine.i + 1], u = clamp((cine.t - cine.acu) / a.dt, 0, 1), lx = S.lx; S = { ...a.S, lx }; if (a.S.st === b.S.st) for (const k of LS) { const q = b.S[k] - a.S[k]; if (Math.abs(q) < (k === 'x' ? 3 : k === 't' ? .2 : .8)) S[k] = a.S[k] + q * u; } xc = lerp(a.xc, b.xc, u); T = a.T; if (J.nieve) nieve.repone(a.ex, b.ex, u); else mezcla(lerp(a.fk, b.fk, u)); cine.fu = a.fu; Object.assign(I, a.I); man.visible = S.st !== 'wipe' || S.t < .95; rider.body.visible = true;
  draw(cine.pau ? .0001 : Math.max(d, .0001)); if (!cine.arr) $('cr').value = cine.t / cine.dur * 1000;
}
function salta(k) { const f = clamp(k, 0, .999) * cine.dur; rebobina(); cine.t = f; while (cine.i < cine.F.length - 2 && cine.acu + cine.F[cine.i].dt <= f) { cine.acu += cine.F[cine.i].dt; cine.i++; const g = cine.F[cine.i]; if (f - cine.acu < .5) for (const e of g.em) mar.emit(...e); } S = { ...cine.F[cine.i].S, lx: undefined }; }
const cP = v3(0, 0, 0), cL = v3(0, 0, 0);
function cineCam(dt) {
  const h = J.nieve ? 2 : L.H, por = innerWidth < innerHeight ? 1.5 : 1, P = man.position, tramo = Math.floor(cine.t / 3.4) % 2, k = cine.cam ? cine.cam : S.tube && S.tubeT > .2 ? 5 : S.st === 'air' ? 2 : tramo ? 1 : 3, W = v3(0, 0, 0), t = cine.t;
  if (k === 1) W.set(P.x + 6.4 - t * .25, P.y * .5 + h * .55 + 1.6, Math.max(P.z, 0) + 6.6 * por); else if (k === 2) W.set(P.x + 4.4, 1.15 + h * .06, Math.max(P.z, 0) + 3.4 * por + h * .4); else if (k === 3) W.set(P.x - 4.6 * por, P.y * .8 + 1.5, Math.max(P.z, 0) + h * .42 + 2 * por);
  else if (k === 5) W.set(P.x + 5.4, h * .34, h * .66); else { const d = cine.d * por; W.set(P.x + Math.sin(cine.a) * Math.cos(cine.h) * d, P.y + .5 + Math.sin(cine.h) * d, P.z + Math.cos(cine.a) * Math.cos(cine.h) * d); }
  if (J.nieve) nieve.camara(W, k, P, por, t); else { if (k !== 5) { const q = W.x - xc; W.z = Math.max(W.z, lerp(h * .5, h * 2.05 + 1.4, ss(5, -1, q))); } W.y = Math.max(W.y, .7); }
  const M2 = v3(P.x + (k === 3 ? .8 : 0), P.y + (S.st === 'wipe' ? -.1 : k === 4 || k === 5 ? .4 : .25), P.z), dx = cine.px === undefined ? 0 : clamp(P.x - cine.px, -1, 60); if (cine.corte || k !== cine.k) { cP.copy(W); cL.copy(M2); cine.corte = 0; } else { cP.x += dx; cL.x += dx; const e = 1 - Math.exp(-Math.max(dt / (cine.pau ? .01 : cine.vel), .001) * 5); cP.lerp(W, cine.cam === 4 ? 1 : e); cL.lerp(M2, 1 - (1 - e) ** 2); } cine.px = P.x; cine.k = k;
  cam.position.copy(cP); cam.fov = k === 5 ? 58 : 40; cam.updateProjectionMatrix(); cam.lookAt(cL); rider.head.visible = true;
}
function pinta() { $('cp').textContent = cine.pau ? 'Seguir' : 'Pausa'; $('cc').textContent = 'Cámara: ' + CC[cine.cam]; $('cv').textContent = 'Velocidad: ' + { .25: '1/4', .5: '1/2', 1: 'normal' }[cine.vel]; }
function foto() { draw(.0001); const a = R.domElement, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = a.width; c.height = a.height; if (!J.nieve && L.m === 1) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(a, 0, 0); const u = c.toDataURL('image/jpeg', .94); $('fi').src = u; $('fd').href = u; $('fd').textContent = 'Guardar foto'; $('foto').hidden = false; cine.pau = 1; pinta(); vida.fot++; store(); trofeos(); $('fx').focus(); }
$('cp').onclick = () => { cine.pau = !cine.pau; pinta(); }; $('cc').onclick = () => { cine.cam = (cine.cam + 1) % 5; pinta(); }; $('cv').onclick = () => { cine.vel = CV[(CV.indexOf(cine.vel) + 1) % 3]; pinta(); }; $('cf').onclick = foto; $('cx').onclick = cierraCine; $('fx').onclick = () => { $('foto').hidden = true; $('cf').focus(); };
let baja = null; if (window.claude && claude.use) claude.use('downloads').then(d => baja = d, () => 0);
$('fd').onclick = e => { if (!baja) return; e.preventDefault(); const b = atob($('fd').href.split(',')[1]), u = Uint8Array.from(b, c => c.charCodeAt(0)), t = m => $('fd').textContent = m; baja.save({ filename: 'lorenzo-and-the-boys.jpg', data: new Blob([u], { type: 'image/jpeg' }) }).then(() => t('Foto guardada'), x => t(x && x.code === 'declined' ? 'Guardar foto' : 'No se pudo guardar')); };
$('cr').addEventListener('input', e => { cine.arr = 1; salta(e.target.value / 1000); }); $('cr').addEventListener('change', () => cine.arr = 0); $('b4').onclick = () => mode === 'pause' ? abreCine(rec.slice(), 'Repetición') : mejor && abreCine(mejor.F, 'Tu mejor momento: ' + (mejor.r || fmt(mejor.t)));
{ let px = null, py = 0; const c = $('c'); c.addEventListener('pointerdown', e => { if (cine.on) { px = e.clientX; py = e.clientY; c.setPointerCapture(e.pointerId); } }); c.addEventListener('pointermove', e => { if (!cine.on || px === null) return; if (cine.cam !== 4) { cine.cam = 4; pinta(); } cine.a = clamp(cine.a - (e.clientX - px) * .007 * (!J.nieve && L.m === 1 ? -1 : 1), J.nieve ? -9 : -1.5, J.nieve ? 9 : 1.5); cine.h = clamp(cine.h + (e.clientY - py) * .005, -.05, 1.2); px = e.clientX; py = e.clientY; }); addEventListener('pointerup', () => px = null); c.addEventListener('wheel', e => { if (cine.on) { cine.cam = 4; pinta(); cine.d = clamp(cine.d * (1 + e.deltaY * .001), 3, 16); } }, { passive: true }); }

/* ---------- Taller: vista del surfista ---------- */
const est = new THREE.Scene(), giro = { a: .5, h: .12, d: 5.2, v: 0 }; let ed = 0;
{ const f = new THREE.Mesh(new THREE.CircleGeometry(120, 64), new THREE.MeshStandardMaterial({ color: 0x8f7752, roughness: .95, bumpMap: (t => (t.needsUpdate = true, t.repeat.set(70, 70), t))(U.wt.value.clone()), bumpScale: .01 })); f.rotation.x = -Math.PI / 2; f.position.y = -.42; f.receiveShadow = true; est.piso = f.material;
  const l = new THREE.DirectionalLight(0xfff0dc, 2.1); l.position.set(3, 6, 5); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -2.4; c.right = c.top = 2.4; c.far = 20; l.shadow.normalBias = .015; l.shadow.bias = -.0006; const s = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), mar.skyMat); est.add(f, l, s); }
function estudio(dt) {
  est.environment = mar.envTex(); if (man.parent !== est) est.add(man); man.visible = true; const tb = ed === 'tabla'; giro.v *= Math.exp(-dt * 3); giro.a += giro.v * dt + (giro.v ? 0 : 0);
  man.position.set(0, tb ? .55 : 0, 0); man.quaternion.setFromEuler(new THREE.Euler(tb ? Math.PI / 2.4 : 0, 0, tb ? 0 : 0)); rider.body.visible = !tb; rider.board.position.set(0, 0, 0); rider.board.rotation.set(0, tb ? 0 : 0, 0);
  if (rider.nv === 3) rider.vuela({ ab: 0, gi: 0, pr: 0, c: .12 + Math.sin(U.t.value * .9) * .08, fl: .2 }, dt); else rider.pose({ dx: 1, ws: -1, up: v3(0, 1, 0), c: .4 + Math.sin(U.t.value * .9) * .12, l: Math.sin(U.t.value * .6) * .3, spin: 0 }, dt);
  const w = innerWidth > 800, d = tb ? 3.9 * Math.max(.86, rider.S.L / 2) : giro.d * (w ? 1 : 1.5); cam.fov = 34; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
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
  if (k === 'carne') { hiss(t, .16, 1, 900, 'lowpass'); hiss(t + .03, .5, .8, 260, 'lowpass'); tone(82, t, .22, .5, 'sine', 30); for (let i = 0; i < 6; i++) { hiss(t + .05 + i * rnd(.03, .07), .07, .5, rnd(1400, 3200)); tone(rnd(140, 260), t + .08 + i * .05, .05, .12, 'square', 70); } hiss(t + .3, .9, .3, 420, 'lowpass'); } if (k === 'wipe') { hiss(t, 1.4, .7, 500, 'lowpass'); tone(170, t, .5, .2, 'sine', 45); } if (k === 'land') hiss(t, .5, .45, 1100); if (k === 'air') hiss(t, .6, .25, 2400); if (k === 'corte') { hiss(t, .38, .4, 1500); hiss(t + .04, .5, .22, 3400); } if (k === 'soplo') { hiss(t, 1.2, .75, 520); hiss(t + .04, 1.3, .4, 1500); hiss(t + .1, .8, .25, 4200); }
  if (k === 'nieve') { hiss(t, .28, .3, 2600); hiss(t + .02, .34, .2, 900); } if (k === 'suelo') { hiss(t, .42, .6, 420, 'lowpass'); tone(96, t, .2, .28, 'sine', 48); hiss(t + .03, .4, .2, 3000); } if (k === 'riel') { for (const [f, g] of [[1180, .05], [1735, .035], [2440, .025]]) tone(f, t, .5, g, 'triangle', f * .985); hiss(t, .4, .18, 5200); } if (k === 'arbol') { hiss(t, .5, .5, 1900); tone(120, t, .16, .3, 'square', 60); }
  if (k === 'puerta') { tone(880, t, .1, .07); tone(1320, t + .06, .16, .06); } if (k === 'alud') { hiss(t, 2.6, .7, 120, 'lowpass'); tone(46, t, 2.4, .4, 'sine', 30); } if (k === 'tube') tone(220, t, .7, .08, 'sine', 640);
  if (k === 'poder') { tone(110, t, .9, .22, 'sine', 440); tone(220, t + .1, .8, .06, 'sawtooth', 880); hiss(t, .9, .25, 3000); }
  if (k === 'rayo') { hiss(t, .25, .7, 5200); hiss(t + .08, 1.6, .5, 160, 'lowpass'); } if (k === 'trueno') { const q = t + rnd(.5, 1.4); hiss(q, 3, .75, 130, 'lowpass'); hiss(q + .35, 2.6, .5, 90, 'lowpass'); }
  if (k === 'fuego') { hiss(t, 1.2, .5, 700); hiss(t + .15, 1.3, .3, 1400); } if (k === 'agua') for (let i = 0; i < 7; i++) tone(rnd(300, 900), t + i * .07, .16, .05, 'sine', rnd(900, 1600)); if (k === 'tierra') { tone(70, t, 1.1, .5, 'sine', 32); hiss(t, .8, .5, 220, 'lowpass'); }
  if (k === 'viento') { hiss(t, 1.4, .4, 900); hiss(t + .3, 1.2, .35, 1800); } if (k === 'luz') [523, 784, 1047, 1568].forEach((f, i) => tone(f, t + i * .05, 1.2, .05, 'sine')); if (k === 'sombra') { tone(330, t, 1.2, .12, 'sine', 60); tone(311, t, 1.2, .1, 'sine', 56); }
  if (k === 'publico') for (let i = 0; i < 9; i++) { hiss(t + i * .05, 1.5, .05, rnd(700, 1900)); tone(rnd(260, 520), t + rnd(0, .3), rnd(.5, 1.1), .012, 'sawtooth', rnd(420, 800)); } if (k === 'gaviota') { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) tone(rnd(1500, 1700), t + i * .26, .2, .018, 'sawtooth', 980); } if (k === 'trofeo') [659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .09, .5, .09)); }
let MU = null; const music = () => { if (!AC || AC.state !== 'running' || !save.mus) return; if (!MU) MU = MUSICA.crear(AC, busM); MU.elige(J.nieve ? nieve.pal() : L.pal, save.tema); MU.hasta(AC.currentTime + .2); };
// dentro del tubo los efectos suenan con eco y el mar se apaga
let ecG = null; const eco = () => { if (!AC || !busF) return; if (!ecG) { const d = AC.createDelay(.5), g = AC.createGain(), k = AC.createBiquadFilter(); ecG = AC.createGain(); ecG.gain.value = 0; d.delayTime.value = .085; g.gain.value = .55; k.type = 'lowpass'; k.frequency.value = 1500; busF.connect(ecG); ecG.connect(d); d.connect(k); k.connect(g); g.connect(d); k.connect(master); } ecG.gain.setTargetAtTime(S.tube && mode === 'play' ? .7 : 0, AC.currentTime, .12); if (mode === 'play' && !J.nieve && L.pal !== 'Tormenta' && Math.random() < .0016) sfx('gaviota'); };

/* ---------- Pantallas ---------- */
const fmt = n => Math.round(n).toLocaleString('es-PE'); let msgT = 0;
const say = t => { $('msg').textContent = t; $('msg').style.fontSize = innerWidth > 640 ? `max(24px,min(clamp(28px,6vw,60px),calc((100vw - 480px)/${(t.length * .5).toFixed(1)})))` : t.length > 20 ? 'clamp(22px,4.2vw,42px)' : ''; $('msg').style.opacity = 1; msgT = 1.3; };
const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const cb = $('combo').children;
function hud(dt) {
  msgT -= dt; if (msgT < 0) $('msg').style.opacity = 0;
  put($('score'), S.sk || S.al ? nieve.marcador() : fmt(score)); if (J.nieve) nieve.hud(dt); put($('goal'), J.nieve ? nieve.rotulo() : J.tipo !== 'manga' ? rotulo() : score >= L.goal ? 'Meta cumplida' : 'Meta: ' + fmt(L.goal)); const s = Math.max(0, Math.ceil(tl)); put($('time'), J.nieve ? nieve.reloj() : !J.t ? '' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); $('time').className = J.t && s <= 10 ? 'low' : '';
  put($('spd'), Math.round(S.sp * 3.6) + ' km/h' + (J.nieve || FA === FB || S.tube ? '' : FK > .62 ? ', sección de tubo' : FK < .38 ? ', pared abierta' : '')); $('meter').firstElementChild.style.width = (furia ? furia.q / PODERES.DURA : spec) * 100 + '%'; $('meter').className = furia ? 'fu' : spec >= 1 ? 'full' : ''; if (furia) $('meter').style.setProperty('--fu', `linear-gradient(90deg,${PODERES[furia.t].b},${PODERES[furia.t].a})`); put($('mlab'), furia ? PODERES[furia.t].n + ': ' + PODERES[furia.t].d : S.sk || S.al ? nieve.barra() : spec >= 1 ? 'Especial listo: dos botones en el aire' : 'Especial');
  if ($('lat').innerHTML !== latH) $('lat').innerHTML = latH;
  const lost = comboLost > 0; $('combo').className = lost ? 'lost' : '';
  let a = '', b = '';
  if (J.nieve && S.st !== 'air') a = nieve.gesto();
  else if (S.tube && S.tubeT > .3) { a = 'Tubo ' + S.tubeT.toFixed(1) + ' s'; }
  else if (S.flo > .2) a = 'Flotante ' + S.flo.toFixed(1) + ' s';
  else if (S.tr) a = 'Trompo';
  else if (S.hs > .2) a = 'Parado de manos';
  else if (S.cf > .2) a = 'Cola firme';
  else if (S.nar > .2) a = 'Paseo a la punta';
  else if (S.bol > .2) a = 'Bola';
  else if (S.der > .15) a = S.td > .25 ? 'Derrape tendido' : 'Derrape';
  else if (S.est > .3) a = 'Estilo';
  else if (S.st === 'air') a = AIRE.texto(S, FM());
  if (combo.length) { b = combo.slice(-4).map(c => c.n).join(' + '); if (!a) a = fmt(comboSum()) + ' × ' + String(comboMul()); }
  else if (!a && !J.nieve && S.st === 'face' && S.x - xc > 30) b = 'Te alejaste del pico: frena';
  put(cb[0], a); put(cb[1], b); pintaPad();
}
/* Cambia entre olas y nieve: tabla, postura y escena */
function deporte(nv, calle = 0) { rider.deporte(nv, calle); TB = nv ? Surfista.TABLAN[rider.cfg.tnv] : Surfista.TABLA[rider.cfg.tabla]; mar.ver(!nv); costa.ver(!nv); if (nv) R.domElement.style.transform = ''; if (nv === 1 || nieveM.lista) nieveM.ver(nv === 1); if (nv === 2 && !calle || bajada.lista) bajada.ver(nv === 2 && !calle); if (calle || parque.lista) parque.ver(!!calle); if (nv === 3 || alas.lista) alas.ver(nv === 3); }
const dloO = $('dlo').innerHTML;
function menu() {
  salirEd(); J = { tipo: 'manga', t: HEAT }; if (alt) { alt = 0; rider.set(save.r); } $('modos').hidden = true; boya.g.visible = false; $('menu').className = 'panel' + (save.dep ? ' nev' : ''); document.querySelectorAll('#dep button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.d === save.dep))); $('menu').hidden = false; $('como').hidden = true; $('go6').setAttribute('aria-expanded', 'false'); $('go9').textContent = ['Mapa de olas', 'Montañas', save.pq.on ? 'Parques' : 'Rutas', 'Paredes'][save.dep]; $('sub').hidden = save.dep !== 2; for (const b of $('sub').children) b.setAttribute('aria-pressed', +b.dataset.s === save.pq.on); $('dlo').innerHTML = save.dep ? nieve.como : dloO;
  if (save.dep) { $('over').hidden = $('hud').hidden = $('mini').hidden = true; $('pad').className = ''; return nieve.menu(); }
  deporte(0); start(Math.min(save.un - 1, 3), 'menu'); $('over').hidden = $('hud').hidden = $('mini').hidden = true; $('mini').hidden = true; $('pad').className = '';
  const u = Math.min(save.un - 1, 3), bur = ([c, s, m, a], y) => `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="${c}"/><circle cx="50" cy="${y}" r="15" fill="${s}"/><path fill="${m}" d="M0 46C16 26 34 34 44 48S66 60 80 48V80H0Z"/><path fill="${a}" d="M0 60C18 46 32 56 46 64S68 70 80 62V80H0Z"/></svg>`, CB = [['#ffc79a', '#fff4dc', '#2a9d96', '#0f6a70'], ['#7fd0ea', '#ffe08a', '#18a7a5', '#0b6f86'], ['#e8557a', '#ffd978', '#7a3b78', '#45265c'], ['#8fa3a6', '#dfe6e2', '#3f706e', '#23484c'], ['#ffb13b', '#fff4dc', '#ff7a4d', '#d8436b']];
  $('go7').className = save.esc || save.best[0] ? '' : 'nu'; $('ya').innerHTML = `A surfear<small>${LV[u].n}, ${LV[u].H} m</small>`;
  $('lv').innerHTML = LV.slice(0, 4).map((l, i) => `<button data-i="${i}" class="${i === u ? 'next' : ''}" ${i >= save.un ? 'disabled' : ''}>${bur(CB[i], [36, 20, 38, 22][i])}${l.n}<small>${i >= save.un ? 'Cerrada' : save.best[i] ? 'Récord ' + fmt(save.best[i]) : 'Meta ' + fmt(l.goal)}</small></button>`).join('') + `<button data-i="playa">${bur(CB[4], 26)}${OLAS[save.oi].n}<small>${f1(dios({ ...OLAS[save.oi] }).H)} m</small></button>`;
}
function play(i, o = { tipo: i === 4 ? 'libre' : 'manga', t: i === 4 ? 0 : HEAT }) { if (o.nieve) return nieve.juega(o); J = o; deporte(0); Object.assign(J, { nb: 0, notas: [], hechos: new Set(), ok: null, nt: 0 }); prepara(); salirEd(); $('modos').hidden = true; audio(); start(i, 'play'); boya.on = 0; boya.w = 2; latH = lateral(); for (const k in I) I[k] = 0; $('menu').hidden = $('over').hidden = true; $('hud').hidden = $('mini').hidden = false; $('pad').className = 'play'; ponPad(); document.activeElement && document.activeElement.blur(); say(J.titulo || LV[i].n); }
function over(p) {
  $('over').hidden = false; $('mini').hidden = true; $('pad').className = '';
  if (p) { mode = 'pause'; $('ot').textContent = 'Pausa'; acc2 = () => play(lvl, J); $('res').textContent = (J.nieve ? J.titulo : LV[lvl].n) + (S.sk || S.al ? '' : ': ' + fmt(score) + ' puntos'); $('b1').textContent = 'Seguir'; $('b2').textContent = 'Reiniciar'; }
  else {
    bank(); mode = 'end'; if (J.nieve) return nieve.fin(); vida.man++; vida.per[rider.cfg.per] = 1; if (J.tipo === 'playa') vida.ola[L.n] = 1; vida.lim += stats.wipes ? 0 : 1; setTimeout(trofeos, 0); if (J.tipo === 'libre') return menu(); $('b4').hidden = !mejor || mejor.F.length < 60; $('b4').textContent = 'Tu mejor momento'; if (J.tipo !== 'manga') return fin(); acc2 = () => play(lvl); const ok = score >= L.goal, rec = score > save.best[lvl]; if (rec) save.best[lvl] = score; if (ok) save.un = Math.max(save.un, Math.min(4, lvl + 2)); store();
    $('ot').textContent = ok ? (lvl === 3 ? 'Campeonato completo' : 'Meta cumplida') : 'Faltaron ' + fmt(L.goal - score) + ' puntos';
    $('res').innerHTML = [`<b style="font-size:34px">${fmt(score)} puntos${rec ? ', récord' : ''}</b>`, `Mejor combo: ${fmt(stats.combo)}`, `Tiempo en tubo: ${stats.tube.toFixed(1)} s`, `Aéreo más alto: ${stats.air.toFixed(1)} m`, `Mayor giro: ${stats.spin}°`, `Caídas: ${stats.wipes}`].map(x => `<span>${x}</span>`).join('');
    const nx = ok && lvl < 3; acc1 = () => play(nx ? lvl + 1 : lvl); $('b1').textContent = nx ? 'Siguiente: ' + LV[lvl + 1].n : 'Repetir'; $('b2').textContent = 'Repetir'; $('b2').hidden = !nx;
  }
  $('b4').hidden = p ? rec.length < 60 : !mejor || mejor.F.length < 60; $('b4').textContent = p ? 'Repetición' : 'Tu mejor momento'; if (p) $('b2').hidden = J.tipo === 'camp' || J.tipo === 'duelo'; $('b1').focus();
}
const resume = () => { mode = 'play'; $('over').hidden = true; $('mini').hidden = false; $('pad').className = 'play'; $('b1').blur(); audio(); };
$('lv').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && b.dataset.n) return nieve.elige(b.dataset.n); if (b && !b.disabled) b.dataset.i === 'playa' ? playa(save.oi) : play(+b.dataset.i); });
$('ya').onclick = () => save.dep ? nieve.empieza() : play(Math.min(save.un - 1, 3)); $('dep').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.d !== save.dep) { save.dep = +b.dataset.d; store(); menu(); } }); $('sub').addEventListener('click', e => { const b = e.target.closest('button'); if (b && +b.dataset.s !== save.pq.on) { save.pq.on = +b.dataset.s; store(); menu(); } });
$('b1').onclick = () => mode === 'pause' ? resume() : acc1();
$('b2').onclick = () => acc2(); $('b3').onclick = menu; $('bp').onclick = () => mode === 'play' && over(true);
const setMute = () => { mute = !mute; if (AC) master.gain.value = mute ? 0 : .8; $('bm').textContent = 'Sonido: ' + (mute ? 'no' : 'sí'); }; $('bm').onclick = e => { setMute(); e.currentTarget.blur(); };

/* ---------- Trofeos ---------- */
const vida = save.vida = Object.assign({ pts: 0, man: 0, lim: 0, tub: 0, fot: 0, tr: {}, per: {}, ola: {}, pod: {} }, save.vida); save.tro = save.tro || {}; if (vida.v !== 8) { vida.v = 8; for (const [a, b] of [['Corte de regreso', 'Cutback'], ['Agarre al canto', 'Indy'], ['Tabla giratoria', 'Kickflip'], ['Agarre estirado', 'Estirado'], ['Mortal', 'Mortal atrás']]) if (vida.tr[a]) { delete vida.tr[a]; vida.tr[b] = 1; } } const nk = o => Object.keys(o).length;
const TROF = [['Primera espuma', 'Termina una manga', () => vida.man >= 1], ['Graduado', 'Termina la escuela', () => save.esc], ['Bajo techo', 'Tubo de 2 s', () => stats.tmax >= 2], ['Casa de agua', 'Tubo de 5 s', () => stats.tmax >= 5], ['Inquilino', 'Suma 60 s dentro del tubo', () => vida.tub >= 60],
  ['Despegue', 'Aéreo de 3 m', () => stats.air >= 3], ['Sin gravedad', 'Aéreo de 6 m', () => stats.air >= 6], ['Trompo humano', 'Giro de 540°', () => stats.spin >= 540], ['Novecientos', 'Giro de 900°', () => stats.spin >= 900], ['Cadena', 'Combo de 5,000', () => stats.combo >= 5000], ['Cadena de oro', 'Combo de 15,000', () => stats.combo >= 15000],
  ['Seis cifras', '100,000 puntos en una manga', () => score >= 100000], ['Millonario', 'Suma 1,000,000 de puntos', () => vida.pts >= 1e6], ['Intacto', 'Termina una manga sin caídas', () => vida.lim >= 1], ['Repertorio', 'Haz 20 trucos distintos', () => nk(vida.tr) >= 20], ['Enciclopedia', 'Haz 60 trucos distintos', () => nk(vida.tr) >= 60],
  ['Chispa divina', 'Enciende un poder', () => nk(vida.pod) >= 1], ['Siete elementos', 'Enciende los 7 poderes', () => nk(vida.pod) >= 7], ['Panteón', 'Termina una manga con 10 criaturas', () => nk(vida.per) >= 10], ['Orgullo costero', 'Surfea 5 olas de Perú', () => OLAS.filter(o => o.m !== 'mundo' && vida.ola[o.n]).length >= 5], ['Pasaporte', 'Surfea 15 olas del mapa', () => nk(vida.ola) >= 15],
  ['Campeón', 'Gana un circuito', () => save.tit.some(Boolean)], ['Gira completa', 'Cumple 24 objetivos de la gira', () => save.gira.flat().filter(Boolean).length >= 24], ['Fotógrafo', 'Toma una foto en la repetición', () => vida.fot >= 1]];
const cola = []; let coT = 0;
function trofeos() { let y = 0; for (const [n, d, f, nv] of TROF) if (!save.tro[n] && (nv || 0) === (J.park ? 4 : J.alas ? 3 : J.skate ? 2 : J.nieve ? 1 : 0) && f()) { save.tro[n] = 1; cola.push([n, d]); y = 1; } if (y) store(); if (!coT && cola.length) muestraT(); }
function muestraT() { const c = cola.shift(); if (!c) { coT = 0; $('tro').className = ''; return; } $('tro').innerHTML = `<b>${c[0]}</b><small>${c[1]}</small>`; $('tro').className = 'on'; sfx('trofeo'); coT = setTimeout(muestraT, 2800); }

/* ---------- Escuela: una clase paso a paso ---------- */
const AGA = new RegExp('^(' + AIRE.mar.act.concat(AIRE.mar.est).map(t => t.n).join('|') + ')');
const CLASE = [['Acelera', 'Palanca adelante ({up}) hasta pasar 50 km/h', () => S.sp * 3.6 > 50], ['Frena', 'Palanca atrás ({down}) hasta bajar de 25 km/h. Así dejas que te alcance el tubo', () => S.st === 'face' && S.sp * 3.6 < 25], ['Golpe al labio', 'Baja con la palanca a {right}. Sube con {left} hasta la cresta y baja otra vez', /^(Golpe|Cola al)/], ['Carving', 'En media pared, inclina la palanca a {left} o {right} y suelta', /^Carving/], ['Cutback', 'Pulsa {cut}', /^(Cutback|Quiebre)/], ['Giro en la pared', 'Toca {gir}. Si lo mantienes, giras 360', /^Giro \d+ en la pared$/],
  ['Aéreo', 'Mantén {act} para agacharte y suelta para saltar', () => stats.air > 0], ['Giro en el aire', 'Salta y toca {gir} arriba', /^(Air reverse|Alley-oop)/], ['Agarre', 'Sal por el labio con velocidad. Arriba, elige una dirección con la palanca y mantén {act}. Suelta antes de caer', AGA], ['Tubo', 'Frena con {down} hasta que la ola te cubra. Sal con {up}', /^Tubo/], ['Especial', 'La barra está llena. Salta alto y pulsa dos botones a la vez, por ejemplo {gir} y {est}. Al caer se enciende tu poder', () => !!furia]];
const escuela = () => play(0, { tipo: 'esc', t: 0, paso: 0, titulo: 'Escuela' });
function clase(n) { const c = CLASE[J.paso]; if (!c || J.sal) return; if (n ? c[2] instanceof RegExp && c[2].test(n) : typeof c[2] === 'function' && c[2]()) { J.paso++; stats.air = 0; furia = J.paso < CLASE.length ? null : furia; latH = lateral(); sfx('bank'); if (J.paso === CLASE.length) { save.esc = 1; store(); J.sal = 3; } else say('Bien. ' + CLASE[J.paso][0]); } }

/* ---------- Modos ---------- */
let acc1 = () => {}, acc2 = () => {}, latH = '', alt = 0, tabM = 'camp'; const { CIRC, PTS, ZONAS, RETOS } = MODOS; for (const z of ZONAS) LV.push({ ...z, goal: 0 });
const O0 = LV.length;
OLAS.forEach((o, i) => LV.push({ ...o, goal: 0, cos: { ...o.c0, sem: 200 + i * 7 } }));
const lado = o => o.d === 'd' ? 1 : o.d === 'i' ? 0 : (save.lado[o.n] !== undefined ? save.lado[o.n] : o.ld || 0), playa = i => { LV[O0 + i].m = lado(OLAS[i]); play(O0 + i, { tipo: 'playa', o: i, t: 120, titulo: OLAS[i].n + (lado(OLAS[i]) ? ' · derecha' : ' · izquierda') }); };
const boya = { on: 0, w: 2, x: 0, v: 5, g: new THREE.Group() }; { const m = (g, c, e) => { const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: .35, emissive: e || 0 })); o.castShadow = true; boya.g.add(o); return o; }; m(new THREE.SphereGeometry(.42, 24, 16), 0xe8380d, 0x4a0d00); m(new THREE.CylinderGeometry(.43, .43, .14, 24), 0xffffff); m(new THREE.CylinderGeometry(.025, .025, .9, 8), 0x222222).position.y = .75; m(new THREE.BoxGeometry(.36, .22, .02), 0xffc21a, 0x553300).position.set(.18, 1.08, 0); boya.g.visible = false; scene.add(boya.g); }
const nom = i => EL[i][0], f1 = x => x.toFixed(1), azar = a => a[Math.random() * a.length | 0], mejor2 = a => [...a].sort((x, y) => y - x).slice(0, 2).reduce((x, y) => x + y, 0);
/* Catálogo de trucos con nombre: los de la pared salen de TRU y los del aire de las tablas de aire.js */
const aereos = tb => { const l = []; for (const b of AIRE.BT) tb[b].forEach((t, d) => { if (t.k !== 's') l.push([t.n, `Arriba: {${b}}${d ? ' con la palanca ' + AIRE.FL[d] : ' sin mover la palanca'}`, t]); }); for (const k in tb.duo) { const [a, c] = k.split('+'), [n, e] = tb.duo[k]; l.push([n.n, `Arriba: {${a}} y {${c}} a la vez`, n], [e.n, `Arriba: {${a}} y {${c}} a la vez con la barra llena`, e]); } return l; };
const CAT = Object.values(TRU).flat().concat(aereos(AIRE.mar)), NOMB = [...new Set(CAT.map(x => x[0]))], COMO = n => { const t = CAT.find(x => x[0] === n); return t ? teclas(t[1]) : ''; };
const TODOS = NOMB.filter(n => !/^(Tubo|Air reverse|Alley-oop|Firma|Del tubo al aire|Aéreo|Caída (limpia|perfecta)|Rebote en la espuma|Giros enlazados|Carving de potencia|Tabla doble|Giro con agarre|Sin pies|Pose en el aire)$/.test(n) && !CAT.some(x => x[0] === n && x[2] && x[2].e));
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
const nombre = (n, t) => t ? t.n : NOMB.filter(x => n.startsWith(x)).sort((a, c) => c.length - a.length)[0] || n;
function suceso(n, t) { if (J.nieve) return nieve.suceso(n, t); const b = nombre(n, t); J.hechos.add(b); vida.tr[b] = 1; if (n.startsWith('Tubo ')) vida.tub += S.tubeT; if (J.tipo === 'esc') clase(n); if (J.k === 'truco' && b === J.pide) { J.nt++; tl = Math.min(40, tl + Math.max(6, 13 - J.nt * .5)); say('¡Bien! ' + J.nt); sfx('bank'); let x; do x = azar(TODOS); while (x === J.pide); J.pide = x; } }
function banco(t) { if (J.nieve) return nieve.banco(t); if (J.tipo !== 'camp') return; const n = 10 * (1 - Math.exp(-t / CIRC[save.camp.c].k)); J.notas.push(n); say('Nota ' + f1(n)); }
let latT = 0;
function reglas(dt) {
  if (J.nieve) return nieve.reglas(dt);
  if (J.tipo === 'pra') spec = 1; if (J.tipo === 'esc') { if (J.paso === CLASE.length - 1 && !furia && !S.fl && S.st === 'face') spec = 1; clase(); if (J.sal && (J.sal -= dt) <= 0) return over(false); } if (J.k === 'vidas') { L.c = Math.min(17, L.c + dt * .035); if (stats.wipes >= 3 && S.st !== 'wipe') return over(false); }
  if (J.usaB) { const b = boya; if (!b.on) { b.g.visible = false; if ((b.w -= dt) < 0) { b.on = 1; b.x = S.x + 42; b.v = rnd(3.6, 6.6); } } else { const e = surf(clamp(b.x - xc, -2, 70), b.v), px = b.x, py = e.y + .35 * e.ty + .25, pz = e.z + .3; b.g.position.set(px, py, pz); b.g.rotation.set(Math.sin(T * 2.2) * .18, T, Math.cos(T * 1.8) * .18); b.g.visible = true; if (Math.abs(px - S.x) < 1.5 && Math.hypot(py - S.y, pz - S.z) < 2.2) { b.on = 0; b.w = .8; J.nb++; burst(30, S, 4); if (J.k !== 'truco') say('Boya ' + J.nb); sfx('bank'); } else if (px < S.x - 5) { b.on = 0; b.w = .8; } } } else boya.g.visible = false;
  if (J.tipo === 'gira') { J.ok = J.ok || []; ZONAS[J.z].o.forEach(([k, n], i) => { if (!J.ok[i] && !(save.gira[J.z] || [])[i] && LOGRO[k](n)) { J.ok[i] = 1; const a = save.gira[J.z] = save.gira[J.z] || []; a[i] = 1; store(); say('✓ ' + OBJ[k](n)); sfx('bank'); } }); }
  if ((latT -= dt) < 0) { latT = .3; latH = lateral(); trofeos(); }
}
function fin() {
  const R0 = (t, l, a, b) => { $('ot').textContent = t; $('res').innerHTML = l.map(x => `<span>${x}</span>`).join(''); $('b1').textContent = a[0]; acc1 = a[1]; $('b2').hidden = !b; if (b) { $('b2').textContent = b[0]; acc2 = b[1]; } $('b1').focus(); }, big = x => `<b style="font-size:34px">${x}</b>`, otra = () => play(lvl, J); boya.g.visible = false;
  if (J.tipo === 'esc') return R0('Clase terminada', [big('11 de 11'), 'Ya sabes todo lo básico. Los demás trucos están en Cómo se juega, Ver todos los trucos.'], ['Primera manga', () => play(0)], ['Práctica', () => play(1, { tipo: 'pra', t: 0, titulo: 'Práctica' })]);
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
  return `<div class="zs">${Object.keys(T).map(k => `<button data-z="${k}" aria-pressed="${k === mz}">${T[k]}</button>`).join('')}</div><div class="mp ${mz}"><svg width="${M.w}" height="${M.h}" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Mapa de olas: ${T[mz]}"><path class="ti" d="${M.t}"/><path class="pe" d="${M.p || 'M0 0'}"/>${s}</svg><div class="fi"><h3>${o.n}</h3><p>${o.t}</p><p>${f1(sitio().H)} m, ${fnom(sitio().f).toLowerCase()}${save.dv[o.n] ? ', con tus cambios' : ''}${rc ? '<br>Récord ' + fmt(rc) : ''}</p>${d ? `<p><b>${d}</b></p>` : `<p>Pico: rompe a los dos lados</p><div class="zs"><button data-l="0" aria-pressed="${!ld}">Izquierda</button><button data-l="1" aria-pressed="${!!ld}">Derecha</button></div>`}<button class="go" data-m="playa">Surfear</button></div></div>${mz === 'mundo' ? '<div class="zs li">' + L0.map(x => `<button data-o="${x.i}" aria-pressed="${x.i === save.oi}">${x.n}</button>`).join('') + '</div>' : ''}<p style="font-size:12px;opacity:.8">Lugares: © colaboradores de OpenStreetMap. Altura, forma y paisaje siguen fichas públicas de cada ola. Tono del agua medido en satélite (Sentinel-2 cloudless, EOX).</p>`;
}
let mz = 'peru';
function modos(t = tabM) {
  tabM = t; menu(); $('menu').hidden = true; $('modos').hidden = false; const T = { camp: 'Campeonato', gira: 'Gira arcade', retos: 'Retos', duelo: 'Duelo', trof: 'Trofeos' }, c = save.camp; let h = '';
  if (t === 'mapa') h = mapaO();
  if (t === 'camp') { h = '<p>Cuatro fechas contra siete rivales. Los jueces puntúan cada combo de 0 a 10 y suman tus dos mejores notas.</p>'; if (c) h += `<h3>${CIRC[c.c].n}: fecha ${c.e + 1} de 4</h3><ol>` + general().map(r => `<li class="${r.yo ? 'si' : ''}">${r.yo ? 'Tú' : nom(r.i)}: ${r.p}</li>`).join('') + '</ol><div class="row"><button class="go" data-m="fecha">Competir</button><button data-m="deja">Abandonar circuito</button></div>'; else h += '<div class="el">' + CIRC.map((x, i) => `<button data-m="camp" data-i="${i}" ${i && !save.tit[i - 1] ? 'disabled' : ''}>${x.n}<small>${i && !save.tit[i - 1] ? 'Gana el circuito anterior' : x.d + (save.tit[i] ? '. Títulos: ' + save.tit[i] : '')}</small></button>`).join('') + '</div>'; }
  if (t === 'gira') h = '<p>Ocho zonas de dos minutos con seis objetivos cada una. Cumple tres para abrir la siguiente.</p><div class="el">' + ZONAS.map((z, i) => `<button data-m="gira" data-i="${i}" ${abre(i) ? '' : 'disabled'}>${z.n}<small>${abre(i) ? z.d + ', ' + f1(z.H) + ' m. ' + (save.gira[i] || []).filter(Boolean).length + ' de 6' : 'Cerrada'}</small></button>`).join('') + '</div>';
  if (t === 'retos') h = '<div class="el">' + RETOS.map((r, i) => `<button data-m="reto" data-i="${i}">${r.n}<small>${r.d}${save.rec[r.k] ? '. Récord: ' + (r.u === ' s' || r.u === ' m' ? f1(save.rec[r.k]) : fmt(save.rec[r.k])) + r.u : ''}</small></button>`).join('') + '<button data-m="esc">Escuela<small>Aprende lo básico en 11 pasos</small></button><button data-m="pra">Práctica<small>Sin límite y con la barra siempre llena</small></button></div>';
  if (t === 'trof') h = `<p>${TROF.filter(x => !x[3] && save.tro[x[0]]).length} de ${TROF.filter(x => !x[3]).length}. Puntos acumulados: ${fmt(vida.pts)}. Trucos distintos: ${nk(vida.tr)}.</p><div class="tf">` + TROF.filter(x => !x[3]).map(([n, d]) => `<div class="${save.tro[n] ? 'si' : ''}">${save.tro[n] ? '✓ ' : ''}${n}<small>${d}</small></div>`).join('') + '</div>';
  if (t === 'duelo') h = `<p>Dos jugadores, tres turnos de 45 segundos cada uno en el mismo equipo. Gana quien sume más puntos.</p>${sw('Jugador 1', rider.cfg.per >= 0 ? nom(rider.cfg.per) : 'Tu surfista', 'p1')}${sw('Jugador 2', nom(save.p2), 'p2')}<div class="row"><button class="go" data-m="duelo">Empezar</button></div>`;
  $('mt').textContent = t === 'mapa' ? 'Mapa de olas' : 'Modos'; $('mtabs').hidden = t === 'mapa'; $('mtabs').innerHTML = Object.keys(T).map(k => `<button data-mt="${k}" aria-pressed="${k === t}">${T[k]}</button>`).join(''); $('mops').innerHTML = h;
}
const elige = i => { save.oi = i; mz = OLAS[i].m; store(); const y = $('modos').scrollTop; modos('mapa'); $('modos').scrollTop = y; };
$('modos').addEventListener('click', e => { if (save.dep && nieve.toque(e)) return; const sg = e.target.closest('svg [data-o]'); if (sg) return elige(+sg.dataset.o);  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, i = +d.i, N = EL.length; if (d.mt) return modos(d.mt); if (d.x) return menu(); if (d.z) { mz = d.z; if (OLAS[save.oi].m !== mz) save.oi = OLAS.findIndex(o => o.m === mz); return modos('mapa'); } if (d.o) return elige(+d.o); if (d.l) { save.lado[OLAS[save.oi].n] = +d.l; store(); return modos('mapa'); } if (d.m === 'playa') return playa(save.oi);
  if (d.p1) { const per = (Math.max(0, rider.cfg.per) + +d.p1 + N) % N; rider.set({ ...Surfista.DEF, ...EL[per][2], per }); viste({}); return modos(); } if (d.p2) { save.p2 = (save.p2 + +d.p2 + N) % N; store(); return modos(); }
  if (d.m === 'camp') { nuevoC(i); fecha(); } if (d.m === 'fecha') fecha(); if (d.m === 'deja') { save.camp = null; store(); modos(); } if (d.m === 'gira') gira(i); if (d.m === 'duelo') duelo(0, [0, 0]);
  if (d.m === 'reto') { const r = RETOS[i]; play(r.l, { tipo: 'reto', k: r.k, t: r.t, titulo: r.n }); } if (d.m === 'esc') escuela(); if (d.m === 'pra') play(1, { tipo: 'pra', t: 0, titulo: 'Práctica' }); });
$('go7').onclick = () => save.dep ? nieve.escuela() : escuela(); $('go5').onclick = () => save.dep ? nieve.modos() : modos(tabM === 'mapa' ? 'camp' : tabM); $('go9').onclick = () => { if (save.dep) return nieve.mapa(); mz = OLAS[save.oi] ? OLAS[save.oi].m : 'peru'; modos('mapa'); }; $('go6').onclick = () => { const c = $('como'); c.hidden = !c.hidden; $('go6').setAttribute('aria-expanded', String(!c.hidden)); if (!c.hidden) c.scrollIntoView({ block: 'nearest' }); };

/* ---------- Controles: palanca analógica (pantalla, mando o teclado) y cuatro botones en rombo ---------- */
let KM = {}; const K = {}, TK = {}; const mapa = () => { KM = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' }; for (const k in save.keys) KM[save.keys[k]] = k; }; mapa();
const TN = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Espacio', ShiftLeft: 'Shift', ShiftRight: 'Shift der.', ControlLeft: 'Ctrl', Enter: 'Intro', Tab: 'Tab' }, tecla = k => { const c = save.keys[k]; return c ? TN[c] || c.replace(/^(Key|Digit)/, '') : k; };
const CN = ['Cámara cercana', 'Cámara lejana', 'Cámara lateral', 'Cámara en primera persona'], camb = () => { save.cam = (save.cam + 1) % 4; store(); say(CN[save.cam]); };
/* Cómo se nombra cada control según lo que se usa: táctil, mando o teclado */
const NB = { act: 'Aire', cut: 'Cutback', gir: '180/360', est: 'Estilo', left: '←', right: '→', up: '↑', down: '↓' }, tactil = () => document.body.classList.contains('touch') || padOn;
const boton = k => tactil() ? [{}, { act: 'Ollie', cut: 'Slash' }, { act: 'Impulso', cut: 'Derrape', gir: 'Frenada' }, { act: 'Cerrar', cut: 'Freno', gir: 'Tonel' }, { act: 'Ollie', cut: 'Flip', gir: '180 y 360', est: 'Manual' }][mode === 'taller' ? trD : J.park ? 4 : J.alas ? 3 : J.skate ? 2 : J.nieve ? 1 : 0][k] || NB[k] || k : tecla(k), teclas = t => t.replace(/\{(\w+)\}/g, (_, x) => boton(x));
let cap = null;
addEventListener('keydown', e => { if (cine.on) { if (!$('foto').hidden) { if (e.code === 'Escape') $('fx').click(); return; } const q = { Escape: 'cx', KeyC: 'cc', KeyV: 'cv', KeyG: 'cf' }[e.code]; if (q) $(q).click(); else if (e.code === 'Space' && e.target.tagName !== 'BUTTON') $('cp').click(); else if (/^Arrow(Left|Right)$/.test(e.code) && e.target.id !== 'cr') salta((cine.t + (e.code === 'ArrowLeft' ? -.6 : .6)) / cine.dur); else return; if (e.target.tagName !== 'BUTTON') e.preventDefault(); return; } if (cap) { e.preventDefault(); if (e.code !== 'Escape' && !['KeyP', 'KeyM', 'KeyR'].includes(e.code)) { for (const k in save.keys) if (save.keys[k] === e.code) save.keys[k] = save.keys[cap]; save.keys[cap] = e.code; mapa(); store(); } cap = null; taller(); return; }
  const k = KM[e.code]; if (mode === 'play') { if (k) { if (k === 'cam' && !e.repeat) camb(); K[k] = 1; e.preventDefault(); } if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && J.tipo !== 'camp' && J.tipo !== 'duelo') play(lvl, J); } if (e.repeat) return; if (e.code === 'KeyM') setMute(); if (e.code === 'Escape' && (ed || !$('modos').hidden)) return menu(); if (e.code === 'KeyP' || e.code === 'Escape') mode === 'play' ? over(true) : mode === 'pause' && resume(); });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) K[k] = 0; });
const drop = () => { for (const o of [K, TK]) for (const k in o) o[k] = 0; pal.id = null; pal.x = pal.y = 0; dedos.clear(); }; addEventListener('blur', drop);
document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); if (mode === 'play') over(true); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
/* Palanca y rombo en pantalla. La base aparece donde se apoya el dedo. Tocar entre dos botones pulsa los dos; el centro pulsa Cutback y 180/360 */
const BTN = AIRE.BT, pal = { id: null, x: 0, y: 0, bx: 0, by: 0 }, dedos = new Map(), RB = 58, PB4 = { act: [0, 56], est: [0, -56], cut: [-56, 0], gir: [56, 0] }; let padOn = false;
const tam = () => [.84, 1, 1.2][save.pt] * clamp(Math.min(innerWidth, innerHeight) / 390, .8, 1);
const ponPad = () => { const t = document.body.classList.contains('touch'); $('pad').hidden = save.pal === 2 || save.pal === 1 && !t; $('pad').style.setProperty('--k', tam()); document.body.classList.toggle('zur', !!save.zur); document.body.classList.toggle('conpad', !$('pad').hidden); }; addEventListener('resize', ponPad);
{ const z = $('zp'), P = $('pal'), rm = $('rom'), mueve = e => { const r = RB * tam(); let x = (e.clientX - pal.bx) / r, y = (pal.by - e.clientY) / r; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } pal.x = x; pal.y = y; },
    deja = e => { if (e.pointerId !== pal.id) return; pal.id = null; pal.x = pal.y = 0; P.className = ''; };
  z.addEventListener('pointerdown', e => { if (pal.id !== null) return; e.preventDefault(); const q = P.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2; if (Math.hypot(e.clientX - cx, e.clientY - cy) > q.width) return; pal.id = e.pointerId; pal.bx = cx; pal.by = cy; P.className = 'on'; mueve(e); try { z.setPointerCapture(e.pointerId); } catch (x) {} });
  z.addEventListener('pointermove', e => { if (e.pointerId === pal.id) mueve(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(n, deja);
  const pulsa = () => { for (const b of BTN) TK[b] = 0; for (const l of dedos.values()) for (const b of l) TK[b] = 1; }, toca = e => { const r = rm.getBoundingClientRect(), k = tam(), x = (e.clientX - r.left - r.width / 2) / k, y = (e.clientY - r.top - r.height / 2) / k, d = BTN.filter(b => b !== 'est' || !J.skate && !J.alas).map(b => [b, Math.hypot(x - PB4[b][0], y - PB4[b][1])]).sort((a, b) => a[1] - b[1]); let l = Math.hypot(x, y) < 19 ? ['cut', 'gir'] : d.filter(q => q[1] < 47).map(q => q[0]); if (!l.length && d[0][1] < 90) l = [d[0][0]]; dedos.set(e.pointerId, l); pulsa(); };
  rm.addEventListener('pointerdown', e => { e.preventDefault(); toca(e); try { rm.setPointerCapture(e.pointerId); } catch (x) {} }); rm.addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) toca(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) rm.addEventListener(n, e => { dedos.delete(e.pointerId); pulsa(); }); }
addEventListener('contextmenu', e => e.target.id !== 'fi' && e.preventDefault());
/* Zona muerta, curva de respuesta y paso de círculo a cuadrado: en diagonal se llega al tope de los dos ejes. Los dos últimos valores son la dirección sin curva, para los trucos */
const curva = (x, y, z, e) => { const m = Math.hypot(x, y); if (m <= z) return [0, 0, 0, 0]; const l = Math.min(1, (m - z) / (.96 - z)), c = l ** e, a = x / m, b = y / m, q = c / Math.max(Math.abs(a), Math.abs(b)); return [a * q, b * q, a * l, b * l]; };
const KR = { x: 0, y: 0 }, sube = (a, b, dt) => { const v = dt / (b && a * b >= 0 ? .09 : .06); return a + clamp(b - a, -v, v); }; // el teclado también entra gradual
let padP = 0, padC = 0; const vis = { x: 0, y: 0 };
function input(dt = .016) {
  const g = k => K[k] || TK[k] ? 1 : 0, tx = g('right') - g('left'), ty = g('up') - g('down'), B = { act: g('act'), cut: g('cut'), gir: g('gir'), est: g('est') }; KR.x = sube(KR.x, tx, dt); KR.y = sube(KR.y, ty, dt);
  let v = [KR.x, KR.y, tx, ty], m = Math.max(Math.abs(tx), Math.abs(ty), Math.abs(KR.x), Math.abs(KR.y)) * .999; const usa = a => { const q = Math.hypot(a[2], a[3]); if (q > m) { m = q; v = a; } };
  if (pal.id !== null) usa(curva(pal.x, pal.y, Math.max(.08, save.zm), save.res));
  try { const p = [...navigator.getGamepads()].find(q => q && q.connected && q.axes.length > 1); padOn = !!p; if (p) { const b = i => p.buttons[i] && p.buttons[i].pressed ? 1 : 0, gt = i => p.buttons[i] ? p.buttons[i].value || (p.buttons[i].pressed ? 1 : 0) : 0, cx = b(15) - b(14), cy = b(12) - b(13); usa(curva(p.axes[0] || 0, -(p.axes[1] || 0), Math.max(.06, save.zm), save.res)); if (cx || cy) usa([cx, cy, cx, cy]); const ga = gt(7) - gt(6); if (Math.abs(ga) > .06) v = [v[0], clamp(v[1] + ga, -1, 1), v[2], v[3]];
    B.act |= b(0); B.gir |= b(1); B.cut |= b(2); B.est |= b(3); if (b(8) && !padC && mode === 'play') camb(); padC = b(8); if (b(9) && !padP) mode === 'play' ? over(true) : mode === 'pause' && resume(); padP = b(9); } } catch (e) {}
  const lado = !save.inv === (!!J.nieve || L.m !== 1) ? -1 : 1; I.x = v[0] * lado; I.rx = v[2] * lado; I.y = v[1]; I.ry = v[3]; I.dx = v[2]; I.dy = v[3]; I.up = Math.max(0, I.y); I.down = Math.max(0, -I.y); Object.assign(I, B); vis.x = v[2]; vis.y = v[3]; if (J.alas) alas.entrada(dt);
}
/* Qué hace cada botón en este momento */
function rotulos() {
  if (S.st === 'air') { const d = AIRE.dir(I.dx, I.dy), tb = AO.tb; return { act: tb.act[d].n, cut: tb.cut[d].n, gir: tb.gir[d].n, est: tb.est[d].n }; }
  if (J.nieve) return nieve.rotulos(); if (S.st !== 'face') return NB; const hx = Math.abs(I.rx) > .38 && Math.abs(I.ry) < .62, ab = I.ry < -.55, ar = I.ry > .55;
  if (S.tube) return { act: 'Mano a la pared', cut: 'Tendido', gir: 'Trompo', est: 'Estilo' }; if (S.hi || S.v > 6.2) return { act: 'Despegue', cut: 'Cola al aire', gir: 'Reverso', est: 'Flotante' };
  return { act: 'Aire', cut: ab ? 'Carving 360' : hx && I.rx > 0 && S.v > 4.1 ? 'Quiebre' : 'Cutback', gir: ab ? 'Cola firme' : hx ? 'Derrape' : '180/360', est: ar ? 'A la punta' : ab ? 'Bola' : 'Estilo' };
}
const bEls = {}; for (const b of BTN) { const e = $('rom').querySelector(`[data-k=${b}]`); bEls[b] = [e, e.children[0], e.children[1]]; }
function pintaPad() {
  if ($('pad').hidden) return; $('rom').classList.toggle('tres', !!(J.skate || J.alas)); const r = 46 * tam() / Math.max(1, Math.hypot(vis.x, vis.y)), n = rotulos(); $('pal').lastElementChild.style.transform = `translate(${(vis.x * r).toFixed(1)}px,${(-vis.y * r).toFixed(1)}px)`;
  for (const b of BTN) { const [e, t, k] = bEls[b]; e.classList.toggle('on', !!I[b]); put(t, n[b]); t.className = n[b].length > 11 ? 'l' : ''; put(k, tactil() ? '' : tecla(b)); }
}

/* ---------- Taller: opciones ---------- */
const O = Surfista.OPT, CA = Surfista.CARA, TAB = {
  elenco: ['Personajes', []],
  surfista: ['Surfista', [['Cuerpo', 'cuerpo'], ['Postura', 'postura'], ['Edad', 'edad'], ['Físico', 'fisico'], ['Piel', 'piel'], ['Ojos', 'ojo'], ['Peinado', 'pelo'], ['Color de pelo', 'cPelo', 1], ['Barba', 'barba'], ['Sombrero', 'gorro'], ['Ropa', 'traje'], ['Corte de licra o traje', 'corte'], ['Color principal', 'c1', 1], ['Color secundario', 'c2', 1], ['Estampado de bermuda', 'tela'], ['Fondo de bermuda', 'c3', 1], ['Dibujo de bermuda', 'c4', 1]]],
  rostro: ['Rostro y cuerpo', []],
  mito: ['Criatura', [['Cabeza', 'bestia'], ['Piel', 'mpiel'], ['Color del lomo', 'mA', 1], ['Color del vientre', 'mB', 1], ['Color de ojos y brillo', 'mE', 1], ['Tamaño', 'talla'], ['Arma en la espalda', 'arma']]],
  tabla: ['Tabla', [['Tabla de surf', 'tabla'], ['Tabla de nieve', 'tnv'], ['Tabla larga', 'tsk'], ['Diseño', 'arte'], ['Color 1', 't1', 1], ['Color 2', 't2', 1], ['Color 3', 't3', 1], ['Quillas, fijaciones o ejes', 'quilla', 1]]],
  trucos: ['Trucos', []], ajustes: ['Ajustes', []], dios: ['Ola del sitio', []], mandos: ['Controles', []]
}, AN = { left: 'Subir / girar a la izquierda', right: 'Bajar / girar a la derecha', up: 'Adelante: más velocidad', down: 'Atrás: pisar la cola y frenar', cut: 'Cutback', gir: 'Giro 180 y 360', act: 'Aire', est: 'Estilo', cam: 'Cambiar cámara' };
const BD = ['Equilibrada: gira y salta bien', 'Más velocidad en olas chicas', 'Muy estable, gira y salta menos', 'La más rápida, para olas grandes'], BN2 = ['Equilibrada para todo', 'Gira y salta más, corre algo menos', 'Flota en nieve blanda y perdona caídas', 'La más rápida, se agarra al canto'], BS = ['Equilibrada', 'Agarra más, corre algo menos', 'La que más agarra, para horquillas', 'La más rápida, agarra menos'];
const sw = (t, v, a) => `<div class="op"><span>${t}</span><button data-${a}="-1" aria-label="${t}: anterior">‹</button><b>${v}</b><button data-${a}="1" aria-label="${t}: siguiente">›</button></div>`;
const rg = (t, k, a, b, st, v, u) => `<label class="op"><span>${t}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step="${st}" value="${v}"><b>${u}</b></label>`;
const D = window.GENTE, pc = v => (v > 0 ? '+' : '') + Math.round(v * 100);
const curvaN = v => v < 1.2 ? 'Directa' : v < 1.6 ? 'Media' : v < 1.95 ? 'Suave' : 'Muy suave', fnom = f => Math.abs(f) < .05 ? 'Normal' : (f < 0 ? 'Gorda ' : 'Tubo ') + Math.round(Math.abs(f) * 100) + ' %';
/* Editor del modo dios: la ola del sitio elegido, con la ola de verdad corriendo detrás del panel */
let god = 0; const DIOS = ['dios', 'surfista', 'rostro', 'mito', 'tabla', 'mandos'], SN = [['Pared', -1, 1, 'Tendida', 'Vertical'], ['Labio', 0, 1, 'Fino', 'Grueso'], ['Ojo del tubo', -1, 1, 'Alto', 'Ancho'], ['Hombro', .35, 2.2, 'Corto', 'Largo'], ['Escalón', 0, 1, 'Liso', 'Doble'], ['Hoyo al pie', 0, 1, 'Nada', 'Hondo']];
const sitio = () => dios({ s: SH0, ...OLAS[save.oi] }), edita = o => { const n = OLAS[save.oi].n; save.dv[n] = { ...save.dv[n], ...o }; store(); };
function prevista() { J = { tipo: 'manga', t: HEAT }; deporte(0); if (man.parent !== scene) scene.add(man); rider.body.visible = true; LV[O0 + save.oi].m = lado(OLAS[save.oi]); start(O0 + save.oi, 'menu'); }
function perfil(o = sitio()) { const q0 = SH; SH = o.s; const c = ctrl(-5, o.f), p = []; SH = q0; for (let v = 2; v <= 15; v += .15) { const e = evalP(c, v, 1); p.push((130 + e.z * 62).toFixed(1) + ' ' + (92 - e.y * 62).toFixed(1)); } return 'M' + p.join('L') + 'L-20 130H300Z'; }
const pal0 = v => Math.round(v * 100) + ' %', fdios = () => { const o = sitio(), e = save.dv[o.n]; return sw('Sitio', o.n, 'si') + `<svg id="perf" viewBox="0 0 300 120" aria-hidden="true"><circle cx="246" cy="34" r="19" fill="#ffd978"/><path fill="${o.ag[1]}" stroke="#fff4dc" stroke-width="4" stroke-linejoin="round" d="${perfil(o)}"/></svg>` + rg('Tamaño', 'd:H', 1.6, 16, .1, o.H, f1(o.H) + ' m') + rg('Velocidad', 'd:c', 8, 18, .1, o.c, Math.round(o.c * 3.6) + ' km/h') + rg('Gorda o tubo', 'd:f', -1, 1, .05, o.f, fnom(o.f)) + SN.map(([n, a, b], i) => rg(n, 'd:' + i, a, b, .05, o.s[i], pal0(o.s[i]))).join('') + rg('Viento', 'd:vie', 0, 1, .05, o.vie, pal0(o.vie)) + ['Agua honda', 'Agua de la pared', 'Agua a contraluz'].map((n, i) => `<label class="op"><span>${n}</span><input type="color" data-ag="${i}" value="${o.ag[i]}"></label>`).join('') + sw('Hora y clima', o.pal, 'dp') + (OLAS[save.oi].d === 'a' ? sw('Pico a dos lados: surfeas la', lado(OLAS[save.oi]) ? 'derecha' : 'izquierda', 'dl') : `<p>Rompe a la <b>${lado(OLAS[save.oi]) ? 'derecha' : 'izquierda'}</b>.</p>`) + sw('Ritmo', o.quieta ? 'Siempre igual' : 'Abre y cierra', 'dq') + `<div class="row"><button class="go" data-x="surfea">Surfear</button>${e ? '<button data-x="original">Volver a la original</button>' : ''}</div>`; };
function taller(t = ed) {
  if (!ed || ed === 'dios' && t !== 'dios') { mode = 'taller'; R.domElement.style.transform = ''; trD = save.dep === 2 && save.pq.on ? 4 : save.dep; est.piso.color.setHex([0x8f7752, 0xdce6f2, 0x18191b, 0x6f6a62][save.dep]); } if (t === 'dios' && ed !== 'dios') prevista(); ed = t; $('menu').hidden = true; $('tal').hidden = false; const c = rider.cfg, o = save.ola; const fx = document.activeElement && document.activeElement.dataset, key = fx && JSON.stringify(fx);
  $('tabs').innerHTML = (god ? DIOS : ['elenco', 'trucos', 'ajustes']).map(k => `<button data-t="${k}" aria-pressed="${k === t}">${TAB[k][0]}</button>`).join('');
  const oc = c.bestia ? ['edad', 'ojo', 'pelo', 'cPelo', 'barba', 'gorro'].concat(c.mpiel ? 'piel' : []) : []; // lo que una cabeza de monstruo tapa
  let h = TAB[t][1].filter(e => !oc.includes(e[1])).map(([n, k, col]) => col ? `<label class="op"><span>${n}</span><input type="color" data-c="${k}" value="${c[k]}"></label>` : sw(n, O[k][c[k]], 'o="' + k + '" data-d')).join('');
  if (t === 'tabla') { const nv = rider.nv, T = nv === 2 ? Surfista.SK[c.tsk || 0] : nv ? Surfista.TABLAN[c.tnv] : Surfista.TABLA[c.tabla], b = (n, v, m) => `<div class="bar"><span>${n}</span><i><u style="width:${Math.round(clamp((v - .6) / (m - .6), .05, 1) * 100)}%"></u></i></div>`; h = sw('Ver', ['Tabla de surf', 'Tabla de nieve', 'Tabla larga'][nv], 'vn') + h + `<p>${nv === 2 ? BS[c.tsk || 0] : nv ? BN2[c.tnv] : BD[c.tabla]}</p>` + b('Velocidad', T.v * .9, 1) + (nv === 2 ? b('Agarre', T.g - .1, 1.1) : b('Giro', T.g, 1.1) + b('Salto', T.a, 1.1) + b('Estabilidad', T.e, 1.4)); }
  if (t === 'surfista' || t === 'tabla' || t === 'mito') h += '<div class="row"><button data-x="azar">Al azar</button><button data-x="base">Restablecer</button></div>';
  if (t === 'mito') h += '<p>Con cabeza y piel humanas vuelven peinado, barba, sombrero y ojos en Surfista.</p>';
  if (t === 'elenco') h = `<p>${EL.length} personajes: ${EL.filter(e => !e[2].bestia).length} humanos y ${EL.filter(e => e[2].bestia).length} monstruos de la mitología. Cada uno trae su tabla y un poder que se enciende 10 s al caer un especial.</p><p>` + Object.values(PODERES).filter(x => x.n).map(x => `<b>${x.n}</b>: ${x.d.toLowerCase()}`).join('. ') + '.</p>' + [['Humanos', 0], ['Monstruos', 1]].map(([t, m]) => `<h3>${t}</h3><div class="el">` + EL.map((e, i) => !e[2].bestia === !!m ? '' : `<button data-e="${i}" aria-pressed="${c.per === i}">${e[0]}<small>${e[1]}. ${PODERES[PODERES.DE[i]].n}</small></button>`).join('') + '</div>').join('');
  if (t === 'rostro') h = rg('Estatura', 'c:alto', -1, 1, .05, c.alto, pc(c.alto)) + Object.keys(CA).map(k => rg(CA[k], 'c:' + k, D.f[k][0] ? -1 : 0, 1, .05, c.f[k] || 0, pc(c.f[k] || 0))).join('') + '<div class="row"><button data-x="azar">Al azar</button><button data-x="base">Restablecer</button></div>';
  if (t === 'trucos') h = nieveM.zs(trD) + (trD === 2 || trD === 3 ? '' : `<p>Arriba, cada botón cambia de truco según la palanca. Ninguno pide más de dos botones.</p>` + ruedas(trD === 1 ? AIRE.nieve : AIRE.mar, trD === 4 ? NTP : undefined)) + (trD === 4 ? parque.TRU : trD === 3 ? alas.TRU : trD === 2 ? bajada.TRU : trD ? nieveM.TRU : [TRU]).map(o => Object.keys(o).map(k => `<h3>${k}</h3><dl>` + o[k].map(([a, b]) => `<dt>${a}</dt><dd>${teclas(b)}</dd>`).join('') + '</dl>').join('')).join('');
  $('th').textContent = { ajustes: 'Ajustes', trucos: 'Trucos', elenco: 'Personajes' }[t] || 'Modo dios';
  if (t === 'dios') h = fdios();
  if (t === 'ajustes') h = '<h3>Juego</h3>' + sw('Ayuda en caídas y tubo', ['Experto', 'Normal', 'Fácil'][save.asis], 'as') + sw('Tamaño de la palanca', ['Chico', 'Normal', 'Grande'][save.pt], 'ta') + sw('Palanca a la', save.zur ? 'derecha' : 'izquierda', 'zu') + sw('Vibración', save.vib ? 'Sí' : 'No', 'vb') + '<h3>Imagen y sonido</h3>' + sw('Cámara', CN[save.cam].replace('Cámara ', ''), 'k') + sw('Calidad', ['Rápida', 'Alta', 'Máxima', '4K'][save.cal], 'q') + `<p>Resolución actual: ${R.domElement.width} × ${R.domElement.height}</p>` + rg('Música', 'mus', 0, 1, .05, save.mus, Math.round(save.mus * 100) + ' %') + rg('Efectos', 'fx', 0, 1, .05, save.fx, Math.round(save.fx * 100) + ' %');
  if (t === 'mandos') h = '<h3>Palanca</h3>' + sw('Palanca en pantalla', ['Siempre', 'Solo táctil', 'Nunca'][save.pal], 'pa') + rg('Zona muerta', 'zm', 0, .3, .02, save.zm, Math.round(save.zm * 100) + ' %') + rg('Respuesta', 'res', 1, 2.2, .1, save.res, curvaN(save.res)) + rg('Sensibilidad de giro', 'sen', .6, 1.4, .05, save.sen, Math.round(save.sen * 100) + ' %') + sw('Izquierda y derecha', save.inv ? 'Invertidas' : 'Normales', 'in') + '<h3>Más</h3>' + sw('Tema musical', save.tema ? MUSICA.TEMAS[save.tema - 1] : 'Según la hora', 'tm') + sw('Cámara lenta en especiales', save.lenta ? 'Sí' : 'No', 'cl') + '<h3>Teclas</h3><div class="row"><button data-pk="0">Flechas</button><button data-pk="1">WASD + JKL</button></div>' + Object.keys(AN).map(k => `<div class="op"><span>${AN[k]}</span><button class="key" data-key="${k}">${cap === k ? 'Pulsa una tecla' : tecla(k)}</button></div>`).join('') + '<div class="row"><button data-x="teclas">Teclas originales</button></div>';
  $('ops').innerHTML = h; if (key && key !== '{}') { const f = [...$('tal').querySelectorAll('button,input')].find(e => JSON.stringify(e.dataset) === key); f && f.focus(); }
}
/* Rueda de trucos: los nueve de cada botón, en el lugar de su dirección */
let trD = 0; const RO = [8, 1, 2, 7, 0, 3, 6, 5, 4], NTO = { act: 'Aire', cut: 'Cutback', gir: '180 y 360', est: 'Estilo' }, NTP = { act: 'Ollie', cut: 'Flip', gir: '180 y 360', est: 'Manual' }, NTN = { act: 'Ollie', cut: 'Slash', gir: '180 y 360', est: 'Estilo' };
const ruedas = (tb, NT4 = tb === AIRE.nieve ? NTN : NTO) => '<div class="rus">' + AIRE.BT.map(b => `<div class="ru ${b}"><h3>${NT4[b]} <small>${tactil() ? '' : tecla(b)}</small></h3><div>` + RO.map(d => `<span class="${d ? '' : 'c'}"><i>${AIRE.FL[d] || '●'}</i>${tb[b][d].n}</span>`).join('') + '</div></div>').join('') + '</div><h3>Dos botones a la vez</h3><table class="duo"><tr><th></th><th>Siempre</th><th>Con la barra llena</th></tr>' + Object.keys(tb.duo).map(k => { const [a, c] = k.split('+'); return `<tr><td>${NT4[a]} + ${NT4[c]}</td><td>${tb.duo[k][0].n}</td><td class="si">${tb.duo[k][1].n}</td></tr>`; }).join('') + '</table><p>En pantalla: toca entre dos botones para pulsar los dos. El centro pulsa ' + NT4.cut + ' y 180/360.</p>';
function salirEd() { if (!ed) return; ed = 0; cap = null; $('tal').hidden = true; scene.add(man); rider.body.visible = true; camP.x = -1e4; }
const viste = d => { rider.set(Object.assign({}, rider.cfg, d)); save.r = rider.cfg; TB = rider.nv ? Surfista.TABLAN[rider.cfg.tnv] : Surfista.TABLA[rider.cfg.tabla]; store(); };
$('tal').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, n = (v, k, m) => (v + +k + m) % m;
  if (d.t) { cap = null; $('tal').scrollTop = 0; return taller(d.t); } if (d.e) { rider.set({ ...Surfista.DEF, ...EL[d.e][2], per: +d.e }); viste({}); return taller(); } if (d.o) { if (d.o === 'bestia') rider.cfg.ex = undefined; if (d.o === 'tabla') rider.nv = 0; if (d.o === 'tnv') rider.nv = 1; if (d.o === 'tsk') rider.nv = 2; viste({ [d.o]: n(rider.cfg[d.o], d.d, O[d.o].length) }); return taller(); }
  if (d.si) { save.oi = n(save.oi, d.si, OLAS.length); store(); prevista(); return taller(); } if (d.dp) { const P = Object.keys(PAL); edita({ pal: P[n(P.indexOf(sitio().pal), d.dp, 4)] }); prevista(); return taller(); } if (d.dl) { const o = OLAS[save.oi]; if (o.d === 'a') save.lado[o.n] = lado(o) ? 0 : 1; store(); prevista(); return taller(); } if (d.dq) { edita({ quieta: sitio().quieta ? 0 : 1 }); prevista(); return taller(); }
  if (d.x === 'surfea') { save.dep = 0; return playa(save.oi); } if (d.x === 'original') { delete save.dv[OLAS[save.oi].n]; store(); prevista(); return taller(); }
  if (d.vn) { rider.deporte(n(rider.nv, d.vn, 3)); return taller(); } if (d.tr) { trD = +d.tr; return taller(); } if (d.pa) { save.pal = n(save.pal, d.pa, 3); store(); ponPad(); return taller(); } if (d.ta) { save.pt = n(save.pt, d.ta, 3); store(); ponPad(); return taller(); } if (d.zu) { save.zur = save.zur ? 0 : 1; store(); ponPad(); return taller(); } if (d.cl) { save.lenta = save.lenta ? 0 : 1; store(); return taller(); }
  if (d.k) { save.cam = n(save.cam, d.k, 4); store(); return taller(); } if (d.q) { save.cal = n(save.cal, d.q, 4); dpr = dprM(); size(); store(); return taller(); }
  if (d.tm) { save.tema = n(save.tema || 0, d.tm, MUSICA.TEMAS.length + 1); store(); audio(); return taller(); }
  if (d.as) { save.asis = n(save.asis, d.as, 3); store(); return taller(); } if (d.in) { save.inv = save.inv ? 0 : 1; store(); return taller(); } if (d.vb) { save.vib = save.vib ? 0 : 1; store(); return taller(); }
  if (d.pk) { save.keys = d.pk === '1' ? { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', cut: 'KeyJ', gir: 'KeyK', act: 'Space', est: 'KeyL', cam: 'KeyV' } : { ...KD }; mapa(); store(); return taller(); }
  if (d.key) { cap = d.key; return taller(); }
  if (d.x === 'volver') return menu(); if (d.x === 'teclas') { save.keys = { ...KD }; mapa(); store(); return taller(); }
  if (ed === 'rostro') { const f = {}; if (d.x === 'azar') for (const k in CA) if (Math.random() < .5) f[k] = Math.round(rnd(D.f[k][0] ? -.6 : 0, .6) * 20) / 20; viste({ f, alto: d.x === 'azar' ? Math.round(rnd(-.8, .8) * 20) / 20 : 0 }); return taller(); }
  const ks = TAB[ed][1]; if (d.x === 'base') { const o = {}; ks.forEach(([, k]) => o[k] = Surfista.DEF[k]); if (ed === 'mito') { const E = EL[rider.cfg.per]; ks.forEach(([, k]) => E && k in E[2] && (o[k] = E[2][k])); o.ex = E ? E[2].ex : undefined; } viste(o); return taller(); }
  if (d.x === 'azar') { const o = {}, hx = () => '#' + new THREE.Color().setHSL(Math.random(), rnd(.25, .85), rnd(.2, .75)).getHexString(), pel = ['#17110d', '#3a2415', '#6b4524', '#c99b55', '#a8492a', '#d9d2c5']; ks.forEach(([, k, col]) => o[k] = k === 'cPelo' ? pel[Math.random() * 6 | 0] : col ? hx() : Math.random() * O[k].length | 0); if (ed === 'mito') { o.ex = undefined; o.bestia = o.bestia || 1; o.mpiel = o.mpiel || 2; } viste(o); return taller(); }
});
let pin = 0;
$('tal').addEventListener('input', e => { const d = e.target.dataset, v = e.target.value; if (d.ag || d.r && d.r.startsWith('d:')) { const o = sitio(), k = d.r && d.r.slice(2), u = e.target.nextElementSibling; if (d.ag) edita({ ag: o.ag.map((x, i) => i === +d.ag ? v : x) }); else if (+k >= 0) { edita({ s: o.s.map((x, i) => i === +k ? +v : x) }); u.textContent = pal0(+v); } else { edita({ [k]: +v }); u.textContent = k === 'H' ? f1(+v) + ' m' : k === 'c' ? Math.round(v * 3.6) + ' km/h' : k === 'f' ? fnom(+v) : pal0(+v); } const g = $('perf').lastElementChild; g.setAttribute('d', perfil()); g.setAttribute('fill', sitio().ag[1]); clearTimeout(pin); pin = setTimeout(prevista, 260); return; } if (d.c) { clearTimeout(pin); pin = setTimeout(() => viste({ [d.c]: v }), 60); } if (d.r && d.r.startsWith('c:')) { const k = d.r.slice(2); e.target.nextElementSibling.textContent = pc(+v); clearTimeout(pin); pin = setTimeout(() => viste(k === 'alto' ? { alto: +v } : { f: { ...rider.cfg.f, [k]: +v } }), 90); return; } if (d.r) { save[d.r] = +v; vol(); store(); const u = e.target.nextElementSibling; u.textContent = d.r === 'res' ? curvaN(+v) : Math.round(v * 100) + ' %'; } });
for (const [b, t, g] of [['go0', 'elenco', 0], ['go4', 'trucos', 0], ['go1', 'dios', 1], ['go3', 'ajustes', 0]]) $(b).onclick = () => { god = g; taller(t); };

/* ---------- Nieve: el otro deporte. Usa el mismo personaje, los mismos controles y el mismo motor de trucos ---------- */
const CTX = { $, momento: (t, r) => { if (mode === 'play' && t > (mejor ? mejor.t : 0)) mejor = { t, r, F: rec.slice() }; }, clamp, lerp, ss, v3, rnd, calm, fmt, f1, azar, put, big: x => `<b style="font-size:34px">${x}</b>`, R, U, scene, cam, camP, camL, mar, man, rider, I, KR, dl, hemi, emit, burst, sfx, son, say, store, trick, bank, combo0: () => { combo = []; comboT = 0; }, wipe, activa, con, FM, AO, AIRE, orienta, setPose, primera, basis, save, vida, luzDe, cuenta0, comboSum, trofeos, deporte, menu, salirEd, audio, over: o => over(o), kit: costa.kit, EL, TROF, ponPad, teclas, boton, sw, lateral0: h => latH = h, elige2: (t, l, a, b) => fin2(t, l, a, b),
  set lento(v) { lento = v; }, get S() { return S; }, set S(v) { S = v; }, get T() { return T; }, set T(v) { T = v; }, get L() { return L; }, set L(v) { L = v; }, get J() { return J; }, set J(v) { J = v; }, get mode() { return mode; }, set mode(v) { mode = v; }, get score() { return score; }, set score(v) { score = v; }, get spec() { return spec; }, set spec(v) { spec = v; }, get stats() { return stats; }, get combo() { return combo; }, get comboT() { return comboT; }, set comboT(v) { comboT = v; }, get comboLost() { return comboLost; }, set comboLost(v) { comboLost = v; }, get shake() { return shake; }, set shake(v) { shake = v; }, get lente() { return lente; }, set lente(v) { lente = v; }, get furia() { return furia; }, set furia(v) { furia = v; }, get cine() { return cine; }, get TB() { return TB; }, get rec() { return rec; }, get mejor() { return mejor; } }, nieveM = crearNieve(CTX), bajada = crearBajada(CTX), alas = crearAlas(CTX), parque = crearParque(CTX), nieve = new Proxy({}, { get: (_, k) => (save.dep === 3 ? alas : save.dep === 2 ? save.pq.on ? parque : bajada : nieveM)[k] }); // nieve y downhill comparten la misma puerta
/* Tablero de resultados con hasta dos botones */
function fin2(t, l, a, b) { $('ot').textContent = t; $('res').innerHTML = l.filter(Boolean).map(x => `<span>${x}</span>`).join(''); $('b1').textContent = a[0]; acc1 = a[1]; $('b2').hidden = !b; if (b) { $('b2').textContent = b[0]; acc2 = b[1]; } $('b4').hidden = !mejor || mejor.F.length < 60; $('b4').textContent = 'Tu mejor momento'; $('over').hidden = false; $('mini').hidden = true; $('pad').className = ''; $('b1').focus(); }

/* ---------- Bucle ---------- */
const luces = []; function size() { costa.calidad(save.cal); const ms = [1024, 1024, 2048, 4096][save.cal]; for (const l of luces) if (l.shadow.mapSize.x !== ms) { l.shadow.mapSize.set(ms, ms); if (l.shadow.map) { l.shadow.map.dispose(); l.shadow.map = null; } } R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); U.px.value = innerHeight * dpr * .9; } addEventListener('resize', () => { if (save.cal === 3) dpr = dprM(); size(); });
function tick(dt) {
  if (mode === 'menu') drive(I, dt); else if (mode === 'play') { if (G.auto) drive(I, dt); else input(dt); }
  if (mode === 'menu' || mode === 'play') { const n = Math.ceil(dt / .009), f = J.nieve ? nieve.step : step; for (let i = 0; i < n; i++) f(dt / n); }
  if (mode === 'play') { reglas(dt); if (mode === 'play' && J.t && !J.nieve) { tl -= dt; if (tl <= 0 && S.st !== 'air' && !S.tube || tl < -6) over(false); } }
}
let last = 0, slow = 0, lento = 0; // lento: segundos de cámara lenta que quedan
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (G.stop) return; let dt = clamp(raw, .001, .04); if (lento > 0) { lento -= dt; if (mode === 'play' && save.lenta && !calm) dt *= lerp(1, .32, ss(0, .16, lento)); }
  slow = lerp(slow, raw > .5 ? .016 : raw, .03); if (slow > .03 && dpr > .7 && save.cal < 2) { dpr = Math.max(.7, dpr * .8); slow = .016; size(); if (dpr <= .7) costa.calidad(0); }
  if (mode === 'pause') input(); if (mode === 'cine') return pasoCine(dt); tick(dt); if (mode === 'play') graba(dt); draw(mode === 'pause' ? .0001 : dt); if (mode === 'play') hud(dt); if (mode === 'play' || mode === 'end') music(); eco();
  if (AC && J.nieve) nieve.sonido(seaF, seaG); else if (AC) { seaF.frequency.value = S.tube ? 420 : 700 + S.sp * 45; seaG.gain.value = mode === 'pause' ? .03 : S.tube ? .3 : .1 + S.sp * .004; }
}
const G = window.rompiente = { poder, activa, cine, abreCine, pasoCine, cierraCine, graba, foto, escuela, trofeos, TROF, CLASE, rec, vida, efectos, get mejor() { return mejor; }, get furia() { return furia; }, get trail() { return trail; }, costa, modos, gira, duelo, fecha, nuevoC, over, save, boya, TODOS, CAT, AIRE, pal, input, curva, rotulos, deporte, get nieve() { return nieve; }, get bajada() { return bajada; }, get alas() { return alas; }, get parque() { return parque; }, get lente() { return lente; }, get FK() { return FK; }, get J() { return J; }, set tl(v) { tl = v; }, set score(v) { score = v; }, stats: () => stats, TRU, set spec(v) { spec = v; }, get LV() { return LV; }, auto: false, stop: false, tick, draw, hud, play, over, taller, viste, rider, cam, I, retrato(v, f) { cam.fov = 22; cam.updateProjectionMatrix(); cam.position.copy(v).addScaledVector(f, 1.05); cam.lookAt(v); post(est, cam); }, set s(o) { Object.assign(S, o); }, get s() { return { ...S, q: S.x - xc, score, tl, mode, stats, spec, combo }; } };
luces.push(dl, est.children[1]); size(); menu(); requestAnimationFrame(frame);
}
