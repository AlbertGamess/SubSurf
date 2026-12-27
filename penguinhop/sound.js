// Penguin Hop: every sound and the music are made here, no files
'use strict';
let AC=null,mst,mus,sfx,rev,musOn=db.get('music',true),sfxOn=db.get('sound',true),nb,mt=0,bar=0,mood=0;
function audio(){if(AC){if(AC.state!=='running')AC.resume().catch(()=>{});return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{AC=new K}catch(e){return}mst=AC.createDynamicsCompressor();mst.threshold.value=-14;mst.connect(AC.destination);mus=AC.createGain();mus.gain.value=musOn?.5:0;sfx=AC.createGain();sfx.gain.value=sfxOn?.9:0;mus.connect(mst);sfx.connect(mst);nb=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 rev=AC.createConvolver();const ib=AC.createBuffer(2,AC.sampleRate*1.8,AC.sampleRate);for(let c=0;c<2;c++){const d=ib.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}rev.buffer=ib;const rg=AC.createGain();rg.gain.value=.35;rev.connect(rg);rg.connect(mst);
 // wind and sea that never stop
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();s.buffer=nb;s.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=.07;l.frequency.value=.13;lg.gain.value=.035;l.connect(lg);lg.connect(g.gain);s.connect(f);f.connect(g);g.connect(sfx);s.start();l.start();audio.w={f,g};mt=AC.currentTime+.1}
const hz=n=>440*Math.pow(2,(n-69)/12);
function tone(f,t,d,v,o={}){if(!AC)return;const a=AC.createOscillator(),g=AC.createGain(),T=AC.currentTime+(o.abs?0:t),S=o.abs?t:T;a.type=o.ty||'sine';a.frequency.setValueAtTime(f,S);if(o.to)a.frequency.exponentialRampToValueAtTime(o.to,S+d);g.gain.setValueAtTime(0,S);g.gain.linearRampToValueAtTime(v,S+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0004,S+d);a.connect(g);const out=o.out||sfx;g.connect(out);if(o.rv)g.connect(rev);a.start(S);a.stop(S+d+.05)}
function hiss(t,d,v,f0,f1,o={}){if(!AC)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),S=o.abs?t:AC.currentTime+t;s.buffer=nb;f.type=o.ty||'bandpass';f.Q.value=o.q||1;f.frequency.setValueAtTime(f0,S);f.frequency.exponentialRampToValueAtTime(f1,S+d);g.gain.setValueAtTime(0,S);g.gain.linearRampToValueAtTime(v,S+(o.a||.008));g.gain.exponentialRampToValueAtTime(.0004,S+d);s.connect(f);f.connect(g);g.connect(o.out||sfx);s.start(S,Math.random());s.stop(S+d+.05)}
const PEN=[0,2,4,7,9,12,14,16,19,21,24],snd={
 hop(n){const k=62+PEN[Math.min(10,n)];tone(hz(k),0,.16,.16,{ty:'triangle',to:hz(k+7)});hiss(0,.09,.07,900,2200)},
 land(n){hiss(0,.13,.24,2600,700);hiss(.02,.1,.12,5200,2500);tone(150,0,.1,.25,{to:70})},
 fish(n){const k=79+PEN[n%8];tone(hz(k),0,.22,.14,{rv:1});tone(hz(k+12),.05,.28,.09,{rv:1})},gold(){[0,4,7,12,16].forEach((n,i)=>tone(hz(76+n),i*.055,.4,.13,{rv:1}))},
 power(){[0,5,9,12,17].forEach((n,i)=>tone(hz(69+n),i*.06,.3,.13,{ty:'triangle',rv:1}))},spring(){tone(170,0,.45,.3,{to:900,ty:'triangle'});tone(90,0,.3,.2,{to:460,ty:'square'})},
 splash(){hiss(0,.9,.5,1800,300,{ty:'lowpass'});hiss(.08,.6,.2,4200,1200)},crack(){for(let i=0;i<6;i++)hiss(i*.05+R(.02),.05,.3,R(2500,5200),900,{q:4});tone(900,0,.12,.1,{to:200,ty:'square'})},
 bump(){tone(220,0,.18,.3,{to:80});hiss(0,.12,.25,3500,800);tone(1300,.02,.3,.07,{rv:1})},pop(){tone(420,0,.12,.28,{to:1500});hiss(0,.1,.15,3000,7000)},
 bark(k=1){for(let i=0;i<2;i++){const t=i*.21;if(!AC)return;const S=AC.currentTime+t,a=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();a.type='sawtooth';a.frequency.setValueAtTime(210,S);a.frequency.linearRampToValueAtTime(290,S+.05);a.frequency.linearRampToValueAtTime(150,S+.17);f.type='bandpass';f.frequency.value=760;f.Q.value=1.6;g.gain.setValueAtTime(0,S);g.gain.linearRampToValueAtTime(.5*k,S+.02);g.gain.exponentialRampToValueAtTime(.001,S+.18);a.connect(f);f.connect(g);g.connect(sfx);g.connect(rev);a.start(S);a.stop(S+.2)}},
 whale(){tone(260,0,1.1,.2,{to:620,rv:1,a:.15});tone(263,.5,1.2,.15,{to:330,rv:1,a:.2});hiss(0,.8,.2,1200,400)},rocket(d){hiss(0,d,.3,500,1100,{a:.2});tone(80,0,d,.2,{ty:'sawtooth',to:150,a:.2})},slide(){hiss(0,2.6,.16,1500,3200,{a:.2})},
 lose(){[72,69,65,60].forEach((n,i)=>tone(hz(n),i*.16,.35,.17,{ty:'triangle',rv:1}))},win(){[67,72,76,79,84].forEach((n,i)=>tone(hz(n),i*.09,.5,.15,{ty:'triangle',rv:1}))},click(){tone(640,0,.07,.14,{to:920})},squeak(){tone(900,0,.09,.09,{to:1400,ty:'square'});tone(1100,.09,.1,.08,{to:1700,ty:'square'})}};
// ---------- music: happy bells and plucks; it gets faster and fuller when the seal is near ----------
const PROG=[[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7],[4,7,11],[5,9,12],[7,11,14]],MEL=[[12,,16,19,,16,,14],[12,,9,,12,14,16,],[17,,16,14,,12,,14],[14,,11,,14,,19,],[12,,16,19,,24,,19],[16,,14,,11,,16,],[17,16,14,,12,,9,],[14,,16,,14,,11,]];
function musicStep(){if(!AC||!musOn||AC.state!=='running')return;if(mt<AC.currentTime-.3)mt=AC.currentTime+.05;const run=music.run,bt=60/(run?mix(112,138,music.f):86)/2;while(mt<AC.currentTime+.25){const i=bar%8,b=(bar/8|0)%8,c=PROG[b],k=60+[0,-2,-3,-5,2][mood],o={abs:1,out:mus};
  if(i===0){for(const n of c){tone(hz(k+n-12),mt,bt*8.5,.05,{...o,a:.3,ty:'triangle'});tone(hz(k+n)*1.003,mt,bt*8.5,.028,{...o,a:.4})}}
  if(i%2===0)tone(hz(k+c[0]-24+(i===6?7:0)),mt,bt*1.7,run?.24:.13,{...o,ty:'triangle'});tone(hz(k+c[[0,1,2,1,0,2,1,2][i]]+(i>3?12:0)),mt,.24,.055,{...o,ty:'triangle',rv:1});
  const m=MEL[b][i];if(m!==undefined&&(run||bar%64<32||i%4===0)){tone(hz(k+m+12),mt,.6,.08,{...o,rv:1});tone(hz(k+m+24),mt,.35,.028,{...o,rv:1})}
  if(run){if(i%4===0)tone(120,mt,.16,.4,{...o,to:44});if(i%4===2){hiss(mt,.13,.16,2300,1500,o)}hiss(mt,.035,i%2?.075:.04,8500,7500,o);if(i%2===0)tone(2600,mt,.12,.018,{...o,rv:1})}
  mt+=bt*(i%2?.92:1.08);bar++}}
const music={run:false,f:0};setInterval(musicStep,60);
document.addEventListener('visibilitychange',()=>{if(!AC)return;document.hidden?AC.suspend().catch(()=>{}):AC.resume().catch(()=>{})});
