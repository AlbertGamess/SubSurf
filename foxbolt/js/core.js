// ---------- small helpers ----------
const $=id=>document.getElementById(id),TAU=Math.PI*2,R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),
 clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,pick=a=>a[Math.random()*a.length|0],
 sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt)),
 V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h).convertSRGBToLinear(),
 calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('foxbolt-'+k));return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('foxbolt-'+k,JSON.stringify(v))}catch(e){}}};
// ---------- renderer ----------
let ren;try{ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'high-performance'})}catch(e){$('fail').hidden=false;$('menu').hidden=true;throw e}
ren.toneMapping=THREE.NoToneMapping;ren.outputEncoding=THREE.LinearEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.autoClear=false;
let quality=3,pr=Math.min(devicePixelRatio||1,1.75); // 3 everything, 2 no mirror streets, 1 no shadows, 0 no glow
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.2,2400),mirror=new THREE.PerspectiveCamera(70,1,.2,2400);
// The avenue bends. Game logic uses (x = sideways, y = up, s = distance); at() turns that into world space.
const cx=s=>70*(1-Math.cos(s/300))+18*Math.sin(s/110)-18*s/110*Math.exp(-s/60),
 dcx=s=>(cx(s+.5)-cx(s-.5)),
 at=(x,y,s,o=V())=>{const d=dcx(s),n=Math.hypot(1,d);return o.set(cx(s)+x/n,y,-s+x*d/n)},yaw=s=>-Math.atan(dcx(s));
// ---------- shared noise texture: r soft fbm, g fine fbm, b cells, a white ----------
const noiseTex=(()=>{const n=256,d=new Uint8Array(n*n*4);
 const lay=(f,seed)=>{const g=new Float32Array(f*f);let q=seed;for(let i=0;i<f*f;i++){q=(q*16807)%2147483647;g[i]=q/2147483647}
  return(x,y)=>{x*=f/n;y*=f/n;const X=x|0,Y=y|0,u=x-X,v=y-Y,a=u*u*(3-2*u),b=v*v*(3-2*v),X1=(X+1)%f,Y1=(Y+1)%f;return lerp(lerp(g[Y*f+X],g[Y*f+X1],a),lerp(g[Y1*f+X],g[Y1*f+X1],a),b)}};
 const mk=(f,o,s)=>{const L=[];for(let i=0;i<o;i++)L.push(lay(Math.min(256,f<<i),s+i*77));return(x,y)=>{let a=.5,t=0,w=0;for(const l of L){t+=l(x,y)*a;w+=a;a*=.52}return t/w}};
 const A=mk(4,6,11),B=mk(16,5,991),pts=[];for(let i=0;i<64;i++)pts.push([R(n),R(n)]);
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){let m=1e9,m2=1e9;for(const p of pts){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const q=dx*dx+dy*dy;if(q<m){m2=m;m=q}else if(q<m2)m2=q}
  d[i]=clamp((A(x,y)-.5)*1.9+.5,0,1)*255;d[i+1]=clamp((B(x,y)-.5)*1.8+.5,0,1)*255;d[i+2]=clamp((Math.sqrt(m2)-Math.sqrt(m))/16,0,1)*255;d[i+3]=R(255)}
 const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
// ---------- uniforms every surface shares ----------
const c3=()=>({value:new THREE.Color()}),f1=(v=0)=>({value:v});
const U={uT:f1(),uN:{value:noiseTex},fogC:c3(),fogS:c3(),fogD:f1(.002),sunD:{value:V(0,.4,-1).normalize()},sunC:c3(),snow:f1(),moss:f1(),heat:f1(),sea:f1(),air:f1(),lit:f1(.3),neon:f1(),sci:f1(),wet:f1(),ruin:f1(),accA:c3(),accB:c3(),wallA:c3(),wallB:c3(),
 mir:{value:null},mirM:{value:new THREE.Matrix4()},mirOn:f1(1),skyH:c3(),skyM:c3(),skyT:c3(),cloud:f1(.5),cloudC:c3(),cloudD:c3(),stars:f1(),aur:f1(),hole:f1(),volt:f1(),danger:f1()};
const FOGF=`if(sea>.5){float ca=min(texture2D(uN,vWp.xz*.021+vWp.y*.011+uT*.011).b,texture2D(uN,vWp.zx*.027-vWp.y*.009-uT*.014).b);gl_FragColor.rgb*=.8+2.1*pow(smoothstep(.3,.0,ca),2.)*smoothstep(-10.,50.,vWp.y+20.);}{vec3 fv=vWp-cameraPosition;float fd=length(fv);fv/=fd;float ff=1.-exp(-pow(fd*fogD,1.35));ff*=mix(1.,.45,smoothstep(20.,190.,vWp.y));float fs=max(dot(fv,sunD),0.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogC,fogS,pow(fs,5.)*.85),clamp(ff,0.,1.));}`;
const GPARS=`uniform float uT,fogD,snow,moss,heat,sea,air,lit,neon,sci,wet,ruin,volt;uniform sampler2D uN;uniform vec3 fogC,fogS,sunD,sunC,accA,accB,wallA,wallB;varying vec3 vWp,vWn;\n`;
// fx(): adds shared uniforms, sun-lit fog and custom code to a three.js material
function fx(m,o={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
  s.vertexShader='varying vec3 vWp,vWn;uniform float uT;\n'+(o.vp||'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.v||'')).replace('#include <project_vertex>',`#include <project_vertex>
  vec4 wpp=vec4(transformed,1.);vec3 wnn=normal;
  #ifdef USE_INSTANCING
  wpp=instanceMatrix*wpp;wnn=mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));
  #endif
  vWp=(modelMatrix*wpp).xyz;vWn=normalize(mat3(modelMatrix)*wnn);`+(o.v2||''));
  let f=GPARS+(o.fp||'')+'\n'+s.fragmentShader;
  f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+(o.col||'')).replace('#include <fog_fragment>',FOGF+(o.end||''));
  if(o.rough)f=f.replace('#include <roughnessmap_fragment>','float roughnessFactor='+o.rough+';');
  if(o.metal)f=f.replace('#include <metalnessmap_fragment>','float metalnessFactor='+o.metal+';');
  if(o.emis)f=f.replace('#include <emissivemap_fragment>',o.emis);
  if(o.nrm)f=f.replace('#include <normal_fragment_maps>',o.nrm);
  s.fragmentShader=f};m.customProgramCacheKey=()=>o.key||m.uuid;return m}
// Universal material: colour, glow, metal and roughness come from each vertex, so whole machines are one draw call.
const umOpt=(rim)=>({key:'um'+(rim?'r':''),u:rim?{rimC:rim}:{},vp:'attribute vec3 aCol,aMt;varying vec3 vCol,vMt,vOp;\n',v:'vCol=aCol;vMt=aMt;vOp=position;',
 fp:'varying vec3 vCol,vMt,vOp;'+(rim?'uniform vec3 rimC;':'')+'float dt1,sn1;\n',
 col:`vec3 an=abs(vWn);vec2 dq=an.y>.6?vOp.xz:an.x>.6?vOp.zy:vOp.xy;dt1=texture2D(uN,dq*.21).g*.6+texture2D(uN,dq*.9).g*.4;
  diffuseColor.rgb*=vCol*mix(1.,.62+dt1*.76,step(vMt.x,.01));sn1=smoothstep(.35,.75,vWn.y+dt1*.5-.2)*step(vMt.x,.01);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.92,1.),sn1*snow);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.12,.02)*(.5+dt1),moss*smoothstep(.4,.7,dt1*.7+vWn.y*.35)*step(vMt.x,.01)*.0);`,
 rough:'clamp(vMt.z+(dt1-.5)*.35+sn1*snow*.5,.06,1.)',metal:'vMt.y*(1.-sn1*snow)',
 emis:'totalEmissiveRadiance+=vCol*vMt.x;'+(rim?'float fr1=pow(1.-max(dot(normalize(vNormal),normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=rimC*fr1;':'')});
const UM=fx(new THREE.MeshStandardMaterial({color:0xffffff}),umOpt());
// ---------- sky ----------
const SKYF=`uniform vec3 skyH,skyM,skyT,cloudC,cloudD;uniform float cloud,stars,aur,hole;
vec3 skyc(vec3 d){float h=d.y;vec3 c=mix(skyH,skyM,smoothstep(-.02,.22,h));c=mix(c,skyT,smoothstep(.16,.75,h));float s=max(dot(d,sunD),0.);
 c+=sunC*(pow(s,6.)*.13+pow(s,48.)*.3+pow(s,420.)*1.1)*(1.-hole);
 if(stars>0.&&h>-.3){vec2 q=vec2(atan(d.x,-d.z)*3.,asin(clamp(d.y,-1.,1.))*3.);float st=texture2D(uN,q*.6).a;float st2=texture2D(uN,q*1.37+.3).a;c+=stars*(pow(st,60.)*3.+pow(st2,90.)*vec3(1.6,2.2,3.5))*smoothstep(-.1,.3,h+hole);
  float nb=texture2D(uN,q*.06+.1).r*texture2D(uN,q*.13+.6).r;c+=stars*mix(accA,accB,texture2D(uN,q*.05).r)*pow(nb,2.2)*1.5*max(hole,.15);}
 if(aur>0.&&h>.02){vec2 q=d.xz/(h+.25);for(int i=0;i<3;i++){float k=float(i);float w=texture2D(uN,vec2(q.x*.12+k*.31+uT*.004,q.y*.03+k*.17)).r;float b=exp(-abs(w-.5)*26.);c+=aur*b*mix(vec3(.05,.9,.5),vec3(.5,.15,.95),smoothstep(.15,.7,h+w*.2-k*.05))*smoothstep(.04,.22,h)*(.5+.5*texture2D(uN,vec2(q.x*1.6+k,uT*.02)).g)*.55;}}
 if(h>.005&&cloud>0.){vec2 q=d.xz/(h+.13);vec2 a=q*.055+uT*.0012;float n=texture2D(uN,a).r*.62+texture2D(uN,a*3.1+.4).r*.26+texture2D(uN,a*9.3).g*.14;vec2 b=a+sunD.xz*.02;float n2=texture2D(uN,b).r*.62+texture2D(uN,b*3.1+.4).r*.26+texture2D(uN,b*9.3).g*.14;
  float e=1.-cloud*.8;float m=smoothstep(e,e+.3,n);float l=clamp(.55+(n-n2)*3.2,0.,1.);vec3 cc=mix(cloudD,cloudC,l)+sunC*pow(s,10.)*.5*(1.-m*.6);c=mix(c,cc,m*smoothstep(.01,.12,h)*.95);}
 return c;}
vec3 bhole(vec3 d,vec3 c){vec3 bd=normalize(vec3(.05,.52,-1.));vec3 rx=normalize(cross(bd,vec3(.25,1.,0.))),ry=cross(rx,bd);float z=dot(d,bd);if(z<.3)return c;vec2 p=vec2(dot(d,rx),dot(d,ry))/z;float r=length(p);
 float an=atan(p.y,p.x);float hot=1.+.75*sin(an+.6);vec3 o=c*smoothstep(.13,.42,r);
 float ring=smoothstep(.155,.18,r)*smoothstep(.36,.2,r);float sw=texture2D(uN,vec2(an/6.2832*2.+uT*.03/(r+.1),r*2.2)).g*.7+.45;
 o+=vec3(1.,.52,.2)*ring*sw*1.5*hot*(p.y>0.?1.:.6);o+=vec3(1.,.82,.6)*exp(-abs(r-.158)*110.)*3.;
 vec2 q=vec2(p.x,p.y*6.2);float rq=length(q);float a2=atan(q.y,q.x);float dk=smoothstep(.2,.3,rq)*smoothstep(1.05,.35,rq);float s2=texture2D(uN,vec2(a2/6.2832*2.+uT*.05/(rq+.12),rq*1.7)).g;float fr=p.y<.004||r>.15?1.:0.;
 o=mix(o,vec3(0.),step(r,.15)*(1.-dk*fr));o+=mix(vec3(1.,.32,.08),vec3(1.,.86,.62),smoothstep(.7,.25,rq))*dk*fr*(.3+s2*1.4)*1.7*(1.-.55*p.x/.6);return o;}
`;
const skyMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float uT;uniform sampler2D uN;uniform vec3 sunD,sunC,accA,accB;varying vec3 vD;'+SKYF+'void main(){vec3 d=normalize(vD);vec3 c=skyc(d);if(hole>0.)c=bhole(d,c);c+=sunC*smoothstep(.9993,.99965,dot(d,sunD))*9.*(1.-hole);gl_FragColor=vec4(c,1.);}'});
const dome=new THREE.Mesh(new THREE.SphereGeometry(1900,32,20),skyMat);dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);
const envScene=new THREE.Scene(),envMat=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,vertexShader:skyMat.vertexShader,
 fragmentShader:'uniform float uT,neon;uniform sampler2D uN;uniform vec3 sunD,sunC,accA,accB,fogC;varying vec3 vD;'+SKYF+`void main(){vec3 d=normalize(vD);vec3 c=skyc(d);
 float sky=smoothstep(-.02,.1,d.y-.32*abs(d.x)*(.7+.5*texture2D(uN,vec2(atan(d.x,-d.z)*1.4,.3)).a));vec3 b=mix(fogC*.3,skyM*.35,.5);float w=step(.72,texture2D(uN,vec2(atan(d.x,-d.z)*4.,d.y*5.)).a);b+=w*(mix(accA,accB,step(.0,d.x))*neon*1.3+vec3(1.,.6,.3)*.25*(neon+.3));c=mix(b,c,sky);gl_FragColor=vec4(min(c,vec3(6.)),1.);
#include <encodings_fragment>
}`});
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),envMat));
const pmrem=new THREE.PMREMGenerator(ren);let envRT=null;
function bakeEnv(){const old=envRT;envRT=pmrem.fromScene(envScene,.01,.1,100);scene.environment=envRT.texture;if(old)old.dispose()}
// ---------- lights ----------
const sun=new THREE.DirectionalLight(0xffffff,1),hemi=new THREE.HemisphereLight(0xffffff,0x444444,.4),glow=new THREE.PointLight(0x66e0ff,0,34,1.6);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:620});sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;const fill=new THREE.DirectionalLight(0xffffff,.5);fill.position.set(-.35,.55,1);scene.add(sun,sun.target,hemi,glow,fill);
// ---------- film-style finish: glow, sun shafts, speed blur, colour ----------
let W=1,H=1,rtMain,rtMir,bl=[],rtRay;
const HF=THREE.HalfFloatType,rto={type:HF,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
const quadS=new THREE.Scene(),quadC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;quadS.add(quad);
const PV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',pm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:PV,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
const mBright=pm({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;vec3 g(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(.75,2.,l)/(1.+l*.06);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}`),
 mDown=pm({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`),
 mUp=pm({t:{value:null},px:{value:new THREE.Vector2()},k:f1(1)},`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v-vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v-vec2(0.,px.y*2.)).rgb+2.*(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb);gl_FragColor=vec4(c/12.*k,1.);}`),
 mRay=pm({t:{value:null},s:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 s;void main(){vec2 d=(s-v)/20.;vec2 p=v+d*fract(sin(dot(v,vec2(91.7,47.3)))*4375.5);vec3 c=vec3(0.);float w=1.;for(int i=0;i<20;i++){c+=min(texture2D(t,p).rgb,vec3(3.))*w;w*=.93;p+=d;}gl_FragColor=vec4(c/20.,1.);}`),
 mFin=pm({t:{value:null},b:{value:null},r:{value:null},ray:f1(),sp:f1(),fl:f1(),flC:{value:new THREE.Color(1,1,1)},hurt:f1(),tm:f1(),bk:f1(.6),expo:f1(1),lift:{value:new THREE.Color(0,0,0)},gain:{value:new THREE.Color(1,1,1)},sat:f1(1.1),fade:f1(0),asp:f1(1),cen:{value:new THREE.Vector2(.5,.5)}},
 `uniform sampler2D t,b,r;uniform float ray,sp,fl,hurt,tm,bk,expo,sat,fade,asp;uniform vec3 flC,lift,gain;uniform vec2 cen;
 vec3 aces(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23))+tm)*43758.5);}
 void main(){vec2 q=v-cen;float e=dot(q,q);vec3 c;if(sp>.02){c=vec3(0.);vec2 d=q*max(0.,e-.03)*sp*.075;float j=h(v)*.6;for(int i=0;i<10;i++){float k=float(i)+j;c.r+=texture2D(t,v-d*(k*1.03)).r;c.gb+=texture2D(t,v-d*k).gb;}c/=10.;}else c=texture2D(t,v).rgb;
 c=min(c,vec3(30.));c+=texture2D(b,v).rgb*bk;c+=texture2D(r,v).rgb*ray;
 float an=atan(q.y,q.x*asp);float ln=pow(h(vec2(floor(an*60.),floor(tm*14.))),14.);c+=ln*smoothstep(.16,.5,e*1.6)*sp*.22;
 c=aces(c*expo*gain+lift);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.28);
 c*=1.-e*.75;c=mix(c,vec3(.85,.03,.05),hurt*smoothstep(.05,.55,e));c+=(h(v*3.)-.5)*.022;c=mix(c,flC,fl);c*=1.-fade;gl_FragColor=vec4(c,1.);}`);
function blit(m,t){quad.material=m;ren.setRenderTarget(t||null);ren.render(quadS,quadC)}
function resize(){W=innerWidth||1;H=innerHeight||1;ren.setPixelRatio(pr);ren.setSize(W,H,false);const w=Math.max(2,W*pr|0),h=Math.max(2,H*pr|0);
 [rtMain,rtMir,rtRay,...bl].forEach(t=>t&&t.dispose());
 rtMain=new THREE.WebGLMultisampleRenderTarget(w,h,{...rto,depthBuffer:true});rtMain.samples=quality>1?4:2;rtMir=new THREE.WebGLRenderTarget(w/2.5|0||1,h/2.5|0||1,{...rto,depthBuffer:true});bl=[];
 for(let i=0,a=w>>1,b=h>>1;i<6&&a>3&&b>3;i++,a>>=1,b>>=1)bl.push(new THREE.WebGLRenderTarget(a,b,rto));rtRay=new THREE.WebGLRenderTarget(w>>2||1,h>>2||1,rto);
 cam.aspect=W/H;mFin.uniforms.asp.value=W/H;U.mir.value=rtMir.texture}
addEventListener('resize',resize);
const noMirror=[],tmpV=V(),mirBias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);let useMirror=true;
function renderFrame(){
 dome.position.copy(cam.position);cam.updateMatrixWorld();
 const wantM=quality>2&&useMirror;U.mirOn.value=wantM?1:0;ren.shadowMap.enabled=true;
 if(wantM){ // draw the city upside down once, so wet streets and ice can reflect it
  cam.getWorldDirection(tmpV);mirror.position.copy(cam.position);mirror.position.y*=-1;const up=V(0,1,0).applyQuaternion(cam.quaternion);mirror.up.set(up.x,-up.y,up.z);mirror.fov=cam.fov;mirror.aspect=cam.aspect;mirror.updateProjectionMatrix();
  mirror.lookAt(mirror.position.x+tmpV.x,mirror.position.y-tmpV.y,mirror.position.z+tmpV.z);mirror.updateMatrixWorld();mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
  U.mirM.value.copy(mirBias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  const vis=noMirror.map(o=>o.visible);noMirror.forEach(o=>o.visible=false);const au=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;const mt=U.mir.value;U.mir.value=null;ren.setRenderTarget(rtMir);ren.clear();ren.render(scene,mirror);U.mir.value=mt;ren.shadowMap.autoUpdate=au;noMirror.forEach((o,i)=>o.visible=vis[i])}
 ren.setRenderTarget(rtMain);ren.clear();ren.render(scene,cam);const F=mFin.uniforms;
 F.t.value=rtMain.texture;let ray=0;
 if(quality>0&&bl.length>2){mBright.uniforms.t.value=rtMain.texture;mBright.uniforms.px.value.set(.5/bl[0].width,.5/bl[0].height);blit(mBright,bl[0]);
  for(let i=1;i<bl.length;i++){mDown.uniforms.t.value=bl[i-1].texture;mDown.uniforms.px.value.set(1/bl[i-1].width,1/bl[i-1].height);blit(mDown,bl[i])}
  const sp=tmpV.copy(U.sunD.value).multiplyScalar(1000).add(cam.position).project(cam);cam.getWorldDirection(mirror.up);const fr=mirror.up.dot(U.sunD.value);
  if(fr>.25&&!U.hole.value){ray=sst(.25,.75,fr)*world.ray;mRay.uniforms.t.value=bl[1].texture;mRay.uniforms.s.value.set(sp.x*.5+.5,sp.y*.5+.5);blit(mRay,rtRay)}
  mUp.blending=THREE.AdditiveBlending;mUp.transparent=true;for(let i=bl.length-1;i>0;i--){mUp.uniforms.t.value=bl[i].texture;mUp.uniforms.px.value.set(.5/bl[i].width,.5/bl[i].height);mUp.uniforms.k.value=.85;blit(mUp,bl[i-1])}
  F.b.value=bl[0].texture;F.bk.value=world.bl||.2}else F.bk.value=0;
 F.r.value=rtRay.texture;F.ray.value=ray;F.tm.value=(U.uT.value*7.3)%10;blit(mFin,null)}
