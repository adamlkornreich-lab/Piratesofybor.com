/* 21-and-over gate for the drink-themed games and the club. Shown before the page can be used;
   "No" sends the visitor back to the ship. The answer is remembered on this device only.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
(function(){
  var ok=false;try{ok=localStorage.getItem("py_age21")==="1"}catch(e){}
  if(ok)return;
  var home=(document.currentScript&&document.currentScript.getAttribute("data-home"))||"index.html";
  function show(){
    var g=document.createElement("div");g.id="age21";g.setAttribute("role","dialog");g.setAttribute("aria-modal","true");g.setAttribute("aria-labelledby","age21h");
    g.style.cssText="position:fixed;inset:0;z-index:2147483000;background:rgba(6,7,12,.97);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Georgia,serif;color:#f3ead7;text-align:center";
    var b=document.createElement("div");b.style.cssText="max-width:400px;width:100%;border:1px solid rgba(224,176,86,.55);border-radius:14px;padding:26px 20px;background:#14151c;box-shadow:0 0 40px rgba(224,176,86,.18)";
    var k=document.createElement("div");k.textContent="21+";k.style.cssText="font:700 44px/1 Georgia,serif;color:#e0b056;margin-bottom:8px";
    var h=document.createElement("h2");h.id="age21h";h.textContent="This part of the ship is for ages 21 and over";h.style.cssText="margin:0 0 8px;font-size:21px;color:#f6d67a";
    var p=document.createElement("p");p.textContent="The drink-themed games and the club are for adults 21 and older. They are games of skill with no real alcohol and no wagering. Please play and drink responsibly.";p.style.cssText="margin:0 0 18px;font-size:16px;line-height:1.45;color:#d9d2c0";
    var st="display:block;width:100%;min-height:50px;margin-top:10px;border-radius:10px;font:700 17px Georgia,serif;cursor:pointer;";
    var y=document.createElement("button");y.type="button";y.textContent="I am 21 or older";y.style.cssText=st+"background:#e0b056;color:#1a1206;border:0";
    var n=document.createElement("button");n.type="button";n.textContent="I am under 21, take me back";n.style.cssText=st+"background:transparent;color:#f3ead7;border:1px solid rgba(243,234,215,.45)";
    y.onclick=function(){try{localStorage.setItem("py_age21","1")}catch(e){}g.remove();document.documentElement.style.overflow=""};
    n.onclick=function(){location.replace(home)};
    b.appendChild(k);b.appendChild(h);b.appendChild(p);b.appendChild(y);b.appendChild(n);g.appendChild(b);document.body.appendChild(g);document.documentElement.style.overflow="hidden";y.focus();
  }
  if(document.body)show();else document.addEventListener("DOMContentLoaded",show);
})();
