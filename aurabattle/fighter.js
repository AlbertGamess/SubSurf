// A posable human figure (any Mixamo-style skeleton), its cape and its aura.
import * as T from 'three';
import * as SK from 'three/addons/utils/SkeletonUtils.js';
import { NOISE } from './world.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), X = V(1), Y = V(0, 1), Z = V(0, 0, 1);

/* ---------- poses: the figure faces +z, its left is +x ---------- */
const S = ['fl', 'hp', 'hy', 'sp', 'sy', 'np', 'ny', 'fL', 'fR', 'hx', 'x', 'z'], L = ['lU', 'lF', 'rU', 'rF', 'lT', 'lS', 'rT', 'rS'], LEN = S.length + L.length * 3;
const BASE = { fl: 0, hp: 0, hy: 0, sp: .06, sy: 0, np: 0, ny: 0, fL: .9, fR: .9, hx: 0, x: 0, z: 0, lU: [.35, -.85, .3], lF: [-.2, .5, .85], rU: [-.4, -.85, .05], rF: [.25, .5, .85], lT: [.14, -1, .42], lS: [.05, -1, -.3], rT: [-.2, -1, -.12], rS: [-.1, -1, -.5] };
const P = (o, b = BASE) => { o = { ...b, ...o }; const a = new Float32Array(LEN); S.forEach((k, i) => a[i] = o[k]); L.forEach((k, i) => { const l = Math.hypot(...o[k]); for (let j = 0; j < 3; j++) a[S.length + i * 3 + j] = o[k][j] / l; }); return a; };
const stand = { lT: [.13, -1, .05], lS: [.02, -1, -.06], rT: [-.13, -1, .02], rS: [-.02, -1, -.08], sp: -.03 };
export const POSE = {
  guard: P({ hy: -.35, ny: .3 }),
  calm: P({ ...stand, lU: [.24, -1, -.12], lF: [-.05, -.9, .42], rU: [-.24, -1, -.12], rF: [.05, -.9, .42], np: -.1, fL: .5, fR: .5 }),
  arms: P({ ...stand, lU: [.42, -.85, .42], lF: [-.93, .12, .3], rU: [-.42, -.85, .42], rF: [.93, .0, .42], np: -.16, sp: -.08, fL: .35, fR: .35 }),
  rise: P({ fl: .45, sp: -.14, np: -.28, lU: [.62, -.8, -.12], lF: [.55, -.75, .35], rU: [-.62, -.8, -.12], rF: [-.55, -.75, .35], lT: [.12, -1, .12], lS: [.02, -1, -.22], rT: [-.1, -.9, .5], rS: [0, -1, -.75], fL: .25, fR: .25 }),
  god: P({ fl: .95, sp: -.24, np: -.35, lU: [.95, -.22, -.05], lF: [.8, .5, .3], rU: [-.95, -.22, -.05], rF: [-.8, .5, .3], lT: [.12, -1, .05], lS: [.02, -1, -.3], rT: [-.08, -1, .35], rS: [.05, -1, -.9], fL: .15, fR: .15 }),
  windP: P({ hy: -.7, sy: -.5, sp: .1, ny: .8, rU: [-.6, -.25, -.75], rF: [.1, .3, 1], lU: [.3, -.3, .9], lF: [-.3, .5, .8], lT: [.1, -.9, .6], lS: [0, -1, -.35] }),
  punch: P({ hy: .3, sy: .5, sp: .22, ny: -.6, rU: [.12, -.02, 1], rF: [.0, .02, 1], lU: [.5, -.7, -.5], lF: [-.1, .4, .9], lT: [.1, -.75, .8], lS: [0, -1, -.25], rT: [-.15, -.85, -.6], rS: [0, -.7, -.8], fR: 1.1 }),
  kick: P({ hy: .5, sp: -.42, np: .3, ny: -.3, rT: [-.05, .12, 1], rS: [.0, .16, 1], lT: [.1, -1, .1], lS: [0, -1, -.15], lU: [.8, -.5, .2], lF: [.3, .3, .8], rU: [-.7, -.6, -.4], rF: [-.2, .2, .8] }),
  hurt: P({ sp: .55, np: .35, hp: -.12, lU: [.4, -.5, .8], lF: [.2, -.1, 1], rU: [-.4, -.5, .8], rF: [-.2, -.1, 1], fL: .3, fR: .3, lT: [.15, -1, .5], lS: [.05, -1, -.1], rT: [-.15, -1, .1], rS: [0, -1, -.6] }),
  dodgeL: P({ hy: .5, sp: -.18, sy: .4, np: .1, ny: -.8, x: .85, lU: [.24, -1, -.12], lF: [-.05, -.9, .42], rU: [-.24, -1, -.12], rF: [.05, -.9, .42], lT: [.3, -1, .1], lS: [.0, -1, -.4], rT: [-.35, -1, .0], rS: [-.2, -1, -.2] }),
  beamC: P({ hy: -.8, sy: -.35, sp: .12, ny: 1.0, lU: [-.35, -.65, .45], lF: [-.75, -.35, .1], rU: [-.35, -.85, -.45], rF: [-.05, -.2, .95], fL: .35, fR: .35, lT: [.25, -.9, .5], lS: [.05, -1, -.3], rT: [-.35, -.95, .1], rS: [-.05, -1, -.3], hx: .7 }),
  beamF: P({ hy: .0, sp: .16, np: -.1, lU: [-.12, -.1, 1], lF: [-.1, .02, 1], rU: [.12, -.1, 1], rF: [.1, .02, 1], fL: .15, fR: .15, hx: 1.3, lT: [.2, -.8, .75], lS: [.05, -1, -.2], rT: [-.2, -.85, -.5], rS: [-.05, -.8, -.7] }),
  kneel: P({ sp: .5, np: .55, lU: [.2, -1, .15], lF: [0, -1, .15], rU: [-.2, -1, .15], rF: [0, -1, .15], fL: .2, fR: .2, lT: [.15, -1, .15], lS: [.05, -.12, -1], rT: [-.15, -1, .15], rS: [-.05, -.12, -1] }),
};
const waveA = P({ ...stand, np: -.1, sp: -.05, lU: [.95, -.05, .2], lF: [.6, .1, .9], rU: [-.95, -.05, .2], rF: [-.6, .1, .9], fL: .2, fR: .2, lT: [.22, -1, .2], lS: [0, -1, -.25], rT: [-.22, -1, .2], rS: [0, -1, -.25] });
/* smooth rolling-arms pose */
export function rollPose(t) { const a = waveA.slice(), o = S.length, s = Math.sin(t * 5), c = Math.cos(t * 5); a[o + 1] = -.1 + .35 * s; a[o + 4] = .1 + .75 * s; a[o + 5] = .5 + .5 * c; a[o + 7] = -.1 - .35 * s; a[o + 10] = .1 - .75 * s; a[o + 11] = .5 - .5 * c; a[S.indexOf('sy')] = .18 * s; a[S.indexOf('hy')] = -.1 * s; return a; }

const FLAME_V = `varying vec2 vUv;varying float vD;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FLAME_F = NOISE + `varying vec2 vUv;uniform float time,power,seed;uniform vec3 col;
void main(){float x=(vUv.x-.5)*2.,y=vUv.y;float t=time*(1.3+power*.8);
 float n=fbm(vec2(x*2.6+seed,y*2.6-t*1.5)),m=fbm(vec2(x*5.+n*2.+seed,y*4.5-t*2.6));
 float hgt=.55+.45*power;float yy=y/hgt;
 float w=(.52*pow(max(1.-yy,0.),.65)+.03)*smoothstep(-.02,.16,y+.05)*(.7+.35*power);
 float d=abs(x+(n-.5)*.5*y)/max(w,.001);
 float body=smoothstep(1.35,.15,d+(m-.45)*1.9*(.3+yy));
 float lick=smoothstep(.35,.8,m+.25*(1.-yy));
 float a=body*smoothstep(0.,.13,y)*(.22+.95*lick)*smoothstep(1.,.5,yy)*smoothstep(1.,.75,abs(x));
 vec3 c=col*(.55+1.3*lick*body)+vec3(1.)*pow(body*lick,4.)*.35;
 gl_FragColor=vec4(c*a*power*.85,1.);}`;
const SHELL_V = `#include <common>
#include <skinning_pars_vertex>
varying vec3 vN,vV,vP;uniform float off;void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 mv=modelViewMatrix*vec4(transformed,1.);vN=normalize(normalMatrix*objectNormal);mv.xyz+=vN*off;vV=normalize(-mv.xyz);vP=transformed;vP=(modelMatrix*vec4(transformed,1.)).xyz;gl_Position=projectionMatrix*mv;}`;
const SHELL_F = NOISE + `varying vec3 vN,vV,vP;uniform vec3 col;uniform float time,power,flash;void main(){
 float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);float n=fbm(vec2(vP.x*5.+vP.z*4.,vP.y*4.-time*3.));
 vec3 c=col*f*(.25+1.7*n)*power*.8+mix(col,vec3(1.),.6)*flash*(.08+.7*f);gl_FragColor=vec4(c,1.);}`;

const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), v1 = V(), v2 = V(), v3 = V(), m1 = new T.Matrix4();
const rx = a => new T.Quaternion().setFromAxisAngle(X, a), ry = a => new T.Quaternion().setFromAxisAngle(Y, a), rz = a => new T.Quaternion().setFromAxisAngle(Z, a);

export class Fighter {
  constructor(scene, src, look, side) {
    this.side = side; this.root = new T.Group(); this.scene = scene; scene.add(this.root); this.color = new T.Color(look.aura);
    const model = SK.clone(src), hold = new T.Group(); hold.add(model); this.root.add(hold);
    hold.updateMatrixWorld(true);
    const B = this.B = {}; const all = [];
    model.traverse(o => { if (o.isBone) { const n = o.name.replace(/^mixamorig\d*:?/, ''); B[n] ??= o; o.userData.n = n; } });
    const wp = n => B[n].getWorldPosition(V());
    const left = wp('LeftArm').sub(wp('RightArm')).setY(0).normalize(), fwd = left.clone().cross(Y);
    hold.rotation.y = -Math.atan2(fwd.x, fwd.z);
    hold.scale.setScalar((look.h || 1.84) / ((B.HeadTop_End ? wp('HeadTop_End').y : wp('Head').y + .22)));
    hold.updateMatrixWorld(true); const hp = wp('Hips'); hold.position.set(-hp.x, 0, -hp.z); hold.updateMatrixWorld(true);
    model.traverse(o => { if (o.isBone) { const b = { o, n: o.userData.n, q: new T.Quaternion(), p: V(), W: new T.Quaternion(), D: new T.Quaternion(), par: null, pq: null }; o.matrixWorld.decompose(b.p, b.q, V()); o.userData.b = b; if (o.parent.isBone) b.par = o.parent.userData.b; else { b.pq = new T.Quaternion(); o.parent.matrixWorld.decompose(V(), b.pq, V()); b.inv = o.parent.matrixWorld.clone().invert(); } all.push(b); } });
    this.bones = all; const g = n => B[n].userData.b, dir = (a, b) => g(b).p.clone().sub(g(a).p).normalize();
    this.dirs = {}; for (const s of ['Left', 'Right']) { this.dirs[s] = { U: dir(s + 'Arm', s + 'ForeArm'), F: dir(s + 'ForeArm', s + 'Hand'), T: dir(s + 'UpLeg', s + 'Leg'), S: dir(s + 'Leg', s + 'Foot') }; }
    this.ankle = g('LeftFoot').p.y; this.g = g;
    this.meshes = []; this.shells = [];
    const sm = this.shellMat = new T.ShaderMaterial({ vertexShader: SHELL_V, fragmentShader: SHELL_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { col: { value: this.color }, time: { value: 0 }, power: { value: 0 }, flash: { value: 0 }, off: { value: .012 } } });
    const list = []; model.traverse(o => o.isSkinnedMesh && list.push(o));
    for (const o of list) { o.frustumCulled = false; const om = o.material; o.material = om.clone(); look.mat?.(o.material, o.name, list.indexOf(o)); const s = o.clone(); s.material = sm; s.bind(o.skeleton, o.bindMatrix); s.renderOrder = 3; o.parent.add(s); this.meshes.push(o); }
    this.cur = POSE.calm.slice(); this.tgt = this.cur; this.rate = 9; this.yaw = this.yawT = side ? 0 : Math.PI;
    // flames
    this.fl = [0, 1].map(i => { const m = new T.Mesh(new T.PlaneGeometry(3.3, 4.3).translate(0, 1.95, 0), new T.ShaderMaterial({ vertexShader: FLAME_V, fragmentShader: FLAME_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { col: { value: this.color }, time: { value: 0 }, power: { value: 0 }, seed: { value: i * 5 + side * 11 } } })); m.renderOrder = 2 + i * 2; m.frustumCulled = false; scene.add(m); return m; });
    this.light = new T.PointLight(this.color, 0, 14, 1.6); scene.add(this.light);
    this.rocks = new T.InstancedMesh(new T.IcosahedronGeometry(.042, 0), new T.MeshStandardMaterial({ color: 0x4b4a50, roughness: .8 }), 16); this.rocks.frustumCulled = false; scene.add(this.rocks); this.lift = 0;
    this.power = 0; this.flash = 0; this.t = Math.random() * 9; this.last = V();
    if (look.cape) this.cape(look.cape);
    this.props = []; for (const [bn, grp] of look.mk || []) { const b = B[bn] || B.Spine1; hold.updateMatrixWorld(true); const c = B[bn].getWorldPosition(V()); if (bn === 'Head') c.y += .085; const m = new T.Matrix4().makeRotationY(0).setPosition(c), s = (look.h || 1.84) / 1.84; m.scale(V(s, s, s)); const inv = b.matrixWorld.clone().invert().multiply(m), h = new T.Group(); h.add(grp); h.matrixAutoUpdate = false; h.matrix.copy(inv); b.add(h); h.w = grp.wings; this.props.push(h); }
    this.apply(1);
  }
  setColor(c) { this.color.set(c); this.light.color.set(c); }
  cape(color) {
    const w = this.cw = 9, h = this.ch = 13, G = new T.PlaneGeometry(1, 1, w - 1, h - 1); this.cp = []; for (let i = 0; i < w * h; i++) this.cp.push({ p: V(), o: V() });
    this.capeM = new T.Mesh(G, new T.MeshPhysicalMaterial({ color, side: T.DoubleSide, roughness: .75, sheen: 1, sheenRoughness: .45, sheenColor: new T.Color(color).multiplyScalar(1.6) })); this.capeM.frustumCulled = false; this.scene.add(this.capeM); this.capeNew = true;
  }
  simCape(dt, time) {
    if (!this.cp) return; const w = this.cw, h = this.ch, pts = this.cp, W = .5, H = 1.18, seg = H / (h - 1);
    const lp = this.B.LeftArm.getWorldPosition(V()), rp = this.B.RightArm.getWorldPosition(V()), nk = this.B.Neck.getWorldPosition(V()), hip = this.B.Hips.getWorldPosition(V());
    const back = lp.clone().sub(rp).cross(Y).normalize().negate(), mv = v3.copy(this.root.position).sub(this.last); this.last.copy(this.root.position);
    const up = v2.copy(nk).sub(hip).normalize().clone();
    const top = i => { const u = i / (w - 1) * 2 - 1, e = u < 0 ? lp : rp, k = Math.abs(u); return nk.clone().lerp(e, k * .92).addScaledVector(back, .085 + .02 * (1 - k)).addScaledVector(up, .035 - .01 * k); };
    const n = 2, d = Math.min(dt, .033) / n;
    for (let s = 0; s < n; s++) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = pts[j * w + i];
        if (!j || this.capeNew) { c.p.copy(top(i)).y -= j * seg; c.p.addScaledVector(back, j * .012); if (j || this.capeNew) c.o.copy(c.p); continue; }
        if (!s) { c.p.addScaledVector(mv, .82); c.o.addScaledVector(mv, .82); }
        v1.copy(c.p).sub(c.o).multiplyScalar(.965); c.o.copy(c.p); c.p.add(v1);
        const gu = Math.sin(time * 3.1 + i * .6 + j * .5) + Math.sin(time * 5.3 + i * 1.1 - j * .7), pw = this.power, wind = 1.6 + pw * 2.6 + gu * (.8 + pw * 1.1);
        c.p.y += (-9 + pw * 3 * (.6 + .3 * gu)) * d * d; c.p.addScaledVector(back, wind * d * d); c.p.x += (1.1 + gu * .6) * d * d; }
      this.capeNew = false;
      for (let k = 0; k < 5; k++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = pts[j * w + i]; const con = (b, L, fa) => { v1.copy(b.p).sub(a.p); const l = v1.length() || 1e-4; v1.multiplyScalar((l - L) / l); if (fa) b.p.sub(v1); else { a.p.addScaledVector(v1, .5); b.p.addScaledVector(v1, -.5); } };
        if (j < h - 1) con(pts[(j + 1) * w + i], seg, !j); if (i < w - 1 && j) con(pts[j * w + i + 1], W / (w - 1) * (1 + j * .06), false); }
      for (let j = 1; j < h; j++) for (let i = 0; i < w; i++) { const p = pts[j * w + i].p; const b = v1.copy(p).sub(hip).dot(back); const need = p.y > hip.y - .1 ? .15 : .12; if (b < need) p.addScaledVector(back, need - b); if (p.y < .03) p.y = .03; }
    }
    const A = this.capeM.geometry.attributes.position; pts.forEach((c, i) => A.setXYZ(i, c.p.x, c.p.y, c.p.z)); A.needsUpdate = true; this.capeM.geometry.computeVertexNormals();
  }
  pose(p, rate = 9) { this.tgt = p; this.rate = rate; }
  apply(k) {
    const c = this.cur, t = this.tgt; for (let i = 0; i < LEN; i++) c[i] += (t[i] - c[i]) * k;
    const G = n => c[S.indexOf(n)], br = Math.sin(this.t * 1.7) * .014;
    const dv = i => v2.set(c[S.length + i * 3], c[S.length + i * 3 + 1], c[S.length + i * 3 + 2]).normalize();
    const hips = ry(G('hy')).multiply(rx(G('hp'))), sp = G('sp') + br, sy = G('sy'), sx = i => hips.clone().multiply(ry(sy * i / 3)).multiply(rx(sp * i / 3)), chest = sx(3), head = chest.clone().multiply(ry(G('ny'))).multiply(rx(G('np') - br)), neck = chest.clone().slerp(head, .4);
    const D = {}, limb = (s, k, i, base, frame) => { v1.copy(this.dirs[s][k]).applyQuaternion(base); const to = dv(i); if (frame) to.applyQuaternion(frame); return new T.Quaternion().setFromUnitVectors(v1, to).multiply(base); };
    const hYaw = ry(G('hy') * .6);
    ['Left', 'Right'].forEach((s, i) => { const o = i * 2; D[s + 'Arm'] = limb(s, 'U', o, chest, chest); D[s + 'ForeArm'] = limb(s, 'F', o + 1, D[s + 'Arm'], chest);
      D[s + 'UpLeg'] = limb(s, 'T', 4 + o, hYaw, null); D[s + 'Leg'] = limb(s, 'S', 5 + o, D[s + 'UpLeg'], null);
      D[s + 'Hand'] = D[s + 'ForeArm'].clone().multiply(rz((i ? -1 : 1) * G('hx') * .9));
      const air = Math.min(1, G('fl') * 2), sh = v1.copy(this.dirs[s].S).applyQuaternion(D[s + 'Leg']), kn = Math.min(1, Math.max(0, -sh.z - .75) * 5), ki = Math.max(0, sh.z - .5) * 2; D[s + 'Foot'] = ry(G('hy') * .6 + (i ? -.22 : .22)).multiply(rx(air * .75 + kn * 1.4 - ki * 1.3)); });
    for (const b of this.bones) { const n = b.n; let q = D[n]; if (!q) { if (n === 'Hips') q = hips; else if (n === 'Spine') q = sx(1); else if (n === 'Spine1') q = sx(2); else if (n === 'Spine2' || /Shoulder/.test(n)) q = chest; else if (n === 'Neck') q = neck; else if (n === 'Head') q = head;
        else { const f = n.match(/^(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)([1-3])$/); if (f) { const l = f[1] === 'Left', cu = G(l ? 'fL' : 'fR'), i = +f[3]; q = D[f[1] + 'Hand'].clone().multiply(f[2] === 'Thumb' ? ry((l ? 1 : -1) * cu * .3 * i) : rz((l ? -1 : 1) * cu * [.95, 1.9, 2.5][i - 1])); } else q = b.par ? b.par.D : hips; } }
      b.D.copy(q); b.W.copy(q).multiply(b.q); q1.copy(b.par ? b.par.W : b.pq).invert().multiply(b.W); b.o.quaternion.copy(q1); }
    // plant the lowest foot or knee
    const hb = this.g('Hips'); let lo = 9; for (const s of ['Left', 'Right']) { const u = this.g(s + 'UpLeg'), l = this.g(s + 'Leg'), f = this.g(s + 'Foot'); v1.copy(u.p).sub(hb.p).applyQuaternion(hips).add(hb.p); v2.copy(l.p).sub(u.p).applyQuaternion(D[s + 'UpLeg']); v1.add(v2); lo = Math.min(lo, v1.y - .07); v2.copy(f.p).sub(l.p).applyQuaternion(D[s + 'Leg']); v1.add(v2); lo = Math.min(lo, v1.y - this.ankle); }
    v1.copy(hb.p); v1.y += -lo + G('fl') + (G('fl') > .05 ? Math.sin(this.t * 2) * .05 : 0); this.off = G('x'); this.h = v1.y; hb.o.position.copy(v1.applyMatrix4(hb.inv));
  }
  update(dt, cam, aura) { // aura: 0..1 flame strength
    this.t += dt; this.apply(1 - Math.exp(-this.rate * dt));
    let dy = this.yawT - this.yaw; this.yaw += dy * (1 - Math.exp(-7 * dt)); this.root.rotation.y = this.yaw;
    this.root.children[0].userData.x ??= this.root.children[0].position.x; this.root.children[0].position.x = this.root.children[0].userData.x + this.off;
    this.power += (aura - this.power) * (1 - Math.exp(-6 * dt)); this.flash *= Math.exp(-9 * dt); const p = this.power, flick = .88 + .12 * Math.sin(this.t * 23) * Math.sin(this.t * 13.7);
    this.root.updateMatrixWorld(true);
    const c = v3.setFromMatrixPosition(this.B.Hips.matrixWorld); this.center = c.clone();
    this.shellMat.uniforms.time.value = this.t; this.shellMat.uniforms.power.value = p * flick; this.shellMat.uniforms.flash.value = this.flash;
    this.fl.forEach((m, i) => { m.visible = p > .02; m.position.set(c.x, c.y - 1.12, c.z); const dx = cam.position.x - c.x, dz = cam.position.z - c.z, l = Math.hypot(dx, dz) || 1, k = i ? .4 : -.4; m.position.x += dx / l * k; m.position.z += dz / l * k; m.rotation.y = Math.atan2(dx, dz); m.scale.setScalar(.75 + .35 * p); m.material.uniforms.time.value = this.t; m.material.uniforms.power.value = (i ? .1 : 1) * p * flick; });
    this.light.position.set(c.x, c.y + .3, c.z).addScaledVector(v1.copy(cam.position).sub(c).setY(0).normalize(), .9); this.light.intensity = p * 5.5 * flick + this.flash * 5;
    this.lift += ((p > .62 ? 1 : 0) - this.lift) * (1 - Math.exp(-2.5 * dt)); const o = Fighter.o ??= new T.Object3D(); this.rocks.visible = this.lift > .02;
    if (this.rocks.visible) for (let i = 0; i < 16; i++) { const a = i * 2.4 + this.t * .25, r = .6 + (i * 37 % 16) / 16 * .8; o.position.set(c.x + Math.sin(a) * r, -.08 + this.lift * (.3 + (i * 53 % 16) / 16 * 1.7 + .12 * Math.sin(this.t * 1.5 + i)), c.z + Math.cos(a) * r); o.rotation.set(this.t * .7 + i, this.t * .5 + i * 2, 0); o.scale.setScalar(.5 + (i * 29 % 16) / 16 * 1.3); o.updateMatrix(); this.rocks.setMatrixAt(i, o.matrix); } this.rocks.instanceMatrix.needsUpdate = true;
    for (const h of this.props) if (h.w) for (const w of h.w) { const fo = this.fold ? .62 : 1; w.scale.set(w.wing * fo, fo, fo); w.rotation.y = w.wing * ((this.fold ? -1.12 : -.45) - .22 * Math.sin(this.t * (2 + p * 6)) - .25 * p); }
    this.simCape(dt, this.t);
  }
  hand() { return this.B.LeftHand.getWorldPosition(V()).add(this.B.RightHand.getWorldPosition(V())).multiplyScalar(.5); }
  head() { return this.B.Head.getWorldPosition(V()); }
  dispose() { this.scene.remove(this.root, this.light, this.rocks, ...this.fl); if (this.capeM) this.scene.remove(this.capeM); this.meshes.forEach(m => m.material.dispose()); }
}
