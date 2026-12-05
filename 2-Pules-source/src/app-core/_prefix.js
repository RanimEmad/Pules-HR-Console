/* Escapes text before it goes into HTML (stops XSS). Defined first so every function can use it. */
window.escHtml = t => String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* Pules dashboard logic - all inline <script> blocks of the original file, in the same order. */

/* ===== script block 1: (no id) ===== */
(function(){
