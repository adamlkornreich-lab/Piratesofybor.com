/* Full screen for The Pirates of Ybor: a real full-screen button where the browser allows it,
   an immersive mode that hides the page chrome everywhere, and Home Screen app mode on phones.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
(function(){
  if(window.PYFull)return;
  var me=document.currentScript,slot=me&&me.getAttribute("data-slot"),base=(me&&me.getAttribute("src")||"assets/fullscreen.js").replace(/assets\/fullscreen\.js.*$/,"");
  var root=document.documentElement;
  function meta(n,c){if(document.querySelector('meta[name="'+n+'"]'))return;var m=document.createElement("meta");m.name=n;m.content=c;document.head.appendChild(m);}
  /* Opened from the phone's Home Screen, the site runs with no browser bars at all. */
  meta("apple-mobile-web-app-capable","yes");meta("mobile-web-app-capable","yes");meta("apple-mobile-web-app-status-bar-style","black-translucent");meta("apple-mobile-web-app-title","Pirates of Ybor");
  if(!document.querySelector('link[rel="manifest"]')){var l=document.createElement("link");l.rel="manifest";l.href=base+"manifest.json";document.head.appendChild(l);}
  if(!document.querySelector('link[rel="apple-touch-icon"]')){var a=document.createElement("link");a.rel="apple-touch-icon";a.href=base+"assets/pops-pippy-official.jpg";document.head.appendChild(a);}

  function can(){return !!(root.requestFullscreen||root.webkitRequestFullscreen);}
  function isFs(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
  function appMode(){try{return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches;}catch(e){return false;}}
  function enter(){try{var p=(root.requestFullscreen||root.webkitRequestFullscreen).call(root,{navigationUI:"hide"});if(p&&p.catch)p.catch(function(){});}catch(e){}}
  function leave(){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch(e){}}
  var css=document.createElement("style");
  css.textContent=".pyfs-btn{font:700 15px Georgia,serif;color:#f3ead7;background:linear-gradient(#3a2b20,#1d1611);border:1px solid #c9a24a;border-radius:10px;padding:10px 12px;min-height:44px;cursor:pointer}"+
    ".pyfs-btn:focus-visible{outline:3px solid #4fb3c8;outline-offset:2px}"+
    ".pyfs-row{display:flex;justify-content:flex-end;align-items:center;gap:10px;margin:0 0 10px;position:relative;z-index:999}.pyfs-full>.pyfs-row{position:sticky;top:0;z-index:999;background:linear-gradient(#0b0c10 70%,rgba(11,12,16,0));padding:2px 0 10px;margin:0}.pyfs-hint{color:#9a947f;font:13px Georgia,serif;text-align:right}"+
    "body.pyfs-on header.top,body.pyfs-on footer.site,body.pyfs-on .pp-watermark,body.pyfs-on main>.hero,body.pyfs-on main>section:not(.pyfs-box):not(.pyfs-keep),body.pyfs-on main>p,body.pyfs-on main>aside{display:none!important}"+
    "body.pyfs-on{overflow:hidden}"+
    ".pyfs-box.pyfs-full{position:fixed!important;inset:0;z-index:450;margin:0!important;max-width:none!important;width:auto!important;border-radius:0!important;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;background:#0b0c10;"+
      "padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))!important}"+
    "@media (orientation:landscape){.pyfs-box.pyfs-full canvas.pyfs-cv{max-height:calc(100dvh - 76px);width:auto!important;max-width:100%!important;margin-inline:auto;display:block}}"+
    ".pyfs-tip{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,420px);background:#17181d;color:#f3ead7;border:2px solid #d9a944;border-radius:14px;padding:12px 16px;font:15px/1.4 Georgia,serif;box-shadow:0 10px 30px rgba(0,0,0,.7);text-align:center}";
  document.head.appendChild(css);
  var tipT=0;
  function tip(){var t=document.querySelector(".pyfs-tip");if(!t){t=document.createElement("div");t.className="pyfs-tip";t.setAttribute("role","status");document.body.appendChild(t);}
    t.textContent="For true full screen on iPhone: tap Share, then Add to Home Screen, and open The Pirates of Ybor from your Home Screen.";t.hidden=false;clearTimeout(tipT);tipT=setTimeout(function(){t.hidden=true;},7000);}
  function label(b,on){b.textContent=on?"✕ Exit full screen":"⛶ Full screen";b.setAttribute("aria-pressed",String(!!on));}

  /* Whole-page games (the 3D worlds, golf): one button in the game's own button stack. */
  function pageMode(host){if(appMode()&&!can())return;var b=document.createElement("button");b.type="button";b.className="pyfs-btn";b.id="pyfsBtn";label(b,isFs());
    if(host.firstChild&&host.getAttribute("data-fs-first")!==null)host.insertBefore(b,host.firstChild);else host.appendChild(b);
    b.addEventListener("click",function(e){e.stopPropagation();if(!can())return tip();if(isFs())leave();else enter();});
    ["fullscreenchange","webkitfullscreenchange"].forEach(function(ev){document.addEventListener(ev,function(){label(b,isFs());});});}

  /* Pages with the site header: the game's panel takes over the whole screen and the rest of the page steps aside. */
  function boxMode(){var skip=/^(index|card|camp|socialclub|legal|shop|crew|merch)\.html$/,pg=location.pathname.split("/").pop()||"index.html";if(skip.test(pg))return;
    var best=null,area=0;Array.prototype.forEach.call(document.querySelectorAll("main canvas"),function(c){var w=c.width||0,h=c.height||0;if(w>=400&&w*h>area){area=w*h;best=c;}});
    if(!best)return;var box=best.closest(".panel")||best.closest("section")||best.parentElement;if(!box)return;
    box.classList.add("pyfs-box");best.classList.add("pyfs-cv");
    var row=document.createElement("div");row.className="pyfs-row";var b=document.createElement("button");b.type="button";b.className="pyfs-btn";b.id="pyfsBtn";row.appendChild(b);box.insertBefore(row,box.firstChild);
    var on=false;label(b,false);
    var top=box;while(top.parentElement&&top.parentElement.tagName!=="MAIN")top=top.parentElement;if(top!==box)top.classList.add("pyfs-keep");
    function set(v){on=v;box.classList.toggle("pyfs-full",v);document.body.classList.toggle("pyfs-on",v);label(b,v);if(v)box.scrollTop=0;try{window.dispatchEvent(new Event("resize"));}catch(e){}}
    var hint=document.createElement("span");hint.className="pyfs-hint";hint.textContent="Turn your phone sideways for the biggest view";hint.hidden=true;row.insertBefore(hint,b);
    function lock(v){try{if(v&&best.width>best.height&&screen.orientation&&screen.orientation.lock){var p=screen.orientation.lock("landscape");if(p&&p.catch)p.catch(function(){});}else if(!v&&screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();}catch(e){}}
    function hintNow(){hint.hidden=!(on&&best.width>best.height&&window.innerHeight>window.innerWidth);}
    window.addEventListener("resize",hintNow);
    b.addEventListener("click",function(){if(!on){if(box.getBoundingClientRect().height<40)return;set(true);if(can()){enter();setTimeout(function(){lock(true);},250);}}else{lock(false);set(false);if(isFs())leave();}hintNow();});
    ["fullscreenchange","webkitfullscreenchange"].forEach(function(ev){document.addEventListener(ev,function(){if(!isFs()&&on)set(false);});});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&on&&!isFs())set(false);});}

  function init(){var host=slot&&document.querySelector(slot);if(host)pageMode(host);else if(!slot)boxMode();}
  window.PYFull={can:can,active:isFs,appMode:appMode};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
/* cinematic finish, deep space and brute pirates: load the shared grit layer once */
;(function(){if(window.PoyGrit||document.querySelector('script[data-grit]'))return;var me=document.currentScript,s=document.createElement('script');s.src=(me&&me.src?me.src.replace(/[^\/]*$/,''):'assets/')+'grit.js';s.setAttribute('data-grit','1');document.head.appendChild(s);})();
