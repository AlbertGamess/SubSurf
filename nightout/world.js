// Builds everything you see: the street, the warehouse, the props and the people.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as Sk from 'three/addons/utils/SkeletonUtils.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

const R = (() => { let s = 7; return (a = 1, b = 0) => { s = (s * 16807) % 2147483647; return b + (a - b) * (s / 2147483647); }; })();
export const rnd = R;
export const mats = {}, tex = {}, people = {};

/* ---------- loading ---------- */
export async function load(progress) {
  const names = ['concrete_d', 'concrete_n', 'concrete_r', 'plaster_d', 'plaster_n', 'steel_d', 'steel_n', 'steel_r', 'wood_d', 'wood_n', 'brick_d', 'brick_n', 'asphalt_d', 'asphalt_n', 'mask'];
  const chars = ['guard', 'maya', 'leo', 'dani'];
  let n = 0; const all = names.length + chars.length * 3, tick = k => progress((n += k) / all);
  const tl = new T.TextureLoader(), gl = new GLTFLoader();
  await Promise.all([
    ...names.map(k => tl.loadAsync('a/' + k + '.jpg').then(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (k.endsWith('_d')) t.colorSpace = T.SRGBColorSpace; tex[k] = t; tick(1); })),
    ...chars.map(k => fetch('a/' + k + '.json').then(r => { if (!r.ok) throw new Error(k); return r.json(); }).then(([d]) => gl.parseAsync(Uint8Array.from(atob(d), c => c.charCodeAt(0)).buffer, '')).then(g => { people[k] = g; tick(3); }))
  ]);
  const M = (name, base, o = {}) => { mats[name] = new T.MeshStandardMaterial({ map: tex[base + '_d'], normalMap: tex[base + '_n'], roughnessMap: tex[base + '_r'] || null, roughness: 1, ...o }); };
  M('concrete', 'concrete', { vertexColors: true });
  M('floor', 'concrete', { vertexColors: true, color: 0x8d8a86, roughness: .85, metalness: .05 });
  M('plaster', 'plaster', { vertexColors: true, roughness: .8 });
  M('brick', 'brick', { vertexColors: true, roughness: .92, color: 0x9a8a84 });
  M('ceil', 'concrete', { vertexColors: true, color: 0x6a6866 });
  M('yard', 'asphalt', { vertexColors: true, roughness: .55, color: 0x8a8a92 });
  M('asphalt', 'asphalt', { roughness: .5, color: 0x77777f });
  M('pave', 'concrete', { roughness: .6, color: 0x8a8a8c });
  for (const [k, c] of Object.entries({ steel: 0x9aa0a4, steelBlue: 0x2f5f86, steelRed: 0x9c3a2a, steelGreen: 0x4d6a52, steelDark: 0x3c4044, steelYel: 0xb98a22 })) M(k, 'steel', { color: c, metalness: .35 });
  M('panel', 'plaster', { color: 0x5a4f4a, roughness: .7 }); M('wood', 'wood', { roughness: .85 }); M('woodDark', 'wood', { roughness: .8, color: 0x7a6a5c });
  for (const [k, c] of Object.entries({ b0: 0x8f7c74, b1: 0x77787f, b2: 0xb5a594, b3: 0x6b5f5c })) M(k, 'brick', { color: c, roughness: .8 });
  const S = (n, color, roughness = .6, metalness = 0, o = {}) => mats[n] = new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
  S('black', 0x111113, .5, .3); S('rubber', 0x0c0c0d, .85); S('chrome', 0xc8ccd0, .22, 1); S('glass', 0x05070a, .06, .6);
  S('cloth', 0x5b5a4e, .95); S('white', 0xd8d8d2, .7); S('plastic', 0x23262a, .45); S('skirting', 0x1c1c1e, .7); S('trim', 0x2a2624, .7);
  S('gold', 0xe0b040, .25, 1, { emissive: 0x6a4700, emissiveIntensity: .9 }); S('red', 0xa31515, .4, .2); S('lampOff', 0x9a9a90, .5);
}

/* ---------- geometry batching ---------- */
export class Batch {
  constructor(scene) { this.s = scene; this.m = new Map(); }
  add(g, mat, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1)));
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this;
  }
  end() {
    const out = [];
    for (const [mat, gs] of this.m) { const m = new T.Mesh(mergeGeometries(gs), typeof mat === 'string' ? mats[mat] : mat); m.castShadow = m.receiveShadow = true; this.s.add(m); out.push(m); }
    this.m.clear(); return out;
  }
}
export function box(w, h, d, t = 1.6, r = 0) {
  const g = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d);
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, o = R(1);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay > ax && ay > az) u.setXY(i, p.getX(i) / t + o, p.getZ(i) / t + o); else if (ax > az) u.setXY(i, p.getZ(i) / t + o, p.getY(i) / t + o); else u.setXY(i, p.getX(i) / t + o, p.getY(i) / t + o);
  } return g;
}
const cyl = (r, h, s = 14, r2 = r) => new T.CylinderGeometry(r2, r, h, s);
export function canvasTex(w, h, fn, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
export const glow = (c, i = 3) => new T.MeshStandardMaterial({ color: 0, emissive: c, emissiveIntensity: i });
export function beam(r1, r2, len, color, op) {
  const g = new T.CylinderGeometry(r1, r2, len, 32, 1, true); g.translate(0, -len / 2, 0);
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { c: { value: new T.Color(color) }, o: { value: op } },
    vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float o;varying vec2 u;varying vec3 n,v;void main(){float f=pow(max(abs(dot(normalize(n),normalize(v))),1e-4),2.2);gl_FragColor=vec4(c*o*f*pow(max(u.y,0.),1.8),1.);}'
  });
  const b = new T.Mesh(g, m); b.renderOrder = 5; return b;
}
export function puddles(w, d, amount, scale) {
  const r = new Reflector(new T.PlaneGeometry(w, d), {
    textureWidth: 640, textureHeight: 360, multisample: 0, clipBias: .003, shader: {
      name: 'wet', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, mask: { value: null }, t: { value: 0 }, amt: { value: amount }, sc: { value: scale } },
      vertexShader: 'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 w;void main(){vU=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D tDiffuse,mask;uniform float t,amt,sc;varying vec4 vU;varying vec3 w;
      void main(){float m=texture2D(mask,w.xz*sc).r;vec2 n=texture2D(mask,w.xz*.45+vec2(t*.02,-t*.015)).gb+texture2D(mask,w.xz*.31-vec2(t*.02,t*.01)).gb-1.;
      float wet=mix(.22,1.,smoothstep(.32,.7,m));vec3 e=cameraPosition-w;float f=.10+.90*pow(1.-clamp(e.y/length(e),0.,.999),2.6);
      vec2 u=vU.xy/vU.w+n*mix(.05,.012,wet);float b=mix(.02,.004,wet);vec3 c=vec3(0);for(int i=-2;i<=2;i++)c+=texture2D(tDiffuse,u+vec2(0.,float(i)*b)).rgb;
      gl_FragColor=vec4(min(c*.2,vec3(6.))*wet*f*amt,1.);}` }
  });
  r.rotation.x = -Math.PI / 2; r.material.transparent = true; r.material.depthWrite = false; r.material.blending = T.AdditiveBlending; r.material.uniforms.mask.value = tex.mask; r.renderOrder = 1; return r;
}
export function rain(n = 1400) {
  const p = new Float32Array(n * 6), e = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = R(-9, 9), y = R(0, 9), z = R(-9, 9); p.set([x, y, z, x, y, z], i * 6); e[i * 2 + 1] = 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1));
  const l = new T.LineSegments(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new T.Vector3() } },
    vertexShader: 'attribute float e;uniform float t;uniform vec3 c;varying float a;void main(){vec3 p=position;p.xz=mod(p.xz-c.xz,18.)-9.+c.xz;p.y=mod(p.y-t*9.,9.)+e*.28;p.x+=e*.02;a=1.-e*.8;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.55,.62,.75)*.16*a,1.);}'
  })); l.frustumCulled = false; l.renderOrder = 6; return l;
}

/* A few real lights follow the player and jump to the nearest lamps. */
export class Pool {
  constructor(scene, n) { this.f = []; this.l = Array.from({ length: n }, () => { const l = new T.PointLight(0xffffff, 0, 14, 1.8); scene.add(l); return l; }); }
  add(x, y, z, color, power, dist = 12, group = 'main') { const f = { p: new T.Vector3(x, y, z), color: new T.Color(color), power, dist, group, k: 1, flick: R(1) < .3 }; this.f.push(f); return f; }
  update(p, t, far = 24) {
    const s = this.f.filter(f => f.k > .01).map(f => [f.p.distanceToSquared(p), f]).sort((a, b) => a[0] - b[0]);
    this.l.forEach((l, i) => { const e = s[i]; if (!e || e[0] > far * far) { l.intensity = 0; return; } const f = e[1], d = Math.sqrt(e[0]); l.position.copy(f.p); l.color.copy(f.color); l.distance = f.dist; const nxt = s[this.l.length] ? Math.sqrt(s[this.l.length][0]) : far; l.intensity = f.power * f.k * Math.min(1, Math.max(0, (nxt - d) / 2)) * (f.flick ? (Math.sin(t * 31) * Math.sin(t * 7.3) > .82 ? .25 : 1) : 1); });
  }
}

/* ---------- people ---------- */
let clips = null;
function modelQuat(o, root, q = new T.Quaternion()) { q.identity(); while (o && o !== root) { q.premultiply(o.quaternion); o = o.parent; } return q; }
export class Human {
  constructor(kind, height) {
    const g = people[kind], m = this.model = Sk.clone(g.scene); this.kind = kind; this.root = new T.Group(); this.root.add(m); m.updateMatrixWorld(true);
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (o.material) { o.material.envMapIntensity = .6; if (o.material.metalness > .5 && kind !== 'guard') o.material.metalness = .1; } } });
    const H = { guard: 1.832, maya: 1.664, leo: 1.873, dani: 1.849 }[kind], s = height / H; m.scale.multiplyScalar(s); if (kind === 'guard') m.rotation.y = Math.PI;
    this.mixer = new T.AnimationMixer(m); this.a = {};
    for (const n of ['Idle', 'Walk', 'Run']) { const c = kind === 'guard' ? T.AnimationClip.findByName(g.animations, n) : this.retarget(n, m); const a = this.a[n] = this.mixer.clipAction(c); a.play(); a.setEffectiveWeight(n === 'Idle' ? 1 : 0); a.time = R(1); }
    this.speed = 0; this.w = { Idle: 1, Walk: 0, Run: 0 }; this.heading = 0; this.pos = this.root.position; this.head = m.getObjectByName(kind === 'guard' || kind === 'maya' ? 'mixamorigHead' : 'Head');
  }
  retarget(n, m) {
    const src = people.guard, clip = T.AnimationClip.findByName(src.animations, n), pre = this.kind === 'maya' ? 'mixamorig' : '';
    const sm = src.scene; sm.updateMatrixWorld(true); const sh = sm.getObjectByName('mixamorigHips'), th = m.getObjectByName(pre + 'Hips'), RY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI);
    const P = RY.clone().multiply(modelQuat(sh.parent, sm)), Q = modelQuat(th.parent, null).invert(); const inv = th.parent.matrixWorld.clone().invert(), rest = th.getWorldPosition(new T.Vector3()), sRest = sh.getWorldPosition(new T.Vector3());
    const out = [];
    for (const tr of clip.tracks) {
      let [b, prop] = tr.name.split('.'); b = b.replace('mixamorig', ''); if (prop === 'scale' || (prop === 'position' && b !== 'Hips') || !m.getObjectByName(pre + b)) continue;
      const v = tr.values.slice();
      if (b === 'Hips' && prop === 'quaternion') for (let i = 0; i < v.length; i += 4) new T.Quaternion().fromArray(v, i).premultiply(P).premultiply(Q).toArray(v, i);
      if (b === 'Hips' && prop === 'position') for (let i = 0; i < v.length; i += 3) { const w = new T.Vector3().fromArray(v, i).applyMatrix4(sh.parent.matrixWorld); new T.Vector3(rest.x - (w.x - sRest.x), rest.y * w.y / sRest.y, rest.z).applyMatrix4(inv).toArray(v, i); }
      out.push(new tr.constructor(pre + b + '.' + prop, tr.times.slice(), v));
    }
    return new T.AnimationClip(n, clip.duration, out);
  }
  face(x, z, dt, k = 8) { let d = Math.atan2(x, z) - this.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); this.heading += d * Math.min(1, dt * k); this.root.rotation.y = this.heading; }
  update(dt, v) {
    this.speed += (v - this.speed) * Math.min(1, dt * 8); const s = this.speed, run = T.MathUtils.smoothstep(s, 2.2, 3.4), walk = Math.min(1, s / .9) * (1 - run), W = { Idle: Math.max(0, 1 - walk - run), Walk: walk, Run: run };
    for (const n in W) this.a[n].setEffectiveWeight(W[n]); this.a.Walk.timeScale = Math.max(.5, s / 1.55); this.a.Run.timeScale = Math.max(.6, s / 4.2); this.mixer.update(dt);
  }
}

/* ---------- vehicles ---------- */
function extr(pts, w, bevel) { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }); g.translate(0, 0, -(w - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return g; }
export function vehicle(type, color, lights = false) {
  const g = new T.Group(), paint = new T.MeshPhysicalMaterial({ color, metalness: .35, roughness: .38, clearcoat: 1, clearcoatRoughness: .08 }), b = new Batch(g), van = type === 'van';
  const L = van ? 2.7 : 2.25, W = van ? 1.95 : 1.8;
  if (van) {
    b.add(extr([[-L + .1, .42], [L - .1, .42], [L, .95], [L - .15, 1.12], [L - .95, 1.3], [L - 1.6, 2.18], [L - 2, 2.28], [-L + .15, 2.28], [-L, 2.1]], W, .09), paint);
    for (const s of [-1, 1]) { b.add(extr([[L - 1.75, 1.32], [L - 1.12, 1.32], [L - 1.68, 2.05], [L - 1.9, 2.05]], .03, .005), 'glass', s * (W / 2 + .0), 0, 0); b.add(box(.012, .02, 2.9), 'black', s * W / 2, 1.2, -.75); b.add(box(.012, 1.6, .02), 'black', s * W / 2, 1.3, .7); b.add(box(.012, 1.6, .02), 'black', s * W / 2, 1.3, -.7); b.add(box(.3, .22, .12, 1, .04), 'black', s * (W / 2 + .14), 1.35, L - 1.3); }
    const ws = new T.PlaneGeometry(W - .3, 1.02); b.add(ws, 'glass', 0, 1.80, L - 1.17, 0, -.64); b.add(box(W - .1, .3, .2, 1, .05), 'black', 0, .55, L + .06); b.add(box(W - .95, .2, .05), 'black', 0, .84, L + .08); b.add(box(.5, .13, .02), 'white', 0, .56, L + .17);
  } else {
    b.add(extr([[-L, .4], [L, .4], [L + .02, .72], [L - .35, .84], [L - 1.15, .94], [-L + .75, .98], [-L + .05, .92]], W, .1), paint);
    b.add(extr([[L - 1.2, .92], [L - 1.85, 1.4], [-L + 1.45, 1.42], [-L + .7, .95]], W - .3, .08), 'glass'); b.add(extr([[L - 1.9, 1.39], [L - 2, 1.45], [-L + 1.5, 1.47], [-L + 1.38, 1.39]], W - .32, .05), paint);
    for (const s of [-1, 1]) { b.add(box(.06, .5, .07), paint, s * (W / 2 - .17), 1.18, -.25); b.add(box(.22, .14, .1, 1, .03), paint, s * (W / 2 + .1), 1, L - 1.45); b.add(box(.015, .5, .015), 'black', s * (W / 2 + .002), .7, .7); b.add(box(.015, .5, .015), 'black', s * (W / 2 + .002), .7, -.5); }
    b.add(box(W - .2, .16, .15, 1, .04), 'black', 0, .42, L + .05); b.add(box(W - .2, .16, .15, 1, .04), 'black', 0, .42, -L - .05); b.add(box(.9, .14, .04), 'black', 0, .66, L + .09);
  }
  const wr = van ? .37 : .33;
  for (const s of [-1, 1]) for (const z of [L - .9, -L + .85]) {
    b.add(cyl(wr + .07, .06, 24), 'black', s * (W / 2 - .02), wr + .02, z, 0, 0, Math.PI / 2); const t = new T.TorusGeometry(wr - .1, .11, 12, 28); b.add(t, 'rubber', s * (W / 2 - .06), wr, z, Math.PI / 2);
    b.add(cyl(wr - .13, .1, 20), 'chrome', s * (W / 2 - .04), wr, z, 0, 0, Math.PI / 2); for (let i = 0; i < 5; i++) b.add(box(.12, .05, wr * 1.5), 'steelDark', s * (W / 2 - .03), wr, z, 0, i * Math.PI / 5);
  }
  b.end(); g.head = glow(lights ? 0xfff1d0 : 0x777770, lights ? 14 : .15); g.tail = glow(0xff1505, lights ? 4 : .25);
  for (const s of [-1, 1]) { const y = van ? .84 : .68, h = new T.Mesh(box(.32, .15, .06, 1, .03), g.head); h.position.set(s * (W / 2 - .3), y, L + (van ? .08 : .1)); const r = new T.Mesh(box(van ? .12 : .32, van ? .4 : .12, .05, 1, .02), g.tail); r.position.set(s * (W / 2 - .2), van ? 1 : .78, -L - (van ? .08 : .1)); g.add(h, r); }
  return g;
}

/* ---------- STREET ---------- */
function sign(text, color, w, h, font = 'italic 700 150px "Yellowtail","Brush Script MT",cursive') {
  const t = canvasTex(1024, Math.round(1024 * h / w), (c, W, H) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const [b, l, s] of [[50, 14, color], [22, 11, color], [6, 9, color], [0, 4, '#fff']]) { c.shadowColor = color; c.shadowBlur = b; c.strokeStyle = s; c.lineWidth = l; c.strokeText(text, W / 2, H / 2, W - 60); } });
  return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, blending: T.AdditiveBlending, transparent: true, depthWrite: false, color: new T.Color(3, 3, 3) }));
}
export function buildStreet() {
  const s = new T.Scene(); s.background = new T.Color(0x070a14); s.fog = new T.FogExp2(0x0a0e1b, .017); const b = new Batch(s), pool = new Pool(s, 7);
  s.add(new T.HemisphereLight(0x5a6fa8, 0x3a2c20, 1.15));
  b.add(box(9, .2, 150, 4), 'asphalt', 0, -.1, -35);
  for (const k of [-1, 1]) { b.add(box(3.6, .16, 150, 2.4), 'pave', k * 6.3, .08, -35); b.add(box(.16, .18, 150, 2), 'concreteP' in mats ? 'concreteP' : 'pave', k * 4.45, .085, -35); }
  const line = new T.MeshStandardMaterial({ color: 0xb9b9ae, roughness: .5 }); for (let z = 30; z > -100; z -= 5) if (Math.abs(z + 36) > 4) b.add(box(.14, .012, 2.2), line, 0, .003, z); for (let i = 0; i < 8; i++) b.add(box(.55, .012, 3), line, -3.7 + i * 1.05, .003, -36);
  // windows
  const winTex = []; for (let i = 0; i < 5; i++) winTex.push(new T.MeshStandardMaterial({ color: 0, roughness: .1, emissive: 0xffffff, emissiveIntensity: i < 3 ? 1.1 : 0.05, emissiveMap: canvasTex(128, 192, (c, W, H) => { const w = [['#ffcf87', '#8a4d1c'], ['#ffe2b0', '#7a5a38'], ['#a9c8ff', '#22335c'], ['#334', '#112'], ['#223', '#111']][i], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, w[0]); g.addColorStop(1, w[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.45)'; if (i < 2) { c.fillRect(0, 0, 26 + i * 8, H); c.fillRect(W - 30, 0, 30, H); c.beginPath(); c.ellipse(70, H - 20, 26, 40, 0, 0, 7); c.fill(); } else for (let y = 0; y < H; y += 9) c.fillRect(0, y, W, 5); }) }));
  const shops = [['Pizza', '#ff4a2a'], ['Arcade', '#ff2fd0'], ['Diner', '#24d6ff'], ['Records', '#ffb020'], ['Cinema', '#ff3355'], ['Noodles', '#38ff9a'], ['Open 24h', '#4a7dff'], ['Burgers', '#ff9a1a']]; let si = 0;
  const shopMat = shops.map((q, i) => new T.MeshStandardMaterial({ color: 0, roughness: .08, metalness: .2, emissive: 0xffffff, emissiveIntensity: .7, emissiveMap: canvasTex(512, 256, (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, i % 2 ? '#ffd9a0' : '#cfe4ff'); g.addColorStop(1, i % 2 ? '#80461c' : '#33415c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.filter = 'blur(1.5px)'; for (let r = 0; r < 3; r++) { c.fillStyle = 'rgba(20,12,8,.75)'; c.fillRect(0, 70 + r * 52, W, 5); for (let x = 4; x < W; x += R(24, 12)) { const h = R(34, 14); c.fillStyle = `hsl(${R(1) < .7 ? R(50, 10) : R(230, 180)} ${R(38, 12)}% ${R(38, 10)}%)`; c.fillRect(x, 70 + r * 52 - h, R(16, 8), h); } }
    c.fillStyle = 'rgba(12,8,8,.85)'; c.fillRect(0, H - 40, W, 40); for (let x = 30; x < W; x += 120) { c.beginPath(); c.ellipse(x + R(40), H - 62, 13, 15, 0, 0, 7); c.ellipse(x + 20, H - 22, 26, 36, 0, 0, 7); c.fill(); } for (let x = 60; x < W; x += 130) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 22, 26, 6, 0, 0, 7); c.fill(); }
  }) }));
  for (const k of [-1, 1]) {
    let z = 34; while (z > -112) {
      const w = R(13, 9), h = R(20, 11), x = k * 8.1, cz = z - w / 2, m = 'b' + Math.floor(R(4)), ry = -k * Math.PI / 2, dep = 8;
      b.add(box(dep, h, w, 2.6), m, x + k * dep / 2, h / 2 + .16, cz); b.add(box(.5, .4, w + .1), 'trim', x - k * .12, h + .1, cz); b.add(box(.3, .22, w), 'trim', x - k * .1, 3.75, cz);
      for (let y = 4.6; y < h - 1.5; y += 2.9) for (let q = 0; q < 4; q++) { const wz = z - w * (q + .5) / 4; b.add(new T.PlaneGeometry(1.05, 1.65), winTex[Math.min(4, Math.floor(R(8.4)))], x - k * .03, y + .8, wz, ry); b.add(box(.16, .1, 1.35), 'pave', x - k * .06, y - .07, wz); b.add(box(.12, .16, 1.3), 'trim', x - k * .05, y + 1.7, wz); b.add(box(.07, 1.65, .05), 'trim', x - k * .04, y + .8, wz); b.add(box(.07, .05, 1.05), 'trim', x - k * .04, y + .95, wz); for (const e of [-.55, .55]) b.add(box(.09, 1.65, .06), 'trim', x - k * .04, y + .8, wz + e); }
      if (R(1) < .5) { const fz = cz; for (let y = 4.3; y < h - 3; y += 2.9) { b.add(box(1.1, .05, 3), 'black', x - k * .6, y, fz); for (let i = -1.5; i <= 1.5; i += .25) b.add(box(.02, .9, .02), 'black', x - k * 1.12, y + .45, fz + i); b.add(box(.03, .03, 3), 'black', x - k * 1.12, y + .9, fz); b.add(box(.5, .04, 3.6), 'black', x - k * .7, y + 1.45, fz, 0, .9); } }
      const sh = shops[si % 8], sm = shopMat[si % 8]; si++;
      b.add(box(.12, 3.5, w - .4, 2), 'panel', x - k * .04, 1.85, cz); b.add(new T.PlaneGeometry(w * .58, 2.3), sm, x - k * .115, 1.95, cz + w * .14, ry); b.add(new T.PlaneGeometry(1.05, 2.3), sm, x - k * .115, 1.35, cz - w * .3, ry); b.add(box(.1, 2.5, .08), 'black', x - k * .1, 1.35, cz - w * .3 + .56); b.add(box(.1, 2.5, .08), 'black', x - k * .1, 1.35, cz - w * .3 - .56);
      if (R(1) < .6) b.add(extr([[0, 0], [1.3, -.5], [1.3, -.72], [1.26, -.72], [1.26, -.54], [0, -.06]], w * .6, .01), R(1) < .5 ? 'red' : 'steelGreen', x, 3.55, cz + w * .14, -k * Math.PI / 2 );
      const sg = sign(sh[0], sh[1], 3.6, 1.1); sg.position.set(x - k * .22, 4.25, cz + w * .1); sg.rotation.y = ry; s.add(sg); pool.add(x - k * 1.3, 3.8, cz + w * .1, sh[1], 15, 10);
      if (R(1) < .5) { const v = sign(sh[0].toUpperCase(), sh[1], 2.2, .55, '800 130px "Figtree",Arial,sans-serif'); v.position.set(x - k * 1.0, 6.2, cz - w * .34); v.rotation.z = Math.PI / 2; v.material.side = T.DoubleSide; s.add(v); b.add(box(.75, 2.4, .12), 'black', x - k * 1.0, 6.2, cz - w * .34 - .1); }
      z -= w + (R(1) < .3 ? .0 : 0);
    }
    for (let q = 24; q > -100; q -= 15) { const lz = q + (k > 0 ? 0 : 7); b.add(cyl(.09, 6.2, 10, .055), 'black', k * 4.85, 3.2, lz); b.add(cyl(.16, .6, 10, .11), 'black', k * 4.85, .4, lz); b.add(box(1.7, .07, .07), 'black', k * 4.1, 6.2, lz); b.add(box(.7, .1, .26, 1, .03), 'black', k * 3.4, 6.2, lz); const l = new T.Mesh(new T.PlaneGeometry(.55, .18), glow(0xffb566, 16)); l.rotation.x = Math.PI / 2; l.position.set(k * 3.4, 6.14, lz); s.add(l); const c = beam(.15, 2.6, 6, 0xff9d45, .055); c.position.set(k * 3.4, 6.1, lz); s.add(c); pool.add(k * 3.4, 5.7, lz, 0xffb274, 85, 19); }
    for (let q = 18; q > -100; q -= R(13, 7)) { if (Math.abs(q + 36) < 5 || (q < -36 && q > -58)) continue; const c = vehicle('car', [0x1b1f26, 0x7a1414, 0x2b4a6a, 0x8d8f92, 0x20382c, 0xb9b4a8][Math.floor(R(6))]); c.position.set(k * 3.35, 0, q); c.rotation.y = k > 0 ? Math.PI : 0; s.add(c); }
    for (let q = 20; q > -90; q -= R(17, 9)) { const t = R(1); if (t < .4) { b.add(cyl(.27, .85, 16, .3), 'steelDark', k * 5.05, .58, q); b.add(cyl(.32, .08, 16), 'black', k * 5.05, 1.02, q); } else if (t < .65) { b.add(cyl(.11, .6, 12), 'red', k * 5, .46, q); b.add(new T.SphereGeometry(.13, 12, 8), 'red', k * 5, .78, q); b.add(cyl(.05, .4, 8), 'red', k * 5, .55, q, 0, 0, 1.57); } else { b.add(new T.SphereGeometry(.34, 10, 8), 'black', k * 7.6, .4, q); b.add(new T.SphereGeometry(.28, 10, 8), 'black', k * 7.3, .36, q + .5); } }
  }
  b.end();
  const wet = puddles(16, 90, .95, .055); wet.position.set(0, .015, -30); s.add(wet);
  const wet2 = null; const r = rain(); s.add(r);
  const sp = new T.SpotLight(0xffb070, 260, 14, .75, .7, 1.7); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -.0004; sp.shadow.normalBias = .03; s.add(sp, sp.target);
  // skyline
  const sky = new T.Mesh(new T.SphereGeometry(190, 24, 12), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=normalize(p).y;gl_FragColor=vec4(mix(vec3(.05,.045,.07),vec3(.006,.009,.022),smoothstep(0.,.5,y)),1.);}' })); s.add(sky);
  return { scene: s, pool, wet, rain: r, spot: sp };
}

/* ---------- WAREHOUSE ---------- */
export const W = 42, D = 66, OZ = 34;
const hgt = new Float32Array(W * D), zone = new Uint8Array(W * D);
export const boxes = [], nav = new Uint8Array(W * D), low = new Float32Array(W * D);
export const ci = (x, z) => (z + OZ) * W + x;
export const floorAt = (x, z) => x < 0 || x >= W || z < -OZ || z >= D - OZ ? 0 : hgt[ci(x, z)];
const carve = (x, z, w, h, H, zn) => { for (let i = x; i < x + w; i++) for (let j = z; j < z + h; j++) { hgt[ci(i, j)] = H; zone[ci(i, j)] = zn; } };
export function solid(x0, z0, x1, z1, h) { const b = { x0, x1, z0, z1, h, on: true }; boxes.push(b); mark(b, 1); return b; }
export function mark(b, v) { b.on = !!v; for (let x = Math.floor(b.x0 + .15); x <= Math.floor(b.x1 - .15); x++) for (let z = Math.floor(b.z0 + .15); z <= Math.floor(b.z1 - .15); z++) { nav[ci(x, z)] = v; low[ci(x, z)] = v ? b.h : 0; } }
export function hits(px, pz, r, out) { // push a circle out of walls and props
  for (let k = 0; k < 2; k++) {
    const t = (x0, z0, x1, z1) => { const cx = Math.max(x0, Math.min(out.x, x1)), cz = Math.max(z0, Math.min(out.z, z1)), dx = out.x - cx, dz = out.z - cz, d = dx * dx + dz * dz; if (d < r * r) { if (d > 1e-8) { const l = Math.sqrt(d); out.x = cx + dx / l * r; out.z = cz + dz / l * r; } else { out.x = px; out.z = pz; } } };
    const X = Math.floor(out.x), Z = Math.floor(out.z); for (let i = X - 1; i <= X + 1; i++) for (let j = Z - 1; j <= Z + 1; j++) if (!floorAt(i, j)) t(i, j, i + 1, j + 1);
    for (const b of boxes) if (b.on && Math.abs(b.x0 + b.x1 - 2 * out.x) < b.x1 - b.x0 + 2 && Math.abs(b.z0 + b.z1 - 2 * out.z) < b.z1 - b.z0 + 2) t(b.x0, b.z0, b.x1, b.z1);
  }
}
export function sees(ax, az, bx, bz, eye) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .2); for (let i = 1; i < n; i++) { const x = Math.floor(ax + (bx - ax) * i / n), z = Math.floor(az + (bz - az) * i / n); if (!floorAt(x, z) || low[ci(x, z)] > eye) return false; } return true; }
export function path(ax, az, bx, bz) {
  const s = ci(Math.floor(ax), Math.floor(az)), e = ci(Math.floor(bx), Math.floor(bz)); if (s === e) return []; const prev = new Int32Array(W * D).fill(-1), q = [s]; prev[s] = s;
  for (let h = 0; h < q.length; h++) { const c = q[h]; if (c === e) break; for (const [d, a, b] of [[1], [-1], [W], [-W], [W + 1, W, 1], [W - 1, W, -1], [-W + 1, -W, 1], [-W - 1, -W, -1]]) { const n = c + d; if (n < 0 || n >= W * D || prev[n] >= 0 || !hgt[n] || (nav[n] && n !== e)) continue; if (a !== undefined && (!hgt[c + a] || nav[c + a] || !hgt[c + b] || nav[c + b])) continue; prev[n] = c; q.push(n); } }
  if (prev[e] < 0) return null; const p = []; for (let c = e; c !== s; c = prev[c]) p.push([c % W + .5, Math.floor(c / W) - OZ + .5]); return p.reverse();
}
export const code = Array.from({ length: 3 }, () => Math.floor(Math.random() * 9) + 1);

export function buildWarehouse() {
  const s = new T.Scene(); s.background = new T.Color(0x05070d); s.fog = new T.FogExp2(0x070a10, .03); const b = new Batch(s), pool = new Pool(s, 5), o = { scene: s, pool, doors: {}, items: {}, lamps: [] };
  carve(12, 8, 16, 14, 5.6, 0); carve(9, 4, 2, 22, 3, 2); carve(3, 20, 5, 5, 3, 1); carve(3, 13, 5, 5, 3, 1); carve(3, 4, 5, 7, 3, 3); carve(11, 4, 9, 2, 3, 2); carve(29, 4, 2, 22, 3, 2); carve(32, 3, 6, 7, 3.2, 3); carve(32, 12, 6, 5, 3, 1); carve(32, 19, 6, 5, 3, 1); carve(18, 23, 5, 5, 3, 1);
  carve(8, 22, 1, 1, 2.2, 1); carve(8, 15, 1, 1, 2.2, 1); carve(8, 7, 1, 1, 2.2, 3); carve(11, 12, 1, 2, 2.6, 2); carve(11, 19, 1, 2, 2.6, 2); carve(18, 6, 2, 2, 2.6, 2); carve(28, 14, 1, 2, 2.6, 2); carve(31, 6, 1, 1, 2.2, 3); carve(31, 14, 1, 1, 2.2, 1); carve(31, 21, 1, 1, 2.2, 1); carve(20, 22, 1, 1, 2.2, 1);
  carve(22, -1, 4, 9, 3.6, 5); carve(10, -32, 24, 31, 6, 4); carve(18, -34, 8, 2, 6, 4);
  // shell with soft corner shading baked in
  const Q = {}; const quad = (m, P, U, N, C) => { const a = Q[m] || (Q[m] = { p: [], u: [], n: [], c: [] }); for (const i of [0, 1, 2, 0, 2, 3]) { a.p.push(...P[i]); a.u.push(...U[i]); a.n.push(...N); a.c.push(C[i], C[i], C[i]); } };
  const wallM = ['brick', 'concrete', 'plaster', 'plaster', 'brick', 'concrete'], ts = [2.6, 3, 2.7, 2.7, 2.6, 3];
  for (let z = -OZ; z < D - OZ; z++) for (let x = 0; x < W; x++) {
    const H = hgt[ci(x, z)]; if (!H) continue; const zn = zone[ci(x, z)], w = (i, j) => !floorAt(i, j);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const A = (u, v) => { const X = x + u / 2, Z = z + v / 2; let k = 1; if (u % 2 === 0 && v % 2 === 0) { const c = [w(X - 1, Z - 1), w(X, Z - 1), w(X - 1, Z), w(X, Z)].filter(Boolean).length; k = [1, .6, .5, .38, .3][c]; } else if (u % 2 === 0) k = w(X - 1, z) || w(X, z) ? .52 : 1; else if (v % 2 === 0) k = w(x, Z - 1) || w(x, Z) ? .52 : 1; return k; };
      const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], P = y => c.map(([u, v]) => [x + u / 2, y, z + v / 2]), U = c.map(([u, v]) => [(x + u / 2) / 3.2, (z + v / 2) / 3.2]), C = c.map(([u, v]) => A(u, v));
      quad(zn === 4 ? 'yard' : 'floor', P(0), U, [0, 1, 0], C); if (zn !== 4) quad('ceil', P(H).reverse(), U.slice().reverse(), [0, -1, 0], C.map(v => v * .9).reverse());
    }
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (z + dz < -OZ) continue; const h2 = floorAt(x + dx, z + dz); if (h2 >= H) continue; if (zn !== 4 && zone[ci(x + dx, z + dz)] === 4 && h2) continue; const top = zn === 4 ? 6.5 : H, ys = h2 ? [h2, top] : [0, .4, 1.4, top - .5, top], tx = -dz, tz = dx, cx = x + .5 + dx * .5, cz = z + .5 + dz * .5; // tangent
      const m = wallM[zn], q = ts[zn], N = [-dx, 0, -dz];
      const side = k => floorAt(x + tx * k, z + tz * k) ? 1 : .5;
      for (let i = 0; i < ys.length - 1; i++) { const y0 = ys[i], y1 = ys[i + 1], f = y => h2 ? .8 : y === 0 ? .42 : y === .4 ? .82 : y === top ? .55 : 1; const e = [[-.5, y0], [.5, y0], [.5, y1], [-.5, y1]]; let P = e.map(([t, y]) => [cx + tx * t, y, cz + tz * t]), U = e.map(([t, y]) => [((x + .5) * Math.abs(tx) + (z + .5) * Math.abs(tz) + t * (tx + tz)) / q * (Math.abs(tx) ? 1 : 1), y / q]), C = e.map(([t, y]) => f(y) * side(Math.sign(t))); quad(m, P, U, N, C); }
    }
  }
  for (const m in Q) { const g = new T.BufferGeometry(); for (const [k, a, n] of [['position', 'p', 3], ['uv', 'u', 2], ['normal', 'n', 3], ['color', 'c', 3]]) g.setAttribute(k, new T.Float32BufferAttribute(Q[m][a], n)); const me = new T.Mesh(g, mats[m]); me.material.side = m === 'floor' || m === 'yard' || m === 'ceil' ? T.DoubleSide : T.DoubleSide; me.receiveShadow = true; me.castShadow = m !== 'floor' && m !== 'yard'; s.add(me); }
  s.add(o.hemi = new T.HemisphereLight(0x5b6f95, 0x1c1713, .22));
  /* lamps */
  const lamp = (x, z, h, kind = 'tube', group = 'main', p = 16) => { const col = kind === 'bay' ? 0xffd9a0 : 0xdfeaff, m = glow(col, 9); let me; if (kind === 'bay') { b.add(cyl(.42, .34, 20, .12), 'steelGreen', x, h - .9, z); b.add(cyl(.012, .8, 5), 'black', x, h - .4, z); me = new T.Mesh(new T.CircleGeometry(.34, 20), m); me.rotation.x = Math.PI / 2; me.position.set(x, h - 1.06, z); const c = beam(.35, 2.4, h - 1.1, col, .06); c.position.set(x, h - 1.05, z); s.add(c); me.cone = c; h -= 1.3; p = 48; } else { b.add(box(.22, .06, 1.25, 1, .02), 'white', x, h - .04, z); me = new T.Mesh(box(.06, .05, 1.1), m); me.position.set(x, h - .09, z); h -= .35; } s.add(me); const f = pool.add(x, h, z, col, p, kind === 'bay' ? 13 : 8.5, group); f.mesh = me; o.lamps.push(f); return f; };
  for (const [x, z] of [[14, 10.5], [19.5, 10], [25, 10.5], [14, 18.5], [19, 15], [25.5, 17]]) lamp(x, z, 5.6, 'bay');
  for (const z of [6, 13, 23]) lamp(10, z, 3); for (const z of [6, 14, 22]) lamp(30, z, 3); lamp(5.5, 7.5, 3, 'tube', 'on'); lamp(35, 6.5, 3.2); lamp(35, 21, 3); lamp(15, 5, 3); lamp(5.5, 22, 3, 'tube', 'on', 5); lamp(5.5, 15.5, 3); lamp(35, 14.5, 3); lamp(20.5, 25.5, 3); lamp(24, 4, 3.6);
  // red emergency lights run before the power is back
  for (const [x, y, z] of [[12.15, 3.2, 14.5], [27.85, 3.2, 12], [20, 3.4, 21.85], [9.1, 2.6, 18], [30.9, 2.6, 10], [30.9, 2.6, 19], [24, 3.6, 8.15]]) { const m = new T.Mesh(new T.SphereGeometry(.09, 12, 8), glow(0xff2a12, 7)); m.position.set(x, y, z); s.add(m); b.add(box(.22, .22, .22, 1, .04), 'black', x + (x < 13 && x > 11 ? -.1 : x > 27 && x < 28 ? .1 : 0), y - .1, z); const f = pool.add(x + (x === 12.15 || x === 9.1 ? .4 : x === 27.85 || x === 30.9 ? -.4 : 0), y, z + (z === 21.85 ? -.4 : z === 8.15 ? .4 : 0), 0xff3018, 9, 6.5, 'emer'); f.mesh = m; f.flick = false; }
  /* moonlight from skylights */
  o.moon = new T.SpotLight(0x8fb0ff, 130, 16, .55, .9, 1.4); o.moon.position.set(18.5, 9, 12); o.moon.target.position.set(18.8, 0, 14); s.add(o.moon, o.moon.target);
  for (const [x, z] of [[18.2, 13], [24, 13.5]]) { const p = new T.Mesh(new T.PlaneGeometry(1.8, 1.8), glow(0x5f7fc0, .9)); p.rotation.x = Math.PI / 2; p.position.set(x, 5.57, z); s.add(p); b.add(box(1.9, .06, .06), 'black', x, 5.54, z); b.add(box(.06, .06, 1.9), 'black', x, 5.54, z); const c = beam(1.1, 1.7, 5.5, 0x7f9fe8, .035); c.position.set(x, 5.5, z); s.add(c); }
  /* beams, pipes, ducts, cables */
  for (let z = 9.5; z < 22; z += 4) { b.add(box(16, .12, .22), 'steelDark', 20, 5.45, z); b.add(box(16, .3, .04), 'steelDark', 20, 5.3, z); b.add(box(16, .04, .22), 'steelDark', 20, 5.14, z); }
  for (const [x, z] of [[17.5, 21.8], [23.5, 21.8], [12.2, 11], [27.8, 17], [17.5, 8.2]]) { b.add(box(.32, 5.6, .32, 1.6), 'steelYel', x, 2.8, z); b.add(box(.5, .06, .5), 'steelDark', x, .03, z); }
  for (const x of [9.18, 29.18]) { b.add(cyl(.07, 22, 10), 'steelRed', x, 2.7, 15, 0, 1.5708); b.add(cyl(.045, 22, 8), 'steel', x + .02, 2.48, 15, 0, 1.5708); for (let z = 5; z < 26; z += 3) b.add(box(.2, .3, .04), 'black', x - .05, 2.6, z); }
  b.add(cyl(.32, 14, 18), 'steel', 13.2, 4.6, 15, 0, 1.5708); for (let z = 9; z < 22; z += 2) b.add(cyl(.34, .05, 18), 'steelDark', 13.2, 4.6, z, 0, 1.5708); b.add(cyl(.06, 5.5, 8), 'steelRed', 27.8, 2.8, 20); b.add(cyl(.05, 5.5, 8), 'steel', 27.8, 2.8, 20.3);
  /* props */
  const crate = (x, z, S = .95, y = 0, ry = 0) => { const h = S / 2; b.add(box(S * .94, S * .94, S * .94, 1), 'wood', x, y + h, z, ry); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.add(box(.09, S, .09, 1), 'woodDark', x + Math.cos(ry) * i * (h - .04) + Math.sin(ry) * j * (h - .04), y + h, z - Math.sin(ry) * i * (h - .04) + Math.cos(ry) * j * (h - .04), ry); for (const q of [0.05, S - .05]) for (const r of [0, 1]) for (const e of [-1, 1]) { const k = e * (h - .035), rr = ry + r * 1.5708; b.add(box(S, .1, .08, 1), 'woodDark', x + Math.sin(rr) * k, y + q, z + Math.cos(rr) * k, rr); } };
  const crates = (x, z, n = 1) => { crate(x + .5, z + .5, .96, 0, R(-.04, .04)); if (n > 1) crate(x + .5 + R(-.06, .06), z + .5, .8, .96, R(-.3, .3)); solid(x + .02, z + .02, x + .98, z + .98, n > 1 ? 1.8 : 1); };
  const barrel = (x, z, m) => { b.add(cyl(.29, .88, 22), m, x, .44, z); for (const y of [.03, .3, .58, .86]) b.add(new T.TorusGeometry(.295, .014, 6, 24), m, x, y, z, 0, 1.5708); b.add(cyl(.04, .03, 8), 'black', x + .13, .89, z); };
  const barrels = (x, z) => { barrel(x + .32, z + .32, 'steelBlue'); barrel(x + .7, z + .68, R(1) < .5 ? 'steelRed' : 'steelYel'); solid(x, z, x + 1, z + 1, .95); };
  const container = (x, z, l, m, ox = true) => { const w = 2, h = 2.55; for (const k of [0, 1]) { const n = Math.floor(l / .28); for (let i = 0; i < n; i++) b.add(box(.07, h - .3, .15, 1.6, .02), m, x + (k ? w - .06 : .06), h / 2, z + .14 + i * .28, k ? Math.PI : 0, 0, 0); } b.add(box(w - .16, h - .2, l - .1, 2), m, x + w / 2, h / 2, z + l / 2); for (const i of [.06, w - .06]) for (const j of [.06, l - .06]) b.add(box(.14, h, .14), m, x + i, h / 2, z + j); for (const y of [.08, h - .08]) { for (const i of [.05, w - .05]) b.add(box(.12, .16, l), m, x + i, y, z + l / 2); for (const j of [.05, l - .05]) b.add(box(w, .16, .12), m, x + w / 2, y, z + j); } for (const e of [l + .0, 0]) { for (const i of [.35, .75, 1.25, 1.65]) b.add(cyl(.022, h - .3, 6), 'steel', x + i, h / 2, z + e + (e ? .05 : -.05)); b.add(box(.02, h - .3, .03), 'black', x + 1, h / 2, z + e + (e ? .01 : -.01)); for (const i of [.55, 1.45]) b.add(box(.3, .05, .05), 'steel', x + i, 1.1, z + e + (e ? .07 : -.07)); } solid(x, z, x + w, z + l, 2.6); };
  container(15, 10, 5, 'steelBlue'); container(21, 15, 5, 'steelRed');
  crates(18, 11); crates(19, 11, 2); crates(24, 11); crates(24, 12, 2); crates(13, 16, 2); crates(13, 17); crates(18, 17); crates(18, 18, 2); crates(25, 19); crates(26, 19, 2); barrels(12, 8); barrels(27, 8); barrels(27, 21); barrels(12, 21); barrels(29, 24); barrels(9, 25);
  // pallets & litter
  for (const [x, z, r] of [[24.8, 14.5, .2], [13.5, 13, 1.4], [16.5, 20.6, .1]]) for (let y = 0; y < 2; y++) { for (let i = 0; i < 6; i++) b.add(box(1.1, .025, .13, 1), 'wood', x + Math.sin(r) * (i - 2.5) * .19, .13 + y * .15, z + Math.cos(r) * (i - 2.5) * .19, r); for (const i of [-.48, 0, .48]) b.add(box(.09, .09, 1.1, 1), 'woodDark', x + Math.cos(r) * i, .07 + y * .15, z - Math.sin(r) * i, r); }
  const paper = new T.MeshStandardMaterial({ color: 0xa8a496, roughness: .9, side: T.DoubleSide }); for (let i = 0; i < 90; i++) { const x = R(37, 3), z = R(26, 4); if (floorAt(Math.floor(x), Math.floor(z)) && !nav[ci(Math.floor(x), Math.floor(z))]) R(1) < .5 ? b.add(new T.PlaneGeometry(.2, .28), paper, x, .008 + i * .00004, z, R(6), -1.5708) : b.add(box(R(.12, .03), R(.05, .02), R(.1, .03)), 'concreteRub', x, .02, z, R(6)); }
  mats.concreteRub = mats.pave;
  const locker = (x, z, dir) => { // dir: way it faces
    const g = new T.Group(); g.position.set(x + .5, 0, z + .5); g.rotation.y = dir; const q = new Batch(g); q.add(box(.9, 1.95, .62, 1.6), 'steelGreen', 0, .98, -.14); for (const i of [-.225, .225]) { q.add(box(.43, 1.86, .03, 1.6), 'steelGreen', i, .98, .185); for (let y = 0; y < 5; y++) q.add(box(.24, .018, .01), 'black', i, 1.72 - y * .055, .203); q.add(box(.03, .14, .04), 'chrome', i + .15, 1.05, .21); } q.end(); s.add(g); solid(x + .03, z + .03, x + .97, z + .97, 2); return { x: x + .5, z: z + .5, dir };
  };
  o.lockers = [locker(12, 15, Math.PI / 2), locker(10, 17, -Math.PI / 2), locker(23, 21, Math.PI), locker(27, 10, -Math.PI / 2), locker(30, 10, -Math.PI / 2), locker(30, 18, -Math.PI / 2), locker(16, 4, 0)];
  const mattress = (x, z) => { b.add(box(.95, .16, 1.85, 1, .06), 'cloth', x, .1, z, R(-.06, .06)); b.add(box(.6, .1, .35, 1, .045), 'white', x + .02, .22, z - .7, .15); b.add(box(.98, .05, .9, 1, .02), 'plastic', x + .02, .2, z + .4, .08); };
  mattress(3.6, 21.1); mattress(3.6, 14.1); mattress(37.4, 13.1); mattress(18.6, 26.9);
  const shelf = (x, z, ry, l = 1.8) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; const q = new Batch(g); for (const i of [-1, 1]) for (const j of [-.2, .2]) q.add(box(.04, 2, .04), 'steelDark', i * l / 2, 1, j); for (const y of [.15, .75, 1.35, 1.95]) { q.add(box(l, .03, .44), 'steel', 0, y, 0); if (y < 1.9) for (let i = -l / 2 + .2; i < l / 2 - .1; i += R(.42, .24)) { const t = R(1); if (t < .35) { q.add(cyl(.1, .2, 14), ['white', 'steelRed', 'steelBlue'][Math.floor(R(3))], i, y + .115, R(-.05, .05)); q.add(cyl(.104, .015, 14), 'chrome', i, y + .215, 0); } else if (t < .75) q.add(box(R(.3, .18), R(.32, .16), .3, .8), t < .55 ? 'wood' : 'cloth', i, y + .15, 0, R(-.2, .2)); } } q.end(); s.add(g); };
  shelf(5.5, 24.7, Math.PI, 2.2); solid(4.4, 24.45, 6.6, 25, 2); shelf(37.7, 7, -Math.PI / 2, 2.6); solid(37.4, 5.7, 38, 8.3, 2); shelf(33.4, 9.7, Math.PI, 2); solid(32.4, 9.4, 34.4, 10, 2); shelf(33, 23.7, Math.PI, 1.8);
  b.add(cyl(.15, .3, 18, .18), 'steelBlue', 7.4, .15, 20.5); b.add(cyl(.15, .3, 18, .18), 'steel', 3.5, .15, 17.4); b.add(cyl(.15, .3, 18, .18), 'steel', 22.4, .15, 23.5);
  const chair = (x, z, r) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = r; const q = new Batch(g); q.add(box(.44, .04, .44, 1, .015), 'wood', 0, .46, 0); for (const i of [-.19, .19]) { for (const j of [-.19, .19]) q.add(box(.035, .46, .035), 'black', i, .23, j); q.add(box(.035, .5, .035), 'black', i, .7, -.2); } q.add(box(.42, .22, .03, 1, .01), 'wood', 0, .82, -.2); q.end(); s.add(g); };
  chair(4.6, 7.6, 2.9); chair(6.4, 16.8, .8); chair(33, 13, 1); chair(21.8, 26, -1.2); chair(6.8, 21, -.7);
  // office
  b.add(box(1.9, .05, .85, 1), 'woodDark', 4.6, .76, 6.4); b.add(box(.5, .72, .75), 'steelDark', 5.2, .38, 6.4); b.add(box(.05, .74, .75), 'steelDark', 3.72, .37, 6.4); solid(3.65, 5.97, 5.55, 6.85, .8); b.add(box(.55, .36, .04, 1, .01), 'plastic', 4.2, 1.06, 6.25); b.add(box(.2, .02, .16), 'plastic', 4.2, .8, 6.25); b.add(box(.04, .14, .04), 'plastic', 4.2, .86, 6.23); b.add(box(.42, .02, .14), 'plastic', 4.2, .8, 6.6);
  const cctv = new T.Mesh(new T.PlaneGeometry(.5, .31), new T.MeshBasicMaterial({ map: canvasTex(320, 200, (c) => { c.fillStyle = '#0a1412'; c.fillRect(0, 0, 320, 200); for (let i = 0; i < 4; i++) { const x = (i % 2) * 160, y = (i > 1) * 100, g = c.createLinearGradient(x, y, x, y + 100); g.addColorStop(0, '#16302c'); g.addColorStop(1, '#56807a'); c.fillStyle = g; c.fillRect(x + 3, y + 3, 154, 94); c.fillStyle = '#0d1f1c'; c.beginPath(); c.moveTo(x + 3, y + 3); c.lineTo(x + 55, y + 38); c.lineTo(x + 55, y + 64); c.lineTo(x + 3, y + 97); c.fill(); c.beginPath(); c.moveTo(x + 157, y + 3); c.lineTo(x + 105, y + 38); c.lineTo(x + 105, y + 64); c.lineTo(x + 157, y + 97); c.fill(); if (i) { c.fillStyle = '#b6d6cf'; c.beginPath(); c.arc(x + 80, y + 52, 6, 0, 7); c.fill(); c.fillRect(x + 73, y + 58, 14, 28); } c.fillStyle = '#ff4030'; c.beginPath(); c.arc(x + 12, y + 12, 3, 0, 7); c.fill(); } c.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 200; y += 3) c.fillRect(0, y, 320, 1); }), color: new T.Color(1.8, 1.8, 1.8) })); cctv.position.set(4.2, 1.06, 6.275); s.add(cctv); pool.add(4.3, 1.2, 7, 0x6fd0c0, 2.2, 4, 'on').flick = false;
  for (let i = 0; i < 3; i++) { b.add(box(.5, 1.3, .6, 1.5), 'steelDark', 3.35 + i * .52, .65, 4.35); for (let y = 0; y < 4; y++) { b.add(box(.44, .28, .02), 'steel', 3.35 + i * .52, .2 + y * .31, 4.66); b.add(box(.12, .02, .03), 'black', 3.35 + i * .52, .24 + y * .31, 4.68); } } solid(3, 4, 4.7, 4.7, 1.35);
  const board = new T.Mesh(new T.PlaneGeometry(1.9, 1.15), new T.MeshStandardMaterial({ roughness: .95, color: 0xaaaaaa, map: canvasTex(950, 575, (c, w, h) => { c.fillStyle = '#d9dad4'; c.fillRect(0, 0, w, h); c.globalAlpha = .12; for (let i = 0; i < 40; i++) { c.strokeStyle = ['#223', '#a22', '#26a'][i % 3]; c.lineWidth = R(16, 4); c.beginPath(); c.moveTo(R(w), R(h)); c.lineTo(R(w), R(h)); c.stroke(); } c.globalAlpha = 1; c.textAlign = 'center'; c.font = '700 250px "Permanent Marker","Comic Sans MS",cursive'; code.forEach((n, i) => { c.fillStyle = ['#b81d1d', '#1c4fb0', '#177a3a'][i]; c.save(); c.translate(190 + i * 285, 330 + R(-14, 14)); c.rotate(R(-.08, .08)); c.fillText(n, 0, 60); c.restore(); }); c.strokeStyle = '#222'; c.lineWidth = 9; c.beginPath(); c.ellipse(w / 2, 305, 430, 185, -.03, .2, 6.6); c.stroke(); c.strokeRect(w / 2 - 30, 62, 60, 46); c.beginPath(); c.arc(w / 2, 62, 20, Math.PI, 0); c.stroke(); }) })); board.position.set(3.045, 1.6, 8.7); board.rotation.y = Math.PI / 2; s.add(board); b.add(box(.04, 1.23, 1.98), 'steel', 3.015, 1.6, 8.7);
  // workshop bench
  b.add(box(3.8, .07, .8, 1.4), 'wood', 34.9, .88, 3.45); for (const x of [33.1, 34.9, 36.7]) for (const z of [3.15, 3.75]) b.add(box(.08, .86, .08, 1), 'woodDark', x, .43, z); b.add(box(3.6, .04, .6, 1.4), 'woodDark', 34.9, .25, 3.45); solid(33, 3, 36.8, 3.85, .95); b.add(box(3.4, 1, .03, 1.6), 'woodDark', 34.9, 1.75, 3.03); for (let i = 0; i < 11; i++) { const x = 33.4 + i * .3, l = R(.5, .25); b.add(cyl(.012, l, 6), 'chrome', x, 1.75, 3.08); b.add(cyl(.024, .14, 8), i % 2 ? 'red' : 'steelYel', x, 1.75 - l / 2, 3.08); } b.add(box(.22, .16, .3, 1, .02), 'steelBlue', 36.3, 1, 3.4); b.add(cyl(.02, .3, 8), 'chrome', 36.3, 1.05, 3.65, 0, 1.57);
  // power panel
  b.add(box(.18, 1.1, .8, 1.5), 'steel', 37.9, 1.5, 21); b.add(box(.02, .9, .6), 'black', 37.8, 1.5, 21); o.leds = []; for (let i = 0; i < 4; i++) { const l = new T.Mesh(box(.02, .05, .05), glow(0xff2010, 5)); l.position.set(37.785, 1.78, 20.79 + i * .14); s.add(l); o.leds.push(l); b.add(box(.04, .16, .06), 'steelYel', 37.785, 1.5, 20.79 + i * .14); } for (const z of [20.7, 21.3]) b.add(cyl(.03, 1, 8), 'steelDark', 37.93, 2.5, z); b.add(box(.9, 1.7, 1.4, 1.6, .03), 'steelGreen', 37.4, .85, 23); for (let i = 0; i < 9; i++) b.add(box(.02, .03, .9), 'black', 36.94, .7 + i * .09, 23); solid(36.9, 22.3, 38, 23.8, 1.7);
  /* doors */
  const door = (name, x, z, along, look = 'steel') => { const g = new T.Group(), q = new Batch(g); if (look === 'cage') { for (let i = 0; i <= 8; i++) q.add(cyl(.014, 2.15, 8), 'steel', .04 + i * .115, 1.09, 0); for (const y of [.05, 1.05, 2.12]) q.add(box(1, .06, .05), 'steelDark', .5, y, 0); } else { q.add(box(.98, 1.35, .06, 1.8), 'steelGreen', .5, .68, 0); q.add(box(.98, .3, .06, 1.8), 'steelGreen', .5, 2.02, 0); for (const i of [.13, .87]) q.add(box(.26, .55, .06, 1.8), 'steelGreen', i, 1.6, 0); for (let i = 0; i < 4; i++) q.add(cyl(.012, .55, 6), 'chrome', .34 + i * .11, 1.6, 0); for (const y of [.25, 1.15]) q.add(box(.9, .05, .09), 'steelDark', .5, y, 0); q.add(box(.05, .12, .16), 'chrome', .9, 1, 0); q.add(cyl(.016, .15, 8), 'chrome', .84, 1.03, .09, 0, 0, 1.57); q.add(cyl(.016, .15, 8), 'chrome', .84, 1.03, -.09, 0, 0, 1.57); }
    q.end(); if (along === 'z') { g.position.set(x + .5, 0, z); g.rotation.y = -Math.PI / 2; } else g.position.set(x, 0, z + .5); s.add(g); const f = 'steelDark'; if (along === 'z') { for (const k of [.03, .97]) b.add(box(.2, 2.2, .06), f, x + .5, 1.1, z + k); b.add(box(.2, .06, 1), f, x + .5, 2.17, z + .5); } else { for (const k of [.03, .97]) b.add(box(.06, 2.2, .2), f, x + k, 1.1, z + .5); b.add(box(1, .06, .2), f, x + .5, 2.17, z + .5); }
    const bx = along === 'z' ? solid(x + .4, z, x + .6, z + 1, 2.2) : solid(x, z + .4, x + 1, z + .6, 2.2); nav[ci(x, z)] = 1; low[ci(x, z)] = 2.2; bx.cell = ci(x, z); return o.doors[name] = { g, b: bx, open: 0, target: 0, base: g.rotation.y, c: new T.Vector3(x + .5, 1.2, z + .5) }; };
  door('me', 8, 22, 'z'); door('leo', 8, 15, 'z'); door('maya', 31, 14, 'z', 'cage'); door('dani', 20, 22, 'x');
  const chain = new T.Group(); for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.TorusGeometry(.04, .012, 6, 12), mats.chrome); l.position.set(0, 1.12 - Math.sin(i / 8 * Math.PI) * .13, -.22 + i * .055); l.rotation.set(i % 2 ? 1.57 : 0, 1.57, 0); chain.add(l); } const pl = new T.Mesh(box(.05, .11, .09, 1, .015), mats.gold); pl.position.set(-.03, .92, 0); chain.add(pl); chain.position.set(31.42, 0, 14.86); s.add(chain); o.chain = chain;
  const kp = new T.Group(); kp.add(new T.Mesh(box(.17, .26, .05, 1, .015), mats.plastic)); o.kpled = new T.Mesh(box(.12, .045, .02), glow(0xff2010, .4)); o.kpled.position.set(0, .085, -.025); kp.add(o.kpled); for (let i = 0; i < 9; i++) { const k = new T.Mesh(box(.03, .03, .02), mats.white); k.position.set((i % 3 - 1) * .042, .03 - Math.floor(i / 3) * .045, -.025); kp.add(k); } kp.position.set(19.65, 1.35, 21.97); s.add(kp);
  /* the heavy crate blocking the east side */
  { const g = new T.Group(), q = new Batch(g); q.add(box(.92, 2.3, 1.96, 1.7), 'steelYel', 0, 1.2, 0); for (const z of [-.95, 0, .95]) for (const x of [-.47, .47]) q.add(box(.06, 2.34, .1), 'steelDark', x, 1.2, z); for (const y of [.06, 2.36]) for (const x of [-.45, .45]) q.add(box(.1, .1, 2.02), 'steelDark', x, y, 0); g.position.set(27.5, 0, 15); q.end(); s.add(g); o.block = { g, b: solid(27.02, 14, 27.98, 16, 2.4) }; }
  /* gate, lever */
  { const g = new T.Group(), q = new Batch(g); for (let i = 0; i < 24; i++) q.add(box(4, .13, .05, 1.8, .02), 'steel', 0, .075 + i * .15, 0); q.add(box(4, .1, .09), 'steelDark', 0, .05, 0); g.position.set(24, 0, 1.5); q.end(); s.add(g); o.gate = { g, b: solid(22, 1.3, 26, 1.7, 3.6) }; for (const x of [22.05, 25.95]) b.add(box(.1, 3.6, .2), 'steelYel', x, 1.8, 1.5); b.add(cyl(.22, 4, 14), 'steelDark', 24, 3.4, 1.72, 0, 0, 1.5708); }
  b.add(box(.3, .5, .14, 1, .02), 'steelYel', 21.4, 1.25, 8.08); o.lever = new T.Group(); const lv = new T.Mesh(cyl(.02, .42, 8), mats.chrome); lv.position.y = .2; const kn = new T.Mesh(new T.SphereGeometry(.05, 14, 10), mats.red); kn.position.y = .42; o.lever.add(lv, kn); o.lever.position.set(21.4, 1.25, 8.18); o.lever.rotation.x = .3; s.add(o.lever);
  { const stripe = new T.MeshStandardMaterial({ roughness: .8, map: canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#14130f'; c.fillRect(0, 0, w, h); c.fillStyle = '#b98d12'; for (let x = -64; x < w; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 64, 0); c.lineTo(x + 32, 0); c.fill(); } }) }); b.add(new T.PlaneGeometry(4, .3), stripe, 24, .006, 8.3, 0, -1.5708); b.add(new T.PlaneGeometry(4, .3), stripe, 24, .006, .8, 0, -1.5708); }
  /* yard */
  container(13, -13, 6, 'steelGreen'); container(27, -11, 6, 'steelBlue'); container(19, -20, 5, 'steelRed'); container(29, -24, 6, 'steelYel'); container(12, -25, 5, 'steelBlue'); for (const [x, z, n] of [[20, -7, 2], [21, -7, 1], [26, -15, 1], [24, -20, 2]]) crates(x, z, n);
  const gv = vehicle('van', 0x0b0c0e); gv.position.set(30.5, 0, -4.8); gv.rotation.y = -2; s.add(gv); solid(28.5, -6.2, 32.5, -3.4, 2);
  for (const [x, z] of [[11, -2.4], [33, -14], [11, -18], [32.5, -28]]) { b.add(cyl(.1, 5.6, 10), 'steelDark', x, 2.8, z); const d = x < 20 ? 1 : -1; b.add(box(1.4, .07, .07), 'steelDark', x + d * .7, 5.6, z); const l = new T.Mesh(new T.PlaneGeometry(.5, .2), glow(0xffb870, 14)); l.rotation.x = 1.5708; l.position.set(x + d * 1.4, 5.55, z); s.add(l); const c = beam(.15, 2.6, 5.5, 0xffa050, .05); c.position.set(x + d * 1.4, 5.5, z); s.add(c); pool.add(x + d * 1.4, 5, z, 0xffa858, 60, 17, 'on').flick = false; }
  b.add(box(60, .1, 12, 4), 'asphalt', 22, -.06, -38);
  o.wet = puddles(24, 30, .9, .07); o.wet.position.set(22, .015, -16.5); s.add(o.wet); o.rain = rain(1200); s.add(o.rain); o.rain.visible = o.wet.visible = false;
  o.police = [0, 1].map(i => { const c = vehicle('car', 0xdfe3e8, true); c.position.set(70, 0, -37 - i * 3); c.rotation.y = i ? 1.1 : -1.1; const r = new T.Mesh(box(.5, .12, .22, 1, .03), glow(0xff1020, 12)), l = new T.Mesh(box(.5, .12, .22, 1, .03), glow(0x1040ff, 12)); r.position.set(-.32, 1.55, -.1); l.position.set(.32, 1.55, -.1); c.add(r, l); c.r = r.material; c.l = l.material; c.visible = false; s.add(c); return c; });
  o.pl = [new T.PointLight(0xff2030, 0, 26, 1.5), new T.PointLight(0x2050ff, 0, 26, 1.5)]; s.add(...o.pl);
  /* pick-ups */
  const item = (n, g, x, y, z) => { g.position.set(x, y, z); s.add(g); o.items[n] = g; };
  const torch = new T.Group(); { const q = new Batch(torch); q.add(cyl(.022, .15, 14), 'black', 0, 0, 0, 0, 1.5708); q.add(cyl(.024, .06, 14, .036), 'steelDark', 0, 0, .1, 0, 1.5708); q.end(); const l = new T.Mesh(new T.CircleGeometry(.031, 16), glow(0xfff0c8, 12)); l.position.z = .131; torch.add(l); } torch.rotation.y = .7; item('torch', torch, 5.2, .036, 21.9); o.torchGlow = pool.add(5.4, .3, 21.9, 0xffe2a8, 1.6, 4, 'on'); o.torchGlow.flick = true;
  const key = () => { const g = new T.Group(); const r = new T.Mesh(new T.TorusGeometry(.035, .009, 8, 20), mats.gold), h = new T.Mesh(box(.014, .1, .01), mats.gold); h.position.y = -.08; g.add(r, h); for (const y of [-.11, -.125]) { const t = new T.Mesh(box(.03, .009, .009), mats.gold); t.position.set(.018, y, 0); g.add(t); } g.scale.setScalar(1.3); return g; };
  const k1 = key(); k1.rotation.set(-1.5, 0, .6); item('key1', k1, 5.35, .79, 24.5); const k2 = key(); k2.rotation.set(-1.5, 0, 1); item('key2', k2, 4.75, .8, 6.65);
  const cut = new T.Group(); { const q = new Batch(cut); for (const k of [-1, 1]) { q.add(cyl(.016, .5, 8), 'red', k * .05, 0, .2, k * .12, 1.5708); q.add(cyl(.022, .16, 8), 'rubber', k * .078, 0, .42, k * .12, 1.5708); q.add(box(.03, .025, .14, 1, .008), 'chrome', k * .018, 0, -.1, -k * .12); } q.add(cyl(.03, .035, 12), 'chrome', 0, 0, -.03); q.end(); } cut.rotation.y = 1.2; item('cutters', cut, 34.4, .94, 3.5);
  o.static = b.end(); return o;
}
export function bakeEnv(renderer, scene, x, y, z, k = 1) {
  const rt = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), c = new T.CubeCamera(.1, 120, rt); c.position.set(x, y, z); scene.add(c); scene.updateMatrixWorld(true); c.update(renderer, scene); scene.remove(c); const p = new T.PMREMGenerator(renderer), e = p.fromCubemap(rt.texture).texture; scene.environment = e; rt.dispose(); p.dispose();
}
