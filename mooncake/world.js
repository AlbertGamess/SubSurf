// The Moon, the heroes, the monster, the cake and the dice. Exposes window.W for game.js.
window.W=(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),{sin,cos,abs,max,min,PI,floor,hypot,exp}=Math;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const hs=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const no=(x,y)=>{const a=floor(x),b=floor(y),u=sm(0,1,x-a),v=sm(0,1,y-b);return mix(mix(hs(a,b),hs(a+1,b),u),mix(hs(a,b+1),hs(a+1,b+1),u),v)};
const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*no(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};

const canvas=document.getElementById('c'),R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.autoClear=false;
const S=new T.Scene();S.background=new T.Color(0x000003);
const cam=new T.PerspectiveCamera(46,1,.1,900);
const sun=new T.DirectionalLight(0xfff3e0,4.6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:10,far:170});sun.shadow.bias=-.0005;sun.shadow.normalBias=.05;
S.add(sun,sun.target,new T.HemisphereLight(0x7f9fd8,0x54504a,.42));

// ---------- ground
const CR=[];for(let i=0;i<120;i++){const r=i<14?rnd()*9+6:rnd()*3+.8,s=rnd()<.5?-1:1;CR.push([s*(r*1.35+3.2+rnd()*70),50-rnd()*260,r])}
CR.push([1.6,-14,1.5],[-1.9,-27,1.2],[2.2,-62,1.6],[-1.5,-106,1.3]);
const CZ=-46,edge=x=>CZ+(fbm(x*.16+4,3)-.5)*5*sm(2,14,abs(x))+sin(x*.5)*.4;
function H(x,z){const ax=abs(x),q=sm(3,16,ax);
 let y=(fbm(x*.11+50,z*.11+50)-.47)*mix(.5,3.2,q)+sm(14,75,ax)*(fbm(x*.03+9,z*.03+30)*30-5)+(fbm(x*.7,z*.7,2)-.4)*.14;
 for(const[a,b,r]of CR){const dx=x-a,dz=z-b;if(abs(dx)>r*1.8||abs(dz)>r*1.8)continue;const d=hypot(dx,dz)/r;y+=d<1?r*.24*(d*d-.72):r*.067*exp(-(d-1)*4.2)}
 const c=abs(z-edge(x));if(c<4.8)y-=sm(4.1,2.5,c)*17-sm(4.8,4,c)*.25;return y}
const surf=(x,z)=>{const a=CZ+4.9,b=CZ-4.9;if(z<a&&z>b){const t=(a-z)/(a-b);return mix(H(x,a),H(x,b),t)+sin(t*PI)*3.2}return H(x,z)};
function tex(n,f,srgb){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const N=512,ht=new Float32Array(N*N);
{const wn=(x,y,p)=>{const g=N/p,a=floor(x/g),b=floor(y/g),u=sm(0,1,x/g-a),v=sm(0,1,y/g-b),h=(i,j)=>hs((i%p)+p*3,(j%p)+p*7);return mix(mix(h(a,b),h(a+1,b),u),mix(h(a,b+1),h(a+1,b+1),u),v)};
for(let y=0;y<N;y++)for(let x=0;x<N;x++)ht[y*N+x]=wn(x,y,8)*1.6+wn(x,y,32)*1.1+wn(x,y,128)*.8+wn(x,y,256)*.6;
for(let i=0;i<260;i++){const r=i<12?16+rnd()*18:2+rnd()*7,cx=floor(rnd()*N),cy=floor(rnd()*N),m=floor(r*1.5);for(let j=-m;j<=m;j++)for(let k=-m;k<=m;k++){const d=hypot(j,k)/r,p=((cy+j+N)%N)*N+(cx+k+N)%N;ht[p]+=r*.13*(d<1?d*d-.75:.25*exp(-(d-1)*6))}}}
const at=(x,y)=>ht[((y+N)%N)*N+(x+N)%N];
const px=(g,n,f)=>{const d=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=f(x,y),i=(y*n+x)*4;d.data[i]=c[0];d.data[i+1]=c[1];d.data[i+2]=c[2];d.data[i+3]=c[3]??255}g.putImageData(d,0,0)};
const nrm=tex(N,(g,n)=>px(g,n,(x,y)=>{const a=(at(x-1,y)-at(x+1,y))*.55,b=(at(x,y+1)-at(x,y-1))*.55,l=1/hypot(a,b,1);return[127+127*a*l,127-127*b*l,127+127*l]}));
const col=tex(N,(g,n)=>px(g,n,(x,y)=>{const v=150+at(x,y)*10+hs(x,y)*26;return[v,v*.975,v*.94]}),1);
const soil=new T.MeshStandardMaterial({map:col,normalMap:nrm,normalScale:new T.Vector2(.9,.9),roughness:1,vertexColors:true,color:0xb9b5ae});
{const nx=190,nz=430,p=[],u=[],c=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const s=i/nx*2-1,x=Math.sign(s)*Math.pow(abs(s),1.9)*120,z=42-j/nz*250,y=H(x,z);p.push(x,y,z);u.push(x/5,z/5);const k=.66+fbm(x*.06+80,z*.06)*.6;c.push(k,k,k)}
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,a+1,b,b,a+1,b+1)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(5000)<0){for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t}g.setIndex(ix);g.computeVertexNormals()}
const m=new T.Mesh(g,soil);m.receiveShadow=true;m.castShadow=true;S.add(m)}
const rockM=new T.MeshStandardMaterial({map:col,normalMap:nrm,roughness:1,color:0xa39f98});
const lump=(g,a,f)=>{const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*f+v.y*f*1.3+20,v.z*f-v.y*f*.8+20,4)-.45;v.multiplyScalar(1+n*a);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
{const g=lump(new T.SphereGeometry(1,20,14),1.1,1.5),I=new T.InstancedMesh(g,rockM,420),o=new T.Object3D();
for(let i=0;i<420;i++){const s=i<30?1+rnd()*2.4:.08+rnd()**3*.7,x=(rnd()<.5?-1:1)*(3.4+s*1.6+rnd()**2*45),z=30-rnd()*190;o.position.set(x,H(x,z)+s*.1,z);o.scale.set(s*(1+rnd()*.5),s*(.6+rnd()*.4),s);o.rotation.set(rnd(),rnd()*6,rnd()*.5);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.castShadow=I.receiveShadow=true;I.frustumCulled=false;S.add(I)}

// ---------- cave
const CAVE=-88;{const g=new T.TorusGeometry(7.6,3.3,40,72);g.scale(1,1,3.4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=hypot(x,y),k=1+(fbm(x*.35+z*.2+30,y*.35-z*.16+30,5)-.47)*(r>7?.95:.42);p.setXYZ(i,x*k,y*k,z*(1+(fbm(x*.3+9,y*.3+9)-.5)*.5))}g.computeVertexNormals();
const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*9,uv.getY(i)*5);
const m=new T.Mesh(g,new T.MeshStandardMaterial({map:col,normalMap:nrm,roughness:1,color:0x9b9791}));m.position.set(0,-.4,CAVE);m.castShadow=m.receiveShadow=true;S.add(m)}
const cryM=new T.MeshPhysicalMaterial({color:0x2f7f9c,emissive:0x1597c4,emissiveIntensity:.25,roughness:.08,clearcoat:1,flatShading:true});
for(let i=0;i<26;i++){const s=i%2?1:-1,h=.5+rnd()*1.5,z=CAVE+(rnd()-.5)*17,x=s*(3.4+rnd()*.8),g=new T.CylinderGeometry(.13*h,.19*h,h,6);const m=new T.Mesh(g,cryM),t=new T.Mesh(new T.ConeGeometry(.13*h,.25*h,6),cryM);t.position.y=h*.62;m.add(t);m.position.set(x,H(x,z)+h*.3,z);m.rotation.set((rnd()-.5)*.6,0,-s*(-.3-rnd()*.5));S.add(m)}
const cryL=new T.PointLight(0x4fd0ff,6,26,1.5);cryL.position.set(0,2.6,CAVE);S.add(cryL);

// ---------- sky
{const p=[],c=[];for(let i=0;i<2600;i++){const v=V(rnd()*2-1,rnd()*2-1,rnd()*2-1);if(v.length()>1||v.length()<.1){i--;continue}v.setLength(600);if(v.y<-40)continue;p.push(v.x,v.y,v.z);const k=.25+rnd()**4,w=rnd();c.push(k*(.8+w*.2),k*.9,k*(1.1-w*.3))}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));S.add(new T.Points(g,new T.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true,toneMapped:false})))}
const earth=new T.Group();{const w=512,c=document.createElement('canvas');c.width=w*2;c.height=w;const g=c.getContext('2d'),d=g.createImageData(w*2,w);
const n3=(x,y,z,o)=>(fbm(x+z*.7+30,y+z*.5+30,o)+fbm(y-x*.4+60,z+x*.6+60,o))/2;
for(let y=0;y<w;y++)for(let x=0;x<w*2;x++){const la=(y/w-.5)*PI,lo=x/w*PI,a=cos(la)*cos(lo)*2,b=sin(la)*2,e=cos(la)*sin(lo)*2,l=n3(a*1.1,b*1.1,e*1.1,5),cl=sm(.5,.68,n3(a*2.2+9,b*4.2,e*2.2,6)),ice=sm(1.12,1.3,abs(la)+l*.3);let q=l>.485?[mix(48,150,sm(.3,.75,n3(a*2,b*2,e*2,4))),mix(88,125,sm(.4,.6,l)),58]:[8,mix(38,70,sm(.36,.485,l)),mix(90,130,sm(.38,.485,l))];const i=(y*w*2+x)*4;for(let k=0;k<3;k++)d.data[i+k]=mix(mix(q[k],240,ice),248,cl*.92);d.data[i+3]=255}g.putImageData(d,0,0);
const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const b=new T.Mesh(new T.SphereGeometry(26,64,48),new T.MeshStandardMaterial({map:t,roughness:.75}));b.rotation.z=.4;earth.ball=b;
const at=new T.Mesh(new T.SphereGeometry(27.3,64,48),new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,uniforms:{s:{value:V(-60,34,46).normalize()}},vertexShader:'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=normalize(w.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 n,p;uniform vec3 s;void main(){float f=pow(clamp(dot(n,p)*2.6,0.,1.),2.2);gl_FragColor=vec4(.3,.58,1.,1.)*f*(.12+.9*max(0.,dot(n,s)+.25));}'}));
earth.add(b,at);S.add(earth)}

// reflections for visors, metal and icing
{const e=new T.Scene(),g=new T.SphereGeometry(50,32,24),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/50,k=y<.02?.3+fbm(p.getX(i)*.2+40,p.getZ(i)*.2+40)*.25:.012;c.push(k,k*.97,k*(y<.02?.92:1.8))}g.setAttribute('color',new T.Float32BufferAttribute(c,3));e.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
const s=(x,y,z,r,k)=>{const m=new T.Mesh(new T.SphereGeometry(r,16,12),new T.MeshBasicMaterial({color:new T.Color(...k)}));m.position.set(x,y,z);e.add(m)};s(-26,18,20,3.2,[30,27,22]);s(12,16,-34,5,[.4,.8,1.6]);const P=new T.PMREMGenerator(R);S.environment=P.fromScene(e,.015).texture}

// ---------- helpers
const M=(c,r=.8,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const cloth=tex(128,(g,n)=>px(g,n,(x,y)=>{const v=120+((x%4<2)^(y%4<2)?26:0)+hs(x,y)*40+no(x/22,y/22)*70;return[v,v,v]}));cloth.repeat.set(3,3);
const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const cap=(r,l)=>new T.CapsuleGeometry(r,l,8,18),cyl=(a,b,h,n=28)=>new T.CylinderGeometry(a,b,h,n),sph=(r,...a)=>new T.SphereGeometry(r,32,24,...a),tor=(r,t,a=PI*2)=>new T.TorusGeometry(r,t,12,36,a);
function box(w,h,d,r=.05){const g=new T.BoxGeometry(w,h,d,8,8,8),p=g.attributes.position,n=g.attributes.normal,v=V(),q=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(min(w/2-r,max(-w/2+r,v.x)),min(h/2-r,max(-h/2+r,v.y)),min(d/2-r,max(-d/2+r,v.z)));v.sub(q);if(v.lengthSq()>1e-9)v.normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r).add(q);p.setXYZ(i,v.x,v.y,v.z)}return g}

// ---------- heroes: real spacesuits, with a twist
const gold=new T.MeshPhysicalMaterial({color:0xd8942e,metalness:1,roughness:.07,clearcoat:1}),steel=M(0xaab0b8,.3,1),dark=M(0x26282d,.6,.2),brass=M(0xc99335,.28,1);
function hero(id,tint){const g=new T.Group(),b=new T.Group();g.add(b);
 const suit=M(id=='robot'?0x9fb0ba:0xe9e6df,id=='robot'?.34:.86,id=='robot'?.85:0,id=='robot'?{}:{bumpMap:cloth,bumpScale:2.2}),tm=M(tint,.75,0,{bumpMap:cloth,bumpScale:1.5});
 const tr=add(b,cap(.31,.3),suit,0,1.02,0);tr.scale.set(1.1,1,.86);add(b,tor(.315,.045),steel,0,.8,0,PI/2).scale.set(1.08,.86,1);add(b,tor(.25,.05),steel,0,1.42,0,PI/2);
 add(b,box(.3,.2,.12,.03),M(0xd5d3cd,.6),0,1.1,.3);for(let i=0;i<3;i++)add(b,cyl(.024,.024,.03,12),i==1?M(0xc22a2a,.4):steel,-.09+i*.09,1.14,.37,PI/2);
 add(b,box(.09,.05,.02,.01),M(0x0b1a22,.2,0,{emissive:0x35c5ff,emissiveIntensity:.9}),0,1.06,.365);
 add(b,box(.56,.74,.26,.07),M(0xe2dfd8,.7,0,{bumpMap:cloth,bumpScale:1}),0,1.14,-.38);add(b,box(.4,.1,.04,.02),tm,0,1.34,-.52);add(b,box(.36,.28,.03,.02),M(0xbcb9b2,.6),0,1.06,-.52);
 for(const s of[-1,1]){add(b,cyl(.035,.035,.2,12),steel,s*.2,1.55,-.36);const c=new T.CatmullRomCurve3([V(s*.13,1.08,.36),V(s*.33,.92,.33),V(s*.38,1,-.05),V(s*.25,.98,-.3)]);add(b,new T.TubeGeometry(c,20,.022,8),M(s>0?0x3a69a8:0xa83a3a,.6))}
 const limb=(x,y,l,r,hand)=>{const p=new T.Group();p.position.set(x,y,0);b.add(p);add(p,cap(r,l),suit,0,-l/2,0);for(let i=0;i<3;i++)add(p,tor(r*.98,.017),suit,0,-l*.42-i*.05+.04,0,PI/2);add(p,cyl(r*1.04,r*1.04,.07),tm,0,-.06-(hand?.07:.16),0);add(p,tor(r*.9,.03),steel,0,-l-.02,0,PI/2);return p};
 const arms=[-1,1].map(s=>{const p=limb(s*.43,1.3,.42,.115,1);p.rotation.z=s*.2;add(p,sph(.115),dark,0,-.55,.01).scale.set(.9,1.15,.95);add(p,cap(.035,.07),dark,-s*.08,-.52,.08,.6,0,-s*.5);return p});
 const legs=[-1,1].map(s=>{const p=limb(s*.17,.74,.44,.145);const f=add(p,box(.25,.2,.42,.09),M(0xc9c6bf,.8),0,-.6,.06);add(p,box(.27,.07,.45,.03),dark,0,-.69,.06);return p});
 const hd=new T.Group();hd.position.y=1.72;b.add(hd);
 if(id!='robot'){add(hd,sph(.335),new T.MeshPhysicalMaterial({color:0xf1efe9,roughness:.25,clearcoat:1}));const v=add(hd,sph(.345,PI*.17,PI*.66,PI*.27,PI*.44),gold);v.scale.set(1,1,1.03);const rim=add(hd,tor(.3,.022),steel,0,-.01,.175);rim.scale.set(1.02,.86,1);for(const s of[-1,1])add(hd,cyl(.07,.07,.06),steel,s*.34,0,0,0,0,PI/2)}
 if(id=='wizard'){const m=M(0x4a2496,.8,0,{bumpMap:cloth,bumpScale:2,side:2}),pr=[[.62,0],[.6,.02],[.34,.05],[.29,.14],[.2,.42],[.1,.7],[.015,.92]].map(a=>new T.Vector2(...a)),h=add(hd,new T.LatheGeometry(pr,40),m,0,.2,-.04,-.14);const p=h.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.3)p.setX(i,p.getX(i)+(y-.3)**2*.55);if(y<.03)p.setY(i,y+sin(p.getX(i)*7)*.025)}h.geometry.computeVertexNormals();add(hd,tor(.315,.03),brass,0,.29,-.05,PI/2-.14);
  for(let i=0;i<12;i++){const a=i*2.4,y=.36+i*.035,r=.285-i*.017;add(hd,sph(.017+rnd()*.01),brass,cos(a)*r,y,sin(a)*r-.08)}
  const st=new T.Group();st.position.set(0,-.55,.1);arms[1].add(st);arms[1].rotation.x=-.45;st.rotation.x=.45;add(st,cyl(.024,.032,1.7,10),M(0x5b3a20,.8),0,.25,.05);add(st,sph(.1),new T.MeshPhysicalMaterial({color:0x8f5bff,emissive:0x7a35ff,emissiveIntensity:1.6,roughness:.05,clearcoat:1}),0,1.15,.05);for(let i=0;i<3;i++)add(st,tor(.12,.012,PI),brass,0,1.12,.05,0,i*PI/3,PI)}
 if(id=='cat'){const f=M(0xd9843b,1),pk=M(0xe7a3a0,.9);for(const s of[-1,1]){const e=add(hd,new T.ConeGeometry(.15,.3,24),f,s*.2,.36,0,0,0,-s*.36);e.scale.z=.55;const i=add(hd,new T.ConeGeometry(.095,.2,20),pk,s*.2,.345,.05,.05,0,-s*.36);i.scale.z=.45;for(let k=0;k<3;k++)add(hd,cyl(.005,.003,.3,5),M(0xffffff,.5),s*.4,-.1+k*.035,.24,0,s*.4,PI/2+s*(k-1)*.18)}
  const c=new T.CatmullRomCurve3([V(0,.72,-.3),V(.05,.5,-.62),V(.2,.62,-.95),V(.22,1,-1.05),V(.1,1.25,-.95)]);g.tail=add(b,new T.TubeGeometry(c,40,.065,12),f);add(b,sph(.075),M(0xfff0dc,1),.1,1.25,-.95);
  const q=new T.Group();q.position.set(0,-.62,.12);arms[1].add(q);arms[1].rotation.x=-.9;q.rotation.x=1.1;add(q,cyl(.025,.03,.28,12),M(0x4b2c17,.5),0,0,0);add(q,tor(.15,.022),brass,0,.29,0);add(q,cyl(.14,.14,.02),new T.MeshPhysicalMaterial({color:0xbfe6ff,transparent:true,opacity:.35,roughness:.02,metalness:.2}),0,.29,0,PI/2)}
 if(id=='pirate'){const m=M(0x17171c,.75,0,{side:2,bumpMap:cloth,bumpScale:2}),h=add(hd,sph(.33,0,PI*2,0,PI/2),m,0,.17,-.02);h.scale.set(1,.85,1);
  const br=new T.CylinderGeometry(.33,.35,.3,72,6,true),p=br.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),t=(p.getY(i)+.15)/.3,k=.5+.5*cos(3*a);const r=.34+t*(.05+.24*(1-k));p.setXYZ(i,sin(a)*r,t*(.15+.2*k),cos(a)*r)}br.computeVertexNormals();add(hd,br,m,0,.17,0);
  const e=[];for(let i=0;i<=72;i++){const a=i/72*PI*2,k=.5+.5*cos(3*a),r=.39+.24*(1-k);e.push(V(sin(a)*r,.15+.2*k,cos(a)*r))}add(hd,new T.TubeGeometry(new T.CatmullRomCurve3(e,true),90,.014,8,true),brass,0,.17,0);
  const w=M(0xf2efe4,.6);add(hd,sph(.062),w,0,.38,.395).scale.z=.5;for(const s of[-1,1]){add(hd,sph(.017),dark,s*.024,.385,.425);add(hd,cap(.011,.17),w,0,.31,.4,0,0,s*1.05)}
  const f=add(hd,new T.PlaneGeometry(.16,.5,4,12),M(0xc3213c,.9,0,{side:2}),-.3,.6,-.12,.3,.6,.5),q=f.geometry.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i)/.5+.5;q.setX(i,q.getX(i)*sin(PI*(.12+y*.85))+y*y*.12)}f.geometry.computeVertexNormals();
  const sg=new T.Group();sg.position.set(0,-.6,.12);arms[1].add(sg);arms[1].rotation.x=-.8;sg.rotation.x=2.1;add(sg,cyl(.05,.05,.26),brass,0,.05,0);add(sg,cyl(.063,.063,.22),M(0x5a2f1a,.5),0,.27,0);add(sg,cyl(.075,.075,.05),brass,0,.4,0)}
 if(id=='robot'){const w=M(0xe6eaec,.3,.6);add(hd,box(.66,.5,.54,.13),w,0,.02,0);add(hd,box(.54,.34,.06,.03),M(0x05080a,.08,.2),0,.03,.265);g.eyes=[-1,1].map(s=>add(hd,sph(.062),M(0x0a2a30,.2,0,{emissive:0x58f0ff,emissiveIntensity:2.4}),s*.13,.07,.285));g.eyes.forEach(e=>e.scale.z=.4);add(hd,tor(.075,.014,PI),M(0x0a2a30,.2,0,{emissive:0x58f0ff,emissiveIntensity:2.2}),0,-.04,.297,0,0,PI);
  for(const s of[-1,1])add(hd,cyl(.1,.1,.08),tm,s*.35,.03,0,0,0,PI/2);add(hd,cyl(.012,.016,.28,8),steel,0,.38,0);add(hd,sph(.05),M(0xff3b3b,.3,0,{emissive:0xff2020,emissiveIntensity:1.6}),0,.54,0)
  const sh=new T.Shape();sh.moveTo(0,-.09);sh.bezierCurveTo(-.17,.03,-.09,.13,0,.05);sh.bezierCurveTo(.09,.13,.17,.03,0,-.09);add(b,new T.ExtrudeGeometry(sh,{depth:.03,bevelSize:.008,bevelThickness:.008,bevelSegments:3}),M(0xe02347,.25,0,{emissive:0xa00c28,emissiveIntensity:.7}),0,1.28,.285)}
 g.b=b;g.arms=arms;g.legs=legs;g.head=hd;g.ax=arms.map(a=>a.rotation.x);g.id=id;S.add(g);return g}
const heroes={wizard:hero('wizard',0x6a3bd0),cat:hero('cat',0xe08a34),pirate:hero('pirate',0xb81f3a),robot:hero('robot',0x1f9f95)};

// ---------- lander
{const g=new T.Group(),foil=new T.MeshStandardMaterial({color:0xd79a3c,metalness:1,roughness:.32,bumpMap:cloth,bumpScale:9,flatShading:true}),w=M(0xd9d9d6,.5,.3);add(g,cyl(1.9,1.9,1.2,8),foil,0,2,0);add(g,cyl(.5,.95,.8,24),dark,0,1.15,0);add(g,cyl(1.15,1.6,1.1,10),w,0,3.2,0);add(g,sph(1.12,0,PI*2,0,PI/2),w,0,3.75,0);add(g,cyl(.36,.36,.1),gold,0,3.6,1.18,PI/2-.2);add(g,tor(.38,.05),steel,0,3.6,1.22,-.2);
for(let i=0;i<4;i++){const l=new T.Group();l.rotation.y=PI/4+i*PI/2;g.add(l);add(l,cyl(.07,.07,2.9,10),foil,2.35,1.35,0,0,0,.62);add(l,cyl(.05,.05,1.9,8),steel,2.1,1.05,0,0,0,1.15);add(l,cyl(.48,.52,.1,24),steel,3.2,.13,0)}
add(g,cyl(.02,.02,1.7,6),steel,.6,5.3,0);add(g,sph(.42,0,PI*2,0,PI*.35),steel,-.6,5.2,0,2.4,0,.4);g.position.set(-7,H(-7,-9),-9);g.rotation.y=.5;S.add(g)}

// ---------- crumbs and footprints
{const g=lump(new T.SphereGeometry(1,12,9),1.3,2.2),I=new T.InstancedMesh(g,M(0xffffff,.95),330),o=new T.Object3D(),c=new T.Color();for(let i=0;i<330;i++){let z=-3.5-i*.375;if(abs(z-CZ)<5.2)z+=11;const x=sin(z*.23)*.75+(rnd()-.5)*.75,s=.045+rnd()**2*.13;o.position.set(x,H(x,z)+s*.5,z);o.rotation.set(rnd()*6,rnd()*6,0);o.scale.setScalar(s);o.updateMatrix();I.setMatrixAt(i,o.matrix);I.setColorAt(i,c.set(rnd()<.2?0xf3b6c2:rnd()<.5?0x5b2e16:0x7d4421))}I.castShadow=I.receiveShadow=true;I.frustumCulled=false;S.add(I)}
const crumbM=S.children[S.children.length-1].material;

// ---------- furry monster (many thin layers of fur)
function fur(geo,n,len,root,tip,den){const I=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.9,side:T.FrontSide}),n),a=new Float32Array(n),m=new T.Matrix4();for(let i=0;i<n;i++){a[i]=i/(n-1);I.setMatrixAt(i,m)}geo.setAttribute('aS',new T.InstancedBufferAttribute(a,1));
I.material.onBeforeCompile=s=>{Object.assign(s.uniforms,{uR:{value:new T.Color(root)},uT:{value:new T.Color(tip)},uL:{value:len},uD:{value:den},uW:wind});
s.vertexShader='attribute float aS;varying float vS;varying vec3 vB;uniform float uL,uW;\n'+s.vertexShader.replace('#include <begin_vertex>','vS=aS;vB=position;vec3 transformed=position+normal*uL*aS+vec3(sin(uW+position.y*2.)*.03,-uL*.55,0.)*aS*aS;');
s.fragmentShader=`varying float vS;varying vec3 vB;uniform vec3 uR,uT;uniform float uD;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n`+s.fragmentShader.replace('#include <color_fragment>',`vec3 q=vB*uD;q+=.55*sin(q.yzx*.9+1.)+.3*sin(q.zxy*2.1);vec3 c=floor(q);float h=hh(c);if(vS>.02&&(h<vS*.92||length(fract(q)-.5)>mix(.85,.22,vS)))discard;float pt=sin(vB.x*2.3+1.)*sin(vB.y*2.1)*sin(vB.z*2.+2.);diffuseColor.rgb=mix(uR,uT,vS)*(.55+.45*vS)*(.8+.4*h)*(1.+.25*pt);`)};
I.receiveShadow=true;I.castShadow=true;I.frustumCulled=false;return I}
const wind={value:0},mon=new T.Group();{const g=new T.SphereGeometry(2.1,72,56),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/2.1,k=1-.2*sm(-.1,1,y)+.06*sm(-.3,-1,y);p.setXYZ(i,p.getX(i)*k,p.getY(i)*1.16,p.getZ(i)*k*.92)}g.computeVertexNormals();const A=0x123a4a,B=0x59c0cf;
const bd=fur(g,26,.34,A,B,13);bd.position.y=2.25;mon.add(bd);
const bl=fur(new T.SphereGeometry(1.35,48,36),16,.16,0x9c8a6d,0xffeccb,17);bl.position.set(0,1.75,.9);bl.scale.set(1,1.02,.75);mon.add(bl);
mon.arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*1.75,2.7,.35);mon.add(a);const f=fur(new T.CapsuleGeometry(.36,1.3,10,28),16,.24,A,B,14);f.position.y=-.85;a.add(f);for(let i=0;i<3;i++)add(a,new T.ConeGeometry(.08,.26,12),M(0xf5ead6,.4),(i-1)*.2,-1.95,.1,PI);a.rotation.set(-.45,0,s*.35);return a});
for(const s of[-1,1]){const f=fur(new T.SphereGeometry(.66,32,24),14,.2,A,B,14);f.scale.set(1,.62,1.35);f.position.set(s*1,.38,1.1);mon.add(f);const pts=[V(0,0,0),V(s*.3,.45,0),V(s*.42,.95,.08),V(s*.25,1.3,.12)];for(let i=0;i<14;i++){const c=new T.CatmullRomCurve3(pts).getPoint(i/13);add(mon,sph(.24*(1-i/15)+.02),M(i%2?0xe8d3a6:0xcdb27e,.45),s*.95+c.x,4.2+c.y,c.z)}}
const skin=M(0x2f7d8d,.7);mon.eyes=[-1,1].map(s=>{const e=new T.Group();e.position.set(s*.6,3.32,1.74);mon.add(e);add(e,sph(.36),new T.MeshPhysicalMaterial({color:0xfffdf6,roughness:.12,clearcoat:1}));add(e,sph(.2),new T.MeshPhysicalMaterial({color:0x8a4a12,roughness:.1,clearcoat:1}),-s*.03,-.02,.2).scale.z=.85;add(e,sph(.115),new T.MeshPhysicalMaterial({color:0x020202,roughness:.03,clearcoat:1}),-s*.03,-.02,.3).scale.z=.8;const l=add(e,sph(.385,0,PI*2,0,PI/2),skin);l.rotation.x=PI*.62;e.lid=l;const l2=add(e,sph(.38,0,PI*2,0,PI/2),skin);l2.rotation.x=PI*1.3;return e});
add(mon,sph(.17),M(0x1b1418,.2),0,2.98,2.24).scale.set(1.3,.85,.8);mon.mouth=add(mon,tor(.36,.05,PI),M(0x4a1220,.5),0,2.74,2.32,-.1,0,PI);
const ph=new T.Group();ph.position.set(.3,4.75,.1);ph.rotation.z=-.22;mon.add(ph);add(ph,new T.ConeGeometry(.5,1.2,40),new T.MeshPhysicalMaterial({map:tex(256,(g,n)=>{g.fillStyle='#ffd23e';g.fillRect(0,0,n,n);g.fillStyle='#e02a58';for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+32,0);g.lineTo(i*64-96,n);g.lineTo(i*64-128,n);g.fill()}},1),roughness:.35,clearcoat:.6}));const pm=fur(new T.SphereGeometry(.14,20,16),12,.12,0xc7c0c4,0xffffff,40);pm.position.y=.62;ph.add(pm);
mon.position.set(-1.9,H(-1.9,-128)-.05,-128);mon.rotation.y=.12;S.add(mon)}

// ---------- the cake
const cake=new T.Group();{const cx=3,cz=-126.5;const st=add(S,lump(cyl(1.7,2.1,1.3,48),.25,.6),rockM,cx,H(cx,cz)+.25,cz);cake.position.set(cx,H(cx,cz)+.98,cz);S.add(cake);add(cake,cyl(1.45,1.35,.07,48),new T.MeshPhysicalMaterial({color:0xf4f6f8,roughness:.08,clearcoat:1}),0,.03,0);
const ic=new T.MeshPhysicalMaterial({color:0xfbeef0,roughness:.32,clearcoat:.5,clearcoatRoughness:.3}),pk=new T.MeshPhysicalMaterial({color:0xe5678a,roughness:.2,clearcoat:.8}),sp=M(0x6b3518,.95,0,{bumpMap:nrm,bumpScale:3});
const tier=(r,h,y,a,b)=>{add(cake,cyl(r*.97,r*.97,h,56),sp,0,y+h/2,0);add(cake,cyl(r,r,h*.93,56),a,0,y+h*.5,0);const g=cyl(r*1.03,r*1.03,.1,96,1),t=add(cake,g,b,0,y+h,0);const n=floor(r*20);for(let i=0;i<n;i++){const q=i/n*PI*2,l=.07+hs(i,r)*h*.42;add(cake,cap(.055,l),b,cos(q)*r*1.005,y+h-l/2,sin(q)*r*1.005)}const k=floor(r*17);for(let i=0;i<k;i++){const q=i/k*PI*2,c=add(cake,new T.SphereGeometry(.085,14,10),b,cos(q)*(r+.02),y+.06,sin(q)*(r+.02));c.scale.y=.85}};
tier(1.1,.62,.07,ic,pk);tier(.72,.55,.72,pk,ic);
const be=new T.MeshPhysicalMaterial({color:0xc50f1f,roughness:.18,clearcoat:1,bumpMap:cloth,bumpScale:2}),lf=M(0x3f8f2c,.7);for(let i=0;i<9;i++){const q=i/9*PI*2,s=new T.Group();s.position.set(cos(q)*.9,.86,sin(q)*.9);s.rotation.set(rnd()*.5-.25,rnd()*6,rnd()*.5);cake.add(s);add(s,new T.LatheGeometry([[0,-.13],[.06,-.09],[.11,.02],[.1,.08],[.04,.11],[0,.11]].map(a=>new T.Vector2(...a)),20),be);for(let k=0;k<5;k++)add(s,new T.ConeGeometry(.025,.1,6),lf,cos(k*1.26)*.05,.11,sin(k*1.26)*.05,PI/2.3*sin(k*1.26),0,-PI/2.3*cos(k*1.26))}
const mn=add(cake,sph(.17),new T.MeshPhysicalMaterial({color:0xf6f0dc,roughness:.5,normalMap:nrm,clearcoat:.4}),0,1.46,0)}
const glowT=tex(128,(g,n)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.2,'rgba(255,225,150,.75)');q.addColorStop(.5,'rgba(255,150,50,.18)');q.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=q;g.fillRect(0,0,n,n)},1);
const glow=(s,c=0xffffff)=>{const o=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));o.scale.setScalar(s);return o};
const stripe=tex(64,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);g.fillStyle='#e23a68';for(let i=-1;i<3;i++){g.beginPath();g.moveTo(0,i*32);g.lineTo(n,i*32+32);g.lineTo(n,i*32+48);g.lineTo(0,i*32+16);g.fill()}},1);stripe.repeat.set(1,3);
const wax=new T.MeshPhysicalMaterial({map:stripe,roughness:.3,clearcoat:.6});
function candle(k=1){const g=new T.Group();add(g,cyl(.035,.035,.42,16),wax,0,.21,0);add(g,cyl(.005,.005,.06,6),dark,0,.45,0);const f=new T.Group();f.position.y=.53;g.add(f);const c=new T.Mesh(sph(.032),new T.MeshBasicMaterial({color:0xffd27a,toneMapped:false}));c.scale.y=2;f.add(c,glow(.6));g.f=f;g.scale.setScalar(k);return g}
const cakeC=[];const cakeL=new T.PointLight(0xffa04a,0,14,1.6);cakeL.position.set(0,2.1,.4);cake.add(cakeL);
function lightCake(n){cakeC.splice(0).forEach(c=>cake.remove(c));for(let i=0;i<n;i++){const q=i/n*PI*2+.8,c=candle(1.15);c.position.set(cos(q)*.5,1.3,sin(q)*.5);cake.add(c);cakeC.push(c)}cakeL.intensity=n?9+n*4:0}
function blow(){cakeC.forEach(c=>c.f.visible=false);cakeL.intensity=0}
const prize=candle(1.9);prize.visible=false;S.add(prize);let prizeT=-1;

// ---------- particles: dust, sparkles, confetti
const PN=420,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pv=[...Array(PN)].map(()=>({v:V(),l:0,g:0}));let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));pp.fill(-999);
const soft=tex(64,(g,n)=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.5,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)},1);
const pts=new T.Points(pg,new T.PointsMaterial({size:.24,map:soft,vertexColors:true,transparent:true,depthWrite:false}));pts.frustumCulled=false;S.add(pts);
function burst(x,y,z,kind,n){const c=new T.Color();for(let i=0;i<n;i++){const o=pv[pi],k=pi*3,a=Math.random()*6.28,r=Math.random();pi=(pi+1)%PN;pp[k]=x+cos(a)*r*.4;pp[k+1]=y+r*.3;pp[k+2]=z+sin(a)*r*.4;
if(kind=='dust'){c.setRGB(.42,.41,.39);o.v.set(cos(a)*r*2.6,1+r*1.7,sin(a)*r*2.6);o.g=1.6;o.l=1.7}else if(kind=='star'){c.setHSL(.1+r*.06,1,.65);o.v.set(cos(a)*1.6*r,2+r*2.4,sin(a)*1.6*r);o.g=1.5;o.l=2}else{c.setHSL(Math.random(),.9,.55);o.v.set(cos(a)*3*r,4.5+Math.random()*3,sin(a)*3*r);o.g=1.6;o.l=6}pc[k]=c.r;pc[k+1]=c.g;pc[k+2]=c.b}pg.attributes.color.needsUpdate=true}

// ---------- dice, drawn over the scene
const D=new T.Scene(),dc=new T.PerspectiveCamera(36,1,.1,60);D.environment=S.environment;{const l=new T.DirectionalLight(0xfff3e0,3.4);l.position.set(-4,9,4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-5,right:5,top:5,bottom:-5});l.shadow.radius=5;D.add(l,new T.HemisphereLight(0xffffff,0x998888,1));const f=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.5}));f.rotation.x=-PI/2;f.receiveShadow=true;D.add(f)}
const face=n=>{const P={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[n];
const dr=(bg,a,b)=>(g,w)=>{g.fillStyle=bg;g.fillRect(0,0,w,w);for(const[x,y]of P){const X=w*(.26+x*.24),Y=w*(.26+y*.24),r=w*.088,q=g.createRadialGradient(X-r*.2,Y-r*.3,r*.1,X,Y,r);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();g.arc(X,Y,r,0,7);g.fill()}};
return new T.MeshPhysicalMaterial({map:tex(256,dr('#c9163f','#fff','#ffeef2'),1),roughness:.16,clearcoat:1,clearcoatRoughness:.05,bumpMap:tex(256,dr('#fff','#000','#888')),bumpScale:4})};
const fm=[3,4,1,6,2,5].map(face),up={3:[0,0,PI/2],4:[0,0,-PI/2],1:[0,0,0],6:[PI,0,0],2:[-PI/2,0,0],5:[PI/2,0,0]};
const dice=[0,1].map(i=>{const m=new T.Mesh(box(1.5,1.5,1.5,.24),fm);m.castShadow=true;m.visible=false;D.add(m);return m});let dn=0,dt=-1,dres=null,ddone=null;
const Q=new T.Quaternion(),Q2=new T.Quaternion(),E=new T.Euler();
function showDice(n){dn=n;dt=-1;dice.forEach((d,i)=>{d.visible=i<n;d.scale.setScalar(1)})}
function roll(vals){return new Promise(r=>{dres=vals.map((v,i)=>({v,yaw:(i?-.3:.35)+Math.random()*.3,ax:V(Math.random()+.4,Math.random()-.5,-Math.random()-.4).normalize()}));dt=0;ddone=r})}
function stepDice(d,t){dice.forEach((m,i)=>{if(i>=dn)return;const x=dn>1?(i?1.15:-1.15):0;if(dt<0){m.position.set(x,1.9+sin(t*2.4+i)*.16,0);m.rotation.set(t*.8+i,t*1.05,.4);return}
 const k=min(1,dt/(1.35+i*.18)),r=dres[i],b=abs(cos(k*PI*3.5))*(1-k)**1.6*3.2;m.position.set(x+(1-k)**2*(i?3:-3),.75+b+(1-k)*.35*(k<.95),(1-k)**2*3);
 Q.setFromEuler(E.set(...up[r.v]));Q2.setFromAxisAngle(V(0,1,0),r.yaw);Q.premultiply(Q2);Q2.setFromAxisAngle(r.ax,(1-k)**2*17);m.quaternion.copy(Q).premultiply(Q2);
 if(dn>1&&dt>1.9){const best=dres[i].v===max(...dres.map(a=>a.v))&&!(i&&dres[0].v===dres[1].v);m.scale.setScalar(mix(m.scale.x,best?1.22:.6,min(1,d*8)))}});
 if(dt>=0){dt+=d;if(ddone&&dt>(dn>1?2.5:1.75)){const f=ddone;ddone=null;f()}}}

// ---------- cupcakes to catch on the way
const cups=[];let onCup=null;{const pr=[[0,0],[.13,0],[.2,.24]].map(a=>new T.Vector2(...a)),A=new T.LatheGeometry(pr,18),Bq=new T.LatheGeometry([[.22,.22],[.25,.29],[.19,.38],[.2,.42],[.12,.5],[.12,.53],[0,.62]].map(a=>new T.Vector2(...a)),24),m1=new T.MeshStandardMaterial({color:0xc97a35,roughness:.8,side:2,emissive:0x5a2c0c,emissiveIntensity:.7}),fr=[0xff7fb0,0x8fe0ff,0xfff0b0].map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.3,clearcoat:.6,emissive:c,emissiveIntensity:.35})),ch=new T.MeshPhysicalMaterial({color:0xe01030,roughness:.15,clearcoat:1,emissive:0x700010});
for(let i=0;i<22;i++){const g=new T.Group(),b=new T.Group();g.add(b);b.position.y=-.3;b.add(new T.Mesh(A,m1),new T.Mesh(Bq,fr[i%3]));const c=new T.Mesh(sph(.07),ch);c.position.y=.65;b.add(c);const q=glow(1.5,0xffc070);q.material.opacity=.5;g.add(q);g.visible=false;S.add(g);cups.push(g)}}
function putCups(a,b){let n=0;cups.forEach(c=>c.visible=false);for(let z=a-4,k=0;z>b+3&&n<22;k++){const hi=k%2;for(let i=0;i<(hi?4:2)&&n<22&&z>b+3;i++){const c=cups[n++];c.zz=z;c.h=hi?2.2+sin((i+.5)/4*PI)*1.15:1.15;c.visible=true;c.scale.setScalar(1);c.position.set(0,0,z);z-=1.15}z-=hi?3.2:2.2}}
function stepCup(d){for(const c of cups){if(!c.visible)continue;if(c.got){c.got+=d*4;c.scale.setScalar(max(.01,1-c.got));c.position.y+=d*5;if(c.got>=1){c.visible=false;c.got=0}continue}c.position.y=surf(0,c.zz)+c.h+sin(t*3+c.zz)*.08;c.rotation.y=t*2+c.zz;if(walkJ&&abs(c.zz-st.z-.2)<.75&&(c.h<2?st.j<1.7:st.j>.75)){c.got=.01;burst(0,c.position.y,c.zz,'star',14);onCup&&onCup()}else if(!walkJ||c.zz>st.z+3)c.visible=false}}
const starM=new T.Group();{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?.13:.3;s[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}const g=new T.ExtrudeGeometry(s,{depth:.1,bevelSize:.03,bevelThickness:.03,bevelSegments:3});g.translate(0,.3,-.05);starM.add(new T.Mesh(g,new T.MeshPhysicalMaterial({color:0xffd84a,emissive:0xffa010,emissiveIntensity:.9,roughness:.2,clearcoat:1})));const q=glow(1.4,0xffd070);q.position.y=.3;starM.add(q)}
const giftM=new T.Group();{const a=M(0x2f9fe0,.4),b=M(0xffd23f,.3);add(giftM,box(.5,.42,.5,.03),a,0,.25,0);add(giftM,box(.53,.44,.12,.02),b,0,.25,0);add(giftM,box(.12,.44,.53,.02),b,0,.25,0);for(const s of[-1,1])add(giftM,tor(.1,.035),b,s*.09,.53,0,0,0,s*.5)}
S.add(starM,giftM);starM.visible=giftM.visible=false;let pz=prize;function theme(n){prize.visible=starM.visible=giftM.visible=false;pz=[prize,giftM,starM][n]}
function suit(c){for(const k in heroes){const h=heroes[k],own={wizard:0x6a3bd0,cat:0xe08a34,pirate:0xb81f3a,robot:0x1f9f95}[k];if(!h.tm){h.tm=[];h.sm=[];h.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.color&&m.color.getHex()===own&&!h.tm.includes(m))h.tm.push(m);if(m.color&&[0xe9e6df,0x9fb0ba,0xe2dfd8].includes(m.color.getHex())&&!h.sm.includes(m)){m.c0=m.color.getHex();m.m0=m.metalness;m.r0=m.roughness;h.sm.push(m)}})}h.tm.forEach(m=>m.color.setHex(c?c[0]:own));h.sm.forEach(m=>{m.color.setHex(c&&c[1]?c[1]:m.c0);m.metalness=c&&c[2]?1:m.m0;m.roughness=c&&c[2]?.28:m.r0})}}
// ---------- party and camera
const st={z:0,face:0,party:[],act:null,fx:null,fxT:0,awake:0,wave:0,shake:0,j:0,jv:0};let walkJ=null,t=0,panel=260;
const cp=V(0,2,9),cl=V(0,1.4,0),gp=V(),gl=V();let shot='title';
const lineup=()=>{const n=st.party.length;return st.party.map((h,i)=>[(i-(n-1)/2)*(n>3?1.05:1.2),(i%2)*.55])};
function party(ids){for(const k in heroes)heroes[k].visible=ids.includes(k);st.party=ids.map(k=>heroes[k])}
function walk(z,d){putCups(st.z,z);return new Promise(r=>{walkJ={a:st.z,b:z,d,k:0,r}})}
function frameShot(){const A=cam.aspect,w=max(1,.86/A),z=st.z;
 if(shot=='title'){gp.set(.5,1.5,z+4.6+3.2*w);gl.set(0,1.75,z)}
 else if(shot=='go'){gp.set(.9,3.1,z+4+4.1*w);gl.set(.1,1.4,z-5)}
 else if(shot=='monster'){gp.set(.5,3.6,z+3+4*w);gl.set(.25,1.9,-128)}
 else if(shot=='party'){gp.set(.7,4.4,-128+8+5.6*w);gl.set(.35,2,-128)}
 else if(shot=='hero'){const h=st.act;gp.set(h.position.x+.5,1.9+H(h.position.x,h.position.z),h.position.z+2.7+1.9*w);gl.set(h.position.x,H(h.position.x,h.position.z)+1.5,h.position.z)}
 gp.y=max(gp.y,H(gp.x,gp.z)+.8)}
function step(d){t+=d;wind.value=t*1.4;
 if(st.j>0||st.jv>0){st.jv-=6.4*d;st.j+=st.jv*d;if(st.j<=0){st.j=0;st.jv=0;const L=lineup();st.party.forEach((h,i)=>burst(h.position.x,h.position.y,h.position.z,'dust',14))}}stepCup(d);
 if(walkJ){const j=walkJ;j.k=min(1,j.k+d/j.d);st.z=mix(j.a,j.b,j.k<.5?2*j.k*j.k:1-2*(1-j.k)**2);if(j.k>=1){walkJ=null;j.r()}}
 const L=lineup(),mv=walkJ?1:0;st.fxT+=d;
 st.party.forEach((h,i)=>{h.f=mix(h.f||0,h===st.act&&shot=='hero'?1.9:0,min(1,d*4));const x=L[i][0],z=st.z+L[i][1]+h.f,ph=t*5+i*1.4,fly=z<CZ+4.9&&z>CZ-4.9;let y=surf(x,z)+(mv&&!fly?abs(sin(ph))*.34:0);const up=max(0,st.j-(i%2)*.12);if(up>0)y=surf(x,z)+up;h.position.set(x,y,z);
  let dr=st.face-h.rotation.y;h.rotation.y+=dr*min(1,d*5);const sw=mv&&!up?sin(ph)*.6:0;h.legs[0].rotation.x=fly||up>0?-.7:sw;h.legs[1].rotation.x=fly||up>0?.6:-sw;h.arms.forEach((a,k)=>{a.rotation.x=h.ax[k]+(k?sw:-sw)*(k&&h.ax[1]?.25:.7)+sin(t*1.5+i)*.04-(st.wave?1.9+sin(t*7+i+k)*.4:up>0?1.5:0)});
  h.b.position.y=0;h.b.rotation.set(0,0,0);h.head.rotation.y=mv?0:sin(t*.7+i*2)*.22;h.b.scale.y=1+sin(t*2+i)*.006;
  const hop=st.wave?abs(sin(t*3.4+i*.9))*.55:0;h.b.position.y=hop;
  if(h===st.act&&st.fx){const u=min(1,st.fxT/(st.fx=='bad'?2.1:1.2));if(st.fx=='bad'){h.b.position.y=sin(u*PI)*1.5;h.b.rotation.z=calm?0:u*PI*2;h.b.position.x=-sin(u*PI*2)*.95;h.b.position.y+=(1-cos(u*PI*2))*.9;if(u>=1&&!h.dn){h.dn=1;burst(x,y,z,'dust',60)}}else h.b.position.y=sin(u*PI)*.9;}
  else h.b.position.x=0;
  if(mv&&!fly&&!up&&sin(ph)*sin(ph-d*5)<0)burst(x,y,z,'dust',6)});
 if(prizeT>=0){prizeT+=d;const h=st.act,u=min(1,prizeT/2.6);pz.visible=u<1;pz.position.set(h.position.x-.55,h.position.y+1.3+sm(0,.6,u)*1.3,h.position.z+.1);pz.rotation.y=t*3;pz.scale.setScalar(1.3*sm(0,.15,u)*(1-sm(.88,1,u)));if(u>=1)prizeT=-1}
 mon.visible=cake.visible=st.z<-78;
 const br=sin(t*1.5);mon.scale.set(1+br*.012,1+br*.022,1+br*.02);mon.w=mix(mon.w||0,st.awake,min(1,d*3));const bk=st.awake&&(t%4.1)<.13?1:0;mon.eyes.forEach((e,i)=>e.lid.rotation.x=mix(PI*.62,-PI*.3,max(0,(i&&st.awake<1&&st.awake?0:mon.w)-bk)));mon.arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.35+(st.wave?1.7+sin(t*6+i)*.35:0)*mon.w)});mon.position.y=H(-1.9,-128)-.05+(st.wave?abs(sin(t*3))*.35:0);mon.rotation.y=mix(mon.rotation.y,st.wave?.25:.12,d);
 cakeC.forEach((c,i)=>{const f=.85+no(t*9,i*7)*.35;c.f.scale.set(1,f,1)});prize.f.scale.y=.85+no(t*9,3)*.35;
 if(heroes.cat.tail)heroes.cat.tail.rotation.z=sin(t*1.7)*.05;
 // particles
 for(let i=0;i<PN;i++){const o=pv[i];if(o.l<=0)continue;o.l-=d;const k=i*3;o.v.y-=o.g*d;if(o.v.y<-1.1)o.v.y=-1.1;pp[k]+=o.v.x*d;pp[k+1]+=o.v.y*d;pp[k+2]+=o.v.z*d;if(o.l<=0||(o.g==1.6&&pp[k+1]<-3))pp[k+1]=-999}pg.attributes.position.needsUpdate=true;
 // camera
 frameShot();const s=1-exp(-d*(mv?3.2:2));cp.lerp(gp,s);cl.lerp(gl,s);cam.position.copy(cp);if(st.shake>0&&!calm){st.shake-=d;cam.position.x+=sin(t*47)*.05*st.shake;cam.position.y+=sin(t*53)*.05*st.shake}cam.lookAt(cl);
 sun.target.position.set(0,0,st.z-5);sun.position.set(-60,34,st.z+41);earth.position.set(cam.position.x+(cam.aspect<1?20:75),84,cam.position.z-260);earth.ball.rotation.y=2.2+t*.012;
 cryL.intensity+=((st.glow?70:7)-cryL.intensity)*min(1,d*2);cryM.emissiveIntensity+=((st.glow?2.2:.3)-cryM.emissiveIntensity)*min(1,d*2);
 crumbM.emissive.setHex(st.crumb?0xffb03a:0);crumbM.emissiveIntensity=st.crumb?1.2+sin(t*4)*.4:0;stepDice(d,t)}
function draw(){R.clear();R.render(S,cam);if(dn){R.clearDepth();const b=D.background;R.render(D,dc)}}
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(min(devicePixelRatio||1,q));R.setSize(w,h,false);for(const c of[cam,dc]){c.aspect=w/h;c.setViewOffset(w,h,0,panel*.5,w,h)}cam.fov=w<h?50:42;const k=max(1.15,.95/(w/h));dc.position.set(0,8.4*k,6.8*k);dc.lookAt(0,.6,0);cam.updateProjectionMatrix();dc.updateProjectionMatrix()}
let q=2,last=0,slow=0,on=true,fr=0;
const po=document.getElementById('panel');new ResizeObserver(()=>{panel=po.offsetHeight;size()}).observe(po);addEventListener('resize',size);panel=po.offsetHeight;size();
function loop(n){if(on)requestAnimationFrame(loop);else return;const d=min(.05,(n-last)/1000||.016);if(fr++>30&&n-last>36)slow++;last=n;if(slow>50&&q>1){q=q>1.5?1.4:1;slow=0;size()}step(d);draw()}
party(['wizard','cat','pirate','robot']);step(.016);cp.copy(gp);cl.copy(gl);requestAnimationFrame(loop);
return{theme,suit,set onCup(f){onCup=f},jump(){if(walkJ&&st.j<=0){st.jv=5.6;st.j=.01;return 1}},get walking(){return!!walkJ},st,party,walk,showDice,roll,burst,lightCake,blow,heroes,mon,cake,step,draw,H,
 stop(){on=false},shot(s,cut){shot=s;if(cut){frameShot();cp.copy(gp);cl.copy(gl)}},
 fx(id,k){st.act=heroes[id];st.act.dn=0;st.fx=k;st.fxT=0;const p=st.act.position;if(k=='good'){burst(p.x,p.y+1,p.z,'star',60);prizeT=0}else if(k){burst(p.x,p.y,p.z,'dust',50);st.shake=.6}}}
})();
