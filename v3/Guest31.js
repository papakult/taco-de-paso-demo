/* Shared by the website and the iOS menu web view. Only enhance the V3 guest screen. */
(() => {
  'use strict';
  const here = location.pathname;
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (window.self !== window.top || (!local && location.origin !== 'https://papakult.github.io')) return;
  if (!/^\/taco-de-paso-demo\/v3(?:\/(?:index\.html)?)?$/.test(here) &&
      !(local && /^\/(?:v3\/|guest\/)?(?:index\.html)?$/.test(here))) return;

  const labels = {
    ru: ['Открыть меню', 'Меню для ТВ', 'Меню в PDF', 'Закрыть', 'Темная тема', 'Наверх'],
    en: ['View menu', 'TV menu', 'PDF menu', 'Close', 'Dark mode', 'Back to top'],
    es: ['Ver menú', 'Menú para TV', 'Menú en PDF', 'Cerrar', 'Modo oscuro', 'Volver arriba']
  };
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  const tvIcon = 'data:image/jpeg;base64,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';
  function btn(id, label, content) {
    const item = document.createElement('button');
    item.id = id;
    item.type = 'button';
    item.setAttribute('aria-label',label);
    item.title = label;
    item.innerHTML = content;
    return item;
  }

  function formats(app, nav, copy) {
    const pdf = nav.querySelector('a[href*="print-live.html"],a[href*="menu-a4.pdf"]');
    const tv = nav.querySelector('a.tv-link');
    if (!tv || !pdf || tv.hidden || pdf.hidden) return;
    const picker = document.createElement('dialog');
    picker.id = 'guest31-views';
    picker.setAttribute('aria-labelledby','guest31-title');
    const [title, tvText, pdfText, closeText] = copy;
    const trigger = btn('guest31-formats',tvText + ', ' + pdfText,
      '<img width="42" height="42" alt="" src="' + tvIcon + '"><span>TV / PDF</span>');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-controls', picker.id);
    pdf.before(trigger);
    picker.innerHTML = '<div><h2 id="guest31-title">' + title + '</h2></div>';
    const close = btn('guest31-close', closeText,icon('<path d="m6 6 12 12M6 18 18 6"/>'));
    picker.firstChild.append(close);
    close.onclick = () => picker.close();
    const arrow = icon('<path d="m9 6 6 6-6 6"/>');
    // Keep the listing, language, native links, usage events and radio-aware viewer.
    for (const link of [tv,pdf]) {
      link.querySelector('span').textContent = link === tv ? tvText : pdfText;
      link.insertAdjacentHTML('beforeend',arrow);
      picker.append(link);
      link.addEventListener('click', () => picker.close());
    }
    picker.addEventListener('click', e => {
      if (e.target !== picker) return;
      const b = picker.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) picker.close();
    });
    app.append(picker);
    trigger.onclick = () => picker.showModal();
    nav.classList.add('guest31-nav');
  }

  function profileTheme(sheet, theme, label) {
    // The same button retains setupTheme's listener and saved preference.
    theme.remove();
    theme.classList.remove('theme-toggle');
    theme.setAttribute('aria-label',label);
    theme.innerHTML = icon('<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>') +
      '<span>' + label + '</span><i aria-hidden="true"></i>';
    function place() {
      const profile = sheet.querySelector(':scope.is-profile > section');
      if (!profile || profile.contains(theme)) return;
      const rank = profile.querySelector('.v3rank');
      if (rank) rank.after(theme);
      else profile.prepend(theme);
    }
    // The profile can reload without closing its dialog.
    new MutationObserver(place).observe(sheet,{childList:true,subtree:true});
    place();
  }

  function footer(store, copy) {
    const context = store.querySelector('.pickup-facts');
    const end = store.querySelector('.contact-end') || store.querySelector('.pickup-panel');
    if (!end) return;
    // Keep the original promotion slot and its rotation logic intact.
    if (context) store.querySelector('#v3tools').append(context);
    const top = btn('guest31-top',copy[5],icon('<path d="m5 12 7-7 7 7M12 5v15"/>'));
    end.after(top);
    top.onclick = () => {
      store.querySelector('.v3where')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    };
  }

  function details(app,store) {
    const note = store.querySelector('.dish-area > .catalog-note');
    const panel = app.querySelector('#nutrition-detail');
    // Sauce information is already included by the app in food details and the cart.
    store.querySelector('.dish-area > .sauce-note')?.remove();
    if (!note || !panel) return;
    note.remove();
    note.className = 'guest31-photo-note';
    const show = () => {
      if (panel.querySelector('#nutrition-title') && !panel.contains(note)) panel.append(note);
    };
    new MutationObserver(show).observe(panel,{childList:true});
    show();
  }

  function init() {
    const app = document.getElementById('app');
    if (document.body?.dataset.page !== 'menu' || !app || document.getElementById('guest31-css')) return;
    const style = document.createElement('style');
    style.id = 'guest31-css';
    style.textContent = styles;
    document.head.append(style);
    function enhance() {
      const store = app.querySelector('.store');
      const sheet = app.querySelector('dialog.v3sheet');
      if (!store || store.dataset.guest31 || !sheet || !app.querySelector('.v3dock')) return;
      const nav = store.querySelector('#v3tools .store-actions');
      if (!nav) return;
      store.dataset.guest31 = '1';
      const copy = labels[nav.querySelector('select')?.value] || labels[document.documentElement.lang.slice(0,2)] || labels.en;
      const theme = nav.querySelector('#theme-toggle');
      if (theme) profileTheme(sheet,theme,copy[4]);
      formats(app,nav,copy);
      footer(store,copy);
      details(app,store);
    }
    // The menu is built asynchronously, and may be replaced after a retry.
    new MutationObserver(enhance).observe(app,{childList:true});
    enhance();
  }

  const styles = `
.compact-v3 #app #v3tools .store-actions.guest31-nav {
  grid-template-columns:repeat(4,minmax(0,1fr));
  width:min(100%,26rem);
  align-items:stretch;
}
.compact-v3 #app #v3tools .guest31-nav > :is(a,button,label) {
  font-size:clamp(.8rem,3.7vw,.96rem);
  min-height:68px;
  justify-content:flex-end;
  gap:5px;
}
.compact-v3 #app #v3tools .guest31-nav .store-icon,
.compact-v3 #app #guest31-formats img {
  display:block;
  box-sizing:border-box;
  width:46px;
  height:46px;
  padding:4px;
  border-radius:13px;
  background:#fff;
}
.compact-v3 #app #guest31-views {
  box-sizing:border-box;
  width:min(92vw,380px);
  max-width:100%;
  max-height:90dvh;
  padding:14px 18px 20px;
  margin:auto;
  border:1px solid var(--rim);
  background:var(--tile);
  color:var(--fg);
  border-radius:24px;
  font:700 1rem/1.25 system-ui;
  box-shadow:0 12px 40px #15083240;
}
.compact-v3 #app #guest31-views::backdrop {background:#180932ad}
.compact-v3 #app #guest31-views > div {display:flex;align-items:center;justify-content:space-between}
.compact-v3 #app #guest31-title {font:800 1.25rem/1.2 system-ui;color:inherit;margin:0}
.compact-v3 #app #guest31-views a {
  display:flex;
  box-sizing:border-box;
  width:100%;
  height:auto;
  align-items:center;
  gap:14px;
  margin-top:10px;
  padding:12px;
  font:inherit;
  color:var(--fg);
  background:var(--bg);
  border:1px solid var(--rim);
  border-radius:16px;
  text-decoration:none;
}
.compact-v3 #app #guest31-views a .store-icon {width:42px;height:42px}
.compact-v3 #app #guest31-views a svg:last-child {margin-left:auto;width:22px;height:22px;color:var(--pop)}
.compact-v3 #app #guest31-close,.compact-v3 #app #guest31-top {
  cursor:pointer;
  display:grid;
  place-items:center;
  border:0;
  padding:0;
  width:44px;
  height:44px;
  background:var(--bg);
  color:var(--fg);
  border-radius:50%;
}
.compact-v3 #app :is(#guest31-close,#guest31-top) svg {width:24px;height:24px}
.compact-v3 #app .v3sheet #theme-toggle {
  display:flex;
  align-items:center;
  gap:10px;
  margin:12px 0;
  width:100%;
  padding:11px 12px;
  font-weight:650;
  background:var(--bg);
  color:var(--fg);
}
.compact-v3 #app .v3sheet #theme-toggle i {
  margin-left:auto;
  border-radius:14px;
  padding:3px;
  width:48px;
  box-sizing:border-box;
  background:#726780;
}
.compact-v3 #app .v3sheet #theme-toggle i::before {
  content:"";
  display:block;
  width:22px;
  height:22px;
  background:#fff;
  box-shadow:0 1px 4px #12092a55;
  border-radius:50%;
}
.compact-v3 #app .v3sheet #theme-toggle[aria-pressed=true] i {background:#8146dc}
.compact-v3 #app .v3sheet #theme-toggle[aria-pressed=true] i::before {transform:translateX(20px)}
.compact-v3 #app #guest31-top {
  width:50px;
  height:50px;
  background:var(--fg);
  color:var(--tile);
  margin:12px auto 8px;
}
.compact-v3 #app #v3tools .pickup-facts:not([hidden]) {background:var(--tile);color:var(--fg);padding:12px 0;text-align:center}
.compact-v3 #app #v3tools .pickup-facts summary {cursor:pointer;color:inherit;padding:10px}
.compact-v3 #app #nutrition-detail .guest31-photo-note {margin:14px 0 8px;text-align:center;font-size:.88rem;line-height:1.45;opacity:.85}

/* Comic panel. The real daily offer, image and controls are updated in place by app.js. */
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo {
  --ink:#201339;
  --paper:#fff9ea;
  --gold:#ffd242;
  background:
    radial-gradient(circle at 78% 24%,#ffd94a9c 0,transparent 24%),
    repeating-conic-gradient(from 10deg at 80% 43%,#fff3 0deg 7deg,transparent 7deg 17deg),
    linear-gradient(125deg,#461981 10%,#6c30ba 72%,#341856);
  grid-template-columns:minmax(0,1fr) 37%;
  grid-template-rows:auto auto;
  column-gap:2%;
  row-gap:14px;
  border-bottom:3px solid var(--ink);
  padding:18px 4% 16px;
  min-height:0;
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo::after {
  background:radial-gradient(#200d4273 1.3px,transparent 1.5px) 0 0/7px 7px;
  inset:0;
  -webkit-mask-image:linear-gradient(115deg,#000,transparent 44%,#000);
  mask-image:linear-gradient(115deg,#000,transparent 44%,#000);
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo>div:first-of-type {
  position:relative;
  background:var(--paper);
  color:var(--ink);
  padding:14px clamp(12px,3.2vw,25px) 11px;
  margin-top:6px;
  border:3px solid var(--ink);
  border-radius:18px;
  box-shadow:4px 4px var(--ink);
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo>div:first-of-type::after {
  content:"";
  position:absolute;
  bottom:-17px;
  right:6%;
  width:36px;
  height:23px;
  background:var(--ink);
  clip-path:polygon(0 0, 59% 0, 100% 100%, 28% 72%);
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo>div:first-of-type::before {
  content:"";
  position:absolute;
  bottom:-12px;
  right:calc(6% + 6px);
  width:26px;
  height:18px;
  background:var(--paper);
  z-index:1;
  clip-path:polygon(0 0, 60% 0, 100% 100%, 28% 76%);
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo h2 {
  background:var(--gold);
  box-shadow:2px 2px var(--ink);
  border:2px solid var(--ink);
  color:var(--ink);
  margin:-26px 0 9px -6px;
  font:900 clamp(.65rem,3vw,.9rem)/1.12 system-ui;
  letter-spacing:.04em;
  padding:5px 9px;
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p span {
  font:850 clamp(1.14rem,5.35vw,2rem)/1.08 system-ui;
  letter-spacing:-.04em;
  margin-bottom:6px;
  text-wrap:balance;
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p {line-height:1.45}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p b {font:900 clamp(1rem,4.7vw,1.5rem)/1.15 system-ui}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p del {color:#64536b;font:600 clamp(.78rem,3.5vw,1rem)/1.2 system-ui}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p small {color:#a92136;font:900 clamp(.8rem,3.7vw,1rem)/1.2 system-ui}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .promo-photo {
  grid-area:1/2;
  margin:0;
  width:min(100%,205px);
  justify-self:end;
  border:3px solid var(--ink);
  box-shadow:3px 4px var(--ink);
  filter:none;
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .v3cat {
  width:clamp(64px,18.5vw,78px);
  right:7%;
  bottom:-7px;
  transform:rotate(-7deg);
  filter:drop-shadow(2px 1px 0 #fff) drop-shadow(-2px -1px 0 #fff);
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .promo-actions {gap:7px;max-width:74%;align-items:stretch}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .promo-actions button {
  font:750 clamp(.78rem,3.5vw,1rem)/1.15 system-ui;
  border:2px solid var(--ink);
  border-radius:14px;
  color:var(--ink);
  box-shadow:2px 3px var(--ink);
  padding:7px clamp(7px,2.5vw,18px);
}
.compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .promo-actions button:active {
  box-shadow:none;transform:translate(2px,3px);
}
@media(max-width:355px) {
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo>div:first-of-type {padding-inline:8px}
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p {letter-spacing:-.04em}
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p del {font-size:.73rem}
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo p small {font-size:.74rem}
}
@media(min-width:650px){
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo {
    padding:26px 7%;
    grid-template-columns:minmax(0,1fr) 40%;
    gap:24px 4%;
  }
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .promo-photo {grid-row:1/3;justify-self:center}
  .compact-v3 #app .store[data-guest31] .daily-offer.plate-promo .v3cat {right:41%;width:clamp(65px,11vw,92px)}
}
`;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
