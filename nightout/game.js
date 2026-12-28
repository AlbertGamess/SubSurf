import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import * as World from './world.js';
import {snd, fx, loop, speak, hush, suspend, start as audioStart} from './audio.js';
const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const TEST = location.hash === '#test';

/* ---------- renderer ---------- */
const rr = new T.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
rr.shadowMap.enabled = true; rr.shadowMap.type = T.PCFSoftShadowMap; rr.toneMapping = T.ACESFilmicToneMapping; rr.toneMappingExposure = 1.15;
const cam = new T.PerspectiveCamera(72, 1, .05, 220); let ratio = Math.min(devicePixelRatio || 1, 1.5);
const comp = new EffectComposer(rr, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })), pass = new RenderPass(new T.Scene(), cam), bloom = new UnrealBloomPass(new T.Vector2(4, 4), .42, .55, .95);
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );', 'vec4 texel = texture2D( tDiffuse, vUv ); if(!(dot(texel.rgb,vec3(1.))<1e5)) texel=vec4(0.);');
const film = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, fade: { value: 1 }, blur: { value: 0 }, dark: { value: 0 }, nv: { value: 0 }, asp: { value: 1.6 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D tDiffuse;uniform float t,fade,blur,dark,asp,nv;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u-d*r*.012).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+d*r*.012).b);
if(blur>.01){vec3 s=c;for(int i=0;i<12;i++){float a=float(i)*2.4;s+=texture2D(tDiffuse,u+vec2(cos(a),sin(a)*asp)*blur*.02*sqrt(float(i)/12.)).rgb;}c=s/13.;}
if(!(dot(c,vec3(1.))<1e5))c=vec3(0.);c*=1.-r*1.1;c+=(h(u)-.5)*.045*(1.-.6*c);
if(dark>.0){float y=fract(u.y*9.);float sl=smoothstep(.2,.28,y)*smoothstep(.78,.7,y)*smoothstep(.12,.2,u.x)*smoothstep(.88,.8,u.x)*step(.22,u.y)*step(u.y,.78);c*=mix(1.,.02+sl*1.6,dark);}
if(nv>.01){float q=dot(c,vec3(.35,.5,.15));q=1.-exp(-q*5.5);q=q*.92+.02;float ln=.93+.07*sin(u.y*900.);vec2 a=vec2(d.x*min(asp,1.6),d.y);float vg=1.-smoothstep(.42,.78,length(a));c=mix(c,vec3(.12,1.,.42)*q*ln*vg+vec3(.5,.6,.5)*pow(q,6.)*vg,nv);}gl_FragColor=vec4(c*(1.-fade),1.);}` });
comp.addPass(pass); comp.addPass(bloom); comp.addPass(new OutputPass()); comp.addPass(film);
function size() { const w = innerWidth, h = innerHeight; rr.setPixelRatio(ratio); rr.setSize(w, h, false); comp.setPixelRatio(ratio); comp.setSize(w, h); cam.aspect = w / h; cam.fov = w < h ? 84 : 70; film.uniforms.asp.value = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size);

/* ---------- state ---------- */
const S = { mode: 'load', step: 0, t: 0, time: 0, yaw: 0, pitch: 0, crouch: false, hid: null, light: false, stam: 1, sus: 0, power: false, busy: 0, keys: {}, hold: 0, cp: 0, inp: V(), torch: false, blur: 0 };
const P = V(0, 0, 0); let eyeH = 1.62, bob = 0, stepD = 0, shake = 0, street, ware, H = {}, G = [], trail = [], flash, L = {};
const names = { leo: 'Leo', maya: 'Maya', dani: 'Dani' }, col = { Leo: '#9ad6ff', Maya: '#ffdc62', Dani: '#ff9ad5', Guard: '#ff6a5a' };
const fades = { v: 1, to: 1, k: 1 }; const fade = (to, sec) => { fades.to = to; fades.k = 1 / Math.max(.01, sec); };
let timers = []; const after = (s, f) => timers.push([S.t + s, f]);
let sayEnd = 0; function say(who, text, hold) { speak(who, text); const e = $('say'); e.textContent = ''; const b = document.createElement('span'); b.style.color = col[who]; b.textContent = text; e.append(b); sayEnd = S.t + (hold || Math.max(1.6, text.length * .065)); }
function talk(lines) { let t = 0; for (const [w, x, gap] of lines) { after(t, () => say(w, x)); t += Math.max(1.7, x.length * .068) + (gap || .15); } return t; }
let goalP = null; function goal(text, p) { $('goal').textContent = text; goalP = p; }

/* ---------- voices button ---------- */
const vb = () => { for (const i of ['vo', 'vo2']) $(i).textContent = snd.voices ? 'Voices on' : 'Voices off'; }; for (const i of ['vo', 'vo2']) $(i).onclick = () => { snd.voices = !snd.voices; if (!snd.voices) hush(); vb(); }; vb();

/* ---------- boot ---------- */
size();
World.load(p => { $('play').textContent = 'Loading ' + Math.round(p * 95) + '%'; }).then(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('700 80px Yellowtail'), document.fonts.load('80px "Permanent Marker"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  street = World.buildStreet(); ware = World.buildWarehouse();
  for (const k of ['leo', 'maya', 'dani']) H[k] = new World.Human(k, { leo: 1.82, maya: 1.68, dani: 1.77 }[k]);
  G = [0, 1, 2].map(() => { const g = new World.Human('guard', 1.86); const s = new T.SpotLight(0xfff0d0, 0, 14, .42, .6, 1.5); s.position.set(.22, 1.35, .3); s.target.position.set(.1, .5, 6); g.root.add(s, s.target); g.spot = s; const c = World.beam(.03, 2.1, 5.5, 0xffe7bd, .11); c.rotation.x = -Math.PI / 2 + .13; c.position.copy(s.position); g.root.add(c); g.cone = c; const b = new T.Mesh(new T.SphereGeometry(.045, 10, 8), World.glow(0xfff0d0, 14)); b.position.copy(s.position); g.root.add(b); g.bulb = b; return g; });
  flash = new T.SpotLight(0xfff1d8, 0, 34, .5, .75, 1.2); flash.castShadow = true; flash.shadow.mapSize.set(1024, 1024); flash.shadow.camera.near = .15; flash.shadow.bias = -.0006; flash.shadow.normalBias = .02;
  flash.map = World.canvasTex(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#eee'); g.addColorStop(.2, '#ddd'); g.addColorStop(.3, '#a9a69c'); g.addColorStop(.62, '#8b8579'); g.addColorStop(.8, '#b0a898'); g.addColorStop(.9, '#3a362f'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  ware.scene.add(flash, flash.target); ware.lamps.forEach(f => lampOn(f, f.group === 'on' ? 1 : 0));
  // reflections captured from the real scenes
  street.pool.update(V(0, 0, -12), 0); World.bakeEnv(rr, street.scene, 0, 2, -12); ware.lamps.forEach(f => lampOn(f, 1)); ware.pool.update(V(19, 0, 14), 0); ware.scene.traverse(o => { if (o.isPointLight) o.intensity *= 1; }); World.bakeEnv(rr, ware.scene, 19, 1.8, 13); ware.lamps.forEach(f => lampOn(f, f.group === 'on' ? 1 : 0));
  menuScene(); $('play').textContent = 'Play'; S.mode = 'menu'; menuUI(); fade(0, 1.5); if (!TEST) requestAnimationFrame(frame); window.ready = 1;
}).catch(e => { console.error(e); $('play').textContent = 'Could not load. Reload the page'; });
function lampOn(f, k) { f.k = k; f.mesh.material.emissiveIntensity = k ? 9 * k : .02; if (f.mesh.cone) f.mesh.cone.visible = k > .3; }
let van;
function place(h, sc, x, z, face) { sc.scene.add(h.root); h.root.visible = true; h.pos.set(x, sc === street && Math.abs(x) > 4.4 ? .16 : 0, z); h.heading = face; h.root.rotation.y = face; h.speed = 0; }
function menuScene() { pass.scene = street.scene; place(H.leo, street, 1.2, -5.2, Math.PI + .2); place(H.maya, street, .2, -5.6, Math.PI); place(H.dani, street, -.9, -5.1, Math.PI - .15); if (!van) { van = World.vehicle('van', 0x090a0c, true); street.scene.add(van); van.l = new T.SpotLight(0xfff0d8, 0, 60, .5, .6, 1.2); van.l.position.set(0, .9, 2.8); van.l.target.position.set(0, .3, 14); van.add(van.l, van.l.target); } van.visible = false; G.forEach(g => { g.root.visible = false; }); }

/* ---------- start ---------- */
const touch = matchMedia('(pointer:coarse)').matches; let free = false;
function lock() { if (touch || TEST) return; const c = $('c'); try { const r = c.requestPointerLock(); if (r && r.catch) r.catch(() => { free = true; }); } catch (e) { free = true; } }
document.addEventListener('pointerlockerror', () => { free = true; });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && S.mode === 'play' && !free && $('pad').hidden && $('fuse').hidden && !S.unlocking) pause(true); S.unlocking = false; });
const unlock = () => { if (document.pointerLockElement) { S.unlocking = true; document.exitPointerLock(); } };
function pause(v) { S.paused = v; $('pause').hidden = !v; suspend(v); if (v) hush(); else lock(); }
$('pause').querySelector('.go').onclick = () => pause(false);
$('play').onclick = begin; $('end').querySelector('.go').onclick = () => location.reload();
function begin() { sv.n = night; keep(); $('skip').hidden = !sv.s.length;
  audioStart(); lock(); $('menu').hidden = true; $('hud').hidden = false; $('pals').style.opacity = 0; $('touch').hidden = !touch; for (const k of ['rain', 'engine', 'drone', 'chase', 'alarm', 'siren', 'hum']) L[k] = loop(k); L.rain.set(.7);
  S.mode = 'play'; S.scene = 'street'; P.set(5.5, .16, 0); S.yaw = 0; S.pitch = 0; place(H.leo, street, 5.2, -2.6, Math.PI); place(H.maya, street, 6.4, -3.2, Math.PI); place(H.dani, street, 4.0, -3.4, Math.PI); fades.v = 1; fade(0, 1.5); S.busy = 0; goal('Walk with your friends', V(5.4, 1.5, -34));
  after(1, () => talk([['Maya', 'Best night ever! I can still taste that burger.', .3], ['Dani', 'The arcade is open all night. Come on, one more game!', .3], ['Leo', 'It is pouring. Let\'s hurry.', 1.2], ['Leo', 'Guys, that black van has gone past us three times.', .2]]));
}

/* ---------- the van ---------- */
function vanUpdate(dt) {
  if (!S.van && P.z < -29) { S.van = 1; S.vt = 0; timers = []; van.visible = true; van.position.set(1.2, 0, -92); van.rotation.y = 0; van.l.intensity = 190; L.engine.set(.2); goal('', null); after(.6, () => say('Maya', 'Why is it driving straight at us?')); }
  if (!S.van) return; S.vt += dt; const stop = P.z - 6.2, k = clamp(S.vt / 3.6, 0, 1), e = 1 - (1 - k) * (1 - k); if (S.van === 1) { S.vz ??= stop; S.vz = Math.min(S.vz, stop); van.position.z = lerp(-92, S.vz, e); van.position.x = lerp(1.2, 3.1, e); van.rotation.y = lerp(0, .25, e * e * e); L.engine.set(.25 + .8 * e); L.engine.pitch(1.9 - e); if (S.vt > 2.6 && !S.scr) { S.scr = 1; fx.screech(); S.freeze = true; } if (k >= 1) { S.van = 2; S.vt = 0; fx.slam(); G.forEach((g, i) => { if (i > 1 && !NM().n3) return; place(g, street, van.position.x - 1.3 + i * 2.7, van.position.z + 1.2 - i, 0); g.spot.intensity = 30; g.cone.visible = true; }); say('Leo', 'Run!'); shake = .3; } }
  else if (S.van === 2) { for (const [i, g] of G.entries()) { const tx = P.x + (i ? .5 : -.5), tz = P.z - 1.05, d = Math.hypot(tx - g.pos.x, tz - g.pos.z), v = d > .3 ? 3.7 : 0; if (v) { g.pos.x += (tx - g.pos.x) / d * v * dt; g.pos.z += (tz - g.pos.z) / d * v * dt; } g.pos.y = Math.abs(g.pos.x) > 4.45 ? .16 : 0; g.face(P.x - g.pos.x, P.z - g.pos.z, dt); g.update(dt, v); } if (S.vt > 1.5 && !S.dk) { S.dk = 1; fade(1, .35); shake = .6; fx.caught(); hush(); $('say').textContent = ''; after(.7, () => { fx.slam(); L.rain.set(.06); L.engine.pitch(1.3); L.engine.set(.55); }); after(4.2, () => { L.engine.set(0); fx.slam(); }); after(6.2, wake); } }
}

/* ---------- the warehouse ---------- */
const hall = { leo: [5, 17, 1.4], maya: [34.5, 15, -1.6], dani: [21.3, 25.2, 3.3] };
function wake() {
  street.scene.remove(...Object.values(H).map(h => h.root), ...G.map(g => g.root)); S.scene = 'ware'; pass.scene = ware.scene; rr.toneMappingExposure = 1.25; P.set(4.2, 0, 21.6); S.yaw = -1.6; S.pitch = -.5; S.freeze = true; S.step = 1; eyeH = .5; S.lying = true; S.light = false; $('pals').style.opacity = 1; S.start = S.time;
  for (const k in hall) { place(H[k], ware, ...hall[k]); H[k].state = 'held'; } G.forEach((g, i) => { place(g, ware, i ? 30 : 10, i ? 20 : 6, 0); g.i = i; g.root.visible = false; g.on = false; }); L.drone.set(.8); L.rain.set(.09); film.uniforms.blur.value = 1.3; $('skip').hidden = true; setupNight(); fade(0, 3.5); S.blur = 1.3;
  after(2.5, () => say('Leo', 'Psst. Hey! It\'s Leo. I am locked up next door.')); after(5.6, () => { S.lying = false; S.freeze = false; say('Leo', 'Look on the floor. I think they dropped a flashlight.'); goal('Get the flashlight', ware.items.torch.position); });
}
function openDoor(n) { const d = ware.doors[n]; d.target = 1; World.mark(d.b, 0); World.nav[d.b.cell] = 0; World.low[d.b.cell] = 0; fx.door(); }
const take = n => { ware.items[n].visible = false; fx.pick(); };
function join(k) { H[k].state = 'follow'; $({ leo: 'p0', maya: 'p1', dani: 'p2' }[k]).className = 'ok'; $({ leo: 'p0', maya: 'p1', dani: 'p2' }[k]).style.color = col[names[k]]; }
function guardOn(i) { const g = G[i]; g.on = true; g.root.visible = true; g.mode = 'patrol'; g.wp = 0; g.path = null; g.see = 0; g.pos.set(...[[9.6, 0, 4.6], [30, 0, 23.5], [18.8, 0, 9]][i]); }
const routes = [[[9.6, 24], [10, 19.5], [14, 19.5], [14.5, 15], [19, 13.5], [19, 8.8], [18.8, 4.8], [10, 4.8], [9.6, 13], [13.5, 12.5], [9.6, 16]], [[29.6, 14.5], [29.6, 5], [34, 6.5], [29.6, 6], [29.6, 15], [24, 13.8], [24.4, 17.5], [24, 14], [29.6, 15], [29.6, 21], [34, 21.5], [29.6, 24]], [[18.8, 13.5], [14.5, 19.5], [19.5, 20], [19, 14], [24.5, 9.5], [18.8, 9], [18.8, 4.8], [14, 5], [19, 9]]];
const w = (x, y, z) => V(x, y, z);
const acts = [
  { p: () => ware.items.torch.position, s: 1, t: 'Take', f() { take('torch'); ware.torchGlow.k = 0; S.torch = true; S.light = true; fx.click(); S.step = 2; goal('Find the key', ware.items.key1.position); say('Leo', 'Now find the key. He hid it on the shelf.'); } },
  { p: () => ware.items.key1.position, s: 2, t: 'Take key', f() { take('key1'); S.step = 3; goal('Open your door', ware.doors.me.c); } },
  { p: () => ware.doors.me.c, if: () => S.step < 3, t: 'Locked', f() { fx.locked(); } },
  { p: () => ware.doors.me.c, s: 3, t: 'Unlock', f() { openDoor('me'); S.step = 4; guardOn(0); if (NM().n3) guardOn(2); goal('Get the key from the office', ware.items.key2.position); talk([['Leo', 'My key is in the office, at the end of the hallway.', .1], ['Leo', 'Careful. A guard is walking around. Stay out of his light.']]); } },
  { p: () => ware.items.key2.position, s: 4, t: 'Take key', f() { take('key2'); S.step = 5; goal('Free Leo', ware.doors.leo.c); } },
  { p: () => ware.doors.leo.c, if: () => S.step === 4, t: 'Locked', f() { fx.locked(); } },
  { p: () => ware.doors.leo.c, s: 5, t: 'Free Leo', f() { openDoor('leo'); S.step = 6; S.cp = 1; join('leo'); goal('Push the big crate with Leo', w(27, 1.3, 15)); talk([['Leo', 'You did it! I owe you a hundred burgers.', .1], ['Leo', 'Maya is on the other side. We can push that big crate together.']]); } },
  { p: () => w(27, 1.3, 15), s: 6, r: 2.3, t: 'Push', f() { S.step = 7; S.push = 0; fx.scrape(2.8); H.leo.state = 'push'; say('Leo', 'Three, two, one, push!'); goal('', null); } },
  { p: () => ware.items.cutters.position, s: 8, t: 'Take cutters', f() { take('cutters'); S.step = 9; goal('Cut Maya\'s chain', ware.doors.maya.c); } },
  { p: () => ware.doors.maya.c, if: () => S.step === 8, t: 'Chained', f() { fx.locked(); say('Maya', 'I am okay! Find something to cut this chain.'); } },
  { p: () => ware.doors.maya.c, s: 9, t: 'Cut chain', f() { fx.cut(); ware.chain.visible = false; after(.5, () => openDoor('maya')); S.step = 10; S.cp = 2; join('maya'); goal('Turn the power on', w(37.8, 1.5, 21)); talk([['Maya', 'Finally! Where is Dani?', .1], ['Leo', 'Behind an electric lock. We need the power back on.']]); } },
  { p: () => w(37.7, 1.5, 21), s: 10, t: 'Fix power', f: openFuse },
  { p: () => w(3.1, 1.6, 8.7), s: 11, r: 3.6, auto: 1, f() { S.step = 12; fx.pick(); say('Maya', 'That is it! ' + World.code.join(', ') + '. Remember it!'); goal('Free Dani', w(19.65, 1.35, 21.9)); } },
  { p: () => w(19.65, 1.35, 21.95), if: () => S.step >= 6 && S.step < 13, r: 1.8, t: 'Keypad', f() { if (S.power) openPad(); else { fx.locked(); say('Leo', 'No power. The keypad is dead.'); } } },
  { p: () => w(21.4, 1.4, 8.2), s: 13, t: 'Hold to open the gate', hold: 4.6, f() { S.step = 14; World.mark(ware.gate.b, 0); say('Dani', 'It\'s open! Go, go, go!'); goal('RUN!', w(22, 1.5, -32)); L.rain.set(.6); } }
];
/* breaker puzzle: each switch also flips its neighbours */
let fuse = [0, 0, 0, 0]; const flip = i => [i - 1, i, i + 1].forEach(j => { if (j >= 0 && j < 4) fuse[j] ^= 1; });
do { fuse = [1, 1, 1, 1]; for (let i = 0; i < 4; i++) if (Math.random() < .5) flip(i); } while (fuse.filter(Boolean).length > 2);
fuse.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Switch ' + (i + 1)); b.onclick = () => { flip(i); fx.click(); drawFuse(); if (fuse.every(Boolean)) { after(.35, () => { close(); powerOn(); }); } }; $('fuse').querySelector('.r').append(b); });
function drawFuse() { [...$('fuse').querySelector('.r').children].forEach((b, i) => { b.className = fuse[i] ? 'on' : ''; ware.leds[i].material.emissive.set(fuse[i] ? 0x20ff60 : 0xff2010); }); }
function openFuse() { if (fuse.every(Boolean)) return; drawFuse(); $('fuse').hidden = false; S.ui = true; unlock(); say('Maya', 'Make them all green!'); }
function powerOn() { if (S.power) return; S.power = true; fx.power(); ware.lamps.forEach((f, i) => { if (f.group === 'on') return; const r = Math.random(); after(.4 + r, () => { lampOn(f, .5); fx.click(); }); after(.5 + r, () => lampOn(f, 0)); after(.75 + r, () => lampOn(f, 1)); }); ware.kpled.material.emissiveIntensity = 6; L.hum.set(.5); S.step = 11; goal('Find the code in the office', w(3.1, 1.6, 8.7)); after(1.8, () => say('Maya', 'Yes! The door code was on the office board.')); }
let typed = ''; const drawPad = () => { $('pad').querySelector('.out').textContent = typed; };
[1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(n => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => press(n); $('pad').querySelector('.g').append(b); });
function press(n) { if (typed.length > 2) return; typed += n; fx.beep(700 + n * 70); drawPad(); if (typed.length === 3) { const ok = typed === World.code.join(''); after(.35, () => { if (ok) { fx.good(); ware.kpled.material.emissive.set(0x20ff60); close(); openDoor('dani'); join('dani'); S.step = 13; S.cp = 3; goal('Open the gate', w(21.4, 1.5, 8.2)); talk([['Dani', 'I knew you would come! Let\'s get out of here.', .1], ['Leo', 'The big gate. It will be loud, so be ready to run.']]); } else { fx.bad(); typed = ''; drawPad(); } }); } }
function openPad() { typed = ''; drawPad(); $('pad').hidden = false; S.ui = true; unlock(); }
function close() { $('pad').hidden = $('fuse').hidden = true; S.ui = false; if (!touch && !free) lock(); }
document.querySelectorAll('.x').forEach(b => b.onclick = close);

/* ---------- guards ---------- */
function guards(dt) {
  let top = 0, near = 99, chase = false;
  for (const g of G) {
    if (!g.on) continue; if (g.stun > 0) { g.stun -= dt; g.see = 0; g.root.rotation.y = g.heading + Math.sin(S.t * 9) * .12; g.update(dt, 0); continue; } const dx = P.x - g.pos.x, dz = P.z - g.pos.z, d = Math.hypot(dx, dz), quiet = S.hid || S.freeze || S.grace > 0; near = Math.min(near, d);
    const ang = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - g.heading), Math.cos(Math.atan2(dx, dz) - g.heading))), range = S.crouch ? (S.light ? 7 : 5) : S.light ? 11 : 8.5, eye = S.crouch ? .85 : 1.5;
    const sees = !quiet && d < (g.mode === 'chase' ? 15 : range * NM().see) && (ang < .75 || d < 1.4) && World.sees(g.pos.x, g.pos.z, P.x, P.z, eye);
    if (sees) g.see = Math.min(1, g.see + dt * (1.9 - 1.3 * d / range) * (S.crouch ? .55 : 1)); else g.see = Math.max(0, g.see - dt * .35);
    if (g.mode !== 'chase' && g.see >= 1) { g.mode = 'chase'; g.lost = 0; g.path = null; fx.spot(); say('Guard', S.step === 14 ? 'They are getting away!' : 'Hey! Stop right there!'); }
    if (g.mode !== 'chase' && g.see > .4) { g.mode = 'look'; g.lk = 2.2; g.tp = [P.x, P.z]; }
    if (!quiet && S.running && !has('shoes') && d < 7 && g.mode === 'patrol') { g.mode = 'look'; g.lk = 3; g.tp = [P.x, P.z]; g.path = null; }
    let v = 0, tgt = null; g.rp = (g.rp || 0) - dt;
    if (g.mode === 'patrol') { if (g.wait > 0) { g.wait -= dt; const a = g.heading + Math.sin(S.t * 1.4) * dt * 1.2; g.heading = a; g.root.rotation.y = a; } else { const r = routes[g.i][g.wp % routes[g.i].length]; if (!g.path) g.path = World.path(g.pos.x, g.pos.z, ...r); if (!g.path) { g.wp++; } else if (!g.path.length) { g.path = null; g.wp++; if (g.wp % 3 === 0) g.wait = 2; } v = 1.35; } }
    else if (g.mode === 'look') { g.lk -= dt; if (g.see > .4 || S.running && !has('shoes') && d < 7) g.tp = [P.x, P.z]; g.face(g.tp[0] - g.pos.x, g.tp[1] - g.pos.z, dt, 4); if (g.lk <= 0 && g.see < .3) { g.mode = 'patrol'; g.path = null; } else if (g.lk < 1.8) { if (g.rp <= 0) { g.path = World.path(g.pos.x, g.pos.z, ...g.tp); g.rp = .8; } v = 1.5; } }
    else { chase = true; g.lost = sees ? 0 : g.lost + dt; if (g.lost < .9 || S.step === 14) g.tp = [P.x, P.z]; if (g.rp <= 0) { g.path = World.path(g.pos.x, g.pos.z, ...g.tp); g.rp = .35; } v = S.step === 13 && S.rush ? 2.8 : 3.7; if (g.lost > 5 && S.step !== 14) { g.mode = 'patrol'; g.path = null; g.see = 0; } if (!quiet && d < 1.05) { caught(); return; } }
    v *= NM().sp * (g.boss ? 1.06 : 1); if (g.path && g.path.length && v) { let [x, z] = g.path[0]; if (g.mode === 'chase' && sees && d < 4) { x = P.x; z = P.z; } const ax = x - g.pos.x, az = z - g.pos.z, l = Math.hypot(ax, az); if (l < .28) g.path.shift(); else { g.face(ax, az, dt, 7); g.pos.x += ax / l * v * dt; g.pos.z += az / l * v * dt; } } else if (g.mode !== 'patrol') v = 0; else if (g.wait > 0) v = 0;
    for (const o of G) if (o !== g && o.on) { const ex = g.pos.x - o.pos.x, ez = g.pos.z - o.pos.z, l = Math.hypot(ex, ez); if (l < .9 && l > .01) { const q = { x: g.pos.x + ex / l * dt, z: g.pos.z + ez / l * dt }; World.hits(g.pos.x, g.pos.z, .3, q); g.pos.x = q.x; g.pos.z = q.z; } }
    g.update(dt, v); g.spot.intensity = d < 26 ? 70 : 0; g.sd = (g.sd || 0) + v * dt; if (g.sd > (v > 2 ? 1.2 : .75)) { g.sd = 0; if (d < 14) fx.step(clamp(1.5 - d / 10, .1, 1.4)); } top = Math.max(top, g.mode === 'chase' ? 1 : g.see);
  }
  S.sus = top; const e = $('eye'); e.style.opacity = top > .04 ? 1 : 0; $('iris').setAttribute('r', 3 + top * 10); $('iris').setAttribute('fill', top > .99 ? '#ff4b3a' : top > .4 ? '#ffb566' : '#fff'); L.chase.set(chase ? .5 : 0, .2); L.drone.set(chase ? .35 : .8);
  if (near < 9 || chase) { S.hb = (S.hb || 0) - dt; if (S.hb <= 0) { fx.heart(); S.hb = chase ? .55 : lerp(.65, 1.25, clamp(near / 9, 0, 1)); } }
}
function caught() {
  if (S.dead) return; S.dead = true; caughtN++; S.freeze = true; fx.caught(); shake = .6; fade(1, .4); hush(); after(.8, () => say('Guard', 'Back to your room!')); L.chase.set(0); L.alarm.set(0);
  after(2.4, () => { const c = [[5, 21.8, -1.6], [5.5, 15.6, -1.6], [34.5, 14.5, 1.6], [20.5, 25.5, 0]][S.cp]; if (S.hid) S.hid = null; P.set(c[0], 0, c[1]); S.yaw = c[2]; S.pitch = 0; trail = []; let i = 0; for (const k in H) if (H[k].state === 'follow') H[k].pos.set(c[0] - .8 + .7 * i++, 0, c[1] + .9); G.forEach((g, i) => { if (g.on) { guardOn(i); if (i === 0 && S.cp === 0) g.wp = 4, g.pos.set(19, 0, 9); } }); if (S.step >= 13) { S.step = 13; S.hold = Math.min(.86, .05 + .2 * (S.fails = (S.fails || 0) + 1)); S.rush = false; World.mark(ware.gate.b, 1); goal('Open the gate', w(21.4, 1.5, 8.2)); L.rain.set(.09); } S.grace = 4; S.dead = false; if (has('snap')) snapN = Math.max(snapN, 1); canN = Math.max(canN, 1); gadgUI(); S.freeze = false; S.sus = 0; fade(0, 1.2); say(S.cp ? 'Leo' : 'Leo', S.cp ? 'That was close. Let\'s try again, quietly.' : 'You okay? Hide in the lockers when he comes.'); });
}

/* ---------- friends ---------- */
function friends(dt) {
  const last = trail[trail.length - 1]; if (!last || Math.hypot(last[0] - P.x, last[1] - P.z) > .22) { if (!S.hid) trail.push([P.x, P.z]); if (trail.length > 400) trail.shift(); } let n = 0;
  for (const k of ['leo', 'maya', 'dani']) {
    const h = H[k]; let v = 0; if (h.state === 'follow') {
      n++; const i = trail.length - 1 - Math.round((n * .95 + .35) / .22), p = trail[Math.max(0, i)] || [P.x, P.z]; let best = p; let dx = best[0] - h.pos.x, dz = best[1] - h.pos.z, d = Math.hypot(dx, dz);
      if (d > 3) { h.path ??= null; h.rp = (h.rp || 0) - dt; if (h.rp <= 0) { h.path = World.path(h.pos.x, h.pos.z, p[0], p[1]); h.rp = .5; } if (h.path && h.path.length) { [dx, dz] = [h.path[0][0] - h.pos.x, h.path[0][1] - h.pos.z]; if (Math.hypot(dx, dz) < .3) h.path.shift(); } else if (d > 6 && i >= 0) { h.pos.x = p[0]; h.pos.z = p[1]; } }
      const l = Math.hypot(dx, dz); if (d > .18 && (S.moving || d > 1)) { v = clamp(d * 2.4, 1, 5.2); h.pos.x += dx / l * Math.min(l, v * dt); h.pos.z += dz / l * Math.min(l, v * dt); h.face(dx, dz, dt, 9); } else h.face(P.x - h.pos.x, P.z - h.pos.z, dt, 3);
    } else if (h.state === 'held') { if (Math.hypot(P.x - h.pos.x, P.z - h.pos.z) < 6) h.face(P.x - h.pos.x, P.z - h.pos.z, dt, 2); }
    else if (h.state === 'push') { const dx = 26.5 - h.pos.x, dz = ware.block.g.position.z - 1.35 - h.pos.z, l = Math.hypot(dx, dz); if (l > .1) { v = Math.min(3, l * 5); h.pos.x += dx / l * Math.min(l, v * dt); h.pos.z += dz / l * Math.min(l, v * dt); } h.face(.4, 1, dt); }
    const far = Math.hypot(P.x - h.pos.x, P.z - h.pos.z); h.root.visible = far < 26; if (h.root.visible) h.update(dt, v);
  }
}

/* ---------- input ---------- */
const K = S.keys; addEventListener('keydown', e => { if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); if (e.repeat) return; K[e.code] = 1; if (S.mode !== 'play') return; if (S.ui) { if (/^(Escape|KeyE)$/.test(e.code)) close(); const n = +e.key; if (!$('pad').hidden && n > 0) press(n); if (!$('fuse').hidden && n > 0 && n < 5) $('fuse').querySelector('.r').children[n - 1].click(); return; } if (e.code === 'KeyE' || e.code === 'Space') use(); if (e.code === 'KeyC' || e.code === 'ControlLeft') S.crouch = !S.crouch; if (e.code === 'KeyF' && S.torch) { S.light = !S.light; fx.click(); } if (e.code === 'KeyP' || (e.code === 'Escape' && free)) pause(!S.paused); });
addEventListener('keyup', e => { K[e.code] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
const look = (dx, dy, k = .0022) => { if (S.mode !== 'play' || S.ui || S.paused || S.lying) return; S.yaw -= dx * k; S.pitch = clamp(S.pitch - dy * k, -1.35, 1.35); };
let edge = 0; addEventListener('mousemove', e => { if (touch) return; if (document.pointerLockElement) look(e.movementX, e.movementY); else if (free) { look(e.movementX, e.movementY, .0032); const x = e.clientX / innerWidth; edge = x < .06 ? 1 : x > .94 ? -1 : 0; } });
$('c').addEventListener('mousedown', () => { if (S.mode === 'play' && !S.ui && !document.pointerLockElement && !free) lock(); else if (S.mode === 'play' && !S.ui) use(); K.M = 1; }); addEventListener('mouseup', () => { K.M = 0; });
let jid = null, lid = null, lx, ly; const joy = $('joy'), jd = V();
addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || S.mode !== 'play' || e.target.closest('button,.panel')) return; if (e.clientX < innerWidth * .42 && jid === null) { jid = e.pointerId; jmove(e); } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; } });
function jmove(e) { const r = joy.getBoundingClientRect(), x = (e.clientX - r.left - 64) / 56, y = (e.clientY - r.top - 64) / 56, l = Math.max(1, Math.hypot(x, y)); jd.set(x / l, 0, y / l); joy.firstElementChild.style.transform = `translate(${jd.x * 44}px,${jd.z * 44}px)`; }
addEventListener('pointermove', e => { if (e.pointerId === jid) jmove(e); else if (e.pointerId === lid) { look(e.clientX - lx, e.clientY - ly, .0052); lx = e.clientX; ly = e.clientY; } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId === jid) { jid = null; jd.set(0, 0, 0); joy.firstElementChild.style.transform = ''; } if (e.pointerId === lid) lid = null; });
$('tu').onpointerdown = () => { K.T = 1; use(); }; $('tu').onpointerup = $('tu').onpointercancel = () => { K.T = 0; }; $('tc').onpointerdown = () => { S.crouch = !S.crouch; }; $('tl').onpointerdown = () => { if (S.torch) { S.light = !S.light; fx.click(); } };
let cur = null; const fwd = V();
function findAct() {
  cur = null; if (S.scene !== 'ware' || S.freeze || S.ui || S.dead) return; if (S.hid) { cur = { t: 'Get out', f: leave }; return; } cam.getWorldDirection(fwd); let best = 9;
  const test = (p, r, a) => { const dx = p.x - cam.position.x, dy = p.y - cam.position.y, dz = p.z - cam.position.z, d = Math.hypot(dx, dy, dz); if (Math.hypot(dx, dz) > r) return; const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / d; if (dot < (d < 1 ? .55 : .8)) return; const q = d * (1.6 - dot); if (q < best) { best = q; cur = a; } };
  for (const a of acts) { if (a.s !== undefined ? a.s !== S.step : !a.if()) continue; test(a.p(), a.r || 2, a); } for (const k of ware.lockers) test(V(k.x + Math.sin(k.dir) * .3, 1.3, k.z + Math.cos(k.dir) * .3), 1.7, { t: 'Hide', f() { if (G.some(g => g.on && g.mode === 'chase' && g.lost < .3 && Math.hypot(g.pos.x - P.x, g.pos.z - P.z) < 6)) { fx.locked(); return; } S.hid = { k, x: P.x, z: P.z }; fx.door(); S.yaw = k.dir + Math.PI; S.pitch = 0; S.hl = S.light; S.light = false; } });
  if (cur && cur.auto) { const c = cur; cur = null; c.f(); }
}
function leave() { P.set(S.hid.x, 0, S.hid.z); S.hid = null; S.light = S.hl; fx.unlock(); }
function use() { if (cur && !cur.hold && !S.paused) cur.f(); }

/* ---------- player ---------- */
function player(dt) {
  if (edge) S.yaw += edge * dt * 1.8; const f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) - jd.z, r = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + jd.x; let l = Math.hypot(f, r); const go = l > .12 && !S.freeze && !S.ui && !S.hid;
  const run = go && (K.ShiftLeft || K.ShiftRight || l > .93 && jid !== null && S.t - (S.jt ??= S.t) > .9) && S.stam > 0 && f > .3 && !S.tired; if (jid === null || l < .93) S.jt = S.t; if (run && S.crouch) S.crouch = false; S.running = run; S.moving = go; S.stam = clamp(S.stam + (run ? (S.step === 14 ? -.05 : -.13) * (has('zip') ? .5 : 1) : .2) * dt, 0, 1); if (S.stam <= 0) S.tired = true; if (S.stam > .3) S.tired = false; $('stam').style.opacity = S.stam < .98 ? 1 : 0; $('stam').firstElementChild.style.width = S.stam * 100 + '%';
  const v = (S.scene === 'street' ? (run ? 3.6 : 2.3) : S.crouch ? 1.5 : run ? 4.7 : 2.6) * Math.min(1, l); S.inp.lerp(go ? V((-Math.sin(S.yaw) * f + Math.cos(S.yaw) * r) / Math.max(1, l) * v / Math.max(.01, Math.min(1, l)) * Math.min(1, l), 0, (-Math.cos(S.yaw) * f - Math.sin(S.yaw) * r) / Math.max(1, l) * v) : V(), Math.min(1, dt * 11));
  const o = { x: P.x + S.inp.x * dt, z: P.z + S.inp.z * dt }; if (S.scene === 'ware') World.hits(P.x, P.z, .3, o); else { o.x = clamp(o.x, 4.7, 7.3); o.z = clamp(o.z, -44, 3); } const moved = Math.hypot(o.x - P.x, o.z - P.z); if (!S.hid) { P.x = o.x; P.z = o.z; }
  bob += moved * (run ? 1.7 : 2.1); stepD += moved; if (stepD > (run ? 1.35 : S.crouch ? .95 : .82)) { stepD = 0; fx.step(S.crouch ? .25 : run ? 1.3 : .75, S.scene === 'street' || P.z < 0); }
  eyeH = lerp(eyeH, S.lying ? .45 : S.crouch && !S.hid ? .92 : 1.62, Math.min(1, dt * (S.lying ? 9 : S.blur > .2 ? 1.6 : 8))); shake = Math.max(0, shake - dt); const sh = shake * .06, amp = Math.min(1, S.inp.length() / 3);
  if (S.hid) { const k = S.hid.k; cam.position.set(k.x + Math.sin(k.dir) * .1, 1.6, k.z + Math.cos(k.dir) * .1); S.yaw = clamp(S.yaw, k.dir + Math.PI - .5, k.dir + Math.PI + .5); } else cam.position.set(P.x + Math.cos(S.yaw) * Math.sin(bob) * .022 * amp, (S.scene === 'street' ? .16 : 0) + eyeH + Math.abs(Math.cos(bob)) * .04 * amp + Math.sin(S.t * 1.3) * .006, P.z - Math.sin(S.yaw) * Math.sin(bob) * .022 * amp);
  if (S.scene === 'street' && S.scr) { const a = Math.atan2(-(van.position.x - P.x), -(van.position.z - P.z)); S.yaw += Math.atan2(Math.sin(a - S.yaw), Math.cos(a - S.yaw)) * Math.min(1, dt * 3); S.pitch *= .95; }
  cam.rotation.set(S.pitch + (Math.random() - .5) * sh, S.yaw + (Math.random() - .5) * sh, Math.sin(bob) * .004 * amp + (S.lying ? .5 : 0) * clamp(S.blur, 0, 1), 'YXZ');
  film.uniforms.dark.value = S.hid ? 1 : 0;
}
const fq = new T.Quaternion(), fp = V();
function torch(dt) { fq.slerp(cam.quaternion, Math.min(1, dt * 13)); fp.set(.22, -.24, .05).applyQuaternion(cam.quaternion).add(cam.position); flash.position.copy(fp); flash.target.position.set(-.35, .1, -10).applyQuaternion(fq).add(cam.position); flash.intensity = S.light ? 36 * (Math.random() < .004 ? .3 : 1) : 0; }

/* ---------- ending ---------- */
function win() { if (S.won) return; S.won = true; S.freeze = true; film.uniforms.nv.value = 0; nightWin(); S.wt = 0; $('hud').hidden = true; $('touch').hidden = true; L.chase.set(0); L.alarm.set(0); L.drone.set(0); L.siren.set(.25); G.forEach(g => { g.on = false; g.root.visible = false; }); hush(); let i = 0; for (const k of ['leo', 'maya', 'dani']) { H[k].state = 'end'; H[k].pos.set(20.7 + i * 1.0, 0, -31.3 - (i === 1 ? .3 : 0)); i++; } unlock(); $('hud').hidden = false; goal('', null); $('pals').style.opacity = 0; $('dot').style.opacity = 0; $('eye').style.opacity = 0; $('stam').style.opacity = 0; talk([['Dani', 'The police! We are safe!', .3], ['Maya', 'I told you. Best night ever.', .2], ['Leo', 'Next time, we stay home and play video games.']]); after(5, () => { const s = Math.round(S.time - S.start); $('time').textContent = Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s'; $('end').hidden = false; }); }

/* ---------- nights, gadgets, tokens, cameras ---------- */
const NG = [['First night', 'Find your friends and get out'], ['Cameras', 'Stay out of the red light'], ['Three guards', 'One more guard walks around'], ['Blackout', 'No red lights, and cameras all night'], ['Fast guards', 'They walk and run faster'], ['The boss', 'The biggest guard is here']];
const GEAR = [['bag', 20, 'Can bag', 'Start with 4 cans to throw', '<path d="M7 7h10v14H7zM7 10h10M7 18h10M9 7l1-4h4l1 4"/>'], ['shoes', 25, 'Soft shoes', 'Guards do not hear you run', '<path d="M3 8c3 2 5 1 6-1l5 6 6 1c2 1 2 3 1 5H3zM3 16h18M10 10l2-1M12 12l2-1"/>'], ['snap', 30, 'Flash camera', 'Blinds a guard. 3 times each night', '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/>'], ['zip', 35, 'Energy drink', 'Run twice as long', '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'], ['radar', 45, 'Radar watch', 'Shows guards and tokens', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12l6-6"/>'], ['night', 60, 'Night goggles', 'See in the dark', '<circle cx="7" cy="13" r="4.500"/><circle cx="17" cy="13" r="4.500"/><path d="M11 11h2M2.500 11L4 5M21.500 11L20 5"/>']];
let sv = { c: 0, g: {}, s: [], n: 0 }; try { Object.assign(sv, JSON.parse(localStorage.getItem('nightout-more') || '{}')); } catch (e) { } const keep = () => { try { localStorage.setItem('nightout-more', JSON.stringify(sv)); } catch (e) { } };
const svg = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>', COIN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc53a"/><circle cx="12" cy="12" r="7" fill="none" stroke="#a86a00" stroke-width="1.800"/><path fill="#a86a00" d="M12 7l1.500 3.200 3.500.4-2.600 2.400.7 3.500-3.100-1.800-3.100 1.800.7-3.500L7 10.600l3.500-.4z"/></svg>';
let night = Math.min(5, sv.n | 0), pickG = -1; const stars3 = n => '<i class="st">' + [0, 1, 2].map(i => `<b class="${(sv.s[n] || 0) > i ? 'on' : ''}">★</b>`).join('') + '</i>', openN = () => Math.min(5, sv.s.filter(x => x > 0).length);
function menuUI() { const lock = night > openN(); $('nn').innerHTML = `<b>Night ${night + 1}</b>${stars3(night)}`; $('nd').textContent = lock ? 'Escape the night before to open it' : NG[night][1]; $('play').disabled = lock || S.mode === 'load'; $('tok').innerHTML = COIN + '<b>' + sv.c + '</b>'; $('gear').innerHTML = GEAR.map((g, i) => `<button data-i="${i}" aria-label="${g[2]}" class="${sv.g[g[0]] ? 'own' : ''} ${pickG === i ? 'sel' : ''}">${svg(g[4])}</button>`).join(''); const g = GEAR[pickG]; $('gd').innerHTML = g ? `<span>${g[2]}</span> <span>${g[3]}</span>` : '<span>Find tokens to buy gadgets</span>'; const b = $('gb'); b.hidden = !g || !!sv.g[g[0]]; if (g) b.innerHTML = COIN + g[1]; b.classList.toggle('no', !!g && sv.c < g[1]); }
$('gear').onclick = e => { const b = e.target.closest('button'); if (b) { audioStart(); fx.click(); pickG = +b.dataset.i; menuUI(); } }; $('gb').onclick = () => { audioStart(); const g = GEAR[pickG]; if (sv.c < g[1]) { fx.bad(); return; } sv.c -= g[1]; sv.g[g[0]] = 1; keep(); fx.good(); menuUI(); };
for (const [i, d] of [['nl', -1], ['nr', 1]]) $(i).onclick = () => { audioStart(); fx.click(); night = (night + d + 6) % 6; menuUI(); };
const has = k => !!sv.g[k], NM = () => ({ see: [1, 1.05, 1.05, 1.1, 1.1, 1.15][night], sp: [1, 1, 1.03, 1.03, 1.15, 1.04][night], n3: night === 2 || night > 3, cams: night > 2 ? 2 : night > 0 ? 1 : 0 });
/* things lying around */
const toks = [], cans = [], fly = [], cctv = []; let canN = 1, snapN = 3, gog = false, caughtN = 0, tokN = 0;
const canMesh = c => { const g = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(.034, .034, .115, 18), new T.MeshStandardMaterial({ color: c, metalness: .7, roughness: .3 })), b = new T.Mesh(new T.CylinderGeometry(.027, .034, .012, 18), World.mats.chrome), d = b.clone(); b.position.y = .063; d.position.y = -.063; d.rotation.x = Math.PI; const r = new T.Mesh(new T.CylinderGeometry(.0345, .0345, .03, 18), new T.MeshStandardMaterial({ color: 0xf2efe6, roughness: .4 })); g.add(a, b, d, r); g.traverse(o => { o.castShadow = true; }); return g; };
function setupNight() {
  const m = NM(), free = [], seen = new Set(), doors = new Set(Object.values(ware.doors).map(d => d.b.cell)), q = [World.ci(5, 22)]; seen.add(q[0]); while (q.length) { const c = q.pop(), x = c % World.W, z = Math.floor(c / World.W) - World.OZ; if (z < 3) continue; const crate = x > 26 && x < 28 && z > 13 && z < 17; if (!World.nav[c] && !crate) free.push([x + .5, z + .5]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = World.ci(x + a, z + b); if (seen.has(n) || !World.floorAt(x + a, z + b)) continue; if (World.nav[n] && !doors.has(n) && !(x + a > 26 && x + a < 28 && z + b > 13 && z + b < 17)) continue; seen.add(n); q.push(n); } }
  const spots = [], away = (x, z, d) => spots.every(s => Math.hypot(s[0] - x, s[1] - z) > d); for (let d = 6; spots.length < 16 && d > 1; d -= .35) for (let i = 0; i < 60 && spots.length < 16; i++) { const f = free[Math.floor(Math.random() * free.length)]; if (away(f[0], f[1], d) && Math.hypot(f[0] - 4.2, f[1] - 21.6) > 1.2) spots.push(f); }
  const face = World.canvasTex(128, 128, c => { c.fillStyle = '#e8a92a'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#8a5600'; c.lineWidth = 7; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.fillStyle = '#8a5600'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 14 : 34; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); }), fm = new T.MeshStandardMaterial({ map: face, metalness: .75, roughness: .28, emissive: 0xffb020, emissiveMap: face, emissiveIntensity: .55 }), em = new T.MeshStandardMaterial({ color: 0xe8a92a, metalness: .85, roughness: .25, emissive: 0xffb020, emissiveIntensity: .35 });
  spots.slice(0, 10).forEach(([x, z]) => { const g = new T.Group(), c = new T.Mesh(new T.CylinderGeometry(.13, .13, .03, 36), [em, fm, fm]); c.rotation.x = Math.PI / 2; g.add(c); g.position.set(x, .62, z); ware.scene.add(g); toks.push(g); });
  spots.slice(10, 15).forEach(([x, z], i) => { const g = canMesh([0xc8202a, 0x1f7ac8, 0x2f9a4a][i % 3]); g.rotation.z = 1.57; g.rotation.y = i; g.position.set(x, .035, z); ware.scene.add(g); cans.push(g); });
  if (m.cams) for (const [x, y, z, dir, sw] of [[12.35, 3.3, 8.4, .8, .7], [27.65, 3.3, 21.6, .8 + Math.PI, .7], [10.75, 2.65, 25.6, Math.PI + .06, .32], [29.25, 2.65, 4.4, .06, .32], [18.4, 3.2, 21.6, Math.PI, .8]]) { const g = new T.Group(); g.position.set(x, y, z); const arm = new T.Mesh(new T.CylinderGeometry(.03, .03, .3, 10), World.mats.steelDark); arm.position.y = .16; const h = new T.Group(); h.rotation.order = 'YXZ'; const bd = new T.Mesh(World.box(.13, .13, .32, 1, .02), World.mats.white), ln = new T.Mesh(new T.CylinderGeometry(.045, .05, .07, 18), World.mats.black), led = new T.Mesh(new T.SphereGeometry(.018, 10, 8), World.glow(0xff2010, 8)); ln.rotation.x = Math.PI / 2; ln.position.z = .18; led.position.set(.045, .045, .165); const cone = World.beam(.03, 2.35, 7.6, 0xff3018, .13); cone.rotation.x = -Math.PI / 2; cone.position.z = .2; h.add(bd, ln, led, cone); g.add(arm, h); const s = new T.SpotLight(0xff3a20, 0, 13, .33, .4, 1.1); s.position.set(0, 0, .2); s.target.position.set(0, 0, 6); h.add(s, s.target); ware.scene.add(g); cctv.push({ g, h, led, cone, s, dir, sw, t: Math.random() * 6, a: 0 }); }
  if (night === 3) ware.lamps.forEach(f => { if (f.group === 'emer') lampOn(f, 0); }); if (night >= 3) for (const o of [ware.pool]) for (const f of o.list || o.lights || []) if (f.group === 'emer' && f.mesh && night === 3) f.k = 0;
  if (night === 5) { G[2].root.scale.setScalar(1.17); G[2].boss = 1; } canN = has('bag') ? 4 : 1; snapN = has('snap') ? 3 : 0; gadgUI(); $('gadg').hidden = false; $('radar').hidden = !has('radar'); $('tk').hidden = false; tokUI();
}
const tokUI = () => { $('tk').innerHTML = COIN + '<b>' + tokN + '/10</b>'; };
function gadgUI() { $('th').hidden = !canN; $('th').lastElementChild.textContent = canN; $('tf').hidden = !snapN; $('tf').lastElementChild.textContent = snapN; $('tn').hidden = !has('night'); $('tn').classList.toggle('on', gog); }
const ready = () => S.mode === 'play' && S.scene === 'ware' && !S.freeze && !S.ui && !S.paused && !S.dead && !S.won && !S.hid;
function throwCan() { if (!ready() || !canN) return; canN--; gadgUI(); const m = canMesh(0xc8202a); cam.getWorldDirection(fwd); m.position.copy(cam.position).addScaledVector(fwd, .4); ware.scene.add(m); fly.push({ m, v: fwd.clone().multiplyScalar(9.5).add(V(0, 2.6, 0)), b: 0 }); fx.pick(); }
function noise(x, z) { fx.locked(); let n = 0; for (const g of G) if (g.on && g.mode !== 'chase' && Math.hypot(g.pos.x - x, g.pos.z - z) < 17) { g.mode = 'look'; g.lk = 6.5; g.tp = [x, z]; g.rp = 0; g.path = null; g.see = 0; n++; } if (n) after(.5, () => S.noiseSaid || (S.noiseSaid = 1, say('Guard', 'What was that noise?'))); }
function snap() { if (!ready() || !snapN) return; snapN--; gadgUI(); fx.click(); $('white').style.transition = 'none'; $('white').style.opacity = 1; setTimeout(() => { $('white').style.transition = 'opacity .9s'; $('white').style.opacity = 0; }, 40); cam.getWorldDirection(fwd); let hit = 0; for (const g of G) if (g.on) { const dx = g.pos.x - P.x, dz = g.pos.z - P.z, d = Math.hypot(dx, dz) || .1; if (d < 10 && (d < 2 || (dx * fwd.x + dz * fwd.z) / d > .6) && World.sees(P.x, P.z, g.pos.x, g.pos.z, 1.5)) { g.stun = 5; g.see = 0; g.mode = 'patrol'; g.path = null; hit++; } } if (hit) { S.grace = Math.max(S.grace || 0, 1.5); say('Guard', 'My eyes! I cannot see!'); } }
const goggles = () => { if (!has('night') || S.scene !== 'ware') return; gog = !gog; fx.click(); gadgUI(); };
$('th').onpointerdown = throwCan; $('tf').onpointerdown = snap; $('tn').onpointerdown = goggles; $('skip').onclick = skip; addEventListener('keydown', e => { if (e.repeat || S.mode !== 'play' || S.ui) return; if (e.code === 'KeyQ') throwCan(); if (e.code === 'KeyR') snap(); if (e.code === 'KeyG') goggles(); if (e.code === 'Enter' && !$('skip').hidden) skip(); });
function skip() { if (S.scene !== 'street' || S.dk) return; S.dk = 1; $('skip').hidden = true; timers = []; hush(); $('say').textContent = ''; fade(1, .3); L.engine.set(0); after(.6, wake); }
const rx = $('radar').getContext('2d'); let rT = 0;
function radar() { const W = 132, s = 5.2, c = rx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W); c.save(); c.beginPath(); c.arc(66, 66, 62, 0, 7); c.fillStyle = '#04140ecc'; c.fill(); c.clip(); c.translate(66, 66); c.rotate(S.yaw); c.scale(s, s); c.translate(-P.x, -P.z); c.fillStyle = '#1f6a4a'; const X = Math.floor(P.x), Z = Math.floor(P.z); for (let x = X - 13; x <= X + 13; x++) for (let z = Z - 13; z <= Z + 13; z++) if (World.floorAt(x, z) && !World.nav[World.ci(x, z)]) c.fillRect(x, z, 1.03, 1.03); for (const t of toks) if (t.visible) { c.fillStyle = '#ffc53a'; c.beginPath(); c.arc(t.position.x, t.position.z, .42, 0, 7); c.fill(); } for (const k in H) if (H[k].state) { c.fillStyle = col[names[k]]; c.beginPath(); c.arc(H[k].pos.x, H[k].pos.z, .45, 0, 7); c.fill(); } for (const g of G) if (g.on) { c.save(); c.translate(g.pos.x, g.pos.z); c.rotate(-g.heading); c.fillStyle = '#ff4b3a44'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 6, Math.PI / 2 - .5, Math.PI / 2 + .5); c.fill(); c.fillStyle = '#ff4b3a'; c.beginPath(); c.arc(0, 0, .65, 0, 7); c.fill(); c.restore(); } c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(66, 58); c.lineTo(71, 72); c.lineTo(61, 72); c.fill(); c.strokeStyle = '#5dffb0aa'; c.lineWidth = 3; c.beginPath(); c.arc(66, 66, 62, 0, 7); c.stroke(); }
function moreTick(dt) {
  film.uniforms.nv.value = lerp(film.uniforms.nv.value, gog && !S.won ? 1 : 0, Math.min(1, dt * 6));
  for (const t of toks) if (t.visible) { t.rotation.y += dt * 2.6; t.position.y = .62 + Math.sin(S.t * 2.2 + t.position.x) * .05; if (!S.hid && Math.hypot(t.position.x - P.x, t.position.z - P.z) < .95) { t.visible = false; tokN++; sv.c++; keep(); tokUI(); fx.good(); if (tokN === 10) say('Dani', 'You found all the tokens!'); } }
  for (const c of cans) if (c.visible && canN < 6 && !S.hid && Math.hypot(c.position.x - P.x, c.position.z - P.z) < .85) { c.visible = false; canN++; gadgUI(); fx.pick(); if (!S.canSaid) { S.canSaid = 1; say('Leo', 'A can! Throw it far away and the guard will go and look.'); } }
  for (let i = fly.length; i--;) { const f = fly[i], p = f.m.position, o = { x: p.x + f.v.x * dt, z: p.z + f.v.z * dt }, w0 = { ...o }; if (f.b > 3) { fly.splice(i, 1); continue; } f.v.y -= 13 * dt; World.hits(p.x, p.z, .06, o); if (p.y < 2.4 && Math.hypot(o.x - w0.x, o.z - w0.z) > .002) { f.v.x *= -.35; f.v.z *= -.35; if (!f.b) { f.b = 1; noise(p.x, p.z); } } else { p.x = w0.x; p.z = w0.z; } p.y += f.v.y * dt; f.m.rotation.x += dt * 14; f.m.rotation.z += dt * 9; if (p.y < .04) { p.y = .04; f.v.y *= -.38; f.v.x *= .55; f.v.z *= .55; if (!f.b) noise(p.x, p.z); else fx.click(); f.b++; if (f.b > 3) f.m.rotation.set(0, f.m.rotation.y, 1.57); } }
  const m = NM(), act = m.cams === 2 && S.step > 3 || m.cams === 1 && S.power; for (const c of cctv) { const on = act && !S.won, near = Math.hypot(c.g.position.x - P.x, c.g.position.z - P.z); c.cone.visible = on; c.led.visible = on; c.s.intensity = on && near < 17 ? 55 : 0; if (!on) continue; c.t += dt; const base = c.dir + Math.sin(c.t * .55) * c.sw, dx = P.x - c.g.position.x, dz = P.z - c.g.position.z, d = Math.hypot(dx, dz), aim = Math.atan2(dx, dz), y = c.h.rotation.y; let e = Math.atan2(Math.sin(aim - y), Math.cos(aim - y)); const sees = !S.hid && !S.freeze && !(S.grace > 0) && !S.dead && d < 8.2 && Math.abs(e) < .3 && World.sees(c.g.position.x, c.g.position.z, P.x, P.z, S.crouch ? .9 : 1.5) && near > .6; c.a = clamp(c.a + (sees ? dt * (S.crouch ? .8 : 1.15) : -dt * .5), 0, 1); const want = c.a > .15 && sees ? aim : base; c.h.rotation.y += Math.atan2(Math.sin(want - y), Math.cos(want - y)) * Math.min(1, dt * (sees ? 2 : 3)); c.h.rotation.x = .52; if (sees) { c.b = (c.b || 0) - dt; if (c.b < 0) { fx.beep(900 + c.a * 700); c.b = .32 - c.a * .2; } if (!S.camSaid) { S.camSaid = 1; say('Maya', 'A camera! Get out of the red light!'); } } if (c.a >= 1) { c.a = 0; fx.spot(); for (const g of G) if (g.on && g.mode !== 'chase') { g.mode = 'look'; g.lk = 8; g.tp = [P.x, P.z]; g.rp = 0; g.path = null; } } }
  if (act && !S.camOn) { S.camOn = 1; after(4.5, () => say('Maya', 'The cameras are on. Stay out of the red light.')); }
  if (has('radar') && (rT -= dt) < 0) { rT = .08; radar(); }
}
function nightWin() { gog = false; $('say').className = 'w'; $('mark').hidden = $('dist').hidden = true; $('gadg').hidden = $('radar').hidden = $('tk').hidden = true; const s = 1 + (caughtN ? 0 : 1) + (tokN === 10 ? 1 : 0), old = sv.s[night] || 0; for (let i = 0; i < night; i++) sv.s[i] ??= 0; const bonus = 5 + s * 3; sv.s[night] = Math.max(old, s); sv.c += bonus; sv.n = Math.min(5, night + 1); keep(); $('est').innerHTML = `<div class="big">${[0, 1, 2].map(i => `<b class="${s > i ? 'on' : ''}">★</b>`).join('')}</div><div class="er"><span>Escape</span> ✓</div><div class="er"><span>Nobody caught you</span> ${caughtN ? '✗' : '✓'}</div><div class="er"><span>All tokens</span> ${tokN}/10</div><div class="er">${COIN} +${bonus}</div>`; }
window.more = { sv, toks, cans, cctv, throwCan, snap, goggles, get canN() { return canN; }, set night(v) { night = v; menuUI(); }, get night() { return night; }, menuUI, NM, skip, has };
menuUI();

/* ---------- main loop ---------- */
function update(dt) {
  S.t += dt; const t = S.t; for (const x of timers.filter(x => x[0] <= t)) { timers.splice(timers.indexOf(x), 1); x[1](); } if (sayEnd && t > sayEnd) { $('say').textContent = ''; sayEnd = 0; }
  fades.v += clamp(fades.to - fades.v, -dt * fades.k, dt * fades.k); film.uniforms.fade.value = fades.v; film.uniforms.t.value = (t * 7) % 50; if (S.blur) { S.blur = Math.max(0, S.blur - dt * .22); film.uniforms.blur.value = S.blur; }
  if (S.mode === 'menu') { cam.position.set(Math.sin(t * .12) * .9 + .3, 1.5, 0); cam.lookAt(.3, 1.75, -9); for (const k in H) H[k].update(dt, 0); streetTick(V(0, 0, -5), dt); return; }
  if (S.mode !== 'play') return; S.time += dt; if (S.grace > 0) S.grace -= dt;
  if (S.won) { S.wt += dt; const a = -.1 + .3 * Math.sin(S.wt * .14); cam.position.set(21.7 + Math.sin(a) * 4.2, 1.55, -31.5 + Math.cos(a) * 4.2); cam.lookAt(21.7, 1.35, -32.5); flash.position.copy(cam.position).add(V(-1, 1, 0)); flash.target.position.set(21.7, .9, -31.4); flash.intensity = 42; for (const k in H) { const h = H[k]; h.root.visible = true; h.face(cam.position.x - h.pos.x, cam.position.z - h.pos.z, dt, 2); h.update(dt, 0); } wareTick(dt); return; }
  player(dt);
  if (S.scene === 'street') { vanUpdate(dt); let i = 0; const lead = { leo: [5.0, -2.5], maya: [6.5, -2.9], dani: [5.7, -4.1] }; for (const k in H) { const h = H[k], [ox, oz] = lead[k]; if (S.van === 2) { h.face(van.position.x - h.pos.x, van.position.z - h.pos.z, dt); const v = S.vt > .3 ? 1.6 : 0; h.pos.z += v * dt * .8; h.update(dt, 0); continue; } const tz = P.z + oz, dz = tz - h.pos.z, v = clamp(-dz * 2, 0, 3.4), dx = ox - h.pos.x; h.pos.z -= v * dt; h.pos.x += clamp(dx, -dt * .5, dt * .5); h.pos.y = .16; if (v > .25) h.face(dx * .3, -1, dt, 5); else h.face(P.x - h.pos.x, P.z - h.pos.z, dt, 3); h.update(dt, v); i++; } streetTick(P, dt); }
  else {
    if (S.push !== undefined && S.push < 1) { S.push += dt / 2.8; const k = clamp(S.push, 0, 1), z = 15 + 2 * k * k * (3 - 2 * k); ware.block.g.position.z = z; shake = Math.max(shake, .12); if (S.push >= 1) { const b = ware.block.b; World.mark(b, 0); b.z0 = 16; b.z1 = 18; World.mark(b, 1); S.step = 8; H.leo.state = 'follow'; guardOn(1); fx.slam(); say('Leo', 'Another guard! Stay low.'); after(2.6, () => S.step === 8 && say('Maya', 'Guys? I am in here! They chained the door!')); goal('Find something to cut chains', ware.items.cutters.position); } }
    findAct(); if (cur && cur.hold && (K.KeyE || K.M || K.T || K.Space)) { S.hold += dt / cur.hold; L.alarm.set(.5); if (!S.rush && S.hold > .25) { S.rush = true; say('Guard', 'The gate! Get over there!'); G.forEach(g => { if (g.on) { g.mode = 'chase'; g.lost = 0; g.see = .5; g.tp = [21.4, 9.5]; } }); } if (S.hold >= 1) { S.hold = 1; cur.f(); cur = null; } } else if (S.step === 13) { S.hold = Math.max(0, S.hold - dt * .06); if (S.hold < .02) L.alarm.set(0); }
    ware.lever.rotation.x = .3 + (S.hold > 0 && S.step === 13 ? 1.2 * Math.min(1, S.hold * 6) : 0); ware.gate.g.position.y = S.step >= 14 ? Math.min(3.3, ware.gate.g.position.y + dt) : S.hold * 2.3; if (cur && cur.hold && S.hold > 0 && (K.KeyE || K.M || K.T)) { S.sc = (S.sc || 0) - dt; if (S.sc < 0) { fx.scrape(.7); S.sc = .6; } }
    if (S.rush && S.step === 13) G.forEach(g => { if (g.on && g.mode === 'chase') g.lost = 0; }); if (S.rush && S.step === 14) S.runT = (S.runT || 0) + dt;
    if (!S.dead && !S.ui) guards(dt); friends(dt); torch(dt); wareTick(dt); moreTick(dt); if (S.step === 14 && P.z < -16) { if (!S.cops) { S.cops = 1; S.ct = 0; L.siren.set(.2, 1); } } if (S.step === 14 && P.z < -28.5) win();
  }
  hud();
}
function streetTick(p, dt) { street.pool.update(p, S.t, 34); street.rain.material.uniforms.t.value = street.wet.material.uniforms.t.value = S.t; street.rain.material.uniforms.c.value.copy(cam.position); const z = Math.round((p.z - 4) / 15) * 15 + 9 - 15; street.spot.position.set(3.4, 6, p.z - 4.5); street.spot.target.position.set(4.2, 0, p.z - 3.2); }
function wareTick(dt) {
  const out = P.z < 1.2; ware.pool.update(P, S.t); ware.rain.visible = ware.wet.visible = P.z < 9 && ware.gate.g.position.y > .3 || out; ware.rain.material.uniforms.t.value = ware.wet.material.uniforms.t.value = S.t; if (ware.rain.visible) ware.rain.material.uniforms.c.value.set(cam.position.x, 0, Math.min(cam.position.z, -10.5)); ware.hemi.intensity = lerp(ware.hemi.intensity, gog ? 2.6 : out ? .9 : .42, dt * 2 > 1 ? 1 : dt * 2); if (S.scene === 'ware') ware.scene.fog.density = out ? .022 : .032;
  for (const n in ware.doors) { const d = ware.doors[n]; d.open += (d.target - d.open) * Math.min(1, dt * 2.6); d.g.rotation.y = d.base + (n === 'dani' ? -1 : 1) * d.open * 1.52 * (n === 'maya' ? -1 : 1); }
  for (const k in ware.items) if (ware.items[k].visible) ware.items[k].position.y += Math.sin(S.t * 3) * 0;
  if (S.cops) { S.ct += dt; const b = Math.sin(S.t * 14) > 0; ware.police.forEach((c, i) => { c.visible = true; const e = 1 - Math.pow(1 - clamp((S.ct - i * .5) / 2.6, 0, 1), 3); c.position.x = lerp(70, i ? 25.6 : 18.2, e); c.position.z = -36.5; c.rotation.y = i ? -1.15 + e * .5 : -1.57 + e * 1.0; c.r.emissiveIntensity = b ? 14 : .5; c.l.emissiveIntensity = b ? .5 : 14; }); ware.pl[0].intensity = b ? 120 : 0; ware.pl[1].intensity = b ? 0 : 160; ware.pl.forEach((l, i) => l.position.set(ware.police[i].position.x + .5, 2.4, -35)); }
}
const mv = V(); let hudT = 0;
function hud() {
  const u = $('use'); u.hidden = !cur; if (cur) { u.lastElementChild.textContent = cur.t; u.firstElementChild.hidden = touch; } $('dot').className = cur ? 'on' : ''; $('hold').hidden = !(S.step === 13 && S.hold > .01); $('hold').firstElementChild.style.width = S.hold * 100 + '%';
  const m = $('mark'), d = $('dist'), show = goalP && !S.freeze && !S.hid && !S.ui; m.hidden = d.hidden = !show; if (show) { mv.copy(goalP); const far = Math.hypot(mv.x - P.x, mv.z - P.z); if (far > 3) mv.y = Math.max(mv.y, 1.5); mv.y += .25; mv.project(cam); let x = mv.x, y = mv.y; if (mv.z > 1) { x = -x; y = -y; const k = Math.max(Math.abs(x), .01); x = x / k * .9; y = clamp(y, -.6, .4); } x = clamp(x, -.92, .92); y = clamp(y, -.7, .78); const X = (x + 1) / 2 * innerWidth, Y = (1 - y) / 2 * innerHeight; m.style.transform = `translate(${X}px,${Y}px) rotate(45deg) scale(${far < 2.2 ? .6 : 1})`; d.style.transform = `translate(${X + 18}px,${Y - 10}px)`; d.textContent = far > 2.2 ? Math.round(far) + ' m' : ''; }
}
let pt = 0, slow = 0, cnt = 0, settle = 0;
function frame(n) {
  requestAnimationFrame(frame); let dt = (n - pt) / 1000; pt = n; if (document.hidden || dt > 1) return; const raw = dt; dt = Math.min(dt, .05); if (!S.paused) update(dt); comp.render(dt);
  settle += raw; if (settle > 3) { slow += raw; if (++cnt === 45) { const a = slow / 45; if (a > .026 && ratio > .55) { ratio = Math.max(.55, ratio * .85); size(); if (ratio < .7) street.wet.parent?.remove(street.wet); } slow = cnt = 0; } }
}
Object.assign(window, { game: { S, P, H, get G() { return G; }, get cur() { return cur; }, World, acts, T, cam, comp, rr, get ware() { return ware; }, get street() { return street; }, update, begin, wake, guardOn, openDoor, join, powerOn, press, win, caught, fades, K, render: () => comp.render(.016), size } });
