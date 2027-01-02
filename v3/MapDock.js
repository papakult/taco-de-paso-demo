// The directory is a separate document. Reuse the storefront's deep links so
// the same web view restores the correct location, cart and guest session.
(() => {
  'use strict';
  if (window !== window.top || !location.pathname.endsWith('/directory.html')) return;

  function mount() {
    const body = document.querySelector('body#catalog');
    if (!body || !body.querySelector('#map') || body.querySelector('.fts-map-dock, .v3dock')) return;

    const params = new URLSearchParams(location.search);
    const lang = ['es', 'en', 'ru'].includes(params.get('lang')) ? params.get('lang') : 'es';
    const labels = {
      es: ['Navegación', 'Menú', 'Mapa', 'Carrito', 'Perfil'],
      en: ['Navigation', 'Menu', 'Map', 'Cart', 'Profile'],
      ru: ['Навигация', 'Меню', 'Карта', 'Корзина', 'Профиль']
    }[lang];
    const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
    let listing = params.get('listing');
    if (!uuid.test(listing)) {
      listing = null;
      try { listing = sessionStorage.getItem('fts3:active-cart'); } catch {}
    }
    listing = uuid.test(listing) ? listing.toLowerCase() : null;
    const menu = new URL('./', location.href);
    menu.searchParams.set('lang', lang);
    if (listing) menu.searchParams.set('listing', listing.toLowerCase());
    const cart = new URL(menu);
    cart.searchParams.set('revisar', 'pedido');
    const profile = new URL(menu);
    profile.hash = 'profile';

    const style = document.createElement('style');
    style.textContent = `
      html { scroll-padding-bottom:calc(80px + env(safe-area-inset-bottom, 0px)) }
      #catalog { padding-bottom:calc(85px + env(safe-area-inset-bottom, 0px)) }
      #catalog #return-v3 { display:none !important }
      .fts-map-dock {
        position:fixed; z-index:1100; bottom:0; left:50%; transform:translateX(-50%);
        display:grid; grid-template-columns:repeat(4,minmax(0,1fr));
        width:100%; max-width:720px; box-sizing:border-box;
        padding:6px max(4px,env(safe-area-inset-right,0px)) calc(7px + env(safe-area-inset-bottom,0px)) max(4px,env(safe-area-inset-left,0px));
        background:#fff; border:1px solid #ded8ea; border-radius:24px 24px 0 0;
        box-shadow:0 -5px 22px #19043118;
      }
      .fts-map-dock [data-fts-tab] {
        position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center;
        gap:3px; margin:0; padding:3px 0; min-height:55px; border:0; border-radius:12px;
        font:650 12px/1.2 system-ui,sans-serif; text-decoration:none; text-align:center;
        color:#645974; background:none; -webkit-appearance:none; appearance:none;
      }
      .fts-map-dock [aria-current], .fts-map-dock [data-fts-tab]:active { background:#eee5ff; color:#522599 }
      .fts-map-dock :focus-visible { outline:3px solid #6230bc; outline-offset:-2px }
      .fts-map-dock svg { width:23px; height:23px }
      .fts-map-dock img { width:28px; height:28px; object-fit:contain }
      .fts-map-dock b { position:absolute; top:1px; left:calc(50% + 6px); background:#ad215a;
        color:#fff; font-size:12px; padding:2px 6px; border-radius:13px }
      #catalog.compact9 {
        --page:#fff; --face:#fff; --soft:#f4f2f7; --line:#d4cfdf; --text:#17162b;
        --sub:#574b68; --active:#e7d9ff; --act:#5624a2; --blue:#005ea8; --ok:#08773a;
        --bottom:calc(70px + env(safe-area-inset-bottom,0px)); --top:env(safe-area-inset-top,0px);
        background:var(--page); color:var(--text); padding-bottom:calc(var(--bottom) + 16px);
        -webkit-text-size-adjust:100%; font:1rem/1.35 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;
      }
      #catalog.compact9.night9 {
        color-scheme:dark; --page:#000; --face:#12121c; --soft:#24242b; --line:#545362;
        --text:#fff; --sub:#d8cbea; --blue:#31aaff; --ok:#75e38e;
      }
      #catalog.compact9 [hidden]{display:none!important}
      #catalog.compact9 :focus-visible{outline:3px solid var(--blue);outline-offset:1px}
      #catalog.compact9 .fts-map-dock{background:var(--face);border:0;border-top:1px solid var(--line);border-radius:0;box-shadow:none}
      #catalog.compact9 .fts-map-dock [data-fts-tab]{color:var(--sub)}
      #catalog.compact9 .fts-map-dock [aria-current=page]{color:#6730c8;background:transparent}
      #catalog.compact9.night9 .fts-map-dock [aria-current=page]{color:#cfa4ff}
      #catalog.compact9 .fts-map-dock [data-fts-tab]:active{background:var(--soft)}
      #catalog.compact9>.dTop,#catalog.compact9>header,#catalog.compact9 main {
        width:min(100%,720px); margin:auto; padding:0 16px; border:none; background:none;
      }
      #catalog.compact9>.dTop,#catalog.compact9>header {
        display:flex; justify-content:space-between; align-items:center; gap:8px; padding-top:calc(var(--top) + 8px); padding-bottom:8px;
      }
      #catalog.compact9 #logo:before{content:none}
      #catalog.compact9 #logo{display:block;min-width:48px;width:48px;height:48px;margin-right:auto}
      #catalog.compact9 #logo img{display:block;object-fit:contain;width:100%;height:100%;border-radius:12px;background:white}
      #catalog.compact9 #entryToggle,#catalog.compact9 .dIcon {
        display:grid; place-items:center; flex:none; min-width:48px; min-height:48px; margin:0; padding:0; order:0;
        box-shadow:none; background:transparent; color:var(--blue); border:0; border-radius:50%; font-size:1rem;
      }
      #catalog.compact9 .dIcon svg,#catalog.compact9 #entryToggle svg{width:24px;height:24px}
      #catalog.compact9 .dTop .dIcon{color:var(--text)}
      #catalog.compact9>.dTop{font-size:1.25rem;font-weight:750;line-height:1.2}
      #catalog.compact9 main{display:flex;flex-direction:column;align-items:stretch;gap:0; padding-bottom:12px}
      #catalog.compact9 main>section:first-child{flex:0 0 auto;padding:0 0 12px}
      #catalog.compact9 main h1,#catalog.compact9 #count,.dSR {
        position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap; margin:-1px;
      }
      #catalog.compact9 #entry{width:min(100% - 32px,688px);margin:8px auto 16px}
      #catalog.compact9 form[role=search]{position:relative;display:flex;gap:8px}
      #catalog.compact9 form[role=search]>svg{position:absolute;left:12px;top:calc(50% - 11px);width:22px;height:22px;color:var(--sub);pointer-events:none}
      #catalog.compact9 #q{
        width:100%;padding:10px 10px 10px 40px;-webkit-appearance:none;background:var(--soft);
        color:var(--text);min-height:48px;border-radius:20px;font-size:max(16px,1rem);border:1px solid var(--line)
      }
      #catalog.compact9 #q::placeholder{color:var(--sub)}
      #catalog.compact9 #filters9,#catalog.compact9 #near{
        position:relative; color:var(--text); background:var(--soft); border:1px solid var(--line);
      }
      #catalog.compact9 #filters9.on9::after{
        content:"";position:absolute;top:2px;right:0;width:10px;height:10px;border-radius:50%;background:#a268ff;border:2px solid var(--face)
      }
      #catalog.compact9 #notice, #catalog.compact9 #notice+p {color:var(--sub);text-align:center;overflow-wrap:anywhere}
      #catalog.compact9 #nearby{margin:16px 0 0}
      #catalog.compact9 #owner{display:flex;justify-content:center;width:100%;margin:16px 0;border:0;color:var(--blue);background:var(--soft);min-height:48px;border-radius:24px}
      #catalog.compact9 .dTabs{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px;border-radius:24px;background:var(--soft)}
      #catalog.compact9 .dTabs button{border-radius:22px;color:var(--text);font:600 .94rem/1.2 system-ui;background:none;border:none;overflow-wrap:anywhere;min-height:48px}
      #catalog.compact9 .dTabs [aria-pressed=true]{background:#57575f;color:#fff}
      #catalog.compact9 .dDemo{font-size:.78rem;letter-spacing:.07em;color:var(--sub);text-transform:uppercase;margin:16px 0 -8px}
      #catalog.compact9 #cards article{
        --plate-size:clamp(96px,27.5vw,118px); --em-size:clamp(52px,15vw,64px);
        display:grid;gap:8px;background:var(--tile,#500b7c);color:white; border:0;border-radius:32px;
        margin:16px 0 0; padding:12px; box-shadow:inset 0 2px 3px #ffffff30;overflow-wrap:anywhere;cursor:pointer;
      }
      #catalog.compact9 article .go{
        display:grid;grid-template-columns:var(--em-size) minmax(0,1fr) var(--plate-size);align-items:center;
        text-align:center;column-gap:clamp(6px,2.35vw,12px);border:0;color:white;box-shadow:none;background:none;
        margin:0;padding:0;text-decoration:none;border-radius:22px;min-height:128px;max-width:100%;
      }
      #catalog.compact9 article .go h2{margin:6px 0 3px;font:bold 1.25rem/1.15 system-ui;letter-spacing:-.018em;text-wrap:balance}
      #catalog.compact9 article .go .dNum{color:#f9d65f;overflow-wrap:anywhere;line-height:1.25;font-size:.8125rem;letter-spacing:.01em;font-weight:700}
      #catalog.compact9 article .go .dCuisine{font-size:1rem;font-weight:450}
      .dMark,.dPlate{position:relative;display:grid;place-items:center;isolation:isolate;aspect-ratio:1/1;
        width:var(--em-size);border-radius:50%;background:white;box-shadow:0 3px 6px #0003;color:var(--tile,#431963);
        font:850 1rem/1 system-ui;overflow:hidden;padding:0}
      .dMark img,.dPlate>img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;pointer-events:none;}
      .dMark img.dOwner{inset:21%;width:58%;height:58%;border-radius:50%;background:#fff}
      .dPlate{width:var(--plate-size)}
      .dPlate>img.dDish{inset:15%;width:70%;height:70%;background:white;border-radius:50%;object-fit:contain}
      #catalog.compact9 .dAddress{
        display:flex;align-items:center;gap:4px;border-radius:28px;background:var(--pill,#240731);color:white;
        font-size:.9375rem;line-height:1.25;min-height:48px;text-align:center;
      }
      #catalog.compact9 .dAddress .dIcon{color:white}
      #catalog.compact9 .dAddress .loc,#catalog.compact9 .dAddress .dAddressText{
        flex:1;justify-content:center;text-align:center;font:inherit;line-height:inherit;color:inherit;
        background:transparent;border:0;margin:0;padding:6px 0;overflow-wrap:anywhere;min-height:48px;display:grid;align-items:center
      }
      #catalog.compact9 .dAddress .loc:active{text-decoration:underline}
      #catalog.compact9 .dHeart[aria-pressed=true]{color:#ff4778}
      #catalog.compact9 .dHeart[aria-pressed=true] svg{fill:currentColor}
      #catalog.compact9 .dExtra{padding:8px;color:#fff;cursor:auto}
      #catalog.compact9 .dExtra .menu-code{color:#fff}
      #catalog.compact9 .dExtra .tags{margin-bottom:6px}
      #catalog.compact9 .dExtra .route{font-weight:700}
      #catalog.compact9 .dEmpty{margin:20px auto;text-align:center}
      #catalog.compact9 .dEmpty button{color:var(--act);background:var(--active);margin:12px auto;min-height:48px}
      #catalog.compact9 .dMore{display:flex;justify-content:center;margin:14px auto}
      #catalog.compact9 .dMore .project-link{background:var(--soft);color:var(--text);min-height:48px}
      #catalog.compact9 #results{padding-bottom:20px}
      #catalog.compact9 aside{position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:100%;height:320px;}
      #catalog.compact9 #map{height:100%;width:100%;border:0;border-radius:0;box-shadow:none;background:#edebf1}
      #catalog.compact9.map9{padding-bottom:var(--bottom);background:var(--face)}
      #catalog.compact9.map9 main{min-height:280px;height:calc(100vh - 64px - var(--top) - var(--bottom)); height:calc(100dvh - 64px - var(--top) - var(--bottom));padding:0}
      #catalog.compact9.map9 main>section:first-child{padding-inline:16px}
      #catalog.compact9.map9 aside{visibility:visible;pointer-events:auto;position:relative;flex:1;min-height:216px;overflow:hidden;}
      #catalog.compact9.map9 #map{position:absolute;inset:0}
      #catalog.compact9 #fallback{position:absolute;left:66px;top:4px;max-width:calc(100% - 84px);z-index:2;background:var(--soft);color:var(--text);border-radius:10px;padding:6px;pointer-events:none}
      #catalog.compact9 .leaflet-control-zoom{border:1px solid var(--line);border-radius:24px;overflow:hidden}
      #catalog.compact9 .leaflet-control-zoom a{display:grid;place-items:center;color:var(--text);background:var(--face);width:48px;height:48px;border-color:var(--line);font-size:22px}
      #catalog.compact9 .leaflet-disabled{opacity:.75}
      #catalog.compact9 .leaflet-control-attribution{font:11px/1.4 system-ui;background:#fffe}
      #catalog.compact9.night9 #map{background:#1f2030}
      #catalog.compact9.night9 #map :is(.leaflet-tile-pane,.leaflet-baseV3-pane){filter:invert(93%) hue-rotate(180deg) brightness(95%) saturate(65%)}
      #catalog.compact9 #map .pin{
        --em-size:44px; background:none;border:none;border-radius:50%;box-shadow:none;width:48px!important;height:48px!important;
        margin:-48px 0 0 -24px!important;display:grid;place-items:center;font-weight:750;
      }
      #catalog.compact9 #map .pin.current{--em-size:48px;z-index:900!important}
      #catalog.compact9 #map .pin .dMark{border:2px solid var(--pin,#7142b7);font-size:13px;pointer-events:none}
      #catalog.compact9 #map .pin:after{content:"";position:absolute;bottom:-4px;border:7px solid transparent;border-bottom:0;border-top:10px solid var(--pin,#7142b7);z-index:-1}
      #catalog.compact9 #map .pin.dGroup{border:3px solid white;background:#6130a4;box-shadow:0 2px 5px #0003;z-index:901!important;font-size:1rem;color:white}
      #catalog.compact9 #map .pin.dGroup:after{display:none}
      #catalog.compact9 #near{
        position:absolute;z-index:3;right:16px;bottom:calc(28px + var(--peek,0px));
        box-shadow:0 2px 7px #0002;background:var(--face)
      }
      #catalog.compact9 #near[aria-pressed=true]{background:var(--active);color:var(--act);border-color:var(--act)}
      #catalog.compact9 #near:disabled{opacity:.6}
      #catalog.compact9 .dPeek{
        --em-size:48px;position:absolute;max-height:62%;overflow:auto;left:16px;right:16px;bottom:22px;z-index:3;
        padding:12px 8px 8px;border:1px solid var(--line);border-radius:24px;background:var(--face);color:var(--text);
        box-shadow:0 4px 15px #1112
      }
      #catalog.compact9 .dPeek .dRow{display:flex;align-items:center;gap:8px;min-width:0}
      #catalog.compact9 .dPeek .dIcon{color:var(--text)}
      #catalog.compact9 .dPeek .dLabel{flex:1;text-align:left;min-width:0;font:700 1rem/1.2 system-ui;color:var(--text);
        overflow-wrap:anywhere;margin:0;padding:7px 0;background:none;border:0;border-radius:8px}
      #catalog.compact9 .dLabel:before{content:"";position:absolute;top:0;left:calc(50% - 24px);width:48px;height:14px;background:linear-gradient(var(--sub),var(--sub)) center center / 32px 4px no-repeat}
      #catalog.compact9 .dLabel small{display:block;color:var(--sub);margin-top:4px;font:500 .84rem/1.25 system-ui}
      #catalog.compact9 .dLabel .dOk{color:var(--ok)}
      #catalog.compact9 .dPeek .go{background:var(--active);color:var(--act);font-weight:700;box-shadow:none;padding:10px 14px;margin:0;min-height:48px;border-radius:14px}
      #catalog.compact9 .dPeek .dExtra{color:var(--text)}
      #catalog.compact9 .dPeek .dExtra .route{color:var(--blue)}
      #catalog.compact9 .dPeek .dExtra .menu-code{color:var(--sub)}
      #catalog.compact9 .dPeek .dExtra .tags{display:none}
      #catalog.compact9 .dPeek .dExtra .dRow{justify-content:space-between}
      #catalog.compact9 .dPeek .dExtra button:not(.dIcon){background:var(--soft);color:var(--text);min-height:48px}
      #catalog.compact9 .dNoPins{position:absolute;z-index:3;top:68px;left:16px;background:var(--face);color:var(--text);border:1px solid var(--line);max-width:calc(100% - 96px);overflow-wrap:anywhere}
      #catalog.compact9 dialog.dSheet{
        border:0; color:var(--text); background:var(--face); width:min(100%,560px); border-radius:28px 28px 0 0;
        padding:16px 16px max(16px,env(safe-area-inset-bottom,0px)); max-width:100%; max-height:90dvh; margin:auto auto 0;
        overflow:auto; overscroll-behavior:contain; scroll-padding-bottom:70px;
      }
      #catalog.compact9 dialog.dSheet::backdrop{background:#15101f99}
      #catalog.compact9 dialog.dSheet .dRow{display:flex;align-items:center;justify-content:space-between;gap:8px}
      #catalog.compact9 dialog.dSheet :is(h2,h3){margin:10px 0;overflow-wrap:anywhere;text-wrap:balance}
      #catalog.compact9 dialog.dSheet h2{font-size:1.35rem}
      #catalog.compact9 dialog.dSheet h3{font-size:1rem}
      #catalog.compact9 dialog.dSheet button:not(.dIcon),#catalog.compact9 dialog.dSheet select,#catalog.compact9 dialog.dSheet label{
        min-height:48px; border:1px solid var(--line);color:var(--text);background:var(--soft);font-size:1rem;
        text-align:left; border-radius:15px; padding:8px; overflow-wrap:anywhere;
      }
      #catalog.compact9 dialog.dSheet button[aria-pressed=true],#catalog.compact9 dialog.dSheet #apply9{color:white;background:#6130a4;border-color:#6130a4}
      #catalog.compact9 .dThemes,#catalog.compact9 dialog.dSheet .controls{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      #catalog.compact9 dialog.dSheet select{
        -webkit-appearance:none; appearance:none; padding-right:24px;
        background-image:linear-gradient(45deg,transparent 50%,var(--sub) 50%),linear-gradient(135deg,var(--sub) 50%,transparent 50%);
        background-position:calc(100% - 15px) 50%,calc(100% - 10px) 50%; background-size:5px 5px; background-repeat:no-repeat;
      }
      #catalog.compact9 dialog.dSheet #cityFilter9{grid-column:1/-1}
      #catalog.compact9 dialog.dSheet #kind9{grid-column:1/-1}
      #catalog.compact9 .dThemes button{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      #catalog.compact9 .dThemes img{width:32px;height:32px;object-fit:contain}
      #catalog.compact9 dialog.dSheet .dRow button:not(.dIcon){flex:1;text-align:center;font-weight:650}
      #catalog.compact9 dialog.dSheet .dApply{margin-top:16px;position:sticky;bottom:0;background:var(--face);padding:8px 0}
      #catalog.compact9 .dSheet input[type=checkbox]{width:20px;height:20px;flex-shrink:0;min-height:0;accent-color:#6b37a8}
      #catalog.compact9 dialog.dSheet .dMember{display:flex;align-items:center;gap:12px;width:100%;margin:10px 0;--em-size:44px}
      @media(max-width:360px) {
        #catalog.compact9 #cards article{padding:10px;column-gap:4px;--plate-size:96px;--em-size:52px}
        #catalog.compact9 article .go{min-height:108px}
        #catalog.compact9 article .go h2{font-size:1rem}
        #catalog.compact9 .dAddress{font-size:.9rem}
        #catalog.compact9 .dThemes, #catalog.compact9 dialog.dSheet .controls{grid-template-columns:minmax(0,1fr)}
        #catalog.compact9 .dThemes button{flex-wrap:nowrap}
        #catalog.compact9 .dThemes img{flex-shrink:0}
        #catalog.compact9 .dSheet .dApply{display:grid; grid-template-columns:1fr 1fr}
        #catalog.compact9 .dPeek{left:8px;right:8px}
        #catalog.compact9 .dPeek .dRow{gap:6px}
      }
      @media(min-width:361px) and (max-width:428px) {
        #catalog.compact9:lang(ru) .dThemes button[data-cuisine=mediterranean]{grid-column:1/-1}
        #catalog.compact9:lang(ru) .dThemes button[data-cuisine=dessert]{grid-column:1/-1}
      }
      @media(max-height:450px) {
        #catalog.compact9.map9 main{height:auto;min-height:0}
        #catalog.compact9.map9 aside{flex:none;height:340px}
      }
    `;
    const dock = document.createElement('nav');
    dock.className = 'fts-map-dock';
    dock.setAttribute('aria-label', labels[0]);
    const svg = paths => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    const items = [
      ['menu', menu, svg('<path d="M3 11h18M4 15h16M2 19h20M4 11a8 7 0 0 1 16 0M9 8h.1m3-2h.1m3 2h.1"/>')],
      ['map', null, svg('<path d="M12 21s-7-7.3-7-12a7 7 0 0 1 14 0c0 4.7-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>')],
      ['cart', cart, svg('<path d="M4.5 7h15L21 21H3L4.5 7ZM9 10V6a3 3 0 0 1 6 0v4"/>')],
      ['profile', profile, '<img alt="" src="./messenger/sir-purple.png">']
    ];
    items.forEach(([name, url, icon], index) => {
      const tab = document.createElement(url ? 'a' : 'button');
      tab.dataset.ftsTab = name;
      tab.innerHTML = icon;
      tab.append(labels[index + 1]);
      if (url) {
        tab.href = url.href;
      } else {
        tab.type = 'button';
        tab.setAttribute('aria-current', 'page');
        tab.onclick = () => {
          const map = document.querySelector('#map:not([hidden])') || document.querySelector('#results');
          map?.scrollIntoView({ block: 'center' });
        };
      }
      dock.append(tab);
    });

    const badge = document.createElement('b');
    dock.querySelector('[data-fts-tab="cart"]').append(badge);
    function updateBadge() {
      badge.hidden = true;
      if (!listing) return;
      try {
        const key = 'fts3:taco-cart:' + listing.toLowerCase();
        const saved = JSON.parse(sessionStorage.getItem(key) || '{}');
        const count = Object.values(saved.selections || {}).reduce((sum, line) =>
          sum + (Number.isInteger(line?.qty) && line.qty > 0 ? line.qty : 0), 0);
        badge.textContent = String(count);
        badge.hidden = !count;
      } catch {}
    }
    updateBadge();
    window.addEventListener('pageshow', updateBadge);
    const logo = body.querySelector('#logo');
    if (logo) logo.href = menu.href;
    body.append(dock);
    document.head.append(style);

    // Leaflet and the "Show on map" button both select the corresponding
    // article. The dock must follow that selection, including its own cart.
    const cards = body.querySelector('#cards');
    if (!cards) return;
    const destinations = [logo, ...dock.querySelectorAll('a')].filter(Boolean);
    let selected;
    function syncEntry() {
      // These links are outside the dock. Account refreshes can also update
      // the avatar editor href, including its profile flag.
      for (const a of body.querySelectorAll('#guestRegister,#guestLogin,#guestMenu,#guestProfile,#switchGuest,#owner,#newTruck,#myTruck')) {
        const owner = a.matches('#owner,#newTruck,#myTruck');
        if (a.id === 'guestMenu') {
          if (!listing) continue;
          if (!a.hasAttribute('href')) a.href = menu.href;
          a.hidden = false;
          if (selected) a.onclick = selected.onclick;
        }
        if (!a.hasAttribute('href')) continue;
        const url = new URL(a.href);
        const key = owner ? 'returnListing' : 'listing';
        if (listing) url.searchParams.set(key,listing);
        else url.searchParams.delete(key);
        if (url.href !== a.href) a.href = url.href;
      }
    }
    function rememberVenue() {
      const current = new URL(location.href);
      if (listing) current.searchParams.set('listing', listing);
      else current.searchParams.delete('listing');
      if (current.href !== location.href) history.replaceState(history.state,'',current);
    }
    function syncVenue() {
      const go = cards.querySelector('article.selected a.go[href]');
      if (!go) return;
      const url = new URL(go.href);
      const id = url.searchParams.get('listing')?.toLowerCase();
      if (url.origin !== menu.origin || url.pathname !== menu.pathname || !uuid.test(id)) return;
      selected = go;
      listing = id;
      for (const tab of destinations) {
        const next = new URL(tab.href);
        next.searchParams.set('listing', listing);
        tab.href = next.href;
      }
      rememberVenue();
      syncEntry();
      updateBadge();
    }
    // Reuse the directory's own confirmation. Cancelling returns to the
    // previous cart instead of changing venues or discarding its contents.
    for (const tab of destinations) tab.addEventListener('click', event => {
      if (!event.defaultPrevented) selected?.onclick?.(event);
    });
    const profileLink = body.querySelector('#guestProfile');
    if (profileLink) new MutationObserver(syncEntry).observe(profileLink,{attributes:true,attributeFilter:['href']});
    const choice = body.querySelector('#language');
    if (choice) choice.onchange=()=>{
      // directory.js captured its initial parameters and would discard the
      // latest pin and search when switching languages.
      const next = new URL(location.href), p = next.searchParams;
      p.set('lang',choice.value);
      p.delete('welcome');
      p.delete('entryRole');
      const open = body.querySelector('#entry:not([hidden])');
      if (open) {
        p.set('entry','1');
        if (open.querySelector('#entryDetail:not([hidden])')) p.set('entryRole',open.querySelector('#guestPanel:not([hidden])')?'guest':'owner');
      } else p.delete('entry');
      for (const [key,field] of [['q','#q'],['city','#cityFilter']]) {
        const value = body.querySelector(field)?.value;
        if (value) p.set(key,value);
        else p.delete(key);
      }
      location.assign(next.href);
    };
    new MutationObserver(syncVenue).observe(cards, {
      childList:true, subtree:true, attributes:true, attributeFilter:['class']
    });
    if (params.has('listing')) rememberVenue();
    syncEntry();
    syncVenue();
    if (cards && choice && logo && body.querySelector('#q') && body.querySelector('#kind')) {
      compactDirectory({body,cards,choice,logo,params,labels,dock,lang,svg,uuid});
    }
  }
  function compactDirectory({body,cards,choice,logo,params,labels,dock,lang,svg,uuid}) {
    const $ = s => body.querySelector(s);
    const x = (es,en,ru) => ({es,en,ru})[lang];
    const make = (tag,cls,text) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text != null) node.textContent = text;
      return node;
    };
    const button = (label,icon,cls='dIcon') => {
      const b = make('button',cls);
      b.type = 'button';
      b.setAttribute('aria-label',label);
      if (icon) b.innerHTML = svg(icon); // Static icon paths only.
      else b.textContent = label;
      return b;
    };
    const icons = {
      back:'<path d="M15 5l-7 7 7 7"/>',
      search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
      sliders:'<path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
      near:'<circle cx="12" cy="12" r="8"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/><circle cx="12" cy="12" r="2"/>',
      info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
      user:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="9" r="3"/><path d="M5 18Q12 10 19 18"/>',
      heart:'<path d="M12 21C10 19 2 14 2 8.5A5.3 5.3 0 0 1 12 6 5.3 5.3 0 0 1 22 8.5C22 14 14 19 12 21Z"/>',
      close:'<path d="M5 5l14 14M5 19 19 5"/>'
    };
    const themes = {
      mexican:[x('Mexicana','Mexican','Мексиканская'),'#500b7c','#240731','#5921b8'],
      american:[x('Americana','American','Американская'),'#00545d','#002d33','#7632ae'],
      italian:[x('Italiana','Italian','Итальянская'),'#b82a32','#511810','#e42d29'],
      japanese:[x('Japonesa','Japanese','Японская'),'#0d716b','#003337','#009e97'],
      mediterranean:[x('Mediterránea','Mediterranean','Средиземноморская'),'#13765a','#1d2e12','#70a31b'],
      dessert:[x('Postres','Desserts','Десерты'),'#94228e','#4d1535','#db207b']
    };
    const brand = window.FTS9 || {};
    const asset = name => brand.asset?.(name) || './assets/compact9/' + name;
    const cuisine = row => {
      if(!row.themeId&&(!row.menuTrim||row.menuTrim==='auto')&&/bbq/i.test(row.cuisine))return 'american';
      const id = brand.theme?.(row);
      if (Object.hasOwn(themes,id)) return id;
      const text = row.cuisine.toLowerCase();
      if (/bbq|grill|burger|american/.test(text)) return 'american';
      if (/ital|pizz|past/.test(text)) return 'italian';
      if (/jap|sushi|ramen/.test(text)) return 'japanese';
      if (/medit|greek/.test(text)) return 'mediterranean';
      if (/dess|postre|ice cream/.test(text)) return 'dessert';
      return 'mexican';
    };
    const read = (storage,key,fallback) => {
      try { return JSON.parse(window[storage].getItem('fts3:'+key)) ?? fallback; }
      catch { return fallback; }
    };
    const save = (storage,key,value) => {
      try { window[storage].setItem('fts3:'+key,JSON.stringify(value)); return true; }
      catch { return false; }
    };
    const photo = (src,cls='') => {
      const img = make('img',cls);
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error',()=>img.remove(),{once:true});
      img.src = src;
      return img;
    };
    const favorites = window.ftsFavoriteVenues9 || read('localStorage','saved-venues',[]);
    const saved = new Set(Array.isArray(favorites) ? favorites.filter(id => uuid.test(id)) : []);
    const key = 'directory:filters9';
    const prefs = read('sessionStorage',key,{});
    const strings = {
      all:x('Todos','All Places','Все места'),saved:x('Guardados aquí','Saved Here','Сохраненные'),
      filter:x('Filtros','Filters','Фильтры'),clear:x('Restablecer','Reset','Сбросить'),
      open:x('Abierto ahora','Open now','Открыто сейчас'),close:x('Cerrar','Close','Закрыть'),
      more:x('Detalles','Details','Подробнее'),preview:x('Menú de prueba','Demo Menu','Демо-меню')
    };
    const original = Object.fromEntries(['cityFilter','kind','open','budget','radius'].map(k=>[k,$('#'+k)]));
    const q = $('#q'), near = $('#near'), entry = $('#entry'), notice = $('#notice'), exact = $('#exactMenu');
    const mapEl = $('#map'), aside = mapEl.parentElement, results = $('#results'), owner = $('#owner');
    const header = $('header'), toggle = $('#entryToggle'), form = q.form;
    const selectedThemes = new Set(Array.isArray(prefs.themes)?prefs.themes.filter(id=>Object.hasOwn(themes,id)):[]);
    let favoritesOnly = prefs.saved===true, restored = false, map, mapMode=false, geoPin;
    let rows=[], expanded='', active='', redraw=true, firstRender=true;
    let requestedLocation=false;
    let pendingRadius='';
    const markerByElement = new WeakMap();
    body.classList.add('compact9');
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    function colorMode() {
      let mode;
      try { mode = localStorage.getItem('fts3:taco-guest-theme'); } catch {}
      body.classList.toggle('night9',mode==='night' || (mode!=='day' && media.matches));
    }
    colorMode();
    media.addEventListener?.('change',colorMode);
    window.addEventListener('pageshow',colorMode);

    const mapTop=make('div','dTop');
    const back=button(strings.all,icons.back);
    const spacer=make('span');
    spacer.style.width='48px';
    mapTop.append(back,make('strong',null,'FTS'),spacer);
    header.before(mapTop);
    logo.replaceChildren(photo(asset('brand.png')));
    logo.setAttribute('aria-label','FTS · '+labels[1]);
    function profile() {
      if (!toggle || toggle.querySelector('svg')) return;
      toggle.setAttribute('aria-label',labels[4]+' · '+toggle.textContent);
      toggle.innerHTML = svg(icons.user);
    }
    if (toggle) {
      profile();
      new MutationObserver(profile).observe(toggle,{childList:true});
    }
    const more = make('div','dMore');
    const project = $('.project-tools .project-link');
    if (project) more.append(project);
    if (owner) {
      owner.lastChild.textContent=x('Acceso para dueños','Owner Sign-In','Вход для владельца');
      results.append(owner);
    }
    results.append($('#nearby'),more);
    const tabs = make('div','dTabs');
    const all = button(strings.all,null,'dAll'), only = button(strings.saved,null,'dSaved');
    tabs.append(all,only);
    results.prepend(tabs);
    const clear = button(strings.clear,null,'dClear');
    const empty=make('div','dEmpty');
    empty.append(make('p',null,x('No hay resultados','No matches','Ничего не найдено')),clear);
    empty.hidden=true;
    cards.after(empty);
    const filterBtn=button(strings.filter,icons.sliders);
    filterBtn.id='filters9';
    filterBtn.setAttribute('aria-haspopup','dialog');
    form.insertAdjacentHTML('afterbegin',svg(icons.search));
    form.append(filterBtn);
    const nearLabel=near.textContent;
    near.addEventListener('click',()=>{
      requestedLocation=near.getAttribute('aria-pressed')!=='true';
      if(!requestedLocation){geoPin=null;redraw=true;}
      else if(pendingRadius){original.radius.value=pendingRadius;pendingRadius='';}
    },true);
    near.title=nearLabel;
    near.setAttribute('aria-label',nearLabel);
    near.classList.add('dIcon');
    near.innerHTML=svg(icons.near);
    const peek=make('div','dPeek'), noPins=button(strings.all,null,'dNoPins');
    peek.hidden=noPins.hidden=true;
    peek.setAttribute('aria-live','polite');
    aside.append(near,peek,noPins);
    const controls = [...body.querySelectorAll('main .controls')];
    controls.forEach(box=>box.hidden=true);
    const mapButton=dock.querySelector('[data-fts-tab=map]');
    function placeholder() {
      const short=q.clientWidth<245;
      const hint=mapMode?x('Buscar comida','Search food','Найти еду'):
        short?x('Nombre o número','Name or number','Название или №'):x('Nombre, cocina o número','Name, cuisine or #','Название, кухня или №');
      q.placeholder=hint;
      q.setAttribute('aria-label',hint);
    }
    window.addEventListener('resize',placeholder);
    function setView(next,scroll=true) {
      mapMode=!!next&&!mapEl.hidden;
      body.classList.toggle('map9',mapMode);
      header.hidden=results.hidden=mapMode;
      mapTop.hidden=!mapMode;
      aside.inert=!mapMode;
      if (mapMode) {
        mapButton.setAttribute('aria-current','page');
        if(entry&&!entry.hidden) $('#entryToggle')?.click();
      } else mapButton.removeAttribute('aria-current');
      if (mapEl.hidden) {
        mapButton.disabled=true;
        if(!$('#fallback').textContent) $('#fallback').textContent=x('Mapa no disponible','Map unavailable','Карта недоступна');
        if(!$('#fallback').classList.contains('dFallback')) {
          $('#fallback').classList.add('dFallback');
          $('#fallback').style.position='static';
          results.insertBefore($('#fallback'),tabs);
          form.append(near);
          near.style.position='static';
        }
      }
      placeholder();
      if(scroll||mapMode!== (location.hash==='#map')){
        const url=new URL(location.href);
        if(mapMode)url.hash='map';else if(url.hash==='#map')url.hash='';
        history.replaceState(history.state,'',url);
        window.scrollTo(0,0);
      }
      if(mapMode) {
        map?.invalidateSize({animate:false,pan:false});
        if (scroll) fitVisible();
        loadVisiblePins();
      }
      updateCount();
    }
    mapButton.onclick=()=>setView(true);
    noPins.onclick=back.onclick=()=>setView(false);
    for (const id of ['openMap','browseMap','locateMe']) $('#'+id)?.addEventListener('click',()=>setView(true));
    function sheet(title) {
      const dialog=make('dialog','dSheet'), heading=make('div','dRow');
      dialog.setAttribute('aria-label',title);
      const close=button(strings.close,icons.close);
      close.onclick=()=>dialog.close();
      heading.append(make('h2',null,title),close);
      dialog.append(heading);body.append(dialog);
      return dialog;
    }
    const filters=sheet(strings.filter);
    const chips=make('div','dThemes');
    for(const [id,[label]] of Object.entries(themes)) {
      const chip=button(label,null,'dChip');
      chip.dataset.cuisine=id;
      chip.prepend(photo(asset('map-badges/'+id+'.png')));
      chip.onclick=()=>chip.setAttribute('aria-pressed',String(chip.getAttribute('aria-pressed')!=='true'));
      chips.append(chip);
    }
    const fields=make('div','controls');
    const checks=make('div','controls');
    function checkbox(labelText,id) {
      const label=make('label',null,labelText);
      const input=make('input');
      input.type='checkbox';input.id=id;
      label.prepend(input);checks.append(label);
      return input;
    }
    const open9=checkbox(strings.open,'open9'), saved9=checkbox(strings.saved,'saved9');
    const actions=make('div','dRow dApply');
    const reset=button(strings.clear,null,'dReset'), apply=button(x('Aplicar','Apply','Применить'),null,'dApplyButton');
    apply.id='apply9';
    actions.append(reset,apply);
    filters.append(make('h3',null,x('Cocina','Cuisine','Кухня')),chips,checks,fields,actions);
    const copies={};
    function populate(reset=false) {
      for(const chip of chips.children) chip.setAttribute('aria-pressed',String(!reset&&selectedThemes.has(chip.dataset.cuisine)));
      saved9.checked=!reset&&favoritesOnly;
      open9.checked=!reset&&original.open.checked;
      fields.replaceChildren();
      for(const [id,field] of Object.entries(original)) {
        if(id==='open') continue;
        const copy=field.cloneNode(true);
        copy.id=id+'9';
        copy.value=reset?'':(id==='radius'&&pendingRadius?pendingRadius:field.value);
        fields.append(copy);
        copies[id]=copy;
      }
    }
    function saveFilters() {
      save('sessionStorage',key,{saved:favoritesOnly,themes:[...selectedThemes],open:original.open.checked,
        budget:original.budget.value,cityFilter:original.cityFilter.value,kind:original.kind.value,radius:original.radius.value||pendingRadius});
    }
    function updateCount() {
      only.setAttribute('aria-pressed',String(favoritesOnly));
      all.setAttribute('aria-pressed',String(!favoritesOnly));
      filterBtn.classList.toggle('on9',favoritesOnly||!!selectedThemes.size||original.open.checked||
        ['cityFilter','budget','radius','kind'].some(k=>!!original[k].value));
      const matches=rows.filter(row=>!row.card.hidden);
      const ready=restored&&typeof q.oninput==='function';
      empty.hidden=!ready||!!matches.length;
      noPins.hidden=!ready||matches.some(r=>!!r.marker);
      noPins.textContent=matches.length?x('Ver lista','View list','Открыть список'):x('Sin resultados','No matches','Нет совпадений');
      if(ready) $('#count').textContent=x('Lugares','Places','Найдено')+' · '+matches.length;
    }
    function submitFilters() {
      selectedThemes.clear();
      for(const chip of chips.children) if(chip.getAttribute('aria-pressed')==='true')selectedThemes.add(chip.dataset.cuisine);
      pendingRadius='';
      favoritesOnly=saved9.checked;
      original.open.checked=open9.checked;
      for(const [id,copy] of Object.entries(copies))original[id].value=copy.value;
      saveFilters(); updateCount();
      redraw=true;
      q.oninput?.(new Event('input'));
      if(original.radius.value&&near.getAttribute('aria-pressed')!=='true')near.click();
    }
    filterBtn.onclick=()=>{populate();filters.showModal()};
    reset.onclick=()=>populate(true);
    apply.onclick=()=>{filters.close();submitFilters()};
    clear.onclick=()=>{populate(true);q.value='';submitFilters()};
    only.onclick=()=>{favoritesOnly=true;saveFilters();applyLocal(true)};
    all.onclick=()=>{favoritesOnly=false;saveFilters();applyLocal(true)};
    q.addEventListener('input',()=>{redraw=true});
    form.onsubmit=e=>{
      e.preventDefault();
      if(!exact.hidden)exact.click();
      else if(q.value.trim()) {q.blur();setView(false)}
    };
    function heart(row) {
      const b=button(strings.saved+' · '+row.name,icons.heart,'dIcon dHeart');
      b.dataset.venue=row.id;
      b.setAttribute('aria-pressed',String(saved.has(row.id)));
      b.onclick=()=>{
        if(!uuid.test(row.id))return;
        const value=!saved.has(row.id);
        if(value)saved.add(row.id);
        else saved.delete(row.id);
        const ok=save('localStorage','saved-venues',[...saved]);
        try{
          const native=window.webkit?.messageHandlers?.ftsFavorite9;
          if(native) native.postMessage({id:row.id,saved:value});
          else if(!ok)notice.textContent=x('Solo para esta visita.','Saved for this visit only.','До закрытия страницы.');
        }catch{}
        for(const other of body.querySelectorAll('.dHeart'))if(other.dataset.venue===row.id)other.setAttribute('aria-pressed',String(value));
        if(favoritesOnly)applyLocal(false);
      };
      return b;
    }
    function emblem(row) {
      const mark=make('span','dMark');
      mark.setAttribute('aria-hidden','true');
      const initials=row.name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
      const image=brand.logo?.(row);
      if(row.sample&&!image)mark.append(initials||'FTS',photo(asset('map-badges/'+row.theme+'.png')));
      else {
        mark.append(initials||'FTS',photo(asset('frames/'+row.theme+'.png')));
        if(image)mark.append(photo(image,'dOwner'));
      }
      return mark;
    }
    const demoPhotos={'07':'visit/ej-tacos-paper.webp','12':'costa/01.webp','16':'kitchens/lc4.webp'};
    function visual(row) {
      const {card,go}=row;
      const [,tile,pill,pin]=themes[row.theme];
      card.style.setProperty('--tile',tile);
      card.style.setProperty('--pill',pill);
      const plate=make('span','dPlate');
      const useCosta=['plate-costa','costa'].includes(row.plateStyleId) ||
        (!['classic','plate'].includes(row.plateStyleId)&&row.theme==='american');
      plate.append(photo(asset(useCosta?'plate-costa.png':'plate.png')));
      const food=row.sample&&demoPhotos[row.number]?'./assets/'+demoPhotos[row.number]:row.food;
      if(food)plate.append(photo(food,'dDish'));
      go.querySelector('.dMark')?.remove();
      go.querySelector('.dPlate')?.remove();
      go.prepend(emblem(row));go.append(plate);
      if(row.pin) {
        row.pin.style.setProperty('--pin',pin);
        row.pinLogo=emblem(row);
        if(!row.pin.classList.contains('dGroup'))row.pin.replaceChildren(row.pinLogo);
      }
    }
    // Older directory pages only expose a generic cover which could be a truck.
    // Keep that image in Details. Request a menu for a visible owner card only,
    // and use actual dish images on the plate. The public API never needs a token.
    const publicMenus=new Map();
    async function loadIdentity(row) {
      if(row.sample||!uuid.test(row.id)||row.loading||row.loaded||row.failed)return;
      row.loading=true;
      const key=row.id+':'+(row.coverVersion??Math.floor(Date.now()/30000));
      if(!publicMenus.has(key)){
        if(publicMenus.size>=12)publicMenus.delete(publicMenus.keys().next().value);
        const api='https://fts-compact-v3.trenershelest.workers.dev';
        const request=fetch(api+'/api/menu?listing='+encodeURIComponent(row.id),{
          credentials:'omit',signal:AbortSignal.timeout(12000)
        }).then(async res=>{
          if(!res.ok)throw Error('menu');
          const menu=await res.json();
          if(menu.listing!==row.id)throw Error('listing');
          const dishes=Array.isArray(menu.dishes)?menu.dishes:[];
          const first=dishes.find(d=>d.id===menu.special?.id&&d.photo&&d.stock!==0)
            ||dishes.find(d=>d.photo&&d.stock!==0)||dishes.find(d=>d.photo);
          let food='';
          if(typeof first?.photo==='string') {
            const src=new URL(first.photo,api+'/studio/');
            if(src.origin===api||/^data:image\/(jpeg|png|webp);base64,/.test(src.href))food=src.href;
          }
          return {food,menuTrim:menu.menuTrim||menu.display?.menuTrim,themeId:menu.themeId||menu.branding?.themeId,
            plateStyleId:menu.plateStyleId||menu.display?.plateStyleId,logo:brand.logo?.(menu)||menu.logo,truck:{logo:menu.truck?.logo}};
        });
        publicMenus.set(key,request);
      }
      try{
        const result=await publicMenus.get(key);
        if(!row.card.isConnected)return;
        Object.assign(row,result);row.loaded=true;
        row.theme=cuisine(row);
        visual(row);
        if(row.id===active)peek.querySelector('.dMark')?.replaceWith(emblem(row));
      } catch { publicMenus.delete(key);row.failed=true; }
      finally{
        row.loading=false;
        if(row.card.isConnected && mapMode)loadVisiblePins();
      }
    }
    let identityTimer;
    function loadVisiblePins(){
      clearTimeout(identityTimer);
      // Maintain four slots, filling them from the latest viewport as requests finish.
      // A cluster does not need individual photos until its members are visible.
      identityTimer=setTimeout(()=>{
        if(!mapMode||!map)return;
        const bounds=map.getBounds(),center=map.getCenter();
        const slots=Math.max(0,4-rows.filter(r=>r.loading).length);
        if(!slots)return;
        const visible=rows.filter(r=>!r.sample&&!r.loaded&&!r.loading&&!r.failed&&uuid.test(r.id)&&r.pin&&!r.pin.hidden&&!r.group?.[1]&&r.marker&&bounds.contains(r.marker.getLatLng()));
        visible.sort((a,b)=>center.distanceTo(a.marker.getLatLng())-center.distanceTo(b.marker.getLatLng()));
        for(const row of visible.slice(0,slots))loadIdentity(row);
      },230);
    }
    function retryFailed(event){
      if(document.hidden&&event.type==="visibilitychange")return;
      for(const r of rows)if(r.failed){
        r.failed=false;
        if(!mapMode&&!r.card.hidden)visibleCards?visibleCards.observe(r.card):loadIdentity(r);
      }
      if(mapMode)loadVisiblePins();
    }
    window.addEventListener('online',retryFailed);
    window.addEventListener('pageshow',retryFailed);
    document.addEventListener('visibilitychange',retryFailed);
    const visibleCards=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting) {
        const row=rows.find(r=>r.card===entry.target);
        if(row)loadIdentity(row);
        visibleCards.unobserve(entry.target);
      }
    }):null;
    function decorate(card,source,pins) {
      const go=card.querySelector('a.go[href]'),details=card.querySelector('article>div');
      const id=new URL(go.href).searchParams.get('listing');
      const number=card.id.slice(1),name=card.querySelector('h2').textContent;
      const loc=card.querySelector('.loc'), h=card.querySelector('h2');
      const paragraphs=details.querySelectorAll('p');
      const data=source.get(id);
      const [parsedAddress,distance='']=paragraphs[0].textContent.replace(/ · ≈ .+$/,'').split(/ · (?=[\d.]+ mi$)/);
      const address=data?.address?.trim()||parsedAddress||data?.city||'';
      const menuCuisine=data?.cuisine?.trim()||paragraphs[1].textContent.replace(/ · (?:Hoy|Today|Сегодня|Desde|From|От|Menú preliminar|Menu preview|Предварительное меню).*$/i,'').replace(/ · $/,'');
      const code=details.querySelector('.menu-code')?.textContent?.trim();
      const catalogID=data?.ftsId?.trim()||(/^FTS\b/i.test(code)?code:['FTS',data?.city,'#'+number].filter(Boolean).join(' '));
      const pin=pins.get(number);
      const row={...source.get(id),card,go,loc,details,id,number,name,pin,marker:markerByElement.get(pin),
        sample:!!details.querySelector('.tags b'),cuisine:menuCuisine,address,distance,
        status:details.querySelector('.tags span').textContent,accepting:!details.querySelector('.tags .off')};
      row.theme=cuisine(row);
      // An unknown cuisine may use the default frame. It must not silently
      // become a Mexican search result solely because of that fallback.
      const known=/(taco|mexi|ital|pizz|pasta|jap[ao]|sushi|ramen|grill|bbq|burger|americ|medit|greek|gyro|kebab|postre|dessert|dulce|helado|café|ice cream|мексик|итал|пицц|япон|суши|америк|бургер|средизем|греч|десерт)/i;
      row.category=known.test(row.cuisine+' '+row.name)?cuisine({...row,menuTrim:'auto',themeId:null,branding:null}):'';
      paragraphs[0].textContent=address+(distance?' · '+distance:'');
      const text=make('div','dTitle');
      text.append(make('span','dNum',catalogID),h,make('span','dCuisine',row.cuisine));
      go.setAttribute('aria-label',name+' · '+labels[1]+' · '+row.status);
      go.replaceChildren(text);
      const line=make('div','dAddress');
      const info=button(strings.more+' · '+row.name,icons.info);
      const where=loc||make('span','dAddressText');
      where.textContent=address||labels[2];
      if(loc) {
        const select=loc.onclick;
        loc.setAttribute('aria-label',labels[2]+' · '+where.textContent);
        loc.onclick=e=>{
          setView(true,false);
          select.call(loc,e);
          showPeek(row);
          window.scrollTo(0,0);
        };
      }
      line.append(info,where,heart(row));
      details.className='dExtra';details.id='venue-details-'+number;details.hidden=true;
      info.setAttribute('aria-expanded','false');
      info.setAttribute('aria-controls',details.id);
      info.onclick=()=>{
        details.hidden=!details.hidden;
        info.setAttribute('aria-expanded',String(!details.hidden));
        if(!details.hidden)details.scrollIntoView({block:'nearest'});
      };
      const originalPhoto=card.querySelector('.pic');
      if(!row.sample&&originalPhoto)details.append(originalPhoto);
      card.replaceChildren(go,line,details);
      card.addEventListener('click',e=>{
        if(!e.target.closest('a,button,.dExtra'))go.click();
      });
      if(!row.sample){
        if(visibleCards)visibleCards.observe(card);
        else loadIdentity(row);
      }
      visual(row);
      if(pin) {
        row.pinTitle=pin.getAttribute('aria-label')||name;
        // Leaflet delegates marker interactions to the map. Intercept clusters
        // first so tapping a count cannot accidentally select the front pin.
        const handle=e=>{
          if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;
          if(row.group?.length>1){
            e.preventDefault(); e.stopPropagation();
            openGroup(row.group); return;
          }
          if(e.type==='keydown'){e.preventDefault();e.stopPropagation();pin.click();return}
          showPeek(row);
        };
        pin.addEventListener('click',handle);
        pin.addEventListener('keydown',handle);
      }
      return row;
    }
    function toggleDetails(state) {
      expanded=state?active:'';
      peek.querySelector('.dExtra').hidden=!state;
      peek.querySelector('.dLabel').setAttribute('aria-expanded',String(state));
    }
    function hidePeek() {
      active=expanded='';
      peek.hidden=true;
      peek.replaceChildren();
      aside.style.removeProperty('--peek');
    }
    function showPeek(row) {
      active=row.id;
      const label=button(row.name,null,'dLabel');
      label.removeAttribute('aria-label');
      label.setAttribute('aria-controls','peekMore9');
      label.onclick=()=>toggleDetails(expanded!==active);
      const status=make('small',row.accepting?'dOk':'',row.status+(row.distance?' · '+row.distance:''));
      label.append(status);
      const menu=make('a','go',labels[1]);
      menu.href=row.go.href;
      menu.onclick=row.go.onclick;
      const summary=make('div','dRow');
      summary.append(emblem(row),label,menu);
      const detail=row.details.cloneNode(true);
      detail.id='peekMore9';
      detail.querySelector('.pic')?.remove();
      const actions=make('div','dRow');
      const close=button(strings.close,null,'dClose');
      close.onclick=hidePeek;
      actions.append(heart(row),close);
      detail.append(actions);
      peek.replaceChildren(summary,detail);peek.scrollTop=0;
      toggleDetails(expanded===active);
      peek.hidden=false;
      loadIdentity(row);
      requestAnimationFrame(()=>{
        if(!peek.hidden&&row.marker&&map&&active===row.id)map.panInside(row.marker.getLatLng(),{
          paddingTopLeft:[26,56],paddingBottomRight:[28,Math.min(mapEl.clientHeight*.47,peek.offsetHeight+28)],animate:false});
      });
    }
    if(typeof ResizeObserver==='function') {
      new ResizeObserver(()=>{
        if(!peek.hidden)aside.style.setProperty('--peek',peek.offsetHeight+'px');
      }).observe(peek);
      new ResizeObserver(()=>map?.invalidateSize({pan:false,animate:false})).observe(mapEl);
    }
    const members=sheet(x('Lugares','Places','Заведения'));
    function openGroup(group) {
      const bounds=window.L.latLngBounds(group.map(r=>r.marker.getLatLng()));
      const max=map.getMaxZoom();
      if(!bounds.getNorthEast().equals(bounds.getSouthWest())&&map.getZoom()<max){
        map.setView(bounds.getCenter(),Math.min(max,Math.max(map.getZoom()+1,map.getBoundsZoom(bounds,false,[96,116]))));
        return;
      }
      members.replaceChildren(members.firstChild);
      for(const row of group) {
        const member=button(row.name,null,'dMember');
        member.prepend(emblem(row));
        member.onclick=()=>{members.close();row.loc.click()};
        members.append(member);
      }
      members.showModal();
    }
    function fitVisible() {
      if(!map||!mapMode||!rows.length)return;
      const visible=rows.filter(row=>!row.card.hidden&&row.marker);
      if(!visible.length)return;
      const samples=visible.filter(row=>row.sample);
      const subset=firstRender&&params.has('listing')&&samples.length>1&&samples.some(row=>row.id===params.get('listing'))?samples:visible;
      map.fitBounds(subset.map(row=>row.marker.getLatLng()),{
        paddingTopLeft:[42,68],paddingBottomRight:[42,48],maxZoom:15,animate:false});
      firstRender=false;
    }
    function cluster() {
      if(!map)return;
      const buckets=new Map(), groups=[];
      // Build buckets around the pin that will remain on screen. Moving the
      // representative afterwards could put two visible pins on top of each other.
      const priority=r=>r.id===active?2:r.pin?.classList.contains('current')?1:0;
      const order=new Map(rows.map((r,i)=>[r,i]));
      const ranked=rows.slice().sort((a,b)=>priority(b)-priority(a));
      for(const row of ranked) {
        if(!row.pin||!row.marker)continue;
        row.pin.hidden=row.card.hidden;
        if(row.pin.hidden)continue;
        const point=map.latLngToLayerPoint(row.marker.getLatLng());
        const gx=Math.floor(point.x/52),gy=Math.floor(point.y/52);
        let found;
        for(let x=gx-1;!found&&x<=gx+1;x++)for(let y=gy-1;!found&&y<=gy+1;y++){
          found=buckets.get(x+','+y)?.find(g=>g.point.distanceTo(point)<52);
        }
        if(found)found.members.push(row);
        else {
          const key=gx+','+gy;
          if(!buckets.has(key))buckets.set(key,[]);
          const group={point,members:[row]};
          buckets.get(key).push(group);groups.push(group);
        }
      }
      for(const {members} of groups) {
        const front=members[0];
        members.sort((a,b)=>order.get(a)-order.get(b));
        for(const row of members){
          const grouped=members.length>1;
          row.group=members;
          row.pin.hidden=row!==front;
          row.pin.classList.toggle('dGroup',grouped);
          const title=grouped?members.length+' '+x('lugares','places','точек'):row.pinTitle;
          row.pin.title=title;row.pin.setAttribute('aria-label',title);
          if(grouped)row.pin.textContent=String(members.length);
          else if(row.pin.firstChild!==row.pinLogo)row.pin.replaceChildren(row.pinLogo);
        }
      }
    }
    function bindMap(instance) {
      if(!instance||map||instance.getContainer()!==mapEl)return;
      map=instance;
      map.on('zoomend resize',cluster);
      map.on('moveend',loadVisiblePins);
      map.on('click',e=>{if(!e.originalEvent?.target.closest('.pin'))hidePeek()});
      map.on('layeradd',event=>{
        if(event.layer instanceof window.L.CircleMarker&&near.getAttribute('aria-pressed')==='true'){
          geoPin=event.layer;redraw=false;
          requestAnimationFrame(()=>{
            if(mapMode&&geoPin&&map.hasLayer(geoPin))map.setView(geoPin.getLatLng(),14,{animate:false});
          });
        }
      });
      map.invalidateSize({pan:false,animate:false});
    }
    // A WKUserScript can run before the hosted page has the render bridge.
    // Only subscribe to actual Leaflet marker additions. Never intercept fetch.
    if(window.L?.Marker)window.L.Marker.addInitHook(function() {
      if(this.options.icon?.options?.className!=='pin')return;
      this.on('add',()=>{
        const el=this.getElement();
        if(!el||!mapEl.contains(el))return;
        markerByElement.set(el,this);
        bindMap(this._map);
      });
    });
    function applyLocal(fit) {
      let lastDemo=false;
      const exactMatch=exact.hasAttribute('href');
      for(const row of rows){
        const visible=exactMatch||((!favoritesOnly||saved.has(row.id))&&(!selectedThemes.size||selectedThemes.has(row.category)));
        row.card.hidden=!visible;
        if(row.pin)row.pin.hidden=!visible;
        if(row.demoLabel)row.demoLabel.hidden=!visible||lastDemo;
        if(visible)lastDemo=row.sample;
      }
      if(active&&!rows.some(row=>row.id===active&&!row.card.hidden))hidePeek();
      cluster();
      if(fit)fitVisible();
      loadVisiblePins();
      updateCount();
    }
    function refreshRows() {
      if(typeof q.oninput!=='function')return;
      if(!restored) {
        restored=true;
        if(!params.get('city')&&prefs.cityFilter)original.cityFilter.value=prefs.cityFilter;
        original.open.checked=prefs.open===true;
        for(const k of ['budget','kind','radius'])if(prefs[k])original[k].value=prefs[k];
        // A restored distance needs a fresh location. Never reuse coordinates
        // from another session or request geolocation on page load.
        if(original.radius.value&&near.getAttribute('aria-pressed')!=='true') {
          pendingRadius=original.radius.value;
          original.radius.value='';
          notice.textContent=x('Activa tu ubicación para usar la distancia.','Turn on location to filter by distance.','Для фильтра по расстоянию нужна геопозиция.');
        }
        if(original.open.checked||original.budget.value||original.cityFilter.value||original.kind.value||
          (!window.ftsDirectory9&&!map&&mapEl.querySelector('.pin'))) {
          // Late injection: recreate markers once so their public add hooks fire.
          q.oninput(new Event('input'));
          return;
        }
      }
      visibleCards?.disconnect();
      members.close();
      const source=window.ftsDirectory9;
      if(source) {
        bindMap(source.map);
        for(const marker of source.markers.values())if(marker.getElement())markerByElement.set(marker.getElement(),marker);
      }
      const byId=new Map((source?.rows||[]).map(v=>[v.id,v]));
      const pins=new Map([...mapEl.querySelectorAll('.pin')].map(pin=>[pin.getAttribute('aria-label')?.split(' ')[0],pin]));
      cards.querySelector(':scope>button')?.remove();
      rows=[...cards.querySelectorAll('article')].map(card=>decorate(card,byId,pins));
      for(const row of rows)if(row.sample){
        row.demoLabel=make('p','dDemo',strings.preview);
        row.card.before(row.demoLabel);
      }
      if(params.get('listing')&&firstRender){
        const current=rows.find(row=>row.id===params.get('listing'));
        current?.card.classList.add('selected');current?.pin?.classList.add('current');
      }
      applyLocal(redraw);
      redraw=false;
      const current=rows.find(r=>r.id===active&&!r.card.hidden);
      if(current)showPeek(current);
      else hidePeek();
    }
    new MutationObserver(changes=>{
      if(changes.some(change=>[...change.addedNodes,...change.removedNodes].some(n=>n.matches?.('article'))||
         [...change.addedNodes].some(n=>n.matches?.('button'))))refreshRows();
    }).observe(cards,{childList:true});
    const geoState=new MutationObserver(()=>{
      if(!near.disabled&&requestedLocation&&near.getAttribute('aria-pressed')!=='true'&&!original.radius.value){
        requestedLocation=false;
        if(typeof q.oninput==='function'){
          redraw=true; q.oninput(new Event('input'));
        }
      }
      if(near.getAttribute('aria-pressed')!=='true')geoPin=null;
      if(!near.disabled)saveFilters();
    });
    geoState.observe(near,{attributes:true,attributeFilter:['aria-pressed','disabled']});
    setView(location.hash==='#map'&&!params.has('entry'),false);
    if(typeof q.oninput==='function')refreshRows();
  }

  // The directory's deferred script creates the original return link.
  if (document.readyState !== 'complete' && !document.querySelector('#return-v3')) {
    document.addEventListener('DOMContentLoaded', mount, { once:true });
  } else {
    mount();
  }
})();
