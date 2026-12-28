/* Animals sculpted from soft shapes, skinned to bones and covered in fur */
/* a shape: [bone, ax,ay,az, bx,by,bz, radiusA, radiusB, colour] */
function sculpt(S,bones,o){
  const k=o.k,h=o.cell;let lo=[9,9,9],hi=[-9,-9,-9];
  for(const s of S)for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],s[1+a]-s[7],s[4+a]-s[8]);hi[a]=Math.max(hi[a],s[1+a]+s[7],s[4+a]+s[8])}
  lo=lo.map(v=>v-h*2.5);const nx=Math.ceil((hi[0]-lo[0])/h)+3,ny=Math.ceil((hi[1]-lo[1])/h)+3,nz=Math.ceil((hi[2]-lo[2])/h)+3;
  const Q=S.map(s=>{const x=s[4]-s[1],y=s[5]-s[2],z=s[6]-s[3];return[s[1],s[2],s[3],x,y,z,1/Math.max(1e-6,x*x+y*y+z*z),s[7],s[8]-s[7]]});
  const pd=(q,x,y,z)=>{const a=x-q[0],b=y-q[1],c=z-q[2];let t=(a*q[3]+b*q[4]+c*q[5])*q[6];t=t<0?0:t>1?1:t;const u=a-q[3]*t,v=b-q[4]*t,w=c-q[5]*t;return Math.sqrt(u*u+v*v+w*w)-q[7]-q[8]*t};
  const sd=(x,y,z)=>{let d=9;for(const q of Q){const e=pd(q,x,y,z),g=k-Math.abs(d-e);d=d<e?d:e;if(g>0)d-=g*g/k*.25}return d};
  const F=new Float32Array(nx*ny*nz),id=(x,y,z)=>x+nx*(y+ny*z);
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)F[id(x,y,z)]=sd(lo[0]+x*h,lo[1]+y*h,lo[2]+z*h);
  const cv=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){const c=[];let m=0;for(let i=0;i<8;i++){c[i]=F[id(x+(i&1),y+(i>>1&1),z+(i>>2))];if(c[i]<0)m|=1<<i}if(!m||m===255)continue;
    let n=0,X=0,Y=0,Z=0;for(const[a,b]of E)if((c[a]<0)!==(c[b]<0)){const t=c[a]/(c[a]-c[b]);X+=(a&1)+((b&1)-(a&1))*t;Y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;Z+=(a>>2)+((b>>2)-(a>>2))*t;n++}
    cv[id(x,y,z)]=P.length/3;P.push(lo[0]+(x+X/n)*h,lo[1]+(y+Y/n)*h,lo[2]+(z+Z/n)*h)}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const s=F[id(x,y,z)]<0;
    if(s!==F[id(x+1,y,z)]<0)quad(cv[id(x,y-1,z-1)],cv[id(x,y,z-1)],cv[id(x,y,z)],cv[id(x,y-1,z)],s);
    if(s!==F[id(x,y+1,z)]<0)quad(cv[id(x-1,y,z-1)],cv[id(x-1,y,z)],cv[id(x,y,z)],cv[id(x,y,z-1)],s);
    if(s!==F[id(x,y,z+1)]<0)quad(cv[id(x-1,y-1,z)],cv[id(x,y-1,z)],cv[id(x,y,z)],cv[id(x-1,y,z)],s)}
  const n=P.length/3,FL=new Float32Array(n),N=new Float32Array(n*3),C=new Float32Array(n*3),SI=new Uint16Array(n*4),SW=new Float32Array(n*4),cs=S.map(s=>col(s[9])),e=h*.6,tmp=new THREE.Color;
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let a=sd(x+e,y,z)-sd(x-e,y,z),b=sd(x,y+e,z)-sd(x,y-e,z),c=sd(x,y,z+e)-sd(x,y,z-e),l=1/hyp(a,b,c);a*=l;b*=l;c*=l;N[i*3]=a;N[i*3+1]=b;N[i*3+2]=c;
    const ds=Q.map(q=>pd(q,x,y,z)),dm=Math.min(...ds),bw=new Map;let r=0,g=0,bl=0,ws=0;
    ds.forEach((d,j)=>{const w=Math.exp(-(d-dm)/(k*.55)),wc=Math.exp(-(d-dm)/(k*.16));bw.set(S[j][0],(bw.get(S[j][0])||0)+w);r+=cs[j].r*wc;g+=cs[j].g*wc;bl+=cs[j].b*wc;ws+=wc});
    tmp.setRGB(r/ws,g/ws,bl/ws);if(o.paint)o.paint(tmp,x,y,z,a,b,c);C[i*3]=tmp.r;C[i*3+1]=tmp.g;C[i*3+2]=tmp.b;
    FL[i]=o.fl?o.fl(x,y,z):1;const t=[...bw].sort((u,v)=>v[1]-u[1]).slice(0,4),s=t.reduce((u,v)=>u+v[1],0);t.forEach((v,j)=>{SI[i*4+j]=v[0];SW[i*4+j]=v[1]/s})}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('fl',new THREE.BufferAttribute(FL,1));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4));g.setIndex(I);
  g.boundingSphere=new THREE.Sphere(new V3(0,1,0),6);return{geo:g,bones,o}}

/* four-legged animal from a few measurements */
function beast(o){const{L,r,hr,h,lr}=o,c=o.c,w=o.w||r*.62,B=[[-1,0,h,0],[0,0,h+r*.35,L*.95]],S=[];
  S.push([0,0,h,-L,0,h+(o.arch||0),0,hr,(r+hr)*.47*(o.waist||1),c[0]],[0,0,h+(o.arch||0),0,0,h+r*.05,L,(r+hr)*.47*(o.waist||1),r,c[0]]);
  S.push([0,0,h-r*.28,L*.95,0,h-r*.35,L*.2,r*.8,r*.6,c[1]]);
  const nx=o.neck,H=[0,h+nx[0],L+nx[1]],hd=o.hd;S.push([1,0,h+r*.35,L,H[0],H[1],H[2],r*.72,hd*.78,c[0]],[1,0,h,L+r*.35,0,H[1]-hd*.5,H[2],r*.55,hd*.5,c[1]]);
  S.push([1,0,H[1],H[2]-hd*.1,0,H[1]-hd*.05,H[2]+hd*.25,hd,hd*.86,c[0]]);
  const sn=o.sn,sy=H[1]-hd*(o.drop||.3);S.push([1,0,sy,H[2]+hd*.6,0,sy-hd*.1,H[2]+hd*.6+sn,hd*.52,hd*(o.tip||.2),c[0]],[1,0,sy-hd*.22,H[2]+hd*.5,0,sy-hd*.2,H[2]+hd*.55+sn*.8,hd*.45,hd*(o.tip||.2)*.8,c[1]]);
  S.push([1,0,sy-hd*.02,H[2]+hd*.62+sn,0,sy-hd*.02,H[2]+hd*.66+sn,hd*.15*(o.nose||1),hd*.13*(o.nose||1),'#120c0a']);
  for(const s of[-1,1]){S.push([1,s*hd*.5,H[1]-hd*.3,H[2]+hd*.2,s*hd*.55,H[1]-hd*.35,H[2]+hd*.3,hd*.42,hd*.3,c[1]]);
    if(o.ear)S.push([1,s*hd*.52,H[1]+hd*.55,H[2]-hd*.15,s*hd*(o.earOut||.78),H[1]+hd*.6+o.ear,H[2]-hd*.25,hd*.36,hd*.06,c[2]],[1,s*hd*.53,H[1]+hd*.6,H[2]+hd*.02,s*hd*(o.earOut||.78)*.98,H[1]+hd*.55+o.ear*.75,H[2]-hd*.1,hd*.2,hd*.03,c[1]])}
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([s,f],i)=>{const x=s*w,z=f>0?L*.86:-L*.92,kz=f>0?z+.02:z-h*.13,ky=h*.47;B[2+i]=[0,x*.8,h*.95,z];B[6+i]=[2+i,x,ky,kz];
    S.push([2+i,x*.8,h*.98,z,x,ky,kz,lr*(f>0?1.9:2.25),lr*1.08,c[0]],[6+i,x,ky,kz,x,lr*.9,z,lr*1.05,lr*.78,c[2]],[6+i,x,lr*.75,z,x,lr*.7,z+lr*1.1,lr*.95,lr*.85,c[2]])});
  const t=o.tail;let p=[0,h+hr*.3,-L-hr*.6];const T=t?[[-t[0]*.36,t[2]*.2],[-t[0]*.36,t[2]*.3],[-t[0]*.3,t[2]*.5]]:[];B[10]=[0,...p];
  T.forEach(([dz,dy],i)=>{const q=[0,p[1]+dy,p[2]+dz],R=[[.35,.85],[.85,1],[.95,.18]][i];S.push([10+i,...p,...q,t[1]*R[0],t[1]*R[1],i===2?c[3]||c[0]:c[0]]);p=q;B[11+i]=[10+i,...q]});B.length=13;if(!t){B[11]=[10,...p];B[12]=[11,...p]}
  const m=sculpt(S,B,{k:o.k||r*.55,cell:o.cell,paint:o.paint,fl:(x,y,z)=>{const q=sst(H[2]-hd*.1,H[2]+hd*.75,z)*(y>h?1:0),e=y>H[1]+hd*.75&&z>L*.7?1:0,l=y<h*.5&&z>-L-hr*.9?1:0;const ey_=hyp(Math.abs(x)-hd*.58,y-H[1]-hd*.18,z-H[2]-hd*.88);return Math.min(sst(hd*.16,hd*.42,ey_)*.9+.1,1-q*.85,e?.45:1,l?.45:1)}});m.H=H;m.hd=hd;m.kind='beast';m.spec=o;m.sy=sy;return m}
/* goblin-like shape on two legs */
function imp(o){const s=o.s,c=o.c,B=[[-1,0,.45*s,0],[0,0,.75*s,0],[0,-.26*s,.66*s,0],[0,.26*s,.66*s,0],[0,-.13*s,.32*s,0],[0,.13*s,.32*s,0]],w=o.wide||1,S=[
   [0,0,.42*s,0,0,.62*s,.02*s,.23*s*w,.2*s*w,c[0]],[1,0,.92*s,.02*s,0,.96*s,.05*s,.27*s,.25*s,c[0]],[1,0,.84*s,.16*s,0,.84*s,.2*s,.17*s,.14*s,c[1]]];
  for(const q of[-1,1]){S.push([1,q*.17*s,1.1*s,0,q*(o.horn?.3:.42)*s,(o.horn?1.5:1.3)*s,-.08*s,.1*s,.015*s,c[2]],[q<0?2:3,q*.2*s*w,.64*s,0,q*.4*s*w,.4*s,.1*s,.085*s*w,.075*s*w,c[0]],[q<0?2:3,q*.4*s*w,.4*s,.1*s,q*.42*s*w,.26*s,.2*s,.09*s*w,.06*s*w,c[2]],[q<0?4:5,q*.12*s*w,.34*s,0,q*.15*s*w,.08*s,.02*s,.1*s*w,.08*s*w,c[0]],[q<0?4:5,q*.15*s*w,.06*s,.02*s,q*.15*s*w,.06*s,.12*s,.08*s*w,.07*s*w,c[2]])}
  const m=sculpt(S,B,{k:.13*s,cell:o.cell});m.kind='imp';m.s=s;m.H=[0,.95*s,.05*s];m.hd=.26*s;return m}
function spitPlant(c){const B=[[-1,0,0,0],[0,0,.45,0]],S=[[0,0,0,0,.05,.5,0,.13,.09,c[2]],[1,.05,.5,0,0,.88,.05,.1,.3,c[0]],[1,0,.95,.2,0,.98,.34,.23,.17,c[1]],[1,0,.99,.36,0,1,.44,.09,.09,'#180a14']];
  for(let i=0;i<7;i++){const a=i/7*TAU;S.push([0,Math.cos(a)*.1,.05,Math.sin(a)*.1,Math.cos(a)*.5,.14,Math.sin(a)*.5,.09,.02,c[2]],[1,Math.cos(a)*.22,.95+Math.sin(a)*.22,.06,Math.cos(a)*.47,.95+Math.sin(a)*.47,-.03,.1,.02,c[1]])}
  const m=sculpt(S,B,{k:.09,cell:.036});m.kind='plant';m.H=[0,1.02,.18];m.hd=.27;return m}
function moth(c){const B=[[-1,0,0,0],[0,0,0,0],[0,0,0,0]],S=[[0,0,0,-.22,0,.02,.12,.09,.13,c[0]],[0,0,.05,.2,0,.05,.24,.13,.11,c[1]]];for(const q of[-1,1])S.push([0,q*.06,.13,.25,q*.18,.32,.36,.03,.01,c[1]]);
  const m=sculpt(S,B,{k:.08,cell:.034});m.kind='moth';m.H=[0,.06,.2];m.hd=.13;return m}

const FURV='transformed+=normal*uS*uL*fl;transformed.y-=uS*uS*uL*fl*.45;vOP=position;';
const RIM='totalEmissiveRadiance+=uRim*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.6);totalEmissiveRadiance+=uHit*vec3(1.,.85,.7);';
/* make a living copy of a sculpture */
const COATU={k:{value:0},c:{value:col('#fff')}};
function live(m,o={}){const g=new THREE.Group,bn=m.bones.map(()=>new THREE.Bone);m.bones.forEach((b,i)=>{const p=b[0]<0?[0,0,0]:m.bones[b[0]].slice(1);bn[i].position.set(b[1]-p[0],b[2]-p[1],b[3]-p[2]);if(b[0]>=0)bn[b[0]].add(bn[i])});g.add(bn[0]);bn[0].updateMatrixWorld(true);
  const sk=new THREE.Skeleton(bn),rest=bn.map(b=>b.position.clone()),uRim={value:col(o.rim||'#000')},uHit={value:0},L={value:o.furL||.05},all=[];
  if(o.rk)uRim.value.multiplyScalar(o.rk);
  const add=(uS,shell)=>{const mt=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.rough??.85,metalness:o.metal||0}),'cr'+(shell?'f':'')+(o.fur?'F':'')+(o.coat?'C':'')+(o.crack||''),{vh:'attribute float fl;varying vec3 vOP;uniform float uS,uL;',fh:'varying vec3 vOP;uniform float uS;uniform vec3 uRim;uniform float uHit;uniform float uD;'+(o.coat?'uniform float uCk;uniform vec3 uCc;':'')+NOI,v:FURV,u:{uS:{value:uS},uL:L,uRim,uHit,uD:{value:o.den||46},...(o.coat?{uCk:COATU.k,uCc:COATU.c}:{})},
     cut:shell?'{vec3 g_=vOP*uD*1.75+vec3(0.,uS*.35,uS*1.5),c_=floor(g_);float h_=fract(sin(dot(c_,vec3(12.98,78.23,37.72)))*43758.5),h2_=fract(h_*57.3),h3_=fract(h_*131.7);vec3 f_=fract(g_)-.5-(vec3(h2_,h3_,fract(h_*271.))-.5)*.42;if(h_<uS*.92||length(f_)>.8*(1.02-uS*.75))discard;}':'',
     c:(o.coat?'if(uCk>.5){float l_=dot(diffuseColor.rgb,vec3(.3,.6,.1)),m_=smoothstep(.02,.12,diffuseColor.r-diffuseColor.b*1.15);vec3 t_=uCc*(.35+l_*4.6);if(uCk>1.5&&uCk<2.5){float h_=vOP.z*.9+vOP.y*.7-uT*.12;t_=(.55+.45*cos(6.2832*(h_+vec3(0.,.33,.67))));t_*=t_*(.5+l_*3.);}else if(uCk>2.5&&uCk<3.5){t_=mix(vec3(.02,.012,.07),vec3(.16,.05,.34),smoothstep(.35,.7,no3(vOP*7.+uT*.1)));}else if(uCk>3.5){t_=mix(vec3(.05,.03,.03),vec3(.35,.05,.01),smoothstep(.45,.75,no3(vOP*8.)));}diffuseColor.rgb=mix(diffuseColor.rgb,t_,m_);}':'')+(o.fur?'diffuseColor.rgb*=mix(.33,.92,pow(uS,.8));{vec3 c_=floor(vOP*uD*1.75+vec3(0.,uS*.35,uS*1.5));float r_=fract(sin(dot(c_,vec3(2.1,7.3,3.7)))*4358.5);diffuseColor.rgb*=.74+.5*r_;diffuseColor.rgb*=.8+.4*no3(vOP*uD*.16);}':'{float q_=no3(vOP*14.);diffuseColor.rgb*=.75+.5*q_;}'),
     e:RIM+(o.coat?'if(uCk>2.5&&uCk<3.5){vec3 q_=vOP*34.;float s_=h3(floor(q_));totalEmissiveRadiance+=vec3(.8,.75,1.)*step(.93,s_)*smoothstep(.4,.1,length(fract(q_)-.5))*(1.+sin(uT*4.+s_*90.))*.55+vec3(.25,.08,.6)*smoothstep(.55,.85,no3(vOP*5.-uT*.15))*.22;}if(uCk>3.5){float k_=abs(no3(vOP*9.+vec3(0.,-uT*.5,0.))-.5);totalEmissiveRadiance+=vec3(1.1,.2,.02)*smoothstep(.035,.0,k_)*(.7+.3*sin(uT*5.+vOP.z*9.));}':'')+(o.fur?'{vec3 V_=normalize(cameraPosition-vWP);float b_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5)*clamp(dot(-V_,uSunD)*.6+.65,0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*b_*.55*uS;}':'')+(o.crack?`{float k_=abs(no3(vOP*3.2)-.5);totalEmissiveRadiance+=vec3(${o.crack})*smoothstep(.03,.0,k_)*(.75+sin(uT*3.+vOP.y*4.)*.3);}`:'')});
    const s=new THREE.SkinnedMesh(m.geo,mt);s.frustumCulled=false;s.bind(sk,new THREE.Matrix4);s.castShadow=!shell;s.receiveShadow=true;g.add(s);all.push(s)};
  add(0,0);const n=o.fur||0;for(let i=1;i<=n;i++)add(i/n,1);
  const head=bn[1]||bn[0],hb=m.bones[m.kind==='moth'?0:1].slice(1),eye=(x,y,z,r,c,k)=>{const e=new THREE.Mesh(EYE,k?new THREE.MeshBasicMaterial({color:col(c).multiplyScalar(k)}):new THREE.MeshStandardMaterial({color:c,roughness:.08}));e.scale.setScalar(r);e.position.set(x-hb[0],y-hb[1],z-hb[2]);(m.kind==='moth'?bn[0]:head).add(e);return e};
  const H=m.H,hd=m.hd,eyes=[];if(o.eye)for(const s of[-1,1]){eyes.push(eye(H[0]+s*hd*(o.ex||.45),H[1]+hd*(o.ey??.15),H[2]+hd*(o.ez||.95),hd*(o.er||.17),o.eye,o.ek));if(!o.ek){eye(H[0]+s*hd*(o.ex||.45)+hd*.03,H[1]+hd*((o.ey??.15)+.07),H[2]+hd*((o.ez||.95)+.13),hd*.032,'#fff',1.3)}}
  return{g,b:bn,m,rest,uHit,uRim,head,hb,eyes,ph:0,all}}
/* a living eye: amber ring, dark slit, wet shine */
let IRIS=null;const irisMat=()=>{if(!IRIS){const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d');k.fillStyle='#120a06';k.fillRect(0,0,512,256);const x=128,y=128;for(let i=0;i<420;i++){const a=i/420*TAU,v=.6+Math.random()*.4;k.strokeStyle=`rgb(${205*v|0},${120*v|0},${26*v|0})`;k.lineWidth=1.6;k.beginPath();k.moveTo(x+Math.cos(a)*10,y+Math.sin(a)*10);k.lineTo(x+Math.cos(a)*(44+Math.random()*8),y+Math.sin(a)*(44+Math.random()*8));k.stroke()}k.strokeStyle='#1a0d05';k.lineWidth=7;k.beginPath();k.arc(x,y,52,0,TAU);k.stroke();k.fillStyle='#050302';k.beginPath();k.ellipse(x,y,13,33,0,0,TAU);k.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;IRIS=new THREE.MeshStandardMaterial({map:t,roughness:.04,metalness:.05})}return IRIS};
function groom(r){/* the fox's face: eyes, wet nose, whiskers */const m=r.m,H=m.H,hd=m.hd,o=m.spec,hb=r.hb,nz=H[2]+hd*.6+o.sn;r.eyes.forEach((e,i)=>{e.material=irisMat();e.rotation.set(-.12,(i?1:-1)*.62,0)});const n=new THREE.Mesh(EYE,new THREE.MeshStandardMaterial({color:'#0d0908',roughness:.16}));n.scale.set(hd*.18,hd*.14,hd*.13);{const p=m.geo.attributes.position;let zz=-9,yy=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.02&&p.getZ(i)>zz){zz=p.getZ(i);yy=p.getY(i)}n.position.set(-hb[0],yy+hd*.05-hb[1],zz+hd*.02-hb[2])};r.head.add(n);
 const G=new Geo;for(const s of[-1,1])for(let i=0;i<5;i++){const a=(i-2)*.2,b=new V3(s*hd*.27,m.sy-hd*.2+(i%2)*.01,nz-hd*.35-(i%3)*.014);G.tube([b,b.clone().add(new V3(s*.09,.01+a*.05,.008)),b.clone().add(new V3(s*.185,a*.13-.02,-.028))],[.0011,.0008,.0003],4)}const w=new THREE.Mesh(G.done(),new THREE.MeshStandardMaterial({color:'#a89c8c',roughness:.4}));w.position.set(-hb[0],-hb[1],-hb[2]);r.head.add(w)}
const NOI='float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}float no3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const EYE=new THREE.SphereGeometry(1,12,10);
/* antlers, tusks and crowns */
function antlers(c,k,s,tines=4){const G=new Geo;for(const q of[-1,1]){const P=[],R=[];for(let i=0;i<=8;i++){const t=i/8;P.push(new V3(q*(.1+Math.sin(t*2.2)*.75)*s,(t*1.25)*s,(-.35*Math.sin(t*3)+.1)*s));R.push(.075*s*(1-t*.8))}G.tube(P,R,6);
   for(let j=1;j<=tines;j++){const a=P[j+2]||P[8],l=(.55-j*.06)*s;G.tube([a,a.clone().add(new V3(q*.08*s,l*.55,.22*s)),a.clone().add(new V3(q*.02*s,l,.3*s))],[.05*s,.035*s,.006*s],5)}}
  return new THREE.Mesh(G.done(),patch(new THREE.MeshStandardMaterial({color:c,roughness:.5,emissive:col(c).multiplyScalar(k)}),'antler'))}
function tusks(s,c){const G=new Geo;for(const q of[-1,1]){const P=[],R=[];for(let i=0;i<=6;i++){const t=i/6;P.push(new V3(q*(.2+t*.28)*s,(t*t*.6-.05)*s,(t*.4)*s));R.push(.09*s*(1-t*.93))}G.tube(P,R,6)}return new THREE.Mesh(G.done(),new THREE.MeshStandardMaterial({color:c,roughness:.35}))}
function wing(c,k){const G=new Geo,n=new V3(0,1,0);const g=new THREE.BufferGeometry,p=[0,0,.1,.5,.02,.28,.62,0,-.05,.38,0,-.34,0,0,-.16,.22,.03,0];g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex([0,5,1,1,5,2,2,5,3,3,5,4,4,5,0]);g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,emissive:col(c).multiplyScalar(k),transparent:true,opacity:.85}))}

/* movement: speed 0..1+, st: 'leap','down' */
function pose(r,dt,sp,st,t){const b=r.b;r.ph+=dt*(r.m.kind==='beast'?10.5:12)*(r.rate||1)*Math.min(1.5,sp);r.sp=mix(r.sp||0,sp,Math.min(1,dt*12));const s=Math.min(1,r.sp),p=r.ph;
  if(r.m.kind==='beast'){const h=r.m.spec.h,A=.85*s;b[0].position.y=r.rest[0].y+(Math.abs(Math.sin(p))*.09*s-.02*s+Math.sin(t*2.1)*.012*(1-s))*h*1.6;b[0].rotation.x=Math.sin(p*2)*.05*s+(r.tilt||0);
    const off=[0,Math.PI*.85,Math.PI,Math.PI*1.85];for(let i=0;i<4;i++){let u=Math.sin(p+off[i])*A,l=Math.max(0,Math.cos(p+off[i]))*1.1*s;if(i>1)l=-l*.7;else l=l*.95;if(st==='leap'){u=i<2?-1.05:1.05;l=i<2?.3:.35}if(st==='crouch'){u=i<2?-.35:.3;l=i<2?.75:-.7}b[2+i].rotation.x=mix(b[2+i].rotation.x,u,.5);b[6+i].rotation.x=mix(b[6+i].rotation.x,l,.5)}
    if(st==='crouch')b[0].position.y-=h*.16;
    b[1].rotation.x=(r.look||0)-Math.sin(p*2)*.06*s+Math.sin(t*1.7)*.035*(1-s);b[1].rotation.y=Math.sin(t*.7)*.18*(1-s);b[1].rotation.z=Math.sin(t*.43)*.08*(1-s);
    for(let i=0;i<3;i++){b[10+i].rotation.y=Math.sin(t*2.6-i*.8)*(.15+.08*s);b[10+i].rotation.x=(st==='leap'?-.25:0)+Math.sin(p*2-i)*.1*s-(1-s)*.03}}
  else if(r.m.kind==='imp'){const S=r.m.s;b[0].position.y=r.rest[0].y+Math.abs(Math.sin(p))*.13*S*s+Math.sin(t*3+r.a)*.012;b[0].rotation.x=.18*s;b[0].rotation.z=Math.sin(p)*.12*s;for(const[i,q]of[[4,1],[5,-1]])b[i].rotation.x=Math.sin(p)*q*.95*s;b[2].rotation.x=-.5*s-Math.sin(p)*.7*s-(r.arm||0);b[3].rotation.x=-.5*s+Math.sin(p)*.7*s-(r.arm||0);b[1].rotation.y=Math.sin(t*1.4+r.a)*.25*(1-s);b[1].rotation.z=Math.sin(t*2+r.a)*.1}
  else if(r.m.kind==='plant'){b[1].rotation.z=Math.sin(t*1.8+r.a)*.14;b[1].rotation.x=(r.arm||0)*-.6+Math.sin(t*2.3+r.a)*.06}
  else if(r.m.kind==='moth'){b[0].position.y=Math.sin(t*4+r.a)*.12;b[1].rotation.z=Math.sin(t*26+r.a)*.95;b[2].rotation.z=-b[1].rotation.z}}

const ANI={};
function sculptAll(){
  ANI.fox=beast({L:.235,r:.122,hr:.108,h:.43,lr:.033,w:.08,waist:.97,neck:[.25,.17],hd:.138,sn:.2,tip:.17,drop:.4,ear:.185,earOut:.98,tail:[.62,.118,-.2],c:['#8e5229','#f0e8da','#1d120e','#f1e8da'],cell:.0162,k:.068,
    paint:(c,x,y,z,a,b,nz)=>{if(y>.775&&nz<.25)c.lerp(col('#22140e'),.85);const n=vn(x*26+20,z*18+y*22+20,64);if(b<-.3&&y>.27&&z>-.3)c.lerp(col('#ddd0ba'),sst(.3,.8,-b));if(b>.35&&y>.4)c.lerp(col('#5c2c14'),sst(.35,1,b)*sst(.15,.02,Math.abs(x))*.75);if(y>.2&&y<.42&&Math.abs(x)>.03&&b<.5&&z<.4)c.lerp(col('#6f3a1c'),.35);if(z<-.45&&z>-.86)c.lerp(col('#4a2714'),.32*n+.12);c.multiplyScalar(.82+n*.36)}});
  ANI.hare=beast({L:.14,r:.1,hr:.135,h:.2,lr:.026,neck:[.13,.07],hd:.085,sn:.03,tip:.4,ear:.24,earOut:.42,tail:[.09,.06,.1],c:['#d9cdbb','#fff','#b7a48c','#fff'],cell:.0135,k:.05});
}
const SHADE=[['#1d3a35','#3f7566','#122420','#7dffd0'],['#4a2214','#8a4a22','#2a120a','#ffb347'],['#2f2a62','#6a58b8','#1c183c','#c78bff'],['#2b4460','#8fb8d8','#1c2e44','#9fe4ff'],['#2a1a17','#4a2a1e','#140c0a','#ff6a2a'],['#251a4c','#5a40a8','#120c28','#ff9bf0']];
/* the creatures and guardian of one realm; built when the realm loads */
function sculptRealm(R){const c=SHADE[R];
  ANI.imp=imp({s:.95,c:[c[0],c[1],c[2]],cell:.037});ANI.brute=imp({s:1.9,wide:1.35,horn:1,c:[c[0],c[1],c[2]],cell:.07});
  ANI.plant=spitPlant([c[0],c[1],c[2]]);ANI.moth=moth([c[0],c[1]]);
  ANI.hound=beast({L:.36,r:.19,hr:.14,h:.5,lr:.05,neck:[.17,.24],hd:.15,sn:.17,tip:.34,ear:.13,earOut:.95,tail:[.5,.06,-.2],c:[c[0],c[1],c[2]],cell:.027,k:.09});
  const b=[()=>beast({L:.95,r:.52,hr:.44,h:1.7,lr:.105,neck:[1,.55],hd:.32,sn:.42,tip:.42,ear:.28,earOut:1.35,tail:[.4,.12,.1],c:['#12211d','#2c5347','#0a1210'],cell:.058,k:.26}),
   ()=>beast({L:.9,r:.8,hr:.6,h:1.15,lr:.15,neck:[.05,.7],hd:.52,sn:.62,tip:.55,nose:2.2,drop:.25,ear:.3,earOut:1,tail:[.5,.06,.2],arch:.2,c:['#3a1c10','#6e3a1c','#1a0c07'],cell:.066,k:.32}),
   ()=>beast({L:.62,r:.85,hr:.95,h:.85,lr:.17,w:.85,neck:[.25,.45],hd:.8,sn:.3,tip:.8,drop:.35,nose:.4,c:['#26234f','#7a6fc4','#1a3b46'],cell:.068,k:.34,paint:(c,x,y,z)=>{if(vn(x*4+20,z*4+y*3+20,64)>.66)c.lerp(col('#46e0c4'),.75)}}),
   ()=>beast({L:1.1,r:.6,hr:.46,h:1.45,lr:.13,neck:[.55,.6],hd:.42,sn:.5,tip:.36,ear:.42,earOut:.85,tail:[1.7,.28,-.1],c:['#a9c6de','#f4fbff','#5d7f9d','#fff'],cell:.063,k:.26}),
   ()=>beast({L:1,r:.95,hr:.75,h:1.45,lr:.22,neck:[.25,.75],hd:.62,sn:.5,tip:.6,nose:1.4,ear:.22,earOut:1.2,tail:[.3,.12,.1],arch:.15,c:['#1c1311','#33201a','#0c0807'],cell:.076,k:.36}),
   ()=>beast({L:1.3,r:.66,hr:.55,h:1.95,lr:.14,neck:[1.35,.75],hd:.42,sn:.6,tip:.4,ear:.4,earOut:1.25,tail:[2.6,.2,.3],c:['#150e2e','#4a2f96','#0a0718','#ff9bf0'],cell:.076,k:.3,paint:(c,x,y,z)=>{if(HT[((x*31|0)*157+(y*31|0)*7919+(z*31|0)*31)&65535]>.988)c.setRGB(3,2.6,4)}})];
  ANI.boss=b[R]()}
function makeBoss(R){const c=SHADE[R],o=[{fur:7,furL:.13,den:15},{fur:7,furL:.2,den:12},{rough:.25},{fur:8,furL:.2,den:14},{rough:.9,crack:'3.4,.75,.12'},{fur:6,furL:.12,den:14}][R];
  const r=live(ANI.boss,{...o,rim:c[3],rk:R===3?.25:.42,eye:c[3],ek:5,er:R===2?.16:.19,ex:R===2?.62:.72,ey:R===2?.55:.22,ez:R===2?.45:.84});r.a=0;r.rate=.62;
  const at=(m,x,y,z)=>{m.position.set(x-r.hb[0],y-r.hb[1],z-r.hb[2]);m.castShadow=true;r.head.add(m)},H=ANI.boss.H,hd=ANI.boss.hd;
  if(R===0)at(antlers('#b7e9d2',.35,1.25),0,H[1]+hd*.6,H[2]-hd*.2);if(R===1)at(tusks(1.15,'#f0dfb8'),0,H[1]-hd*.5,H[2]+hd*1.2);if(R===4){const m=antlers('#ff8a3a',1.6,1.05,2);at(m,0,H[1]+hd*.45,H[2]-hd*.2)}if(R===5)at(antlers('#ffb8f4',1.5,1.9,5),0,H[1]+hd*.6,H[2]-hd*.2);
  return r}
