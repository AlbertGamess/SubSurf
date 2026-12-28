// The goose quest: pyramid hole -> crypt obby -> black hole -> green room -> moon goose -> kitchen.
BR.push({id:230,w:2,i:23,n:'Pharacrabbo Killbricko',h:'crab',b:'pyramid',r:4,how:'crypt'},{id:231,w:2,i:24,n:'Greenroomo Prickolo',h:'turtle',b:'cactus',r:5,how:'green'},{id:232,w:6,i:23,n:'Goosissimo Panissimo',h:'goose',b:'pan',r:7,how:'goosequest'});
HINT.crypt='One step near the top of the big pyramid is not real. Fall in. Survive.';HINT.green='At the end of the crypt, one wall is a lie. Then jump into the dark.';HINT.last='Find all the others first. Then look behind where you started.';
Object.defineProperty(HINT,'goosequest',{get(){const v=sv.inv,q=sv.q;if(!v.cactus&&!q.placed)return'Go to the desert. Under the pyramid there is a green room. Look in the corner.';if(!v.goose&&!q.placed)return'Go to the Moon. Get goosed 9 times. Then catch the goose when it falls.';if(!q.placed&&!(v.pan&&v.knife&&v.board)){const m=[];if(!v.pan)m.push('a frying pan behind the fridge');if(!v.knife)m.push('a knife in the only cupboard that opens');if(!v.board)m.push('a cutting board in a cereal box');return"In Grandma's Kitchen, find "+m.join(', ')+'.'}return'Climb the big table in the kitchen. Put everything down. Hold that goose!'}});
FURC.goose='#fafaf6';
BODY.pan=p=>{p.add(CYL,'#24272c',[0,.5,0],[.5,.12,.5],[Math.PI/2,0,0],.35,.8).add(TOR,'#34383f',[0,.5,.05],[.47,.47,.14],[0,0,0],.3,.9).add(RB,'#1a1410',[.72,.62,0],[.62,.11,.09],[0,0,.25],.5);for(const[x,y]of[[-.16,.6],[.14,.36],[.17,.67],[-.15,.32]])p.add(CYL,'#4f9a44',[x,y,.09],[.11,.05,.11],[Math.PI/2,0,0],.4).add(CYL,'#b9dc8a',[x,y,.1],[.085,.05,.085],[Math.PI/2,0,0],.4);return[.96,.12,.5]};
const gooseGeo=()=>GOOSE_PARTS().merge();
const ITEM={
  cactus:()=>{const p=new Parts();BODY.cactus(p);return p.add(CYL,'#b0582c',[0,.02,0],[.36,.3,.36],[0,0,0],.7)},
  goose:()=>GOOSE_PARTS(),
  pan:()=>{const p=new Parts();return p.add(CYL,'#1d1f23',[0,.5,0],[.5,.05,.5],[Math.PI/2,0,0],.3,.8).add(TOR,'#3b3f46',[0,.5,.06],[.5,.5,.13],[0,0,0],.3,.9).add(RB,'#3a2415',[0,1.35,.04],[.13,.85,.09],[0,0,0],.5).add(CYL,'#c9ced4',[0,1.7,.04],[.03,.1,.03],[Math.PI/2,0,0],.2,1)},
  knife:()=>{const p=new Parts();return p.add(RB,'#1b1c20',[0,.25,0],[.15,.52,.1],[0,0,0],.4).add(BOX,'#dfe4ea',[.03,.98,0],[.24,.95,.025],[0,0,0],.12,1).add(BOX,'#dfe4ea',[-.02,1.42,0],[.2,.2,.024],[0,0,.75],.12,1).add(SPS,'#c9ced4',[0,.14,.05],.025,[0,0,0],.2,1).add(SPS,'#c9ced4',[0,.36,.05],.025,[0,0,0],.2,1)},
  board:()=>{const p=new Parts();return p.add(RB,'#c68f55',[0,.6,0],[.85,1.15,.1],[0,0,0],.6).add(RB,'#c68f55',[0,1.25,0],[.22,.3,.09],[0,0,0],.6).add(CYL,'#6d431f',[0,1.3,.02],[.05,.1,.05],[Math.PI/2,0,0],.6).add(BOX,'#a87440',[.15,.6,.051],[.02,1,.005]).add(BOX,'#a87440',[-.2,.6,.051],[.02,1,.005])}};
const iG={};const itemGeo=k=>{if(!iG[k]){const g=iG[k]=ITEM[k]().merge();g.computeBoundingBox();g.userData.h=g.boundingBox.max.y}return iG[k]};
const itemMesh=(k,s=1)=>{const m=new THREE.Mesh(itemGeo(k),CreatureMat),g=new THREE.Group();m.castShadow=true;g.add(m);g.scale.setScalar(s);return g};

/* ---------- desert: hidden hole, crypt, black hole, green room ---------- */
const killM=()=>mat('basalt',{color:'#ff5a40',emissive:'#ff1606',emissiveIntensity:.95,roughness:.35});
const CX=300,CY=20,GZ=300;
{const old=BUILD[2];BUILD[2]=W=>{old(W);W.hole=[34.9,11.65,-31.05];W.kills=[];W.acts=[];
  const st=mat('sandstone',{color:'#c9a888'}),km=killM(),kb=(x,y,z,w,h,d,mv)=>{const m=new THREE.Mesh(boxG(w,h,d,2.5),km);m.position.set(CX+x,y,z);W.scene.add(m);const k={x:CX+x,y,z,hx:w/2,hy:h/2,hz:d/2};W.kills.push(k);if(mv)W.tick.push(t=>{const o=mv(t);k.x=CX+x+(o[0]||0);k.y=y+(o[1]||0);k.z=z+(o[2]||0);m.position.set(k.x,k.y,k.z)})};
  let x=0,y=CY,z=0,half=4;const path=W.path=[];
  const S=(dx,up,gap,w,ty='solid',d=w)=>{x=dx;y+=up;z-=half+gap+d/2;half=d/2;if(d===w)W.plat(CX+x,y,z,w,.5,ty,st,0);else W.box(CX+x,y-.5,z,w,.5,d,st,{beh:false});path.push([CX+x,y,z,w/2,d/2,ty]);return z};
  W.box(CX,CY-.6,0,8,.6,8,st,{beh:false});path.push([CX,CY,0,4,4,'start']);
  S(-1,.3,3,2.4);S(1.5,.6,3.2,2.2);let c=S(0,.4,3,2.6,'solid',18);for(let i=0;i<4;i++)kb(0,y+.4,c+6.6-i*4.4,2.6,.8,.4);
  for(let i=0;i<3;i++){c=S([-1.5,1.2,-.5][i],.5,3.3,2);kb(x,y+1,c,1.2,2,1.2,t=>[Math.sin(t*1.7+i*2)*3.4])}
  S(2,.4,3.4,1.9,'fade');S(-.5,.5,3.6,1.9,'fade');S(-2.4,.5,3.6,1.9,'fade');
  c=S(0,.3,3.2,6);W.half=[CX,y,c];{const f=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.8),flat('#4fdc6a',{side:2})),q=new THREE.Mesh(cylG(.06,.06,2.6,8),flat('#4a3a44'));W.add(q,CX+2.4,y+1.3,c-2);W.add(f,CX+3,y+2.2,c-2)}
  c=S(0,.3,3.2,6,'solid',17);for(let i=0;i<4;i++)kb(i%2?-1.05:1.05,y+2.6,c+5.6-i*3.8,3.9,5.2,.5);kb(0,y+.8,c-7.6,1.2,1.6,.8,t=>[Math.sin(t*1.9)*2.6]);
  for(let i=0;i<4;i++){c=S([1.4,-1,1,-1.2][i],.35,3,1.2);kb(x,y+4.2,c,3,.4,3)}
  S(0,.5,3.4,1.9,'blink');S(1.4,.5,3.2,3.2,'spin');S(0,.4,3,2,'move');S(-1.4,.6,3.4,1.5);c=S(0,.5,3.6,2);kb(0,y+.55,c+.0,.5,1.1,2.2,t=>[Math.sin(t*2.2)*1.6]);
  c=S(0,.4,3.6,10);const ye=y,zE=c-5;W.spots.crypt=[[CX,y,c-1.6]];{const g=glow('#ff4f8f',7);g.material.opacity=.35;g.position.set(CX,y+1.6,c-1.6);W.scene.add(g)}
  // shell. the middle of the end wall has no collision
  const L=5-zE,ty=CY+22,o={beh:false,sh:false,s:5};W.box(CX-8.5,CY-9,5-L/2,1,31,L,st,o);W.box(CX+8.5,CY-9,5-L/2,1,31,L,st,o);W.box(CX,CY-9,5.5,18,31,1,st,o);W.box(CX,ty,5-L/2,18,1,L+2,st,o);
  W.box(CX-4.9,CY-9,zE-.5,6.8,31,1,st,o);W.box(CX+4.9,CY-9,zE-.5,6.8,31,1,st,o);W.box(CX,CY-9,zE-.5,3,ye-CY+9,1,st,o);W.box(CX,ye+4,zE-.5,3,CY+22-ye-4,1,st,o);W.box(CX,ye,zE-.5,3,4,1,st,{...o,solid:false});
  const lv=new THREE.Mesh(new THREE.PlaneGeometry(17,L).rotateX(-Math.PI/2),lavaM(new THREE.Color('#5a1c06')));lv.position.set(CX,CY-5,5-L/2);W.scene.add(lv);W.cryptLava=CY-4.9;
  for(let q=0;q>zE;q-=13)for(const s of[-1,1]){const t=new THREE.Mesh(cylG(.12,.08,1.1,8),mat('bark'));const yy=lerp(CY,ye,q/zE)+2.6;t.position.set(CX+s*7.7,yy,q);t.rotation.z=s*.35;W.scene.add(t);const g=glow('#ff9a3a',3.2);g.position.set(CX+s*7.45,yy+.8,q);W.scene.add(g);W.tick.push(t=>{const k=3+Math.sin(t*11+q)*.25+Math.sin(t*17+q*2)*.2;g.scale.set(k,k,1)})}
  // dark chamber with the black hole
  const dk=mat('basalt',{color:'#8078a0'}),bz=zE-7;W.box(CX,ye-.6,bz,12,.6,12,dk,o);W.box(CX-6.5,ye-.6,bz,1,12,12,dk,o);W.box(CX+6.5,ye-.6,bz,1,12,12,dk,o);W.box(CX,ye-.6,bz-6.5,14,12,1,dk,o);W.box(CX,ye+11,bz,14,1,14,dk,o);
  const bh=new THREE.Group(),ball=new THREE.Mesh(new THREE.SphereGeometry(1.25,32,24),new THREE.MeshBasicMaterial({color:'#000',fog:false})),disk=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:TIME},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uT;varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x);float s=.55+.45*sin(a*3.+r*26.-uT*-5.)*sin(a*5.-r*14.+uT*7.);float k=smoothstep(.29,.34,r)*pow(max(0.,1.-r),1.6)*2.6;vec3 c=mix(vec3(1.,.85,.55),vec3(.75,.2,1.),smoothstep(.3,.8,r));gl_FragColor=vec4(c*k*s*(1.3+u.x*.7),1.);}`}));disk.rotation.x=-1.2;const ring=new THREE.Mesh(new THREE.TorusGeometry(1.36,.05,10,60),new THREE.MeshBasicMaterial({color:'#ffe2b0',toneMapped:false,fog:false}));bh.add(ball,disk,ring);bh.position.set(CX,ye+2,bz-2);W.scene.add(bh);W.tick.push(()=>ring.quaternion.copy(cam.quaternion));W.bh=[CX,ye+2,bz-2];
  // green room
  const gw=mat('concrete',{color:'#4fd060'}),gf=mat('carpet',{color:'#6ad07a'}),r=4.5;W.box(CX,CY-.6,GZ,10,.6,10,gf,o);W.box(CX,CY+6,GZ,10,.6,10,gw,o);W.box(CX-r-.5,CY,GZ,1,6,10,gw,o);W.box(CX+r+.5,CY,GZ,1,6,10,gw,o);W.box(CX,CY,GZ-r-.5,10,6,1,gw,o);W.box(CX,CY,GZ+r+.5,10,6,1,gw,o);W.spots.green=[[CX+1.6,CY,GZ-2.2]];W.portal(CX-2,GZ+3.6,0,Math.PI,CY);
  const lp=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1),new THREE.MeshBasicMaterial({color:'#f4fff0',toneMapped:false}));lp.rotation.x=Math.PI/2;lp.position.set(CX,CY+5.98,GZ);W.scene.add(lp);
  if(!sv.inv.cactus&&!sv.q.placed&&!sv.f[232]){const m=itemMesh('cactus',.26),p=[CX-4.15,CY,GZ-4.15];m.position.set(...p);W.scene.add(m);W.acts.push({p,r:2.2,t:'Grab',f(a){W.scene.remove(m);Q.drop(a);Q.give('cactus','a tiny cactus. of course.')}})}
  W.pl=new THREE.PointLight('#ffc890',0,26,1.5);W.scene.add(W.pl);W.tick.push((t,d,p)=>{W.pl.intensity=W.zone?(W.zone==='green'?18:34):0;W.pl.color.set(W.zone==='green'?'#e8ffe0':'#ffb878');W.pl.position.set(p.x,p.y+3,p.z+1);W.sun.intensity=W.zone?0:W.C.si})}}

/* ---------- kitchen: pan, knife, cereal, table ---------- */
const TB=[1,17,-22];
{const old=BUILD[6];BUILD[6]=W=>{old(W);W.acts=[];W.spots.goosequest=[[TB[0],TB[1],TB[2]+1.6]];const v=sv.inv,q=sv.q;if(sv.f[232])return;
  if(!v.pan&&!q.placed){const m=itemMesh('pan',3.2);const p=[65.2,0,-44];m.position.set(66.6,.1,-44);m.rotation.set(0,-Math.PI/2,0);m.children[0].rotation.x=-.12;W.scene.add(m);W.acts.push({p,r:3.4,t:'Grab',f(a){W.scene.remove(m);Q.drop(a);Q.give('pan','a whole frying pan')}})}
  if(!v.knife&&!q.placed){const m=itemMesh('knife',2.4),p=[W.cup[0],1.5,W.cup[1]+5];m.position.set(p[0],p[1]+.15,p[2]+1.6);m.rotation.set(-.35,0,.2);W.scene.add(m);const g=glow('#fff',5);g.material.opacity=.3;g.position.set(p[0],3.4,p[2]);W.scene.add(g);W.acts.push({p,r:3.4,t:'Grab',f(a){W.scene.remove(m,g);Q.drop(a);Q.give('knife','careful. pointy.')}})}
  W.cereal.forEach((c,i)=>W.acts.push({p:[c.x,0,c.z],r:4,t:'Open',f(a){Q.drop(a);c.sh=1;for(let k=0;k<4;k++)setTimeout(()=>{puff(c.x,7.6,c.z,['#e8b25a','#d8923a','#fff0c8'],30,8);Snd.n(0,.12,.3,3000)},k*130);if(i===q.cer&&!sv.inv.board&&!sv.q.placed)setTimeout(()=>Q.give('board','a cutting board?? in CEREAL?'),650);else setTimeout(()=>{fooled('just cereal');if(Math.hypot(P.x-c.x,P.z-c.z)<6)launch(15,8)},450)}}));W.tick.push((t,d)=>W.cereal.forEach(c=>{if(c.sh>0){c.sh-=d;c.o.rotation.z=c.sh>0?Math.sin(t*55)*.07*c.sh:0}}));
  const ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,.08,8,44),flat('#ff3a24',{emissive:'#ff2a10',emissiveIntensity:1}));ring.rotation.x=Math.PI/2;ring.position.set(TB[0],TB[1]+.08,TB[2]);W.scene.add(ring);W.props={};if(q.placed)for(const k of['board','knife','pan'].slice(0,q.placed))Q.prop(W,k);
  W.acts.push({p:TB,r:3.6,t:()=>q.placed<3?'Place':'Hold goose',ok:()=>!Q.hold&&!Q.cook&&!sv.f[232],f(){const v=sv.inv;
    if(q.placed<3){const miss=['cactus','goose','board','knife','pan'].filter((k,i)=>!v[k]&&i>=(q.placed?2+q.placed:0));if(miss.length){Snd.no();toast('you still need: '+miss.join(', '),'#ff5a4a',2600,1);return}const k=['board','knife','pan'][q.placed||0];q.placed=(q.placed||0)+1;delete v[k];Q.prop(W,k);Snd.land();Snd.t(300+q.placed*120,0,.2,'triangle',.2);puff(TB[0],TB[1]+.5,TB[2],'#fff',16,3);Q.inv();save();if(q.placed===3)toast('now HOLD THAT GOOSE','#ffd21f',2200,1)}
    else if(v.goose)Q.grip();else{Snd.no();toast('where is your goose?','#ff5a4a',1600,1)}}});
  if(q.placed&&!v.goose)Q.loose(W)}}

const Q={hold:null,cook:null,
  give(k,m){sv.inv[k]=1;save();this.inv();Snd.find(3);puff(P.x,P.y+1.4,P.z,['#ffd21f','#fff'],26,5);toast(m,'#ffd21f',2200,1)},
  drop(a){const i=W.acts.indexOf(a);if(i>=0)W.acts.splice(i,1)},
  inv(){const e=$('#inv');e.replaceChildren();for(const k of Object.keys(ITEM))if(sv.inv[k]){const d=document.createElement('div');d.append(cloneC(thumbG('it_'+k,()=>itemGeo(k),110)));d.title=k;e.append(d)}
    if(!this.hand){this.hand={};const h=this.hand,u=kid.userData;h.cactus=itemMesh('cactus',.24);h.cactus.position.set(0,-.42,.1);u.ra.add(h.cactus);h.goose=itemMesh('goose',.55);h.goose.position.set(-.05,.72,.34);h.goose.rotation.y=-1.2;h.pan=itemMesh('pan',.5);h.pan.position.set(.05,.62,-.42);h.pan.rotation.z=.5;h.board=itemMesh('board',.42);h.board.position.set(-.1,.66,-.38);h.board.rotation.z=-.3;h.knife=itemMesh('knife',.36);h.knife.position.set(-.27,.55,-.1);h.knife.rotation.z=Math.PI;kid.add(h.goose,h.pan,h.board,h.knife)}
    for(const k in this.hand)this.hand[k].visible=!!sv.inv[k]},
  reset(){this.stopHold();this.cook=null;W.zone=null},
  veil(f){const v=$('#veil');v.className='on';setTimeout(()=>{f();setTimeout(()=>v.className='',160)},330)},
  enter(z,p){W.zone=z;P.x=p[0];P.y=p[1];P.z=p[2];P.vx=P.vz=P.kx=P.kz=0;P.vy=0;P.top=P.y;P.ghost=0;yaw=0;P.face=Math.PI;pitch=.3;camera.d=null},
  near(){let b=null,bd=99;for(const a of W.acts||[]){if(a.ok&&!a.ok())continue;const d=Math.hypot(P.x-a.p[0],P.z-a.p[2]);if(d<a.r&&Math.abs(P.y-a.p[1])<2.6&&d<bd){b=a;bd=d}}return b},
  act(){const a=this.near();if(a)a.f(a)},
  tap(x,y){for(const a of W.acts||[]){if(a.ok&&!a.ok())continue;const v=V3(a.p[0],a.p[1]+(a.r>3?1.2:.15),a.p[2]);if(Math.hypot(P.x-v.x,P.z-v.z)>8)continue;v.project(cam);if(v.z<1&&Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y)<54){a.f(a);return}}},
  dead(){const k=W.kills;if(!k||W.zone!=='crypt')return;if(P.y<W.cryptLava)return this.die();for(const q of k)if(Math.abs(P.x-q.x)<q.hx+.2&&Math.abs(P.z-q.z)<q.hz+.2&&P.y<q.y+q.hy-.04&&P.y+1.5>q.y-q.hy)return this.die()},
  die(){puff(P.x,P.y+1,P.z,['#ff2a14','#ffb03a','#222'],40,7);Snd.n(0,.5,.4,1800,.6);respawn(pick(['do not touch the red','crispy','red means NO','so close to nothing','the pharaoh is laughing','AGAIN?']));P.face=Math.PI},
  upd(dt){const b=$('#bA'),a=this.near();if(a&&mode==='play'){b.hidden=false;b.textContent=typeof a.t==='function'?a.t():a.t}else b.hidden=true;
    if(W.hole&&!W.zone){const h=W.hole;if(!P.ghost&&P.gr&&Math.abs(P.y-h[1])<.3&&Math.hypot(P.x-h[0],P.z-h[2])<.72){P.ghost=1;P.gr=false;P.vy=-3;P.vx=P.vz=0;Snd.t(900,0,1,'sine',.25,120);toast('AAAAAAAH','#fff',1100,1);this.veil(()=>{this.enter('crypt',[CX,CY+7,1.5]);cp=[CX,CY,1.5,0]})}}
    if(W.zone==='crypt'&&cp&&cp[3]===0){const h=W.half;if(P.gr&&Math.hypot(P.x-h[0],P.z-h[2])<3.2&&Math.abs(P.y-h[1])<1){cp=[h[0],h[1],h[2],1];toast('halfway. saved!','#6dff8a',1600,1);Snd.find(1)}}
    if(W.zone==='crypt'&&!P.ghost){const h=W.bh,d=Math.hypot(P.x-h[0],P.z-h[2]);if(d<5&&P.z<h[2]+6&&P.y>h[1]-3){P.kx+=(h[0]-P.x)/d*dt*22;P.kz+=(h[2]-P.z)/d*dt*22;if(d<1.7){P.ghost=1;Snd.t(300,0,1.4,'sawtooth',.2,30);this.veil(()=>{this.enter('green',[CX,CY+2.5,GZ+.5]);cp=[CX,CY,GZ+.5,2]})}}}
    this.updHold(dt);this.updCook(dt)},
  /* moon goose: true means this handled it */
  moon(o,dt){if(W.w!==7||!sv.inv.cactus||sv.inv.goose||sv.q.placed||sv.f[232])return false;if(!o.st){return false}
    const g=o.g;o.t2+=dt;if(o.st==='up'){g.position.y+=(5+o.t2*13)*dt;g.rotation.z=Math.sin(T*30)*.35;g.rotation.y+=dt*7;if(Math.random()<.4)puff(g.position.x,g.position.y,g.position.z,'#fff',2,2);if(o.t2>3){o.st='down';o.t2=0;let q=null;for(let i=0;i<80;i++){const a=Math.random()*6.28,r=11+Math.random()*8,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(W.ok(x,z,.6)&&!W.inSolid(x,W.H(x,z)+.3,z,1.2)){q=[x,W.H(x,z),z];break}}o.q=q||W.ground(5,40);if(!o.mk){o.mk=new THREE.Mesh(new THREE.TorusGeometry(1.7,.12,8,40),new THREE.MeshBasicMaterial({color:'#ffd21f',toneMapped:false}));o.mk.rotation.x=Math.PI/2;W.scene.add(o.mk);o.bm=glow('#ffd21f',1);o.bm.scale.set(2.4,60,1);W.scene.add(o.bm)}o.mk.visible=o.bm.visible=true;o.mk.position.set(o.q[0],o.q[1]+.2,o.q[2]);o.bm.position.set(o.q[0],o.q[1]+18,o.q[2]);sn.e=o.q;sn.on=4.6;sn.lie=0;$('#sniffer').hidden=false;$('#dst').style.color='#ffd21f';toast('CATCH THE GOOSE!!','#ffd21f',2200,1)}}
    else if(o.st==='down'){const k=o.t2/4.6;g.position.set(o.q[0],o.q[1]+44*(1-k*k),o.q[2]);g.rotation.z=T*9;o.mk.scale.setScalar(1.6-k*.6);if(k>.55&&(T*6|0)!==((T-dt)*6|0))Snd.honk();const h=g.position.y-P.y;if(Math.hypot(P.x-o.q[0],P.z-o.q[2])<1.8&&h<2.3&&h>-1){o.st='got';g.visible=o.mk.visible=o.bm.visible=false;g.rotation.z=0;Q.give('goose','GOOSE ACQUIRED');Snd.honk();return true}if(k>=1){o.st='splat';o.t2=0;g.position.y=o.q[1];g.rotation.z=1.5;o.mk.visible=o.bm.visible=false;puff(...o.q,['#fff','#ddd'],40,7);Snd.sad();fooled(pick(['you dropped the goose','butterfingers','the goose is disappointed']))}}
    else if(o.st==='splat'&&o.t2>2.2){o.st='up';o.t2=0;g.rotation.z=0;Snd.honk();toast('it goes again!','#fff',1300)}
    return true},
  goosed(o){if(W.w!==7||!sv.inv.cactus||sv.inv.goose||sv.q.placed||sv.f[232])return false;o.n=(o.n||0)+1;sv.fooled++;o.cd=2.2;P.kx*=.55;P.kz*=.55;toast('GOOSED '+o.n+' / 9','#ffd21f',1700);Snd.say('Goosed '+o.n);if(o.n>=9){o.st='up';o.t2=0;setTimeout(()=>toast('wait. it can FLY?','#fff',1800,1),900)}return true},
  /* table */
  prop(W,k){const m=itemMesh(k,k==='board'?2.6:k==='pan'?2.4:1.7),y=TB[1];if(k==='board'){m.rotation.x=-Math.PI/2;m.position.set(TB[0]+1.3,y+.16,TB[2]+1.4)}else if(k==='knife'){m.rotation.set(-Math.PI/2,0,.5);m.position.set(TB[0]+2.6,y+.36,TB[2]+.9)}else{m.rotation.x=-Math.PI/2;m.position.set(TB[0]-1.5,y+.1,TB[2]+1)}W.scene.add(m);W.props[k]=m},
  grip(){this.hold={p:0,on:false,gr:4,y:3,n:0};P.vx=P.vz=0;const b=$('#hold');b.hidden=false;b.style.left='50%';b.style.top='66%';b.classList.remove('on');Snd.say('Hold the button')},
  stopHold(){this.hold=null;$('#hold').hidden=true},
  press(v){const h=this.hold;if(!h)return;h.on=v;if(v)h.gr=1.7;$('#hold').classList.toggle('on',v)},
  updHold(dt){const h=this.hold;if(!h)return;if(h.on){h.p+=dt/17;h.y-=dt;if(h.y<0){h.n++;h.y=1.7+Math.random()*2;this.press(false);h.gr=1.7;const b=$('#hold');b.style.left=22+Math.random()*56+'%';b.style.top=30+Math.random()*48+'%';Snd.honk();shake=.25;toast(pick(['it is SLIPPING','grab it AGAIN','wiggly!!','HOLD HIM','other side!']),'#ff5a4a',900)}}else h.gr-=dt;
    bar(h.p);const g=this.hand.goose;g.rotation.z=Math.sin(T*(h.on?14:40))*(h.on?.12:.5);
    if(h.p>=1){g.rotation.z=0;this.stopHold();this.cook={t:0,s:0};return}
    if(h.gr<0){g.rotation.z=0;this.stopHold();delete sv.inv.goose;save();this.inv();Snd.honk();fooled('THE GOOSE ESCAPED');this.loose(W)}},
  loose(W){const g=itemMesh('goose',1),p=[TB[0]+5,TB[1],TB[2]-4];g.position.set(...p);W.scene.add(g);let dir=0,tt=0,hk=0,done=false,age=0;W.tick.push((t,dt)=>{if(done||mode!=='play')return;age+=dt;const dx=p[0]-P.x,dz=p[2]-P.z,d=Math.hypot(dx,dz)||1,up=Math.abs(P.y-p[1])<4;tt-=dt;if(tt<0){tt=.35;dir=Math.atan2(dx,dz)+(Math.random()-.5)*1.5;const ex=Math.max(0,Math.abs(p[0])-17),ez=Math.max(0,Math.abs(p[2]+26)-9);if(ex||ez)dir=Math.atan2(-p[0]+(Math.random()-.5)*12,-26-p[2]+(Math.random()-.5)*8)}
      const v=up&&d<11?6.1:1;p[0]=clamp(p[0]+Math.sin(dir)*v*dt,-20.5,20.5);p[2]=clamp(p[2]+Math.cos(dir)*v*dt,-37.5,-14.5);g.position.set(p[0],p[1]+Math.abs(Math.sin(t*14))*.18*(v>2),p[2]);g.rotation.y=dir;g.rotation.z=Math.sin(t*18)*.1;hk-=dt;if(up&&d<11&&hk<0){hk=.8;Snd.honk()}
      if(age>.8&&up&&d<1.25&&Math.abs(P.y-p[1])<1.8){done=true;W.scene.remove(g);Q.give('goose','got you, goose')}})},
  updCook(dt){const c=this.cook;if(!c)return;c.t+=dt;const y=TB[1],pr=W.props,at=(s,f)=>{if(c.s===s){c.s++;f()}};
    if(c.t>.1)at(0,()=>{delete sv.inv.cactus;delete sv.inv.goose;this.inv();c.c=itemMesh('cactus',1.1);c.c.rotation.z=1.57;c.c.position.set(TB[0]+1.9,y+.65,TB[2]-.2);W.scene.add(c.c);c.g=itemMesh('goose',1.1);c.g.position.set(TB[0],y,TB[2]+3);c.g.rotation.y=Math.PI;W.scene.add(c.g);toast('chop chop chop','#fff',1500,1)});
    if(c.t<2){pr.knife.position.set(TB[0]+2.2-c.t*.7,y+1+Math.abs(Math.sin(c.t*11))*.9,TB[2]+.4);pr.knife.rotation.set(-1.2,0,1.57);if((c.t*3.5|0)!==((c.t-dt)*3.5|0)){Snd.n(0,.06,.4,700);puff(TB[0]+1.4,y+.7,TB[2]-.2,'#6abf4a',8,4)}}
    if(c.t>2)at(1,()=>{W.scene.remove(c.c);c.k=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(CYL,flat(i%2?'#5aa84a':'#7cc25e'));m.scale.set(.28,.12,.28);W.scene.add(m);c.k.push(m)}toast('ssssssss','#ffb03a',1500)});
    if(c.k&&c.t<4.4){c.k.forEach((m,i)=>{const a=i*1.256;m.position.set(TB[0]-1.5+Math.cos(a)*.6,y+.35+Math.abs(Math.sin(c.t*6+i))*.7,TB[2]-.2+Math.sin(a)*.6)});if(Math.random()<.6)puff(TB[0]-1.5,y+.6,TB[2]-.2,['#fff','#bbb'],2,3);if(Math.random()<.4)Snd.n(0,.08,.1,5000)}
    if(c.t>4.4)at(2,()=>{toast('the goose is eating it...','#fff',1700,1)});
    if(c.k&&c.t>4.4&&c.t<6){c.g.position.set(TB[0]-1.5,y+Math.abs(Math.sin(c.t*12))*.2,TB[2]+1.6);c.k.forEach((m,i)=>m.visible=c.t<4.7+i*.24)}
    if(c.t>6){c.g.scale.setScalar(1.1+(c.t-6)*.9+Math.sin(T*50)*.06);c.g.rotation.y+=dt*(c.t-6)*14;shake=.2}
    if(c.t>7.6){W.scene.remove(c.g);this.cook=null;const e=E.find(e=>e.d.id===232);sv.q={};sv.inv={};qInit();this.inv();puff(TB[0],y+1.5,TB[2]+1.6,['#ff2a1a','#ffd21f','#fff','#5fe07a'],120,12);e.act=true;catchIt(e)}}
};
