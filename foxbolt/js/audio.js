// ---------- all music and sound is made live, no audio files ----------
let AC=null,mus,fxB,rev,dl,comp,noiseB,muted=store.get('mute',false),windG,windF,humG,mFilt,duck;
const mtof=m=>440*Math.pow(2,(m-69)/12);
function audioOn(){try{
 if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  AC=new(window.AudioContext||window.webkitAudioContext)();comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.18;
  const mst=AC.createGain();mst.gain.value=muted?0:.72;comp.connect(mst);mst.connect(AC.destination);audioOn.m=mst;
  noiseB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ir=AC.createBuffer(2,AC.sampleRate*2.6,AC.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let l=0;for(let i=0;i<q.length;i++){const k=i/q.length;l+=((Math.random()*2-1)-l)*(.75-.6*k);q[i]=l*Math.pow(1-k,3.2)}}
  rev=AC.createConvolver();rev.buffer=ir;const rg=AC.createGain();rg.gain.value=.55;rev.connect(rg);rg.connect(comp);
  dl=AC.createDelay(1);dl.delayTime.value=.33;const df=AC.createGain();df.gain.value=.36;const dfl=AC.createBiquadFilter();dfl.type='lowpass';dfl.frequency.value=3200;dl.connect(dfl);dfl.connect(df);df.connect(dl);const dg=AC.createGain();dg.gain.value=.4;dfl.connect(dg);dg.connect(comp);dg.connect(rev);
  mFilt=AC.createBiquadFilter();mFilt.type='lowpass';mFilt.frequency.value=18000;mus=AC.createGain();mus.gain.value=.5;mus.connect(mFilt);mFilt.connect(comp);duck=AC.createGain();duck.connect(mus);fxB=AC.createGain();fxB.gain.value=.8;fxB.connect(comp);
  const w=AC.createBufferSource();w.buffer=noiseB;w.loop=true;windF=AC.createBiquadFilter();windF.type='bandpass';windF.Q.value=.7;windF.frequency.value=500;windG=AC.createGain();windG.gain.value=0;w.connect(windF);windF.connect(windG);windG.connect(fxB);w.start();
  const h=AC.createOscillator();h.type='sawtooth';h.frequency.value=58;const h2=AC.createOscillator();h2.type='square';h2.frequency.value=117.5;const hf=AC.createBiquadFilter();hf.type='lowpass';hf.frequency.value=900;humG=AC.createGain();humG.gain.value=0;h.connect(hf);h2.connect(hf);hf.connect(humG);humG.connect(fxB);h.start();h2.start();
  // iPhones in silent mode play sound only while an <audio> element is running
  try{const n=2000,b=new Uint8Array(44+n),dv=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));t(0,'RIFF');dv.setUint32(4,36+n,true);t(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,8000,true);dv.setUint32(28,8000,true);dv.setUint16(32,1,true);dv.setUint16(34,8,true);t(36,'data');dv.setUint32(40,n,true);b.fill(128,44);const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.setAttribute('playsinline','');audioOn.a=a}catch(e){}
  M.next=AC.currentTime+.08;setInterval(M.tick,40)}
 if(AC.state!=='running')AC.resume();audioOn.a&&audioOn.a.play().catch(()=>{})}catch(e){}}
function setMute(m){muted=m;store.set('mute',m);if(AC)audioOn.m.gain.setTargetAtTime(m?0:.72,AC.currentTime,.03)}
// one synth voice
function tone(f,t,d,{type='sawtooth',g=.1,a=.005,f0=0,f1=0,q=1,to=0,det=0,out=mus,rv=0,dy=0,ft='lowpass',sus=.6}={}){const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(12,to),t+d);o.detune.value=det;v.gain.setValueAtTime(0.0001,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.setTargetAtTime(g*sus,t+a,.08);v.gain.setTargetAtTime(0,t+d,.05);let n=o;if(f0){const F=AC.createBiquadFilter();F.type=ft;F.Q.value=q;F.frequency.setValueAtTime(f0,t);F.frequency.exponentialRampToValueAtTime(Math.max(40,f1||f0),t+d);o.connect(F);n=F}n.connect(v);v.connect(out);if(rv){const s=AC.createGain();s.gain.value=rv;v.connect(s);s.connect(rev)}if(dy){const s=AC.createGain();s.gain.value=dy;v.connect(s);s.connect(dl)}o.start(t);o.stop(t+d+.35)}
function hiss(t,d,{g=.2,f0=4000,f1=0,q=.7,ft='bandpass',a=.002,out=fxB,rv=0}={}){const s=AC.createBufferSource(),F=AC.createBiquadFilter(),v=AC.createGain();s.buffer=noiseB;s.loop=true;F.type=ft;F.Q.value=q;F.frequency.setValueAtTime(f0,t);if(f1)F.frequency.exponentialRampToValueAtTime(f1,t+d);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(F);F.connect(v);v.connect(out);if(rv){const r=AC.createGain();r.gain.value=rv;v.connect(r);r.connect(rev)}s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
// ---------- songs: key, speed, chords (root, major/minor) and an 8-bar hero tune as [16th step, length, note] ----------
const SONGS=[
 {b:126,k:57,ch:[[0,3],[-4,4],[3,4],[-2,4],[0,3],[-4,4],[5,3],[-2,4]],l:[[[0,6,12],[6,2,14],[8,6,15],[14,2,14]],[[0,6,12],[6,4,8],[12,4,10]],[[0,6,10],[6,2,12],[8,8,7]],[[0,4,10],[4,4,12],[8,8,14]],[[0,6,19],[6,2,17],[8,6,15],[14,2,14]],[[0,6,15],[6,4,12],[12,4,8]],[[0,4,12],[4,4,17],[8,4,20],[12,4,19]],[[0,8,17],[8,8,14]]]},
 {b:118,k:52,ch:[[0,3],[0,3],[-4,4],[-2,4],[0,3],[3,4],[-4,4],[-2,4]],l:[[[0,3,12],[3,3,15],[6,4,19],[12,4,17]],[[0,3,15],[3,3,14],[6,8,12]],[[0,3,12],[3,3,15],[6,4,20],[12,4,19]],[[0,6,17],[6,8,14]],[[0,3,24],[3,3,22],[6,4,19],[12,4,22]],[[0,3,19],[3,3,15],[6,8,14]],[[0,4,15],[4,4,20],[8,4,19],[12,4,15]],[[0,6,14],[6,10,17]]]},
 {b:130,k:54,ch:[[0,3],[-4,4],[3,4],[-2,4],[5,3],[0,3],[-4,4],[-2,4]],l:[[[0,4,19],[4,4,15],[8,4,12],[12,4,15]],[[0,8,20],[8,8,15]],[[0,4,22],[4,4,19],[8,4,15],[12,4,19]],[[0,12,17]],[[0,4,20],[4,4,17],[8,4,12],[12,4,17]],[[0,8,19],[8,8,15]],[[0,4,15],[4,4,12],[8,8,20]],[[0,6,19],[6,10,17]]]},
 {b:112,k:50,ch:[[0,3],[0,3],[-2,4],[-2,4],[-4,4],[-4,4],[-5,4],[-5,4]],l:[[[0,3,12],[3,1,14],[4,4,15],[8,3,14],[11,5,12]],[[0,8,7],[8,2,10],[10,6,12]],[[0,3,14],[3,1,15],[4,4,17],[8,3,15],[11,5,14]],[[0,12,10]],[[0,3,15],[3,1,17],[4,4,20],[8,3,19],[11,5,15]],[[0,8,12],[8,8,15]],[[0,4,14],[4,4,19],[8,8,23]],[[0,12,19]]]},
 {b:140,k:48,ch:[[0,3],[-4,4],[3,4],[-2,4],[0,3],[-4,4],[-7,3],[-5,4]],l:[[[0,4,12],[4,4,19],[8,6,15],[14,2,14]],[[0,4,12],[4,4,20],[8,8,15]],[[0,4,15],[4,4,22],[8,6,19],[14,2,17]],[[0,8,17],[8,8,14]],[[0,4,24],[4,4,19],[8,4,15],[12,4,19]],[[0,4,20],[4,4,15],[8,4,12],[12,4,15]],[[0,8,17],[8,8,20]],[[0,8,23],[8,8,19]]]}];
const M={song:0,step:0,next:0,lv:0,boss:false,volt:false,
 tick(){if(!AC||AC.state!=='running'||document.hidden)return;if(M.next<AC.currentTime-.3)M.next=AC.currentTime+.05;while(M.next<AC.currentTime+.16){M.play(M.step,M.next);M.next+=60/(SONGS[M.song].b*(M.boss?1.06:1))/4;M.step=(M.step+1)%256}},
 play(st,t){const S=SONGS[M.song],s=st%16,bar=(st>>4)%8,[r,th]=M.boss&&bar%2===0?[0,3]:S.ch[bar],k=S.k+r,lv=M.lv,sx=60/S.b/4,B=M.boss,ft=st>>7;
  // drums
  if(lv>0){const kick=B?(s%4===0||s===14||s===7):M.song===3?(s===0||s===6||s===10):s%4===0;if(kick){tone(150,t,.16,{type:'sine',to:42,g:.62,a:.001,sus:.8});hiss(t,.02,{g:.16,f0:3000,out:mus});duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(.35,t);duck.gain.linearRampToValueAtTime(1,t+sx*2.6)}
   if(s===4||s===12){hiss(t,.2,{g:.3,f0:1900,q:.5,out:mus,rv:.25});tone(210,t,.09,{type:'triangle',to:120,g:.2,a:.001})}
   if(s%2===0||lv>1)hiss(t,s%4===2?.1:.035,{g:s%4===2?.12:.055,f0:9500,ft:'highpass',out:mus});
   if(M.song===3||B){if([0,3,6,8,11,14].includes(s)){tone(s%3?120:84,t,.18,{type:'sine',to:s%3?80:55,g:.3,a:.001,rv:.3})}}
   if(bar%4===3&&s>11)tone(230-s*9,t,.12,{type:'sine',to:80,g:.34,a:.001,rv:.3});if(st%128===0){hiss(t,1.8,{g:.24,f0:7000,f1:3000,q:.3,out:mus,rv:.5})}}
  // bass
  if(lv>0){const on=B?true:s%4!==0;if(on)tone(mtof(k-24+(s%8===6?12:0)),t,sx*.85,{type:'sawtooth',g:.19,f0:B?1100:700,f1:180,q:5,out:duck,sus:.7})}else if(s===0)tone(mtof(k-24),t,sx*15,{type:'triangle',g:.2,a:.1,out:duck});
  // pads: warm strings
  if(s===0)for(const n of[0,th,7,12])for(const d of[-9,8])tone(mtof(k+n),t,sx*15.4,{type:'sawtooth',g:.021,a:.28,det:d,f0:lv?1300:800,f1:lv?2400:1300,rv:.5,out:duck,sus:1});
  // sparkling arpeggio
  const ar=[0,7,12,12+th,19,12+th,12,7];if(lv<1?s%2===0:true)tone(mtof(k+12+ar[(st*(M.volt?3:1))%8]+(M.volt?12:0)),t,sx*.6,{type:M.song%2?'square':'triangle',g:M.song%2?.022:.05,f0:3800,f1:900,dy:.35,out:duck,sus:.3});
  // hero tune: horn-like lead, on every other 8 bars, always when things get wild
  if(lv===0?bar<8&&ft===1:(ft===1||lv>1||B))for(const[p,l,n]of S.l[bar])if(p===s){const f=mtof(S.k+n+(B?0:0));for(const d of[-7,6])tone(f,t,l*sx*.92,{type:'sawtooth',g:lv?.062:.03,a:.02,det:d,f0:900,f1:3600,q:1,rv:.35,dy:.3,sus:.85});tone(f/2,t,l*sx*.92,{type:'square',g:.022,a:.02,f0:1400,rv:.2,sus:.8});if(lv>1)tone(f*2,t,l*sx*.7,{type:'triangle',g:.035,dy:.4,rv:.3})}
  if(B&&s%8===0&&bar%2===1)for(const n of[0,7,12])tone(mtof(k-12+n),t,sx*3,{type:'sawtooth',g:.075,a:.012,f0:2400,f1:400,rv:.5})}};
// ---------- sound effects ----------
const on=()=>AC&&AC.state==='running'?AC.currentTime:0,PEN=[0,3,5,7,10];
const SFX={
 rope(){const t=on();if(!t)return;tone(1500,t,.14,{type:'sawtooth',to:180,g:.12,f0:5000,f1:600,q:4,out:fxB,rv:.2});hiss(t,.16,{g:.2,f0:1200,f1:6500,q:1.5});tone(70,t,.12,{type:'sine',to:45,g:.25,out:fxB})},
 fling(){const t=on();if(!t)return;hiss(t,.45,{g:.22,f0:500,f1:3000,q:.9,a:.06})},
 perfect(){const t=on();if(!t)return;[0,7,12,19].forEach((n,i)=>tone(mtof(SONGS[M.song].k+24+n),t+i*.045,.22,{type:'triangle',g:.13,out:fxB,rv:.5,dy:.4}));hiss(t,.6,{g:.24,f0:700,f1:5500,q:.8,a:.05,rv:.3})},
 coin(n){const t=on();if(!t)return;const f=mtof(SONGS[M.song].k+24+PEN[n%5]+12*Math.min(2,n/5|0));tone(f,t,.07,{type:'square',g:.035,out:fxB,f0:6000});tone(f*1.5,t+.05,.16,{type:'triangle',g:.075,out:fxB,rv:.25})},
 smash(n){const t=on();if(!t)return;tone(210,t,.22,{type:'sine',to:38,g:.55,a:.001,out:fxB});hiss(t,.32,{g:.5,f0:2600,f1:300,q:.5,rv:.3});tone(mtof(SONGS[M.song].k+12+PEN[n%5]+12*Math.min(2,n/5|0)),t,.2,{type:'square',g:.07,f0:4000,f1:700,out:fxB,dy:.35});for(let i=0;i<4;i++)tone(R(1800,5200),t+R(.02,.14),.05,{type:'triangle',g:.045,out:fxB,rv:.4})},
 boom(s=1){const t=on();if(!t)return;tone(120,t,.9*s,{type:'sine',to:22,g:.75,a:.002,out:fxB});hiss(t,1.3*s,{g:.6,f0:1400,f1:70,q:.3,ft:'lowpass',rv:.6});hiss(t+.05,.5,{g:.2,f0:5000,f1:800})},
 step(){const t=on();if(!t)return;tone(62,t,.4,{type:'sine',to:24,g:.5,a:.004,out:fxB});hiss(t,.4,{g:.22,f0:260,f1:60,ft:'lowpass',rv:.4})},
 hurt(){const t=on();if(!t)return;tone(420,t,.35,{type:'sawtooth',to:70,g:.24,f0:2600,f1:300,out:fxB});hiss(t,.35,{g:.42,f0:1700,f1:400});[1,1.06].forEach(k=>tone(196*k,t,.25,{type:'square',g:.07,out:fxB}))},
 land(){const t=on();if(!t)return;tone(95,t,.3,{type:'sine',to:30,g:.6,a:.001,out:fxB});hiss(t,.4,{g:.32,f0:700,f1:110,ft:'lowpass',rv:.3})},
 ring(){const t=on();if(!t)return;tone(300,t,.5,{type:'sawtooth',to:1500,g:.1,f0:900,f1:6500,q:3,out:fxB,rv:.4});hiss(t,.5,{g:.22,f0:900,f1:7000,q:1})},
 volt(){const t=on();if(!t)return;tone(55,t,1.1,{type:'sawtooth',to:880,g:.2,f0:300,f1:7000,q:4,out:fxB,rv:.4});for(let i=0;i<9;i++)hiss(t+R(.7),.07,{g:.3,f0:R(2000,8000),q:3});[0,7,12,15,19,24].forEach((n,i)=>tone(mtof(SONGS[M.song].k+12+n),t+.5+i*.05,.6,{type:'sawtooth',g:.06,f0:4000,out:fxB,rv:.6}));tone(90,t+.5,1,{type:'sine',to:24,g:.7,out:fxB})},
 roar(){const t=on();if(!t)return;for(const[f,d]of[[72,0],[76,.02],[109,.03],[145,.05]]){tone(f*1.3,t+d,1.7,{type:'sawtooth',to:f*.5,g:.17,a:.12,f0:380,f1:1100,q:3,out:fxB,rv:.7,sus:.9})}hiss(t,1.8,{g:.3,f0:300,f1:900,q:1.2,a:.2,rv:.7});tone(38,t,1.8,{type:'sine',to:22,g:.6,a:.1,out:fxB})},
 warn(){const t=on();if(!t)return;[0,.16].forEach(d=>tone(640,t+d,.1,{type:'square',g:.055,out:fxB,f0:2400,rv:.3}));tone(90,t,.8,{type:'sawtooth',to:420,g:.09,f0:300,f1:2600,q:5,out:fxB})},
 beam(){const t=on();if(!t)return;tone(900,t,.5,{type:'sawtooth',to:80,g:.15,f0:5000,f1:300,q:3,out:fxB,rv:.4});hiss(t,.6,{g:.3,f0:3500,f1:300,q:.8,rv:.3})},
 charge(){const t=on();if(!t)return;tone(110,t,.55,{type:'sawtooth',to:1760,g:.13,f0:500,f1:8000,q:4,out:fxB,rv:.3});hiss(t,.55,{g:.25,f0:400,f1:8000,q:2,a:.4})},
 portal(){const t=on();if(!t)return;[0,4,7,11,14,19,24].forEach((n,i)=>tone(mtof(60+n),t+i*.06,1.2,{type:'triangle',g:.09,out:fxB,rv:.8,dy:.3}));hiss(t,1.4,{g:.3,f0:300,f1:9000,q:.6,a:.7,rv:.5})},
 buy(){const t=on();if(!t)return;[0,4,7,12,16].forEach((n,i)=>tone(mtof(72+n),t+i*.06,.25,{type:'triangle',g:.13,out:fxB,rv:.4}))},
 tap(){const t=on();if(!t)return;tone(660,t,.05,{type:'triangle',to:990,g:.13,out:fxB})},no(){const t=on();if(!t)return;tone(180,t,.14,{type:'square',to:120,g:.07,f0:1500,out:fxB})},
 over(){const t=on();if(!t)return;[12,8,5,0].forEach((n,i)=>tone(mtof(SONGS[M.song].k+n),t+i*.16,.5,{type:'sawtooth',g:.09,f0:2500,f1:500,out:fxB,rv:.6}))}};
