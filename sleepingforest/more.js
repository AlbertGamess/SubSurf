/* Big fun: giant fox, deer to ride, gliding on a spinning tail, golden races */

/* ---------- sounds ---------- */
Object.assign(sfx,{
 grow(){const t=now(),k=KEYS();voice(t,1.6,[180,120,90,150],[[420,3,1.3],[1000,4,1],[2300,5,.5]],.8,{rough:.4,rr:24,wet:.5,at:.15});air(t,1,.9,200,{to:2600,at:.5,q:.8});for(let i=0;i<8;i++)note('timp',38+k%7,t+i*.05,.4,.2+i*.05,{to:busF});[50,57,62,66,69].forEach(m=>{note('horn',m+k,t+.45,1.6,.24,{to:busF,wet:.5});note('strings',m+12+k,t+.45,1.7,.13,{to:busF,at:.04})});note('taiko',36,t+.45,1.4,1,{to:busF,wet:.4})},
 shrink(){const t=now();voice(t,.6,[260,420,180],[[700,4,1],[1700,5,.6]],.3,{wet:.2});air(t,.5,.4,2000,{to:300})},
 stompBig(){const t=now();tone(70,t,.35,.7,'sine',30);air(t,.2,.5,190,{type:'lowpass',wet:.15})},
 ready(){const t=now(),k=KEYS();[74,78,81,86].forEach((m,i)=>note('bell',m+k,t+i*.08,1.6,.2,{to:busF,wet:.6}))},
 deer(p){voice(now(),.55,[210,290,240,190],[[520,4,1],[1300,5,.7],[2500,7,.3]],.4,{pan:p,breath:.5,wet:.35,at:.1})},
 hoof(){const t=now();for(const d of[0,.07]){tone(rr(120,150),t+d,.05,.34,'sine',62);air(t+d,.035,.24,rr(650,950),{q:1.6})}},
 whirl(){air(now(),.13,.42,rr(650,800),{q:1.6,to:420,at:.04})},
 gong(){const t=now();for(const[f,a]of[[146,.4],[219,.25],[291,.2],[403,.12],[587,.08]])tone(f,t,3,a,'sine',f*.995,{wet:.6});note('taiko',38,t,1.5,.8,{to:busF})},
 gem(){const s=[0,2,4,7,9,12,14,16,19,21,24,26,28,31],m=69+KEYS()+s[Math.min(race?race.i:0,13)];note('bell',m,now(),1.2,.3,{to:busF,wet:.4});note('harp',m-12,now(),1.5,.4,{to:busF})},
 aww(){const t=now();[[0,66],[.22,65],[.44,64],[.66,63]].forEach(([d,m],i)=>note('horn',m+KEYS()-7,t+d,i===3?.9:.2,.3,{to:busF,at:.02,wet:.3}))}});

/* ---------- giant fox: every hit fills the star ---------- */
const charge=n=>{if(P.big>0||mode!=='play')return;const a=P.star||0;P.star=Math.min(1,a+n);if(a<1&&P.star>=1){snd('ready');puff(P.x,P.y+.7,P.z,'#ffe27a',30,4)}};
const goBig=()=>{if(!((P.star||0)>=1)||mode!=='play'||P.big>0)return;if(P.ride)dismount();P.star=0;P.big=9.5;P.nap=P.idle=0;P.stp=0;shake=.7;stop=.3;snd('grow');S.rng.push({x:P.x,z:P.z,r:.5,m:7,hit:1});for(let i=0;i<3;i++)puff(P.x,P.y+.5+i*.5,P.z,i%2?'#fff3c0':'#ffb02e',34,5+i*2,{t:.9,r:.2});S.orbs=[]};
function bigTick(dt){if(!(P.big>0))return;P.big-=dt;P.inv=Math.max(P.inv,0);if(P.sp>.2&&P.leap<=0){P.stp-=dt;if(P.stp<=0){P.stp=.3;shake=Math.max(shake,.12);snd('stompBig');dust(P.x,P.z,8,2.6);quake(1.9,1)}}if(P.wasL&&P.leap<=0){shake=.5;snd('boom');dust(P.x,P.z,18,4);S.rng.push({x:P.x,z:P.z,r:.6,m:5,hit:1});quake(4,2)}P.wasL=P.leap>0;
 if(P.big<=0){P.big=0;snd('shrink');P.inv=1.2;puff(P.x,P.y+1,P.z,'#ffe9b0',30,3)}}
const quake=(r,n)=>{for(const f of S.foes)if(f.hp>0&&!(f.in>0)&&f.hurt<=0&&dist(P.x,P.z,f.x,f.z)<r)hurtFoe(f,n,P.x,P.z);if(S.boss&&dist(P.x,P.z,S.boss.x,S.boss.z)<r+.8)hurtBoss(1)};

/* ---------- deer to ride ---------- */
const DEER={c:[['#8a5c36','#d8c4a4','#5a3a22'],['#a0602c','#e8cfa8','#5a3218'],['#4c5a7a','#9fd8d0','#2c3450'],['#b8b4b0','#f6f8fa','#7a7c84'],['#4a3a36','#8a6a58','#241a18'],['#9a8ad0','#f0e4ff','#5a4a90']]};
function moreRealm(L){const c=DEER.c[R];ANI.deer=beast({L:.5,r:.27,hr:.235,h:1.02,lr:.055,neck:[.55,.27],hd:.17,sn:.22,tip:.42,ear:.17,earOut:1.35,tail:[.2,.07,.14],c:[c[0],c[1],c[2],'#f4eee2'],cell:.032,k:.14,paint:(q,x,y,z,a,b)=>{if(b>.1&&y>.95&&z<.5&&HT[((x*9|0)*157+(z*9+40|0)*7919+(y*9|0)*31)&65535]>.72)q.lerp(col(c[1]),.5);if(b<-.35&&y>.7)q.lerp(col('#efe4d0'),.6)}});
 W.deer=L.deer.map(([x,z],i)=>{const m=live(ANI.deer,{fur:touch_?4:7,furL:.045,den:48,rim:'#ffe9c0',rk:.08,eye:'#140c08',er:.16,ex:.8,ey:.12,ez:.55,rough:.9});m.a=i;const H=ANI.deer.H,a=antlers(R===2||R===5?'#c8f4ff':'#c9b492',R===2?.6:R===5?.5:.02,.5,3);a.position.set(H[0]-m.hb[0],H[1]+ANI.deer.hd*.75-m.hb[1],H[2]-.02-m.hb[2]);a.castShadow=true;m.head.add(a);W.G.add(m.g);return{m,x,z,hx:x,hz:z,dir:rnd()*6,t:i*3,c:0,sp:0,cd:0}});
 race=null;const gm=L.gem;W.gem=null;P.ride=null;P.big=0;P.gl=0;if(gm){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.42).scale(1,1.35,1),new THREE.MeshStandardMaterial({color:'#ffcf4a',metalness:.7,roughness:.12,emissive:'#c87a10',emissiveIntensity:.7}));m.castShadow=true;W.G.add(m);W.dis.push(m.geometry,m.material);W.gem={x:gm[0],z:gm[1],m,cd:0}}
 W.coin=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.62-i*.12,.07,10,34),new THREE.MeshStandardMaterial({color:'#ffd24a',metalness:.75,roughness:.18,emissive:'#e09018',emissiveIntensity:1-i*.3}));m.visible=false;W.G.add(m);W.dis.push(m.geometry,m.material);return m})}
const nearPuzzle=()=>W.spots.some(s=>!S.got[s.i]&&dist(P.x,P.z,s.x,s.z)<9.3);
const mount=d=>{P.ride=d;d.cd=0;P.nap=P.idle=0;P.inv=Math.max(P.inv,.4);snd('deer');snd('leap');P.leap=P.lt=.36;P.lh=.9;P.lb=0;P.lx=Math.sin(P.dir);P.lz=Math.cos(P.dir);P.lv=.1;P.x=d.x;P.z=d.z;puff(d.x,1,d.z,'#ffe9b0',14,3)};
const dismount=()=>{const d=P.ride;if(!d)return;P.ride=null;d.cd=1.6;d.x=P.x;d.z=P.z;d.hx=d.x;d.hz=d.z;d.dir=P.dir;d.sp=0;if(P.leap<=0){P.leap=P.lt=.45;P.lh=.6;P.lb=1;P.lv=3.2;P.lx=Math.sin(P.dir);P.lz=Math.cos(P.dir)}snd('deer')};
const rideLeap=air=>{if(!P.ride)return;if(air)dismount();else{P.leap=P.lt=.8;P.lh=2.1;P.lb=0;P.lv=9.4;snd('hoof')}};
function deerTick(dt){for(const d of W.deer){if(d===P.ride){d.x=P.x;d.z=P.z;d.dir=P.dir;d.sp=P.sp*1.6;if(P.sp>.3&&P.leap<=0){d.st=(d.st||0)-dt;if(d.st<=0){d.st=.27;snd('hoof');dust(P.x,P.z,2,1.2)}}if(P.leap<=0&&(S.boss||nearPuzzle()||[WATER,PAD].includes(W.at(P.x,P.z))))dismount();continue}
  d.cd-=dt;const q=dist(P.x,P.z,d.x,d.z);if(q>26)continue;if(d.cd<=0&&q<1&&!P.ride&&!(P.big>0)&&!S.boss&&!nearPuzzle()&&(P.leap<=0||P.leap<P.lt*.5)){mount(d);continue}d.t-=dt;if(d.t<=0){d.t=rr(2,5);d.go=Math.random()<.5&&q>3;d.dir2=dist(d.x,d.z,d.hx,d.hz)>4?Math.atan2(d.hx-d.x,d.hz-d.z):rr(0,TAU)}
  if(q<3.4&&q>.9){d.dir=turn(d.dir,Math.atan2(P.x-d.x,P.z-d.z),dt*3);d.sp=0}else if(d.go){d.dir=turn(d.dir,d.dir2,dt*2);d.sp=.3;if(move(d,Math.sin(d.dir)*dt,Math.cos(d.dir)*dt,.4,1))d.t=0}else d.sp=0}}

/* ---------- hold jump to glide on your spinning tail ---------- */
let holdL=0;const up=()=>holdL=0;addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',up);
function glide(dt){P.gliding=0;if(P.leap<=0){P.gl=0;return}if(!holdL||P.ride||(P.gl||0)>1.5||P.leap>P.lt*.5)return;if(!P.gl){P.lb=0;const y=P.ly||.6;P.lh=Math.max(y,.9);P.lt=1;P.leap=.46}P.gl=(P.gl||0)+dt;P.gliding=1;P.leap+=dt*.82;
 let x=(keys.r||0)-(keys.l||0),z=(keys.d||0)-(keys.u||0);if(stick){x=stick.dx;z=stick.dy}const l=hyp(x,z);if(l>.15){P.dir=turn(P.dir,Math.atan2(x,z),dt*7);P.lx=Math.sin(P.dir);P.lz=Math.cos(P.dir);P.lv=mix(P.lv,5.4,dt*8)}else P.lv=mix(P.lv,.6,dt*4);
 P.wh=(P.wh||0)-dt;if(P.wh<=0){P.wh=.1;snd('whirl')}}

/* ---------- golden race: catch the hoops before the light runs out ---------- */
let race=null;
function course(){const F=new Int16Array(N*N).fill(-1),pr=new Int32Array(N*N).fill(-1),q=[(W.gem.z|0)*N+(W.gem.x|0)];F[q[0]]=0;let far=q[0];for(let i=0;i<q.length;i++){const c=q[i],x=c%N,y=c/N|0;if(F[c]>F[far]&&W.map[c]===PATH)far=c;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,n=v*N+u;if(F[n]>=0||![GRASS,PATH].includes(W.at(u,v)))continue;if([[1,0],[-1,0],[0,1],[0,-1]].some(([e,f])=>[WATER,PAD,HEDGE].includes(W.at(u+e,v+f))))continue;F[n]=F[c]+1;pr[n]=c;q.push(n)}}
 const p=[];for(let c=far;c>=0;c=pr[c])p.push([c%N+.5,(c/N|0)+.5]);p.reverse();return p.filter((_,i)=>i&&i%5===0).slice(0,14)}
function raceTick(dt){const g=W.gem;if(!race){if(!g||S.race||S.boss)return;g.cd-=dt;if(g.cd<=0&&dist(P.x,P.z,g.x,g.z)<.95&&P.leap<=0){const p=course();if(p.length<3)return;race={p,i:0,t:5.5,m:5.5};snd('gong');shake=.2;puff(g.x,1,g.z,'#ffd24a',50,5)}return}
 race.t-=dt;const o=race.p[race.i];if(S.boss){race=null;return}if(dist(P.x,P.z,...o)<1.15){puff(o[0],W.hAt(...o)+.8,o[1],'#ffd24a',30,4.5);snd('gem');race.i++;race.t=Math.min(6,race.t+1.75);race.m=Math.max(race.t,3);
   if(race.i>=race.p.length){race=null;S.race=1;stop=.2;for(let i=0;i<5;i++)setTimeout(()=>{if(W)puff(P.x+rr(-3,3),P.y+rr(2.5,5),P.z+rr(-3,1),['#ffd24a','#ff6a8a','#6adcff','#8aff9a','#ffffff'][i],60,6,{t:1.3,g:2.5,r:.13})},i*230);newHat(P.x,P.z);spill(P.x,P.z,15);charge(1);snd('win');store()}return}
 if(race.t<=0){race=null;g.cd=2;snd('aww')}}

function moreTick(dt){bigTick(dt);deerTick(dt);glide(dt);raceTick(dt)}
let starV=-1;
function moreShow(dt){const cx=U.uP.value.x,cz=U.uP.value.z,g=fox.g,b=fox.b;
 /* size */
 P.gs=mix(P.gs||1,P.big>0?(P.big<1.6&&Math.sin(time*22)>0?1.7:2.35):1,Math.min(1,dt*9));if(P.gs>1.02){g.scale.multiplyScalar(P.gs);if(P.big>0){for(let i=0;i<5;i++){const a=time*3+i*1.257;dots.put(P.x+Math.cos(a)*1.5,P.y+.6+Math.sin(time*4+i)*.5,P.z+Math.sin(a)*1.5,.4,TMP.set('#ffb63a'),1.1)}if(Math.random()<.6)puff(P.x+rr(-.8,.8),P.y+rr(.3,2),P.z+rr(-.8,.8),'#ffc85a',1,1,{t:.7,g:-2,r:.15})}}
 if(P.ride){const d=P.ride;g.rotation.x=g.rotation.z=0;const s=Math.min(1,P.sp);g.position.y=P.y+1.17+Math.abs(Math.sin(d.m.ph))*.13*s;g.scale.multiplyScalar(.84);for(let k=0;k<4;k++){b[2+k].rotation.x=k<2?-.75:.75;b[6+k].rotation.x=k<2?.9:-.9}b[0].position.y=fox.rest[0].y-.12}
 if(P.gliding){const a=time*34;b[10].rotation.x=-1.1;b[10].rotation.y=Math.sin(a)*1.3;b[10].rotation.z=Math.cos(a)*1.3;g.rotation.x=.12;b[2].rotation.x=b[3].rotation.x=-.5;for(let i=0;i<3;i++)puff(P.x-Math.sin(P.dir)*.6+rr(-.4,.4),P.y+.5,P.z-Math.cos(P.dir)*.6+rr(-.4,.4),'#eaf6ff',1,.8,{t:.35,g:4,r:.1,al:.25,k:.5})}
 for(const d of W.deer){const m=d.m,v=dist(cx,cz,d.x,d.z)<20;m.g.visible=v;if(!v)continue;const r=d===P.ride,y=W.hAt(d.x,d.z)+(r?P.ly||0:0);m.g.position.set(d.x,r?P.y:y,d.z);m.g.rotation.y=d.dir;m.rate=.85;m.tilt=r&&P.leap>0?-Math.cos((1-P.leap/P.lt)*Math.PI)*.35:0;m.look=mix(m.look||0,r?.1:!d.sp&&dist(P.x,P.z,d.x,d.z)>4.5&&Math.sin(time*.5+m.a*2)>0?1.25:0,Math.min(1,dt*3));pose(m,dt,d.sp,r&&P.leap>0?'leap':'',time)}
 /* golden things */
 const G=W.gem;if(G){const v=!S.race&&!race&&dist(cx,cz,G.x,G.z)<20;G.m.visible=v;if(v){const y=W.hAt(G.x,G.z)+1+Math.sin(time*2)*.12;G.m.position.set(G.x,y,G.z);G.m.rotation.y=time*1.7;for(let i=0;i<8;i++){const a=time*1.5+i*TAU/8;dots.put(G.x+Math.cos(a)*.95,y-.75,G.z+Math.sin(a)*.95,.22,GOLD,1.4)}dots.put(G.x,y,G.z,1.3,GOLD,.3)}}
 W.coin.forEach((m,i)=>{const o=race&&race.p[race.i+i];m.visible=!!o;if(o){const y=W.hAt(...o)+.85;m.position.set(o[0],y,o[1]);m.rotation.y=time*(3-i);m.scale.setScalar(i?1:1.15+Math.sin(time*8)*.08);dots.put(o[0],y,o[1],i?.5:1.4,GOLD,i?.3:.75)}});
 const q=P.big>0?P.big/9.5:P.star||0,e=$('star');if(Math.abs(q-starV)>.004){starV=q;e.style.setProperty('--f',(q*360).toFixed(0)+'deg');e.classList.toggle('full',!(P.big>0)&&q>=1);e.setAttribute('aria-disabled',q<1)}}
/* the light left in the race, drawn as a shrinking golden ring */
function morePaint(g){if(!race)return;const x=Wd/2,y=Math.min(150,Ht*.2),u=clamp(race.t/6,0,1);g.lineCap='round';g.lineWidth=9;g.strokeStyle='#07141ab0';g.beginPath();g.arc(x,y,25,0,TAU);g.stroke();g.strokeStyle=u<.3&&Math.sin(time*20)>0?'#ff5a4a':'#ffd24a';g.beginPath();g.arc(x,y,25,-1.571,-1.571+TAU*u);g.stroke();g.fillStyle='#ffd24a';const n=race.p.length;for(let i=0;i<n;i++){g.globalAlpha=i<race.i?1:.3;g.beginPath();g.arc(x+(i-(n-1)/2)*11,y+44,3.6,0,TAU);g.fill()}g.globalAlpha=1}
