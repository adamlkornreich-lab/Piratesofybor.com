/* YBOR SPEEDWAY and GWWF WRESTLING: the two events at the stadium on Adam & Ruben's Isle. Original art drawn in
   code; no league marks or real drivers or wrestlers. Same contract as the Jungle Hunt: the page feeds each game
   one stick and one button per player. © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
import {drawBro} from './junglehunt.js';
const W=960,H=540,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=(a,b)=>a+Math.random()*(b-a);
function hud(c,title,mid,right,hint,msg,msgT){c.fillStyle='rgba(8,10,20,.6)';c.fillRect(0,0,W,48);c.font='800 20px Outfit,Arial,sans-serif';c.textAlign='left';c.fillStyle='#fff';c.fillText(title,16,31);c.textAlign='center';c.fillStyle='#5ef0e0';c.fillText(mid,W/2+60,31);c.textAlign='right';c.fillStyle='#ffd27a';c.fillText(right,W-16,31);
  c.textAlign='center';c.font='600 15px Outfit,Arial,sans-serif';c.fillStyle='rgba(255,255,255,.8)';c.fillText(hint,W/2,H-14);if(msgT>0){c.font='800 46px Outfit,Arial,sans-serif';c.fillStyle='#fff';c.shadowColor='#ff7ac8';c.shadowBlur=24;c.fillText(msg,W/2,150);c.shadowBlur=0}
  c.font='600 10px Outfit,Arial,sans-serif';c.textAlign='right';c.fillStyle='rgba(255,255,255,.45)';c.fillText('© 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy',W-10,H-4)}

/* ------------------------------------------------------------------ YBOR SPEEDWAY: stock cars on a neon oval */
export function createSpeedway(cv,opt){
  const c=cv.getContext('2d'),snd=opt.snd,CX=480,CY=292,RX=340,RY=170,LAPS=5,J={active:false,two:false};let cars,t,msg='',msgT=0,over=0,go=0;
  const rho=(x,y)=>Math.hypot((x-CX)/RX,(y-CY)/RY),phi=(x,y)=>Math.atan2((y-CY)/RY,(x-CX)/RX);
  function mk(name,col,human,i){const r=.86+i*.07,f=Math.PI/2-i*.09;return{name,col,human,r,f,x:CX+RX*r*Math.cos(f),y:CY+RY*r*Math.sin(f),a:Math.PI,v:0,tot:0,last:f,max:human?305:rnd(262,292),boost:0,nitro:3,done:0,pj:true}}
  J.start=function(two){J.active=true;J.two=two;t=0;over=0;go=3;cars=[mk('ADAM','#5ef0e0',1,0)];if(two)cars.push(mk('RUBEN','#ff7ac8',2,1));['Rivet','Marlin','Sol-9','Dockside','Tango'].slice(0,two?4:5).forEach((n,i)=>cars.push(mk(n,['#ffd27a','#7aa8ff','#b8ff7a','#ff9a5a','#d8dcff'][i],0,cars.length)));msg='3';msgT=1};
  J.quit=function(){if(J.active)end()};
  function end(){J.active=false;const rank=cars.slice().sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.tot-a.tot),pts=[1500,900,600,400,300,200];let score=0,best=9;rank.forEach((k,i)=>{if(k.human){score+=pts[i]||200;best=Math.min(best,i+1)}});opt.onEnd(score,'Finished '+['1st','2nd','3rd','4th','5th','6th'][best-1]+' at Ybor Speedway')}
  J.step=function(dt,i1,i2){if(!J.active)return;t+=dt;msgT-=dt;
    if(go>0){const b=Math.ceil(go);go-=dt;if(Math.ceil(go)!==b){msg=go>0?String(Math.ceil(go)):'GO!';msgT=.9;go>0?snd.ui():snd.win()}return}
    for(const k of cars){if(k.done){k.v*=.97}
      else if(k.human){const inp=k.human===1?i1:i2||{x:0,y:0},m=Math.hypot(inp.x,inp.y);if(inp.jump&&!k.pj&&k.nitro>0&&k.boost<=0){k.nitro--;k.boost=1.3;snd.bump(1.3)}k.pj=inp.jump;k.boost-=dt;
        if(m>.2){let d=Math.atan2(inp.y,inp.x)-k.a;d=Math.atan2(Math.sin(d),Math.cos(d));k.a+=clamp(d,-3.4*dt,3.4*dt)}const on=Math.abs(rho(k.x,k.y)-1)<.3,top=k.max*(k.boost>0?1.45:1)*(on?1:.45);k.v+=((m>.2?top*Math.min(1,m*1.2):0)-k.v)*Math.min(1,dt*(on?2.2:5));k.x=clamp(k.x+Math.cos(k.a)*k.v*dt,14,W-14);k.y=clamp(k.y+Math.sin(k.a)*k.v*dt,60,H-30)}
      else{const lead=Math.max(...cars.filter(q=>q.human).map(q=>q.tot)),band=clamp((lead-k.tot)*.5,-.08,.12);k.v+=(k.max*(1+band)-k.v)*dt*1.5;k.f+=k.v*dt/Math.hypot(RX*k.r*Math.sin(k.f),RY*k.r*Math.cos(k.f));k.r+=Math.sin(t*.7+k.max)*.02*dt;k.x=CX+RX*k.r*Math.cos(k.f);k.y=CY+RY*k.r*Math.sin(k.f);k.a=Math.atan2(RY*Math.cos(k.f),-RX*Math.sin(k.f))}
      const f=phi(k.x,k.y);let d=f-k.last;d=Math.atan2(Math.sin(d),Math.cos(d));k.tot+=d/6.283;k.last=f;
      if(!k.done&&k.tot>=LAPS){k.done=t;if(k.human){snd.win();msg=k.name+' finishes!';msgT=1.6}}else if(k.human&&Math.floor(k.tot)>Math.floor(k.tot-d/6.283)&&k.tot>.5){snd.coin();msg=k.tot>=LAPS-1?'Final lap':'Lap '+(Math.floor(k.tot)+1);msgT=1}}
    for(const a of cars)if(a.human)for(const b of cars)if(a!==b){const dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d<26&&d>0){a.x+=dx/d*(26-d);a.y+=dy/d*(26-d);if(a.v>120){a.v*=.72;snd.bad()}}}
    const hs=cars.filter(k=>k.human);if(hs.every(k=>k.done)){over+=dt;if(over>1.8)end()}else if(hs.some(k=>k.done)){over+=dt;if(over>14)end()}};
  J.draw=function(){c.setTransform(1,0,0,1,0,0);c.fillStyle='#0b0d18';c.fillRect(0,0,W,H);
    c.fillStyle='#1c2030';c.beginPath();c.ellipse(CX,CY,RX*1.42,RY*1.5,0,0,6.283);c.fill();for(let i=0;i<70;i++){const a=i/70*6.283;c.fillStyle=['#5ef0e0','#ff7ac8','#ffd27a','#7aa8ff'][i%4];c.globalAlpha=.5+.5*Math.sin(t*6+i);c.beginPath();c.arc(CX+RX*1.36*Math.cos(a),CY+RY*1.42*Math.sin(a),3,0,6.283);c.fill()}c.globalAlpha=1;
    c.fillStyle='#3a3d4c';c.beginPath();c.ellipse(CX,CY,RX*1.28,RY*1.28,0,0,6.283);c.fill();c.fillStyle='#14321f';c.beginPath();c.ellipse(CX,CY,RX*.72,RY*.72,0,0,6.283);c.fill();
    c.strokeStyle='rgba(255,255,255,.5)';c.setLineDash([18,16]);c.lineWidth=2;c.beginPath();c.ellipse(CX,CY,RX,RY,0,0,6.283);c.stroke();c.setLineDash([]);c.strokeStyle='#5ef0e0';c.lineWidth=3;c.beginPath();c.ellipse(CX,CY,RX*.72,RY*.72,0,0,6.283);c.stroke();c.strokeStyle='#ff7ac8';c.beginPath();c.ellipse(CX,CY,RX*1.28,RY*1.28,0,0,6.283);c.stroke();
    for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff':'#111';c.fillRect(CX-6,CY+RY*.72+i*((RY*.56)/6),12,(RY*.56)/6)}
    c.font='800 30px Outfit,Arial,sans-serif';c.textAlign='center';c.fillStyle='#ffd27a';c.fillText('YBOR SPEEDWAY',CX,CY-6);c.font='700 14px Outfit,Arial,sans-serif';c.fillStyle='#c4fff7';c.fillText("ADAM & RUBEN'S ISLE · 3055",CX,CY+18);
    for(const k of cars){c.save();c.translate(k.x,k.y);c.rotate(k.a);if(k.boost>0){c.fillStyle='rgba(255,170,60,.9)';c.beginPath();c.moveTo(-14,-5);c.lineTo(-34-rnd(0,12),0);c.lineTo(-14,5);c.fill()}c.fillStyle=k.col;c.beginPath();c.roundRect(-15,-8,30,16,5);c.fill();c.fillStyle='#0b0d18';c.fillRect(-2,-6,9,12);c.fillStyle='#fff';c.fillRect(11,-6,3,4);c.fillRect(11,2,3,4);c.restore();if(k.human){c.font='800 12px Outfit,Arial,sans-serif';c.textAlign='center';c.fillStyle=k.col;c.fillText(k.name,k.x,k.y-16)}}
    const me=cars[0],pos=1+cars.filter(q=>q!==me&&q.tot>me.tot).length;hud(c,'YBOR SPEEDWAY','Lap '+Math.min(LAPS,Math.floor(Math.max(0,me.tot))+1)+' / '+LAPS,'P'+pos+'   nitro '+'●'.repeat(me.nitro),'Push the stick the way you want to drive · button fires nitro',msg,msgT)};
  return J}

/* ------------------------------------------------------------------ GWWF WRESTLING: a ladder of three, or Adam vs Ruben */
export function createWrestling(cv,opt){
  const c=cv.getContext('2d'),snd=opt.snd,GY=430,L0=250,R0=710,J={active:false,two:false};let A,B,t,msg='',msgT=0,round,score,pin=0,pinned=null,bell=0;
  const FOES=[{name:'IRON MANATEE',lvl:.55,look:{skin:'#8b5836',hair:'#cfd3dc',top:'#7aa8ff',bottom:'#1c2030',style:'bald',beard:true}},{name:'THE YBOR KRAKEN',lvl:.8,look:{skin:'#dca87f',hair:'#35e0d0',top:'#35e0d0',bottom:'#2a1a5e',style:'long',beard:false}},{name:'CAPTAIN THUNDERBUC',lvl:1.05,look:{skin:'#ab7147',hair:'#ffd27a',top:'#ffd27a',bottom:'#8b1a2a',style:'curls',beard:true,specs:true}}];
  const mk=(name,look,x,col,ai)=>({name,look,x,y:GY,vy:0,col,ai,hp:100,cd:0,down:0,act:'',actT:0,hit:0,pj:true,think:0,ix:0,iy:0,ij:false});
  function bout(){const L=opt.looks();A=mk('ADAM',L.adam,L0,'#5ef0e0',0);B=J.two?mk('RUBEN',L.ruben,R0,'#ff7ac8',0):mk(FOES[round].name,FOES[round].look,R0,'#ffd27a',FOES[round].lvl);pin=0;pinned=null;bell=1.6;msg=J.two?'ADAM vs RUBEN':'vs '+B.name;msgT=1.6;snd.win()}
  J.start=function(two){J.active=true;J.two=two;t=0;round=0;score=0;bout()};J.quit=function(){if(J.active){J.active=false;opt.onEnd(score,'GWWF match stopped')}};
  function strike(a,b,inp){const d=Math.abs(a.x-b.x),up=inp.y<-.5,dn=inp.y>.5;let dmg=0;if(dn){a.act='slam';a.actT=.45;a.cd=1.1;if(d<70){dmg=20;b.down=.9}}else if(up){a.act='kick';a.actT=.4;a.cd=.9;a.vy=-380;a.x+=(b.x>a.x?1:-1)*46;if(d<150)dmg=14}else{a.act='jab';a.actT=.2;a.cd=.36;if(d<78)dmg=8}
    if(dmg){const away=(b.ix>.4&&b.x>a.x)||(b.ix<-.4&&b.x<a.x);if(away&&!b.down)dmg=Math.ceil(dmg/2);b.hp=Math.max(0,b.hp-dmg);b.hit=.2;b.x=clamp(b.x+(b.x>a.x?1:-1)*dmg*2.2,L0-80,R0+80);snd.bump(dmg>12?.7:1.1);if(a.name==='ADAM'&&!J.two)score+=dmg*5}else snd.pop()}
  function ctl(a,b,inp,dt){a.ix=inp.x;a.iy=inp.y;a.cd-=dt;a.actT-=dt;a.hit-=dt;if(a.actT<=0)a.act='';a.vy+=1500*dt;a.y=Math.min(GY,a.y+a.vy*dt);if(a.down>0){a.down-=dt;a.pj=inp.jump;return}
    a.x=clamp(a.x+inp.x*230*dt,L0-80,R0+80);if(inp.jump&&!a.pj&&a.cd<=0)strike(a,b,inp);a.pj=inp.jump}
  function brain(a,b,dt){a.think-=dt;const d=b.x-a.x,ad=Math.abs(d);a.ij=false;if(a.think<=0){a.think=rnd(.25,.6)/a.ai;a.ix=ad>66?Math.sign(d):(Math.random()<.3?-Math.sign(d):0);a.iy=Math.random()<.25?1:Math.random()<.2?-1:0;if(ad<(a.iy<0?140:80)&&Math.random()<.55*a.ai){a.ij=true;a.pj=false}}return{x:a.ix,y:a.iy,jump:a.ij}}
  J.step=function(dt,i1,i2){if(!J.active)return;t+=dt;msgT-=dt;if(bell>0){bell-=dt;return}
    if(pinned){pin+=dt;const n=Math.floor(pin/.8);if(n>=1&&n<=3&&Math.floor((pin-dt)/.8)<n){msg=String(n)+'!';msgT=.7;snd.ui()}
      if(pin>=2.9){const win=pinned===B?A:B;snd.win();if(J.two){J.active=false;return opt.onEnd(800,win.name+' wins the GWWF brothers match')}
        if(win===A){score+=600*(round+1);round++;if(round>=FOES.length){J.active=false;return opt.onEnd(score+1000,'GWWF Champion of the Isle')}bout()}else{J.active=false;return opt.onEnd(score,'Pinned by '+B.name)}}return}
    ctl(A,B,i1,dt);ctl(B,A,J.two?(i2||{x:0,y:0,jump:false}):brain(B,A,dt),dt);
    for(const w of[A,B])if(w.hp<=0&&!pinned){pinned=w;w.down=9;pin=0;msg='PIN!';msgT=.8}};
  function man(w,o){const pose=w.down>0?'swim':w.y<GY-4||w.act==='kick'?'jump':w.act==='slam'?'duck':Math.abs(w.ix)>.2?'run':'jump';const flip=o.x<w.x;if(w.down>0)drawBro(c,w.look,w.x,GY-16,'swim',t,flip,false);else drawBro(c,w.look,w.x+(w.act==='jab'?(flip?-10:10):0),w.y,pose,t,flip,w.hit>0);c.font='800 13px Outfit,Arial,sans-serif';c.textAlign='center';c.fillStyle=w.col;c.fillText(w.name,w.x,w.y-112)}
  J.draw=function(){c.setTransform(1,0,0,1,0,0);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b0d18');g.addColorStop(1,'#1a1030');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let r=0;r<5;r++)for(let i=0;i<34;i++){c.fillStyle=['#5ef0e0','#ff7ac8','#ffd27a','#7aa8ff','#e8ebf7'][(i*7+r*3)%5];c.globalAlpha=.25+.2*Math.sin(t*4+i+r);c.beginPath();c.arc(14+i*28+(r%2)*14,84+r*30+Math.sin(t*5+i*r)*3,7,0,6.283);c.fill()}c.globalAlpha=1;
    for(const x of[160,800]){const gl=c.createRadialGradient(x,60,0,x,60,420);gl.addColorStop(0,'rgba(255,255,255,.22)');gl.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gl;c.beginPath();c.moveTo(x,60);c.lineTo(x-220+Math.sin(t)*40,H);c.lineTo(x+220+Math.sin(t)*40,H);c.fill()}
    c.font='800 34px Outfit,Arial,sans-serif';c.textAlign='center';c.fillStyle='#ffd27a';c.shadowColor='#ffa820';c.shadowBlur=18;c.fillText('GWWF ARENA',W/2,96);c.shadowBlur=0;
    c.fillStyle='#e8ebf7';c.fillRect(L0-120,GY,R0-L0+240,16);c.fillStyle='#2a1a5e';c.fillRect(L0-120,GY+16,R0-L0+240,70);c.fillStyle='#5ef0e0';c.font='800 26px Outfit,Arial,sans-serif';c.fillText("GASPAR'S GROTTO · GWWF",W/2,GY+60);
    for(const x of[L0-120,R0+120]){c.fillStyle='#1c2030';c.fillRect(x-7,GY-150,14,150)}for(let i=0;i<3;i++){c.strokeStyle=['#ff7ac8','#fff','#5ef0e0'][i];c.lineWidth=4;c.beginPath();c.moveTo(L0-120,GY-50-i*42);c.lineTo(R0+120,GY-50-i*42);c.stroke()}
    man(A,B);man(B,A);
    for(const[w,x,dir]of[[A,24,1],[B,W-24,-1]]){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(dir>0?x:x-320,58,320,16);c.fillStyle=w.hp>30?w.col:'#ff4fb0';c.fillRect(dir>0?x+2:x-2-316*w.hp/100,60,316*w.hp/100,12)}
    hud(c,'GWWF WRESTLING',J.two?'Brothers match':'Match '+(round+1)+' of '+FOES.length,J.two?'':String(score),'Button: jab · stick down + button: slam · stick up + button: flying kick · stick away: block',msg,msgT)};
  return J}
