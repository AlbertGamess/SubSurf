// Rules, rivals, camera, effects and HUD.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { World, NOISE } from './world.js';
import { Fighter, POSE, rollPose } from './fighter.js';
import * as snd from './sound.js';

const $ = s => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, buzz = p => { try { navigator.vibrate?.(p); } catch (e) {} };
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('aura-' + k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('aura-' + k, JSON.stringify(v)); } catch (e) {} } };
const COLORS = [['Gold', '#ffb02e'], ['Crimson', '#ff3428'], ['Blue', '#2f9bff'], ['Violet', '#a64dff'], ['Green', '#2fe87a']];
let color = store.get('color', 0), stage = store.get('stage', 0), total = store.get('total', 0), muted = store.get('mute', false);

/* ---------- rivals ---------- */
const metal = (c, m, r, e = 1.3) => k => { k.map = null; k.color.set(c); k.metalness = m; k.roughness = r; k.envMapIntensity = e; };
const RIVALS = [
  { name: 'Blank', src: 'b', arena: 0, aura: '#2f9bff', mat: (m, n, i) => i ? metal(0xd8dade, .1, .35)(m) : metal(0x15161a, .6, .3)(m), hp: 85, dodge: .12, aggr: .35, wind: 1, farm: .7, think: [.9, 1.7], pull: .24, dmg: .7 },
  { name: 'Mika', src: 'c', arena: 1, aura: '#ff4fa3', h: 1.72, hp: 100, dodge: .25, aggr: .42, wind: .8, farm: .85, think: [.7, 1.4], pull: .32, dmg: .85 },
  { name: 'Chrome', src: 'b', arena: 2, aura: '#ff6a1f', mat: (m, n, i) => i ? metal(0xffffff, 1, .06, 1.5)(m) : metal(0x99886a, 1, .2)(m), hp: 115, dodge: .34, aggr: .5, wind: .65, farm: 1, think: [.55, 1.15], pull: .40, dmg: 1 },
  { name: 'Sarge', src: 'a', arena: 0, aura: '#ff2a1c', cape: 0x0c0c10, mat: m => { m.color.set(0xff8a78); m.envMapIntensity = 1; }, hp: 130, dodge: .42, aggr: .55, wind: .52, farm: 1.1, think: [.4, .95], pull: .47, dmg: 1.1 },
  { name: 'Void', src: 'b', arena: 1, aura: '#9a3dff', cape: 0x1a0a2c, h: 2.02, mat: (m, n, i) => { metal(0x050508, .9, .16, 1.6)(m); if (!i) { m.emissive.set('#8a2dff'); m.emissiveIntensity = 3; } }, hp: 150, dodge: .5, aggr: .6, wind: .44, farm: 1.25, think: [.3, .75], pull: .54, dmg: 1.2 },
];

/* ---------- renderer ---------- */
const renderer = new T.WebGLRenderer({ canvas: $('#c'), powerPreference: 'high-performance', antialias: false });
renderer.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 2000);
const LV = [1.75, 1.4, 1.1, .85, .65]; let lv = devicePixelRatio > 2 ? 1 : 0;
const comp = new EffectComposer(renderer, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }));
comp.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new T.Vector2(256, 256), .3, .55, .95); comp.addPass(bloom); comp.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, ab: { value: 0 }, fl: { value: 0 }, sat: { value: 1 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float time,ab,fl,sat;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+time)*43758.5453);}
  void main(){vec2 d=vUv-.5;float r=dot(d,d);vec2 o=d*(ab*.05+r*.006);vec3 c=vec3(texture2D(tDiffuse,vUv-o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+o).b);
  float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.45);c*=1.-r*.95;c+=(h(vUv*900.)-.5)*.03;c=mix(c,vec3(1.),fl);gl_FragColor=vec4(c,1.);}` }); comp.addPass(grade);
const world = new World(renderer, scene);
function size() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, LV[lv]); renderer.setPixelRatio(d); renderer.setSize(w, h, false); comp.setPixelRatio(d); comp.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); const k = lv > 2 ? .35 : .5; world.floor.getRenderTarget().setSize(Math.round(w * d * k), Math.round(h * d * k)); }
addEventListener('resize', size);

/* ---------- particles, rings, beams ---------- */
const N = 700, pg = new T.BufferGeometry(), pp = new Float32Array(N * 3), pc = new Float32Array(N * 3), ps = new Float32Array(N), pv = [], pl = new Float32Array(N), pm = new Float32Array(N), pgv = new Float32Array(N); for (let i = 0; i < N; i++) pv.push(V());
pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 3)); pg.setAttribute('size', new T.BufferAttribute(ps, 1));
const pts = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 color;attribute float size;varying vec3 c;void main(){c=color;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*900./-v.z,90.);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);gl_FragColor=vec4(c*(a*a+.8*smoothstep(.35,.0,d)),1.);}' })); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
let pi = 0; const cc = new T.Color();
function part(p, v, c, s, life, g = 0) { const i = pi = (pi + 1) % N; pp.set([p.x, p.y, p.z], i * 3); pv[i].copy(v); cc.set(c); pc.set([cc.r * 2, cc.g * 2, cc.b * 2], i * 3); pm[i] = s; pl[i] = life; pgv[i] = g; }
function burst(p, c, n, sp, s = .05) { for (let i = 0; i < n; i++) { const v = V(rnd(-1, 1), rnd(-.5, 1.2), rnd(-1, 1)).normalize().multiplyScalar(sp * rnd(.2, 1)); part(p, v, i % 4 ? c : '#fff', s * rnd(.4, 1.2), rnd(.3, .8), -6); } }
function stepParts(dt) { for (let i = 0; i < N; i++) { if (pl[i] <= 0) { ps[i] = 0; continue; } pl[i] -= dt; const v = pv[i]; v.y += pgv[i] * dt; v.multiplyScalar(Math.exp(-1.5 * dt)); pp[i * 3] += v.x * dt; pp[i * 3 + 1] += v.y * dt; pp[i * 3 + 2] += v.z * dt; if (pp[i * 3 + 1] < .02) { pp[i * 3 + 1] = .02; v.y *= -.4; } ps[i] = pm[i] * clamp(pl[i] * 3); } for (const k of ['position', 'color', 'size']) pg.attributes[k].needsUpdate = true; }
const rings = []; const ringG = new T.PlaneGeometry(2, 2);
function ring(p, c, r, flat = true, d = .55) { const m = new T.Mesh(ringG, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, col: { value: new T.Color(c) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;uniform vec3 col;void main(){float d=length(u);float e=smoothstep(k-.22*(1.-k)-.02,k,d)*smoothstep(k+.02,k,d);float g=smoothstep(.5,0.,d)*pow(1.-k,4.);gl_FragColor=vec4((col*2.+.6)*(e*(1.-k)*1.6+g*.5),1.);}' })); m.position.copy(p); m.scale.setScalar(r); if (flat) { m.rotation.x = -Math.PI / 2; m.position.y = .03; } else m.lookAt(cam.position); m.renderOrder = 5; scene.add(m); rings.push({ m, t: 0, d }); }
function mkBeam() { const g = new T.Group(), mk = (r, core) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 28, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: core ? T.FrontSide : T.DoubleSide, blending: T.AdditiveBlending, uniforms: { col: { value: new T.Color() }, time: { value: 0 }, core: { value: core } }, vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: NOISE + 'varying vec2 u;varying vec3 n,v;uniform vec3 col;uniform float time,core;void main(){float f=abs(dot(normalize(n),normalize(v)));float a=fbm(vec2(u.x*12.,u.y*7.+time*9.)),e=pow(f,1.6);gl_FragColor=vec4(mix(col*e*(.3+2.2*a),(col+1.4)*pow(f,.8)*1.6,core),1.);}' })); m.renderOrder = 5 + core; g.add(m); return m; }; g.p = [mk(.42, 0), mk(.17, 1)]; g.visible = false; scene.add(g); return g; }
const beams = [mkBeam(), mkBeam()], ball = new T.Sprite(new T.SpriteMaterial({ blending: T.AdditiveBlending, depthWrite: false, transparent: true, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#fffc'); g.addColorStop(.5, '#fff3'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })() })); ball.renderOrder = 7; ball.visible = false; scene.add(ball);
const bl = new T.PointLight(0xffffff, 0, 25, 1.4); scene.add(bl);
function beam(i, a, b, c, w) { const g = beams[i]; g.visible = w > .01; if (!g.visible) return; g.position.copy(a); g.lookAt(b); const l = a.distanceTo(b); g.p.forEach(m => { m.scale.set(w * (1 + .12 * Math.sin(clock * 50)), w * (1 + .12 * Math.cos(clock * 43)), l); m.material.uniforms.col.value.set(c); m.material.uniforms.time.value = clock; }); }
const boltG = new T.BufferGeometry(); boltG.setAttribute('position', new T.BufferAttribute(new Float32Array(6 * 9 * 2 * 3), 3)); const bolt = new T.LineSegments(boltG, new T.LineBasicMaterial({ color: 0xffffff, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); bolt.frustumCulled = false; scene.add(bolt); let boltT = 0;
function bolts(f) { const a = boltG.attributes.position.array; let k = 0; for (let b = 0; b < 6; b++) { let p = V(f.center.x + rnd(-.3, .3), f.center.y + rnd(-.7, .7), f.center.z + rnd(-.3, .3)); const d = V(rnd(-1, 1), rnd(-.6, 1), rnd(-1, 1)).normalize().multiplyScalar(.13); for (let s = 0; s < 9; s++) { a.set([p.x, p.y, p.z], k); p = p.clone().add(d).add(V(rnd(-.09, .09), rnd(-.09, .09), rnd(-.09, .09))); a.set([p.x, p.y, p.z], k + 3); k += 6; } } boltG.attributes.position.needsUpdate = true; bolt.material.color.set(f.look.aura).multiplyScalar(5); boltT = .07; }

/* ---------- HUD ---------- */
function float(p, text, c, small) { const v = p.clone().project(cam); if (v.z > 1) return; const e = document.createElement('div'); e.className = 'fl big' + (small ? ' s' : ''); e.textContent = text; e.style.color = c; document.body.append(e); const w = e.offsetWidth; e.style.left = clamp((v.x * .5 + .5) * innerWidth - w / 2 + rnd(-14, 14), 6, innerWidth - w - 6) + 'px'; e.style.top = clamp((-v.y * .5 + .5) * innerHeight, 120, innerHeight - 300) + 'px'; setTimeout(() => e.remove(), 1000); }
function shout(t, c = '#fff') { const e = $('#shout'); e.textContent = t; e.style.color = c; e.classList.remove('go2'); void e.offsetWidth; e.classList.add('go2'); }
const fmt = n => Math.round(n).toLocaleString('en-US');
let pshow = 0;
function hud() { const [p, e] = F; if (!e) return; for (const [i, f] of F.entries()) { const h = `scaleX(${clamp(f.hp / f.max)})`; $('#h' + i).style.transform = h; $(`#h${i}b`).style.transform = h; $('#a' + i).style.transform = `scaleX(${f.aura / 100})`; }
  $('#rc').setAttribute('stroke-dasharray', `${p.aura / 100 * 295} 400`); $('#beam').classList.toggle('on', G.on && (p.aura >= 100 || (e.st === 'charge' && p.aura >= 55)));
  $('#dodge').classList.toggle('now', G.on && G.warn > 0); pshow += (pts_ - pshow) * .2; $('#pts').textContent = fmt(pshow);
  const h = stage < 1 && G.on ? (G.warn > 0 ? 'dodge' : p.aura >= 100 ? '' : p.aura < 45 && G.tut < 1 ? 'farm' : G.tut < 3 ? 'hit' : '') : ''; for (const b of ['farm', 'hit', 'dodge']) $('#' + b).classList.toggle('hint', h === b); }

/* ---------- fight ---------- */
const D = 2.6, F = []; let G = { on: false, mode: 'load', t: 0, warn: 0, tut: 0 }, pts_ = 0, clock = 0, slow = 1, slowT = 0, stop = 0, shake = 0, zoom = 0, models = {}, clash = null;
const homeZ = f => f.side ? -D : D, other = f => F[1 - f.side];
function make(look, side) { const f = new Fighter(scene, models[look.src], look, side); Object.assign(f, { look, hp: look.hp || 100, max: look.hp || 100, aura: 0, st: 'idle', s: 0, farmT: 0, think: 1.6, streak: 0, dcd: 0, want: null, tier: 0 }); f.root.position.z = homeZ(f); return f; }
const set = (f, st) => { f.st = st; f.s = 0; };
const free = f => f.st === 'idle' || f.st === 'farm' || f.st === 'dodge' && f.s > .5;
function gain(f, a) { const b = f.aura; f.aura = clamp(f.aura + a, 0, 100); if (b < 100 && f.aura >= 100 && !f.side) { snd.sfx.full(); buzz(30); } }
function score(n, p, small) { pts_ = Math.max(0, pts_ + n); float(p, (n > 0 ? '+' : '−') + fmt(Math.abs(n)) + (small ? '' : ' aura'), n > 0 ? F[0].look.aura : '#ff5a4d', small); }
function strike(f) { if (f.st === 'farm') endFarm(f); set(f, 'wind'); f.kick = Math.random() < .4; f.wt = f.side ? f.look.wind * rnd(.9, 1.15) : .1; f.warned = false; if (f.side) f.flash = .5; const o = other(f); if (o.side && G.on) { f.combo = (f.combo || 0) + 1; const pr = clamp(o.look.dodge + (f.combo - 1) * .14 - (o.st === 'farm' ? .15 : 0), 0, .85); if (free(o) && Math.random() < pr) o.react = .1; } }
function dodge(f) { if (f.dcd > 0) return; if (f.st === 'farm') endFarm(f); set(f, 'dodge'); f.dcd = .85; f.dir = Math.random() < .5 ? 1 : -1; snd.sfx.dodge(); for (let i = 0; i < 14; i++) part(V(f.center.x + rnd(-.2, .2), rnd(.2, 1.8), f.center.z), V(rnd(-.3, .3), .2, 0), f.look.aura, .05, .4); }
function endFarm(f) { f.farmT = 0; f.tier = 0; }
function hurt(f, dmg, by, kind) {
  if (f.st === 'farm') endFarm(f); f.hp -= dmg; f.flash = 1.2; f.aura = clamp(f.aura - (kind ? 30 : 9), 0, 100); set(f, 'stun'); f.stun = kind ? 1.1 : .5; f.back = kind ? 1.3 : .45; f.root.position.z = homeZ(f);
  const p = V(f.root.position.x, 1.25, f.root.position.z + (f.side ? .3 : -.3)); burst(p, by.look.aura, kind ? 120 : 46, kind ? 11 : 7); ring(p, by.look.aura, kind ? 4 : 1.7, false, .35); ring(p, by.look.aura, kind ? 8 : 3.5);
  snd.sfx.hit(kind ? 1.3 : 1); stop = kind ? .12 : .075; shake = kind ? .4 : .16; grade.uniforms.ab.value = kind ? 1.2 : .6; buzz(f.side ? 25 : 60);
  if (by.side) score(-Math.round(dmg) * 25, V(0, 1.7, D), false); else score(Math.round(dmg) * 50, V(0, 1.9, -D), false);
  if (f.hp <= 0) ko(f, by);
}
function land(f) { const o = other(f); if (o.st === 'dodge' && o.s < .62) { gain(o, 24); set(f, 'stun'); f.stun = .95; f.missed = true; f.back = 0; slow = .22; slowT = .45; snd.sfx.perfect(); o.flash = .3; ring(V(0, 0, o.root.position.z), o.look.aura, 4.5); if (!o.side) { score(1000, o.head(), false); shout('Unbothered', o.look.aura); buzz([15, 30, 15]); G.tut = Math.max(G.tut, 2); } else { f.combo = 0; o.think = .1; float(o.head(), 'Unbothered', o.look.aura); } return; }
  const dm = 8.5 * (.7 + f.aura / 100 * .8) * (o.st === 'farm' ? 1.4 : 1) * (f.look.dmg || 1); f.aura = clamp(f.aura - 6, 0, 100); if (!f.side) G.tut += 1; hurt(o, dm, f); }
function ult(f) { const o = other(f); if (f.st === 'farm') endFarm(f); if (o.st === 'farm') endFarm(o); if (o.st === 'wind') set(o, 'idle'); set(f, 'charge'); f.ct = f.side ? 1.35 : 1; f.warned = false; f.power = 1; snd.sfx.charge(); shout(f.side ? f.look.name : 'Beam', f.look.aura); o.combo = 0;
  f.meet = f.side ? false : o.aura >= 50 && Math.random() < .75; }
function fire(f) { const o = other(f); f.aura = 0; if (f.meet) { o.aura = 0; startClash(f); return; } set(f, 'fire'); f.done = false; snd.sfx.beam(); grade.uniforms.fl.value = .5; shake = .3; f.miss = o.st === 'dodge' && o.s < .7; if (f.side === 0 && Math.random() < o.look.dodge * .5) { f.miss = true; dodge(o); } }
function startClash() { clash = { v: .5, t: 0 }; for (const f of F) set(f, 'clash'); snd.sfx.beam(); grade.uniforms.fl.value = .6; $('#clash').hidden = false; $('#ctl').style.visibility = 'hidden'; G.warn = 0; }
function tap() { if (!clash) return; clash.v += .052; snd.sfx.tap(clash.v); shake = Math.max(shake, .1); buzz(8); }
function endClash(w) { clash = null; $('#clash').hidden = true; $('#ctl').style.visibility = ''; const l = other(w); set(w, 'fire'); w.done = true; w.miss = false; grade.uniforms.fl.value = .7; if (!w.side) score(5000, V(0, 2, 0)); hurt(l, 42 * (w.look.dmg || 1), w, 1); }
function ko(f, by) { G.on = false; G.warn = 0; f.hp = 0; set(f, 'ko'); if (by.st !== 'fire') set(by, 'ret'); slow = .18; slowT = 1.1; snd.sfx.ko(); shout('KO'); G.mode = 'ko'; G.t = 0; G.win = !f.side; if (f.side) G.win = true; else G.win = false; $('#hud').classList.add('off'); held = false; }

function act(f, dt) {
  f.s += dt; f.dcd -= dt; const o = other(f); if (!o) return; const z = homeZ(f), oz = homeZ(o), hit = oz + (f.side ? -.95 : .95), R = f.root.position, L = G.mode;
  if (f.want && (f.want.t -= dt) < 0) f.want = null;
  if (G.on) {
    if (!f.side) { const w = f.want?.a; if (w && free(f)) { if (w === 'hit' && free(o) | o.st === 'stun' | o.st === 'wind' | o.st === 'farm') { f.want = null; strike(f); } else if (w === 'dodge' && f.dcd <= 0) { f.want = null; dodge(f); } else if (w === 'beam' && f.aura >= 100 && (free(o) || o.st === 'stun' || o.st === 'wind')) { f.want = null; ult(f); } }
      if (w === 'beam' && o.st === 'charge' && f.aura >= 55 && !o.meet) { f.want = null; o.meet = true; set(f, 'charge2'); snd.sfx.full(); }
      if (held && f.st === 'idle' && o.st !== 'charge' && o.st !== 'fire') { set(f, 'farm'); f.farmT = 0; } if (!held && f.st === 'farm') { endFarm(f); set(f, 'idle'); } }
    else { if (f.react > 0 && (f.react -= dt) <= 0) { f.dcd = 0; dodge(f); }
      if (free(f) && !(f.react > 0) && (o.st === 'idle' || o.st === 'farm' || o.st === 'stun')) { f.think -= dt; if (f.think <= 0) { const l = f.look; f.think = rnd(...l.think); if (f.aura >= 100) ult(f); else if (Math.random() < l.aggr + (o.st === 'farm' ? .18 : 0) + (f.aura > 70 ? -.2 : 0)) strike(f); else { if (f.st !== 'farm') { set(f, 'farm'); f.farmT = 0; } f.think = rnd(1.1, 2.3); } } } }
  }
  switch (f.st) {
    case 'idle': R.z += (z - R.z) * Math.min(1, dt * 12); if (L === 'fight') f.pose(f.side || f.aura < 40 ? POSE.guard : POSE.calm, 8); break;
    case 'farm': { f.farmT += dt; const m = f.side ? f.look.farm : 1; gain(f, dt * 13 * m * Math.min(2.4, 1 + f.farmT * .35)); const t = f.farmT < .8 ? 0 : f.farmT < 2 ? 1 : f.farmT < 3.4 ? 2 : 3; if (t > f.tier) { f.tier = t; ring(V(0, 0, R.z), f.look.aura, 2 + t * 1.6); burst(V(0, .2, R.z), f.look.aura, 20 + t * 14, 5); if (!f.side) { snd.sfx.tier(t); shake = .05 * t; buzz(15 * t); shout('×' + (t + 1), f.look.aura); } }
      f.pose(t === 0 ? POSE.arms : t === 1 ? (f.side || stage % 2 ? rollPose(f.farmT) : POSE.rise) : t === 2 ? (stage % 2 ? POSE.rise : rollPose(f.farmT)) : POSE.god, 7);
      if (!f.side && (f.tick = (f.tick || 0) + dt) > .42) { f.tick = 0; score(100 * (t + 1), f.head(), true); } R.z += (z - R.z) * Math.min(1, dt * 12); break; }
    case 'wind': f.pose(POSE.windP, 16); if (f.side) { const left = f.wt - f.s; if (!f.warned && left < .5) { f.warned = true; snd.sfx.warn(); G.warn = Math.max(left, 0) + .14; f.flash = 1; ring(f.head(), '#ff2a1c', 1.1, false, .3); } } if (f.s >= f.wt) { set(f, 'dash'); f.z0 = R.z; snd.sfx.dash(); } break;
    case 'dash': { const k = clamp(f.s / .12); R.z = f.z0 + (hit - f.z0) * k * k; f.pose(f.kick ? POSE.kick : POSE.punch, 26); for (let i = 0; i < 3; i++) part(V(rnd(-.3, .3), rnd(.3, 1.8), R.z), V(0, 0, (f.side ? -1 : 1) * 2), f.look.aura, .07, .35); if (k >= 1) { G.warn = f.side ? 0 : G.warn; set(f, 'hold'); land(f); } break; }
    case 'hold': f.pose(f.kick ? POSE.kick : POSE.punch, 26); if (f.s > .2) set(f, 'ret'); break;
    case 'ret': f.pose(POSE.guard, 12); R.z += (z - R.z) * (1 - Math.exp(-15 * dt)); if (f.s > .28) { set(f, G.on ? 'idle' : 'done'); f.think = Math.min(f.think, 1.2); } break;
    case 'dodge': { const p = POSE.dodgeL.slice(); if (f.dir < 0) p[10] *= -1; f.pose(f.s < .55 ? p : POSE.calm, 20); if (f.s > .66) set(f, 'idle'); break; }
    case 'stun': f.pose(POSE.hurt, 18); if (!f.missed) { const b = z + (f.side ? -1 : 1) * f.back; R.z += (b - R.z) * (1 - Math.exp(-14 * dt)); } if (f.s > f.stun) { f.missed = false; set(f, 'ret'); } break;
    case 'charge': case 'charge2': f.pose(POSE.beamC, 9); R.z += (z - R.z) * .2; if (Math.random() < .8) { const h = f.hand(), v = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); part(h.clone().add(v), v.multiplyScalar(-2.4), f.look.aura, .06, .4); }
      if (f.st === 'charge') { if (f.side && !f.warned && f.s > f.ct - .5) { f.warned = true; if (!f.meet) { G.warn = .55; snd.sfx.warn(); } } if (f.s >= f.ct) fire(f); } break;
    case 'fire': f.pose(POSE.beamF, 24); shake = Math.max(shake, .1); if (!f.done && f.s > .14) { f.done = true; if (f.miss) { if (!o.side) { score(3000, o.head()); shout('Unbothered', o.look.aura); } gain(o, 30); snd.sfx.perfect(); ring(V(0, 0, oz), o.look.aura, 5); } else hurt(o, 40 * (f.look.dmg || 1), f, 1); } if (f.s > .95) set(f, 'ret'); break;
    case 'clash': f.pose(POSE.beamF, 24); R.z += (z - R.z) * .2; break;
    case 'ko': f.pose(POSE.kneel, 5); R.z += (z - R.z) * .06; break;
    case 'done': R.z += (z - R.z) * Math.min(1, dt * 8); break;
  }
}
function beamsUpdate(dt) {
  let lit = 0; ball.visible = false; const a = F[0], b = F[1]; if (!b) return;
  if (clash) { clash.t += dt; clash.v -= dt * b.look.pull * (1 + clash.t * .08); const h0 = a.hand(), h1 = b.hand(), m = h0.clone().lerp(h1, clamp(.1 + clash.v * .8)); beam(0, h0, m, a.look.aura, 1); beam(1, h1, m, b.look.aura, 1); ball.visible = true; ball.position.copy(m); ball.scale.setScalar(2.1 + .5 * Math.sin(clock * 40)); ball.material.color.set(clash.v > .5 ? a.look.aura : b.look.aura).multiplyScalar(2); lit = 40; bl.position.copy(m); bl.color.copy(ball.material.color); shake = Math.max(shake, .07); burst(m, Math.random() < .5 ? a.look.aura : b.look.aura, 3, 7); $('#clash i').style.transform = `scaleX(${clamp(clash.v)})`; if (clash.v >= 1) endClash(a); else if (clash.v <= 0) endClash(b); }
  else for (const f of F) { const on = f.st === 'fire', ch = f.st === 'charge' || f.st === 'charge2'; if (on) { const h = f.hand(), k = clamp(f.s / .13), e = h.clone(); e.z = h.z + (f.side ? 1 : -1) * (f.miss ? 60 : D * 2 - .5) * k; if (!f.miss) e.y += (1.15 - e.y) * .5; beam(f.side, h, e, f.look.aura, f.s < .7 ? 1 : clamp(1 - (f.s - .7) / .22)); lit = 30 * clamp(1.4 - f.s); bl.position.copy(h).lerp(e, .5); bl.color.set(f.look.aura); ball.visible = true; ball.position.copy(h); ball.scale.setScalar(1.6 * clamp(1.6 - f.s)); ball.material.color.set(f.look.aura).multiplyScalar(2); } else { beams[f.side].visible = false; if (ch) { ball.visible = true; ball.position.copy(f.hand()); ball.scale.setScalar(.25 + f.s * .8 + .08 * Math.sin(clock * 60)); ball.material.color.set(f.look.aura).multiplyScalar(1.8); } } }
  bl.intensity = lit;
}

/* ---------- camera ---------- */
const cp = V(0, 1, 7), cl = V(0, 1.4, 2.6), cw = V(), cx = V(); let fov = 50, fovT = 50;
function camera(dt, snap) {
  const p = F[0], e = F[1], por = clamp((1.25 - cam.aspect) / .7), sw = Math.sin(clock * .35) * .12, m = G.mode; let k = 5; if (!p) return;
  if (m === 'title' || m === 'load') { cw.set(Math.sin(clock * .22) * .7, .75, 6.2 + por * .7); cx.set(0, 1.12, D); fovT = 44 + por * 6; k = 2.5; }
  else if (m === 'intro') { const u = G.t; cw.set(.75 - u * .25, .55 + u * .12, 1.0 + por * .6 - u * .15); cx.set(0, 1.12, -D); fovT = 42 + por * 6; k = 3; if (u > 1.75) k = 6; }
  else if (m === 'end' && G.win) { cw.set(-.55 + Math.sin(clock * .25) * .3, .6, 6.3 + por * .9); cx.set(0, G.g ? 1.95 : 1.4, D); fovT = 44 + por * 8; k = 2; }
  else if (m === 'end') { cw.set(1.1, 1, 5.3 + por); cx.set(0, 1.35, -D); fovT = 38 + por * 6; k = 2; }
  else { cw.set(1.75 + sw, 1.7, 6.7); cx.set(-.12, 1.08, -1.2); fovT = 46 + por * 13;
    if (p.st === 'farm') { const t = clamp(p.farmT / 3); cw.set(1.75 + sw, 1.6 - t * .8, 6.7 + t * .5); cx.set(-.12 - t * .2 * por, 1.1 + t * .38, -1.2); k = 3; }
    if (p.st === 'dash' || p.st === 'hold') { cw.set(1.9, 1.35, 3.6 + por * 1.2); cx.set(0, 1.15, -D); k = 14; }
    if (e?.st === 'dash') { fovT -= 5; k = 10; }
    if (clash || [p, e].some(f => f && /charge|fire/.test(f.st))) { cw.set(2.6 + por * .3, .75, 6.7 + por * .8); cx.set(0, 1.25, -.4); fovT = 50 + por * 12; k = 6; }
    if (m === 'ko') { fovT -= 6; cw.x *= 1.2; k = 3; } }
  const a = snap ? 1 : 1 - Math.exp(-k * dt); cp.lerp(cw, a); cl.lerp(cx, a); fov += (fovT - fov) * a; cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(cp); const s = calm ? 0 : shake; cam.position.x += Math.sin(clock * 91) * s * .5; cam.position.y += Math.sin(clock * 73) * s * .5; cam.lookAt(cl); cam.rotation.z += Math.sin(clock * 57) * s * .06; shake *= Math.exp(-7 * dt);
}

/* ---------- loop ---------- */
let last = 0, slowN = 0, frames = 0, acc = 0, heatV = 0;
export function tick(real, draw = true) {
  let dt = Math.min(real, .05); if (stop > 0) { stop -= dt; dt *= .04; } if (slowT > 0) { slowT -= real; dt *= slow; }
  clock += dt; G.t += real; G.warn -= dt; flow();
  for (const f of F) act(f, dt);
  beamsUpdate(dt); if (G.mode !== 'load') world.update(dt);
  for (const f of F) { const w = G.mode === 'end' && G.win === !f.side, base = G.mode === 'title' ? .55 + .2 * Math.sin(clock * .8) : .10 + f.aura / 100 * .5; const a = f.st === 'ko' ? 0 : w ? .85 : f.st === 'farm' ? clamp(.45 + f.farmT * .17 + f.aura * .002) : /charge|fire|clash/.test(f.st) ? 1 : base; f.update(dt, cam, a);
    if (Math.random() < f.power * 1.1) { const an = rnd(0, 6.28), r = rnd(.2, .9); part(V(f.center.x + Math.sin(an) * r, rnd(0, 1.2), f.center.z + Math.cos(an) * r), V(rnd(-.2, .2), rnd(1, 3), rnd(-.2, .2)), f.look.aura, rnd(.015, .045), rnd(.5, 1.2), .8); }
    if (boltT <= 0 && f.power > .6 && Math.random() < .12) bolts(f); }
  bolt.visible = (boltT -= dt) > 0; stepParts(dt);
  for (let i = rings.length; i--;) { const r = rings[i]; r.t += dt; const k = r.t / r.d; if (k >= 1) { scene.remove(r.m); r.m.material.dispose(); rings.splice(i, 1); } else r.m.material.uniforms.k.value = 1 - (1 - k) ** 2.5; }
  camera(Math.min(real, .05) * (slowT > 0 ? .6 : 1));
  const u = world.u; F.forEach((f, i) => { u[i ? 'fb' : 'fa'].value.set(f.center.x, f.center.z, f.power * .9 + f.flash * .5, clamp(1.7 - f.h)); u[i ? 'cb' : 'ca'].value.copy(f.color); }); if (!F[1]) u.fb.value.set(0, 0, 0, 0);
  const g = grade.uniforms; g.time.value = clock % 10; g.ab.value *= Math.exp(-6 * real); g.fl.value *= Math.exp(-7 * real); g.sat.value += ((slowT > 0 && slow < .3 && G.mode === 'fight' ? .35 : 1.08) - g.sat.value) * .2;
  heatV += ((G.mode === 'fight' ? .35 + (F[0]?.aura || 0) / 160 : G.mode === 'end' ? .8 : .25) - heatV) * .05; snd.setHeat(heatV, F[0]?.st === 'farm' ? clamp(.4 + F[0].farmT * .2) : F.some(f => f.st === 'charge') ? 1 : 0);
  if (G.mode !== 'load') hud(); if (draw) comp.render();
}
function loop(t) { requestAnimationFrame(loop); const r = (t - last) / 1000 || .016; last = t; if (document.hidden || G.mode === 'load') return; tick(r);
  if (r < .25) { acc += r; if (++frames === 50) { const a = acc / 50; frames = acc = 0; if (a > .027 && lv < LV.length - 1 && ++slowN > 1) { lv++; slowN = 0; size(); } else if (a <= .027) slowN = 0; } } }

/* ---------- flow ---------- */
let held = false;
function hero() { return { src: 'a', aura: COLORS[color][1], cape: 0x17171c, hp: 100, dmg: 1, mat: m => { m.envMapIntensity = 1.1; } }; }
function title() { F.splice(0).forEach(f => f.dispose()); world.set(RIVALS[stage % 5].arena); F[0] = make(hero(), 0); F[0].st = 'show'; F[0].yaw = F[0].yawT = .15; F[0].pose(POSE.arms); G.mode = 'title'; $('#title').hidden = false; $('#end').hidden = true; $('#hud').classList.add('off'); $('#total').textContent = total ? fmt(total) + ' aura' : ''; camera(1, true); }
function begin() {
  F.splice(0).forEach(f => f.dispose()); const i = stage % 5, lap = Math.floor(stage / 5), b = RIVALS[i], r = { ...b, hp: b.hp * (1 + lap * .3), dodge: Math.min(.7, b.dodge + lap * .12), wind: Math.max(.36, b.wind - lap * .15), dmg: b.dmg + lap * .15, pull: b.pull + lap * .06, farm: b.farm + lap * .2 };
  if (new T.Color(r.aura).getHexString() === new T.Color(COLORS[color][1]).getHexString()) r.aura = '#e8f0ff';
  world.set(b.arena); F[0] = make(hero(), 0); F[1] = make(r, 1); F[1].pose(POSE.arms); F[1].cur = POSE.calm.slice(); F[0].pose(POSE.calm); F.forEach(f => f.st = 'show'); clash = null; held = false; pts_ = pshow = 0; $('#hud').classList.add('off');
  document.documentElement.style.setProperty('--e', r.aura); $('#en').textContent = r.name; $('#title').hidden = $('#end').hidden = true; $('#clash').hidden = true; $('#ctl').style.visibility = '';
  G = { on: false, mode: 'intro', t: 0, warn: 0, tut: 0 }; camera(1, true); shout(r.name, r.aura); F[1].aura = 30; ring(V(0, 0, -D), r.aura, 5);
}
function flow() {
  if (G.mode === 'intro') { if (G.t > .5 && !G.p) { G.p = 1; F[1].pose(POSE.rise, 4); } if (G.t > 1.75 && !G.a) { G.a = 1; F[1].aura = 0; F.forEach(f => f.pose(POSE.guard)); } if (G.t > 2.5) { G.mode = 'fight'; G.on = true; F.forEach(f => set(f, 'idle')); F[1].think = stage ? 1 : 2.6; shout('Fight'); $('#hud').classList.remove('off'); } }
  if (G.mode === 'ko' && G.t > 2.1) { G.mode = 'end'; G.t = 0; const w = F[G.win ? 0 : 1]; set(w, 'show'); F[G.win ? 1 : 0].hp = 0; if (G.win) { w.yawT = w.yaw - Math.PI + .2; w.pose(POSE.arms, 5); } else w.pose(POSE.arms, 5);
    let n; if (G.win) { n = 10000 * (stage + 1); pts_ += n; total += pts_; stage++; snd.sfx.win(); } else { n = -Math.min(total, 1000 * (stage + 1)); total += n; snd.sfx.lose(); } store.set('total', total); store.set('stage', stage);
    const e = $('#end'); e.hidden = false; e.querySelector('h2').textContent = G.win ? (stage % 5 ? 'Aura god' : 'Final boss') : 'Aura lost'; e.querySelector('p').textContent = (G.win ? '+' + fmt(pts_) : '−' + fmt(-n)) + ' aura'; $('#next span').textContent = G.win ? 'Next' : 'Again'; $('#next').style.visibility = 'hidden'; setTimeout(() => $('#next').style.visibility = '', 900); }
  if (G.mode === 'end' && G.win && G.t > 1.6 && !G.g) { G.g = 1; F[0].pose(POSE.god, 3); }
}

/* ---------- input ---------- */
const want = a => { F[0] && (F[0].want = { a, t: .35 }); };
const press = { farm: () => { held = true; }, hit: () => want('hit'), dodge: () => want('dodge'), beam: () => want('beam') };
for (const k in press) { const b = $('#' + k); b.addEventListener('pointerdown', e => { e.preventDefault(); snd.start(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('dn'); press[k](); }); for (const u of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(u, () => { b.classList.remove('dn'); if (k === 'farm') held = false; }); }
$('#clash').addEventListener('pointerdown', e => { e.preventDefault(); tap(); });
const KEY = { Space: 'farm', KeyF: 'farm', KeyJ: 'hit', KeyX: 'hit', KeyK: 'dodge', KeyC: 'dodge', KeyL: 'beam', KeyV: 'beam' };
addEventListener('keydown', e => { const k = KEY[e.code]; if (!k || !/fight/.test(G.mode)) return; e.preventDefault(); if (e.repeat) return; if (clash) tap(); else press[k](); $('#' + k).classList.add('dn'); });
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) { $('#' + k).classList.remove('dn'); if (k === 'farm') held = false; } });
addEventListener('blur', () => held = false); addEventListener('contextmenu', e => e.preventDefault());
$('#play').onclick = $('#next').onclick = () => { snd.start(); begin(); };
function paint() { document.documentElement.style.setProperty('--a', COLORS[color][1]); document.querySelectorAll('#sw button').forEach((b, i) => b.setAttribute('aria-pressed', i === color)); }
COLORS.forEach(([n, c], i) => { const b = document.createElement('button'); b.ariaLabel = n; b.style.setProperty('--c', c); b.append(document.createElement('i')); b.onclick = () => { color = i; store.set('color', i); paint(); if (F[0]) { F[0].setColor(c); F[0].look.aura = c; F[0].power = 1; ring(V(0, 0, D), c, 4); burst(V(0, .3, D), c, 40, 6); } snd.start(); snd.sfx.tier(i % 3 + 1); }; $('#sw').append(b); }); paint();
const mu = () => { snd.mute(muted); $('#mute').setAttribute('aria-pressed', muted); $('#wv').setAttribute('d', muted ? 'M17 9l5 6M22 9l-5 6' : 'M17 8.5a5 5 0 0 1 0 7M19.5 6a9 9 0 0 1 0 12'); }; $('#mute').onclick = () => { muted = !muted; store.set('mute', muted); snd.start(); mu(); }; mu();

/* ---------- load ---------- */
const SIZE = {a: 2123584, b: 2536096, c: 2347636};
async function load() {
  const got = {}, sum = Object.values(SIZE).reduce((a, b) => a + b), bar = $('#load i');
  try { self.createImageBitmap = undefined; } catch (e) {} // keeps textures on the plain image path
  const L = new GLTFLoader();
  await Promise.all(Object.keys(SIZE).map(async k => {
    const r = await fetch(`fighter-${k}.json`); if (!r.ok) throw Error(r.status); let txt = ''; const rd = r.body.getReader(), dec = new TextDecoder(); got[k] = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; got[k] += value.length; txt += dec.decode(value, { stream: true }); bar.style.width = clamp(Object.values(got).reduce((a, b) => a + b) / sum) * 94 + 2 + '%'; }
    const s = atob(JSON.parse(txt)[0]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    models[k] = (await L.parseAsync(u.buffer, '')).scene; models[k].traverse(o => { if (o.material?.map) o.material.map.anisotropy = 4; });
  }));
  size(); title(); $('#load').hidden = true; $('#play').hidden = false; $('#play').focus({ preventScroll: true });
}
load().then(() => requestAnimationFrame(loop)).catch(e => { console.error(e); $('#total').textContent = 'Could not load. Reload to try again.'; $('#load').hidden = true; });
export const dbg = { F, get G() { return G; }, begin, set stage(v) { stage = v; }, set held(v) { held = v; }, press, tap, title, strike, ult, dodge, hurt, shot: () => comp.render(), get clash() { return clash; }, POSE };
