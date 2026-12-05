/* @file 14-home-team-and-activity.js — Home: employee strip and activity flow */
/* =========================================================
   EMPLOYEE STRIP
========================================================= */

function attendancePct(emp){
  return {
    day: seeded(emp.id+'atd', 82, 100),
    week: seeded(emp.id+'atw', 78, 99),
    month: seeded(emp.id+'atm', 74, 98)
  };
}

function renderEmpStrip(){
  document.getElementById('empStrip').innerHTML = employees.map(e=>{
    const a = attendancePct(e);
    return `<div class="emp-chip ${e.id===selectedEmpId?'active':''}" data-emp="${e.id}">
      <div class="emp-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div>
        <div class="emp-name">${escHtml(e.name)}</div>
        <div class="emp-role">${deptEmoji(e.dept)} ${escHtml(e.role)}</div>
        <div class="emp-atd-row">
          <span class="emp-atd" title="Today">D ${a.day}%</span>
          <span class="emp-atd" title="This week">W ${a.week}%</span>
          <span class="emp-atd" title="This month">M ${a.month}%</span>
        </div>
      </div>
    </div>`;
  }).join('');

  document.querySelectorAll('.emp-chip').forEach(el=>{
    el.addEventListener('click',()=>{ selectedEmpId=el.dataset.emp; renderEmpStrip(); renderFlow(); renderRoster(); });
  });
}


/* =========================================================
   ACTIVITY FLOW
========================================================= */

function nodeGlyph(type){
  if(type==='checkin-ontime' || type==='checkin-late') return '↧';
  if(type==='checkout') return '↥';
  if(type==='break') return '❚❚';
  if(type==='overtime') return '+';
  return '•';
}

const dayTagColors={
  workday:['var(--emerald-bg)','var(--emerald)'],
  weekend:['#EDEEF4','var(--ink-soft)'],
  holiday:['var(--amber-bg)','var(--amber)'],
  event:['var(--violet-bg)','var(--violet)'],
  leave:['var(--rose-bg)','var(--rose)'],
  upcoming:['var(--surface-2)','var(--ink-faint)']
};

function statusForDay(emp, dKey){
  const d = parseKey(dKey);
  const ds = dayState(d);
  if(ds.type!=='workday') return { color: (dayTagColors[ds.type]||dayTagColors.workday)[1], label: ds.label };
  const nodes = generateDayEvents(emp, dKey);
  if(nodes.length===0) return { color:'var(--rose)', label:'Absent' };
  const checkinNode = nodes.find(n=>n.type==='checkin-ontime'||n.type==='checkin-late');
  if(checkinNode && checkinNode.type==='checkin-late') return { color:'var(--amber)', label:'Late' };
  return { color:'var(--emerald)', label:'Present' };
}

function hoursWorkedForDay(emp, dKey){
  const d = parseKey(dKey);
  const ds = dayState(d);
  if(ds.type!=='workday') return 0;
  const nodes = generateDayEvents(emp, dKey);
  if(nodes.length===0) return 0;
  const ci = nodes.find(n=>n.type==='checkin-ontime'||n.type==='checkin-late');
  if(!ci) return 0;
  const co = nodes.find(n=>n.type==='checkout');
  const brStart = nodes.find(n=>n.label==='Break started');
  const brEnd = nodes.find(n=>n.label==='Break ended');
  const endTime = co ? co.time : emp.shiftEnd;
  let mins = endTime - ci.time;
  if(brStart && brEnd) mins -= (brEnd.time - brStart.time);
  return Math.max(0, Math.round((mins/60)*10)/10);
}


let flowViewMode = 'day';

function renderFlow(){
  const emp=employees.find(e=>e.id===selectedEmpId);
  if(!emp) return;
  document.getElementById('flowEmpName').textContent = emp.name;
  afUpdateChrome(emp);

  if(flowViewMode==='week') renderFlowWeek(emp);
  else if(flowViewMode==='month') renderFlowMonth(emp);
  else renderFlowDay(emp);
}

function goToDay(dKey){
  selectedDateKey = dKey;
  flowViewMode = 'day';
  document.querySelectorAll('#flowViewToggle button').forEach(b=>b.classList.toggle('active', b.dataset.view==='day'));
  renderFlow();
}

document.getElementById('flowViewProfileBtn').addEventListener('click', ()=>openEmployeeDetail(selectedEmpId));

function statusGlyph(label){
  if(label==='Present') return '✓';
  if(label==='Late') return '!';
  if(label==='Absent') return '×';
  if(label==='Weekend') return '—';
  if(label==='Upcoming working day') return '·';
  if(label==='Company Holiday') return '★';
  if(label==='Leave requests') return 'L';
  return '•';
}

/* ---- Attendance & Leaves: colours, legend, wavy timeline ---- */
const AF_TYPE_COLOR={
  'checkin-ontime':'var(--af-checkin)','checkin-late':'var(--af-late)','break':'var(--af-break-pink)',
  'overtime':'var(--af-overtime)','checkout':'var(--af-checkout)'
};
function afStatusColor(label){
  if(label==='Present') return 'var(--af-checkin)';
  if(label==='Late') return 'var(--af-late)';
  if(label==='Absent') return 'var(--af-absent)';
  if(label==='Leave requests') return 'var(--af-break)';
  if(label==='Company Holiday') return 'var(--af-overtime)';
  return 'var(--af-neutral)';
}
const AF_LEGENDS={
  day:[['Check-in','var(--af-checkin)'],['Late','var(--af-late)'],['Break','var(--af-break-pink)'],['Overtime','var(--af-overtime)'],['Check-out','var(--af-checkout)']],
  range:[['Present','var(--af-checkin)'],['Late','var(--af-late)'],['Absent','var(--af-absent)'],['Leave','var(--af-break)'],['Holiday','var(--af-overtime)'],['Weekend / upcoming','var(--af-neutral)']]
};
function afUpdateChrome(emp){
  const items=AF_LEGENDS[flowViewMode==='day'?'day':'range'];
  document.getElementById('flowLegend').innerHTML = items.map(([t,c])=>`<div class="legend-item"><span class="legend-dot" style="background:${c}"></span>${t}</div>`).join('');
  const av=document.getElementById('flowEmpAvatar');
  if(av){ av.textContent = emp.name.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase(); av.style.background = emp.color; }
}

function buildNodeFlowSVG(nodes, opts){
  const o = Object.assign({ radius:20, amp:42, minGap:110, height:214, smallText:false }, opts||{});
  const n = nodes.length;
  const wrapW = (document.getElementById('attFlowScroll')||{}).clientWidth || 620;
  const pad = o.radius + 34;
  const width = Math.max(wrapW-4, n*o.minGap + pad);
  const height = o.height;
  const midY = height/2 + 2;

  const pts = nodes.map((node,i)=>{
    const x = n===1 ? width/2 : pad + i*((width-pad*2)/(n-1));
    const y = midY + (n>1 ? (i%2===0?-o.amp:o.amp) : 0);
    return { x, y, ...node };
  });

  let path='';
  if(pts.length>1){
    path = `M ${pts[0].x} ${pts[0].y}`;
    for(let i=0;i<pts.length-1;i++){
      const p0=pts[i], p1=pts[i+1], mx=(p0.x+p1.x)/2;
      path += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
  }

  const r=o.radius, fs=o.smallText?'font-size:9.5px':'';
  const svgNodes = pts.map(p=>{
    const top = p.topLabel ? `<text x="${p.x}" y="${p.y-r-11}" text-anchor="middle" class="node-time" style="${fs}">${p.topLabel}</text>` : '';
    const bottom = p.bottomLabel ? `<text x="${p.x}" y="${p.y+r+17}" text-anchor="middle" class="node-label" style="${fs}">${p.bottomLabel}</text>` : '';
    const tip = p.tip ? `<title>${p.tip}</title>` : '';
    return `<g class="af-node${p.date?' flow-node-pt':''}"${p.date?` data-date="${p.date}" style="cursor:pointer"`:''}>
      ${tip}
      <circle class="af-main" cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.color}"></circle>
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="none" stroke="white" stroke-width="${r>14?2.5:1.5}"></circle>
      <text x="${p.x}" y="${p.y+(r>14?4.5:3.5)}" text-anchor="middle" class="node-icon" style="${r<=14?'font-size:10px':''}">${p.glyph||''}</text>
      ${top}${bottom}
    </g>`;
  }).join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${path ? `<path d="${path}" fill="none" stroke="var(--af-line)" stroke-width="2.5" stroke-linecap="round"></path>` : ''}
    ${svgNodes}
  </svg>`;
}

function renderFlowWeek(emp){
  const base = parseKey(selectedDateKey);
  const sunday = addDays(base, -base.getDay());
  const days = Array.from({length:7}, (_,i)=>addDays(sunday,i));

  document.getElementById('flowMeta').textContent = emp.role+' · '+emp.company+' · Week of '+sunday.toLocaleDateString('en-US',{ month:'short', day:'numeric' });
  const tagEl = document.getElementById('dayTag');
  tagEl.textContent = 'This week';
  tagEl.style.background='var(--brand-bg)'; tagEl.style.color='var(--brand-dark)';

  const wrap = document.getElementById('attFlowScroll');

  const nodes = days.map(d=>{
    const dKey = dateKey(d);
    const st = statusForDay(emp, dKey);
    const hrs = hoursWorkedForDay(emp, dKey);
    return {
      date: dKey,
      color: afStatusColor(st.label),
      glyph: statusGlyph(st.label),
      topLabel: d.toLocaleDateString('en-US',{ weekday:'short' })+' '+d.getDate(),
      bottomLabel: hrs>0 ? hrs+'h · '+st.label : st.label
    };
  });

  const svg = buildNodeFlowSVG(nodes, { radius:20, amp:42, minGap:112 });
  wrap.innerHTML = svg;

  wrap.querySelectorAll('.flow-node-pt').forEach(el=>{
    el.addEventListener('click',()=>goToDay(el.dataset.date));
  });
}

function renderFlowMonth(emp){
  const base = parseKey(selectedDateKey);
  const year = base.getFullYear(), month = base.getMonth();
  const firstDay = new Date(year,month,1);
  const daysInMonth = new Date(year,month+1,0).getDate();

  document.getElementById('flowMeta').textContent = emp.role+' · '+emp.company+' · '+firstDay.toLocaleDateString('en-US',{ month:'long', year:'numeric' });
  const tagEl = document.getElementById('dayTag');
  tagEl.textContent = firstDay.toLocaleDateString('en-US',{ month:'short', year:'numeric' });
  tagEl.style.background='var(--violet-bg)'; tagEl.style.color='var(--violet)';

  const wrap = document.getElementById('attFlowScroll');

  const monthDays = Array.from({length:daysInMonth}, (_,i)=>new Date(year,month,i+1));
  const nodes = monthDays.map(d=>{
    const dKey = dateKey(d);
    const st = statusForDay(emp, dKey);
    return { date: dKey, color: afStatusColor(st.label), glyph:String(d.getDate()) };
  });

  const svg = buildNodeFlowSVG(nodes, { radius:13, amp:24, minGap:42, height:112, smallText:true });
  wrap.innerHTML = svg;

  wrap.querySelectorAll('.flow-node-pt').forEach(el=>{
    el.addEventListener('click',()=>goToDay(el.dataset.date));
    const dKey = el.dataset.date;
    const st = statusForDay(emp, dKey);
    const titleEl = document.createElementNS('http://www.w3.org/2000/svg','title');
    titleEl.textContent = dKey+' — '+st.label;
    el.appendChild(titleEl);
  });
}



function renderFlowDay(emp){
  const d=parseKey(selectedDateKey);
  const state=dayState(d);
  const dayLabel=d.toLocaleDateString('en-US',{ weekday:'long', month:'short', day:'numeric' });

  document.getElementById('flowMeta').textContent = emp.role+' · '+emp.company+' · '+dayLabel+' · Shift '+fmtTime(emp.shiftStart)+' – '+fmtTime(emp.shiftEnd);

  const tc = dayTagColors[state.type] || dayTagColors.workday;
  const tagEl = document.getElementById('dayTag');
  tagEl.textContent = state.label;
  tagEl.style.background = tc[0];
  tagEl.style.color = tc[1];

  const nodes = generateDayEvents(emp, selectedDateKey);
  const wrap = document.getElementById('attFlowScroll');

  if(nodes.length===0){
    wrap.innerHTML = `<div class="flow-empty">No movement recorded for ${escHtml(emp.name.split(' ')[0])} on this day.</div>`;
    return;
  }

  const flowNodes = nodes.map((n,i)=>({
    color: AF_TYPE_COLOR[n.type] || 'var(--af-neutral)',
    glyph: String(i+1),
    topLabel: fmtTime(n.time),
    bottomLabel: n.label,
    tip: n.label+' · '+fmtTime(n.time)
  }));
  wrap.innerHTML = buildNodeFlowSVG(flowNodes, { radius:20, amp:42, minGap:118 });
}

document.getElementById('flowViewToggle').addEventListener('click', e=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  flowViewMode = btn.dataset.view;
  document.querySelectorAll('#flowViewToggle button').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderFlow();
});

/* ---- Attendance & Leaves: name menu + CSV downloads ---- */
(function setupAttendanceDownloads(){
  const btn=document.getElementById('flowMenuBtn');
  const menu=document.getElementById('flowMenu');
  const fromEl=document.getElementById('afFrom');
  const toEl=document.getElementById('afTo');
  let scope='emp';

  function bounds(kind){
    const base=parseKey(selectedDateKey);
    if(kind==='day') return [base,base];
    if(kind==='week'){ const sun=addDays(base,-base.getDay()); return [sun,addDays(sun,6)]; }
    return [new Date(base.getFullYear(),base.getMonth(),1), new Date(base.getFullYear(),base.getMonth()+1,0)];
  }
  const short=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});
  function refreshLabels(){
    const [w1,w2]=bounds('week'), base=parseKey(selectedDateKey);
    document.getElementById('afDlDay').textContent=base.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
    document.getElementById('afDlWeek').textContent=short(w1)+' – '+short(w2);
    document.getElementById('afDlMonth').textContent=base.toLocaleDateString('en-US',{month:'long',year:'numeric'});
    if(!fromEl.value||!toEl.value){ fromEl.value=dateKey(w1); toEl.value=dateKey(w2); }
  }
  function openMenu(){ refreshLabels(); menu.hidden=false; btn.setAttribute('aria-expanded','true'); }
  function closeMenu(){ menu.hidden=true; btn.setAttribute('aria-expanded','false'); }
  btn.addEventListener('click',e=>{ e.stopPropagation(); menu.hidden ? openMenu() : closeMenu(); });
  menu.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',closeMenu);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!menu.hidden){ closeMenu(); btn.focus(); } });
  document.getElementById('flowViewProfileBtn').addEventListener('click',closeMenu);

  document.getElementById('afScope').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    scope=b.dataset.scope;
    document.querySelectorAll('#afScope button').forEach(x=>x.classList.toggle('active',x===b));
  });

  const csv=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  function rowsFor(emp,from,to){
    const out=[];
    for(let d=new Date(from); d<=to; d=addDays(d,1)){
      const k=dateKey(d), st=statusForDay(emp,k), ds=dayState(d);
      let ci='',bs='',be='',ot='',co='',hrs='';
      if(ds.type==='workday'){
        const nodes=generateDayEvents(emp,k);
        const f=fn=>{ const n=nodes.find(fn); return n?fmtTime(n.time):''; };
        ci=f(n=>n.type==='checkin-ontime'||n.type==='checkin-late');
        bs=f(n=>n.label==='Break started'); be=f(n=>n.label==='Break ended');
        ot=f(n=>n.type==='overtime'); co=f(n=>n.type==='checkout');
        hrs=hoursWorkedForDay(emp,k);
      }
      out.push([emp.empId||emp.id, emp.name, emp.dept, k, d.toLocaleDateString('en-US',{weekday:'long'}), st.label, ci,bs,be,ot,co,hrs]);
    }
    return out;
  }
  function download(kind){
    let from,to;
    if(kind==='range'){
      if(!fromEl.value||!toEl.value){ window.showUrgentToast('Pick a start and end date first'); return; }
      from=parseKey(fromEl.value); to=parseKey(toEl.value);
      if(from>to){ const t=from; from=to; to=t; }
      if((to-from)/86400000>366){ window.showUrgentToast('Please choose a range of up to one year'); return; }
    } else { [from,to]=bounds(kind); }

    const emp=employees.find(e=>e.id===selectedEmpId);
    const list = scope==='team' ? employees : (emp?[emp]:[]);
    if(!list.length) return;
    const head=['Employee ID','Employee','Department','Date','Day','Status','Check-in','Break start','Break end','Overtime','Check-out','Hours worked'];
    const lines=[head.map(csv).join(',')];
    list.forEach(e=>rowsFor(e,from,to).forEach(r=>lines.push(r.map(csv).join(','))));

    const who = scope==='team' ? 'team' : emp.name.toLowerCase().replace(/\s+/g,'-');
    const name=`attendance_${who}_${kind}_${dateKey(from)}_${dateKey(to)}.csv`;
    const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),1500);
    window.showUrgentToast('Downloaded '+name);
    closeMenu();
  }
  menu.querySelectorAll('[data-dl]').forEach(b=>b.addEventListener('click',()=>download(b.dataset.dl)));
})();

/* ---- Workforce Insights: period picker, donut, details ---- */
(function setupWorkforceInsights(){
  const periodBtn=document.getElementById('wfPeriodBtn');
  const periodMenu=document.getElementById('wfPeriodMenu');
  if(!periodBtn||!periodMenu) return;
  const labelEl=document.getElementById('wfPeriodLabel');
  const dateInput=document.getElementById('wfDate');
  const COLORS={present:'#66866B',late:'#c9a15f',absent:'#d3a3ae'};
  let state={kind:'week',anchor:new Date(realToday),opt:'thisweek'};
  let stats=null;

  const weekStart=d=>addDays(d,-d.getDay());
  const sameDay=(a,b)=>dateKey(a)===dateKey(b);
  const short=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric'});

  function range(){
    const a=state.anchor;
    if(state.kind==='today') return [new Date(a),new Date(a)];
    if(state.kind==='week'){ const st=weekStart(a); return [st,addDays(st,6)]; }
    return [new Date(a.getFullYear(),a.getMonth(),1), new Date(a.getFullYear(),a.getMonth()+1,0)];
  }
  function periodLabel(){
    const a=state.anchor;
    if(state.kind==='today') return sameDay(a,realToday)?'Today':short(a);
    if(state.kind==='week'){
      const diff=Math.round((weekStart(realToday)-weekStart(a))/(7*86400000));
      return diff===0?'This Week':diff===1?'Last Week':'Week of '+short(weekStart(a));
    }
    const diff=(realToday.getFullYear()-a.getFullYear())*12+realToday.getMonth()-a.getMonth();
    return diff===0?'This Month':diff===1?'Last Month':a.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  }

  function compute(){
    const [from,to]=range();
    const end=to>realToday?new Date(realToday):to;
    const per=employees.map(emp=>({emp,present:0,late:0,absent:0,total:0}));
    let days=0;
    for(let d=new Date(from); d<=end; d=addDays(d,1)){
      if(dayState(d).type!=='workday') continue;
      days++;
      const k=dateKey(d);
      per.forEach(r=>{
        const lab=statusForDay(r.emp,k).label;
        if(lab==='Present') r.present++; else if(lab==='Late') r.late++; else if(lab==='Absent') r.absent++; else return;
        r.total++;
      });
    }
    const sum=key=>per.reduce((t,r)=>t+r[key],0);
    return { from,to,per,days, present:sum('present'), late:sum('late'), absent:sum('absent'), total:sum('total') };
  }

  function render(){
    stats=compute();
    labelEl.textContent=periodLabel();
    periodMenu.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.p===state.opt));
    const T=stats.total;
    const pct=n=>T?Math.round(n/T*100):0;
    document.getElementById('wfPct').textContent=T?Math.round((stats.present+stats.late)/T*100)+'%':'—';
    document.getElementById('wfPresent').textContent=stats.present+' ('+pct(stats.present)+'%)';
    document.getElementById('wfLate').textContent=stats.late+' ('+pct(stats.late)+'%)';
    document.getElementById('wfAbsent').textContent=stats.absent+' ('+pct(stats.absent)+'%)';
    const r=48, c=2*Math.PI*r;
    let off=0;
    const seg=(n,color)=>{ const len=T?n/T*c:0; const el=len>0?`<circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="12" stroke-dasharray="${len} ${c-len}" stroke-dashoffset="${-off}"/>`:''; off+=len; return el; };
    document.getElementById('wfDonutSvg').innerHTML =
      `<circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/>`+
      seg(stats.present,COLORS.present)+seg(stats.late,COLORS.late)+seg(stats.absent,COLORS.absent);
    document.getElementById('wfCaption').textContent = T
      ? (state.kind==='today' ? stats.total+' employees · tap for details' : stats.days+' working day'+(stats.days===1?'':'s')+' · tap for details')
      : 'No working days yet';
  }
  window.__renderWorkforce=render;

  /* keep the Attendance & Leaves timeline on the same period */
  function syncFlow(){
    selectedDateKey=dateKey(state.anchor);
    flowViewMode=state.kind==='today'?'day':state.kind;
    document.querySelectorAll('#flowViewToggle button').forEach(b=>b.classList.toggle('active',b.dataset.view===flowViewMode));
    renderFlow();
  }
  function setPeriod(opt){
    const t=new Date(realToday);
    if(opt==='today') state={kind:'today',anchor:t,opt};
    else if(opt==='thisweek') state={kind:'week',anchor:t,opt};
    else if(opt==='lastweek') state={kind:'week',anchor:addDays(t,-7),opt};
    else if(opt==='thismonth') state={kind:'month',anchor:t,opt};
    else if(opt==='lastmonth') state={kind:'month',anchor:new Date(t.getFullYear(),t.getMonth()-1,1),opt};
    syncFlow(); render();
  }

  function closePeriod(){ periodMenu.hidden=true; periodBtn.setAttribute('aria-expanded','false'); }
  periodBtn.addEventListener('click',e=>{ e.stopPropagation(); const open=periodMenu.hidden; periodMenu.hidden=!open; periodBtn.setAttribute('aria-expanded',String(open)); });
  periodMenu.addEventListener('click',e=>{ e.stopPropagation(); const b=e.target.closest('button[data-p]'); if(!b) return; setPeriod(b.dataset.p); closePeriod(); });
  document.addEventListener('click',closePeriod);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') closePeriod(); });

  dateInput.max=todayKey();
  document.getElementById('wfCalBtn').addEventListener('click',()=>{
    closePeriod();
    try{ dateInput.showPicker(); }catch(_){ dateInput.focus(); }
  });
  dateInput.addEventListener('change',()=>{
    if(!dateInput.value) return;
    state={kind:'week',anchor:parseKey(dateInput.value),opt:'custom'};
    syncFlow(); render();
  });

  /* ---- details dialog ---- */
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const initials=n=>n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();
  const NAMES={present:'Present',late:'Late',absent:'Absent'};
  const dialogSub=()=>{ const [f,t]=[stats.from,stats.to]; return periodLabel()+' · '+(dateKey(f)===dateKey(t)?short(f):short(f)+' – '+short(t)); };

  function html(f){
    const T=stats.total, pct=n=>T?Math.round(n/T*100):0;
    const counts={all:stats.per.length,present:0,late:0,absent:0};
    stats.per.forEach(r=>{ ['present','late','absent'].forEach(k=>{ if(r[k]>0) counts[k]++; }); });
    const tabs=[['all','All'],['present','Present'],['late','Late'],['absent','Absent']].map(([k,l])=>
      `<button class="hc-tab${k===f?' active':''}" data-f="${k}" type="button">${l}<b>${counts[k]}</b></button>`).join('');
    const single=state.kind==='today';
    let list=stats.per.filter(r=>f==='all'||r[f]>0);
    if(f!=='all') list=list.slice().sort((a,b)=>b[f]-a[f]);

    const right=r=>{
      if(single){
        const k=dateKey(stats.from), lab=statusForDay(r.emp,k).label;
        const ci=generateDayEvents(r.emp,k).find(n=>n.type==='checkin-ontime'||n.type==='checkin-late');
        return lab==='Absent' ? 'Absent' : (lab==='Late'?'Late':'On time')+(ci?' · '+fmtTime(ci.time):'');
      }
      if(f!=='all') return r[f]+(r[f]===1?' day':' days');
      return r.total ? r.present+' on time · '+r.late+' late · '+r.absent+' absent' : 'No working days';
    };
    const rows=list.length ? list.map(r=>{
      const rate=r.total?Math.round((r.present+r.late)/r.total*100):0;
      return `<button class="hc-row" data-emp="${esc(r.emp.id)}" type="button">
        <span class="hc-avatar" style="background:${r.emp.color}">${esc(initials(r.emp.name))}</span>
        <div class="hc-main"><strong>${esc(r.emp.name)}</strong><small>${esc(r.emp.role)} · ${esc(r.emp.dept)}</small>
          ${single?'':`<div class="hc-bar"><i style="width:${rate}%"></i></div>`}</div>
        <span class="hc-pct" style="font-weight:600;font-size:12px;text-align:right">${esc(right(r))}</span>
      </button>`;
    }).join('') : '<div class="hc-empty">Nobody in this group for the selected period.</div>';

    const lines=['present','late','absent'].map(k=>`<div class="hc-line"><span>${NAMES[k]}</span><div class="hc-bar"><i style="width:${pct(stats[k])}%;background:${COLORS[k]}"></i></div><b>${pct(stats[k])}%</b></div>`).join('');
    return `
      <div class="hc-hero"><div class="hc-big">${T?Math.round((stats.present+stats.late)/T*100)+'%':'—'}<small>attended · ${T} record${T===1?'':'s'} across ${stats.per.length} employees</small></div></div>
      <div class="hc-bars">${lines}</div>
      <div class="hc-sec">Employees</div>
      <div class="hc-tabs">${tabs}</div>
      <div>${rows}</div>`;
  }
  function wire(root,close){
    root.querySelectorAll('.hc-tab').forEach(t=>t.addEventListener('click',()=>show(t.dataset.f)));
    root.querySelectorAll('[data-emp]').forEach(r=>r.addEventListener('click',()=>{ close(); window.openEmployeeDetail(r.dataset.emp); }));
  }
  function show(f){ if(!stats) render(); if(window.__hcDialog) window.__hcDialog('Workforce Insights',dialogSub(),html(f),wire); }

  document.getElementById('wfDonutBtn').addEventListener('click',()=>show('all'));
  document.querySelectorAll('#wfLegend button').forEach(b=>b.addEventListener('click',()=>show(b.dataset.status)));

  render();
})();



