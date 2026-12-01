function mountGuestLocal(config) {
  const store=document.querySelector('.store');
  const panel=document.querySelector('.guest-local');
  const badge=document.querySelector('.holiday-label');
  const clock=panel.querySelector('time');
  const weather=panel.querySelector('.local-weather');
  const zone=localContext.station(config.weatherStation)[1];
  const params=new URLSearchParams(location.search);
  const example=params.has('preview')&&params.get('holiday');
  const labels={independence:'Día de la Independencia',thanksgiving:'Día de Acción de Gracias'};
  let observation;
  function decorate() {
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
  setInterval(tick,15000);
  setInterval(updateWeather,600000);
}
