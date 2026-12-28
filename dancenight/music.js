// Three original songs, synthesised in code and saved as song1-3.mp3. Each renders to two tracks:
// the band, and the lead melody (which goes quiet when the player misses).
const SCALE=[0,2,3,5,7,8,10];
const MAJ=[0,2,4,5,7,9,11];
export const SONGS=[
 {lv:0,bpm:94,root:57,style:'reggaeton',chords:[0,5,2,6],colors:['#ff4d5e','#ffb52e','#ff7a3c'],
  verse:'7...7.6.4...2...5...5.4.2...0...4...4.2.4...6...6...5...4...3...',
  chorus:'9..8..7.4...7...9..8..7.5...7...9..8..9.a...9...8...6...8.......'},
 {lv:1,bpm:118,root:50,style:'disco',chords:[0,3,5,4],colors:['#12c9c0','#ffd23f','#ff4fa0'],
  verse:'0.2.4...7.4.2...3.5.7...7.5.3...5.7.9...9.7.5...4.6.8...6.4.2...',
  chorus:'b.9.b...b.9.7.9.a.9.a...a.9.7.5.9.7.9...9.b.9.7.8...6...8.a.b...'},
 {lv:2,bpm:132,root:52,style:'electro',chords:[0,5,2,6],colors:['#ff2e63','#2ec4ff','#f8f3ff'],
  verse:'0..0..2.4..2..0.5..5..7.9..7..5.4..4..6.9..6..4.6..6..8.a..8..6.',
  chorus:'b..b..9.b..9..7.c..c..9.c..9..7.b..b..9.b..d..b.d..d..a.8.a.d...'},
 {lv:0,place:1,bpm:102,root:57,scale:MAJ,style:'reggaeton',chords:[0,4,5,3],colors:['#ff8a3c','#ffe04a','#ff4f8b'],
  verse:'4...4.5.4...2...6...4.2...1.....7...7.5.4...2...3...3.2.1...0...',
  chorus:'7..7..9.7...4...8..8..6.4...6...9..9..b.9...7...a...9...8...7...'},
 {lv:1,place:3,bpm:124,root:53,style:'disco',chords:[0,6,5,4],colors:['#ffc83a','#ff5a3c','#ff4fc0'],
  verse:'4.4.2...0.2.4...3.3.1...3.4.6...2.4.5...5.4.2...1.2.4...4.6.8...',
  chorus:'7.9.b.9.7...4...6.8.a.8.6...8...5.7.9.7.9.b.9...8.b.8.6.4...8...'},
 {lv:2,place:4,bpm:142,root:49,style:'electro',chords:[0,3,5,6],colors:['#8a4dff','#30f0d0','#ff5ad8'],
  verse:'4.4..2.4.7..4...3.3..5.7.5..3...2.2..4.5.9..7...6.6..4.6.8..a...',
  chorus:'b.b..9.b.d..b.9.a.a..c.a.7..a.c.9.9..b.9.7..9.b.8.a.b.d.b..d....'}];
const FORM=[['intro',2],['verse',8],['chorus',8],['break',4],['chorus',8],['end',2]];
const note=(s,d)=>s.root+(s.scale||SCALE)[((d%7)+7)%7]+12*Math.floor(d/7), hz=m=>440*2**((m-69)/12);
export const songLength=s=>FORM.reduce((a,f)=>a+f[1],0)*240/s.bpm;

function melody(s){               // every lead note: time, degree, section, step in bar
  const out=[];let bar=0,ch=0;const st=15/s.bpm;
  for(const [k,n] of FORM){ if(k==='chorus')ch++;
    for(let b=0;b<n;b++,bar++){
      if(k==='intro'||k==='end')continue;
      const src=k==='chorus'?s.chorus:s.verse, line=src.slice((b%4)*16,(b%4)*16+16);
      for(let i=0;i<16;i++){ if(line[i]==='.')continue; if(k==='break'&&i%8)continue;
        out.push({t:(bar*16+i)*st,d:parseInt(line[i],36),k,ch,i,b}); } } }
  out.push({t:(bar-2)*16*st,d:7,k:'end',i:0,b:0,ch}); return out; }

export function chart(s,level){
  const m=melody(s).filter(n=>level===0?(n.k==='chorus'?n.i%2===0:n.i%4===0):level===1?(n.k==='chorus'||n.i%4===0||n.i===10):true);
  const r={}; for(const n of m){const q=r[n.k]??=[99,-99];q[0]=Math.min(q[0],n.d);q[1]=Math.max(q[1],n.d)}
  let prev=-1,pd=-1,rep=0; const out=[];
  for(const n of m){ const [a,b]=r[n.k]; let l=Math.min(3,Math.floor((n.d-a)/(b-a+1)*4));
    if(l===prev&&(n.d!==pd||rep>1)){l=(l+(n.d>=pd?1:3))%4;rep=0} rep=l===prev?rep+1:0; prev=l;pd=n.d;
    out.push({t:n.t,l});
    const dbl=(level===2&&n.k==='chorus'&&n.i===0)||(level===1&&n.k==='chorus'&&n.ch===2&&n.i===0&&n.b%2===0)||n.k==='end';
    if(dbl)out.push({t:n.t,l:3-l}); }
  return out; }

function rig(C){                  // shared mixer: compressor + room reverb + noise
  const out=C.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;out.connect(C.destination);
  const len=C.sampleRate*1.7|0,ir=C.createBuffer(2,len,C.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3.2}
  const rev=C.createConvolver();rev.buffer=ir;const rg=C.createGain();rg.gain.value=.5;rev.connect(rg).connect(out);
  const nb=C.createBuffer(1,C.sampleRate,C.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const env=(t,v,a,d)=>{const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d);return g};
  const osc=(type,f,t,d,to,det=0)=>{const o=C.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(t+d);return o};
  const noise=(t,d,type,f,q,v,send=0)=>{const s=C.createBufferSource();s.buffer=nb;const fl=C.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=env(t,v,.001,d);s.connect(fl).connect(g).connect(out);
    if(send){const x=C.createGain();x.gain.value=send;g.connect(x).connect(rev)} s.start(t,Math.random()*.5,d+.05)};
  return{C,out,rev,env,osc,noise}; }

function band(s,C){
  const R=rig(C),{out,rev,env,osc,noise}=R,st=15/s.bpm;
  const duck=C.createGain();duck.connect(out);const ds=C.createGain();ds.gain.value=.3;duck.connect(ds).connect(rev);
  const kick=(t,v=.95)=>{const g=env(t,v,.002,.3),o=osc('sine',150,t,.36,g);o.frequency.exponentialRampToValueAtTime(46,t+.09);g.connect(out);noise(t,.012,'highpass',2500,.5,.25);
    duck.gain.setValueAtTime(.35,t);duck.gain.linearRampToValueAtTime(1,t+st*2.6)};
  const clap=(t,v=.5)=>{for(const o of[0,.011,.022])noise(t+o,o===.022?.17:.02,'bandpass',1500,.9,v,.35)};
  const snare=(t,v=.4)=>{noise(t,.13,'bandpass',2300,.6,v,.2);const g=env(t,v*.7,.001,.09);osc('triangle',210,t,.12,g);g.connect(out)};
  const hat=(t,v,d=.035)=>noise(t,d,'highpass',8200,.7,v);
  const shaker=(t,v)=>noise(t,.05,'bandpass',5600,1.2,v);
  const conga=(t,f,v)=>{const g=env(t,v,.002,.16),o=osc('sine',f*1.25,t,.2,g);o.frequency.exponentialRampToValueAtTime(f,t+.03);g.connect(out);g.connect(ds)};
  const bass=(t,m,d,v=.34)=>{const f=C.createBiquadFilter();f.type='lowpass';f.Q.value=5;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(180,t+d);
    const g=env(t,v,.006,d);osc('sawtooth',hz(m),t,d+.05,f);osc('square',hz(m),t,d+.05,f,-7);const sub=C.createGain();sub.gain.value=.8;osc('sine',hz(m),t,d+.05,sub);sub.connect(g);f.connect(g).connect(duck)};
  const stab=(t,ms,d,v,cut)=>{const f=C.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(cut*.35,t+d);const g=env(t,v,.008,d);
    for(const m of ms)for(const q of[-9,8])osc('sawtooth',hz(m),t,d+.05,f,q);f.connect(g).connect(duck)};
  const pad=(t,ms,d,v)=>{const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=1300;const g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.25);g.gain.setValueAtTime(v,t+d-.2);g.gain.linearRampToValueAtTime(0,t+d);
    for(const m of ms)for(const q of[-11,11])osc('sawtooth',hz(m),t,d,f,q);f.connect(g).connect(duck)};
  let bar=0;const total=FORM.reduce((a,f)=>a+f[1],0);
  for(const [k,n] of FORM)for(let b=0;b<n;b++,bar++){
    const T=i=>(bar*16+i)*st, c=s.chords[b%4], big=k==='chorus', tri=[c,c+2,c+4].map(d=>{let m=note(s,d);while(m>s.root+15)m-=12;while(m<57)m+=12;return m});
    let lo=note(s,c);while(lo>43)lo-=12;while(lo<31)lo+=12;
    if(k==='end'){ if(b===0){kick(T(0));clap(T(0));stab(T(0),tri,1.6,.12,3000);bass(T(0),lo,1.4)} continue }
    const last=b===n-1, br=k==='break';
    if(k==='intro'&&b===0){for(let i=0;i<4;i++)hat(T(i*4),.3,.05);pad(T(0),tri,16*st,.035);continue}
    if(s.style==='reggaeton'){
      if(!br||last)for(const i of[0,4,8,12])kick(T(i),br?.6:.9);
      if(!br)for(const i of[3,6,11,14])snare(T(i),i%8===6?.42:.32); else conga(T(6),260,.3),conga(T(11),200,.3);
      for(let i=0;i<16;i+=2)shaker(T(i),i%4?.17:.09);
      if(big)for(const [i,f]of[[2,300],[7,220],[10,300],[13,260],[15,220]])conga(T(i),f,.2);
      for(const [i,d]of[[0,2.6],[3,2.6],[6,1.8],[8,2.6],[11,2.6],[14,1.8]])if(!br)bass(T(i),lo+(i===14?7:0),d*st);
      for(const i of big?[2,6,10,14]:[4,12])stab(T(i),tri,.22,.05,2600);
    }else if(s.style==='disco'){
      if(!br||last)for(const i of[0,4,8,12])kick(T(i));
      if(!br){clap(T(4));clap(T(12))}
      for(const i of[2,6,10,14])hat(T(i),big?.26:.18,.12); for(let i=0;i<16;i++)if(i%2)hat(T(i),.07);
      if(!br)for(let i=0;i<16;i+=2)bass(T(i),lo+(i%4?12:0),1.6*st,.3);
      for(const i of big?[0,3,6,8,11,14]:[2,6,11,14])stab(T(i),tri,.16,.055,big?4200:2600);
    }else{
      if(!br||last)for(const i of[0,4,8,12])kick(T(i),1);
      if(!br){clap(T(4),.55);clap(T(12),.55)}
      for(const i of[2,6,10,14])hat(T(i),.24,.09);
      if(!br)for(let i=0;i<16;i++)if(i%4)bass(T(i),lo+(big&&i%4===3?12:0),.95*st,.3);
      if(big)for(const i of[0,3,6,8,11,14])stab(T(i),[...tri,tri[0]+12],.2,.055,5200);
      else for(const i of[4,7,12,15])stab(T(i),tri,.12,.04,2400);
    }
    if(big||br)pad(T(0),tri,16*st,br?.045:.028);
    if(last&&(k==='verse'||br))for(let i=8;i<16;i++)snare(T(i),.12+(i-8)*.045);   // drum fill
    if(big&&b===0)noise(T(0),1.6,'highpass',5000,.4,.28,.4);                        // crash
  } }

function lead(s,C){
  const {out,rev,env,osc}=rig(C),dl=C.createDelay(1);dl.delayTime.value=45/s.bpm;const fb=C.createGain();fb.gain.value=.28;dl.connect(fb).connect(dl);fb.connect(out);
  for(const n of melody(s)){const big=n.k==='chorus',up=s.root<54?12:0,f=hz(note(s,n.d)+up+(s.style==='reggaeton'?0:0)),d=n.k==='break'||n.k==='end'?.9:.3;
    const g=env(n.t,big?.26:.2,.004,d);
    if(s.style==='reggaeton'){osc('sine',f,n.t,d+.1,g);const h=env(n.t,.09,.001,.09);osc('sine',f*4,n.t,.12,h);h.connect(g);const o2=C.createGain();o2.gain.value=.35;osc('triangle',f*2,n.t,d+.1,o2);o2.connect(g)}
    else{const fl=C.createBiquadFilter();fl.type='lowpass';fl.Q.value=3;fl.frequency.setValueAtTime(big?6500:3800,n.t);fl.frequency.exponentialRampToValueAtTime(700,n.t+d);
      for(const q of[-10,0,10])osc(s.style==='disco'?'square':'sawtooth',f,n.t,d+.1,fl,q);const p=C.createGain();p.gain.value=.4;fl.connect(p).connect(g)}
    g.connect(out);g.connect(dl);const x=C.createGain();x.gain.value=.3;g.connect(x).connect(rev);} }

export async function render(s,rate=44100){
  const L=Math.ceil((songLength(s)+.5)*rate),mk=async f=>{const C=new OfflineAudioContext(2,L,rate);f(s,C);return C.startRendering()};
  return Promise.all([mk(band),mk(lead)]); }
