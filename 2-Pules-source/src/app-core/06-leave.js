/* @file 06-leave.js — Leave management page */
/* =========================================================
   LEAVE MANAGEMENT
========================================================= */

let leaveRequests = [
  { id:'lv1', emp:'layla', type:'Annual', start:addDays(realToday,5), days:2, status:'pending' },
  { id:'lv2', emp:'farah', type:'Sick', start:addDays(realToday,-2), days:1, status:'approved' },
  { id:'lv3', emp:'rana', type:'Annual', start:addDays(realToday,12), days:4, status:'pending' },
  { id:'lv4', emp:'khalid', type:'Unpaid', start:addDays(realToday,20), days:3, status:'pending' },
  { id:'lv5', emp:'dana', type:'Annual', start:addDays(realToday,-10), days:2, status:'rejected' },
  { id:'lv6', emp:'tariq', type:'Sick', start:addDays(realToday,1), days:1, status:'approved' }
];

let leaveFilter = 'all';

function renderLeave(){
  window.__schedReady=true; renderSchedule();
  const pending = leaveRequests.filter(r=>r.status==='pending').length;
  const approved = leaveRequests.filter(r=>r.status==='approved').length;
  const rejected = leaveRequests.filter(r=>r.status==='rejected').length;
  const isActive = s => leaveFilter===s ? ' active' : '';
  document.getElementById('leaveStatRow').innerHTML = `
    <div class="leave-stat-card${isActive('pending')}" data-filter="pending"><div class="leave-stat-num">${pending}</div><div class="leave-stat-label">Pending</div></div>
    <div class="leave-stat-card${isActive('approved')}" data-filter="approved"><div class="leave-stat-num">${approved}</div><div class="leave-stat-label">Approved</div></div>
    <div class="leave-stat-card${isActive('rejected')}" data-filter="rejected"><div class="leave-stat-num">${rejected}</div><div class="leave-stat-label">Rejected</div></div>
  `;
  document.querySelectorAll('.leave-stat-card').forEach(el=>{
    el.addEventListener('click', ()=>{
      leaveFilter = leaveFilter===el.dataset.filter ? 'all' : el.dataset.filter;
      renderLeave();
    });
  });

  const filtered = leaveFilter==='all' ? leaveRequests : leaveRequests.filter(r=>r.status===leaveFilter);
  const sorted = [...filtered].sort((a,b)=> (a.status==='pending'?0:1) - (b.status==='pending'?0:1) || a.start-b.start);
  if(sorted.length===0){ document.getElementById('leaveList').innerHTML = '<div class="action-empty">No requests here.</div>'; return; }
  document.getElementById('leaveList').innerHTML = sorted.map(r=>{
    const e = employees.find(x=>x.id===r.emp);
    if(!e) return '';
    const end = addDays(r.start, r.days-1);
    return `<div class="leave-row" data-id="${r.id}">
      <div class="leave-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div class="leave-body">
        <div class="leave-name">${escHtml(e.name)}</div>
        <div class="leave-meta">${r.start.toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${end.toLocaleDateString('en-US',{month:'short',day:'numeric'})} · ${r.days} day${r.days>1?'s':''}</div>
      </div>
      <span class="leave-type-pill">${r.type}</span>
      ${r.status==='pending'
        ? `<div class="leave-actions"><button class="approve" data-act="approve" data-id="${r.id}">Approve</button><button class="reject" data-act="reject" data-id="${r.id}">Reject</button></div>`
        : `<span class="leave-status-pill ${r.status}">${r.status}</span>`
      }
    </div>`;
  }).join('');

  document.querySelectorAll('#leaveList button[data-act]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const r = leaveRequests.find(x=>x.id===btn.dataset.id);
      if(!r) return;
      r.status = btn.dataset.act==='approve' ? 'approved' : 'rejected';
      const e = employees.find(x=>x.id===r.emp);
      window.showUrgentToast(`${e.name}'s leave request ${r.status}`);
      renderLeave();
    });
  });
}
renderLeave();


