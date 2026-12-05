/* ===== script block 14: home-compact-layout-js ===== */
(function(){
  var KEY='verdant-collapsed-cards-v2';
  var saved={}; try{saved=JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){}
  function save(){ try{localStorage.setItem(KEY,JSON.stringify(saved));}catch(e){} }
  var CHEV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  function setup(card,hostSel,key,defaultCollapsed){
    if(!card) return;
    card.classList.add('is-collapsible');
    var collapsed=(key in saved)?saved[key]:defaultCollapsed;
    card.classList.toggle('is-collapsed',!!collapsed);
    function ensure(){
      var host=card.querySelector(hostSel); if(!host||host.querySelector('.collapse-toggle')) return;
      var b=document.createElement('button'); b.type='button'; b.className='collapse-toggle'; b.innerHTML=CHEV;
      function label(){ var c=card.classList.contains('is-collapsed'); b.setAttribute('aria-expanded',String(!c)); b.setAttribute('aria-label',c?'Expand section':'Collapse section'); b.title=c?'Expand':'Collapse'; }
      b.addEventListener('click',function(ev){ ev.stopPropagation(); card.classList.toggle('is-collapsed'); saved[key]=card.classList.contains('is-collapsed'); save(); label(); });
      label(); host.appendChild(b);
    }
    ensure(); new MutationObserver(ensure).observe(card,{childList:true,subtree:true});
  }
  setup(document.getElementById('ppCard'),'.pp-nav','pp',false);
  setup(document.getElementById('wfCard'),'.wf-controls','wf',false);
  /* urgent pill */
  var tr=document.querySelector('.topbar .top-right'), sub=document.getElementById('actionSub');
  if(tr&&sub){
    var pill=document.createElement('button'); pill.type='button'; pill.id='urgentPill'; pill.className='urgent-pill';
    tr.insertBefore(pill,tr.firstChild);
    function upd(){ var m=(sub.textContent||'').match(/\d+/); var n=m?parseInt(m[0],10):0;
      pill.classList.toggle('has-items',n>0); pill.innerHTML='<span aria-hidden="true">\u26A0</span> <b>'+n+'</b> need attention'; pill.setAttribute('aria-label',n+' items need attention'); }
    new MutationObserver(upd).observe(sub,{childList:true,characterData:true,subtree:true}); upd();
    pill.addEventListener('click',function(){ var c=document.querySelector('.action-card'); if(!c) return; c.scrollIntoView({behavior:'smooth',block:'center'}); c.classList.remove('flash-card'); void c.offsetWidth; c.classList.add('flash-card'); });
  }
})();

;

