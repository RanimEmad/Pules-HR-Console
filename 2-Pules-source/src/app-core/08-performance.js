/* @file 08-performance.js — Performance page: scores, filters, employee performance details */
/* =========================================================
   PERFORMANCE
========================================================= */

const GOAL_TEMPLATES = [
  'Complete onboarding for new hires','Reduce response time','Finish certification course',
  'Ship quarterly feature set','Improve code review turnaround','Close open support tickets',
  'Mentor a junior teammate','Hit sprint velocity target'
];


const perfState={ q:'', band:'all', sort:'score-desc', due:false };
const perfGoalStore={ get(){ try{ return JSON.parse(localStorage.getItem('pulesGoalPct')||'{}'); }catch(_){ return {}; } }, set(o){ try{ localStorage.setItem('pulesGoalPct',JSON.stringify(o)); }catch(_){} } };
function pfSay(msg){ if(typeof scSnack==='function') scSnack(msg,false); else if(typeof showUrgentToast==='function') showUrgentToast(msg); }

function perfBand(score){
  if(score>=90) return { k:'top',   label:'Excellent',       c:'var(--emerald)' };
  if(score>=75) return { k:'good',  label:'Good',            c:'var(--cobalt)' };
  return           { k:'watch', label:'Needs attention', c:'var(--amber)' };
}
function perfModel(e){
  const score=seeded(e.id+'score',62,98);
  const delta=seeded(e.id+'tr',-6,9);
  const goals=[], used=new Set();
  ['g1','g2','g3'].forEach((k,idx)=>{
    let ix=seeded(e.id+k,0,GOAL_TEMPLATES.length-1), guard=0;
    while(used.has(ix) && guard++<8) ix=(ix+1)%GOAL_TEMPLATES.length;
    used.add(ix);
    const base=seeded(e.id+'gp'+(idx+1),20,100), ov=perfGoalStore.get()[e.id+'|'+idx];
    goals.push({ name:GOAL_TEMPLATES[ix], pct:(typeof ov==='number'?ov:base), base });
  });
  const hist=new Array(6); hist[5]=score;
  for(let i=4;i>=0;i--) hist[i]=Math.max(45,Math.min(100,hist[i+1]-seeded(e.id+'h'+i,-7,7)));
  const months=Array.from({length:6},(_,i)=>new Date(realToday.getFullYear(),realToday.getMonth()-(5-i),1).toLocaleDateString('en-US',{month:'short'}));
  return {
    e, score, delta, band:perfBand(score), goals, hist, months,
    attendance:attendancePct(e).month,
    tasks:seeded(e.id+'tc',68,98), quality:seeded(e.id+'ql',70,99), teamwork:seeded(e.id+'tw',70,99),
    projects:projects.filter(pr=>(pr.team||[]).includes(e.id)||pr.owner===e.id),
    nextReview:addDays(realToday,seeded(e.id+'rv',7,60))
  };
}
function perfRing(score,color,size){
  const r=size/2-4, c=2*Math.PI*r, off=c*(1-score/100), h=size/2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${h} ${h})"/></svg>`;
}
function perfTrend(m){ return m.delta===0 ? '<span class="pf2-trend">— no change</span>' : `<span class="pf2-trend ${m.delta>0?'up':'down'}">${m.delta>0?'▲':'▼'} ${Math.abs(m.delta)} vs last quarter</span>`; }

function perfCardHTML(m){
  const e=m.e, g=m.goals.slice(0,2);
  return `<div class="perf-card pf2-card" data-id="${e.id}">
    <div class="perf-head">
      <div class="perf-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div><div class="perf-name">${escHtml(e.name)}</div><div class="perf-role">${deptEmoji(e.dept)} ${escHtml(e.role)}</div></div>
      <div class="pf2-ring">${perfRing(m.score,m.band.c,48)}<b>${m.score}</b></div>
    </div>
    <div class="pf2-meta"><span class="pf2-band" style="--c:${m.band.c}">${m.band.label}</span>${perfTrend(m)}</div>
    <div class="pf2-kpis">
      <div><b>${m.attendance}%</b><small>Attendance</small></div>
      <div><b>${m.tasks}%</b><small>Tasks done</small></div>
      <div><b>${m.projects.length}</b><small>Projects</small></div>
    </div>
    ${g.map(x=>`<div class="perf-goal"><div class="perf-goal-top">${escHtml(x.name)}<span class="pct">${x.pct}%</span></div><div class="perf-bar-track"><div class="perf-bar-fill" style="width:${x.pct}%"></div></div></div>`).join('')}
    <div class="pf2-foot">Next review · ${m.nextReview.toLocaleDateString('en-US',{month:'short',day:'numeric'})} · tap for details</div>
  </div>`;
}

function perfOpenDetail(id){
  const e=employees.find(x=>x.id===id); if(!e) return;
  const m=perfModel(e);
  const areas=[['Attendance',m.attendance],['Task completion',m.tasks],['Work quality',m.quality],['Teamwork',m.teamwork]];
  const best=areas.slice().sort((x,y)=>y[1]-x[1])[0], low=areas.slice().sort((x,y)=>x[1]-y[1])[0];
  const bars=rows=>`<div class="hc-bars">${rows.map(([l,v])=>`<div class="hc-line"><span>${escHtml(l)}</span><div class="hc-bar"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join('')}</div>`;

  const W=300,H=70, min=40, max=100;
  const pts=m.hist.map((v,i)=>[10+i*(W-20)/5, 8+(H-16)*(1-(v-min)/(max-min))]);
  const spark=`<svg class="pf2-spark" viewBox="0 0 ${W} ${H+16}" preserveAspectRatio="none" role="img" aria-label="Score trend">
    <polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${m.band.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p,i)=>`<circle class="pf2-pt" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="${i===5?4.5:3}" fill="${m.band.c}"><title>${m.months[i]}: ${m.hist[i]}</title></circle><text x="${p[0]}" y="${H+12}" text-anchor="middle">${m.months[i]}</text>`).join('')}
  </svg>`;

  const projRows=m.projects.length ? m.projects.map(pr=>{
    const sc=PROJ_STATUS_COLOR[pr.status], isOwner=pr.owner===e.id;
    return `<button class="hc-row" data-proj="${pr.id}" type="button">
      <div class="hc-main"><strong>${escHtml(pr.name)} ${isOwner?'<span class="pf-chip ok">Owner</span>':''}</strong><small>${pr.status} · Due ${escHtml(pr.deadline)}</small><div class="hc-bar"><i style="width:${pr.progress}%;background:${sc.c}"></i></div></div>
      <span class="hc-pct">${pr.progress}%</span></button>`;
  }).join('') : '<div class="hc-empty">Not assigned to any project right now.</div>';

  const html=`
    <div class="hc-hero">
      <div class="pf2-ring" style="margin:0;width:72px;height:72px">${perfRing(m.score,m.band.c,72)}<b style="font-size:20px">${m.score}</b></div>
      <div class="hc-big" style="font-size:26px">${m.band.label}<small>${escHtml(e.role)} · ${escHtml(e.dept)} · ${perfTrend(m)}</small></div>
      <button class="ac-btn" type="button" data-profile style="margin-left:auto">View full profile →</button>
    </div>
    <div class="hc-sec">Score trend · last 6 months</div>
    ${spark}
    <div class="pf2-read" id="pfSparkRead">Tap a point to see that month’s score</div>
    <div class="hc-sec">Performance areas</div>
    <div class="hc-bars">${areas.map(([l,v],i)=>`<div class="hc-line pf2-act" data-area="${i}" role="button" tabindex="0"><span>${escHtml(l)}</span><div class="hc-bar"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join('')}</div>
    <div class="pf2-read" id="pfAreaRead">Tap an area to compare with the team average</div>
    <div class="hc-sec">Goals · tap a goal to add +10%</div>
    <div class="hc-bars">${m.goals.map((g,i)=>`<div class="hc-line pf2-act" data-gi="${i}" role="button" tabindex="0" title="Tap to add +10%"><span>${escHtml(g.name)}</span><div class="hc-bar"><i style="width:${g.pct}%"></i></div><b>${g.pct}%</b></div>`).join('')}</div>
    <div class="hc-sec">Projects</div>
    <div>${projRows}</div>
    <div class="hc-sec">Review</div>
    <div class="hc-row" style="cursor:default"><div class="hc-main"><strong>Next review · ${m.nextReview.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</strong>
      <small>Strongest area: ${best[0]} (${best[1]}%) · Focus area: ${low[0]} (${low[1]}%)</small></div><button class="ac-btn" type="button" data-remind>🔔 Remind me</button></div>`;

  window.__hcDialog(e.name, 'Performance details', html, (body,close)=>{
    body.querySelector('[data-profile]').addEventListener('click',()=>{ close(); window.openEmployeeDetail(e.id); });
    body.querySelectorAll('[data-proj]').forEach(b=>b.addEventListener('click',()=>{ close(); openProjectDetail(b.dataset.proj); }));
    /* score trend points */
    body.querySelectorAll('.pf2-pt').forEach(c=>c.addEventListener('click',()=>{
      const i=+c.dataset.i, v=m.hist[i], prev=i>0?m.hist[i-1]:null;
      body.querySelector('#pfSparkRead').textContent = m.months[i]+' · score '+v+(prev===null?'':(v>=prev?' (▲ ':' (▼ ')+Math.abs(v-prev)+' vs '+m.months[i-1]+')');
    }));
    /* performance areas vs team average */
    const all=employees.map(perfModel);
    const key=['attendance','tasks','quality','teamwork'];
    body.querySelectorAll('[data-area]').forEach(r=>{
      const go=()=>{ const i=+r.dataset.area, k=key[i], mine=areas[i][1], avg=Math.round(all.reduce((n,x)=>n+x[k],0)/all.length), diff=mine-avg;
        body.querySelectorAll('[data-area]').forEach(x=>x.classList.toggle('on',x===r));
        body.querySelector('#pfAreaRead').textContent = areas[i][0]+': '+mine+'% · team average '+avg+'% · '+(diff===0?'on par':(diff>0?'▲ ':'▼ ')+Math.abs(diff)+' pts '+(diff>0?'above':'below')); };
      r.addEventListener('click',go); r.addEventListener('keydown',ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); go(); } });
    });
    /* goals: +10% per tap, wraps back to the original value after 100% */
    body.querySelectorAll('[data-gi]').forEach(r=>{
      const go=()=>{ const i=+r.dataset.gi, g=m.goals[i], store=perfGoalStore.get(), k=e.id+'|'+i;
        g.pct = g.pct>=100 ? g.base : Math.min(100,g.pct+10);
        if(g.pct===g.base) delete store[k]; else store[k]=g.pct;
        perfGoalStore.set(store);
        r.querySelector('i').style.width=g.pct+'%'; r.querySelector('b').textContent=g.pct+'%';
        renderPerformance();
        pfSay(g.pct>=100 ? 'Goal completed 🎉' : g.name+' → '+g.pct+'%'); };
      r.addEventListener('click',go); r.addEventListener('keydown',ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); go(); } });
    });
    /* review reminder -> shows up in Notifications and updates the badges */
    const rb=body.querySelector('[data-remind]');
    if(rb) rb.addEventListener('click',()=>{
      window.pushNotification({ cat:'reminder', title:'Review reminder set', message:e.name+' · '+m.nextReview.toLocaleDateString('en-US',{month:'short',day:'numeric'}), empId:e.id });
      rb.textContent='✓ Reminder added'; rb.disabled=true;
    });
  });
}

function renderPerformance(){
  if(window.__ppReady) ppRender();
  const models=employees.map(perfModel);
  const avg=models.length?Math.round(models.reduce((n,m)=>n+m.score,0)/models.length):0;
  const top=models.slice().sort((a,b)=>b.score-a.score)[0];
  const watch=models.filter(m=>m.band.k==='watch').length;
  const due=models.filter(m=>(m.nextReview-realToday)/86400000<=30).length;
  const tile=(l,v,sub,act,on)=>`<button type="button" class="pf-stat pf-stat-btn${on?' on':''}" data-act="${act}"><small>${l}</small><b>${v}</b><em>${sub}</em></button>`;
  window.__perfTopId = top ? top.e.id : null;
  document.getElementById('perfStats').innerHTML =
    tile('Team average',avg,'out of 100 · tap to reset','avg',false)+
    tile('Top performer',top?top.score:'—',top?escHtml(top.e.name)+' · tap to open':'','top',false)+
    tile('Needs attention',watch,'score below 75','watch',perfState.band==='watch')+
    tile('Reviews due',due,'within 30 days','due',perfState.due);

  document.querySelectorAll('#perfBandChips .pf-chip-btn').forEach(b=>{
    const k=b.dataset.b, n=k==='all'?models.length:models.filter(m=>m.band.k===k).length;
    if(!b.dataset.label) b.dataset.label=b.textContent.trim();
    b.classList.toggle('active',perfState.band===k);
    b.innerHTML=b.dataset.label+`<b>${n}</b>`;
  });

  let list=models.filter(m=>(perfState.band==='all'||m.band.k===perfState.band) &&
    (!perfState.q || (m.e.name+' '+m.e.role+' '+m.e.dept).toLowerCase().includes(perfState.q)) &&
    (!perfState.due || (m.nextReview-realToday)/86400000<=30));
  const sorters={ 'score-desc':(a,b)=>b.score-a.score, 'score-asc':(a,b)=>a.score-b.score, 'trend':(a,b)=>b.delta-a.delta, 'name':(a,b)=>a.e.name.localeCompare(b.e.name) };
  list.sort(sorters[perfState.sort]||sorters['score-desc']);

  document.getElementById('perfGrid').innerHTML = list.length ? list.map(perfCardHTML).join('') : '<div class="nf-empty" style="grid-column:1/-1">No employees match these filters.</div>';
  document.querySelectorAll('.perf-card').forEach(el=>{
    el.addEventListener('click',()=>perfOpenDetail(el.dataset.id));
  });
}
(function setupPerformanceFilters(){
  document.getElementById('perfSearch').addEventListener('input',e=>{ perfState.q=e.target.value.trim().toLowerCase(); renderPerformance(); });
  document.getElementById('perfBandChips').addEventListener('click',e=>{ const b=e.target.closest('[data-b]'); if(!b) return; perfState.band=b.dataset.b; renderPerformance(); });
  document.getElementById('perfSort').addEventListener('change',e=>{ perfState.sort=e.target.value; renderPerformance(); });
  const toGrid=()=>{ const g=document.getElementById('perfGrid'); if(g&&g.scrollIntoView) g.scrollIntoView({behavior:'smooth',block:'start'}); };
  document.getElementById('perfStats').addEventListener('click',e=>{
    const b=e.target.closest('[data-act]'); if(!b) return;
    const a=b.dataset.act;
    if(a==='top'){ if(window.__perfTopId) perfOpenDetail(window.__perfTopId); return; }
    if(a==='avg'){ perfState.band='all'; perfState.due=false; perfState.q=''; perfState.sort='score-desc'; document.getElementById('perfSearch').value=''; document.getElementById('perfSort').value='score-desc'; }
    if(a==='watch'){ perfState.band = perfState.band==='watch' ? 'all' : 'watch'; }
    if(a==='due'){ perfState.due = !perfState.due; }
    renderPerformance(); toGrid();
  });
  const sp=document.getElementById('pfSpotlight');
  const openSpot=()=>{ const e=employees.find(x=>x.name==='Nour Zeidan')||employees.find(x=>x.id===window.__perfTopId)||employees[0]; if(e) perfOpenDetail(e.id); };
  sp.addEventListener('click',openSpot);
  sp.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); openSpot(); } });

  /* Company pulse: tap a mood to check in (one vote per day, tap again to undo) */
  const MOODS=[['great','😊','Great',42],['good','🙂','Good',44],['ok','😐','Okay',11],['low','😕','Low',3]];
  const vk='pulesPulseVote', today=new Date().toISOString().slice(0,10);
  const getVote=()=>{ try{ const v=JSON.parse(localStorage.getItem(vk)||'null'); return v&&v.d===today?v.m:null; }catch(_){ return null; } };
  const setVote=m=>{ try{ if(m) localStorage.setItem(vk,JSON.stringify({d:today,m})); else localStorage.removeItem(vk); }catch(_){} };
  function renderPulse(){
    const v=getVote(), total=100+(v?1:0);
    const cnt=Object.fromEntries(MOODS.map(x=>[x[0],x[3]+(v===x[0]?1:0)]));
    const pct=k=>Math.round(cnt[k]/total*100);
    const pos=Math.round((cnt.great+cnt.good)/total*100);
    document.getElementById('pulseMoods').innerHTML=MOODS.map(x=>`<button type="button" class="pulse-mood${v===x[0]?' on':''}" data-m="${x[0]}">${x[1]} ${x[2]} <b>${pct(x[0])}%</b></button>`).join('');
    document.getElementById('pulseScore').textContent=pos+'%';
    document.getElementById('pulseFill').style.width=pos+'%';
    document.getElementById('pulseNote').textContent=v?'positive team sentiment · your check-in is counted':'positive team sentiment · tap a mood to check in';
  }
  document.getElementById('pulseMoods').addEventListener('click',e=>{
    const b=e.target.closest('[data-m]'); if(!b) return;
    const m=b.dataset.m; if(getVote()===m){ setVote(null); pfSay('Check-in removed'); } else { setVote(m); pfSay('Thanks for checking in'); }
    renderPulse();
  });
  document.getElementById('pulseLive').addEventListener('click',()=>{
    const box=document.getElementById('pulseMoods'); box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge');
  });
  renderPulse();
})();
renderPerformance();

