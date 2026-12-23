'use strict';
const $ = i => document.getElementById(i), ver = (i, s) => $(i).classList.toggle('on', s);
const GUARDA = 'mala-lana-1', lee = () => { try { return JSON.parse(localStorage.getItem(GUARDA)); } catch { return null; } }, graba = o => { try { localStorage.setItem(GUARDA, JSON.stringify(o)); } catch { } };
const tactil = matchMedia('(pointer:coarse)').matches; if (tactil) document.body.classList.add('tac');

/* ---------- Render ---------- */
const ren = new THREE.WebGLRenderer({ canvas: $('c'), powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = .92;
const cam = new THREE.PerspectiveCamera(62, 1, .1, 900); ambiente(ren); escena.environmentIntensity = .55;
const comp = new THREE.EffectComposer(ren, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
comp.addPass(new THREE.RenderPass(escena, cam));
const brillo = new THREE.UnrealBloomPass(new THREE.Vector2(4, 4), .32, .6, 1.05); comp.addPass(brillo);
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const rayos = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, s: { value: new THREE.Vector2() }, f: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform vec2 s;uniform float f;void main(){vec4 c=texture2D(tDiffuse,v);if(f>.01){vec2 d=(s-v)/26.,p=v+d*fract(sin(dot(v,vec2(91.,37.)))*437.);float a=0.,w=1.;for(int i=0;i<22;i++){vec3 q=texture2D(tDiffuse,p).rgb;a+=min(3.,max(0.,dot(q,vec3(.33))-.85))*w;w*=.94;p+=d;}c.rgb+=vec3(1.,.72,.42)*a*.028*f;}gl_FragColor=c;}` }); comp.addPass(rayos);
comp.addPass(new THREE.OutputPass());
const grado = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, n: U.uNoche, t: U.uT, g: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float n,t,g;void main(){vec2 d=v-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,v+d*r*(.006+g*.05)).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-d*r*(.006+g*.05)).b);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.28);c+=mix(vec3(.02,.0,.03),vec3(.03,.0,.06),n)*(1.-l);c*=1.-r*.62;c+=(fract(sin(dot(v+t,vec2(12.9,78.2)))*43758.5)-.5)*.018;gl_FragColor=vec4(c,1.);}` }); comp.addPass(grado);
let calidad = tactil ? 0 : 1, escR = 1;
function talla() { const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, [.85, 1.25, 2][calidad]) * escR; cam.aspect = w / h; cam.updateProjectionMatrix(); ren.setPixelRatio(p); ren.setSize(w, h, false); comp.setPixelRatio(p); comp.setSize(w, h); }
function ponCalidad(c) { calidad = +c; escR = 1; pasto.geometry.instanceCount = [16000, 38000, 60000][calidad]; const s = [1024, 2048, 4096][calidad]; if (sol.shadow.mapSize.x !== s) { sol.shadow.mapSize.set(s, s); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } } rayos.enabled = calidad > 0; const m = calidad ? 4 : 0; for (const t of [comp.renderTarget1, comp.renderTarget2]) if (t.samples !== m) { t.samples = m; t.dispose(); } talla(); }
addEventListener('resize', talla);

/* ---------- Entrada ---------- */
const T = {}, P1 = {}, ent = { x: 0, y: 0, mx: 0, my: 0 }; let sens = 1, ultTac = false;
const pulsa = k => { if (!T[k]) P1[k] = 1; T[k] = 1; }, suelta = k => { T[k] = 0; };
addEventListener('keydown', e => { if (e.target.matches('select,input')) return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && est !== 'menu') e.preventDefault(); if (!e.repeat) pulsa(e.code); });
addEventListener('keyup', e => suelta(e.code)); addEventListener('blur', () => { for (const k in T) T[k] = 0; });
const lienzoC = $('c'), traba = () => { if (!tactil) try { const p = lienzoC.requestPointerLock(); if (p && p.catch) p.catch(() => { }); } catch { } };
let arr = null;
lienzoC.addEventListener('mousedown', e => { if (est !== 'juego') return; if (document.pointerLockElement !== lienzoC) traba(); arr = [e.clientX, e.clientY]; pulsa(e.button === 2 ? 'mira' : 'disparo'); });
addEventListener('mouseup', e => { suelta(e.button === 2 ? 'mira' : 'disparo'); arr = null; }); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('mousemove', e => { if (est !== 'juego') return; if (document.pointerLockElement === lienzoC) { ent.mx += e.movementX; ent.my += e.movementY; } else if (!tactil) { ent.mx += e.movementX; ent.my += e.movementY; } });
let huboTraba = false; document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === lienzoC; if (!l && huboTraba && est === 'juego') pausar(true); huboTraba = l; });
$('dial').addEventListener('pointerdown', () => P1.KeyE = 1);
{ let pid = null, mid = null, mp = null; const pal = $('pal'), bo = pal.firstChild;
  addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || est !== 'juego') return; const b = e.target.closest('#tac button'); if (b) { pulsa(b.dataset.k); b.setPointerCapture(e.pointerId); if (b.dataset.k === 'disparo') { mid = e.pointerId; mp = [e.clientX, e.clientY]; } return; } ultTac = true; if (e.clientX < innerWidth * .42) pid = e.pointerId; else { mid = e.pointerId; mp = [e.clientX, e.clientY]; } });
  addEventListener('pointermove', e => { if (e.pointerId === pid) { const r = pal.getBoundingClientRect(), x = (e.clientX - r.left) / 64 - 1, y = (e.clientY - r.top) / 64 - 1, l = Math.max(1, Math.hypot(x, y)); ent.x = x / l; ent.y = -y / l; bo.style.translate = `${ent.x * 40}px ${-ent.y * 40}px`; } else if (e.pointerId === mid && mp) { ent.mx += (e.clientX - mp[0]) * 2.4; ent.my += (e.clientY - mp[1]) * 2.4; mp = [e.clientX, e.clientY]; } });
  const fin = e => { if (e.pointerType !== 'touch') return; const b = e.target.closest && e.target.closest('#tac button'); if (b) suelta(b.dataset.k); if (e.pointerId === pid) { pid = null; ent.x = ent.y = 0; bo.style.translate = ''; } if (e.pointerId === mid) mid = null; }; addEventListener('pointerup', fin); addEventListener('pointercancel', fin); }
const gpA = {}; function mando(dt) { const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g) return null; const z = v => Math.abs(v) > .16 ? v : 0; ent.mx += z(g.axes[2]) * dt * 1100; ent.my += z(g.axes[3]) * dt * 800; [['Space', 0], ['KeyF', 1], ['KeyR', 2], ['KeyE', 3], ['KeyQ', 5], ['mira', 6], ['disparo', 7], ['KeyP', 9], ['ArrowLeft', 14], ['ArrowRight', 15]].forEach(([k, i]) => { const p = g.buttons[i] && g.buttons[i].pressed; if (p && !gpA[k]) pulsa(k); if (!p && gpA[k]) suelta(k); gpA[k] = p; }); return [z(g.axes[0]), -z(g.axes[1])]; }

/* ---------- Estado ---------- */
let est = 'menu', sel = 0, yaw = 0, pit = -.05, temblor = 0, nocheMeta = 0, crono = 0, bajas = 0, caidas = 0;
const Q = { muertas: 0, oro: [0, 0, 0], bot: 0, tomados: [], puerta: 0, fin: 0, vio: {} };
const J = { p: new V3(0, 4, 40), v: new V3(), dir: PI, R: null, f: null, vida: 5, inv: 0, suelo: true, coyote: 0, dobles: 0, base: null, seg: new V3(0, 4, 40), mun: 1, cad: 0, rec: 0, enfr: 0, hab: 0, muerto: 0, aire: 0, tDisp: 0, par: false, bomba: false };
const FORMACION = TROPA.map((f, i) => { const R = crearSoldado(f); R.G.position.set((i - 2) * 2.3, suelo((i - 2) * 2.3, 41), 41); R.G.rotation.y = 0; escena.add(R.G); return R; });
const OVILLOS = [[0, suelo(0, 45) + 1.3, 45], [LAGO.x, 6.5, LAGO.z], [TORRE.x, 6 + TORRE_H + 1.3, TORRE.z]].map((p, i) => { const g = crearOvilloOro(); g.position.set(...p); g.visible = i > 0; escena.add(g); return g; });
/* Botones de oro */
const MON = []; { const pon = (x, z, y) => MON.push({ x, z, y: (y ?? suelo(x, z)) + .75 }); for (let i = 0; i < 7; i++) pon(Math.sin(i) * 1.1, 34 - i * 3.6); for (let i = 0; i < 6; i++) pon(-6 - i * 4, 6.4 - i * 1.25); for (let i = 0; i < 8; i++) pon(7 + i * 5.2, 7 - i * 1.2); for (let i = 0; i < 7; i++) pon(0, -2 - i * 4.6); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; pon(ALDEA.x + Math.cos(a) * 7, ALDEA.z + Math.sin(a) * 7); } COL.filter(c => c.malla).forEach((c, i) => { if (i % 2 === 0) MON.push({ x: c.bx, z: c.bz, y: c.by + .8, c }); }); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; pon(TORRE.x + Math.cos(a) * 14, TORRE.z + Math.sin(a) * 14); } }
const monM = new THREE.InstancedMesh(GEO_BOTON, MAT.oro, MON.length); monM.castShadow = true; monM.frustumCulled = false; escena.add(monM);
const COMISION = 25;

/* Vecinos */
const GENTE = [
  { k: 'metro', n: 'Metro, alcalde y caracol', p: [4.5, 40.5], r: -.9, t: 210, i: 'Alcalde Metro' }, { k: 'porfirio', n: 'Porfirio Alfiletero', p: [-24.5, 4.6], r: .9, t: 130, i: 'Porfirio' },
  { k: 'abuela', n: 'Abuela Merina', p: [46, 1.2], r: -.9, t: 270, i: 'Abuela Merina' }, { k: 'cajero', n: 'Cajero del banco', p: [4.4, -34.6], r: .35, t: 170, i: 'Cajero' }
].map(g => { const o = VECINOS[g.k](); o.G.position.set(g.p[0], suelo(...g.p), g.p[1]); o.G.rotation.y = g.r; escena.add(o.G); cil(g.p[0], g.p[1], .9, o.G.position.y - 1, o.G.position.y + 1.4); return Object.assign(g, { o, pos: o.G.position }); });
function lineasDe(k) {
  const f = J.f, oros = Q.oro.reduce((a, b) => a + b, 0), an = f.animal.toLowerCase();
  if (k === 'metro') return Q.oro[0] ? ['Aldea libre de polillas. Lo mediré en mi informe: quince centímetros de heroísmo.', 'Los otros ovillos están en el lago de tinte y en lo alto de la Torre Carrete.'] : Q.muertas >= 6 ? ['¡Las eliminaste a todas! El ovillo dorado apareció en la plaza. Tómalo antes de que alguien le ponga un impuesto.'] : [`¡Alto ahí! ¿${f.nombre}? Pedí un ejército y me mandaron un ${an}.`.replace('un Rana', 'una Rana').replace(/un (llama|rana|zorra)/, 'una $1'), 'Las polillas del banco vinieron a embargar la lana. Se llevaron abrigos, colchones y a un señor muy peludo.', `Elimina a las seis y te doy el ovillo dorado municipal. ${Q.muertas ? 'Van ' + Q.muertas + '.' : 'No es soborno. Es presupuesto participativo.'}`];
  if (k === 'porfirio') return Q.oro[1] ? ['Lo lograste sin caerte. O te caíste mucho y no quieres hablar de eso. Respeto ambas.'] : ['Bienvenido al lago de tinte. No quemes la vista mirando fijo: es color fucsia legal.', 'El ovillo está en la isla del centro. Se llega saltando por los botones flotantes.', 'Mantén el salto en el aire y se abre el paracaídas. Si no se abre, igual llegas al suelo. Siempre se llega.'];
  if (k === 'abuela') return Q.oro[2] ? ['Desde arriba se ve mi casa, ¿verdad? Y mi exmarido. Ojalá te haya dado tiempo de apuntar.'] : ['Ay, criatura, qué flaca está la tropa. ¿No les dan de comer o eso también lo embargaron?', 'El tercer ovillo está en la punta de la Torre Carrete. Sube por los botones.', 'Donde se acaban los botones empieza una corriente de aire. Salta dentro y abre el paracaídas. Y ojo con las tijeras: cortan primero y nunca preguntan.'];
  if (Q.puerta) return ['Puede pasar. La Baronesa lo recibirá, lo escuchará y luego lo aplastará. En ese orden.'];
  if (oros < 3) return ['Banco Polilla, buenas tardes. Su deuda asciende a tres ovillos dorados.', `Usted trae ${oros}. Vuelva cuando sepa contar. Horario de atención: cuando yo quiera.`];
  if (Q.bot < COMISION) return ['Tres ovillos. Correcto. Falta la comisión por pagar la deuda.', `Son ${COMISION} botones de oro. Tiene ${Q.bot}. También cobramos por decirle esto, pero hoy estoy de buenas.`];
  return ['Tres ovillos y la comisión. Todo en orden. Qué decepción.', 'Aunque... la Baronesa acaba de subir los intereses. Hace cuatro segundos. Puede reclamar en persona.', 'Consejo no oficial: es una polilla. Dispárele a las lámparas. Las polillas no saben decirle que no a una lámpara.'];
}

/* ---------- Diálogo ---------- */
let D = null;
function hablar(nombre, tono, lin, fin, pos) { D = { nombre, tono, lin, i: 0, n: 0, fin, pos, t: 0 }; est = 'dialogo'; ver('hud', false); ver('tac', false); ver('dial', true); $('glo').children[0].textContent = nombre; P1.KeyE = P1.Space = 0; suelta('disparo'); }
function pasoDialogo(dt) {
  const s = D.lin[D.i], b = Math.floor(D.n); D.n = Math.min(s.length, D.n + dt * 46); if (Math.floor(D.n) > b && b % 3 === 0 && /[a-záéíóúñ]/i.test(s[b])) SON.voz(D.tono); $('glo').children[1].textContent = s.slice(0, Math.floor(D.n));
  if (P1.KeyE || P1.Space || P1.disparo || P1.Enter) { if (D.n < s.length) D.n = s.length; else if (++D.i >= D.lin.length) { const f = D.fin; D = null; ver('dial', false); jugar(); f && f(); } else D.n = 0; }
}

/* ---------- Avisos y HUD ---------- */
let avT = 0; const aviso = (t, d = 2.4) => { $('aviso').textContent = t; $('aviso').style.opacity = 1; avT = d; };
let hudV = '';
function hud() {
  const f = J.f, v = [J.vida, J.mun, J.rec > 0, Q.bot, Q.oro.join(''), f.id].join('|');
  if (v !== hudV) { hudV = v; $('vida').firstChild.textContent = f.nombre; $('car').innerHTML = Array.from({ length: f.vida }, (_, i) => `<s class="${i < J.vida ? '' : 'v'}"></s>`).join(''); $('mun').innerHTML = J.rec > 0 ? 'Recarga' : `${J.mun}<small>/${f.d.cargador}</small>`; $('nar').textContent = f.arma; $('bol').innerHTML = `<span>${Q.oro.reduce((a, b) => a + b, 0)}/3</span> ovillos<br><span>${Q.bot}</span> botones`; $('hab').lastChild.textContent = `F: ${f.hab}`; }
  const h = J.hab > 0 ? 1 : 1 - J.enfr / f.enfr; $('hab').firstChild.style.transform = `scaleX(${h})`; $('hab').classList.toggle('l', h >= 1);
  const m = mision(); if ($('mis').textContent !== m.t) $('mis').textContent = m.t;
  const q = $('marca'); if (m.p && est === 'juego') { const w = m.p.clone().sub(cam.position), d = m.p.distanceTo(J.p), s = m.p.clone().project(cam), at = w.dot(cam.getWorldDirection(new V3())) < 0; let x = at ? -s.x : s.x, y = at ? -.42 : s.y; if (at) x = x < 0 ? -.9 : .9; x = lim(x, -.9, .9); y = lim(y, -.42, .66); q.style.display = d < 5 ? 'none' : ''; q.style.transform = `translate(${(x + 1) / 2 * innerWidth}px,${(1 - y) / 2 * innerHeight}px)`; q.innerHTML = `${Math.round(d)} m<b></b>`; } else q.style.display = 'none';
}
function mision() {
  const o = Q.oro, p = (x, y, z) => new V3(x, y, z); if (Q.fin) return { t: 'Isla libre. Pasea, dispara a los pompones, vive.' };
  if (B.activa) return { t: B.est === 'aturdida' ? '¡Ahora! Dispárale con todo.' : 'Enciende una lámpara a tiros para atraer a la Baronesa.' };
  if (Q.puerta) return { t: 'Entra al banco y reclama los intereses.', p: p(ARENA.x, ARENA.y + 2, ARENA.z) };
  if (!o[0]) { if (Q.muertas >= 6) return { t: 'Recoge el ovillo dorado de la plaza.', p: OVILLOS[0].position }; const m = EN.find(e => e.aldea && e.hp > 0); return { t: `Limpia la aldea de polillas: ${Q.muertas}/6`, p: m && m.p }; }
  if (!o[1]) return { t: 'Cruza el lago de tinte por los botones flotantes.', p: OVILLOS[1].position }; if (!o[2]) return { t: 'Sube a la Torre Carrete.', p: OVILLOS[2].position };
  if (Q.bot < COMISION) return { t: `Junta la comisión: ${Q.bot}/${COMISION} botones de oro.`, p: (() => { let b, d = 1e9; MON.forEach((m, i) => { if (!Q.tomados[i]) { const e = Math.hypot(m.x - J.p.x, m.z - J.p.z); if (e < d) { d = e; b = m; } } }); return b && p(b.x, b.y, b.z); })() }; return { t: 'Paga la deuda en el Banco Polilla.', p: GENTE[3].pos.clone().setY(ARENA.y + 2) };
}

/* ---------- Enemigos ---------- */
const EN = [];
function enemigo(tipo, x, z, o = {}) { const E = tipo === 'polilla' ? crearPolilla({ capas: 11, color: o.color }) : crearTijera(); const y = suelo(x, z); E.G.position.set(x, y + 2, z); escena.add(E.G); const e = Object.assign({ tipo, E, p: E.G.position, casa: new V3(x, y, z), v: new V3(), hp: tipo === 'polilla' ? 55 : 95, r: tipo === 'polilla' ? .75 : .8, t: azar(3), est: 'ronda', gol: 0, fase: azar(6), dir: azar(6), vy: 0 }, o); EN.push(e); return e; }
function poblar() {
  for (const e of EN) escena.remove(e.E.G); EN.length = 0;
  if (!Q.oro[0]) { const n = 6 - Q.muertas; [[-6, 41], [7, 53], [-5, 55], [8, 38], [0, 28], [-8, 30]].slice(0, n).forEach(p => enemigo('polilla', ...p, { aldea: 1 })); }
  [[-20, 12], [-26, -8], [-34, 10]].forEach(p => enemigo('polilla', ...p, { color: 0xb0709a })); [[30, 8], [40, -10], [50, 8], [66, 14], [74, -14]].forEach(p => enemigo('tijera', ...p)); if (!Q.oro[1]) enemigo('tijera', LAGO.x + 2, LAGO.z + 2, { isla: 1 }); [[-8, -22], [8, -26]].forEach(p => enemigo('polilla', ...p)); enemigo('tijera', 0, -16);
}
function danar(e, d, desde, pos) {
  if (e.hp <= 0) return; if (e === B) return danarJefa(d, pos); if (J.f.id === 'zarza' && J.hab > 0) d *= 2; e.hp -= d; e.gol = 1; e.est = 'persigue'; const k = e.p.clone().sub(desde).setY(0).normalize(); e.v.addScaledVector(k, Math.min(9, d * .16)); SON.f('golpe'); $('mira').classList.add('h'); golT = .09;
  PART.echar(pos || e.p, 6, e.tipo === 'polilla' ? [0xe9d8c4, 0x8a6a7c] : [0xe04038, 0xdddddd], { f: 4 });
  if (e.hp <= 0) { bajas++; SON.f('muere'); PART.echar(e.p, 34, e.tipo === 'polilla' ? [0xe9d8c4, 0x8a6a7c, 0xf0a030, 0x4e3650] : [0xe04038, 0xdddddd, 0xffb52e], { f: 7, r: .3, t: 1.4 }); escena.remove(e.E.G); if (Math.random() < .45 || J.vida <= 2) suelta1(e.p); if (e.aldea && Q.muertas < 6) { Q.muertas++; if (Q.muertas === 6) { OVILLOS[0].visible = true; aviso('¡Aldea limpia!'); SON.f('oro'); guardar(); } } }
}
let golT = 0; const VIDAS = [];
function suelta1(p) { const g = new THREE.Group(); malla(new THREE.CylinderGeometry(.2, .2, .06, 18), MAT.madera, 0, .2, 0, g); malla(new THREE.CylinderGeometry(.2, .2, .06, 18), MAT.madera, 0, -.2, 0, g); malla(new THREE.CylinderGeometry(.15, .15, .36, 18), MAT.rojo, 0, 0, 0, g); g.position.copy(p); g.position.y = Math.max(p.y, suelo(p.x, p.z) + .6); escena.add(g); VIDAS.push({ g, t: 18 }); }
const tmp = new V3(), tm2 = new V3();
function pasoEnemigos(dt) {
  const oculto = J.f.id === 'zarza' && J.hab > 0;
  for (let i = EN.length - 1; i >= 0; i--) {
    const e = EN[i]; if (e.hp <= 0) { EN.splice(i, 1); continue; } const d = tmp.copy(J.p).sub(e.p), dist = d.length(); e.E.G.visible = e.p.distanceTo(cam.position) > 2.3; if (dist > 95) continue; e.t -= dt; e.gol = Math.max(0, e.gol - dt * 5); e.fase += dt; const ve = !oculto && dist < (e.jefa ? 60 : 17) && !J.muerto;
    if (ve && e.est === 'ronda') e.est = 'persigue'; if (!ve && dist > 26 && !e.jefa) e.est = 'ronda';
    const meta = e.est === 'ronda' || oculto ? tm2.set(e.casa.x + Math.sin(e.fase * .5) * 4, 0, e.casa.z + Math.cos(e.fase * .4) * 4) : tm2.copy(J.p), hx = meta.x - e.p.x, hz = meta.z - e.p.z, h = Math.hypot(hx, hz) || 1;
    if (e.tipo === 'polilla') {
      let ve2 = e.est === 'ronda' ? 2 : 4.6, alt = 1.7 + Math.sin(e.fase * 2.4) * .35; if (e.est === 'ataque') { ve2 = 11; alt = .9; if (e.t < 0) { e.est = 'persigue'; e.t = azar(1.6, 3); } } else if (e.est === 'persigue') { if (h < 3.4) ve2 = -2.5; if (e.t < 0 && h < 8) { e.est = 'ataque'; e.t = .7; e.v.set(hx / h * 9, 0, hz / h * 9); } }
      if (e.est !== 'ataque') { const k = 1 - Math.exp(-dt * 3.2); e.v.x = mez(e.v.x, hx / h * ve2 + Math.cos(e.fase * 1.7) * 1.8, k); e.v.z = mez(e.v.z, hz / h * ve2 + Math.sin(e.fase * 1.3) * 1.8, k); }
      e.p.x += e.v.x * dt; e.p.z += e.v.z * dt; const base = Math.max(suelo(e.p.x, e.p.z), 0), my = Math.max(base + alt, e.est === 'ronda' ? 0 : Math.min(J.p.y + alt, base + 9)); e.p.y = mez(e.p.y, my, 1 - Math.exp(-dt * 3)); const al = Math.sin(e.fase * 24) * .85; e.E.alas[0].rotation.z = -al - .1; e.E.alas[1].rotation.z = al + .1; e.E.q.rotation.x = e.est === 'ataque' ? .5 : .05 - e.gol * .6;
    } else {
      if (e.enS) { e.v.x *= .8; e.v.z *= .8; if (e.t < 0) { const f = e.est === 'ronda' ? 2.4 : 6.2; e.v.x = hx / h * f; e.v.z = hz / h * f; e.vy = e.est === 'ronda' ? 4 : 6.4; e.enS = false; if (dist < 22) SON.f('tijera'); } } e.vy -= 22 * dt; const nx = e.p.x + e.v.x * dt, nz = e.p.z + e.v.z * dt; if (suelo(nx, nz) > 3.5 && (!e.isla || Math.hypot(nx - LAGO.x, nz - LAGO.z) < 5)) { e.p.x = nx; e.p.z = nz; } e.p.y += e.vy * dt; const g = suelo(e.p.x, e.p.z); if (e.p.y <= g) { e.p.y = g; e.vy = 0; if (!e.enS) { e.enS = true; e.t = e.est === 'ronda' ? azar(.5, 1.4) : azar(.16, .5); } }
      const ab = e.enS ? .18 : .55; e.E.hojas.forEach((o, k) => o.rotation.z = mez(o.rotation.z, (k ? 1 : -1) * ab, .25)); e.E.q.rotation.x = -e.gol * .5 + (e.enS ? 0 : .3);
    }
    for (const c of COL) if (e.p.y < c.y1 && e.p.y + 1 > c.y0) { const x = e.p.x - c.x, z = e.p.z - c.z, q = Math.hypot(x, z), m = c.r + .5; if (q < m && q > .01) { e.p.x = c.x + x / q * m; e.p.z = c.z + z / q * m; } }
    const da = Math.atan2(hx, hz) - e.E.G.rotation.y; e.E.G.rotation.y += Math.atan2(Math.sin(da), Math.cos(da)) * Math.min(1, dt * 7); const s = 1 + e.gol * .16; e.E.G.scale.set(s, 2 - s, s);
    if (!oculto && Math.hypot(J.p.x - e.p.x, J.p.z - e.p.z) < 1.05 && Math.abs(J.p.y + .8 - e.p.y - (e.tipo === 'tijera' ? .8 : 0)) < 1.35) { if (J.arrolla) danar(e, 80, J.p); else herir(1, e.p); }
  }
}

/* ---------- Proyectiles ---------- */
const PR = [], GPR = { alfileres: [new THREE.CylinderGeometry(.018, .018, .5, 6), 0xffe0a0, 5], botones: [new THREE.CylinderGeometry(.09, .09, .035, 14), 0xffb52e, 1.6], pompon: [null, 0xf0508a], aguja: [new THREE.CylinderGeometry(.03, .005, 1.7, 8), 0xbfe8ff, 7], ovillo: [new THREE.IcosahedronGeometry(.19, 1), 0x46c8b0, .7], polvo: [new THREE.IcosahedronGeometry(.36, 1), 0xb070ff, 1.7] };
for (const k in GPR) if (GPR[k][0]) { if (/alf|agu/.test(k)) GPR[k][0].rotateX(PI / 2); GPR[k][3] = new THREE.MeshStandardMaterial({ color: GPR[k][1], emissive: GPR[k][1], emissiveIntensity: GPR[k][2] }); }
function proyectil(t, p, v, o) { const m = t === 'pompon' ? peludo(new THREE.IcosahedronGeometry(.15, 2), { color: 0xf0508a, largo: .1, dens: 36, capas: 9 }) : new THREE.Mesh(GPR[t][0], GPR[t][3]); m.position.copy(p); m.lookAt(tm2.copy(p).add(v)); escena.add(m); PR.push(Object.assign({ t, m, p: m.position, v, vida: 2.2, grav: 0, radio: .3, dano: 10 }, o)); }
function explota(p, r, d, mio = true) { SON.f('explota'); temblor = Math.max(temblor, .45); PART.echar(p, 46, [0xffb52e, 0xf0508a, 0x46c8b0, 0xfff3dc, 0xd6353f], { f: 11, r: .4, t: 1.7, vida: 1.2 }); PART.echar(p, 14, 0xffa040, { f: 6, brillo: 5, vida: .35, g: 0, t: 1.5 }); LUZ_BOCA.position.copy(p); LUZ_BOCA.intensity = 90; if (mio) { for (const e of [...EN, B]) if (e.hp > 0 && (e !== B || B.activa)) { const q = e.p.distanceTo(p) - (e === B ? 2 : 0); if (q < r) danar(e, d * (1 - .5 * Math.max(0, q) / r), p); } for (const l of LAMPARAS) if (Math.hypot(l.x - p.x, l.z - p.z) < r) enciende(l); } }
function pasoProy(dt) {
  for (let i = PR.length - 1; i >= 0; i--) {
    const b = PR[i]; b.vida -= dt; b.v.y -= b.grav * dt; let fin = b.vida <= 0; const L = b.v.length() * dt, n = Math.max(1, Math.ceil(L / .45)), s = tmp.copy(b.v).multiplyScalar(dt / n).clone();
    for (let k = 0; k < n && !fin; k++) {
      b.p.add(s);
      if (b.malo) { if (Math.hypot(b.p.x - J.p.x, b.p.z - J.p.z) < .75 && b.p.y > J.p.y - .2 && b.p.y < J.p.y + 2.1) { if (J.f.id === 'armando' && J.hab > 0) { b.v.multiplyScalar(-1.5); b.malo = false; b.dano = 60; break; } herir(1, b.p); fin = true; } }
      else { for (const e of EN) if (e.hp > 0) { const cy = e.p.y + (e.tipo === 'tijera' ? .8 : 0); if ((b.p.x - e.p.x) ** 2 + (b.p.y - cy) ** 2 + (b.p.z - e.p.z) ** 2 < (e.r + b.radio) ** 2) { if (!b.expl) danar(e, b.dano, J.p, b.p); fin = true; break; } }
        if (!fin && B.activa && B.hp > 0 && b.p.distanceTo(B.p) < 2.3) { if (!b.expl) danarJefa(b.dano, b.p); fin = true; }
        if (!fin) for (const l of LAMPARAS) if ((b.p.x - l.x) ** 2 + (b.p.y - l.y) ** 2 + (b.p.z - l.z) ** 2 < 2.4) { enciende(l); fin = true; break; } }
      if (!fin && b.p.y < Math.max(suelo(b.p.x, b.p.z), 0)) fin = true; if (!fin) for (const c of COL) if (b.p.y > c.y0 && b.p.y < c.y1 && Math.hypot(b.p.x - c.x, b.p.z - c.z) < c.r) { fin = true; break; }
    }
    if (fin) { if (b.expl && b.vida > 0) explota(b.p, b.expl, b.dano); else if (b.vida > 0) PART.echar(b.p, 5, b.malo ? 0xb070ff : [0xfff3dc, 0xc9a27a], { f: 3, vida: .4 }); escena.remove(b.m); if (b.m.isInstancedMesh) { b.m.geometry.dispose(); b.m.material.dispose(); b.m.dispose(); PELOS.splice(PELOS.indexOf(b.m), 1); } PR.splice(i, 1); } else if (/pom|ovi|polv/.test(b.t)) { b.m.rotation.x += dt * 9; if (Math.random() < .5) PART.echar(b.p, 1, GPR[b.t][1], { f: .6, g: 0, vida: .45, t: .8 }); } else b.m.lookAt(tm2.copy(b.p).add(b.v));
  }
}

/* ---------- Jefa ---------- */
const B = { p: new V3(0, 40, -90), hp: 0, max: 900, activa: false, est: 'vuela', t: 0, r: 2, cap: 0, fase: 0, a: 0, gol: 0, dis: 0 }; B.E = crearPolilla({ capas: 18, color: 0xc9a6c4, corona: 1, sinSombrero: 1, furia: 1 }); B.E.G.scale.setScalar(4.6); B.E.G.visible = false; escena.add(B.E.G);
function enciende(l) { if (l.on > 0 || l.espera > 0) return; if (B.activa && LAMPARAS.some(k => k.on > 0)) return; l.on = 6; l.espera = 13; SON.f('lampara'); PART.echar(new V3(l.x, l.y, l.z), 16, 0xffc060, { f: 5, brillo: 4, g: 2, vida: .6 }); if (B.activa && B.est === 'vuela') { B.est = 'atraida'; B.l = l; B.t = 5; SON.f('chilla'); } }
function empiezaJefa() { nocheMeta = 1; SON.modo('jefa'); B.E.G.visible = true; B.p.set(0, ARENA.y + 13, ARENA.z - 18); B.E.G.position.copy(B.p); hablar('Baronesa Polilla', 118, ['¿Quién deja entrar deudores con las patas sucias a mi alfombra?', `Ah. ${J.f.nombre}. Le debo veinte años de sueldo a su compañía. Qué momento tan incómodo. Para usted.`, 'Le ofrezco un plan de pagos: usted se muere hoy y yo le perdono los intereses.'], () => { B.activa = true; B.hp = B.max; B.est = 'vuela'; B.t = 3; B.dis = 2; B.fase = 1; $('jefa').style.display = 'block'; aviso('Baronesa Polilla'); SON.f('chilla'); }, B.p); }
function danarJefa(d, pos) { if (B.hp <= 0) return; if (J.f.id === 'zarza' && J.hab > 0) d *= 2; const k = B.est === 'aturdida' ? 1 : .04; B.hp -= d * k; B.gol = 1; $('mira').classList.add('h'); golT = .09; if (k === 1) { B.cap += d; SON.f('golpe'); PART.echar(pos || B.p, 9, [0xe9d8c4, 0xc9a6c4, 0xffb52e], { f: 7, t: 1.6 }); if (B.cap > B.max * .34) B.t = 0; } if (B.hp <= 0) mataJefa(); }
function mataJefa() { B.hp = 0; B.activa = false; $('jefa').style.display = 'none'; for (const b of PR) b.vida = 0; for (const e of EN) if (e.jefa) { e.hp = 0; escena.remove(e.E.G); } SON.f('chilla'); explota(B.p.clone(), 6, 0, false); for (let i = 0; i < 5; i++) PART.echar(B.p, 60, [0xe9d8c4, 0xc9a6c4, 0xffb52e, 0xf0508a, 0x46c8b0], { f: 6 + i * 4, r: 2, t: 3, vida: 2.4, g: 4 }); B.E.G.visible = false; nocheMeta = 0; SON.modo('paz'); SON.f('oro'); Q.fin = 1; bajas++; guardar(); finT = 2.6; }
let finT = 0; const cierre = () => hablar('Cajero del banco', 170, ['La Baronesa renunció de forma explosiva. Eso me convierte en gerente.', 'Su deuda queda saldada. Firme aquí, aquí y en este pompón.', `Por cierto, ${J.f.nombre}: ahora tiene una deuda nueva por el trámite de no tener deudas. Vence ayer.`], final, GENTE[3].pos);
function pasoJefa(dt) {
  for (const l of LAMPARAS) { l.on = Math.max(0, l.on - dt); l.espera = Math.max(0, l.espera - dt); const v = l.on > 0 ? 1 : 0; l.foco.material.emissiveIntensity = mez(l.foco.material.emissiveIntensity, v * 9, .15); l.pant.material.emissiveIntensity = mez(l.pant.material.emissiveIntensity, v * 1.1 + (l.espera <= 0 && B.activa ? .12 + .1 * Math.sin(U.uT.value * 5) : 0), .15); if (v) LUZ_LAMP.position.set(l.x, l.y - .3, l.z); } LUZ_LAMP.intensity = mez(LUZ_LAMP.intensity, LAMPARAS.some(l => l.on > 0) ? 130 : 0, .15);
  if (!B.E.G.visible) return; const G = B.E.G; B.gol = Math.max(0, B.gol - dt * 5); const furia = B.activa ? 1 - B.hp / B.max : 0; let al = Math.sin(U.uT.value * 13) * .7;
  if (B.activa && !J.muerto) {
    B.t -= dt; const c = ARENA;
    if (B.est === 'vuela') {
      B.a += dt * (.55 + furia * .4); const m = tmp.set(c.x + Math.cos(B.a) * 13, c.y + 7.5 + Math.sin(U.uT.value * 1.5), c.z + Math.sin(B.a) * 13); B.p.lerp(m, 1 - Math.exp(-dt * 1.8)); B.dis -= dt;
      if (B.dis < 0) { B.dis = 2.5 - furia * 1.1; const n = furia > .6 ? 5 : furia > .3 ? 3 : 1; for (let i = 0; i < n; i++) { const v = tm2.copy(J.p).setY(J.p.y + 1).sub(B.p).normalize().applyAxisAngle(new V3(0, 1, 0), (i - (n - 1) / 2) * .22).multiplyScalar(13 + furia * 4).clone(); proyectil('polvo', B.p.clone(), v, { malo: true, vida: 4 }); } SON.f('ovillo'); }
      if (B.t < 0) { B.t = 11 - furia * 3; if (EN.filter(e => e.jefa).length < 3) { for (const s of [-1, 1]) { const e = enemigo('polilla', c.x + s * 9, c.z - 6, { jefa: 1, color: 0x7a5a90, hp: 40 }); e.p.y = c.y + 6; } SON.f('chilla'); } }
    } else if (B.est === 'atraida') { const m = tmp.set(B.l.x, B.l.y + .2, B.l.z), d = m.sub(B.p), q = d.length(); B.p.addScaledVector(d.normalize(), Math.min(q, dt * 17)); al *= 1.4; if (q < 1.3) { B.est = 'aturdida'; B.t = 6; B.cap = 0; temblor = .7; SON.f('explota'); PART.echar(B.p, 40, [0xffc060, 0xe9d8c4], { f: 9, t: 1.8 }); B.dx = c.x - B.l.x; B.dz = c.z - B.l.z; aviso('¡Encandilada!', 1.4); } }
    else { const h = Math.hypot(B.dx, B.dz); tmp.set(B.l.x + B.dx / h * 4.5, c.y + 1.5, B.l.z + B.dz / h * 4.5); B.p.lerp(tmp, 1 - Math.exp(-dt * 5)); al *= .15; if (B.t < 0) { B.est = 'vuela'; B.t = 6; B.dis = 1.2; B.l.on = 0; SON.f('chilla'); PART.echar(B.p, 50, 0xb070ff, { f: 13, t: 1.5 }); temblor = .5; if (J.p.distanceTo(B.p) < 5.5) herir(1, B.p); } }
    $('jefa').querySelector('b').style.transform = `scaleX(${Math.max(0, B.hp / B.max)})`; if (B.est !== 'aturdida' && J.p.distanceTo(B.p) < 2.4) herir(1, B.p);
  }
  G.position.copy(B.p); B.E.alas[0].rotation.z = -al - .1; B.E.alas[1].rotation.z = al + .1; const a = Math.atan2(J.p.x - B.p.x, J.p.z - B.p.z) - G.rotation.y; G.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 4); B.E.q.rotation.z = B.est === 'aturdida' ? Math.sin(U.uT.value * 9) * .16 : 0; B.E.q.rotation.x = .25; const s = 4.6 * (1 + B.gol * .035); G.scale.setScalar(s);
}

/* ---------- Jugador ---------- */
function herir(n, de) { if (J.inv > 0 || J.muerto || est !== 'juego') return; if (J.arrolla || (J.f.id === 'armando' && J.hab > 0)) return; J.vida -= n; J.inv = 1.3; SON.f('dano'); temblor = .4; $('rojo').style.opacity = .9; grado.uniforms.g.value = 1; PART.echar(tmp.copy(J.p).setY(J.p.y + 1), 18, [0xd6353f, ...J.f.tela], { f: 6 }); if (de) { const k = tm2.copy(J.p).sub(de).setY(0).normalize(); J.v.x += k.x * 8; J.v.z += k.z * 8; J.v.y = Math.max(J.v.y, 4); J.suelo = false; } if (J.vida <= 0) { J.muerto = 2.6; caidas++; J.R.G.visible = false; PART.echar(J.p, 70, [...J.f.tela, 0xfff3dc, 0xd6353f], { f: 8, r: .5, t: 1.6, vida: 1.6 }); aviso(['Baja temporal', 'Deshilachado', 'Licencia médica'][caidas % 3]); } }
function revive() { J.vida = J.f.vida; J.muerto = 0; J.R.G.visible = true; J.inv = 2; J.v.set(0, 0, 0); let c = [0, 36]; if (B.activa || Math.hypot(J.p.x - ARENA.x, J.p.z - ARENA.z) < 34) c = [0, ARENA.z + 21]; else if (J.p.x > 32) c = [48, 1.5]; else if (J.p.x < -26) c = [-27, 2]; J.p.set(c[0], suelo(...c) + .2, c[1]); J.base = null; }
function alAgua() { SON.f('agua'); const t = Math.hypot(J.p.x - LAGO.x, J.p.z - LAGO.z) < 33; PART.echar(J.p, 40, t ? 0xf0379a : 0x8fe0e8, { f: 8, t: 1.3 }); const s = J.seg.clone(); herir(1); if (!J.muerto) { J.p.copy(s); J.v.set(0, 0, 0); J.base = null; if (t) aviso('Te queda bien el fucsia', 1.6); } }
const estaDisp = () => J.tDisp > 0;
function disparar() {
  const f = J.f, d = f.d; if (J.cad > 0 || J.rec > 0) return; if (J.mun <= 0) { recarga(); return; } J.cad = d.cad; J.mun--; J.tDisp = 1.4; J.R.ret = 1; SON.f(d.t); temblor = Math.max(temblor, { alfileres: .05, botones: .26, pompon: .22, aguja: .22, ovillo: .12 }[d.t]);
  const o = J.p.clone(); o.y += J.R.cad.position.y + .44 * 1; const ri = new V3(-Math.cos(yaw), 0, Math.sin(yaw)), fw = new V3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); o.addScaledVector(ri, .2).addScaledVector(fw, .42 + J.R.arma.userData.boca * .8); const dir = apunta().sub(o), lejos = dir.length(); dir.normalize();
  for (let i = 0; i < (d.n || 1); i++) { const v = dir.clone(); const q = d.disp * (T.mira ? .5 : 1); v.x += azar(-q, q); v.y += azar(-q, q); v.z += azar(-q, q); v.normalize().multiplyScalar(d.vel); if (d.grav) v.y += d.grav * Math.min(2, lejos / d.vel) / 2; proyectil(d.t, o, v, { dano: d.dano, expl: d.expl, grav: d.grav || 0, radio: d.radio, vida: d.vida || 2.5 }); }
  LUZ_BOCA.position.copy(o); LUZ_BOCA.intensity = 26; PART.echar(o, 4, 0xffc060, { f: 2, v: dir.clone().multiplyScalar(6), brillo: 4, g: 0, vida: .14 }); if (J.mun <= 0) recarga();
}
const recarga = () => { if (J.rec <= 0 && J.mun < J.f.d.cargador) { J.rec = J.f.d.rec; SON.f('recarga'); } };
let enMira = false;
function apunta() {
  const o = cam.position, d = cam.getWorldDirection(new V3()); let mej = null, bd = 1e9; enMira = false; const as = tactil ? .13 : .035;
  const pru = (x, y, z, r, e) => { const v = new V3(x, y, z).sub(o), t = v.dot(d); if (t < 3 || t > 95) return; const q = Math.sqrt(Math.max(0, v.lengthSq() - t * t)); if (q < r + t * as && q / t < bd) { bd = q / t; mej = new V3(x, y, z); enMira = !!e; } };
  for (const e of EN) if (e.hp > 0) pru(e.p.x, e.p.y + (e.tipo === 'tijera' ? .8 : 0), e.p.z, .5, 1); if (B.activa) { pru(B.p.x, B.p.y, B.p.z, 1.6, 1); for (const l of LAMPARAS) if (l.espera <= 0) pru(l.x, l.y, l.z, .8, 1); }
  if (mej) return mej; for (let t = 4; t < 110; t += 1) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < suelo(x, z)) return new V3(x, y, z); for (const c of COL) if (y > c.y0 && y < c.y1 && Math.hypot(x - c.x, z - c.z) < c.r) return new V3(x, y, z); } return o.clone().addScaledVector(d, 110);
}
function habilidad() { if (J.enfr > 0 || J.hab > 0) return; const id = J.f.id; SON.f('hab'); J.enfr = J.f.enfr; if (id === 'facundo') { J.hab = 4; J.v.y = 9; J.suelo = false; } if (id === 'brigida') { J.hab = .75; J.dash = J.dir = yaw; } if (id === 'renata') { J.hab = 3; J.v.y = 19; J.suelo = false; J.bomba = true; J.base = null; } if (id === 'zarza') J.hab = 5; if (id === 'armando') { J.hab = 3.5; } PART.echar(tmp.copy(J.p).setY(J.p.y + .6), 22, J.f.tela, { f: 6 }); }
function culatazo() { if (J.R.golpe > 0) return; J.R.golpe = 1; J.tDisp = .6; SON.f('tela'); for (const e of [...EN, B]) { if (e.hp <= 0) continue; const d = tmp.copy(e.p).sub(J.p), h = Math.hypot(d.x, d.z); if (h < (e === B ? 4 : 2.7) && Math.abs(d.y) < 3 && (d.x * Math.sin(yaw) + d.z * Math.cos(yaw)) / (h || 1) > .2) danar(e, 38, J.p); } }
let pasoT = 0;
function pasoJugador(dt, gp) {
  const f = J.f, id = f.id; for (const k of ['inv', 'cad', 'tDisp']) J[k] = Math.max(0, J[k] - dt); if (J.rec > 0 && (J.rec -= dt) <= 0) { J.mun = f.d.cargador; J.rec = 0; } if (J.hab > 0) J.hab = Math.max(0, J.hab - dt); else J.enfr = Math.max(0, J.enfr - dt);
  if (J.muerto) { if ((J.muerto -= dt) <= 0) revive(); return; }
  let ix = (T.KeyD || T.ArrowRight ? 1 : 0) - (T.KeyA || T.ArrowLeft ? 1 : 0) + ent.x + (gp ? gp[0] : 0), iy = (T.KeyW || T.ArrowUp ? 1 : 0) - (T.KeyS || T.ArrowDown ? 1 : 0) + ent.y + (gp ? gp[1] : 0); const il = Math.max(1, Math.hypot(ix, iy)); ix /= il; iy /= il;
  let vm = f.vel * (T.mira ? .55 : 1); const emb = id === 'brigida' && J.hab > 0, bola = id === 'armando' && J.hab > 0, glo = id === 'facundo' && J.hab > 0; J.arrolla = emb || bola; if (bola) vm = 15; let wx = (Math.sin(yaw) * iy - Math.cos(yaw) * ix) * vm, wz = (Math.cos(yaw) * iy + Math.sin(yaw) * ix) * vm; if (emb) { wx = Math.sin(J.dash) * 23; wz = Math.cos(J.dash) * 23; }
  const k = 1 - Math.exp(-dt * (J.suelo ? 13 : 4.5)); J.v.x = mez(J.v.x, wx, k); J.v.z = mez(J.v.z, wz, k);
  J.coyote = J.suelo ? .12 : J.coyote - dt; J.salB = P1.Space ? .13 : (J.salB || 0) - dt; if (J.suelo) { J.dobles = id === 'renata' ? 1 : 0; J.aire = 0; } else J.aire += dt;
  if (J.salB > 0 && J.coyote > 0) { J.v.y = f.salto; J.suelo = false; J.coyote = 0; J.salB = 0; J.base = null; SON.f('salto'); PART.echar(J.p, 6, 0xd8c49a, { f: 2.5, vida: .4 }); } else if (P1.Space && J.dobles > 0 && !J.suelo) { J.dobles--; J.v.y = f.salto; SON.f('salto'); J.salB = 0; PART.echar(J.p, 12, 0x9be07a, { f: 4, vida: .5 }); }
  const ante = J.par; J.par = !!T.Space && !J.suelo && J.aire > .28 && J.v.y < 1.5 && !J.arrolla && !glo && !J.bomba; if (J.par && !ante) SON.f('tela');
  J.v.y -= (J.bomba && J.v.y < 0 ? 60 : glo ? 9 : 27) * dt; if (J.par) J.v.y = Math.max(J.v.y, -3.1); if (glo) J.v.y = Math.max(J.v.y, T.Space ? 1.6 : -1.2); J.v.y = Math.max(J.v.y, -38);
  if (J.par || glo) for (const c of CORRIENTES) if (Math.hypot(J.p.x - c.x, J.p.z - c.z) < c.r && J.p.y > c.y0 - 1 && J.p.y < c.y1) J.v.y = Math.min(11, J.v.y + dt * 46);
  if (J.base) { J.p.x += J.base.dx; J.p.z += J.base.dz; J.p.y = J.base.y1; }
  const mover = (dx, dz) => { const nx = J.p.x + dx, nz = J.p.z + dz, h = suelo(nx, nz); if (h > J.p.y + .22 && pendiente(nx, nz) > 1.25 && h > suelo(J.p.x, J.p.z)) return; J.p.x = nx; J.p.z = nz; }; mover(J.v.x * dt, 0); mover(0, J.v.z * dt); J.p.y += J.v.y * dt;
  /* Paredes del banco */
  { const x = J.p.x - ARENA.x, z = J.p.z - ARENA.z, d = Math.hypot(x, z), ab = Q.puerta && !B.activa && Math.abs(x) < 4.6 && z > 0; if (d > .1) { if (B.activa && d > 24.6) { J.p.x = ARENA.x + x / d * 24.6; J.p.z = ARENA.z + z / d * 24.6; } else if (!B.activa && !ab && J.p.y < ARENA.y + 9 && d > 23 && d < 27.6) { const m = d < 25.5 ? 23 : 27.6; J.p.x = ARENA.x + x / d * m; J.p.z = ARENA.z + z / d * m; } } }
  let piso = suelo(J.p.x, J.p.z), base = null; for (const c of COL) { const x = J.p.x - c.x, z = J.p.z - c.z, d = Math.hypot(x, z); if (d < c.r + .28 && J.p.y >= c.y1 - .55 && c.y1 > piso) { piso = c.y1; base = c; } else if (d < c.r + .42 && J.p.y < c.y1 - .55 && J.p.y + 1.7 > c.y0) { if (c.malla && J.v.y > 0 && J.p.y + 1.2 < c.y0) { J.v.y = Math.min(J.v.y, 0); continue; } const m = c.r + .42; if (d > .01) { J.p.x = c.x + x / d * m; J.p.z = c.z + z / d * m; } } }
  const antes = J.suelo, bajaP = antes && J.v.y <= 0 && J.p.y - piso < .45; if (J.p.y <= piso || bajaP) { if (J.v.y <= .01 || J.p.y < piso) { if (!antes && J.v.y < -5) { SON.f('cae'); PART.echar(J.p, 8, 0xd8c49a, { f: 3, vida: .4 }); J.R.G.scale.y = .8; } if (J.bomba) { J.bomba = false; J.hab = 0; explota(J.p.clone(), 6, 75); } J.p.y = piso; if (J.v.y < 0) J.v.y = 0; J.suelo = true; J.base = base && base.malla ? base : null; } } else { J.suelo = false; J.base = null; }
  if (J.suelo && !base) { const s = pendiente(J.p.x, J.p.z); if (s > 1.3) { J.v.x -= (suelo(J.p.x + .5, J.p.z) - suelo(J.p.x - .5, J.p.z)) * 22 * dt; J.v.z -= (suelo(J.p.x, J.p.z + .5) - suelo(J.p.x, J.p.z - .5)) * 22 * dt; } else if (piso > 1.5) J.seg.copy(J.p); } else if (J.suelo && base && base.mov && base.mov.t !== 'r') J.seg.set(base.bx, base.by + .1, base.bz);
  const lago = Math.hypot(J.p.x - LAGO.x, J.p.z - LAGO.z) < 31; if (J.p.y < (lago ? NIVEL_LAGO - .35 : -.4)) return alAgua();
  if (P1.KeyF) habilidad(); if (P1.KeyQ) culatazo(); if (P1.KeyR) recarga(); if (T.disparo && !J.arrolla) disparar();
  const v = Math.hypot(J.v.x, J.v.z), ap = estaDisp() || T.mira || T.disparo; let mt = ap ? yaw : v > .6 ? Math.atan2(J.v.x, J.v.z) : J.dir; if (emb) mt = J.dash; const da = Math.atan2(Math.sin(mt - J.dir), Math.cos(mt - J.dir)); J.dir += da * (1 - Math.exp(-dt * 15));
  const R = J.R; R.G.position.copy(J.p); R.G.rotation.y = J.dir; R.G.scale.y = mez(R.G.scale.y, 1, 1 - Math.exp(-dt * 12)); animarSoldado(R, dt, { v: emb ? 14 : v, aire: !J.suelo, pitch: ap ? pit : 0 }); if (emb) R.tor.rotation.x = .8;
  R.par.visible = J.par; if (J.par) { R.par.rotation.x = v * .02; R.par.rotation.z = Math.sin(U.uT.value * 2) * .08; } if (R.bola) { R.bola.visible = bola; R.cad.visible = !bola; R.bola.rotation.x += v * dt / .6; } const gm = glo ? 1.55 : 1; R.gm = mez(R.gm || 1, gm, .12); R.tor.children[0].scale.setScalar(R.gm);
  R.G.visible = !(J.inv > 0 && Math.floor(J.inv * 14) % 2) && !(T.mira && f.d.zoom); if (id === 'zarza') { const o = J.hab > 0; if (R.oc !== o) { R.oc = o; R.G.traverse(m => { if (m.material) for (const q of [].concat(m.material)) { q.transparent = o; q.opacity = o ? .22 : 1; q.needsUpdate = true; } }); } }
  if (J.suelo && v > 2 && (pasoT -= dt * v) < 0) { pasoT = 2.7; SON.f('paso'); if (!base) PART.echar(J.p, 2, 0xc9b184, { f: 1.4, vida: .35 }); }
}
function pasoMundo(dt) {
  const t = U.uT.value; for (const c of COL) { const m = c.mov; if (!c.malla) continue; const ox = c.x, oy = c.y1, oz = c.z; let y = c.by; c.hund = mez(c.hund, J.base === c ? 1 : 0, 1 - Math.exp(-dt * 4)); if (m) { const s = Math.sin(t * m.v + c.bx); if (m.t === 'y') y += s * m.a; if (m.t === 'f') y += s * m.a - c.hund * .16; if (m.t === 'r') { c.x = c.bx + Math.cos(m.an + PI / 2) * s * m.a; c.z = c.bz + Math.sin(m.an + PI / 2) * s * m.a; } } c.y1 = y; c.y0 = y - .4; c.dx = c.x - ox; c.dy = y - oy; c.dz = c.z - oz; c.malla.position.set(c.x, y, c.z); if (m && m.t !== 'y') { c.malla.rotation.x = Math.sin(t + c.bx) * .03; c.malla.rotation.z = Math.cos(t * .8 + c.bz) * .03; } }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(.32, .55, .32); MON.forEach((m, i) => { if (Q.tomados[i]) M.makeScale(0, 0, 0); else { const x = m.c ? m.c.x : m.x, z = m.c ? m.c.z : m.z, y = (m.c ? m.c.y1 + .8 : m.y) + Math.sin(t * 2 + i) * .1; q.setFromEuler(new THREE.Euler(PI / 2, 0, t * 2.4 + i, 'YXZ')); q.setFromAxisAngle(new V3(0, 1, 0), t * 2.4 + i).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1, 0, 0), PI / 2)); M.compose(tmp.set(x, y, z), q, s); if (est === 'juego' && !J.muerto && Math.hypot(J.p.x - x, J.p.z - z) < 1.25 && Math.abs(J.p.y + .8 - y) < 1.5) { Q.tomados[i] = 1; Q.bot++; SON.f('moneda'); PART.echar(tmp, 8, 0xffc040, { f: 4, brillo: 2, vida: .5 }); } } monM.setMatrixAt(i, M); }); monM.instanceMatrix.needsUpdate = true;
  OVILLOS.forEach((o, i) => { if (!o.visible) return; o.rotation.y = t; o.rotation.x = Math.sin(t) * .3; o.position.y += Math.sin(t * 2) * .003; if (Math.random() < .25) PART.echar(o.position, 1, 0xffc040, { f: 1.5, r: .5, brillo: 3, g: -1, vida: .8, t: .7 }); if (est === 'juego' && !Q.oro[i] && tmp.copy(J.p).setY(J.p.y + 1).distanceTo(o.position) < 1.8) { Q.oro[i] = 1; o.visible = false; SON.f('oro'); aviso('¡Ovillo dorado!'); PART.echar(o.position, 60, [0xffc040, 0xfff0b0], { f: 9, brillo: 2.5, t: 1.5, vida: 1.4 }); J.vida = J.f.vida; guardar(); } });
  for (let i = VIDAS.length - 1; i >= 0; i--) { const v = VIDAS[i]; v.t -= dt; v.g.rotation.y += dt * 3; v.g.position.y = mez(v.g.position.y, Math.max(suelo(v.g.position.x, v.g.position.z), 0) + .7, dt * 2); if (v.g.position.distanceTo(tmp.copy(J.p).setY(J.p.y + .7)) < 1.4 && J.vida < J.f.vida && !J.muerto) { J.vida++; SON.f('vida'); v.t = 0; } if (v.t <= 0) { escena.remove(v.g); VIDAS.splice(i, 1); } }
  for (const c of CORRIENTES) if (Math.abs(J.p.x - c.x) < 50) for (let i = 0; i < 2; i++) { const a = azar(2 * PI), r = azar(.5, c.r); PART.echar(tmp.set(c.x + Math.cos(a) * r, azar(c.y0, c.y1), c.z + Math.sin(a) * r), 1, 0xeaf6ff, { f: .3, v: new V3(-Math.sin(a) * 3, 9, Math.cos(a) * 3), g: 0, vida: 1, t: 1.5, brillo: 1.4 }); }
  for (const g of GENTE) { const o = g.o, a = Math.atan2(J.p.x - g.pos.x, J.p.z - g.pos.z) - o.G.rotation.y, d = g.pos.distanceTo(J.p), cl = d < 12 ? lim(Math.atan2(Math.sin(a), Math.cos(a)), -.8, .8) : 0; if (D && D.pos === g.pos) o.G.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * .08; o.k.rotation.y = mez(o.k.rotation.y, cl, .07); const h = D && D.pos === g.pos && D.n < D.lin[D.i].length; o.k.rotation.x = h ? Math.sin(t * 17) * .09 : Math.sin(t * 1.5 + g.r) * .03; o.l.forEach(l => l.rotation.x = l.userData.b + (Math.sin(t * .9 + g.r * 5) > .985 ? 1.3 : 0)); if (o.alas) { const q = Math.sin(t * 16) * .5; o.alas[0].rotation.z = -q; o.alas[1].rotation.z = q; } }
  const py = Q.puerta ? ARENA.y - 4.5 : ARENA.y; PUERTA.position.y = mez(PUERTA.position.y, B.activa ? ARENA.y : py, 1 - Math.exp(-dt * 2)); U.uNoche.value = mez(U.uNoche.value, nocheMeta, 1 - Math.exp(-dt * .9));
  const n = U.uNoche.value; sol.intensity = mez(4.2, .85, n); sol.color.setRGB(mez(1, .55, n), mez(.79, .6, n), mez(.56, 1, n)); relleno.intensity = mez(.55, .5, n); escena.environmentIntensity = mez(.55, .16, n); escena.fog.color.lerpColors(COL_NIEBLA[0], COL_NIEBLA[1], n); U.uNiebla.value.copy(escena.fog.color); escena.backgroundIntensity = 1;
}
function interactuar() {
  let g = null; for (const x of GENTE) if (x.pos.distanceTo(J.p) < 3.6) g = x; const a = $('acc'); a.style.display = g && !J.muerto ? 'block' : 'none'; if (!g) return; a.textContent = `${tactil ? '' : 'E: '}Hablar con ${g.i}`;
  if (P1.KeyE && !J.muerto) hablar(g.n, g.t, lineasDe(g.k), () => { if (g.k === 'cajero' && !Q.puerta && Q.oro.every(Boolean) && Q.bot >= COMISION) { Q.bot -= COMISION; Q.puerta = 1; SON.f('oro'); aviso('Banco abierto'); guardar(); } }, g.pos);
}

/* ---------- Cámara ---------- */
const cp = new V3(), cm = new V3(); let fov = 62;
function camara(dt) {
  if (est === 'menu' || est === 'elige') { const t = U.uT.value; if (est === 'menu') { cp.set(-5.2 + Math.sin(t * .2) * .8, suelo(0, 48) + 2.1, 48.4); cm.set(-3.4, suelo(0, 41) + 1.9, 41); } else { const x = (sel - 2) * 2.3, an = innerWidth > 800 ? -.9 : 0; cp.set(x + an * .4 + Math.sin(t * .5) * .15, suelo(x, 45) + 1.55, 45.1 + (an ? 0 : 3.4)); cm.set(x + an, suelo(x, 41) + (an ? 1.15 : -.35), 41); } const k = 1 - Math.exp(-dt * 4); cam.position.lerp(cp, k); mira.lerp(cm, k); cam.lookAt(mira); fov = mez(fov, 48, k); }
  else if (est === 'dialogo' && D.pos) { const j = D.pos.y > ARENA.y + 5 && B.E.G.visible; const v = tmp.copy(J.p).sub(D.pos).setY(0).normalize(), l = tm2.set(v.z, 0, -v.x); if (j) cp.copy(J.p).addScaledVector(v, 3.5).addScaledVector(l, 2.2).setY(J.p.y + 1.4); else cp.copy(D.pos).addScaledVector(v, 4.6).addScaledVector(l, 1.5).setY(D.pos.y + 1.9); cp.y = Math.max(cp.y, suelo(cp.x, cp.z) + .6); cm.copy(D.pos); cm.y += j ? -1 : .95; const k = 1 - Math.exp(-dt * 4.5); cam.position.lerp(cp, k); mira.lerp(cm, k); cam.lookAt(mira); fov = mez(fov, 46, k); }
  else {
    const zo = T.mira && J.f.d.zoom, am = T.mira && !zo, s = sens * (zo ? .25 : 1) * .0023; yaw -= ent.mx * s; pit = lim(pit - ent.my * s, -1.15, 1.05); const fw = tm2.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)), rx = -Math.cos(yaw), rz = Math.sin(yaw), of = zo ? .1 : am ? .6 : .75; cm.set(J.p.x + rx * of, J.p.y + 1.85, J.p.z + rz * of); if (est === 'juego') suaveY = Math.abs(suaveY - cm.y) > 4 ? cm.y : mez(suaveY, cm.y, 1 - Math.exp(-dt * 13)); cm.y = suaveY; const L = zo ? .1 : am ? 2.7 : 5.2; let l = L; for (let t = .4; t <= L; t += .2) { const x = cm.x - fw.x * t, y = cm.y - fw.y * t, z = cm.z - fw.z * t; let c = y < suelo(x, z) + .3; if (!c) for (const o of COL) if (!(o.malla) && y > o.y0 && y < o.y1 && Math.hypot(x - o.x, z - o.z) < o.r + .2) { c = true; break; } if (c) { l = Math.max(.5, t - .25); break; } } distC = l < distC ? l : mez(distC, l, 1 - Math.exp(-dt * 6)); cam.position.copy(cm).addScaledVector(fw, -distC); const y0 = Math.max(suelo(cam.position.x, cam.position.z), 0) + .25; if (cam.position.y < y0) cam.position.y = y0; mira.copy(cam.position).add(fw); cam.lookAt(mira); fov = mez(fov, zo ? 16 : am ? 46 : J.arrolla ? 76 : 62, 1 - Math.exp(-dt * 11)); $('lente').style.display = zo ? 'block' : 'none';
  }
  if (temblor > 0) { temblor = Math.max(0, temblor - dt * 1.7); const q = temblor * temblor * .55 + temblor * .03; cam.position.x += azar(-q, q); cam.position.y += azar(-q, q); cam.rotation.z += azar(-q, q) * .1; }
  ent.mx = ent.my = 0; if (Math.abs(cam.fov - fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
const mira = new V3(0, 6, 41); let distC = 5, suaveY = 6; cam.position.set(-6, 9, 54);

/* ---------- Pantallas ---------- */
function guardar() { graba({ Q, sel }); }
function pintaFicha() { const f = TROPA[sel]; $('ficha').innerHTML = `<h2>${f.nombre}</h2><i>${f.animal}. «${f.lema}»</i><dl><dt>Arma</dt><dd><b>${f.arma}</b></dd><dt>Habilidad</dt><dd><b>${f.hab}.</b> ${f.habTxt}</dd>${['Velocidad', 'Resistencia', 'Potencia', 'Alcance'].map((n, i) => `<dt>${n}</dt><dd class="ba">${[1, 2, 3, 4, 5].map(k => `<b class="${k <= f.barras[i] ? 's' : ''}"></b>`).join('')}</dd>`).join('')}</dl>`; }
const mueve = d => { sel = (sel + d + TROPA.length) % TROPA.length; pintaFicha(); SON.f('ui'); FORMACION[sel].golpe = 1; };
function irMenu() { est = 'menu'; ver('menu', true); for (const i of ['hud', 'elige', 'pausa', 'fin', 'dial', 'tac']) ver(i, false); $('bSeguir').hidden = !lee(); forma(); $('lente').style.display = 'none'; }
function forma() { FORMACION.forEach((R, i) => { R.G.visible = true; R.par.visible = false; const x = (i - 2) * 2.3; R.G.position.set(x, suelo(x, 41), 41); R.G.rotation.y = 0; R.G.scale.y = 1; }); for (const e of EN) e.E.G.visible = false; GENTE[0].o.G.visible = false; }
let desdePausa = false, pausaT = 0; function irElige(p) { desdePausa = !!p; est = 'elige'; ver('menu', false); ver('pausa', false); ver('hud', false); ver('tac', false); ver('elige', true); forma(); pintaFicha(); }
function jugar() { est = 'juego'; ver('hud', true); ver('tac', true); ver('pausa', false); for (const k in P1) P1[k] = 0; hudV = ''; }
function recluta() {
  J.f = TROPA[sel]; J.R = FORMACION[sel]; FORMACION.forEach((R, i) => { R.G.visible = i === sel; if (R.bola) { R.bola.visible = false; R.cad.visible = true; } }); J.vida = J.f.vida; J.mun = J.f.d.cargador; J.rec = J.hab = J.enfr = J.cad = J.muerto = 0; J.bomba = J.par = J.arrolla = false; ver('elige', false); GENTE[0].o.G.visible = true; for (const e of EN) e.E.G.visible = true; traba(); SON.f('vida'); guardar();
  if (!desdePausa) { J.p.set(0, suelo(0, 37.5), 37.5); J.seg.copy(J.p); J.v.set(0, 0, 0); yaw = 0; pit = -.08; J.dir = 0; J.base = null; if (!Q.vio.intro) { Q.vio.intro = 1; return hablar('Radio de la Compañía', 160, [`${J.f.nombre}, aquí comando. Buenas y malas noticias.`, 'La mala: el Banco Polilla embargó toda la lana de la isla. La buena: por fin alguien hizo algo con la lana.', 'Junte tres ovillos dorados, pague la deuda y recupere el valle. Si algo zumba, dispárele. Si no zumba, pregúntele por qué no.', 'Hay polillas en la aldea. Empiece por ahí. Cambio, fuera y suerte.']); } } jugar();
}
function pausar(s) { if (s && est === 'juego') { est = 'pausa'; pausaT = performance.now(); ver('pausa', true); if (document.pointerLockElement) document.exitPointerLock(); } else if (!s && est === 'pausa') { jugar(); traba(); } }
function final() { est = 'fin'; ver('hud', false); ver('tac', false); ver('fin', true); if (document.pointerLockElement) document.exitPointerLock(); const m = Math.floor(crono / 60), s = String(Math.floor(crono % 60)).padStart(2, '0'); $('res').textContent = `${J.f.nombre}. Tiempo: ${m}:${s}. Enemigos deshilachados: ${bajas}. Bajas temporales: ${caidas}. Botones recogidos: ${Q.tomados.filter(Boolean).length} de ${MON.length}.`; }
function nueva(g) { Object.assign(Q, { muertas: 0, oro: [0, 0, 0], bot: 0, tomados: [], puerta: 0, fin: 0, vio: {} }, g ? g.Q : {}); if (g) sel = g.sel || 0; crono = bajas = caidas = 0; finT = 0; for (const v of VIDAS) escena.remove(v.g); VIDAS.length = 0; B.activa = false; B.hp = 0; B.E.G.visible = false; nocheMeta = 0; SON.modo('paz'); $('jefa').style.display = 'none'; OVILLOS.forEach((o, i) => o.visible = !Q.oro[i] && (i > 0 || Q.muertas >= 6)); for (const b of PR) escena.remove(b.m); PR.length = 0; poblar(); irElige(); }
const clic = (i, f) => $(i).addEventListener('click', () => { SON.abrir(); SON.f('ui'); f(); $(i).blur(); });
clic('bNueva', () => nueva()); clic('bSeguir', () => nueva(lee())); clic('bCtrl', () => { est = 'ayuda'; ver('menu', false); ver('pausa', true); $('bCambia').hidden = true; }); clic('ant', () => mueve(-1)); clic('sig', () => mueve(1)); clic('bVa', recluta); clic('bSigue', () => { if (est === 'ayuda') { $('bCambia').hidden = false; ver('pausa', false); irMenu(); } else pausar(false); }); clic('bCambia', () => { if (B.activa) { pausar(false); aviso('Nadie abandona esta reunión', 1.8); } else irElige(true); }); clic('bOtra', irMenu);
$('cal').value = calidad; $('cal').onchange = e => ponCalidad(e.target.value); $('vol').oninput = e => SON.vol(+e.target.value); $('sen').oninput = e => sens = +e.target.value;

/* ---------- Bucle ---------- */
let ant = 0, fpsT = 0, fpsN = 0;
function paso(dt) {
  U.uT.value += dt; const gp = mando(dt); SON.latido();
  if (est === 'pausa' || est === 'ayuda') { if ((P1.KeyP || P1.Escape) && performance.now() - pausaT > 350) $('bSigue').click(); }
  else {
    if (est === 'elige') { if (P1.ArrowLeft || P1.KeyA) mueve(-1); if (P1.ArrowRight || P1.KeyD) mueve(1); if (P1.Enter || P1.Space) { if (document.activeElement === document.body) recluta(); } }
    if (est === 'menu' || est === 'elige') FORMACION.forEach((R, i) => { animarSoldado(R, dt, { v: 0, aire: false, pitch: 0 }); R.salud = mez(R.salud || 0, est === 'elige' && i === sel && Math.sin(U.uT.value * .8) > .2 ? 1 : 0, .1); R.G.rotation.y = est === 'elige' && i === sel ? Math.sin(U.uT.value * .7) * .55 : .1; });
    if (est === 'juego') { crono += dt; J.R.salud = 0; if (P1.KeyP || P1.Escape) pausar(true); interactuar(); if (est === 'juego' && finT > 0 && (finT -= dt) <= 0) { finT = 0; cierre(); } if (est === 'juego') { pasoJugador(dt, gp); pasoEnemigos(dt); if (Q.puerta && !Q.fin && !B.activa && !J.muerto && Math.hypot(J.p.x - ARENA.x, J.p.z - ARENA.z) < 19) empiezaJefa(); } }
    else if (est === 'dialogo') { pasoDialogo(dt); if (J.R) animarSoldado(J.R, dt, { v: 0, aire: false, pitch: 0 }); }
    if (est !== 'pausa') { pasoProy(dt); pasoJefa(dt); pasoMundo(dt); PART.paso(dt); }
  }
  camara(dt); if (est === 'juego') { apunta(); $('mira').classList.toggle('e', enMira); hud(); } if ((avT -= dt) < 0) $('aviso').style.opacity = 0; if ((golT -= dt) < 0) $('mira').classList.remove('h'); const ro = $('rojo'); if (ro.style.opacity > 0) ro.style.opacity = Math.max(0, ro.style.opacity - dt * 1.6); grado.uniforms.g.value = Math.max(0, grado.uniforms.g.value - dt * 2); LUZ_BOCA.intensity *= Math.exp(-dt * 16);
  for (const k in P1) P1[k] = 0;
  const c = est === 'menu' || est === 'elige' ? mira : J.p; U.uJug.value.copy(est === 'juego' || est === 'dialogo' ? J.p : tmp.set(0, -99, 0)); U.uCam.value.copy(cam.position).addScaledVector(cam.getWorldDirection(tm2), 22); const tx = 76 / sol.shadow.mapSize.x; sol.target.position.set(Math.round(c.x / tx) * tx, Math.round(c.y), Math.round(c.z / tx) * tx); sol.position.copy(sol.target.position).addScaledVector(U.uSol.value, 90);
  const s = tmp.copy(cam.position).addScaledVector(U.uSol.value, 400).project(cam); rayos.uniforms.s.value.set(s.x * .5 + .5, s.y * .5 + .5); const al = cam.getWorldDirection(tm2).dot(U.uSol.value); rayos.uniforms.f.value = ss(.35, .8, al) * (1 - U.uNoche.value);
}
function cuadro(t) {
  requestAnimationFrame(cuadro); if (window.__manual) return; const r = (t - ant) / 1000; ant = t; paso(lim(r, .001, .05)); comp.render();
  if (r < .3 && document.visibilityState === 'visible') { fpsT += r; if (++fpsN >= 90) { const f = fpsN / fpsT; if (f < 42 && escR > .5) { escR = Math.max(.5, escR * .85); talla(); } else if (f > 57 && escR < 1) { escR = Math.min(1, escR * 1.08); talla(); } fpsT = fpsN = 0; } }
}
ponCalidad(calidad); poblar(); irMenu(); ver('carga', false); requestAnimationFrame(cuadro);
