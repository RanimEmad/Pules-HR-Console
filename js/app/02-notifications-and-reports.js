/* ===== script block 2: (no id) ===== */
(function(){

/* =========================================================
   NOTIFICATIONS + MAIL (functional, global — shown on every page)
========================================================= */

const notifications = [
  { id:1,  cat:'reminder', title:'Contract renewal due',            message:'Nour Trading Co. contract renews in 9 days.',                     time:'2m ago',        mins:2,    urgent:true,  read:false, tag:'9 days left', tone:'warn' },
  { id:2,  cat:'employee', title:'Missing check-out',               message:'Farah Qasem has no check-out logged today.',                      time:'40m ago',       mins:40,   urgent:false, read:false, empId:'farah' },
  { id:3,  cat:'employee', title:'Leave request',                   message:'Layla Haddad requested 2 days off.',                              time:'1h ago',        mins:60,   urgent:false, read:false, empId:'layla', action:'leave' },
  { id:4,  cat:'data',     title:'Profile update needed',           message:'Tariq Abdallah needs to update his personal information.',        time:'2h ago',        mins:120,  urgent:true,  read:false, empId:'tariq', tag:'Action needed', tone:'bad' },
  { id:5,  cat:'project',  title:'Network Upgrade is past its deadline', message:'Vendor delivery delay pushed the work beyond Sep 28.',       time:'2h ago',        mins:150,  urgent:true,  read:false, projId:'p5' },
  { id:6,  cat:'project',  title:'Recruitment Automation needs review', message:'Blocked on the scoring rubric approval.',                     time:'5h ago',        mins:300,  urgent:false, read:false, projId:'p2' },
  { id:7,  cat:'project',  title:'Mobile Attendance App reached 45%',   message:'Omar Btoush completed the leave request flow.',               time:'9h ago',        mins:540,  urgent:false, read:true,  projId:'p7' },
  { id:8,  cat:'data',     title:'Document expires in 5 days',      message:'Yousef Rimawi’s criminal record document needs renewal.',          time:'Yesterday',     mins:1500, urgent:true,  read:false, empId:'yousef', tag:'5 days left', tone:'bad' },
  { id:9,  cat:'employee', title:'Probation review coming up',      message:'Nour Zeidan’s probation review is in 25 days.',                    time:'Yesterday',     mins:1560, urgent:false, read:true,  empId:'nour' },
  { id:10, cat:'reminder', title:'Weekly attendance report is ready', message:'Last week’s attendance summary is available to download.',       time:'2 days ago',    mins:2900, urgent:false, read:true },
  { id:12, cat:'reminder', title:'Performance reviews due this week', message:'3 employees have reviews due within 7 days.', time:'12m ago', mins:12, urgent:false, read:false },
  { id:11, cat:'data',     title:'Employee records synced',         message:'12 employee records were refreshed from the HR source.',          time:'2 days ago',    mins:3100, urgent:false, read:true, tag:'Updated', tone:'ok' }
];

window.__pushNotification=function(n){
  const id=Math.max(0,...notifications.map(x=>x.id))+1;
  notifications.unshift(Object.assign({id,read:false,urgent:false,mins:0,time:'Just now'},n));
  renderNotifications(); renderNotificationsPage();
};

const mails = [
  { id:1, from:'Rami Odeh — Nour Trading Co.', subject:'Q3 workforce review', time:'10m ago', read:false },
  { id:2, from:'Eng. Tasneem', subject:'Training track sign-off', time:'3h ago', read:false }
];

function renderBadge(el, count){
  el.textContent = count;
  el.classList.toggle('hidden', count === 0);
}

const PH=()=>window.__pulseHome;
const NF_CATS={
  important:{ label:'Important',    icon:'🔥', c:'var(--rose)' },
  project:  { label:'Projects',     icon:'📁', c:'var(--cobalt)' },
  employee: { label:'Employees',    icon:'👤', c:'var(--emerald)' },
  data:     { label:'Data updates', icon:'🗂', c:'var(--violet)' },
  reminder: { label:'Reminders',    icon:'⏰', c:'var(--amber)' }
};
let nfFilter='all', nfUnreadOnly=false;
const nfLive=()=>notifications.filter(n=>!n.dismissed);
const nfInCat=(k,n)=> k==='all' ? true : k==='important' ? !!n.urgent : n.cat===k;

function nfOpen(n){
  if(n.projId) PH().openProjectDetail(n.projId);
  else if(n.empId) window.openEmployeeDetail(n.empId);
}

/* Live notifications: call window.pushNotification({...}) (or dispatch a 'pules:notification' event)
   whenever a new notification arrives — both badges update automatically. */
window.pushNotification = function(n){
  const id = Math.max(0, ...notifications.map(x=>x.id)) + 1;
  const item = Object.assign({ cat:'reminder', title:'New notification', message:'', time:'Just now', mins:0, urgent:false }, n || {}, { id, read:false, dismissed:false });
  notifications.unshift(item);
  renderNotifications();
  if(typeof showUrgentToast === 'function') showUrgentToast(item.title + (item.message ? ' — ' + item.message : ''));
  return item;
};
window.addEventListener('pules:notification', e => window.pushNotification(e.detail || {}));

function renderNotifications(){
  const live=nfLive();
  const unread=live.filter(n => !n.read).length;
  renderBadge(document.getElementById('notifBadge'), unread);
  document.getElementById('notifBtn').classList.toggle('has-urgent', live.some(n => n.urgent && !n.read));

  const list = document.getElementById('notifList');
  if(live.length === 0){ list.innerHTML = '<div class="panel-empty">No notifications.</div>'; }
  else {
    list.innerHTML = live.map(n => `
      <div class="panel-item ${n.read ? '' : 'unread'} ${n.urgent ? 'urgent' : ''}" data-id="${n.id}">
        <span class="panel-dot"></span>
        <div>
          <strong>${escHtml(n.title)}</strong>
          <span>${escHtml(n.message)}</span>
          <small>${n.time}</small>
        </div>
      </div>
    `).join('');
    list.querySelectorAll('.panel-item').forEach(el => {
      el.addEventListener('click', () => {
        const n = notifications.find(x => x.id == el.dataset.id);
        n.read = true;
        renderNotifications();
        if(n.projId || n.empId){ notifPanel.classList.remove('open'); nfOpen(n); }
      });
    });
  }
  renderNotificationsPage();
}

function nfCardHTML(n){
  const m=NF_CATS[n.cat]||NF_CATS.reminder;
  const emp=n.empId ? PH().getEmployees().find(e=>e.id===n.empId) : null;
  const proj=n.projId ? PH().getProjects().find(p=>p.id===n.projId) : null;
  const lead = emp ? `<span class="nf-av" style="background:${emp.color}">${escHtml(PH().initials(emp.name))}</span>` : `<span class="nf-ic">${m.icon}</span>`;

  let rich='';
  if(proj){
    const sc=PH().PROJ_STATUS_COLOR[proj.status];
    rich=`<div class="nf-rich"><span class="proj-status" style="background:${sc.bg};color:${sc.c}">${proj.status}</span><div class="nf-mini"><i style="width:${proj.progress}%;background:${sc.c}"></i></div><small>${proj.progress}%</small>${PH().projDueChip(proj)}</div>`;
  } else if(n.tag){
    rich=`<div class="nf-rich"><span class="pf-chip ${n.tone||''}">${escHtml(n.tag)}</span></div>`;
  }

  let acts='';
  if(n.action==='leave'){
    const req=PH().getLeaveRequests().find(r=>r.emp===n.empId && (r.status==='pending'||n.resolved));
    const st=n.resolved || (req&&req.status);
    if(st==='approved'||st==='rejected') acts=`<span class="pf-chip ${st==='approved'?'ok':'bad'}">${st==='approved'?'✓ Approved':'✕ Declined'}</span>`;
    else acts=`<button class="nf-btn ok" data-act="approve" type="button">Approve</button><button class="nf-btn no" data-act="decline" type="button">Decline</button>`;
  }
  if(n.projId) acts+=`<button class="nf-btn primary" data-act="open" type="button">Open project</button>`;
  else if(n.empId) acts+=`<button class="nf-btn ${n.action?'':'primary'}" data-act="open" type="button">Open profile</button>`;
  if(n.cat==='data' && n.empId){
    acts+= n.requested ? '<span class="pf-chip ok">Update requested</span>' : `<button class="nf-btn" data-act="request" type="button">Request update</button>`;
  }
  if(n.cat==='reminder' && !n.read) acts+=`<button class="nf-btn" data-act="read" type="button">Got it</button>`;

  return `<div class="nf-card ${n.read?'':'unread'} ${n.urgent?'urgent':''}" style="--c:${m.c}" data-id="${n.id}">
    ${lead}
    <div class="nf-body">
      <div class="nf-top">
        ${n.read?'':'<span class="nf-dot"></span>'}
        <span class="nf-title">${escHtml(n.title)}</span>
        <span class="nf-tag">${m.label}</span>${n.urgent?'<span class="nf-tag urgent">Urgent</span>':''}
        <span class="nf-time">${n.time}</span>
      </div>
      <div class="nf-msg">${escHtml(n.message)}</div>
      ${rich}
      ${acts?`<div class="nf-actions">${acts}</div>`:''}
    </div>
    <button class="nf-x" data-act="dismiss" type="button" aria-label="Dismiss">×</button>
  </div>`;
}

function renderNotificationsPage(){
  const feed = document.getElementById('notifPageList');
  if(!feed) return;
  const live=nfLive();

  /* category tiles */
  const keys=['all','important','project','employee','data','reminder'];
  document.getElementById('nfTiles').innerHTML = keys.map(k=>{
    const inCat=live.filter(n=>nfInCat(k,n)), un=inCat.filter(n=>!n.read).length;
    const m = k==='all' ? { label:'All', icon:'🔔', c:'var(--brand)' } : NF_CATS[k];
    return `<button class="nf-tile ${nfFilter===k?'active':''}" style="--c:${m.c}" data-f="${k}" type="button">
      <div class="t-top"><span class="t-ic">${m.icon}</span>${m.label}</div>
      <b>${un}</b><small>${un===1?'unread':'unread'} · ${inCat.length} total</small></button>`;
  }).join('');
  document.getElementById('nfUnreadToggle').classList.toggle('active',nfUnreadOnly);

  /* feed, grouped by time */
  const list=live.filter(n=>(nfFilter==='all'||nfInCat(nfFilter,n)) && (!nfUnreadOnly||!n.read)).sort((a,b)=>(a.mins||0)-(b.mins||0));
  if(!list.length){ feed.innerHTML='<div class="nf-empty">🎉 Nothing here — you’re all caught up.</div>'; }
  else {
    const groups=[['Today',n=>(n.mins||0)<1440],['Yesterday',n=>(n.mins||0)>=1440&&(n.mins||0)<2880],['Earlier this week',n=>(n.mins||0)>=2880]];
    feed.innerHTML = groups.map(([label,fn])=>{
      const items=list.filter(fn); return items.length ? `<div class="nf-group">${label}</div>`+items.map(nfCardHTML).join('') : '';
    }).join('');
  }

  /* side: spotlight + summary */
  const spot=live.filter(n=>n.urgent && !n.read);
  const total=live.length||1;
  const spotHTML = `<div class="nf-spot"><h4><span class="nf-pulse"></span>Needs attention now${spot.length?` · ${spot.length}`:''}</h4>`+
    (spot.length ? spot.map(n=>`<div class="nf-spot-item" data-id="${n.id}" data-act="open"><b>${escHtml(n.title)}</b><span>${escHtml(n.message)}</span></div>`).join('') : '<span style="font:500 12.5px Inter,sans-serif;color:var(--ink-soft)">Nothing urgent — nice work.</span>')+`</div>`;
  const cats=['project','employee','data','reminder'];
  const sumHTML = `<div class="nf-sum"><h4>This week at a glance</h4>
    <div class="nf-sumbar">${cats.map(k=>{ const c=live.filter(n=>n.cat===k).length; return `<i style="width:${c/total*100}%;background:${NF_CATS[k].c}"></i>`; }).join('')}</div>
    ${cats.map(k=>`<div class="nf-sumrow"><i style="background:${NF_CATS[k].c}"></i>${NF_CATS[k].label}<b>${live.filter(n=>n.cat===k).length}</b></div>`).join('')}
    <div class="nf-sumrow" style="margin-top:6px;padding-top:8px;border-top:1px dashed var(--line)">Unread<b>${live.filter(n=>!n.read).length}</b></div></div>`;
  document.getElementById('nfSide').innerHTML = spotHTML+sumHTML;
}

(function setupNotificationsPage(){
  const root=document.getElementById('page-notifications');
  root.addEventListener('click',e=>{
    const tile=e.target.closest('.nf-tile');
    if(tile){ nfFilter = (nfFilter===tile.dataset.f) ? 'all' : tile.dataset.f; renderNotificationsPage(); return; }
    if(e.target.closest('#nfUnreadToggle')){ nfUnreadOnly=!nfUnreadOnly; renderNotificationsPage(); return; }

    const holder=e.target.closest('[data-id]'); if(!holder) return;
    const n=notifications.find(x=>x.id==holder.dataset.id); if(!n) return;
    const btn=e.target.closest('[data-act]'), act=btn?btn.dataset.act:'open';

    if(act==='dismiss'){ n.dismissed=true; renderNotifications(); return; }
    if(act==='read'){ n.read=true; renderNotifications(); return; }
    if(act==='request'){ n.requested=true; n.read=true; const emp=PH().getEmployees().find(x=>x.id===n.empId); window.showUrgentToast('Update request sent to '+(emp?emp.name:'the employee')); renderNotifications(); return; }
    if(act==='approve'||act==='decline'){
      const req=PH().getLeaveRequests().find(r=>r.emp===n.empId && r.status==='pending');
      const status=act==='approve'?'approved':'rejected';
      if(req) req.status=status;
      n.resolved=status; n.read=true;
      const emp=PH().getEmployees().find(x=>x.id===n.empId);
      window.showUrgentToast((emp?emp.name+'’s':'Leave')+' request '+status);
      PH().renderLeave(); renderNotifications(); return;
    }
    n.read=true; renderNotifications(); nfOpen(n);
  });
})();

document.getElementById('markAllReadBtn').addEventListener('click', ()=>{
  notifications.forEach(n=>n.read=true);
  renderNotifications();
});

function renderMail(){
  const unread = mails.filter(m => !m.read).length;
  renderBadge(document.getElementById('mailBadge'), unread);

  const list = document.getElementById('mailList');
  if(mails.length === 0){ list.innerHTML = '<div class="panel-empty">No messages.</div>'; return; }

  list.innerHTML = mails.map(m => `
    <div class="panel-item ${m.read ? '' : 'unread'}" data-id="${m.id}">
      <span class="panel-dot"></span>
      <div>
        <strong>${escHtml(m.from)}</strong>
        <span>${escHtml(m.subject)}</span>
        <small>${m.time}</small>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.panel-item').forEach(el => {
    el.addEventListener('click', () => {
      const m = mails.find(x => x.id == el.dataset.id);
      m.read = true;
      renderMail();
    });
  });
}

function togglePanel(panel, otherPanel){
  const willOpen = !panel.classList.contains('open');
  otherPanel.classList.remove('open');
  panel.classList.toggle('open', willOpen);
}

const notifPanel = document.getElementById('notifPanel');
const mailPanel  = document.getElementById('mailPanel');

document.getElementById('notifBtn').addEventListener('click', e => { e.stopPropagation(); togglePanel(notifPanel, mailPanel); });
document.getElementById('mailBtn').addEventListener('click', e => { e.stopPropagation(); togglePanel(mailPanel, notifPanel); });

document.addEventListener('click', () => { notifPanel.classList.remove('open'); mailPanel.classList.remove('open'); });
notifPanel.addEventListener('click', e => e.stopPropagation());
mailPanel.addEventListener('click', e => e.stopPropagation());


/* =========================================================
   URGENT TOAST (global)
========================================================= */

const toast = document.getElementById('toastAlert');
const toastMessage = document.getElementById('toastMessage');
let toastTimer = null;

function showUrgentToast(message){
  toastMessage.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 6000);
}
window.showUrgentToast = showUrgentToast;

document.getElementById('toastClose').addEventListener('click', () => {
  toast.classList.remove('show');
  clearTimeout(toastTimer);
});

const initialUrgent = notifications.find(n => n.urgent && !n.read);
if(initialUrgent){ setTimeout(() => showUrgentToast(initialUrgent.message), 900); }

setTimeout(() => {
  const incoming = {
    id: notifications.length + 1,
    title:'Attendance alert',
    message:'Absence rate for Skyline Real Estate crossed 15% this week.',
    time:'Just now',
    mins:0,
    cat:'employee',
    urgent:true,
    read:false
  };
  notifications.unshift(incoming);
  renderNotifications();
  showUrgentToast(incoming.message);
}, 12000);


/* =========================================================
   REPORT SWITCHING
========================================================= */

window.switchReport = function(type, button){
  document.querySelectorAll('.report-tab').forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');
  document.getElementById('employeeReport').style.display = type === 'employee' ? 'block' : 'none';
  document.getElementById('companyReport').style.display  = type === 'company'  ? 'block' : 'none';
};


/* =========================================================
   EMPLOYEE REPORT — DAY / WEEK / MONTH LOG
========================================================= */

const RP=()=>window.__pulseData;
const logHeaders = {
  day:   ['Date','Check In','Check Out','Working Hours','Late','Status'],
  week:  ['Week','Avg Check In','Avg Check Out','Total Hours','Late Days','Status'],
  month: ['Month','Avg Check In','Avg Check Out','Total Hours','Late Days','Status']
};
const statusLabel = { present:'Present', late:'Late', absent:'Absent' };
const rpPeriodLabel={ today:'Today', week:'This week', month:'This month', quarter:'Last 3 months' };
const rpFmt=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
const rpFmtY=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const rpRangeText=r=>r[0].getTime()===r[1].getTime()?rpFmtY(r[1]):rpFmt(r[0])+' – '+rpFmtY(r[1]);
const rpHM=h=>{ if(!h) return '0h'; const m=Math.round(h*60); return Math.floor(m/60)+'h'+(m%60?' '+(m%60)+'m':''); };
const rpR1=n=>Math.round(n*10)/10;
const rpEsc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function rpRange(period){
  const D=RP(), t=new Date(D.realToday.getFullYear(),D.realToday.getMonth(),D.realToday.getDate());
  let a=t;
  if(period==='week') a=D.addDays(t,-t.getDay());
  else if(period==='month') a=new Date(t.getFullYear(),t.getMonth(),1);
  else if(period==='quarter') a=D.addDays(t,-89);
  return [a,t];
}
function rpPrev(r){ const D=RP(), len=Math.round((r[1]-r[0])/86400000)+1; return [D.addDays(r[0],-len),D.addDays(r[0],-1)]; }

function rpDayInfo(emp,d){
  const D=RP(), k=D.dateKey(d), label=D.statusForDay(emp,k).label;
  const kind=label==='Present'?'present':label==='Late'?'late':label==='Absent'?'absent':'off';
  const info={d,k,label,kind,ci:null,co:null,late:0,hours:0};
  if(kind==='present'||kind==='late'){
    const nodes=D.generateDayEvents(emp,k);
    const ci=nodes.find(n=>n.type==='checkin-ontime'||n.type==='checkin-late'), co=nodes.find(n=>n.type==='checkout');
    info.ci=ci?ci.time:null; info.co=co?co.time:null;
    info.late=(ci&&ci.type==='checkin-late')?Math.max(1,ci.time-emp.shiftStart):0;
    info.hours=D.hoursWorkedForDay(emp,k);
  }
  return info;
}
function rpStats(emp,range){
  const D=RP(), days=[];
  for(let d=new Date(range[0]); d<=range[1]; d=D.addDays(d,1)) days.push(rpDayInfo(emp,d));
  const work=days.filter(x=>x.kind!=='off');
  const present=work.filter(x=>x.kind==='present').length, late=work.filter(x=>x.kind==='late').length, absent=work.filter(x=>x.kind==='absent').length;
  const cis=work.filter(x=>x.ci!=null).map(x=>x.ci);
  return { days, work, present, late, absent, total:work.length, hours:work.reduce((s,x)=>s+x.hours,0),
    rate: work.length?rpR1((present+late)/work.length*100):null,
    avgIn: cis.length?Math.round(cis.reduce((p,q)=>p+q,0)/cis.length):null };
}

let rpLogView='day', rpLast=null;
function rpCurrentEmp(){ const E=RP().employees(), name=document.getElementById('employeeSelect').value; return E.find(e=>e.name===name)||E[0]; }

function rpLogRows(st,view){
  const D=RP();
  if(view==='day') return st.days.slice().reverse().map(x=>({
    a:x.d.toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'}),
    b:x.ci!=null?D.fmtTime(x.ci):'—', c:x.co!=null?D.fmtTime(x.co):'—',
    d:x.kind==='off'?'—':rpHM(x.hours), e:x.late?x.late+' min':'—', status:x.kind, label:x.kind==='off'?x.label:''
  }));
  const groups=new Map();
  st.days.forEach(x=>{
    let key,label;
    if(view==='week'){ const s0=D.addDays(x.d,-x.d.getDay()); key=D.dateKey(s0); label='Week of '+rpFmt(s0)+' – '+rpFmt(D.addDays(s0,6)); }
    else { key=x.d.getFullYear()+'-'+x.d.getMonth(); label=x.d.toLocaleDateString('en-US',{month:'long',year:'numeric'}); }
    if(!groups.has(key)) groups.set(key,{label,days:[]});
    groups.get(key).days.push(x);
  });
  return [...groups.values()].reverse().map(g=>{
    const work=g.days.filter(x=>x.kind!=='off'); if(!work.length) return null;
    const ins=work.filter(x=>x.ci!=null).map(x=>x.ci), outs=work.filter(x=>x.co!=null).map(x=>x.co);
    const avg=arr=>arr.length?D.fmtTime(Math.round(arr.reduce((p,q)=>p+q,0)/arr.length))+' avg':'—';
    const late=work.filter(x=>x.kind==='late').length, absent=work.filter(x=>x.kind==='absent').length;
    const status=absent?'absent':late?'late':'present';
    return { a:g.label, b:avg(ins), c:avg(outs), d:rpHM(work.reduce((p,x)=>p+x.hours,0)),
      e:late?late+' late day'+(late>1?'s':''):'—', status, label:status==='absent'?absent+' absent':'' };
  }).filter(Boolean);
}

function rpRenderLog(){
  if(!rpLast) return;
  const {st,emp,range}=rpLast, rows=rpLogRows(st,rpLogView);
  const head=`<div class="table-row table-head">${logHeaders[rpLogView].map(h=>`<span>${h}</span>`).join('')}</div>`;
  const body=rows.length?rows.map(r=>`
    <div class="table-row">
      <span>${rpEsc(r.a)}</span><span>${r.b}</span><span>${r.c}</span><span>${r.d}</span>
      <span class="${r.e!=='—'?'late-text':''}">${r.e}</span>
      <b class="${r.status==='off'?'status-off':'status-'+r.status}">${rpEsc(r.label||statusLabel[r.status]||'')}</b>
    </div>`).join(''):'<div class="table-row"><span>No attendance recorded in this range yet.</span></div>';
  document.getElementById('attendanceTableWrap').innerHTML=head+body;
  document.getElementById('logSubtitle').textContent=`${emp.name} · ${rpRangeText(range)} · grouped by ${rpLogView}`;
  document.querySelectorAll('#logViewToggle button').forEach(b=>b.classList.toggle('active',b.dataset.view===rpLogView));
}

document.getElementById('logViewToggle').addEventListener('click', e => {
  const btn=e.target.closest('button'); if(!btn) return;
  rpLogView=btn.dataset.view; rpRenderLog();
});

window.renderEmployeeReport = function(){
  const D=RP(), period=document.getElementById('reportPeriod').value, range=rpRange(period), emp=rpCurrentEmp();
  const st=rpStats(emp,range), prev=rpStats(emp,rpPrev(range));
  const dRate=(st.rate!=null&&prev.rate!=null)?rpR1(st.rate-prev.rate):null;
  document.getElementById('employeeKpiRow').innerHTML=[
    kpiCard({ icon:'✓',  cls:'green',  label:'ATTENDANCE RATE', value:st.rate==null?'—':st.rate+'%', trend:dRate==null?'no prior data':(dRate>=0?'+':'')+dRate+' pts', trendUp:dRate==null?null:dRate>=0 }),
    kpiCard({ icon:'⏱',  cls:'amber',  label:'LATE DAYS',       value:st.late,   trend:`of ${st.total} working days`, trendUp:null }),
    kpiCard({ icon:'×',  cls:'rose',   label:'ABSENT DAYS',     value:st.absent, trend:`of ${st.total} working days`, trendUp:null }),
    kpiCard({ icon:'⌁',  cls:'blue',   label:'TOTAL HOURS',     value:rpHM(st.hours), trend:st.total?rpHM(st.hours/st.total)+' / day':'—', trendUp:null }),
    kpiCard({ icon:'🕗', cls:'violet', label:'AVG CHECK-IN',    value:st.avgIn==null?'—':D.fmtTime(st.avgIn), trend:'shift starts '+D.fmtTime(emp.shiftStart), trendUp:null })
  ].join('');
  rpLast={st,emp,range,period};
  rpRenderLog();
};


/* =========================================================
   COMPANY REPORT — 5 KPI CARDS
========================================================= */

function kpiCard({icon,cls,label,value,trend,trendUp}){
  return `<div class="report-kpi">
    <div class="kpi-top">
      <div class="kpi-icon ${cls}">${icon}</div>
      <span class="kpi-trend ${trendUp===null ? '' : trendUp ? 'trend-up' : 'trend-down'}">${trend}</span>
    </div>
    <span class="label">${label}</span>
    <strong>${value}</strong>
  </div>`;
}

let rpCompanyLast=null;
window.renderCompanyReport = function(){
  const D=RP(), sel=document.getElementById('companySelect');
  const have=[...sel.options].map(o=>o.value||o.text);
  [...new Set(D.employees().map(e=>e.company))].forEach(c=>{ if(!have.includes(c)) sel.add(new Option(c,c)); });
  const company=sel.value||sel.options[0].text;
  const period=document.getElementById('reportPeriod').value, range=rpRange(period), prevRange=rpPrev(range);
  const emps=D.employees().filter(e=>e.company===company);
  const agg=r=>{
    let present=0,late=0,absent=0,hours=0;
    const per=emps.map(e=>{ const s=rpStats(e,r); present+=s.present; late+=s.late; absent+=s.absent; hours+=s.hours; return {e,s}; });
    const total=present+late+absent;
    return { per, present, late, absent, hours, total, rate:total?rpR1((present+late)/total*100):null, abs:total?rpR1(absent/total*100):null };
  };
  const cur=agg(range), prv=agg(prevRange);
  const projs=D.projects().filter(p=>p.client===company), active=projs.filter(p=>p.status!=='Completed');
  const openTasks=active.reduce((n,p)=>n+Math.max(0,p.tasks.length-Math.round(p.progress/100*p.tasks.length)),0);
  const risky=projs.filter(p=>p.hasIssue).length;
  const rt=new Date(D.realToday), joined=emps.filter(e=>e.joinedDate && e.joinedDate.getMonth()===rt.getMonth() && e.joinedDate.getFullYear()===rt.getFullYear()).length;
  const dRate=(cur.rate!=null&&prv.rate!=null)?rpR1(cur.rate-prv.rate):null, dAbs=(cur.abs!=null&&prv.abs!=null)?rpR1(cur.abs-prv.abs):null;
  const pts=v=>v==null?'no prior data':(v>=0?'+':'')+v+' pts';

  document.getElementById('companyRange').textContent=`${rpPeriodLabel[period]} · ${rpRangeText(range)} · compared with the previous ${Math.round((range[1]-range[0])/86400000)+1} day${range[0].getTime()===range[1].getTime()?'':'s'}`;
  document.getElementById('companyKpiRow').innerHTML=[
    kpiCard({ icon:'👥', cls:'blue',   label:'EMPLOYEES',         value:emps.length, trend:joined?`+${joined} this month`:'no change', trendUp:null }),
    kpiCard({ icon:'✓',  cls:'green',  label:'ATTENDANCE RATE',   value:cur.rate==null?'—':cur.rate+'%', trend:pts(dRate), trendUp:dRate==null?null:dRate>=0 }),
    kpiCard({ icon:'×',  cls:'rose',   label:'ABSENCE RATE',      value:cur.abs==null?'—':cur.abs+'%', trend:pts(dAbs), trendUp:dAbs==null?null:dAbs<=0 }),
    kpiCard({ icon:'📁', cls:'violet', label:'PROJECTS ASSIGNED', value:projs.length, trend:`${active.length} active`, trendUp:null }),
    kpiCard({ icon:'⌁',  cls:'amber',  label:'TASKS IN PROGRESS', value:openTasks, trend:risky?`${risky} project${risky>1?'s':''} at risk`:'on track', trendUp:risky?false:null })
  ].join('');

  const head='<div class="table-row table-head"><span>Employee</span><span>Department</span><span>Attendance</span><span>Late days</span><span>Absent days</span><span>Hours</span></div>';
  document.getElementById('companyTeamTable').innerHTML = emps.length ? head+cur.per.map(({e,s})=>`
    <div class="table-row" data-emp="${rpEsc(e.id)}"><span><b>${rpEsc(e.name)}</b></span><span>${rpEsc(e.dept)}</span>
      <span>${s.rate==null?'—':s.rate+'%'}</span><span class="${s.late?'late-text':''}">${s.late||'—'}</span><span>${s.absent||'—'}</span><span>${rpHM(s.hours)}</span></div>`).join('')
    : '<div class="table-row"><span>No employees are assigned to this company yet.</span></div>';
  rpCompanyLast={company,range,period,cur,emps};
};
document.getElementById('companyTeamTable').addEventListener('click',e=>{
  const r=e.target.closest('[data-emp]'); if(r && window.openEmployeeDetail) window.openEmployeeDetail(r.dataset.emp);
});

function rpDownload(name,rows){
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const blob=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  if(window.showUrgentToast) window.showUrgentToast('Report downloaded: '+name);
}
window.exportReport = function(){
  const isEmp=document.getElementById('employeeReport').style.display!=='none';
  const slug=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(isEmp){
    if(!rpLast) return;
    const {st,emp,range,period}=rpLast, rows=rpLogRows(st,rpLogView);
    rpDownload(`report_${slug(emp.name)}_${period}_by-${rpLogView}.csv`,
      [['Employee','Range',...logHeaders[rpLogView]],...rows.map(r=>[emp.name,rpRangeText(range),r.a,r.b,r.c,r.d,r.e,r.label||statusLabel[r.status]||''])]);
  } else {
    if(!rpCompanyLast) return;
    const {company,range,period,cur,emps}=rpCompanyLast;
    rpDownload(`report_${slug(company)}_${period}.csv`,
      [['Company','Range','Employee','Department','Attendance %','Late days','Absent days','Hours'],
       [company,rpRangeText(range),'All employees','',cur.rate==null?'':cur.rate,cur.late,cur.absent,rpR1(cur.hours)],
       ...cur.per.map(({e,s})=>[company,rpRangeText(range),e.name,e.dept,s.rate==null?'':s.rate,s.late,s.absent,rpR1(s.hours)])]);
  }
};

window.renderReport = function(){ window.renderEmployeeReport(); window.renderCompanyReport(); };


/* Init */
renderNotifications();
renderMail();
renderEmployeeReport();
renderCompanyReport();

})();

;

