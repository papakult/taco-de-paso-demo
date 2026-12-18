'use strict';
function setupRestaurantTools(app,config) {
  const x=pickupText,store=app.querySelector('.store');
  const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const symbols={
    pdf:icon('<path d="M5 10V2h9l5 5v3m-5-8v6h5M4 20v-7h2a2 2 0 0 1 0 4H4m7-4v7h1a3.5 3.5 0 0 0 0-7zm7 7v-7h4m-4 3h3"/>'),
    tv:icon('<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3"/>'),
    share:icon('<path d="M8 9H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-3M12 15V2m-5 5 5-5 5 5"/>'),
    guest:icon('<circle cx="12" cy="7" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>'),
    top:icon('<path d="M12 21V4m-8 8 8-8 8 8"/>'),
    video:icon('<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4"/>')
  };
  if(['comic','graffiti'].includes(config.menuStyle))store.dataset.coverStyle=config.menuStyle;
  // Read only the published settings for this restaurant, never another venue's local preference.
  const color=config.menuTrim;
  const trim=['purple','orange','pink','green','blue','plain'];
  let palette=({'12':'green','16':'orange'})[config.point?.number]||'purple';
  if(color==='auto'){
    const month=Number(new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:config.point?.zone||'America/Los_Angeles'}).format(new Date()));
    palette=['blue','pink','green','green','pink','purple','blue','purple','orange','orange','orange','green'][month-1];
  }else if(trim.includes(color))palette=color;
  else if(config.weatherOrnaments===false||config.ornamentTheme==='none')palette='plain';
  document.documentElement.dataset.ftsTrim=palette;
  // Keep the hero's own pseudo-elements available for the national and holiday art.
  if(palette!=='plain'&&!store.classList.contains('compact')){
    const trim=(parent,part)=>{
      const el=document.createElement('span');
      el.className=part;el.setAttribute('aria-hidden','true');parent.append(el);
    };
    trim(store.querySelector('.store-top'),'store-band');
    const hero=store.querySelector('.store-hero');
    if(hero.classList.contains('comic-cover')){
      for(const edge of ['tl','tr','bl','br'])trim(hero,'store-corner corner-'+edge);
    }
  }
  const actions=store.querySelector('.pickup-actions');
  if(!actions.querySelector('.share-menu'))actions.classList.add('two-actions');
  for(const [idx,el] of [...actions.querySelectorAll('a,button')].entries()){
    el.insertAdjacentHTML('afterbegin',[symbols.pdf,symbols.tv,symbols.share][idx]);
  }
  const footer=store.querySelector('.store-footer');
  const guest=footer.querySelector('.guest-entry'),back=footer.querySelector('[href="#inicio"]');
  guest.insertAdjacentHTML('afterbegin',symbols.guest);
  back.textContent=gt('Volver arriba');
  back.insertAdjacentHTML('afterbegin',symbols.top);
  const links=document.createElement('nav');
  links.className='footer-links';
  links.append(guest,back);
  footer.append(links);
  const photos=footer.querySelector('.location-photos');
  if(photos)store.querySelector('.pickup-panel>div').append(photos);
  // Street cameras are parked. Keep the existing radio trigger in its own row.
  const showStreetCameras=false;
  if(draftMode||!showStreetCameras)return;
  const trigger=store.querySelector('.radio-options-trigger');
  if(!trigger)return;
  const row=document.createElement('div'),open=document.createElement('button');
  row.className='media-options';
  open.type='button';open.className='camera-open';
  open.innerHTML=symbols.video+'LA Live';
  open.setAttribute('aria-haspopup','dialog');
  trigger.before(row);row.append(trigger,open);
  const sources=[
    ['Venice Beach · 4K','0IgjqQzibqE','https://www.youtube.com/@VeniceVive/streams'],
    ['Downtown LA · 57F','5OQkDgsIhHk','https://www.geowebcams.com/en/webcam/los-angeles-from-a-57th-floor'],
    ['Santa Monica · Pier','EMB_DDLQ00000228','https://pacpark.com/santa-monica-pier-live-cams/pier/'],
    ['Pacific Park','EMB_BJOF0000022D','https://pacpark.com/santa-monica-pier-live-cams/park/'],
    // Explore's live beach view shows the pier and wheel. The park hosts the close-up.
    ['Pacific Wheel · Pier','v97JpT3ZA0w','https://explore.org/livecams/santa-monica-beach','https://pacpark.com/santa-monica-pier-live-cams/wheel/'],
    ['Venice V Hotel','EO_1LWqsCNE','https://venicevhotel.com/webcam/'],
    ['Malibu Beach','E0TZTmTK-Ws','https://www.watchthiscam.com/cam/malibu-beach']
  ];
  const panel=document.createElement('dialog');
  panel.className='la-cameras';panel.setAttribute('aria-labelledby','la-heading');
  panel.innerHTML=`<header><h2 id="la-heading">${symbols.video} Los Angeles</h2>
    <form method="dialog"><button aria-label="${gt('Cerrar')}" autofocus>×</button></form></header>
    <div class="camera-stage"></div>
    <div class="camera-picker">
      <button type="button" aria-label="${gt('Anterior')}" data-step="-1">‹</button>
      <select aria-label="${x('Cámara','Camera','Камера')}"></select>
      <button type="button" aria-label="${gt('Siguiente')}" data-step="1">›</button>
    </div>
    <a class="camera-closeup" hidden target="_blank" rel="noopener noreferrer">${x('Ver la rueda de cerca','Wheel close-up','Колесо крупным планом')}<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16L16 4M5 4H16V15"/></svg></a>
    <button class="camera-rotate" type="button" aria-pressed="false">${x('Cambiar de vista cada 30 s','Switch views every 30 seconds','Менять вид каждые 30 с')}</button>
    <a class="camera-source" target="_blank" rel="noopener noreferrer">${x('Ver en el sitio de la cámara','Watch on the camera site','Открыть на сайте камеры')}</a>`;
  app.append(panel);
  const stage=panel.querySelector('.camera-stage'),picker=panel.querySelector('select');
  const rotate=panel.querySelector('.camera-rotate'),closeup=panel.querySelector('.camera-closeup');
  let timer;
  const rotating=()=>rotate.getAttribute('aria-pressed')==='true';
  function schedule(){
    clearTimeout(timer);
    if(!rotating()||!panel.open||!panel.isConnected)return;
    timer=setTimeout(()=>{
      if(!panel.open||!panel.isConnected||!rotating())return;
      if(document.hidden||document.fullscreenElement)return schedule();
      // Ozolio streams may carry sound. Only auto-start muted views over radio.
      const radioOn=app.querySelector('#guest-radio[aria-pressed=true]');
      const choices=sources.map((_,i)=>i).filter(i=>i!==picker.selectedIndex&&
        !(radioOn&&sources[i][1].startsWith('EMB_')));
      if(choices.length)show(choices[Math.floor(Math.random()*choices.length)],true);
    },30000);
  }
  sources.forEach(([name],i)=>picker.add(new Option(name,String(i))));
  function show(index,automatic=false){
    picker.selectedIndex=(index+sources.length)%sources.length;
    const [name,id,url,detailURL]=sources[picker.selectedIndex];
    const frame=document.createElement('iframe');
    frame.title=name;frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.allow=(id.startsWith('EMB_')?'':'autoplay; ')+'encrypted-media; picture-in-picture; fullscreen';
    frame.src=id.startsWith('EMB_')?'https://relay.ozolio.com/pub.api?cmd=embed&oid='+id:
      'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&mute=1&rel=0'+(automatic?'&autoplay=1':'');
    panel.querySelector('.camera-source').href=url;
    closeup.hidden=!detailURL;
    if(detailURL)closeup.href=detailURL;
    else closeup.removeAttribute('href');
    stage.replaceChildren(frame);
    schedule();
  }
  rotate.onclick=()=>{rotate.setAttribute('aria-pressed',String(!rotating()));schedule()};
  picker.onchange=()=>show(picker.selectedIndex);
  panel.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>show(picker.selectedIndex+Number(button.dataset.step)));
  open.onclick=()=>{panel.showModal();show(picker.selectedIndex)};
  panel.onclick=closeOnBackdrop;
  panel.onclose=()=>{
    clearTimeout(timer);
    rotate.setAttribute('aria-pressed','false');
    stage.replaceChildren();
  };
}
