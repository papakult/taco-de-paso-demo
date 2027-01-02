// The native menu and the hosted compact guest page share the same controls.
(() => {
  'use strict';
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (self !== top || (!local && location.origin !== 'https://papakult.github.io')) return;
  if (!/^\/taco-de-paso-demo\/v3(?:\/(?:index\.html)?)?$/.test(location.pathname) &&
      !(local && /^\/(?:v3\/|guest\/)?(?:index\.html)?$/.test(location.pathname))) return;

  // Inline vector art. All artwork is decorative, the real text, picker, links and
  // disclosure controls remain in the document and retain their original listeners.
  const art = {
    menu: `
      <path fill="#ffc33b" d="M5 68C0 37 17 16 39 15c18-1 30 10 34 31L22 71Z"/>
      <path fill="#39ee88" d="M8 62q-9-5-3-15-6-12 5-15-1-11 10-12 4-9 12-6 10-9 17-2 12-7 15 6 12 0 10 12 6 4 2 13l-9 7Z"/>
      <path fill="#ff3088" d="M13 46Q3 33 17 29c-4-10 9-17 16-9Q34 7 47 11l1 17q11-20 21-4 4 7-5 11Z"/>
      <path fill="#21d497" d="M4 54q1-12 12-9-3-11 8-11-3-9 7-10 9-8 17 1 11-2 13 9Z"/>
      <path fill="#ed2478" d="M6 68q-1-9 8-9 0-15 9-12 3-16 13-13 9-13 21-5l11 15-46 27Z"/>
      <path fill="#ffc424" d="M11 70C10 50 22 32 40 27c19-5 32 5 37 23 1 4-1 6-5 7L17 73Q12 74 11 70Z"/>
      <path fill="#ff9517" stroke="none" d="M15 68Q60 54 68 35q4 5 7 15 1 4-4 5L17 71q-3 1-2-3Z"/>
      <path stroke="#fff595" stroke-width="4" d="M17 60q4-23 27-28"/>
      <path stroke-width="4.4" d="M27 59h.1M36 49h.1M51 40h.1M58 48h.1M44 55h.1"/>
    `,
    formats: `
      <path stroke-width="7" d="M36 24 22 8M41 24 57 8"/>
      <path stroke="#ffdb29" stroke-width="2.8" d="M36 24 22 8M41 24 57 8"/>
      <g fill="#ffdb29">
        <circle cx="22" cy="8" r="5.6"/><circle cx="57" cy="8" r="5.6"/>
        <path d="M16 65v8q0 7 8 3l5-8m33-3v8q0 7-8 3l-5-8"/>
        <rect x="4" y="21" width="72" height="49" rx="10"/>
      </g>
      <rect x="11" y="28" width="49" height="35" rx="6" fill="#63daff"/>
      <rect x="16" y="33" width="39" height="25" rx="5" fill="#fc175c" stroke="none"/>
      <path stroke="#fff" stroke-width="2.65" d="M21 51V40h4a3.1 3.1 0 0 1 0 6.2h-4M32 40v11h3q5 0 5-5.5T35 40ZM45 51V40h6m-6 5h5"/>
      <g stroke="none" fill="#151028"><circle cx="67" cy="34" r="3.3"/><circle cx="67" cy="45" r="3.3"/><circle cx="67" cy="56" r="3.3"/></g>
    `,
    chat: `
      <g stroke-width="3.8">
        <path fill="#ff357d" d="M52 49Q30 19 52 2q20 16 0 47Z"/>
        <path fill="#0ccf4e" d="M49 44Q45 13 25 9q-5 21 24 35Zm6 0Q59 13 79 9q5 21-24 35Z"/>
        <path fill="#aa178f" d="M33 44Q13 42 13 21q17 0 24 23Zm38 0q20-2 20-23-17 0-24 23Z"/>
        <path fill="#ff9124" d="M25 51Q9 55 2 39q14-7 27 9Zm54 0q16 4 23-12-14-7-27 9Z"/>
        <path fill="#006dc6" d="M25 53Q12 48 4 61q13 6 22-4Zm54 0q13-5 21 8-13 6-22-4Z"/>
        <path fill="#8425a7" d="M26 56Q13 57 11 71q12 2 18-11Zm52 0q13 1 15 15-12 2-18-11Z"/>
        <path fill="#ffcf32" d="M50 41Q44 19 35 13q10 3 17 14 7-11 17-14-9 6-15 28Z"/>
      </g>
      <path fill="#8d31b8" d="M23 70q-5 0-5-5V44q0-7 7-7h38l7 3h7q5 0 7 8l4 14q2 8-6 8Z"/>
      <path stroke="#d7a4ff" stroke-width="3" d="M24 45q0-3 3-3h34"/>
      <path fill="#efb1ff" stroke-width="3" d="M70 45h7l4 12H70Z"/>
      <path stroke="#fff" stroke-width="3.2" d="M26 59V46h8m-8 6h6m6-6h10m-5 0v13m19-12q-10-4-10 2 0 3 5 3.5t5 3.5q0 6-10 2"/>
      <g fill="#efe4ff"><circle cx="32" cy="69" r="8"/><circle cx="74" cy="69" r="8"/></g>
      <path stroke="#a463e7" stroke-width="5.9" d="M32 69h.1M74 69h.1"/>
    `,
    language: `
      <circle cx="40" cy="40" r="36" fill="#33eeff"/>
      <path stroke="none" fill="#68f650" d="M5 41h70L69 56Q40 50 11 56Z"/>
      <path stroke="none" fill="#76fff8" d="M40 6Q14 7 8 33l5-1Q24 10 40 6Z"/>
      <path d="M40 4v72M4 40h72M40 4c-24 17-24 56 0 72 24-16 24-55 0-72ZM10 21q30 10 60 0M10 59q30-10 60 0"/>
      <circle cx="40" cy="40" r="36"/>
    `,
    catalog: `
      <path stroke-width="13" d="M13 31 25 9q4-6 8 0l11 22M36 31 48 9q4-6 8 0l11 22"/>
      <path stroke="#26e7f2" stroke-width="5.5" d="M13 31 25 9q4-6 8 0l11 22"/>
      <path stroke="#ff329a" stroke-width="5.5" d="M36 31 48 9q4-6 8 0l11 22"/>
      <path fill="#ffdb25" d="M9 29q-6 0-6 7t6 7h1l5 23q1 7 9 7h32q8 0 9-7l5-23h1q6 0 6-7t-6-7Z"/>
      <path fill="#ffae15" stroke="none" d="M60 42h8l-5 23q-1 6-7 6H24q-6 0-7-6h32q8 0 9-7Z"/>
      <path stroke="#fff690" stroke-width="3" d="M11 35h46"/>
      <path stroke-width="5.5" d="m25 46 2 14m13-14v14m15-14-2 14"/>
    `,
    list: `
      <path stroke-width="14" d="m8 15 6 6 11-12m-17 30 6 6 11-12M8 63l6 6 11-12M38 16h33M38 40h33M38 64h33"/>
      <path stroke-width="7.5" stroke="#ffdb21" d="m8 15 6 6 11-12m-17 30 6 6 11-12M8 63l6 6 11-12"/>
      <path stroke-width="7.5" stroke="#45f1ed" d="M38 16h33M38 40h33M38 64h33"/>
    `,
    bell: `
      <g stroke="#d588ff" stroke-width="6"><path d="m54 17 4-9m4 16 8-7m-2 16 9-2"/></g>
      <circle cx="34" cy="16" r="8" fill="#ff3f91"/>
      <circle cx="34" cy="62" r="13" fill="#ff971d"/>
      <path fill="#ffda18" d="M10 62q-11 0-5-9 7-7 7-16c0-30 44-30 44 0q0 9 7 16 6 9-5 9Z"/>
      <path fill="#ffa014" stroke="none" d="M40 19q14 5 14 19 0 8 7 16 4 6-3 6H11l1-3q32-1 34-7-5-11-4-19Z"/>
      <path stroke="#fff882" stroke-width="3.2" d="M18 37q0-9 8-12"/>
    `,
    project: `
      <circle fill="#7bd5ff" cx="40" cy="40" r="36"/>
      <path fill="#48afff" stroke="none" d="M21 68c36 11 55-18 50-42 14 29-20 60-50 42Z"/>
      <path stroke="#aaf3ff" stroke-width="3" d="M15 25q7-11 22-14"/>
      <circle fill="#10091e" stroke="none" cx="39" cy="23" r="5.7"/>
      <path fill="#10091e" stroke-width="3" d="M32 35h13v21h6v5H31v-5h6V40h-5Z"/>
    `
  };
  function draw(control, key, label) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class','i31-mark');
    svg.setAttribute('viewBox',key==='chat'?'0 0 104 80':'0 0 80 80');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    svg.innerHTML = '<g stroke="#0c081d" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">' + art[key] + '</g>';
    control.dataset.i31 = key;
    if (label) {
      const caption = document.createElement('span');
      caption.textContent = label;
      control.setAttribute('aria-label',control.textContent.trim());
      control.replaceChildren(svg,caption);
    } else {
      const old = control.querySelector('.store-icon,img');
      if (old) old.replaceWith(svg);
      else control.prepend(svg);
    }
  }

  function showMenu(app) {
    const tools = app.querySelector('#v3tools');
    if (!tools) return;
    tools.hidden = false;
    tools.classList.remove('radio-only');
    app.querySelector('.v3top button[aria-controls="v3tools"]')?.setAttribute('aria-expanded','true');
    app.querySelector('.v3radio')?.setAttribute('aria-expanded','false');
  }

  function moveSecondaryActions(app, bar, settings, pickupLabel) {
    const deals = bar.querySelector('.near-offers');
    if (deals) settings.append(deals);

    // Keep the original menu URL with the current venue and language. The
    // profile dialog is reused for other panels and refreshed after sign-in.
    const play = bar.querySelector('a[href*="play.html"]');
    const sheet = app.querySelector('dialog.v3sheet');
    if (play && sheet) {
      play.remove();
      play.classList.add('i31-game');
      play.textContent = play.getAttribute('aria-label') || play.textContent;
      function mountGame() {
        const badges = sheet.querySelector(':scope.is-profile > section .v3badges');
        if (badges && !sheet.contains(play)) badges.before(play);
      }
      new MutationObserver(mountGame).observe(sheet,{childList:true});
      mountGame();
    }

    // Pickup already shows the address and regular hours. Keep the extra
    // window, status, payment information and ratings next to those details.
    const pickup = app.querySelector('.pickup-panel > div');
    const info = bar.querySelectorAll('.point-summary, :scope > strong');
    if (pickup && info.length) {
      const details = document.createElement('details');
      details.className = 'i31-point';
      const title = document.createElement('summary');
      title.textContent = pickupLabel;
      details.append(title,...info);
      pickup.append(details);
    }
  }

  function install(app) {
    const tools = app.querySelector('#v3tools');
    if (!tools || tools.dataset.icons31) return;
    const nav = tools.querySelector('.guest31-nav');
    if (!nav) return;
    const bar = tools.querySelector('.mapLink');
    const directory = bar?.querySelector('a[href*="directory.html"]');
    const mode = bar?.querySelector('#list-mode');
    const settings = bar?.querySelector('.guest-alert-settings');
    const bell = settings?.querySelector('summary');
    const about = bar?.querySelector('.project-link');
    const menu = nav.querySelector('a[href="#menu-items"]');
    const picker = nav.querySelector('#guest31-formats');
    const chat = nav.querySelector('.guest-chat-link');
    const language = nav.querySelector('.guest-language');
    if (!menu || !picker || !chat || !language || !directory || !mode || !bell || !about) return;
    const labels = ({
      ru:['Каталог','Список','Условия выдачи'],es:['Catálogo','Lista','Detalles de recogida']
    })[language.querySelector('select')?.value] || ['Directory','List','Pickup details'];

    tools.dataset.icons31 = '4';
    draw(menu,'menu');
    draw(picker,'formats');
    draw(chat,'chat');
    draw(language,'language');
    draw(directory,'catalog',labels[0]);
    draw(mode,'list',labels[1]);
    draw(bell,'bell');
    draw(about,'project');

    const lower = document.createElement('div');
    lower.className = 'i31-band';
    const row = document.createElement('div');
    row.className = 'i31-row';
    lower.append(row);
    bar.before(lower);
    // Keep the map hook around the directory link alone for usage tracking.
    row.append(bar,mode,settings,about);
    moveSecondaryActions(app,bar,settings,labels[2]);
    if (!location.hash && !new URLSearchParams(location.search).has('revisar')) showMenu(app);
  }

  const css = `
  @media screen {
    .compact-v3 #app #v3tools[data-icons31] {
      --i31-width:min(100%,26rem);
      --i31-violet:#310b4e;
      --i31-top:clamp(46px,13.4vw,58px);
      --i31-low:clamp(37px,10.7vw,46px);
    }
    .compact-v3 #app #v3tools[data-icons31] .store-top {
      background-color:#041e2f;
      padding-inline:0;
      gap:0;
      --band-tone:#702192;
      --band-thread:#fbe2ff;
    }
    .compact-v3 #app #v3tools[data-icons31] .store-top-radio {margin-bottom:3px}
    .compact-v3 #app #v3tools[data-icons31] .store-top .guest31-nav {
      margin-inline:auto;
      width:var(--i31-width);
      max-width:none;
    }
    .compact-v3 #app #v3tools[data-icons31] [data-i31],
    .compact-v3 #app #v3tools[data-icons31] #list-mode {
      color:#fff;
      font:700 clamp(.73rem,3.05vw,.85rem)/1.2 -apple-system,system-ui,sans-serif;
      letter-spacing:-.012em;
      display:flex;
      flex-direction:column;
      justify-content:flex-start;
      align-items:center;
      gap:5px;
      cursor:pointer;
      min-height:44px;
      min-width:0;
      border:none;
      padding:5px 0;
      margin:0;
      box-shadow:none;
      background:transparent;
      text-decoration:none;
      text-align:center;
      box-sizing:border-box;
      overflow-wrap:anywhere;
      text-wrap:balance;
      -webkit-tap-highlight-color:transparent;
    }
    .compact-v3 #app #v3tools[data-icons31] .guest31-nav [data-i31] {
      font-size:clamp(.85rem,3.8vw,1.02rem);
      justify-content:flex-end;
      white-space:normal;
      padding:.2rem 0;
    }
    .compact-v3 #app #v3tools[data-icons31] [data-i31] svg.i31-mark {
      display:block;
      width:100%;
      height:var(--i31-top);
      flex:none;
      max-width:100%;
      pointer-events:none;
      filter:drop-shadow(0 1px 1px #0e042c55);
      background:none;
      padding:0;
      border-radius:0;
    }
    .compact-v3 #app #v3tools[data-icons31] [data-i31][data-alert-count]::after {
      top:1px;
      right:6%;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-band {
      width:100%;
      background:var(--i31-violet);
      padding:4px 0;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row {
      display:grid;
      width:var(--i31-width);
      margin:auto;
      grid-template-columns:repeat(4,minmax(0,1fr));
      align-items:start;
      isolation:isolate;
      gap:0;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row .mapLink {
      padding:0;
      background:none;
      grid-area:1/1;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row #list-mode {
      grid-area:1/2;
      width:100%;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row .project-link { grid-area:1/4 }
    /* The original details spans the row so the sound and push controls open at
       full width. Only the third column is a hit target when it is closed. */
    .compact-v3 #app #v3tools[data-icons31] .i31-row .guest-alert-settings {
      grid-area:1/1/2/-1;
      min-width:0;
      color:#fff;
      text-align:center;
      font:500 .9rem/1.35 system-ui;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row > :not(.guest-alert-settings) { z-index:1 }
    .compact-v3 #app #v3tools[data-icons31] .i31-row .guest-alert-settings > summary {
      margin-left:50%;
      width:25%;
      list-style:none;
      font-size:clamp(.65rem,3.05vw,.85rem);
      letter-spacing:-.025em;
    }
    .i31-row summary::-webkit-details-marker { display:none }
    .compact-v3 #app #v3tools[data-icons31] .i31-row [data-i31] svg.i31-mark {
      height:var(--i31-low);
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row :is(#list-mode[aria-pressed=true],[open] > [data-i31=bell]) {
      color:#ffe263;
      text-decoration:underline;
      text-underline-offset:3px;
    }
    .compact-v3 #app #v3tools[data-icons31] .i31-row :is([data-i31],#list-mode):focus-visible {
      outline:2px solid #ffdc7f;
      outline-offset:-2px;
    }
    .compact-v3 #app #v3tools[data-icons31] [data-i31]:active svg.i31-mark {transform:scale(.94)}
    .compact-v3 #app .v3sheet a.i31-game {
      display:flex;
      align-items:center;
      justify-content:center;
      min-height:44px;
      background:var(--bg);
      font-weight:700;
      margin:8px 0;
    }
    .compact-v3 #app .pickup-panel .i31-point {
      color:inherit;
      font:550 .9rem/1.4 system-ui;
      text-align:center;
      overflow-wrap:anywhere;
    }
    .i31-point summary {padding:.75rem 0;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
    .i31-point > strong {display:block}
  }
  `;
  function start() {
    const app = document.querySelector('body[data-page="menu"] #app');
    if (!app || document.getElementById('icons31-css')) return;
    const style = document.createElement('style');
    style.id = 'icons31-css';
    style.textContent = css;
    document.head.append(style);
    window.homeFTS31 = () => showMenu(app);
    // The hosted footer handles scrolling and focus. Reopen our two rows even
    // when the hosted copy of Guest31 initialized before the native script.
    app.addEventListener('click', event => {
      if (event.target.closest?.('#guest31-top')) showMenu(app);
    },true);
    // The guest page is rebuilt when the language or listing changes.
    new MutationObserver(() => install(app)).observe(app,{childList:true});
    install(app);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
