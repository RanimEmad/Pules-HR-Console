/* @file 17-employee-profile.js — Employee profile popup (view) */
/* =========================================================
   EMPLOYEE DETAIL MODAL (View)
========================================================= */

let profileReturnTo='employees';
let currentProfileId=null;
let dbCap=null, assetsCap=null;
(async function initCapabilities(){
  try{
    if(window.claude && window.claude.use){
      dbCap = await window.claude.use('db');
      assetsCap = await window.claude.use('assets');
    }
  }catch(e){}
  const btn = document.getElementById('uploadDocBtn');
  if(btn) btn.style.display = (dbCap && assetsCap) ? 'block' : 'none';
})();

async function renderUploadedDocs(empId){
  const listEl = document.getElementById('uploadedDocsList');
  if(!listEl) return;
  if(!dbCap){ listEl.innerHTML=''; return; }
  try{
    const snap = await dbCap.collection('docs/'+empId+'/files').get();
    if(snap.empty){ listEl.innerHTML=''; return; }
    listEl.innerHTML = snap.docs.map(d=>{
      const v = d.data();
      return `<div class="uploaded-doc-row" data-id="${d.id}"><span>📎</span><a href="${v.url}" target="_blank" rel="noopener">${escHtml(v.name)}</a><button class="uploaded-doc-del" data-id="${d.id}" data-emp="${empId}">✕</button></div>`;
    }).join('');
    listEl.querySelectorAll('.uploaded-doc-del').forEach(b=>{
      b.addEventListener('click', async ()=>{
        try{ await dbCap.collection('docs/'+b.dataset.emp+'/files').doc(b.dataset.id).delete(); }catch(e){}
        renderUploadedDocs(b.dataset.emp);
      });
    });
  }catch(e){ listEl.innerHTML=''; }
}

document.getElementById('uploadDocInput').addEventListener('change', async (e)=>{
  const file = e.target.files[0];
  if(!file || !currentProfileId || !assetsCap || !dbCap) return;
  try{
    window.showUrgentToast('Uploading '+file.name+'…');
    const asset = await assetsCap.upload(file);
    await dbCap.collection('docs/'+currentProfileId+'/files').add({ name:file.name, url:asset.url, assetId:asset.id, contentType:asset.contentType, uploadedAt:Date.now() });
    window.showUrgentToast(file.name+' uploaded');
    renderUploadedDocs(currentProfileId);
  }catch(err){
    window.showUrgentToast('Upload failed — try again');
  }
  e.target.value = '';
});

let uploadedDocs = {};
try { uploadedDocs = JSON.parse(localStorage.getItem('pulse_uploaded_docs') || '{}'); } catch(e){}

function saveUploadedDocs(){
  try { localStorage.setItem('pulse_uploaded_docs', JSON.stringify(uploadedDocs)); } catch(e){}
}

function formatFileSize(bytes){
  if(bytes < 1024) return bytes+' B';
  if(bytes < 1024*1024) return (bytes/1024).toFixed(1)+' KB';
  return (bytes/(1024*1024)).toFixed(1)+' MB';
}

function renderUploadedDocList(empId){
  const docs = uploadedDocs[empId] || [];
  if(!docs.length) return '<div class="timeline-sub" style="margin-bottom:6px;">No documents uploaded yet.</div>';
  return docs.map((d,i)=>`
    <div class="doc-cv-row" style="margin-bottom:6px;">
      <div>
        <div class="doc-name">${escHtml(d.name)}</div>
        <div class="doc-meta">${d.size} · uploaded ${d.date}</div>
      </div>
      <button class="doc-dl-btn" type="button" data-remove-idx="${i}" style="background:none;color:var(--rose);">Remove</button>
    </div>
  `).join('');
}

function wireUploadedDocRemoveButtons(empId){
  document.querySelectorAll('#uploadedDocList [data-remove-idx]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      uploadedDocs[empId].splice(Number(btn.dataset.removeIdx),1);
      saveUploadedDocs();
      document.getElementById('uploadedDocList').innerHTML = renderUploadedDocList(empId);
      wireUploadedDocRemoveButtons(empId);
    });
  });
}

window.openEmployeeDetail = (id)=>openEmployeeDetail(id);
window.__pulseHome = { getEmployees:()=>employees, getProjects:()=>projects, getLeaveRequests:()=>leaveRequests, attendancePct, seeded, openProjectDetail, renderLeave, initials, projDueChip, PROJ_STATUS_COLOR };
window.__pulseData = {
  employees:()=>employees, projects:()=>projects, realToday,
  statusForDay:(...a)=>statusForDay(...a), hoursWorkedForDay:(...a)=>hoursWorkedForDay(...a),
  generateDayEvents:(...a)=>generateDayEvents(...a), fmtTime:(...a)=>fmtTime(...a),
  dateKey:(...a)=>dateKey(...a), parseKey:(...a)=>parseKey(...a), addDays:(...a)=>addDays(...a)
};
function openEmployeeDetail(id){
  const emp = employees.find(x=>x.id===id);
  if(!emp) return;
  currentProfileId = id;
  renderUploadedDocs(id);
  renderOnboarding(id);

  const activePage = document.querySelector('.page.active');
  if(activePage) profileReturnTo = activePage.id.replace('page-','');

  const avatar = document.getElementById('detailAvatar');
  avatar.style.background = emp.color;
  avatar.textContent = initials(emp.name);
  document.getElementById('detailName').textContent = emp.name;
  document.getElementById('detailRole').textContent = emp.role+' · '+deptEmoji(emp.dept)+' '+emp.dept;

  const meta = empStatusMeta[emp.empStatus] || empStatusMeta.active;
  const badge = document.getElementById('detailStatusBadge');
  badge.textContent = meta.label;
  badge.className = 'emp-status-badge '+meta.cls;

  const pendingAction = employeeActions.find(a=>a.id===id);
  const bannerEl = document.getElementById('profileUpdateBanner');
  bannerEl.innerHTML = pendingAction
    ? `<div class="profile-update-banner">⚠ <b>Update needed today:</b> ${pendingAction.label} ${urgencyBadge(pendingAction.days)}
        <button class="ac-btn" style="margin-left:auto;" onclick="goToPage('home')">View in Action Center →</button>
      </div>`
    : '';

  const maritalStatus = seeded(emp.id+'ms',0,1)===0 ? 'Single' : 'Married';
  const rows = [
    ['🪪','Employee ID', emp.empId],
    ['✉','Email', emp.email],
    ['🏷','Department', deptEmoji(emp.dept)+' '+emp.dept],
    ['🏢','Company', emp.company],
    ['📍','City', emp.city || '—'],
    ['💍','Marital Status', maritalStatus],
    ['🕐','Shift', fmtTime(emp.shiftStart)+' – '+fmtTime(emp.shiftEnd)],
    ['💰','Salary', emp.salary],
    ['📅','Joined', emp.joined]
  ];
  document.getElementById('detailList').innerHTML = '<div class="info-tile-grid">'+rows.map(r=>`<div class="info-tile"><div class="info-tile-icon">${r[0]}</div><div><div class="info-tile-label">${r[1]}</div><div class="info-tile-value">${r[2]}</div></div></div>`).join('')+'</div>';

  const certs = emp.certs || [];
  const projs = emp.projects || [];
  const timelineItems = [
    { label:'Joined '+emp.company, date:emp.joined, sub:emp.role+' · '+emp.dept },
    ...certs.map(c=>({ label:'Earned '+c, date:'Certification', sub:'' })),
    ...projs.map(p=>({ label:'Shipped '+p, date:'Project', sub:'' })),
    { label:'Contract renewal window', date:emp.contractEnd, sub:'Current contract ends on this date', future:true }
  ];
  document.getElementById('profileTimeline').innerHTML = timelineItems.map(t=>`
    <div class="timeline-item ${t.future?'future':''}">
      <span class="timeline-dot"></span>
      <div class="timeline-label">${t.label}</div>
      <div class="timeline-date">${t.date}</div>
      ${t.sub?`<div class="timeline-sub">${escHtml(t.sub)}</div>`:''}
    </div>
  `).join('');

  document.getElementById('profileDocs').innerHTML = `
    <div class="doc-cv-row">
      <div>
        <div class="doc-name">${escHtml(emp.name.split(' ')[0])}_CV.pdf</div>
        <div class="doc-meta">Uploaded on file · résumé + references</div>
      </div>
      <button class="doc-dl-btn" type="button">Download</button>
    </div>
    <div class="doc-section-label">Uploaded Documents</div>
    <div id="uploadedDocList">${renderUploadedDocList(emp.id)}</div>
    <input type="file" id="docUploadInput" style="display:none;">
    <button class="ac-btn" id="docUploadBtn" type="button" style="width:100%;margin-top:4px;">＋ Upload Document</button>
    <div class="doc-section-label">Certifications</div>
    <div class="cert-chips">${certs.length ? certs.map(c=>`<span class="cert-chip">${c}</span>`).join('') : '<span class="timeline-sub">No certifications on file.</span>'}</div>
    <div class="doc-section-label">Projects worked on</div>
    <div class="proj-chips">${projs.length ? projs.map(p=>`<span class="proj-chip">${escHtml(p)}</span>`).join('') : '<span class="timeline-sub">No projects logged yet.</span>'}</div>
  `;

  document.getElementById('docUploadBtn').addEventListener('click', ()=>{
    document.getElementById('docUploadInput').click();
  });
  document.getElementById('docUploadInput').addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    if(!uploadedDocs[emp.id]) uploadedDocs[emp.id] = [];
    uploadedDocs[emp.id].push({ name:file.name, size:formatFileSize(file.size), date:new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) });
    saveUploadedDocs();
    document.getElementById('uploadedDocList').innerHTML = renderUploadedDocList(emp.id);
    wireUploadedDocRemoveButtons(emp.id);
    window.showUrgentToast(`${file.name} attached to ${emp.name}'s file`);
  });
  wireUploadedDocRemoveButtons(emp.id);

  const warnBtn = emp.empStatus==='suspended' ? '' : `<button class="emp-act-btn warn" data-act="warn" data-id="${emp.id}">Warn</button>`;
  const suspendBtn = emp.empStatus==='suspended'
    ? `<button class="emp-act-btn reactivate" data-act="reactivate" data-id="${emp.id}">Reactivate</button>`
    : `<button class="emp-act-btn suspend" data-act="suspend" data-id="${emp.id}">Suspend</button>`;
  const actions = document.getElementById('detailActions');
  actions.innerHTML = warnBtn + suspendBtn + `<button class="emp-act-btn del" data-act="delete" data-id="${emp.id}">Delete</button>`;
  actions.querySelectorAll('.emp-act-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{ handleEmpAction(btn.dataset.act, btn.dataset.id, true); });
  });

  document.getElementById('detailEditBtn').onclick = ()=> openQuickModal({
    title:'Edit '+emp.name,
    fields:[
      { key:'name', label:'Full name', type:'text', placeholder:emp.name },
      { key:'role', label:'Job title', type:'text', placeholder:emp.role },
      { key:'dept', label:'Department', type:'select', options:[...new Set(employees.map(e=>e.dept))] },
      { key:'email', label:'Email', type:'text', placeholder:emp.email },
      { key:'city', label:'City', type:'text', placeholder:emp.city||'' },
      { key:'salary', label:'Salary', type:'text', placeholder:emp.salary }
    ],
    submitLabel:'Save changes',
    onSubmit(v){
      if(v.name) emp.name=v.name;
      if(v.role) emp.role=v.role;
      if(v.dept) emp.dept=v.dept;
      if(v.email) emp.email=v.email;
      if(v.city) emp.city=v.city;
      if(v.salary) emp.salary=v.salary;
      openEmployeeDetail(emp.id);
      renderEmpTable(); renderEmpStrip(); renderRoster();
      logActivity('✎', `${emp.name}'s profile was updated`);
      window.showUrgentToast(`${emp.name}'s profile updated`);
    }
  });
  document.getElementById('detailCvBtn').onclick = ()=> window.showUrgentToast(`Downloading ${emp.name.split(' ')[0]}_CV.pdf`);
  document.getElementById('detailEmailBtn').onclick = ()=> window.showUrgentToast(`Email opened for ${emp.email}`);
  document.getElementById('detailMsgBtn').onclick = ()=> openQuickModal({
    title:'Message '+emp.name,
    fields:[
      { key:'channel', label:'Send via', type:'select', options:['Email','Message (SMS)','WhatsApp','All channels'] },
      { key:'body', label:'Message', type:'textarea', placeholder:'Type your message…' }
    ],
    submitLabel:'Send',
    onSubmit(v){ if(!v.body) return; window.showUrgentToast(`${v.channel==='All channels'?'Email + SMS + WhatsApp':v.channel} sent to ${emp.name}`); }
  });
  document.getElementById('detailCallBtn').onclick = ()=> window.showUrgentToast(`Calling ${emp.name}…`);
  document.getElementById('detailWaBtn').onclick = ()=> window.showUrgentToast(`WhatsApp opened for ${emp.name}`);

  goToPage('employee-profile');
  document.getElementById('brandTitle').textContent = emp.name;
  document.getElementById('brandSub').textContent = emp.role+' · '+emp.dept;
}

function closeEmployeeDetail(){
  goToPage(pageMeta[profileReturnTo] ? profileReturnTo : 'employees');
}

document.getElementById('profileBackBtn').addEventListener('click', closeEmployeeDetail);
document.getElementById('profileExportBtn').addEventListener('click', ()=> window.print());
document.querySelectorAll('.info-edit-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{ const emp=employees.find(e=>e.id===currentProfileId); window.showUrgentToast(`Editing ${emp?emp.name:'employee'}'s general information`); });
});

document.querySelectorAll('.proj-view-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.proj-view-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    document.getElementById('projGridFull').style.display = view==='grid' ? 'grid' : 'none';
    document.getElementById('projTimeline').style.display = view==='timeline' ? 'block' : 'none';
    if(view==='timeline') renderProjectTimeline();
  });
});

document.querySelectorAll('.emp-view-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.emp-view-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    document.getElementById('empCardGrid').style.display = view==='cards' ? 'grid' : 'none';
    document.getElementById('empTableWrap').style.display = view==='table' ? 'block' : 'none';
    document.getElementById('empOrgChart').style.display = view==='org' ? 'block' : 'none';
    if(view==='org') renderOrgChart();
  });
});

document.getElementById('empSearch').addEventListener('input', e=>{
  empSearchTerm = e.target.value;
  renderEmpTable();
});

document.getElementById('empDeptFilter').addEventListener('change', e=>{
  empDeptFilter = e.target.value;
  renderEmpTable();
});


