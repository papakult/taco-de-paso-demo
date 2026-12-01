'use strict';

const printText=guestLanguage.tr;
const returnMenu=document.querySelector('#return-menu');
returnMenu.textContent=printText('Volver al menú');
document.querySelector('#print').textContent=printText('Imprimir / Guardar PDF');
const printMain = document.querySelector('#print-main');
const usd = new Intl.NumberFormat(guestLanguage.locale, {style:'currency', currency:'USD'});
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

function printItem(dish) {
  return `<section class="print-item">
    <p class="print-number">${dish.displayNumber ? '№ '+safe(dish.displayNumber) : ''}</p>
    <h2>${safe(dish.name)}</h2>
    <b class="print-price">${usd.format(dish.price/100)}</b>
    <div class="print-photo">${dish.photo ? `<img src="${safe(dish.photo)}" alt="">` : ''}</div>
    <p class="print-description">${safe(dish.description)}</p>
  </section>`;
}

async function showPrintMenu() {
  const menu = await readLiveMenu();
  document.title=menu.name+' | '+printText('Menú para imprimir');
  returnMenu.href=guestLanguage.link('./'+(menu.preview?'?preview=1':''));
  menu.dishes=menu.dishes.map(guestDishes);
  if (menu.syncNotice) throw new Error(printText(menu.syncNotice));
  if (!menu.dishes.length) throw new Error(printText('Aún no hay platillos para imprimir.'));
  const pages = [];
  for (let start = 0; start < menu.dishes.length; start += printPageSize) {
    const content = menu.dishes.slice(start, start+printPageSize).map(printItem).join('');
    pages.push(`<article class="page ${start===0?'opening-page':''}">
      <header class="print-header">${menu.logo ? `<img src="${safe(menu.logo)}" alt="">` : ''}
        <span>${safe(menu.name)}</span>
      </header>
      ${start===0 ? `<h1>${printText('El menú')}</h1>` : ''}
      <div class="print-grid">${content}</div>
      <footer class="print-footer"><span>${safe(menu.location)}</span><span>${printText('Precios de muestra en USD')}</span><span>${pages.length+1} / ${Math.ceil(menu.dishes.length/printPageSize)}</span></footer>
    </article>`);
  }
  printMain.innerHTML = pages.join('');
  await Promise.all([...printMain.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
  const button = document.querySelector('#print');
  button.disabled = false;
  button.addEventListener('click', () => window.print());
}
showPrintMenu().catch(error => {printMain.textContent = error.message;});
