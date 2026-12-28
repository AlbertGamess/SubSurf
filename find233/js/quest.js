// THE GOOSE QUEST: pyramid obby -> green room -> moon goose -> kitchen -> ice bear.
const TOT=()=>BR.length,wT=w=>BR.filter(b=>b.w===w).length,HIDE=10; // worlds >= HIDE never show in the menu
WORLDS.push({n:'Inside the Pyramid',p:['#2a1a0c','#ff9a3a','#8a5a2c','#3a2412']},{n:'The Green Room',p:['#0f5a2a','#5fd07a','#1f8a44','#0c3a1c']});
// new ones go at the end so old saves keep working
[['Pharacrabbo Killbricko','crab','pyramid',4,2,10],['Greenroomo Prickolo','turtle','cactus',5,2,11],['Goosini Cactini Frostini','goose','goosecube',7,3,3]].forEach(([n,h,b,r,w,loc])=>BR.push({id:BR.length,w,i:23,n,h,b,r,loc,how:r===7?'quest':r===4?'obbyp':'green'}));
HINT.obbyp='The pyramid stairs have a hole you cannot see. Near the top. Fall in.';HINT.green='After the pyramid parkour, one wall is not real.';
BODY.goosecube=p=>{p.add(RB,'#a9dcf2',[0,.45,0],.9,[0,0,0],.03,.1);p.add(SPH,'#b8692c',[0,.45,.2],[.3,.24,.27],[0,0,0],.3);p.add(CYL,'#fff3dc',[.3,.6,.3],[.04,.4,.04],[0,0,-.9],.4);for(let i=0;i<34;i++){const a=i*2.4,y=-1+i/17,r=Math.sqrt(1-y*y);p.add(CON,'#3f8a3a',[Math.cos(a)*r*.47,.45+y*.46,Math.sin(a)*r*.47],[.03,.2,.03],[Math.sin(a)*r*1.5+(y<-.8?3.1:0),0,-Math.cos(a)*r*1.5],.6)}return[.9,.46,.46]};
FURC.goose='#fafaf6';
const qs=()=>{const q=sv.q||(sv.q={});if(sv.inv){for(const k in sv.inv)if(sv.inv[k])q[k]=1;if(q.placed)q.pan=q.knife=q.board=1;if(q.cup!=null)q.cup+=5;if(q.cer!=null)q.box=q.cer;delete q.placed;delete q.cer;delete sv.inv}return q}, // older saves are converted here
  qHas=k=>!!qs()[k],qDone=()=>!!sv.f[BR.length-1];
const qHint=()=>{const q=qs();if(q.ice)return'Put it on the table in the igloo. The bear is hungry.';if(q.fz)return q.fz>Date.now()?'It is freezing on the ice dome. Wait.':'It is frozen! Take it from the ice dome.';if(q.dome)return'Hold the cactus. Hit the meat with it.';if(q.meat)return'Take the meat to the top of the ice dome in Brrr Mountain.';if(!q.cactus)return'Go to the pyramid in the desert. Find the green room. Check the corners.';if(!q.goose)return'Go to the moon. Get goosed 9 times. Then catch what falls.';
  const m=[!q.pan&&'behind the fridge',!q.knife&&'in the only cupboard that opens',!q.board&&'inside a cereal box'].filter(Boolean);return m.length?'In the kitchen, look '+m.join(', ')+'.':'Cook the goose on the big table. The kitchen walls know the numbers.'};
/* items */
let _gg;const gooseGeo=()=>{if(!_gg){_gg=GOOSE_PARTS().merge();keepG.add(_gg)}return _gg};
const drum=(p,x,y,z,r,c='#b8692c')=>{p.add(SPH,c,[x,y,z],[.2,.15,.26],[0,r,0],.28);p.add(CYL,'#fff3dc',[x+Math.sin(r)*.33,y+.02,z+Math.cos(r)*.33],[.035,.24,.035],[1.57,0,-r],.4);p.add(SPH,'#fff3dc',[x+Math.sin(r)*.45,y+.02,z+Math.cos(r)*.45],.06,[0,0,0],.4)};
const spikes=p=>{for(let i=0;i<30;i++){const a=i*2.4,y=.1+i/33,r=Math.sqrt(1-y*y);p.add(CON,'#3f8a3a',[Math.cos(a)*r*.42,.1+y*.32,Math.sin(a)*r*.42],[.022,.2,.022],[Math.sin(a)*r*1.4,0,-Math.cos(a)*r*1.4],.6)}};
const meatP=(p,c)=>{drum(p,-.16,.15,0,.6,c);drum(p,.18,.15,.05,2.4,c);drum(p,0,.33,-.02,4.4,c)};
const IT={
  cactus(p){p.add(CYL,'#b8622f',[0,.13,0],[.2,.26,.2],[0,0,0],.6);p.add(new THREE.CapsuleGeometry(.15,.32,6,14),'#3f8f3a',[0,.52,0]);p.add(new THREE.CapsuleGeometry(.07,.14,5,10),'#3f8f3a',[.22,.55,0]);p.add(new THREE.CapsuleGeometry(.07,.1,5,10),'#3f8f3a',[-.21,.47,0]);for(let i=0;i<34;i++){const a=i*2.4,y=.3+i*.014;p.add(CON,'#fff6d8',[Math.cos(a)*.17,y,Math.sin(a)*.17],[.01,.08,.01],[Math.sin(a)*1.5,0,-Math.cos(a)*1.5])}p.add(SPH,'#ff5fa0',[0,.86,0],[.08,.06,.08])},
  pan(p){p.add(CYL,'#24262b',[0,.1,0],[.5,.05,.5],[0,0,0],.4,.7);p.add(new THREE.TorusGeometry(1,.09,8,30),'#2e3138',[0,.17,0],[.5,.5,.9],[1.57,0,0],.35,.8);p.add(RB,'#7a4a28',[0,.2,.95],[.13,.09,.9],[0,0,0],.5)},
  knife(p){p.add(RB,'#d9dee4',[0,.62,0],[.2,.85,.035],[0,0,0],.12,1);p.add(CON,'#d9dee4',[-.02,1.1,0],[.1,.24,.02],[0,0,0],.12,1);p.add(RB,'#2b1a12',[0,.06,0],[.13,.4,.09],[0,0,0],.5)},
  board(p){p.add(RB,'#c99a62',[0,.07,0],[1,.12,.7],[0,0,0],.7);for(let i=0;i<4;i++)p.add(BOX,'#a87a45',[0,.131,-.24+i*.16],[.9,.004,.012]);p.add(CYL,'#5a3a1e',[.42,.132,0],[.05,.005,.05])},
  meat(p){meatP(p)}, spiked(p){meatP(p);spikes(p)},
  raw(p){for(let i=0;i<5;i++){const a=i*1.257;drum(p,Math.cos(a)*.24,.1,Math.sin(a)*.24,a,'#f0a8a0')}},
  ice(p){p.add(RB,'#a9dcf2',[0,.42,0],[.95,.8,.95],[0,0,0],.03,.1);const q=new Parts();meatP(q);spikes(q);const m=new THREE.Matrix4().makeTranslation(0,.72,0);q.l.forEach(o=>{o.m.premultiply(m);p.l.push(o)})},
};
const igC={},itemGeo=k=>{if(k==='goose')return gooseGeo();if(igC[k])return igC[k];const p=new Parts();IT[k](p);const g=igC[k]=p.merge();keepG.add(g);return g};
const itemMesh=(k,s=1)=>{const m=new THREE.Mesh(itemGeo(k),CreatureMat);m.castShadow=m.receiveShadow=true;m.scale.setScalar(s);return m};
const put=(k,s,x,y,z,r=0)=>{const m=itemMesh(k,s);m.position.set(x,y,z);m.rotation.y=r;W.scene.add(m);return m};
const ORDER=['cactus','goose','pan','knife','board','meat','ice'];
let sel=null;const heldR=new THREE.Group(),heldL=new THREE.Group();heldR.position.set(0,-.44,.1);heldL.position.set(-.3,.62,.22);
function inv(){const q=qs(),b=$('#inv'),l=ORDER.filter(k=>q[k]);if(!l.includes(sel))sel=l.filter(k=>k!=='goose')[0]||l[0]||null;document.body.classList.toggle('hasinv',!!l.length);b.replaceChildren();l.forEach(k=>{const e=document.createElement('button');e.className='slot'+(k===sel?' on':'');e.setAttribute('aria-label',k);e.append(cloneC(itemPic(k)));e.onclick=()=>{sel=k;inv();Snd.tick()};b.append(e)});
  heldR.clear();heldL.clear();if(sel&&sel!=='goose'){const m=itemMesh(sel,{cactus:.42,pan:.75,knife:.5,board:.5,meat:.55,ice:.42}[sel]);if(sel==='pan'){m.rotation.x=1.2;m.position.y=-.3}heldR.add(m)}if(q.goose&&!(QK&&QK.ph)){heldL.add(itemMesh('goose',.62))}}
const ipC={};function itemPic(k){if(ipC[k])return ipC[k];const g=itemGeo(k).clone();if(k==='pan'||k==='board')g.rotateX(1.15);if(k==='pan')g.rotateZ(.7);if(k==='knife')g.rotateZ(-.6);g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y,0);g.computeBoundingBox();const b=g.boundingBox;return ipC[k]=thumbG(g,b.max.y,110,Math.max(b.max.x-b.min.x,b.max.z-b.min.z))}
function give(k,t){qs()[k]=1;save();sel=k==='goose'?sel:k;inv();Snd.find(2);toast('GOT IT: '+t,'#6dff8a',2000,1);puff(P.x,P.y+1.3,P.z,['#ffd84a','#fff','#6dff8a'],30,5)}
function lose(...k){for(const a of k)delete qs()[a];save();inv()}
/* action button: W.acts = {x,y,z,r,l():label or null,f,tap} */
let cur=null;const act=(x,y,z,r,l,f,tap)=>{const a={x,y,z,r,l,f,tap};W.acts.push(a);return a};
function acts(){let b=null,bd=1e9;for(const a of W.acts){const d=Math.hypot(P.x-a.x,P.z-a.z);if(d<a.r&&Math.abs(P.y-a.y)<(a.h||2.6)&&d<bd){const t=typeof a.l==='function'?a.l():a.l;if(t){b=a;bd=d;b.t=t}}}cur=b;const e=$('#bA');if(b){if(e.hidden||e.textContent!==b.t)e.textContent=b.t;e.hidden=false}else e.hidden=true}
function doAct(){if(mode==='play'&&cur&&(cur.cd||0)<T){cur.cd=T+.1;P.idle=0;cur.f(cur)}}
function tapAt(x,y){for(const a of W.acts){if(!a.tap||Math.hypot(P.x-a.x,P.z-a.z)>a.r+2||!a.l())continue;const v=V3(a.x,a.y+.2,a.z).project(cam);if(v.z<1&&Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y)<60){a.f(a);return}}}
/* 1. desert: stairs with a hole nobody can see */
const _b2=BUILD[2];BUILD[2]=W=>{_b2(W);const px=34,pz=-34,st=mat('sandstone',{color:'#fff0d8'});for(let i=0;i<12;i++){const y=(i+1)*1.15-1,zf=pz+(30-(i+1)*2.3)/2;if(i<11)W.box(px,y,zf+.3,3.2,.575,.6,st,{beh:false});for(const s of[-1,1])W.box(px+s*1.85,y,zf+.55,.5,1.05,1.15,st,{beh:false})}W.hole=[px,11.94,pz+2.92]};
/* 2. inside the pyramid */
CFG[10]={R:60,bare:1,g:'sandstone',rk:'sandstone',sky:['#2a1a0c','#5a3a1c','#2a1408'],cl:0,sun:[.3,.8,.5],sc:'#ffc27a',si:1.5,env:.8,fog:.009,lava:-5,hc:'#ffb87a',hemi:.9,H:()=>-40};
BUILD[10]=W=>{const st=mat('sandstone'),dk=mat('sandstone',{color:'#b89a78'}),o={beh:false,sh:false},km=new THREE.MeshStandardMaterial({color:'#ff2413',emissive:'#ff1a08',emissiveIntensity:1.5,roughness:.4});W.pm=st;W.kills=[];W.spawn=[0,0,3];W.spawnY=.6;W.sun.castShadow=true;
  const fl=(x,y,z,w,d,h=1)=>W.box(x,y-h,z,w,h,d,st,{beh:false});
  const kb=(x,y,z,w,h,d,mv)=>{const m=W.add(new THREE.Mesh(RB,km),x,y+h/2,z,false);m.scale.set(w,h,d);const k={x,y:y+h/2,z,hx:w/2,hy:h/2,hz:d/2,m};W.kills.push(k);if(mv)W.tick.push(t=>{k.x=m.position.x=x+Math.sin(t*mv[1]+(mv[2]||0))*mv[0]});return k};
  for(const s of[-1,1])W.box(s*9.5,-8,-63,1,34,144,dk,o);W.box(0,-8,8.5,20,34,1,dk,o);W.box(0,25,-63,20,1,144,dk,o);
  for(let i=0;i<13;i++)for(const s of[-1,1]){const z=4-i*10.4;W.cyl(s*8.3,-6,z,.7,.8,31,st,{seg:12,sh:false});const g=glow('#ff9a3a',5);g.position.set(s*7.4,6+i*.6,z);W.scene.add(g);const f=new THREE.Mesh(CON,new THREE.MeshBasicMaterial({color:'#ffd27a'}));f.scale.set(.16,.6,.16);f.position.copy(g.position);W.scene.add(f);W.tick.push(t=>{g.material.opacity=.5+.15*Math.sin(t*9+i*2+s)})}
  const pl=new THREE.PointLight('#ffb066',60,26,1.5);W.scene.add(pl);W.tick.push((t,d,p)=>pl.position.set(p.x+1.5,p.y+4.5,p.z+1));
  fl(0,0,2,10,8);W.portal(-3.3,3.4,2,.9,0);
  fl(0,0,-11,3,18);kb(0,0,-5,3.1,.5,.7);kb(0,0,-9,3.1,.6,.9);kb(0,0,-13,3.1,1.1,.9);kb(0,0,-17,3.1,1.15,1.1);
  [[-2.5,.6,-23.6],[2,1.4,-27.2],[-2,2.2,-30.8],[2,3,-34.4]].forEach(([x,y,z],i)=>{W.plat(x,y,z,1.8,.5,'solid',st);if(i){const q=[[-2.5,.6,-23.6],[2,1.4,-27.2],[-2,2.2,-30.8]][i-1];kb((x+q[0])/2,y-.7,(z+q[2])/2,.7,.8,.7)}});
  const cp=(z,y,n)=>{fl(0,y,z,8,5);for(const s of[-1,1]){const f=new THREE.Mesh(new THREE.PlaneGeometry(1,.7),flat('#35c95a',{side:2}));W.add(f,s*3.4,y+2,z,false);W.cyl(s*3.9,y,z,.06,.06,2.4,flat('#eee'),{solid:false})}W.cps.push([0,y,z,n])};
  cp(-39.5,3,1);fl(0,3,-52,4,20);[-45,-49,-53,-57,-60.4].forEach((z,i)=>kb(0,3,z,1.9,2.6,.6,[1.35,1.5+i*.28,i*1.7]));
  fl(0,3,-68.2,.9,12.6,.6);[[-1,-64.5],[1,-67],[-1,-69.5],[1,-72]].forEach(([s,z])=>kb(s*1.05,3,z,.8,2,.8));
  cp(-77,3,2);W.plat(0,3.8,-83,1.6,.5,'fade',st);W.plat(-2.6,4.8,-86.8,1.6,.5,'fade',st);W.plat(1.6,5.8,-90.3,1.6,.5,'fade',st);kb(0,4.5,-85,.8,.8,.5,[2.2,1.9]);kb(0,5.6,-88.6,.8,.8,.5,[2.2,2.2,1]);
  fl(0,6,-96.6,6.4,6.4);W.cyl(0,6,-96.6,.3,.4,.9,dk,{seg:12});const g=new THREE.Mesh(RB,km);g.scale.set(6.2,.35,.35);W.add(g,0,6.45,-96.6,false);W.tick.push(t=>g.rotation.y=t*1.7);W.kills.push({x:0,y:6.45,z:-96.6,hx:3.1,hy:.17,hz:.17,m:g,rot:1});
  W.plat(0,7,-102.6,2,.5,'blink',st);W.plat(2.2,8,-106.4,2,.5,'blink',st);W.plat(-1.2,9,-110,2,.5,'blink',st);
  fl(0,9,-119.5,18,13);W.spots.obbyp=[[0,9,-119]];W.portal(6,-117,2,-1.2,9);const lb=label('YOU DID IT. BYE.','#ffd21f',7);lb.position.set(0,14.4,-125);W.scene.add(lb);
  // the wall that is not there, and the black hole
  W.box(-5.4,9,-126.3,8,16,.7,dk,o);W.box(5.4,9,-126.3,8,16,.7,dk,o);W.box(0,12.6,-126.3,2.8,12.4,.7,dk,o);W.box(0,9,-126.3,2.8,3.6,.68,dk,{...o,solid:false});
  fl(0,9,-132,10,11.6);for(const s of[-1,1])W.box(s*5.2,8,-132,.6,10,12,dk,o);W.box(0,8,-138,11,10,.6,dk,o);
  const h=new THREE.Group(),bk=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:'#000',fog:false}));bk.scale.setScalar(1.1);h.add(bk);const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<900;i++){const a=Math.random()*6.28,r=52+Math.pow(Math.random(),1.7)*74;x.strokeStyle=`hsla(${18+Math.random()*30},100%,${75-(r-52)*.5}%,${.55*(1-(r-52)/76)})`;x.lineWidth=1+Math.random()*2;x.beginPath();x.arc(128,128,r,a,a+.3+Math.random());x.stroke()}
  const T1=new THREE.CanvasTexture(c);T1.colorSpace=THREE.SRGBColorSpace;const mk=()=>new THREE.Mesh(new THREE.PlaneGeometry(5.6,5.6),new THREE.MeshBasicMaterial({map:T1,transparent:true,blending:THREE.AdditiveBlending,side:2,depthWrite:false,fog:false,toneMapped:false}));const a=mk(),b=mk();a.rotation.x=-1.25;b.rotation.y=.1;b.scale.setScalar(.92);h.add(a,b);const gg=glow('#ff8a3a',9);gg.material.opacity=.5;h.add(gg);h.position.set(0,11,-134);W.scene.add(h);W.tick.push(t=>{a.rotation.z=t*1.6;b.rotation.z=-t*1.1});W.bh=[0,11,-134]};
/* 3. green room */
CFG[11]={R:6,g:'carpet',rk:'carpet',sky:['#1f8a44','#5fd07a','#0f4a22'],cl:0,sun:[.1,1,.1],sc:'#eaffea',si:.8,env:1,fog:.004,indoor:1,hc:'#a8f0b8',H:()=>0};
BUILD[11]=W=>{W.gm.color.set('#3fae5a');const g=mat('wallp',{color:'#4fd070'}),o={beh:false,sh:false};W.box(0,0,-6.2,13,5,.5,g,o);W.box(0,0,6.2,13,5,.5,g,o);W.box(-6.2,0,0,.5,5,13,g,o);W.box(6.2,0,0,.5,5,13,g,o);const c=new THREE.Mesh(new THREE.PlaneGeometry(13,13),flat('#2f9a4c'));c.rotation.x=1.57;c.position.y=5;W.scene.add(c);const l=new THREE.PointLight('#e8ffe0',50,18,1.4);l.position.set(0,4.2,0);W.scene.add(l);W.sun.castShadow=false;const b=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:'#fffff0'}));b.scale.setScalar(.25);b.position.set(0,4.8,0);W.scene.add(b);
  W.spawn=[0,0,3.6];W.spots.green=[[0,0,-2]];W.portal(4.2,2,0,-1.57,0)};
/* 4. kitchen: cupboards, cereal, fridge, wall numbers, table */
const _b6=BUILD[6];BUILD[6]=W=>{W.keep.push([66,-44,6]);_b6(W)};
/* 5. mountain: big igloo on flat ground */
const IG=[4,46],_h3=CFG[3].H;CFG[3].H=(x,z)=>{const d=Math.hypot(x-IG[0],z-IG[1]);return d>17?_h3(x,z):lerp(1.4,_h3(x,z),sst(9.5,17,d))};
TEX.igloo={c:['#9dc3dc','#e6f1fa','#ffffff'],h:(u,v)=>{const r=Math.floor(v*6),a=(u*10+(r%2)*.5)%1,b=(v*6)%1,e=Math.min(a*1.6,(1-a)*1.6,b,1-b);return e<.05?0:.6+.4*fbm(u*16,v*16,3,16)},n:2.2};
const _b3=BUILD[3];BUILD[3]=W=>{W.keep.push([IG[0],IG[1],11]);_b3(W);
  const[ix,iz]=IG,y=W.H(ix,iz),R=6.6,g=new THREE.SphereGeometry(R,60,26,0,6.2832,0,1.5708),p=g.attributes.position,I=[];for(let i=0;i<g.index.count;i+=3){let c=[0,0,0];for(let j=0;j<3;j++){const k=g.index.getX(i+j);c[0]+=p.getX(k)/3;c[1]+=p.getY(k)/3;c[2]+=p.getZ(k)/3}if(!(c[2]<0&&Math.abs(c[0])<1.45&&c[1]<2.7))I.push(g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))}g.setIndex(I);const m=mat('igloo',{side:THREE.DoubleSide,roughness:.6});W.add(new THREE.Mesh(g,m),ix,y,iz);
  const tn=new THREE.CylinderGeometry(1.7,1.7,2.6,20,1,true,Math.PI*0,Math.PI);tn.rotateZ(Math.PI/2);tn.rotateY(Math.PI/2);tn.rotateX(0);const tp=tn.attributes.position;let up=0;for(let i=0;i<tp.count;i++)up+=tp.getY(i);if(up<0)tn.scale(1,-1,1);tn.scale(1,1.6,1);tn.computeVertexNormals();W.add(new THREE.Mesh(tn,m),ix,y,iz-R-.6);for(const s of[-1,1])W.solid({x:ix+s*1.9,y:y+1,z:iz-R-.6,hx:.35,hy:2,hz:1.3});
  for(let i=0;i<30;i++){const a=i/30*6.283,x=Math.cos(a)*R,z=Math.sin(a)*R;if(z<0&&Math.abs(x)<2.1)continue;W.solid({c:1,x:ix+x*.99,y:y+2.4,z:iz+z*.99,r:.75,hy:2.9})}
  W.room=[ix,y,iz,R-.4];const L=new THREE.PointLight('#ffcf8a',45,15,1.4);L.position.set(ix,y+4.6,iz);W.scene.add(L);const gl=glow('#ffcf8a',3);gl.position.copy(L.position);W.scene.add(gl);
  const ic=mat('ice',{roughness:.12});W.box(ix,y,iz+.8,2.6,.9,1.3,ic,{beh:false});W.table=[ix,y+.9,iz+.8];const rug=new THREE.Mesh(new THREE.CircleGeometry(2.6,30),flat('#b8323a',{roughness:1}));rug.rotation.x=-1.57;W.add(rug,ix,y+.03,iz-1.4,false);
  // ice bear
  const q=new Parts(),w='#eaf2f8';q.add(SPH,w,[0,1.15,0],[.95,1.15,.8],[0,0,0],.95).add(SPH,'#d3e4f2',[0,1.05,.35],[.62,.8,.52],[0,0,0],.95);for(const s of[-1,1]){q.add(SPH,w,[s*.55,.3,.5],[.34,.3,.6],[0,s*.25,0],.95).add(SPH,'#9fb4c4',[s*.62,.32,1.08],[.18,.17,.06],[0,0,0],.7).add(SPH,w,[s*.92,1.35,.25],[.25,.62,.28],[.5,0,s*.35],.95).add(SPH,w,[s*1.02,.9,.62],.24,[0,0,0],.95)}for(let i=0;i<9;i++)q.add(new THREE.ConeGeometry(1,1,5),'#a9dcf2',[Math.sin(i*2.4)*.55,1.5+.12*(i%4),-.55-.1*(i%3)],[.12,.55,.12],[-.8,0,Math.sin(i*2.4)*-.6],.03,.1);
  const h=new Parts();h.add(SPH,w,[0,0,0],[.6,.54,.55],[0,0,0],.95).add(SPH,'#f8fbfd',[0,-.14,.45],[.3,.23,.32],[0,0,0],.95).add(SPH,'#14161c',[0,-.03,.75],[.12,.09,.08],[0,0,0],.12);for(const s of[-1,1])h.add(SPH,w,[s*.42,.45,-.05],[.18,.18,.1],[0,0,0],.95).add(SPH,'#c8d8e6',[s*.42,.45,.04],[.1,.1,.04],[0,0,0],.9).add(SPH,'#fff',[s*.22,.12,.46],.12,[0,0,0],.05).add(SPH,'#5fb8ff',[s*.21,.11,.54],.075,[0,0,0],.05).add(SPS,'#060608',[s*.2,.11,.6],.05,[0,0,0],.03);const jw=new Parts();jw.add(SPH,'#5a1620',[0,0,.1],[.22,.1,.26],[0,0,0],.4).add(SPH,'#e8627a',[0,.03,.2],[.13,.04,.16],[0,0,0],.3).add(SPH,'#f0f6fa',[0,-.05,.08],[.25,.09,.28],[0,0,0],.95);
  const B=new THREE.Group(),hd=new THREE.Group(),jm=new THREE.Mesh(jw.merge(),CreatureMat);hd.add(new THREE.Mesh(h.merge(),CreatureMat),jm);jm.position.set(0,-.26,.38);hd.position.y=2.45;B.add(new THREE.Mesh(q.merge(),CreatureMat),hd);B.rotation.y=Math.PI;W.add(B,ix,y,iz+3.5);W.solid({c:1,x:ix,y:y+1.2,z:iz+3.5,r:1,hy:1.4});W.bear={B,hd,jm};W.spots.quest=[[ix+2.6,y,iz+1]]};
const QP=11; // table station x
let QK=null,moonN=0;
function kitchenParts(W){ // called from the kitchen builder instead of the old closed counter
  const q=qs(),R=q.cup??(q.cup=Math.random()*10|0),cz=57,wh=flat('#7ea6a0',{roughness:.5}),dm=flat('#8fb6b0',{roughness:.45}),gd=flat('#d8b45a',{metalness:1,roughness:.2}),x0=(R-5)*11+5.5,o={beh:false};q.box??=Math.random()*3|0;
  const a=x0-5,b=x0+5;if(a>-55)W.box((a-55)/2,0,cz+2,a+55,14,20,wh,o);if(b<55)W.box((b+55)/2,0,cz+2,55-b,14,20,wh,o);W.box(x0,12.8,cz+2,10,1.2,20,wh,o);W.box(x0,0,cz+9,10,13,6,wh,o);W.box(0,14,cz+1,112,1.4,23,mat('concrete',{color:'#fff',roughness:.2}),{beh:false,s:14});
  for(let i=0;i<10;i++){const x=(i-5)*11+5.5,g=new THREE.Group(),d=new THREE.Mesh(boxG(10,11.5,.5),dm),k=new THREE.Mesh(cylG(.3,.3,2),gd);d.position.set(5,5.75,0);k.position.set(8.6,6,-.6);g.add(d,k);W.add(g,x-5,1.5*(i!==R)+.3*(i===R),cz-8.2);
    let s;if(i===R)s=W.solid({x,y:6,z:cz-8.2,hx:5,hy:6.5,hz:.3});W.lateActs.push([x,0,cz-9.5,4.2,()=>g.open?null:'Open',()=>{if(i===R){g.open=1;s.en=false;Snd.n(0,.7,.3,300,2);toast('it opens!!','#6dff8a',1500,1);W.tick.push((t,dt)=>g.rotation.y=lerp(g.rotation.y,2.1,Math.min(1,dt*3)));W.behindDoor=1}else{Snd.no();toast(pick(['locked','nope','painted on. LOL','it is a wall','stuck. forever']),'#fff',1000,1)}}])}
  const gl=glow('#ffe0a0',6);gl.position.set(x0,7,cz-1);W.scene.add(gl);
  W.lateActs.push(['knife',x0,.3,cz+1.5]);
}
function kitchenLive(){ // items and table, once the world exists
  const q=qs(),A=W.scene;for(const l of W.lateActs){if(l[0]==='knife'){if(!q.knife&&!qDone()){const m=put('knife',1.8,l[1],l[2]+.1,l[3],.5),gg=glow('#fff',3);m.rotation.z=.2;gg.position.set(l[1],l[2]+1.4,l[3]);A.add(gg);act(l[1],0,l[3],2.6,()=>q.knife?null:'Take knife',()=>{A.remove(m,gg);give('knife','a knife')},1)}}else act(...l)}
  if(!q.pan&&!qDone()){const m=put('pan',3,65.8,.1,-45,.3);act(65.8,0,-45,3.6,()=>q.pan?null:'Take pan',()=>{A.remove(m);give('pan','a whole frying pan')},1)}
  W.cereal.forEach(([x,z],i)=>{let n=0;act(x,0,z,4.4,()=>q.board||qDone()?null:'Shake box',()=>{n++;Snd.n(0,.2,.4,3000,.8);puff(x,8,z,['#e8a84a','#d8843a'],26,5);const h=W.boxM[i];h.rotation.z=Math.sin(n*2)*.09;if(i!==q.box){if(n%3===0)toast(pick(['just cereal','crunchy. empty.','a plastic toy. no.']),'#fff',1200,1)}else if(n===2)toast('something is in there...','#ffd21f',1200,1);else if(n>=4){n=-99;give('board','a cutting board')}})});
  if(qDone())return;
  // table station
  const Y=17,Z=-19,S=QK={ph:0,ms:{},g:null,grip:0};const hob=new THREE.Group(),st=flat('#c9ced4',{metalness:.9,roughness:.22});const a=(g,m,x,y,z,s=[1,1,1],rx=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.x=rx;o.castShadow=o.receiveShadow=true;hob.add(o);return o};a(RB,st,0,.5,0,[3.6,1,3.2]);S.coil=a(new THREE.TorusGeometry(.75,.1,8,30),new THREE.MeshStandardMaterial({color:'#2a1a18',emissive:'#ff3a10',emissiveIntensity:0}),0,1.03,-.2,[1,1,1],1.57);for(const s of[-1,1])a(CYL,flat('#1c1d22'),s*.9,.5,1.62,[.34,.16,.34],1.57);hob.position.set(QP+4,Y,Z);A.add(hob);W.solid({x:QP+4,y:Y+.5,z:Z,hx:1.8,hy:.5,hz:1.6});
  const need=()=>['goose','pan','knife','board'].filter(k=>!q[k]);
  S.a=act(QP,Y,Z+1.6,4.6,()=>[ 'Place everything',S.loose?null:'HOLD TIGHT!','Chop!','Put in the pan','Set the stove',null,'Take the meat'][S.ph],()=>{
    if(S.ph===0){const m=need();if(m.length){Snd.no();toast('you need: '+m.join(', '),'#ff5a4a',2200,1);return}S.ms.board=put('board',2.4,QP,Y,Z,0);S.ms.knife=put('knife',1.3,QP-2,Y+.1,Z,0);S.ms.knife.rotation.x=1.5;S.ms.pan=put('pan',2.1,QP+4,Y+.98,Z-.2,.5);S.ph=1;S.grip=.45;S.loose=0;inv();heldL.add(itemMesh('goose',.62));toast('HOLD THE GOOSE! TAP TAP TAP','#ffd21f',2000,1);Snd.honk()}
    else if(S.ph===1){S.grip+=.085;Snd.tick();if(S.grip>=1){S.ph=2;S.n=0;heldL.clear();S.g=put('goose',1.5,QP,Y+.25,Z,1.57);S.g.rotation.z=1.4;S.g.position.y+=.35;toast('it is on the board!','#6dff8a',1400,1)}}
    else if(S.ph===2){S.n++;S.ms.knife.position.set(QP,Y+1.6,Z+.2);S.ms.knife.rotation.set(2.2,0,0);S.kn=.16;Snd.n(0,.07,.5,1500);puff(QP,Y+.8,Z,'#fff',16,4);if(S.n<6)Snd.honk();else{A.remove(S.g);S.ms.raw=put('raw',2.3,QP,Y+.28,Z);puff(QP,Y+1,Z,'#fff',60,7);S.ph=3;S.ms.knife.position.set(QP-2,Y+.1,Z);S.ms.knife.rotation.set(1.5,0,0);S.kn=0;Snd.pop()}}
    else if(S.ph===3){S.ms.raw.position.set(QP+4,Y+1.2,Z-.2);S.ms.raw.scale.setScalar(1.7);S.ph=4;Snd.pop()}
    else if(S.ph===4){$('#stove').hidden=false}
    else if(S.ph===6){A.remove(S.ms.meat,S.ms.pan,S.ms.board,S.ms.knife);S.ph=9;S.a.r=0;lose('goose','pan','knife','board');give('meat','fried goose')}});
}
let heat=0,tme=0;function dial(){$('#hV').textContent=heat;$('#tV').textContent=tme}
function cook(){$('#stove').hidden=true;const S=QK;if(!S||S.ph!==4)return;if(heat===6&&tme===2){S.ph=5;S.t=0;toast('PERFECT','#6dff8a',1400,1);Snd.find(3)}else{puff(QP+4,18.6,-19.2,['#222','#555','#ff6a14'],70,7);Snd.boing();fooled(heat>6?'TOO HOT. it exploded':heat<6?'still raw. yuck':tme>2?'charcoal. try again':'too fast. try again');P.vy=8;P.gr=false}}
/* every frame */
function quest(dt){const q=qs();acts();if($('#stove').hidden===false&&(!QK||QK.ph!==4||cur!==QK.a))$('#stove').hidden=true;
  if(W.w===2&&W.hole&&P.gr&&!P.sink&&Math.abs(P.x-W.hole[0])<1&&Math.abs(P.z-W.hole[2])<.62&&Math.abs(P.y-W.hole[1])<.45){P.sink=.75;P.kx=P.kz=P.vx=P.vz=0;P.y-=.6;P.gr=false;Snd.t(700,0,.9,'sine',.3,90);toast('AAAAAAAA','#ffd21f',1400,1)}
  if(P.sink>0){P.sink-=dt;if(P.sink<=0){P.sink=0;go(10);return}}
  if(W.kills&&!P.dead)for(const k of W.kills){let x=P.x-k.x,z=P.z-k.z;if(k.rot){const a=k.m.rotation.y,c=Math.cos(a),s=Math.sin(a),u=x*c-z*s;z=x*s+z*c;x=u}if(Math.abs(x)<k.hx+.22&&Math.abs(z)<k.hz+.22&&P.y<k.y+k.hy-.04&&P.y+1.55>k.y-k.hy){puff(P.x,P.y+1,P.z,['#ff2413','#ffb09a'],40,7);Snd.no();respawn(pick(['do not touch the red','red = dead','ouch','LOL. red.','that one was easy too']));return}}
  if(W.bh){const b=W.bh,d=Math.hypot(P.x-b[0],P.z-b[2]);if(d<7&&P.z<-126.5){const k=(7.5-d)*dt*1.6;P.x+=(b[0]-P.x)/d*k;P.z+=(b[2]-P.z)/d*k;if(Math.random()<.4)puff(P.x,P.y+1,P.z,'#ff9a4a',1,3);if(d<1.7){Snd.t(900,0,1.2,'sawtooth',.2,40);go(11);return}}}
  if(W.w===7)skyGoose(dt);
  const S=W.w===6?QK:null;if(S&&S.ph){if(S.kn>0&&(S.kn-=dt)>0)S.ms.knife.position.y-=dt*7;if(S.ph===2&&S.g)S.g.rotation.x=Math.sin(T*22)*.13;
    if(S.ph===1&&!S.loose){S.grip-=dt*.17;bar(S.grip);heldL.rotation.z=Math.sin(T*30)*.2;if(Math.hypot(P.x-QP,P.z+19)>9)S.grip-=dt;if(S.grip<=0){S.loose=1;heldL.clear();S.g=put('goose',.9,P.x,17,P.z);S.d=Math.random()*6;S.lt=1;toast('IT ESCAPED!!! CATCH IT','#ff5a4a',2000,1);Snd.honk();if(P.y<16)S.g.position.set(QP,17,-24)}}
    if(S.loose){const g=S.g.position;S.lt-=dt;let a=Math.atan2(g.x-P.x,g.z-P.z);const m=3.5;if(g.x<-20+m||g.x>20-m||g.z<-37+m||g.z>-15-m)a=Math.atan2(-g.x*.6+Math.sin(T)*8,-26-g.z+Math.cos(T*1.3)*8);let df=((a-S.d+Math.PI*3)%6.2832)-Math.PI;S.d+=df*Math.min(1,dt*5);g.x=clamp(g.x+Math.sin(S.d)*6.1*dt,-20,20);g.z=clamp(g.z+Math.cos(S.d)*6.1*dt,-37,-15);S.g.rotation.y=S.d;S.g.rotation.z=Math.sin(T*18)*.12;if(S.lt<0&&near(g.x,17,g.z,1.3)){S.loose=0;W.scene.remove(S.g);S.grip=.5;heldL.add(itemMesh('goose',.62));toast('got it! hold it tighter','#6dff8a',1500,1);Snd.pop()}}
    if(S.ph===5){S.t+=dt;S.coil.material.emissiveIntensity=2.5;bar(S.t/10);if(Math.random()<.5)puff(QP+4,18.4,-19.2,['#ffe0b0','#fff'],1,3);if((S.sz=(S.sz||0)-dt)<0){S.sz=.12;Snd.n(0,.14,.12,5200,.6)}if(S.t>=10){S.ph=6;S.coil.material.emissiveIntensity=0;W.scene.remove(S.ms.raw);S.ms.meat=put('meat',1.9,QP+4,18.25,-19.2);toast('DING! fried goose','#ffd21f',1800,1);Snd.find(2)}}}
  if(W.w===3)snow(dt)}
function goosed(o,dd){moonN++;o.cd=2.2;const p=o.p;Snd.boing();Snd.honk();P.vy=6.5;P.gr=false;P.kx=(P.x-p[0])/dd*9;P.kz=(P.z-p[2])/dd*9;sv.fooled++;toast('GOOSED '+moonN+'/9','#ff5a4a',1500);Snd.say('goosed');if(moonN>=9&&!qHas('goose')&&!qHas('meat')&&!qHas('dome')&&!qHas('ice')&&!qDone()){o.fly=.001;toast('GOOSED 9/9... it is LEAVING','#ffd21f',2600,1)}else if(moonN>=9)moonN=0}
let MG=null;function skyGoose(dt){const o=D.find(o=>o.k==='goose');if(!o||!o.fly)return;o.fly+=dt;const g=o.g,t=o.fly;if(t<2.6){g.position.y=o.p[1]+Math.pow(t/2.6,2)*75;g.rotation.y+=dt*14;if(Math.random()<.5)puff(g.position.x,g.position.y,g.position.z,'#fff',2,2);return}
  if(!MG){let q=[...o.p];for(let i=0;i<80;i++){const a=Math.random()*6.28,r=10+Math.random()*7,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(W.ok(x,z,.7)&&!W.inSolid(x,W.H(x,z)+.3,z,1.5)){q=[x,W.H(x,z),z];break}}const r=new THREE.Mesh(new THREE.RingGeometry(1.5,1.9,40),new THREE.MeshBasicMaterial({color:'#ff3a2a',side:2,transparent:true,fog:false,toneMapped:false}));r.rotation.x=-1.57;r.position.set(q[0],q[1]+.35,q[2]);const b=glow('#ff3a2a',8);b.position.set(q[0],q[1]+1,q[2]);W.scene.add(r,b);MG={q,r,b};o.p=[...q];toast('IT IS COMING DOWN! CATCH IT','#ffd21f',2400,1)}
  const k=clamp((t-2.6)/6.5,0,1.3),q=MG.q,y=q[1]+Math.max(0,60*(1-k));g.position.set(q[0]+Math.sin(T*3)*.3,y,q[2]);g.rotation.y+=dt*9;MG.r.scale.setScalar(1+.12*Math.sin(T*12));if((MG.h=(MG.h||0)-dt)<0){MG.h=.5;Snd.t(900-k*500,0,.3,'sawtooth',.08,700-k*500)}
  const end=()=>{W.scene.remove(MG.r,MG.b);MG=null;o.fly=0;o.cd=2.5};if(Math.hypot(P.x-g.position.x,P.z-g.position.z)<1.9&&y-P.y<2.7&&y-P.y>-2){end();moonN=0;W.scene.remove(g);D.splice(D.indexOf(o),1);give('goose','A WHOLE GOOSE')}else if(k>1.12){end();moonN=6;toast('MISSED! 3 more goosings','#ff5a4a',2200,1);Snd.sad()}}
let SN=null;function snowLive(){const q=qs(),[x,y,z]=W.dome,t=W.table;SN={};const ref=()=>{if(SN.m)W.scene.remove(SN.m);SN.m=null;if(q.dome)SN.m=put(q.fz?(q.fz<Date.now()?'ice':'spiked'):'meat',1.3,x,y,z);SN.fr=q.fz&&q.fz<Date.now()};SN.ref=ref;ref();if(qDone())return;
  act(x,y,z,2.6,()=>q.dome?(q.fz?(q.fz<Date.now()?'Take it':null):'Hit with cactus'):q.meat?'Place meat':null,()=>{
    if(!q.dome){delete q.meat;q.dome=1;q.hit=0;save();inv();ref();Snd.pop();toast('now hold the cactus and HIT IT','#ffd21f',2200,1)}
    else if(!q.fz){if(!q.cactus){Snd.no();toast('you need the tiny cactus','#ff5a4a',1800,1);return}if(sel!=='cactus'){Snd.no();toast('hold the cactus first! tap it','#ff5a4a',1800,1);return}q.hit++;SN.w=.2;Snd.n(0,.06,.5,900);puff(x,y+.6,z,'#4faa48',10,4);if(q.hit>=10){q.fz=Date.now()+180000;lose('cactus');ref();toast('so spiky. now wait 3 minutes','#6dff8a',2600,1);Snd.find(2)}else if(q.hit===5)toast('more spikes!','#fff',1000,1)}
    else{delete q.dome;delete q.fz;delete q.hit;ref();give('ice','a frozen spiky goose')}});
  act(t[0],t[1]-.9,t[2]-.6,3,()=>q.ice&&!SN.e?'Put on the table':null,()=>{SN.e=.001;lose('ice');q.ate=1;save();SN.f=put('ice',1.1,t[0],t[1],t[2]);toast('the bear is looking at it...','#bfe6ff',2000,1)});
  if(q.ate){q.ice=1;delete q.ate;save();inv()}}
function snow(dt){const q=qs();if(!SN)return;if(SN.w>0){SN.w-=dt;kid.userData.ra.rotation.x=-2.2+Math.sin(SN.w*30)}
  if(q.fz){if(!SN.fr&&q.fz<Date.now()){SN.ref();Snd.find(4);puff(...W.dome,['#bfe6ff','#fff'],60,6);toast('IT FROZE!!','#bfe6ff',2600,1)}else if(!SN.fr&&Math.hypot(P.x-W.dome[0],P.z-W.dome[2])<6)bar(1-(q.fz-Date.now())/180000)}
  const b=W.bear;b.hd.position.y=2.45+Math.sin(T*1.5)*.03;if(!SN.e){const d=Math.hypot(P.x-b.B.position.x,P.z-b.B.position.z);b.hd.rotation.y=d<9?clamp(((Math.atan2(P.x-b.B.position.x,P.z-b.B.position.z)-Math.PI+Math.PI*3)%6.2832)-Math.PI,-.8,.8):0;return}
  SN.e+=dt;const t=SN.e;b.hd.rotation.y=0;if(t<5){b.hd.rotation.x=lerp(b.hd.rotation.x,.55,dt*2);b.B.rotation.x=lerp(b.B.rotation.x,.12,dt);b.jm.position.y=-.26-Math.max(0,t-3.4)*.12;if(t>4.4&&SN.f){const k=(t-4.4)/.6,s=W.table;SN.f.position.set(s[0],lerp(s[1],s[1]+1.3,k),lerp(s[2],b.B.position.z-1,k));SN.f.scale.setScalar(1.1*(1-k*.7))}}
  else if(!SN.g){SN.g=1;W.scene.remove(SN.f);b.jm.position.y=-.26;Snd.n(0,.3,.6,260,.6);Snd.fart();toast('GULP. HE LOVES IT!','#6dff8a',1800,1);puff(b.B.position.x,b.B.position.y+2.5,b.B.position.z-1,['#bfe6ff','#fff','#ff5f8a'],70,7)}
  if(t>5){b.B.position.y=W.room[1]+Math.abs(Math.sin(t*7))*.5*(t<9);b.hd.rotation.x=lerp(b.hd.rotation.x,-.2,dt*4);b.B.rotation.x=0}
  if(t>6.6&&SN.g===1){SN.g=2;delete q.ate;save();const e=E.find(e=>e.d.how==='quest');if(e){e.m.visible=true;e.act=true;catchIt(e);SN.f=null}}if(t>10)SN.e=0}
// called after a world has been built and filled
function questLive(){QK=null;SN=null;MG=null;moonN=0;P.sink=0;$('#stove').hidden=true;W.acts=W.acts||[];const q=qs();
  if(W.w===11&&!q.cactus&&!q.dome&&!q.ice&&!qDone()){const m=put('cactus',.4,-5.6,0,-5.6);act(-5.5,0,-5.5,1.9,()=>q.cactus?null:'Take tiny cactus',()=>{W.scene.remove(m);give('cactus','a tiny cactus')},1)}
  if(W.w===6)kitchenLive();if(W.w===3)snowLive();inv()}
