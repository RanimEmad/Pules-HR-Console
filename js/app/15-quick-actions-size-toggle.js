/* ===== script block 15: quick-actions-size-toggle ===== */
(function(){
  var card=document.querySelector('.home-quick-actions'); if(!card) return;
  var KEY='verdant-qa-size', big=false;
  try{ big=localStorage.getItem(KEY)==='large'; }catch(e){}
  var btn=document.createElement('button'); btn.type='button'; btn.className='qa-size-toggle';
  var ICON_BIG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>';
  var ICON_SMALL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
  function apply(){
    card.classList.toggle('qa-large',big);
    btn.innerHTML=big?(ICON_SMALL+' Compact'):(ICON_BIG+' Large');
    btn.setAttribute('aria-pressed',String(big));
    btn.setAttribute('aria-label',big?'Switch Quick Actions to compact size':'Switch Quick Actions to large size');
  }
  btn.addEventListener('click',function(){ big=!big; try{localStorage.setItem(KEY,big?'large':'compact');}catch(e){} apply(); });
  card.appendChild(btn); apply();
})();

;

