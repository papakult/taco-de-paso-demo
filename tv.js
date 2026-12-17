'use strict';
const tvText=guestLanguage.tr;
const returnLink=document.querySelector('.tv-exit');
if(window.frameElement?.closest('dialog.guest-view'))returnLink.hidden=true;
returnLink.textContent=tvText('Volver al menú');
returnLink.href=guestLanguage.link('./'+(new URLSearchParams(location.search).has('preview')?'?preview=1':''));
for(const [id,text] of [['tv-prev','Anterior'],['tv-next','Siguiente'],['tv-full','Pantalla completa']])document.getElementById(id).textContent=tvText(text);
const frame = document.querySelector('#tv-stage');
const shell = document.querySelector('#tv-shell');
const track = document.querySelector('#tv-controls');
const pageText = document.querySelector('#tv-pagination');
const status = document.querySelector('#tv-notice');
const expand = document.querySelector('#tv-full');
const usd = new Intl.NumberFormat(guestLanguage.locale, {style:'currency',currency:'USD'});
let config;
let index = 0;
let pages = 1;
let refreshed = '';
const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
document.querySelector('#tv-stage').setAttribute('aria-label',tvText('Menú en formato 16:9'));
let qrSrc='';
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

// Each board has up to three distinct sections. Long sections continue on later boards.
function boardPages(dishes,costa){
  const groups=new Map();
  for(const dish of dishes){
    // Give dessert and drinks a shared column so all four boards have nine items.
    const sweet=costa&&(dish.recipeId==='cg-churros'||dish.category==='bebidas');
    const name=sweet?'sweet':dish.category||'Menú';
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(dish);
  }
  const queue=[...groups],boards=[];
  while(queue.length){
    const next=queue.splice(0,3);
    boards.push(next.map(([name,items])=>({name,items:items.splice(0,3)})));
    queue.push(...next.filter(([,items])=>items.length));
  }
  return boards;
}

function sectionLabel(category) {
  if(guestDishes.isCosta(config))return guestDishes.costaCategory(category);
  const labels={quesadillas:['Quesadillas','Quesadillas','Кесадильи'],bebidas:['Bebidas','Drinks','Напитки'],platos:['Platos','Plates','Горячие блюда'],antojitos:['Antojitos','Snacks','Закуски'],otros:['Otros','More','Другое'],postres:['Postres','Desserts','Десерты'],tortas:['Tortas','Tortas','Тортас'],burritos:['Burritos','Burritos','Буррито'],tacos:['Tacos','Tacos','Тако']};
  return labels[category]?.[{es:0,en:1,ru:2}[guestLanguage.code]]||tvText(category);
}
function update() {
  const sections = config.boards[index];
  frame.className = 'tv-stage ' + (config.theme === 'night' ? 'tv-night' : 'tv-day');
  menuIdentity(frame,config);
  const pattern=['16','178','172'].includes(config.tvFrame)?config.tvFrame:'';
  frame.classList.toggle('tv-trim',!!pattern);
  frame.style.setProperty('--trim',pattern?'url("./assets/header/mandala-'+pattern+'.webp")':'none');
  frame.innerHTML = `<header class="tv-heading"><div class="tv-tenant">${config.logo ? `<img class="tenant-logo" src="${esc(config.logo)}" alt="">` : ''}<div><p>${config.point?.number?'#'+config.point.number+' · ':''}${esc(tvText(config.location))}</p><h1>${esc(config.name)}</h1></div></div><div class="tv-menu-title">${config.closing?'−'+config.closing.percent+'% · '+esc(config.closing.end):tvText('Menú')}</div></header>
    <div class="tv-sections${guestDishes.isCosta(config)?' costa-board':''}" style="--columns:${sections.length}">${sections.map(section=>`<section class="tv-section">
        ${section.items[0].photo?`<img class="tv-section-photo" src="${esc(section.items[0].photo)}" alt="">`:''}
        <h2 class="tv-category">${esc(config.listing&&!config.point?.sample?section.name:sectionLabel(section.name))}</h2>
        ${section.items.map(dish=>`<div class="tv-line"><span><small>${dish.displayNumber?'#'+esc(dish.displayNumber):''}</small> ${esc(dish.name)}${dish.stock===0?' · '+tvText('Agotado'):''}</span><b>${dish.closingPercent?'−'+dish.closingPercent+'% · ':''}${usd.format(dish.price/100)}</b></div>`).join('')}</section>`).join('')}</div>
    <footer class="tv-footer"><div><b>${draftMode?tvText('Menú'):tvText('Escanea para ver el menú')}</b><small>${config.listing&&!config.point?.sample?'USD':tvText('Menú de muestra · Precios en USD')}</small></div>${qrSrc?`<img src="${qrSrc}" alt="${tvText('Código QR del menú')}">`:''}</footer>`;
  if(draftMode){returnLink.hidden=true;expand.hidden=true;draftEvent('menu-shown')}
  track.hidden = pages < 2;
  pageText.textContent = tvText('Página {n} de {total}',{n:index+1,total:pages});
}

let endDeal,refreshing=false;
async function refresh() {
  if(refreshing)return;
  refreshing=true;
  try {
    const next=await readLiveMenu();
    if(!draftMode)qrSrc ||= await pointQR();
    status.textContent=tvText(next.syncNotice||'');
    if(window.menuHead)window.menuHead.update(next.name);else document.title=next.name+' | '+tvText('Menú para TV');
    returnLink.href=guestLanguage.link('./'+(next.preview?'?preview=1':''));
    if(!Array.isArray(next.dishes) || !next.dishes.length) throw new Error();
    const snapshot=next.revision+'|'+(next.closing?.percent||0)+'|'+next.dishes.map(d=>d.stock===0?1:0).join('')+'|'+(next.syncNotice?'cached':'live');
    if(snapshot===refreshed) return;
    config = {...next,boards:boardPages(next.dishes.map(guestDishes),guestDishes.isCosta(next))};
    refreshed = snapshot;
    clearTimeout(endDeal);
    if(next.closing)endDeal=setTimeout(()=>{
      // Never keep a stale sale price on a TV when the connection drops.
      for(const row of config.boards.flat())for(const item of row.items)if(item.closingPercent){
        item.price=item.original;delete item.closingPercent;
      }
      config.closing=null;refreshed='';update();refresh();
    },next.closing.seconds*1000);
    pages = config.boards.length;
    index = Math.min(index,pages-1);
    update();
  } catch {
    if(config)status.textContent=tvText('No se pudo cargar el menú. Recarga la página.');
    if (!config) frame.textContent = tvText('No se pudo cargar el menú. Recarga la página.');
  } finally {refreshing=false}
}

let rotation;
function restartRotation(){
  clearInterval(rotation);
  rotation=setInterval(()=>{if(!reducedMotion.matches && !document.hidden)move(1,true)},18000);
}
function move(step, automatic=false) {
  if(!config || pages<2) return;
  index=(index+step+pages)%pages;
  update();
  if(!automatic)restartRotation();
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
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();restartRotation()}});
restartRotation();
