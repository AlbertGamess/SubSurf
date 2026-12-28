// The club: LED wall, crowd, moving lights, glossy lit floor, bloom.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {Dancer} from './dancer.js';
import {venues,wear} from './venues.js';

export async function buildStage(canvas,onProgress){
  const res=await fetch('dancer.json'),rd=res.body.getReader(),parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress(Math.min(1,got/4369195))}
  const b64=JSON.parse(await new Blob(parts).text()).glb,bin=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  const R=new THREE.WebGLRenderer({canvas,powerPreference:'high-performance'});
  R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const S=new THREE.Scene();S.background=new THREE.Color(0x070308);S.fog=new THREE.Fog(0x12060e,6,15);
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(R),.04).texture;
  const cam=new THREE.PerspectiveCamera(38,1,.1,40);
  const U={t:{value:0},beat:{value:0},hot:{value:0},c1:{value:new THREE.Color('#ff4d5e')},c2:{value:new THREE.Color('#ffb52e')},c3:{value:new THREE.Color('#ff7a3c')},spec:{value:new Float32Array(16)}};

  const ld=new GLTFLoader();ld.register(p=>{p.textureLoader=new THREE.TextureLoader();return{name:'plain_textures'}});
  const gltf=await ld.parseAsync(bin.buffer,'');
  gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const m=o.material;m.envMapIntensity=.45;m.metalness=.12;m.side=THREE.FrontSide;for(const k of['map','normalMap'])if(m[k])m[k].anisotropy=8}});
  const tint=(root,c)=>root.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(c)}});
  const c1=clone(gltf.scene),c2=clone(gltf.scene);tint(c1,'#ffb9a0');tint(c2,'#9fd0ff');
  const main=new Dancer(gltf.scene,gltf.animations),bk=[new Dancer(c1,gltf.animations,0),new Dancer(c2,gltf.animations,0,true)];
  S.add(main.g);bk.forEach((d,i)=>{d.home=(i?1:-1);d.g.scale.setScalar(.98);d.g.visible=false;S.add(d.g)});

  // lights
  const spot=(c,i,x,y,z,a)=>{const l=new THREE.SpotLight(c,i,18,a,.6,1.6);l.position.set(x,y,z);l.target.position.set(0,1,0);S.add(l,l.target);return l};
  const key=spot('#ffe3c4',44,1.8,4.8,4.2,.42);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;key.shadow.camera.near=2;key.shadow.camera.far=12;
  const rimL=spot('#fff',120,-3,3.6,-2.6,.6),rimR=spot('#fff',120,3,3.6,-2.6,.6);
  const hem=new THREE.HemisphereLight('#ffd9c9','#2a0f18',.35);S.add(hem);

  // LED wall
  const wall=new THREE.Mesh(new THREE.PlaneGeometry(13,6.2),new THREE.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform float t,beat,hot,spec[16];uniform vec3 c1,c2,c3;
   void main(){vec2 n=vec2(156.,74.),c=floor(v*n)/n,f=fract(v*n)-.5;vec2 p=(c-vec2(.5,.52))*vec2(13.,6.2);float r=length(p),a=atan(p.y,p.x);
    float rays=pow(.5+.5*sin(a*12.+t*.7),3.)*smoothstep(.4,3.5,r);
    float ring=smoothstep(.28,0.,abs(r-beat*4.6))*(1.-beat);
    float bx=abs(c.x-.5)*2.;int i=int(bx*15.99);float h=0.;for(int k=0;k<16;k++)if(k==i)h=spec[k];
    float bar=step(c.y*1.05,h*.8+.03)*step(.18,fract(bx*16.));
    vec3 col=mix(c3*.10,c1*.42,rays)*(.35+.65*(1.-beat))+c2*ring*.8+mix(c1,c2,clamp(c.y*1.8,0.,1.))*bar*.6;
    col+=hot*mix(c2,c3,.5+.5*sin(r*3.-t*6.))*pow(.5+.5*sin(a*6.-t*2.),4.)*.5;
    float dotm=smoothstep(.5,.2,length(f));gl_FragColor=vec4(col*dotm*.5,1.);
    #include <colorspace_fragment>
   }`}));wall.position.set(0,2.9,-5.4);
  const metal=new THREE.MeshStandardMaterial({color:0x55565c,metalness:.9,roughness:.35});const VN=venues(S,U,metal);VN.club.g.add(wall);S.add(VN.club.g);let vn=VN.club;
  const hats={},hb=main.b.head;let hat=null;const hs=1/hb.getWorldScale(new THREE.Vector3()).x;const mats=[];main.model.traverse(o=>{if(o.isMesh){const u={value:new THREE.Color(1,1,1)};mats.push({color:u.value});o.material.onBeforeCompile=s=>{s.uniforms.uT=u;s.fragmentShader='uniform vec3 uT;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float mx=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),w=smoothstep(.3,.5,mx)*step(vMapUv.x,9.);float g=dot(diffuseColor.rgb,vec3(.4,.5,.1));if(uT.r+uT.g+uT.b<2.99)diffuseColor.rgb=mix(diffuseColor.rgb,uT*(.25+g*.9),w);}')}}});

  // crowd silhouettes against the wall
  const N=30,cc=document.createElement('canvas');cc.width=1024;cc.height=320;const x=cc.getContext('2d');x.lineCap='round';x.lineJoin='round';
  for(let k=0;k<4;k++){x.save();x.translate(k*256+128,0);x.fillStyle=x.strokeStyle='#000';
    x.beginPath();x.ellipse(0,150,25,31,0,0,7);x.fill();if(k%2){x.beginPath();x.ellipse(0,158,34,42,0,3.1,6.3);x.fill();x.fillRect(-33,150,14,50);x.fillRect(19,150,14,50)}
    x.fillRect(-11,170,22,30);x.beginPath();x.moveTo(-60,320);x.quadraticCurveTo(-64,205,-34,196);x.quadraticCurveTo(0,186,34,196);x.quadraticCurveTo(64,205,60,320);x.fill();
    x.lineWidth=21;const arm=(s,p)=>{x.beginPath();x.moveTo(48*s,214);x.lineTo(p[0]*s,p[1]);x.lineTo(p[2]*s,p[3]);x.stroke();x.beginPath();x.arc(p[2]*s,p[3]-8,13,0,7);x.fill()};
    if(k===0){arm(1,[78,150,58,60]);arm(-1,[76,150,66,70])}if(k===1)arm(1,[82,150,70,48]);if(k===2){arm(-1,[84,150,50,45])}if(k===3){arm(1,[80,160,36,92]);arm(-1,[80,160,36,92])}x.restore()}
  const ct=new THREE.CanvasTexture(cc);
  const crowd=[];for(let i=0;i<N;i++){const k=i*7%4,g=new THREE.PlaneGeometry(1.15,1.44),uv=g.attributes.uv;for(let j=0;j<4;j++)uv.setX(j,(uv.getX(j)+k)/4);
    const row=i%2,m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:ct,color:row?0x000000:0x000000,alphaTest:.5,fog:false}));m.position.set((i-N/2+.5)*.4+Math.sin(i*9)*.08,.62+row*.12,-4.1-row*.5);m.userData={y:m.position.y,p:Math.sin(i*5.3)*.9};S.add(m);crowd.push(m)}

  // moving heads with visible beams
  const beamGeo=new THREE.ConeGeometry(.75,7,40,1,true);beamGeo.translate(0,-3.5,0);
  const beams=[];for(let i=0;i<6;i++){const col={value:new THREE.Color()},pw={value:1};
    const m=new THREE.Mesh(beamGeo,new THREE.ShaderMaterial({uniforms:{col,pw},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
     vertexShader:'varying vec3 n,e;varying float h;void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
     fragmentShader:'varying vec3 n,e;varying float h;uniform vec3 col;uniform float pw;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.4);gl_FragColor=vec4(col*f*pow(h,1.9)*.2*pw,1.);}'}));
    const lx=(i-2.5)*1.05;m.position.set(lx,5.2,-2.9);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),new THREE.MeshBasicMaterial({fog:false}));bulb.position.copy(m.position);
    S.add(m,bulb);beams.push({m,col,pw,bulb,i})}
  for(const [y,z]of[[5.35,-2.9],[5.65,-2.9]]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,13,10),metal);b.rotation.z=Math.PI/2;b.position.set(0,y,z);S.add(b)}
  for(let i=-18;i<18;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.46,6),metal);b.position.set(i*.36,5.5,-2.9);b.rotation.z=i%2?.75:-.75;S.add(b)}

  // floor: blurred mirror + glowing tiles
  const floor=new Reflector(new THREE.PlaneGeometry(16,13),{textureWidth:512,textureHeight:768,clipBias:.003,multisample:0,shader:{name:'floor',
    uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},...Object.fromEntries(['t','beat','hot','c1','c2','c3'].map(k=>[k,{value:null}]))},
    vertexShader:'uniform mat4 textureMatrix;varying vec4 q;varying vec3 w;void main(){q=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform float t,beat,hot;uniform vec3 c1,c2,c3;varying vec4 q;varying vec3 w;
    float H(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
    void main(){vec2 u=q.xy/q.w,g=w.xz/.8,id=floor(g),f=abs(fract(g)-.5);float edge=max(f.x,f.y),seam=smoothstep(.5,.475,edge);
     vec3 r=vec3(0.);float s=0.;for(int i=-3;i<=3;i++)for(int j=-1;j<=1;j++){float k=exp(-float(i*i)*.18-float(j*j)*.5);r+=texture2D(tDiffuse,u+vec2(float(j)*.004,float(i)*.0065)).rgb*k;s+=k;}r/=s;
     float n=H(id),ph=fract(n*7.+floor(t*0.)+floor(n*4.)*.25),on=pow(max(0.,sin((n+floor(ph*4.)*.25)*6.28+t*.9)),6.);
     vec3 c=n<.34?c1:n<.67?c2:c3;float glow=smoothstep(.1,.5,edge)*.55+.45;
     float fade=smoothstep(6.5,1.5,length(w.xz));
     vec3 o=vec3(.012,.008,.011)+r*.55*(.55+.45*seam)+c*on*glow*seam*(.10+.28*(1.-beat)+hot*.3)*fade;
     o+=c2*smoothstep(.478,.5,edge)*.05*fade;gl_FragColor=vec4(o,1.);
     #include <colorspace_fragment>
    }`}});
  for(const k of['t','beat','hot','c1','c2','c3'])floor.material.uniforms[k]=U[k];
  floor.rotation.x=-Math.PI/2;floor.position.z=-1;S.add(floor);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShadowMaterial({opacity:.6}));sh.rotation.x=-Math.PI/2;sh.position.y=.004;sh.receiveShadow=true;S.add(sh);

  // confetti
  const CN=220,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.05,.032),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.4,metalness:.3}),CN);conf.frustumCulled=false;conf.visible=false;S.add(conf);
  const cp=[...Array(CN)].map(()=>({y:-1})),M=new THREE.Object3D();
  const burst=()=>{conf.visible=true;cp.forEach((p,i)=>{p.x=(Math.random()-.5)*4;p.y=2.8+Math.random()*2.4;p.z=(Math.random()-.6)*3;p.r=Math.random()*6;p.s=2+Math.random()*5;p.v=.7+Math.random()*.7;conf.setColorAt(i,[U.c1,U.c2,U.c3][i%3].value)});conf.instanceColor.needsUpdate=true};

  // spark fountains
  const SN=360,sg=new THREE.BufferGeometry(),sp=new Float32Array(SN*3).fill(-9),sc=new Float32Array(SN*3),sv=[...Array(SN)].map(()=>({l:0}));sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('color',new THREE.BufferAttribute(sc,3));
  const spk=new THREE.Points(sg,new THREE.PointsMaterial({size:.05,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));spk.frustumCulled=false;S.add(spk);let jet=0,si=0;
  const comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));
  const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.3,.5,.9);comp.addPass(bloom);comp.addPass(new OutputPass());
  let dpr=Math.min(devicePixelRatio||1,1.75),W=1,H=1;
  const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(dpr);R.setSize(W,H,false);comp.setPixelRatio(dpr);comp.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
  let czo=0,slow=0,camK=0,crew=0,kick=0;const look=new THREE.Vector3();

  return{main,bk,burst,U,bump(){kick=1},jets(s){jet=Math.max(jet,s)},cam,S,
    place(k){vn=VN[k];for(const n in VN)VN[n].g.visible=n===k;S.fog.color.set(vn.fog);key.intensity=vn.key;hem.intensity=vn.hemi},
    dress(k,c){if(hat)hb.remove(hat);hat=hats[k]??=wear(k);hat.scale.setScalar(hs);hb.add(hat);mats.forEach(m=>m.color.set(c))},
    palette(c){['c1','c2','c3'].forEach((k,i)=>U[k].value.set(c[i]))},
    frame(dt,{beat,bpm,hot,spec,menu,crewOn}){
      const fb=beat-Math.floor(beat);U.t.value+=dt;U.beat.value=fb;U.hot.value+=(hot-U.hot.value)*Math.min(1,dt*3);for(let i=0;i<16;i++)U.spec.value[i]+=(spec[i]-U.spec.value[i])*Math.min(1,dt*18);
      crew+=((crewOn?1:0)-crew)*Math.min(1,dt*2.6);const narrow=Math.min(1,Math.max(0,(W/H-.45)/.9));
      main.update(dt,bpm,fb);
      bk.forEach(d=>{d.g.visible=crew>.03;if(!d.g.visible)return;d.g.position.set(d.home*(.86+narrow*.75+(1-crew)*3.2),0,-1.35);d.update(dt,bpm,fb)});
      for(const m of crowd)m.position.y=m.userData.y+Math.abs(Math.sin((beat+m.userData.p*.12)*Math.PI))*.13;
      vn.tick&&vn.tick(U.t.value,fb);
      if(jet>0||spk.visible){jet-=dt;let live=0;for(let n=jet>0?Math.ceil(dt*230):0;n>0;n--){const i=si++%SN,s=i%2?1:-1,p=sv[i];p.l=.7+Math.random()*.5;p.x=s*1.75;p.y=.05;p.z=-1.2;p.vx=(Math.random()-.5)*.9-s*.15;p.vy=4+Math.random()*2.2;p.vz=(Math.random()-.5)*.6;p.c=[U.c1,U.c2,U.c3][i%3].value}
        for(let i=0;i<SN;i++){const p=sv[i];if(p.l<=0){sp[i*3+1]=-9;continue}live++;p.l-=dt;p.vy-=8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;sp[i*3]=p.x;sp[i*3+1]=p.y;sp[i*3+2]=p.z;const k=Math.min(1,p.l*2)*2.4;sc[i*3]=(p.c.r*.6+.5)*k;sc[i*3+1]=(p.c.g*.6+.4)*k;sc[i*3+2]=(p.c.b*.6+.25)*k}sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true;spk.visible=live>0||jet>0}
      const pal=[U.c1.value,U.c2.value,U.c3.value],T=beat*Math.PI/4;
      for(const b of beams){b.m.rotation.z=Math.sin(T+b.i*.9)*.42-(b.i-2.5)*.05;b.m.rotation.x=.12+Math.cos(T*.5+b.i)*.3;b.col.value.copy(pal[b.i%3]);b.pw.value=(.55+.75*(1-fb))*(1+U.hot.value*.7);b.bulb.material.color.copy(pal[b.i%3]).multiplyScalar(1.6+2*(1-fb))}
      rimL.color.copy(pal[0]);rimR.color.copy(pal[1]);rimL.intensity=rimR.intensity=60+45*(1-fb)+U.hot.value*30;
      if(conf.visible){let live=0;cp.forEach((p,i)=>{if(p.y>-.5){p.y-=p.v*dt;p.r+=p.s*dt;live++}M.position.set(p.x+Math.sin(p.r*.6)*.12,p.y,p.z);M.rotation.set(p.r,p.r*.7,0);M.updateMatrix();conf.setMatrixAt(i,M.matrix)});conf.instanceMatrix.needsUpdate=true;conf.visible=live>0}
      camK+=((menu?1:0)-camK)*Math.min(1,dt*2.2);kick=Math.max(0,kick-dt*5);
      const ph=Math.floor(beat/16)%4,zo=menu?0:ph===1?-.7:ph===3?.35:0;czo+=(zo-czo)*Math.min(1,dt*1.6);const sw=Math.sin(beat*Math.PI/16)*(1+U.hot.value*.5),z=5.7+czo-camK*.35-kick*.07;cam.position.set(sw*.7,1.25+Math.cos(beat*Math.PI/24)*.12,z);look.set(sw*.06,.52+camK*.1,0);cam.lookAt(look);
      comp.render();
      if(dt>.03)slow++;else slow=Math.max(0,slow-1);if(slow>50&&dpr>.8){dpr=Math.max(.75,dpr*.78);slow=-60;size()}
    }}; }
