/* Pules sign-in page logic */
(function () {
  var email = document.getElementById('dEmail'), pass = document.getElementById('dPass');
  var eRing = document.getElementById('dEmailRing'), pRing = document.getElementById('dPassRing');
  var err = document.getElementById('dErr'), eye = document.getElementById('dEye'), slash = document.getElementById('dSlash');
  function focusRing(inp, ring) {
    inp.addEventListener('focus', function () { ring.classList.add('focus'); });
    inp.addEventListener('blur', function () { ring.classList.remove('focus'); });
  }
  focusRing(email, eRing); focusRing(pass, pRing);
  // password: letters or numbers only, 10 characters at most (also when pasting)
  pass.addEventListener('input', function () {
    var v = pass.value.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 10);
    if (v !== pass.value) pass.value = v;
  });
  eye.addEventListener('click', function () {
    var show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    slash.style.display = show ? 'none' : 'block';
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  });
  document.getElementById('dForm').addEventListener('submit', function (e) {
    e.preventDefault();
    eRing.classList.remove('invalid'); pRing.classList.remove('invalid'); err.textContent = '';
    // a real email is required: name@company.com
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      eRing.classList.add('invalid'); err.textContent = 'Enter a valid work email address.'; email.focus(); return;
    }
    // password: 5 to 10 letters or numbers
    if (pass.value.length < 5 || pass.value.length > 10) {
      pRing.classList.add('invalid'); err.textContent = 'Password must be 5 to 10 letters or numbers.'; pass.focus(); return;
    }
    try { localStorage.setItem('pules.currentUser', email.value.trim().toLowerCase()); } catch (e) {}
    try { window.name = 'pules-user:' + email.value.trim().toLowerCase(); } catch (e) {}   // backup channel for the greeting
    // the name travels in the address (the dashboard reads it, saves it, then hides it)
    location.href = 'dashboard.html?u=' + encodeURIComponent(email.value.trim().toLowerCase());   // go to the dashboard page
  });
})();
