/* Orchestra, nature and effects. Every instrument is built here from scratch, no recordings */
const SR=44100,BANK={};
{/* a seamless ensemble note: many slightly different players, each a table of overtones */
 const nz=(()=>{let s=77;return()=>(s=(s*16807)%2147483647)/1073741823.5-1})();
 const ens=(base,sec,voices,harm,o={})=>{const n=Math.round(SR*sec),a=[new Float32Array(n),new Float32Array(n)];for(let v=0;v<voices;v++){const T=new Float32Array(2049),ph=harm.map(()=>nz()*3.14);for(let i=0;i<=2048;i++){let s=0;for(let h=0;h<harm.length;h++)s+=harm[h]*Math.sin((h+1)*i/2048*TAU+ph[h]);T[i]=s}
    const f=Math.round(base*(1+nz()*(o.det||.004))*sec)/sec,vr=Math.round((4.6+nz()*.9)*sec)/sec,vd=(o.vib||.0045)*base/(TAU*vr),vp=nz()*3,tr=Math.round((3+nz())*sec)/sec,pan=.5+nz()*.42*(voices>1?1:0),L=Math.cos(pan*1.57),R=Math.sin(pan*1.57);
    for(let i=0;i<n;i++){const t=i/SR;let p=f*t+vd*Math.sin(TAU*vr*t+vp);p-=Math.floor(p);const q=p*2048,k=q|0,s=(T[k]+(T[k+1]-T[k])*(q-k))*(1+.13*Math.sin(TAU*tr*t+vp));a[0][i]+=s*L;a[1][i]+=s*R}}
   if(o.air){/* breath or bow noise, cross-faded so it loops */const b=new Float32Array(n);let y1=0,y2=0;const w=2*Math.sin(Math.PI*base*(o.airf||2)/SR);for(let i=0;i<n;i++){y1+=w*y2;const hp=nz()-y1-.35*y2;y2+=w*hp;b[i]=y2}for(let i=0;i<n;i++){const u=Math.min(1,i/(n*.2)),s=(b[i]*u+(i<n*.2?b[(i+n-(n*.2|0))%n]*(1-u):0))*o.air;a[0][i]+=s;a[1][i]+=s}}
   return norm(a)};
 const norm=a=>{let m=0;for(const c of a)for(let i=0;i<c.length;i+=3)m=Math.max(m,Math.abs(c[i]));for(const c of a)for(let i=0;i<c.length;i++)c[i]*=.8/m;return a};
 const form=(base,n,peaks,roll)=>Array.from({length:n},(_,i)=>{const f=base*(i+1);let g=.12;for(const[p,w,a]of peaks)g+=a*Math.exp(-(((f-p)/w)**2));return g/Math.pow(i+1,roll)});
 /* plucked string: a burst of noise circling in a loop that slowly softens */
 const pluck=(f,sec,br,dec)=>{const n=SR*sec|0,N_=SR/f,m=Math.floor(N_-.5),fr=N_-.5-m,d=new Float32Array(m+2),o=new Float32Array(n);let p=0;for(let i=0;i<m;i++){p+=(nz()-p)*br;d[i]=p*(i<m*.5?1:.6)}let k=0,l=0,ap=0,x1=0;for(let i=0;i<n;i++){const x=d[k],nx=d[(k+1)%m],y=(x*.5+l*.5)*dec;l=x;const c=(1-fr)/(1+fr),z=c*y+x1-c*ap;x1=y;ap=z;d[k]=z;o[i]=x;k=(k+1)%m}
   /* wooden body */let a1=0,a2=0,b1=0,b2=0;for(let i=0;i<n;i++){const w=2*Math.sin(Math.PI*190/SR),v=2*Math.sin(Math.PI*420/SR);a1+=w*a2;a2+=w*(o[i]-a1-.25*a2);b1+=v*b2;b2+=v*(o[i]-b1-.3*b2);o[i]=(o[i]*.8+a2*.5+b2*.3)*Math.min(1,(n-i)/4000)}return norm([o])};
 const modal=(sec,M,o={})=>{const n=SR*sec|0,a=new Float32Array(n);for(const[f,g,d]of M){for(let i=0;i<n;i++){const t=i/SR;a[i]+=g*Math.exp(-t/d)*Math.sin(TAU*f*t)}}if(o.hit){let p=0;for(let i=0;i<SR*.06;i++){p+=(nz()-p)*o.hb;a[i]+=p*o.hit*Math.exp(-i/SR/.012)}}for(let i=0;i<60;i++)a[i]*=i/60;return norm([a])};
 const drum=(f0,f1,sec,noise,nb,drop)=>{const n=SR*sec|0,a=new Float32Array(n);let ph=0,p=0;for(let i=0;i<n;i++){const t=i/SR,f=f1+(f0-f1)*Math.exp(-t/drop);ph+=TAU*f/SR;p+=(nz()-p)*nb;a[i]=Math.sin(ph)*Math.exp(-t/(sec*.24))+.45*Math.sin(ph*1.59)*Math.exp(-t/(sec*.09))+p*noise*Math.exp(-t/.035)}return norm([a])};
 /* [samples, note it was made at, loops, attack, release] */
 const mk=()=>({
  strings:[ens(220,4,9,form(220,22,[[350,250,.7],[1100,500,.8],[2600,900,.55]],1.05),{air:.05,airf:7,det:.0055,vib:.004}),57,1,.55,1.3],
  spic:[ens(220,2,6,form(220,20,[[400,300,.8],[1400,700,.9],[3000,900,.5]],.95),{det:.005}),57,1,.012,.12],
  cello:[ens(110,4,4,form(110,26,[[220,150,1],[480,200,.8],[1300,500,.7],[2300,600,.4]],1),{air:.04,airf:9,det:.003,vib:.005}),45,1,.16,.7],
  flute:[ens(587.33,3,1,[1,.42,.2,.07,.035,.012],{air:.5,airf:2.2,vib:.0095}),74,1,.09,.3],
  horn:[ens(220,4,4,form(220,14,[[330,260,1],[700,300,.7]],1.35),{det:.003,vib:.0015}),57,1,.1,.5],
  choir:[ens(293.66,4,10,form(293.66,16,[[720,170,1.6],[1150,180,1],[2700,350,.45]],.95),{air:.12,airf:4,det:.007,vib:.006}),62,1,.8,1.8],
  harp:[pluck(220,3.4,.5,.9965),57,0],harpLow:[pluck(98,4,.38,.998),43,0],lute:[pluck(293.66,2.4,.6,.994),62,0],
  bell:[modal(3,[[880,1,.9],[880*2.76,.45,.45],[880*5.4,.2,.18],[880*8.9,.08,.08],[882.4,.5,1.2]],{hit:.25,hb:.8}),81,0],
  marimba:[modal(1.2,[[440,1,.3],[1760,.35,.09],[4050,.12,.03]],{hit:.5,hb:.3}),69,0],
  timp:[modal(2.6,[[82.4,1,.95],[123.6,.65,.6],[164,.4,.45],[206,.28,.32],[62,.3,.2]],{hit:1.2,hb:.12}),40,0],
  taiko:[drum(150,58,1.5,.9,.18,.045),40,0],frame:[drum(210,96,.7,.6,.3,.03),45,0],tick:[drum(900,600,.09,1.6,.7,.01),60,0]});
 BANK.make=()=>{const b=mk();for(const k in b){const[a,m,l,at,re]=b[k],u=new AudioBuffer({length:a[0].length,numberOfChannels:a.length,sampleRate:SR});a.forEach((c,i)=>u.copyToChannel(c,i));BANK[k]={u,m,l,at,re}}
  const n=SR*5,u=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:SR});for(let c=0;c<2;c++){const d=u.getChannelData(c);for(let i=0;i<n;i++)d[i]=nz()*.6}BANK.noise=u;
  /* a valley: early echoes from trunks, then a long dark tail */
  const N_=SR*3.4|0,r=new AudioBuffer({length:N_,numberOfChannels:2,sampleRate:SR});for(let c=0;c<2;c++){const d=r.getChannelData(c);let p=0;for(let i=0;i<N_;i++){const t=i/N_;p+=(nz()-p)*(.75*Math.pow(1-t,2)+.06);d[i]=p*Math.pow(1-t,3)*Math.min(1,i/900)*.5}for(let e=0;e<14;e++){const i=(SR*(.011+e*.0083+Math.abs(nz())*.006))|0;d[i]+=(.5-e*.03)*(nz()>0?1:-1)}}BANK.room=r;BANK.ok=1}}

let ac,master,busM,busF,busA,wetM,mute=false;
const now=()=>ac.currentTime,hzm=m=>440*2**((m-69)/12),G_=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g};
function buildAudio(ctx){ac=ctx;const c=ctx.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=3.5;c.attack.value=.006;c.release.value=.22;const L=ctx.createDynamicsCompressor();L.threshold.value=-5;L.knee.value=2;L.ratio.value=20;L.attack.value=.001;L.release.value=.09;c.connect(L);L.connect(G_(.86,ctx.destination));master=G_(mute?0:.95,c);busM=G_(1.02,master);busF=G_(.95,master);busA=G_(.8,master);const v=ctx.createConvolver();v.buffer=BANK.room;v.connect(G_(1.5,master));wetM=G_(1,v)}
const wakeAudio=()=>{try{if(!BANK.ok)return;if(!ac){buildAudio(new(window.AudioContext||window.webkitAudioContext)());bed();next=now()+.25}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){console.warn(e)}};
const panTo=(p,to)=>{if(!ac.createStereoPanner)return to;const n=ac.createStereoPanner();n.pan.value=clamp(p,-1,1);n.connect(to);return n};
/* one note of an instrument */
function note(k,m,t,d,v,o={}){const b=BANK[k],s=ac.createBufferSource(),g=ac.createGain();s.buffer=b.u;s.playbackRate.value=hzm(m)/hzm(b.m);const at=o.at??b.at??.002,re=o.re??b.re??.25;let end;
  if(b.l){s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(at,d*.7));g.gain.setValueAtTime(v,t+Math.max(d*.98,Math.min(at,d*.7)));g.gain.setTargetAtTime(0,t+d,re/3.5);end=t+d+re*1.6;s.start(t,Math.random()*b.u.duration*.8)}else{g.gain.setValueAtTime(v,t);if(d<b.u.duration){g.gain.setTargetAtTime(0,t+d,.16)}end=t+Math.min(b.u.duration,d+.9);s.start(t)}s.stop(end);
  let q=g;if(o.lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);f.connect(g)}else s.connect(g);const p=panTo(o.pan||0,o.to||busM);q.connect(p);if(o.wet!==0){const w=G_(o.wet??.35,wetM);g.connect(w)}}
/* filtered noise, the stuff wind, steps and fur are made of */
function air(t,d,v,f,o={}){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=BANK.noise;s.loop=true;b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=o.q??.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at??.003));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);const p=panTo(o.pan||0,o.to_||busF);g.connect(p);if(o.wet)g.connect(G_(o.wet,wetM));s.start(t,Math.random()*4);s.stop(t+d+.02)}
function tone(f,t,d,v,type='sine',to,o={}){const s=ac.createOscillator(),g=ac.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.012,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);const p=panTo(o.pan||0,o.to_||busF);g.connect(p);if(o.wet)g.connect(G_(o.wet,wetM));s.start(t);s.stop(t+d+.03);return s}
/* a throat: buzzing source shaped by mouth resonances */
function voice(t,d,F,mouth,v,o={}){const s=ac.createOscillator(),g=ac.createGain();s.type='sawtooth';F.forEach((f,i)=>i?s.frequency.linearRampToValueAtTime(f,t+d*i/(F.length-1)):s.frequency.setValueAtTime(f,t));if(o.rough){const l=ac.createOscillator(),lg=G_(F[0]*o.rough);l.type='square';l.frequency.value=o.rr||31;l.connect(lg);lg.connect(s.frequency);l.start(t);l.stop(t+d)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*(o.at||.12));g.gain.setValueAtTime(v,t+d*.55);g.gain.exponentialRampToValueAtTime(.0001,t+d);for(const[f,q,a]of mouth){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const k=G_(a,g);s.connect(b);b.connect(k)}const p=panTo(o.pan||0,busF);g.connect(p);g.connect(G_(o.wet??.3,wetM));s.start(t);s.stop(t+d+.02);if(o.breath)air(t,d,v*o.breath,mouth[0][0]*1.4,{q:.7,pan:o.pan,at:d*.2,wet:.2})}
const rr=(a,b)=>a+Math.random()*(b-a);

const sfx={
 swing(p){air(now(),.22,1.1,420,{q:1.6,to:2400,pan:p,at:.06});air(now()+.03,.14,.35,3800,{q:.8,pan:p})},
 big(p){air(now(),.38,1.3,260,{q:1.2,to:2800,pan:p,at:.1});air(now()+.05,.3,.45,5200,{pan:p});tone(110,now(),.25,.2,'sine',60)},
 hit(p){const t=now();tone(rr(150,180),t,.16,.55,'sine',45,{pan:p});air(t,.05,.6,rr(1500,2300),{q:.6,pan:p,wet:.12});air(t+.012,.13,.28,520,{pan:p});for(let i=0;i<4;i++)air(t+.03+i*rr(.02,.04),.03,.14,rr(2500,6000),{q:5,pan:p})},
 leap(){air(now(),.3,.8,700,{to:2600,at:.09});for(let i=0;i<3;i++)air(now()+i*.03,.04,.12,rr(2000,4500))},
 land(){tone(95,now(),.13,.4,'sine',48);this.step(1.6)},
 ouch(){const t=now();voice(t,.26,[640,930,560],[[900,4,1],[1900,6,.7],[3100,7,.4]],.34,{at:.08,breath:.3});tone(130,t,.16,.35,'sine',50)},
 pick(p){const t=now(),m=[81,83,86,88][Math.random()*4|0];note('bell',m,t,1.4,.13,{to:busF,pan:p,wet:.4});note('bell',m+7,t+.07,1.6,.12,{to:busF,pan:p,wet:.5})},
 heart(){const t=now();note('harp',69,t,1.5,.35,{to:busF});note('harp',76,t+.07,1.5,.32,{to:busF});note('bell',88,t+.14,1.6,.1,{to:busF,wet:.5})},
 splash(p){const t=now();air(t,.16,.9,900,{q:.5,pan:p});air(t+.05,.75,.5,2600,{q:.5,to:900,pan:p,wet:.25});tone(210,t,.2,.35,'sine',70);for(let i=0;i<16;i++)tone(rr(500,1500),t+.12+Math.random()*.75,rr(.03,.08),.14,'sine',rr(1500,2600),{pan:(p||0)+rr(-.4,.4)})},
 boom(p){const t=now();tone(78,t,.9,.95,'sine',27,{pan:p,wet:.15});air(t,.32,.85,170,{q:.5,type:'lowpass',pan:p,wet:.25});air(t+.04,.55,.3,900,{q:.4,to:250,pan:p});for(let i=0;i<9;i++)air(t+.09+Math.random()*.6,.045,rr(.08,.22),rr(500,2400),{q:3,pan:(p||0)+rr(-.5,.5)})},
 shoot(p){const t=now();tone(560,t,.2,.28,'triangle',190,{pan:p,wet:.2});air(t,.24,.6,1500,{q:2.4,to:420,pan:p})},
 zap(){const t=now();for(let i=0;i<4;i++)note('bell',93+i*2,t+i*.022,.5,.13,{to:busF,wet:.5});air(t,.16,.3,6500,{q:3})},
 snarl(p){voice(now(),rr(.4,.55),[105,150,92],[[480,4,1],[1250,5,.7],[2500,6,.35]],.75,{rough:.5,rr:rr(26,36),pan:p,breath:.7})},
 growl(p){const t=now();voice(t,1.15,[58,84,70,44],[[230,3,1.2],[620,4,.9],[1500,5,.45]],.75,{rough:.45,rr:22,pan:p,breath:.8,wet:.4});tone(41,t,1,.4,'sine',30)},
 roar(p){const t=now();voice(t,2.3,[62,128,112,82,38],[[340,2.4,1.4],[850,3,1.1],[2100,4,.6]],1,{rough:.6,rr:27,pan:p,breath:1,wet:.7,at:.2});voice(t+.04,2.2,[94,190,160,118,60],[[500,3,1],[1300,4,.7]],.45,{rough:.5,rr:33,wet:.7,at:.2});tone(34,t,2,.6,'sine',26)},
 die(p){const t=now();voice(t,.5,[260,190,80],[[600,4,1],[1500,5,.6]],.2,{rough:.6,rr:40,pan:p,wet:.5});air(t,.8,.25,1800,{to:320,q:.8,pan:p,wet:.5,at:.05})},
 squeak(p){voice(now(),.13,[1500,2300,1700],[[2400,5,1],[3900,6,.6]],.5,{pan:p})},
 yip(){voice(now(),.15,[520,900,640],[[1000,4,1],[2300,5,.6]],.5,{breath:.3,wet:.25})},
 seed(){const t=now();[62,66,69,74,78,81,86,90].forEach((m,i)=>note('harp',m+KEYS(),t+i*.055,2.4,.3,{to:busF,pan:-.4+i*.11,wet:.5}));for(const m of[62,69,74])note('choir',m+KEYS(),t+.1,1.6,.09,{to:busF,at:.5,wet:.7});note('bell',86+KEYS(),t+.5,2.5,.16,{to:busF,wet:.7})},
 open(){const t=now();voice(t,.4,[95,130,170],[[700,9,1],[1700,12,.7]],.12,{rough:.3,rr:47,at:.3});tone(150,t+.36,.14,.4,'sine',70);[69,74,78,81].forEach((m,i)=>note('bell',m+KEYS(),t+.4+i*.07,2,.13,{to:busF,wet:.5}))},
 gate(){const t=now();air(t,2.4,.7,120,{type:'lowpass',q:.5,at:.4,wet:.4});for(let i=0;i<22;i++)voice(t+Math.random()*1.9,rr(.06,.2),[rr(80,200),rr(90,300)],[[rr(500,1500),10,1]],.1,{pan:rr(-.8,.8),rough:.3});sfx.seed()},
 no(){const t=now();note('cello',38,t,.35,.4,{to:busF,at:.02});note('cello',39,t,.35,.35,{to:busF,at:.02});tone(80,t,.3,.4,'sine',50)},
 win(){const t=now(),k=KEYS();for(let i=0;i<14;i++)note('timp',38+k%7,t+i*.055,.5,.12+i*.035,{to:busF});[[0,[50,57,62,66]],[.8,[55,59,62,67]],[1.6,[57,61,64,69]],[2.5,[50,57,62,66,69,74]]].forEach(([d,c],i)=>{for(const m of c){note('horn',m+k,t+d,i===3?3.4:.72,.2,{to:busF,wet:.5});note('strings',m+12+k,t+d,i===3?3.6:.75,.13,{to:busF,at:.06,wet:.6})}note('taiko',40,t+d,1.4,.9,{to:busF,wet:.4});note('timp',38+k%7,t+d,2,.7,{to:busF})});[74,78,81,86,90,93,98].forEach((m,i)=>note('harp',m+k,t+2.5+i*.07,3,.3,{to:busF,wet:.6}));note('choir',74+k,t+2.5,3.6,.2,{to:busF,wet:.8});note('choir',66+k,t+2.5,3.6,.2,{to:busF,wet:.8})},
 /* paws sound different on every kind of ground */
 step(v=1){if(!S)return;const t=now(),m=W.at(P.x,P.z),p=rr(-.12,.12),v1=v*rr(.75,1.1);if(P.gy<-.12&&(m===PAD||m===WATER)){if(REALMS[R].pad==='lily'){air(t,.07,.1*v1,1300,{pan:p});tone(rr(300,420),t,.06,.05*v1,'sine',600)}else if(R===1||(R===0&&m===WATER)){tone(rr(170,215),t,.09,.24*v1,'triangle',120);air(t,.03,.12*v1,900,{q:3})}else{air(t,.05,.16*v1,2700,{q:2});tone(320,t,.04,.1*v1,'triangle',200)}return}
   if(R===3){for(let i=0;i<7;i++)air(t+i*rr(.007,.013),.03,rr(.07,.17)*v1,rr(1900,5200),{q:2.4,pan:p});air(t,.09,.15*v1,420,{pan:p})}
   else if(m===GRASS){for(let i=0;i<3;i++)air(t+i*.017,rr(.045,.08),rr(.05,.1)*v1,rr(2800,6800),{q:.7,pan:p});air(t,.06,.12*v1,260,{type:'lowpass',pan:p});if(R===1&&Math.random()<.8)for(let i=0;i<5;i++)air(t+Math.random()*.07,.018,.16*v1,rr(2400,6000),{q:4,pan:p})}
   else{tone(rr(78,96),t,.06,.2*v1,'sine',48);air(t,.045,.2*v1,rr(500,800),{q:.7,pan:p});for(let i=0;i<3;i++)air(t+.01+Math.random()*.045,.014,.1*v1,rr(2000,5000),{q:5,pan:p})}}};
const snd=(n,x,z)=>{if(!ac||ac.state!=='running')return;try{let p=0;if(x!==undefined&&S){p=clamp((x-P.x)/9,-.85,.85);if(hyp(x-P.x,z-P.z)>17)return}sfx[n](p)}catch(e){}};

/* ---------- the living forest ---------- */
let wind,windF,leafG,brook,brookF,hum,ambT=0;
function bed(){const loop=(f,q,type,g)=>{const s=ac.createBufferSource();s.buffer=BANK.noise;s.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const a=G_(g,busA);s.connect(b);b.connect(a);s.start(0,Math.random()*4);return[a,b.frequency]};[wind,windF]=loop(300,.8,'bandpass',0);[leafG]=loop(4200,.5,'bandpass',0);[brook,brookF]=loop(850,.6,'bandpass',0);[hum]=loop(75,1.2,'lowpass',0)}
const birds=[(t,p,v)=>{/* thrush */let q=t;for(let i=0;i<rr(3,6);i++){const f=rr(2100,3500);tone(f,q,rr(.07,.16),v,'sine',f*rr(.75,1.4),{pan:p,to_:busA,wet:.8});q+=rr(.12,.24)}},
 (t,p,v)=>{/* tit */for(let i=0;i<3+Math.random()*3;i++){tone(4600,t+i*.27,.09,v,'sine',4450,{pan:p,to_:busA,wet:.6});tone(3500,t+i*.27+.11,.1,v,'sine',3420,{pan:p,to_:busA,wet:.6})}},
 (t,p,v)=>{/* wren trill */const f=rr(3600,4600);for(let i=0;i<16;i++)tone(f*(1-i*.006),t+i*.052,.036,v*.8,'sine',f*1.18,{pan:p,to_:busA,wet:.5})},
 (t,p,v)=>{/* cuckoo far away */tone(690,t,.24,v*1.1,'sine',680,{pan:p,to_:busA,wet:1.4});tone(550,t+.38,.36,v*1.1,'sine',540,{pan:p,to_:busA,wet:1.4})},
 (t,p,v)=>{/* woodpecker */for(let i=0;i<13;i++)air(t+i*.047,.028,v*2.6*(1-i*.05),1150,{q:7,pan:p,to_:busA,wet:1})}];
const nature={owl(t,p,v){for(const[d,l]of[[0,.3],[.55,.16],[.78,.16],[1.02,.5]])tone(370,t+d,l,v*1.5,'sine',345,{pan:p,to_:busA,wet:1.2})},
 cricket(t,p,v){for(let k=0;k<4;k++)for(let i=0;i<3;i++)tone(4350+p*200,t+k*.42+i*.042,.03,v*.5,'sine',4300,{pan:p,to_:busA,wet:.15})},
 frog(t,p,v){for(let i=0;i<1+Math.random()*3;i++)voice(t+i*.3,.19,[rr(120,150),175],[[620,7,1],[1500,8,.6]],v*2,{rough:.4,rr:58,pan:p,wet:.6})},
 drip(t,p,v){const f=rr(700,1500);tone(f,t,.07,v*1.5,'sine',f*2.1,{pan:p,to_:busA,wet:1.6})},
 crackle(t,p,v){for(let i=0;i<9;i++)air(t+Math.random()*1.1,.012,v*rr(1,4),rr(1100,5200),{q:3,pan:p+rr(-.3,.3),to_:busA})},
 gust(t,p,v){air(t,3.6,v*2,520,{q:7,to:930,at:1.5,pan:p,to_:busA,wet:.7})},
 chime(t,p,v){const s=[0,2,4,7,9];for(let i=0;i<4;i++)note('bell',88+s[Math.random()*5|0],t+i*rr(.12,.4),2.4,v*.7,{to:busA,pan:p+rr(-.2,.2),wet:1.2})},
 wolf(t,p,v){voice(t,2.8,[290,470,490,450,310],[[620,3,1],[1300,5,.35]],v*.9,{pan:p,wet:1.8,at:.25})}};
const PLACE=[['bird','bird','bird','bird','cricket','owl'],['bird','bird','bird','crackleaf','owl'],['frog','frog','drip','drip','cricket','chime'],['gust','gust','wolf','bird','drip'],['crackle','crackle','crackle','gust','rumble'],['chime','chime','cricket','cricket','owl','gust']];
function ambience(dt){if(!ac||ac.state!=='running'||!wind||!S)return;const t=now(),quiet=S.boss?.35:1,g=.5+.5*Math.sin(time*.23)*Math.sin(time*.11+1),set=(a,v)=>a.gain.setTargetAtTime(v,t,.35);
  set(wind,[.05,.07,.045,.16,.09,.06][R]*(.45+g)*quiet);windF.setTargetAtTime([300,330,240,480,200,390][R]*(.75+g*.7),t,.5);set(leafG,[.028,.05,.015,.012,.012,.02][R]*(.25+g*g*1.5)*quiet);set(hum,[0,0,.12,0,.6,.1][R]*quiet);
  let d=99;for(const s of W.spots)if(s.pads||s.rafts)d=Math.min(d,Math.max(0,hyp(P.x-s.x,P.z-s.z)-7));const w=clamp(1-d/11,0,1)**2;set(brook,w*(REALMS[R].lava?.34:.13)*quiet);brookF.setTargetAtTime(REALMS[R].lava?150:850+Math.sin(time*2.3)*160,t,.2);if(w>.12&&!REALMS[R].lava&&Math.random()<dt*7*w)tone(rr(420,1150),t,rr(.03,.09),.035*w,'sine',rr(900,1900),{pan:rr(-.6,.6),to_:busA});
  ambT-=dt;if(ambT<=0){ambT=rr(.7,3.2)*(S.boss?3:1)*(S.won?.55:1);const L=PLACE[R],k=L[Math.random()*L.length|0],p=rr(-.9,.9),v=rr(.02,.055)*(S.won?1.3:1);try{if(k==='bird')birds[Math.random()*birds.length|0](t,p,v);else if(k==='crackleaf')for(let i=0;i<8;i++)air(t+Math.random()*.7,.03,v*1.4,rr(2400,6000),{q:3,pan:p,to_:busA});else if(k==='rumble')air(t,2.8,.5,75,{type:'lowpass',at:1,pan:p,to_:busA,wet:.3});else nature[k](t,p,v)}catch(e){}}}

/* ---------- the score ---------- */
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10],MIX=[0,2,4,5,7,9,10],PHR=[0,1,4,5,7,8,10];
/* chords are steps of the scale; tunes are step,beats pairs. 0 = rest */
const SCORE=[
 {k:62,s:MAJ,n:3,bpm:94,c:[[1,5,6,4,1,2,4,5],[6,4,1,5,6,4,2,5]],m:['5,2 6,1 7,1 5,1 2,1 8,2 7,1 6,3 5,2 3,1 4,1 3,1 2,1 4,2 6,1 5,3','8,1.5 9,.5 10,1 11,2 10,1 10,2 8,1 9,3 8,1 10,1 12,1 11,2 8,1 9,1 8,1 6,1 7,2 5,1'],lead:'flute',two:'strings',arp:'harp'},
 {k:55,s:MIX,n:4,bpm:116,c:[[1,7,4,1,1,7,4,1],[4,1,7,4,6,4,7,1]],m:['5,1 3,.5 5,.5 8,1.5 9,.5 9,1 7,1 9,1.5 10,.5 8,1 6,1 4,1 6,1 5,3 0,1 5,1 3,.5 5,.5 8,1.5 10,.5 11,1 9,1 7,2 8,1 6,1 8,1 9,1 8,4','11,1.5 10,.5 8,2 10,1.5 8,.5 5,2 9,1 7,1 9,1 11,1 10,1 8,3 8,1 10,1 13,2 11,1 10,1 8,2 9,1.5 7,.5 9,1 7,1 8,4'],lead:'lute',two:'flute',arp:'harp',beat:1,up:12},
 {k:64,s:MIN,n:4,bpm:82,c:[[1,6,4,1,3,7,4,5],[6,7,1,1,6,4,7,1]],m:['5,1 8,1 7,.5 5,.5 3,1 6,3 5,1 4,1 6,1 8,1 9,1 10,2 8,2 10,1 7,1 5,1 7,1 9,3 7,1 8,1 6,1 4,1 3,1 2,4','8,2 10,2 9,2 11,2 12,3 10,1 8,4 13,2 10,2 11,1 10,1 8,2 9,2 7,2 8,4'],lead:'bell',two:'choir',arp:'marimba'},
 {k:57,s:MAJ,n:3,bpm:78,c:[[1,3,6,4,1,3,4,5],[4,5,3,6,4,1,2,5]],m:['5,3 7,2 5,1 8,2 10,1 8,1 6,2 5,2 3,1 7,1 5,1 3,1 6,2 8,1 9,3','11,2 8,1 9,2 7,1 10,2 7,1 8,3 6,1 8,1 11,1 10,2 8,1 9,1 6,1 4,1 5,3'],lead:'bell',two:'cello',arp:'harp',up:12},
 {k:49,s:PHR,n:4,bpm:104,c:[[1,1,2,1,4,2,7,1],[1,2,1,4,2,1,7,1]],m:['1,2 2,1 3,1 5,3 4,1 6,2 4,1 2,1 3,1 2,1 1,2 4,2 6,1 8,1 9,2 6,2 7,1 9,1 7,1 4,1 5,4','8,2 9,1 10,1 9,2 6,2 8,1 7,1 5,2 6,2 4,2 4,1 6,1 9,2 8,3 7,1 7,1 4,1 2,2 1,4'],lead:'horn',two:'cello',arp:'lute',beat:2,up:0},
 {k:64,s:MAJ,n:4,bpm:88,c:[[6,4,1,5,6,4,2,5],[1,5,6,4,1,5,4,1]],m:['8,2 10,2 11,3 10,1 10,2 12,2 9,4 13,2 12,2 11,1 10,1 8,2 9,2 11,2 12,4','12,3 10,1 9,2 7,2 8,2 10,2 8,1 6,3 10,2 12,2 14,2 12,2 13,1 11,1 8,2 8,4'],lead:'flute',two:'choir',arp:'harp',up:0}];
for(const q of SCORE)q.t=q.m.map(m=>{const e={};let b=0;for(const w of m.split(' ')){const[a,d]=w.split(',').map(Number);if(a)e[b*2]=[a,d];b+=d}return e});
const BOSSC=[1,1,6,7,1,4,6,5];let step=0,next=0,tension=0,wasBoss=0;
const KEYS=()=>SCORE[R].k-62-(SCORE[R].k>62?0:0);
const deg=(s,k,d)=>{d-=1;return k+s[((d%7)+7)%7]+12*Math.floor(d/7)};
function music(){if(!ac||ac.state!=='running'||!S)return;const b=!!S.boss;if(b!==!!wasBoss){wasBoss=b;step=0;next=Math.max(next,now()+.05)}if(next<now()-.4)next=now()+.05;
  let nr=0;if(mode==='play')for(const f of S.foes)if(f.hp>0&&hyp(f.x-P.x,f.z-P.z)<7)nr++;tension+=(Math.min(1,nr/2)-tension)*.03;
  while(next<now()+.3){b?battle():wander();step++}}
function wander(){const q=SCORE[R],w=S.won,e=30/(q.bpm*(w?1.06:1)),bar=q.n*2,i=step%bar,B=Math.floor(step/bar),b8=B%8,sec=Math.floor(B/8)%6,part=sec===2||sec===4?1:0,t=next+rr(0,.012),ch=q.c[part][b8],s=q.s,k=q.k,mel=sec!==0&&sec!==5||w,full=sec===3||sec===4||w,tones=[ch,ch+2,ch+4];
  if(i===0){for(let j=0;j<3;j++)note('strings',deg(s,k-12+(tones[j]>5?-12:0),tones[j])+12*(j===0?0:1)-(k>60?12:0),t,e*bar*.98,(full?.1:.065)*(1+tension*.3),{pan:[-.5,.1,.5][j],wet:.55,lp:w?3600:sec===5?1100:2100,at:.7});note('harpLow',deg(s,k-24,ch>5?ch-7:ch),t,e*bar*1.2,.3);if(full)note('cello',deg(s,k-24,ch>5?ch-7:ch)+12,t,e*bar*.95,.16,{wet:.4});if(R===5||w)note('choir',deg(s,k,tones[1]),t,e*bar,.07,{wet:.7})}
  /* flowing broken chords */
  const pat=q.n===3?[0,2,4,3,4,2]:[0,2,4,2,5,4,3,2],pd=[ch,ch+2,ch+4,ch+7,ch+9,ch+11][pat[i]];if(!(sec===5&&i%2))note(q.arp,deg(s,k-(q.arp==='marimba'?0:12),ch>5?pd-7:pd),t,1.9,(i===0?.2:rr(.09,.14))*(q.arp==='lute'?.75:1),{pan:-.35+pat[i]*.12,wet:.4,lp:3400});
  if(mel){const m=q.t[part][step%(bar*8)];if(m){const d=m[1]*2*e,n=deg(s,k,m[0])+(q.up??0),alt=sec===3||sec===4;note(alt?q.two:q.lead,alt&&q.two==='cello'?n-24:alt&&q.two!=='flute'?n-(q.up||0):n,t,d*.96,{flute:.17,lute:.3,bell:.15,horn:.22,strings:.16,choir:.17,cello:.3}[alt?q.two:q.lead],{pan:.15,wet:.6,at:alt&&q.two!=='flute'?.12:undefined});if(full&&alt)note(q.lead,n,t,d*.96,{flute:.09,lute:.16,bell:.08,horn:.12}[q.lead],{pan:-.3,wet:.6});if(w&&i%4===0)note('bell',n+12,t,1.6,.045,{wet:.8})}}
  if(q.beat||w){const c=q.beat===2?[1,0,0,.6,0,.7,.5,0]:q.n===3?[.8,0,.35,0,.4,0]:[.9,0,.4,.5,.7,0,.5,.3];if(sec&&c[i])note(q.beat===2?'taiko':'frame',q.beat===2?38:45+(i%4?5:0),t,.7,c[i]*(q.beat===2?.3:.24),{wet:.3,pan:.1});if(i%2||w)air(t,.05,.035,7600,{q:1.2,pan:.4,to_:busM})}
  if(sec===5&&i===0&&b8%4===3)note('timp',deg(s,k-24,1),t,2,.12,{wet:.8});
  /* something is near: low drum and uneasy strings creep in */
  if(tension>.12){if(i%2===0)note('spic',deg(s,k-24,ch>5?ch-7:ch)+(i%4?0:0),t,.13,.17*tension,{lp:1500,pan:-.2});if(i===0||i===3)note('taiko',36,t,.9,.4*tension,{wet:.35})}
  next+=e}
function battle(){const q=SCORE[R],s=R===4?PHR:MIN,k=q.k>60?q.k-12:q.k,e=30/[150,158,144,156,164,168][R],i=step%8,B=Math.floor(step/8),b8=B%8,ph=Math.floor(B/8)%4,t=next+rr(0,.005),half=S.boss&&S.boss.hp<S.boss.full/2,ch=(R===4?[1,1,2,1,4,2,7,1]:BOSSC)[b8],rt=ch>5?ch-7:ch;
  const os=[0,0,4,0,2,0,4,7][i];note('spic',deg(s,k-12,rt+(os?os:0)),t,.11,i%4===0?.3:.2,{pan:-.35,lp:3200,wet:.25});if(i%2===0)note('spic',deg(s,k-24,rt),t,.16,.32,{pan:.2,lp:1300,wet:.15});
  const tk=[1,0,.35,.6,.9,0,.5,.45][i];if(tk)note('taiko',i===4?43:38,t,1,tk*.5,{wet:.3,pan:i%4?.25:-.1});if(half||ph>1)if(i%2)note('frame',52,t,.3,.17,{pan:.4});if(i===0&&b8%4===0){note('timp',deg(s,k-24,1),t,2,.55,{wet:.5});air(t,1.6,.13,6200,{q:.4,to:3000,to_:busM,wet:.5})}
  if(b8===7&&i>3)for(let j=0;j<2;j++)note('taiko',40+i,t+j*e/2,.6,.25+i*.045,{wet:.3});
  if(i===0){for(const j of[0,2,4])note('strings',deg(s,k,rt+j),t,e*8,.1,{at:.05,wet:.4,pan:j/4-.5});if(ph&1||half)for(const j of[0,4])note('choir',deg(s,k,rt+j)+12,t,e*7.6,.13,{at:.12,wet:.7,pan:.4-j*.2})}
  if(ph>0&&i%4===0){const L=[[1,5],[3,1],[6,8],[7,9],[8,5],[4,6],[8,6],[5,7]][b8][i/4];note('horn',deg(s,k,L),t,e*3.6,.3,{wet:.45,at:.04});if(half)note('horn',deg(s,k,L)+12,t,e*3.6,.15,{wet:.45,at:.04,pan:.3})}
  next+=e}
