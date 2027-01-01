// All sound is synthesised here: a small rondalla-style band, footsteps, and the street around you.
const AUDIO = (() => {
  let ac, out, music, fx, noiseBuf, water, wind, muted = false, on = false, bar = 0, step8 = 0, next = 0, level = 0;
  let run = 0, lastCoin = -9, shift = 0, beat = .222; const PLACE = { palengke: [2, .2], terrace: [-3, .25], night: [-5, .194], beach: [4, .23], terminal: [-1, .2] }; // each place plays the tune in its own key and speed
  const hz = n => 392 * 2 ** (n / 12); // semitones from G4
  function start() {
    if (!ac) try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = muted ? 0 : .8; out.connect(comp).connect(ac.destination);
      music = ac.createGain(); music.gain.value = .55; fx = ac.createGain(); music.connect(out); fx.connect(out);
      const echo = ac.createDelay(.5), back = ac.createGain(), wet = ac.createGain(); echo.delayTime.value = .17; back.gain.value = .28; wet.gain.value = .22; music.connect(echo); echo.connect(back).connect(echo); echo.connect(wet).connect(out);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const bed = (type, f, q) => { const s = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(out); s.start(); return { g: g.gain, f: b.frequency }; };
      water = bed('lowpass', 520, .4); wind = bed('bandpass', 900, .7);
    } catch { ac = null; return; }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function tone(type, f1, f2, d, v, at = 0, to = fx) { if (!ac) return; const t = Math.max(0, ac.currentTime + at), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .03); }
  function hiss(type, f, q, d, v, at = 0, to = fx) { if (!ac) return; const t = Math.max(0, ac.currentTime + at), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + d + .03); }
  const pluck = (n, d, v, at) => { tone('triangle', hz(n), hz(n), d, v, at, music); tone('sawtooth', hz(n), hz(n), d * .35, v * .22, at, music); };
  // ---- the tune: 16 bars of eight notes, G major
  const CH = { G: [0, 4, 7], D: [-5, -1, 2], E: [-3, 0, 4], C: [-7, -3, 0], A: [2, 5, 9] }, BARS = ['G', 'D', 'E', 'C', 'G', 'D', 'C', 'D', 'C', 'G', 'A', 'D', 'C', 'D', 'G', 'G'], _ = null;
  const TUNE = [[7, _, 12, 11, 12, _, 16, 14], [11, _, 14, _, 11, 9, 7, 6], [9, _, 12, 11, 12, _, 16, _], [17, 16, 14, 12, 9, _, 12, _], [7, _, 12, 11, 12, _, 16, 19], [18, _, 14, _, 11, 14, 18, _], [17, _, 16, 14, 12, _, 9, 12], [14, _, _, 11, 14, 16, 18, _],
    [17, 17, _, 16, 17, _, 21, _], [19, _, 16, _, 12, 14, 16, _], [14, 14, _, 12, 14, _, 17, _], [18, _, 14, 11, 9, 11, 14, _], [12, 16, 17, _, 21, 19, 17, 16], [14, 18, 21, _, 18, 16, 14, 11], [12, _, 16, 14, 12, 11, 7, 11], [12, _, _, 7, 12, _, _, _]];
  function play() {
    if (!ac || !on || ac.state !== 'running') { next = 0; return; } if (!next || next < ac.currentTime - .3) next = ac.currentTime + .06;
    while (next < ac.currentTime + .18) {
      const at = next - ac.currentTime, e = beat, c = CH[BARS[bar]].map(q => q + shift), t0 = TUNE[bar][step8], n = t0 === _ ? _ : t0 + shift, hold = TUNE[bar][(step8 + 1) % 8] === _;
      if (n !== _) { pluck(n, hold ? .5 : .28, .17, at); if (hold) { pluck(n, .16, .09, at + e * .5); pluck(n, .16, .08, at + e); pluck(n, .16, .07, at + e * 1.5); } if (level > 2) pluck(n - (t0 % 12 === 4 || t0 % 12 === 11 || t0 % 12 === 9 ? 4 : 5), .26, .07, at); }
      if (step8 % 2) c.forEach((q, i) => pluck(q, .16, .045, at + i * .009));
      if (step8 === 0 || step8 === 4) tone('triangle', hz((step8 ? c[2] : c[0]) - 24), hz((step8 ? c[2] : c[0]) - 24), .4, .3, at, music);
      if (level > 0) { hiss('highpass', 6500, .5, .04, step8 % 2 ? .05 : .09, at, music); if (step8 === 0 || step8 === 3) tone('sine', 120, 48, .16, .42, at, music); if (step8 === 2 || step8 === 6) { hiss('bandpass', 1900, .8, .1, .16, at, music); } }
      if (level > 1 && (step8 === 1 || step8 === 4 || step8 === 7)) tone('square', 1250, 1180, .035, .05, at, music); // bamboo
      if (bar === 15 && step8 > 3 && level > 0) hiss('bandpass', 1500, .8, .08, .13, at + e / 2, music);
      next += e; if (++step8 === 8) { step8 = 0; bar = (bar + 1) % 16; }
    }
  }
  setInterval(play, 60);
  const SFX = {
    jump: () => { tone('triangle', 330, 620, .13, .22); hiss('bandpass', 1400, .8, .07, .06); }, wall: () => { tone('triangle', 420, 780, .13, .24); hiss('lowpass', 900, .5, .07, .2); }, grab: () => hiss('bandpass', 700, 1.2, .22, .18), dash: () => { hiss('bandpass', 1700, .6, .24, .4); tone('sawtooth', 520, 130, .16, .07); },
    land: () => { tone('sine', 130, 60, .1, .32); hiss('lowpass', 700, .5, .08, .22); }, bounce: () => { tone('sine', 170, 880, .3, .34); tone('triangle', 110, 70, .12, .3); }, taho: () => [16, 19, 24].forEach((n, i) => tone('triangle', hz(n), hz(n), .16, .2, i * .06)), die: () => { tone('square', 300, 70, .28, .1); hiss('lowpass', 1200, .5, .3, .3); }, splash: () => { hiss('lowpass', 1800, .4, .6, .5); hiss('highpass', 2600, .5, .35, .14, .05); },
    check: () => [12, 16, 19].forEach((n, i) => tone('triangle', hz(n), hz(n), .22, .2, i * .08)), finish: () => { [7, 12, 16, 19, 24].forEach((n, i) => { tone('triangle', hz(n), hz(n), .5, .22, i * .1); tone('triangle', hz(n - 5), hz(n - 5), .5, .1, i * .1); }); for (let i = 0; i < 26; i++) hiss('bandpass', 900 + Math.random() * 1500, 1.5, .09, .13, .25 + Math.random() * 1.5); for (let i = 0; i < 4; i++) tone('sawtooth', 380 + i * 60, 620 + i * 70, .45, .03, .2 + i * .13); },
    lane: () => hiss('bandpass', 1500, .9, .09, .12), coin: () => { const now = ac.currentTime; run = now - lastCoin < .5 ? Math.min(run + 1, 9) : 0; lastCoin = now; tone('triangle', hz([12, 14, 16, 19, 21, 24, 26, 28, 31, 33][run]), hz([12, 14, 16, 19, 21, 24, 26, 28, 31, 33][run]), .12, .13); }, crash: () => { hiss('lowpass', 1500, .6, .2, .5); tone('square', 180, 70, .14, .1); }, saved: () => {},
    ulan: () => { hiss('lowpass', 220, .5, 1.5, .7); hiss('lowpass', 120, .5, 2, .6, .2); }, brownout: () => { tone('sawtooth', 220, 40, .7, .1); hiss('bandpass', 400, 1, .15, .3); }, parada: () => { for (let i = 0; i < 8; i++) { tone('sine', 120, 55, .14, .4, i * .17); if (i % 2) hiss('bandpass', 1900, .8, .08, .18, i * .17 + .085); } }, buy: () => { tone('triangle', 1318, 1318, .09, .15); tone('triangle', 1760, 1760, .35, .18, .09); },
    unlock: () => [0, 4, 7, 12, 16].forEach((n, i) => tone('triangle', hz(n + 7), hz(n + 7), .25, .17, i * .07)), ball: () => tone('sine', 130, 85, .16, .4), pail: () => { tone('triangle', 520, 300, .12, .22); hiss('bandpass', 900, 2, .1, .2); }, chair: () => { hiss('bandpass', 600, 2, .12, .35); tone('square', 210, 120, .06, .05); }, melon: () => tone('sine', 190, 110, .1, .35), can: () => { tone('triangle', 1500, 1300, .08, .12); tone('triangle', 2100, 1900, .06, .07, .03); },
    bark: () => { for (const t of [0, .19]) { tone('sawtooth', 330, 190, .09, .12, t); hiss('bandpass', 900, 1.5, .07, .12, t); } }, horn: () => { for (const t of [0, .22]) { tone('square', 392, 392, .15, .045, t); tone('square', 494, 494, .15, .045, t); } }, rooster: () => { [[520, 700, .13, 0], [700, 760, .13, .16], [760, 980, .2, .32], [980, 560, .55, .54]].forEach(([a, b, d, t]) => { tone('sawtooth', a, b, d, .035, t); tone('triangle', a, b, d, .08, t); }); } };
  const STEP = { road: () => hiss('lowpass', 850, .6, .05, .17), house: () => { hiss('bandpass', 2100, 1.6, .06, .13); tone('triangle', 260, 180, .05, .05); }, plank: () => tone('sine', 230, 130, .07, .24), jeep: () => { hiss('bandpass', 1300, 2, .07, .2); tone('sine', 150, 100, .06, .15); } };
  // one voice at a time; a louder moment may cut in
  const say = (who, text, cut, kind) => { if (!ac || ac.state !== 'running' || muted) return; if (TALK.busy()) { if (!cut) return; TALK.hush(); } TALK.speak(ac, out, who, kind || 'run', text); };
  return { say, start, place: p => { [shift, beat] = PLACE[p] || [0, .222]; }, play: k => { if (ac && SFX[k]) SFX[k](); }, step: k => { if (ac) (STEP[k] || STEP.road)(); }, mute: m => { muted = m; if (out) out.gain.value = m ? 0 : .8; }, band: (playing, l) => { if (playing && !on) { bar = step8 = 0; next = 0; } on = playing; level = l; if (music) music.gain.value = l < 0 ? .3 : .55; }, bed: (w, s) => { if (!ac) return; const t = ac.currentTime; water.g.setTargetAtTime(w * .16, t, .3); wind.g.setTargetAtTime(s * .22, t, .12); wind.f.setTargetAtTime(700 + s * 900, t, .15); } };
})();
