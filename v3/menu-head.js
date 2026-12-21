// Run before styles and before any data request. Never assume a custom point is El Jefe.
(() => {
  const query = new URLSearchParams(location.search);
  if(!['listing','preview','draftView'].some(k=>query.has(k))){
    query.set('listing','00000000-0000-4000-8000-000000000007');
    history.replaceState(null,'',location.pathname+'?'+query+location.hash);
  }
  const known = {
    '00000000-0000-4000-8000-000000000007':'El Jefe Tacos',
    '00000000-0000-4000-8000-000000000012':'Costa Grill',
    '00000000-0000-4000-8000-000000000016':'Los Compayitos'
  };
  const id = query.get('listing');
  let saved;
  try {
    saved = localStorage.getItem('fts3:'+ 'taco-guest-language');
    if(localStorage.getItem('fts3:'+ 'taco-guest-theme')==='night')document.documentElement.classList.add('loading-night');
  } catch {}
  const lang = [query.get('lang'), saved, 'es'].find(x => ['en','es','ru'].includes(x));
  const l = (es,en,ru) => ({es,en,ru})[lang];
  const locale = l('es-US','en-US','ru-RU');
  const tv = location.pathname.endsWith('/tv.html');
  const print = location.pathname.endsWith('/print-live.html');
  const label = tv ? l('Menú para TV','TV menu','Меню для ТВ') : print ? l('Menú para imprimir','Print menu','Меню для печати') : l('Menú','Menu','Меню');
  const wait = l('Cargando el menú…','Loading menu…','Загружаем меню…');
  const note = l('Consulta los platillos, precios e ingredientes.','Explore dishes, prices and ingredients.','Блюда, цены и состав каждой порции.');
  function meta(key,content) {
    const attr=key.startsWith('og:')?'property':'name';
    let el=document.head.querySelector('meta['+attr+'="'+key+'"]');
    if(!el){el=document.createElement('meta');el.setAttribute(attr,key);document.head.append(el)}
    el.content=content;
  }
  function update(name,photo) {
    document.title=name+' | '+label;
    meta('description',name+'. '+note);
    meta('og:description',name+'. '+note);
    meta('og:title',document.title);
    meta('og:locale',locale.replace('-','_'));
    if(photo && !query.has('draftView') && !query.has('preview')){
      const url=new URL(photo,location.href);
      if(url.protocol==='https:' && url.origin===location.origin)meta('og:image',url.href);
    }
  }
  document.documentElement.lang=locale;
  const isDraft=query.has('draftView')||query.has('preview');
  if(isDraft||tv||print)meta('robots','noindex');
  const name=isDraft?'Food Truck Stop':!id?'El Jefe Tacos':known[id]||'Food Truck Stop';
  update(name,name==='Costa Grill'?'./assets/costa/01.webp':null);
  function paint(){
    const target=document.querySelector('[data-menu-loading]');
    if(target)target.textContent=wait;
    for(const [selector,txt] of [
      ['.tv-exit,#return-menu',l('Volver al menú','Back to menu','К меню')],
      ['#tv-full',l('Pantalla completa','Full screen','На весь экран')],
      ['#tv-prev',l('Anterior','Previous','Назад')],['#tv-next',l('Siguiente','Next','Далее')],
      ['#print',l('Imprimir / Guardar PDF','Print / Save PDF','Печать / Сохранить PDF')]
    ]){const el=document.querySelector(selector);if(el)el.textContent=txt}
  }
  window.menuHead={paint,update,lang};
})();
