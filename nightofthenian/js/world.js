// Shared helpers, materials and the night forest.
const T3=THREE,V3=(x,y,z)=>new T3.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let _s=12345;const rnd=()=>(_s=(_s*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(hash(i,j),hash(i+1,j),f),lerp(hash(i,j+1),hash(i+1,j+1),f),g)};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(;o--;){s+=a*vnoise(x,y);x=x*2.03+7;y=y*2.03+3;a*=.5}return s};
const uTime={value:0};
const canvasTex=(w,h,f,srgb=true,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);if(srgb)t.encoding=T3.sRGBEncoding;t.wrapS=t.wrapT=T3.RepeatWrapping;if(rep)t.repeat.set(...rep);t.anisotropy=8;return t};
const speckle=(g,w,h,n,cols,s=2)=>{for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*w,Math.random()*h,Math.random()*s+.5,Math.random()*s+.5)}};
const std=(o)=>new T3.MeshStandardMaterial(o);
const mesh=(g,m,x=0,y=0,z=0,p,shadow=true)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=shadow;if(p)p.add(o);return o};
const box=(w,h,d,m,x,y,z,p)=>mesh(new T3.BoxGeometry(w,h,d),m,x,y,z,p);
// average the normals of faces that meet at a gentle angle, so edges look rounded
function soft(g,cosA=.6){const p=g.attributes.position,n=g.attributes.normal,m={},k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(4)).join();for(let i=0;i<p.count;i++)(m[k(i)]??=[]).push(V3(n.getX(i),n.getY(i),n.getZ(i)));for(let i=0;i<p.count;i++){const a=V3(n.getX(i),n.getY(i),n.getZ(i)),s=V3();for(const b of m[k(i)])if(a.dot(b)>cosA)s.add(b);s.normalize();n.setXYZ(i,s.x,s.y,s.z)}return g}
function roundBox(w,h,d,r=.05,seg=3){const v=Math.min(r*.8,d*.3),s=new T3.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const g=new T3.ExtrudeGeometry(s,{depth:d-2*v,bevelEnabled:true,bevelSize:v,bevelThickness:v,bevelOffset:-v,bevelSegments:seg,curveSegments:seg+2});g.translate(0,0,-d/2+v);return soft(g,.75)}
const glowTex=canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#fff');r.addColorStop(.2,'rgba(255,255,255,.55)');r.addColorStop(.5,'rgba(255,255,255,.12)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const glow=(col,s,op=1)=>{const m=new T3.Sprite(new T3.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,blending:T3.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(s,s,1);return m};

/* ---- sky ---- */
function makeSky(){
  const m=new T3.ShaderMaterial({side:T3.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T3.Color()},mid:{value:new T3.Color()},low:{value:new T3.Color()},sun:{value:V3(1,.2,0)},sunC:{value:new T3.Color()},stars:{value:0},t:uTime},
  vertexShader:'varying vec3 d;void main(){d=(modelMatrix*vec4(position,0.)).xyz;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 top,mid,low,sun,sunC;uniform float stars,t;
  float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+vec2(1,1),1.)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.18,y));c=mix(c,top,smoothstep(.12,.75,y));
  float s=max(dot(v,normalize(sun)),0.);c+=sunC*(pow(s,900.)*14.+pow(s,60.)*.55+pow(s,8.)*.28);
  vec2 q=v.xz/(max(v.y,0.)+.18)*2.2;float cl=n2(q)*.5+n2(q*2.1+4.)*.27+n2(q*4.3)*.15+n2(q*9.)*.08;cl=smoothstep(.5,.82,cl)*smoothstep(0.02,.2,v.y);c=mix(c,(low*.7+sunC*(.25+.8*pow(s,4.)))+mid*.35,cl*.62*(1.-smoothstep(0.,.3,stars)));
  vec3 g=floor(v*210.);float k=step(.9977,h(g));c+=k*stars*vec3(.5,.55,.7)*(.6+.4*sin(t*2.+h(g+3.)*40.))*smoothstep(.05,.4,v.y);
  gl_FragColor=vec4(c,1.);}`});
  const o=new T3.Mesh(new T3.SphereGeometry(100,40,24),m);o.frustumCulled=false;o.renderOrder=-10;return o}
const SKY={day:['#2f6fb0','#9cc3da','#f2dcb6','#ffd9a0',0],sunset:['#27365f','#b0607a','#ff9a4a','#ff8a3a',0],dusk:['#0a1024','#1d2340','#6b3440','#a04028',.25],night:['#000001','#010102','#020203','#000000',.5],dawn:['#3b5f94','#e8a58e','#ffcf86','#ffb060',0]};
const lin=h=>new T3.Color(h).convertSRGBToLinear();
function skyMix(sky,a,b,t){const u=sky.material.uniforms,A=SKY[a],B=SKY[b];['top','mid','low','sunC'].forEach((k,i)=>u[k].value.copy(lin(A[i])).lerp(lin(B[i]),t));u.stars.value=lerp(A[4],B[4],t)}

/* ---- karst peaks, the stone towers of southern China ---- */
function karst(seed,h,r){const R=36,HS=40,g=new T3.CylinderGeometry(1,1,1,R,HS,true),p=g.attributes.position,col=new Float32Array(p.count*3),lean=(hash(seed,1)-.5)*.35;
  for(let i=0;i<p.count;i++){const y=p.getY(i)+.5,a=Math.atan2(p.getZ(i),p.getX(i)),ca=Math.cos(a),sa=Math.sin(a);
    const n=fbm(ca*1.6+seed*9,sa*1.6+y*3.5+seed,5),n2=fbm(ca*6+seed*3,sa*6+y*13,3),rib=Math.abs(fbm(ca*4+seed,sa*4+seed,2)-.45)*1.2;
    let k=Math.pow(Math.max(0,1-Math.pow(y,2.6+hash(seed,2)*2)),.52)*(.55+n*.75+rib*.25*(1-y))+(n2-.45)*.16*(1-y);k=Math.max(k,0)*(1+.55*Math.pow(1-y,4));
    p.setXYZ(i,ca*k*r+lean*y*y*r,y*h*(1+.08*n),sa*k*r*(.75+hash(seed,3)*.4));
    const rock=smooth(.47,.6,n2*.55+n*.5)*(1-smooth(.75,1,y)),s=.75+n2*.6;col.set([lerp(.055,.36,rock)*s,lerp(.115,.33,rock)*s,lerp(.04,.28,rock)*s],i*3)}
  g.setAttribute('color',new T3.BufferAttribute(col,3));g.computeVertexNormals();return g}
const karstMat=std({vertexColors:true,roughness:1,side:T3.DoubleSide});
karstMat.bumpMap=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=60+Math.random()*150|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,2+Math.random()*6,3+Math.random()*9,0,0,7);g.fill()}},false,[16,8]);karstMat.bumpScale=.35;
karstMat.map=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#bbb';g.fillRect(0,0,w,h);for(let i=0;i<6000;i++){const v=110+Math.random()*145|0;g.fillStyle=`rgba(${v},${v},${v},.55)`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,1+Math.random()*5,0,7);g.fill()}},true,[14,7]);

/* ---- bamboo ---- */
function bambooParts(){
  const stemT=canvasTex(64,512,(g,w,h)=>{const l=g.createLinearGradient(0,0,w,0);l.addColorStop(0,'#4b5a2c');l.addColorStop(.5,'#6f7d42');l.addColorStop(1,'#465428');g.fillStyle=l;g.fillRect(0,0,w,h);speckle(g,w,h,900,['rgba(40,50,15,.25)','rgba(200,205,120,.18)'],3);for(let y=0;y<h;y+=128){g.fillStyle='#d9dcae';g.fillRect(0,y,w,4);g.fillStyle='#3c4a1a';g.fillRect(0,y+4,w,5);const q=g.createLinearGradient(0,y+9,0,y+50);q.addColorStop(0,'rgba(225,230,190,.5)');q.addColorStop(1,'rgba(225,230,190,0)');g.fillStyle=q;g.fillRect(0,y+9,w,42)}});
  const leafT=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<30;i++){g.save();g.translate(128+(Math.random()-.5)*70,60+Math.random()*90);g.rotate((Math.random()-.5)*3.4);const L=55+Math.random()*55,c=70+Math.random()*60|0;g.fillStyle=`rgb(${c*.72|0},${c*.98|0},${c*.4|0})`;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(9,L*.35,0,L);g.quadraticCurveTo(-9,L*.35,0,0);g.fill();g.strokeStyle='rgba(215,225,150,.4)';g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,L);g.stroke();g.restore()}});
  const S={p:[],n:[],u:[],i:[]},Lf={p:[],n:[],u:[],i:[]};
  for(let k=0;k<9;k++){const a=rr(0,6.3),d=rr(.1,1.5),x0=Math.cos(a)*d,z0=Math.sin(a)*d,h=rr(6,10.5),bx=rr(-1,1),bz=rr(-1,1),r=rr(.035,.06),at=t=>[x0+bx*t*t*1.5,h*t-(t*t*.4),z0+bz*t*t*1.5];
    const b=S.p.length/3;for(let j=0;j<=8;j++){const t=j/8,c=at(t),q=r*(1-t*.75);for(let e=0;e<=7;e++){const w=e/7*6.2832;S.p.push(c[0]+Math.cos(w)*q,c[1],c[2]+Math.sin(w)*q);S.n.push(Math.cos(w),0,Math.sin(w));S.u.push(e/7,t*h/2)}}
    for(let j=0;j<8;j++)for(let e=0;e<7;e++){const v=b+j*8+e;S.i.push(v,v+8,v+1,v+1,v+8,v+9)}
    for(let q=0;q<17;q++){const t=rr(.32,1),c=at(t),s=rr(.45,.95),w=rr(0,6.3),tl=rr(-.5,.2),o=rr(.05,.45),cx=c[0]+Math.cos(w)*o,cz=c[2]+Math.sin(w)*o,ux=-Math.sin(w),uz=Math.cos(w),b2=Lf.p.length/3,vy=Math.cos(tl),vx=Math.cos(w)*Math.sin(tl),vz=Math.sin(w)*Math.sin(tl);
      for(const[e,f]of[[-1,0],[1,0],[1,-2],[-1,-2]]){Lf.p.push(cx+ux*e*s*.6+vx*f*s*.5,c[1]+s*.3+vy*f*s*.5,cz+uz*e*s*.6+vz*f*s*.5);Lf.n.push(Math.cos(w)*.5,.8,Math.sin(w)*.5);Lf.u.push((e+1)/2,1+f/2)}Lf.i.push(b2,b2+1,b2+2,b2,b2+2,b2+3)}}
  const G=o=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(o.u,2));g.setIndex(o.i);return g};
  return[{g:G(S),m:std({map:stemT,roughness:.5})},{g:G(Lf),m:sway(std({map:leafT,alphaTest:.35,side:T3.DoubleSide,roughness:.7}),.004)}]}
function sway(m,a){m.onBeforeCompile=s=>{s.uniforms.uT=uTime;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  float sw=sin(uT*1.1+instanceMatrix[3].x*.7+instanceMatrix[3].z*.5+position.y*.35)+.5*sin(uT*2.7+position.x*2.);transformed.x+=sw*${a.toFixed(4)}*position.y;transformed.z+=sw*${(a*.6).toFixed(4)}*position.y;
  #endif`);
  // thin needles fade out in small mip levels: lift their alpha with distance
  s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','{vec2 tx=vUv*512.;float lod=.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))+1e-6);diffuseColor.a*=1.+max(0.,lod)*.75;}\n#include <alphatest_fragment>')};m.customProgramCacheKey=()=>'sway'+a;return m}

/* ---- instanced sets that only draw what the player can see ---- */
class Scatter{
  constructor(parts,scene,radius,cap,shadow=true){this.items=[];this.r=radius;this.cap=cap;this.ms=parts.map(p=>{const m=new T3.InstancedMesh(p.g,p.m,cap);m.frustumCulled=false;m.castShadow=shadow&&!(radius>50&&/twig/.test(p.m.name));m.receiveShadow=true;m.count=0;scene.add(m);return m})}
  add(x,y,z,ry,s,sy=s,tx=0,tz=0){const m=new T3.Matrix4().compose(V3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(tx,ry,tz)),V3(s,sy,s));this.items.push({x,y,z,m,s})}
  update(px,pz,dx,dz,cos,k=1){const R=this.r*k,l=[];for(const i of this.items){const x=i.x-px,z=i.z-pz,d=x*x+z*z;if(d>R*R)continue;if(d>64&&(x*dx+z*dz)<cos*Math.sqrt(d)-3)continue;i.d=d;l.push(i)}
    const cap=Math.ceil(this.cap*(W.full?1:this.r>40?.5:.62));if(l.length>cap){l.sort((a,b)=>a.d-b.d);l.length=cap}for(const m of this.ms){l.forEach((i,n)=>m.setMatrixAt(n,i.m));m.count=l.length;m.instanceMatrix.needsUpdate=true}}
}
const A={};// loaded assets
const partsOf=(name)=>{const o=A.forest.scene.getObjectByName(name),r=[];o.traverse(m=>{if(m.isMesh)r.push({g:m.geometry,m:m.material})});return r};

/* ---- night forest ---- */
const CAMP={x:0,z:2},RUIN={x:46,z:44};
const SPOTS={leo:[-44,26],amina:[34,-10],sam:[43,38],kai:[-22,58]};
const roadY=8.2;
function H(x,z){let h=(fbm(x*.035+9,z*.035+4,4)-.47)*9+(fbm(x*.16,z*.16,3)-.45)*.9;const c=Math.hypot(x-CAMP.x,z-CAMP.z);h*=smooth(6,24,c);const r=Math.hypot(x-RUIN.x,z-RUIN.z);h=lerp(h,1.2,1-smooth(8,17,r));h=lerp(h,roadY,smooth(-20,-37,z));if(z<-46)h=lerp(roadY,roadY+7+fbm(x*.08,z*.08)*9,smooth(-46,-58,z));return h}
const trail=(x,z)=>{let m=9;for(const k in SPOTS){const[a,b]=SPOTS[k],L=Math.hypot(a,b-2),t=clamp((x*a+(z-2)*(b-2))/(L*L),0,1),w=Math.sin(t*9+a)*3*Math.sin(t*Math.PI);m=Math.min(m,Math.hypot(x-a*t+(b/L)*w,z-2-(b-2)*t-(a/L)*w))}return m};
function groundMat(rep){const L=n=>{const t=A.tex[n].clone();t.needsUpdate=true;t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;t.encoding=/_n$/.test(n)?T3.LinearEncoding:T3.sRGBEncoding;t.repeat.set(...rep);return t};
  const m=std({map:L('leaves'),normalMap:L('leaves_n'),roughness:.93,normalScale:new T3.Vector2(1.3,1.3)}),b=L('trail'),bn=L('trail_n'),c=L('soil');
  m.onBeforeCompile=s=>{s.uniforms.mB={value:b};s.uniforms.mBn={value:bn};s.uniforms.mC={value:c};
   s.vertexShader='attribute float mixA;varying float vMx;varying vec3 vW2;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMx=mixA;vW2=position;');
   s.fragmentShader='uniform sampler2D mB,mBn,mC;varying float vMx;varying vec3 vW2;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 lA=texture2D(map,vUv),lB=texture2D(mB,vUv),lC=texture2D(mC,vUv*1.3);float nn=sin(vW2.x*.31+sin(vW2.z*.23)*2.)*sin(vW2.z*.27+sin(vW2.x*.19)*2.);float kk=smoothstep(.35,.65,vMx+(dot(lB.rgb,vec3(.4))-.12)*.8);lA=mix(lA,lC,smoothstep(.1,.5,nn+dot(lC.rgb,vec3(.3))));diffuseColor*=mix(lA,lB,kk);')
   .replace('#include <normal_fragment_maps>',T3.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vUv ).xyz','mix(texture2D(normalMap,vUv),texture2D(mBn,vUv),smoothstep(.35,.65,vMx)).xyz'))};return m}
const W={trunks:[],sets:[]};
function buildForest(scene){
  const n=170,S=200,g=new T3.PlaneGeometry(S,S,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,mx=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,H(x,z));mx[i]=Math.max(1-smooth(.7,2.6,trail(x,z)),1-smooth(3,8,Math.hypot(x-CAMP.x,z-CAMP.z)),(z<-18&&z>-46&&Math.abs(x+6+(z+30)*.2)<3.4)?.9:0,z<-36&&z>-47?.8:0)}
  g.setAttribute('mixA',new T3.BufferAttribute(mx,1));g.computeVertexNormals();const gr=new T3.Mesh(g,groundMat([S/3.2,S/3.2]));gr.receiveShadow=true;scene.add(gr);
  // the road above, with the broken guard rail
  const rt=roadTex();rt.repeat.set(1,22);const road=mesh(new T3.PlaneGeometry(7,200),std({map:rt,roughness:.85}),0,roadY+.06,-41.5,scene);road.rotation.set(-Math.PI/2,0,Math.PI/2);road.castShadow=false;
  for(let x=-90;x<90;x+=4){if(x>-14&&x<-3)continue;rail(scene,x+2,roadY,-37.8,Math.PI/2)}
  const bent=rail(scene,-13,roadY-.7,-35.6,.5);bent.rotation.z=.5;
  const add=(name,r,cap,sh)=>{const s=new Scatter(name=='bamboo'?A.bamboo:partsOf(name),scene,r,cap,sh);W.sets.push(s);return s};
  const free=(x,z,m)=>{if(Math.hypot(x-CAMP.x,z-CAMP.z)<11.5+m)return 0;if(z<-34&&z>-48)return 0;if(z<-6&&z>-50&&Math.abs(x+6+(z+30)*.2)<4.6)return 0;if(trail(x,z)<1.5+m*.4)return 0;if(Math.hypot(x-RUIN.x,z-RUIN.z)<11)return 0;for(const k in SPOTS)if(Math.hypot(x-SPOTS[k][0],z-SPOTS[k][1])<3+m)return 0;for(const t of W.trunks)if(Math.hypot(x-t.x,z-t.z)<(m+t.m))return 0;return 1};
  const put=(set,n,m,s0,s1,trunk,zone)=>{for(let i=0,k=0;i<n&&k<n*30;k++){const x=rr(-88,88),z=rr(-86,90);if(zone&&!zone(x,z))continue;if(!free(x,z,m))continue;const s=rr(s0,s1);set.add(x,H(x,z)-.08*s,z,rr(0,6.3),s,s*rr(.92,1.12),rr(-.03,.03),rr(-.03,.03));if(trunk)W.trunks.push({x,z,r:trunk*s,m});i++}};
  const bz=(x,z)=>fbm(x*.03+40,z*.03+11,2)>.4;
  put(add('pineA',52,34),125,2.1,.8,1.25,.27);put(add('pineB',52,26),85,2.2,.75,1.1,.3);
  put(add('bamboo',42,34),95,1.5,.8,1.25,1.0,bz);
  put(add('pineC',36,26),70,1.5,.8,1.5,.12);put(add('pineD',36,22),50,1.4,.9,1.5,.12);put(add('firA',36,24),60,1.5,.9,1.6,.14);put(add('firB',38,22),50,1.6,.9,1.5,.16);
  const lit=(names,n,r,cap,s0,s1,sink,sh,ok)=>names.forEach(nm=>{const s=add(nm,r,cap,sh);for(let i=0,k=0;i<n&&k<n*20;k++){const x=rr(-88,88),z=rr(-86,90),d=Math.hypot(x-CAMP.x,z-CAMP.z);if(d<5||(z<-37&&z>-46)||trail(x,z)<.7)continue;if(ok&&!ok(x,z))continue;const q=rr(s0,s1);s.add(x,H(x,z)-sink*q,z,rr(0,6.3),q,q*rr(.8,1.2),rr(-.1,.1),rr(-.1,.1));i++}});
  lit(['sapA','sapB','sapC'],70,26,26,1,1.9,.03,true);
  lit(['fernA','fernB'],900,20,150,1.6,3.2,.02,false,(x,z)=>fbm(x*.09,z*.09,2)>.33);
  lit(['grassA','grassB','grassC','grassD'],900,17,130,1.4,3,.02,false);
  lit(['twigs'],420,16,90,1.5,3.5,0,false);lit(['stump','dead'],16,36,14,1.4,2.2,.03,true);lit(['rootA','rootB'],24,24,10,1.3,2.2,.02,true);
  lit(['rockA','rockB','rockD'],80,30,40,2.2,5,.03,true);
  for(const[nm,s,y,ry,sc]of[['ruinA',[RUIN.x-1,RUIN.z+9],-1.4,2.2,.62],['ruinB',[RUIN.x+10,RUIN.z+4],-2.2,-.9,.5]]){const o=A.forest.scene.getObjectByName(nm).clone();o.position.set(s[0],H(...s)+y,s[1]);o.rotation.y=ry;o.scale.setScalar(sc);o.traverse(m=>{m.castShadow=m.receiveShadow=true});scene.add(o);W.trunks.push({x:s[0],z:s[1],r:4.2,m:4})}
  // distant peaks: only a shape against the sky until sunrise
  W.peaks=new T3.Group();for(let i=0;i<20;i++){const a=i/20*6.283+rr(-.1,.1),d=rr(210,420),k=mesh(karst(i+3,rr(90,190),rr(28,55)),karstMat,Math.cos(a)*d,-14,Math.sin(a)*d,W.peaks,false);k.rotation.y=rr(0,6)}scene.add(W.peaks);
  return gr}
let lastV=null;
function updateForest(cam,force,q=1){const d=cam.getWorldDirection(V3()),l=Math.hypot(d.x,d.z)||1;d.x/=l;d.z/=l;const k=lastV;if(!force&&k&&Math.hypot(k.x-cam.position.x,k.z-cam.position.z)<1.2&&d.x*k.dx+d.z*k.dz>.985)return;lastV={x:cam.position.x,z:cam.position.z,dx:d.x,dz:d.z};const half=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)+.3,c=Math.cos(Math.min(half,3));for(const s of W.sets)s.update(cam.position.x,cam.position.z,d.x,d.z,c,q)}
function roadTex(){return canvasTex(512,1024,(g,w,h)=>{g.fillStyle='#4a4a49';g.fillRect(0,0,w,h);speckle(g,w,h,42000,['rgba(20,20,20,.35)','rgba(130,128,122,.3)','rgba(90,90,88,.4)','rgba(10,10,12,.3)'],3);for(const x of[95,180,330,415]){g.fillStyle='rgba(15,15,15,.13)';g.fillRect(x-16,0,34,h)}g.strokeStyle='rgba(15,15,15,.7)';g.lineWidth=1.6;for(let i=0;i<7;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<14;k++)g.lineTo(x+=(Math.random()-.5)*42,y+=Math.random()*26);g.stroke()}g.fillStyle='rgba(222,218,205,.85)';g.fillRect(18,0,9,h);g.fillRect(w-27,0,9,h);g.fillStyle='rgba(214,166,48,.85)';g.fillRect(w/2-13,0,7,h);g.fillRect(w/2+6,0,7,h);speckle(g,w,h,5000,['rgba(70,70,68,.6)'],3)})}
let railG,railM;function rail(p,x,y,z,ry){if(!railG){const s=new T3.Shape();[[0,0],[.05,.04],[.05,.1],[0,.15],[0,.18],[.05,.22],[.05,.29],[0,.33],[-.012,.33],[.036,.28],[.036,.23],[-.012,.18],[-.012,.15],[.036,.1],[.036,.05],[-.012,0]].forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));railG=new T3.ExtrudeGeometry(s,{depth:4,bevelEnabled:false});railG.translate(0,.42,-2);railM=std({color:'#aab0b3',metalness:.6,roughness:.42})}
  const g=new T3.Group();mesh(railG,railM,0,0,0,g);box(.1,.8,.1,railM,-.07,.36,-1.8,g);box(.02,.1,.07,std({color:'#d02a1c',emissive:'#5a0a05'}),.06,.6,0,g);g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g}
