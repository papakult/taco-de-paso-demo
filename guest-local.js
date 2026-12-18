/* The numbered web copies correspond to IMG <number>.png in the owner's Drive artwork. */
const weatherMandalas={
  clear:[
    178,181,199,208,222,284,295,318,319,321,323,324,333,345,346,359,361,364,368,370,
    371,375,377,381,388,395,
  ],
  warm:[
    16,18,21,166,171,175,177,189,201,210,211,221,224,273,274,276,277,278,279,
    280,281,282,283,286,287,288,289,290,291,292,293,294,296,297,298,299,300,301,302,
    307,308,309,310,311,312,314,322,325,326,334,335,336,337,340,341,343,344,347,348,
    350,352,353,354,355,357,362,365,366,367,372,374,378,379,380,382,383,385,387,390,
    392,393,394,397,398,
  ],
  cool:[
    172,215,303,304,306,313,315,317,373,376,384,386,389,396,17,
  ],
  cloudy:[
    161,164,168,169,170,173,176,179,180,182,183,184,187,188,190,191,192,193,194,195,
    196,197,200,202,204,205,206,207,212,213,214,216,217,218,220,223,328,330,331,332,
    338,349,
  ],
  rain:[
    160,162,163,165,174,185,186,203,219,272,285,305,316,320,327,329,339,342,351,356,
    360,363,
  ],
  neutral:[20],
};

// Dominant saturated hues sampled once from the local header artwork.
// Store the weather color on the venue and override it only while shuffling.
const mandalaTones=[
  [20,[16,169,17,18,204,21,213,276,279,283,284,286,297,312,336,340,343,348,350,357,370,371,372,374,385]],
  [178,[160,163,165,174,176,181,194,195,203,207,295,313,315,321,323,324,329,331,333,337,342,351,362,366,373,376,377,378,381,384,389,396]],
  [41,[161,173,182,187,280,281,282,290,292,293,294,298,299,300,301,302,307,308,309,310,314,317,318,319,322,325,341,344,352,353,354,355,375,379,382,386,392,394,"el-jefe"]],
  [217,[162,183,184,185,186,190,192,193,199,205,208,219,272,305,316,320,327,339,388]],
  [270,[274,277,356,360,363,397]],
  [347,[164,166,171,175,177,178,179,188,191,196,197,20,201,202,206,210,211,212,214,216,217,220,221,222,223,224,273,278,287,288,289,291,296,311,334,347,359,365,368,380,383,390,393,395,398]],
  [145,[168,170,172,200,215,303,304,306,328,330,332,338,349]],
  [328,[180,189,218,285,326,335,345,346,361,364,367,387]],
];
// The eight ribbon swatches are already shaded. Follow the active mandala.
const ribbonColors={
  20:['#822804','#ffd793'], 41:['#704404','#ffe499'],
  145:['#0c4316','#ffed95'],178:['#006567','#b7f9fa'],
  217:['#002c62','#acefff'],270:['#45096b','#ebc4ff'],
  328:['#5b154d','#fac7f5'],347:['#780f27','#ffe394'],
};
function setBandTone(target,id){
  const tone=mandalaTones.find(([,numbers])=>numbers.includes(id))?.[0]??270;
  const [background,thread]=ribbonColors[tone];
  target.style.setProperty('--band-tone',background);
  target.style.setProperty('--band-thread',thread);
}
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
  let currentMandala;
  let observation;
  function decorate() {
    const sky = localContext.ornamentWeather(observation);
    const dayIndex=Math.floor(Date.parse(dailySpecial.dayKey()+'T00:00:00Z')/86400000);
    const choices=weatherMandalas[sky]||weatherMandalas.neutral;
    const week=Math.floor((dayIndex + 3) / 7);
    const brandedWeek=/^el jefe tacos$/i.test((config.name || '').trim()) && week % 4 === 1;
    const nextMandala=brandedWeek ? 'el-jefe' : choices[week % choices.length];
    store.dataset.ornamentWeather=sky;
    if(ornamentTheme==='mandala'&&currentMandala!==nextMandala) {
      currentMandala=nextMandala;
      setBandTone(store,nextMandala);
      store.style.setProperty('--mandala-art',`url("./assets/header/mandala-${nextMandala}.webp")`);
    }
    store.dataset.ornamentVariant=String(({clear:4,warm:1,cool:3,cloudy:5,rain:2})[sky]||dayIndex%4+1);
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
