'use strict';
window.nearbyDeals=(()=>{
 const base=new URL('./',document.currentScript.src),server=location.hostname==='papakult.github.io'?'https://fts-compact-v3.trenershelest.workers.dev':location.origin;
 const deviceKey='offers:'+base.pathname,storageKey=deviceKey+':last';
 const checkByClock=new URLSearchParams(location.search).get('clock')==='1';
 const onPhone=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const install=onPhone&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
 const supported=isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 function device(){
  let key=localStorage.getItem('fts3:'+ deviceKey);
  if(!key){
   key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
   localStorage.setItem('fts3:'+ deviceKey,key);
  }
  return key;
 }
 async function request(action,data){
  const res=await fetch(server+'/api/push/nearby/'+action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(24000),body:JSON.stringify({device:device(),...data})});
  const result=await res.json();
  if(!res.ok)throw Error(result.error||'network');
  return result;
 }
 function currentPosition(){
  return new Promise((ok,fail)=>navigator.geolocation.getCurrentPosition(p=>ok(p.coords),()=>fail(Error('gps')),{maximumAge:0,timeout:14000,enableHighAccuracy:true}));
 }
 async function channel(){
  const [reg,r]=await Promise.all([navigator.serviceWorker.register(new URL('notify-sw.js',base),{scope:base.href,updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready),fetch(server+'/api/push/key',{cache:'no-store',signal:AbortSignal.timeout(10000)})]);
  if(!r.ok)throw Error('network');
  const key=(await r.json()).key;
  const bytes=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  return await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
 }
 return function mount(root,lang){
  if(root.querySelector('.near-offers'))return;
  const t=(es,en,ru)=>({es,en,ru})[lang]||en;
  const panel=document.createElement('details');
  panel.className='near-offers';
  const add=(name,parent,txt)=>{const el=document.createElement(name);parent.append(el);if(txt)el.textContent=txt;return el};
  const label=t('Ofertas cerca de ti','Nearby deals','Скидки рядом');
  const summary=add('summary',panel,label);
  const card=add('div',panel);
  add('p',card,t('Recibe avisos antes del cierre aunque cierres la app. Cada lugar te avisa una vez por turno.','Get closing specials even when the app is closed. One alert per place per shift.','Получайте скидки перед закрытием, даже когда приложение закрыто. От каждой точки одно уведомление за смену.'));
  const help=add('p',card,t('Usamos tu ubicación una vez. Guardamos los lugares cercanos por 24 horas. Si te mueves, actualiza tu zona.','We check your location once and keep the nearby places for 24 hours. Update your area if you move.','Определим ваше место один раз и запомним ближайшие точки на 24 часа. Если переедете, обновите район.'));
  help.className='near-note';
  const form=add('div',card);form.className='near-choices';
  const range=add('label',form,t('Radio','Radius','Радиус'));
  const select=add('select',range);
  for(const n of [1,3,5,10])select.add(new Option(n+t(' mi',' mi',n===1?' миля':n===3?' мили':' миль'),n));
  select.value='3';
  const on=add('button',form),off=add('button',card,t('Desactivar ofertas','Turn off deal alerts','Отключить скидки рядом'));
  on.type=off.type='button';off.className='near-off';
  const info=add('p',card);info.setAttribute('role','status');
  const trial=add('div',card);trial.className='near-trial';
  add('p',trial,t('Recibe dos avisos de prueba sin compartir tu ubicación. No se activan ofertas.','Get two test alerts without sharing your location or signing up for deals.','Два тестовых уведомления без геолокации и подписки на скидки.'));
  const check=add('button',trial,t('Probar los dos lugares','Test both locations','Проверить обе точки'));
  check.className='near-check';check.type='button';
  const notice=add('p',trial);notice.setAttribute('role','status');
  const message=add('p',card);message.setAttribute('role','alert');
  const hint=install?t('En Safari, toca Compartir y Agregar a Inicio. Abre la app desde su ícono y activa las ofertas.','In Safari, tap Share, then Add to Home Screen. Open the app from its icon and turn on deals.','В Safari нажмите Поделиться, затем На экран Домой. Откройте приложение с иконки и включите скидки.'):!supported?t('Usa un navegador con notificaciones y ubicación.','Use a browser with push and location support.','Нужен браузер с поддержкой уведомлений и геолокации.'):'';
  let busy=false,state={};
  try{state=JSON.parse(localStorage.getItem('fts3:'+ storageKey)||'{}')||{}}catch{}
  function paint(){
   const enabled=state.enabled&&state.expires>Date.now()/1000;
   summary.textContent=label+(enabled?' · '+state.radius+t(' mi',' mi',state.radius===1?' миля':state.radius===3?' мили':' миль'):'');
   on.textContent=enabled?t('Actualizar zona','Update area','Обновить район'):t('Activar por 24 h','Turn on for 24h','Включить на 24 ч');
   on.disabled=off.disabled=select.disabled=check.disabled=busy;
   trial.hidden=!!hint;
   off.hidden=!enabled;form.hidden=!!hint;
   info.textContent=busy?t('Un momento…','One moment…','Секунду…'):enabled?[
    state.matches?t('Lugares','Places','Точек рядом')+' '+state.matches:t('Aún no hay lugares cerca. Prueba otro radio.','No places nearby. Try another radius.','Точек рядом нет. Попробуйте увеличить радиус.'),
    t('Hasta ','Until ','До ')+new Date(state.expires*1000).toLocaleString(lang,{weekday:'short',hour:'2-digit',minute:'2-digit'}),hint
   ].filter(Boolean).join(' · '):hint;
  }
  async function run(action){
   if(busy)return;
   busy=true;message.textContent='';if(action!=='status')notice.textContent='';paint();
   try{
    let args;
    if(action==='enable'||action==='check'){
     if(hint)return;
     device();
     if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error('permission');
     if(action==='enable'&&!navigator.geolocation)throw Error('gps');
     const pos=action==='enable'?await currentPosition():null;
     info.textContent=t('Conectando. Mantén abierta esta página.','Connecting. Keep this page open.','Подключаю уведомления. Оставьте страницу открытой.');
     const subscription=await Promise.race([channel(),new Promise((_,fail)=>setTimeout(()=>fail(Error('timeout')),75000))]);
     if(action==='check'){
      const result=await request('check',{lang,subscription:subscription.toJSON(),...(checkByClock?{mode:'schedule'}:{})});
      notice.textContent=result.fast?
       t('Listo. Cierra la app y bloquea la pantalla. Enviaremos los dos avisos en 15 segundos.','Ready. Close the app and lock the screen. We’ll send both alerts in 15 seconds.','Готово. Закройте приложение и заблокируйте экран. Отправим оба уведомления через 15 секунд.'):
       t('Cierra la app. Los avisos se enviarán en la próxima revisión.','Close the app. Both alerts are queued for the next check.','Закройте приложение. Оба уведомления уйдут при следующей проверке.');
      if(!result.fast&&Number.isSafeInteger(result.due)){
       const fmt=new Intl.DateTimeFormat(lang,{hour:'2-digit',minute:'2-digit'});
       const from=result.due*1000;
       notice.textContent+=' '+fmt.format(from)+' – '+fmt.format(from+60000);
      }
      notice.scrollIntoView({block:'nearest'});
      return;
     }
     args={lat:pos.latitude,lng:pos.longitude,radius:+select.value,lang,subscription:subscription.toJSON()};
    }
    state=await request(action,args);
    if(action==='enable'&&state.matches){
     // A provider can immediately retire a stale browser endpoint during the first delivery.
     await new Promise(resolve=>setTimeout(resolve,2500));
     const verified=await request('status').catch(()=>null);
     if(verified&&!verified.enabled){
      state={};localStorage.removeItem('fts3:'+ storageKey);
      message.textContent=t('La suscripción venció. Inténtalo otra vez.','Subscription expired. Please retry.','Подписка истекла. Включите уведомления еще раз.');
      return;
     }
    }
    if(state.radius)select.value=String(state.radius);
    if(state.enabled)localStorage.setItem('fts3:'+ storageKey,JSON.stringify(state));else localStorage.removeItem('fts3:'+ storageKey);
    if(action==='off')message.textContent=t('Avisos de ofertas desactivados.','Deal alerts are off.','Уведомления о скидках отключены.');
    if(state.enabled&&window.Notification?.permission!=='granted')message.textContent=t('Permite los avisos en Ajustes y actualiza tu zona.','Allow notifications in settings and update your area.','Разрешите уведомления в настройках и обновите район.');
   }catch(e){
    message.textContent=e.message==='rate'?t('Espera un minuto y vuelve a intentarlo.','Wait a minute and try again.','Подождите минуту и попробуйте снова.'):
     e.message==='gps'?t('Activa tu ubicación e inténtalo otra vez.','Allow location access and try again.','Разрешите доступ к геолокации и повторите.'):
     e.message==='permission'?t('Permite notificaciones en Ajustes.','Allow notifications in Settings.','Разрешите уведомления в настройках.'):
     t('No se pudo confirmar. Vuelve a intentarlo.','Could not confirm. Try again.','Сервер не подтвердил изменения. Повторите попытку.');
   }finally{busy=false;paint()}
  }
  panel.ontoggle=()=>{
   if(!panel.open||busy)return;
   paint();
   try{if(localStorage.getItem('fts3:'+ deviceKey))run('status')}catch{}
  };
  if(state.radius)select.value=String(state.radius);
  check.onclick=()=>run('check');on.onclick=()=>run('enable');off.onclick=()=>run('off');
  root.append(panel);paint();
  if(location.hash==='#nearby'){panel.open=true;panel.scrollIntoView({block:'center'})}
 };
})();
