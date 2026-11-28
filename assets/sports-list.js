/* Pirate Sports: one button for every sport. © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy
   kind "shot" = aim and power game, "race" = tap race, "link" = a full game elsewhere on the ship. */
window.POY_SPORTS=[
  {id:"soccer",name:"Soccer",icon:"⚽",kind:"shot",ball:"⚽",keeper:"🧤",tw:.46,field:["#1f7a3a","#124a24"],verb:"Penalty kick",yes:"GOOOAL!"},
  {id:"basketball",name:"Basketball",icon:"🏀",kind:"shot",ball:"🏀",tgt:"🧺",mv:1,tw:.2,field:["#b5722e","#6e3f14"],verb:"Free throw",yes:"Swish!"},
  {id:"football",name:"Football",icon:"🏈",kind:"shot",ball:"🏈",tgt:"🥅",mv:1,tw:.26,field:["#2a8a3e","#17552a"],verb:"Field goal",yes:"It's good!"},
  {id:"baseball",name:"Baseball",icon:"⚾",kind:"shot",ball:"⚾",tgt:"🏟",mv:1,tw:.3,field:["#3b8f4a","#7a5a2c"],verb:"Swing for the fence",yes:"Home run!"},
  {id:"hockey",name:"Hockey",icon:"🏒",kind:"shot",ball:"⚫",keeper:"🧤",tw:.34,field:["#cfe6f2","#8fb6cc"],verb:"Slap shot",yes:"He scores!",dark:1},
  {id:"tennis",name:"Tennis",icon:"🎾",kind:"shot",ball:"🎾",keeper:"🏴‍☠️",tw:.5,field:["#2f6fb0","#1b4474"],verb:"Serve",yes:"Ace!"},
  {id:"volleyball",name:"Volleyball",icon:"🏐",kind:"shot",ball:"🏐",keeper:"🙌",tw:.5,field:["#d9b77c","#a9814b"],verb:"Spike",yes:"Point!",dark:1},
  {id:"bowling",name:"Bowling",icon:"🎳",kind:"shot",ball:"⚫",tgt:"🎳",tw:.2,field:["#c99a5a","#8a5a2b"],verb:"Roll",yes:"Strike!",dark:1},
  {id:"archery",name:"Archery",icon:"🏹",kind:"shot",ball:"🏹",tgt:"🎯",mv:1,tw:.16,field:["#4a8f5a","#27543a"],verb:"Loose an arrow",yes:"Bullseye!"},
  {id:"rugby",name:"Rugby",icon:"🏉",kind:"shot",ball:"🏉",tgt:"🥅",mv:1,tw:.24,field:["#2a8a3e","#17552a"],verb:"Conversion kick",yes:"Over the bar!"},
  {id:"cricket",name:"Cricket",icon:"🏏",kind:"shot",ball:"🔴",tgt:"🪵",mv:1,tw:.18,field:["#5aa05a","#b59a5a"],verb:"Bowl at the wicket",yes:"Howzat!"},
  {id:"lacrosse",name:"Lacrosse",icon:"🥍",kind:"shot",ball:"⚪",keeper:"🧤",tw:.34,field:["#2f8f4a","#17552a"],verb:"Shot on goal",yes:"Goal!"},
  {id:"ping-pong",name:"Ping Pong",icon:"🏓",kind:"shot",ball:"⚪",keeper:"🏓",tw:.5,field:["#1f6f8a","#123f52"],verb:"Serve",yes:"Point!"},
  {id:"badminton",name:"Badminton",icon:"🏸",kind:"shot",ball:"🏸",keeper:"🏴‍☠️",tw:.5,field:["#3a8f7a","#1f5446"],verb:"Smash",yes:"Point!"},
  {id:"field-hockey",name:"Field Hockey",icon:"🏑",kind:"shot",ball:"⚪",keeper:"🧤",tw:.36,field:["#2f9f5a","#176a3a"],verb:"Penalty stroke",yes:"Goal!"},
  {id:"water-polo",name:"Water Polo",icon:"🤽",kind:"shot",ball:"🏐",keeper:"🧤",tw:.4,field:["#2a8fc0","#135a85"],verb:"Shot on goal",yes:"Goal!"},
  {id:"curling",name:"Curling",icon:"🥌",kind:"shot",ball:"🥌",tgt:"🎯",tw:.2,field:["#dbeef7","#9cc3d8"],verb:"Slide the stone",yes:"On the button!",dark:1},
  {id:"track",name:"Track",icon:"🏃",kind:"race",field:["#b5532a","#7a2e12"],what:"100 yard dash down 7th Avenue"},
  {id:"swimming",name:"Swimming",icon:"🏊",kind:"race",field:["#2a8fc0","#135a85"],what:"Sprint across the bay"},
  {id:"rowing",name:"Rowing",icon:"🚣",kind:"race",field:["#2a7fa8","#124a66"],what:"Longboats to the sandbar"},
  {id:"cycling",name:"Cycling",icon:"🚴",kind:"race",field:["#4a4f5a","#26292f"],what:"Bayshore sprint"},
  {id:"horse-racing",name:"Horse Racing",icon:"🏇",kind:"race",field:["#8a6a3a","#4f3a1c"],what:"Beach derby on Ybor Cay"},
  {id:"sailing",name:"Sailing",icon:"⛵",kind:"race",field:["#2a8fc0","#0f4468"],what:"Regatta round the reef"},
  {id:"kayaking",name:"Kayaking",icon:"🛶",kind:"race",field:["#2f9f8a","#145a4c"],what:"Paddle the mangroves"},
  {id:"skiing",name:"Skiing",icon:"⛷",kind:"race",field:["#e6f1f7","#a9c6d8"],what:"Pirates on snow. Nobody knows why.",dark:1},
  {id:"golf",name:"Golf",icon:"⛳",kind:"link",href:"golf.html",what:"Andy Golf Club"},
  {id:"boxing",name:"Boxing",icon:"🥊",kind:"link",href:"fight.html",what:"Fight Night"},
  {id:"league",name:"Island League",icon:"🏟",kind:"link",href:"league.html",what:"Team shootouts"},
  {id:"pool",name:"Pool",icon:"🎱",kind:"link",href:"pool.html",what:"Pirate Pool"},
  {id:"skateboarding",name:"Skateboarding",icon:"🛹",kind:"link",href:"skate.html",what:"Skate the Grotto"},
  {id:"arm-wrestling",name:"Arm Wrestling",icon:"💪",kind:"link",href:"armwrestle.html",what:"Three AI pirates"},
  {id:"sword-fighting",name:"Sword Fighting",icon:"⚔",kind:"link",href:"swashbuckle.html",what:"Shere's Revenge"},
  {id:"darts",name:"Darts",icon:"🎯",kind:"link",href:"darts.html",what:"Pirate Darts"},
  {id:"shuffleboard",name:"Shuffleboard",icon:"🧹",kind:"link",href:"shuffleboard.html",what:"Tavern Shuffleboard"},
  {id:"tire-toss",name:"Tire Toss",icon:"🏈",kind:"link",href:"tire-toss.html",what:"Ashlee Rae's Tire Toss"},
  {id:"chess",name:"Chess",icon:"♞",kind:"link",href:"chess.html",what:"Pirate Chess"}
];
/* Draws a button for every sport into the element with this id. */
window.POY_SPORT_BUTTONS=function(elId,onPick){
  var el=document.getElementById(elId);if(!el)return;
  el.innerHTML=window.POY_SPORTS.map(function(s){
    var href=s.kind==="link"?s.href:"sports.html#"+s.id;
    return '<a class="sport-btn" href="'+href+'" data-id="'+s.id+'" data-kind="'+s.kind+'"><span class="si" aria-hidden="true">'+s.icon+'</span><span class="sn">'+s.name+'</span></a>';
  }).join("");
  el.addEventListener("click",function(e){var a=e.target.closest?e.target.closest(".sport-btn"):null;if(!a||a.getAttribute("data-kind")==="link")return;
    try{sessionStorage.setItem("py_sport",a.getAttribute("data-id"));}catch(x){}
    if(onPick){e.preventDefault();onPick(a.getAttribute("data-id"));}});
};
