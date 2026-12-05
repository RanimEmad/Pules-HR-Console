/* @file 18-add-employee-wizard.js — Add-employee wizard (4 steps, live ID card preview) */
/* =========================================================
   ADD-EMPLOYEE WIZARD (4 steps, live ID card preview)
========================================================= */

const wizardStepDefs = [
  { n:1, label:'Personal Information' },
  { n:2, label:'Employment Details' },
  { n:3, label:'ID & Permissions' },
  { n:4, label:'Review & Confirm' }
];

let wizardStep = 1;
let wizardEmpType = 'Full Time';
let wizardBranch = 'Amman — HQ';
let wizardPhotoData = null;
let wizardIdManual = false;

const SHIFT_BY_TYPE = {
  'Full Time': [8*60, 16*60],
  'Part Time': [9*60, 14*60],
  'Remote':    [9*60, 17*60],
  'Contract':  [9*60, 17*60]
};

function renderWizardSteps(){
  document.getElementById('wizardSteps').innerHTML = wizardStepDefs.map(s=>`
    <div class="wizard-step-dot ${s.n===wizardStep?'active':''} ${s.n<wizardStep?'done':''}">
      <div class="wizard-step-num">${s.n<wizardStep?'✓':s.n}</div>
      <div class="wizard-step-label">${s.label}</div>
    </div>
  `).join('');
}

function renderWizardActions(){
  const actions = document.getElementById('wizardActions');
  let html = '';
  if(wizardStep>1) html += `<button class="wizard-btn back" id="wzBack">← Previous</button>`;
  if(wizardStep<4) html += `<button class="wizard-btn next" id="wzNext">Next →</button>`;
  else html += `<button class="wizard-btn finish" id="wzFinish">✓ Confirm & Add Employee</button>`;
  actions.innerHTML = html;

  const backBtn = document.getElementById('wzBack');
  if(backBtn) backBtn.addEventListener('click',()=>{ wizardStep--; showWizardStep(); });

  const nextBtn = document.getElementById('wzNext');
  if(nextBtn) nextBtn.addEventListener('click',()=>{
    if(!validateWizardStep(wizardStep)) return;
    wizardStep++;
    showWizardStep();
  });

  const finishBtn = document.getElementById('wzFinish');
  if(finishBtn) finishBtn.addEventListener('click', finishWizard);
}

function showWizardStep(){
  document.querySelectorAll('.wizard-panel').forEach(p=>{
    p.classList.toggle('active', Number(p.dataset.step)===wizardStep);
  });
  renderWizardSteps();
  renderWizardActions();
  if(wizardStep===4) renderWizardReview();
}

function validJordanMobile(v){
  return /^07\d{8}$/.test(v.trim());
}

function validateWizardStep(step){
  if(step===1){
    const name = document.getElementById('wz-name').value.trim();
    const email = document.getElementById('wz-email').value.trim();
    const phone = document.getElementById('wz-phone').value.trim();
    const err = document.getElementById('wz-error-1');
    if(!name || !email || !phone){ err.textContent = 'Please fill in name, email and mobile number.'; return false; }
    if(!validJordanMobile(phone)){ err.textContent = 'Mobile number must be in the format 07XXXXXXXX.'; return false; }
    err.textContent='';
    return true;
  }
  if(step===2){
    const role = document.getElementById('wz-role').value.trim();
    const salary = document.getElementById('wz-salary').value.trim();
    const err = document.getElementById('wz-error-2');
    if(!role){ err.textContent = 'Please enter a job title.'; return false; }
    if(!salary){ err.textContent = 'Please enter a monthly salary.'; return false; }
    err.textContent='';
    return true;
  }
  if(step===3){
    const empId = document.getElementById('wz-empid').value.trim();
    const err = document.getElementById('wz-error-3');
    if(!empId){ err.textContent = 'Please provide an employee ID.'; return false; }
    err.textContent='';
    return true;
  }
  return true;
}

function timeToMins(t){
  if(!t) return 8*60;
  const [h,m] = t.split(':').map(Number);
  return h*60+m;
}

function parseDateInput(v){
  return v ? new Date(v+'T00:00:00') : new Date(realToday);
}

function fmtDateInput(v){
  if(!v) return new Date().toLocaleDateString('en-US',{ month:'short', day:'2-digit', year:'numeric' });
  const d = new Date(v+'T00:00:00');
  return d.toLocaleDateString('en-US',{ month:'short', day:'2-digit', year:'numeric' });
}

function generateEmployeeId(){
  const digits = String(Math.floor(1000 + Math.random()*9000));
  return 'PULSE-2026-'+digits;
}

/* pill single-select groups */
function wireWizardPillGroup(groupId, onPick){
  document.getElementById(groupId).addEventListener('click', e=>{
    const btn = e.target.closest('.wizard-pill');
    if(!btn) return;
    document.querySelectorAll('#'+groupId+' .wizard-pill').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    onPick(btn.dataset.value);
    updateWizardPreview();
  });
}
wireWizardPillGroup('wz-emptype-group', v=>{ wizardEmpType = v; });
wireWizardPillGroup('wz-branch-group', v=>{ wizardBranch = v; });

/* photo upload */
document.getElementById('wz-photo-btn').addEventListener('click', ()=>{
  document.getElementById('wz-photo-input').click();
});
document.getElementById('wz-photo-input').addEventListener('change', e=>{
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = ()=>{
    wizardPhotoData = reader.result;
    document.getElementById('wz-photo-icon').style.display='none';
    const img = document.getElementById('wz-photo-img');
    img.src = wizardPhotoData;
    img.style.display='block';
    updateWizardPreview();
  };
  reader.readAsDataURL(file);
});

/* auto-ID toggle */
document.getElementById('wz-autoid').addEventListener('change', e=>{
  wizardIdManual = !e.target.checked;
  const input = document.getElementById('wz-empid');
  const label = document.getElementById('wz-id-label');
  const newIdBtn = document.getElementById('wz-newid-btn');
  if(wizardIdManual){
    input.readOnly = false;
    input.value = '';
    input.placeholder = 'e.g. PULSE-2026-0417';
    label.textContent = 'Employee ID (manual)';
    newIdBtn.style.display = 'none';
  } else {
    input.readOnly = true;
    input.value = generateEmployeeId();
    label.textContent = 'Generated Employee ID';
    newIdBtn.style.display = 'inline-block';
  }
  updateWizardPreview();
});

document.getElementById('wz-newid-btn').addEventListener('click', ()=>{
  document.getElementById('wz-empid').value = generateEmployeeId();
  updateWizardPreview();
});

document.getElementById('wz-empid').addEventListener('input', updateWizardPreview);

/* live-update every relevant field */
['wz-name','wz-email','wz-phone','wz-role','wz-dept','wz-company','wz-access'].forEach(id=>{
  const el = document.getElementById(id);
  el.addEventListener('input', updateWizardPreview);
  el.addEventListener('change', updateWizardPreview);
});

function updateWizardPreview(){
  const name = document.getElementById('wz-name').value.trim();
  const role = document.getElementById('wz-role').value.trim();
  const dept = document.getElementById('wz-dept').value;
  const phone = document.getElementById('wz-phone').value.trim();
  const access = document.getElementById('wz-access').value;
  const empId = document.getElementById('wz-empid').value.trim();

  document.getElementById('wz-prev-name').textContent = name || 'Employee Name';
  document.getElementById('wz-prev-role').textContent = (role || 'Job Title')+' — '+(dept || 'Department');
  document.getElementById('wz-prev-badge').textContent = access || 'Employee';
  document.getElementById('wz-prev-id').textContent = empId || 'PULSE-2026-0000';

  const phoneEl = document.getElementById('wz-prev-phone');
  if(phone){ phoneEl.style.display='block'; phoneEl.textContent = phone; }
  else { phoneEl.style.display='none'; }

  const avatar = document.getElementById('wz-prev-avatar');
  if(wizardPhotoData){
    avatar.innerHTML = `<img src="${wizardPhotoData}">`;
  } else {
    avatar.textContent = name ? initials(name) : '?';
  }
}

function renderWizardReview(){
  const name = document.getElementById('wz-name').value.trim();
  const email = document.getElementById('wz-email').value.trim();
  const phone = document.getElementById('wz-phone').value.trim();
  const role = document.getElementById('wz-role').value.trim();
  const dept = document.getElementById('wz-dept').value;
  const company = document.getElementById('wz-company').value;
  const salary = document.getElementById('wz-salary').value.trim();
  const joined = fmtDateInput(document.getElementById('wz-joined').value);
  const empId = document.getElementById('wz-empid').value.trim();
  const access = document.getElementById('wz-access').value;
  const notes = document.getElementById('wz-notes').value.trim() || '—';

  document.getElementById('wz-review-1').innerHTML = [
    ['Name', name], ['Email', email], ['Phone', phone]
  ].map(r=>`<div class="wizard-review-row"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');

  document.getElementById('wz-review-2').innerHTML = [
    ['Job title', role], ['Department', dept], ['Company', company],
    ['Employment type', wizardEmpType], ['Branch / Location', wizardBranch],
    ['Salary', 'JD '+salary], ['Start date', joined]
  ].map(r=>`<div class="wizard-review-row"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');

  document.getElementById('wz-review-3').innerHTML = [
    ['Employee ID', empId], ['Access level', access], ['Notes', notes]
  ].map(r=>`<div class="wizard-review-row"><span>${r[0]}</span><strong>${r[1]}</strong></div>`).join('');
}

function resetWizardFields(){
  ['wz-name','wz-email','wz-phone','wz-role','wz-salary','wz-notes'].forEach(id=>{ document.getElementById(id).value=''; });
  document.getElementById('wz-dept').value='IT';
  document.getElementById('wz-access').value='Employee';
  document.getElementById('wz-joined').value='';
  ['wz-error-1','wz-error-2','wz-error-3'].forEach(id=>{ document.getElementById(id).textContent=''; });

  wizardEmpType = 'Full Time';
  wizardBranch = 'Amman — HQ';
  wizardPhotoData = null;
  wizardIdManual = false;

  document.querySelectorAll('#wz-emptype-group .wizard-pill').forEach(b=>b.classList.toggle('selected', b.dataset.value===wizardEmpType));
  document.querySelectorAll('#wz-branch-group .wizard-pill').forEach(b=>b.classList.toggle('selected', b.dataset.value===wizardBranch));

  document.getElementById('wz-photo-icon').style.display='block';
  const img = document.getElementById('wz-photo-img');
  img.src=''; img.style.display='none';
  document.getElementById('wz-photo-input').value='';

  document.getElementById('wz-autoid').checked = true;
  document.getElementById('wz-empid').readOnly = true;
  document.getElementById('wz-empid').value = generateEmployeeId();
  document.getElementById('wz-id-label').textContent = 'Generated Employee ID';
  document.getElementById('wz-newid-btn').style.display = 'inline-block';

  updateWizardPreview();
}

let wizardReturnTo='employees';
function openWizard(){
  const activePage = document.querySelector('.page.active');
  if(activePage) wizardReturnTo = activePage.id.replace('page-','');
  populateWizardCompanySelect();
  resetWizardFields();
  wizardStep = 1;
  showWizardStep();
  goToPage('add-employee');
}
window.openWizard = openWizard;

function closeWizard(){
  goToPage(pageMeta[wizardReturnTo] ? wizardReturnTo : 'employees');
}

function finishWizard(){
  const name = document.getElementById('wz-name').value.trim();
  const email = document.getElementById('wz-email').value.trim();
  const phone = document.getElementById('wz-phone').value.trim();
  const role = document.getElementById('wz-role').value.trim();
  const dept = document.getElementById('wz-dept').value;
  const company = document.getElementById('wz-company').value;
  const salary = document.getElementById('wz-salary').value.trim();
  const joinedInput = document.getElementById('wz-joined').value;
  const joined = fmtDateInput(joinedInput);
  const joinedDate = joinedInput ? new Date(joinedInput+'T00:00:00') : new Date(realToday);
  const empId = document.getElementById('wz-empid').value.trim();
  const access = document.getElementById('wz-access').value;

  const [shiftStart, shiftEnd] = SHIFT_BY_TYPE[wizardEmpType] || [8*60,16*60];

  employeeIdCounter++;
  const newId = 'emp'+employeeIdCounter;

  employees.unshift({
    id:newId, empId, name, email, phone, role, dept,
    shiftStart, shiftEnd,
    color:PALETTE[employeeIdCounter % PALETTE.length],
    company, city:wizardBranch, joined, joinedDate, salary:'JD '+salary,
    empStatus:'active', accessLevel:access, empType:wizardEmpType, photo:wizardPhotoData,
    addedAt:Date.now()
  });

  closeWizard();
  showWizardToast(name.split(' ')[0]+' was added to the workforce.');
  logActivity('➕', name+' was added to the workforce');

  renderEmpTabs();
  renderEmpTable();
  renderEmpStrip();
  renderRoster();
  populateReportEmployeeSelect();
}

