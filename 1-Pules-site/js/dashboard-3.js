
/* rail-art-fix: sizes the two floral pieces from the real free space under the menu (all pages, laptop + phone). */
(function(){
  var a=document.querySelector('.shell > aside.sidebar'); if(!a) return;
  var bot=a.querySelector('.sidebar-botanical'); if(!bot) return;
  var top=bot.querySelector('img.botanical-top'), bt=bot.querySelector('img.botanical-bottom');
  if(!top||!bt) return;
  function ratio(img,def){ return (img.naturalWidth&&img.naturalHeight)?img.naturalHeight/img.naturalWidth:def; }
  function upd(){
    var r=a.getBoundingClientRect(), w=r.width, h=r.height; if(!w||!h) return;
    var items=[].slice.call(a.querySelectorAll('.side-nav > .nav-item')).filter(function(e){
      return e.getAttribute('data-page')!=='settings' && !e.classList.contains('logout-item');
    });
    var last=items[items.length-1]; if(!last) return;
    var navEnd=last.getBoundingClientRect().bottom-r.top;            /* menu bottom, from the rail top */
    /* flower: its true height, but never taller than the free space under the menu */
    var natB=w*ratio(bt,591/263);
    var bh=Math.max(90,Math.min(natB,h-navEnd-10));
    a.style.setProperty('--art-bottom-h',Math.round(bh)+'px');
    /* leaves + ribbon: between the menu and the avatar, only if there is real room */
    var gap=parseFloat(a.style.getPropertyValue('--gap-bottom'))||300;
    var nh=parseFloat(a.style.getPropertyValue('--nh'))||42;
    var topBottom=gap+nh+37+6;                                         /* distance of its bottom edge from the rail bottom */
    var room=h-topBottom-navEnd-8;
    var natT=w*ratio(top,609/263);
    var th=Math.min(natT,room);
    if(th<110){ a.setAttribute('data-art-top','off'); }
    else { a.removeAttribute('data-art-top'); a.style.setProperty('--art-top-h',Math.round(th)+'px'); }
  }
  function run(){ upd(); setTimeout(upd,80); }
  run();
  window.addEventListener('resize',run);
  window.addEventListener('load',run);
  if(!top.complete) top.addEventListener('load',upd);
  if(!bt.complete) bt.addEventListener('load',upd);
  if(window.ResizeObserver){ var ro=new ResizeObserver(upd); ro.observe(a); var n=a.querySelector('.side-nav'); if(n) ro.observe(n); }
  new MutationObserver(function(){ requestAnimationFrame(upd); }).observe(a,{attributes:true,attributeFilter:['style']});
  document.addEventListener('click',function(){ setTimeout(upd,60); setTimeout(upd,400); },true);
})();
