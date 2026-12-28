import * as T from 'three';
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hash=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return lerp(lerp(hash(a,b),hash(a+1,b),p),lerp(hash(a,b+1),hash(a+1,b+1),p),q)};
const fbm=(x,y,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y);t+=a;a*=.5;x=x*2.03+17;y=y*2.03+9}return s/t};
// ---- the circuit
export const HW=8;
export const TK=(()=>{try{return localStorage.getItem('cr_track')=='1'?1:0}catch{return 0}})();
const PT=TK?[[-202,-90,6],[-198,60,6],[-205,190,7],[-185,300,9],[-235,395,12],[-330,400,14],[-385,320,13],[-340,235,11],[-335,150,10],[-400,80,9],[-435,-20,9],[-390,-110,10],[-330,-170,11],[-345,-260,12],[-400,-340,12],[-370,-430,11],[-280,-440,10],[-215,-385,8],[-198,-230,6]]:[[-202,-90,6],[-198,60,6],[-205,190,7],[-172,305,9],[-75,362,12],[40,322,16],[92,215,20],[178,142,24],[285,172,27],[372,95,28],[352,-35,25],[238,-88,21],[160,-168,18],[186,-285,15],[108,-385,12],[-35,-398,9],[-150,-345,7],[-198,-230,6]];
export const TRACK=(()=>{const c=new T.CatmullRomCurve3(PT.map(p=>new T.Vector3(p[0],p[2],p[1])),true,'centripetal');c.arcLengthDivisions=3000;const N=900,p=c.getSpacedPoints(N),L=c.getLength(),ds=L/N,X=[],Y=[],Z=[],TX=[],TZ=[],K=[],V=[];
 for(let i=0;i<N;i++){const a=p[(i+N-1)%N],b=p[(i+1)%N],x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z);X.push(p[i].x);Y.push(p[i].y);Z.push(p[i].z);TX.push(x/l);TZ.push(z/l)}
 const k0=[];for(let i=0;i<N;i++){const a=(i+N-2)%N,b=(i+2)%N;k0.push((TX[a]*TZ[b]-TZ[a]*TX[b])/(4*ds))}
 for(let i=0;i<N;i++){let s=0;for(let j=-4;j<=4;j++)s+=k0[(i+j+N)%N];K.push(s/9)}
 for(let i=0;i<N;i++)V.push(Math.min(77,Math.sqrt(38/Math.max(1e-4,Math.abs(K[i])))));
 for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const n=V[(i+1)%N];V[i]=Math.min(V[i],Math.sqrt(n*n+2*24*ds))}
 const cx=(Math.min(...X)+Math.max(...X))/2,cz=(Math.min(...Z)+Math.max(...Z))/2,ms=Math.min(210/(Math.max(...X)-Math.min(...X)),250/(Math.max(...Z)-Math.min(...Z)));
 return{N,L,ds,X,Y,Z,TX,TZ,K,V,cx,cz,ms}})();
const P=TRACK,near=(x,z)=>{let b=0,d=1e12;for(let i=0;i<P.N;i+=3){const q=(x-P.X[i])**2+(z-P.Z[i])**2;if(q<d){d=q;b=i}}return[Math.sqrt(d),b]};
const coast=z=>-256+14*Math.sin(z*.012)+7*Math.sin(z*.031+1);
function height(x,z,far){const d=x-coast(z);let h=d<0?Math.max(-14,d*.3):Math.min(d*.22,4);
 const inl=smooth(25,190,d);h+=inl*(3+fbm(x/165+3,z/165)*30);
 const r=Math.hypot(x-60,z),m=smooth(430,1500,r)*smooth(120,700,d);let rg=1-Math.abs(2*fbm(x/620+5,z/620+2,5)-1);h+=m*(rg*rg*520+fbm(x/120,z/120,3)*40-60)+smooth(400,700,r)*inl*14;
 if(!far||r<620){const[q,i]=near(x,z);if(q<100){const y=P.Y[i]-.55,w=1-smooth(27,h<y?62:96,q);h=lerp(h,y,w)}}return h}
export function buildWorld(scene,tx){
 const add=(m,s=1,r=1)=>{m.castShadow=!!s;m.receiveShadow=!!r;scene.add(m);return m};
 const std=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
 const ct=(c,s=1,rep=1)=>{const t=new T.CanvasTexture(c);if(s)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 scene.fog=new T.FogExp2(0xc3d2e2,.00042);
 // sky
 tx.sky.minFilter=T.LinearFilter;tx.sky.generateMipmaps=false;tx.sky.wrapS=T.RepeatWrapping;
 const sky=new T.Mesh(new T.SphereGeometry(5000,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{m:{value:tx.sky}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying vec3 d;void main(){vec3 n=normalize(d);float u=atan(n.z,n.x)*.15915494+.5,v=asin(clamp(n.y,-1.,1.))*.31830989+.5;gl_FragColor=vec4(texture2D(m,vec2(u,clamp((v-.4629)/.5371,.002,.998))).rgb,1.);}'}));sky.renderOrder=-1;sky.frustumCulled=false;scene.add(sky);
 const sd=new T.Vector3(-.86,.5,-.31).normalize(),sun=new T.DirectionalLight(0xffdcb0,3.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-46;sc.right=sc.top=46;sc.near=10;sc.far=330;sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
 // ground
 const gm=std(0xffffff,0,.95,{map:tx.grass,envMapIntensity:.75});gm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp;varying vec3 wn;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;wn=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp;varying vec3 wn;').replace('#include <map_fragment>',`
  vec3 a=texture2D(map,wp.xz*.19).rgb,b=texture2D(map,mat2(.8,-.6,.6,.8)*wp.xz*.031).rgb,c3=texture2D(map,wp.zx*.0043).rgb;
  float la=dot(a,vec3(.33)),lb=dot(b,vec3(.33)),lc=dot(c3,vec3(.33));float dist=length(wp-cameraPosition);
  vec3 g=mix(a,b,clamp(dist/140.,.25,.8));float lum=dot(g,vec3(.3,.6,.1));g=mix(vec3(lum),g,.7)*vec3(1.12,1.,.95);
  float dry=smoothstep(.055,.125,lb*.45+lc*.55+(wp.y-14.)*.0012);g=mix(g,lum*vec3(2.1,1.62,.86),dry*.34);g*=.75+lc*2.6;
  float det=.72+la*2.6;vec3 sand=vec3(.60,.47,.31)*det*(.85+lb*1.2);vec3 rock=mix(vec3(.12,.11,.1),vec3(.25,.225,.2),lb*6.)*det;
  float sl=1.-normalize(wn).y;g=mix(g,rock,smoothstep(.16,.36,sl+lb*.35));g=mix(g,rock*1.15,smoothstep(190.,380.,wp.y+lb*500.)*.8);
  g=mix(sand,g,smoothstep(2.1,3.7,wp.y+(la+lb)*3.-.6));g*=mix(.5,1.,smoothstep(-.1,.9,wp.y));
  diffuseColor.rgb*=g;`)};
 const grid=(x0,x1,z0,z1,st,far)=>{const nx=Math.round((x1-x0)/st),nz=Math.round((z1-z0)/st),g=new T.PlaneGeometry(x1-x0,z1-z0,nx,nz);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let h=height(x,z,far);if(far&&x>-440&&x<560&&z>-560&&z<520)h-=30;p.setY(i,h)}g.computeVertexNormals();return add(new T.Mesh(g,gm),0,!far)};
 grid(-500,620,-620,580,7,0);grid(-600,3900,-3500,3500,62,1);
 // sea
 tx.wn.repeat.set(420,420);const sea=new T.Mesh(new T.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x07303f,roughness:.13,metalness:.05,normalMap:tx.wn,normalScale:new T.Vector2(.55,.55),envMapIntensity:1.25}));sea.receiveShadow=true;
 sea.material.onBeforeCompile=s=>{s.uniforms.tm=sea.tm={value:0};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wp;uniform float tm;').replace('#include <map_fragment>',`float cx=-256.+14.*sin(wp.z*.012)+7.*sin(wp.z*.031+1.);float dd=cx-wp.x;diffuseColor.rgb=mix(vec3(.06,.33,.33),diffuseColor.rgb,smoothstep(0.,70.,dd));
  float n=texture2D(normalMap,wp.xz*.03+tm*.01).r;float w=fract(dd*.045+tm*.07+n*.25);float f=smoothstep(.82,.98,w)*smoothstep(46.,4.,dd)*step(-6.,dd)*smoothstep(.3,.62,texture2D(normalMap,wp.xz*.11).g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85),f);`)
  .replace('#include <normal_fragment_maps>',`vec3 n1=texture2D(normalMap,wp.xz*.045+tm*vec2(.012,.006)).xyz,n2=texture2D(normalMap,wp.zx*.013-tm*vec2(.004,.007)).xyz;vec3 q=(n1+n2)-1.;float fl=1./(1.+length(wp-cameraPosition)*.004);normal=normalize((viewMatrix*vec4(normalize(vec3(q.x*.5*fl,1.,q.y*.5*fl)),0.)).xyz);`)};scene.add(sea);
 // ribbons along the circuit
 const ribbon=(prof,i0,i1,vs,mat,uv)=>{const n=i1-i0,w=prof.length,p=[],u=[],ix=[];for(let k=0;k<=n;k++){const i=((i0+k)%P.N+P.N)%P.N;for(let j=0;j<w;j++){const[l,y]=prof[j];p.push(P.X[i]-P.TZ[i]*l,P.Y[i]+y,P.Z[i]+P.TX[i]*l);u.push(uv?uv[j]:j/(w-1),(i0+k)*P.ds/vs)}}for(let k=0;k<n;k++)for(let j=0;j<w-1;j++){const a=k*w+j,b=a+1,c=a+w,d=c+1;ix.push(a,b,c,b,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return new T.Mesh(g,mat)};
 const rc=cv(1024,1024,(g,w,h)=>{g.fillStyle='#4a4b4d';g.fillRect(0,0,w,h);const im=g.getImageData(0,0,w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=(Math.random()-.5)*34+(Math.random()>.985?28:0)+(vn(x/90,(y%1024)/90)-.5)*14;const q=x/w,b=-13*(Math.exp(-(((q-.3)/.075)**2))+Math.exp(-(((q-.7)/.075)**2)));for(let k=0;k<3;k++)d[i+k]+=n+b-(k==2?-1:0)}g.putImageData(im,0,0);
  g.strokeStyle='#26272966';for(let c=0;c<9;c++){let x=Math.random()*w,y=Math.random()*h;g.lineWidth=1+Math.random()*1.6;g.beginPath();g.moveTo(x,y);for(let k=0;k<26;k++){x+=(Math.random()-.5)*22;y+=Math.random()*14;g.lineTo(x,y)}g.stroke()}
  g.fillStyle='#e2e2de';for(const x of[30,w-42]){for(let y=0;y<h;y+=2){g.globalAlpha=.7+Math.random()*.25;g.fillRect(x,y,12,2)}}for(let y=0;y<h/2;y+=2){g.globalAlpha=.55+Math.random()*.25;g.fillRect(w/2-4,y,8,2)}g.globalAlpha=1});
 const nc=cv(256,256,(g,w,h)=>{const H=new Float32Array(w*h).map(()=>Math.random()),im=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const at=(a,b)=>H[((b+h)%h)*w+(a+w)%w],i=(y*w+x)*4;im.data[i]=128+(at(x-1,y)-at(x+1,y))*70;im.data[i+1]=128+(at(x,y-1)-at(x,y+1))*70;im.data[i+2]=235;im.data[i+3]=255}g.putImageData(im,0,0)});
 const nt=ct(nc,0);nt.repeat.set(5,5);const road=std(0xffffff,0,.78,{map:ct(rc),normalMap:nt,normalScale:new T.Vector2(.5,.5),envMapIntensity:.85});
 add(ribbon([[-HW,0],[-4,.045],[0,.06],[4,.045],[HW,0]].map(p=>[p[0],p[1]*.6]),0,P.N,16,road),0);
 add(ribbon([[HW-.05,-.02],[11,-.06],[15,-.12],[21,-.4],[27,-1.1]],0,P.N,16,gm),0);add(ribbon([[-27,-1.1],[-21,-.4],[-15,-.12],[-11,-.06],[-HW+.05,-.02]],0,P.N,16,gm),0);
 const cc=cv(32,256,(g,w,h)=>{g.fillStyle='#c22018';g.fillRect(0,0,w,h);g.fillStyle='#ecebe6';g.fillRect(0,0,w,h/2);for(let i=0;i<500;i++){g.fillStyle=`rgba(20,20,20,${Math.random()*.16})`;g.fillRect(Math.random()*w,Math.random()*h,3,7)}});const curb=std(0xffffff,0,.6,{map:ct(cc)});
 for(let i=0,s=-1;i<=P.N;i++){const on=i<P.N&&Math.abs(P.K[i])>.0062;if(on&&s<0)s=i;if(!on&&s>=0){if(i-s>5)for(const q of[-1,1]){const pr=[[HW-.05,.01],[HW+.3,.07],[HW+1.05,.06],[HW+1.25,-.06]].map(p=>[p[0]*q,p[1]]);if(q<0)pr.reverse();add(ribbon(pr,s-3,i+3,3,curb),0)}s=-1}}
 // steel barriers
 const steel=std(0xaab0b4,.9,.42,{side:T.DoubleSide,normalMap:nt,normalScale:new T.Vector2(.06,.06)}),BL=14.3;
 for(const q of[-1,1]){for(const y0 of[.42,.8])add(ribbon([[0,-.16],[.07,-.12],[.07,-.05],[0,0],[.07,.05],[.07,.12],[0,.16]].map(([l,y])=>[q*(BL-l),y0+y-.08]),0,P.N,2,steel))}
 const D=new T.Object3D(),post=new T.InstancedMesh(new T.BoxGeometry(.12,1.25,.16),std(0x7d8488,.8,.5),P.N);{let k=0;for(let i=0;i<P.N;i+=2)for(const q of[-1,1]){const l=q*(BL+.12);D.position.set(P.X[i]-P.TZ[i]*l,P.Y[i]+.38,P.Z[i]+P.TX[i]*l);D.rotation.y=Math.atan2(P.TX[i],P.TZ[i]);D.updateMatrix();if(k<P.N)post.setMatrixAt(k++,D.matrix)}post.count=k}post.frustumCulled=false;add(post);
 // boards
 const bc=cv(2048,128,(g,w,h)=>{[['#ff5a1f','#fff','COAST RACERS'],['#fff','#0d1b26','ALBERT GAMES'],['#0d1b26','#38d5ff','TURBO'],['#fff','#d01212','COAST RACERS']].forEach(([b,f,s],i)=>{g.fillStyle=b;g.fillRect(i*512,0,512,h);g.fillStyle=f;g.font='italic 900 66px Saira,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s,i*512+256,h/2+4,470)})});
 const bm=std(0xffffff,0,.5,{side:T.DoubleSide});const boards=(a,b,q)=>{const m=bm.clone();m.map=ct(bc);const r=ribbon([[q*15.2,.1],[q*15.2,1.25]],a,b,1,m);const u=r.geometry.attributes.uv;for(let i=0;i<u.count;i++){const v=u.getY(i),y=u.getX(i);u.setXY(i,(q<0?1:-1)*v/24*(q<0?-1:-1)*(q<0?-1:1),y)}add(r)};
 boards(8,78,1);boards(-70,-12,1);boards(12,70,-1);for(const[a,b,q]of[[190,232,1],[330,372,-1],[470,512,1],[640,690,1]])boards(a,b,q);
 // start line and gantry
 const lay=(s,l,y)=>{const i=((Math.round(s/P.ds)%P.N)+P.N)%P.N;D.scale.set(1,1,1);D.position.set(P.X[i]-P.TZ[i]*l,P.Y[i]+y,P.Z[i]+P.TX[i]*l);D.rotation.set(0,Math.atan2(P.TX[i],P.TZ[i]),0);D.updateMatrix();return D};
 const chk=cv(256,32,(g)=>{for(let x=0;x<32;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?'#e9e9e6':'#17181a';g.fillRect(x*8,y*8,8,8)}});
 const line=new T.Mesh(new T.PlaneGeometry(15.4,2).rotateX(-Math.PI/2),std(0xffffff,0,.7,{map:ct(chk),polygonOffset:true,polygonOffsetFactor:-2}));line.applyMatrix4(lay(0,0,.045).matrix);add(line,0);
 for(let k=0;k<6;k++){const b=new T.Mesh(new T.PlaneGeometry(3,.18).rotateX(-Math.PI/2),std(0xe4e4e0,0,.7,{polygonOffset:true,polygonOffsetFactor:-2}));b.applyMatrix4(lay(-6.3-k*7,k%2?3.2:-3.2,.045).matrix);add(b,0)}
 const gt=new T.Group(),tr=std(0x2a2e33,.7,.4),bar=(w,h,d,x,y,z,m=tr)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;gt.add(b);return b};
 for(const x of[-11.6,11.6]){for(const a of[-.5,.5])for(const b of[-.5,.5])bar(.12,8,.12,x+a,4,b);for(let y=0;y<8;y++){const e=bar(.06,1.4,.06,x,y+.5,.5);e.rotation.z=y%2?.78:-.78;const f=bar(.06,1.4,.06,x+.5,y+.5,0);f.rotation.x=y%2?.78:-.78}bar(1.8,.5,1.8,x,.1,0,std(0x9a9a96,0,.9))}
 for(const y of[7.1,8.4])for(const z of[-.5,.5])bar(24.2,.12,.12,0,y,z);for(let i=0;i<18;i++){const e=bar(.06,1.75,.06,-11.3+i*1.33,7.75,.5);e.rotation.z=i%2?.75:-.75}
 const sg=cv(1024,96,(g,w,h)=>{g.fillStyle='#ff5a1f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 900 74px Saira,Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('COAST RACERS',w/2,h/2+4);for(let x=0;x<8;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?'#fff':'#111';g.fillRect(x*24,y*24,24,24);g.fillRect(w-192+x*24,y*24,24,24)}});
 for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(17,1.6),std(0xffffff,0,.5,{map:ct(sg)}));p.position.set(0,7.75,s*.62);if(s<0)p.rotation.y=Math.PI;gt.add(p)}
 gt.applyMatrix4(lay(2,0,0).matrix);scene.add(gt);
 // grandstand + crowd on the land side
 const st=new T.Group(),con=std(0xb9b6ae,0,.9),roofM=std(0xf1f1ee,.1,.5,{side:T.DoubleSide}),LN=84;const sb=(w,h,d,x,y,z,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;st.add(b)};
 for(let r=0;r<9;r++)sb(.95,.55+r*.55+1,LN,r*.95,(.55+r*.55+1)/2-1,0,r%2?con:std(0x2c6fa8,0,.7));for(let z=-LN/2;z<=LN/2;z+=12){sb(.28,9.4,.28,8.4,4.2,z,tr)}
 {const r=new T.Mesh(new T.BoxGeometry(11,.18,LN+3),roofM);r.position.set(4.2,8.9,0);r.rotation.z=.09;r.castShadow=true;st.add(r)}
 const pg=(()=>{const b=new T.CylinderGeometry(.17,.21,.72,7),h=new T.SphereGeometry(.125,7,6);h.translate(0,.52,0);const p=[],n=[],c=[],ix=[];let o=0;for(const[g,q]of[[b,0],[h,1]]){for(let i=0;i<g.attributes.position.count;i++){p.push(...[0,1,2].map(k=>g.attributes.position.array[i*3+k]));n.push(...[0,1,2].map(k=>g.attributes.normal.array[i*3+k]));c.push(q?1.25:1,q?.85:1,q?.62:1)}for(const i of g.index.array)ix.push(i+o);o+=g.attributes.position.count}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g})();
 const crowd=new T.InstancedMesh(pg,std(0xffffff,0,.85,{vertexColors:true}),1000),C=new T.Color(),cp=[];for(let i=0;i<1000;i++){const r=Math.floor(rnd()*9),z=(Math.floor(rnd()*(LN/.62))*.62-LN/2);cp.push([r*.95+rnd()*.15,.55+r*.55+.36,z,rnd()*6]);D.position.set(...cp[i]);D.rotation.set(0,rnd()*6,0);D.scale.setScalar(.9+rnd()*.2);D.updateMatrix();crowd.setMatrixAt(i,D.matrix);C.set(['#d8d8d8','#c23a2c','#2f5fa8','#e0b34a','#3a3f45','#7fa7c9','#e9e4d8','#4c7a4e'][Math.floor(rnd()*8)]);crowd.setColorAt(i,C)}st.add(crowd);
 {const s=30,i=Math.round(s/P.ds),l=-19;st.position.set(P.X[i]-P.TZ[i]*l,P.Y[i]-.4,P.Z[i]+P.TX[i]*l);st.rotation.y=Math.atan2(P.TX[i],P.TZ[i]);scene.add(st)}
 const inStand=(x,z)=>x>-196&&x<-164&&z>-125&&z<10;
 // white houses
 const wc=cv(256,256,(g,w,h)=>{g.fillStyle='#efe9dd';g.fillRect(0,0,w,h);for(let i=0;i<1500;i++){g.fillStyle=`rgba(120,105,85,${Math.random()*.05})`;g.fillRect(Math.random()*w,Math.random()*h,6,16)}for(const x of[34,106,178])for(const y of[34,148]){g.fillStyle='#c9c0b0';g.fillRect(x-6,y-6,56,78);g.fillStyle='#24343f';g.fillRect(x,y,44,64);g.fillStyle='#6f8fa3';g.fillRect(x+3,y+3,17,58);g.fillStyle='#3f6d7a';g.fillRect(x-16,y-2,14,68);g.fillRect(x+46,y-2,14,68)}}),wm=std(0xffffff,0,.9,{map:ct(wc)}),rf=std(0xb5623c,0,.85),hs=[];
 for(let t=0;t<600&&hs.length<26;t++){const x=TK?-150+rnd()*300:-150+rnd()*640,z=-520+rnd()*980,[d]=near(x,z);if(d<34||d>120||hs.some(h=>Math.hypot(h[0]-x,h[1]-z)<24))continue;const w=9+rnd()*7,l=9+rnd()*6,h=rnd()<.5?6.4:3.6+rnd(),y=height(x,z);hs.push([x,z]);const g=new T.Group(),b=new T.BoxGeometry(w,h+3,l);const u=b.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,(u.getY(i)*(h+3)-3)/6.4);const m=new T.Mesh(b,[wm,wm,rf,rf,wm,wm]);m.position.y=(h-3)/2;const s=new T.Shape([new T.Vector2(-w/2-.5,0),new T.Vector2(w/2+.5,0),new T.Vector2(0,w*.22)]),e=new T.ExtrudeGeometry(s,{depth:l+1,bevelEnabled:false});e.translate(0,h,-l/2-.5);const r=new T.Mesh(e,rf);m.castShadow=r.castShadow=m.receiveShadow=true;g.add(m,r);g.position.set(x,y,z);g.rotation.y=rnd()*6;scene.add(g)}
 // trees
 const tm=std(0xffffff,0,.9,{map:tx.trees,alphaTest:.42,side:T.DoubleSide,envMapIntensity:1.05});tm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
 const spots=[[],[],[],[]];
 for(let t=0;t<9000;t++){const x=TK?-480+rnd()*700:-235+rnd()*830,z=-600+rnd()*1160,[d]=near(x,z);if(d<18.5||inStand(x,z)||hs.some(h=>Math.hypot(h[0]-x,h[1]-z)<10))continue;const g=fbm(x/60+9,z/60,3);let k=rnd()<.42?3:g>.52?0:g>.42?1:rnd()<.5?2:3;const c=x-coast(z);if(c<14&&!(TK&&d<62&&height(x,z)>3.4))continue;if(c<48&&k!=3)k=0;if(d>45&&rnd()>.55)continue;if(k!=3&&d<22)continue;if(spots[k].length<[330,260,150,620][k]&&(g>.4||rnd()<.3||k==3))spots[k].push([x,z])}
 for(let i=0;i<P.N;i+=9){const l=23.5,x=P.X[i]+P.TZ[i]*-l,z=P.Z[i]+P.TX[i]*l;if(near(x,z)[0]>22&&i>250&&i<520)spots[2].push([x,z])}
 const SZ=[[13,12],[13,12],[11,12],[5,4.6]];spots.forEach((a,k)=>{const g=new T.BufferGeometry(),p=[],n=[],u=[],ix=[];[0,Math.PI/2].forEach((r,j)=>{const c=Math.cos(r)/2,s=Math.sin(r)/2;for(const[e,y]of[[-1,0],[1,0],[1,1],[-1,1]]){p.push(c*e,y,s*e);const N=new T.Vector3(c*e*1.1,.75+y*.5,s*e*1.1).normalize();n.push(N.x,N.y,N.z);u.push((k+(e+1)/2*.984+.008)/4,y*.985+.006)}const o=j*4;ix.push(o,o+1,o+2,o,o+2,o+3)});g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);
  const m=new T.InstancedMesh(g,tm,a.length);a.forEach(([x,z],i)=>{const s=.75+rnd()*.6;D.position.set(x,height(x,z)-.15,z);D.rotation.set(0,rnd()*6,0);D.scale.set(SZ[k][0]*s*(rnd()<.5?-1:1),SZ[k][1]*s,SZ[k][0]*s);D.updateMatrix();m.setMatrixAt(i,D.matrix);C.setHSL(.12+rnd()*.05,.25,.42+rnd()*.13).multiplyScalar(2);m.setColorAt(i,C)});m.frustumCulled=false;add(m)});
 const lm=std(0x3b4248,.8,.4);
 // ---- time of day and weather
 const LT={sunset:0,night:0,rain:0},lampH=[],TM=[
  {sky:[1,1,1],top:[1,1,1],sd:[-.86,.5,-.31],sun:0xffdcb0,si:3.3,env:1,fog:0xc3d2e2,fd:.00042,ex:.86,st:0,wet:0,hl:0},
  {sky:[1.12,.66,.46],top:[.5,.42,.72],sd:[-.95,.2,-.24],sun:0xff9a52,si:3.1,env:.62,fog:0xd99a7c,fd:.00062,ex:.94,st:.12,wet:0,hl:.35},
  {sky:[.05,.075,.16],top:[.022,.035,.09],sd:[-.6,.7,-.38],sun:0x86a8ff,si:.55,env:.13,fog:0x0d1526,fd:.0009,ex:1.12,st:1,wet:0,hl:1},
  {sky:[.42,.46,.5],top:[.34,.38,.43],sd:[-.5,.85,-.2],sun:0xc4d2de,si:.85,env:.5,fog:0x7e8a92,fd:.0021,ex:.95,st:0,wet:1,hl:.6}];
 const U=sky.material.uniforms;Object.assign(U,{a:{value:new T.Vector3(1,1,1)},b:{value:new T.Vector3(1,1,1)},st:{value:0},mo:{value:new T.Vector3(-.6,.42,.68).normalize()},fl:{value:0},sd:{value:sd.clone()},ck:{value:0},tt:{value:0}});
 sky.material.fragmentShader=`uniform sampler2D m;uniform vec3 a,b,mo,sd;uniform float st,fl,ck,tt;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 n=normalize(d);float u=atan(n.z,n.x)*.15915494+.5,v=asin(clamp(n.y,-1.,1.))*.31830989+.5;vec3 c=texture2D(m,vec2(u,clamp((v-.4629)/.5371,.002,.998))).rgb;c*=mix(a,b,smoothstep(0.,.55,n.y));
 if(ck>1.5&&ck<2.5){c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.3);vec2 q=n.xz/(n.y+.3)*70.;float r=h(floor(q));c+=step(.972,r)*smoothstep(.32,.0,length(fract(q)-.5))*(.5+.5*sin(tt*2.+r*80.))*smoothstep(.02,.2,n.y)*.9;float s=dot(n,mo);c=mix(c,vec3(.93,.95,1.)*(.82+.18*n2(n.xy*90.)),smoothstep(.99945,.99955,s));c+=vec3(.35,.45,.7)*pow(max(s,0.),260.)*.6;}
 if(ck>.5&&ck<1.5){float s=max(dot(n,normalize(sd)),0.);c+=vec3(1.,.5,.2)*(pow(s,6.)*.35+pow(s,60.)*.7);}
 if(ck>2.5){float f=n2(n.xz/(n.y+.18)*2.2+tt*.03)*.6+n2(n.xz/(n.y+.18)*5.+tt*.05)*.4;c=mix(vec3(.34,.38,.42),vec3(.62,.66,.7),f)*mix(1.05,.72,n.y);}
 gl_FragColor=vec4(c+fl*vec3(.6,.68,.8),1.);}`;
 const headM=std(0x222428,.4,.4,{emissive:0xffd9a0,emissiveIntensity:0}),gT=(()=>{const c=cv(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffe9c0');r.addColorStop(.3,'#ffcf8a66');r.addColorStop(1,'#ffb05000');g.fillStyle=r;g.fillRect(0,0,64,64)});return ct(c)})(),gM=new T.SpriteMaterial({map:gT,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:false}),pM=new T.MeshBasicMaterial({map:gT,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0,fog:true,polygonOffset:true,polygonOffsetFactor:-3});
 {const poleG=new T.CylinderGeometry(.07,.12,8,8),armG=new T.CylinderGeometry(.045,.045,3.4,6),hG=new T.BoxGeometry(1,.12,.34);for(let i=6;i<P.N;i+=16){const q=(i/16|0)%2?1:-1,l=q*16.2,g=new T.Group(),a=new T.Mesh(poleG,lm);a.position.y=4;const b=new T.Mesh(armG,lm);b.rotation.z=Math.PI/2;b.position.set(q*1.5,7.95,0);const h=new T.Mesh(hG,headM);h.position.set(q*3,7.9,0);a.castShadow=true;g.add(a,b,h);const s=new T.Sprite(gM);s.scale.set(3.4,3.4,1);s.position.set(q*3,7.8,0);g.add(s);g.position.set(P.X[i]-P.TZ[i]*l,P.Y[i]-.3,P.Z[i]+P.TX[i]*l);g.rotation.y=Math.atan2(P.TX[i],P.TZ[i]);scene.add(g);const gl=q*11.4,pl=new T.Mesh(new T.PlaneGeometry(17,21).rotateX(-Math.PI/2),pM);pl.position.set(P.X[i]-P.TZ[i]*q*7.5,P.Y[i]+.07,P.Z[i]+P.TX[i]*q*7.5);pl.rotation.y=Math.atan2(P.TX[i],P.TZ[i]);pl.renderOrder=1;scene.add(pl);lampH.push([P.X[i]-P.TZ[i]*q*10,P.Y[i]+7,P.Z[i]+P.TX[i]*q*10])}}
 const pts=[0,1].map(()=>{const l=new T.PointLight(0xffcf90,0,46,1.7);scene.add(l);return l});
 const hlS=new T.SpotLight(0xe8f0ff,0,170,.42,.8,.5);scene.add(hlS,hlS.target);
 const rn=new T.LineSegments((()=>{const g=new T.BufferGeometry(),p=[];for(let i=0;i<1300;i++){const x=Math.random()*50-25,y=Math.random()*22,z=Math.random()*50-25;p.push(x,y,z,x,y+.75,z)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g})(),new T.LineBasicMaterial({color:0xcfdde8,transparent:true,opacity:.3,fog:false}));rn.frustumCulled=false;rn.visible=false;scene.add(rn);
 const MS=new Map();let cur=0,bolt=0,bt=6;
 const time=k=>{cur=k;const q=TM[k];sd.set(...q.sd).normalize();sun.color.set(q.sun);sun.intensity=q.si;scene.fog.color.set(q.fog);scene.fog.density=q.fd;U.a.value.set(...q.sky);U.b.value.set(...q.top);U.sd.value.copy(sd);U.ck.value=k;U.st.value=q.st;headM.emissiveIntensity=q.hl>.3?6*q.hl+1:0;gM.opacity=q.hl*.8;pM.opacity=q.hl*.34;rn.visible=!!q.wet;road.roughness=q.wet?.2:.78;road.color.set(q.wet?0x8c9298:0xffffff);road.normalScale.setScalar(q.wet?.12:.5);
  scene.traverse(o=>{for(const m of o.material?[].concat(o.material):[])if('envMapIntensity'in m){if(!MS.has(m))MS.set(m,m.envMapIntensity);m.envMapIntensity=MS.get(m)*q.env*(q.wet&&m===road?1.15:1)}});ret.ex=q.ex;ret.wet=q.wet;ret.hl=q.hl;ret.env=q.env};
 const more=(dt,t,cp0,car)=>{U.tt.value=t;const q=TM[cur];if(car){const a=car.rotation.y;hlS.position.set(car.position.x+Math.sin(a)*1.6,car.position.y+.75,car.position.z+Math.cos(a)*1.6);hlS.target.position.set(car.position.x+Math.sin(a)*24,car.position.y-.6,car.position.z+Math.cos(a)*24);hlS.intensity=q.hl*q.hl*(q.wet?110:135)}else hlS.intensity=0;
  if(q.hl>.3){const n=lampH.map(l=>[(l[0]-cp0.x)**2+(l[2]-cp0.z)**2,l]).sort((a,b)=>a[0]-b[0]);pts.forEach((p,i)=>{p.position.set(...n[i][1]);p.intensity=q.hl*260*Math.min(1,Math.max(0,2-n[i][0]/1100))})}else for(const p of pts)p.intensity=0;
  if(q.wet){rn.position.set(cp0.x,cp0.y-9+((-t*26)%6),cp0.z);if((bt-=dt)<0){bt=7+Math.random()*12;bolt=1;ret.thunder&&ret.thunder()}}bolt=Math.max(0,bolt-dt*2);U.fl.value=bolt*(Math.sin(t*50)>-.3?1:.3)*.6;if(q.wet)sun.intensity=q.si+bolt*3};
 const sn=new T.Vector3();let f=0;
 const ret={time,more,low(){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null},
 update(dt,t,look,cp0){if(sea.tm)sea.tm.value=t;sky.position.copy(cp0);sn.copy(look).sub(cp0).setY(0).normalize().multiplyScalar(20).add(look);const q=92/2048*2;sn.x=Math.round(sn.x/q)*q;sn.y=Math.round(sn.y/q)*q;sn.z=Math.round(sn.z/q)*q;sun.target.position.copy(sn);sun.position.copy(sn).addScaledVector(sd,170);
  if(++f%3==0&&cp0.distanceTo(st.position)<150){for(let i=f/3%5|0;i<1000;i+=5){const p=cp[i];D.position.set(p[0],p[1]+Math.max(0,Math.sin(t*6+p[3]))*.16,p[2]);D.rotation.set(0,p[3],0);D.scale.setScalar(1);D.updateMatrix();crowd.setMatrixAt(i,D.matrix)}crowd.instanceMatrix.needsUpdate=true}}};return ret}
