// Rules, narrator, sound and buttons.
{const $=i=>document.getElementById(i),W=window.W,wait=s=>new Promise(r=>setTimeout(r,s*1000)),L=window.LINES;
const ic={magic:'<path d="M5 35 23 17" stroke="#5b2fc0" stroke-width="5" stroke-linecap="round"/><path fill="#f5a800" d="m28 2 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>',clues:'<circle cx="17" cy="17" r="11" fill="#bfe6ff" stroke="#8a5a1c" stroke-width="4"/><path d="m26 26 10 10" stroke="#8a5a1c" stroke-width="6" stroke-linecap="round"/>',brave:'<path fill="#e8561c" d="M22 2C24 10 34 14 33 25a13 13 0 0 1-26 0c0-6 4-9 5-14 3 2 4 4 4 7 4-4 6-9 6-16z"/><path fill="#ffc928" d="M20 18c1 5 6 6 6 12a6 6 0 0 1-12 0c0-5 5-6 6-12z"/>',kind:'<path fill="#d3194b" d="M20 36C-4 20 4 4 13 5c4 0 6 3 7 6 1-3 3-6 7-6 9-1 17 15-7 31z"/>'};
const svg=k=>`<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">${ic[k]}</svg>`;
const HE={wizard:['Wizard','magic','Good at magic'],cat:['Cat detective','clues','Good at clues'],pirate:['Space pirate','brave','Good at being brave'],robot:['Robot','kind','Good at being kind']};
const SC=[{z:0,magic:'Make the crumbs glow',clues:'Sniff the trail',brave:'Run after it',kind:'Ask someone nicely'},{z:-37,magic:'Magic wind',clues:'Measure the gap',brave:'Take a giant jump',kind:'Hold hands'},{z:-71,magic:'Make a light',clues:'Follow the echo',brave:'March in first',kind:'Help each other'},{z:-119.5,magic:'Magic a surprise',clues:'Look for clues',brave:'Wake it up',kind:'Give it a cuddle'}];
let G={i:0,c:0,p:[],on:false},busy=false,run=0;

// sound
const au=new Audio();au.preload='auto';let ac,mg,muted=false,sayN=0;
function sound(){if(ac)return ac.resume();try{ac=new(window.AudioContext||webkitAudioContext)();mg=ac.createGain();mg.gain.value=.16;mg.connect(ac.destination);music()}catch(e){ac=null}}
function tone(f,t,d,v=.2,ty='sine',o){if(!ac||muted)return;const a=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;a.type=ty;a.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+min(.03,d/4));g.gain.exponentialRampToValueAtTime(.0006,s+d);a.connect(g).connect(o||ac.destination);a.start(s);a.stop(s+d)}
const {min}=Math;
let bar=0;function music(){if(!ac)return;const c=[[220,277,330,415],[185,220,277,330],[147,220,277,370],[165,208,247,330]][bar++%4];c.forEach((f,i)=>{tone(f/2,0,5.4,.16,'triangle',mg);tone(f*2,.5+i*.6+(bar%2)*.3,2.2,.13,'sine',mg)});setTimeout(music,4600)}
const fxs={good(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.6,.13,'triangle'))},bad(){[330,294,233,175].forEach((f,i)=>tone(f,i*.15,.4,.12,'triangle'))},tap(){tone(660,0,.12,.1)},dice(){[0,.38,.62,.8,.95,1.07].forEach((t,i)=>{tone(190-i*10,t,.07,.22,'square');tone(900,t,.03,.08,'square')})},win(){[523,523,659,784,659,784,1047].forEach((f,i)=>{tone(f,i*.16,.7,.14,'triangle');tone(f/2,i*.16,.6,.1)})}};
// The narrator: recorded voice first, the device's own voice if a recording won't play
function say(k){const n=++sayN,tx=L[k];$('say').textContent=tx;try{speechSynthesis.cancel()}catch(e){}
 return new Promise(res=>{let ok=0,to;const end=()=>{if(ok)return;ok=1;clearTimeout(to);if(mg)mg.gain.value=.16;res(n===sayN)};if(muted){au.pause();to=setTimeout(end,1200+tx.length*48);return}
 if(mg)mg.gain.value=.06;to=setTimeout(end,3500+tx.length*95);au.onended=end;const alt=()=>{if(ok||n!==sayN)return;try{const u=new SpeechSynthesisUtterance(tx);u.lang='en-GB';u.onend=end;speechSynthesis.speak(u)}catch(e){}};au.onerror=alt;if(gameLang==='es'){alt();return}au.src='v/'+k+'.mp3';au.play().catch(e=>{if(e.name!=='AbortError')alt()})})}
$('mute').onclick=()=>{muted=!muted;$('mute').classList.toggle('off',muted);au.muted=muted;if(mg)mg.gain.value=muted?0:.16;if(muted)try{speechSynthesis.cancel()}catch(e){}};

function hud(){$('hud').hidden=!G.on;$('hud').innerHTML=[0,1,2,3].map(i=>`<svg class="${i<G.c?'on':''}" viewBox="0 0 24 44"><rect x="8" y="17" width="8" height="25" rx="2" fill="#fff"/><path d="m8 24 8-5v5l-8 5zm0 10 8-5v5l-8 5z" fill="#e23a68"/><path class="fl" d="M12 1q7 9 0 15-7-6 0-15z" fill="#ffc02e"/></svg>`).join('')}
function big(t,f,dis){const b=$('big');b.hidden=!t;b.textContent=t||'';b.disabled=!!dis;b.onclick=()=>{if(busy)return;sound();fxs.tap();f()}}
function grid(a,f){$('g').className='four';$('g').innerHTML=a.map(([k,i,t,s,c])=>`<button id="b-${k}" class="${c||''}">${svg(i)}<span>${t}${s?`<small>${s}</small>`:''}</span></button>`).join('');a.forEach(([k])=>$('b-'+k).onclick=()=>{fxs.tap();f(k)})}

function title(){run++;G={i:0,c:0,p:[],on:false};hud();$('title').hidden=false;grid([],0);const s=W.st;s.z=0;s.face=0;s.awake=0;s.wave=0;s.glow=s.crumb=0;s.fx=null;W.lightCake(0);W.showDice(0);W.party(Object.keys(HE));W.shot('title',true)}
function pick(){say('intro');const draw=()=>{grid(Object.keys(HE).map(k=>[k,HE[k][1],HE[k][0],HE[k][2],G.p.includes(k)?'pick':'']),k=>{G.p=G.p.includes(k)?G.p.filter(x=>x!==k):[...G.p,k];if(G.p.includes(k)){W.fx(k,'hop');fxs.good()}draw()});for(const k in HE){const b=$('b-'+k);b.setAttribute('aria-pressed',G.p.includes(k))}big(G.p.length?'Let’s go!':'Pick your heroes',go,!G.p.length)};draw()}
async function go(){const r=++run;$('title').hidden=true;G.on=true;hud();grid([],0);big('');W.party(G.p);W.st.face=Math.PI;W.st.fx=null;W.shot('go');if(!(await say('rules'))||r!==run)return;scene()}
async function scene(){const r=++run,s=SC[G.i],h=G.p[G.i%G.p.length];W.showDice(0);W.st.fx=null;W.shot(G.i===3?'monster':'go');
 const show=()=>grid(['magic','clues','brave','kind'].map(k=>[k,k,s[k],HE[h][1]===k?'Two dice!':'',HE[h][1]===k?'best':'']),k=>dice(k,h));big('');show();
 if(await say('s'+G.i)&&r===run)say('turn_'+h)}
function dice(k,h){run++;const two=HE[h][1]===k;grid([],0);W.showDice(two?2:1);say(two?'good':'roll');big(two?'Roll two dice!':'Roll!',async()=>{busy=true;big('Rolling…',0,true);fxs.dice();const v=[0,0].slice(0,two?2:1).map(()=>1+Math.floor(Math.random()*6));await W.roll(v);busy=false;done(k,h,Math.max(...v))})}
async function done(k,h,v){const r=++run,ok=v>3;big('');$('say').textContent=v+(ok?'! It works!':'! Trouble!');fxs[ok?'good':'bad']();await wait(1);if(r!==run)return;W.showDice(0);W.st.act=W.heroes[h];W.st.face=0;W.shot('hero');await wait(.5);if(r!==run)return;
 W.fx(h,ok?'good':'bad');if(ok){G.c++;hud();if(k==='magic'&&!G.i)W.st.crumb=1;if(k==='magic'&&G.i===2)W.st.glow=1}if(G.i===3)W.st.awake=1;
 await say(`s${G.i}_${k}_${ok?'y':'n'}`);if(r!==run)return;W.st.face=Math.PI;W.st.fx=null;
 if(G.i<3){W.shot('go');G.i++;await W.walk(SC[G.i].z,G.i===3?9:7);if(r===run)scene()}else finale()}
async function finale(){const r=++run;W.st.awake=1;W.shot('party');W.lightCake(G.c);if(!(await say('end'))||r!==run)return;
 big(G.c?'Blow out the candles!':'Happy birthday, Moon!',async()=>{const q=++run;big('');W.blow();fxs.win();W.st.wave=1;W.st.face=0;for(let i=0;i<4;i++){W.burst((i-1.5)*1.7,2.5,-124,'conf',90);if(!i)say('bye');await wait(1)}if(q===run)big('Play again',()=>{title();pick()})});say('c'+G.c)}

function boot(d){title();$('say').textContent='';$('say').style.minHeight=0;const start=f=>()=>{$('say').style.minHeight='';f()};
 if(d&&d.on&&d.p&&d.p.length&&d.i<4)big('Keep playing',start(()=>{G=d;$('title').hidden=true;hud();W.party(G.p);W.st.z=SC[G.i].z;W.st.face=Math.PI;W.shot(G.i===3?'monster':'go',true);scene()}));
 else big('Play',start(pick))}
const hot=window.claude&&window.claude.hot;hot&&hot.snapshot&&hot.snapshot(()=>G);
if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data);
}
