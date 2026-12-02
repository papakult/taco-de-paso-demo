'use strict';

const printText=guestLanguage.tr;
const returnMenu=document.querySelector('#return-menu');
returnMenu.textContent=printText('Volver al menú');
const preview=new URLSearchParams(location.search).has('preview');
returnMenu.href=guestLanguage.link('./'+(preview?'?preview=1':''));
document.querySelector('#print').textContent=printText('Imprimir / Guardar PDF');
const baseline = document.querySelector('#base-pdf');
baseline.textContent=printText('Descargar PDF base');
baseline.title=printText('El PDF base muestra los precios sin especial del día.');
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
    const items = menu.dishes.slice(start, start+printPageSize);
    const content = items.map(printItem).join('');
    const dates = new Intl.DateTimeFormat(guestLanguage.locale,{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
    const priceNote=menu.day&&items.some(dish=>dish.id===menu.special?.id)
      ? printText('Especial del día válido el {date}',{date:dates.format(new Date(menu.day+'T00:00:00Z'))})
      : printText('Precios de muestra en USD');
    pages.push(`<article class="page ${start===0?'opening-page':''}">
      <header class="print-header">${menu.logo ? `<img src="${safe(menu.logo)}" alt="">` : ''}
        <span>${safe(menu.name)}</span>
      </header>
      ${start===0 ? `<h1>${printText('El menú')}</h1>` : ''}
      <div class="print-grid">${content}</div>
      <footer class="print-footer"><span>${safe(printText(menu.location))}</span><span>${safe(priceNote)}</span><span>${pages.length+1} / ${Math.ceil(menu.dishes.length/printPageSize)}</span></footer>
    </article>`);
  }
  printMain.innerHTML = pages.join('');
  await Promise.all([...printMain.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
  const button = document.querySelector('#print');
  button.disabled = false;
  button.onclick=()=>window.print();
}
async function loadPrintMenu() {
  baseline.hidden=true;
  printMain.textContent='…';
  try { await showPrintMenu(); }
  catch(error){
    const message=document.createElement('p');
    message.setAttribute('role','status');
    message.textContent=printText(error.message);
    const retry=document.createElement('button');
    retry.type='button';
    retry.textContent=printText('Volver a intentar');
    retry.addEventListener('click',loadPrintMenu);
    printMain.replaceChildren(message,retry);
    if(!preview){
      baseline.hidden=false;
      const note=document.createElement('p');
      note.className='base-pdf-note';
      note.textContent=printText('El PDF base muestra los precios sin especial del día.');
      printMain.append(note);
    }
  }
}
loadPrintMenu();
