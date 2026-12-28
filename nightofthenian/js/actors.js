// People, animals and the bus.
const AX=V3(1,0,0),_q=new T3.Quaternion(),_q2=new T3.Quaternion();
class Person{
  constructor(name,cfg={}){this.name=name;const o=this.o=T3.SkeletonUtils.clone(A.people[name].scene);this.g=new T3.Group();this.g.add(o);this.b={};this.ph=rnd()*9;this.speed=0;this.k={};
    o.traverse(m=>{if(m.isBone)this.b[m.name]=m;if(m.isMesh){m.frustumCulled=false;m.castShadow=!/brow|lash|eyes/.test(m.name);m.receiveShadow=true}});
    this.hip=this.b.pelvis.position.y;this.look=new T3.Vector2();
    // axis that folds each elbow forwards
    for(const s of['l','r']){const d=this.b['hand_'+s].position.clone().normalize();this['e'+s]=d.cross(V3(0,0,1)).normalize()}
    this.pose='stand';this.cur={}}
  // each pose is a few joint angles, blended so that changes look natural
  static P={
    stand:{hip:1,th:0,ca:.05,sp:.02,ar:.62,sw:0,el:.25},
    sit:{hip:0,seat:.52,th:-1.5,ca:1.4,sp:-.06,ar:.6,sw:-.32,el:.42},
    ground:{hip:0,seat:.13,th:-1.95,ca:2.1,sp:.28,ar:.55,sw:-.95,el:.55,tz:.12},
    crouch:{hip:0,seat:.3,th:-2.1,ca:2.35,sp:.55,ar:.5,sw:-1.2,el:1.5,tz:.1},
    wave:{hip:1,th:0,ca:.05,sp:0,ar:.62,sw:0,el:.25,wv:1},
    point:{hip:1,th:0,ca:.05,sp:.05,ar:.6,sw:-1.45,el:.1,one:1}};
  update(dt,t){const p=Person.P[this.pose],c=this.cur,f=Math.min(1,dt*5);for(const k of['hip','seat','th','ca','sp','ar','sw','el','tz','wv','one'])c[k]=c[k]==null?(p[k]||0):lerp(c[k],p[k]||0,f);
    const b=this.b,mv=clamp(this.speed/1.3,0,1),run=smooth(1.9,3.6,this.speed);this.ph+=dt*(this.speed?lerp(5.6,9.8,run)*clamp(this.speed/1.3,.6,1.15):0);const s=Math.sin(this.ph),cs=Math.cos(this.ph),br=Math.sin(t*1.6+this.hip*50);
    const amp=mv*lerp(.45,.8,run);
    b.pelvis.position.y=lerp(c.seat||0,this.hip,c.hip)+(c.hip>.5?Math.abs(cs)*.03*mv-.02*mv:0);
    b.pelvis.rotation.set(run*.12,s*.07*mv,0);
    b.thigh_l.rotation.set(c.th-s*amp,0,(c.tz||0));b.thigh_r.rotation.set(c.th+s*amp,0,-(c.tz||0));
    b.calf_l.rotation.x=c.ca+mv*(.15+Math.max(0,cs)*lerp(.75,1.5,run));b.calf_r.rotation.x=c.ca+mv*(.15+Math.max(0,-cs)*lerp(.75,1.5,run));
    b.foot_l.rotation.x=-(c.th+c.ca)*(c.hip<.5?.6:1)+s*.12*mv;b.foot_r.rotation.x=-(c.th+c.ca)*(c.hip<.5?.6:1)-s*.12*mv;
    b.spine_01.rotation.x=c.sp*.5+br*.006;b.spine_02.rotation.set(c.sp*.5,-s*.08*mv,0);b.spine_03.rotation.x=br*.012;
    const lk=this.look,tx=clamp(lk.x,-1.1,1.1),ty=clamp(lk.y,-.5,.6);this.lx=lerp(this.lx||0,tx,Math.min(1,dt*4));this.ly=lerp(this.ly||0,ty,Math.min(1,dt*4));
    b.neck_01.rotation.set(-c.sp*.4+this.ly*.4,this.lx*.4,0);b.head.rotation.set(-c.sp*.3+this.ly*.6+Math.sin(t*.7+this.hip*90)*.02,this.lx*.6+Math.sin(t*.43+this.hip*70)*.05,Math.sin(t*.31+this.hip*30)*.03);
    if(this.talk>0){this.talk-=dt;b.head.rotation.x+=Math.sin(t*9)*.035;b.head.rotation.z+=Math.sin(t*5.3)*.03}
    const w=c.wv||0,o1=c.one||0;
    b.upperarm_l.rotation.set((c.sw)*(1-o1)+s*amp*.75,0,-c.ar);
    b.upperarm_r.rotation.set(c.sw*(1-w)-s*amp*.75,0,lerp(c.ar,-1.75,w));
    b.lowerarm_l.quaternion.setFromAxisAngle(this.el,c.el*(1-o1)+o1*.2+run*mv*1.1);
    b.lowerarm_r.quaternion.setFromAxisAngle(this.er,lerp(c.el+run*mv*1.1,.5+Math.sin(t*8)*.45,w));
    for(const n in b)if(/^(index|middle|ring|pinky)_0[123]_[lr]$/.test(n))b[n].rotation.z=(/_l$/.test(n)?-1:1)*.22}
  lookAt(v){const p=this.g.position,a=Math.atan2(v.x-p.x,v.z-p.z)-this.g.rotation.y,y=p.y+(this.cur.hip>.5?this.hip*1.75:.85);this.look.set(Math.atan2(Math.sin(a),Math.cos(a)),-Math.atan2(v.y-y,Math.hypot(v.x-p.x,v.z-p.z)))}
}

/* ---- beasts: one animated animal, dressed as a wolf or as the Nian ---- */
let furTex;
function furGeo(g){ // smooth normals, so that fur can grow outwards
  const n=g.clone(),p=n.attributes.position,m={},N=new Float32Array(p.count*3),a=V3(),b=V3(),c=V3();const k=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const f=b.sub(a).cross(c.sub(a));for(let j=0;j<3;j++)(m[k(i+j)]??=V3()).add(f)}
  for(const q in m)m[q].normalize();for(let i=0;i<p.count;i++)m[k(i)].toArray(N,i*3);n.setAttribute('normal',new T3.BufferAttribute(N,3));return n}
class Beast{
  constructor(kind){this.kind=kind;const nian=kind=='nian',src=A.beast,o=T3.SkeletonUtils.clone(src.scene);this.g=new T3.Group();this.o=o;this.g.add(o);const sc=nian?.036:.0118;o.scale.set(sc*(nian?1.35:1),sc,sc);
    let sk;o.traverse(m=>{if(m.isSkinnedMesh)sk=m});A.furG??=furGeo(sk.geometry);sk.geometry=A.furG;sk.frustumCulled=false;sk.castShadow=true;
    const base=nian?'#1c0a07':'#4c4843',tip=nian?'#3d150c':'#8a8377',map=sk.material.map,layers=nian?18:14,len=nian?5.5:2.4;
    const mk=(h)=>{const m=std({roughness:.95,map,side:T3.FrontSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uH:{value:h},uL:{value:len},cA:{value:lin(base)},cB:{value:lin(tip)}});
      s.vertexShader='uniform float uH,uL;varying vec3 vP0;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP0=position;float body=smoothstep(8.,30.,position.y);transformed+=objectNormal*uH*uL*(.35+.65*body)*(1.-.68*smoothstep(43.,56.,position.z));transformed.z-=uH*uH*uL*.7*(1.-smoothstep(40.,54.,position.z));transformed.y-=uH*uH*uL*.35;');
      s.fragmentShader='uniform float uH;uniform vec3 cA,cB;varying vec3 vP0;\nfloat h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <map_fragment>',`float g=dot(texture2D(map,vUv).rgb,vec3(.33));
      ${h>0?`vec3 q=vP0*${nian?'1.9':'3.2'};q.z*=.3;float r=h3(floor(q));vec3 f=fract(q)-.5;if(r<uH*.95||length(f)>.62-uH*.35)discard;`:''}
      diffuseColor.rgb=mix(cA,cB,clamp(g*1.4+uH*.35-.15,0.,1.))*(.22+.78*max(uH,.62*smoothstep(42.,54.,vP0.z)*smoothstep(44.,52.,vP0.y)))*(.75+.5*h3(floor(vP0*.4)));`)};m.customProgramCacheKey=()=>'fur'+kind+(h>0);m.defines={...m.defines};return m};
    sk.material=mk(0);for(let i=1;i<=layers;i++){const s=new T3.SkinnedMesh(sk.geometry,mk(i/layers));s.bind(sk.skeleton,sk.bindMatrix);s.frustumCulled=false;s.castShadow=false;s.receiveShadow=true;sk.parent.add(s)}
    const head=this.head=sk.skeleton.bones.find(b=>/Head/i.test(b.name));this.eyes=[];const col=nian?'#ff3010':'#ffd060';
    // place things in model space, then hang them on the head bone
    o.updateWorldMatrix(true,true);const put=(m,x,y,z,s)=>{m.position.set(x,y,z);m.scale.multiplyScalar(s);const w=new T3.Group();sk.parent.add(w);w.add(m);w.updateWorldMatrix(true,true);head.attach(m);sk.parent.remove(w)};
    for(const s of[-1,1]){const e=mesh(new T3.SphereGeometry(1,10,8),new T3.MeshBasicMaterial({color:new T3.Color(col).multiplyScalar(nian?3:1.6),fog:false}),0,0,0,null,false);put(e,s*Beast.EYE[0],Beast.EYE[1],Beast.EYE[2],nian?1.5:1.05);const gl=glow(col,nian?9:6,.8);put(gl,s*(Beast.EYE[0]+.7),Beast.EYE[1]+.4,Beast.EYE[2]+3,1);this.eyes.push(e,gl)}
    if(nian){const hm=std({color:'#6e5f45',roughness:.6});for(const s of[-1,1]){const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(V3(s*(3+t*11-t*t*5),t*21,-t*t*15+2))}const cv=new T3.CatmullRomCurve3(pts),hg=new T3.TubeGeometry(cv,24,2.5,10);const pp=hg.attributes.position;for(let i=0;i<=24;i++){const c=cv.getPointAt(i/24),k=(1-i/24*.93)*(1+.09*Math.sin(i*2.6));for(let j=0;j<=10;j++){const n=i*11+j;pp.setXYZ(n,c.x+(pp.getX(n)-c.x)*k,c.y+(pp.getY(n)-c.y)*k,c.z+(pp.getZ(n)-c.z)*k)}}hg.computeVertexNormals();put(mesh(hg,hm),0,Beast.EYE[1]+4,Beast.EYE[2]-9,1)}
      const tm=std({color:'#e9e0c8',roughness:.3});for(const s of[-1,1])for(const[z,l]of[[7,5],[3.4,3.4]]){const c=mesh(new T3.ConeGeometry(.75,l,8),tm);c.rotation.x=Math.PI;put(c,s*(z>5?2.6:4.2),Beast.EYE[1]-11.6-l*.3,Beast.EYE[2]+z,1)}}
    this.mx=new T3.AnimationMixer(o);this.ac={};for(const c of src.animations){this.ac[c.name]=this.mx.clipAction(c)}for(const k in this.ac){this.ac[k].play();this.ac[k].weight=0}this.sp=0;this.state='idle'}
  update(dt){const n=this.kind=='nian',w=n?2.6:1.5,r=n?6:4.2,s=this.sp,run=smooth(w,r,s),wk=smooth(0,w*.4,s)*(1-run),id=1-Math.max(run,smooth(0,w*.4,s));this.ac.Survey.weight=0;this.ac.Walk.weight=wk+id;this.ac.Run.weight=run;this.ac.Walk.timeScale=s<.2?.06:clamp(s/w,.5,1.6);this.ac.Run.timeScale=n?.75:1;this.mx.update(dt)}
}
Beast.EYE=[6.1,65.3,55];

/* ---- the coach ---- */
const BUS={floor:.95};
function makeBus(inside){
  const g=new T3.Group(),F=BUS.floor;
  const skinT=canvasTex(1024,256,(c,w,h)=>{c.fillStyle='#e8e6df';c.fillRect(0,0,w,h);c.fillStyle='#b3211b';c.beginPath();c.moveTo(0,h*.55);c.bezierCurveTo(w*.3,h*.5,w*.5,h*.95,w,h*.3);c.lineTo(w,h*.62);c.bezierCurveTo(w*.6,h*1.1,w*.3,h*.72,0,h*.8);c.fill();c.fillStyle='#d9a23a';c.beginPath();c.moveTo(0,h*.82);c.bezierCurveTo(w*.3,h*.75,w*.55,h*1.12,w,h*.66);c.lineTo(w,h*.7);c.bezierCurveTo(w*.55,h*1.16,w*.3,h*.8,0,h*.86);c.fill();c.fillStyle='#8f1712';c.font='700 58px "Noto Sans SC","Microsoft YaHei",sans-serif';c.fillText('云山旅行',w*.36,h*.36);c.font='600 22px sans-serif';c.fillText('YUNSHAN TRIPS',w*.365,h*.48);speckle(c,w,h,2600,['rgba(60,50,40,.10)','rgba(0,0,0,.05)'],3);const d=c.createLinearGradient(0,h*.7,0,h);d.addColorStop(0,'rgba(80,66,48,0)');d.addColorStop(1,'rgba(80,66,48,.55)');c.fillStyle=d;c.fillRect(0,0,w,h)});
  const out=std({map:skinT,roughness:.32,metalness:.12}),white=std({color:'#e4e2da',roughness:.35,metalness:.1}),dark=std({color:'#121315',roughness:.55}),chrome=std({color:'#c9cdd0',metalness:.85,roughness:.25}),red=std({color:'#a81e18',roughness:.35});
  const inn=std({color:'#b9b6ac',roughness:.75}),pan=std({color:'#8f949a',roughness:.8});
  const glass=std({color:'#0e1518',roughness:.06,metalness:.2,transparent:true,opacity:inside?.13:.9,envMapIntensity:1.4,depthWrite:!inside});
  const L=11,W2=1.25;
  for(const s of[-1,1]){// side walls with real window openings
    const lo=mesh(new T3.PlaneGeometry(L-.3,1.52),out,s*(W2+.015),F+.09,0,g);lo.rotation.y=s*Math.PI/2;box(.05,1.5,L-.1,inn,s*(W2-.02),F+.09,0,g);
    box(.09,.36,L,white,s*W2,F+1.86,0,g);for(let i=0;i<=8;i++)box(.085,.86,i%8?.09:.34,i%8?dark:white,s*W2,F+1.26,-L/2+.17+i*(L-.34)/8,g);
    const gl=mesh(new T3.PlaneGeometry(L-.3,.84),glass,s*(W2-.005),F+1.26,0,g,!inside);gl.rotation.y=s*Math.PI/2;gl.material.side=T3.DoubleSide;
    for(const z of[-3.5,3.2]){const w=new T3.Group();const ty=mesh(new T3.TorusGeometry(.37,.145,14,30),dark,0,0,0,w);ty.scale.z=1.15;mesh(new T3.CylinderGeometry(.29,.29,.16,24),chrome,0,0,0,w).rotation.x=Math.PI/2;for(let i=0;i<8;i++)mesh(new T3.CylinderGeometry(.025,.025,.05,6),dark,Math.cos(i*.785)*.15,Math.sin(i*.785)*.15,.09,w).rotation.x=Math.PI/2;w.rotation.y=s*Math.PI/2;w.position.set(s*1.12,.5,z);g.add(w);const ar=mesh(new T3.CylinderGeometry(.66,.66,.05,30,1,false,-Math.PI/2,Math.PI),dark,s*(W2+.01),.55,z,g);ar.rotation.set(0,0,Math.PI/2);ar.rotation.order='ZXY'}
    const mr=mesh(roundBox(.24,.44,.13,.05),dark,s*1.52,F+1.42,-5.75,g);mr.rotation.y=s*.2;box(.3,.05,.05,dark,s*1.4,F+1.72,-5.62,g);
  }
  const rs=new T3.Shape();rs.moveTo(-W2-.045,0);rs.quadraticCurveTo(-W2,.24,-.9,.3);rs.lineTo(.9,.3);rs.quadraticCurveTo(W2,.24,W2+.045,0);rs.lineTo(-W2-.045,0);const roof=mesh(new T3.ExtrudeGeometry(rs,{depth:L,bevelEnabled:false,curveSegments:10}),white,0,F+2.02,-L/2,g);
  const ac=mesh(roundBox(1.7,.22,2.6,.09),white,0,F+2.4,1.5,g);
  box(2.5,.07,L,inside?std({map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#5b5f63';c.fillRect(0,0,w,h);speckle(c,w,h,9000,['#6d7276','#4a4d50','#7d8388'],2)},true,[3,12]),roughness:.7}):dark,0,F-.02,0,g);box(2.42,.5,L-.3,dark,0,.62,0,g);
  // front and back
  const fr=mesh(roundBox(2.58,1.36,.22,.12),white,0,F+.0,-L/2-.03,g),fs=mesh(new T3.PlaneGeometry(2.3,.3),red,0,F+.42,-L/2-.21,g);fs.rotation.y=Math.PI;
  for(const s of[-1,1]){box(.15,1.5,.16,white,s*1.2,F+1.35,-L/2,g)}box(2.5,.3,.18,white,0,F+2.03,-L/2,g);
  const wsM=glass.clone();wsM.opacity=inside?.07:.86;const ws=mesh(new T3.PlaneGeometry(2.3,1.32),wsM,0,F+1.27,-L/2-.03,g,!inside);ws.rotation.y=Math.PI;
  box(2.2,.22,.12,dark,0,F-.36,-L/2-.13,g);
  const sign=mesh(new T3.PlaneGeometry(1.1,.2),new T3.MeshBasicMaterial({map:canvasTex(256,48,c=>{c.fillStyle='#120404';c.fillRect(0,0,256,48);c.fillStyle='#ff5a2a';c.font='700 34px "Noto Sans SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.fillText('旅游 88',128,36)})}),0,F+1.98,-L/2-.1,g,false);sign.rotation.y=Math.PI;
  g.lamps=[];for(const s of[-1,1]){const hl=mesh(roundBox(.42,.24,.1,.08),std({color:'#dfe6ea',roughness:.1,metalness:.3,emissive:'#fff2d8',emissiveIntensity:0}),s*.95,F-.05,-L/2-.17,g);const tl=mesh(roundBox(.16,.5,.06,.04),std({color:'#7a0f0a',roughness:.25,emissive:'#ff2010',emissiveIntensity:.15}),s*1.1,F+.1,L/2+.08,g);const bl=mesh(roundBox(.15,.15,.06,.04),std({color:'#a05a10',emissive:'#ff9020',emissiveIntensity:0}),s*1.1,F-.3,L/2+.08,g),b2=mesh(roundBox(.12,.14,.06,.03),bl.material,s*1.2,F-.05,-L/2-.16,g);g.lamps.push(hl);g.blink=bl.material;if(s<0)g.lamp1=hl.material;else g.lamp2=hl.material}
  mesh(roundBox(2.56,1.5,.2,.1),white,0,F+.1,L/2,g);mesh(roundBox(2.56,.5,.2,.1),white,0,F+1.9,L/2,g);const bw=mesh(new T3.PlaneGeometry(2.3,.8),glass,0,F+1.25,L/2+.02,g,!inside);
  box(1.0,.24,.03,std({color:'#1646a8',roughness:.4}),0,F-.15,L/2+.12,g);
  if(!inside)return g;
  // the cabin
  const fab=std({map:canvasTex(256,256,(c,w,h)=>{c.fillStyle='#26406b';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){c.fillStyle=(x/32+y/32)%2?'#c69a3f':'#9d2b2b';c.beginPath();c.arc(x+16+(y/32%2)*8,y+16,4,0,7);c.fill();c.strokeStyle='#3b5d95';c.beginPath();c.arc(x+16,y+16,12,0,7);c.stroke()}speckle(c,w,h,16000,['rgba(0,0,0,.18)','rgba(255,255,255,.08)'],1.6)},true,[2.2,2.2]),roughness:.95}),cloth=std({map:canvasTex(128,128,(c,w,h)=>{c.fillStyle='#e9e5da';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){c.fillStyle='rgba(120,110,95,.05)';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}c.fillStyle='#b3211b';c.font='700 30px "Noto Sans SC",sans-serif';c.textAlign='center';c.fillText('旅游',64,74)},true),roughness:.9});
  const sg=new T3.Group();const cu=mesh(roundBox(.43,.13,.46,.05),fab,0,.45,0,sg);const bk=mesh(roundBox(.43,.7,.11,.05),fab,0,.8,.25,sg);bk.rotation.x=.13;const hd=mesh(roundBox(.36,.24,.135,.05),cloth,0,1.03,.278,sg);hd.rotation.x=.13;box(.4,.36,.36,dark,0,.2,.02,sg);box(.045,.05,.4,dark,.225,.66,.06,sg);
  const bp=mesh(roundBox(.4,.6,.02,.01),dark,0,.76,.318,sg);bp.rotation.x=.13;
  g.seats=[];sg.updateMatrixWorld(true);const ps=sg.children.map(m=>({g:m.geometry.clone().applyMatrix4(m.matrix),m:m.material}));for(let r=0;r<11;r++)for(const x of[-1.0,-.55,.55,1.0]){if(r==0&&x>0)continue;g.seats.push([x,F,-3.75+r*.84])}
  for(const p of ps){const im=new T3.InstancedMesh(p.g,p.m,g.seats.length);g.seats.forEach((s,i)=>im.setMatrixAt(i,new T3.Matrix4().makeTranslation(...s)));im.castShadow=im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
  for(const s of[-1,1]){const rk=mesh(roundBox(.42,.07,L-1.8,.03),pan,s*1.0,F+1.76,.3,g);box(.03,.09,L-1.8,chrome,s*.79,F+1.8,.3,g);const st=mesh(new T3.PlaneGeometry(.05,L-2),new T3.MeshBasicMaterial({color:'#000'}),s*.86,F+1.72,.3,g,false);st.rotation.x=Math.PI/2;(g.strips??=[]).push(st.material);
    for(let i=0;i<9;i++){const bc=['#3a0c12','#0c1c30','#0f2415','#6a3c08','#1a1230'][i%5];if((i*7+s)%3)mesh(roundBox(.34,.22,.4+(i%3)*.1,.09),std({color:bc,roughness:.85}),s*1.02,F+1.9,-3.4+i*.95,g)}
    for(let i=0;i<9;i++){const cv=new T3.PlaneGeometry(.26,.84,20,1),p=cv.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*75)*.018);cv.computeVertexNormals();const m=mesh(cv,g.cur??=std({color:'#3c080a',roughness:.9,side:T3.DoubleSide}),s*1.15,F+1.26,-L/2+.17+i*(L-.34)/8,g);m.rotation.y=s*Math.PI/2}}
  mesh(roundBox(2.4,.42,.6,.1),dark,0,F+.52,-5.1,g);const sw=mesh(new T3.TorusGeometry(.23,.022,10,32),dark,-.72,F+.93,-4.72,g);sw.rotation.x=-.9;mesh(new T3.CylinderGeometry(.03,.03,.4,8),dark,-.72,F+.8,-4.85,g).rotation.x=.7;
  const clk=mesh(new T3.PlaneGeometry(.3,.09),new T3.MeshBasicMaterial({map:canvasTex(128,40,c=>{c.fillStyle='#050505';c.fillRect(0,0,128,40);c.fillStyle='#ff3a1a';c.font='700 30px monospace';c.textAlign='center';c.fillText('18:42',64,31)})}),0,F+1.93,-5.38,g,false);
  // a red lucky knot swinging from the mirror
  const kn=g.knot=new T3.Group(),rm=std({color:'#c81e18',roughness:.6});kn.position.set(.0,F+1.86,-5.2);mesh(new T3.CylinderGeometry(.004,.004,.2,5),rm,0,-.1,0,kn);for(let i=0;i<4;i++){const q=mesh(new T3.TorusGeometry(.032,.009,8,18),rm,Math.cos(i*1.571+.785)*.028,-.25+Math.sin(i*1.571+.785)*.028,0,kn)}for(let i=0;i<7;i++)mesh(new T3.CylinderGeometry(.003,.004,.16,4),rm,(i-3)*.006,-.39,0,kn);mesh(new T3.SphereGeometry(.013,10,8),std({color:'#d9a23a',metalness:.7,roughness:.3}),0,-.31,0,kn);g.add(kn);
  return g}
