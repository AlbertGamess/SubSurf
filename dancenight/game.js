import {SONGS,chart,songLength} from './music.js';
import {buildStage} from './stage.js';
import {PLACES,WEAR} from './venues.js';
const $=i=>document.getElementById(i),fx=$('fx'),c=fx.getContext('2d'),COL=['#ff4f7b','#27c7ff','#ffd02e','#3fe08f'],ROT=[-Math.PI/2,Math.PI,0,Math.PI/2];
const PERFECT=.065,GOOD=.14;
let W,H,D,st,AC,an,lg,src=[],mode='menu',song=null,level=0,notes=[],t0=0,pos=0,score=0,combo=0,best=0,hits=0,perf=0,clock=0,parts=[],rings=[],press=[0,0,0,0],flash=[0,0,0,0],pop=0,cache=[],run=0,spec=new Float32Array(16),fd,shown=0;
const saved=(()=>{try{return JSON.parse(localStorage.getItem('dance-night'))||{}}catch{return{}}})();

saved.c??=0;saved.own??=[0];saved.w??=0;saved.oc??=[0];saved.col??=0;saved.p??=-1;const keep=()=>{try{localStorage.setItem('dance-night',JSON.stringify(saved))}catch{}};let fever=0,got=0,golds=0;const COLS=['#ffffff','#ff9ac0','#8ad0ff','#a8ff9a','#ffd860','#c8a0ff'],WP=[0,60,60,120,120,300,300,400],CP=[0,40,40,40,150,150];
const size=()=>{D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;fx.width=W*D;fx.height=H*D};size();addEventListener('resize',size);
// note track: y and scale for a note z beats of travel away (0 = on the target)
const geo=()=>{const bw=Math.min(W*.97,H*.78,600),yh=H-Math.max(bw*.17,H*.1)-12;return{bw,yh,yv:H*.43,lw:bw/4}};
const at=(z,g)=>{const s=1/(1+Math.max(-.25,z)*2.6);return{s,y:g.yv+(g.yh-g.yv)*s}};
const TRAVEL=[1.9,1.6,1.4];

const arrow=(x,y,r,l,fill,edge,a=1,sq=.8)=>{c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(1,sq);c.rotate(ROT[l]);c.beginPath();
  c.moveTo(0,-r*.86);c.lineTo(r*.82,-r*.02);c.lineTo(r*.38,-r*.02);c.lineTo(r*.38,r*.78);c.lineTo(-r*.38,r*.78);c.lineTo(-r*.38,-r*.02);c.lineTo(-r*.82,-r*.02);c.closePath();
  c.lineJoin='round';if(edge){c.lineWidth=r*.24;c.strokeStyle=edge;c.stroke()}if(fill){c.lineWidth=r*.1;c.strokeStyle=fill;c.stroke();c.fillStyle=fill;c.fill()}c.restore()};
// notes are pre-drawn glossy sprites
const sprites=COL.map((col,l)=>{const k=document.createElement('canvas');k.width=k.height=220;const o=c;const x=k.getContext('2d');x.translate(110,110);
  const disc=(r,f,dy=0)=>{x.beginPath();x.ellipse(0,dy,r,r*.8,0,0,7);x.fillStyle=f;x.fill()};
  disc(98,'#0008',12);disc(96,'#0b060a',5);let g=x.createLinearGradient(0,-80,0,80);g.addColorStop(0,'#fff');g.addColorStop(.35,col);g.addColorStop(1,col);disc(94,g);
  g=x.createRadialGradient(0,-30,10,0,0,86);g.addColorStop(0,'#3a2c36');g.addColorStop(1,'#120a10');disc(80,g);
  x.save();x.scale(1,.8);x.rotate(ROT[l]);x.beginPath();x.moveTo(0,-56);x.lineTo(54,0);x.lineTo(25,0);x.lineTo(25,50);x.lineTo(-25,50);x.lineTo(-25,0);x.lineTo(-54,0);x.closePath();x.lineJoin='round';x.lineWidth=10;x.strokeStyle=x.fillStyle=col;x.shadowColor=col;x.shadowBlur=22;x.stroke();x.shadowBlur=0;x.fill();x.restore();
  x.beginPath();x.ellipse(0,-38,58,24,0,0,7);g=x.createLinearGradient(0,-62,0,-14);g.addColorStop(0,'#fff8');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fill();return k});

const gsp=COL.map((_,l)=>{const k=document.createElement('canvas');k.width=k.height=220;const x=k.getContext('2d');x.drawImage(sprites[l],0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=.75;const g=x.createLinearGradient(0,20,0,200);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#ffc02e');g.addColorStop(1,'#c87800');x.fillStyle=g;x.fillRect(0,0,220,220);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.translate(110,106);x.beginPath();for(let i=0;i<10;i++){const r=i%2?26:58,a=i*Math.PI/5;x[i?'lineTo':'moveTo'](Math.sin(a)*r,-Math.cos(a)*r*.8)}x.closePath();x.fillStyle='#fff';x.shadowColor='#a05a00';x.shadowBlur=12;x.fill();x.shadowBlur=0;x.save();x.scale(1,.8);x.rotate(ROT[l]);x.fillStyle='#b86a00';x.beginPath();x.moveTo(0,-22);x.lineTo(20,0);x.lineTo(9,0);x.lineTo(9,18);x.lineTo(-9,18);x.lineTo(-9,0);x.lineTo(-20,0);x.fill();x.restore();return k});
function draw(dt){
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);if(mode!=='play'&&mode!=='pause')return;
  const g=geo(),X=(l,s)=>W/2+(l-1.5)*g.lw*s,far=at(1,g),near=at(-.18,g);
  const grad=(a,b)=>{const q=c.createLinearGradient(0,far.y,0,g.yh);q.addColorStop(0,a);q.addColorStop(.45,b);q.addColorStop(1,b);return q};
  const quad=(a,b,f)=>{c.beginPath();c.moveTo(W/2+a*g.lw*far.s,far.y);c.lineTo(W/2+b*g.lw*far.s,far.y);c.lineTo(W/2+b*g.lw*near.s,near.y);c.lineTo(W/2+a*g.lw*near.s,near.y);c.fillStyle=f;c.fill()};
  quad(-2,2,grad('#08040800','#080408b8'));
  for(let l=0;l<4;l++){if(press[l]>0||flash[l]>0){c.globalAlpha=Math.min(1,Math.max(press[l]*.25,flash[l]*.4));quad(l-2,l-1,grad(COL[l]+'00',COL[l]));c.globalAlpha=1}}
  for(let i=0;i<5;i++)quad(i-2-.012,i-2+.012,grad('#fff0','#ffffff55'));
  const bs=60/song.bpm,tr=TRAVEL[song.lv];
  for(let b=Math.ceil(pos/bs);b*bs<pos+tr;b++){const p=at((b*bs-pos)/tr,g),w=g.bw*p.s;c.globalAlpha=(1-(b*bs-pos)/tr)*(b%4?.18:.5);c.fillStyle='#fff';c.fillRect(W/2-w/2,p.y-p.s,w,2*p.s);c.globalAlpha=1}
  const R=g.lw*.46,pulse=1-(pos/bs-Math.floor(pos/bs));
  for(let l=0;l<4;l++){press[l]=Math.max(0,press[l]-dt*5);flash[l]=Math.max(0,flash[l]-dt*4);const x=X(l,1),r=R*(1-press[l]*.12+pulse*.03);
    c.beginPath();c.ellipse(x,g.yh,r,r*.8,0,0,7);c.fillStyle='#0a060acc';c.fill();c.lineWidth=R*.09;c.strokeStyle=COL[l];c.stroke();arrow(x,g.yh,r*.6,l,null,COL[l]+(press[l]>.3?'ff':'66'))}
  for(let i=notes.length-1;i>=0;i--){const n=notes[i];if(n.done)continue;const z=(n.t-pos)/tr;if(z>1||z<-.2)continue;const p=at(z,g),r=R*p.s*1.06*1.1;c.globalAlpha=Math.min(1,(1-z)*5)*(n.miss?.3:1);if(n.g&&!n.miss){const q=c.createRadialGradient(X(n.l,p.s),p.y,0,X(n.l,p.s),p.y,r*1.7);q.addColorStop(0,'#ffe27a');q.addColorStop(.5,'#ffc02e90');q.addColorStop(1,'#ffc02e00');c.fillStyle=q;c.fillRect(X(n.l,p.s)-r*1.7,p.y-r*1.7,r*3.4,r*3.4)}c.drawImage(n.g?gsp[n.l]:sprites[n.l],X(n.l,p.s)-r,p.y-r,r*2,r*2);c.globalAlpha=1}
  c.globalCompositeOperation='lighter';
  rings=rings.filter(r=>(r.a-=dt*2.8)>0);for(const r of rings){const k=1-r.a;c.globalAlpha=r.a;c.lineWidth=R*.2*r.a+1;c.strokeStyle=r.c;c.beginPath();c.ellipse(X(r.l,1),g.yh,R*(1+k*1.1),R*.8*(1+k*1.1),0,0,7);c.stroke();
    if(r.p){const q=c.createRadialGradient(X(r.l,1),g.yh,0,X(r.l,1),g.yh,R*2);q.addColorStop(0,'#fff');q.addColorStop(.3,r.c);q.addColorStop(1,'#0000');c.fillStyle=q;c.fillRect(X(r.l,1)-R*2,g.yh-R*2,R*4,R*4)}}
  parts=parts.filter(p=>(p.a-=dt*1.5)>0);for(const p of parts){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=p.a;c.fillStyle=p.c;const s=p.s*p.a;c.beginPath();c.moveTo(p.x,p.y-s);c.lineTo(p.x+s*.3,p.y-s*.3);c.lineTo(p.x+s,p.y);c.lineTo(p.x+s*.3,p.y+s*.3);c.lineTo(p.x,p.y+s);c.lineTo(p.x-s*.3,p.y+s*.3);c.lineTo(p.x-s,p.y);c.lineTo(p.x-s*.3,p.y-s*.3);c.fill()}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  pop=Math.max(0,pop-dt*5);if(combo>4){const s=Math.min(W*.15,64)*(1+pop*.3);c.font=`${s}px "Lilita One",sans-serif`;c.textAlign='right';c.lineWidth=s*.16;c.strokeStyle='#0009';c.lineJoin='round';const x=Math.min(W-18,W/2+g.bw*.62),y=H*.2;c.strokeText(combo,x,y);c.fillStyle=combo>=30?'#ffd02e':'#fff';c.fillText(combo,x,y)}
}
function hit(l){
  if(mode!=='play')return;press[l]=1;let n=null;for(const q of notes)if(!q.done&&!q.miss&&q.l===l&&Math.abs(q.t-pos)<GOOD){n=q;break}
  if(!n)return;const p=Math.abs(n.t-pos)<PERFECT;n.done=true;hits++;perf+=p;combo++;best=Math.max(best,combo);score+=(p?100:60)*(1+Math.min(3,Math.floor(combo/15)))*(fever>0?2:1);if(n.g){golds++;fever=8;st.jets(1.6);st.burst()}pop=1;flash[l]=1;rings.push({l,c:p?'#ffd98a':COL[l],a:1,p});
  const g=geo(),x=W/2+(l-1.5)*g.lw;for(let i=0;i<(p?16:7);i++)parts.push({x,y:g.yh,vx:(Math.random()-.5)*620,vy:-180-Math.random()*520,a:.6+Math.random()*.5,s:5+Math.random()*9,c:i%3?COL[l]:'#fff'});
  lg.gain.setTargetAtTime(1,AC.currentTime,.01);const hold=Math.min(1.2,90/song.bpm);st.main.hit(l,hold);st.bk.forEach(d=>d.hit(l,hold));if(p)st.bump();
  if(combo%25===0)st.jets(1.4);if(combo===20||combo===50||combo===90)st.burst();if(combo%16===0){st.main.twirl();st.bk.forEach(d=>d.twirl())}}
function miss(n){n.miss=true;if(combo>7)st.main.miss();combo=0;lg.gain.setTargetAtTime(.12,AC.currentTime,.02)}

const stop=()=>{for(const s of src){try{s.onended=null;s.stop()}catch{}}src=[]};
async function play(i){
  const id=++run;stop();level=i;song=SONGS[i];
  try{navigator.audioSession&&(navigator.audioSession.type='playback')}catch{}
  if(!AC){AC=new(window.AudioContext||webkitAudioContext)();an=AC.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.6;an.connect(AC.destination);fd=new Uint8Array(an.frequencyBinCount);lg=AC.createGain();lg.connect(an)}
  AC.resume();show('busy');st.palette(song.colors);setPlace();st.main.finish(false);
  await new Promise(r=>setTimeout(r,60));const buf=cache[i]??=await AC.decodeAudioData(await (await fetch(`song${i+1}.mp3`)).arrayBuffer());if(id!==run)return;await AC.resume();
  notes=chart(song,song.lv).map((n,k)=>({...n,g:k%26===25}));fever=golds=0;score=combo=best=hits=perf=0;shown=-1;parts=[];rings=[];
  t0=AC.currentTime+1.1;pos=-1.1;lg.gain.cancelScheduledValues(0);lg.gain.value=1;
  // left channel = band, right channel = melody
  {const s=AC.createBufferSource(),sp=AC.createChannelSplitter(2);s.buffer=buf;s.connect(sp);sp.connect(an,0);sp.connect(lg,1);s.start(t0);src.push(s)}show('play')}
function show(m){mode=m;$('hud').hidden=m!=='play'&&m!=='pause';$('menu').hidden=m!=='menu';$('end').hidden=m!=='end';$('paused').hidden=m!=='pause';$('busy').hidden=m!=='busy'}
function finish(){
  const n=notes.length,q=(perf+(hits-perf)*.7)/n,s=q>.92?5:q>.8?4:q>.6?3:q>.35?2:1;stop();saved[level]=Math.max(saved[level]||0,s);got=Math.round(score/400)+golds*5;saved.c+=got;keep();coinNow();
  $('stars').innerHTML=[0,1,2,3,4].map(i=>`<svg viewBox="0 0 24 24" class="${i<s?'on':''}" style="animation-delay:${.2+i*.18}s"><path d="M12 .8l3.4 7.2 7.8 1-5.7 5.4 1.4 7.8L12 18.4l-6.9 3.8 1.4-7.8L.8 9l7.8-1z"/></svg>`).join('');$('stars').setAttribute('aria-label',s+' of 5 stars');
  $('final').textContent=score;$('got').innerHTML='+'+got+CI;show('end');st.main.finish(true);if(s>2)st.burst()}
const pause=()=>{if(mode==='play'){AC.suspend();show('pause')}},home=()=>{song=null;setPlace();extras();run++;stop();AC?.resume();st.main.finish(false);menu();show('menu')};
function menu(){const fl='<svg viewBox="0 0 20 24"><path d="M11 0c1 5 7 8 7 15a8 8 0 0 1-16 1c0-4 2-6 3-9 1 2 2 3 3 3 2-3 1-6 3-10z"/></svg>';
  $('songs').innerHTML=SONGS.map((s,i)=>`<button style="--a:${s.colors[0]}" aria-label="Song ${i+1}, ${['easy','medium','hard'][s.lv]}"><b><svg viewBox="0 0 20 20"><path d="M5 2l13 8-13 8z"/></svg></b><span>${fl.repeat(s.lv+1)}</span></button>`).join('');
  [...$('songs').children].forEach((b,i)=>b.onclick=()=>play(i))}
$('pause').onclick=pause;$('resume').onclick=()=>{AC.resume();show('play')};$('quit').onclick=$('home').onclick=home;$('again').onclick=()=>play(level);
document.addEventListener('visibilitychange',()=>document.hidden&&pause());
fx.addEventListener('pointerdown',e=>{e.preventDefault();const g=geo(),l=Math.floor((e.clientX-W/2)/g.lw+2);if(e.clientY>H*.45)hit(Math.max(0,Math.min(3,l)))});
addEventListener('keydown',e=>{const l={ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,d:0,f:1,j:2,k:3}[e.key];if(l!==undefined&&mode==='play'){e.preventDefault();if(!e.repeat)hit(l)}if(e.key==='Escape')mode==='pause'?$('resume').click():pause()});

const CI='<svg class="ci" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#c87800"/><circle cx="12" cy="11" r="10" fill="#ffc02e"/><path d="M12 4l2 4.600 5 .500-3.800 3.300 1.200 4.900L12 14.700l-4.400 2.600 1.200-4.900L5 9.100l5-.500z" fill="#fff3c0"/></svg>';
const coinNow=()=>{for(const e of document.querySelectorAll('.cn'))e.innerHTML=CI+saved.c};
const PI_=['<path d="M3 19V9l9-6 9 6v10h-6v-6H9v6z"/>','<path d="M11 21c0-6 0-9 2-12-3-1-6 0-8 3 0-5 4-7 8-5-1-2-3-3-5-3 4-2 7 0 7 3 3-1 6 1 6 5-2-2-4-3-7-2-1 3-1 6-1 11z"/>','<path d="M3 21V9h5v12zM10 21V3h5v18zM17 21v-9h4v9z"/>','<path d="M11 1h2v4a8 8 0 1 1-2 0z"/>','<circle cx="12" cy="12" r="6"/><path d="M1 16C6 18 19 13 23 7c1 5-10 13-22 9z"/>'];
function setPlace(){st.place(PLACES[saved.p<0?(song?.place??0):saved.p])}
function extras(){coinNow();$('pl').innerHTML=PLACES.map((p,i)=>`<button aria-label="Place ${i+1}" class="${saved.p===i?'on':''}"><svg viewBox="0 0 24 24">${PI_[i]}</svg></button>`).join('');[...$('pl').children].forEach((b,i)=>b.onclick=()=>{saved.p=saved.p===i?-1:i;keep();setPlace();extras()})}
const HI=['<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3"/>','<path d="M4 3l5 5h6l5-5v12a8 7 0 0 1-16 0z"/>','<path d="M12 3l7 18H5z"/><circle cx="12" cy="3" r="2.500"/>','<path d="M12 9a4 4 0 1 1 3 2 4 4 0 1 1-1 4 4 4 0 1 1-4 0 4 4 0 1 1-1-4 4 4 0 1 1 3-2z"/>','<ellipse cx="12" cy="7" rx="9" ry="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M2 14c5-1 8 2 9 7-5 0-9-2-9-7zM22 14c-5-1-8 2-9 7 5 0 9-2 9-7z"/>','<path d="M3 19V6l5 5 4-7 4 7 5-5v13z"/>','<path d="M12 1l6 16h4v3H2v-3h4z"/>','<path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 4c-5 0-7 2-7 5s2 5 7 5 7-2 7-5-2-5-7-5z"/>'];
function closet(){coinNow();const row=(id,n,own,on,pr,pic,f)=>{$(id).innerHTML=Array.from({length:n},(_,i)=>`<button aria-label="${id} ${i+1}" class="${on===i?'on':''}">${pic(i)}${own.includes(i)?'':`<em>${CI}${pr[i]}</em>`}</button>`).join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>{if(!own.includes(i)){if(saved.c<pr[i]){b.classList.add('no');setTimeout(()=>b.classList.remove('no'),350);return}saved.c-=pr[i];own.push(i);st.burst();st.jets(1)}f(i);keep();dressUp();closet()})};
  row('hats',WEAR.length,saved.own,saved.w,WP,i=>`<svg viewBox="0 0 24 24">${HI[i]}</svg>`,i=>saved.w=i);row('cols',COLS.length,saved.oc,saved.col,CP,i=>`<s style="background:${COLS[i]}"></s>`,i=>saved.col=i)}
const dressUp=()=>st.dress(WEAR[saved.w],COLS[saved.col]);
$('cl').onclick=()=>{$('songs').hidden=$('ex').hidden=true;$('closet').hidden=false;$('ttl').hidden=true;closet()};$('cx').onclick=()=>{$('songs').hidden=$('ex').hidden=false;$('closet').hidden=true;$('ttl').hidden=false;extras()};
function step(dt){
  fever=Math.max(0,fever-(mode==='play'?dt:0));$('fv').style.opacity=fever>0&&mode==='play'?1:0;$('fv').firstChild.style.transform=`scaleX(${fever/8})`;
  clock+=dt;let bpm=song&&mode!=='menu'?song.bpm:103,beat=clock*bpm/60;
  if(mode==='play'){const real=AC.currentTime-t0-(AC.outputLatency||0);pos+=dt;const e=real-pos;pos+=Math.abs(e)>.12?e:e*.12;beat=pos*bpm/60+64;
    if(window.AUTO)for(const n of notes)if(!n.done&&n.t<=pos)hit(n.l);
    for(const n of notes){if(n.t>pos)break;if(!n.done&&!n.miss&&pos-n.t>GOOD)miss(n)}
    if(shown!==score){shown=score;$('score').textContent=score}$('bar').firstChild.style.transform=`scaleX(${Math.max(0,Math.min(1,pos/songLength(song)))})`;
    an.getByteFrequencyData(fd);for(let i=0;i<16;i++){const a=Math.floor(1.32**(i*1.12)+i*.6);spec[i]=(fd[Math.min(fd.length-1,a)]/255)**1.6}
    if(pos>songLength(song)-1)finish();
  }else for(let i=0;i<16;i++)spec[i]=.22+.2*Math.sin(clock*3+i*.8)*Math.sin(clock*5.1+i*1.7)+.12*(1-beat%1);
  if(mode!=='pause')st.frame(dt,{beat,bpm,hot:mode==='play'?Math.min(1,combo/40+(fever>0?.6:0)):mode==='end'?.6:0,spec,menu:mode!=='play',crewOn:mode==='end'||(mode==='play'&&combo>=20)});
  draw(mode==='pause'?0:dt)}
try{
  st=await buildStage($('gl'),p=>$('load').firstChild.style.width=p*100+'%');$('load').hidden=true;$('songs').hidden=$('ex').hidden=false;menu();dressUp();setPlace();extras();
  let last=performance.now();const loop=n=>{const dt=Math.min(.1,Math.max(.001,(n-last)/1000));last=n;step(dt);requestAnimationFrame(loop)};
  if(location.hash==='#test')window.T={step,play,st,saved,closet,extras,dressUp,setPlace,finish,hit,get notes(){return notes},set:o=>{for(const k in o)eval(k+'=o[k]')},info:()=>({pos,mode,combo,score,n:notes.length,hits})};else requestAnimationFrame(loop);
}catch(e){console.error(e);$('load').hidden=true;const d=document.createElement('div');d.id='err';d.textContent="The 3D stage couldn't start here. Close other tabs and reload.";document.body.append(d)}
