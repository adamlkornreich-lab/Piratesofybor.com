/* vivid.js: the vibrant colour layer, the cinematic opening card and the intro music for every page.
   Original art and music made in the browser, nothing sampled or copied.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
(function(){
  if(window.PoyVivid)return;
  var W=window,d=document,TAU=Math.PI*2;
  var reduce=!!(W.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
  function ready(fn){if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",fn);else fn();}
  function has(sel){try{return !!d.querySelector(sel);}catch(e){return false;}}

  /* ============ 1. listen for the page's own sound, so the two never play over each other ============ */
  var Orig=W.AudioContext||W.webkitAudioContext,mine=null,starts=0,media=0,pageMusic=false;
  if(Orig){
    [W.AudioScheduledSourceNode,W.AudioBufferSourceNode,W.OscillatorNode].forEach(function(C){
      try{var p=C&&C.prototype;if(!p||!Object.prototype.hasOwnProperty.call(p,"start"))return;var s=p.start;
        p.start=function(){try{if(this.context!==mine)starts++;}catch(e){}return s.apply(this,arguments);};}catch(e){}});
  }
  d.addEventListener("play",function(e){var t=e.target;if(t&&t!==unlockEl&&/^(AUDIO|VIDEO)$/.test(t.tagName)&&!t.muted&&t.volume>0){media++;var off=function(){media=Math.max(0,media-1);t.removeEventListener("pause",off);t.removeEventListener("ended",off);};t.addEventListener("pause",off);t.addEventListener("ended",off);}},true);

  /* 3D scenes keep their full frame rate: no filter on a WebGL canvas, and a plain glow instead of a blended one */
  try{var gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type){try{if(/webgl/i.test(type)){this.style.filter="none";d.documentElement.classList.add("vv-gl");}}catch(e){}return gc.apply(this,arguments);};}catch(e){}

  /* ============ 2. colour ============ */
  var css=
  ".vv-aurora{position:fixed;inset:0;pointer-events:none;z-index:378;mix-blend-mode:screen;background:"+
    "radial-gradient(62% 48% at 0% 0%,rgba(255,45,160,.26),rgba(255,45,160,0) 70%),"+
    "radial-gradient(62% 48% at 100% 0%,rgba(0,224,255,.24),rgba(0,224,255,0) 70%),"+
    "radial-gradient(70% 52% at 100% 100%,rgba(255,176,0,.24),rgba(255,176,0,0) 70%),"+
    "radial-gradient(70% 52% at 0% 100%,rgba(140,82,255,.28),rgba(140,82,255,0) 70%)}"+
  ".vv-bar{position:fixed;left:0;right:0;height:4px;pointer-events:none;z-index:379;background:linear-gradient(90deg,#ff2d9a,#ff8a00,#ffe14a,#35e08a,#00d9ff,#8c52ff,#ff2d9a);background-size:200% 100%;animation:vv-slide 9s linear infinite;box-shadow:0 0 14px rgba(255,120,60,.55)}"+
  ".vv-bar.t{top:0}.vv-bar.b{bottom:0;animation-direction:reverse}"+
  "@keyframes vv-slide{to{background-position:200% 0}}"+
  /* the old dark edge becomes a coloured one, and the grain backs off */
  ".poy-vig{background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 60%,rgba(60,0,90,.16) 88%,rgba(0,26,80,.3) 100%)!important}"+
  ".poy-grain{opacity:.02!important}"+
  "canvas,img,video{filter:saturate(1.32) contrast(1.04)}"+
  ".vv-gl .vv-aurora{mix-blend-mode:normal;opacity:.5}"+
  ".vv-hl{background-image:linear-gradient(92deg,#c2187a 0%,#d44a00 30%,#7a2be0 62%,#0077c8 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;text-shadow:none!important}"+
  ".vv-h{background-image:linear-gradient(92deg,#ffe14a 0%,#ff8a00 28%,#ff2d9a 56%,#8c52ff 80%,#00d9ff 100%)!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 2px 0 rgba(0,0,0,.55)) drop-shadow(0 0 16px rgba(255,45,154,.35))}"+
  ".vv-b{box-shadow:0 0 0 1px rgba(255,255,255,.1),0 8px 22px -8px rgba(255,45,154,.75),0 0 20px -4px rgba(0,217,255,.6)!important}"+
  ".vv-b:hover{box-shadow:0 0 0 1px rgba(255,255,255,.22),0 10px 28px -6px rgba(255,138,0,.85),0 0 26px -2px rgba(140,82,255,.75)!important}"+
  "::selection{background:rgba(255,45,154,.6);color:#fff}"+
  "#vv-chip{position:fixed;left:3px;top:50%;margin-top:-20px;z-index:392;width:40px;height:40px;border-radius:50%;border:2px solid #ffe14a;background:linear-gradient(135deg,#ff2d9a,#8c52ff 60%,#00d9ff);color:#fff;font:18px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.5),0 0 18px rgba(255,45,154,.55);padding:0;opacity:.8}"+
  "#vv-chip[aria-pressed=false]{background:#23202c;border-color:#8a84a0;box-shadow:0 6px 18px rgba(0,0,0,.5);opacity:.7}"+
  "@media (prefers-reduced-motion:reduce){.vv-bar{animation:none}}";
  var st=d.createElement("style");st.id="vv-style";st.textContent=css;(d.head||d.documentElement).appendChild(st);

  function paintPage(){
    var b=d.body;if(!b||b.hasAttribute("data-no-vivid"))return;
    tag();
    try{var to=0,mo=new MutationObserver(function(){clearTimeout(to);to=setTimeout(tag,700);});mo.observe(b,{childList:true,subtree:true});}catch(e){}
  }
  /* headings get the sunset gradient and big buttons get a glow, only where that cannot break a design */
  function lightBg(e){
    for(var n=e;n&&n.nodeType===1;n=n.parentNode){var cs=getComputedStyle(n),m;
      if(cs.backgroundImage&&cs.backgroundImage!=="none"){m=cs.backgroundImage.match(/rgba?\((\d+), ?(\d+), ?(\d+)/);if(m)return (m[1]*.299+m[2]*.587+m[3]*.114)>150;return false;}
      m=cs.backgroundColor.match(/rgba?\((\d+), ?(\d+), ?(\d+)(?:, ?([\d.]+))?/);if(m&&(m[4]===undefined||parseFloat(m[4])>.5))return (m[1]*.299+m[2]*.587+m[3]*.114)>150;}
    return true;
  }
  function tag(){
    var i,e,cs,r,list,b=d.body;
    try{
      if(b&&!d.querySelector(".vv-aurora")){[["vv-aurora"],["vv-bar t"],["vv-bar b"]].forEach(function(c){var x=d.createElement("div");x.className=c[0];x.setAttribute("aria-hidden","true");x.setAttribute("data-vv","1");b.appendChild(x);});}
      list=d.querySelectorAll("h1:not([data-vv]),h2:not([data-vv])");
      for(i=0;i<list.length&&i<60;i++){e=list[i];e.setAttribute("data-vv","1");if(e.closest("#vv-card"))continue;cs=getComputedStyle(e);
        if(cs.backgroundImage==="none"&&/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)&&!e.querySelector("img,svg,canvas,input,button,select")&&(e.textContent||"").trim().length>1)e.classList.add(lightBg(e)?"vv-hl":"vv-h");}
      list=d.querySelectorAll("button:not([data-vv]),a.btn:not([data-vv]),.btn:not([data-vv])");
      for(i=0;i<list.length&&i<400;i++){e=list[i];e.setAttribute("data-vv","1");if(e.closest("#vv-card")||e.id==="vv-chip")continue;r=e.getBoundingClientRect();
        if(r.width>=96&&r.height>=34&&r.height<=96){cs=getComputedStyle(e);if(cs.backgroundImage==="none"&&/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)&&parseFloat(cs.borderTopWidth)<1)continue;if(cs.boxShadow==="none"||/btn/.test(e.className))e.classList.add("vv-b");}}
    }catch(err){}
  }

  /* ============ 3. music ============ */
  var ctx=null,master=null,noiseBuf=null,unlockEl=null,timer=0,step=0,next=0,audible=false,wantMusic=ls("py_vivid_music")!=="off",begun=false,chip=null;
  var loaded=d.readyState==="complete";W.addEventListener("load",function(){loaded=true;});
  function beatsHere(){return !!(W.PoyBeats||(!loaded&&has('script[src*="beats.js"]')));}
  function ensure(){
    if(ctx)return true;if(!Orig)return false;
    try{ctx=mine=new Orig();var comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;master=ctx.createGain();master.gain.value=0;master.connect(comp);comp.connect(ctx.destination);
      var n=ctx.sampleRate,buf=ctx.createBuffer(1,n,n),ch=buf.getChannelData(0);for(var i=0;i<n;i++)ch[i]=Math.random()*2-1;noiseBuf=buf;return true;}catch(e){ctx=null;return false;}
  }
  /* a silent looping clip keeps phone speakers awake even with the ringer switch off */
  function unlock(){
    try{if(!unlockEl){var n=2000,b=new Uint8Array(44+n),dv=new DataView(b.buffer),w=function(o,s){for(var i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i);};
        w(0,"RIFF");dv.setUint32(4,36+n,true);w(8,"WAVEfmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,8000,true);dv.setUint32(28,8000,true);dv.setUint16(32,1,true);dv.setUint16(34,8,true);w(36,"data");dv.setUint32(40,n,true);
        for(var i=0;i<n;i++)b[44+i]=128;var bin="";for(i=0;i<b.length;i++)bin+=String.fromCharCode(b[i]);
        unlockEl=d.createElement("audio");unlockEl.src="data:audio/wav;base64,"+btoa(bin);unlockEl.loop=true;unlockEl.setAttribute("playsinline","");}
      var pr=unlockEl.play();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}
  }
  function osc(t,type,f,dur,vol,att){var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(att||.005));g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);return o;}
  function noise(t,dur,type,f,q,vol,att){var s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.Q.value=q||.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(att||.003));g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(fl);fl.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.05);return fl;}
  function kick(t,v){var o=osc(t,"sine",150,.34,v||.9,.002);o.frequency.exponentialRampToValueAtTime(42,t+.16);}
  function clap(t){noise(t,.16,"bandpass",1700,1.1,.42);noise(t+.012,.12,"bandpass",2300,1.4,.22);}
  function hat(t,open){noise(t,open?.2:.045,"highpass",7800,.8,open?.11:.085);}
  function hz(m){return 440*Math.pow(2,(m-69)/12);}
  /* the opening sting: a riser, an impact and a bright chord */
  function sting(){
    if(!ctx)return 0;var t=ctx.currentTime+.03;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(.6,t,.03);
    var o=osc(t,"sawtooth",70,1.45,.07,1.1);o.frequency.exponentialRampToValueAtTime(880,t+1.4);
    var f=noise(t,1.45,"bandpass",400,1.6,.14,1.2);f.frequency.exponentialRampToValueAtTime(7000,t+1.4);
    var b=t+1.45;kick(b,1);var s=osc(b,"sine",52,1.9,.7,.01);s.frequency.exponentialRampToValueAtTime(34,b+1.6);
    noise(b,1.6,"lowpass",900,.5,.35,.01);noise(b,.5,"highpass",5200,.6,.16,.004);
    [57,64,69,72,76,83].forEach(function(m,i){osc(b+i*.045,"triangle",hz(m),2.4,.075,.02);osc(b+i*.045,"sawtooth",hz(m)*1.004,2.1,.022,.03);});
    return 1.45+1.75;
  }
  var BPM=118,ROOT=[33,33,29,31],ARP=[[57,60,64,69],[57,60,64,72],[53,57,60,65],[55,59,62,67]];
  var KICK="x..x..x...x..x..",KICK2="x..x..x...x.x.x.",HAT="x.xxx.xxx.xxx.xo";
  function sched(n,t){
    var i=n%16,bar=(n>>4)%4,phr=(n>>6)%4,d16=60/BPM/4,k=(bar===3?KICK2:KICK);
    if(k[i]==="x")kick(t,.85);
    if(i===4||i===12)clap(t);
    if(HAT[i]!==".")hat(t,HAT[i]==="o");
    if(k[i]==="x"||i===7||i===14){var o=osc(t,"sine",hz(ROOT[bar]+(i===14?12:0)),d16*2.6,.5,.004);o.frequency.exponentialRampToValueAtTime(hz(ROOT[bar])*.97,t+d16*2);}
    if(phr>0&&i%2===0){var a=ARP[bar],m=a[(i/2+(phr===3?bar:0))%a.length]+(phr>1&&i%8===6?12:0);osc(t,"square",hz(m),d16*1.5,.035,.004);osc(t,"triangle",hz(m+12),d16*1.2,.03,.004);}
    if(i===0&&bar===0){ARP[0].forEach(function(m){osc(t,"sawtooth",hz(m-12),d16*14,.02,.4);});}
    if(i===0&&bar===0&&phr===0&&n>0){noise(t,.9,"highpass",4200,.6,.14,.004);}
  }
  function tick(){
    if(!ctx||!audible)return;if(ctx.state!=="running"){try{ctx.resume();}catch(e){}return;}
    if(next<ctx.currentTime-.3)next=ctx.currentTime+.06;
    while(next<ctx.currentTime+.2){sched(step,next);next+=60/BPM/4;step++;}
  }
  function setAudible(on,fade){
    if(!ctx)return;var t=ctx.currentTime;
    if(on&&!audible){audible=true;step=0;next=t+(fade||.08);master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(.5,t,.25);clearInterval(timer);timer=setInterval(tick,45);tick();}
    else if(!on&&audible){audible=false;clearInterval(timer);master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.2);}
  }
  var quiet=0,loud=0,loopAt=0;
  function watch(){
    var s=starts;starts=0;if(!audible&&s>=4){if(begun&&ctx)setAudible(false);if(s>=6){loud++;quiet=0;}if(loud>=2)pageMusic=true;return;}
    if(s>=6){loud++;quiet=0;}else if(s<=1){quiet++;loud=0;}
    if(loud>=2)pageMusic=true;else if(quiet>=5)pageMusic=false;
    var blocked=pageMusic||media>0||beatsHere()||d.hidden;
    if(begun&&ctx)setAudible(wantMusic&&!blocked&&Date.now()>=loopAt);
  }
  function begin(withSting){
    if(begun||beatsHere())return;if(!ensure())return;begun=true;unlock();
    try{if(ctx.state!=="running")ctx.resume();}catch(e){}
    var wait=withSting&&!reduce?sting():0;loopAt=Date.now()+wait*1000+250;
    starts=0;setInterval(watch,2000);showChip();
  }
  function showChip(){
    if(chip||!d.body||beatsHere())return;chip=d.createElement("button");chip.id="vv-chip";chip.type="button";chip.setAttribute("data-vv","1");
    function lab(){chip.textContent=wantMusic?"🎵":"🔇";chip.setAttribute("aria-pressed",String(wantMusic));chip.setAttribute("aria-label",wantMusic?"Music is on. Tap to turn it off":"Music is off. Tap to turn it on");chip.title=wantMusic?"Music on":"Music off";}
    chip.addEventListener("click",function(e){e.stopPropagation();wantMusic=!wantMusic;ls("py_vivid_music",wantMusic?"on":"off");lab();
      if(wantMusic){if(!begun)begin(false);else{try{ctx.resume();}catch(er){}unlock();}loopAt=0;quiet=5;loud=0;pageMusic=false;watch();}else if(ctx)setAudible(false);});
    lab();d.body.appendChild(chip);
  }
  /* sound can only start from a tap or a key press, so the very first one starts it */
  function firstTouch(e){
    var t=e.target;if(t&&t.closest&&t.closest("#vv-card,#vv-chip"))return;
    done();if(beatsHere())return;
    var el=t&&t.closest?t.closest("button,a,[role=button],label"):null,txt=el?(el.textContent||""):"";
    if(/no music|no sound|quiet|mute|silent|without sound/i.test(txt)){wantMusic=false;showChip();return;}
    if(wantMusic)begin(true);else showChip();
  }
  var EV=["pointerup","click","keydown"];
  function done(){EV.forEach(function(n){d.removeEventListener(n,firstTouch,true);});}
  EV.forEach(function(n){d.addEventListener(n,firstTouch,true);});
  d.addEventListener("click",function(){if(ctx&&begun&&wantMusic){try{if(ctx.state!=="running")ctx.resume();}catch(e){}if(unlockEl&&unlockEl.paused)unlock();}},true);

  /* ============ 4. the cinematic opening card ============ */
  function ownOpening(){
    if(W.PoyCine)return true;
    var vw=W.innerWidth,vh=W.innerHeight,list=d.querySelectorAll("body *"),i,e,cs,r,nm;
    for(i=0;i<list.length&&i<6000;i++){e=list[i];if(e.tagName==="CANVAS"||e.hasAttribute("data-vv"))continue;
      nm=(e.id||"")+" "+(typeof e.className==="string"?e.className:"");
      if(!/intro|opening|splash|gate|title|start|overlay|menu|cine|welcome|curtain|cover|boot/i.test(nm))continue;
      cs=getComputedStyle(e);if(cs.position!=="fixed"&&cs.position!=="absolute")continue;
      if(cs.display==="none"||cs.visibility==="hidden"||parseFloat(cs.opacity)<.4||cs.pointerEvents==="none")continue;
      r=e.getBoundingClientRect();if(r.width<vw*.9||r.height<vh*.8)continue;
      if(!e.querySelector("button,a,[role=button],input"))continue;return true;}
    return false;
  }
  function card(){
    var b=d.body;if(!b||b.hasAttribute("data-no-vivid")||d.getElementById("vv-card"))return;
    var title=(d.title||"").split(/ [—–|] /)[0].trim()||"The Pirates of Ybor";
    var el=d.createElement("div");el.id="vv-card";el.setAttribute("data-vv","1");el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",title+" opening");
    el.style.cssText="position:fixed;inset:0;z-index:2147483000;background:#12041f;display:grid;place-items:center;overflow:hidden;transition:opacity .8s;font-family:Georgia,'Times New Roman',serif";
    el.innerHTML='<canvas aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;filter:none"></canvas>'+
      '<div style="position:relative;text-align:center;padding:22px 18px;max-width:700px">'+
      '<div style="color:#fff;letter-spacing:.32em;text-transform:uppercase;font-size:.8rem;text-shadow:0 1px 4px rgba(0,0,0,.9)">Gaspar\'s Grotto presents</div>'+
      '<div data-t style="font:700 clamp(2.1rem,9vw,4.4rem)/1.04 Georgia,serif;margin:10px 0 8px;background:linear-gradient(92deg,#fff3a6,#ffd23f 30%,#ff8a00 55%,#ff5fb0 85%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;filter:drop-shadow(0 3px 0 rgba(40,0,50,.9)) drop-shadow(0 0 26px rgba(255,80,160,.6));transition:transform .5s cubic-bezier(.2,1.6,.4,1)"></div>'+
      '<div style="color:#fff7e0;font-size:1.1rem;margin:0 0 20px;text-shadow:0 1px 5px rgba(0,0,0,.9)">Turn your sound up. The music starts with the show.</div>'+
      '<button type="button" data-go style="font:700 1.2rem Georgia,serif;color:#2a0a2e;background:linear-gradient(180deg,#ffe98a,#ffb400);border:2px solid #fff3a6;border-radius:14px;padding:14px 30px;cursor:pointer;min-height:50px;box-shadow:0 10px 26px rgba(0,0,0,.55),0 0 26px rgba(255,90,170,.7)">▶ Play with music</button>'+
      '<div><button type="button" data-q style="margin-top:12px;background:none;border:0;color:#f3e6ff;text-decoration:underline;font:1rem Georgia,serif;cursor:pointer;min-height:44px">Enter with no music</button></div>'+
      '<div style="margin-top:14px;color:#ffe9b8;font-size:.78rem;text-shadow:0 1px 3px #000">© 2026 Adam Kornreich / R.A. Consulting ❤ Pops &amp; Pippy</div></div>';
    el.querySelector("[data-t]").textContent=title;b.appendChild(el);
    var cv=el.querySelector("canvas"),g=cv.getContext("2d"),CW=0,CH=0,raf=0,gone=false,t0=performance.now(),flash=0,sp=[],i;
    for(i=0;i<70;i++)sp.push([Math.random(),Math.random()*.55,Math.random()*TAU,.5+Math.random()*1.6]);
    function fit(){var k=Math.min(2,W.devicePixelRatio||1);CW=cv.clientWidth;CH=cv.clientHeight;cv.width=CW*k;cv.height=CH*k;g.setTransform(k,0,0,k,0,0);}
    function ship(x,y,s,roll){g.save();g.translate(x,y);g.rotate(roll);g.scale(s,s);g.fillStyle="#1b0626";
      g.beginPath();g.moveTo(-62,0);g.quadraticCurveTo(-50,26,-30,28);g.lineTo(38,28);g.quadraticCurveTo(62,20,72,-6);g.lineTo(40,0);g.closePath();g.fill();
      g.fillRect(-22,-96,4,98);g.fillRect(18,-82,4,84);g.fillRect(-52,-8,112,5);
      g.beginPath();g.moveTo(-18,-92);g.quadraticCurveTo(22,-66,-18,-34);g.closePath();g.fill();g.beginPath();g.moveTo(-18,-30);g.quadraticCurveTo(14,-18,-18,-8);g.closePath();g.fill();
      g.beginPath();g.moveTo(22,-78);g.quadraticCurveTo(56,-56,22,-30);g.closePath();g.fill();g.beginPath();g.moveTo(22,-26);g.quadraticCurveTo(46,-16,22,-8);g.closePath();g.fill();
      g.beginPath();g.moveTo(-22,-96);g.lineTo(-44,-90);g.lineTo(-22,-84);g.closePath();g.fill();
      g.beginPath();g.moveTo(72,-6);g.lineTo(96,-18);g.lineTo(60,-2);g.closePath();g.fill();g.restore();}
    function draw(ts){
      if(gone)return;raf=requestAnimationFrame(draw);var t=reduce?2:(ts-t0)/1000,hy=CH*.62,k,x,y,j;
      var sky=g.createLinearGradient(0,0,0,hy);sky.addColorStop(0,"#2a0a5e");sky.addColorStop(.38,"#c2187a");sky.addColorStop(.72,"#ff6a2b");sky.addColorStop(1,"#ffd23f");g.fillStyle=sky;g.fillRect(0,0,CW,hy+2);
      var sx=CW*.5,sy=hy-Math.min(CH*.16,60+t*6),sr=Math.min(CW,CH)*.17;
      g.save();g.translate(sx,sy);g.rotate(t*.05);for(j=0;j<14;j++){g.rotate(TAU/14);g.fillStyle="rgba(255,236,150,"+(.07+.04*Math.sin(t*1.3+j))+")";g.beginPath();g.moveTo(0,0);g.lineTo(-CW*.05,-Math.max(CW,CH));g.lineTo(CW*.05,-Math.max(CW,CH));g.closePath();g.fill();}g.restore();
      var sg=g.createRadialGradient(sx,sy,sr*.2,sx,sy,sr*2.6);sg.addColorStop(0,"rgba(255,250,210,1)");sg.addColorStop(.3,"rgba(255,214,90,.9)");sg.addColorStop(1,"rgba(255,120,60,0)");g.fillStyle=sg;g.beginPath();g.arc(sx,sy,sr*2.6,0,TAU);g.fill();
      for(j=0;j<sp.length;j++){k=sp[j];g.fillStyle="rgba(255,255,255,"+(.25+.55*Math.abs(Math.sin(t*k[3]+k[2])))*(1-k[1]/.6)+")";g.fillRect(k[0]*CW,k[1]*hy*.7,1.6,1.6);}
      /* far islands */
      g.fillStyle="rgba(92,16,110,.85)";g.beginPath();g.moveTo(0,hy);for(x=0;x<=CW;x+=24)g.lineTo(x,hy-10-14*Math.sin(x*.012+1)-10*Math.sin(x*.031));g.lineTo(CW,hy);g.closePath();g.fill();
      /* sea */
      var sea=g.createLinearGradient(0,hy,0,CH);sea.addColorStop(0,"#ff8a3c");sea.addColorStop(.18,"#e0338c");sea.addColorStop(.55,"#6a1fb4");sea.addColorStop(1,"#0b2a7a");g.fillStyle=sea;g.fillRect(0,hy,CW,CH-hy);
      for(j=0;j<26;j++){y=hy+4+Math.pow(j/26,1.7)*(CH-hy);var wd=(1-j/30)*sr*1.5*(.6+.4*Math.sin(t*2+j*1.7));g.fillStyle="rgba(255,236,160,"+(.5-j*.016)+")";g.fillRect(sx-wd+Math.sin(t*1.4+j)*8,y,wd*2,2+j*.12);}
      var cols=["rgba(0,217,255,.35)","rgba(255,95,176,.3)","rgba(124,77,255,.4)","rgba(0,60,160,.55)"];
      for(j=0;j<4;j++){g.fillStyle=cols[j];g.beginPath();y=hy+(CH-hy)*(.3+j*.2);g.moveTo(0,CH);for(x=0;x<=CW+20;x+=20)g.lineTo(x,y+Math.sin(x*.014*(1+j*.3)+t*(1.1+j*.35))*(6+j*4));g.lineTo(CW,CH);g.closePath();g.fill();
        if(j===0){var shx=reduce?CW*.5:((t*26+CW*.25)%(CW+260))-130;ship(shx,y+2+Math.sin(shx*.014+t*1.1)*6,Math.min(1.5,Math.max(.75,CW/620)),Math.sin(t*1.2)*.05);}}
      var v=g.createRadialGradient(CW/2,CH/2,Math.min(CW,CH)*.3,CW/2,CH/2,Math.max(CW,CH)*.75);v.addColorStop(0,"rgba(20,0,40,.28)");v.addColorStop(1,"rgba(20,0,50,.62)");g.fillStyle=v;g.fillRect(0,0,CW,CH);
      var lb=CH*(.045+.035*Math.max(0,1-t/1.4));g.fillStyle="#08010f";g.fillRect(0,0,CW,lb);g.fillRect(0,CH-lb,CW,lb);
      if(flash>0){g.fillStyle="rgba(255,244,210,"+flash*.7+")";g.fillRect(0,0,CW,CH);flash=Math.max(0,flash-.05);}
    }
    function close(music){
      if(el.getAttribute("data-out"))return;el.setAttribute("data-out","1");done();
      wantMusic=!!music;ls("py_vivid_music",music?"on":"off");
      if(music)begin(true);else if(!beatsHere())showChip();
      flash=1;el.querySelector("[data-t]").style.transform="scale(1.16)";el.style.pointerEvents="none";
      setTimeout(function(){el.style.opacity="0";},reduce?0:650);
      setTimeout(function(){gone=true;cancelAnimationFrame(raf);W.removeEventListener("resize",fit);el.remove();},reduce?80:1500);
    }
    el.querySelector("[data-go]").addEventListener("click",function(){close(true);});
    el.querySelector("[data-q]").addEventListener("click",function(){close(false);});
    el.addEventListener("keydown",function(e){if(e.key==="Escape")close(false);});
    W.addEventListener("resize",fit);fit();raf=requestAnimationFrame(draw);
    try{el.querySelector("[data-go]").focus({preventScroll:true});}catch(e){}
  }
  W.PoyVivid={card:card,music:function(on){if(on===undefined)return wantMusic;if(!!on!==wantMusic&&chip)chip.click();},
    state:function(){return{begun:begun,playing:audible,want:wantMusic,ctx:ctx?ctx.state:"none",pageMusic:pageMusic};}};
  ready(function(){
    paintPage();
    var went=false,go=function(){if(went)return;went=true;if(!ownOpening())card();};
    if(!loaded&&!W.PoyCine&&has('script[src*="cine.js"]')){W.addEventListener("load",function(){setTimeout(go,40);});setTimeout(go,4000);}
    else setTimeout(go,60);
  });
})();
