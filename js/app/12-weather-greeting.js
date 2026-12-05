/* ===== script block 12: weather-greeting-phrase ===== */
/* The sentence under "Good Morning" follows the selected weather (EN/AR, follows the language button). */
(function(){
  var hero=document.getElementById('heroBanner'), sub=document.querySelector('.hb-sub');
  if(!hero||!sub) return;
  var P={
    sunny:{en:'Sunny and bright \u2014 small steps, big progress!',ar:'\u0627\u0644\u062c\u0648 \u0645\u0634\u0645\u0633 \u2014 \u062e\u0637\u0648\u0627\u062a \u0635\u063a\u064a\u0631\u0629 \u0648\u062a\u0642\u062f\u0651\u0645 \u0643\u0628\u064a\u0631!'},
    partly:{en:'Sun and clouds \u2014 keep a steady pace today.',ar:'\u0634\u0645\u0633 \u0648\u063a\u064a\u0648\u0645 \u2014 \u062e\u0644\u0651\u064a\u0643\u064a \u0639\u0644\u0649 \u0646\u0641\u0633 \u0627\u0644\u0648\u062a\u064a\u0631\u0629 \u0627\u0644\u064a\u0648\u0645.'},
    cloudy:{en:'A calm, cloudy day \u2014 perfect for deep focus.',ar:'\u064a\u0648\u0645 \u063a\u0627\u0626\u0645 \u0648\u0647\u0627\u062f\u0626 \u2014 \u0645\u062b\u0627\u0644\u064a \u0644\u0644\u062a\u0631\u0643\u064a\u0632.'},
    rainy:{en:'Rainy day \u2014 a cozy time to focus. Keep going!',ar:'\u064a\u0648\u0645 \u0645\u0627\u0637\u0631 \u2014 \u0648\u0642\u062a \u062f\u0627\u0641\u0626 \u0644\u0644\u062a\u0631\u0643\u064a\u0632. \u0643\u0645\u0651\u0644\u064a!'},
    windy:{en:'A windy day \u2014 stay steady and keep going!',ar:'\u062c\u0648 \u0639\u0627\u0635\u0641 \u2014 \u062e\u0644\u0651\u064a\u0643\u064a \u062b\u0627\u0628\u062a\u0629 \u0648\u0643\u0645\u0651\u0644\u064a!'},
    night:{en:'Quiet evening \u2014 well done today!',ar:'\u0645\u0633\u0627\u0621 \u0647\u0627\u062f\u0626 \u2014 \u0645\u0627 \u0642\u0635\u0651\u0631\u062a\u064a \u0627\u0644\u064a\u0648\u0645!'}
  };
  function apply(){
    var k=Object.keys(P).filter(function(x){return hero.classList.contains('weather-'+x);})[0];
    if(!k) return;
    sub.dataset.en=P[k].en; sub.dataset.ar=P[k].ar;
    var ar=(typeof currentLang!=='undefined' && currentLang==='ar');
    sub.textContent=ar?P[k].ar:P[k].en;
  }
  new MutationObserver(apply).observe(hero,{attributes:true,attributeFilter:['class']});
  apply();
})();

;

