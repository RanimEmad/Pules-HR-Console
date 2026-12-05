/* ===== script block 6: (no id) ===== */
(function setupHeroWeather(){
  const card=document.getElementById('heroWeatherCard');
  const hero=document.getElementById('heroBanner');
  if(!card||!hero)return;
  const states=[
    {key:'cloudy',temp:'10°C',state:'Cloudy'},
    {key:'partly',temp:'19°C',state:'Partly Cloudy'},
    {key:'sunny',temp:'25°C',state:'Sunny'},
    {key:'rainy',temp:'5°C',state:'Rainy'},
    {key:'windy',temp:'15°C',state:'Windy'}
  ];
  let index=0;
  function applyWeather(){
    const w=states[index];
    const weatherClasses=['weather-sunny','weather-cloudy','weather-partly','weather-rainy','weather-windy','weather-night'];
    hero.classList.remove(...weatherClasses);
    hero.classList.add('weather-'+w.key);
    /* Keep the selected weather theme across the complete dashboard canvas. */
    document.body.classList.remove(...weatherClasses);
    document.body.classList.add('weather-'+w.key);
    const mainArea=document.querySelector('.main-area');
    if(mainArea){mainArea.classList.remove(...weatherClasses);mainArea.classList.add('weather-'+w.key);}
    const homePage=document.getElementById('page-home');
    if(homePage){homePage.classList.remove(...weatherClasses);homePage.classList.add('weather-'+w.key);}
    document.getElementById('weatherTemp').textContent=w.temp;
    document.getElementById('weatherState').textContent=w.state;
    card.setAttribute('aria-label','Weather: '+w.state+'. Tap to change weather');
  }
  applyWeather();
  card.addEventListener('click',()=>{ index=(index+1)%states.length; applyWeather(); });
})();

;

