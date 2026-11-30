/* Crew accounts for The Pirates of Ybor: sign-in, saved doubloons and Blue Bucs, account deletion.
   © 2026 Adam Kornreich / R.A. Consulting ❤ Pops & Pippy
   Talks to the pirates-of-ybor Supabase project with the public (publishable) key only.
   Never put a secret or service key in this file: it is public. */
(function(){
  var CFG={url:"https://uizbohxmekiibbocxndo.supabase.co",key:"sb_publishable_E5BtuFsRHzQnTwiMzusbng_2qmJpiF-"};
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;}
  function getS(){try{return JSON.parse(ls("py_session")||"null");}catch(e){return null;}}
  function setS(s){ls("py_session",s?JSON.stringify(s):null);paintLink();}
  function api(path,method,body,token,extra){
    var h={"apikey":CFG.key,"Authorization":"Bearer "+(token||CFG.key),"Content-Type":"application/json"};
    if(extra)for(var k in extra)h[k]=extra[k];
    return fetch(CFG.url+path,{method:method||"GET",headers:h,body:body?JSON.stringify(body):undefined,keepalive:!!(extra&&extra._keep)})
      .then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null;}catch(e){}return {ok:r.ok,status:r.status,data:j};});});
  }
  function msgOf(r,fallback){var d=r&&r.data||{};return d.msg||d.error_description||d.message||fallback;}
  function keep(d){if(!d||!d.access_token)return null;
    var s={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Math.floor(Date.now()/1000)+(d.expires_in||3600),user:d.user?{id:d.user.id,email:d.user.email}:(getS()||{}).user};
    setS(s);return s;}
  /* A fresh access token, or null when signed out. */
  function token(){var s=getS();if(!s)return Promise.resolve(null);
    if(s.expires_at-Date.now()/1000>90)return Promise.resolve(s.access_token);
    return api("/auth/v1/token?grant_type=refresh_token","POST",{refresh_token:s.refresh_token}).then(function(r){
      if(r.ok&&r.data){return keep(r.data).access_token;}
      if(r.status===400||r.status===401){setS(null);}
      return null;}).catch(function(){return null;});}

  /* ---------- cloud save ---------- */
  var timer=null,busy=false;
  function state(){return window.PY&&window.PY._state?window.PY._state():null;}
  function push(keepalive){var s=getS(),st=state();if(!s||!st||!s.user)return Promise.resolve();
    return token().then(function(t){if(!t)return;
      return api("/rest/v1/saves?on_conflict=user_id","POST",{user_id:s.user.id,doubloons:st.d,owned:st.o,equip:st.e},t,
        {"Prefer":"resolution=merge-duplicates,return=minimal",_keep:keepalive});}).catch(function(){});}
  function pull(){var s=getS();if(!s||!s.user||!window.PY||!window.PY._load||busy)return Promise.resolve();busy=true;
    return token().then(function(t){if(!t)return;
      return api("/rest/v1/saves?select=doubloons,owned,equip,updated_at&user_id=eq."+s.user.id,"GET",null,t).then(function(r){
        if(!r.ok)return; /* table not ready or offline: keep playing on this device */
        var row=r.data&&r.data[0],st=state(),linked=ls("py_sync_uid")===s.user.id;
        if(!row){ls("py_sync_uid",s.user.id);return push();}
        if(!linked){ /* first time this device meets this account: bring the device's treasure aboard once */
          window.PY._load({d:Math.max(st.d,row.doubloons),o:(row.owned||[]).concat(st.o),e:Object.assign({},st.e,row.equip||{})});
          ls("py_sync_uid",s.user.id);return push();}
        var localTs=parseInt(ls("py_save_ts")||"0",10),cloudTs=Date.parse(row.updated_at)||0;
        if(cloudTs>localTs){window.PY._load({d:row.doubloons,o:row.owned||[],e:row.equip||{}});ls("py_save_ts",String(cloudTs));}
        else if(localTs>cloudTs+2000){return push();}
      });}).catch(function(){}).then(function(){busy=false;return wallet();});}
  /* Blue Bucs and paid skins are kept on the server. The browser can read its own wallet, never write it. */
  function tell(){try{document.dispatchEvent(new CustomEvent("py:account"));}catch(e){}}
  function wallet(){var s=getS();if(!s||!s.user||!window.PY||!window.PY._wallet){tell();return Promise.resolve();}
    return token().then(function(t){if(!t)return;
      return api("/rest/v1/wallets?select=bluebucs,paid_items&user_id=eq."+s.user.id,"GET",null,t).then(function(r){
        if(!r.ok)return;var w=r.data&&r.data[0];window.PY._wallet(w?w.bluebucs:0,w?w.paid_items:[]);
      }).then(function(){return api("/rest/v1/entitlements?select=expires_at&product_id=eq.poy_all_access_yearly&order=expires_at.desc&limit=1","GET",null,t);}).then(function(r){
        if(r&&r.ok&&window.PY._access){var e=r.data&&r.data[0];window.PY._access(e?e.expires_at:"");if(box&&getS()&&modal&&!modal.classList.contains("open"))render();}});}).catch(function(){}).then(tell);}
  function buy(item){return token().then(function(t){if(!t)return {ok:false,error:"not_signed_in"};
    return api("/rest/v1/rpc/buy_paid_item","POST",{p_item:item},t).then(function(r){var d=r.data||{ok:false,error:"server"};
      if(d.ok&&window.PY&&window.PY._wallet)window.PY._wallet(d.bluebucs,d.paid_items);else if(typeof d.bluebucs==="number"&&window.PY&&window.PY._wallet)window.PY._wallet(d.bluebucs,[]);
      return d;});}).catch(function(){return {ok:false,error:"offline"};});}
  function dirty(){if(!getS())return;clearTimeout(timer);timer=setTimeout(push,1500);}
  window.addEventListener("pagehide",function(){if(timer){clearTimeout(timer);timer=null;push(true);}});

  /* ---------- sign-in panel ---------- */
  var box=null,modal=null;
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function paintLink(){var a=document.getElementById("signinLink");if(a)a.textContent=getS()?"⚓ Account":"⚓ Sign in";}
  function say(t,bad){var el=box&&box.querySelector(".acct-msg");if(el){el.textContent=t||"";el.style.color=bad?"#ff8a7a":"var(--gold2,#f6d67a)";}}
  function head(t){return '<span class="close" id="signinClose">✕</span><h3>⚓ '+t+'</h3>';}
  var MSG='<p class="acct-msg" role="status" aria-live="polite" style="min-height:1.4em;margin:12px 0 0"></p>';
  var LINKBTN='style="background:none;border:0;color:var(--gold2,#f6d67a);text-decoration:underline;cursor:pointer;font:inherit;min-height:44px;padding:0 4px"';
  function wireClose(){var c=box.querySelector("#signinClose");if(c)c.addEventListener("click",function(){modal.classList.remove("open");});}
  function render(mode){if(!box)return;var s=getS();
    if(mode==="newpass"){
      box.innerHTML=head("Choose a new password")+'<form class="acct-form"><label for="acNew">New password (8 or more characters)</label><input id="acNew" type="password" minlength="8" autocomplete="new-password" required>'+
        '<p style="margin:14px 0 0"><button class="btn" type="submit">Save password</button></p></form>'+MSG;
      box.querySelector("form").addEventListener("submit",function(e){e.preventDefault();var p=box.querySelector("#acNew").value;say("Saving…");
        token().then(function(t){return api("/auth/v1/user","PUT",{password:p},t);}).then(function(r){if(r.ok){render();say("Password saved. You're signed in.");}else say(msgOf(r,"Couldn't save that password."),true);}).catch(function(){say("No connection. Try again.",true);});});
    }else if(s){
      box.innerHTML=head("Crew Account")+'<p>Signed in as <b>'+esc(s.user&&s.user.email||"crew member")+'</b>.</p>'+
        '<p style="color:var(--mute);font-size:.92rem">Your doubloons, Blue Bucs and skins are saved to your account and follow you to any phone or computer.</p>'+
        (window.PY&&window.PY.accessUntil&&window.PY.accessUntil()?'<p>👑 <b>All Access</b> is active until '+esc(new Date(window.PY.accessUntil()).toLocaleDateString())+'.</p>':'<p>👑 <a href="shop.html#access">Get All Access</a>: $1 for a year of members-only films.</p>')+
        '<p style="margin:14px 0 0;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="button" id="acOut">Sign out</button></p>'+
        '<p style="margin:18px 0 0"><button type="button" id="acDel" '+LINKBTN+'>Delete my account and data</button></p>'+
        '<div id="acDelBox" hidden style="border:1px solid #a33;border-radius:10px;padding:12px;margin-top:8px"><p style="margin:0 0 10px">This erases your account, scores and saved treasure for good. It can\'t be undone.</p>'+
        '<button class="btn" type="button" id="acDelYes" style="background:#8a2020;color:#fff">Yes, delete everything</button> <button type="button" id="acDelNo" '+LINKBTN+'>Keep my account</button></div>'+MSG;
      box.querySelector("#acOut").addEventListener("click",function(){say("Saving your treasure…");
        push().then(function(){return token();}).then(function(t){if(t)return api("/auth/v1/logout","POST",null,t).catch(function(){});})
          .then(function(){setS(null);ls("py_sync_uid",null);if(window.PY&&window.PY._load)window.PY._load({d:0,b:0,o:[],e:{}});if(window.PY&&window.PY._access)window.PY._access("");render();say("Signed out. Your treasure is safe in your account.");tell();});});
      box.querySelector("#acDel").addEventListener("click",function(){box.querySelector("#acDelBox").hidden=false;});
      box.querySelector("#acDelNo").addEventListener("click",function(){box.querySelector("#acDelBox").hidden=true;});
      box.querySelector("#acDelYes").addEventListener("click",function(){say("Deleting…");
        token().then(function(t){return api("/rest/v1/rpc/delete_my_account","POST",{},t);}).then(function(r){
          if(r.ok){setS(null);ls("py_sync_uid",null);if(window.PY&&window.PY._load)window.PY._load({d:0,b:0,o:[],e:{}});if(window.PY&&window.PY._access)window.PY._access("");render();say("Your account and data are deleted.");tell();}
          else say("We couldn't delete it automatically. Email adamlkornreich@gmail.com and we'll remove it within 30 days.",true);
        }).catch(function(){say("No connection. Try again.",true);});});
    }else{
      box.innerHTML=head("Crew Sign-in")+'<p>Every game is free without an account. Sign in to save your doubloons, Blue Bucs and skins across devices.</p>'+
        '<form class="acct-form"><label for="acEmail">Email</label><input id="acEmail" type="email" autocomplete="email" placeholder="you@example.com" required>'+
        '<label for="acPass">Password (8 or more characters)</label><input id="acPass" type="password" minlength="8" autocomplete="current-password" placeholder="••••••••" required>'+
        '<p style="margin:14px 0 0;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit" id="acIn">Sign in</button><button class="btn" type="button" id="acUp" style="background:transparent;color:var(--gold2,#f6d67a);border:1px solid var(--gold,#d9a944)">Create account</button></p></form>'+
        '<p style="margin:8px 0 0"><button type="button" id="acForgot" '+LINKBTN+'>Forgot password?</button></p>'+MSG+
        '<p style="color:var(--mute);font-size:.82rem;margin-top:10px">By creating an account you agree to the <a href="legal.html#terms">Terms</a> and <a href="legal.html#privacy">Privacy</a> notice. You must be 13 or older.</p>';
      var em=box.querySelector("#acEmail"),pw=box.querySelector("#acPass"),back=encodeURIComponent(location.origin+location.pathname);
      function ready(needPw){if(!em.value||em.validity.typeMismatch){say("Enter your email address.",true);em.focus();return false;}
        if(needPw&&pw.value.length<8){say("Passwords need 8 or more characters.",true);pw.focus();return false;}return true;}
      box.querySelector("form").addEventListener("submit",function(e){e.preventDefault();if(!ready(true))return;say("Signing in…");
        api("/auth/v1/token?grant_type=password","POST",{email:em.value.trim(),password:pw.value}).then(function(r){
          if(r.ok&&keep(r.data)){render();say("Welcome aboard. Loading your treasure…");pull().then(function(){say("Welcome aboard. Your treasure is loaded.");});}
          else say(/confirm/i.test(msgOf(r,""))?"Check your email and tap the confirmation link first.":"That email and password don't match. Try again or reset your password.",true);
        }).catch(function(){say("No connection. You can keep playing and sign in later.",true);});});
      box.querySelector("#acUp").addEventListener("click",function(){if(!ready(true))return;say("Creating your account…");
        api("/auth/v1/signup?redirect_to="+back,"POST",{email:em.value.trim(),password:pw.value}).then(function(r){
          if(r.ok&&r.data&&r.data.access_token&&keep(r.data)){render();say("Account created. You're signed in.");pull();}
          else if(r.ok)say("Almost there. Check your email and tap the link to confirm, then sign in.");
          else say(msgOf(r,"Couldn't create the account. Try again."),true);
        }).catch(function(){say("No connection. Try again.",true);});});
      box.querySelector("#acForgot").addEventListener("click",function(){if(!ready(false))return;say("Sending…");
        api("/auth/v1/recover?redirect_to="+back,"POST",{email:em.value.trim()}).then(function(){say("If that email has an account, a reset link is on its way.");}).catch(function(){say("No connection. Try again.",true);});});
    }
    wireClose();
  }
  /* Links from confirmation and password-reset emails land here with the session in the address. */
  function fromLink(){var h=location.hash||"";if(h.indexOf("access_token=")<0)return Promise.resolve(false);
    var p={};h.replace(/^#/,"").split("&").forEach(function(kv){var i=kv.indexOf("=");if(i>0)p[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1));});
    try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}
    return api("/auth/v1/user","GET",null,p.access_token).then(function(r){if(!r.ok)return false;
      keep({access_token:p.access_token,refresh_token:p.refresh_token,expires_in:parseInt(p.expires_in,10)||3600,user:r.data});
      if(modal){modal.classList.add("open");render(p.type==="recovery"?"newpass":undefined);if(p.type!=="recovery")say("Email confirmed. You're signed in.");}
      return true;}).catch(function(){return false;});}

  function init(){modal=document.getElementById("signinModal");box=modal&&modal.querySelector(".box");
    if(box)render();paintLink();tell();
    fromLink().then(function(){pull();});}
  window.PYAccount={dirty:dirty,signedIn:function(){return !!getS();},sync:pull,wallet:wallet,buy:buy,
    userId:function(){var s=getS();return s&&s.user?s.user.id:"";},open:function(){if(modal){modal.classList.add("open");render();}}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
