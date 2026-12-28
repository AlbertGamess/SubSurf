// Dancer: real motion-captured groove underneath, with snappy arm/hip moves layered
// on top for every arrow the player hits. Feet stay planted using leg IK.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion();
// arm directions seen from the front: x = screen right, y = up, z = towards camera
// l/r = arm on the screen left / right: [upper arm, forearm]; hip offset; lean; twist; jump
const P=(l,r,hip,lean=0,twist=0,jump=0,bow=0)=>({l,r,hip,lean,twist,jump,bow});
const LEFT=[
 P([[-1,.45,.1],[-1,.6,.2]],[[.75,-.75,-.15],[-.75,-.35,.45]],[-.12,-.05,0],.2,-.25),
 P([[-1,.05,.3],[-1,.1,.3]],[[-.1,-.1,1],[-1,.1,.35]],[-.14,-.08,0],.14,-.55),
 P([[-.8,-.1,.2],[-.2,1,.15]],[[.8,-.2,.2],[-.1,-1,.2]],[-.13,-.06,0],.16,-.2)];
const flip=p=>{const m=a=>a.map(([x,y,z])=>[-x,y,z]);return P(m(p.r),m(p.l),[-p.hip[0],p.hip[1],p.hip[2]],-p.lean,-p.twist,p.jump,p.bow)};
const MOVES=[LEFT,
 [P([[-.75,-.7,.35],[.35,-.75,.6]],[[.75,-.7,.35],[-.35,-.75,.6]],[0,-.27,-.08],0,0,0,.3),
  P([[-.95,-.35,.1],[-1,-.05,.3]],[[.95,-.35,.1],[1,-.05,.3]],[0,-.24,0],0,.2,0,.08),
  P([[-.55,-.45,.7],[.9,.1,.5]],[[.55,-.45,.7],[-.9,.2,.5]],[0,-.2,0],0,-.2,0,.12)],
 [P([[-.4,1,.05],[-.15,1,.1]],[[.4,1,.05],[.15,1,.1]],[0,.02,0],0,0,.17),
  P([[-.3,1,.1],[-.05,1,.1]],[[.75,-.75,-.15],[-.75,-.35,.45]],[.05,.02,0],-.08,.2,.1),
  P([[-.95,.35,0],[-.2,1,.1]],[[.95,.35,0],[.2,1,.1]],[0,.02,0],0,0,.15)],
 LEFT.map(flip)];
const FINAL=P([[-.6,1,0],[-.5,1,.1]],[[.6,1,0],[.5,1,.1]],[0,-.04,0],0,0,0,-.12);
const KEYS=21, pack=p=>[...p.l.flat(),...p.r.flat(),...p.hip,p.lean,p.twist,p.jump,p.bow,0,0];

export class Dancer{
  constructor(model,clips,offset=0,mirror=false){
    this.g=new THREE.Group();this.g.add(model);this.model=model;this.mirror=mirror;
    const b=n=>model.getObjectByName('mixamorig'+n)||model.getObjectByName('mixamorig:'+n);
    // the character's own right arm is on the screen's left
    this.b={hips:b('Hips'),sp:b('Spine'),sp2:b('Spine2'),head:b('Head'),
      l:[b('RightArm'),b('RightForeArm'),b('RightHand')],r:[b('LeftArm'),b('LeftForeArm'),b('LeftHand')],
      legs:[[b('RightUpLeg'),b('RightLeg'),b('RightFoot')],[b('LeftUpLeg'),b('LeftLeg'),b('LeftFoot')]]};
    this.mx=new THREE.AnimationMixer(model);
    const tp=this.mx.clipAction(clips.find(c=>c.name==='TPose'));tp.play();this.mx.update(.01);this.g.updateMatrixWorld(true);
    for(const s of['l','r']){const [u,f,h]=this.b[s],p=[u,f,h].map(o=>o.getWorldPosition(V()));
      this.b[s].rest={u:u.getWorldQuaternion(Q()),f:f.getWorldQuaternion(Q()),ud:p[1].clone().sub(p[0]).normalize(),fd:p[2].clone().sub(p[1]).normalize()}}
    this.hq=this.b.hips.getWorldQuaternion(Q()).invert();tp.stop();this.act=this.mx.clipAction(clips.find(c=>c.name==='SambaDance'));this.act.play();this.act.time=offset;
    this.touch=[this.b.hips,this.b.sp,this.b.sp2,this.b.head,...this.b.l.slice(0,2),...this.b.r.slice(0,2),...this.b.legs.flat()];
    this.saved=null;this.v=new Float32Array(KEYS);this.x=Float32Array.from(pack(LEFT[0]));this.goal=pack(LEFT[0]);
    this.w=0;this.wv=0;this.hold=0;this.spin=0;this.sad=0;this.count=[0,0,0,0];this.j=0;this.final=false;}
  hit(lane,sec){ if(this.mirror)lane=[3,1,2,0][lane]; const m=MOVES[lane];this.goal=pack(m[this.count[lane]++%m.length]);this.hold=sec;this.sad=0;this.j=1 }
  miss(){this.sad=1;this.hold=0}
  twirl(){if(!this.spin)this.spin=1e-4}
  finish(on){this.final=on;if(on)this.goal=pack(FINAL)}
  rot(b,q){const p=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));b.updateWorldMatrix(false,true)}
  setWorld(b,q,w){const p=b.parent.getWorldQuaternion(Q());b.quaternion.slerp(p.invert().multiply(q),w);b.updateWorldMatrix(false,true)}
  aim(b,c,d){const a=c.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize();this.rot(b,Q().setFromUnitVectors(a,d))}
  update(dt,bpm,beat){
    if(this.saved)this.touch.forEach((b,i)=>b.quaternion.copy(this.saved[i])),this.b.hips.position.copy(this.savedP);
    this.mx.update(dt*bpm/103*(this.final?.02:1)*(1-.5*this.sad));
    this.saved=this.touch.map(b=>b.quaternion.clone());this.savedP=this.b.hips.position.clone();
    // springs
    for(let n=0,h=dt/3;n<3;n++){for(let i=0;i<19;i++){this.v[i]+=((this.goal[i]-this.x[i])*260-this.v[i]*23)*h;this.x[i]+=this.v[i]*h}
      const t=this.hold>0||this.final?1:0;this.wv+=((t-this.w)*(t?320:60)-this.wv*(t?30:16))*h;this.w+=this.wv*h}
    this.hold-=dt;this.sad=Math.max(0,this.sad-dt*1.3);this.j=Math.max(0,this.j-dt*3.2);
    if(this.spin){this.spin+=dt*bpm/60/2;if(this.spin>=1)this.spin=0}
    const e=this.spin,ease=e*e*(3-2*e);this.g.rotation.y=(this.baseY||0)+(this.mirror?-1:1)*ease*Math.PI*2;
    // the captured dance turns a lot: ease it back towards the camera
    this.model.rotation.y=0;this.g.updateMatrixWorld(true);const f=V(0,0,1).applyQuaternion(this.b.hips.getWorldQuaternion(Q()).multiply(this.hq)).applyQuaternion(this.g.getWorldQuaternion(Q()).invert());
    this.model.rotation.y=-.8*f.x/Math.hypot(f.x,f.z||.001);this.g.updateMatrixWorld(true);
    const X=this.x,w=THREE.MathUtils.clamp(this.w,0,1.04),G=this.g.getWorldQuaternion(Q()),B=this.b,sad=Math.sin(Math.min(1,this.sad*1.6)*Math.PI/2);
    const pulse=Math.cos(beat*Math.PI*2)*.5+.5, jump=Math.sin(this.j*Math.PI)*X[17]*w;
    const feet=B.legs.map(l=>({p:l[2].getWorldPosition(V()),q:l[2].getWorldQuaternion(Q())}));
    // hips (clip wanders sideways, so pull it halfway home)
    const hp=B.hips.getWorldPosition(V()),home=this.g.position,dx=(home.x-hp.x)*.6,dz=(home.z-hp.z)*.6;
    const off=V(X[12],X[13]-pulse*.025,X[14]).multiplyScalar(w).applyQuaternion(G);
    hp.add(off).add(V(dx,jump-.05*sad,dz));B.hips.position.copy(B.hips.parent.worldToLocal(hp));B.hips.updateWorldMatrix(false,true);
    const ax=(x,y,z,a)=>Q().setFromAxisAngle(V(x,y,z).applyQuaternion(G),a);
    this.rot(B.sp,ax(0,0,1,X[15]*w).multiply(ax(0,1,0,X[16]*w)).multiply(ax(1,0,0,X[18]*w+.35*sad)));
    this.rot(B.head,ax(1,0,0,.4*sad-X[18]*w*.8).multiply(ax(0,0,1,-X[15]*w*.6)).multiply(ax(0,1,0,-X[16]*w*.5)));
    // legs: two-bone IK back to the captured footsteps
    B.legs.forEach((l,i)=>{const [U,K,F]=l,h=U.getWorldPosition(V()),k=K.getWorldPosition(V()),f=F.getWorldPosition(V()),a=k.distanceTo(h),b=f.distanceTo(k);
      const t=feet[i].p.clone().add(V(dx,jump,dz)),d=t.clone().sub(h),L=Math.min(d.length(),(a+b)*.998);d.normalize();
      const pole=V((i?1:-1)*.35*w,0,1).applyQuaternion(G);const bend=k.clone().sub(h);bend.addScaledVector(d,-bend.dot(d));bend.normalize().lerp(pole.addScaledVector(d,-pole.dot(d)).normalize(),.5).normalize();
      const c=(a*a+L*L-b*b)/(2*a*L),s=Math.sqrt(Math.max(0,1-c*c)),knee=h.clone().addScaledVector(d,a*c).addScaledVector(bend,a*s),foot=h.clone().addScaledVector(d,L);
      this.aim(U,K,knee.clone().sub(h).normalize());this.aim(K,F,foot.sub(K.getWorldPosition(V())).normalize());this.setWorld(F,feet[i].q,1)});
    // arms
    ['l','r'].forEach((s,i)=>{const o=i*6,r=B[s].rest,[U,F]=B[s],sway=Math.sin(beat*Math.PI*2+i*2)*.06;
      const ud=V(X[o],X[o+1]+sway,X[o+2]).normalize(),fd=V(X[o+3],X[o+4]+sway*1.5,X[o+5]).normalize();
      const qu=Q().setFromUnitVectors(r.ud,ud),d2=r.fd.clone().applyQuaternion(qu),qf=Q().setFromUnitVectors(d2,fd).multiply(qu);
      const cw=Math.min(w,1);this.setWorld(U,G.clone().multiply(qu).multiply(r.u),cw);this.setWorld(F,G.clone().multiply(qf).multiply(r.f),cw)});
  } }
