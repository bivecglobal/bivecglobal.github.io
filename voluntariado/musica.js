/* Música de los voluntariados 3 y 4: un motor pequeño de Web Audio, sin archivos ni servicios externos.
   Cada juego pasa sus acordes, su melodía y su ritmo; la melodía se va completando a medida que se avanza. */
window.BVMusicaCrea = ({ acordes: ACOR, melodia: MEL, seg: SEG, volumen: VOL = .85, mar = false }) => {
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const LARGO = ACOR.length * 3;
  let ac, vol, tapa, timer, pulso = 0, cuando = 0, notas = 0, fiesta = false, on = false, suave = 1;
  const abre = () => {
    if (ac) return true;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      vol = ac.createGain(); vol.gain.value = 0; tapa = ac.createBiquadFilter(); tapa.type = "lowpass"; tapa.frequency.value = 3200; vol.connect(tapa).connect(ac.destination); if (mar) olas();
      return true;
    } catch { return false; }
  };
  /** Cuerda pulsada o marimba, según el timbre. */
  const toca = (n, t, d, v, tipo = "triangle", a = vol) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = hz(n);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(a); o.start(t); o.stop(t + d + .02);
  };
  const roce = (t, v) => {
    const b = ac.createBuffer(1, ac.sampleRate * .05, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 5000; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(vol); s.start(t);
  };
  const paso = () => {
    const seg = fiesta ? SEG * .72 : SEG;
    if (cuando < ac.currentTime) cuando = ac.currentTime + .06;
    while (cuando < ac.currentTime + .35) {
      const p = pulso % LARGO, c = ACOR[(p / 3) | 0], k = p % 3, t = cuando;
      if (!k) toca(c[0], t, seg * 2.4, .3); else { toca(c[1], t, seg * 1.5, .1); toca(c[2], t + .025, seg * 1.5, .1); }
      if (notas >= MEL.length * .45) toca(c[1 + (p % 2)] + 12, t + seg / 2, seg, .045);
      if (notas >= MEL.length * .7) roce(t + (k ? 0 : seg / 2), fiesta ? .09 : .035);
      MEL.forEach(([q, n], j) => { if (q === p && j < notas) { toca(n, t, seg * 2.2, .2, "sine"); toca(n + 12, t, seg, .035, "sine"); } });
      if (fiesta && k) roce(t, .13);
      pulso++; cuando += seg;
    }
  };
  /** Oleaje: ruido filtrado que sube y baja despacio. */
  const olas = () => {
    const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { y = y * .97 + (Math.random() * 2 - 1) * .03; x[i] = y * 4 * Math.min(1, i / 4000, (n - i) / 4000); }
    const s = ac.createBufferSource(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); s.buffer = b; s.loop = true; g.gain.value = .16; l.frequency.value = .11; lg.gain.value = .11; l.connect(lg).connect(g.gain); s.connect(g).connect(vol); s.start(); l.start();
  };
  const nivel = () => { if (ac) vol.gain.setTargetAtTime(on ? VOL * suave : 0, ac.currentTime, .35); };
  return {
    /** Solo puede sonar después de un toque de la persona: así lo piden los navegadores. */
    prende(si) {
      on = si; if (si && !abre()) return; if (!ac) return;
      if (si) { ac.resume?.(); if (!timer) { cuando = 0; timer = setInterval(paso, 110); } } else { clearInterval(timer); timer = 0; }
      nivel();
    },
    notas(n) { notas = n; },
    fiesta(si) { if (si && !fiesta) { pulso = 0; notas = MEL.length; } fiesta = si; },
    suave(si) { suave = si ? .35 : 1; nivel(); },
    duerme(si) { if (ac) si ? ac.suspend?.() : on && ac.resume?.(); },
    /** Efectos cortos por encima de la música. */
    fx(q, j = 0) {
      if (!on || !ac) return; const t = ac.currentTime + .01;
      if (q === "sello") { toca(36, t, .16, .32, "sine", ac.destination); roce(t, .3); }
      if (q === "toc") [0, .16].forEach(d => { toca(50, t + d, .07, .3, "square", vol); toca(45, t + d, .09, .5, "sine", vol); });
      if (q === "nota") { const n = MEL[j % MEL.length][1]; toca(n, t, 1.4, .26, "sine", ac.destination); toca(n + 12, t + .07, 1, .07, "sine", ac.destination); toca(n + 19, t + .14, .9, .04, "sine", ac.destination); }
      if (q === "bolsa") toca(84, t, .16, .09, "sine", ac.destination);
      if (q === "telon") roce(t, .12), roce(t + .09, .1), roce(t + .2, .08);
      if (q === "sirena") { toca(43, t, 1.6, .3, "triangle", vol); toca(50, t, 1.6, .16, "sine", vol); }
    },
  };
};
