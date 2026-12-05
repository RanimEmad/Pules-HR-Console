/* Pules — greeting: show the user's name only when we really have one,
   and translate it together with "Good Morning / صباح الخير". */
(function () {
  var h = document.getElementById('greetTitle');
  if (!h) return;

  // Common first names (Latin spelling -> Arabic). Add more here whenever you like.
  var NAMES_AR = {
    ranim:'رنيم', ahmed:'أحمد', ahmad:'أحمد', sarah:'سارة', sara:'سارة', layla:'ليلى', leila:'ليلى', omar:'عمر', umar:'عمر',
    yousef:'يوسف', yusuf:'يوسف', youssef:'يوسف', rana:'رنا', mousa:'موسى', musa:'موسى', dana:'دانا', tariq:'طارق', tareq:'طارق',
    nour:'نور', noor:'نور', noura:'نورة', mohammad:'محمد', mohammed:'محمد', muhammad:'محمد', ali:'علي', hassan:'حسن', hasan:'حسن',
    hussein:'حسين', hussain:'حسين', khaled:'خالد', khalid:'خالد', mahmoud:'محمود', ibrahim:'إبراهيم', ismail:'إسماعيل',
    abdullah:'عبدالله', abdulrahman:'عبدالرحمن', abdelrahman:'عبدالرحمن', fatima:'فاطمة', fatimah:'فاطمة', aya:'آية', lina:'لينا',
    leena:'لينا', maya:'مايا', hana:'هنا', dina:'دينا', reem:'ريم', rim:'ريم', rama:'راما', salma:'سلمى', samer:'سامر', sami:'سامي',
    saeed:'سعيد', said:'سعيد', hamza:'حمزة', yazan:'يزن', zaid:'زيد', zayd:'زيد', ziad:'زياد', bashar:'بشار', majd:'مجد',
    malek:'مالك', malik:'مالك', rami:'رامي', rawan:'روان', rahaf:'رهف', razan:'رزان', shahd:'شهد', tala:'تالا', joud:'جود',
    jana:'جنى', yara:'يارا', lama:'لمى', lujain:'لجين', mariam:'مريم', maryam:'مريم', mays:'ميس', ghada:'غادة', hadeel:'هديل',
    haneen:'حنين', eman:'إيمان', iman:'إيمان', samar:'سمر', suha:'سهى', wafa:'وفاء', wissam:'وسام', ola:'علا', ahlam:'أحلام',
    amal:'أمل', amani:'أماني', asmaa:'أسماء', areej:'أريج', batool:'بتول', duaa:'دعاء', dua:'دعاء', israa:'إسراء', esraa:'إسراء',
    farah:'فرح', heba:'هبة', hiba:'هبة', huda:'هدى', kholoud:'خلود', lubna:'لبنى', manar:'منار', mira:'ميرا', nada:'ندى',
    rasha:'رشا', rola:'رولا', sondos:'سندس', tamara:'تمارا', adam:'آدم', anas:'أنس', basel:'باسل', fadi:'فادي', faris:'فارس',
    ghaith:'غيث', hani:'هاني', issa:'عيسى', jamal:'جمال', karam:'كرم', karim:'كريم', laith:'ليث', mazen:'مازن', nabil:'نبيل',
    osama:'أسامة', qasem:'قاسم', saleh:'صالح', tamer:'تامر', wael:'وائل', yahya:'يحيى', sultan:'سلطان', mustafa:'مصطفى'
  };

  // Rough Latin -> Arabic spelling for names that are not in the list above.
  function translit(n) {
    var s = n.toLowerCase(), out = '', i = 0;
    var di = { sh:'ش', kh:'خ', th:'ث', dh:'ذ', gh:'غ', ch:'تش', ph:'ف', aa:'ا', ee:'ي', ii:'ي', oo:'و', ou:'و', ie:'ي', ay:'ي', ai:'ي' };
    var one = { b:'ب', t:'ت', j:'ج', h:'ه', d:'د', r:'ر', z:'ز', s:'س', f:'ف', q:'ق', k:'ك', l:'ل', m:'م', n:'ن', w:'و', y:'ي', g:'غ', p:'ب', v:'ف', c:'ك', x:'كس' };
    var vInit = { a:'أ', e:'إ', i:'إ', o:'أ', u:'أ' }, vMid = { a:'', e:'', i:'ي', o:'و', u:'و' }, vEnd = { a:'ا', e:'', i:'ي', o:'و', u:'و' };
    while (i < s.length) {
      var two = s.substr(i, 2);
      if (di[two]) { out += di[two]; i += 2; continue; }
      var c = s.charAt(i);
      if (one[c]) out += one[c];
      else if ('aeiou'.indexOf(c) >= 0) out += (i === 0 ? vInit : (i === s.length - 1 ? vEnd : vMid))[c];
      i++;
    }
    return out;
  }

  var AR_LETTERS = /[\u0600-\u06FF]/;
  function read(key) { try { return (localStorage.getItem(key) || '').trim(); } catch (e) { return ''; } }

  // Who signed in? The sign-in page passes it as  dashboard.html?u=name  -> save it for reloads, then hide it from the address bar.
  try {
    var u = new URLSearchParams(location.search).get('u');
    if (u) {
      u = u.trim().toLowerCase();
      try { localStorage.setItem('pules.currentUser', u); } catch (e) {}
      try { sessionStorage.setItem('pules.currentUser', u); } catch (e) {}
      try { window.name = 'pules-user:' + u; } catch (e) {}
      history.replaceState(null, '', location.pathname + location.hash);
    }
  } catch (e) {}
  function who() {
    var s = ''; try { s = sessionStorage.getItem('pules.currentUser') || ''; } catch (e) {}
    return s || read('pules.currentUser') || (/^pules-user:/.test(window.name || '') ? window.name.slice(11) : '');
  }

  // First name: saved display name (pules.userName), else taken from the sign-in email
  function getFirstName() {
    var n = read('pules.userName').split(/\s+/)[0];
    if (!n) {
      var email = who();
      n = (email.split('@')[0].split(/[._\-\s]+/)[0] || '').replace(/[^\p{L}]/gu, '');
    }
    return n.length < 2 ? '' : n;
  }

  var name = getFirstName();
  var nameEn = '', nameAr = '';
  if (name) {
    if (AR_LETTERS.test(name)) { nameEn = nameAr = name; }
    else {
      nameEn = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
      nameAr = read('pules.userNameAr') || NAMES_AR[name.toLowerCase()] || translit(name);   // optional override: pules.userNameAr
    }
  }
  h.dataset.en = nameEn ? 'Good Morning, ' + nameEn : 'Good Morning';
  h.dataset.ar = nameAr ? 'صباح الخير، ' + nameAr : 'صباح الخير';
  h.textContent = AR_LETTERS.test(h.textContent) ? h.dataset.ar : h.dataset.en;   // keep the language currently shown
})();
