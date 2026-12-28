// Game Mash: realistic materials. Every vertex carries what it is made of (fur, skin, water, asphalt...),
// and one shader draws the right surface detail for it.
'use strict';
const BEND={value:new THREE.Vector2(0,.0007)},TIME={value:0},FLASH={value:new THREE.Vector3()},SCROLL={value:0};
//            rough metal fur  detail
const MATS={plastic:[.38,0,0,1],paint:[.55,0,0,1],carpaint:[.16,.35,0,0],metalpaint:[.32,.4,0,1],metal:[.26,.95,0,1],gold:[.2,1,0,0],wood:[.62,0,0,7],bark:[.95,0,0,7],wall:[.88,0,0,15],roof:[.8,0,0,14],
 rock:[.93,0,0,6],cloth:[.95,0,0,3],skin:[.5,0,0,2],fur:[.9,0,1,1],shortfur:[.88,0,.45,1],feather:[.7,0,.62,1],hair:[.6,0,1.25,1],scales:[.42,0,0,4],wetskin:[.14,0,0,4],wet:[.08,0,0,2],poop:[.24,0,0,5],ceramic:[.1,0,0,0],
 glass:[.07,.8,0,0],crystal:[.06,.25,0,0],eye:[.04,0,0,0],tooth:[.2,0,0,2],leaf:[.75,0,0,13],food:[.45,0,0,5],paper:[.9,0,0,1],shell:[.4,0,0,2],cloud:[1,0,0,18],rubber:[.6,0,0,1],lava:[.95,0,0,6],
 grass:[.97,0,0,8],asphalt:[.86,0,0,9],snow:[.62,0,0,10],sand:[.95,0,0,11],water:[.05,0,0,12],tile:[.12,0,0,14],concrete:[.85,0,0,19],carpet:[1,0,0,16],dirt:[.97,0,0,17],track:[.9,0,0,16],lacquer:[.07,0,0,0],plate:[.3,.8,0,20]};
// Real ground colours, mixed into each world's own colours.
const NATURAL={grass:0x4a6b26,asphalt:0x47484c,snow:0xe6ebf5,sand:0xcbb083,water:0x0d3f50,dirt:0x6b4c33,concrete:0x8d8a85,wood:0x8a5a34,plate:0x6a7078,rock:0x5a5560};

const noiseT=(()=>{const n=256,d=new Uint8Array(n*n*4);let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647;
  const lay=p=>{const g=Float32Array.from({length:p*p},rn);return(x,y)=>{const u=x/n*p,v=y/n*p,i=u|0,j=v|0,a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),q=(k,l)=>g[(l%p)*p+k%p];return(q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t}};
  const A=[4,8,16,32,64].map(lay),B=[8,16,32,64,128].map(lay),w=Float32Array.from({length:n*n},rn);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;let a=0,b=0,k=.5;for(let o=0;o<5;o++){a+=A[o](x,y)*k;b+=B[o](x,y)*k;k*=.5}const W=(dx,dy)=>w[((y+dy+n)%n)*n+(x+dx+n)%n];
    d[i]=a/.97*255;d[i+1]=(W(0,0)*.6+(W(1,0)+W(0,1)+W(-1,0)+W(0,-1))*.1)*255;d[i+2]=b/.97*255;d[i+3]=255}
  const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();

const BENDV=`#include <project_vertex>
 float bd=mvPosition.z;mvPosition.y-=bd*bd*uB.y;mvPosition.x+=bd*bd*uB.x;gl_Position=projectionMatrix*mvPosition;`;
const VDEF='uniform vec2 uB;attribute vec4 mt;varying vec4 vMt;varying vec3 vP;varying vec3 vN0;varying float vWY;\n';
const VSET='vMt=mt;vP=position;vN0=normal;\n';
const DETAIL=`
uniform sampler2D uN;uniform float uT;uniform vec3 uFl;varying vec4 vMt;varying vec3 vP;varying vec3 vN0;varying float vWY;
vec4 nz(vec2 u){return texture2D(uN,u);}
float gHt=0.;float gR=0.;vec3 gC=vec3(1.);float gE=0.;
vec3 wN=vec3(0.);float wv(vec2 u){vec2 w=u*.045;return nz(w+vec2(uT*.010,uT*.022)).r+nz(w*2.1-vec2(uT*.019,-uT*.014)).r*.5+nz(u*.23+vec2(-uT*.03,uT*.05)).b*.16;}
void surf(){float t=floor(vMt.w*32.+.5);vec3 a=abs(vN0);vec2 u=a.y>a.x&&a.y>a.z?vP.xz:a.x>a.z?vP.zy:vP.xy;
 if(t<.5)return;
 if(t<1.5){float n=nz(u*.35).b;gHt=n*.012;gC=vec3(.93+n*.14);gR=(n-.5)*.18;}
 else if(t<2.5){float n=nz(u*.5).b,m=nz(u*.09).r,p=nz(u*.42).g;gHt=n*.03+p*.012;gC=mix(vec3(1.05,.93,.88),vec3(1.,1.02,1.),m)*(.92+n*.16);gR=(p-.5)*.25;}
 else if(t<3.5){vec2 w=sin(u*46.);float n=nz(u*.12).r;gHt=(w.x*w.y)*.01+n*.14;gC=vec3(.86+.1*w.x*w.y+n*.18);}
 else if(t<4.5){vec2 g=u*3.4;g.x+=step(1.,mod(g.y,2.))*.5;vec2 f=fract(g)-.5;float d=1.-dot(f,f)*2.4,n=nz(u*.1).r;gHt=d*.05;gC=vec3(.62+.42*d)*(.8+n*.42);gR=(.5-d)*.3;}
 else if(t<5.5){float n=nz(u*.11).r,m=nz(u*.4).b;gHt=n*.3+m*.05;gC=vec3(.72+n*.5);gR=(m-.5)*.3;}
 else if(t<6.5){float n=nz(u*.06).r,m=nz(u*.31).b;float r=1.-abs(n*2.-1.);gHt=r*.5+m*.16;gC=vec3(.55+r*.35+m*.35);}
 else if(t<7.5){float pl=floor(u.x*.55);float n=nz(vec2(u.x*1.3,u.y*.05+pl*.37)).b,e=smoothstep(.0,.05,abs(fract(u.x*.55)-.5)*-1.+.5);gHt=n*.04+e*.05;gC=vec3(.6+n*.62)*(.86+.24*nz(vec2(pl*.13,.3)).r)*mix(.5,1.,e);}
 else if(t<8.5){float n=nz(u*.045).r,m=nz(u*.5).b,s=nz(u*1.3).g;gHt=m*.25+s*.1;gC=mix(vec3(1.25,1.12,.6),vec3(.75,1.,.7),n)*(.45+m*.75+s*.3);}
 else if(t<9.5){float s=nz(u*1.1).g,n=nz(u*.03).r,m=nz(u*.4).b;gHt=s*.05+m*.02;gC=vec3(.62+s*.5)*(.78+n*.42);gR=(n-.55)*.8;float cr=smoothstep(.035,.0,abs(nz(u*.055).b-.5));gC*=1.-cr*.45;}
 else if(t<10.5){float n=nz(u*.05).r,m=nz(u*.35).b,s=nz(u*2.).g;gHt=n*.8+m*.09;gC=vec3(.9+n*.14);gE=step(.86,s)*smoothstep(40.,4.,-0.+length(vViewPosition))*1.6;}
 else if(t<11.5){float n=nz(u*.06).r,s=nz(u*1.7).g;float r=sin(u.y*5.+n*16.);gHt=r*.045+s*.02;gC=vec3(.82+r*.07+s*.24+n*.1);}
 else if(t<12.5){float D=length(vViewPosition),f=1./(1.+D*.012),e=.35+D*.012;float h0=wv(u),hx=wv(u+vec2(e,0.)),hz=wv(u+vec2(0.,e));wN=normalize(vec3(-(hx-h0)/e*2.1*f,1.,-(hz-h0)/e*2.1*f));gC=mix(vec3(.55,.7,.75),vec3(1.1,1.5,1.4),smoothstep(.75,1.25,h0));gR=.03+D*.0011;gE=smoothstep(1.17,1.36,h0)*.5*f;}
 else if(t<13.5){float n=nz(u*.38).b,m=nz(u*.09).r,s=nz(u*.75).g;gHt=n*.7+s*.3;gC=mix(vec3(.75,.95,.6),vec3(1.2,1.12,.75),m)*(.18+n*1.15+s*.3);}
 else if(t<14.5){vec2 f=abs(fract(u*.33)-.5);float e=smoothstep(.5,.478,max(f.x,f.y)),n=nz(u*.02).r;gHt=e*.05;gC=vec3(mix(.5,.94+n*.1,e));gR=(1.-e)*.6+(n-.5)*.12;}
 else if(t<15.5){vec2 g=u*vec2(.9,2.);g.x+=step(1.,mod(g.y,2.))*.5;vec2 f=abs(fract(g)-.5);float e=smoothstep(.5,.46,f.x)*smoothstep(.5,.42,f.y),n=nz(u*.05).r,m=nz(u*.6).b,b=nz(floor(g)*.137).g;gHt=e*.05+m*.03;gC=vec3(mix(.62,.8+b*.28,e))*(.72+n*.5);}
 else if(t<16.5){float s=nz(u*1.2).g,n=nz(u*.05).r;gHt=s*.09;gC=vec3(.62+s*.5)*(.86+n*.25);}
 else if(t<17.5){float n=nz(u*.05).r,m=nz(u*.36).b,s=nz(u*.9).g;gHt=m*.2+smoothstep(.75,.9,s)*.1;gC=vec3(.5+n*.5+m*.35);}
 else if(t<18.5){float n=nz(u*.07+uT*.002).r,m=nz(u*.2).b;gHt=n*1.6+m*.4;gC=vec3(.86+n*.22);gE=.16;}
 else if(t<19.5){vec2 f=abs(fract(u*.2)-.5);float e=smoothstep(.5,.485,max(f.x,f.y)),n=nz(u*.04).r,s=nz(u*.8).g;gHt=e*.05+s*.025;gC=vec3(.68+n*.35+s*.16)*mix(.55,1.,e);}
 else{vec2 f=abs(fract(u*.25)-.5);float e=smoothstep(.5,.47,max(f.x,f.y)),b=smoothstep(.09,.05,length(abs(fract(u*.25)-.5)-.4)),n=nz(u*vec2(.6,.05)).b;gHt=e*.05+b*.05;gC=vec3(mix(.4,.8+n*.35,e));gR=(n-.4)*.4;}
}
vec3 bump(vec3 N,float h){float fd=1./(1.+length(vViewPosition)*.018);vec3 X=dFdx(vViewPosition),Y=dFdy(vViewPosition);vec3 ka=cross(Y,N),kb=cross(N,X);float D=dot(X,ka);D*=(float(gl_FrontFacing)*2.-1.);vec2 d=vec2(dFdx(h),dFdy(h))*fd;vec3 g=sign(D)*(d.x*ka+d.y*kb);return normalize(abs(D)*N+g);}
`;
function litMat(o={}){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,...o});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB:BEND,uN:{value:noiseT},uT:TIME,uFl:FLASH});
    s.vertexShader=VDEF+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+VSET).replace('#include <project_vertex>',BENDV+'\nvWY=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader=s.fragmentShader.replace('void main() {',DETAIL+'void main() {surf();')
     .replace('#include <color_fragment>','vec3 bc=pow(max(vColor,0.),vec3(2.2));float lu=dot(bc,vec3(.3,.6,.1));diffuseColor.rgb*=mix(vec3(lu),bc,.88)*gC;diffuseColor.rgb*=mix(.55,1.,smoothstep(-.3,2.6,vWY)*step(-.5,vN0.y+1.)+step(.92,vN0.y)*step(vWY,.3));')
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vMt.x+gR,.03,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMt.y;')
     .replace('#include <normal_fragment_maps>','if(wN.y>0.)normal=normalize((viewMatrix*vec4(wN,0.)).xyz);else if(gHt!=0.)normal=bump(normal,gHt);')
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*gE;')};
  m.customProgramCacheKey=()=>'lit2';return m}
// Lights, sparks, windows: bright enough to glow. gain is how bright.
function glowMat(o={}){const gain={value:o.gain||1.7};delete o.gain;const vc=o.vertexColors!==false;
  const m=new THREE.MeshBasicMaterial({vertexColors:true,...o});m.gain=gain;
  m.onBeforeCompile=s=>{s.uniforms.uB=BEND;s.uniforms.uG=gain;s.vertexShader='uniform vec2 uB;\n'+s.vertexShader.replace('#include <project_vertex>',BENDV);
    s.fragmentShader='uniform float uG;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,0.),vec3(2.2))*uG;')};
  m.customProgramCacheKey=()=>'glow2'+vc;return m}
// Fur is many thin see-through layers, one outside the other, each showing only the hair tips that reach it.
const SHELLS=11,furMats=[];
function furMat(k){if(furMats[k])return furMats[k];const L=(k+1)/SHELLS,m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB:BEND,uN:{value:noiseT},uT:TIME,uL:{value:L},uFl:FLASH});
    s.vertexShader=VDEF+'uniform float uL,uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+VSET+'float fl=mt.z*.52;transformed+=normal*fl*uL;transformed.y-=fl*uL*uL*.42;transformed.x+=sin(uT*2.6+position.y*1.3)*fl*uL*uL*.13;').replace('#include <project_vertex>',BENDV);
    s.fragmentShader='uniform float uL;uniform sampler2D uN;uniform vec3 uFl;varying vec4 vMt;varying vec3 vP;varying vec3 vN0;varying float vWY;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`if(vMt.z<.12)discard;vec3 a=abs(vN0);vec2 u=a.y>a.x&&a.y>a.z?vP.xz:a.x>a.z?vP.zy:vP.xy;
       float cl=texture2D(uN,u*.05).r;float hr=texture2D(uN,(u+(cl-.5)*.5*uL)*.105).g;hr=(hr-.5)*1.9+.5;if(hr<uL*.86+.06)discard;
       vec3 bc=pow(max(vColor,0.),vec3(2.2));float lu=dot(bc,vec3(.3,.6,.1));diffuseColor.rgb*=mix(vec3(lu),bc,.9)*(.34+.86*uL)*(.72+cl*.5);`)
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uFl;')};
  m.customProgramCacheKey=()=>'fur2';return furMats[k]=m}
const LIT=litMat(),GLOW=glowMat();
let QUAL=2;
function withFur(mesh){const g=mesh.geometry,a=g.attributes.mt;if(!a)return;let any=false;for(let i=2;i<a.array.length;i+=4)if(a.array[i]>30){any=true;break}if(!any)return;
  for(let k=0;k<SHELLS;k++){const s=new THREE.Mesh(g,furMat(k));s.frustumCulled=false;s.userData.shell=k+1;s.receiveShadow=true;s.visible=QUAL>1||(QUAL==1&&k%2==0);mesh.parent.add(s)}}

// ---------- what is it made of? ----------
let KIND='plastic';// set while something is being built
const SKINS=new Set([0xffc8a0,0xffbf98,0xffd8c8,0xf4e0d8,0xd89060,0xf0b080,0xe8c4a8,0xa86a42,0xb87848,0xd8283a,0xb81c2c,0xffa07a,0xff7a6a,0xff9a90,0xffd8b8,0xf6b98a]),HAIRS=new Set([0x5b2a1c,0x1c1024,0x2a1424,0x3a2418,0x3a1c14,0x7a2a18,0x7a4a2a]),
 GOLDS=new Set([0xffc21a,0xffc93c,0xe09a10]),STEEL=new Set([0x8a8aa0,0xd8e0ea,0xc8d0dc,0x3a3448,0x5b5470,0xb8c0d0,0xc8d6e8,0x4a3a5a]),MOUTH=new Set([0x7d1628,0x4a0714,0xff6a7a,0xff5a7a]),BARK=new Set([0x7a4a2a,0x6b3a2a,0xa8703c,0xba8048,0x6b3a1a,0x9a5f38,0x1c2a30,0x1c0a14]);
const WIN=new Set([0xffe9a0,0xa8e8ff,0xffe08a,0xbfeaff,0xfff0b0]);
function matOf(kind,c,geomKind,tag){
  if(tag=='eye')return MATS.eye;if(tag=='tooth')return MATS.tooth;if(tag=='brow')return kind=='human'||kind=='fur'?MATS.shortfur:MATS.rubber;
  if(MATS[kind]&&!/^(fur|shortfur|feather)$/.test(kind)&&!GOLDS.has(c)&&!MOUTH.has(c))return MATS[kind];
  if(GOLDS.has(c))return MATS.gold;if(MOUTH.has(c))return MATS.wet;
  if(kind=='plant')return BARK.has(c)?MATS.bark:MATS.leaf;
  if(kind=='human'){if(SKINS.has(c))return MATS.skin;if(HAIRS.has(c))return MATS.hair;if(STEEL.has(c))return MATS.metal;if(c==0xffffff&&geomKind=='s'&&tag=='head')return MATS.fur;if(c==0xfff4e0&&geomKind=='k')return MATS.tooth;return MATS.cloth}
  if(kind=='fur'||kind=='shortfur'||kind=='feather'){if(c==0xe8344a||c==0xe2364a)return MATS.cloth;if(c==0xfff4e0||c==0xfff0c4||c==0xffd98a)return MATS.tooth;if(c==0xff7ab0||c==0xff9eb0||c==0x4a2418||c==0xb03a5c)return MATS.wet;if(geomKind=='x'||geomKind=='c'&&c==0xffffff)return MATS.plastic;return MATS[kind]}
  return MATS.plastic}

// ---------- sculpted bosses: smooth shapes made beforehand by sculpt.js ----------
const sculpt={},wait={};
function loadSculpt(id){if(sculpt[id]||wait[id])return wait[id]||Promise.resolve();return wait[id]=fetch('sculpt/'+id+'.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const v=new DataView(b),n=v.getUint32(0,true),o={};let p=4;
    for(let k=0;k<n;k++){const nm=String.fromCharCode(...new Uint8Array(b,p,8)).replace(/\0/g,'');p+=8;const nv=v.getUint32(p,true),ni=v.getUint32(p+4,true),sc=v.getFloat32(p+8,true);p+=12;
      const ps=new Int16Array(b,p,nv*4),P=new Float32Array(nv*3);p+=nv*8;for(let i=0;i<nv;i++)for(let c=0;c<3;c++)P[i*3+c]=ps[i*4+c]*sc;const N4=new Int8Array(b,p,nv*4);p+=nv*4;const N=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let c=0;c<3;c++)N[i*3+c]=N4[i*4+c]/127;
      const C4=new Uint8Array(b,p,nv*4),C=new Uint8Array(nv*3);p+=nv*4;for(let i=0;i<nv;i++)for(let c=0;c<3;c++)C[i*3+c]=C4[i*4+c];const M=new Uint8Array(b,p,nv*4);p+=nv*4;const I=new Uint16Array(b.slice(p,p+ni*2));p+=ni*2;if(p%4)p+=4-p%4;
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3,true));g.setAttribute('mt',new THREE.BufferAttribute(M,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.keep=true;o[nm]=g}
    sculpt[id]=o}).catch(()=>{delete wait[id]})}
function dress(g,id){const o=sculpt[id];if(!o||g.dressed)return;g.dressed=true;for(const n in g.lits){const m=g.lits[n];if(!o[n])continue;m.geometry.dispose();m.geometry=o[n];withFur(m)}}
