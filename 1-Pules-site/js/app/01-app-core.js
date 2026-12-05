/* Escapes text before it goes into HTML (stops XSS). Defined first so every function can use it. */
window.escHtml = t => String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Pules dashboard logic - all inline <script> blocks of the original file, in the same order. */

/* ===== script block 1: (no id) ===== */
(function(){
/* @file 01-navigation.js — Page switching: sidebar, page titles, show/hide pages */
/* =========================================================
   PAGE SWITCHING
========================================================= */

const pageMeta = {
  home:{ title:'Home', sub:'Workforce, companies & contract activity' },
  employees:{ title:'Employees', sub:'Team roster, attendance & assignments' },
  projects:{ title:'Projects', sub:'Every project, status and team' },
  'add-project':{ title:'Add Project', sub:'Create a new project and keep your team aligned' },
  'project-details':{ title:'Project Details', sub:'Full project overview' },
  schedule:{ title:'Schedule', sub:'Weekly shift roster' },
  leave:{ title:'Leave Management', sub:'Review and decide on time-off requests' },
  'add-employee':{ title:'Add Employee', sub:'Create a new employee record' },
  'employee-profile':{ title:'Employee Profile', sub:'Full employee record' },
  performance:{ title:'Performance', sub:'Goals, scores & progress tracking' },
  notifications:{ title:'Notifications', sub:'Every alert in one place' },
  reports:{ title:'Reports', sub:'Workforce, company & contract analytics' },
  recruitment:{ title:'Recruitment', sub:'Candidate pipeline & hiring' },
  documents:{ title:'Documents', sub:'Employee files & records' },
  settings:{ title:'Settings', sub:'Account & workspace preferences' }
};

function goToPage(key){
  document.body.classList.toggle('home-view', key==='home');
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.page===key));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+key).classList.add('active');
  document.getElementById('brandTitle').textContent = pageMeta[key].title;
  document.getElementById('brandSub').textContent = pageMeta[key].sub;
}
document.querySelectorAll('.nav-item').forEach(btn=>{
  btn.addEventListener('click',()=>goToPage(btn.dataset.page));
});

/* Expose functions used by inline onclick="" attributes in the HTML —
   this script runs inside a closure, so without this, buttons like
   Quick Actions silently do nothing when clicked. */
window.goToPage = goToPage;


/* @file 02-palette-and-employee-data.js — Colour palette and the employee data (names, roles, departments) */
/* =========================================================
   PALETTE
========================================================= */

const PALETTE = ['#1F8A5F','#4F8F6B','#2E7D52','#188A67','#7A9E3B','#1B4332'];


/* =========================================================
   EMPLOYEES
========================================================= */

const DEPT_EMOJI = { IT:'💻', HR:'👥', Design:'🎨', Sales:'💼', Support:'🎧', Marketing:'📢', Finance:'💰' };
function deptEmoji(dept){ return DEPT_EMOJI[dept] || '🏷'; }

// Reporting line for the Org Chart — null/absent means reports directly to HR Admin
const MANAGER_MAP = { yousef:'ahmed', rana:'ahmed', mousa:'ahmed', dana:'layla', tariq:'omar' };

const employees = [
  { id:'ahmed', empId:'EMP-001', name:'Ahmed Nasser', email:'ahmed.nasser@pulse.jo', role:'Backend Engineer', dept:'IT', shiftStart:8*60, shiftEnd:16*60, color:PALETTE[0], company:'Luminous Key', city:'Irbid', joined:'Jan 12, 2025', joinedDate:new Date(2025,0,12), salary:'JD 950', empStatus:'active', contractEnd:'Jan 12, 2027', certs:['AWS Certified Developer','Node.js Advanced'], projects:['Pulse HR Console','Internal API Gateway'] },
  { id:'sarah', empId:'EMP-002', name:'Sarah Odeh', email:'sarah.odeh@pulse.jo', role:'HR Coordinator', dept:'HR', shiftStart:8*60, shiftEnd:16*60, color:PALETTE[1], company:'Nour Trading Co.', city:'Amman', joined:'Feb 03, 2025', joinedDate:new Date(2025,1,3), salary:'JD 820', empStatus:'active', contractEnd:'Feb 03, 2027', certs:['SHRM-CP','Labor Law Certificate'], projects:['Onboarding Revamp','Benefits Rollout'] },
  { id:'layla', empId:'EMP-003', name:'Layla Haddad', email:'layla.haddad@pulse.jo', role:'Product Designer', dept:'Design', shiftStart:9*60, shiftEnd:17*60, color:PALETTE[2], company:'Skyline Real Estate', city:'Amman', joined:'Mar 07, 2025', joinedDate:new Date(2025,2,7), salary:'JD 1,050', empStatus:'onleave', contractEnd:'Mar 07, 2027', certs:['Google UX Design','Figma Advanced'], projects:['Listings Redesign','Design System v2'] },
  { id:'omar', empId:'EMP-004', name:'Omar Btoush', email:'omar.btoush@pulse.jo', role:'Sales Lead', dept:'Sales', shiftStart:8*60+30, shiftEnd:16*60+30, color:PALETTE[3], company:'Cedar Logistics', city:'Zarqa', joined:'Apr 01, 2025', joinedDate:new Date(2025,3,1), salary:'JD 1,200', empStatus:'active', contractEnd:'Apr 01, 2027', certs:['Certified Sales Leadership'], projects:['Q3 Enterprise Deals'] },
  { id:'farah', empId:'EMP-005', name:'Farah Qasem', email:'farah.qasem@pulse.jo', role:'Support Specialist', dept:'Support', shiftStart:8*60, shiftEnd:16*60, color:PALETTE[4], company:'Al-Baraka Foods', city:'Irbid', joined:'Apr 14, 2025', joinedDate:new Date(2025,3,14), salary:'JD 700', empStatus:'warned', contractEnd:'Apr 14, 2026', certs:['Customer Service Excellence'], projects:['Support Ticket Overhaul'] },
  { id:'yousef', empId:'EMP-006', name:'Yousef Rimawi', email:'yousef.rimawi@pulse.jo', role:'DevOps Engineer', dept:'IT', shiftStart:7*60+30, shiftEnd:15*60+30, color:PALETTE[5], company:'Petra Tech Solutions', city:'Aqaba', joined:'May 02, 2025', joinedDate:new Date(2025,4,2), salary:'JD 1,100', empStatus:'suspended', contractEnd:'May 02, 2026', certs:['AWS SysOps','Docker Certified Associate'], projects:['CI/CD Migration'] },
  { id:'nour', empId:'EMP-007', name:'Nour Zeidan', email:'nour.zeidan@pulse.jo', role:'Marketing Specialist', dept:'Marketing', shiftStart:9*60, shiftEnd:17*60, color:PALETTE[2], company:'Skyline Real Estate', city:'Amman', joined:'Jun 18, 2025', joinedDate:new Date(2025,5,18), salary:'JD 880', empStatus:'active', contractEnd:'Jun 18, 2027', certs:['Google Ads Certified','HubSpot Content Marketing'], projects:['Brand Refresh Campaign'] },
  { id:'khalid', empId:'EMP-008', name:'Khalid Smadi', email:'khalid.smadi@pulse.jo', role:'Finance Analyst', dept:'Finance', shiftStart:8*60, shiftEnd:16*60, color:PALETTE[3], company:'Cedar Logistics', city:'Zarqa', joined:'Jul 09, 2025', joinedDate:new Date(2025,6,9), salary:'JD 940', empStatus:'active', contractEnd:'Jul 09, 2027', certs:['CFA Level 1','Excel Financial Modeling'], projects:['Budget Forecast 2026'] },
  { id:'rana', empId:'EMP-009', name:'Rana Freihat', email:'rana.freihat@pulse.jo', role:'QA Engineer', dept:'IT', shiftStart:8*60+30, shiftEnd:16*60+30, color:PALETTE[0], company:'Petra Tech Solutions', city:'Irbid', joined:'Jul 28, 2025', joinedDate:new Date(2025,6,28), salary:'JD 870', empStatus:'onleave', contractEnd:'Jul 28, 2026', certs:['ISTQB Certified Tester'], projects:['Automated Regression Suite'] },
  { id:'tariq', empId:'EMP-010', name:'Tariq Abdallah', email:'tariq.abdallah@pulse.jo', role:'Sales Executive', dept:'Sales', shiftStart:8*60, shiftEnd:16*60, color:PALETTE[1], company:'Nour Trading Co.', city:'Amman', joined:'Aug 11, 2025', joinedDate:new Date(2025,7,11), salary:'JD 760', empStatus:'active', contractEnd:'Aug 11, 2026', certs:['Sales Negotiation Certificate'], projects:['Regional Expansion'] },
  { id:'dana', empId:'EMP-011', name:'Dana Freij', email:'dana.freij@pulse.jo', role:'UI Designer', dept:'Design', shiftStart:9*60, shiftEnd:17*60, color:PALETTE[4], company:'Al-Baraka Foods', city:'Irbid', joined:'Aug 24, 2025', joinedDate:new Date(2025,7,24), salary:'JD 820', empStatus:'active', contractEnd:'Aug 24, 2027', certs:['Adobe Certified Expert'], projects:['Mobile App UI Kit'] },
  { id:'mousa', empId:'EMP-012', name:'Mousa Shawabkeh', email:'mousa.shawabkeh@pulse.jo', role:'Network Administrator', dept:'IT', shiftStart:8*60, shiftEnd:16*60, color:PALETTE[5], company:'Luminous Key', city:'Aqaba', joined:'Sep 02, 2025', joinedDate:new Date(2025,8,2), salary:'JD 990', empStatus:'active', contractEnd:'Sep 02, 2027', certs:['CCNA','Network+'], projects:['Office Network Upgrade'] }
];

let employeeIdCounter = employees.length;

function populateReportEmployeeSelect(){
  const sel = document.getElementById('employeeSelect');
  const current = sel.value;
  sel.innerHTML = employees.map(e=>`<option value="${escHtml(e.name)}">${escHtml(e.name)}</option>`).join('');
  if([...sel.options].some(o=>o.value===current)) sel.value = current;
}
populateReportEmployeeSelect();


/* @file 03-dates-and-helpers.js — Date helpers, shared helper functions, special days, today attendance, day events */
/* =========================================================
   DATE
========================================================= */

const realToday = new Date();

const ACTIVITY_LOG_KEY='verdantWorkspaceActivityLogV1';
const seededActivityLog = [
  { ic:'➕', text:'Nour Zeidan was added to the workforce', time:addDays(realToday,-6) },
  { ic:'📣', text:'Announcement posted to IT', time:addDays(realToday,-3) },
  { ic:'✎', text:"Layla Haddad's profile was updated", time:addDays(realToday,-1) }
];
let activityLog = (()=>{
  try {
    const saved=JSON.parse(localStorage.getItem(ACTIVITY_LOG_KEY)||'null');
    if(Array.isArray(saved) && saved.length) return saved.map(a=>({...a,time:new Date(a.time)})).filter(a=>a.time instanceof Date&&!Number.isNaN(a.time.getTime()));
  } catch(e){}
  return seededActivityLog.slice();
})();
function saveActivityLog(){ try{localStorage.setItem(ACTIVITY_LOG_KEY,JSON.stringify(activityLog));}catch(e){} }
function logActivity(ic, text){
  activityLog.unshift({ ic, text, time:new Date() });
  if(activityLog.length>25) activityLog.length=25;
  saveActivityLog();
  renderActivityLog();
}
function timeAgo(d){
  const mins = Math.round((Date.now()-d.getTime())/60000);
  if(mins<1) return 'just now';
  if(mins<60) return mins+'m ago';
  const hrs = Math.round(mins/60);
  if(hrs<24) return hrs+'h ago';
  return Math.round(hrs/24)+'d ago';
}
function renderActivityLog(){
  const el = document.getElementById('activityLogList');
  if(!el) return;
  el.innerHTML = activityLog.length ? activityLog.map(a=>
    `<div class="activity-row"><span class="ic">${a.ic}</span>${escHtml(a.text)}<span class="time">${timeAgo(a.time)}</span></div>`
  ).join('') : '<div class="action-empty">No activity yet.</div>';
}
renderActivityLog();


function dateKey(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function parseKey(k){ const [y,m,d] = k.split('-').map(Number); return new Date(y,m-1,d); }
function addDays(base,n){ const d = new Date(base); d.setDate(d.getDate()+n); return d; }
function todayKey(){ return dateKey(realToday); }

let selectedDateKey = todayKey();
let selectedEmpId = employees[0].id;


/* =========================================================
   HELPERS
========================================================= */

function hash(str){ let h=0; for(let i=0;i<str.length;i++){ h=(h*31+str.charCodeAt(i))>>>0; } return h; }
function seeded(str,min,max){ return min + (hash(str)%(max-min+1)); }
function getVar(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
function initials(name){ return name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(); }

// Consistent illustrated employee portraits. Uploaded employee photos always take priority.
// STABLE EMPLOYEE FACES — preserve this mapping and drawing across future updates.
// The same avatarVisual() is used by Home, Employees, Attendance, Performance, Leave, Schedule and Org Chart.
const VERDANT_3D_PHOTOS = {'sarah':'assets/5ed18228d0.jpg','ahmed':'assets/5414e53214.jpg','layla':'assets/00f4a58c4a.jpg','omar':'assets/3070df1fc5.jpg','farah':'assets/9788595828.jpg','nour':'assets/099e7424b9.jpg','khalid':'assets/1a30bcb4a6.jpg','rana':'assets/791778dda8.jpg','yousef':'assets/79a532cf79.jpg','tariq':'assets/b0fbde0e4f.jpg','dana':'assets/f8ebe20ef6.jpg','mousa':'assets/8168f272b0.jpg'};
function avatarVisual(e){
  if(VERDANT_3D_PHOTOS[e.id]) return `<img src="${VERDANT_3D_PHOTOS[e.id]}" alt="${escHtml(e.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;object-position:center 22%;display:block;border-radius:inherit;" />`;
  if(e.photo) return `<img src="${e.photo}" alt="${escHtml(e.name)}" style="width:100%;height:100%;object-fit:cover;display:block;">`;
  const women = ['sarah','layla','farah','nour','rana','dana'];
  const hijabi = ['sarah','farah','rana'];
  const female = women.includes(e.id);
  const scarf = hijabi.includes(e.id);
  const palettes = {
    ahmed:['#dcebe2','#376b55','#e5ad87','#263b35'], sarah:['#f3e4d8','#6e8f78','#d99d79','#263b35'],
    layla:['#e8e1f4','#8a6a9c','#d89a78','#4a3030'], omar:['#e7e7dc','#557c70','#c98d69','#293d3b'],
    farah:['#f4e2d7','#bb876f','#e5aa87','#59423b'], yousef:['#dfe9f0','#4e718c','#bd8665','#293b48'],
    nour:['#e6eee2','#779b7d','#d99b78','#49312f'], khalid:['#eee5d9','#8b745d','#bd896a','#3a302a'],
    rana:['#e9e4f1','#82739c','#d69b7b','#49363b'], tariq:['#e5ece9','#4b7d70','#c78e6d','#273b37'],
    dana:['#f4e6dc','#b17f68','#e2a583','#49332e'], mousa:['#e4e9e2','#557b65','#b98261','#2c3731']
  };
  const [bg,shirt,skin,hair]=palettes[e.id]||['#e8eee8','#668a72','#d69a79','#3b302d'];
  const hairShape = female ? (scarf ? '' : `<path d="M18 31 Q17 10 32 10 Q48 10 47 32 L46 47 Q42 54 39 47 L39 29 Q31 21 23 29 L22 48 Q17 51 16 43Z" fill="url(#hair-${e.id})"/>`) : `<path d="M18 29 Q17 12 32 12 Q47 12 46 29 Q39 23 32 23 Q24 23 18 29Z" fill="url(#hair-${e.id})"/>`;
  const head = `<ellipse cx="32" cy="32" rx="13" ry="16" fill="url(#skin-${e.id})"/>`;
  const hijabShape = scarf ? `<path d="M13 31 Q12 7 32 7 Q52 7 51 31 L48 55 Q41 49 39 39 Q32 46 25 39 Q23 49 16 55Z" fill="url(#scarf-${e.id})"/><path d="M20 29 Q20 15 32 15 Q44 15 44 29 Q40 43 32 44 Q24 43 20 29Z" fill="url(#skin-${e.id})"/><path d="M20 27 Q21 13 32 13 Q43 13 44 27 Q38 20 32 21 Q26 20 20 27Z" fill="url(#scarfShade-${e.id})"/>` : '';
  return `<svg viewBox="0 0 64 64" role="img" aria-label="${escHtml(e.name)}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;display:block"><defs>
    <linearGradient id="bg-${e.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="${bg}"/></linearGradient>
    <linearGradient id="shirt-${e.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="${shirt}"/></linearGradient>
    <radialGradient id="skin-${e.id}" cx="35%" cy="25%"><stop stop-color="#ffe0c5"/><stop offset="1" stop-color="${skin}"/></radialGradient>
    <linearGradient id="hair-${e.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#66504a"/><stop offset="1" stop-color="${hair}"/></linearGradient>
    <linearGradient id="scarf-${e.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="${shirt}"/></linearGradient>
    <linearGradient id="scarfShade-${e.id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${shirt}"/><stop offset="1" stop-color="#334d40"/></linearGradient>
  </defs><rect width="64" height="64" rx="32" fill="url(#bg-${e.id})"/><ellipse cx="32" cy="66" rx="25" ry="22" fill="url(#shirt-${e.id})"/><path d="M18 64 Q19 46 27 44 L37 44 Q46 47 47 64Z" fill="url(#shirt-${e.id})"/>${female&&!scarf?hairShape:''}${!female?hairShape:''}${female&&!scarf?head:''}${!female?head:''}${scarf?hijabShape:''}<path d="M26 34 Q29 36 32 35 Q35 36 38 34" fill="none" stroke="#9c6656" stroke-width=".8" stroke-linecap="round" opacity=".65"/><ellipse cx="27" cy="31" rx="1.1" ry=".8" fill="#49352f"/><ellipse cx="37" cy="31" rx="1.1" ry=".8" fill="#49352f"/><path d="M29 39 Q32 41 35 39" fill="none" stroke="#a85f58" stroke-width="1" stroke-linecap="round"/><ellipse cx="22" cy="35" rx="3" ry="2" fill="#e89c8b" opacity=".22"/><ellipse cx="42" cy="35" rx="3" ry="2" fill="#e89c8b" opacity=".22"/></svg>`;
}

function fmtTime(mins){
  if(mins==null) return '—';
  let h=Math.floor(mins/60);
  let m=mins%60;
  const ap=h>=12?'PM':'AM';
  let h12=h%12;
  if(h12===0) h12=12;
  return h12+':'+String(m).padStart(2,'0')+' '+ap;
}


/* =========================================================
   SPECIAL DAYS
========================================================= */

const specialDays={};
specialDays[dateKey(addDays(realToday,-9))]={ type:'event', label:'Onboarding Day' };
specialDays[dateKey(addDays(realToday,-5))]={ type:'leave', label:'Leave requests' };
specialDays[dateKey(addDays(realToday,-2))]={ type:'leave', label:'Leave requests' };
specialDays[dateKey(addDays(realToday,3))]={ type:'event', label:'Town Hall' };
specialDays[dateKey(addDays(realToday,6))]={ type:'holiday', label:'Company Holiday' };
specialDays[dateKey(addDays(realToday,11))]={ type:'leave', label:'Leave requests' };

function isWeekend(d){ const wd=d.getDay(); return wd===5 || wd===6; }

function dayState(d){
  const k=dateKey(d);
  if(specialDays[k]) return specialDays[k];
  if(isWeekend(d)) return { type:'weekend', label:'Weekend' };
  if(d>realToday) return { type:'upcoming', label:'Upcoming working day' };
  return { type:'workday', label:'Full attendance' };
}


/* =========================================================
   TODAY ATTENDANCE
========================================================= */

const todayScenario={
  ahmed:{ checkIn:8*60+12, late:true, breakStart:12*60, breakEnd:12*60+30, overtime:null, checkOut:null },
  sarah:{ checkIn:7*60+58, late:false, breakStart:12*60+15, breakEnd:12*60+45, overtime:null, checkOut:16*60+4 },
  layla:{ checkIn:9*60+21, late:true, breakStart:13*60, breakEnd:13*60+30, overtime:null, checkOut:null },
  omar:{ checkIn:8*60+29, late:false, breakStart:12*60+30, breakEnd:13*60, overtime:16*60+30, checkOut:17*60+40 },
  farah:{ checkIn:null, late:true, breakStart:null, breakEnd:null, overtime:null, checkOut:null },
  yousef:{ checkIn:7*60+32, late:false, breakStart:11*60, breakEnd:11*60+30, overtime:null, checkOut:15*60+28 }
};

function getTodayScenario(emp){
  if(todayScenario[emp.id]) return todayScenario[emp.id];
  const seed = emp.id+'-today';
  if(seeded(seed+'a',0,13)===0){
    return { checkIn:null, late:true, breakStart:null, breakEnd:null, overtime:null, checkOut:null };
  }
  const lateBy = seeded(seed+'l',-6,20);
  const late = lateBy>6;
  const checkIn = emp.shiftStart + Math.max(lateBy,-4);
  const breakStart = emp.shiftStart + seeded(seed+'b',180,250);
  const missCheckout = seeded(seed+'m',0,9)===0;
  return {
    checkIn, late,
    breakStart, breakEnd: breakStart+30,
    overtime:null,
    checkOut: missCheckout ? null : emp.shiftEnd + seeded(seed+'co',-10,15)
  };
}


/* =========================================================
   DAY EVENTS
========================================================= */

function generateDayEvents(emp,dKey){
  const nodes=[];

  if(dKey===todayKey()){
    const s=getTodayScenario(emp);
    if(s.checkIn!=null) nodes.push({ time:s.checkIn, type:s.late?'checkin-late':'checkin-ontime', label:s.late?'Checked in (late)':'Checked in' });
    if(s.breakStart!=null) nodes.push({ time:s.breakStart, type:'break', label:'Break started' });
    if(s.breakEnd!=null) nodes.push({ time:s.breakEnd, type:'break', label:'Break ended' });
    if(s.overtime!=null) nodes.push({ time:s.overtime, type:'overtime', label:'Overtime logged' });
    if(s.checkOut!=null) nodes.push({ time:s.checkOut, type:'checkout', label:'Checked out' });
    return nodes.sort((a,b)=>a.time-b.time);
  }

  const d=parseKey(dKey);
  if(isWeekend(d) || specialDays[dKey]) return [];

  const seed=emp.id+dKey;
  const lateBy=seeded(seed+'l',-6,22);
  const ci=emp.shiftStart+Math.max(lateBy,-4);
  const late=lateBy>6;

  nodes.push({ time:ci, type:late?'checkin-late':'checkin-ontime', label:late?'Checked in (late)':'Checked in' });

  const bs=emp.shiftStart+seeded(seed+'b',180,250);
  nodes.push({ time:bs, type:'break', label:'Break started' });
  nodes.push({ time:bs+30, type:'break', label:'Break ended' });

  if(seeded(seed+'o',0,4)===0){
    nodes.push({ time:emp.shiftEnd-seeded(seed+'ot',5,20), type:'overtime', label:'Overtime logged' });
  }

  const missCheckout=seeded(seed+'m',0,9)===0;
  if(!missCheckout){
    nodes.push({ time:emp.shiftEnd+seeded(seed+'co',-10,15), type:'checkout', label:'Checked out' });
  }

  return nodes.sort((a,b)=>a.time-b.time);
}


const NODE_COLOR={
  'checkin-ontime': getVar('--emerald'),
  'checkin-late': getVar('--amber'),
  'break': getVar('--cobalt'),
  'overtime': getVar('--violet'),
  'checkout': getVar('--ink-dot')
};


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

/* @file 05-schedule.js — Schedule page: week/month views, shifts, who is on now, publish */
/* =========================================================
   SCHEDULE
========================================================= */

let scheduleWeekStart = (function(){
  const d = new Date(realToday);
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - day + 1); // Monday
  d.setHours(0,0,0,0);
  return d;
})();

const SHIFT_TYPES = {
  1:{ label:'Morning', time:'06:00–14:00', color:'var(--cobalt)' },
  2:{ label:'Evening', time:'14:00–22:00', color:'var(--emerald)' },
  3:{ label:'Night', time:'22:00–06:00', color:'var(--amber)' }
};

let scheduleViewMode = 'week';

/* ---- data layer: shifts, leave, conflict rules ---- */
const SC_MIN_COVER=2, SC_MAX_HOURS=48, SC_MIN_REST=11;
const SC_START={1:6,2:14,3:22}, SC_END={1:14,2:22,3:30};
const SC_KEY='pulse_shift_overrides_v1';
let schedOverrides={}; try{ schedOverrides=JSON.parse(localStorage.getItem(SC_KEY)||'{}')||{}; }catch(_){ schedOverrides={}; }
let schedUndo=[];
const scSave=()=>{ try{ localStorage.setItem(SC_KEY,JSON.stringify(schedOverrides)); }catch(_){} };
const scLabel=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const scMonday=d=>addDays(d,-((d.getDay()+6)%7));
const scRest=(a,b)=>(24+SC_START[b])-SC_END[a];
function scBase(e,d){ return seeded(e.id+'sh'+dateKey(d),0,3); }
function scShift(e,d){ const k=e.id+'|'+dateKey(d); return (k in schedOverrides)?schedOverrides[k]:scBase(e,d); }
function scSet(e,d,t){ const k=e.id+'|'+dateKey(d); if(t===scBase(e,d)) delete schedOverrides[k]; else schedOverrides[k]=t; }
function scLeave(e,d){ const k=dateKey(d); return leaveRequests.find(r=>r.emp===e.id && r.status!=='rejected' && k>=dateKey(r.start) && k<=dateKey(addDays(r.start,r.days-1)))||null; }
function scEff(e,d){ const lv=scLeave(e,d); return (lv&&lv.status==='approved')?0:scShift(e,d); }
function scPush(){ schedUndo.push(JSON.stringify(schedOverrides)); if(schedUndo.length>30) schedUndo.shift(); }
function scWeekHours(e,ws){ let n=0; for(let i=0;i<7;i++) if(scEff(e,addDays(ws,i))) n++; return n*8; }

function scCellIssues(e,d){
  const s=scEff(e,d); if(!s) return [];
  const out=[], prev=scEff(e,addDays(d,-1)), next=scEff(e,addDays(d,1));
  if(prev && scRest(prev,s)<SC_MIN_REST) out.push({k:'rest',msg:`Only ${scRest(prev,s)}h rest after yesterday’s ${SHIFT_TYPES[prev].label}`});
  if(next && scRest(s,next)<SC_MIN_REST) out.push({k:'rest',msg:`Only ${scRest(s,next)}h rest before tomorrow’s ${SHIFT_TYPES[next].label}`});
  if(s===3){
    let run=1,i=1; while(i<7 && scEff(e,addDays(d,-i))===3){ run++; i++; }
    i=1; while(i<7 && scEff(e,addDays(d,i))===3){ run++; i++; }
    if(run>3) out.push({k:'nights',msg:`${run} night shifts in a row`});
  }
  return out;
}
function scIssuesIf(e,d,t){
  const k=e.id+'|'+dateKey(d), had=(k in schedOverrides), old=schedOverrides[k];
  schedOverrides[k]=t;
  const out=scCellIssues(e,d).map(x=>x.msg);
  const h=scWeekHours(e,scMonday(d)); if(t && h>SC_MAX_HOURS) out.push(`${h}h this week (max ${SC_MAX_HOURS})`);
  if(had) schedOverrides[k]=old; else delete schedOverrides[k];
  return out;
}
function scVisibleDays(){
  if(scheduleViewMode==='month'){
    const ms=new Date(scheduleWeekStart.getFullYear(),scheduleWeekStart.getMonth(),1), me=new Date(ms.getFullYear(),ms.getMonth()+1,0);
    const n=me.getDate(); return [...Array(n)].map((_,i)=>addDays(ms,i));
  }
  return [...Array(7)].map((_,i)=>addDays(scheduleWeekStart,i));
}
function scIssues(days){
  const out=[], first=days[0];
  days.forEach(d=>[1,2,3].forEach(t=>{ const n=employees.filter(e=>scEff(e,d)===t).length; if(n<SC_MIN_COVER) out.push({type:'coverage',d,t,n}); }));
  employees.forEach(e=>{
    for(let i=-1;i<days.length-1;i++){
      const a=addDays(first,i), b=addDays(first,i+1), sa=scEff(e,a), sb=scEff(e,b);
      if(sa&&sb){ const gap=scRest(sa,sb); if(gap<SC_MIN_REST) out.push({type:'rest',e,d:b,gap,sa,sb}); }
    }
    let run=0,start=null; const flush=()=>{ if(run>3) out.push({type:'nights',e,d:start,run}); run=0; };
    days.forEach(d=>{ if(scEff(e,d)===3){ if(!run) start=d; run++; } else flush(); }); flush();
  });
  const seen={};
  days.forEach(d=>{ const ws=scMonday(d), k=dateKey(ws); if(seen[k]) return; seen[k]=1;
    employees.forEach(e=>{ const h=scWeekHours(e,ws); if(h>SC_MAX_HOURS) out.push({type:'hours',e,h,ws,d:ws}); }); });
  return out.sort((x,y)=>x.d-y.d);
}

/* ---- snackbar with undo ---- */
let scSnackTimer=null;
function scSnack(msg,undo){
  let el=document.getElementById('scSnack');
  if(!el){ el=document.createElement('div'); el.id='scSnack'; el.className='sc-snack'; document.body.appendChild(el); }
  el.innerHTML='<span></span>'+(undo?'<button type="button">Undo</button>':'');
  el.firstChild.textContent=msg;
  if(undo) el.querySelector('button').addEventListener('click',scUndo);
  el.classList.add('show'); clearTimeout(scSnackTimer); scSnackTimer=setTimeout(()=>el.classList.remove('show'),5000);
}
function scUndo(){
  if(!schedUndo.length) return;
  schedOverrides=JSON.parse(schedUndo.pop()); scSave(); renderSchedule();
  const el=document.getElementById('scSnack'); if(el) el.classList.remove('show');
  scSnack('Change undone');
}

/* ---- rendering ---- */
function scCellHTML(e,d){
  const k=dateKey(d), lv=scLeave(e,d), appr=lv&&lv.status==='approved';
  const attrs=`class="sc-cell${k===dateKey(realToday)?' sc-today':''}" data-e="${e.id}" data-d="${k}" tabindex="0" role="button" aria-label="${e.name}, ${scLabel(d)}"`;
  if(appr) return `<td ${attrs}><span class="sched-chip sc-leave" title="${lv.type} leave (approved)">🌴 Leave<span class="t">${lv.type}</span></span></td>`;
  const t=scShift(e,d), pend=lv?`<i class="sc-pend" title="Pending ${lv.type} leave request">⏳</i>`:'';
  if(!t) return `<td ${attrs}><span class="sc-add" aria-hidden="true">＋</span>${pend}</td>`;
  const s=SHIFT_TYPES[t], iss=scCellIssues(e,d), edited=((e.id+'|'+k) in schedOverrides);
  return `<td ${attrs}><span class="sched-chip${iss.length?' has-issue':''}${edited?' edited':''}" draggable="true" data-e="${e.id}" data-d="${k}" data-t="${t}" style="background:${s.color}">${s.label}<span class="t">${s.time}</span>${iss.length?`<i class="sc-warn" title="${iss.map(x=>x.msg).join(' · ')}">⚠</i>`:''}${pend}</span></td>`;
}

function renderSchedule(){
  document.getElementById('schedUndoBtn').disabled=!schedUndo.length;
  scPreRender();
  if(scheduleViewMode==='month'){ renderScheduleMonth(); scRenderSummary(); return; }
  document.getElementById('schedGrid').style.display='';
  document.getElementById('schedMonthGrid').style.display='none';

  const days = [...Array(7)].map((_,i)=>addDays(scheduleWeekStart,i));
  document.getElementById('schedRange').textContent =
    days[0].toLocaleString('en-US',{month:'short',day:'numeric'}) + ' – ' + days[6].toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const todayK=dateKey(realToday);

  let html = '<tr><th style="text-align:left;">Employee</th>' + days.map(d=>{
    const st=dayState(d);
    const badge = st.type==='holiday' ? `<span class="sc-badge" title="${st.label}">🎉</span>` : st.type==='event' ? `<span class="sc-badge" title="${st.label}">⭐</span>` : '';
    return `<th data-day="${dateKey(d)}" class="${dateKey(d)===todayK?'sc-today':''}" title="Open ${scLabel(d)}">${d.toLocaleString('en-US',{weekday:'short'})}<br>${d.getDate()}${badge}</th>`;
  }).join('') + '<th>Hrs</th></tr>';

  html += '<tr class="sc-cover"><td class="sc-covlabel">Coverage<small>'+(scBaseActive()?'matching filter':'min '+SC_MIN_COVER+' per shift')+'</small></td>' + days.map(d=>{
    const pills=[1,2,3].map(t=>{ const n=scBaseEmployees().filter(e=>scEff(e,d)===t).length; const low=!scBaseActive() && n<SC_MIN_COVER;
      return `<span class="sc-cv${low?' low':''}${schedFilter.shift&&schedFilter.shift!==t?' dim':''}" style="--c:${SHIFT_TYPES[t].color}" title="${SHIFT_TYPES[t].label}: ${n} on shift (min ${SC_MIN_COVER})">${SHIFT_TYPES[t].label[0]} ${n}${low?' ⚠':''}</span>`; }).join('');
    return `<td class="sc-covcell${dateKey(d)===todayK?' sc-today':''}" data-day="${dateKey(d)}">${pills}</td>`;
  }).join('') + '<td></td></tr>';

  scFilteredEmployees().forEach(e=>{
    const hrs=scWeekHours(e,days[0]);
    html += `<tr data-erow="${e.id}"><td><div class="sched-emp-cell"><div class="sched-emp-avatar" style="background:${e.color}">${avatarVisual(e)}</div><div class="sched-emp-name">${escHtml(e.name)}</div></div></td>`;
    days.forEach(d=>{ html += scCellHTML(e,d); });
    html += `<td class="sc-hrs${hrs>SC_MAX_HOURS?' over':''}" title="Max ${SC_MAX_HOURS}h per week">${hrs}h${hrs>SC_MAX_HOURS?' ⚠':''}</td></tr>`;
  });
  if(!scFilteredEmployees().length) html+='<tr><td colspan="9" class="sc-empty">No employees match your filters.</td></tr>';
  document.getElementById('schedGrid').innerHTML = html;
  scRenderSummary();
}

function renderScheduleMonth(){
  document.getElementById('schedGrid').style.display='none';
  const wrap = document.getElementById('schedMonthGrid');
  wrap.style.display='grid';

  const ref = scheduleWeekStart;
  const monthStart = new Date(ref.getFullYear(), ref.getMonth(), 1);
  const monthEnd = new Date(ref.getFullYear(), ref.getMonth()+1, 0);
  document.getElementById('schedRange').textContent = monthStart.toLocaleString('en-US',{month:'long',year:'numeric'});

  const gridStart = new Date(monthStart);
  const lead = (gridStart.getDay()+6)%7; // Monday-first offset
  gridStart.setDate(gridStart.getDate()-lead);

  const todayKey = dateKey(realToday);
  let html = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div class="sched-month-head">${d}</div>`).join('');

  for(let i=0;i<42;i++){
    const d = addDays(gridStart,i);
    if(d > addDays(monthEnd,7)) break;
    const inMonth = d.getMonth()===monthStart.getMonth();
    const cnt={1:0,2:0,3:0}; scFilteredEmployees(true).forEach(e=>{ const t=scEff(e,d); if(t && (!schedFilter.shift||t===schedFilter.shift)) cnt[t]++; });
    const total=cnt[1]+cnt[2]+cnt[3], low=!scFilterActive() && [1,2,3].some(t=>cnt[t]<SC_MIN_COVER);
    html += `<div class="sched-month-cell ${inMonth?'':'other'} ${dateKey(d)===todayKey?'today':''} ${inMonth&&low?'sc-low':''}" data-day="${dateKey(d)}" tabindex="0" role="button" aria-label="${scLabel(d)}">
      <div class="sched-month-date">${d.getDate()}</div>
      ${total?`<div class="sched-month-count">${total} on shift</div>`:''}
      <div class="sc-mini">${[1,2,3].map(t=>`<span class="${(!scFilterActive()&&cnt[t]<SC_MIN_COVER)?'low':''}${schedFilter.shift&&schedFilter.shift!==t?' dim':''}" style="--c:${SHIFT_TYPES[t].color}">${SHIFT_TYPES[t].label[0]}${cnt[t]}</span>`).join('')}</div>
    </div>`;
    if(d.getMonth()!==monthStart.getMonth() && i>27) break;
  }
  if(!scFilteredEmployees(true).length) html='<div class="sc-empty" style="grid-column:1/-1">No employees match your filters.</div>';
  wrap.innerHTML = html;
}

function scRenderSummary(){
  const box=document.getElementById('schedSummary'); if(!box) return;
  const days=scVisibleDays(), iss=scIssuesView(days), c=t=>iss.filter(x=>x.type===t).length;
  let leaveDays=0,pend=0;
  days.forEach(d=>scFilteredEmployees().forEach(e=>{ const lv=scLeave(e,d); if(lv){ lv.status==='approved'?leaveDays++:pend++; } }));
  const chip=(n,txt,bad)=>n?`<span class="sc-sumchip${bad?' bad':''}">${txt}</span>`:'';
  box.innerHTML =
    `<button class="sc-sumbtn ${iss.length?'warn':'ok'}" id="schedIssuesBtn" type="button">${iss.length?`⚠ ${iss.length} issue${iss.length>1?'s':''} · view`:'✓ No conflicts'}</button>`+
    chip(c('coverage'),`🧍 ${c('coverage')} coverage gap${c('coverage')>1?'s':''}`,1)+
    chip(c('rest'),`⏱ ${c('rest')} short rest`,1)+
    chip(c('nights'),`🌙 ${c('nights')} night streak${c('nights')>1?'s':''}`,1)+
    chip(c('hours'),`⌛ ${c('hours')} over ${SC_MAX_HOURS}h`,1)+
    chip(leaveDays,`🌴 ${leaveDays} leave day${leaveDays>1?'s':''}`)+
    chip(pend,`⏳ ${pend} pending`)+
    scSwapChipHTML()+'<span class="sc-hint">Tip: click a cell to edit · drag a shift to move or swap</span>';
}

/* ---- dialogs ---- */
function schedOpenCell(empId,key){
  const e=employees.find(x=>x.id===empId); if(!e) return;
  const d=parseKey(key), lv=scLeave(e,d), appr=lv&&lv.status==='approved', cur=scEff(e,d);
  const k=e.id+'|'+key, edited=(k in schedOverrides);
  const opts=[1,2,3,0].map(t=>{
    const s=t?SHIFT_TYPES[t]:{label:'Day off',time:'No shift',color:'var(--line)'};
    const w=(!appr&&t)?scIssuesIf(e,d,t):[];
    return `<button class="sc-opt${cur===t?' active':''}" type="button" data-t="${t}"${appr?' disabled':''}>
      <span class="sc-optdot" style="background:${s.color}"></span>
      <span class="sc-opttxt"><b>${s.label}</b><small>${s.time}</small></span>
      ${w.length?`<em class="sc-optwarn">⚠ ${escHtml(w[0])}${w.length>1?` (+${w.length-1})`:''}</em>`:''}
    </button>`;
  }).join('');
  const note = appr ? `<div class="sc-note leave">🌴 On approved ${lv.type} leave — shifts can’t be assigned on this day.</div>`
    : (lv ? `<div class="sc-note pend">⏳ A pending ${lv.type} leave request overlaps this day.</div>` : '');
  const bs=scBase(e,d);
  const html=`${note}<div class="sc-optgrid">${opts}</div>${scSwapHTML(e,d,cur,appr)}${edited?`<button class="ac-btn" type="button" data-reset style="margin-top:12px">↺ Reset to default (${bs?SHIFT_TYPES[bs].label:'Day off'})</button>`:''}`;
  window.__hcDialog(e.name, scLabel(d)+' · '+e.role, html, (body,close)=>{
    scWireSwap(body,close,e,d);
    body.querySelectorAll('.sc-opt').forEach(b=>b.addEventListener('click',()=>{
      const t=+b.dataset.t; if(t===cur){ close(); return; }
      scPush(); scSet(e,d,t); scSave(); close(); renderSchedule();
      scSnack(`${e.name} · ${scLabel(d)} → ${t?SHIFT_TYPES[t].label:'Day off'}`,true);
    }));
    const rs=body.querySelector('[data-reset]');
    if(rs) rs.addEventListener('click',()=>{ scPush(); delete schedOverrides[k]; scSave(); close(); renderSchedule(); scSnack('Reset to default',true); });
  });
}

function schedOpenDay(d){
  const key=dateKey(d), st=dayState(d);
  const by={1:[],2:[],3:[],leave:[],off:[]};
  scFilteredEmployees(true).forEach(e=>{
    const lv=scLeave(e,d);
    if(lv&&lv.status==='approved'){ by.leave.push({e,lv}); return; }
    const t=scShift(e,d); (t?by[t]:by.off).push({e,lv});
  });
  const tiles=[1,2,3].map(t=>{ const n=by[t].length, low=!scFilterActive() && n<SC_MIN_COVER;
    return `<div class="sc-tile${low?' low':''}" style="--c:${SHIFT_TYPES[t].color}"><small>${SHIFT_TYPES[t].label}</small><b>${n}</b><em>${low?`⚠ below min ${SC_MIN_COVER}`:(scFilterActive()?'matching filter':'covered')}</em></div>`; }).join('');
  const row=(x,extra)=>`<div class="hc-row sc-drow" data-e="${x.e.id}"><span class="hc-avatar" style="background:${x.e.color}">${escHtml(initials(x.e.name))}</span><div class="hc-main"><strong>${escHtml(x.e.name)}</strong><small>${escHtml(x.e.role)}${x.lv&&x.lv.status==='pending'?' · ⏳ pending leave':''}</small></div>${extra||''}</div>`;
  const sect=(title,list,fn)=>list.length?`<div class="hc-sec">${title} · ${list.length}</div>${list.map(fn).join('')}`:'';
  const html=`
    <div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button class="ac-btn" type="button" data-openweek>Open this week →</button></div>
    <div class="sc-tiles">${tiles}</div>
    ${[1,2,3].filter(t=>!schedFilter.shift||schedFilter.shift===t).map(t=>sect(`${SHIFT_TYPES[t].label} · ${SHIFT_TYPES[t].time}`,by[t],x=>row(x))).join('')}
    ${sect('On leave',by.leave,x=>row(x,`<span class="hc-pct">🌴 ${x.lv.type}</span>`))}
    ${sect('Off · available',by.off,x=>row(x,[1,2,3].map(t=>{ const w=scIssuesIf(x.e,d,t);
      return `<button class="sc-assign" type="button" data-assign="${x.e.id}|${t}" style="--c:${SHIFT_TYPES[t].color}" title="Assign ${SHIFT_TYPES[t].label}${w.length?' — ⚠ '+w[0]:''}">${SHIFT_TYPES[t].label[0]}${w.length?'⚠':''}</button>`; }).join('')))}`;
  const info=(st.type==='holiday'||st.type==='event')?st.label:'';
  window.__hcDialog(scLabel(d), info||'Who is working today', html, (body,close)=>{
    body.querySelectorAll('.sc-drow').forEach(r=>r.addEventListener('click',()=>{ close(); schedOpenCell(r.dataset.e,key); }));
    body.querySelectorAll('[data-assign]').forEach(b=>b.addEventListener('click',ev=>{
      ev.stopPropagation();
      const [id,t]=b.dataset.assign.split('|'), emp=employees.find(x=>x.id===id);
      scPush(); scSet(emp,d,+t); scSave(); renderSchedule(); schedOpenDay(d);
      scSnack(`${emp.name} → ${SHIFT_TYPES[t].label} on ${scLabel(d)}`,true);
    }));
    body.querySelector('[data-openweek]').addEventListener('click',()=>{
      close(); scheduleWeekStart=scMonday(d); scheduleViewMode='week';
      document.querySelectorAll('#schedViewToggle button').forEach(b=>b.classList.toggle('active',b.dataset.view==='week'));
      renderSchedule();
    });
  });
}

function scGoRow(x){
  scheduleViewMode='week'; scheduleWeekStart=x.ws;
  document.querySelectorAll('#schedViewToggle button').forEach(b=>b.classList.toggle('active',b.dataset.view==='week'));
  renderSchedule();
  const tr=document.querySelector(`#schedGrid tr[data-erow="${x.e.id}"]`);
  if(tr){ tr.scrollIntoView({block:'center',behavior:'smooth'}); tr.classList.add('flash'); setTimeout(()=>tr.classList.remove('flash'),1900); }
}

function schedOpenIssues(){
  const days=scVisibleDays(), iss=scIssuesView(days);
  const icon={coverage:'🧍',rest:'⏱',nights:'🌙',hours:'⌛'};
  const text=x=>{
    if(x.type==='coverage') return [`${scLabel(x.d)} · ${SHIFT_TYPES[x.t].label} has ${x.n}`,`Minimum is ${SC_MIN_COVER} people per shift`,'Open day'];
    if(x.type==='rest') return [`${x.e.name} · ${scLabel(x.d)}`,`Only ${x.gap}h rest between ${SHIFT_TYPES[x.sa].label} and ${SHIFT_TYPES[x.sb].label}`,'Edit shift'];
    if(x.type==='nights') return [`${x.e.name} · from ${scLabel(x.d)}`,`${x.run} night shifts in a row`,'Edit shift'];
    return [`${x.e.name} · week of ${scLabel(x.ws)}`,`${x.h}h scheduled (max ${SC_MAX_HOURS}h)`,'Show row'];
  };
  const rows=iss.length?iss.map((x,i)=>{ const [t,sub,btn]=text(x);
    return `<div class="hc-row" style="cursor:default"><span style="font-size:20px">${icon[x.type]}</span><div class="hc-main"><strong>${escHtml(t)}</strong><small>${escHtml(sub)}</small></div><button class="sc-ibtn" type="button" data-i="${i}">${btn}</button></div>`; }).join('')
    : '<div class="hc-empty">🎉 No conflicts in this period.</div>';
  window.__hcDialog('Schedule issues', document.getElementById('schedRange').textContent, `<div>${rows}</div>`, (body,close)=>{
    body.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{
      const x=iss[+b.dataset.i]; close();
      if(x.type==='coverage') schedOpenDay(x.d);
      else if(x.type==='hours') scGoRow(x);
      else schedOpenCell(x.e.id,dateKey(x.d));
    }));
  });
}

/* ---- interactions ---- */
(function setupScheduleInteractions(){
  const grid=document.getElementById('schedGrid'), month=document.getElementById('schedMonthGrid');
  grid.addEventListener('click',e=>{
    const td=e.target.closest('td.sc-cell'); if(td){ schedOpenCell(td.dataset.e,td.dataset.d); return; }
    const dd=e.target.closest('[data-day]'); if(dd) schedOpenDay(parseKey(dd.dataset.day));
  });
  grid.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ') && e.target.matches('td.sc-cell')){ e.preventDefault(); schedOpenCell(e.target.dataset.e,e.target.dataset.d); }
  });
  month.addEventListener('click',e=>{ const c=e.target.closest('[data-day]'); if(c) schedOpenDay(parseKey(c.dataset.day)); });
  month.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ') && e.target.matches('[data-day]')){ e.preventDefault(); schedOpenDay(parseKey(e.target.dataset.day)); } });

  let src=null;
  grid.addEventListener('dragstart',e=>{
    const ch=e.target.closest('.sched-chip[draggable]'); if(!ch) return;
    src={e:ch.dataset.e,d:ch.dataset.d};
    e.dataTransfer.effectAllowed='move'; e.dataTransfer.setData('text/plain',src.e+'|'+src.d);
    ch.classList.add('dragging');
  });
  grid.addEventListener('dragend',()=>{ src=null; grid.querySelectorAll('.dragging,.drop-ok').forEach(x=>x.classList.remove('dragging','drop-ok')); });
  grid.addEventListener('dragover',e=>{
    const td=e.target.closest('td.sc-cell'); if(!td||!src) return;
    e.preventDefault(); grid.querySelectorAll('.drop-ok').forEach(x=>{ if(x!==td) x.classList.remove('drop-ok'); }); td.classList.add('drop-ok');
  });
  grid.addEventListener('drop',e=>{
    const td=e.target.closest('td.sc-cell'); if(!td||!src) return; e.preventDefault();
    const e1=employees.find(x=>x.id===src.e), d1=parseKey(src.d), e2=employees.find(x=>x.id===td.dataset.e), d2=parseKey(td.dataset.d);
    if(e1.id===e2.id && src.d===td.dataset.d) return;
    const lv=scLeave(e2,d2);
    if(lv&&lv.status==='approved'){ scSnack(`${e2.name} is on approved leave on ${scLabel(d2)}`); return; }
    const s1=scShift(e1,d1), s2=scShift(e2,d2);
    scPush(); scSet(e1,d1,s2); scSet(e2,d2,s1); scSave(); renderSchedule();
    scSnack(e1.id===e2.id ? (s2?`Swapped ${scLabel(d1)} ↔ ${scLabel(d2)}`:`Moved to ${scLabel(d2)}`) : (s2?`Swapped ${e1.name} ↔ ${e2.name}`:`Reassigned to ${e2.name}`), true);
  });

  document.getElementById('schedSummary').addEventListener('click',e=>{ if(e.target.closest('#schedIssuesBtn')) schedOpenIssues(); });
  document.getElementById('schedUndoBtn').addEventListener('click',scUndo);
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z' && document.getElementById('page-schedule').classList.contains('active') && !e.target.matches('input,textarea,select')){ e.preventDefault(); scUndo(); }
  });
})();


/* =========================================================
   SCHEDULE — who is on now, filters, plan tools, publish,
   swap requests, exports
========================================================= */
let schedFilter={q:'',dept:'',shift:0,flag:''};
const SC_PUB_KEY='pulse_shift_published_v1', SC_SWAP_KEY='pulse_shift_swaps_v1';
let schedPub={}, schedSwaps=[];
try{ schedPub=JSON.parse(localStorage.getItem(SC_PUB_KEY)||'{}')||{}; }catch(_){ schedPub={}; }
try{ schedSwaps=JSON.parse(localStorage.getItem(SC_SWAP_KEY)||'[]')||[]; }catch(_){ schedSwaps=[]; }
const scPubSave=()=>{ try{ localStorage.setItem(SC_PUB_KEY,JSON.stringify(schedPub)); }catch(_){} };
const scSwapSave=()=>{ try{ localStorage.setItem(SC_SWAP_KEY,JSON.stringify(schedSwaps)); }catch(_){} };
const scT=t=>t?SHIFT_TYPES[t]:{label:'Day off',time:'No shift',color:'var(--line)'};
const scRangeLabel=days=>scheduleViewMode==='month'
  ? days[0].toLocaleDateString('en-US',{month:'long',year:'numeric'})
  : days[0].toLocaleDateString('en-US',{month:'short',day:'numeric'})+' – '+days[days.length-1].toLocaleDateString('en-US',{month:'short',day:'numeric'});
const scFmt12=h=>{ const x=((h%24)+24)%24, hh=Math.floor(x), mm=Math.round((x-hh)*60); return ((hh%12)||12)+':'+String(mm).padStart(2,'0')+' '+(hh<12?'AM':'PM'); };

/* ---------- filters ---------- */
function scBaseActive(){ return !!(schedFilter.q.trim()||schedFilter.dept); }
function scFilterActive(){ return scBaseActive()||!!schedFilter.shift||!!schedFilter.flag; }
function scBaseEmployees(){
  const q=schedFilter.q.trim().toLowerCase();
  return employees.filter(e=>{
    if(schedFilter.dept && e.dept!==schedFilter.dept) return false;
    if(q && !(e.name.toLowerCase().includes(q)||e.role.toLowerCase().includes(q))) return false;
    return true;
  });
}
function scEmpFlagIds(days){
  const ids=new Set();
  if(schedFilter.flag==='issues') scIssues(days).forEach(x=>{ if(x.e) ids.add(x.e.id); });
  else if(schedFilter.flag==='leave') employees.forEach(e=>{ if(days.some(d=>scLeave(e,d))) ids.add(e.id); });
  return ids;
}
function scFilteredEmployees(skipShift){
  const days=scVisibleDays(); let list=scBaseEmployees();
  if(schedFilter.shift && !skipShift) list=list.filter(e=>days.some(d=>scEff(e,d)===schedFilter.shift));
  if(schedFilter.flag){ const ids=scEmpFlagIds(days); list=list.filter(e=>ids.has(e.id)); }
  return list;
}
function scIssuesView(days){
  const all=scIssues(days);
  if(!scFilterActive()) return all;
  const ids=new Set(scFilteredEmployees().map(e=>e.id));
  return all.filter(x=> x.type==='coverage'
    ? (!scBaseActive() && !schedFilter.flag && (!schedFilter.shift || schedFilter.shift===x.t))
    : ids.has(x.e.id));
}
function scFillDepts(){
  const sel=document.getElementById('schedDept'); if(!sel) return;
  const depts=[...new Set(employees.map(e=>e.dept))].sort();
  if(sel.options.length-1===depts.length) return;
  sel.innerHTML='<option value="">All departments</option>'+depts.map(d=>`<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('');
  sel.value=schedFilter.dept;
}

/* ---------- who is on now ---------- */
function scNowStatus(){
  const now=new Date(), h=now.getHours()+now.getMinutes()/60, today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const on=[], soon=[], ending=[];
  scBaseEmployees().forEach(e=>{
    const t=scEff(e,today), yN=scEff(e,addDays(today,-1))===3;
    let onNow=false, left=0;
    if(yN && h<6){ onNow=true; left=6-h; }
    else if(t===1 && h>=6 && h<14){ onNow=true; left=14-h; }
    else if(t===2 && h>=14 && h<22){ onNow=true; left=22-h; }
    else if(t===3 && h>=22){ onNow=true; left=30-h; }
    if(onNow){ const sh=(yN&&h<6)?3:t; on.push({e,t:sh,left}); if(left<=2) ending.push({e,t:sh,left}); }
    else if(t){ const until=SC_START[t]-h; if(until>0 && until<=2) soon.push({e,t,until}); }
  });
  return {now,on,soon,ending};
}
function scRenderNow(){
  const box=document.getElementById('schedNow'); if(!box) return;
  const st=scNowStatus(), avs=st.on.slice(0,6).map(x=>`<span style="background:${x.e.color}" title="${escHtml(x.e.name)}">${escHtml(initials(x.e.name))}</span>`).join('');
  const chip=(k,txt)=>`<button class="sc-nowchip" type="button" data-now="${k}">${txt}</button>`;
  box.innerHTML=`<span class="sc-nowtitle"><i></i>Who’s on now${scBaseActive()?' · filtered':''}</span>`+
    (st.on.length?chip('on',`<span class="sc-avs">${avs}</span><span><b>${st.on.length}</b> on shift</span>`):'<span class="sc-nowtime" style="margin:0">No one is on shift right now</span>')+
    (st.soon.length?chip('soon',`⏳ <b>${st.soon.length}</b> starting within 2h`):'')+
    (st.ending.length?chip('ending',`🔚 <b>${st.ending.length}</b> ending within 2h`):'')+
    `<span class="sc-nowtime">${st.now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}</span>`;
}
function scOpenNow(kind){
  const st=scNowStatus(), list=kind==='soon'?st.soon:kind==='ending'?st.ending:st.on;
  const title=kind==='soon'?'Starting soon':kind==='ending'?'Ending soon':'On shift now';
  const fmtLeft=m=>{ const mins=Math.max(1,Math.round(m*60)); return mins>=60?Math.floor(mins/60)+'h '+(mins%60)+'m':mins+'m'; };
  const html=list.length?list.map(x=>`<button class="hc-row" type="button" data-e="${x.e.id}">
      <span class="hc-avatar" style="background:${x.e.color}">${escHtml(initials(x.e.name))}</span>
      <div class="hc-main"><strong>${escHtml(x.e.name)}</strong><small>${scT(x.t).label} · ${scT(x.t).time}</small></div>
      <span class="hc-pct" style="font-weight:600;color:var(--ink-soft)">${kind==='soon'?'in '+fmtLeft(x.until):fmtLeft(x.left)+' left'}</span></button>`).join(''):'<div class="hc-empty">Nobody in this group right now.</div>';
  window.__hcDialog(title, scLabel(new Date()), html, (body,close)=>{
    body.querySelectorAll('[data-e]').forEach(r=>r.addEventListener('click',()=>{ close(); schedOpenCell(r.dataset.e,dateKey(new Date())); }));
  });
}

/* ---------- pre-render hook ---------- */
function scPreRender(){
  scFillDepts();
  const fc=document.getElementById('schedFCount'), cl=document.getElementById('schedClearFilters');
  if(fc){ const act=scFilterActive(); fc.textContent = act ? `Showing ${scFilteredEmployees().length} of ${employees.length} employees` : ''; cl.hidden=!act; }
  const g=document.getElementById('schedGrid'); if(g) g.dataset.sf = schedFilter.shift;
  scRenderNow(); scRenderPub();
}

/* ---------- plan tools ---------- */
function scApply(label,fn){
  const days=scVisibleDays(); scPush();
  const before=JSON.stringify(schedOverrides);
  const info=fn(days)||'';
  if(JSON.stringify(schedOverrides)===before){ schedUndo.pop(); scSnack(info||('Nothing to change in '+scRangeLabel(days))); return; }
  scSave(); renderSchedule(); scSnack(label+(info?' · '+info:''),true);
}
function scPlan(kind){
  const edges=days=>{ const out=[], a=addDays(scMonday(days[0]),-1), z=addDays(scMonday(days[days.length-1]),7); for(let d=a; d<=z; d=addDays(d,1)) out.push(d); return out; };
  if(kind==='copy') return scApply('Copied from the previous week',days=>{
    edges(days).forEach(d=>employees.forEach(e=>{ const lv=scLeave(e,d); if(lv&&lv.status==='approved') return; scSet(e,d,scShift(e,addDays(d,-7))); }));
    return 'edge days aligned';
  });
  if(kind==='rotate') return scApply('Applied balanced rotation',days=>{
    const PAT=[1,1,2,2,3,3,0];
    edges(days).forEach(d=>{ const dn=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
      employees.forEach((e,j)=>{ const lv=scLeave(e,d); if(lv&&lv.status==='approved') return; scSet(e,d,PAT[(dn+j)%7]); }); });
    return 'edge days aligned';
  });
  if(kind==='reset') return scApply('Reset to default',days=>{
    days.forEach(d=>employees.forEach(e=>{ delete schedOverrides[e.id+'|'+dateKey(d)]; }));
  });
  if(kind==='fill') return scApply('Auto-filled coverage',days=>{
    let filled=0, left=0;
    days.forEach(d=>[1,2,3].forEach(t=>{
      let n=employees.filter(e=>scEff(e,d)===t).length;
      while(n<SC_MIN_COVER){
        const c=employees.filter(e=>!scLeave(e,d) && scEff(e,d)===0 && scIssuesIf(e,d,t).length===0)
          .sort((a,b)=>scWeekHours(a,scMonday(d))-scWeekHours(b,scMonday(d)))[0];
        if(!c){ left+=SC_MIN_COVER-n; break; }
        scSet(c,d,t); filled++; n++;
      }
    }));
    if(!filled && left) return `No one is free without breaking rest rules (${left} gap${left>1?'s':''}). Try Balanced rotation.`;
    return `${filled} filled`+(left?`, ${left} still short`:'');
  });
}

/* ---------- publish ---------- */
const scEmpHash=(e,days)=>days.map(d=>scEff(e,d)).join('');
const scPubKeyFor=days=>scheduleViewMode+':'+dateKey(days[0]);
function scPubState(){
  const days=scVisibleDays(), rec=schedPub[scPubKeyFor(days)];
  if(!rec) return {days,state:'draft',changed:employees.slice()};
  const changed=employees.filter(e=>rec.emp[e.id]!==scEmpHash(e,days));
  return {days,rec,state:changed.length?'changed':'published',changed};
}
function scRenderPub(){
  const el=document.getElementById('schedPubStatus'); if(!el) return;
  const st=scPubState();
  if(st.state==='draft'){ el.className='sc-pubstatus'; el.textContent='Draft · not published'; }
  else if(st.state==='published'){ el.className='sc-pubstatus ok'; el.textContent='✓ Published '+new Date(st.rec.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}); }
  else { el.className='sc-pubstatus warn'; el.textContent=`● ${st.changed.length} changed since publish`; }
}
function scOpenPublish(){
  const st=scPubState(), days=st.days, label=scRangeLabel(days), iss=scIssues(days);
  let shifts=0; days.forEach(d=>employees.forEach(e=>{ if(scEff(e,d)) shifts++; }));
  const none=st.state==='published';
  const html=`
    <div class="sc-kv"><div><b>${st.changed.length}</b><small>to notify</small></div><div><b>${shifts}</b><small>shifts</small></div><div><b style="color:${iss.length?'#d0586c':'#2f8a59'}">${iss.length}</b><small>open issues</small></div></div>
    ${iss.length?`<div class="sc-note pend">⚠ This roster still has ${iss.length} unresolved issue${iss.length>1?'s':''}. You can publish anyway, or review them first.</div>`:''}
    ${none?'<div class="hc-empty">Everyone already has the latest roster for this range.</div>':`
      <div class="hc-sec">Employees who will be notified</div>
      ${st.changed.map(e=>`<div class="hc-row" style="cursor:default"><span class="hc-avatar" style="background:${e.color}">${escHtml(initials(e.name))}</span><div class="hc-main"><strong>${escHtml(e.name)}</strong><small>${days.filter(d=>scEff(e,d)).length} shifts · ${days.filter(d=>scEff(e,d)).length*8}h</small></div><span class="hc-pct" style="font-weight:600;color:var(--ink-soft)">${st.rec?'updated':'new'}</span></div>`).join('')}`}
    <button class="sc-primary" type="button" data-pub style="margin-top:12px"${none?' disabled':''}>Publish &amp; notify ${st.changed.length||''}</button>`;
  window.__hcDialog('Publish schedule', label, html, (body,close)=>{
    const b=body.querySelector('[data-pub]'); if(!b||none) return;
    b.addEventListener('click',()=>{
      const rec={at:Date.now(),emp:{}}; employees.forEach(e=>{ rec.emp[e.id]=scEmpHash(e,days); });
      schedPub[scPubKeyFor(days)]=rec; scPubSave();
      window.__pushNotification({ cat:'reminder', title:'Schedule published', message:`${label} roster was sent to ${st.changed.length} employee${st.changed.length>1?'s':''}.`, tag:'Published', tone:'ok' });
      close(); scRenderPub(); scSnack(`Published ${label} · ${st.changed.length} notified`);
    });
  });
}

/* ---------- swap requests (needs approval) ---------- */
function scSwapHTML(e,d,cur,appr){
  if(appr) return '';
  const opts=employees.filter(x=>x.id!==e.id).map(x=>({x,t:scEff(x,d)})).filter(o=>o.t && o.t!==cur);
  if(!opts.length) return '';
  return `<div class="hc-sec">Request a swap</div><div class="sc-swaprow">
    <select id="scSwapSel" aria-label="Swap with">${opts.map(o=>`<option value="${o.x.id}">${escHtml(o.x.name)} — ${scT(o.t).label} ${scT(o.t).time}</option>`).join('')}</select>
    <button class="ac-btn" type="button" data-swapreq>Send request</button></div>
    <small style="display:block;margin-top:6px;color:var(--ink-soft)">The swap only happens after approval from the “swap requests” list.</small>`;
}
function scWireSwap(body,close,e,d){
  const b=body.querySelector('[data-swapreq]'); if(!b) return;
  b.addEventListener('click',()=>{
    const bid=body.querySelector('#scSwapSel').value, key=dateKey(d);
    if(schedSwaps.some(r=>r.a===e.id&&r.b===bid&&r.day===key)){ close(); scSnack('That swap is already waiting for approval'); return; }
    schedSwaps.push({id:'sw'+Date.now(),a:e.id,b:bid,day:key}); scSwapSave();
    close(); scRenderSummary(); scSnack('Swap request sent for approval');
  });
}
function scSwapChipHTML(){
  return schedSwaps.length?`<button class="sc-swapchip" id="schedSwapBtn" type="button">🔁 ${schedSwaps.length} swap request${schedSwaps.length>1?'s':''}</button>`:'';
}
function scOpenSwaps(){
  const html=schedSwaps.length?schedSwaps.map(r=>{
    const a=employees.find(x=>x.id===r.a), b=employees.find(x=>x.id===r.b); if(!a||!b) return '';
    const d=parseKey(r.day), ta=scEff(a,d), tb=scEff(b,d);
    return `<div class="hc-row" style="cursor:default;flex-wrap:wrap"><div class="hc-main"><strong>${escHtml(a.name)} ↔ ${escHtml(b.name)}</strong>
      <small>${scLabel(d)} · ${scT(ta).label} ↔ ${scT(tb).label}</small></div>
      <button class="ac-btn" type="button" data-ok="${r.id}">Approve</button><button class="ac-btn" type="button" data-no="${r.id}">Decline</button></div>`; }).join(''):'<div class="hc-empty">No swap requests waiting.</div>';
  window.__hcDialog('Swap requests','Approve to apply the swap to the roster',html,(body,close)=>{
    body.querySelectorAll('[data-ok]').forEach(x=>x.addEventListener('click',()=>{
      const r=schedSwaps.find(q=>q.id===x.dataset.ok); if(!r) return;
      const a=employees.find(q=>q.id===r.a), b=employees.find(q=>q.id===r.b), d=parseKey(r.day);
      if(scLeave(a,d)?.status==='approved'||scLeave(b,d)?.status==='approved'){ scSnack('One of them is on approved leave that day'); return; }
      const ta=scShift(a,d), tb=scShift(b,d); scPush(); scSet(a,d,tb); scSet(b,d,ta); scSave();
      schedSwaps=schedSwaps.filter(q=>q.id!==r.id); scSwapSave(); close(); renderSchedule(); scSnack(`Swap approved: ${a.name} ↔ ${b.name}`,true);
    }));
    body.querySelectorAll('[data-no]').forEach(x=>x.addEventListener('click',()=>{
      schedSwaps=schedSwaps.filter(q=>q.id!==x.dataset.no); scSwapSave(); close(); scRenderSummary(); scSnack('Swap request declined');
    }));
  });
}

/* ---------- exports ---------- */
function scDownload(name,text,type){
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function scExportCSV(){
  const days=scVisibleDays(), q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const lines=[['Employee','Department','Date','Day','Shift','Start','End','Hours','Status'].map(q).join(',')];
  scFilteredEmployees().forEach(e=>days.forEach(d=>{
    const lv=scLeave(e,d), t=scEff(e,d), appr=lv&&lv.status==='approved';
    if(schedFilter.shift && t!==schedFilter.shift) return;
    lines.push([e.name,e.dept,dateKey(d),d.toLocaleDateString('en-US',{weekday:'long'}),t?SHIFT_TYPES[t].label:'',t?scFmt12(SC_START[t]):'',t?scFmt12(SC_END[t]):'',t?8:0,
      appr?`Leave (${lv.type})`:(t?'Scheduled':'Off')].map(q).join(','));
  }));
  const name=`schedule_${dateKey(days[0])}_${dateKey(days[days.length-1])}.csv`;
  scDownload(name,'\ufeff'+lines.join('\r\n'),'text/csv;charset=utf-8'); scSnack('Downloaded '+name);
}
function scOpenICS(){
  const html=`<div class="sc-formrow">Employee<select id="icsEmp">${(scFilteredEmployees(true).length?scFilteredEmployees(true):employees).map(e=>`<option value="${e.id}">${escHtml(e.name)}</option>`).join('')}</select></div>
    <div class="sc-formrow">Range<select id="icsRange"><option value="view">What is shown now (${escHtml(scRangeLabel(scVisibleDays()))})</option><option value="30">Next 30 days</option></select></div>
    <button class="sc-primary" type="button" data-ics>Download .ics</button>
    <small style="display:block;margin-top:8px;color:var(--ink-soft)">Open the file on a phone or computer to add the shifts to a calendar app. Times are local, without a time zone.</small>`;
  window.__hcDialog('Calendar export','Add shifts to a phone or desktop calendar',html,(body,close)=>{
    body.querySelector('[data-ics]').addEventListener('click',()=>{
      const e=employees.find(x=>x.id===body.querySelector('#icsEmp').value);
      const days=body.querySelector('#icsRange').value==='30'?[...Array(30)].map((_,i)=>addDays(new Date(realToday.getFullYear(),realToday.getMonth(),realToday.getDate()),i)):scVisibleDays();
      const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
      const f=dt=>dt.getFullYear()+String(dt.getMonth()+1).padStart(2,'0')+String(dt.getDate()).padStart(2,'0')+'T'+String(dt.getHours()).padStart(2,'0')+String(dt.getMinutes()).padStart(2,'0')+'00';
      const ev=[]; days.forEach(d=>{ const t=scEff(e,d); if(!t) return;
        ev.push(['BEGIN:VEVENT',`UID:${e.id}-${dateKey(d)}@pulse`,`DTSTAMP:${stamp}`,`DTSTART:${f(new Date(d.getFullYear(),d.getMonth(),d.getDate(),SC_START[t]))}`,`DTEND:${f(new Date(d.getFullYear(),d.getMonth(),d.getDate(),SC_END[t]))}`,`SUMMARY:${SHIFT_TYPES[t].label} shift`,`DESCRIPTION:${SHIFT_TYPES[t].time} · ${e.name}`,'END:VEVENT'].join('\r\n')); });
      if(!ev.length){ scSnack('No shifts to export in that range'); return; }
      const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Pulse//Schedule//EN','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].join('\r\n');
      const name=`${e.name.toLowerCase().replace(/\s+/g,'-')}_shifts.ics`;
      scDownload(name,txt,'text/calendar;charset=utf-8'); close(); scSnack(`Downloaded ${name} · ${ev.length} shifts`);
    });
  });
}

/* ---------- wiring ---------- */
(function setupScheduleExtras(){
  const menus=[['schedPlanBtn','schedPlanMenu'],['schedExportBtn','schedExportMenu']].map(([b,m])=>[document.getElementById(b),document.getElementById(m)]);
  const closeAll=()=>menus.forEach(([b,m])=>{ m.hidden=true; b.setAttribute('aria-expanded','false'); });
  menus.forEach(([b,m])=>{
    b.addEventListener('click',ev=>{ ev.stopPropagation(); const open=m.hidden; closeAll(); if(open){ m.hidden=false; b.setAttribute('aria-expanded','true'); } });
    m.addEventListener('click',ev=>ev.stopPropagation());
  });
  document.addEventListener('click',closeAll);
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape') closeAll(); });

  document.getElementById('schedPlanMenu').addEventListener('click',ev=>{ const b=ev.target.closest('[data-plan]'); if(!b) return; closeAll(); scPlan(b.dataset.plan); });
  document.getElementById('schedExportMenu').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-exp]'); if(!b) return; closeAll();
    if(b.dataset.exp==='pdf') window.print(); else if(b.dataset.exp==='csv') scExportCSV(); else scOpenICS();
  });
  document.getElementById('schedPublishBtn').addEventListener('click',scOpenPublish);
  document.getElementById('schedNow').addEventListener('click',ev=>{ const b=ev.target.closest('[data-now]'); if(b) scOpenNow(b.dataset.now); });
  document.getElementById('schedSummary').addEventListener('click',ev=>{ if(ev.target.closest('#schedSwapBtn')) scOpenSwaps(); });

  document.getElementById('schedSearch').addEventListener('input',ev=>{ schedFilter.q=ev.target.value; renderSchedule(); });
  document.getElementById('schedDept').addEventListener('change',ev=>{ schedFilter.dept=ev.target.value; renderSchedule(); });
  document.getElementById('schedShiftChips').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-t]'); if(!b) return; schedFilter.shift=+b.dataset.t;
    document.querySelectorAll('#schedShiftChips .pf-chip-btn').forEach(x=>x.classList.toggle('active',x===b)); renderSchedule();
  });
  document.getElementById('schedFlagChips').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-f]'); if(!b) return;
    schedFilter.flag = schedFilter.flag===b.dataset.f ? '' : b.dataset.f;
    document.querySelectorAll('#schedFlagChips .pf-chip-btn').forEach(x=>x.classList.toggle('active',x.dataset.f===schedFilter.flag)); renderSchedule();
  });
  document.getElementById('schedClearFilters').addEventListener('click',()=>{
    schedFilter={q:'',dept:'',shift:0,flag:''};
    document.getElementById('schedSearch').value=''; document.getElementById('schedDept').value='';
    document.querySelectorAll('#schedShiftChips .pf-chip-btn').forEach(x=>x.classList.toggle('active',x.dataset.t==='0'));
    document.querySelectorAll('#schedFlagChips .pf-chip-btn').forEach(x=>x.classList.remove('active')); renderSchedule();
  });
  setInterval(()=>{ if(document.getElementById('page-schedule').classList.contains('active')) scRenderNow(); },60000);
})();

document.getElementById('schedViewToggle').addEventListener('click', e=>{
  const btn = e.target.closest('button');
  if(!btn) return;
  scheduleViewMode = btn.dataset.view;
  document.querySelectorAll('#schedViewToggle button').forEach(b=>b.classList.toggle('active', b===btn));
  renderSchedule();
});
document.getElementById('schedTodayBtn').addEventListener('click', ()=>{
  const d = new Date(realToday);
  const day = d.getDay();
  d.setDate(d.getDate() - day + 1); d.setHours(0,0,0,0);
  scheduleWeekStart = d;
  renderSchedule();
});
document.getElementById('schedPrevBtn').addEventListener('click', ()=>{ scheduleWeekStart = addDays(scheduleWeekStart,-7); renderSchedule(); });
document.getElementById('schedNextBtn').addEventListener('click', ()=>{ scheduleWeekStart = addDays(scheduleWeekStart,7); renderSchedule(); });


function orgNodeHTML(e, isRoot){
  if(isRoot) return `<div class="org-node root"><div class="org-node-avatar" style="background:rgba(255,255,255,.25)">HR</div><div class="org-node-name">HR Admin</div><div class="org-node-role">Pulse Workspace</div></div>`;
  return `<div class="org-node" data-id="${e.id}"><div class="org-node-avatar" style="background:${e.color}">${avatarVisual(e)}</div><div class="org-node-name">${escHtml(e.name)}</div><div class="org-node-role">${deptEmoji(e.dept)} ${escHtml(e.role)}</div></div>`;
}

function renderProjectTimeline(){
  const rangeStart = addDays(realToday,-90), rangeEnd = addDays(realToday,90);
  const totalMs = rangeEnd - rangeStart;
  const pct = d => Math.max(0,Math.min(100,(d-rangeStart)/totalMs*100));

  // month axis labels
  let axisHTML='';
  let cursor = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), 1);
  while(cursor <= rangeEnd){
    axisHTML += `<span style="left:${pct(cursor)}%">${cursor.toLocaleString('en-US',{month:'short'})}</span>`;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth()+1, 1);
  }

  const STATUS_DUR = { 'Planning':90, 'In Progress':60, 'Needs Review':30, 'Completed':20 };
  const rows = projects.map(p=>{
    const end = new Date(p.deadline);
    const dur = STATUS_DUR[p.status] || 45;
    const start = addDays(end, -dur);
    const sc = PROJ_STATUS_COLOR[p.status];
    const left = pct(start), right = pct(end);
    return `<div class="gantt-row">
      <div class="gantt-label" title="${escHtml(p.name)}">${escHtml(p.name)}</div>
      <div class="gantt-track">
        <div class="gantt-bar" data-id="${p.id}" style="left:${left}%;width:${Math.max(1.5,right-left)}%;background:${sc.c}" title="${escHtml(p.name)}: ${p.status}"></div>
      </div>
    </div>`;
  }).join('');

  // merged company milestones: new hires + completed projects
  const milestones=[];
  employees.forEach(e=>{ if(e.joinedDate>=rangeStart && e.joinedDate<=rangeEnd) milestones.push({ d:e.joinedDate, ic:'🎉', label:e.name+' joined' }); });
  projects.forEach(p=>{ if(p.status==='Completed'){ const d=new Date(p.deadline); if(d>=rangeStart&&d<=rangeEnd) milestones.push({ d, ic:'🏁', label:p.name+' completed' }); } });

  const milestoneHTML = milestones.map(m=>
    `<span class="milestone-dot" style="left:${pct(m.d)}%" title="${m.label} — ${m.d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}">${m.ic}</span>`
  ).join('');

  document.getElementById('projTimeline').innerHTML = `
    <div class="gantt-axis">${axisHTML}</div>
    <div style="position:relative;">
      <div class="gantt-today" style="left:${pct(realToday)}%"></div>
      ${rows}
    </div>
    <div class="milestone-row"><div class="milestone-track">${milestoneHTML}</div></div>
    <div class="gantt-legend">
      <span>🎉 New hire</span><span>🏁 Project completed</span><span style="color:var(--rose);">┃ Today</span>
    </div>
  `;
  document.querySelectorAll('.gantt-bar').forEach(el=>{
    el.addEventListener('click',()=>openProjectDetail(el.dataset.id));
  });
}

function renderOrgChart(){
  const leads = employees.filter(e=>!MANAGER_MAP[e.id]);
  const reportsOf = id => employees.filter(e=>MANAGER_MAP[e.id]===id);

  const branches = leads.map(lead=>{
    const reports = reportsOf(lead.id);
    return `<div class="org-branch">
      <div class="org-node-wrap">${orgNodeHTML(lead,false)}</div>
      ${reports.length ? `<div class="org-reports">${reports.map(r=>`<div class="org-node-wrap">${orgNodeHTML(r,false)}</div>`).join('')}</div>` : ''}
    </div>`;
  }).join('');

  document.getElementById('empOrgChart').innerHTML = `
    <div class="org-tree">
      <div class="org-node-wrap">${orgNodeHTML(null,true)}</div>
      <div class="org-level">${branches}</div>
    </div>
  `;

  document.querySelectorAll('#empOrgChart .org-node[data-id]').forEach(el=>{
    el.addEventListener('click',()=>openEmployeeDetail(el.dataset.id));
  });
}

/* @file 06-leave.js — Leave management page */
/* =========================================================
   LEAVE MANAGEMENT
========================================================= */

let leaveRequests = [
  { id:'lv1', emp:'layla', type:'Annual', start:addDays(realToday,5), days:2, status:'pending' },
  { id:'lv2', emp:'farah', type:'Sick', start:addDays(realToday,-2), days:1, status:'approved' },
  { id:'lv3', emp:'rana', type:'Annual', start:addDays(realToday,12), days:4, status:'pending' },
  { id:'lv4', emp:'khalid', type:'Unpaid', start:addDays(realToday,20), days:3, status:'pending' },
  { id:'lv5', emp:'dana', type:'Annual', start:addDays(realToday,-10), days:2, status:'rejected' },
  { id:'lv6', emp:'tariq', type:'Sick', start:addDays(realToday,1), days:1, status:'approved' }
];

let leaveFilter = 'all';

function renderLeave(){
  window.__schedReady=true; renderSchedule();
  const pending = leaveRequests.filter(r=>r.status==='pending').length;
  const approved = leaveRequests.filter(r=>r.status==='approved').length;
  const rejected = leaveRequests.filter(r=>r.status==='rejected').length;
  const isActive = s => leaveFilter===s ? ' active' : '';
  document.getElementById('leaveStatRow').innerHTML = `
    <div class="leave-stat-card${isActive('pending')}" data-filter="pending"><div class="leave-stat-num">${pending}</div><div class="leave-stat-label">Pending</div></div>
    <div class="leave-stat-card${isActive('approved')}" data-filter="approved"><div class="leave-stat-num">${approved}</div><div class="leave-stat-label">Approved</div></div>
    <div class="leave-stat-card${isActive('rejected')}" data-filter="rejected"><div class="leave-stat-num">${rejected}</div><div class="leave-stat-label">Rejected</div></div>
  `;
  document.querySelectorAll('.leave-stat-card').forEach(el=>{
    el.addEventListener('click', ()=>{
      leaveFilter = leaveFilter===el.dataset.filter ? 'all' : el.dataset.filter;
      renderLeave();
    });
  });

  const filtered = leaveFilter==='all' ? leaveRequests : leaveRequests.filter(r=>r.status===leaveFilter);
  const sorted = [...filtered].sort((a,b)=> (a.status==='pending'?0:1) - (b.status==='pending'?0:1) || a.start-b.start);
  if(sorted.length===0){ document.getElementById('leaveList').innerHTML = '<div class="action-empty">No requests here.</div>'; return; }
  document.getElementById('leaveList').innerHTML = sorted.map(r=>{
    const e = employees.find(x=>x.id===r.emp);
    if(!e) return '';
    const end = addDays(r.start, r.days-1);
    return `<div class="leave-row" data-id="${r.id}">
      <div class="leave-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div class="leave-body">
        <div class="leave-name">${escHtml(e.name)}</div>
        <div class="leave-meta">${r.start.toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${end.toLocaleDateString('en-US',{month:'short',day:'numeric'})} · ${r.days} day${r.days>1?'s':''}</div>
      </div>
      <span class="leave-type-pill">${r.type}</span>
      ${r.status==='pending'
        ? `<div class="leave-actions"><button class="approve" data-act="approve" data-id="${r.id}">Approve</button><button class="reject" data-act="reject" data-id="${r.id}">Reject</button></div>`
        : `<span class="leave-status-pill ${r.status}">${r.status}</span>`
      }
    </div>`;
  }).join('');

  document.querySelectorAll('#leaveList button[data-act]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const r = leaveRequests.find(x=>x.id===btn.dataset.id);
      if(!r) return;
      r.status = btn.dataset.act==='approve' ? 'approved' : 'rejected';
      const e = employees.find(x=>x.id===r.emp);
      window.showUrgentToast(`${e.name}'s leave request ${r.status}`);
      renderLeave();
    });
  });
}
renderLeave();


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

/* @file 09-people-carousel.js — Home: "People behind the progress" carousel (top performers) */
/* =========================================================
   PEOPLE BEHIND THE PROGRESS — carousel (top performers)
========================================================= */
let ppPage=0, ppTimer=null, ppHover=false;

// STABLE HOME TEAM PORTRAITS — keep these source images unchanged when updating other pages.
const ppPortraits = [
  'assets/23e4785501.webp',
  'assets/1f11a802d0.webp',
  'assets/7572df0c5c.webp'
];
function ppPortrait(index, fallback, className='pp-portrait') {
  return index >= 0 && index < ppPortraits.length
    ? `<img class="${className}" src="${ppPortraits[index]}" alt="3D team portrait" loading="lazy">`
    : fallback;
}
function ppPortraitFor(e, fallback, className='pp-portrait') {
  return VERDANT_3D_PHOTOS[e.id]
    ? `<img class="${className}" src="${VERDANT_3D_PHOTOS[e.id]}" alt="${escHtml(e.name)}" loading="lazy">`
    : fallback;
}
function ppRender(dir){
  const stage=document.getElementById('ppStage'); if(!stage) return;
  const models=employees.map(perfModel).sort((a,b)=>b.score-a.score);
  const pages=Math.max(1,Math.ceil(models.length/4));
  if(ppPage>=pages) ppPage=0;
  const group=models.slice(ppPage*4, ppPage*4+4);
  if(!group.length){ stage.innerHTML='<div class="hc-empty">No team members yet.</div>'; document.getElementById('ppDots').innerHTML=''; return; }
  const [f,...rest]=group;
  const areas=[['Attendance',f.attendance],['Task completion',f.tasks],['Work quality',f.quality],['Teamwork',f.teamwork]];
  const best=areas.slice().sort((x,y)=>y[1]-x[1])[0];
  const rank=ppPage*4+1;
  const badge = rank===1 ? 'Top Performer' : `Rank #${rank} · ${f.band.label}`;
  const trend = f.delta===0 ? '' : ` · ${f.delta>0?'▲':'▼'} ${Math.abs(f.delta)} vs last quarter`;
  const tag = m => m.projects.length ? '# '+m.projects[0].name+(m.projects.length>1?` +${m.projects.length-1}`:'') : '# No project yet';

  stage.innerHTML = `<div class="pp-page ${dir?(dir==='prev'?'in-prev':'in-next'):''}">
    <button class="pp-feature" type="button" data-id="${f.e.id}" aria-label="${escHtml(f.e.name)} — view performance details">
      <span class="pp-photo">${ppPortraitFor(f.e, avatarVisual(f.e))}<i class="pp-medal">${rank===1?'🏆':'⭐'}</i></span>
      <span class="pp-fbody">
        <span class="pp-fname">${escHtml(f.e.name)}</span>
        <span class="pp-frole">${escHtml(f.e.role)}</span>
        <span class="pp-badge">${badge} · ${f.score}</span>
        <span class="pp-quote">Strongest area: ${best[0]} ${best[1]}%${trend}</span>
      </span>
      <span class="pp-learn">Learn more ›</span>
    </button>
    <div class="pp-side">
      ${rest.map((m,i)=>`<button class="pp-person" type="button" data-id="${m.e.id}" aria-label="${escHtml(m.e.name)} — view performance details">
        <span class="pp-av" style="--c:${m.e.color};--ring:${m.band.c}">${ppPortraitFor(m.e, escHtml(initials(m.e.name)))}<b class="pp-score">${m.score}</b></span>
        <span class="pp-name">${escHtml(m.e.name)}</span>
        <span class="pp-role">${escHtml(m.e.role)}</span>
        <span class="pp-tag">${escHtml(tag(m))}</span>
      </button>`).join('')}
    </div>
  </div>`;

  const dots=document.getElementById('ppDots');
  dots.innerHTML = pages>1 ? Array.from({length:pages},(_,i)=>`<button class="pp-dot${i===ppPage?' active':''}" type="button" data-p="${i}" aria-label="Show people ${i*4+1}–${Math.min(models.length,i*4+4)}"${i===ppPage?' aria-current="true"':''}></button>`).join('') : '';
  document.querySelectorAll('#ppPrev,#ppNext').forEach(b=>b.style.display = pages>1?'':'none');
}
function ppGo(n,dir){
  const pages=Math.max(1,Math.ceil(employees.length/4));
  ppPage=((n%pages)+pages)%pages;
  ppRender(dir||'next'); ppStart();
}
function ppStart(){
  clearInterval(ppTimer);
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ppTimer=setInterval(()=>{ if(!document.hidden && !ppHover) ppGo(ppPage+1,'next'); }, 9000);
}
(function setupPeopleCarousel(){
  const card=document.getElementById('ppCard'); if(!card) return;
  document.getElementById('ppPrev').addEventListener('click',()=>ppGo(ppPage-1,'prev'));
  document.getElementById('ppNext').addEventListener('click',()=>ppGo(ppPage+1,'next'));
  document.getElementById('ppDots').addEventListener('click',e=>{
    const d=e.target.closest('[data-p]'); if(!d) return;
    const n=+d.dataset.p; ppGo(n, n<ppPage?'prev':'next');
  });
  const stage=document.getElementById('ppStage');
  let sx=null, moved=false;
  stage.addEventListener('pointerdown',e=>{ sx=e.clientX; moved=false; });
  stage.addEventListener('pointerup',e=>{
    if(sx===null) return; const dx=e.clientX-sx; sx=null;
    if(Math.abs(dx)>50){ moved=true; ppGo(ppPage+(dx<0?1:-1), dx<0?'next':'prev'); }
  });
  stage.addEventListener('click',e=>{
    if(moved){ moved=false; return; }
    const b=e.target.closest('[data-id]'); if(b) perfOpenDetail(b.dataset.id);
  });
  card.addEventListener('mouseenter',()=>{ ppHover=true; });
  card.addEventListener('mouseleave',()=>{ ppHover=false; });
  card.addEventListener('focusin',()=>{ ppHover=true; });
  card.addEventListener('focusout',()=>{ ppHover=false; });
  ppRender(); ppStart(); window.__ppReady=true;
})();



/* @file 10-focus-mode.js — Home: focus mode and break cycles */
/* =========================================================
   FOCUS MODE — configurable focus and break cycles
========================================================= */
const FOCUS_SETTINGS_KEY = 'verdantFocusSettingsV1';
const focusDefaults = {hours:8, breakMinutes:5, sound:'on', notification:'on'};
function readFocusSettings(){
  try { return {...focusDefaults, ...(JSON.parse(localStorage.getItem(FOCUS_SETTINGS_KEY)||'{}'))}; }
  catch(e){ return {...focusDefaults}; }
}
let focusSettings = readFocusSettings();
let focusMode = 'focus';
let focusTotal = Math.round(Number(focusSettings.hours)*3600);
let focusSecondsLeft = focusTotal;
let focusTimer = null;
let focusRunning = false;
const FOCUS_RING_CIRC = 289;
/* Focus Mode details window (work hours, breaks, overtime) */
(function(){
  var KEY='pulseFocusLogV1';
  var log={};
  try{ log=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ log={}; }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(log)); }catch(e){} }
  function entry(k){ return log[k]||(log[k]={w:0,b:0,n:0}); }
  var prevMode=focusMode;
  setInterval(function(){
    var changed=false, e=null;
    if(focusMode==='break'&&prevMode!=='break'){ e=entry(dateKey(new Date())); e.n++; changed=true; }
    prevMode=focusMode;
    if(focusRunning){ e=e||entry(dateKey(new Date())); if(focusMode==='focus') e.w++; else e.b++; changed=true; }
    if(changed) save();
  },1000);

  function fmt(sec){
    sec=Math.max(0,Math.round(sec));
    var h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60);
    return h?(h+'h '+String(m).padStart(2,'0')+'m'):(m+'m');
  }
  function who(){ var u=''; try{ u=(localStorage.getItem('pules.currentUser')||'').toLowerCase(); }catch(e){} return u; }
  function matched(){ var u=who(); return employees.find(function(x){ return (x.email||'').toLowerCase()===u; }); }
  function me(){
    var m=matched(); if(m) return m;
    var b=employees[0];
    return {id:'me:'+who(), shiftStart:b.shiftStart, shiftEnd:b.shiftEnd};
  }
  var sample={};
  function day(k,isToday,emp){
    var L=log[k]||{w:0,b:0,n:0}, target=Math.round(Number(focusSettings.hours)*3600);
    if(L.w>0||isToday) return {w:L.w,b:L.b,n:L.n,o:Math.max(0,L.w-target)};
    if(dayState(parseKey(k)).type!=='workday') return {w:0,b:0,n:0,o:0};
    var nodes=generateDayEvents(emp,k);
    if(!nodes.length) return {w:0,b:0,n:0,o:0};
    var bs=nodes.find(function(n){return n.label==='Break started';});
    var be=nodes.find(function(n){return n.label==='Break ended';});
    var co=nodes.find(function(n){return n.type==='checkout';});
    var ot=nodes.find(function(n){return n.type==='overtime';});
    sample[k]=1;
    var o=co?Math.max(0,co.time-(ot?ot.time:emp.shiftEnd)):0;
    return {w:Math.round(hoursWorkedForDay(emp,k)*3600), b:(bs&&be)?(be.time-bs.time)*60:0, n:bs?1:0, o:o*60};
  }
  function total(from,to){
    var t={w:0,b:0,n:0,o:0}, emp=me(), tk=dateKey(new Date());
    for(var d=new Date(from); d<=to; d=addDays(d,1)){
      var k=dateKey(d), r=day(k,k===tk,emp);
      t.w+=r.w; t.b+=r.b; t.n+=r.n; t.o+=r.o;
    }
    return t;
  }
  function row(a,b){
    return '<div class="hc-row" style="cursor:default"><div class="hc-main"><strong>'+a+'</strong></div><span class="hc-pct">'+b+'</span></div>';
  }
  function bar(label,sec,max){
    var p=max?Math.min(100,Math.round(sec/max*100)):0;
    return '<div style="display:flex;align-items:center;gap:10px;margin:7px 0"><span style="width:34px;font-size:12px;opacity:.75">'+label+'</span>'
      +'<div style="flex:1;height:9px;border-radius:6px;background:rgba(120,120,100,.16);overflow:hidden"><i style="display:block;height:100%;width:'+p+'%;border-radius:6px;background:linear-gradient(90deg,#8aa06f,#5f7a4d)"></i></div>'
      +'<span style="width:64px;text-align:right;font-size:12px;font-variant-numeric:tabular-nums">'+(sec?fmt(sec):'-')+'</span></div>';
  }
  function openDetails(){
    if(typeof window.__hcDialog!=='function') return;
    var now=new Date(), tk=dateKey(now), emp=me(), target=Math.round(Number(focusSettings.hours)*3600);
    sample={};
    var wk=addDays(now,-now.getDay());
    var P=[
      ['Today',total(now,now)],
      ['This week',total(wk,now)],
      ['This month',total(new Date(now.getFullYear(),now.getMonth(),1),now)]
    ];
    var html='<div class="hc-hero"><div class="hc-big">'+fmt(P[0][1].w)+'<small>worked today · target '+fmt(target)+(focusRunning&&focusMode==='focus'?' · timer running':'')+'</small></div></div>';
    P.forEach(function(p){
      var t=p[1];
      html+='<div class="hc-sec">'+p[0]+'</div>'
        +row('Work hours',fmt(t.w))
        +row('Breaks taken',t.n+(t.b?' · '+fmt(t.b):''))
        +row('Overtime',fmt(t.o));
    });
    var days=[], mx=target;
    for(var i=0;i<5;i++){
      var d=addDays(wk,i), k=dateKey(d), r=(d>now&&k!==tk)?{w:0}:day(k,k===tk,emp);
      days.push([d.toLocaleDateString('en-US',{weekday:'short'}),r.w]); if(r.w>mx) mx=r.w;
    }
    html+='<div class="hc-sec">This week by day</div>';
    days.forEach(function(x){ html+=bar(x[0],x[1],mx); });
    var n=Object.keys(sample).length;
    html+='<div class="hc-empty">Today comes from your Focus Mode timer. '
      +(n?(matched()?'Earlier days come from your attendance record.':'Earlier days ('+n+' this month) are sample attendance until your own Focus sessions build up.'):'Your own Focus sessions are counted here as you use the timer.')
      +' Overtime is time worked beyond the daily target or past shift end.</div>';
    window.__hcDialog('Focus Mode details',now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),html);
  }
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#focusDetailsBtn'):null;
    if(!t) return;
    e.stopPropagation(); e.preventDefault();
    try{ openDetails(); }catch(err){ console.error('Focus details failed',err); }
  },true);
})();

function formatMMSS(s){
  const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60;
  return h>0 ? String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0') : String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0');
}
function formatFocusHours(seconds){ return (Math.max(0,seconds)/3600).toFixed(2); }
function formatFocusClock(seconds){ const t=Math.max(0,Math.round(seconds)), h=Math.floor(t/3600), m=Math.floor((t%3600)/60), sec=t%60; return String(h).padStart(2,'0')+'.'+String(m).padStart(2,'0'); }
function focusTimerLabel(seconds,mode){ return mode==='focus' ? formatFocusClock(seconds) : formatMMSS(seconds); }
function renderFocusClock(){ const el=document.getElementById('focusClock'); if(el) el.textContent=realToday.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}); }
renderFocusClock();
function updateFocusDisplay(){
  const count=document.getElementById('focusCountdown'); if(count){ count.textContent=focusTimerLabel(focusSecondsLeft,focusMode); if(focusMode==='focus') count.style.setProperty('font-size','40px','important'); else count.style.removeProperty('font-size'); }
  const sub=document.querySelector('.focus-ring-sub'); if(sub) sub.textContent='/ '+focusTimerLabel(focusTotal,focusMode);
  const progress=Math.max(0,Math.min(1,1-focusSecondsLeft/focusTotal));
  const arc=document.getElementById('focusRingProgress'); if(arc) arc.style.strokeDashoffset=FOCUS_RING_CIRC*(1-progress);
  const dot=document.getElementById('focusRingDot'); if(dot) dot.setAttribute('transform',`rotate(${progress*360} 55 55)`);
  const btn=document.getElementById('focusStartBtn'); if(btn) btn.textContent=focusRunning?'⏸ Pause':'▶ Start';
  const title=document.querySelector('.focus-card .card-eyebrow'); if(title) title.innerHTML='<span class="focus-icon" aria-hidden="true">🌸</span> '+(focusMode==='focus'?'Focus Mode':'Break Time');
  const breakLink=document.getElementById('focusBreakLink'); if(breakLink) breakLink.textContent=focusMode==='focus'?'＋  Take a break':'↻  Back to focus';
}
function focusBeep(){
  if(focusSettings.sound!=='on') return;
  try { const C=window.AudioContext||window.webkitAudioContext; if(!C) return; const ctx=new C(); [0,0.22,0.44].forEach((delay,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=i===1?880:660;gain.gain.setValueAtTime(.0001,ctx.currentTime+delay);gain.gain.exponentialRampToValueAtTime(.16,ctx.currentTime+delay+.02);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+delay+.18);osc.connect(gain);gain.connect(ctx.destination);osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+.2);}); setTimeout(()=>ctx.close(),1200); } catch(e){}
}
function focusAlert(title,message){
  if(typeof window.showUrgentToast==='function') window.showUrgentToast(message);
  focusBeep();
  if(focusSettings.notification==='on' && 'Notification' in window){
    if(Notification.permission==='granted') new Notification(title,{body:message,icon:'🌸'});
    else if(Notification.permission==='default') Notification.requestPermission().then(permission=>{if(permission==='granted') new Notification(title,{body:message});}).catch(()=>{});
  }
}
function beginFocusMode(mode){
  clearInterval(focusTimer); focusRunning=false; focusMode=mode;
  focusTotal=mode==='focus'?Math.max(60,Math.round(Number(focusSettings.hours)*3600)):Math.max(60,Math.round(Number(focusSettings.breakMinutes)*60));
  focusSecondsLeft=focusTotal; updateFocusDisplay();
}
function finishFocusCycle(){
  clearInterval(focusTimer); focusRunning=false;
  if(focusMode==='focus'){ focusAlert('Focus session complete','🌸 Focus session complete! Time for your break.'); beginFocusMode('break'); }
  else { focusAlert('Break finished','✨ Break finished! You are ready to focus again.'); beginFocusMode('focus'); }
}
function tickFocus(){ if(focusSecondsLeft<=1){focusSecondsLeft=0;updateFocusDisplay();finishFocusCycle();return;} focusSecondsLeft--;updateFocusDisplay(); }
document.getElementById('focusStartBtn').addEventListener('click',()=>{
  if(focusRunning){clearInterval(focusTimer);focusTimer=null;focusRunning=false;updateFocusDisplay();}
  else {focusRunning=true;updateFocusDisplay();focusTimer=setInterval(tickFocus,1000);}
});
document.getElementById('focusBreakLink').addEventListener('click',()=>{
  if(focusMode==='focus'){beginFocusMode('break');if(typeof window.showUrgentToast==='function') window.showUrgentToast('Break mode started. Take a moment to recharge.');}
  else {beginFocusMode('focus');if(typeof window.showUrgentToast==='function') window.showUrgentToast('Back to focus. You’ve got this!');}
});
function loadFocusSettingsIntoForm(){
  const h=document.getElementById('setting-focus-hours'),b=document.getElementById('setting-break-minutes'),s=document.getElementById('setting-focus-sound'),n=document.getElementById('setting-focus-notification');
  if(h)h.value=Number(focusSettings.hours).toFixed(2);if(b)b.value=focusSettings.breakMinutes;if(s)s.value=focusSettings.sound;if(n)n.value=focusSettings.notification;
}
loadFocusSettingsIntoForm();
document.getElementById('save-focus-settings').addEventListener('click',()=>{
  const hours=Number(document.getElementById('setting-focus-hours').value),breakMinutes=Number(document.getElementById('setting-break-minutes').value);
  const status=document.getElementById('focus-settings-status');
  if(!Number.isFinite(hours)||hours<0.1||hours>24||!Number.isInteger(breakMinutes)||breakMinutes<1||breakMinutes>180){status.textContent='Enter focus hours between 0.1 and 24, and break minutes between 1 and 180.';return;}
  focusSettings={hours,breakMinutes,sound:document.getElementById('setting-focus-sound').value,notification:document.getElementById('setting-focus-notification').value};
  try{localStorage.setItem(FOCUS_SETTINGS_KEY,JSON.stringify(focusSettings));}catch(e){status.textContent='Could not save settings in this browser.';return;}
  beginFocusMode('focus');status.textContent='Focus settings saved successfully.';
  if(focusSettings.notification==='on' && 'Notification' in window && Notification.permission==='default') Notification.requestPermission().catch(()=>{});
});
document.getElementById('test-focus-alert').addEventListener('click',()=>focusAlert('Focus Mode test','🌸 Your Focus Mode alerts are working.'));
updateFocusDisplay();


/* @file 11-productivity-score.js — Home: productivity score card */
/* =========================================================
   PRODUCTIVITY SCORE
========================================================= */

function renderAttendanceOverview(){
  let onTime=0, late=0, absent=0;
  employees.forEach(emp=>{
    const record=getTodayScenario(emp);
    if(record.checkIn==null) absent++;
    else if(record.late) late++;
    else onTime++;
  });
  const total=employees.length;
  const present=onTime+late;
  const percentage=total ? Math.round(present/total*100) : 0;
  const todayProgressPercentage=65;
  const progressRing=document.getElementById('todayProgressRing');
  if(progressRing){ progressRing.style.setProperty('--pct', todayProgressPercentage); progressRing.dataset.pct=todayProgressPercentage; document.getElementById('todayProgressValue').textContent=todayProgressPercentage+'%'; }
  const arc=document.getElementById('attendanceOverviewArc');
  if(!arc) return;
  document.getElementById('attendanceOverviewPct').textContent='94%';
  document.getElementById('attendanceTotal').textContent='+4%';
  document.getElementById('attendancePresent').textContent='';
  document.getElementById('attendanceAbsent').textContent='';
  document.getElementById('attendanceLate').textContent='';
  arc.style.strokeDashoffset=283*(1-94/100);
}
renderAttendanceOverview();



function projectGalleryHTML(p){
  const sc = PROJ_STATUS_COLOR[p.status];
  const icon = projectIconMarkup(p);
  return `<div class="gallery-project-card" data-id="${p.id}">
    <div class="gallery-project-visual" style="background:linear-gradient(135deg, ${sc.c}18, ${sc.c}55)">${icon}</div>
    <div class="gallery-project-info"><strong>${escHtml(p.name)}</strong><span class="gallery-status" style="background:${sc.bg};color:${sc.c}">${p.status}</span><small>Deadline: ${p.deadline}</small></div>
  </div>`;
}

function renderProjStats(){
  const total=projects.length;
  const active=projects.filter(p=>p.status==='In Progress'||p.status==='Needs Review').length;
  const risk=projects.filter(projAtRisk).length;
  const avg=total?Math.round(projects.reduce((n,p)=>n+p.progress,0)/total):0;
  const tile=(l,v,sub)=>`<div class="pf-stat"><small>${l}</small><b>${v}</b><em>${sub}</em></div>`;
  document.getElementById('projStats').innerHTML =
    tile('Total projects',total,projects.filter(p=>p.status==='Completed').length+' completed')+
    tile('Active',active,'in progress or in review')+
    tile('At risk',risk,risk?'need attention':'all on track')+
    tile('Average progress',avg+'%','across all projects');
}
function renderProjFilters(){
  document.querySelectorAll('#projStatusChips .pf-chip-btn').forEach(b=>{
    const st=b.dataset.s, n=st==='all'?projects.length:projects.filter(p=>p.status===st).length;
    b.classList.toggle('active', projFilter.status===st);
    b.innerHTML = (b.dataset.label||(b.dataset.label=b.textContent.replace(/\d+$/,'').trim())) + `<b>${n}</b>`;
  });
  const sel=document.getElementById('projOwnerSel'), ids=[...new Set(projects.map(p=>{ const o=projOwner(p); return o&&o.id; }).filter(Boolean))];
  sel.innerHTML='<option value="">All owners</option>'+ids.map(id=>employees.find(e=>e.id===id)).sort((x,y)=>x.name.localeCompare(y.name)).map(e=>`<option value="${e.id}">${escHtml(e.name)}</option>`).join('');
  sel.value=projFilter.owner;
}
function renderProjects(){
  document.getElementById('projGallery').innerHTML = projects.slice(0,6).map(projectGalleryHTML).join('');
  document.getElementById('projGrid').innerHTML = projects.slice(0,6).map(projCardHTML).join('');
  const list=projFiltered();
  document.getElementById('projGridFull').innerHTML = list.length ? list.map(projFullCardHTML).join('') : '<div class="nf-empty" style="grid-column:1/-1">No projects match these filters.</div>';
  renderProjStats(); renderProjFilters();
  document.querySelectorAll('.proj-card').forEach(el=>{
    el.addEventListener('click',()=>openProjectDetail(el.dataset.id));
  });
  document.querySelectorAll('.gallery-project-card').forEach(el=>{
    el.addEventListener('click',()=>openProjectDetail(el.dataset.id));
  });
}

function fillProjectDetail(p){
  const sc=PROJ_STATUS_COLOR[p.status], o=projOwner(p), dl=projDaysLeft(p), pr=p.priority||'Medium';
  const tasks=projTasks(p), doneN=tasks.filter(t=>t.done).length;
  document.getElementById('pdName').textContent = p.name;
  document.getElementById('pdClient').textContent = p.client+' · Due '+p.deadline;
  const statusEl=document.getElementById('pdStatus'); statusEl.textContent=p.status; statusEl.style.background=sc.bg; statusEl.style.color=sc.c;
  const prEl=document.getElementById('pdPriority'); prEl.textContent=pr+' priority'; prEl.className='pf-prio inline '+pr.toLowerCase();
  const bar=document.getElementById('pdBar'); bar.style.width=p.progress+'%'; bar.style.background=sc.c;
  document.getElementById('pdFoot').innerHTML = `<span>${p.progress}% complete · ${doneN}/${tasks.length} tasks</span><span class="${p.hasIssue?'proj-issue':''}">${p.hasIssue?'⚠ At risk — ':''}Deadline ${escHtml(p.deadline)}</span>`;

  const risk=document.getElementById('pdRisk'), overdue = p.status!=='Completed' && dl!=null && dl<0;
  if(p.status!=='Completed' && (p.hasIssue||overdue)){
    risk.hidden=false;
    risk.textContent = overdue ? `⚠ ${-dl} day${-dl===1?'':'s'} past the deadline${p.hasIssue?' and flagged as at risk':' — a new deadline is needed'}.` : '⚠ Flagged as at risk — needs attention from the project owner.';
  } else risk.hidden=true;

  document.getElementById('pdOwner').innerHTML = o ? `<div class="pd-owner">
      <span class="pf-av xl" style="background:${o.color}">${escHtml(initials(o.name))}</span>
      <div><small>Taken by</small><b>${escHtml(o.name)}</b><em>${escHtml(o.role)} · ${escHtml(o.dept)} · ${escHtml(o.company)}</em></div>
      <button class="ac-btn" type="button" data-prof="${o.id}" style="margin-left:auto;">View profile →</button>
    </div>` : `<div class="pd-owner"><span class="pf-av xl" style="background:#a7a09a">?</span><div><small>Taken by</small><b>${escHtml(p.ownerName||'Not assigned')}</b><em>No matching employee in the directory</em></div></div>`;
  const prof=document.querySelector('#pdOwner [data-prof]'); if(prof) prof.addEventListener('click',()=>window.openEmployeeDetail(prof.dataset.prof));

  const st=projStart(p), fmt=d=>d?d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—';
  const left = p.status==='Completed' ? 'Delivered' : dl==null ? '—' : dl<0 ? `${-dl} days overdue` : `${dl} days left`;
  const fact=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`;
  document.getElementById('pdFacts').innerHTML =
    fact('Client',escHtml(p.client))+fact('Priority',pr)+fact('Start (est.)',fmt(st))+fact('Deadline',escHtml(p.deadline))+
    fact('Time left',left)+fact('Budget',projBudget(p))+fact('Tasks done',`${doneN} of ${tasks.length}`)+fact('Team size',(p.team||[]).length||'—');

  document.getElementById('pdDesc').textContent = p.desc || 'No description yet.';

  document.getElementById('pdTaskCount').textContent = `${doneN}/${tasks.length}`;
  document.getElementById('pdTasks').innerHTML = tasks.length ? tasks.map((t,i)=>`<div class="pd-task ${t.done?'done':''}" data-i="${i}"><span class="pd-check">${t.done?'✓':''}</span><span class="t">${escHtml(t.t)}</span></div>`).join('') : '<div class="pd-empty">No tasks yet — add subtasks when creating the project.</div>';
  document.querySelectorAll('#pdTasks .pd-task').forEach(el=>el.addEventListener('click',()=>{
    projToggleTask(p,Number(el.dataset.i)); fillProjectDetail(p); renderProjects();
  }));

  document.getElementById('pdActivity').innerHTML = projActivity(p).map(a=>`<div class="pd-act">
      <span class="pf-av" style="background:${a.who?a.who.color:'#a7a09a'};margin-left:0">${escHtml(a.who?initials(a.who.name):'?')}</span>
      <div><b>${escHtml(a.who?a.who.name:'Someone')}</b> ${escHtml(a.text)}<small>${a.d<=1?'Yesterday':a.d+' days ago'}</small></div>
    </div>`).join('');

  const team=(p.team||[]).map(id=>employees.find(e=>e.id===id)).filter(Boolean);
  document.getElementById('pdTeam').innerHTML = team.length ? team.map(e=>`<div class="pd-member" data-id="${e.id}" style="display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:5px 12px 5px 5px;cursor:pointer;">
      <div class="pd-avatar" style="background:${e.color};margin-left:0;">${escHtml(initials(e.name))}</div>
      <div><div style="font:600 12px Inter,sans-serif;color:var(--ink);">${escHtml(e.name)}${o&&o.id===e.id?' <span class="pf-chip ok" style="margin-left:4px">Owner</span>':''}</div><div style="font:500 10.5px Inter,sans-serif;color:var(--muted);">${escHtml(e.role)}</div></div>
    </div>`).join('') : '<div class="pd-empty">No team members assigned yet.</div>';
  document.querySelectorAll('#pdTeam .pd-member').forEach(el=>el.addEventListener('click',()=>window.openEmployeeDetail(el.dataset.id)));
}


function projectDateInputValue(value){
  const d=new Date(value);
  if(Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function projectDateLabel(value){
  if(!value) return '';
  const d=new Date(value+'T12:00:00');
  return Number.isNaN(d.getTime())?value:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
}
function openProjectEdit(id){
  const p=projects.find(x=>x.id===id); if(!p) return;
  const overlay=document.createElement('div');
  overlay.className='project-edit-overlay';
  const teamOptions=employees.map(e=>`<label class="project-team-option"><input type="checkbox" value="${e.id}" ${(p.team||[]).includes(e.id)?'checked':''}><span><b>${escHtml(e.name)}</b><small>${escHtml(e.dept)} · ${escHtml(e.role)}</small></span></label>`).join('');
  const ownerOptions=employees.map(e=>`<option value="${e.id}" ${p.owner===e.id?'selected':''}>${escHtml(e.name)}</option>`).join('');
  overlay.innerHTML=`<section class="project-edit-modal" role="dialog" aria-modal="true" aria-labelledby="projectEditTitle">
    <header><div><span class="project-edit-kicker">PROJECT WORKSPACE</span><h2 id="projectEditTitle">Edit project</h2><p>Update project details, ownership and team.</p></div><button type="button" class="project-edit-close" aria-label="Close">×</button></header>
    <form id="projectEditForm">
      <div class="project-edit-grid">
        <label>Project name<input name="name" required value="${escHtml(p.name)}"></label>
        <label>Client / Department<input name="client" value="${escHtml(p.client||'')}"></label>
        <label>Deadline<input name="deadline" type="date" value="${projectDateInputValue(p.deadline)}" required></label>
        <label>Project status<select name="status">${['Planning','In Progress','Needs Review','Completed'].map(v=>`<option ${p.status===v?'selected':''}>${v}</option>`).join('')}</select></label>
        <label>Project owner<select name="owner"><option value="">Unassigned</option>${ownerOptions}</select></label>
        <label>Priority<select name="priority">${['Low','Medium','High','Critical'].map(v=>`<option ${((p.priority||'Medium')===v)?'selected':''}>${v}</option>`).join('')}</select></label>
        <label>Progress (%)<input name="progress" type="number" min="0" max="100" value="${Number(p.progress)||0}"></label>
        <label>Budget<input name="budget" type="number" min="0" step="0.01" value="${p.budget??''}" placeholder="Optional"></label>
      </div>
      <label class="project-edit-description">Description<textarea name="desc" rows="3">${escHtml(p.desc||'')}</textarea></label>
      <div class="project-team-heading"><b>Project team</b><span>Select all team members assigned to this project</span></div>
      <div class="project-team-picker">${teamOptions}</div>
      <footer><button type="button" class="project-edit-cancel">Cancel</button><button type="submit" class="project-edit-save">Save changes</button></footer>
    </form>
  </section>`;
  document.body.appendChild(overlay);
  const close=()=>overlay.remove();
  overlay.querySelector('.project-edit-close').addEventListener('click',close);
  overlay.querySelector('.project-edit-cancel').addEventListener('click',close);
  overlay.addEventListener('click',e=>{if(e.target===overlay) close();});
  overlay.querySelector('#projectEditForm').addEventListener('submit',e=>{
    e.preventDefault();
    const f=new FormData(e.currentTarget);
    const selected=[...overlay.querySelectorAll('.project-team-option input:checked')].map(x=>x.value);
    const deadline=String(f.get('deadline')||'');
    p.name=String(f.get('name')||'').trim();
    p.client=String(f.get('client')||'').trim();
    p.deadline=projectDateLabel(deadline);
    p.status=String(f.get('status'));
    p.owner=String(f.get('owner')||'')||null;
    p.priority=String(f.get('priority'));
    p.progress=Math.max(0,Math.min(100,Number(f.get('progress'))||0));
    p.budget=f.get('budget')===''?null:Number(f.get('budget'));
    p.desc=String(f.get('desc')||'').trim();
    p.team=selected;
    if(p.progress===100) p.status='Completed';
    renderProjects();
    fillProjectDetail(p);
    close();
    if(window.showUrgentToast) window.showUrgentToast('Project updated successfully');
  });
}

function openProjectDetail(id){
  const p = projects.find(x=>x.id===id);
  if(!p) return;
  fillProjectDetail(p);
  goToPage('project-details');
}
document.getElementById('pdEditBtn').addEventListener('click',()=>{
  const name=document.getElementById('pdName').textContent;
  const p=projects.find(x=>x.name===name);
  if(p) openProjectEdit(p.id);
});

(function setupProjectFilters(){
  document.getElementById('projSearch').addEventListener('input',e=>{ projFilter.q=e.target.value.trim().toLowerCase(); renderProjects(); });
  document.getElementById('projStatusChips').addEventListener('click',e=>{ const b=e.target.closest('[data-s]'); if(!b) return; projFilter.status=b.dataset.s; renderProjects(); });
  document.getElementById('projOwnerSel').addEventListener('change',e=>{ projFilter.owner=e.target.value; renderProjects(); });
})();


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



/* @file 15-home-roster-and-boot.js — Home: attendance roster, today, render everything, init */
/* =========================================================
   ATTENDANCE ROSTER
========================================================= */

let rosterFilter=null;
let rosterSearchQuery='';

document.getElementById('rosterSearch').addEventListener('input', (e)=>{
  rosterSearchQuery = e.target.value.trim().toLowerCase();
  renderRoster();
});

function computeRosterStatus(){
  return employees.map(e=>{
    const s=getTodayScenario(e);
    let status, label;
    if(s.checkIn==null){ status='absent'; label='Absent'; }
    else if(s.late){ status='late'; label='Late — checked in '+fmtTime(s.checkIn); }
    else{ status='present'; label='On time — checked in '+fmtTime(s.checkIn); }
    return Object.assign({}, e, { status, label });
  });
}

function renderRoster(){
  if(window.__renderWorkforce) window.__renderWorkforce();
  const data = computeRosterStatus();
  const counts={ present:0, late:0, absent:0 };
  data.forEach(d=>{ counts[d.status]++; });

  document.getElementById('rosterDate').textContent = realToday.toLocaleDateString('en-US',{ weekday:'long', month:'short', day:'numeric' });

  const badge = document.getElementById('rosterBadge');
  if(counts.absent===0 && counts.late===0){
    badge.textContent='Full attendance'; badge.style.background='var(--emerald-bg)'; badge.style.color='var(--emerald)';
  } else if(counts.absent>0){
    badge.textContent=counts.absent+' absent'; badge.style.background='var(--rose-bg)'; badge.style.color='var(--rose)';
  } else {
    badge.textContent=counts.late+' late'; badge.style.background='var(--amber-bg)'; badge.style.color='var(--amber)';
  }

  const chipDefs=[
    { key:'present', label:counts.present+' Present', color:'var(--emerald)', bg:'var(--emerald-bg)' },
    { key:'late', label:counts.late+' Late', color:'var(--amber)', bg:'var(--amber-bg)' },
    { key:'absent', label:counts.absent+' Absent', color:'var(--rose)', bg:'var(--rose-bg)' }
  ];

  document.getElementById('rosterChips').innerHTML = chipDefs.map(c=>`
    <div class="roster-chip ${rosterFilter===c.key?'active':''}" data-status="${c.key}" style="background:${c.bg};color:${c.color}">
      <span class="dot"></span>${c.label}
    </div>
  `).join('');

  document.querySelectorAll('.roster-chip').forEach(el=>{
    el.addEventListener('click',()=>{
      const key=el.dataset.status;
      rosterFilter = rosterFilter===key ? null : key;
      renderRoster();
    });
  });

  const statusColor={ present:'var(--emerald)', late:'var(--amber)', absent:'var(--rose)' };
  let rows = rosterFilter ? data.filter(d=>d.status===rosterFilter) : data;
  if(rosterSearchQuery){ rows = rows.filter(d=>d.name.toLowerCase().includes(rosterSearchQuery)); }
  const list = document.getElementById('rosterList');

  if(rows.length===0){
    list.innerHTML = `<div class="flow-empty">No employees in this view.</div>`;
    return;
  }

  list.innerHTML = rows.map(e=>`
    <div class="roster-row ${e.id===selectedEmpId?'selected':''}" data-emp="${e.id}">
      <span class="roster-status-dot" style="background:${statusColor[e.status]}"></span>
      <div class="roster-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div class="roster-name">${escHtml(e.name)}</div>
    </div>
  `).join('');

  document.querySelectorAll('.roster-row').forEach(el=>{
    el.addEventListener('click',()=>{ selectedEmpId=el.dataset.emp; renderEmpStrip(); renderFlow(); renderRoster(); });
  });
}

document.getElementById('rosterScrollUp').addEventListener('click',()=>{
  document.getElementById('rosterList').scrollBy({ top:-96, behavior:'smooth' });
});
document.getElementById('rosterScrollDown').addEventListener('click',()=>{
  document.getElementById('rosterList').scrollBy({ top:96, behavior:'smooth' });
});


/* =========================================================
   TODAY
========================================================= */

function renderTodayChip(){
  document.getElementById('todayChip').textContent = realToday.toLocaleDateString('en-US',{ weekday:'long', month:'long', day:'numeric', year:'numeric' });
}


/* =========================================================
   RENDER EVERYTHING (Home)
========================================================= */

function renderAll(){
  document.getElementById('heroDate').textContent = realToday.toLocaleDateString('en-US',{weekday:'long', month:'short', day:'numeric', year:'numeric'});
  renderEmpStrip();
  renderFlow();
  renderRoster();
  renderActionCenter();
  renderActivityLog();
  renderTeamPulse();
  renderPulseSurvey();
  renderUpcomingEvents();
  renderProjects();
}


/* =========================================================
   INIT (Home)
========================================================= */

renderTodayChip();
renderAll();


/* @file 16-employees-page.js — Employees page: table, tabs, filters */
/* =========================================================
   EMPLOYEES MANAGEMENT PAGE
========================================================= */

const empStatusMeta = {
  active:    { label:'Active',     cls:'emp-status-active' },
  onleave:   { label:'On Leave',   cls:'emp-status-onleave' },
  warned:    { label:'Warned',     cls:'emp-status-warned' },
  suspended: { label:'Suspended',  cls:'emp-status-suspended' }
};

let empActiveTab='all';
let empSearchTerm='';
let empDeptFilter='all';

function isNewThisWeek(emp){
  if(!emp.joinedDate) return false;
  const diffDays = (realToday - emp.joinedDate) / 86400000;
  return diffDays >= 0 && diffDays <= 7;
}

function empTabCounts(){
  const counts = { all:employees.length, active:0, onleave:0, warned:0, suspended:0, new:0 };
  employees.forEach(e=>{
    counts[e.empStatus] = (counts[e.empStatus]||0)+1;
    if(isNewThisWeek(e)) counts.new++;
  });
  return counts;
}

function renderEmpTabs(){
  const counts = empTabCounts();
  const defs=[
    { key:'all', label:'All employees' },
    { key:'new', label:'New this week' },
    { key:'active', label:'Active' },
    { key:'onleave', label:'On Leave' },
    { key:'warned', label:'Warned' },
    { key:'suspended', label:'Suspended' }
  ];
  document.getElementById('empTabs').innerHTML = defs.map(d=>`
    <button class="emp-tab ${empActiveTab===d.key?'active':''}" data-tab="${d.key}">${d.label}<span class="count">(${counts[d.key]||0})</span></button>
  `).join('');

  document.querySelectorAll('.emp-tab').forEach(el=>{
    el.addEventListener('click',()=>{
      empActiveTab = el.dataset.tab;
      renderEmpTabs();
      renderEmpTable();
    });
  });
}

function populateEmpDeptFilter(){
  const sel = document.getElementById('empDeptFilter');
  const current = sel.value || empDeptFilter;
  const depts = [...new Set(employees.map(e=>e.dept))].sort();
  sel.innerHTML = `<option value="all">All departments</option>` + depts.map(d=>`<option value="${escHtml(d)}">${escHtml(d)}</option>`).join('');
  if(depts.includes(current)) sel.value = current;
}

function populateWizardCompanySelect(){
  const sel = document.getElementById('wz-company');
  const names = [...new Set(employees.map(e=>e.company).filter(Boolean))];
  sel.innerHTML = names.map(n=>`<option value="${escHtml(n)}">${escHtml(n)}</option>`).join('') + `<option value="Unassigned">Unassigned</option>`;
}

function renderEmpTable(){
  populateEmpDeptFilter();

  const term = empSearchTerm.trim().toLowerCase();
  const rows = employees.filter(e=>{
    if(empActiveTab==='new'){ if(!isNewThisWeek(e)) return false; }
    else if(empActiveTab!=='all' && e.empStatus!==empActiveTab) return false;
    if(empDeptFilter!=='all' && e.dept!==empDeptFilter) return false;
    if(term){
      const skillMatch = (e.certs||[]).some(c=>c.toLowerCase().includes(term));
      if(!(e.name.toLowerCase().includes(term) || e.empId.toLowerCase().includes(term) || skillMatch)) return false;
    }
    return true;
  });

  const body = document.getElementById('empTableBody');
  const grid = document.getElementById('empCardGrid');

  if(rows.length===0){
    body.innerHTML = `<tr class="emp-empty-row"><td colspan="8">No employees match this view.</td></tr>`;
    grid.innerHTML = `<div class="action-empty">No employees match this view.</div>`;
    return;
  }

  const statusDot={ active:'var(--emerald)', warned:'var(--amber)', suspended:'var(--rose)', onleave:'var(--cobalt)' };
  const statusText={ active:'Active', warned:'Warned', suspended:'Suspended', onleave:'On Leave' };
  grid.innerHTML = rows.map(e=>{
    const phone = '+962 7'+seeded(e.id+'ph',10000000,99999999);
    return `<div class="emp-card" data-id="${e.id}">
      <span class="emp-card-status" style="background:${statusDot[e.empStatus]||statusDot.active}"></span>
      <div class="emp-card-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
      <div class="emp-card-name">${escHtml(e.name)}</div>
      <div class="emp-card-role">${escHtml(e.role)}</div>
      <div class="emp-card-badges">
        <span class="emp-card-dept">${deptEmoji(e.dept)} ${escHtml(e.dept)}</span>
        <span class="emp-card-pill ${escHtml(e.empStatus)}">${statusText[e.empStatus]||'Active'}</span>
      </div>
      <div class="emp-card-contact"><span>✉</span>${escHtml(e.email)}</div>
      <div class="emp-card-contact"><span>☎</span>${escHtml(phone)}</div>
      ${e.certs && e.certs.length ? `<div class="emp-card-skills">${e.certs.slice(0,2).map(c=>`<span class="skill-tag">${c}</span>`).join('')}${e.certs.length>2?`<span class="skill-tag more">+${e.certs.length-2}</span>`:''}</div>` : ''}
      <div class="emp-card-foot">
        <div><span>Department</span><b>${deptEmoji(e.dept)} ${escHtml(e.dept)}</b></div>
        <div><span>Date of Joining</span><b>${escHtml(e.joined)}</b></div>
      </div>
    </div>`;
  }).join('');
  grid.querySelectorAll('.emp-card').forEach(el=>{
    el.addEventListener('click',()=>openEmployeeDetail(el.dataset.id));
  });

  body.innerHTML = rows.map(e=>{
    const meta = empStatusMeta[e.empStatus] || empStatusMeta.active;
    const warnBtn = e.empStatus==='suspended' ? '' : `<button class="emp-act-btn warn" data-act="warn" data-id="${e.id}">Warn</button>`;
    const suspendBtn = e.empStatus==='suspended'
      ? `<button class="emp-act-btn reactivate" data-act="reactivate" data-id="${e.id}">Reactivate</button>`
      : `<button class="emp-act-btn suspend" data-act="suspend" data-id="${e.id}">Suspend</button>`;

    return `<tr>
      <td>
        <div class="emp-row-user">
          <div class="emp-row-avatar" style="background:${e.color}">${avatarVisual(e)}</div>
          <div>
            <div class="emp-row-name">${escHtml(e.name)}</div>
            <div class="emp-row-meta">${escHtml(e.role)}</div>
            <div class="emp-row-email">${escHtml(e.email)}</div>
          </div>
        </div>
      </td>
      <td><span class="emp-id-tag">${escHtml(e.empId)}</span></td>
      <td>${escHtml(e.dept)}</td>
      <td>${escHtml(e.company)}</td>
      <td>${escHtml(e.joined)}</td>
      <td>${escHtml(e.salary)}</td>
      <td><span class="emp-status-badge ${meta.cls}">${meta.label}</span></td>
      <td>
        <div class="emp-actions">
          <button class="emp-act-btn" data-act="view" data-id="${e.id}">View</button>
          ${warnBtn}
          ${suspendBtn}
          <button class="emp-act-btn del" data-act="delete" data-id="${e.id}">Delete</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  body.querySelectorAll('.emp-act-btn').forEach(btn=>{
    btn.addEventListener('click',()=>{ handleEmpAction(btn.dataset.act, btn.dataset.id); });
  });
}

function handleEmpAction(act, id, fromDetail){
  const emp = employees.find(x=>x.id===id);
  if(!emp) return;

  if(act==='view'){
    openEmployeeDetail(id);
    return;
  } else if(act==='warn'){
    emp.empStatus='warned';
    showWizardToast(emp.name.split(' ')[0]+' has been warned.');
    logActivity('⚠️', emp.name+' was warned');
  } else if(act==='suspend'){
    emp.empStatus='suspended';
    showWizardToast(emp.name.split(' ')[0]+' has been suspended.');
    logActivity('⛔', emp.name+' was suspended');
  } else if(act==='reactivate'){
    emp.empStatus='active';
    showWizardToast(emp.name.split(' ')[0]+' is active again.');
    logActivity('✅', emp.name+' was reactivated');
  } else if(act==='delete'){
    if(confirm('Remove '+emp.name+' from the workforce?')){
      const idx = employees.findIndex(x=>x.id===id);
      employees.splice(idx,1);
      closeEmployeeDetail();
      if(selectedEmpId===id){ selectedEmpId = employees.length ? employees[0].id : null; }
      populateReportEmployeeSelect();
      logActivity('🗑', emp.name+' was removed from the workforce');
    } else { return; }
  }

  renderEmpTabs();
  renderEmpTable();
  if(act==='delete'){ renderEmpStrip(); renderRoster(); if(selectedEmpId) renderFlow(); }
  else if(fromDetail && document.getElementById('page-employee-profile').classList.contains('active')){ openEmployeeDetail(id); }
}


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


})();

;

