/* ===== script block 13: sidebar-gap-position ===== */
/* Keeps Settings + avatar centred in the green gap between the two flower clusters (follows rail width/height),
   and never lets them sit on top of the menu items on short pages. */
(function(){
  var a=document.querySelector('.shell > aside.sidebar'); if(!a) return;
  var img=a.querySelector('.sidebar-botanical img'); if(!img) return;
  function upd(){
    var rect=a.getBoundingClientRect(), w=rect.width, h=rect.height;
    var r=(img.naturalHeight&&img.naturalWidth)?img.naturalHeight/img.naturalWidth:861/157;
    var gap=Math.round(w*9.794*0.2756);                     /* gap centre, measured from the rail bottom */
    var items=[].slice.call(a.querySelectorAll('.side-nav > .nav-item')).filter(function(e){return e.getAttribute('data-page')!=='settings'&&!e.classList.contains('logout-item');});
    var last=items[items.length-1];
    if(last){
      var navEnd=last.getBoundingClientRect().bottom-rect.top;   /* menu bottom, from the rail top */
      var minGap=Math.round(h-navEnd-18-(37+(parseFloat(a.style.getPropertyValue('--nh'))||42)));                      /* keeps the stack below the menu */
      if(gap>minGap) gap=Math.max(minGap,100);
    }
    a.style.setProperty('--gap-bottom',gap+'px');
  }
  upd(); window.addEventListener('resize',upd); if(!img.complete) img.addEventListener('load',upd);
  if(window.ResizeObserver){ var ro=new ResizeObserver(upd); ro.observe(a); var n=a.querySelector('.side-nav'); if(n) ro.observe(n); }
  document.addEventListener('click',function(){ setTimeout(upd,60); setTimeout(upd,400); },true);
})();

;

