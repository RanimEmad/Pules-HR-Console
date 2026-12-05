
(function(){
  function fit(){
    var a=document.querySelector('.shell > aside.sidebar');
    if(!a) return;
    var m=document.querySelector('.shell > .main, .shell > .content, .shell > .dashboard, .shell > section'); var h=m ? Math.max(m.scrollHeight, m.getBoundingClientRect().height) : 2549;
    a.style.setProperty('height',h+'px','important');
    a.style.setProperty('min-height',h+'px','important');
  }
  fit(); window.addEventListener('load',fit); window.addEventListener('resize',fit);
  if(window.ResizeObserver){ new ResizeObserver(fit).observe(document.body); }
})();
