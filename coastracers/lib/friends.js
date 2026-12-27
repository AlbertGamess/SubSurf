/* Play with friends on other devices. One player makes a code, the others type it.
   It gives the game a "room": who is here, and what each player sends. Needs peerjs.min.js and party.js. */
(function(){'use strict';
if(window.claude)return;
var es=window.gameLang==='es',room=null,peers=[],subs=[],box=null,badge=null,waiting=null;
var T=es?{t:'Jugar con amigos',mk:'Crear un código',in:'O escribe el código de tu amigo',go:'Entrar',no:'Volver',w:'Conectando…',c:'Código',nobody:'Nadie tiene ese código. Míralo bien y dejad los dos juegos abiertos.',full:'Esa partida está llena.',offline:'No se ha podido conectar. Mira tu internet.',short:'El código tiene 6 letras o números.',left:'Se ha cortado la conexión con tus amigos.'}
:{t:'Play with friends',mk:'Make a code',in:'Or type your friend’s code',go:'Join',no:'Back',w:'Connecting…',c:'Code',nobody:'Nobody has that code. Check it, and keep both games open.',full:'That game is full.',offline:'Could not connect. Check your internet.',short:'A code has 6 letters or numbers.',left:'The connection to your friends is gone.'};
var css=document.createElement('style');css.textContent='#agF{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;overflow:auto;background:#070b1ccc;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px calc(env(safe-area-inset-bottom,0px) + 12px)}#agF>form{display:grid;gap:12px;width:min(100%,340px);box-sizing:border-box;padding:20px;border-radius:22px;background:#fff;color:#14203c;font:700 17px/1.3 system-ui,sans-serif;text-align:center;box-shadow:0 12px 40px #0008}#agF b{font-size:24px}#agF button,#agF input{all:unset;box-sizing:border-box;width:100%;min-height:52px;border-radius:14px;font:800 19px/1.1 system-ui,sans-serif;text-align:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#agF button{display:grid;place-items:center;cursor:pointer;background:#2f62ff;color:#fff}#agF button.q{background:#e6eaf5;color:#14203c;min-height:44px;font-size:16px}#agF input{border:3px solid #b9c3de;background:#fff;color:#111;letter-spacing:.18em;text-transform:uppercase;font-size:22px;-webkit-user-select:text;user-select:text}#agF .r{display:grid;grid-template-columns:1fr 104px;gap:8px}#agF button:focus-visible,#agF input:focus{outline:3px solid #ffb703;outline-offset:2px}#agF p{margin:0;min-height:1.3em}#agF p.e{color:#b3122b}#agC{position:fixed;z-index:99998;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 66px);padding:8px 16px;border-radius:14px;background:#fff;color:#14203c;font:800 15px/1.2 system-ui,sans-serif;text-align:center;pointer-events:none;white-space:nowrap;box-shadow:0 4px 18px #0006}#agC b{font-size:24px;letter-spacing:.14em;margin-left:6px;color:#1b46d8}@media(orientation:landscape) and (max-height:480px){#agF>form{width:min(100%,560px);grid-template-columns:1fr 1fr;gap:8px 12px;padding:12px 16px}#agF b,#agF p{grid-column:1/-1}#agC{top:calc(env(safe-area-inset-top,0px) + 8px)}}';
function tag(n,c,t){var e=document.createElement(n);if(c)e.className=c;if(t)e.textContent=t;e.setAttribute('data-same','');return e}
function code(){if(room&&peers.length<2){if(!badge){badge=tag('div');badge.id='agC';badge.setAttribute('role','status');document.body.append(badge)}badge.innerHTML='';badge.append(T.c,tag('b','',room.code))}else if(badge){badge.remove();badge=null}}
function over(){room=null;peers=[];code();var l=subs;subs=[];l.forEach(function(s){try{s.end&&s.end({code:'revoked',message:'ended'})}catch(e){}})}
var api={get code(){return room?room.code:''},peers:function(){return peers},connected:function(){return !!room},
  presence:function(p){return room?room.presence(p):Promise.reject(new Error('ended'))},
  onPeers:function(f,end){var s={f:f,end:end};subs.push(s);setTimeout(function(){if(room)f({peers:peers})},0);return function(){subs=subs.filter(function(x){return x!==s})}},
  onConnection:function(f){setTimeout(function(){f({connected:!!room})},0);return function(){}}};
function ask(){if(room)return Promise.resolve(api);if(waiting)return waiting;
  return waiting=new Promise(function(ok){
    var f=tag('form'),say=tag('p'),mk=tag('button','',T.mk),row=tag('div','r'),cd=tag('input'),go=tag('button','',T.go),no=tag('button','q',T.no),busy=false;
    box=tag('div');box.id='agF';box.setAttribute('role','dialog');box.setAttribute('aria-label',T.t);say.setAttribute('role','status');say.textContent=T.in;mk.type=no.type='button';go.type='submit';cd.maxLength=7;cd.setAttribute('aria-label',T.c);cd.autocomplete='off';cd.spellcheck=false;cd.setAttribute('autocapitalize','characters');
    row.append(cd,go);f.append(tag('b','',T.t),mk,say,row,no);box.append(f);document.body.append(css,box);
    ['pointerdown','pointermove','pointerup','touchstart','touchmove','touchend','mousedown','mouseup','click','keydown','keyup','wheel'].forEach(function(n){box.addEventListener(n,function(e){e.stopPropagation()})});
    function done(v){if(box){box.remove();box=null}waiting=null;code();ok(v)}
    function tell(t,e){say.textContent=t;say.className=e?'e':''}
    async function enter(c,host){if(busy)return;busy=true;tell(T.w);
      try{var r=await PartyRoom.open(c,host);if(!box){r.close();return}room=r;peers=[];
        r.onPeers(function(m){if(room!==r)return;peers=m.peers;code();subs.slice().forEach(function(s){try{s.f({peers:peers})}catch(e){console.error(e)}})},function(){if(room===r)over()});
        r.presence({});setTimeout(function(){done(api)},30)}
      catch(e){busy=false;if(host&&e.message==='taken')return enter(PartyRoom.code(),true);tell(T[e.message]||T.offline,1)}}
    mk.onclick=function(){enter(PartyRoom.code(),true)};no.onclick=function(){done(null)};
    f.onsubmit=function(e){e.preventDefault();var c=PartyRoom.clean(cd.value);if(c.length!==6)return tell(T.short,1);cd.blur();enter(c,false)};
  })}
window.agFriends=api;
window.claude={use:function(n){return n==='room'?ask():Promise.reject(new Error('not here'))}};
})();
