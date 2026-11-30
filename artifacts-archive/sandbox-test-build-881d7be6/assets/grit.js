/* grit.js: the cinematic finish for every page (film grain, vignette, letterbox open, lens flare),
   a deep-space painter (star field, Milky Way, nebulae, suns, shaded planets, orbits) and the
   gritty, scarred brute pirate figure. Pops & Pippy are never restyled by this file.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
(function(){
  if(window.PoyGrit)return;
  var TAU=Math.PI*2,me=document.currentScript;
  var still=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
  function rng(seed){var a=seed>>>0||1;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function rgbOf(c){if(Array.isArray(c))return c;c=String(c||"#000").replace("#","");if(c.length===3)c=c.replace(/./g,"$&$&");var n=parseInt(c,16)||0;return[n>>16&255,n>>8&255,n&255];}
  function tone(c,k){c=rgbOf(c);return"rgb("+Math.round(Math.min(255,c[0]*k))+","+Math.round(Math.min(255,c[1]*k))+","+Math.round(Math.min(255,c[2]*k))+")";}

  /* ================= DEEP SPACE ================= */
  var STARCOL=["#9bb0ff","#b5c7ff","#d5deff","#ffffff","#ffffff","#fff6ea","#ffe2bd","#ffc98f","#ffad6e"];
  var layers={};
  function blob(g,x,y,r,col,a){var q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,"rgba("+col+","+a+")");q.addColorStop(.5,"rgba("+col+","+(a*.42).toFixed(3)+")");q.addColorStop(1,"rgba("+col+",0)");g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
  function build(W,H,key){
    var sc=Math.min(2,Math.max(1,window.devicePixelRatio||1)),cw=Math.max(2,Math.round(W*sc)),ch=Math.max(2,Math.round(H*sc));
    var lim=2600/Math.max(cw,ch);if(lim<1){cw=Math.round(cw*lim);ch=Math.round(ch*lim);sc*=lim;}
    var c=document.createElement("canvas");c.width=cw;c.height=ch;var g=c.getContext("2d"),r=rng(hash(key)),D=Math.hypot(W,H),i;
    g.scale(sc,sc);
    /* faint nebulae: colour first, then dust to carve structure */
    g.globalCompositeOperation="lighter";
    var NEB=["70,34,120","20,70,110","120,30,70","30,50,130","110,60,26"];
    for(i=0;i<7;i++)blob(g,r()*W,r()*H,D*(.16+r()*.26),NEB[i%NEB.length],.05+r()*.07);
    /* the Milky Way: a tilted band of unresolved light */
    var ang=-.52+r()*.5,bx=W*(.3+r()*.4),by=H*(.3+r()*.4),ca=Math.cos(ang),sa=Math.sin(ang),u,v,x,y,gauss=function(){return(r()+r()+r()+r()-2)/2;};
    for(i=0;i<16;i++){u=(i/15-.5)*D*1.3;blob(g,bx+ca*u+gauss()*D*.03,by+sa*u+gauss()*D*.03,D*(.07+r()*.06),i%3?"150,160,210":"210,180,170",.035+r()*.03);}
    g.globalCompositeOperation="source-over";
    for(i=0;i<22;i++){u=(r()-.5)*D*1.2;v=gauss()*D*.035;blob(g,bx+ca*u-sa*v,by+sa*u+ca*v,D*(.012+r()*.04),"3,3,9",.3+r()*.3);}
    var nb=Math.round(W*H/170);
    for(i=0;i<nb;i++){u=(r()-.5)*D*1.35;v=gauss()*D*.085;x=bx+ca*u-sa*v;y=by+sa*u+ca*v;if(x<0||y<0||x>W||y>H)continue;g.globalAlpha=.12+r()*.4;g.fillStyle=STARCOL[2+(r()*5|0)];g.fillRect(x,y,.45+r()*.5,.45+r()*.5);}
    /* field stars: many faint, a few bright, coloured by temperature */
    var n=Math.round(W*H/520),tw=[];
    for(i=0;i<n;i++){x=r()*W;y=r()*H;var m=Math.pow(r(),7),rad=.3+m*1.5,col=STARCOL[r()*STARCOL.length|0];g.globalAlpha=.3+r()*.5+m*.2;g.fillStyle=col;g.beginPath();g.arc(x,y,rad,0,TAU);g.fill();if(m>.2&&tw.length<70)tw.push([x,y,rad,col,r()*TAU,1.2+r()*2.4]);}
    g.globalAlpha=1;g.globalCompositeOperation="lighter";
    var nBright=Math.max(5,Math.round(W*H/52000));
    for(i=0;i<nBright;i++){x=r()*W;y=r()*H;var br=1.1+r()*1.5,cc=rgbOf(STARCOL[r()*STARCOL.length|0]).join(",");blob(g,x,y,br*9,cc,.42);g.fillStyle="#fff";g.beginPath();g.arc(x,y,br,0,TAU);g.fill();
      g.strokeStyle="rgba("+cc+",.55)";g.lineWidth=.6;var L=br*(8+r()*8);g.beginPath();g.moveTo(x-L,y);g.lineTo(x+L,y);g.moveTo(x,y-L);g.lineTo(x,y+L);g.stroke();tw.push([x,y,br*1.4,"#ffffff",r()*TAU,.8+r()*1.4]);}
    return{c:c,tw:tw,W:W,H:H,shoot:null,next:2+r()*5};
  }
  /* space(ctx,W,H,t,o): o.key picks a sky; o.stars draws on top of what is there instead of filling black;
     o.alpha fades it; o.ox,o.oy scroll it (the sky wraps); o.quiet turns off twinkle and shooting stars. */
  function space(g,W,H,t,o){
    o=o||{};if(!(W>1&&H>1))return;var key=(o.key||"ybor")+"|"+Math.round(W)+"x"+Math.round(H),L=layers[key];
    if(!L){var ks=Object.keys(layers);if(ks.length>5)delete layers[ks[0]];L=layers[key]=build(W,H,key);}
    var a=o.alpha==null?1:Math.max(0,Math.min(1,o.alpha));if(a<=0)return;
    g.save();
    if(!o.stars){g.globalAlpha=a;var bg=g.createLinearGradient(0,0,W*.3,H);bg.addColorStop(0,"#020208");bg.addColorStop(.55,"#04040d");bg.addColorStop(1,"#06030c");g.fillStyle=bg;g.fillRect(0,0,W,H);}
    g.globalAlpha=a;
    var ox=((o.ox||0)%W+W)%W,oy=((o.oy||0)%H+H)%H;
    if(!ox&&!oy)g.drawImage(L.c,0,0,W,H);
    else for(var ix=-1;ix<=0;ix++)for(var iy=-1;iy<=0;iy++)g.drawImage(L.c,ox+ix*W,oy+iy*H,W,H);
    if(!o.quiet&&!still){
      g.globalCompositeOperation="lighter";
      for(var i=0;i<L.tw.length;i++){var s=L.tw[i],k=.5+.5*Math.sin(t*s[5]+s[4]);g.globalAlpha=a*k*.75;g.fillStyle=s[3];g.beginPath();g.arc((s[0]+ox)%W,(s[1]+oy)%H,s[2]*(.9+k*.5),0,TAU);g.fill();}
      if(!L.shoot&&t>L.next){var r=Math.random;L.shoot={x:r()*W,y:r()*H*.5,a:.5+r()*.5,t0:t,len:W*(.12+r()*.16)};L.next=t+5+r()*9;}
      if(L.shoot){var p=(t-L.shoot.t0)/.8,S=L.shoot;if(p>1||p<0)L.shoot=null;else{var hx=S.x+Math.cos(S.a)*S.len*p*1.6,hy=S.y+Math.sin(S.a)*S.len*p*1.6,tx=hx-Math.cos(S.a)*S.len*(1-p*.4),ty=hy-Math.sin(S.a)*S.len*(1-p*.4),q=g.createLinearGradient(tx,ty,hx,hy);q.addColorStop(0,"rgba(255,255,255,0)");q.addColorStop(1,"rgba(255,244,220,"+(Math.sin(p*Math.PI)*.9).toFixed(2)+")");g.globalAlpha=a;g.strokeStyle=q;g.lineWidth=1.4;g.beginPath();g.moveTo(tx,ty);g.lineTo(hx,hy);g.stroke();}}
    }
    g.restore();
  }
  /* a star seen up close: white core, corona, long faint diffraction spikes */
  function sun(g,x,y,r,t,o){
    o=o||{};var c=o.col||"255,196,110";t=t||0;g.save();g.globalCompositeOperation="lighter";
    var fl=1+.03*Math.sin(t*3.1)+.02*Math.sin(t*7.3);
    blob(g,x,y,r*11*fl,c,.2);blob(g,x,y,r*4.6*fl,c,.5);
    g.translate(x,y);g.rotate(.32+t*.02);
    for(var i=0;i<6;i++){g.rotate(TAU/6);var L=r*(i%2?6.5:10)*fl,q=g.createLinearGradient(0,0,L,0);q.addColorStop(0,"rgba(255,240,210,.6)");q.addColorStop(1,"rgba(255,240,210,0)");g.fillStyle=q;g.beginPath();g.moveTo(0,-r*.2);g.lineTo(L,0);g.lineTo(0,r*.2);g.fill();}
    g.setTransform&&g.rotate(0);g.restore();
    g.save();var core=g.createRadialGradient(x,y,0,x,y,r*1.25);core.addColorStop(0,"#ffffff");core.addColorStop(.6,"#fff3cf");core.addColorStop(.85,"rgba(255,205,120,.9)");core.addColorStop(1,"rgba(255,170,80,0)");g.fillStyle=core;g.beginPath();g.arc(x,y,r*1.25,0,TAU);g.fill();g.restore();
  }
  /* planet(ctx,x,y,r,o): a lit sphere. o.light=[dx,dy] points at the sun; o.c=[land,sea]; o.atmo "r,g,b";
     o.bands for a gas giant; o.ring {col,tilt,rx}; o.spin scrolls the surface; o.seed fixes the continents. */
  function planet(g,x,y,r,o){
    o=o||{};if(r<=.5)return;var lt=o.light||[-.6,-.5],ll=Math.hypot(lt[0],lt[1])||1,lx=lt[0]/ll,ly=lt[1]/ll,c=o.c||["#4d8a48","#1d4f86"],rr=rng(hash(o.seed||"p")),i;
    var ring=o.ring,tilt=ring?(ring.tilt==null?-.38:ring.tilt):0,R1=ring?r*(ring.rx||2.1):0;
    function ringHalf(front){if(!ring)return;g.save();g.translate(x,y);g.rotate(tilt);for(var k=0;k<5;k++){g.strokeStyle="rgba("+(ring.col||"226,200,150")+","+(.16+.12*(k%3))+")";g.lineWidth=Math.max(.6,r*.05);var rx=R1*(.72+k*.07);g.beginPath();g.ellipse(0,0,rx,rx*.28,0,front?0:Math.PI,front?Math.PI:TAU);g.stroke();}g.restore();}
    ringHalf(false);
    if(o.atmo!==false){g.save();g.globalCompositeOperation="lighter";var at=g.createRadialGradient(x+lx*r*.18,y+ly*r*.18,r*.86,x+lx*r*.18,y+ly*r*.18,r*1.22);at.addColorStop(0,"rgba("+(o.atmo||"120,180,255")+",.5)");at.addColorStop(1,"rgba("+(o.atmo||"120,180,255")+",0)");g.fillStyle=at;g.beginPath();g.arc(x,y,r*1.3,0,TAU);g.fill();g.restore();}
    g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
    g.fillStyle=c[1];g.fillRect(x-r,y-r,r*2,r*2);
    var sp=((o.spin||0)%1+1)%1;
    if(o.bands){for(i=0;i<9;i++){g.fillStyle=i%2?tone(c[0],.7+rr()*.5):tone(c[1],.7+rr()*.5);g.globalAlpha=.75;var bh=r*(.12+rr()*.16);g.fillRect(x-r,y-r+i*r*.24+Math.sin(i)*r*.03,r*2,bh);}g.globalAlpha=1;}
    else{g.fillStyle=c[0];for(i=0;i<9;i++){var px=((rr()+sp)%1)*4*r-2*r,py=(rr()-.5)*1.7*r,pw=r*(.18+rr()*.42),ph=r*(.1+rr()*.3),k2=Math.sqrt(Math.max(.05,1-Math.min(1,(px/r)*(px/r)*.9)));g.globalAlpha=.9;g.beginPath();g.ellipse(x+px*.5,y+py,pw*k2,ph,rr()*3,0,TAU);g.fill();}
      g.globalAlpha=.3;g.fillStyle="#fff";for(i=0;i<5;i++){var qx=((rr()+sp*1.4)%1)*4*r-2*r;g.beginPath();g.ellipse(x+qx*.5,y+(rr()-.5)*1.6*r,r*(.3+rr()*.4),r*.05,rr()*.4-.2,0,TAU);g.fill();}g.globalAlpha=1;}
    /* day side glow, then the night side falling into black */
    var hi=g.createRadialGradient(x+lx*r*.55,y+ly*r*.55,0,x+lx*r*.55,y+ly*r*.55,r*1.1);hi.addColorStop(0,"rgba(255,255,255,.3)");hi.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=hi;g.fillRect(x-r,y-r,r*2,r*2);
    var sh=g.createRadialGradient(x+lx*r*.75,y+ly*r*.75,r*.35,x+lx*r*.2,y+ly*r*.2,r*1.55);sh.addColorStop(0,"rgba(1,1,6,0)");sh.addColorStop(.55,"rgba(1,1,6,.55)");sh.addColorStop(.82,"rgba(1,1,6,.95)");sh.addColorStop(1,"rgba(1,1,6,.98)");g.fillStyle=sh;g.fillRect(x-r,y-r,r*2,r*2);
    g.restore();
    ringHalf(true);
  }
  /* an orbit path drawn as a real ellipse seen at an angle: bright where it swings toward us */
  function orbit(g,cx,cy,rx,ry,o){
    o=o||{};var col=o.col||"170,196,255",a=o.alpha==null?.5:o.alpha,N=72;g.save();g.lineWidth=o.w||1;g.lineCap="round";
    for(var i=0;i<N;i++){var a0=i/N*TAU,a1=(i+1.05)/N*TAU,d=.5+.5*Math.sin((a0+a1)/2);if(o.dash&&i%2)continue;g.strokeStyle="rgba("+col+","+(a*(.18+.82*d)).toFixed(3)+")";g.beginPath();g.ellipse(cx,cy,rx,ry,0,a0,a1);g.stroke();}
    g.restore();
  }

  /* ================= THE BRUTE ================= */
  /* pirate(ctx,x,y,s,o): feet at x,y, about 104*s tall. o.coat, o.skin, o.face (1 right, -1 left),
     o.pose idle|punch|block|kick|walk, o.hat tricorn|bandana|none, o.patch, o.scar, o.t for a slow breath. */
  function pirate(g,x,y,s,o){
    o=o||{};var f=o.face<0?-1:1,coat=rgbOf(o.coat||"#3a1418").map(function(q){return q*.66+8;}),skin=rgbOf(o.skin||"#b0855f"),pose=o.pose||"idle",t=o.t||0,seed=hash((o.coat||"")+"|"+(o.skin||"")+"|"+(o.name||"")),R=rng(seed);
    var patch=o.patch==null?R()<.45:o.patch,scar=o.scar==null?true:o.scar,hat=o.hat||(R()<.6?"tricorn":"bandana"),br=Math.sin(t*2)*.8;
    var cD=tone(coat,.42),cM=tone(coat,.72),cL=tone(coat,1.05),sk=tone(skin,.86),skD=tone(skin,.55),INK="#0b0908",LEATHER="#1d130b",BRASS="#9a7a2c";
    g.save();g.translate(x,y);g.scale(s*f,s);g.lineJoin="round";g.lineCap="round";
    g.fillStyle="rgba(0,0,0,.42)";g.beginPath();g.ellipse(0,1,30,4.5,0,0,TAU);g.fill();
    /* far arm */
    g.strokeStyle=cD;g.lineWidth=13;g.beginPath();g.moveTo(-24,-76+br);g.lineTo(-31,-58);g.lineTo(-26,-44);g.stroke();g.fillStyle=skD;g.beginPath();g.arc(-26,-41,6.5,0,TAU);g.fill();
    /* legs and iron-shod boots */
    g.fillStyle="#15110e";
    if(pose==="kick"){g.fillRect(-16,-36,14,30);g.save();g.translate(6,-34);g.rotate(-1.15);g.fillRect(-7,0,14,34);g.fillStyle=INK;g.fillRect(-9,28,19,10);g.restore();g.fillStyle=INK;g.fillRect(-19,-9,20,9);}
    else{var st=pose==="walk"?Math.sin(t*8)*4:0;g.fillRect(-17+st,-36,14,30);g.fillRect(4-st,-36,14,30);g.fillStyle=INK;g.fillRect(-20+st,-10,20,10);g.fillRect(3-st,-10,21,10);g.fillStyle="#3b3b40";g.fillRect(-20+st,-3,20,3);g.fillRect(3-st,-3,21,3);}
    /* torn coat tails */
    g.fillStyle=cD;g.beginPath();g.moveTo(-24,-52);g.lineTo(-29,-20);g.lineTo(-22,-25);g.lineTo(-18,-15);g.lineTo(-11,-24);g.lineTo(-4,-34);g.lineTo(4,-34);g.lineTo(12,-22);g.lineTo(18,-16);g.lineTo(23,-26);g.lineTo(28,-19);g.lineTo(24,-52);g.closePath();g.fill();
    /* barrel chest */
    var tg=g.createLinearGradient(-32,0,32,0);tg.addColorStop(0,cD);tg.addColorStop(.55,cM);tg.addColorStop(1,cL);
    g.fillStyle=tg;g.beginPath();g.moveTo(-33,-82+br);g.quadraticCurveTo(0,-90+br,33,-82+br);g.lineTo(25,-46);g.lineTo(-25,-46);g.closePath();g.fill();
    g.fillStyle="#1c1714";g.beginPath();g.moveTo(-9,-85+br);g.lineTo(9,-85+br);g.lineTo(1,-58);g.closePath();g.fill();
    g.fillStyle=skD;g.beginPath();g.moveTo(-5,-85+br);g.lineTo(6,-85+br);g.lineTo(1,-70);g.closePath();g.fill();
    g.strokeStyle=LEATHER;g.lineWidth=5.5;g.beginPath();g.moveTo(-27,-80+br);g.lineTo(22,-49);g.stroke();
    g.fillStyle=BRASS;for(var i=0;i<3;i++)g.fillRect(-14+i*13,-73+i*8.2+br,3,3);
    g.fillStyle=LEATHER;g.fillRect(-26,-52,52,8);g.fillStyle=BRASS;g.fillRect(-6,-54,12,12);g.fillStyle=INK;g.fillRect(-3,-51,6,6);
    /* iron pauldrons */
    g.fillStyle="#34363c";g.beginPath();g.arc(-29,-80+br,10,0,TAU);g.arc(29,-80+br,10,0,TAU);g.fill();g.fillStyle="#5d6068";g.beginPath();g.arc(30,-82+br,5,0,TAU);g.fill();
    /* head sunk into the shoulders */
    g.fillStyle=skD;g.fillRect(-7,-92+br,14,10);
    g.fillStyle=sk;g.beginPath();g.ellipse(2,-98+br,11.5,12.5,0,0,TAU);g.fill();
    g.fillStyle="#14100d";g.beginPath();g.moveTo(-9,-96+br);g.quadraticCurveTo(-8,-82+br,4,-81+br);g.quadraticCurveTo(15,-83+br,13.5,-95+br);g.quadraticCurveTo(8,-90+br,2,-90.5+br);g.quadraticCurveTo(-4,-90+br,-9,-96+br);g.fill();
    g.strokeStyle="#5a2a22";g.lineWidth=1.6;g.beginPath();g.moveTo(5,-90.5+br);g.lineTo(12,-91+br);g.stroke();
    g.strokeStyle=INK;g.lineWidth=3.2;g.beginPath();g.moveTo(1,-102.5+br);g.lineTo(13,-100+br);g.stroke();
    if(patch){g.fillStyle=INK;g.beginPath();g.ellipse(8.5,-98+br,4.2,3.6,0,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=1.4;g.beginPath();g.moveTo(-9,-103+br);g.lineTo(13,-99+br);g.stroke();}
    else{g.fillStyle="#f2e3c2";g.fillRect(6.5,-99.5+br,4,2.2);g.fillStyle=INK;g.fillRect(8.5,-99.5+br,1.8,2.2);}
    if(scar){g.strokeStyle="#7d2020";g.lineWidth=1.5;g.beginPath();g.moveTo(-3,-106+br);g.lineTo(3,-92+br);g.stroke();g.lineWidth=.8;g.beginPath();g.moveTo(-3,-100+br);g.lineTo(1.5,-101+br);g.moveTo(-2,-96+br);g.lineTo(3,-97+br);g.stroke();}
    if(hat==="tricorn"){g.fillStyle=INK;g.beginPath();g.moveTo(-19,-104+br);g.quadraticCurveTo(-2,-124+br,24,-105+br);g.lineTo(28,-101+br);g.quadraticCurveTo(3,-110+br,-22,-100+br);g.closePath();g.fill();g.strokeStyle=BRASS;g.lineWidth=1.3;g.beginPath();g.moveTo(-21,-101+br);g.quadraticCurveTo(3,-110.5+br,27,-102+br);g.stroke();}
    else if(hat==="bandana"){g.fillStyle=tone(coat,.9);g.beginPath();g.moveTo(-10,-102+br);g.quadraticCurveTo(2,-116+br,14,-103+br);g.quadraticCurveTo(2,-106+br,-10,-102+br);g.fill();g.beginPath();g.moveTo(-9,-103+br);g.lineTo(-19,-97+br);g.lineTo(-11,-99+br);g.lineTo(-16,-91+br);g.closePath();g.fill();}
    /* near arm, wrapped fist */
    g.strokeStyle=cM;g.lineWidth=14;g.beginPath();
    var fx,fy;
    if(pose==="punch"){g.moveTo(25,-77+br);g.lineTo(40,-76);g.lineTo(56,-77);fx=62;fy=-77;}
    else if(pose==="block"){g.moveTo(25,-77+br);g.lineTo(31,-66);g.lineTo(27,-92);fx=26;fy=-99;}
    else{g.moveTo(25,-77+br);g.lineTo(33,-60);g.lineTo(29,-46+br*.5);fx=29;fy=-42+br*.5;}
    g.stroke();
    g.fillStyle=sk;g.beginPath();g.arc(fx,fy,8,0,TAU);g.fill();g.strokeStyle="#6b1616";g.lineWidth=2.4;g.beginPath();g.moveTo(fx-6,fy-3);g.lineTo(fx+6,fy-1);g.moveTo(fx-6,fy+2);g.lineTo(fx+6,fy+4);g.stroke();
    /* rim light from the lantern side */
    g.strokeStyle="rgba(255,176,108,.28)";g.lineWidth=1.6;g.beginPath();g.moveTo(33,-82+br);g.lineTo(25,-46);g.moveTo(13,-106+br);g.quadraticCurveTo(15,-98+br,13,-90+br);g.stroke();
    g.restore();
  }

  /* ================= CINEMATIC FINISH ================= */
  function finish(){
    var b=document.body;if(!b||b.hasAttribute("data-no-grit")||document.getElementById("poy-grit"))return;
    var n=document.createElement("canvas");n.width=n.height=128;var ng=n.getContext("2d"),im=ng.createImageData(128,128),r=rng(77),i;
    for(i=0;i<im.data.length;i+=4){var v=r()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ng.putImageData(im,0,0);
    var st=document.createElement("style");st.id="poy-grit";
    st.textContent=".poy-fx{position:fixed;inset:0;pointer-events:none;z-index:380}"+
      ".poy-grain{inset:-64px;opacity:.042;background-image:url("+n.toDataURL("image/png")+");animation:poy-grain .5s steps(5) infinite}"+
      ".poy-vig{background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 52%,rgba(0,0,0,.34) 82%,rgba(0,0,0,.62) 100%),linear-gradient(180deg,rgba(8,22,38,.12),rgba(0,0,0,0) 38%,rgba(46,18,4,.1))}"+
      ".poy-bar{position:fixed;left:0;right:0;height:9vh;background:#000;pointer-events:none;z-index:381;animation:poy-bar 1.6s cubic-bezier(.7,0,.2,1) .35s both}"+
      ".poy-bar.t{top:0;transform-origin:top}.poy-bar.b{bottom:0;transform-origin:bottom}"+
      ".poy-flare{position:fixed;left:-30%;right:-30%;top:38%;height:2px;pointer-events:none;z-index:381;opacity:0;background:linear-gradient(90deg,rgba(120,170,255,0),rgba(160,200,255,.85) 45%,#fff 50%,rgba(160,200,255,.85) 55%,rgba(120,170,255,0));box-shadow:0 0 22px 5px rgba(120,170,255,.35);animation:poy-flare 2.3s ease-out .2s both}"+
      "@keyframes poy-grain{0%{transform:translate(0,0)}20%{transform:translate(-22px,14px)}40%{transform:translate(18px,-26px)}60%{transform:translate(-30px,-8px)}80%{transform:translate(26px,22px)}100%{transform:translate(0,0)}}"+
      "@keyframes poy-bar{0%{transform:scaleY(1)}100%{transform:scaleY(0)}}"+
      "@keyframes poy-flare{0%{opacity:0;transform:translateX(-18%) scaleX(.5)}25%{opacity:.9}100%{opacity:0;transform:translateX(18%) scaleX(1.1)}}"+
      "@media (prefers-reduced-motion:reduce){.poy-grain{animation:none}.poy-bar,.poy-flare{display:none}}";
    document.head.appendChild(st);
    [["poy-fx poy-vig"],["poy-fx poy-grain"],["poy-bar t"],["poy-bar b"],["poy-flare"]].forEach(function(c){var d=document.createElement("div");d.className=c[0];d.setAttribute("aria-hidden","true");b.appendChild(d);if(/bar|flare/.test(c[0])){d.addEventListener("animationend",function(){d.remove();});setTimeout(function(){d.remove();},2600);}});
    /* pages on the shared site stylesheet get the real night sky behind them */
    if(document.querySelector('link[href*="site.css"]')&&!b.hasAttribute("data-no-sky")){
      var sky=document.createElement("canvas");sky.setAttribute("aria-hidden","true");sky.style.cssText="position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
      var s2=document.createElement("style");s2.textContent="body{background:#020208!important}body::before{display:none!important}";document.head.appendChild(s2);b.insertBefore(sky,b.firstChild);
      var paint=function(){var d=Math.min(2,window.devicePixelRatio||1),W=window.innerWidth,H=window.innerHeight;sky.width=W*d;sky.height=H*d;var g=sky.getContext("2d");g.setTransform(d,0,0,d,0,0);space(g,W,H,0,{key:"site",quiet:true});var v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,"rgba(2,2,8,.25)");v.addColorStop(1,"rgba(2,2,8,.6)");g.fillStyle=v;g.fillRect(0,0,W,H);},to=0;
      paint();window.addEventListener("resize",function(){clearTimeout(to);to=setTimeout(paint,180);});
    }
  }
  window.PoyGrit={space:space,sun:sun,planet:planet,orbit:orbit,pirate:pirate,finish:finish,tone:tone};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",finish);else finish();
})();

/* vivid colour, the opening card and intro music: load the shared vivid layer once */
;(function(){if(window.PoyVivid||document.querySelector('script[data-vivid]'))return;var me=document.currentScript,s=document.createElement('script');s.src=(me&&me.src?me.src.replace(/[^\/]*$/,''):'assets/')+'vivid.js';s.setAttribute('data-vivid','1');document.head.appendChild(s);})();
