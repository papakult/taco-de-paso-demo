'use strict';
(()=>{
const root='https://fts-compact-v3.trenershelest.workers.dev';
const $=s=>document.querySelector(s),params=new URLSearchParams(location.search);
const lang=['es','en','ru'].includes(params.get('lang'))?params.get('lang'):'es',x=(es,en,ru)=>({es,en,ru})[lang];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.documentElement.lang=lang;
window.nearbyDeals?.($('#nearby'),lang);
document.title='Food Truck Stop | FTS Map';
$('h1').textContent=x('¿Dónde comemos?','Where to eat?','Где поедим?');
$('#logo').href='./?lang='+lang;
$('#owner').href=root+'/studio/?owner=1&lang='+lang+'&intent=login';
$('#owner').textContent=x('Dueño','Owner','Владельцу');
$('#owner').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path stroke-linecap="round" d="M10.2 10.3a6.2 6.2 0 1 1 3.5 3.5L11 16.5H8.5V19H6v2.5H2.5V18z"/><circle cx="17.4" cy="6.6" r="1.45" fill="currentColor" stroke="none"/></svg>');
const cityFilter=$('#cityFilter');
cityFilter.setAttribute('aria-label',x('Ciudad','City','Город'));
$('#language').value=lang;
window.installProjectInfo?.($('.project-tools'),lang);
const q=$('#q'),near=$('#near'),kind=$('#kind'),notice=$('#notice'),list=$('#cards');
q.placeholder=x('Nombre, zona o número','Name, area or number','Название, район, номер');
q.setAttribute('aria-label',q.placeholder);
const wideHint=q.placeholder;
function fitHint(){q.placeholder=q.clientWidth<226?x('Nombre o número','Name or number','Название или №'):wideHint}
fitHint();window.addEventListener('resize',fitHint);
q.value=params.get('q')||'';
near.textContent=x('Cerca de mí','Near me','Рядом');fitHint();
kind.setAttribute('aria-label',x('Cocina','Cuisine','Кухня'));
$('label span').textContent=x('Abierto ahora','Open now','Открыто сейчас');
const match=$('#exactMenu');
const comparable=value=>value.trim().replace(/^[#№]\s*/,'').toUpperCase().replace(/\s+/g,'-');
function exactStore(){
 const input=comparable(q.value);
 if(!input)return null;
 return stores.find(a=>a.code===input||a.ftsId&&norm(a.ftsId)===norm(q.value)||a.number===input||(/^\d+$/.test(input)&&String(Number(input))===String(Number(a.number))));
}
$('form').onsubmit=e=>{
 e.preventDefault();
 if(!match.hidden)match.click();
 else if(q.value.trim())$('#results').scrollIntoView({block:'start'});
};
let map,pins,me,stores=[],coords,failed=false;
const budget=$('#budget'),radius=$('#radius');
for(const [field,label,choices] of [[budget,x('Precio','Price','Цена до'),['$5','$10','$15','$25']],[radius,x('Distancia','Distance','Расстояние'),['1 mi','3 mi','5 mi','10 mi','25 mi']]]){
 field.setAttribute('aria-label',label);
 field.add(new Option(label,''));
 for(const c of choices)field.add(new Option(x('Hasta ','Up to ','До ')+c,c.replace(/[^0-9]/g,'')));
}
const entry=window.ftsEntry?.({root,lang,x,params,confirmSwitch,refresh:()=>render()});
$('#language').onchange=e=>{entry?.preserveRole?.();params.set('lang',e.target.value);location.search=params.toString()};
const markers=new Map();
const backMenu=document.createElement('a');backMenu.id='return-v3';
backMenu.textContent=x('Volver al menú','Back to menu','Вернуться в меню');
backMenu.href='./?lang='+lang+(params.get('listing')?'&listing='+encodeURIComponent(params.get('listing')):'');
document.body.append(backMenu);

const fallback=()=>$('#fallback').textContent=x('Mapa no disponible. Usa la lista.','Map unavailable. Use the list.','Карта недоступна. Выберите точку в списке.');
if(window.L){
 map=L.map('map',{scrollWheelZoom:false}).setView([34.06,-118.25],12);
 pins=L.layerGroup().addTo(map);
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
 // Geographic reference beneath the optional online street layer, with independent pins.
 map.createPane('baseV3');map.getPane('baseV3').style.zIndex=210;
 const bounds=[[34.045,-118.27],[34.084,-118.225]];
 L.imageOverlay('./map-la.svg',bounds,{pane:'baseV3',interactive:false}).addTo(map);
 const simple=x('Plano de referencia · Los Ángeles','Los Angeles area guide','Схема района Лос-Анджелеса');
 $('#fallback').textContent=simple;
 let loaded=false;
 tiles.on('tileerror',()=>{$('#fallback').textContent=simple});
 
 tiles.on('tileload',()=>{loaded=true;$('#fallback').textContent=''}).on('load',()=>{if(!loaded)$('#fallback').textContent=simple}).addTo(map);
}else{$('#map').hidden=true;fallback()}
const norm=t=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[-#,№\s]+/g,' ').trim();
function distance(a){
 if(a.previewOnly)return Infinity;
 const k=Math.PI/180;
 return 7918*Math.asin(Math.min(1,Math.sqrt(Math.sin((coords.latitude-a.lat)*k/2)**2+Math.cos(coords.latitude*k)*Math.cos(a.lat*k)*Math.sin((coords.longitude-a.lng)*k/2)**2)));
}
function select(a,fromPin,reveal=true){
 document.querySelectorAll('.selected,.pin.current').forEach(el=>el.classList.remove('selected','current'));
 const card=$('#p'+a.number);card.classList.add('selected');
 const marker=markers.get(a.id);
 marker?.getElement()?.classList.add('current');
 if(fromPin)card.scrollIntoView({block:'nearest'});
 else if(map&&reveal&&!a.previewOnly){map.setView([a.lat,a.lng],15,{animate:false});if(reveal)$('#map').scrollIntoView({block:'nearest'})}
}
function confirmSwitch(a){return e=>{
   try{
    const last=sessionStorage.getItem('fts3:'+ 'active-cart');
    if(!last||last===a.id||!/^[a-f0-9-]{36}$/.test(last))return;
    if(!Object.keys(JSON.parse(sessionStorage.getItem('fts3:'+ 'taco-cart:'+last)||'{}').selections||{}).length)return;
    if(!confirm(x('Hay un pedido en otra sucursal. Aceptar abre otra canasta y conserva la anterior. Cancelar vuelve al pedido.','Another location has items in your cart. OK keeps that cart and switches locations. Cancel returns to it.','В другой точке есть корзина. ОК откроет отдельную корзину и сохранит прежнюю. Отмена вернет к прежнему заказу.'))){
     e.preventDefault();location.href='./?listing='+last+'&lang='+lang+'&revisar=pedido';
    }
   }catch{}
  };}
const dealNotice=document.createElement('p');
dealNotice.setAttribute('role','status');notice.after(dealNotice);
// Fetch a single image only when its card is on screen. Menu edits invalidate it.
const covers=new Map();
async function loadCover(a,ph){
 const key=a.id+':'+a.coverVersion;
 if(!covers.has(key)){
  if(covers.size>=32)covers.delete(covers.keys().next().value);
  covers.set(key,fetch(root+'/api/menu?cover=1&listing='+encodeURIComponent(a.id),{credentials:'same-origin',signal:AbortSignal.timeout(12000)})
   .then(res=>{if(!res.ok)throw Error();return res.json()})
   .then(data=>data.cover??(data.locationPhotos?.find(Boolean)||data.logo||data.truck?.logo||data.dishes?.find(d=>d.photo)?.photo)));
 }
 try{
  const src=await covers.get(key);
  if(!ph.isConnected||!src)return;
  const url=new URL(src,root+'/studio/');
  if(url.protocol!=='https:'&&!url.href.startsWith('data:image/jpeg;base64,'))return;
  const img=new Image();img.className='pic';img.alt='';img.referrerPolicy='no-referrer';
  img.src=url.href;
  await img.decode();if(ph.isConnected)ph.replaceWith(img);
 }catch{covers.delete(key)}
}
function render(refresh=false){
 const focus=refresh&&list.contains(document.activeElement)?document.activeElement:null;
 const focusId=focus?.closest('article')?.id;
 const selected=refresh&&list.querySelector('.selected')?.id;
 const nearby=coords?stores.filter(a=>a.closing&&distance(a)<=Number(radius.value||5)).sort((a,b)=>distance(a)-distance(b)):[];
 dealNotice.hidden=!nearby.length;
 dealNotice.textContent=nearby.length?x('Ofertas cerca de ti','Nearby deals','Скидки рядом')+' · '+nearby.map(a=>a.name+' −'+a.closing.percent+'%').join(' · '):'';
 const exact=exactStore();
 match.hidden=!exact;
 if(exact){
  match.textContent=x('Abrir menú','Open menu','Открыть меню')+' · #'+exact.number+' '+exact.name;
  match.href='./?listing='+encodeURIComponent(exact.id)+'&lang='+lang;
  match.onclick=confirmSwitch(exact);
 }else{match.removeAttribute('href');match.onclick=null}
 const parts=norm(q.value).split(/\s+/);
 const rows=stores.filter(a=>exact?a.id===exact.id:(!budget.value||a.price!=null&&a.price<=100*Number(budget.value))&&(!radius.value||!coords||distance(a)<=Number(radius.value))&&(!cityFilter.value||norm(a.city||'')===cityFilter.value)&&(!kind.value||kind.value===a.cuisine)&&(!$('#open').checked||a.accepting)&&parts.every(t=>norm([a.name,a.address,a.number,a.cuisine,a.code,a.ftsId].join(' ')).includes(t)));
 if(coords)rows.sort((a,b)=>distance(a)-distance(b));
 if(!exact&&!q.value.trim())entry?.rank(rows);
 pins?.clearLayers();markers.clear();for(const card of list.children)card.release?.();list.replaceChildren();
 $('#count').textContent=x('Lugares','Places','Найдено')+' · '+rows.length;
 if(!rows.length&&!failed){
  const btn=document.createElement('button');btn.textContent=x('Borrar filtros','Clear filters','Сбросить фильтры');btn.onclick=()=>{radius.value=budget.value=cityFilter.value=kind.value=q.value='';$('#open').checked=false;render()};list.append(btn);
 }
 // Progressive enhancement. The bundled iOS script also works with earlier hosted pages.
 window.ftsDirectory9={map,markers,rows};
 const points=[];
 for(const a of rows){
  const pos=[a.lat,a.lng],card=document.createElement('article');
  if(!a.previewOnly)points.push(pos);card.id='p'+a.number;
  const dist=coords&&!a.previewOnly?' · '+distance(a).toFixed(1)+' mi':'';
  const hours=a.previewOnly?x('Menú preliminar','Menu preview','Предварительное меню'):(a.next===null?'':a.next===0?x('Hoy ','Today ','Сегодня '):x('Mañana ','Tomorrow ','Завтра '))+(a.start===a.end?x('24 h','24 h','24 ч'):a.start+'–'+a.end);
  const price=a.price!=null?' · '+x('Desde','From','От')+' $'+(a.price/100).toFixed(2):'';
  const photo=a.sample?`<img class="pic" alt="" src="./assets/${a.previewOnly?'kitchens/lc4.webp':a.number==='07'?'visit/el-jefe-night.jpg':'costa/01.webp'}">`:`<span class="pic">#${a.number}</span>`;
  card.innerHTML=`${photo}<div><div class="tags">#${a.number} ${a.sample?'<b>'+x('Demo','Demo','Демо')+'</b>':''}<span class="${a.accepting?'':'off'}">${a.accepting?x('Abierto','Open','Открыто'):a.paused?x('En pausa','Paused','Пауза'):x('Cerrado','Closed','Закрыто')}</span></div>
  <h2>${esc(a.name)}</h2><small class="menu-code">${esc(a.ftsId||a.code)}</small><p>${esc(a.address)}${dist}</p><p>${esc(a.cuisine||x('Comida','Food','Еда'))} · ${hours}${price}</p>
  ${a.rating?.n?'<p>'+esc(a.rating.stars)+' / 5 · '+x('Pedidos calificados','Rated orders','Оценок за заказы')+' '+esc(a.rating.n)+'</p>':''}
  ${a.popular?'<p>'+x('Lo más pedido','Most ordered','Чаще заказывают')+' · '+esc(a.popular)+'</p>':''}
  ${a.sample&&!a.previewOnly&&!a.rating?.n?'<p>'+x('Sin reseñas aún','No reviews yet','Пока нет отзывов')+'</p>':''}
  ${a.closing?'<p><b>−'+a.closing.percent+'% '+x('hasta las ','until ','до ')+esc(a.closing.end)+'</b></p>':''}
  <a class="go" href="./?listing=${encodeURIComponent(a.id)}&amp;lang=${lang}">${x('Ver menú','View menu','В меню')}</a>
  ${map&&!a.previewOnly?'<button class="loc">'+x('Mapa','Map','На карте')+'</button>':''}
  ${a.sample?'':`<a class="route" href="https://www.google.com/maps/dir/?api=1&amp;destination=${pos.join(',')}" rel="noopener" target="_blank">${x('Ruta','Directions','Маршрут')}</a>`}</div>`;
  list.append(card);
  if(!a.sample){
   const ph=card.querySelector('.pic');
   if(window.IntersectionObserver){
    const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){observer.disconnect();loadCover(a,ph)}});
    observer.observe(ph);card.release=()=>observer.disconnect();
   }else loadCover(a,ph);
  }
  card.querySelector('.go').onclick=confirmSwitch(a);
  if(map&&!a.previewOnly){
   const title=a.number+' '+a.name;
   const marker=L.marker(pos,{title,icon:L.divIcon({className:'pin',html:'#'+a.number,iconSize:[Math.max(52,22+a.number.length*10),38]})}).addTo(pins);
   marker.getElement().setAttribute('aria-label',title);
   marker.on('click',()=>select(a,true));markers.set(a.id,marker);
   card.querySelector('button').onclick=()=>select(a,false);
   if(selected===card.id){card.classList.add('selected');marker.getElement()?.classList.add('current')}
  }
 }
 if(focusId&&['go','loc','route'].includes(focus.className))document.getElementById(focusId)?.querySelector('.'+focus.className)?.focus({preventScroll:true});
 if(map&&points.length&&refresh!==true)map.fitBounds(points,{padding:[35,40],maxZoom:15,animate:false});
}
near.onclick=()=>{
 if(coords){radius.value='';coords=null;me?.remove();near.setAttribute('aria-pressed','false');render();return}
 near.disabled=true;notice.textContent='';
 const fail=()=>{radius.value='';notice.textContent=x('Busca por zona.','Search by area.','Не удалось определить место. Введите район.');near.disabled=false};
 if(!navigator.geolocation)return fail();
 navigator.geolocation.getCurrentPosition(r=>{
  coords=r.coords;near.disabled=false;near.setAttribute('aria-pressed','true');
  if(map)me=L.circleMarker([coords.latitude,coords.longitude],{radius:7,color:'#fff',fillColor:'#1460df',fillOpacity:1}).addTo(map);
  render();
 },fail,{timeout:8000});
};
let loadingList=false,lastList='',expiry;
function expireOffers(repaint=true){
 clearTimeout(expiry);
 const now=Date.now();let next=Infinity,changed=false;
 for(const a of stores){
  if(!a.closing)continue;
  if(a.closing.expires<=now){
   // Even offline, do not advertise a price past the end of the shift.
   a.closing=null;a.price=null;a.accepting=false;changed=true;
  }else next=Math.min(next,a.closing.expires);
 }
 if(Number.isFinite(next))expiry=setTimeout(expireOffers,Math.max(1,next-now));
 if(changed&&repaint){lastList='';render(true);load(true)}
 return changed;
}
async function load(refresh=false){
 if(loadingList||document.hidden&&refresh)return;
 loadingList=true;
 try{
  let after=0;const next=[];
  do{
   const requested=Date.now();
   const res=await fetch(root+'/api/directory?after='+after,{cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!res.ok)throw Error();
   const data=await res.json();
   for(const a of data.stores)if(a.closing)a.closing.expires=requested+a.closing.seconds*1000;
   next.push(...data.stores);after=data.after;
  }while(after);
  const sig=JSON.stringify(next.map(({clock,closing,...a})=>[a,closing?.percent,closing?.end]));
  const unchanged=refresh&&sig===lastList;
  stores=next;
  const expired=expireOffers(false);
  if(unchanged&&!expired)return;
  lastList=expired?'':sig;failed=false;
  const previousCity=cityFilter.value||(!refresh?norm(params.get('city')||''):'');
  cityFilter.replaceChildren(new Option(x('Ciudades','All cities','Все города'),''));
  const cities=new Map(stores.filter(a=>a.city).map(a=>[norm(a.city),a.city]));
  for(const [key,name] of [...cities].sort((a,b)=>a[1].localeCompare(b[1],lang)))cityFilter.add(new Option(name,key));
  if(cities.has(previousCity))cityFilter.value=previousCity;
  const prev=kind.value;kind.replaceChildren();
  kind.add(new Option(x('Toda la comida','All cuisines','Все кухни'),''));
  for(const v of new Set(stores.map(a=>a.cuisine).filter(Boolean)))kind.add(new Option(v,v));
  if([...kind.options].some(o=>o.value===prev))kind.value=prev;
  radius.onchange=()=>radius.value&&!coords?near.click():render();q.oninput=budget.onchange=cityFilter.onchange=kind.onchange=$('#open').onchange=render;
  notice.textContent='';render(refresh);
  if(refresh)return;
  const active=stores.find(a=>a.id===params.get('listing'));
  if(active&&markers.has(active.id))select(active,false,false);
  if(map&&location.hash==='#map'){
   const pts=stores.filter(a=>!a.previewOnly&&a.sample).map(a=>[a.lat,a.lng]);
   if(pts.length>1&&active?.sample)map.stop().fitBounds(pts,{padding:[45,48],maxZoom:14,animate:false});
   requestAnimationFrame(()=>$('#map').scrollIntoView({block:'start'}));
  }
 }catch{if(refresh)return;failed=true;notice.textContent=x('No se pudo cargar la lista.','Could not load places.','Не удалось загрузить точки.');const btn=document.createElement('button');btn.textContent=x('Reintentar','Retry','Повторить');btn.onclick=()=>location.reload();notice.append(btn)}finally{loadingList=false}
}
setInterval(()=>load(true),30000);
document.addEventListener('visibilitychange',()=>{expireOffers();load(true)});
notice.textContent=x('Buscando…','Searching…','Ищу точки…');load();
})();
