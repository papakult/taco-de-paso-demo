'use strict';
const tvText=guestLanguage.tr;
const returnLink=document.querySelector('.tv-exit');
returnLink.textContent=tvText('Volver al menú');
returnLink.href=guestLanguage.link('./'+(new URLSearchParams(location.search).has('preview')?'?preview=1':''));
for(const [id,text] of [['tv-prev','Anterior'],['tv-next','Siguiente'],['tv-full','Pantalla completa']])document.getElementById(id).textContent=tvText(text);
const frame = document.querySelector('#tv-stage');
const shell = document.querySelector('#tv-shell');
const track = document.querySelector('#tv-controls');
const pageText = document.querySelector('#tv-pagination');
const status = document.querySelector('#tv-notice');
const expand = document.querySelector('#tv-full');
const countPerPage = 4;
const usd = new Intl.NumberFormat(guestLanguage.locale, {style:'currency',currency:'USD'});
let config;
let index = 0;
let pages = 1;
let refreshed = '';
const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
document.querySelector('#tv-stage').setAttribute('aria-label',tvText('Menú en formato 16:9'));
const qrSrc='./qr.svg?v=14';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

function update() {
  const items = config.dishes.slice(index*countPerPage,(index+1)*countPerPage);
  frame.className = 'tv-stage ' + (config.theme === 'night' ? 'tv-night' : 'tv-day');
  frame.innerHTML = `<header class="tv-heading"><div class="tv-tenant">${config.logo ? `<img class="tenant-logo" src="${esc(config.logo)}" alt="">` : ''}<div><p>${esc(tvText(config.location))}</p><h1>${esc(config.name)}</h1></div></div><div class="tv-menu-title">${tvText('Menú')}</div></header>
    <div class="tv-grid">${items.map(dish=>`<article class="tv-dish">
        <div class="tv-visual">${dish.displayNumber ? `<small class="tv-number">№ ${esc(dish.displayNumber)}</small>` : ''}${dish.photo ? `<div class="tv-picture"><img src="${esc(dish.photo)}" alt=""></div>` : '<div class="tv-no-photo"></div>'}</div>
        <div><h2>${esc(dish.name)}</h2><p>${esc(dish.description)}</p></div><strong>${usd.format(dish.price/100)}</strong></article>`).join('')}</div>
    <footer class="tv-footer"><div><b>${tvText('Escanea para ver el menú')}</b><small>${tvText('Menú de muestra · Precios en USD')}</small></div><img src="${qrSrc}" alt="${tvText('Código QR del menú')}"></footer>`;
  track.hidden = pages < 2;
  pageText.textContent = tvText('Página {n} de {total}',{n:index+1,total:pages});
}

async function refresh() {
  try {
    const next=await readLiveMenu();
    status.textContent=tvText(next.syncNotice||'');
    document.title=next.name+' | '+tvText('Menú para TV');
    returnLink.href=guestLanguage.link('./'+(next.preview?'?preview=1':''));
    if(!Array.isArray(next.dishes) || !next.dishes.length) throw new Error();
    const snapshot=next.revision+'|'+(next.syncNotice?'cached':'live');
    if(snapshot===refreshed) return;
    config = {...next,dishes:next.dishes.map(guestDishes)};
    refreshed = snapshot;
    pages = Math.max(1, Math.ceil(config.dishes.length/countPerPage));
    index = Math.min(index,pages-1);
    update();
  } catch {
    if (!config) frame.textContent = tvText('No se pudo cargar el menú. Recarga la página.');
  }
}

function move(step) {
  if(!config || pages<2) return;
  index=(index+step+pages)%pages;
  update();
}
document.querySelector('#tv-prev').addEventListener('click',()=>move(-1));
document.querySelector('#tv-next').addEventListener('click',()=>move(1));
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft') move(-1);
  if(e.key==='ArrowRight') move(1);
});
expand.addEventListener('click', async () => {
  try {
    if(document.fullscreenElement){
      await document.exitFullscreen();
      return;
    }
    if(typeof shell.requestFullscreen !== 'function') throw new Error();
    await shell.requestFullscreen();
    status.textContent='';
  } catch {
    status.textContent = tvText('El menú mantiene el formato 16:9. Usa la pantalla completa del navegador si está disponible.');
  }
});
document.addEventListener('fullscreenchange',()=>{
  expand.textContent=tvText(document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa');
});
refresh();
setInterval(refresh,30000);
setInterval(()=>{ if(!reducedMotion.matches && !document.hidden && !track.contains(document.activeElement)) move(1); },18000);
