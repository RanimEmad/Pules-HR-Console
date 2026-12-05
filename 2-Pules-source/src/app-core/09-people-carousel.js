/* @file 09-people-carousel.js — Home: "People behind the progress" carousel (top performers) */
/* =========================================================
   PEOPLE BEHIND THE PROGRESS — carousel (top performers)
========================================================= */
let ppPage=0, ppTimer=null, ppHover=false;

// STABLE HOME TEAM PORTRAITS — keep these source images unchanged when updating other pages.
const ppPortraits = [
  'assets/23e4785501.webp',
  'assets/1f11a802d0.webp',
  'assets/7572df0c5c.webp'
];
function ppPortrait(index, fallback, className='pp-portrait') {
  return index >= 0 && index < ppPortraits.length
    ? `<img class="${className}" src="${ppPortraits[index]}" alt="3D team portrait" loading="lazy">`
    : fallback;
}
function ppPortraitFor(e, fallback, className='pp-portrait') {
  return VERDANT_3D_PHOTOS[e.id]
    ? `<img class="${className}" src="${VERDANT_3D_PHOTOS[e.id]}" alt="${escHtml(e.name)}" loading="lazy">`
    : fallback;
}
function ppRender(dir){
  const stage=document.getElementById('ppStage'); if(!stage) return;
  const models=employees.map(perfModel).sort((a,b)=>b.score-a.score);
  const pages=Math.max(1,Math.ceil(models.length/4));
  if(ppPage>=pages) ppPage=0;
  const group=models.slice(ppPage*4, ppPage*4+4);
  if(!group.length){ stage.innerHTML='<div class="hc-empty">No team members yet.</div>'; document.getElementById('ppDots').innerHTML=''; return; }
  const [f,...rest]=group;
  const areas=[['Attendance',f.attendance],['Task completion',f.tasks],['Work quality',f.quality],['Teamwork',f.teamwork]];
  const best=areas.slice().sort((x,y)=>y[1]-x[1])[0];
  const rank=ppPage*4+1;
  const badge = rank===1 ? 'Top Performer' : `Rank #${rank} · ${f.band.label}`;
  const trend = f.delta===0 ? '' : ` · ${f.delta>0?'▲':'▼'} ${Math.abs(f.delta)} vs last quarter`;
  const tag = m => m.projects.length ? '# '+m.projects[0].name+(m.projects.length>1?` +${m.projects.length-1}`:'') : '# No project yet';

  stage.innerHTML = `<div class="pp-page ${dir?(dir==='prev'?'in-prev':'in-next'):''}">
    <button class="pp-feature" type="button" data-id="${f.e.id}" aria-label="${escHtml(f.e.name)} — view performance details">
      <span class="pp-photo">${ppPortraitFor(f.e, avatarVisual(f.e))}<i class="pp-medal">${rank===1?'🏆':'⭐'}</i></span>
      <span class="pp-fbody">
        <span class="pp-fname">${escHtml(f.e.name)}</span>
        <span class="pp-frole">${escHtml(f.e.role)}</span>
        <span class="pp-badge">${badge} · ${f.score}</span>
        <span class="pp-quote">Strongest area: ${best[0]} ${best[1]}%${trend}</span>
      </span>
      <span class="pp-learn">Learn more ›</span>
    </button>
    <div class="pp-side">
      ${rest.map((m,i)=>`<button class="pp-person" type="button" data-id="${m.e.id}" aria-label="${escHtml(m.e.name)} — view performance details">
        <span class="pp-av" style="--c:${m.e.color};--ring:${m.band.c}">${ppPortraitFor(m.e, escHtml(initials(m.e.name)))}<b class="pp-score">${m.score}</b></span>
        <span class="pp-name">${escHtml(m.e.name)}</span>
        <span class="pp-role">${escHtml(m.e.role)}</span>
        <span class="pp-tag">${escHtml(tag(m))}</span>
      </button>`).join('')}
    </div>
  </div>`;

  const dots=document.getElementById('ppDots');
  dots.innerHTML = pages>1 ? Array.from({length:pages},(_,i)=>`<button class="pp-dot${i===ppPage?' active':''}" type="button" data-p="${i}" aria-label="Show people ${i*4+1}–${Math.min(models.length,i*4+4)}"${i===ppPage?' aria-current="true"':''}></button>`).join('') : '';
  document.querySelectorAll('#ppPrev,#ppNext').forEach(b=>b.style.display = pages>1?'':'none');
}
function ppGo(n,dir){
  const pages=Math.max(1,Math.ceil(employees.length/4));
  ppPage=((n%pages)+pages)%pages;
  ppRender(dir||'next'); ppStart();
}
function ppStart(){
  clearInterval(ppTimer);
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  ppTimer=setInterval(()=>{ if(!document.hidden && !ppHover) ppGo(ppPage+1,'next'); }, 9000);
}
(function setupPeopleCarousel(){
  const card=document.getElementById('ppCard'); if(!card) return;
  document.getElementById('ppPrev').addEventListener('click',()=>ppGo(ppPage-1,'prev'));
  document.getElementById('ppNext').addEventListener('click',()=>ppGo(ppPage+1,'next'));
  document.getElementById('ppDots').addEventListener('click',e=>{
    const d=e.target.closest('[data-p]'); if(!d) return;
    const n=+d.dataset.p; ppGo(n, n<ppPage?'prev':'next');
  });
  const stage=document.getElementById('ppStage');
  let sx=null, moved=false;
  stage.addEventListener('pointerdown',e=>{ sx=e.clientX; moved=false; });
  stage.addEventListener('pointerup',e=>{
    if(sx===null) return; const dx=e.clientX-sx; sx=null;
    if(Math.abs(dx)>50){ moved=true; ppGo(ppPage+(dx<0?1:-1), dx<0?'next':'prev'); }
  });
  stage.addEventListener('click',e=>{
    if(moved){ moved=false; return; }
    const b=e.target.closest('[data-id]'); if(b) perfOpenDetail(b.dataset.id);
  });
  card.addEventListener('mouseenter',()=>{ ppHover=true; });
  card.addEventListener('mouseleave',()=>{ ppHover=false; });
  card.addEventListener('focusin',()=>{ ppHover=true; });
  card.addEventListener('focusout',()=>{ ppHover=false; });
  ppRender(); ppStart(); window.__ppReady=true;
})();



