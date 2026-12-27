/* Albert Games light and effects, the same file in every game. Load it after play.js, and after three.min.js in the 3D games.
   3D games: soft glow, sharper picture, richer colours, darker corners. It switches itself off on slow devices.
   Flat games: glow, light from one side and things floating in the air.
   All: buttons that bounce and sparkle, and confetti when you win.
   Settings go on the script tag: data-air="snow dust bubble star ember leaf mist fly", data-glow="0.3", data-beam="#fff0c0", data-light="0.5", data-page (cover the whole page). */
(function(){
'use strict';
var W=window,D=document,me=D.currentScript,O=me?me.dataset:{},calm=W.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,force=W.__shine;
var num=function(v,d){return v===undefined||v===''?d:+v},rnd=function(a,b){return a+Math.random()*(b-a)};
/* ---------- 3D ---------- */
var T=W.THREE;
if(T&&T.WebGLRenderer&&O.post!=='off'){var Real=T.WebGLRenderer;
  var Mine=function(o){var r=new Real(o);try{hook(r)}catch(e){}return r};Mine.prototype=Real.prototype;try{T.WebGLRenderer=Mine}catch(e){}}
function hook(r){
  if(!r.capabilities.isWebGL2||!T.WebGLMultisampleRenderTarget)return;
  var draw=r.render,rt,a,b,sz=new T.Vector2,vp=new T.Vector4,off=false,seen=0,last=0,slow=0,n=0,g=num(O.glow,.45);
  var V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',cam=new T.OrthographicCamera(-1,1,1,-1,0,1),sc=new T.Scene,q=new T.Mesh(new T.PlaneGeometry(2,2),null);q.frustumCulled=false;sc.add(q);
  var mat=function(u,f){return new T.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending})};
  var hi=mat({t:{value:null},p:{value:new T.Vector2},k:{value:num(O.from,.62)}},'uniform sampler2D t;uniform vec2 p;uniform float k;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,v+o*p).rgb,vec3(1.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,1.05,l),1.);}');
  var bl=mat({t:{value:null},d:{value:new T.Vector2}},'uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.2;c+=(texture2D(t,v+d*1.4).rgb+texture2D(t,v-d*1.4).rgb)*.2;c+=(texture2D(t,v+d*3.3).rgb+texture2D(t,v-d*3.3).rgb)*.13;c+=(texture2D(t,v+d*5.3).rgb+texture2D(t,v-d*5.3).rgb)*.07;gl_FragColor=vec4(c,1.);}');
  var end=mat({t:{value:null},b:{value:null},p:{value:new T.Vector2},g:{value:g},s:{value:num(O.sat,1.12)},c:{value:num(O.contrast,.35)},w:{value:num(O.vig,.34)}},'uniform sampler2D t,b;uniform vec2 p;uniform float g,s,c,w;varying vec2 v;void main(){vec4 q=texture2D(t,v);vec3 m=q.rgb;vec3 e=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*.25;m=max(m+clamp((m-e)*.45,-.06,.06),0.);m=min(m,1.);m=mix(m,m*m*(3.-2.*m),c);float l=dot(m,vec3(.3,.59,.11));m=max(mix(vec3(l),m,s),0.);vec3 h=texture2D(b,v).rgb*g;m=1.-(1.-min(m,1.))*(1.-min(h,1.));vec2 d=v-.5;float k=1.-dot(d,d)*w;m*=k;m+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;float al=clamp(q.a+max(h.r,max(h.g,h.b))*(1.-q.a),0.,1.);gl_FragColor=vec4(m*step(.001,al),al);}');
  function size(){var x=sz.x,y=sz.y;if(rt){rt.dispose();a.dispose();b.dispose()}
    var o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,stencilBuffer:false};rt=new T.WebGLMultisampleRenderTarget(x,y,o);rt.samples=4;rt.texture.generateMipmaps=false;
    var f=Math.max(3,Math.round(y/260)),u=Math.max(2,x/f|0),w=Math.max(2,y/f|0);o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:false,stencilBuffer:false};a=new T.WebGLRenderTarget(u,w,o);b=new T.WebGLRenderTarget(u,w,o);
    hi.uniforms.p.value.set(1/x*f*.25,1/y*f*.25);end.uniforms.p.value.set(1/x,1/y)}
  function pass(m,to){q.material=m;r.setRenderTarget(to);draw.call(r,sc,cam)}
  r.shine={on:function(){return !off},off:function(){off=true},u:end.uniforms};
  r.render=function(s,c){
    if(off||r.getRenderTarget()||r.xr&&r.xr.isPresenting||r.getScissorTest())return draw.call(r,s,c);
    var now=performance.now();
    if(!r.autoClear&&now-last<4&&seen)return draw.call(r,s,c); // a second layer on top of the finished picture
    r.getDrawingBufferSize(sz);r.getViewport(vp);var pr=r.getPixelRatio();if(sz.x<16||Math.abs(vp.z*pr-sz.x)>2||Math.abs(vp.w*pr-sz.y)>2)return draw.call(r,s,c);
    if(last&&!force){var dt=now-last;if(dt<400&&dt>6){n++;if(dt>27)slow++;if(n>=150){if(slow>95){off=true;rt&&rt.dispose();return draw.call(r,s,c)}n=slow=0}}}
    if(!rt||rt.width!==sz.x||rt.height!==sz.y)size();
    rt.texture.encoding=r.outputEncoding;
    var ac=r.autoClear,sh=r.shadowMap.autoUpdate;
    r.setRenderTarget(rt);if(!ac)r.clear();draw.call(r,s,c);
    r.autoClear=false;r.shadowMap.autoUpdate=false;
    hi.uniforms.t.value=rt.texture;pass(hi,a);
    for(var i=1;i<3;i++){bl.uniforms.t.value=a.texture;bl.uniforms.d.value.set(i/a.width,0);pass(bl,b);bl.uniforms.t.value=b.texture;bl.uniforms.d.value.set(0,i/a.height);pass(bl,a)}
    end.uniforms.t.value=rt.texture;end.uniforms.b.value=a.texture;pass(end,null);
    r.autoClear=ac;r.shadowMap.autoUpdate=sh;seen=1;last=performance.now()};
}
/* ---------- flat games ---------- */
var AIR=(O.air||'').split(' ').filter(Boolean),flat=!T||O.flat!==undefined;
function flatLight(){
  if(!flat&&!AIR.length)return;
  var main=null,ov=D.createElement('canvas'),x=ov.getContext('2d'),sm=D.createElement('canvas'),y=sm.getContext('2d'),sh=D.createElement('div'),glow=flat?num(O.glow,.3):0,beam=O.beam,light=flat?Math.min(.8,num(O.light,.45)*1.4):0,Q=[],w=0,h=0,t=0,last=0,odd=0,bad=0,cnt=0,page=O.page!==undefined;
  ov.setAttribute('aria-hidden','true');sh.setAttribute('aria-hidden','true');ov.className='shine-air';sh.className='shine-light';
  var base='pointer-events:none;margin:0;padding:0;border:0;max-width:none;max-height:none;';ov.style.cssText=base+'mix-blend-mode:screen';
  sh.style.cssText=base+'mix-blend-mode:soft-light;background:radial-gradient(120% 90% at 22% 8%,rgba(255,250,225,'+light+') 0%,rgba(255,250,225,0) 48%,rgba(20,8,50,'+light*.95+') 118%)';
  function pick(){var best=null,m=0;[].forEach.call(D.querySelectorAll('canvas'),function(c){if(c===ov||c.className==='shine-fx')return;var r=c.getBoundingClientRect(),s=r.width*r.height;if(getComputedStyle(c).pointerEvents==='none'&&+getComputedStyle(c).zIndex>20)return;if(s>m&&s>W.innerWidth*W.innerHeight*.18){m=s;best=c}});return best}
  function place(){
    if(page){if(!ov.parentNode){D.body.appendChild(sh);D.body.appendChild(ov);[ov,sh].forEach(function(e){e.style.position='fixed';e.style.inset='0';e.style.width='100%';e.style.height='100%';e.style.zIndex=O.z||'40'})}w=W.innerWidth;h=W.innerHeight;return true}
    var c=pick();if(!c){ov.style.display=sh.style.display='none';return false}
    if(c!==main||ov.previousSibling!==sh||sh.previousSibling!==c){main=c;c.after(sh,ov)}
    var s=getComputedStyle(c),fix=s.position==='fixed',r=c.getBoundingClientRect(),L,U;w=r.width;h=r.height;if(w<20||s.visibility==='hidden'){ov.style.display=sh.style.display='none';return false}
    if(fix){L=r.left;U=r.top}else{L=c.offsetLeft;U=c.offsetTop;var o=c.offsetParent;if(o&&o!==ov.offsetParent&&ov.offsetParent){var p=ov.offsetParent.getBoundingClientRect();L=r.left-p.left;U=r.top-p.top}}
    [sh,ov].forEach(function(e){var z=e.style;z.display='block';z.position=fix?'fixed':'absolute';z.left=L+'px';z.top=U+'px';z.width=w+'px';z.height=h+'px';z.zIndex=s.zIndex;z.borderRadius=s.borderRadius});return true}
  var K={snow:[26,'255,255,255'],dust:[24,'255,236,190'],bubble:[16,'190,235,255'],star:[26,'215,225,255'],ember:[26,'255,150,60'],leaf:[14,'235,255,170'],mist:[9,'170,205,225'],fly:[16,'215,255,120']};
  AIR.forEach(function(k){var d=K[k];if(!d)return;for(var i=0;i<d[0];i++)Q.push({k:k,c:d[1],x:Math.random(),y:Math.random(),z:Math.pow(Math.random(),1.6),p:rnd(0,6.3),v:rnd(.6,1.4)})});
  var spr={};function dot(c,hard){var k=c+hard;if(spr[k])return spr[k];var s=D.createElement('canvas');s.width=s.height=48;var g=s.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24);if(hard===2){r.addColorStop(0,'rgba('+c+',.05)');r.addColorStop(.72,'rgba('+c+',.18)');r.addColorStop(.86,'rgba('+c+',.8)');r.addColorStop(1,'rgba('+c+',0)')}else{r.addColorStop(0,'rgba('+c+',1)');r.addColorStop(hard?.45:.2,'rgba('+c+','+(hard?.8:.45)+')');r.addColorStop(1,'rgba('+c+',0)')}g.fillStyle=r;g.fillRect(0,0,48,48);return spr[k]=s}
  function step(now){
    requestAnimationFrame(step);if(D.hidden||bad>1)return;var dt=Math.min(.1,(now-last)/1000||.016);last=now;t+=dt;cnt++;
    if(!force&&cnt>60){if(dt>.034)slowN++;if(cnt>210){if(slowN>100){bad++;if(bad>1){ov.remove();return}}cnt=60;slowN=0}}
    if((odd=(odd+1)%2)&&!force)return;
    if(!(cnt%20)||!w)ok=place();if(!ok)return;
    var S=Math.min(.5,300/w),cw=Math.max(8,w*S|0),ch=Math.max(8,h*S|0);if(ov.width!==cw||ov.height!==ch){ov.width=cw;ov.height=ch}
    x.globalCompositeOperation='source-over';x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,cw,ch);
    if(glow&&main&&main.width>16){var mw=Math.max(8,cw/4|0),mh=Math.max(8,ch/4|0);if(sm.width!==mw||sm.height!==mh){sm.width=mw;sm.height=mh}
      try{y.globalCompositeOperation='source-over';y.fillStyle='#000';y.fillRect(0,0,mw,mh);y.drawImage(main,0,0,mw,mh);y.globalCompositeOperation='multiply';y.drawImage(sm,0,0);y.drawImage(sm,0,0);
      x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.globalAlpha=glow/5;var e=cw/60;x.drawImage(sm,0,0,cw,ch);x.drawImage(sm,-e*1.6,-e*.6,cw,ch);x.drawImage(sm,e*1.6,e*.6,cw,ch);x.drawImage(sm,e*.6,-e*1.6,cw,ch);x.drawImage(sm,-e*.6,e*1.6,cw,ch)}catch(er){glow=0}}
    x.globalCompositeOperation='lighter';
    if(beam){for(var i=0;i<4;i++){var a=(.05+.04*Math.sin(t*(.25+i*.07)+i*2)),bx=cw*(-.15+i*.24+.03*Math.sin(t*.1+i)),bw=cw*(.09+.03*(i%2)),g=x.createLinearGradient(bx,0,bx+cw*.55,ch*.8);g.addColorStop(0,beam);g.addColorStop(1,'#000');x.globalAlpha=a*2.3;x.fillStyle=g;x.beginPath();x.moveTo(bx,-2);x.lineTo(bx+bw,-2);x.lineTo(bx+bw*2.6+cw*.5,ch*.85);x.lineTo(bx+cw*.5,ch*.85);x.fill()}}
    Q.forEach(function(p){var k=p.k,s=(1.2+p.z*4.5)*S*2,al=.55,hd=1,u=dt*p.v*(.4+p.z);
      if(k==='snow'){p.y+=u*.11;p.x+=Math.sin(t*.8+p.p)*.02*dt+.012*u;al=.7}
      else if(k==='dust'){p.x+=Math.sin(t*.3+p.p)*.012*dt;p.y+=Math.cos(t*.23+p.p*2)*.01*dt-.004*dt;s*=.75;al=.3+.25*Math.sin(t*p.v+p.p)}
      else if(k==='bubble'){p.y-=u*.07;p.x+=Math.sin(t*1.2+p.p)*.02*dt;s*=2.1;hd=2;al=.4}
      else if(k==='star'){s*=.45+.3*Math.sin(t*2*p.v+p.p);al=.45+.4*Math.sin(t*2*p.v+p.p);p.y+=dt*.004*(p.z+.3)}
      else if(k==='ember'){p.y-=u*.13;p.x+=Math.sin(t*2+p.p)*.05*dt;s*=.8;al=.55+.4*Math.sin(t*6*p.v+p.p)}
      else if(k==='leaf'){p.y+=u*.04;p.x+=u*.06+Math.sin(t+p.p)*.03*dt;al=.4}
      else if(k==='mist'){p.x+=dt*.012*p.v;s=cw*(.3+.3*p.z);al=.05;hd=0}
      else if(k==='fly'){p.x+=Math.cos(t*.7*p.v+p.p)*.03*dt;p.y+=Math.sin(t*.9*p.v+p.p*2)*.025*dt;hd=0;s*=2.2;al=Math.max(0,Math.sin(t*1.4*p.v+p.p))*.8}
      if(p.x>1.1)p.x=-.1;if(p.x<-.1)p.x=1.1;if(p.y>1.05)p.y=-.05;if(p.y<-.05)p.y=1.05;
      if(al<=0||s<=0)return;x.globalAlpha=Math.min(1,al);x.drawImage(dot(p.c,hd),p.x*cw-s,p.y*ch-(k==='mist'?s*.4:s),s*2,k==='mist'?s*.8:s*2)});
    x.globalAlpha=1}
  var ok=false,slowN=0;
  if(calm){Q=[];beam=0}
  requestAnimationFrame(step)}
/* ---------- buttons and confetti ---------- */
var fx,fc,bits=[],run=0,prev=0,lastS=0;
function burst(X,Y,n,big){if(calm)return;if(!fx){fx=D.createElement('canvas');fx.className='shine-fx';fx.setAttribute('aria-hidden','true');fx.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';D.body.appendChild(fx);fc=fx.getContext('2d')}
  var C=big?['#ffd23f','#ff5d8f','#3ec6ff','#7be35b','#b57bff','#ffffff']:['#ffffff','#ffe27a','#ffd23f'];
  for(var i=0;i<n;i++){var a=big?rnd(-2.6,-.5):rnd(0,6.3),v=big?rnd(260,760):rnd(60,190);bits.push({x:X,y:Y,u:Math.cos(a)*v,v:Math.sin(a)*v,l:0,m:big?rnd(1.6,3):rnd(.3,.55),s:big?rnd(5,10):rnd(3,7),c:C[i%C.length],b:big,r:rnd(0,6),w:rnd(-9,9)})}
  if(!run){run=1;prev=performance.now();requestAnimationFrame(tick)}}
function tick(now){var dt=Math.min(.05,(now-prev)/1000);prev=now;var r=Math.min(2,W.devicePixelRatio||1),w=W.innerWidth*r|0,h=W.innerHeight*r|0;if(fx.width!==w||fx.height!==h){fx.width=w;fx.height=h}
  fc.setTransform(r,0,0,r,0,0);fc.clearRect(0,0,w,h);
  bits=bits.filter(function(p){p.l+=dt;if(p.l>p.m)return false;p.v+=(p.b?620:120)*dt;var k=Math.exp(-dt*(p.b?1.5:3));p.u*=k;p.v*=k;p.x+=p.u*dt;p.y+=p.v*dt;p.r+=p.w*dt;var f=1-p.l/p.m;fc.save();fc.translate(p.x,p.y);fc.rotate(p.r);fc.fillStyle=p.c;fc.globalAlpha=Math.min(1,f*2.5);
    if(p.b){fc.scale(1,Math.cos(p.r*1.7));fc.fillRect(-p.s/2,-p.s*.3,p.s,p.s*.6)}else{var s=p.s*f;fc.beginPath();for(var i=0;i<8;i++){var q=i%2?s*.32:s,a=i*Math.PI/4;fc.lineTo(Math.cos(a)*q,Math.sin(a)*q)}fc.fill()}fc.restore();return true});
  if(bits.length)requestAnimationFrame(tick);else{run=0;fc.clearRect(0,0,w,h)}}
D.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('button,[role=button],a.btn');if(!b||b.disabled||calm||!b.animate)return;try{b.animate([{scale:'1'},{scale:'.92'},{scale:'1.04'},{scale:'1'}],{duration:230,easing:'ease-out'})}catch(x){}
  var now=performance.now();if(now-lastS>700){lastS=now;burst(e.clientX,e.clientY,8)}try{navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate(8)}catch(x){}},{passive:true,capture:true});
var WIN=/^\W*(new (best|record)|you (win|won|did it|made it|escaped)|well done|level (complete|passed|\d+ (done|complete))|victory|champion|nuevo récord|nueva mejor|mejor marca|has ganado|ganaste|¡?lo (lograste|conseguiste)|escapaste|has escapado|victoria|nivel (completado|superado)|bien hecho)/i,was=new WeakMap,first=true;
function look(){[].forEach.call(D.querySelectorAll('h1,h2,h3,h4,p,strong,b,.big,.title,[role=status]'),function(e){if(e.childElementCount>3)return;var s=e.textContent;if(!s||s.length>90)return;var v=WIN.test(s)&&e.getClientRects().length>0&&(!e.checkVisibility||e.checkVisibility({opacityProperty:true,visibilityProperty:true}));if(v&&!was.get(e)&&!first){var r=e.getBoundingClientRect();if(r.width&&r.top<W.innerHeight&&r.bottom>0){burst(W.innerWidth*.2,W.innerHeight*.6,45,1);burst(W.innerWidth*.8,W.innerHeight*.6,45,1)}}was.set(e,v)});first=false}
W.confetti=W.confetti||function(){burst(W.innerWidth*.5,W.innerHeight*.5,80,1)};
function go(){if(calm===false&&O.quiet===undefined)setInterval(function(){if(!D.hidden)look()},800);flatLight()}
if(D.body)go();else D.addEventListener('DOMContentLoaded',go);
})();
