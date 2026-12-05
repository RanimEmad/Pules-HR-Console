/* @file 04-projects.js — Projects page: gallery/list, project details, filters */
/* =========================================================
   PROJECTS
========================================================= */

const projects=[
  { id:'p1', name:'Employee Portal Revamp', client:'Internal', status:'In Progress', progress:72, deadline:'Oct 18, 2026', team:['ahmed','layla','rana'], hasIssue:false, desc:'Rebuilding the employee self-service portal with a new design system and faster onboarding flow.' },
  { id:'p2', name:'Recruitment Automation', client:'Internal', status:'Needs Review', progress:38, deadline:'Sep 30, 2026', team:['sarah','tariq'], hasIssue:true, desc:'Automating candidate screening and interview scheduling — blocked on the scoring rubric approval.' },
  { id:'p3', name:'Finance Dashboard', client:'Cedar Logistics', status:'In Progress', progress:54, deadline:'Nov 05, 2026', team:['khalid','omar'], hasIssue:false, desc:'Budget forecasting dashboard with live variance tracking for the finance team.' },
  { id:'p4', name:'Marketing Campaign Q4', client:'Skyline Real Estate', status:'Completed', progress:100, deadline:'Sep 15, 2026', team:['nour','dana'], hasIssue:false, desc:'End-of-year brand campaign across social and email channels.' },
  { id:'p5', name:'Network Upgrade', client:'Luminous Key', status:'Needs Review', progress:61, deadline:'Sep 28, 2026', team:['mousa','yousef'], hasIssue:true, desc:'Office network hardware refresh — vendor delivery delay is putting the deadline at risk.' },
  { id:'p6', name:'CI/CD Migration', client:'Petra Tech Solutions', status:'Planning', progress:12, deadline:'Dec 01, 2026', team:['yousef','rana'], hasIssue:false, desc:'Moving the deployment pipeline to a managed CI/CD platform.' },
  { id:'p7', name:'Mobile Attendance App', client:'Internal', status:'In Progress', progress:45, deadline:'Nov 20, 2026', team:['ahmed','omar','farah'], hasIssue:false, desc:'A lightweight mobile app for check-in/check-out and leave requests on the go.' },
  { id:'p8', name:'Brand Identity Refresh', client:'Cedar Logistics', status:'Planning', progress:8, deadline:'Dec 15, 2026', team:['dana','layla'], hasIssue:false, desc:'New logo, color system and brand guidelines ahead of the 2027 rebrand.' }
];

const PROJ_STATUS_COLOR={
  'In Progress':{bg:'rgba(49,130,206,.12)',c:'#3182CE'},
  'Needs Review':{bg:'rgba(214,158,46,.14)',c:'#92620a'},
  'Completed':{bg:'rgba(31,138,95,.12)',c:'#1F8A5F'},
  'Planning':{bg:'rgba(124,92,191,.12)',c:'#7C5CBF'}
};


/* escHtml is defined at the top of this script */

/* Extra project details (owner, priority, budget, tasks) — sample data for the seeded projects */
const PROJ_META={
  p1:{owner:'ahmed', priority:'High',   budget:48000, tasks:['Discovery & user research','Design system','Self-service profile page','Leave & payslip pages','Onboarding flow','QA & accessibility audit','Launch & training']},
  p2:{owner:'sarah', priority:'High',   budget:22000, tasks:['Define screening criteria','Scoring rubric approval','Candidate pipeline','Interview scheduler','Pilot with HR team']},
  p3:{owner:'khalid',priority:'Medium', budget:36000, tasks:['Gather finance requirements','Data model & imports','Budget forecast views','Variance tracking','Role-based access','Stakeholder demo']},
  p4:{owner:'nour',  priority:'Medium', budget:15000, tasks:['Campaign brief','Creative assets','Email sequence','Social calendar','Launch & reporting']},
  p5:{owner:'mousa', priority:'High',   budget:62000, tasks:['Site survey','Vendor selection','Hardware delivery','Switch & router install','Wi-Fi coverage test','Cut-over & sign-off']},
  p6:{owner:'yousef',priority:'Medium', budget:18000, tasks:['Audit current pipeline','Choose CI/CD platform','Migrate build jobs','Staging rollout','Team training']},
  p7:{owner:'omar',  priority:'Medium', budget:30000, tasks:['User stories','Check-in / check-out screens','Leave request flow','Push notifications','Beta with pilot team','Store release']},
  p8:{owner:'dana',  priority:'Low',    budget:12000, tasks:['Brand audit','Logo concepts','Color & type system','Guidelines document','Rollout plan']}
};
projects.forEach(p=>{ const m=PROJ_META[p.id]; if(!m) return; if(!p.owner) p.owner=m.owner; if(!p.priority) p.priority=m.priority; if(!p.tasks) p.tasks=m.tasks; });

const PROJ_DUR={ 'Planning':90, 'In Progress':60, 'Needs Review':30, 'Completed':20 };
function projOwner(p){ return employees.find(e=>e.id===p.owner) || employees.find(e=>e.id===(p.team&&p.team[0])) || null; }
function projBudget(p){ const v = p.budget!=null ? p.budget : (PROJ_META[p.id]&&PROJ_META[p.id].budget); return v ? (p.currency||'USD')+' '+Number(v).toLocaleString() : 'No budget'; }
function projTasks(p){
  const names = p.tasks || p.subtasks || [];
  const doneN = Math.round(names.length*p.progress/100);
  return names.map((t,i)=>({ t, done: (p.taskState && p.taskState.length===names.length) ? !!p.taskState[i] : i<doneN }));
}
function projDaysLeft(p){
  const d=new Date(p.deadline); if(isNaN(d)) return null;
  const t=new Date(realToday.getFullYear(),realToday.getMonth(),realToday.getDate());
  return Math.ceil((d-t)/86400000);
}
function projStart(p){ const end=new Date(p.deadline); return isNaN(end) ? null : addDays(end,-(PROJ_DUR[p.status]||45)); }
function projDueChip(p){
  if(p.status==='Completed') return '<span class="pf-chip ok">✓ Delivered</span>';
  const dl=projDaysLeft(p);
  if(dl==null) return '';
  if(dl<0) return `<span class="pf-chip bad">⚠ ${-dl}d overdue</span>`;
  return `<span class="pf-chip ${dl<=7?'warn':''}">${dl}d left</span>`;
}
function projAtRisk(p){ if(p.status==='Completed') return false; const dl=projDaysLeft(p); return !!p.hasIssue || (dl!=null && dl<0); }
function projToggleTask(p,i){
  const cur=projTasks(p).map(x=>x.done); cur[i]=!cur[i]; p.taskState=cur;
  const n=cur.length, d=cur.filter(Boolean).length;
  if(n) p.progress=Math.round(d/n*100);
  if(p.progress===100) p.status='Completed';
  else if(p.status==='Completed') p.status='In Progress';
  else if(p.status==='Planning' && d>0) p.status='In Progress';
}

function projFullCardHTML(p){
  const sc=PROJ_STATUS_COLOR[p.status];
  const icon=projectIconMarkup(p);
  const o=projOwner(p), tasks=projTasks(p), doneN=tasks.filter(t=>t.done).length, pr=p.priority||'Medium';
  const team=(p.team||[]).map(id=>employees.find(e=>e.id===id)).filter(Boolean);
  const stack=team.slice(0,4).map(e=>`<span class="pf-av" style="background:${e.color}" title="${escHtml(e.name)}">${escHtml(initials(e.name))}</span>`).join('') + (team.length>4?`<span class="pf-av more">+${team.length-4}</span>`:'');
  const risk = projAtRisk(p) && !(projDaysLeft(p)<0) ? '<span class="pf-chip bad">⚠ At risk</span>' : '';
  return `<div class="proj-card pf-card" data-id="${p.id}">
    <div class="proj-thumb" style="background:linear-gradient(135deg, ${sc.c}22, ${sc.c}44);">${icon}<span class="pf-prio ${pr.toLowerCase()}">${pr}</span></div>
    <div class="proj-name">${escHtml(p.name)}</div>
    <div class="proj-client">${escHtml(p.client)} · Due ${escHtml(p.deadline)}</div>
    <div class="pf-row"><span class="proj-status" style="background:${sc.bg};color:${sc.c}">${p.status}</span>${projDueChip(p)}${risk}</div>
    <div class="proj-bar-track" style="margin-top:10px;"><div class="proj-bar-fill" style="width:${p.progress}%;background:${sc.c}"></div></div>
    <div class="proj-foot"><span>${p.progress}% complete</span><span>${doneN}/${tasks.length} tasks</span></div>
    <div class="pf-owner">
      <span class="pf-av lg" style="background:${o?o.color:'#a7a09a'}">${escHtml(o?initials(o.name):'?')}</span>
      <div><small>Owner</small><b>${escHtml(o?o.name:(p.ownerName||'Not assigned'))}</b>${o?`<em>${escHtml(o.role)}</em>`:''}</div>
    </div>
    <div class="pf-bottom"><div class="pf-stack">${stack||'<small>No team yet</small>'}</div><span class="pf-budget">💰 ${projBudget(p)}</span></div>
  </div>`;
}

const projFilter={ q:'', status:'all', owner:'' };
function projFiltered(){
  return projects.filter(p=>{
    if(projFilter.status!=='all' && p.status!==projFilter.status) return false;
    const o=projOwner(p);
    if(projFilter.owner && !(o && o.id===projFilter.owner)) return false;
    if(projFilter.q){ const hay=(p.name+' '+p.client+' '+(o?o.name:'')+' '+(p.ownerName||'')).toLowerCase(); if(!hay.includes(projFilter.q)) return false; }
    return true;
  });
}
function projActivity(p){
  const team=(p.team||[]).map(id=>employees.find(e=>e.id===id)).filter(Boolean), o=projOwner(p), items=[];
  if(p.hasIssue) items.push({ who:o, text:'flagged this project as at risk', d:1 });
  projTasks(p).filter(t=>t.done).slice(-3).reverse().forEach((t,i)=>{
    const who = team.length ? team[seeded(p.id+t.t,0,team.length-1)] : o;
    items.push({ who, text:`completed “${t.t}”`, d:items.length+seeded(p.id+'a'+i,1,4) });
  });
  items.push({ who:o, text:'created the project', d:Math.max(14,(items.length+1)*6) });
  return items;
}

const PROJ_THUMB_ICON = [
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pRocket" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7b8cb"/><stop offset="1" stop-color="#b96b91"/></linearGradient></defs><path d="M38 9c9-3 15-2 17-1 1 8 0 17-6 25L34 48 17 31 32 16c2-3 4-5 6-7Z" fill="url(#pRocket)" stroke="#995b79" stroke-width="2.5"/><path d="m18 31-8 3-2 11 12-3M34 47l-3 8-11 2 3-12" fill="#d8a1b3" stroke="#995b79" stroke-width="2.5"/><circle cx="42" cy="20" r="5" fill="#fff2f5" stroke="#995b79" stroke-width="2"/><path d="m13 50-5 6m14-2-2 5" stroke="#d99bb3" stroke-width="3" stroke-linecap="round"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pFolder" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4d1a6"/><stop offset="1" stop-color="#c18b55"/></linearGradient></defs><path d="M8 18a5 5 0 0 1 5-5h14l7 7h17a5 5 0 0 1 5 5v23a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6Z" fill="url(#pFolder)" stroke="#9e7049" stroke-width="2.5"/><path d="M9 27h46" stroke="#fff0d9" stroke-width="3" opacity=".9"/><path d="M19 37h25M19 44h18" stroke="#fff7e9" stroke-width="3" stroke-linecap="round"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pTarget" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f7c2c8"/><stop offset="1" stop-color="#c56e83"/></linearGradient></defs><circle cx="30" cy="33" r="23" fill="url(#pTarget)" stroke="#a85e75" stroke-width="2.5"/><circle cx="30" cy="33" r="14" fill="#fff0f0" stroke="#b96b80" stroke-width="2.5"/><circle cx="30" cy="33" r="5" fill="#d77e91"/><path d="m31 32 21-21m-9 0h9v9" fill="none" stroke="#8f536d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pGear" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c8d9bd"/><stop offset="1" stop-color="#6e906d"/></linearGradient></defs><path d="m27 7 10 0 2 7a20 20 0 0 1 5 2l6-3 7 8-4 6a20 20 0 0 1 0 6l4 6-7 8-6-3a20 20 0 0 1-5 2l-2 7H27l-2-7a20 20 0 0 1-5-2l-6 3-7-8 4-6a20 20 0 0 1 0-6l-4-6 7-8 6 3a20 20 0 0 1 5-2Z" fill="url(#pGear)" stroke="#557653" stroke-width="2.3"/><circle cx="32" cy="32" r="9" fill="#fff8ed" stroke="#557653" stroke-width="3"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pChart" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c5d9b6"/><stop offset="1" stop-color="#6e9466"/></linearGradient></defs><rect x="8" y="8" width="48" height="48" rx="10" fill="#f5e6e8" stroke="#c58d9b" stroke-width="2"/><path d="M17 46V35h8v11M29 46V25h8v21M41 46V16h8v30" fill="url(#pChart)" stroke="#55734f" stroke-width="2"/><path d="m16 28 11-8 9 3 12-11" fill="none" stroke="#bd7890" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pPuzzle" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d8c4ed"/><stop offset="1" stop-color="#9274b8"/></linearGradient></defs><path d="M10 12h16c-2 8 2 12 8 10 5-2 5-7 2-10h16v16c-8-2-12 2-10 8 2 5 7 5 10 2v14H36c2-8-2-12-8-10-5 2-5 7-2 10H10V36c8 2 12-2 10-8-2-5-7-5-10-2Z" fill="url(#pPuzzle)" stroke="#795d9f" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pTools" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3d2ae"/><stop offset="1" stop-color="#b67b53"/></linearGradient></defs><path d="M39 10a15 15 0 0 0-17 19L9 42a7 7 0 0 0 10 10l13-13a15 15 0 0 0 19-17l-9 9-9-2-2-9Z" fill="url(#pTools)" stroke="#956746" stroke-width="2.5" stroke-linejoin="round"/><circle cx="14" cy="47" r="2.5" fill="#fff2df"/></svg>`,
`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pBulb" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8e3a8"/><stop offset="1" stop-color="#d59a52"/></linearGradient></defs><path d="M32 8a18 18 0 0 0-11 32c3 2 4 5 4 8h14c0-3 1-6 4-8A18 18 0 0 0 32 8Z" fill="url(#pBulb)" stroke="#a8793e" stroke-width="2.5"/><path d="M25 51h14m-12 5h10" stroke="#a8793e" stroke-width="3" stroke-linecap="round"/><path d="M32 17v13m-7-7 7 7 7-7" fill="none" stroke="#fff8df" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
];

/* 3D project icons (laptop, people, chart, target, gear, cloud, phone, palette, folder), drawn as inline SVG to match the reference. */
const PROJECT_SVG_ICONS = {"laptop":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__a\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5b9a6f\"/><stop offset=\"1\" stop-color=\"#235038\"/></linearGradient><linearGradient id=\"__U__b\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8fc29c\"/><stop offset=\"1\" stop-color=\"#3f7a55\"/></linearGradient><linearGradient id=\"__U__c\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2f6a52\"/><stop offset=\"1\" stop-color=\"#123a2c\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"90\" rx=\"38\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.18\"/><path d=\"M22 14h56a5 5 0 0 1 5 5v47H17V19a5 5 0 0 1 5-5z\" fill=\"url(#__U__a)\"/><rect x=\"22\" y=\"19\" width=\"56\" height=\"42\" rx=\"2.5\" fill=\"url(#__U__c)\"/><path d=\"M22 19h56v9L22 46z\" fill=\"#fff\" opacity=\".09\"/><circle cx=\"50\" cy=\"40\" r=\"9\" fill=\"#e5a6c2\" opacity=\".85\"/><path d=\"M45.500 40l3.200 3.200 5.800-6.400\" stroke=\"#fff\" stroke-width=\"2.600\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/><path d=\"M10 68h80l5 12a4 4 0 0 1-4 5H9a4 4 0 0 1-4-5z\" fill=\"url(#__U__b)\"/><path d=\"M10 68h80l1.800 4.500H8.200z\" fill=\"#d9efdd\" opacity=\".6\"/><rect x=\"40\" y=\"77\" width=\"20\" height=\"3.600\" rx=\"1.800\" fill=\"#2b5d40\" opacity=\".55\"/></svg>","people":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__s1\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#eeb1ca\"/><stop offset=\"1\" stop-color=\"#c0668f\"/></linearGradient><linearGradient id=\"__U__s2\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6db98a\"/><stop offset=\"1\" stop-color=\"#2f6f49\"/></linearGradient><linearGradient id=\"__U__gl\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff6fa\"/><stop offset=\"1\" stop-color=\"#f0cfdd\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"92\" rx=\"36\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.15\"/><path d=\"M48 82C48 62 57 52 70 52S92 62 92 82z\" fill=\"url(#__U__s1)\"/><circle cx=\"70\" cy=\"36\" r=\"10.500\" fill=\"#f2cdb0\"/><path d=\"M59.500 35C59.500 25 66 22.500 71 23.500c6 1 9.500 5 9.500 11.500C76 31 66 30 59.500 35z\" fill=\"#5a3d2e\"/><path d=\"M8 90C8 68 19 56 34 56S60 68 60 90z\" fill=\"url(#__U__s2)\"/><path d=\"M27 58l7 9 7-9z\" fill=\"#f7eef2\"/><circle cx=\"34\" cy=\"40\" r=\"12\" fill=\"#f4d3b8\"/><path d=\"M21.500 39C21.500 27 29 23 35 24c8 1 12 6 11 15C41 33 29 32 21.500 39z\" fill=\"#5f402f\"/><circle cx=\"66\" cy=\"68\" r=\"15\" fill=\"url(#__U__gl)\" fill-opacity=\".65\" stroke=\"#2a4a3a\" stroke-width=\"6\"/><path d=\"M57 62a11 11 0 0 1 8-5\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\" opacity=\".95\"/><path d=\"M77 79l12 12\" stroke=\"#2a4a3a\" stroke-width=\"9\" stroke-linecap=\"round\"/></svg>","chart":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__p\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff7fa\"/><stop offset=\"1\" stop-color=\"#f2d5e2\"/></linearGradient><linearGradient id=\"__U__b\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8fd09a\"/><stop offset=\"1\" stop-color=\"#3b8a52\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"91\" rx=\"36\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.14\"/><rect x=\"10\" y=\"24\" width=\"80\" height=\"64\" rx=\"9\" fill=\"url(#__U__p)\" stroke=\"#e2b6ca\" stroke-width=\"2\"/><rect x=\"20\" y=\"58\" width=\"13\" height=\"24\" rx=\"2.500\" fill=\"url(#__U__b)\"/><rect x=\"38\" y=\"46\" width=\"13\" height=\"36\" rx=\"2.500\" fill=\"url(#__U__b)\"/><rect x=\"56\" y=\"34\" width=\"13\" height=\"48\" rx=\"2.500\" fill=\"url(#__U__b)\"/><rect x=\"20\" y=\"58\" width=\"13\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".4\"/><rect x=\"38\" y=\"46\" width=\"13\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".4\"/><rect x=\"56\" y=\"34\" width=\"13\" height=\"4\" rx=\"2\" fill=\"#fff\" opacity=\".4\"/><path d=\"M18 48l20-14 14 8 24-22\" stroke=\"#c4628f\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/><path d=\"M64 14l20-3-4 20z\" fill=\"#c4628f\" stroke=\"#c4628f\" stroke-width=\"2\" stroke-linejoin=\"round\"/></svg>","target":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__f\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#86c795\"/><stop offset=\"1\" stop-color=\"#3c8650\"/></linearGradient><linearGradient id=\"__U__r\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#efb5cd\"/><stop offset=\"1\" stop-color=\"#c8709a\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"92\" rx=\"32\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.15\"/><circle cx=\"50\" cy=\"58\" r=\"34\" fill=\"#2b6a3e\"/><circle cx=\"50\" cy=\"50\" r=\"34\" fill=\"url(#__U__f)\"/><circle cx=\"50\" cy=\"50\" r=\"26\" fill=\"#fbf3f6\"/><circle cx=\"50\" cy=\"50\" r=\"19\" fill=\"url(#__U__r)\"/><circle cx=\"50\" cy=\"50\" r=\"12\" fill=\"#fbf3f6\"/><circle cx=\"50\" cy=\"50\" r=\"6\" fill=\"#3c8650\"/><path d=\"M50 50L82 18\" stroke=\"#25422f\" stroke-width=\"3.500\" stroke-linecap=\"round\"/><path d=\"M74 27l12-4-3 13z\" fill=\"#fbeff4\" stroke=\"#d9a7bd\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M73 26l-3-12 13 4z\" fill=\"#e59abb\" stroke=\"#bb5f89\" stroke-width=\"1\" stroke-linejoin=\"round\"/></svg>","gear":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__d\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3a7a55\"/><stop offset=\"1\" stop-color=\"#173d2a\"/></linearGradient><linearGradient id=\"__U__f\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9ad3a7\"/><stop offset=\"1\" stop-color=\"#3f8658\"/></linearGradient><linearGradient id=\"__U__h\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fdeef4\"/><stop offset=\"1\" stop-color=\"#d99ab6\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"93\" rx=\"30\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.16\"/><path d=\"M44.1 24.6 L45.1 15.3 L54.9 15.3 L55.9 24.6 L67.3 29.3 L74.6 23.5 L81.5 30.4 L75.7 37.7 L80.4 49.1 L89.7 50.1 L89.7 59.9 L80.4 60.9 L75.7 72.3 L81.5 79.6 L74.6 86.5 L67.3 80.7 L55.9 85.4 L54.9 94.7 L45.1 94.7 L44.1 85.4 L32.7 80.7 L25.4 86.5 L18.5 79.6 L24.3 72.3 L19.6 60.9 L10.3 59.9 L10.3 50.1 L19.6 49.1 L24.3 37.7 L18.5 30.4 L25.4 23.5 L32.7 29.3Z\" fill=\"url(#__U__d)\" stroke=\"url(#__U__d)\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M44.1 17.6 L45.1 8.3 L54.9 8.3 L55.9 17.6 L67.3 22.3 L74.6 16.5 L81.5 23.4 L75.7 30.7 L80.4 42.1 L89.7 43.1 L89.7 52.9 L80.4 53.9 L75.7 65.3 L81.5 72.6 L74.6 79.5 L67.3 73.7 L55.9 78.4 L54.9 87.7 L45.1 87.7 L44.1 78.4 L32.7 73.7 L25.4 79.5 L18.5 72.6 L24.3 65.3 L19.6 53.9 L10.3 52.9 L10.3 43.1 L19.6 42.1 L24.3 30.7 L18.5 23.4 L25.4 16.5 L32.7 22.3Z\" fill=\"url(#__U__f)\" stroke=\"url(#__U__f)\" stroke-width=\"3\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"48\" r=\"21\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".22\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"48\" r=\"12\" fill=\"url(#__U__h)\"/><circle cx=\"50\" cy=\"48\" r=\"6.500\" fill=\"#2a5e40\"/><path d=\"M30 26a28 28 0 0 1 14-9\" stroke=\"#fff\" stroke-opacity=\".5\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/></svg>","cloud":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__c\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f6c6db\"/><stop offset=\"1\" stop-color=\"#d1799f\"/></linearGradient><linearGradient id=\"__U__a\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#b9e2bf\"/><stop offset=\"1\" stop-color=\"#4f9d66\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"91\" rx=\"32\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.14\"/><path d=\"M28 76a16 16 0 0 1-2-31.700A23 23 0 0 1 70 38a19 19 0 0 1 2 38z\" fill=\"#b95f89\" transform=\"translate(0 5)\"/><path d=\"M28 76a16 16 0 0 1-2-31.700A23 23 0 0 1 70 38a19 19 0 0 1 2 38z\" fill=\"url(#__U__c)\"/><path d=\"M32 46a14 14 0 0 1 12-14\" stroke=\"#fff\" stroke-opacity=\".55\" stroke-width=\"3.500\" stroke-linecap=\"round\" fill=\"none\"/><path d=\"M50 40l17 19H56v18H44V59H33z\" fill=\"url(#__U__a)\" stroke=\"#2f7a49\" stroke-width=\"2.500\" stroke-linejoin=\"round\"/></svg>","phone":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__b\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5fae7d\"/><stop offset=\"1\" stop-color=\"#235a3f\"/></linearGradient><linearGradient id=\"__U__s\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff8fb\"/><stop offset=\"1\" stop-color=\"#f6dce8\"/></linearGradient><linearGradient id=\"__U__k\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#efaecb\"/><stop offset=\"1\" stop-color=\"#c4628f\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"92\" rx=\"24\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.16\"/><rect x=\"28\" y=\"8\" width=\"44\" height=\"82\" rx=\"11\" fill=\"url(#__U__b)\"/><rect x=\"33\" y=\"16\" width=\"34\" height=\"66\" rx=\"6\" fill=\"url(#__U__s)\"/><rect x=\"43\" y=\"11\" width=\"14\" height=\"2.800\" rx=\"1.400\" fill=\"#173d2a\" opacity=\".6\"/><circle cx=\"50\" cy=\"46\" r=\"14\" fill=\"url(#__U__k)\"/><path d=\"M43 46l5 5 9-10\" stroke=\"#fff\" stroke-width=\"4.500\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/><rect x=\"40\" y=\"68\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#a8d5b5\"/></svg>","palette":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__p\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fde8f0\"/><stop offset=\"1\" stop-color=\"#e3a5c0\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"91\" rx=\"36\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.14\"/><path d=\"M50 12C26 12 9 29 9 50c0 21 16 38 37 38 9 0 11-7 7-13-4-6 1-12 9-12h10c12 0 20-8 19-19C88 26 72 12 50 12z\" fill=\"url(#__U__p)\" stroke=\"#c97aa0\" stroke-width=\"2.500\" stroke-linejoin=\"round\"/><circle cx=\"31\" cy=\"42\" r=\"7\" fill=\"#5fae7d\"/><circle cx=\"46\" cy=\"28\" r=\"7\" fill=\"#c4628f\"/><circle cx=\"65\" cy=\"30\" r=\"7\" fill=\"#9bd0a6\"/><circle cx=\"78\" cy=\"46\" r=\"7\" fill=\"#e58db4\"/><circle cx=\"32\" cy=\"64\" r=\"6\" fill=\"#fff6fa\" stroke=\"#c97aa0\" stroke-width=\"2\"/><path d=\"M24 28a28 28 0 0 1 14-12\" stroke=\"#fff\" stroke-opacity=\".7\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"/></svg>","folder":"<svg viewBox=\"0 0 100 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\"><defs><linearGradient id=\"__U__b\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8fc79c\"/><stop offset=\"1\" stop-color=\"#468a5c\"/></linearGradient><linearGradient id=\"__U__f\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#bfe3c6\"/><stop offset=\"1\" stop-color=\"#6bae7e\"/></linearGradient></defs><ellipse cx=\"50\" cy=\"90\" rx=\"34\" ry=\"5\" fill=\"#2b4a3a\" opacity=\"0.15\"/><path d=\"M10 26a6 6 0 0 1 6-6h22l8 9h38a6 6 0 0 1 6 6v8H10z\" fill=\"url(#__U__b)\"/><path d=\"M10 40a6 6 0 0 1 6-6h68a6 6 0 0 1 6 6v38a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8z\" fill=\"url(#__U__f)\"/><path d=\"M10 44h80\" stroke=\"#fff\" stroke-opacity=\".5\" stroke-width=\"2.500\"/><rect x=\"38\" y=\"56\" width=\"24\" height=\"9\" rx=\"4.500\" fill=\"#e5a6c2\"/></svg>"};
let projectIconSeq = 0;
function projectIconClass(p){
  const n=(p.name||'').toLowerCase();
  if(/ci.?cd|cloud|deploy|migration|pipeline/.test(n)) return 'cloud';
  if(/recruit|hiring|talent|team|people/.test(n)) return 'people';
  if(/finance|budget|report|analytics|dashboard|payroll/.test(n)) return 'chart';
  if(/market|campaign|target|goal/.test(n)) return 'target';
  if(/network|server|upgrade|setting|system|infra/.test(n)) return 'gear';
  if(/mobile|attendance|app\b|phone/.test(n)) return 'phone';
  if(/brand|identity|design|creative|logo/.test(n)) return 'palette';
  if(/employee|portal|web|site|software|code|develop|platform/.test(n)) return 'laptop';
  return 'folder';
}
function projectIconMarkup(p){
  const key=projectIconClass(p);
  const svg=PROJECT_SVG_ICONS[key].replace(/__U__/g,'pi'+(++projectIconSeq));
  return `<span class="project-3d-icon project-svg-icon" data-ic="${key}" aria-hidden="true">${svg}</span>`;
}

function projCardHTML(p){
  const sc = PROJ_STATUS_COLOR[p.status];
  const icon = projectIconMarkup(p);
  const extra = (p.budget || (p.subtasks && p.subtasks.length)) ? `<div class="proj-extra"><span>💰 ${p.budget ? `${p.currency||'USD'} ${Number(p.budget).toLocaleString()}` : 'No budget'}</span><span>☑ ${p.subtasks?.length||0} subtasks</span></div>` : '';
  return `<div class="proj-card" data-id="${p.id}">
    <div class="proj-thumb" style="background:linear-gradient(135deg, ${sc.c}22, ${sc.c}44);">${icon}</div>
    <div class="proj-name">${escHtml(p.name)}</div>
    <div class="proj-client">${escHtml(p.client)}</div>
    <span class="proj-status" style="background:${sc.bg};color:${sc.c}">${p.status}</span>
    <div class="proj-bar-track"><div class="proj-bar-fill" style="width:${p.progress}%;background:${sc.c}"></div></div>
    <div class="proj-foot">
      <span>${p.progress}% complete</span>
      <span class="${p.hasIssue?'proj-issue':''}">${p.hasIssue?'⚠ ':''}Due ${p.deadline}</span>
    </div>
    ${extra}
  </div>`;
}

