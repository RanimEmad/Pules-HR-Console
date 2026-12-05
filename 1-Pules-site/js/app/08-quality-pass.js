/* ===== script block 8: (no id) ===== */


/* ---- Quality pass: feedback API + responsive sidebar controls ---- */
(function qualityPass(){
  const toast=document.getElementById('toastAlert');
  const icon=toast?.querySelector('.toast-icon');
  const title=toast?.querySelector('.toast-content strong');
  const message=document.getElementById('toastMessage');
  let timer=null;
  const defaults={success:{icon:'✓',title:'Saved successfully',duration:3200},error:{icon:'!',title:'Something went wrong',duration:5200},info:{icon:'i',title:'Information',duration:3800},loading:{icon:'…',title:'Please wait',duration:0}};
  window.showAppFeedback=function(type='info',text='',heading=''){
    if(!toast||!icon||!title||!message)return;
    const cfg=defaults[type]||defaults.info;
    clearTimeout(timer);
    toast.classList.remove('feedback-success','feedback-error','feedback-info','feedback-loading');
    toast.classList.add('feedback-'+type,'show');
    icon.textContent=cfg.icon;
    title.textContent=heading||cfg.title;
    message.textContent=text||'';
    toast.setAttribute('role',type==='error'?'alert':'status');
    toast.setAttribute('aria-live',type==='error'?'assertive':'polite');
    if(cfg.duration)timer=setTimeout(()=>toast.classList.remove('show'),cfg.duration);
    return {dismiss:()=>{clearTimeout(timer);toast.classList.remove('show')}};
  };
  const close=document.getElementById('toastClose');
  close?.addEventListener('click',()=>{clearTimeout(timer);toast?.classList.remove('show')});

  // Mobile navigation is an overlay only on narrow screens; all original page buttons remain intact.
  const sidebar=document.querySelector('.sidebar');
  if(sidebar&&!document.querySelector('.mobile-nav-toggle')){
    const toggle=document.createElement('button');
    toggle.type='button';toggle.className='mobile-nav-toggle';toggle.setAttribute('aria-label','Open navigation menu');toggle.setAttribute('aria-expanded','false');toggle.innerHTML='☰';
    document.body.appendChild(toggle);
    const closeMenu=()=>{document.body.classList.remove('mobile-nav-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation menu');toggle.innerHTML='☰'};
    toggle.addEventListener('click',()=>{
      const open=document.body.classList.toggle('mobile-nav-open');
      toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');toggle.innerHTML=open?'×':'☰';
    });
    document.addEventListener('click',e=>{
      if(!document.body.classList.contains('mobile-nav-open'))return;
      if(!sidebar.contains(e.target)&&!toggle.contains(e.target))closeMenu();
      if(e.target.closest('.nav-item'))closeMenu();
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
    window.addEventListener('resize',()=>{if(window.innerWidth>700)closeMenu()});
  }

  // Mark data-heavy panels as horizontally scrollable for assistive technology.
  document.querySelectorAll('.emp-table-wrap,.attendance-table').forEach(el=>{
    if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');
    el.setAttribute('role','region');
    if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',el.classList.contains('attendance-table')?'Attendance records table':'Employee records table');
  });
})();


;

