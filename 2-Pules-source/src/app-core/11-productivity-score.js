/* @file 11-productivity-score.js — Home: productivity score card */
/* =========================================================
   PRODUCTIVITY SCORE
========================================================= */

function renderAttendanceOverview(){
  let onTime=0, late=0, absent=0;
  employees.forEach(emp=>{
    const record=getTodayScenario(emp);
    if(record.checkIn==null) absent++;
    else if(record.late) late++;
    else onTime++;
  });
  const total=employees.length;
  const present=onTime+late;
  const percentage=total ? Math.round(present/total*100) : 0;
  const todayProgressPercentage=65;
  const progressRing=document.getElementById('todayProgressRing');
  if(progressRing){ progressRing.style.setProperty('--pct', todayProgressPercentage); progressRing.dataset.pct=todayProgressPercentage; document.getElementById('todayProgressValue').textContent=todayProgressPercentage+'%'; }
  const arc=document.getElementById('attendanceOverviewArc');
  if(!arc) return;
  document.getElementById('attendanceOverviewPct').textContent='94%';
  document.getElementById('attendanceTotal').textContent='+4%';
  document.getElementById('attendancePresent').textContent='';
  document.getElementById('attendanceAbsent').textContent='';
  document.getElementById('attendanceLate').textContent='';
  arc.style.strokeDashoffset=283*(1-94/100);
}
renderAttendanceOverview();



function projectGalleryHTML(p){
  const sc = PROJ_STATUS_COLOR[p.status];
  const icon = projectIconMarkup(p);
  return `<div class="gallery-project-card" data-id="${p.id}">
    <div class="gallery-project-visual" style="background:linear-gradient(135deg, ${sc.c}18, ${sc.c}55)">${icon}</div>
    <div class="gallery-project-info"><strong>${escHtml(p.name)}</strong><span class="gallery-status" style="background:${sc.bg};color:${sc.c}">${p.status}</span><small>Deadline: ${p.deadline}</small></div>
  </div>`;
}

function renderProjStats(){
  const total=projects.length;
  const active=projects.filter(p=>p.status==='In Progress'||p.status==='Needs Review').length;
  const risk=projects.filter(projAtRisk).length;
  const avg=total?Math.round(projects.reduce((n,p)=>n+p.progress,0)/total):0;
  const tile=(l,v,sub)=>`<div class="pf-stat"><small>${l}</small><b>${v}</b><em>${sub}</em></div>`;
  document.getElementById('projStats').innerHTML =
    tile('Total projects',total,projects.filter(p=>p.status==='Completed').length+' completed')+
    tile('Active',active,'in progress or in review')+
    tile('At risk',risk,risk?'need attention':'all on track')+
    tile('Average progress',avg+'%','across all projects');
}
function renderProjFilters(){
  document.querySelectorAll('#projStatusChips .pf-chip-btn').forEach(b=>{
    const st=b.dataset.s, n=st==='all'?projects.length:projects.filter(p=>p.status===st).length;
    b.classList.toggle('active', projFilter.status===st);
    b.innerHTML = (b.dataset.label||(b.dataset.label=b.textContent.replace(/\d+$/,'').trim())) + `<b>${n}</b>`;
  });
  const sel=document.getElementById('projOwnerSel'), ids=[...new Set(projects.map(p=>{ const o=projOwner(p); return o&&o.id; }).filter(Boolean))];
  sel.innerHTML='<option value="">All owners</option>'+ids.map(id=>employees.find(e=>e.id===id)).sort((x,y)=>x.name.localeCompare(y.name)).map(e=>`<option value="${e.id}">${escHtml(e.name)}</option>`).join('');
  sel.value=projFilter.owner;
}
function renderProjects(){
  document.getElementById('projGallery').innerHTML = projects.slice(0,6).map(projectGalleryHTML).join('');
  document.getElementById('projGrid').innerHTML = projects.slice(0,6).map(projCardHTML).join('');
  const list=projFiltered();
  document.getElementById('projGridFull').innerHTML = list.length ? list.map(projFullCardHTML).join('') : '<div class="nf-empty" style="grid-column:1/-1">No projects match these filters.</div>';
  renderProjStats(); renderProjFilters();
  document.querySelectorAll('.proj-card').forEach(el=>{
    el.addEventListener('click',()=>openProjectDetail(el.dataset.id));
  });
  document.querySelectorAll('.gallery-project-card').forEach(el=>{
    el.addEventListener('click',()=>openProjectDetail(el.dataset.id));
  });
}

function fillProjectDetail(p){
  const sc=PROJ_STATUS_COLOR[p.status], o=projOwner(p), dl=projDaysLeft(p), pr=p.priority||'Medium';
  const tasks=projTasks(p), doneN=tasks.filter(t=>t.done).length;
  document.getElementById('pdName').textContent = p.name;
  document.getElementById('pdClient').textContent = p.client+' · Due '+p.deadline;
  const statusEl=document.getElementById('pdStatus'); statusEl.textContent=p.status; statusEl.style.background=sc.bg; statusEl.style.color=sc.c;
  const prEl=document.getElementById('pdPriority'); prEl.textContent=pr+' priority'; prEl.className='pf-prio inline '+pr.toLowerCase();
  const bar=document.getElementById('pdBar'); bar.style.width=p.progress+'%'; bar.style.background=sc.c;
  document.getElementById('pdFoot').innerHTML = `<span>${p.progress}% complete · ${doneN}/${tasks.length} tasks</span><span class="${p.hasIssue?'proj-issue':''}">${p.hasIssue?'⚠ At risk — ':''}Deadline ${escHtml(p.deadline)}</span>`;

  const risk=document.getElementById('pdRisk'), overdue = p.status!=='Completed' && dl!=null && dl<0;
  if(p.status!=='Completed' && (p.hasIssue||overdue)){
    risk.hidden=false;
    risk.textContent = overdue ? `⚠ ${-dl} day${-dl===1?'':'s'} past the deadline${p.hasIssue?' and flagged as at risk':' — a new deadline is needed'}.` : '⚠ Flagged as at risk — needs attention from the project owner.';
  } else risk.hidden=true;

  document.getElementById('pdOwner').innerHTML = o ? `<div class="pd-owner">
      <span class="pf-av xl" style="background:${o.color}">${escHtml(initials(o.name))}</span>
      <div><small>Taken by</small><b>${escHtml(o.name)}</b><em>${escHtml(o.role)} · ${escHtml(o.dept)} · ${escHtml(o.company)}</em></div>
      <button class="ac-btn" type="button" data-prof="${o.id}" style="margin-left:auto;">View profile →</button>
    </div>` : `<div class="pd-owner"><span class="pf-av xl" style="background:#a7a09a">?</span><div><small>Taken by</small><b>${escHtml(p.ownerName||'Not assigned')}</b><em>No matching employee in the directory</em></div></div>`;
  const prof=document.querySelector('#pdOwner [data-prof]'); if(prof) prof.addEventListener('click',()=>window.openEmployeeDetail(prof.dataset.prof));

  const st=projStart(p), fmt=d=>d?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—';
  const left = p.status==='Completed' ? 'Delivered' : dl==null ? '—' : dl<0 ? `${-dl} days overdue` : `${dl} days left`;
  const fact=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`;
  document.getElementById('pdFacts').innerHTML =
    fact('Client',escHtml(p.client))+fact('Priority',pr)+fact('Start (est.)',fmt(st))+fact('Deadline',escHtml(p.deadline))+
    fact('Time left',left)+fact('Budget',projBudget(p))+fact('Tasks done',`${doneN} of ${tasks.length}`)+fact('Team size',(p.team||[]).length||'—');

  document.getElementById('pdDesc').textContent = p.desc || 'No description yet.';

  document.getElementById('pdTaskCount').textContent = `${doneN}/${tasks.length}`;
  document.getElementById('pdTasks').innerHTML = tasks.length ? tasks.map((t,i)=>`<div class="pd-task ${t.done?'done':''}" data-i="${i}"><span class="pd-check">${t.done?'✓':''}</span><span class="t">${escHtml(t.t)}</span></div>`).join('') : '<div class="pd-empty">No tasks yet — add subtasks when creating the project.</div>';
  document.querySelectorAll('#pdTasks .pd-task').forEach(el=>el.addEventListener('click',()=>{
    projToggleTask(p,Number(el.dataset.i)); fillProjectDetail(p); renderProjects();
  }));

  document.getElementById('pdActivity').innerHTML = projActivity(p).map(a=>`<div class="pd-act">
      <span class="pf-av" style="background:${a.who?a.who.color:'#a7a09a'};margin-left:0">${escHtml(a.who?initials(a.who.name):'?')}</span>
      <div><b>${escHtml(a.who?a.who.name:'Someone')}</b> ${escHtml(a.text)}<small>${a.d<=1?'Yesterday':a.d+' days ago'}</small></div>
    </div>`).join('');

  const team=(p.team||[]).map(id=>employees.find(e=>e.id===id)).filter(Boolean);
  document.getElementById('pdTeam').innerHTML = team.length ? team.map(e=>`<div class="pd-member" data-id="${e.id}" style="display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:5px 12px 5px 5px;cursor:pointer;">
      <div class="pd-avatar" style="background:${e.color};margin-left:0;">${escHtml(initials(e.name))}</div>
      <div><div style="font:600 12px Inter,sans-serif;color:var(--ink);">${escHtml(e.name)}${o&&o.id===e.id?' <span class="pf-chip ok" style="margin-left:4px">Owner</span>':''}</div><div style="font:500 10.5px Inter,sans-serif;color:var(--muted);">${escHtml(e.role)}</div></div>
    </div>`).join('') : '<div class="pd-empty">No team members assigned yet.</div>';
  document.querySelectorAll('#pdTeam .pd-member').forEach(el=>el.addEventListener('click',()=>window.openEmployeeDetail(el.dataset.id)));
}


function projectDateInputValue(value){
  const d=new Date(value);
  if(Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function projectDateLabel(value){
  if(!value) return '';
  const d=new Date(value+'T12:00:00');
  return Number.isNaN(d.getTime())?value:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
}
function openProjectEdit(id){
  const p=projects.find(x=>x.id===id); if(!p) return;
  const overlay=document.createElement('div');
  overlay.className='project-edit-overlay';
  const teamOptions=employees.map(e=>`<label class="project-team-option"><input type="checkbox" value="${e.id}" ${(p.team||[]).includes(e.id)?'checked':''}><span><b>${escHtml(e.name)}</b><small>${escHtml(e.dept)} · ${escHtml(e.role)}</small></span></label>`).join('');
  const ownerOptions=employees.map(e=>`<option value="${e.id}" ${p.owner===e.id?'selected':''}>${escHtml(e.name)}</option>`).join('');
  overlay.innerHTML=`<section class="project-edit-modal" role="dialog" aria-modal="true" aria-labelledby="projectEditTitle">
    <header><div><span class="project-edit-kicker">PROJECT WORKSPACE</span><h2 id="projectEditTitle">Edit project</h2><p>Update project details, ownership and team.</p></div><button type="button" class="project-edit-close" aria-label="Close">×</button></header>
    <form id="projectEditForm">
      <div class="project-edit-grid">
        <label>Project name<input name="name" required value="${escHtml(p.name)}"></label>
        <label>Client / Department<input name="client" value="${escHtml(p.client||'')}"></label>
        <label>Deadline<input name="deadline" type="date" value="${projectDateInputValue(p.deadline)}" required></label>
        <label>Project status<select name="status">${['Planning','In Progress','Needs Review','Completed'].map(v=>`<option ${p.status===v?'selected':''}>${v}</option>`).join('')}</select></label>
        <label>Project owner<select name="owner"><option value="">Unassigned</option>${ownerOptions}</select></label>
        <label>Priority<select name="priority">${['Low','Medium','High','Critical'].map(v=>`<option ${((p.priority||'Medium')===v)?'selected':''}>${v}</option>`).join('')}</select></label>
        <label>Progress (%)<input name="progress" type="number" min="0" max="100" value="${Number(p.progress)||0}"></label>
        <label>Budget<input name="budget" type="number" min="0" step="0.01" value="${p.budget??''}" placeholder="Optional"></label>
      </div>
      <label class="project-edit-description">Description<textarea name="desc" rows="3">${escHtml(p.desc||'')}</textarea></label>
      <div class="project-team-heading"><b>Project team</b><span>Select all team members assigned to this project</span></div>
      <div class="project-team-picker">${teamOptions}</div>
      <footer><button type="button" class="project-edit-cancel">Cancel</button><button type="submit" class="project-edit-save">Save changes</button></footer>
    </form>
  </section>`;
  document.body.appendChild(overlay);
  const close=()=>overlay.remove();
  overlay.querySelector('.project-edit-close').addEventListener('click',close);
  overlay.querySelector('.project-edit-cancel').addEventListener('click',close);
  overlay.addEventListener('click',e=>{if(e.target===overlay) close();});
  overlay.querySelector('#projectEditForm').addEventListener('submit',e=>{
    e.preventDefault();
    const f=new FormData(e.currentTarget);
    const selected=[...overlay.querySelectorAll('.project-team-option input:checked')].map(x=>x.value);
    const deadline=String(f.get('deadline')||'');
    p.name=String(f.get('name')||'').trim();
    p.client=String(f.get('client')||'').trim();
    p.deadline=projectDateLabel(deadline);
    p.status=String(f.get('status'));
    p.owner=String(f.get('owner')||'')||null;
    p.priority=String(f.get('priority'));
    p.progress=Math.max(0,Math.min(100,Number(f.get('progress'))||0));
    p.budget=f.get('budget')===''?null:Number(f.get('budget'));
    p.desc=String(f.get('desc')||'').trim();
    p.team=selected;
    if(p.progress===100) p.status='Completed';
    renderProjects();
    fillProjectDetail(p);
    close();
    if(window.showUrgentToast) window.showUrgentToast('Project updated successfully');
  });
}

function openProjectDetail(id){
  const p = projects.find(x=>x.id===id);
  if(!p) return;
  fillProjectDetail(p);
  goToPage('project-details');
}
document.getElementById('pdEditBtn').addEventListener('click',()=>{
  const name=document.getElementById('pdName').textContent;
  const p=projects.find(x=>x.name===name);
  if(p) openProjectEdit(p.id);
});

(function setupProjectFilters(){
  document.getElementById('projSearch').addEventListener('input',e=>{ projFilter.q=e.target.value.trim().toLowerCase(); renderProjects(); });
  document.getElementById('projStatusChips').addEventListener('click',e=>{ const b=e.target.closest('[data-s]'); if(!b) return; projFilter.status=b.dataset.s; renderProjects(); });
  document.getElementById('projOwnerSel').addEventListener('change',e=>{ projFilter.owner=e.target.value; renderProjects(); });
})();


