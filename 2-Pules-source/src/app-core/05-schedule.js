/* @file 05-schedule.js — Schedule page: week/month views, shifts, who is on now, publish */
/* =========================================================
   SCHEDULE
========================================================= */

let scheduleWeekStart = (function(){
  const d = new Date(realToday);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day + 1); // Monday
  d.setHours(0,0,0,0);
  return d;
})();

const SHIFT_TYPES = {
  1:{ label:'Morning', time:'06:00–14:00', color:'var(--cobalt)' },
  2:{ label:'Evening', time:'14:00–22:00', color:'var(--emerald)' },
  3:{ label:'Night', time:'22:00–06:00', color:'var(--amber)' }
};

let scheduleViewMode = 'week';

/* ---- data layer: shifts, leave, conflict rules ---- */
const SC_MIN_COVER=2, SC_MAX_HOURS=48, SC_MIN_REST=11;
const SC_START={1:6,2:14,3:22}, SC_END={1:14,2:22,3:30};
const SC_KEY='pulse_shift_overrides_v1';
let schedOverrides={}; try{ schedOverrides=JSON.parse(localStorage.getItem(SC_KEY)||'{}')||{}; }catch(_){ schedOverrides={}; }
let schedUndo=[];
const scSave=()=>{ try{ localStorage.setItem(SC_KEY,JSON.stringify(schedOverrides)); }catch(_){} };
const scLabel=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const scMonday=d=>addDays(d,-((d.getDay()+6)%7));
const scRest=(a,b)=>(24+SC_START[b])-SC_END[a];
function scBase(e,d){ return seeded(e.id+'sh'+dateKey(d),0,3); }
function scShift(e,d){ const k=e.id+'|'+dateKey(d); return (k in schedOverrides)?schedOverrides[k]:scBase(e,d); }
function scSet(e,d,t){ const k=e.id+'|'+dateKey(d); if(t===scBase(e,d)) delete schedOverrides[k]; else schedOverrides[k]=t; }
function scLeave(e,d){ const k=dateKey(d); return leaveRequests.find(r=>r.emp===e.id && r.status!=='rejected' && k>=dateKey(r.start) && k<=dateKey(addDays(r.start,r.days-1)))||null; }
function scEff(e,d){ const lv=scLeave(e,d); return (lv&&lv.status==='approved')?0:scShift(e,d); }
function scPush(){ schedUndo.push(JSON.stringify(schedOverrides)); if(schedUndo.length>30) schedUndo.shift(); }
function scWeekHours(e,ws){ let n=0; for(let i=0;i<7;i++) if(scEff(e,addDays(ws,i))) n++; return n*8; }

function scCellIssues(e,d){
  const s=scEff(e,d); if(!s) return [];
  const out=[], prev=scEff(e,addDays(d,-1)), next=scEff(e,addDays(d,1));
  if(prev && scRest(prev,s)<SC_MIN_REST) out.push({k:'rest',msg:`Only ${scRest(prev,s)}h rest after yesterday’s ${SHIFT_TYPES[prev].label}`});
  if(next && scRest(s,next)<SC_MIN_REST) out.push({k:'rest',msg:`Only ${scRest(s,next)}h rest before tomorrow’s ${SHIFT_TYPES[next].label}`});
  if(s===3){
    let run=1,i=1; while(i<7 && scEff(e,addDays(d,-i))===3){ run++; i++; }
    i=1; while(i<7 && scEff(e,addDays(d,i))===3){ run++; i++; }
    if(run>3) out.push({k:'nights',msg:`${run} night shifts in a row`});
  }
  return out;
}
function scIssuesIf(e,d,t){
  const k=e.id+'|'+dateKey(d), had=(k in schedOverrides), old=schedOverrides[k];
  schedOverrides[k]=t;
  const out=scCellIssues(e,d).map(x=>x.msg);
  const h=scWeekHours(e,scMonday(d)); if(t && h>SC_MAX_HOURS) out.push(`${h}h this week (max ${SC_MAX_HOURS})`);
  if(had) schedOverrides[k]=old; else delete schedOverrides[k];
  return out;
}
function scVisibleDays(){
  if(scheduleViewMode==='month'){
    const ms=new Date(scheduleWeekStart.getFullYear(),scheduleWeekStart.getMonth(),1), me=new Date(ms.getFullYear(),ms.getMonth()+1,0);
    const n=me.getDate(); return [...Array(n)].map((_,i)=>addDays(ms,i));
  }
  return [...Array(7)].map((_,i)=>addDays(scheduleWeekStart,i));
}
function scIssues(days){
  const out=[], first=days[0];
  days.forEach(d=>[1,2,3].forEach(t=>{ const n=employees.filter(e=>scEff(e,d)===t).length; if(n<SC_MIN_COVER) out.push({type:'coverage',d,t,n}); }));
  employees.forEach(e=>{
    for(let i=-1;i<days.length-1;i++){
      const a=addDays(first,i), b=addDays(first,i+1), sa=scEff(e,a), sb=scEff(e,b);
      if(sa&&sb){ const gap=scRest(sa,sb); if(gap<SC_MIN_REST) out.push({type:'rest',e,d:b,gap,sa,sb}); }
    }
    let run=0,start=null; const flush=()=>{ if(run>3) out.push({type:'nights',e,d:start,run}); run=0; };
    days.forEach(d=>{ if(scEff(e,d)===3){ if(!run) start=d; run++; } else flush(); }); flush();
  });
  const seen={};
  days.forEach(d=>{ const ws=scMonday(d), k=dateKey(ws); if(seen[k]) return; seen[k]=1;
    employees.forEach(e=>{ const h=scWeekHours(e,ws); if(h>SC_MAX_HOURS) out.push({type:'hours',e,h,ws,d:ws}); }); });
  return out.sort((x,y)=>x.d-y.d);
}

/* ---- snackbar with undo ---- */
let scSnackTimer=null;
function scSnack(msg,undo){
  let el=document.getElementById('scSnack');
  if(!el){ el=document.createElement('div'); el.id='scSnack'; el.className='sc-snack'; document.body.appendChild(el); }
  el.innerHTML='<span></span>'+(undo?'<button type="button">Undo</button>':'');
  el.firstChild.textContent=msg;
  if(undo) el.querySelector('button').addEventListener('click',scUndo);
  el.classList.add('show'); clearTimeout(scSnackTimer); scSnackTimer=setTimeout(()=>el.classList.remove('show'),5000);
}
function scUndo(){
  if(!schedUndo.length) return;
  schedOverrides=JSON.parse(schedUndo.pop()); scSave(); renderSchedule();
  const el=document.getElementById('scSnack'); if(el) el.classList.remove('show');
  scSnack('Change undone');
}

/* ---- rendering ---- */
function scCellHTML(e,d){
  const k=dateKey(d), lv=scLeave(e,d), appr=lv&&lv.status==='approved';
  const attrs=`class="sc-cell${k===dateKey(realToday)?' sc-today':''}" data-e="${e.id}" data-d="${k}" tabindex="0" role="button" aria-label="${e.name}, ${scLabel(d)}"`;
  if(appr) return `<td ${attrs}><span class="sched-chip sc-leave" title="${lv.type} leave (approved)">🌴 Leave<span class="t">${lv.type}</span></span></td>`;
  const t=scShift(e,d), pend=lv?`<i class="sc-pend" title="Pending ${lv.type} leave request">⏳</i>`:'';
  if(!t) return `<td ${attrs}><span class="sc-add" aria-hidden="true">＋</span>${pend}</td>`;
  const s=SHIFT_TYPES[t], iss=scCellIssues(e,d), edited=((e.id+'|'+k) in schedOverrides);
  return `<td ${attrs}><span class="sched-chip${iss.length?' has-issue':''}${edited?' edited':''}" draggable="true" data-e="${e.id}" data-d="${k}" data-t="${t}" style="background:${s.color}">${s.label}<span class="t">${s.time}</span>${iss.length?`<i class="sc-warn" title="${iss.map(x=>x.msg).join(' · ')}">⚠</i>`:''}${pend}</span></td>`;
}

function renderSchedule(){
  document.getElementById('schedUndoBtn').disabled=!schedUndo.length;
  scPreRender();
  if(scheduleViewMode==='month'){ renderScheduleMonth(); scRenderSummary(); return; }
  document.getElementById('schedGrid').style.display='';
  document.getElementById('schedMonthGrid').style.display='none';

  const days = [...Array(7)].map((_,i)=>addDays(scheduleWeekStart,i));
  document.getElementById('schedRange').textContent =
    days[0].toLocaleString('en-US',{month:'short',day:'numeric'}) + ' – ' + days[6].toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const todayK=dateKey(realToday);

  let html = '<tr><th style="text-align:left;">Employee</th>' + days.map(d=>{
    const st=dayState(d);
    const badge = st.type==='holiday' ? `<span class="sc-badge" title="${st.label}">🎉</span>` : st.type==='event' ? `<span class="sc-badge" title="${st.label}">⭐</span>` : '';
    return `<th data-day="${dateKey(d)}" class="${dateKey(d)===todayK?'sc-today':''}" title="Open ${scLabel(d)}">${d.toLocaleString('en-US',{weekday:'short'})}<br>${d.getDate()}${badge}</th>`;
  }).join('') + '<th>Hrs</th></tr>';

  html += '<tr class="sc-cover"><td class="sc-covlabel">Coverage<small>'+(scBaseActive()?'matching filter':'min '+SC_MIN_COVER+' per shift')+'</small></td>' + days.map(d=>{
    const pills=[1,2,3].map(t=>{ const n=scBaseEmployees().filter(e=>scEff(e,d)===t).length; const low=!scBaseActive() && n<SC_MIN_COVER;
      return `<span class="sc-cv${low?' low':''}${schedFilter.shift&&schedFilter.shift!==t?' dim':''}" style="--c:${SHIFT_TYPES[t].color}" title="${SHIFT_TYPES[t].label}: ${n} on shift (min ${SC_MIN_COVER})">${SHIFT_TYPES[t].label[0]} ${n}${low?' ⚠':''}</span>`; }).join('');
    return `<td class="sc-covcell${dateKey(d)===todayK?' sc-today':''}" data-day="${dateKey(d)}">${pills}</td>`;
  }).join('') + '<td></td></tr>';

  scFilteredEmployees().forEach(e=>{
    const hrs=scWeekHours(e,days[0]);
    html += `<tr data-erow="${e.id}"><td><div class="sched-emp-cell"><div class="sched-emp-avatar" style="background:${e.color}">${avatarVisual(e)}</div><div class="sched-emp-name">${escHtml(e.name)}</div></div></td>`;
    days.forEach(d=>{ html += scCellHTML(e,d); });
    html += `<td class="sc-hrs${hrs>SC_MAX_HOURS?' over':''}" title="Max ${SC_MAX_HOURS}h per week">${hrs}h${hrs>SC_MAX_HOURS?' ⚠':''}</td></tr>`;
  });
  if(!scFilteredEmployees().length) html+='<tr><td colspan="9" class="sc-empty">No employees match your filters.</td></tr>';
  document.getElementById('schedGrid').innerHTML = html;
  scRenderSummary();
}

function renderScheduleMonth(){
  document.getElementById('schedGrid').style.display='none';
  const wrap = document.getElementById('schedMonthGrid');
  wrap.style.display='grid';

  const ref = scheduleWeekStart;
  const monthStart = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const monthEnd = new Date(ref.getFullYear(), ref.getMonth()+1, 0);
  document.getElementById('schedRange').textContent = monthStart.toLocaleString('en-US',{month:'long',year:'numeric'});

  const gridStart = new Date(monthStart);
  const lead = (gridStart.getDay()+6)%7; // Monday-first offset
  gridStart.setDate(gridStart.getDate()-lead);

  const todayKey = dateKey(realToday);
  let html = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="sched-month-head">${d}</div>`).join('');

  for(let i=0;i<42;i++){
    const d = addDays(gridStart,i);
    if(d > addDays(monthEnd,7)) break;
    const inMonth = d.getMonth()===monthStart.getMonth();
    const cnt={1:0,2:0,3:0}; scFilteredEmployees(true).forEach(e=>{ const t=scEff(e,d); if(t && (!schedFilter.shift||t===schedFilter.shift)) cnt[t]++; });
    const total=cnt[1]+cnt[2]+cnt[3], low=!scFilterActive() && [1,2,3].some(t=>cnt[t]<SC_MIN_COVER);
    html += `<div class="sched-month-cell ${inMonth?'':'other'} ${dateKey(d)===todayKey?'today':''} ${inMonth&&low?'sc-low':''}" data-day="${dateKey(d)}" tabindex="0" role="button" aria-label="${scLabel(d)}">
      <div class="sched-month-date">${d.getDate()}</div>
      ${total?`<div class="sched-month-count">${total} on shift</div>`:''}
      <div class="sc-mini">${[1,2,3].map(t=>`<span class="${(!scFilterActive()&&cnt[t]<SC_MIN_COVER)?'low':''}${schedFilter.shift&&schedFilter.shift!==t?' dim':''}" style="--c:${SHIFT_TYPES[t].color}">${SHIFT_TYPES[t].label[0]}${cnt[t]}</span>`).join('')}</div>
    </div>`;
    if(d.getMonth()!==monthStart.getMonth() && i>27) break;
  }
  if(!scFilteredEmployees(true).length) html='<div class="sc-empty" style="grid-column:1/-1">No employees match your filters.</div>';
  wrap.innerHTML = html;
}

function scRenderSummary(){
  const box=document.getElementById('schedSummary'); if(!box) return;
  const days=scVisibleDays(), iss=scIssuesView(days), c=t=>iss.filter(x=>x.type===t).length;
  let leaveDays=0,pend=0;
  days.forEach(d=>scFilteredEmployees().forEach(e=>{ const lv=scLeave(e,d); if(lv){ lv.status==='approved'?leaveDays++:pend++; } }));
  const chip=(n,txt,bad)=>n?`<span class="sc-sumchip${bad?' bad':''}">${txt}</span>`:'';
  box.innerHTML =
    `<button class="sc-sumbtn ${iss.length?'warn':'ok'}" id="schedIssuesBtn" type="button">${iss.length?`⚠ ${iss.length} issue${iss.length>1?'s':''} · view`:'✓ No conflicts'}</button>`+
    chip(c('coverage'),`🧍 ${c('coverage')} coverage gap${c('coverage')>1?'s':''}`,1)+
    chip(c('rest'),`⏱ ${c('rest')} short rest`,1)+
    chip(c('nights'),`🌙 ${c('nights')} night streak${c('nights')>1?'s':''}`,1)+
    chip(c('hours'),`⌛ ${c('hours')} over ${SC_MAX_HOURS}h`,1)+
    chip(leaveDays,`🌴 ${leaveDays} leave day${leaveDays>1?'s':''}`)+
    chip(pend,`⏳ ${pend} pending`)+
    scSwapChipHTML()+'<span class="sc-hint">Tip: click a cell to edit · drag a shift to move or swap</span>';
}

/* ---- dialogs ---- */
function schedOpenCell(empId,key){
  const e=employees.find(x=>x.id===empId); if(!e) return;
  const d=parseKey(key), lv=scLeave(e,d), appr=lv&&lv.status==='approved', cur=scEff(e,d);
  const k=e.id+'|'+key, edited=(k in schedOverrides);
  const opts=[1,2,3,0].map(t=>{
    const s=t?SHIFT_TYPES[t]:{label:'Day off',time:'No shift',color:'var(--line)'};
    const w=(!appr&&t)?scIssuesIf(e,d,t):[];
    return `<button class="sc-opt${cur===t?' active':''}" type="button" data-t="${t}"${appr?' disabled':''}>
      <span class="sc-optdot" style="background:${s.color}"></span>
      <span class="sc-opttxt"><b>${s.label}</b><small>${s.time}</small></span>
      ${w.length?`<em class="sc-optwarn">⚠ ${escHtml(w[0])}${w.length>1?` (+${w.length-1})`:''}</em>`:''}
    </button>`;
  }).join('');
  const note = appr ? `<div class="sc-note leave">🌴 On approved ${lv.type} leave — shifts can’t be assigned on this day.</div>`
    : (lv ? `<div class="sc-note pend">⏳ A pending ${lv.type} leave request overlaps this day.</div>` : '');
  const bs=scBase(e,d);
  const html=`${note}<div class="sc-optgrid">${opts}</div>${scSwapHTML(e,d,cur,appr)}${edited?`<button class="ac-btn" type="button" data-reset style="margin-top:12px">↺ Reset to default (${bs?SHIFT_TYPES[bs].label:'Day off'})</button>`:''}`;
  window.__hcDialog(e.name, scLabel(d)+' · '+e.role, html, (body,close)=>{
    scWireSwap(body,close,e,d);
    body.querySelectorAll('.sc-opt').forEach(b=>b.addEventListener('click',()=>{
      const t=+b.dataset.t; if(t===cur){ close(); return; }
      scPush(); scSet(e,d,t); scSave(); close(); renderSchedule();
      scSnack(`${e.name} · ${scLabel(d)} → ${t?SHIFT_TYPES[t].label:'Day off'}`,true);
    }));
    const rs=body.querySelector('[data-reset]');
    if(rs) rs.addEventListener('click',()=>{ scPush(); delete schedOverrides[k]; scSave(); close(); renderSchedule(); scSnack('Reset to default',true); });
  });
}

function schedOpenDay(d){
  const key=dateKey(d), st=dayState(d);
  const by={1:[],2:[],3:[],leave:[],off:[]};
  scFilteredEmployees(true).forEach(e=>{
    const lv=scLeave(e,d);
    if(lv&&lv.status==='approved'){ by.leave.push({e,lv}); return; }
    const t=scShift(e,d); (t?by[t]:by.off).push({e,lv});
  });
  const tiles=[1,2,3].map(t=>{ const n=by[t].length, low=!scFilterActive() && n<SC_MIN_COVER;
    return `<div class="sc-tile${low?' low':''}" style="--c:${SHIFT_TYPES[t].color}"><small>${SHIFT_TYPES[t].label}</small><b>${n}</b><em>${low?`⚠ below min ${SC_MIN_COVER}`:(scFilterActive()?'matching filter':'covered')}</em></div>`; }).join('');
  const row=(x,extra)=>`<div class="hc-row sc-drow" data-e="${x.e.id}"><span class="hc-avatar" style="background:${x.e.color}">${escHtml(initials(x.e.name))}</span><div class="hc-main"><strong>${escHtml(x.e.name)}</strong><small>${escHtml(x.e.role)}${x.lv&&x.lv.status==='pending'?' · ⏳ pending leave':''}</small></div>${extra||''}</div>`;
  const sect=(title,list,fn)=>list.length?`<div class="hc-sec">${title} · ${list.length}</div>${list.map(fn).join('')}`:'';
  const html=`
    <div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button class="ac-btn" type="button" data-openweek>Open this week →</button></div>
    <div class="sc-tiles">${tiles}</div>
    ${[1,2,3].filter(t=>!schedFilter.shift||schedFilter.shift===t).map(t=>sect(`${SHIFT_TYPES[t].label} · ${SHIFT_TYPES[t].time}`,by[t],x=>row(x))).join('')}
    ${sect('On leave',by.leave,x=>row(x,`<span class="hc-pct">🌴 ${x.lv.type}</span>`))}
    ${sect('Off · available',by.off,x=>row(x,[1,2,3].map(t=>{ const w=scIssuesIf(x.e,d,t);
      return `<button class="sc-assign" type="button" data-assign="${x.e.id}|${t}" style="--c:${SHIFT_TYPES[t].color}" title="Assign ${SHIFT_TYPES[t].label}${w.length?' — ⚠ '+w[0]:''}">${SHIFT_TYPES[t].label[0]}${w.length?'⚠':''}</button>`; }).join('')))}`;
  const info=(st.type==='holiday'||st.type==='event')?st.label:'';
  window.__hcDialog(scLabel(d), info||'Who is working today', html, (body,close)=>{
    body.querySelectorAll('.sc-drow').forEach(r=>r.addEventListener('click',()=>{ close(); schedOpenCell(r.dataset.e,key); }));
    body.querySelectorAll('[data-assign]').forEach(b=>b.addEventListener('click',ev=>{
      ev.stopPropagation();
      const [id,t]=b.dataset.assign.split('|'), emp=employees.find(x=>x.id===id);
      scPush(); scSet(emp,d,+t); scSave(); renderSchedule(); schedOpenDay(d);
      scSnack(`${emp.name} → ${SHIFT_TYPES[t].label} on ${scLabel(d)}`,true);
    }));
    body.querySelector('[data-openweek]').addEventListener('click',()=>{
      close(); scheduleWeekStart=scMonday(d); scheduleViewMode='week';
      document.querySelectorAll('#schedViewToggle button').forEach(b=>b.classList.toggle('active',b.dataset.view==='week'));
      renderSchedule();
    });
  });
}

function scGoRow(x){
  scheduleViewMode='week'; scheduleWeekStart=x.ws;
  document.querySelectorAll('#schedViewToggle button').forEach(b=>b.classList.toggle('active',b.dataset.view==='week'));
  renderSchedule();
  const tr=document.querySelector(`#schedGrid tr[data-erow="${x.e.id}"]`);
  if(tr){ tr.scrollIntoView({block:'center',behavior:'smooth'}); tr.classList.add('flash'); setTimeout(()=>tr.classList.remove('flash'),1900); }
}

function schedOpenIssues(){
  const days=scVisibleDays(), iss=scIssuesView(days);
  const icon={coverage:'🧍',rest:'⏱',nights:'🌙',hours:'⌛'};
  const text=x=>{
    if(x.type==='coverage') return [`${scLabel(x.d)} · ${SHIFT_TYPES[x.t].label} has ${x.n}`,`Minimum is ${SC_MIN_COVER} people per shift`,'Open day'];
    if(x.type==='rest') return [`${x.e.name} · ${scLabel(x.d)}`,`Only ${x.gap}h rest between ${SHIFT_TYPES[x.sa].label} and ${SHIFT_TYPES[x.sb].label}`,'Edit shift'];
    if(x.type==='nights') return [`${x.e.name} · from ${scLabel(x.d)}`,`${x.run} night shifts in a row`,'Edit shift'];
    return [`${x.e.name} · week of ${scLabel(x.ws)}`,`${x.h}h scheduled (max ${SC_MAX_HOURS}h)`,'Show row'];
  };
  const rows=iss.length?iss.map((x,i)=>{ const [t,sub,btn]=text(x);
    return `<div class="hc-row" style="cursor:default"><span style="font-size:20px">${icon[x.type]}</span><div class="hc-main"><strong>${escHtml(t)}</strong><small>${escHtml(sub)}</small></div><button class="sc-ibtn" type="button" data-i="${i}">${btn}</button></div>`; }).join('')
    : '<div class="hc-empty">🎉 No conflicts in this period.</div>';
  window.__hcDialog('Schedule issues', document.getElementById('schedRange').textContent, `<div>${rows}</div>`, (body,close)=>{
    body.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{
      const x=iss[+b.dataset.i]; close();
      if(x.type==='coverage') schedOpenDay(x.d);
      else if(x.type==='hours') scGoRow(x);
      else schedOpenCell(x.e.id,dateKey(x.d));
    }));
  });
}

/* ---- interactions ---- */
(function setupScheduleInteractions(){
  const grid=document.getElementById('schedGrid'), month=document.getElementById('schedMonthGrid');
  grid.addEventListener('click',e=>{
    const td=e.target.closest('td.sc-cell'); if(td){ schedOpenCell(td.dataset.e,td.dataset.d); return; }
    const dd=e.target.closest('[data-day]'); if(dd) schedOpenDay(parseKey(dd.dataset.day));
  });
  grid.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ') && e.target.matches('td.sc-cell')){ e.preventDefault(); schedOpenCell(e.target.dataset.e,e.target.dataset.d); }
  });
  month.addEventListener('click',e=>{ const c=e.target.closest('[data-day]'); if(c) schedOpenDay(parseKey(c.dataset.day)); });
  month.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ') && e.target.matches('[data-day]')){ e.preventDefault(); schedOpenDay(parseKey(e.target.dataset.day)); } });

  let src=null;
  grid.addEventListener('dragstart',e=>{
    const ch=e.target.closest('.sched-chip[draggable]'); if(!ch) return;
    src={e:ch.dataset.e,d:ch.dataset.d};
    e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',src.e+'|'+src.d);
    ch.classList.add('dragging');
  });
  grid.addEventListener('dragend',()=>{ src=null; grid.querySelectorAll('.dragging,.drop-ok').forEach(x=>x.classList.remove('dragging','drop-ok')); });
  grid.addEventListener('dragover',e=>{
    const td=e.target.closest('td.sc-cell'); if(!td||!src) return;
    e.preventDefault(); grid.querySelectorAll('.drop-ok').forEach(x=>{ if(x!==td) x.classList.remove('drop-ok'); }); td.classList.add('drop-ok');
  });
  grid.addEventListener('drop',e=>{
    const td=e.target.closest('td.sc-cell'); if(!td||!src) return; e.preventDefault();
    const e1=employees.find(x=>x.id===src.e), d1=parseKey(src.d), e2=employees.find(x=>x.id===td.dataset.e), d2=parseKey(td.dataset.d);
    if(e1.id===e2.id && src.d===td.dataset.d) return;
    const lv=scLeave(e2,d2);
    if(lv&&lv.status==='approved'){ scSnack(`${e2.name} is on approved leave on ${scLabel(d2)}`); return; }
    const s1=scShift(e1,d1), s2=scShift(e2,d2);
    scPush(); scSet(e1,d1,s2); scSet(e2,d2,s1); scSave(); renderSchedule();
    scSnack(e1.id===e2.id ? (s2?`Swapped ${scLabel(d1)} ↔ ${scLabel(d2)}`:`Moved to ${scLabel(d2)}`) : (s2?`Swapped ${e1.name} ↔ ${e2.name}`:`Reassigned to ${e2.name}`), true);
  });

  document.getElementById('schedSummary').addEventListener('click',e=>{ if(e.target.closest('#schedIssuesBtn')) schedOpenIssues(); });
  document.getElementById('schedUndoBtn').addEventListener('click',scUndo);
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z' && document.getElementById('page-schedule').classList.contains('active') && !e.target.matches('input,textarea,select')){ e.preventDefault(); scUndo(); }
  });
})();


/* =========================================================
   SCHEDULE — who is on now, filters, plan tools, publish,
   swap requests, exports
========================================================= */
let schedFilter={q:'',dept:'',shift:0,flag:''};
const SC_PUB_KEY='pulse_shift_published_v1', SC_SWAP_KEY='pulse_shift_swaps_v1';
let schedPub={}, schedSwaps=[];
try{ schedPub=JSON.parse(localStorage.getItem(SC_PUB_KEY)||'{}')||{}; }catch(_){ schedPub={}; }
try{ schedSwaps=JSON.parse(localStorage.getItem(SC_SWAP_KEY)||'[]')||[]; }catch(_){ schedSwaps=[]; }
const scPubSave=()=>{ try{ localStorage.setItem(SC_PUB_KEY,JSON.stringify(schedPub)); }catch(_){} };
const scSwapSave=()=>{ try{ localStorage.setItem(SC_SWAP_KEY,JSON.stringify(schedSwaps)); }catch(_){} };
const scT=t=>t?SHIFT_TYPES[t]:{label:'Day off',time:'No shift',color:'var(--line)'};
const scRangeLabel=days=>scheduleViewMode==='month'
  ? days[0].toLocaleDateString('en-US',{month:'long',year:'numeric'})
  : days[0].toLocaleDateString('en-US',{month:'short',day:'numeric'})+' – '+days[days.length-1].toLocaleDateString('en-US',{month:'short',day:'numeric'});
const scFmt12=h=>{ const x=((h%24)+24)%24, hh=Math.floor(x), mm=Math.round((x-hh)*60); return ((hh%12)||12)+':'+String(mm).padStart(2,'0')+' '+(hh<12?'AM':'PM'); };

/* ---------- filters ---------- */
function scBaseActive(){ return !!(schedFilter.q.trim()||schedFilter.dept); }
function scFilterActive(){ return scBaseActive()||!!schedFilter.shift||!!schedFilter.flag; }
function scBaseEmployees(){
  const q=schedFilter.q.trim().toLowerCase();
  return employees.filter(e=>{
    if(schedFilter.dept && e.dept!==schedFilter.dept) return false;
    if(q && !(e.name.toLowerCase().includes(q)||e.role.toLowerCase().includes(q))) return false;
    return true;
  });
}
function scEmpFlagIds(days){
  const ids=new Set();
  if(schedFilter.flag==='issues') scIssues(days).forEach(x=>{ if(x.e) ids.add(x.e.id); });
  else if(schedFilter.flag==='leave') employees.forEach(e=>{ if(days.some(d=>scLeave(e,d))) ids.add(e.id); });
  return ids;
}
function scFilteredEmployees(skipShift){
  const days=scVisibleDays(); let list=scBaseEmployees();
  if(schedFilter.shift && !skipShift) list=list.filter(e=>days.some(d=>scEff(e,d)===schedFilter.shift));
  if(schedFilter.flag){ const ids=scEmpFlagIds(days); list=list.filter(e=>ids.has(e.id)); }
  return list;
}
function scIssuesView(days){
  const all=scIssues(days);
  if(!scFilterActive()) return all;
  const ids=new Set(scFilteredEmployees().map(e=>e.id));
  return all.filter(x=> x.type==='coverage'
    ? (!scBaseActive() && !schedFilter.flag && (!schedFilter.shift || schedFilter.shift===x.t))
    : ids.has(x.e.id));
}
function scFillDepts(){
  const sel=document.getElementById('schedDept'); if(!sel) return;
  const depts=[...new Set(employees.map(e=>e.dept))].sort();
  if(sel.options.length-1===depts.length) return;
  sel.innerHTML='<option value="">All departments</option>'+depts.map(d=>`<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('');
  sel.value=schedFilter.dept;
}

/* ---------- who is on now ---------- */
function scNowStatus(){
  const now=new Date(), h=now.getHours()+now.getMinutes()/60, today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const on=[], soon=[], ending=[];
  scBaseEmployees().forEach(e=>{
    const t=scEff(e,today), yN=scEff(e,addDays(today,-1))===3;
    let onNow=false, left=0;
    if(yN && h<6){ onNow=true; left=6-h; }
    else if(t===1 && h>=6 && h<14){ onNow=true; left=14-h; }
    else if(t===2 && h>=14 && h<22){ onNow=true; left=22-h; }
    else if(t===3 && h>=22){ onNow=true; left=30-h; }
    if(onNow){ const sh=(yN&&h<6)?3:t; on.push({e,t:sh,left}); if(left<=2) ending.push({e,t:sh,left}); }
    else if(t){ const until=SC_START[t]-h; if(until>0 && until<=2) soon.push({e,t,until}); }
  });
  return {now,on,soon,ending};
}
function scRenderNow(){
  const box=document.getElementById('schedNow'); if(!box) return;
  const st=scNowStatus(), avs=st.on.slice(0,6).map(x=>`<span style="background:${x.e.color}" title="${escHtml(x.e.name)}">${escHtml(initials(x.e.name))}</span>`).join('');
  const chip=(k,txt)=>`<button class="sc-nowchip" type="button" data-now="${k}">${txt}</button>`;
  box.innerHTML=`<span class="sc-nowtitle"><i></i>Who’s on now${scBaseActive()?' · filtered':''}</span>`+
    (st.on.length?chip('on',`<span class="sc-avs">${avs}</span><span><b>${st.on.length}</b> on shift</span>`):'<span class="sc-nowtime" style="margin:0">No one is on shift right now</span>')+
    (st.soon.length?chip('soon',`⏳ <b>${st.soon.length}</b> starting within 2h`):'')+
    (st.ending.length?chip('ending',`🔚 <b>${st.ending.length}</b> ending within 2h`):'')+
    `<span class="sc-nowtime">${st.now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</span>`;
}
function scOpenNow(kind){
  const st=scNowStatus(), list=kind==='soon'?st.soon:kind==='ending'?st.ending:st.on;
  const title=kind==='soon'?'Starting soon':kind==='ending'?'Ending soon':'On shift now';
  const fmtLeft=m=>{ const mins=Math.max(1,Math.round(m*60)); return mins>=60?Math.floor(mins/60)+'h '+(mins%60)+'m':mins+'m'; };
  const html=list.length?list.map(x=>`<button class="hc-row" type="button" data-e="${x.e.id}">
      <span class="hc-avatar" style="background:${x.e.color}">${escHtml(initials(x.e.name))}</span>
      <div class="hc-main"><strong>${escHtml(x.e.name)}</strong><small>${scT(x.t).label} · ${scT(x.t).time}</small></div>
      <span class="hc-pct" style="font-weight:600;color:var(--ink-soft)">${kind==='soon'?'in '+fmtLeft(x.until):fmtLeft(x.left)+' left'}</span></button>`).join(''):'<div class="hc-empty">Nobody in this group right now.</div>';
  window.__hcDialog(title, scLabel(new Date()), html, (body,close)=>{
    body.querySelectorAll('[data-e]').forEach(r=>r.addEventListener('click',()=>{ close(); schedOpenCell(r.dataset.e,dateKey(new Date())); }));
  });
}

/* ---------- pre-render hook ---------- */
function scPreRender(){
  scFillDepts();
  const fc=document.getElementById('schedFCount'), cl=document.getElementById('schedClearFilters');
  if(fc){ const act=scFilterActive(); fc.textContent = act ? `Showing ${scFilteredEmployees().length} of ${employees.length} employees` : ''; cl.hidden=!act; }
  const g=document.getElementById('schedGrid'); if(g) g.dataset.sf = schedFilter.shift;
  scRenderNow(); scRenderPub();
}

/* ---------- plan tools ---------- */
function scApply(label,fn){
  const days=scVisibleDays(); scPush();
  const before=JSON.stringify(schedOverrides);
  const info=fn(days)||'';
  if(JSON.stringify(schedOverrides)===before){ schedUndo.pop(); scSnack(info||('Nothing to change in '+scRangeLabel(days))); return; }
  scSave(); renderSchedule(); scSnack(label+(info?' · '+info:''),true);
}
function scPlan(kind){
  const edges=days=>{ const out=[], a=addDays(scMonday(days[0]),-1), z=addDays(scMonday(days[days.length-1]),7); for(let d=a; d<=z; d=addDays(d,1)) out.push(d); return out; };
  if(kind==='copy') return scApply('Copied from the previous week',days=>{
    edges(days).forEach(d=>employees.forEach(e=>{ const lv=scLeave(e,d); if(lv&&lv.status==='approved') return; scSet(e,d,scShift(e,addDays(d,-7))); }));
    return 'edge days aligned';
  });
  if(kind==='rotate') return scApply('Applied balanced rotation',days=>{
    const PAT=[1,1,2,2,3,3,0];
    edges(days).forEach(d=>{ const dn=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
      employees.forEach((e,j)=>{ const lv=scLeave(e,d); if(lv&&lv.status==='approved') return; scSet(e,d,PAT[(dn+j)%7]); }); });
    return 'edge days aligned';
  });
  if(kind==='reset') return scApply('Reset to default',days=>{
    days.forEach(d=>employees.forEach(e=>{ delete schedOverrides[e.id+'|'+dateKey(d)]; }));
  });
  if(kind==='fill') return scApply('Auto-filled coverage',days=>{
    let filled=0, left=0;
    days.forEach(d=>[1,2,3].forEach(t=>{
      let n=employees.filter(e=>scEff(e,d)===t).length;
      while(n<SC_MIN_COVER){
        const c=employees.filter(e=>!scLeave(e,d) && scEff(e,d)===0 && scIssuesIf(e,d,t).length===0)
          .sort((a,b)=>scWeekHours(a,scMonday(d))-scWeekHours(b,scMonday(d)))[0];
        if(!c){ left+=SC_MIN_COVER-n; break; }
        scSet(c,d,t); filled++; n++;
      }
    }));
    if(!filled && left) return `No one is free without breaking rest rules (${left} gap${left>1?'s':''}). Try Balanced rotation.`;
    return `${filled} filled`+(left?`, ${left} still short`:'');
  });
}

/* ---------- publish ---------- */
const scEmpHash=(e,days)=>days.map(d=>scEff(e,d)).join('');
const scPubKeyFor=days=>scheduleViewMode+':'+dateKey(days[0]);
function scPubState(){
  const days=scVisibleDays(), rec=schedPub[scPubKeyFor(days)];
  if(!rec) return {days,state:'draft',changed:employees.slice()};
  const changed=employees.filter(e=>rec.emp[e.id]!==scEmpHash(e,days));
  return {days,rec,state:changed.length?'changed':'published',changed};
}
function scRenderPub(){
  const el=document.getElementById('schedPubStatus'); if(!el) return;
  const st=scPubState();
  if(st.state==='draft'){ el.className='sc-pubstatus'; el.textContent='Draft · not published'; }
  else if(st.state==='published'){ el.className='sc-pubstatus ok'; el.textContent='✓ Published '+new Date(st.rec.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}); }
  else { el.className='sc-pubstatus warn'; el.textContent=`● ${st.changed.length} changed since publish`; }
}
function scOpenPublish(){
  const st=scPubState(), days=st.days, label=scRangeLabel(days), iss=scIssues(days);
  let shifts=0; days.forEach(d=>employees.forEach(e=>{ if(scEff(e,d)) shifts++; }));
  const none=st.state==='published';
  const html=`
    <div class="sc-kv"><div><b>${st.changed.length}</b><small>to notify</small></div><div><b>${shifts}</b><small>shifts</small></div><div><b style="color:${iss.length?'#d0586c':'#2f8a59'}">${iss.length}</b><small>open issues</small></div></div>
    ${iss.length?`<div class="sc-note pend">⚠ This roster still has ${iss.length} unresolved issue${iss.length>1?'s':''}. You can publish anyway, or review them first.</div>`:''}
    ${none?'<div class="hc-empty">Everyone already has the latest roster for this range.</div>':`
      <div class="hc-sec">Employees who will be notified</div>
      ${st.changed.map(e=>`<div class="hc-row" style="cursor:default"><span class="hc-avatar" style="background:${e.color}">${escHtml(initials(e.name))}</span><div class="hc-main"><strong>${escHtml(e.name)}</strong><small>${days.filter(d=>scEff(e,d)).length} shifts · ${days.filter(d=>scEff(e,d)).length*8}h</small></div><span class="hc-pct" style="font-weight:600;color:var(--ink-soft)">${st.rec?'updated':'new'}</span></div>`).join('')}`}
    <button class="sc-primary" type="button" data-pub style="margin-top:12px"${none?' disabled':''}>Publish &amp; notify ${st.changed.length||''}</button>`;
  window.__hcDialog('Publish schedule', label, html, (body,close)=>{
    const b=body.querySelector('[data-pub]'); if(!b||none) return;
    b.addEventListener('click',()=>{
      const rec={at:Date.now(),emp:{}}; employees.forEach(e=>{ rec.emp[e.id]=scEmpHash(e,days); });
      schedPub[scPubKeyFor(days)]=rec; scPubSave();
      window.__pushNotification({ cat:'reminder', title:'Schedule published', message:`${label} roster was sent to ${st.changed.length} employee${st.changed.length>1?'s':''}.`, tag:'Published', tone:'ok' });
      close(); scRenderPub(); scSnack(`Published ${label} · ${st.changed.length} notified`);
    });
  });
}

/* ---------- swap requests (needs approval) ---------- */
function scSwapHTML(e,d,cur,appr){
  if(appr) return '';
  const opts=employees.filter(x=>x.id!==e.id).map(x=>({x,t:scEff(x,d)})).filter(o=>o.t && o.t!==cur);
  if(!opts.length) return '';
  return `<div class="hc-sec">Request a swap</div><div class="sc-swaprow">
    <select id="scSwapSel" aria-label="Swap with">${opts.map(o=>`<option value="${o.x.id}">${escHtml(o.x.name)} — ${scT(o.t).label} ${scT(o.t).time}</option>`).join('')}</select>
    <button class="ac-btn" type="button" data-swapreq>Send request</button></div>
    <small style="display:block;margin-top:6px;color:var(--ink-soft)">The swap only happens after approval from the “swap requests” list.</small>`;
}
function scWireSwap(body,close,e,d){
  const b=body.querySelector('[data-swapreq]'); if(!b) return;
  b.addEventListener('click',()=>{
    const bid=body.querySelector('#scSwapSel').value, key=dateKey(d);
    if(schedSwaps.some(r=>r.a===e.id&&r.b===bid&&r.day===key)){ close(); scSnack('That swap is already waiting for approval'); return; }
    schedSwaps.push({id:'sw'+Date.now(),a:e.id,b:bid,day:key}); scSwapSave();
    close(); scRenderSummary(); scSnack('Swap request sent for approval');
  });
}
function scSwapChipHTML(){
  return schedSwaps.length?`<button class="sc-swapchip" id="schedSwapBtn" type="button">🔁 ${schedSwaps.length} swap request${schedSwaps.length>1?'s':''}</button>`:'';
}
function scOpenSwaps(){
  const html=schedSwaps.length?schedSwaps.map(r=>{
    const a=employees.find(x=>x.id===r.a), b=employees.find(x=>x.id===r.b); if(!a||!b) return '';
    const d=parseKey(r.day), ta=scEff(a,d), tb=scEff(b,d);
    return `<div class="hc-row" style="cursor:default;flex-wrap:wrap"><div class="hc-main"><strong>${escHtml(a.name)} ↔ ${escHtml(b.name)}</strong>
      <small>${scLabel(d)} · ${scT(ta).label} ↔ ${scT(tb).label}</small></div>
      <button class="ac-btn" type="button" data-ok="${r.id}">Approve</button><button class="ac-btn" type="button" data-no="${r.id}">Decline</button></div>`; }).join(''):'<div class="hc-empty">No swap requests waiting.</div>';
  window.__hcDialog('Swap requests','Approve to apply the swap to the roster',html,(body,close)=>{
    body.querySelectorAll('[data-ok]').forEach(x=>x.addEventListener('click',()=>{
      const r=schedSwaps.find(q=>q.id===x.dataset.ok); if(!r) return;
      const a=employees.find(q=>q.id===r.a), b=employees.find(q=>q.id===r.b), d=parseKey(r.day);
      if(scLeave(a,d)?.status==='approved'||scLeave(b,d)?.status==='approved'){ scSnack('One of them is on approved leave that day'); return; }
      const ta=scShift(a,d), tb=scShift(b,d); scPush(); scSet(a,d,tb); scSet(b,d,ta); scSave();
      schedSwaps=schedSwaps.filter(q=>q.id!==r.id); scSwapSave(); close(); renderSchedule(); scSnack(`Swap approved: ${a.name} ↔ ${b.name}`,true);
    }));
    body.querySelectorAll('[data-no]').forEach(x=>x.addEventListener('click',()=>{
      schedSwaps=schedSwaps.filter(q=>q.id!==x.dataset.no); scSwapSave(); close(); scRenderSummary(); scSnack('Swap request declined');
    }));
  });
}

/* ---------- exports ---------- */
function scDownload(name,text,type){
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function scExportCSV(){
  const days=scVisibleDays(), q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const lines=[['Employee','Department','Date','Day','Shift','Start','End','Hours','Status'].map(q).join(',')];
  scFilteredEmployees().forEach(e=>days.forEach(d=>{
    const lv=scLeave(e,d), t=scEff(e,d), appr=lv&&lv.status==='approved';
    if(schedFilter.shift && t!==schedFilter.shift) return;
    lines.push([e.name,e.dept,dateKey(d),d.toLocaleDateString('en-US',{weekday:'long'}),t?SHIFT_TYPES[t].label:'',t?scFmt12(SC_START[t]):'',t?scFmt12(SC_END[t]):'',t?8:0,
      appr?`Leave (${lv.type})`:(t?'Scheduled':'Off')].map(q).join(','));
  }));
  const name=`schedule_${dateKey(days[0])}_${dateKey(days[days.length-1])}.csv`;
  scDownload(name,'\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8'); scSnack('Downloaded '+name);
}
function scOpenICS(){
  const html=`<div class="sc-formrow">Employee<select id="icsEmp">${(scFilteredEmployees(true).length?scFilteredEmployees(true):employees).map(e=>`<option value="${e.id}">${escHtml(e.name)}</option>`).join('')}</select></div>
    <div class="sc-formrow">Range<select id="icsRange"><option value="view">What is shown now (${escHtml(scRangeLabel(scVisibleDays()))})</option><option value="30">Next 30 days</option></select></div>
    <button class="sc-primary" type="button" data-ics>Download .ics</button>
    <small style="display:block;margin-top:8px;color:var(--ink-soft)">Open the file on a phone or computer to add the shifts to a calendar app. Times are local, without a time zone.</small>`;
  window.__hcDialog('Calendar export','Add shifts to a phone or desktop calendar',html,(body,close)=>{
    body.querySelector('[data-ics]').addEventListener('click',()=>{
      const e=employees.find(x=>x.id===body.querySelector('#icsEmp').value);
      const days=body.querySelector('#icsRange').value==='30'?[...Array(30)].map((_,i)=>addDays(new Date(realToday.getFullYear(),realToday.getMonth(),realToday.getDate()),i)):scVisibleDays();
      const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
      const f=dt=>dt.getFullYear()+String(dt.getMonth()+1).padStart(2,'0')+String(dt.getDate()).padStart(2,'0')+'T'+String(dt.getHours()).padStart(2,'0')+String(dt.getMinutes()).padStart(2,'0')+'00';
      const ev=[]; days.forEach(d=>{ const t=scEff(e,d); if(!t) return;
        ev.push(['BEGIN:VEVENT',`UID:${e.id}-${dateKey(d)}@pulse`,`DTSTAMP:${stamp}`,`DTSTART:${f(new Date(d.getFullYear(),d.getMonth(),d.getDate(),SC_START[t]))}`,`DTEND:${f(new Date(d.getFullYear(),d.getMonth(),d.getDate(),SC_END[t]))}`,`SUMMARY:${SHIFT_TYPES[t].label} shift`,`DESCRIPTION:${SHIFT_TYPES[t].time} · ${e.name}`,'END:VEVENT'].join('\r\n')); });
      if(!ev.length){ scSnack('No shifts to export in that range'); return; }
      const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pulse//Schedule//EN','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n');
      const name=`${e.name.toLowerCase().replace(/\s+/g,'-')}_shifts.ics`;
      scDownload(name,txt,'text/calendar;charset=utf-8'); close(); scSnack(`Downloaded ${name} · ${ev.length} shifts`);
    });
  });
}

/* ---------- wiring ---------- */
(function setupScheduleExtras(){
  const menus=[['schedPlanBtn','schedPlanMenu'],['schedExportBtn','schedExportMenu']].map(([b,m])=>[document.getElementById(b),document.getElementById(m)]);
  const closeAll=()=>menus.forEach(([b,m])=>{ m.hidden=true; b.setAttribute('aria-expanded','false'); });
  menus.forEach(([b,m])=>{
    b.addEventListener('click',ev=>{ ev.stopPropagation(); const open=m.hidden; closeAll(); if(open){ m.hidden=false; b.setAttribute('aria-expanded','true'); } });
    m.addEventListener('click',ev=>ev.stopPropagation());
  });
  document.addEventListener('click',closeAll);
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape') closeAll(); });

  document.getElementById('schedPlanMenu').addEventListener('click',ev=>{ const b=ev.target.closest('[data-plan]'); if(!b) return; closeAll(); scPlan(b.dataset.plan); });
  document.getElementById('schedExportMenu').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-exp]'); if(!b) return; closeAll();
    if(b.dataset.exp==='pdf') window.print(); else if(b.dataset.exp==='csv') scExportCSV(); else scOpenICS();
  });
  document.getElementById('schedPublishBtn').addEventListener('click',scOpenPublish);
  document.getElementById('schedNow').addEventListener('click',ev=>{ const b=ev.target.closest('[data-now]'); if(b) scOpenNow(b.dataset.now); });
  document.getElementById('schedSummary').addEventListener('click',ev=>{ if(ev.target.closest('#schedSwapBtn')) scOpenSwaps(); });

  document.getElementById('schedSearch').addEventListener('input',ev=>{ schedFilter.q=ev.target.value; renderSchedule(); });
  document.getElementById('schedDept').addEventListener('change',ev=>{ schedFilter.dept=ev.target.value; renderSchedule(); });
  document.getElementById('schedShiftChips').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-t]'); if(!b) return; schedFilter.shift=+b.dataset.t;
    document.querySelectorAll('#schedShiftChips .pf-chip-btn').forEach(x=>x.classList.toggle('active',x===b)); renderSchedule();
  });
  document.getElementById('schedFlagChips').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-f]'); if(!b) return;
    schedFilter.flag = schedFilter.flag===b.dataset.f ? '' : b.dataset.f;
    document.querySelectorAll('#schedFlagChips .pf-chip-btn').forEach(x=>x.classList.toggle('active',x.dataset.f===schedFilter.flag)); renderSchedule();
  });
  document.getElementById('schedClearFilters').addEventListener('click',()=>{
    schedFilter={q:'',dept:'',shift:0,flag:''};
    document.getElementById('schedSearch').value=''; document.getElementById('schedDept').value='';
    document.querySelectorAll('#schedShiftChips .pf-chip-btn').forEach(x=>x.classList.toggle('active',x.dataset.t==='0'));
    document.querySelectorAll('#schedFlagChips .pf-chip-btn').forEach(x=>x.classList.remove('active')); renderSchedule();
  });
  setInterval(()=>{ if(document.getElementById('page-schedule').classList.contains('active')) scRenderNow(); },60000);
})();

document.getElementById('schedViewToggle').addEventListener('click', e=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  scheduleViewMode = btn.dataset.view;
  document.querySelectorAll('#schedViewToggle button').forEach(b=>b.classList.toggle('active', b===btn));
  renderSchedule();
});
document.getElementById('schedTodayBtn').addEventListener('click', ()=>{
  const d = new Date(realToday);
  const day = d.getDay();
  d.setDate(d.getDate() - day + 1); d.setHours(0,0,0,0);
  scheduleWeekStart = d;
  renderSchedule();
});
document.getElementById('schedPrevBtn').addEventListener('click', ()=>{ scheduleWeekStart = addDays(scheduleWeekStart,-7); renderSchedule(); });
document.getElementById('schedNextBtn').addEventListener('click', ()=>{ scheduleWeekStart = addDays(scheduleWeekStart,7); renderSchedule(); });


function orgNodeHTML(e, isRoot){
  if(isRoot) return `<div class="org-node root"><div class="org-node-avatar" style="background:rgba(255,255,255,.25)">HR</div><div class="org-node-name">HR Admin</div><div class="org-node-role">Pulse Workspace</div></div>`;
  return `<div class="org-node" data-id="${e.id}"><div class="org-node-avatar" style="background:${e.color}">${avatarVisual(e)}</div><div class="org-node-name">${escHtml(e.name)}</div><div class="org-node-role">${deptEmoji(e.dept)} ${escHtml(e.role)}</div></div>`;
}

function renderProjectTimeline(){
  const rangeStart = addDays(realToday,-90), rangeEnd = addDays(realToday,90);
  const totalMs = rangeEnd - rangeStart;
  const pct = d => Math.max(0,Math.min(100,(d-rangeStart)/totalMs*100));

  // month axis labels
  let axisHTML='';
  let cursor = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
  while(cursor <= rangeEnd){
    axisHTML += `<span style="left:${pct(cursor)}%">${cursor.toLocaleString('en-US',{month:'short'})}</span>`;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth()+1, 1);
  }

  const STATUS_DUR = { 'Planning':90, 'In Progress':60, 'Needs Review':30, 'Completed':20 };
  const rows = projects.map(p=>{
    const end = new Date(p.deadline);
    const dur = STATUS_DUR[p.status] || 45;
    const start = addDays(end, -dur);
    const sc = PROJ_STATUS_COLOR[p.status];
    const left = pct(start), right = pct(end);
    return `<div class="gantt-row">
      <div class="gantt-label" title="${escHtml(p.name)}">${escHtml(p.name)}</div>
      <div class="gantt-track">
        <div class="gantt-bar" data-id="${p.id}" style="left:${left}%;width:${Math.max(1.5,right-left)}%;background:${sc.c}" title="${escHtml(p.name)}: ${p.status}"></div>
      </div>
    </div>`;
  }).join('');

  // merged company milestones: new hires + completed projects
  const milestones=[];
  employees.forEach(e=>{ if(e.joinedDate>=rangeStart && e.joinedDate<=rangeEnd) milestones.push({ d:e.joinedDate, ic:'🎉', label:e.name+' joined' }); });
  projects.forEach(p=>{ if(p.status==='Completed'){ const d=new Date(p.deadline); if(d>=rangeStart&&d<=rangeEnd) milestones.push({ d, ic:'🏁', label:p.name+' completed' }); } });

  const milestoneHTML = milestones.map(m=>
    `<span class="milestone-dot" style="left:${pct(m.d)}%" title="${m.label} — ${m.d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}">${m.ic}</span>`
  ).join('');

  document.getElementById('projTimeline').innerHTML = `
    <div class="gantt-axis">${axisHTML}</div>
    <div style="position:relative;">
      <div class="gantt-today" style="left:${pct(realToday)}%"></div>
      ${rows}
    </div>
    <div class="milestone-row"><div class="milestone-track">${milestoneHTML}</div></div>
    <div class="gantt-legend">
      <span>🎉 New hire</span><span>🏁 Project completed</span><span style="color:var(--rose);">┃ Today</span>
    </div>
  `;
  document.querySelectorAll('.gantt-bar').forEach(el=>{
    el.addEventListener('click',()=>openProjectDetail(el.dataset.id));
  });
}

function renderOrgChart(){
  const leads = employees.filter(e=>!MANAGER_MAP[e.id]);
  const reportsOf = id => employees.filter(e=>MANAGER_MAP[e.id]===id);

  const branches = leads.map(lead=>{
    const reports = reportsOf(lead.id);
    return `<div class="org-branch">
      <div class="org-node-wrap">${orgNodeHTML(lead,false)}</div>
      ${reports.length ? `<div class="org-reports">${reports.map(r=>`<div class="org-node-wrap">${orgNodeHTML(r,false)}</div>`).join('')}</div>` : ''}
    </div>`;
  }).join('');

  document.getElementById('empOrgChart').innerHTML = `
    <div class="org-tree">
      <div class="org-node-wrap">${orgNodeHTML(null,true)}</div>
      <div class="org-level">${branches}</div>
    </div>
  `;

  document.querySelectorAll('#empOrgChart .org-node[data-id]').forEach(el=>{
    el.addEventListener('click',()=>openEmployeeDetail(el.dataset.id));
  });
}

