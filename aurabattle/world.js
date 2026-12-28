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
  { id: 3, sun: [-.3, .3, -1], key: 0xff7a3a, keyI: 3, fill: 0xff4a20, fillI: 1.4, amb: 0x6a3a34, ambI: 1.3, fog: 0x3a120c, fogD: .004, env: 1, exp: 1.05 },
  { id: 4, sun: [.45, .5, -1], key: 0xfff0d0, keyI: 2.7, fill: 0xa8c8ff, fillI: 1.3, amb: 0xa8c4e8, ambI: 1.1, fog: 0xb8d0ea, fogD: .0015, env: .7, exp: .74 },
  { id: 5, sun: [-.4, .45, -1], key: 0xb8a0ff, keyI: 2.5, fill: 0x3ac8ff, fillI: 1.5, amb: 0x4a3a7a, ambI: 1.5, fog: 0x0a0618, fogD: .002, env: 1.3, exp: 1.15 },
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
 }else if(mode==3){
  c=mix(vec3(.42,.09,.035),vec3(.018,.008,.012),pow(clamp(y,0.,1.),.4));float f=fbm(cp*1.1+2.),g=fbm(cp*2.3+f*2.);float cl=smoothstep(.36,.8,f*.6+g*.5);c=mix(c,mix(vec3(.05,.022,.022),vec3(.75,.16,.05),pow(1.-clamp(y,0.,1.),3.)*g*1.3),cl*.9);
  vec3 vd=normalize(vec3(-.27,.27,-1.));float q=max(dot(d,vd),0.);c+=vec3(2.2,.5,.08)*(pow(q,60.)*.55+pow(q,9.)*.16)*(.5+g);
 }else if(mode==4){
  c=mix(vec3(.60,.76,.96),vec3(.07,.24,.66),pow(clamp(y,0.,1.),.55));float f=fbm(cp*.8+5.),g=fbm(cp*1.9+f*1.6);float cl=smoothstep(.45,.72,f*.55+g*.5)*smoothstep(-.02,.14,y);float g2=fbm((cp+normalize(sun).xz*.25)*1.9+f*1.6);c=mix(c,mix(vec3(.62,.68,.80),vec3(1.5,1.42,1.3),clamp(.55+(g-g2)*3.2,0.,1.)),cl);c+=vec3(1.,.9,.7)*(smoothstep(.9988,.9994,s)*8.+pow(s,200.)*.9+pow(s,14.)*.22);
  if(y<.03){vec2 q=d.xz/(max(-y,0.)+.06);float a=fbm(q*1.1),b=fbm(q*2.7+a*2.),b2=fbm((q+vec2(.12,.12))*2.7+a*2.);vec3 cs=mix(vec3(.58,.68,.84),vec3(1.35,1.3,1.22),clamp(.5+(b-b2)*4.+b*.3,0.,1.));c=mix(c,cs,smoothstep(.03,-.05,y));}
 }else if(mode==5){
  float f=fbm(d.xy*2.4+d.z*1.7),g=fbm(d.zy*3.6+f*2.6),h=fbm(d.xz*2.+g*1.5);c=vec3(.006,.004,.018)+vec3(.55,.10,.75)*pow(smoothstep(.42,.86,f*.5+g*.6),2.)*1.1+vec3(.05,.35,.75)*pow(smoothstep(.45,.9,h*.6+f*.5),2.);
  vec2 sp=vec2(ph*130.,th*130.);vec2 id=floor(sp);float r=h1(id);vec2 o=fract(sp)-.5-(vec2(h1(id+7.),h1(id+13.))-.5)*.6;c+=smoothstep(.12,.0,length(o*vec2(max(sin(th),.2),1.)))*step(.86,r)*vec3(.9,.92,1.)*pow(r,20.)*3.4;
  vec3 pd=normalize(vec3(-.42,.36,-1.)),px=normalize(cross(vec3(0.,1.,0.),pd)),py=cross(pd,px);vec2 pl=vec2(dot(d,px),dot(d,py))/max(dot(d,pd),.001);pl/=.34;float pr=length(pl);vec2 rg=mat2(.94,-.34,.34,.94)*pl;float rr=length(rg*vec2(1.,3.6));float ringA=smoothstep(1.32,1.38,rr)*smoothstep(2.05,1.98,rr)*(.35+.65*vn(vec2(rr*26.,1.)))*step(0.,dot(d,pd));bool fr=rg.y<0.;
  vec3 rc=vec3(1.1,.75,1.25)*ringA;if(!fr)c=mix(c,rc,ringA*.8);if(pr<1.&&dot(d,pd)>0.){vec3 N=vec3(pl,sqrt(max(0.,1.-pr*pr)));float l=max(dot(N,normalize(vec3(.7,.5,.45))),0.);float bn=fbm(vec2(rg.y*7.+fbm(rg*3.)*1.2,rg.x*.8));c=mix(vec3(.22,.08,.42),vec3(1.05,.55,.75),bn)*(l*1.5+.02)+vec3(.4,.3,1.)*pow(pr,8.)*l*1.4;}if(fr)c=mix(c,rc,ringA*.85);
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
 if(y<0.&&mode<4)c*=mix(1.,.25,smoothstep(0.,-.25,y));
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
 float det=exp(-dist*.05);float wet,rough;vec3 em=vec3(0.);vec3 alb;vec2 n;float n1=fbm(p*.7);
 if(mode==0){float g=fbm(p*7.);wet=smoothstep(.40,.56,n1+.06*g);
  alb=vec3(.050,.052,.058)*(.6+.8*g);
  vec2 q=abs(fract(p/3.2)-.5);float seam=smoothstep(.492,.5,max(q.x,q.y));alb*=1.-.7*seam;wet=max(wet,seam*.6);
  n=(vec2(vn(p*22.),vn(p*22.+9.))-.5)*mix(.09,.006,wet)+rip(p)*.035*wet*det;rough=mix(1.,.12,wet);
 }else if(mode==1){float ck=smoothstep(.05,.0,cell(p*.42+n1*.5))+.5*smoothstep(.03,.0,cell(p*1.3+n1));float sn=smoothstep(.50,.66,fbm(p*.45+9.));
  alb=mix(vec3(.018,.05,.07)+ck*vec3(.12,.19,.21)*det,vec3(.42,.5,.58),sn*.8);wet=mix(.95,.0,sn);
  n=(vec2(vn(p*9.),vn(p*9.+5.))-.5)*.02;rough=.25+sn;
 }else if(mode==3){float ce=cell(p*.36+n1*.7);float lv=smoothstep(.075,.015,ce)*smoothstep(3.,7.,length(p)+n1*4.)+.45*smoothstep(.03,.0,ce);float g=fbm(p*5.);alb=vec3(.045,.036,.036)*(.5+1.2*g);wet=.35*(1.-lv);n=(vec2(vn(p*16.),vn(p*16.+5.))-.5)*.05;rough=.8;em=vec3(3.4,.62,.06)*lv*(.55+.8*fbm(p*1.6+time*.25));
 }else if(mode==4){vec2 q=abs(fract(p/2.4)-.5);float seam=smoothstep(.488,.494,max(q.x,q.y));float r=length(p),rg=smoothstep(.06,.03,abs(r-4.6))+smoothstep(.05,.02,abs(r-5.1))+smoothstep(.04,.02,abs(r-1.5));float a=atan(p.y,p.x);float st=step(r,4.5)*step(1.6,r)*smoothstep(.10,.06,abs(fract(a*1.9099)-.5)*r*.33-(4.5-r)*.05);float ve=pow(1.-abs(fbm(p*1.1+fbm(p*2.)*1.5)-.5)*2.,9.);vec3 t=mix(vec3(.62,.58,.52),vec3(.50,.44,.40),h1(floor(p/2.4)));alb=t*(1.-.35*ve);float gd=clamp(seam+rg+st,0.,1.);alb=mix(alb,vec3(.85,.5,.12),gd);wet=.55;rough=mix(.1,.35,gd);n=(vec2(vn(p*6.),vn(p*6.+5.))-.5)*.004;
 }else if(mode==5){vec2 q=p*.72;vec2 s2=vec2(1.,1.732);vec2 a=mod(q,s2)-s2*.5,b=mod(q-s2*.5,s2)-s2*.5;vec2 h=dot(a,a)<dot(b,b)?a:b;vec2 id=q-h;vec2 ah=abs(h);float hx=max(dot(ah,normalize(s2)),ah.x);float ln=smoothstep(.465,.495,hx);float pu=.5+.5*sin(time*1.6-length(id)*.9);alb=vec3(.02,.02,.035);wet=.9;rough=.08;n=vec2(0.);em=mix(vec3(.12,.75,1.6),vec3(1.1,.2,1.7),h1(id))*(ln*(.35+1.1*pu)+.05*pu*step(.72,h1(id+3.)));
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
 c+=gl*.05*sh+em*mix(1.,.35,wet*.0);
 if(mode!=0&&mode<4)c=mix(c,fogC,(1.-exp(-dist*.004))*.5);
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
      const g = new T.Group(); [this.city, this.snow, this.salt, this.volcano, this.temple, this.cosmos][i].call(this, g); this.scene.add(g);
      this.cache[i] = { map, env, g };
    }
    this.cache.forEach((c, k) => c && (c.g.visible = k === i));
    const c = this.cache[i]; this.dome.material.map = c.map; this.dome.material.needsUpdate = true; this.scene.environment = c.env;
    this.key.color.set(a.key); this.key.intensity = a.keyI; this.key.position.set(...a.sun).multiplyScalar(50); this.key.position.y = Math.max(this.key.position.y, 12);
    this.fill.color.set(a.fill); this.fill.intensity = a.fillI; this.fill.position.set(-6, 3, 2);
    this.hemi.color.set(a.amb); this.hemi.intensity = a.ambI;
    this.scene.fog.color.set(a.fog); this.scene.fog.density = a.fogD;
    this.floor.scale.setScalar(i > 3 ? 30 : i ? 1700 : 30); this.u.mode.value = i; this.u.keyC.value.set(a.key).multiplyScalar(a.keyI * .4); this.u.fogC.value.set(a.fog);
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
  /* ---------- three more places ---------- */
  rock3(r, s, d = 3, k = .5) { const G = new T.IcosahedronGeometry(r, d), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / r, y = P.getY(i) / r, z = P.getZ(i) / r, q = 1 + k * (ridge(x * 1.3 + s + y, z * 1.3 + s - y * .7) - .45); P.setXYZ(i, x * r * q, y * r * q, z * r * q); } G.computeVertexNormals(); return G; }
  volcano(g) {
    this.mountains(g, 105, false, 5.1); const R = rng(9), mat = this.std({ color: 0x1d1819, roughness: .95 }), glow = new T.MeshBasicMaterial({ color: new T.Color(4, .8, .1) });
    const lavaM = new T.ShaderMaterial({ uniforms: { time: this.tm ??= { value: 0 } }, side: T.DoubleSide, vertexShader: 'varying vec3 p;varying vec3 w;void main(){p=position;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: NOISE + `varying vec3 p,w;uniform float time;void main(){float a=atan(p.z,p.x);float n=fbm(vec2(a*5.,p.y*.09)),f=fbm(vec2(a*9.+n*3.,p.y*.16+time*.12));float l=smoothstep(.17,.0,abs(sin(a*2.5+n*4.+p.y*.02)))*smoothstep(-34.,10.,p.y);l=max(l,smoothstep(38.,46.,p.y));vec3 c=mix(vec3(.035,.022,.022)*(.5+1.4*n),vec3(3.2,.55,.05)*(.25+1.5*f),l);float d=length(w-cameraPosition);c=mix(c,vec3(.22,.05,.03),1.-exp(-d*.0024));gl_FragColor=vec4(c,1.);}` });
    const v = new T.CylinderGeometry(14, 110, 92, 90, 30, true), P = v.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = P.getY(i), a = Math.atan2(z, x), q = 1 + .12 * Math.sin(a * 7 + y * .05) + .07 * Math.sin(a * 17) - .22 * Math.sin((y / 92 + .5) * 3.14); P.setX(i, x * q); P.setZ(i, z * q); } const vm = new T.Mesh(v, lavaM); vm.position.set(-70, 40, -260); g.add(vm);
    for (let i = 0; i < 34; i++) { const a = R() * 6.28, r = 9.5 + R() * 34, h = 1 + R() * R() * 7, b = new T.Mesh(this.rock3(1, i, 2, .7), mat); b.position.set(Math.sin(a) * r, h * .15, -Math.cos(a) * r); if (r < 15 && b.position.z > 0) b.position.z += 9; b.scale.set(.7 + R() * 1.6, h, .7 + R() * 1.6); b.rotation.set(R() * .3, R() * 6, R() * .3); g.add(b); }
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * .32, r = 17 + (i % 3) * 5, b = new T.Mesh(new T.CylinderGeometry(.9, 1.5, .5, 7), mat); b.position.set(Math.sin(a) * r, .15, -Math.cos(a) * r); const l = new T.Mesh(new T.CircleGeometry(.75, 7).rotateX(-Math.PI / 2), glow); l.position.copy(b.position).y += .27; g.add(b, l); }
    g.add(this.fall(1100, false, 2));
  }
  temple(g) {
    const R = rng(21), mar = this.std({ color: 0xe9e2d4, roughness: .38 }), gold = this.std({ color: 0xffc04a, metalness: 1, roughness: .2 }), rk = this.std({ color: 0x8a7a68, roughness: .95 }), gr = this.std({ color: 0x4f8a3a, roughness: 1 }), fire = new T.MeshBasicMaterial({ color: new T.Color(5, 1.8, .3), transparent: true, opacity: .9 });
    const flut = new T.CylinderGeometry(.62, .72, 7, 48, 12), P = flut.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), q = 1 - .055 * Math.pow(Math.abs(Math.sin(a * 10)), .7) * (Math.abs(P.getY(i)) < 3.4 ? 1 : 0); P.setX(i, x * q); P.setZ(i, z * q); } flut.computeVertexNormals();
    const col = (x, z, h = 1) => { const c = new T.Group(), m = (G, mt, y) => { const o = new T.Mesh(G, mt); o.position.y = y; c.add(o); return o; }; m(new T.BoxGeometry(2, .4, 2), mar, .2); m(new T.TorusGeometry(.78, .14, 12, 40).rotateX(Math.PI / 2), gold, .5); m(flut, mar, .5 + 3.5 * h).scale.y = h; m(new T.TorusGeometry(.66, .12, 12, 40).rotateX(Math.PI / 2), gold, .5 + 7 * h); m(new T.CylinderGeometry(1.05, .66, .5, 40), mar, .8 + 7 * h); m(new T.BoxGeometry(2.1, .35, 2.1), mar, 1.2 + 7 * h); c.position.set(x, 0, z); g.add(c); return c; };
    for (const x of [-9, -5.2, 5.2, 9]) col(x, -12); for (const z of [-7.5, -2.5, 2.5]) for (const x of [-12.4, 12.4]) col(x, z, z === 2.5 ? .55 : 1);
    const b = (w, h, d, x, y, z, m) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; }; b(6.4, .8, 2, -7.1, 8.75, -12, mar); b(6.4, .8, 2, 7.1, 8.75, -12, mar); b(6.6, .14, 2.15, -7.1, 8.35, -12, gold); b(6.6, .14, 2.15, 7.1, 8.35, -12, gold); b(30.4, .5, 30.4, 0, -.27, 0, mar); b(31, .3, 31, 0, -.6, 0, gold);
    const arch = new T.Mesh(new T.TorusGeometry(4.1, .42, 16, 60, Math.PI), mar); arch.position.set(0, 8.4, -12); g.add(arch); const sun = new T.Mesh(new T.TorusGeometry(1.5, .13, 14, 60), gold); sun.position.set(0, 11, -12); g.add(sun); for (let i = 0; i < 12; i++) { const r = new T.Mesh(new T.ConeGeometry(.16, .9, 8), gold), a = i / 12 * 6.283; r.position.set(Math.cos(a) * 2.1, 11 + Math.sin(a) * 2.1, -12); r.rotation.z = a - Math.PI / 2; g.add(r); }
    for (const [x, z] of [[-6.8, -8.6], [6.8, -8.6]]) { const p = [[0, 0], [.7, 0], [.62, .12], [.16, .3], [.14, 1.1], [.55, 1.45], [.62, 1.6], [.5, 1.55], [0, 1.4]].map(q => new T.Vector2(...q)), o = new T.Mesh(new T.LatheGeometry(p, 32), gold); o.position.set(x, 0, z); g.add(o); for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.ConeGeometry(.34 - i * .09, 1.1 + i * .25, 14, 1, true), fire); f.position.set(x, 2.05 + i * .1, z); f.fl = i; g.add(f); (this.fires ??= []).push(f); } const l = new T.PointLight(0xff8a30, 14, 12, 1.6); l.position.set(x, 2.4, z + .6); g.add(l); }
    const isl = (x, y, z, s) => { const o = new T.Group(), k = new T.Mesh(this.rock3(1, x, 4, .7), rk); k.scale.set(s, s * 1.15, s); k.position.y = -s * .75; const t = new T.Mesh(this.rock3(1, z, 4, .3), gr); t.scale.set(s * 1.02, s * .28, s * 1.02); o.add(k, t); for (let i = 0; i < 7; i++) { const a = R() * 6.28, r = R() * s * .7, h = s * (.25 + R() * .2), tr = new T.Mesh(new T.CylinderGeometry(h * .06, h * .1, h, 7), rk), lf = new T.Mesh(this.rock3(1, i + x, 2, .5), gr); tr.position.set(Math.cos(a) * r, s * .2 + h / 2, Math.sin(a) * r); lf.scale.setScalar(h * .55); lf.position.copy(tr.position).y += h * .7; o.add(tr, lf); } o.position.set(x, y, z); o.y0 = y; g.add(o); (this.isles ??= []).push(o); };
    isl(-38, 6, -62, 9); isl(34, 14, -80, 13); isl(62, -6, -54, 8); isl(-78, 20, -110, 16); isl(8, 26, -150, 18); isl(-30, -10, -40, 5);
  }
  cosmos(g) {
    const R = rng(33), met = this.std({ color: 0x20242e, roughness: .3, metalness: .9 }), rk = this.std({ color: 0x4a4658, roughness: .9 }), em = c => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(2.6) }), cr = c => this.std({ color: c, emissive: c, emissiveIntensity: 1.1, roughness: .1, metalness: .2, flatShading: true });
    for (let i = 0; i < 14; i++) { const a = -2.3 + i / 13 * 4.6, x = Math.sin(a) * 13.4, z = -Math.cos(a) * 13.4, h = 1.4 + Math.abs(Math.sin(i * 1.9)) * 4.5, p = new T.Mesh(new T.CylinderGeometry(.75, .95, h, 6), met), e = new T.Mesh(new T.CylinderGeometry(.79, .79, .07, 6), em(i % 2 ? '#3ad8ff' : '#b04aff')); p.position.set(x, h / 2, z); e.position.set(x, h * .82, z); g.add(p, e); if (i % 2 === 0) { const c = new T.Mesh(new T.OctahedronGeometry(.42), cr(i % 4 ? 0x3ad8ff : 0xc04aff)); c.scale.y = 1.7; c.position.set(x, h + 1.1, z); c.y0 = h + 1.1; g.add(c); (this.isles ??= []).push(c); } }
    const hex = new T.Mesh(new T.TorusGeometry(16.2, .16, 10, 6), em('#7a5aff')); hex.rotation.x = Math.PI / 2; hex.position.y = -.05; g.add(hex); const base = new T.Mesh(new T.CylinderGeometry(21, 9, 5, 6), met); base.position.y = -2.62; g.add(base);
    for (let i = 0; i < 60; i++) { const a = R() * 6.28, r = 26 + R() * 130, s = .4 + R() * R() * 5, b = new T.Mesh(this.rock3(1, i, 2, .8), rk); b.position.set(Math.sin(a) * r, -12 + R() * 42, -Math.cos(a) * r); b.scale.setScalar(s); b.y0 = b.position.y; b.sp = R() - .5; g.add(b); (this.isles ??= []).push(b); }
    const gate = new T.Group(); for (const [r, w, c] of [[4.6, .2, '#3ad8ff'], [5.1, .08, '#b04aff'], [4.1, .06, '#ffffff']]) gate.add(new T.Mesh(new T.TorusGeometry(r, w, 12, 90), em(c))); gate.position.set(0, 5.2, -15); g.add(gate); this.gate = gate; g.add(this.fall(700, false, 3));
  }
  fall(n, rain, em) {
    const p = [], e = [], k = rain ? 2 : 1; for (let i = 0; i < n; i++) { const x = Math.random() * 26 - 13, y = Math.random() * 14, z = Math.random() * 26 - 13, s = Math.random(); for (let j = 0; j < k; j++) { p.push(x, y, z); e.push(j, s); } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('e', new T.Float32BufferAttribute(e, 2));
    const M = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 } },
      vertexShader: rain ? `attribute vec2 e;uniform float time;varying float a;void main(){vec3 p=position;p.y=mod(p.y-time*(15.+e.y*5.),14.)+e.x*.42;p.x+=p.y*.07;a=.26*e.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`
        : `attribute vec2 e;uniform float time;varying float a;void main(){vec3 p=position;p.y=mod(p.y-time*(.6+e.y*.6),9.);p.x=mod(p.x+13.+time*.9+sin(time+e.y*30.)*.5,26.)-13.;p.z+=sin(time*.7+e.y*50.)*.5;vec4 v=viewMatrix*vec4(p,1.);a=.75;gl_PointSize=min((22.+22.*e.y)/-v.z,14.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: rain ? `varying float a;void main(){gl_FragColor=vec4(.6,.7,.85,a);}` : `varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.8,.9,1.,a*smoothstep(.5,.1,d));}` });
    if (em) { M.fragmentShader = `varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(${em === 2 ? '2.2,.7,.12' : '.6,.5,1.6'},a*smoothstep(.5,.05,d));}`; if (em === 2) M.vertexShader = M.vertexShader.replace('p.y-time*(.6+e.y*.6),9.', 'p.y+time*(.8+e.y*1.4),9.').replace('(22.+22.*e.y)/-v.z,14.', '(9.+16.*e.y)/-v.z,9.'); }
    const o = rain ? new T.LineSegments(G, M) : new T.Points(G, M); o.frustumCulled = false; (this.falls ??= []).push(M); return o;
  }
  update(dt) { this.time += dt; const t = this.time; if (this.tm) this.tm.value = t; if (this.gate) { this.gate.rotation.z = t * .2; this.gate.children[1].rotation.x = t * .6; } this.fires?.forEach((f, i) => f.scale.set(1 + .15 * Math.sin(t * 11 + i), 1 + .25 * Math.sin(t * 9 + i * 2), 1)); this.isles?.forEach((o, i) => { o.position.y = o.y0 + Math.sin(t * .5 + i) * (o.y0 > 8 || o.y0 < 0 ? .8 : .18); if (o.sp) o.rotation.set(t * o.sp * .3, t * o.sp * .4, 0); else if (o.isMesh) o.rotation.y = t; }); this.u.time.value = this.time; this.falls?.forEach(m => m.uniforms.time.value = this.time); }
}
