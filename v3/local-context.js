/* Shared by the guest view and both owner panels. */
const localContext = (() => {
  const stations = {
    lax: ['Los Angeles, CA', 'America/Los_Angeles', 'KLAX'],
    bur: ['Burbank, CA', 'America/Los_Angeles', 'KBUR'],
    lgb: ['Long Beach, CA', 'America/Los_Angeles', 'KLGB'],
    sna: ['Santa Ana, CA', 'America/Los_Angeles', 'KSNA'],
    san: ['San Diego, CA', 'America/Los_Angeles', 'KSAN'],
    sfo: ['San Francisco, CA', 'America/Los_Angeles', 'KSFO'],
    sea: ['Seattle, WA', 'America/Los_Angeles', 'KSEA'],
    las: ['Las Vegas, NV', 'America/Los_Angeles', 'KLAS'],
    phx: ['Phoenix, AZ', 'America/Phoenix', 'KPHX'],
    den: ['Denver, CO', 'America/Denver', 'KDEN'],
    dfw: ['Dallas, TX', 'America/Chicago', 'KDFW'],
    iah: ['Houston, TX', 'America/Chicago', 'KIAH'],
    ord: ['Chicago, IL', 'America/Chicago', 'KORD'],
    atl: ['Atlanta, GA', 'America/New_York', 'KATL'],
    mia: ['Miami, FL', 'America/New_York', 'KMIA'],
    nyc: ['New York, NY', 'America/New_York', 'KJFK'],
    bos: ['Boston, MA', 'America/New_York', 'KBOS'],
    hnl: ['Honolulu, HI', 'Pacific/Honolulu', 'PHNL'],
    anc: ['Anchorage, AK', 'America/Anchorage', 'PANC'],
  };
  const ornamentThemes={mandala:'Mandala Mix',mexico:'México · mosaico',japan:'Japón · ondas',morocco:'Marruecos · rombos',none:'Sin ornamento'};
  const defaults = {city:'', weatherStation:'lax', weatherTheme:false,weatherOrnaments:true,ornamentTheme:'mandala'};
  const hasOrnamentTheme=key=>Object.hasOwn(ornamentThemes,key);
  const ornamentsEnabled=state=>state.weatherOrnaments!==false&&state.ornamentTheme!=='none';
  const hasStation = key => Object.hasOwn(stations,key);
  const station = key => stations[hasStation(key) ? key : defaults.weatherStation];
  function dateInfo(date, zone) {
    const local = new Intl.DateTimeFormat('en-US',{
      timeZone:zone, month:'numeric', day:'numeric', weekday:'short',
    }).formatToParts(date);
    const value = field => local.find(part=>part.type===field).value;
    return {month:Number(value('month')),day:Number(value('day')),weekday:value('weekday')};
  }
  function holiday(date, zone) {
    const {month,day,weekday}=dateInfo(date,zone);
    if(month===7&&day===4)return 'independence';
    if(month===11&&weekday==='Thu'&&day>=22&&day<=28)return 'thanksgiving';
    return '';
  }
  function weatherMood(weather) {
    if(!weather)return '';
    if(weather.temperature!==null&&weather.temperature>=28)return 'warm';
    if(weather.temperature!==null&&weather.temperature<=15)return 'cool';
    if(weather.humidity!==null&&weather.humidity>=75)return 'humid';
    return '';
  }
  function ornamentWeather(weather) {
    if(!weather)return 'neutral';
    if(weather.condition==='wet')return 'rain';
    if(weather.condition==='cold')return 'cool';
    if(weather.condition==='cloudy')return 'cloudy';
    if(weather.temperature!==null&&weather.temperature>=26)return 'warm';
    if(weather.temperature!==null&&weather.temperature<=15)return 'cool';
    return 'clear';
  }
  function skyCondition(properties) {
    const description = [properties?.textDescription,...(properties?.presentWeather||[]).map(item=>item.weather)].join(' ');
    if(/rain|drizzle|thunder|shower/i.test(description))return 'wet';
    if(/snow|sleet|ice pellets|freezing fog/i.test(description))return 'cold';
    if(/cloudy|overcast|fog/i.test(description)||properties?.cloudLayers?.some(layer=>['BKN','OVC','VV'].includes(layer.amount)))return 'cloudy';
    return '';
  }
  async function weather(key) {
    const code=station(key)[2];
    const cacheKey='taco-weather-v2-'+code;
    try{
      const hit=JSON.parse(localStorage.getItem('fts3:'+ cacheKey)||'null');
      if(hit&&Date.now()-hit.saved<600000)return hit.weather;
    }catch{}
    const response=await fetch('https://api.weather.gov/stations/'+code+'/observations/latest',{
      signal:AbortSignal.timeout(6500),
    });
    if(!response.ok)throw Error('Weather unavailable');
    const {properties}=await response.json();
    const timestamp=Date.parse(properties?.timestamp);
    if(!Number.isFinite(timestamp)||Date.now()-timestamp>10800000)throw Error('Weather unavailable');
    const number=value=>Number.isFinite(value)?Math.round(value):null;
    const result={temperature:number(properties?.temperature?.value),humidity:number(properties?.relativeHumidity?.value),condition:skyCondition(properties)};
    if(result.temperature===null&&result.humidity===null&&!result.condition)throw Error('Weather unavailable');
    try{localStorage.setItem('fts3:'+ cacheKey,JSON.stringify({saved:Date.now(),weather:result}))}catch{}
    return result;
  }
  return {stations,defaults,ornamentThemes,hasOrnamentTheme,ornamentsEnabled,hasStation,station,holiday,weatherMood,ornamentWeather,weather};
})();

function localSettings(state, city, t, esc) {
  const current = localContext.station(state.weatherStation);
  const ornamentsOn=localContext.ornamentsEnabled(state);
  const theme=state.ornamentTheme==="none" ? localContext.defaults.ornamentTheme : state.ornamentTheme;
  return `<section class="local-settings" aria-labelledby="local-settings-title">
    <h2 id="local-settings-title">${t('Ciudad, hora y clima')}</h2>
    <label>${t('Ciudad que aparece en el menú')} <input id="local-city" maxlength="80" value="${esc(state.city || '')}" placeholder="${esc(city)}"></label>
    <label>${t('Estación cercana y zona horaria')}
      <select id="weather-station">${Object.entries(localContext.stations).map(([key, [name]]) =>
        `<option value="${key}" ${name===current[0]?'selected':''}>${esc(name)}</option>`).join('')}</select>
    </label>
    <label class="local-check">
      <input type="checkbox" role="switch" id="weather-ornaments" aria-describedby="weather-ornaments-help" ${ornamentsOn?'checked':''}>
      ${t('Mostrar adornos según el clima')}
    </label>
    <p id="weather-ornaments-help">${t('Al apagarlo, se quitan los adornos de la parte superior del menú.')}</p>
    <label>${t('Ornamento de portada')}
      <select id="ornament-theme" ${ornamentsOn?'':'disabled'}>${Object.entries(localContext.ornamentThemes).filter(([key])=>key!=='none').map(([key,label])=>
        `<option value="${key}" ${key===(theme||localContext.defaults.ornamentTheme)?'selected':''}>${esc(t(label))}</option>`).join('')}</select>
    </label>
    <label class="local-check"><input type="checkbox" id="weather-theme" ${state.weatherTheme?'checked':''}> ${t('Activar diseño según el clima')}</label>
    <p><span data-local-clock></span> <span data-local-weather></span> <a href="https://www.weather.gov/" rel="noopener" target="_blank">NWS</a></p>
    <p>${t('La temperatura y la humedad se actualizan desde la estación que elijas.')}</p>
  </section>`;
}

function mountLocalSettings(root, state, locale, t) {
  const panel=root.querySelector('.local-settings');
  if(!panel)return;
  const zone=panel.querySelector('#weather-station');
  const clock=panel.querySelector('[data-local-clock]');
  const weather=panel.querySelector('[data-local-weather]');
  const updateClock=()=>{
    clock.textContent=new Intl.DateTimeFormat(locale,{
      timeZone:localContext.station(zone.value)[1],hour:'numeric',minute:'2-digit',
    }).format(new Date());
  };
  const updateWeather=async()=>{
    const key=zone.value;
    weather.textContent='…';
    try{
      const data=await localContext.weather(key);
      if(zone.value!==key)return;
      weather.textContent=[
        data.temperature===null?'':data.temperature+' °C',
        data.humidity===null?'':data.humidity+'% '+t('humedad'),
      ].filter(Boolean).join(' · ');
    }catch{if(zone.value===key)weather.textContent=t('Clima no disponible');}
  };
  panel.querySelector('#local-city').addEventListener('input',event=>{state.city=event.target.value;});
  zone.addEventListener('change',()=>{state.weatherStation=zone.value;updateClock();updateWeather();});
  const ornamentPicker=panel.querySelector('#ornament-theme');
  ornamentPicker.addEventListener('change',event=>{state.ornamentTheme=event.target.value;});
  panel.querySelector('#weather-ornaments').addEventListener('change',event=>{
    state.weatherOrnaments=event.target.checked;
    if(state.weatherOrnaments&&state.ornamentTheme==='none')state.ornamentTheme=ornamentPicker.value;
    ornamentPicker.disabled=!state.weatherOrnaments;
  });
  panel.querySelector('#weather-theme').addEventListener('change',event=>{state.weatherTheme=event.target.checked;});
  const clockTimer=setInterval(()=>{
    if(!panel.isConnected){clearInterval(clockTimer);return}
    updateClock();
  },15000);
  updateClock();
  updateWeather();
}
