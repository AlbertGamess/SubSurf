import * as T from 'three';
import {RGBELoader} from 'rgbe';
import {buildWorld,TRACK,TK} from './world.js';
import {Sound} from './sound.js';
const $=i=>document.getElementById(i),clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const COL=[0xd01212,0x0b57d0,0xf2a900,0x12904a,0xf2f4f6,0x15181c,0x6a1fc0,0xff4fa0,0x10b8b0,0x9ad018,0xd89a20,0xff6a10].map(x=>'#'+x.toString(16).padStart(6,'0')),LAPS=3;
// ---------- texts
const TX={es:{one:'Un jugador',two:'Dos jugadores',again:'Otra vez',menu:'Menú',ready:'¡Listo!',wait:'Tu amigo pulsa «Dos jugadores» en este juego y escribe el código.',both:'¡Ya estáis los dos! Pulsad «¡Listo!».',other:'Esperando al otro…',off:'No hay amigos conectados. Crea un código o escribe el de tu amigo.',conn:'Conectando…',go:'¡YA!',lap:'Vuelta',last:'¡Última vuelta!',win:'¡Has ganado!',fin:n=>`¡${n}.º puesto!`,busy:'Hay una carrera en marcha. Espera un momento.',err:'No se ha podido cargar. Cierra y vuelve a abrir el juego.'},
en:{one:'One player',two:'Two players',again:'Again',menu:'Menu',ready:'Ready!',wait:'Your friend taps “Two players” in this game and types the code.',both:'You are both here! Tap “Ready!”.',other:'Waiting for the other player…',off:'No friends connected. Make a code, or type your friend’s code.',conn:'Connecting…',go:'GO!',lap:'Lap',last:'Last lap!',win:'You win!',fin:n=>`${n}${['','st','nd','rd'][n]||'th'} place!`,busy:'A race is on. Wait a moment.',err:'It could not load. Close the game and open it again.'}};
const store={get(k){try{return localStorage.getItem('cr_'+k)}catch{return null}},set(k,v){try{localStorage.setItem('cr_'+k,v)}catch{}}};
let lang=gameLang,color=clamp(+(store.get('col')??0)|0,0,11);
const t=k=>TX[lang][k];
function say(s){try{const u=new SpeechSynthesisUtterance(s);u.lang=lang=='es'?'es-ES':'en-US';u.rate=1.1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
// ---------- renderer
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.86;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let pr=Math.min(devicePixelRatio||1,1.75);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.2,6000);
function size(){R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
// ---------- loading
let done=0;const step=()=>{$('lb').style.width=3+97*(++done/7)+'%'};
const tex=(u,srgb=1,rep=1)=>new Promise((ok,no)=>new T.TextureLoader().load(u,x=>{if(srgb)x.colorSpace=T.SRGBColorSpace;if(rep)x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());step();ok(x)},0,no));
const js=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()}).then(x=>(step(),x));
const bin=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
let W,carData,GEO={},P,snd=new Sound();
async function load(){
 const [env,cd,sky,grass,wn,trees]=await Promise.all([js('env.json'),js('car.json'),tex('sky.jpg',0,0),tex('grass.jpg'),tex('waternormals.jpg',0),tex('trees.webp',1,0)]);
 const d=new RGBELoader().parse(bin(env.hdr)),h=new T.DataTexture(d.data,d.width,d.height,T.RGBAFormat,d.type);
 h.mapping=T.EquirectangularReflectionMapping;h.minFilter=h.magFilter=T.LinearFilter;h.flipY=true;h.colorSpace=T.LinearSRGBColorSpace;h.needsUpdate=true;
 const pm=new T.PMREMGenerator(R);scene.environment=pm.fromEquirectangular(h).texture;h.dispose();
 carData=cd;for(const l of['hi','lo','whi','wlo']){GEO[l]={};for(const k in cd[l]){const g=cd[l][k],b=new T.BufferGeometry(),p=new Int16Array(bin(g.p)),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/12000;b.setAttribute('position',new T.BufferAttribute(f,3));b.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin(g.n)),3,true));b.setIndex(new T.BufferAttribute(new Uint16Array(bin(g.i)),1));GEO[l][k]=b}}
 W=buildWorld(scene,{sky,grass,wn,trees});P=TRACK;extras();step();
}
// ---------- cars
const M=(c,m,r,o={})=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,...o});
const mats={trim:new T.MeshPhysicalMaterial({color:0x101215,metalness:.6,roughness:.35,clearcoat:.6}),black:M(0x0b0b0c,.2,.6),seat:M(0x5a1a12,0,.55),metal:M(0xc8ccd0,1,.22),chrome:M(0xffffff,1,.03),rim:M(0x1a1c20,.85,.28),tire:M(0x121212,0,.85),caliper:M(0xb01010,.4,.4),signal:M(0x401800,0,.3,{emissive:0xff6a00,emissiveIntensity:.5}),head:M(0xffffff,0,.2,{emissive:0xf4f8ff,emissiveIntensity:3.2}),
 glass:new T.MeshPhysicalMaterial({color:0x0a0f14,metalness:0,roughness:.02,transparent:true,opacity:.7,envMapIntensity:1.6,specularIntensity:1})};
const blob=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d');g.filter='blur(9px)';g.fillStyle='#000';if(g.filter=='none'||!g.filter){g.globalAlpha=.06;for(let i=0;i<16;i++)g.fillRect(6+i,8+i*1.6,52-2*i,112-3.2*i)}else g.fillRect(13,16,38,96);const x=new T.CanvasTexture(c);return new T.MeshBasicMaterial({map:x,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2})})();
const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#9fe6ffcc');r.addColorStop(1,'#0060ff00');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const puffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');for(let i=0;i<26;i++){const x=32+Math.cos(i*2.4)*i*.6,y=32+Math.sin(i*2.4)*i*.6,r=g.createRadialGradient(x,y,0,x,y,14);r.addColorStop(0,'#ffffff22');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64)}return new T.CanvasTexture(c)})();
function makeCar(ci,q){
 const o=new T.Group(),b=new T.Group();o.add(b);const G=GEO[q],w=GEO[q=='hi'?'whi':'wlo'];
 const paint=new T.MeshPhysicalMaterial({color:COL[ci],metalness:.3,roughness:.42,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:.85}),brake=M(0x300000,0,.3,{emissive:0xff0a05,emissiveIntensity:.7});
 for(const k in G){const m=new T.Mesh(G[k],k=='paint'?paint:k=='brake'?brake:mats[k]||mats.black);m.castShadow=k=='paint'||k=='trim'||k=='glass'||k=='black';m.receiveShadow=k!='glass';if(k=='glass')m.renderOrder=2;b.add(m)}
 const wh=carData.wheels.map(([n,x,y,z])=>{const s=new T.Group();s.position.set(x,y,z);const r=new T.Group();s.add(r);const f=new T.Group();f.rotation.y=x<0?Math.PI:0;r.add(f);for(const k in w){const m=new T.Mesh(w[k],mats[k]);m.castShadow=k=='tire';f.add(m)}o.add(s);s.r=r;s.front=z>0;return s});
 const sh=new T.Mesh(new T.PlaneGeometry(3.1,5.7),blob);sh.rotation.x=-Math.PI/2;sh.position.set(0,.035,.24);sh.renderOrder=1;o.add(sh);
 const fl=[-.42,.42].map(x=>{const s=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(x,.36,-2.15);s.visible=false;b.add(s);return s});
 scene.add(o);
 return{o,b,wh,fl,paint,brake,setCol(i){paint.color.set(COL[i]);this.ci=i},ci};
}
// ---------- track helpers
function proj(c){const N=P.N;let bi=c.i,bd=1e9;const full=c.i==null||c.i<0,a=full?0:c.i-14,z=full?N:c.i+15;for(let k=a;k<z;k++){const i=(k+N)%N,dx=c.x-P.X[i],dz=c.z-P.Z[i],d=dx*dx+dz*dz;if(d<bd){bd=d;bi=i}}
 const i=bi,dx=c.x-P.X[i],dz=c.z-P.Z[i],al=dx*P.TX[i]+dz*P.TZ[i],s=i*P.ds+al;c.lat=-dx*P.TZ[i]+dz*P.TX[i];
 if(c.i!=null&&c.i>=0){let q=s-c.s;if(q>P.L/2)q-=P.L;if(q<-P.L/2)q+=P.L;c.prog+=q}c.i=i;c.s=s}
const at=s=>{s=((s%P.L)+P.L)%P.L;const f=s/P.ds,i=Math.floor(f)%P.N,j=(i+1)%P.N,u=f-Math.floor(f);return{i,x:lerp(P.X[i],P.X[j],u),y:lerp(P.Y[i],P.Y[j],u),z:lerp(P.Z[i],P.Z[j],u),tx:lerp(P.TX[i],P.TX[j],u),tz:lerp(P.TZ[i],P.TZ[j],u),k:lerp(P.K[i],P.K[j],u),v:lerp(P.V[i],P.V[j],u)}};
function pose(c,dt){ // put mesh on the road
 const a=at(c.s),al=Math.abs(c.lat),y=a.y-(al>8?Math.min((al-8)*.02,.12):0),b=at(c.s+2),d=at(c.s-2),pitch=-Math.atan2(b.y-d.y,4)*Math.cos(wrap(c.yaw-Math.atan2(a.tx,a.tz)));
 const m=c.m,off=al>9.2&&c.v>8,sh=off?Math.sin(c.d*1.9)*.02+Math.sin(c.d*3.1)*.012:0;
 c.vs=lerp(c.vs||0,c.st||0,1-Math.exp(-7*dt));c.va=lerp(c.va||0,clamp((c.v-(c.pv??c.v))/Math.max(dt,.001),-40,25),1-Math.exp(-5*dt));c.pv=c.v;
 m.o.position.set(c.x,y+.0,c.z);m.o.rotation.set(pitch,c.yaw-c.vs*.13*clamp(c.v/40,0,1),0,'YXZ');
 m.b.rotation.set(-c.va*.0016+sh*.4,0,-c.vs*.045*clamp(c.v/30,0,1)+sh*.5);m.b.position.y=sh;
 c.d=(c.d||0)+c.v*dt;for(const w of m.wh){w.r.rotation.x=c.d/.384%6.2832;if(w.front)w.rotation.y=-c.vs*.4*(1-clamp(c.v/120,0,.6))}
 m.brake.emissiveIntensity=c.br?6:.7;for(const f of m.fl){f.visible=!!c.nit;if(c.nit){const q=.5+Math.random()*.35;f.scale.set(q,q,1)}}
}
// ---------- particles, skids
let puffs=[],pi=0,skid,si=0;const Q=new T.Object3D();
function fx(){for(let i=0;i<44;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0}));s.l=0;s.visible=false;scene.add(s);puffs.push(s)}
 skid=new T.InstancedMesh(new T.PlaneGeometry(.24,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x08080a,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),420);Q.scale.set(0,0,0);Q.updateMatrix();for(let i=0;i<420;i++)skid.setMatrixAt(i,Q.matrix);skid.frustumCulled=false;scene.add(skid)}
function puff(x,y,z,dust,v){const s=puffs[pi++%puffs.length];s.l=1;s.visible=true;s.position.set(x,y+.3,z);s.scale.setScalar(.8);s.material.color.set(dust?0xb09a74:0xf0f2f4);s.material.rotation=Math.random()*6;s.k=dust?1:.75;s.u=v}
function wheelsFx(c,dt){const slip=Math.abs(c.vs)>.72&&c.v>32||c.br&&c.v>22,off=Math.abs(c.lat)>9.3&&c.v>10;if(W.wet&&c.v>20&&Math.random()<dt*16){const q=c.m.o.rotation.y;puff(c.x-Math.sin(q)*2+(Math.random()-.5)*1.4,c.m.o.position.y,c.z-Math.cos(q)*2,0,1)}c.slip=slip&&!off;if(!slip&&!off){c.lx=null;return}
 const f=[Math.sin(c.m.o.rotation.y),Math.cos(c.m.o.rotation.y)];for(const sd of[-1,1]){const x=c.x-f[0]*1.31+f[1]*.98*sd,z=c.z-f[1]*1.31-f[0]*.98*sd,y=c.m.o.position.y;
  if(Math.random()<dt*(off?26:15))puff(x,y,z,off,c.v*.25);
  if(c.slip){const k=sd<0?'l0':'l1';if(c.lx&&c[k]){const[a,b]=c[k],L=Math.hypot(x-a,z-b);if(L>.9){if(L<6){Q.position.set((x+a)/2,y+.025,(z+b)/2);Q.rotation.set(0,Math.atan2(x-a,z-b),0);Q.scale.set(1,1,L);Q.updateMatrix();skid.setMatrixAt(si++%420,Q.matrix);skid.instanceMatrix.needsUpdate=true}c[k]=[x,z]}}else c[k]=[x,z]}}c.lx=c.slip}
// ---------- input
const key={l:0,r:0,b:0,n:0},km={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowDown:'b',s:'b',S:'b',' ':'n',Shift:'n'};
const inp={l:0,r:0,b:0,n:0},tp={};
addEventListener('keydown',e=>{const k=km[e.key];if(k&&(mode=='race'||mode=='count')){key[k]=1;e.preventDefault()}});addEventListener('keyup',e=>{const k=km[e.key];if(k)key[k]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0});
const tb={tl:'l',tr:'r',tb:'b',tn:'n'};
function touch(){for(const i in tb){let on=0;for(const p in tp){const r=$(i).getBoundingClientRect(),q=tp[p],m=12;if(q.x>r.left-m&&q.x<r.right+m&&q.y>r.top-m&&q.y<r.bottom+m)on=1}inp[tb[i]]=on;$(i).classList.toggle('on',!!on)}}
$('hud').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',e=>{snd.unlock();if(mode=='race'||mode=='count'){tp[e.pointerId]={x:e.clientX,y:e.clientY};touch()}});
addEventListener('pointermove',e=>{if(tp[e.pointerId]){tp[e.pointerId]={x:e.clientX,y:e.clientY};touch()}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{snd.unlock();delete tp[e.pointerId];touch()});addEventListener('touchend',()=>snd.unlock());
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
// ---------- race state
let mode='load',cars=[],me,show,clock=0,cd=0,cdN=9,online=false,raceId=0,shake=0,endT=0,lapShown=0;
let camYaw=0,camP=new T.Vector3(),camL=new T.Vector3();
const spare=[];
function carMesh(ci,q){const k=spare.findIndex(m=>m.q==q);let m;if(k>=0){m=spare.splice(k,1)[0];m.setCol(ci);m.o.visible=true}else{m=makeCar(ci,q);m.q=q}return m}
function clearCars(){for(const c of cars){c.m.o.visible=false;spare.push(c.m)}cars=[]}
function mk(slot,ci,kind,id){const s=P.L-9-slot*7,a=at(s),lat=slot%2?3.2:-3.2,c={kind,id,slot,s,lat,o:lat,i:-1,prog:-9-slot*7,v:0,x:a.x-a.tz*lat,z:a.z+a.tx*lat,yaw:Math.atan2(a.tx,a.tz),st:0,nit:0,n:1,fin:0,ci,m:carMesh(ci,kind=='me'?'hi':'lo'),sk:[.965,.945,.925,.91,.9,.885][slot]||.9};
 c.i=a.i;c.s=((s%P.L)+P.L)%P.L;cars.push(c);return c}
function begin(list){ // list: [{kind,ci,id}] in grid order
 clearCars();show.o.visible=false;$('cn').innerHTML=CI+(got=0);if(online){gmode=0;cup=null;setT(0)}list.forEach((p,k)=>{const c=mk(k,p.ci,p.kind,p.id);fitOut(c.m,p.kind=='me'?mine():{rim:k%5,neon:W.hl>.5&&k%2?1+k%6:0,wing:k%3==0});if(p.kind=='me')me=c});
 mode='count';cd=3.9;cdN=9;clock=0;endT=0;lapShown=0;ui('hud');$('msg').className='';camYaw=me.yaw;cam.up.set(0,1,0);camP.set(0,0,0);snd.engine(true);if(online)send(1)}
function fill(list){const used=list.map(p=>p.ci);for(let i=0;list.length<6;i++){const ci=[2,1,4,0,3,5,8,6,11].find(x=>!used.includes(x));used.push(ci);list.push({kind:'ai',ci,id:'ai'+i})}return list}
function solo(){online=false;const l=fill([{kind:'me',ci:color}]);begin([l[1],l[2],l[0],l[3]])}
function drive(c,dt){
 const L=key.l||inp.l,Rr=key.r||inp.r,go=mode=='race'&&!c.fin;let st=(Rr?1:0)-(L?1:0);c.br=(key.b||inp.b)&&go?1:0;
 c.nit=(key.n||inp.n)&&go&&c.n>.02&&!c.br&&!c.lock;if(c.nit){c.n-=dt/(3.2+lv('tur')*.45);if(c.n<=.03)c.lock=1}else{c.n=Math.min(1,c.n+dt/13);if(!(key.n||inp.n))c.lock=0}
 if(c.fin){auto(c,dt);return}
 c.st=lerp(c.st,st,1-Math.exp(-(st?6.5:10)*dt));
 const vm=(c.pad>0?96:c.nit?92:77)+lv('eng')*1.3;if(go){c.v+=(c.v<vm?((c.nit||c.pad>0?31:19)+lv('eng')*.8)*(1-(c.v/vm)**1.7):-9)*dt;if(c.br)c.v-=46*dt;c.v-=Math.abs(c.st)**2*11*clamp(c.v/50,0,1)*dt}
 const off=Math.abs(c.lat)>9.6;if(off&&c.v>24)c.v-=(c.v-24)*1.15*dt;c.v=Math.max(0,c.v);
 c.yaw-=c.st*(1+lv('grip')*.045)*(W.wet?.93:1)*Math.min(1.5,36/Math.max(c.v,14))*clamp(c.v/7,0,1)*dt;
 const a=at(c.s),ty=Math.atan2(a.tx,a.tz),e=wrap(ty-c.yaw);c.yaw+=clamp(e,-1,1)*(st?.12:1.15)*clamp(c.v/12,.1,1)*dt+(Math.abs(e)>1.7?Math.sign(e)*1.6*dt:0);
 // the car keeps following part of the bend by itself
 c.yaw-=a.k*c.v*dt*.42*Math.cos(e);
 c.x+=Math.sin(c.yaw)*c.v*dt;c.z+=Math.cos(c.yaw)*c.v*dt;proj(c);walls(c);
}
function walls(c){const m=12.9;if(Math.abs(c.lat)>m){const a=at(c.s),sg=Math.sign(c.lat),ov=c.lat-sg*m;c.x+=a.tz*ov;c.z-=a.tx*ov;c.lat=sg*m;const e=wrap(c.yaw-Math.atan2(a.tx,a.tz)),into=-Math.sin(e)*sg;if(into>0){if(into*c.v>5){snd.hit(clamp(into*c.v/30,.2,1));shake=Math.min(1,into*c.v/22);for(let i=0;i<4;i++)puff(c.x,c.m.o.position.y,c.z,1,4)}c.v*=1-.55*into;c.yaw-=Math.sin(e)*Math.sign(Math.cos(e))*.9}}}
function auto(c,dt){ // finished: roll on by itself
 c.o??=c.lat;c.s+=c.v*dt;c.prog+=c.v*dt;c.v=lerp(c.v,30,1-Math.exp(-.8*dt));c.nit=0;c.br=0;rail(c,dt)}
function rail(c,dt){c.s=((c.s%P.L)+P.L)%P.L;const a=at(c.s);c.lat=c.o;c.x=a.x-a.tz*c.o;c.z=a.z+a.tx*c.o;c.yaw=Math.atan2(a.tx,a.tz);c.i=a.i;c.st=clamp(a.k*c.v*c.v/42,-1,1)}
function ai(c,dt){if(mode=='count')return rail(c,dt);if(c.fin)return auto(c,dt);
 const hum=cars.filter(x=>x.kind!='ai'&&!x.fin),lead=hum.length?Math.max(...hum.map(x=>x.prog)):c.prog,gap=c.prog-lead,rb=clamp(1-gap*.0011,.86,1.09);
 const a=at(c.s+c.v*.35),tv=a.v*c.sk*rb,ac=17*(1-(c.v/88)**2);c.br=c.v>tv+3;c.v+=clamp(tv-c.v,-40*dt,ac*dt);
 let to=clamp(a.k*420,-5,5)+(c.slot%4-1.5)*1.3;for(const q of cars)if(q!=c){let d=q.prog-c.prog;if(d>-3&&d<16&&Math.abs(q.lat-c.o)<2.9)to=q.lat+(q.lat>0?-3.6:3.6)}
 c.o+=clamp(clamp(to,-6.6,6.6)-c.o,-3.4*dt,3.4*dt);c.s+=c.v*dt;c.prog+=c.v*dt;rail(c,dt)}
function bump(){for(const q of cars){if(q==me)continue;let ds=me.s-q.s;if(ds>P.L/2)ds-=P.L;if(ds<-P.L/2)ds+=P.L;const dl=me.lat-q.lat,ox=2.15-Math.abs(dl),os=4.35-Math.abs(ds);if(ox<=0||os<=0)continue;
  const a=at(me.s);if(ox<os*.7){const p=(dl>=0?1:-1)*ox*.6;me.x-=a.tz*p;me.z+=a.tx*p;me.lat+=p;if(q.kind=='ai'&&host())q.o=clamp(q.o-p*.7,-8,8)}else{const p=(ds>=0?1:-1)*os*.6;me.x+=a.tx*p;me.z+=a.tz*p;const rv=me.v-q.v;if(ds<0&&rv>0){me.v-=rv*.75;if(q.kind=='ai'&&host())q.v+=rv*.4}else if(ds>0&&rv<0)me.v-=rv*.5}
  if(!me.hb||clock-me.hb>.4){me.hb=clock;snd.hit(.4);shake=Math.max(shake,.3)}}}
// ---------- two devices
const S=v=>typeof v=='number'&&isFinite(v)?v:0;
let room=null,rstate='off',ready=false,hst=null,goSeen=0,selfId=null,lastSend=0,myGo=null;
const peers=()=>room?room.peers().filter(p=>p.presence&&p.presence.cr===1):[];
const host=()=>!online||hst==selfId;
async function connect(){if(room||rstate=='wait')return;rstate='wait';lobby();
 try{room=window.claude?.use?await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),9e8))]):null}catch{room=null}
 if(!room){rstate='none';lobby();return}rstate='on';
 room.onPeers(ch=>{selfId=ch.peers.find(p=>p.sameTab)?.peer||selfId;net();lobby()},()=>{rstate='none';room=null;lobby()});
 room.onConnection(()=>lobby(),()=>{});pub({cr:1,in:mode=='lobby',c:color,rd:false,go:null})}
const pub=p=>{try{room?.presence(p)?.catch?.(()=>{})}catch{}};
function net(){const ps=peers();
 if(mode=='lobby'&&selfId){const inn=ps.filter(p=>p.presence.in).sort((a,b)=>a.peer<b.peer?-1:1).slice(0,4);
  if(inn.length>1&&inn.every(p=>p.presence.rd)&&inn[0].peer==selfId&&!myGo){myGo={id:Date.now(),pl:inn.map(p=>p.peer)};pub({go:myGo})}
  if(ready)for(const p of ps){const g=p.presence.go;if(g&&Array.isArray(g.pl)&&g.id!==goSeen&&g.pl.includes(selfId)&&g.pl[0]===p.peer){goSeen=raceId=g.id;online=true;hst=g.pl[0];const L=g.pl.slice(0,4).map(id=>({id,kind:id==selfId?'me':'net',ci:clamp(S(ps.find(q=>q.peer==id)?.presence.c)|0,0,11)}));
    const c=new Set();for(const q of L){while(c.has(q.ci))q.ci=(q.ci+1)%12;c.add(q.ci)}ready=false;begin(fill(L));break}}}
 if(!online||!cars.length)return;
 const live=new Set(ps.filter(p=>p.presence.r===raceId).map(p=>p.peer));
 for(const p of ps){const q=p.presence;if(q.r!==raceId||p.peer==selfId)continue;const c=cars.find(x=>x.id==p.peer);if(c&&Array.isArray(q.p)&&q.k!==c.k){c.k=q.k;const[x,z,yaw,v,st,ni,br,pg]=q.p.map(S);c.net={x,z,yaw,v,t:performance.now()};c.nst=st;c.nit=ni;c.br=br;c.prog=pg;c.fin=S(q.f);c.got=1;c.gone=0}
  if(p.peer==hst&&Array.isArray(q.a)){let j=0;for(const c of cars)if(c.kind=='ai'){const a=q.a[j++];if(Array.isArray(a)&&q.k!==c.k){c.k=q.k;const[s,o,v,f]=a.map(S);c.fin=f;c.as=s;c.ao=o;c.v=v;c.at=performance.now()}}}}
 for(const c of cars)if(c.kind=='net'&&c.got&&!live.has(c.id)){c.gone??=0;c.gone||=performance.now()}
 if(hst!=selfId&&!live.has(hst)&&cars.find(c=>c.id==hst)?.got){const l=cars.filter(c=>c.kind=='me'||c.kind=='net'&&live.has(c.id)).map(c=>c.id).sort();hst=l[0]||selfId}}
function send(force){const n=performance.now();if(!room||!me||!force&&n-lastSend<45)return;lastSend=n;const r=(x,d=100)=>Math.round(x*d)/d,m={cr:1,in:false,rd:false,c:me.ci,r:raceId,k:(send.k=(send.k||0)+1),f:r(me.fin),p:[r(me.x),r(me.z),r(me.yaw,1000),r(me.v),r(me.st),me.nit?1:0,me.br?1:0,r(me.prog)]};m.a=host()?cars.filter(c=>c.kind=='ai').map(c=>[r(c.prog),r(c.o),r(c.v),r(c.fin)]):null;pub(m)}
function netCar(c,dt){if(!c.net){if(mode=='race')return;return}const n=c.net,el=Math.min(.35,(performance.now()-n.t)/1000);const px=n.x+Math.sin(n.yaw)*n.v*el,pz=n.z+Math.cos(n.yaw)*n.v*el,k=1-Math.exp(-9*dt);
 c.v=lerp(c.v,n.v,k);c.x+=Math.sin(n.yaw)*c.v*dt;c.z+=Math.cos(n.yaw)*c.v*dt;if(Math.hypot(px-c.x,pz-c.z)>25){c.x=px;c.z=pz;c.i=-1}c.x=lerp(c.x,px,k);c.z=lerp(c.z,pz,k);c.yaw+=wrap(n.yaw-c.yaw)*k;c.st=lerp(c.st,c.nst||0,k);const pg=c.prog;proj(c);c.prog=pg;if(c.gone&&performance.now()-c.gone>4000)c.m.o.visible=false;else c.m.o.visible=true}
function netAi(c,dt){if(c.at){const el=Math.min(.35,(performance.now()-c.at)/1000),tg=c.as+c.v*el;c.prog+=c.v*dt;c.prog=Math.abs(tg-c.prog)>30?tg:lerp(c.prog,tg,1-Math.exp(-8*dt));c.o=lerp(c.o,c.ao,1-Math.exp(-6*dt));c.s=c.prog}rail(c,dt)}
// ---------- loop
function rank(){return[...cars].sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:b.prog-a.prog)}
function tick(dt){
 if(mode=='count'){cd-=dt;const n=Math.ceil(cd);if(n!=cdN){cdN=n;if(n<=0){mode='race';$('msg').textContent=t('go');snd.beep(880,.6);say(t('go'));setTimeout(()=>{if($('msg').textContent==t('go'))$('msg').textContent=''},900)}else if(n<4){$('msg').textContent=n;snd.beep(440,.18)}}}
 else if(mode=='race'||mode=='end')clock+=dt;
 if(mode=='count'||mode=='race'||mode=='end'){
  const h=host();for(const c of cars){if(c.kind=='me')drive(c,dt);else if(c.kind=='net')netCar(c,dt);else h?ai(c,dt):netAi(c,dt);if(!c.fin&&c.prog>=LAPS*P.L&&(c.kind=='me'||c.kind=='ai'&&h)){c.fin=clock;c.o=c.lat;if(c==me)finish()}}
  if(mode=='race')bump();for(const c of cars){pose(c,dt);if(c.kind!='ai')wheelsFx(c,dt);else if(W.wet&&c.v>20&&Math.random()<dt*7)puff(c.x-Math.sin(c.yaw)*2.2,c.m.o.position.y,c.z-Math.cos(c.yaw)*2.2,0,1);if(c.m.brake)c.m.brake.emissiveIntensity=(c.br?6:.7)+W.hl*1.6}if(online)send();
  if(mode=='end'&&(endT+=dt)>.6){endT=0;results()}
 }
 for(const s of puffs)if(s.l>0){s.l-=dt*1.1;s.scale.addScalar(dt*3.4);s.position.y+=dt*.8;s.material.opacity=Math.max(0,s.l*s.k);if(s.l<=0)s.visible=false}
 camera(dt);W.update(dt,clockAll+=dt,camL,cam.position);extraTick(dt);W.more(dt,clockAll,cam.position,mode=='race'||mode=='count'||mode=='end'?me.m.o:show.o)}
let clockAll=0;
function camera(dt){const pt=cam.aspect<1;
 if(mode=='menu'||mode=='lobby'||mode=='load'){const a=at(6),q=-.72+.55*Math.sin(clockAll*.16),p=show.o.position,r=pt?8.6:6.1;cam.fov=pt?58:40;cam.position.set(p.x+Math.sin(q)*r,p.y+1.35+.35*Math.sin(clockAll*.2),p.z+Math.cos(q)*r);camL.set(p.x,p.y+(pt?(mode=='menu'&&!$('menu').hidden?(innerHeight<600?-1.75:-1.25):-.7):.72),p.z);cam.lookAt(camL);if(!pt&&innerHeight<480)cam.rotateY($('garage').hidden?.16:-.2);cam.updateProjectionMatrix();return}
 const c=me,py=c.m.o.position.y;
 if(mode=='end'){const q=c.yaw+Math.PI*.82+Math.sin(clockAll*.3)*.5,x=c.x+Math.sin(q+Math.PI)*6.6,z=c.z+Math.cos(q+Math.PI)*6.6;cam.position.set(x,py+1.6,z);camL.set(c.x,py+.1,c.z);cam.fov=cam.aspect<1?66:48;cam.updateProjectionMatrix();cam.lookAt(camL);return}
 camYaw+=wrap(c.yaw-camYaw)*(1-Math.exp(-6.5*dt));const v=clamp(c.v/90,0,1),r=5.9+v*1.1+(c.nit?.5:0),sh=shake*.25+(c.v>50?.012*(c.v-50)/40:0);shake*=Math.exp(-5*dt);cam.r=lerp(cam.r||r,r,1-Math.exp(-3*dt));
 cam.position.set(c.x-Math.sin(camYaw)*cam.r+(Math.random()-.5)*sh,py+1.95+(Math.random()-.5)*sh,c.z-Math.cos(camYaw)*cam.r);camP.copy(cam.position);const a=at(c.s+12);camL.set(c.x+Math.sin(camYaw)*9,lerp(py,a.y,.7)+.95,c.z+Math.cos(camYaw)*9);cam.lookAt(camL);cam.rotateZ(c.vs*.018);
 const f=(pt?74:60)+v*13+(c.nit?7:0);cam.fov=lerp(cam.fov,f,1-Math.exp(-4*dt));cam.updateProjectionMatrix()}
const mc=$('map').getContext('2d');let hudT=0;
function hud(dt){if(mode!='race'&&mode!='count')return;if((hudT+=dt)<.08)return;hudT=0;const pl=rank().indexOf(me)+1,lap=clamp(Math.floor(me.prog/P.L)+1,1,LAPS);
 $('pos').innerHTML=gmode==2?'<small>★ '+(X.best[TK]?fmt(X.best[TK]):'--')+'</small>':pl+'<small>/'+cars.length+'</small>';$('lap').innerHTML=t('lap')+' '+lap+'/'+LAPS+'<span>'+fmt(gmode==2?clock-lapT0:clock)+'</span>';$('spd').firstChild.textContent=Math.round(me.v*3.6);$('nb').firstChild.style.transform=`scaleX(${me.n})`;
 if(lap>lapShown){if(lap==LAPS&&lapShown){$('msg').className='s';$('msg').textContent=t('last');say(t('last'));snd.beep(660,.25);setTimeout(()=>{if($('msg').className=='s')$('msg').textContent=''},1800)}lapShown=lap}
 mc.clearRect(0,0,240,280);const g=(x,z)=>[120-(x-P.cx)*P.ms,140-(z-P.cz)*P.ms];mc.lineJoin='round';for(const[w,s]of[[15,'#0d1b26cc'],[7,'#fff']]){mc.beginPath();for(let i=0;i<=P.N;i+=4)mc.lineTo(...g(P.X[i%P.N],P.Z[i%P.N]));mc.closePath();mc.lineWidth=w;mc.strokeStyle=s;mc.stroke()}
 for(const c of[...cars.filter(c=>c!=me),me]){if(!c.m.o.visible)continue;const[x,y]=g(c.x,c.z);mc.beginPath();mc.arc(x,y,c==me?13:9,0,7);mc.fillStyle=COL[c.ci];mc.fill();mc.lineWidth=4;mc.strokeStyle=c==me?'#ff5a1f':'#0d1b26';mc.stroke()}}
const fmt=s=>Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');
function finish(){mode='end';for(const k in tp)delete tp[k];touch();snd.engine(false);const n=rank().indexOf(me)+1;snd.fan(n==1);if(gmode!=2)say(n==1?t('win'):t('fin')(n));ui('end');results();reward();if(online)send(1)}
function results(){const r=rank(),n=r.indexOf(me)+1;$('end').querySelector('h2').textContent=gmode==2?(X.best[TK]?'★ '+fmt(X.best[TK]):'★'):n==1?t('win'):t('fin')(n);$('rk').innerHTML=r.map((c,i)=>`<li class="${c==me?'me':''}" style="color:${c.ci==5?'#8b949c':COL[c.ci]}"><span style="color:#fff">${i+1}</span><svg viewBox="0 0 100 40"><use href="#car"/></svg><span style="color:#fff;font-size:17px">${c.fin?fmt(c.fin):''}</span></li>`).join('')}
// ---------- more: weather, modes, coins, garage, cup, ghost
const X=Object.assign({c:0,own:[],neon:0,rim:0,wing:0,up:{},tm:0,md:0,cups:{},best:{},ghost:{},n:0},(()=>{try{return JSON.parse(store.get('more')||'{}')}catch{return{}}})()),keepX=()=>store.set('more',JSON.stringify(X));
const Lg=()=>lang=='es'?1:0,TRK=[['Coast','Costa'],['Island','Isla']],TMN=[['Morning','Mañana'],['Sunset','Atardecer'],['Night','Noche'],['Storm','Tormenta']],MDN=[['Race','Carrera'],['Cup: 4 races','Copa: 4 carreras'],['Time trial','Contrarreloj']];
const NEON=[0,0x20d8ff,0xff3ad0,0x5aff4a,0xffb020,0xff3030,0x9a5aff],RIM=[0x1a1c20,0xe8b23a,0xf0f2f4,0xc01818,0x2060d0],UPS=[['eng','Engine','Motor'],['grip','Grip','Agarre'],['tur','Turbo','Turbo']],UPC=[40,80,140],lv=k=>online?0:X.up[k]||0;
const neonT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d'),im=g.createImageData(64,128);for(let y=0;y<128;y++)for(let x=0;x<64;x++){const a=Math.max(Math.abs(x-32)-17,0)/15,b=Math.max(Math.abs(y-64)-42,0)/22,d=Math.hypot(a,b),i=(y*64+x)*4,v=Math.max(0,1-d);im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=v*v*255*(d<.02?.55:1)}g.putImageData(im,0,0);return new T.CanvasTexture(c)})();
function fitOut(m,o){ // rims, wing and neon of one car
 if(!m.neon){m.neon=new T.Mesh(new T.PlaneGeometry(3.6,6.1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:neonT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3}));m.neon.position.set(0,.06,.1);m.neon.renderOrder=3;m.o.add(m.neon);
  const g=m.wing=new T.Group(),w=(a,b,c,x,y,z,r=0)=>{const q=new T.Mesh(new T.BoxGeometry(a,b,c),m.wm);q.position.set(x,y,z);q.rotation.x=r;q.castShadow=true;g.add(q)};m.wm=mats.trim;w(1.72,.035,.36,0,1.17,-1.82,-.14);w(1.72,.09,.02,0,1.2,-2,-.1);for(const s of[-1,1]){w(.03,.24,.44,s*.86,1.15,-1.83);w(.04,.3,.12,s*.5,1.02,-1.78)}m.b.add(g);
  m.rimM=mats.rim.clone();m.o.traverse(q=>{if(q.isMesh&&q.material===mats.rim)q.material=m.rimM})}
 m.neon.visible=!!o.neon;m.neon.material.color.set(NEON[o.neon]||0).multiplyScalar(1.4);m.wing.visible=!!o.wing;m.rimM.color.set(RIM[o.rim||0]);m.rimM.metalness=o.rim==1?1:.85}
const mine=()=>({neon:X.neon,rim:X.rim,wing:X.wing});
// coins and turbo arrows on the road
const CN=70,coins=[],cQ=new T.Object3D();let coinM,pads=[],got=0;
function extras(){const g=new T.CylinderGeometry(.42,.42,.09,22);g.rotateX(Math.PI/2);coinM=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xffc22a,metalness:.9,roughness:.22,emissive:0xc07a00,emissiveIntensity:.6}),CN);coinM.frustumCulled=false;coinM.castShadow=true;scene.add(coinM);
 for(let i=0;i<CN;i++){const gr=i/5|0,s=110+gr*(P.L-160)/(CN/5)+(i%5)*5.5,l=[-4.5,0,4.5,-2.2,2.2][gr%5]+(gr%3==1?(i%5-2)*.8:0),a=at(s);coins.push({s,l,x:a.x-a.tz*l,y:a.y+.85,z:a.z+a.tx*l,t:0})}
 const pt=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.fillStyle='#06222c';g.fillRect(0,0,128,256);g.strokeStyle='#38e0ff';g.lineWidth=20;g.lineJoin='round';for(let y=40;y<300;y+=64){g.beginPath();g.moveTo(16,y+34);g.lineTo(64,y-14);g.lineTo(112,y+34);g.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapT=T.RepeatWrapping;return t})();
 [.13,.3,.46,.63,.79,.93].forEach((f,i)=>{const s=f*P.L,l=[3.6,-3.6,0][i%3],a=at(s),m=new T.Mesh(new T.PlaneGeometry(3.2,7).rotateX(-Math.PI/2).rotateY(Math.PI),new T.MeshStandardMaterial({map:pt,emissive:0xffffff,emissiveMap:pt,emissiveIntensity:1.6,roughness:.5,polygonOffset:true,polygonOffsetFactor:-4}));m.position.set(a.x-a.tz*l,a.y+.05,a.z+a.tx*l);m.rotation.y=Math.atan2(a.tx,a.tz);m.renderOrder=1;scene.add(m);pads.push({s,l,m,pt})})}
let toastT=0;function toast(s){const e=$('ts');e.innerHTML=s;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),1100)}
const CI='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffc22a"/><circle cx="12" cy="12" r="6.200" fill="none" stroke="#a86400" stroke-width="2.200"/></svg>';
let rec=[],recT=0,ghost=null,gD=null,lapT0=0,lapN=0;
function extraTick(dt){const c=me,t=clockAll;for(let i=0;i<CN;i++){const q=coins[i];if(q.t>0)q.t-=dt;cQ.position.set(q.x,q.y+Math.sin(t*3+i)*.08,q.z);cQ.rotation.set(0,t*3+i*.3,0);cQ.scale.setScalar(q.t>0?0:1);cQ.updateMatrix();coinM.setMatrixAt(i,cQ.matrix)}coinM.instanceMatrix.needsUpdate=true;if(pads[0])pads[0].pt.offset.y=-t*1.2%1;
 if(mode!='race'||!c||c.fin)return;
 for(const q of coins)if(q.t<=0&&(q.x-c.x)**2+(q.z-c.z)**2<5.3){q.t=20;got++;c.n=Math.min(1,c.n+.025);snd.beep(1180,.09);setTimeout(()=>snd.beep(1580,.12),60);$('cn').innerHTML=CI+got}
 for(const p of pads){let d=c.s-p.s;if(Math.abs(d)<4&&Math.abs(c.lat-p.l)<2.4&&!(c.pad>.9)){c.pad=1.2;c.v+=9;snd.beep(300,.3);snd.beep(600,.35);shake=Math.max(shake,.25)}}
 if(c.pad>0)c.pad-=dt;
 if(c.slip&&Math.abs(c.st)>.7){c.n=Math.min(1,c.n+dt*.13);c.dr=(c.dr||0)+dt;if(c.dr>1.1&&!c.dw){c.dw=1;toast(['Drift! + turbo','¡Derrape! + turbo'][Lg()])}}else{c.dr=0;c.dw=0}
 for(const q of cars){if(q==c)continue;const d=q.prog-c.prog,l=Math.abs(q.lat-c.lat);if(q.pd>0&&d<=0&&d>-6&&l>2&&l<3.5&&c.v-q.v>5&&clock>4){c.n=Math.min(1,c.n+.14);got+=2;$('cn').innerHTML=CI+got;toast(['So close! +2','¡Por los pelos! +2'][Lg()]);snd.beep(900,.12)}q.pd=d}
 if(gmode==2){if((recT-=dt)<=0){recT=.1;rec.push(Math.round(c.x*20)/20,Math.round(c.z*20)/20,Math.round(c.yaw*100)/100,Math.round(c.st*10)/10)}const n=Math.floor(c.prog/P.L);if(n>lapN){const lt=clock-lapT0,b=X.best[TK]||1e9;if(n>0){if(lt<b){X.best[TK]=lt;X.ghost[TK]=rec.slice();keepX();toast(['New record! ','¡Récord! '][Lg()]+fmt(lt));snd.fan(1);got+=10}else toast(fmt(lt)+' (+'+(lt-b).toFixed(1)+')')}lapN=n;lapT0=clock;rec=[];recT=0;gD=X.ghost[TK]||null}
  if(ghost){const i=(clock-lapT0)/.1,k=Math.floor(i)*4,f=i-Math.floor(i);if(gD&&lapN>=0&&gD.length>k+7){ghost.o.visible=true;const x=lerp(gD[k],gD[k+4],f),z=lerp(gD[k+1],gD[k+5],f),yw=gD[k+2]+wrap(gD[k+6]-gD[k+2])*f,q=ghost.q||(ghost.q={i:-1,prog:0});if(Math.hypot((q.x||0)-x,(q.z||0)-z)>30)q.i=-1;q.x=x;q.z=z;proj(q);const a=at(q.s);ghost.o.position.set(x,a.y,z);ghost.o.rotation.y=yw;for(const w of ghost.wh)w.r.rotation.x+=dt*60}else ghost.o.visible=false}}}
function ghostCar(){if(ghost)return;ghost=makeCar(4,'lo');const m=new T.MeshBasicMaterial({color:0x7fe0ff,transparent:true,opacity:.22,depthWrite:false});ghost.o.traverse(q=>{if(q.isMesh){q.material=m;q.castShadow=false}});ghost.o.visible=false}
let gmode=0,cup=null;const PTS=[10,8,6,5,4,3],PRZ=[40,25,15,10,8,6];
const setT=k=>{W.time(k);R.toneMappingExposure=W.ex;mats.head.emissiveIntensity=3.2+W.hl*5;for(const m of Object.values(mats))if('envMapIntensity'in m)m.envMapIntensity=(m===mats.glass?1.6:1)*W.env};
function solo2(){online=false;gmode=X.md;got=0;if(gmode==1&&!cup)cup={i:0,p:{}};if(gmode!=1)cup=null;setT(cup?cup.i%4:X.tm);
 if(gmode==2){ghostCar();lapN=-1;lapT0=0;rec=[];recT=0;gD=null;begin([{kind:'me',ci:color}])}else{if(ghost)ghost.o.visible=false;const l=fill([{kind:'me',ci:color}]);l.splice(3,0,l.shift());begin(l)}}
function reward(){const n=rank().indexOf(me);let c=got+(gmode==2?5:PRZ[n]||5);if(cup&&!cup.done){rank().forEach((q,i)=>{const id=q==me?'me':q.ci;cup.p[id]=(cup.p[id]||0)+PTS[i]});cup.i++;if(cup.i>=4){cup.done=1;const o=Object.entries(cup.p).sort((a,b)=>b[1]-a[1]).map(q=>q[0]);cup.pl=o.indexOf('me')+1;c+=[150,80,50][cup.pl-1]||20;if(cup.pl<4)X.cups[TK]=Math.min(X.cups[TK]||9,cup.pl)}}X.c+=c;X.n++;keepX();$('rw').innerHTML=CI+'+'+c+(cup?'<b> '+(cup.done?'🏆 '+[`Cup: ${cup.pl}`,`Copa: ${cup.pl}.º`][Lg()]:['Race ','Carrera '][Lg()]+cup.i+'/4')+' · '+cup.p.me+' '+['points','puntos'][Lg()]+'</b>':'');$('ag').firstElementChild.textContent=cup&&!cup.done?['Next race','Siguiente'][Lg()]:t('again')}
// ---------- garage
let gt0='col';const PAY=30;
function shopUI(){$('gc').innerHTML=CI+X.c;const ok=i=>i<6||X.own.includes('c'+i),S0=[...document.querySelectorAll('#gtab button')];S0.forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==gt0));[['Paint','Pintura'],['Rims','Llantas'],['Neon','Neón'],['Tuning','Mejoras']].forEach((q,i)=>S0[i].textContent=q[Lg()]);
 const sw=(bg,on,own,pr,i,x='')=>`<button data-i="${i}" class="sw${on?' on':''}${!own&&X.c<pr?' no':''}" style="--k:${bg}">${x}${own?'':'<small>'+CI+pr+'</small>'}</button>`,hx=n=>'#'+n.toString(16).padStart(6,'0');
 $('gbox').innerHTML=gt0=='col'?COL.map((c,i)=>sw(c,i==color,ok(i),PAY,i)).join(''):gt0=='rim'?RIM.map((c,i)=>sw(hx(c),i==X.rim,!i||X.own.includes('r'+i),40,i)).join('')+sw('#0d1b26',X.wing,X.own.includes('w'),60,'w','<svg viewBox="0 0 40 24" width="34"><path d="M3 5h34v4H3zM9 9h3v9H9zM28 9h3v9h-3z" fill="#fff"/></svg>'):gt0=='neon'?NEON.map((c,i)=>sw(i?hx(c):'#22303c',i==X.neon,!i||X.own.includes('n'+i),40,i,i?'':'✕')).join(''):UPS.map((u,i)=>{const l=X.up[u[0]]||0;return`<button data-i="${i}" class="up ${l>2?'':X.c<UPC[l]?'no':''}"><b>${u[1+Lg()]}</b><em>${[0,1,2].map(k=>`<i class="${k<l?'on':''}"></i>`).join('')}</em><small>${l>2?'✓':CI+UPC[l]}</small></button>`}).join('');fitOut(show,mine())}
const buy=(k,p)=>{if(X.own.includes(k))return true;if(X.c<p){snd.hit(.3);return false}X.c-=p;X.own.push(k);keepX();snd.fan(1);return true};
$('gtab').onclick=e=>{const k=e.target.dataset.k;if(k){gt0=k;snd.beep(520,.06);shopUI()}};
$('gbox').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i,n=+i;snd.beep(620,.07);if(gt0=='col'){if(n<6||buy('c'+n,PAY)){color=n;store.set('col',n);show.setCol(n)}}else if(gt0=='rim'){if(i=='w'){if(X.own.includes('w'))X.wing=X.wing?0:1;else if(buy('w',60))X.wing=1}else if(!n||buy('r'+n,40))X.rim=n}else if(gt0=='neon'){if(!n||buy('n'+n,40))X.neon=n}else{const k=UPS[n][0],l=X.up[k]||0;if(l<3){if(X.c<UPC[l])snd.hit(.3);else{X.c-=UPC[l];X.up[k]=l+1;snd.fan(1)}}}keepX();shopUI();texts()};
$('bg').onclick=()=>{ui('garage');mode='menu';shopUI()};$('gx').onclick=()=>{ui('menu');texts()};
function pickUI(){$('p0').innerHTML=TRK[TK][Lg()]+(X.cups[TK]?' <u>'+['','🥇','🥈','🥉'][X.cups[TK]]+'</u>':'');$('p1').textContent=TMN[X.tm][Lg()];$('p2').innerHTML=MDN[X.md][Lg()]+(X.md==2&&X.best[TK]?' <u>'+fmt(X.best[TK])+'</u>':'');$('bg').innerHTML=CI+X.c+' <b>'+['Garage','Garaje'][Lg()]+'</b>'}
document.querySelectorAll('#pick button[data-p]').forEach(b=>b.onclick=()=>{const k=+b.dataset.p,d=+b.dataset.d;snd.beep(520,.06);if(k==0){store.set('track',(TK+1)%2);store.set('back',1);location.reload();return}if(k==1){X.tm=(X.tm+d+4)%4;setT(X.tm)}if(k==2)X.md=(X.md+d+3)%3;keepX();pickUI()});
// ---------- screens
function ui(s){for(const i of['menu','lobby','hud','end','garage'])$(i).hidden=i!=s}
function menu(){online=false;cup=null;gmode=0;if(ghost)ghost.o.visible=false;setT(X.tm);fitOut(show,mine());ready=false;myGo=null;clearCars();mode='menu';snd.engine(false);show.o.visible=true;pub({in:false,rd:false,r:null,p:null,a:null,go:null});ui('menu');texts()}
function openLobby(){if(TK){store.set('track',0);store.set('lob',1);location.reload();return}setT(0);online=false;ready=false;myGo=null;clearCars();mode='lobby';show.o.visible=true;snd.engine(false);ui('lobby');pub({cr:1,in:true,rd:false,c:color,r:null,p:null,a:null,go:null});lobby();connect()}
function lobby(){if(mode!='lobby')return;const inn=peers().filter(p=>p.presence.in),oth=inn.filter(p=>p.peer!=selfId),busy=!oth.length&&peers().some(p=>p.peer!=selfId&&p.presence.r);
 const card=(k,c)=>`<div class="${c}" style="--k:${k==5?'#8b949c':COL[k]||'#fff'}"><svg viewBox="0 0 100 40"><use href="#car"/></svg></div>`;
 $('pl').innerHTML=card(color,ready?'ok':'')+(oth.length?oth.slice(0,3).map(p=>card(clamp(S(p.presence.c)|0,0,11),p.presence.rd?'ok':'')).join(''):card(9,'no'));
 $('lm').textContent=rstate=='none'?t('off'):rstate!='on'||!selfId?t('conn'):oth.length?(ready?t('other'):t('both')):busy?t('busy'):t('wait');
 $('rdy').hidden=!oth.length||ready||rstate!='on';$('rdy').firstElementChild.textContent=t('ready')}
function texts(){document.documentElement.lang=lang;pickUI();for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);$('es').setAttribute('aria-pressed',lang=='es');$('en').setAttribute('aria-pressed',lang=='en');[...$('cols').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==color))}
$('cols').innerHTML=COL.map((c,i)=>`<button style="--k:${c}" aria-label="Color ${i+1}"></button>`).join('');
[...$('cols').children].forEach((b,i)=>b.onclick=()=>{color=i;store.set('col',i);show.setCol(i);texts();snd.beep(520,.06)});
for(const l of['es','en'])$(l).onclick=()=>{lang=l;store.set('lang',l);texts()};
$('b1').onclick=()=>{cup=null;solo2()};$('b2').onclick=openLobby;$('lbk').onclick=menu;$('mn').onclick=menu;$('x').onclick=menu;$('ag').onclick=()=>{if(online)return openLobby();if(cup&&cup.done)cup=null;solo2()};
$('rdy').onclick=()=>{ready=true;pub({rd:true});snd.beep(660,.12);lobby();net()};
let last=0,slow=0,fast=0;
function frame(n){requestAnimationFrame(frame);if(window.HOLD||window.__hold)return;let dt=(n-last)/1000;last=n;if(dt>1)dt=.016;
 if(dt>.03)slow++;else slow=Math.max(0,slow-.6);if(slow>50&&pr>.8){pr=Math.max(.8,pr*.82);slow=0;size();if(pr<1.1)W.low()}
 let r=Math.min(dt,.25);while(r>0){const q=Math.min(r,1/40);tick(q);r-=q}hud(dt);snd.update(mode=='race'||mode=='count'?me:null,dt);R.render(scene,cam)}
load().then(()=>{fx();W.thunder=()=>{if(mode=='race'||mode=='menu')setTimeout(()=>{snd.hit(.8);setTimeout(()=>snd.hit(.5),260)},700)};show=makeCar(color,'hi');const a=at(6);show.o.position.set(a.x,a.y,a.z);show.o.rotation.y=Math.atan2(a.tx,a.tz);show.wh.forEach(w=>{if(w.front)w.rotation.y=.35});menu();if(store.get('lob')=='1'){store.set('lob',0);openLobby()}R.compile(scene,cam);tick(.001);$('load').remove();requestAnimationFrame(n=>{last=n;frame(n)});
 window.TR=P;window.GAME={X,W,coins:()=>coins,setT,solo2,menu,shopUI,ui,show:()=>show,camera,P,at,R,scene,camL,setMe:v=>{me=v},setCol:i=>{color=i;show.setCol(i)},fitOut,NEON,tick,hud,solo,get:()=>({mode,me,cars,clock,pr,host:host(),selfId}),render:()=>R.render(scene,cam),info:()=>R.info.render,key,cam,setProg:p=>{me.prog=p}}}).catch(e=>{console.error(e);$('lt').hidden=false;$('lt').textContent=t('err')});
