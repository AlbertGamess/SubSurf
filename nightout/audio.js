// All sound is made live: no audio files. Voices use the device's own speech.
let A, out, noiseB, music, amb, heart = 0;
export const snd = { voices: true };
const now = () => A.currentTime;
export function start() {
  if (A) { A.resume(); return; } A = new (window.AudioContext || window.webkitAudioContext)(); out = A.createDynamicsCompressor(); const g = A.createGain(); g.gain.value = .8; out.connect(g).connect(A.destination);
  noiseB = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // short hall reverb
  const ir = A.createBuffer(2, A.sampleRate * 1.8, A.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3.2); } snd.rev = A.createConvolver(); snd.rev.buffer = ir; const w = A.createGain(); w.gain.value = .35; snd.rev.connect(w).connect(out);
}
function env(g, v, a, d, t = now()) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function noise(v, d, type, f, q = 1, f2 = 0, a = .003, delay = 0, wet = true) { if (!A) return; const t = now() + delay, s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); s.buffer = noiseB; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; env(g, v, a, d, t); s.connect(b).connect(g); g.connect(out); if (wet) g.connect(snd.rev); s.start(t, Math.random() * 2); s.stop(t + a + d + .05); }
function tone(v, d, type, f, f2 = 0, a = .004, delay = 0) { if (!A) return; const t = now() + delay, s = A.createOscillator(), g = A.createGain(); s.type = type; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, v, a, d, t); s.connect(g); g.connect(out); g.connect(snd.rev); s.start(t); s.stop(t + a + d + .05); }
export const fx = {
  step(v = 1, wet) { noise(.16 * v, .09, 'lowpass', 520 + Math.random() * 200, 1, 160); if (wet) noise(.05 * v, .13, 'bandpass', 2600, .8, 900); },
  pick() { tone(.1, .12, 'triangle', 880, 1320); tone(.08, .25, 'triangle', 1320, 0, .004, .08); noise(.05, .1, 'highpass', 4000); },
  click() { noise(.18, .025, 'bandpass', 2600, 3); },
  unlock() { noise(.2, .04, 'bandpass', 3200, 4); noise(.3, .07, 'bandpass', 1300, 5, 0, .002, .14); },
  door() { fx.unlock(); tone(.05, .8, 'sawtooth', 190, 120, .1, .2); tone(.04, .7, 'sawtooth', 283, 170, .1, .25); noise(.35, .3, 'lowpass', 260, 2, 60, .004, .95); },
  locked() { noise(.25, .05, 'bandpass', 900, 4); noise(.25, .05, 'bandpass', 800, 4, 0, .002, .12); },
  slam() { noise(.9, .35, 'lowpass', 420, 1, 50); tone(.5, .3, 'sine', 90, 38); },
  cut() { noise(.5, .06, 'highpass', 2400, 2); for (let i = 0; i < 6; i++) noise(.16, .05, 'bandpass', 3000 + i * 300, 8, 0, .002, .1 + i * .07); },
  scrape(d = 3) { noise(.4, d, 'bandpass', 300, 1.5, 190, .3); noise(.12, d, 'bandpass', 1500, 6, 1100, .3); },
  beep(f = 1200) { tone(.08, .07, 'square', f); }, bad() { tone(.1, .3, 'square', 180); }, good() { tone(.08, .1, 'square', 1200); tone(.08, .2, 'square', 1700, 0, .004, .12); },
  power() { tone(.35, 2.4, 'sawtooth', 28, 100, .3); noise(.4, .12, 'bandpass', 700, 2); for (let i = 0; i < 5; i++) noise(.12, .05, 'highpass', 3500, 2, 0, .001, .3 + i * .17); },
  spot() { tone(.3, .9, 'sawtooth', 220, 233, .01); tone(.3, .9, 'sawtooth', 233, 247, .01); noise(.3, .5, 'bandpass', 900, 1, 3000); },
  caught() { noise(.6, .5, 'lowpass', 700, 1, 60); tone(.6, 1.2, 'sine', 110, 30); },
  screech() { noise(.25, .9, 'bandpass', 2100, 9, 1500, .05); noise(.18, .8, 'bandpass', 3100, 12, 2300, .05); },
  heart() { tone(.55, .16, 'sine', 62, 40); tone(.4, .16, 'sine', 56, 36, .004, .2); }
};
export function loop(type, o = {}) { // continuous sounds with a live volume
  if (!A) return { set() { }, pitch() { }, stop() { } }; const g = A.createGain(), n = []; g.gain.value = 0; g.connect(out);
  const N = (t, f, q, v) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), k = A.createGain(); s.buffer = noiseB; s.loop = true; b.type = t; b.frequency.value = f; b.Q.value = q; k.gain.value = v; s.connect(b).connect(k).connect(g); s.start(); n.push(s); return b; };
  const O = (t, f, v, lf, ld) => { const s = A.createOscillator(), k = A.createGain(); s.type = t; s.frequency.value = f; k.gain.value = v; s.connect(k).connect(g); if (lf) { const l = A.createOscillator(), m = A.createGain(); l.frequency.value = lf; l.type = o.lt || 'sine'; m.gain.value = ld; l.connect(m).connect(s.frequency); l.start(); n.push(l); } s.start(); n.push(s); return s; }; let P = [];
  if (type === 'rain') { N('bandpass', 1400, .3, .16); N('highpass', 5000, .4, .03); N('lowpass', 160, .5, .25); }
  if (type === 'engine') { P = [O('sawtooth', 42, .16), O('square', 21, .12), O('sawtooth', 63.5, .05)]; N('lowpass', 220, 1, .35); }
  if (type === 'drone') { O('sine', 41.2, .30); O('sine', 61.9, .13, .07, .6); O('triangle', 82.7, .045, .11, .5); O('sine', 329.6, .006, .05, 3); N('bandpass', 240, 2, .07); }
  if (type === 'chase') { const s = O('sawtooth', 55, .13); O('sawtooth', 58.3, .10); const l = A.createOscillator(), m = A.createGain(); l.type = 'square'; l.frequency.value = 4.6; m.gain.value = .5; const vv = A.createGain(); vv.gain.value = .5; l.connect(m).connect(vv.gain); l.start(); n.push(l); g.disconnect(); g.connect(vv).connect(out); N('highpass', 7000, 1, .05); }
  if (type === 'alarm') { o.lt = 'square'; O('square', 620, .05, 1.1, 130); }
  if (type === 'siren') { o.lt = 'triangle'; O('triangle', 900, .10, .55, 320); }
  if (type === 'hum') { O('sawtooth', 100, .012); O('sine', 50, .05); }
  return { set(v, t = .3) { g.gain.setTargetAtTime(v, now(), t); }, pitch(k) { P.forEach((p, i) => p.frequency.setTargetAtTime([42, 21, 63.5][i] * k, now(), .1)); }, stop() { g.gain.setTargetAtTime(0, now(), .3); setTimeout(() => n.forEach(x => { try { x.stop(); } catch (e) { } }), 1500); } };
}
/* voices */
const cast = { Leo: [.85, 1, 'm'], Maya: [1.25, 1.06, 'f'], Dani: [1.02, 1.08, 'm'], Guard: [.35, .92, 'm'] };
export function speak(who, text) {
  if (!snd.voices || !window.speechSynthesis) return; try {
    const u = new SpeechSynthesisUtterance(text), v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)), f = v.filter(x => /samantha|zira|aria|jenny|karen|female|victoria|susan|hazel/i.test(x.name)), m = v.filter(x => /david|guy|mark|daniel|alex|george|male|fred|ryan/i.test(x.name) && !/female/i.test(x.name)), c = cast[who], l = c[2] === 'f' ? f : m;
    u.lang = 'en-US'; const pick = l.length ? l[who === 'Dani' ? l.length - 1 : 0] : v[0]; if (pick) u.voice = pick; u.pitch = c[0]; u.rate = c[1]; u.volume = 1; speechSynthesis.speak(u);
  } catch (e) { }
}
export const hush = () => { try { speechSynthesis.cancel(); } catch (e) { } };
export const suspend = v => { if (A) v ? A.suspend() : A.resume(); };
