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
  for (let i = 0; i < config.dishes.length; i += 2) {
    const page = pages.length + 1;
    const names = config.dishes.slice(i, i + 2).map(d => escape(d.name) + ', ' + money(d.price)).join('. ');
    pages.push(`<figure><img loading="lazy" width="827" height="1170" src="./assets/print/menu-${page}.jpg?v=10" alt="Página ${page}. ${names}"></figure>`);
  }
  panel.innerHTML = `<header><div><h2 id="print-preview-title">Menú en PDF</h2><small>${pages.length} páginas · A4</small></div>
    <form method="dialog"><button type="submit" autofocus><span aria-hidden="true">×</span> Cerrar</button></form></header>
    <section tabindex="0" aria-label="Páginas del menú">${pages.join('')}</section>
    <footer><form method="dialog"><button type="submit">Volver al menú</button></form>
    <a href="${escape(links[0].getAttribute('href'))}" download="Taco de Paso - Menu A4.pdf">Descargar PDF</a></footer>`;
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
  ? `<img class="${className}" src="${escape(src)}" alt="${escape(alt)}">`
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
    const demo = await import('./owner/demo-store.js');
    return demo.savePreviewOrder(menu, data, 'demo');
  }
  const res=await fetch(ownerURL+'/api/demo-order',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,revision:menu.serverRevision}),signal:AbortSignal.timeout(12000)});
  if(!res.ok){const error=new Error((await res.json()).error||'No se pudo registrar el pedido. Vuelve a intentar.');error.status=res.status;throw error}
  return await res.json();
}

const categoryNames = {tacos:'Tacos',quesadillas:'Quesadillas',bebidas:'Bebidas',burritos:'Burritos',antojitos:'Antojitos',platos:'Platos y combos',tortas:'Tortas y cemitas',otros:'Más del menú'};
const categoryOf = dish => dish.category || ({tacos:'tacos',birria:'quesadillas',horchata:'bebidas'}[dish.id] || 'otros');

function storefront(config, compact = false) {
  const title = escape(config.name);
  const categories = [...new Set(config.dishes.map(categoryOf))];
  const mainId = compact ? 'preview-items' : 'menu-items';
  return `<article class="store theme-${config.theme} ${compact ? 'compact' : ''}">
    <div class="store-top"><a href="./" class="store-wordmark">${config.logo ? image(config.logo, '', 'tenant-logo') : ''}<span class="tenant-name">${title}</span></a>${compact ? '<span>Vista previa</span>' : '<nav aria-label="Sitio"><a href="#menu-items">Menú</a><a href="./menu-a4.pdf?v=10">PDF</a><a class="tv-link" href="./tv.html">TV</a></nav><span class="store-demo">Demostración</span>'}</div>
    <div class="store-hero"><div class="store-copy">
      <p class="store-location">${escape(config.location)}</p><h${compact ? '3' : '1'}>${escape(config.headline)}</h${compact ? '3' : '1'}>
      ${compact ? '' : '<p class="pickup-line">Pide desde el cel y recoge en la ventanilla.</p><a class="button gold" href="#menu-items">Ver el menú <span aria-hidden="true">↓</span></a>'}
    </div>${image(config.hero, 'Foto de portada del menú', 'hero-photo')}</div>
    <section class="dish-area" id="${mainId}">
      <h${compact ? '4' : '2'}>El menú</h${compact ? '4' : '2'}>
      ${config.dishes.some(d => d.number) ? '<p class="catalog-note">Catálogo de muestra. Fotos ilustrativas y precios de prueba en USD. Toca una foto para ver los valores por porción.</p>' : ''}
      ${compact ? '' : `<div class="filter-row" aria-label="Filtrar el menú"><button type="button" data-filter="all" aria-pressed="true">Todo</button>${categories.map(c=>`<button type="button" data-filter="${c}" aria-pressed="false">${categoryNames[c]||'Otros'}</button>`).join('')}</div>`}
      <div class="grid menu-grid">${config.dishes.map(dish => `<article class="dish" data-category="${categoryOf(dish)}">
        ${compact || !dish.nutrition ? `<div class="dish-picture">${image(dish.photo, dish.name)}</div>` : `<button type="button" class="dish-picture nutrition-trigger" data-nutrition="${escape(dish.id)}" aria-haspopup="dialog" aria-label="Ver información nutricional de ${escape(dish.name)}">${image(dish.photo, '')}<span>Ver nutrición</span></button>`}<div class="dish-content">${dish.number ? `<small class="catalog-source">${dish.number.startsWith('EJ-')?'El Jefe Tacos':title} · ${escape(dish.number)}</small>` : '<small class="catalog-source">Taco de Paso</small>'}<div class="dish-topline">
        <h${compact ? '5' : '3'}>${escape(dish.name)}</h${compact ? '5' : '3'}><strong class="dish-price">${money(dish.price)}</strong></div>
        <p>${escape(dish.description)}</p><div class="dish-foot">
        ${compact ? '' : `<button data-add="${dish.id}" aria-label="Agregar ${escape(dish.name)}"><span aria-hidden="true">+</span> Agregar</button>`}</div>
      </div></article>`).join('')}</div>
    </section>
    ${compact ? '' : `<section class="pickup-panel"><div><h2>En la ventanilla</h2><p>${escape(config.location)}</p><p>${escape(config.hours)}</p></div>
      <div class="pickup-actions"><a href="./menu-a4.pdf?v=10">Menú en PDF</a><a href="./tv.html">Menú para TV</a></div></section>`}
    ${!compact && config.contactSign ? `<details class="contact-sign"><summary>Contacto de El Jefe Tacos</summary><img loading="lazy" src="${escape(config.contactSign)}" alt="Teléfono de pedidos de El Jefe Tacos en su letrero"></details>` : ''}
    <footer class="store-footer"><div class="footer-location">${config.logo ? image(config.logo,'','tenant-logo') : ''}<div><b>${title}</b><p>${escape(config.location)}</p></div></div><span>Menú de muestra · Fotos y precios ilustrativos</span></footer>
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
  app.innerHTML = '<p class="demo-message">Demo pública · Los pedidos se simulan.</p>' + storefront(config) + `<div class="fixed-cart"><button id="cart-open">${icon('shopping-bag')} <span>Mi pedido</span><b id="count">0</b><strong id="cart-value">$0.00</strong></button></div>
    <div id="menu-feedback" class="screen-reader-only" role="status"></div>
    <dialog id="nutrition" class="nutrition-panel" aria-labelledby="nutrition-title"><form method="dialog"><button autofocus aria-label="Cerrar información nutricional"><span aria-hidden="true">×</span> Cerrar</button></form><div id="nutrition-detail"></div><form method="dialog" class="nutrition-return"><button>Volver al menú</button></form></dialog>
    <dialog id="cart" class="cart" aria-labelledby="cart-title"><div class="cart-head"><h2 id="cart-title">Tu pedido</h2><button class="plain" id="close-cart">Cerrar</button></div>
    <div id="cart-content"></div><p id="cart-status" role="status"></p><button id="reload-menu" class="secondary" hidden>Actualizar menú</button></dialog>`;
  document.querySelector('#nutrition').addEventListener('click', closeOnBackdrop);
  if(config.syncNotice) document.querySelector('.demo-message').textContent=config.syncNotice;
  if(config.preview){
    document.querySelector('.demo-message').textContent='Vista previa del editor · Cambios de este navegador';
    for(const link of app.querySelectorAll('a[href="./tv.html"]'))link.href='./tv.html?preview=1';
    app.querySelector('.store-wordmark').href='./?preview=1';
  }
  const watermark=config.logo;
  if(watermark)for(const tile of app.querySelectorAll('.dish-picture')){
    const img=document.createElement('img');img.src=watermark;img.alt='';img.className='truck-watermark';tile.append(img);
  }
  if(config.locationPhotos?.length){
    const gallery=document.createElement('div');gallery.className='location-photos';
    for(const src of config.locationPhotos){const img=new Image();img.src=src;img.alt='Ubicación de la ventanilla';gallery.append(img)}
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
    cart.innerHTML = lines.length ? lines.map(d => `<div class="cart-line"><div><b>${d.number ? escape(d.number)+' · ' : ''}${escape(d.name)}</b><br>${money(d.price * quantities[d.id])}</div>
      <div class="quant"><button data-qty="${d.id}" data-delta="-1" aria-label="Quitar una porción de ${escape(d.name)}">−</button>
      <span>${quantities[d.id]}</span><button data-qty="${d.id}" data-delta="1" aria-label="Agregar una porción de ${escape(d.name)}">+</button></div></div>`).join('') +
      `<p class="cart-total"><b>Total de muestra</b><b>${money(total)}</b></p>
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
      const nutrients = [['Proteína', info.protein], ['Grasa', info.fat], ['Carbohidratos', info.carbs]];
      document.querySelector('#nutrition-detail').innerHTML = `<h2 id="nutrition-title">${escape(dish.name)}</h2>
        <p class="portion">Por porción · ${escape(info.portion)}</p>
        <div class="energy"><span>Calorías</span><strong>${info.kcal} <small>kcal</small></strong></div>
        <dl>${nutrients.map(([label, grams]) => `<div><dt>${label}</dt><dd>${grams} g</dd></div>`).join('')}</dl>
        <p class="nutrition-note">${dish.number?.startsWith('EJ-') ? 'Estimación para una porción de referencia, calculada con ingredientes de USDA FoodData Central. La receta y el tamaño de la porción de El Jefe pueden variar.' : 'Valores de ejemplo por porción. La receta del food truck puede variar.'}</p>`;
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
        button.innerHTML = '<span aria-hidden="true">+</span> Agregar';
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
        for (const id of Object.keys(quantities)) delete quantities[id];
        request = null;
        render();
        cart.textContent = '';
        status.textContent = 'Pedido simulado. Folio ' + order.id + '. No se envió a una cocina ni se hizo ningún cobro.';
      } catch (error) {
        status.textContent = error.message;
        reload.hidden = error.status !== 409;
        button.disabled = error.status === 409;
      }
      finally { busy = false; }
    }
  });
  render();
}

menu().catch(error => { app.textContent = 'El demo no se pudo abrir. ' + error.message; });
