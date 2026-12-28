// The house: rooms, furniture, hiding places. Everything static is merged by material.
import * as T from 'three';
import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
export const H=2.7;
const V=(x,y,z)=>new T.Vector3(x,y,z);
// texture coordinates in metres, taken from the side each face looks to
export function metreUV(g,s=1){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));let a,b;
    if(y>=x&&y>=z){a=p.getX(i);b=p.getZ(i)}else if(x>=z){a=p.getZ(i);b=p.getY(i)}else{a=p.getX(i);b=p.getY(i)}u[i*2]=a*s;u[i*2+1]=b*s}
  g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
export async function buildHouse(model,tweak){
  const root=new T.Group(),walls=[],col=[],lamps=[],spots=[],M={},lists=new Map(),moving=[];
  const std=(o,alb)=>{const m=tweak(new T.MeshStandardMaterial(o));m.userData.alb=alb||[m.color.r,m.color.g,m.color.b];return m};
  const from=async(n,o={},alb)=>{const g=await model(n);let m;g.traverse(q=>q.isMesh&&(m=q.material));const a={map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,roughness:1,...o};for(const k of['map','normalMap','roughnessMap'])if(a[k]){a[k]=a[k].clone();a[k].wrapS=a[k].wrapT=T.RepeatWrapping;a[k].anisotropy=8;a[k].needsUpdate=true}for(const k in a)if(a[k]==null)delete a[k];a.metalness??=0;return std(a,alb)};
  const[oak,tile,wool,plaster,wood,linen,boucle,grey]=await Promise.all([from('floor.oak',{},[.42,.26,.15]),from('floor.tile',{},[.6,.52,.45]),from('floor.carpet-wool',{},[.5,.47,.42]),from('wall.plaster-white',{map:null,roughnessMap:null,roughness:.92}),from('wall.oak',{},[.45,.33,.22]),from('fabric.linen',{},[.35,.45,.6]),from('fabric.boucle',{color:'#e8e2d8'},[.7,.68,.62]),from('timber.grey-oak',{},[.35,.3,.25])]);
  const tint=(m,c,o={},alb)=>{const q=tweak(m.clone());q.color.set(c);Object.assign(q,o);q.userData={alb:alb||[q.color.r,q.color.g,q.color.b]};return q};
  const paint=c=>tint(plaster,c);
  Object.assign(M,{oak,tile,wool,wood,linen,boucle,grey,white:std({color:'#e9e6df',roughness:.42}),cream:paint('#efe4d0'),sage:paint('#cfd3c4'),rose:paint('#e3cdc0'),blue:paint('#c3d3df'),ceil:paint('#f4f1ea'),porcelain:std({color:'#f3f2ee',roughness:.12}),chrome:std({color:'#cfd2d6',roughness:.18,metalness:1},[.5,.5,.5]),brass:std({color:'#c79a4b',roughness:.28,metalness:1},[.5,.38,.18]),black:std({color:'#0d0e10',roughness:.12}),dark:std({color:'#24211f',roughness:.6}),steel:std({color:'#b9bcc0',roughness:.32,metalness:.9},[.5,.5,.5]),
    sheet:tint(linen,'#f2efe8',{map:null},[.8,.78,.74]),duvet:tint(linen,'#8fa3b8',{map:null},[.28,.36,.48]),curt:tint(linen,'#c9b79c',{map:null,side:T.DoubleSide},[.5,.4,.3]),curt2:tint(linen,'#8d9d8a',{map:null,side:T.DoubleSide},[.27,.33,.26]),cloth:tint(linen,'#e6ddcb',{map:null,side:T.DoubleSide},[.7,.65,.55]),shower:std({color:'#e4ecef',roughness:.5,side:T.DoubleSide}),tent:tint(linen,'#efe6d2',{map:null,side:T.DoubleSide},[.75,.7,.58]),
    glow:tweak(new T.MeshStandardMaterial({color:'#000',emissive:'#ffcf94',emissiveIntensity:6})),shade:tweak(new T.MeshStandardMaterial({color:'#5d5040',emissive:'#ffbd78',emissiveIntensity:2.6,side:T.DoubleSide,roughness:.9})),red:std({color:'#a3182a',roughness:.35}),gold:std({color:'#d9ab4e',roughness:.25,metalness:1},[.6,.45,.2]),green:std({color:'#1f5a3a',roughness:.5}),paper:std({color:'#ddd3c0',roughness:.6}),navy:std({color:'#2a4568',roughness:.5}),yellow:std({color:'#e0a92e',roughness:.45}),bark:std({color:'#4a3423',roughness:.95})});
  for(const k of['glow','shade'])M[k].userData.alb=[0,0,0];
  const put=(g,m,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{const q=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(1,1,1));let h=g.index?g.toNonIndexed():g.clone();h.applyMatrix4(q);for(const k in h.attributes)if(!['position','normal','uv'].includes(k))h.deleteAttribute(k);const l=lists.get(m)||[];l.push(h);lists.set(m,l)};
  const rb=(w,h,d,r=.015,s=1)=>metreUV(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)),s);
  // box standing on y
  const box=(m,x,y,z,w,h,d,r,s)=>put(rb(w,h,d,r,s),m,x,y+h/2,z);
  const cyl=(m,x,y,z,r1,r2,h,n=24,rx=0,rz=0)=>put(new T.CylinderGeometry(r2,r1,h,n),m,x,y+h/2,z,0,rx,rz);
  const lathe=(m,pts,x,y,z,n=36,ry=0)=>put(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n),m,x,y,z,ry);
  const block=(x0,x1,z0,z1,h=1)=>col.push({x0,x1,z0,z1,h});
  const lamp=(x,y,z,r,c,p)=>lamps.push({p:[x,y,z],r,c:c.map(q=>q*p)});
  const WARM=[1,.62,.31],SOFT=[1,.72,.45];
  const place=async(n,x,y,z,ry=0,s=1,o={})=>{const g=(await model(n)).clone();g.position.set(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);g.traverse(q=>{if(q.isMesh){q.castShadow=q.receiveShadow=true;if(q.material.transparent&&!q.material.alphaTest){q.castShadow=false;q.userData.nobake=1}if(/globe|glass/.test(q.material.name))q.userData.nobake=1;if(o.each)o.each(q)}});root.add(g);if(o.c){g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g);block(b.min.x+.05,b.max.x-.05,b.min.z+.05,b.max.z-.05,b.max.y)}return g};
  // ---------- rooms
  // rect: corner o, edges u and v, seen from the side of u x v
  const rect=(m,o,u,v,s=1)=>walls.push({m,o,u,v,s});
  const slab=(m,x0,x1,z0,z1,y,up,s)=>up?rect(m,[x0,y,z1],[x1-x0,0,0],[0,0,z0-z1],s):rect(m,[x0,y,z0],[x1-x0,0,0],[0,0,z1-z0],s);
  const rooms={L:[-7,0,-1,5],K:[0,7,-1,5],H:[-7,7,-2.6,-1],B:[-7,-.8,-7.2,-2.6],T:[-.8,2.4,-7.2,-2.6],C:[2.4,7,-7.2,-2.6]};
  const fl={L:oak,K:tile,H:oak,B:oak,T:tile,C:oak},wl={L:M.cream,K:M.sage,H:M.cream,B:M.rose,T:M.white,C:M.blue},t=.06;
  for(const k in rooms){const[a,b,c,d]=rooms[k];slab(fl[k],a,b,c,d,0,1,k=='K'?.5:.62);slab(M.ceil,a,b,c,d,H,0)}
  // openings: along x at wall z, or along z at wall x : [from,to,bottom,top]
  const wall=(k,axis,at,side,a,b,holes=[])=>{const m=wl[k];const R=(p,q,y0,y1)=>{if(q-p<.001||y1-y0<.001)return;const w=at+side*t;
      if(axis=='x')side>0?rect(m,[p,y0,w],[q-p,0,0],[0,y1-y0,0]):rect(m,[q,y0,w],[p-q,0,0],[0,y1-y0,0]);
      else side>0?rect(m,[w,y0,q],[0,0,p-q],[0,y1-y0,0]):rect(m,[w,y0,p],[0,0,q-p],[0,y1-y0,0])};
    let p=a;for(const[h0,h1,y0,y1]of holes){R(p,h0,0,H);R(h0,h1,0,y0);R(h0,h1,y1,H);p=h1}R(p,b,0,H);
    // skirting board
    const sk=(p,q)=>{if(q-p<.02)return;const w=at+side*(t+.008);axis=='x'?box(M.white,(p+q)/2,0,w,q-p,.1,.016,.004):box(M.white,w,0,(p+q)/2,.016,.1,q-p,.004)};p=a;if(k!='T')for(const h of[...holes.filter(h=>h[2]==0),[b,b]]){sk(p,h[0]);p=h[1]}};
  const D=2.08,door=(x,w=.9)=>[x-w/2,x+w/2,0,D];
  const wL=[-4.5,-2.5,.75,2.25],wK=[2.6,4.4,1.0,2.2],wB=[-4,-2.4,.9,2.2],wC=[4.3,5.7,1.0,2.2];
  wall('L','x',5,-1,-7,0,[wL]);wall('K','x',5,-1,0,7,[wK]);wall('L','z',-7,1,-1,5);wall('K','z',7,-1,-1,5);
  wall('L','z',0,-1,-1,5,[[1.1,3.1,0,2.3]]);wall('K','z',0,1,-1,5,[[1.1,3.1,0,2.3]]);
  wall('L','x',-1,1,-7,0,[door(-3.5,1.1)]);wall('K','x',-1,1,0,7,[door(3.5,1.1)]);
  wall('H','x',-1,-1,-7,7,[door(-3.5,1.1),door(3.5,1.1)]);wall('H','x',-2.6,1,-7,7,[door(-4),door(.8,.85),door(4.7)]);wall('H','z',-7,1,-2.6,-1);wall('H','z',7,-1,-2.6,-1);
  wall('B','x',-2.6,-1,-7,-.8,[door(-4)]);wall('T','x',-2.6,-1,-.8,2.4,[door(.8,.85)]);wall('C','x',-2.6,-1,2.4,7,[door(4.7)]);
  wall('B','x',-7.2,1,-7,-.8,[wB]);wall('T','x',-7.2,1,-.8,2.4);wall('C','x',-7.2,1,2.4,7,[wC]);
  wall('B','z',-7,1,-7.2,-2.6);wall('B','z',-.8,-1,-7.2,-2.6);wall('T','z',-.8,1,-7.2,-2.6);wall('T','z',2.4,-1,-7.2,-2.6);wall('C','z',2.4,1,-7.2,-2.6);wall('C','z',7,-1,-7.2,-2.6);
  // wall colliders with the doorways left open
  const wc=(axis,at,a,b,ds=[])=>{let p=a;for(const[c,w]of[...ds,[b,0]]){const q=w?c-w/2:b;axis=='x'?block(p,q,at-t,at+t,9):block(at-t,at+t,p,q,9);p=c+w/2}};
  wc('x',5,-7,7);wc('x',-7.2,-7,7);wc('z',-7,-7.2,5);wc('z',7,-7.2,5);wc('z',0,-1,5,[[2.1,2]]);wc('x',-1,-7,7,[[-3.5,1.1],[3.5,1.1]]);wc('x',-2.6,-7,7,[[-4,.9],[.8,.85],[4.7,.9]]);wc('z',-.8,-7.2,-2.6);wc('z',2.4,-7.2,-2.6);
  // door frames
  const frame=(axis,at,c,w,h)=>{const f=.09,e=2*t+.05;for(const s of[-1,1])axis=='x'?box(M.white,c+s*(w/2+f/2-.02),0,at,f,h+f-.02,e,.008):box(M.white,at,0,c+s*(w/2+f/2-.02),e,h+f-.02,f,.008);axis=='x'?box(M.white,c,h-.02,at,w,f,e,.008):box(M.white,at,h-.02,c,e,f,w,.008)};
  frame('x',-1,-3.5,1.1,D);frame('x',-1,3.5,1.1,D);frame('x',-2.6,-4,.9,D);frame('x',-2.6,.8,.85,D);frame('x',-2.6,4.7,.9,D);frame('z',0,2.1,2,2.3);
  // windows with the snowy evening outside
  const sky=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,640);g.addColorStop(0,'#0c1734');g.addColorStop(.5,'#2b4778');g.addColorStop(.72,'#7b7fa6');g.addColorStop(1,'#d59a86');x.fillStyle=g;x.fillRect(0,0,1024,640);
    x.fillStyle='#fff';for(let i=0;i<120;i++){x.globalAlpha=Math.random()*.7;x.fillRect(Math.random()*1024,Math.random()*300,1.6,1.6)}x.globalAlpha=1;g=x.createRadialGradient(780,130,8,780,130,120);g.addColorStop(0,'rgba(255,250,235,1)');g.addColorStop(.18,'rgba(255,250,235,.95)');g.addColorStop(.22,'rgba(220,225,255,.22)');g.addColorStop(1,'rgba(220,225,255,0)');x.fillStyle=g;x.fillRect(600,0,424,300);
    const hill=(y,a,co,s)=>{x.fillStyle=co;x.beginPath();x.moveTo(0,640);for(let i=0;i<=1024;i+=8)x.lineTo(i,y+Math.sin(i*.006+s)*a+Math.sin(i*.017+s*2)*a*.35);x.lineTo(1024,640);x.fill()};hill(440,34,'#56699a',1);hill(490,22,'#7c8db8',3);
    for(let i=0;i<70;i++){const X=Math.random()*1024,Y=480+Math.random()*60,h=40+Math.random()*70;x.fillStyle=`rgb(${22+Math.random()*16},${34+Math.random()*18},${52+Math.random()*18})`;for(let k=0;k<4;k++){x.beginPath();x.moveTo(X,Y-h+k*h*.2);x.lineTo(X-h*.13*(k+1),Y-h*.7+k*h*.24);x.lineTo(X+h*.13*(k+1),Y-h*.7+k*h*.24);x.fill()}}hill(545,12,'#a9b6d6',5);
    for(let i=0;i<4;i++){const X=120+i*250,Y=520;x.fillStyle='#1c2338';x.fillRect(X,Y,70,40);x.beginPath();x.moveTo(X-10,Y);x.lineTo(X+35,Y-34);x.lineTo(X+80,Y);x.fill();x.fillStyle='#dfe6f5';x.beginPath();x.moveTo(X-12,Y-2);x.lineTo(X+35,Y-38);x.lineTo(X+82,Y-2);x.lineTo(X+70,Y-2);x.lineTo(X+35,Y-28);x.lineTo(X,Y-2);x.fill();x.fillStyle='#ffc46b';x.fillRect(X+12,Y+12,14,14);x.fillRect(X+42,Y+12,14,14)}
    const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;return q})();
  const glass=tweak(new T.MeshStandardMaterial({color:'#8fb0d8',transparent:true,opacity:.1,roughness:.03,metalness:.1})),wins=[];
  const win=(z,s,[a,b,y0,y1])=>{const c=(a+b)/2,w=b-a,h=y1-y0,m=(y0+y1)/2,p=new T.Mesh(new T.PlaneGeometry(w*1.9,w*1.9*.625),new T.MeshBasicMaterial({map:sky,color:new T.Color(1.9,2,2.3)}));p.position.set(c,m+.32,z+s*.75);p.rotation.y=s>0?Math.PI:0;p.userData.nobake=1;root.add(p);
    for(const[X,Y,W,Hh]of[[a+.03,y0,.06,h],[b-.03,y0,.06,h],[c,y0,.05,h],[c,y0,w,.06],[c,y1-.06,w,.06]])box(M.white,X,Y,z,W,Hh,.1,.008);box(M.white,c,y0-.035,z-s*.12,w+.2,.035,.22,.01);
    // reveal
    box(M.white,a-.01,y0,z,.02,h,.14,.002);box(M.white,b+.01,y0,z,.02,h,.14,.002);box(M.white,c,y1,z,w,.02,.14,.002);
    const g=new T.Mesh(new T.PlaneGeometry(w,h),glass);g.position.set(c,m,z);g.rotation.y=s>0?Math.PI:0;g.userData.nobake=1;root.add(g);wins.push({o:[a,y0,z-s*.1],u:[w,0,0],v:[0,h,0],n:[0,0,-s],c:[.55,.85,1.7]})};
  win(5,1,wL);win(5,1,wK);win(-7.2,-1,wB);win(-7.2,-1,wC);
  // ---------- helpers for hiding places
  const curtain=(m,w,h,seed=0)=>{const n=Math.round(w*70),g=new T.PlaneGeometry(w,h,n,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)/h+.5,k=.35+.65*(1-y);p.setZ(i,(Math.sin(x*42+seed+Math.sin(x*9+seed)*1.3)*.045+Math.sin(x*13+seed)*.02)*(.55+.45*k)+.01*Math.sin(y*7+x*5));p.setX(i,x+Math.sin(x*21+seed)*.012*k)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*1.6,u.getY(i)*h);return g.translate(w/2,-h/2,0)};
  const mov=(g,m,x,y,z,ry=0)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;const G=new T.Group();G.position.set(x,y,z);G.rotation.y=ry;G.add(q);root.add(G);moving.push(G);return G};
  // a spot: at = where the person hides, stand = where the seeker stands, out = where the person comes out
  const spot=o=>{spots.push({open:0,openT:0,anim(){},closed:!!o.anim,...o});return o};
  // ---------- living room
  const P2=Math.PI/2;
  await place('sofa.three-seat',-3.55,0,2.2,P2,1,{c:1});await place('decor.pillows',-3.75,.42,1.55,P2,.8);
  await place('cabinet.wood-modern',-6.6,0,2.2,P2,1,{c:1});
  box(M.black,-6.78,.86,2.2,.05,.82,1.42,.012);box(M.dark,-6.7,.69,2.2,.22,.02,.6,.008);box(M.dark,-6.76,.7,2.2,.03,.2,.12,.008);
  await place('decor.vase-brass',-6.6,.68,1.22,0,.7);
  const rugm=(c,a)=>tint(wool,c,{map:null},a);const rug=(m,x,z,w,d,ry=0)=>put(rb(w,.02,d,.008,1.2),m,x,.01,z,ry);
  rug(rugm('#b9604e',[.36,.13,.1]),-5.15,2.2,2.2,3.1);await place('table.coffee-rect',-5.1,.02,2.2,0,1,{c:1});await place('plant.table',-5.1,.41,2.5,.4,.9);
  await place('chair.arm-classic',-5.75,0,4.05,-2.45,1,{c:0});block(-6.1,-5.4,3.7,4.4,1);
  await place('shelf.display-oak',-.3,0,-.15,-P2,1.05,{c:1});
  for(const[y,z]of[[.86,-.15],[1.24,.1],[.48,-.35]])await place('decor.books',-.3,y,z,-P2,.62);await place('decor.vase-ceramic',-.3,1.62,-.4,0,.7);
  await place('plant.floor-tall',-.55,0,4.45,.6,1.15,{c:1});
  await place('art.frame-landscape',-.09,1.35,4.0,P2,1.5);await place('art.frame-portrait',-6.92,1.75,4.0,-P2,.7);await place('art.frame-landscape',-1.6,1.45,-.9,Math.PI,1.6);
  const floorLamp=(x,z)=>{cyl(M.brass,x,0,z,.15,.15,.025,32);cyl(M.brass,x,0,z,.012,.012,1.5,12);put(new T.CylinderGeometry(.15,.23,.3,40,1,true),M.shade,x,1.58,z);put(new T.SphereGeometry(.05,16,12),M.glow,x,1.56,z);block(x-.12,x+.12,z-.12,z+.12,1.7);lamp(x,1.56,z,.13,WARM,46)};
  const tableLamp=(x,y,z,p=16,m=M.porcelain)=>{lathe(m,[[0,0],[.07,0],[.075,.02],[.04,.06],[.085,.14],[.09,.2],[.05,.28],[.015,.31],[.015,.38]],x,y,z);put(new T.CylinderGeometry(.09,.15,.19,36,1,true),M.shade,x,y+.45,z);put(new T.SphereGeometry(.035,14,10),M.glow,x,y+.43,z);lamp(x,y+.45,z,.09,WARM,p)};
  floorLamp(-3.95,.42);await place('table.side-low',-3.55,0,4.0,P2,.9,{c:1});tableLamp(-3.55,.5,4.0,17);
  // Christmas tree
  {const X=-5.6,Z=.3,HT=2.15,c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');x.lineCap='round';x.strokeStyle='#3b2a1c';x.lineWidth=5;x.beginPath();x.moveTo(128,256);x.lineTo(128,18);x.stroke();for(let i=0;i<620;i++){const y=10+Math.random()*240,s=Math.random()<.5?-1:1,l=(34+Math.random()*58)*(1-.35*(1-y/256)),q=30+Math.random()*80|0;x.strokeStyle=`rgb(${q*.35|0},${q+22|0},${q*.55|0})`;x.lineWidth=1.6+Math.random()*1.4;x.beginPath();x.moveTo(128,y);x.lineTo(128+s*l*.93,y-l*.6);x.stroke()}
    const d=x.getImageData(0,0,256,256),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]<10){p[i]=14;p[i+1]=40;p[i+2]=22}x.putImageData(d,0,0);
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const nm=std({map:tx,alphaTest:.45,color:'#7d9a80',side:T.DoubleSide,roughness:.85},[.03,.09,.04]);
    let r=1;const R=()=>(r=(r*16807)%2147483647)/2147483647;const G=new T.PlaneGeometry(.3,.5,2,3).translate(0,.25,0);{const p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-Math.abs(p.getX(i))*.35-p.getY(i)**2*.35);G.computeVertexNormals()}
    const tip=[];for(let i=0;i<430;i++){const k=Math.pow(i/430,.72),y=.32+k*(HT-.42),rad=.86*(1-k)+.04,a=i*2.39996,q=rad*(.45+.55*R()),l=(.8+.5*R())*(1-k*.55);
      const m=new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeTranslation(0,y,Math.max(0,q-.4*l*.9))).multiply(new T.Matrix4().makeRotationX(1.25-k*.35+R()*.3)).multiply(new T.Matrix4().makeRotationY((R()-.5)*1.2)).multiply(new T.Matrix4().makeScale(l,l,l));const h=G.toNonIndexed().applyMatrix4(m);h.translate(X,0,Z);const L=lists.get(nm)||[];L.push(h);lists.set(nm,L);if(i%3==0)tip.push([X+Math.sin(a)*(rad+.03),y-.04,Z+Math.cos(a)*(rad+.03)])}
    cyl(M.bark,X,.1,Z,.05,.02,HT-.2,12);lathe(M.red,[[0,0],[.2,0],[.24,.24],[.26,.25],[.26,.28],[0,.28]],X,0,Z);
    const sp=new T.SphereGeometry(.042,20,14);tip.forEach((p,i)=>{if(i%2==0)put(sp,[M.red,M.gold,M.steel][i/2%3],...p)});
    const bulb=new T.InstancedMesh(new T.SphereGeometry(.013,8,6),new T.MeshBasicMaterial({color:'#fff'}),170);const cc=[[4,2.4,1],[4,1.1,.4],[3.5,2.6,1.4]];for(let i=0;i<170;i++){const k=i/170,a=k*42,q=(.84*(1-k)+.05)*(1+R()*.1);bulb.setMatrixAt(i,new T.Matrix4().makeTranslation(X+Math.sin(a)*q,.36+k*(HT-.5),Z+Math.cos(a)*q));bulb.setColorAt(i,new T.Color(...cc[i%3]))}bulb.userData.nobake=1;bulb.frustumCulled=false;root.add(bulb);M.bulb=bulb;
    const st=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?.055:.13;st[i?'lineTo':'moveTo'](Math.sin(a)*q,Math.cos(a)*q)}put(new T.ExtrudeGeometry(st,{depth:.02,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),M.gold,X,HT+.06,Z-.01,.7);
    lamp(X+.4,.9,Z+.5,.3,SOFT,9);lamp(X+.2,1.6,Z+.3,.2,SOFT,5);block(X-.5,X+.5,Z-.5,Z+.5,2);
    const gift=(x,z,w,h,d,m,b,ry)=>{put(rb(w,h,d,.006),m,x,h/2,z,ry);put(rb(w*.14,h+.008,d+.008,.003),b,x,h/2,z,ry);put(rb(w+.008,h+.008,d*.14,.003),b,x,h/2,z,ry);for(const s of[-1,1])put(new T.TorusGeometry(.045,.012,8,20).scale(1,.6,1),b,x+s*.04*Math.cos(ry),h+.025,z-s*.04*Math.sin(ry),ry,0,s*.5)};
    gift(-5.05,.95,.36,.22,.28,M.red,M.gold,.4);gift(-4.75,.45,.26,.3,.26,M.navy,M.steel,-.3);gift(-5.5,1.15,.3,.14,.22,M.green,M.gold,1.1);gift(-4.95,-.15,.24,.18,.34,M.paper,M.red,.2);
    block(-5.2,-4.65,-.3,1.1,.3);
    spot({n:'tree',room:'L',at:[-6.5,0,-.52],face:.9,pose:'squat',stand:[-4.4,-.35],out:[-4.3,-.3],y:.8})}
  // curtains
  const rod=(m,x,z,w)=>{put(new T.CylinderGeometry(.014,.014,w,12),m,x,2.46,z,0,0,P2);for(const s of[-1,1])put(new T.SphereGeometry(.028,14,10),m,x+s*w/2,2.46,z)};
  rod(M.brass,-3.5,4.48,4.1);{const c=mov(curtain(M.curt,1.05,2.3),M.curt,-5.5,2.45,4.48);const d=mov(curtain(M.curt,1,2.3,3),M.curt,-2.5,2.45,4.48);d.userData.still=1;
    spot({n:'curtainL',room:'L',at:[-4.98,0,4.8],face:Math.PI,pose:'press',stand:[-4.75,3.55],out:[-4.7,3.9],y:1.2,anim:o=>c.scale.x=1-.72*o})}
  spot({n:'sofa',room:'L',at:[-2.72,0,2.2],face:P2,pose:'squat',stand:[-1.6,2.2],out:[-2.1,2.2],y:.6});
  spot({n:'armchair',room:'L',at:[-6.45,0,4.5],face:2.4,pose:'squat',stand:[-4.9,3.4],out:[-4.9,3.5],y:.6});
  // ---------- kitchen
  const front=(m,x,y,z,w,h,ax=0,k=1)=>{put(rb(w,h,.02,.006),m,x,y+h/2,z,ax);const f=[Math.sin(ax),Math.cos(ax)];put(rb(.012,Math.min(.16,h*.6),.012,.005),M.brass,x+f[0]*.025+f[1]*w*.4*k,y+h-.13,z+f[1]*.025-f[0]*w*.4*k,ax)};
  const cab=std({color:'#46594f',roughness:.45});const top=std({color:'#fff',roughness:.16},[.75,.74,.72]);
  {const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#ebe8e3';x.fillRect(0,0,1024,1024);for(let i=0;i<46;i++){let a=Math.random()*1024,b=Math.random()*1024,d=.6+Math.random()*.6;x.strokeStyle=`rgba(${120+Math.random()*40},${115+Math.random()*40},${115},${.05+Math.random()*.25})`;x.lineWidth=Math.random()*5+.6;x.beginPath();x.moveTo(a,b);for(let k=0;k<50;k++){d+=(Math.random()-.5)*.5;a+=Math.cos(d)*16;b+=Math.sin(d)*16;x.lineTo(a,b)}x.stroke()}const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.wrapS=q.wrapT=T.RepeatWrapping;q.anisotropy=8;top.map=q}
  {const X=6.63;box(M.dark,X+.02,0,1.35,.56,.1,4.3,.005);box(cab,X,.1,1.35,.6,.78,4.3,.004);box(top,X-.01,.88,1.35,.66,.035,4.34,.008);for(let i=0;i<7;i++)front(cab,X-.31,.13,-.49+i*.613,.59,.72,-P2,i%2?1:-1);
    box(cab,6.76,1.5,.55,.36,.75,2.7,.004);for(let i=0;i<4;i++)front(cab,6.57,1.52,-.46+i*.672,.655,.71,-P2,i%2?1:-1);box(M.glow,6.8,1.488,.55,.04,.01,2.4,.002);lamp(6.7,1.44,-.3,.05,SOFT,4);lamp(6.7,1.44,.5,.05,SOFT,4);lamp(6.7,1.44,1.4,.05,SOFT,4);
    rect(M.white,[6.93,.915,-.9],[0,0,4.4],[0,.585,0]);
    // hob, sink, tap
    box(M.black,6.6,.913,.5,.5,.008,.6,.004);box(M.steel,6.6,.905,2.4,.42,.015,.62,.03);box(M.dark,6.6,.912,2.4,.36,.01,.55,.03);put(new T.TorusGeometry(.09,.012,10,24,Math.PI),M.chrome,6.79,1.15,2.4,0);cyl(M.chrome,6.88,.91,2.4,.014,.014,.25);cyl(M.chrome,6.7,1.08,2.4,.012,.012,.07);
    lathe(M.steel,[[0,0],[.1,0],[.11,.02],[.11,.13],[.115,.135],[0,.15],[.02,.16],[.02,.18],[0,.185]],6.58,.921,.38);await place('decor.vase-ceramic',6.7,.915,1.3,0,.55);await place('plant.table',6.72,.915,3.25,1,1);
    // fridge
    box(M.steel,6.6,0,4.25,.68,1.9,.72,.02);box(M.dark,6.25,.72,4.25,.012,.012,.7,.002);for(const y of[.35,1.15])box(M.chrome,6.235,y,3.96,.02,.32,.02,.008);block(6.25,7,-1,4.65,1.5)}
  {const c=[4.55,1.5];box(M.dark,c[0],0,c[1],.7,.09,1.8,.004);box(M.wood,c[0]+.06,.09,c[1],.72,.8,1.9,.004);box(top,c[0],.89,c[1],1,.04,2.1,.01);block(4.05,5.05,.45,2.55,.93);for(const z of[.85,1.5,2.15])await place('stool.bar-metal',3.95,0,z,-P2,.9);block(3.75,4.1,.6,2.4,.9);
    lathe(M.porcelain,[[0,.01],[.07,0],[.09,.01],[.17,.09],[.175,.09],[.16,.075],[.06,.02],[0,.02]],4.5,.93,1.9);[[0,.05,0],[.07,.05,.02],[-.05,.05,.05],[.01,.1,.02]].forEach(p=>put(new T.SphereGeometry(.042,18,14),[M.red,M.yellow,M.green,M.yellow][Math.abs(p[0]*100|0)%4],4.5+p[0],.95+p[1],1.9+p[2]));
    await place('light.pendant-modern',4.55,H-.95,1.0,0,1,{each:q=>{if(/globe/.test(q.material.name)){q.material=M.glow;q.castShadow=false}}});await place('light.pendant-modern',4.55,H-.95,2.0,0,1,{each:q=>{if(/globe/.test(q.material.name)){q.material=M.glow;q.castShadow=false}}});lamp(4.55,1.93,1.0,.17,SOFT,16);lamp(4.55,1.93,2.0,.17,SOFT,16);
    spot({n:'island',room:'K',at:[5.42,0,1.5],face:P2,pose:'squat',stand:[5.7,3.0],out:[5.6,2.9],y:.6})}
  {const c=[1.95,3.75],w=1.9,d=1.05,h=.8;box(M.wood,c[0],h-.05,c[1],w-.1,.04,d-.1,.006);for(const a of[-1,1])for(const b of[-1,1])box(M.wood,c[0]+a*(w/2-.12),0,c[1]+b*(d/2-.12),.07,h-.05,.07,.01);
    box(M.cloth,c[0],h-.012,c[1],w,.014,d,.006);const side=(L)=>{const g=new T.PlaneGeometry(L,.58,Math.round(L*40),8),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=(.29-p.getY(i))/.58;p.setZ(i,Math.sin(p.getX(i)*15+Math.sin(p.getX(i)*5))*.035*y+y*.03)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*L,u.getY(i)*.58);return g.translate(0,-.29,0)};
    put(side(w),M.cloth,c[0],h,c[1]+d/2);put(side(d),M.cloth,c[0]-w/2,h,c[1],-P2);put(side(d),M.cloth,c[0]+w/2,h,c[1],P2);const f=mov(side(w),M.cloth,c[0],h,c[1]-d/2,Math.PI);
    block(c[0]-w/2,c[0]+w/2,c[1]-d/2,c[1]+d/2,.8);await place('chair.dining',1.45,0,4.62,Math.PI*0,1,{});await place('chair.dining',2.45,0,4.62,.05,1,{});await place('chair.dining',3.25,0,3.75,P2*.95,1,{c:1});await place('chair.dining',.65,0,3.75,-P2*1.05,1,{c:1});
    await place('decor.vase-brass',c[0],h,c[1],0,.5);await place('light.pendant-modern',c[0],H-.95,c[1],0,1,{each:q=>{if(/globe/.test(q.material.name)){q.material=M.glow;q.castShadow=false}}});lamp(c[0],1.93,c[1],.17,SOFT,20);
    spot({n:'table',room:'K',at:[c[0],0,c[1]+.27],face:Math.PI,pose:'tuck',stand:[c[0],2.35],out:[c[0],2.65],y:.5,anim:o=>f.rotation.x=o*1.9})}
  // cupboards: pantry and wardrobes
  const cupboard=(n,room,m,x,z,ry,w,h,d,stand,out)=>{const cs=Math.cos(ry),sn=Math.sin(ry),L=(a,b)=>[x+a*cs+b*sn,z-a*sn+b*cs],B=(a,y,b,W,Hh,D)=>{const[q,s]=L(a,b);put(rb(W,Hh,D,.006),m,q,y+Hh/2,s,ry)};
    B(0,.0,0,w,.08,d-.04);B(0,.08,0,w-.02,.02,d-.02);B(0,h-.04,0,w+.04,.05,d+.04);B(-w/2+.012,.08,0,.024,h-.1,d-.02);B(w/2-.012,.08,0,.024,h-.1,d-.02);B(0,.08,-d/2+.012,w-.02,h-.1,.02);
    const doors=[-1,1].map(s=>{const g=rb(w/2-.006,h-.16,.024,.005).translate(-s*(w/4-.003),0,0),[a,b]=L(s*(w/2-.004),d/2+.004),G=mov(g,m,a,.1+(h-.16)/2,b,ry);const pn=new T.Mesh(rb(w/2-.14,h-.36,.012,.005).translate(-s*(w/4-.003),0,.014),m);pn.castShadow=pn.receiveShadow=true;G.add(pn);const k=new T.Mesh(new T.SphereGeometry(.018,14,10),M.brass);k.position.set(-s*(w/2-.05),0,.035);G.add(k);return[G,s]});
    const e=[Math.abs(cs)>.5?w/2:d/2,Math.abs(cs)>.5?d/2:w/2];block(x-e[0],x+e[0],z-e[1],z+e[1],h);
    spot({n,room,at:[x-sn*.02,.1,z-cs*.02],face:ry,pose:'press',stand,out,y:1.2,anim:o=>doors.forEach(([G,s])=>G.rotation.y=ry+s*o*1.9)})};
  cupboard('pantry','K',M.wood,1.15,-.6,0,1.15,2.15,.66,[1.15,1.0],[1.15,.55]);
  await place('plant.floor-02',2.3,0,-.55,0,1,{c:1});
  // ---------- hall
  await place('bench.painted',.0,0,-1.32,0,1,{c:1});await place('art.frame-portrait',-1.6,1.3,-1.08,0,.85);await place('art.frame-landscape',1.6,1.45,-1.09,0,1.2);await place('art.frame-landscape',-6.92,1.4,-1.8,-P2,1.3);
  rug(rugm('#7d8a86',[.2,.25,.24]),0,-1.8,9,.8);await place('table.side-low',6.6,0,-1.8,-P2,1.1,{c:1});tableLamp(6.6,.6,-1.8,14);
  for(const x of[-2.1,2.4]){lathe(M.glow,[[0,-.06],[.09,-.05],[.15,-.02],[.16,.03]],x,H-.04,-1.8);lathe(M.brass,[[.16,.0],[.175,.0],[.175,.04],[0,.04]],x,H-.04,-1.8);lamp(x,H-.16,-1.8,.1,SOFT,11)}
  // ---------- bedroom
  const bed=(x,z,w,l,ry,cov,h=.44)=>{const cs=Math.cos(ry),sn=Math.sin(ry),B=(m,a,y,b,W,Hh,D,r=.02,s=1)=>put(rb(W,Hh,D,r,s),m,x+a*cs+b*sn,y+Hh/2,z-a*sn+b*cs,ry);
    B(M.wood,0,h-.07,0,w,.09,l);B(M.wood,0,0,-l/2-.02,w+.08,1.05,.06);for(const a of[-1,1])B(M.wood,a*(w/2-.05),0,l/2-.05,.08,h-.05,.08);
    const mt=new RoundedBoxGeometry(w-.02,.24,l-.04,5,.09);metreUV(mt);put(mt,M.sheet,x,h+.13,z,ry);
    // the duvet falls over both sides
    const n=60,g=new T.PlaneGeometry(1,1,n,40),p=g.attributes.position,W=w+.66,Lg=l*.72;for(let i=0;i<p.count;i++){const u=p.getX(i),v=-p.getY(i);let a=u*W,b=v*Lg+l*.14+.03,y=h+.285;const e=w/2+.012,o=Math.abs(a)-e+.07;if(o>0){const k=Math.min(o,.14)/.14;y-=k*k*.07+Math.max(0,o-.14);a=Math.sign(a)*(e+.012*Math.sin(b*17)*Math.min(1,o*4)+Math.min(o*.15,.02))}y+=(.014*Math.sin(b*9+u*7)+.012*Math.sin(b*4-u*15)+.008*Math.sin(u*31+b*13))*(o>0?.25:1);const f=b-(l/2-.03);if(f>0){y-=f*1.2;b=l/2-.0+f*.1}p.setXYZ(i,a,y,b)}
    g.computeVertexNormals();{const N=g.attributes.normal;let s=0;for(let i=0;i<N.count;i++)s+=N.getY(i);if(s<0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const q=I[i];I[i]=I[i+1];I[i+1]=q}g.computeVertexNormals()}}metreUV(g);const cc=cov.clone();put(g,cov,x,0,z,ry);
    const pil=(a,b)=>{const g=new T.SphereGeometry(1,32,20),p=g.attributes.position;for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const f=q=>Math.sign(q)*Math.pow(Math.abs(q),.55);p.setXYZ(i,f(X)*.33,Y*.085*(1-.45*Math.pow(Math.max(Math.abs(X),Math.abs(Z)),4)),f(Z)*.22)}g.computeVertexNormals();metreUV(g);put(g,M.sheet,x+a*cs+b*sn,h+.32,z-a*sn+b*cs,ry+.05*a,0,0)};if(w>1.2){pil(-w/4,-l/2+.3);pil(w/4,-l/2+.3)}else pil(0,-l/2+.3)};
  bed(-5.9,-5,1.6,2.05,P2,M.duvet);block(-7,-4.9,-5.8,-4.2,.7);
  spot({n:'bed',peek:1,room:'B',at:[-6.1,0,-4.95],face:P2,pose:'prone',stand:[-4.2,-5],out:[-4.35,-4.7],y:.2});
  for(const z of[-3.8,-6.2]){await place('table.side-low',-6.68,0,z,P2,.85,{c:1});tableLamp(-6.68,.47,z,15)}
  rug(rugm('#d8d0c2',[.6,.56,.5]),-4.6,-5,1.7,2.6);
  cupboard('wardrobeB','B',M.grey,-1.16,-5.3,-P2,1.5,2.2,.62,[-2.5,-5.3],[-2.15,-5.3]);
  rod(M.dark,-3.2,-6.68,3.1);{const c=mov(curtain(M.curt2,.95,2.3,1),M.curt2,-4.75,2.45,-6.68);const d=mov(curtain(M.curt2,.75,2.3,5),M.curt2,-2.4,2.45,-6.68);d.userData.still=1;
    spot({n:'curtainB',room:'B',at:[-4.3,0,-7.0],face:0,pose:'press',stand:[-3.9,-5.75],out:[-3.9,-6.2],y:1.2,anim:o=>c.scale.x=1-.72*o})}
  await place('art.frame-landscape',-6.92,1.6,-5,-P2,1.7);await place('chair.shell-stacking',-1.35,0,-3.25,-.8,1,{c:1});await place('art.frame-portrait',-.88,1.3,-3.6,P2,.8);
  // ---------- bathroom
  {const X=1.45,Z=-6.77;const g=new T.BoxGeometry(1.75,.56,.74,24,10,14),p=g.attributes.position;box(M.porcelain,X,0,Z-.335,1.78,.56,.07,.03);box(M.porcelain,X,0,Z+.335,1.78,.56,.07,.03);box(M.porcelain,X-.855,0,Z,.07,.56,.74,.03);box(M.porcelain,X+.855,0,Z,.07,.56,.74,.03);box(M.porcelain,X,.02,Z,1.7,.1,.66,.02);block(X-.9,X+.95,-7.2,Z+.38,.56);
    put(new T.CylinderGeometry(.012,.012,1.85,10),M.chrome,X,2.12,Z+.36,0,0,P2);const c=mov(curtain(M.shower,1.74,1.8,2),M.shower,X-.87,2.11,Z+.36);
    spot({n:'tub',room:'T',at:[X+.25,.12,Z],face:0,pose:'press',stand:[1.2,-5.5],out:[1.0,-5.9],y:1.2,anim:o=>c.scale.x=1-.78*o});
    cyl(M.chrome,2.25,.6,Z,.012,.012,1.5);put(new T.CylinderGeometry(.09,.02,.05,24),M.chrome,2.12,2.08,Z,0,Math.PI);
    // basin, mirror, toilet
    box(M.wood,-.5,.35,-5,.46,.42,.95,.008);box(M.porcelain,-.49,.77,-5,.5,.07,1,.025);box(tint(M.porcelain,'#d9dad8'),-.47,.835,-5,.3,.006,.55,.003);put(new T.TorusGeometry(.055,.012,10,20,Math.PI),M.chrome,-.6,.97,-5,0);cyl(M.chrome,-.655,.84,-5,.013,.013,.13);block(-.8,-.24,-5.5,-4.5,.85);
    box(std({color:'#dfe6ea',roughness:.03,metalness:1},[.7,.7,.7]),-.73,1.15,-5,.012,.95,.85,.004);box(M.glow,-.72,2.14,-5,.05,.04,.7,.01);lamp(-.6,2.12,-5.2,.07,[1,.86,.7],9);lamp(-.6,2.12,-4.8,.07,[1,.86,.7],9);
    lathe(M.porcelain,[[0,0],[.12,0],[.13,.04],[.1,.16],[.16,.32],[.2,.38],[.2,.4],[.15,.4],[.12,.3],[0,.26]],2.02,0,-4.4);box(M.porcelain,2.27,.36,-4.4,.17,.42,.4,.03);put(new T.CylinderGeometry(.205,.205,.025,36),M.white,2.02,.415,-4.4);block(1.8,2.4,-4.65,-4.15,.8);
    rug(rugm('#9fb4bd',[.34,.45,.5]),1.0,-5.75,.95,.6);lathe(M.wood,[[0,0],[.19,0],[.22,.5],[.21,.5],[.19,.03]],-.45,0,-6.6);block(-.7,-.2,-6.85,-6.35,.5);
    box(M.duvet,2.31,1.0,-5.4,.03,.6,.42,.012);put(new T.CylinderGeometry(.01,.01,.55,8),M.chrome,2.29,1.6,-5.4,0,P2,0)}
  // ---------- children's room
  bed(6.38,-5.75,1.0,2.0,Math.PI*0,tint(linen,'#cf8f4a',{map:null},[.6,.27,.07]),.36);block(5.88,7,-7,-4.7,.6);
  {const X=3.45,Z=-6.25,R=.92,h=1.95,n=6;for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2,b=(i+1.5)/n*Math.PI*2,A=V(Math.sin(a)*R,0,Math.cos(a)*R),B=V(Math.sin(b)*R,0,Math.cos(b)*R),top=V(0,h,0);
      const dir=V(0,h,0).sub(A),L=dir.length()*1.14,g=new T.CylinderGeometry(.013,.016,L,8).translate(0,L/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize()));put(g,M.wood,X+A.x,0,Z+A.z);
      if(i==n-1)continue;const s=10,q=new T.PlaneGeometry(1,1,s,s),p=q.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)+.5,v=(p.getY(k)+.5)*.93,P=A.clone().lerp(B,u).lerp(top,v),sag=Math.sin(u*Math.PI)*.05*(1-v);P.multiplyScalar(1).add(V(-P.x,0,-P.z).normalize().multiplyScalar(sag));p.setXYZ(k,P.x,P.y,P.z)}q.computeVertexNormals();const uv=q.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*.9,uv.getY(k)*1.9);put(q,M.tent,X,0,Z)}
    // front flaps (facing +z), hinged on the poles
    const a=-.5/n*Math.PI*2,A=V(Math.sin(a)*R,0,Math.cos(a)*R),fl=[-1,1].map(s=>{const g=new T.PlaneGeometry(1,1,8,10),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)+.5,v=(p.getY(k)+.5)*.93,x=s*Math.abs(A.x)*(1-v)*(1-u*1.04);p.setXYZ(k,x-s*Math.abs(A.x),v*h,A.z*(1-v)-A.z+.02*Math.sin(u*9)*(1-v))}g.computeVertexNormals();return[mov(g,M.tent,X+s*Math.abs(A.x),0,Z+A.z),s]});
    block(X-.85,X+.85,Z-.8,Z+.75,1.5);spot({n:'tent',room:'C',at:[X,0,Z-.3],face:0,pose:'tuck',stand:[X+.1,-4.75],out:[X+.15,-5.1],y:.6,anim:o=>fl.forEach(([G,s])=>{G.scale.x=1-.8*o})});
    lamp(4.55,.35,-6.7,.1,SOFT,5);lathe(M.glow,[[0,.0],[.1,.02],[.14,.12],[.1,.22],[0,.26]],4.55,.22,-6.7);cyl(M.white,4.55,0,-6.7,.12,.12,.22);block(4.4,4.7,-6.85,-6.55,.4)}
  cupboard('wardrobeC','C',M.white,2.8,-4.0,P2,1.3,2.1,.62,[4.1,-4.0],[3.75,-4.0]);
  rug(rugm('#6f97a8',[.16,.3,.38]),4.9,-4.6,1.9,1.9);
  // a big teddy, blocks and a ball
  {const X=6.4,Z=-3.35,f=tint(boucle,'#b07a45',{map:null},[.45,.24,.1]),S=(x,y,z,a,b,c,m=f)=>put(metreUV(new T.SphereGeometry(1,30,22).scale(a,b,c),2),m,X+x,y,Z+z);const q=(r,y,s)=>[-.707*r+.707*s*-1,y,-.707*r+.707*s];
    S(0,.4,0,.3,.36,.28);S(...q(.03,.88,0),.24,.22,.23);for(const s of[-1,1]){S(...q(0,1.06,s*.17),.08,.08,.07);S(...q(.2,.45,s*.27),.1,.1,.17);S(...q(.33,.12,s*.2),.14,.12,.14);S(...q(.24,.93,s*.085),.018,.018,.018,M.black)}S(...q(.22,.84,0),.09,.075,.09,tint(boucle,'#e2c79c',{map:null}));S(...q(.305,.87,0),.026,.02,.026,M.black);block(X-.35,X+.4,Z-.35,Z+.4,1);
    for(const[x,z,y,m,r]of[[5.6,-3.7,0,M.red,.3],[5.72,-3.62,0,M.navy,.8],[5.66,-3.67,.09,M.yellow,.1],[5.35,-3.5,0,M.green,1]])put(rb(.09,.09,.09,.01),m,x,y+.045,z,r);put(new T.SphereGeometry(.13,28,20),M.red,4.0,.13,-5.3)}
  await place('table.side-low',6.72,0,-4.35,-P2,.7,{});tableLamp(6.7,.39,-4.35,13);await place('art.frame-landscape',6.92,1.4,-5.7,P2,1.2);
  // ---------- more hiding places: a giant present, a toy chest, a laundry basket and a moving box
  {const open4=(m,x,z,w,h,d,ry=0,th=.03)=>{const cs=Math.cos(ry),sn=Math.sin(ry),B=(a,b,W,D)=>put(rb(W,h,D,.008),m,x+a*cs+b*sn,h/2,z-a*sn+b*cs,ry);B(0,d/2-th/2,w,th);B(0,-d/2+th/2,w,th);B(w/2-th/2,0,th,d-th*2);B(-w/2+th/2,0,th,d-th*2);box(m,x,0,z,w-.04,.03,d-.04,.004)};
    const add=(G,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;G.add(q);return q};
    {const X=-1.35,Z=4.25,w=1.02,h=1.0,wrap=std({color:'#1d5c8f',roughness:.32});const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,256);x.fillStyle='#8fc4e6';for(let i=0;i<8;i++)for(let j=0;j<8;j++){const a=i*32+16,b=j*32+(i%2)*16+8;x.beginPath();for(let k=0;k<10;k++){const t=k*Math.PI/5,q=k%2?4:9;x[k?'lineTo':'moveTo'](a+Math.sin(t)*q,b+Math.cos(t)*q)}x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,2);wrap.map=t;
      open4(wrap,X,Z,w,h,w);for(const s of[-1,1]){box(M.gold,X,0,Z+s*(w/2+.004),.13,h,.008,.003);box(M.gold,X+s*(w/2+.004),0,Z,.008,h,.13,.003)}
      const G=mov(rb(w+.08,.13,w+.08,.02),wrap,X,h+.045,Z);add(G,rb(.14,.136,w+.09,.006),M.gold);add(G,rb(w+.09,.136,.14,.006),M.gold);for(let i=0;i<6;i++){const a=i/6*6.283,q=add(G,new T.TorusGeometry(.13,.028,10,26).scale(1,.62,1.6),M.gold,Math.cos(a)*.12,.15,Math.sin(a)*.12,0,-a,.55)}add(G,new T.SphereGeometry(.06,18,14),M.gold,0,.15,0);
      block(X-w/2,X+w/2,Z-w/2,Z+w/2,1.1);spot({n:'gift',room:'L',at:[X,.03,Z],face:Math.PI,pose:'squat',stand:[X-.1,3.1],out:[X-.25,3.35],y:.9,eye:1.16,see:.62,hop:.75,anim:o=>{G.position.y=h+.045+o*.42;G.position.z=Z+o*o*.25;G.rotation.x=o*.55}})}
    {const X=3.62,Z=-3.0,w=1.05,h=.62,d=.66;open4(M.wood,X,Z,w,h,d);for(const a of[-.36,.36])box(M.brass,X+a,.0,Z-d/2-.004,.05,h,.01,.003);box(M.brass,X,h-.16,Z-d/2-.012,.12,.13,.02,.006);
      const g=new T.CylinderGeometry(d/2+.01,d/2+.01,w+.03,30,1,false,0,Math.PI).rotateZ(P2);g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,-d/2);metreUV(g);const wd=tweak(M.wood.clone());wd.side=T.DoubleSide;wd.userData=M.wood.userData;const G=mov(g,wd,X,h,Z+d/2);for(const a of[-.36,.36])add(G,new T.TorusGeometry(d/2+.014,.02,8,26,Math.PI).rotateY(P2),M.brass,a,0,-d/2);
      block(X-w/2,X+w/2,Z-d/2,Z+d/2,.9);spot({n:'chest',room:'C',at:[X,.03,Z],face:Math.PI,pose:'tuck',stand:[X+.15,-3.95],out:[X+.25,-3.85],y:.6,eye:.8,see:.45,hop:.6,anim:o=>G.rotation.x=o*1.5})}
    {const X=1.84,Z=-3.22,r=.42,h=.88,wk=std({color:'#c49a62',roughness:.8,side:T.DoubleSide}),c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#6d4f2c';x.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<16;j++){const o=(i+j)%2,a=i*32,b=j*16,q=x.createLinearGradient(a,b,a,b+16);q.addColorStop(0,'#8a6438');q.addColorStop(.5,o?'#f4d8a4':'#d8b57c');q.addColorStop(1,'#7a5832');x.fillStyle=q;x.beginPath();x.roundRect(a+(o?-3:2),b+1,o?38:28,14,6);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,2);wk.map=t;wk.color.set('#fff');
      const g=new T.CylinderGeometry(r,r*.86,h,48,1,true);put(g,wk,X,h/2,Z);for(const y of[.03,h])put(new T.TorusGeometry(y>.5?r:r*.86,.024,10,44).rotateX(P2),wk,X,y,Z);const G=mov(new T.CylinderGeometry(r+.03,r+.03,.05,44),wk,X,h+.04,Z);add(G,new T.TorusGeometry(.07,.016,8,20),wk,0,.05,0);
      put(new T.SphereGeometry(.2,22,16).scale(1.2,.3,.9),M.duvet,X+.36,.05,Z+.42);block(X-r,X+.42,Z-r,Z+r,1);spot({n:'basket',room:'T',at:[X,.03,Z],face:-P2,pose:'squat',stand:[1.05,-3.4],out:[1.2,-3.4],y:.8,eye:1.04,see:.6,hop:.7,anim:o=>{G.position.y=h+.04+o*.4;G.position.x=X+o*.22;G.rotation.z=-o*.6}})}
    {const X=-6.3,Z=-1.78,w=.98,h=.9,c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#b98a58';x.fillRect(0,0,512,512);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${Math.random()<.5?'70,45,20':'235,200,150'},.12)`;x.fillRect(Math.random()*512,Math.random()*512,2+Math.random()*26,1)}x.fillStyle='rgba(214,190,150,.75)';x.fillRect(226,0,60,512);x.strokeStyle='#3a2512';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(70,420);x.lineTo(70,330);x.moveTo(48,354);x.lineTo(70,330);x.lineTo(92,354);x.moveTo(130,420);x.lineTo(130,330);x.moveTo(108,354);x.lineTo(130,330);x.lineTo(152,354);x.stroke();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;const cb=std({color:'#fff',map:t,roughness:.92,side:T.DoubleSide});
      open4(cb,X,Z,w,h,w,0,.016);const f=[-1,1].map(s=>{const G=mov(metreUV(new T.BoxGeometry(w/2,.012,w).translate(-s*w/4,0,0)),cb,X+s*w/2,h+.006,Z);return[G,s]});block(X-w/2,X+w/2,Z-w/2,Z+w/2,1);spot({n:'box',room:'H',at:[X,.03,Z],face:P2,pose:'squat',stand:[-5.2,-1.8],out:[-5.35,-1.8],y:.8,eye:1.02,see:.34,hop:.7,anim:o=>f.forEach(([G,s])=>G.rotation.z=-s*o*2.1)})}}
  // ---------- finish: lightmapped walls and floors in one atlas, the rest merged by material
  const AT=1024,PX=.031;let ax=1,ay=1,rh=0;const byM=new Map();
  const rr=walls.map(w=>({...w,W:Math.hypot(...w.u),Hh:Math.hypot(...w.v)}));rr.forEach(w=>{w.pw=Math.max(2,Math.ceil(w.W/PX)+1);w.ph=Math.max(2,Math.ceil(w.Hh/PX)+1);w.rot=w.ph>w.pw;if(w.rot)[w.pw,w.ph]=[w.ph,w.pw]});
  [...rr].sort((a,b)=>b.ph-a.ph).forEach(w=>{if(ax+w.pw+2>AT){ax=1;ay+=rh+2;rh=0}w.x=ax;w.y=ay;ax+=w.pw+2;rh=Math.max(rh,w.ph)});
  for(const w of rr){const o=V(...w.o),u=V(...w.u),v=V(...w.v),n=u.clone().cross(v).normalize(),P=[o,o.clone().add(u),o.clone().add(u).add(v),o.clone().add(v)],g=new T.BufferGeometry(),q=[0,1,2,0,2,3];
    g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(i=>P[i].toArray()),3));g.setAttribute('normal',new T.Float32BufferAttribute(q.flatMap(()=>n.toArray()),3));
    const s=w.s,uv=P.map(p=>Math.abs(n.y)>.5?[p.x*s,p.z*s]:Math.abs(n.x)>.5?[p.z*s,p.y*s]:[p.x*s,p.y*s]);g.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(i=>uv[i]),2));
    const a=(w.x+.5)/AT,b=(w.y+.5)/AT,c=(w.x+w.pw-.5)/AT,d=(w.y+w.ph-.5)/AT,l=w.rot?[[a,b],[a,d],[c,d],[c,b]]:[[a,b],[c,b],[c,d],[a,d]];g.setAttribute('uv1',new T.Float32BufferAttribute(q.flatMap(i=>l[i]),2));const L=byM.get(w.m)||[];L.push(g);byM.set(w.m,L)}
  const shell=[];for(const[m,L]of byM){const mm=tweak(m.clone(),1);mm.userData={alb:m.userData.alb};const q=new T.Mesh(mergeGeometries(L),mm);q.receiveShadow=true;q.castShadow=false;q.userData.shell=1;root.add(q);shell.push(q)}
  for(const[m,L]of lists){L.forEach(g=>g.attributes.uv||g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2)));const q=new T.Mesh(mergeGeometries(L),m);q.castShadow=m!==M.glow&&m!==M.shade;q.receiveShadow=true;if(m===M.glow||m===M.shade)q.userData.nobake=1;root.add(q)}
  root.updateMatrixWorld(true);
  return{root,col,lamps,spots,M,shell,wins,atlas:{n:AT,used:ay+rh,rects:rr.map(w=>({o:w.o,u:w.u,v:w.v,x:w.x,y:w.y,w:w.pw,h:w.ph,rot:w.rot?1:0}))},rooms}}
