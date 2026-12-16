'use strict';
// Discovery preferences only. Authentication stays with Studio and the guest profile.
window.ftsEntry=({root,lang,x,params,refresh})=>{
 const $=s=>document.querySelector(s),box=$('#entry'),toggle=$('#entryToggle');
 if(!box||!toggle)return;
 const interests=[
  ['tacos','Tacos','Tacos','Тако',/\b(tacos?|mexican[ao]?|taqueria)\b|тако|мексик/],
  ['bbq','BBQ','BBQ','Гриль',/\b(bbq|barbecue|grill)\b|гриль/],
  ['burgers','Hamburguesas','Burgers','Бургеры',/hamburgues|burger|бургер/],
  ['coffee','Café','Coffee','Кофе',/\b(cafe|coffee|espresso)\b|кофе/],
  ['poke','Poke y bowls','Poke & bowls','Поке и боулы',/\b(poke|bowls?)\b|поке|боул/],
  ['vegan','Vegano','Vegan','Веган',/vegan|веган/]
 ];
 const prefsKey='fts:directory:tastes:1',seenKey='fts:directory:visited';
 let chosen=new Set(),returning=false;
 try{
  const ids=JSON.parse(localStorage.getItem(prefsKey)||'[]');
  if(Array.isArray(ids))for(const [id] of interests)if(ids.includes(id))chosen.add(id);
  returning=!!sessionStorage.getItem(seenKey)||chosen.size>0;
 }catch{}
 toggle.textContent=x('Inicio','Start','Начало');
 box.innerHTML=`
 <div id="entryRoles">
  <h2 id="entryTitle">${x('Comida sobre ruedas y estilo en una sola app','Street food and style in one app','Еда на колёсах и стиль в одном приложении')}</h2>
  <div class="entryChoices">
   <button id="ownerStart"><strong>${x('Tengo un food truck','I own a food truck','Я владелец трака')}</strong><span>${x('Diseñar mi truck y crear el menú','Design my truck and build a menu','Оформить трак и собрать меню')}</span></button>
   <button id="guestStart"><strong>${x('Soy cliente','I’m a guest','Я гость')}</strong><span>${x('Encontrar comida y ajustar mi perfil','Find food and set up my profile','Найти еду и настроить профиль')}</span></button>
  </div>
  <button id="browseMap">${x('Ver el mapa sin registrarme','Open map without signing in','Открыть карту без регистрации')}</button>
 </div>
 <div id="entryDetail" hidden>
  <button id="switchRole">${x('Cambiar de perfil','Switch roles','Выбрать другую роль')}</button>
  <section id="ownerPanel" hidden>
   <h2 id="truckHeading" tabindex="-1">${x('Mi food truck','My food truck','Мой фудтрак')}</h2>
   <p>${x('Usa tu nick y contraseña. Si es tu primera vez, crea una cuenta y guarda el código de recuperación.','Use your nickname and password. New here? Create an account and save your recovery code.','Войдите по нику и паролю. Если вы впервые здесь, создайте аккаунт и сохраните код восстановления.')}</p>
   <p>${x('Elige el modelo y los colores. Agrega tus platillos y precios. Revisa el menú antes de publicarlo.','Choose a model and colors. Add dishes and prices. Preview the menu before publishing.','Выберите кузов и цвета. Добавьте блюда и цены. Проверьте меню перед публикацией.')}</p>
   <div class="entryActions"><a id="newTruck" href="${root}/studio/?owner=1&amp;truck=1&amp;lang=${lang}">${x('Diseñar mi food truck','Design my truck','Настроить трак')}</a>
   <a id="myTruck" href="${root}/studio/?owner=1&amp;lang=${lang}">${x('Entrar a mi negocio','Owner sign-in','Войти в кабинет')}</a></div>
  </section>
  <section id="guestPanel" hidden>
   <h2 id="guestHeading" tabindex="-1">${x('¿Qué se te antoja?','What are you craving?','Что вы любите?')}</h2>
   <p>${x('Guardamos tus gustos en este dispositivo. Primero verás coincidencias por nombre o tipo de cocina.','Your picks stay on this device. Places matching by name or cuisine appear first.','Сохраним выбор на этом устройстве. Сначала покажем совпадения по названию или кухне.')}</p>
   <div class="entryActions" id="tasteTags" role="group" aria-labelledby="guestHeading"></div>
   <p id="entryHint" role="status"></p>
   <div class="entryActions">
    <button id="openMap">${x('Ver el mapa','Open map','Открыть карту')}</button>
    <button id="locateMe">${x('Usar mi ubicación','Use my location','Моя геопозиция')}</button>
   </div>
   <div class="entryActions optional">
    <a id="guestProfile" href="./messenger/?lang=${lang}"><img width="34" height="34" alt="" src="./messenger/sir-purple.png">${x('Mi nick y foto','Nickname & photo','Ник и аватар')}</a>
    <button id="entryAlerts">${x('Avisos de ofertas cercanas','Nearby deal alerts','Скидки рядом')}</button>
   </div>
   <p>${x('Toca tu nick en el chat para cambiar tu foto. Activa los avisos de pedidos en el menú de cada lugar.','Tap your nickname in chat to change your photo. Turn on order alerts in each location’s menu.','Чтобы поменять фото, нажмите на ник в чате. Уведомления о заказах включаются в меню каждой точки.')}</p>
  </section>
 </div>`;
 const tags=$('#tasteTags');
 function updateTags(){
  for(const button of tags.children)button.setAttribute('aria-pressed',String(chosen.has(button.value)));
 }
 for(const [id,es,en,ru] of interests){
  const button=document.createElement('button');
  button.type='button';button.value=id;button.textContent=x(es,en,ru);tags.append(button);
  button.onclick=()=>{
   if(chosen.has(id))chosen.delete(id);else chosen.add(id);
   updateTags();
   try{localStorage.setItem(prefsKey,JSON.stringify([...chosen]))}
   catch{$('#entryHint').textContent=x('Solo por esta visita.','Saved for this visit only.','Выбор сохранится до закрытия страницы.')}
   refresh();
  };
 }
 updateTags();
 function show(visible){
  box.hidden=!visible;
  toggle.setAttribute('aria-expanded',String(visible));
  if(!visible){try{sessionStorage.setItem(seenKey,'1')}catch{}}
 }
 function role(type){
  $('#entryRoles').hidden=!!type;
  $('#entryDetail').hidden=!type;
  $('#ownerPanel').hidden=type!=='owner';
  $('#guestPanel').hidden=type!=='guest';
  $(type==='owner'?'#truckHeading':type==='guest'?'#guestHeading':'#guestStart').focus({preventScroll:true});
 }
 function browse(){
  show(false);$('h1').focus({preventScroll:true});$('main').scrollIntoView({block:'start'});
 }
 $('#ownerStart').onclick=()=>role('owner');
 $('#guestStart').onclick=()=>role('guest');
 $('#switchRole').onclick=()=>role('');
 $('#openMap').onclick=$('#browseMap').onclick=browse;
 $('#locateMe').onclick=()=>{browse();if($('#near').getAttribute('aria-pressed')!=='true')$('#near').click()};
 const offers=$('#nearby details');
 $('#entryAlerts').hidden=!offers;
 $('#entryAlerts').onclick=()=>{show(false);offers.open=true;offers.querySelector('summary').focus();offers.scrollIntoView({block:'start'})};
 toggle.hidden=false;
 toggle.onclick=()=>{show(box.hidden);if(!box.hidden)role('')};
 const direct=['q','city','listing','clock','nearby','offers'].some(k=>params.has(k))||location.hash;
 if(!returning&&!direct)show(true);else toggle.setAttribute('aria-expanded','false');
 return {rank(rows){
  if(!chosen.size)return;
  const patterns=interests.filter(([id])=>chosen.has(id)).map(a=>a[4]);
  const match=a=>patterns.some(re=>re.test((a.name+' '+a.cuisine).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')));
  const hits=new Set(rows.filter(a=>!a.previewOnly&&match(a)));
  rows.sort((a,b)=>Number(hits.has(b))-Number(hits.has(a)));
 }};
};
