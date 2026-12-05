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


