'use strict';
{
const $ = id => document.getElementById(id);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const V3 = THREE.Vector3, v3 = (x, y, z) => new V3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Mangas ---------- */
const LV = [
  { n: 'Amanecer', d: 'Ola mansa', H: 3.8, c: 9.5, goal: 8000, sun: [.75, .2, -.55], top: '#3f86b8', hor: '#ffd2a8', deep: '#0b4a5c', mid: '#1b8790', glow: '#7fe0c0', land: '#5b7f8c' },
  { n: 'Arrecife', d: 'Tubos largos', H: 4.6, c: 11, goal: 18000, sun: [.5, .75, -.4], top: '#1673c9', hor: '#bfe8f5', deep: '#045070', mid: '#0a94a8', glow: '#6ff5dc', land: '#3f7d78' },
  { n: 'Atardecer', d: 'Pared rápida', H: 5.3, c: 12.2, goal: 30000, sun: [.9, .13, -.35], top: '#4a3f86', hor: '#ff9d6b', deep: '#17365a', mid: '#2a6d86', glow: '#ffc27a', land: '#4d3a5e' },
  { n: 'Tormenta', d: 'Ola gigante', H: 6.4, c: 13.6, goal: 45000, sun: [.4, .5, -.6], top: '#46606e', hor: '#b9c9c8', deep: '#0b2f36', mid: '#24605f', glow: '#8fd1ae', land: '#3b4f55' }
];
const HEAT = 90;
let save = { un: 1, best: [0, 0, 0, 0] };
try { const s = JSON.parse(localStorage.getItem('rompiente') || 'null'); if (s && Array.isArray(s.best)) save = s; } catch (e) {}
const store = () => { try { localStorage.setItem('rompiente', JSON.stringify(save)); } catch (e) {} };

/* ---------- Forma de la ola: perfiles (z, y) en unidades de altura.
   q = distancia al punto de rotura; v = posición a lo largo del perfil (0 frente, 6 pared alta, 10 labio, 16 atrás) ---------- */
const PA = [[60,0],[8,0],[3.6,.02],[2.7,.08],[2,.22],[1.35,.45],[.75,.68],[.45,.79],[.25,.85],[.1,.885],[0,.9],[-.1,.9],[-.3,.885],[-.9,.72],[-2.2,.3],[-6,0],[-60,0]];
const PB = [[60,0],[8,0],[2.5,-.02],[1.5,.02],[.8,.17],[.36,.45],[.14,.74],[.1,.88],[.13,.95],[.2,.99],[.27,1],[.2,1.03],[0,1.04],[-.6,.85],[-1.9,.4],[-6,0],[-60,0]];
const PC = [[60,0],[8,0],[2.5,-.02],[1.25,0],[.68,.12],[.22,.4],[.12,.68],[.32,.9],[.75,1],[1.25,.85],[1.62,.03],[1.74,.6],[1.05,1.13],[-.2,1.03],[-1.9,.45],[-6,0],[-60,0]];
const PD = [[60,0],[8,0],[3,0],[2.5,.06],[2.2,.24],[1.8,.38],[1.5,.44],[1.25,.48],[1,.5],[.8,.51],[.6,.52],[.4,.52],[0,.52],[-.7,.45],[-2,.22],[-6,0],[-60,0]];
const ARC = [0,0,0,0,0,0,0,.1,.35,.7,1,.8,.35,.05,0,0,0];
function ctrl(q) {
  const a = ss(3, 30, q), t = ss(3.5, -5, q), d = ss(-16, -25, q);
  const h = (1 - .5 * ss(22, 70, q)) * (1 - ss(70, 150, q)) * (1 - ss(-45, -110, q)), b = Math.sin(Math.PI * t), o = [];
  for (let i = 0; i < 17; i++) {
    let z, y;
    if (q > 3.5) { z = lerp(PB[i][0], PA[i][0], a); y = lerp(PB[i][1], PA[i][1], a); }
    else {
      z = lerp(PB[i][0], PC[i][0], t) + b * .3 * ARC[i]; y = lerp(PB[i][1], PC[i][1], t) + b * .3 * ARC[i];
      z = lerp(z, PD[i][0], d); y = lerp(y, PD[i][1], d);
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
let dpr = Math.min(devicePixelRatio || 1, 1.75);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .1, 3000);
const U = { t: { value: 0 }, xc: { value: 0 }, H: { value: 4 }, sun: { value: v3(0, 1, 0) }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, deep: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, land: { value: new THREE.Color() }, px: { value: 1 } };
const NOISE = `
float hs(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.1)*.27+ns(p*4.1+3.7)*.15+ns(p*8.3+1.9)*.08;}
uniform vec3 sun,top,hor;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(d,sun),0.);return c+vec3(1.,.85,.6)*(pow(s,7.)*.22+pow(s,60.)*.35);}
`;
const seaMat = new THREE.ShaderMaterial({
  uniforms: U, side: THREE.DoubleSide,
  vertexShader: `attribute vec2 a;varying vec3 P,N;varying vec2 A;varying float Q;
  void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normal;A=a;Q=position.x;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `precision highp float;varying vec3 P,N;varying vec2 A;varying float Q;uniform float t,H,xc;uniform vec3 deep,mid,glow;${NOISE}
  float hgt(vec2 p){return fb(p*vec2(.9,.42))*.7+fb(p*vec2(2.6,.8)+t*.3)*.3;}
  void main(){
    float v=A.x;vec3 toC=cameraPosition-P;float dist=length(toC);vec3 V=toC/dist,n=normalize(N);if(dot(n,V)<0.)n=-n;
    vec2 u=vec2(P.x,A.y-t*6.);
    float lod=1./(1.+dist*.025),e=.12+dist*.004,h0=hgt(u),gx=(hgt(u+vec2(e,0))-h0)/e,gy=(hgt(u+vec2(0,e))-h0)/e;
    vec3 T=vec3(1,0,0),B=normalize(cross(n,T)+1e-5);
    vec3 m=normalize(n-(T*gx+B*gy)*.34*lod);
    float up=clamp(P.y/H,0.,1.2),nv=max(dot(m,V),0.);
    vec3 col=mix(deep,mid,smoothstep(0.,.8,up)*.75+h0*.25);
    float thin=smoothstep(4.4,8.,v)*(1.-smoothstep(11.8,13.6,v))*smoothstep(70.,8.,Q);
    float wr=fb(u*vec2(.35,.16)+9.);float streak=fb(vec2(u.x*1.5+wr*3.2,u.y*.17+wr))*.6+fb(vec2(u.x*5.+wr*5.,u.y*.4))*.4;float fine=fb(vec2(u.x*9.,u.y*2.2));
    col=mix(col,glow,thin*(.34+.5*streak)*(.75+.25*max(dot(-V,sun),0.)));
    col*=.8+.34*smoothstep(.25,.75,streak)+.14*(fine-.4)*lod*2.;
    vec3 r=reflect(-V,m);r.y=abs(r.y);
    float inside=smoothstep(1.,-6.,Q)*smoothstep(2.6,3.4,v)*(1.-smoothstep(9.8,10.3,v));
    float fr=(.03+.8*pow(1.-nv,4.))*(1.-.75*inside);
    col=mix(col,sky(r),clamp(fr,0.,.8));
    col+=vec3(1.,.9,.7)*pow(max(dot(r,sun),0.),180.)*1.3*(1.-inside);
    float brk=smoothstep(-15.,-22.,Q);
    float f=.17+.12*up;
    f=max(f,smoothstep(8.7,10.,v)*(1.-smoothstep(10.8,12.6,v))*smoothstep(6.,-1.,Q)*.8);
    f=max(f,smoothstep(1.35,2.3,v)*(1.-smoothstep(2.9,3.5,v))*smoothstep(-2.,-8.,Q)*.8);
    f=max(f,smoothstep(1.3,2.4,v)*(1.-smoothstep(13.,15.,v))*brk*.96);
    f=max(f,smoothstep(11.,12.,v)*(1.-smoothstep(13.,15.2,v))*smoothstep(0.,-10.,Q)*.55);
    f=max(f,smoothstep(1.04,1.6,v)*(1.-smoothstep(2.5,3.,v))*smoothstep(-6.,-30.,Q)*.55);
    float fn=fb(u*vec2(.8,.55))*.62+fb(u*vec2(2.7,1.5)+4.)*.38;
    fn=mix(fn,abs(fb(u*vec2(1.5,1.1)+fn*2.)-.5)*-2.4+1.02,.45*(1.-smoothstep(.5,.95,f)));float foam=smoothstep(.98-f,1.2-f,fn+.28*f);
    float fd=fb(u*vec2(3.2,2.6))-fb(u*vec2(3.2,2.6)+vec2(.35,.5));vec3 fc=mix(mix(mid,hor,.6),mix(hor,vec3(1.),.78),smoothstep(-.18,.16,fd+(fn-.5)*.4))*(.72+.28*max(dot(m,normalize(sun+vec3(0,.8,.5))),0.));
    col=mix(col,fc,foam*.95);
    col=mix(col,hor,1.-exp(-pow(dist*.0021,1.5)));
    col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.12);col=col*(1.06-.06*col);gl_FragColor=vec4(col,1.);}`
});
const skyM = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 20), new THREE.ShaderMaterial({
  uniforms: U, side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 D;uniform float t;${NOISE}void main(){vec3 d=normalize(D);vec3 c=sky(d);
  vec2 p=d.xz/(max(d.y,.0)+.16);float k=smoothstep(.48,.78,fb(p*.9+t*.006))*smoothstep(.0,.16,d.y);
  c=mix(c,mix(hor,vec3(1.),.6),k*.7);c+=vec3(1.,.93,.75)*smoothstep(.9988,.9993,dot(d,sun));gl_FragColor=vec4(c,1.);}`
}));
skyM.renderOrder = -2; scene.add(skyM);

// Costa: tres cordilleras en arco que siguen a la cámara
const coast = new THREE.Group(); scene.add(coast);
[[900, 120, 0], [700, 70, .25], [520, 26, .5]].forEach(([r, h, k], j) => {
  const p = [], ix = [], n = 220;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = lerp(-.12, 2.9, s), w = Math.sin(Math.PI * s) ** .5;
    const y = h * w * (.35 + .3 * Math.sin(s * 19 + j * 3) + .2 * Math.sin(s * 47 + j) + .09 * Math.sin(s * 131 + j * 7) + .3);
    p.push(Math.cos(a) * r, -3, Math.sin(a) * r, Math.cos(a) * r, Math.max(1, y), Math.sin(a) * r);
    if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  coast.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({ k: { value: k } }, U), side: THREE.DoubleSide,
    vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;uniform vec3 land,hor;uniform float k;void main(){vec3 c=mix(hor,land,.42+k);c=mix(hor,c,smoothstep(-4.,20.,y)*.7+.3);gl_FragColor=vec4(c,1.);}' })));
});

let sea = null;
function buildSea() {
  if (sea) { scene.remove(sea); sea.geometry.dispose(); }
  const qs = []; for (let q = -112; q < -30; q += 3) qs.push(q); for (let q = -30; q < 34; q += .5) qs.push(q); for (let q = 34; q < 160; q += 3.5) qs.push(q); qs.push(400, 1400); qs.unshift(-900, -300);
  const per = 7, m = 16 * per + 1, pos = [], at = [], ix = [];
  qs.forEach((q, i) => {
    const c = ctrl(q); let s = 0, pr = null; const row = [];
    for (let j = 0; j < m; j++) { const v = Math.min(15.999, j / per), p = evalP(c, v, L.H); if (pr) s += Math.hypot(p.z - pr.z, p.y - pr.y); pr = p; row.push([p, v, s]); }
    const s0 = row[4 * per][2];
    row.forEach(([p, v, s], j) => { pos.push(q, p.y, p.z); at.push(v, s - s0); if (i && j) { const a = i * m + j; ix.push(a, a - 1, a - m, a - 1, a - m - 1, a - m); } });
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(at, 2)); g.setIndex(ix); g.computeVertexNormals();
  sea = new THREE.Mesh(g, seaMat); sea.frustumCulled = false; scene.add(sea);
}

/* ---------- Espuma en partículas y estela ---------- */
const NP = 5200, pp = new Float32Array(NP * 3), pa = new Float32Array(NP * 2), pd = Array.from({ length: NP }, () => ({ l: 0, m: 1, x: 0, y: 0, z: 0, s: 1, g: 9 })); let pi = 0;
const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('a', new THREE.BufferAttribute(pa, 2));
const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec2 a;varying float o;varying vec2 sd;uniform float px;void main(){o=a.y;sd=vec2(mod(float(gl_VertexID),61.),mod(float(gl_VertexID),37.));vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(a.x*px/max(.4,-m.z),160.*px/600.);o*=smoothstep(.3,2.5,-m.z);gl_Position=projectionMatrix*m;}',
  fragmentShader: `varying float o;varying vec2 sd;${NOISE}void main(){vec2 p=gl_PointCoord-.5;float d=length(p),n=fb(gl_PointCoord*5.+sd*3.);float k=smoothstep(.5,.12,d)*smoothstep(.34,.72,n+o*.22-d*.35)*o;if(k<.015)discard;gl_FragColor=vec4(mix(hor,vec3(1.),.68+.3*(.5-p.y))*(.9+.1*n),k);}` }));
pts.frustumCulled = false; scene.add(pts);
function emit(x, y, z, vx, vy, vz, size, life, g = 9) { const i = pi = (pi + 1) % NP, d = pd[i]; pp[i * 3] = x; pp[i * 3 + 1] = y; pp[i * 3 + 2] = z; d.x = vx; d.y = vy; d.z = vz; d.s = size; d.l = d.m = life; d.g = g; }
function burst(n, p, sp, size = .5) { for (let i = 0; i < n * 2; i++) emit(p.x + rnd(-.5, .5), p.y + rnd(0, .3), p.z + rnd(-.5, .5), S.sp * .6 + rnd(-sp, sp), rnd(.2, 1.2) * sp, rnd(-sp, sp), (Math.random() < .5 ? rnd(.08, .2) : rnd(.4, 1) * size), rnd(.5, 1.3)); }
function stepParts(dt) {
  for (let i = 0; i < NP; i++) { const d = pd[i]; if (d.l <= 0) { pa[i * 2 + 1] = 0; continue; } d.l -= dt; d.y -= d.g * dt; pp[i * 3] += d.x * dt; pp[i * 3 + 1] += d.y * dt; pp[i * 3 + 2] += d.z * dt; const k = clamp(d.l / d.m, 0, 1); pa[i * 2] = d.s * (2 - k); pa[i * 2 + 1] = k * .75; }
}
const NT = 70, tg = new THREE.BufferGeometry(), tp = new Float32Array(NT * 6), ta = new Float32Array(NT * 2); let trail = [];
{ const ix = []; for (let i = 0; i < NT - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('o', new THREE.BufferAttribute(ta, 1)); tg.setIndex(ix); }
const wake = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  vertexShader: 'attribute float o;varying float k;varying float e;varying vec3 P;void main(){k=o;e=mod(float(gl_VertexID),2.)*2.-1.;P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying float k;varying float e;varying vec3 P;${NOISE}void main(){float f=(1.-smoothstep(.35,1.,abs(e)+.35*fb(P.xy*2.)))*smoothstep(.25,.7,fb(P.xy*vec2(3.,4.))+k*.35);gl_FragColor=vec4(mix(hor,vec3(1.),.75),f*k);}` }));
wake.frustumCulled = false; scene.add(wake);

/* ---------- Surfista ---------- */
const hemi = new THREE.HemisphereLight(0xffffff, 0x9fb8b4, .8), dl = new THREE.DirectionalLight(0xfff0d8, .75); scene.add(hemi, dl, dl.target);
const man = new THREE.Group(); scene.add(man);
const rim = m => { m.onBeforeCompile = s => { s.uniforms.hor = U.hor; s.fragmentShader = 'uniform vec3 hor;\n' + s.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb+=hor*.55*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6);'); }; return m; };
const mat = (c, s = 26) => rim(new THREE.MeshPhongMaterial({ color: c, shininess: s, specular: 0x555555 }));
const skin = mat('#cf8a5c'), suit = mat('#ff5a36'), short = mat('#12303d'), hair = mat('#2b1a12');
{ // tabla
  const g = new THREE.SphereGeometry(1, 40, 16), p = g.attributes.position, col = [], w = new THREE.Color('#fffaf0'), a = new THREE.Color('#ff5a36'), b = new THREE.Color('#0c7f8c');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), wd = .27 * (x > 0 ? 1 - .22 * x * x : 1);
    const cc = Math.abs(z) < .09 ? a : (x < -.45 && x > -.62) || (x > .5 && x < .58) ? b : w; col.push(cc.r, cc.g, cc.b);
    p.setXYZ(i, x * .98, y * .04 + .15 * Math.max(0, x) ** 3 + .04 * x * x, z * wd);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  man.add(new THREE.Mesh(g, new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90 })));
  for (const z of [-.13, 0, .13]) { const f = new THREE.Mesh(new THREE.ConeGeometry(.045, .11, 4), short); f.scale.z = .2; f.rotation.x = Math.PI; f.position.set(z ? -.68 : -.82, -.06, z); man.add(f); }
}
const bone = (r1, r2, m) => { const g = new THREE.CylinderGeometry(r2, r1, 1, 12); const o = new THREE.Mesh(g, m), a = new THREE.Mesh(new THREE.SphereGeometry(r1, 12, 8), m), b = new THREE.Mesh(new THREE.SphereGeometry(r2, 12, 8), m); man.add(o, a, b); return { o, a, b }; };
const Y = v3(0, 1, 0), tv = v3(0, 0, 0);
const setB = (b, p, q, sz = 1) => { tv.subVectors(q, p); const l = tv.length() || .001; b.o.position.addVectors(p, q).multiplyScalar(.5); b.o.scale.set(1, l, sz); b.o.quaternion.setFromUnitVectors(Y, tv.divideScalar(l)); b.a.position.copy(p); b.b.position.copy(q); };
const J = { t1: bone(.085, .1, short), t2: bone(.085, .1, short), s1: bone(.045, .07, skin), s2: bone(.045, .07, skin), f1: bone(.045, .04, skin), f2: bone(.045, .04, skin), to: bone(.125, .175, suit), u1: bone(.06, .05, suit), u2: bone(.06, .05, suit), l1: bone(.047, .038, skin), l2: bone(.047, .038, skin), nk: bone(.05, .05, skin) };
const head = new THREE.Group(); { const a = new THREE.Mesh(new THREE.SphereGeometry(.12, 18, 14), skin); a.scale.set(1, 1.15, .92); const h = new THREE.Mesh(new THREE.SphereGeometry(.132, 18, 12, 0, 7, 0, 1.75), hair); h.position.set(-.018, .022, 0); h.rotation.z = .42; const n = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), skin); n.position.set(.122, -.01, 0); head.add(a, h, n); man.add(head); }
function ik(a, b, l1, l2, pole) { const d = v3(0, 0, 0).subVectors(b, a), D = clamp(d.length(), .05, (l1 + l2) * .999); d.normalize(); const x = (D * D + l1 * l1 - l2 * l2) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return a.clone().addScaledVector(d, x).addScaledVector(p, h); }
const pose = { c: .3, g: 0, a: 0, l: 0, tu: 0 };
function setPose(dt) {
  const k = 1 - Math.exp(-dt * 11), air = S.st === 'air', gr = air && S.grab > 0;
  const tgt = { c: S.st === 'wipe' ? .2 : air ? (gr ? .95 : .55) : S.tube ? .85 : clamp(.32 + S.charge * .6 + (I.up ? .22 : 0) + Math.abs(S.turn) * .25, 0, 1), g: gr ? 1 : 0, a: air ? 1 : 0, l: S.turn, tu: S.tube ? 1 : 0 };
  for (const n in tgt) pose[n] += (tgt[n] - pose[n]) * k;
  const { c, g, a, l, tu } = pose, up = Y.clone().applyQuaternion(man.quaternion.clone().invert());
  const u = v3(0, 1, 0).addScaledVector(up, (1 - a) * .75).normalize(); if (u.y < .45) { u.y = .45; u.normalize(); }
  const hip = u.clone().multiplyScalar(lerp(.86, .4, c)).add(v3(-.03, .05, .17 * c + l * .1));
  const ch = hip.clone().addScaledVector(u, .44 - .07 * c).add(v3(.1 * c + .03, 0, -.24 * c + l * .16));
  const hd = ch.clone().addScaledVector(u, .27).add(v3(.07, 0, -.04));
  const wob = Math.sin(U.t.value * 5) * .03;
  let h1 = ch.clone().add(v3(.46, -.02 + .16 * a + wob - l * .1, -.2 + l * .25)), h2 = ch.clone().add(v3(-.44, .02 + .2 * a - wob + l * .1, -.12 + l * .35));
  h1.lerp(v3(.55, .5, -.35), tu * .6); h2.lerp(ch.clone().add(v3(-.35, .05, -.5)), tu * .8);
  const G = S.gt; if (G === 1) h1.lerp(v3(.4, .08, -.24), g); else if (G === 2) h2.lerp(v3(-.55, .08, .2), g); else h2.lerp(v3(-.05, .08, -.26), g);
  if (g > .1) (G === 1 ? h2 : h1).add(v3(0, .35 * g, 0));
  const a1 = v3(.4, .13, .02), a2 = v3(-.42, .13, .02), p1 = v3(.35, .3, -1), p2 = v3(-.05, .3, -1);
  const j1 = hip.clone().add(v3(.09, 0, 0)), j2 = hip.clone().add(v3(-.09, 0, 0)), k1 = ik(j1, a1, .45, .45, p1), k2 = ik(j2, a2, .45, .45, p2);
  setB(J.t1, k1, j1); setB(J.t2, k2, j2); setB(J.s1, a1, k1); setB(J.s2, a2, k2);
  setB(J.f1, v3(.38, .085, .07), v3(.43, .08, -.13)); setB(J.f2, v3(-.42, .085, .07), v3(-.4, .08, -.13));
  setB(J.to, hip, ch); setB(J.nk, ch, hd);
  const w1 = ch.clone().add(v3(.17, .04, 0)), w2 = ch.clone().add(v3(-.17, .04, 0)), pl = v3(0, -1, .5), e1 = ik(w1, h1, .28, .27, pl), e2 = ik(w2, h2, .28, .27, pl);
  setB(J.u1, w1, e1); setB(J.u2, w2, e2); setB(J.l1, h1, e1); setB(J.l2, h2, e2);
  head.position.copy(hd); head.rotation.set(0, S.sw ? Math.PI : 0, 0);
}
const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x01222a, transparent: true, opacity: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); scene.add(blob);

/* ---------- Estado y física ---------- */
const I = { x: 0, up: 0, down: 0, act: 0, sp: 0 };
let L = LV[1], lvl = 1, mode = 'menu', S = {}, xc = 0, T = 0, tl = HEAT, score = 0, spec = 0, combo = [], comboT = 0, comboLost = 0, stats = {}, shake = 0, banked = 0;
const flags = () => ({ tube: 0, air: 0, spin: 0, combo: 0, wipes: 0 });
function spawn() { S = { st: 'face', x: xc + 11, v: 5, th: 0, sp: L.c * 1.15, turn: 0, charge: 0, tube: 0, tubeT: 0, sw: 0, rot: 0, rv: 0, grab: 0, gT: 0, gt: 0, fl: 0, flip: 0, hi: 0, topT: 9, cut: 0, safe: 1.2, vz: 0, vy: 0, y: 0, z: 0, t: 0 }; trail = []; Object.assign(S, pick()); man.visible = true; }
const pick = () => { const s = surf(S.x - xc, S.v); return { y: s.y, z: s.z }; };
function start(i, m) { lvl = i; L = LV[i]; mode = m; xc = 0; T = 0; tl = HEAT; score = 0; spec = 0; combo = []; comboT = 0; stats = flags(); banked = 0;
  for (const k of ['top', 'hor', 'deep', 'mid', 'glow', 'land']) U[k].value.set(L[k]); U.sun.value.set(...L.sun).normalize(); U.H.value = L.H; dl.color.set(L.hor).lerp(new THREE.Color('#fff'), .5);
  buildSea(); spawn(); basis.set(0, 0, 0, 1); camP.set(-1e4, 0, 0); }
function trick(n, p) {
  const rep = combo.filter(c => c.n === n || n.startsWith('Tubo') && c.n.startsWith('Tubo')).length; p = Math.round(p / (1 + rep) / 10) * 10;
  combo.push({ n, p }); comboT = 2.4; comboLost = 0; spec = Math.min(1, spec + p / 2600); if (mode === 'play') sfx('trick');
}
const comboSum = () => combo.reduce((a, c) => a + c.p, 0), comboMul = () => Math.min(5, 1 + (combo.length - 1) * .5);
function bank() { if (!combo.length) return; const t = Math.round(comboSum() * comboMul()); score += t; stats.combo = Math.max(stats.combo, t); combo = []; if (mode === 'play') { say('+' + fmt(t)); sfx('bank'); } }
function wipe(why) {
  if (S.st === 'wipe') return; S.st = 'wipe'; S.t = 0; S.tube = 0; stats.wipes++; comboLost = combo.length ? 1.6 : 0; comboT = 0; spec *= .5; shake = calm ? 0 : 1;
  burst(120, { x: S.x, y: S.y, z: S.z }, 5, .8); if (mode === 'play') { say(why); sfx('wipe'); }
}
const GN = ['Agarre al canto', 'Agarre de punta', 'Agarre de cola'];
function step(dt) {
  T += dt; xc += (L.c + Math.sin(T * .37) * L.c * .07 + Math.sin(T * .9) * L.c * .04 + (S.tube ? clamp(S.tubeT - 4, 0, 4) * 1.2 : 0)) * dt; const q = S.x - xc; S.safe -= dt;
  if (S.st === 'face') {
    const s = surf(q, S.v), tube = q < -1 && S.v < 7.2;
    // dirección: con mando libre la tabla busca sola la media pared
    const rate = 3 * (1 - .25 * S.charge); S.turn += (I.x - S.turn) * Math.min(1, dt * 9);
    if (Math.abs(I.x) > .15) S.th += S.turn * rate * dt; else S.th += (clamp((5 - S.v) * .3, -.5, .5) - S.th) * Math.min(1, dt * 2.6);
    // mantener ← lleva al ángulo de despegue; ↓ + ← permite el corte de regreso
    if (S.th > 1.1 && !I.down) S.th += (1.1 - S.th) * Math.min(1, dt * 14);
    S.th = clamp(S.th, -1.5, 2.6);
    const sl = Math.max(0, s.ty), eq = L.c * 1.2, k = 6.4 / (eq * eq);
    let ac = 7.6 * sl * (Math.cos(S.th) > -.2 ? 1 : .3) - 9.8 * s.ty * Math.sin(S.th) * (S.th > 0 ? .62 : 1) - k * S.sp * S.sp - Math.abs(S.turn) * .8;
    if (I.up) ac += 3.2; if (I.down) ac -= 11; if (q > 30) ac -= (q - 30) * .4;
    S.sp = clamp(S.sp + ac * dt, 4, L.c * 1.9);
    S.x += S.sp * Math.cos(S.th) * dt; let vs = S.sp * Math.sin(S.th);
    S.v += vs / s.len * dt;
    if (S.v < 2.35) { S.v = 2.35; S.th = Math.max(S.th, 0); S.sp -= 5 * dt; }
    S.charge = clamp(S.charge + (I.act ? dt * 1.6 : -dt * 4), 0, 1);
    // tubo
    if (tube) {
      if (!S.tube) { S.tube = 1; S.tubeT = 0; if (mode === 'play') sfx('tube'); } S.tubeT += dt; stats.tube += dt; comboT = Math.max(comboT, 1.2);
      S.v = clamp(S.v, 3.3, 6.7); S.th += Math.sin(T * 3.1) * .35 * dt; if (S.v >= 6.7) S.th = Math.min(S.th, .1);
      if (q < -14 && S.safe < 0) return wipe('Te alcanzó la espuma');
    } else if (S.tube) { S.tube = 0; if (S.tubeT > .45) { trick('Tubo ' + S.tubeT.toFixed(1) + ' s', 250 + S.tubeT * 420); burst(40, S, 4); } }
    // maniobras de labio y corte de regreso
    if (S.v > 6 && S.th > .5) { S.hi = 1; S.topT = 0; } S.topT += dt;
    if (S.hi && S.th < -.12 && !tube) { S.hi = 0; if (S.topT < .9) { trick('Golpe al labio', 160 + S.sp * 14); burst(60, S, 6, .55); shake = calm ? 0 : .25; } }
    if (S.topT > 1.2) S.hi = 0;
    if (S.th > 1.9) S.cut = 1; if (S.cut && S.th < .7) { S.cut = 0; trick('Corte de regreso', 420); burst(50, S, 5); }
    // despegue
    if (S.v > 7 && !tube) {
      vs = S.sp * Math.sin(S.th);
      if (vs > 4.2) { S.st = 'air'; S.t = 0; S.vy = Math.min(12.5, 1.6 + vs * .74 + S.charge * 2.8); S.vx = Math.max(S.sp * Math.cos(S.th), L.c * .97); S.rot = 0; S.rv = 0; S.gT = 0; S.gs = {}; S.fl = 0; S.flip = 0; S.y0 = S.y; S.top = 0; S.charge = 0; S.hi = 0; S.cut = 0; burst(50, S, 5); if (mode === 'play') sfx('air'); }
      else { S.v = 7; S.th -= dt * 6; }
    }
    if (S.st === 'face') Object.assign(S, pick());
    if (Math.random() < dt * (20 + 90 * Math.abs(S.turn)) && S.sp > 7) for (let i = 0; i < 6; i++) emit(S.x - Math.cos(S.th) * .8, S.y + .1, S.z, S.sp * .45 + rnd(-1, 1), rnd(1, 3) + Math.abs(S.turn) * 3, rnd(0, 2) + S.turn * 3, i % 3 ? rnd(.06, .16) : rnd(.25, .6), rnd(.3, .8));
  } else if (S.st === 'air') {
    S.t += dt; S.vy -= 13 * dt; S.y += S.vy * dt; S.x += S.vx * dt; const s = surf(q, 5.2); S.z += (s.z + .3 - S.z) * Math.min(1, dt * 1.8); S.top = Math.max(S.top, S.y - S.y0);
    S.rv += (I.x * 6.6 - S.rv) * Math.min(1, dt * 7); S.rot += S.rv * dt;
    if (Math.abs(I.x) < .15) { const e = Math.round(S.rot / Math.PI) * Math.PI - S.rot; S.rot += e * Math.min(1, dt * 3.5); }
    if (I.act && S.t > .12) { if (!S.grab) S.gt = I.up ? 1 : I.down ? 2 : 0; S.grab = 1; S.gT += dt; S.gs[S.gt] = (S.gs[S.gt] || 0) + dt; } else S.grab = 0;
    if (I.sp && spec >= 1 && !S.fl) { S.fl = 1; spec = 0; if (mode === 'play') { say('¡Mortal!'); sfx('tube'); } }
    if (S.fl && S.flip < 1) S.flip = Math.min(1, S.flip + dt / .85);
    if (S.vy < 0 && S.y <= s.y + .05) land(q);
  } else {
    S.t += dt; S.x += L.c * .5 * dt * Math.max(0, 1 - S.t); if (S.t > .25) S.y = Math.max(.1, S.y - dt * 3); if (S.t > 1.9) { combo = []; spawn(); }
  }
  if (combo.length && S.st === 'face' && !S.tube) { comboT -= dt; if (comboT <= 0) bank(); }
  if (comboLost > 0) comboLost -= dt;
  // espuma de la ola
  for (let k = 0; k < 3; k++) if (Math.random() < dt * 60) { const a = rnd(-15, -2), e = surf(a, 10); emit(xc + a, Math.max(.2, e.y), e.z + .4, rnd(2, 6), rnd(2, 7), rnd(1, 5), rnd(.8, 2), rnd(.6, 1.2)); }
  for (let k = 0; k < 3; k++) if (Math.random() < dt * 45) { const a = rnd(-1, 6), e = surf(a, 11); emit(xc + a, e.y + .1, e.z, rnd(2, 5), rnd(1, 3.5), rnd(-6, -2), rnd(.4, 1.1), rnd(.6, 1.3), 4); }
  for (let k = 0; k < 3; k++) if (Math.random() < dt * 60) { const a = rnd(-38, -17), e = surf(a, rnd(4, 8)); emit(xc + a, e.y, e.z, rnd(3, 8), rnd(2, 6), rnd(0, 4), rnd(1, 2.6), rnd(.5, 1.1)); }
}
function land(q) {
  const n = Math.round(S.rot / Math.PI), err = Math.abs(S.rot - n * Math.PI) * 57.2958;
  S.grab && (S.late = 1); const late = I.act && S.gT > .15 && S.grab;
  if (q < -2.5) return wipe('Caíste detrás del labio');
  if (S.fl && S.flip < .9) return wipe('Mortal incompleto');
  if (err > 62) return wipe('Tabla cruzada');
  if (late && err > 30) return wipe('Soltaste tarde');
  const deg = Math.abs(n) * 180, clean = err < 32 && !late; stats.air = Math.max(stats.air, S.top); stats.spin = Math.max(stats.spin, deg);
  if (S.fl) trick('Mortal', 2600);
  for (const g in S.gs) if (S.gs[g] > .15) trick(GN[g], 150 + S.gs[g] * 420);
  if (deg) trick('Giro ' + deg, [0, 220, 560, 1000, 1700, 2600, 3600][Math.min(6, Math.abs(n))]); else if (!S.gT && !S.fl) trick('Aéreo', 90 + S.top * 40);
  if (clean && (deg || S.fl)) trick('Caída limpia', 200);
  if (n % 2) S.sw = S.sw ? 0 : 1; S.rot = 0; S.st = 'face'; S.tube = 0; S.v = 5.2; S.th = -.45; S.turn = 0; S.grab = 0; S.flip = 0; S.fl = 0; S.safe = .8;
  S.sp = Math.max(L.c * (clean ? 1.3 : .95), S.vx); burst(70, S, 5, .6); shake = calm ? 0 : .35; if (mode === 'play') { sfx('land'); if (!clean) say('Caída justa'); }
}

/* ---------- Piloto automático del menú ---------- */
const bot = { plan: 'pump', t: 0, n: 0 };
function drive(o, dt) {
  const q = S.x - xc; o.x = o.up = o.down = o.act = o.sp = 0; bot.t += dt;
  if (S.st === 'air') { const goal = bot.n % 3 === 1 ? Math.PI : 2 * Math.PI, rem = S.vy / 13 + Math.sqrt(Math.max(0, S.vy * S.vy + 26 * (S.y - surf(q, 5.2).y))) / 13; if (S.rot < goal - .55 && rem > .3) o.x = 1; else if (rem > .5 && bot.n % 2) o.act = 1; if (spec >= 1 && rem > 1) o.sp = 1; bot.plan = 'pump'; bot.t = 0; return; }
  if (S.st === 'wipe') { bot.plan = 'pump'; bot.t = 0; return; }
  if (bot.plan === 'pump') { o.up = 1; if (bot.t > 1.3 && q > 4) { bot.n++; bot.plan = bot.n % 3 === 0 ? 'tube' : 'down'; bot.t = 0; } }
  else if (bot.plan === 'tube') { if (q > -5 && bot.t < 6) o.down = q > -3 ? 1 : 0; else { o.up = 1; if (q > 5) { bot.plan = 'down'; bot.t = 0; } } if (bot.t > 7) o.up = 1; }
  else if (bot.plan === 'down') { o.up = 1; o.act = 1; if (S.v > 3.5) o.x = S.th > -.8 ? -1 : 0; else { bot.plan = 'up'; bot.t = 0; } if (bot.t > 2) bot.plan = 'up'; }
  else { o.up = 1; o.act = 1; o.x = S.th < 1 ? 1 : 0; if (o.x === 0) o.x = .16; if (bot.t > 2.5) { bot.plan = 'pump'; bot.t = 0; } }
}

/* ---------- Dibujo por cuadro ---------- */
const basis = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), M = new THREE.Matrix4(), camP = v3(-1e4, 0, 0), camL = v3(0, 0, 0); let tc = 0;
function draw(dt) {
  U.t.value += dt; U.xc.value = xc; sea.position.x = xc;
  const q = S.x - xc, s = surf(q, S.st === 'air' ? 5.2 : S.v), n = v3(0, -s.tz, s.ty), up = v3(0, s.ty, s.tz);
  if (n.y < 0 && n.z < 0) n.negate();
  let F, N;
  if (S.st === 'air') { F = v3(1, clamp(S.vy * .035, -.4, .5), -.05).normalize(); N = v3(0, 1, .18); }
  else { F = v3(Math.cos(S.th), 0, 0).addScaledVector(up, Math.sin(S.th)); N = n.clone(); const rt = v3(0, 0, 0).crossVectors(F, N); N.addScaledVector(rt, -S.turn * .42).normalize(); }
  const Z = v3(0, 0, 0).crossVectors(F, N).normalize(); N.crossVectors(Z, F).normalize(); M.makeBasis(F, N, Z); qa.setFromRotationMatrix(M);
  basis.slerp(qa, 1 - Math.exp(-dt * (S.st === 'air' ? 5 : 14))); man.quaternion.copy(basis);
  man.quaternion.multiply(qb.setFromAxisAngle(Y, S.rot + (S.sw ? Math.PI : 0)));
  if (S.flip) man.quaternion.multiply(qb.setFromAxisAngle(v3(0, 0, 1), S.flip * Math.PI * 2 * (S.sw ? -1 : 1)));
  if (S.st === 'wipe') { man.quaternion.multiply(qb.setFromEuler(new THREE.Euler(S.t * 7, S.t * 4, S.t * 9))); if (S.t > .7) man.visible = false; }
  man.position.set(S.x, S.y, S.z).addScaledVector(n, S.st === 'face' ? .06 : 0); man.scale.setScalar(1.12); setPose(dt);
  blob.visible = S.st !== 'wipe'; blob.position.set(S.x, s.y, s.z).addScaledVector(n, .05); blob.quaternion.setFromUnitVectors(v3(0, 0, 1), n); const bs = S.st === 'air' ? clamp(1.2 - (S.y - s.y) * .08, .5, 1) : .8; blob.scale.set(bs, bs * .6, 1);
  // estela
  if (S.st === 'face') { trail.unshift({ x: S.x - Math.cos(S.th) * .7, v: S.v, w: .16 + Math.abs(S.turn) * .3 }); } else trail.unshift({ x: S.x, v: S.v, w: 0 });
  if (trail.length > NT) trail.length = NT;
  for (let i = 0; i < NT; i++) {
    const p = trail[Math.min(i, trail.length - 1)]; if (i < trail.length) { p.v = Math.min(9.4, p.v + dt * .55); p.w += p.w ? dt * .45 : 0; }
    const e = surf(p.x - xc, p.v), ny = -e.tz, nz = e.ty, k = p.w ? (1 - i / NT) : 0, w = p.w;
    tp.set([p.x, e.y - e.ty * w + ny * .05, e.z - e.tz * w + nz * .05, p.x, e.y + e.ty * w + ny * .05, e.z + e.tz * w + nz * .05], i * 6); ta[i * 2] = ta[i * 2 + 1] = k * .85 * (i ? 1 : .3);
  }
  tg.attributes.position.needsUpdate = tg.attributes.o.needsUpdate = true;
  stepParts(dt); pg.attributes.position.needsUpdate = pg.attributes.a.needsUpdate = true;
  // cámara
  tc += ((S.tube ? 1 : 0) - tc) * (1 - Math.exp(-dt * 4)); const h = L.H, por = innerWidth < innerHeight ? 1.25 : 1;
  const ax = S.st === 'air' ? 1 : 0, out = v3(S.x - 6.6 * por, Math.max(1.5, S.y * .55 + h * .36 + .7 + ax * .5), Math.max(S.z, 0) * .45 + h * 1.12 + 2.2 * por);
  out.z = Math.max(out.z, lerp(0, h * 2.05 + 1.2, ss(5, -1, out.x - xc))); // fuera de la cortina del labio
  if (mode === 'menu') out.set(S.x + 5.5, h * .42, h * 2.5 + 2);
  const cq = Math.max(q - 4.3, -14.6), ins = v3(xc + cq, h * .4, h * .74), want = out.lerp(ins, mode === 'menu' ? 0 : tc), look = v3(S.x + lerp(3.2, 5, tc), lerp(S.y + .5, h * .36, tc), lerp(S.z - .4, h * .62, tc));
  if (mode === 'menu') look.set(S.x - (innerWidth > 800 ? 4.6 : 0), h * (innerWidth > 800 ? .52 : .1), 0);
  if (camP.x < -9e3) { camP.copy(want); camL.copy(look); }
  camP.x += S.lx === undefined ? 0 : clamp(S.x - S.lx, -1, 60); camL.x += S.lx === undefined ? 0 : clamp(S.x - S.lx, -1, 60); S.lx = S.x;
  camP.lerp(want, 1 - Math.exp(-dt * 6)); camL.lerp(look, 1 - Math.exp(-dt * 8)); cam.position.copy(camP);
  shake = Math.max(0, shake - dt * 2); if (shake) cam.position.add(v3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(shake * .14));
  cam.fov = lerp(por > 1 ? 72 : 60, 84, tc) + clamp((S.sp - L.c) * .8, 0, 8) * (1 - tc); cam.updateProjectionMatrix(); cam.lookAt(camL);
  skyM.position.copy(cam.position); coast.position.set(cam.position.x, 0, cam.position.z);
  dl.position.copy(U.sun.value).multiplyScalar(30).add(man.position); dl.position.z += 26; dl.target.position.copy(man.position);
  R.render(scene, cam);
}

/* ---------- Sonido ---------- */
let AC = null, master, seaG, seaF, mute = false, nextN = 0, beat = 0;
function audio() {
  if (AC) { AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = mute ? 0 : .8; master.connect(AC.destination);
    const b = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; audio.nb = b;
    const s = AC.createBufferSource(); s.buffer = b; s.loop = true; seaF = AC.createBiquadFilter(); seaF.type = 'lowpass'; seaF.frequency.value = 900; seaG = AC.createGain(); seaG.gain.value = .12; s.connect(seaF).connect(seaG).connect(master); s.start(); nextN = AC.currentTime + .1;
  } catch (e) { AC = null; }
}
function tone(f, t, d, g, type = 'triangle', f2) { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(master); o.start(t); o.stop(t + d); }
function hiss(t, d, g, f, type = 'bandpass') { const s = AC.createBufferSource(), k = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = audio.nb; k.type = type; k.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(k).connect(a).connect(master); s.start(t, Math.random()); s.stop(t + d); }
function sfx(k) { if (!AC) return; const t = AC.currentTime;
  if (k === 'trick') { tone(660, t, .12, .08); tone(990, t + .06, .16, .07); } if (k === 'bank') [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .06, .25, .08));
  if (k === 'wipe') { hiss(t, 1.4, .7, 500, 'lowpass'); tone(170, t, .5, .2, 'sine', 45); } if (k === 'land') hiss(t, .5, .45, 1100); if (k === 'air') hiss(t, .6, .25, 2400); if (k === 'tube') tone(220, t, .7, .08, 'sine', 640); }
const BASS = [40, 40, 43, 45, 40, 40, 47, 45], RIFF = [64, 0, 67, 64, 71, 0, 69, 67, 64, 0, 62, 64, 67, 69, 67, 0, 64, 0, 67, 71, 74, 0, 71, 69, 67, 69, 67, 64, 62, 0, 64, 0], mf = m => 440 * 2 ** ((m - 69) / 12);
function music() {
  if (!AC || AC.state !== 'running') return; if (nextN < AC.currentTime - .3) nextN = AC.currentTime;
  while (nextN < AC.currentTime + .15) {
    const t = nextN, i = beat % 32, st = 60 / 158 / 2; if (i % 4 === 0) tone(130, t, .13, .3, 'sine', 42); if (i % 8 === 4 || i % 8 === 7) hiss(t, .12, .16, 1900); hiss(t, .035, .05, 8000, 'highpass');
    tone(mf(BASS[Math.floor(beat / 8) % 8] + (i % 4 === 2 ? 12 : 0)), t, .16, .13, 'triangle');
    const n = RIFF[i]; if (n && Math.floor(beat / 64) % 3 !== 2) { tone(mf(n), t, .3, .035, 'sawtooth'); tone(mf(n) * 1.004, t + .02, .3, .025, 'square'); tone(mf(n), t + st * 1.5, .22, .012, 'sawtooth'); }
    beat++; nextN += st;
  }
}

/* ---------- Pantallas ---------- */
const fmt = n => Math.round(n).toLocaleString('es-PE'); let msgT = 0;
const say = t => { $('msg').textContent = t; $('msg').style.opacity = 1; msgT = 1.3; };
const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const cb = $('combo').children;
function hud(dt) {
  msgT -= dt; if (msgT < 0) $('msg').style.opacity = 0;
  put($('score'), fmt(score)); put($('goal'), score >= L.goal ? 'Meta cumplida' : 'Meta: ' + fmt(L.goal)); const s = Math.max(0, Math.ceil(tl)); put($('time'), Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); $('time').className = s <= 10 ? 'low' : '';
  put($('spd'), Math.round(S.sp * 3.6) + ' km/h'); $('meter').firstElementChild.style.width = spec * 100 + '%'; $('meter').className = spec >= 1 ? 'full' : ''; put($('mlab'), spec >= 1 ? 'Especial listo: E en el aire' : 'Especial');
  const lost = comboLost > 0; $('combo').className = lost ? 'lost' : '';
  let a = '', b = '';
  if (S.tube && S.tubeT > .3) { a = 'Tubo ' + S.tubeT.toFixed(1) + ' s'; }
  else if (S.st === 'air') { const d = Math.floor((Math.abs(S.rot) * 57.3 + 20) / 180) * 180; a = [S.fl ? 'Mortal' : '', d ? 'Giro ' + d : '', S.grab ? GN[S.gt] : ''].filter(Boolean).join(' + '); }
  if (combo.length) { b = combo.slice(-4).map(c => c.n).join(' + '); if (!a) a = fmt(comboSum()) + ' × ' + String(comboMul()); }
  else if (!a && S.st === 'face' && S.x - xc > 30) b = 'Te alejaste del pico: frena';
  put(cb[0], a); put(cb[1], b);
}
function menu() {
  start(Math.min(save.un - 1, 3) === 0 ? 1 : save.un - 1, 'menu'); $('menu').hidden = false; $('over').hidden = $('hud').hidden = $('mini').hidden = true; $('mini').hidden = true; $('pad').className = '';
  $('lv').innerHTML = LV.map((l, i) => `<button data-i="${i}" class="${i === save.un - 1 ? 'next' : ''}" ${i >= save.un ? 'disabled' : ''}>${l.n}<small>${i >= save.un ? 'Se abre al cumplir la meta anterior' : l.d + ', ' + String(l.H) + ' m. Meta ' + fmt(l.goal) + (save.best[i] ? '. Récord ' + fmt(save.best[i]) : '')}</small></button>`).join('');
}
function play(i) { audio(); start(i, 'play'); for (const k in I) I[k] = 0; $('menu').hidden = $('over').hidden = true; $('hud').hidden = $('mini').hidden = false; $('pad').className = 'play'; document.activeElement && document.activeElement.blur(); say(LV[i].n); }
function over(p) {
  $('over').hidden = false; $('mini').hidden = true; $('pad').className = '';
  if (p) { mode = 'pause'; $('ot').textContent = 'Pausa'; $('res').textContent = LV[lvl].n + ': ' + fmt(score) + ' puntos'; $('b1').textContent = 'Seguir'; $('b2').textContent = 'Reiniciar'; }
  else {
    bank(); mode = 'end'; const ok = score >= L.goal, rec = score > save.best[lvl]; if (rec) save.best[lvl] = score; if (ok) save.un = Math.max(save.un, Math.min(4, lvl + 2)); store();
    $('ot').textContent = ok ? (lvl === 3 ? 'Campeonato completo' : 'Meta cumplida') : 'Faltaron ' + fmt(L.goal - score) + ' puntos';
    $('res').innerHTML = [`<b style="font-size:34px">${fmt(score)} puntos${rec ? ', récord' : ''}</b>`, `Mejor combo: ${fmt(stats.combo)}`, `Tiempo en tubo: ${stats.tube.toFixed(1)} s`, `Aéreo más alto: ${stats.air.toFixed(1)} m`, `Mayor giro: ${stats.spin}°`, `Caídas: ${stats.wipes}`].map(x => `<span>${x}</span>`).join('');
    const nx = ok && lvl < 3; $('b1').textContent = nx ? 'Siguiente: ' + LV[lvl + 1].n : 'Repetir'; $('b2').textContent = 'Repetir'; $('b2').hidden = !nx;
  }
  if (p) $('b2').hidden = false; $('b1').focus();
}
const resume = () => { mode = 'play'; $('over').hidden = true; $('mini').hidden = false; $('pad').className = 'play'; $('b1').blur(); audio(); };
$('lv').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) play(+b.dataset.i); });
$('b1').onclick = () => mode === 'pause' ? resume() : play(score >= L.goal && lvl < 3 ? lvl + 1 : lvl);
$('b2').onclick = () => play(lvl); $('b3').onclick = menu; $('bp').onclick = () => mode === 'play' && over(true);
const setMute = () => { mute = !mute; if (AC) master.gain.value = mute ? 0 : .8; $('bm').textContent = 'Sonido: ' + (mute ? 'no' : 'sí'); }; $('bm').onclick = e => { setMute(); e.currentTarget.blur(); };

/* ---------- Controles ---------- */
const KM = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'act', KeyE: 'sp', ShiftLeft: 'sp' }, K = {}, TK = {};
addEventListener('keydown', e => { const k = KM[e.code]; if (mode === 'play') { if (k) { K[k] = 1; e.preventDefault(); } if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) play(lvl); } if (e.repeat) return; if (e.code === 'KeyM') setMute(); if (e.code === 'KeyP' || e.code === 'Escape') mode === 'play' ? over(true) : mode === 'pause' && resume(); });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) K[k] = 0; });
const drop = () => { for (const o of [K, TK]) for (const k in o) o[k] = 0; }; addEventListener('blur', drop);
document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); if (mode === 'play') over(true); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
document.querySelectorAll('#pad button').forEach(b => { const s = on => e => { e.preventDefault(); TK[b.dataset.k] = on; b.classList.toggle('on', !!on); }; b.addEventListener('pointerdown', e => { s(1)(e); try { b.setPointerCapture(e.pointerId); } catch (x) {} }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, s(0)); });
addEventListener('contextmenu', e => e.preventDefault());
let padP = 0;
function input() {
  const g = k => K[k] || TK[k] ? 1 : 0; let x = g('left') - g('right'), up = g('up'), dn = g('down'), act = g('act'), sp = g('sp');
  try { const p = [...navigator.getGamepads()].find(Boolean); if (p) { const b = i => p.buttons[i] && p.buttons[i].pressed ? 1 : 0, ax = p.axes[0] || 0, ay = p.axes[1] || 0; if (Math.abs(ax) > .2) x = -ax; if (b(14)) x = 1; if (b(15)) x = -1; up |= b(12) | b(7) | (ay < -.5); dn |= b(13) | b(6) | (ay > .5); act |= b(0) | b(2); sp |= b(3) | b(1); if (b(9) && !padP) mode === 'play' ? over(true) : mode === 'pause' && resume(); padP = b(9); } } catch (e) {}
  I.x = x; I.up = up; I.down = dn; I.act = act; I.sp = sp;
}

/* ---------- Bucle ---------- */
function size() { R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; U.px.value = innerHeight * dpr * .9; } addEventListener('resize', size);
function tick(dt) {
  if (mode === 'menu') drive(I, dt); else if (mode === 'play') { if (G.auto) drive(I, dt); else input(); }
  if (mode === 'menu' || mode === 'play') { const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) step(dt / n); }
  if (mode === 'play') { tl -= dt; if (tl <= 0 && S.st !== 'air' && !S.tube || tl < -6) over(false); }
}
let last = 0, slow = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (G.stop) return; const dt = clamp(raw, .001, .04);
  slow = lerp(slow, raw > .5 ? .016 : raw, .03); if (slow > .03 && dpr > .7) { dpr = Math.max(.7, dpr * .8); slow = .016; size(); }
  if (mode === 'pause') input(); tick(dt); draw(mode === 'pause' ? .0001 : dt); if (mode === 'play') { hud(dt); music(); }
  if (AC) { seaF.frequency.value = S.tube ? 420 : 700 + S.sp * 45; seaG.gain.value = mode === 'pause' ? .03 : S.tube ? .3 : .1 + S.sp * .004; }
}
const G = window.rompiente = { auto: false, stop: false, tick, draw, hud, play, over, I, get s() { return { ...S, q: S.x - xc, score, tl, mode, stats, spec, combo }; } };
size(); menu(); requestAnimationFrame(frame);
}
