'use strict';
// Studio and guest access own authentication. The directory only checks the current session.
window.ftsEntry=({root,lang,x,params,refresh,confirmSwitch})=>{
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
 const deviceKey='fts:directory:tastes:1',seenKey='fts:directory:visited';
 let prefsKey=deviceKey;
 function interestsFor(key){
  let raw=[];
  try{raw=JSON.parse(localStorage.getItem('fts3:'+ key)||'[]')}catch{}
  return new Set(interests.map(([id])=>id).filter(id=>Array.isArray(raw)&&raw.includes(id)));
 }
 let chosen=new Set(),returning=false;
 try{
  chosen=interestsFor(prefsKey);
  returning=!!sessionStorage.getItem('fts3:'+ seenKey)||chosen.size>0;
 }catch{}
 const rawListing=params.get('listing')||'';
 const listing=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(rawListing)?rawListing.toLowerCase():'';
 const suffix=listing?'&amp;listing='+listing:'';
 const welcome=params.get('welcome')==='guest';
 const entryRole=params.get('entryRole');
 const forced=params.get('entry')==='1';
 const direct=['q','city','listing','clock','nearby','offers'].some(k=>params.has(k))||location.hash;
 const photo=(file)=>`<img class="entryPhoto" alt="" src="./assets/${file}.jpg" width="360" height="240" decoding="async">`;
 const icon=(name)=>`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${{next:'<path d="M4 12h16M14 6l6 6-6 6"/>',back:'<path d="M20 12H4m6-6-6 6 6 6"/>',map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',pin:'<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="2.5"/>',bell:'<path d="M5 10a7 7 0 0 1 14 0c0 6 2 5 2 7H3c0-2 2-1 2-7zm5 10a2.5 2.5 0 0 0 4 0"/>'}[name]}</svg>`;
 const ownerTitle=x('Tengo un food truck','I own a food truck','Я владелец трака');
 const guestTitle=x('Soy cliente','I’m a guest','Я гость');
 const signIn=x('Entrar','Sign in','Войти');
 const mapLabel=x('Ver el mapa sin registrarme','Browse the map without signing in','Карта без регистрации');
 const updateToggle=()=>{
  toggle.textContent=box.hidden?x('Inicio','Start','Начало'):x('Mapa','Map','Карта');
  toggle.setAttribute('aria-expanded',String(!box.hidden));
 };
 box.innerHTML=`
 <div id="entryRoles">
  <h2 id="entryTitle">${x('¿Cómo quieres empezar?','How would you like to start?','С чего начнем?')}</h2>
  <div class="entryChoices">
   <button id="guestStart">
    ${photo('tacos')}<span><strong>${guestTitle}</strong>${x('Buscar comida y ver ofertas','Find food and deals nearby','Найти еду и скидки рядом')}</span>${icon('next')}
   </button>
   <button id="ownerStart">
    ${photo('truck')}<span><strong>${ownerTitle}</strong>${x('Diseñar mi truck y crear el menú','Design my truck and build a menu','Оформить трак и собрать меню')}</span>${icon('next')}
   </button>
  </div>
  <button id="browseMap">${icon('map')}${mapLabel}</button>
 </div>
 <div id="entryDetail" hidden>
  <button id="switchRole">${icon('back')}${x('Cambiar de perfil','Switch roles','Выбрать другую роль')}</button>
  <section id="ownerPanel" hidden>
   <div class="entryHero">${photo('truck')}<h2 id="truckHeading" tabindex="-1">${x('Mi food truck','My food truck','Мой фудтрак')}</h2></div>
   <div class="entryBody">
    <p>${x('Elige un nombre de usuario y una contraseña. Guarda el código para recuperar tu cuenta.','Pick a username and password. Save your recovery code in case you forget your password.','Придумайте ник и пароль. Сохраните код на случай, если забудете пароль.')}</p>
    <p>${x('Luego elige el diseño de tu truck, agrega los platillos y revisa los precios antes de publicar.','Next, style your truck, add dishes and check prices before publishing.','Потом оформите трак, добавите блюда и проверите цены перед публикацией.')}</p>
    <div class="entryActions"><a id="newTruck" href="${root}/studio/?owner=1&amp;truck=1&amp;lang=${lang}&amp;intent=register">${x('Crear cuenta','Create account','Создать аккаунт')}</a>
     <a id="myTruck" href="${root}/studio/?owner=1&amp;lang=${lang}&amp;intent=login">${x('Entrar a mi negocio','Owner sign-in','Войти в кабинет')}</a></div>
   </div>
  </section>
  <section id="guestPanel" hidden>
   <div class="entryIntro">
    <div class="entryHero">${photo('tacos')}<h2 id="guestHeading" tabindex="-1">${guestTitle}</h2></div>
    <div class="entryBody">
     <p id="guestIdentity" role="status" hidden></p>
     <div id="guestAuth">
      <p>${x('Solo necesitas tu usuario y contraseña. No hace falta tu número de teléfono.','Use your username and password. No phone number needed.','Для входа хватит ника и пароля. Номер телефона не нужен.')}</p>
      <div class="entryActions">
       <a id="guestRegister" href="./access.html?role=guest&amp;lang=${lang}&amp;intent=register${suffix}">${x('Crear perfil','Create profile','Создать профиль')}</a>
       <a id="guestLogin" href="./access.html?role=guest&amp;lang=${lang}&amp;intent=login${suffix}">${signIn}</a>
      </div>
     </div>
     <a id="switchGuest" hidden class="entryLink" href="./access.html?role=guest&amp;intent=login&amp;lang=${lang}${suffix}">${x('Cambiar de cuenta','Switch accounts','Сменить аккаунт')}</a>
     <a id="guestMenu" class="entryLink" ${listing?`href="./?listing=${listing}&amp;lang=${lang}"`:'hidden'}>${x('Volver al menú','Back to menu','Вернуться к меню')}${icon('next')}</a>
    </div>
   </div>
   <div class="entryBody entryTastes">
    <h3 id="tasteHeading">${x('¿Qué se te antoja?','What are you craving?','Что вы любите?')}</h3>
    <p>${x('Guardamos tus gustos en este dispositivo para mostrarte primero los lugares que coincidan.','Your picks stay on this device. Matching places come first.','Сохраним выбор на этом устройстве. Сначала покажем подходящие места.')}</p>
    <div class="entryActions" id="tasteTags" role="group" aria-labelledby="tasteHeading"></div>
    <p id="entryHint" role="status"></p>
    <div class="entryActions entryMap">
     <button id="openMap">${icon('map')}<span>${mapLabel}</span></button>
     <button id="locateMe">${icon('pin')}${x('Usar mi ubicación','Use my location','Моя геопозиция')}</button>
    </div>
    <div class="entryActions optional">
     <button id="entryAlerts">${icon('bell')}${x('Avisos de ofertas cercanas','Nearby deal alerts','Уведомления о скидках рядом')}</button>
     <a id="guestProfile" href="./messenger/?lang=${lang}${suffix}"><img width="30" height="30" alt="" src="./messenger/sir-purple.png">${x('Mi nick y foto','Nickname & photo','Ник и аватар')}</a>
    </div>
   </div>
  </section>
 </div>`;
 if(listing)$('#guestMenu').onclick=confirmSwitch?.({id:listing});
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
   try{localStorage.setItem('fts3:'+ prefsKey,JSON.stringify([...chosen]))}
   catch{$('#entryHint').textContent=x('Solo por esta visita.','Saved for this visit only.','Выбор сохранится до закрытия страницы.')}
   refresh();
  };
 }
 updateTags();
 function clearEntryParams(){
  const url=new URL(location.href);
  for(const name of ['welcome','entry','entryRole']){params.delete(name);url.searchParams.delete(name)}
  history.replaceState(history.state,'',url);
 }
 let panel='';
 function show(visible){
  box.hidden=!visible;
  updateToggle();
  if(!visible){
   try{sessionStorage.setItem('fts3:'+ seenKey,'1')}catch{}
   clearEntryParams();
  }
 }
 function role(type,focus=true){
  panel=type;
  $('#entryRoles').hidden=!!type;
  $('#entryDetail').hidden=!type;
  $('#ownerPanel').hidden=type!=='owner';
  $('#guestPanel').hidden=type!=='guest';
  if(focus)$(type==='owner'?'#truckHeading':type==='guest'?'#guestHeading':'#guestStart').focus({preventScroll:true});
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
 toggle.onclick=()=>{if(!box.hidden)return browse();show(true);role('')};
 const visible=welcome||forced||(!returning&&!direct);
 updateToggle();
 if(visible){
  show(true);
  role(welcome?'guest':forced&&['guest','owner'].includes(entryRole)?entryRole:'',false);
 }
 const identity=$('#guestIdentity'),auth=$('#guestAuth');
 const mapAction=$('#openMap span');
 function readToken(){
  try{return sessionStorage.getItem('fts3:'+ 'naproboo-token')}catch{return null}
 }
 const portrait=$('#guestPanel .entryPhoto'),originalSrc=portrait.src,profile=$('#guestProfile'),chatHref=profile.href;
 let avatarBlob='',sessionSequence=0;
 function loadPrefs(key){
  if(key===prefsKey)return;
  prefsKey=key;chosen=interestsFor(key);updateTags();refresh();
 }
 function clearAvatar(){
  if(avatarBlob)URL.revokeObjectURL(avatarBlob);
  avatarBlob='';portrait.classList.remove('profilePicture','limePicture');
  portrait.src=originalSrc;
 }
 async function showAvatar(user,origin,token,seq){
  portrait.classList.add('profilePicture');
  const pictures={purple:'./messenger/sir-purple.png',taco:'./assets/visit/asada-paper.webp',sopes:'./assets/visit/sopes-paper-v2.webp'};
  if(user.avatar==='lime')portrait.classList.add('limePicture');
  portrait.src=pictures[user.avatar]||pictures.purple;
  if(user.avatar!=='photo')return;
  try{
   const r=await fetch(origin+'/api/chat/avatar?id='+encodeURIComponent(user.id),{headers:{Authorization:'Bearer '+token},cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(8000)});
   if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg'))return;
   const photo=await r.blob();
   if(seq!==sessionSequence||token!==readToken())return;
   avatarBlob=URL.createObjectURL(photo);portrait.src=avatarBlob;
  }catch{}
 }
 async function checkSession(){
  const token=readToken(),seq=++sessionSequence;
  clearAvatar();profile.href=chatHref;$('#switchGuest').hidden=true;
  if(!token)loadPrefs(deviceKey);
  identity.hidden=true;
  auth.hidden=!!token;
  mapAction.textContent=mapLabel;
  $('#guestHeading').classList.remove('signedNick');
  $('#guestHeading').textContent=guestTitle;
  if(!token&&!welcome)return;
  if(token){
   identity.textContent=x('Verificando tu cuenta…','Checking your account…','Проверяем вход…');
   identity.hidden=false;
   try{
    const origin=location.hostname==='papakult.github.io'?root:location.origin;
    const res=await fetch(origin+'/api/chat/me',{headers:{Authorization:'Bearer '+token},cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(8000)});
    const user=res.ok?(await res.json()).user:null;
    if(seq!==sessionSequence)return;
    if(token!==readToken())return checkSession();
    if(user?.nick){
     loadPrefs(deviceKey+':'+user.id);
     showAvatar(user,origin,token,seq);
     profile.href=chatHref+'&profile=1';
     $('#switchGuest').hidden=false;
     $('#guestHeading').classList.add('signedNick');
     $('#guestHeading').textContent='@'+user.nick;
     identity.textContent=x('Ya entraste. Elige tus favoritos o ve directo al mapa.','You’re signed in. Pick your favorites or go straight to the map.','Вы вошли. Выберите любимые блюда или сразу откройте карту.');
     mapAction.textContent=x('Ver el mapa','Open map','Открыть карту');
     return;
    }
   }catch{}
  }
  if(seq!==sessionSequence)return;
  loadPrefs(deviceKey);auth.hidden=false;
  identity.hidden=false;
  identity.textContent=x('No pudimos verificar tu cuenta. Vuelve a entrar o usa el mapa sin registrarte.','We couldn’t verify your account. Sign in again or browse the map without signing in.','Не удалось подтвердить вход. Войдите снова или откройте карту без регистрации.');
 }
 checkSession();
 window.addEventListener('pageshow',e=>{if(e.persisted)checkSession()});
 return {preserveRole(){
  if(box.hidden)return;
  params.delete('welcome');
  params.set('entry','1');
  if(panel)params.set('entryRole',panel);else params.delete('entryRole');
 },rank(rows){
  if(!chosen.size)return;
  const patterns=interests.filter(([id])=>chosen.has(id)).map(a=>a[4]);
  const match=a=>patterns.some(re=>re.test((a.name+' '+a.cuisine).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')));
  const hits=new Set(rows.filter(a=>!a.previewOnly&&match(a)));
  rows.sort((a,b)=>Number(hits.has(b))-Number(hits.has(a)));
 }};
};
