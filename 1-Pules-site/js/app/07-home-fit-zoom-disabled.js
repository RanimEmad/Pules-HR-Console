/* ===== script block 7: (no id) ===== */
/* Home: fit the whole page into one screen (phone: scaled desktop layout, laptop: 4-column layout + zoom) */
(function(){
  return; /* fit-to-one-screen zoom disabled: the Home page now scales with a fluid CSS grid instead */
  if(!(window.CSS && CSS.supports && CSS.supports('zoom','0.5'))) return;
  const body=document.body, shell=document.querySelector('.shell');
  if(!shell) return;
  const MIN_Z=0.32, WIDE_MIN_W=1500, TALL_MIN_W=1000, GAP=10;
  const CARDS='#page-home .layout > .main > .card, #page-home .layout > .sidebar-col > .card';
  const vw=()=>document.documentElement.clientWidth, vh=()=>document.documentElement.clientHeight;

  const resetCard=c=>{ c.style.removeProperty('grid-row-end'); c.style.removeProperty('height'); c.style.removeProperty('align-self'); };
  function clearFit(){
    body.classList.remove('fit-on','fit-wide'); shell.style.zoom=''; shell.style.width='';
    document.querySelectorAll(CARDS).forEach(resetCard);
  }
  function spans(){
    const cards=[...document.querySelectorAll(CARDS)];
    cards.forEach(resetCard);
    const hs=cards.map(c=>c.getBoundingClientRect().height);
    const info=[];
    cards.forEach((c,i)=>{ if(hs[i]>0){ const n=Math.ceil((hs[i]+GAP)/2); c.style.setProperty('grid-row-end','span '+n,'important');
      info.push({c,n,col:+getComputedStyle(c).gridColumnStart||0,ord:+getComputedStyle(c).order||0}); } });
    // let the last card of every column reach the bottom of the tallest column (no empty space)
    const cols={}; info.forEach(x=>{ (cols[x.col]=cols[x.col]||[]).push(x); });
    const totals=Object.keys(cols).map(k=>cols[k].reduce((a,x)=>a+x.n,0)), max=Math.max(...totals);
    Object.keys(cols).forEach(k=>{
      const arr=cols[k].sort((a,b)=>a.ord-b.ord), last=arr[arr.length-1], tot=arr.reduce((a,x)=>a+x.n,0);
      if(max>tot){ last.c.style.setProperty('grid-row-end','span '+(last.n+(max-tot)),'important'); last.c.style.setProperty('height','auto','important'); last.c.style.setProperty('align-self','stretch','important'); }
    });
  }
  function measure(mode,width){
    body.classList.add('fit-on'); body.classList.toggle('fit-wide',mode==='wide');
    shell.style.zoom='1'; shell.style.width=width+'px';
    if(mode==='wide'){ spans(); spans(); }
    return shell.getBoundingClientRect().height;
  }
  function solve(){
    const W=vw(), H=vh();
    // tall layout (reference 2-column layout)
    let zt=1; for(let i=0;i<3;i++){ const w=Math.max(W/zt,TALL_MIN_W); const h=measure('tall',w); zt=Math.min(1,H/h); zt=Math.max(zt,MIN_Z); }
    // wide layout (4 columns)
    let zw=Math.min(1,W/WIDE_MIN_W);
    for(let i=0;i<3;i++){ const w=W/zw; const h=measure('wide',w); zw=Math.max(MIN_Z,Math.min(1,W/WIDE_MIN_W,H/h)); }
    const useWide = (W/H>1.1) && zw>=zt*0.90;
    let z=(useWide?zw:zt)*0.995;
    measure(useWide?'wide':'tall', W/z);
    shell.style.width=''; shell.style.zoom=String(z);
    // final safety pass: if the real page is still a few pixels taller than the screen, shrink a touch more
    let zz=z; for(let i=0;i<8;i++){ const sh=document.documentElement.scrollHeight; if(sh<=H) break; zz=Math.max(MIN_Z*0.85, zz*(H/sh)*0.994); shell.style.zoom=String(zz); }
    z=zz;
    body.dataset.fit=(useWide?'wide':'tall')+' '+z.toFixed(2);
    if(window.__fitCelebrations){ window.__fitCelebrations(); setTimeout(window.__fitCelebrations,250); }
  }
  let t=null;
  function fit(){
    clearTimeout(t);
    t=setTimeout(()=>{
      if(!body.classList.contains('home-view')){ clearFit(); return; }
      try{ solve(); }catch(e){ clearFit(); }
    },120);
  }
  let wasHome=body.classList.contains('home-view');
  new MutationObserver(()=>{ const h=body.classList.contains('home-view'); if(h!==wasHome){ wasHome=h; fit(); } }).observe(body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',fit);
  window.addEventListener('orientationchange',()=>setTimeout(fit,250));
  window.addEventListener('load',()=>setTimeout(fit,350));
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>setTimeout(fit,150));
  setTimeout(fit,500);
  window.__refitHome=fit;
})();

;

