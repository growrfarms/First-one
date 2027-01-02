'use strict';
/* Poderes elementales: partículas de luz, rayos, onda de choque y resplandor. Requiere THREE. */
const PODERES = {
  // e: ventaja mientras dura; a, b: colores
  rayo: { n: 'Rayo', d: 'Velocidad +15 %', a: '#bfe6ff', b: '#4a8cff' },
  fuego: { n: 'Fuego', d: 'Puntos × 1.5', a: '#ffd23c', b: '#ff5a0a' },
  agua: { n: 'Marea', d: 'El tubo vale el doble', a: '#b8fff4', b: '#1fb5e8' },
  tierra: { n: 'Coloso', d: 'Caes firme aunque caigas torcido', a: '#c8ff6a', b: '#4a8a1c' },
  viento: { n: 'Viento', d: 'Saltos más altos', a: '#f4fff0', b: '#7ad8c0' },
  luz: { n: 'Sol', d: 'La barra se llena el doble de rápido', a: '#fff6c0', b: '#ffa81c' },
  sombra: { n: 'Sombra', d: 'Perdona una caída', a: '#d8b0ff', b: '#5a1cd0' },
  // qué poder tiene cada criatura, en el orden de ELENCO
  DE: ['rayo', 'agua', 'tierra', 'agua', 'viento', 'agua', 'agua', 'sombra', 'viento', 'tierra', 'luz', 'rayo', 'viento', 'sombra', 'sombra', 'tierra', 'tierra', 'luz', 'tierra', 'sombra', 'fuego', 'luz', 'fuego', 'agua', 'agua', 'agua', 'tierra', 'luz', 'agua', 'viento', 'tierra', 'viento', 'rayo', 'luz', 'agua', 'agua', 'luz', 'rayo', 'fuego', 'viento'],
  DURA: 10
};
function crearPoderes(scene, U) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), lin = c => new THREE.Color(c).convertSRGBToLinear();
  /* Partículas aditivas con color propio */
  const N = 1400, pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), pa = new Float32Array(N * 2), pv = new Float32Array(N * 4), D = Array.from({ length: N }, () => ({ l: 0, m: 1, x: 0, y: 0, z: 0, s: 1, g: 0 })); let ip = 0, vivas = 0;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.setAttribute('col', new THREE.BufferAttribute(pc, 3)); g.setAttribute('a', new THREE.BufferAttribute(pa, 2)); g.setAttribute('v', new THREE.BufferAttribute(pv, 4)); let vb = 0;
  const FIN = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n', AD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  // v: velocidad relativa y clase (0 chispa alargada, 1 llama o humo con textura)
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { px: U.px, gt: U.gt },
    vertexShader: 'attribute vec3 col;attribute vec2 a;attribute vec4 v;varying vec4 c;varying vec4 w;uniform float px;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec2 d=(modelViewMatrix*vec4(v.xyz,0.)).xy;float l=length(d);w=vec4(l>.01?d/l:vec2(1.,0.),clamp(1.+l*.7,1.,6.),v.w);c=vec4(col,a.y*smoothstep(.3,1.6,-m.z));gl_PointSize=a.y<=0.?0.:min(a.x*px/max(.4,-m.z),px*.2);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec4 c,w;uniform sampler2D gt;void main(){vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*2.;if(dot(p,p)>1.)discard;vec3 o;float al=0.;if(w.w>.5){float k=w.w*6.,s=sin(k),q=cos(k);vec2 r=mat2(q,s,-s,q)*p*.48;float n=texture2D(gt,(r+.5)*.5+vec2(0.,.5)).a*smoothstep(1.,.3,length(p));al=min(1.,n*1.5)*c.a*.85;o=c.rgb*n*(1.2+2.*n)*c.a;}else{vec2 r=vec2(dot(p,w.xy),dot(p,vec2(-w.y,w.x))*w.z*1.6);float d=dot(r,r);o=(c.rgb*2.6*exp(-d*7.)+vec3(2.)*exp(-d*60.))*(1.-dot(p,p))*c.a;}gl_FragColor=vec4(o,al);${FIN}}` }));
  pts.frustumCulled = false; pts.renderOrder = 5; pts.visible = false; scene.add(pts);
  const chispa = (x, y, z, vx, vy, vz, s, l, c, gr = 0, tx = 0) => { const i = ip = (ip + 1) % N, d = D[i]; pp.set([x, y, z], i * 3); pc.set([c.r, c.g, c.b], i * 3); Object.assign(d, { x: vx, y: vy, z: vz, s, l, m: l, g: gr }); pv.set([vx - vb, vy, vz, tx ? 1 + Math.random() : 0], i * 4); };
  /* Rayos: cintas quebradas que miran a la cámara */
  const NR = 7, NS = 15, rp = new Float32Array(NR * NS * 6), ro = new Float32Array(NR * NS * 4), rg = new THREE.BufferGeometry(), ix = []; for (let r = 0; r < NR; r++) for (let i = 0; i < NS - 1; i++) { const a = (r * NS + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  for (let i = 0; i < NR * NS; i++) { ro[i * 4] = -1; ro[i * 4 + 2] = 1; } rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setAttribute('o', new THREE.BufferAttribute(ro, 2)); rg.setIndex(ix); const RU = { c: { value: lin('#8fc8ff') } };
  const ray = new THREE.Mesh(rg, new THREE.ShaderMaterial({ ...AD, side: THREE.DoubleSide, uniforms: RU, vertexShader: 'attribute vec2 o;varying vec2 w;void main(){w=o;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 w;uniform vec3 c;void main(){float d=abs(w.x);gl_FragColor=vec4((c*exp(-d*d*7.)*1.8+vec3(5.)*exp(-d*d*90.))*w.y,1.);${FIN}}` })); ray.frustumCulled = false; ray.renderOrder = 5; ray.visible = false; scene.add(ray);
  const R = Array.from({ length: NR }, () => ({ l: 0, m: 1, P: [] }));
  function rayo(A, B, l = .22, q = .16) { const r = R.reduce((a, b) => b.l < a.l ? b : a), L = A.distanceTo(B); r.l = r.m = l; r.w = L * .006 + .035; r.P = []; for (let i = 0; i < NS; i++) { const t = i / (NS - 1), e = Math.sin(Math.PI * t) * L * q; r.P.push(A.clone().lerp(B, t).add(V(rnd(-e, e), rnd(-e, e) * .5, rnd(-e, e)))); } }
  /* Onda de choque */
  const OU = { c: { value: lin('#fff') }, k: { value: 1 } }, onda = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...AD, side: THREE.DoubleSide, uniforms: OU, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform vec3 c;uniform float k;void main(){float d=length(u),r=.15+.8*sqrt(k),e=(d-r)/(.018+.05*k);if(d>1.)discard;gl_FragColor=vec4(c*(exp(-e*e)*2.2+.16*smoothstep(r-.2,r,d)*step(d,r))*(1.-k)*(1.-k)*smoothstep(1.,.9,d),1.);${FIN}}` })); onda.visible = false; onda.renderOrder = 4; scene.add(onda);
  const luz = new THREE.PointLight(0xffffff, 0, 14, 1.6); scene.add(luz); let br = 0;
  let T = 0;
  return {
    chispa, rayo, get vivas() { return vivas; },
    limpiar() { for (const d of D) d.l = 0; for (const r of R) r.l = 0; onda.visible = false; OU.k.value = 1; br = 0; },
    /* Estallido al activar o al caer un especial. H: altura de la ola */
    estalla(t, p, H) { vb = (p.sp || 0) * .92; const tx = t === 'fuego' || t === 'sombra'; const K = PODERES[t], a = lin(K.a), b = lin(K.b), C = V(p.x, p.y + .7, p.z); RU.c.value.copy(b).lerp(a, .4); OU.c.value.copy(b).lerp(a, .5); OU.k.value = 0; onda.position.copy(C); br = 1;
      for (let i = 0; i < 170; i++) { const q = i / 170 * 6.283 * 7, u = rnd(-1, 1), w = Math.sqrt(1 - u * u), s = t === 'tierra' ? rnd(3, 9) : rnd(2, 7.5); chispa(C.x, C.y, C.z, Math.cos(q) * w * s + vb, u * s + (t === 'fuego' ? 3 : t === 'tierra' ? 4 : 1), Math.sin(q) * w * s, tx && i % 3 ? rnd(.5, 1.1) : rnd(.16, .5), rnd(.35, .95), Math.random() < .4 ? a : b, { tierra: 11, agua: 8, fuego: -3 }[t] || 0, tx && i % 3); }
      if (t === 'rayo') for (let i = 0; i < 4; i++) rayo(V(C.x + rnd(-5, 8), H + rnd(13, 20), C.z - rnd(4, 14)), i ? V(C.x + rnd(-3, 5), Math.max(0, C.y - 1), C.z + rnd(-1, 3)) : C, .34 + i * .07, .1); },
    /* Aura continua. f: 0 a 1; P: puntos del cuerpo (manos, pies, pecho) */
    aura(t, f, P, v, dt) { const K = PODERES[t], a = lin(K.a), b = lin(K.b), n = Math.min(24, dt * (t === 'fuego' ? 420 : 170) * f + Math.random()) | 0; vb = v * .9; RU.c.value.copy(b).lerp(a, .4); luz.color.copy(b).lerp(a, .5); br = Math.max(br, .32 * f);
      for (let i = 0; i < n; i++) { const p = P[Math.random() * P.length | 0], c = Math.random() < .45 ? a : b, r = () => rnd(-.16, .16), x = p.x + r(), y = p.y + r(), z = p.z + r();
        if (t === 'fuego') chispa(x, y, z, v * (i % 3 ? .8 : .7), rnd(.8, 3), rnd(-.5, .5), i % 3 ? rnd(.4, .8) : rnd(.12, .3), rnd(.28, .6), i % 3 ? (Math.random() < .3 ? a : b) : a, -3, i % 3); else if (t === 'viento') { const h = T * 9 + i; chispa(p.x + Math.cos(h) * .8, y, p.z + Math.sin(h) * .8, v * .85 - Math.sin(h) * 3, rnd(0, 1.5), Math.cos(h) * 3, rnd(.1, .24), rnd(.3, .6), c); }
        else if (t === 'tierra') chispa(x, y, z, v * .6 + rnd(-1, 1), rnd(1, 4), rnd(-1, 1), rnd(.08, .24), rnd(.4, .8), c, 9); else if (t === 'agua') { const h = T * 6 + Math.random() * .5 + (i % 2 ? 3.14 : 0); chispa(p.x + Math.cos(h) * .6, y, p.z + Math.sin(h) * .6, v * .9, rnd(.3, 1.6), 0, rnd(.1, .28), rnd(.35, .7), c, 2); }
        else if (t === 'sombra') chispa(x, y, z, v * .5, rnd(-.2, .8), rnd(-.4, .4), rnd(.5, 1), rnd(.35, .75), Math.random() < .2 ? a : b, 0, 1); else if (t === 'luz') chispa(x, y, z, v * .8 + rnd(-2, 2), rnd(-1, 3), rnd(-2, 2), rnd(.2, .5), rnd(.25, .55), c); else chispa(x, y, z, v * .8 + rnd(-3, 3), rnd(-3, 3), rnd(-3, 3), rnd(.12, .36), rnd(.12, .3), c); }
      if (t === 'rayo' && Math.random() < dt * 13 * f) { const A = P[Math.random() * P.length | 0], B = P[Math.random() * P.length | 0]; rayo(A, A === B ? A.clone().add(V(rnd(-1.4, .8), rnd(-.9, .5), rnd(-1, 1))) : B, .12, .22); } },
    paso(dt, cam, p) { T += dt; vivas = 0;
      for (let i = 0; i < N; i++) { const d = D[i]; if (d.l <= 0) { pa[i * 2 + 1] = 0; continue; } vivas++; d.l -= dt; d.y -= d.g * dt; const q = 1 - dt * .9; d.x *= q; d.z *= q; pp[i * 3] += d.x * dt; pp[i * 3 + 1] += d.y * dt; pp[i * 3 + 2] += d.z * dt; const k = Math.max(0, d.l / d.m); pa[i * 2] = d.s * (.5 + .5 * k); pa[i * 2 + 1] = k * Math.min(1, (1 - k) * 8 + .3); }
      pts.visible = vivas > 0; if (vivas) g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = g.attributes.a.needsUpdate = g.attributes.v.needsUpdate = true;
      let h = 0; R.forEach((r, j) => { const on = r.l > 0; if (on) { h = 1; r.l -= dt; } const f = on ? Math.max(0, r.l / r.m) * (.6 + .4 * Math.random()) : 0; for (let i = 0; i < NS; i++) { const a = (j * NS + i) * 2, P = r.P[i]; if (!P) continue; const Q = r.P[Math.min(NS - 1, i + 1)], O = r.P[Math.max(0, i - 1)], w = V(0, 0, 0).crossVectors(Q.clone().sub(O), cam.position.clone().sub(P)).normalize().multiplyScalar(r.w * (on ? 1 : 0)); rp.set([P.x - w.x, P.y - w.y, P.z - w.z, P.x + w.x, P.y + w.y, P.z + w.z], a * 3); ro[a * 2 + 1] = ro[a * 2 + 3] = f; } });
      ray.visible = !!h; if (h) rg.attributes.position.needsUpdate = rg.attributes.o.needsUpdate = true;
      if (OU.k.value < 1) { OU.k.value = Math.min(1, OU.k.value + dt / .7); onda.visible = true; onda.quaternion.copy(cam.quaternion); onda.scale.setScalar(1 + 5 * OU.k.value); if (p) onda.position.set(p.x, p.y + .6, p.z); } else onda.visible = false;
      br *= Math.exp(-dt * 5); luz.intensity = br * 7; if (p) luz.position.set(p.x, p.y + 1, p.z + .8); }
  };
}
