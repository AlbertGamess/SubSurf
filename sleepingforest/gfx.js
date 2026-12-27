/* Shared graphics: noise, painted textures, materials, particles, final image */
const TAU=Math.PI*2,V3=THREE.Vector3,col=h=>new THREE.Color(h);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,sst=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
let rs=1;const srand=s=>{rs=(s*7919+17)%2147483646+1},rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* tiling value noise */
const HT=new Float32Array(65536);{let s=99;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;HT[i]=s/2147483647}}
const vn=(x,y,p)=>{const xi=Math.floor(x),yi=Math.floor(y);let u=x-xi,v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);
  const w=a=>((a%p)+p)%p,h=(a,b)=>HT[(w(a)*157+w(b)*7919+p*31)&65535];
  return mix(mix(h(xi,yi),h(xi+1,yi),u),mix(h(xi,yi+1),h(xi+1,yi+1),u),v)};
const fbm=(x,y,p,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x*p,y*p,p);t+=a;a*=.5;p*=2}return s/t};

const TX={};
const finish=(t,srgb)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
const surface=(n,hf,cf,str)=>{const H=new Float32Array(n*n),a=new Uint8Array(n*n*4),b=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)H[y*n+x]=hf(x/n,y/n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,h=H[y*n+x],c=cf(h,x/n,y/n);a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2];a[i+3]=clamp(h,0,1)*255;
    let dx=(H[y*n+(x+n-1)%n]-H[y*n+(x+1)%n])*str,dy=(H[((y+n-1)%n)*n+x]-H[((y+1)%n)*n+x])*str;const l=1/hyp(dx,dy,1);b[i]=(dx*l*.5+.5)*255;b[i+1]=(dy*l*.5+.5)*255;b[i+2]=(l*.5+.5)*255;b[i+3]=255}
  return[finish(new THREE.DataTexture(a,n,n),1),finish(new THREE.DataTexture(b,n,n))]};
/* cut-out pictures: leaves, needles, flowers. Transparent texels keep the leaf colour so edges stay clean */
const card=(n,f,fr)=>{const c=document.createElement('canvas');c.width=c.height=n;const k=c.getContext('2d',{willReadFrequently:true});k.scale(n,n);f(k);const d=k.getImageData(0,0,n,n).data;
  for(let i=0;i<d.length;i+=4)if(d[i+3]<30){d[i]=fr[0];d[i+1]=fr[1];d[i+2]=fr[2]}const t=finish(new THREE.DataTexture(new Uint8Array(d.buffer),n,n),1);if(n>=512){const m=new Uint8Array(n*n*4),L=(x,y)=>{const i=(((y+n)%n)*n+(x+n)%n)*4;return d[i+3]>90?d[i]/255:.1};for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,a=(L(x-1,y)-L(x+1,y))*2.4,b=(L(x,y-1)-L(x,y+1))*2.4,q=1/hyp(a,b,1);m[i]=(a*q*.5+.5)*255;m[i+1]=(b*q*.5+.5)*255;m[i+2]=(q*.5+.5)*255;m[i+3]=255}t.nm=finish(new THREE.DataTexture(m,n,n))}return t};
const oneLeaf=(k,x,y,a,l,w,c1,c2,shape)=>{k.save();k.translate(x,y);k.rotate(a);const g=k.createLinearGradient(-w,0,w,0);g.addColorStop(0,c1);g.addColorStop(.5,c2);g.addColorStop(.52,c1);g.addColorStop(1,c2);k.fillStyle=g;k.beginPath();
  if(shape==='maple'){for(let i=0;i<=20;i++){const t=i/20*TAU,r=l*(.42+.3*Math.abs(Math.cos(t*2.5))+(i%2?.14:0));k.lineTo(Math.sin(t)*r*.8,-l*.5-Math.cos(t)*r*.8)}}
  else{k.moveTo(0,0);k.bezierCurveTo(-w,-l*.3,-w*.8,-l*.75,0,-l);k.bezierCurveTo(w*.8,-l*.75,w,-l*.3,0,0)}k.fill();
  k.strokeStyle='#ffffff55';k.lineWidth=.003;k.beginPath();k.moveTo(0,0);k.lineTo(0,-l*.9);for(let i=1;i<5;i++){k.moveTo(0,-l*i*.18);k.lineTo(w*.5,-l*(i*.18+.14));k.moveTo(0,-l*i*.18);k.lineTo(-w*.5,-l*(i*.18+.14))}k.stroke();k.restore()};
const gray=v=>{v=v|0;return`rgb(${v},${v},${v})`};
/* cells for cobbles and pebbles: nearest and second nearest centre */
const cells=(x,y,n)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const p=((i+u)%n+n)%n,q=((j+v)%n+n)%n,k=(p*157+q*7919+n*13)&65535,dx=i+u+.15+HT[k]*.7-x,dy=j+v+.15+HT[(k+977)&65535]*.7-y,d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d;id=HT[(k+4099)&65535]}else if(d<b)b=d}return[a,b,id]};
const FINE=!matchMedia('(pointer:coarse)').matches;
function paintTextures(){srand(5);
  {let st=0,ti=0,ed=0;TX.dirt=surface(FINE?1024:512,(x,y)=>{const w=(vn(x*14,y*14,14)-.5)*.02,A=cells(x+w,y-w,11),B=cells(x-w,y+w,31);let h=fbm(x,y,6,6)*.34+vn(x*90,y*90,90)*.05;st=0;const a=A[2]>.52?sst(0,.2,A[1]-A[0]):0,b=B[2]>.6?sst(0,.26,B[1]-B[0]):0;if(a>.01&&fbm(x,y,4,2)>.42){h=Math.max(h,.2+a*(.42+A[2]*.2)-A[0]*.16)}if(b>.01)h=Math.max(h,.2+b*.24-B[0]*.1);return h},(h,x,y)=>{const w=(vn(x*14,y*14,14)-.5)*.02,A=cells(x+w,y-w,11),s=h>.43?1:h>.34?.5:0,g=vn(x*150,y*150,150)*22,t=A[2],l=fbm(x,y+.2,9,3);if(s){const v=78+h*120+t*34+g+(fbm(x,y,40,3)-.5)*70;return[v*(1+(t-.75)*.16),v*.98,v*(.97-(t-.75)*.2)].map(q=>clamp(q,0,255))}const v=48+h*190+g;return[v*(1.06+l*.08),v*.93,v*(.82-l*.1)].map(q=>clamp(q,0,255))},9)}
  TX.bark=surface(FINE?1024:512,(x,y)=>{const w=fbm(x,y,4,3)*2.4,r=Math.abs(vn(x*12+w,y*3,12)-.5)*2,r2=Math.abs(vn(x*24+w*2,y*8,24)-.5)*2;return Math.pow(r,.55)*.6+Math.pow(r2,.7)*.25+fbm(x,y,32,3)*.2},(h,x,y)=>{const v=34+h*205,l=fbm(x+.3,y,6,4),m=l>.6?(l-.6)*170:0;return[v+m*.5,v*.97+m*.9,v*.9+m*.4].map(q=>clamp(q,0,255))},9);
  TX.rock=surface(512,(x,y)=>{const a=fbm(x,y,4,6),c=Math.abs(fbm(x+.5,y,5,4)-.5);return a*.75+Math.min(.12,c)*2.4},(h,x,y)=>{const v=40+h*190,l=fbm(x,y+.4,9,4);return l>.62?[v*1.05+12,v*1.05+14,v*.88]:[v,v,v*1.01]},9);
  TX.water=surface(256,(x,y)=>fbm(x,y,6,4),h=>[h*255,h*255,h*255],9);
  /* lawn seen from above */
  {const c=document.createElement('canvas');c.width=c.height=1024;const k=c.getContext('2d');k.scale(2,2);k.fillStyle='rgb(58,52,42)';k.fillRect(0,0,512,512);k.lineCap='round';
   for(let i=0;i<24000;i++){const x=rnd()*512,y=rnd()*512,a=rnd()*TAU,l=6+rnd()*15,v=Math.min(228,58+rnd()*155*(i/24000+.25)),dr=rnd();k.strokeStyle=dr<.09?`rgb(${v*1.12|0},${v*.95|0},${v*.66|0})`:`rgb(${v*(.9+rnd()*.12)|0},${v|0},${v*(.78+rnd()*.2)|0})`;k.lineWidth=.45+rnd()*1.1;for(const u of[0,-512])for(const w of[0,-512]){if(x+u>-24&&y+w>-24){k.beginPath();k.moveTo(x+u,y+w);k.lineTo(x+u+Math.cos(a)*l,y+w+Math.sin(a)*l);k.stroke()}}}
   TX.lawn=finish(new THREE.CanvasTexture(c),1)}
  const cluster=(sh,n,l,w)=>card(512,k=>{k.strokeStyle='#6b5a48';k.lineWidth=.012;for(let i=0;i<6;i++){const a=i/6*TAU;k.beginPath();k.moveTo(.5,.5);k.lineTo(.5+Math.cos(a)*.3,.5+Math.sin(a)*.3);k.stroke()}
    for(let i=0;i<n;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*.37*(1-i/n*.25),v=(78+130*i/n+rnd()*40);if(i>n*.3){k.globalAlpha=.4;oneLeaf(k,.5+Math.cos(a)*r+.008,.5+Math.sin(a)*r+.014,a+Math.PI/2,l,w,'#101010','#101010',sh);k.globalAlpha=1}oneLeaf(k,.5+Math.cos(a)*r,.5+Math.sin(a)*r,a+Math.PI/2+(rnd()-.5)*1.3,l*(.8+rnd()*.4),w,gray(v*.86),gray(v),sh)}},[150,150,150]);
  TX.leaf=cluster('oval',105,.115,.036);TX.maple=cluster('maple',62,.125,.04);TX.one=card(128,k=>oneLeaf(k,.5,.95,0,.9,.3,'#8f8f8f','#c4c4c4','oval'),[150,150,150]);
  TX.pine=card(256,k=>{k.lineCap='round';k.strokeStyle='#8a7058';k.lineWidth=.018;k.beginPath();k.moveTo(.5,1);k.lineTo(.5,.05);k.stroke();const tw=(x,y,a,l)=>{for(let i=0;i<l*150;i++){const t=i/(l*150),px=x+Math.cos(a)*l*t,py=y+Math.sin(a)*l*t;for(const s of[-1,1]){const v=105+rnd()*125;k.strokeStyle=gray(v);k.lineWidth=.006;const b=a+s*.75,q=.055*(1.15-t);k.beginPath();k.moveTo(px,py);k.lineTo(px+Math.cos(b)*q,py+Math.sin(b)*q);k.stroke()}}};
    for(let i=0;i<10;i++){const y=.97-i*.088,l=.42*(1-i/11);tw(.5,y,-Math.PI/2-.95,l);tw(.5,y,-Math.PI/2+.95,l)}tw(.5,.35,-Math.PI/2,.32)},[150,150,150]);
  TX.fern=card(512,k=>{k.strokeStyle='#8a7a58';k.lineWidth=.012;k.beginPath();k.moveTo(.5,1);k.lineTo(.5,.04);k.stroke();for(let i=0;i<30;i++){const t=i/30,y=1-t*.95,l=.4*Math.pow(Math.sin(Math.PI*(.1+t*.88)),.8);for(const s of[-1,1]){const a=-Math.PI/2+s*(1.3-t*.45),dx=Math.cos(a),dy=Math.sin(a),n=Math.max(4,l*40|0),v0=95+t*80+rnd()*25;k.strokeStyle=gray(v0*.8);k.lineWidth=.005;k.beginPath();k.moveTo(.5,y);k.lineTo(.5+dx*l,y+dy*l);k.stroke();for(let j=0;j<n;j++){const u=(j+.5)/n,z=.036*(1.05-u)*(.6+l);for(const q of[-1,1])oneLeaf(k,.5+dx*l*u,y+dy*l*u,a+Math.PI/2+q*1.05,z,.0075,gray(v0*(.8+rnd()*.2)),gray(v0*1.12),'oval')}}}},[140,140,140]);
  TX.flower=card(256,k=>{k.strokeStyle='#4d6a35';k.lineWidth=.018;k.beginPath();k.moveTo(.5,1);k.quadraticCurveTo(.45,.7,.5,.38);k.stroke();k.fillStyle='#5a7a3c';for(const[a,b,r]of[[.42,.78,-.9],[.57,.66,.8]]){k.beginPath();k.ellipse(a,b,.028,.1,r,0,TAU);k.fill()}for(let q=0;q<2;q++)for(let i=0;i<13;i++){k.save();k.translate(.5,.34);k.scale(1,.86);k.rotate((i+q*.5)/13*TAU);const v=q?235+rnd()*20:170+rnd()*30,g=k.createLinearGradient(0,0,0,-.25);g.addColorStop(0,gray(v*.62));g.addColorStop(.5,gray(v*.92));g.addColorStop(1,gray(v));k.fillStyle=g;k.beginPath();k.ellipse(0,-.15,.03,.1+rnd()*.018,0,0,TAU);k.fill();k.restore()}for(let i=0;i<70;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*.066;k.fillStyle=`rgb(${190+rnd()*50|0},${130+rnd()*50|0},${20+rnd()*30|0})`;k.beginPath();k.arc(.5+Math.cos(a)*r,.34+Math.sin(a)*r*.85,.011,0,TAU);k.fill()}},[210,210,210]);
}

/* shadows: crisp where things touch the ground, softer the higher the leaf that casts them */
{const c=THREE.ShaderChunk.shadowmap_pars_fragment,a='#if defined( SHADOWMAP_TYPE_PCF )',i=c.indexOf(a),j=c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');THREE.ShaderChunk.shadowmap_pars_fragment=c.slice(0,i+a.length)+`
 vec2 tx_=1./shadowMapSize;float an_=6.2832*fract(sin(dot(shadowCoord.xy*shadowMapSize*3.7,vec2(12.9898,78.233)))*43758.5453),bl_=0.,bn_=0.;
 for(int i=0;i<5;i++){float g=an_+float(i)*2.4,r=sqrt((float(i)+.5)/5.)*7.;float d=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*r*tx_));if(d<shadowCoord.z){bl_+=d;bn_+=1.;}}
 if(bn_>0.){float pn_=clamp((shadowCoord.z-bl_/bn_)*200.,1.1,9.);shadow=0.;for(int i=0;i<9;i++){float g=an_+float(i)*2.4,r=sqrt((float(i)+.5)/9.)*pn_;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(g),sin(g))*r*tx_,shadowCoord.z-.00006*pn_);}shadow/=9.;}
 `+c.slice(j)}
/* uniforms every material can see */
const U={uT:{value:0},uP:{value:new V3},uTree:{value:new THREE.Vector2},uWake:{value:0},uEdge:{value:new THREE.Color},uSleep:{value:new THREE.Color},uRes:{value:new THREE.Vector2(1,1)},uPS:{value:new V3},
  uFog:{value:new THREE.Color},uFd:{value:.03},uSunC:{value:new THREE.Color},uSunD:{value:new V3(0,1,0)},uSky:{value:new THREE.Color},uWet:{value:0},uFr:{value:0},tHis:{value:null},uPV:{value:new THREE.Matrix4},uHk:{value:0},uRip:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,0,0,0))},tH:{value:null},uN:{value:80},tNo:{value:null}};
const VH='varying vec3 vWP;uniform float uT;uniform vec3 uP;uniform float uN;uniform sampler2D tH;\n';
const FH='varying vec3 vWP;uniform float uT;uniform vec3 uP;uniform vec2 uTree;uniform float uWake;uniform vec3 uEdge;uniform vec3 uSleep;uniform vec2 uRes;uniform vec3 uPS;uniform float uN;uniform vec3 uSunC;uniform vec3 uSunD;uniform vec3 uSky;uniform float uWet;uniform float uFr;uniform sampler2D tNo;\n';
const FLAT=THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : ?- ?1\.0/,'1.0');
const WAKE=`{float d_=distance(vWP.xz,uTree),w_=1.-smoothstep(uWake-3.5,uWake,d_);float l_=dot(diffuseColor.rgb,vec3(.3,.6,.1));
 diffuseColor.rgb=mix(mix(vec3(l_),diffuseColor.rgb,.66)*uSleep,diffuseColor.rgb,w_);}`;
const EDGE='{float e_=exp(-abs(distance(vWP.xz,uTree)-uWake)*1.4);totalEmissiveRadiance+=uEdge*e_*(diffuseColor.rgb+.08);}';
/* things between the camera and the fox dissolve so you never lose sight of it */
const FADE=`{float z_=1./gl_FragCoord.w;vec2 q_=gl_FragCoord.xy/uRes*2.-1.;q_-=uPS.xy;q_.x*=uRes.x/uRes.y;float r_=length(q_*vec2(1.,.85));
 float k_=smoothstep(4.6,3.,z_);if(uPS.z>0.&&vWP.y>.35){k_=max(k_,smoothstep(uPS.z*.74,uPS.z*.6,z_));if(z_<uPS.z-.3)k_=max(k_,smoothstep(.62,.34,r_));}
 if(k_>0.&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy)+uFr*5.588,vec2(.06711,.00584))))<k_*1.02)discard;}`;
const patch=(m,key,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  let v=s.vertexShader,f=s.fragmentShader;
  if(o.n)v=v.replace('#include <beginnormal_vertex>',o.n);
  v=v.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.v||''));
  v=v.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;\n#endif\nvWP=(modelMatrix*w_).xyz;}');
  if(o.nm)f=f.replace('#include <normal_fragment_maps>',o.nm);
  if(o.flat)f=f.replace('#include <normal_fragment_begin>',FLAT);
  if(o.map)f=f.replace('#include <map_fragment>',o.map);
  f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+(o.c||'')+(o.env?WAKE:''));
  f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+(o.e||'')+(o.env?EDGE:''));
  /* clouds drift over the land, leaves let the sun through */
  if(o.env)f=f.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float cl_=mix(.38,1.12,smoothstep(.36,.6,texture2D(tNo,vWP.xz*.0125+uT*vec2(.0042,.0017)).r*.75+texture2D(tNo,vWP.xz*.034+uT*.006).r*.25));reflectedLight.directDiffuse*=cl_;
  ${o.flat?'vec3 V_=normalize(cameraPosition-vWP);reflectedLight.directDiffuse+=uSunC*pow(max(dot(normal,normalize(normalize(vViewPosition)+(viewMatrix*vec4(uSunD,0.)).xyz)),0.),24.)*.055*cl_;float b_=pow(clamp(dot(-V_,uSunD)*.5+.62,0.,1.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.12,.55)*uSunC*b_*.2*cl_;':''}}`);
  if(o.fade)f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+FADE);
  if(o.cut)f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+o.cut);
  s.vertexShader=VH+(o.vh||'')+'\n'+v;s.fragmentShader=FH+(o.fh||'')+'\n'+f};
  m.customProgramCacheKey=()=>key;m.uu=o.u;return m};
const SWAY='{vec3 i_=vec3(0.);\n#ifdef USE_INSTANCING\ni_=instanceMatrix[3].xyz;\n#endif\nfloat a_=uT*1.25+i_.x*.6+i_.z*.4,y_=max(position.y,0.);transformed.x+=(sin(a_)*.022+sin(a_*2.7+position.z*3.)*.012)*y_;transformed.z+=sin(a_*.8+position.x*2.)*.014*y_;}';
const leafMat=(map,key,glow=0)=>patch(new THREE.MeshLambertMaterial({map,normalMap:map.nm||null,normalScale:new THREE.Vector2(.9,.9),alphaTest:.42,side:THREE.DoubleSide,vertexColors:true}),'leaf'+key+glow,{env:1,flat:1,fade:1,v:SWAY,e:`totalEmissiveRadiance+=diffuseColor.rgb*${(.03+glow).toFixed(2)};`});
const solidMat=(t,c,key,o={})=>patch(new THREE.MeshLambertMaterial({map:t&&t[0],normalMap:t&&t[1],normalScale:new THREE.Vector2(1.5,1.5),color:c,vertexColors:!!o.vc}),'solid'+key,{env:o.env!==0,fade:o.fade,v:o.sway?SWAY:'',c:o.c,e:o.e,u:o.u,fh:o.fh});

/* ---------- particles: one draw call, alpha 0 = light, alpha 1 = smoke ---------- */
class Dots{constructor(n){this.n=n;const g=this.g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
  this.a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.a.usage=this.b.usage=THREE.DynamicDrawUsage;g.setAttribute('a',this.a);g.setAttribute('b',this.b);
  this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
   vertexShader:'attribute vec4 a,b;varying vec2 q;varying vec4 c;void main(){q=position.xy;c=b;vec4 p=viewMatrix*vec4(a.xyz,1.);p.xy+=position.xy*a.w;gl_Position=projectionMatrix*p;}',
   fragmentShader:'varying vec2 q;varying vec4 c;void main(){float r=length(q);if(r>1.)discard;float k=pow(1.-r,2.2)+smoothstep(.22,.05,r)*(1.-c.a);gl_FragColor=vec4(c.rgb*k,c.a*pow(1.-r,1.2));}'}));
  this.mesh.frustumCulled=false;this.mesh.renderOrder=9;this.i=0}
 put(x,y,z,s,c,k=1,al=0){if(this.i>=this.n)return;const i=this.i++*4,a=this.a.array,b=this.b.array;a[i]=x;a[i+1]=y;a[i+2]=z;a[i+3]=s;b[i]=c.r*k;b[i+1]=c.g*k;b[i+2]=c.b*k;b[i+3]=al}
 flush(){this.g.instanceCount=this.i;this.a.needsUpdate=this.b.needsUpdate=true;this.i=0}}

/* ---------- final image: glow, filmic colour, soft corners ---------- */
class Post{constructor(r){this.r=r;const o={type:THREE.HalfFloatType,depthBuffer:false},T=(q=o)=>new THREE.WebGLRenderTarget(4,4,q);this.s=T({type:THREE.HalfFloatType});this.s.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
  this.b=[0,1,2,3,4,5].map(()=>T());this.a=[0,1].map(()=>T({depthBuffer:false}));this.l=[0,1].map(()=>T());this.m=T();this.h=[0,1].map(()=>T());this.fine=1;this.n=0;this.cut=1;this.pv=new THREE.Matrix4;this.vp=new THREE.Matrix4;this.iv=new THREE.Matrix4;this.sun=null;
  this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene;this.sc.add(this.q);
  const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(u,f)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,q])=>[k,{value:q}])),vertexShader:V,fragmentShader:'varying vec2 v;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}'+f,depthTest:false,depthWrite:false}),v2=()=>new THREE.Vector2,m4=()=>new THREE.Matrix4;
  this.br=M({t:null,p:v2()},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 s=min(texture2D(t,v+o*p).rgb,vec3(9.));float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(1.05,2.8,l);}gl_FragColor=vec4(c*.25,1.);}');
  this.bl=M({t:null,d:v2()},'uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v)*.227;c+=(texture2D(t,v+d*1.385)+texture2D(t,v-d*1.385))*.316;c+=(texture2D(t,v+d*3.23)+texture2D(t,v-d*3.23))*.0703;gl_FragColor=c;}');
  /* how much sky each point can see */
  this.ao=M({t:null,p:new THREE.Vector4,s:v2(),fr:0},`uniform sampler2D t;uniform vec4 p;uniform vec2 s;uniform float fr;float Z(vec2 u){float n=texture2D(t,u).r*2.-1.;return 2.*p.x*p.y/(p.y+p.x-n*(p.y-p.x));}vec3 Q(vec2 u){float z=Z(u);return vec3((u*2.-1.)*p.zw*z,-z);}
   void main(){vec3 P=Q(v);if(-P.z>42.){gl_FragColor=vec4(1.);return;}vec2 e=s;vec3 a=Q(v+vec2(e.x,0.))-P,a2=P-Q(v-vec2(e.x,0.)),b=Q(v+vec2(0.,e.y))-P,b2=P-Q(v-vec2(0.,e.y));a=abs(a.z)<abs(a2.z)?a:a2;b=abs(b.z)<abs(b2.z)?b:b2;vec3 N=normalize(cross(a,b));
   float w=6.2832*ign(gl_FragCoord.xy+fr*5.588),o=0.;for(int i=0;i<10;i++){float k=(float(i)+fract(w+fr*.618))/10.,g=w+float(i)*2.4,r=(i<5?.42:1.25)/(-P.z*p.w)*.5;vec2 d=vec2(cos(g)*p.w/p.z,sin(g))*k*r;vec3 V=Q(v+d)-P;float l=dot(V,V),R_=i<5?.4:2.2;o+=max(0.,dot(V,N)-.018-.002*-P.z)/(l+.03+(i<5?0.:.25))*smoothstep(R_,R_*.2,l)*(i<5?1.:1.6);}
   gl_FragColor=vec4(vec3(clamp(1.-o*.15,0.,1.)),1.);}`);
  /* real beams: walk through the air and ask the shadow map whether the sun reaches each spot */
  this.vo=M({dt:null,sm:null,no:null,ivp:m4(),sM:m4(),cp:new V3,sC:new THREE.Color,sD:new V3,fr:0,k:1,T:0},`uniform sampler2D dt,sm,no;uniform mat4 ivp,sM;uniform vec3 cp,sC,sD;uniform float fr,k,T;
   void main(){vec4 p=ivp*vec4(v*2.-1.,texture2D(dt,v).r*2.-1.,1.);vec3 r=p.xyz/p.w-cp;float L=length(r);vec3 d=r/L;float t1=min(L,36.),t0=cp.y>8.?(d.y<0.?(8.-cp.y)/d.y:99.):0.;if(t0>=t1){gl_FragColor=vec4(0.);return;}
   float st=(t1-t0)/14.,j=ign(gl_FragCoord.xy+fr*5.588),s=0.;for(int i=0;i<14;i++){vec3 q=cp+d*(t0+(float(i)+j)*st);vec4 c=sM*vec4(q,1.);float lit=.12;if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.)lit=step(c.z-.0025,dot(texture2D(sm,c.xy),vec4(5.9371814e-8,1.51991844e-5,.00389099121,.99609375)));
    float n=texture2D(no,q.xz*.045+vec2(T*.006,q.y*.05)).r;s+=lit*exp(-max(q.y,0.)*.16)*(.12+1.9*smoothstep(.38,.72,n));}
   float g=.62,c=dot(d,sD),h=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.42+.05;gl_FragColor=vec4(sC*(s*st*h*k),1.);}`);
  this.mi=M({t:null,ao:null,vo:null,f:1},'uniform sampler2D t,ao,vo;uniform float f;void main(){vec3 s=max(texture2D(t,v).rgb,vec3(0.));if(f>.5){float A=mix(texture2D(ao,v).r,1.,smoothstep(1.4,3.2,max(s.r,max(s.g,s.b))));s*=mix(vec3(.1,.12,.17),vec3(1.),A);vec3 L=texture2D(vo,v).rgb;s=s*(1.-min(.35,dot(L,vec3(.25))))+L;}gl_FragColor=vec4(min(s,vec3(40.)),1.);}');
  /* many slightly shifted frames become one clean one */
  this.ta=M({t:null,h:null,dt:null,ivp:m4(),pvp:m4(),px:v2(),rs:1},`uniform sampler2D t,h,dt;uniform mat4 ivp,pvp;uniform vec2 px;uniform float rs;vec3 f(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 g(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
   void main(){vec3 c=f(texture2D(t,v).rgb),m=c,q=c*c;vec2 bu=v;float bd=texture2D(dt,v).r;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){if(x==0&&y==0)continue;vec2 u=v+vec2(x,y)*px;vec3 s=f(texture2D(t,u).rgb);m+=s;q+=s*s;if(x*y!=0){float d=texture2D(dt,u).r;if(d<bd){bd=d;bu=u;}}}
   m/=9.;vec3 sg=sqrt(max(q/9.-m*m,0.));vec4 w=ivp*vec4(bu*2.-1.,bd*2.-1.,1.);vec4 p=pvp*vec4(w.xyz/w.w,1.);vec2 u=p.xy/p.w*.5+.5+(v-bu);float a=.085+min(.12,length((u-v)/px)*.012);if(rs>.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.){gl_FragColor=vec4(g(c),1.);return;}
   vec3 o=f(texture2D(h,u).rgb),e=sg*1.25+.004,k=(o-m)/e;float l=max(abs(k.x),max(abs(k.y),abs(k.z)));if(l>1.)o=m+(o-m)/l;gl_FragColor=vec4(g(mix(o,c,a)),1.);}`);
  this.fi=M({t:null,b1:null,b2:null,d1:null,px:v2(),ex:1,fl:new THREE.Color(0,0,0),hurt:0,dof:.5,fy:.5,T:0,tint:new THREE.Color(1,1,1)},`uniform sampler2D t,b1,b2,d1;uniform vec2 px;uniform float ex,hurt,T,dof,fy;uniform vec3 fl,tint;
   vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){float df=smoothstep(.2,.62,abs(v.y-fy))*dof;vec3 s=texture2D(t,v).rgb,n=(texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb)*.25;s=max(s+clamp((s-n)*.55,-.25*s,.35*s+.02),vec3(0.));
   vec3 c=mix(s,texture2D(d1,v).rgb,df)+texture2D(b1,v).rgb*.3+texture2D(b2,v).rgb*.42;vec2 q=v-.5;float r=dot(q,q);c*=1.-r*.8;c*=ex*tint;
   /* leaves on film are olive, not neon */float gr=max(0.,c.g-max(c.r,c.b));c+=vec3(.3,-.06,.05)*gr;c=film(c);float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.92);c=mix(c,c*c*(3.-2.*c),.6);c=mix(c*vec3(.95,1.,1.08),c*vec3(1.045,1.,.93),smoothstep(.08,.7,l));c=mix(c,vec3(.6,.05,.04),hurt*r*1.5);
   c=pow(clamp(c,0.,1.),vec3(.4545))+fl;c+=(fract(sin(dot(v+T,vec2(12.9,78.2)))*43758.5)-.5)*(.012+.014*(1.-l));gl_FragColor=vec4(c,1.);}`)}
 size(w,h){this.s.setSize(w,h);this.m.setSize(w,h);this.h.forEach(a=>a.setSize(w,h));this.a.forEach(a=>a.setSize(w>>1,h>>1));this.l.forEach(a=>a.setSize(w>>2,h>>2));this.b.forEach((b,i)=>b.setSize(Math.max(2,w>>(i>3?1:i<2?2:4)),Math.max(2,h>>(i>3?1:i<2?2:4))));this.cut=1}
 pass(m,to){this.q.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
 draw(scene,cam){const r=this.r,b=this.b,w=this.s.width,h=this.s.height,n=this.n=(this.n+1)%64,H=(i,k)=>{let f=1,q=0;for(i++;i>0;i=Math.floor(i/k)){f/=k;q+=f*(i%k)}return q-.5},P=cam.projectionMatrix.elements;
  cam.matrixWorldInverse.copy(cam.matrixWorld).invert();this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.iv.copy(this.vp).invert();U.uFr.value=n;U.tHis.value=this.cut?null:this.h[0].texture;U.uPV.value.copy(this.pv);U.uHk.value=this.cut?0:1;
  const j=n%8,k8=P[8],k9=P[9];P[8]+=H(j,2)*2/w;P[9]+=H(j,3)*2/h;r.setRenderTarget(this.s);r.render(scene,cam);P[8]=k8;P[9]=k9;
  const B=(a,c)=>{const u=this.bl.uniforms;u.t.value=a.texture;u.d.value.set(1/a.width,0);this.pass(this.bl,c);u.t.value=c.texture;u.d.value.set(0,1/a.height);this.pass(this.bl,a)};
  const sh=this.sun&&this.sun.shadow.map,fine=this.fine&&sh;if(fine){const u=this.ao.uniforms,y=Math.tan(cam.fov*Math.PI/360);u.t.value=this.s.depthTexture;u.p.value.set(cam.near,cam.far,y*cam.aspect,y);u.s.value.set(1/w,1/h);u.fr.value=n;this.pass(this.ao,this.a[0]);B(this.a[0],this.a[1]);
   const q=this.vo.uniforms;q.dt.value=this.s.depthTexture;q.sm.value=sh.texture;q.no.value=U.tNo.value;q.ivp.value.copy(this.iv);q.sM.value.copy(this.sun.shadow.matrix);q.cp.value.copy(cam.position);q.sC.value.copy(U.uSunC.value);q.sD.value.copy(U.uSunD.value);q.fr.value=n;q.T.value=U.uT.value;q.k.value=this.beam||.02;this.pass(this.vo,this.l[0]);B(this.l[0],this.l[1])}
  {const u=this.mi.uniforms;u.t.value=this.s.texture;u.ao.value=this.a[0].texture;u.vo.value=this.l[0].texture;u.f.value=fine?1:0;this.pass(this.mi,this.m)}
  {const u=this.ta.uniforms;u.t.value=this.m.texture;u.h.value=this.h[0].texture;u.dt.value=this.s.depthTexture;u.ivp.value.copy(this.iv);u.pvp.value.copy(this.pv);u.px.value.set(1/w,1/h);u.rs.value=this.cut;this.pass(this.ta,this.h[1]);this.h.reverse();this.pv.copy(this.vp);this.cut=0}
  const src=this.h[0].texture;this.br.uniforms.t.value=src;this.br.uniforms.p.value.set(1/w,1/h);this.pass(this.br,b[0]);
  B(b[0],b[1]);this.bl.uniforms.t.value=b[0].texture;this.bl.uniforms.d.value.set(1/b[0].width,1/b[0].height);this.pass(this.bl,b[2]);B(b[2],b[3]);B(b[2],b[3]);
  this.bl.uniforms.t.value=src;this.bl.uniforms.d.value.set(1.2/w,0);this.pass(this.bl,b[4]);B(b[4],b[5]);B(b[4],b[5]);
  const u=this.fi.uniforms;u.d1.value=b[4].texture;u.px.value.set(1/w,1/h);u.t.value=src;u.b1.value=b[0].texture;u.b2.value=b[2].texture;this.pass(this.fi,null)}}

/* ---------- mesh building helpers ---------- */
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 v(x,y,z,a,b,c,u,v,k){this.p.push(x,y,z);this.n.push(a,b,c);this.u.push(u,v);if(k)this.c.push(k.r,k.g,k.b);return this.p.length/3-1}
 tube(P,R,s,k){let b=-1,len=0;for(let j=0;j<P.length;j++){const d=P[Math.min(j+1,P.length-1)].clone().sub(P[Math.max(j-1,0)]).normalize(),a=new V3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),c=d.clone().cross(a);if(j)len+=P[j].distanceTo(P[j-1]);
   const s0=this.p.length/3;for(let q=0;q<=s;q++){const t=q/s*TAU,x=Math.cos(t),y=Math.sin(t),nx=a.x*x+c.x*y,ny=a.y*x+c.y*y,nz=a.z*x+c.z*y;this.v(P[j].x+nx*R[j],P[j].y+ny*R[j],P[j].z+nz*R[j],nx,ny,nz,q/s*Math.max(1,Math.round(R[0]*5)),len*.5,k)}
   if(j)for(let q=0;q<s;q++)this.i.push(b+q,b+q+1,s0+q,b+q+1,s0+q+1,s0+q);b=s0}}
 /* flat picture card with a soft normal */
 card(p,x,y,n,k=1,bend=0){k={r:k,g:k,b:k};const s=this.p.length/3;if(!bend||!FINE){for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])this.v(p.x+x.x*a+y.x*b,p.y+x.y*a+y.y*b,p.z+x.z*a+y.z*b,n.x,n.y,n.z,a*.5+.5,.5-b*.5,k);this.i.push(s,s+1,s+2,s,s+2,s+3);return}
  const l=x.length(),f=new V3().crossVectors(x,y).normalize();if(f.dot(n)<0)f.negate();for(const a of[-1,0,1])for(const b of[-1,1]){const h=(a?-bend:bend)*l*.5-(b>0?bend*.35*l:0),t=a*.42/l;this.v(p.x+x.x*a+y.x*b+f.x*h,p.y+x.y*a+y.y*b+f.y*h,p.z+x.z*a+y.z*b+f.z*h,n.x+x.x*t,n.y+x.y*t,n.z+x.z*t,a*.5+.5,.5-b*.5,k)}
  this.i.push(s,s+2,s+3,s,s+3,s+1,s+2,s+4,s+5,s+2,s+5,s+3)}
 done(){const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));if(this.c.length)g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
const rv=()=>{const z=rnd()*2-1,a=rnd()*TAU,r=Math.sqrt(1-z*z);return new V3(r*Math.cos(a),z,r*Math.sin(a))};
/* a tree grown branch by branch */
function growTree(o){const W=new Geo,L=new Geo,tips=[];
  const limb=(p,d,len,r,lv)=>{const n=lv?(lv>1?4:6):10,P=[p.clone()],R=[r*(lv?1:(o.flare||1.7)*1.15)];d=d.clone();for(let i=1;i<=n;i++){d.add(rv().multiplyScalar(o.bend||.16)).add(new V3(0,lv?(o.up??.07):.12,0)).normalize();p=p.clone().addScaledVector(d,len/n);P.push(p);R.push(r*(1-i/n*(lv?.75:.55))*(lv?1:(1+.7*Math.exp(-i*.9))*(1+(rnd()-.5)*.16)))}
    W.tube(P,R,lv?(lv>1?4:6):o.sides||(FINE?12:8));
    if(lv<o.lv){const k=o.kids[lv];for(let i=0;i<k;i++){const t=(lv?.4:o.first||.45)+(1-(lv?.4:o.first||.45))*(i+.6)/k,j=Math.min(n,Math.max(1,Math.round(t*n))),a=i*2.4+rnd()*.8,s=new V3(Math.cos(a),o.rise??.55,Math.sin(a)).multiplyScalar(o.open||.9).add(d.clone().multiplyScalar(.35)).normalize();limb(P[j],s,len*(o.shrink||.6)*(.8+rnd()*.4),R[j]*.72,lv+1)}}
    if(lv>=o.lv||lv>=(o.tipFrom||1))tips.push(p,P[n-1])};
  limb(new V3(0,-.25,0),new V3(0,1,0),o.h,o.r,0);
  if(o.roots)for(let i=0;i<o.roots;i++){const a=i/o.roots*TAU+rnd()*.4,P=[],R=[];for(let j=0;j<=6;j++){const t=j/6;P.push(new V3(Math.cos(a+t*.5*(i%2?1:-1))*(o.r*.7+t*o.rl),(1-t)*(1-t)*o.r*1.5-.12,Math.sin(a+t*.5*(i%2?1:-1))*(o.r*.7+t*o.rl)));R.push(o.r*.5*(1-t*.85))}W.tube(P,R,7)}
  const c=new V3;tips.forEach(t=>c.add(t));c.multiplyScalar(1/tips.length);c.y-=.4;
  for(let i=0;i<(o.cards||0);i++){const t=tips[i%tips.length],p=t.clone().add(rv().multiplyScalar(o.fluff*Math.cbrt(rnd()))),n=p.clone().sub(c).normalize().add(new V3(0,.35,0)).normalize(),x=rv().cross(n).normalize(),y=n.clone().lerp(rv(),.5).cross(x).normalize();x.multiplyScalar(o.cs*(.75+rnd()*.5));y.multiplyScalar(x.length());L.card(p,x,y,n,clamp(.34+.75*p.distanceTo(c)/(o.fluff*2.6),.3,1.05)*(.86+rnd()*.28),.55)}
  return{wood:W.done(),leaf:L.done(),tips}}
function growPine(h,w,cs){const W=new Geo,L=new Geo;W.tube([0,.3,.6,1].map(t=>new V3(Math.sin(t*3)*.05,t*h-.2,0)),[.2,.14,.08,.015],7);
  const n=11;for(let i=0;i<n;i++){const t=i/(n-1),y=h*(.17+t*.79),r=w*(1-t*.9),k=Math.round(8-t*4);for(let j=0;j<k;j++){const a=j/k*TAU+i*1.1+rnd()*.3,d=new V3(Math.cos(a),-.42+t*.4,Math.sin(a)).normalize(),x=new V3(-Math.sin(a),(rnd()-.5)*.5,Math.cos(a)).normalize().multiplyScalar(r*.5*cs),u=d.clone().multiplyScalar(-r*.55);L.card(new V3(0,y,0).addScaledVector(d,r*.52),x,u.multiplyScalar(-1),new V3(d.x*.8,.65,d.z*.8).normalize(),(.5+t*.5)*(.85+rnd()*.3),.4)}}
  return{wood:W.done(),leaf:L.done()}}
function bush(n,r,cs){const L=new Geo;for(let i=0;i<n;i++){const d=rv();d.y=Math.abs(d.y);const p=d.clone().multiplyScalar(r*(.55+rnd()*.45));p.y*=.85;const nn=d.clone().add(new V3(0,.5,0)).normalize(),x=rv().cross(nn).normalize(),y=nn.clone().lerp(rv(),.4).cross(x).normalize();L.card(p,x.multiplyScalar(cs),y.multiplyScalar(cs),nn,clamp(p.length()/r,.3,1)*(.45+.55*clamp(p.y/r*1.6,0,1))+.1,.5)}return L.done()}
function hedgeGeo(){const L=new Geo;const F=[[0,1,0,34],[1,0,0,13],[-1,0,0,13],[0,0,1,16],[0,0,-1,8]];for(const[a,b,c,n]of F)for(let i=0;i<n;i++){const u=(rnd()-.5)*1.02,v=(rnd()-.5)*1.02,d=.44+rnd()*.12,p=new V3(a?a*d:u,b?b*d+(rnd()-.5)*.06:v,c?c*d:(a?u:v)),N_=new V3(a,b+.35,c).normalize(),x=rv().cross(N_).normalize(),y=N_.clone().lerp(rv(),.3).cross(x).normalize();L.card(p,x.multiplyScalar(.26),y.multiplyScalar(.26),N_,(.42+.58*clamp(p.y+.55,0,1))*(.85+rnd()*.3))}return L.done()}
function fern(){const L=new Geo;for(let i=0;i<8;i++){const a=i/8*TAU+rnd()*.5,d=new V3(Math.cos(a),.75+rnd()*.3,Math.sin(a)).normalize(),s=.4+rnd()*.15,x=new V3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(s*.55);L.card(d.clone().multiplyScalar(s),x,d.clone().multiplyScalar(s),new V3(d.x*.4,1,d.z*.4).normalize())}return L.done()}
/* the small plants of the forest floor, every leaf bent in space */
const strip=(L,p,d,len,w,curl,tw,k0=.45,k1=1.1,n=4)=>{const s=new V3(-d.z,0,d.x).normalize();let q=p.clone(),v=d.clone().normalize();const b=L.p.length/3;for(let i=0;i<=n;i++){const t=i/n,W=w*Math.pow(Math.sin(Math.PI*(.12+t*.86)),.8),N_=new V3().crossVectors(s,v).normalize();if(N_.y<0)N_.negate();const k=mix(k0,k1,t);for(const a of[-1,0,1]){const e=a?0:-w*.35;L.v(q.x+s.x*W*a+N_.x*e,q.y+s.y*W*a+N_.y*e,q.z+s.z*W*a+N_.z*e,N_.x+s.x*a*.4,N_.y+.25,N_.z+s.z*a*.4,a*.32+.5,.93-t*.86,{r:k,g:k,b:k})}if(i<n){const o=b+i*3;L.i.push(o,o+3,o+1,o+1,o+3,o+4,o+1,o+4,o+2,o+2,o+4,o+5)}v.y-=curl/n;v.applyAxisAngle(new V3(0,1,0),tw/n).normalize();q=q.clone().addScaledVector(v,len/n)}return q};
function rosette(n,len,w,up,curl){const L=new Geo;for(let i=0;i<n;i++){const a=i*2.4+rnd()*.4,q=.6+.4*(i/n);strip(L,new V3(Math.cos(a)*.02,.01,Math.sin(a)*.02),new V3(Math.cos(a),up*(1.25-i/n*.5),Math.sin(a)),len*q*(.85+rnd()*.3),w*q,curl,(rnd()-.5)*.8)}return L.done()}
function reeds(){const L=new Geo,W=new Geo;for(let i=0;i<15;i++){const a=rnd()*TAU,r=rnd()*.3;strip(L,new V3(Math.cos(a)*r,-.25,Math.sin(a)*r),new V3(Math.cos(a)*.22,1,Math.sin(a)*.22),1.1+rnd()*.8,.022+rnd()*.012,.25+rnd()*.7,rnd()-.5,.35,1.15,6)}for(let i=0;i<3;i++){const a=rnd()*TAU,x=Math.cos(a)*.15,z=Math.sin(a)*.15,h=1.15+rnd()*.5;W.tube([new V3(x,-.2,z),new V3(x*1.5,h*.6,z*1.5),new V3(x*2,h,z*2),new V3(x*2.02,h+.02,z*2.02),new V3(x*2.1,h+.2,z*2.1),new V3(x*2.12,h+.22,z*2.12),new V3(x*2.2,h+.34,z*2.2)],[.012,.01,.009,.034,.034,.008,.003],7)}return[L.done(),W.done()]}
function clover(){const L=new Geo;for(let i=0;i<17;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*.34,h=.05+rnd()*.09,p=new V3(Math.cos(a)*r,h,Math.sin(a)*r),k=.7+rnd()*.5,o=rnd()*TAU;for(let j=0;j<3;j++){const b=o+j*2.094,d=new V3(Math.cos(b),.12,Math.sin(b));strip(L,p,d,.075,.036,.5,0,k*.75,k,2)}}return L.done()}
function boulder(s,d=2){let g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,v=new V3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.72+.5*vn(v.x*1.6+s+9,v.y*1.6+v.z*1.6+9,64)+.12*vn(v.x*5+20,v.z*5+v.y*4+s+20,64);p.setXYZ(i,v.x*k,v.y*k*.72,v.z*k)}/* share corners so stones look worn smooth */const m={},I=[],Q=[],T_=[];for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],k=a.map(q=>q.toFixed(3)).join();if(m[k]===undefined){m[k]=Q.length/3;Q.push(...a);T_.push(a[0]*.6+a[1]*.3,a[2]*.6+a[1]*.4)}I.push(m[k])}g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T_,2));g.setIndex(I);g.computeVertexNormals();return g}
