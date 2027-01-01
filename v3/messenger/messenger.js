'use strict';
const HOST='https://fts-compact-v3.trenershelest.workers.dev';
const API=location.hostname==='papakult.github.io'?HOST+'/api/chat':'/api/chat';
const MENU='https://papakult.github.io/taco-de-paso-demo/v3/';
const words={
 messageSent:['Mensaje enviado','Message sent','Сообщение отправлено'],
 clubHint:['Escribe un comentario público','Post a public comment','Напишите публичный комментарий'],
 emptyPost:['Escribe un mensaje antes de enviarlo.','Write a message before sending.','Сначала напишите сообщение.'],
 tastingsHint:['¿A qué hora empieza la degustación?','What time does the tasting start?','Во сколько начнется дегустация?'],
 businessHint:['Haz una pregunta a otros negocios','Ask other local businesses','Задайте вопрос другим владельцам'],
 newsHint:['Comparte una novedad','Share an update','Расскажите, что нового'],
 writeTruck:['Escribir al food truck','Message the food truck','Написать заведению'],
 findFriend:['Buscar por nick','Find a friend by nickname','Найти друга по нику'],
 chats:['Chats','Chats','Чаты'],visits:['Visitas','Visits','Визиты'],badges:['Insignias','Badges','Значки'],friends:['Amigos','Friends','Друзья'],menu:['Menú','Menu','Меню'],theme:['Cambiar tema','Change theme','Сменить тему'],hello:['Se antoja. Se platica.','Good food. Good chats.','Вкусно. Есть что обсудить.'],intro:['Habla con tu food truck, prueba algo nuevo y comparte el antojo.','Talk to your food truck, try something new and share a favorite.','Пиши заведению, пробуй новое и обсуждай блюда с друзьями.'],small:['Tu próxima visita empieza aquí','Your next visit starts here','Следующий визит начинается здесь'],enter:['Iniciar sesión','Sign in','Вход в FTS'],join:['Crear cuenta','Create account','Создать аккаунт'],login:['Entrar','Sign in','Войти'],nick:['Tu nick','Your nickname','Твой ник'],nickHelp:['3 a 24 letras a-z, números o _. Sin teléfono.','3 to 24 letters a-z, numbers or _. No phone needed.','От 3 до 24 латинских букв, цифр или _. Без телефона.'],password:['Contraseña','Password','Пароль'],passwordHelp:['De 12 a 128 caracteres. No la compartas.','12 to 128 characters. Keep it private.','От 12 до 128 символов. Никому не передавай.'],recover:['Recuperar cuenta','Recover account','Восстановить аккаунт'],recovery:['Código de recuperación','Recovery code','Код восстановления'],recoveryHelp:['Guarda este código en un lugar privado. Lo necesitas si olvidas tu contraseña. No pedimos teléfono ni correo.','Save this code somewhere private. You need it if you forget your password. We do not ask for a phone or email.','Сохрани этот код в надежном месте на случай потери пароля. Телефон и почта не нужны.'],saved:['Ya lo guardé','I saved it','Сохранил'],out:['Salir','Sign out','Выйти'],start:['Escribir al food truck','Message the food truck','Написать заведению'],empty:['Aquí empieza la plática','Start a conversation','Начни разговор'],emptyText:['Pregunta por un platillo o saluda. Las invitaciones reales aparecerán en este chat.','Ask about a dish or say hello. Real invitations will appear in this chat.','Спроси о блюде или поздоровайся. Настоящие приглашения появятся в переписке.'],newChat:['Nuevo chat','New chat','Новый чат'],back:['Volver','Back','Назад'],send:['Enviar','Send','Отправить'],message:['Escribe un mensaje…','Write a message…','Напиши сообщение…'],noMessages:['Todavía no hay mensajes','No messages yet','Пока нет сообщений'],invite:['Invitación para probar','A little taste, on us','Приглашение попробовать'],accept:['Sí, voy','Count me in','Приду'],decline:['No puedo ir','I cannot make it','Не смогу прийти'],invited:['Por confirmar','Awaiting your reply','Ждет ответа'],accepted:['Confirmada','Confirmed','Подтверждено'],visited:['Visita completada','Visit completed','Визит состоялся'],declined:['Cancelada','Cancelled','Отменено'],expired:['Ya terminó','Expired','Срок истек'],showCode:['Mi código','My code','Мой код'],codeHelp:['Muéstralo al recoger. Sirve una sola vez, dentro del horario indicado.','Show it at pickup. One use, during the listed time only.','Покажи при получении. Действует один раз в указанное время.'],review:['¿Qué te pareció?','How was it?','Как тебе блюдо?'],reviewHelp:['Tu opinión es tuya. Las insignias cuentan visitas, no reseñas positivas.','Your opinion is yours. Badges count visits, not positive reviews.','Оценка на твой вкус. Значки дают за визиты, а не за хорошие отзывы.'],reviewSave:['Guardar opinión','Save review','Сохранить отзыв'],reviewSaved:['Opinión guardada','Review saved','Отзыв сохранен'],order:['Volver al menú','Back to the menu','Вернуться в меню'],noVisits:['Tu primera invitación está por llegar','Your first invitation is still ahead','Первая дегустация еще впереди'],noVisitsHelp:['Cuando un food truck te invite, podrás confirmar y ver aquí tu código.','When a food truck invites you, accept and find your pickup code here.','Когда заведение пригласит тебя, здесь появятся подтверждение и код получения.'],passport:['Tu pasaporte de sabores','Your flavor passport','Твой паспорт вкусов'],progress:['lugares visitados','places visited','посещенных мест'],badge1:['Primer bocado','First bite','Первый кусочек'],badge5:['Ruta de sabores','Flavor explorer','Маршрут вкусов'],badge10:['La gran ruta','The grand tour','Большое путешествие'],badgeNote:['Solo cuentan visitas verificadas.','Only verified visits count.','Засчитываются только подтвержденные визиты.'],find:['Busca a tu amigo por su nick exacto','Find a friend by their exact nickname','Найди друга по точному нику'],search:['Buscar','Search','Найти'],none:['No encontramos ese nick','No matching nickname','Такой ник не найден'],write:['Escribir','Message','Написать'],privacy:['Tus amigos te encuentran por tu usuario. No mostramos tu número ni leemos tus contactos.','Friends find you by nickname. Your number stays private. We never read your contacts.','Друзья находят вас по нику. Номер скрыт, контакты не запрашиваем.'],block:['Bloquear','Block','Заблокировать'],unblock:['Desbloquear','Unblock','Разблокировать'],report:['Reportar','Report','Пожаловаться'],reportWhy:['Cuéntanos qué pasó (máximo 500 caracteres)','Tell us what happened (up to 500 characters)','Что случилось? До 500 символов'],reportSent:['Reporte enviado para revisión','Report submitted for review','Жалоба отправлена на проверку'],blocked:['Este chat está bloqueado','This chat is blocked','Этот чат заблокирован'],owner:['Bandeja del food truck','Food truck inbox','Переписки заведения'],ownerEmpty:['Los chats de tus clientes aparecerán aquí','Your guests’ conversations will appear here','Здесь появятся переписки гостей'],createInvite:['Invitar a probar','Invite for a taste','Пригласить на дегустацию'],dish:['Platillo','Dish','Блюдо'],from:['Recoger desde','Pickup starts','Получение с'],until:['Recoger hasta','Pickup ends','Получение до'],create:['Enviar invitación','Send invitation','Отправить приглашение'],redeem:['Registrar entrega','Confirm pickup','Подтвердить выдачу'],redeemed:['Entrega confirmada','Pickup confirmed','Выдача подтверждена'],moderation:['Reportes recibidos','Received reports','Полученные жалобы'],emptyReports:['No hay reportes','No reports','Жалоб нет'],greeting:['¡Hola! ¿Qué me recomiendas?','Hi! What would you recommend?','Привет! Что посоветуете?'],allergen:['¿Qué ingredientes lleva?','What are the ingredients?','Какие ингредиенты в блюде?'],updated:['Actualizado','Updated','Обновлено'],loading:['Cargando…','Loading…','Загрузка…'],account:['Cuenta','Account','Аккаунт'],rules:['Respeta a los demás. No mandes spam ni contenido ofensivo. Puedes bloquear y reportar desde cada chat.','Be respectful. No spam or abusive content. You can block and report from each chat.','Уважай других. Без спама и оскорблений. В каждом чате есть блокировка и жалоба.'],refresh:['Actualizar','Refresh','Обновить'],ownerLink:['Acceso del dueño','Owner access','Вход владельца'],limits:['Mensajes recientes: hasta 100 por chat.','Recent messages: up to 100 per chat.','В чате отображаются последние 100 сообщений.'],inviteSent:['Invitación enviada','Invitation sent','Приглашение отправлено'],cancel:['Cancelar','Cancel','Отмена']};
Object.assign(words,{
 ownerEmptyHelp:['Cuando un cliente te escriba, abre su chat para responderle o invitarlo a probar un platillo.','When a guest messages you, open their chat to reply or invite them for a tasting.','Когда гость напишет, открой его чат, чтобы ответить или пригласить на дегустацию.'],
 ownerNoVisits:['Todavía no has enviado invitaciones','No invitations sent yet','Приглашений пока нет'],
 ownerNoVisitsHelp:['Abre el chat de un cliente y toca Invitar a probar. Aquí verás las invitaciones y las entregas confirmadas.','Open a guest chat and choose Invite for a taste. Invitations and confirmed pickups will appear here.','Открой переписку с гостем и нажми Пригласить на дегустацию. Здесь появятся приглашения и подтвержденные выдачи.'],
 ownerStep1:['Invita desde el chat','Invite from a chat','Пригласи из переписки'],
 ownerStep1Help:['Elige un platillo, escribe la dirección y marca el horario para recoger.','Choose a dish, enter the pickup address and set the pickup window.','Выбери блюдо, укажи адрес и время получения.'],
 ownerStep2:['Confirma la entrega','Confirm the pickup','Подтверди выдачу'],
 ownerStep2Help:['Cuando llegue el cliente, ingresa su código en Registrar entrega. Cada código se usa una sola vez.','When the guest arrives, enter their code in Confirm pickup. Each code works only once.','Когда гость придет, введи его код в разделе Подтвердить выдачу. Каждый код действует один раз.'],
 ownerStep3:['Revisa las visitas','Check the visits','Посмотри визиты'],
 ownerStep3Help:['En Visitas encontrarás las entregas, las opiniones y el resumen del año.','In Visits, you can see pickups, reviews and the annual summary.','В разделе Визиты будут выдачи, отзывы и отчет за год.']
});
words.pickup=['Dónde recoger','Pickup location','Где получить'];words.pickupHelp=['Dirección completa y dónde está la ventanilla. Queda guardada en esta invitación.','Full address and where to find the pickup window. Saved with this invitation.','Полный адрес и где окно выдачи. Место сохранится в этом приглашении.'];words.zone=['Hora del food truck','Food truck time zone','Часовой пояс заведения'];words.map=['Ver en el mapa','View map','Открыть карту'];
const errors={loginFailed:['Revisa tu usuario y contraseña de FTS.','Check your FTS nickname and password.','Проверьте ник и пароль FTS.'],nick:['Usa de 3 a 24 letras a-z, números o _.','Use 3–24 letters a-z, numbers or _.','Ник: 3–24 латинских буквы, цифры или _.'],password:['La contraseña debe tener entre 12 y 128 caracteres.','Password must be 12–128 characters.','Пароль должен содержать от 12 до 128 символов.'],taken:['Ese nick ya está ocupado.','That nickname is taken.','Этот ник уже занят.'],credentials:['Revisa tu nick, contraseña o código de recuperación.','Check your nickname, password or recovery code.','Проверь ник, пароль или код восстановления.'],rate:['Demasiados intentos. Espera un poco.','Too many attempts. Try again later.','Слишком много попыток. Попробуй позже.'],signin:['Vuelve a entrar para continuar.','Sign in again to continue.','Войди снова, чтобы продолжить.'],access:['No tienes acceso a esta conversación.','You cannot access this conversation.','Нет доступа к этой переписке.'],blocked:['Este chat está bloqueado.','This chat is blocked.','Этот чат заблокирован.'],invite:['La invitación cambió o el horario no es válido. Actualiza.','Invitation changed or pickup times are invalid. Refresh.','Приглашение изменилось или время неверно. Обнови.'],code:['Código no válido, usado o fuera de horario.','Code is invalid, already used or outside pickup hours.','Код неверен, уже использован или время получения не наступило либо истекло.'],review:['Elige de 1 a 5 estrellas y escribe hasta 500 caracteres.','Choose 1–5 stars and up to 500 characters.','Выбери от 1 до 5 звезд и до 500 символов.'],text:['Escribe un mensaje de hasta 2000 caracteres.','Write a message of up to 2000 characters.','Сообщение должно содержать от 1 до 2000 символов.'],unavailable:['No pudimos conectar. Tu texto sigue aquí. Intenta otra vez.','Could not connect. Your text is still here. Try again.','Не удалось подключиться. Текст сохранен в поле, попробуй снова.']};

Object.assign(words,{
 profile:['Mi perfil','My profile','Мой профиль'],avatar:['Tu avatar','Your avatar','Твой аватар'],avatarHelp:['Elige uno o sube tu foto. Tus contactos la verán junto a tu nick.','Choose one or upload a photo. Your contacts see it beside your nickname.','Выбери картинку или загрузи фото. Собеседники увидят его рядом с ником.'],upload:['Subir mi foto','Upload my photo','Загрузить свое фото'],photoHelp:['JPG, PNG o WebP, hasta 5 MB. Recortamos el centro para que quede cuadrada.','JPG, PNG or WebP, up to 5 MB. We crop the center into a square.','JPG, PNG или WebP, до 5 МБ. Обрежем по центру до квадрата.'],save:['Guardar','Save','Сохранить'],profileSaved:['Perfil guardado','Profile saved','Профиль сохранен'],themes:['Dale tu color','Make it yours','Выбери свои цвета'],vanilla:['Vainilla','Vanilla','Ваниль'],ube:['Ube','Ube','Убэ'],plum:['Ciruela oscura','Dark plum','Темная слива'],night:['Lila de noche','Night lilac','Ночная сирень'],mango:['Mango y frambuesa','Mango & raspberry','Манго и малина'],watermelon:['Sandía y lima','Watermelon & lime','Арбуз и лайм'],blueberry:['Arándano y maracuyá','Blueberry & passion fruit','Черника и маракуйя'],chatSearch:['Buscar en mis chats','Search my chats','Поиск в моих чатах'],unread:['sin leer','unread','непрочитанных'],sent:['Enviado','Sent','Отправлено'],read:['Leído','Read','Прочитано'],helper:['Tu guía, Sir Purple','Your guide, Sir Purple','Твой помощник Sir Purple'],helperIntro:['¿Se te antoja algo nuevo? Yo te enseño por dónde empezar.','Ready for a new favorite? Let me show you around.','Хочешь попробовать новое? Покажу, с чего начать.'],help:['Cómo funciona','How it works','Как это работает'],step1:['Platica con el food truck','Chat with the food truck','Напиши заведению'],step1Help:['Pregunta por un platillo. Si hay degustación, recibirás una invitación aquí.','Ask about a dish. If a tasting is available, your invite arrives here.','Спроси о блюде. Если есть дегустация, приглашение придет сюда.'],step2:['Confirma y guarda tu código','Accept and keep your code','Подтверди и сохрани код'],step2Help:['Revisa lugar y horario. Toca Sí, voy y muestra tu código al recoger.','Check the place and pickup time. Accept and show your code at pickup.','Проверь место и время. Нажми Приду и покажи код при получении.'],step3:['Cuenta cómo te fue','Tell us how it was','Расскажи, как тебе'],step3Help:['Después de la entrega puedes dejar tu opinión. Cada lugar nuevo suma a tu ruta.','After pickup, leave your honest review. Each new place counts toward your route.','После выдачи оставь свой отзыв. Каждое новое место идет в зачет маршрута.'],toBadge:['para la próxima insignia','until the next badge','до следующего значка'],completed:['Ruta completada','Route completed','Маршрут пройден'],reviewHint:['Ya probaste. ¿Qué te pareció?','You tried it. How was it?','Уже попробовал. Как впечатления?'],invitationHint:['¡Te invitaron a probar!','You have a tasting invite!','Тебя пригласили на дегустацию!'],currentAvatar:['Avatar actual','Current avatar','Текущий аватар'],close:['Cerrar','Close','Закрыть'],chatLimit:['Ves los últimos 100 mensajes.','Showing the latest 100 messages.','Показаны последние 100 сообщений.'],starLabel:['estrellas','stars','звезд']});
errors.pickup=['Agrega la dirección y revisa la zona horaria.','Add the pickup address and check the time zone.','Добавь адрес и проверь часовой пояс.'];errors.time=['Ese horario no existe o se repite por el cambio de hora. Elige otra hora.','That time is skipped or repeated during a clock change. Choose another time.','Это время пропущено или повторяется при переводе часов. Выбери другое.'];
errors.avatar=['Elige una imagen JPG, PNG o WebP de hasta 5 MB.','Choose a JPG, PNG or WebP image up to 5 MB.','Выбери JPG, PNG или WebP до 5 МБ.'];

Object.assign(words,{"older": ["Ver mensajes anteriores", "Load earlier messages", "Ранние сообщения"], "connectionLost": ["Sin conexión. Tu texto sigue guardado. Intenta actualizar.", "Connection lost. Your text is saved. Try refreshing.", "Связь потеряна. Текст сохранен. Попробуй обновить."], "preferences": ["¿Qué te gusta comer?", "What do you like to eat?", "Какие блюда тебе нравятся?"], "preferencesHelp": ["Opcional, hasta 8 platillos. El negocio verá esta lista en el chat. Los corazones del menú son privados. Esto no indica alergias.", "Optional, up to 8 dishes. Share these dishes with the truck. Menu hearts stay private. This is not allergy information.", "Необязательно, до 8 блюд. Эти блюда увидит заведение в чате. Сердечки в меню видны только тебе. Это не сведения об аллергии."], "preferencesSaved": ["Favoritos guardados", "Favorites saved", "Любимые блюда сохранены"], "guestStatus": ["Degustaciones de este invitado", "This guest’s tastings", "Дегустации этого гостя"], "newGuest": ["Primera degustación", "First tasting", "Первая дегустация"], "repeatGuest": ["Ya nos ha visitado", "Returning guest", "Уже приходил"], "awayGuest": ["Hace más de 30 días", "Last visit over 30 days ago", "Не был больше 30 дней"], "favoriteDishes": ["Le gusta", "Favorites", "Любит"], "noFavorites": ["Aún no eligió favoritos", "No favorites selected yet", "Любимые блюда пока не выбраны"], "annualReport": ["Resumen del año", "Annual summary", "Отчет за год"], "reportHelp": ["Cuenta entregas confirmadas, no ventas. Una entrega equivale a una invitación.", "Counts confirmed pickups, not sales. One pickup equals one invitation.", "Считает подтвержденные выдачи, не продажи. Одна выдача равна одному приглашению."], "sentInvites": ["Invitaciones enviadas", "Invitations sent", "Приглашений отправлено"], "pickups": ["Entregas confirmadas", "Confirmed pickups", "Подтвержденных выдач"], "uniqueGuests": ["Personas atendidas", "Unique guests", "Разных гостей"], "returnVisits": ["Visitas repetidas", "Repeat visits", "Повторных визитов"], "reviewsCount": ["Opiniones de degustaciones", "Tasting reviews", "Отзывы о дегустациях"], "undated": ["Entregas anteriores sin fecha confirmada", "Earlier pickups without a confirmed date", "Ранних выдач без подтвержденной даты"], "year": ["Año", "Year", "Год"], "dishAgain": ["Ver este platillo", "View this dish", "Открыть это блюдо"], "reviewsTotal": ["opiniones compartidas", "reviews shared", "отзывов оставлено"], "visitsTotal": ["degustaciones completadas", "tastings completed", "дегустаций пройдено"]});
errors.preferences=["Elige hasta 8 platillos del menú.","Choose up to 8 menu dishes.","Выбери до 8 блюд из меню."];
let lang=new URLSearchParams(location.search).get('lang')||localStorage.getItem('fts3:'+ 'naproboo-language')||'es';if(!['es','en','ru'].includes(lang))lang='es';
document.documentElement.lang=lang==='es'?'es-US':lang;
const tr=k=>(words[k]||[k,k,k])[['es','en','ru'].indexOf(lang)]||(words[k]||[])[0]||k;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+({chat:'<path d="M20 11a8 8 0 0 1-8 8H5l-3 3V11a9 9 0 0 1 18 0Z"/><path d="M7 10h10M7 14h6"/>',visit:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',badge:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',friends:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a3 3 0 0 1 0 6M18 14a5 5 0 0 1 4 5"/>',back:'<path d="m14 5-7 7 7 7"/>',send:'<path d="m3 3 19 9-19 9 4-9Z M7 12h15"/>',moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',menu:'<path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v19M18 22V3c-4 4-4 10 0 10"/>',plus:'<path d="M12 4v16M4 12h16"/>',check:'<path d="m5 12 4 4L20 5"/>'}[name]||'')+'</svg>';
const ownerView=new URLSearchParams(location.search).get('mode')==='owner';
const placeQuery=new URLSearchParams(location.search);
const listing=placeQuery.get('listing');
const place=listing??'el-jefe';
const placeSuffix=listing===null?'':'&listing='+encodeURIComponent(listing);
const desk=ownerView&&listing!==null;
const apiPath=path=>API+path+(listing===null?'':(path.includes('?')?'&':'?')+placeSuffix.slice(1)+(desk?'&mode=owner':''));
const placeName=()=>menuInfo.name||user?.owner&&user.nick||(listing?'':'El Jefe Tacos');
const backToStudio=()=>'/studio/?lang='+lang+'&manage='+encodeURIComponent(listing);
let token=ownerView&&!desk?'':sessionStorage.getItem('fts3:'+ 'naproboo-token')||'',user=null,tab='chats',rooms=[],active=null,messages=[],invites=[],blocked=false,dishes=[],visits=[],stats={places:0,visits:0},mode='login',recovery='',theme=localStorage.getItem('fts3:'+ 'naproboo-palette')||'vanilla',sheet='',avatarChoice='',avatarImage='',chatQuery='',peerRead=0,drafts={},pollTimer,busy=false,reviewDrafts={},menuInfo={},inviteDraft={},inviteDrafts={},pendingSends={},roomVersion=0,roomLoading=false,blockedByMe=false,hasMore=false,nextBefore=null,connectionLost=false,annual=null;
const app=document.querySelector('#messenger');
const palettes=['vanilla','ube','plum','night','mango','watermelon','blueberry'];
if(!palettes.includes(theme))theme='vanilla';
const avatarCache=new Map();
const mascot=()=>'<img class="mascot" src="./sir-purple.png" alt="Sir Purple">';
function avatarHtml(kind='purple',id='',version=0,nick=''){
 if(kind==='venue'&&listing)return '<span class="avatar avatar-venue place-chat-avatar">'+esc(Array.from(placeName())[0]||'#')+'</span>';if(kind==='photo')return `<span class="avatar photo-avatar"><img data-avatar="${esc(id)}" data-version="${version}" alt="${esc(nick)}"></span>`;
 const src=kind==='taco'?MENU+'assets/visit/asada-paper.webp':kind==='sopes'?MENU+'assets/visit/sopes-paper-v2.webp':kind==='venue'?MENU+'assets/visit/el-jefe-logo.webp':kind==='lime'?null:'./sir-purple.png';
 return `<span class="avatar avatar-${esc(kind)}">${src?`<img src="${src}" alt="${esc(nick)}">`:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#88b548" stroke="#45601c"/><circle cx="24" cy="24" r="15" fill="#dbea96" stroke="#fff7ce"/><path d="M24 9v30M9 24h30M13 13l22 22M35 13 13 35" stroke="#fff7ce"/></svg>'}</span>`;
}
async function hydrateAvatars(){
 for(const img of app.querySelectorAll('img[data-avatar]')){
  const id=img.dataset.avatar,key=id+':'+img.dataset.version;
  try{
   if(!avatarCache.has(key)){
    avatarCache.set(key,fetch(apiPath('/avatar?id='+encodeURIComponent(id)),{headers:{Authorization:'Bearer '+token}}).then(async r=>{
     if(!r.ok)throw Error();
     const blob=await r.blob();
     return {src:URL.createObjectURL(blob),blob};
    }));
   }
   const entry=await avatarCache.get(key);
   img.src=entry.src;
   if(img.closest('.profile-intro')&&id===user?.id&&avatarChoice==='photo'&&!avatarImage){
    entry.match??=guestAvatars.identify(entry.blob).catch(()=>null);
    entry.match.then(name=>{
     if(!name||!img.isConnected||avatarChoice!=='photo'||avatarImage||user?.id!==id||sheet!=='profile')return;
     const option=app.querySelector('[data-avatar-choice="'+name+'"]');
     option?.classList.add('chosen');
     option?.setAttribute('aria-pressed','true');
    });
   }
  }catch{avatarCache.delete(key);img.src='./sir-purple.png'}
 }
}
function guide(text){return `<div class="guide">${mascot()}<p><strong>Sir Purple</strong>${esc(text)}</p></div>`}
function dots(count,total){return `<div class="visit-dots" aria-label="${count} / ${total}">${Array.from({length:total},(_,i)=>`<i class="${i<count?'done':''}"></i>`).join('')}</div>`}

async function api(path,body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{const r=await fetch(apiPath(path),{signal:controller.signal,method:body===undefined?'GET':'POST',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});let d;try{d=await r.json()}catch{throw new Error('unavailable')}if(!r.ok){if(r.status>=500)setConnection(true);throw new Error(d.error||'unavailable')}setConnection(false);return d}catch(e){if(e.name==='AbortError'||e instanceof TypeError){setConnection(true);throw Error('unavailable')}throw e}finally{clearTimeout(timer)}
}
function notice(k){document.querySelector('#notice').textContent=words[k]?tr(k):((errors[k]||errors.unavailable)[['es','en','ru'].indexOf(lang)]);clearTimeout(notice.timer);notice.timer=setTimeout(()=>document.querySelector('#notice').textContent='',6500)}
const menuLink=(dish='')=>MENU+'?lang='+lang+placeSuffix+(dish?'&dish='+encodeURIComponent(dish)+'#menu-items':'');
function head(){return `<header class="topbar"><a class="wordmark ms-brand" href="${menuLink()}" target="_top" aria-label="Food Truck MS · ${esc(tr('menu'))} · ${esc(placeName()||'food & friends')}"><span>Food Truck MS<small>${esc(placeName()||'food & friends')}</small></span></a><div class="top-actions"><a class="icon-button menu-return" href="${menuLink()}" target="_top" title="${tr('menu')}" aria-label="${tr('menu')}">${svg('menu')}</a><button class="icon-button palette-toggle" data-action="theme" aria-label="${tr('theme')}" title="${tr('theme')}"><span class="palette-orb"></span></button><select id="chat-language" aria-label="Language"><option value="es" ${lang==='es'?'selected':''}>Español</option><option value="en" ${lang==='en'?'selected':''}>English</option><option value="ru" ${lang==='ru'?'selected':''}>Русский</option></select>${user?`<button class="profile-toggle" data-action="profile" aria-label="${tr('profile')}">${avatarHtml(user.owner?'venue':user.avatar,user.id,user.avatar_version,user.nick)}</button>`:''}</div></header>`}
function photo(id){const d=dishes.find(d=>d.id===id);return d?new URL(d.photo,MENU).href:MENU+'assets/visit/asada-paper.webp'}
function flavorStory(day=new Date().getDay()){
 // Coordinates on the seven supplied cards in the shared 405 x 540 design.
 const corners=[[9,42],[207,42],[9,163],[207,163],[9,286],[207,286],[107,411]];
 const palette=[['#fff1dc','#17492e'],['#edffdc','#155128'],['#fff0d7','#174b2b'],['#ffe5df','#971d22'],['#e7fafa','#0b4134'],['#fff3df','#20502d'],['#ffeedc','#164629']];
 const mex=['ej-tacos','ej-quesadilla','ej-nachos','sopes','ej-torta','ej-dorados','ej-burrito','ej-huaraches','ej-asadaplate','alambres','birria','ej-veggie','ej-mulita','ej-fries','hongos','ej-birriaplate','ej-quesacombo','ej-quesabirria','pollo','asada','ej-tacocombo'];
 const costa=listing==='00000000-0000-4000-8000-000000000012';
 const familiar=costa||!listing||listing==='00000000-0000-4000-8000-000000000007';
 const pics=familiar?mex.map((name,i)=>MENU+'assets/'+(costa?'costa/'+String(i+1).padStart(2,'0')+'.webp':'visit/'+name+'-paper.webp')):[...new Set(dishes.flatMap(d=>{
  try{const u=new URL(d.photo,MENU);return d.photo&&[location.origin,HOST,new URL(MENU).origin].includes(u.origin)?[u.href]:[]}catch{return []}
 }))];
 const group=pics.length?Array.from({length:Math.min(pics.length,3)},(_,i)=>pics[(day*3+i)%pics.length]):[MENU+'messenger/sir-purple.png'];
 const [bg,ink]=palette[day];
 const [left,top]=corners[day];
 const corner=(x,y)=>'<i class="flavor-corner" aria-hidden="true" style="background-position:'+((x/379)*100)+'% '+((y/514)*100)+'%"></i>';
 return '<section class="story flavor-day" data-day="'+day+'" style="--paper:'+bg+';--salsa:'+ink+';--tile-art:url('+MENU+'assets/fts-week22.jpg)">'+
 corner(left,top)+corner(left+163,top)+corner(left,top+75)+corner(left+163,top+75)+
 '<h1>'+tr('hello')+'</h1><p>'+tr('intro')+'</p><div class="food-collage" aria-hidden="true">'+group.map(src=>'<img alt="" decoding="async" referrerpolicy="no-referrer" src="'+esc(src)+'">').join('')+'</div></section>';
}
function loginView(){return `<div class="auth">${flavorStory()}<section class="auth-form"><a class="owner-entry" href="${HOST}/studio/?owner=1&amp;intent=login&amp;lang=${lang}" target="_top">${tr('ownerLink')}</a><h2>${tr(mode==='register'?'join':mode==='recover'?'recover':'enter')}</h2><div class="tabs"><button class="${mode==='login'?'selected':''}" data-mode="login">${tr('login')}</button><button class="${mode==='register'?'selected':''}" data-mode="register">${tr('join')}</button></div><form id="auth"><label>${tr('nick')}<input name="nick" autocomplete="username" required minlength="3" maxlength="25" pattern="@?[A-Za-z0-9_]{3,24}" autocapitalize="none" spellcheck="false"><small>${tr('nickHelp')}</small></label>${mode==='recover'?`<label>${tr('recovery')}<input name="recovery" required autocomplete="off"></label>`:''}<label>${tr('password')}<input name="password" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" required minlength="12" maxlength="128"><small>${tr('passwordHelp')}</small></label><p class="error" id="auth-error" role="alert"></p><button class="primary" type="submit">${tr(mode==='register'?'join':mode==='recover'?'recover':'login')}</button></form><button class="link-button" data-mode="recover">${tr('recover')}</button><p class="muted"><small>${tr('rules')}</small></p></section></div>`}
function title(r){return r.place_id?(user.owner?'@'+r.guest_nick:r.place_name):'@'+(r.guest_id===user.id?r.peer_nick:r.guest_nick)}
function roomRow(r){const mine=r.guest_id===user.id;const kind=r.place_id&&!user.owner?'venue':mine?r.peer_avatar:r.guest_avatar;const id=mine?r.peer_id:r.guest_id,version=mine?r.peer_avatar_version:r.guest_avatar_version;return `<button class="room-row" data-room="${esc(r.id)}">${avatarHtml(kind,id,version,title(r))}<span class="room-copy"><strong>${esc(title(r))}</strong><p>${esc((r.last_kind==='invite'?tr('invite')+': ':'')+(r.last_text||tr('noMessages')))}</p></span><span class="room-meta">${r.last_at?`<time>${new Date(r.last_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</time>`:''}${r.unread?`<b class="unread" aria-label="${r.unread} ${tr('unread')}">${r.unread>99?'99+':r.unread}</b>`:''}</span></button>`}
function sidebar(){return `<aside class="sidebar"><button class="identity" data-action="profile">${avatarHtml(user.owner?'venue':user.avatar,user.id,user.avatar_version,user.nick)}<span><strong>${esc(user.owner?user.nick:'@'+user.nick)}</strong><span class="muted identity-label">${tr(user.owner?'owner':'profile')}</span></span></button><nav>${(user.owner?['chats','visits']:['chats','visits','badges','friends']).map(k=>`<button class="nav-item ${tab===k?'active':''}" data-tab="${k}">${svg(k==='chats'?'chat':k==='visits'?'visit':k==='badges'?'badge':'friends')}<span>${tr(k)}</span></button>`).join('')}</nav><button class="side-story" data-action="help">${mascot()}<strong>Sir Purple</strong><p>${tr('helperIntro')}</p><span class="text-link">${tr('help')}</span></button><div class="bottom"><p class="muted"><small>${tr('rules')}</small></p></div></aside>`}
function inboxHtml(){return rooms.length?`<label class="chat-search"><input id="chat-search" placeholder="${tr('chatSearch')}" aria-label="${tr('chatSearch')}" value="${esc(chatQuery)}"></label><div class="room-list" id="room-list">${rooms.filter(r=>title(r).toLowerCase().includes(chatQuery.toLowerCase())).map(roomRow).join('')}</div>`:`<div class="empty">${svg('chat')}<h3>${tr(user.owner?'ownerEmpty':'empty')}</h3><p>${tr(user.owner?'ownerEmptyHelp':'emptyText')}</p></div>`}
function placeInbox() {
 const inbox=document.querySelector('#inbox-rooms');
 const banner=inbox?.parentElement.querySelector('.wide-banner');
 if(!banner)return;
 if(rooms.length && inbox.nextElementSibling!==banner)inbox.after(banner);
 else if(!rooms.length && banner.nextElementSibling!==inbox)banner.after(inbox);
}
function updateInbox(next) {
  const changed = JSON.stringify(rooms) !== JSON.stringify(next);
  rooms = next;
  const inbox = document.querySelector('#inbox-rooms');
  if (!changed || !inbox) return;
  const list = inbox.querySelector('#room-list');
  if (list && rooms.length) {
    list.innerHTML = rooms.filter(r => title(r).toLowerCase().includes(chatQuery.toLowerCase())).map(roomRow).join('');
  } else {
    inbox.innerHTML = inboxHtml();
  }
  placeInbox();
  hydrateAvatars();
}
function chatsView(){return `${desk?`<a class="secondary" href="${backToStudio()}">${esc(({ru:'В кабинет',es:'Mi negocio',en:'Dashboard'})[lang])}</a>`:''}${listing?`<h2 class="place-chat-name">${esc(placeName())}</h2>`:''}<div class="section-heading"><h2>${tr(user.owner?'owner':'chats')}</h2>${user.owner?'':`<button class="icon-button" data-tab="friends" aria-label="${tr('newChat')}">${svg('plus')}</button>`}</div>${user.owner?'':`<section class="wide-banner"><div><h2>${tr('hello')}</h2><p>${tr('small')}</p><button class="primary yellow" data-place="${esc(place)}">${tr('writeTruck')}</button> <button class="secondary" data-tab="friends">${tr('findFriend')}</button></div><img alt="Tacos" src="${MENU}assets/visit/asada-paper.webp"></section>`}<section id="tacoClub"></section>${communityLinks()}<div id="inbox-rooms">${inboxHtml()}</div><button class="help-card" data-action="help">${mascot()}<span><strong>Sir Purple</strong><span>${tr('help')}</span></span>${svg('plus')}</button>${user.owner?`<details class="owner-tools"><summary>${tr('redeem')}</summary><form id="redeem"><label>${tr('showCode')}<input name="code" required maxlength="24" autocomplete="off"></label><button class="primary">${tr('redeem')}</button></form></details><button class="secondary" data-action="reports">${tr('moderation')}</button><div id="reports"></div>`:''}`}
function state(i){return ['invited','accepted'].includes(i.state)&&i.expires*1000<Date.now()?'expired':i.state}
function datetime(n,zone='America/Los_Angeles'){return new Date(n*1000).toLocaleString({es:'es-US',en:'en-US',ru:'ru-RU'}[lang],{timeZone:zone,timeZoneName:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function inviteCard(i){const s=state(i),review=reviewDrafts[i.id]||{text:i.review||'',rating:String(i.rating||'')};return `<article class="invite-card" data-invite-id="${i.id}" data-state="${s}" data-expires="${i.expires}">${guide(tr(s==='visited'?'reviewHint':'invitationHint'))}${user.owner&&i.expires>Date.now()/1000?'<button type="button" class="secondary" data-share-event="'+esc(i.id)+'">'+feedNames.tastings+'</button>':''}<div class="ticket"><img src="${esc(i.photo||photo(i.dish_id))}" alt="${esc(i.title)}"><div class="invite-body"><span class="pill">${svg(s==='visited'?'check':'visit')}${tr(s)}</span><h3>${esc(i.title)}</h3><p>${esc(i.place_name||placeName())}<br>${datetime(i.starts,i.zone)}<br>${tr('until')} ${datetime(i.expires,i.zone)}</p>${i.location?`<div class="pickup-address"><strong>${tr('pickup')}</strong><p>${esc(i.location)}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(i.location)}" target="_blank" rel="noopener noreferrer">${tr('map')}</a></div>`:''}${!user.owner&&s==='invited'?`<div class="invite-actions"><button class="primary" data-accept="${i.id}">${tr('accept')}</button><button class="secondary" data-decline="${i.id}">${tr('decline')}</button></div>`:''}${!user.owner&&s==='accepted'?`<strong>${tr('showCode')}</strong><code class="code">${esc((i.code||'').match(/.{1,4}/g)?.join(' ')||'')}</code><p class="muted">${tr('codeHelp')}</p><button class="link-button" data-decline="${i.id}">${tr('decline')}</button>`:''}${s==='visited'?`${i.rating?`<p>${'★'.repeat(i.rating)} ${esc(i.review||'')}</p>`:''}${!user.owner?`<form class="review-form" data-review="${i.id}"><fieldset class="rating-stars"><legend>${tr('review')}</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating" value="${n}" ${String(review.rating)===String(n)?'checked':''} required aria-label="${n} ${tr('starLabel')}"><span aria-hidden="true">☆</span></label>`).join('')}</fieldset><textarea name="text" maxlength="500" aria-label="${tr('review')}">${esc(review.text)}</textarea><p><small>${tr('reviewHelp')}</small></p><button class="primary">${tr('reviewSave')}</button></form><a class="link-button" target="_top" href="${menuLink(i.dish_id)}" data-menu-dish="${esc(i.dish_id)}">${tr('dishAgain')}</a>`:''}`:''}</div></div></article>`}
function threadView(){return `<section class="thread"><header class="thread-top"><button class="icon-button" data-action="back" aria-label="${tr('back')}">${svg('back')}</button><div><h2>${esc(title(active))}</h2><small>${active.place_id?tr('invite'):tr('privacy')}</small></div><div class="safety">${!active.place_id?`<button data-action="block">${tr(blockedByMe?'unblock':'block')}</button>`:''}<button data-action="report">${tr('report')}</button></div></header>${user.owner?`${guestStatusHtml(active)}<details class="owner-tools"><summary>${tr('createInvite')}</summary><form id="invite"><label>${tr('dish')}<select name="dish">${dishes.filter(d=>d.category!=='bebidas').map(d=>`<option value="${esc(d.id)}" ${inviteDraft.dish===d.id?'selected':''}>${esc(d.name)}</option>`).join('')}</select></label><label>${tr('pickup')}<textarea name="location" required minlength="6" maxlength="240">${esc(inviteDraft.location??menuInfo.address??'')}</textarea><small>${tr('pickupHelp')}</small></label><label>${tr('zone')}<select name="zone">${zoneOptions()}</select></label><label>${tr('from')}<input type="datetime-local" name="starts" value="${esc(inviteDraft.starts||'')}" required></label><label>${tr('until')}<input type="datetime-local" name="expires" value="${esc(inviteDraft.expires||'')}" required></label><button class="primary">${tr('create')}</button></form></details>`:''}<div class="timeline" id="timeline">${timelineHtml()}</div>${blocked?`<p>${tr('blocked')}</p>`:`<form class="composer" id="compose" novalidate><textarea name="text" maxlength="2000" required rows="1" placeholder="${tr('message')}" aria-label="${tr('message')}">${esc(drafts[active.id]||'')}</textarea><button class="primary" aria-label="${tr('send')}">${svg('send')}<span class="send-label">${tr('send')}</span></button></form>`}</section>`}
function timelineHtml(){const events=[...messages.map(m=>({at:m.created,id:m.id,html:messageHtml(m)})),...invites.map(i=>({at:i.created,id:i.id,html:inviteCard(i)}))].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));return (hasMore?`<button class="secondary load-older" data-action="older">${tr('older')}</button>`:'')+(events.length?events.map(x=>x.html).join(''):`<div class="empty">${guide(tr('emptyText'))}<h3>${tr('noMessages')}</h3>${!user.owner?`<button class="secondary" data-quick="greeting">${tr('greeting')}</button> <button class="secondary" data-quick="allergen">${tr('allergen')}</button>`:''}</div>`)}
function messageHtml(m){return `<div class="bubble ${m.sender===user.id?'mine':''}">${esc(m.text)}<time>${new Date(m.created).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}${m.sender===user.id?` <span class="message-state ${peerRead>=m.created?'read':''}" aria-label="${tr(peerRead>=m.created?'read':'sent')}" title="${tr(peerRead>=m.created?'read':'sent')}">${peerRead>=m.created?'✓✓':'✓'}</span>`:''}</time></div>`}

function visitsView(){return `<div class="section-heading"><h2>${tr('visits')}</h2><button class="icon-button" data-action="refresh" aria-label="${tr('refresh')}">${svg('visit')}</button></div>${user.owner?summaryHtml()+'<div data-karma></div>':''}${visits.length?`<div class="visits-grid">${visits.map(inviteCard).join('')}</div>`:`<div class="empty">${svg('visit')}<h2>${tr(user.owner?'ownerNoVisits':'noVisits')}</h2><p>${tr(user.owner?'ownerNoVisitsHelp':'noVisitsHelp')}</p>${user.owner?`<button class="primary" data-tab="chats">${tr('chats')}</button>`:`<button class="primary" data-place="${esc(place)}">${tr('start')}</button>`}</div>`}`}
function badgesView(){const goal=stats.places<5?5:10,remaining=Math.max(0,goal-stats.places);return `<div class="section-heading"><h2>${tr('passport')}</h2>${svg('badge')}</div><div data-karma></div><section class="passport-hero">${mascot()}<div><span class="eyebrow">SIR PURPLE CLUB</span><h1>${Math.min(stats.places,goal)} <span>/ ${goal}</span></h1><p>${tr('progress')}</p>${dots(Math.min(stats.places,goal),goal)}<p class="next-badge">${remaining?`${remaining} ${tr('toBadge')}`:tr('completed')}</p></div></section><progress class="progress-track" max="${goal}" value="${Math.min(stats.places,goal)}" aria-label="${tr('progress')}"></progress><div class="badges">${[1,5,10].map(n=>`<article class="badge ${stats.places>=n?'earned':''}"><span class="enamel-pin">${n===5?mascot():svg(n===1?'menu':'badge')}</span><h3>${tr('badge'+n)}</h3><p>${Math.min(stats.places,n)} / ${n}</p></article>`).join('')}</div><p class="muted">${tr('visits')} ${stats.visits||0} · ${clubText('Reseñas','Reviews','Отзывы')} ${stats.reviews||0}</p><p class="muted badge-note">${tr('reviewHelp')}</p><p class="muted">${tr('badgeNote')}</p>`}
function friendsView(){return `<h2>${tr('friends')}</h2><p>${tr('find')}</p><form id="search" class="search-form"><input name="nick" required minlength="3" maxlength="24" placeholder="@nick" aria-label="${tr('nick')}" autocapitalize="none"><button class="primary">${tr('search')}</button></form><p class="muted">${tr('privacy')}</p><div id="people"></div><div class="room-list">${rooms.filter(r=>!r.place_id).map(roomRow).join('')}</div>`}
function sheetHtml(){if(!sheet)return '';return `<dialog class="sheet" aria-labelledby="sheet-title"><div class="sheet-top"><h2 id="sheet-title">${tr(sheet==='profile'?'profile':sheet==='theme'?'themes':'help')}</h2><button class="icon-button" data-action="close-sheet" aria-label="${tr('close')}">×</button></div><div class="sheet-body">${sheet==='theme'?`<div class="palette-grid">${palettes.map(p=>`<button class="palette-card theme-${p} ${theme===p?'chosen':''}" data-palette="${p}" aria-pressed="${theme===p}"><span class="palette-demo"><i></i><i></i><i></i></span><strong>${tr(p)}</strong></button>`).join('')}</div>`:sheet==='profile'?`<div class="profile-intro">${avatarHtml(user.owner?'venue':user.avatar,user.id,user.avatar_version,user.nick)}<div><strong>${esc(user.owner?user.nick:'@'+user.nick)}</strong><small>${tr('privacy')}</small></div></div>${!user.owner?`<div class="guest-mosaic" data-portrait></div><form id="profile"><h3>${tr('avatar')}</h3><p class="muted">${tr('avatarHelp')}</p><div class="avatar-options">${guestAvatars.names.map(a=>`<button type="button" class="avatar-option ${avatarChoice===a?'chosen':''}" data-avatar-choice="${a}" aria-label="${guestAvatars.label(a,lang)}" aria-pressed="${avatarChoice===a}"><img class="avatar" alt="" src="${guestAvatars.src(a)}"></button>`).join('')}${['purple','taco','sopes','lime'].map(a=>`<button type="button" data-avatar-choice="${a}" class="avatar-option ${avatarChoice===a?'chosen':''}" aria-label="${a==='purple'?'Sir Purple':a}" aria-pressed="${avatarChoice===a}">${avatarHtml(a)}</button>`).join('')}</div><label class="photo-upload">${tr('upload')}<input id="avatar-file" type="file" accept="image/jpeg,image/png,image/webp"><small>${tr('photoHelp')}</small></label><img id="avatar-preview" class="avatar-preview" ${avatarImage?`src="${avatarImage}"`:''} alt="${tr('currentAvatar')}" ${avatarImage?'':'hidden'}>${preferencesHtml()}</form>`:''}<button class="link-button" data-action="logout">${tr('out')}</button>`:`${guide(tr('helperIntro'))}<ol class="guide-steps">${[1,2,3].map(n=>`<li><span>${n}</span><div><strong>${tr((user.owner?'ownerStep':'step')+n)}</strong><p>${tr((user.owner?'ownerStep':'step')+n+'Help')}</p></div></li>`).join('')}</ol><button class="primary" data-action="close-sheet">${tr('close')}</button>`}</div>${sheet==='profile'&&!user.owner?`<div class="sheet-actions"><button class="primary" type="submit" form="profile" id="profile-save">${tr('save')}</button></div>`:''}</dialog>`}
function clearSession(expired=false){
 // Expiration conceals the thread immediately. Only the same signed-in
 // identity at the same location can restore the unsent form on re-entry.
 const storageKey='fts3:naproboo-token';
 try{
  if(user&&!expired)sessionStorage.removeItem('fts3:'+draftKey());
  if(sessionStorage.getItem(storageKey)===token)sessionStorage.removeItem(storageKey);
 }catch{}
 roomVersion++;roomLoading=false;rooms=[];visits=[];messages=[];invites=[];reviewDrafts={};inviteDrafts={};pendingSends={};annual=null;token='';user=null;
 active=null;recovery='';drafts={};sheet='';inviteDraft={};chatQuery='';tab='chats';stats={places:0,visits:0};
 avatarCache.forEach(async p=>{try{URL.revokeObjectURL((await p).src)}catch{}});avatarCache.clear();render();}
async function signIn(result){
  token=result.token;sessionStorage.setItem('fts3:'+ 'naproboo-token',token);
  recovery=result.recovery||'';user=result.user;
  if(recovery)render();
  if(listing){try{user=(await api('/me')).user}catch{if(!recovery){user=null;throw Error('unavailable')}}}
  restoreDrafts();render();await syncInbox()
}
function render(){
 // Keep the live sign-in inputs when a language or theme redraws the same form.
 // Never copy credentials into markup or storage, or carry them into another mode.
 const oldAuth=app.querySelector('#auth');
 app.innerHTML=`<div class="shell theme-${theme}">${head()}${recovery?`<section class="recovery"><h2>${tr('recovery')}</h2><p>${tr('recoveryHelp')}</p><code>${esc(recovery)}</code><p><button class="primary" data-action="saved">${tr('saved')}</button></p></section>`:!user?(desk?'<p class="place-auth"><a href="'+backToStudio()+'">'+esc(({ru:'Войти через кабинет владельца',es:'Entrar desde mi negocio',en:'Sign in through your dashboard'})[lang])+'</a></p>':loginView()):`<div class="app-layout">${sidebar()}<main class="content">${roomLoading?`<p role="status">${tr('loading')}</p>`:active?threadView():tab==='chats'?chatsView():tab==='visits'?visitsView():tab==='badges'?badgesView():friendsView()}</main></div>`}${sheetHtml()}<p id="connection-status" class="connection-status" role="status" ${connectionLost?'':'hidden'}>${tr('connectionLost')}</p></div>`;
 const auth=app.querySelector('#auth');
 if(auth){
  auth.dataset.mode=mode;
  if(oldAuth?.dataset.mode===mode){
   if(oldAuth.dataset.signup==='2')auth.dataset.signup='2';
   for(const input of oldAuth.querySelectorAll('input[name]')){
    auth.elements.namedItem(input.name)?.replaceWith(input);
   }
  }
  if(mode!=='recover'&&(!ownerView||desk))window.ftsIdentity?.({
   after:auth,base:API,lang,isBusy:()=>busy,onLogin:signIn
  });
 }
 if(!ownerView&&auth&&mode==='login')window.ftsPhoneAccess?.({
  after:auth,lang,onLogin:async result=>{
   try{await signIn(result)}catch{notice('unavailable')}
  }
 });
 if(!ownerView&&sheet==='profile'&&user&&!user.owner)window.ftsPhoneAccess?.({
  after:app.querySelector('.profile-intro'),lang,token,onSignedOut:clearSession
 });
 placeInbox();showClub();mountKarma();if(sheet==='profile'&&window.top===window){
 const row=document.createElement('div');row.className='alert-options';
 app.querySelector('.profile-intro')?.after(row);serviceAlerts.mountPush(row);
}if(sheet)document.querySelector('dialog.sheet')?.showModal();
 if(sheet==='profile'&&token&&!user?.owner){const original=token;window.ftsCountry?.mount(app.querySelector('#sheet-title'),{base:API.startsWith('http')?HOST:'',lang,token,current:()=>token===original&&sheet==='profile'})}
 if(user&&!ownerView&&!recovery&&!sheet&&listing&&placeQuery.get('channel')==='tastings'){
   const button=app.querySelector('[data-channel="tastings"]');
   if(button){
    placeQuery.delete('channel');
    const clean=new URL(location.href);clean.searchParams.delete('channel');history.replaceState(history.state,'',clean);
    button.click();
   }
 }
 hydrateAvatars();document.documentElement.lang=lang==='es'?'es-US':lang;if(active){const el=document.querySelector('#timeline');if(el)el.scrollTop=el.scrollHeight}}
async function loadRooms(){rooms=(await api('/rooms')).rooms}
async function loadVisits(){const d=await api('/visits');visits=d.visits;stats=d.stats;if(user.owner)annual=await api('/summary?year='+(annual?.year||new Date().getFullYear()))}
async function openRoom(id){
 const version=++roomVersion;roomLoading=true;render();
 try{const list=(await api('/rooms')).rooms;if(version!==roomVersion)return;const next=list.find(r=>r.id===id);if(!next)throw Error('access');const d=await api('/messages?room='+encodeURIComponent(id));if(version!==roomVersion)return;
 rooms=list;active=next;messages=d.messages;invites=d.invites;peerRead=d.read_ms||0;blocked=d.blocked;blockedByMe=d.blocked_by_me;hasMore=d.has_more;nextBefore=d.next_before;inviteDraft=inviteDrafts[id]||{};roomLoading=false;render();await markRead(id,[...messages,...invites]);
 }finally{if(version===roomVersion && roomLoading){roomLoading=false;render()}}
}
async function markRead(id=active?.id,events=[...messages,...invites]){if(id&&events.length&&!document.hidden)await api('/read',{room:id,last:Math.max(...events.map(m=>m.created))})}
async function refresh(){if(active){await openRoom(active.id)}else{await loadRooms();await loadVisits();render()}}
const zones={'America/Los_Angeles':'Pacific · Los Angeles','America/Denver':'Mountain · Denver','America/Phoenix':'Arizona · Phoenix','America/Chicago':'Central · Chicago','America/New_York':'Eastern · New York','America/Anchorage':'Alaska · Anchorage','Pacific/Honolulu':'Hawaii · Honolulu'};
function zoneOptions(){const defaults={phx:'America/Phoenix',den:'America/Denver',dfw:'America/Chicago',iah:'America/Chicago',ord:'America/Chicago',atl:'America/New_York',mia:'America/New_York',nyc:'America/New_York',bos:'America/New_York',hnl:'Pacific/Honolulu',anc:'America/Anchorage'};const selected=inviteDraft.zone||menuInfo.point?.zone||defaults[menuInfo.weatherStation]||'America/Los_Angeles';return Object.entries(zones).map(([k,v])=>`<option value="${k}" ${selected===k?'selected':''}>${v}</option>`).join('')}
function wallTime(value,zone){
 if(!zones[zone]||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))throw Error('time');
 const [y,m,d,h,n]=value.match(/\d+/g).map(Number),nominal=Date.UTC(y,m-1,d,h,n);const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const offsets=new Set();for(const delta of [-86400000,0,86400000]){const at=nominal+delta,parts=Object.fromEntries(fmt.formatToParts(at).map(p=>[p.type,p.value]));offsets.add(Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute)-at)}
 const hits=[...offsets].map(off=>nominal-off).filter(at=>fmt.format(at).replace(' ','T')===value);if(hits.length!==1)throw Error('time');return hits[0]/1000;
}
function rememberForm(e){const form=e.target.closest('form');if(form?.dataset.review)reviewDrafts[form.dataset.review]=Object.fromEntries(new FormData(form));if(form?.id==='invite'&&active){inviteDraft=Object.fromEntries(new FormData(form));inviteDrafts[active.id]=inviteDraft}if(form?.id==='compose'&&active)drafts[active.id]=e.target.value;persistDrafts()}
app.addEventListener('input',rememberForm);app.addEventListener('change',rememberForm);
app.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&(a.href===menuLink()||a.dataset.menuDish)&&window.parent!==window&&location.origin===new URL(MENU).origin){e.preventDefault();window.parent.postMessage({type:'naproboo-close',dish:a.dataset.menuDish||''},location.origin)}});
app.addEventListener('input',e=>{if(e.target.closest('#compose')&&active)drafts[active.id]=e.target.value;if(e.target.id==='chat-search'){chatQuery=e.target.value;document.querySelector('#room-list').innerHTML=rooms.filter(r=>title(r).toLowerCase().includes(chatQuery.toLowerCase())).map(roomRow).join('');hydrateAvatars()}});
app.addEventListener('change',async e=>{if(e.target.id==='avatar-file'){try{const file=e.target.files[0];if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('avatar');const bitmap=await createImageBitmap(file);if(bitmap.width>12000||bitmap.height>12000){bitmap.close();throw Error('avatar')}const canvas=document.createElement('canvas');canvas.width=canvas.height=192;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff8ef';ctx.fillRect(0,0,192,192);const edge=Math.min(bitmap.width,bitmap.height);ctx.drawImage(bitmap,(bitmap.width-edge)/2,(bitmap.height-edge)/2,edge,edge,0,0,192,192);bitmap.close();avatarImage=canvas.toDataURL('image/jpeg',.85);avatarChoice='photo';const preview=document.querySelector('#avatar-preview');preview.src=avatarImage;preview.hidden=false;document.querySelectorAll('.avatar-option').forEach(x=>{x.classList.remove('chosen');x.setAttribute('aria-pressed','false')})}catch{notice('avatar')}return}if(e.target.id==='chat-language'){lang=e.target.value;channelLanguage();localStorage.setItem('fts3:'+ 'naproboo-language',lang);render()}});
app.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.type==='submit'&&b.closest('form'))return;try{
 if(b.dataset.palette){theme=b.dataset.palette;localStorage.setItem('fts3:'+ 'naproboo-palette',theme);render();return}if(b.dataset.avatarChoice){avatarChoice=b.dataset.avatarChoice;avatarImage='';document.querySelectorAll('.avatar-option').forEach(x=>{x.classList.toggle('chosen',x===b);x.setAttribute('aria-pressed',String(x===b))});const preview=document.querySelector('#avatar-preview');preview.hidden=!guestAvatars.names.includes(avatarChoice);if(!preview.hidden)preview.src=guestAvatars.src(avatarChoice);return}
 if(b.dataset.mode){
  const next=b.dataset.mode;
  if(!ownerView&&(/\/messenger\/(index\.html)?$/).test(location.pathname)&&['register','recover'].includes(next)){
   location.assign('../access.html?role=guest&from=chat&intent='+next+'&lang='+lang+placeSuffix+(placeQuery.get('channel')==='tastings'?'&channel=tastings':''));return
  }
  mode=next;render();return
 }if(b.dataset.tab){roomVersion++;roomLoading=false;tab=b.dataset.tab;active=null;await loadRooms();if(['visits','badges'].includes(tab))await loadVisits();render();return}
 if(b.dataset.room){await openRoom(b.dataset.room);return}if(b.dataset.place||b.dataset.peer){const d=await api('/rooms',b.dataset.place?{place:b.dataset.place}:{peer:b.dataset.peer});await openRoom(d.room.id);return}
 if(b.dataset.accept){await api('/accept',{id:b.dataset.accept});await refresh();return}if(b.dataset.decline){await api('/decline',{id:b.dataset.decline});await refresh();return}
 if(b.dataset.quick){drafts[active.id]=tr(b.dataset.quick);document.querySelector('#compose textarea').value=drafts[active.id];document.querySelector('#compose textarea').focus();return}
 switch(b.dataset.action){case'theme':sheet='theme';render();break;case'profile':sheet='profile';avatarChoice=user.avatar||'purple';avatarImage='';render();break;case'help':sheet='help';render();break;case'close-sheet':sheet='';render();break;case'saved':recovery='';tab='chats';render();break;case'back':roomVersion++;roomLoading=false;active=null;await loadRooms();render();break;case'logout':await api('/logout',{});clearSession();break;case'refresh':await refresh();break;case'older':await loadOlder();break;case'block':await api('/block',{room:active.id,block:!blockedByMe});await openRoom(active.id);break;case'report':{const reason=prompt(tr('reportWhy'));if(reason){await api('/report',{room:active.id,reason});notice('reportSent')}break}case'reports':{const d=await api('/reports');document.querySelector('#reports').innerHTML=d.reports.length?d.reports.map(r=>`<p class="notice-inline">${esc(r.reason)}</p>`).join(''):`<p>${tr('emptyReports')}</p>`;break}}
 }catch(e){notice(e.message)}});
app.addEventListener('submit',async e=>{e.preventDefault();const f=e.target;if(busy)return;busy=true;const button=e.submitter||f.querySelector('button[type=submit],button:not([type])');if(button)button.disabled=true;const d=Object.fromEntries(new FormData(f)),submittedRoom=active?.id;try{
 if(f.id==='profile'){const result=await api('/profile',await guestAvatars.payload(avatarChoice,avatarImage));user=result.user;if(f.querySelector('[name=favorites]')){const prefs=await api('/preferences',{favorites:new FormData(f).getAll('favorites')});user=prefs.user;}sheet='';render();notice('profileSaved')}
 if(f.id==='auth'){d.nick=d.nick.trim().replace(/^@/,'');await signIn(await api('/'+mode,d))}
 if(f.id==='compose'){
  if(!d.text.trim()){notice('emptyPost');f.querySelector('textarea').focus();return}
  const attempt=pendingSends[submittedRoom]?.text===d.text?pendingSends[submittedRoom]:{text:d.text,key:crypto.randomUUID()};pendingSends[submittedRoom]=attempt;persistDrafts();
  await api('/messages',{room:submittedRoom,text:d.text,client_key:attempt.key});
  if(pendingSends[submittedRoom]!==attempt)return;
  delete pendingSends[submittedRoom];
  if(drafts[submittedRoom]===d.text)drafts[submittedRoom]='';
  persistDrafts();
  if(active?.id===submittedRoom&&!roomLoading){
   const session=token;
   try{await openRoom(submittedRoom)}
   catch{if(session===token&&active?.id===submittedRoom){setConnection(true);notice('messageSent')}}
   if(active?.id===submittedRoom&&!roomLoading)document.querySelector('#compose textarea')?.focus();
  }
 }
 if(f.id==='search'){const result=await api('/people?nick='+encodeURIComponent(d.nick.replace(/^@/,'')));document.querySelector('#people').innerHTML=result.people.length?result.people.map(p=>`<div class="room-row">${avatarHtml(p.avatar,p.id,p.avatar_version,p.nick)}<strong>@${esc(p.nick)}</strong><button class="primary" data-peer="${esc(p.id)}">${tr('write')}</button></div>`).join(''):`<p>${tr('none')}</p>`;hydrateAvatars()}
 if(f.id==='invite'){
  if(!submittedRoom||roomLoading||!user)throw Error('unavailable');
  const payload={room:submittedRoom,dish:d.dish,starts:wallTime(d.starts,d.zone),expires:wallTime(d.expires,d.zone),location:d.location,zone:d.zone};
  const slot='invite:'+submittedRoom,signature=JSON.stringify(payload),original=inviteDrafts[submittedRoom];
  const attempt=pendingSends[slot]?.signature===signature?pendingSends[slot]:{signature,key:crypto.randomUUID()};
  pendingSends[slot]=attempt;persistDrafts();
  await api('/invites',{...payload,client_key:attempt.key});
  if(pendingSends[slot]!==attempt)return;
  delete pendingSends[slot];
  const unchanged=inviteDrafts[submittedRoom]===original;
  if(unchanged)delete inviteDrafts[submittedRoom];
  persistDrafts();
  const session=token;
  if(unchanged&&active?.id===submittedRoom&&!roomLoading){
   inviteDraft={};
   try{await openRoom(submittedRoom)}
   catch{if(session===token&&active?.id===submittedRoom)setConnection(true)}
  }
  if(session===token)notice('inviteSent')
 }
 if(f.id==='summary'){annual=await api('/summary?year='+encodeURIComponent(d.year));render()}
 if(f.id==='redeem'){await api('/redeem',{code:d.code});f.reset();notice('redeemed')}
 if(f.dataset.review){await api('/review',{id:f.dataset.review,rating:Number(d.rating),text:d.text});delete reviewDrafts[f.dataset.review];persistDrafts();await refresh();notice('reviewSaved')}
 }catch(err){if(f.id==='auth')document.querySelector('#auth-error').textContent=(errors[err.message==='credentials'&&mode==='login'?'loginFailed':err.message]||errors.unavailable)[['es','en','ru'].indexOf(lang)];else notice(err.message)}finally{busy=false;if(button)button.disabled=false}});
async function syncInbox() {
  const identity = user.id;
  const version = roomVersion;
  try {
    const result = await api('/rooms');
    if (user?.id === identity && roomVersion === version) updateInbox(result.rooms);
  } catch (error) {
    if (user?.id === identity) notice(error.message);
  }
}
async function loadCatalog() {
  try {
    const response = await fetch((API.startsWith('http') ? HOST : '') + '/api/menu'+(listing?'?listing='+encodeURIComponent(listing):''), {signal: AbortSignal.timeout(12000)});
    if (!response.ok) return;
    menuInfo = await response.json();
    dishes = menuInfo.dishes || [];
    if(listing){menuInfo.address=menuInfo.location;
     for(const d of dishes)if(d.photo)d.photo=new URL(d.photo,HOST+'/studio/').href;
    }
  } catch { /* The catalog is optional for messaging. */ }
}
async function boot() {
  if(listing!==null)await loadCatalog();else loadCatalog();
  const initialToken = token;
  if (!token && !ownerView) render();
  try {
    const current = (await api('/me')).user;
    if (current && !user && token === initialToken) {
      user = current;
      if(!ownerView&&placeQuery.get('profile')==='1'){
        sheet='profile';avatarChoice=user.avatar||'purple';avatarImage='';
      }
      restoreDrafts();
      render();
      await syncInbox();
    }
  } catch (error) {
    if (!user && (initialToken || ownerView)) {
      if(initialToken && token===initialToken && error.message==='signin')clearSession(true);
      else {render();if(error.message!=='signin')notice(error.message)}
    }
  }
  pollTimer = setInterval(poll, 5000);
  setInterval(refreshExpired, 1000);
}
async function poll(){
 if(!user||document.hidden||busy||sheet||roomLoading||document.activeElement?.closest('.review-form'))return;
 const version=roomVersion,identity=user.id,session=token;
 try{
  if(!active){const next=(await api('/rooms')).rooms;if(version!==roomVersion||identity!==user?.id||active)return;updateInbox(next);return}
  const id=active.id;const d=await api('/messages?room='+encodeURIComponent(id));if(active?.id!==id||version!==roomVersion||identity!==user?.id)return;
  const nextMessages=mergeEvents(messages,d.messages),nextInvites=mergeEvents(invites,d.invites);
  if(JSON.stringify([nextMessages,nextInvites,d.blocked,d.read_ms,d.blocked_by_me])!==JSON.stringify([messages,invites,blocked,peerRead,blockedByMe])){
   messages=nextMessages;invites=nextInvites;peerRead=d.read_ms||0;const changed=blocked!==d.blocked||blockedByMe!==d.blocked_by_me;blocked=d.blocked;blockedByMe=d.blocked_by_me;
   if(changed)render();else{const el=document.querySelector('#timeline');if(el){const bottom=el.scrollHeight-el.scrollTop-el.clientHeight<80;el.innerHTML=timelineHtml();if(bottom)el.scrollTop=el.scrollHeight}}
   await markRead(id,[...messages,...invites]);
  }
 }catch(error){if(error.message==='signin'&&identity===user?.id&&session===token)clearSession(true)}
}

function setConnection(lost){connectionLost=lost;const el=document.querySelector('#connection-status');if(el){el.hidden=!lost;el.textContent=tr('connectionLost')}}
function draftKey(){return 'naproboo-drafts:'+user.id+placeSuffix}
function persistDrafts(){if(!user)return;try{sessionStorage.setItem('fts3:'+ draftKey(),JSON.stringify({drafts,reviewDrafts,inviteDrafts,pendingSends}))}catch{}}
function restoreDrafts(){drafts={};reviewDrafts={};inviteDrafts={};pendingSends={};try{const data=JSON.parse(sessionStorage.getItem('fts3:'+ draftKey())||'{}');for(const key of ['drafts','reviewDrafts','inviteDrafts','pendingSends'])if(!data[key]||typeof data[key]!=='object'||Array.isArray(data[key]))data[key]={};({drafts,reviewDrafts,inviteDrafts,pendingSends}=data)}catch{}}
function mergeEvents(old,next){return [...new Map([...old,...next].map(x=>[x.id,x])).values()].sort((a,b)=>a.created-b.created)}
async function loadOlder(){if(!active||!hasMore)return;const id=active.id,version=roomVersion,el=document.querySelector('#timeline'),height=el.scrollHeight,top=el.scrollTop;const d=await api('/messages?room='+encodeURIComponent(id)+'&before='+nextBefore);if(active?.id!==id||version!==roomVersion)return;messages=mergeEvents(messages,d.messages);invites=mergeEvents(invites,d.invites);hasMore=d.has_more;nextBefore=d.next_before;el.innerHTML=timelineHtml();el.scrollTop=top+el.scrollHeight-height}
function refreshExpired(){if(document.hidden||sheet)return;app.querySelectorAll('.invite-card[data-state="invited"],.invite-card[data-state="accepted"]').forEach(el=>{if(Number(el.dataset.expires)*1000>Date.now())return;const i=[...invites,...visits].find(x=>x.id===el.dataset.inviteId);if(i)el.outerHTML=inviteCard(i)})}
function favorites(value){try{const result=typeof value==='string'?JSON.parse(value):value;return Array.isArray(result)?result:[]}catch{return []}}
function preferencesHtml(){const selected=favorites(user.favorites);return `<fieldset class="favorites"><legend>${tr('preferences')}</legend><p class="muted">${tr('preferencesHelp')}</p><div class="favorites-grid">${dishes.filter(d=>d.category!=='bebidas').map(d=>`<label><input type="checkbox" name="favorites" value="${esc(d.id)}" ${selected.includes(d.id)?'checked':''}>${esc(d.name)}</label>`).join('')}</div></fieldset>`}
function guestStatusHtml(r){const count=r.guest_visits||0,away=r.guest_last_visit&&Date.now()/1000-r.guest_last_visit>2592000;const names=favorites(r.guest_favorites).map(id=>dishes.find(d=>d.id===id)?.name).filter(Boolean);return `<section class="guest-summary"><strong>${tr('guestStatus')}: ${tr(!count?'newGuest':away?'awayGuest':'repeatGuest')}</strong><p>${count} ${tr('visitsTotal')}</p><p>${tr('favoriteDishes')}: ${esc(names.join(', ')||tr('noFavorites'))}</p></section>`}
function summaryHtml(){if(!annual)return '';return `<section class="annual-summary"><h3>${tr('annualReport')}</h3><form id="summary"><label>${tr('year')}<input name="year" type="number" min="2020" max="2100" value="${annual.year}" required></label><button class="secondary">${tr('refresh')}</button></form><p class="muted">${tr('reportHelp')}</p><dl>${[['sentInvites','sent'],['pickups','pickups'],['uniqueGuests','guests'],['returnVisits','repeat_visits'],['reviewsCount','reviews']].map(([label,key])=>`<div><dt>${tr(label)}</dt><dd>${annual[key]}</dd></div>`).join('')}</dl>${annual.undated?`<p>${tr('undated')}: ${annual.undated}</p>`:''}</section>`}
app.addEventListener('change',e=>{if(e.target.name==='favorites'){const checked=app.querySelectorAll('[name="favorites"]:checked');if(checked.length>8){e.target.checked=false;notice('preferences')}}});

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet&&!document.getElementById('countrySheet')){e.preventDefault();sheet='';render()}});
// Venue channels share the existing signed-in session and private tasting inbox.
let channelLabels,feedNames;function channelLanguage(){channelLabels=lang==='ru'?['Объявления','Дегустации','Соседи по бизнесу','Ответить','Закрыть','Отправить','Здесь пока нет сообщений','Предыдущие','Написать заведению','В ответ на','Читать','Отмена']:lang==='en'?['News','Tastings','Local businesses','Reply','Close','Send','No posts yet','Earlier posts','Chat with the restaurant','Reply to','Read','Cancel']:['Novedades','Degustaciones','Negocios vecinos','Responder','Cerrar','Enviar','Todavía no hay mensajes','Ver anteriores','Chat con el negocio','Respuesta a','Leer','Cancelar'];
feedNames={club:clubText('Comentarios','Comments','Обсуждение'),news:channelLabels[0],tastings:channelLabels[1],business:channelLabels[2]}}
channelLanguage();
let latestOffer=null,offerExpiry=0,offerCheck=0;
function offerLabel(){
 return latestOffer?.listing===listing&&Date.now()<offerExpiry?'−'+latestOffer.percent+'%':'';
}
function displayOfferBadge(offer){
 latestOffer=offer?.listing===listing?offer:null;
 offerExpiry=Date.now()+(latestOffer?.seconds||0)*1000;
 clearTimeout(offerCheck);
 const paint=()=>{const el=document.querySelector('[data-news-offer]');if(el)el.textContent=offerLabel()};
 paint();
 if(latestOffer)offerCheck=setTimeout(paint,latestOffer.seconds*1000+50);
}
function attachNewsOffer(dialog){
 const box=document.createElement('section'),posts=dialog.querySelector('[data-posts]');
 box.className='news-special';box.hidden=true;
 dialog.querySelector('[data-older]').before(box);
 let until=0,key='',clock;
 function clear(){
  key='';box.hidden=true;box.replaceChildren();clock=null;
  posts.hidden=false;
 }
 function tick(){
  if(!clock)return;
  const left=Math.max(0,Math.ceil((until-Date.now())/1000));
  if(!left){clear();displayOfferBadge(null);return}
  clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 }
 const timer=setInterval(tick,1000);
 dialog.addEventListener('close',()=>clearInterval(timer),{once:true});
 box.addEventListener('click',e=>{
  const link=e.target.closest('a[data-menu-dish]');
  if(!link)return;
  if(Date.now()>=until){e.preventDefault();tick();return}
  if(window.parent!==window&&location.origin===new URL(MENU).origin){
   e.preventDefault();window.parent.postMessage({type:'naproboo-close',dish:link.dataset.menuDish},location.origin);
  }
 });
 return (offer,empty)=>{
  displayOfferBadge(offer);
  if(!offer||offer.listing!==listing||!offer.items?.length||!(offer.seconds>0)){clear();return}
  until=Date.now()+offer.seconds*1000;
  const signature=JSON.stringify([lang,offer.revision,offer.items,offer.end]);
  if(signature!==key){
   const keep=box.querySelector('details')?.open;
   key=signature;
   const dollars=n=>'$'+(n/100).toFixed(2);
   const item=d=>{
    const picture=dishes.find(row=>row.id===d.id)?.photo;
    return '<a data-menu-dish="'+esc(d.id)+'" target="_top" href="'+esc(menuLink(d.id))+'">'+
     (picture?'<img alt="" loading="lazy" src="'+esc(picture)+'">':'')+
     '<span><strong>'+esc(d.name)+'</strong><span><del>'+dollars(d.original)+'</del> <b>'+dollars(d.price)+'</b></span></span>'+
     '<i aria-hidden="true">›</i></a>';
   };
   const rows=offer.items;
   const more=rows.length>3?'<details '+(keep?'open':'')+'><summary>'+clubText('Ver más','Show more','Еще блюда')+' ('+(rows.length-3)+')</summary>'+rows.slice(3).map(item).join('')+'</details>':'';
   box.innerHTML='<div class="special-bar"><strong>−'+offer.percent+'%</strong><span>'+clubText('Hasta las ','Until ','До ')+esc(offer.end)+' · '+esc((offer.zone||'').split('/').pop().replaceAll('_',' '))+'</span><time role="timer"></time></div>'+
    '<h3>'+clubText('Antes del cierre','Closing special','Перед закрытием')+'</h3>'+
    '<p>'+esc(placeName())+' · '+clubText('Toca un platillo para verlo en el menú.','Tap a dish to see it on the menu.','Нажмите на блюдо, чтобы открыть его в меню.')+'</p>'+
    rows.slice(0,3).map(item).join('')+more;
   clock=box.querySelector('time');
  }
  posts.hidden=empty;box.hidden=false;tick();
 };
}
let communityCounts={news:0,tastings:0};
function communityLinks(){channelLanguage();
 return '<section class="community-links">'+Object.keys(feedNames).filter(ch=>ch!=='business'||(user.owner&&!desk)||Object.hasOwn(communityCounts,ch)).map(ch=>'<button type="button" class="secondary" data-channel="'+ch+'">'+feedNames[ch]+(ch==='news'?' <span data-news-offer>'+offerLabel()+'</span>':'')+' <b data-feed-count="'+ch+'">'+(communityCounts[ch]||'')+'</b></button>').join('')+(!user.owner?'<button type="button" class="secondary" data-place="'+esc(place)+'">'+esc(channelLabels[8])+'</button>':'')+'</section>';
}
async function refreshCommunity(){
 if(!user||document.hidden)return;
 const me=user.id;
 try{const result=await api('/community');if(user?.id!==me)return;communityCounts=result.counts;displayOfferBadge(result.offer);
 const links=document.querySelector('.community-links');if(links&&!links.querySelector('button[data-channel=business]')&&Object.hasOwn(communityCounts,'business'))links.outerHTML=communityLinks();
 for(const el of document.querySelectorAll('[data-feed-count]'))el.textContent=communityCounts[el.dataset.feedCount]||'';
 }catch{}
}
document.addEventListener('click',async e=>{
 const shared=e.target.closest('[data-share-event]')?.dataset.shareEvent;
 if(shared&&user?.owner){try{await api('/community',{channel:'tastings',body:lang==='ru'?'Приглашение на дегустацию':lang==='en'?'Tasting invitation':'Invitación a probar',event:shared,client_id:'share-'+shared});notice('sent')}catch(err){notice(err.message)}return}
 const channel=e.target.closest('[data-channel]')?.dataset.channel;if(!channel||!user||document.querySelector('.feed-dialog[open]'))return;
 const feedChannel=channel==='tastings'&&new URLSearchParams(location.search).get('example')==='tasting'&&!user.owner?'sample-tastings':channel;
 const me=user.id,dlg=document.createElement('dialog');dlg.className='feed-dialog';
 dlg.innerHTML='<header><h2>'+feedNames[channel]+'</h2><button type="button" data-close>'+channelLabels[4]+'</button></header><button type="button" data-older hidden>'+channelLabels[7]+'</button><section data-posts></section><form hidden novalidate><span data-reply></span><textarea required placeholder="'+tr(channel+'Hint')+'" maxlength="700" rows="2" aria-label="'+feedNames[channel]+'"></textarea><p class="feed-error" role="alert" hidden></p><button>'+channelLabels[5]+'</button></form><p role="status"></p>';
 if(user.owner&&channel==='business'){
 const manage=document.createElement('details');manage.innerHTML='<summary>'+({ru:'Добавить бизнес',en:'Add a business',es:'Agregar un negocio'})[lang]+'</summary><label>Nick<input data-bnick maxlength="24"></label><label>'+({ru:'Название бизнеса',en:'Business name',es:'Nombre del negocio'})[lang]+'<input data-bname maxlength="80"></label><button type="button" data-enroll>OK</button>';dlg.append(manage);
 }
 document.body.append(dlg);dlg.showModal();let parent=null,older=false,items=[],busy=false,fingerprint='',key='',paging=false;
 const el=sel=>dlg.querySelector(sel),status=el('[role=status]');
 const showOffer=channel==='news'?attachNewsOffer(dlg):null;
 function tastingAction(p){
  if(user.owner)return '';
  if(p.my_state==='visited'||p.my_state==='declined')return '<strong>'+tr(p.my_state)+'</strong>';
  if(p.expires<=Date.now()/1000)return '<strong>'+tr('expired')+'</strong>';
  const label=p.my_state==='accepted'?tr('accepted')+' · '+({ru:'Показать код',en:'Show code',es:'Ver código'})[lang]:tr('accept');
  return '<button type="button" data-claim="'+p.id+'">'+label+'</button>';
 }
 function draw(){
 el('[data-posts]').innerHTML=items.length?items.map(p=>!p.body&&feedChannel==='club'?'<p><small>'+clubText('Comentario eliminado','Comment removed','Комментарий удален')+'</small></p>':'<article id="feed-post-'+p.id+'"><b>'+esc(p.name)+'</b> <time>'+esc(new Date(p.created*1000).toLocaleString())+'</time>'+postReaction(p,feedChannel)+(feedChannel==='club'&&(p.own||user.owner)?'<button type="button" data-remove-post="'+p.id+'">'+clubText('Eliminar','Remove','Удалить')+'</button>':'')+(p.parent?'<small>'+channelLabels[9]+' #'+p.parent+'</small>':'')+'<p>'+esc(p.body)+'</p>'+(p.title?'<div class="public-tasting"><img alt="" src="'+esc(p.photo)+'"><b>'+esc(p.title)+'</b><p>'+esc(p.location)+' · '+esc(datetime(p.starts,p.zone))+' ('+esc(p.zone)+')</p>'+tastingAction(p)+'</div>':'')+(!el('form').hidden?'<button type="button" data-parent="'+p.id+'">'+channelLabels[3]+'</button>':'')+'</article>').join(''):'<p>'+channelLabels[6]+'</p>';
 }
 async function load(previous=false){
 if(paging||!dlg.open)return;paging=true;
 try{const result=await api('/community?channel='+feedChannel+(previous?'&before='+items[0].id:''));
 if(!dlg.open||user?.id!==me)return;
 el('form').hidden=!result.write;
 const merged=new Map(items.map(p=>[p.id,p]));result.posts.forEach(p=>merged.set(p.id,p));items=[...merged.values()].sort((a,b)=>a.id-b.id);
 if(previous||!older){el('[data-older]').hidden=result.posts.length<50;if(previous)older=true}
 draw();if(showOffer&&!previous)showOffer(result.offer,!items.length);if(result.posts.length&&!previous)await api('/community',{channel:feedChannel,seen:result.posts.at(-1).id});status.textContent='';
 }catch(err){status.textContent=err.message}finally{paging=false}
 }
 dlg.onclick=async ev=>{
 const remove=ev.target.closest('[data-remove-post]');
 if(remove){
  if(!confirm(clubText('¿Eliminar el comentario?','Delete this comment?','Удалить комментарий?')))return;
  const id=Number(remove.dataset.removePost);
  try{await api('/community',{channel:'club',remove:id});const row=items.find(p=>p.id===id);row.body='';row.name='';draw()}catch(err){status.textContent=err.message}
  return
 }
 const heart=ev.target.closest('[data-heart]');
 if(heart){
  const item=items.find(p=>p.id===+heart.dataset.heart);heart.disabled=true;
  try{const result=await api('/club',{kind:'post',post:item.id,on:!item.liked});item.liked=result.mine;item.hearts=result.n;heart.outerHTML=postReaction(item,feedChannel)}catch(err){status.textContent=err.message;heart.disabled=false}
  return;
 }
 if(ev.target.closest('[data-enroll]')){try{await api('/community',{businessNick:el('[data-bnick]').value,businessName:el('[data-bname]').value});status.textContent='OK';el('[data-bnick]').value='';el('[data-bname]').value=''}catch(err){status.textContent=err.message}return}
 const claim=ev.target.closest('[data-claim]');if(claim){claim.disabled=true;try{const r=await api('/community',{channel:feedChannel,claim:Number(claim.dataset.claim)});dlg.close();await loadRooms();await openRoom(r.room);const ticket=app.querySelector('[data-invite-id="'+CSS.escape(r.id)+'"]');if(ticket){ticket.tabIndex=-1;ticket.focus({preventScroll:true});ticket.scrollIntoView({block:'center'})}}catch(err){if(dlg.open)status.textContent=err.message;else notice(err.message);claim.disabled=false}return}

 if(ev.target.closest('[data-close]'))dlg.close();
 if(ev.target.closest('[data-older]'))load(true);
 const reply=ev.target.closest('[data-parent]');if(reply){parent=Number(reply.dataset.parent);el('[data-reply]').innerHTML=channelLabels[9]+' #'+parent+' <button type="button" data-cancel>'+channelLabels[11]+'</button>';el('textarea').focus()}
 if(ev.target.closest('[data-cancel]')){parent=null;el('[data-reply]').textContent=''}
 };
 const field=el('textarea'),warning=el('.feed-error');
 field.oninput=()=>{warning.hidden=true;field.removeAttribute('aria-invalid')};
 el('form').onsubmit=async ev=>{
 ev.preventDefault();if(busy)return;const body=field.value.trim();
 if(!body){warning.textContent=tr('emptyPost');warning.hidden=false;field.setAttribute('aria-invalid','true');field.focus();return}
 const submittedText=el('textarea').value,submittedParent=parent;const sig=JSON.stringify([parent,body]);if(sig!==fingerprint){key=crypto.randomUUID();fingerprint=sig}
 busy=true;el('form button:last-child').disabled=true;
 try{await api('/community',{channel,body,parent,client_id:key});if(el('textarea').value===submittedText&&parent===submittedParent){el('textarea').value='';parent=null;el('[data-reply]').textContent=''}fingerprint='';await load()}catch(err){status.textContent=err.message}finally{busy=false;el('form button:last-child').disabled=false}
 };
 const timer=setInterval(()=>{if(!document.hidden&&user?.id===me)load();else if(user?.id!==me)dlg.close()},8000);
 dlg.onclose=()=>{clearInterval(timer);dlg.remove();refreshCommunity()};
 await load();
});
document.addEventListener('visibilitychange',refreshCommunity);
setInterval(refreshCommunity,11000);

if(window.top===window){
 serviceAlerts.watch({listing,owner:desk,language:()=>lang,token:()=>token,endpoint:API,
  chat:'.nav-item[data-tab=chats]',openChat:()=>app.querySelector('.nav-item[data-tab=chats]')?.click(),
  openKitchen:()=>{persistDrafts();location.href=backToStudio()+'&kitchen=1'}
 });
}
boot().then(refreshCommunity);
