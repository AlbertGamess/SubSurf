// All sound is made here, with no files. Wakes up on the first tap (iPhone too, also with the silent switch on).
let C,out,rev,mus,tag,on=true,timer;const N=()=>C.createGain();let noiseB;
export function wake(){
  if(!C){C=new(window.AudioContext||window.webkitAudioContext)();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    out=N();out.gain.value=on?1:0;const cmp=C.createDynamicsCompressor();out.connect(cmp).connect(C.destination);
    noiseB=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    rev=C.createConvolver();const L=C.sampleRate*1.3|0,b=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const q=b.getChannelData(c);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)}rev.buffer=b;const rg=N();rg.gain.value=.28;rev.connect(rg).connect(out);
    mus=N();mus.gain.value=.16;mus.connect(out);mus.connect(rev);
    // a silent loop lets the iPhone play sound with the switch on silent
    const n=2205,w=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>[...t].forEach((c,i)=>w.setUint8(o+i,c.charCodeAt()));s(0,'RIFF');w.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,1,true);w.setUint32(24,22050,true);w.setUint32(28,44100,true);w.setUint16(32,2,true);w.setUint16(34,16,true);s(36,'data');w.setUint32(40,n*2,true);
    tag=new Audio(URL.createObjectURL(new Blob([w.buffer],{type:'audio/wav'})));tag.loop=true;tag.playsInline=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch{}}
  if(C.state!='running')C.resume().catch(()=>{});if(tag.paused)tag.play().catch(()=>{})}
export const setOn=v=>{on=v;if(out)out.gain.value=v?1:0;if(!v)try{speechSynthesis.cancel()}catch{}};export const isOn=()=>on;
export function say(t,lang,rate=1,pitch=1.1){if(!on)return;try{const s=speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=lang=='es'?'es-ES':'en-US';const v=s.getVoices().find(v=>v.lang.replace('_','-').startsWith(lang=='es'?'es-ES':'en-US'));if(v)u.voice=v;u.rate=rate;u.pitch=pitch;s.speak(u)}catch{}}
const at=p=>{const g=N();if(p){const n=C.createPanner();n.panningModel='HRTF';n.distanceModel='inverse';n.refDistance=1.6;n.rolloffFactor=1.1;if(n.positionX){n.positionX.value=p[0];n.positionY.value=p[1];n.positionZ.value=p[2]}else n.setPosition(...p);g.connect(n);n.connect(out);n.connect(rev)}else{g.connect(out);g.connect(rev)}return g};
export function ear(x,y,z,fx,fz){if(!C)return;const l=C.listener;if(l.positionX){l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z;l.forwardX.value=fx;l.forwardY.value=0;l.forwardZ.value=fz;l.upY.value=1}else{l.setPosition(x,y,z);l.setOrientation(fx,0,fz,0,1,0)}}
const noise=(to,t,d,f,q,v,type='bandpass',f2)=>{const s=C.createBufferSource();s.buffer=noiseB;const b=C.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;const g=N();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.02,d*.3));g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(b).connect(g).connect(to);s.start(t,Math.random());s.stop(t+d+.02)};
const tone=(to,t,d,f,v,type='sine',f2)=>{const o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);const g=N();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(to);o.start(t);o.stop(t+d+.02)};
const S={
  step(p,v=1){const g=at(p),t=C.currentTime;noise(g,t,.09,170+Math.random()*60,1,.5*v,'lowpass');tone(g,t,.07,95,.22*v,'sine',55);noise(g,t+.015,.05,1900,1,.03*v)},
  creak(p){const g=at(p),t=C.currentTime;for(let i=0;i<16;i++)tone(g,t+i*.026+Math.random()*.01,.03,240+i*13+Math.random()*50,.05,'sawtooth');noise(g,t,.5,900,3,.05)},
  swish(p){const g=at(p),t=C.currentTime;noise(g,t,.42,1500,.7,.35,'bandpass',4200);for(let i=0;i<6;i++)tone(g,t+i*.05,.05,2600+Math.random()*900,.02)},
  rustle(p){const g=at(p),t=C.currentTime;for(let i=0;i<3;i++)noise(g,t+i*.16,.14,2600+Math.random()*1500,.8,.3)},
  giggle(p,hi=1,v=1){const g=at(p),t=C.currentTime,n=5+Math.random()*3|0;for(let i=0;i<n;i++){const T=t+i*.135,f=(hi?330:175)*(1.16-i*.035)*(1+Math.random()*.05),o=C.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*1.12,T);o.frequency.exponentialRampToValueAtTime(f*.86,T+.09);const e=N();e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(.5*v*(1-i*.07),T+.015);e.gain.exponentialRampToValueAtTime(.001,T+.1);for(const[q,k,w]of hi?[[420,7,1],[2300,9,.55],[3100,10,.3]]:[[560,6,1],[1500,8,.5],[2500,9,.2]]){const b=C.createBiquadFilter();b.type='bandpass';b.frequency.value=q;b.Q.value=k;const z=N();z.gain.value=w;o.connect(b).connect(z).connect(e)}e.connect(g);o.start(T);o.stop(T+.12);noise(g,T-.02,.05,1800,.8,.1*v)}},
  squeak(p){const g=at(p),t=C.currentTime;for(let i=0;i<3;i++)tone(g,t+i*.11,.08,1900+Math.random()*500,.16,'triangle',2700)},
  tick(){tone(at(),C.currentTime,.05,1250,.12)},
  no(){const g=at(),t=C.currentTime;tone(g,t,.16,260,.22,'triangle',200);tone(g,t+.14,.24,190,.22,'triangle',140)},
  found(){const g=at(),t=C.currentTime;[523,659,784,1047].forEach((f,i)=>{tone(g,t+i*.08,.45,f,.16,'triangle');tone(g,t+i*.08,.6,f*2,.05)})},
  win(){const g=at(),t=C.currentTime;[[392,0],[523,.14],[659,.28],[784,.42],[659,.6],[784,.74],[1047,.9]].forEach(([f,d])=>{tone(g,t+d,.6,f,.17,'triangle');tone(g,t+d,.8,f/2,.1);tone(g,t+d,.5,f*2,.05)})},
  lose(){const g=at(),t=C.currentTime;[440,415,392,330].forEach((f,i)=>tone(g,t+i*.2,.5,f,.16,'triangle'))},
  heart(){const g=at(),t=C.currentTime;tone(g,t,.13,62,.55,'sine',42);tone(g,t+.19,.13,56,.4,'sine',38)},
};
export const play=(n,...a)=>{if(C&&on&&C.state=='running')S[n](...a)};
export function music(kind){clearInterval(timer);if(!kind)return;let i=0;const A=kind=='calm'?[[262,330,392,494],[220,262,330,440],[175,220,262,349],[196,247,294,392]]:[[220,262,330,415],[175,220,262,349],[147,175,220,294],[165,208,247,330]];
  const go=()=>{if(!C||C.state!='running'||!on||document.hidden)return;const c=A[(i/8|0)%4],k=i%8,t=C.currentTime+.05;if(k==0)tone(mus,t,2.6,c[0]/2,.35);if(kind=='calm'?[0,2,3,5,6].includes(k):[0,3,4,6].includes(k)){const f=c[(k*3+(i/8|0))%4]*(kind=='calm'?2:1);tone(mus,t,1.3,f,.3);tone(mus,t,.5,f*3,.05)}i++};timer=setInterval(go,kind=='calm'?330:270)}
