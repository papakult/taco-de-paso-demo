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
  const response = await fetch('./sample.json', {cache:'no-store'});
  if (!response.ok) throw new Error('No se pudo abrir el menú.');
  const menu = await response.json();
  if (path === 'menu') return menu;
  if (path !== 'order' || !data) throw new Error('Operación de demo inválida.');
  const id = crypto.randomUUID().split('-')[0].toUpperCase();
  return {id};
}

function storefront(config, compact = false) {
  const title = escape(config.name);
  return `<article class="store theme-${config.theme} ${compact ? 'compact' : ''}">
    <div class="store-top"><a href="./" class="store-wordmark">${title}</a>${compact ? '<span>Vista previa</span>' : '<nav aria-label="Sitio"><a href="#menu-items">Menú</a><a href="./menu-a4.pdf">PDF</a><a class="tv-link" href="./tv.html">TV</a></nav><span class="store-demo">Demo · sin cobro</span>'}</div>
    <div class="store-hero"><div class="store-copy">
      <p class="store-location">${escape(config.location)}</p><h${compact ? '3' : '1'}>${escape(config.headline)}</h${compact ? '3' : '1'}>
      <p>${escape(config.hours)}</p>${compact ? '' : '<a class="button gold" href="#menu-items">Ver el menú</a>'}
    </div>${image(config.hero, 'Foto del food truck', 'hero-photo')}</div>
    <section class="dish-area" id="${compact ? 'preview-items' : 'menu-items'}"><h${compact ? '4' : '2'}>El menú</h${compact ? '4' : '2'}>
      <div class="grid menu-grid">${config.dishes.map(dish => `<article class="dish">
       ${image(dish.photo, dish.name)}<div class="dish-content"><h${compact ? '5' : '3'}>${escape(dish.name)}</h${compact ? '5' : '3'}>
       <p>${escape(dish.description)}</p><div class="dish-foot"><strong>${money(dish.price)}</strong>
       ${compact ? '' : `<button data-add="${dish.id}" aria-label="Agregar ${escape(dish.name)}">Agregar</button>`}</div>
      </div></article>`).join('')}</div>
    </section><footer class="store-footer">Fotos y precios de muestra</footer>
  </article>`;
}

async function menu() {
  const config = await api('menu');
  document.title = config.name + ' | Menú';
  app.innerHTML = '<p class="demo-message">Demo pública. El pedido se simula en este navegador.</p>' + storefront(config) + `<div class="fixed-cart"><button id="cart-open">${icon('shopping-bag')} <span>Mi pedido</span><b id="count">0</b><strong id="cart-value">$0.00</strong></button></div>
    <div id="menu-feedback" class="screen-reader-only" role="status"></div>
    <dialog id="cart" class="cart" aria-labelledby="cart-title"><div class="cart-head"><h2 id="cart-title">Tu pedido</h2><button class="plain" id="close-cart">Cerrar</button></div>
    <div id="cart-content"></div><p id="cart-status" role="status"></p><button id="reload-menu" class="secondary" hidden>Actualizar menú</button></dialog>`;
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
    cart.innerHTML = lines.length ? lines.map(d => `<div class="cart-line"><div><b>${escape(d.name)}</b><br>${money(d.price * quantities[d.id])}</div>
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
    if (button.dataset.add) change(button.dataset.add, 1);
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
