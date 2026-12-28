// Every sound is synthesised here, so there are no audio files to load.
const Snd={ctx:null,on:true};
{
let C,out,noiseBuf,L={};
Snd.init=()=>{
  if(C){C.resume();return}
  try{C=Snd.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  out=C.createGain();out.gain.value=.9;const cp=C.createDynamicsCompressor();out.connect(cp).connect(C.destination);
  noiseBuf=C.createBuffer(1,C.sampleRate*3,C.sampleRate);const d=noiseBuf.getChannelData(0);let b=0;
  for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.35+b*2}
  const loop=(name,f)=>{const g=C.createGain();g.gain.value=0;g.connect(out);f(g);L[name]=g};
  const noise=(type,fr,q)=>{const s=C.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=C.createBiquadFilter();f.type=type;f.frequency.value=fr;f.Q.value=q||.7;s.connect(f);s.start(0,Math.random()*2);return f};
  const lfo=(p,f,a)=>{const o=C.createOscillator(),g=C.createGain();o.frequency.value=f;g.gain.value=a;o.connect(g).connect(p);o.start()};
  loop('engine',g=>{noise('lowpass',150,.5).connect(g);for(const f of[41,62,83]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=f;const l=C.createBiquadFilter();l.frequency.value=130;const k=C.createGain();k.gain.value=.25;o.connect(l).connect(k).connect(g);lfo(o.frequency,.4,2);o.start()}});
  loop('wind',g=>{const n=noise('bandpass',380,.8);lfo(n.frequency,.09,180);n.connect(g)});
  loop('fire',g=>{noise('lowpass',420,.6).connect(g)});
  loop('crickets',g=>{for(const[f,r]of[[4300,17],[4750,13]]){const o=C.createOscillator();o.frequency.value=f;const a=C.createGain();a.gain.value=.5;lfo(a.gain,r,.5);const b=C.createGain();b.gain.value=.5;lfo(b.gain,.7+r/40,.5);o.connect(a).connect(b).connect(g);o.start()}});
  loop('drone',g=>{for(const f of[55,58.3,82.6]){const o=C.createOscillator();o.type='sawtooth';o.frequency.value=f;const l=C.createBiquadFilter();l.frequency.value=220;lfo(l.frequency,.07+f/900,110);o.connect(l).connect(g);o.start()}});
};
Snd.set=(n,v,t=.4)=>{if(C&&L[n])L[n].gain.setTargetAtTime(v,C.currentTime,t)};
Snd.mute=m=>{Snd.on=!m;if(C)out.gain.setTargetAtTime(m?0:.9,C.currentTime,.05);if(m&&window.speechSynthesis)speechSynthesis.cancel()};
const pan=p=>{if(!p)return out;const g=C.createGain(),s=C.createStereoPanner?C.createStereoPanner():C.createGain();if(s.pan)s.pan.value=Math.max(-1,Math.min(1,p.pan));g.gain.value=p.vol;g.connect(s).connect(out);return g};
const burst=(t,type,fr,q,v,len,to,fr2)=>{const s=C.createBufferSource();s.buffer=noiseBuf;const f=C.createBiquadFilter(),g=C.createGain();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(fr,t);if(fr2)f.frequency.exponentialRampToValueAtTime(fr2,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(f).connect(g).connect(to);s.start(t,Math.random()*2,len+.05)};
const curve=(()=>{const c=new Float32Array(256);for(let i=0;i<256;i++)c[i]=Math.tanh((i/128-1)*5);return c})();
const tone=(t,type,fs,v,len,to,o2={})=>{const o=C.createOscillator(),g=C.createGain();o.type=type;fs.forEach(([dt,f],i)=>i?o.frequency.linearRampToValueAtTime(f,t+dt):o.frequency.setValueAtTime(f,t));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(o2.a||.02));g.gain.setValueAtTime(v,t+Math.max(len*(o2.h||.3),(o2.a||.02)+.001));g.gain.exponentialRampToValueAtTime(.0006,t+len);let n=o;if(o2.vib){const l=C.createOscillator(),k=C.createGain();l.frequency.value=o2.vib;k.gain.value=o2.vd||8;l.connect(k).connect(o.frequency);l.start(t);l.stop(t+len)}if(o2.dist){const w=C.createWaveShaper();w.curve=curve;n.connect(w);n=w}if(o2.lp){const f=C.createBiquadFilter();f.frequency.value=o2.lp;n.connect(f);n=f}n.connect(g).connect(to);o.start(t);o.stop(t+len+.05)};
const F={
  step(t,o){burst(t,'bandpass',900+Math.random()*900,.9,.16,.09,o);burst(t+.04,'highpass',2600,.6,.05,.08,o)},
  click(t,o){burst(t,'highpass',2500,1,.3,.03,o)},
  wood(t,o){for(let i=0;i<3;i++)tone(t+i*.06,'triangle',[[0,240-i*30],[.05,130]],.25,.09,o)},
  pick(t,o){tone(t,'sine',[[0,620],[.08,930]],.14,.25,o)},
  good(t,o){[523,659,784,1047].forEach((f,i)=>tone(t+i*.11,'triangle',[[0,f]],.15,.5,o))},
  whistle(t,o){for(const d of[0,.35])tone(t+d,'sine',[[0,1500],[.12,2100],[.26,1750]],.16,.3,o,{vib:22,vd:40,h:.7})},
  howl(t,o){tone(t,'sine',[[0,300],[.6,620],[2,590],[2.9,330]],.3,3,o,{a:.4,h:.6,vib:5,vd:9});tone(t,'triangle',[[0,302],[.6,628],[2,597],[2.9,333]],.08,3,o,{a:.4,h:.6,vib:5.3,vd:10})},
  growl(t,o){tone(t,'sawtooth',[[0,75],[.5,95],[1.1,62]],.2,1.1,o,{dist:1,lp:560,vib:27,vd:16,h:.7})},
  yelp(t,o){tone(t,'triangle',[[0,700],[.07,1250],[.2,520]],.3,.24,o);tone(t+.25,'triangle',[[0,620],[.06,980],[.18,450]],.18,.2,o)},
  bite(t,o){burst(t,'lowpass',900,1,.9,.16,o);F.growl(t,o)},
  roar(t,o){tone(t,'sawtooth',[[0,58],[.4,118],[1.6,84],[2.6,38]],.55,2.7,o,{dist:1,lp:700,vib:21,vd:24,a:.15,h:.6});tone(t,'square',[[0,44],[.5,72],[2.4,33]],.3,2.6,o,{lp:300,a:.1,h:.6});burst(t,'bandpass',500,.8,.7,2.3,o,180)},
  thump(t,o){tone(t,'sine',[[0,90],[.18,34]],.6,.25,o)},
  heart(t,o){tone(t,'sine',[[0,66],[.1,40]],.6,.16,o);tone(t+.2,'sine',[[0,58],[.1,36]],.42,.16,o)},
  bang(t,o){burst(t,'lowpass',5200,.7,1,.13,o,300);tone(t,'sine',[[0,150],[.08,45]],.5,.12,o)},
  brake(t,o){tone(t,'sawtooth',[[0,1250],[.5,1420],[1.6,900]],.09,1.7,o,{vib:40,vd:60,h:.8,lp:3000});burst(t,'bandpass',2200,3,.6,1.7,o,900)},
  crash(t,o){for(const[d,v]of[[0,1.4],[.35,1],[.8,1.2],[1.35,.7]]){burst(t+d,'lowpass',2600,.6,v,.7,o,90);tone(t+d,'square',[[0,130],[.25,38]],.4*v,.4,o,{dist:1,lp:800})}for(let i=0;i<26;i++)tone(t+Math.random()*1.7,'sine',[[0,2500+Math.random()*4500]],.05,.16,o)},
  ring(t,o){tone(t,'sine',[[0,3350]],.09,6.5,o,{h:.1})},
  owl(t,o){for(const[d,l]of[[0,.2],[.4,.14],[.62,.5]])tone(t+d,'sine',[[0,400],[l*.5,415],[l,370]],.17,l+.08,o,{a:.04,h:.6})},
  twig(t,o){burst(t,'bandpass',2400,2,.8,.05,o);burst(t+.07,'bandpass',1500,2,.4,.06,o)},
  hit(t,o){tone(t,'sine',[[0,110],[1.2,28]],.8,1.5,o);burst(t,'lowpass',300,1,.6,1.2,o,60)},
  sting(t,o){for(const f of[392,415,554,587])tone(t,'sawtooth',[[0,f],[1.4,f*1.03]],.07,1.6,o,{lp:2400,vib:7,vd:7,a:.01,h:.5})},
  pluck(t,o,f=440,v=.25){const N=Math.round(C.sampleRate/f),len=C.sampleRate*2.4|0,b=C.createBuffer(1,len,C.sampleRate),d=b.getChannelData(0);for(let i=0;i<N;i++)d[i]=Math.random()*2-1;for(let i=N;i<len;i++)d[i]=(d[i-N]+(d[i-N+1]||0))*.498;const s=C.createBufferSource(),g=C.createGain();g.gain.value=v;s.buffer=b;s.connect(g).connect(o);s.start(t)}
};
Snd.play=(n,p,...a)=>{if(!C||!Snd.on||(p&&p.vol<.01))return;try{F[n](C.currentTime+.01,pan(p),...a)}catch(e){}};
// a calm zither-like tune: played on the bus and at sunrise
let tune=0,ti=0,tt=0;const P=[293.7,329.6,392,440,493.9,587.3,659.3,784],M=[4,5,3,-1,2,3,4,-1,6,5,4,3,-1,2,0,-1,3,4,5,-1,7,6,5,-1,4,3,2,3,-1,1,0,-1];
Snd.tune=v=>{tune=v;if(C)tt=C.currentTime};
Snd.tick=()=>{if(!C||!tune||!Snd.on)return;if(tt<C.currentTime-1)tt=C.currentTime;while(tt<C.currentTime+.2){const m=M[ti++%M.length],t=Math.max(tt,C.currentTime);if(m>=0){F.pluck(t,out,P[m],tune);if(ti%8==1)F.pluck(t,out,P[m]/4,tune)}tt+=.36}};
let voices=[];const gv=()=>{voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))};if(window.speechSynthesis){gv();speechSynthesis.onvoiceschanged=gv}
Snd.say=(txt,o)=>{if(!Snd.on||!window.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(txt);u.lang='en-US';u.pitch=o.pitch;u.rate=o.rate||1.05;
  const f=voices.filter(v=>/female|samantha|zira|aria|jenny|karen|susan|google us/i.test(v.name)),m=voices.filter(v=>/\bmale|daniel|david|mark|guy|alex|fred/i.test(v.name)&&!/female/i.test(v.name));
  const l=(o.f?f:m);const v=l[(o.i||0)%Math.max(1,l.length)]||voices[(o.i||0)%Math.max(1,voices.length)];if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}};
}
