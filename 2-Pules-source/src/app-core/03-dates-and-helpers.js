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


