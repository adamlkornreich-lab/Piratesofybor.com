/* GASPAR'S GROTTO JUNGLE HUNT. A four-stage arcade run in the spirit of the classic jungle adventures, with all
   original art, drawn in code: swing the vines, swim Gator River, outrun the boulders, slip past the Grotto
   sentries to the treasure. Adam and Ruben are drawn from the looks set on their island (no photos).
   The page feeds it a stick and one action button, so touch, keyboard, gamepad and VR controllers all work.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
/* one drawing of a brother (or any wrestler) from a look: skin, hair, beard, glasses, outfit */
export function drawBro(c,L,x,y,pose,t,flip,wob){const s=Math.sin(t*13);c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.lineCap='round';if(wob)c.rotate(Math.sin(t*30)*.25);
    if(pose==='hang')c.translate(0,74);else if(pose==='swim'){c.rotate(1.3)}else{c.translate(0,-44);if(pose==='duck'){c.translate(0,18);c.scale(1,.62)}}
    const run=pose==='run',a=run?s*16:pose==='swim'?s*8:pose==='jump'?12:4;
    c.strokeStyle=L.skin;c.lineWidth=9;c.beginPath();c.moveTo(-3,0);c.lineTo(-3-a,42);c.moveTo(3,0);c.lineTo(3+a,42);c.stroke();
    c.strokeStyle=L.bottom;c.lineWidth=11;c.beginPath();c.moveTo(-3,0);c.lineTo(-3-a*.45,19);c.moveTo(3,0);c.lineTo(3+a*.45,19);c.stroke();
    c.fillStyle=L.shirt===false?L.skin:L.top;c.beginPath();c.roundRect(-12,-40,24,42,9);c.fill();
    c.strokeStyle=L.skin;c.lineWidth=7;c.beginPath();if(pose==='hang'){c.moveTo(-9,-34);c.lineTo(-4,-74);c.moveTo(9,-34);c.lineTo(4,-74)}else if(pose==='swim'){c.moveTo(-9,-34);c.lineTo(-14-s*6,-66);c.moveTo(9,-34);c.lineTo(14+s*6,-60)}else{c.moveTo(-10,-34);c.lineTo(-12+a*.9,-8);c.moveTo(10,-34);c.lineTo(12-a*.9,-8)}c.stroke();
    c.fillStyle=L.skin;c.beginPath();c.arc(0,-54,14,0,6.283);c.fill();
    if(L.style!=='bald'){c.fillStyle=L.hair;c.beginPath();c.arc(0,-56,14.5,Math.PI*1.02,Math.PI*1.98);c.fill();if(L.style==='long'||L.style==='locs'){c.fillRect(-15,-58,6,26)}if(L.style==='bun'){c.beginPath();c.arc(-6,-71,6,0,6.283);c.fill()}if(L.style==='curls')for(let i=0;i<6;i++){c.beginPath();c.arc(-12+i*5,-66+Math.abs(i-2.5)*1.5,5,0,6.283);c.fill()}}
    if(L.beard){c.fillStyle=L.hair;c.beginPath();c.arc(1,-52,14,.15,Math.PI-.4);c.arc(1,-55,11,Math.PI-.5,.25,true);c.fill()}
    c.fillStyle='#fff';c.beginPath();c.arc(6,-56,3.2,0,6.283);c.fill();c.fillStyle='#15110f';c.beginPath();c.arc(7,-56,1.7,0,6.283);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(12,-55);c.lineTo(15,-51);c.lineTo(12,-50);c.stroke();
    if(L.specs){c.strokeStyle='#15171f';c.lineWidth=2;c.beginPath();c.arc(6,-56,5.5,0,6.283);c.moveTo(.5,-56);c.lineTo(-13,-58);c.stroke()}
    c.restore();
}
export function createJungle(cv,opt){
  const c=cv.getContext('2d'),W=960,H=540,GY=440,snd=opt.snd,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  cv.width=W;cv.height=H;
  const J={active:false,two:false,turn:'adam',stage:0,lap:0,score:0,lives:3,t:0,msg:'',msgT:0};
  const NAMES=['Vine Canopy','Gator River','Boulder Run','The Grotto Gate'],HINT=['Tap JUMP to leap to the next vine','Stick to swim · JUMP to jab a gator with its mouth shut · surface for air','JUMP the rolling rocks · stick down to duck the flying ones','JUMP the sentries and reach the treasure'];
  let p,vines,cur,gators,air,dist,stab,rocks,spawn,guards,prevJ=false,dead=0,clearT=0,camX=0,k=1;
  const say=(m,t=1.8)=>{J.msg=m;J.msgT=t},who=()=>J.turn==='adam'?'ADAM':'RUBEN';
  function setup(keep){k=1+J.lap*.18;J.t=0;dead=0;clearT=0;
    if(J.stage===0){if(!keep){vines=[];for(let i=0;i<9;i++)vines.push({px:160+i*200,L:250+(i*37)%50,A:.55+((i*13)%5)*.03,w:(1.5+((i*7)%4)*.18)*k,ph:i*1.3});cur=0;camX=0}p={x:0,y:0,vx:0,vy:0,on:true}}
    if(J.stage===1){gators=[];air=1;dist=keep?dist:0;stab=0;spawn=1.2;p={x:200,y:160,vx:0,vy:0}}
    if(J.stage===2){rocks=[];dist=keep?dist:0;spawn=1.2;p={x:220,y:GY,vx:0,vy:0,air:false,duck:false}}
    if(J.stage===3){guards=[{x:400,a:0},{x:650,a:2}];p={x:70,y:GY,vx:0,vy:0,air:false}}
    say((J.two?who()+' · ':'')+NAMES[J.stage],2)}
  function lose(why){if(dead>0)return;J.lives--;snd.bad();dead=1.3;say(why||'Ouch',1.2)}
  function finish(){J.active=false;opt.onEnd(J.score,J.lap)}
  function vend(v){const th=v.A*Math.sin(v.w*J.t+v.ph);return{th,x:v.px+Math.sin(th)*v.L,y:30+Math.cos(th)*v.L,d:v.A*v.w*Math.cos(v.w*J.t+v.ph)}}
  function jump(){if(!p.air){p.vy=-560;p.air=true;snd.bump()}}
  function ground(dt,inp,lo,hi,sp){p.x=clamp(p.x+inp.x*sp*dt,lo,hi);if(p.air){p.vy+=1500*dt;p.y+=p.vy*dt;if(p.y>=GY){p.y=GY;p.air=false}}}
  J.start=function(two){J.active=true;J.two=two;J.turn='adam';J.stage=0;J.lap=0;J.score=0;J.lives=3;prevJ=true;setup()};
  J.quit=function(){if(J.active)finish()};
  J.step=function(dt,inp){if(!J.active)return;J.t+=dt;J.msgT-=dt;const jp=inp.jump&&!prevJ;prevJ=inp.jump;
    if(dead>0){dead-=dt;if(dead<=0){if(J.lives<0)return finish();if(J.two)J.turn=J.turn==='adam'?'ruben':'adam';setup(true)}return}
    if(clearT>0){clearT-=dt;if(clearT<=0){J.stage++;if(J.stage>3){J.stage=0;J.lap++;J.score+=1000}if(J.two)J.turn=J.turn==='adam'?'ruben':'adam';setup()}return}
    const clear=()=>{J.score+=500*(J.lap+1);snd.win();clearT=1.7;say(J.stage===3?'Treasure of the Grotto! +'+(500*(J.lap+1)+1000):'Stage clear +'+500*(J.lap+1),1.7)};
    if(J.stage===0){const v=vines[cur],e=vend(v);
      if(p.on){p.x=e.x;p.y=e.y;if(jp){p.vx=e.d*v.L*Math.cos(e.th)+250;p.vy=-e.d*v.L*Math.sin(e.th)-270;p.on=false;snd.bump()}}
      else{p.vy+=760*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const n=vines[cur+1];
        if(n){const q=vend(n),sx=Math.sin(q.th),cy=Math.cos(q.th),s=clamp((p.x-n.px)*sx+(p.y-30)*cy,70,n.L);if(Math.hypot(p.x-(n.px+sx*s),p.y-(30+cy*s))<30&&p.vy>-200){cur++;p.on=true;J.score+=100;snd.pop()}}
        else if(p.y>=GY&&p.x>vines[8].px+120){p.y=GY;clear()}
        if(p.y>H+60)lose('Into the canopy mist')}
      camX+=(clamp(p.x-320,0,vines[8].px-200)-camX)*Math.min(1,dt*5)}
    else if(J.stage===1){const sp=150*k;dist+=sp*dt;p.x=clamp(p.x+inp.x*230*dt,60,720);p.y=clamp(p.y+inp.y*230*dt,150,500);
      if(p.y<178)air=Math.min(1,air+dt*.9);else air-=dt*.08*k;if(air<=0){air=1;lose('Out of air')}
      spawn-=dt;if(spawn<=0&&dist<3900){spawn=rnd(.8,1.5)/k;gators.push({x:W+70,y:rnd(215,490),v:sp+rnd(40,130),ph:rnd(0,6)})}
      stab-=dt;if(jp&&stab<-.25){stab=.3;snd.bump()}
      for(let i=gators.length-1;i>=0;i--){const g=gators[i];g.x-=g.v*dt;g.y+=Math.sin(J.t*2+g.ph)*22*dt;g.open=Math.sin(J.t*3+g.ph)>0;
        if(stab>0&&!g.open&&g.x-p.x>0&&g.x-p.x<100&&Math.abs(g.y-p.y)<36){gators.splice(i,1);J.score+=200;snd.pop();say('+200',.5);continue}
        if(Math.abs(g.x-p.x)<50&&Math.abs(g.y-p.y)<24){gators.splice(i,1);lose('Gator got you');break}if(g.x<-90)gators.splice(i,1)}
      if(dist>4300)clear()}
    else if(J.stage===2){const sp=230*k;dist+=sp*dt;if(jp)jump();p.duck=inp.y>.5&&!p.air;ground(dt,inp,80,620,210);
      spawn-=dt;if(spawn<=0&&dist<4700){spawn=rnd(.85,1.5)/k;const fly=Math.random()<.38;rocks.push({x:W+50,fly,r:fly?22:24,y:fly?GY-78:GY-24,v:sp+rnd(90,170),done:false})}
      for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];r.x-=r.v*dt;const top=p.y-(p.duck?46:90);
        if(Math.abs(r.x-p.x)<r.r+14&&r.y+r.r>top&&r.y-r.r<p.y){rocks.splice(i,1);lose(r.fly?'Duck next time':'Flattened');break}
        if(!r.done&&r.x<p.x-30){r.done=true;J.score+=50}if(r.x<-60)rocks.splice(i,1)}
      if(dist>5200)clear()}
    else{if(jp)jump();ground(dt,inp,40,900,220);for(const g of guards){g.a+=dt;g.gx=g.x+Math.sin(g.a*1.4*k)*75;if(Math.abs(g.gx-p.x)<30&&p.y>GY-76){lose('Caught by a sentry');break}}if(p.x>850&&dead<=0)clear()}};
  /* ---------- drawing ---------- */
  function bro(x,y,pose){drawBro(c,opt.looks()[J.turn],x,y,pose,J.t,false,dead>0);
    c.font='800 13px Outfit,Arial,sans-serif';c.textAlign='center';c.fillStyle=J.turn==='adam'?'#5ef0e0':'#ff7ac8';c.fillText(who(),x,pose==='hang'?y-12:pose==='swim'?y-26:y-(pose==='duck'?66:108))}
  function jungle(scroll,dark){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,dark?'#07121a':'#0b2a33');g.addColorStop(.6,dark?'#0a2420':'#12523f');g.addColorStop(1,'#07140f');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let l=0;l<3;l++){const sp=.2+l*.25,col=['#0e3a30','#0f4a36','#0c5a3a'][l];c.fillStyle=col;for(let i=-1;i<9;i++){const x=i*150-((scroll*sp)%150)+l*40,h=250+((i*53+l*31)%110);c.fillRect(x+60,H-h-(2-l)*30,16+l*4,h);c.beginPath();c.ellipse(x+68,H-h-(2-l)*30,70+l*10,46+l*8,0,0,6.283);c.fill()}}
    c.fillStyle='rgba(94,240,224,.5)';for(let i=0;i<14;i++){const x=(i*97-scroll*.6)%W,y=120+(i*61)%300+Math.sin(J.t*2+i)*8;c.beginPath();c.arc((x+W)%W,y,2,0,6.283);c.fill()}}
  function floor(scroll){c.fillStyle='#3b2a1c';c.fillRect(0,GY,W,H-GY);c.fillStyle='#5a3f26';for(let i=0;i<14;i++){c.fillRect(((i*80-scroll)%1120+1120)%1120-80,GY+18+(i%3)*22,40,6)}c.fillStyle='#2f7d4a';c.fillRect(0,GY-4,W,8)}
  J.draw=function(){c.setTransform(1,0,0,1,0,0);
    if(J.stage===0){jungle(camX);c.save();c.translate(-camX,0);const last=vines[8].px;c.fillStyle='#3b2a1c';c.fillRect(last+120,GY,700,H);c.fillStyle='#2f7d4a';c.fillRect(last+120,GY-4,700,8);c.fillStyle='#3b2a1c';c.fillRect(-200,GY+40,250,H);
      vines.forEach((v,i)=>{const e=vend(v);c.strokeStyle=i===cur+1&&!p.on?'#b8ff7a':'#6fbf4a';c.lineWidth=6;c.beginPath();c.moveTo(v.px,0);c.quadraticCurveTo(v.px,30+v.L*.4,e.x,e.y);c.stroke();c.fillStyle='#8ad65c';c.beginPath();c.arc(e.x,e.y,7,0,6.283);c.fill()});
      bro(p.x,p.y,p.on?'hang':'jump');c.restore()}
    else if(J.stage===1){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#123c35');g.addColorStop(.3,'#0e6a78');g.addColorStop(1,'#062a3c');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#0b2a33';c.fillRect(0,0,W,150);jungle(dist*.5);c.fillStyle='rgba(14,110,130,.86)';c.fillRect(0,165,W,H);
      c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();for(let x=0;x<=W;x+=20)c.lineTo(x,165+Math.sin(x*.04+J.t*3)*4);c.stroke();
      c.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<16;i++){c.beginPath();c.arc(((i*71-dist)%W+W)%W,500-((J.t*40+i*47)%330),3+(i%3),0,6.283);c.fill()}
      for(const q of gators){c.save();c.translate(q.x,q.y);c.fillStyle='#3f8f4a';c.beginPath();c.ellipse(20,0,52,15,0,0,6.283);c.fill();c.beginPath();c.moveTo(60,0);c.lineTo(100,-8+Math.sin(J.t*8)*8);c.lineTo(66,8);c.fill();const o=q.open?.5:.05;c.fillStyle='#4fa85a';c.save();c.rotate(o);c.fillRect(-64,-12,44,10);c.restore();c.save();c.rotate(-o);c.fillRect(-64,2,44,10);c.restore();if(q.open){c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(-60+i*10,-3,4,6)}c.fillStyle='#ffd27a';c.beginPath();c.arc(-14,-10,4,0,6.283);c.fill();c.restore()}
      bro(p.x,p.y,'swim');if(stab>0){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(p.x+56,p.y-8);c.lineTo(p.x+96,p.y-8);c.stroke();c.fillStyle='rgba(94,240,224,.6)';c.beginPath();c.arc(p.x+100,p.y-8,10,0,6.283);c.fill()}
      c.fillStyle='rgba(0,0,0,.45)';c.fillRect(W/2-150,74,300,16);c.fillStyle=air<.3?'#ff4fb0':'#5ef0e0';c.fillRect(W/2-148,76,296*clamp(air,0,1),12);c.fillStyle='#fff';c.font='700 12px Outfit,Arial,sans-serif';c.textAlign='center';c.fillText('AIR',W/2,70)}
    else if(J.stage===2){jungle(dist*.6);floor(dist);for(const r of rocks){c.save();c.translate(r.x,r.y);c.rotate(-r.x*.03);c.fillStyle=r.fly?'#8a6a4a':'#6b6f7a';c.beginPath();if(r.fly){c.roundRect(-34,-r.r*.6,68,r.r*1.2,12)}else c.arc(0,0,r.r,0,6.283);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.arc(6,-4,r.r*.35,0,6.283);c.fill();c.restore()}bro(p.x,p.y,p.air?'jump':p.duck?'duck':'run')}
    else{jungle(0,true);floor(0);c.fillStyle='#10131f';c.beginPath();c.moveTo(700,GY);c.quadraticCurveTo(720,150,960,130);c.lineTo(960,GY);c.fill();c.font='800 22px Outfit,Arial,sans-serif';c.textAlign='center';c.fillStyle='#ffd27a';c.shadowColor='#ffa820';c.shadowBlur=16;c.fillText("GASPAR'S GROTTO",850,210);c.shadowBlur=0;
      c.fillStyle='#7a4a1c';c.fillRect(870,GY-44,60,44);c.fillStyle='#ffd27a';c.fillRect(870,GY-52,60,12);c.beginPath();c.arc(900,GY-58,12+Math.sin(J.t*5)*3,0,6.283);c.fill();
      for(const g of guards){const x=g.gx||g.x;c.fillStyle='#1a1d2c';c.beginPath();c.roundRect(x-16,GY-76,32,76,8);c.fill();c.fillStyle='#ff4fb0';c.fillRect(x-10,GY-62,20,6);c.strokeStyle='#5ef0e0';c.lineWidth=4;c.beginPath();c.moveTo(x+20,GY);c.lineTo(x+20,GY-104);c.stroke();c.fillStyle='#5ef0e0';c.beginPath();c.moveTo(x+20,GY-120);c.lineTo(x+12,GY-100);c.lineTo(x+28,GY-100);c.fill()}
      bro(p.x,p.y,p.air?'jump':Math.abs(p.vx)>0?'run':'run')}
    /* HUD */
    c.fillStyle='rgba(8,10,20,.55)';c.fillRect(0,0,W,48);c.font='800 20px Outfit,Arial,sans-serif';c.textAlign='left';c.fillStyle='#fff';c.fillText("GASPAR'S GROTTO JUNGLE HUNT",16,31);c.textAlign='center';c.fillStyle='#5ef0e0';c.fillText((J.lap?'Lap '+(J.lap+1)+' · ':'')+NAMES[J.stage],W/2+90,31);
    c.textAlign='right';c.fillStyle='#ffd27a';c.fillText(J.score+'   '+'♥'.repeat(Math.max(0,J.lives)),W-16,31);
    c.textAlign='center';c.font='600 15px Outfit,Arial,sans-serif';c.fillStyle='rgba(255,255,255,.8)';c.fillText(HINT[J.stage],W/2,H-14);
    if(J.msgT>0){c.font='800 44px Outfit,Arial,sans-serif';c.fillStyle='#fff';c.shadowColor='#5ef0e0';c.shadowBlur=24;c.fillText(J.msg,W/2,130);c.shadowBlur=0}
    c.font='600 10px Outfit,Arial,sans-serif';c.textAlign='right';c.fillStyle='rgba(255,255,255,.45)';c.fillText('© 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy',W-10,H-4)};
  J.peek=()=>({p,cur,vines,gators,rocks,guards,dist,air});
  return J}
