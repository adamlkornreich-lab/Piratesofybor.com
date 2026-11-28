/* 3055 edition: the default look of The Pirates of Ybor. A sleek modern skin and year-3055 names laid over
   the same game. Nothing underneath changes; the small switch in the corner goes back to the Classic look.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
;(function(){
  if(window.Poy3055)return;
  var era='3055';try{era=localStorage.getItem('py_era')||'3055'}catch(e){}
  var on=era!=='classic',D=document,root=D.documentElement;
  window.Poy3055={on:on,name:function(s){return on?rename(s):s}};
  /* year-3055 names. Real people's names, Gaspar's Grotto, Ybor and "doubloons" stay as they are.
     No output contains its own source phrase, so a second pass changes nothing. */
  var MAP=[
    [/Pirate Arm Wrestling/g,'Servo Arm Wrestling'],[/Pirate Chess/g,'Photon Chess'],[/Pirate Pool/g,'Zero-G Pool'],
    [/Pirate Bingo/g,'Quantum Bingo'],[/Pirate Trivia/g,'Neural Trivia'],[/Treasure Hunt/g,'Relic Scan'],
    [/Ybor Pirate Boxing/g,'Ybor Plasma Boxing'],[/Pirate Boxing/g,'Plasma Boxing'],[/Andy Golf Club/g,'Andy Orbital Links'],
    [/Merch Store/g,'Fab Store'],[/Tavern Games/g,'Cantina Games'],[/Flex Grotto/g,'Flex Dome'],
    [/Skate the Grotto/g,'Hover-Glide the Grotto'],[/Surf (&|&amp;|and) Skate Shack/g,'Surf $1 Hover Shack'],
    [/Tire Toss/g,'Grav-Ring Toss'],[/Crossword/g,'Holo-Grid'],[/Guitar School/g,'Synth-Guitar Academy'],
    [/Dragon Table/g,'Neon Dragon Deck'],[/Plank Bar/g,'Skyplank Lounge'],[/Police Station (&|&amp;|and) Hospital/g,'Peace Grid $1 Med-Bay'],
    [/Cup Pong/g,'Grav Pong'],[/Flip Cup/g,'Flip Pod'],[/The Movie\b/g,'The Holo-Film'],[/Signed Crew Member Card/g,'Signed Crew Holo-Card'],
    [/Tiki Bar/g,'Tiki Dock'],[/Treasure Chest/g,'Relic Vault'],[/Treasure Map/g,'Relic Chart'],[/Ship's Wheel/g,'Helm Core'],
    [/Spyglass/g,'Long-Lens'],[/Cannonball/g,'Plasma Round'],[/Cannon\b/g,'Rail Gun'],[/Cutlasses/g,'Arc Blades'],[/Cutlass/g,'Arc Blade'],
    [/Rowboat/g,'Skimmer'],[/Lighthouse/g,'Beacon Spire'],[/Tavern\b/g,'Cantina'],[/Shipyard/g,'Star Dock'],[/Blacksmith/g,'Fabricator']
  ];
  var QUICK=/Pirate|Treasure|Andy Golf|Merch|Tavern|Flex Grotto|Skate|Tire Toss|Crossword|Guitar School|Dragon Table|Plank Bar|Police Station|Cup Pong|Flip Cup|The Movie|Crew Member Card|Tiki Bar|Ship's Wheel|Spyglass|Cannon|Cutlass|Rowboat|Lighthouse|Shipyard|Blacksmith/;
  function rename(s){if(!s||!QUICK.test(s))return s;for(var i=0;i<MAP.length;i++)s=s.replace(MAP[i][0],MAP[i][1]);return s}
  if(!on){chip();return}
  try{var CP=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(k){var f=CP[k];if(!f)return;CP[k]=function(t){if(typeof t==='string'&&t.length>5){arguments[0]=rename(t)}return f.apply(this,arguments)}})}catch(e){}
  /* pages that carry the shared stylesheet get the whole skin; stand-alone game pages keep their own layout
     and take the 3055 accents, font and names */
  var full=!!D.querySelector('link[href*="site.css"]'),manga=/kensei/.test(location.pathname);
  root.classList.add(full?'neo':'neo3');
  var css=!full?(manga?'':':root{--gold:#5ef0e0;--gold2:#c4fff7;--brass:#5ef0e0;--blood:#ff4fa0;--rum:#ff4fa0}'
   +'html.neo3 body,html.neo3 button,html.neo3 h1,html.neo3 h2,html.neo3 h3,html.neo3 .btn{font-family:Outfit,"Segoe UI",system-ui,-apple-system,sans-serif!important}'
   +'html.neo3 h1,html.neo3 h2,html.neo3 h3{letter-spacing:-.01em}'):':root{--display:Outfit,"Segoe UI",system-ui,-apple-system,sans-serif;--ink:#05060d;--deep:#0a0c18;--panel:#121528;--panel2:#1a1f3a;--gold:#5ef0e0;--gold2:#c4fff7;--rum:#ff4fa0;--sea:#7aa8ff;--fog:#e8ebf7;--mute:#9aa3c2;--radius:20px;--shadow:0 16px 50px rgba(0,0,0,.5)}'
   +'html.neo body{font-family:Outfit,"Segoe UI",system-ui,-apple-system,sans-serif!important;letter-spacing:.005em;background:radial-gradient(1200px 700px at 12% -10%,rgba(94,240,224,.16),transparent 60%),radial-gradient(1000px 700px at 100% 0,rgba(255,79,160,.14),transparent 60%),linear-gradient(180deg,#0a0c18,#05060d) fixed}'
   +'html.neo h1,html.neo h2,html.neo h3{font-family:Outfit,"Segoe UI",system-ui,sans-serif!important;font-weight:800;letter-spacing:-.02em}'
   +'html.neo .card{background:linear-gradient(160deg,rgba(26,31,58,.82),rgba(12,14,28,.82));border-color:rgba(255,255,255,.1);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}'
   +'html.neo .card:hover{border-color:var(--gold);box-shadow:0 18px 60px rgba(94,240,224,.18)}'
   +'html.neo .btn{border-radius:999px;border-color:transparent;background:linear-gradient(135deg,#5ef0e0,#7aa8ff);color:#06121a;font-weight:700;box-shadow:0 8px 26px rgba(94,240,224,.28)}'
   +'html.neo .btn.ghost{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.18);color:#fff;box-shadow:none}'
   +'html.neo .btn.rum{background:linear-gradient(135deg,#ff7ac8,#ff4fa0);color:#fff}'
   +'html.neo .tag{border-radius:999px}'
   +'html.neo input,html.neo select,html.neo textarea{border-radius:14px}'
   +'html.neo ::selection{background:#5ef0e0;color:#06121a}';
  css+=''
   +'#neoChip{position:fixed;left:8px;bottom:8px;z-index:2147483000;display:flex;align-items:center;gap:6px;font:700 11px/1 Outfit,system-ui,sans-serif;letter-spacing:.08em;color:#fff;background:rgba(14,16,28,.72);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:7px 11px;cursor:pointer;opacity:.75;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'
   +'#neoChip:hover,#neoChip:focus-visible{opacity:1;outline:none;border-color:#5ef0e0}#neoChip b{color:#5ef0e0}';
  var st=D.createElement('style');st.textContent=css;D.head.appendChild(st);
  var f=D.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap';D.head.appendChild(f);
  var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,NOSCRIPT:1,CODE:1};
  function walk(n){
    if(n.nodeType===3){var v=n.nodeValue,r=rename(v);if(r!==v)n.nodeValue=r;return}
    if(n.nodeType!==1||SKIP[n.tagName]||n.isContentEditable||n.id==='neoChip')return;
    for(var a=['title','aria-label','alt','placeholder'],i=0;i<a.length;i++){var t=n.getAttribute&&n.getAttribute(a[i]);if(t){var q=rename(t);if(q!==t)n.setAttribute(a[i],q)}}
    for(var c=n.firstChild;c;c=c.nextSibling)walk(c)
  }
  function start(){
    var cl=full?'neo':'neo3';root.classList.add(cl);addEventListener('load',function(){root.classList.add(cl)});
    D.title=rename(D.title);walk(D.body);
    try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='characterData')walk(m.target);else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}}).observe(D.body,{childList:true,subtree:true,characterData:true})}catch(e){}
    chip()
  }
  function chip(){
    function go(){if(D.getElementById('neoChip')||!D.body)return;var b=D.createElement('button');b.id='neoChip';b.type='button';
      if(!on)b.style.cssText='position:fixed;left:8px;bottom:8px;z-index:2147483000;font:700 11px/1 system-ui,sans-serif;color:#fff;background:rgba(14,16,28,.72);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:7px 11px;cursor:pointer;opacity:.75';
      b.setAttribute('aria-label',on?'Year 3055 look is on. Switch to the Classic look':'Classic look is on. Switch to the year 3055 look');
      b.innerHTML=on?'<b>3055</b> · Classic':'Classic · <b style="color:#5ef0e0">3055</b>';
      b.onclick=function(){try{localStorage.setItem('py_era',on?'classic':'3055')}catch(e){}location.reload()};D.body.appendChild(b)}
    if(D.body)go();else D.addEventListener('DOMContentLoaded',go)
  }
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
