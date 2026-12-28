/* The 3D world: classroom, school grounds, town, road. Reads the game state, never changes it.
   Tree leaves and bark, grass: EZ-Tree (MIT). */
import * as THREE from 'three';
import {loadPeople,kind,Person,rimLight} from './people.js';
const V3=THREE.Vector3,C3=THREE.Color,B='./assets/',TAU=Math.PI*2;
const KEYC=[0x2f8cff,0xffc51f,0xff4a3a];
let R3,cam,scene,cv,W=1,H=1,T={},hemi,moon,torch,lamps=[],root,cur='',env;
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5;return n-Math.floor(n)};
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
export const cfg={shadow:true,ratio:Math.min(devicePixelRatio||1,2)};

export async function init(canvas,progress){
 cv=canvas;R3=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.5;R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(40,1,.1,90);
 hemi=new THREE.HemisphereLight(0x8fa8d8,0x3a3428,1);scene.add(hemi);
 moon=new THREE.DirectionalLight(0xbcd0ff,2);moon.castShadow=true;moon.shadow.mapSize.set(1536,1536);moon.shadow.bias=-.0006;moon.shadow.normalBias=.02;scene.add(moon,moon.target);
 torch=new THREE.SpotLight(0xfff0d0,40,11,.62,.75,1.3);scene.add(torch,torch.target);
 for(let i=0;i<3;i++){const l=new THREE.PointLight(0xffc27a,0,7,1.6);lamps.push(l);scene.add(l)}
 let got=0;const total=7763652,L=new THREE.TextureLoader(),want=['asphalt','asphalt_n','asphalt_r','brick','brick_n','wood','wood_n','plaster','plaster_n','roof','roof_n','grass','grain','grain_n','bark','bark_n','leaf','paint'];let done=0;
 const upd=()=>progress(Math.min(1,got/total*.6+done/(want.length+18)*.4));
 const names=await Promise.all([loadPeople(B,n=>{got=n;upd()}),...want.map(async n=>{const t=await L.loadAsync(B+n+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(!/_[nr]$/.test(n))t.colorSpace=THREE.SRGBColorSpace;T[n]=t;done++;upd()})]).then(r=>r[0]);
 for(const n of names){const k=kind(n,B);await Promise.all(['map','normalMap'].map(m=>new Promise(r=>{const t=k.mat[m],go=()=>t.image?r():setTimeout(go,30);go()})));done++;upd()}
 envmap();mats();resize()}
export function resize(){if(!R3)return;W=innerWidth;H=innerHeight;R3.setPixelRatio(cfg.ratio);R3.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();roomCam=null}
function envmap(){const s=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,16),c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,64);q.addColorStop(0,'#2a3c66');q.addColorStop(.48,'#7a8db8');q.addColorStop(.52,'#2c2a2a');q.addColorStop(1,'#16140f');x.fillStyle=q;x.fillRect(0,0,64,64);x.fillStyle='#fff3d8';x.fillRect(14,14,5,4);x.fillRect(44,20,3,3);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));const p=new THREE.PMREMGenerator(R3);env=p.fromScene(s,.03).texture;scene.environment=env;scene.environmentIntensity=.5}

/* ---------- materials ---------- */
const M={};
const std=o=>new THREE.MeshStandardMaterial(o);
function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function mats(){
 M.brick=std({map:T.brick,normalMap:T.brick_n,roughness:.92});M.roof=std({map:T.roof,normalMap:T.roof_n,roughness:.95});
 M.plaster=std({map:T.plaster,normalMap:T.plaster_n,roughness:.95});M.plasterG=std({map:T.plaster,normalMap:T.plaster_n,roughness:.8,color:0x6f9a86});M.wood=std({map:T.wood,normalMap:T.wood_n,roughness:.55});
 M.dwood=std({map:T.grain,normalMap:T.grain_n,roughness:.5,color:0xc9a27c});M.trim=std({color:0xcfc8b8,roughness:.7});M.metal=std({map:T.paint,color:0x8a929c,roughness:.45,metalness:.75});M.dark=std({color:0x17191d,roughness:.7});M.rubber=std({color:0x131416,roughness:.9});
 M.glass=std({color:0x0c1420,roughness:.08,metalness:.6,envMapIntensity:2});M.lit=std({color:0x4a3414,emissive:0xffb350,emissiveIntensity:.85,roughness:.4});M.clear=new THREE.MeshStandardMaterial({color:0xcfe4ea,transparent:true,opacity:.14,roughness:.05,metalness:.2,depthWrite:false});
 M.bulb=std({color:0xffffff,emissive:0xffd9a0,emissiveIntensity:3});M.red=std({color:0x300000,emissive:0xff2010,emissiveIntensity:1.2});M.head=std({color:0xffffff,emissive:0xfff0c8,emissiveIntensity:2.5});
 M.bark=std({map:T.bark,normalMap:T.bark_n,roughness:1});M.leaf=std({map:T.leaf,alphaTest:.45,side:THREE.DoubleSide,roughness:.8,color:0x9fb08a});M.bush=std({map:T.leaf,alphaTest:.45,side:THREE.DoubleSide,roughness:.8,color:0x86a070});
 M.board=std({map:T.grain,roughness:.9,color:0x8a7358});M.concrete=std({map:T.plaster,normalMap:T.plaster_n,color:0x8d8d88,roughness:.95});
 M.paper=std({color:0xd9d4c4,roughness:.9,side:THREE.DoubleSide});M.steel=std({color:0xc8ccd2,roughness:.25,metalness:1});
 seeThrough(M.leaf);seeThrough(M.bark);
 const link=canvasTex(64,64,(x)=>{x.clearRect(0,0,64,64);x.strokeStyle='#b4bcc4';x.lineWidth=4;x.beginPath();x.moveTo(0,0);x.lineTo(64,64);x.moveTo(64,0);x.lineTo(0,64);x.stroke()},1);M.link=std({map:link,alphaTest:.35,side:THREE.DoubleSide,metalness:.6,roughness:.5});
 const blade=canvasTex(128,64,(x)=>{for(let i=0;i<46;i++){const a=8+rnd()*112,h=22+rnd()*38,l=(rnd()-.5)*26;x.fillStyle=`rgb(${108+rnd()*50|0},${128+rnd()*50|0},${66+rnd()*30|0})`;x.beginPath();x.moveTo(a-2.4,64);x.quadraticCurveTo(a-.5,64-h*.6,a+l,64-h);x.quadraticCurveTo(a+2.5,64-h*.5,a+2.4,64);x.fill()}});M.tuft=std({map:blade,alphaTest:.4,side:THREE.DoubleSide,roughness:1});
 M.car=std({map:T.paint,metalness:.55,roughness:.34,color:0xffffff});M.bus=std({map:T.paint,color:0xf0a81a,metalness:.25,roughness:.42});
}
export const hole={value:new THREE.Vector4(-999,-999,1,0)};
function seeThrough(m){m.onBeforeCompile=s=>{s.uniforms.hole=hole;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 hole;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vViewPosition.z<hole.w){float q=distance(gl_FragCoord.xy,hole.xy)/hole.z;if(q<1.&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5)>q*q*1.1)discard;}')}}
const own=(o,ex)=>{const m=o.clone();Object.assign(m,ex);return m};

/* ---------- small geometry kit ---------- */
class Batch{constructor(){this.m=new Map()}
 add(mat,g,x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1){g=g.index?g.toNonIndexed():g.clone();const e=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?new V3(s,s,s):s);g.applyMatrix4(e);if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return this}
 group(cast=true){const o=new THREE.Group();for(const[mat,l]of this.m){let n=0;for(const g of l)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3),u=new Float32Array(n*2);let k=0;for(const g of l){p.set(g.attributes.position.array,k*3);q.set(g.attributes.normal.array,k*3);if(g.attributes.uv)u.set(g.attributes.uv.array,k*2);k+=g.attributes.position.count}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));const m=new THREE.Mesh(g,mat);m.castShadow=cast&&mat!==M.clear;m.receiveShadow=true;o.add(m)}return o}}
function box(w,h,d,t=0){const g=new THREE.BoxGeometry(w,h,d);if(t){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);if(Math.abs(n.getX(i))>.5)u.setXY(i,Z/t,Y/t);else if(Math.abs(n.getY(i))>.5)u.setXY(i,X/t,Z/t);else u.setXY(i,X/t,Y/t)}}return g}
const cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n),plane=(w,h)=>new THREE.PlaneGeometry(w,h);
/* a lofted shell: sections along x, each a rounded hoop */
function loft(secs,ring){const n=ring.length,P=[],U=[],I=[];secs.forEach((s,i)=>ring.forEach((r,j)=>{P.push(s.x,s.y0+(s.y1-s.y0)*r[1],r[0]*(s.w0+(s.w1-s.w0)*r[1]));U.push(s.x*.8,j/n*2)}));for(let i=0;i<secs.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c)}
 for(const e of[0,secs.length-1]){const s=secs[e],c=P.length/3;P.push(s.x,(s.y0+s.y1)/2,0);U.push(0,0);for(let j=0;j<n;j++){const a=e*n+j,b=e*n+(j+1)%n;e?I.push(c,a,b):I.push(c,b,a)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const RING=[[-1,.06],[-1,.45],[-.985,.8],[-.93,.94],[-.8,1],[0,1.015],[.8,1],[.93,.94],[.985,.8],[1,.45],[1,.06],[.9,0],[-.9,0]];
let carG=null;const carKinds=new Map();
function car(color){/* faces +x, about 2.4 long */
 if(!carG){const b=(x,y0,y1,w0,w1)=>({x,y0,y1,w0,w1});
  carG={body:loft([b(-1.2,.24,.5,.44,.4),b(-1.17,.17,.56,.5,.45),b(-1.05,.14,.6,.53,.48),b(-.75,.13,.61,.54,.49),b(0,.13,.6,.545,.5),b(.45,.13,.585,.54,.49),b(.8,.13,.55,.53,.47),b(1.05,.14,.5,.51,.45),b(1.17,.17,.44,.47,.4),b(1.21,.22,.38,.42,.36)],RING),
   glass:loft([b(-.98,.55,.57,.42,.4),b(-.72,.55,.86,.46,.37),b(-.4,.55,.92,.47,.38),b(.1,.55,.91,.47,.38),b(.32,.55,.82,.465,.39),b(.66,.55,.57,.45,.43)],RING),
   roof:loft([b(-.74,.85,.9,.37,.33),b(-.4,.88,.955,.385,.34),b(.08,.88,.95,.385,.34),b(.24,.85,.89,.38,.34)],RING)}}
 if(!carKinds.has(color)){const b=new Batch(),m=own(M.car,{color:new C3(color)});b.add(m,carG.body).add(M.glass,carG.glass).add(m,carG.roof);
  for(const x of[-.74,.72])for(const z of[-.47,.47]){b.add(M.rubber,cyl(.2,.2,.15,20),x,.2,z,0,Math.PI/2);b.add(M.steel,cyl(.11,.12,.16,10),x,.2,z,0,Math.PI/2);b.add(M.dark,cyl(.245,.245,.12,20),x,.23,z*.98,0,Math.PI/2)}
  for(const z of[-.37,.37]){b.add(M.head,box(.03,.07,.16),1.185,.36,z);b.add(M.red,box(.03,.08,.15),-1.185,.45,z);b.add(m,box(.07,.06,.09),.42,.62,z*1.4);for(const x of[-.42,.05])b.add(m,box(.03,.34,.02),x-.02,.72,z*1.17,0,z>0?-.27:.27)}
  b.add(M.dark,box(.02,.1,.5),1.2,.28,0).add(M.dark,box(.02,.012,.98),-.18,.4,0);const o=b.group();carKinds.set(color,o)}
 return carKinds.get(color).clone()}
let busG=null;
function bus(){/* faces +x, length 3.7 */
 if(!busG){const b=new Batch(),s=(x,y0,y1,w0,w1)=>({x,y0,y1,w0,w1});
  b.add(M.bus,loft([s(-1.85,.34,1.56,.6,.54),s(-1.8,.27,1.66,.66,.6),s(-1.6,.24,1.7,.68,.63),s(.95,.24,1.7,.68,.63),s(1.1,.24,1.66,.68,.62),s(1.2,.24,1.55,.67,.6)],RING));b.add(M.bus,loft([s(1.15,.24,.86,.62,.55),s(1.6,.25,.84,.6,.52),s(1.78,.28,.76,.55,.46),s(1.83,.34,.66,.48,.4)],RING));
  for(const z of[-1,1]){for(let i=0;i<6;i++)b.add(M.glass,box(.33,.4,.02),-1.52+i*.42,1.25,z*.655);for(const y of[.52,.72,.95])b.add(M.dark,box(2.85,.035,.02),-.35,y,z*.68);for(const x of[-1.1,1.3]){b.add(M.rubber,cyl(.26,.26,.18,22),x,.26,z*.57,0,Math.PI/2);b.add(M.steel,cyl(.13,.14,.19,10),x,.26,z*.57,0,Math.PI/2);b.add(M.dark,cyl(.32,.32,.1,22),x,.3,z*.635,0,Math.PI/2)}
   b.add(M.head,cyl(.09,.09,.04,14),1.83,.52,z*.32,0,0,Math.PI/2);b.add(M.red,box(.02,.12,.12),-1.86,.7,z*.42);b.add(M.dark,box(.05,.16,.1),1.4,1.05,z*.75);b.add(M.dark,box(.3,.02,.02),1.3,1.0,z*.68);b.add(M.lit,cyl(.05,.05,.03,10),1.17,1.6,z*.4,0,0,Math.PI/2)}
  b.add(M.glass,box(.02,.48,1.04),1.205,1.18,0).add(M.glass,box(.02,.4,.9),-1.86,1.2,0).add(M.dark,box(.05,.1,1.24),1.86,.32,0).add(M.dark,box(.05,.1,1.24),-1.88,.32,0).add(M.dark,box(.02,.24,.5),1.84,.55,0);
  const sign=canvasTex(512,64,(x)=>{x.fillStyle='#f0a81a';x.fillRect(0,0,512,64);x.fillStyle='#14120c';x.font='700 50px Arial';x.textAlign='center';x.fillText('SCHOOL BUS',256,50)});const sm=std({map:sign,roughness:.5});for(const z of[-1,1])b.add(sm,plane(1.1,.14),-.4,1.56,z*.648,z<0?Math.PI:0,0,0);b.add(sm,plane(.8,.1),1.2,1.5,0,Math.PI/2);
  busG=b.group()}
 return busG.clone()}
let treeG=null,bushG=null;
function treeGeo(){const b=new Batch(),up=new V3(0,1,0),lv=[];
 const limb=(p,d,len,r,dep)=>{let q=p.clone(),dir=d.clone();const n=dep?3:4;for(let i=0;i<n;i++){const r0=r*(1-i/n*.55),r1=r*(1-(i+1)/n*.55),l=len/n,g=cyl(r1,r0,l,dep?5:9);const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setY(k,u.getY(k)*l*1.5);const m=q.clone().addScaledVector(dir,l/2),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,dir));const G=g.toNonIndexed();G.applyMatrix4(new THREE.Matrix4().compose(m,new THREE.Quaternion().setFromUnitVectors(up,dir),new V3(1,1,1)));b.add(M.bark,G);q.addScaledVector(dir,l);dir.add(new V3(rnd()-.5,rnd()*.25,rnd()-.5).multiplyScalar(dep?.55:.18)).normalize();
   if((!dep&&i>0)||(dep===1))for(let c=0;c<(dep?2:3);c++){const a=rnd()*TAU;limb(q,new V3(Math.cos(a),.55+rnd()*.5,Math.sin(a)).normalize(),len*(dep?.5:.5)*(.8+rnd()*.4),r1*.6,dep+1)}
   if(dep)for(let c=0;c<3;c++)lv.push([q.clone().add(new V3(rnd()-.5,rnd()-.4,rnd()-.5).multiplyScalar(.5)),rnd()*TAU])}};
 limb(new V3(0,0,0),up.clone(),2.3,.15,0);const lp=plane(1,1);lp.translate(0,.35,0);for(const[p,a]of lv)b.add(M.leaf,lp,p.x,p.y,p.z,a,(rnd()-.5)*1.6,(rnd()-.5)*1.2,.55+rnd()*.4);
 return b.group()}
function inst(group,list,cast=true){/* list: [x,y,z,ry,s] */const o=new THREE.Group(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new V3(0,1,0);for(const c of group.children){const i=new THREE.InstancedMesh(c.geometry,c.material,list.length);list.forEach((l,k)=>{m.compose(new V3(l[0],l[1],l[2]),q.setFromAxisAngle(Y,l[3]||0),new V3(l[4]||1,l[4]||1,l[4]||1));i.setMatrixAt(k,m)});i.castShadow=cast;i.receiveShadow=true;i.frustumCulled=false;o.add(i)}return o}
function bushGeo(){const b=new Batch(),lp=plane(.72,.72);lp.translate(0,.26,0);for(let i=0;i<30;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*.45,h=rnd()*.42;b.add(M.bush,lp,Math.cos(a)*r,h,Math.sin(a)*r,rnd()*TAU,(rnd()-.5)*1.3,(rnd()-.5)*1.3,.6+rnd()*.35)}return b.group()}
function lampPost(b,x,z){b.add(M.metal,cyl(.05,.08,3,10),x,1.5,z).add(M.metal,cyl(.13,.16,.2,10),x,.1,z).add(M.metal,box(.6,.05,.06),x+.25,3,z).add(M.dark,box(.36,.08,.18),x+.5,2.99,z).add(M.bulb,box(.28,.03,.13),x+.5,2.94,z)}

/* ---------- people in the scene ---------- */
const people=new Map();let used=new Set();
function who(key,name,sc){let p=people.get(key);if(!p){p=new Person(kind(name,B),sc??.98);people.set(key,p)}used.add(key);if(p.parent!==scene)scene.add(p);return p}
function sweep(){for(const[k,p]of people)if(!used.has(k)){scene.remove(p);p.mesh.skeleton.dispose();people.delete(k)}used=new Set()}
const zk=z=>z.kd??(z.kd='z'+(1+(Math.random()*6|0)));
const yaw=a=>Math.PI/2-a;
function turn(o,a,dt,k=12){let d=((a-o.rotation.y+Math.PI*3)%TAU)-Math.PI;if(d<-Math.PI)d+=TAU;o.rotation.y+=d*Math.min(1,dt*k)}
function put(p,x,z,a,dt){p.position.set(x,0,z);if(p.first)p.rotation.y=a;else turn(p,a,dt)}

/* ---------- scene switching ---------- */
let S={};
function fresh(name){hole.value.w=0;for(const[k,p]of people)scene.remove(p);people.clear();if(root){scene.remove(root);root.traverse(o=>{if(o.isMesh&&!keepGeo.has(o.geometry))o.geometry.dispose()})}root=new THREE.Group();scene.add(root);cur=name;S={};for(const l of lamps)l.intensity=0;torch.intensity=0}
const keepGeo=new Set();
function keep(o){o.traverse(c=>c.isMesh&&keepGeo.add(c.geometry));return o}
function sky(c,near,far){scene.background=new C3(c);scene.fog=new THREE.Fog(c,near,far)}

/* ---------- classroom ---------- */
let roomCam=null;
function deskGroup(){const b=new Batch();b.add(M.dwood,box(.86,.05,.56,1),0,.62,0).add(M.metal,box(.74,.14,.44),0,.52,-.02);for(const x of[-.37,.37])for(const z of[-.22,.22])b.add(M.metal,cyl(.018,.018,.6,8),x,.3,z);b.add(M.paper,box(.24,.008,.17),.12,.65,.03,.3).add(own(M.dwood,{color:new C3(0x2d5a86)}),box(.2,.035,.15),-.22,.663,-.05,-.2);return b.group()}
let deskG=null,roomMade=null;
function room(){fresh('room');const b=new Batch();sky(0x05070c,14,40);
 const fl=new THREE.Mesh(plane(9,10),own(M.wood));fl.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?4:3.6));fl.rotation.x=-Math.PI/2;fl.position.set(5.5,0,7);fl.receiveShadow=true;root.add(fl);
 const wall=(m,w,h,x,y,z,d=.24)=>b.add(m,box(w,h,d,2),x,y,z);const HT=2.7;
 /* back wall with holes for the door (1.7-3.3) and the window (7.3-9.1) */
 const seg=(x0,x1,y0,y1)=>{const cut=.95;if(y0<cut)b.add(M.plasterG,box(x1-x0,Math.min(y1,cut)-y0,.24,2),(x0+x1)/2,(y0+Math.min(y1,cut))/2,1.88);if(y1>cut)b.add(M.plaster,box(x1-x0,y1-Math.max(y0,cut),.24,2),(x0+x1)/2,(y1+Math.max(y0,cut))/2,1.88)};
 seg(.9,1.7,0,HT);seg(1.7,3.3,2.12,HT);seg(3.3,7.3,0,HT);seg(7.3,9.1,0,.72);seg(7.3,9.1,2.1,HT);seg(9.1,10.1,0,HT);
 for(const x of[.94,10.06]){b.add(M.plasterG,box(.12,.95,10,2),x,.475,7).add(M.plaster,box(.12,HT-.95,10,2),x,(HT+.95)/2,7)}
 b.add(M.trim,box(4,.09,.04),5.3,.96,2.02).add(M.trim,box(4,.12,.05),5.3,.06,2.02);for(const x of[1.02,9.98])b.add(M.trim,box(.05,.12,10),x,.06,7).add(M.trim,box(.04,.09,10),x,.96,7);
 b.add(M.trim,box(.12,2.2,.34),1.66,1.1,1.9).add(M.trim,box(.12,2.2,.34),3.34,1.1,1.9).add(M.trim,box(1.8,.12,.34),2.5,2.16,1.9);
 b.add(M.trim,box(.09,1.5,.3),7.28,1.42,1.9).add(M.trim,box(.09,1.5,.3),9.12,1.42,1.9).add(M.trim,box(1.95,.09,.3),8.2,2.13,1.9).add(M.trim,box(2.05,.07,.46),8.2,.72,1.96);
 /* blackboard */
 const bt=canvasTex(1024,512,(x)=>{x.fillStyle='#1c3129';x.fillRect(0,0,1024,512);for(let i=0;i<60;i++){x.fillStyle=`rgba(220,230,220,${rnd()*.03})`;x.save();x.translate(rnd()*1024,rnd()*512);x.rotate(rnd()*.6-.3);x.fillRect(-160,-22,320,44);x.restore()}x.strokeStyle='#e9ebe2';x.fillStyle='#e9ebe2';x.font='92px "Comic Sans MS","Segoe Print",cursive';x.fillText('24 + 18 = 42',70,140);x.fillText('9 × 7 = 63',70,270);x.lineWidth=6;x.beginPath();x.moveTo(720,400);x.lineTo(960,400);x.lineTo(820,190);x.closePath();x.stroke();x.beginPath();x.arc(620,340,80,0,7);x.stroke()});
 b.add(std({map:bt,roughness:.85}),plane(3,1.35),5.3,1.62,2.03).add(M.dwood,box(3.14,.08,.07,1),5.3,2.33,2.03).add(M.dwood,box(3.14,.08,.14,1),5.3,.92,2.06).add(M.dwood,box(.08,1.45,.07,1),3.75,1.62,2.03).add(M.dwood,box(.08,1.45,.07,1),6.85,1.62,2.03);
 for(let i=0;i<4;i++)b.add(M.paper,box(.09,.018,.018),4.4+i*.22,.97,2.1,i);
 /* children's pictures, shelf, bin */
 const pic=i=>canvasTex(128,160,(x)=>{x.fillStyle='#ece6d6';x.fillRect(0,0,128,160);const c=['#3b78b8','#c9503c','#5a9a4a','#d9a52c'];x.fillStyle=c[i%4];x.beginPath();x.arc(64,60,26,0,7);x.fill();x.fillStyle=c[(i+1)%4];x.fillRect(14,110,100,10);x.fillStyle=c[(i+2)%4];x.beginPath();x.moveTo(20,110);x.lineTo(50,72);x.lineTo(80,110);x.fill()});
 for(let i=0;i<6;i++){const s=i%2?1:-1;b.add(std({map:pic(i),roughness:.95}),plane(.5,.62),s<0?1.012:9.988,1.65,3.6+i*1.15,s<0?Math.PI/2:-Math.PI/2,0,(rnd()-.5)*.1)}
 b.add(M.dwood,box(.34,1,2.2,1),9.78,.5,7.2);for(let i=0;i<22;i++)b.add(own(M.dwood,{color:new C3().setHSL(rnd(),.4,.32)}),box(.2,.24+rnd()*.08,.06),9.76,1.13,6.25+i*.088);b.add(M.dark,cyl(.17,.13,.36,14),1.35,.18,11.2);
 for(let i=0;i<9;i++)b.add(M.paper,plane(.2,.28),2+rnd()*7,.006+i*.0005,4+rnd()*7,rnd()*3,-Math.PI/2);
 for(let i=0;i<3;i++)b.add(own(M.dwood,{color:new C3([0xa33a30,0x2f5f9a,0x4a7a40][i])}),box(.32,.36,.2),1.3,.18,4.6+i*1.4,.3+i);
 root.add(b.group());
 /* outside the window */
 const nt=canvasTex(256,256,(x)=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#101a38');g.addColorStop(1,'#46587e');x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='#f6f0d8';x.beginPath();x.arc(178,62,17,0,7);x.fill();x.fillStyle='#0c1420';for(let i=0;i<9;i++){x.beginPath();x.arc(i*34,232,36+rnd()*20,0,7);x.fill()}});const nw=new THREE.Mesh(plane(2.7,2),new THREE.MeshBasicMaterial({map:nt,fog:false}));nw.position.set(8.2,1.2,.5);root.add(nw);
 S.sash=new THREE.Group();const sb=new Batch();sb.add(M.trim,box(1.75,.07,.06),0,.68,0).add(M.trim,box(1.75,.07,.06),0,-.66,0).add(M.trim,box(1.75,.05,.05),0,0,0).add(M.trim,box(.05,1.35,.05),0,0,0).add(M.trim,box(.07,1.35,.06),-.86,0,0).add(M.trim,box(.07,1.35,.06),.86,0,0).add(M.clear,plane(1.7,1.3),0,0,0);S.sash.add(sb.group());S.sash.position.set(8.2,1.42,1.95);root.add(S.sash);
 /* corridor behind the door */
 const cb=new Batch();cb.add(M.plaster,box(2.6,2.4,.1,2),2.5,1.2,.35).add(M.wood,box(3.4,.02,2,2),2.5,0,.75);root.add(cb.group(false));
 /* the door */
 S.door=new THREE.Group();const d=new Batch(),dm=own(M.dwood,{color:new C3(0xb07c4c),roughness:.42});d.add(dm,box(1.56,.98,.09,1),0,.49,0).add(dm,box(.24,1.12,.09,1),-.66,1.53,0).add(dm,box(.24,1.12,.09,1),.66,1.53,0).add(dm,box(1.1,.16,.09,1),0,2.01,0).add(M.trim,box(1.14,.05,.11),0,.99,0).add(M.dark,box(1.2,.04,.1),0,1.05,.01).add(M.steel,cyl(.035,.035,.14,12),.62,.95,.08,0,Math.PI/2).add(M.steel,box(.2,.035,.035),.55,.95,.15).add(M.clear,plane(1.08,.9),0,1.5,.01);S.door.add(d.group());S.door.position.set(2.5,0,1.93);root.add(S.door);
 const sc=canvasTex(128,128,(x)=>{x.lineCap='round';for(let i=0;i<4;i++){for(let k=0;k<3;k++){x.strokeStyle=k?'rgba(235,200,150,.85)':'rgba(40,18,6,.9)';x.lineWidth=k?3:7;x.beginPath();x.moveTo(26+i*22,14+i%2*6);x.quadraticCurveTo(18+i*22,60,8+i*24,112-i%2*9);x.stroke()}}});S.scr=[];for(let i=0;i<16;i++){const s=new THREE.Mesh(plane(.34,.42),std({map:sc,transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}));s.visible=false;s.position.z=.052;S.door.add(s);S.scr.push(s)}
 const ck=canvasTex(256,256,(x)=>{x.strokeStyle='#120803';x.lineCap='round';const go=(a,b,ang,w,n)=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b);for(let i=0;i<n;i++){ang+=(rnd()-.5)*.9;a+=Math.cos(ang)*18;b+=Math.sin(ang)*18;x.lineTo(a,b);if(rnd()<.3&&w>2)go(a,b,ang+(rnd()<.5?1:-1),w*.55,4)}x.stroke()};for(let i=0;i<7;i++)go(128,120,i*.9,6,8)});S.crk=[-.3,.25].map((x,i)=>{const m=new THREE.Mesh(plane(1,.95),std({map:ck,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.position.set(x,.5+i*.05,.054);m.rotation.z=i*2;m.visible=false;S.door.add(m);return m});
 if(!deskG)deskG=keep(deskGroup());S.desk=new Map();S.stack=[];for(let i=0;i<6;i++){const o=deskG.clone();o.position.set(1.95+(i%3)*.55,i>2?.62:0,2.38+(i%2)*.1);o.rotation.set(i>2?.5:-.12,(i-1)*.25,i===4?.4:0);o.visible=false;root.add(o);S.stack.push(o)}S.carry=deskG.clone();root.add(S.carry);
 const lb=new Batch();for(const z of[4.6,8.8])lb.add(M.bulb,box(1.7,.05,.2),5.5,2.68,z);S.tubes=lb.group(false);S.tubes.visible=false;root.add(S.tubes)}
function solveRoomCam(){/* put the door just under the bars at the top of the screen */
 const port=H>W,ang=.8;cam.fov=port?44:36;cam.updateProjectionMatrix();const hv=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect);let d=port?4.75/Math.tan(hv):13.6;d=Math.max(d,port?0:9);const wantY=port?Math.min(235,H*.29):H*.09;let lo=2,hi=12;const p=new V3();
 for(let i=0;i<20;i++){const z=(lo+hi)/2;cam.position.set(5.5,Math.sin(ang)*d,z+Math.cos(ang)*d);cam.lookAt(5.5,0,z);cam.updateMatrixWorld();p.set(2.5,2.3,1.9).project(cam);const y=(1-p.y)/2*H;if(y>wantY)lo=z;else hi=z}roomCam={d,z:(lo+hi)/2,ang}}
function lightRoom(warn,t){hemi.color.set(0x9fb2d6);hemi.groundColor.set(0x5a4430);hemi.intensity=1.6;moon.color.set(0xd2dcff);moon.intensity=1.9;moon.position.set(7.5,9,13);moon.target.position.set(5.5,0,6);const c=moon.shadow.camera;c.left=-6.5;c.right=6.5;c.top=7;c.bottom=-7;c.near=1;c.far=26;c.updateProjectionMatrix();
 const fl=Math.sin(t*31)*Math.sin(t*7.3)>.86?.35:1;lamps[0].position.set(5.5,2.5,5);lamps[0].color.set(0xffe0b0);lamps[0].intensity=11*fl;lamps[0].distance=9;lamps[1].position.set(2.5,1.7,.7);lamps[1].color.set(warn?0xff3a14:0xffa040);lamps[1].intensity=warn?16+Math.sin(t*16)*5:8;lamps[1].distance=6;lamps[2].position.set(8.2,1.6,1.1);lamps[2].color.set(0x9db8ff);lamps[2].intensity=9;lamps[2].distance=6}
const KK=['k1','k2','k6','k7','k5','k8','k3','k4'];
function drawRoom(g,dt){const{R,P,Ti,T:t,Z,M:map}=g,play=g.mode!=='title',w=R.ph!=='gap';if(!roomCam)solveRoomCam();
 lightRoom(w,t);const sh=g.calm?0:g.shake*.12;
 cam.position.set(5.5+(Math.random()-.5)*sh,Math.sin(roomCam.ang)*roomCam.d,roomCam.z+Math.cos(roomCam.ang)*roomCam.d);cam.lookAt(5.5,(Math.random()-.5)*sh,roomCam.z);
 const j=R.jolt;S.door.visible=!R.broke;S.door.rotation.set(j*.09,(Math.random()-.5)*j*.05,(Math.random()-.5)*j*.03);S.door.position.z=1.93+j*.07+(R.hp<40?.05:0);
 S.scr.forEach((s,i)=>{const c=R.cracks[i];s.visible=!!c;if(c){s.position.x=-.62+c[0]*1.3;s.position.y=.28+(1-c[1])*.75;s.rotation.z=c[2]}});S.crk[0].visible=R.hp<70;S.crk[1].visible=R.hp<35;
 for(let i=0;i<3;i++){const p=who('d'+i,['z3','z1','z2'][i]);p.position.set(1.98+i*.52+Math.sin(t*(w?7:1.6)+i*2)*.05,0,(R.broke?2.6+i*.3:R.hp<45?1.56:1.3)+(i%2)*-.12+(w?Math.sin(t*12+i)*.05:0));p.rotation.y=(1-i)*.14;p.pose(dt,{claw:w||Math.sin(t*1.3+i*2)>.1,move:R.broke,phase:t*.8+i*.3,reach:.8})}
 S.sash.position.y+=((R.open?2.05:1.42)-S.sash.position.y)*Math.min(1,dt*7);S.sash.visible=S.sash.position.y<2.02;
 for(let y=0;y<13;y++)for(let x=0;x<11;x++){const k=x+','+y,has=map.a[y][x]==='D';let o=S.desk.get(k);if(has&&!o){o=deskG.clone();o.position.set(x+.5,0,y+.5);o.rotation.y=(hash(x,y)-.5)*.25;root.add(o);S.desk.set(k,o)}else if(!has&&o){root.remove(o);S.desk.delete(k)}}
 S.stack.forEach((o,i)=>{o.visible=i<R.desks;o.position.z+=((2.38+(i%2)*.1+j*.12)-o.position.z)*.4});
 for(const k of R.kids){const p=who(k,KK[k.i]);put(p,k.x,k.y,k.mv?Math.atan2(8-k.x,-1):(k.i%2?-2.4:-1.9)+Math.sin(t*.4+k.i)*.5,dt);p.pose(dt,{move:k.mv,phase:t*1.4+k.i*.2,scared:w||R.hp<45?.85:.25})}
 const mvP=P.mv,v=P.run?1.55:1.05;S.pp=(S.pp||0)+dt*v*(mvP?1:0);
 if(R.timmy<4){const p=who('you','you');put(p,P.x,P.y,yaw(P.face),dt);p.pose(dt,{move:mvP,run:P.run,phase:S.pp,push:P.push&&g.near?.id==='brace',reachOne:P.push&&g.near?.id!=='brace',carry:!!g.carry});wear(p);S.carry.visible=!!g.carry;const f=P.face;S.carry.position.set(P.x+Math.cos(f)*.55,.22,P.y+Math.sin(f)*.55);S.carry.rotation.y=yaw(f)}else S.carry.visible=false;
 if(R.timmy<3){const p=who('timmy','timmy');const hx=Ti.hide?8.5:Ti.x,hy=Ti.hide?10.75:Ti.y;S.tp=(S.tp||0)+dt*(Ti.mv?1.15:0);put(p,hx,hy,Ti.hide?-.2:yaw(Ti.face),dt);p.pose(dt,{move:Ti.mv,phase:S.tp,scared:1})}
 if(R.out){const o=R.out,u=o.t,k=o.L.glasses?'timmy':KK[Math.max(0,g.KIDS.indexOf(o.L))],p=who('out',k);if(p.k.name!==k){scene.remove(p);people.delete('out')}else{const a=Math.min(1,u/.55),c=Math.max(0,(u-.55)/.45);p.position.set(8.2,Math.sin(a*Math.PI/2)*.78-c*c*1.6,2.6-a*.75-c*1.1);p.rotation.y=Math.PI;p.pose(dt,{climb:1})}}
 for(const z of Z){const p=who(z,zk(z));put(p,z.x,z.y+.4,.3,dt);p.pose(dt,{move:1,phase:t+z.ph,reach:1})}
 torch.intensity=0}

/* ---------- more: hats, camp things, the giant, fireworks ---------- */
export const hat={i:0};
const HATG={};
function hatGroup(i){if(HATG[i])return HATG[i].clone();const b=new Batch(),m=(c,o={})=>std({color:c,roughness:.7,...o}),L=(p,n=28)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);/* unit: head radius = 1, y=0 at the hat line */
 if(i===1){const r=m(0xd0241c);b.add(r,L([[1.06,0],[1.05,.35],[.92,.72],[.6,.98],[0,1.08]])).add(r,cyl(1.02,1.06,.07,28),0,.02,.62,0,.08).add(m(0xf2f2ee),cyl(.09,.09,.08,12),0,1.08,0);const v=new THREE.CylinderGeometry(1.0,1.0,.06,28,1,false,-Math.PI/2,Math.PI);b.add(r,v,0,.03,.75,0,.12)}
 if(i===2){const t=canvasTex(128,128,x=>{x.fillStyle='#e8479a';x.fillRect(0,0,128,128);const c=['#ffd23f','#4fc3f7','#ffffff'];for(let k=0;k<26;k++){x.fillStyle=c[k%3];x.beginPath();x.arc(k*37%128,k*53%128,7,0,7);x.fill()}});b.add(std({map:t,roughness:.6}),new THREE.ConeGeometry(.85,2.1,28),0,1.05,0).add(m(0xffd23f),new THREE.SphereGeometry(.22,14,10),0,2.12,0)}
 if(i===3){const k=m(0x2f7f8a,{roughness:1}),w=m(0xf0ede2,{roughness:1});b.add(k,L([[1.1,.1],[1.12,.45],[1.0,.85],[.65,1.18],[0,1.3]])).add(w,new THREE.TorusGeometry(1.08,.17,12,32),0,.12,0,0,Math.PI/2).add(w,new THREE.IcosahedronGeometry(.32,1),0,1.42,0)}
 if(i===4){const k=m(0x2f6fd0,{roughness:.25,metalness:.3});b.add(k,L([[1.2,-.3],[1.24,.2],[1.12,.75],[.75,1.15],[0,1.32]]));for(const x of[-.4,0,.4])b.add(M.dark,box(.14,.1,1.7),x,1.12-Math.abs(x)*.3,0,0,0,-x*.7)}
 if(i===5){const k=m(0x17171b,{side:THREE.DoubleSide}),s=new THREE.Shape();s.moveTo(-1.75,0);s.quadraticCurveTo(-1.3,1.0,-.5,1.05);s.quadraticCurveTo(0,1.75,.5,1.05);s.quadraticCurveTo(1.3,1.0,1.75,0);s.quadraticCurveTo(0,.45,-1.75,0);const g=new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2});b.add(k,g,0,0,.78,0,-.16).add(k,g,0,0,-.86,0,.16).add(k,L([[1.05,0],[1.0,.7],[.6,1],[0,1.05]]));const w=m(0xf4f2ea);b.add(w,new THREE.SphereGeometry(.24,14,10),0,.88,.85).add(w,box(.24,.16,.12),0,.66,.88).add(w,box(.9,.1,.06),0,.5,.92,0,0,.5).add(w,box(.9,.1,.06),0,.5,.92,0,0,-.5)}
 if(i===6){const k=m(0x3b2a8a),y=m(0xffd23f,{emissive:0x6a4a00});b.add(k,cyl(1.7,1.75,.07,36),0,.05,0).add(k,L([[1.05,.05],[.8,.9],[.5,1.7],[.28,2.3],[0,2.75]])).add(y,L([[1.07,.08],[1.02,.32]]));for(let j=0;j<7;j++){const a=j*2.4,h=.6+j*.24,r=1.0-h*.33;b.add(y,new THREE.OctahedronGeometry(.13),Math.cos(a)*r,h,Math.sin(a)*r)}}
 if(i===7){const k=std({color:0xffc02a,metalness:1,roughness:.18,side:THREE.DoubleSide}),P=[];const g=new THREE.CylinderGeometry(1.12,1.04,.8,40,1,true),p=g.attributes.position;for(let j=0;j<p.count;j++)if(p.getY(j)>0){const a=Math.atan2(p.getX(j),p.getZ(j));p.setY(j,.25+.5*Math.abs(Math.sin(a*2.5)))}g.computeVertexNormals();b.add(k,g,0,.42,0).add(k,new THREE.TorusGeometry(1.05,.08,10,36),0,.05,0,0,Math.PI/2);for(let j=0;j<5;j++){const a=j*TAU/5;b.add(std({color:[0xe02030,0x2060e0,0x20a050][j%3],roughness:.1,metalness:.2,emissive:[0x400008,0x081040,0x083010][j%3]}),new THREE.SphereGeometry(.13,14,10),Math.sin(a)*1.08,.3,Math.cos(a)*1.08)}}
 HATG[i]=b.group();HATG[i].traverse(c=>c.isMesh&&keepGeo.add(c.geometry));return HATG[i].clone()}
function wear(p){if(p.hi===hat.i)return;p.hi=hat.i;if(p.hg)p.b[4].remove(p.hg);p.hg=null;if(!hat.i)return;if(!p.k.top){const a=p.k.g.attributes.position,s=p.k.g.attributes.skinIndex;let t=-9;const X=[9,-9],Z=[9,-9];for(let i=0;i<a.count;i++)t=Math.max(t,a.getY(i)*2);for(let i=0;i<a.count;i++){const y=a.getY(i)*2;if(y>t-.07&&y<t-.03){const x=a.getX(i)*2,z=a.getZ(i)*2;X[0]=Math.min(X[0],x);X[1]=Math.max(X[1],x);Z[0]=Math.min(Z[0],z);Z[1]=Math.max(Z[1],z)}}p.k.top=[t,(X[0]+X[1])/2,(Z[0]+Z[1])/2,Math.max(X[1]-X[0],Z[1]-Z[0])/2]}
 const g=hatGroup(hat.i),[t,x,z,r]=p.k.top,J=p.k.J[4],s=r*1.12;g.scale.setScalar(s);g.position.set(x-J.x,t-J.y-s*(hat.i===2?.18:.82),z-J.z);g.rotation.x=.1;p.b[4].add(g);p.hg=g}
/* fireworks: glowing points that spread and fall */
let bz=[];
function drawBooms(l){const vis=new Set();for(const o of l){vis.add(o);let m=o.m;if(!m||m.parent!==root){const n=90,p=new Float32Array(n*3),d=[];for(let i=0;i<n;i++){const v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar((.55+Math.random()*.45)*2.6*o.n);d.push(v)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));m=o.m=new THREE.Points(g,new THREE.PointsMaterial({color:o.c,size:.2,map:spark(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.frustumCulled=false;m.d=d;root.add(m);bz.push(o)}
  const u=1-o.t/1.5,q=1-Math.pow(1-u,2.4),p=m.geometry.attributes.position;m.d.forEach((v,i)=>p.setXYZ(i,o.x+v.x*q,Math.max(.03,o.z+v.y*q-u*u*1.3),o.y+v.z*q));p.needsUpdate=true;m.material.opacity=Math.min(1,(1-u)*1.7);m.material.size=.24*(1-u*.5)}
 bz=bz.filter(o=>{if(vis.has(o))return true;o.m.parent?.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();return false})}
function spark(){return spark.t??=canvasTex(32,32,x=>{const q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.3,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,32,32)})}
function starG(){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.11:.25;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.03,bevelSegments:2});e.translate(0,.36,-.025);return e}
function rampG(){const t=canvasTex(128,128,x=>{x.fillStyle='#ffc21f';x.fillRect(0,0,128,128);x.fillStyle='#17171b';for(let i=-2;i<6;i++){x.beginPath();x.moveTo(i*40,128);x.lineTo(i*40+20,128);x.lineTo(i*40+84,0);x.lineTo(i*40+64,0);x.fill()}}),b=new Batch(),g=plane(1.45,1.7);b.add(std({map:t,roughness:.5,side:THREE.DoubleSide}),g,0,.33,0,0,-Math.PI/2+.4).add(M.metal,box(.06,.62,.06),-.66,.31,-.76).add(M.metal,box(.06,.62,.06),.66,.31,-.76).add(M.metal,box(1.45,.05,.06),0,.64,-.78);return b.group()}
function campX(X){S.X={};const b=new Batch();if(X.tents){const can=[0xb8a878,0x7a8a5a,0xa87a5a].map(c=>std({map:T.plaster,normalMap:T.plaster_n,color:c,roughness:1,side:THREE.DoubleSide}));X.tents.forEach(([x,z],i)=>{const s=new THREE.Shape();s.moveTo(-1.05,0);s.lineTo(0,1.55);s.lineTo(1.05,0);s.lineTo(.3,0);s.lineTo(0,1.05);s.lineTo(-.3,0);const g=new THREE.ExtrudeGeometry(s,{depth:1.9,bevelEnabled:false});b.add(can[i%3],g,x,0,z-.95).add(M.dwood,cyl(.03,.03,1.75,8),x,.85,z+.97).add(M.bulb,new THREE.SphereGeometry(.06,10,8),x,1.35,z+1.05);for(const q of[-1,1])b.add(M.metal,cyl(.008,.008,1.6,4),x+q*1.25,.62,z+.9,0,0,q*.72)})}
 if(X.fire){const[x,z]=X.fire;for(let i=0;i<9;i++){const a=i*TAU/9;b.add(M.concrete,new THREE.DodecahedronGeometry(.13,0),x+Math.cos(a)*.42,.08,z+Math.sin(a)*.42,i)}for(let i=0;i<5;i++)b.add(M.bark,cyl(.05,.06,.75,8),x,.16,z,i*1.25,1.2);S.X.fl=[0,1,2].map(i=>{const m=new THREE.Mesh(plane(.8,1.1),new THREE.MeshBasicMaterial({map:flame(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false}));m.position.set(x,.6,z);root.add(m);return m});S.lamp.push([x,1.3,z])}
 if(X.rk)S.X.rk=X.rk.map((r,i)=>{const g=new THREE.Group(),q=new Batch(),red=own(M.car,{color:new C3([0xd0281c,0x2f6fd0,0xe0a01c,0x3a9a4a][i])});q.add(M.dwood,box(.8,.12,.8,1),0,.06,0);for(const a of[0,Math.PI/2,Math.PI,-Math.PI/2])q.add(M.metal,box(.05,.7,.05),Math.cos(a)*.24,.4,Math.sin(a)*.24);g.add(q.group());const k=new Batch();k.add(red,cyl(.16,.16,.75,20),0,.75,0).add(M.trim,new THREE.ConeGeometry(.19,.36,20),0,1.3,0).add(M.trim,cyl(.165,.165,.08,20),0,.62,0).add(M.dark,cyl(.1,.14,.1,16),0,.33,0);for(let a=0;a<3;a++)k.add(red,box(.02,.26,.2),Math.sin(a*2.1)*.2,.5,Math.cos(a*2.1)*.2,a*2.1);g.roc=k.group();g.add(g.roc);const h=halo(0xffd080);h.position.y=1.1;h.scale.setScalar(1.5);g.h=h;g.add(h);g.position.set(r.x,0,r.y);root.add(g);return g});
 root.add(b.group())}
function flame(){return flame.t??=canvasTex(64,96,x=>{for(const[r,c]of[[26,'rgba(255,90,20,.8)'],[18,'rgba(255,160,40,.9)'],[10,'rgba(255,240,170,1)']]){const q=x.createRadialGradient(32,64,1,32,64,r*1.4);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=q;x.beginPath();x.moveTo(32,96-r*3.1>0?96-r*3.1:0);x.quadraticCurveTo(32+r*1.5,52,32+r,72);x.quadraticCurveTo(32,100,32-r,72);x.quadraticCurveTo(32-r*1.5,52,32,96-r*3.1>0?96-r*3.1:0);x.fill()}})}
const RCOL=[0xd0281c,0x2f6fd0,0xe0a01c,0x3a9a4a];
function drawX(g,dt){const X=g.V?.X;if(!X)return;if(!S.X)campX(X);const t=g.T;
 if(S.X.fl)S.X.fl.forEach((m,i)=>{m.rotation.y=i*1.05;m.scale.set(1+.12*Math.sin(t*11+i*2),1+.22*Math.sin(t*9+i),1);m.position.y=.55*m.scale.y+.05});
 if(X.kids)for(const k of X.kids){const p=who('x'+k.i,k.k);put(p,k.x,k.y,yaw(k.face),dt);k.pp=(k.pp||0)+dt*(k.run?1.6:1.1)*(k.mv?1:0);p.pose(dt,{move:k.mv,run:k.run&&k.mv,phase:k.pp+k.i*.3,scared:k.st?.3:.95});if(!k.h){k.h=halo(0x8fd0ff);k.h.scale.setScalar(2.2)}if(k.h.parent!==root)root.add(k.h);k.h.visible=!k.st;k.h.position.set(k.x,1.35+Math.sin(t*3+k.i)*.1,k.y)}
 if(X.rk)X.rk.forEach((r,i)=>{const o=S.X.rk[i];o.roc.visible=o.h.visible=!!r.on;o.h.material.opacity=.3+.2*Math.sin(t*5)});
 S.X.ro??=[];X.ro?.forEach((o,i)=>{let m=S.X.ro[i];if(!m){const b=new Batch(),c=own(M.car,{color:new C3(RCOL[o.i])});b.add(c,cyl(.13,.13,.6,18),0,0,0).add(M.trim,new THREE.ConeGeometry(.15,.3,18),0,.45,0);m=S.X.ro[i]=b.group();const h=halo(0xffb040);h.position.y=-.45;h.scale.setScalar(2);m.add(h);root.add(m)}m.visible=true;const v=new V3(o.x-(o.lx??o.x),o.z-(o.lz??o.z),o.y-(o.ly??o.y));if(v.lengthSq()>1e-6)m.quaternion.setFromUnitVectors(new V3(0,1,0),v.normalize());o.lx=o.x;o.ly=o.y;o.lz=o.z;m.position.set(o.x,o.z,o.y)});for(let i=X.ro?.length||0;i<S.X.ro.length;i++)S.X.ro[i].visible=false;
 if(X.big){const b=X.big,p=who('big','z5',2.7),f=b.f||0;put(p,b.x,b.y,yaw(b.face),dt*.6);p.pose(dt,{move:b.mv,phase:b.ph,reach:b.st==='run'?1:b.st==='warn'?.9:.3,claw:b.st==='warn',stun:b.st==='dizzy'||b.st==='fall',rate:.6});p.rotation.x=0;p.body.rotation.x=-f*f*1.45;p.body.position.y=f*.12;if(b.st==='warn')p.position.x+=(Math.random()-.5)*.08;
  if(!S.X.ey){S.X.ey=[-1,1].map(()=>{const h=halo(0xff3010);h.scale.setScalar(.55);root.add(h);return h});S.X.rg=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3020,transparent:true,opacity:.6,depthWrite:false,toneMapped:false}));root.add(S.X.rg);S.X.ln=new THREE.Mesh(plane(1.8,8).rotateX(-Math.PI/2).translate(0,0,4),new THREE.MeshBasicMaterial({color:0xff3020,transparent:true,opacity:.28,depthWrite:false,toneMapped:false}));root.add(S.X.ln)}
  p.updateMatrixWorld(true);const e=new V3();S.X.ey.forEach((h,i)=>{e.set((i?1:-1)*.032,.05,.09);p.b[4].localToWorld(e);h.position.copy(e);h.visible=b.st!=='fall'&&b.st!=='dizzy'});S.X.rg.position.set(b.x,.04,b.y);S.X.rg.visible=b.st!=='fall';S.X.rg.scale.setScalar(1.05);S.X.ln.visible=b.st==='warn';S.X.ln.position.set(b.x,.03,b.y);S.X.ln.rotation.y=yaw(b.face)}}
/* ---------- school grounds and town ---------- */
let maskT=null;
function groundMat(map,ch){const w=map.w,h=map.h,d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=map.a[y][x];let gr='.bTF'.includes(c)?255:0;if(c==='F'||c==='T'||c==='b'){let n=0,k=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=map.a[y+b]?.[x+a];if(q===','||q==='C')n++;if(q==='.')k++}if(n>k)gr=0}if(ch===3&&c==='F')gr=0;if(ch===6&&c==='X')gr=255;d[(y*w+x)*4]=gr}
 const t=new THREE.DataTexture(d,w,h);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;const m=std({map:T.asphalt,normalMap:T.asphalt_n,roughnessMap:T.asphalt_r,roughness:1});m.normalScale.set(.8,.8);
 m.onBeforeCompile=s=>{s.uniforms.gm={value:T.grass};s.uniforms.mk={value:t};s.uniforms.sz={value:new THREE.Vector2(w,h)};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D gm,mk;uniform vec2 sz;float gk;')
  .replace('#include <map_fragment>',`vec2 wp=vMapUv*4.;vec3 gc=texture2D(gm,vMapUv*2.3).rgb;vec3 gc2=texture2D(gm,vMapUv*.31+.3).rgb;float n=texture2D(map,vMapUv*1.7).r;gk=smoothstep(.36,.6,texture2D(mk,wp/sz).r+(n-.09)*1.6);
   vec3 as=texture2D(map,vMapUv).rgb*mix(.8,1.2,texture2D(map,vMapUv*.23).r*4.);diffuseColor.rgb*=mix(as*DIRT,gc*(.55+gc2*3.)*vec3(.95,1.05,.8),gk);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,gk);')};const f0=m.onBeforeCompile;m.onBeforeCompile=s=>{f0(s);s.fragmentShader=s.fragmentShader.replace('as*DIRT',ch>4?'as*vec3(2.3,1.65,1.05)':'as')};m.customProgramCacheKey=()=>'g'+(ch>4);return m}
function rects(map,ch){const w=map.w,h=map.h,u=Array.from({length:h},()=>Array(w).fill(0)),o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(map.a[y][x]===ch&&!u[y][x]){let a=1;while(map.a[y][x+a]===ch&&!u[y][x+a])a++;let b=1;go:while(y+b<h){for(let i=0;i<a;i++)if(map.a[y+b][x+i]!==ch||u[y+b][x+i])break go;b++}for(let j=0;j<b;j++)for(let i=0;i<a;i++)u[y+j][x+i]=1;o.push([x,y,a,b])}return o}
function house(x,y,w,d,i){const h=2.8+hash(x,y)*1.6,b=new Batch(),tone=[0xffffff,0xd8c8b8,0xc8b4a4,0xe8d8cc,0xb8a8a0][i%5],br=own(M.brick,{color:new C3(tone)}),X=x+w/2,Z=y+d/2;
 b.add(br,box(w,h,d,2.2),X,h/2,Z).add(M.concrete,box(w+.1,.16,d+.1,2),X,h+.05,Z).add(own(M.roof),box(w-.3,.06,d-.3,2),X,h+.14,Z).add(M.concrete,box(w+.06,.24,d+.06,2),X,.12,Z);
 const win=(px,py,pz,ry)=>{const q=hash(px*3.1,pz*7.7+py),L=[Math.sin(ry),Math.cos(ry)],n=o=>[px+L[0]*o,pz+L[1]*o];const a=n(.03);b.add(M.trim,box(.62,.86,.07),a[0],py,a[1],ry);const c=n(.055);b.add(q<.13?M.lit:M.glass,box(.52,.76,.05),c[0],py,c[1],ry);const e=n(.085);b.add(M.trim,box(.52,.03,.02),e[0],py,e[1],ry).add(M.trim,box(.03,.76,.02),e[0],py,e[1],ry).add(M.concrete,box(.72,.06,.14),e[0],py-.46,e[1],ry);if(q>.7)for(let k=0;k<3;k++){const f=n(.1);b.add(M.board,box(.74,.13,.03,1),f[0],py-.24+k*.24,f[1],ry,0,(hash(k,q*99)-.5)*.35)}};
 for(let k=0;k<Math.floor(w/1.25);k++){const px=x+(k+.5)*w/Math.floor(w/1.25);if(k===(w/2.5|0)&&w>4){b.add(M.trim,box(.9,1.5,.08),px,.75,y+d+.02).add(own(M.dwood,{color:new C3(0x5a3a2a)}),box(.74,1.4,.08,1),px,.72,y+d+.045).add(M.steel,cyl(.03,.03,.06,8),px+.28,.7,y+d+.1,0,Math.PI/2)}else win(px,1.2,y+d,0);if(h>3)win(px,2.5,y+d,0)}
 for(let k=0;k<Math.floor(d/1.5);k++){const pz=y+(k+.5)*d/Math.floor(d/1.5);win(x+w,1.2,pz,Math.PI/2);win(x,1.2,pz,-Math.PI/2)}
 if(w>3&&d>2){b.add(M.metal,box(.9,.5,.7),X-w*.2,h+.4,Z).add(M.dark,cyl(.25,.25,.04,16),X-w*.2,h+.66,Z).add(M.concrete,box(.4,.9,.4,1),X+w*.28,h+.5,Z-d*.2)}
 b.add(M.metal,cyl(.04,.04,h,8),x+w-.12,h/2,y+d+.05);const g=b.group();g.userData={x0:x,x1:x+w,z1:y+d,z0:y,h,mats:g.children.map(c=>c.material),own:0,fade:1};return g}
function streets(map,ch){fresh('map');S.map=map;sky(ch===2?0x0b1524:ch===5?0x0c1c1a:ch===6?0x141226:0x100d1c,14,34);
 const gm=new THREE.Mesh(plane(map.w,map.h),groundMat(map,ch));const u=gm.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*map.w/4,(1-u.getY(i))*map.h/4);gm.rotation.x=-Math.PI/2;gm.position.set(map.w/2,0,map.h/2);gm.receiveShadow=true;root.add(gm);
 const out=new THREE.Mesh(plane(140,140),std({map:T.grass,color:0x556650,roughness:1}));out.geometry.attributes.uv.array.forEach((v,i,a)=>a[i]=v*40);out.rotation.x=-Math.PI/2;out.position.set(map.w/2,-.04,map.h/2);root.add(out);
 S.house=rects(map,'#').map((r,i)=>{const g=house(...r,i);root.add(g);return g});
 const b=new Batch(),trees=[],bushes=[],tufts=[];S.lamp=[];S.gate={};
 for(let y=0;y<map.h;y++)for(let x=0;x<map.w;x++){const c=map.a[y][x],q=hash(x,y),X=x+.5,Z=y+.5;
  if(c==='T')trees.push([X,0,Z,q*TAU,.85+q*.3]);if(c==='b')bushes.push([X,0,Z,q*TAU,.9+q*.25]);
  if(c==='.'||c==='b')for(let k=0;k<3;k++)tufts.push([x+hash(x+k,y),0,y+hash(x,y+k*3),q*9+k,.7+hash(k,x*y)*.6]);if(c==='F'&&ch===2)for(let k=0;k<2;k++)tufts.push([x+hash(x+k,y),0,y+.35+hash(x,y+k*3)*.3,q*9+k,.8]);
  if(c==='L'){lampPost(b,X,Z);S.lamp.push([X+.5,2.8,Z])}
  if(c==='C'){let n=x;while(map.a[y][n-1]==='C')n--;if((x-n)%2===0){const o=car([0x4a6f9c,0x8f2f2a,0x596a58,0x9aa0a6,0x1f2329,0xa87f3a][(x*3+y)%6]);o.scale.setScalar(1.14);o.position.set(x+1,0,Z);o.rotation.y=(q<.5?Math.PI:0)+(q-.5)*.14;root.add(o);if(ch===2)for(const e of[0,2])b.add(M.paper,plane(.07,1.5),x+e,.006,Z,0,-Math.PI/2)}}
  if(c==='F'||(c>='1'&&c<='3')){const hor=[map.a[y][x-1],map.a[y][x+1]].some(v=>v==='F'||(v>='1'&&v<='3'))&&!(map.a[y-1]?.[x]==='F'&&map.a[y+1]?.[x]==='F');const lp=plane(1,1.35);lp.attributes.uv.array.forEach((v,i,a)=>a[i]=v*(i%2?8:6));
   if(c==='F'){b.add(M.link,lp,X,.72,Z,hor?0:Math.PI/2).add(M.metal,cyl(.02,.02,1,6),X,1.4,Z,0,hor?0:Math.PI/2,hor?Math.PI/2:0);if(x%2===(hor?0:x%2)&&(hor||y%2===0))b.add(M.metal,cyl(.035,.035,1.5,8),X,.75,Z)}
   else{const G=S.gate[c]??=new THREE.Group();const gb=new Batch(),m=own(M.car,{color:new C3(KEYC[c-1])});gb.add(m,box(.98,.09,.07),X,1.45,Z).add(m,box(.98,.09,.07),X,.18,Z);for(let k=0;k<5;k++)gb.add(m,cyl(.022,.022,1.3,8),x+.1+k*.2,.8,Z);if(map.a[y][x+1]===c)gb.add(M.steel,box(.2,.22,.1),x+1,.85,Z+.06).add(M.steel,new THREE.TorusGeometry(.07,.02,8,14,Math.PI),x+1,.97,Z+.06);G.add(gb.group())}}
  if(c===','&&q>.955)b.add(M.paper,plane(.2,.28),X,.008,Z,q*90,-Math.PI/2);if(c===','&&q<.01)b.add(own(M.metal,{color:new C3(0x3d4a42)}),cyl(.17,.15,.5,14),X,.25,Z)}
 if(ch===3){S.bus=bus();S.bus.position.set(18,0,20.2);S.bus.scale.setScalar(1.14);root.add(S.bus);for(let x=2;x<34;x+=2)for(const y of[1.5+1,38.5])if(map.a[y|0][x]===',')b.add(M.paper,plane(.9,.09),x+.5,.006,y,0,-Math.PI/2)}
 root.add(b.group());if(!treeG)treeG=keep(treeGeo());if(!bushG)bushG=keep(bushGeo());root.add(inst(treeG,trees),inst(bushG,bushes));
 const tg=new Batch();tg.add(M.tuft,plane(.55,.3),0,.13,0).add(M.tuft,plane(.55,.3),0,.13,0,1.2);root.add(inst(tg.group(),tufts,false));S.items=new Map();S.cones=[];
 const n=18,cp=[0,0,0],cc=[1,1,1,1],ci=[];for(let k=0;k<=n;k++){const a=-.85+k/n*1.7;cp.push(Math.sin(a),0,Math.cos(a));cc.push(1,1,1,0);if(k)ci.push(0,k,k+1)}const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cp,3));cg.setAttribute('color',new THREE.Float32BufferAttribute(cc,4));cg.setIndex(ci);S.cg=cg;S.first=1}
function cone(i){if(!S.cones[i]){const m=new THREE.Mesh(S.cg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,color:0xff5040,opacity:.3,toneMapped:false}));m.renderOrder=2;root.add(m);S.cones[i]=m}return S.cones[i]}
function halo(c){const t=halo.t??=canvasTex(64,64,(x)=>{const q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64)});const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:c,transparent:true,opacity:.4,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(1.3);return s}
function item(t){const[k,c]=t.split(':'),b=new Batch();let h=0xffffff;
 if(k==='key'){const m=std({color:new C3(c),metalness:.7,roughness:.28,emissive:new C3(c),emissiveIntensity:.35});h=c;b.add(m,new THREE.TorusGeometry(.11,.032,10,24),0,.42,0).add(m,cyl(.025,.025,.34,10),0,.14,0).add(m,box(.1,.04,.03),.06,.02,0).add(m,box(.07,.04,.03),.05,.09,0)}
 if(k==='fuel'){const m=own(M.car,{color:new C3(0xb3261c)});h=0xff7a50;b.add(m,box(.42,.46,.2),0,.23,0).add(m,box(.24,.05,.07),-.02,.55,0).add(m,box(.05,.1,.07),-.12,.5,0).add(m,box(.05,.1,.07),.08,.5,0).add(M.dark,cyl(.04,.05,.13,10),.17,.51,0,0,0,-.5);for(const r of[.7,-.7])b.add(m,box(.44,.03,.215),0,.23,0,0,0,r)}
 if(k==='battery'){h=0x60c0ff;b.add(M.dark,box(.46,.28,.26),0,.14,0).add(own(M.car,{color:new C3(0x2f7fc0)}),box(.47,.1,.27),0,.15,0).add(M.dark,box(.47,.03,.27),0,.29,0).add(M.red,cyl(.03,.03,.07,10),-.15,.33,.05).add(M.steel,cyl(.03,.03,.07,10),.15,.33,.05)}
 if(k==='wheel'){h=0xd0e0ff;b.add(M.rubber,new THREE.TorusGeometry(.24,.085,14,28),0,.33,0).add(M.steel,cyl(.17,.17,.07,20),0,.33,0,0,Math.PI/2);for(let i=0;i<5;i++)b.add(M.dark,cyl(.022,.022,.08,8),Math.cos(i*TAU/5)*.09,.33+Math.sin(i*TAU/5)*.09,0,0,Math.PI/2)}
 if(k==='stone'){const s=new THREE.DodecahedronGeometry(.12,1);const p=s.attributes.position;for(let i=0;i<p.count;i++){const q=.8+hash(Math.round(p.getX(i)*50),Math.round(p.getY(i)*50))*.35;p.setXYZ(i,p.getX(i)*q*1.2,p.getY(i)*q*.8,p.getZ(i)*q)}s.computeVertexNormals();const m=own(M.concrete,{color:new C3(0xa8a8a8)});b.add(m,s,-.08,.08,0).add(m,s,.12,.07,.06,1).add(m,s,.02,.07,-.13,2)}
 if(k==='heart'){h=0xff8080;const m=std({color:0xe9e6de,roughness:.5}),r=own(M.red,{emissiveIntensity:.7});b.add(m,box(.44,.3,.22),0,.17,0).add(r,box(.17,.05,.23),0,.17,0).add(r,box(.05,.17,.23),0,.17,0).add(M.dark,box(.16,.04,.05),0,.35,0)}
 if(k==='star'){h=0xffd23f;b.add(std({color:0xffc020,metalness:.7,roughness:.22,emissive:0xff9a00,emissiveIntensity:.7}),starG())}
 if(k==='fire'){h=0xff9050;const m=own(M.car,{color:new C3(0xc8201c)});for(const[x,z]of[[-.08,0],[.08,0],[0,.1]])b.add(m,cyl(.06,.06,.36,14),x,.22,z).add(M.trim,cyl(.062,.062,.04,14),x,.32,z).add(M.lit,cyl(.012,.012,.12,6),x,.46,z)}
 const g=b.group();if(k!=='stone'){const s=halo(h);s.position.y=.3;g.add(s)}return g}
const cv3=new V3();let camP=null;
function drawMap(g,dt){const{P,Ti,Z,items,stones,T:t,ch}=g,port=H>W;
 cam.fov=34;cam.updateProjectionMatrix();const hv=Math.atan(Math.tan(17*Math.PI/180)*cam.aspect),d=port?3.6/Math.tan(hv):4.1/Math.tan(17*Math.PI/180),an=.8;
 const map=g.M,tx=Math.min(map.w-2.6,Math.max(2.6,P.x+Math.cos(P.face)*.5)),tz=Math.min(map.h-(port?5.6:4),P.y+Math.sin(P.face)*.7+(port?.9:.1));if(!camP||S.first||Math.hypot(camP.x-tx,camP.z-tz)>9)camP=new V3(tx,0,tz);camP.x+=(tx-camP.x)*Math.min(1,dt*4);camP.z+=(tz-camP.z)*Math.min(1,dt*4);S.first=0;const sh=g.calm?0:g.shake*.14;
 cam.position.set(camP.x+(Math.random()-.5)*sh,Math.sin(an)*d,camP.z+Math.cos(an)*d);cam.lookAt(camP.x,0,camP.z+(Math.random()-.5)*sh);scene.fog.near=d+5;scene.fog.far=d+24;
 hemi.color.set(ch===2?0x86a4dc:ch===5?0x7fb8b0:0x9088c8);hemi.groundColor.set(0x2c3038);hemi.intensity=1.5;moon.color.set(ch===2?0xb4caff:0xc4b8ff);moon.intensity=1.9;moon.position.set(camP.x-5,10,camP.z+6);moon.target.position.set(camP.x,0,camP.z-1);const c=moon.shadow.camera;if(c.right!==9){c.left=-9;c.right=9;c.top=10;c.bottom=-10;c.near=1;c.far=28;c.updateProjectionMatrix()}
 const fx=Math.cos(P.face),fz=Math.sin(P.face);S.ta??=P.face;let da=((P.face-S.ta+Math.PI*3)%TAU)-Math.PI;S.ta+=da*Math.min(1,dt*9);torch.position.set(P.x+Math.cos(S.ta)*.25,.95,P.y+Math.sin(S.ta)*.25);torch.target.position.set(P.x+Math.cos(S.ta)*5,.25,P.y+Math.sin(S.ta)*5);torch.color.set(0xffefcf);torch.intensity=46;torch.distance=12;
 const near=S.lamp.map(l=>[Math.hypot(l[0]-camP.x,l[2]-camP.z),l]).sort((a,b)=>a[0]-b[0]);lamps[2].position.set(P.x,2.1,P.y+1.9);lamps[2].color.set(0xdfe6ff);lamps[2].intensity=7;lamps[2].distance=5;lamps.slice(0,2).forEach((l,i)=>{const n=near[i];if(n){l.position.set(...n[1]);l.color.set(0xffb868);l.intensity=n[0]<16?26:0;l.distance=8}});
 for(const o of S.house){const u=o.userData,hide=P.x>u.x0-1.4&&P.x<u.x1+1.4&&u.z0>P.y-.3&&u.z0-P.y<u.h*1.05,f=hide?.05:1;if(Math.abs(u.fade-f)>.01||u.fade!==f){if(!u.own){u.own=1;o.children.forEach(c=>{c.material=c.material.clone();c.material.transparent=true})}u.fade+=(f-u.fade)*Math.min(1,dt*8);if(Math.abs(u.fade-f)<.02)u.fade=f;o.children.forEach(c=>{c.material.opacity=u.fade;c.material.depthWrite=u.fade>.9;c.castShadow=u.fade>.5})}}
 for(const k in S.gate)S.gate[k].visible=map.a.some(r=>r.includes(k));
 /* people */
 const blink=P.inv>0&&(t*9|0)%2;S.pp=(S.pp||0)+dt*(P.run?1.65:g.carry?.8:1.05)*(P.mv?1:0);let p=who('you','you');put(p,P.x,P.y,yaw(P.face),dt);p.pose(dt,{move:P.mv,run:P.run,phase:S.pp,reachOne:P.push,carry:!!g.carry,throwing:g.thr>0?g.thr:0});p.visible=!blink;wear(p);
 S.tp=(S.tp||0)+dt*(Ti.mv?1.25:0);p=who('timmy','timmy');put(p,Ti.x,Ti.y,yaw(Ti.face),dt);p.pose(dt,{move:Ti.mv,phase:S.tp,run:Ti.mv&&P.run,scared:Ti.froz?1:Math.max(.25,Ti.fear)});p.visible=!blink;if(Ti.froz)p.position.x+=(Math.random()-.5)*.02;
 cam.updateMatrixWorld();pv.set(P.x,.6,P.y);const vz=-pv.clone().applyMatrix4(cam.matrixWorldInverse).z;pv.project(cam);const rt=cfg.ratio;hole.value.set((pv.x+1)/2*W*rt,(pv.y+1)/2*H*rt,W/d*rt*(port?3.2:1.1),vz-.55);
 let ci=0;for(const z of Z){const di=Math.hypot(z.x-camP.x,(z.y-camP.z)*.6);if(di>9.5)continue;const q=who(z,zk(z));put(q,z.x,z.y,yaw(z.face),dt);const chs=z.st==='chase';q.pose(dt,{move:z.mv&&z.stun<=0,phase:z.ph*.12,reach:chs?1:z.st==='look'?.45:.12,stun:z.stun>0,rate:1});
  if(z.stun<=0&&!chs){const m=cone(ci++),hot=z.sus>.05||z.st==='look';m.visible=true;m.position.set(z.x,.025,z.y);m.rotation.y=yaw(z.face);m.scale.set(5.3,1,5.3);m.material.color.set(hot?0xffa020:0xff4030);m.material.opacity=hot?.42:.26}}
 for(let i=ci;i<S.cones.length;i++)S.cones[i].visible=false;
 drawX(g,dt);drawBooms(g.booms||[]);
 /* things to pick up */
 const live=new Set(items);for(const[i,o]of S.items)if(i!=='carry'&&!live.has(i)){root.remove(o);S.items.delete(i)}for(const i of items){let o=S.items.get(i);if(!o){o=item(i.t);root.add(o);S.items.set(i,o)}o.position.set(i.x,i.t==='stone'?0:.1+Math.sin(t*2.5+i.x)*.05,i.y);if(i.t!=='stone')o.rotation.y=t*1.1}
 let o=S.items.get('carry');if(o&&(!g.carry||o.userData.k!==g.carry)){root.remove(o);S.items.delete('carry');o=null}if(g.carry){if(!o){o=item(g.carry);o.userData.k=g.carry;root.add(o);S.items.set('carry',o)}o.position.set(P.x+fx*.38,.42,P.y+fz*.38);o.rotation.y=yaw(P.face)}
 S.st??=[];stones.forEach((s,i)=>{if(!S.st[i]){S.st[i]=item('stone');S.st[i].scale.setScalar(.8);root.add(S.st[i])}const m=S.st[i];m.visible=true;m.position.set(s.x,.6+Math.sin((.62-s.t)/.62*Math.PI)*.5,s.y);m.rotation.set(t*12,t*9,0)});for(let i=stones.length;i<S.st.length;i++)S.st[i].visible=false;
 if(S.bus&&g.near?.id==='engine'&&g.push)S.bus.position.y=Math.abs(Math.sin(t*40))*.012}

/* ---------- the road ---------- */
function road(){fresh('road');sky(0x0c1220,20,62);
 const gm=T.asphalt.clone(),gn=T.asphalt_n.clone(),gr=T.asphalt_r.clone(),gg=T.grass.clone();for(const x of[gm,gn,gr])x.repeat.set(2.1,25);gg.repeat.set(28,36);S.tx=[gm,gn,gr,gg];
 const r=new THREE.Mesh(plane(8.4,100),std({map:gm,normalMap:gn,roughnessMap:gr,roughness:1}));r.rotation.x=-Math.PI/2;r.position.set(0,.01,-36);r.receiveShadow=true;const e=new THREE.Mesh(plane(110,100),std({map:gg,color:0x9aa88a,roughness:1}));e.rotation.x=-Math.PI/2;e.position.set(0,0,-36);e.receiveShadow=true;root.add(e,r);
 S.dash=new THREE.Group();const b=new Batch(),wl=std({color:0xd8d6cc,roughness:.7});for(let i=0;i<28;i++)for(const q of[-1.5,-.5,.5,1.5])b.add(wl,plane(.09,1.5),q*1.55,.02,8-i*3.4,0,-Math.PI/2);S.dash.add(b.group(false));const b2=new Batch();for(const q of[-1,1])b2.add(wl,plane(.12,100),q*4.02,.02,-36,0,-Math.PI/2);root.add(S.dash,b2.group(false));
 if(!treeG)treeG=keep(treeGeo());if(!bushG)bushG=keep(bushGeo());S.side=[];for(let i=0;i<26;i++){const o=(i%3?treeG:bushG).clone(),s=i%2?1:-1;o.position.set(s*(5.6+rnd()*5),0,8-i*2.6);o.rotation.y=rnd()*6;o.scale.setScalar(1+rnd()*.6);root.add(o);S.side.push(o)}
 S.bus=bus();S.bus.rotation.y=Math.PI/2;S.busH=new THREE.Group();S.busH.add(S.bus);S.busH.scale.set(1,1,.86);root.add(S.busH);S.pool={};S.on=new Map();
 S.camp=new THREE.Group();S.camp.visible=false;const cb=new Batch(),can=std({map:T.plaster,color:0xb8ac88,roughness:1,side:THREE.DoubleSide});for(const x of[-4.6,4.6])cb.add(M.concrete,box(.5,3.2,.5,1),x,1.6,0);cb.add(own(M.metal,{color:new C3(0x4f7a52)}),box(9.6,.5,.3),0,3.2,0);for(const x of[-8,8,-12,12])cb.add(can,new THREE.ConeGeometry(2,2,4),x,1,-4,Math.PI/4);for(const x of[-4.6,4.6])cb.add(M.bulb,box(.3,.3,.3),x,3.4,.2);S.camp.add(cb.group());root.add(S.camp)}
const CC=[0x3b5d86,0x8f2f2a,0x596a58,0x9aa0a6];
function take(k,mk){const l=S.pool[k]??=[];const o=l.pop()||mk();o.userData.k=k;o.visible=true;root.add(o);return o}
function thing(o){if(o.k==='car'){const i='#4c7fb8 #b8574c #6f8f5a #8a8f9a'.split(' ').indexOf(o.c);return take('car'+i,()=>{const g=new THREE.Group(),c=car(CC[Math.max(0,i)]);c.rotation.y=Math.PI/2;c.scale.setScalar(.95);g.add(c);return g})}
 if(o.k==='block')return take('block',()=>{const t=canvasTex(256,64,(x)=>{x.fillStyle='#e6e2d6';x.fillRect(0,0,256,64);x.fillStyle='#c02d22';for(let i=-1;i<6;i++){x.beginPath();x.moveTo(i*56,64);x.lineTo(i*56+28,64);x.lineTo(i*56+64,0);x.lineTo(i*56+36,0);x.fill()}}),b=new Batch(),m=std({map:t,roughness:.6});b.add(m,box(1.4,.24,.06),0,.78,0).add(m,box(1.4,.2,.06),0,.45,0);for(const x of[-.55,.55])b.add(M.metal,box(.05,.9,.05),x,.45,-.04).add(M.metal,box(.08,.05,.7),x,.03,0);b.add(M.lit,cyl(.07,.07,.05,12),.5,.98,0,0,Math.PI/2);return b.group()});
 if(o.k==='barrel')return take('barrel',()=>{const b=new Batch(),m=own(M.car,{color:new C3(0x2f6076)}),pr=[[0,0],[.25,0],[.26,.03],[.25,.06],[.25,.26],[.265,.28],[.25,.3],[.25,.52],[.265,.54],[.25,.56],[.25,.78],[.26,.8],[.23,.81],[.22,.78],[0,.78]].map(p=>new THREE.Vector2(...p)),g=new THREE.LatheGeometry(pr,20);b.add(m,g,-.3,0,.1).add(m,g,.3,0,0).add(own(M.car,{color:new C3(0xa8502a)}),g,0,0,-.5);return b.group()});
 if(o.k==='ramp')return take('ramp',rampG);if(o.k==='star')return take('star',()=>{const g=item('star');g.scale.setScalar(2.4);return g});
 return take('heart',()=>{const g=item('heart');g.scale.setScalar(1.7);return g})}
const mix=(a,b,k)=>new C3(a).lerp(new C3(b),k);
function drawRoad(g,dt){const{V,T:t}=g,pr=Math.min(1,V.d/g.LEN),dawn=Math.max(0,(pr-.62)/.38),port=H>W;
 cam.fov=port?56:42;cam.updateProjectionMatrix();const hv=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),d=Math.max(port?10:11,(port?4.75:3)/Math.tan(hv)),a=port?.64:.62,sh=g.calm?0:g.shake*.16;cam.position.set(V.x*.45+(Math.random()-.5)*sh,Math.sin(a)*d,Math.cos(a)*d-(port?1.2:2));cam.lookAt(V.x*.45,0,(port?-3.4:-3.5)+(Math.random()-.5)*sh);
 const sk=mix(0x0c1220,0xd99a72,dawn);scene.background.copy(sk);scene.fog.color.copy(sk);scene.fog.near=d+8;scene.fog.far=d+44;hemi.color.copy(mix(0x86a0d8,0xffd8b8,dawn));hemi.groundColor.set(0x34382c);hemi.intensity=.95+dawn*.9;moon.color.copy(mix(0xb4caff,0xffc890,dawn));moon.intensity=1.2+dawn*2;moon.position.set(-6,10,5);moon.target.position.set(0,0,-4);const c=moon.shadow.camera;if(c.right!==11){c.left=-11;c.right=11;c.top=15;c.bottom=-10;c.near=1;c.far=34;c.updateProjectionMatrix()}
 const u=V.d;S.tx.slice(0,3).forEach(x=>x.offset.y=(u/4)%1);S.tx[3].offset.y=(u*36/100)%1;S.dash.position.z=u%3.4;for(const o of S.side){o.position.z+=V.sp*dt*(g.mode==='play'?1:0);if(o.position.z>11)o.position.z-=67.6}
 S.busH.position.set(V.x,Math.abs(Math.sin(t*23))*.012+(V.z||0),.1);S.busH.rotation.set(V.air>0?(V.air/1.15-.5)*.5:0,-V.rot*1.3,V.rot*.25);S.busH.visible=!(g.P.inv>0&&(t*10|0)%2);
 torch.position.set(V.x,1,-1.6);torch.target.position.set(V.x-0+V.rot*8,0,-9);torch.intensity=150*(1-dawn*.7);torch.distance=26;torch.angle=.62;lamps[0].position.set(V.x,1.2,2.6);lamps[0].color.set(0xff3020);lamps[0].intensity=6*(1-dawn);lamps[0].distance=5;lamps[1].intensity=lamps[2].intensity=0;
 const seen=new Set();for(const o of V.rows){const z=-(o.y-u);if(z<-46)continue;seen.add(o);if(o.k==='z'){const p=who(o,zk(o),.95);p.position.set(o.x,o.fly?Math.sin(Math.min(1,o.air||0)*3)*.9:0,z);p.rotation.y=o.fly?p.rotation.y+dt*9:Math.sin(o.ph*.05)*.5;p.pose(dt,{move:1,phase:o.ph*.13,reach:1,stun:!!o.fly});continue}
  let m=S.on.get(o);if(!m){m=thing(o);m.rotation.set(0,(hash(o.y,o.x)-.5)*(o.k==='car'?.5:.3),0);S.on.set(o,m)}m.position.set(o.x,o.fly?Math.sin(Math.min(1,(o.air||0)*.8)*3)*.8:0,z);if(o.fly){m.rotation.y+=dt*5*o.fly;m.rotation.z=(o.air||0)*o.fly*.7}if(o.k==='heart'||o.k==='star')m.rotation.y=t*2;if(o.k==='ramp')m.rotation.set(0,0,0)}
 for(const[o,m]of S.on)if(!seen.has(o)){root.remove(m);S.pool[m.userData.k].push(m);S.on.delete(o)}
 for(let i=0;i<6;i++){const p=who('h'+i,'z'+(i+1),.95);p.position.set((i-2.5)*1.35+Math.sin(t*1.1+i*2)*.25,0,(port?3.6:3)+Math.sin(t*1.7+i*1.9)*.35+(i%2)*.6-V.bump);p.rotation.y=Math.PI+Math.sin(t+i)*.12;p.pose(dt,{move:1,phase:t*1.35+i*.31,reach:1})}
 const cz=-(g.LEN+6-u);S.camp.visible=cz>-46;S.camp.position.z=cz}

/* ---------- opening picture and happy ending ---------- */
function drawTitle(g,dt){if(!S.title){S.title=1;S.door.visible=true}const t=g.T,port=H>W;lightRoom(true,t);lamps[1].intensity=9+Math.sin(t*3)*2.5;lamps[1].color.set(0xff6a24);lamps[0].intensity=5;lamps[0].position.set(4.4,2.1,4.6);moon.intensity=.55;hemi.intensity=.5;
 cam.fov=port?46:34;cam.updateProjectionMatrix();const dr=Math.sin(t*.25)*.1;if(port){cam.position.set(2.62+dr,1.5,6.9);cam.lookAt(2.55,.62,1.9)}else{cam.position.set(3.1+dr,1.25,6.2);cam.lookAt(2.9,.86,1.9)}
 const b=t%3.4,j=b<1.2&&b%.4<.1&&!g.calm?1:0;S.door.rotation.x=j*.05;S.scr.forEach((s,i)=>{s.visible=i<5;s.position.set([-.35,.2,.45,-.1,-.5][i],[.7,.6,.35,.35,.4][i],.052);s.rotation.z=i*.13-.2});
 for(let i=0;i<3;i++){const p=who('d'+i,['z2','z1','z3'][i]);p.position.set(2.04+i*.46+Math.sin(t*.9+i*2)*.03,0,i===1?1.62:1.5);p.rotation.y=(1-i)*.2;p.pose(dt,{claw:Math.sin(t*.8+i*1.7)>.2,reach:1})}
 let p=who('you','you');p.position.set(2.08,0,2.62);p.rotation.y=Math.PI-.1;p.pose(dt,{push:1});wear(p);p=who('timmy','timmy');p.position.set(3.12,0,3.35);p.rotation.y=-.25;p.pose(dt,{scared:.75});torch.intensity=14;torch.position.set(4.2,2,6);torch.target.position.set(3,.7,3);torch.color.set(0xdfe8ff);torch.distance=9}
function ending(){fresh('end');sky(0xe8b080,16,60);const e=new THREE.Mesh(plane(120,90),std({map:T.grass.clone(),color:0xc8d0a8,roughness:1}));e.material.map.repeat.set(36,27);e.rotation.x=-Math.PI/2;e.position.z=-20;e.receiveShadow=true;root.add(e);S.bus=bus();S.bus.position.set(.3,0,-1.9);S.bus.rotation.y=.12;root.add(S.bus);
 const b=new Batch(),can=std({map:T.plaster,normalMap:T.plaster_n,color:0xc8bc98,roughness:1,side:THREE.DoubleSide});for(const[x,z]of[[-4.4,-5],[4.8,-4.6],[-8,-9],[8.4,-9],[1.5,-10]])b.add(can,new THREE.ConeGeometry(1.9,2,4,1,true),x,1,z,Math.PI/4+x*.1).add(M.dark,box(.5,.9,.02),x,.45,z+1.12);root.add(b.group());if(!treeG)treeG=keep(treeGeo());const l=[];for(let i=0;i<34;i++)l.push([(i-17)*1.8,0,-15-hash(i,3)*8,i,1.3+hash(i,1)]);root.add(inst(treeG,l,false));if(!bushG)bushG=keep(bushGeo())}
function drawEnd(g,dt){const t=g.T,port=H>W;hemi.color.set(0xffe6cc);hemi.groundColor.set(0x5a5a3a);hemi.intensity=1.7;moon.color.set(0xffd2a0);moon.intensity=3;moon.position.set(5,6,7);moon.target.position.set(0,0,0);const c=moon.shadow.camera;c.left=-7;c.right=7;c.top=7;c.bottom=-6;c.near=1;c.far=24;c.updateProjectionMatrix();torch.intensity=0;for(const l of lamps)l.intensity=0;
 cam.fov=port?48:34;cam.updateProjectionMatrix();cam.position.set(Math.sin(t*.15)*.3,1.7,port?8.2:7);cam.lookAt(0,port?-.5:.35,0);
 KK.forEach((n,i)=>{const p=who('e'+i,n);p.position.set(port?(i%4-1.5)*.82+(i>3?.35:0):(i-3.5)*.85,Math.abs(Math.sin(t*4+i))*.12,port?(i>3?-.55:.25):0);p.rotation.y=Math.sin(i)*.2;p.pose(dt,{cheer:1})});let p=who('you','you');p.position.set(-.42,0,1.35);p.rotation.y=.25;p.pose(dt,{});wear(p);p=who('timmy','timmy');p.position.set(.36,Math.abs(Math.sin(t*5))*.16,1.45);p.rotation.y=-.1;p.pose(dt,{cheer:1})}

/* ---------- every frame ---------- */
export function frame(g,dt){const want=g.mode==='title'?'room':g.mode==='end'?'end':g.ch===1?'room':g.ch===4?'road':'map';
 if(g.reset||cur!==want||(want==='map'&&S.map!==g.M)||(g.mode!=='title'&&S.title)){want==='room'?room():want==='map'?streets(g.M,g.ch):want==='road'?road():ending();camP=null}
 dt=Math.min(dt,.05);if(g.mode==='title')drawTitle(g,dt);else if(want==='room')drawRoom(g,dt);else if(want==='map')drawMap(g,dt);else if(want==='road')drawRoad(g,dt);else drawEnd(g,dt);
 sweep();if(window.__cov){const c=window.__cov;cam.fov=42;cam.updateProjectionMatrix();cam.position.set(14.2,1.25,20.6);cam.lookAt(14.6,1.85,12);S.X?.ln&&(S.X.ln.visible=S.X.rg.visible=false);moon.position.set(12,7,22);moon.intensity=2.6}cam.updateMatrixWorld();R3.render(scene,cam)}
const pv=new V3();
export function project(x,y,h=0){pv.set(x,h,y).project(cam);return[(pv.x+1)/2*W,(1-pv.y)/2*H,pv.z]}
/* slower phones get a lighter picture */
let slow=0,fast=0;
export function pace(ms){if(ms>36)slow++;else slow=Math.max(0,slow-1);if(slow>45){slow=0;if(cfg.ratio>1.3){cfg.ratio=1.25;resize()}else if(cfg.ratio>1){cfg.ratio=1;resize()}else if(cfg.shadow){cfg.shadow=false;moon.castShadow=false}else if(cfg.ratio>.7){cfg.ratio=.7;resize()}}}
export const info=()=>R3.info.render;
