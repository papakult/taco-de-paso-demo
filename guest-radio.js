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
  for(const b of app.querySelectorAll('.guest-radio-step,button[data-cover]')){
    const two=b.classList.contains('guest-radio-step');
    const forward=b.id==='guest-radio-next'||b.dataset.cover==='1';
    const path=two?'M11 6l-6 6 6 6 M19 6l-6 6 6 6':'M15 6l-6 6 6 6';
    b.innerHTML='<svg class="step-mark" aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'" transform="'+(forward?'rotate(180 12 12)':'rotate(0)')+'"/></svg>';
  }
  let station=0,requested=false,generation=0;
  function updateLabel(){stationName.textContent=guestStations[station][0]}
  function stop(){
    ++generation;requested=false;button.setAttribute('aria-pressed','false');
    player.pause();player.removeAttribute('src');player.load();
  }
  function fail(){stop();status.hidden=false;status.textContent=guestLanguage.tr('La radio no está disponible. Toca para volver a intentar.')}
  async function play(){
    status.hidden=true;const id=++generation;requested=true;
    const src = guestStations[station][1];
    if(player.getAttribute('src')!==src)player.src=src;
    button.setAttribute('aria-pressed','true');
    try{await player.play()}catch{if(id===generation)fail()}
  }
  function step(n){
    const resume=requested;
    if(resume)stop();
    station=(station+n+guestStations.length)%guestStations.length;
    status.hidden=true;updateLabel();
    if(resume)play();
  }
  player.onerror=()=>{if(requested&&player.error)fail()};
  player.onended=()=>{if(requested)fail()};
  button.onclick=()=>requested?stop():play();
  app.querySelector('#guest-radio-prev').onclick=()=>step(-1);
  app.querySelector('#guest-radio-next').onclick=()=>step(1);
  window.addEventListener('pagehide',()=>stop());updateLabel();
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
