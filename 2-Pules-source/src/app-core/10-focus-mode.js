/* @file 10-focus-mode.js — Home: focus mode and break cycles */
/* =========================================================
   FOCUS MODE — configurable focus and break cycles
========================================================= */
const FOCUS_SETTINGS_KEY = 'verdantFocusSettingsV1';
const focusDefaults = {hours:8, breakMinutes:5, sound:'on', notification:'on'};
function readFocusSettings(){
  try { return {...focusDefaults, ...(JSON.parse(localStorage.getItem(FOCUS_SETTINGS_KEY)||'{}'))}; }
  catch(e){ return {...focusDefaults}; }
}
let focusSettings = readFocusSettings();
let focusMode = 'focus';
let focusTotal = Math.round(Number(focusSettings.hours)*3600);
let focusSecondsLeft = focusTotal;
let focusTimer = null;
let focusRunning = false;
const FOCUS_RING_CIRC = 289;
/* Focus Mode details window (work hours, breaks, overtime) */
(function(){
  var KEY='pulseFocusLogV1';
  var log={};
  try{ log=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ log={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(log)); }catch(e){} }
  function entry(k){ return log[k]||(log[k]={w:0,b:0,n:0}); }
  var prevMode=focusMode;
  setInterval(function(){
    var changed=false, e=null;
    if(focusMode==='break'&&prevMode!=='break'){ e=entry(dateKey(new Date())); e.n++; changed=true; }
    prevMode=focusMode;
    if(focusRunning){ e=e||entry(dateKey(new Date())); if(focusMode==='focus') e.w++; else e.b++; changed=true; }
    if(changed) save();
  },1000);

  function fmt(sec){
    sec=Math.max(0,Math.round(sec));
    var h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60);
    return h?(h+'h '+String(m).padStart(2,'0')+'m'):(m+'m');
  }
  function who(){ var u=''; try{ u=(localStorage.getItem('pules.currentUser')||'').toLowerCase(); }catch(e){} return u; }
  function matched(){ var u=who(); return employees.find(function(x){ return (x.email||'').toLowerCase()===u; }); }
  function me(){
    var m=matched(); if(m) return m;
    var b=employees[0];
    return {id:'me:'+who(), shiftStart:b.shiftStart, shiftEnd:b.shiftEnd};
  }
  var sample={};
  function day(k,isToday,emp){
    var L=log[k]||{w:0,b:0,n:0}, target=Math.round(Number(focusSettings.hours)*3600);
    if(L.w>0||isToday) return {w:L.w,b:L.b,n:L.n,o:Math.max(0,L.w-target)};
    if(dayState(parseKey(k)).type!=='workday') return {w:0,b:0,n:0,o:0};
    var nodes=generateDayEvents(emp,k);
    if(!nodes.length) return {w:0,b:0,n:0,o:0};
    var bs=nodes.find(function(n){return n.label==='Break started';});
    var be=nodes.find(function(n){return n.label==='Break ended';});
    var co=nodes.find(function(n){return n.type==='checkout';});
    var ot=nodes.find(function(n){return n.type==='overtime';});
    sample[k]=1;
    var o=co?Math.max(0,co.time-(ot?ot.time:emp.shiftEnd)):0;
    return {w:Math.round(hoursWorkedForDay(emp,k)*3600), b:(bs&&be)?(be.time-bs.time)*60:0, n:bs?1:0, o:o*60};
  }
  function total(from,to){
    var t={w:0,b:0,n:0,o:0}, emp=me(), tk=dateKey(new Date());
    for(var d=new Date(from); d<=to; d=addDays(d,1)){
      var k=dateKey(d), r=day(k,k===tk,emp);
      t.w+=r.w; t.b+=r.b; t.n+=r.n; t.o+=r.o;
    }
    return t;
  }
  function row(a,b){
    return '<div class="hc-row" style="cursor:default"><div class="hc-main"><strong>'+a+'</strong></div><span class="hc-pct">'+b+'</span></div>';
  }
  function bar(label,sec,max){
    var p=max?Math.min(100,Math.round(sec/max*100)):0;
    return '<div style="display:flex;align-items:center;gap:10px;margin:7px 0"><span style="width:34px;font-size:12px;opacity:.75">'+label+'</span>'
      +'<div style="flex:1;height:9px;border-radius:6px;background:rgba(120,120,100,.16);overflow:hidden"><i style="display:block;height:100%;width:'+p+'%;border-radius:6px;background:linear-gradient(90deg,#8aa06f,#5f7a4d)"></i></div>'
      +'<span style="width:64px;text-align:right;font-size:12px;font-variant-numeric:tabular-nums">'+(sec?fmt(sec):'-')+'</span></div>';
  }
  function openDetails(){
    if(typeof window.__hcDialog!=='function') return;
    var now=new Date(), tk=dateKey(now), emp=me(), target=Math.round(Number(focusSettings.hours)*3600);
    sample={};
    var wk=addDays(now,-now.getDay());
    var P=[
      ['Today',total(now,now)],
      ['This week',total(wk,now)],
      ['This month',total(new Date(now.getFullYear(),now.getMonth(),1),now)]
    ];
    var html='<div class="hc-hero"><div class="hc-big">'+fmt(P[0][1].w)+'<small>worked today · target '+fmt(target)+(focusRunning&&focusMode==='focus'?' · timer running':'')+'</small></div></div>';
    P.forEach(function(p){
      var t=p[1];
      html+='<div class="hc-sec">'+p[0]+'</div>'
        +row('Work hours',fmt(t.w))
        +row('Breaks taken',t.n+(t.b?' · '+fmt(t.b):''))
        +row('Overtime',fmt(t.o));
    });
    var days=[], mx=target;
    for(var i=0;i<5;i++){
      var d=addDays(wk,i), k=dateKey(d), r=(d>now&&k!==tk)?{w:0}:day(k,k===tk,emp);
      days.push([d.toLocaleDateString('en-US',{weekday:'short'}),r.w]); if(r.w>mx) mx=r.w;
    }
    html+='<div class="hc-sec">This week by day</div>';
    days.forEach(function(x){ html+=bar(x[0],x[1],mx); });
    var n=Object.keys(sample).length;
    html+='<div class="hc-empty">Today comes from your Focus Mode timer. '
      +(n?(matched()?'Earlier days come from your attendance record.':'Earlier days ('+n+' this month) are sample attendance until your own Focus sessions build up.'):'Your own Focus sessions are counted here as you use the timer.')
      +' Overtime is time worked beyond the daily target or past shift end.</div>';
    window.__hcDialog('Focus Mode details',now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),html);
  }
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#focusDetailsBtn'):null;
    if(!t) return;
    e.stopPropagation(); e.preventDefault();
    try{ openDetails(); }catch(err){ console.error('Focus details failed',err); }
  },true);
})();

function formatMMSS(s){
  const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60;
  return h>0 ? String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0') : String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');
}
function formatFocusHours(seconds){ return (Math.max(0,seconds)/3600).toFixed(2); }
function formatFocusClock(seconds){ const t=Math.max(0,Math.round(seconds)), h=Math.floor(t/3600), m=Math.floor((t%3600)/60), sec=t%60; return String(h).padStart(2,'0')+'.'+String(m).padStart(2,'0'); }
function focusTimerLabel(seconds,mode){ return mode==='focus' ? formatFocusClock(seconds) : formatMMSS(seconds); }
function renderFocusClock(){ const el=document.getElementById('focusClock'); if(el) el.textContent=realToday.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); }
renderFocusClock();
function updateFocusDisplay(){
  const count=document.getElementById('focusCountdown'); if(count){ count.textContent=focusTimerLabel(focusSecondsLeft,focusMode); if(focusMode==='focus') count.style.setProperty('font-size','40px','important'); else count.style.removeProperty('font-size'); }
  const sub=document.querySelector('.focus-ring-sub'); if(sub) sub.textContent='/ '+focusTimerLabel(focusTotal,focusMode);
  const progress=Math.max(0,Math.min(1,1-focusSecondsLeft/focusTotal));
  const arc=document.getElementById('focusRingProgress'); if(arc) arc.style.strokeDashoffset=FOCUS_RING_CIRC*(1-progress);
  const dot=document.getElementById('focusRingDot'); if(dot) dot.setAttribute('transform',`rotate(${progress*360} 55 55)`);
  const btn=document.getElementById('focusStartBtn'); if(btn) btn.textContent=focusRunning?'⏸ Pause':'▶ Start';
  const title=document.querySelector('.focus-card .card-eyebrow'); if(title) title.innerHTML='<span class="focus-icon" aria-hidden="true">🌸</span> '+(focusMode==='focus'?'Focus Mode':'Break Time');
  const breakLink=document.getElementById('focusBreakLink'); if(breakLink) breakLink.textContent=focusMode==='focus'?'＋  Take a break':'↻  Back to focus';
}
function focusBeep(){
  if(focusSettings.sound!=='on') return;
  try { const C=window.AudioContext||window.webkitAudioContext; if(!C) return; const ctx=new C(); [0,0.22,0.44].forEach((delay,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=i===1?880:660;gain.gain.setValueAtTime(.0001,ctx.currentTime+delay);gain.gain.exponentialRampToValueAtTime(.16,ctx.currentTime+delay+.02);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+delay+.18);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+.2);}); setTimeout(()=>ctx.close(),1200); } catch(e){}
}
function focusAlert(title,message){
  if(typeof window.showUrgentToast==='function') window.showUrgentToast(message);
  focusBeep();
  if(focusSettings.notification==='on' && 'Notification' in window){
    if(Notification.permission==='granted') new Notification(title,{body:message,icon:'🌸'});
    else if(Notification.permission==='default') Notification.requestPermission().then(permission=>{if(permission==='granted') new Notification(title,{body:message});}).catch(()=>{});
  }
}
function beginFocusMode(mode){
  clearInterval(focusTimer); focusRunning=false; focusMode=mode;
  focusTotal=mode==='focus'?Math.max(60,Math.round(Number(focusSettings.hours)*3600)):Math.max(60,Math.round(Number(focusSettings.breakMinutes)*60));
  focusSecondsLeft=focusTotal; updateFocusDisplay();
}
function finishFocusCycle(){
  clearInterval(focusTimer); focusRunning=false;
  if(focusMode==='focus'){ focusAlert('Focus session complete','🌸 Focus session complete! Time for your break.'); beginFocusMode('break'); }
  else { focusAlert('Break finished','✨ Break finished! You are ready to focus again.'); beginFocusMode('focus'); }
}
function tickFocus(){ if(focusSecondsLeft<=1){focusSecondsLeft=0;updateFocusDisplay();finishFocusCycle();return;} focusSecondsLeft--;updateFocusDisplay(); }
document.getElementById('focusStartBtn').addEventListener('click',()=>{
  if(focusRunning){clearInterval(focusTimer);focusTimer=null;focusRunning=false;updateFocusDisplay();}
  else {focusRunning=true;updateFocusDisplay();focusTimer=setInterval(tickFocus,1000);}
});
document.getElementById('focusBreakLink').addEventListener('click',()=>{
  if(focusMode==='focus'){beginFocusMode('break');if(typeof window.showUrgentToast==='function') window.showUrgentToast('Break mode started. Take a moment to recharge.');}
  else {beginFocusMode('focus');if(typeof window.showUrgentToast==='function') window.showUrgentToast('Back to focus. You’ve got this!');}
});
function loadFocusSettingsIntoForm(){
  const h=document.getElementById('setting-focus-hours'),b=document.getElementById('setting-break-minutes'),s=document.getElementById('setting-focus-sound'),n=document.getElementById('setting-focus-notification');
  if(h)h.value=Number(focusSettings.hours).toFixed(2);if(b)b.value=focusSettings.breakMinutes;if(s)s.value=focusSettings.sound;if(n)n.value=focusSettings.notification;
}
loadFocusSettingsIntoForm();
document.getElementById('save-focus-settings').addEventListener('click',()=>{
  const hours=Number(document.getElementById('setting-focus-hours').value),breakMinutes=Number(document.getElementById('setting-break-minutes').value);
  const status=document.getElementById('focus-settings-status');
  if(!Number.isFinite(hours)||hours<0.1||hours>24||!Number.isInteger(breakMinutes)||breakMinutes<1||breakMinutes>180){status.textContent='Enter focus hours between 0.1 and 24, and break minutes between 1 and 180.';return;}
  focusSettings={hours,breakMinutes,sound:document.getElementById('setting-focus-sound').value,notification:document.getElementById('setting-focus-notification').value};
  try{localStorage.setItem(FOCUS_SETTINGS_KEY,JSON.stringify(focusSettings));}catch(e){status.textContent='Could not save settings in this browser.';return;}
  beginFocusMode('focus');status.textContent='Focus settings saved successfully.';
  if(focusSettings.notification==='on' && 'Notification' in window && Notification.permission==='default') Notification.requestPermission().catch(()=>{});
});
document.getElementById('test-focus-alert').addEventListener('click',()=>focusAlert('Focus Mode test','🌸 Your Focus Mode alerts are working.'));
updateFocusDisplay();


