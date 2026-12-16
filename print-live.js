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
// Safari may print the entire top document for iframe.print(). Keep a print-only
// copy of the finished sheets in that document, with no controls or storefront.
const embedded = window.frameElement?.closest('dialog.guest-view');
if(embedded) returnMenu.hidden=true;
async function prepareSheets(){
  if(!embedded || !embedded.open) return;
  const doc=embedded.ownerDocument;
  const root=doc.createElement('main');
  root.id='guest-print-root';
  root.setAttribute('aria-hidden','true');
  root.replaceChildren(...Array.from(printMain.children,el=>doc.importNode(el,true)));
  doc.getElementById(root.id)?.remove();
  doc.body.append(root);
  await Promise.all(Array.from(root.querySelectorAll('img'),img=>img.decode().catch(()=>{})));
}
function printSheets(){
  if(!embedded) return window.print();
  if(embedded.open && embedded.ownerDocument.getElementById('guest-print-root')) window.parent.print();
}
const usd = new Intl.NumberFormat(guestLanguage.locale, {style:'currency', currency:'USD'});
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[char]));

function printItem(dish) {
  return `<section class="print-item">
    <p class="print-number">${dish.closingPercent?'−'+dish.closingPercent+'% · ':''}${dish.displayNumber ? '№ '+safe(dish.displayNumber) : ''}</p>
    <h2>${safe(dish.name)}${dish.stock===0?' · '+printText('Agotado'):''}</h2>
    <b class="print-price">${usd.format(dish.price/100)}</b>
    <div class="print-photo">${dish.photo ? `<img src="${safe(dish.photo)}" alt="">` : ''}</div>
    <p class="print-description">${safe(dish.description)}</p>
  </section>`;
}

const format = document.querySelector('#format');
const formatLabels = {
  es: ['Formato de impresión', 'Una hoja con fotos', 'Fotos grandes'],
  en: ['Print format', 'One sheet with photos', 'Large photos'],
  ru: ['Формат печати', 'Один лист с фото', 'Крупные фото']
}[guestLanguage.code];
format.setAttribute('aria-label',formatLabels[0]);
format.add(new Option(formatLabels[1],'sheet'));
format.add(new Option(formatLabels[2],'large'));

async function showPrintMenu() {
  let menu = await readLiveMenu();
  const qr=menu.listing&&!draftMode?await pointQR():null;
  if(menu.pdfLayout==='large')format.value='large';
  if(draftMode){returnMenu.hidden=true;document.querySelector('#print').hidden=true}
  if(window.menuHead)window.menuHead.update(menu.name);else document.title=menu.name+' | '+printText('Menú para imprimir');
  returnMenu.href=guestLanguage.link('./'+(menu.preview?'?preview=1':''));
  menu.dishes=menu.dishes.map(guestDishes);
  if (menu.syncNotice) throw new Error(printText(menu.syncNotice));
  if (!menu.dishes.length) throw new Error(printText('Aún no hay platillos para imprimir.'));
  let renderVersion = 0;
  const button = document.querySelector('#print');
  async function renderFormat() {
    const version = ++renderVersion;
    button.disabled = true;
    const overview = format.value === 'sheet';
    const long=menu.dishes.some(d=>d.name.length>45);
    const pageSize = menu.listing&&!menu.point?.sample?(overview?(long?16:32):(long?4:8)):(overview ? (long?16:36) : (long?4:8));
    const pages = [];
    for (let start = 0; start < menu.dishes.length; start += pageSize) {
      const items = menu.dishes.slice(start, start+pageSize);
      const content = items.map(printItem).join('');
      const dates = new Intl.DateTimeFormat(guestLanguage.locale,{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
      const priceNote=menu.closing&&items.some(i=>i.closingPercent)
        ? ({ru:'Скидка до ',es:'Oferta hasta ',en:'Offer until '}[guestLanguage.code]||'Offer until ')+menu.closing.end+' · '+(menu.closing.endDate||menu.day)
        :menu.day&&items.some(dish=>dish.id===menu.special?.id)
        ? printText('Especial del día válido el {date}',{date:dates.format(new Date(menu.day+'T00:00:00Z'))})
        : menu.listing&&!menu.point?.sample?'USD':printText('Precios de muestra en USD');
      pages.push(`<article class="page ${menu.dishes.length<=3?'short-menu':''} ${overview ? 'sheet' : 'large'} ${start===0?'opening-page':''}">
        <header class="print-header">${menu.logo ? `<img src="${safe(menu.logo)}" alt="">` : ''}
          <span>${menu.point?.number?'#'+menu.point.number+' · ':''}${safe(menu.name)}</span>${qr?`<img class="print-qr" src="${qr}" alt="QR">`:''}
        </header>
        ${start===0 ? `<h1>${printText('El menú')}</h1>` : ''}
        <div class="print-grid">${content}</div>
        <footer class="print-footer"><span>${safe(printText(menu.location))}</span><span>${safe(priceNote)}</span><span>${pages.length+1} / ${Math.ceil(menu.dishes.length/pageSize)}</span></footer>
      </article>`);
    }
    printMain.innerHTML = pages.join('');
    for(const sheet of printMain.querySelectorAll('.page')){
      menuIdentity(sheet,menu);
      if(/^#[a-f0-9]{6}$/i.test(menu.pdfAccent)){
        sheet.classList.add('ink-choice');
        sheet.style.setProperty('--chosen-ink',menu.pdfAccent);
      }
      if(['16','178','172'].includes(menu.pdfFrame)){
        sheet.classList.add('framed');
        for(const edge of ['left','right']){
          const img=new Image();img.alt='';img.className='trim-'+edge;
          img.src='./assets/header/mandala-'+menu.pdfFrame+'.webp';
          sheet.append(img);
        }
      }
    }
    await Promise.all([...printMain.querySelectorAll('img')].map(async img => {
      try {
        await img.decode();
        if (!img.closest('.print-photo') || !img.isConnected) return;
        const scale = Math.min(1, (overview && menu.dishes.length>3 ? 260 : 640) / Math.max(img.naturalWidth, img.naturalHeight));
        if (scale === 1) return;
        const thumb = document.createElement('canvas');
        thumb.width = Math.max(1, Math.round(img.naturalWidth * scale));
        thumb.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = thumb.getContext('2d');
        ctx.fillStyle = '#fffdf8';
        ctx.fillRect(0, 0, thumb.width, thumb.height);
        ctx.drawImage(img, 0, 0, thumb.width, thumb.height);
        img.src = thumb.toDataURL('image/jpeg', 0.88);
        await img.decode();
      } catch { /* Remote photos can still print at their original size. */ }
    }));
    if(version!==renderVersion)return;
    await prepareSheets();
    if(draftMode)draftEvent('menu-shown');
    if(version===renderVersion)button.disabled=false;
  }
  renderFormat();
  format.onchange=renderFormat;
  format.disabled=false;
  button.onclick=async()=>{
    if(!menu.listing)return printSheets();
    button.disabled=format.disabled=true;
    try{
      const fresh=await readLiveMenu();
      if(fresh.revision!==menu.revision||fresh.dishes.length!==menu.dishes.length||fresh.dishes.some((d,i)=>d.stock!==menu.dishes[i]?.stock||d.price!==menu.dishes[i]?.price)){menu=fresh;menu.dishes=menu.dishes.map(guestDishes);if(window.menuHead)window.menuHead.update(menu.name);else document.title=menu.name+' | '+printText('Menú para imprimir');await renderFormat()}
      printSheets();
    }catch{button.textContent=printText('No se pudo cargar el menú. Recarga la página.')}
    finally{button.disabled=format.disabled=false}
  };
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
    if(!preview&&pointId===null){
      baseline.hidden=false;
      const note=document.createElement('p');
      note.className='base-pdf-note';
      note.textContent=printText('El PDF base muestra los precios sin especial del día.');
      printMain.append(note);
    }
  }
}
loadPrintMenu();
