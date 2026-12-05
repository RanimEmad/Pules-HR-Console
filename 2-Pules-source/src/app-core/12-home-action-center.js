/* @file 12-home-action-center.js — Home: action center */
/* =========================================================
   ACTION CENTER
========================================================= */

const employeeActions=[
  { id:'farah', label:'Contract expires soon', kind:'contract', days:12 },
  { id:'yousef', label:'Criminal record document expires soon', kind:'document', days:5 },
  { id:'tariq', label:'Needs to update personal information', kind:'profile', days:null },
  { id:'layla', label:'Missing employee document', kind:'document', days:2 }
];

function urgencyBadge(days){
  if(days===null || days===undefined) return `<span class="ac-badge neutral">Action needed</span>`;
  if(days<=3) return `<span class="ac-badge critical"><span class="pulse-dot"></span>${days}d left</span>`;
  if(days<=14) return `<span class="ac-badge warn">${days}d left</span>`;
  return `<span class="ac-badge neutral">${days}d left</span>`;
}

function renderActionCenter(){
  const projectIssues = projects.filter(p=>p.hasIssue);
  const total = employeeActions.length + projectIssues.length;
  document.getElementById('actionSub').textContent = `${total} items need your attention`;

  const empRows = employeeActions.map(a=>{
    const e = employees.find(x=>x.id===a.id);
    return `<div class="ac-item" data-emp="${a.id}">
      <div class="ac-icon ac-face" style="background:rgba(214,158,46,.14);color:#92620a;">${VERDANT_3D_PHOTOS[a.id] ? `<img src="${VERDANT_3D_PHOTOS[a.id]}" alt="${escHtml(e.name)}" loading="lazy">` : '👤'}</div>
      <div class="ac-body"><div class="ac-title">${escHtml(e.name)} — ${a.label}</div><div class="ac-sub">${escHtml(e.dept)}</div></div>
      ${urgencyBadge(a.days)}
      <button class="ac-btn" data-act="message" data-emp="${a.id}">Message</button>
    </div>`;
  }).join('');

  const projRows = projectIssues.map(p=>{
    const daysLeft = Math.round((new Date(p.deadline) - realToday)/86400000);
    return `
    <div class="ac-item" data-proj="${p.id}">
      <div class="ac-icon" style="background:rgba(193,62,99,.12);color:var(--rose);">⚠</div>
      <div class="ac-body"><div class="ac-title">${escHtml(p.name)} — needs review before ${p.deadline}</div><div class="ac-sub">${escHtml(p.client)} · ${p.progress}% complete</div></div>
      ${urgencyBadge(daysLeft)}
      <button class="ac-btn" data-act="meeting" data-proj="${p.id}">Schedule Meeting</button>
    </div>`;
  }).join('');

  document.getElementById('actionList').innerHTML = empRows + projRows || '<div class="action-empty">Nothing needs attention here.</div>';

  document.querySelectorAll('.ac-body, .ac-icon').forEach(el=>{
    el.parentElement.addEventListener('click', (e)=>{
      if(e.target.closest('.ac-btn')) return;
      const row = e.currentTarget;
      if(row.dataset.emp) openEmployeeDetail(row.dataset.emp);
      else if(row.dataset.proj) openProjectDetail(row.dataset.proj);
    });
  });

  document.querySelectorAll('.ac-btn[data-act="message"]').forEach(btn=>{
    btn.addEventListener('click', e=>{
      e.stopPropagation();
      const emp = employees.find(x=>x.id===btn.dataset.emp);
      openQuickModal({
        title:'Message '+emp.name,
        fields:[
          { key:'channel', label:'Send via', type:'select', options:['Email','Message','WhatsApp'] },
          { key:'body', label:'Message', type:'textarea', placeholder:'Type your message…' }
        ],
        submitLabel:'Send',
        onSubmit(v){ if(!v.body) return; window.showUrgentToast(`${v.channel} sent to ${emp.name}`); }
      });
    });
  });
  document.querySelectorAll('.ac-btn[data-act="meeting"]').forEach(btn=>{
    btn.addEventListener('click', e=>{
      e.stopPropagation();
      const p = projects.find(x=>x.id===btn.dataset.proj);
      window.showUrgentToast(`Meeting scheduled with the ${p.name} team`);
    });
  });
}

function openQuickModal(opts){
  document.getElementById('qmTitle').textContent = opts.title;
  document.getElementById('qmFields').innerHTML = (opts.fields||[]).map(f=>{
    if(f.type==='textarea') return `<div class="form-field"><label>${f.label}</label><textarea id="qmf_${f.key}" placeholder="${f.placeholder||''}"></textarea></div>`;
    if(f.type==='select') return `<div class="form-field"><label>${f.label}</label><select id="qmf_${f.key}">${f.options.map(o=>`<option value="${o}">${o}</option>`).join('')}</select></div>`;
    return `<div class="form-field"><label>${f.label}</label><input type="text" id="qmf_${f.key}" placeholder="${f.placeholder||''}"></div>`;
  }).join('');
  document.getElementById('qmSubmit').textContent = opts.submitLabel || 'Save';
  const overlay = document.getElementById('quickModalOverlay');
  overlay.classList.add('open');
  const submitBtn = document.getElementById('qmSubmit');
  const cancelBtn = document.getElementById('qmCancel');
  function close(){ overlay.classList.remove('open'); submitBtn.onclick=null; cancelBtn.onclick=null; }
  cancelBtn.onclick = close;
  submitBtn.onclick = ()=>{
    const values={};
    (opts.fields||[]).forEach(f=>{ values[f.key] = document.getElementById('qmf_'+f.key).value.trim(); });
    close();
    opts.onSubmit(values);
  };
}

function postAnnouncement(){
  openQuickModal({
    title:'Post Announcement',
    fields:[
      { key:'dept', label:'Department', type:'select', options:['All','IT','HR','Marketing','Finance','Sales','Support','Design'] },
      { key:'msg', label:'Message', type:'textarea', placeholder:'Write your announcement…' }
    ],
    submitLabel:'Post',
    onSubmit(v){ if(!v.msg) return; logActivity('📣', `Announcement posted to ${v.dept}`); window.showUrgentToast(`Announcement posted to ${v.dept}`); }
  });
}
document.getElementById('postAnnouncementBtn').addEventListener('click', postAnnouncement);

function createProject(){
  openQuickModal({
    title:'New Project',
    fields:[
      { key:'name', label:'Project name', type:'text', placeholder:'e.g. Mobile App Redesign' },
      { key:'client', label:'Client', type:'text', placeholder:'e.g. Internal' },
      { key:'deadline', label:'Deadline', type:'text', placeholder:'e.g. Dec 15, 2026' },
      { key:'status', label:'Status', type:'select', options:['Planning','In Progress','Needs Review','Completed'] }
    ],
    submitLabel:'Create',
    onSubmit(v){
      if(!v.name) return;
      projects.unshift({ id:'p'+(projects.length+1), name:v.name, client:v.client||'Internal', status:v.status, progress: v.status==='Completed'?100:0, deadline:v.deadline||'TBD', team:[], hasIssue:false, desc:'' });
      renderProjects();
      renderActionCenter();
      logActivity('📁', `New project "${v.name}" was created`);
      window.showUrgentToast(`${v.name} created`);
    }
  });
}
document.getElementById('newProjectBtn').addEventListener('click', ()=>{ window.__addProjectFrom='projects'; goToPage('add-project'); });
window.postAnnouncement = postAnnouncement;

function updateProjectPreview(){
  const val=(id,fallback)=>{const el=document.getElementById(id);return el&&el.value.trim()?el.value.trim():fallback;};
  const name=val('projectNameInput','Your project name');
  const client=val('projectClientInput','Internal');
  const deadline=val('projectDeadlineInput','TBD');
  const owner=val('projectOwnerInput','Not assigned');
  const status=document.getElementById('projectStatusInput')?.value || 'Planning';
  const budget=val('projectBudgetInput','');
  const currency=document.getElementById('projectCurrencyInput')?.value || 'USD';
  const subtasks=(document.getElementById('projectSubtasksInput')?.value||'').split('\n').map(x=>x.trim()).filter(Boolean);
  document.getElementById('projectPreviewName').textContent=name;
  document.getElementById('projectPreviewClient').textContent=client;
  document.getElementById('projectPreviewDeadline').textContent=deadline;
  document.getElementById('projectPreviewOwner').textContent=owner;
  document.getElementById('projectPreviewStatus').textContent=status;
  document.getElementById('projectPreviewBudget').textContent=budget ? `${currency} ${Number(budget).toLocaleString()}` : 'Not set';
  document.getElementById('projectPreviewSubtasks').textContent=`${subtasks.length} task${subtasks.length===1?'':'s'}`;
}
function resetProjectForm(){
  const form=document.getElementById('projectForm'); if(form) form.reset();
  updateProjectPreview();
}
const projectForm=document.getElementById('projectForm');
if(projectForm){
  ['projectNameInput','projectClientInput','projectDeadlineInput','projectOwnerInput','projectStatusInput','projectBudgetInput','projectCurrencyInput','projectSubtasksInput'].forEach(id=>{document.getElementById(id)?.addEventListener('input',updateProjectPreview);document.getElementById(id)?.addEventListener('change',updateProjectPreview);});
  projectForm.addEventListener('submit',e=>{
    e.preventDefault();
    const name=document.getElementById('projectNameInput').value.trim();
    if(!name){ document.getElementById('projectNameInput').focus(); return; }
    const client=document.getElementById('projectClientInput').value.trim() || 'Internal';
    const deadline=document.getElementById('projectDeadlineInput').value.trim() || 'TBD';
    const status=document.getElementById('projectStatusInput').value;
    const budget=document.getElementById('projectBudgetInput').value.trim();
    const currency=document.getElementById('projectCurrencyInput').value;
    const subtasks=document.getElementById('projectSubtasksInput').value.split('\n').map(x=>x.trim()).filter(Boolean);
    const desc=document.getElementById('projectDescriptionInput').value.trim();
    const ownerName=document.getElementById('projectOwnerInput').value.trim();
    const ownerEmp=employees.find(e=>e.name.toLowerCase()===ownerName.toLowerCase());
    projects.unshift({id:'p'+(projects.length+1),name,client,status,progress:status==='Completed'?100:0,deadline,team:ownerEmp?[ownerEmp.id]:[],hasIssue:false,desc,budget:budget?Number(budget):null,currency,subtasks,owner:ownerEmp?ownerEmp.id:null,ownerName,priority:'Medium'});
    renderProjects(); renderActionCenter(); resetProjectForm();
    logActivity('📁',`New project "${name}" was created`);
    window.showUrgentToast(`${name} created successfully`);
    goToPage('projects');
  });
}


