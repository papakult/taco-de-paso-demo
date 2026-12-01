function setupPrintPreview(config) {
  const links = [...document.querySelectorAll('a[href*="menu-a4.pdf"]')];
  if (!links.length) return;
  if(config.updated || config.syncNotice){
    for(const link of links)link.href='./print-live.html'+(config.preview?'?preview=1':'');
    return;
  }
  const panel = document.createElement('dialog');
  panel.className = 'print-preview';
  panel.setAttribute('aria-labelledby', 'print-preview-title');
  const pages = [];
  for (let i = 0; i < config.dishes.length; i += printPageSize) {
    const page = pages.length + 1;
    const names = config.dishes.slice(i, i + printPageSize).map(d => escape(d.name) + ', ' + money(d.price)).join('. ');
    pages.push(`<figure><img loading="lazy" width="827" height="1170" src="./assets/print/menu-${page}.jpg?v=16" alt="Página ${page}. ${names}"></figure>`);
  }
  panel.innerHTML = `<header><div><h2 id="print-preview-title">Menú en PDF</h2><small>${pages.length} páginas · A4</small></div>
    <form method="dialog"><button type="submit" autofocus><span aria-hidden="true">×</span> Cerrar</button></form></header>
    <section tabindex="0" aria-label="Páginas del menú">${pages.join('')}</section>
    <footer><form method="dialog"><button type="submit">Volver al menú</button></form>
    <a href="${escape(links[0].getAttribute('href'))}" download="${escape(config.name)} - Menu A4.pdf">Descargar PDF</a></footer>`;
  document.body.append(panel);
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      panel.showModal();
      panel.querySelector('section').scrollTop = 0;
    });
  }
  panel.addEventListener('click', closeOnBackdrop);
}

'use strict';

const app = document.querySelector('#app');
const dollars = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
const money = cents => dollars.format(cents / 100);
const icon = name => `<img class="ui-icon" src="./assets/icons/${name}.svg" alt="" aria-hidden="true">`;
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));
const image = (src, alt, className = '') => src
  ? `<img class="${className}" src="${escape(src)}" alt="${escape(alt)}"${className==='dish-photo'?' loading="lazy" decoding="async"':''}>`
  : `<div class="photo-placeholder ${className}" aria-hidden="true"></div>`;

async function api(path, data) {
  const menu = await readLiveMenu();
  if (path === 'menu') return menu;
  if (path !== 'order' || !data) throw new Error('Operación de demo inválida.');
  if (menu.syncNotice || data.revision!==menu.revision) {
    const error=new Error('El menú cambió o está sin conexión. Actualiza y revisa los precios.');
    error.status=409; throw error;
  }
  if(menu.preview) {
    const demo = await import('./owner/demo-store.js?v=7');
    return demo.savePreviewOrder(menu, data, 'demo');
  }
  const res=await fetch(ownerURL+'/api/demo-order',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,revision:menu.serverRevision}),signal:AbortSignal.timeout(12000)});
  if(!res.ok){const error=new Error((await res.json()).error||'No se pudo registrar el pedido. Vuelve a intentar.');error.status=res.status;throw error}
  return await res.json();
}

const categoryNames = {tacos:'Tacos',quesadillas:'Quesadillas',bebidas:'Bebidas',burritos:'Burritos',antojitos:'Antojitos',platos:'Platos y combos',tortas:'Tortas y cemitas',otros:'Más del menú'};
const categoryOf = dish => dish.category || ({tacos:'tacos',birria:'quesadillas',horchata:'bebidas'}[dish.id] || 'otros');
const themeKey = 'taco-guest-theme';

function guestTheme() {
  try { return localStorage.getItem(themeKey); } catch { return null; }
}

document.body.classList.toggle('menu-night', guestTheme() === 'night');

function setupTheme(defaultTheme) {
  const store = app.querySelector('.store');
  const button = app.querySelector('#theme-toggle');
  const symbol = button.querySelector('span');
  let night = (guestTheme() ?? defaultTheme) === 'night';
  function apply() {
    store.classList.toggle('theme-night', night);
    store.classList.toggle('theme-day', !night);
    document.body.classList.toggle('menu-night', night);
    button.setAttribute('aria-pressed', String(night));
    button.title = night ? 'Volver al tema claro' : 'Activar tema oscuro';
    symbol.textContent = night ? '☀' : '☾';
  }
  button.addEventListener('click', () => {
    night = !night;
    try { localStorage.setItem(themeKey, night ? 'night' : 'day'); } catch {}
    apply();
  });
  apply();
}

function cover(config) {
  const photos = [...new Set([config.hero, ...(config.heroGallery || [])].filter(Boolean))].slice(0, 10);
  if (photos.length < 2) return image(photos[0], 'Foto de portada del menú', 'hero-photo');
  return `<div class="cover-gallery" aria-label="Fotos de portada">
    <div class="cover-track" tabindex="0">${photos.map((src, i) =>
      `<img class="hero-photo${i ? '' : ' is-active'}" src="${escape(src)}" alt="Foto de portada ${i+1}" aria-hidden="${i > 0}" ${i ? 'fetchpriority="low"' : 'fetchpriority="high"'}>`).join('')}</div>
    <div class="cover-controls"><button data-cover="-1" aria-label="Foto anterior">‹</button>
      <span aria-hidden="true" class="cover-position">1 / ${photos.length}</span>
      <button data-cover="1" aria-label="Siguiente foto">›</button><button class="cover-pause" aria-label="Pausar fotos">Ⅱ</button></div>
  </div>`;
}

function setupCover() {
  const gallery = document.querySelector('.cover-gallery');
  if (!gallery) return;
  const track = gallery.querySelector('.cover-track');
  const indicator = gallery.querySelector('.cover-position');
  const pause = gallery.querySelector('.cover-pause');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const slides = [...track.children];
  const count = slides.length;
  let index = 0;
  let paused = reduced.matches;
  let touchStart;
  const move = step => {
    const next = (index + step + count) % count;
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    slides[next].classList.add('is-active');
    slides[next].setAttribute('aria-hidden', 'false');
    index = next;
    indicator.textContent = `${index+1} / ${count}`;
  };
  gallery.querySelectorAll('[data-cover]').forEach(button => button.addEventListener('click', () => move(Number(button.dataset.cover))));
  const syncPause = () => {
    pause.setAttribute('aria-label', paused ? 'Reproducir fotos' : 'Pausar fotos');
    pause.textContent = paused ? '▷' : 'Ⅱ';
  };
  syncPause();
  pause.addEventListener('click', () => { paused = !paused; syncPause(); });
  reduced.addEventListener('change', event => { paused = event.matches; syncPause(); });
  track.addEventListener('keydown', event => {
    const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
    if (!step) return;
    event.preventDefault();
    move(step);
  });
  track.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') touchStart = [event.clientX, event.clientY];
  });
  track.addEventListener('pointerup', event => {
    if (!touchStart) return;
    const [x, y] = touchStart;
    touchStart = null;
    const dx = event.clientX - x;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(event.clientY - y)) move(dx < 0 ? 1 : -1);
  });
  track.addEventListener('pointercancel', () => { touchStart = null; });
  setInterval(() => {
    const {top, bottom} = gallery.getBoundingClientRect();
    if (!paused && !touchStart && !document.hidden && top < innerHeight && bottom > 0 &&
        !gallery.matches(':hover, :focus-within')) move(1);
  }, 6500);
}

function storefront(config, compact = false) {
  const title = escape(config.name);
  const categories = [...new Set(config.dishes.map(categoryOf))];
  const mainId = compact ? 'preview-items' : 'menu-items';
  return `<article class="store theme-${config.theme} ${compact ? 'compact' : ''}">
    <div class="store-top"><a href="#inicio" class="store-wordmark">${config.logo ? image(config.logo, '', 'tenant-logo') : ''}<span class="tenant-name">${title}</span></a>${compact ? '<span>Vista previa</span>' : '<nav aria-label="Sitio"><a href="#menu-items">Menú</a><a href="./menu-a4.pdf?v=16">PDF</a><a class="tv-link" href="./tv.html">TV</a><button id="theme-toggle" class="theme-toggle" type="button" aria-pressed="false" aria-label="Tema oscuro"><span aria-hidden="true">☾</span></button></nav>'}</div>
    <div class="store-hero"><div class="store-copy">
      <p class="store-location">${escape(config.location)}</p><h${compact ? '3' : '1'}>${escape(config.headline)}</h${compact ? '3' : '1'}>
      ${compact ? '' : '<p class="pickup-line">Pide desde el cel y recoge en la ventanilla.</p><a class="button gold" href="#menu-items">Ver el menú <span aria-hidden="true">↓</span></a>'}
    </div>${cover(config)}</div>
    <section class="dish-area" id="${mainId}">
      <h${compact ? '4' : '2'}>El menú</h${compact ? '4' : '2'}>
      ${config.dishes.some(d => d.displayNumber) ? '<p class="catalog-note">Fotos ilustrativas.</p>' : ''}
      ${compact ? '' : `<div class="filter-row" aria-label="Filtrar el menú"><button type="button" data-filter="all" aria-pressed="true">Todo</button>${categories.map(c=>`<button type="button" data-filter="${c}" aria-pressed="false">${categoryNames[c]||'Otros'}</button>`).join('')}</div>`}
      <div class="grid menu-grid">${config.dishes.map(dish => `<article class="dish" data-category="${categoryOf(dish)}">
        ${compact || (categoryOf(dish)==='bebidas' && !dish.nutrition) ? `<div class="dish-picture">${image(dish.photo, dish.name, 'dish-photo')}</div>` : `<button type="button" class="dish-picture nutrition-trigger" data-nutrition="${escape(dish.id)}" aria-haspopup="dialog" aria-label="Ver detalles de ${escape(dish.name)}">${image(dish.photo, '', 'dish-photo')}<span>${categoryOf(dish)==='bebidas'?'Ver nutrición':'Ver detalles'}</span></button>`}<div class="dish-content">${dish.displayNumber ? `<small class="catalog-source">#${dish.displayNumber}</small>` : ''}<div class="dish-topline">
        <h${compact ? '5' : '3'}>${escape(dish.name)}</h${compact ? '5' : '3'}><strong class="dish-price">${money(dish.price)}</strong></div>
        <p>${escape(dish.description)}</p><div class="dish-foot">
        ${compact ? '' : `<button data-add="${escape(dish.id)}" aria-label="Agregar al carrito: ${escape(dish.name)}"><span aria-hidden="true">+</span> Agregar al carrito</button>`}</div>
      </div></article>`).join('')}</div>
    </section>
    ${compact ? '' : `<section class="pickup-panel"><div><h2>En la ventanilla</h2><p>${escape(config.location)}</p><p>${escape(config.hours)}</p></div>
      <div class="pickup-actions"><a href="./menu-a4.pdf?v=16">Menú en PDF</a><a href="./tv.html">Menú para TV</a></div></section>`}
    ${!compact && config.contactSign ? `<details class="contact-sign"><summary>Contacto de El Jefe Tacos</summary><img loading="lazy" src="${escape(config.contactSign)}" alt="Teléfono de pedidos de El Jefe Tacos en su letrero"></details>` : ''}
    <footer class="store-footer"><div class="footer-location">${config.logo ? image(config.logo,'','tenant-logo') : ''}<div><b>${title}</b><p>${escape(config.location)}</p></div></div><a href="#inicio">Volver arriba ↑</a></footer>
  </article>`;
}

function closeOnBackdrop(event) {
  const panel = event.currentTarget;
  if (event.target !== panel) return;
  const box = panel.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) panel.close();
}

async function menu() {
  const config = await api('menu');
  document.title = config.name + ' | Menú';
  const notice = config.preview ? 'Vista previa del editor · Cambios de este navegador' : config.syncNotice;
  app.innerHTML = (notice ? `<p class="demo-message" role="status">${escape(notice)}</p>` : '') + storefront(config) + `<div class="fixed-cart"><button id="cart-open">${icon('shopping-bag')} <span>Mi pedido</span><b id="count">0</b><strong id="cart-value">$0.00</strong></button></div>
    <div id="menu-feedback" class="screen-reader-only" role="status"></div>
    <dialog id="nutrition" class="nutrition-panel" aria-labelledby="nutrition-title"><form method="dialog"><button autofocus aria-label="Cerrar información nutricional"><span aria-hidden="true">×</span> Cerrar</button></form><div id="nutrition-detail"></div><form method="dialog" class="nutrition-return"><button>Volver al menú</button></form></dialog>
    <dialog id="cart" class="cart" aria-labelledby="cart-title"><div class="cart-head"><h2 id="cart-title">Tu pedido</h2><button class="plain" id="close-cart">Cerrar</button></div>
    <div id="cart-content"></div><p id="cart-status" role="status"></p><button id="reload-menu" class="secondary" hidden>Actualizar menú</button></dialog>`;
  document.querySelector('#nutrition').addEventListener('click', closeOnBackdrop);
  setupTheme(config.theme);
  setupCover();
  if(config.preview){
    for(const link of app.querySelectorAll('a[href="./tv.html"]'))link.href='./tv.html?preview=1';
  }
  const watermark=config.logo;
  if(watermark)for(const tile of app.querySelectorAll('.dish-picture')){
    const img=document.createElement('img');img.src=watermark;img.alt='';img.className='truck-watermark';tile.append(img);
  }
  if(config.locationPhotos?.length){
    const gallery=document.createElement('div');gallery.className='location-photos';
    for(const src of config.locationPhotos){const img=new Image();img.loading='lazy';img.src=src;img.alt='Ubicación de la ventanilla';gallery.append(img)}
    app.querySelector('.footer-location').after(gallery);
  }
  const ownerLink=document.createElement('a');ownerLink.href='./owner/';ownerLink.textContent='Panel del dueño';
  app.querySelector('.store-footer').append(ownerLink);
  setupPrintPreview(config);
  const quantities = {};
  let request = null;
  let busy = false;
  const newRequest = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('');
  const dialog = document.querySelector('#cart');
  const cart = document.querySelector('#cart-content');
  const status = document.querySelector('#cart-status');
  const count = document.querySelector('#count');
  const cartValue = document.querySelector('#cart-value');
  const cartButton = document.querySelector('#cart-open');
  const feedback = document.querySelector('#menu-feedback');
  const reload = document.querySelector('#reload-menu');
  const getLines = () => config.dishes.filter(d => quantities[d.id] > 0);
  function render() {
    count.textContent = Object.values(quantities).reduce((a,b)=>a+b,0);
    const lines = getLines();
    const total = lines.reduce((sum,d) => sum + d.price * quantities[d.id], 0);
    cartValue.textContent = money(total);
    cart.innerHTML = lines.length ? `<div class="cart-pickup"><b>Recoge en la ventanilla</b>
      <p>${escape(config.location)}</p>${config.hours ? `<small>${escape(config.hours)}</small>` : ''}</div>` +
      lines.map(d => `<div class="cart-line"><div><b>${d.displayNumber ? '#'+d.displayNumber+' · ' : ''}${escape(d.name)}</b><br>${money(d.price * quantities[d.id])}</div>
      <div class="quant"><button data-qty="${escape(d.id)}" data-delta="-1" aria-label="Quitar una porción de ${escape(d.name)}">−</button>
      <span>${quantities[d.id]}</span><button data-qty="${escape(d.id)}" data-delta="1" aria-label="Agregar una porción de ${escape(d.name)}">+</button></div></div>`).join('') +
      `
      <p class="cart-total"><b>Total de muestra</b><b>${money(total)}</b></p>
      <button id="send-order">Mandar pedido de prueba</button>` : '<p>Agrega algo del menú y aquí aparecerá tu pedido.</p>';
  }
  function change(id, delta) {
    if (busy) return;
    const qty = Math.max(0, Math.min(20, (quantities[id] || 0) + delta));
    if (qty) quantities[id] = qty;
    else delete quantities[id];
    request = null;
    status.textContent = '';
    render();
    if (delta > 0) {
      const item = config.dishes.find(dish => dish.id === id);
      feedback.textContent = `${item.name}: ${qty} en tu pedido.`;
      cartButton.classList.remove('bump');
      requestAnimationFrame(() => cartButton.classList.add('bump'));
    }
  }
  app.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.nutrition) {
      const dish = config.dishes.find(item => item.id === button.dataset.nutrition);
      const info = dish.nutrition;
      const drink = categoryOf(dish) === 'bebidas';
      const nutrients = drink ? [['Proteína', info.protein], ['Grasa', info.fat], ['Carbohidratos', info.carbs]] : [];
      const ingredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
      document.querySelector('#nutrition-detail').innerHTML = `<h2 id="nutrition-title">${escape(dish.name)}</h2>
        ${drink ? '' : `<h3>Ingredientes</h3>${ingredients.length ? `<ul class="ingredients">${ingredients.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : '<p>Ingredientes por confirmar.</p>'}`}
        ${info ? `<div class="energy"><span>${drink?'Calorías':'Calorías totales'}</span><strong>${escape(info.kcal)} <small>kcal</small></strong></div>
          <p class="portion">Por porción · ${escape(info.portion)}</p>` : ''}
        ${drink ? `<dl>${nutrients.map(([label, grams]) => `<div><dt>${label}</dt><dd>${escape(grams)} g</dd></div>`).join('')}</dl>` : ''}
        ${info ? '<p class="nutrition-note">Estimación de muestra. La receta y el tamaño de la porción pueden variar.</p>' : ''}`;
      document.querySelector('#nutrition').showModal();
      return;
    }
    if (button.dataset.filter) {
      app.querySelectorAll('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter===button)));
      app.querySelectorAll('[data-category]').forEach(dish => {dish.hidden = button.dataset.filter!=='all' && dish.dataset.category!==button.dataset.filter;});
    }
    if (button.dataset.add && !busy) {
      change(button.dataset.add, 1);
      button.classList.add('added');
      button.innerHTML = `<span aria-hidden="true">✓</span> Agregado`;
      if (button.resetLabel) clearTimeout(button.resetLabel);
      button.resetLabel = setTimeout(() => {
        button.classList.remove('added');
        button.innerHTML = '<span aria-hidden="true">+</span> Agregar al carrito';
      }, 850);
    }
    if (button.dataset.qty) change(button.dataset.qty, Number(button.dataset.delta));
    if (button.id === 'cart-open') dialog.showModal();
    if (button.id === 'reload-menu') location.reload();
    if (button.id === 'close-cart') dialog.close();
    if (button.id === 'send-order' && !busy) {
      busy = true;
      button.disabled = true;
      status.textContent = 'Mandando el pedido…';
      try {
        request ??= newRequest();
        const order = await api('order', {request, revision:config.revision, items:quantities});
        const ordered = getLines();
        const total = ordered.reduce((sum,d)=>sum+d.price*quantities[d.id],0);
        const receipt = ordered.map(d=>`<li><span>${quantities[d.id]} × ${escape(d.name)}</span><b>${money(d.price * quantities[d.id])}</b></li>`).join('');
        for (const id of Object.keys(quantities)) delete quantities[id];
        request = null;
        render();
        cart.innerHTML = `<ol class="order-receipt" aria-label="Platillos del pedido">${receipt}</ol>
          <p class="cart-total"><b>Total de muestra</b><b>${money(total)}</b></p>`;
        status.textContent = 'Pedido simulado. Folio ' + order.id + '.';
      } catch (error) {
        status.textContent = error.message;
        reload.hidden = error.status !== 409;
        button.disabled = error.status === 409;
      }
      finally { busy = false; }
    }
  });
  render();
  if (location.hash === '#menu-items') {
    document.querySelector('#menu-items').scrollIntoView({behavior:'instant'});
  }
}

menu().catch(error => { app.textContent = 'El demo no se pudo abrir. ' + error.message; });
