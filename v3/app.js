'use strict';

const app = document.querySelector('#app');
const gt = guestLanguage.tr;
const dollars = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
const money = cents => dollars.format(cents / 100);
const icon = (name, version) => `<img class="ui-icon" src="./assets/icons/${name}.svg${version ? '?v='+version : ''}" alt="" aria-hidden="true">`;
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));
const image = (src, alt, className = '') => src
  ? `<img class="${className}" src="${escape(src)}" alt="${escape(alt)}"${className==='dish-photo'?' loading="lazy" decoding="async"':''}>`
  : `<div class="photo-placeholder ${className}" aria-hidden="true"></div>`;

// Component values describe one serving. Always subtract from the original in hundredths.
const factKeys=['kcal','protein','fat','carbs'];
function adjustedNutrition(dish,omit=[]){
  if(!dish.nutrition)return null;
  const parts=[...new Set(omit)].map(name=>dish.nutritionParts?.find(part=>part.ingredient===name));
  const result={};
  for(const key of factKeys){
    const base=dish.nutrition[key];
    if(!Number.isFinite(base)||parts.some(p=>!Number.isFinite(p?.[key])||p[key]<0))return null;
    const left=Math.round(base*100)-parts.reduce((sum,part)=>sum+Math.round(part[key]*100),0);
    if(left<0)return null;
    result[key]=left/100;
  }
  return result;
}
const formatAmount=new Intl.NumberFormat(guestLanguage.locale,{maximumFractionDigits:2,useGrouping:false});
const macroLabels=[gt('Proteína'),gt('Grasa'),gt('Carbohidratos')];
function showFacts(container,dish,omit,portion,sample){
  const adjusted=adjustedNutrition(dish,omit);
  const changed=omit.length>0;
  const summary=adjusted?`${adjusted.kcal} <small>${gt('kcal')}</small>`:gt('Sin datos');
  const caption=changed?gt('Tu porción'):gt('Por porción')+' · '+portion;
  const note=adjusted?(changed?gt('Valores con tus cambios.'):gt('Valores para la receta original.')):gt('Faltan datos para calcular tu porción.');
  container.innerHTML=`<div class="energy"><strong>${summary}</strong><p class="portion">${caption}</p></div>
    <dl class="nutrition-facts">${macroLabels.map((label,i)=>`<div><dt>${label}</dt><dd>${adjusted?formatAmount.format(adjusted[factKeys[i+1]])+' '+gt('g'):'–'}</dd></div>`).join('')}</dl>`;
  container.classList.toggle('adjusted',changed&&Boolean(adjusted));
  container.nextElementSibling.textContent=note+(sample&&adjusted?' '+gt('Estimación de muestra. La receta y el tamaño de la porción pueden variar.'):'');
}
function spiceLabels(){
 const x=pickupText;
 return {'':x('Normal','Regular','Обычная'),none:x('Sin picante','No spice','Без остроты'),medium:x('Picante medio','Medium heat','Средняя острота'),hot:x('Muy picante','Hot','Острое')};
}
function addOnMarkup(line){
 const charge=line.surcharge??(line.extras||[]).reduce((sum,e)=>sum+(line.addOns?.includes(e.name)?e.price:0),0);
 const extraText=line.addOns?.length?'+ '+line.addOns.join(', ')+(charge?' (+'+money(charge*line.qty)+')':''):'';
 const text=[extraText,line.heat?spiceLabels()[line.heat]:''].filter(Boolean).join(' · ');
 return text?`<small class="order-omissions">${escape(text)}</small>`:'';
}
function extrasNutrition(){
 return pickupText('Calorías y nutrientes sin extras.','Calories and macros exclude extras.','Калории и БЖУ указаны без добавок.');
}
function optionsMarkup(dish){
 const x=pickupText;
 const extras=dish.extras?.length?`<fieldset class="ingredient-options dish-options"><legend>${x('Extras por porción','Extras per serving','Добавки на порцию')}</legend>
  ${dish.extras.map(({name,price})=>`<label><input type="checkbox" data-extra value="${escape(name)}"> <span>${escape(name)}</span><b>+${money(price)}</b></label>`).join('')}</fieldset>`:'';
 const heat=dish.allowHeat?`<fieldset class="ingredient-options dish-options"><legend>${x('Picante','Spice level','Острота')}</legend>
  ${Object.entries(spiceLabels()).map(([value,label])=>`<label><input type="radio" name="dish-heat" value="${value}" ${value?'':'checked'}> ${label}</label>`).join('')}</fieldset>`:'';
 return extras+heat;
}
function unitCost(dish,addOns){
 return dish.price+(dish.extras||[]).reduce((sum,e)=>sum+(addOns.includes(e.name)?e.price:0),0);
}
function cartNutrition(line){
  if(!line.nutrition||!line.omit.length&&!line.addOns?.length)return '';
  const facts=adjustedNutrition(line,line.omit);
  if(!facts)return `<small class="cart-nutrition">${gt('Faltan datos para calcular tu porción.')}</small>`;
  const values=macroLabels.map((label,i)=>label+' '+formatAmount.format(facts[factKeys[i+1]])+' '+gt('g'));
  return `<small class="cart-nutrition">${gt('Por porción')} · ${facts.kcal} ${gt('kcal')}<br>${values.join(' · ')}${line.addOns?.length?'<br>'+extrasNutrition():''}</small>`;
}

async function api(path, data) {
  if(path==='order'&&draftMode)throw Error('Preview only');
  if(path==='order'&&pointId!==null)return submitPickup(pointId,data);
  const menu = await readLiveMenu();
  if (path === 'menu') return menu;
  if (path !== 'order' || !data) throw new Error('Operación de demo inválida.');
  if (menu.syncNotice || data.revision!==menu.revision) {
    const error=new Error(gt('El menú cambió o está sin conexión. Actualiza y revisa los precios.'));
    error.status=409; throw error;
  }
  if(menu.preview) {
    const demo = await import('./owner/demo-store.js?v=recipe13');
    return demo.savePreviewOrder(menu, data, 'demo');
  }
  const res=await fetch(ownerURL+'/api/demo-order',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,revision:menu.serverRevision,day:menu.day}),signal:AbortSignal.timeout(12000)});
  if(!res.ok){const error=new Error(gt('No se pudo registrar el pedido. Vuelve a intentar.'));error.status=res.status;throw error}
  return await res.json();
}

const categoryNames = {tacos:'Tacos',quesadillas:'Quesadillas',bebidas:'Bebidas',burritos:'Burritos',antojitos:'Antojitos',platos:'Platos y combos',tortas:'Tortas y cemitas',otros:'Más del menú'};
const categoryOf = dish => pointId!==null ? 'group-'+(dish.category||'') : dish.category || ({tacos:'tacos',birria:'quesadillas',horchata:'bebidas'}[dish.id] || 'otros');
const themeKey = 'taco-guest-theme';

function guestTheme() {
  try { return localStorage.getItem('fts3:'+ themeKey); } catch { return null; }
}

document.body.classList.toggle('menu-night', guestTheme() === 'night');

function setupTheme(defaultTheme) {
  const store = app.querySelector('.store');
  const button = app.querySelector('#theme-toggle');
  let night = (guestTheme() ?? defaultTheme) === 'night';
  function apply() {
    store.classList.toggle('theme-night', night);
    store.classList.toggle('theme-day', !night);
    document.body.classList.toggle('menu-night', night);
    button.setAttribute('aria-pressed', String(night));
    button.title = gt(night ? 'Volver al tema claro' : 'Activar tema oscuro');
  }
  button.addEventListener('click', () => {
    night = !night;
    try { localStorage.setItem('fts3:'+ themeKey, night ? 'night' : 'day'); } catch {}
    apply();
  });
  apply();
}

function cover(config) {
  const uploaded = config.locationPhotos?.length ? config.locationPhotos : [config.hero, ...(config.heroGallery || [])];
  const locationPhotos = [...new Set(uploaded.slice(0, config.locationPhotos?.length ? (config.truck ? 11 : 10) : 5).filter(Boolean))];
  const dishes = config.dishes.filter(dish => dish.photo).slice(0, 5);
  const slides = [];
  for (let i = 0; i < Math.max(locationPhotos.length, dishes.length); i++) {
    if (locationPhotos[i]) slides.push({src: locationPhotos[i]});
    if (dishes[i]) slides.push({src: dishes[i].photo, dish: dishes[i]});
  }
  // Compact v2 starts with a dish. Keep venue photos in the carousel.
  if (window.FTS9 && slides[1]?.dish && !slides[0]?.dish) [slides[0],slides[1]]=[slides[1],slides[0]];
  if (slides.length < 2 && !dishes.length) return image(locationPhotos[0], gt('Foto de portada del menú'), 'hero-photo');
  const hasControls = slides.length > 1;
  return `<div class="cover-gallery${hasControls ? ' has-controls' : ''}" aria-label="${gt('Fotos de portada')}">
    <div class="cover-track"${hasControls ? ' tabindex="0"' : ''}>${slides.map(({src,dish}, i) => {
      const state = i ? ' aria-hidden="true" inert' : ' aria-hidden="false"';
      const css = 'cover-slide' + (i ? '' : ' is-active');
      const photo = `<img class="hero-photo" src="${escape(src)}" alt="${dish ? '' : gt('Foto de portada {n}',{n:i+1})}" fetchpriority="${i === 0 ? 'high' : i < 3 ? 'auto' : 'low'}">`;
      if (!dish) return `<div class="${css}"${state}>${photo}</div>`;
      return `<button class="${css} cover-dish" type="button" data-cover-dish="${escape(dish.id)}" aria-haspopup="dialog" aria-label="${escape(gt('Ver detalles de {name}',{name:dish.name}))}"${state}>
        <span class="cover-dish-label">${dish.displayNumber ? `<b class="cover-number">№ ${escape(dish.displayNumber)}</b>` : ''}<strong>${escape(dish.name)}</strong><span>${gt('Ver detalles')} <span aria-hidden="true">›</span></span></span>${photo}
      </button>`;
    }).join('')}</div>
    ${hasControls ? `<div class="cover-controls"><button data-cover="-1" aria-label="${gt('Foto anterior')}">‹</button>
      <span aria-hidden="true" class="cover-position">1 / ${slides.length}</span>
      <button data-cover="1" aria-label="${gt('Siguiente foto')}">›</button><button class="cover-pause" aria-label="${gt('Pausar fotos')}">Ⅱ</button></div>` : ''}
  </div>`;
}

function setupCover() {
  const gallery = document.querySelector('.cover-gallery');
  if (!gallery) return;
  const track = gallery.querySelector('.cover-track');
  const indicator = gallery.querySelector('.cover-position');
  const pause = gallery.querySelector('.cover-pause');
  if (!pause) return;
  const controls = gallery.querySelector('.cover-controls');
  const cartBar = app.querySelector('.fixed-cart');
  const zoom = Number.parseFloat(getComputedStyle(app).zoom) || 1;
  let cartOffset = 0;
  let layoutFrame = 0;
  const positionCart = () => {
    layoutFrame = 0;
    if (cartBar.querySelector('[data-empty]')) {
      cartOffset = 0;
      cartBar.style.removeProperty('--cart-cover-offset');
      return;
    }
    const rail = controls.getBoundingClientRect();
    const cart = cartBar.getBoundingClientRect();
    const top = cart.top + cartOffset;
    const bottom = cart.bottom + cartOffset;
    const overlaps = rail.left < cart.right && rail.right > cart.left && rail.top < bottom && rail.bottom > top;
    cartOffset = overlaps ? bottom - rail.top + 8 : 0;
    cartBar.style.setProperty('--cart-cover-offset', `${cartOffset / zoom}px`);
  };
  const queueLayout = () => { if (!layoutFrame) layoutFrame = requestAnimationFrame(positionCart); };
  addEventListener('scroll', queueLayout, {passive:true});
  addEventListener('resize', queueLayout);
  const resize = new ResizeObserver(queueLayout);
  resize.observe(gallery);
  resize.observe(cartBar);
  queueLayout();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(any-hover: hover)');
  const slides = [...track.children];
  const count = slides.length;
  let index = 0;
  let paused = reduced.matches;
  let playRequested = false;
  let touch;
  let suppressTouchClick = false;
  let running = [];
  let navigation = 0;
  const photos = slides.map(slide => slide.querySelector('img'));
  const stopTransition = () => {
    for (const animation of running) animation.cancel();
    running = [];
    track.querySelector('.is-leaving')?.classList.remove('is-leaving');
  };
  const translate = offset => `translateX(${offset}%)`;
  const settle = (slide, frames, duration) => {
    running.push(slide.animate(frames, {duration, easing:'cubic-bezier(.22,.72,.25,1)'}));
  };
  const slideIndex = step => (index + step + count) % count;
  const showSlide = (next, step, offset) => {
    stopTransition();
    const leaving = slides[index];
    if (document.activeElement === leaving) track.focus({preventScroll:true});
    leaving.classList.remove('is-active');
    leaving.setAttribute('aria-hidden', 'true');
    leaving.inert = true;
    slides[next].classList.add('is-active');
    slides[next].setAttribute('aria-hidden', 'false');
    slides[next].inert = false;
    index = next;
    indicator.textContent = `${index+1} / ${count}`;
    if (reduced.matches) return;
    leaving.classList.add('is-leaving');
    if (offset === undefined) {
      settle(leaving, [{opacity:1}, {opacity:0}], 620);
    } else {
      settle(leaving, [{opacity:1,transform:translate(offset)}, {opacity:1,transform:translate(-step*100)}], 300);
      settle(slides[next], [{transform:translate(step*100+offset)}, {transform:translate(0)}], 300);
    }
    running[0].onfinish = () => leaving.classList.remove('is-leaving');
  };
  const move = (step, offset) => {
    const request = ++navigation;
    function choose(distance) {
      if (request !== navigation || distance >= count) return;
      const next = slideIndex(step * distance);
      const photo = photos[next];
      if (photo.complete) {
        if (photo.naturalWidth) showSlide(next, step, distance === 1 ? offset : undefined);
        else choose(distance + 1);
        return;
      }
      photo.fetchPriority = 'high';
      photo.decode().then(() => {
        if (request === navigation) showSlide(next, step);
      }, () => choose(distance + 1));
    }
    choose(1);
  };
  gallery.querySelectorAll('[data-cover]').forEach(button => button.addEventListener('click', () => move(Number(button.dataset.cover))));
  const syncPause = () => {
    pause.setAttribute('aria-label', gt(paused ? 'Reproducir fotos' : 'Pausar fotos'));
    pause.textContent = paused ? '▷' : 'Ⅱ';
  };
  syncPause();
  pause.addEventListener('click', () => {
    paused = !paused;
    playRequested = !paused;
    syncPause();
  });
  pause.addEventListener('blur', () => { playRequested = false; });
  reduced.addEventListener('change', event => { stopTransition(); paused = event.matches; syncPause(); });
  track.addEventListener('keydown', event => {
    const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
    if (!step) return;
    event.preventDefault();
    move(step);
  });
  track.addEventListener('pointerdown', event => {
    if (touch) return;
    suppressTouchClick = false;
    if (event.pointerType === 'touch') {
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY, width: track.getBoundingClientRect().width, neighbor: null };
    }
  });
  track.addEventListener('pointermove', event => {
    if (!touch || touch.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    const step = dx < 0 ? 1 : -1;
    const next = slideIndex(step);
    if (!touch.neighbor) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(dy)) return;
      if (!photos[next].complete || !photos[next].naturalWidth) return;
      navigation++;
      stopTransition();
      track.classList.add('is-dragging');
      if (event.isTrusted) track.setPointerCapture(event.pointerId);
    }
    if (!photos[next].complete || !photos[next].naturalWidth) return;
    const neighbor = slides[next];
    if (neighbor !== touch.neighbor || step !== touch.step) {
      touch.neighbor?.classList.remove('is-neighbor');
      touch.neighbor?.style.removeProperty('--cover-side');
      neighbor.classList.add('is-neighbor');
      neighbor.style.setProperty('--cover-side', `${step * 100}%`);
      touch.neighbor = neighbor;
      touch.step = step;
    }
    touch.offset = Math.max(-100, Math.min(100, 100 * dx / touch.width));
    track.style.setProperty('--cover-drag', `${touch.offset}%`);
  });
  function finishTouch(event) {
    if (!touch || touch.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    const switched = event.type === 'pointerup' && Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(event.clientY - touch.y);
    const {neighbor, offset, step} = touch;
    suppressTouchClick = Boolean(touch.neighbor) || switched;
    touch.neighbor?.classList.remove('is-neighbor');
    touch.neighbor?.style.removeProperty('--cover-side');
    track.classList.remove('is-dragging');
    track.style.removeProperty('--cover-drag');
    touch = null;
    if (switched) {
      const releaseStep = dx < 0 ? 1 : -1;
      move(releaseStep, step === releaseStep ? offset : undefined);
    } else if (neighbor && !reduced.matches) {
      settle(slides[index], [{transform:translate(offset)}, {transform:translate(0)}], 260);
      settle(neighbor, [{opacity:1,transform:translate(step*100+offset)}, {opacity:1,transform:translate(step*100)}], 260);
    }
  }
  track.addEventListener('pointerup', finishTouch);
  track.addEventListener('pointercancel', finishTouch);
  track.addEventListener('lostpointercapture', event => {
    if (event.target === track) finishTouch(event);
  });
  track.addEventListener('click', event => {
    if (suppressTouchClick && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
    suppressTouchClick = false;
  }, true);
  setInterval(() => {
    const {top, bottom} = gallery.getBoundingClientRect();
    const focusInGallery = gallery.matches(':focus-within') && !(playRequested && document.activeElement === pause);
    const pointerOverGallery = hover.matches && gallery.matches(':hover') && !(playRequested && pause.matches(':hover'));
    if (!paused && !touch && !document.hidden && top < innerHeight && bottom > 0 &&
        !document.querySelector('dialog[open]') &&
        !focusInGallery && !pointerOverGallery) move(1);
  }, 6500);
}

function etaLabel(pt){
  if(!pt?.prep||!pt.accepting)return '';
  return '<small class="prep-time">'+pickupText('Preparación aprox. ','Prep about ','Приготовление около ')+Number(pt.prep)+pickupText(' min',' min',' мин')+'</small>';
}
function dailyCard(config,poster) {
  const featured=config.dishes.find(d=>d.id===config.special?.id&&d.stock!==0);
  const combo=!featured&&config.dishes.find(d=>d.stock!==0&&/(?:combo|комбо)/i.test(d.name+' '+d.id));
  const choice=featured||combo;
  if(!choice)return '';
  const saving=featured&&!featured.closingPercent?config.special.original:choice.original;
  const percent=saving>choice.price?Math.round(100*(1-choice.price/saving)):0;
  return choice ? `<section class="daily-offer plate-promo${poster?' comic-special':''}" aria-labelledby="daily-title">
      ${choice.photo?image(choice.photo,'','promo-photo'):''}
      <div><h2 id="daily-title">${combo?pickupText('Combo','Combo','Комбо'):gt('Especial del día')}</h2>
      <p><span>${escape(choice.name)}</span> ${percent?`<del>${money(saving)}</del>`:''} <b>${money(choice.price)}</b> ${percent?`<small>−${percent}%</small>`:''}</p></div>
      <div class="promo-actions">
        <button class="promo-details" type="button" data-nutrition="${escape(choice.id)}" aria-haspopup="dialog">${gt('Ver detalles')}</button>
        ${config.point?.previewOnly||draftMode||config.preview||config.syncNotice||config.point&&!config.point.accepting?'':`<button class="promo-add" type="button" data-standard="${escape(choice.id)}" aria-label="${escape(gt('Agregar al carrito: {name}',{name:choice.name}))}">${cartButtonText()}</button>`}
      </div>
    </section>` : '';
}
function storeNavigation(config) {
  const view = path => guestLanguage.link(path + (config.preview ? '?preview=1' : ''));
  const glyph = id => `<svg class="store-icon icon-${id}" aria-hidden="true" focusable="false" viewBox="0 0 44 40"><use href="./storefront-icons.svg?v=fts77#${id}"/></svg>`;
  const options = Object.entries(guestLanguage.names).map(([key,label]) =>
    `<option value="${key}" ${key===guestLanguage.code?'selected':''}>${label}</option>`).join('');
  return `<nav class="store-actions" aria-label="${gt('Sitio')}">
    <a href="#menu-items">${glyph('taco')}<span>${gt('Menú')}</span></a>
    <a href="./menu-a4.pdf?v=24" title="${gt('Menú en PDF')}">${glyph('pdf')}<span>PDF</span></a>
    <a class="tv-link" href="${view('./tv.html')}" title="${gt('Menú para TV')}">${glyph('tv')}<span>TV</span></a>
    <a class="guest-chat-link" href="${guestLanguage.link('./messenger/index.html?v=fts87')}" title="${gt('Chats')}">
      ${glyph('truck')}<span>${pickupText('Chat','Chat','Чат')}</span>
    </a>
    <button id="theme-toggle" class="theme-toggle" type="button" aria-pressed="false" aria-label="${gt('Tema oscuro')}">
      ${glyph('sun')}${glyph('moon')}<span>${pickupText('Tema','Theme','Тема')}</span>
    </button>
    <label class="guest-language" title="${gt('Idioma')}">${glyph('world')}
      <span class="guest-language-short" aria-hidden="true">${guestLanguage.code.toUpperCase()}</span>
      <select id="guest-language" aria-label="${gt('Idioma')}">${options}</select>
    </label>
  </nav>`;
}

function storefront(config, compact = false) {
  const title = escape(config.name);
  const categories = [...new Set(config.dishes.map(categoryOf))];
  const categoryTitle=c=>{
    if(!config.listing)return gt(categoryNames[c]||'Otros');
    const key=c.slice(6);
    if(guestDishes.isCosta(config))return escape(guestDishes.costaCategory(key));
    if(config.point?.sample&&Object.hasOwn(categoryNames,key))return gt(categoryNames[key]);
    return escape(key||gt('Menú'));
  };

  const isJefe=config.point?.sample&&config.point.number==='07';
  const jefeHeader=isJefe||(!config.listing&&config.name==='El Jefe Tacos');
  const poster=!config.point?.previewOnly&&!compact&&(config.point?.sample||jefeHeader);
  const front=isJefe&&!config.locationPhotos?.length?{...config,hero:'./assets/visit/el-jefe-night.jpg',heroGallery:['./assets/visit/el-jefe-window.jpg','./assets/visit/el-jefe-artwork.jpg']}:config;
  const slogan=guestDishes.isCosta(config)?pickupText('¡A la parrilla!','Fresh off the grill.','Прямо с гриля!'):gt('Tacos para el antojo.');
  const mainId = compact ? 'preview-items' : 'menu-items';
  return `<article class="store theme-${config.theme} ${compact ? 'compact' : ''}">
    <div class="store-top${jefeHeader&&!compact?' jefe-header':''}">${compact ? '' : `<div class="store-top-radio"><div class="guest-radio-tools"><div class="guest-radio-controls" role="group" aria-label="${gt('Radio')}"><button class="guest-radio-step" type="button" id="guest-radio-prev" aria-label="${gt('Estación anterior')}"><span aria-hidden="true">⏮</span></button><button class="guest-radio" type="button" id="guest-radio" aria-pressed="false"><span class="guest-radio-icon" aria-hidden="true"></span> ${gt('Radio')}</button><button class="guest-radio-step" type="button" id="guest-radio-next" aria-label="${gt('Siguiente estación')}"><span aria-hidden="true">⏭</span></button></div><span id="guest-radio-name" class="guest-radio-name" aria-live="polite"></span><p id="guest-radio-status" class="guest-radio-status" role="status" hidden></p></div><audio id="guest-radio-stream" preload="none"></audio></div>`}<a href="#inicio" class="store-wordmark">${config.logo ? image(config.logo, '', 'tenant-logo') : ''}<span class="tenant-name">${title}</span></a>${compact ? `<span>${gt('Vista previa')}</span>` : storeNavigation(config)}</div>
    <div class="store-hero${poster?' comic-cover':''}"><div class="store-copy">
      <div class="guest-local">
        <div class="guest-local-line">
          <span class="guest-city"><span class="us-flag" aria-hidden="true">🇺🇸</span><strong>${escape(config.city?.trim() || gt(localContext.station(config.weatherStation)[0]))}</strong></span>
          <time aria-label="${gt('Hora local')}"></time>
          <span class="local-weather" role="status"></span>
        </div>
      </div>
      <p class="holiday-label" hidden></p><h${compact ? '3' : '1'}>${poster?escape(slogan):config.listing?escape(config.truck?.cuisine||gt('El menú')):escape(gt(config.headline))}</h${compact ? '3' : '1'}>
       ${compact ? '' : `<p class="pickup-line">${config.point?.previewOnly?pickupText('Menú preliminar. Precios por confirmar. Sin pedidos.','Preview only. Prices pending confirmation. Orders closed.','Предварительное меню. Цены на согласовании, приём заказов отключён.'):poster?pickupText('Pide aquí y recoge en ventanilla.','Order here. Pick up at the window.','Закажите здесь и заберите у окна.'):config.listing?escape(config.location):gt(['Pide desde el cel y recoge en la ventanilla.','Se te antoja algo rico. Pídelo desde el cel.','Escoge lo que se te antoje y recógelo en la ventanilla.'][Number((config.day||dailySpecial.dayKey()).slice(-2))%3])}</p><a class="button gold" href="#menu-items">${gt('Ver el menú')} <span aria-hidden="true">↓</span></a>`}
    </div>${cover(front)}</div>
    ${compact||config.preview||config.point?.previewOnly||draftMode?'':'<aside id="fts-promo" hidden></aside>'}
    ${compact?'':dailyCard(config,poster)}
    ${poster?`<div class="order-strip"><span>${config.point?escape(config.point.code):title}</span><button type="button" id="hero-cart">${icon('shopping-bag')} ${gt('Mi pedido')} <b></b></button></div>`:''}
    <section class="dish-area" id="${mainId}">
      <h${compact ? '4' : '2'}>${gt('El menú')}</h${compact ? '4' : '2'}>
      ${config.dishes.some(d => d.displayNumber) ? `<p class="catalog-note">${gt(guestDishes.isCosta(config)?'Fotos y precios de muestra. Valores nutricionales aproximados.':'Fotos ilustrativas.')}</p>` : ''}
      ${compact?'':sauceNote(config)}
      ${compact?'':`<div class="fts-find">
       <div>${etaLabel(config.point)}<button type="button" id="list-mode" aria-pressed="false">${pickupText('Lista compacta','Compact list','Короткий список')}</button></div>
       <label for="dish-find">${pickupText('Busca por platillo o ingrediente','Find a dish or ingredient','Поиск по блюду или ингредиенту')}</label>
       <input id="dish-find" type="search" autocomplete="off" maxlength="80" placeholder="${pickupText('Ej. pollo, salsa','Try chicken or salsa','Например, курица или соус')}">
       <p id="dish-result" role="status" hidden></p>
       <button id="find-reset" hidden type="button">${pickupText('Ver todo','Show all','Показать все')}</button>
      </div>`}
      ${compact ? '' : `<label class="category-picker"><span>${gt('Categoría')}</span><select id="category-picker"><option value="all">${gt('Todo')}</option>${categories.map(c=>`<option value="${escape(c)}">${categoryTitle(c)}</option>`).join('')}</select></label><div class="filter-row" role="group" aria-label="${gt('Filtrar el menú')}"><button type="button" data-filter="all" aria-pressed="true">${gt('Todo')}</button>${categories.map(c=>`<button type="button" data-filter="${escape(c)}" aria-pressed="false">${categoryTitle(c)}</button>`).join('')}</div>`}
      <div class="grid menu-grid">${config.dishes.map(dish => `<article class="dish" data-category="${escape(categoryOf(dish))}">
        ${dish.displayNumber ? `<span class="dish-number">№ ${escape(dish.displayNumber)}</span>` : ''}
        ${compact ? `<div class="dish-picture">${image(dish.photo, dish.name, 'dish-photo')}</div>` : `<button type="button" class="dish-picture nutrition-trigger" data-nutrition="${escape(dish.id)}" aria-haspopup="dialog" aria-label="${escape(gt('Ver detalles de {name}',{name:dish.name}))}">${image(dish.photo, '', 'dish-photo')}<span>${gt('Ver detalles')}</span></button>`}<div class="dish-content"><div class="dish-topline">
        <h${compact ? '5' : '3'}>${escape(dish.name)}</h${compact ? '5' : '3'}><strong class="dish-price">${closingPrice(dish)}</strong></div>
        <p>${escape(dish.description)}</p><div class="dish-foot">
        ${compact ? '' : `<button ${dish.stock===0?'disabled':''} data-add="${escape(dish.id)}"  aria-label="${escape(gt('Agregar al carrito: {name}',{name:dish.name}))}">${dish.stock===0?gt('Agotado'):'＋ '+gt('Agregar al carrito')}</button>`}</div>
      </div></article>`).join('')}</div>
    </section>
    ${compact ? '' : `<section class="pickup-panel"><div><h2>${gt('En la ventanilla')}</h2><p>${escape(gt(config.location))}</p><p>${escape(gt(config.hours||''))}</p></div>
      <nav class="pickup-actions" aria-label="${gt('Sitio')}"></nav></section>`}

    <footer class="store-footer"><div class="footer-location">${config.logo ? image(config.logo,'','tenant-logo') : ''}<div><b>${title}</b><p>${escape(gt(config.location))}</p></div></div><a href="#inicio">${gt('Volver arriba')} ↑</a></footer>
  </article>`;
}

function closeOnBackdrop(event) {
  const panel = event.currentTarget;
  if (event.target !== panel) return;
  const box = panel.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) panel.close();
}

// Counter service is not a kitchen add-on. Scope this policy to these two listings.
const counterService = new Map([
  ['00000000-0000-4000-8000-000000000007', []],
  ['00000000-0000-4000-8000-000000000012', ['Pico de gallo','Chipotle mayo']]
]);
function sauceNote(config) {
  const dips=counterService.get(config.listing);
  if(!dips)return '';
  const text=({es:'Salsas gratis en la barra. Sírvete al recoger tu pedido.',en:'Free sauces at pickup. Help yourself at the counter.',ru:'Соусы бесплатно. Возьмите их у окна выдачи.',zh:'取餐时可免费自取酱料。',ko:'픽업 시 소스는 무료로 직접 가져가세요.'})[guestLanguage.code];
  const flavors=dips.length?pickupText('Pico de gallo y mayo de chipotle','Pico de gallo and chipotle mayo','Пико-де-гайо и майонез чипотле'):'';
  return `<div class="sauce-note"><span>${text||'Free sauces at pickup.'}</span>${flavors?`<small>${flavors}</small>`:''}</div>`;
}
const hasCounterSauces=dish=>!['bebidas','drinks','beverages','drink'].includes(String(dish.category).toLowerCase());

async function menu() {
  const config = await api('menu');
  config.dishes = config.dishes.map(dish=>({...guestDishes(dish),originalIngredients:dish.ingredients||[],allowedOmissions:config.listing?(dish.removable||[]):dish.category==="bebidas"?[]:(dish.ingredients||[])}));
  const selfServe=counterService.get(config.listing)||[];
  for(const dish of config.dishes){
    if(selfServe.length && dish.extras) dish.extras=dish.extras.filter(extra=>!selfServe.includes(extra.name));
  }
  if(window.menuHead)window.menuHead.update(config.name,config.dishes.find(d=>d.photo)?.photo);
  else document.title=config.name+' | '+gt('Menú');
  const notice = gt(config.preview ? 'Vista previa del editor · Cambios de este navegador' : (config.syncNotice || ''));
  app.innerHTML = (notice ? `<p class="demo-message" role="status">${escape(notice)}</p>` : '') + storefront(config) + `<div class="fixed-cart"><button id="cart-open" type="button" aria-haspopup="dialog"><img class="pickup-icon" alt="" src="./assets/pickup/bag.jpg"> <span>${gt('Mi pedido')}</span><b id="count">0</b><strong id="cart-value">$0.00</strong></button></div>
    <div id="menu-feedback" class="screen-reader-only" role="status"></div>
    <dialog id="nutrition" class="nutrition-panel" aria-labelledby="nutrition-title">
      <form method="dialog" class="dialog-dismiss"><button autofocus aria-label="${gt('Cerrar')}"><span aria-hidden="true">×</span></button></form>
      <div id="nutrition-detail"></div>
      <div class="nutrition-actions">
        <form method="dialog" class="nutrition-return"><button>${gt('Volver al menú')}</button></form>
        <button type="button" id="nutrition-add" class="nutrition-add">${gt('Agregar al carrito')}</button>
      </div>
    </dialog>
    <dialog id="cart" class="cart" aria-labelledby="cart-title"><div class="cart-head"><button class="plain" id="close-cart" type="button" aria-label="${gt('Cerrar')}"><span aria-hidden="true">×</span></button><h2 id="cart-title">${gt('Tu pedido')}</h2></div>
    <div id="cart-content"></div><p id="cart-status" role="status"></p><button id="reload-menu" class="secondary" hidden>${gt('Actualizar menú')}</button></dialog>`;
  const details = document.querySelector('#nutrition');
  const detailsContent = details.querySelector('#nutrition-detail');
  const detailsAdd = details.querySelector('#nutrition-add');
  details.addEventListener('click', closeOnBackdrop);
  setupTheme(config.theme);
  setupCover();
  window.mountPromotions?.(app.querySelector('#fts-promo'), config.listing || '00000000-0000-4000-8000-000000000007');
  if(config.listing){

    app.querySelector('.store').classList.add('point-store');
    if(config.truck)app.querySelector('.store').classList.add('branded-truck');
    if(!config.hero&&!config.locationPhotos?.length&&!config.dishes.some(d=>d.photo))app.querySelector('.store-hero').classList.add('text-only');
  }
  menuIdentity(app.querySelector('.store'),config);
  mountGuestLocal(config);
  if(!draftMode)mountPickup(config);
  setupGuestRadio(app);
  if(config.locationPhotos?.length){
    const gallery=document.createElement('div');gallery.className='location-photos';
    for(const src of config.locationPhotos){const img=new Image();img.loading='lazy';img.src=src;img.alt=gt('Ubicación de la ventanilla');gallery.append(img)}
    app.querySelector('.footer-location').after(gallery);
  }
  const guestLink=document.createElement('a');
  guestLink.className='guest-entry';
  const signIn=new URL('./directory.html',location.href);
  signIn.searchParams.set('entry','1');signIn.searchParams.set('entryRole','guest');
  signIn.searchParams.set('lang',guestLanguage.code);
  if(config.listing)signIn.searchParams.set('listing',config.listing);
  guestLink.href=signIn.href;
  guestLink.textContent=({ru:'Профиль гостя',en:'Guest profile',es:'Perfil de cliente'})[guestLanguage.code]||'Perfil de cliente';
  app.querySelector('.store-footer').append(guestLink);
  setupRestaurantTools(app,config);
  for (const link of app.querySelectorAll('a[href*="menu-a4.pdf"]')) {
    link.href = guestLanguage.link('./print-live.html' + (config.preview ? '?preview=1' : ''));
  }
  if(!draftMode)setupGuestViews(app);
  else {
    for(const a of app.querySelectorAll('a:not([href^="#"])')){
      a.removeAttribute('href');a.setAttribute('aria-disabled','true');
    }
    app.querySelector('#guest-language').disabled=true;
    app.querySelector('.fixed-cart').hidden=true;
    app.querySelector('.fixed-cart').style.display='none';
    for(const btn of app.querySelectorAll('[data-add],#nutrition-add,#hero-cart'))btn.disabled=true;
  }
  const selections = {};
  const cartKey = config.listing?'taco-cart:'+config.listing:config.preview ? 'taco-preview-cart-v1' : 'taco-guest-cart-v1';
  const selectionKey=(id,omit=[],addOns=[],heat='')=>JSON.stringify([id,[...omit].sort(),[...addOns].sort(),heat]);
  let savedFilter='all', menuChanged=false, resumeView=null;
  try {
    const saved=draftMode?{}:JSON.parse(sessionStorage.getItem('fts3:'+ cartKey)||'{}');
    if(saved.view?.lang===guestLanguage.code && saved.view.expires>Date.now())resumeView=saved.view;
    savedFilter=saved.filter||'all';
    const entries=saved.selections?Object.values(saved.selections):Object.entries(saved.quantities||{}).map(([id,qty])=>({id,qty,omit:[]}));
    menuChanged=Boolean(saved.revision&&saved.revision!==config.revision&&entries.length);
    for(const entry of entries){
      const dish=config.dishes.find(dish=>dish.id===entry.id);
      if(!dish||entry.qty>dish.stock){menuChanged=true;continue}
      if(!Number.isInteger(entry.qty)||entry.qty<1||entry.qty>20||!Array.isArray(entry.omit))continue;
      if(new Set(entry.omit).size!==entry.omit.length||entry.omit.some(value=>!dish.allowedOmissions.includes(value))){
        menuChanged=true;
        continue;
      }
      let {addOns=[],heat=''}=entry;
      if(Array.isArray(addOns)&&addOns.some(name=>selfServe.includes(name))){
        addOns=addOns.filter(name=>!selfServe.includes(name));
        menuChanged=true;
      }
      if(!Array.isArray(addOns)||new Set(addOns).size!==addOns.length||
         addOns.some(name=>!dish.extras?.some(e=>e.name===name)||entry.omit.some(s=>s.normalize().toLowerCase()===name.normalize().toLowerCase()))||
         !(heat===''||dish.allowHeat&&['none','medium','hot'].includes(heat))){menuChanged=true;continue}
      const key=selectionKey(entry.id,entry.omit,addOns,heat);
      const qty=(selections[key]?.qty||0)+entry.qty;
      if(qty>dish.stock||qty>20){menuChanged=true;continue}
      selections[key]={id:entry.id,qty,omit:entry.omit,addOns,heat};
    }
  }catch{}
  const languageSelect=app.querySelector('#guest-language');
  let request = !menuChanged && /^[0-9a-f]{32}$/.test(resumeView?.retryKey) ? resumeView.retryKey : null;
  let busy = false, refreshAvailable=()=>{};
  const newRequest = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('');
  const dialog = document.querySelector('#cart');
  dialog.addEventListener('click',closeOnBackdrop);
  const cart = document.querySelector('#cart-content');
  const status = document.querySelector('#cart-status');
  const count = document.querySelector('#count');
  const cartValue = document.querySelector('#cart-value');
  const cartButton = document.querySelector('#cart-open');
  const heroCart=document.getElementById('hero-cart');
  if(heroCart)heroCart.onclick=()=>cartButton.click();
  const feedback = document.querySelector('#menu-feedback');
  const reload = document.querySelector('#reload-menu');
  if(menuChanged)status.textContent=gt('El menú cambió. Revisa los platillos y precios de tu pedido.');
  if(config.syncNotice)reload.hidden=false;
  const getLines=()=>Object.entries(selections).map(([key,line])=>{
    const dish=config.dishes.find(d=>d.id===line.id);
    return {...dish,...line,key,price:unitCost(dish,line.addOns)};
  });
  const omissionText=line=>line.omit.map(value=>{
    const dish=config.dishes.find(d=>d.id===line.id);
    return dish.ingredients[dish.originalIngredients.indexOf(value)];
  }).join(', ');
  const omissionMarkup=line=>line.omit.length?`<small class="order-omissions">${escape(gt('Sin: {ingredients}',{ingredients:omissionText(line)}))}</small>`:'';

  const showContacts=draftMode?null:orderContactPanel(app,config,getLines,omissionText,()=>saveCart(),()=>busy||switchingLanguage);
  let contactRead=0;
  function updateContacts(source){
    const read=++contactRead;
    const apply=contacts=>{
      if(read!==contactRead||source.listing!==config.listing||!cart.isConnected)return;
      if(JSON.stringify(contacts)===JSON.stringify(config.contacts))return;
      config.contacts=contacts;
      app.querySelector('#order-handoff')?.close();
      showContacts?.(cart,!!getLines().length,!!cart.querySelector('.cart-line ~ [role=alert]'));
    };
    // Late or out-of-order replies must not reset an open cart or replace newer contact details.
    if(source.contactRequest)source.contactRequest.then(apply);
    else apply(source.contacts);
  }
  function saveCart(view){
    if(draftMode)return;
    try{
      if(config.listing){
        if(Object.keys(selections).length)sessionStorage.setItem('fts3:'+ 'active-cart',config.listing);
        else if(sessionStorage.getItem('fts3:'+ 'active-cart')===config.listing)sessionStorage.removeItem('fts3:'+ 'active-cart');
      }
      sessionStorage.setItem('fts3:'+ cartKey,JSON.stringify({revision:config.revision,filter:savedFilter,selections,view}));
      return true;
    }catch{return false}
  }
  const categoryPicker=app.querySelector('#category-picker');
  const find=app.querySelector('#dish-find'),hits=app.querySelector('#dish-result'),reset=app.querySelector('#find-reset');
  const mode=app.querySelector('#list-mode'),cards=app.querySelector('.menu-grid');
  function layout(dense){
   cards.classList.toggle('quick-list',dense);mode.setAttribute('aria-pressed',String(dense));
   try{localStorage.setItem('fts3:'+ 'fts-list-mode',dense?'1':'0')}catch{}
  }
  try{layout(localStorage.getItem('fts3:'+ 'fts-list-mode')==='1')}catch{}
  mode.onclick=()=>layout(!cards.classList.contains('quick-list'));
  const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
  const words=config.dishes.map(d=>fold([d.name,d.description,d.displayNumber,...(d.ingredients||[]),...(d.removable||[]),...(d.removable||[]).map(guestDishes.ingredient),...(d.extras||[]).map(e=>e.name)].join(' ')));
  find.oninput=()=>filterMenu(savedFilter);
  reset.onclick=()=>{find.value='';filterMenu('all');find.focus()};
  categoryPicker.addEventListener('change',()=>chooseCategory(categoryPicker.value));
  const strip=app.querySelector('.filter-row');
  let switchingLanguage=false;
  // Keep the language control out of the horizontal category scroller.
  if(!draftMode){
    const lane=document.createElement('div');
    lane.className='category-lane';
    strip.before(lane);lane.append(strip);
    for(const [id,parent] of [['menu',lane],['nutrition',details.querySelector('.dialog-dismiss')],['cart',dialog.querySelector('.cart-head')]]){
      const label=languageSelect.closest('label').cloneNode(true);
      label.className='quick-language';
      // Secondary selectors have their own compact globe and language badge.
      const globe=document.createElement('span');
      globe.className='language-globe';
      globe.setAttribute('aria-hidden','true');
      label.querySelector('.store-icon').replaceWith(globe);
      const select=label.querySelector('select');
      select.id=id+'-language';
      select.addEventListener('change',switchLanguage);
      parent.append(label);
    }
    languageSelect.addEventListener('change',switchLanguage);
    // A cached page could still contain a cart that has since been ordered.
    window.addEventListener('pageshow',e=>{if(e.persisted&&switchingLanguage)location.reload()});
  }
  function lockLanguage(locked){
    for(const select of app.querySelectorAll('#guest-language,.quick-language select'))select.disabled=locked;
  }
  function switchLanguage(event){
    const select=event.currentTarget,lang=select.value;
    select.value=guestLanguage.code;
    if(lang===guestLanguage.code||busy||switchingLanguage||!Object.hasOwn(guestLanguage.names,lang))return;
    if(app.querySelector('#guest-radio[aria-pressed=true]')){
      if(!confirm(pickupText('Al cambiar de idioma se detendrá la radio. ¿Continuar?','Changing languages will stop the radio. Continue?','При смене языка радио остановится. Продолжить?')))return;
    }
    if(app.querySelector('.order-review [aria-pressed=true]')||[...app.querySelectorAll('.order-review textarea')].some(el=>el.value)){
      alert(pickupText('Termina tu reseña antes de cambiar el idioma.','Finish your review before changing languages.','Сначала закончите отзыв.'));
      return;
    }
    const anchor=[...cards.querySelectorAll('.dish:not([hidden])')].find(el=>el.getBoundingClientRect().bottom>strip.offsetHeight);
    const view={lang,expires:Date.now()+60000,search:find.value,y:scrollY,cart:dialog.open,cartTop:dialog.scrollTop,retryKey:request};
    if(anchor&&strip.getBoundingClientRect().top<=1){
      view.anchor=anchor.querySelector('[data-nutrition]').dataset.nutrition;
      view.top=anchor.getBoundingClientRect().top;
    }
    if(details.open){
      view.dish=detailsAdd.dataset.dish;
      view.detailTop=detailsContent.scrollTop;
      view.omit=[...detailsContent.querySelectorAll('[data-omit]:checked')].map(el=>el.value);
      view.extras=chosenExtras();
      view.heat=detailsContent.querySelector('[name=dish-heat]:checked')?.value;
    }
    if(!saveCart(view)){
      alert(pickupText('No se guardaron los cambios. Inténtalo de nuevo.','Could not save your changes. Try again.','Не удалось сохранить изменения. Попробуйте ещё раз.'));
      return;
    }
    switchingLanguage=true;lockLanguage(true);
    guestLanguage.use(lang);
  }
  function chooseCategory(category){
    // Filter in place. If the bar is pinned, start at the first new result.
    const pinned=strip.getBoundingClientRect().top<=1;
    filterMenu(category);
    if(pinned){
      const target=hits.hidden?cards:hits;
      window.scrollBy({top:target.getBoundingClientRect().top-(hits.hidden?strip.offsetHeight+12:8),behavior:'instant'});
    }
  }
  function filterMenu(category){
    const filters=[...app.querySelectorAll('[data-filter]')];
    savedFilter=filters.some(filter=>filter.dataset.filter===category)?category:'all';
    categoryPicker.value=savedFilter;
    filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter.dataset.filter===savedFilter)));
    const active=filters.find(el=>el.getAttribute('aria-pressed')==='true');
    if(active && strip.clientWidth){
      const gap=active.getBoundingClientRect().left-strip.getBoundingClientRect().left;
      if(gap<0||gap+active.offsetWidth>strip.clientWidth)
        strip.scrollLeft+=gap-(strip.clientWidth-active.offsetWidth)/2;
    }
    const tokens=fold(find.value).trim().split(/\s+/).filter(Boolean);
    let count=0;
    cards.querySelectorAll('[data-category]').forEach((el,i)=>{
      el.hidden=savedFilter!=='all'&&el.dataset.category!==savedFilter||tokens.some(word=>!words[i].includes(word));
      if(!el.hidden)count++;
    });
    hits.hidden=!tokens.length&&count>0;reset.hidden=hits.hidden;
    hits.textContent=count?pickupText('Resultados: ','Matches: ','Найдено: ')+count:pickupText('No hay coincidencias.','No matches.','Ничего не найдено.');
    saveCart();
  }
  function render() {
    saveCart();
    const itemCount = Object.values(selections).reduce((sum,line)=>sum+line.qty,0);
    count.textContent = itemCount;
    count.toggleAttribute('data-empty', itemCount===0);
    const lines = getLines();
    const total = lines.reduce((sum,d) => sum + d.price * d.qty, 0);
    const quantities=new Map();
    for(const d of lines)quantities.set(d.id,(quantities.get(d.id)||0)+d.qty);
    const excess=config.dishes.filter(d=>quantities.get(d.id)>d.stock);
    cartValue.textContent = money(total);
    window.v3Bag?.(itemCount,total);
    if(heroCart)heroCart.querySelector('b').textContent=itemCount?itemCount+' · '+money(total):'';
    // A stock or pickup-time update can arrive while the guest is typing.
    // Leave the focused textarea attached so WebKit keeps its keyboard and selection.
    const editing=lines.length&&dialog.open&&cart.querySelector('.v3request textarea:focus');
    const target=editing?document.createElement('div'):cart;
    target.innerHTML = lines.length ? `<div class="cart-pickup"><b>${gt('Recoge en la ventanilla')}</b>
      <p>${config.point?.number?'#'+escape(config.point.number)+' · '+escape(config.name)+' · ':''}${escape(gt(config.location))}</p>${config.hours ? `<small>${escape(gt(config.hours||''))}</small>` : ''}</div>` +
      lines.map(d => `<div class="cart-line"><div><b>${d.displayNumber ? '№ '+escape(d.displayNumber)+' · ' : ''}${escape(d.name)}</b>${omissionMarkup(d)}${addOnMarkup(d)}${cartNutrition(d)}<br>${money(d.price * d.qty)}</div>
      <div class="quant"><button data-qty="${escape(d.key)}" data-delta="-1" aria-label="${escape(gt('Quitar una porción de {name}',{name:d.name}))}">−</button>
      <span>${d.qty}</span><button data-qty="${escape(d.key)}" data-delta="1" aria-label="${escape(gt('Agregar una porción de {name}',{name:d.name}))}">+</button></div></div>`).join('') +
      `
      ${lines.some(hasCounterSauces)?sauceNote(config):''}
      <p class="cart-total"><b>${paidPickup(config.point)?pickupText('Total','Total','Итого'):gt('Total de muestra')}</b><b>${money(total)}</b></p>
      ${etaLabel(config.point)}
      ${config.listing?cashInstructions(config.point,total):''}
      ${excess.map(d=>`<p role="alert"><b>${escape(d.name)}</b> · ${d.stock?pickupText('Quedan','Left','Осталось')+' '+d.stock:gt('Agotado')}</p>`).join('')}
      <button id="send-order" ${excess.length||config.syncNotice||config.point&&!config.point.accepting ? 'disabled' : ''}>${config.point&&!config.point.accepting?pickupText('Sin pedidos','Orders closed','Прием закрыт'):paidPickup(config.point)?orderButton(config.point,total):gt('Mandar pedido de prueba')}</button>` : `<p>${gt('Agrega algo del menú y aquí aparecerá tu pedido.')}</p>`;
    const expiredTime=window.v3Checkout?.(target,lines.length,render);
    if(editing){
      const current=editing.closest('.v3request'),next=target.querySelector('.v3request');
      if(next&&current.parentNode===cart){
        const scroll=dialog.scrollTop;
        // Refresh siblings on either side, including the expired-slot warning.
        const refreshAround=(keep,replacement)=>{
          while(keep.previousSibling)keep.previousSibling.remove();
          while(keep.nextSibling)keep.nextSibling.remove();
          while(replacement.previousSibling)keep.parentNode.prepend(replacement.previousSibling);
          while(replacement.nextSibling)keep.parentNode.append(replacement.nextSibling);
        };
        refreshAround(current,next);
        refreshAround(editing.closest('label'),next.querySelector('textarea').closest('label'));
        current.onchange=next.onchange;
        dialog.scrollTop=scroll;
      }else cart.replaceChildren(...target.childNodes);
    }
    showContacts?.(cart,!!lines.length,!!excess.length||expiredTime);
  }
  function change(id, delta, omit=[], addOns=[], heat='') {
    if(busy)return;
    const key=selectionKey(id,omit,addOns,heat);
    const quantity=Math.max(0,Math.min(20,(selections[key]?.qty||0)+delta));
    const other=Object.values(selections).filter(line=>line.id===id&&selectionKey(id,line.omit,line.addOns,line.heat)!==key).reduce((sum,line)=>sum+line.qty,0);
    if(quantity+other>20||(delta>0&&quantity===selections[key]?.qty)){
      feedback.textContent=pickupText('Máximo 20 por platillo.','Up to 20 per dish.','До 20 порций одного блюда.');return false;
    }
    if(delta>0&&quantity+other>config.dishes.find(d=>d.id===id)?.stock){feedback.textContent=gt('Agotado');return}
    if(quantity)selections[key]={id,qty:quantity,omit:[...omit],addOns:[...addOns].sort(),heat};
    else delete selections[key];
    request = null;
    status.textContent = '';
    render();
    if (delta > 0) {
      const item = config.dishes.find(dish => dish.id === id);
      feedback.textContent = gt('{name}: {qty} en tu pedido.',{name:item.name,qty:quantity});
      cartButton.classList.remove('bump');
      requestAnimationFrame(() => cartButton.classList.add('bump'));
    }
    return true;
  }
  const chosenExtras=()=>[...detailsContent.querySelectorAll('[data-extra]:checked')].map(el=>el.value);
  detailsAdd.addEventListener('click', () => {
    if (busy || switchingLanguage || !details.open) return;
    const omit=[...detailsContent.querySelectorAll('[data-omit]:checked')].map(input=>input.value);
    details.close();
    change(detailsAdd.dataset.dish,1,omit,chosenExtras(),detailsContent.querySelector('[name=dish-heat]:checked')?.value||'');
  });
  app.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button||switchingLanguage) return;
    let dishId = button.dataset.nutrition || button.dataset.coverDish;
    const quick=button.dataset.add&&!busy&&config.dishes.find(item=>item.id===button.dataset.add);
    if(quick&&(quick.allowHeat||quick.extras?.length))dishId=quick.id;
    if (dishId) {
      const dish = config.dishes.find(item => item.id === dishId);
      const info = dish.nutrition;
      const drink = categoryOf(dish) === 'bebidas'||dish.category==='Bebidas';
      const ingredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
      const choices=dish.allowedOmissions.map(value=>({value,label:ingredients[dish.originalIngredients.indexOf(value)]??value}));
      const portion = info ? escape(config.listing&&!config.point?.sample?info.portion:guestDishes.portion(info.portion))
        .replace(/\([^()]+\)$/, weight => `<span class="portion-weight">${weight}</span>`) : '';
      detailsContent.innerHTML = `<h2 id="nutrition-title">${escape(dish.name)}</h2>
        ${!ingredients.length&&(drink||config.listing) ? '' : `<h3>${gt('Ingredientes')}</h3><p class="ingredients">${ingredients.length ? ingredients.map(label=>`<span class="recipe-ingredient">${escape(label)}</span>`).join(' · ') : gt('Ingredientes por confirmar.')}</p>`}
        ${config.listing&&dish.description&&!ingredients.length?`<p class="recipe-description">${escape(dish.description)}</p>`:''}
        ${choices.length?`<fieldset class="ingredient-options"><legend>${gt('¿Lo quieres sin algo?')}</legend><p>${gt('Marca lo que quieres quitar.')}</p>${choices.map(({label,value})=>`<label><input type="checkbox" data-omit value="${escape(value)}"> ${escape(label)}</label>`).join('')}</fieldset>`:''}
        ${!config.listing && drink && !info && dish.description ? `<p class="ingredients">${escape(dish.description)}</p>` : ''}
        ${info ? '<div class="live-facts" aria-live="polite" aria-atomic="true"></div><p class="nutrition-note"></p>' : ''}`;
      const options=detailsContent.querySelector('.ingredient-options');
      const panel=detailsContent.querySelector('.live-facts');
      const recalculate=()=>{
        const omit=options?[...options.querySelectorAll('[data-omit]:checked')].map(el=>el.value):[];
        detailsContent.querySelectorAll('.recipe-ingredient').forEach((el,i)=>el.classList.toggle('removed',omit.includes(dish.originalIngredients[i])));
        for(const extra of detailsContent.querySelectorAll('[data-extra]')){
          extra.disabled=omit.some(s=>s.normalize().toLowerCase()===extra.value.normalize().toLowerCase());
          if(extra.disabled)extra.checked=false;
        }
        const addOns=chosenExtras();
        if(panel){
          showFacts(panel,dish,omit,portion,!config.listing||config.point?.sample);
          if(addOns.length)panel.nextElementSibling.textContent=' '+extrasNutrition()+' '+panel.nextElementSibling.textContent;
        }
        if((dish.extras?.length||dish.allowHeat)&&dish.stock){
          const price=money(unitCost(dish,addOns));
          detailsAdd.textContent=gt('Agregar al carrito')+' · '+price;
          detailsAdd.setAttribute('aria-label',gt('Agregar al carrito: {name}',{name:dish.name})+' · '+price);
        }
      };
      if(options)detailsContent.append(options);
      detailsContent.insertAdjacentHTML('beforeend',(hasCounterSauces(dish)?sauceNote(config):'')+optionsMarkup(dish));
      detailsContent.onchange=recalculate;
      detailsContent.scrollTop=0;
      detailsAdd.dataset.dish = dish.id;
      detailsAdd.disabled=draftMode||dish.stock===0;
      detailsAdd.textContent=gt(dish.stock===0?'Agotado':'Agregar al carrito');
      detailsAdd.setAttribute('aria-label', gt('Agregar al carrito: {name}', {name:dish.name}));
      recalculate();window.v3Facts?.(detailsContent,dish);details.showModal();detailsContent.scrollTop=0;
      return;
    }
    if (button.dataset.filter) {
      chooseCategory(button.dataset.filter);
    }
    if ((button.dataset.add || button.dataset.standard) && !busy && !draftMode) {
      // The special has a dedicated one-tap path. No extras or previous edits carry over.
      if(button.dataset.standard&&(config.syncNotice||config.point&&!config.point.accepting))return;
      const dish=config.dishes.find(row=>row.id===(button.dataset.standard||button.dataset.add));
      if(!dish||!change(dish.id,1))return;
      button.classList.add('added');
      button.innerHTML = `<span aria-hidden="true">✓</span> ${gt('Agregado')}`;
      if (button.resetLabel) clearTimeout(button.resetLabel);
      button.resetLabel = setTimeout(() => {
        button.classList.remove('added');
        button.textContent = dish.stock===0?gt('Agotado'):cartButtonText();
      }, 850);
    }
    if (button.dataset.qty && !busy) {
      const {qty,delta}=button.dataset;
      const line=selections[qty];
      if(!line)return;
      change(line.id,Number(delta),line.omit,line.addOns,line.heat);
      const controls=[...cart.querySelectorAll('[data-qty]')];
      const next=controls.find(control=>control.dataset.qty===qty&&control.dataset.delta===delta);
      (next||controls[0]||dialog.querySelector('#close-cart')).focus({preventScroll:true});
    }
    if (button.id === 'cart-open') dialog.showModal();
    if (button.id === 'reload-menu') {
      const url=new URL(location.href);
      url.searchParams.set('revisar','pedido');
      location.replace(url);
    }
    if (button.id === 'close-cart') dialog.close();
    if (button.id === 'send-order' && !busy && !draftMode) {
      busy = true;lockLanguage(true);
      button.disabled = true;
      status.textContent = gt('Mandando el pedido…');
      try {
        request ??= newRequest();
        const lines=getLines();
        const items={};
        for(const line of lines)items[line.id]=(items[line.id]||0)+line.qty;
        const preparations=lines.map(({id,qty,omit,addOns,heat})=>({id,qty,omit,...(addOns.length?{addOns}:{}),...(heat?{heat}:{})}));
        const order = await api('order', {request, revision:config.revision, items,preparations,...(paidPickup(config.point)?{payment:'cash'}:{})});
        window.v3Reset?.();
        const ordered = getLines();
        const total = ordered.reduce((sum,d)=>sum+d.price*d.qty,0);
        const receipt = ordered.map(d=>`<li><span>${d.qty} × ${escape(d.name)}${omissionMarkup(d)}${addOnMarkup(d)}</span><b>${money(d.price * d.qty)}</b></li>`).join('');
        for (const key of Object.keys(selections)) delete selections[key];
        request = null;
        render();
        cart.innerHTML = `<ol class="order-receipt" aria-label="${gt('Platillos del pedido')}">${receipt}</ol>
          <p class="cart-total"><b>${paidPickup(config.point)?pickupText('Total','Total','Итого'):gt('Total de muestra')}</b><b>${money(total)}</b></p>`;
        if(config.listing){
          status.textContent='';dialog.close();history.replaceState(null,'',location.pathname+location.search+'#tickets');showPickup(order);document.getElementById('tickets').scrollIntoView({block:'start'});
          setTimeout(refreshAvailable,0);
        }else status.textContent = gt('Pedido simulado. Folio {id}.',{id:order.id});
      } catch (error) {
        // The prior request now belongs to an accepted order, even when
        // only its kitchen note changed. Keep the new draft separate.
        if(error.code==='pickupTime'){
          // Keep quantities and notes. Never replace a requested time with ASAP.
          const late=Number(cart.querySelector('.v3request input:checked')?.value);
          config.point.pickupDelays=(config.point.pickupDelays||[0,15,30,45]).filter(v=>v<late);
          request=null;status.textContent='';render();
          cart.querySelector('.v3request')?.scrollIntoView({block:'nearest'});
          setTimeout(refreshAvailable,0);
          return;
        }
        if(error.receiptRecovered)request=null;
        status.textContent = error.message;
        reload.hidden = error.status !== 409;
        button.disabled = error.status === 409;
        if(!reload.hidden)reload.focus({preventScroll:true});
      }
      finally { busy = false;lockLanguage(false); }
    }
  });
  if(resumeView)find.value=String(resumeView.search||'').slice(0,80);
  if(!draftMode&&config.point)window.mountCompact(config);
  filterMenu(savedFilter);
  function openRequestedDish(id) {
    const target=[...app.querySelectorAll('[data-nutrition]')].find(b=>b.dataset.nutrition===id);
    if(!target)return;
    find.value='';filterMenu('all');
    target.scrollIntoView({block:'center'});
    if(!details.open)target.click();
  }
  window.addEventListener('guest-open-dish',e=>{openRequestedDish(e.detail);refreshAvailable()});
  const requestedDish=new URLSearchParams(location.search).get('dish');
  if(requestedDish&&!resumeView)openRequestedDish(requestedDish);

  render();
  if(draftMode){draftEvent('menu-shown');return}
  if(config.listing){
    updateContacts(config);
    let checking=false,expired=false;
    const countdown=()=>showClosing(config,()=>{
      expired=true;
      for(const d of config.dishes)if(d.closingPercent){d.price=d.original;delete d.closingPercent}
      config.point.accepting=false;paintPrices();
      reload.hidden=false;status.textContent=gt('El menú cambió. Revisa los platillos y precios de tu pedido.');
      if(!busy)render();
      recheck();
    });
    function paintPrices(){
      app.querySelector('.daily-offer')?.remove();
      const hero=app.querySelector('.store-hero');
      const after = app.querySelector('.closing-price') || app.querySelector('.v3tools') || hero;
      after.insertAdjacentHTML('afterend',dailyCard(config,hero.classList.contains('comic-cover')));
      if(details.open)detailsContent.onchange?.();
      app.querySelectorAll('.menu-grid .dish-price').forEach((el,i)=>{if(config.dishes[i])el.innerHTML=closingPrice(config.dishes[i])});
    }
    let clearDeal=countdown();
    async function recheck(){
      if(document.hidden||checking||busy)return;
      checking=true;
      try{
        const fresh=await readLiveMenu();
        if(busy)return;
        updateContacts(fresh);
        const slotsChanged=JSON.stringify(config.point?.pickupDelays)!==JSON.stringify(fresh.point?.pickupDelays);
        if(slotsChanged&&config.point?.accepting&&fresh.point?.accepting&&fresh.revision===config.revision){
          config.point.pickupDelays=fresh.point.pickupDelays;
          if(getLines().length)render();
        }
        const stockChanged=fresh.dishes.some((d,i)=>d.stock!==config.dishes[i]?.stock);
        const priceChanged=fresh.dishes.some((d,i)=>d.price!==config.dishes[i]?.price);
        const revisionChanged=fresh.revision!==config.revision;
        const sameMenu=fresh.revision.split(':',2).join(':')===config.revision.split(':',2).join(':');
        const specialChanged=config.special?.id!==fresh.special?.id||config.special?.price!==fresh.special?.price;
        if((expired||revisionChanged||stockChanged||priceChanged||!!config.closing!==!!fresh.closing||specialChanged)&&
           sameMenu&&
           config.dishes.length===fresh.dishes.length&&config.dishes.every((d,i)=>d.id===fresh.dishes[i].id)){
          clearDeal();expired=false;
          config.dishes.forEach((d,i)=>{
            const r=fresh.dishes[i];d.stock=r.stock;d.price=r.price;d.original=r.original;d.closingPercent=r.closingPercent;
          });
          Object.assign(config,{point:fresh.point,revision:fresh.revision,closing:fresh.closing,special:fresh.special});
          for(const btn of app.querySelectorAll('[data-add],#nutrition-add')){
            const item=config.dishes.find(d=>d.id===(btn.dataset.add||btn.dataset.dish));
            if(!item)continue;
            clearTimeout(btn.resetLabel);btn.classList.remove('added');
            btn.disabled=item.stock===0;
            btn.textContent=btn.disabled?gt('Agotado'):btn.dataset.add?cartButtonText():gt('Agregar al carrito');
            btn.setAttribute('aria-label',(btn.disabled?gt('Agotado')+' · '+item.name:gt('Agregar al carrito: {name}',{name:item.name})));
          }
          paintPrices();clearDeal=countdown();
          if(revisionChanged)request=null;
          if(getLines().length&&(priceChanged||getLines().some(l=>l.qty>l.stock)))status.textContent=gt('El menú cambió. Revisa los platillos y precios de tu pedido.');
          reload.hidden=true;render();return;
        }
        if(fresh.revision!==config.revision||fresh.point?.accepting!==config.point?.accepting||fresh.dishes.some((d,i)=>config.dishes[i]?.stock!==d.stock)){
          if(!document.querySelector('.order-review form')&&!serviceAlerts.enabled()&&![...receipts.values()].some(t=>t.state<3)&&!document.querySelector('dialog[open]')&&app.querySelector('audio')?.paused&&!getLines().length){location.reload();return}
          if(config.closing&&!fresh.closing){
            clearDeal();config.closing=null;
            for(const d of config.dishes)if(d.closingPercent){d.price=d.original;delete d.closingPercent}
            config.point.accepting=false;paintPrices();render();
          }
          if(!document.querySelector('.refresh-point')){
            const link=document.createElement('button');link.className='refresh-point';link.textContent=gt('Ver precios actualizados');link.onclick=()=>location.reload();app.prepend(link)
          }
        }
      }catch{}finally{checking=false}
    }
    refreshAvailable=recheck;
    addEventListener('pageshow',e=>{if(e.persisted)recheck()});
    document.addEventListener('visibilitychange',recheck);
    setInterval(recheck,30000);
  }
  const url = new URL(location.href);
  if(url.searchParams.get('revisar')==='pedido'){
    url.searchParams.delete('revisar');
    history.replaceState(history.state,'',url);
    dialog.showModal();
  }
  if(resumeView){
    const triggers=[...cards.querySelectorAll('[data-nutrition]')];
    const anchor=triggers.find(el=>el.dataset.nutrition===resumeView.anchor)?.closest('.dish');
    if(anchor&&!anchor.hidden)window.scrollBy({top:anchor.getBoundingClientRect().top-resumeView.top,behavior:'instant'});
    else window.scrollTo({top:resumeView.y,behavior:'instant'});
    if(resumeView.cart){
      dialog.showModal();
      dialog.scrollTop=resumeView.cartTop;
    }else if(resumeView.dish){
      triggers.find(el=>el.dataset.nutrition===resumeView.dish)?.click();
      if(details.open){
        for(const [selector,values] of [['[data-omit]',resumeView.omit],['[data-extra]',resumeView.extras],['[name=dish-heat]',[resumeView.heat]]]){
          if(Array.isArray(values))for(const input of detailsContent.querySelectorAll(selector))input.checked=values.includes(input.value);
        }
        detailsContent.onchange?.();
        detailsContent.scrollTop=resumeView.detailTop;
      }
    }
  }else if (location.hash === '#menu-items') {
    document.querySelector('#menu-items').scrollIntoView({behavior:'instant'});
  }
}

menu().catch(() => {
  const box=document.createElement('section'),message=document.createElement('p'),retry=document.createElement('button');
  box.className='menu-retry';message.setAttribute('role','alert');
  message.textContent=gt(pointId!==null?'Este menú no está disponible.':'El demo no se pudo abrir.');
  retry.type='button';retry.textContent=pickupText('Intentar de nuevo','Try again','Загрузить ещё раз');
  retry.onclick=()=>location.reload();
  box.append(message,retry);app.replaceChildren(box);
});

function cartButtonText(){
  return '+ '+pickupText('Agregar','Add to cart','В корзину');
}
