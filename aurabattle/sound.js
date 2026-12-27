// All sound is synthesised: an original cowbell-and-bass loop plus effects.
let C, out, mus, lp, noise, hum, humG, timer, step = 0, next = 0, heat = 0, muted = false;
export function start() {
  if (C) { C.resume(); return; }
  try {
    C = new (window.AudioContext || window.webkitAudioContext)(); out = C.createGain(); out.gain.value = muted ? 0 : .8; const cmp = C.createDynamicsCompressor(); out.connect(cmp).connect(C.destination);
    lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; mus = C.createGain(); mus.gain.value = .42; mus.connect(lp).connect(out);
    noise = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    hum = C.createOscillator(); hum.type = 'sawtooth'; hum.frequency.value = 60; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; humG = C.createGain(); humG.gain.value = 0; hum.connect(f).connect(humG).connect(out); hum.start();
    next = C.currentTime + .1; timer = setInterval(sched, 60); C.resume();
  } catch (e) { C = null; }
}
export function mute(m) { muted = m; if (C) out.gain.setTargetAtTime(m ? 0 : .8, C.currentTime, .03); }
function tone(t, f, f2, d, type, g, dst = out) { const o = C.createOscillator(), a = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(dst); o.start(t); o.stop(t + d + .02); }
function nz(t, d, f, q, g, type = 'bandpass', f2 = f, dst = out) { const s = C.createBufferSource(), b = C.createBiquadFilter(), a = C.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(a).connect(dst); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
const bell = [0, , 0, 3, , 0, , 7, 5, , 3, , -2, , 3, , 0, , 0, 3, , 0, , 8, 7, , 5, , 3, , -2, ,], bass = [0, , , 0, , , 0, , , , -4, , , -4, , , -2, , , -2, , , -2, , 3, , , 3, , -2, , ,];
function sched() {
  if (C.currentTime - next > .5) next = C.currentTime + .05;
  while (next < C.currentTime + .16) {
    const i = step % 32, t = next, r = 233.08;
    if (bell[i] !== undefined) { const f = r * 2 ** (bell[i] / 12) * 2; tone(t, f, f, .22, 'square', .10, mus); tone(t, f * 1.48, f * 1.48, .16, 'square', .07, mus); }
    if (bass[i] !== undefined) tone(t, 58.27 * 2 ** (bass[i] / 12) * 1.5, 58.27 * 2 ** (bass[i] / 12), .3, 'triangle', .6, mus);
    if (i % 8 === 0 || i % 16 === 6) tone(t, 150, 42, .2, 'sine', .9, mus);
    if (i % 8 === 4) nz(t, .16, 1700, .7, .5, 'bandpass', 1300, mus);
    if (i % 2 === 0) nz(t, .04, 8500, 1, .16, 'highpass', 8500, mus);
    next += 60 / 132 / 4; step++;
  }
}
export function setHeat(h, charge) { if (!C) return; heat = h; lp.frequency.setTargetAtTime(700 + h * h * 9000, C.currentTime, .15); humG.gain.setTargetAtTime(charge * .10, C.currentTime, .08); hum.frequency.setTargetAtTime(48 + charge * 90, C.currentTime, .1); }
const on = f => (...a) => { if (C && C.state === 'running') f(C.currentTime, ...a); };
export const sfx = {
  hit: on((t, p = 1) => { tone(t, 170, 38, .28, 'sine', 1.1 * p); nz(t, .14, 2400, .5, .9 * p, 'lowpass', 300); tone(t, 520, 90, .07, 'square', .22 * p); }),
  dash: on(t => nz(t, .22, 700, 1.2, .5, 'bandpass', 3800)),
  dodge: on(t => { nz(t, .3, 4200, 1.5, .4, 'bandpass', 500); }),
  perfect: on(t => { tone(t, 1318, 1318, .7, 'sine', .22); tone(t + .06, 1976, 1976, .8, 'sine', .18); tone(t, 80, 30, .6, 'sine', .7); }),
  warn: on(t => { tone(t, 1250, 1250, .09, 'square', .12); tone(t + .1, 1650, 1650, .12, 'square', .12); }),
  tier: on((t, n) => { const f = 330 * 2 ** (n * 3 / 12); tone(t, f, f * 1.02, .4, 'triangle', .3); tone(t, f * 1.5, f * 1.5, .4, 'triangle', .2); tone(t, 90, 36, .5, 'sine', .8); }),
  full: on(t => [0, 4, 7, 12].forEach((n, i) => tone(t + i * .05, 523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .4, 'triangle', .2))),
  charge: on(t => { tone(t, 60, 420, 1.1, 'sawtooth', .16); nz(t, 1.1, 300, 1, .3, 'bandpass', 4000); }),
  beam: on(t => { tone(t, 190, 34, 1.3, 'sawtooth', .5); nz(t, 1.4, 1500, .4, .8, 'lowpass', 200); tone(t, 95, 28, 1.4, 'sine', 1.1); }),
  tap: on((t, v) => tone(t, 200 + v * 600, 240 + v * 700, .06, 'square', .13)),
  ko: on(t => { tone(t, 120, 24, 1.6, 'sine', 1.2); nz(t, 1.5, 900, .4, .8, 'lowpass', 80); }),
  win: on(t => [0, 3, 7, 10, 12, 15].forEach((n, i) => tone(t + .3 + i * .09, 466 * 2 ** (n / 12), 466 * 2 ** (n / 12), .7, 'triangle', .18))),
  lose: on(t => [7, 3, 0, -5].forEach((n, i) => tone(t + .3 + i * .22, 233 * 2 ** (n / 12), 233 * 2 ** (n / 12), .6, 'triangle', .22))),
};
document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume(); });
