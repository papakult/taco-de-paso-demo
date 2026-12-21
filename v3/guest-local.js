// Header artwork follows the venue's calendar, even when a guest is traveling.
const vegetableDays = {
  Mon:['tomato',347],Tue:['avocado',145],Wed:['onion',270],Thu:['peppers',178],
  Fri:['corn',41],Sat:['garlic',217],Sun:['chili',20]
};
const ribbonColors={
  20:['#822804','#ffd793'], 41:['#704404','#ffe499'],
  145:['#0c4316','#ffed95'],178:['#006567','#b7f9fa'],
  217:['#002c62','#acefff'],270:['#45096b','#ebc4ff'],
  328:['#5b154d','#fac7f5'],347:['#780f27','#ffe394'],
};
function mountGuestLocal(config) {
  const store=document.querySelector('.store');
  const panel=document.querySelector('.guest-local');
  const badge=document.querySelector('.holiday-label');
  const clock=panel.querySelector('time');
  const weather=panel.querySelector('.local-weather');
  const zone=config.point?.zone||localContext.station(config.weatherStation)[1];
  const params=new URLSearchParams(location.search);
  const example=params.has('preview')&&params.get('holiday');
  const labels={independence:'Día de la Independencia',thanksgiving:'Día de Acción de Gracias'};
  const ornamentTheme=config.menuTrim!=='plain'&&localContext.ornamentsEnabled(config)
    ? (localContext.hasOrnamentTheme(config.ornamentTheme)?config.ornamentTheme:localContext.defaults.ornamentTheme)
    : 'none';
  store.dataset.ornament=ornamentTheme;
  if(ornamentTheme==='photo'&&config.pattern)store.style.setProperty('--place-pattern','url("'+config.pattern+'")');
  const weekday=new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:zone});
  let observation;
  function decorate() {
    const sky = localContext.ornamentWeather(observation);
    store.dataset.ornamentWeather=sky;
    store.dataset.ornamentVariant=String(({clear:4,warm:1,cool:3,cloudy:5,rain:2})[sky]||1);
    if(ornamentTheme==='mandala'){
      const [art,tone]=vegetableDays[weekday.format(new Date())];
      if(store.dataset.weekdayArt!==art){
        store.dataset.weekdayArt=art;
        const [background,thread]=ribbonColors[tone];
        store.style.setProperty('--band-tone',background);
        store.style.setProperty('--band-thread',thread);
        store.style.setProperty('--mandala-art',`url("./assets/week/${art}.svg")`);
      }
    }
    const day=Object.hasOwn(labels,example)?example:localContext.holiday(new Date(),zone);
    store.dataset.holiday=day;
    badge.hidden=!day;
    badge.textContent=day?guestLanguage.tr(labels[day]):'';
    store.dataset.weather=config.weatherTheme&&observation?localContext.weatherMood(observation)||'mild':'';
  }
  function tick() {
    clock.textContent=new Intl.DateTimeFormat(guestLanguage.locale,{timeZone:zone,hour:'numeric',minute:'2-digit'}).format(new Date());
    decorate();
  }
  async function updateWeather() {
    try{
      observation=await localContext.weather(config.weatherStation);
      weather.textContent=observation.temperature===null ? guestLanguage.tr('Clima no disponible') : observation.temperature+' °C';
    }catch{
      observation=null;
      weather.textContent=guestLanguage.tr('Clima no disponible');
    }
    decorate();
  }
  tick();
  updateWeather();
  document.addEventListener('visibilitychange',tick);
  setInterval(tick,15000);
  setInterval(updateWeather,600000);
}
