// People: builds the family from the .bin files, and poses them.
import * as T from 'three';
export const fabrics={};
const small=matchMedia('(pointer:coarse)').matches;let hairTex,lashMat;
function strandTexture(){
  const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');
  for(let k=0;k<4;k++)for(let i=0;i<58;i++){
    const a=k*128+10+Math.random()*108,b=k*128+22+Math.random()*84,l=512*(.62+.38*Math.random()),g=120+Math.random()*135|0;
    x.strokeStyle=`rgb(${g},${g},${g})`;x.lineWidth=2.2+Math.random()*3;x.beginPath();x.moveTo(a,0);x.bezierCurveTo(a,l*.4,b,l*.6,b+(Math.random()-.5)*14,l);x.stroke()}
  // paint colour behind the strands so that the edges do not turn black
  const d=x.getImageData(0,0,512,512),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]<8)p[i]=p[i+1]=p[i+2]=150;x.putImageData(d,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.flipY=true;return t}
function eyeTexture(col){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),m=256;
  let g=x.createRadialGradient(m,m,60,m,m,256);g.addColorStop(0,'#ece5df');g.addColorStop(.5,'#ddd0c8');g.addColorStop(1,'#b98f86');x.fillStyle=g;x.fillRect(0,0,512,512);
  const R=68;x.save();x.beginPath();x.arc(m,m,R,0,7);x.clip();x.fillStyle=col;x.fillRect(0,0,512,512);
  for(let i=0;i<260;i++){const a=Math.random()*6.283,r=22+Math.random()*10,q=R-Math.random()*22;x.strokeStyle=Math.random()<.5?'rgba(255,240,200,.22)':'rgba(10,5,0,.25)';x.lineWidth=1.2;x.beginPath();x.moveTo(m+Math.cos(a)*r,m+Math.sin(a)*r);x.lineTo(m+Math.cos(a+.05)*q,m+Math.sin(a+.05)*q);x.stroke()}
  g=x.createRadialGradient(m,m,R*.7,m,m,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.75)');x.fillStyle=g;x.fillRect(0,0,512,512);x.restore();
  x.fillStyle='#050404';x.beginPath();x.arc(m,m,27,0,7);x.fill();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export async function loadPerson(name,get,tweak=m=>m){
  const b=await get('m/'+name+'.bin'),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
  const img=await createImageBitmap(new Blob([await get('m/'+name+'_skin.jpg')]),{imageOrientation:'flipY',...(small?{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'}:{})});
  const skin=new T.Texture(img);skin.flipY=false;skin.colorSpace=T.SRGBColorSpace;skin.generateMipmaps=true;skin.minFilter=T.LinearMipmapLinearFilter;skin.anisotropy=4;skin.needsUpdate=true;
  hairTex??=strandTexture();
  const bones=H.bones.map(q=>{const B=new T.Bone();B.name=q.n;return B});
  H.bones.forEach((q,i)=>{const p=q.p<0?[0,0,0]:H.bones[q.p].o;bones[i].position.set(q.o[0]-p[0],q.o[1]-p[1],q.o[2]-p[2]);if(q.p>=0)bones[q.p].add(bones[i])});
  const g=new T.Group();g.add(bones[0]);bones[0].updateMatrixWorld(true);const sk=new T.Skeleton(bones);
  const std=o=>tweak(new T.MeshStandardMaterial(o)),fab=(f,s)=>f?{normalMap:f.normalMap,normalScale:new T.Vector2(s,s)}:{};
  const mats={skin:std({map:skin,roughness:.52}),top:std({vertexColors:true,roughness:.95,side:T.DoubleSide,...fab(fabrics.top,1.2)}),legs:std({vertexColors:true,roughness:.9,side:T.DoubleSide,...fab(fabrics.legs,.8)}),shoe:std({vertexColors:true,roughness:.6}),eye:std({map:eyeTexture(H.eye),roughness:.06}),
    lash:lashMat??=std({color:'#120b08',side:T.DoubleSide,roughness:.8}),cap:std({vertexColors:true,roughness:.8}),hair:std({vertexColors:true,map:hairTex,alphaTest:.42,side:T.DoubleSide,roughness:.5})};
  const meshes=[];
  for(const p of H.parts){const G=new T.BufferGeometry(),A=(n,C,s,off,N)=>G.setAttribute(n,new T.BufferAttribute(new C(b,o+off,p.c*s),s,N));
    A('position',Float32Array,3,p.v);A('normal',Int8Array,3,p.nn,true);A('uv',Float32Array,2,p.u);A('skinIndex',Uint8Array,4,p.si);A('skinWeight',Uint8Array,4,p.sw,true);
    const c=new Float32Array(p.c*3),s=new Uint8Array(b,o+p.col,p.c*3);for(let i=0;i<c.length;i++)c[i]=Math.pow(s[i]/255,2.2);G.setAttribute('color',new T.BufferAttribute(c,3));
    G.setIndex(new T.BufferAttribute(new Uint16Array(b,o+p.I,p.i),1));
    const m=new T.SkinnedMesh(G,mats[p.n]);m.castShadow=p.n!='eye'&&p.n!='lash';m.receiveShadow=true;m.frustumCulled=false;m.name=p.n;g.add(m);m.bind(sk,new T.Matrix4());meshes.push(m)}
  const J={};bones.forEach(q=>J[q.name]=q);
  const P={name,group:g,J,meshes,rootY:H.bones[0].o[1],ankle:H.bones.find(q=>q.n=='footL').o[1],cur:{},want:{}};
  setPose(P,'stand',1);return P}
const sym=(o,k,x,y,z)=>{o[k+'L']=[x,y,z];o[k+'R']=[x,-y,-z]};
export const POSES={
  stand(o){sym(o,'arm',0,0,-.62);sym(o,'fore',-.12,0,-.1);sym(o,'fing',.15,0,-.35);sym(o,'thigh',0,0,-.03)},
  press(o){POSES.stand(o);sym(o,'arm',.34,0,-.68);sym(o,'fore',.28,0,-.04);o.head=[.12,.25,0];o.chest=[-.03,0,0]},
  squat(o){o.root=[.32,0,0];o.spine=[.32,0,0];o.chest=[.3,0,0];o.neck=[-.12,0,0];o.head=[-.22,0,0];sym(o,'thigh',-2.25,.1,.12);sym(o,'shin',2.42,0,0);sym(o,'foot',-.42,0,0);sym(o,'arm',-1.0,0,-.62);sym(o,'fore',-1.05,-.35,-.75);sym(o,'fing',.3,0,-.3)},
  sit(o){o.root=[-.12,0,0];o.spine=[.25,0,0];o.chest=[.3,0,0];o.neck=[.05,0,0];o.head=[-.2,0,0];sym(o,'thigh',-2.2,0,.02);sym(o,'shin',2.25,0,0);sym(o,'foot',-.0,0,0);sym(o,'arm',-.95,0,-.6);sym(o,'fore',-.8,-.4,-.7);sym(o,'fing',.4,0,-.3);o.seat=1},
  tuck(o){o.root=[1.12,0,0];o.spine=[.2,0,0];o.chest=[.15,0,0];o.neck=[-.35,0,0];o.head=[-.65,0,0];sym(o,'thigh',-2.3,.06,.08);sym(o,'shin',2.55,0,0);sym(o,'foot',.95,0,0);sym(o,'arm',-1.5,0,-.35);sym(o,'fore',-.75,-.3,-.6);sym(o,'fing',.2,0,-.2);o.kneel=1},
  prone(o){o.root=[1.5,0,0];o.spine=[-.06,0,0];o.chest=[-.12,0,0];o.neck=[-.3,0,0];o.head=[-.45,0,0];sym(o,'thigh',.0,0,.08);sym(o,'foot',.75,0,0);sym(o,'arm',-1.5,0,.25);sym(o,'fore',-.9,0,-1.2);o.lie=1},
  cheer(o){POSES.stand(o);sym(o,'arm',-.2,0,1.6);sym(o,'fore',-.3,0,.5);o.head=[-.1,0,0]},
  laugh(o){POSES.stand(o);o.spine=[.12,0,0];o.chest=[.1,0,0];o.head=[-.12,0,.08];sym(o,'arm',-.55,0,-.55);sym(o,'fore',-1.2,-.4,-.5);sym(o,'fing',.2,0,-.4)},
  look(o){POSES.stand(o);o.spine=[.25,0,0];o.chest=[.15,0,0];o.head=[-.1,.0,0];sym(o,'arm',-.3,0,-.5);sym(o,'fore',-.5,0,-.2)},
  cover(o){POSES.stand(o);sym(o,'arm',-1.35,0,-.55);sym(o,'fore',-1.35,-.55,-1.0);o.head=[.25,0,0]},
};
const cache={};
export function setPose(P,name,snap){const w=cache[name]??=(o=>(POSES[name](o),o))({});P.want=w;P.pose=name;if(snap){P.cur={};for(const k in P.J)P.cur[k]=[...(w[k]||[0,0,0])]}applyPose(P,0)}
const v=new T.Vector3();
export function applyPose(P,dt,walk=0,phase=0,look=0,t=0){
  const k=dt?1-Math.exp(-dt*9):0,c=P.cur;
  for(const n in P.J){const w=P.want[n]||[0,0,0],a=c[n]??=[0,0,0];for(let i=0;i<3;i++)a[i]+=(w[i]-a[i])*k;P.J[n].rotation.set(a[0],a[1],a[2])}
  const J=P.J;
  if(walk){const s=Math.sin(phase),q=Math.cos(phase),w=walk;
    J.thighL.rotation.x+=-s*.48*w;J.thighR.rotation.x+=s*.48*w;J.shinL.rotation.x+=(Math.max(0,q)*.95+.08)*w;J.shinR.rotation.x+=(Math.max(0,-q)*.95+.08)*w;
    J.footL.rotation.x+=(-.12+s*.18)*w;J.footR.rotation.x+=(-.12-s*.18)*w;J.armL.rotation.x+=s*.42*w;J.armR.rotation.x+=-s*.42*w;J.foreL.rotation.x-=.25*w;J.foreR.rotation.x-=.25*w;
    J.root.rotation.y+=s*.07*w;J.chest.rotation.y-=s*.13*w;J.root.rotation.z+=q*.025*w;J.spine.rotation.x+=.04*w}
  J.head.rotation.y+=look*.7;J.neck.rotation.y+=look*.3;
  const br=Math.sin(t*1.6);J.chest.rotation.x-=br*.012;J.armL.rotation.z+=br*.01;J.armR.rotation.z-=br*.01;
  // keep the feet (or the seat) on the floor
  J.root.position.y=P.rootY;J.root.updateMatrix();
  const inv=n=>{v.set(0,0,0);let q=J[n];while(q){v.applyMatrix4((q.updateMatrix(),q.matrix));if(q===J.root)break;q=q.parent}return v.y};
  if(P.want.lie)J.root.position.y=.15;
  else if(P.want.kneel)J.root.position.y+=.065-Math.min(inv('shinL'),inv('shinR'));
  else if(P.want.seat)J.root.position.y=.12+.03;
  else J.root.position.y+=P.ankle-Math.min(inv('footL'),inv('footR'));
}
