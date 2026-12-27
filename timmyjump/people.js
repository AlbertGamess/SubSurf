/* Realistic people: loads the packed bodies and moves their bones.
   Bodies, skin, hair and clothes: MakeHuman (CC0). */
import * as THREE from 'three';
const V3=THREE.Vector3,Q4=THREE.Quaternion,UP=new V3(0,1,0);
const BONES=['hips','spine','chest','neck','head','clavL','uarmL','farmL','handL','clavR','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const PAR=[-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,0,16,17];
const DIRS=['spine','chest','neck','head','hipx','shx','uarmL','farmL','uarmR','farmR','thighL','shinL','footL','thighR','shinR','footR'];
let data=null;const kinds={};
export async function loadPeople(base,onBytes){
 const r=await fetch(base+'people.json');if(!r.ok)throw new Error('people '+r.status);
 let buf;if(r.body){const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;onBytes?.(n)}const u=new Uint8Array(n);let o=0;for(const p of parts){u.set(p,o);o+=p.length}buf=u.buffer}else buf=await r.arrayBuffer();
 {const t=JSON.parse(new TextDecoder().decode(buf))[0],s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);buf=u.buffer}
 const dv=new DataView(buf),jl=dv.getUint32(12,true);const J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))).extras;data={buf,off:28+jl,...J};
 for(const k of['walk','zombie'])data.anim[k]=data.anim[k].map(f=>DIRS.map(d=>new V3(...f[d])));
 const rs=data.anim.rest;data.rest={spine:new V3(...rs.spine),chest:new V3(...rs.chest),neck:new V3(...rs.neck),head:new V3(...rs.head),foot:new V3(...rs.foot)};
 return Object.keys(data.chars)}
const tl=new THREE.TextureLoader();
export function kind(name,base){
 if(kinds[name])return kinds[name];const c=data.chars[name],g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(data.buf,data.off+o,n);
 g.setAttribute('position',new THREE.BufferAttribute(A(Int16Array,c.P,c.n*4),4,true));g.setAttribute('normal',new THREE.BufferAttribute(A(Int8Array,c.N,c.n*4),4,true));
 g.setAttribute('color',new THREE.BufferAttribute(A(Uint8Array,c.C,c.n*4),4,true));g.setAttribute('uv',new THREE.BufferAttribute(A(Uint16Array,c.U,c.n*2),2,true));
 g.setAttribute('skinWeight',new THREE.BufferAttribute(A(Uint8Array,c.W,c.n*4),4,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(A(Uint8Array,c.B,c.n*4),4));
 g.setIndex(new THREE.BufferAttribute(A(Uint16Array,c.I,c.ni),1));g.boundingSphere=new THREE.Sphere(new V3(0,.45,0),.75);
 const map=tl.load(base+name+'.webp'),nm=tl.load(base+name+'_n.webp');map.flipY=nm.flipY=false;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const mat=new THREE.MeshStandardMaterial({map,normalMap:nm,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,envMapIntensity:.7});mat.normalScale.set(.9,.9);
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vColor.a;')
  /* a little warm light passes through the edges of skin and cloth */
  .replace('#include <opaque_fragment>','float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*rim*rimLight;\n#include <opaque_fragment>').replace('#include <common>','#include <common>\nuniform vec3 rimLight;');s.uniforms.rimLight=rimLight};
 const J=c.joints.map(j=>new V3(...j)),k={name,c,g,mat,J,scale:1};
 const d=(a,b)=>J[b].clone().sub(J[a]).normalize();
 k.lim={uarmL:d(6,7),farmL:d(7,8),uarmR:d(10,11),farmR:d(11,12),thighL:d(13,14),shinL:d(14,15),thighR:d(16,17),shinR:d(17,18)};k.hipx=d(16,13);k.shx=d(10,6);
 return kinds[name]=k}
export const rimLight={value:new THREE.Color(.10,.13,.2)};
const inv=J=>new THREE.Matrix4().makeTranslation(-J.x,-J.y,-J.z);
const q=new Q4(),q2=new Q4(),v=new V3(),v2=new V3(),m4=new THREE.Matrix4(),ax=new V3(),ay=new V3(),az=new V3();
export class Person extends THREE.Group{
 constructor(k,scale=.98){super();this.k=k;this.isMob=k.name[0]==='z';
  const b=BONES.map((n,i)=>{const o=new THREE.Bone();o.position.copy(k.J[i]);if(PAR[i]>=0)o.position.sub(k.J[PAR[i]]);return o});b.forEach((o,i)=>{if(PAR[i]>=0)b[PAR[i]].add(o)});
  this.b=b;this.mesh=new THREE.SkinnedMesh(k.g,k.mat);/* positions are stored divided by 2 */
  this.body=new THREE.Group();this.add(this.body);this.body.add(b[0]);this.body.add(this.mesh);
  const pre=new THREE.Matrix4().makeScale(2,2,2);this.mesh.bind(new THREE.Skeleton(b,k.J.map(inv)),pre);
  this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.frustumCulled=true;
  this.sc=scale;this.scale.setScalar(scale);this.d=DIRS.map(()=>new V3(0,1,0));this.t=DIRS.map(()=>new V3());this.wq=BONES.map(()=>new Q4());this.ph=Math.random()*9;this.first=true;this.lift=0;this.seed=Math.random()*99;
  if(k.name==='timmy')this.glasses()}
 glasses(){const c=this.k.c,mt=new THREE.MeshStandardMaterial({color:0x1b2430,roughness:.3,metalness:.4}),L=new V3(...c.eyeL),R=new V3(...c.eyeR),H=this.k.J[4],g=new THREE.Group(),hs=L.distanceTo(R);
  for(const e of[L,R]){const t=new THREE.Mesh(new THREE.TorusGeometry(hs*.36,hs*.045,8,24),mt);t.position.copy(e).sub(H).add(v.set(0,-hs*.05,hs*.62));g.add(t);
   const gl=new THREE.Mesh(new THREE.CircleGeometry(hs*.35,20),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.1,roughness:.02}));gl.position.copy(t.position);g.add(gl);
   const s=e===L?1:-1,a=new THREE.Mesh(new THREE.BoxGeometry(hs*.05,hs*.06,hs*1.35),mt);a.position.copy(t.position).add(v.set(s*hs*.62,hs*.05,-hs*.7));a.rotation.y=s*.12;g.add(a)}
  const br=new THREE.Mesh(new THREE.BoxGeometry(hs*.3,hs*.05,hs*.05),mt);br.position.copy(L).add(R).multiplyScalar(.5).sub(H).add(v.set(0,hs*.02,hs*.66));g.add(br);this.b[4].add(g)}
 /* choose a target pose; p: walk 0..1, run, scared, push, reach, carry, stun, crouch, climb */
 pose(dt,p={}){
  const T=this.t,A=data.anim,set=(i,x,y,z)=>T[i].set(x,y,z).normalize();this.ph+=dt*(p.rate||1);const time=(this.time=(this.time||this.seed)+dt);
  const clip=(c,ph)=>{const n=c.length,f=((ph%1)+1)%1*n,i=f|0,u=f-i,a=c[i],b=c[(i+1)%n];for(let k=0;k<T.length;k++)T[k].lerpVectors(a[k],b[k],u).normalize()};
  const br=Math.sin(time*1.7)*.012,R=data.rest;
  if(this.isMob&&!p.stun){clip(A.zombie,p.move?p.phase:this.seed+time*.05);
   if(!p.move){T[10].lerp(v.set(.1,-1,.02),.7).normalize();T[13].lerp(v.set(-.1,-1,.05),.7).normalize();T[11].lerp(v.set(.1,-1,-.08),.7).normalize();T[14].lerp(v.set(-.1,-1,-.06),.7).normalize()}
   if(p.reach!==undefined){const k=p.reach,w=Math.sin(time*2.2)*.12;
    T[6].lerp(v.set(.42,-.9,.12+w*.4),1-k).normalize();T[7].lerp(v.set(.1,-.9,.42+w),1-k).normalize();T[8].lerp(v.set(-.3,-.95,.05-w*.4),1-k).normalize();T[9].lerp(v.set(-.05,-.85,.55-w),1-k).normalize()}
   T[3].x+=Math.sin(time*.9)*.16;T[3].z+=.12+Math.sin(time*1.3)*.08;T[3].normalize();
   if(p.claw){const s=Math.sin(time*9),c=Math.cos(time*9);set(6,.35,.3+s*.35,1);set(7,-.1,.7+s*.6,.8);set(8,-.35,.3+c*.35,1);set(9,.1,.7+c*.6,.8)}}
  else{
   if(p.move){clip(A.walk,p.phase);if(p.run)for(const k of[10,13]){T[k].z*=1.45;T[k].normalize()}
    if(p.run){T[11].z-=.45;T[14].z-=.45;T[11].normalize();T[14].normalize();for(const k of[7,9]){T[k].y+=.55;T[k].z+=.35;T[k].normalize()}T[0].copy(R.spine);T[0].z+=.2}
    else{for(const k of[10,13,11,14]){T[k].z*=.8;T[k].normalize()}for(const k of[7,9]){T[k].y-=.45;T[k].normalize()}for(const k of[6,8]){T[k].z+=.2;T[k].normalize()}}}
   else{T[0].copy(R.spine);T[1].copy(R.chest);T[2].copy(R.neck);T[3].copy(R.head);T[4].set(1,0,0);T[5].set(1,0,0);set(6,.16,-1,-.03+br);set(7,.03,-1,.2);set(8,-.16,-1,-.03-br);set(9,-.03,-1,.2);set(10,.07,-1,.02);set(11,.02,-1,-.04);set(13,-.09,-1,.05);set(14,-.02,-1,-.05);T[12].copy(R.foot);T[15].copy(R.foot);T[12].x=.2;T[15].x=-.25;T[1].z+=br*2}
   if(p.scared){const k=p.scared,s=(Math.random()-.5)*.05*k;T[0].z+=.34*k;T[1].z+=.25*k;T[3].z+=.1*k+Math.sin(time*2.2)*.1;T[3].x+=Math.sin(time*1.1)*.25+s;
    const m=(i,x,y,z)=>T[i].lerp(v.set(x,y,z).normalize(),.9*k).normalize();m(6,.12+s,-.85,.45);m(7,-.62,.62+s,.5);m(8,-.12,-.85,.45);m(9,.62,.62-s,.5);
    if(!p.move){m(10,.1,-.8,.55);m(11,.02,-.85,-.5);m(13,-.14,-.8,.5);m(14,0,-.85,-.52)}}
   if(p.push){T[0].z+=.42;const w=Math.sin(time*13)*.03;set(6,.25,.12+w,1);set(7,-.05,.5,1);set(8,-.25,.12-w,1);set(9,.05,.5,1);set(10,.1,-.75,.6);set(11,.02,-1,-.35);set(13,-.12,-.8,-.5);set(14,0,-.85,-.6)}
   if(p.reachOne){set(8,-.15,-.05,1);set(9,.05,.1,1)}
   if(p.carry){set(6,.28,-.75,.55);set(7,-.12,.05,1);set(8,-.28,-.75,.55);set(9,.12,.05,1);T[0].z-=.12}
   if(p.throwing){set(8,-.6,.6,-.2+p.throwing*1.2);set(9,-.1,.5,p.throwing)}
   if(p.cheer){const w=Math.sin(time*7);set(6,.3,1,.1);set(7,.1+w*.25,1,.1);set(8,-.3,1,.1);set(9,-.1+w*.25,1,.1)}
   if(p.stun){const w=time*5;T[0].x+=Math.sin(w)*.18;T[0].z+=.2;T[3].z+=.5;T[3].x+=Math.cos(w)*.3;set(6,.3,-1,.2);set(7,.1,-1,.3);set(8,-.3,-1,.2);set(9,-.1,-1,.3)}
   if(p.climb){set(6,.2,1,.5);set(7,0,1,.4);set(8,-.2,1,.5);set(9,0,1,.4);const s=Math.sin(time*9);set(10,.1,-.3-s*.4,.8);set(11,0,-1,-.3);set(13,-.1,-.3+s*.4,.8);set(14,0,-1,-.3)}}
  const k=this.first?1:1-Math.exp(-dt*(p.snap||16));this.first=false;for(let i=0;i<T.length;i++)this.d[i].lerp(T[i],k).normalize();this.solve()}
 solve(){const D=this.d,R=data.rest,W=this.wq,L=this.k.lim,b=this.b;
  /* pelvis turns with the line of the hips, shoulders with the line of the shoulders */
  const torso=(o,rest,dir,rx,dx)=>{o.setFromUnitVectors(v.copy(rest).normalize(),v2.copy(dir).normalize());const a=Math.atan2(-dx.z,dx.x)-Math.atan2(-rx.z,rx.x);const l=Math.asin(THREE.MathUtils.clamp(dx.y,-1,1));q.setFromAxisAngle(UP,a);o.premultiply(q);q.setFromAxisAngle(v.set(0,0,1),l*.8);o.premultiply(q)};
  const hx=v2;W[0].setFromAxisAngle(UP,Math.atan2(-D[4].z,D[4].x));q.setFromAxisAngle(v.set(0,0,1),Math.asin(THREE.MathUtils.clamp(D[4].y,-1,1)));W[0].premultiply(q);
  torso(W[1],R.spine,D[0],this.k.hipx,D[4]);torso(W[2],R.chest,D[1],this.k.shx,D[5]);
  W[3].setFromUnitVectors(R.neck,D[2]);W[4].setFromUnitVectors(R.head,D[3]);q.setFromAxisAngle(UP,Math.atan2(-D[5].z,D[5].x)*.4);W[3].premultiply(q);
  W[5].copy(W[2]);W[9].copy(W[2]);
  const lim=(i,n,j)=>W[i].setFromUnitVectors(L[n],D[j]);lim(6,'uarmL',6);lim(7,'farmL',7);lim(10,'uarmR',8);lim(11,'farmR',9);lim(13,'thighL',10);lim(14,'shinL',11);lim(16,'thighR',13);lim(17,'shinR',14);
  W[8].copy(W[7]);W[12].copy(W[11]);W[15].setFromUnitVectors(R.foot,D[12]);W[18].setFromUnitVectors(R.foot,D[15]);
  for(let i=0;i<19;i++){if(PAR[i]<0)b[i].quaternion.copy(W[i]);else b[i].quaternion.copy(q2.copy(W[PAR[i]]).invert()).multiply(W[i])}
  /* keep the lower foot on the floor */
  const J=this.k.J;let lo=9;for(const c of[[13,14,15],[16,17,18]]){v.set(0,0,0);let p=0;for(const i of c){v.add(v2.copy(J[i]).sub(J[p]).applyQuaternion(W[p]));p=i}const foot=v.y;v2.set(0,-J[c[2]].y,.13).applyQuaternion(W[c[2]]);lo=Math.min(lo,foot-J[c[2]].y,foot+v2.y)}
  b[0].position.set(J[0].x,-lo+this.lift,J[0].z)}
}
