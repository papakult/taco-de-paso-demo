function mountGuestLocal(config) {
  const store=document.querySelector('.store');
  const panel=document.querySelector('.guest-local');
  const badge=document.querySelector('.holiday-label');
  const toggle=panel.querySelector('button');
  const toggleState=toggle.querySelector('.weather-toggle-state');
  const clock=panel.querySelector('time');
  const weather=panel.querySelector('.local-weather');
  const zone=localContext.station(config.weatherStation)[1];
  const params=new URLSearchParams(location.search);
  const example=params.has('preview')&&params.get('holiday');
  const labels={independence:'Día de la Independencia',thanksgiving:'Día de Acción de Gracias'};
  const preference='taco-guest-weather-theme';
  let selected;
  try{selected=localStorage.getItem(preference)}catch{}
  let enabled=selected===null||selected===undefined?Boolean(config.weatherTheme):selected==='on';
  let observation;
  function decorate() {
    const day=Object.hasOwn(labels,example)?example:localContext.holiday(new Date(),zone);
    store.dataset.holiday=day;
    badge.hidden=!day;
    badge.textContent=day?guestLanguage.tr(labels[day]):'';
    const mood=enabled&&observation?localContext.weatherMood(observation)||'mild':'';
    store.dataset.weather=mood;
    toggle.setAttribute('aria-pressed',String(Boolean(mood)));
    toggleState.textContent=guestLanguage.tr(mood?'Activado':'Desactivado');
  }
  function tick() {
    clock.textContent=new Intl.DateTimeFormat(guestLanguage.locale,{timeZone:zone,hour:'numeric',minute:'2-digit'}).format(new Date());
    decorate();
  }
  async function updateWeather() {
    try{
      observation=await localContext.weather(config.weatherStation);
      weather.textContent=[
        observation.temperature===null?'':observation.temperature+' °C',
        observation.humidity===null?'':`${guestLanguage.tr('Humedad')} ${observation.humidity}%`,
      ].filter(Boolean).join(' · ');
    }catch{
      observation=null;
      weather.textContent=guestLanguage.tr('Clima no disponible');
    }
    toggle.disabled=!observation;
    decorate();
  }
  toggle.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem(preference,enabled?'on':'off')}catch{}
    decorate();
  });
  tick();
  updateWeather();
  setInterval(tick,15000);
  setInterval(updateWeather,600000);
}
