// Game Mash: the game itself. The player stays near z=0 and the world comes towards them.
'use strict';{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=GAMES.length,ix=id=>GAMES.findIndex(g=>g.id==id);
const TX={en:{tag:N+' games in one!',album:'My friends',go:'Play',tipT:'Drag to fly',tipM:'Move to fly',over:'OUCH!',again:'Try again',menu:'Menu',win:'YOU WIN!',more:'Play again',joins:'New friend!',boss:'BOSS!',paused:'PAUSE',cont:'Go on'},
 es:{tag:'¡'+N+' juegos en uno!',album:'Mis amigos',go:'Jugar',tipT:'Arrastra para volar',tipM:'Mueve para volar',over:'¡AY!',again:'Otra vez',menu:'Menú',win:'¡GANASTE!',more:'Jugar otra vez',joins:'¡Nuevo amigo!',boss:'¡JEFE!',paused:'PAUSA',cont:'Seguir'}};
let save={pals:[],best:0,lang:0};try{Object.assign(save,JSON.parse(localStorage.getItem('gamemash')||'{}'))}catch(e){}
save.lang=gameLang==='es'?1:0;if(save.open){save.pals=['badger','cows','pianocat','cleanroom','pupis'].slice(0,save.open);delete save.open}save.pals=save.pals.filter(i=>ix(i)>=0);
const keep=()=>{try{localStorage.setItem('gamemash',JSON.stringify(save))}catch(e){}};
const tx=k=>TX[save.lang?'es':'en'][k];

// ---------- renderer ----------
let R;try{R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){$('tag').textContent='This device cannot show 3D games. / Este dispositivo no puede mostrar juegos en 3D.';throw e}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.3,900);scene.fog=new THREE.Fog(0xffffff,60,330);
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,.7),sun=new THREE.DirectionalLight(0xffffff,.7);sun.position.set(-4,8,9);scene.add(hemi,sun);
let W=1,H=1,limX=7,dist=11,q=2,comp=null,bloom=null;
function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,[1,1.25,2][q]);R.setPixelRatio(d);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
  limX=clamp(cam.aspect*6.2,3.7,8);dist=clamp((limX+1.1)/(.6*cam.aspect),10.5,17);
  if(q>0&&THREE.UnrealBloomPass&&THREE.EffectComposer){
    const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat},gl2=R.capabilities.isWebGL2;
    const rt=gl2?new THREE.WebGLMultisampleRenderTarget(W*d,H*d,o):new THREE.WebGLRenderTarget(W*d,H*d,o);
    if(comp){comp.renderTarget1.dispose();comp.renderTarget2.dispose()}
    comp=new THREE.EffectComposer(R,rt);comp.setPixelRatio(d);comp.setSize(W,H);comp.addPass(new THREE.RenderPass(scene,cam));bloom=new THREE.UnrealBloomPass(new THREE.Vector2(W/2,H/2),.26,.5,.95);comp.addPass(bloom)}else comp=null}
addEventListener('resize',size);

// ---------- sky ----------
const skyU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},c:{value:new THREE.Color()},s:{value:new THREE.Vector4()},sc:{value:new THREE.Color()},st:{value:0},t:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,32,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 a,b,c,sc;uniform vec4 s;uniform float st,t;varying vec3 v;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){vec3 d=normalize(v);float y=d.y;vec3 k=mix(c,b,smoothstep(-.02,.3,y));k=mix(k,a,smoothstep(.25,.85,y));
  vec2 p=d.xy/max(.12,-d.z)-s.xy;float r=length(p),an=atan(p.y,p.x);
  float ray=smoothstep(.0,.12,sin(an*14.+t*.25))*smoothstep(1.7,.1,r)*step(0.,-d.z);k+=ray*.085*sc;
  float cl=sin(d.x*9.+t*.05+sin(y*20.)*1.2)+sin(d.x*17.-t*.04);float band=smoothstep(.75,.8,cl*.5+.62-abs(y-.13)*6.);k=mix(k,mix(b,vec3(1.),.45),band*.45);
  k=mix(k,mix(b,sc,.5),smoothstep(s.z*1.32,s.z*1.28,r)*step(0.,-d.z)*.5);k=mix(k,sc,smoothstep(s.z+.006,s.z,r)*step(0.,-d.z));
  vec2 g=vec2(atan(d.x,-d.z)*34.,y*34.),i=floor(g);float n=h(i);k+=step(.93,n)*smoothstep(.16,.02,length(fract(g)-.5))*st*smoothstep(.15,.5,y)*(.6+.4*sin(t*3.+n*90.));
  gl_FragColor=vec4(k,1.);}`}));
sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);

// ---------- worlds ----------
const chunks=[];let world=-1;const wcache={},junk=o=>o.traverse(m=>m.geometry&&m.geometry.dispose());
function buildWorld(w){if(!wcache[w]){const o=GAMES[w].w,mk=f=>{const b=new Bld();f(b);b.M=null;return b};wcache[w]={ch:[0,1].map(()=>mk(b=>o.deco(b)).done()),mini:mk(b=>o.mini(b)).done(.05),big:mk(b=>o.big(b)).done(.06),obs:mk(b=>o.obs(b)).done(.06)}}return wcache[w]}
function setWorld(w){
  const o=GAMES[w].w;if(w!==world){chunks.splice(0).forEach(c=>scene.remove(c));const k=buildWorld(w);for(let i=0;i<4;i++){const c=i<2?k.ch[i]:k.ch[i-2].clone();c.position.z=20-i*LEN;scene.add(c);chunks.push(c)}world=w;for(const k in wcache)if(+k!=w){const v=wcache[k];v.ch.concat(v.mini,v.big,v.obs).forEach(junk);delete wcache[k]}}
  skyU.a.value.set(o.sky[0]);skyU.b.value.set(o.sky[1]);skyU.c.value.set(o.sky[2]);skyU.s.value.set(o.sun[0],o.sun[1],o.sun[2],0);skyU.sc.value.set(o.sun[3]);skyU.st.value=o.star;
  scene.fog.color.set(o.fog);hemi.color.set(o.amb[0]);hemi.groundColor.set(o.amb[1]);hemi.intensity=o.amb[2]*.72;sun.color.set(o.dir[0]);sun.intensity=o.dir[1]*.5;RIM.value.set(o.rim);R.setClearColor(o.fog);
  for(let i=0;i<NF;i++)flk.setColorAt(i,col.set(o.fl[0]));flk.instanceColor.needsUpdate=true;flk.kind=o.fl[1]}

// ---------- instanced effects ----------
const col=new THREE.Color(),D=new THREE.Object3D();
const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#ffffffd0');r.addColorStop(.25,'#ffffff70');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function inst(g,n,mat){const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,col.set(0xffffff));D.position.set(0,-999,0);D.scale.setScalar(.001);D.updateMatrix();for(let i=0;i<n;i++)m.setMatrixAt(i,D.matrix);scene.add(m);return m}
const add=()=>glowMat({vertexColors:false,map:soft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
const quad=new THREE.PlaneGeometry(1,1);
const NF=130,flk=inst(new THREE.OctahedronGeometry(.16),NF,glowMat({vertexColors:false}));const fl=[...Array(NF)].map(()=>[rnd(-34,34),rnd(0,30),rnd(-130,10),rnd(6)]);
const NP=420,pg=inst(quad,NP,add());const ps=[...Array(NP)].map(()=>({l:0}));let pi=0;
const NC=260,cf=inst(new THREE.BoxGeometry(.32,.32,.08),NC,glowMat({vertexColors:false}));const cs=[...Array(NC)].map(()=>({l:0}));let ci=0;
const NB=130,bg=inst(new THREE.CylinderGeometry(.09,.13,1.7,6).rotateX(Math.PI/2),NB,glowMat({vertexColors:false,fog:false}));const bolts=[];
const NO=200,og=inst(new THREE.SphereGeometry(.42,12,10),NO,glowMat({vertexColors:false,fog:false})),oh=inst(quad,NO,add());const orbs=[];
const NS=40,sl=inst(new THREE.BoxGeometry(.05,.05,9),NS,add());sl.material.map=null;const sp=[...Array(NS)].map(()=>[rnd(6.28),rnd(9,30),rnd(-160,10)]);
function spark(x,y,z,c,s=1,vx=0,vy=0,vz=0,l=.5){const p=ps[pi++%NP];p.x=x;p.y=y;p.z=z;p.c=c;p.s=s;p.vx=vx;p.vy=vy;p.vz=vz;p.l=p.m=l}
function chip(x,y,z,c,v=9){const p=cs[ci++%NC];Object.assign(p,{x,y,z,c,vx:rnd(-v,v),vy:rnd(-v*.4,v*1.2),vz:rnd(-v,v)+8,l:1.3,r:rnd(6),q:rnd(-9,9)})}
const CONF=[0xff4d6d,0xffd23f,0x3fa9ff,0x5affa0,0xb05ae0,0xffffff];
function boom(x,y,z,s=1,c=0xffd27a){spark(x,y,z,0xffffff,s*5,0,0,0,.18);for(let i=0;i<8*Math.min(3,s);i++){const a=rnd(TAU),v=rnd(3,11)*s;spark(x,y,z,c,rnd(1,2.2)*s,Math.cos(a)*v,Math.sin(a)*v,rnd(-4,8),rnd(.3,.6))}for(let i=0;i<5*Math.min(4,s);i++)chip(x,y,z,pick(CONF),7*Math.sqrt(s))}

// ---------- cast ----------
const hero=makeHero();hero.scale.setScalar(.8);scene.add(hero);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),glowMat({vertexColors:false,color:0x1a0628,transparent:true,opacity:.3,depthWrite:false}));scene.add(shadow);
const SEG=9,cape=new THREE.Mesh(new THREE.PlaneGeometry(1,1,1,SEG),glowMat({vertexColors:false,color:0xe8344a,side:THREE.DoubleSide,fog:false}));cape.frustumCulled=false;scene.add(cape);const cp=[...Array(SEG+1)].map(()=>new THREE.Vector3());
const cast={};// bosses are built when needed and thrown away later, so tablets don't run out of memory
function boss(i){if(!cast[i]){const g=GAMES[i].boss();g.kind=GAMES[i].old;cast[i]=g}return cast[i]}
const anim=(g,t,a,r)=>g.kind!=null?animBoss(g,t,a,r):animGen(g,t,a,r);
function tidy(){const need=new Set([...G.pals.map(p=>p.i),...(/title|win/.test(G.mode)?front:[]),B?B.k:-1,ally?ally.i:-1,G.nx]);for(const k in cast)if(!need.has(+k)){scene.remove(cast[k]);junk(cast[k]);delete cast[k]}}
let front=[];
// Everybody else stands behind as flat pictures.
const crowdT=new THREE.TextureLoader().load(BODIES),crowdM=glowMat({vertexColors:false,map:crowdT,alphaTest:.5,side:THREE.DoubleSide});crowdM.customProgramCacheKey=()=>'crowd';
const crowd=GAMES.map((_,i)=>{const g=new THREE.PlaneGeometry(1,1),u=g.attributes.uv,c=i%7,r=6-(i/7|0);for(let k=0;k<4;k++)u.setXY(k,(c+u.getX(k))/7,(r+u.getY(k))/7);const m=new THREE.Mesh(g,crowdM);m.visible=false;scene.add(m);return m});
const face=i=>`<i class="f" style="background-position:${(i%7)/6*100}% ${(i/7|0)/6*100}%"></i>`;
const mk=f=>{const b=new Bld();f(b);return b.done(.05)};
const starM=mk(b=>b.gl(STAR(),0xffd23f,0,0,0,.62)),ringM=mk(b=>{b.gl(T(.1),0xffe58a,0,0,0,2.5);for(let i=0;i<8;i++)b.gl(STAR(),0xff5aa5,Math.cos(i*.785)*2.5,Math.sin(i*.785)*2.5,.1,.42)}),
 heartM=mk(b=>b.a(S(),0xff3a5a,-.42,.3,0,.62,.62,.45).a(S(),0xff3a5a,.42,.3,0,.62,.62,.45).a(K(4),0xff3a5a,0,-.42,0,1,1.35,.5,Math.PI)),
 powM=mk(b=>b.a(X(),0x3fa9ff,0,0,0,1.5).a(X(),0xffffff,0,0,0,.35,1.55,1.55).gl(STAR(),0xffd23f,0,0,.8,.62)),
 markM=mk(b=>{b.gl(T(.06),0xff2a4a,0,0,0,1.5);for(let i=0;i<4;i++)b.gl(X(),0xff2a4a,Math.cos(i*1.571)*1.5,Math.sin(i*1.571)*1.5,0,.9,.16,.1,0,0,i*1.571)}),
 portM=mk(b=>{for(let i=0;i<4;i++)b.gl(T(.07),[0xffffff,0xffd23f,0xff5aa5,0x5ad8ff][i],0,0,-i*2.4,10-i*.9);for(let i=0;i<12;i++)b.gl(STAR(),0xffd23f,Math.cos(i*.524)*11,Math.sin(i*.524)*11,0,1.3)});
const portal=portM,pdisc=new THREE.Mesh(new THREE.CircleGeometry(9.4,40),glowMat({vertexColors:false,transparent:true,opacity:.92,fog:false}));pdisc.position.z=-8;portal.add(pdisc);portal.visible=false;scene.add(portal);
const zone=new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowMat({vertexColors:false,color:0xff2040,transparent:true,opacity:.3,depthWrite:false,fog:false,side:THREE.DoubleSide}));zone.visible=false;scene.add(zone);

// ---------- state ----------
const G={mode:'title',t:0,time:0,hp:5,wl:1,lv:0,w:0,nx:-1,sup:0,pts:0,inv:0,shake:0,fire:0,E:[],Q:[],pals:[],start:0,speed:40,paused:false,slow:1,combo:0};
const P={x:0,y:4,tx:0,ty:4,vx:0,vy:0};let B=null,ally=null;
const later=(t,f)=>G.Q.push({t:G.t+t,f});
const HP=l=>260+l*115,SCL=2.1;
const nextGame=w=>{for(let k=1;k<=N;k++){const i=(w+k)%N;if(!save.pals.includes(GAMES[i].id))return i}return -1};
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 7.500A5.300 5.300 0 0112 5a5.300 5.300 0 0110 2.500C22 11 20 15 12 21z"/></svg>';
let hs='';function hud(){const s=G.hp+'';if(s!==hs){hs=s;$('hearts').innerHTML=Array.from({length:5},(_,i)=>i<G.hp?HEART:HEART.replace('<svg','<svg class="off"')).join('')}
  $('pts').textContent=G.pts;$('sup').style.setProperty('--p',G.sup.toFixed(2));$('sup').classList.toggle('ok',G.sup>=1);if(B)$('bar').firstChild.style.width=Math.max(0,B.hp/B.max*100)+'%'}
function big(t){const e=$('big');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
function flash(v=1,c='#fff'){const e=$('fx');e.style.background=c;e.style.transition='none';e.style.opacity=calm?v*.35:v;void e.offsetWidth;e.style.transition='opacity .6s';e.style.opacity=0}
const drop=e=>{e.dead=true;scene.remove(e.m)};
function clearAll(){G.E.forEach(e=>scene.remove(e.m));G.E=[];G.Q=[];orbs.length=0;bolts.length=0;zone.visible=false}
function ent(type,src,x,y,z,o={}){const m=src.clone();m.position.set(x,y,z);scene.add(m);const e={type,m,x,y,z,r:1.2,hp:1,t:0,vz:G.speed,...o};G.E.push(e);return e}
function palAdd(i){const o=G.pals.findIndex(p=>p.i==i);if(o>=0||G.pals.length>4)scene.remove(G.pals.splice(Math.max(0,o),1)[0].g);const g=boss(i).clone();g.scale.setScalar(.135);const h=new Bld();h.a(S(),CONF[i%5],0,17,0,3.2,3.7,3.2).a(C(1,5),0xffffff,0,12.6,0,.07,3,.07);const bl=h.done(.12);bl.position.y=1.5;g.add(bl);scene.add(g);G.pals.push({i,g,x:0,y:14,z:4,f:rnd(1)});supIcon()}
function supIcon(){const p=G.pals[G.pals.length-1];$('supI').innerHTML=p?face(p.i):'<svg viewBox="0 0 24 24"><path d="M14 1L4 14h6l-2 9 11-14h-7z" fill="#ffd23f" stroke="#2a0f3a" stroke-width="1.500"/></svg>'}

function lineup(first){ // title and ending: everybody together, the first six for real
  front=[first];while(front.length<6){const i=Math.random()*N|0;if(!front.includes(i))front.push(i)}front.sort(()=>Math.random()-.5);tidy();const wide=W>H*.95;
  front.forEach((k,i)=>{const g=boss(k);g.lit.emissive.set(0);scene.add(g);g.visible=true;const x=wide?(i-2.5)*(limX*.62):((i%3)-1)*limX*1.02,z=wide?-9-(i%2)*4:i<3?-9:-15;g.scale.setScalar(wide?.62:i<3?.46:.56);g.home=[x,wide?.8+(i%2)*1.2:i<3?1.5:4.4,z];g.rotation.set(0,-x*.03,0)});
  const rest=GAMES.map((_,i)=>i).filter(i=>!front.includes(i)),per=wide?15:9;crowd.forEach(m=>m.visible=false);
  rest.forEach((k,j)=>{const m=crowd[k],r=j/per|0,n=Math.min(per,rest.length-r*per),b=BOX[k],s=(wide?.6:.62)*(1+r*.12),h=b[0]*1.04*s;m.visible=true;m.scale.set(h,h,1);const z=(wide?-19:-21)-r*4;m.home=[((j%per)-(n-1)/2)*limX*(wide?.36:.5)*(1+(-z)/dist*.72),(wide?3.4:9)+r*(wide?3.5:3.6)+h/2,z]})}
function toTitle(){G.mode='title';B=null;clearAll();G.pals.forEach(p=>scene.remove(p.g));G.pals=[];if(ally){scene.remove(ally.g);ally=null}portal.visible=false;$('hud').hidden=true;$('end').hidden=true;$('home').hidden=false;$('pause').hidden=true;hero.visible=true;G.start=Math.max(0,nextGame(G.start-1));setWorld(G.start);lineup(G.start);words();AU.song(G.start,false)}
function begin(w){
  AU.init();AU.play('go');front.forEach(k=>cast[k]&&scene.remove(cast[k]));if(B)scene.remove(B.g);crowd.forEach(m=>m.visible=false);$('album').hidden=true;clearAll();G.pals.forEach(p=>scene.remove(p.g));G.pals=[];B=null;save.pals.slice(-5).forEach(id=>{const i=ix(id);if(cast[i])cast[i].lit.emissive.set(0);palAdd(i)});supIcon();
  if(ally){scene.remove(ally.g);ally=null}
  G.hp=5;G.lv=Math.min(5,save.pals.length/7|0);G.wl=1+Math.min(2,G.lv);G.sup=.35;if(G.mode!=='over')G.pts=0;G.inv=2;P.tx=0;P.ty=4;B=null;$('home').hidden=true;$('end').hidden=true;$('hud').hidden=false;$('pause').hidden=false;$('boss').hidden=true;hero.visible=true;enter(w);
  $('tipT').textContent=tx(matchMedia('(pointer:fine)').matches?'tipM':'tipT');$('tip').classList.add('on');setTimeout(()=>$('tip').classList.remove('on'),3600)}
function enter(w){G.w=w;G.nx=-1;G.lv=Math.min(5,save.pals.length/7|0);clearAll();setWorld(w);G.mode='run';tidy();G.t=0;G.next=.7;G.n=0;G.dur=13+G.lv;portal.visible=false;G.start=w;big(GAMES[w].name);AU.song(w,false)}

// ---------- waves ----------
const rx=(k=1)=>rnd(-limX*k,limX*k),K_=()=>wcache[G.w];
function mini(x,y,z,fn,hp=2){return ent('mini',K_().mini,x,y,z,{hp:hp+G.lv*.6,fn,x0:x,y0:y,r:1.45,ph:rnd(6),fire:save.pals.length>1?rnd(1,3):9})}
const PAT=[
 ()=>{const x=rx(.5),y=rnd(3,6),a=limX*.55;for(let i=0;i<6;i++)mini(x,y,-150-i*7,(e,t)=>{e.x=clamp(e.x0+Math.sin(t*2+i*.6)*a,-limX,limX);e.y=e.y0+Math.cos(t*2+i*.6)*1.6})},
 ()=>{for(let i=-2;i<3;i++)mini(i*limX*.42,3+Math.abs(i)*1.1,-150-Math.abs(i)*6)},
 ()=>{for(let i=0;i<7;i++)mini(0,4.5,-160,(e,t)=>{const a=i/7*TAU+t*1.6;e.x=Math.cos(a)*limX*.7;e.y=4.6+Math.sin(a)*2.8})},
 ()=>{const s=pick([-1,1]);for(let i=0;i<5;i++)mini(s*limX*2.2,2+i*1.1,-130-i*6,(e,t)=>{e.x=e.x0+(-s*limX*.7-e.x0)*Math.min(1,t/2.4)})},
 ()=>{const n=G.lv>2?4:3,free=Math.random()*n|0;for(let i=0;i<n;i++)if(i!=free)ent('obs',K_().obs,(i-(n-1)/2)*limX*2/(n-1),0,-190,{r:1.25});stars((free-(n-1)/2)*limX*2/(n-1),3.5,-180)},
 ()=>{for(let i=0;i<4;i++)ent('obs',K_().obs,(i%2?1:-1)*limX*rnd(.2,.8),0,-170-i*24,{r:1.25})}];
function stars(x,y,z,n=6){const c=rnd(-.5,.5);for(let i=0;i<n;i++)ent('star',starM,clamp(x+Math.sin(i*c)*2,-limX,limX),y+Math.sin(i*.5)*.8,z-i*4,{r:1.7,k:i})}
function rings(){let x=rx(.5),y=rnd(3,6);for(let i=0;i<4;i++){x=clamp(x+rnd(-3,3),-limX*.8,limX*.8);y=clamp(y+rnd(-1.5,1.5),2.5,7);ent('ring',ringM,x,y,-150-i*24,{r:2.9,k:i})}}
function waves(){
  if(G.t>G.next&&G.t<G.dur-3){G.n++;const k=G.n;if(k%4==2)rings();else{const p=G.lv==0&&k<3?[0,1][k%2]:Math.random()*PAT.length|0;PAT[p]();if(k%3==0)stars(rx(.7),rnd(2.5,6),-165,8)}
    if(k==3)ent('pow',powM,rx(.6),rnd(3,5.5),-170,{r:1.9});if(k==4&&G.hp<5)ent('heart',heartM,rx(.6),4,-170,{r:1.9});G.next=G.t+2.3-G.lv*.1}
  if(G.t>G.dur&&!B)spawnBoss()}

// ---------- boss ----------
function spawnBoss(){const g=boss(G.w);scene.add(g);g.visible=true;g.rotation.set(0,0,0);g.lit.emissive.set(0);g.scale.setScalar(SCL);
  B={g,k:G.w,x:0,y:-26,z:-52,hp:HP(G.lv),max:HP(G.lv),t:0,atk:0,hit:0,cd:2.8,n:0,mode:'in',bx:0,by:0,bz:0};G.mode='boss';G.t=0;G.Q=[];AU.play('warn');later(.9,()=>AU.play('roar',B.k));AU.song(G.w,true);big(tx('boss'));$('bimg').innerHTML=face(G.w);$('boss').hidden=false;G.shake=.6}
const BZ=()=>-36,mouth=()=>[B.x+B.bx,B.y+B.g.my*SCL,B.z+B.bz+5];
function orb(x,y,z,tx_,ty,T,c=GAMES[G.w].w.orb,s=1){if(orbs.length<NO)orbs.push({x,y,z,vx:(tx_-x)/T,vy:(ty-y)/T,vz:-z/T,c,s})}
function lob(tx_,ty,T=1.5,hp=5){const[x,y,z]=mouth();const e=ent('big',K_().big,x,y,z,{r:1.9,hp,vx:(tx_-x)/T,vy:(ty-y)/T,vz:-z/T,spin:rnd(3,8)});const m=ent('mark',markM,tx_,ty,0,{vz:0,T,own:e});AU.play('throw');return m}
const A={
 aim(n=3,g=.42){for(let i=0;i<n;i++)later(.35+i*g,()=>{B.atk=1;lob(P.x,P.y,1.45-G.lv*.04)});return .5+n*g+1},
 fan(rows=3){for(let r=0;r<rows;r++)later(.4+r*.45,()=>{B.atk=1;AU.play('throw');const[x,y,z]=mouth(),n=7,o=(r%2)*.5;for(let i=0;i<n;i++)orb(x,y,z,((i+o)/(n-1)*2-1)*limX*1.15,P.y+Math.sin(i+r)*.6,1.6)});return 2.2+rows*.4},
 spiral(n=34){const a0=rnd(6);for(let i=0;i<n;i++)later(.4+i*.07,()=>{if(i%6==0){AU.play('throw')}B.atk=.8;const[x,y,z]=mouth(),a=a0+i*.52,r=1+((i*.37)%1)*limX;orb(x,y,z,Math.cos(a)*r,4.6+Math.sin(a)*3.4,1.75);if(G.lv>2&&i%2)orb(x,y,z,-Math.cos(a)*r,4.6-Math.sin(a)*3.4,1.75)});return 1.2+n*.07},
 wall(n=3){let gap=rx(.7);for(let k=0;k<n;k++)later(.5+k*.8,()=>{B.atk=1;AU.play('throw');gap=clamp(gap+rnd(-limX,limX),-limX*.8,limX*.8);const[x,y,z]=mouth();for(let i=0;i<9;i++)for(let j=0;j<4;j++){const u=(i/8*2-1)*limX*1.1,v=1.4+j*2.1;if(Math.abs(u-gap)>limX*.34+.4)orb(x,y,z,u,v,1.9,undefined,1.15)}});return 1.4+n*.8},
 rain(n=7){for(let i=0;i<n;i++)later(.3+i*.2,()=>{B.atk=1;const a=i%3==0;lob(a?P.x:rx(.95),a?P.y:rnd(1.6,7.4),1.7,4)});return 1.8+n*.2},
 charge(){const s=P.x>=0?1:-1;B.side=s;later(.1,()=>{zone.visible=true;zone.position.set(s*(limX+1)*.5,4.8,-.5);zone.scale.set(limX+1,9,1);AU.play('roar',B.k)});later(1.15,()=>{B.mode='dash';B.dt=0;AU.play('dash')});return 3.1}};
const MOVES=[['aim','fan','charge','aim'],['rain','spiral','aim','charge'],['wall','fan','spiral','wall'],['aim','aim','charge','fan','rain'],['rain','charge','spiral','wall','aim'],['spiral','charge','wall','rain','charge','fan']];
const AL=['aim','fan','spiral','wall','rain','charge'],moves=k=>GAMES[k].old!=null?MOVES[GAMES[k].old]:[0,1,2,3].map(j=>AL[(k*5+j*(1+k%2*4)+(j>2?k%3:0))%6]);
function bossTick(dt){
  const b=B,g=b.g,rage=b.hp<b.max*.42;b.t+=dt;b.atk=Math.max(0,b.atk-dt*3);b.hit=Math.max(0,b.hit-dt*7);
  if(b.mode=='in'){b.y+=(.2-b.y)*Math.min(1,dt*2.8);b.z+=(BZ()-b.z)*Math.min(1,dt*2);if(b.t>1.9)b.mode='fight'}
  if(b.mode=='fight'||b.mode=='dash'){b.x=Math.sin(b.t*.62)*limX*.75;b.y=.2+Math.abs(Math.sin(b.t*1.7))*1.1;b.cd-=dt;
    if(b.cd<=0&&b.mode=='fight'){const l=moves(b.k),m=l[b.n++%l.length];b.cd=A[m](m=='aim'&&(rage||G.lv>2)?4:undefined)*(rage?.72:1)+(.95-G.lv*.09)}}
  if(b.mode=='dash'){b.dt+=dt;const t=b.dt,k=t<.42?(t/.42)**2:t<.62?1:Math.max(0,1-(t-.62)/.7);b.bz=k*(-b.z-6);b.bx=k*(b.side*(limX*.55+6)-b.x);b.by=-k*4;
    if(t>.32&&t<.66&&P.x*b.side>.3)hurt();if(t>.4&&!b.thud){b.thud=1;G.shake=1;AU.play('boom');boom(b.side*limX*.6,3,-6,2)}if(t>.5)zone.visible=false;if(t>1.32){b.mode='fight';b.bx=b.by=b.bz=0;b.thud=0}}
  g.position.set(b.x+b.bx,b.y+b.by,b.z+b.bz);g.rotation.y=(P.x-b.x)*.018;g.rotation.z=b.mode=='dash'?-b.side*.18:0;
  anim(g,b.t,b.atk,rage);const h=b.hit*.15;g.lit.emissive.setRGB(h+(rage?.13+Math.sin(b.t*9)*.09:0),h,h);
  if(rage&&Math.random()<dt*14)spark(b.x+rnd(-8,8),b.y+rnd(4,20),b.z+4,0xff7a4a,rnd(2,5),0,8,4,.7)}
function hitBoss(d){if(!B||B.mode=='in'||B.mode=='die')return;B.hp-=d;B.hit=1;G.sup=Math.min(1,G.sup+d*.00045);if(B.hp<=0)killBoss()}
function killBoss(){const b=B;b.mode='die';G.mode='die';G.Q=[];G.t=0;zone.visible=false;b.bx=b.by=b.bz=0;$('boss').hidden=true;orbs.splice(0).forEach(o=>spark(o.x,o.y,o.z,0xffd23f,2));G.E.filter(e=>e.type=='big'||e.type=='mark').forEach(drop);G.slow=.35;later(.35,()=>G.slow=1);G.pts+=100;AU.calm(.12);AU.play('roar',b.k);
  for(let i=0;i<11;i++)later(.1+i*.17,()=>{boom(b.x+rnd(-8,8),b.y+rnd(2,20),b.z+6,rnd(1.4,2.8));G.shake=.5;AU.play('pop')});
  later(2.1,()=>{flash(.95);AU.play('boom');G.shake=1.3;for(let i=0;i<90;i++)chip(b.x,b.y+10,b.z+8,pick(CONF),24);scene.remove(b.g);b.g.lit.emissive.set(0);palAdd(b.k);const p=G.pals[G.pals.length-1];p.x=b.x;p.y=b.y+8;p.z=b.z;p.big=1;AU.play('join');big(tx('joins'));G.hp=Math.min(5,G.hp+2);G.sup=Math.min(1,G.sup+.4);for(let i=0;i<14;i++)ent('star',starM,rx(),rnd(2,7),-60-i*4,{r:2.4,k:i%8});const id=GAMES[b.k].id,fresh=!save.pals.includes(id);save.pals=save.pals.filter(x=>x!=id).concat(id);G.done=fresh&&save.pals.length==N;keep();B=null;AU.calm(.5)});
  later(3.9,()=>{if(G.done)return win();const nx=G.nx=nextGame(b.k)<0?(b.k+1)%N:nextGame(b.k);G.mode='portal';portal.visible=true;portal.position.set(0,5.5,-190);pdisc.material.color.set(GAMES[nx].w.sky[1]);AU.play('portal');buildWorld(nx);boss(nx)})}
function win(){G.mode='win';G.t=0;save.best=Math.max(save.best,G.pts);keep();clearAll();G.pals.forEach(p=>scene.remove(p.g));G.pals=[];flash(1);const v=ix('floating');setWorld(v);AU.song(ix('santa'),false);lineup(ix('tallone'));$('hud').hidden=true;$('pause').hidden=true;$('end').hidden=false;$('endT').textContent=tx('win');$('agT').textContent=tx('more');$('menu').textContent=tx('menu');G.start=0;AU.play('join');P.tx=0;P.ty=2.6}
function hurt(){if(G.inv>0||ally||!/run|boss/.test(G.mode))return;G.hp--;G.inv=1.7;G.wl=Math.max(1,G.wl-1);G.shake=.9;AU.play('hurt');boom(P.x,P.y,0,.8,0xff4d6d);const e=$('hurt');e.style.transition='none';e.style.opacity=1;void e.offsetWidth;e.style.transition='opacity .7s';e.style.opacity=0;
  if(G.hp<=0){G.mode='over';G.t=0;G.Q=[];zone.visible=false;AU.play('lose');AU.calm(.15);boom(P.x,P.y,0,2.4);hero.visible=false;setTimeout(()=>{if(G.mode!='over')return;$('end').hidden=false;$('hud').hidden=true;$('pause').hidden=true;$('endT').textContent=tx('over');$('agT').textContent=tx('again');$('menu').textContent=tx('menu')},1100)}}
function superGo(){if(G.sup<1||ally||!/run|boss/.test(G.mode)||G.paused)return;G.sup=0;AU.play('super');G.shake=.7;flash(.55,'#ffd23f');
  let g;const p=G.pals[G.pals.length-1];if(p){g=boss(p.i).clone();g.scale.setScalar(1.15);g.rotation.y=Math.PI;AU.play('roar',p.i)}else g=hero.clone(),g.scale.setScalar(4.5);
  scene.add(g);ally={g,i:p?p.i:-1,t:0,x:P.x*.4,hit:0};G.inv=2.4}

// ---------- input ----------
const keys={};let drag=null;const cv=$('c');
const fine=e=>e.pointerType=='mouse';
const toWorld=e=>{P.tx=clamp((e.clientX/W*2-1)*limX*1.25,-limX,limX);P.ty=clamp(4.6-(e.clientY/H*2-1.05)*5.2,1.3,8)};
cv.addEventListener('pointerdown',e=>{AU.wake();if(fine(e))return toWorld(e);if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener('pointermove',e=>{if(G.mode=='title'||G.mode=='win')return;if(fine(e))return toWorld(e);if(drag&&drag.id==e.pointerId){const k=limX*2.7/Math.min(W,560);P.tx=clamp(P.tx+(e.clientX-drag.x)*k,-limX,limX);P.ty=clamp(P.ty-(e.clientY-drag.y)*k,1.3,8);drag.x=e.clientX;drag.y=e.clientY}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{AU.wake();if(drag&&drag.id==e.pointerId)drag=null});
addEventListener('touchend',()=>AU.wake(),{passive:true});
const press=(id,f)=>$(id).addEventListener('click',f);
$('sup').addEventListener('pointerdown',e=>{e.preventDefault();superGo()});
addEventListener('keydown',e=>{const k=e.code;keys[k]=1;if(/Arrow|Space/.test(k)&&!/BUTTON/.test(e.target.tagName))e.preventDefault();if(e.repeat)return;
  if(k=='Space'&&/run|boss/.test(G.mode)){e.preventDefault();superGo()}if((k=='KeyP'||k=='Escape')&&!$('pause').hidden)pause();if(k=='Enter'&&e.target.tagName!='BUTTON'){if(G.paused)pause();else if(G.mode=='title')begin(G.start);else if(!$('end').hidden)$('again').click()}});
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
function pause(){if(G.mode=='over'||G.mode=='win'||G.mode=='title')return;G.paused=!G.paused;$('end').hidden=!G.paused;$('sup').style.visibility=G.paused?'hidden':'';$('endT').textContent=tx('paused');$('agT').textContent=tx('cont');$('menu').textContent=tx('menu');AU.hush(G.paused)}
press('go',()=>begin(G.start));press('pause',pause);
press('again',()=>{if(G.paused)return pause();if(G.mode=='win'){G.mode='x';return begin(0)}AU.calm(.5);begin(G.w)});
press('menu',()=>{if(G.paused)pause();AU.calm(.5);toTitle()});
press('lang',()=>{save.lang=save.lang?0:1;keep();words()});
const ON='<svg viewBox="0 0 24 24" fill="#fff4e2"><path d="M2 8h5l7-6v20l-7-6H2z"/>';
const sico=()=>$('snd').innerHTML=ON+(AU.on?'<path d="M17 7c3 3 3 7 0 10M20 4c5 5 5 11 0 16" fill="none" stroke="#fff4e2" stroke-width="2.200"/></svg>':'<path d="M17 9l6 6M23 9l-6 6" stroke="#ff5a6a" stroke-width="2.600"/></svg>');
press('snd',()=>{AU.toggle();AU.init();sico()});sico();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!G.paused&&/run|boss|die|portal/.test(G.mode))pause();else AU.hush(true)}else if(!G.paused)AU.hush(false)});
function words(){document.documentElement.lang=save.lang?'es':'en';$('lang').textContent=save.lang?'EN':'ES';$('lang').setAttribute('aria-label',save.lang?'English':'Español');$('tag').textContent=tx('tag');$('goT').textContent=tx('go');if(!$('end').hidden){$('menu').textContent=tx('menu');$('endT').textContent=tx(G.paused?'paused':G.mode=='win'?'win':'over');$('agT').textContent=tx(G.paused?'cont':G.mode=='win'?'more':'again')}map()}
function map(){$('cnt').textContent=save.pals.length+'/'+N;$('albT').textContent=tx('album')+' '+save.pals.length+'/'+N;$('nxt').innerHTML=face(G.start);
  $('grid').innerHTML=GAMES.map((g,i)=>`<button data-i="${i}" class="${save.pals.includes(g.id)?'got':''}"><b>${face(i)}</b><span>${g.name}</span></button>`).join('')}
$('grid').addEventListener('click',e=>{const b=e.target.closest('button');if(b)begin(+b.dataset.i)});
press('alb',()=>{AU.init();AU.play('star',3);map();$('album').hidden=false});press('albX',()=>$('album').hidden=true);
// ---------- frame ----------
function update(dt){
  G.time+=dt;G.t+=dt;const run=/run|boss|die|portal/.test(G.mode),sc=G.mode=='boss'?30:G.mode=='portal'?80:40;G.speed+=(sc-G.speed)*Math.min(1,dt*2);
  if(G.mode=='title'||G.mode=='win'){G.speed=13;P.tx=Math.sin(G.time*.7)*limX*.16;P.ty=(W>H?1.7:.9)+Math.sin(G.time*1.3)*.3;
    front.forEach((k,i)=>{const g=boss(k),h=g.home;g.position.set(h[0],h[1]+Math.abs(Math.sin(G.time*(G.mode=='win'?4.5:2)+i*1.1))*(G.mode=='win'?1.6:.45),h[2]);anim(g,G.time+i*1.7,G.mode=='win'?Math.abs(Math.sin(G.time*3+i))*.8:Math.max(0,Math.sin(G.time*.9+i*2)-.6),0)});
    crowd.forEach((m,i)=>{if(m.visible){const h=m.home;m.position.set(h[0],h[1]+Math.abs(Math.sin(G.time*(G.mode=='win'?4.5:2.2)+i*1.7))*(G.mode=='win'?1.3:.4),h[2]);m.rotation.z=Math.sin(G.time*2+i)*.06}});
    if(G.mode=='win'&&Math.random()<dt*7){const x=rnd(-16,16),y=rnd(8,18);boom(x,y,-22,1.6,pick(CONF));AU.play('pop')}}
  for(let i=0;i<G.Q.length;i++){const q=G.Q[i];if(G.t>=q.t){G.Q.splice(i--,1);q.f()}}
  // player
  if(run){const k=limX*2.1*dt;if(keys.ArrowLeft||keys.KeyA)P.tx-=k;if(keys.ArrowRight||keys.KeyD)P.tx+=k;if(keys.ArrowUp||keys.KeyW)P.ty+=k*.75;if(keys.ArrowDown||keys.KeyS)P.ty-=k*.75;P.tx=clamp(P.tx,-limX,limX);P.ty=clamp(P.ty,1.3,8)}
  const f=1-Math.exp(-dt*13),ox=P.x,oy=P.y;P.x+=(P.tx-P.x)*f;P.y+=(P.ty-P.y)*f;P.vx+=((P.x-ox)/dt-P.vx)*Math.min(1,dt*9);P.vy+=((P.y-oy)/dt-P.vy)*Math.min(1,dt*9);
  G.inv=Math.max(0,G.inv-dt);
  hero.position.set(P.x,P.y,0);hero.rotation.set(clamp(P.vy*.035,-.5,.5)+Math.sin(G.time*3)*.03,-clamp(P.vx*.02,-.35,.35),-clamp(P.vx*.045,-.9,.9));hero.kid.rotation.z=-clamp(P.vx*.02,-.4,.4);
  if(G.mode!='over')hero.visible=!(G.inv>0&&!ally&&G.mode!='die'&&Math.sin(G.time*42)>.35);
  shadow.position.set(P.x,.12,-.3);shadow.scale.set(1.5-P.y*.05,1,1.1-P.y*.04);shadow.visible=G.mode!='over';
  if(G.mode!='over')for(const s of[-1,1])if(Math.random()<dt*60)spark(P.x+s*.84,P.y-.04,.8,pick([0xff9a3a,0xffd23f,0xff4d6d]),rnd(.4,.8),rnd(-1,1),rnd(-1,1),rnd(9,16),.24);
  // cape: a ribbon that trails behind
  cp[0].set(P.x-Math.sin(hero.rotation.z)*1.4,P.y+1.08,.36);for(let i=1;i<=SEG;i++){const a=cp[i-1],b=cp[i];b.z+=26*dt;b.y+=Math.sin(G.time*13-i*.9)*dt*2.4;const dx=b.x-a.x,dy=b.y-a.y,dz=Math.max(.1,b.z-a.z),l=Math.hypot(dx,dy,dz)||1,L=.24;b.set(a.x+dx/l*L,a.y+dy/l*L,a.z+dz/l*L)}
  const ca=cape.geometry.attributes.position;for(let i=0;i<=SEG;i++){const w=.27*(1+i*.07),c=cp[i];ca.setXYZ(i*2,c.x-w,c.y,c.z);ca.setXYZ(i*2+1,c.x+w,c.y+Math.sin(i+G.time*8)*.06,c.z)}ca.needsUpdate=true;cape.visible=hero.visible;
  // scenery
  for(const c of chunks){c.position.z+=G.speed*dt;if(c.position.z>LEN+26)c.position.z-=LEN*4}
  if(G.mode=='run')waves();if(B&&(G.mode=='boss'||G.mode=='over'))bossTick(dt);if(B&&G.mode=='die'){B.t+=dt;B.hit=Math.random();B.g.lit.emissive.setScalar(B.hit*.6);B.g.position.set(B.x+rnd(-.5,.5),B.y-G.t*1.5,B.z);B.g.rotation.z=Math.sin(G.t*20)*.08;anim(B.g,B.t*3,1,1)}
  if(G.mode=='portal'){portal.position.z+=95*dt;portal.rotation.z+=dt*1.5;P.tx*=1-dt*3;P.ty+=(5.2-P.ty)*dt*3;if(portal.position.z>2){flash(1);G.shake=.5;enter(G.nx)}}
  // shooting
  if(/run|boss/.test(G.mode)){G.fire-=dt;if(G.fire<=0){G.fire=.12;const n=[0,2,3,4,5][G.wl];for(let i=0;i<n;i++){const o=(i-(n-1)/2);bolts.push({x:P.x+o*.62,y:P.y+.1,z:-1.6,vx:o*(n>2?1.7:0),vy:0,d:1,c:G.wl>3?0xff9af0:0xfff08a})}AU.play('shot')}
    for(const p of G.pals){p.f-=dt;if(p.f<=0&&!p.big){p.f=.62;bolts.push({x:p.x,y:p.y+.7,z:p.z-1,vx:0,vy:0,d:1.3,c:CONF[p.i%5]})}}}
  const tg=G.E.filter(e=>(e.type=='mini'||e.type=='big')&&e.z<-4&&e.z>-105);
  for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];let best=null,bd=4.4;for(const e of tg){if(e.dead||e.z>b.z)continue;const d=Math.hypot(e.x-b.x,e.y-b.y);if(d<bd){bd=d;best=e}}
    if(best){b.x+=clamp(best.x-b.x,-1,1)*dt*11;b.y+=clamp(best.y-b.y,-1,1)*dt*11}else if(B&&B.mode!='die'){b.x+=clamp(B.x+B.bx-b.x,-1,1)*dt*9;b.y+=clamp(B.y+12-b.y,-1,1)*dt*9}
    const z0=b.z;b.z-=125*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;let hit=b.z<-125;
    for(const e of G.E){if(hit)break;if(e.dead||!/mini|big|obs/.test(e.type)||e.z>z0+1||e.z<b.z-1)continue;if(e.type=='obs'?Math.abs(e.x-b.x)<e.r&&e.z>-100:Math.hypot(e.x-b.x,e.y-b.y)<e.r+.35){hit=true;spark(b.x,b.y,e.z+1.2,0xffffff,1.6,0,0,0,.12);if(e.type!='obs'){e.hp-=b.d;e.sq=1;if(e.hp<=0)kill(e);else if(Math.random()<.4)AU.play('hit')}}}
    if(!hit&&B&&b.z<B.z+B.bz+5&&Math.abs(b.x-B.x-B.bx)<8.5&&b.y>B.y-1&&b.y<B.y+B.g.top*SCL){hit=true;hitBoss(b.d);spark(b.x,b.y,B.z+B.bz+6.5,b.c,rnd(2,4),rnd(-4,4),rnd(-4,4),6,.16);if(Math.random()<.25)AU.play('hit')}
    if(hit)bolts.splice(i,1)}
  // things
  for(const e of G.E){if(e.dead)continue;e.t+=dt;const z0=e.z;e.z+=(e.type=='mark'?0:e.type=='big'?e.vz:G.speed*(e.type=='mini'?.92:1))*dt;if(e.vx!==undefined){e.x+=e.vx*dt;e.y+=e.vy*dt}
    const m=e.m,ty=e.type;
    if(ty=='mini'){if(e.fn)e.fn(e,e.t);e.sq=Math.max(0,(e.sq||0)-dt*6);m.rotation.set(Math.sin(e.t*5+e.ph)*.15,Math.sin(e.t*3+e.ph)*.35,Math.sin(e.t*4+e.ph)*.25);m.scale.setScalar(1.25+e.sq*.3);e.fire-=dt;if(e.fire<0&&e.z<-34&&e.z>-100&&G.mode=='run'){e.fire=9;orb(e.x,e.y,e.z,P.x,P.y,-e.z/62)}}
    else if(ty=='star'){m.rotation.y=G.time*4+e.k*.4;if(e.z>-16&&G.mode!='over'){e.x+=(P.x-e.x)*dt*4*(Math.abs(P.x-e.x)<4.4);e.y+=(P.y+.5-e.y)*dt*4*(Math.abs(P.y-e.y)<4.4)}}
    else if(ty=='ring')m.rotation.z=G.time*1.6;else if(ty=='pow'||ty=='heart'){m.rotation.y=Math.sin(G.time*3)*.6;m.scale.setScalar(1.25+Math.sin(G.time*8)*.09)}
    else if(ty=='big'){m.rotation.z+=e.spin*dt;m.rotation.x+=dt*2;if(Math.random()<dt*30)spark(e.x,e.y,e.z-1,GAMES[G.w].w.orb,2.4,0,0,0,.35)}
    else if(ty=='mark'){const k=1-e.t/e.T;m.scale.setScalar(.8+k*1.5);m.rotation.z=G.time*3;m.visible=k<.92;if(k<0||e.own.dead)drop(e)}
    m.position.set(e.x,e.y,e.z);
    if(z0<1.2&&e.z>-1.2&&ty!='mark'&&G.mode!='over'){const d=ty=='obs'?Math.abs(e.x-P.x):Math.hypot(e.x-P.x,e.y-P.y-.4);
      if(d<e.r+(ty=='obs'?.75:.55)){if(ty=='star'){G.pts++;G.sup=Math.min(1,G.sup+.012);AU.play('star',e.k%8);spark(e.x,e.y,0,0xffd23f,2.4);drop(e)}
        else if(ty=='ring'){G.combo++;G.pts+=5;G.sup=Math.min(1,G.sup+.12);AU.play('ring',e.k);for(let i=0;i<18;i++){const a=i/18*TAU;spark(e.x+Math.cos(a)*2.5,e.y+Math.sin(a)*2.5,0,pick([0xffd23f,0xff5aa5]),1.6,Math.cos(a)*9,Math.sin(a)*9,0,.45)}drop(e)}
        else if(ty=='pow'){G.wl=Math.min(4,G.wl+1);G.pts+=10;AU.play('power');boom(e.x,e.y,0,1,0x5ad8ff);drop(e)}
        else if(ty=='heart'){G.hp=Math.min(5,G.hp+1);AU.play('power');boom(e.x,e.y,0,1,0xff5a7a);drop(e)}
        else{if(ty!='obs')kill(e,1);hurt()}}}
    if(e.z>12&&!e.dead)drop(e)}
  G.E=G.E.filter(e=>!e.dead);
  for(let i=orbs.length-1;i>=0;i--){const o=orbs[i],z0=o.z;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(z0<.4&&o.z>-.6&&Math.hypot(o.x-P.x,o.y-P.y-.35)<.85){hurt();orbs.splice(i,1);continue}if(o.z>9)orbs.splice(i,1)}
  // gang
  const wide=limX>5;G.pals.forEach((p,i)=>{const s=i%2?1:-1,r=i>>1;let tx_=P.x+s*(2.7+r*(wide?1.5:.9)),ty=P.y+.3-r*1.15+(i==4?2.4:0)+Math.sin(G.time*2.6+i)*.22,k=1-Math.exp(-dt*(5-r));if(p.big){p.big-=dt*.75;if(p.big<0)p.big=0;k*=.35}
    p.x+=(tx_-p.x)*k;p.y+=(ty-p.y)*k;p.z+=(.6+r*.9-p.z)*k;p.g.position.set(p.x,p.y-.6,p.z);p.g.scale.setScalar(.135+(p.big||0)*1.2);p.g.rotation.set(0,Math.PI*(1-(p.big||0))+Math.sin(G.time*2+i)*.25,-clamp(P.vx*.03,-.5,.5))});
  // super: the newest friend charges through
  if(ally){const a=ally;a.t+=dt;const z=16-a.t*58;a.g.position.set(a.x,a.g.scale.x>3?4:-.5+Math.abs(Math.sin(a.t*9))*1.4,z);a.g.rotation.z=Math.sin(a.t*16)*.1;for(let i=0;i<3;i++)spark(a.x+rnd(-5,5),rnd(1,11),z+4,pick(CONF),rnd(2,5),0,3,12,.5);
    for(const e of G.E)if(/mini|big/.test(e.type)&&!e.dead&&e.z>z-6)kill(e);G.E=G.E.filter(e=>!e.dead);for(let i=orbs.length-1;i>=0;i--)if(orbs[i].z>z-5){spark(orbs[i].x,orbs[i].y,orbs[i].z,0xffd23f,2);orbs.splice(i,1)}
    if(B&&!a.hit&&z<B.z+9){a.hit=1;boom(B.x,B.y+10,B.z+8,3.4);G.shake=1.4;AU.play('boom');hitBoss(B.max*.17)}
    if(a.t>(B||a.hit?.98:2.2)){scene.remove(a.g);ally=null}}
  G.shake=Math.max(0,G.shake-dt*1.8)}
function kill(e,crash){drop(e);boom(e.x,e.y,e.z,e.type=='big'?1.6:1.1,GAMES[G.w].w.orb);AU.play('pop');if(!crash){G.pts+=e.type=='big'?3:2;G.sup=Math.min(1,G.sup+.022)}}

function draw(dt){
  const t=G.time;skyU.t.value=t;BEND.value.x=calm?0:Math.sin(t*.13)*.00042;
  let i=0;const kind=flk.kind;for(const f of fl){f[2]+=(G.speed*.75)*dt;f[1]+=(kind=='bubble'||kind=='ember'?2.4:kind=='note'?.4:-3)*dt;f[0]+=Math.sin(t*1.4+f[3])*dt*1.5;if(f[2]>8){f[2]=-130;f[0]=rnd(-34,34)}if(f[1]<0)f[1]=30;if(f[1]>30)f[1]=0;D.position.set(f[0],f[1],f[2]);D.rotation.set(t+f[3],t*1.3,f[3]);const s=kind=='snow'?1.1:kind=='bubble'?1.3:.95;D.scale.set(s,s*(kind=='hay'?.35:1),s*(kind=='hay'?2.4:1));D.updateMatrix();flk.setMatrixAt(i++,D.matrix)}flk.instanceMatrix.needsUpdate=true;
  D.rotation.set(0,0,0);
  for(i=0;i<NP;i++){const p=ps[i];if(p.l>0){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=Math.max(0,p.l/p.m);D.position.set(p.x,p.y,p.z);D.scale.setScalar(Math.max(.001,p.s*(.3+k*.7)));col.set(p.c).multiplyScalar(k*.62);pg.setColorAt(i,col)}else D.scale.setScalar(.0001);D.updateMatrix();pg.setMatrixAt(i,D.matrix)}pg.instanceMatrix.needsUpdate=pg.instanceColor.needsUpdate=true;
  for(i=0;i<NC;i++){const p=cs[i];if(p.l>0){p.l-=dt;p.vy-=16*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.q*dt;D.position.set(p.x,p.y,p.z);D.rotation.set(p.r,p.r*1.3,p.r*.7);D.scale.setScalar(Math.min(1,p.l*2)*1.25);cf.setColorAt(i,col.set(p.c))}else D.scale.setScalar(.0001);D.updateMatrix();cf.setMatrixAt(i,D.matrix)}cf.instanceMatrix.needsUpdate=cf.instanceColor.needsUpdate=true;D.rotation.set(0,0,0);
  for(i=0;i<NB;i++){const b=bolts[i];if(b){D.position.set(b.x,b.y,b.z);D.scale.setScalar(1);bg.setColorAt(i,col.set(b.c))}else D.scale.setScalar(.0001);D.updateMatrix();bg.setMatrixAt(i,D.matrix)}bg.instanceMatrix.needsUpdate=bg.instanceColor.needsUpdate=true;
  for(i=0;i<NO;i++){const o=orbs[i];if(o){D.position.set(o.x,o.y,o.z);D.scale.setScalar(o.s*(1+Math.sin(t*16+i)*.1));og.setColorAt(i,col.set(0xffffff));oh.setColorAt(i,col.set(o.c))}else D.scale.setScalar(.0001);D.updateMatrix();og.setMatrixAt(i,D.matrix);if(o)D.scale.setScalar(3*o.s);D.updateMatrix();oh.setMatrixAt(i,D.matrix)}og.instanceMatrix.needsUpdate=oh.instanceMatrix.needsUpdate=oh.instanceColor.needsUpdate=true;
  const fast=clamp((G.speed-24)/50,0,1);sl.visible=fast>.05;for(i=0;i<NS;i++){const s=sp[i];s[2]+=G.speed*3.2*dt;if(s[2]>14){s[2]=-160;s[0]=rnd(TAU)}D.position.set(Math.cos(s[0])*s[1],5+Math.abs(Math.sin(s[0]))*s[1],s[2]);D.scale.set(1,1,1+fast*2);D.updateMatrix();sl.setMatrixAt(i,D.matrix);sl.setColorAt(i,col.setScalar(.1+fast*.4))}sl.instanceMatrix.needsUpdate=sl.instanceColor.needsUpdate=true;
  if(zone.visible)zone.material.opacity=.2+Math.abs(Math.sin(t*14))*.24;
  const sh=(calm?.15:.55)*G.shake,ttl=G.mode=='title'||G.mode=='win',tall=W<H*.95;
  if(ttl){cam.position.set(Math.sin(t*.35)*1.6,tall?5.6:4.2,dist-(tall?2:1.5));cam.rotation.set(0,0,0);cam.lookAt(0,tall?4.6:4.6,-14)}
  else{cam.position.set(P.x*.62+rnd(-sh,sh),2.9+P.y*.62+rnd(-sh,sh),dist);cam.lookAt(P.x*.42,2.1+P.y*.62+(G.mode=='boss'?1:0),-26);cam.rotation.z=calm?0:-clamp(P.vx*.0045,-.09,.09)}
  const fv=62+(calm?0:G.mode=='portal'?26*Math.min(1,G.t):0)+(ally?6:0);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*.12;cam.updateProjectionMatrix()}
  sky.position.copy(cam.position);if(!$('hud').hidden)hud();if(comp)comp.render();else R.render(scene,cam)}
let last=0,acc=0,fr=0,stop=false;
function frame(n){if(stop)return;requestAnimationFrame(frame);const raw=(n-last)/1000;last=n;const dt=clamp(raw,.001,.04);
  if(raw<.25){acc+=raw;if(++fr>=70){if(acc/fr>.025&&q>0){q--;size()}acc=fr=0}}
  if(G.paused)return;update(dt*G.slow);draw(dt*G.slow)}
size();
const boot=d=>{if(d&&d.pals&&d.pals.length>save.pals.length)save.pals=d.pals.filter(i=>ix(i)>=0);document.documentElement.style.setProperty('--faces',`url(${FACES})`);G.start=Math.max(0,nextGame(N-1));toTitle();if(!self.__still)requestAnimationFrame(frame)};
const h=window.agHot;if(h&&h.snapshot)h.snapshot(()=>({pals:save.pals}));if(h&&h.ready)h.ready(boot);else boot(h&&h.data);
self.gameMash={save,GAMES,cast,toTitle,G,P,update,draw,begin,superGo,orbs,setQ(v){q=v;size()},get B(){return B},get limX(){return limX}};
}
