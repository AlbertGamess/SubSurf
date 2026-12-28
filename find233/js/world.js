// Textures, materials, sky and the ten worlds.
const V3 = (x,y,z) => new THREE.Vector3(x,y,z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hash2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function vnoise(x,y,per=0){let i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const w=per?a=>((a%per)+per)%per:a=>a;const a=hash2(w(i),w(j)),b=hash2(w(i+1),w(j)),c=hash2(w(i),w(j+1)),d=hash2(w(i+1),w(j+1));return a+(b-a)*f+(c-a)*g+(a-b-c+d)*f*g}
function fbm(x,y,o=4,per=0){let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vnoise(x,y,per);t+=a;x=x*2;y=y*2;per*=2;a*=.5}return s/t}
const TIME={value:0};
const texC={};
// kind -> [height(u,v 0..1), colour stops, normal strength]
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)], hx=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));
const TEX={
  grass:{c:['#2f4f1c','#5d7f30','#86a04a'],h:(u,v)=>.5*fbm(u*6,v*6,3,6)+.5*fbm(u*70,v*24,2,0+0||undefined),n:1.6},
  sand:{c:['#c9a870','#e6cb95','#f5e3b8'],h:(u,v)=>.35*(.5+.5*Math.sin((v*14+fbm(u*4,v*4,3,4)*3)*6.283))+.65*fbm(u*64,v*64,2,64),n:1.1},
  dune:{c:['#b8703a','#d89550','#efb878'],h:(u,v)=>.55*(.5+.5*Math.sin((v*12+fbm(u*4,v*4,3,4)*3)*6.283))+.45*fbm(u*64,v*64,2,64),n:1.3},
  rock:{c:['#4a443e','#7b736a','#a59c90'],h:(u,v)=>Math.pow(Math.abs(fbm(u*8,v*8,5,8)-.5)*2,.6)*.7+.3*fbm(u*40,v*40,2,40),n:3},
  redrock:{c:['#7a4526','#b57440','#d8a066'],h:(u,v)=>.5*(.5+.5*Math.sin((v*8+fbm(u*4,v*4,3,4))*6.283))+.5*fbm(u*16,v*16,4,16),n:2.4},
  snow:{c:['#c9d9ea','#edf4fb','#ffffff'],h:(u,v)=>.7*fbm(u*6,v*6,4,6)+.3*fbm(u*90,v*90,1,90),n:1},
  basalt:{c:['#2a2524','#4d4644','#7a6e69'],h:(u,v)=>Math.abs(fbm(u*8,v*8,5,8)-.5)*2,n:3},
  moon:{c:['#5f5f63','#8d8d90','#b5b5b6'],h:(u,v)=>.6*fbm(u*8,v*8,5,8)+.4*fbm(u*50,v*50,2,50),n:2},
  asphalt:{c:['#15171b','#25282d','#3b3f45'],h:(u,v)=>fbm(u*90,v*90,2,90)*.7+.3*fbm(u*5,v*5,3,5),n:1.2},
  concrete:{c:['#77777a','#94949a','#a9a9ad'],h:(u,v)=>.6*fbm(u*8,v*8,5,8)+.4*hash2(u*256,v*256),n:.8},
  wood:{c:['#6b4a2e','#a07a54','#c9a67c'],h:(u,v)=>{const p=Math.floor(u*4),e=Math.min((u*4)%1,1-(u*4)%1);return (e<.03?0:.35)+.65*fbm(u*48+p*7,v*4+p*3,3)},n:1.6},
  tile:{c:['#8a7a66','#efe6d6','#faf5ea'],h:(u,v)=>{const a=(u*2)%1,b=(v*2)%1,e=Math.min(a,1-a,b,1-b);return e<.018?0:.72+.2*fbm(u*8,v*8,4,8)},n:2},
  stone:{c:['#5b5260','#8d8291','#b7acb6'],h:(u,v)=>{const r=Math.floor(v*6),a=(u*3+(r%2)*.5)%1,b=(v*6)%1,e=Math.min(a*2,(1-a)*2,b,1-b);return e<.06?0:.35+.65*fbm(u*16,v*16,4,16)},n:2.6},
  sandstone:{c:['#a87a45','#d8ae72','#efcf9b'],h:(u,v)=>{const r=Math.floor(v*4),a=(u*2+(r%2)*.5)%1,b=(v*4)%1,e=Math.min(a*2,(1-a)*2,b,1-b);return e<.05?.1:.4+.6*fbm(u*16,v*16,4,16)},n:2.2},
  carpet:{c:['#8a7a3c','#b09d52','#c8b76a'],h:(u,v)=>.6*hash2(u*256,v*256)+.4*fbm(u*8,v*8,3,8),n:1.4},
  wallp:{c:['#b8a54a','#d9c96c','#e6d884'],h:(u,v)=>.5+.18*(((u*16)%1)<.5?1:0)+.3*(fbm(u*6,v*6,4,6)-.4),n:.5},
  bark:{c:['#2e2016','#5a4230','#806448'],h:(u,v)=>fbm(u*24,v*5,4),n:3},
  ice:{c:['#7fb4d6','#b9e0f2','#eefaff'],h:(u,v)=>.5+.5*Math.pow(1-Math.abs(fbm(u*5,v*5,4,5)-.5)*2,12)*.9,n:.7},
};
function tex(kind){ if(texC[kind])return texC[kind]; const T=TEX[kind],n=256,h=new Float32Array(n*n),cs=T.c.map(hx);
  let mn=9,mx=-9; for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=T.h(i/n,j/n);h[j*n+i]=v;if(v<mn)mn=v;if(v>mx)mx=v}
  const a=new ImageData(n,n),b=new ImageData(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,t=(h[k]-mn)/(mx-mn),c=t<.5?mix3(cs[0],cs[1],t*2):mix3(cs[1],cs[2],t*2-1);
    a.data.set([...c,255],k*4); const dx=(h[j*n+(i+1)%n]-h[j*n+(i+n-1)%n])*T.n*3,dy=(h[((j+1)%n)*n+i]-h[((j+n-1)%n)*n+i])*T.n*3,l=1/Math.hypot(dx,dy,1); b.data.set([(.5-dx*l*.5)*255,(.5+dy*l*.5)*255,(.5+l*.5)*255,255],k*4)}
  const mk=(d,srgb)=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
  return texC[kind]={map:mk(a,1),normalMap:mk(b)}; }
const matC={}; function mat(kind,o={}){const k=kind+JSON.stringify(o);if(matC[k])return matC[k];return matC[k]=new THREE.MeshStandardMaterial({...(TEX[kind]?tex(kind):{}),roughness:.9,...o})}
const flat=(c,o={})=>mat('_',{color:c,roughness:.6,...o});
// box with uvs in metres so textures never stretch
function boxG(w,h,d,s=4){const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const f=D[i>>2];u.setXY(i,u.getX(i)*f[0]/s,u.getY(i)*f[1]/s)}return g}
function cylG(rt,rb,h,seg=20,s=4){const g=new THREE.CylinderGeometry(rt,rb,h,seg),u=g.attributes.uv;for(let i=0;i<(seg+1)*2;i++)u.setXY(i,u.getX(i)*Math.max(1,Math.round(6.28*rb/s)),u.getY(i)*h/s);return g}
function rockG(seed,s=1){const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position,v=V3(0,0,0),uv=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*1.3+seed*9+v.z*.7+5,v.y*1.3+seed*3+v.z+5,4);v.multiplyScalar(.65+n*.75);if(v.y<-.5)v.y=-.5;p.setXYZ(i,v.x,v.y,v.z);uv.push((v.x+v.z*.5)*.5,(v.y+v.z*.5)*.5)}g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  // smooth normals over the split icosahedron
  const m={};const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(a=>a.toFixed(3)).join();g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++){const k=key(i);(m[k]=m[k]||[0,0,0]);m[k][0]+=n.getX(i);m[k][1]+=n.getY(i);m[k][2]+=n.getZ(i)}for(let i=0;i<p.count;i++){const a=m[key(i)],l=Math.hypot(...a)||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}return g}
function leafTex(type){const k='leaf'+type;if(texC[k])return texC[k];const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),r=seedR(5+type.length);
  if(type==='palm'){for(let i=0;i<46;i++)for(const s of[-1,1]){const y=n-i*5.4;x.strokeStyle=`hsl(${85+r()*25},${45+r()*20}%,${20+r()*18}%)`;x.lineWidth=5;x.beginPath();x.moveTo(n/2,y);x.quadraticCurveTo(n/2+s*50,y-30,n/2+s*(110-Math.abs(i-20)*2),y-20+r()*16);x.stroke()}x.strokeStyle='#8a8a44';x.lineWidth=6;x.beginPath();x.moveTo(n/2,n);x.lineTo(n/2,8);x.stroke()}
  else if(type==='pine'){for(let b=0;b<60;b++){const y=n-b*4.1,L=(1-b/64)*118;for(const s of[-1,1])for(let i=0;i<9;i++){const X=n/2+s*L*i/9;x.strokeStyle=`hsl(${120+r()*30},${25+r()*20}%,${10+r()*17}%)`;x.lineWidth=4;x.beginPath();x.moveTo(X,y+i);x.lineTo(X+s*20,y-12+r()*26);x.stroke()}}}
  else for(let i=0;i<230;i++){const a=r()*6.283,d=Math.sqrt(r())*104,X=n/2+Math.cos(a)*d,Y=n/2+Math.sin(a)*d;x.save();x.translate(X,Y);x.rotate(r()*6.28);x.fillStyle=`hsl(${78+r()*36},${38+r()*22}%,${17+r()*24}%)`;x.beginPath();x.ellipse(0,0,14,6.5,0,0,7);x.fill();x.strokeStyle='rgba(220,240,160,.25)';x.beginPath();x.moveTo(-12,0);x.lineTo(12,0);x.stroke();x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return texC[k]=t}
function quads(list){const P=[],N=[],U=[],I=[];list.forEach(({m,n})=>{const b=P.length/3;for(const[x,y]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){const v=V3(x,y,0).applyMatrix4(m);P.push(v.x,v.y,v.z);const q=n?n(v):V3(0,1,0);N.push(q.x,q.y,q.z);U.push(x+.5,y)}I.push(b,b+1,b+2,b,b+2,b+3)});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const M4=(p,r,s)=>new THREE.Matrix4().compose(V3(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r,'YXZ')),V3(...s));
function treeGeos(type){const k='tg'+type;if(texC[k])return texC[k];const r=seedR(type.length*7),L=[];let trunk;
  if(type==='oak'){trunk=cylG(.22,.42,4.4,10,2);trunk.translate(0,2.2,0);for(let i=0;i<64;i++){const a=i*2.4,y=1-2*(i+.5)/64,q=Math.sqrt(1-y*y),R=1.5+r()*.6;L.push({m:M4([Math.cos(a)*q*R*1.15,4.6+y*R*.85,Math.sin(a)*q*R*1.15],[r()*6.28,(r()-.5)*2.4,r()*6.28],[2,2,1]),n:v=>v.clone().sub(V3(0,4.1,0)).normalize()})}}
  else if(type==='pine'){trunk=cylG(.08,.3,7,8,2);trunk.translate(0,3.5,0);for(let j=0;j<9;j++){const n=11-(j>>1),l=2.6*(1-j/10.5);for(let i=0;i<n;i++){const a=i/n*6.283+j*.7;L.push({m:M4([0,1.5+j*.68,0],[a,1.95+.02*j,0],[l*1.25,l,1]),n:v=>V3(v.x,1.3,v.z).normalize()})}}}
  else{const c=new THREE.CatmullRomCurve3([V3(0,0,0),V3(.3,2,0),V3(.9,4.2,0),V3(1.7,6.2,0)]);trunk=new THREE.TubeGeometry(c,14,.2,9);const u=trunk.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*2,u.getX(i)*5);for(let i=0;i<13;i++){const a=i/13*6.283,t=.35+.5*(i%3)/2;let p=V3(1.7,6.2,0),ang=t;for(let s=0;s<4;s++){const len=.85,d=V3(Math.sin(a)*Math.cos(ang),Math.sin(ang),Math.cos(a)*Math.cos(ang));L.push({m:M4([p.x,p.y,p.z],[a,Math.PI/2-ang,0],[1.25,len,1]),n:v=>V3(d.x*.4,1,d.z*.4).normalize(),uv:s});p.addScaledVector(d,len);ang-=.5}}}
  const g=quads(L);if(type==='palm'){const u=g.attributes.uv;L.forEach((l,i)=>{for(let j=0;j<4;j++)u.setY(i*4+j,(l.uv+u.getY(i*4+j))/4)})}
  return texC[k]={trunk,leaf:g}}
const windPatch=(m,amp)=>{m.onBeforeCompile=s=>{s.uniforms.uT=TIME;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 wp0=instanceMatrix*vec4(position,1.);float wa=sin(uT*1.7+wp0.x*.35+wp0.z*.3)+.5*sin(uT*4.1+wp0.x*1.7+position.y*2.);transformed.x+=wa*${amp.toFixed(3)}*position.y;transformed.z+=wa*${(amp*.6).toFixed(3)}*position.y;`)};return m};

/* sky */
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},gr:{value:new THREE.Color()},sun:{value:V3(0,1,0)},sc:{value:new THREE.Color()},cl:{value:0},st:{value:0},uT:TIME},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 top,hor,gr,sun,sc;uniform float cl,st,uT;varying vec3 d;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=v.y;vec3 c=y>0.?mix(hor,top,1.-pow(1.-y,3.2)):mix(hor,gr,smoothstep(0.,.25,-y));
float s=max(dot(v,sun),0.);c+=sc*(pow(s,900.)*18.+pow(s,60.)*.35+pow(s,6.)*.12);
if(y>.0&&cl>0.){vec2 p=v.xz/(y+.12)*1.1+uT*.004;float f=fb(p),g=fb(p+sun.xz*.18);float k=smoothstep(1.02-cl*.62,1.15-cl*.4,f+.25)*smoothstep(0.,.16,y);vec3 cc=mix(hor*.75+.12*sc,vec3(1.)*.35+sc*.75,clamp(.5+(f-g)*3.,0.,1.));c=mix(c,cc,k*.92);}
if(st>0.&&y>-.2){vec2 p=vec2(atan(v.z,v.x)*60.,v.y*90.);vec2 i=floor(p);float r=h(i);float q=length(fract(p)-.5-.3*(vec2(h(i+3.),h(i+5.))-.5));c+=st*step(.93,r)*smoothstep(.16,.0,q)*(1.2+sin(uT*2.+r*90.)*.4)*vec3(1.,.95,.9);}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});

/* world configs */
const isl=(x,z,R,edge=14,drop=30)=>-sst(R-edge,R,Math.hypot(x,z))*drop;
const hill=(x,z,cx,cz,r,h)=>{const d=Math.hypot(x-cx,z-cz)/r;return d<1?h*(1-d*d)*(1-d*d):0};
const CFG=[
 {R:78,g:'grass',rk:'rock',sky:['#2f78c8','#bcd9ee','#6d8296'],cl:.75,sun:[.5,.75,.35],sc:'#fff0d0',si:3.1,env:.75,fog:.0052,water:-1.6,wc:'#1f5b66',grass:9000,gc:['#28481a','#8fb04a'],
  H:(x,z)=>{const d=Math.hypot(x,z);return (fbm(x*.03+9,z*.03+4,4)-.42)*9*sst(6,26,d)+hill(x,z,-42,-38,30,9)+isl(x,z,78,20,9)+.4}},
 {R:74,g:'sand',rk:'rock',sky:['#1d7fc4','#cfeaf2','#5a8a96'],cl:.55,sun:[.4,.8,-.45],sc:'#fff3d8',si:3.4,env:.8,fog:.0045,water:-.6,wc:'#17a0a8',
  H:(x,z)=>(fbm(x*.035+2,z*.035+8,3)-.4)*5+hill(x,z,34,-30,26,11)+isl(x,z,74,34,6)+.9},
 {R:80,g:'dune',rk:'redrock',sky:['#3b7fc0','#f3d3a4','#b98a58'],cl:.25,sun:[-.55,.6,.4],sc:'#ffdca0',si:3.6,env:.7,fog:.006,void:1,
  H:(x,z)=>{const d=Math.hypot(x,z),w=fbm(x*.02,z*.02,3)*7;return (Math.pow(.5+.5*Math.sin(x*.11+w+z*.05),1.6)*3.4+fbm(x*.05,z*.05,3)*2-1.4)*sst(8,28,d)*(1-sst(26,14,Math.hypot(x-34,z+34)))+isl(x,z,80,8,40)}},
 {R:78,g:'snow',rk:'rock',sky:['#5b8fc4','#e3edf6','#aebfce'],cl:.85,sun:[-.4,.5,-.6],sc:'#ffeedd',si:2.6,env:.85,fog:.0075,water:-3,wc:'#335f78',snow:1,
  H:(x,z)=>{const n=fbm(x*.04+3,z*.04+1,5);return (n-.4)*6*sst(12,28,Math.hypot(x,z))+hill(x,z,-28,-30,42,30)*(.75+.5*n)*sst(10,30,Math.hypot(x,z))+isl(x,z,78,14,14)-(Math.hypot(x-34,z-26)<20?sst(20,13,Math.hypot(x-34,z-26))*1:0)}},
 {R:76,g:'asphalt',rk:'concrete',sky:['#070b1c','#3a2550','#0b0b16'],cl:.4,st:.7,sun:[.3,.7,.5],sc:'#7f93d8',si:1.1,env:1.3,fog:.011,void:1,gr:.42,hemi:1.5,hc:'#8d92d0',H:(x,z)=>Math.max(Math.abs(x),Math.abs(z))<76?0:-60},
 {R:78,g:'basalt',rk:'basalt',sky:['#3a1c1e','#c65a26','#5a2412'],cl:.8,sun:[.5,.6,.5],sc:'#ffb27a',si:4,env:1.6,hemi:2.2,fog:.009,lava:-1.4,
  H:(x,z)=>{const d=Math.hypot(x+20,z+24),n=fbm(x*.05+6,z*.05+2,5);return (n-.36)*9*sst(12,26,Math.hypot(x,z))+(d<44?sst(44,10,d)*24*sst(9,27,Math.hypot(x,z)):0)-(d<9?sst(9,4,d)*7:0)+isl(x,z,78,12,14)+.7}},
 {R:70,g:'tile',rk:'tile',ts:12,sky:['#e9d7b4','#fbeecb','#a08a6a'],cl:0,sun:[.55,.65,.5],sc:'#ffe0ae',si:2.9,env:.9,fog:.003,gr:.28,H:()=>0},
 {R:76,g:'moon',rk:'moon',sky:['#000002','#05060c','#101014'],cl:0,st:1.4,sun:[-.6,.45,.4],sc:'#fffaf0',si:3.8,env:.5,hemi:.55,hc:'#9aa4c0',fog:0,void:1,grav:.36,
  H:(x,z)=>{let y=(fbm(x*.04,z*.04,5)-.45)*6;for(const[a,b,r]of[[30,20,14],[-34,28,18],[-18,-40,15],[42,-30,12],[8,48,9],[-55,-8,10]]){const d=Math.hypot(x-a,z-b)/r;if(d<1.5)y+=d<1?-(1-d*d)*r*.28+Math.exp(-((d-1)**2)*30)*r*.09:Math.exp(-((d-1)**2)*30)*r*.09}return y*sst(5,14,Math.hypot(x,z))+isl(x,z,76,8,40)}},
 {R:40,g:'carpet',rk:'carpet',sky:['#c9bd72','#e8dc9a','#8a7d3c'],cl:0,sun:[.1,1,.1],sc:'#fff6c8',si:.9,env:1.15,fog:.035,indoor:1,H:()=>0},
 {R:30,g:'grass',rk:'rock',sky:['#5b4a8a','#ffb48a','#d88a8a'],cl:.9,sun:[.6,.3,.55],sc:'#ffc48a',si:3,env:.8,fog:.004,void:1,grass:6000,gc:['#3a4a20','#b0a85a'],
  H:(x,z)=>(fbm(x*.06+2,z*.06+7,4)-.45)*3*sst(9,16,Math.hypot(x,z))+isl(x,z,30,4,30)},
];

const lavaM=fc=>new THREE.ShaderMaterial({uniforms:{uT:TIME,fc:{value:fc}},vertexShader:'varying vec3 w;varying float z;void main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 p=viewMatrix*vec4(w,1.);z=-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:`uniform float uT;uniform vec3 fc;varying vec3 w;varying float z;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.1+3.;a*=.5;}return s;}
void main(){vec2 p=w.xz*.16;float q=fb(p+vec2(uT*.05,uT*.03)+fb(p*1.7-uT*.04)*1.2);float c=smoothstep(.38,.68,q);vec3 k=mix(vec3(1.5,.3,.02),mix(vec3(.6,.05,.005),vec3(.03,.012,.01),smoothstep(.3,.8,c)),c);k=mix(k,fc,1.-exp(-z*z*.00009));gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
class World {
  constructor(w, renderer){
    this.w=w; this.C=CFG[w]; this.scene=new THREE.Scene(); this.solids=[]; this.tick=[]; this.haz=[]; this.keep=[[0,0,5]]; this.spots={}; this.rnd=seedR(w*31+7); this.tops=[]; this.behinds=[]; this.portals=[]; this.cps=[]; this.acts=[]; this.lateActs=[];
    const C=this.C,S=this.scene; this.R=C.R; this.kill=C.void?-24:C.water!=null?C.water-1.25:C.lava!=null?C.lava-.15:-20;
    this.grav=C.grav||1; const u=skyMat.uniforms; [u.top,u.hor,u.gr].forEach((a,i)=>a.value.set(C.sky[i])); u.sun.value.set(...C.sun).normalize(); u.sc.value.set(C.sc); u.cl.value=C.cl; u.st.value=C.st||0;
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,20),skyMat); this.sky.frustumCulled=false; this.sky.renderOrder=-10;
    const es=new THREE.Scene(); es.add(this.sky); const pm=new THREE.PMREMGenerator(renderer); this.env=pm.fromScene(es,.02,1,500); pm.dispose(); S.add(this.sky);
    S.environment=this.env.texture; if(C.fog)S.fog=new THREE.FogExp2(new THREE.Color(C.sky[1]).lerp(new THREE.Color(C.sky[0]),.18),C.fog);
    this.envI=C.env; this.sun=new THREE.DirectionalLight(C.sc,C.si); this.sdir=V3(...C.sun).normalize(); const L=this.sun; L.castShadow=true; L.shadow.mapSize.set(2048,2048); const c=L.shadow.camera; c.left=c.bottom=-34;c.right=c.top=34;c.near=1;c.far=170; L.shadow.bias=-.0004; L.shadow.normalBias=.05; S.add(L,L.target);
    S.add(new THREE.HemisphereLight(C.hc||C.sky[0],C.hc||C.sky[2],C.indoor?1.2:C.hemi||.55));
    if(C.bare);else if(!C.indoor&&w!==6)this.terrain(); else {const m=new THREE.Mesh(new THREE.PlaneGeometry(C.R*2.2,C.R*2.2),this.gm=mat(C.g,{roughness:C.gr||.95}).clone());const uv=m.geometry.attributes.uv,q=C.R*2.2/(C.ts||4);for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*q,uv.getY(i)*q);m.rotation.x=-Math.PI/2;m.receiveShadow=true;S.add(m)}
    if(C.water!=null||C.lava!=null)this.sea();
    BUILD[w](this); this.place(); if(C.grass)this.grassInit(); if(C.snow)this.flakes('#fff',900,.12,-1.6); if(w===5)this.flakes('#ff8a3a',500,.09,1.2); if(w===4)this.flakes('#8fa8d8',900,.05,-16);
  }
  H(x,z){return this.C.H(x,z)}
  slope(x,z){const e=.6;return Math.hypot(this.H(x+e,z)-this.H(x-e,z),this.H(x,z+e)-this.H(x,z-e))/(2*e)}
  terrain(){const C=this.C,n=190,s=C.R*2.15,g=new THREE.PlaneGeometry(s,s,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,nn=g.attributes.normal,u=g.attributes.uv,sl=new Float32Array(p.count),e=.5;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=this.H(x,z);p.setY(i,y);const a=this.H(x-e,z)-this.H(x+e,z),b=this.H(x,z-e)-this.H(x,z+e),l=Math.hypot(a,2*e,b);nn.setXYZ(i,a/l,2*e/l,b/l);u.setXY(i,x/5,z/5);sl[i]=sst(.62,1.1,Math.hypot(a,b))}
    g.setAttribute('sl',new THREE.BufferAttribute(sl,1));
    const m=this.gm=new THREE.MeshStandardMaterial({...tex(C.g),roughness:C.gr||.96}),rk=tex(C.rk);
    m.onBeforeCompile=s=>{s.uniforms.rkM={value:rk.map};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float sl;varying float vS;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=sl;vW=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D rkM;varying float vS;varying vec3 vW;').replace('#include <map_fragment>',`vec4 a1=texture2D(map,vMapUv),a2=texture2D(map,vMapUv.yx*.27+.3);vec4 bs=mix(a1,a2,.45);float mc=texture2D(map,vW.xz*.013).g;bs.rgb*=.72+mc*.6;vec4 rr=texture2D(rkM,vW.xy*.16)*.5+texture2D(rkM,vW.zy*.16)*.5;diffuseColor*=mix(bs,rr,smoothstep(.25,.75,vS+(a1.g-.5)*.5));`)};
    if(C.g==='asphalt')m.metalness=.1; const t=new THREE.Mesh(g,m);t.receiveShadow=true;this.scene.add(t)}
  sea(){const C=this.C,lava=C.lava!=null,g=new THREE.PlaneGeometry(700,700),y=lava?C.lava:C.water;g.rotateX(-Math.PI/2);let m;
    if(lava){m=lavaM(this.scene.fog.color)}
    else{const nm=tex('rock').normalMap.clone(),nz=document.createElement('canvas');m=new THREE.MeshStandardMaterial({color:C.wc,roughness:.06,metalness:.05,transparent:true,opacity:.8,normalMap:WATERN(),normalScale:new THREE.Vector2(.35,.35)});const u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*70,u.getY(i)*70);this.tick.push(t=>{m.normalMap.offset.set(t*.012,t*.019)})}
    const s=new THREE.Mesh(g,m);s.position.y=y;s.receiveShadow=!lava;this.scene.add(s)}
  add(o,x,y,z,sh=true){o.position.set(x,y,z);o.traverse(m=>{if(m.isMesh){m.castShadow=sh;m.receiveShadow=true}});this.scene.add(o);return o}
  solid(o){o.en=true;o.on=true;this.solids.push(o);return o}
  // box: y is the BOTTOM
  box(x,y,z,w,h,d,m,{rot=0,solid=true,top=false,sh=true,beh=true,s}={}){const o=this.add(new THREE.Mesh(boxG(w,h,d,s),m),x,y+h/2,z,sh);o.rotation.y=rot;if(solid){const q=this.solid({x,y:y+h/2,z,hx:w/2,hy:h/2,hz:d/2,rot,mesh:o});if(top)this.tops.push([x,y+h,z]);if(beh&&h>1.2&&w<30)this.behinds.push([x,z,Math.max(w,d)/2+.9])}return o}
  cyl(x,y,z,rt,rb,h,m,{solid=true,top=false,seg=20,sh=true}={}){const o=this.add(new THREE.Mesh(cylG(rt,rb,h,seg),m),x,y+h/2,z,sh);if(solid){this.solid({c:1,x,y:y+h/2,z,r:Math.max(rt,rb*.8),hy:h/2,mesh:o});if(top)this.tops.push([x,y+h,z])}return o}
  rock(x,z,s,m,{top=false,solid=true,sy=1,dy=0}={}){const y=this.H(x,z)+dy,o=new THREE.Mesh(ROCKS()[(this.rnd()*4)|0],m);o.scale.set(s,s*sy,s);o.rotation.y=this.rnd()*6.28;this.add(o,x,y+.3*s*sy,z);if(solid){const t=.72*s*sy;this.solid({c:1,x,y:y+t/2-.5,z,r:s*.78,hy:t/2+.5,mesh:o});if(top&&(t<2.9||this.grav<1))this.tops.push([x,y+t+.05,z]);this.behinds.push([x,z,s+.6])}this.keep.push([x,z,s+1]);return o}
  free(x,z,r=1){for(const k of this.keep)if(Math.hypot(x-k[0],z-k[1])<k[2]+r)return false;return true}
  ok(x,z,slope=.55){const h=this.H(x,z),C=this.C;if(C.water!=null&&h<C.water+.5||C.lava!=null&&h<C.lava+.7||h<-12)return false;if(Math.max(Math.abs(x),Math.abs(z))>this.R)return false;return this.slope(x,z)<slope}
  inSolid(x,y,z,r=.5){for(const s of this.solids){if(!s.en||y+1<s.y-s.hy||y>s.y+s.hy)continue;if(s.c){if(Math.hypot(x-s.x,z-s.z)<s.r+r)return s}else{const c=Math.cos(s.rot||0),n=Math.sin(s.rot||0),a=x-s.x,b=z-s.z;if(Math.abs(a*c-b*n)<s.hx+r&&Math.abs(a*n+b*c)<s.hz+r)return s}}return null}
  ground(min=8,max=this.R-8,o={}){for(let i=0;i<900;i++){const a=this.rnd()*6.283,d=Math.sqrt(lerp((min/max)**2,1,this.rnd()))*max,x=Math.cos(a)*d,z=Math.sin(a)*d;if(this.ok(x,z,o.sl)&&(!o.free||this.free(x,z,o.free))&&!this.inSolid(x,this.H(x,z)+.3,z,o.r||.9))return[x,this.H(x,z),z]}return[6,this.H(6,6),6]}
  scatter(n,fn,min,max,o={free:1.5}){for(let i=0;i<n;i++){const p=this.ground(min,max,o);fn(p,i)}}
  forest(n,type,{s=[.8,1.5],tint,snow,min=12,r=2.6}={}){const G=treeGeos(type),pts=[];this.scatter(n,p=>{pts.push(p);this.keep.push([p[0],p[2],r])},min,this.R-6,{free:1.2,sl:.7});
    const t=new THREE.InstancedMesh(G.trunk,mat('bark',type==='palm'?{color:'#d8c4a0'}:{}),n),lm=windPatch(new THREE.MeshStandardMaterial({map:leafTex(type),alphaTest:.42,side:THREE.DoubleSide,roughness:.75,color:tint||'#fff',emissive:'#fff',emissiveMap:leafTex(type),emissiveIntensity:.3}),.009),l=new THREE.InstancedMesh(G.leaf,lm,n);
    if(snow){const w=lm.onBeforeCompile;lm.onBeforeCompile=s=>{w(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.93,1.),smoothstep(.3,.75,.5+.3*sin(vMapUv.x*37.)*sin(vMapUv.y*29.)+.25*sin(vMapUv.x*13.+vMapUv.y*17.)));')}}
    const m=new THREE.Matrix4(),c=new THREE.Color();pts.forEach((p,i)=>{const k=lerp(s[0],s[1],this.rnd()),y=this.rnd()*6.28;m.compose(V3(p[0],p[1]-.15,p[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,y,0)),V3(k,k*(.9+this.rnd()*.3),k));t.setMatrixAt(i,m);l.setMatrixAt(i,m);l.setColorAt(i,c.setHSL(.2+this.rnd()*.06,.25,.72+this.rnd()*.2));this.solid({c:1,x:p[0],y:p[1]+2,z:p[2],r:.36*k,hy:2.6});this.behinds.push([p[0],p[2],1])});
    for(const o of[t,l]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;this.scene.add(o)}}
  grassInit(){const C=this.C,n=this.gn=C.grass,g=new THREE.BufferGeometry(),P=[],K=[],N=[],a=new THREE.Color(C.gc[0]),b=new THREE.Color(C.gc[1]),r=seedR(3);
    for(let i=0;i<6;i++){const an=i*1.05+r(),d=.09*r(),h=.28+r()*.32,w=.028,ln=.14*r()+.05,x=Math.cos(an)*d,z=Math.sin(an)*d,px=-Math.sin(an)*w,pz=Math.cos(an)*w,mx=x+Math.cos(an)*ln*.4,mz=z+Math.sin(an)*ln*.4,q=a.clone().lerp(b,.5);
      const tri=[[x-px,0,z-pz,a],[x+px,0,z+pz,a],[mx+px*.7,h*.55,mz+pz*.7,q],[x-px,0,z-pz,a],[mx+px*.7,h*.55,mz+pz*.7,q],[mx-px*.7,h*.55,mz-pz*.7,q],[mx-px*.7,h*.55,mz-pz*.7,q],[mx+px*.7,h*.55,mz+pz*.7,q],[x+Math.cos(an)*ln*1.5,h,z+Math.sin(an)*ln*1.5,b]];for(const t of tri){P.push(t[0],t[1],t[2]);K.push(t[3].r,t[3].g,t[3].b);N.push(0,1,0)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    const m=windPatch(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8}),.22);
    const I=this.gr=new THREE.InstancedMesh(g,m,n);I.frustumCulled=false;I.receiveShadow=true;this.go=new Float32Array(n*4);for(let i=0;i<n;i++){this.go[i*4]=(r()-.5)*46;this.go[i*4+1]=(r()-.5)*46;this.go[i*4+2]=r()*6.28;this.go[i*4+3]=1e9}this.scene.add(I);this.gp=null}
  grassUpd(px,pz){if(!this.gr||this.gp&&Math.hypot(px-this.gp[0],pz-this.gp[1])<2.5)return;this.gp=[px,pz];const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),L=46;for(let i=0;i<this.gn;i++){const o=i*4,x=this.go[o]+Math.round((px-this.go[o])/L)*L,z=this.go[o+1]+Math.round((pz-this.go[o+1])/L)*L,k=x*1000+z;if(k===this.go[o+3])continue;this.go[o+3]=k;const y=this.H(x,z);let s=(this.C.water!=null&&y<this.C.water+.8)||y<-5||this.slope(x,z)>.75?0:.45+hash2(x*9,z*9)*.45+Math.max(0,fbm(x*.12,z*.12,2)-.5)*1.7;m.compose(V3(x,y-.02,z),q.setFromEuler(e.set(0,this.go[o+2],0)),V3(s,s,s));this.gr.setMatrixAt(i,m)}this.gr.instanceMatrix.needsUpdate=true}
  flakes(c,n,s,v){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=(Math.random()-.5)*(i%3===1?24:44);g.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:s*2.2,map:glowT(),blending:c==='#ff8a3a'?THREE.AdditiveBlending:THREE.NormalBlending,transparent:true,opacity:.85,depthWrite:false}));o.frustumCulled=false;this.scene.add(o);this.tick.push((t,d,pl)=>{o.position.copy(pl);const a=g.attributes.position.array;for(let i=0;i<n;i++){a[i*3+1]+=v*d;a[i*3]+=Math.sin(t+i)*d*.4;if(a[i*3+1]<-12)a[i*3+1]+=24;if(a[i*3+1]>12)a[i*3+1]-=24}g.attributes.position.needsUpdate=true})}
  /* floating parkour. diff 1 easy .. 3 evil. returns [end xyz] */
  chain(sx,sz,a0,n,diff,m,{y0,dir=1,rad=0,cx=0,cz=0,rise=1.05,grow=0}={}){
    const r=this.rnd,gm=1/Math.sqrt(this.grav)*(this.grav<1?1.05:1);let x=sx,z=sz,y=y0??this.H(sx,sz)+.9,a=a0,prev=0;
    for(let i=0;i<n;i++){
      const last=i===n-1; let ty='solid';const q=r(); if(!last&&i>0&&diff>1){if(diff===2)ty=q<.2?'move':q<.36?'fade':q<.46&&prev!=='fake'?'fake':q<.56?'spin':'solid';else ty=q<.17?'move':q<.34?'fade':q<.48&&prev!=='fake'?'fake':q<.6?'spin':q<.72?'blink':q<.8?'tiny':'solid'}
      const w=last?3.4:ty==='tiny'?.8:ty==='spin'?3.4:diff===1?2.4:diff===2?2:1.75, h=.5;
      const pr=this._pw||2, gap=((diff===1?2.2:diff===2?3:3.7)+r()*.8)*gm, D=gap+(i?pr/2:.6)+w/2;
      if(i){ if(rad){const R=rad+grow*i;a+=dir*D/R;x=cx+Math.cos(a)*R;z=cz+Math.sin(a)*R}else{a+=(r()-.5)*.9;let nx=x+Math.cos(a)*D,nz=z+Math.sin(a)*D,k=0;while((Math.hypot(nx,nz)>this.R-8||this.H(nx,nz)>y+1||this.inSolid(nx,y-.8,nz,1.9)||this.inSolid(nx,y+2,nz,1.4))&&k++<30){a+=.45;nx=x+Math.cos(a)*D;nz=z+Math.sin(a)*D}x=nx;z=nz} y+=(rise+(r()-.5)*.35)*(this.grav<1?1.5:1); if(!rad)y=Math.max(y,this.H(x,z)+1.1) }
      this._pw=ty==='tiny'?.8:w; this.plat(x,y,z,w,h,ty,m,a);
      if(ty==='fake'){ // the real one sits beside its twin
        const s=r()<.5?1:-1,ox=-Math.sin(a)*2.5*s,oz=Math.cos(a)*2.5*s; this.plat(x+ox,y,z+oz,w,h,'solid',m,a); x+=ox*.5;z+=oz*.5 }
      prev=ty;
    }
    return [x,y,z];
  }
  plat(x,y,z,w,h,ty,m,rot=0){
    const o=this.box(x,y-h,z,w,h,w,ty==='fade'?flat('#d8603a',{roughness:.5}):ty==='blink'?flat('#3aa0d8',{roughness:.3}):m,{rot,beh:false,s:3}),s=this.solids[this.solids.length-1]; s.ty=ty; s.home=[x,y-h/2,z];
    if(ty==='move'){const ph=this.rnd()*6.28,ax=this.rnd()<.35?1:0,A=1.5;this.tick.push(t=>{const k=Math.sin(t*1.15+ph)*A;const ny=s.home[1]+(ax?k*.7:0),nx=s.home[0]+(ax?0:-Math.sin(rot)*k*1.3),nz=s.home[2]+(ax?0:Math.cos(rot)*k*1.3);s.dx=nx-s.x;s.dy=ny-s.y;s.dz=nz-s.z;s.x=nx;s.y=ny;s.z=nz;o.position.set(nx,ny,nz)})}
    if(ty==='blink'){const ph=this.rnd()*4;this.tick.push(t=>{const k=(t+ph)%4;s.en=k<2.5;o.visible=k<1.9||(k<2.5&&(t*10|0)%2===0)})}
    if(ty==='fade'){s.t=0;this.tick.push((t,d)=>{if(s.t>0){s.t+=d;o.position.x=s.x+(s.t<.8?Math.sin(t*60)*.05:0);if(s.t>.8){s.en=false;o.visible=false}if(s.t>3.2){s.t=0;s.en=o.visible=true;o.position.x=s.x}}})}
    if(ty==='fake'){s.fake=1;o.material=m.clone();o.material.color.multiplyScalar(.93)}
    if(ty==='spin'){const b=new THREE.Mesh(cylG(.13,.13,w*1.5,10),flat('#e8322a',{roughness:.3}));b.rotation.z=Math.PI/2;const g=new THREE.Group();g.add(b);const c=new THREE.Mesh(cylG(.2,.25,.9),flat('#333'));c.position.y=-.1;g.add(c);this.add(g,x,y+.5,z);const v=(this.rnd()<.5?-1:1)*(1.5+this.rnd()*.7);this.tick.push(t=>g.rotation.y=t*v);this.haz.push({x,y:y+.5,z,r:w*.75,ang:()=>g.rotation.y,v})}
    return s;
  }
  portal(x,z,to,rot,py){const y=py??this.H(x,z),g=new THREE.Group(),fr=mat('stone',{color:'#c9c2d4'});for(const s of[-1,1]){const p=new THREE.Mesh(boxG(.6,4,.7,2),fr);p.position.set(s*1.5,2,0);g.add(p)}const t=new THREE.Mesh(boxG(4.2,.7,.9,2),fr);t.position.y=4.2;g.add(t);
    const im=new THREE.Mesh(new THREE.PlaneGeometry(2.4,3.9),new THREE.MeshBasicMaterial({map:worldPic(to),side:THREE.DoubleSide,fog:false}));im.position.y=1.95;g.add(im);const lb=label(WORLDS[to].n);lb.position.y=5.1;g.add(lb);g.rotation.y=rot;this.add(g,x,y,z);im.castShadow=false;
    const c=Math.cos(rot),s=Math.sin(rot);for(const k of[-1,1])this.solid({c:1,x:x+c*1.5*k,y:y+2,z:z-s*1.5*k,r:.45,hy:2});this.keep.push([x,z,3.2]);this.portals.push({x,y,z,to})}
  place(){ // give every brainrot in this world a home
    const r=this.rnd,used=[],far=p=>used.every(u=>Math.hypot(u[0]-p[0],u[2]-p[2])>3.4&&true),pick=f=>{let p;for(let i=0;i<60;i++){p=f();if(p&&far(p))break}used.push(p);return p};
    const gr=(a,b)=>pick(()=>this.ground(a,b,{r:1})),deck=this.decks; this.ents=[];
    const mats=this.pm||mat('rock');let hi=0;
    for(const d of BR){ if((d.loc??d.w)!==this.w)continue; const S=this.spots[d.how]; let p;
      if(S&&S.length)p=S.shift();
      else switch(d.how){
        case'behind': p=pick(()=>{const b=this.behinds[(r()*this.behinds.length)|0];if(!b)return null;for(let i=0;i<8;i++){const a=r()*6.28,x=b[0]+Math.cos(a)*b[2],z=b[1]+Math.sin(a)*b[2];if(this.ok(x,z,.8)&&!this.inSolid(x,this.H(x,z)+.2,z,.35)&&Math.hypot(x,z)>9)return[x,this.H(x,z),z]}return null})||gr(10); break;
        case'top': p=this.tops.length?this.tops.splice((r()*this.tops.length)|0,1)[0]:gr(10); break;
        case'high': {const s=this.ground(14,this.R*.6,{r:2,sl:.5}); p=this.chain(s[0],s[2],r()*6.28,8+hi++*2,1,mats); break}
        case'obby': {const s=this.ground(16,this.R*.5,{r:2}); p=this.chain(s[0],s[2],r()*6.28,this.grav<1?20:24,2,mats,{rise:1.15}); break}
        case'still': p=gr(12); break;
        case'void': {for(let i=0;i<200;i++){const a=r()*6.283;let d2=this.R;while(!this.ok(Math.cos(a)*d2,Math.sin(a)*d2,1.2)&&d2>10)d2-=.5;const h=Math.max(this.H(Math.cos(a)*d2,Math.sin(a)*d2),-2);let x,z;for(let k=0;k<9;k++){x=Math.cos(a)*(d2+1.6+k*2.6);z=Math.sin(a)*(d2+1.6+k*2.6);const s=this.solid({x,y:h+.1,z,hx:1.5,hy:.25,hz:1.5,rot:-a});s.inv=1;const sp=glow('#fff6c0',.5);sp.position.set(x,h+.75,z);this.scene.add(sp);this.tick.push(t=>{sp.material.opacity=Math.max(0,Math.sin(t*1.6-k*.7))*.5})}p=[x,h+.35,z];break}break}
        case'fakewall': {const q=this.ground(20,this.R-14,{free:4,r:3});p=q;const o=new THREE.Mesh(ROCKS()[1],this.rkm||mat(this.C.rk));o.scale.set(3.2,3,3.2);this.add(o,q[0],q[1]+.7,q[2]);this.keep.push([q[0],q[2],4]);break}
        case'last': p=[0,this.H(0,-6),-6]; break;
        case'rng':case'still5':case'lightning': p=gr(20); break;
        default: p=gr(d.r===0?7:14,d.r===0?this.R*.75:undefined);
      }
      this.ents.push({d,p}); }
  }
  dispose(){this.env.dispose();this.scene.traverse(o=>{if(o.geometry&&!o.geometry.userData.h&&!keepG.has(o.geometry))o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
}
const keepG=new Set();
let _rk;const ROCKS=()=>{if(!_rk){_rk=[1,2,3,4].map(i=>rockG(i));_rk.forEach(g=>keepG.add(g));for(const t of['oak','pine','palm']){const g=treeGeos(t);keepG.add(g.trunk);keepG.add(g.leaf)}}return _rk};
let _wn;const WATERN=()=>{if(_wn)return _wn;const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=new ImageData(n,n),f=(u,v)=>{const p=6.283/n;return Math.sin(u*p*3+Math.sin(v*p*2)*1.4)*.5+Math.sin(v*p*5+Math.sin(u*p*3)*1.2)*.35+Math.sin((u+v)*p*7+Math.sin(v*p*4))*.22+Math.sin((u*2-v)*p*6)*.15};for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=(f(i+1,j)-f(i-1,j))*3,b=(f(i,j+1)-f(i,j-1))*3,l=1/Math.hypot(a,b,1);d.data.set([(.5-a*l/2)*255,(.5-b*l/2)*255,(.5+l/2)*255,255],(j*n+i)*4)}x.putImageData(d,0,0);_wn=new THREE.CanvasTexture(c);_wn.wrapS=_wn.wrapT=THREE.RepeatWrapping;return _wn};
let _gt;const glowT=()=>{if(_gt)return _gt;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return _gt=new THREE.CanvasTexture(c)};
const glow=(c,s)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT(),color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));o.scale.set(s,s,1);return o};
const FONT='"Lilita One",Impact,"Arial Black",sans-serif';
function label(t,c='#fff',w=5){const k=document.createElement('canvas');k.width=512;k.height=96;const x=k.getContext('2d');let s=60;do{x.font=s+'px '+FONT;s-=3}while(x.measureText(t).width>490);x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.lineJoin='round';x.strokeStyle='#111';x.strokeText(t,256,50);x.fillStyle=c;x.fillText(t,256,50);const T=new THREE.CanvasTexture(k);T.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Sprite(new THREE.SpriteMaterial({map:T,transparent:true,depthWrite:false}));o.scale.set(w,w*96/512,1);return o}
// little painted picture of each world for portals and the world menu
const picC={};function worldCanvas(w){if(picC[w])return picC[w];const c=document.createElement('canvas');c.width=300;c.height=420;const x=c.getContext('2d'),[a,b,g,d]=WORLDS[w].p,r=seedR(w+40);let q=x.createLinearGradient(0,0,0,260);q.addColorStop(0,a);q.addColorStop(1,b);x.fillStyle=q;x.fillRect(0,0,300,420);
  if(w===4||w===7)for(let i=0;i<110;i++){x.fillStyle=`rgba(255,255,255,${r()})`;x.fillRect(r()*300,r()*230,1.6,1.6)}
  q=x.createRadialGradient(210,90,4,210,90,110);q.addColorStop(0,'rgba(255,250,220,.95)');q.addColorStop(.14,'rgba(255,240,190,.55)');q.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=q;x.fillRect(0,0,300,300);
  const ridge=(y,h,f,col,s)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,420);for(let i=0;i<=300;i+=3)x.lineTo(i,y-fbm(i*f+s,s,4)*h);x.lineTo(300,420);x.fill()};
  const mc=(p,q,t)=>'rgb('+mix3(hx(p),hx(q),t).map(Math.round)+')';
  if(w===4){for(let l=0;l<3;l++)for(let i=0;i<11;i++){const h=90+r()*150-l*20;x.fillStyle=mc(d,b,.35-.15*l);x.fillRect(i*30-8,300+l*20-h,27,h+130);for(let k=0;k<h/9;k++)for(let m=0;m<4;m++)if(r()<.4){x.fillStyle=r()<.7?'#ffdf90':'#7fe0ff';x.fillRect(i*30-4+m*6,304+l*20-h+k*9,3,4)}}}
  else if(w===8){x.fillStyle='#d9c96c';x.fillRect(0,0,300,420);for(let i=6;i>0;i--){const s=i/6;x.fillStyle=mc('#6d6128','#e2d47c',s);x.fillRect(150-150*s,200-200*s,300*s,440*s);x.fillStyle='#fffbe0';x.fillRect(150-40*s,200-190*s,80*s,12*s)}x.fillStyle='#1a1608';x.fillRect(138,186,24,46)}
  else if(w===9){ridge(330,60,.02,d,3);for(let i=0;i<16;i++){x.fillStyle=mc(d,b,.2+.3*(i%2));x.fillRect(120+Math.sin(i*1.1)*46,390-i*23,56,9)}x.fillStyle=d;x.fillRect(136,30,24,390)}
  else if(w===6){x.fillStyle='#b5793f';x.fillRect(0,250,300,24);x.fillRect(30,270,22,150);x.fillRect(250,270,22,150);x.fillStyle='#d23b30';x.beginPath();x.ellipse(90,215,38,36,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(180,200,44,50);x.fillStyle='#efe6d6';x.fillRect(0,390,300,30)}
  else{ridge(250,120,.012,mc(d,b,.6),2);ridge(300,110,.02,mc(d,b,.3),7);ridge(345,60,.014,g,4);
    if(w===5){x.fillStyle='#1a0f0e';x.beginPath();x.moveTo(40,340);x.lineTo(125,130);x.lineTo(170,130);x.lineTo(280,340);x.fill();x.strokeStyle='#ff7a1f';x.lineWidth=7;x.beginPath();x.moveTo(148,130);x.bezierCurveTo(130,210,180,240,150,345);x.stroke()}
    if(w===2)for(const[X,s]of[[90,80],[190,120]]){x.fillStyle='#c98a4a';x.beginPath();x.moveTo(X-s,350);x.lineTo(X,350-s*1.1);x.lineTo(X+s,350);x.fill();x.fillStyle='#8f5a2c';x.beginPath();x.moveTo(X,350-s*1.1);x.lineTo(X+s,350);x.lineTo(X+s*.3,350);x.fill()}
    if(w===0||w===3)for(let i=0;i<15;i++){const X=r()*300,Y=330+r()*60,s=20+r()*26;x.fillStyle=mc(d,'#0a1408',r()*.4);x.beginPath();if(w===3){x.moveTo(X-s*.5,Y);x.lineTo(X,Y-s*2);x.lineTo(X+s*.5,Y)}else x.ellipse(X,Y-s,s*.7,s*.8,0,0,7);x.fill()}
    if(w===1){x.fillStyle=d;x.fillRect(0,290,300,50);x.strokeStyle='#5b4326';x.lineWidth=9;x.beginPath();x.moveTo(70,400);x.quadraticCurveTo(80,280,120,200);x.stroke();x.strokeStyle='#2f7a34';x.lineWidth=8;for(let i=0;i<7;i++){x.beginPath();x.moveTo(120,200);x.quadraticCurveTo(120+Math.cos(i*.9)*40,170+Math.sin(i*.9)*18,120+Math.cos(i*.9)*78,215+Math.sin(i*.9)*22);x.stroke()}}
    if(w===7){x.fillStyle='#3f7fd0';x.beginPath();x.arc(90,110,44,0,7);x.fill();x.fillStyle='#e8f2f4';x.beginPath();x.ellipse(80,100,26,9,.5,0,7);x.fill()}}
  return picC[w]=c}
const picT={};function worldPic(w){if(picT[w])return picT[w];const t=new THREE.CanvasTexture(worldCanvas(w));t.colorSpace=THREE.SRGBColorSpace;return picT[w]=t}
