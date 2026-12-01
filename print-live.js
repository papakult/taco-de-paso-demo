'use strict';

const printMain = document.querySelector('#print-main');
const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

function printItem(dish) {
  return `<section class="print-item">
    <p class="print-number">${dish.displayNumber ? '#'+dish.displayNumber : ''}</p>
    <h2>${safe(dish.name)}</h2>
    <b class="print-price">${usd.format(dish.price/100)}</b>
    ${dish.photo ? `<img src="${safe(dish.photo)}" alt="">` : ''}
    <p>${safe(dish.description)}</p>
  </section>`;
}

async function showPrintMenu() {
  const menu = await readLiveMenu();
  if (menu.preview) document.querySelector('#return-menu').href = './?preview=1';
  if (menu.syncNotice) throw new Error(menu.syncNotice);
  if (!menu.dishes.length) throw new Error('Aún no hay platillos para imprimir.');
  const pages = [];
  for (let start = 0; start < menu.dishes.length; start += printPageSize) {
    const content = menu.dishes.slice(start, start+printPageSize).map(printItem).join('');
    pages.push(`<article class="page ${start===0?'opening-page':''}">
      <header class="print-header">${menu.logo ? `<img src="${safe(menu.logo)}" alt="">` : ''}
        <span>${safe(menu.name)}</span>
      </header>
      ${start===0 ? '<h1>El menú</h1>' : ''}
      <div class="print-grid">${content}</div>
      <footer class="print-footer"><span>${safe(menu.location)}</span><span>Precios de muestra en USD</span><span>${pages.length+1} / ${Math.ceil(menu.dishes.length/printPageSize)}</span></footer>
    </article>`);
  }
  printMain.innerHTML = pages.join('');
  await Promise.all([...printMain.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
  const button = document.querySelector('#print');
  button.disabled = false;
  button.addEventListener('click', () => window.print());
}
showPrintMenu().catch(error => {printMain.textContent = error.message;});
