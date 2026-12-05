/* @file 16-employees-page.js — Employees page: table, tabs, filters */
/* =========================================================
   EMPLOYEES MANAGEMENT PAGE
========================================================= */

const empStatusMeta = {
  active:    { label:'Active',     cls:'emp-status-active' },
  onleave:   { label:'On Leave',   cls:'emp-status-onleave' },
  warned:    { label:'Warned',     cls:'emp-status-warned' },
  suspended: { label:'Suspended',  cls:'emp-status-suspended' }
};

let empActiveTab='all';
let empSearchTerm='';
let empDeptFilter='all';

function isNewThisWeek(emp){
  if(!emp.joinedDate) return false;
  const diffDays = (realToday - emp.joinedDate) / 86400000;
  return diffDays >= 0 && diffDays <= 7;
}

function empTabCounts(){
  const counts = { all:employees.length, active:0, onleave:0, warned:0, suspended:0, new:0 };
  employees.forEach(e=>{
    counts[e.empStatus] = (counts[e.empStatus]||0)+1;
    if(isNewThisWeek(e)) counts.new++;
  });
  return counts;
}

function renderEmpTabs(){
  const counts = empTabCounts();
  const defs=[
    { key:'all', label:'All employees' },
    { key:'new', label:'New this week' },
    { key:'active', label:'Active' },
    { key:'onleave', label:'On Leave' },
    { key:'warned', label:'Warned' },
    { key:'suspended', label:'Suspended' }
  ];
  document.getElementById('empTabs').innerHTML = defs.map(d=>`
    <button class="emp-tab ${empActiveTab===d.key?'active':''}" data-tab="${d.key}">${d.label}<span class="count">(${counts[d.key]||0})</span></button>
  `).join('');

  document.querySelectorAll('.emp-tab').forEach(el=>{
    el.addEventListener('click',()=>{
      empActiveTab = el.dataset.tab;
      renderEmpTabs();
      renderEmpTable();
    });
  });
}

function populateEmpDeptFilter(){
  const sel = document.getElementById('empDeptFilter');
  const current = sel.value || empDeptFilter;
  const depts = [...new Set(employees.map(e=>e.dept))].sort();
  sel.innerHTML = `<option value="all">All departments</option>` + depts.map(d=>`<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('');
  if(depts.includes(current)) sel.value = current;
}

function populateWizardCompanySelect(){
  const sel = document.getElementById('wz-company');
  const names = [...new Set(employees.map(e=>e.company).filter(Boolean))];
  sel.innerHTML = names.map(n=>`<option value="${escHtml(n)}">${escHtml(n)}</option>`).join('') + `<option value="Unassigned">Unassigned</option>`;
}

function renderEmpTable(){
  populateEmpDeptFilter();

  const term = empSearchTerm.trim().toLowerCase();
  const rows = employees.filter(e=>{
    if(empActiveTab==='new'){ if(!isNewThisWeek(e)) return false; }
    else if(empActiveTab!=='all' && e.empStatus!==empActiveTab) return false;
    if(empDeptFilter!=='all' && e.dept!==empDeptFilter) return false;
    if(term){
      const skillMatch = (e.certs||[]).some(c=>c.toLowerCase().includes(term));
      if(!(e.name.toLowerCase().includes(term) || e.empId.toLowerCase().includes(term) || skillMatch)) return false;
    }
    return true;
  });

  const body = document.getElementById('empTableBody');
  const grid = document.getElementById('empCardGrid');

  if(rows.length===0){
    body.innerHTML = `<tr class="emp-empty-row"><td colspan="8">No employees match this view.</td></tr>`;
    grid.innerHTML = `<div class="action-empty">No employees match this view.</div>`;
    return;
  }

  const statusDot={ active:'var(--emerald)', warned:'var(--amber)', suspended:'var(--rose)', onleave:'var(--cobalt)' };
  const statusText={ active:'Active', warned:'Warned', suspended:'Suspended', onleave:'On Leave' };
  grid.innerHTML = rows.map(e=>{
    const phone = '+962 7'+seeded(e.id+'ph',10000000,99999999);
    return `<div class="emp-card" data-id="${e.id}">
      <span class="emp-card-status" style="background:${statusDot[e.empStatus]||statusDot.active}"></span>
      <div class="emp-card-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div class="emp-card-name">${escHtml(e.name)}</div>
      <div class="emp-card-role">${escHtml(e.role)}</div>
      <div class="emp-card-badges">
        <span class="emp-card-dept">${deptEmoji(e.dept)} ${escHtml(e.dept)}</span>
        <span class="emp-card-pill ${escHtml(e.empStatus)}">${statusText[e.empStatus]||'Active'}</span>
      </div>
      <div class="emp-card-contact"><span>✉</span>${escHtml(e.email)}</div>
      <div class="emp-card-contact"><span>☎</span>${escHtml(phone)}</div>
      ${e.certs && e.certs.length ? `<div class="emp-card-skills">${e.certs.slice(0,2).map(c=>`<span class="skill-tag">${c}</span>`).join('')}${e.certs.length>2?`<span class="skill-tag more">+${e.certs.length-2}</span>`:''}</div>` : ''}
      <div class="emp-card-foot">
        <div><span>Department</span><b>${deptEmoji(e.dept)} ${escHtml(e.dept)}</b></div>
        <div><span>Date of Joining</span><b>${escHtml(e.joined)}</b></div>
      </div>
    </div>`;
  }).join('');
  grid.querySelectorAll('.emp-card').forEach(el=>{
    el.addEventListener('click',()=>openEmployeeDetail(el.dataset.id));
  });

  body.innerHTML = rows.map(e=>{
    const meta = empStatusMeta[e.empStatus] || empStatusMeta.active;
    const warnBtn = e.empStatus==='suspended' ? '' : `<button class="emp-act-btn warn" data-act="warn" data-id="${e.id}">Warn</button>`;
    const suspendBtn = e.empStatus==='suspended'
      ? `<button class="emp-act-btn reactivate" data-act="reactivate" data-id="${e.id}">Reactivate</button>`
      : `<button class="emp-act-btn suspend" data-act="suspend" data-id="${e.id}">Suspend</button>`;

    return `<tr>
      <td>
        <div class="emp-row-user">
          <div class="emp-row-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
          <div>
            <div class="emp-row-name">${escHtml(e.name)}</div>
            <div class="emp-row-meta">${escHtml(e.role)}</div>
            <div class="emp-row-email">${escHtml(e.email)}</div>
          </div>
        </div>
      </td>
      <td><span class="emp-id-tag">${escHtml(e.empId)}</span></td>
      <td>${escHtml(e.dept)}</td>
      <td>${escHtml(e.company)}</td>
      <td>${escHtml(e.joined)}</td>
      <td>${escHtml(e.salary)}</td>
      <td><span class="emp-status-badge ${meta.cls}">${meta.label}</span></td>
      <td>
        <div class="emp-actions">
          <button class="emp-act-btn" data-act="view" data-id="${e.id}">View</button>
          ${warnBtn}
          ${suspendBtn}
          <button class="emp-act-btn del" data-act="delete" data-id="${e.id}">Delete</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  body.querySelectorAll('.emp-act-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{ handleEmpAction(btn.dataset.act, btn.dataset.id); });
  });
}

function handleEmpAction(act, id, fromDetail){
  const emp = employees.find(x=>x.id===id);
  if(!emp) return;

  if(act==='view'){
    openEmployeeDetail(id);
    return;
  } else if(act==='warn'){
    emp.empStatus='warned';
    showWizardToast(emp.name.split(' ')[0]+' has been warned.');
    logActivity('⚠️', emp.name+' was warned');
  } else if(act==='suspend'){
    emp.empStatus='suspended';
    showWizardToast(emp.name.split(' ')[0]+' has been suspended.');
    logActivity('⛔', emp.name+' was suspended');
  } else if(act==='reactivate'){
    emp.empStatus='active';
    showWizardToast(emp.name.split(' ')[0]+' is active again.');
    logActivity('✅', emp.name+' was reactivated');
  } else if(act==='delete'){
    if(confirm('Remove '+emp.name+' from the workforce?')){
      const idx = employees.findIndex(x=>x.id===id);
      employees.splice(idx,1);
      closeEmployeeDetail();
      if(selectedEmpId===id){ selectedEmpId = employees.length ? employees[0].id : null; }
      populateReportEmployeeSelect();
      logActivity('🗑', emp.name+' was removed from the workforce');
    } else { return; }
  }

  renderEmpTabs();
  renderEmpTable();
  if(act==='delete'){ renderEmpStrip(); renderRoster(); if(selectedEmpId) renderFlow(); }
  else if(fromDetail && document.getElementById('page-employee-profile').classList.contains('active')){ openEmployeeDetail(id); }
}


