// Builds each brainrot as ONE merged mesh: object body + animal head + limbs.
const CreatureMat = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.6, metalness:0 });
CreatureMat.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 rm;varying vec2 vRM;varying vec3 vOP;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=rm;vOP=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vRM;varying vec3 vOP;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>','#include <color_fragment>\nfloat fz=n3(vOP*vec3(70.,26.,70.));diffuseColor.rgb*=mix(1.,.72+.5*fz,smoothstep(.5,.9,vRM.x))*(.9+.2*n3(vOP*6.));')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vRM.x;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vRM.y;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(n3(vOP*60.),n3(vOP*60.+9.),n3(vOP*60.+19.))-.5)*.5*smoothstep(.6,.95,vRM.x));');
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
class Parts {
  constructor() { this.l = []; }
  add(g, col, p=[0,0,0], s=1, r=[0,0,0], ro=.6, me=0) {
    _m.compose(_v.set(...p), _q.setFromEuler(_e.set(...r)), Array.isArray(s) ? _s.set(...s) : _s.set(s,s,s));
    this.l.push({ g, c:new THREE.Color(col), m:_m.clone(), ro, me }); return this;
  }
  merge(tint) {
    let n = 0, ni = 0; for (const o of this.l) { n += o.g.attributes.position.count; ni += o.g.index ? o.g.index.count : o.g.attributes.position.count; }
    const P = new Float32Array(n*3), N = new Float32Array(n*3), C = new Float32Array(n*3), R = new Float32Array(n*2), I = new Uint16Array(ni);
    let a = 0, b = 0; const nm = new THREE.Matrix3(), v = new THREE.Vector3(), tc = tint && new THREE.Color(tint);
    for (const o of this.l) {
      const gp = o.g.attributes.position, gn = o.g.attributes.normal; nm.getNormalMatrix(o.m);
      if (tc) o.c.lerp(tc, .82);
      for (let i = 0; i < gp.count; i++) {
        v.fromBufferAttribute(gp,i).applyMatrix4(o.m).toArray(P,(a+i)*3);
        v.fromBufferAttribute(gn,i).applyMatrix3(nm).normalize().toArray(N,(a+i)*3);
        o.c.toArray(C,(a+i)*3); R[(a+i)*2] = o.ro; R[(a+i)*2+1] = o.me;
      }
      if (o.g.index) for (let i = 0; i < o.g.index.count; i++) I[b++] = a + o.g.index.getX(i); else for (let i = 0; i < gp.count; i++) I[b++] = a+i;
      a += gp.count;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P,3)); g.setAttribute('normal', new THREE.BufferAttribute(N,3));
    g.setAttribute('color', new THREE.BufferAttribute(C,3)); g.setAttribute('rm', new THREE.BufferAttribute(R,2)); g.setIndex(new THREE.BufferAttribute(I,1));
    g.computeBoundingSphere(); return g;
  }
}
const SPH = new THREE.SphereGeometry(1,20,14), SPS = new THREE.SphereGeometry(1,10,8), CYL = new THREE.CylinderGeometry(1,1,1,22), CON = new THREE.ConeGeometry(1,1,18),
  BOX = new THREE.BoxGeometry(1,1,1), TOR = new THREE.TorusGeometry(1,.36,12,26), RIN = new THREE.TorusGeometry(1,.1,8,26), PYR = new THREE.ConeGeometry(1,1,4,1);
const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0],p[1])), 24);
const tube = (pts, r, rs=8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 12, r, rs);
const RB = (() => { // rounded box
  const g = new THREE.BoxGeometry(1,1,1,6,6,6), p = g.attributes.position, n = g.attributes.normal, r=.12, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); c.set(...v.toArray().map(a=>Math.max(-.5+r,Math.min(.5-r,a)))); v.sub(c).normalize(); n.setXYZ(i,...v); v.multiplyScalar(r).add(c); p.setXYZ(i,...v); }
  return g; })();
const G = {
  pickle: lathe([[0,0],[.2,.03],[.3,.2],[.32,.5],[.28,.8],[.16,.96],[0,1]]),
  shroomS: lathe([[0,0],[.26,0],[.2,.3],[.18,.6],[0,.62]]), cap: lathe([[0,.5],[.5,.48],[.62,.58],[.55,.8],[.32,1],[0,1.06]]),
  barrel: lathe([[0,0],[.33,0],[.41,.25],[.43,.5],[.41,.75],[.33,1],[0,1]]),
  bucket: lathe([[0,0],[.28,0],[.42,.75],[.45,.78],[.4,.75],[.27,.06],[0,.06]]),
  vase: lathe([[0,0],[.2,0],[.3,.1],[.44,.42],[.38,.7],[.18,.84],[.2,.95],[.28,1],[0,.98]]),
  mug: lathe([[0,0],[.36,0],[.4,.05],[.4,.8],[.37,.82],[.35,.78],[.34,.1],[0,.1]]),
  bulb: lathe([[0,.3],[.16,.32],[.2,.45],[.38,.7],[.4,.9],[.3,1.1],[0,1.2]]),
  egg: lathe([[0,0],[.22,.06],[.4,.32],[.4,.55],[.26,.85],[.1,.98],[0,1]]),
  rocket: lathe([[0,0],[.22,0],[.34,.25],[.36,.6],[.28,1],[.12,1.3],[0,1.4]]),
  trophy: lathe([[0,0],[.3,0],[.3,.12],[.1,.2],[.08,.4],[.34,.55],[.42,1],[.38,1],[.3,.6],[0,.55]]),
  cone: lathe([[0,.06],[.34,.06],[.08,1],[0,1]]), cup: lathe([[0,0],[.28,0],[.42,.42],[0,.42]]),
  berry: lathe([[0,0],[.12,.03],[.34,.4],[.42,.68],[.3,.88],[0,.92]]), kettle: lathe([[0,0],[.42,0],[.45,.1],[.4,.5],[.2,.72],[0,.76]]),
  candle: lathe([[0,0],[.3,0],[.28,.9],[.22,.96],[0,.92]]), carrot: lathe([[0,0],[.06,.02],[.28,.75],[.32,.95],[.2,1.04],[0,1.05]]),
  hyd: lathe([[0,0],[.36,0],[.36,.08],[.27,.1],[.27,.7],[.33,.72],[.33,.78],[.24,.9],[0,1]]),
  banana: tube([[.18,0,.05],[0,.25,.12],[-.06,.55,.1],[0,.85,-.02],[.12,1.08,-.16]], .2, 7), chili: tube([[.24,-.05,0],[.08,.15,.05],[0,.5,.04],[0,.95,0]], .2, 10),
  apple: lathe([[0,.06],[.15,0],[.36,.15],[.44,.45],[.36,.75],[.14,.82],[0,.74]]), avo: lathe([[0,0],[.28,.06],[.44,.34],[.36,.66],[.2,.92],[0,1]]),
};
// each body returns [neckY, frontZ, armX]
const BODY = {
  pickle(p){ p.add(G.pickle,'#5f9a2c',[0,0,0],1,[0,0,0],.35); for(let i=0;i<26;i++){const a=i*2.4,y=.1+i/32;p.add(SPS,'#7fb53d',[Math.cos(a)*.3,y,Math.sin(a)*.3],.03,[0,0,0],.4)} return [.94,.3,.3]; },
  melon(p){ p.add(SPH,'#2f7d32',[0,.45,0],[.5,.46,.46],[0,0,0],.3); for(let i=0;i<9;i++){p.add(RIN,'#174f1d',[0,.45,0],[.475,.44,.2],[0,i*Math.PI/9,0],.35)} return [.88,.46,.5]; },
  tire(p){ p.add(TOR,'#1c1c1f',[0,.48,0],[.36,.36,.55],[0,0,0],.85); p.add(CYL,'#c8ccd0',[0,.48,0],[.25,.18,.25],[Math.PI/2,0,0],.25,.9); for(let i=0;i<5;i++)p.add(SPS,'#444',[Math.cos(i*1.26)*.14,.48+Math.sin(i*1.26)*.14,.1],.03,[0,0,0],.3,1); return [.94,.2,.48]; },
  barrel(p){ p.add(G.barrel,'#8a5529',[0,0,0],1,[0,0,0],.75); for(const y of[.15,.5,.85])p.add(RIN,'#54585c',[0,y,0],[y==.5?.43:.39,y==.5?.43:.39,.4],[Math.PI/2,0,0],.35,.9); return [1,.42,.42]; },
  shroom(p){ p.add(G.shroomS,'#efe3cf'); p.add(G.cap,'#c4281e',[0,-.05,0],1,[0,0,0],.3); for(let i=0;i<9;i++){const a=i*2.4,r=.25+.25*(i%3)/2;p.add(SPS,'#fff5e6',[Math.cos(a)*r,1-.7*r*r*1.6,Math.sin(a)*r],[.08,.04,.08],[0,0,0],.6)} return [.98,.2,.24]; },
  carrot(p){ p.add(G.carrot,'#ee7a1c',[0,0,0],1,[0,0,0],.5); for(let i=0;i<6;i++)p.add(RIN,'#c85e10',[0,.25+i*.12,0],[.1+i*.038,.1+i*.038,.05],[Math.PI/2,0,0],.6); for(let i=0;i<5;i++)p.add(CON,'#3f8f2c',[Math.cos(i*1.26)*.22,1.05,Math.sin(i*1.26)*.22],[.05,.3,.05],[Math.sin(i*1.26)*.9,0,-Math.cos(i*1.26)*.9]); return [1,.26,.28]; },
  boot(p){ p.add(CYL,'#7a4a24',[0,.6,-.08],[.28,.75,.28],[0,0,0],.45); p.add(SPH,'#7a4a24',[0,.2,.18],[.29,.22,.42],[0,0,0],.45); p.add(RB,'#2a1a10',[0,.04,.1],[.56,.1,.95],[0,0,0],.8); for(let i=0;i<4;i++)p.add(CYL,'#f0e0b0',[0,.42+i*.13,.2],[.02,.3,.02],[0,0,Math.PI/2],.8); return [.98,.24,.28]; },
  bucket(p){ p.add(G.bucket,'#b9c2c9',[0,0,0],1,[0,0,0],.28,.85); p.add(CYL,'#4aa6d8',[0,.7,0],[.4,.02,.4],[0,0,0],.05,.1); p.add(RIN,'#7d858b',[0,.76,.1],[.44,.44,.2],[.9,0,0],.3,.9); return [.72,.4,.42]; },
  pumpkin(p){ for(let i=0;i<9;i++){const a=i*Math.PI*2/9;p.add(SPH,'#e2741a',[Math.cos(a)*.22,.4,Math.sin(a)*.22],[.25,.4,.25],[0,0,0],.4)} return [.76,.46,.46]; },
  bulb(p){ p.add(G.bulb,'#ffe9a0',[0,-.1,0],1,[0,0,0],.08); p.add(CYL,'#a8adb2',[0,.14,0],[.17,.24,.17],[0,0,0],.3,.95); for(let i=0;i<4;i++)p.add(RIN,'#80868b',[0,.05+i*.06,0],[.17,.17,.15],[Math.PI/2,0,0],.3,.9); return [1.04,.38,.38]; },
  cheese(p){ p.add(new THREE.CylinderGeometry(.62,.62,.62,20,1,false,-.55,1.1),'#f2bf3a',[0,.35,-.35],1,[0,0,0],.5); p.add(RB,'#f2bf3a',[0,.35,.05],[.55,.62,.3],[0,0,0],.5); for(let i=0;i<9;i++)p.add(SPS,'#c98f1c',[-.2+.2*(i%3),.15+.2*((i/3)|0),.2],[.06+.02*(i%2),.06,.025],[0,0,0],.7); return [.64,.24,.32]; },
  drum(p){ p.add(CYL,'#b3202a',[0,.42,0],[.42,.7,.42],[0,0,0],.25); for(const y of[.08,.76])p.add(CYL,'#e0b64a',[0,y,0],[.45,.08,.45],[0,0,0],.25,.9); p.add(CYL,'#f5efe2',[0,.81,0],[.41,.03,.41],[0,0,0],.6); for(let i=0;i<8;i++)p.add(CYL,'#f1e4c0',[Math.cos(i*.785)*.43,.42,Math.sin(i*.785)*.43],[.015,.62,.015],[0,0,.2],.8); return [.82,.42,.42]; },
  burger(p){ p.add(SPH,'#c97b34',[0,.62,0],[.5,.3,.5],[0,0,0],.35); p.add(CYL,'#c97b34',[0,.12,0],[.47,.2,.47],[0,0,0],.45); p.add(CYL,'#4a2513',[0,.32,0],[.5,.18,.5],[0,0,0],.75); p.add(CYL,'#f5b81f',[0,.43,0],[.52,.03,.52],[0,0,0],.4); p.add(TOR,'#5faa2f',[0,.5,0],[.44,.44,.12],[Math.PI/2,0,0],.5); for(let i=0;i<18;i++){const a=i*2.4,r=.1+i*.018;p.add(SPS,'#fff0cc',[Math.cos(a)*r,.62+.3*Math.sqrt(1-(r/.5)**2),Math.sin(a)*r],[.03,.012,.018],[0,a,0],.5)} return [.88,.48,.5]; },
  berry(p){ p.add(G.berry,'#d6202e',[0,0,0],1,[0,0,0],.22); for(let i=0;i<34;i++){const a=i*2.4,y=.12+i*.021,r=y<.68?.12+(y-.03)*.46:.42-(y-.68)*.5;p.add(SPS,'#f6d068',[Math.cos(a)*r,y,Math.sin(a)*r],.018,[0,0,0],.5)} for(let i=0;i<6;i++)p.add(CON,'#3a8a2c',[Math.cos(i*1.05)*.2,.9,Math.sin(i*1.05)*.2],[.08,.28,.03],[Math.sin(i*1.05)*1.3,0,-Math.cos(i*1.05)*1.3]); return [.9,.4,.4]; },
  cactus(p){ p.add(new THREE.CapsuleGeometry(.3,.5,6,16),'#3f8a3a',[0,.52,0],1,[0,0,0],.6); for(let i=0;i<10;i++){const a=i*.628;p.add(CYL,'#2f6e2d',[Math.cos(a)*.29,.52,Math.sin(a)*.29],[.03,.75,.03],[0,0,0],.7);for(let j=0;j<4;j++)p.add(CON,'#f3ecd0',[Math.cos(a)*.34,.25+j*.17,Math.sin(a)*.34],[.012,.09,.012],[Math.sin(a)*1.5,0,-Math.cos(a)*1.5])} return [1.04,.3,.3]; },
  apple(p){ p.add(G.apple,'#c01f27',[0,0,0],1,[0,0,0],.15); p.add(SPH,'#4f9a34',[.18,.92,0],[.16,.03,.08],[0,0,.4],.4); return [.76,.42,.44]; },
  cupcake(p){ p.add(G.cup,'#4fb6c4',[0,0,0],1,[0,0,0],.6); for(let i=0;i<16;i++){const a=i*.3927;p.add(CYL,'#e9f7f8',[Math.cos(a)*.35,.21,Math.sin(a)*.35],[.02,.42,.02],[Math.sin(a)*.32,0,-Math.cos(a)*.32],.7)} [[.44,.48],[.35,.64],[.24,.79]].forEach(([r,y])=>p.add(TOR,'#ff9fc4',[0,y,0],[r*.75,r*.75,.42],[Math.PI/2,0,0],.35)); p.add(SPH,'#ff9fc4',[0,.6,0],[.32,.25,.32]); for(let i=0;i<14;i++)p.add(CYL,['#fff36b','#5fd1ff','#fff','#b56bff'][i%4],[Math.cos(i*2.4)*.4,.5+i*.02,Math.sin(i*2.4)*.4],[.015,.08,.015],[i,i*2,0],.4); return [.86,.42,.42]; },
  cone(p){ p.add(G.cone,'#ff6a13',[0,0,0],1,[0,0,0],.45); p.add(RB,'#e4560a',[0,.04,0],[.8,.09,.8],[0,0,0],.5); p.add(CYL,'#f6f6f6',[0,.38,0],[.255,.13,.255],[0,0,0],.3); p.add(CYL,'#f6f6f6',[0,.62,0],[.185,.1,.185],[0,0,0],.3); return [.92,.24,.26]; },
  donut(p){ p.add(TOR,'#d39a56',[0,.5,0],[.36,.36,.55],[0,0,0],.6); p.add(TOR,'#ff7fb4',[0,.5,.05],[.36,.36,.5],[0,0,0],.18); for(let i=0;i<26;i++){const a=i*2.4,r=.27+(i%5)*.045;p.add(CYL,['#fff36b','#5fd1ff','#fff','#7bea6c'][i%4],[Math.cos(a)*r,.5+Math.sin(a)*r,.235],[.015,.07,.015],[0,0,i],.4)} return [.98,.25,.48]; },
  log(p){ p.add(CYL,'#6b4526',[0,.45,0],[.38,.9,.38],[0,0,0],.95); p.add(CYL,'#d9b27c',[0,.905,0],[.34,.02,.34],[0,0,0],.8); for(let i=1;i<4;i++)p.add(RIN,'#a87a45',[0,.918,0],[i*.09,i*.09,.06],[Math.PI/2,0,0],.8); for(let i=0;i<14;i++)p.add(CYL,'#4a2e18',[Math.cos(i*.45)*.38,.45,Math.sin(i*.45)*.38],[.025,.88,.025],[0,0,0],.95); return [.92,.38,.4]; },
  trophy(p){ p.add(G.trophy,'#ffc93c',[0,0,0],1,[0,0,0],.12,1); p.add(CYL,'#3a2415',[0,.05,0],[.34,.12,.34],[0,0,0],.4); for(const x of[-1,1])p.add(RIN,'#ffc93c',[x*.42,.75,0],[.16,.18,.3],[0,0,0],.12,1); return [.96,.36,.42]; },
  coconut(p){ p.add(SPH,'#5c3a1e',[0,.44,0],.44,[0,0,0],1); for(let i=0;i<30;i++){const a=i*2.4,y=-1+i/15;p.add(CON,'#7d5430',[Math.cos(a)*.42*Math.sqrt(1-y*y),.44+y*.42,Math.sin(a)*.42*Math.sqrt(1-y*y)],[.02,.12,.02],[a,0,a],1)} return [.84,.44,.44]; },
  banana(p){ p.add(G.banana,'#f7cf2e',[0,0,0],[1.35,1,1.2],[0,0,0],.4); p.add(CYL,'#5a4312',[.16,1.12,-.2],[.06,.16,.06],[-.6,0,-.5]); return [1,.3,.24]; },
  icecream(p){ p.add(CON,'#d99a4e',[0,.35,0],[.36,.75,.36],[Math.PI,0,0],.7); for(let i=0;i<8;i++)p.add(CYL,'#b5762e',[Math.cos(i*.785)*.2,.38,Math.sin(i*.785)*.2],[.014,.72,.014],[Math.sin(i*.785)*.45,0,-Math.cos(i*.785)*.45],.7); p.add(SPH,'#ffd1e0',[0,.82,0],[.42,.34,.42],[0,0,0],.4); p.add(TOR,'#ffd1e0',[0,.7,0],[.34,.34,.25],[Math.PI/2,0,0],.4); return [1.1,.38,.34]; },
  pineapple(p){ p.add(SPH,'#d9981f',[0,.5,0],[.38,.5,.38],[0,0,0],.6); for(let i=0;i<60;i++){const a=i*2.4,y=-.92+i*.031,r=Math.sqrt(1-y*y);p.add(PYR,'#a86a12',[Math.cos(a)*.37*r,.5+y*.49,Math.sin(a)*.37*r],[.05,.06,.05],[Math.sin(a)*1.5,0,-Math.cos(a)*1.5],.6)} for(let i=0;i<8;i++)p.add(CON,'#3b8b3c',[Math.cos(i*.785)*.2,1,Math.sin(i*.785)*.2],[.05,.4,.03],[Math.sin(i*.785)*1,0,-Math.cos(i*.785)*1]); return [.98,.38,.38]; },
  surf(p){ p.add(SPH,'#ff5a3c',[0,.62,-.05],[.36,.75,.06],[0,0,0],.12); p.add(SPH,'#fff',[0,.62,-.03],[.12,.72,.055],[0,0,0],.12); p.add(SPH,'#ffd54a',[0,.5,-.02],[.3,.1,.056],[0,0,0],.12); return [1.05,.06,.32]; },
  soap(p){ p.add(RB,'#8fd6e8',[0,.4,0],[.8,.7,.5],[0,0,0],.12); p.add(RB,'#b7ecf7',[0,.4,.02],[.55,.4,.5],[0,0,0],.12); for(let i=0;i<14;i++)p.add(SPS,'#f4fdff',[Math.cos(i*2.4)*.38,.05+i*.05,.1+Math.sin(i*2.4)*.2],.05+.02*(i%3),[0,0,0],.02); return [.76,.28,.42]; },
  shell(p){ for(let i=0;i<9;i++){const a=(i-4)*.3;p.add(SPH,i%2?'#f6c9a8':'#e79a7c',[Math.sin(a)*.32,.35+Math.cos(a)*.3,0],[.09,.36,.14],[0,0,-a],.25)} p.add(SPH,'#f0b592',[0,.2,0],[.26,.2,.2],[0,0,0],.3); return [.92,.16,.4]; },
  hotdog(p){ p.add(new THREE.CapsuleGeometry(.17,.75,6,14),'#b1432a',[0,.52,.14],1,[0,0,0],.25); for(const x of[-1,1])p.add(new THREE.CapsuleGeometry(.17,.6,6,14),'#d99b52',[x*.19,.5,0],1,[0,0,0],.6); p.add(tube([[0,.05,.32],[.07,.2,.32],[-.07,.35,.32],[.07,.5,.32],[-.07,.65,.32],[.07,.8,.32],[0,.95,.32]],.03,6),'#f7c61c',[0,0,0],1,[0,0,0],.2); return [1.02,.32,.36]; },
  sushi(p){ p.add(CYL,'#14251a',[0,.36,0],[.42,.6,.42],[0,0,0],.55); p.add(CYL,'#fbf8f0',[0,.38,0],[.38,.62,.38],[0,0,0],.9); p.add(RB,'#ff7a4c',[0,.74,.02],[.62,.14,.5],[0,0,0],.25); for(let i=0;i<4;i++)p.add(RB,'#ffd0b8',[-.2+i*.14,.745,.02],[.03,.142,.49],[0,.3,0],.3); return [.8,.42,.42]; },
  hydrant(p){ p.add(G.hyd,'#c8201c',[0,0,0],1,[0,0,0],.3,.2); for(const x of[-1,1])p.add(CYL,'#e2b43c',[x*.3,.52,0],[.1,.16,.1],[0,0,Math.PI/2],.3,.8); p.add(CYL,'#e2b43c',[0,.5,.28],[.13,.14,.13],[Math.PI/2,0,0],.3,.8); return [.96,.34,.36]; },
  taco(p){ for(const s of[-1,1])p.add(new THREE.CylinderGeometry(.55,.55,.05,22,1,false,-Math.PI/2,Math.PI),'#e9b64f',[0,.2,s*.12],[1,1,1],[Math.PI/2+Math.PI-s*.22,0,Math.PI/2*0],.7); for(let i=0;i<18;i++){const a=.2+i*.16;p.add(SPS,['#5aa52e','#c92a1c','#5b2f16','#ffd34a'][i%4],[Math.cos(a)*.46,.2+Math.sin(a)*.5,((i%3)-1)*.08],[.1,.08,.08],[0,0,0],.6)} p.add(SPH,'#5b2f16',[0,.3,0],[.45,.3,.1]); return [.74,.2,.48]; },
  lantern(p){ p.add(CYL,'#2b2b30',[0,.05,0],[.34,.1,.34],[0,0,0],.4,.8); p.add(CYL,'#ffd98a',[0,.42,0],[.26,.62,.26],[0,0,0],.1); for(let i=0;i<4;i++)p.add(CYL,'#2b2b30',[Math.cos(i*1.57+.78)*.29,.42,Math.sin(i*1.57+.78)*.29],[.025,.68,.025],[0,0,0],.4,.8); p.add(CON,'#2b2b30',[0,.85,0],[.38,.22,.38],[0,0,0],.4,.8); return [.9,.3,.32]; },
  vase(p){ p.add(G.vase,'#b8622f',[0,0,0],1,[0,0,0],.55); for(const y of[.3,.54])p.add(RIN,'#1f5c7a',[0,y,0],[.415,.415,.2],[Math.PI/2,0,0],.5); for(let i=0;i<10;i++)p.add(PYR,'#f0d9a8',[Math.cos(i*.628)*.44,.42,Math.sin(i*.628)*.44],[.05,.13,.02],[0,-i*.628+1.57,0],.5); return [.98,.42,.42]; },
  pyramid(p){ for(let i=0;i<6;i++)p.add(BOX,i%2?'#d9b06a':'#c99b54',[0,.08+i*.15,0],[1-i*.14,.15,1-i*.14],[0,0,0],.95); return [.92,.3,.36]; },
  chili(p){ p.add(G.chili,'#c9160f',[0,.06,0],[1.4,1,1.4],[0,0,0],.12); p.add(CON,'#3a7d2a',[0,1.04,0],[.26,.16,.26],[0,0,0],.4); return [1.02,.3,.28]; },
  anvil(p){ p.add(RB,'#4a4e55',[0,.1,0],[.7,.2,.5],[0,0,0],.35,.9); p.add(RB,'#4a4e55',[0,.35,0],[.35,.4,.34],[0,0,0],.35,.9); p.add(RB,'#5a5f67',[0,.62,0],[.85,.26,.46],[0,0,0],.28,.9); p.add(CON,'#5a5f67',[.56,.64,0],[.18,.4,.18],[0,0,-Math.PI/2],.28,.9); return [.76,.26,.42]; },
  cube(p){ p.add(RB,'#e8352f',[0,.42,0],.82,[0,0,0],.12); const d=(x,y,z,s)=>p.add(SPS,'#fff',[x,y,z],s,[0,0,0],.2); for(const[x,y]of[[0,0],[-.2,.2],[.2,-.2],[-.2,-.2],[.2,.2]])d(x,.42+y,.405,[.07,.07,.02]); for(const[x,y]of[[-.18,.18],[.18,-.18]]){d(.405,.42+y,x,[.02,.07,.07]);d(-.405,.42+y,x,[.02,.07,.07])} return [.83,.42,.43]; },
  icecube(p){ p.add(RB,'#bfe6f7',[0,.42,0],.82,[0,0,0],.03,.1); p.add(RB,'#e9f8ff',[0,.42,.03],[.6,.6,.8],[0,0,0],.02); for(let i=0;i<8;i++)p.add(SPS,'#fff',[Math.sin(i*2.4)*.28,.2+i*.06,.43],.03,[0,0,0],.05); return [.83,.44,.43]; },
  snowball(p){ p.add(SPH,'#f3f8fd',[0,.42,0],.44,[0,0,0],.95); for(let i=0;i<3;i++)p.add(SPS,'#1d1d1d',[0,.25+i*.16,.43-.03*Math.abs(i-1)],.04,[0,0,0],.6); p.add(TOR,'#c4252d',[0,.8,0],[.26,.26,.22],[Math.PI/2,0,0],.95); p.add(RB,'#c4252d',[.14,.6,.36],[.12,.36,.06],[-.3,0,.15],.95); return [.84,.44,.42]; },
  mug(p){ p.add(G.mug,'#2f6fd0',[0,0,0],1,[0,0,0],.12); p.add(CYL,'#4a2a12',[0,.72,0],[.35,.02,.35],[0,0,0],.08); p.add(RIN,'#2f6fd0',[.46,.42,0],[.2,.24,.6],[0,0,0],.12); p.add(SPH,'#fff',[0,.42,.36],[.18,.18,.06],[0,0,0],.2); return [.74,.4,.42]; },
  kettle(p){ p.add(G.kettle,'#d23b30',[0,0,0],1,[0,0,0],.12,.3); p.add(CYL,'#b9bec4',[.44,.42,0],[.07,.42,.07],[0,0,-.9],.2,.9); p.add(CYL,'#c7ccd1',[0,.04,0],[.45,.08,.45],[0,0,0],.2,.9); return [.72,.4,.42]; },
  toaster(p){ p.add(RB,'#c9cfd5',[0,.36,0],[.95,.68,.55],[0,0,0],.12,.95); p.add(RB,'#26282c',[0,.05,0],[.98,.1,.58],[0,0,0],.5); for(const z of[-.12,.12]){p.add(RB,'#c98a45',[z,.74,z],[.5,.3,.1],[0,0,0],.8);p.add(RB,'#f0d096',[z,.74,z+.012],[.42,.24,.09],[0,0,0],.85)} p.add(RB,'#26282c',[.49,.45,0],[.06,.1,.16],[0,0,0],.4); return [.84,.28,.48]; },
  tv(p){ p.add(RB,'#6b4a2c',[0,.45,0],[.95,.8,.6],[0,0,0],.45); p.add(RB,'#101820',[-.08,.47,.27],[.68,.6,.1],[0,0,0],.06); for(let i=0;i<6;i++)p.add(BOX,['#f4f4f4','#f4e23a','#3adfe6','#45d94a','#e23ad6','#e4322a'][i],[-.33+i*.1,.47,.325],[.1,.5,.01],[0,0,0],.2); for(const y of[.6,.42])p.add(CYL,'#d8c8a0',[.37,y,.31],[.05,.05,.05],[Math.PI/2,0,0],.3,.6); return [.86,.33,.48]; },
  clock(p){ p.add(CYL,'#d6382e',[0,.45,0],[.45,.24,.45],[Math.PI/2,0,0],.2); p.add(CYL,'#fdfbf3',[0,.45,.08],[.39,.12,.39],[Math.PI/2,0,0],.3); for(let i=0;i<12;i++)p.add(BOX,'#222',[Math.cos(i*.5236)*.33,.45+Math.sin(i*.5236)*.33,.145],[.03,.03,.01]); p.add(BOX,'#111',[.06,.52,.15],[.03,.24,.012],[0,0,-.7]); p.add(BOX,'#111',[-.1,.47,.152],[.02,.3,.012],[0,0,1.3]); return [.88,.16,.44]; },
  taxi(p){ p.add(RB,'#f6c01a',[0,.3,0],[.75,.34,1.15],[0,0,0],.15,.3); p.add(RB,'#1b2126',[0,.52,-.05],[.62,.3,.62],[0,0,0],.05); p.add(RB,'#f6c01a',[0,.66,-.05],[.6,.05,.55],[0,0,0],.15,.3); for(const x of[-1,1])for(const z of[-.36,.36])p.add(TOR,'#18181a',[x*.36,.16,z],[.12,.12,.2],[0,Math.PI/2,0],.8); for(const x of[-.24,.24])p.add(SPS,'#fffbe0',[x,.33,.57],[.08,.08,.03],[0,0,0],.05); return [.68,.3,.36]; },
  pizza(p){ const t=new THREE.CylinderGeometry(1,1,.1,14,1,false,-.42,.84); p.add(t,'#f1b93d',[0,.02,0],[1,1,1],[-Math.PI/2,Math.PI*0,0],.4); for(let i=0;i<6;i++)p.add(SPH,'#c78138',[-.35+i*.14,.93+.08*Math.cos((i-2.5)*.55),0],[.12,.1,.12],[0,0,0],.7); for(const[x,y]of[[0,.35],[-.13,.62],[.15,.68],[.02,.8]])p.add(CYL,'#b02a1c',[x,y,.05],[.09,.04,.09],[Math.PI/2,0,0],.35); return [1.02,.1,.4]; },
  disco(p){ p.add(new THREE.IcosahedronGeometry(1,3),'#dfe6ee',[0,.46,0],.45,[0,0,0],.05,1); for(let i=0;i<50;i++){const a=i*2.4,y=-1+i*.04,r=Math.sqrt(1-y*y);p.add(BOX,['#ff5fc8','#66e0ff','#fff48a','#fff'][i%4],[Math.cos(a)*.44*r,.46+y*.44,Math.sin(a)*.44*r],[.07,.07,.02],[-y,Math.PI/2-a,0],.05,.9)} return [.88,.46,.45]; },
  fries(p){ p.add(new THREE.CylinderGeometry(.42,.32,.6,4,1),'#d8221c',[0,.3,0],[1,1,.7],[0,Math.PI/4,0],.4); for(let i=0;i<18;i++)p.add(BOX,i%2?'#f5cf5a':'#e9b83c',[-.25+.1*(i%6),.62+.05*((i*7)%4),-.12+.12*((i/6)|0)],[.07,.5,.07],[.1*((i%3)-1),0,.1*((i%5)-2)],.6); p.add(SPH,'#ffcf2e',[0,.32,.22],[.13,.13,.06],[0,0,0],.3); return [.9,.26,.36]; },
  phone(p){ p.add(RB,'#1b1c20',[0,.55,0],[.6,1.1,.14],[0,0,0],.15,.6); p.add(RB,'#57b6ff',[0,.55,.03],[.53,1.0,.1],[0,0,0],.05); for(let i=0;i<12;i++)p.add(RB,['#ff5f57','#ffd23f','#5fe07a','#fff'][i%4],[-.15+.15*(i%3),.25+.17*((i/3)|0),.08],[.11,.11,.02],[0,0,0],.2); return [1.08,.1,.33]; },
  vending(p){ p.add(RB,'#1f59c9',[0,.55,0],[.75,1.1,.55],[0,0,0],.25); p.add(RB,'#dff1ff',[-.08,.65,.25],[.5,.7,.08],[0,0,0],.05); for(let i=0;i<12;i++)p.add(CYL,['#e0342e','#f3c02c','#3fb95a','#e87bd0'][(i*3)%4],[-.25+.12*(i%4),.42+.2*((i/4)|0),.3],[.04,.13,.04],[0,0,0],.2,.4); p.add(BOX,'#111',[0,.15,.27],[.5,.12,.04]); return [1.08,.3,.4]; },
  lavarock(p){ p.add(new THREE.DodecahedronGeometry(.48,1),'#2a2220',[0,.45,0],1,[0,0,0],1); for(let i=0;i<16;i++){const a=i*2.4,y=-.9+i*.12,r=Math.sqrt(1-y*y);p.add(SPS,'#ff5a10',[Math.cos(a)*.44*r,.45+y*.44,Math.sin(a)*.44*r],[.05,.12,.05],[a,0,a],.15)} return [.88,.46,.46]; },
  candle(p){ p.add(G.candle,'#f6ead0',[0,0,0],1,[0,0,0],.35); for(let i=0;i<7;i++)p.add(new THREE.CapsuleGeometry(.05,.25,4,8),'#fff6e0',[Math.cos(i*.9)*.28,.75-.08*(i%3),Math.sin(i*.9)*.28],1,[0,0,0],.3); return [.94,.28,.3]; },
  egg(p){ p.add(G.egg,'#f3dcc0',[0,0,0],1,[0,0,0],.4); return [.94,.4,.4]; },
  avocado(p){ p.add(G.avo,'#2f4a1e',[0,0,-.03],1,[0,0,0],.7); p.add(G.avo,'#d6df7c',[0,.05,.06],[.86,.9,.9],[0,0,0],.4); p.add(SPH,'#7a4320',[0,.38,.36],[.2,.2,.14],[0,0,0],.25); return [.94,.4,.4]; },
  corn(p){ p.add(new THREE.CapsuleGeometry(.24,.6,6,16),'#f0c030',[0,.55,0],1,[0,0,0],.35); for(let r=0;r<10;r++)for(let i=0;i<10;i++)p.add(SPS,(i+r)%4?'#f8d24a':'#f3e39a',[Math.cos(i*.628+r*.3)*.24,.2+r*.075,Math.sin(i*.628+r*.3)*.24],.05,[0,0,0],.25); for(let i=0;i<4;i++)p.add(SPH,'#6aa636',[Math.cos(i*1.57+.78)*.26,.28,Math.sin(i*1.57+.78)*.26],[.14,.36,.08],[0,-i*1.57+.78,0],.6); return [1.06,.28,.3]; },
  rocket(p){ p.add(G.rocket,'#eef1f4',[0,.05,0],[1,.8,1],[0,0,0],.2,.2); p.add(CYL,'#4a4f56',[0,.04,0],[.24,.12,.24],[0,0,0],.4,.9); for(let i=0;i<3;i++)p.add(CON,'#e0302a',[Math.cos(i*2.09+.5)*.38,.2,Math.sin(i*2.09+.5)*.38],[.12,.45,.05],[0,-i*2.09-.5,0],.3); p.add(TOR,'#e0302a',[0,.6,.32],[.13,.13,.12],[0,0,0],.3); p.add(SPH,'#67c7ff',[0,.6,.3],[.12,.12,.06],[0,0,0],.03); return [1.02,.34,.36]; },
  ufo(p){ p.add(SPH,'#aab4be',[0,.35,0],[.68,.17,.68],[0,0,0],.12,1); p.add(SPH,'#7ff0c0',[0,.46,0],[.36,.3,.36],[0,0,0],.05); for(let i=0;i<12;i++)p.add(SPS,i%2?'#ff5f57':'#ffe14a',[Math.cos(i*.5236)*.6,.33,Math.sin(i*.5236)*.6],.05,[0,0,0],.1); return [.74,.5,.6]; },
  planet(p){ p.add(SPH,'#c9824a',[0,.46,0],.4,[0,0,0],.7); for(const[y,c]of[[.3,'#e2b078'],[.46,'#a85f34'],[.6,'#efcb98']])p.add(CYL,c,[0,y,0],[.41*Math.sqrt(1-((y-.46)/.42)**2),.06,.41*Math.sqrt(1-((y-.46)/.42)**2)],[0,0,0],.7); p.add(RIN,'#e9d3a6',[0,.46,0],[.62,.62,.35],[1.3,.2,0],.5); return [.84,.42,.45]; },
  battery(p){ p.add(CYL,'#1d1e22',[0,.4,0],[.32,.8,.32],[0,0,0],.3,.4); p.add(CYL,'#d8883a',[0,.82,0],[.32,.24,.32],[0,0,0],.2,.9); p.add(CYL,'#c9ced4',[0,.96,0],[.13,.08,.13],[0,0,0],.2,1); p.add(BOX,'#e03a2e',[0,.3,.31],[.22,.1,.03]); return [.96,.32,.33]; },
  printer(p){ p.add(RB,'#d9d9d4',[0,.35,0],[.95,.6,.65],[0,0,0],.5); p.add(RB,'#3a3d42',[0,.62,-.02],[.85,.12,.5],[0,0,0],.4); p.add(BOX,'#fff',[0,.3,.45],[.5,.015,.4],[.25,0,0],.8); p.add(BOX,'#fff',[0,.85,-.25],[.5,.4,.015],[-.3,0,0],.8); p.add(SPS,'#54e06a',[.36,.5,.33],.03,[0,0,0],.1); return [.68,.33,.48]; },
  chair(p){ p.add(RB,'#23262b',[0,.42,0],[.75,.14,.7],[0,0,0],.7); p.add(RB,'#2c3036',[0,.82,-.3],[.7,.75,.12],[-.1,0,0],.7); p.add(CYL,'#9aa0a6',[0,.22,0],[.05,.3,.05],[0,0,0],.2,1); for(let i=0;i<5;i++)p.add(CYL,'#30343a',[Math.cos(i*1.26)*.17,.06,Math.sin(i*1.26)*.17],[.035,.36,.035],[Math.sin(i*1.26)*1.5,0,-Math.cos(i*1.26)*1.5],.4); return [.5,.3,.38]; },
  book(p){ p.add(RB,'#8f2036',[0,.5,0],[.75,1,.26],[0,0,0],.5); p.add(BOX,'#f3ead4',[.03,.5,0],[.74,.92,.2],[0,0,0],.9); p.add(BOX,'#e0b64a',[0,.68,.132],[.45,.1,.01],[0,0,0],.2,.9); p.add(BOX,'#e0b64a',[0,.4,.132],[.3,.05,.01],[0,0,0],.2,.9); return [.98,.14,.4]; },
  lamp(p){ p.add(CYL,'#2e6b4a',[0,.05,0],[.3,.1,.3],[0,0,0],.2,.5); p.add(CYL,'#c9a24a',[0,.4,0],[.05,.7,.05],[0,0,0],.2,.9); p.add(new THREE.CylinderGeometry(.24,.46,.42,22),'#ffe3a1',[0,.78,0],1,[0,0,0],.7); return [.98,.36,.3]; },
};
const FURC = { cow:'#f2efe9',pig:'#f1a2a4',duck:'#f7f3e8',capy:'#94683c',bunny:'#d9cdbf',frog:'#5cae3a',goat:'#e8e2d6',bee:'#f3bd24',chicken:'#fbf6ea',snail:'#c9a06b',owl:'#8b6840',rat:'#8d8a88',dog:'#c98d4a',llama:'#efe0c6',turtle:'#6f9a48',bear:'#6d4526',cat:'#e08a35',crab:'#d5432a',elephant:'#8f959c',giraffe:'#e5b352',panda:'#f6f4ef',monkey:'#6b4428',unicorn:'#fdf3fb',fish:'#ff8a2a',penguin:'#22262e',octo:'#b8508f',shark:'#6d8597',walrus:'#8a6650',croc:'#4f7a3a',lion:'#d79a42' };
function headParts(p, k, y, rnd) {
  const c = FURC[k], wet = /frog|fish|octo|shark|croc|crab|snail|walrus/.test(k), R = wet ? .22 : .92, r = .34, cy = y + .27;
  const S = (col,pos,s,rot,ro=R,me=0) => p.add(SPH,col,[pos[0],cy+pos[1],pos[2]],s,rot,ro,me), C = (col,pos,s,rot,ro=.5,me=0) => p.add(CON,col,[pos[0],cy+pos[1],pos[2]],s,rot,ro,me);
  let ex=.14, ey=.1, ez=.28, er=.1; const ears=(f)=>{f(-1);f(1)};
  if (k!=='octo'&&k!=='crab'&&k!=='goose') S(c,[0,0,0],[r,r*.95,r*.95]);
  switch(k){
    case'cow': S('#f0b6ae',[0,-.12,.27],[.2,.14,.14],undefined,.5); S('#2a2320',[.2,.12,.08],[.18,.2,.2]); ears(s=>{S(c,[s*.38,.08,0],[.14,.07,.05],[0,0,s*-.3]);C('#e6dcc0',[s*.18,.36,0],[.05,.2,.05],[0,0,-s*.5])}); ears(s=>S('#7a3f3a',[s*.07,-.1,.4],.025)); break;
    case'pig': S('#e88b90',[0,-.04,.33],[.14,.11,.09],undefined,.45); ears(s=>{S('#7c3a40',[s*.05,-.04,.41],[.025,.04,.02]);C(c,[s*.22,.3,.04],[.11,.2,.05],[.5,0,-s*.5],.9)}); break;
    case'duck':case'chicken': S('#f29a1c',[0,-.06,.37],k=='duck'?[.15,.04,.2]:[.06,.05,.13],undefined,.35); if(k=='chicken'){for(let i=0;i<3;i++)S('#d42a22',[0,.33,.1-.1*i],[.04,.1,.07],undefined,.5);S('#d42a22',[0,-.2,.32],[.05,.09,.04],undefined,.5)} break;
    case'capy': S('#7c5430',[0,-.06,.25],[.23,.2,.26]); S('#3b271a',[0,.02,.48],[.13,.08,.04],undefined,.4); ears(s=>S(c,[s*.2,.3,-.05],[.06,.07,.04])); ey=.16; er=.07; break;
    case'bunny': ears(s=>{S(c,[s*.12,.58,-.03],[.08,.34,.05],[0,0,-s*.15]);S('#f0aeb4',[s*.12,.58,.015],[.045,.27,.03],[0,0,-s*.15])}); S('#e0808c',[0,-.02,.34],[.04,.03,.03],undefined,.3); p.add(RB,'#fff',[0,cy-.17,.32],[.1,.12,.03],[0,0,0],.2); break;
    case'frog': ears(s=>S(c,[s*.18,.27,.08],.14)); S('#d9e6a0',[0,-.14,.08],[.29,.18,.27]); ex=.18;ey=.3;ez=.16;er=.12; break;
    case'goat': S('#d8cfbf',[0,-.1,.24],[.16,.16,.2]); ears(s=>{p.add(tube([[s*.12,.25,0],[s*.18,.5,-.08],[s*.22,.6,-.28],[s*.24,.5,-.42]],.045,7),'#6d5a44',[0,cy,0],1,[0,0,0],.6);S(c,[s*.4,.05,0],[.15,.05,.06],[0,0,-s*.4])}); C('#efe6d6',[0,-.38,.25],[.07,.25,.07],[Math.PI,0,0],.95); break;
    case'bee': for(const z of[-.05,-.22])p.add(CYL,'#1d1710',[0,cy,z],[.335,.09,.335],[Math.PI/2,0,0],.9); ears(s=>{p.add(CYL,'#1d1710',[s*.12,cy+.42,.05],[.015,.25,.015],[0,0,-s*.3]);S('#1d1710',[s*.16,.55,.05],.045)}); er=.13; break;
    case'snail': ears(s=>{p.add(CYL,c,[s*.13,cy+.38,.1],[.035,.32,.035],[0,0,-s*.2],.3)}); for(let i=0;i<4;i++)p.add(TOR,i%2?'#8c4f2a':'#b87644',[0,cy+.02,-.3],[.28-.07*i,.28-.07*i,.25+.1*i],[0,Math.PI/2,0],.3); ex=.17;ey=.56;ez=.12;er=.1; break;
    case'owl': ears(s=>{S('#d9c19a',[s*.14,.06,.22],[.17,.17,.1]);C(c,[s*.22,.34,.02],[.08,.2,.06],[0,0,-s*.4],.95)}); C('#e0a030',[0,-.05,.37],[.05,.14,.06],[Math.PI*.8,0,0]); er=.13; break;
    case'rat': S('#a19d9a',[0,-.07,.28],[.14,.12,.24]); S('#e88b96',[0,-.05,.52],.045,undefined,.3); ears(s=>{S(c,[s*.27,.27,-.04],[.16,.17,.03]);S('#e6a0a4',[s*.27,.27,-.01],[.12,.13,.025]);for(let i=0;i<3;i++)p.add(CYL,'#ddd',[s*.18,cy-.07+.03*i,.4],[.004,.28,.004],[0,0,1.57+.2*(i-1)])}); p.add(RB,'#fff6d8',[0,cy-.19,.42],[.07,.1,.03],[0,0,0],.3); break;
    case'dog': S('#ecd2a8',[0,-.09,.25],[.17,.14,.22]); S('#1b1512',[0,0,.45],[.06,.045,.04],undefined,.15); ears(s=>S('#8a5424',[s*.32,-.02,0],[.07,.24,.13],[0,0,s*.25])); S('#e8627a',[.03,-.24,.36],[.06,.1,.03],[.4,0,0],.3); break;
    case'llama': p.add(CYL,c,[0,cy-.05,-.02],[.2,.3,.2],[0,0,0],1); S('#e4cfa8',[0,-.08,.25],[.15,.13,.22]); ears(s=>S(c,[s*.15,.42,-.03],[.05,.18,.04],[0,0,-s*.12])); for(let i=0;i<9;i++)S('#fff2da',[Math.cos(i*2.4)*.13,.3+.02*(i%3),Math.sin(i*2.4)*.13],.1,undefined,1); S('#3b2a22',[0,-.03,.46],[.06,.03,.03]); break;
    case'turtle': S('#8ab35c',[0,-.1,.12],[.28,.18,.26],undefined,.4); S('#3e5f28',[0,.18,-.1],[.31,.2,.28],undefined,.4); break;
    case'bear':case'panda': { const d=k=='panda'?'#1e1c1c':c; S(k=='panda'?'#fff':'#c79b6b',[0,-.09,.25],[.16,.12,.16]); S('#17120f',[0,-.03,.4],[.06,.045,.04],undefined,.15); ears(s=>{S(d,[s*.25,.28,-.03],[.12,.12,.06]);if(k=='panda')S(d,[s*.14,.07,.24],[.12,.14,.08],[0,0,-s*.4])}); er=.085; break; }
    case'cat': ears(s=>{C(c,[s*.2,.36,0],[.13,.24,.07],[0,0,-s*.2],.95);C('#f0a8a8',[s*.2,.34,.03],[.08,.17,.05],[0,0,-s*.2],.8);for(let i=0;i<3;i++)p.add(CYL,'#fff',[s*.27,cy-.08+.04*i,.28],[.005,.34,.005],[0,0,1.57+.15*(i-1)])}); S('#f8e8d0',[0,-.1,.26],[.15,.1,.1]); S('#e0707c',[0,-.04,.36],[.035,.025,.025],undefined,.3); for(let i=0;i<3;i++)S('#a85a18',[(i-1)*.1,.27,.17],[.025,.03,.12],[.6,0,0]); break;
    case'crab': S(c,[0,0,0],[.42,.24,.3]); ears(s=>{p.add(CYL,c,[s*.13,cy+.28,.12],[.03,.2,.03],[0,0,0],.3);S(c,[s*.55,.2,.12],[.16,.13,.1]);C('#f3e6da',[s*.48,.38,.14],[.05,.2,.05],[0,0,s*.3],.3);C(c,[s*.64,.38,.14],[.06,.24,.05],[0,0,-s*.1],.3)}); ex=.13;ey=.4;ez=.14;er=.1; break;
    case'elephant': p.add(tube([[0,-.02,.28],[0,-.15,.48],[0,-.4,.5],[0,-.55,.6],[.02,-.5,.74]],.085,9),c,[0,cy,0],1,[0,0,0],.9); ears(s=>{S(c,[s*.45,.05,-.06],[.26,.3,.04],[0,s*.35,0]);S('#c99a9a',[s*.45,.05,-.02],[.19,.23,.03],[0,s*.35,0]);C('#fff8e6',[s*.15,-.2,.4],[.035,.28,.035],[1.9,0,0],.2)}); break;
    case'giraffe': p.add(CYL,c,[0,cy+.1,-.03],[.15,.9,.15],[0,0,0],.9); for(let i=0;i<14;i++)S('#8b5220',[Math.cos(i*2.4)*.15,-.25+i*.055,-.03+Math.sin(i*2.4)*.15],[.055,.055,.03],[0,1.57-i*2.4,0]); S(c,[0,.62,.06],[.22,.2,.24]); S('#f0d6a4',[0,.54,.28],[.13,.11,.17]); ears(s=>{p.add(CYL,c,[s*.09,cy+.88,0],[.025,.2,.025]);S('#5a3416',[s*.09,.98,0],.05);S(c,[s*.26,.7,-.02],[.1,.05,.04])}); ey=.7;ez=.24;ex=.12;er=.08; break;
    case'monkey': S('#d9a878',[0,-.02,.17],[.25,.27,.2],undefined,.6); S('#d9a878',[0,-.14,.24],[.2,.13,.16],undefined,.6); ears(s=>S('#d9a878',[s*.36,.02,0],[.1,.12,.05],undefined,.6)); ears(s=>S('#4a2a1a',[s*.04,-.07,.39],.018)); er=.085; break;
    case'unicorn': S('#f4dcec',[0,-.1,.26],[.16,.15,.22]); p.add(CON,'#ffd34a',[0,cy+.5,.12],[.06,.42,.06],[.25,0,0],.1,1); for(let i=0;i<8;i++)S(['#ff6fae','#ffb84a','#6fe08a','#5fb8ff','#b77bff'][i%5],[.05*Math.sin(i),.32-.09*i,-.2-.03*Math.sin(i)],[.12,.12,.13],undefined,.8); ears(s=>C(c,[s*.18,.36,0],[.06,.17,.04],[0,0,-s*.2],.9)); break;
    case'fish': S('#ff6a1a',[0,.36,-.08],[.04,.18,.2],undefined,.3); S('#fff',[0,0,-.02],[.345,.33,.1],undefined,.2); ears(s=>S('#ffb35a',[s*.36,-.05,-.05],[.04,.12,.16],[0,s*.5,.3],.3)); S('#f0705a',[0,-.12,.31],[.1,.06,.05],undefined,.2); ex=.2; er=.12; break;
    case'penguin': S('#fbfbf7',[0,-.04,.09],[.27,.27,.28]); C('#f29a1c',[0,-.04,.42],[.07,.22,.05],[1.57,0,0],.3); ears(s=>S('#f7c33a',[s*.29,-.05,.08],[.06,.12,.12])); break;
    case'goose': p.add(tube([[0,-.3,-.05],[0,0,.04],[0,.35,0],[0,.6,.06]],.12,9),c,[0,cy,0],1,[0,0,0],.9); S(c,[0,.66,.1],[.21,.2,.25]); C('#f08a1c',[0,.62,.42],[.09,.3,.07],[Math.PI/2,0,0],.3); S('#e8e8e2',[0,-.12,-.02],[.3,.2,.28]); ey=.74;ez=.22;ex=.11;er=.09; break;
    case'octo': S(c,[0,.12,-.03],[.4,.46,.4]); for(let i=0;i<8;i++){const a=i*.785;p.add(tube([[Math.cos(a)*.2,-.1,Math.sin(a)*.2],[Math.cos(a)*.45,-.2,Math.sin(a)*.45],[Math.cos(a+.2)*.6,-.42,Math.sin(a+.2)*.6],[Math.cos(a+.5)*.66,-.36,Math.sin(a+.5)*.66]],.06,7),c,[0,cy,0],1,[0,0,0],.2)} ey=.12;ez=.33;er=.13;ex=.16; break;
    case'shark': S(c,[0,.02,.14],[.3,.24,.42]); S('#eef2f4',[0,-.1,.12],[.27,.16,.4]); C(c,[0,.42,-.08],[.05,.32,.16],[-.4,0,0],.3); S('#5a1620',[0,-.12,.44],[.17,.07,.12]); for(let i=0;i<7;i++)C('#fff',[-.15+.05*i,-.08,.54-.06*Math.abs(i-3)*.6],[.022,.07,.02],[Math.PI,0,0],.2); ez=.36;ex=.2;er=.075; break;
    case'walrus': ears(s=>{S('#b08c72',[s*.1,-.1,.27],[.15,.12,.13],undefined,.8);C('#fff8e4',[s*.1,-.36,.33],[.045,.4,.045],[Math.PI,0,0],.2)}); S('#2a1a14',[0,0,.38],[.06,.04,.04],undefined,.2); break;
    case'croc': p.add(RB,c,[0,cy-.02,.42],[.32,.13,.62],[0,0,0],.45); p.add(RB,'#a9bd78',[0,cy-.15,.4],[.3,.08,.56],[.12,0,0],.5); for(let i=0;i<6;i++)ears(s=>C('#fff',[s*.14,-.1,.2+i*.09],[.02,.07,.02],[Math.PI,0,0],.2)); ears(s=>S(c,[s*.15,.24,.1],.12,undefined,.4)); for(let i=0;i<5;i++)C('#36592a',[0,.34-.05*i*i*.3,-.05-.07*i],[.05,.1,.05],undefined,.5); ey=.28;ez=.17;er=.09;ex=.15; break;
    case'lion': for(let i=0;i<22;i++){const a=i*.2856;S(i%2?'#8a4a1a':'#a85f22',[Math.cos(a)*.36,.02+Math.sin(a)*.36,-.08],[.14,.14,.12],undefined,1)} S('#f0d4a0',[0,-.1,.26],[.16,.12,.14]); S('#3a1d14',[0,-.02,.38],[.055,.04,.035],undefined,.2); ears(s=>S(c,[s*.24,.34,.04],[.09,.09,.05])); break;
  }
  // eyes: glossy, slightly wrong on purpose
  const wonk = rnd()<.35 ? .03 : 0, lid = rnd();
  ears(s=>{ const rr=er*(1+s*wonk*6); S('#fdfdfb',[s*ex,ey,ez],rr,undefined,.06); const px=s*ex-s*rr*.15+(wonk?s*.03:0), py=ey-(lid<.3?.02:0); S(['#5a3a1a','#2d6a9a','#3c7a3a','#7a2a2a'][(lid*4)|0],[px,py,ez+rr*.55],rr*.62,undefined,.05); S('#060606',[px,py,ez+rr*.8],rr*.42,undefined,.03); S('#fff',[px+rr*.2,py+rr*.25,ez+rr*1.12],rr*.12,undefined,.02);
    if(lid>.65) p.add(RB,'#2a1a12',[s*ex,cy+ey+rr*1.25,ez+rr*.5],[rr*2,.035,.05],[0,0,s*(lid>.82?.4:-.25)],.9); });
  if (!/duck|goose|chicken|owl|penguin|shark|croc|elephant|crab|fish|snail/.test(k)&&k!=='giraffe') S('#3a1014',[0,-.2,.29],[.09,rnd()*.05+.02,.06],undefined,.3);
  return k==='giraffe'?1.3:k==='goose'?1.2:k==='bunny'?1.1:.75;
}
const seedR = s => { let a = s*2654435761>>>0 || 1; return () => { a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
const geoCache = new Map();
function creatureGeo(id, tint) {
  const key = id + (tint||''); if (geoCache.has(key)) return geoCache.get(key);
  const d = BR[id], rnd = seedR(id+77), body = new Parts();
  const legT = (rnd()*5)|0, armT = (rnd()*5)|0, lh = d.b==='taxi'||d.b==='chair' ? .02 : [.5,.42,.36,.55,.4][legT];
  const [ny,fz,ax] = BODY[d.b](body);
  for (const o of body.l) o.m.premultiply(_m.makeTranslation(0,lh,0));
  const p = new Parts(); p.l = body.l;
  const skin = FURC[d.h], rec = /octo|crab|snail/.test(d.h) ? .3 : .85;
  const shoe = ['#e8e8ea','#d8322c','#2a62d8','#1f1f22','#36b35a','#f2b41e'][(rnd()*6)|0];
  if (lh > .1) for (const s of [-1,1]) { const x = s*.17;
    if (legT===1) { p.add(CYL,'#ef9a22',[x,lh/2+.02,0],[.03,lh,.03],[0,0,0],.5); for(const a of[-.5,0,.5])p.add(CON,'#ef9a22',[x+Math.sin(a)*.09,.03,.1],[.035,.22,.03],[1.57,0,-a],.5); }
    else if (legT===2) { p.add(CYL,skin,[x,lh/2,0],[.13,lh+.04,.13],[0,0,0],rec); p.add(SPH,skin,[x,.06,.05],[.14,.08,.18],[0,0,0],rec); }
    else { const sk = legT===3 ? '#d9a07c' : skin; p.add(new THREE.CapsuleGeometry(.07,lh-.1,4,10),sk,[x,lh/2+.06,0],1,[0,0,0],legT===3?.55:rec);
      p.add(CYL,'#f5f5f2',[x,.2,0],[.078,.1,.078],[0,0,0],.9); p.add(RB,shoe,[x,.1,.06],[.18,.14,.36],[0,0,0],.4); p.add(RB,'#fbfbfb',[x,.03,.06],[.19,.06,.38],[0,0,0],.6); for(let i=0;i<3;i++)p.add(BOX,'#fff',[x,.175,.03+i*.05],[.1,.015,.02]); } }
  const sy = lh + ny*.62;
  if (d.h!=='octo'&&d.h!=='crab') for (const s of [-1,1]) {
    if (armT===0) { p.add(SPH,skin,[s*(ax+.06),sy-.05,-.02],[.07,.26,.16],[0,0,s*.45],.95); continue; }
    if (armT===1) { p.add(SPH,skin,[s*(ax+.06),sy,0],.13,[0,0,0],rec); p.add(SPH,skin,[s*(ax+.2),sy-.12,.05],[.12,.17,.12],[0,0,s*.6],rec); p.add(SPH,skin,[s*(ax+.2),sy-.02,.26],[.09,.09,.2],[-.6,0,0],rec); p.add(SPH,skin,[s*(ax+.18),sy+.1,.4],.09,[0,0,0],rec); continue; }
    const up = armT===2 || (armT===3 && s>0); // waving
    const pts = up ? [[s*(ax-.05),sy,0],[s*(ax+.18),sy-.02,.04],[s*(ax+.3),sy+.24,.05]] : [[s*(ax-.05),sy,0],[s*(ax+.16),sy-.1,.04],[s*(ax+.18),sy-.32,.1]];
    p.add(tube(pts,.05,8),skin,[0,0,0],1,[0,0,0],rec); p.add(SPH,'#fbfbfb',pts[2],[.09,.1,.09],[0,0,0],.5); for(let i=-1;i<2;i++)p.add(SPS,'#fbfbfb',[pts[2][0]+i*.05,pts[2][1]+(up?.1:-.1),pts[2][2]],[.03,.06,.03],[0,0,0],.5);
  }
  const hh = headParts(p, d.h, lh+ny-.06, rnd);
  // extras for flavour
  const ht = lh+ny+.5, ex = rnd(); if (!/bunny|goose|giraffe|octo|unicorn|snail|crab|frog|shark|goat/.test(d.h)) {
    if (ex<.12) { p.add(CYL,'#17171a',[0,ht+.16,0],[.2,.34,.2],[0,0,0],.4); p.add(CYL,'#17171a',[0,ht,0],[.33,.03,.33],[0,0,0],.4); p.add(CYL,'#c22',[0,ht+.05,0],[.205,.06,.205],[0,0,0],.5); }
    else if (ex<.22) { p.add(SPH,'#e0342e',[0,ht-.02,-.03],[.33,.2,.33],[0,0,0],.6); p.add(RB,'#b8221e',[0,ht-.02,.32],[.34,.03,.24],[.1,0,0],.6); }
    else if (ex<.3) { p.add(CYL,'#ffcf3a',[0,ht+.04,0],[.22,.12,.22],[0,0,0],.12,1); for(let i=0;i<6;i++)p.add(CON,'#ffcf3a',[Math.cos(i*1.05)*.2,ht+.16,Math.sin(i*1.05)*.2],[.05,.14,.05],[0,0,0],.12,1); }
  }
  if (ex>.86 && !/giraffe|goose|croc|shark|snail|frog|crab/.test(d.h)) { const y=lh+ny-.06+.37; for(const s of[-1,1]) p.add(RB,'#0c0c0e',[s*.14,y,.39],[.23,.15,.04],[0,0,0],.05,.3); p.add(BOX,'#0c0c0e',[0,y+.03,.4],[.1,.03,.03]); }
  const g = p.merge(tint); g.userData.h = lh+ny+hh; geoCache.set(key,g); return g;
}
const GOOSE_PARTS=()=>{const q=new Parts();q.add(SPH,'#fafaf6',[0,.62,0],[.3,.28,.46],[0,0,0],.95).add(tube([[0,.7,.35],[0,1,.5],[0,1.3,.46],[0,1.45,.5]],.09,8),'#fafaf6',[0,0,0],1,[0,0,0],.95).add(SPH,'#fafaf6',[0,1.5,.52],[.13,.12,.16],[0,0,0],.95).add(CON,'#f08a1c',[0,1.47,.76],[.06,.24,.06],[1.57,0,0],.4).add(CON,'#fafaf6',[0,.72,-.5],[.16,.36,.08],[-1.9,0,0],.95);for(const s of[-1,1])q.add(SPS,'#0a0a0a',[s*.1,1.54,.6],.03,[0,0,0],.05).add(BOX,'#1a1a1a',[s*.1,1.6,.6],[.03,.02,.1],[.5,0,0],.8).add(SPH,'#e8e8e2',[s*.29,.66,-.05],[.06,.2,.36],[0,0,s*.2],.95).add(CYL,'#f08a1c',[s*.13,.2,0],[.025,.4,.025],[0,0,0],.5).add(SPH,'#f08a1c',[s*.13,.03,.08],[.09,.03,.13],[0,0,0],.5);return q};
