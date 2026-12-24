/* Play with a friend: one player gets a code, the other one types it. Needs peerjs.min.js and party.js. */
function agDuo(after,start,stop){'use strict';
  var box=document.createElement('div'),say=document.createElement('p'),mk=document.createElement('button'),cd=document.createElement('input'),room=null,list=[],busy=false;
  box.className='pt';say.id='join';say.setAttribute('role','status');mk.type='button';mk.textContent='Play with a friend';cd.maxLength=7;cd.placeholder='I have a code';cd.setAttribute('aria-label','Code');cd.autocomplete='off';cd.spellcheck=false;cd.setAttribute('autocapitalize','characters');
  box.append(mk,cd);after.after(box,say);
  ['pointerdown','touchstart','mousedown','keydown','keyup'].forEach(function(n){[mk,cd].forEach(function(e){e.addEventListener(n,function(v){v.stopPropagation()})})});
  function T(t){say.textContent=t}
  function show(c){say.innerHTML='<b data-same></b> <span></span>';say.firstChild.textContent=c;say.lastChild.textContent=list.length>1?'You are together! Now both press Play.':'This is the code. Tell it to your friend.'}
  function end(t){room=null;list=[];stop();T(t)}
  async function enter(code,host){if(busy)return;busy=true;if(room){room.close();end('')}T('Connecting…');
    try{var r=await PartyRoom.open(code,host);list=[];r.onPeers(function(m){list=m.peers;if(room===r)show(r.code)},function(){if(room===r)end('Your friend left. You can make another code.')});room=r;r.presence({on:0});show(r.code);
      start({peers:function(){return list},presence:function(p){return r.presence(p)}})}
    catch(e){if(host&&e.message==='taken'){busy=false;return enter(PartyRoom.code(),true)}T(e.message==='nobody'?'Nobody has that code. Check it, and keep both games open.':e.message==='full'?'That game is full.':'Could not connect. Check your internet.')}
    busy=false}
  mk.onclick=function(){enter(PartyRoom.code(),true)};cd.oninput=function(){var c=PartyRoom.clean(cd.value);if(c.length===6){cd.blur();enter(c,false)}};
}
