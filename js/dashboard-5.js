
(function(){
  function px(v){ return Math.round(v)+'px'; }
  function setI(el,k,v){ el.style.setProperty(k,v,'important'); }
  function clearAll(list){ list.forEach(function(el){ if(el){ el.style.removeProperty('top'); el.style.removeProperty('bottom'); } }); }
  function putTop(el,y,sbTop){
    var op=el.offsetParent, base=op?op.getBoundingClientRect().top-sbTop:0;
    setI(el,'top',px(y-base)); setI(el,'bottom','auto');
  }
  function place(){
    var sb=document.querySelector('.shell > aside.sidebar'); if(!sb) return;
    var top=sb.querySelector('.sidebar-botanical img.botanical-top');
    var bot=sb.querySelector('.sidebar-botanical img.botanical-bottom');
    var foot=sb.querySelector('.side-foot');
    var st=sb.querySelector('.side-nav > .nav-item[data-page=settings]');
    var lo=sb.querySelector('.side-nav > .nav-item.logout-item');
    if(window.innerWidth<701){ clearAll([top,foot,st,lo]); return; }
    var items=sb.querySelectorAll('.side-nav > .nav-item:not([data-page=settings]):not(.logout-item)');
    var last=items[items.length-1]; if(!last) return;
    var sbTop=sb.getBoundingClientRect().top;
    var navEnd=last.getBoundingClientRect().bottom-sbTop;
    var topEnd=navEnd;
    if(top){ putTop(top,navEnd+500,sbTop); topEnd=navEnd+10; }
    if(!foot||!st||!lo) return;
    var botStart=bot?bot.getBoundingClientRect().top-sbTop:sb.getBoundingClientRect().height;
    var fh=foot.offsetHeight, sh=st.offsetHeight, oh=lo.offsetHeight, g1=14, g2=8;
    var H=fh+g1+sh+g2+oh;
    var y=Math.max(topEnd+12,botStart-H-18);
    putTop(foot,y,sbTop);
    putTop(st,y+fh+g1,sbTop);
    putTop(lo,y+fh+g1+sh+g2,sbTop);
  }
  function run(){ place(); setTimeout(place,300); setTimeout(place,1200); }
  window.addEventListener('resize',place);
  window.addEventListener('load',run);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(place);
  ['botanical-top','botanical-bottom'].forEach(function(c){
    var im=document.querySelector('.sidebar-botanical img.'+c);
    if(im) im.addEventListener('load',place);
  });
  if(window.ResizeObserver){
    var sb=document.querySelector('.shell > aside.sidebar'), nav=sb&&sb.querySelector('.side-nav');
    var ro=new ResizeObserver(place); if(sb) ro.observe(sb); if(nav) ro.observe(nav);
  }
  run();
})();
