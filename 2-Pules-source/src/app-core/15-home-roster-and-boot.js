/* @file 15-home-roster-and-boot.js — Home: attendance roster, today, render everything, init */
/* =========================================================
   ATTENDANCE ROSTER
========================================================= */

let rosterFilter=null;
let rosterSearchQuery='';

document.getElementById('rosterSearch').addEventListener('input', (e)=>{
  rosterSearchQuery = e.target.value.trim().toLowerCase();
  renderRoster();
});

function computeRosterStatus(){
  return employees.map(e=>{
    const s=getTodayScenario(e);
    let status, label;
    if(s.checkIn==null){ status='absent'; label='Absent'; }
    else if(s.late){ status='late'; label='Late — checked in '+fmtTime(s.checkIn); }
    else{ status='present'; label='On time — checked in '+fmtTime(s.checkIn); }
    return Object.assign({}, e, { status, label });
  });
}

function renderRoster(){
  if(window.__renderWorkforce) window.__renderWorkforce();
  const data = computeRosterStatus();
  const counts={ present:0, late:0, absent:0 };
  data.forEach(d=>{ counts[d.status]++; });

  document.getElementById('rosterDate').textContent = realToday.toLocaleDateString('en-US',{ weekday:'long', month:'short', day:'numeric' });

  const badge = document.getElementById('rosterBadge');
  if(counts.absent===0 && counts.late===0){
    badge.textContent='Full attendance'; badge.style.background='var(--emerald-bg)'; badge.style.color='var(--emerald)';
  } else if(counts.absent>0){
    badge.textContent=counts.absent+' absent'; badge.style.background='var(--rose-bg)'; badge.style.color='var(--rose)';
  } else {
    badge.textContent=counts.late+' late'; badge.style.background='var(--amber-bg)'; badge.style.color='var(--amber)';
  }

  const chipDefs=[
    { key:'present', label:counts.present+' Present', color:'var(--emerald)', bg:'var(--emerald-bg)' },
    { key:'late', label:counts.late+' Late', color:'var(--amber)', bg:'var(--amber-bg)' },
    { key:'absent', label:counts.absent+' Absent', color:'var(--rose)', bg:'var(--rose-bg)' }
  ];

  document.getElementById('rosterChips').innerHTML = chipDefs.map(c=>`
    <div class="roster-chip ${rosterFilter===c.key?'active':''}" data-status="${c.key}" style="background:${c.bg};color:${c.color}">
      <span class="dot"></span>${c.label}
    </div>
  `).join('');

  document.querySelectorAll('.roster-chip').forEach(el=>{
    el.addEventListener('click',()=>{
      const key=el.dataset.status;
      rosterFilter = rosterFilter===key ? null : key;
      renderRoster();
    });
  });

  const statusColor={ present:'var(--emerald)', late:'var(--amber)', absent:'var(--rose)' };
  let rows = rosterFilter ? data.filter(d=>d.status===rosterFilter) : data;
  if(rosterSearchQuery){ rows = rows.filter(d=>d.name.toLowerCase().includes(rosterSearchQuery)); }
  const list = document.getElementById('rosterList');

  if(rows.length===0){
    list.innerHTML = `<div class="flow-empty">No employees in this view.</div>`;
    return;
  }

  list.innerHTML = rows.map(e=>`
    <div class="roster-row ${e.id===selectedEmpId?'selected':''}" data-emp="${e.id}">
      <span class="roster-status-dot" style="background:${statusColor[e.status]}"></span>
      <div class="roster-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div class="roster-name">${escHtml(e.name)}</div>
    </div>
  `).join('');

  document.querySelectorAll('.roster-row').forEach(el=>{
    el.addEventListener('click',()=>{ selectedEmpId=el.dataset.emp; renderEmpStrip(); renderFlow(); renderRoster(); });
  });
}

document.getElementById('rosterScrollUp').addEventListener('click',()=>{
  document.getElementById('rosterList').scrollBy({ top:-96, behavior:'smooth' });
});
document.getElementById('rosterScrollDown').addEventListener('click',()=>{
  document.getElementById('rosterList').scrollBy({ top:96, behavior:'smooth' });
});


/* =========================================================
   TODAY
========================================================= */

function renderTodayChip(){
  document.getElementById('todayChip').textContent = realToday.toLocaleDateString('en-US',{ weekday:'long', month:'long', day:'numeric', year:'numeric' });
}


/* =========================================================
   RENDER EVERYTHING (Home)
========================================================= */

function renderAll(){
  document.getElementById('heroDate').textContent = realToday.toLocaleDateString('en-US',{weekday:'long', month:'short', day:'numeric', year:'numeric'});
  renderEmpStrip();
  renderFlow();
  renderRoster();
  renderActionCenter();
  renderActivityLog();
  renderTeamPulse();
  renderPulseSurvey();
  renderUpcomingEvents();
  renderProjects();
}


/* =========================================================
   INIT (Home)
========================================================= */

renderTodayChip();
renderAll();


