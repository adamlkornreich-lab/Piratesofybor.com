/* Downtown Tampa Bay, rebuilt on Ybor Cay as stylized replicas, plus billboards around the island.
   The district sits on its own brick plaza: a curved hall of justice, glass towers and the big flag, a visitors
   center with painted pitchers on the ledge, the golden crossed keys, a bulb-lit marquee, a kava corner with
   traffic lights and rental bikes, a riverwalk pavilion and a parking lot. Signs use the game's own names.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
import {THREE,Kit,clamp,lerp} from './util.js';
import * as T from './textures.js';
import {TOWN,heightAt,slopeAt} from './terrain.js';
import {boardTextures} from './boards.js';

const std=o=>new THREE.MeshStandardMaterial(o),bas=o=>new THREE.MeshBasicMaterial(o);
function cv(w,h,draw,rep=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return T.tex(c,{rep})}
function sign(text,{w=1024,h=160,fg='#fff',bg='#16181d',px=110,font='"Arial Narrow","Helvetica Neue",Arial,sans-serif',glow=null,border=null}={}){
 const t=cv(w,h,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}else x.clearRect(0,0,w,h);if(border){x.strokeStyle=border;x.lineWidth=10;x.strokeRect(5,5,w-10,h-10)}x.font=`900 ${px}px ${font}`;x.textAlign='center';x.textBaseline='middle';if(glow){x.shadowColor=glow;x.shadowBlur=28}x.fillStyle=fg;x.fillText(text,w/2,h/2+4,w-40)},false);
 return std({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.5,roughness:.6,transparent:!bg})}

/* ---------- where to build: the flattest open ground on the main island ---------- */
const PW=84,PD=60;
function findSite(ctx){const big=[...ctx.colliders.filter(c=>c.cx===undefined||c.r>1.6),...ctx.portals,...ctx.platforms];let best=null;
 const cen=c=>c.cx!==undefined?[c.cx,c.cz,c.r||0]:c.x0!==undefined?[(c.x0+c.x1)/2,(c.z0+c.z1)/2,Math.hypot(c.x1-c.x0,c.z1-c.z0)/2]:[c.x,c.z,c.r||4];
 for(let x=-250;x<=250;x+=10)for(let z=-190;z<=190;z+=10){
  if(x>TOWN.x0-56&&x<TOWN.x1+56&&z>TOWN.z0-44&&z<TOWN.z1+44)continue;
  let mn=1e9,mx=-1e9,ok=true;for(let i=-PW/2;i<=PW/2&&ok;i+=7)for(let j=-PD/2;j<=PD/2;j+=6){const h=heightAt(x+i,z+j);if(h<2.4){ok=false;break}mn=Math.min(mn,h);mx=Math.max(mx,h)}
  if(!ok||mx-mn>9)continue;
  let hit=0;for(const c of big){const[px,pz,r]=cen(c);if(Math.abs(px-x)<PW/2+r+6&&Math.abs(pz-z)<PD/2+r+6){hit++;if(hit>0)break}}if(hit)continue;
  let trees=0;for(const c of ctx.colliders)if(c.cx!==undefined&&c.r<=1.6&&Math.abs(c.cx-x)<PW/2&&Math.abs(c.cz-z)<PD/2)trees++;
  const score=(mx-mn)*3+trees*.6+Math.hypot(x-20,z-60)*.02;if(!best||score<best.score)best={x,z,mn,mx,score}}
 return best}

export function buildDowntown({root,ctx,glowsN}){
 const k=new Kit(),lit=[],anim={},cols=ctx.colliders,plats=ctx.platforms;
 /* materials */
 const brickM=std({map:cv(256,256,(x)=>{x.fillStyle='#6d3b2c';x.fillRect(0,0,256,256);for(let r=0;r<16;r++)for(let c=-1;c<5;c++){const v=120+Math.random()*50;x.fillStyle=`rgb(${v+30},${v*.52},${v*.36})`;x.fillRect(c*64+(r%2)*32+2,r*16+2,60,12)}}),roughness:.9}),
  concM=std({map:cv(256,256,(x)=>{x.fillStyle='#d6ccb8';x.fillRect(0,0,256,256);for(let i=0;i<900;i++){const v=190+Math.random()*40;x.fillStyle=`rgba(${v},${v-6},${v-20},.25)`;x.fillRect(Math.random()*256,Math.random()*256,3+Math.random()*9,2)}x.strokeStyle='rgba(120,110,95,.6)';x.lineWidth=2;x.strokeRect(1,1,254,254)}),roughness:.92}),
  glassTex=(lit)=>cv(256,256,(x)=>{x.fillStyle=lit?'#000':'#1d3550';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const on=Math.sin(i*12.9+j*78.2)*43758%1>.3;const fr=Math.abs(Math.sin(i*127.1+j*311.7)*43758.5)%1;x.fillStyle=lit?(fr>.66?(fr>.9?'#bfe6ff':'#ffd89a'):'#000'):(on?'#3f6f95':'#2a4c6c');x.fillRect(i*32+2,j*32+2,28,28)}if(!lit){x.strokeStyle='#0c1826';x.lineWidth=3;for(let i=0;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,256);x.moveTo(0,i);x.lineTo(256,i);x.stroke()}}}),
  glassM=std({map:glassTex(false),emissiveMap:glassTex(true),emissive:0xffffff,emissiveIntensity:0,metalness:.85,roughness:.16}),
  tileM=std({map:cv(128,128,(x)=>{x.fillStyle='#1d2f7a';x.fillRect(0,0,128,128);x.strokeStyle='#c8d2f2';x.lineWidth=2;for(let i=0;i<=128;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.moveTo(0,i);x.lineTo(128,i);x.stroke()}}),roughness:.35,metalness:.3}),
  ribM=std({map:cv(128,128,(x)=>{x.fillStyle='#e9e5dc';x.fillRect(0,0,128,128);for(let i=0;i<8;i++){x.fillStyle='#5d6470';x.fillRect(i*16+9,0,6,128)}}),roughness:.7}),
  charM=std({color:0x24262b,roughness:.7,metalness:.3}),granM=std({map:cv(128,128,(x)=>{x.fillStyle='#2b2d33';x.fillRect(0,0,128,128);for(let i=0;i<700;i++){const v=60+Math.random()*120;x.fillStyle=`rgba(${v},${v},${v+8},.5)`;x.fillRect(Math.random()*128,Math.random()*128,1.5,1.5)}}),roughness:.35,metalness:.4}),
  goldM=std({color:0xf7d300,roughness:.22,metalness:.25}),whiteM=std({color:0xf1eee6,roughness:.65}),steelM=std({color:0x3c4048,roughness:.5,metalness:.8}),blackM=std({color:0x0d0e11,roughness:.5}),
  asphaltM=std({color:0x2b2c30,roughness:.95}),lineM=std({color:0xeeeeea,roughness:.8}),greenM=std({color:0x2f8a44,roughness:.9}),patinaM=std({color:0x3f7f6a,roughness:.6,metalness:.5}),stuccoM=std({color:0x75706b,roughness:.9}),
  warmM=std({color:0x3a2a18,emissive:0xffb96a,emissiveIntensity:.9,roughness:.3}),violetM=std({color:0x1a1030,emissive:0x8a5cff,emissiveIntensity:1,roughness:.3}),tealM=std({color:0x0d2a2a,emissive:0x35e6d2,emissiveIntensity:1,roughness:.3}),limeM=std({color:0x7be01e,roughness:.5}),redCarM=std({color:0xb3261e,roughness:.4,metalness:.4}),woodM=std({color:0x7a5230,roughness:.85}),
  pitcherM=std({map:cv(128,128,(x)=>{x.fillStyle='#f4efe2';x.fillRect(0,0,128,128);const cs=['#1f55a8','#f2b21c','#c7362a','#2a8a55','#1f55a8'];cs.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,14+i*22,128,9);for(let j=0;j<8;j++){x.beginPath();x.arc(j*16+8,30+i*22,4,0,7);x.fill()}})}),roughness:.35}),
  usFlag=cv(512,270,(x)=>{for(let i=0;i<13;i++){x.fillStyle=i%2?'#f4f1ea':'#b22234';x.fillRect(0,i*270/13,512,270/13+1)}x.fillStyle='#2b3a78';x.fillRect(0,0,205,270*7/13);x.fillStyle='#fff';for(let r=0;r<9;r++){const n=r%2?5:6;for(let c=0;c<n;c++){x.beginPath();x.arc(17+c*34+(r%2?17:0),14+r*15.4,4.2,0,7);x.fill()}}},false);
 lit.push(glassM);

 const site=findSite(ctx);
 if(site){const cx=site.x,cz=site.z,top=site.mx+.25,thick=top-(site.mn-2.5);
  const W2L=(lx,lz)=>[cx+lx,cz+lz],at=(lx,lz,ry=0)=>k.place(cx+lx,top,cz+lz,ry),box=(lx,lz,w,d)=>cols.push({x0:cx+lx-w/2,x1:cx+lx+w/2,z0:cz+lz-d/2,z1:cz+lz+d/2}),circ=(lx,lz,r)=>cols.push({cx:cx+lx,cz:cz+lz,r});
  const glow=(lx,ly,lz,s,r,g,b,a=.8)=>glowsN.add(cx+lx,top+ly,cz+lz,s,r,g,b,a);
  const plane=(mat,w,h,x,y,z,ry=0)=>k.geo(mat,new THREE.PlaneGeometry(w,h),x,y,z,ry);
  /* the plaza and its steps */
  k.reset();k.box(brickM,cx,top-thick/2,cz,PW,thick,PD,0,0,0,.22);k.box(concM,cx,top+.02,cz,PW-6,.06,PD-6,0,0,0,.08);plats.push({x0:cx-PW/2,x1:cx+PW/2,z0:cz-PD/2,z1:cz+PD/2,y:top+.05});
  for(const[dx,dz,e]of[[0,1,PD/2],[0,-1,PD/2],[1,0,PW/2],[-1,0,PW/2]])for(let i=1;i<40;i++){const y=top-i*.42,d=e+(i-.5)*1.15,sx=cx+dx*d,sz=cz+dz*d,g=Math.min(heightAt(sx,sz),heightAt(sx+dz*9,sz+dx*9),heightAt(sx-dz*9,sz-dx*9));if(y<=g+.05)break;
   const w=dx?1.15:22,dd=dx?22:1.15,hh=y-(g-2);k.box(brickM,sx,y-hh/2,sz,w,hh,dd,0,0,0,.22);plats.push({x0:sx-w/2,x1:sx+w/2,z0:sz-dd/2,z1:sz+dd/2,y})}

  /* 1 · the curved Hall of Justice */
  {at(-8,-18);const R=16,base=5,fh=3.4,FL=5,pw=2*R*Math.tan(.0873)+.06;
   k.box(concM,0,(base+FL*fh+2)/2,-5,34,base+FL*fh+2,12,0,0,0,.12);for(const s of[-1,1])k.box(concM,s*20.5,14,-4,7,28,14,0,0,0,.12);
   for(let d=-70;d<=70;d+=10){const a=d*Math.PI/180,sx=Math.sin(a),sz=Math.cos(a);k.box(concM,sx*R,base+FL*fh/2,sz*R,pw,FL*fh,1.2,a,0,0,.12);k.box(concM,sx*(R+.35),base+FL*fh+.7,sz*(R+.35),pw+.1,1.4,1.3,a,0,0,.12);
    for(let f=0;f<FL;f++)k.box(glassM,sx*(R+.52),base+1.75+f*fh,sz*(R+.52),1.05,1.8,.25,a,0,0,.5);
    if(d%20===10||d===0)k.cyl(concM,[sx*(R-.2),0,sz*(R-.2)],[sx*(R-.2),base,sz*(R-.2)],.5,.5,10,false,.2);
    if(Math.abs(d)<=40)k.box(concM,sx*(R+1.3),base-.7,sz*(R+1.3),pw+.3,1.4,1,a,0,0,.12);k.box(glassM,sx*(R-3),base/2,sz*(R-3),pw*.82,base,.2,a,0,0,.4)}
   const sg=sign('HALL OF JUSTICE  ·  YBOR CAY CIRCUIT',{w:2048,h:128,fg:'#3a352b',bg:'#d6ccb8',px:84});lit.push(sg);plane(sg,21,1.25,0,base-.7,R+1.85);
   k.box(glassM,22.5+4.5,8,-2,9,2.6,3.4,0,0,0,.5);/* skybridge */
   for(const s of[-1,1]){k.cyl(steelM,[s*9,0,R+5],[s*9,12,R+5],.1,.07,6);const f=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.5),std({map:s<0?usFlag:T.flag(),side:THREE.DoubleSide,roughness:.9}));f.position.set(cx-8+s*9+1.35,top+11,cz-18+R+5);root.add(f)}
   k.box(concM,0,.7,R+6.5,1.3,1.4,1.3);k.cyl(patinaM,[0,1.4,R+6.5],[0,3.4,R+6.5],.42,.26,8);k.geo(patinaM,new THREE.SphereGeometry(.3,10,8),0,3.75,R+6.5);k.box(patinaM,.5,3.2,R+6.5,1,.14,.14,0,0,.5);
   box(-8,-22,48,14);circ(-8,-18,R+.8)}

  /* 2 · glass towers, the ribbed tower, the blue-tile block with a crane on top */
  {at(22,-21);k.box(glassM,0,23,0,14,46,14,0,0,0,.11);k.box(charM,0,46.4,0,14.6,.8,14.6);k.box(glassM,0,49,0,8,4.6,8,0,0,0,.11);box(22,-21,14,14);
   at(-37,-21);k.box(ribM,0,20,0,9,40,10,0,0,0,.22);k.box(charM,0,41,0,9.6,2,10.6);const cs=sign('YBOR CAY TOWER',{w:1024,h:128,fg:'#eaf6ff',bg:'#1b1e25',px:84});lit.push(cs);plane(cs,8.4,1.2,0,41,5.34);box(-37,-21,9,10);
   at(37,-21);k.box(tileM,0,12,0,10,24,12,0,0,0,.4);for(let f=0;f<6;f++)k.box(concM,0,3.5+f*3.6,6.03,7.6,1.3,.1,0,0,0,.12);
   for(let f=0;f<5;f++){k.box(whiteM,0,24.4+f*2.6,0,8,.35,9);for(const[a,b]of[[-3.5,-4],[3.5,-4],[-3.5,4],[3.5,4]])k.box(whiteM,a,25.6+f*2.6,b,.4,2.3,.4)}
   const cy=37.5;k.box(redCarM,2,cy+4,-2,.55,10,.55);k.box(redCarM,2+5,cy+8.6,-2,19,.5,.5);k.box(redCarM,2-1,cy+9.8,-2,.3,2.4,.3);k.box(charM,2-5.4,cy+8,-2,2,1.4,1.2);k.cyl(steelM,[2+12,cy+8.4,-2],[2+12,cy+3,-2],.04,.04,4);box(37,-21,10,12)}

  /* 3 · the big flag on the plaza */
  {at(14,-4);k.cyl(steelM,[0,0,0],[0,23,0],.2,.12,8);k.geo(goldM,new THREE.SphereGeometry(.3,10,8),0,23.2,0);k.box(brickM,0,.5,0,2.4,1,2.4,0,0,0,.22);
   const g=new THREE.PlaneGeometry(9.5,5.2,20,6),f=new THREE.Mesh(g,std({map:usFlag,side:THREE.DoubleSide,roughness:.85}));f.position.set(cx+14+4.85,top+20.2,cz-4);root.add(f);anim.flag={g,base:g.attributes.position.array.slice()};circ(14,-4,1.5)}

  /* 4 · visitors center with painted pitchers on the ledge */
  {at(34,3,-Math.PI/2);k.box(charM,0,3.6,-4,15,7.2,8);k.box(glassM,0,13.2,-4,15,12,8,0,0,0,.11);k.box(charM,0,7.3,.4,15.4,.3,1.2);
   k.box(warmM,0,2.1,.06,5.6,4.2,.12);k.box(steelM,0,2.1,.14,.12,4.2,.06);for(const s of[-1,1]){k.box(warmM,s*5.2,2.2,.06,2.8,3.8,.12);k.cyl(steelM,[s*.32,1.4,.24],[s*.32,3,.24],.035,.035,5)}
   const vs=sign('YBOR CAY VISITORS CENTER',{w:2048,h:256,fg:'#f2efe6',bg:'#24262b',px:150});lit.push(vs);plane(vs,13,1.6,0,5.7,.07);
   const jug=new THREE.LatheGeometry([[0,0],[.34,0],[.5,.3],[.52,.6],[.36,.95],[.24,1.1],[.3,1.3],[.34,1.36]].map(p=>new THREE.Vector2(p[0],p[1])),14);for(const x of[-5.4,-1.8,1.8,5.4]){k.geo(pitcherM,jug,x,7.45,.5);k.geo(pitcherM,new THREE.TorusGeometry(.26,.05,5,10,Math.PI),x+.42,8.2,.5,0,1,0,-Math.PI/2)}
   k.box(woodM,5.6,.45,1.4,1.3,.9,.9);k.geo(woodM,new THREE.CylinderGeometry(.45,.45,1.3,10,1,false,0,Math.PI),5.6,.9,1.4,0,1,0,Math.PI/2);for(const s of[-.45,.45])k.box(goldM,5.6+s,.62,1.4,.1,1.3,.94);
   k.cyl(whiteM,[-5.6,0,1.6],[-5.6,2,1.6],.05,.05,5);k.box(whiteM,-5.6,1.5,1.6,.7,1.4,.7);box(38,3,8,15);glow(31,3,3,12,1,.75,.4,.6)}

  /* 5 · the golden crossed keys */
  {at(0,8);k.box(brickM,0,.6,0,8,1.2,4.4,0,0,0,.22);k.box(blackM,0,1.65,.5,3.6,.9,1.7);const ks=sign('YBOR CAY',{w:512,h:128,fg:'#f7d300',bg:'#0d0e11',px:92,font:'Georgia,serif'});lit.push(ks);plane(ks,3.3,.8,0,1.65,1.37);
   const C=[0,5.2],L=8.4;for(const s of[-1,1]){const a=s*.82,ux=-Math.sin(a),uy=Math.cos(a);k.box(goldM,C[0],C[1],0,.85,L,.9,0,0,a);
    k.geo(goldM,new THREE.TorusGeometry(1.15,.5,10,24),C[0]+ux*(L/2+1),C[1]+uy*(L/2+1),0);
    const bx=C[0]-ux*(L/2-.4),by=C[1]-uy*(L/2-.4),px=uy*s,py=-ux*s;k.box(goldM,bx+px*.95,by+py*.95,0,1.5,1.1,.9,0,0,a);k.box(goldM,bx+ux*1.5+px*.95,by+uy*1.5+py*.95,0,1.5,.8,.9,0,0,a)}
   k.box(woodM,0,1.55,1.75,1.5,.7,.9);for(const s of[-.5,.5])k.box(goldM,s,1.55,1.75,.1,.74,.94);circ(0,8,4.2);glow(0,5,10,16,1,.85,.2,.45)}

  /* 6 · the bulb-lit marquee */
  {const mx=-37,mz=7;at(mx,mz,Math.PI/2);for(const s of[-1,1])k.box(granM,s*5,4.5,0,2.4,9,5,0,0,0,.3);k.box(granM,0,10.4,0,12.4,2.8,5,0,0,0,.3);k.box(granM,0,4.5,-2.3,12.4,9,.6,0,0,0,.3);k.box(blackM,0,2.6,-1.9,7.4,5.2,.2);k.box(glassM,-1.4,2.3,-1.75,3.4,4.4,.1,0,0,0,.3);
   const ns=sign('633',{w:256,h:128,fg:'#c9ccd2',bg:null,px:100});plane(ns,1.7,.85,-5,3.6,2.52);
   k.box(whiteM,0,9.1,5.6,13.4,.4,6.4);for(const s of[-1,1])k.box(whiteM,s*3.3,10.5,5.6,7.2,.3,6.4,0,0,s*-.36);k.box(whiteM,0,11.6,8.6,.8,3.4,.5);for(let i=0;i<9;i++){const a=-1.2+i*.3;k.box(whiteM,5.2+Math.sin(a)*1.1,10.6+Math.cos(a)*1.1,8.8,.14,1.5,.12,0,0,-a)}
   const pts=[];for(let i=0;i<13;i++)for(let j=0;j<6;j++)pts.push([-6+i,8.82,3+j]);for(let i=0;i<27;i++)pts.push([-6.5+i*.5,8.55-(i%2)*.35,8.85]);for(let i=0;i<10;i++)for(const s of[-1,1])pts.push([s*(.4+i*.65),11.75-i*.245,8.85]);for(let i=0;i<9;i++){const a=-1.2+i*.3;pts.push([5.2+Math.sin(a)*1.9,10.6+Math.cos(a)*1.9,8.9])}
   const bg=new THREE.SphereGeometry(.13,6,5),o=new THREE.Object3D();anim.bulbs=[0,1].map(q=>{const sel=pts.filter((_,i)=>i%2===q),m=new THREE.InstancedMesh(bg,bas({color:0xfff3c8}),sel.length);sel.forEach((p,i)=>{o.position.set(cx+mx+p[2],top+p[1],cz+mz-p[0]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;root.add(m);return m});
   box(mx-1,mz,7,13);glow(mx+6,8,mz,16,1,.92,.6,.7);glow(mx+8,9,mz-4,9,1,.95,.7,.5);glow(mx+8,9,mz+4,9,1,.95,.7,.5)}

  /* 7 · the kava corner, with traffic lights, rental bikes and a turn sign */
  {at(-27,20,Math.PI);k.box(stuccoM,0,3.6,-4.6,22,7.2,9);k.box(charM,0,4.25,.25,22.2,.5,.8);for(let i=-4;i<=4;i++){k.box(i<-1?violetM:i<2?tealM:warmM,i*2.35,2,.05,2,3.4,.1);k.box(glassM,i*2.35,5.9,.03,1.7,1.5,.1,0,0,0,.5)}
   const S=(t,o,w,h,x,y)=>{const m=sign(t,o);lit.push(m);plane(m,w,h,x,y,.32)};S('KAVA BAR',{w:512,h:128,fg:'#baf7ef',bg:'#0f1416',px:92,glow:'#35e6d2',border:'#35e6d2'},3.4,.85,-6.4,4.3);S('OPEN MIC',{w:256,h:256,fg:'#111',bg:'#f2efe6',px:84},.9,.9,-9.6,2.2);
   S('BAY REALTY',{w:512,h:128,fg:'#ff4a3a',bg:'#0f1220',px:86,glow:'#ff4a3a'},3,.75,1.2,4.3);S('SUBS & SANDWICHES',{w:1024,h:128,fg:'#fff',bg:'#0d0e11',px:84},4,.5,6.6,4.3);const n5=sign('514',{w:256,h:128,fg:'#fff',bg:null,px:104,glow:'#bfe8ff'});lit.push(n5);plane(n5,2.2,1.1,-8.8,6,.32);
   for(let b=0;b<3;b++){const bx=4+b*.8;for(const z of[1.9,2.9]){k.geo(limeM,new THREE.TorusGeometry(.33,.06,6,14),bx,.36,z,Math.PI/2)}k.box(limeM,bx,.62,2.4,.08,.1,1);k.box(limeM,bx,.86,2.1,.08,.5,.08);k.box(blackM,bx,1.1,2.1,.3,.06,.2);k.box(limeM,bx,.9,2.9,.08,.6,.08);k.box(blackM,bx,1.2,2.9,.5,.05,.05)}
   const ts=cv(128,160,(x)=>{x.fillStyle='#f4f1ea';x.fillRect(0,0,128,160);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(4,4,120,152);x.lineWidth=12;x.beginPath();x.moveTo(84,96);x.lineTo(84,56);x.lineTo(44,56);x.stroke();x.beginPath();x.moveTo(52,36);x.lineTo(26,56);x.lineTo(52,76);x.fillStyle='#111';x.fill();x.font='900 30px Arial';x.textAlign='center';x.fillText('ONLY',64,138)},false);plane(std({map:ts,roughness:.8}),.8,1,1.6,.6,2.6);k.box(steelM,1.6,.5,2.5,.7,1,.06,0,-.2);
   for(const x of[-10.4,-7.8,3]){k.cyl(std({color:0x2a6f9a,roughness:.5}),[x,0,.9],[x,.6,.9],.3,.4,10);k.geo(greenM,new THREE.SphereGeometry(.5,8,6),x,1,.9)}box(-27,24.6,22,9);glow(-21,3,18.5,10,.3,.9,.85,.6);glow(-30,3,18.5,10,.6,.4,1,.6)}
  {const lampG=new THREE.SphereGeometry(.2,8,6),L={r:bas({color:0xff3b30}),y:bas({color:0xffc400}),g:bas({color:0x2fe06a})};anim.traffic=L;
   for(const[lx,lz,dir]of[[-14,12,1],[22,11,-1]]){at(lx,lz);k.cyl(steelM,[0,0,0],[0,7.2,0],.16,.12,8);k.box(steelM,dir*3.4,6.9,0,7,.2,.2);
    for(const off of[2.6,5.6]){k.box(blackM,dir*off,6.3,0,2.1,.75,.5);k.box(goldM,dir*off,6.3,-.02,2.3,.95,.42);['r','y','g'].forEach((c,i)=>{const m=new THREE.Mesh(lampG,L[c]);m.position.set(cx+lx+dir*off+(i-1)*.62,top+6.3,cz+lz+.3);root.add(m)})}circ(lx,lz,.5)}}

  /* 8 · riverwalk pavilion: white branching canopy lit green from below */
  {at(-5,23);const pv=std({color:0xf4f6ee,roughness:.5,emissive:0x9bd63a,emissiveIntensity:.25});lit.push(pv);const V=(x,y,z)=>new THREE.Vector3(x,y,z);
   for(let i=0;i<5;i++){const a=i/5*6.283+.3,bx=Math.cos(a)*3.2,bz=Math.sin(a)*2.4;for(let j=-1;j<=1;j++){const b=a+j*.62,tx=Math.cos(b)*5.4,tz=Math.sin(b)*4;k.geo(pv,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(bx,0,bz),V(bx*1.02,2.2,bz*1.02),V((bx+tx)/2,4.2,(bz+tz)/2),V(tx,5.4,tz)]),10,.2,6))}
    const lp=new THREE.TorusGeometry(1.9,.2,6,18);k.geo(pv,lp,Math.cos(a)*3.9,5.5,Math.sin(a)*2.9,-a,1,Math.PI/2.2);circ(-5+bx,23+bz,.35);glow(-5+bx,1.2,23+bz,7,.65,1,.3,.7)}
   const rg=new THREE.TorusGeometry(1,.04,6,40);k.geo(pv,rg,0,5.6,0,0,[5.6,4.2,1],Math.PI/2);for(let x=-10;x<=11;x+=1.5)k.cyl(steelM,[x,0,6.4],[x,1.05,6.4],.04,.04,4);k.box(steelM,.5,1.05,6.4,21.5,.07,.07)}

  /* 9 · the parking lot */
  {at(23,22);k.box(asphaltM,0,.07,0,34,.14,14);for(let i=0;i<11;i++){k.box(lineM,-15+i*3,.15,-3.4,.14,.02,5.4);k.box(whiteM,-13.5+i*3,.26,-5.6,1.9,.22,.3)}
   const ps=sign('PUBLIC PARKING',{w:512,h:128,fg:'#fff',bg:'#2d6fb5',px:70});lit.push(ps);k.cyl(steelM,[-15.6,0,-6.4],[-15.6,3,-6.4],.08,.08,6);plane(ps,3,.75,-15.6,3.2,-6.3);
   const paint=[0xc9ccd2,0xf2f2ee,0xf2f2ee,0x6a6f78,0x16181c,0xb3261e,0xdfe2e6],car=(lx,lz,ry,col,van)=>{k.place(cx+23+lx,top+.14,cz+22+lz,ry);const m=std({color:col,roughness:.35,metalness:.55}),L=van?5.2:4.4,Hh=van?1.7:.72,Wd=van?2:1.8;
    k.box(m,0,.42+Hh/2,0,Wd,Hh,L);if(!van){k.box(blackM,0,1.36,-.2,Wd-.24,.56,2.3);k.box(m,0,1.66,-.2,Wd-.3,.06,2)}else{k.box(blackM,0,1.55,L/2-.5,Wd-.2,.7,.1);k.box(redCarM,Wd/2+.01,1.1,0,.02,.18,L*.7)}
    for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])k.cyl(blackM,[a*(Wd/2-.1),.34,b*L*.31],[a*(Wd/2+.06),.34,b*L*.31],.34,.34,10);k.box(warmM,0,.7,L/2+.01,Wd-.5,.14,.04);k.box(redCarM,0,.78,-L/2-.01,Wd-.4,.14,.04);cols.push({cx:cx+23+lx,cz:cz+22+lz,r:van?2.5:2.1})};
   [[-12,-3.2,0],[-9,-3.2,Math.PI],[-3,-3.2,0],[3,-3.2,0],[9,-3,Math.PI],[12,-3.2,0]].forEach((c,i)=>car(c[0],c[1],c[2],paint[i]));car(-6,3.4,Math.PI/2+.02,paint[6],true);car(6,3.6,-Math.PI/2,paint[0]);
   k.reset()}
  /* planters and street lamps */
  for(const[lx,lz]of[[8,-8],[-22,2],[22,4],[-8,14]]){at(lx,lz);k.box(brickM,0,.45,0,3,.9,3,0,0,0,.22);k.geo(greenM,new THREE.SphereGeometry(1.25,9,7),0,1.5,0,0,[1,.75,1]);circ(lx,lz,1.9)}
  for(const[lx,lz]of[[-24,-6],[4,-12],[24,2],[-12,16],[12,14],[-30,16]]){at(lx,lz);k.cyl(steelM,[0,0,0],[0,5,0],.09,.07,6);k.geo(whiteM,new THREE.SphereGeometry(.3,8,6),0,5.2,0);glow(lx,5.2,lz,7,1,.9,.7,.7);ctx.lamps.push([cx+lx,top+5.2,cz+lz])}
  k.reset();window.__downtown={x:cx,z:cz,y:top,name:'Downtown Tampa Bay'}}

 /* ---------- billboards around the island ---------- */
 const boards=boardTextures('../assets/'),bmats=boards.map(t=>std({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.3,roughness:.7}));anim.boards=bmats;
 const dt=window.__downtown,placed=[];
 for(let i=0;i<boards.length;i++){const a=i/boards.length*6.283+.35;let spot=null;
  for(let r=0;r<90&&!spot;r+=6)for(let q=0;q<10;q++){const b=q/10*6.283,x=Math.cos(a)*165+Math.cos(b)*r,z=20+Math.sin(a)*120+Math.sin(b)*r,h=heightAt(x,z);if(h<2.8||slopeAt(x,z)>.45)continue;if(x>TOWN.x0-16&&x<TOWN.x1+16&&z>TOWN.z0-16&&z<TOWN.z1+16)continue;if(dt&&Math.abs(x-dt.x)<PW/2+12&&Math.abs(z-dt.z)<PD/2+12)continue;
   if(ctx.colliders.some(c=>c.cx!==undefined?(c.r>1.6&&Math.hypot(c.cx-x,c.cz-z)<c.r+9):(x>c.x0-9&&x<c.x1+9&&z>c.z0-9&&z<c.z1+9)))continue;if(ctx.platforms.some(p=>x>p.x0-8&&x<p.x1+8&&z>p.z0-8&&z<p.z1+8))continue;if(placed.some(p=>Math.hypot(p[0]-x,p[1]-z)<40))continue;spot=[x,z,h];break}
  if(!spot)continue;placed.push(spot);const[x,z,h]=spot,ry=Math.atan2(22-x,60-z);k.place(x,h-.4,z,ry);
  for(const s of[-1,1]){k.cyl(steelM,[s*4.2,0,0],[s*4.2,8,0],.3,.24,8);cols.push({cx:x+Math.cos(ry)*s*4.2,cz:z-Math.sin(ry)*s*4.2,r:.6})}k.box(steelM,0,11.2,0,14.6,6.9,.5);k.box(steelM,0,7.6,.9,14.6,.12,1.4);
  k.geo(bmats[i],new THREE.PlaneGeometry(14,6.4),0,11.2,.27);k.geo(bmats[(i+3)%bmats.length],new THREE.PlaneGeometry(14,6.4),0,11.2,-.27,Math.PI);
  for(const lx of[-5,0,5]){k.box(steelM,lx,14.9,1,.1,.1,1.6);glowsN.add(x+Math.sin(ry)*1.8+Math.cos(ry)*lx,h+14.4,z+Math.cos(ry)*1.8-Math.sin(ry)*lx,5,1,.95,.8,.6)}}
 k.reset();k.build(root,{cast:true,receive:true});

 return{site:window.__downtown||null,boards:placed.length,
  update(t,night=0){const n=clamp(+night||0);for(const m of lit)m.emissiveIntensity=m===glassM?n*.85:lerp(.35,1.25,n);for(const m of anim.boards)m.emissiveIntensity=lerp(.22,.95,n);
   if(anim.flag){const p=anim.flag.g.attributes.position,b=anim.flag.base;for(let i=0;i<p.count;i++){const x=b[i*3]+4.75,w=x/9.5;p.setZ(i,Math.sin(x*.85-t*5.2)*.5*w+Math.sin(x*.4-t*3)*.3*w);p.setY(i,b[i*3+1]+Math.sin(x*.6-t*4)*.16*w)}p.needsUpdate=true}
   if(anim.bulbs){const s=Math.sin(t*5);anim.bulbs[0].material.color.setScalar(.72+.28*s);anim.bulbs[1].material.color.setScalar(.72-.28*s)}
   if(anim.traffic){const c=t%12,L=anim.traffic;L.g.color.setHex(c<5?0x2fe06a:0x0c3018);L.y.color.setHex(c>=5&&c<6.5?0xffc400:0x3a2e08);L.r.color.setHex(c>=6.5?0xff3b30:0x3a0e0c)}}}}
