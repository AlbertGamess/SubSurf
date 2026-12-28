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
const COLORS = [['Gold', '#ffb02e'], ['Crimson', '#ff3428'], ['Blue', '#2f9bff'], ['Violet', '#a64dff'], ['Green', '#2fe87a'], ['Pink', '#ff5ab8'], ['Ice', '#9ff0ff'], ['White', '#e8ecff']];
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
function shout(t, c = '#fff') { const e = $('#shout'); e.textContent = t; e.style.color = c; e.style.fontSize = t.length > 6 ? Math.min(150, innerWidth * 1.15 / (t.length + 1)) + 'px' : ''; e.classList.remove('go2'); void e.offsetWidth; e.classList.add('go2'); }
const fmt = n => Math.round(n).toLocaleString('en-US');
let pshow = 0;
function hud() { const [p, e] = F; if (!e) return; for (const [i, f] of F.entries()) { const h = `scaleX(${clamp(f.hp / f.max)})`; $('#h' + i).style.transform = h; $(`#h${i}b`).style.transform = h; $('#a' + i).style.transform = `scaleX(${f.aura / 100})`; }
  $('#rc').setAttribute('stroke-dasharray', `${p.aura / 100 * 295} 400`); $('#beam').classList.toggle('on', G.on && (p.aura >= 100 || (e.st === 'charge' && p.aura >= 55)));
  { const me = p.aura >= 100 && clock - (p.topT ?? -9) < 1.6, l = $('#beam span'); if (l && l.m !== me) { l.m = me; l.textContent = me ? 'Meteor' : 'Beam'; $('#beam').classList.toggle('me', me); } } $('#dodge').classList.toggle('now', G.on && G.warn > 0); pshow += (pts_ - pshow) * .2; $('#pts').textContent = fmt(pshow);
  const h = stage < 1 && G.on ? (G.warn > 0 ? 'dodge' : p.aura >= 100 ? '' : p.aura < 45 && G.tut < 1 ? 'farm' : G.tut < 3 ? 'hit' : '') : ''; for (const b of ['farm', 'hit', 'dodge']) $('#' + b).classList.toggle('hint', h === b); }

/* ---------- extra rivals, outfits, props, goals ---------- */
const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .4, ...o }), Gm = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o; };
function tubeR(pts, r0, r1, m, n = 24) { const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), g = new T.TubeGeometry(c, n, 1, 12), p = g.attributes.position, o = V(); for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 13) / n; c.getPointAt(u, o); const r = r0 + (r1 - r0) * u; p.setXYZ(i, o.x + (p.getX(i) - o.x) * r, o.y + (p.getY(i) - o.y) * r, o.z + (p.getZ(i) - o.z) * r); } g.computeVertexNormals(); return new T.Mesh(g, m); }
const PROP = { // y=0 is the middle of the head, face to +z, metres
  horns: (c, e) => { const g = new T.Group(), m = std(c, e ? { emissive: e, emissiveIntensity: .5 } : { roughness: .25 }); for (const s of [1, -1]) g.add(tubeR([[s * .07, .12, .02], [s * .17, .19, .0], [s * .2, .32, .05], [s * .13, .42, .1]], .032, .004, m)); return ['Head', g]; },
  crown: () => { const g = new T.Group(), m = std(0xffc02a, { metalness: 1, roughness: .16, side: T.DoubleSide }), G = new T.CylinderGeometry(.125, .112, .11, 60, 1, true), p = G.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, .02 + .075 * Math.abs(Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 3))); G.computeVertexNormals(); g.add(Gm(G, m, 0, .17, -.01), Gm(new T.TorusGeometry(.113, .011, 8, 40).rotateX(Math.PI / 2), m, 0, .118, -.01)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .52; g.add(Gm(new T.SphereGeometry(.014, 12, 8), std([0xe02030, 0x2a6cff][i % 2], { roughness: .1, emissive: [0x500008, 0x081a50][i % 2] }), Math.sin(a) * .124, .15, Math.cos(a) * .124 - .01)); } return ['Head', g]; },
  halo: c => { const g = new T.Group(); g.add(Gm(new T.TorusGeometry(.17, .013, 12, 50), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(3) }), 0, .32, -.03, Math.PI / 2 - .2)); return ['Head', g]; },
  spikes: (c, e) => { const g = new T.Group(), m = std(c, { emissive: e, emissiveIntensity: .8, flatShading: true, roughness: .2 }); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; g.add(Gm(new T.ConeGeometry(.035, .2 + .1 * Math.cos(a), 5), m, Math.sin(a) * .1, .1 + Math.cos(a) * .1, -.03 - (i % 2) * .05, -.35, 0, -a)); } return ['Head', g]; },
  band: c => { const g = new T.Group(), m = std(c, { roughness: .8, side: T.DoubleSide }); g.add(Gm(new T.TorusGeometry(.112, .022, 8, 36).rotateX(Math.PI / 2), m, 0, .055, 0, 0, 0, 0, [1, 1.3, 1.12])); for (const s of [1, -1]) g.add(tubeR([[s * .02, .05, -.12], [s * .06, .02, -.22], [s * .05, -.1, -.3], [s * .1, -.22, -.33]], .02, .012, m)); return ['Head', g]; },
  wings: (c, e, dark) => { const g = new T.Group(), m = std(c, { side: T.DoubleSide, roughness: .6, emissive: e, emissiveIntensity: .35 }); for (const s of [1, -1]) { const w = new T.Group(); if (dark) { const sh = new T.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(.35, .7, 1.15, .75); sh.quadraticCurveTo(1.0, .4, 1.1, .1); sh.quadraticCurveTo(.85, .15, .78, -.3); sh.quadraticCurveTo(.55, -.1, .42, -.55); sh.quadraticCurveTo(.25, -.2, 0, -.25); w.add(new T.Mesh(new T.ShapeGeometry(sh, 14), m), tubeR([[0, 0, 0], [.4, .52, 0], [1.15, .75, 0]], .035, .012, m)); } else for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) { const u = i / 8, a = 1.05 - u * 1.5 - r * .08, l = (.95 - u * .4) * (1 - r * .27), f = Gm(new T.SphereGeometry(1, 10, 8), m, Math.cos(a) * l * .5 + .06, .1 + Math.sin(a) * l * .5 - u * .15, r * .02, 0, 0, a, [l * .5, .055, .012]); w.add(f); } w.scale.x = s; w.rotation.y = s * -.45; w.wing = s; g.add(w); } g.position.set(0, .05, -.13); const h = new T.Group(); h.add(g); h.wings = g.children; return ['Spine2', h]; },
  pads: (c, e) => { const g = new T.Group(), m = std(c, { metalness: .9, roughness: .22, emissive: e || 0, emissiveIntensity: .3 }); for (const s of [1, -1]) { g.add(Gm(new T.SphereGeometry(.13, 22, 12, 0, 6.3, 0, 1.6), m, s * .2, .1, 0, 0, 0, -s * .55, [1, .9, 1.1])); for (let i = 0; i < 3; i++) g.add(Gm(new T.ConeGeometry(.026, .17, 8), m, s * (.2 + i * .035), .24 - i * .03, .05 - i * .05, 0, 0, -s * (.25 + i * .25))); } return ['Spine2', g]; },
};
const glowM = (c, e, k = 1) => (m, n, i) => { metal(c, .5, .35, .8)(m); m.emissive.set(e); m.emissiveIntensity = i ? k * .25 : k; }, tint = c => m => { m.color.set(c); m.envMapIntensity = 1.1; };
RIVALS.push(
  { name: 'Glacier', src: 'a', arena: 1, aura: '#8fe8ff', cape: 0xbfe6f5, mat: tint(0x9fdcff), props: [['spikes', 0xbdf0ff, 0x2a9ad0]], hp: 140, dodge: 0.46, aggr: .6, wind: .44, farm: 1.2, think: [.32, .8], pull: 0.52, dmg: 1.05 },
  { name: 'Magma', src: 'b', arena: 3, aura: '#ff5a14', h: 2.12, mat: (m, n, i) => { metal(0x17100e, .3, .7, .7)(m); m.emissive.set(i ? '#ff3a08' : '#ff7a18'); m.emissiveIntensity = i ? .12 : 2.6; }, props: [['horns', 0x2a1712, 0xff4a10], ['pads', 0x2c1c18, 0xff3a08]], hp: 155, dodge: 0.38, aggr: .66, wind: .5, farm: 1.2, think: [.3, .8], pull: 0.52, dmg: 1.2 },
  { name: 'Tempest', src: 'c', arena: 4, aura: '#6a9bff', h: 1.76, mat: tint(0xb8ccff), props: [['wings', 0xf2f6ff, 0x4a6aff], ['halo', '#8ab4ff']], hp: 150, dodge: 0.5, aggr: .6, wind: .38, farm: 1.35, think: [.25, .7], pull: 0.52, dmg: 1.05 },
  { name: 'Shade', src: 'a', arena: 3, aura: '#ff1a3c', cape: 0x5a0610, mat: tint(0x2c2a33), props: [['band', 0xc01020]], hp: 155, dodge: 0.54, aggr: .7, wind: .34, farm: 1.2, think: [.22, .6], pull: 0.52, dmg: 1.1 },
  { name: 'Emperor', src: 'a', arena: 4, aura: '#ffd23a', cape: 0x7a1020, h: 2.0, mat: tint(0xffd89a), props: [['crown'], ['pads', 0xffc02a]], hp: 170, dodge: 0.52, aggr: .68, wind: .36, farm: 1.5, think: [.22, .6], pull: 0.52, dmg: 1.15 },
  { name: 'Omega', src: 'b', arena: 5, aura: '#e04aff', cape: 0x120624, h: 2.2, mat: (m, n, i) => { metal(i ? 0x0a0816 : 0x1a1030, 1, .1, 1.7)(m); m.emissive.set(i ? '#3a1aff' : '#ff4aff'); m.emissiveIntensity = i ? .16 : 3.2; }, props: [['horns', 0x1a1030, 0xc040ff], ['wings', 0x1c0d38, 0x9a30ff, 1]], hp: 195, dodge: 0.55, aggr: .74, wind: .33, farm: 1.6, think: [.2, .5], pull: 0.58, dmg: 1.2 });
const RN = RIVALS.length;
const SKINS = [
  { n: 'Classic', p: 0, cape: 0x17171c },
  { n: 'Shadow', p: 20000, cape: 0x6a0612, mat: tint(0x34323c), props: [['band', 0xc8101c]] },
  { n: 'Ice', p: 60000, cape: 0xd8f2ff, mat: tint(0xa4e0ff), props: [['spikes', 0xc8f4ff, 0x2a9ad0]] },
  { n: 'Magma', p: 140000, cape: 0x3a0c04, src: 'b', mat: (m, n, i) => { metal(0x1a1110, .3, .6, .8)(m); m.emissive.set(i ? '#ff3a08' : '#ff8a20'); m.emissiveIntensity = i ? .14 : 2.4; }, props: [['pads', 0x2c1c18, 0xff3a08]] },
  { n: 'Angel', p: 280000, cape: 0, mat: tint(0xffffff), props: [['wings', 0xffffff, 0x9a8a60], ['halo', '#ffd24a']] },
  { n: 'King', p: 500000, cape: 0x8a0f1c, mat: tint(0xffd68a), props: [['crown'], ['pads', 0xffc02a]] },
  { n: 'Dark lord', p: 900000, cape: 0, mat: tint(0x4a3a5a), props: [['horns', 0x14101c, 0x8a20ff], ['wings', 0x2a1038, 0x7a20c0, 1]] },
  { n: 'Galaxy', p: 1600000, cape: 0x1a0a4a, src: 'b', h: 1.9, mat: (m, n, i) => { metal(i ? 0x2a1a6a : 0xffffff, 1, .08, 1.8)(m); m.emissive.set(i ? '#4a2aff' : '#4ae8ff'); m.emissiveIntensity = i ? .4 : 2.2; }, props: [['halo', '#4ae8ff'], ['crown']] }];
let more = store.get('more', { s: 0, g: 0, n: 0 }), sk = more.s; const keepM = () => store.set('more', more);
const RANKS = [[0, 'Rookie'], [30000, 'Fighter'], [100000, 'Pro'], [250000, 'Master'], [600000, 'Legend'], [1500000, 'Aura god']];
const GO = [['hit', 6, 'Land § hits'], ['dodge', 3, 'Dodge § hits in time'], ['ko', 1, 'Win § fights'], ['beam', 1, 'Hit with § beams'], ['combo', 2, 'Do § triple combos'], ['top', 2, 'Charge up to ×4 § times'], ['met', 1, 'Drop § meteors'], ['ko', 5, 'Win § fights'], ['dodge', 25, 'Dodge § hits in time'], ['combo', 15, 'Do § triple combos'], ['met', 6, 'Drop § meteors'], ['clash', 3, 'Win § beam battles'], ['ko', 15, 'Win § fights'], ['hit', 300, 'Land § hits'], ['met', 25, 'Drop § meteors'], ['ko', 40, 'Win § fights']];
const best = () => { if (total > (more.b || 0)) { more.b = total; keepM(); } return more.b || 0; }, rankN = () => RANKS.filter(r => best() >= r[0]).length - 1;
function gShow() { const g = GO[Math.min(more.g, GO.length - 1)]; $('#goal').textContent = g[2].replace('§', g[1]) + '  ' + Math.min(g[1], more.n) + '/' + g[1]; }
function did(k) { const g = GO[more.g]; if (!g || g[0] !== k) return; more.n++; if (more.n >= g[1]) { more.g++; more.n = 0; const p = 5000 + 3000 * more.g; total += p; store.set('total', total); setTimeout(() => { shout('Goal done!', '#ffe08a'); float(F[0].head(), '+' + fmt(p) + ' aura', '#ffe08a'); snd.sfx.full(); }, 700); } keepM(); gShow(); }
function skin(i) { sk = (i + SKINS.length) % SKINS.length; const s = SKINS[sk], ok = best() >= s.p; if (ok) { more.s = sk; keepM(); } $('#skn').textContent = s.n; $('#skp').textContent = ok ? '' : fmt(s.p) + ' aura'; $('#skp').hidden = ok; $('#play').style.opacity = 1; const r = RANKS[rankN()]; $('#rank').textContent = r[1]; gShow(); }
function reSkin(i) { skin(i); F.splice(0).forEach(f => f.dispose()); F[0] = make(hero(sk), 0); F[0].st = 'show'; F[0].yaw = F[0].yawT = .15; F[0].pose(POSE.arms); F[0].cur = POSE.arms.slice(); F[0].power = 1; ring(V(0, 0, D), COLORS[color][1], 4); burst(V(0, .3, D), COLORS[color][1], 40, 6); }
POSE.sky = POSE.god.slice(); [[12, [.32, 1, .12]], [15, [-.08, 1, .2]], [18, [-.32, 1, .12]], [21, [.08, 1, .2]]].forEach(([i, d]) => { const l = Math.hypot(...d); d.forEach((x, j) => POSE.sky[i + j] = x / l); });
/* the meteor: charge up to ×4, then press Beam */
const met = new T.Mesh(new T.IcosahedronGeometry(1, 12), new T.ShaderMaterial({ uniforms: { col: { value: new T.Color() }, time: { value: 0 } }, vertexShader: NOISE + 'varying vec3 p,n,v;uniform float time;void main(){p=position;float k=fbm(position.xy*3.+position.z*2.+time);vec4 q=modelViewMatrix*vec4(position*(1.+.22*k),1.);n=normalize(normalMatrix*normal);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: NOISE + 'varying vec3 p,n,v;uniform vec3 col;uniform float time;void main(){float a=fbm(p.xy*3.+p.z*2.-time*1.5),b=fbm(p.yz*5.+p.x*3.+time*2.);float f=pow(1.-abs(dot(n,v)),2.);vec3 c=mix(col*.5,col*2.4+1.,smoothstep(.3,.75,a*.6+b*.5))+f*(col*3.+.8);gl_FragColor=vec4(c,1.);}' })); met.visible = false; met.renderOrder = 4; scene.add(met);
function meteor(f, o) { const s = f.s, k = clamp(s / .55), oz = homeZ(o), on = s < .62; met.visible = on; met.material.uniforms.col.value.set(f.look.aura); met.material.uniforms.time.value = clock * 2; const e = k * k; met.position.set(f.miss ? 1.6 * e : 0, 7.5 + (.7 - 7.5) * e, oz * .35 + (oz - oz * .35) * e); met.scale.setScalar(1.15 + .35 * k); ball.visible = on; ball.position.copy(met.position); ball.scale.setScalar(6.5); ball.material.color.set(f.look.aura).multiplyScalar(1.4); if (on) for (let i = 0; i < 6; i++) part(met.position.clone().add(V(rnd(-1, 1), rnd(-.5, 1.4), rnd(-1, 1))), V(rnd(-1, 1), rnd(2, 6), rnd(0, 3)), f.look.aura, rnd(.06, .16), .6); }
/* ---------- fight ---------- */
const D = 2.6, F = []; let G = { on: false, mode: 'load', t: 0, warn: 0, tut: 0 }, pts_ = 0, clock = 0, slow = 1, slowT = 0, stop = 0, shake = 0, zoom = 0, models = {}, clash = null;
const homeZ = f => f.side ? -D : D, other = f => F[1 - f.side];
function make(look, side) { look.mk = (look.props || []).map(([k, ...a]) => PROP[k](...a)); const f = new Fighter(scene, models[look.src], look, side); Object.assign(f, { look, hp: look.hp || 100, max: look.hp || 100, aura: 0, st: 'idle', s: 0, farmT: 0, think: 1.6, streak: 0, dcd: 0, want: null, tier: 0 }); f.root.position.z = homeZ(f); return f; }
const set = (f, st) => { f.st = st; f.s = 0; };
const free = f => f.st === 'idle' || f.st === 'farm' || f.st === 'dodge' && f.s > .5;
function gain(f, a) { if (f.rage) a *= 1.6; const b = f.aura; f.aura = clamp(f.aura + a, 0, 100); if (b < 100 && f.aura >= 100 && !f.side) { snd.sfx.full(); buzz(30); } }
function score(n, p, small) { pts_ = Math.max(0, pts_ + n); float(p, (n > 0 ? '+' : '−') + fmt(Math.abs(n)) + (small ? '' : ' aura'), n > 0 ? F[0].look.aura : '#ff5a4d', small); }
function strike(f) { if (f.st === 'farm') endFarm(f); set(f, 'wind'); f.kick = Math.random() < .4; f.wt = f.side ? f.look.wind * rnd(.9, 1.15) : .1; f.warned = false; if (f.side) f.flash = .5; const o = other(f); if (o.side && G.on) { f.combo = (f.combo || 0) + 1; const pr = clamp(o.look.dodge + (f.combo - 1) * .14 - (o.st === 'farm' ? .15 : 0), 0, .85); if (free(o) && Math.random() < pr) o.react = .1; } }
function dodge(f) { if (f.dcd > 0) return; if (f.st === 'farm') endFarm(f); set(f, 'dodge'); f.dcd = .85; f.dir = Math.random() < .5 ? 1 : -1; snd.sfx.dodge(); for (let i = 0; i < 14; i++) part(V(f.center.x + rnd(-.2, .2), rnd(.2, 1.8), f.center.z), V(rnd(-.3, .3), .2, 0), f.look.aura, .05, .4); }
function endFarm(f) { f.farmT = 0; f.tier = 0; }
function hurt(f, dmg, by, kind) {
  if (f.st === 'farm') endFarm(f); f.hp -= dmg; f.flash = 1.2; f.aura = clamp(f.aura - (kind ? 30 : 9), 0, 100); set(f, 'stun'); f.stun = kind ? 1.1 : .5; f.back = kind ? 1.3 : .45; f.root.position.z = homeZ(f);
  const p = V(f.root.position.x, 1.25, f.root.position.z + (f.side ? .3 : -.3)); burst(p, by.look.aura, kind ? 120 : 46, kind ? 11 : 7); ring(p, by.look.aura, kind ? 4 : 1.7, false, .35); ring(p, by.look.aura, kind ? 8 : 3.5);
  f.cb = 0; if (!f.rage && f.hp > 0 && f.hp < f.max * .3) { f.rage = 1; setTimeout(() => { if (G.on) { shout('Rage!', f.look.aura); ring(V(0, 0, homeZ(f)), f.look.aura, 7); burst(V(0, .4, homeZ(f)), f.look.aura, 60, 9); snd.sfx.tier(3); f.power = 1; } }, 520); } snd.sfx.hit(kind ? 1.3 : 1); stop = kind ? .12 : .075; shake = kind ? .4 : .16; grade.uniforms.ab.value = kind ? 1.2 : .6; buzz(f.side ? 25 : 60);
  if (by.side) score(-Math.round(dmg) * 25, V(0, 1.7, D), false); else score(Math.round(dmg) * 50, V(0, 1.9, -D), false);
  if (f.hp <= 0) ko(f, by);
}
function land(f) { const o = other(f); if (o.st === 'dodge' && o.s < .62) { gain(o, 24); set(f, 'stun'); f.stun = .95; f.missed = true; f.back = 0; slow = .22; slowT = .45; snd.sfx.perfect(); o.flash = .3; ring(V(0, 0, o.root.position.z), o.look.aura, 4.5); if (!o.side) { did('dodge'); score(1000, o.head(), false); shout('Unbothered', o.look.aura); buzz([15, 30, 15]); G.tut = Math.max(G.tut, 2); } else { f.combo = 0; o.think = .1; float(o.head(), 'Unbothered', o.look.aura); } return; }
  let dm = 8.5 * (.7 + f.aura / 100 * .8) * (o.st === 'farm' ? 1.4 : 1) * (f.look.dmg || 1); f.aura = clamp(f.aura - 6, 0, 100); if (!f.side) G.tut += 1; if (f.rage) dm *= 1.15; f.cb = (f.cb || 0) + 1; if (!f.side) did('hit'); if (f.cb % 3 === 0) { const cb = f.cb; hurt(o, dm * 1.55, f, o.hp > dm * 1.55 ? 1 : 0); f.cb = cb; if (o.hp > 0) shout('Combo!', f.look.aura); if (!f.side) { did('combo'); score(1500, o.head(), true); } } else hurt(o, dm, f); }
function ult(f) { const o = other(f); f.met = !f.side && clock - (f.topT ?? -9) < 1.6 || f.side && stage % RN > 6 && Math.random() < .4; if (f.st === 'farm') endFarm(f); if (o.st === 'farm') endFarm(o); if (o.st === 'wind') set(o, 'idle'); set(f, 'charge'); f.ct = f.side ? 1.35 : 1; f.warned = false; f.power = 1; snd.sfx.charge(); shout(f.met ? 'Meteor!' : f.side ? f.look.name : 'Beam', f.look.aura); o.combo = 0;
  f.meet = f.side || f.met ? false : o.aura >= 50 && Math.random() < .75; }
function fire(f) { const o = other(f); f.aura = 0; if (f.meet) { o.aura = 0; startClash(f); return; } set(f, 'fire'); f.done = false; snd.sfx.beam(); grade.uniforms.fl.value = .5; shake = .3; f.miss = o.st === 'dodge' && o.s < .7; if (f.side === 0 && Math.random() < o.look.dodge * .5) { f.miss = true; dodge(o); } }
function startClash() { clash = { v: .5, t: 0 }; for (const f of F) set(f, 'clash'); snd.sfx.beam(); grade.uniforms.fl.value = .6; $('#clash').hidden = false; $('#ctl').style.visibility = 'hidden'; G.warn = 0; }
function tap() { if (!clash) return; clash.v += .052; snd.sfx.tap(clash.v); shake = Math.max(shake, .1); buzz(8); }
function endClash(w) { clash = null; $('#clash').hidden = true; $('#ctl').style.visibility = ''; const l = other(w); set(w, 'fire'); w.done = true; w.miss = false; grade.uniforms.fl.value = .7; w.met = false; if (!w.side) { did('clash'); score(5000, V(0, 2, 0)); } hurt(l, 42 * (w.look.dmg || 1), w, 1); }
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
    case 'farm': { f.farmT += dt; const m = f.side ? f.look.farm : 1; gain(f, dt * 13 * m * Math.min(2.4, 1 + f.farmT * .35)); const t = f.farmT < .8 ? 0 : f.farmT < 2 ? 1 : f.farmT < 3.4 ? 2 : 3; if (t > 2) f.topT = clock; if (t > f.tier) { f.tier = t; ring(V(0, 0, R.z), f.look.aura, 2 + t * 1.6); burst(V(0, .2, R.z), f.look.aura, 20 + t * 14, 5); if (!f.side) { if (t === 3) did('top'); snd.sfx.tier(t); shake = .05 * t; buzz(15 * t); shout('×' + (t + 1), f.look.aura); } }
      f.pose(t === 0 ? POSE.arms : t === 1 ? (f.side || stage % 2 ? rollPose(f.farmT) : POSE.rise) : t === 2 ? (stage % 2 ? POSE.rise : rollPose(f.farmT)) : POSE.god, 7);
      if (!f.side && (f.tick = (f.tick || 0) + dt) > .42) { f.tick = 0; score(100 * (t + 1), f.head(), true); } R.z += (z - R.z) * Math.min(1, dt * 12); break; }
    case 'wind': f.pose(POSE.windP, 16); if (f.side) { const left = f.wt - f.s; if (!f.warned && left < .5) { f.warned = true; snd.sfx.warn(); G.warn = Math.max(left, 0) + .14; f.flash = 1; ring(f.head(), '#ff2a1c', 1.1, false, .3); } } if (f.s >= f.wt) { set(f, 'dash'); f.z0 = R.z; snd.sfx.dash(); } break;
    case 'dash': { const k = clamp(f.s / .12); R.z = f.z0 + (hit - f.z0) * k * k; f.pose(f.kick ? POSE.kick : POSE.punch, 26); for (let i = 0; i < 3; i++) part(V(rnd(-.3, .3), rnd(.3, 1.8), R.z), V(0, 0, (f.side ? -1 : 1) * 2), f.look.aura, .07, .35); if (k >= 1) { G.warn = f.side ? 0 : G.warn; set(f, 'hold'); land(f); } break; }
    case 'hold': f.pose(f.kick ? POSE.kick : POSE.punch, 26); if (f.s > .2) set(f, 'ret'); break;
    case 'ret': f.pose(POSE.guard, 12); R.z += (z - R.z) * (1 - Math.exp(-15 * dt)); if (f.s > .28) { set(f, G.on ? 'idle' : 'done'); f.think = Math.min(f.think, 1.2); } break;
    case 'dodge': { const p = POSE.dodgeL.slice(); if (f.dir < 0) p[10] *= -1; f.pose(f.s < .55 ? p : POSE.calm, 20); if (f.s > .66) set(f, 'idle'); break; }
    case 'stun': f.pose(POSE.hurt, 18); if (!f.missed) { const b = z + (f.side ? -1 : 1) * f.back; R.z += (b - R.z) * (1 - Math.exp(-14 * dt)); } if (f.s > f.stun) { f.missed = false; set(f, 'ret'); } break;
    case 'charge': case 'charge2': f.pose(f.met ? POSE.sky : POSE.beamC, 9); R.z += (z - R.z) * .2; if (Math.random() < .8) { const h = f.hand(), v = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); part(h.clone().add(v), v.multiplyScalar(-2.4), f.look.aura, .06, .4); }
      if (f.st === 'charge') { if (f.side && !f.warned && f.s > f.ct - .5) { f.warned = true; if (!f.meet) { G.warn = .55; snd.sfx.warn(); } } if (f.s >= f.ct) fire(f); } break;
    case 'fire': f.pose(f.met ? POSE.sky : POSE.beamF, 24); shake = Math.max(shake, .1); if (!f.done && f.s > (f.met ? .56 : .14)) { f.done = true; if (f.miss) { if (!o.side) { score(3000, o.head()); shout('Unbothered', o.look.aura); } gain(o, 30); snd.sfx.perfect(); ring(V(0, 0, oz), o.look.aura, 5); } else { hurt(o, (f.met ? 54 : 40) * (f.look.dmg || 1), f, 1); if (!f.side) did(f.met ? 'met' : 'beam'); } if (f.met) { shake = .6; grade.uniforms.fl.value = .5; for (let i = 0; i < 3; i++) ring(V(0, 0, oz), f.look.aura, 5 + i * 3, true, .5 + i * .2); burst(V(0, .6, oz), f.look.aura, 160, 14, .09); burst(V(0, .3, oz), '#ffffff', 50, 9, .05); } } if (f.s > (f.met ? 1.15 : .95)) set(f, 'ret'); break;
    case 'clash': f.pose(POSE.beamF, 24); R.z += (z - R.z) * .2; break;
    case 'ko': f.pose(POSE.kneel, 5); R.z += (z - R.z) * .06; break;
    case 'done': R.z += (z - R.z) * Math.min(1, dt * 8); break;
  }
}
function beamsUpdate(dt) {
  let lit = 0; ball.visible = false; met.visible = false; const a = F[0], b = F[1]; if (!b) return;
  if (clash) { clash.t += dt; clash.v -= dt * b.look.pull * (1 + clash.t * .08); const h0 = a.hand(), h1 = b.hand(), m = h0.clone().lerp(h1, clamp(.1 + clash.v * .8)); beam(0, h0, m, a.look.aura, 1); beam(1, h1, m, b.look.aura, 1); ball.visible = true; ball.position.copy(m); ball.scale.setScalar(2.1 + .5 * Math.sin(clock * 40)); ball.material.color.set(clash.v > .5 ? a.look.aura : b.look.aura).multiplyScalar(2); lit = 40; bl.position.copy(m); bl.color.copy(ball.material.color); shake = Math.max(shake, .07); burst(m, Math.random() < .5 ? a.look.aura : b.look.aura, 3, 7); $('#clash i').style.transform = `scaleX(${clamp(clash.v)})`; if (clash.v >= 1) endClash(a); else if (clash.v <= 0) endClash(b); }
  else for (const f of F) { const on = f.st === 'fire', ch = f.st === 'charge' || f.st === 'charge2'; if (on && f.met) { beams[f.side].visible = false; meteor(f, other(f)); lit = 34; bl.position.copy(met.position); bl.color.set(f.look.aura); } else if (on) { const h = f.hand(), k = clamp(f.s / .13), e = h.clone(); e.z = h.z + (f.side ? 1 : -1) * (f.miss ? 60 : D * 2 - .5) * k; if (!f.miss) e.y += (1.15 - e.y) * .5; beam(f.side, h, e, f.look.aura, f.s < .7 ? 1 : clamp(1 - (f.s - .7) / .22)); lit = 30 * clamp(1.4 - f.s); bl.position.copy(h).lerp(e, .5); bl.color.set(f.look.aura); ball.visible = true; ball.position.copy(h); ball.scale.setScalar(1.6 * clamp(1.6 - f.s)); ball.material.color.set(f.look.aura).multiplyScalar(2); } else { beams[f.side].visible = false; if (ch) { ball.visible = true; ball.position.copy(f.hand()); if (f.met) { ball.position.y += .5 + f.s * .6; } ball.scale.setScalar((f.met ? 2.6 : 1) * (.25 + f.s * .8) + .08 * Math.sin(clock * 60)); ball.material.color.set(f.look.aura).multiplyScalar(1.8); } } }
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
  const a = snap ? 1 : 1 - Math.exp(-k * dt); cp.lerp(cw, a); cl.lerp(cx, a); fov += (fovT - fov) * a; cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(cp); const s = calm ? 0 : shake; cam.position.x += Math.sin(clock * 91) * s * .5; cam.position.y += Math.sin(clock * 73) * s * .5; cam.lookAt(cl); cam.rotation.z += Math.sin(clock * 57) * s * .06; window.__cov?.(cam); shake *= Math.exp(-7 * dt);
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
function hero(i = more.s) { return { src: 'a', mat: m => { m.envMapIntensity = 1.1; }, ...SKINS[i], aura: COLORS[color][1], hp: 100 + 12 * rankN(), dmg: 1 + .09 * rankN() }; }
function title() { F.splice(0).forEach(f => f.dispose()); world.set(RIVALS[stage % RN].arena); F[0] = make(hero(), 0); F[0].st = 'show'; F[0].yaw = F[0].yawT = .15; F[0].pose(POSE.arms); G.mode = 'title'; $('#title').hidden = false; $('#end').hidden = true; $('#hud').classList.add('off'); $('#total').textContent = total ? fmt(total) + ' aura' : ''; skin(more.s); camera(1, true); }
function begin() {
  F.splice(0).forEach(f => f.dispose()); const i = stage % RN, lap = Math.floor(stage / RN), b = RIVALS[i], r = { ...b, hp: b.hp * (1 + lap * .3), dodge: Math.min(.7, b.dodge + lap * .12), wind: Math.max(.36, b.wind - lap * .15), dmg: b.dmg + lap * .15, pull: b.pull + lap * .06, farm: b.farm + lap * .2 };
  if (new T.Color(r.aura).getHexString() === new T.Color(COLORS[color][1]).getHexString()) r.aura = '#e8f0ff';
  world.set(b.arena); F[0] = make(hero(), 0); F[0].fold = 1; F[1] = make(r, 1); F[1].pose(POSE.arms); F[1].cur = POSE.calm.slice(); F[0].pose(POSE.calm); F.forEach(f => f.st = 'show'); clash = null; held = false; pts_ = pshow = 0; $('#hud').classList.add('off');
  document.documentElement.style.setProperty('--e', r.aura); $('#en').textContent = r.name; $('#title').hidden = $('#end').hidden = true; $('#clash').hidden = true; $('#ctl').style.visibility = '';
  G = { on: false, mode: 'intro', t: 0, warn: 0, tut: 0 }; camera(1, true); shout(r.name, r.aura); F[1].aura = 30; ring(V(0, 0, -D), r.aura, 5);
}
function flow() {
  if (G.mode === 'intro') { if (G.t > .5 && !G.p) { G.p = 1; F[1].pose(POSE.rise, 4); } if (G.t > 1.75 && !G.a) { G.a = 1; F[1].aura = 0; F.forEach(f => f.pose(POSE.guard)); } if (G.t > 2.5) { G.mode = 'fight'; G.on = true; F.forEach(f => set(f, 'idle')); F[1].think = stage ? 1 : 2.6; shout('Fight'); $('#hud').classList.remove('off'); } }
  if (G.mode === 'ko' && G.t > 2.1) { G.mode = 'end'; G.t = 0; const w = F[G.win ? 0 : 1]; set(w, 'show'); F[G.win ? 1 : 0].hp = 0; if (G.win) { w.fold = 0; w.yawT = w.yaw - Math.PI + .2; w.pose(POSE.arms, 5); } else w.pose(POSE.arms, 5);
    let n; if (G.win) { n = 10000 * (stage + 1); pts_ += n; total += pts_; did('ko'); stage++; snd.sfx.win(); } else { n = -Math.min(total, 1000 * (stage + 1)); total += n; snd.sfx.lose(); } store.set('total', total); store.set('stage', stage);
    const e = $('#end'); e.hidden = false; e.querySelector('h2').textContent = G.win ? (stage % RN ? (stage % RN === RN - 1 ? 'Final boss' : 'Aura god') : 'Champion!') : 'Aura lost'; e.querySelector('p').textContent = (G.win ? '+' + fmt(pts_) : '−' + fmt(-n)) + ' aura'; $('#next span').textContent = G.win ? 'Next' : 'Again'; $('#next').style.visibility = 'hidden'; setTimeout(() => $('#next').style.visibility = '', 900); }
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
load().then(() => { window.aura = dbg; dbg.tick = tick; if (!window.abHold) requestAnimationFrame(loop); }).catch(e => { console.error(e); $('#total').textContent = 'Could not load. Reload to try again.'; $('#load').hidden = true; });
$('#skL').onclick = () => { snd.start(); reSkin(sk - 1); }; $('#skR').onclick = () => { snd.start(); reSkin(sk + 1); };
export const dbg = { F, more, SKINS, RIVALS, reSkin, cam, scene, world, comp, met, score: v => { total = v; }, set color(v) { color = v; paint(); }, camera, V, POSE_: POSE, fire, get total() { return total; }, get G() { return G; }, begin, set stage(v) { stage = v; }, set held(v) { held = v; }, press, tap, title, strike, ult, dodge, hurt, shot: () => comp.render(), get clash() { return clash; }, POSE };
