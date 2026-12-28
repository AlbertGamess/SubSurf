// Game Mash: music and sound, all made in the browser.
'use strict';
const AU=(()=>{
  let c,out,mus,sfxG,nb,on=true,world=0,boss=false,step=0,next=0,timer,el,duck=1,vol=.9;
  const SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],har:[0,2,3,5,7,8,11],mix:[0,2,4,5,7,9,10],phr:[0,1,4,5,7,8,10]};
  // One tune per world: digits are notes of the scale, dots are rests. 64 steps of sixteenths.
  const TUNE=[
    {b:132,r:60,s:'maj',p:[0,5,3,4],w:'bell',m:'4.4.5.4.2...0.2.3.3.4.3.1.......2.2.3.2.0...4.5.6.5.4.6.7.......'},
    {b:140,r:55,s:'mix',p:[0,0,3,4],w:'pluck',m:'0.240.247.6.4...3.5.7.5.4.2.0...0.240.247.8.9...8.7.6.4.7...7...'},
    {b:150,r:57,s:'har',p:[0,3,4,0],w:'piano',m:'7.6.7.4...2.4.0.3.4.5.3.7...5...4.6.8.9.8.6.4.6.7.7..4.2.0.....'},
    {b:146,r:62,s:'maj',p:[0,3,1,4],w:'brass',m:'0.0.2.0.4...2...5.5.4.3.5...3...1.1.3.1.5...3...6.5.4.5.6.7.8...'},
    {b:136,r:53,s:'phr',p:[0,1,0,4],w:'brass',m:'0...1.2.1...0...4.3.2.1.2.......7...6.4.3...4...5.4.3.2.1...0...'},
    {b:160,r:50,s:'har',p:[0,5,3,4],w:'saw',m:'0.0.7.0.0.6.5.4.0.0.7.0.8.7.6.5.3.3.7.3.3.5.4.3.4.6.8.6.b.9.8.6.'}];
  // Every other world gets its own song, always the same one, written from its number.
  const made={};
  function tune(i){const o=GAMES[i];if(!o)return TUNE[0];if(o.old!=null)return TUNE[o.old];if(made[i])return made[i];
    let q=(i*7919+13)%2147483647;const R=n=>{q=q*48271%2147483647;return q%n};const dark=/evilsister|dare|dojo|susi|sleepover|momhouse|echo|lighthouse/.test(o.id),
      s=dark?['min','har','phr'][R(3)]:['maj','maj','mix'][R(3)],p=(dark?[[0,5,3,4],[0,1,0,4],[0,3,5,4],[0,6,5,4]]:[[0,5,3,4],[0,3,4,0],[0,4,5,3],[3,4,0,5],[0,0,3,4]])[R(dark?4:5)];
    const RH=['x.x.x...x.x.x...','x..x..x.x..x..x.','x.xxx.x.x...x...','x...x.xxx.x.x...','x.x..x.xx.x.x...','x..x..x...x.x.x.'],a=RH[R(6)],b=RH[R(6)];
    let n=4;const bar=(r,ch,k)=>[...r].map((c,j)=>{if(c=='.')return'.';if(j%8==0)n=ch%7+[0,2,4,7][R(4)];else n+=[-1,1,1,-1,-2,2][R(6)];n=Math.max(0,Math.min(12,n));return n.toString(16)}).join('');
    const A=bar(a,p[0]),B=bar(b,p[2]),A2=bar(a,p[1]).slice(0,8)+A.slice(0,8);return made[i]={b:124+R(8)*5,r:52+R(11),s,p,w:['bell','pluck','piano','brass','saw','pluck'][R(6)],m:A+A2+B+bar(a,p[3]),o:dark,g:R(3)}}
  const f=n=>440*2**((n-69)/12);
  const deg=(t,d)=>{const s=SC[t.s];return t.r+s[((d%7)+7)%7]+12*Math.floor(d/7)};
  function env(g,t,a,p,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  function osc(type,fr,t,d,p,dest,to,a=.004){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);env(g,t,a,p,d);o.connect(g).connect(dest);o.start(t);o.stop(t+a+d+.03)}
  function noise(t,d,p,fr,type,dest,to,q=1){const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(fr,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,.003,p,d);s.connect(b).connect(g).connect(dest);s.start(t,Math.random());s.stop(t+d+.05)}
  const LEAD={
    bell(n,t,d){osc('sine',f(n+12),t,.7,.13,mus);osc('sine',f(n+31),t,.25,.04,mus)},
    pluck(n,t,d){osc('triangle',f(n+12),t,.28,.22,mus);osc('square',f(n+12),t,.07,.05,mus)},
    piano(n,t,d){osc('triangle',f(n+12),t,.5,.2,mus);osc('sine',f(n+24),t,.2,.07,mus);noise(t,.012,.05,3000,'bandpass',mus)},
    brass(n,t,d){osc('sawtooth',f(n+12),t,.2,.08,mus,null,.02);osc('square',f(n),t,.2,.05,mus,null,.02)},
    saw(n,t,d){osc('sawtooth',f(n+12),t,.16,.08,mus);osc('sawtooth',f(n+12)*1.008,t,.16,.08,mus)}};
  function tick(){
    if(!c||c.state!=='running')return;
    if(next<c.currentTime-.3)next=c.currentTime+.05;
    while(next<c.currentTime+.16){const T=tune(world),s=step%64,k=T.g!==undefined?(T.o?5:[1,2,3][T.g]):TUNE.indexOf(T),bar=s>>4,q=s%16,t=next,ch=T.p[bar],sp=15/(T.b*(boss?1.1:1));
      const m=T.m[s];if(m&&m!=='.'){const n=deg(T,parseInt(m,16));LEAD[T.w](n,t,sp);if(boss)osc('square',f(n+12),t,.09,.035,mus)}
      const br=T.r-24;
      if(k==4){if(q%4==0)osc('sawtooth',f(deg({...T,r:br},q%8?ch+4:ch)),t,.2,.2,mus,null,.02)}
      else if(q%2==0)osc(k>4?'sawtooth':'triangle',f(deg({...T,r:br+(q%4==2?12:0)},ch)),t,sp*1.6,k>4?.13:.3,mus);
      if(q%4==2)for(const c3 of[0,2,4])osc(k==2?'triangle':'square',f(deg({...T,r:T.r-(T.r>58?12:0)},ch+c3)),t,.09,.035,mus);
      if(q%8==0||(boss&&(q==6||q==14||q==10))){osc('sine',150,t,.17,.6,mus,42);}
      if(q%8==4){noise(t,.13,.24,1900,'bandpass',mus);osc('triangle',210,t,.09,.2,mus,120)}
      if(q%2==0||boss)noise(t,q%4==2?.06:.025,.07,8500,'highpass',mus);
      if(k==0&&q%4==0)noise(t,.05,.07,6200,'bandpass',mus,null,6);
      if(s>=60)noise(t,.09,.16,900+(s-60)*300,'bandpass',mus);
      next+=sp*(k==1?(q%2?.8:1.2):1);step++}
  }
  function wake(){if(!c)return;if(c.state!=='running')c.resume().catch(()=>{});if(el&&on)el.play().catch(()=>{})}
  function init(){
    if(c)return wake();
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();
    const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;out=c.createGain();out.gain.value=on?vol:0;out.connect(cp).connect(c.destination);
    const ir=c.createBuffer(2,c.sampleRate*1.6,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2}const rv=c.createConvolver(),rg=c.createGain();rv.buffer=ir;rg.gain.value=.2;rv.connect(rg).connect(out);// a big room around everything
    mus=c.createGain();mus.gain.value=.5;mus.connect(out);sfxG=c.createGain();sfxG.gain.value=.75;sfxG.connect(out);mus.connect(rv);sfxG.connect(rv);
    nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // A silent looping clip keeps older iPhones playing sound with the ring switch off.
    try{const n=2000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((x,i)=>b[o+i]=x.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);el=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));el.loop=true}catch(e){}
    wake();timer=setInterval(tick,40)}
  const N=()=>c.currentTime;
  const FX={
    shot(){osc('square',1250,N(),.05,.028,sfxG,520)},
    hit(){osc('triangle',330+Math.random()*90,N(),.05,.1,sfxG,150)},
    pop(){noise(N(),.2,.35,1500,'bandpass',sfxG,250);osc('square',420,N(),.14,.14,sfxG,70)},
    star(k=0){const t=N(),n=79+[0,2,4,7,9,12,14,16][Math.min(7,k)];osc('sine',f(n),t,.12,.16,sfxG);osc('sine',f(n+7),t+.05,.16,.12,sfxG)},
    ring(k=0){const t=N();[0,4,7,12].forEach((n,i)=>osc('triangle',f(67+n+Math.min(k,6)*2),t+i*.045,.2,.2,sfxG))},
    power(){const t=N();for(let i=0;i<8;i++)osc('square',f(55+i*4),t+i*.045,.11,.1,sfxG)},
    roll(){noise(N(),.4,.34,700,'bandpass',sfxG,3200);osc('sine',240,N(),.3,.1,sfxG,720)},
    ping(big){const t=N();osc('sine',1760,t,.35,.2,sfxG);osc('triangle',2640,t,.22,.12,sfxG);if(big){osc('sine',880,t,.5,.25,sfxG);noise(t,.2,.3,3000,'bandpass',sfxG,600)}},
    zap(){const t=N();noise(t,.11,.16,3800,'bandpass',sfxG,900,3);osc('sawtooth',900+Math.random()*500,t,.07,.05,sfxG,180)},
    rocket(){noise(N(),.32,.2,500,'bandpass',sfxG,1500);osc('sine',170,N(),.16,.2,sfxG,60)},
    hurt(){noise(N(),.3,.6,700,'lowpass',sfxG,120);osc('sawtooth',260,N(),.35,.3,sfxG,60)},
    warn(){const t=N();for(let i=0;i<3;i++)osc('sawtooth',300,t+i*.42,.36,.16,sfxG,610)},
    throw(){noise(N(),.3,.2,500,'bandpass',sfxG,2600)},
    dash(){noise(N(),.7,.6,300,'bandpass',sfxG,2600)},
    boom(){noise(N(),1.3,.9,1800,'lowpass',sfxG,60);osc('sine',130,N(),.9,.7,sfxG,28)},
    portal(){noise(N(),1.5,.4,250,'bandpass',sfxG,5000);osc('sawtooth',90,N(),1.4,.14,sfxG,1100)},
    go(){const t=N();[60,64,67,72].forEach((n,i)=>osc('square',f(n),t+i*.07,.16,.12,sfxG))},
    super(){const t=N();osc('sawtooth',110,t,.9,.28,sfxG,880);noise(t,1,.5,400,'bandpass',sfxG,5000);[72,76,79,84].forEach((n,i)=>osc('square',f(n),t+.1+i*.08,.3,.09,sfxG))},
    roar(k=0){const t=N(),o0=GAMES[k].old,p=o0!=null?[150,120,520,330,95,62][o0]:80+(k*53)%340,d=o0!=null?[.8,1.3,.7,.8,1.2,1.7][o0]:.8+(k%5)*.18;k=p>450?2:p<100?5:0;
      const o=c.createOscillator(),l=c.createOscillator(),lg=c.createGain(),b=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o.frequency.setValueAtTime(p*.8,t);o.frequency.linearRampToValueAtTime(p*1.35,t+d*.3);o.frequency.exponentialRampToValueAtTime(p*.55,t+d);l.frequency.value=k==2?9:26;lg.gain.value=p*.16;l.connect(lg).connect(o.frequency);b.type='bandpass';b.Q.value=1.5;b.frequency.setValueAtTime(500,t);b.frequency.linearRampToValueAtTime(1500,t+d*.35);b.frequency.linearRampToValueAtTime(400,t+d);env(g,t,.05,.9,d);o.connect(b).connect(g).connect(sfxG);o.start(t);l.start(t);o.stop(t+d+.1);l.stop(t+d+.1);if(k>3)noise(t,d,.3,700,'bandpass',sfxG,200)},
    join(){const t=N();[60,64,67,72,76,79,84].forEach((n,i)=>osc('triangle',f(n+5),t+i*.06,.35,.18,sfxG))},
    lose(){const t=N();[67,63,60,55].forEach((n,i)=>osc('square',f(n),t+i*.2,.24,.14,sfxG))}
  };
  return{init,wake,play(n,a){if(c&&c.state==='running'&&on)try{FX[n](a)}catch(e){}},
    song(w,b){if(w!==world||b!==boss){if(w!==world)step=0;world=w;boss=b}},
    calm(v){if(mus)mus.gain.setTargetAtTime(v,c.currentTime,.12)},
    toggle(){on=!on;if(out)out.gain.setTargetAtTime(on?vol:0,c.currentTime,.03);if(el)on?el.play().catch(()=>{}):el.pause();return on},
    hush(h){if(c)h?c.suspend():wake()},get on(){return on}}
})();
