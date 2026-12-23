'use strict';
/* Sonido y música sintetizados. Composición propia. */
const SON = (() => {
  let c, sal, mus, fx, rui, prox = 0, paso = 0, modo = 'paz', vol = .8;
  function abrir() {
    if (c) { c.resume(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return; c = new K(); sal = c.createDynamicsCompressor(); const g = c.createGain(); g.gain.value = vol; sal.connect(g); g.connect(c.destination); sal.vg = g;
    mus = c.createGain(); mus.gain.value = .34; mus.connect(sal); fx = c.createGain(); fx.gain.value = .8; fx.connect(sal);
    const d = c.createDelay(); d.delayTime.value = .27; const r = c.createGain(); r.gain.value = .26; mus.connect(d); d.connect(r); r.connect(d); r.connect(sal);
    rui = c.createBuffer(1, c.sampleRate, c.sampleRate); const b = rui.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; prox = c.currentTime + .1;
  }
  function tono(f, d, o = {}) { if (!c) return; const t = o.en ?? c.currentTime, s = c.createOscillator(), g = c.createGain(); s.type = o.t || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.a) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.a), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v ?? .2, t + (o.at ?? .006)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g); g.connect(o.s || fx); s.start(t); s.stop(t + d + .02); }
  function soplo(d, f, o = {}) { if (!c) return; const t = o.en ?? c.currentTime, s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = rui; s.loop = true; q.type = o.t || 'lowpass'; q.frequency.setValueAtTime(f, t); if (o.a) q.frequency.exponentialRampToValueAtTime(o.a, t + d); q.Q.value = o.q || .8; g.gain.setValueAtTime(o.v ?? .3, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q); q.connect(g); g.connect(o.s || fx); s.start(t, Math.random()); s.stop(t + d); }
  const m = n => 440 * 2 ** ((n - 69) / 12);
  const ACO = { paz: [[45, 60, 64, 69], [41, 57, 60, 65], [48, 60, 64, 67], [43, 59, 62, 67]], jefa: [[38, 57, 62, 65], [38, 58, 62, 67], [36, 55, 60, 64], [37, 57, 61, 64]] };
  const MEL = { paz: [[76, 0, 74, 72, 0, 69, 0, 72], [72, 0, 0, 69, 67, 0, 69, 0], [67, 0, 72, 0, 76, 0, 79, 76], [74, 0, 71, 0, 67, 0, 0, 0], [81, 0, 79, 76, 0, 74, 76, 0], [77, 0, 76, 72, 0, 69, 0, 0], [76, 74, 72, 0, 67, 0, 72, 0], [71, 0, 74, 0, 79, 0, 0, 0]], jefa: [[74, 74, 0, 77, 0, 74, 72, 0], [70, 0, 74, 0, 79, 77, 0, 74], [72, 0, 0, 76, 0, 72, 0, 67], [73, 0, 76, 0, 81, 0, 79, 76]] };
  function latido() {
    if (!c || c.state !== 'running') return; if (prox < c.currentTime - .5) prox = c.currentTime;
    while (prox < c.currentTime + .15) {
      const j = modo === 'jefa', t = prox, co = Math.floor(paso / 8), k = paso % 8, A = ACO[modo][co % 4], q = j ? .165 : .235, M = MEL[modo][co % MEL[modo].length][k];
      if (k % 4 === 0 || j) tono(m(A[0] + (j && k % 2 ? 12 : 0)), q * 1.7, { en: t, v: .3, t: j ? 'sawtooth' : 'triangle', s: mus });
      tono(m(A[1 + [0, 1, 2, 1, 2, 0, 1, 2][k]] + 12), .3, { en: t, v: .07, t: 'sawtooth', s: mus }); if (k % 2) tono(m(A[1 + k % 3] + 12), .2, { en: t + q * .5, v: .045, t: 'sawtooth', s: mus });
      if (M && (j || Math.floor(co / 8) % 3 !== 2)) { tono(m(M), q * 2.4, { en: t, v: .17, t: 'sine', s: mus, at: .03 }); tono(m(M + 12), q * 1.4, { en: t, v: .03, t: 'triangle', s: mus, at: .03 }); }
      if (k === 0 || (j && k === 4) || k === 5) tono(105, .18, { en: t, a: 42, v: .5, t: 'sine', s: mus }); if (k === 4 || (j && k === 2)) soplo(.12, 2200, { en: t, v: .16, t: 'bandpass', s: mus }); soplo(.035, 7000, { en: t, v: k % 2 ? .05 : .09, t: 'highpass', s: mus });
      paso++; prox += q;
    }
  }
  const E = {
    alfileres: () => { soplo(.07, 5200, { v: .28, t: 'bandpass' }); tono(900, .05, { a: 260, v: .14, t: 'square' }); }, botones: () => { soplo(.3, 1900, { a: 180, v: .75 }); tono(150, .22, { a: 45, v: .5 }); }, pompon: () => { soplo(.5, 700, { a: 2600, v: .4, t: 'bandpass' }); tono(95, .3, { a: 40, v: .5, t: 'sine' }); }, aguja: () => { soplo(.35, 6000, { a: 400, v: .5 }); tono(1700, .25, { a: 120, v: .2, t: 'sawtooth' }); }, ovillo: () => { tono(210, .17, { a: 80, v: .45, t: 'sine' }); soplo(.12, 900, { v: .35 }); },
    lejos: () => { soplo(.06, 2400, { v: .1, t: 'bandpass' }); }, trueno: () => { soplo(.9, 260, { a: 50, v: .22 }); }, explota: () => { soplo(.8, 1300, { a: 70, v: .9 }); tono(85, .6, { a: 28, v: .7, t: 'sine' }); }, golpe: () => { soplo(.08, 1700, { v: .35 }); tono(230, .09, { a: 90, v: .22 }); }, muere: () => { tono(520, .35, { a: 90, v: .2, t: 'square' }); soplo(.3, 3000, { a: 300, v: .25 }); }, dano: () => { tono(320, .25, { a: 110, v: .35, t: 'sawtooth' }); soplo(.15, 800, { v: .4 }); }, salto: () => tono(240, .16, { a: 520, v: .16, t: 'sine' }), cae: () => soplo(.09, 420, { v: .4 }), paso: () => soplo(.045, 700, { v: .1 }), tela: () => soplo(.25, 1500, { a: 500, v: .3 }), agua: () => { soplo(.6, 1500, { a: 300, v: .6 }); tono(420, .3, { a: 120, v: .2, t: 'sine' }); },
    moneda: () => { tono(1050, .09, { v: .13, t: 'square' }); tono(1570, .25, { en: c && c.currentTime + .07, v: .12, t: 'square' }); }, vida: () => [523, 659, 784].forEach((f, i) => tono(f, .2, { en: c && c.currentTime + i * .07, v: .18 })), oro: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tono(f, .5, { en: c && c.currentTime + i * .11, v: .22 })), recarga: () => { tono(500, .04, { v: .15, t: 'square' }); tono(760, .05, { en: c && c.currentTime + .13, v: .15, t: 'square' }); }, hab: () => { tono(200, .4, { a: 900, v: .2, t: 'sawtooth' }); soplo(.4, 900, { a: 4000, v: .3 }); }, lampara: () => { tono(880, .5, { v: .2, t: 'sine' }); tono(1320, .6, { v: .1, t: 'sine' }); }, ui: () => tono(660, .06, { v: .12, t: 'square' }), chilla: () => { tono(1400, .8, { a: 300, v: .25, t: 'sawtooth' }); tono(1480, .8, { a: 340, v: .2, t: 'square' }); }, tijera: () => { tono(2600, .06, { a: 1500, v: .13, t: 'square' }); soplo(.05, 6000, { v: .2, t: 'highpass' }); }
  };
  return { abrir, latido, f: (n) => { if (c && E[n]) E[n](); }, voz: t => tono(t * (1 + Math.random() * .5), .055, { a: t * (.8 + Math.random() * .5), v: .13, t: 'square' }), modo: x => { if (modo !== x) { modo = x; paso = 0; } }, vol: v => { vol = v; if (sal) sal.vg.gain.value = v; }, get v() { return vol; } };
})();
