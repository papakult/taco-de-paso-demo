'use strict';

const guestStations = [
  ['Latina Reggaeton','https://latinareggaeton.ice.infomaniak.ch/latinareggaeton.mp3'],
  ['Clásicos Reggaeton 24/7','https://stream.zeno.fm/2g1qkn4cbpeuv'],
  ['KCRW 89.9','https://streams.kcrw.com/kcrw_mp3'],
  ['KXLU 88.9','https://kxlu.streamguys1.com/kxlu-hi'],
  ['Classical California KUSC','https://playerservices.streamtheworld.com/api/livestream-redirect/KUSCMP128.mp3'],
];

function setupGuestRadio(app) {
  const button = app.querySelector('#guest-radio');
  const player = app.querySelector('#guest-radio-stream');
  const status = app.querySelector('#guest-radio-status');
  const stationName = app.querySelector('#guest-radio-name');
  const tools = button.closest('.guest-radio-tools');
  const lang = guestLanguage.code;
  const labels = ({
    en:['Music','Live radio','On demand','Live','Seek','History of the US'],
    ru:['Музыка','Радиоэфир','Записи','В эфире','Перемотка','История США'],
    zh:['音乐','电台','点播','直播','进度','美国历史'],
    ko:['음악','라디오','다시 듣기','생방송','재생 위치','미국 역사']
  })[lang] || ['Música','Radio en vivo','A la carta','EN VIVO','Avance','Historia de EE. UU.'];
  const [music,prev,next]=({
    ru:['Эфир и записи','Предыдущая запись','Следующая запись'],
    en:['Live & recordings','Previous recording','Next recording'],
    es:['Radio y grabaciones','Grabación anterior','Siguiente grabación'],
    zh:['直播与录音','上一段录音','下一段录音'],ko:['생방송 및 녹음','이전 녹음','다음 녹음']
  })[lang] || ['Radio y grabaciones','Grabación anterior','Siguiente grabación'];
  labels[0]=music;
  if(lang==='es') labels[2]='Grabaciones';
  const arrows=[...tools.querySelectorAll('.guest-radio-step')];
  const stationLabels=arrows.map(b=>b.getAttribute('aria-label'));
  for(const b of app.querySelectorAll('.guest-radio-step,button[data-cover]')){
    const two=b.classList.contains('guest-radio-step');
    const forward=b.id==='guest-radio-next'||b.dataset.cover==='1';
    const path=two?'M11 6l-6 6 6 6 M19 6l-6 6 6 6':'M15 6l-6 6 6 6';
    b.innerHTML='<svg class="step-mark" aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'" transform="'+(forward?'rotate(180 12 12)':'rotate(0)')+'"/></svg>';
  }
  const library = [
    ['Patio al sol','./assets/music/patio-1.mp3','./assets/asada.jpg'],
    ['Después del cierre','./assets/music/patio-2.mp3','./assets/birria.jpg']
  ];
  const details = document.createElement('details');
  details.className = 'music-library';
  details.innerHTML = `<summary aria-label="${labels[0]}" title="${labels[0]}"></summary><div class="music-options"><button type="button" data-mode="live">${labels[1]}</button><strong>${labels[2]}</strong>${library.map(([title,,art],i)=>`<button type="button" data-track="${i}"><img src="${art}" alt="">${title} · Demo</button>`).join('')}<label hidden>${labels[4]} <input type="range" min="0" max="100" value="0" step=".1"></label></div>`;
  const summary=details.querySelector('summary');
  summary.append(stationName);
  tools.append(details);
  details.addEventListener('keydown',e=>{if(e.key==='Escape'&&details.open){e.preventDefault();details.open=false;summary.focus()}});
  document.addEventListener('pointerdown',e=>{if(details.open&&!tools.contains(e.target))details.open=false});

  const seek = details.querySelector('input');
  const live = document.createElement('small');
  live.textContent=labels[3]; live.hidden=true; details.before(live);
  let station=0,track=0,mode='live',requested=false,generation=0;
  function updateLabel(){
    arrows.forEach((b,i)=>{b.title=mode==='live'?stationLabels[i]:[prev,next][i];b.setAttribute('aria-label',b.title)});
    button.setAttribute('aria-label',mode==='live'?labels[1]:labels[2]);
    stationName.textContent=mode==='live'?guestStations[station][0]:library[track][0];
    summary.setAttribute('aria-label',stationName.textContent+' · '+labels[0]);
    seek.parentElement.hidden=mode==='live';
    tools.querySelectorAll('[data-mode],[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(mode==='live'?b.hasAttribute('data-mode'):b.dataset.track===String(track))));
  }
  function stop(reset=false){
    ++generation;requested=false;live.hidden=true;button.setAttribute('aria-pressed','false');player.pause();
    if(reset||mode==='live'){player.removeAttribute('src');player.load();seek.value=0}
  }
  function fail(){stop(true);status.hidden=false;status.textContent=guestLanguage.tr('La radio no está disponible. Toca para volver a intentar.')}
  async function play(){
    status.hidden=true;const id=++generation;requested=true;
    const src = mode==='live'?guestStations[station][1]:library[track][1];
    if(player.getAttribute('src')!==src)player.src=src;
    button.setAttribute('aria-pressed','true');
    try{await player.play()}catch{if(id===generation)fail()}
  }
  function select(next,i,resume){stop(true);mode=next;if(next==='live')station=i;else track=i;status.hidden=true;updateLabel();if(resume)play()}
  function step(n){const list=mode==='live'?guestStations:library;select(mode,((mode==='live'?station:track)+n+list.length)%list.length,requested)}
  details.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.mode)select('live',station,true);else select('record',Number(b.dataset.track),true);
  });
  seek.oninput=()=>{if(mode==='record'&&Number.isFinite(player.duration))player.currentTime=player.duration*Number(seek.value)/100};
  player.ontimeupdate=()=>{if(mode==='record'&&player.duration)seek.value=100*player.currentTime/player.duration};
  player.onplaying=()=>{live.hidden=mode!=='live'||!requested};
  player.onwaiting=player.onpause=()=>{live.hidden=true};
  player.onerror=()=>{if(requested&&player.error)fail()};
  player.onended=()=>{if(mode==='record')stop(true);else if(requested)fail()};
  button.onclick=()=>requested?stop():play();
  app.querySelector('#guest-radio-prev').onclick=()=>step(-1);
  app.querySelector('#guest-radio-next').onclick=()=>step(1);
  window.addEventListener('pagehide',()=>stop(true));updateLabel();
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
  close.textContent = guestLanguage.tr('Volver al menú');
  document.body.append(panel);

  let frame;
  let active;
  let pendingDish;
  function render() {
    const next = history.state?.guestMenuView;
    if (next === active) return;
    active = next;
    radioTools.querySelector('.music-library').open=false;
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
    frame = document.createElement('iframe');
    frame.title = name;
    frame.allowFullscreen = true;
    frame.addEventListener('load',event=>{
      event.currentTarget.contentDocument?.querySelector(view.back)?.addEventListener('click',e=>{
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        panel.close();
      });
    });
    if(next==='print'){
      const css=document.createElement('link');
      css.rel='stylesheet'; css.media='print'; css.id='guest-print-styles';
      css.href='./print-live.css?v=cash15';
      document.head.append(css);
    }
    frame.src = source;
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
    history.pushState({...history.state,guestMenuView:next},'');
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
