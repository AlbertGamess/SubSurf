// All sounds are made here with WebAudio. The silent <audio> loop lets iPhones play them with the mute switch on.
export class Sound{
 unlock(){
  if(!this.c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
   const c=this.c=new A();this.m=c.createGain();this.m.gain.value=.8;const k=c.createDynamicsCompressor();this.m.connect(k).connect(c.destination);
   const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=n;
   const noise=(type,f,q)=>{const s=c.createBufferSource();s.buffer=n;s.loop=true;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(b).connect(g).connect(this.m);s.start();return{b,g}};
   this.wind=noise('bandpass',700,.5);this.skid=noise('bandpass',1900,5);this.jet=noise('lowpass',900,1);this.dirt=noise('lowpass',300,1);
   const e=this.e={g:c.createGain(),f:c.createBiquadFilter(),o:[]};e.g.gain.value=0;e.f.type='lowpass';e.f.frequency.value=600;const ws=c.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++)cv[i]=Math.tanh((i-128)/128*2.6);ws.curve=cv;ws.connect(e.f).connect(e.g).connect(this.m);
   for(const[r,t,v]of[[.5,'sawtooth',.34],[1,'sawtooth',.3],[1.507,'square',.1],[2.01,'triangle',.22],[.25,'sine',.4]]){const o=c.createOscillator(),g=c.createGain();o.type=t;g.gain.value=v;o.connect(g).connect(ws);o.start();e.o.push([o,r])}
   try{const N=8000,b=new Uint8Array(44+N),w=new DataView(b.buffer),s=(o,x)=>[...x].forEach((q,i)=>b[o+i]=q.charCodeAt(0));s(0,'RIFF');w.setUint32(4,36+N,1);s(8,'WAVEfmt ');w.setUint32(16,16,1);w.setUint16(20,1,1);w.setUint16(22,1,1);w.setUint32(24,8000,1);w.setUint32(28,8000,1);w.setUint16(32,1,1);w.setUint16(34,8,1);s(36,'data');w.setUint32(40,N,1);b.fill(128,44);const a=this.a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.setAttribute('playsinline','')}catch{}
   document.addEventListener('visibilitychange',()=>{if(document.hidden){this.c.suspend();this.a?.pause()}else{this.c.resume();this.a?.play().catch(()=>{})}})}
  if(this.c.state!='running')this.c.resume().catch(()=>{});if(this.a?.paused)this.a.play().catch(()=>{})}
 engine(on){this.on=on}
 set(p,v,t=.06){p.setTargetAtTime(v,this.c.currentTime,t)}
 update(car){if(!this.c)return;const on=car&&this.on,v=on?car.v:0;
  const top=[14,26,40,56,74,99];let g=0;while(g<5&&v>top[g])g++;const lo=g?top[g-1]*.72:0,r=on?Math.min(1,(v-lo)/(top[g]-lo)):0,f=62+r*150+(car?.nit?22:0);
  for(const[o,k]of this.e.o)this.set(o.frequency,f*k,.04);this.set(this.e.f.frequency,500+r*2100+(car?.nit?900:0));this.set(this.e.g.gain,on?.13+r*.09:0,.08);
  this.set(this.wind.g.gain,Math.min(.16,v*v*.000022));this.set(this.wind.b.frequency,500+v*9);this.set(this.skid.g.gain,on&&car.slip?.12:0,.05);this.set(this.jet.g.gain,on&&car.nit?.42:0,.08);this.set(this.dirt.g.gain,on&&Math.abs(car.lat)>9.3&&v>6?.45:0,.05)}
 beep(f,d){if(!this.c)return;const c=this.c,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(this.m);o.start();o.stop(t+d)}
 hit(v){if(!this.c)return;const c=this.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=this.nb;b.type='lowpass';b.frequency.setValueAtTime(1800,t);b.frequency.exponentialRampToValueAtTime(90,t+.3);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);s.connect(b).connect(g).connect(this.m);s.start(t,Math.random());s.stop(t+.4)}
 fan(win){(win?[523,659,784,1047,784,1047]:[523,587,659]).forEach((f,i)=>setTimeout(()=>{this.beep(f,.45);this.beep(f/2,.45)},i*140))}
}
