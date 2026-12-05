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


