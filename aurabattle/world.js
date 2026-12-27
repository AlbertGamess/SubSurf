// Skies, floors, scenery and weather for the three arenas.
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;

export const ARENAS = [
  { id: 0, sun: [-.35, .42, -1], key: 0xa9c4ff, keyI: 2.6, fill: 0xffb27a, fillI: 1.1, amb: 0x33415c, ambI: 1.2, fog: 0x14141d, fogD: .012, env: .9, exp: 1.0 },
  { id: 1, sun: [.3, .5, -1], key: 0x8ff5d0, keyI: 2.4, fill: 0x9fb8ff, fillI: 1.3, amb: 0x2f4a66, ambI: 1.5, fog: 0x0d1c28, fogD: .003, env: 1, exp: 1.15 },
  { id: 2, sun: [-.28, .085, -1], key: 0xffa45c, keyI: 4, fill: 0xa4a8ff, fillI: 1, amb: 0x5a4a70, ambI: .8, fog: 0x7a4238, fogD: .0022, env: .8, exp: .62 },
];

const SKY = NOISE + `
varying vec2 vUv;uniform int mode;uniform vec3 sun;
void main(){
 float ph=vUv.x*6.2831853,th=(1.-vUv.y)*3.14159265;
 vec3 d=vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
 float y=d.y,s=max(dot(d,normalize(sun)),0.);vec3 c;
 vec2 cp=d.xz/(max(y,0.)+.12);
 if(mode==0){
  c=mix(vec3(.085,.05,.055),vec3(.006,.009,.022),pow(clamp(y,0.,1.),.42));
  float f=fbm(cp*1.3+3.),g=fbm(cp*2.6+f*2.);
  float cl=smoothstep(.38,.8,f*.6+g*.5);
  c=mix(c,vec3(.026,.025,.038)*(1.+3.5*pow(s,9.)),cl*.85*smoothstep(0.,.2,y));
  float m=smoothstep(.99885,.9991,s);float cr=.75+.35*fbm(d.xy*60.);
  c+=vec3(1.,.96,.88)*m*cr*2.6*(1.-cl*.6)+vec3(.35,.42,.6)*(pow(s,260.)*.45+pow(s,20.)*.05);
 }else if(mode==1){
  c=mix(vec3(.05,.13,.16),vec3(.006,.014,.04),pow(clamp(y,0.,1.),.5));
  vec2 sp=vec2(ph*90.,th*90.);vec2 id=floor(sp);float r=h1(id);vec2 o=fract(sp)-.5-(vec2(h1(id+7.),h1(id+13.))-.5)*.6;
  c+=smoothstep(.1,.0,length(o*vec2(max(sin(th),.2),1.)))*step(.9,r)*vec3(.8,.9,1.)*(r-.88)*16.*smoothstep(.02,.25,y);
  float az=atan(d.x,-d.z);
  for(int i=0;i<3;i++){float k=float(i);
   float path=.20+.13*k+.10*sin(az*1.7+k*2.1)+.05*sin(az*5.+k)+.05*fbm(vec2(az*3.,k));
   float up=y-path;float ray=.35+.65*vn(vec2(az*46.+k*9.,k))*(.5+vn(vec2(az*9.,k+4.)));
   float b=smoothstep(-.012,.012,up)*exp(-up*(7.-k))*ray*(.45+.8*fbm(vec2(az*2.+k*5.,2.)));
   c+=b*mix(vec3(.08,1.05,.50),vec3(.55,.15,.95),smoothstep(.0,.34,up))*(1.1-.25*k);}
 }else{
  float hz=pow(1.-clamp(y,0.,1.),6.);
  c=mix(vec3(.10,.13,.34),vec3(.95,.36,.20),hz);
  c=mix(c,vec3(1.5,.62,.22),pow(s,5.)*hz);
  float f=fbm(cp*vec2(.7,1.7)+1.),g=fbm(cp*vec2(1.7,3.8)+f*2.5);
  float cl=smoothstep(.40,.78,f*.55+g*.5)*smoothstep(.015,.12,y);
  vec3 lit=mix(vec3(.30,.16,.30),vec3(1.7,.55,.30),clamp(hz*1.4+pow(s,3.)*.7,0.,1.));
  c=mix(c,lit*(.5+g),cl*.85);
  c+=vec3(1.,.62,.3)*(smoothstep(.9988,.9993,s)*9.+pow(s,500.)*1.2+pow(s,30.)*.16);
 }
 if(y<0.)c*=mix(1.,.25,smoothstep(0.,-.25,y));
 gl_FragColor=vec4(max(c,0.),1.);}`;

const FLOOR_V = `uniform mat4 textureMatrix;varying vec4 vR;varying vec3 vW;
void main(){vR=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const FLOOR_F = NOISE + `
uniform sampler2D tDiffuse;uniform vec3 color;uniform int mode;uniform float time;
uniform vec4 fa,fb;uniform vec3 ca,cb,keyC,fogC;uniform float half_;
varying vec4 vR;varying vec3 vW;
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h1(i+g),h1(i+g+31.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 return b-a;}
vec2 rip(vec2 p){vec2 s=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(1.6+float(k))+float(k)*7.7;vec2 i=floor(q);float r=h1(i+float(k));float t=fract(time*1.4+r);
 vec2 o=fract(q)-.5-(vec2(h1(i+3.),h1(i+9.))-.5)*.5;float d=length(o);s+=o/(d+.01)*sin((d-t*.42)*60.)*smoothstep(.05,.0,abs(d-t*.42))*(1.-t);}return s;}
void main(){
 vec3 V=normalize(cameraPosition-vW);float dist=length(cameraPosition-vW);vec2 p=vW.xz;
 float det=exp(-dist*.05);float wet,rough;vec3 alb;vec2 n;float n1=fbm(p*.7);
 if(mode==0){float g=fbm(p*7.);wet=smoothstep(.40,.56,n1+.06*g);
  alb=vec3(.050,.052,.058)*(.6+.8*g);
  vec2 q=abs(fract(p/3.2)-.5);float seam=smoothstep(.492,.5,max(q.x,q.y));alb*=1.-.7*seam;wet=max(wet,seam*.6);
  n=(vec2(vn(p*22.),vn(p*22.+9.))-.5)*mix(.09,.006,wet)+rip(p)*.035*wet*det;rough=mix(1.,.12,wet);
 }else if(mode==1){float ck=smoothstep(.05,.0,cell(p*.42+n1*.5))+.5*smoothstep(.03,.0,cell(p*1.3+n1));float sn=smoothstep(.50,.66,fbm(p*.45+9.));
  alb=mix(vec3(.018,.05,.07)+ck*vec3(.12,.19,.21)*det,vec3(.42,.5,.58),sn*.8);wet=mix(.95,.0,sn);
  n=(vec2(vn(p*9.),vn(p*9.+5.))-.5)*.02;rough=.25+sn;
 }else{float ck=smoothstep(.06,.0,cell(p*.55))*exp(-dist*.09);
  alb=vec3(.20,.17,.19)+ck*vec3(.16,.13,.12);wet=1.-.5*ck;
  float w=1./(1.+dist*.06);n=(vec2(vn(p*3.+time*.5),vn(p*3.-time*.4+8.))-.5)*.016*w;rough=.08;}
 vec2 uv=vR.xy/vR.w;vec3 r=vec3(0.);float W=0.;
 for(int i=-2;i<=2;i++){float k=float(i),w=1.-abs(k)*.28;r+=texture2D(tDiffuse,uv+n+vec2(k*.0015,k*.011)*rough).rgb*w;W+=w;}r/=W;r=min(r,vec3(5.));
 float fr=.04+.96*pow(1.-max(V.y,0.),mode==2?2.6:4.);fr=mix(fr*.35,mode==0?max(fr,.30):max(fr,mode==2?.45:.22),wet);
 vec3 L=keyC*.18;float da=length(p-fa.xy),db=length(p-fb.xy);
 vec3 gl=ca*fa.z/(1.+da*da*1.3)+cb*fb.z/(1.+db*db*1.3);
 float sh=(1.-.75*exp(-da*da*7.)*fa.w)*(1.-.75*exp(-db*db*7.)*fb.w);
 vec3 c=alb*(L+gl*3.2)*sh+r*fr*mix(1.,sh,.4);
 c+=gl*.05*sh;
 if(mode!=0)c=mix(c,fogC,(1.-exp(-dist*.004))*.5);
 gl_FragColor=vec4(c,1.);}`;

function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g; }
function ridge(x, y) { let a = .5, s = 0, w = 1; for (let i = 0; i < 6; i++) { let n = 1 - Math.abs(vnoise(x, y) * 2 - 1); n *= n; s += n * a * w; w = Math.min(1, n * 1.6); a *= .5; const X = x * 1.7 - y * 1.1; y = x * 1.1 + y * 1.7; x = X; } return s; }

export class World {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene; this.cache = []; this.time = 0;
    this.pm = new T.PMREMGenerator(renderer);
    this.dome = new T.Mesh(new T.SphereGeometry(900, 48, 32), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    this.dome.renderOrder = -10; scene.add(this.dome);
    this.key = new T.DirectionalLight(); this.fill = new T.DirectionalLight(); this.hemi = new T.HemisphereLight(0xffffff, 0x222222, 1);
    this.front = new T.DirectionalLight(0xffffff, .9); this.front.position.set(3, 3, 7);
    scene.add(this.key, this.fill, this.hemi, this.front);
    this.floor = new Reflector(new T.PlaneGeometry(1, 1), { textureWidth: 512, textureHeight: 512, clipBias: .001, multisample: 0,
      shader: { name: 'floor', vertexShader: FLOOR_V, fragmentShader: FLOOR_F, uniforms: {
        color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, mode: { value: 0 }, time: { value: 0 }, half_: { value: 1 },
        fa: { value: new T.Vector4() }, fb: { value: new T.Vector4() }, ca: { value: new T.Color() }, cb: { value: new T.Color() }, keyC: { value: new T.Color() }, fogC: { value: new T.Color() } } } });
    this.floor.rotation.x = -Math.PI / 2; scene.add(this.floor);
    this.u = this.floor.material.uniforms;
    scene.fog = new T.FogExp2(0, .01);
  }
  sky(i) {
    const rt = new T.WebGLRenderTarget(3072, 1536, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { mode: { value: i }, sun: { value: new T.Vector3(...ARENAS[i].sun) } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: SKY, depthTest: false }));
    const s = new T.Scene(); s.add(q); q.frustumCulled = false;
    this.r.setRenderTarget(rt); this.r.render(s, new T.Camera()); this.r.setRenderTarget(null);
    q.material.dispose(); return rt.texture;
  }
  set(i) {
    this.id = i; const a = ARENAS[i];
    if (!this.cache[i]) {
      const map = this.sky(i); this.dome.material.map = map; this.dome.material.needsUpdate = true;
      const s = new T.Scene(), d = this.dome.clone(); s.add(d);
      const env = this.pm.fromScene(s, 0, 1, 2000).texture;
      const g = new T.Group(); [this.city, this.snow, this.salt][i].call(this, g); this.scene.add(g);
      this.cache[i] = { map, env, g };
    }
    this.cache.forEach((c, k) => c && (c.g.visible = k === i));
    const c = this.cache[i]; this.dome.material.map = c.map; this.dome.material.needsUpdate = true; this.scene.environment = c.env;
    this.key.color.set(a.key); this.key.intensity = a.keyI; this.key.position.set(...a.sun).multiplyScalar(50); this.key.position.y = Math.max(this.key.position.y, 12);
    this.fill.color.set(a.fill); this.fill.intensity = a.fillI; this.fill.position.set(-6, 3, 2);
    this.hemi.color.set(a.amb); this.hemi.intensity = a.ambI;
    this.scene.fog.color.set(a.fog); this.scene.fog.density = a.fogD;
    this.floor.scale.setScalar(i ? 1700 : 30); this.u.mode.value = i; this.u.keyC.value.set(a.key).multiplyScalar(a.keyI * .4); this.u.fogC.value.set(a.fog);
    this.r.toneMappingExposure = a.exp;
  }
  std(o) { return new T.MeshStandardMaterial(o); }
  city(g) {
    const R = rng(77), N = 210, m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.ShaderMaterial({
      vertexShader: `varying vec3 vP,vN,vW;varying float vS;void main(){vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
       vP=(position+.5)*s;vN=normal;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;vS=fract(w.x*.013+instanceMatrix[3].z*.37);gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: NOISE + `varying vec3 vP,vN,vW;varying float vS;void main(){float s=floor(instS(vS));vec3 c;
       float d=length(vW-cameraPosition);vec2 q=abs(vN.x)>.5?vP.zy:vP.xy;c=vec3(.012,.014,.02);
       if(abs(vN.y)<.5){vec2 sz=vec2(1.5+mod(s,3.)*.5,3.1);vec2 i=floor(q/sz),f=fract(q/sz);
        float on=step(.60+.2*vS,h1(i+s*3.1+vN.xz*5.))*step(.12,h1(vec2(i.y,s)));float w=smoothstep(.12,.2,f.x)*smoothstep(.88,.8,f.x)*smoothstep(.2,.28,f.y)*smoothstep(.85,.78,f.y);
        vec3 wc=mix(vec3(1.,.62,.28),vec3(.6,.8,1.),step(.72,h1(i*1.7+s)));
        float far=smoothstep(90.,320.,d);c+=wc*mix(on*w,.13,far*.7)*(.35+1.3*h1(i+2.))*1.1;c+=vec3(.03,.032,.04)*(1.-w);}
       c=mix(c,vec3(.05,.034,.042),1.-exp(-d*.0042));gl_FragColor=vec4(c,1.);}`.replace('floor(instS(vS))', 'floor(vS*97.)') }), N);
    const o = new T.Object3D();
    for (let i = 0; i < N; i++) { const a = R() * 6.283, r = 42 + Math.pow(R(), .8) * 330, w = 12 + R() * 18, top = -14 + R() * (r > 90 ? 62 : 14) + (R() > .9 && r > 110 ? 60 : 0), h = top + 90;
      o.position.set(Math.sin(a) * r, top - h / 2, -Math.cos(a) * r); o.rotation.y = Math.floor(R() * 4) * .39; o.scale.set(w, h, 12 + R() * 18); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.frustumCulled = false; g.add(m);
    const con = this.std({ color: 0x3b3c42, roughness: .7 }), met = this.std({ color: 0x60656e, roughness: .38, metalness: .8 }), dark = this.std({ color: 0x17181c, roughness: .5, metalness: .4 });
    const box = (x, y, z, w, h, d, mt) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), mt); b.position.set(x, y, z); g.add(b); return b; };
    for (const [x, z, w, d] of [[0, -15, 30.6, .6], [0, 15, 30.6, .6], [-15, 0, .6, 30], [15, 0, .6, 30]]) { box(x, .45, z, w, .9, d, con); box(x, .95, z, w + .2, .12, d + .2, met); }
    box(-9, .9, -9.5, 3.4, 1.8, 2.2, met); box(-9, 1.86, -9.5, 3.6, .12, 2.4, dark); box(-4.6, .5, -12.4, 1.6, 1, 1.4, met);
    for (let i = 0; i < 2; i++) { const f = new T.Mesh(new T.CylinderGeometry(.7, .7, .25, 28), dark); f.position.set(-9.85 + i * 1.7, 2, -9.5); g.add(f); }
    for (let i = 0; i < 9; i++) box(-9 - 1.5 + i * .375, .9, -8.39, .05, 1.5, .03, dark);
    const pipe = new T.Mesh(new T.CylinderGeometry(.14, .14, 11, 14), met); pipe.rotation.z = Math.PI / 2; pipe.position.set(1.5, .35, -13.6); g.add(pipe);
    const wt = new T.Group(); const tank = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 3, 32), this.std({ color: 0x4a3226, roughness: .8 })); tank.position.y = 5; const cone = new T.Mesh(new T.ConeGeometry(1.95, 1.2, 32), dark); cone.position.y = 7.1; wt.add(tank, cone);
    for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = new T.Mesh(new T.CylinderGeometry(.09, .09, 3.6, 8), met); l.position.set(x * 1.1, 1.8, z * 1.1); wt.add(l); } wt.position.set(9.5, 0, -10.5); g.add(wt);
    const an = new T.Mesh(new T.CylinderGeometry(.04, .08, 9, 8), met); an.position.set(-12.5, 4.5, -13); g.add(an);
    const red = new T.Mesh(new T.SphereGeometry(.14, 12, 8), new T.MeshBasicMaterial({ color: new T.Color(9, .4, .2) })); red.position.set(-12.5, 9.1, -13); g.add(red);
    g.add(this.fall(2600, true));
  }
  mountains(g, H, snow, seed) {
    const A = 260, B = 46, p = [], col = [], idx = [], c = new T.Color(), rock = new T.Color(snow ? 0x1a232c : 0x3a2430), sn = new T.Color(0xc3d6e6), hs = [];
    for (let j = 0; j <= B; j++) { const r = 110 * Math.pow(6.2, j / B); for (let i = 0; i <= A; i++) { const a = (i % A) / A * 6.2832, x = Math.sin(a) * r, z = -Math.cos(a) * r;
      const k = Math.min(1, Math.max(0, (r - 125) / 230)); const h = ridge(x * .0085 + seed, z * .0085 + seed) * H * (k * k * (3 - 2 * k)) * (.45 + .9 * vnoise(x * .006 + 4, z * .006)) - 1.5; hs.push(h); p.push(x, h, z); } }
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const k = j * (A + 1) + i, h = hs[k], s = Math.abs(h - hs[j * (A + 1) + (i + 1) % A]) + Math.abs(h - (hs[k + A + 1] ?? h)); const t = snow ? Math.min(1, Math.max(0, .5 + h / H * 1.6 - s / 14 + (hash(i, j) - .5) * .3)) : 0; c.copy(rock).lerp(sn, t); if (!snow) c.multiplyScalar(.8 + .4 * hash(i, j)); col.push(c.r, c.g, c.b);
      if (j < B && i < A) idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.setIndex(idx); G.computeVertexNormals();
    g.add(new T.Mesh(G, this.std({ vertexColors: true, roughness: .9, side: T.DoubleSide })));
  }
  snow(g) {
    this.mountains(g, 125, true, 3.2);
    const R = rng(5), m = this.std({ color: 0xaecbd8, roughness: .22, metalness: .05 });
    for (let i = 0; i < 26; i++) { const G = new T.IcosahedronGeometry(1, 1), P = G.attributes.position; for (let k = 0; k < P.count; k++) { const f = .7 + .6 * hash(Math.round(P.getX(k) * 9) + i, Math.round(P.getY(k) * 9 + P.getZ(k) * 31)); P.setXYZ(k, P.getX(k) * f, P.getY(k) * f, P.getZ(k) * f); } G.computeVertexNormals();
      const b = new T.Mesh(G, m), a = R() * 6.28, r = 11 + R() * 40, s = .4 + R() * R() * 2.6; b.position.set(Math.sin(a) * r, -.1, -Math.cos(a) * r); b.scale.set(s, s * (.7 + R()), s); b.rotation.y = R() * 6; g.add(b); }
    g.add(this.fall(1500, false));
  }
  salt(g) { this.mountains(g, 62, false, 8.6); }
  fall(n, rain) {
    const p = [], e = [], k = rain ? 2 : 1; for (let i = 0; i < n; i++) { const x = Math.random() * 26 - 13, y = Math.random() * 14, z = Math.random() * 26 - 13, s = Math.random(); for (let j = 0; j < k; j++) { p.push(x, y, z); e.push(j, s); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('e', new T.Float32BufferAttribute(e, 2));
    const M = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 } },
      vertexShader: rain ? `attribute vec2 e;uniform float time;varying float a;void main(){vec3 p=position;p.y=mod(p.y-time*(15.+e.y*5.),14.)+e.x*.42;p.x+=p.y*.07;a=.26*e.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
        : `attribute vec2 e;uniform float time;varying float a;void main(){vec3 p=position;p.y=mod(p.y-time*(.6+e.y*.6),9.);p.x=mod(p.x+13.+time*.9+sin(time+e.y*30.)*.5,26.)-13.;p.z+=sin(time*.7+e.y*50.)*.5;vec4 v=viewMatrix*vec4(p,1.);a=.75;gl_PointSize=min((22.+22.*e.y)/-v.z,14.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: rain ? `varying float a;void main(){gl_FragColor=vec4(.6,.7,.85,a);}` : `varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.8,.9,1.,a*smoothstep(.5,.1,d));}` });
    const o = rain ? new T.LineSegments(G, M) : new T.Points(G, M); o.frustumCulled = false; (this.falls ??= []).push(M); return o;
  }
  update(dt) { this.time += dt; this.u.time.value = this.time; this.falls?.forEach(m => m.uniforms.time.value = this.time); }
}
