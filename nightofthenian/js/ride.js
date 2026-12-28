// Part one: the class trip, from golden afternoon to the crash.
class Ride{
  constructor(r){
    const s=this.s=new T3.Scene();this.t=0;this.v=13;this.d=0;this.sky=makeSky();s.add(this.sky);s.fog=new T3.FogExp2('#d8c3a0',.0032);
    this.hemi=new T3.HemisphereLight('#cfe0ff','#7a6a50',.6);s.add(this.hemi);
    const L=this.sun=new T3.DirectionalLight('#ffd9a0',2.6);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:60});L.shadow.bias=-.0006;L.shadow.normalBias=.03;s.add(L,L.target);
    this.cab=new T3.PointLight('#ffcf90',0,7,1.4);this.cab.position.set(0,2.5,-1.6);s.add(this.cab);
    this.head=new T3.SpotLight('#fff0d0',0,75,.42,.55,1.1);this.head.position.set(0,1,-6.2);this.head.target.position.set(0,.1,-40);s.add(this.head,this.head.target);
    const bus=this.bus=makeBus(true);s.add(bus);this.world=new T3.Group();s.add(this.world);
    // road, verge, slope on the left, valley on the right
    this.rt=roadTex();this.rt.repeat.set(1,28);const rd=mesh(new T3.PlaneGeometry(8,260),std({map:this.rt,roughness:.82}),-1.6,0,-60,s);rd.rotation.x=-Math.PI/2;rd.castShadow=false;
    const gm=groundMat([1,1]);this.gm=gm;const strip=(x0,x1,f)=>{const g=new T3.PlaneGeometry(x1-x0,260,14,110);g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv,mx=new Float32Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i)+(x0+x1)/2;p.setX(i,x);p.setY(i,f(x,p.getZ(i)));u.setXY(i,x/3.2,-p.getZ(i)/3.2);mx[i]=Math.abs(x+1.6)<5?.8:0}g.setAttribute('mixA',new T3.BufferAttribute(mx,1));g.computeVertexNormals();const m=mesh(g,gm,0,0,-60,s);m.castShadow=false;return m};
    strip(-44,-5.4,x=>-.05+Math.pow(Math.max(0,-x-6.4),1.25)*.62+Math.sin(x*1.3)*.12);strip(2.2,24,x=>-.05-Math.pow(Math.max(0,x-4.2),1.5)*.55);
    // rice paddies and a river far below
    const vt=canvasTex(1024,1024,(c,w,h)=>{c.fillStyle='#5a7434';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*h,a=26+Math.random()*50,b=12+Math.random()*24,k=Math.random();c.save();c.translate(x,y);c.rotate(Math.sin(x*.008)*.7+Math.cos(y*.01)*.5);c.fillStyle=k<.3?'#8fb0b4':k<.6?'#7c9a3e':k<.8?'#a7a94a':'#4e6b2c';c.fillRect(-a/2,-b/2,a,b);c.strokeStyle='#3c4b22';c.lineWidth=2;c.strokeRect(-a/2,-b/2,a,b);c.restore()}c.strokeStyle='#4b5a2a';c.lineWidth=58;const riv=()=>{c.beginPath();for(let y=-20;y<=h+20;y+=16){const x=w*.42+Math.sin(y/h*6.283)*130;y<0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()};riv();c.strokeStyle='#b9cfd2';c.lineWidth=44;riv();speckle(c,w,h,40000,['rgba(20,40,10,.3)','rgba(190,200,120,.18)'],3)},true,[4,8]);this.vt=vt;
    const vl=mesh(new T3.PlaneGeometry(620,1240),std({map:vt,roughness:.9}),320,-34,-200,s,false);vl.rotation.x=-Math.PI/2;
    this.kars=[];for(let i=0;i<34;i++){const left=i%5==4,k=mesh(karst(i+30,rr(70,165),rr(22,46)),karstMat,left?-rr(100,200):rr(165,520),left?0:-36,rr(-760,120),s,false);k.rotation.y=rr(0,6);this.kars.push(k)}
    // things that rush past
    this.fast=[];const fl=(name,n,cap,f,sh)=>{const ps=name=='bamboo'?A.bamboo:partsOf(name),its=[];for(let i=0;i<n;i++)its.push(f(i));const ms=ps.map(p=>{const m=new T3.InstancedMesh(p.g,p.m,n);m.frustumCulled=false;m.castShadow=sh;m.receiveShadow=true;s.add(m);return m});this.fast.push({its,ms})};
    const lft=(a,b,s0,s1)=>()=>{const x=-rr(a,b);return{x,y:-.15+Math.pow(Math.max(0,-x-6.4),1.25)*.62,z:rr(-150,50),q:new T3.Quaternion().setFromEuler(new T3.Euler(0,rr(0,6),0)),s:rr(s0,s1)}},rgt=(a,b,s0,s1)=>()=>{const x=rr(a,b);return{x,y:-.2-Math.pow(Math.max(0,x-4.2),1.5)*.55,z:rr(-150,50),q:new T3.Quaternion().setFromEuler(new T3.Euler(0,rr(0,6),0)),s:rr(s0,s1)}};
    fl('pineC',26,0,lft(8,26,1,2),true);fl('pineA',22,0,lft(11,36,.6,1),true);fl('bamboo',26,0,lft(8.5,18,.7,1),true);fl('firA',20,0,lft(7.5,20,1,1.8),true);fl('pineD',10,0,rgt(7,12,.7,1.1),true);
    fl('fernB',90,0,lft(6,11,2,3.4),false);fl('grassB',150,0,(i)=>(i%2?lft(5.7,9,2,3.4):rgt(2.7,7,2,3.4))(),false);fl('rockA',26,0,lft(6,14,4,9),true);
    this.rails=[];for(let i=0;i<46;i++){const g=rail(s,2.75,-.02,50-i*4,Math.PI);g.children.forEach(m=>m.receiveShadow=false);this.rails.push(g)}
    this.house=[];for(let i=0;i<3;i++){const h=makeHouse();h.position.set(-11.5,1.2,-70-i*75);h.rotation.y=Math.PI/2;s.add(h);this.house.push(h)}
    // the class
    this.p={};const F=BUS.floor;const seat=(n,sx,row,pose='sit',key=n)=>{const p=new Person(n);p.pose=pose;p.g.rotation.y=Math.PI;const q=[[-1,-.55,.55,1][sx],-3.75+row*.84];p.g.position.set(q[0],F,q[1]+.06);p.home=p.g.position.clone();s.add(p.g);this.p[key]=p;return p};
    seat('mei',2,4);seat('leo',1,3);seat('amina',0,3);seat('sam',1,4.0);seat('sofia',3,2);seat('kai',2,2);
    const te=seat('teacher',1,0,'stand');te.g.position.set(-.02,F,-2.35);te.g.rotation.y=0;
    const dr=seat('teacher',0,0,'sit','driver');dr.g.position.set(-.72,F,-3.9);
    seat('kai',0,1,'sit','x1');seat('mei',1,1,'sit','x2');seat('leo',3,1,'sit','x3');seat('sofia',0,2,'sit','x4');seat('sam',2,1,'sit','x5');
    const nh=(k,c)=>{};
    this.eye=V3(1.0,F+1.27,-3.75+4*.84-.02);
    this.wolf=new Beast('wolf');this.wolf.g.visible=false;s.add(this.wolf.g);this.nian=new Beast('nian');this.nian.g.visible=false;s.add(this.nian.g);
    // reflections for the glass and metal
    const pm=new T3.PMREMGenerator(r);const es=new T3.Scene(),k=makeSky();skyMix(k,'day','sunset',.4);k.material.uniforms.sun.value.set(1,.35,-.3);es.add(k);this.env=pm.fromScene(es,.02).texture;s.environment=this.env;
    this.done={};this.set(0)}
  set(t){// light for each moment of the trip
    const st=[[0,'day'],[15,'sunset'],[25,'dusk'],[33,'night'],[99,'night']];let i=0;while(t>=st[i+1][0])i++;const k=smooth(st[i][0],st[i+1][0],t),a=st[i][1],b=st[i+1][1];skyMix(this.sky,a,b,k);
    const X={day:[2.3,'#ffe0b0',.55,.45,.6,'#cdbd9f',.0019],sunset:[2.1,'#ff9a50',.42,.16,.42,'#c98a62',.0028],dusk:[.12,'#8a5060',.1,.04,.07,'#1b1a28',.006],night:[0,'#000000',.006,.03,.006,'#020203',.012]},m=(j)=>lerp(X[a][j],X[b][j],k);
    this.sun.intensity=m(0);this.sun.color.copy(lin(X[a][1])).lerp(lin(X[b][1]),k);this.hemi.intensity=m(2);this.s.fog.color.copy(lin(X[a][5])).lerp(lin(X[b][5]),k);this.s.fog.density=m(6);
    this.env.k=m(4);const E=m(4);if(Math.abs((this.lastE??-1)-E)>.01||t==0){this.lastE=E;this.s.traverse(o=>{if(o.material&&o.material.envMapIntensity!=null)o.material.envMapIntensity=E})}
    const e=lerp(.42,.05,smooth(0,24,t));const dir=V3(.93,e,-.38).normalize();this.sky.material.uniforms.sun.value.copy(dir);this.sun.position.copy(dir).multiplyScalar(30);
    const n=smooth(22,31,t);this.cab.intensity=n*.55;this.bus.strips.forEach(q=>q.color.setRGB(.28+n*.7,.27+n*.4,.25+n*.1));this.head.intensity=n*3.4;this.night=n}
  update(dt,cam,yaw,pitch){const S=this,t=S.t+=dt,b=S.bus;S.set(t);
    const cr=t>41?t-41:0;if(cr>0)S.v=Math.max(0,13-cr*4.2);const dz=S.v*dt;S.d+=dz;
    S.rt.offset.y+=dz*28/260;for(const k of['map','normalMap']){}S.gm.map.offset.y+=dz/3.2;S.gm.normalMap.offset.copy(S.gm.map.offset);S.vt.offset.y+=dz*8/1240*.9;
    const m=new T3.Matrix4(),sc=V3(),ps=V3();for(const f of S.fast){f.its.forEach((i,n)=>{i.z+=dz;if(i.z>50)i.z-=200;ps.set(i.x,i.y,i.z);sc.setScalar(i.s);m.compose(ps,i.q,sc);for(const q of f.ms)q.setMatrixAt(n,m)});for(const q of f.ms)q.instanceMatrix.needsUpdate=true}
    for(const q of S.rails){q.position.z+=dz;if(q.position.z>50)q.position.z-=184}for(const q of S.house){q.position.z+=dz;if(q.position.z>60)q.position.z-=225;q.userData.l.forEach(x=>x.emissiveIntensity=.25+S.night*2.2)}for(const q of S.kars){q.position.z+=dz*.9;if(q.position.z>170)q.position.z-=930}
    // the people
    const eye=S.eye,sway=Math.sin(t*1.1)*.008;for(const k in S.p){const p=S.p[k];p.update(dt,t);p.g.rotation.z=sway*1.5}
    const T=S.p.teacher;if(t>38.6){T.look.set(-1.1,0);T.g.rotation.y=lerp(T.g.rotation.y,-2.3,dt*3)}else T.look.set(Math.sin(t*.5)*.5+.25,-.05);if(t<37)T.g.rotation.y=0;T.pose=(t>17&&t<23)?'point':'stand';
    S.p.mei.look.set(t>8&&t<13?-1:t>28&&t<36?-1.05:Math.sin(t*.4)*.3+(t>1&&t<5?0:-.25),0);S.p.leo.look.set(t>12&&t<18?-.7:Math.sin(t*.5)*.5,-.05);S.p.amina.look.set(t>28?.9:Math.sin(t*.37+2)*.7,0);S.p.sam.look.set(t>22&&t<27?-1:Math.sin(t*.45+1)*.5,0);
    b.knot.rotation.z=Math.sin(t*2.3)*.13+(cr?Math.sin(t*14)*.6:0);b.knot.rotation.x=Math.sin(t*1.7)*.08;
    // eyes that run beside the bus
    const w=S.wolf;w.g.visible=t>27.5&&t<35;if(w.g.visible){w.sp=6;w.update(dt);w.g.rotation.y=Math.PI;w.g.position.set(3.5,-.05,lerp(4,-2.6,smooth(27.5,31,t))-smooth(32.5,35,t)*16)}
    const n=S.nian;n.g.visible=t>38.4;if(n.g.visible){n.sp=0;n.update(dt);if(!S.nz){S.nz=-58}S.nz+=dz;n.g.position.set(-.3,0,Math.min(S.nz,-8.4));n.g.rotation.y=.12}
    // camera: seated, with the shake of the road
    const ln=smooth(37.4,39.3,t);if(ln>0){const te=S.p.teacher.g;te.position.x=lerp(-.02,-.58,ln);te.position.z=lerp(-2.35,-3.32,ln)}const eye2=V3(lerp(eye.x,.2,ln),lerp(eye.y,BUS.floor+1.45,ln),lerp(eye.z,-2.7,ln));const j=.5+S.v/26,q=cr?Math.min(1,cr*1.6)*(cr<2.6?1:.4):0;cam.position.set(eye2.x-.05+(Math.random()-.5)*.09*q,eye2.y+(vnoise(t*7,1)-.5)*.012*j+(Math.random()-.5)*.1*q,eye2.z+(Math.random()-.5)*.08*q);
    const roll=cr?-Math.sin(Math.min(cr,1.1)*1.4)*.22+smooth(1.3,2.7,cr)*1.6:0;b.rotation.z=0;cam.rotation.set(pitch+(vnoise(t*5,9)-.5)*.006*j-(cr?smooth(0,.5,cr)*.1:0),yaw,(vnoise(t*3,5)-.5)*.008+roll,'YXZ');
    S.world.position.x=0;if(cr){S.sky.rotation.z=roll*.2}
    return cr}
}
function makeHouse(){const g=new T3.Group(),wall=std({map:canvasTex(512,256,(c,w,h)=>{c.fillStyle='#d8d2c3';c.fillRect(0,0,w,h);speckle(c,w,h,9000,['rgba(90,80,66,.16)','rgba(255,255,255,.2)'],4);for(let i=0;i<16;i++){const x=Math.random()*w,d=c.createLinearGradient(0,0,0,h);d.addColorStop(0,'rgba(60,56,48,.35)');d.addColorStop(1,'rgba(60,56,48,0)');c.fillStyle=d;c.fillRect(x,0,6+Math.random()*24,h)}c.fillStyle='#5c5a56';c.fillRect(0,h*.86,w,h*.14)}),roughness:.95}),tile=std({map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#34373a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){const q=c.createLinearGradient(x,0,x+16,0);q.addColorStop(0,'#1c1e20');q.addColorStop(.5,'#5a5f63');q.addColorStop(1,'#1c1e20');c.fillStyle=q;c.fillRect(x,0,16,h)}for(let y=0;y<h;y+=20){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,y,w,3)}},true,[4,1]),roughness:.8}),wood=std({color:'#4a2415',roughness:.8});
  box(9,3.6,5,wall,0,1.8,0,g);const wl=std({color:'#6a4a22',emissive:'#ffb050',emissiveIntensity:.2});g.userData.l=[wl];
  for(const s of[-1,1]){const p=[];const rg=new T3.PlaneGeometry(10.4,3.5,18,8),q=rg.attributes.position;for(let i=0;i<q.count;i++){const v=q.getY(i)/3.5+.5,x=q.getX(i);q.setY(i,(v)*1.9+Math.pow(1-v,2.6)*.35+Math.pow(Math.abs(x)/5.2,5)*.5);q.setZ(i,(1-v)*3.4)}rg.computeVertexNormals();const r=mesh(rg,tile,0,3.5,0,g);tile.side=T3.DoubleSide;if(s<0)r.rotation.y=Math.PI}
  box(10.4,.28,.3,tile,0,5.5,0,g);for(const x of[-4.6,-1.6,1.6,4.6]){mesh(new T3.CylinderGeometry(.13,.15,3.5,12),wood,x,1.75,3,g)}box(10,.2,.2,wood,0,3.4,3,g);box(1.6,2.5,.1,wood,0,1.25,2.52,g);
  for(const x of[-3,3]){box(1.5,1.3,.08,wl,x,1.8,2.5,g);for(let i=-3;i<4;i++){box(.05,1.3,.05,wood,x+i*.22,1.8,2.56,g);box(1.5,.05,.05,wood,x,1.8+i*.19,2.56,g)}}
  const lm=std({color:'#c2180f',roughness:.6,emissive:'#ff3008',emissiveIntensity:.3});g.userData.l.push(lm);for(const x of[-3.1,-1,1,3.1]){const l=mesh(new T3.SphereGeometry(.27,18,14),lm,x,2.85,3.05,g);l.scale.y=.8;for(const y of[-.22,.22])mesh(new T3.CylinderGeometry(.12,.12,.06,14),std({color:'#c99a35',metalness:.5,roughness:.4}),x,2.85+y,3.05,g);mesh(new T3.CylinderGeometry(.025,.01,.3,6),lm,x,2.45,3.05,g)}return g}
