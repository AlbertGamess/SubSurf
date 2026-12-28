// Game Mash: the game itself. The player stays near z=0 and the world comes towards them.
'use strict';{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=GAMES.length,ix=id=>GAMES.findIndex(g=>g.id==id);
const TX={en:{tag:N+' games in one!',album:'My friends',go:'Play',tipT:'Drag to fly',tipM:'Move to fly',over:'OUCH!',again:'Try again',menu:'Menu',win:'YOU WIN!',more:'Play again',joins:'New friend!',boss:'BOSS!',paused:'PAUSE',cont:'Go on'},
 es:{tag:'¡'+N+' juegos en uno!',album:'Mis amigos',go:'Jugar',tipT:'Arrastra para volar',tipM:'Mueve para volar',over:'¡AY!',again:'Otra vez',menu:'Menú',win:'¡GANASTE!',more:'Jugar otra vez',joins:'¡Nuevo amigo!',boss:'¡JEFE!',paused:'PAUSA',cont:'Seguir'}};
let save={pals:[],best:0,lang:0};try{Object.assign(save,JSON.parse(localStorage.getItem('gamemash')||'{}'))}catch(e){}
save.lang=gameLang==='es'?1:0;if(save.open){save.pals=['badger','cows','pianocat','cleanroom','pupis'].slice(0,save.open);delete save.open}save.pals=save.pals.filter(i=>ix(i)>=0);
const keep=()=>{try{localStorage.setItem('gamemash',JSON.stringify(save))}catch(e){}};
const tx=k=>TX[save.lang?'es':'en'][k];

// ---------- renderer ----------
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){$('tag').textContent='This device cannot show 3D games. / Este dispositivo no puede mostrar juegos en 3D.';throw e}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.info.autoReset=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.3,900);scene.fog=new THREE.Fog(0xffffff,90,390);
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,.2),sun=new THREE.DirectionalLight(0xffffff,1),back=new THREE.DirectionalLight(0xffffff,.4);sun.castShadow=true;sun.position.set(-20,34,20);sun.target.position.set(0,0,-24);back.position.set(12,16,-40);
Object.assign(sun.shadow.camera,{left:-46,right:46,top:44,bottom:-34,near:1,far:130});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=3;scene.add(hemi,sun,sun.target,back);
let W=1,H=1,limX=7,dist=11,q=matchMedia('(pointer:coarse)').matches?1:2,rt=null,bloom=null;
const HF=R.capabilities.isWebGL2&&(R.getContext().getExtension('EXT_color_buffer_float')||R.getContext().getExtension('EXT_color_buffer_half_float'))?THREE.HalfFloatType:THREE.UnsignedByteType;
// The last step: film colours, soft edges, speed blur.
const fin=new THREE.ShaderMaterial({uniforms:{t:{value:null},ex:{value:1},bl:{value:0},tm:{value:0},hu:{value:0},sat:{value:1}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D t;uniform float ex,bl,tm,hu,sat;varying vec2 v;
 void main(){vec2 c=v-vec2(.5,.52);vec3 k=texture2D(t,v).rgb;if(bl>.01){for(int i=1;i<7;i++)k+=texture2D(t,v-c*bl*.035*float(i)).rgb;k/=7.;}
  if(hu>.01){k.r=texture2D(t,v+c*hu*.02).r;k.b=texture2D(t,v-c*hu*.02).b;}
  k*=ex;k=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*k;vec3 a=k*(k+.0245786)-.000090537,b=k*(.983729*k+.4329510)+.238081;k=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b);
  float l=dot(k,vec3(.3,.6,.1));k=mix(vec3(l),k,sat);k=pow(clamp(k,0.,1.),vec3(1./2.2));k=mix(k,k*k*(3.-2.*k),.42);k*=1.-dot(c,c)*.62;
  k+=(fract(sin(dot(v*917.+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(k,1.);}`});
const fScene=new THREE.Scene(),fCam=new THREE.Camera();{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),fin);m.frustumCulled=false;fScene.add(m)}
function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,[.9,1.4,1.75][q]);R.setPixelRatio(d);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
  limX=clamp(cam.aspect*6.2,3.7,8);dist=clamp((limX+1.1)/(.6*cam.aspect),10.5,17);
  const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:HF};if(rt)rt.dispose();rt=R.capabilities.isWebGL2&&q>0?new THREE.WebGLMultisampleRenderTarget(W*d|0,H*d|0,o):new THREE.WebGLRenderTarget(W*d|0,H*d|0,o);
  bloom=null;if(q>0&&THREE.UnrealBloomPass){bloom=new THREE.UnrealBloomPass(new THREE.Vector2(W*d/2,H*d/2),.34,.62,1.05);for(const x of[bloom.renderTargetBright,...bloom.renderTargetsHorizontal,...bloom.renderTargetsVertical])x.texture.type=HF}
  QUAL=q;sun.shadow.mapSize.setScalar(q>1?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.castShadow=q>0;scene.traverse(m=>{if(m.userData.shell)m.visible=q>1||(q==1&&m.userData.shell%2==1)})}
addEventListener('resize',size);
function show(){fin.uniforms.t.value=rt.texture;R.setRenderTarget(rt);R.render(scene,cam);if(bloom)bloom.render(R,null,rt,0,false);R.setRenderTarget(null);R.render(fScene,fCam)}

// ---------- sky ----------
const skyU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},s:{value:new THREE.Vector4()},sc:{value:new THREE.Color()},st:{value:0},t:TIME,n:{value:0},cv:{value:.5},uN:{value:noiseT}};
const skyM=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 a,b,c,sc;uniform vec4 s;uniform float st,t,n,cv;uniform sampler2D uN;varying vec3 v;
 float f(vec2 p){return texture2D(uN,p).r*.62+texture2D(uN,p*3.1+.3).b*.28+texture2D(uN,p*9.7).b*.1;}
 void main(){vec3 d=normalize(v);float y=d.y;vec3 sd=normalize(vec3(s.xy,-1.));float m=max(dot(d,sd),0.);
  vec3 k=mix(c,b,smoothstep(-.02,.26,y));k=mix(k,a,smoothstep(.16,.8,y));k=mix(k,k*.6+sc*.6,pow(m,14.)*.4*(1.-n*.5));k+=sc*pow(m,90.)*.5;
  vec2 g=vec2(atan(d.x,-d.z)*60.,y*60.),i=floor(g);vec4 h=texture2D(uN,i*.0137+.002);vec2 o=vec2(h.g,h.b)-.5;float tw=.6+.4*sin(t*2.+h.r*90.);k+=step(.66,h.g)*smoothstep(.13,.0,length(fract(g)-.5-o*.5))*st*smoothstep(.06,.35,y)*tw*1.6;
  float R=s.z*.36;vec2 q=(d-sd*dot(d,sd)).xy;float r=length(d-sd);if(n>.5){float e=smoothstep(R,R*.96,r);float cr=texture2D(uN,q*2.6/s.z*.1+.4).r;k=mix(k,sc*(1.1+cr*1.1),e);k+=sc*exp(-r*6.)*.28;}else k+=sc*smoothstep(R*.8,R*.5,r)*9.;
  if(y>.012){vec2 p=d.xz/(y+.13);p+=vec2(t*.004,t*.0025);float x=f(p*.062),l=f(p*.062+sd.xz*vec2(.012,-.012)*-1.),e=smoothstep(.62-cv*.24,.92-cv*.2,x)*smoothstep(.012,.16,y);float li=clamp((x-l)*5.+.55,0.,1.);
   vec3 w=mix(mix(a,c,.5)*(.42+.2*(1.-n)),mix(sc,c,.25)*(n>.5?.5:1.35),li);w+=sc*pow(m,16.)*(1.-e)*.8;k=mix(k,w,e*.92);}
  k=mix(k,c*.9,smoothstep(.0,-.12,y));gl_FragColor=vec4(max(k,0.),1.);
  #include <encodings_fragment>
 }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),skyM);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const pm=new THREE.PMREMGenerator(R),envS=new THREE.Scene(),envG=new THREE.Mesh(new THREE.CircleGeometry(500,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial());envG.position.y=-9;{const e=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),skyM);envS.add(e,envG)}let envT=null;
function relight(o){const L=(u,h,x=1)=>{u.value.set(h).convertSRGBToLinear();const l=u.value.r*.3+u.value.g*.6+u.value.b*.1;u.value.lerp(new THREE.Color(l,l,l),.1).multiplyScalar(x)};const n=o.night?1:0;
  L(skyU.a,o.sky[0],n?.55:.95);L(skyU.b,o.sky[1],n?.62:1);L(skyU.c,o.sky[2],n?.6:1.05);L(skyU.sc,o.sun[3],1);skyU.s.value.set(o.sun[0],o.sun[1]*.8,o.sun[2],0);skyU.st.value=n?1.3:0;skyU.n.value=n;skyU.cv.value=o.cloud||(n?.42:.62);
  const f=skyU.c.value;scene.fog.color.copy(f).multiplyScalar(.92);const g=(o.gk||[])[1],gc=new THREE.Color(NATURAL[g]||0x6a6660).convertSRGBToLinear();envG.material.color.copy(gc).multiplyScalar(n?.35:.8);
  const e=pm.fromScene(envS,.02,.1,1000);if(envT)envT.dispose();envT=e;scene.environment=e.texture;
  sun.color.copy(skyU.sc.value).lerp(new THREE.Color(n?0xb8c8ff:0xfff1dc),.5);sun.intensity=n?.85:1.25;back.color.copy(skyU.b.value).multiplyScalar(1.6);back.intensity=n?.75:.45;hemi.color.copy(skyU.b.value).lerp(new THREE.Color(1,1,1),.4);hemi.groundColor.copy(gc);hemi.intensity=n?.42:.16;fin.uniforms.ex.value=n?1.25:1.12-.4*(f.r*.3+f.g*.6+f.b*.1)-(/tile/.test((o.gk||[]).join())?.12:0);fin.uniforms.sat.value=n?1.12:1.24}

// ---------- grass: thousands of real blades that move in the wind ----------
const NG=5200,grass=(()=>{const P=[],N=[],I=[];for(let b=0;b<6;b++){const a=b*1.05,cx=Math.cos(a)*.22,cz=Math.sin(a)*.22,h=.75+(b%3)*.28,w=.055,dx=Math.sin(a)*w,dz=-Math.cos(a)*w,lx=Math.cos(a)*.22*h,lz=Math.sin(a)*.22*h,o=P.length/3;P.push(cx-dx,0,cz-dz,cx+dx,0,cz+dz,cx-dx*.6+lx*.35,h*.6,cz-dz*.6+lz*.35,cx+dx*.6+lx*.35,h*.6,cz+dz*.6+lz*.35,cx+lx,h,cz+lz);for(let i=0;i<5;i++)N.push(cx*1.2,1,cz*1.2+.4);I.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+4)}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);const O=new Float32Array(NG*4);for(let i=0;i<NG;i++){const s=i%2?1:-1,u=Math.random();O[i*4]=s*(8.9+u*u*30);O[i*4+1]=Math.random()*130;O[i*4+2]=.6+Math.random()*.9;O[i*4+3]=Math.random()*6.28}g.setAttribute('o',new THREE.InstancedBufferAttribute(O,4));g.instanceCount=NG;
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.75,side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB:BEND,uT:TIME,uS:SCROLL,uN:{value:noiseT}});s.vertexShader='attribute vec4 o;uniform vec2 uB;uniform float uT,uS;uniform sampler2D uN;varying vec3 gc;\n'+s.vertexShader.replace('#include <begin_vertex>',`float cs=cos(o.w),sn=sin(o.w);vec3 transformed=vec3(position.x*cs-position.z*sn,position.y,position.x*sn+position.z*cs)*o.z;float hh=position.y;float z=mod(o.y+uS,130.)-118.;float wi=texture2D(uN,vec2(o.x,z-uS)*.012+uT*.03).r-.4;transformed.x+=(wi*1.5+sin(uT*3.+o.w+o.x)*.08)*hh*hh*o.z;transformed+=vec3(o.x,0.,z);
   vec4 cn=texture2D(uN,vec2(o.x,z-uS)*.02);gc=mix(vec3(.035,.07,.012),mix(vec3(.16,.25,.04),vec3(.36,.33,.09),cn.r*cn.r*1.4),clamp(hh*1.05,0.,1.));`).replace('#include <project_vertex>',BENDV);
   s.fragmentShader='varying vec3 gc;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=gc;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  const x=new THREE.Mesh(g,m);x.frustumCulled=false;x.receiveShadow=true;scene.add(x);return x})();

// ---------- worlds ----------
const chunks=[];let world=-1;const wcache={},junk=o=>o.traverse(m=>m.geometry&&m.geometry.dispose());
function buildWorld(w){if(!wcache[w]){const o=GAMES[w].w,mk=f=>{const b=new Bld();KIND='carpaint';DET=1.4;f(b);DET=1;KIND='plastic';b.M=null;return b};wcache[w]={ch:[0,1].map(()=>mk(b=>{DET=1;KIND='paint';o.deco(b)}).done()),mini:mk(b=>o.mini(b)).done(),big:mk(b=>o.big(b)).done(),obs:mk(b=>o.obs(b)).done()}}return wcache[w]}
function setWorld(w){
  const o=GAMES[w].w;if(w!==world){chunks.splice(0).forEach(c=>scene.remove(c));const k=buildWorld(w);for(let i=0;i<4;i++){const c=i<2?k.ch[i]:k.ch[i-2].clone();c.position.z=20-i*LEN;scene.add(c);c.traverse(m=>{m.frustumCulled=false});chunks.push(c)}world=w;for(const k in wcache)if(+k!=w){const v=wcache[k];v.ch.concat(v.mini,v.big,v.obs).forEach(junk);delete wcache[k]}}
  relight(o);grass.visible=o.gk[1]=='grass';loadSculpt(GAMES[w].id).then(()=>cast[w]&&dress(cast[w],GAMES[w].id));
  for(let i=0;i<NF;i++)flk.setColorAt(i,col.set(o.fl[0]));flk.instanceColor.needsUpdate=true;flk.kind=o.fl[1]}

// ---------- instanced effects ----------
const col=new THREE.Color(),D=new THREE.Object3D();
const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffffffd0');r.addColorStop(.25,'#ffffff70');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function inst(g,n,mat){const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,col.set(0xffffff));D.position.set(0,-999,0);D.scale.setScalar(.001);D.updateMatrix();for(let i=0;i<n;i++)m.setMatrixAt(i,D.matrix);scene.add(m);return m}
const add=()=>glowMat({gain:1.25,vertexColors:false,map:soft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const quad=new THREE.PlaneGeometry(1,1);
const NF=130,flk=inst(new THREE.OctahedronGeometry(.13,1),NF,glowMat({vertexColors:false,gain:.9}));const fl=[...Array(NF)].map(()=>[rnd(-34,34),rnd(0,30),rnd(-130,10),rnd(6)]);
const NP=420,pg=inst(quad,NP,add());const ps=[...Array(NP)].map(()=>({l:0}));let pi=0;
const NC=260,cf=inst(new THREE.BoxGeometry(.32,.32,.08),NC,glowMat({vertexColors:false,gain:.9}));const cs=[...Array(NC)].map(()=>({l:0}));let ci=0;
const NB=130,bg=inst(new THREE.CylinderGeometry(.09,.13,1.7,6).rotateX(Math.PI/2),NB,glowMat({vertexColors:false,fog:false,gain:4}));const bolts=[];
const NO=200,og=inst(new THREE.SphereGeometry(.42,12,10),NO,glowMat({vertexColors:false,fog:false,gain:2.6})),oh=inst(quad,NO,add());const orbs=[];
const NS=40,sl=inst(new THREE.BoxGeometry(.05,.05,9),NS,add());sl.material.map=null;const sp=[...Array(NS)].map(()=>[rnd(6.28),rnd(9,30),rnd(-160,10)]);
function spark(x,y,z,c,s=1,vx=0,vy=0,vz=0,l=.5){const p=ps[pi++%NP];p.x=x;p.y=y;p.z=z;p.c=c;p.s=s;p.vx=vx;p.vy=vy;p.vz=vz;p.l=p.m=l}
function chip(x,y,z,c,v=9){const p=cs[ci++%NC];Object.assign(p,{x,y,z,c,vx:rnd(-v,v),vy:rnd(-v*.4,v*1.2),vz:rnd(-v,v)+8,l:1.3,r:rnd(6),q:rnd(-9,9)})}
const CONF=[0xff4d6d,0xffd23f,0x3fa9ff,0x5affa0,0xb05ae0,0xffffff];
function boom(x,y,z,s=1,c=0xffd27a){spark(x,y,z,0xffffff,s*5,0,0,0,.18);for(let i=0;i<8*Math.min(3,s);i++){const a=rnd(TAU),v=rnd(3,11)*s;spark(x,y,z,c,rnd(1,2.2)*s,Math.cos(a)*v,Math.sin(a)*v,rnd(-4,8),rnd(.3,.6))}for(let i=0;i<5*Math.min(4,s);i++)chip(x,y,z,pick(CONF),7*Math.sqrt(s))}

// ---------- cast ----------
const hero=makeHero();hero.dress=()=>dress(hero,'hero');loadSculpt('hero').then(hero.dress);hero.scale.setScalar(.8);scene.add(hero);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),glowMat({vertexColors:false,color:0x1a0628,transparent:true,opacity:.2,depthWrite:false}));scene.add(shadow);
const SEG=9,cape=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,SEG),new THREE.MeshStandardMaterial({color:0xa00c18,roughness:.75,side:THREE.DoubleSide}));cape.frustumCulled=false;cape.castShadow=true;scene.add(cape);const cp=[...Array(SEG+1)].map(()=>new THREE.Vector3());
const cast={};// bosses are built when needed and thrown away later, so tablets don't run out of memory
function boss(i){if(!cast[i]){const g=GAMES[i].boss();g.kind=GAMES[i].old;cast[i]=g;if(!g.dressed)loadSculpt(GAMES[i].id).then(()=>{dress(g,GAMES[i].id);G.pals.forEach(p=>{if(p.i==i)p.g.traverse(m=>{if(m.userData.part&&g.lits[m.userData.part])m.geometry=g.lits[m.userData.part].geometry})})});for(const n in g.lits)if(g.lits[n])g.lits[n].userData.part=n}return cast[i]}
const anim=(g,t,a,r)=>g.kind!=null?animBoss(g,t,a,r):animGen(g,t,a,r);
function tidy(){const need=new Set([...G.pals.map(p=>p.i),...(/title|win/.test(G.mode)?front:[]),B?B.k:-1,ally?ally.i:-1,G.nx]);for(const k in cast)if(!need.has(+k)){scene.remove(cast[k]);junk(cast[k]);delete cast[k]}}
let front=[];
// Everybody else stands behind as flat pictures.
const crowdT=new THREE.TextureLoader().load(BODIES),crowdM=glowMat({vertexColors:false,gain:.8,map:crowdT,alphaTest:.5,side:THREE.DoubleSide});crowdM.customProgramCacheKey=()=>'crowd';
const crowd=GAMES.map((_,i)=>{const g=new THREE.PlaneGeometry(1,1),u=g.attributes.uv,c=i%7,r=6-(i/7|0);for(let k=0;k<4;k++)u.setXY(k,(c+u.getX(k))/7,(r+u.getY(k))/7);const m=new THREE.Mesh(g,crowdM);m.visible=false;scene.add(m);return m});
const face=i=>`<i class="f" style="background-position:${(i%7)/6*100}% ${(i/7|0)/6*100}%"></i>`;
const mk=f=>{const b=new Bld();b.k='carpaint';f(b);const g=b.done();return g};
const starM=mk(b=>b.gl(STAR(),0xffd23f,0,0,0,.62)),ringM=mk(b=>{b.gl(T(.1),0xffe58a,0,0,0,2.5);for(let i=0;i<8;i++)b.gl(STAR(),0xff5aa5,Math.cos(i*.785)*2.5,Math.sin(i*.785)*2.5,.1,.42)}),
 heartM=mk(b=>b.a(S(),0xff3a5a,-.42,.3,0,.62,.62,.45).a(S(),0xff3a5a,.42,.3,0,.62,.62,.45).a(K(4),0xff3a5a,0,-.42,0,1,1.35,.5,Math.PI)),
 powMs=[0x3fa9ff,0xff7a1a,0x9a4aff,0xffc81a].map((c,i)=>mk(b=>{b.a(X(),0x2a2c34,0,0,0,1.5);for(const x of[-1,1])for(const y of[-1,1])b.a(X(),0xb8c0d0,x*.62,y*.62,0,.34,.34,1.6);b.gl(X(),c,0,0,0,1.05,1.05,1.54);[()=>{for(const x of[-.25,0,.25])b.gl(C(1,6),0xffffff,x,0,.82,.06,.7,.06)},()=>b.gl(K(6),0xffffff,0,.12,.82,.2,.6,.06).gl(X(),0xffffff,0,-.25,.82,.24,.3,.06),()=>b.gl(X(),0xffffff,.08,.18,.82,.14,.46,.06,0,0,-.5).gl(X(),0xffffff,-.08,-.18,.82,.14,.46,.06,0,0,-.5),()=>{for(const a of[-.6,0,.6])b.gl(X(),0xffffff,Math.sin(a)*.3,-.1+Math.cos(a)*.2,.82,.09,.5,.06,0,0,-a)}][i]()})),
 markM=mk(b=>{b.gl(T(.06),0xff2a4a,0,0,0,1.5);for(let i=0;i<4;i++)b.gl(X(),0xff2a4a,Math.cos(i*1.571)*1.5,Math.sin(i*1.571)*1.5,0,.9,.16,.1,0,0,i*1.571)}),
 portM=mk(b=>{for(let i=0;i<4;i++)b.gl(T(.07),[0xffffff,0xffd23f,0xff5aa5,0x5ad8ff][i],0,0,-i*2.4,10-i*.9);for(let i=0;i<12;i++)b.gl(STAR(),0xffd23f,Math.cos(i*.524)*11,Math.sin(i*.524)*11,0,1.3)});
const portal=portM,pdisc=new THREE.Mesh(new THREE.CircleGeometry(9.4,40),glowMat({vertexColors:false,transparent:true,opacity:.92,fog:false}));pdisc.position.z=-8;portal.add(pdisc);portal.visible=false;scene.add(portal);
const zone=new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowMat({vertexColors:false,color:0xff2040,transparent:true,opacity:.3,depthWrite:false,fog:false,side:THREE.DoubleSide}));zone.visible=false;scene.add(zone);

// ---------- state ----------
const G={mode:'title',t:0,time:0,hp:5,wl:1,lv:0,w:0,nx:-1,sup:0,pts:0,inv:0,shake:0,fire:0,E:[],Q:[],pals:[],start:0,speed:40,paused:false,slow:1,combo:0,chain:0,chT:0,roll:0,rcd:0,rdir:1,weap:0,boost:0,ringRun:0,slowT:0,hu:0};
const P={x:0,y:4,tx:0,ty:4,vx:0,vy:0};let B=null,ally=null;
const later=(t,f)=>G.Q.push({t:G.t+t,f});
const HP=l=>260+l*115,SCL=2.1;
const nextGame=w=>{for(let k=1;k<=N;k++){const i=(w+k)%N;if(!save.pals.includes(GAMES[i].id))return i}return -1};
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 7.500A5.300 5.300 0 0112 5a5.300 5.300 0 0110 2.500C22 11 20 15 12 21z"/></svg>';
let hs='';function hud(){const s=G.hp+'';if(s!==hs){hs=s;$('hearts').innerHTML=Array.from({length:HM()},(_,i)=>i<G.hp?HEART:HEART.replace('<svg','<svg class="off"')).join('')}
  $('pts').textContent=G.pts;const mu=mult();if(mu!==hud.m){hud.m=mu;$('mul').textContent=mu>1?'x'+mu:'';$('mul').classList.remove('on');void $('mul').offsetWidth;$('mul').classList.add('on')}$('rol').classList.toggle('ok',G.rcd<=0);$('sup').style.setProperty('--p',G.sup.toFixed(2));$('sup').classList.toggle('ok',G.sup>=1);if(B)$('bar').firstChild.style.width=Math.max(0,B.hp/B.max*100)+'%'}
function big(t){const e=$('big');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
function flash(v=1,c='#fff'){const e=$('fx');e.style.background=c;e.style.transition='none';e.style.opacity=calm?v*.35:v;void e.offsetWidth;e.style.transition='opacity .6s';e.style.opacity=0}
const drop=e=>{e.dead=true;scene.remove(e.m)};
function clearAll(){G.E.forEach(e=>scene.remove(e.m));G.E=[];G.Q=[];orbs.length=0;bolts.length=0;zone.visible=false}
function ent(type,src,x,y,z,o={}){const m=src.clone();m.position.set(x,y,z);scene.add(m);const e={type,m,x,y,z,r:1.2,hp:1,t:0,vz:G.speed,...o};G.E.push(e);return e}
function palAdd(i){const o=G.pals.findIndex(p=>p.i==i);if(o>=0||G.pals.length>4)scene.remove(G.pals.splice(Math.max(0,o),1)[0].g);const g=boss(i).clone(),fz=[];g.traverse(m=>m.userData.shell&&fz.push(m));fz.forEach(m=>m.parent.remove(m));g.scale.setScalar(.135);const h=new Bld();h.a(S(),CONF[i%5],0,17,0,3.2,3.7,3.2).a(C(1,5),0xffffff,0,12.6,0,.07,3,.07);const bl=h.done(.12);bl.position.y=1.5;g.add(bl);scene.add(g);G.pals.push({i,g,x:0,y:14,z:4,f:rnd(1)});supIcon()}
function wicon(){$('wep').style.background='#'+WCOL[G.weap].toString(16)}
function supIcon(){const p=G.pals[G.pals.length-1];$('supI').innerHTML=p?face(p.i):'<svg viewBox="0 0 24 24"><path d="M14 1L4 14h6l-2 9 11-14h-7z" fill="#ffd23f" stroke="#2a0f3a" stroke-width="1.500"/></svg>'}

function lineup(first){ // title and ending: everybody together, the first six for real
  front=[first];while(front.length<6){const i=Math.random()*N|0;if(!front.includes(i))front.push(i)}front.sort(()=>Math.random()-.5);tidy();const wide=W>H*.95;
  front.forEach((k,i)=>{const g=boss(k);g.lit.emissive.set(0);scene.add(g);g.visible=true;const x=wide?(i-2.5)*(limX*.62):((i%3)-1)*limX*1.02,z=wide?-9-(i%2)*4:i<3?-9:-15;g.scale.setScalar(wide?.62:i<3?.46:.56);g.home=[x,wide?.8+(i%2)*1.2:i<3?1.5:4.4,z];g.rotation.set(0,-x*.03,0)});
  const rest=GAMES.map((_,i)=>i).filter(i=>!front.includes(i)),per=wide?15:9;crowd.forEach(m=>m.visible=false);
  rest.forEach((k,j)=>{const m=crowd[k],r=j/per|0,n=Math.min(per,rest.length-r*per),b=BOX[k],s=(wide?.6:.62)*(1+r*.12),h=b[0]*1.04*s;m.visible=true;m.scale.set(h,h,1);const z=(wide?-19:-21)-r*4;m.home=[((j%per)-(n-1)/2)*limX*(wide?.36:.5)*(1+(-z)/dist*.72),(wide?3.4:9)+r*(wide?3.5:3.6)+h/2,z]})}
function toTitle(){G.rush=0;$('shop').hidden=true;$('bot').hidden=false;document.body.classList.remove('shp');G.mode='title';B=null;clearAll();G.pals.forEach(p=>scene.remove(p.g));G.pals=[];if(ally){scene.remove(ally.g);ally=null}portal.visible=false;$('hud').hidden=true;$('end').hidden=true;$('home').hidden=false;$('pause').hidden=true;hero.visible=true;G.start=Math.max(0,nextGame(G.start-1));setWorld(G.start);lineup(G.start);words();AU.song(G.start,false)}
function begin(w){
  if(lsel!=SM.k){lsel=SM.k;look(lsel)}$('shop').hidden=true;$('bot').hidden=false;if(G.mode=='over')G.rn=0;AU.init();AU.play('go');front.forEach(k=>cast[k]&&scene.remove(cast[k]));if(B)scene.remove(B.g);crowd.forEach(m=>m.visible=false);$('album').hidden=true;clearAll();G.pals.forEach(p=>scene.remove(p.g));G.pals=[];B=null;save.pals.slice(-5).forEach(id=>{const i=ix(id);if(cast[i])cast[i].lit.emissive.set(0);palAdd(i)});supIcon();
  if(ally){scene.remove(ally.g);ally=null}
  G.hp=HM();G.sh=UL('shield');G.lv=Math.min(5,save.pals.length/7|0);G.wl=Math.min(4,1+Math.min(2,G.lv)+UL('power'));G.sup=.35;G.weap=0;G.chain=0;G.roll=G.boost=0;wicon();if(G.mode!=='over')G.pts=0;G.inv=2;P.tx=0;P.ty=4;B=null;$('home').hidden=true;$('lang').hidden=true;$('end').hidden=true;$('hud').hidden=false;$('pause').hidden=false;$('boss').hidden=true;hero.visible=true;enter(w);
  $('tipT').textContent=tx(matchMedia('(pointer:fine)').matches?'tipM':'tipT');$('tip').classList.add('on');setTimeout(()=>$('tip').classList.remove('on'),3600)}
function enter(w){G.w=w;G.nx=-1;G.lv=Math.min(5,save.pals.length/7|0);clearAll();setWorld(w);G.mode='run';tidy();G.t=0;G.next=.7;G.n=0;G.dur=G.rush?1.4:13+G.lv;if(G.rush)G.next=99;portal.visible=false;G.start=w;big(GAMES[w].name);AU.song(w,false)}

// ---------- waves ----------
const rx=(k=1)=>rnd(-limX*k,limX*k),K_=()=>wcache[G.w];
function mini(x,y,z,fn,hp=2){return ent('mini',K_().mini,x,y,z,{hp:hp+G.lv*.6,fn,x0:x,y0:y,r:1.45,ph:rnd(6),fire:save.pals.length>1?rnd(1,3):9})}
const PAT=[
 ()=>{const x=rx(.5),y=rnd(3,6),a=limX*.55;for(let i=0;i<6;i++)mini(x,y,-150-i*7,(e,t)=>{e.x=clamp(e.x0+Math.sin(t*2+i*.6)*a,-limX,limX);e.y=e.y0+Math.cos(t*2+i*.6)*1.6})},
 ()=>{for(let i=-2;i<3;i++)mini(i*limX*.42,3+Math.abs(i)*1.1,-150-Math.abs(i)*6)},
 ()=>{for(let i=0;i<7;i++)mini(0,4.5,-160,(e,t)=>{const a=i/7*TAU+t*1.6;e.x=Math.cos(a)*limX*.7;e.y=4.6+Math.sin(a)*2.8})},
 ()=>{const s=pick([-1,1]);for(let i=0;i<5;i++)mini(s*limX*2.2,2+i*1.1,-130-i*6,(e,t)=>{e.x=e.x0+(-s*limX*.7-e.x0)*Math.min(1,t/2.4)})},
 ()=>{const n=G.lv>2?4:3,free=Math.random()*n|0;for(let i=0;i<n;i++)if(i!=free)ent('obs',K_().obs,(i-(n-1)/2)*limX*2/(n-1),0,-190,{r:1.25});stars((free-(n-1)/2)*limX*2/(n-1),3.5,-180)},
 ()=>{for(let i=0;i<4;i++)ent('obs',K_().obs,(i%2?1:-1)*limX*rnd(.2,.8),0,-170-i*24,{r:1.25})}];
function stars(x,y,z,n=6){const c=rnd(-.5,.5);for(let i=0;i<n;i++)ent('star',starM,clamp(x+Math.sin(i*c)*2,-limX,limX),y+Math.sin(i*.5)*.8,z-i*4,{r:1.7,k:i})}
function rings(){let x=rx(.5),y=rnd(3,6);for(let i=0;i<4;i++){x=clamp(x+rnd(-3,3),-limX*.8,limX*.8);y=clamp(y+rnd(-1.5,1.5),2.5,7);ent('ring',ringM,x,y,-150-i*24,{r:2.9,k:i})}}
function waves(){
  if(G.t>G.next&&G.t<G.dur-3){G.n++;const k=G.n;if(k%4==2)rings();else{const p=G.lv==0&&k<3?[0,1][k%2]:Math.random()*PAT.length|0;PAT[p]();if(k%3==0)stars(rx(.7),rnd(2.5,6),-165,8)}
    if(k==3)ent('pow',(G.pw=(G.weap+1+Math.random()*3|0)%4,powMs[G.pw]),rx(.6),rnd(3,5.5),-170,{r:1.9,w:G.pw});if(k==4&&G.hp<HM())ent('heart',heartM,rx(.6),4,-170,{r:1.9});G.next=G.t+2.3-G.lv*.1}
  if(G.t>G.dur&&!B)spawnBoss()}

// ---------- boss ----------
function spawnBoss(){const g=boss(G.w);scene.add(g);g.visible=true;g.rotation.set(0,0,0);g.lit.emissive.set(0);g.scale.setScalar(SCL);
  B={g,k:G.w,x:0,y:-26,z:-52,hp:HP(G.lv),max:HP(G.lv),t:0,atk:0,hit:0,cd:2.8,n:0,mode:'in',bx:0,by:0,bz:0};G.mode='boss';G.t=0;G.Q=[];AU.play('warn');later(.9,()=>AU.play('roar',B.k));AU.song(G.w,true);big(tx('boss'));$('bimg').innerHTML=face(G.w);$('boss').hidden=false;G.shake=.6}
const BZ=()=>-36,mouth=()=>[B.x+B.bx,B.y+B.g.my*SCL,B.z+B.bz+5];
function orb(x,y,z,tx_,ty,T,c=GAMES[G.w].w.orb,s=1){if(orbs.length<NO)orbs.push({x,y,z,vx:(tx_-x)/T,vy:(ty-y)/T,vz:-z/T,c,s})}
function lob(tx_,ty,T=1.5,hp=5){const[x,y,z]=mouth();const e=ent('big',K_().big,x,y,z,{r:1.9,hp,vx:(tx_-x)/T,vy:(ty-y)/T,vz:-z/T,spin:rnd(3,8)});const m=ent('mark',markM,tx_,ty,0,{vz:0,T,own:e});AU.play('throw');return m}
const A={
 aim(n=3,g=.42){for(let i=0;i<n;i++)later(.35+i*g,()=>{B.atk=1;lob(P.x,P.y,1.45-G.lv*.04)});return .5+n*g+1},
 fan(rows=3){for(let r=0;r<rows;r++)later(.4+r*.45,()=>{B.atk=1;AU.play('throw');const[x,y,z]=mouth(),n=7,o=(r%2)*.5;for(let i=0;i<n;i++)orb(x,y,z,((i+o)/(n-1)*2-1)*limX*1.15,P.y+Math.sin(i+r)*.6,1.6)});return 2.2+rows*.4},
 spiral(n=34){const a0=rnd(6);for(let i=0;i<n;i++)later(.4+i*.07,()=>{if(i%6==0){AU.play('throw')}B.atk=.8;const[x,y,z]=mouth(),a=a0+i*.52,r=1+((i*.37)%1)*limX;orb(x,y,z,Math.cos(a)*r,4.6+Math.sin(a)*3.4,1.75);if(G.lv>2&&i%2)orb(x,y,z,-Math.cos(a)*r,4.6-Math.sin(a)*3.4,1.75)});return 1.2+n*.07},
 wall(n=3){let gap=rx(.7);for(let k=0;k<n;k++)later(.5+k*.8,()=>{B.atk=1;AU.play('throw');gap=clamp(gap+rnd(-limX,limX),-limX*.8,limX*.8);const[x,y,z]=mouth();for(let i=0;i<9;i++)for(let j=0;j<4;j++){const u=(i/8*2-1)*limX*1.1,v=1.4+j*2.1;if(Math.abs(u-gap)>limX*.34+.4)orb(x,y,z,u,v,1.9,undefined,1.15)}});return 1.4+n*.8},
 rain(n=7){for(let i=0;i<n;i++)later(.3+i*.2,()=>{B.atk=1;const a=i%3==0;lob(a?P.x:rx(.95),a?P.y:rnd(1.6,7.4),1.7,4)});return 1.8+n*.2},
 charge(){const s=P.x>=0?1:-1;B.side=s;later(.1,()=>{zone.visible=true;zone.position.set(s*(limX+1)*.5,4.8,-.5);zone.scale.set(limX+1,9,1);AU.play('roar',B.k)});later(1.15,()=>{B.mode='dash';B.dt=0;AU.play('dash')});return 3.1}};
const MOVES=[['aim','fan','charge','aim'],['rain','spiral','aim','charge'],['wall','fan','spiral','wall'],['aim','aim','charge','fan','rain'],['rain','charge','spiral','wall','aim'],['spiral','charge','wall','rain','charge','fan']];
const AL=['aim','fan','spiral','wall','rain','charge'],moves=k=>GAMES[k].old!=null?MOVES[GAMES[k].old]:[0,1,2,3].map(j=>AL[(k*5+j*(1+k%2*4)+(j>2?k%3:0))%6]);
function bossTick(dt){
  const b=B,g=b.g,rage=b.hp<b.max*.42;if(rage&&!b.p2&&b.mode=='fight'){b.p2=1;b.cd=1.5;b.atk=1;AU.play('roar',b.k);AU.play('boom');G.shake=1.6;G.slowT=.7;orbs.splice(0).forEach(o=>spark(o.x,o.y,o.z,0xffd23f,2));for(let i=0;i<40;i++){const a=i/40*TAU;spark(b.x,b.y+11,b.z+6,0xff5a3a,5,Math.cos(a)*44,Math.sin(a)*44,10,.7)}}b.sz=(b.sz||SCL)+((b.p2?SCL*1.14:SCL)-(b.sz||SCL))*dt*3;g.scale.setScalar(b.sz);b.t+=dt;b.atk=Math.max(0,b.atk-dt*3);b.hit=Math.max(0,b.hit-dt*7);
  if(b.mode=='in'){b.y+=(.2-b.y)*Math.min(1,dt*2.8);b.z+=(BZ()-b.z)*Math.min(1,dt*2);if(b.t>1.9)b.mode='fight'}
  if(b.mode=='fight'||b.mode=='dash'){b.x=Math.sin(b.t*.62)*limX*.75;b.y=.2+Math.abs(Math.sin(b.t*1.7))*1.1;b.cd-=dt;
    if(b.cd<=0&&b.mode=='fight'){const l=moves(b.k),m=l[b.n++%l.length];b.cd=A[m](m=='aim'&&(rage||G.lv>2)?4:undefined)*(rage?.72:1)+(.95-G.lv*.09)}}
  if(b.mode=='dash'){b.dt+=dt;const t=b.dt,k=t<.42?(t/.42)**2:t<.62?1:Math.max(0,1-(t-.62)/.7);b.bz=k*(-b.z-6);b.bx=k*(b.side*(limX*.55+6)-b.x);b.by=-k*4;
    if(t>.32&&t<.66&&P.x*b.side>.3)hurt();if(t>.4&&!b.thud){b.thud=1;G.shake=1;AU.play('boom');boom(b.side*limX*.6,3,-6,2)}if(t>.5)zone.visible=false;if(t>1.32){b.mode='fight';b.bx=b.by=b.bz=0;b.thud=0}}
  g.position.set(b.x+b.bx,b.y+b.by,b.z+b.bz);g.rotation.y=(P.x-b.x)*.018;g.rotation.z=b.mode=='dash'?-b.side*.18:0;
  anim(g,b.t,b.atk,rage);const h=b.hit*.15;const rg=rage?.06+Math.sin(b.t*9)*.05:0;g.lit.emissive.setRGB(h*.5+rg,h*.5,h*.5);FLASH.value.set(h*.5+rg,h*.5,h*.5);
  if(rage&&Math.random()<dt*14)spark(b.x+rnd(-8,8),b.y+rnd(4,20),b.z+4,0xff7a4a,rnd(2,5),0,8,4,.7)}
function hitBoss(d){if(!B||B.mode=='in'||B.mode=='die')return;B.hp-=d;B.hit=1;G.sup=Math.min(1,G.sup+d*.00045);if(B.hp<=0)killBoss()}
function killBoss(){const b=B;b.mode='die';G.mode='die';G.Q=[];G.t=0;zone.visible=false;b.bx=b.by=b.bz=0;$('boss').hidden=true;orbs.splice(0).forEach(o=>spark(o.x,o.y,o.z,0xffd23f,2));G.E.filter(e=>e.type=='big'||e.type=='mark').forEach(drop);G.slow=.35;later(.35,()=>G.slow=1);G.pts+=100;bank(12);count('boss');if(G.rush){G.rn++;SM.rb=Math.max(SM.rb,G.rn);count('rush')}AU.calm(.12);AU.play('roar',b.k);
  for(let i=0;i<11;i++)later(.1+i*.17,()=>{boom(b.x+rnd(-8,8),b.y+rnd(2,20),b.z+6,rnd(1.4,2.8));G.shake=.5;AU.play('pop')});
  later(2.1,()=>{flash(.95);AU.play('boom');G.shake=1.3;for(let i=0;i<90;i++)chip(b.x,b.y+10,b.z+8,pick(CONF),24);scene.remove(b.g);b.g.lit.emissive.set(0);palAdd(b.k);const p=G.pals[G.pals.length-1];p.x=b.x;p.y=b.y+8;p.z=b.z;p.big=1;AU.play('join');big(tx('joins'));G.hp=Math.min(HM(),G.hp+2);G.sup=Math.min(1,G.sup+.4);for(let i=0;i<14;i++)ent('star',starM,rx(),rnd(2,7),-60-i*4,{r:2.4,k:i%8});const id=GAMES[b.k].id,fresh=!save.pals.includes(id);save.pals=save.pals.filter(x=>x!=id).concat(id);G.done=fresh&&save.pals.length==N;keep();B=null;FLASH.value.set(0,0,0);AU.calm(.5)});
  later(3.9,()=>{if(G.done)return win();const nx=G.nx=nextGame(b.k)<0?(b.k+1)%N:nextGame(b.k);G.mode='portal';portal.visible=true;portal.position.set(0,5.5,-190);pdisc.material.color.set(GAMES[nx].w.sky[1]);AU.play('portal');buildWorld(nx);boss(nx)})}
function win(){G.mode='win';G.t=0;save.best=Math.max(save.best,G.pts);keep();clearAll();G.pals.forEach(p=>scene.remove(p.g));G.pals=[];flash(1);const v=ix('floating');setWorld(v);AU.song(ix('santa'),false);lineup(ix('tallone'));$('hud').hidden=true;$('pause').hidden=true;$('end').hidden=false;$('endT').textContent=tx('win');$('agT').textContent=tx('more');$('menu').textContent=tx('menu');G.start=0;AU.play('join');P.tx=0;P.ty=2.6}
function hurt(){if(G.inv>0||G.roll>0||G.boost>0||ally||!/run|boss/.test(G.mode))return;if(blocked())return;G.hp--;G.inv=1.7;G.chain=0;G.hu=1;try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}G.wl=Math.max(1,G.wl-1);G.shake=.9;AU.play('hurt');boom(P.x,P.y,0,.8,0xff4d6d);const e=$('hurt');e.style.transition='none';e.style.opacity=1;void e.offsetWidth;e.style.transition='opacity .7s';e.style.opacity=0;
  if(G.hp<=0){G.mode='over';G.t=0;G.Q=[];zone.visible=false;AU.play('lose');AU.calm(.15);boom(P.x,P.y,0,2.4);hero.visible=false;setTimeout(()=>{if(G.mode!='over')return;$('end').hidden=false;$('hud').hidden=true;$('pause').hidden=true;$('endT').textContent=tx('over');$('agT').textContent=tx('again');$('menu').textContent=tx('menu')},1100)}}
function superGo(){if(G.sup<1||ally||!/run|boss/.test(G.mode)||G.paused)return;G.sup=0;AU.play('super');G.shake=.7;flash(.55,'#ffd23f');
  let g;const p=G.pals[G.pals.length-1];if(p){g=boss(p.i).clone();g.scale.setScalar(1.15);g.rotation.y=Math.PI;AU.play('roar',p.i)}else g=hero.clone(),g.scale.setScalar(4.5);
  scene.add(g);ally={g,i:p?p.i:-1,t:0,x:P.x*.4,hit:0};G.inv=2.4}

const mult=()=>1+Math.min(7,G.chain/6|0);
function gain(n){G.chain++;G.chT=4.5;G.pts+=n*mult()}
// Barrel roll: nothing can hurt you, and shots that touch you fly back at the boss.
function roll(){if(G.rcd>0||!/run|boss/.test(G.mode)||G.paused)return;G.roll=.55;G.rcd=.85;G.rdir=P.vx>1?1:P.vx<-1?-1:(Math.random()<.5?-1:1);P.tx=clamp(P.tx+(Math.abs(P.vx)>2?G.rdir*2.2:0),-limX,limX);AU.play('roll');$('rol').classList.remove('on');void $('rol').offsetWidth;$('rol').classList.add('on')}
function reflect(x,y,z,big){count('roll');G.sup=Math.min(1,G.sup+(big?.1:.035));gain(big?5:1);bolts.push({x,y,z:-2,vx:0,vy:0,d:big?0:7,pc:big?.055:0,c:0x7affea,home:1,fat:big?3:1.7});spark(x,y,0,0x7affea,big?7:3.5,0,0,0,.25);AU.play('ping',big);if(G.slowT<=0){G.slowT=.32;G.shake=Math.max(G.shake,.3)}}
const WCOL=[0x3fa9ff,0xff8a2a,0xb06aff,0xffe04a];
function zap(){const from=[P.x,P.y+.2,-1.5];let prev=from;const used=new Set();for(let n=0;n<2+G.wl;n++){let best=null,bd=n?26:70;for(const e of G.E){if(e.dead||used.has(e)||!/mini|big/.test(e.type)||e.z>-4||e.z<-90)continue;const d=n?Math.hypot(e.x-prev[0],e.y-prev[1],e.z-prev[2]):-e.z*.6+Math.hypot(e.x-P.x,e.y-P.y)*2;if(d<bd){bd=d;best=e}}
    let to;if(best){used.add(best);to=[best.x,best.y,best.z]}else if(B&&!/in|die/.test(B.mode)&&!used.has(B)){used.add(B);to=[B.x+B.bx+rnd(-3,3),B.y+rnd(6,15),B.z+B.bz+6]}else break;
    const L=Math.hypot(to[0]-prev[0],to[1]-prev[1],to[2]-prev[2]),k=Math.min(16,4+L/4|0);let j=[0,0];for(let i=0;i<=k;i++){const u=i/k,w=Math.sin(u*Math.PI);j=[j[0]*.5+rnd(-1,1),j[1]*.5+rnd(-1,1)];spark(prev[0]+(to[0]-prev[0])*u+j[0]*w,prev[1]+(to[1]-prev[1])*u+j[1]*w,prev[2]+(to[2]-prev[2])*u,i%2?0xb06aff:0xf0e0ff,1.5+u*2.2,0,0,0,.13)}
    if(best){best.hp-=1.3+G.wl*.5;best.sq=1;if(best.hp<=0)kill(best)}else hitBoss(1.2+G.wl*.45);prev=to}if(used.size)AU.play('zap')}
// ---------- input ----------
const keys={};let drag=null;const cv=$('c');
const fine=e=>e.pointerType=='mouse';
const toWorld=e=>{P.tx=clamp((e.clientX/W*2-1)*limX*1.25,-limX,limX);P.ty=clamp(4.6-(e.clientY/H*2-1.05)*5.2,1.3,8)};
cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('pointerdown',e=>{AU.wake();if(fine(e)){toWorld(e);return roll()}if(drag){roll()}else{const n=performance.now();if(n-(G.tap||0)<260)roll();G.tap=n;drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener('pointermove',e=>{if(G.mode=='title'||G.mode=='win')return;if(fine(e))return toWorld(e);if(drag&&drag.id==e.pointerId){const k=limX*2.7/Math.min(W,560);P.tx=clamp(P.tx+(e.clientX-drag.x)*k,-limX,limX);P.ty=clamp(P.ty-(e.clientY-drag.y)*k,1.3,8);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{AU.wake();if(drag&&drag.id==e.pointerId)drag=null});
addEventListener('touchend',()=>AU.wake(),{passive:true});
const press=(id,f)=>$(id).addEventListener('click',f);
$('rol').addEventListener('pointerdown',e=>{e.preventDefault();roll()});
$('sup').addEventListener('pointerdown',e=>{e.preventDefault();superGo()});
addEventListener('keydown',e=>{const k=e.code;keys[k]=1;if(/Arrow|Space/.test(k)&&!/BUTTON/.test(e.target.tagName))e.preventDefault();if(e.repeat)return;
  if(/Shift|KeyX/.test(k))roll();if(k=='Space'&&/run|boss/.test(G.mode)){e.preventDefault();superGo()}if((k=='KeyP'||k=='Escape')&&!$('pause').hidden)pause();if(k=='Enter'&&e.target.tagName!='BUTTON'){if(G.paused)pause();else if(G.mode=='title'&&$('shop').hidden)begin(G.start);else if(!$('end').hidden)$('again').click()}});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
function pause(){if(G.mode=='over'||G.mode=='win'||G.mode=='title')return;G.paused=!G.paused;$('end').hidden=!G.paused;$('sup').style.visibility=G.paused?'hidden':'';$('endT').textContent=tx('paused');$('agT').textContent=tx('cont');$('menu').textContent=tx('menu');AU.hush(G.paused)}
press('go',()=>{G.rush=0;begin(G.start)});press('pause',pause);
press('again',()=>{if(G.paused)return pause();if(G.mode=='win'){G.mode='x';return begin(0)}AU.calm(.5);begin(G.w)});
press('menu',()=>{if(G.paused)pause();AU.calm(.5);toTitle()});
press('lang',()=>{save.lang=save.lang?0:1;keep();words()});
const ON='<svg viewBox="0 0 24 24" fill="#fff4e2"><path d="M2 8h5l7-6v20l-7-6H2z"/>';
const sico=()=>$('snd').innerHTML=ON+(AU.on?'<path d="M17 7c3 3 3 7 0 10M20 4c5 5 5 11 0 16" fill="none" stroke="#fff4e2" stroke-width="2.200"/></svg>':'<path d="M17 9l6 6M23 9l-6 6" stroke="#ff5a6a" stroke-width="2.600"/></svg>');
press('snd',()=>{AU.toggle();AU.init();sico()});sico();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!G.paused&&/run|boss|die|portal/.test(G.mode))pause();else AU.hush(true)}else if(!G.paused)AU.hush(false)});
function words(){document.documentElement.lang=save.lang?'es':'en';$('lang').textContent=save.lang?'EN':'ES';$('lang').setAttribute('aria-label',save.lang?'English':'Español');$('tag').textContent=tx('tag');$('goT').textContent=tx('go');if(!$('end').hidden){$('menu').textContent=tx('menu');$('endT').textContent=tx(G.paused?'paused':G.mode=='win'?'win':'over');$('agT').textContent=tx(G.paused?'cont':G.mode=='win'?'more':'again')}map();homeX()}
function map(){$('cnt').textContent=save.pals.length+'/'+N;$('albT').textContent=tx('album')+' '+save.pals.length+'/'+N;$('nxt').innerHTML=face(G.start);
  $('grid').innerHTML=GAMES.map((g,i)=>`<button data-i="${i}" class="${save.pals.includes(g.id)?'got':''}"><b>${face(i)}</b><span>${g.name}</span></button>`).join('')}
$('grid').addEventListener('click',e=>{const b=e.target.closest('button');if(b){G.rush=0;begin(+b.dataset.i)}});
press('alb',()=>{AU.init();AU.play('star',3);map();$('album').hidden=false});press('albX',()=>$('album').hidden=true);
// ---------- shop: looks for the hero, upgrades, challenges, boss rush ----------
const LK=[['Clásico','Classic',0,0xa00c18,[0xff9a3a,0xffd23f,0xff4d6d]],['Piloto','Racer',20,0xf2f2f2,[0x3fa9ff,0xffffff,0x9ad8ff]],['Pirata','Pirate',40,0x17171c,[0x9a7a5a,0xd8c8a0,0x6a5a4a]],['Tiburón','Shark',70,0x2f5f86,[0x9fe8ff,0xffffff,0x3fa9ff]],['Unicornio','Unicorn',100,0xff7ac0,[0xff4d6d,0xffb03c,0xffe34a,0x5affa0,0x3fa9ff,0xb05ae0]],['Astronauta','Astronaut',140,0xff7a1a,[0xffffff,0x5ad8ff,0x3f7aff]],['Dragón','Dragon',190,0x1f7a34,[0xff5a1a,0xffb03c,0xff2a1a]],['Rey','King',260,0x8a0f3a,[0xffd23f,0xfff0a0,0xffb01a]]];
const UP=[['heart',HEART,'Más corazones','More hearts'],['magnet','<svg viewBox="0 0 24 24" fill="none" stroke="#fff4e2" stroke-width="4"><path d="M5 3v9a7 7 0 0014 0V3"/><path d="M3 7h4M17 7h4" stroke="#ff4d6d"/></svg>','Imán de estrellas','Star magnet'],['power','<svg viewBox="0 0 24 24"><path d="M14 1L4 14h6l-2 9 11-14h-7z" fill="#ffd23f"/></svg>','Más disparos','More shots'],['shield','<svg viewBox="0 0 24 24" fill="#3fa9ff" stroke="#fff4e2" stroke-width="2"><path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z"/></svg>','Escudo','Shield']],UC=[15,40,90];
const GO=[['star',30,10,'Coge § estrellas','Catch § stars'],['roll',3,10,'Devuelve § disparos girando','Roll and bounce § shots back'],['boss',2,20,'Hazte amigo de § jefes','Make friends with § bosses'],['ring',8,15,'Pasa por § aros','Fly through § rings'],['mini',40,20,'Gana a § bichos','Beat § little ones'],['rush',3,35,'Gana a § jefes en Solo jefes','Beat § bosses in Boss rush'],['roll',25,30,'Devuelve § disparos girando','Roll and bounce § shots back'],['star',200,40,'Coge § estrellas','Catch § stars'],['boss',10,60,'Hazte amigo de § jefes','Make friends with § bosses'],['mini',300,60,'Gana a § bichos','Beat § little ones'],['boss',25,120,'Hazte amigo de § jefes','Make friends with § bosses']];
const SM={c:0,own:[0],k:0,up:{},g:0,n:0,rb:0};Object.assign(SM,save.more||{});save.more=SM;const UL=k=>SM.up[k]||0,HM=()=>5+UL('heart');
const STARI='<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.200 4.900L18.200 21 12 17.500 5.800 21l1.400-6.700L2 9.400l7-.8z" fill="#ffd23f" stroke="#2a0f3a" stroke-width="2"/></svg>';
let kt=0;const bank=n=>{SM.c+=n;if(!kt)kt=setTimeout(()=>{kt=0;keep()},800)};
function count(k,n=1){if(k=='star')bank(n);const g=GO[SM.g];if(!g||g[0]!=k)return;SM.n+=n;if(SM.n>=g[1]){SM.n=0;SM.g++;bank(g[2]);keep();const e=$('goal');e.innerHTML='✓ '+g[save.lang?3:4].replace('§',g[1])+' <b>+'+g[2]+'</b>'+STARI;e.classList.remove('go');void e.offsetWidth;e.classList.add('go');AU.play('join')}}
const lm=(c,r=.4,m=0,o={})=>{const q=new THREE.MeshStandardMaterial({roughness:r,metalness:m,...o});q.color.set(c).convertSRGBToLinear();if(o.emissive!==undefined)q.emissive.set(o.emissive).convertSRGBToLinear();return q};
const lk={hat:new THREE.Group(),pad:new THREE.Group(),an:null};hero.kid.add(lk.hat);hero.add(lk.pad);let lsel=SM.k;
function look(i){for(const g of[lk.hat,lk.pad]){g.children.slice().forEach(o=>{g.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())})}lk.an=null;lk.hat.scale.setScalar(1);lk.hat.position.y=0;cape.material.color.set(LK[i][3]).convertSRGBToLinear();if(!i)return;
  const H=lk.hat,B_=lk.pad,sp=()=>new THREE.SphereGeometry(1,28,20),A=(g,geo,m,x,y,z,sx=1,sy=sx,sz=sx)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;g.add(o);return o},cone=(r,h,n=20)=>new THREE.ConeGeometry(r,h,n),cy=(a,b,h,n=24)=>new THREE.CylinderGeometry(a,b,h,n),lat=(p,m,g,x,y,z)=>A(g,new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),40),m,x,y,z);
  if(i==1){H.scale.setScalar(1.17);H.position.y=-.3;const r=lm(0xe01f2e,.15,.1),w=lm(0xffffff,.2),k=lm(0x0a0c14,.05,.6);A(H,sp(),r,0,1.86,.02,.6,.58,.62);A(H,sp(),w,0,1.9,.02,.13,.61,.65);A(H,new THREE.SphereGeometry(1,28,12,Math.PI*1.12,Math.PI*.76,1.15,.75),k,0,1.84,.01,.62,.6,.64);A(B_,new THREE.BoxGeometry(2.2,.07,.42),r,0,.92,1.02);for(const s of[-1,1]){A(B_,new THREE.BoxGeometry(.07,.55,.3),k,s*.7,.65,1);A(B_,new THREE.BoxGeometry(.08,.34,.5),r,s*1.1,.86,1.02);const e=A(B_,cy(.13,.17,.5),lm(0xc8ccd4,.2,.9),s*.35,.05,1);e.rotation.x=Math.PI/2}}
  if(i==2){const k=lm(0x14141a,.9),w=lm(0xf2ead8,.5),g=new THREE.CylinderGeometry(.95,.5,.08,60,1),a=g.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j),z=a.getZ(j);if(Math.hypot(x,z)>.6){a.setY(j,a.getY(j)+.42*(.5+.5*Math.abs(Math.sin(Math.atan2(x,z)*1.5))));a.setX(j,x*.76);a.setZ(j,z*.74)}}g.computeVertexNormals();k.side=THREE.DoubleSide;A(H,g,k,0,2.12,.02);A(H,new THREE.SphereGeometry(.52,28,14,0,TAU,0,1.6),k,0,2.05,.02,1,.75,1);A(H,sp(),w,0,2.38,-.62,.11,.12,.05);for(const s of[-1,1]){const b=A(H,cy(.018,.018,.34,8),w,0,2.27,-.62);b.rotation.z=s;A(H,sp(),k,s*.04,2.4,-.67,.027)}A(H,sp(),k,.17,1.82,-.45,.13,.12,.06);const wd=lm(0x7a4a26,.7);A(B_,cy(.05,.07,2.6,12),wd,0,1.35,.95);const f=new THREE.PlaneGeometry(1.1,.72,16,6);const fl=A(B_,f,(()=>{const c=document.createElement('canvas');c.width=128;c.height=84;const x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,128,84);x.fillStyle='#eee';x.beginPath();x.arc(64,34,17,0,7);x.fill();x.fillRect(54,44,20,14);x.fillStyle='#111';x.beginPath();x.arc(57,34,5,0,7);x.arc(71,34,5,0,7);x.fill();x.strokeStyle='#eee';x.lineWidth=6;x.beginPath();x.moveTo(30,58);x.lineTo(98,76);x.moveTo(98,58);x.lineTo(30,76);x.stroke();return new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),side:THREE.DoubleSide,roughness:.9})})(),0,2.3,1.52);fl.rotation.y=-Math.PI/2;lk.an=t=>{const p=f.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j);p.setZ(j,Math.sin(x*5-t*9)*.12*(x+.55))}p.needsUpdate=true}}
  if(i==3){const b=lm(0x5f86a6,.25),w=lm(0xffffff,.3),k=lm(0x050508,.05);const s1=new THREE.Shape();s1.moveTo(-.55,0);s1.quadraticCurveTo(.05,.3,.5,1.05);s1.quadraticCurveTo(.5,.4,.62,0);const fin=new THREE.ExtrudeGeometry(s1,{depth:.09,bevelEnabled:true,bevelSize:.03,bevelThickness:.03});const f=A(B_,fin,b,.045,.3,.85);f.rotation.y=-Math.PI/2;A(B_,sp(),b,0,.02,-.45,1.02,.36,.62);for(const s of[-1,1]){const e=A(B_,sp(),b,s*1.6,-.06,.35,.62,.07,.3);e.rotation.y=-s*.5;A(B_,sp(),w,s*.62,.24,-.86,.15);A(B_,sp(),k,s*.65,.26,-.98,.08)}for(let j=0;j<11;j++){const a=(j-5)*.2,t=A(B_,cone(.06,.17,8),w,Math.sin(a)*.86,-.1,-.5-Math.cos(a)*.56);t.rotation.x=Math.PI}const tl=new THREE.Group();tl.position.set(0,.05,1);B_.add(tl);for(const s of[-1,1]){const e=A(tl,sp(),b,0,s*.42,.35,.07,.52,.2);e.rotation.x=s*.5}lk.an=t=>{tl.rotation.y=Math.sin(t*9)*.45};const g=lm(0x101a28,.05,.3),r=lm(0xffb52e,.4);A(H,new THREE.TorusGeometry(.3,.05,10,30),r,0,1.82,-.38,1.15,.75,1);A(H,sp(),g,0,1.82,-.36,.33,.2,.12);const n=A(H,new THREE.TorusGeometry(.3,.045,10,24,Math.PI),r,.5,1.85,-.2);n.rotation.set(0,Math.PI/2,-1.57);A(H,cy(.05,.05,.6),r,.52,2.35,-.3)}
  if(i==4){const g=lm(0xffd46a,.2,.7),R=[0xff4d6d,0xffa03c,0xffe34a,0x4fdc8a,0x3fa9ff,0xb05ae0],p=lm(0xffb0d8,.5);for(let j=0;j<10;j++){const r=.13*(1-j/10.5),o=A(B_,cy(r*.9,r,.1),j%2?g:lm(0xfff4d0,.2,.4),0,.32+j*.05,-.82-j*.075);o.rotation.x=-.95}for(const s of[-1,1]){const e=A(B_,cone(.13,.36),p,s*.32,.52,-.6);e.rotation.z=-s*.3;A(B_,sp(),lm(0xffffff,.1),s*.45,.26,-.7,.13);A(B_,sp(),lm(0x14101c,.05),s*.47,.28,-.81,.075)}for(let j=0;j<13;j++)A(B_,sp(),lm(R[j%6],.8),Math.sin(j*2)*.12,.35+Math.abs(Math.sin(j))*.1,.45+j*.12,.17,.2,.18);A(H,new THREE.TorusGeometry(.47,.035,10,40),g,0,2.02,.05).rotation.x=Math.PI/2;for(let j=-2;j<3;j++){A(H,cone(.05,.2+.09*(2-Math.abs(j)),8),g,Math.sin(j*.32)*.48,2.14+.03*(2-Math.abs(j)),.05-Math.cos(j*.32)*.48);A(H,sp(),lm(R[(j+2)*1%6],.1),Math.sin(j*.32)*.5,2.05,.05-Math.cos(j*.32)*.51,.045)}}
  if(i==5){const w=lm(0xf1f3f6,.25,.1),o=lm(0xff7a1a,.35),st=lm(0x6a7078,.3,.8);const gl=new THREE.MeshPhysicalMaterial({color:0xcfeaff,transparent:true,opacity:.2,roughness:.02,metalness:.1,depthWrite:false});A(H,sp(),gl,0,1.84,0,.8,.78,.8).castShadow=false;A(H,new THREE.TorusGeometry(.5,.09,12,40),o,0,1.34,.02).rotation.x=Math.PI/2;for(const s of[-1,1]){const c=A(H,cy(.15,.15,.12),o,s*.8,1.84,0);c.rotation.z=Math.PI/2;const b=A(B_,cy(.26,.28,1.35),w,s*1.35,.12,.35);b.rotation.x=Math.PI/2;const n=A(B_,cone(.26,.5,28),o,s*1.35,.12,-.57);n.rotation.x=-Math.PI/2;const z=A(B_,cy(.2,.28,.24),st,s*1.35,.12,1.12);z.rotation.x=-Math.PI/2;for(let j=0;j<3;j++){const a=j*2.1,f=A(B_,new THREE.BoxGeometry(.05,.42,.42),o,s*1.35+Math.sin(a)*.35,.12+Math.cos(a)*.35,.85);f.rotation.z=-a}}const F=[-1,1].map(s=>{const f=A(B_,cone(.19,1,16),new THREE.MeshBasicMaterial({color:new THREE.Color(1.4,3,5),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false}),s*1.35,.12,1.7);f.rotation.x=Math.PI/2;f.castShadow=false;return f});lk.an=t=>F.forEach((f,j)=>{f.scale.set(1,1+.35*Math.sin(t*47+j*2)+(G.boost>0?1.4:0),1)})}
  if(i==6){H.scale.setScalar(1.13);H.position.y=-.2;const g=lm(0x2a8a3f,.5),y=lm(0xffb52e,.45),b=lm(0xf0dca0,.4),wm=lm(0xe8862a,.7,0,{side:THREE.DoubleSide});A(B_,sp(),g,0,.05,-.5,1.05,.42,.75);for(const s of[-1,1]){A(B_,sp(),lm(0xffe24a,.1),s*.5,.42,-.85,.17);A(B_,sp(),lm(0x0a0a0a,.05),s*.52,.43,-.99,.06,.13,.05);const h=A(B_,cone(.1,.6),b,s*.55,.72,-.45);h.rotation.set(.7,0,-s*.3);A(B_,sp(),lm(0x123018,.4),s*.17,.18,-1.22,.05)}for(let j=0;j<8;j++){const c=A(B_,cone(.13-.008*j,.36-.02*j,4),y,0,.5-.02*j,.2+j*.24);c.scale.x=.4}const T_=[];for(let j=0;j<7;j++){const o=A(B_,sp(),g,0,.05,.95+j*.22,.32-.035*j,.26-.03*j,.24);T_.push(o)}const wg=[-1,1].map(s=>{const w=new THREE.Group();w.position.set(s*1,.25,.1);B_.add(w);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(1.9,.75);sh.quadraticCurveTo(1.6,.2,2,-.15);sh.quadraticCurveTo(1.4,-.1,1.35,-.6);sh.quadraticCurveTo(.8,-.35,.5,-.8);sh.quadraticCurveTo(.3,-.4,0,-.45);const m=A(w,new THREE.ShapeGeometry(sh,8),wm,0,0,0);m.rotation.x=-Math.PI/2;m.scale.x=s;const r=A(w,cy(.03,.07,2.05,8),g,s*.95,.02,-.38);r.rotation.set(0,s*.38,-s*Math.PI/2);w.s=s;return w});lk.an=t=>{const f=Math.sin(t*9);wg.forEach(w=>w.rotation.z=w.s*(f*.45+.15));T_.forEach((o,j)=>{o.position.x=Math.sin(t*5-j*.5)*.05*j;o.position.y=.05+Math.sin(t*9-j*.5)*.02*j})};A(H,new THREE.SphereGeometry(.56,28,16,0,TAU,0,1.45),g,0,1.86,.06,1,1,1.03);for(const s of[-1,1]){const h=A(H,cone(.08,.36),b,s*.3,2.44,.05);h.rotation.z=-s*.35;A(H,sp(),lm(0xffe24a,.1),s*.2,2.26,-.32,.1);A(H,sp(),lm(0x0a0a0a,.05),s*.2,2.27,-.41,.05)}}
  if(i==7){const g=lm(0xffc02a,.16,.95,{side:THREE.DoubleSide}),v=lm(0x9a1238,.9),cr=cy(.5,.44,.42,60);{const c2=new THREE.CylinderGeometry(.52,.45,.46,72,1,true),a=c2.attributes.position;for(let j=0;j<a.count;j++)if(a.getY(j)>0)a.setY(j,.0+.27*Math.abs(Math.sin(Math.atan2(a.getX(j),a.getZ(j))*3)));c2.computeVertexNormals();A(H,c2,g,0,2.33,.03)}A(H,new THREE.TorusGeometry(.455,.05,12,48),g,0,2.13,.03).rotation.x=Math.PI/2;A(H,new THREE.SphereGeometry(.43,28,12,0,TAU,0,1.57),v,0,2.13,.03,1,.85,1);for(let j=0;j<6;j++)A(H,sp(),lm([0x18b04a,0xe01838,0x2a5cff][j%3],.05,.1),Math.sin(j*1.047)*.5,2.2,.03+Math.cos(j*1.047)*.5,.055);for(let j=0;j<18;j++){const a=j/18*TAU;A(B_,sp(),j%3?g:lm([0xe01838,0x2a5cff,0x18b04a][j%9/3|0],.05,.1),Math.sin(a)*1.3,.02,Math.cos(a)*.82,j%3?.08:.12)}for(let j=0;j<16;j++){const a=j/16*TAU;A(H,sp(),lm(j%4?0xf6f4ee:0x1a1a1a,1),Math.sin(a)*.42,1.33,.03+Math.cos(a)*.38,.13,.11,.12)}cr.dispose()}}
// a bubble around the hero while the shield is on
const bub=new THREE.Mesh(new THREE.SphereGeometry(1.75,32,24),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:TIME},vertexShader:'varying vec3 n,v;void main(){n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float t;varying vec3 n,v;void main(){float f=1.-clamp(abs(dot(normalize(n),normalize(v))),0.,1.);gl_FragColor=vec4(mix(vec3(.1,.5,1.2),vec3(.7,.3,1.4),.5+.5*sin(t*2.+n.y*4.))*pow(f+.02,2.2),1.);}'}));bub.visible=false;scene.add(bub);
const blocked=()=>{if(!(G.sh>0))return false;G.sh--;G.inv=1.1;G.shake=.4;AU.play('ping',1);for(let i=0;i<22;i++){const a=i/22*TAU;spark(P.x+Math.cos(a)*1.7,P.y+.4+Math.sin(a)*1.7,0,0x6ab8ff,2,Math.cos(a)*9,Math.sin(a)*9,0,.5)}return true};
let tcol=LK[0][4];
function extra(dt){if(lk.an)lk.an(G.time);bub.visible=G.sh>0&&hero.visible&&/run|boss|portal/.test(G.mode);bub.position.set(P.x,P.y+.45,0);bub.scale.setScalar(1+.03*Math.sin(G.time*5));tcol=LK[lsel][4]}
// ---------- shop screen ----------
const SHOP=()=>G.mode=='title'&&!$('shop').hidden;let cw=[];
function unshop(){if(G.mode!='title')return;front.forEach(k=>cast[k]&&(cast[k].visible=true));crowd.forEach((m,i)=>m.visible=cw[i])}
function shopCam(){const h=hero.position,w=W>H,d=w?6.2:6.6;cam.position.set(h.x+(w?1.6:1.9),h.y+2.2,h.z-d);const r=new THREE.Vector3(h.x+(w?(W<900?-2.7:-1.9):0),h.y+(w?.85:-.75),h.z);cam.up.set(0,1,0);cam.lookAt(r)}
function shop(){const L=save.lang?0:1,own=SM.own.includes(lsel);$('sN').textContent=LK[lsel][L];const b=$('sB');b.hidden=own;b.innerHTML=STARI+LK[lsel][2];b.classList.toggle('no',SM.c<LK[lsel][2]);$('sC').innerHTML=STARI+SM.c;$('upg').innerHTML=UP.map((u,i)=>{const l=UL(u[0]);return`<button data-i="${i}" class="${l>2?'max':SM.c<UC[l]?'no':''}"><i>${u[1]}</i><span>${u[2+L]}</span><em>${[0,1,2].map(k=>`<b class="${k<l?'on':''}"></b>`).join('')}</em><small>${l>2?'✓':STARI+UC[l]}</small></button>`}).join('');const g=GO[SM.g];$('gl').innerHTML=g?g[3+L].replace('§',g[1])+' <b>'+SM.n+'/'+g[1]+'</b> +'+g[2]+STARI:'✓✓✓'}
const turn=d=>{AU.init();AU.play('star',4);lsel=(lsel+d+LK.length)%LK.length;look(lsel);if(SM.own.includes(lsel)){SM.k=lsel;keep()}for(let i=0;i<16;i++)spark(P.x+rnd(-1,1),P.y+rnd(0,2),1,pick(CONF),2,rnd(-6,6),rnd(-6,6),2,.5);shop()};
const closeS=()=>{document.body.classList.remove('shp');$('shop').hidden=true;$('bot').hidden=false;if(lsel!=SM.k){lsel=SM.k;look(lsel)}homeX()};
press('sL',()=>turn(-1));press('sR',()=>turn(1));press('sX',closeS);press('shp',()=>{AU.init();AU.play('star',2);cw=crowd.map(m=>m.visible);document.body.classList.add('shp');$('shop').hidden=false;$('bot').hidden=true;shop()});
press('sB',()=>{if(SM.c<LK[lsel][2])return AU.play('hurt');SM.c-=LK[lsel][2];SM.own.push(lsel);SM.k=lsel;keep();AU.play('join');for(let i=0;i<30;i++)chip(P.x,P.y+1,1,pick(CONF),7);shop()});
$('upg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const u=UP[+b.dataset.i][0],l=UL(u);if(l>2)return;if(SM.c<UC[l])return AU.play('hurt');SM.c-=UC[l];SM.up[u]=l+1;keep();AU.play('power');shop()});
function homeX(){const es=save.lang;$('rshT').innerHTML=(es?'Solo jefes':'Boss rush')+(SM.rb?`<small>${es?'récord':'best'} ${SM.rb}</small>`:'');$('shpC').innerHTML=STARI+SM.c}
press('rsh',()=>{G.rush=1;G.rn=0;begin(G.start)});
look(lsel);

// ---------- frame ----------
function update(dt){
  G.roll=Math.max(0,G.roll-dt);G.rcd=Math.max(0,G.rcd-dt);G.boost=Math.max(0,G.boost-dt);if((G.chT-=dt)<0&&G.chain){G.chain=Math.max(0,G.chain-6);G.chT=1.5}
  G.time+=dt;G.t+=dt;const run=/run|boss|die|portal/.test(G.mode),sc=G.mode=='boss'?30:G.mode=='portal'?80:G.boost>0?105:40;G.speed+=(sc-G.speed)*Math.min(1,dt*2);
  if(G.mode=='title'||G.mode=='win'){G.speed=13;P.tx=Math.sin(G.time*.7)*limX*.16;P.ty=(W>H?1.7:.9)+Math.sin(G.time*1.3)*.3;
    front.forEach((k,i)=>{const g=boss(k),h=g.home;g.position.set(h[0],h[1]+Math.abs(Math.sin(G.time*(G.mode=='win'?4.5:2)+i*1.1))*(G.mode=='win'?1.6:.45),h[2]);anim(g,G.time+i*1.7,G.mode=='win'?Math.abs(Math.sin(G.time*3+i))*.8:Math.max(0,Math.sin(G.time*.9+i*2)-.6),0)});
    crowd.forEach((m,i)=>{if(m.visible){const h=m.home;m.position.set(h[0],h[1]+Math.abs(Math.sin(G.time*(G.mode=='win'?4.5:2.2)+i*1.7))*(G.mode=='win'?1.3:.4),h[2]);m.rotation.z=Math.sin(G.time*2+i)*.06}});
    if(G.mode=='win'&&Math.random()<dt*7){const x=rnd(-16,16),y=rnd(8,18);boom(x,y,-22,1.6,pick(CONF));AU.play('pop')}}
  for(let i=0;i<G.Q.length;i++){const q=G.Q[i];if(G.t>=q.t){G.Q.splice(i--,1);q.f()}}
  // player
  if(run){const k=limX*2.1*dt;if(keys.ArrowLeft||keys.KeyA)P.tx-=k;if(keys.ArrowRight||keys.KeyD)P.tx+=k;if(keys.ArrowUp||keys.KeyW)P.ty+=k*.75;if(keys.ArrowDown||keys.KeyS)P.ty-=k*.75;P.tx=clamp(P.tx,-limX,limX);P.ty=clamp(P.ty,1.3,8)}
  const f=1-Math.exp(-dt*13),ox=P.x,oy=P.y;P.x+=(P.tx-P.x)*f;P.y+=(P.ty-P.y)*f;P.vx+=((P.x-ox)/dt-P.vx)*Math.min(1,dt*9);P.vy+=((P.y-oy)/dt-P.vy)*Math.min(1,dt*9);
  G.inv=Math.max(0,G.inv-dt);
  hero.position.set(P.x,P.y,0);hero.rotation.set(clamp(P.vy*.035,-.5,.5)+Math.sin(G.time*3)*.03,-clamp(P.vx*.02,-.35,.35),-clamp(P.vx*.045,-.9,.9)-(G.roll>0?G.rdir*TAU*(1-(G.roll/.55)**2):0));if(G.roll>0)for(let i=0;i<2;i++){const a=G.roll*30+i*Math.PI;spark(P.x+Math.cos(a)*1.7,P.y+.3+Math.sin(a)*1.7,.3,0x7affea,1.7,0,0,14,.3)}hero.kid.rotation.z=-clamp(P.vx*.02,-.4,.4);
  if(G.mode!='over')hero.visible=!(G.inv>0&&!ally&&G.mode!='die'&&Math.sin(G.time*42)>.35);
  shadow.position.set(P.x,.12,-.3);shadow.scale.set(1.5-P.y*.05,1,1.1-P.y*.04);shadow.visible=q<1&&G.mode!='over';
  if(G.mode!='over')for(const s of[-1,1])if(Math.random()<dt*60)spark(P.x+s*.84,P.y-.04,.8,pick(tcol),rnd(.3,.55),rnd(-1,1),rnd(-1,1),rnd(9,16),.2);
  // cape: a ribbon that trails behind
  cp[0].set(P.x-Math.sin(hero.rotation.z)*1.4,P.y+1.08,.36);for(let i=1;i<=SEG;i++){const a=cp[i-1],b=cp[i];b.z+=26*dt;b.y+=Math.sin(G.time*13-i*.9)*dt*2.4;const dx=b.x-a.x,dy=b.y-a.y,dz=Math.max(.1,b.z-a.z),l=Math.hypot(dx,dy,dz)||1,L=.24;b.set(a.x+dx/l*L,a.y+dy/l*L,a.z+dz/l*L)}
  const ca=cape.geometry.attributes.position;for(let i=0;i<=SEG;i++){const w=.27*(1+i*.07),c=cp[i];ca.setXYZ(i*2,c.x-w,c.y,c.z);ca.setXYZ(i*2+1,c.x+w,c.y+Math.sin(i+G.time*8)*.06,c.z)}ca.needsUpdate=true;cape.geometry.computeVertexNormals();cape.visible=hero.visible;
  if(SHOP()){front.forEach(k=>cast[k]&&(cast[k].visible=false));crowd.forEach(m=>m.visible=false);const h=hero.position;hero.rotation.set(0,Math.sin(G.time*.6)*.7,0)}else if(SHOP.was)unshop();SHOP.was=SHOP();extra(dt);
  // scenery
  for(const c of chunks){c.position.z+=G.speed*dt;if(c.position.z>LEN+26)c.position.z-=LEN*4}
  if(G.mode=='run')waves();if(B&&(G.mode=='boss'||G.mode=='over'))bossTick(dt);if(B&&G.mode=='die'){B.t+=dt;B.hit=Math.random();B.g.lit.emissive.setScalar(B.hit*.6);B.g.position.set(B.x+rnd(-.5,.5),B.y-G.t*1.5,B.z);B.g.rotation.z=Math.sin(G.t*20)*.08;anim(B.g,B.t*3,1,1)}
  if(G.mode=='portal'){portal.position.z+=95*dt;portal.rotation.z+=dt*1.5;P.tx*=1-dt*3;P.ty+=(5.2-P.ty)*dt*3;if(portal.position.z>2){flash(1);G.shake=.5;enter(G.nx)}}
  // shooting
  if(/run|boss/.test(G.mode)){G.fire-=dt;if(G.fire<=0&&!(B&&B.mode=='in')){const w=G.weap;G.fire=.12;G.tick=(G.tick||0)+1;const n=w==0?[0,2,3,4,5][G.wl]:w==3?[0,3,5,6,7][G.wl]:2;for(let i=0;i<n;i++){const o=(i-(n-1)/2);if(w==3&&G.tick%2)break;bolts.push({x:P.x+o*(w==3?.3:.55),y:P.y+.1,z:-1.6,vx:o*(w==3?4.2:n>2?1.7:0),vy:0,d:w==3?1.5:1,c:w==3?0xffc02a:G.wl>3?0xff9af0:0xfff08a,free:w==3})}AU.play('shot');
      if(w==1&&G.tick%3==0){for(const s of G.wl>2?[-1,1,0]:[-1,1])bolts.push({x:P.x+s*1.1,y:P.y,z:-1,vx:s*9,vy:5,d:3+G.wl*.7,c:0xff7a2a,home:1,rk:1,fat:1.5,sp:70});AU.play('rocket')}
      if(w==2&&G.tick%2==0)zap()}
    for(const p of G.pals){p.f-=dt;if(p.f<=0&&!p.big){p.f=.62;bolts.push({x:p.x,y:p.y+.7,z:p.z-1,vx:0,vy:0,d:1.3,c:CONF[p.i%5]})}}}
  const tg=G.E.filter(e=>(e.type=='mini'||e.type=='big')&&e.z<-4&&e.z>-105);
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];let best=null,bd=b.home?15:4.4;if(!b.free)for(const e of tg){if(e.dead||e.z>b.z||(b.pc&&B))continue;const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<bd){bd=d;best=e}}
    const hm=b.home?32:11;if(b.rk){b.vx*=1-dt*4;b.vy*=1-dt*4;if(Math.random()<dt*50)spark(b.x,b.y,b.z+1,pick([0xff9a3a,0xffd23f,0x887766]),1.6,0,.6,6,.4)}if(best){b.x+=clamp(best.x-b.x,-1,1)*dt*hm;b.y+=clamp(best.y-b.y,-1,1)*dt*hm}else if(B&&B.mode!='die'&&!b.free){b.x+=clamp(B.x+B.bx-b.x,-1,1)*dt*9;b.y+=clamp(B.y+12-b.y,-1,1)*dt*9}
    const z0=b.z;b.z-=(b.sp||125)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;let hit=b.z<-125;
    for(const e of G.E){if(hit)break;if(e.dead||!/mini|big|obs/.test(e.type)||e.z>z0+1||e.z<b.z-1)continue;if(e.type=='obs'?Math.abs(e.x-b.x)<e.r&&e.z>-100:Math.hypot(e.x-b.x,e.y-b.y)<e.r+.35){hit=true;spark(b.x,b.y,e.z+1.2,0xffffff,1.6,0,0,0,.12);if(e.type!='obs'){e.hp-=b.d||20;e.sq=1;if(b.rk){boom(e.x,e.y,e.z,1.3,0xff8a3a);for(const f of G.E)if(f!=e&&!f.dead&&/mini|big/.test(f.type)&&Math.hypot(f.x-e.x,f.y-e.y,(f.z-e.z)*.5)<4.5){f.hp-=3;if(f.hp<=0)kill(f)}}if(e.hp<=0)kill(e);else if(Math.random()<.4)AU.play('hit')}}}
    if(!hit&&B&&b.z<B.z+B.bz+5&&Math.abs(b.x-B.x-B.bx)<8.5&&b.y>B.y-1&&b.y<B.y+B.g.top*SCL){hit=true;hitBoss(b.pc?B.max*b.pc:b.d);if(b.fat){boom(b.x,b.y,B.z+B.bz+7,b.pc?2.4:1,b.c);G.shake=Math.max(G.shake,b.pc?.8:.15);if(b.pc)AU.play('boom')}spark(b.x,b.y,B.z+B.bz+6.5,b.c,rnd(2,4),rnd(-4,4),rnd(-4,4),6,.16);if(Math.random()<.25)AU.play('hit')}
    if(hit)bolts.splice(i,1)}
  // things
  for(const e of G.E){if(e.dead)continue;e.t+=dt;const z0=e.z;e.z+=(e.type=='mark'?0:e.type=='big'?e.vz:G.speed*(e.type=='mini'?.92:1))*dt;if(e.vx!==undefined){e.x+=e.vx*dt;e.y+=e.vy*dt}
    const m=e.m,ty=e.type;
    if(ty=='mini'){if(e.fn)e.fn(e,e.t);e.sq=Math.max(0,(e.sq||0)-dt*6);m.rotation.set(Math.sin(e.t*5+e.ph)*.15,Math.sin(e.t*3+e.ph)*.35,Math.sin(e.t*4+e.ph)*.25);m.scale.setScalar(1.25+e.sq*.3);e.fire-=dt;if(e.fire<0&&e.z<-34&&e.z>-100&&G.mode=='run'){e.fire=9;orb(e.x,e.y,e.z,P.x,P.y,-e.z/62)}}
    else if(ty=='star'){m.rotation.y=G.time*4+e.k*.4;if(e.z>-16&&G.mode!='over'){e.x+=(P.x-e.x)*dt*4*(Math.abs(P.x-e.x)<(G.boost>0?20:4.4+UL('magnet')*2.6));e.y+=(P.y+.5-e.y)*dt*4*(Math.abs(P.y-e.y)<(G.boost>0?20:4.4+UL('magnet')*2.6))}}
    else if(ty=='ring')m.rotation.z=G.time*1.6;else if(ty=='pow'||ty=='heart'){m.rotation.y=Math.sin(G.time*3)*.6;m.scale.setScalar(1.25+Math.sin(G.time*8)*.09)}
    else if(ty=='big'){m.rotation.z+=e.spin*dt;m.rotation.x+=dt*2;if(Math.random()<dt*30)spark(e.x,e.y,e.z-1,GAMES[G.w].w.orb,2.4,0,0,0,.35)}
    else if(ty=='mark'){const k=1-e.t/e.T;m.scale.setScalar(.8+k*1.5);m.rotation.z=G.time*3;m.visible=k<.92;if(k<0||e.own.dead)drop(e)}
    m.position.set(e.x,e.y,e.z);
    if(z0<1.2&&e.z>-1.2&&ty!='mark'&&G.mode!='over'){const d=ty=='obs'?Math.abs(e.x-P.x):Math.hypot(e.x-P.x,e.y-P.y-.4);
      if(d<e.r+(ty=='obs'?.75:.55)){if(ty=='star'){G.pts++;count('star');G.sup=Math.min(1,G.sup+.012);AU.play('star',e.k%8);spark(e.x,e.y,0,0xffd23f,2.4);drop(e)}
        else if(ty=='ring'){gain(5);count('ring');if(e.k==0)G.ringRun=1;else G.ringRun++;if(e.k==3&&G.ringRun>=4){G.boost=2.4;AU.play('portal');G.shake=.5;flash(.35,'#ffe9a0')}G.sup=Math.min(1,G.sup+.12);AU.play('ring',e.k);for(let i=0;i<18;i++){const a=i/18*TAU;spark(e.x+Math.cos(a)*2.5,e.y+Math.sin(a)*2.5,0,pick([0xffd23f,0xff5aa5]),1.6,Math.cos(a)*9,Math.sin(a)*9,0,.45)}drop(e)}
        else if(ty=='pow'){G.wl=Math.min(4,G.wl+1);G.weap=e.w;gain(10);wicon();AU.play('power');boom(e.x,e.y,0,1,0x5ad8ff);drop(e)}
        else if(ty=='heart'){G.hp=Math.min(HM(),G.hp+1);AU.play('power');boom(e.x,e.y,0,1,0xff5a7a);drop(e)}
        else if(G.roll>0&&ty=='big'){drop(e);reflect(e.x,e.y,0,1)}else if(G.boost>0&&ty!='obs')kill(e);else{if(ty!='obs')kill(e,G.roll>0?0:1);hurt()}}}
    if(e.z>12&&!e.dead)drop(e)}
  G.E=G.E.filter(e=>!e.dead);
  for(let i=orbs.length-1;i>=0;i--){const o=orbs[i],z0=o.z;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(G.roll>0&&o.z>-3.5&&o.z<1.5&&Math.hypot(o.x-P.x,o.y-P.y-.35)<2.5){reflect(o.x,o.y,0);orbs.splice(i,1);continue}if(z0<.4&&o.z>-.6&&Math.hypot(o.x-P.x,o.y-P.y-.35)<.8){hurt();orbs.splice(i,1);continue}if(o.z>9)orbs.splice(i,1)}
  // gang
  const wide=limX>5;G.pals.forEach((p,i)=>{const s=i%2?1:-1,r=i>>1;let tx_=P.x+s*(2.7+r*(wide?1.5:.9)),ty=P.y+.3-r*1.15+(i==4?2.4:0)+Math.sin(G.time*2.6+i)*.22,k=1-Math.exp(-dt*(5-r));if(p.big){p.big-=dt*.75;if(p.big<0)p.big=0;k*=.35}
    p.x+=(tx_-p.x)*k;p.y+=(ty-p.y)*k;p.z+=(.6+r*.9-p.z)*k;p.g.position.set(p.x,p.y-.6,p.z);p.g.scale.setScalar(.135+(p.big||0)*1.2);p.g.rotation.set(0,Math.PI*(1-(p.big||0))+Math.sin(G.time*2+i)*.25,-clamp(P.vx*.03,-.5,.5))});
  // super: the newest friend charges through
  if(ally){const a=ally;a.t+=dt;const z=16-a.t*58;a.g.position.set(a.x,a.g.scale.x>3?4:-.5+Math.abs(Math.sin(a.t*9))*1.4,z);a.g.rotation.z=Math.sin(a.t*16)*.1;for(let i=0;i<3;i++)spark(a.x+rnd(-5,5),rnd(1,11),z+4,pick(CONF),rnd(2,5),0,3,12,.5);
    for(const e of G.E)if(/mini|big/.test(e.type)&&!e.dead&&e.z>z-6)kill(e);G.E=G.E.filter(e=>!e.dead);for(let i=orbs.length-1;i>=0;i--)if(orbs[i].z>z-5){spark(orbs[i].x,orbs[i].y,orbs[i].z,0xffd23f,2);orbs.splice(i,1)}
    if(B&&!a.hit&&z<B.z+9){a.hit=1;boom(B.x,B.y+10,B.z+8,3.4);G.shake=1.4;AU.play('boom');hitBoss(B.max*.17)}
    if(a.t>(B||a.hit?.98:2.2)){scene.remove(a.g);ally=null}}
  G.shake=Math.max(0,G.shake-dt*1.8)}
function kill(e,crash){drop(e);boom(e.x,e.y,e.z,e.type=='big'?1.6:1.1,GAMES[G.w].w.orb);AU.play('pop');if(!crash){if(e.type=='mini')count('mini');gain(e.type=='big'?3:2);G.sup=Math.min(1,G.sup+.022)}}

function draw(dt){
  const t=G.time;TIME.value=t;SCROLL.value=(SCROLL.value+G.speed*dt)%13000;fin.uniforms.tm.value=t%7;BEND.value.x=calm?0:Math.sin(t*.13)*.00042;
  let i=0;const kind=flk.kind;for(const f of fl){f[2]+=(G.speed*.75)*dt;f[1]+=(kind=='bubble'||kind=='ember'?2.4:kind=='note'?.4:-3)*dt;f[0]+=Math.sin(t*1.4+f[3])*dt*1.5;if(f[2]>8){f[2]=-130;f[0]=rnd(-34,34)}if(f[1]<0)f[1]=30;if(f[1]>30)f[1]=0;D.position.set(f[0],f[1],f[2]);D.rotation.set(t+f[3],t*1.3,f[3]);const s=kind=='snow'?1.1:kind=='bubble'?1.3:.95;D.scale.set(s,s*(kind=='hay'?.35:1),s*(kind=='hay'?2.4:1));D.updateMatrix();flk.setMatrixAt(i++,D.matrix)}flk.instanceMatrix.needsUpdate=true;
  D.rotation.set(0,0,0);
  for(i=0;i<NP;i++){const p=ps[i];if(p.l>0){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=Math.max(0,p.l/p.m);D.position.set(p.x,p.y,p.z);D.scale.setScalar(Math.max(.001,p.s*(.3+k*.7)));col.set(p.c).multiplyScalar(k*.62);pg.setColorAt(i,col)}else D.scale.setScalar(.0001);D.updateMatrix();pg.setMatrixAt(i,D.matrix)}pg.instanceMatrix.needsUpdate=pg.instanceColor.needsUpdate=true;
  for(i=0;i<NC;i++){const p=cs[i];if(p.l>0){p.l-=dt;p.vy-=16*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.q*dt;D.position.set(p.x,p.y,p.z);D.rotation.set(p.r,p.r*1.3,p.r*.7);D.scale.setScalar(Math.min(1,p.l*2)*1.25);cf.setColorAt(i,col.set(p.c))}else D.scale.setScalar(.0001);D.updateMatrix();cf.setMatrixAt(i,D.matrix)}cf.instanceMatrix.needsUpdate=cf.instanceColor.needsUpdate=true;D.rotation.set(0,0,0);
  for(i=0;i<NB;i++){const b=bolts[i];if(b){D.position.set(b.x,b.y,b.z);D.scale.setScalar(b.fat||1);bg.setColorAt(i,col.set(b.c))}else D.scale.setScalar(.0001);D.updateMatrix();bg.setMatrixAt(i,D.matrix)}bg.instanceMatrix.needsUpdate=bg.instanceColor.needsUpdate=true;
  for(i=0;i<NO;i++){const o=orbs[i];if(o){D.position.set(o.x,o.y,o.z);D.scale.setScalar(o.s*(1+Math.sin(t*16+i)*.1));og.setColorAt(i,col.set(0xffffff));oh.setColorAt(i,col.set(o.c))}else D.scale.setScalar(.0001);D.updateMatrix();og.setMatrixAt(i,D.matrix);if(o)D.scale.setScalar(3*o.s);D.updateMatrix();oh.setMatrixAt(i,D.matrix)}og.instanceMatrix.needsUpdate=oh.instanceMatrix.needsUpdate=oh.instanceColor.needsUpdate=true;
  const fast=clamp((G.speed-24)/50,0,1);sl.visible=fast>.05;for(i=0;i<NS;i++){const s=sp[i];s[2]+=G.speed*3.2*dt;if(s[2]>14){s[2]=-160;s[0]=rnd(TAU)}D.position.set(Math.cos(s[0])*s[1],5+Math.abs(Math.sin(s[0]))*s[1],s[2]);D.scale.set(1,1,1+fast*2);D.updateMatrix();sl.setMatrixAt(i,D.matrix);sl.setColorAt(i,col.setScalar(.1+fast*.4))}sl.instanceMatrix.needsUpdate=sl.instanceColor.needsUpdate=true;
  if(zone.visible)zone.material.opacity=.2+Math.abs(Math.sin(t*14))*.24;
  const sh=(calm?.15:.55)*G.shake,ttl=G.mode=='title'||G.mode=='win',tall=W<H*.95;
  G.slowT=Math.max(0,G.slowT-dt/Math.max(.05,G.slow));fin.uniforms.bl.value=calm?0:clamp((G.boost>0?1.5:0)+(G.mode=='portal'?1.1:0)+(ally?.5:0),0,1.6);G.hu=Math.max(0,G.hu-dt*1.6);fin.uniforms.hu.value=calm?0:G.hu;if(ttl){cam.position.set(Math.sin(t*.35)*1.6,tall?5.6:4.2,dist-(tall?2:1.5));cam.rotation.set(0,0,0);cam.lookAt(0,tall?4.6:4.6,-14)}
  else{cam.position.set(P.x*.62+rnd(-sh,sh),2.9+P.y*.62+rnd(-sh,sh),dist);cam.lookAt(P.x*.42,2.1+P.y*.62+(G.mode=='boss'?1:0),-26);cam.rotation.z=calm?0:-clamp(P.vx*.0045,-.09,.09)}
  if(SHOP())shopCam();
  const fv=62+(calm?0:G.mode=='portal'?26*Math.min(1,G.t):0)+(ally?6:0);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*.12;cam.updateProjectionMatrix()}
  const cine=B&&G.mode=='boss'&&!calm?clamp(1-(B.t-1.5)/.7,0,1)*clamp(B.t/.25,0,1):0;if(cine>0){const k=cine*cine*(3-2*cine),fy=B.y+B.g.my*SCL,cx=B.x+7-B.t*3.4,p=new THREE.Vector3(cx,fy-3+B.t*1.2,B.z+(tall?27:21)),q0=cam.quaternion.clone(),p0=cam.position.clone();cam.position.copy(p);cam.lookAt(B.x,fy,B.z);const q1=cam.quaternion.clone();cam.position.lerpVectors(p0,p,k);cam.quaternion.copy(q0).slerp(q1,k)}
  sky.position.copy(cam.position);if(!$('hud').hidden)hud();show()}
let last=0,acc=0,fr=0,stop=false;
function frame(n){if(stop)return;requestAnimationFrame(frame);const raw=(n-last)/1000;last=n;const dt=clamp(raw,.001,.04);
  if(raw<.25){acc+=raw;if(++fr>=70){if(acc/fr>.025&&q>0){q--;size()}acc=fr=0}}
  if(G.paused)return;const sl=G.slow*(G.slowT>0?.3:1);update(dt*sl);draw(dt*sl)}
size();
const boot=d=>{if(d&&d.pals&&d.pals.length>save.pals.length)save.pals=d.pals.filter(i=>ix(i)>=0);document.documentElement.style.setProperty('--faces',`url(${FACES})`);G.start=Math.max(0,nextGame(N-1));toTitle();if(!self.__still)requestAnimationFrame(frame)};
const h=window.agHot;if(h&&h.snapshot)h.snapshot(()=>({pals:save.pals}));if(h&&h.ready)h.ready(boot);else boot(h&&h.data);
// Used by the tools to draw the album pictures with the real materials.
async function sheet(px,head){await Promise.all(GAMES.map(g=>loadSculpt(g.id)));const s=new THREE.Scene(),A=document.createElement('canvas');A.width=A.height=px*7;const x=A.getContext('2d'),box=[];relight(GAMES[ix('follow')].w);s.environment=scene.environment;const l=new THREE.DirectionalLight(0xfff0e0,1.15),l2=new THREE.DirectionalLight(0xc8d8ff,.9);l.position.set(-5,8,9);l2.position.set(7,5,-7);s.add(l,l2);
  const b0=BEND.value.y;BEND.value.set(0,0);R.setPixelRatio(1);R.setSize(px*2,px*2,false);R.setClearColor(0,0);R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;const c=new THREE.PerspectiveCamera(24,1,.1,200);R.setRenderTarget(null);
  for(let i=0;i<N;i++){const g=GAMES[i].boss();s.add(g);g.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(g);if(head){const hb=g.P.head?new THREE.Box3().setFromObject(g.P.head):bx,w=Math.min(8.5,Math.max(5.6,hb.max.x-hb.min.x)*.98),cy=GAMES[i].old==4?5.2:(hb.min.y+hb.max.y)/2;c.position.set(1.5,cy+.4,w/2/.2126+2.5);c.lookAt(0,cy,0)}
    else{const h=Math.max(bx.max.y-bx.min.y,bx.max.x-bx.min.x)*1.05,cy=(bx.min.y+bx.max.y)/2;box[i]=[+h.toFixed(1),+bx.min.y.toFixed(1)];c.position.set(0,cy,h/2/.2126*1.04+2);c.lookAt(0,cy,0)}
    R.render(s,c);x.drawImage(R.domElement,(i%7)*px,(i/7|0)*px,px,px);s.remove(g)}
  R.toneMapping=THREE.NoToneMapping;R.outputEncoding=THREE.LinearEncoding;BEND.value.y=b0;size();return[A.toDataURL('image/webp',.88),box]}
self.gameMash={SM,look,turn,shop,enter,spawnBoss,hero,LK,lineup,front:()=>front,set lsel(v){lsel=v;look(v)},killBoss,cam,scene,show,sheet,roll,save,GAMES,cast,toTitle,G,P,update,draw,begin,superGo,orbs,setQ(v){q=v;size()},get B(){return B},get limX(){return limX}};
}
