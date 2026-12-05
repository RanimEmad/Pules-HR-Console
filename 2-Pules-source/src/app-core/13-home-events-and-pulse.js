/* @file 13-home-events-and-pulse.js — Home: upcoming events and weekly pulse survey */
/* =========================================================
   UPCOMING EVENTS
========================================================= */

let ackedEvents = new Set();
try {
  const saved = JSON.parse(localStorage.getItem('pulse_acked_events') || '[]');
  ackedEvents = new Set(saved);
} catch(e){}

function saveAckedEvents(){
  try { localStorage.setItem('pulse_acked_events', JSON.stringify([...ackedEvents])); } catch(e){}
}

/* =========================================================
   WEEKLY PULSE SURVEY
========================================================= */

function weekKey(){ const d=new Date(realToday); const onejan=new Date(d.getFullYear(),0,1); const week=Math.ceil((((d-onejan)/86400000)+onejan.getDay()+1)/7); return d.getFullYear()+'-w'+week; }

function renderPulseSurvey(){
  const box = document.getElementById('pulseSurveyBox');
  let saved = null;
  try{ saved = localStorage.getItem('pulse_survey_'+weekKey()); }catch(e){}
  if(saved){
    box.innerHTML = `<div class="survey-done">${saved} Thanks for sharing how your week's going!</div>`;
    return;
  }
  const options = ['😍','😊','😐','😟'];
  box.innerHTML = `
    <div class="info-card-head" style="margin:14px 0 0;padding-top:12px;border-top:1px solid var(--border);"><span>💬 How's your week going?</span></div>
    <div class="survey-row">${options.map(o=>`<button class="survey-btn" data-v="${o}">${o}</button>`).join('')}</div>
  `;
  box.querySelectorAll('.survey-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      try{ localStorage.setItem('pulse_survey_'+weekKey(), btn.dataset.v); }catch(e){}
      window.showUrgentToast('Thanks for the feedback!');
      renderPulseSurvey();
    });
  });
}

function renderTeamPulse(){
  const avgPct = Math.round(employees.reduce((s,e)=>s+attendancePct(e).day,0)/employees.length);
  const moodEl = document.getElementById('moodEmoji');
  let emoji='😐', label='Steady day', sub=avgPct+'% average attendance';
  if(avgPct>=90){ emoji='😊'; label='Great day!'; }
  else if(avgPct<70){ emoji='😟'; label='Needs attention'; }
  moodEl.textContent = emoji;
  document.getElementById('moodLabel').textContent = label;
  document.getElementById('moodSub').textContent = sub;

  const WINDOW_DAYS = 30;
  const withinWindow = (m,d)=>{
    for(let i=0;i<WINDOW_DAYS;i++){ const dt=addDays(realToday,i); if(dt.getMonth()===m && dt.getDate()===d) return i; }
    return -1;
  };
  const items=[];
  employees.forEach((e,idx)=>{
    // guarantee a spread of upcoming birthdays for a lively, useful widget
    const bOffFixed = [2,9,17,25][idx % 4];
    const bDate = addDays(realToday, bOffFixed);
    items.push({ ic:'🎂', id:e.id, text:e.name+"'s birthday", off:bOffFixed, dateLabel:bDate.toLocaleString('en-US',{month:'short',day:'numeric'}) });

    if(e.joinedDate){
      const aOff = withinWindow(e.joinedDate.getMonth(), e.joinedDate.getDate());
      if(aOff>=0){
        const years = realToday.getFullYear() - e.joinedDate.getFullYear() + (aOff===0 && realToday < e.joinedDate ? -1 : 0) || 1;
        const aDate = addDays(realToday, aOff);
        items.push({ ic:'🎉', id:e.id, text:e.name+"'s "+Math.max(1,years)+'-year anniversary', off:aOff, dateLabel:aDate.toLocaleString('en-US',{month:'short',day:'numeric'}) });
      }
    }
  });
  items.sort((a,b)=>a.off-b.off);
  const top = items.slice(0,10);
  const box = document.getElementById('celebrationsList');
  box.innerHTML = top.length ? top.map(i=>
    `<div class="celeb-row" data-id="${i.id}"><span class="ic">${i.ic}</span>${escHtml(i.text)}<span class="sub">${i.off===0?'Today':i.dateLabel}</span></div>`
  ).join('') : '<div class="action-empty">No celebrations this month.</div>';
  box.querySelectorAll('.celeb-row').forEach(el=>{
    el.addEventListener('click', ()=>openEmployeeDetail(el.dataset.id));
  });
  if(window.ResizeObserver && !box.__ro){ box.__ro=new ResizeObserver(()=>fitCelebrations()); box.__ro.observe(box); }
  fitCelebrations();
}
window.__fitCelebrations=()=>fitCelebrations();
/* show only the birthday rows that fully fit in the card (no half-cut rows) */
function fitCelebrations(){
  const box=document.getElementById('celebrationsList'); if(!box) return;
  const rows=[...box.querySelectorAll('.celeb-row')];
  rows.forEach(r=>{ r.style.display=''; });
  const limit=box.getBoundingClientRect().bottom+0.5;
  rows.forEach(r=>{ if(r.getBoundingClientRect().bottom>limit) r.style.display='none'; });
}

/* ---- Upcoming card: important things this month (notes) ---- */
const NM_KEY='pulse_month_notes_v1';
let nmStore={};
try{ nmStore=JSON.parse(localStorage.getItem(NM_KEY)||'{}')||{}; }catch(_){ nmStore={}; }
const nmSave=()=>{ try{ localStorage.setItem(NM_KEY,JSON.stringify(nmStore)); }catch(_){} };
const nmKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
function nmBadge(){
  const el=document.getElementById('evNoteBadge'); if(!el) return;
  const n=(nmStore[nmKey(realToday)]||[]).filter(x=>!x.done).length;
  el.hidden=!n; el.textContent=n;
}
function nmOpen(offset){
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const d=new Date(realToday.getFullYear(),realToday.getMonth()+offset,1), key=nmKey(d);
  const title=d.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  const html=`<div class="nm-nav"><button type="button" data-nav="-1" aria-label="Previous month">‹</button><strong>${title}</strong>${offset?'<button type="button" data-nav="0">This month</button>':''}<button type="button" data-nav="1" aria-label="Next month">›</button></div>
    <div class="nm-add"><input id="nmInput" type="text" maxlength="140" placeholder="Write something important for this month…" aria-label="New note"><button id="nmAddBtn" type="button">Add</button></div>
    <div id="nmList"></div><div class="nm-foot" id="nmFoot"></div>`;
  window.__hcDialog('📝 Important this month', title, html, (body,close)=>{
    const list=body.querySelector('#nmList'), foot=body.querySelector('#nmFoot'), input=body.querySelector('#nmInput');
    const items=()=>(nmStore[key]=nmStore[key]||[]);
    function draw(){
      const arr=items().slice().sort((a,b)=>(a.done-b.done)||((b.star?1:0)-(a.star?1:0)));
      list.innerHTML=arr.length?arr.map(n=>`<div class="nm-item${n.done?' done':''}${n.star?' starred':''}" data-id="${n.id}">
          <button class="nm-check" type="button" aria-label="Mark as done" aria-pressed="${!!n.done}">✓</button>
          <span class="nm-text" title="Double-click to edit">${esc(n.text)}</span>
          <button class="nm-star${n.star?' on':''}" type="button" aria-label="Mark as very important">${n.star?'★':'☆'}</button>
          <button class="nm-del" type="button" aria-label="Delete">×</button></div>`).join('')
        :'<div class="hc-empty">Nothing written for this month yet.<br>Add the important things you must not forget.</div>';
      const done=items().filter(n=>n.done).length;
      foot.innerHTML=`<span>${items().length?`${done} of ${items().length} done`:''}</span>${done?'<button type="button" data-clear>Clear completed</button>':''}`;
      if(offset===0) nmBadge();
    }
    function add(){
      const t=input.value.trim(); if(!t) return;
      items().push({id:'n'+Date.now()+Math.floor(Math.random()*1000),text:t,done:false,star:false});
      nmSave(); input.value=''; draw(); input.focus();
    }
    body.querySelector('#nmAddBtn').addEventListener('click',add);
    input.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); add(); } });
    body.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{ const v=+b.dataset.nav; nmOpenAgain(v===0?0:offset+v); }));
    list.addEventListener('click',e=>{
      const row=e.target.closest('.nm-item'); if(!row) return;
      const n=items().find(x=>x.id===row.dataset.id); if(!n) return;
      if(e.target.closest('.nm-check')){ n.done=!n.done; nmSave(); draw(); }
      else if(e.target.closest('.nm-star')){ n.star=!n.star; nmSave(); draw(); }
      else if(e.target.closest('.nm-del')){ nmStore[key]=items().filter(x=>x.id!==n.id); nmSave(); draw(); }
    });
    list.addEventListener('dblclick',e=>{
      const t=e.target.closest('.nm-text'); if(!t) return;
      const row=t.closest('.nm-item'), n=items().find(x=>x.id===row.dataset.id); if(!n) return;
      const inp=document.createElement('input'); inp.className='nm-edit'; inp.value=n.text; inp.maxLength=140; t.replaceWith(inp); inp.focus(); inp.select();
      const finish=save=>{ if(save&&inp.value.trim()){ n.text=inp.value.trim(); nmSave(); } draw(); };
      inp.addEventListener('keydown',ev=>{ if(ev.key==='Enter') finish(true); else if(ev.key==='Escape'){ ev.stopPropagation(); finish(false); } });
      inp.addEventListener('blur',()=>finish(true));
    });
    foot.addEventListener('click',e=>{ if(e.target.closest('[data-clear]')){ nmStore[key]=items().filter(x=>!x.done); nmSave(); draw(); } });
    draw(); input.focus();
  });
}
function nmOpenAgain(offset){ const m=document.getElementById('hcModal'); if(m) m.classList.remove('open'); nmOpen(offset); }
(function setupMonthNotes(){
  const btn=document.getElementById('evNoteBtn'); if(!btn) return;
  btn.addEventListener('click',()=>nmOpen(0));
  nmBadge();
})();

/* ---- Employee Satisfaction: the face follows the score ---- */
(function setupSatisfactionFace(){
  const face=document.getElementById('satFace'), pct=document.getElementById('attendanceOverviewPct'); if(!face||!pct) return;
  const v=parseInt(pct.textContent,10)||0;
  const [em,label]=v>=90?['😊','Happy']:v>=75?['🙂','Good']:v>=60?['😐','Neutral']:['😟','Needs attention'];
  face.textContent=em; face.title='Team happiness: '+v+'% — '+label+'. Tap the card for details.';
})();

function renderUpcomingEvents(){
  const items=[
    { key:'ev1', d:addDays(realToday,3), title:'Town Hall — all hands', sub:'Company event', type:'event' },
    { key:'ev2', d:addDays(realToday,6), title:'Company Holiday', sub:'Office closed', type:'holiday' },
    { key:'ev3', d:addDays(realToday,12), title:'Farah Qasem — contract ends', sub:'Support · renewal decision needed', type:'contract' },
    { key:'ev4', d:addDays(realToday,18), title:'Yousef Rimawi — document expiry', sub:'IT · criminal record document', type:'document' },
    { key:'ev5', d:addDays(realToday,25), title:'Nour Zeidan — probation review', sub:'Marketing · HR date', type:'hr' }
  ].sort((a,b)=>a.d-b.d);
  const typeColor={ event:'var(--cobalt)', holiday:'var(--violet)', contract:'var(--amber)', document:'var(--rose)', hr:'var(--emerald)' };

  const doneCount = items.filter(e=>ackedEvents.has(e.key)).length;
  document.getElementById('evProgressSub').textContent = `${doneCount} of ${items.length} acknowledged`;
  document.getElementById('evProgressFill').style.width = Math.round(doneCount/items.length*100)+'%';

  document.getElementById('evList').innerHTML = items.map(e=>{
    const diff = Math.round((e.d-realToday)/86400000);
    const done = ackedEvents.has(e.key);
    const overdue = diff<0 && !done;
    const whenText = overdue ? 'Overdue' : (diff===0?'Today':'In '+diff+' days');
    return `<div class="ev-t-item ${done?'done':''} ${overdue?'overdue':''}" data-key="${e.key}">
      <span class="ev-t-check ${done?'checked':''}" data-key="${e.key}"></span>
      <span class="ev-t-dot" style="background:${overdue?'var(--rose)':typeColor[e.type]}"></span>
      <div class="ev-t-when">${whenText} · ${e.d.toLocaleString('en-US',{month:'short',day:'numeric'})}</div>
      <div class="ev-t-title">${escHtml(e.title)}</div>
      <div class="ev-t-sub">${escHtml(e.sub)}</div>
    </div>`;
  }).join('');
  document.querySelectorAll('.ev-t-check').forEach(el=>{
    el.addEventListener('click', ()=>{
      const key = el.dataset.key;
      if(ackedEvents.has(key)) ackedEvents.delete(key); else ackedEvents.add(key);
      saveAckedEvents();
      renderUpcomingEvents();
    });
  });
}


