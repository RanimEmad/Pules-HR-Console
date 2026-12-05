/* ===== script block 5: (no id) ===== */
(function setupProjectOverviewTabs(){
  const card=document.querySelector('.project-overview-card');
  const galleryTab=document.getElementById('galleryTab');
  const projectsTab=document.getElementById('projectsTab');
  if(!card||!galleryTab||!projectsTab)return;
  function activate(view){
    const gallery=view==='gallery';
    card.classList.toggle('is-projects',!gallery);
    galleryTab.classList.toggle('active',gallery); projectsTab.classList.toggle('active',!gallery);
    galleryTab.setAttribute('aria-selected',String(gallery)); projectsTab.setAttribute('aria-selected',String(!gallery));
  }
  galleryTab.addEventListener('click',()=>activate('gallery'));
  projectsTab.addEventListener('click',()=>activate('projects'));
})();

;

