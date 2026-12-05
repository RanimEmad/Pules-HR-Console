/* ===== script block 4: (no id) ===== */
(function setupHomeCardInteractions(){
  const modal=document.getElementById('hcModal');
  const body=document.getElementById('hcBody');
  const titleEl=document.getElementById('hcTitle');
  const subEl=document.getElementById('hcSub');
  let lastFocus=null;
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const H=()=>window.__pulseHome;
  const todayLabel=()=>new Date().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric'});

  function open(title,sub){
    if(!modal.classList.contains('open')) lastFocus=document.activeElement;
    titleEl.textContent=title; subEl.textContent=sub||'';
    modal.classList.add('open');
    document.getElementById('hcClose').focus();
  }
  function close(){
    modal.classList.remove('open');
    if(lastFocus&&lastFocus.focus) lastFocus.focus();
  }
  document.getElementById('hcClose').addEventListener('click',close);
  modal.addEventListener('click',e=>{ if(e.target===modal) close(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&modal.classList.contains('open')) close(); });

  window.__hcDialog=function(title,sub,html,wire){ open(title,sub); body.innerHTML=html; if(wire) wire(body,close); };

  /* ---------- Today's Progress ---------- */
  const STATES=[
    {key:'done',   label:'Done',        pct:65},
    {key:'active', label:'In Progress', pct:20},
    {key:'pending',label:'Not Started', pct:15}
  ];
  const stateOf=p=>p.status==='Completed'?'done':(p.status==='Planning'?'pending':'active');

  function renderProgress(filter){
    const projects=H().getProjects();
    const counts={all:projects.length,done:0,active:0,pending:0};
    projects.forEach(p=>counts[stateOf(p)]++);
    const list=projects.filter(p=>filter==='all'||stateOf(p)===filter);
    const tabs=[{key:'all',label:'All'}].concat(STATES).map(t=>
      `<button class="hc-tab${t.key===filter?' active':''}" data-f="${t.key}" type="button">${t.label}<b>${counts[t.key]}</b></button>`).join('');
    const rows=list.length?list.map(p=>`
      <button class="hc-row" data-proj="${esc(p.id)}" type="button">
        <div class="hc-main"><strong>${esc(p.name)}</strong>
          <small>${esc(p.status)} · ${esc(p.client)} · Due ${esc(p.deadline)}</small>
          <div class="hc-bar"><i style="width:${p.progress}%"></i></div></div>
        <span class="hc-pct">${p.progress}%</span>
      </button>`).join(''):'<div class="hc-empty">No projects in this group.</div>';
    body.innerHTML=`
      <div class="hc-hero">
        <div class="hc-big">65%<small>of today’s planned work is complete</small></div>
      </div>
      <div class="hc-bars">${STATES.map(s=>`<div class="hc-line"><span>${s.label}</span><div class="hc-bar"><i style="width:${s.pct}%"></i></div><b>${s.pct}%</b></div>`).join('')}</div>
      <div class="hc-sec">Projects</div>
      <div class="hc-tabs">${tabs}</div>
      <div>${rows}</div>`;
    body.querySelectorAll('.hc-tab').forEach(t=>t.addEventListener('click',()=>renderProgress(t.dataset.f)));
    body.querySelectorAll('[data-proj]').forEach(r=>r.addEventListener('click',()=>{ close(); H().openProjectDetail(r.dataset.proj); }));
  }
  function openProgress(filter){
    open('Today’s Progress',todayLabel());
    renderProgress(filter||'all');
  }

  /* ---------- Employee Satisfaction ---------- */
  const MOODS=[
    {label:'Very happy',pct:61},{label:'Happy',pct:33},{label:'Neutral',pct:4},{label:'Unhappy',pct:2}
  ];
  const initials=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();

  function deptData(){
    const depts={};
    H().getEmployees().forEach(e=>{ (depts[e.dept]=depts[e.dept]||[]).push(e); });
    return Object.keys(depts).map(d=>{
      const score=H().seeded(d+'-sat',88,98), delta=H().seeded(d+'-chg',-2,6);
      return {d,n:depts[d].length,score,prev:score-delta,delta};
    });
  }
  const bars=rows=>`<div class="hc-bars">${rows.map(r=>`<div class="hc-line"><span>${esc(r.label)}</span><div class="hc-bar"><i style="width:${r.pct}%"></i></div><b>${r.pct}%</b></div>`).join('')}</div>`;
  const backBtn=()=>'<button class="hc-back" type="button" data-back>‹ Back to summary</button>';
  const wireBack=()=>{ const bk=body.querySelector('[data-back]'); if(bk) bk.addEventListener('click',()=>openSatisfaction('overview')); };

  function openSatisfaction(view){
    view=view||'overview';
    const emps=H().getEmployees();
    const now=new Date();
    const thisMonth=now.toLocaleDateString('en-US',{month:'long',year:'numeric'});
    const lastMonth=new Date(now.getFullYear(),now.getMonth()-1,1).toLocaleDateString('en-US',{month:'long'});
    const depts=deptData().sort((x,y)=>y.score-x.score);

    if(view==='positive'){
      open('Positive mood','Who is feeling positive · '+thisMonth);
      body.innerHTML=backBtn()+`
        <div class="hc-hero"><div class="hc-big">94%<small>of the team is feeling positive</small></div></div>
        <div class="hc-sec">Positive vs. not positive</div>
        ${bars([{label:'Very happy',pct:61},{label:'Happy',pct:33},{label:'Neutral',pct:4},{label:'Unhappy',pct:2}])}
        <div class="hc-sec">Positive by department</div>
        ${bars(depts.map(r=>({label:`${r.d} (${r.n})`,pct:r.score})))}`;
      wireBack(); return;
    }

    if(view==='month'){
      const weeks=[{label:'Wk 1',v:91},{label:'Wk 2',v:92},{label:'Wk 3',v:93},{label:'This wk',v:94}];
      open('Monthly change',lastMonth+' → '+thisMonth);
      body.innerHTML=backBtn()+`
        <div class="hc-compare">
          <div><small>${esc(lastMonth)}</small><strong>90%</strong></div>
          <div><small>${esc(thisMonth)}</small><strong>94% <span class="hc-up" style="font-size:14px">▲ 4%</span></strong></div>
        </div>
        <div class="hc-sec">Weekly trend this month</div>
        <div class="hc-trend">${weeks.map(w=>`<div><b>${w.v}%</b><i style="height:${(w.v-80)*5}px"></i>${w.label}</div>`).join('')}</div>
        <div class="hc-sec">Change by department vs. ${esc(lastMonth)}</div>
        ${depts.slice().sort((x,y)=>y.delta-x.delta).map(r=>`
          <div class="hc-row" style="cursor:default">
            <div class="hc-main"><strong>${esc(r.d)} <span style="font-weight:500;color:var(--ink-soft)">(${r.n})</span></strong><small>${r.prev}% → ${r.score}%</small></div>
            <span class="hc-pct ${r.delta>=0?'hc-up':'hc-down'}">${r.delta>=0?'▲':'▼'} ${Math.abs(r.delta)}%</span>
          </div>`).join('')}`;
      wireBack(); return;
    }

    open('Employee Satisfaction','Team happiness summary · '+todayLabel());
    body.innerHTML=`
      <div class="hc-hero">
        <button class="hc-link" type="button" data-v="positive" aria-label="View positive mood details"><div class="hc-big">94%<small>of the team is feeling positive ›</small></div></button>
        <button class="hc-link hc-chip" type="button" data-v="month" aria-label="View monthly change details">▲ 4% from last month ›</button>
      </div>
      <div class="hc-sec">Mood breakdown</div>
      ${bars(MOODS.map(m=>({label:m.label,pct:m.pct})))}
      <div class="hc-sec">By department</div>
      ${bars(depts.map(r=>({label:`${r.d} (${r.n})`,pct:r.score})))}
      <div class="hc-sec">Team members · tap for details</div>
      <div>${emps.map(e=>`
        <button class="hc-row" data-emp="${esc(e.id)}" type="button">
          <span class="hc-avatar" style="background:${e.color}">${esc(initials(e.name))}</span>
          <div class="hc-main"><strong>${esc(e.name)}</strong><small>${esc(e.role)} · ${esc(e.dept)}</small></div>
          <span class="hc-pct">${H().attendancePct(e).day}%<small style="text-align:right">attendance</small></span>
        </button>`).join('')}</div>`;
    body.querySelectorAll('[data-v]').forEach(btn=>btn.addEventListener('click',()=>openSatisfaction(btn.dataset.v)));
    body.querySelectorAll('[data-emp]').forEach(r=>r.addEventListener('click',()=>{ close(); window.openEmployeeDetail(r.dataset.emp); }));
  }

  /* ---------- wiring ---------- */
  const activate=(el,fn)=>{
    el.addEventListener('click',fn);
    el.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); fn(e); } });
  };
  const progressCard=document.getElementById('todayProgressCard');
  if(progressCard) activate(progressCard,()=>openProgress('all'));
  document.querySelectorAll('.progress-legend-row').forEach(row=>{
    activate(row,e=>{ e.stopPropagation(); openProgress(row.dataset.progressState); });
  });
  const satisfaction=document.getElementById('satisfactionCard');
  if(satisfaction){
    activate(satisfaction,()=>openSatisfaction('overview'));
    const ring=satisfaction.querySelector('.attendance-overview-ring');
    const stats=satisfaction.querySelector('.attendance-overview-stats');
    [[ring,'positive'],[stats,'month']].forEach(([el,view])=>{
      if(!el) return;
      el.setAttribute('tabindex','0'); el.setAttribute('role','button');
      activate(el,e=>{ e.stopPropagation(); openSatisfaction(view); });
    });
  }
})();

;

