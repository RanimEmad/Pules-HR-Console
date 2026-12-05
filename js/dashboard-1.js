/* Viewport handling for phones - loaded in <head> so it runs first, exactly like before. */

/* ===== script block 1: (no id) ===== */(function(){try{var m=document.querySelector('meta[name=viewport]');if(m&&Math.min(screen.width,screen.height)<=820){m.setAttribute('content','width=1000');}}catch(e){}})();
;

/* ===== script block 2: (no id) ===== */
/* Phones: lay the page out at 1080px wide and shrink it to the screen, so the whole page fits on one screen. */
(function(){
  try{
    var touch=('ontouchstart' in window)||(navigator.maxTouchPoints>0);
    var w=Math.min(screen.width||9999, window.innerWidth||9999);
    if(touch && w<760){
      var s=w/1080;
      document.querySelector('meta[name="viewport"]').setAttribute('content','width=1080, initial-scale='+s.toFixed(4)+', minimum-scale='+(s*0.9).toFixed(4)+', maximum-scale=5');
    }
  }catch(e){}
})();

;
