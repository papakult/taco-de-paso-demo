'use strict';
const appPush=(()=>{
 const base=new URL('./',document.currentScript.src);
 const api=new URL('/api/push/',location.hostname==='papakult.github.io'?'https://fts-compact-v3.trenershelest.workers.dev':location.origin);
 const ios=/iP(hone|od|ad)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const install=ios&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches;
 const can=window.isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
 let scope,button,proof,note,enabled=false,busy=false,observed='',ready;
 const lang=()=>scope.language();
 const tr=(es,en,ru)=>({es,en,ru})[lang()]||en;
 function key(){return 'notify:'+base.pathname+':'+(scope.owner?'owner:':'guest:')+(scope.listing||'el-jefe')}
 function secret(){
  let value=localStorage.getItem('fts3:'+ key());
  if(!value){
   value=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
   localStorage.setItem('fts3:'+ key(),value);
  }
  return value;
 }
 function registration(){
  return ready??=navigator.serviceWorker.register(new URL('notify-sw.js',base),{scope:base.href,updateViaCache:'none'})
   .then(()=>navigator.serviceWorker.ready).catch(e=>{ready=null;throw e});
 }
 async function post(path,extra={}){
  const token=scope.token();
  const r=await fetch(new URL(path,api),{method:'POST',credentials:'same-origin',signal:AbortSignal.timeout(16000),
   headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   body:JSON.stringify({device:secret(),listing:scope.listing||'el-jefe',role:scope.owner?'owner':'guest',lang:lang(),...extra})});
  const result=await r.json();
  if(!r.ok)throw Error(result.error);
  return result;
 }
 function paint(){
  if(!button?.isConnected)return;
  button.disabled=proof.disabled=busy;
  button.setAttribute('aria-pressed',String(enabled));
  button.textContent=enabled?tr('Desactivar avisos push','Turn off push','Отключить пуши'):tr('Activar avisos push','Enable push','Включить пуши');
  proof.hidden=!enabled;
  proof.textContent=tr('Probar','Test push','Проверить');
 }
 function showError(e){
  note.textContent=e.message==='signin'?tr('Inicia sesión de nuevo.','Sign in again.','Войдите заново.'):
   window.Notification?.permission==='denied'?tr('Permite notificaciones en Ajustes.','Allow notifications in Settings.','Разрешите уведомления в настройках устройства.'):
   tr('No se pudo conectar. Intenta otra vez.','Could not connect. Try again.','Не удалось подключиться. Повторите попытку.');
 }
 async function bind(sub){
  const tickets=typeof storedTickets==='function'&&scope.listing?storedTickets():[];
  await post('enable',{subscription:sub.toJSON(),tickets});
 }
 async function run(action){
  if(busy)return;
  const view=scope;
  busy=true;paint();note.textContent='…';
  try{
   await action(view);
  }catch(e){if(view===scope)showError(e)}
  finally{if(view===scope){busy=false;paint()}}
 }
 async function toggle(view){
  if(enabled){
   const k=key();await post('off');
   localStorage.removeItem('fts3:'+ k+':on');
   if(view!==scope)return;
   enabled=false;note.textContent=tr('Desactivados para este negocio.','Off for this location.','Уведомления этой точки отключены.');
   return;
  }
  if(install){note.textContent=tr('En Safari, toca Compartir, luego Agregar a Inicio. Abre la app desde el ícono.','In Safari, tap Share, then Add to Home Screen. Open the app from its icon.','В Safari нажмите Поделиться, затем На экран Домой. Откройте приложение с иконки и включите пуши.');return}
  if(!can){note.textContent=tr('Usa un navegador compatible.','Use a browser with push support.','Этот браузер не поддерживает пуши.');return}
  if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error('denied');
  const [reg,r]=await Promise.all([registration(),fetch(new URL('key',api),{cache:'no-store',signal:AbortSignal.timeout(12000)})]);
  if(!r.ok||scope!==view)throw Error();
  const {key:publicKey}=await r.json();
  const bytes=Uint8Array.from(atob(publicKey.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const subscription=await Promise.race([(async()=>await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes}))(),
   new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),30000))]);
  if(scope!==view)return;
  await bind(subscription);
  if(scope!==view)return;
  localStorage.setItem('fts3:'+ key()+':on','1');enabled=true;observed=scope.token();
  note.textContent=tr('Activados. Toca Probar.','Enabled. Tap Test push.','Включено. Нажмите Проверить.');
 }
 function sync(){
  if(!scope||!button?.isConnected||!can||busy)return;
  if(observed===scope.token()&&enabled)return;
  observed=scope.token();
  if(!localStorage.getItem('fts3:'+ key()+':on'))return;
  run(async view=>{
   const reg=await registration(),sub=await reg.pushManager.getSubscription();
   if(view!==scope)return;
   if(!sub||Notification.permission!=='granted'){enabled=false;await post('off');if(scope===view){localStorage.removeItem('fts3:'+ key()+':on');note.textContent=''}return}
   const state=await post('status');
   if(view!==scope)return;
   if(!state.enabled){enabled=false;localStorage.removeItem('fts3:'+ key()+':on');note.textContent='';return}
   if(!state.linked&&observed)await bind(sub);
   if(view===scope){enabled=true;note.textContent=''}
  });
 }
 function mount(view,row){
  if(!view){scope=null;return}
  if(view!==scope){scope=view;enabled=false;busy=false;observed=null}
  button=document.createElement('button');proof=document.createElement('button');note=document.createElement('small');
  button.type=proof.type='button';button.className='push-toggle';proof.className='push-test';
  note.className='push-note';note.setAttribute('role','status');
  row.append(button,proof,note);
  button.onclick=()=>run(toggle);
  proof.onclick=()=>run(async v=>{
   await post('test');
   if(v===scope)note.textContent=tr('Enviado. Revisa tus notificaciones.','Sent. Check your notifications.','Отправлено. Проверьте уведомления на устройстве.');
  });
  paint();sync();
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){observed=null;sync()}});
 window.addEventListener('storage',e=>{if(scope&&e.key===key()+':on'){enabled=false;observed=null;paint();sync()}});
 return {mount,sync,device:()=>enabled&&scope?localStorage.getItem('fts3:'+ key())||undefined:undefined,active:()=>enabled};
})();
