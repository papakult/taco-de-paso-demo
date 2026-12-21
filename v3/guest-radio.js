'use strict';

const ftsSong='./assets/radio/fts-barrio.mp3';
// The station publishes this 24/7 URL for direct listening in audio players.
const tuneriaStation=['Tuneria 24/7','https://tuneria.fm/flux/tuneria.mp3'];
// Independent live stations for personal listening. Track IDs are separate
// Tuneria song previews, never a substitute for a continuous genre stream.
const guestGenres = [
  // https://brisatropical.com/es and https://zeno.fm/radio/la-explosion-latina-radio-station-con-dj-boricua/
  {label:'Latin',station:['La Brisa Tropical','https://usa21.fastcast4u.com:1090/stream'],
    backup:['La Explosión Latina','https://stream.zeno.fm/8qx33z9ccxhvv'],track:'723bbc26-3275-4a8a-8dde-9d41a2fd1dd8'},
  // https://cliamp.stream/ publishes both the House and Lo-Fi player URLs.
  {label:'House',station:['NCS House','https://radio.cliamp.stream/ncs-house/stream'],
    backup:['DanceNova Radio','https://a3.asurahosting.com/listen/dance_house_hits/radio-192.mp3'],track:'3980e262-e19e-4ffc-bb41-f6384c8539d9'},
  // https://www.jazz24.org/ways-to-listen/ and https://www.radioswissjazz.ch/de/empfang/internet
  {label:'Jazz',station:['Jazz24','https://knkx-live-a.edge.audiocdn.com/6285_128k'],
    backup:['Radio Swiss Jazz','https://stream.srg-ssr.ch/srgssr/rsj/mp3/128'],track:'99413dc0-7252-4248-9038-a444aa06b4ac'},
  {label:'Lo-Fi',station:['CLIAMP Lofi','https://radio.cliamp.stream/lofi/stream'],
    backup:['Lofi Hip Hop Radio','https://stream.zeno.fm/0r0xa792kwzuv'],track:'d04e61b8-8826-4471-86de-616cf1846bdb'},
  // https://developers.radiofrance.fr/doc/tutorial-by-example/list-locals-and-webradios
  {label:'Reggae',station:['FIP Reggae','https://icecast.radiofrance.fr/fipreggae-midfi.mp3?id=openapi'],
    backup:['La Grosse Radio Reggae','https://hd.lagrosseradio.info/lagrosseradio-reggae-064.mp3'],track:'77dca8b7-2d83-4b82-8a69-794b084458bc'},
];
const guestStations = [
  ['FTS Radio',ftsSong],
  ['Latina Reggaeton','https://latinareggaeton.ice.infomaniak.ch/latinareggaeton.mp3'],
  ['Clásicos Reggaeton 24/7','https://stream.zeno.fm/2g1qkn4cbpeuv'],
  ['KCRW 89.9','https://streams.kcrw.com/kcrw_mp3'],
  ['KXLU 88.9','https://kxlu.streamguys1.com/kxlu-hi'],
  ['Classical California KUSC','https://playerservices.streamtheworld.com/api/livestream-redirect/KUSCMP128.mp3'],
  ...guestGenres.map(g=>g.station),
  tuneriaStation,
];

function setupGuestRadio(app) {
  const button = app.querySelector('#guest-radio');
  if(!button)return;
  const player = app.querySelector('#guest-radio-stream');
  const status = app.querySelector('#guest-radio-status');
  const retry=document.createElement('button');
  retry.type='button';
  retry.textContent=guestLanguage.tr('La radio no está disponible. Toca para volver a intentar.');
  retry.onclick=()=>{if(!requested){button.focus({preventScroll:true});play()}};
  status.append(retry);
  const stationName = app.querySelector('#guest-radio-name');
  const tools = button.closest('.guest-radio-tools');
  for(const b of app.querySelectorAll('.guest-radio-step,button[data-cover]')){
    const two=b.classList.contains('guest-radio-step');
    const forward=b.id==='guest-radio-next'||b.dataset.cover==='1';
    const path=two?'M11 6l-6 6 6 6 M19 6l-6 6 6 6':'M15 6l-6 6 6 6';
    b.innerHTML='<svg class="step-mark" aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'" transform="'+(forward?'rotate(180 12 12)':'rotate(0)')+'"/></svg>';
  }
  const ad=document.createElement('span');
  ad.className='fts-spot';ad.hidden=true;ad.setAttribute('role','status');
  tools.append(ad);
  const x=(es,en,ru)=>({es,en,ru})[guestLanguage.code]||es;
  let station=0,requested=false,generation=0,channel={},fallback=false;
  const stationKey='fts:radio:station:'+(new URLSearchParams(location.search).get('listing')||'default');
  try{
    const saved=sessionStorage.getItem('fts3:'+ stationKey);
    station=Math.max(0,guestStations.findIndex(([name])=>name===saved));
  }catch{}
  const genre=()=>guestGenres.find(g=>g.station===guestStations[station]);
  function currentStream(){
    return (fallback&&genre()?.backup)||guestStations[station];
  }
  function toggleStation(target){
    const listening=guestStations[station]===target&&requested;
    if(requested)stop();
    if(listening)return;
    station=guestStations.indexOf(target);
    play();
  }
  // Only an explicit play action can take over from another tab. A delayed
  // response or a fallback must never steal playback back from the new tab.
  let peers,lastStart=0;
  function watchPlayback(){
    try{
      if(peers)return;
      peers=new BroadcastChannel('fts:radio:'+location.pathname.replace(/index\.html$/,''));
      peers.onmessage=({data})=>{
        if(!Number.isFinite(data)||data<=lastStart)return;
        if(requested)stop();
        ornaments.closeTrack();
      };
    }catch{} // Playback still works if browser storage is restricted.
  }
  function claimPlayback(){
    watchPlayback();
    if(peers){
      lastStart=performance.timeOrigin+performance.now();
      peers.postMessage(lastStart);
    }
  }
  const ornaments=setupRadioOptions(stationName,()=>{stop();watchPlayback()},x,toggleStation,claimPlayback);
  let showTimer,hideTimer,streamTimer,speech,volume;
  let buffering=false;
  function setBuffering(value){
    buffering=value;
    button.setAttribute('aria-busy',String(value));
  }
  const live=()=>station===0&&requested&&!player.paused&&!buffering;
  const join=document.createElement('button');
  join.className='radio-join';join.type='button';join.hidden=true;
  join.textContent=x('Escuchar la estación del negocio','Play this location’s stream','Включить эфир заведения');
  tools.append(join);
  join.onclick=()=>{stop();station=0;play()};
  const mix=document.createElement('button');
  mix.className='radio-join radio-mix';mix.type='button';mix.hidden=true;
  mix.textContent=x('Escuchar el mix de FTS','Play the FTS mix','Включить микс FTS');
  status.after(mix);
  let stationBeforeMix=null;
  mix.onclick=()=>{
    button.focus({preventScroll:true});
    stop();stationBeforeMix=station;station=0;fallback=true;play();
  };
  window.addEventListener('offline',()=>{mix.hidden=true});
  function watchdog(){
    const id=generation;
    if(!requested||streamTimer)return;
    streamTimer=setTimeout(()=>{streamTimer=null;if(id===generation)fail()},12000);
  }
  function disarm(){clearTimeout(streamTimer);streamTimer=null}
  function updateLabel(){
    const [name]=currentStream();
    ornaments.setLive(requested?guestStations[station]:null,name);
    const own=!station&&!fallback&&!!channel.stream&&(!requested||player.getAttribute('src')===channel.stream);
    join.hidden=!(!station&&requested&&channel.stream&&!own);
    stationName.textContent=(own?x('FTS · En vivo','FTS · Live','FTS · Свой эфир'):name)+(station===0&&fallback?x(' · Música local',' · Local mix',' · Локальный микс'):'');
  }
  function hideSpot(){
    clearTimeout(hideTimer);ad.hidden=true;ad.textContent='';
    if(speech){speech.onend=speech.onerror=null;speech=null;window.speechSynthesis.cancel()}
    if(volume!==undefined){player.volume=volume;volume=undefined}
  }
  function clearSpots(){
    clearTimeout(showTimer);showTimer=null;hideSpot();
  }
  function scheduleSpot(ms){
    if(!live()||!channel.text||showTimer)return;
    showTimer=setTimeout(()=>{
      showTimer=null;
      if(!live())return;
      scheduleSpot(channel.interval*60000);
      if(document.hidden||player.muted||!player.volume)return;
      ad.lang=channel.lang;
      ad.textContent=channel.text;ad.hidden=false;
      hideTimer=setTimeout(hideSpot,18000);
      const synth=window.speechSynthesis;
      if(!synth||synth.speaking||synth.pending||!window.SpeechSynthesisUtterance)return;
      const voice=synth.getVoices().find(v=>v.localService&&v.lang.slice(0,2)===channel.lang.slice(0,2));
      if(!voice)return;
      const line=new SpeechSynthesisUtterance(channel.text);
      line.lang=channel.lang;line.voice=voice;
      line.onstart=()=>{if(speech===line){volume=player.volume;player.volume=volume*.18}};
      line.onend=line.onerror=()=>{
        if(speech!==line)return;
        speech=null;
        if(volume!==undefined){player.volume=volume;volume=undefined}
      };
      speech=line;
      try{synth.speak(line)}catch{line.onerror()}
    },ms);
  }
  if(typeof pointId==='string'&&pointId&&typeof ownerURL==='string'){
    fetch(ownerURL+'/api/radio?listing='+encodeURIComponent(pointId),{
      credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(6000)
    }).then(r=>r.ok?r.json():null).then(data=>{
      if(!data||data.listing!==pointId)return;
      channel=data;
      // If the guest started the local mix during loading, offer an explicit switch.
      updateLabel();
      scheduleSpot(6000);
    }).catch(()=>{});
  }
  function stop(){
    ++generation;requested=false;button.setAttribute('aria-pressed','false');
    status.hidden=mix.hidden=true;
    ornaments.pause();
    disarm();setBuffering(false);clearSpots();
    player.pause();player.removeAttribute('src');player.load();
    // Keep retry and the next page load on the original station if the
    // guest switched to the FTS file but it couldn't start either.
    if(stationBeforeMix!==null){station=stationBeforeMix;stationBeforeMix=null}
    fallback=false;updateLabel();
  }
  function fail(allowBackup=true){
    if(!requested)return;
    // Only try an alternate once. A manual retry starts with the primary stream.
    if(allowBackup&&!fallback&&((station===0&&player.getAttribute('src')!==ftsSong)||genre()?.backup)){
      fallback=true;clearSpots();ornaments.pause();play();return;
    }
    stop();status.hidden=false;mix.hidden=!station||!allowBackup||!navigator.onLine;
  }
  async function play(){
    if(!requested)claimPlayback();
    ornaments.closeTrack();
    status.hidden=mix.hidden=true;const id=++generation;requested=true;
    // Some browsers only populate local voices asynchronously after the first request.
    if(station===0)window.speechSynthesis?.getVoices();
    const custom=station===0&&!fallback&&channel.stream?.startsWith('https://');
    const src=custom?channel.stream:currentStream()[1];
    disarm();setBuffering(true);watchdog();
    player.loop=src===ftsSong;
    if(player.getAttribute('src')!==src)player.src=src;
    updateLabel();button.setAttribute('aria-pressed','true');
    try{await player.play()}catch(error){
      if(id!==generation)return;
      // A pause during buffering rejects play() before the pause event arrives.
      // It must cancel the user's request, not start the backup station.
      if(error.name==='AbortError'&&player.paused&&!player.error){stop();return}
      fail(error.name!=='NotAllowedError');
    }
  }
  function step(n){
    const resume=requested;
    if(resume)stop();
    station=(station+n+guestStations.length)%guestStations.length;
    status.hidden=mix.hidden=true;updateLabel();
    if(resume)play();
  }
  player.onplaying=()=>{
    if(!requested||player.paused||player.readyState<3)return;
    stationBeforeMix=null;
    disarm();setBuffering(false);updateLabel();scheduleSpot(6000);ornaments.start();
  };
  player.onwaiting=()=>{if(requested&&player.readyState<3){setBuffering(true);clearSpots();ornaments.pause();watchdog()}};
  player.onstalled=()=>{if(player.readyState<3)player.onwaiting()};
  player.onpause=()=>{
    // Ignore events from a previous source and let error/ended handle stream loss.
    if(requested&&player.paused&&!player.error&&!player.ended)stop();
  };
  player.onerror=()=>{if(requested&&player.error)fail()};
  player.onended=()=>{if(requested&&player.ended)fail()};
  button.onclick=()=>requested?stop():play();
  app.querySelector('#guest-radio-prev').onclick=()=>step(-1);
  app.querySelector('#guest-radio-next').onclick=()=>step(1);
  window.addEventListener('pagehide',()=>{
    stop();
    try{sessionStorage.setItem('fts3:'+ stationKey,guestStations[station][0])}catch{}
    peers?.close();peers=null;
  });
  updateLabel();
}

function setupRadioOptions(stationName,startPreview,x,toggleStation,claimPlayback) {
  const store=stationName.closest('.store');
  const header=stationName.closest('.store-top');
  const enabled=()=>document.documentElement.dataset.ftsTrim!=='plain'&&store.dataset.ornament==='mandala'&&typeof weatherMandalas!=='undefined';
  const key='fts-radio-mandala-minutes';
  let minutes=matchMedia('(prefers-reduced-motion: reduce)').matches?0:5;
  try{
    const saved=localStorage.getItem('fts3:'+ key);
    if(['0','5','30'].includes(saved))minutes=Number(saved);
  }catch{}
  let playing=false,timer,loading;
  function rotate(){
    if(!enabled()||!header.isConnected){pause();return}
    const sky=store.dataset.ornamentWeather;
    const group=weatherMandalas[sky];
    const current=getComputedStyle(header).getPropertyValue('--mandala-art');
    const choices=(group?.length>1?group:Object.values(weatherMandalas).flat())
      .filter(id=>!current.includes('mandala-'+id+'.webp'));
    if(!choices.length)return;
    const id=choices[Math.floor(Math.random()*choices.length)];
    const image=loading=new Image();
    image.onload=()=>{
      if(image===loading&&enabled()&&sky===store.dataset.ornamentWeather){
        setBandTone(header,id);
        header.style.setProperty('--mandala-art','url("./assets/header/mandala-'+id+'.webp")');
      }
    };
    image.src='./assets/header/mandala-'+id+'.webp';
  }
  function pause(){
    playing=false;
    clearInterval(timer);timer=null;loading=null;
    // Let the header inherit the owner's weather art again.
    header.style.removeProperty('--mandala-art');
    header.style.removeProperty('--band-tone');
    header.style.removeProperty('--band-thread');
  }
  function start(){
    playing=true;
    if(minutes&&enabled()&&!timer)timer=setInterval(rotate,minutes*60000);
  }
  const title=x('Opciones de radio','Radio options','Настройки радио');
  const trigger=document.createElement('button');
  trigger.className='radio-options-trigger';trigger.type='button';
  trigger.setAttribute('aria-haspopup','dialog');trigger.title=title;
  trigger.setAttribute('aria-labelledby','guest-radio-name radio-options-title');
  stationName.before(trigger);trigger.append(stationName);
  const track=x('Canción','Track','Трек');
  const liveLabel=x('En vivo','Live','Эфир');
  const stopLabel=x('Detener','Stop','Стоп');
  const playIcon='<svg class="live-icon" viewBox="0 0 24 24" aria-hidden="true"><path class="listen" d="M5 3v18l15-9z"/><path class="halt" d="M5 5h14v14H5z"/></svg>';
  const panel=document.createElement('dialog');
  panel.className='radio-options';
  panel.setAttribute('aria-labelledby','radio-options-title');
  panel.innerHTML=`
    <header><h2 id="radio-options-title">${title}</h2><form method="dialog"><button type="submit" aria-label="${x('Cerrar','Close','Закрыть')}">×</button></form></header>
    <button class="tuneria-live" type="button" aria-pressed="false">
      ${playIcon}<strong>Tuneria 24/7</strong><span></span>
    </button>
    <h3>${x('Radio por género','Radio by genre','Радио по жанрам')}</h3>
    <div class="radio-genres">${guestGenres.map(({label,station},index)=>`
      <div class="radio-genre">
        <button type="button" data-genre="${index}" aria-pressed="false">
          ${playIcon}<span><strong>${label}</strong><small>${station[0]}</small></span>
        </button>
        <button type="button" data-track="${index}" aria-expanded="false" aria-label="${track} · ${label} · Tuneria">
          <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M8 14V5l9-2v9"/><circle cx="5" cy="14" r="3"/><circle cx="14" cy="12" r="3"/></svg>${track}
        </button>
      </div>`).join('')}</div>
    <fieldset>
      <legend>${x('Cambiar mandalas mientras suena la radio','Shuffle mandalas while the radio plays','Менять узоры в шапке, пока играет радио')}</legend>
      <div>${[[5,x('5 min','5 min','5 мин')],[30,x('30 min','30 min','30 мин')],[0,x('No','Off','Выкл.')]].map(([n,label])=>
        `<label><input type="radio" name="mandalas" value="${n}" ${n===minutes?'checked':''}><span>${label}</span></label>`
      ).join('')}</div>
    </fieldset>`;
  document.body.append(panel);
  const listen=panel.querySelector('.tuneria-live');
  const presets=new Map([[listen,tuneriaStation]]);
  for(const button of panel.querySelectorAll('[data-genre]')){
    presets.set(button,guestGenres[Number(button.dataset.genre)].station);
  }
  function setLive(active,name){
    for(const [button,source] of presets){
      const on=source===active;
      button.setAttribute('aria-pressed',String(on));
      if(button===listen)button.querySelector('span').textContent=on?stopLabel:liveLabel;
      else{
        const label=button.querySelector('strong').textContent;
        const station=on?name:source[0];
        button.querySelector('small').textContent=station;
        button.setAttribute('aria-label',`${on?stopLabel:liveLabel} · ${label} · ${station}`);
      }
    }
  }
  for(const [button,source] of presets){
    button.onclick=()=>{
      closeTrack();
      toggleStation(source);
      panel.close();
    };
  }
  function closeTrack(){
    panel.querySelector('iframe')?.remove();
    panel.querySelector('[aria-expanded="true"]')?.setAttribute('aria-expanded','false');
  }
  panel.addEventListener('close',closeTrack);
  // Merely opening the embedded player does not start the preview. Wait
  // until the user actually interacts with the cross-origin frame.
  window.addEventListener('blur',()=>setTimeout(()=>{
    const frame=panel.querySelector('iframe');
    if(frame&&document.activeElement===frame)claimPlayback();
  },0));
  window.addEventListener('popstate',()=>{if(panel.open)panel.close()});
  window.addEventListener('pagehide',closeTrack);
  for(const button of panel.querySelectorAll('[data-track]')){
    button.onclick=()=>{
      const expanded=button.getAttribute('aria-expanded')==='true';
      closeTrack();
      if(expanded)return;
      startPreview();
      const {label,track:id}=guestGenres[Number(button.dataset.track)];
      const frame=document.createElement('iframe');
      frame.title=`Tuneria · ${label} · ${track}`;
      frame.allow='encrypted-media';
      frame.referrerPolicy='origin';
      frame.src='https://tuneria.fm/embed/t/'+id;
      button.setAttribute('aria-expanded','true');
      button.parentElement.append(frame);
      button.parentElement.scrollIntoView({block:'nearest'});
    };
  }
  trigger.onclick=()=>{
    panel.scrollTop=0;
    panel.querySelector('fieldset').hidden=!enabled();
    panel.showModal();
  };
  panel.onchange=event=>{
    const resume=playing;
    pause();
    minutes=Number(event.target.value);
    try{localStorage.setItem('fts3:'+ key,String(minutes))}catch{}
    if(resume)start();
  };
  panel.addEventListener('click',event=>{
    if(event.target===panel){
      const {top,left,bottom,right}=panel.getBoundingClientRect();
      if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)panel.close();
    }
  });
  return {start,pause,closeTrack,setLive};
}

// Keep the guest menu document and its audio alive while showing related pages.
function setupGuestViews(app) {
  const views = {
    chat: {file:'messenger/index.html', label:'Chats', back:'.unused-chat-back'},
    tv: {file:'tv.html', label:'Menú para TV', back:'.tv-exit'},
    print: {file:'print-live.html', label:'Menú para imprimir', back:'#return-menu'},
  };
  const radioTools = app.querySelector('.guest-radio-tools');
  const radioHome = radioTools.parentElement;
  const panel = document.createElement('dialog');
  panel.className = 'guest-view';
  panel.innerHTML = '<div class="guest-view-bar"><form method="dialog"><button class="guest-view-back"></button></form></div>';
  const bar = panel.querySelector('.guest-view-bar');
  const close = panel.querySelector('button');
  // An embedded view can change its own language without reloading the player.
  const backLabels = {es:'Volver al menú', en:'Back to menu', ru:'Назад в меню'};
  function setBackLanguage(code) {
    close.lang = Object.hasOwn(backLabels,code) ? code : guestLanguage.code;
    const labels=history.state?.v3FromProfile?{es:'Volver al perfil',en:'Back to profile',ru:'Назад в профиль'}:backLabels;
    close.textContent = labels[close.lang] || guestLanguage.tr('Volver al menú');
  }
  document.body.append(panel);

  let frame;
  let active;
  let pendingDish;
  function render() {
    const next = history.state?.guestMenuView;
    if (next === active) return;
    active = next;

    panel.dataset.view=next||'';
    document.getElementById('guest-print-root')?.remove();
    document.getElementById('guest-print-styles')?.remove();
    frame?.remove();
    frame = null;
    if (!Object.hasOwn(views,next)) {
      radioHome.prepend(radioTools);
      if (panel.open) panel.close();
      if(pendingDish){const id=pendingDish;pendingDish=null;window.dispatchEvent(new CustomEvent('guest-open-dish',{detail:id}))}
      return;
    }
    const view = views[next];
    const source = guestLanguage.link('./'+view.file+(new URLSearchParams(location.search).has('preview')?'?preview=1':''));
    const name = guestLanguage.tr(view.label);
    setBackLanguage(guestLanguage.code);
    frame = document.createElement('iframe');
    frame.title = name;
    frame.allowFullscreen = true;
    frame.addEventListener('load',event=>{
      const current = event.currentTarget;
      const doc = current.contentDocument;
      if (current !== frame || !doc) return;
      const language = 'select.view-language, #chat-language, #locale';
      setBackLanguage(doc.querySelector(language)?.value || doc.documentElement.lang.split('-')[0]);
      doc.addEventListener('change',e=>{
        if (current === frame && e.target.matches(language)) setBackLanguage(e.target.value);
      },true);
      doc.querySelector(view.back)?.addEventListener('click',e=>{
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        panel.close();
      });
    });
    if(next==='print'){
      const css=document.createElement('link');
      css.rel='stylesheet'; css.media='print'; css.id='guest-print-styles';
      css.href='./print-live.css?v=fts72';
      document.head.append(css);
    }
    const target = new URL(source,location.href);
    if(next==='chat')target.searchParams.set('v','v3account1');
    frame.src = target.href;
    panel.setAttribute('aria-label',name);
    panel.append(frame);
    bar.append(radioTools);
    if (!panel.open) panel.showModal();
  }

  app.addEventListener('click',event=>{
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    const next = Object.keys(views).find(key=>url.pathname===new URL('./'+views[key].file,location.href).pathname);
    if (!next) return;
    event.preventDefault();
    history.pushState({...history.state,guestMenuView:next,v3FromProfile:next==='chat'&&link.dataset.backProfile==='1'},'');
    render();
  });
  panel.addEventListener('close',()=>{
    if (!active) return;
    // A queued close event may arrive after a forward navigation reopened it.
    if (!panel.open && history.state?.guestMenuView===active) history.back();
  });
  window.addEventListener('message',event=>{if(event.origin===location.origin&&event.source===frame?.contentWindow&&event.data?.type==='naproboo-close'){pendingDish=typeof event.data.dish==='string'?event.data.dish.slice(0,80):null;panel.close()}});
  window.addEventListener('popstate',render);
  render();
}
