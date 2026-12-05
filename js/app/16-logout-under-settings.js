/* ===== script block 16: logout-under-settings-js ===== */
(function(){
  var nav=document.querySelector('.shell > aside.sidebar .side-nav'); if(!nav) return;
  var st=nav.querySelector('.nav-item[data-page="settings"]'); if(!st || nav.querySelector('.logout-item')) return;
  var lo=st.cloneNode(true);                 /* a clone carries no click handlers, so the page router never touches it */
  lo.removeAttribute('data-page'); lo.classList.remove('active'); lo.classList.add('logout-item');
  lo.id='logoutItem'; lo.setAttribute('type','button'); lo.setAttribute('title','Logout'); lo.setAttribute('aria-label','Logout');
  var svg=lo.querySelector('svg'); if(svg) svg.innerHTML='<path d="M10 4H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3"></path><path d="M15.5 8 20 12l-4.5 4M20 12H9.5"></path>';
  var sp=lo.querySelector('span'); if(sp){ sp.setAttribute('data-ar','تسجيل الخروج'); sp.setAttribute('data-en','Logout'); sp.textContent=(document.documentElement.getAttribute('dir')==='rtl')?'تسجيل الخروج':'Logout'; }
  st.insertAdjacentElement('afterend',lo);
  lo.addEventListener('click',function(){
    if(lo.dataset.busy) return; lo.dataset.busy='1';
    document.body.style.transition='opacity .25s ease'; document.body.style.opacity='0';
    setTimeout(function(){ location.href='index.html'; },260);
  });
  var asideEl=nav.closest('aside')||nav.parentNode, lastH=0;
  function syncNh(){
    var h=Math.round(st.getBoundingClientRect().height)||42;
    if(h!==lastH){ lastH=h; asideEl.style.setProperty('--nh',h+'px'); window.dispatchEvent(new Event('resize')); }
  }
  syncNh();
  if(window.ResizeObserver){ new ResizeObserver(syncNh).observe(st); }
  document.addEventListener('click',function(){ setTimeout(syncNh,80); setTimeout(syncNh,450); },true);
})();

;

/* ===== Home: make the left column end exactly where Action Center ends ===== */
(function () {
  var col = document.querySelector('#page-home .layout > .sidebar-col');
  var act = document.querySelector('#page-home .action-card');
  var main = document.querySelector('#page-home .layout > .main');
  if (!col || !act) return;
  // the card shown last in the column (CSS `order`) is the one that grows: Team Pulse
  var last = null, lastOrder = -Infinity;
  Array.prototype.forEach.call(col.children, function (el) {
    var o = parseInt(getComputedStyle(el).order, 10) || 0;
    if (o >= lastOrder) { lastOrder = o; last = el; }
  });
  if (last) { last.classList.add('fill-gap'); last.style.setProperty('flex', '1 1 auto', 'important'); }
  function fit() {
    col.style.minHeight = '';
    if (!act.offsetParent) return;                       // Home page is hidden
    var c = col.getBoundingClientRect(), a = act.getBoundingClientRect();
    if (a.left < c.right - 8) return;                    // stacked layout (narrow screens): nothing to match
    var h = Math.round(a.bottom - c.top);
    if (h > c.height) col.style.minHeight = h + 'px';
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(fit);
    ro.observe(act); if (main) ro.observe(main);
  }
})();

/* ===== Dashboard character (girl / man): chosen in Settings, remembered per signed-in user ===== */
(function () {
  var ASSETS = { girl: { banner: 'assets/945399d4f0.png', avatar: 'assets/1b01e2d6b8.jpg' }, man: { banner: 'assets/35698ad0c7.webp', avatar: 'assets/e1efdd0d82.jpg' } };
  var card = document.getElementById('character-settings-card');
  var banner = document.querySelector('.hb-reference-girl');
  var foot = document.querySelector('.side-foot');
  var status = document.getElementById('char-status');
  function userKey() {
    var u = ''; try { u = (localStorage.getItem('pules.currentUser') || '').toLowerCase(); } catch (e) {}
    return 'pules.character.v1.' + (u || 'default');
  }
  function load() { try { var v = localStorage.getItem(userKey()); return ASSETS[v] ? v : 'girl'; } catch (e) { return 'girl'; } }
  function apply(ch) {
    var a = ASSETS[ch] || ASSETS.girl;
    document.documentElement.setAttribute('data-character', ch);
    if (banner) banner.src = a.banner;
    if (foot) foot.style.setProperty('background', 'url("' + a.avatar + '") center/cover no-repeat, #e8d9c2', 'important');
    if (card) Array.prototype.forEach.call(card.querySelectorAll('.char-choice'), function (b) {
      var on = b.getAttribute('data-char') === ch; b.classList.toggle('is-selected', on); b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }
  apply(load());
  if (!card) return;
  card.addEventListener('click', function (e) {
    var b = e.target.closest('.char-choice'); if (!b) return;
    var ch = b.getAttribute('data-char'); apply(ch);
    var ok = true; try { localStorage.setItem(userKey(), ch); } catch (err) { ok = false; }
    if (status) status.textContent = ok ? (ch === 'man' ? 'Character saved: Man' : 'Character saved: Girl') : 'Could not save in this browser.';
  });
})();
