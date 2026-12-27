/* Albert Games helper, the same file in every game. Load it before the game.
   1. Sound: wakes the sound on iPhone and iPad, also with the silent switch on.
   2. Language: English or Spanish, one choice for the whole website.
   A game puts its texts in lang.js:  LANG('en', String.raw`text in English¦texto en español`)
   The first word says which language the game is written in. § stands for anything that changes. */
(function(){
'use strict';
var W=window,KEY='albertgames-lang';
/* ---------- sound ---------- */
var list=[],Real=W.AudioContext||W.webkitAudioContext,quiet=null,media=[],touched=false;
if(Real){
  var Mine=function(o){var c=o===undefined?new Real():new Real(o);list.push(c);return c};
  Mine.prototype=Real.prototype;W.AudioContext=W.webkitAudioContext=Mine;
  var P=Real.prototype,sus=P.suspend,res=P.resume;
  if(sus)P.suspend=function(){this.__off=true;return sus.apply(this,arguments)};
  if(res)P.resume=function(){this.__off=false;return res.apply(this,arguments)};
  /* everything a game plays goes through one mixer: warmer, a little echo, and nothing too loud or too quiet */
  var N=W.AudioNode&&AudioNode.prototype,cn=N&&N.connect,dc=N&&N.disconnect,Out=W.AudioDestinationNode;
  if(cn&&Out){
    var mixer=function(c){if(c.__mix!==undefined)return c.__mix;c.__mix=null;try{
      var i=c.createGain(),lo=c.createBiquadFilter(),hi=c.createBiquadFilter(),cp=c.createDynamicsCompressor(),up=c.createGain(),cv=c.createConvolver(),cut=c.createBiquadFilter(),wet=c.createGain(),n=c.sampleRate*1.3|0,b=c.createBuffer(2,n,c.sampleRate);
      for(var k=0;k<2;k++){var d=b.getChannelData(k),f=0;for(var j=0;j<n;j++){var q=j/n;f+=(Math.random()*2-1-f)*(.75-.6*q);d[j]=f*Math.pow(1-q,3.2)*Math.min(1,j/260)}}
      cv.buffer=b;lo.type='lowshelf';lo.frequency.value=170;lo.gain.value=2.5;hi.type='highshelf';hi.frequency.value=5200;hi.gain.value=1.8;cut.type='highpass';cut.frequency.value=260;wet.gain.value=.2;
      cp.threshold.value=-15;cp.knee.value=14;cp.ratio.value=3.2;cp.attack.value=.004;cp.release.value=.18;up.gain.value=1.08;
      cn.call(i,lo);cn.call(lo,hi);cn.call(hi,cp);cn.call(i,cut);cn.call(cut,cv);cn.call(cv,wet);cn.call(wet,cp);cn.call(cp,up);cn.call(up,c.destination);c.__mix=i}catch(e){}return c.__mix};
    N.connect=function(d){if(d instanceof Out&&!this.context.startRendering){var m=mixer(this.context);if(m){cn.call(this,m);return d}}return cn.apply(this,arguments)};
    N.disconnect=function(d){if(d instanceof Out&&this.context.__mix)return dc.call(this,this.context.__mix);return dc.apply(this,arguments)}}
}
var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function session(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
session();
function silence(){ // a short silent sound, played over and over: with it, the iPhone does not mute the game
  var n=4410,b=new Uint8Array(44+n),d=new DataView(b.buffer),s=function(o,t){for(var i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};
  s(0,'RIFF');d.setUint32(4,36+n,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8820,true);d.setUint32(28,8820,true);d.setUint16(32,1,true);d.setUint16(34,8,true);s(36,'data');d.setUint32(40,n,true);
  for(var i=0;i<n;i++)b[44+i]=128;var t='';for(i=0;i<b.length;i++)t+=String.fromCharCode(b[i]);
  var a=new Audio('data:audio/wav;base64,'+btoa(t));a.loop=true;a.setAttribute('playsinline','');return a}
function wake(){
  touched=true;session();
  list.forEach(function(c){if(c.state!=='running'&&c.state!=='closed'&&!c.__off){try{var r=res.call(c);if(r&&r.catch)r.catch(function(){});var s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}catch(e){}}});
  if(ios&&!navigator.audioSession){try{quiet=quiet||silence();if(quiet.paused){var q=quiet.play();if(q&&q.catch)q.catch(function(){})}}catch(e){}}
  if(ios&&W.speechSynthesis&&!wake.said){wake.said=true;try{var u=new SpeechSynthesisUtterance(' ');u.volume=0;say0.call(speechSynthesis,u)}catch(e){}}
}
['touchend','click','keydown','pointerup'].forEach(function(n){W.addEventListener(n,wake,true);W.addEventListener(n,function(){setTimeout(wake,0);wake()},false)});
document.addEventListener('visibilitychange',function(){if(quiet){if(document.hidden)quiet.pause();else if(touched){var q=quiet.play();if(q&&q.catch)q.catch(function(){})}}if(!document.hidden)setTimeout(function(){if(touched)wake()},200)});
/* ---------- language ---------- */
var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
var now=saved==='es'||saved==='en'?saved:/^es/i.test(navigator.language||'')?'es':'en';
var src='',on=false,dict={},pats=[],frag=null,cache=new Map(),miss=new Set();
var esc=function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')},L='A-Za-z0-9À-ÿ';
W.LANG=function(from,text){src=from;
  if(from===now)return;on=true;
  var keys=[],i=from==='en'?0:1;
  text.split('\n').forEach(function(l){var p=l.split('¦');if(p.length<2)return;var a=p[i].replace(/\\n/g,'\n'),b=p[1-i].replace(/\\n/g,'\n');
    if(!/[A-Za-zÀ-ÿ]{2}/.test(a))return;if(a.indexOf('§')>=0){pats.push([new RegExp('^'+esc(a).replace(/§/g,'([\\s\\S]*?)')+'$'),b,a.length])}
    else{dict[a]=b;keys.push(a)}});
  pats.sort(function(x,y){return y[2]-x[2]});
  keys=keys.filter(function(k){return k.length>2&&/[A-Za-zÀ-ÿ]{2}/.test(k)}).sort(function(a,b){return b.length-a.length});
  try{frag=new RegExp('(^|[^'+L+'])('+keys.map(esc).join('|')+')(?=$|[^'+L+'])','g')}catch(e){}
};
function find(s,deep){
  if(Object.prototype.hasOwnProperty.call(dict,s))return dict[s];
  for(var i=0;i<pats.length;i++){var m=pats[i][0].exec(s);if(m){var k=1,out=pats[i][1].replace(/§(\d?)/g,function(_,n){return'\u0001'+(n||k++)+'\u0002'});
    return out.replace(/\u0001(\d+)\u0002/g,function(_,n){var g=m[+n]||'';return deep<3?tr(g,deep+1):g})}}
  var up=s.charAt(0).toUpperCase()+s.slice(1);if(up!==s&&Object.prototype.hasOwnProperty.call(dict,up)){var lo=dict[up];return lo.charAt(0).toLowerCase()+lo.slice(1)}
  if(frag){var hit=0,r=s,all=(s.match(/[A-Za-zÀ-ÿ]/g)||[]).length;for(var z=0;z<2;z++)r=r.replace(frag,function(_,a,b){if(!z||hit<all)hit+=(b.match(/[A-Za-zÀ-ÿ]/g)||[]).length;return a+dict[b]});if(hit<all-2&&all-hit>2)miss.add('~'+s);if(hit>=all*.6)return r;if(hit)return s}
  if(/[A-Za-zÀ-ÿ]{3}/.test(s))miss.add(s);
  return s}
function tr(s,deep){
  if(!on||typeof s!=='string'||!s)return s;
  var c=cache.get(s);if(c!==undefined)return c;
  var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),r=m[2]?m[1]+find(m[2].replace(/[ \t]*\n[ \t]+/g,' '),deep||0)+m[3]:s;
  if(cache.size>4000)cache.clear();cache.set(s,r);return r}
W.tr=function(s){return tr(s)};W.gameLang=now;W.__miss=miss;
// texts on the page
var ATT=['aria-label','placeholder','title','alt'];
function node(n){
  if(n.nodeType===3){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||n.data===n.__t||p.closest&&p.closest('[data-same]'))return;var t=tr(n.data);if(t!==n.data){n.__t=t;n.data=t}else n.__t=t}
  else if(n.nodeType===1){attrs(n);for(var c=n.firstChild;c;c=c.nextSibling)node(c)}}
function attrs(e){for(var i=0;i<4;i++){var v=e.getAttribute(ATT[i]);if(v&&e['__a'+i]!==v){var t=tr(v);e['__a'+i]=t;if(t!==v)e.setAttribute(ATT[i],t)}}}
// texts painted on a canvas
if(W.CanvasRenderingContext2D){var C=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(k){var f=C[k];C[k]=function(s){if(on){arguments[0]=tr(String(s))}return f.apply(this,arguments)}})}
// the talking voice
var say0=W.speechSynthesis&&speechSynthesis.speak;
if(say0){var Sp=Object.getPrototypeOf(speechSynthesis);try{speechSynthesis.speak=function(u){if(on&&u.text.trim()&&(!u.lang||u.lang.slice(0,2)===src)){u.text=tr(u.text);var vs=speechSynthesis.getVoices(),l=now;u.lang=l==='es'?'es-ES':'en-US';var v=vs.filter(function(v){return v.lang.replace('_','-')===u.lang})[0]||vs.filter(function(v){return v.lang.slice(0,2)===l})[0];if(v)u.voice=v;else try{u.voice=null}catch(e){}}return say0.call(speechSynthesis,u)}}catch(e){}}
// the buttons: put <div data-langs></div> where you want them. On the website they only show on the home page (<html data-home>); in Claude every game shows them
var HIDE=!document.documentElement.hasAttribute('data-home')&&!/claude/i.test(location.hostname);
function buttons(){if(HIDE)return;[].forEach.call(document.querySelectorAll('[data-langs]'),function(d){if(d.firstChild)return;d.setAttribute('data-same','');d.setAttribute('role','group');d.setAttribute('aria-label','Language, idioma');
  [['en','English'],['es','Español']].forEach(function(l){var b=document.createElement('button');b.type='button';b.lang=l[0];b.textContent=l[1];b.setAttribute('aria-pressed',l[0]===now);
    ['pointerdown','touchstart','mousedown'].forEach(function(n){b.addEventListener(n,function(e){e.stopPropagation()})});
    b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();if(l[0]===now)return;try{localStorage.setItem(KEY,l[0])}catch(x){}W.dispatchEvent(new Event('pagehide'));location.reload()});d.appendChild(b)})})}
var css=document.createElement('style');css.textContent='[data-langs]{display:inline-flex;gap:0;border-radius:12px;overflow:hidden;border:2px solid currentColor;pointer-events:auto;flex:none;align-self:center;width:max-content;max-width:100%}[data-langs] button{all:unset;box-sizing:border-box;cursor:pointer;font:800 14px/1 system-ui,sans-serif;min-height:38px;padding:0 11px;display:grid;place-items:center;color:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}[data-langs] button[aria-pressed=true]{background:rgba(10,22,64,.82);color:#fff}[data-langs] button:focus-visible{outline:3px solid #fff;outline-offset:-4px}'+(HIDE?'[data-langs]{display:none!important}':'');
(document.head||document.documentElement).appendChild(css);
function start(){buttons();document.documentElement.lang=now;if(!on)return;node(document.body);
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='characterData')node(m.target);else if(m.type==='attributes')attrs(m.target);else for(var j=0;j<m.addedNodes.length;j++)node(m.addedNodes[j])}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT})}
W.playStart=start;
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
