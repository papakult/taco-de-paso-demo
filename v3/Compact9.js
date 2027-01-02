// Compact Cuisine v2. Shared with the guest site, map and owner studio.
// The app can start on an older hosted document during a staggered rollout.
(() => {
  'use strict';
  if (window.FTS9) return;
  const root = location.hostname.includes('workers.dev')
    ? 'https://papakult.github.io/taco-de-paso-demo/v3/assets/compact9/'
    : new URL('assets/compact9/',document.currentScript?.src || location.href).href;
  const asset = name => window.fts9Images?.[name] || root+name;
  const trims = {green:'mexican',orange:'italian',plain:'japanese',blue:'american',purple:'mediterranean',pink:'dessert'};
  // Accent, promo, CTA, light tint from the approved six-cuisine palette.
  const colors = {
    mexican:['#E7B52A','#F9DE88','#356B0F','#FFF4D1'],
    italian:['#E04B42','#FFD1B8','#B82A32','#FFF0E9'],
    japanese:['#29BDD0','#B9EFE3','#0D716B','#EAF9F6'],
    american:['#E9B924','#FFE091','#1757AC','#FFF5DD'],
    mediterranean:['#2ABDA6','#BBF1D6','#13765A','#EAF9EF'],
    dessert:['#D574CD','#F4D4F4','#94228E','#FFF0FB']
  };
  const isDemo = o => /^00000000-0000-4000-8000-0000000000(07|12)$/.test(o.listing || o.id || o.point?.id);
  function theme(o={}) {
    const chosen = [o.themeId,o.branding?.themeId].find(id=>Object.hasOwn(colors,id));
    if(Object.hasOwn(colors,chosen)) return chosen;
    const trim = o.menuTrim || o.display?.menuTrim;
    if(Object.hasOwn(trims,trim)) return trims[trim];
    if(Object.hasOwn(colors,trim)) return trim;
    if(isDemo(o)) return String(o.listing||o.id||o.point.id).endsWith('12')?'american':'mexican';
    const declared=[o.cuisine,o.service?.cuisine,o.point?.cuisine].join(' ').trim();
    const t=(declared || o.point?.name || o.name || '').toLowerCase();
    if(/mexic|мексик/.test(t))return 'mexican';
    for(const [id,reg] of [['japanese',/sushi|ramen|jap[ao]|япон|суши/],['italian',/pasta|ital|pizza|итал|пицц/],
      ['dessert',/dessert|postre|dulce|helado|café|ice cream|десерт/],['mediterranean',/medit|greek|gyro|kebab|средизем|греч/],
      ['american',/bbq|burger|americ|grill|америк|бургер/],['mexican',/taco|mexi|мексик/]]) if(reg.test(t))return id;
    return Number(o.number??o.point?.number)===12?'american':'mexican';
  }
  function logo(o={}) {
    return [o.logo,o.display?.logo,o.truck?.logo].find(s=>typeof s==='string' && s.length<150000 &&
      /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(s)) || '';
  }
  window.FTS9 = Object.freeze({asset,theme,logo,colors});
  const q = (s,p=document) => p.querySelector(s);
  const t = (en,es,ru) => ({es,ru}[document.documentElement.lang.slice(0,2)] || en);
  const style = (id,css) => {
    if(document.getElementById(id))return;
    const el=document.createElement('style'); el.id=id;el.textContent=css;document.head.append(el);
  };
  const ready = fn => document.readyState==='loading' ? document.addEventListener('DOMContentLoaded',fn,{once:true}) : fn();
  function about() {
    const bar=q('#fts-project .project-bar'),img=bar && q(':scope > img',bar);
    if(!img) return;
    const home=document.createElement('button');
    home.type='button';home.className='project-home9';
    home.setAttribute('aria-label',t('Back to this restaurant','Volver al restaurante','На главную заведения'));
    img.src=asset('brand.png');
    img.replaceWith(home); home.append(img);
    home.onclick=()=>{
      q('#fts-project').close();
      window.homeFTS31?.();
      q('.v3where')?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    };
  }
  function fixes() {
    style('fts9-detail',`
      #app #nutrition #nutrition-detail .live-facts {
        border-radius:20px!important; overflow:hidden!important; overflow:clip!important;
        padding:10px 0 0!important; width:100%!important; box-sizing:border-box!important;
        background:color-mix(in srgb,currentColor 6%,transparent)!important;
      }
      #app #nutrition #nutrition-detail .live-facts .energy {max-width:94%!important; margin:0 auto 10px!important; border-radius:16px!important; text-align:center}
      #app #nutrition #nutrition-detail dl.nutrition-facts {
        display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;
        padding:10px 0!important;gap:0!important;border-bottom:none!important;
        margin:0!important; width:100%!important; box-sizing:border-box!important
      }
      #app #nutrition #nutrition-detail .nutrition-facts > div {display:grid!important;align-items:end;grid-template-rows:1fr auto;justify-items:center;min-width:0!important;padding:0 3px!important;text-align:center;overflow-wrap:anywhere}
      #app #nutrition #nutrition-detail .nutrition-facts :is(dd,dt){min-width:0;max-width:100%;margin-inline:0;font-size:clamp(.79rem,3.3vw,.95rem);line-height:1.25}
      #app #nutrition #nutrition-detail .nutrition-facts dd{font-size:clamp(.96rem,4.2vw,1.22rem);font-variant-numeric:tabular-nums}
      #app #nutrition #nutrition-detail .live-facts{padding:8px!important;display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
      #app #nutrition #nutrition-detail .live-facts .energy {display:grid!important;justify-items:center;grid-template-columns:minmax(0,1fr);align-items:center;box-sizing:border-box;width:100%;max-width:100%!important;margin:0!important;padding:9px 6px!important;border:0;gap:3px}
      #app #nutrition #nutrition-detail .energy :is(strong,.portion){white-space:normal!important;line-height:1.25;text-align:center;overflow-wrap:anywhere;max-width:100%;min-width:0}
      #app #nutrition #nutrition-detail dl.nutrition-facts{border:0!important;gap:5px!important;padding:0!important}
      #app #nutrition #nutrition-detail dl.nutrition-facts > div {box-sizing:border-box;display:grid;border:0!important;border-radius:14px!important;padding:8px 2px!important;background:color-mix(in srgb,currentColor 7%,transparent);grid-template-columns:minmax(0,1fr);justify-content:center;row-gap:4px}
      #app #nutrition #nutrition-detail dl.nutrition-facts :is(dt,dd){width:100%;text-align:center;justify-self:center;white-space:normal!important;text-wrap:balance;line-height:1.3}
      #app #nutrition #nutrition-detail dl.nutrition-facts dt{hyphens:auto;font-size:clamp(.75rem,3.2vw,.9rem)}
      #app #nutrition .nutrition-note {text-align:center;line-height:1.4}
      @media(max-width:345px){#app #nutrition #nutrition-detail dl.nutrition-facts dt{font-size:.74rem;letter-spacing:-.015em}}
      @media(max-width:300px){#app #nutrition #nutrition-detail dl.nutrition-facts{grid-template-columns:1fr!important}}
      html:lang(en) #app :is(#nutrition-title,.dish h3,.dish h5,.cover-dish-label strong,.cover-dish-label span,.daily-offer h2,.daily-offer p span,.store-copy h1,.store-copy a.button,.promo-actions button,.guest31-nav button,.cover-copy .btn,.ticket button,.v3ticket button,.nutrition-return button,.guest-alerts button,.dish button:not(.dish-picture),.nutrition-actions button) {text-transform:capitalize!important}
      #app #nutrition .nutrition-actions button {min-height:48px!important; height:auto!important; overflow-wrap:anywhere;white-space:normal;line-height:1.16!important}
      #app #nutrition #nutrition-detail .ingredient-options {min-width:0;scroll-margin-block:64px;max-width:100%;text-align:center}
      #app #nutrition #nutrition-detail .ingredient-options label {min-height:48px;overflow-wrap:anywhere;text-align:left}
      #fts-project .project-bar {display:grid!important;grid-template-columns:48px minmax(0,1fr) 48px!important;align-items:center;padding-top:max(8px,env(safe-area-inset-top))}
      #fts-project .project-close {width:48px;min-height:48px;padding:0}
      #fts-project .project-body{display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;padding-inline:clamp(12px,4vw,20px)}
      #fts-project .project-body > :is(h3,ul,form,button,#ways-to-help){box-sizing:border-box;min-width:0;max-width:100%!important;width:100%}
      #fts-project .project-body ul{gap:10px}
      #fts-project .project-body ul li{padding:14px 12px;border-radius:16px;background:color-mix(in srgb,var(--story-ink) 6%,transparent);border:1px solid color-mix(in srgb,var(--story-ink) 14%,transparent)}
      #fts-project .project-body li svg{display:block;width:28px;height:28px;margin:0 auto}
      #fts-project .project-body .project-ideas{display:grid;grid-template-columns:minmax(0,1fr);padding:clamp(10px,3vw,16px);gap:8px}
      #fts-project .project-ideas :is(input,textarea,button){min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
      #fts-project .project-ideas textarea{resize:vertical;scroll-margin-block:75px}
      #fts-project .project-ideas small{width:100%;text-align:center;line-height:1.15}
      #fts-project .project-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:8px}
      #fts-project .project-body :is(.ideas-send,.project-actions button,.project-support,#ways-to-help a){min-height:48px;white-space:normal;overflow-wrap:anywhere}
      #fts-project .project-actions button{width:100%;padding-inline:6px}
      #fts-project .project-status input{box-sizing:border-box;max-width:100%;min-width:0}
      #fts-project .project-bar .project-home9 {display:grid;place-items:center;width:48px;height:48px;background:transparent;border:0;padding:0;cursor:pointer}
      #fts-project .project-home9 img {object-fit:contain; width:44px;height:44px}
      #fts-project :is(.project-scroll,.project-bar,.project-body,.project-copy,.project-ideas,.project-ideas label,.project-ideas output,.project-ideas small,legend,h2,h3,p,strong,li,li > div) {text-align:center!important;justify-items:center;overflow-wrap:anywhere}
      #fts-project .project-body ul {padding-inline:0;grid-auto-rows:auto}
      #fts-project .project-body ul li {display:flex!important;flex-direction:column;align-items:center;gap:6px;height:auto}
      #fts-project .project-ideas :is(label,textarea,.ideas-send){display:block;box-sizing:border-box;width:100%;max-width:100%;margin-inline:auto}
      #fts-project .project-ideas textarea {font-size:16px;text-align:start}
      #fts-project .project-ideas label :is(small,output,span){float:none;display:block;text-align:center}
      #fts-project .project-ideas,#fts-project :is(.project-actions,.project-support,.support-choices,.project-tastings){margin-inline:auto;justify-content:center}
      html:lang(en) #fts-project :is(h2,h3,#project-title,.project-body li strong,button:not(.project-close)),
      html:lang(en) #app #nutrition :is(h3,legend,.nutrition-actions button) {text-transform:capitalize}
    `);
    document.addEventListener('toggle',e=>{if(e.target.id==='fts-project')about()},true);
    document.addEventListener('click',e=>{if(e.target.closest?.('.project-link'))requestAnimationFrame(about)},true);
    about();
  }
  function installVenue(store,o) {
    const tools=q('#v3tools',store),bar=q('.v3top',store);
    if(!tools?.dataset.icons31 || !bar || bar.dataset.compact9) return;
    const id=theme(o), [accent,promo,action,tint]=colors[id];
    bar.dataset.compact9=id;
    store.dataset.cuisine9=id;
    for(const [key,v] of Object.entries({accent,promo,action,tint}))store.style.setProperty('--c9-'+key,v);
    const plate=o.plateStyleId||o.display?.plateStyleId;
    const costa=['costa','plate-costa'].includes(plate)||(!['classic','plate'].includes(plate)&&id==='american');
    for(const [key,path] of Object.entries({left:'corners/'+id+'-left',right:'corners/'+id+'-right',line:'dividers/'+id,rim:costa?'plate-costa':'plate'}))
      store.style.setProperty('--c9-'+key,'url("'+asset(path+'.png')+'")');
    const venue=q('.v3where',bar);
    const emblem=document.createElement('span');emblem.className='mark9';emblem.setAttribute('aria-hidden','true');
    const original=logo(o);
    if(original || !isDemo(o)){
      const inner=document.createElement(original?'img':'span');
      const initials=String(o.name||o.point?.name||'FTS').trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();
      if(original){
        inner.onerror=()=>{const text=document.createElement('span');text.textContent=initials;inner.replaceWith(text)};
        inner.alt='';inner.src=original;
      }else inner.textContent=initials;
      emblem.append(inner);
    }
    const frame=new Image();frame.alt='';frame.src=asset((original||!isDemo(o)?'frames/':'map-badges/')+id+'.png');emblem.append(frame);
    const home=document.createElement('button');
    home.className='venue-home9'; home.type='button';
    home.setAttribute('aria-label',t('Back to This Restaurant','Volver al restaurante','На главную заведения'));
    home.append(emblem); venue.before(home);
    home.onclick=()=>{window.homeFTS31?.();window.scrollTo({top:0,behavior:'instant'})};
    const row=q('.i31-band',tools),cmd=q('button[aria-controls=v3tools]',bar),radio=q('.v3radio',bar);
    if(!row || !radio || !cmd) return;
    const reset=()=>{tools.hidden=false; tools.classList.remove('radio-only');radio.setAttribute('aria-expanded','false')};
    function more(on){
      reset();row.hidden=!on;cmd.setAttribute('aria-expanded',String(on));if(!on)q('.guest-alert-settings',row)?.removeAttribute('open');
    }
    row.id='more9';cmd.setAttribute('aria-label',t('Directory, list, alerts and about','Directorio, lista, avisos y proyecto','Каталог, список, уведомления и о проекте'));
    cmd.setAttribute('aria-controls','more9');
    cmd.onclick=()=>{more(row.hidden);bar.scrollIntoView({block:'start',behavior:'instant'})};
    const play=q('#guest-radio',tools);
    if(play && !play.hasAttribute('aria-label'))play.setAttribute('aria-label',t('FTS Radio','FTS Radio','Радио FTS'));
    radio.onclick=()=>{more(false);q('#guest-radio',tools)?.focus({preventScroll:true});bar.scrollIntoView({block:'start',behavior:'instant'})};
    window.homeFTS31=()=>more(false);
    const closeMenu=()=>{if(!row.hidden){more(false);cmd.focus({preventScroll:true})}};
    store.addEventListener('keydown',e=>{if(e.key==='Escape'&&!q('dialog[open]'))closeMenu()});
    const goMenu=()=>{more(false);q('.dish-area',store)?.scrollIntoView({block:'start',behavior:'instant'})};
    const bottom=q('.v3dock')?.firstElementChild;
    if(bottom)bottom.onclick=goMenu;
    q('#list-mode',tools)?.addEventListener('click',goMenu);
    more(false);
    if(location.hash==='#guest-radio')radio.click();
    if(location.hash==='#guest-alerts'){
      more(true);
      const showAlerts=()=>{
        const el=q('.guest-alert-settings',row);
        if(!el)return false;
        el.open=true;q('summary',el)?.focus();return true;
      };
      if(!showAlerts()){
        const observer=new MutationObserver(()=>{if(showAlerts())observer.disconnect()});
        observer.observe(row,{childList:true,subtree:true});setTimeout(()=>observer.disconnect(),5000);
      }
    }
    if(location.hash==='#menu-items')requestAnimationFrame(goMenu);
    const lead=q('.cover-slide.is-active',store);
    if(lead && !lead.matches('.cover-dish') && lead.nextElementSibling?.matches('.cover-dish')){
      // If the host initialized before us, skip only the first crossfade.
      // Keep the pager's internal index and all subsequent gestures intact.
      const opening=new MutationObserver(()=>{
        if(!lead.classList.contains('is-leaving'))return;
        opening.disconnect();
        for(const a of lead.getAnimations())if(a.effect?.getKeyframes().some(k=>'opacity' in k))a.finish();
      });
      opening.observe(lead,{attributes:true,attributeFilter:['class']});
      q('[data-cover="1"]',store)?.click();
      setTimeout(()=>opening.disconnect(),1750);
    }
    function frameOffer(){
      const meal=q('.plate-promo',store);
      if(!meal || q('.meal9',meal))return;
      const mascot=q('.v3cat img',meal);
      if(mascot)mascot.src=asset('cat.png');
      const photo=q('.promo-photo',meal);
      if(photo){
        const rim=document.createElement('span');rim.className='meal9';
        photo.replaceWith(rim);rim.append(photo);
      }else{
        const fallback=document.createElement('span');
        fallback.className='meal9';fallback.setAttribute('aria-hidden','true');
        meal.prepend(fallback);
        const icon=document.createElement('img');icon.src=asset('map-badges/'+id+'.png');
        icon.alt='';icon.className='promo-photo';fallback.append(icon);
      }
    }
    frameOffer();
    // paintPrices replaces the deal when a live price or stock changes.
    new MutationObserver(frameOffer).observe(store,{childList:true});
  }
  let config;
  function wrap(){
    if(typeof window.mountCompact==='function'&&!window.mountCompact.c9){
      const mount=window.mountCompact;
      window.mountCompact=Object.assign(function(o){config=o;return mount.apply(this,arguments)},{c9:true});
    }
    // Set the initial slide before the existing gallery binds its pager.
    if(typeof window.setupCover==='function'&&!window.setupCover.c9){
      const setup=window.setupCover;
      window.setupCover=Object.assign(function(){
        const track=q('.cover-track'),first=track?.firstElementChild,food=track&&q('.cover-dish',track);
        if(first && food && first!==food) {
          first.classList.remove('is-active');first.inert=true;first.setAttribute('aria-hidden','true');
          food.classList.add('is-active');food.inert=false;food.setAttribute('aria-hidden','false');
          track.prepend(food);
          const img=q("img",food);if(img)img.fetchPriority="high";
        }
        return setup.apply(this,arguments);
      },{c9:true});
    }
  }
  // WKUserScript can start before the hosted deferred scripts execute.
  const afterScript=e=>{if(e.target.tagName==='SCRIPT')wrap()};
  if(document.readyState!=='complete'){
    document.addEventListener('load',afterScript,true);
    window.addEventListener('load',()=>document.removeEventListener('load',afterScript,true),{once:true});
  }
  wrap();
  function guest() {
    fixes();
    const app=q('#app');if(!app)return;
    const display=()=>{
      const store=q('.store',app);
      if(!store || !q('#v3tools[data-icons31]',store)){
        pending.observe(app,{childList:true,subtree:true});return;
      }
      const listing=new URLSearchParams(location.search).get('listing');
      installVenue(store,config||{listing,name:q('.v3where b',store)?.textContent});
      pending.disconnect();
      pending.observe(app,{childList:true});
    };
    const pending=new MutationObserver(display);
    pending.observe(app,{childList:true,subtree:true});
    wrap();display();document.addEventListener('DOMContentLoaded',wrap,{once:true});
    style('fts9-menu',`
      #app .store[data-cuisine9] #v3tools .cover-controls .cover-position {color:var(--ink9)!important}
      #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools {justify-items:center;align-items:center}
      #app .store[data-cuisine9] #v3tools .radio-options-trigger {justify-self:center!important;align-self:center!important; margin-inline:auto!important}
      #app .store[data-cuisine9] #v3tools .store-copy .gold{box-shadow:none!important}
      #app .store[data-cuisine9] #v3tools .guest-local-line .local-weather:only-child{width:auto}
      #app .store[data-cuisine9] .daily-offer .promo-actions {box-sizing:border-box}
      #app .store[data-cuisine9] .daily-offer .meal9 + div::before,#app .store[data-cuisine9] .daily-offer .meal9 + div::after{content:none!important}
      #app .store[data-cuisine9] {--paper9:#fff;--ink9:#1c142b;--surface9:#f5f1fb;--line9:#ded5ea;--nav9:#fff;--sub9:#574b68;--soft9:#6b37a8}
      #app .store[data-cuisine9].theme-night {--paper9:#130b24;--ink9:#fff;--surface9:#25143b;--line9:#4b3565;--nav9:#21172f;--sub9:#d8cbea;--soft9:#eee3ff}
      #app .store[data-cuisine9] .v3top {background:var(--paper9);color:var(--ink9);padding:6px 12px;gap:0;min-height:64px;box-sizing:border-box}
      #app .store[data-cuisine9] .v3top :is(button,a:not(.v3where)){min-width:48px;min-height:48px;width:48px}
      #app .store[data-cuisine9] .v3top .venue-home9 {padding:0!important;margin:0 3px 0 0!important;background:none!important;display:grid;place-items:center;flex-shrink:0;cursor:pointer}
      #app .store[data-cuisine9] .v3top button:last-child {color:#fff;background:#6b37a8;border-radius:14px}
      #app .store[data-cuisine9] .v3top .v3where {padding:0;min-height:48px;gap:6px;margin-right:2px}
      #app .store[data-cuisine9] .v3top .v3where::before,#app .store[data-cuisine9] .v3where > svg:first-of-type{display:none!important}
      #app .store[data-cuisine9] .v3top .v3where small {color:var(--sub9);font-size:.76rem;line-height:1.25;display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2}
      #app .store[data-cuisine9] .v3where > span:not(.mark9){flex:1;min-width:0;text-align:start;overflow-wrap:anywhere}
      #app .store[data-cuisine9] .v3where b {font-size:clamp(.9rem,3.9vw,1.05rem);white-space:normal;line-height:1.15}
      #app .store[data-cuisine9] .v3where svg:last-child {width:14px;height:14px}
      #app .store[data-cuisine9] .venue-home9 .mark9 {display:grid;place-items:center;position:relative;width:44px;min-width:44px;height:44px;border-radius:50%;background:#fff;color:#3b185b}
      #app .store[data-cuisine9] .venue-home9 .mark9 > * {grid-area:1/1;width:44px;height:44px;object-fit:contain;z-index:1}
      #app .store[data-cuisine9] .venue-home9 .mark9 > :first-child:not(:only-child){width:26px;height:26px;border-radius:50%;display:grid;place-items:center;z-index:0;font-weight:900;font-size:12px}
      #app .store[data-cuisine9] #v3tools[data-icons31] {background:var(--paper9)!important;color:var(--ink9)!important;--i31-top:28px;--i31-low:26px}
      #app .store[data-cuisine9] #v3tools[data-icons31] #more9[hidden] {display:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top {
        padding:0!important;gap:0!important;background:var(--paper9)!important;color:var(--ink9)!important;border:0!important;
      }
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top::before,
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top::after,
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-corner {display:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .store-top-radio {
        position:relative;margin:0!important;width:100%;background:var(--c9-left) left top / 56px auto no-repeat,var(--c9-right) right top / 56px auto no-repeat!important
      }
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .store-top-radio::before,
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .store-top-radio::after {content:none!important}
      #app .store[data-cuisine9] #v3tools .guest-radio-tools{gap:0!important;margin:0 auto!important;max-width:calc(100% - 108px)}
      #app .store[data-cuisine9] #v3tools .guest-radio-controls {background:var(--surface9)!important;box-shadow:inset 0 0 0 1px var(--line9);color:var(--ink9)!important;padding:0!important;gap:0!important;border:0!important}
      #app .store[data-cuisine9] #v3tools .guest-radio-controls button {min-height:48px!important;min-width:48px!important;height:48px!important;color:inherit!important;background:transparent!important;margin:0}
      #app .store[data-cuisine9] #v3tools .guest-radio-controls button svg {stroke:currentColor}
      #app .store[data-cuisine9] #v3tools .radio-options-trigger {background:none!important;color:var(--ink9)!important;font-size:.78rem!important;line-height:1.2;margin:0!important;padding:0 6px!important;height:auto!important;min-height:44px!important}
      #app .store[data-cuisine9] #v3tools .guest-radio-name{font-size:inherit!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .guest31-nav {gap:0!important;margin:0!important;padding:0 8px 3px!important;background:none!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;width:100%!important;box-sizing:border-box}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .guest31-nav [data-i31]{color:var(--ink9)!important;min-height:58px!important;height:auto!important;font-size:.8rem!important;line-height:1.2!important;gap:4px!important;padding:4px 0!important;display:flex!important;align-items:center!important;justify-content:center!important;flex-direction:column!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .guest31-nav svg.i31-mark{width:30px!important;height:30px!important;min-height:0!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-band{display:block!important;width:calc(100% - 32px)!important;position:relative!important;inset:auto!important;border:none!important;margin:2px auto 3px!important;height:14px!important;background:var(--c9-line) center/100% 100% no-repeat!important;mask:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-band::before,#app .store[data-cuisine9] #v3tools .store-band::after{content:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-hero {background:var(--paper9)!important;color:var(--ink9);padding:6px 16px!important;gap:8px!important;min-height:0!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-hero::before,#app .store[data-cuisine9] #v3tools[data-icons31] .store-hero::after{content:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy {display:flex;flex-flow:column;align-items:center;color:var(--ink9);gap:7px!important;padding:0!important;max-width:100%;width:100%;min-width:0}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy > * {order:0!important;margin:0 auto!important;transform:none!important;max-width:100%;text-align:center}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy .guest-local {order:-2!important;background:var(--c9-tint)!important;color:#1c142b!important;box-sizing:border-box;box-shadow:none!important;border:0!important;border-radius:20px;padding:5px 10px!important}
      #app .store[data-cuisine9] #v3tools .store-copy .guest-local-line {gap:4px 8px!important;font-size:.82rem!important;line-height:1.23!important;justify-content:center;color:#1c142b!important}
      #app .store[data-cuisine9] #v3tools .store-copy .guest-local-line :is(time,span,strong){font-size:inherit!important;line-height:inherit!important;color:inherit!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy h1 {padding:6px 12px!important;min-width:0;display:block!important;white-space:normal;overflow-wrap:anywhere;line-height:1.12!important;letter-spacing:-.03em!important;box-sizing:border-box;font-size:clamp(1.2rem,5.45vw,1.65rem)!important;background:var(--c9-promo)!important;color:#1c142b!important;width:100%;border:0!important;border-radius:22px!important;box-shadow:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy h1::after,#app .store[data-cuisine9] #v3tools[data-icons31] .store-copy h1::before {display:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy .pickup-line{font:500 .93rem/1.3 system-ui!important;color:inherit!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-copy .gold{order:3!important;background:var(--c9-action)!important;color:white!important;border:1px solid white!important;min-height:48px!important;display:inline-flex;align-items:center;font-size:1rem!important;padding:8px 22px!important;border-radius:28px;box-sizing:border-box}
      #app .store[data-cuisine9] #v3tools[data-icons31] .cover-gallery {width:100%;min-width:0;max-width:100%;margin:0!important;gap:3px!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .cover-track {aspect-ratio:1.55!important;width:100%;border-radius:19px!important;border:2px solid var(--line9)!important;box-sizing:border-box;overflow:hidden}
      #app .store[data-cuisine9] #v3tools .cover-dish .cover-dish-label {display:flex!important;align-items:center;justify-content:space-between;gap:5px;box-sizing:border-box;position:absolute!important;inset:4px 4px auto 4px!important;width:auto!important;max-width:none!important;border-radius:18px;background:#130b24!important;color:#fff!important;font-size:.8rem!important;padding:5px 8px!important}
      #app .store[data-cuisine9] #v3tools .cover-dish-label strong {flex:auto;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      #app .store[data-cuisine9] #v3tools .cover-dish-label .cover-number{background:var(--c9-action);padding:2px 7px;white-space:nowrap;border-radius:20px;color:#fff}
      #app .store[data-cuisine9] #v3tools .cover-dish-label > span{color:var(--c9-tint);white-space:nowrap}
      #app .store[data-cuisine9] #v3tools .cover-controls {background:var(--surface9)!important;color:var(--ink9)!important;margin:5px auto!important;padding:0 5px!important;border:0!important}
      #app .store[data-cuisine9] #v3tools .cover-controls button{color:inherit!important;min-height:48px!important;min-width:48px!important}
      #app .store[data-cuisine9] #v3tools .pickup-facts:not([hidden]) {padding:0!important;background:var(--surface9);border-radius:14px}
      #app .store[data-cuisine9] #v3tools .pickup-facts summary {display:grid;place-items:center;min-height:48px;box-sizing:border-box}
      #app .store[data-cuisine9] .daily-offer.plate-promo {
        background:radial-gradient(circle,#ffffff22 1px,transparent 1.3px) 0 0/6px 6px, repeating-conic-gradient(from 18deg at 67% 50%,#7026bb 0 12deg,#8033cb 12deg 24deg)!important;
        color:#24103a!important;display:grid!important;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)!important;gap:8px!important;
        align-items:center;border:2px solid #35164d!important;border-radius:22px!important;margin:12px auto!important;width:calc(100% - 32px)!important;max-width:660px!important;
        padding:12px!important;box-sizing:border-box;overflow:hidden;position:relative;isolation:isolate;
      }
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 {position:relative;grid-column:2;grid-row:1;aspect-ratio:1;width:100%;max-width:220px;place-self:center;border-radius:50%;z-index:2;background:white;box-shadow:0 4px 10px #30073b7f}
      #app .store[data-cuisine9] .meal9::after {content:"";position:absolute;inset:0;background:var(--c9-rim) center / contain no-repeat;border-radius:50%;pointer-events:none}
      #app .store[data-cuisine9] .meal9 .promo-photo {position:absolute!important;inset:12%!important;z-index:2!important;margin:0!important;width:76%!important;height:76%!important;max-width:none!important;border:none!important;object-fit:cover!important;border-radius:50%;box-shadow:none!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 + div {grid-column:1;grid-row:1;align-self:center;color:#24103a!important;display:grid;justify-items:center;position:relative;padding:17px 4px 12px;margin:10px 0 0;min-width:0;height:auto;width:100%;box-sizing:border-box;background:#fff8ee!important;border:2px solid #30114f;border-radius:24px}
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 + div p {color:#24103a!important;text-align:center;line-height:1.2!important;overflow-wrap:anywhere;margin:0!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 + div h2 {background:#ffe06f!important;color:#24103a!important;transform:rotate(-3deg)!important;position:absolute;top:-13px;max-width:98%;border:2px solid #2b0b49;border-radius:18px;font-size:.75rem!important;margin:0!important;padding:4px 7px!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .promo-actions {grid-area:2/1/3/-1;display:flex;gap:6px;justify-content:center;align-items:center;width:100%;padding-left:50px!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .promo-actions button {min-height:48px;min-width:0;white-space:normal;line-height:1.15;padding:4px 9px!important;font-size:.9rem!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .v3cat {position:absolute;top:auto!important;left:7px!important;bottom:7px!important;right:auto!important;width:56px!important;height:56px!important;background:white;overflow:hidden;border-radius:50%;transform:rotate(-7deg);border:2px solid #24103a}
      #app .store[data-cuisine9] .daily-offer .v3cat img {width:100%;height:100%;object-fit:contain}
      @media(max-width:364px){
        #app .store[data-cuisine9] .v3top {padding-inline:6px}
        #app .store[data-cuisine9] .v3where svg:last-child {display:none}
        #app .store[data-cuisine9] .v3top .v3where {gap:3px}
        #app .store[data-cuisine9] #v3tools .guest-radio-tools {max-width:calc(100% - 98px)}
        #app .store[data-cuisine9] #v3tools .cover-dish-label {font-size:.74rem!important}
      }

      #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools {
        display:grid!important;grid-template-columns:132px minmax(0,1fr)!important;align-items:center!important;
        width:min(300px,calc(100% - 94px))!important;max-width:none!important;min-width:0!important;position:relative;isolation:isolate;
      }
      #app .store[data-cuisine9] .v3top :is(.v3radio,a:not(.v3where)) {display:none!important}
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .store-top-radio{
        min-height:52px!important;box-sizing:border-box!important;padding:2px 0!important;background-size:clamp(42px,13vw,56px) auto!important;
      }
      #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools::before {
        content:"";position:absolute;inset:4px 0 auto;height:36px;border-radius:24px;pointer-events:none;z-index:-1;
        background:var(--surface9);box-shadow:inset 0 0 0 1px var(--line9);
      }
      #app .store[data-cuisine9] #v3tools .guest-radio-tools .guest-radio-controls{
        margin:0!important;display:grid!important;grid-template-columns:repeat(3,44px)!important;
        gap:0!important;min-height:44px!important;min-width:0!important;width:132px!important;box-shadow:none!important;background:none!important;
      }
      #app .store[data-cuisine9] #v3tools .guest-radio-tools .guest-radio-controls button{
        display:grid!important;place-content:center;grid-template-columns:auto!important;padding:0!important;min-height:44px!important;
        min-width:44px!important;width:44px!important;height:44px!important;gap:0!important;
      }
      #app .store[data-cuisine9] #v3tools .guest-radio-controls #guest-radio{font-size:0!important;line-height:0!important;display:flex!important;align-items:center!important;justify-content:center!important}
      #app .store[data-cuisine9] #v3tools #guest-radio .guest-radio-icon{width:14px!important;height:14px!important;margin:0!important}
      #app .store[data-cuisine9] #v3tools .guest-radio-controls #guest-radio[aria-pressed=true]{color:var(--c9-accent)!important;background:#30194F!important;border-radius:50%!important}
      #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools .radio-options-trigger{
        grid-area:1/2;min-width:0!important;padding:0 8px 0 2px!important;gap:4px!important;display:flex!important;align-items:center;
      }
      #app .store[data-cuisine9] #v3tools .guest-radio-tools .guest-radio-name{
        display:block!important;overflow:hidden;min-width:0;white-space:nowrap;text-overflow:ellipsis;line-height:1.3
      }
      #app .store[data-cuisine9] #v3tools .guest-radio-tools>:is(.fts-spot,.radio-join,.guest-radio-status){
        grid-column:1/-1;max-width:100%;overflow-wrap:anywhere;
      }
      @media(max-width:369px){
        #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools{width:calc(100% - 84px)!important}
      }
      @media(max-width:305px){
        #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools{grid-template-columns:1fr!important;justify-items:center}
        #app .store[data-cuisine9] #v3tools .store-top-radio .guest-radio-tools .radio-options-trigger{grid-area:2/1}
      }
      #app .store[data-cuisine9] #v3tools[data-icons31] .store-top .guest31-nav [data-i31] {
        box-sizing:border-box!important;min-width:0!important;justify-content:center!important;align-self:stretch!important;
        width:100%!important;min-height:60px!important
      }
      #app .store[data-cuisine9] #v3tools .guest-radio-tools .radio-options-trigger {position:static!important;transform:none!important;justify-content:center!important;width:auto!important;max-width:100%!important;inset:auto!important}
      #app .store[data-cuisine9] #v3tools .guest-radio-tools .radio-options-trigger::after {position:static}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-track {grid-template-rows:minmax(0,1fr)!important}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-track .cover-slide {min-height:0;overflow:hidden}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-track .cover-dish {display:grid!important;grid-template-rows:auto minmax(0,1fr);grid-template-columns:minmax(0,1fr);align-items:stretch;gap:0;background:var(--surface9);box-sizing:border-box}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-track .cover-slide .hero-photo {height:100%!important;max-height:100%!important;min-height:0!important;max-width:100%!important;width:100%!important;box-sizing:border-box}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-track .cover-dish .hero-photo {background:transparent!important;object-fit:contain!important;padding:0 4px 3px!important;border:none}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-dish .cover-dish-label {position:static!important;margin:4px!important;flex-wrap:nowrap!important;line-height:1.3!important}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-dish .cover-dish-label .cover-number{inline-size:auto!important;flex:0 0 auto!important}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-dish .cover-dish-label > span {flex:0 0 auto!important;width:auto!important;font-size:.75rem!important}
      #app .store[data-cuisine9] #v3tools .store-hero .cover-dish .cover-dish-label strong {flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:none!important;white-space:normal!important;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 + div {display:flex!important;flex-direction:column!important;align-items:center;justify-content:center;gap:6px!important;padding:6px 4px 10px!important;max-width:none!important;box-shadow:2px 3px 0 #30114f!important;transform:none!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 + div h2#daily-title{position:static!important;display:block!important;text-align:center!important;align-self:center;line-height:1.13!important;overflow-wrap:normal!important;margin:-18px auto 0!important;padding:4px 8px!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo .meal9 + div p span {display:block!important;width:100%!important;white-space:normal!important;line-height:1.12!important;font-size:clamp(.93rem,4vw,1.2rem)!important;margin-bottom:6px!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo div.promo-actions {max-width:none!important;justify-self:stretch!important;margin:0!important;transform:none!important;grid-column:1/-1!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;position:static!important;box-sizing:border-box!important;width:100%!important;padding:2px 0 2px 55px!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo div.promo-actions button {align-self:stretch!important;min-height:48px!important;max-width:100%!important;width:100%!important;box-sizing:border-box;min-width:0!important;margin:0!important;box-shadow:2px 3px 0 #30114f!important;justify-content:center!important;font-size:clamp(.82rem,3.6vw,1rem)!important;line-height:1.2!important;overflow-wrap:anywhere!important;padding:4px 5px!important;text-align:center!important}
      #app .store[data-cuisine9] .daily-offer.plate-promo div.v3cat {box-sizing:border-box!important;margin:0!important;inset:auto auto 12px 8px!important;width:50px!important;height:50px!important}
    `);
  }
  ready(()=>{
    if(document.body?.dataset.page==='menu')guest();
    if(location.pathname.endsWith('/directory.html'))style('fts9-roles',`
      #catalog #entry #entryRoles .entryChoices {display:grid;grid-template-columns:minmax(0,1fr);gap:10px;padding:8px;border-radius:24px;background:#130b24}
      #catalog #entry #entryRoles .entryChoices button {display:grid;grid-template-columns:56px minmax(0,1fr) 22px;gap:12px;align-items:center;padding:12px;min-height:84px;background:linear-gradient(110deg,#075243,#063731);color:white;border:1px solid #45d1a1;border-radius:18px}
      #catalog #entry #entryRoles #ownerStart {background:linear-gradient(110deg,#512685,#301959);border-color:#b995ff}
      #catalog #entry #entryRoles .entryChoices img {width:56px;height:56px;object-fit:cover;border-radius:50%}
      #catalog #entry #entryRoles .entryChoices :is(span,strong) {color:white;text-align:start;overflow-wrap:anywhere}
      #catalog #entry #entryRoles .entryChoices span {font-size:.88rem;line-height:1.25;padding:0}
      #catalog #entry #entryRoles .entryChoices strong {font-size:1.05rem;display:block;line-height:1.2;margin-bottom:3px}
    `);
  });
})();

// Conversation list only. The existing session, membership rules, send queue,
// unread counters, invitations, moderation and review drafts remain in charge.
(() => {
  'use strict';
  if (!/\/messenger(?:\.html|\/(?:index\.html)?)$/.test(location.pathname) || window.ftsInbox9) return;
  window.ftsInbox9=true;
  const {asset,theme:cuisine,logo}=window.FTS9;
  const node=(tag,cls,text)=>{
    const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;
  };
  const say=(en,es,ru)=>({es,ru}[document.documentElement.lang.slice(0,2)]||en);
  const kindNames=()=>({
    all:say('All chats','Todos','Все чаты'), groups:say('Group orders','Pedidos en grupo','Общие заказы'),
    friends:say('Friends','Amigos','Друзья'), pinned:say('Favorites','Favoritos','Избранное'),
    place:say('Restaurants','Restaurantes','Рестораны'), guests:say('Guests','Clientes','Гости'),
    unread:say('Unread','No leídos','Новые')
  });
  const pill=(name,fn)=>{
    const b=node('button','',name);b.type='button';
    b.onclick=e=>{e.stopPropagation();fn(b)};return b;
  };
  let selection='all',uid='',inboxKey='',pinned=new Set(),places=null,fetching=null;
  const refreshPlaces = async()=>{
    if(places)return places;
    if(!fetching)fetching=(async()=>{
      try{
        const res=await fetch('https://fts-compact-v3.trenershelest.workers.dev/api/directory?after=0',
          {credentials:'omit',signal:AbortSignal.timeout(7000)});
        if(!res.ok) throw Error();
        const data=await res.json();
        places=data.stores.filter(p=>p.listed!==false && /^[a-f0-9-]{36}$/i.test(p.id));
        return places;
      }catch{return []}
      finally{fetching=null}
    })();
    return fetching;
  };
  function init(){
    const root=document.querySelector('#messenger');if(!root)return;
    const css=node('style','');css.id='inbox9-css';
    css.textContent=`
      #messenger .shell:has(#inbox-rooms) .content{min-width:0;padding-top:10px}
      #messenger .ms-brand {min-width:0;gap:6px;max-width:100%;font-size:1.25rem}
      #messenger .ms-brand::before {display:none!important}
      #messenger .ms-brand img.fts-logo9 {width:44px;height:44px;flex:none;object-fit:contain;border-radius:50%;background:white}
      #messenger .ms-brand > span {display:block;overflow:hidden;min-width:0}
      #messenger .ms-brand > span small {display:block;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
      #messenger .place-chat-name:has(~ #inbox-rooms) {display:none}
      #messenger .content:has(#inbox-rooms) > .section-heading {margin:0 0 9px;min-height:48px;border:0;padding-block:0}
      #messenger .section-heading .icon-button {min-height:46px;min-width:46px}
      #messenger .content:has(#inbox-rooms) > .section-heading h2 {margin:0;font-size:1.55rem}
      #messenger .chat-search{margin:0 0 6px}
      #messenger input#chat-search{font-size:16px;min-height:48px;padding-inline:16px}
      #messenger input#chat-search::placeholder{opacity:1;color:var(--muted,currentColor)}
      #messenger #inbox-rooms {width:100%;margin:0 0 12px;min-width:0}
      #messenger .c9-tabs {display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:2px 0 10px}
      #messenger .c9-tabs button {flex:1 0 auto;background:var(--soft);color:inherit;border:1px solid var(--line);border-radius:24px;min-height:44px;font:670 .82rem/1.12 system-ui;padding:6px 11px}
      #messenger .c9-tabs button[aria-pressed=true] {background:#6534ac;color:white;border:1px solid #7242b6}
      #messenger #room-list {display:grid;grid-template-columns:minmax(0,1fr);gap:9px;padding:0;background:none;border:0;border-radius:0}
      #messenger .c9-row {--band:#f19849;--tag:#7a3610;--wash:#fff0d9;position:relative;display:grid;min-width:0}
      #messenger .c9-row[data-kind=place],#messenger .c9-row[data-kind=guests] {--band:#17ae94;--tag:#065f57;--wash:#d5f7f0}
      #messenger .c9-groups:not([hidden]) {border-inline-start:5px solid #aa7af1}
      #messenger .c9-row[data-kind=invite] {--band:#50a9ef;--tag:#175296;--wash:#ddf1ff}
      #messenger .c9-row .room-row {border:1px solid color-mix(in srgb,var(--band) 58%,transparent);border-inline-start:5px solid var(--band);border-radius:19px;width:100%;display:flex;align-items:center;gap:10px;background:linear-gradient(115deg,#fff,var(--wash));color:#211431;padding:12px 46px 12px 10px;min-height:98px;position:relative;text-align:start}
      #messenger .theme-night .c9-row .room-row,#messenger .theme-plum .c9-row .room-row {background:linear-gradient(125deg,#211936,color-mix(in srgb,#201431 78%,var(--band)));color:white;--tag:var(--band)}
      #messenger .c9-row .room-row:focus-visible,#messenger .c9-tabs button:focus-visible {outline:3px solid #9163dd;outline-offset:1px}
      #messenger .c9-row .avatar {width:48px;height:48px;min-width:48px;background:white;border:2px solid var(--band);position:relative;display:grid;place-items:center}
      #messenger .c9-row .avatar img {width:100%;height:100%;object-fit:cover}
      #messenger .c9-row .avatar-venue img {object-fit:contain}
      #messenger .c9-row .room-copy {flex:auto;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);gap:3px}
      #messenger .c9-row .room-copy strong {color:inherit;font-size:1rem;line-height:1.17}
      #messenger .c9-row .room-copy p {display:block;white-space:nowrap;color:inherit;opacity:.9;font-size:.88rem;line-height:1.25;margin:0;overflow:hidden;text-overflow:ellipsis}
      #messenger .c9-row .room-meta {position:absolute;top:9px;right:10px;color:inherit;font-size:.73rem;display:grid;justify-items:center;gap:2px;max-width:44px}
      #messenger .c9-row .unread {border-radius:15px;min-width:21px;min-height:21px;display:grid;place-items:center;background:#6534ac;color:white}
      #messenger .c9-kind {font:750 .72rem/1.3 system-ui;color:var(--tag);letter-spacing:.025em}
      #messenger .c9-row .c9-food {height:52px;width:52px;border-radius:14px;object-fit:cover}
      #messenger .c9-pin {display:grid;position:absolute;place-items:center;bottom:1px;right:1px;width:44px;height:44px;border:0;background:none;color:#603093}
      #messenger :is(.theme-night,.theme-plum) .c9-pin {color:#ffe197}
      #messenger .c9-pin svg {width:21px;height:21px;stroke:currentColor;stroke-width:1.7;fill:none}
      #messenger .c9-pin[aria-pressed=true] svg {fill:currentColor}
      #messenger .c9-empty {padding:12px 8px;text-align:center;font-size:.94rem}
      #messenger :is(.c9-empty,.c9-groups,.c9-near,.c9-row,.room-list,.empty,.wide-banner,.chat-search)[hidden]{display:none!important}
      #messenger .c9-near,#messenger .c9-groups {border:1px solid var(--line);border-radius:18px;background:var(--soft);padding:4px 12px 8px;margin-top:10px}
      #messenger .c9-near summary{font-weight:730;cursor:pointer;line-height:1.3;padding-block:13px;min-height:48px}
      #messenger .c9-near a {color:inherit;text-decoration:none;display:flex;align-items:center;gap:10px;min-height:58px;padding:7px 3px;border-top:1px solid var(--line)}
      #messenger .c9-near a > span {flex:1;min-width:0;overflow-wrap:anywhere}
      #messenger .c9-near a > img {width:38px;height:38px;object-fit:contain}
      #messenger .c9-near small {display:block;margin-top:2px;line-height:1.25}
      #messenger .c9-pair{background:var(--soft);border-radius:14px;flex:none;margin:4px 0;max-height:min(36dvh,310px);overflow:auto;overscroll-behavior:contain}
      #messenger .c9-pair summary{font-size:.95rem;font-weight:740;cursor:pointer;min-height:44px;padding:12px}
      #messenger .c9-pair-body{padding:0 12px 10px;overflow-wrap:anywhere}
      #messenger .c9-pick-form{display:grid;grid-template-columns:minmax(0,1fr) minmax(72px,.45fr);gap:6px;margin-top:6px}
      #messenger .c9-pick-form select{appearance:none;-webkit-appearance:none;min-width:0;width:100%;height:44px!important;box-sizing:border-box;min-height:44px;background:var(--bg,Canvas);color:inherit;border:1px solid var(--line);border-radius:12px;padding:6px;font-size:16px;text-overflow:ellipsis}
      #messenger .c9-pick-form button{grid-column:1/-1;min-height:44px;background:#6534ac;color:white;font-size:.96rem;font-weight:680;border-radius:12px}
      #messenger :is(.c9-pick-form,.c9-groups) button:disabled{opacity:.7}
      #messenger .c9-people{max-height:29dvh;overflow:auto;margin:9px 0}
      #messenger .c9-people>div,#messenger .c9-people label,#messenger .c9-pick-link{display:flex;align-items:center;gap:8px;min-height:48px;overflow-wrap:anywhere}
      #messenger .c9-people label,#messenger .c9-pick-link span{flex:1;min-width:0}
      #messenger .c9-groups .c9-people input{width:21px;height:21px;flex:none;accent-color:#6735a6}
      #messenger .c9-groups .c9-people button{width:auto;min-height:44px;font-size:.9rem}
      #messenger .c9-pick-link{color:inherit;text-decoration:none;padding-block:5px;border-bottom:1px solid var(--line)}
      #messenger .c9-pick-link img{height:40px;width:40px;object-fit:cover;border-radius:12px}
      #messenger :is(.c9-pick-link,.c9-choices,.c9-pair-body) small{display:block;font-size:.85rem;line-height:1.3;margin-block:5px}
      #messenger .c9-orders a[data-ready=true]{background:#096449;color:white;padding:10px;border-radius:12px}
      #messenger .c9-groups p{margin:10px 0 12px}
      #messenger .c9-groups button {min-height:48px;background:#6534ac;color:white;padding:8px 14px;font-size:1rem;font-weight:660;border-radius:18px;width:100%}
      #messenger .c9-groups input {display:block;max-width:100%;width:100%;font-size:16px}
      #messenger .c9-groups {overflow-wrap:anywhere;padding:12px;border:1px solid var(--line);background:var(--soft);color:var(--ink)}
      #messenger .gc-head,#messenger .gc-total,#messenger .gc-counter,#messenger .gc-title,#messenger .gc-actions {display:flex;align-items:center;justify-content:space-between;gap:8px}
      #messenger .gc-head {margin-bottom:8px;font-size:1.05rem}
      #messenger .gc-head strong,#messenger .gc-copy {min-width:0;flex:1}
      #messenger .gc-card {background:var(--panel);border:1px solid var(--line);border-radius:18px;overflow:hidden;margin-bottom:10px;padding:12px}
      #messenger .gc-title {justify-content:flex-start;border-radius:14px;padding:10px;background:#492073;color:#fff;margin-bottom:10px}
      #messenger .gc-title img {width:49px;height:49px;border-radius:50%;background:#fff5d7;object-fit:contain}
      #messenger .gc-card[data-state=ordered] .gc-title {background:#135847}
      #messenger .gc-card[data-state=locked] .gc-title {background:#743114}
      #messenger .gc-title small,#messenger .gc-line small {display:block;font-size:.85rem;line-height:1.35}
      #messenger .gc-title strong {font-size:1.07rem;display:block}
      #messenger .gc-line {padding:10px 0;border-bottom:1px solid var(--line);display:grid;grid-template-columns:46px minmax(0,1fr);align-items:center;gap:4px 9px}
      #messenger .gc-line img {width:46px;height:46px;object-fit:contain;background:#fffbef;border-radius:15px}
      #messenger .gc-line .gc-copy {grid-column:2;line-height:1.3}
      #messenger .gc-line small {color:var(--muted)}
      #messenger .gc-counter {grid-column:1/-1;justify-content:flex-end}
      #messenger .gc-counter button,#messenger .gc-head button {flex:none;font-size:1.3rem;line-height:1;min-height:46px;width:46px;border-radius:14px;padding:5px}
      #messenger .gc-counter b {width:30px;text-align:center}
      #messenger .gc-total {padding:10px 0;font-weight:800;font-variant-numeric:tabular-nums;font-size:1.15rem;flex-wrap:wrap}
      #messenger .gc-total b {margin-left:auto}
      #messenger .gc-muted,#messenger .gc-msg {display:block;font-size:.91rem;line-height:1.35;color:var(--muted);margin:8px 0}
      #messenger .gc-msg:empty {display:none}
      #messenger .gc-msg:not(:empty) {color:var(--ink);background:var(--panel);padding:8px;border-inline-start:4px solid var(--gold);border-radius:8px}
      #messenger .gc-ticket,#messenger .gc-area .gc-submit,#messenger .gc-area .gc-join {background:#126647;color:white}
      #messenger .gc-ticket {display:block;text-align:center;padding:12px;border-radius:16px;text-decoration:none;font-weight:700;min-height:48px}
      #messenger .gc-area button.gc-quiet,#messenger button.gc-refresh,#messenger .c9-groups button.c9-collect,#messenger .c9-groups button.gc-share {color:var(--ink);background:transparent;border:1px solid var(--line);margin-top:6px}
      #messenger .gc-area button.gc-quiet {font-size:.93rem;padding:6px 9px}
      #messenger .gc-area button:disabled {opacity:.56}
      #messenger .gc-dish {border:1px solid var(--line);border-radius:12px;color:var(--ink);background:var(--panel);font:inherit;font-size:16px;display:block;width:100%;min-width:0;min-height:46px;margin:4px 0 8px;padding:8px 6px;text-overflow:ellipsis}
      #messenger .gc-actions {flex-wrap:wrap}
      #messenger .gc-actions button {flex:1 1 100px}
      #messenger .gc-new {margin:6px 0}
      #messenger .gc-new summary {min-height:46px;line-height:1.3;cursor:pointer;font-weight:720;padding:12px 0}
      #messenger .gc-area .gc-lock {margin-top:12px;background:#ffd771;color:#362040}
      #messenger .gc-area .gc-end {margin-top:7px}
      #messenger [data-inbox-kind=groups][data-count]::after {content:attr(data-count);display:inline-block;margin-inline-start:4px;background:#ffdb71;color:#2d1638;min-width:20px;border-radius:11px}
      #messenger .gc-area [hidden] {display:none!important}
      #messenger .gc-title .gc-copy small {color:#fff;opacity:1;margin-top:3px}
      #messenger .gc-card select.gc-dish {min-height:48px!important;height:48px!important;padding-inline:9px!important;-webkit-appearance:none;appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--ink) 50%),linear-gradient(135deg,var(--ink) 50%,transparent 50%);background-position:calc(100% - 15px) 21px,calc(100% - 9px) 21px;background-size:6px 6px;background-repeat:no-repeat;padding-right:28px!important}
      #messenger .gc-card .gc-caution {color:#752914;background:#ffedd5;padding:8px 10px;border-radius:10px;font-weight:650}
      #messenger .gc-card .gc-line .gc-counter {margin-top:1px}
      #messenger .gc-card .gc-more {font-size:.87rem;color:var(--muted);display:block}
      #messenger .gc-card .gc-copy b {font-size:1rem}
      #messenger .gc-card,#messenger .gc-dish,#messenger .gc-ticket {scroll-margin-block:90px 120px}
      #messenger .gc-title .gc-copy small {font-size:.88rem}
      #messenger .gc-card .gc-counter button.gc-remove {width:auto;font:inherit;padding:7px 14px}
      #messenger .wide-banner {border-radius:22px;padding:14px;overflow:hidden;gap:4px;min-height:0}
      #messenger .wide-banner > div {min-width:0;max-width:100%}
      #messenger .wide-banner p {display:none}
      #messenger .wide-banner h2 {font-size:1.13rem;margin:0 0 9px}
      #messenger .wide-banner button{font-size:.91rem;min-height:46px;white-space:normal}
      #messenger .wide-banner img {object-fit:cover;width:80px;height:80px;right:8px;border-radius:50%;align-self:center}
      @media(max-width:600px){
        #messenger .topbar {min-height:65px;gap:3px;padding:8px;justify-content:space-between}
        #messenger .top-actions {display:flex;gap:1px;flex-shrink:0}
        #messenger .topbar .top-actions > :is(button,a,select){width:44px;min-width:44px;min-height:44px;box-sizing:border-box}
        #messenger .ms-brand img.fts-logo9 {width:38px;height:38px}
        #messenger .content:has(#inbox-rooms){padding-inline:12px}
        #messenger .wide-banner {display:grid;grid-template-columns:minmax(0,1fr) 68px}
        #messenger .wide-banner img {width:68px;height:68px;margin:0;position:static;transform:none}
        #messenger .wide-banner > div{max-width:100%;width:100%}
        #messenger .wide-banner button{width:100%;padding:8px 10px;margin-top:4px}
      }
      @media(max-width:359px){
        #messenger .c9-row .c9-food{display:none}
        #messenger .c9-row .room-row{gap:7px;padding-left:7px}
        #messenger .ms-brand img.fts-logo9{width:33px;height:33px}
        #messenger .c9-tabs button{font-size:.79rem}
      }
    `;document.head.append(css);
    function session(){
      const key='fts9:stars:'+user.id+':'+place+':'+(user.owner?'desk':'guest');
      if(key===inboxKey)return;
      inboxKey=key;selection='all';uid=user.id;pinned=new Set();
      try{const ids=JSON.parse(localStorage.getItem(key));if(Array.isArray(ids))pinned=new Set(ids.filter(v=>typeof v==='string').slice(-100))}catch{}
    }
    function decorate(b,r) {
      const row=node('div','c9-row');
      const kind=r.place_id?(user.owner?'guests':'place'):'friends';
      row.dataset.bucket=kind;
      row.dataset.kind=r.last_kind==='invite'?'invite':kind;
      const title=q('.room-copy strong',b)?.textContent||'';
      const label=r.last_kind==='invite'?say('Tasting','Degustación','Дегустация'):
        kind==='friends'?say('Friend','Amigo','Друг'):kind==='guests'?say('Guest','Cliente','Гость'):say('Restaurant','Restaurante','Заведение');
      q('.room-copy',b)?.prepend(node('span','c9-kind',label));
      if(kind==='place' && r.place_id===place){
        const avatar=q('.avatar',b);
        if(avatar){
          const custom=logo(menuInfo),known=menuInfo.point?.sample||/^00000000-0000-4000-8000-0000000000(07|12)$/.test(place);
          const short=(placeName()||'FTS').split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();
          if(!custom&&!known)avatar.textContent=short;
          else{
            const icon=thumbnail(custom||asset('map-badges/'+cuisine(menuInfo)+'.png'));
            icon.addEventListener('error',()=>avatar.textContent=short,{once:true});
            avatar.replaceChildren(icon);
          }
        }
        const dish=(r.last_kind==='invite'&&dishes.find(d=>d.name===r.last_text))||dishes.find(d=>d.photo);
        if(dish?.photo) b.append(thumbnail(dish.photo,'c9-food'));
      }
      const pin=pill('',p=>{
        if(!user||user.id!==uid)return;
        if(pinned.has(r.id))pinned.delete(r.id);else pinned.add(r.id);
        try{localStorage.setItem(inboxKey,JSON.stringify([...pinned].slice(-100)))}catch{}
        p.setAttribute('aria-pressed',String(pinned.has(r.id)));apply();
      });
      pin.className='c9-pin';pin.setAttribute('aria-label',kindNames().pinned+' · '+title);
      pin.setAttribute('aria-pressed',String(pinned.has(r.id)));
      pin.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linejoin="round" d="m12 2 3 6.5 7 .9-5 5 1.2 7L12 18l-6.2 3.4L7 14.4l-5-5 7-.9Z"/></svg>';
      b.replaceWith(row);row.append(b,pin);
    }
    function q(s,el=root){return el.querySelector(s)}
    function thumbnail(url,css=''){
      const i=node('img',css);i.alt='';i.loading='lazy';i.referrerPolicy='no-referrer';
      i.addEventListener('error',()=>i.remove(),{once:true});i.src=url;return i;
    }
    function apply(){
      const box=q('#inbox-rooms');if(!box)return;
      const group=selection==='groups';
      for(const b of box.querySelectorAll('[data-inbox-kind]'))b.setAttribute('aria-pressed',String(selection===b.dataset.inboxKind));
      let count=0;
      for(const row of box.querySelectorAll('.c9-row')){
        const b=q('[data-room]',row);
        const yes=selection==='all'||selection===row.dataset.bucket||selection==='pinned'&&pinned.has(b.dataset.room)||selection==='unread'&&!!q('.unread',row);
        row.hidden=!yes;if(yes)count++;
      }
      const empty=q('.c9-empty',box);if(empty)empty.hidden=group||count>0||!!q('.empty',box)&&selection==='all';
      const blank=q('.empty',box);if(blank)blank.hidden=selection!=='all';
      const detail=q('.c9-near',box);if(detail)detail.hidden=!['place','all'].includes(selection);
      const state=q('.c9-orders',box);if(state){state.hidden=!['place','all'].includes(selection);if(state.hidden)state.open=false}
      const share=q('.c9-groups',box);
      if(share){
        const entering=share.hidden&&group;
        share.hidden=!group;
        if(entering)share.activate?.();
      }
      const search=q('.chat-search',box);if(search)search.hidden=group;
    }
    // An order suggestion is an ordinary private message, not a kitchen order.
    // Reconstruct each person's latest quantities from this restaurant only.
    function suggestion(m,room){
      if(!m || m.room_id!==room.id || (m.sender!==room.guest_id && m.sender!==room.peer_id) ||
         m.created<Date.now()-7200000 || m.created>Date.now()+300000)return;
      const match=/^([0-9]|1[0-2]) × [^\n]+\n(https:\/\/\S+)$/.exec(m.text);
      if(!match)return;
      let url;
      try{url=new URL(match[2])}catch{return}
      const key=url.searchParams.get('dish'),d=dishes.find(d=>d.id===key);
      if(!d||url.searchParams.get('listing')!==listing||url.origin!==new URL(MENU).origin||
         url.pathname!==new URL(MENU).pathname||url.hash!=='#menu-items')return;
      return {d,qty:Number(match[1]),sender:m.sender};
    }
    function picks(events,room){
      const latest=new Map();
      for(const m of events){
        const v=suggestion(m,room);
        if(v)latest.set(v.sender+':'+v.d.id,v);
      }
      return [...latest.values()].filter(x=>x.qty);
    }
    const pickHint=()=>say('Last 2 hours. Check prices and add each dish in the menu before ordering.',
       'Últimas 2 horas. Revisa los precios y agrega cada platillo en el menú antes de ordenar.',
       'Выбор за 2 часа. Сверьте цены и добавьте блюда в меню перед заказом.');
    function line(v,label){
      const a=node('a','c9-pick-link');
      a.dataset.menuDish=v.d.id;a.href=menuLink(v.d.id);a.target='_top';
      if(v.d.photo)a.append(thumbnail(v.d.photo));
      const copy=node('span','',v.qty+' × '+v.d.name);copy.prepend(node('small','',label));a.append(copy,node('b','','›'));
      return a;
    }
    function pair(){
      const thread=q('.thread'),timeline=q('#timeline');
      if(!thread||!timeline||!active?.peer_id||!user||user.owner||blocked||!listing||!dishes.length)return;
      const room=active,actor=user.id,version=roomVersion;
      const live=()=>user?.id===actor&&active?.id===room.id&&roomVersion===version&&thread.isConnected&&!blocked;
      let tray=q('.c9-pair',thread);
      const options=dishes.filter(d=>d.stock!==0);
      if(!tray){
        tray=node('details','c9-pair');const head=node('summary','');
        const panel=node('div','c9-pair-body');
        const choose=node('select','c9-choose'),count=node('select','c9-count');
        choose.setAttribute('aria-label',say('Dish','Platillo','Блюдо'));count.setAttribute('aria-label',say('Quantity','Cantidad','Количество'));
        for(const d of options)choose.add(new Option(d.name+' ▾',d.id));
        for(let i=1;i<=12;i++)count.add(new Option('× '+i+' ▾',i));
        count.add(new Option(say('Remove','Quitar','Убрать'),'0'));
        const note=node('small','c9-note');note.setAttribute('role','status');
        const submit=pill(say('Send My Pick','Enviar mi elección','Отправить выбор'),async btn=>{
          if(!live()||btn.disabled)return;
          const d=options.find(o=>o.id===choose.value),qty=Number(count.value);
          if(!d||!Number.isInteger(qty)||qty<0||qty>12)return;
          const text=qty+' × '+(d.name+' · '+placeName()).replace(/\s+/g,' ').trim()+'\n'+menuLink(d.id);
          const slot='pick:'+place+':'+room.id;
          const attempt=pendingSends[slot]?.text===text?pendingSends[slot]:{text,key:crypto.randomUUID()};
          pendingSends[slot]=attempt;persistDrafts();btn.disabled=true;note.textContent='…';
          try{
            await api('/messages',{room:room.id,text,client_key:attempt.key});
            if(user?.id!==actor||pendingSends[slot]!==attempt)return;
            delete pendingSends[slot];persistDrafts();
            if(!live())return;
            note.textContent=say('Shared in chat only','Solo se compartió en el chat','Отправлено только в чат');
            await poll();
          }catch(err){if(live())note.textContent=say('Could not send. Try again.','No se pudo enviar. Intenta otra vez.','Не удалось отправить. Повторите.')}
          finally{if(live())btn.disabled=false}
        });
        submit.className='c9-send';submit.disabled=!options.length;
        const form=node('div','c9-pick-form');form.append(choose,count,submit);
        panel.append(node('strong','',placeName()),form,note,node('div','c9-pick-list'),node('small','',pickHint()));
        tray.append(head,panel);timeline.before(tray);
      }
      const entries=picks(messages,room),list=q('.c9-pick-list',tray);
      q('summary',tray).textContent=kindNames().groups+(entries.length?' · '+entries.reduce((n,v)=>n+v.qty,0):'');
      list.replaceChildren(...entries.map(v=>line(v,v.sender===actor?say('You','Tú','Вы'):title(room))));
      // Keep the plain-text version usable on older clients, shorten links here.
      for(const bubble of timeline.querySelectorAll('.bubble')){
        const text=bubble.firstChild;if(text?.nodeType!==3||!text.data.includes(MENU))continue;
        const pick=suggestion({text:text.data,room_id:room.id,sender:actor,created:Date.now()},room);
        if(pick)text.data=text.data.split('\n')[0];
      }
    }
    function collect(pane){
      if(!listing)return;
      const contacts=rooms.filter(r=>r.peer_id&&!r.place_id);
      if(!contacts.length){
        const link=node('button','',say('Find Friends','Buscar amigos','Найти друзей'));
        link.type='button';link.dataset.tab='friends';pane.append(link);return;
      }
      const list=node('div','c9-people'),result=node('div','c9-choices');
      result.setAttribute('aria-live','polite');
      for(const r of contacts){
        const row=node('div',''),label=node('label',''),check=node('input','');check.type='checkbox';check.value=r.id;
        label.append(check,node('span','',title(r)));
        const open=node('button','c9-open-dm',say('Chat','Chat','Чат'));open.type='button';open.dataset.room=r.id;
        row.append(label,open);list.append(row);
      }
      let changes=0;
      const review=pill(say('Gather Choices','Ver selecciones','Собрать выбор'),async button=>{
        const selected=new Set([...list.querySelectorAll(':checked')].map(el=>el.value));
        if(selected.size<1||selected.size>8){
          result.textContent=say('Select 1 to 8 friends.','Elige de 1 a 8 amigos.','Выберите от 1 до 8 друзей.');return;
        }
        const actor=user.id,version=roomVersion,original=changes;
        button.disabled=true;result.textContent='…';
        const rows=await Promise.allSettled(contacts.filter(r=>selected.has(r.id)).map(async r=>{
          const data=await api('/messages?room='+encodeURIComponent(r.id));
          if(data.blocked)throw Error();
          return picks(data.messages,r).filter(v=>v.sender!==actor).map(v=>({...v,label:title(r)}));
        }));
        if(!pane.isConnected||user?.id!==actor||version!==roomVersion)return;
        button.disabled=false;if(changes!==original)return;
        const summary=new Map();
        for(const row of rows)if(row.status==='fulfilled')for(const v of row.value){
          const s=summary.get(v.d.id)||{qty:0,d:v.d,labels:[]};
          s.qty+=v.qty;s.labels.push(v.label+' × '+v.qty);summary.set(v.d.id,s);
        }
        result.replaceChildren(...[...summary.values()].map(v=>line(v,v.labels.join(' · '))));
        if(rows.some(r=>r.status==='rejected'))result.append(node('p','',say('Some chats are unavailable.','Faltan algunos chats.','Не все чаты доступны.')));
        else if(!summary.size)result.append(node('p','',say('No picks for this place yet.','Sin selecciones para este lugar.','Для этой точки пока ничего не выбрали.')));
        result.append(node('small','',pickHint()));
      });
      review.className='c9-collect';list.onchange=()=>{changes++;result.replaceChildren()};
      pane.append(list,review,result);
    }
    function orderUpdates(box){
      if(!listing||user.owner)return;
      const status=node('details','c9-near c9-orders');
      const title=node('summary','',say('Order Status','Estado de tu pedido','Статус заказа'));
      const body=node('div','');body.setAttribute('role','status');status.append(title,body);box.append(status);
      let turn=0,timer;
      const actor=user.id;
      const load=async()=>{
        if(!status.open||!status.isConnected||user?.id!==actor)return;
        const rev=++turn;
        try{
          const res=await fetch(HOST+'/api/v3/profile',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
            body:JSON.stringify({listing,member:true}),signal:AbortSignal.timeout(8000)});
          if(!res.ok)throw Error();
          const data=await res.json();
          if(!status.isConnected||actor!==user?.id||rev!==turn)return;
          const names=[say('Received','Recibido','Принят'),say('Cooking','En cocina','Готовится'),say('Ready','Listo','Готов'),say('Picked Up','Entregado','Выдан'),say('Cancelled','Cancelado','Отменен'),say('Declined','Rechazado','Отклонен')];
          const orders=data.orders.filter(o=>o.listing===listing&&names[o.state]);
          const show=orders.filter(o=>o.state<3);if(!show.length&&orders.length)show.push(orders[0]);
          body.replaceChildren(...show.map(o=>{
            const a=node('a','',placeName()+' #'+o.seq+' · '+names[o.state]);
            a.href=menuLink()+'#ticket-'+o.seq;a.target='_top';a.dataset.ready=String(o.state===2);
            return a;
          }));
          if(!show.length)body.textContent=say('No orders here yet.','Aún no hay pedidos aquí.','Здесь еще нет заказов.');
        }catch{if(turn===rev&&actor===user?.id)body.textContent=say('Unable to refresh','No se pudo actualizar','Не удалось обновить')}
        if(turn===rev&&status.isConnected&&status.open)timer=setTimeout(load,30000);
      };
      status.ontoggle=()=>{turn++;clearTimeout(timer);if(status.open){body.textContent='…';load()}};
    }
    // Only the server snapshot can reach checkout. Private chat suggestions
    // remain separate, and no change ever touches a diner's personal basket.
    function sharedCart(pane,box){
      const actor=user.id,sessionToken=token;
      const current=()=>pane.isConnected && user?.id===actor && token===sessionToken && !user.owner;
      const money=n=>'$'+(n/100).toFixed(2);
      const nick=v=>v?'@'+v.nick.replace(/^@/,''):'';
      const action=(cls,label,fn)=>{
        const btn=pill(label,fn);btn.className='gc-'+cls;return btn;
      };
      const message=node('div','gc-msg');message.setAttribute('role','status');
      const holder=node('div','gc-area');
      const fresh=node('details','gc-new');
      const refresh=action('refresh','↻',()=>load(true));
      refresh.setAttribute('aria-label',say('Refresh Carts','Actualizar carritos','Обновить корзины'));
      const header=node('div','gc-head');
      header.append(node('strong','',placeName()),refresh);
      fresh.append(node('summary','',say('New Shared Cart','Nuevo carrito compartido','Новая общая корзина')));
      pane.append(header,message,holder,fresh);
      const hint=(en,es,ru)=>node('small','gc-muted',say(en,es,ru));

      const conflict=()=>say('Cart or menu changed. Review the latest items.','Cambió el carrito o el menú. Revisa los platillos.','Состав или цена изменились. Проверьте корзину еще раз.');
      function reason(code){
        switch(code) {
          case 'expired':case 'access':case 'missing':case 'blocked':case 'forbidden':return say('Cart no longer available.','Este carrito ya no está disponible.','Эта корзина уже недоступна.');
          case 'limit':return say('Try again in a minute.','Inténtalo en un minuto.','Повторите через минуту.');
          case 'closed':return say('Orders are closed.','Ya no se aceptan pedidos.','Точка сейчас не принимает заказы.');
          case 'items':case 'stock':return say('Check portions and availability.','Revisa las porciones disponibles.','Проверьте количество и наличие блюд.');
          case 'changed':case 'stale':case 'state':case 'revision':case 'conflict':return conflict();
          case 'signin':return say('Sign in again.','Vuelve a iniciar sesión.','Войдите снова.');
          default:return say('Could not confirm. Refresh before retrying.','No se pudo confirmar. Actualiza antes de intentar otra vez.','Нет подтверждения. Обновите корзину перед повтором.');
        }
      }
      let generation=0,processing=false,loading=false,signature='',seen=false,attempt=null,clock=0;
      let latest=[];
      const choices=new Map(),confirmations=new Map();
      const canWork=()=>current()&&!processing;
      function schedule(){
        clearTimeout(clock);
        if(current())clock=setTimeout(()=>{if(!document.hidden)load();else schedule()},pane.hidden?30000:5000);
      }
      function show(groups,focus=''){
        const list=groups.filter(g=>g.listing===listing&&g.state!=='cancelled'&&g.members.some(m=>m.id===actor));
        latest=list;
        const count=list.filter(g=>!g.members.find(m=>m.id===actor)?.accepted&&g.state==='open').length;
        const tab=q('[data-inbox-kind=groups]',box);
        if(tab){if(count)tab.dataset.count=String(count);else delete tab.dataset.count}
        const key=JSON.stringify([lang,list,menuInfo.revision,dishes.filter(d=>d.stock!==0).map(d=>d.id)]);
        if(signature===key&&!focus)return;
        const lastFocus=holder.contains(document.activeElement)?document.activeElement?.dataset?.ref:null;
        signature=key;
        const active=list.filter(g=>g.state!=='ordered'),past=list.filter(g=>g.state==='ordered');
        if(!seen){fresh.open=!active.length;seen=true}
        holder.replaceChildren(...active.map(card),...past.map(card));
        if(focus) {
          fresh.open=false;
          const el=Array.from(holder.children).find(c=>c.dataset.id===focus);
          if(el&&el.getBoundingClientRect().top<50)el.scrollIntoView({block:'center'});
        }else if(lastFocus){
          [...holder.querySelectorAll('[data-ref]')].find(b=>b.dataset.ref===lastFocus)?.focus({preventScroll:true});
        }
      }
      async function load(force=false){
        if(!canWork()||loading&&!force)return;
        const rev=++generation;loading=true;
        if(force)message.textContent='';
        try{
          const data=await api('/group-carts');
          if(!current()||rev!==generation)return;
          const editing=data.groups.find(g=>g.canEdit);
          if(editing&&(force||!dishes.length||menuInfo.revision!==editing.menuRevision)) {
            await loadCatalog();
            if(!current()||rev!==generation)return;
          }
          show(data.groups);
          if(message.dataset.network){message.textContent='';delete message.dataset.network}
        }catch(err){
          if(current()&&rev===generation){
            if(err.message==='signin'){holder.replaceChildren();signature=''}
            message.dataset.network='1';message.textContent=reason(err.message);
          }
        }finally{if(rev===generation){loading=false;schedule()}}
      }
      const sendOrder=async g=>{
        // Stable for a locked version across tabs and connection loss.
        const slot='fts9:cart:'+actor+':'+g.id+':'+g.revision;
        let request=confirmations.get(slot);
        try{request=request||sessionStorage.getItem(slot)}catch{}
        if(!request){request=crypto.randomUUID().replaceAll('-','');confirmations.set(slot,request);try{sessionStorage.setItem(slot,request)}catch{}}
        const pt=g.point;
        if(!pt||!g.canCheckout)throw Error('changed');
        const data={listing,group:g.id,groupRevision:g.revision,revision:g.menuRevision,request,items:g.items,member:true,
          payment:pt.payment};
        try {
          const push=typeof appPush==='undefined'?null:appPush.device?.();
          if(push)data.pushDevice=push;
        }catch{} // push is optional
        const res=await fetch(HOST+'/api/pickup/create',{method:'POST',signal:AbortSignal.timeout(14000),
          headers:{Authorization:'Bearer '+sessionToken,'Content-Type':'application/json'},body:JSON.stringify(data)});
        const result=await res.json();if(!res.ok||!result.seq)throw Error(result.error||'unavailable');
        return {seq:result.seq};
      };
      async function write(key,g,extra={}){
        if(!canWork())return;
        processing=true;generation++;loading=false;clearTimeout(clock);
        const btns=[...pane.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled)')];
        btns.forEach(b=>b.disabled=true);
        delete message.dataset.network;message.textContent='…';
        try {
          const response=key==='order'?await sendOrder(g):await api('/group-carts',{action:key,...(g?{group:g.id,revision:g.revision}:{}),...extra});
          if(!current())return;
          if(key==='create'){
            attempt=null;fresh.querySelectorAll('input:checked').forEach(input=>input.checked=false);
          }
          message.textContent='';
          if(key==='order'){
            // A confirmed receipt is final even if the next list refresh fails.
            show(latest.map(v=>v.id===g.id?{...v,state:'ordered',seq:response.seq,canCheckout:false,canEdit:false}:v));
            try{
              const snapshot=await api('/group-carts');
              if(current())show(snapshot.groups);
            }catch{} // keep the receipt and refresh the other groups on the next poll
            return;
          }
          const snapshot=await api('/group-carts');
          if(current())show(snapshot.groups,key==='create'?response.group.id:'');
        }catch(e){
          if(current()){
            message.textContent=reason(e.message);
            try{
              const snapshot=await api('/group-carts');
              if(current()){
                show(snapshot.groups);
                if(key==='order'&&snapshot.groups.some(v=>v.id===g?.id&&v.state==='ordered'))message.textContent='';
              }
            }catch{message.dataset.network="1"}
          }
        }finally{
          processing=false;
          btns.forEach(b=>b.disabled=false);schedule();
        }
      }
      function card(g){
        const me=g.members.find(m=>m.id===actor);
        const host=g.members.find(m=>m.id===g.organizer);
        const owner=g.organizer===actor,locked=g.state==='locked',done=g.state==='ordered';
        const card=node('article','gc-card');card.dataset.state=g.state;card.dataset.id=g.id;
        const head=node('div','gc-title'),caption=node('span','gc-copy');
        const status=[say('Received','Recibido','Принят'),say('Cooking','En cocina','Готовится'),say('Ready','Listo','Готов'),say('Picked Up','Entregado','Выдан'),say('Cancelled','Cancelado','Отменен'),say('Declined','Rechazado','Отклонен')];
        const title=done?'#'+g.seq+' · '+(status[g.orderState]||status[0]):!me.accepted?say('Cart Invite','Invitación','Вас приглашают'):locked?say('Review Order','Revisar pedido','Проверка заказа'):say('Shared Cart','Carrito compartido','Общая корзина');
        caption.append(node('strong','',title),node('small','',nick(host)+' · '+placeName()));
        head.append(thumbnail(asset('cat.png')),caption);card.append(head);
        const go=(cls,label,what,body)=>action(cls,label,()=>write(what,g,body));
        const quiet=b=>{b.classList.add('gc-quiet');return b};
        if(!me.accepted){
          if(!locked&&!done){
            card.append(hint('Everyone in this cart will see your nickname and choices. Only the host orders.',
              'El grupo verá tu apodo y lo que elijas. Solo quien invita hace el pedido.',
              'Другие увидят ваш ник и выбор блюд. Оформляет заказ тот, кто пригласил.'));
            card.append(go('join',say('Join Cart','Unirme','Присоединиться'),'join'),quiet(go('leave',say('Decline','Rechazar','Отказаться'),'leave')));
          } else card.append(hint('This cart is closed.','Este carrito se cerró.','Набор блюд завершен.'));
          return card;
        }
        if(!done){
          const who=g.members.filter(m=>m.id!==g.organizer).map(m=>nick(m)+(m.accepted?'':' …')).join(' · ');
          if(who)card.append(node('small','gc-muted',who));
          const until=new Date(g.expires).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
          card.append(node('small','gc-more',say('Cart closes at ','Cierra a las ','Корзина открыта до ')+until));
        }
        if(g.canEdit&&g.state==='open'){
          const select=node('select','gc-dish');
          const pick=say('Choose Your Dish','Elige tu platillo','Выберите блюдо');
          select.setAttribute('aria-label',pick);select.dataset.ref=g.id+'-dish';
          for(const d of dishes.filter(d=>d.stock!==0))select.add(new Option(d.name+' · '+money(d.price),d.id));
          if(Array.from(select.options).some(o=>o.value===choices.get(g.id)))select.value=choices.get(g.id);
          select.onchange=()=>choices.set(g.id,select.value);
          const add=action('add',say('Add to Cart','Agregar al carrito','Добавить в корзину'),()=>{
            const dish=select.value,qty=1+(g.lines.find(l=>l.member===actor&&l.dish===dish)?.qty||0);
            if(!dish||qty>12){message.textContent=reason('items');return}
            write('set',g,{dish,qty,menuRevision:g.menuRevision});
          });add.disabled=!select.value||g.menuRevision!==menuInfo.revision;add.dataset.ref=g.id+'-add';
          card.append(node('strong','',pick),select,add);
          if(add.disabled)card.append(hint('Refresh to see the current menu.','Actualiza para ver el menú de hoy.','Обновите корзину, чтобы увидеть актуальное меню.'));
        }
        for(const l of g.lines){
          const item=node('div','gc-line'),d=dishes.find(d=>d.id===l.dish);
          if(d?.photo)item.append(thumbnail(d.photo));
          const copy=node('div','gc-copy');
          copy.append(node('b','',l.qty+' × '+(l.name||d?.name||'…')),node('small','',nick(g.members.find(m=>m.id===l.member))+' · '+money(l.price*l.qty)));item.append(copy);
          if(l.unavailable&&!done)copy.append(node('small','gc-caution',say('Check availability','Revisa las porciones','Проверьте наличие')));
          if(!locked&&!done&&g.canEdit&&l.member===actor){
            const counter=node('div','gc-counter');
            const step=(css,dir)=>{
              const b=go(css,dir>0?'+':'−','set',{dish:l.dish,qty:l.qty+dir,menuRevision:g.menuRevision});
              b.setAttribute('aria-label',(dir>0?say('Add','Agregar','Добавить'):say('Remove','Quitar','Убрать'))+' '+l.name);
              b.dataset.ref=g.id+css+l.dish;
              b.disabled=dir>0&&l.qty>=12;return b;
            };
            if(l.unavailable)counter.append(go('remove',say('Remove','Quitar','Убрать'),'set',{dish:l.dish,qty:0}));
            else counter.append(step('minus',-1),node('b','',String(l.qty)),step('plus',1));
            item.append(counter);
          }
          card.append(item);
        }
        const total=node('div','gc-total',say('Total','Total','Итого'));total.append(node('b','',money(g.total)));card.append(total);
        if(done){
          card.classList.add('gc-finished');
          if(owner){
            const a=node('a','gc-ticket',say('View Order','Ver pedido','Открыть заказ')+' #'+g.seq);
            a.href=menuLink()+'#ticket-'+g.seq;a.target='_top';card.append(a);
          }
          return card;
        }
        if(!g.available&&g.lines.length)card.append(node('small','gc-muted gc-caution',reason(g.reason||'stock')));
        if(owner){
          if(locked){
            const pt=g.point,real=pt&&!pt.sample&&pt.payment==='cash';
            card.append(node('small','gc-muted',[pt?.address,pt?.window&&say('Window ','Ventanilla ','Окно ')+pt.window].filter(Boolean).join(' · ')));
            card.append(real?hint('Pickup as soon as possible. Pay at pickup.','Recoge en cuanto esté listo. Paga al recoger.','Забрать по готовности. Оплата при получении.'):
              hint('Test order. No payment.','Pedido de prueba. Sin cobro.','Пробный заказ без оплаты.'));
            const send=go('submit',(real?say('Place Order','Hacer pedido','Оформить заказ'):say('Place Test Order','Hacer pedido de prueba','Пробный заказ'))+' · '+money(g.total),'order');
            send.disabled=!g.canCheckout||!pt;card.append(send,quiet(go('reopen',say('Keep Editing','Seguir editando','Продолжить выбор'),'reopen')));
          }else{
            const lock=go('lock',say('Review Order','Revisar pedido','Проверить заказ'),'lock',{menuRevision:g.menuRevision});
            lock.disabled=!g.available||!g.lines.length;card.append(lock);
            card.append(hint('Review pauses changes for everyone.','Al revisar se pausan los cambios del grupo.','На время проверки изменения приостановятся для всех.'));
          }
        }else card.append(hint('Only the host can place this order.','Solo quien invitó puede hacer el pedido.','Оформить заказ может только организатор.'));
        if(!locked||owner){
          const label=owner?say('Cancel Cart','Cancelar carrito','Отменить корзину'):say('Leave Cart','Salir del carrito','Выйти из корзины');
          const end=action('end',label,btn=>{
            if(!btn.dataset.pending){
              btn.textContent=say('Tap Again to Confirm','Toca otra vez para confirmar','Нажмите еще раз для подтверждения');btn.dataset.pending='1';
              setTimeout(()=>{btn.textContent=label;delete btn.dataset.pending},4500);return;
            }
            write(owner?'cancel':'leave',g);
          });card.append(quiet(end));
        }
        return card;
      }
      function inviteButton(){
        const btn=action('create',say('Invite to Shared Cart','Invitar al carrito','Пригласить в корзину'),()=>{
          const ids=[...fresh.querySelectorAll('.c9-people input:checked')].map(c=>c.value).sort();
          if(!ids.length||ids.length>8){message.textContent=say('Select 1 to 8 friends.','Elige de 1 a 8 amigos.','Выберите от 1 до 8 друзей.');return}
          const fingerprint=ids.join(',');
          if(attempt?.fingerprint!==fingerprint)attempt={fingerprint,id:crypto.randomUUID()};
          write('create',null,{rooms:ids,client_key:attempt.id});
        });
        return btn;
      }
      fresh.append(hint('Pick up to 8 friends. Each person can edit their own dishes for 2 hours. You place the order.',
        'Elige hasta 8 amigos. Cada quien puede cambiar sus platillos por 2 horas. Tú haces el pedido.',
        'Выберите до 8 друзей. У каждого есть 2 часа на изменение своих блюд. Заказ оформляете вы.'));
      collect(fresh);
      const names=q('.c9-people',fresh);
      if(names){
        names.after(inviteButton());
        const legacy=q('.c9-collect',fresh);
        legacy.textContent=say('See Chat Suggestions','Ver ideas del chat','Посмотреть выбор из чатов');
      }
      pane.activate=()=>load(true);
      queueMicrotask(()=>{if(pane.hidden)load()});
    }
    function groups(box){
      const pane=node('section','c9-groups');pane.hidden=true;
      if(listing)sharedCart(pane,box);
      else pane.append(node('p','',say('Choose a restaurant to start a shared cart.','Elige un restaurante para compartir un carrito.','Выберите заведение для общего заказа.')));
      const link=menuLink();
      const copy=pill(say('Share menu','Compartir menú','Поделиться меню'),async()=>{
        const fallback=()=>{let input=q('input[readonly]',pane);if(!input){input=node('input','');input.type='url';input.readOnly=true;input.value=link;input.setAttribute('aria-label',say('Menu link','Enlace del menú','Ссылка на меню'));pane.append(input)}input.focus();input.select()};
        try{
          if(navigator.share)await navigator.share({title:placeName(),url:link});
          else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(link);status.textContent=say('Link copied','Enlace copiado','Ссылка скопирована')}
          else fallback();
        }catch(error){if(error.name!=='AbortError')fallback()}
      });
      const status=node('small','');status.setAttribute('role','status');
      copy.className='gc-share';pane.append(copy,status);box.append(pane);
    }
    function directory(box){
      const near=node('details','c9-near');
      const here=menuInfo.point?.city||'';
      near.append(node('summary','',here?say('More in ','Más en ','Еще в городе ')+here:say('Other restaurants','Otros restaurantes','Другие заведения')));
      box.append(near);
      const caller=uid;
      near.addEventListener('toggle',async()=>{
        if(!near.open||near.dataset.complete||near.dataset.pending)return;
        near.dataset.pending='1';const data=await refreshPlaces();delete near.dataset.pending;
        if(!user||user.id!==caller||!near.isConnected)return;
        near.querySelectorAll('p,a').forEach(el=>el.remove());
        const origin=data.find(o=>o.id===place)||menuInfo.point;
        const valid=o=>Number.isFinite(o?.lat)&&Number.isFinite(o?.lng);
        const km=o=>{
          if(!valid(o)||!valid(origin))return Infinity;
          const rad=Math.PI/180;
          const d=Math.sin((o.lat-origin.lat)*rad/2)**2+Math.cos(o.lat*rad)*Math.cos(origin.lat*rad)*Math.sin((o.lng-origin.lng)*rad/2)**2;
          return 12742*Math.asin(Math.min(1,Math.sqrt(d)));
        };
        const others=data.filter(o=>o.id!==place&&!o.previewOnly&&(!here||o.city===here))
          .sort((a,b)=>km(a)-km(b)).slice(0,8);
        if(!others.length)near.append(node('p','',say('No more places available right now.','Por ahora no hay más lugares.','Сейчас нет других доступных заведений.')));
        for(const o of others){
          const a=node('a','');const url=new URL('messenger/',MENU);
          url.searchParams.set('listing',o.id);url.searchParams.set('lang',lang);
          a.href=url.href;
          const name=node('span','',o.name);const distance=km(o);
          name.append(node('small','',[o.address,Number.isFinite(distance)?(distance/1.609344).toFixed(1)+' mi · '+say('from ','desde ','от ')+placeName():''].filter(Boolean).join(' · ')));
          a.append(thumbnail(asset('map-badges/'+cuisine(o)+'.png')),name,node('span','c9-open','›'));
          a.lastElementChild.style.flex='0 0 auto';near.append(a);
        }
        if(others.length)near.dataset.complete='1';
      });
    }
    function update(){
      const logoEl=q('.ms-brand');
      if(logoEl && !logoEl.dataset.fts9){
        logoEl.dataset.fts9='1';
        const name=q('small',logoEl)?.textContent||'';
        const caption=node('span','','FTS');caption.append(node('small','',name));
        logoEl.replaceChildren(thumbnail(asset('brand.png'),'fts-logo9'),caption);
        logoEl.setAttribute('aria-label','FTS · '+say('Menu','Menú','Меню')+' · '+name);
      }
      const box=q('#inbox-rooms');
      if(typeof user!=='object'||!user||!Array.isArray(rooms))return;
      if(!box){pair();return}
      session();
      if(!q('.c9-tabs',box)){
        const nav=node('div','c9-tabs');
        const options=user.owner?['all','guests','unread','pinned']:['all','groups','friends','pinned','place','unread'];
        for(const k of options){
          const b=pill(kindNames()[k],()=>{selection=k;apply()});b.dataset.inboxKind=k;nav.append(b);
        }
        (q('.chat-search',box)||box.firstChild)?.before(nav);
        box.append(node('p','c9-empty',say('No matching chats','No se encontraron chats','Подходящих чатов нет')));
        if(!user.owner){groups(box);directory(box);orderUpdates(box)}
        const pic=q('.wide-banner img'),dish=dishes.find(d=>d.photo);
        if(pic && dish){pic.src=dish.photo;pic.alt=dish.name}
      }
      const data=new Map(rooms.map(r=>[r.id,r]));
      for(const b of box.querySelectorAll('#room-list > button[data-room]')){
        const row=data.get(b.dataset.room);if(row)decorate(b,row);
      }
      apply();
    }
    new MutationObserver(mutations=>{
      if(mutations.some(m=>m.target===root || ['room-list','inbox-rooms','timeline'].includes(m.target.id)))update();
    }).observe(root,{childList:true,subtree:true});
    update();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
