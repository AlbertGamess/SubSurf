// Game Mash: everything you can see. Shapes are merged into few meshes with painted vertices.
'use strict';
// ---------- primitives ----------
let DET=1;// more detail while building characters
const G_={};const geo=(k,f)=>{if(!G_[k]){let g=f();if(g.index)g=g.toNonIndexed();g.gk=k;G_[k]=g}return G_[k]};
// Bumpy balls for leaves and rocks, so nothing in nature is perfectly round.
const lumpy=(k,w,h,amp,fr)=>geo(k,()=>{const g=new THREE.SphereGeometry(1,w,h),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=Math.sin(x*fr+1.3)*Math.sin(y*fr*1.1+2.1)*Math.sin(z*fr+.7)+.5*Math.sin(x*fr*2.3)*Math.sin(y*fr*2.1+1)*Math.sin(z*fr*2.6),m=1+n*amp;p.setXYZ(i,x*m,y*m,z*m)}const q=g.toNonIndexed();q.computeVertexNormals();const a=q.attributes.normal,b=q.attributes.position;for(let i=0;i<a.count;i++){const l=Math.hypot(b.getX(i),b.getY(i),b.getZ(i))||1,s=.55;a.setXYZ(i,a.getX(i)*s+b.getX(i)/l*(1-s),a.getY(i)*s+b.getY(i)/l*(1-s),a.getZ(i)*s+b.getZ(i)/l*(1-s))}return q});
const LF=()=>lumpy('leaf'+(Math.random()*3|0),16,12,.3,5+Math.random()*3),RK=()=>lumpy('rock'+(Math.random()*3|0),12,9,.24,2.4+Math.random());
const S=(w=16,h=12)=>(w=w*DET|0,h=h*DET|0,geo)('s'+w+'_'+h,()=>new THREE.SphereGeometry(1,w,h));
const HS=()=>geo('hs',()=>new THREE.SphereGeometry(1,16,8,0,7,0,Math.PI/2));
const X=()=>geo('x',()=>new THREE.BoxGeometry(1,1,1));
const C=(t=1,n=14)=>(n=n*DET|0,geo)('c'+t+'_'+n,()=>new THREE.CylinderGeometry(t,1,1,n));
const K=(n=12)=>(n=n>4?n*DET|0:n,geo)('k'+n,()=>new THREE.ConeGeometry(1,1,n));
const T=(r=.3,a=6.2832)=>geo('t'+r+a,()=>new THREE.TorusGeometry(1,r,8,20,a));
const STAR=()=>geo('star',()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.48:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  const g=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:1});g.translate(0,0,-.15);return g});

class Bld{
  constructor(){this.l=[];this.g=[];this.o=new THREE.Object3D()}
  a(geom,color,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,glow=false){
    const o=this.o;o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();
    const gl=glow&&!(DAY&&geom.gk=='x'&&WIN.has(color));(gl?this.g:this.l).push([geom,glow&&!gl?0x6f8ea8:color,(this.M?this.M.clone().multiply(o.matrix):o.matrix.clone()),glow&&!gl?'glass':this.k||KIND,this.tag]);return this}
  gl(geom,color,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0){return this.a(geom,color,x,y,z,sx,sy,sz,rx,ry,rz,true)}
  at(x,y,z,s=1,ry=0,rz=0){const o=new THREE.Object3D();o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(0,ry,rz);o.updateMatrix();this.M=o.matrix;return this}
  static merge(list){
    let n=0;for(const q of list)n+=q[0].attributes.position.count;
    const P=new Float32Array(n*3),N=new Float32Array(n*3),D=new Uint8Array(n*3),T=new Uint8Array(n*4),v=new THREE.Vector3(),nm=new THREE.Matrix3();let i=0,t=0;
    for(const[g,col,m,k,tag]of list){const p=g.attributes.position,q=g.attributes.normal,w=matOf(k,col,g.gk.replace(/[^a-z].*/,''),tag);nm.getNormalMatrix(m);
      for(let k=0;k<p.count;k++,i+=3,t+=4){v.fromBufferAttribute(p,k).applyMatrix4(m);P[i]=v.x;P[i+1]=v.y;P[i+2]=v.z;v.fromBufferAttribute(q,k).applyMatrix3(nm).normalize();N[i]=v.x;N[i+1]=v.y;N[i+2]=v.z;D[i]=col>>16;D[i+1]=col>>8&255;D[i+2]=col&255;T[t]=w[0]*255;T[t+1]=w[1]*255;T[t+2]=w[2]*200;T[t+3]=w[3]/32*255}}
    const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(D,3,true));r.setAttribute('mt',new THREE.BufferAttribute(T,4,true));return r}
  done(ink=0,mat=LIT){const r=new THREE.Group();
    if(this.l.length){const m=new THREE.Mesh(Bld.merge(this.l),mat);m.castShadow=m.receiveShadow=true;r.add(m);r.lit=m;if(self.SCULPT)r.raw=this.l}
    if(this.g.length)r.add(new THREE.Mesh(Bld.merge(this.g),GLOW));
    r.children.forEach(m=>m.frustumCulled=false);return r}
}
let DAY=false;
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v;

// ---------- hero: a kid flying a giant game controller ----------
function makeHero(){
  DET=1.7;const g=new THREE.Group();g.lits={};KIND='plastic';const p=new Bld(),w=0xfff4e2,r=0xe8344a;
  p.a(S(20,14),w,0,0,0,1.15,.34,.72).a(S(),w,-1.05,-.02,.34,.5,.36,.78,0,-.35).a(S(),w,1.05,-.02,.34,.5,.36,.78,0,.35);
  p.a(S(20,14),r,0,.1,-.12,.98,.3,.5);
  p.a(C(.8),0x3a2350,-.55,.4,.12,.2,.22,.2).a(S(),0x3a2350,-.55,.52,.12,.26,.12,.26).a(C(.8),0x3a2350,.55,.4,.12,.2,.22,.2).a(S(),0x3a2350,.55,.52,.12,.26,.12,.26);
  p.a(X(),0x3a2350,-1.05,.33,-.1,.42,.12,.14).a(X(),0x3a2350,-1.05,.33,-.1,.14,.12,.42);
  [[1.05,-.3,0xffd23f],[1.27,-.1,0x35d07f],[.83,-.1,0x3fa9ff],[1.05,.1,0xff5aa5]].forEach(q=>p.gl(S(10,8),q[2],q[0],.34,q[1],.11,.08,.11));
  p.a(C(.8),0x3a2350,-.62,-.02,.82,.24,.4,.24,Math.PI/2).a(C(.8),0x3a2350,.62,-.02,.82,.24,.4,.24,Math.PI/2);
  const pm=p.done();g.add(pm);g.lits.pad=pm.lit;g.raws={pad:pm.raw};KIND='human';
  const k=new Bld(),skin=0xf6b98a,hair=0x5b2a1c,jk=0x2f6fe0;
  k.a(S(),0x2b2350,-.22,.5,.12,.2,.34,.24).a(S(),0x2b2350,.22,.5,.12,.2,.34,.24);
  k.a(S(18,14),jk,0,1.02,.05,.44,.52,.36).a(STAR(),0xffd23f,0,1.06,.39,.24,.24,.2);
  k.a(C(.8),jk,-.46,1.0,-.12,.13,.56,.13,.9,0,-.5).a(C(.8),jk,.46,1.0,-.12,.13,.56,.13,.9,0,.5);
  k.a(S(),skin,-.58,.76,-.34,.13).a(S(),skin,.58,.76,-.34,.13);
  k.a(S(20,16),skin,0,1.78,-.04,.46,.45,.45).a(S(20,16),hair,0,1.9,.06,.5,.46,.48);
  for(let i=0;i<9;i++){const a=i/9*TAU;k.a(K(8),hair,Math.cos(a)*.3,2.2+Math.sin(i*2.1)*.05,.08+Math.sin(a)*.28,.17,.42,.17,Math.sin(a)*.7,0,-Math.cos(a)*.7)}
  k.a(T(.12),0xe8344a,0,1.86,0,.53,.55,.7).a(C(1),0xe8344a,-.52,1.76,0,.21,.16,.21,0,0,Math.PI/2).a(C(1),0xe8344a,.52,1.76,0,.21,.16,.21,0,0,Math.PI/2);
  k.gl(C(1),0xffe08a,-.62,1.76,0,.11,.05,.11,0,0,Math.PI/2).gl(C(1),0xffe08a,.62,1.76,0,.11,.05,.11,0,0,Math.PI/2);
  k.a(S(8,6),0x1a0d24,-.16,1.8,-.46,.06,.09,.05).a(S(8,6),0x1a0d24,.16,1.8,-.46,.06,.09,.05);
  k.a(T(.35),0xffd23f,0,1.4,0,.27,.27,.35,Math.PI/2);
  const kid=k.done();g.add(kid);g.kid=kid;g.lits.kid=kid.lit;g.raws.kid=kid.raw;DET=1;return g}

// ---------- the bosses, about 10 tall, looking at you ----------
const eye=(b,x,y,z,r,look=0,pup=0x1a0d24,wh=0xffffff)=>{const t=b.tag,ir=pup==0x1a0d24?(wh==0xffffff?0x6a3f1c:0xc8781a):pup,px=x+look*r*.3;b.tag='eye';
  b.a(S(),wh==0xffffff?0xf3ece4:wh,x,y,z,r).a(S(12,10),ir,px,y-r*.03,z+r*.6,r*.52,r*.54,r*.43).a(S(12,10),0x050308,px,y-r*.03,z+r*.79,r*.29,r*.32,r*.27);b.gl(S(8,6),0xffffff,px-r*.17,y+r*.2,z+r*1.02,r*.09);b.tag=t;return b};
function shell(){const g=new THREE.Group(),m=litMat();g.lit=m;g.P={};g.lits={};g.raws={};g.part=(n,b,x,y,z)=>{const q=b.done(0,m);g.lits[n]=q.lit;g.raws[n]=q.raw;q.position.set(x,y,z);g.add(q);g.P[n]=q;return q};return g}
const BOSS=[
function badger(){const g=shell(),gr=0x6d6a80,bk=0x2c2536,wh=0xfff7ea;
  let b=new Bld();b.a(S(22,16),gr,0,3,0,3,3.1,2.5).a(S(20,14),wh,0,2.7,.75,2.2,2.5,2.05).a(S(),bk,-1.5,.4,.8,1,.6,1.5).a(S(),bk,1.5,.4,.8,1,.6,1.5);g.part('body',b,0,0,0);
  b=new Bld();b.a(S(24,18),wh,0,0,0,2.3,2,2).a(S(),bk,-1.02,.15,.42,.72,1.85,1.75,0,0,.12).a(S(),bk,1.02,.15,.42,.72,1.85,1.75,0,0,-.12);
  b.a(S(),wh,0,-.55,1.75,1,.75,1.2).a(S(),bk,0,-.25,2.9,.42,.34,.32).a(S(),bk,-1.9,1.25,-.1,.6).a(S(),bk,1.9,1.25,-.1,.6).a(S(),wh,-1.95,1.3,.3,.32).a(S(),wh,1.95,1.3,.3,.32);
  eye(b,-.95,.42,1.72,.5,.5,0xb31b2b,0xffe9a8);eye(b,.95,.42,1.72,.5,-.5,0xb31b2b,0xffe9a8);
  b.a(X(),bk,-.95,1,2.1,1.25,.3,.35,0,0,-.38).a(X(),bk,.95,1,2.1,1.25,.3,.35,0,0,.38).a(S(),0x7d1628,0,-1.15,1.75,.75,.3,.7).a(X(),wh,-.3,-1,2.35,.24,.34,.12).a(X(),wh,.3,-1,2.35,.24,.34,.12);
  b.a(C(1,20),wh,0,1.55,-.1,1.85,.6,1.7).a(K(18),0xe2364a,.35,3,-.15,1.7,2.6,1.55,0,0,-.25).a(K(12),0xe2364a,1.6,3.7,-.15,.62,2,.6,0,0,-1.9).a(S(),wh,2.65,3.35,-.15,.55);g.part('head',b,0,6.7,.5);
  for(const s of[-1,1]){b=new Bld();b.a(S(),gr,0,-1.2,0,.85,1.7,.85).a(S(),bk,0,-2.6,.2,.85);for(let i=-1;i<2;i++)b.a(K(8),0xfff0c4,i*.42,-3.1,.75,.16,.8,.16,2.2);const a=g.part(s<0?'l':'r',b,s*2.6,5,.4);a.rotation.z=s*.5}
  return g},
function cow(){const g=shell(),wh=0xfffaf0,bk=0x3a2030,pk=0xff9eb0;
  let b=new Bld();b.a(S(24,16),wh,0,3.3,-.6,3.2,2.6,3).a(S(),bk,-2.2,4.1,.2,1.25,1.1,1.5).a(S(),bk,2.1,2.6,.6,1.3,1.1,1.5).a(S(),bk,1.6,5,-.6,1.2,.9,1.4).a(S(),pk,0,1.1,.8,1.25,.8,1.1);
  for(const x of[-.5,.5])b.a(S(),0xff7f98,x,.5,1.4,.22,.42,.22);
  for(const x of[-1.8,1.8])b.a(C(.8),wh,x,1,1.1,.62,2.2,.62).a(C(.9),bk,x,.05,1.15,.72,.7,.75);g.part('body',b,0,0,0);
  b=new Bld();b.a(S(24,18),wh,0,.3,0,1.9,2,1.7).a(S(),bk,1,1,.55,1.02,1.15,1.25).a(S(20,14),pk,0,-1.15,1.05,1.7,1.05,1.25).a(S(),0xb03a5c,-.62,-.85,2.12,.25,.34,.2).a(S(),0xb03a5c,.62,-.85,2.12,.25,.34,.2);
  b.a(S(),0x7d1628,0,-1.75,1.5,1,.35,.8).a(X(),wh,-.25,-1.55,2.2,.42,.35,.14).a(X(),wh,.25,-1.55,2.2,.42,.35,.14);
  eye(b,-.8,.75,1.25,.58,.5);eye(b,.8,.75,1.35,.58,-.5);b.a(X(),bk,-.85,1.45,1.6,1.1,.24,.3,0,0,-.35).a(X(),0xffffff,.85,1.45,1.8,1.1,.24,.3,0,0,.35);
  for(const s of[-1,1])b.a(K(12),0xffd98a,s*1.25,2.5,0,.4,1.7,.4,0,0,-s*.5).a(S(),s<0?wh:bk,s*2.4,.9,-.1,1,.45,.35,0,0,s*.35).a(S(),pk,s*2.4,.87,.15,.7,.28,.2,0,0,s*.35);
  b.a(T(.2),0xe2364a,0,-1.9,.1,1.3,1.3,1.3,Math.PI/2).a(S(),0xffc21a,0,-2.5,1.5,.6).a(X(),0x7a4a00,0,-2.7,2.05,.4,.16,.12);g.part('head',b,0,6.6,2);
  b=new Bld();b.a(C(.7),wh,0,.8,0,.2,2.4,.2,0,0,.2).a(S(),bk,-.3,2.1,0,.5,.7,.5);g.part('tail',b,2.7,4.6,-2);return g},
function cat(){const g=shell(),or=0xff9a2e,dk=0xc85a10,cr=0xfff0d8,wd=0xb3122c;
  let b=new Bld();b.a(X(),wd,0,1.6,.4,8.4,3.2,2).a(X(),0x7a0a1e,0,3.3,.3,8.8,.3,2.5).a(X(),0xffc93c,0,2.75,1.45,8.4,.12,.1).a(X(),0x7a0a1e,0,1.95,2,8.6,.4,2.4);
  for(let i=0;i<12;i++)b.a(X(),0xfffaf0,-3.85+i*.7,2.25,2.15,.64,.24,1.9);for(let i=0;i<11;i++)if(i%7!=2&&i%7!=6)b.a(X(),0x1a0d24,-3.5+i*.7,2.45,1.8,.36,.24,1.15);
  for(const x of[-3.7,3.7])b.a(C(.7),0xffc93c,x,.8,2.8,.34,1.9,.34).gl(S(8,6),0xffe58a,x,4,.4,.3).a(C(1),0xffc93c,x,3.6,.4,.2,.5,.2);g.part('body',b,0,0,0);
  b=new Bld();b.a(S(22,16),0x1a0d24,0,4.3,-1.2,2,2.2,1.5).a(S(),0xffffff,0,4.5,-.15,.95,1.6,.6).a(K(8),0xffc93c,-.5,5.7,.55,.42,.85,.3,0,0,-1.57).a(K(8),0xffc93c,.5,5.7,.55,.42,.85,.3,0,0,1.57).a(S(),0xe8344a,0,5.7,.6,.24);g.part('suit',b,0,0,0);
  b=new Bld();b.a(S(24,18),or,0,0,0,2.4,2,1.9).a(S(),cr,-.55,-.6,1.45,.82,.62,.7).a(S(),cr,.55,-.6,1.45,.82,.62,.7).a(S(),0xff5a7a,0,-.25,2.1,.28,.2,.2).a(S(),0x7d1628,0,-1.25,1.35,.62,.5,.6);
  eye(b,-.9,.4,1.5,.56,.4,0x1a0d24,0xd8ff70);eye(b,.9,.4,1.5,.56,-.4,0x1a0d24,0xd8ff70);
  for(const s of[-1,1]){b.a(K(10),or,s*1.5,2.1,0,.85,1.6,.55,0,0,-s*.35).a(K(10),0xffb0b8,s*1.48,2,.3,.5,1.05,.35,0,0,-s*.35).a(X(),dk,s*2.05,.1,.9,.7,.22,.5,0,s*.7).a(X(),dk,s*2,-.45,.95,.7,.22,.5,0,s*.7);for(const i of[-1,1])b.a(C(1,6),0xffffff,s*2,-.55+i*.22,1.7,.045,1.9,.045,0,0,1.57+i*s*.12);b.a(X(),dk,s*.9,1.12,1.6,1,.22,.3,0,0,s*.3)}
  for(const x of[-.5,0,.5])b.a(X(),dk,x,1.6,1.05,.22,.75,.5,-.6);b.a(C(1,20),0x1a0d24,0,2.05,-.3,1.35,.14,1.35).a(C(1,20),0x1a0d24,0,2.9,-.3,.9,1.7,.9).a(C(1.02,20),0xe8344a,0,2.35,-.3,.93,.35,.93);g.part('head',b,0,7.6,-.2);
  for(const s of[-1,1]){b=new Bld();b.a(C(.8),0x1a0d24,0,0,-.8,.5,2,.5,1.2).a(S(),0xffffff,0,-.45,.2,.6,.5,.4).a(S(),or,0,-.6,.75,.72,.5,.72);g.part(s<0?'l':'r',b,s*1.9,4,1)}
  return g},
function mum(){const g=shell(),sk=0xffbf98,dr=0x17a39a,hr=0x7a2a18;
  let b=new Bld();b.a(C(.42,24),dr,0,2.4,0,3.1,4.8,2.4).a(S(),dr,0,4.9,0,1.7,1.3,1.3).a(C(.55,20),0xfff7ea,0,2.5,1.05,1.7,3.9,1.2);for(let i=0;i<9;i++)b.a(S(8,6),0xffd23f,-2.4+i*.6,.5+(i%2)*.35,2.35-Math.abs(i-4)*.22,.2);b.a(S(),0xff5aa5,-1,0,1.2,.8,.45,1.2).a(S(),0xff5aa5,1,0,1.2,.8,.45,1.2);g.part('body',b,0,0,0);
  b=new Bld();b.a(S(24,18),sk,0,0,0,1.9,2,1.7).a(S(22,16),hr,0,.65,-.45,2.15,1.85,1.7).a(S(),hr,0,2.7,-.4,1.1,.95,1.1);
  for(const x of[-1.3,-.45,.45,1.3])b.a(C(1),0xff5aa5,x,1.65-Math.abs(x)*.25,1.05,.42,.95,.42,0,0,1.57).a(C(1),0xffb8d6,x,1.65-Math.abs(x)*.25,1.05,.3,1,.3,0,0,1.57);
  eye(b,-.7,.35,1.4,.5,.4);eye(b,.7,.35,1.4,.5,-.4);b.a(X(),hr,-.75,.98,1.75,1.1,.26,.3,0,0,-.45).a(X(),hr,.75,.98,1.75,1.1,.26,.3,0,0,.45);
  b.a(S(),0xffa07a,0,-.12,1.85,.3,.36,.35).a(S(),0xff7a6a,-1.15,-.4,1.2,.42).a(S(),0xff7a6a,1.15,-.4,1.2,.42).a(S(),0x7d1628,0,-1,1.3,.85,.55,.5).a(X(),0xffffff,0,-.72,1.72,1.05,.22,.2).a(S(),0xffd23f,-1.9,-.6,.1,.26).a(S(),0xffd23f,1.9,-.6,.1,.26);g.part('head',b,0,7.4,.2);
  b=new Bld();b.a(S(),dr,0,-.3,0,.75).a(C(.8),sk,0,-1.3,.1,.42,2.2,.42).a(S(),sk,0,-2.5,.2,.55);g.part('l',b,-2,5.5,.2).rotation.z=-.6;
  b=new Bld();b.a(S(),dr,0,.3,0,.75).a(C(1),sk,0,1.3,.1,.4,2.2,.4).a(S(),sk,0,2.5,.2,.55).a(C(1),0x3a2350,0,3.2,.3,.22,1.6,.22).a(C(.9,22),0x3a3448,0,5.4,.3,1.75,.5,1.75,1.57).a(C(1,22),0x5b5470,0,5.4,.52,1.4,.2,1.4,1.57);g.part('r',b,2,5.4,.2).rotation.z=-.5;
  return g},
function pupis(){const g=shell(),c1=0x9a5a2c,c2=0x7d431d,c3=0xb87440;
  let b=new Bld();b.a(S(26,16),c2,0,1.3,0,4.2,1.7,3.6).a(S(26,16),c1,0,3.3,0,3.5,1.7,3).a(S(22,14),c3,0,5.2,0,2.7,1.5,2.3).a(S(20,12),c1,0,6.8,0,1.8,1.2,1.6).a(K(14),c3,.25,8.3,0,1,1.9,.95,0,0,-.35).a(S(),c3,.75,9,0,.35);
  for(const s of[-1,1])b.a(S(),c2,s*2,-.1,1.6,1.2,.6,1.5);
  for(let i=0;i<14;i++)b.a(X(),0x5c2d10,3.05-.05*i,3.9-i*.02,1.5,.02,.02,.02);b.a(X(),0x3fd0c0,2.2,4.1,2.35,1,1,.12,0,.5,.2).a(X(),0xffe08a,2.2,4.1,2.43,.8,.1,.1,0,.5,.2);g.part('body',b,0,0,0);
  b=new Bld();eye(b,0,0,0,1.15,.4);b.a(HS(),c2,0,.15,-.05,1.25,1.2,1.25,.25,0,-.3);g.part('e1',b,-1.25,6.2,2.05);
  b=new Bld();eye(b,0,0,0,.85,-.5,0xd4142a);b.a(HS(),c2,0,.1,-.05,.95,.9,.95,.25,0,.35);g.part('e2',b,1.15,6.3,2.05);
  b=new Bld();b.a(S(22,14),0x4a0714,0,0,0,2.3,1.15,.8).a(S(),0xff5a7a,0,-.6,.35,1.2,.45,.6);for(let i=0;i<7;i++){const x=-1.65+i*.55,k=1-Math.abs(x)*.22;b.a(K(6),0xfffbe6,x,.72*k,.62,.27,.8,.2,Math.PI).a(K(6),0xfffbe6,x+.1,-.78*k,.62,.24,.65,.2)}g.part('jaw',b,0,3.6,2.65,.05);
  for(const s of[-1,1]){b=new Bld();b.a(S(),c1,s*.9,.2,0,1.3,.55,.55,0,0,s*.4).a(S(),0xffffff,s*2.1,.9,.1,.8).a(S(),0xffffff,s*2.6,1.4,.2,.36,.6,.36).a(S(),0xffffff,s*2,1.65,.2,.34,.6,.34);g.part(s<0?'l':'r',b,s*3,3.6,.5)}
  return g},
function tall(){const g=shell(),bk=0x120a18,b2=0x241630;
  let b=new Bld();b.a(C(.55),bk,0,5,0,1.1,6.4,.7).a(S(),bk,0,8.1,0,1.7,.65,.8);for(let i=0;i<4;i++)b.a(T(.14,Math.PI),b2,0,7.2-i*.7,.45,.95-i*.09,.35,.6,0,0,Math.PI);for(const x of[-.55,.55])b.a(C(.7),bk,x,1.2,0,.32,3.6,.32).a(S(),bk,x,-.4,.5,.5,.25,.9);g.part('body',b,0,0,0,.05);
  b=new Bld();b.a(S(22,18),bk,0,0,0,1.25,1.75,1.2).a(C(.8),bk,0,-1.7,-.1,.35,1,.35);
  b.gl(S(),0xfff6d8,-.5,.35,.98,.36,.44,.22).gl(S(),0xfff6d8,.5,.35,.98,.36,.44,.22).a(S(8,6),0x000000,-.45,.33,1.2,.1).a(S(8,6),0x000000,.45,.33,1.2,.1);
  for(let i=0;i<9;i++){const a=(i-4)*.24;b.gl(K(5),0xfff6d8,Math.sin(a)*1,-.62+a*a*.42,1.02-Math.abs(a)*.32,.1,.46,.08,i%2?0:Math.PI)}
  for(let i=0;i<10;i++){const a=i/10*TAU;b.a(K(5),bk,Math.cos(a)*.7,1.6,Math.sin(a)*.6,.2,1.3,.2,Math.sin(a)*.8,0,-Math.cos(a)*.8)}g.part('head',b,0,10,.2,.05);
  for(const s of[-1,1]){b=new Bld();b.a(C(.8),bk,s*1.3,-1.4,.2,.28,3.6,.28,0,0,s*.8).a(C(.8),bk,s*2.7,-4,.9,.24,3.4,.24,-.5).a(S(),bk,s*2.7,-5.5,1.7,.5);for(let i=-2;i<3;i++)b.a(K(6),b2,s*2.7+i*.28,-6.3-(2-Math.abs(i))*.2,2,.13,1.7,.13,Math.PI-.3,0,i*.12);g.part(s<0?'l':'r',b,s*1.4,8.1,0,.05)}
  return g}];
function animBoss(g,t,atk,rage){const P=g.P,b=Math.sin(t*2.4);
  P.body.scale.y=1+b*.02;if(P.head){P.head.rotation.set(Math.sin(t*1.7)*.07-atk*.25,Math.sin(t*1.1)*.18,Math.sin(t*1.9)*.08);P.head.userData.y=P.head.userData.y||P.head.position.y;P.head.position.y=P.head.userData.y+b*.12}
  const k=g.kind;
  if(k==0){P.l.rotation.x=-atk*2.3+b*.15;P.r.rotation.x=-atk*2.3-b*.15}
  if(k==1){P.tail.rotation.z=Math.sin(t*5)*.7}
  if(k==2){P.l.position.y=4+Math.max(0,Math.sin(t*11))*.8+atk*2;P.r.position.y=4+Math.max(0,-Math.sin(t*11))*.8+atk*2}
  if(k==3){P.r.rotation.x=-.3+atk*1.5+b*.1;P.l.rotation.x=-atk*.8}
  if(k==4){P.jaw.scale.y=.55+Math.abs(Math.sin(t*3))*.35+atk*.8;P.e1.rotation.z=Math.sin(t*2)*.2;P.e2.rotation.z=-Math.sin(t*2.6)*.3;P.l.rotation.z=b*.25+atk*.7;P.r.rotation.z=-b*.25-atk*.7}
  if(k==5){P.l.rotation.set(-atk*1.7+b*.1,0,-.12-b*.06);P.r.rotation.set(-atk*1.7-b*.1,0,.12+b*.06);if(rage)P.head.rotation.z+=Math.sin(t*40)*.09}}

// ---------- worlds ----------
const roof=(b,c,x,y,z,w,h,d)=>b.a(C(0,4),c,x,y+h/2,z,w*.78,h,d*.78,0,Math.PI/4);
const pine=(b,x,z,s,lights)=>{b.at(x,0,z,s);b.k='plant';b.a(C(.8,8),0x6b3a2a,0,.8,0,.4,1.8,.4);for(let i=0;i<3;i++){b.a(K(10),[0x1c4a2c,0x235634,0x2b623c][i],0,2.4+i*1.5,0,2.2-i*.55,2.4,2.2-i*.55).a(K(10),0xf4edff,0,3.05+i*1.5,0,1.15-i*.28,1.2,1.15-i*.28);if(lights)for(let j=0;j<5;j++){const a=j*1.26+i;b.gl(S(6,5),[0xffd23f,0xff4d6d,0x5ae0ff][(i+j)%3],Math.cos(a)*(1.75-i*.42),1.7+i*1.5,Math.sin(a)*(1.75-i*.42),.2)}}if(lights)b.gl(STAR(),0xffe58a,0,7.1,0,.7);b.M=null;b.k=0};
const LEN=120;
let GROUND=['dirt','grass'];
function strip(b,cols,rows,fn){const w=16,d=LEN/rows,q=geo('q',()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),k0=b.k,c=new THREE.Color(),avg=[null,null];
  // the two colours of each floor are blended into one, and pulled towards the real colour of the material
  const tone=(p,i,j)=>{if(!avg[p]){const a=fn(i,j),e=fn(i,j+1);if(a==null)return null;c.set(a).lerp(new THREE.Color(e),.5);const n=NATURAL[GROUND[p]];if(n!==undefined)c.lerp(new THREE.Color(n),.62);avg[p]=c.getHex()}return avg[p]};
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=i-(cols-1)/2,p=Math.abs(x)<1?0:1,r=fn(x,j)==null?null:tone(p,x,j);if(r==null)continue;b.k=GROUND[p];b.a(q,r,x*w,-.01,-j*d-d/2,w+.05,1,d+.05)}b.k=k0}
const WORLDS=[
{name:['Snow Night','Noche de nieve'],sky:[0x2a1763,0x8a3f9e,0xffa08a],sun:[.3,.42,.13,0xfff3d0],star:1,fog:0xe58ea0,amb:[0xcdb8ff,0x8a5aa8,.75],dir:[0xffe0c8,.75],rim:0xffb0d8,fl:[0xffffff,'snow'],orb:0x8adfff,
 deco(b){strip(b,20,15,(i,j)=>Math.abs(i)<1?((j%2)?0xb9a4e6:0xae98de):((i+j)&1?0xe2d2f8:0xd8c6f2));
  for(let k=0;k<9;k++)for(const s of[-1,1]){const z=-k*13.3-rnd(4),x=s*rnd(16,22),c=pick([0xd8465a,0x3a7fc4,0xe39a3c,0x7a5ac0,0x2f9a80]);if(k%3==1){pine(b,x,z,rnd(1.3,1.9),1);continue}
   b.at(x,0,z,rnd(1,1.35),-s*.25);b.a(X(),c,0,3,0,7,6,7);roof(b,0xfbf6ff,0,5.9,0,9,4.6,9);b.a(X(),0x6b2f3c,2,8.4,0,1.2,3,1.2).a(X(),0xffffff,2,10,0,1.5,.4,1.5).a(X(),0x5a2434,0,1.4,3.55,1.7,2.8,.2);
   for(const[u,v]of[[-2.2,3.2],[2.2,3.2]]){b.gl(X(),0xffe08a,u,v,3.5,1.5,1.7,.15).gl(X(),0xffe08a,-s*3.5,v,u,.15,1.7,1.5);b.a(X(),0xffffff,u,v-1,3.7,1.9,.25,.4)}
   for(let i=0;i<8;i++)b.gl(S(6,5),[0xff4d6d,0xffd23f,0x5affa0,0x5ac8ff][i%4],-3.5+i,5.7-Math.sin(i/7*Math.PI)*.6,3.75,.2);b.M=null}
  for(let k=0;k<16;k++)pine(b,pick([-1,1])*rnd(32,75),-rnd(LEN),rnd(1.6,3.2),k%4==0);
  for(let k=0;k<7;k++)b.a(S(18,12),0xeadcff,pick([-1,1])*rnd(60,120),-4,-rnd(LEN),rnd(20,34),rnd(14,24),22);
  for(let k=0;k<4;k++){const x=pick([-1,1])*rnd(10.5,12.5),z=-k*30-12;b.at(x,0,z,1);b.a(S(),0xffffff,0,1,0,1.3).a(S(),0xffffff,0,2.7,0,.95).a(S(),0xffffff,0,4,0,.7).a(K(8),0xff8a2a,0,4,.9,.16,.8,.16,1.57).a(C(1),0x2c2536,0,4.75,0,.5,.8,.5).a(T(.25),0xe2364a,0,3.4,0,.65,.65,.8,1.57);b.M=null}},
 mini(b){b.a(X(),0xe2364a,0,0,0,1.7,1.5,1.7).a(X(),0xffd23f,0,0,0,.4,1.55,1.75).a(X(),0xffd23f,0,0,0,1.75,1.55,.4).a(X(),0xff6a7a,0,.9,0,1.9,.4,1.9).a(T(.3),0xffd23f,-.4,1.35,0,.36).a(T(.3),0xffd23f,.4,1.35,0,.36);eye(b,-.4,.15,.8,.32,.4);eye(b,.4,.15,.8,.32,-.4);b.a(X(),0xffffff,0,-.42,.88,.9,.25,.1)},
 big(b){b.a(S(18,14),0xf4fbff,0,0,0,1.5).a(S(),0xc9e2ff,.5,.6,.8,.75).a(S(),0xc9e2ff,-.8,-.3,.7,.6)},
 obs(b){b.a(C(1,16),0xffffff,0,6,0,1,14,1);for(let i=0;i<7;i++)b.a(T(.35),0xe2364a,0,i*2,0,1,1,.8,1.3);b.gl(S(),0xffe08a,0,13.6,0,1.5)}},
{name:['Crazy Farm','Granja loca'],sky:[0x2f9fd0,0xffd36a,0xfff0b8],sun:[-.28,.3,.2,0xffffff],star:0,fog:0xffe2a0,amb:[0xfff4d8,0x9a8a4a,.72],dir:[0xfff0d0,.7],rim:0xfff0a0,fl:[0xffe25a,'hay'],orb:0xff7ac0,
 deco(b){strip(b,20,15,(i,j)=>Math.abs(i)<1?((j%2)?0xd98f4e:0xcf8443):Math.abs(i)<4?((i&1)?0x79c142:0x8dcf4c):((i+(j>>1))&1?0xf2c53d:0x6fb63c));
  for(let k=0;k<20;k++)for(const x of[-9.4,9.4]){b.a(X(),0xfff7ea,x,1,-k*6,.4,2.2,.4).a(X(),0xfff7ea,x,1.6,-k*6-3,.2,.3,6).a(X(),0xfff7ea,x,.8,-k*6-3,.2,.3,6)}
  for(let k=0;k<4;k++)for(const s of[-1,1]){const z=-k*30-rnd(10),x=s*rnd(20,27);b.at(x,0,z,rnd(1.1,1.5),-s*.5);
   if((k+(s>0))%2){b.a(X(),0xd8303a,0,3.5,0,8,7,10);b.a(X(),0xa81f2c,-2.4,8.1,0,5.6,.5,10.8,0,0,.75).a(X(),0xa81f2c,2.4,8.1,0,5.6,.5,10.8,0,0,-.75).a(C(0,4),0xd8303a,0,8.4,4.9,4,3.6,.3).a(X(),0xfff7ea,0,2.4,5.1,3.8,4.6,.15).a(X(),0x7d1628,0,2.4,5.2,3.2,4.1,.15).a(X(),0xfff7ea,0,2.4,5.3,.35,5,.12,0,0,.66).a(X(),0xfff7ea,0,2.4,5.3,.35,5,.12,0,0,-.66).a(C(1,18),0xc9d3e0,7,6,-1,2.4,12,2.4).a(HS(),0xe2364a,7,12,-1,2.4)}
   else{b.a(C(.6,10),0xfff7ea,0,6,0,2.8,12,2.8).a(K(12),0xe2364a,0,13,0,2.4,2.6,2.4).a(S(),0xffc21a,0,11,2.1,.6);for(let i=0;i<4;i++){const a=i*1.571+.4;b.a(X(),0xffd98a,Math.cos(a)*3.6,11+Math.sin(a)*3.6,2.3,6.4,1.4,.15,0,0,a)}}b.M=null}
  for(let k=0;k<12;k++){const s=pick([-1,1]),x=s*rnd(11.5,17),z=-rnd(LEN);if(k%2)b.a(C(1,16),0xf0bf45,x,1.6,z,1.6,2.4,1.6,1.57,0,rnd(3)).a(T(.15),0xd89a28,x,1.6,z+1.2,1.1);else{b.at(x,0,z,rnd(.8,1.2),-s*.8);b.a(S(14,10),0xfffaf0,0,2,0,1.1,1,1.8).a(S(),0x3a2030,.5,2.3,.4,.7,.7,.8).a(S(),0xfffaf0,0,2.7,1.9,.7,.8,.7).a(S(),0xff9eb0,0,2.4,2.5,.55,.4,.4);for(const[u,v]of[[-.6,-1],[.6,-1],[-.6,1],[.6,1]])b.a(C(1,8),0xfffaf0,u,.7,v,.22,1.5,.22);b.M=null}}
  for(let k=0;k<14;k++){const x=pick([-1,1])*rnd(34,80),z=-rnd(LEN),s=rnd(1.2,2.4);b.k='plant';b.a(C(.7,8),0x7a4a2a,x,2*s,z,.7*s,4*s,.7*s).a(LF(),0x3f7a2a,x,5.4*s,z,2.8*s,2.5*s,2.8*s).a(LF(),0x56852f,x+s,6.6*s,z+s,1.9*s);b.k=0}
  for(let k=0;k<6;k++)b.a(S(18,12),pick([0x8dcf4c,0xf2c53d,0x5cae3c]),pick([-1,1])*rnd(70,130),-5,-rnd(LEN),rnd(24,40),rnd(12,24),26)},
 mini(b){b.a(S(),0xffffff,0,0,0,1,.95,1.1).a(S(),0xffffff,0,.75,.5,.65).a(K(8),0xff9a2e,0,.7,1.25,.22,.6,.22,1.57).a(S(),0xe2364a,0,1.45,.45,.2,.34,.34).a(S(),0xe2364a,0,.3,1.05,.16,.28,.14).a(S(),0xf0e2d0,-1,.15,-.1,.3,.6,.75,0,0,.6).a(S(),0xf0e2d0,1,.15,-.1,.3,.6,.75,0,0,-.6);eye(b,-.3,.95,.95,.24,.3);eye(b,.3,.95,.95,.24,-.3)},
 big(b){b.a(S(16,10),0x7a4320,0,-.5,0,1.7,.65,1.7).a(S(16,10),0x8f5228,0,.25,0,1.2,.6,1.2).a(K(12),0xa8653a,0,1,0,.7,1,.7)},
 obs(b){b.a(C(1,16),0xf0bf45,0,1.7,0,2,3.4,2).a(C(1,16),0xe0a934,0,5,0,1.9,3.3,1.9).a(C(1,16),0xf0bf45,0,8.3,0,1.8,3.3,1.8).a(C(1,16),0xe0a934,0,11.6,0,1.7,3.3,1.7);for(let i=0;i<4;i++)b.a(T(.07),0xc0392b,0,1.7+i*3.3,0,2.02,2.02,1,1.57)}},
{name:['Piano Stage','Escenario piano'],sky:[0x5e0626,0xd81e48,0xff8a4a],sun:[0,.3,.24,0xffd24a],star:.4,fog:0xe04a48,amb:[0xffd8c0,0xa03048,.75],dir:[0xfff0d0,.7],rim:0xffc060,fl:[0xffd23f,'note'],orb:0xffe04a,
 deco(b){strip(b,20,15,(i,j)=>Math.abs(i)<1?null:((i+j)&1?0x9a1030:0x86092a));
  for(let k=0;k<20;k++){b.a(X(),0xfffaf0,0,-.3,-k*6-3,16.5,.6,5.75);if(k%7!=2&&k%7!=6)b.a(X(),0x1a0d24,-3.4,.15,-k*6-6,9.6,.7,3.1)}
  for(const s of[-1,1])b.a(X(),0xffc93c,s*8.8,.2,-LEN/2,.8,1,LEN);
  for(let k=0;k<20;k++)for(const s of[-1,1])b.gl(S(8,6),k%2?0xfff0b0:0xff7a9a,s*10.6,.7,-k*6,.5);
  for(let k=0;k<5;k++)for(const s of[-1,1]){const z=-k*24-6;b.at(s*20,0,z,1.2,-s*.6);if(k%2)for(let i=0;i<7;i++){const h=8+Math.abs(i-3)*2.6;b.a(C(1,12),0xffc93c,(i-3)*1.9,h/2,0,.85,h,.85).a(C(1,12),0x7a4a00,(i-3)*1.9,h,0,.65,.1,.65).a(X(),0x7a4a00,(i-3)*1.9,2.2,.8,.8,.6,.3)}
    else{b.a(C(1,22),0xe8344a,0,4,0,4.2,5,4.2,1.57).a(C(1,22),0xfff4e0,0,4,2.45,3.9,.3,3.9,1.57).a(T(.07),0xffc93c,0,4,2.5,4.2);b.a(C(1,18),0x3fa9ff,-4.5,1.7,3,1.9,3,1.9).a(C(1,18),0xfff4e0,-4.5,3.3,3,1.8,.3,1.8)}b.M=null}
  for(let k=0;k<12;k++){const x=pick([-1,1])*rnd(14,60),y=rnd(8,34),z=-rnd(LEN),s=rnd(1,2.6),c=pick([0xffd23f,0xff7ab0,0x5ad8ff,0xffffff]);b.at(x,y,z,s,0,rnd(-.3,.3));b.a(S(12,8),c,0,0,0,1,.75,.6,0,0,.4).a(X(),c,.85,2,0,.24,4,.24).a(X(),c,1.5,3.6,0,1.4,.7,.24,0,0,-.4);b.M=null}
  for(let k=0;k<9;k++)for(const s of[-1,1])b.a(C(1,12),k%2?0xb3122c:0xcf1a36,s*62,24,-k*13.3,7,60,7)},
 mini(b){b.a(S(16,12),0x1a0d24,0,-.4,0,1.15,.95,.9,0,0,.3).a(X(),0x1a0d24,.95,1,0,.24,2.8,.24).a(X(),0x1a0d24,1.35,2.1,0,1,.55,.24,0,0,-.4).a(C(1),0xff4d6d,0,-1.25,0,.3,.3,.3);eye(b,-.4,-.25,.68,.34,.3);eye(b,.4,-.25,.68,.34,-.3);b.a(S(),0xff4d6d,0,-.78,.7,.36,.14,.2)},
 big(b){b.a(C(1,22),0xffc93c,0,0,0,1.8,.25,1.8,1.57).a(S(),0xffe08a,0,0,.1,.7,.7,.45).a(T(.05),0xd89a28,0,0,.14,1.3)},
 obs(b){b.a(C(1,16),0xffc93c,0,7,0,1.35,14,1.35).a(C(1,16),0x7a4a00,0,14.05,0,1.05,.1,1.05).a(X(),0x7a4a00,0,3,1.2,1.3,1,.5).a(T(.2),0xe8344a,0,6,0,1.4,1.4,1.4,1.57)}},
{name:['Giant Bedroom','Cuarto gigante'],sky:[0x0c8f8a,0x35c9b8,0xc8f5dc],sun:[.34,.36,.12,0xfff8c8],star:0,fog:0x9fe8d2,amb:[0xf0fff8,0x7a9a80,.76],dir:[0xffffff,.65],rim:0xffffff,fl:[0xffffff,'bubble'],orb:0xff6a3a,
 deco(b){strip(b,20,15,(i,j)=>Math.abs(i)<1?((j%2)?0xffc25a:0xffcf72):((i+j)&1?0xf08a4a:0xe87d3e));
  const brick=(x,y,z,c,w=6,ry=0)=>{b.at(x,y,z,1,ry);b.a(X(),c,0,1.6,0,w,3.2,5);for(let i=0;i<w/2;i++)for(const v of[-1.25,1.25])b.a(C(1,12),c,-w/2+1+i*2,3.5,v,.68,.7,.68);b.M=null};
  const cs=[0xe8344a,0x2f7fe8,0xffd23f,0x35b56a,0xb05ae0];
  for(let k=0;k<6;k++)for(const s of[-1,1]){const z=-k*20-rnd(6),x=s*rnd(17,22);const q=(k*2+(s>0))%6;
   if(q==0||q==3){brick(x,0,z,pick(cs),8,.2);brick(x+1,3.2,z,pick(cs),6,.5);brick(x,6.4,z,pick(cs),4,-.2)}
   if(q==1){b.at(x,0,z,1.1,rnd(6));for(let i=0;i<5;i++)b.a(X(),cs[i],rnd(-.5,.5),.9+i*1.8,0,8-i*.5,1.6,10-i,0,rnd(-.2,.2)).a(X(),0xfffaf0,.35,.9+i*1.8,0,7.8-i*.5,1.2,10.1-i);b.M=null}
   if(q==2){b.at(x,0,z,1.2,s*.3,s*.1);b.a(C(1,6),0xffc21a,0,9,0,1.5,16,1.5).a(C(0,6),0xffe0b0,0,18.5,0,1.5,3,1.5).a(C(0,6),0x2c2536,0,19.6,0,.6,1.1,.6).a(C(1,12),0xff8aa8,0,.6,0,1.55,1.6,1.55);b.M=null}
   if(q==4){b.at(x,0,z,1.3,-s*.7);b.a(S(18,14),0xb8713a,0,3.2,0,2.7,3,2.4).a(S(18,14),0xb8713a,0,7.3,0,2.2).a(S(),0xf0c890,0,6.8,1.7,1,.8,.8).a(S(),0x2c2536,0,7.1,2.5,.34).a(S(),0x2c2536,-.8,7.9,1.9,.26).a(S(),0x2c2536,.8,7.9,1.9,.26).a(S(),0xb8713a,-1.6,9,0,.8).a(S(),0xb8713a,1.6,9,0,.8).a(S(),0xb8713a,-2,1,1.6,1,1,1.7).a(S(),0xb8713a,2,1,1.6,1,1,1.7);b.M=null}
   if(q==5){b.at(x,0,z,1.2,s*.4);b.a(C(1,18),0xe8344a,0,3.5,0,3,.3,3,1.57);b.a(S(24,16),0xe8344a,0,4.5,0,4.5).a(T(.14),0xffffff,0,4.5,0,4.25).a(STAR(),0xffd23f,0,4.8,4.2,1.8);b.M=null}}
  for(let k=0;k<6;k++)for(const s of[-1,1])b.a(X(),k%2?0x2fb8a8:0x27aa9c,s*75,30,-k*20,2,80,20.1);
  for(let k=0;k<8;k++){const x=pick([-1,1])*rnd(32,60);brick(x,0,-rnd(LEN),pick(cs),10,rnd(3))}},
 mini(b){b.a(C(1,14),0xfff4e0,0,.5,0,.62,1.9,.62).a(S(),0xfff4e0,0,-.55,.45,.66,.6,1.15).a(S(),0xe8344a,0,-.55,1.25,.55,.5,.5).a(C(1,14),0xe8344a,0,1,0,.65,.3,.65).a(C(1,14),0x2f7fe8,0,.5,0,.65,.3,.65);eye(b,-.3,.35,.62,.3,.3);eye(b,.3,.35,.62,.3,-.3)},
 big(b){b.a(C(.9,22),0x3a3448,0,.4,0,1.7,.5,1.7,1.57).a(C(1,22),0x6a6284,0,.4,.22,1.35,.2,1.35,1.57).a(C(1),0xe8344a,0,-2,0,.26,2.2,.26)},
 obs(b){for(let i=0;i<5;i++){const c=[0xe8344a,0x2f7fe8,0xffd23f,0x35b56a,0xb05ae0][i];b.a(X(),c,0,1.4+i*2.8,0,2.8,2.7,2.8,0,i*.2);b.a(X(),0xfffaf0,0,1.4+i*2.8,1.42,1.3,1.3,.1,0,i*.2)}}},
{name:['Toy Factory','Fábrica de juguetes'],sky:[0x3a0f52,0xe04a98,0xffb0a8],sun:[-.32,.4,.1,0xc8fff0],star:.5,fog:0xf08aa8,amb:[0xffe0f0,0x904a80,.72],dir:[0xe8fff8,.75],rim:0x8affe8,fl:[0xb8ffe8,'bubble'],orb:0xa8ff5a,
 deco(b){strip(b,20,15,(i,j)=>Math.abs(i)<1?null:((i+j)&1?0x7a3a86:0x6c3078));
  for(let k=0;k<30;k++)b.a(X(),k%2?0x2fbfae:0x27a898,0,-.2,-k*4-2,15.5,.4,3.7);for(const s of[-1,1]){b.a(X(),0xffd23f,s*8.4,.3,-LEN/2,1.1,1.2,LEN);for(let k=0;k<15;k++)b.a(X(),0x2c2536,s*8.4,.32,-k*8-4,1.14,1.22,2.6)}
  for(let k=0;k<5;k++)for(const s of[-1,1]){const z=-k*24-rnd(6),x=s*rnd(18,23),q=(k+(s>0?2:0))%4;b.at(x,0,z,1.25,-s*.6);
   if(q==0){b.a(S(18,12),0xffffff,0,2.6,1.6,2.7,1.4,3).a(C(.7,16),0xffffff,0,1.2,.6,2,2.6,2).a(X(),0xffffff,0,5,-1.6,5,5,2).a(X(),0xe8f0ff,0,7.7,-1.6,5.4,.5,2.4).a(T(.16),0xff7ab0,0,3.6,1.7,2.1,2.5,1.5,1.57).a(S(),0x7fe0ff,0,3.55,1.7,1.9,.2,2.2).a(C(1),0xffc93c,1.8,6.4,-.5,.25,.5,.25,1.57)}
   if(q==1){b.a(X(),0x2fbfae,0,5,0,9,10,8);for(const u of[-2.2,2.2])b.gl(X(),0xfff0a0,u,6,4.05,2.6,2.8,.1);b.a(C(.8,14),0xe8344a,-2.5,13,0,1.3,7,1.3).a(C(.8,14),0xffd23f,2.5,12,0,1.3,5,1.3).a(X(),0x1a7a70,0,1.8,4.1,3,3.6,.1)}
   if(q==2)for(let i=0;i<3;i++){const r=3-i*.6;b.a(C(1,18),[0xff7ab0,0xffd23f,0x5ad8ff][i],i*2-2,4+i*3.6,0,r,.9,r,1.57);for(let j=0;j<8;j++){const a=j*.785+i*.3;b.a(X(),[0xff7ab0,0xffd23f,0x5ad8ff][i],i*2-2+Math.cos(a)*r*1.1,4+i*3.6+Math.sin(a)*r*1.1,0,.9,.9,.9,0,0,a)}b.a(S(),0x2c2536,i*2-2,4+i*3.6,.4,.7)}
   if(q==3)for(let i=0;i<6;i++){const u=[-2.6,0,2.6,-1.3,1.3,0][i],v=[1.2,1.2,1.2,3.7,3.7,6.2][i],c=[0xff9a4a,0xb05ae0,0x35b56a,0x3fa9ff,0xff5aa5,0xffd23f][i];b.a(X(),c,u,v,0,2.4,2.4,2.4).a(X(),0xffffff,u,v,0,.5,2.45,2.45)}b.M=null}
  for(let k=0;k<4;k++){const z=-k*30-10;for(const s of[-1,1])b.a(C(1,14),0x5ad8c8,s*30,12,z,1.4,26,1.4).a(S(),0x5ad8c8,s*30,25,z,1.9);b.a(C(1,14),0x5ad8c8,0,25,z,1.4,60,1.4,0,0,1.57).a(T(.2),0xffd23f,0,25,z,1.7,1.7,1.7,0,1.57)}
  for(let k=0;k<8;k++)b.a(X(),pick([0x8a3f9a,0xc04a90,0x5a2a78]),pick([-1,1])*rnd(45,85),10,-rnd(LEN),16,rnd(20,46),14)},
 mini(b){b.a(C(1,18),0xffffff,0,0,0,1.05,1.6,1.05).a(C(1,14),0xc8905a,0,.02,0,.45,1.64,.45).a(X(),0xffffff,0,-1,1.02,1.6,1.1,.08,.2);eye(b,-.4,.2,.92,.34,.3);eye(b,.4,.2,.92,.34,-.3);b.a(S(),0x7d1628,0,-.4,1,.4,.24,.15)},
 big(b){b.a(S(16,10),0x7a4320,0,-.6,0,1.8,.7,1.8).a(S(16,10),0x9a5a2c,0,.2,0,1.3,.65,1.3).a(K(12),0xb87440,0,1,0,.75,1.1,.75);eye(b,-.5,.3,1.1,.34);eye(b,.5,.3,1.1,.34)},
 obs(b){b.a(C(1,14),0x5ad8c8,0,7,0,1.25,15,1.25).a(C(1,14),0x3fb0a0,0,3,0,1.6,.9,1.6).a(C(1,14),0x3fb0a0,0,9,0,1.6,.9,1.6).a(T(.22),0xe8344a,0,6,1.7,1.1).a(X(),0xe8344a,0,6,1.7,2,.24,.24).a(X(),0xe8344a,0,6,1.7,.24,2,.24)}},
{name:['The Tall One','El Alto'],sky:[0x14040c,0x8a0f1e,0xff5a2a],sun:[0,.34,.27,0xffc890],star:.6,fog:0xb8281e,amb:[0xffb090,0x501828,.6],dir:[0xffd0b0,.6],rim:0xff5030,fl:[0xffa050,'ember'],orb:0xff3a4a,
 deco(b){strip(b,20,15,(i,j)=>Math.abs(i)<1?((j%2)?0x5a1a24:0x4f141e):((i+j)&1?0x3a0f1c:0x330c18));
  for(let k=0;k<22;k++){const s=pick([-1,1]),x=s*rnd(12,60),z=-rnd(LEN);b.at(x,0,z,rnd(1.1,2.3),rnd(6));b.a(C(.5,7),0x1c0a14,0,4,0,.8,8.5,.8,0,0,.1);for(let i=0;i<6;i++){const y=4+i*.9,r=i*2.4;b.a(C(.3,5),0x1c0a14,Math.cos(r)*1.5,y+1,Math.sin(r)*1.5,.28,4,.28,Math.sin(r)*.9,0,-Math.cos(r)*.9)}b.M=null}
  for(let k=0;k<7;k++)for(const s of[-1,1]){const z=-k*17-rnd(6),x=s*rnd(11,16);if((k+(s>0))%2){b.at(x,0,z,1,-s*.5,rnd(-.12,.12));b.a(X(),0x7a5a68,0,1.5,0,2.4,3,.6).a(C(1,16),0x7a5a68,0,3,0,1.2,.6,1.2,1.57).a(X(),0x4a3040,0,2.7,.35,.24,1.4,.1).a(X(),0x4a3040,0,2.9,.35,1,.24,.1)}else{b.at(x,0,z,1.2,-s*.5);b.a(X(),0x1c0a14,0,4,0,4.2,8,.7).gl(X(),0xff7a3a,0,3.9,.1,3.1,7,.7).a(X(),0x2a0f1c,-1.2,3.9,1.3,.25,7,2.8,0,.5).a(S(8,6),0xffd23f,-.7,3.6,2.4,.2)}b.M=null}
  for(let k=0;k<8;k++){const x=pick([-1,1])*rnd(28,50),y=rnd(3,16),z=-rnd(LEN);for(const s of[-.8,.8])b.gl(S(8,6),0xfff0c0,x+s,y,z,.42,.6,.3,0,0,s*.4)}
  b.at(pick([-1,1])*48,0,-60,2.6);b.a(X(),0x1a0812,0,6,0,12,12,8);roof(b,0x120509,0,12,0,14,8,12);b.a(X(),0x1a0812,4,14,0,3,12,3);roof(b,0x120509,4,20,0,4.4,5,4.4);for(const[u,v]of[[-3.5,4],[0,4],[3.5,4],[-3.5,8.5],[3.5,8.5],[4,16]])b.gl(X(),0xff9a3a,u,v,4.05,1.4,2,.1);b.M=null},
 mini(b){b.a(S(16,12),0x1a0d18,0,0,0,1.05).a(K(8),0x1a0d18,0,1.1,-.2,.7,1.3,.7,-.4);for(let i=0;i<5;i++)b.a(K(6),0x1a0d18,-.8+i*.4,-1.05,0,.24,1,.24,Math.PI);b.gl(S(),0xff4a3a,-.4,.2,.85,.28,.38,.2).gl(S(),0xff4a3a,.4,.2,.85,.28,.38,.2);for(let i=0;i<5;i++)b.gl(K(4),0xfff0d8,-.4+i*.2,-.38,.95,.09,.26,.06,i%2?0:Math.PI)},
 big(b){b.a(S(),0x1a0d18,0,0,0,1.1,1.2,.6);for(let i=-2;i<3;i++)b.a(K(6),0x2a1a30,i*.5,1.5-Math.abs(i)*.2,.3,.24,1.8,.24,.3,0,-i*.18);b.gl(S(),0xff4a3a,0,0,.55,.5,.5,.2).a(S(),0x000000,0,0,.75,.2)},
 obs(b){b.a(C(.7,8),0x1c0a14,0,7,0,1.3,15,1.3).gl(S(),0xff4a3a,-.4,6,1.15,.25,.35,.12).gl(S(),0xff4a3a,.4,6,1.15,.25,.35,.12);for(let i=0;i<5;i++)b.a(C(.3,5),0x1c0a14,Math.cos(i*2)*1.7,8+i,Math.sin(i*2),.3,4,.3,0,0,-Math.cos(i*2)*.9)}}
];
