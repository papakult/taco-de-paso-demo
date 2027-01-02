(() => {
  'use strict';
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const studio = (local || location.origin === 'https://fts-compact-v3.trenershelest.workers.dev') &&
    /^\/studio(?:\/(?:index\.html)?)?$/.test(location.pathname);
  const guest = (local || location.origin === 'https://papakult.github.io') &&
    (/^\/taco-de-paso-demo\/v3(?:\/(?:index\.html)?)?$/.test(location.pathname) ||
     (local && /^\/(?:v3\/|guest\/)?(?:index\.html)?$/.test(location.pathname)));
  const draft = self !== top && new URLSearchParams(location.search).has('draftView');
  if (!(studio && self === top) && !(guest && (self === top || draft))) return;

  const studioCSS = `
  @media screen {
    body.s31-active #s31 .s31-grid,
    body.s31-active #inv31 .i31grid:not(.i31preview) {grid-auto-rows:1fr}
    body.s31-active #s31 .s31-grid > .s31-b {height:100%}
    body.s31-active #s31 .s31-grid > .s31-b > small {margin-top:auto}
    body.s31-active #inv31 .i31grid .i31row:not(.i31stop) .i31entry {min-height:100%}
    body.s31-active #inv31 .i31grid .i31stop {grid-template-rows:1fr auto}
    body.s31-active #inv31 .i31rail button {
      white-space:normal;
      overflow-wrap:anywhere;
      text-wrap:balance;
    }
    body.ownerBoard.s31-active main:has(>dialog#deskPreview.guest-draft:not(.draftPaper)[open]),
    body.ownerBoard.s31-active main > dialog#deskPreview.guest-draft:not(.draftPaper)[open] {
      height:var(--p31-viewport,100dvh)!important;
      max-height:var(--p31-viewport,100dvh)!important;
    }
    body.ownerBoard.s31-active main > dialog#deskPreview.guest-draft[open] > header > div {
      background:var(--s-card)!important;
      color:var(--s-ink)!important;
      padding:0!important;
    }
    body.ownerBoard.s31-active main > dialog#deskPreview.guest-draft[open] > header small {
      color:var(--s-muted)!important;
    }
  }`;
  const guestCSS = `
  @media screen {
    .compact-v3 #app .v3top .v3where small {
      white-space:normal;overflow-wrap:anywhere;line-height:1.2;
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;
    }
    .compact-v3 #app .v3top .v3where {gap:4px}
    .compact-v3 #app .v3top {padding-inline:9px}
    .compact-v3 #app .v3top .v3where b {text-wrap:balance}
  }
  /* Leave room for View menu above the fixed dock on short phone screens. */
  @media screen and (max-height:710px) and (max-width:560px) {
    .compact-v3 #app .v3top {padding-block:5px}
    .compact-v3 #app #v3tools[data-icons31] {--i31-top:38px;--i31-low:32px}
    .compact-v3 #app #v3tools[data-icons31] .i31-band {padding-block:1px}
    .compact-v3 #app #v3tools[data-icons31] .store-top {padding-block:6px 12px}
    .compact-v3 #app #v3tools[data-icons31] .store-top-radio {margin-block:0}
    .compact-v3 #app #v3tools[data-icons31] .store-copy {padding-block:8px}
    .compact-v3 #app #v3tools[data-icons31] .store-copy .guest-local {margin-bottom:8px;padding-block:4px}
    .compact-v3 #app #v3tools[data-icons31] .store-copy h1 {font-size:clamp(22px,6.8vw,28px);padding-block:.25em}
    .compact-v3 #app #v3tools[data-icons31] .store-copy .pickup-line {margin-block:10px 8px;font-size:1rem}
    .compact-v3 #app #v3tools[data-icons31] .store-copy .gold {min-height:44px;padding-block:9px}
  }
  @media screen and (max-width:560px) and (max-height:650px) {
    .compact-v3 #app #v3tools[data-icons31] .store-copy:has(.gold) {
      display:flex;flex-direction:column;align-items:center;
    }
    .compact-v3 #app #v3tools[data-icons31] .store-copy .guest-local {order:-2;margin-bottom:12px}
    .compact-v3 #app #v3tools[data-icons31] .store-copy .gold {order:-1;margin:0 auto 15px}
  }
  @media screen and (max-width:560px) and (max-height:540px) {
    .compact-v3 #app #v3tools[data-icons31] .store-copy .gold {order:-3}
  }
  @media screen {
    .compact-v3 #app .v3top > :is(button,a:not(.v3where)),
    .compact-v3 #app .store .menu-grid .dish .v3heart {
      min-width:44px;min-height:44px;box-sizing:border-box;
    }
    .compact-v3 #app .store .v3search #dish-find,
    .compact-v3 #app #v3tools .guest-alert-settings button {min-height:44px}
    .compact-v3 #app .store .menu-grid button {scroll-margin-block:86px calc(88px + env(safe-area-inset-bottom))}
    .compact-v3 #app .store .dish-area .category-lane.p31-lane {
      display:flex!important;
      align-items:flex-start;
      padding-left:8px;
      gap:0;
      top:0;
      isolation:isolate;
    }
    .compact-v3 #app .dish-area .category-lane.p31-lane .filter-row {
      flex:auto;
      min-width:0;
      align-items:center;
      padding-inline:7px 14px;
      scroll-padding-inline:8px;
    }
    .compact-v3 #app .dish-area .category-lane.p31-lane .filter-row button {
      max-width:calc(100vw - 90px);
      white-space:normal;
      text-wrap:balance;
      overflow-wrap:anywhere;
    }
    .p31-lane .v3thumb {flex-shrink:0}
    .compact-v3 #app .store .dish-area .category-lane button.p31-home {
      position:relative;
      display:grid;
      flex:0 0 46px;
      place-items:center;
      padding:1px;
      width:46px;
      height:46px;
      box-sizing:border-box;
      align-self:center;
      margin:0 0 6px;
      border:1px solid var(--rim);
      border-radius:14px;
      background:#fff;
      box-shadow:0 1px 3px #24133f0d;
      cursor:pointer;
      color:#522599;
    }
    .p31-home img {display:block;width:39px;height:39px;object-fit:contain}
    .p31-home svg {position:absolute;bottom:0;right:0;width:18px;height:18px}
    .p31-home:focus-visible {outline:3px solid var(--pop);outline-offset:2px}
    .p31-home:active {transform:scale(.94)}
    .compact-v3 #app .store .menu-grid:not(.quick-list) {
      grid-auto-rows:1fr;
    }
    .compact-v3 #app .store .menu-grid .dish .dish-picture {
      border-radius:19px;
      overflow:hidden;
      background:#fff;
      box-shadow:0 1px 2px #36136316;
    }
    .compact-v3 #app .store .menu-grid .dish .dish-picture:focus-visible {
      outline:3px solid #7034cd;
      outline-offset:-3px;
    }
    .compact-v3 #app .store .menu-grid .dish .dish-photo {border-radius:inherit}
    .compact-v3 #app .store .menu-grid .dish img.p31-missing {
      object-fit:contain;transform:scale(.62);
    }
    .compact-v3 #app .store .menu-grid:not(.quick-list) .dish .dish-content {gap:4px}
    .compact-v3 #app .store .menu-grid:not(.quick-list) .dish .dish-topline {
      display:grid;
      align-items:center;
      flex:1 0 auto;
      min-width:0;
    }
    .compact-v3 #app .store .menu-grid:not(.quick-list) .dish h3 {text-wrap:balance}
    .compact-v3 #app .store .menu-grid:not(.quick-list) .dish .v3meta {margin:0}
    .compact-v3 #app .store .menu-grid:not(.quick-list) .dish .dish-foot {
      display:grid;
      grid-template-columns:minmax(3.55em,max-content) minmax(0,1fr);
      gap:5px;
      padding-top:2px;
      align-items:center;
      font-size:clamp(14px,4vw,18px);
    }
    .compact-v3 #app .store .menu-grid .dish .dish-foot .dish-price {
      font-variant-numeric:tabular-nums;
      white-space:normal;
      display:flex;flex-wrap:wrap;justify-content:center;align-items:center;
      gap:2px 6px;max-width:100%;line-height:1.13;
    }
    .compact-v3 #app .store .menu-grid .dish .dish-foot .dish-price del {margin:0}
    .compact-v3 #app .store .menu-grid.p31-stacked:not(.quick-list) .dish .dish-foot {
      grid-template-columns:minmax(0,1fr);
    }
    .compact-v3 #app .store .menu-grid.p31-stacked:not(.quick-list) .dish .dish-foot .dish-price {
      min-height:2.25em;text-align:center;
    }
    .compact-v3 #app .store .menu-grid .dish .dish-foot button {
      overflow-wrap:anywhere;white-space:normal;padding-inline:3px;
    }
    @media (max-width:365px) {
      .compact-v3 #app .store .menu-grid:not(.quick-list) .dish .dish-foot {
        grid-template-columns:minmax(0,1fr);
      }
      .compact-v3 #app .store .menu-grid:not(.quick-list) .dish .dish-foot .dish-price {text-align:center}
    }
    body.p31-draft.compact-v3 {padding-bottom:env(safe-area-inset-bottom)!important}
    body.p31-draft #app .store .pickup-actions:empty,
    body.p31-draft #app .store .store-actions > :not(#theme-toggle),
    body.p31-draft #app .store .dish-area .catalog-note,
    body.p31-draft #app #nutrition-add {display:none!important}
    body.p31-draft #app .store .store-actions {display:flex;justify-content:center;gap:0}
    body.p31-draft #app .store .store-actions #theme-toggle {min-width:50px}
    body.p31-draft #app .store .dish-area .p31-search {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:8px;
      min-width:0;
      order:0;
      margin:14px 0 8px;
    }
    body.p31-draft #app .store .dish-area .p31-search #dish-find {
      flex:1;
      min-width:0;
      min-height:46px;
      color:var(--fg);
      background:var(--tile);
      border:1px solid var(--rim);
      font:16px/1.2 system-ui;
      border-radius:14px;
      padding:8px;
      width:100%;
      margin:0;
    }
    body.p31-draft #app .store .dish-area .p31-search #dish-find::placeholder {color:var(--quiet)}
    body.p31-draft #app .store .dish-area .p31-search #list-mode {
      color:var(--fg);background:var(--tile);border:1px solid var(--rim);border-radius:14px;
      font:650 14px/1.2 system-ui;padding:8px;min-height:46px;max-width:44%;
    }
    body.p31-draft #app .store .dish-area .p31-search #list-mode[aria-pressed=true] {
      color:white;background:#6031bc;
    }
    body.p31-draft #app .store .dish-area .filter-row button {padding-inline:13px}
    body.p31-draft #app .store .pickup-panel {
      background:var(--tile);color:var(--fg);border-radius:16px;padding:12px;
      box-sizing:border-box;width:calc(100% - 28px);margin:0 auto 12px;
    }
    body.p31-draft #app .store .pickup-panel :is(h2,p) {color:var(--fg)}
    body.p31-draft #app .store .nutrition-actions {grid-template-columns:1fr}
  }`;

  function homeButton(store, lane) {
    const home = document.createElement('button');
    home.type = 'button';
    home.className = 'p31-home';
    const title = store.querySelector('.tenant-name')?.textContent?.trim() || 'Food Truck Stop';
    const label = ({es:'Volver al inicio',ru:'Вернуться в начало'})[document.documentElement.lang.slice(0,2)] || 'Back to top';
    home.setAttribute('aria-label',label + ' · ' + title);
    home.title = label;
    home.innerHTML = '<img alt="" src="./fts-192.png"><svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" stroke="#fff" stroke-width="1.5" fill="#5731b2"/><path d="M10 15V5m-4 4 4-4 4 4" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
    home.querySelector('img').src = window.FTS9?.asset('brand.png') || './fts.svg';
    home.onclick = () => {
      window.homeFTS31?.();
      store.querySelector('.v3where, .store-wordmark')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    };
    lane.classList.add('p31-lane');
    lane.prepend(home);
  }

  function preview(store, area, strip) {
    // Drafts have no listing ID. The hosted renderer slices a "group-" prefix
    // even when it isn't there. Restore the labels, retaining the actual keys.
    document.body.classList.add('compact-v3','p31-draft');
    const costa = [...strip.querySelectorAll('[data-filter]')].some(b=>['parrilla','sandwiches','bowls'].includes(b.dataset.filter));
    for (const filter of strip.querySelectorAll('[data-filter]')) {
      const key = filter.dataset.filter;
      if (key === 'all') continue;
      let text = key;
      if (typeof guestDishes !== 'undefined' && costa) text = guestDishes.costaCategory(key);
      else if (typeof categoryNames !== 'undefined' && Object.hasOwn(categoryNames,key)) text = gt(categoryNames[key]);
      filter.textContent = text;
      for (const option of area.querySelectorAll('#category-picker option')) {
        if (option.value === key) option.textContent = text;
      }
    }
    const lane = document.createElement('div');
    lane.className = 'category-lane';
    strip.before(lane);
    lane.append(strip);
    const field = area.querySelector('#dish-find');
    const mode = area.querySelector('#list-mode');
    if (field && mode) {
      const search = document.createElement('div');
      search.className = 'p31-search';
      const label = area.querySelector('label[for=dish-find]');
      if (label) field.setAttribute('aria-label',label.textContent);
      field.placeholder = ({es:'Buscar',ru:'Найти блюдо'})[document.documentElement.lang.slice(0,2)] || 'Find a dish';
      search.append(field,mode);
      lane.before(search);
    }
    // Preserve the draft's original dish dialog and never enable ordering here.
    for (const card of area.querySelectorAll('.dish')) {
      const price = card.querySelector('.dish-price');
      const foot = card.querySelector('.dish-foot');
      const pic = card.querySelector('button.dish-picture');
      if (!price || !foot || !pic) continue;
      const details = document.createElement('button');
      details.type = 'button';
      details.textContent = pic.querySelector('span')?.textContent || pic.getAttribute('aria-label');
      details.setAttribute('aria-haspopup','dialog');
      details.setAttribute('aria-label',pic.getAttribute('aria-label') || details.textContent);
      details.onclick = () => pic.click();
      foot.replaceChildren(price,details);
      card.querySelector('h3')?.addEventListener('click',()=>pic.click());
    }
    store.querySelector('.pickup-actions .guest-entry')?.remove();
    const actions = store.querySelector('.pickup-actions');
    if (actions && !actions.childElementCount) actions.remove();
    return lane;
  }

  function start() {
    if (document.getElementById('polish31-css') || (!studio && document.body?.dataset.page !== 'menu')) return;
    const style = document.createElement('style');
    style.id = 'polish31-css';
    style.textContent = studio ? studioCSS : guestCSS;
    document.head.append(style);
    if (studio) {
      // WebKit can keep the smaller browser toolbar height in 100dvh even
      // when this native view fills the screen. Follow the visible viewport.
      const viewport = window.visualViewport;
      const resize = () => {
        const height = viewport?.height || window.innerHeight;
        if (height > 0) document.documentElement.style.setProperty('--p31-viewport',height+'px');
      };
      resize();
      (viewport || window).addEventListener('resize',resize);
      // When the user taps the exposed edge of a category, reveal its label.
      // Only move the horizontal rail, never the owner's page or editor.
      document.addEventListener('click', event => {
        const chip = event.target.closest?.('#inv31 .i31rail button');
        if (!chip) return;
        const rail = chip.parentElement;
        const item = chip.getBoundingClientRect();
        const box = rail.getBoundingClientRect();
        if (item.left < box.left || item.right > box.right) {
          rail.scrollBy({left:item.left - box.left, behavior:'instant'});
        }
      },true);
      return;
    }
    const app = document.getElementById('app');
    if (!app) return;
    function replacePhoto(photo) {
      if (!photo.matches?.('.dish-picture img.dish-photo, .v3thumb img') ||
          photo.getAttribute('src') === './fts-192.png') return;
      photo.classList.add('p31-missing');
      photo.src = './fts-192.png';
    }
    app.addEventListener('error', event => replacePhoto(event.target), true);
    function install() {
      const store = app.querySelector('.store');
      const area = store?.querySelector('.dish-area');
      if (!area || area.querySelector('.p31-home')) return;
      const strip = area.querySelector('.filter-row');
      if (!strip) return;
      const lane = draft ? preview(store, area, strip) : area.querySelector('.category-lane');
      if (!lane) return;
      homeButton(store,lane);
      // The hosted filter is positioned before the home shortcut and the
      // category thumbnails get their final width. Reveal the active chip
      // after that layout, also after rotation, without moving the page.
      const reveal = () => {
        const chip=strip.querySelector('[aria-pressed=true]');
        if (!chip || !strip.clientWidth) return;
        const a=chip.getBoundingClientRect(), b=strip.getBoundingClientRect();
        if (a.left < b.left || a.right > b.right)
          strip.scrollLeft += a.left - b.left - Math.max(0,(b.width - a.width)/2);
      };
      new ResizeObserver(reveal).observe(strip);
      reveal();
      for (const photo of area.querySelectorAll('.dish-picture img.dish-photo, .v3thumb img')) {
        if (photo.complete && !photo.naturalWidth) replacePhoto(photo);
      }
      // Discounts and longer prices need their own line above the action.
      // Keep that baseline common to the visible cards, including after filtering.
      const grid = area.querySelector('.menu-grid');
      if (grid) {
        const prices = () => grid.classList.toggle('p31-stacked',
          [...grid.querySelectorAll('.dish:not([hidden]) .dish-foot .dish-price')].some(p=>p.textContent.trim().length > 6));
        new MutationObserver(prices).observe(grid,{subtree:true,childList:true,characterData:true,attributeFilter:['hidden']});
        prices();
      }
    }
    new MutationObserver(install).observe(app,{childList:true});
    install();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
