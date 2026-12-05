/* @file 19-command-palette.js — Command palette (Ctrl+K) */
/* =========================================================
   COMMAND PALETTE (Ctrl+K)
========================================================= */

function cmdkItems(){
  const pageItems = Object.keys(pageMeta)
    .filter(k=>['home','employees','projects','schedule','leave','reports','settings'].includes(k))
    .map(k=>({ ic:'📄', label:pageMeta[k].title, meta:'Page', action:()=>goToPage(k) }));
  const empItems = employees.map(e=>({ ic:deptEmoji(e.dept), label:e.name, meta:e.role, action:()=>openEmployeeDetail(e.id) }));
  const projItems = projects.map(p=>({ ic:'📁', label:p.name, meta:'Project', action:()=>openProjectDetail(p.id) }));
  return [...pageItems, ...empItems, ...projItems];
}

function openCmdk(){
  document.getElementById('cmdkOverlay').classList.add('open');
  const input = document.getElementById('cmdkInput');
  input.value='';
  renderCmdkResults('');
  setTimeout(()=>input.focus(), 10);
}
function closeCmdk(){ document.getElementById('cmdkOverlay').classList.remove('open'); }

function renderCmdkResults(term){
  const t = term.trim().toLowerCase();
  const items = cmdkItems().filter(i=> !t || i.label.toLowerCase().includes(t) || i.meta.toLowerCase().includes(t)).slice(0,8);
  const box = document.getElementById('cmdkResults');
  box.innerHTML = items.length ? items.map((it,i)=>
    `<div class="cmdk-row ${i===0?'sel':''}" data-idx="${i}"><span class="ic">${it.ic}</span>${it.label}<span class="meta">${it.meta}</span></div>`
  ).join('') : '<div class="action-empty">No matches.</div>';
  box.querySelectorAll('.cmdk-row').forEach((el,i)=>{
    el.addEventListener('click', ()=>{ items[i].action(); closeCmdk(); });
  });
  box.dataset.firstAction = items.length ? '0' : '';
  window.__cmdkItems = items;
}

document.getElementById('cmdkBtn').addEventListener('click', openCmdk);
document.getElementById('cmdkOverlay').addEventListener('click', e=>{ if(e.target.id==='cmdkOverlay') closeCmdk(); });
document.getElementById('cmdkInput').addEventListener('input', e=> renderCmdkResults(e.target.value));
document.getElementById('cmdkInput').addEventListener('keydown', e=>{
  if(e.key==='Escape') closeCmdk();
  if(e.key==='Enter'){
    const items = window.__cmdkItems || [];
    if(items[0]){ items[0].action(); closeCmdk(); }
  }
});
document.addEventListener('keydown', e=>{
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k'){
    e.preventDefault();
    const overlay = document.getElementById('cmdkOverlay');
    overlay.classList.contains('open') ? closeCmdk() : openCmdk();
  }
});

document.getElementById('addEmployeeBtn').addEventListener('click', openWizard);
document.getElementById('wizardClose').addEventListener('click', closeWizard);

let wizardToastTimer=null;
function showWizardToast(msg){
  const t = document.getElementById('wizardToast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(wizardToastTimer);
  wizardToastTimer = setTimeout(()=>{ t.classList.remove('show'); }, 3200);
}


/* Init */
renderEmpTabs();
renderEmpTable();


