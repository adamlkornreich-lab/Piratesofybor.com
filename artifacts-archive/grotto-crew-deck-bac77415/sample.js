/* Sample crew and two sample weeks for Grotto Crew Deck. Every name here is made up: swap in the real roster
   from Team once the board is yours. Used for practice mode and for the "Load the sample" button.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy */
(function(root){
function addDays(iso,n){const d=new Date(Date.UTC(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10))+n*864e5);return d.toISOString().slice(0,10)}
function sample(monday){
 const staff={
  m1:{name:'Captain Reyes',role:'General Manager',dept:'mgr',manager:true,phone:'813-555-0101',certs:[{name:'Responsible Vendor',exp:addDays(monday,200)},{name:'Food Manager',exp:addDays(monday,410)}]},
  m2:{name:'Dana Whitlock',role:'Bar Manager',dept:'mgr',manager:true,phone:'813-555-0102',certs:[{name:'Responsible Vendor',exp:addDays(monday,21)}]},
  b1:{name:'Marisol Vega',role:'Bartender',dept:'foh',phone:'813-555-0111',certs:[{name:'Responsible Vendor',exp:addDays(monday,150)}]},
  b2:{name:'Theo Banks',role:'Bartender',dept:'foh',phone:'813-555-0112',certs:[{name:'Responsible Vendor',exp:addDays(monday,-6)}]},
  b3:{name:'Priya Nair',role:'Bartender',dept:'foh',phone:'813-555-0113',certs:[{name:'Responsible Vendor',exp:addDays(monday,300)}]},
  s1:{name:'Cole Ferrante',role:'Server',dept:'foh',phone:'813-555-0121',certs:[{name:'Responsible Vendor',exp:addDays(monday,90)}]},
  s2:{name:'Jules Okafor',role:'Server',dept:'foh',phone:'813-555-0122',certs:[{name:'Responsible Vendor',exp:addDays(monday,240)}]},
  s3:{name:'Nina Castillo',role:'Server',dept:'foh',phone:'813-555-0123',certs:[]},
  r1:{name:'Ari Levin',role:'Barback',dept:'foh',phone:'813-555-0131',certs:[]},
  h1:{name:'Lena Park',role:'Host',dept:'foh',phone:'813-555-0141',certs:[]},
  d1:{name:'Mike Dalton',role:'Door',dept:'foh',phone:'813-555-0151',certs:[{name:'Security License',exp:addDays(monday,120)}]},
  k1:{name:'Hector Ruiz',role:'Line Cook',dept:'boh',phone:'813-555-0161',certs:[{name:'Food Handler',exp:addDays(monday,45)}]},
  k2:{name:'Sam Whitaker',role:'Line Cook',dept:'boh',phone:'813-555-0162',certs:[{name:'Food Handler',exp:addDays(monday,330)}]}};
 const pay={m1:{wage:28},m2:{wage:24},b1:{wage:9},b2:{wage:9},b3:{wage:9},s1:{wage:7},s2:{wage:7},s3:{wage:7},r1:{wage:13},h1:{wage:14},d1:{wage:18},k1:{wage:19},k2:{wage:18}};
 /* [role, station, start, end, who by weekday Mon..Sun ('' = not scheduled, '?' = open shift)] */
 const plan=[
  ['Manager','Whole house','10:00','18:00',['m1','m1','m1','','m1','m2','m2']],
  ['Manager','Whole house','17:00','03:00',['m2','m2','','m2','m2','m1','']],
  ['Bartender','Main Bar','11:00','17:00',['b1','b3','b1','b3','b1','b2','b3']],
  ['Bartender','Main Bar','17:00','03:00',['b2','b2','b3','b1','b2','b1','b1']],
  ['Bartender','Plank Bar','18:00','02:00',['','','','b2','b3','b3','?']],
  ['Bartender','Courtyard Bar','19:00','02:00',['','','','','?','b2','b2']],
  ['Server','Floor','11:00','17:00',['s1','s2','s1','s3','s2','s3','s1']],
  ['Server','Floor','17:00','23:00',['s2','s3','s2','s1','s1','s1','s2']],
  ['Server','Patio','18:00','00:00',['','','','s2','s3','s2','s3']],
  ['Barback','Main Bar','18:00','03:00',['','','r1','r1','r1','r1','']],
  ['Host','Front Door','17:00','22:00',['','','','h1','h1','h1','h1']],
  ['Door','Front Door','20:00','03:00',['','','','d1','d1','d1','']],
  ['Line Cook','Kitchen','10:30','17:00',['k1','k1','k2','k1','k1','k2','k2']],
  ['Line Cook','Kitchen','16:30','23:30',['k2','k2','k1','k2','k2','k1','k1']]];
 const shifts={};let n=0;
 for(let w=0;w<2;w++)for(const[role,station,start,end,who]of plan)who.forEach((p,d)=>{if(!p)return;const id='s'+w+'_'+(++n);shifts[id]={date:addDays(monday,w*7+d),start,end,role,station,staff:p==='?'?null:p,note:'',pub:w===0,state:'set',req:null}});
 /* one shift already up for grabs, one with a note */
 const fri=Object.keys(shifts).find(k=>shifts[k].staff==='s3'&&shifts[k].station==='Patio');if(fri){shifts[fri].state='released';shifts[fri].note='Can anyone take this? Family in town.'}
 const sat=Object.keys(shifts).find(k=>shifts[k].staff==='b1'&&shifts[k].date===addDays(monday,5));if(sat)shifts[sat].note='Live music in the courtyard from 8. Expect a rush at the break.';
 const timeoff={t1:{staff:'s1',from:addDays(monday,9),to:addDays(monday,10),note:'Sister’s wedding',status:'pending',at:Date.parse(monday)+36e5},t2:{staff:'k1',from:addDays(monday,12),to:addDays(monday,12),note:'Doctor',status:'approved',at:Date.parse(monday)+72e5}};
 const avail={b1:{d:['any','any','any','any','any','pm','none']},s3:{d:['am','am','any','any','any','any','pm']},r1:{d:['none','none','pm','pm','pm','pm','none']}};
 const t0=Date.parse(monday)+15*36e5;
 const chat={c1:{ch:'all',from:'m1',text:'Schedule for this week is posted. Live music in the courtyard Thursday through Saturday.',at:t0,pin:true},
  c2:{ch:'all',from:'b2',text:'Main Bar is low on limes for tonight. Grabbing a case on my way in.',at:t0+5e6},c3:{ch:'all',from:'m2',text:'Thanks Theo. Receipt in the office folder please.',at:t0+52e5},
  c4:{ch:'foh',from:'s2',text:'Table 14 is a birthday at 7, party of 12. They asked for the courtyard.',at:t0+9e6},c5:{ch:'boh',from:'k1',text:'Fryer oil was changed this morning. Next change Friday.',at:t0+3e6},
  c6:{ch:'mgr',from:'m2',text:'Theo’s Responsible Vendor card expired. I told him to renew before Friday.',at:t0+7e6}};
 const tasks={};[['open','Cut limes, lemons and oranges for Main Bar'],['open','Stock Plank Bar and Courtyard Bar coolers'],['open','Count the drawers and log the bank'],['open','Check stage sound and courtyard string lights'],['open','Wipe menus and set the patio'],['open','Feed Pops and fill the water bowl'],
  ['close','Lock the liquor cages'],['close','Run the last glass rack and drain the wells'],['close','Sweep the courtyard and patio'],['close','Count drawers and drop the deposit'],['close','Kitchen: flat top off, walk-in latched'],['close','Set the alarm and lock the 7th Ave doors']].forEach((t,i)=>tasks['k'+(i+1)]={list:t[0],text:t[1],order:i});
 const log={l1:{date:monday,cat:'Events',text:'Jazz trio confirmed for Thursday courtyard, load-in at 6.',by:'m1',at:t0},l2:{date:monday,cat:'Maintenance',text:'Plank Bar ice well drains slowly. Plumber called, coming Wednesday morning.',by:'m2',at:t0+4e6},l3:{date:monday,cat:'86 list',text:'Out of grouper until Wednesday delivery.',by:'m2',at:t0+6e6}};
 const venue={main:{name:"Gaspar's Grotto",auto:false,target:24,forecast:[3800,4200,5200,7400,12800,15600,8200]}};
 return{staff,pay,shifts,timeoff,avail,chat,tasks,log,venue,punch:{},taskdone:{}}}
root.GROTTO_SAMPLE=sample;if(typeof module!=='undefined')module.exports=sample;
})(typeof globalThis!=='undefined'?globalThis:this);
