/* @file 07-onboarding-checklist.js — Onboarding checklist for new hires */
/* =========================================================
   ONBOARDING CHECKLIST
========================================================= */

const ONBOARD_ITEMS = [
  'Welcome email & offer letter signed',
  'Workstation, email & system accounts set up',
  'HR paperwork & ID/document collection',
  'Meet the team & department orientation',
  'Shadowing sessions with a teammate',
  'First 1:1 check-in with manager'
];
const onboardingState = {};

function renderOnboarding(empId){
  const card = document.getElementById('onboardingCard');
  const emp = employees.find(e=>e.id===empId);
  if(!emp || !isNewThisWeek(emp)){ card.style.display='none'; return; }
  card.style.display='block';

  if(!onboardingState[empId]){
    onboardingState[empId] = ONBOARD_ITEMS.map((_,i)=> seeded(empId+'ob'+i,0,1)===1 && i<2);
  }
  const state = onboardingState[empId];
  const doneCount = state.filter(Boolean).length;
  const pct = Math.round(doneCount/ONBOARD_ITEMS.length*100);
  document.getElementById('onboardPct').textContent = pct+'%';
  document.getElementById('onboardBarFill').style.width = pct+'%';
  document.getElementById('onboardList').innerHTML = ONBOARD_ITEMS.map((label,i)=>
    `<div class="onboard-item ${state[i]?'done':''}" data-i="${i}">
      <span class="onboard-check ${state[i]?'done':''}">${state[i]?'✓':''}</span>
      <span class="txt">${label}</span>
    </div>`
  ).join('');
  document.querySelectorAll('#onboardList .onboard-item').forEach(el=>{
    el.addEventListener('click', ()=>{
      const i = +el.dataset.i;
      onboardingState[empId][i] = !onboardingState[empId][i];
      renderOnboarding(empId);
    });
  });
}
