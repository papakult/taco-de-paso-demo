'use strict';
const frame = document.querySelector('#tv-stage');
const shell = document.querySelector('#tv-shell');
const track = document.querySelector('#tv-controls');
const pageText = document.querySelector('#tv-pagination');
const status = document.querySelector('#tv-notice');
const expand = document.querySelector('#tv-full');
const countPerPage = 4;
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
let config;
let index = 0;
let pages = 1;
let refreshed = '';
const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const qrSrc='./qr.svg?v=14';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

function update() {
  const items = config.dishes.slice(index*countPerPage,(index+1)*countPerPage);
  frame.className = 'tv-stage ' + (config.theme === 'night' ? 'tv-night' : 'tv-day');
  frame.innerHTML = `<header class="tv-heading"><div class="tv-tenant">${config.logo ? `<img class="tenant-logo" src="${esc(config.logo)}" alt="">` : ''}<div><p>${esc(config.location)}</p><h1>${esc(config.name)}</h1></div></div><div class="tv-menu-title">Menú</div></header>
    <div class="tv-grid">${items.map(dish=>`<article class="tv-dish">
        ${dish.photo ? `<div class="tv-picture"><img src="${esc(dish.photo)}" alt=""></div>` : '<div class="tv-no-photo"></div>'}
        <div>${dish.displayNumber ? `<small>#${dish.displayNumber}</small>` : ''}<h2>${esc(dish.name)}</h2><p>${esc(dish.description)}</p></div><strong>${usd.format(dish.price/100)}</strong></article>`).join('')}</div>
    <footer class="tv-footer"><div><b>Escanea para ver el menú</b><small>Menú de muestra · Precios en USD</small></div><img src="${qrSrc}" alt="Código QR del menú"></footer>`;
  track.hidden = pages < 2;
  pageText.textContent = `Página ${index+1} de ${pages}`;
}

async function refresh() {
  try {
    const next=await readLiveMenu();
    status.textContent=next.syncNotice||'';
    if(!Array.isArray(next.dishes) || !next.dishes.length) throw new Error();
    if(next.revision===refreshed) return;
    config = next;
    refreshed = next.revision;
    pages = Math.max(1, Math.ceil(config.dishes.length/countPerPage));
    index = Math.min(index,pages-1);
    update();
  } catch {
    if (!config) frame.textContent = 'No se pudo cargar el menú. Recarga la página.';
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
    status.textContent = 'El menú mantiene el formato 16:9. Usa la pantalla completa del navegador si está disponible.';
  }
});
document.addEventListener('fullscreenchange',()=>{
  expand.textContent=document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
});
refresh();
setInterval(refresh,30000);
setInterval(()=>{ if(!reducedMotion.matches && !document.hidden && !track.contains(document.activeElement)) move(1); },18000);
