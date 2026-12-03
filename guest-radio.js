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
  let stationIndex = 0;
  let generation = 0;
  let requested = false;

  function stop() {
    generation++;
    requested = false;
    button.setAttribute('aria-pressed','false');
    player.pause();
    player.removeAttribute('src');
    player.load();
  }

  function unavailable() {
    stop();
    status.textContent = guestLanguage.tr('La radio no está disponible. Toca para volver a intentar.');
    status.hidden = false;
  }

  async function play() {
    const current = ++generation;
    requested = true;
    button.setAttribute('aria-pressed','true');
    player.src = guestStations[stationIndex][1];
    try {
      await player.play();
    } catch {
      if (current === generation) unavailable();
    }
  }

  function changeStation(step) {
    const resume = requested;
    if (resume) stop();
    stationIndex = (stationIndex + step + guestStations.length) % guestStations.length;
    stationName.textContent = guestStations[stationIndex][0];
    status.hidden = true;
    if (resume) play();
  }

  stationName.textContent = guestStations[stationIndex][0];
  app.querySelector('#guest-radio-prev').addEventListener('click',()=>changeStation(-1));
  app.querySelector('#guest-radio-next').addEventListener('click',()=>changeStation(1));
  player.addEventListener('error',()=>{if(requested && player.error) unavailable()});
  player.addEventListener('ended',()=>{if(requested) unavailable()});
  button.addEventListener('click',()=>{
    status.hidden = true;
    if (requested) stop();
    else play();
  });
  window.addEventListener('pagehide',()=>{if(requested) stop()});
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
