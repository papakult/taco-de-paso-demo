'use strict';
// One observer per document. The menu owns alerts while the chat is embedded.
const serviceAlerts=(()=>{
 let current=null,ctx=null,sound=false,timer,session='',prior,fetching=false;
 const shown=new Set();
 const tr=(es,en,ru)=>({es,en,ru})[current?.language()]||en;
 function badge(nodes,count){
  for(const el of document.querySelectorAll(nodes)){
   if(count)el.dataset.alertCount=count>99?'99+':String(count);
   else delete el.dataset.alertCount;
  }
 }
 function beep(){
  if(!ctx||!sound)return;
  const tone=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
  tone.frequency.value=740;gain.gain.setValueAtTime(.08,now);gain.gain.exponentialRampToValueAtTime(.001,now+.32);
  tone.connect(gain).connect(ctx.destination);tone.start();tone.stop(now+.33);
 }
 function announce(key,text,go){
  if(shown.has(key))return;
  shown.add(key);
  let root=document.querySelector('dialog[open]:last-of-type')||document.querySelector('dialog[open]')||document.body;
  let box=root.querySelector('.service-notices');
  if(!box){
   box=document.createElement('div');box.className='service-notices';box.setAttribute('role','status');if(root.id==='kitchen')root.querySelector('.k-top').after(box);else root.append(box);
  }
  const btn=document.createElement('button');
  btn.type='button';btn.textContent=text;
  btn.onclick=()=>{btn.remove();go?.()};
  box.append(btn);if(box.children.length>3)box.firstElementChild.remove();
  setTimeout(()=>btn.remove(),8500);
  if(sound)try{beep()}catch{}
  if(document.hidden&&current?.desktop&&window.Notification?.permission==='granted'){
   try{
    const n=new Notification(text,{tag:key,silent:true});
    n.onclick=()=>{window.focus();if(btn.isConnected)btn.click();n.close()};
    setTimeout(()=>n.close(),8500);
   }catch{}
  }
 }
 function controls(parent){
  if(!parent)return;
  let row=parent.querySelector('.alert-options');
  if(!row){row=document.createElement('div');row.className='alert-options';parent.append(row)}
  row.replaceChildren();
  function button(action,on,label){
   const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(on));
   b.textContent=label+' · '+(on?tr('Sí','On','Вкл'):tr('No','Off','Выкл'));
   b.onclick=action;row.append(b);
  }
  if(window.AudioContext||window.webkitAudioContext)button(async()=>{
   try{
    if(!sound){ctx??=new (window.AudioContext||window.webkitAudioContext)();await ctx.resume()}
    sound=!sound;if(sound)beep();controls(parent);
   }catch{row.textContent=tr('Audio no disponible','Audio unavailable','Звук недоступен')}
  },sound,tr('Sonido de avisos','Alert sound','Звук уведомлений'));
  if(window.Notification&&Notification.permission!=='denied'&&!navigator.maxTouchPoints)button(async()=>{
   const scope=current;
   if(!scope.desktop&&Notification.permission!=='granted')await Notification.requestPermission();
   if(scope!==current)return;
   scope.desktop=!scope.desktop&&Notification.permission==='granted';controls(parent);
  },current.desktop,tr('Avisos en segundo plano','Background alerts','Фоновые уведомления'));
 }
 function reset(){
  document.querySelectorAll('[data-alert-count]').forEach(el=>delete el.dataset.alertCount);
  document.querySelectorAll('.service-notices').forEach(el=>el.remove());
  prior=null;shown.clear();
 }
 function render(data){
  badge(current.chat,data.unread);
  if(current.kitchen)badge(current.kitchen,data.waiting);
 }
 async function check(){
  const scope=current;if(!scope||fetching||document.hidden&&!scope.desktop)return;
  const token=scope.token()||'';
  if(session!==token){session=token;reset()}
  if(!token)return;
  fetching=true;
  try{
   const url=new URL(scope.endpoint+'/alerts',location.href);
   if(scope.listing)url.searchParams.set('listing',scope.listing);
   if(scope.owner)url.searchParams.set('mode','owner');
   const res=await fetch(url,{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(!res.ok){
    if(scope===current&&[401,403].includes(res.status))reset();
    return;
   }
   const data=await res.json();
   if(scope!==current||token!==scope.token()||data.listing!==(scope.listing||'el-jefe'))return;
   render(data);
   if(prior){
    if(data.unread&&data.latest>prior.latest)announce('msg'+data.latest,tr('Mensajes sin leer','Unread messages','Непрочитанные сообщения')+' · '+data.unread,scope.openChat);
    const ticket=seq=>' #'+data.number+'-'+String(seq).padStart(3,'0');
    if(data.waiting&&data.newest>prior.newest)announce('new'+data.newest,tr('Pedidos nuevos','New orders','Новые заказы')+ticket(data.newest)+' ('+data.waiting+')',scope.openKitchen);
    if(data.cancelled>prior.cancelled||data.cancelled&&data.cancelledSeq!==prior.cancelledSeq)announce('cancel'+data.cancelledSeq,tr('El cliente canceló un pedido','Guest cancelled an order','Гость отменил заказ')+ticket(data.cancelledSeq),scope.openKitchen);
   }
   prior={latest:Math.max(data.latest,prior?.latest||0),newest:Math.max(data.newest||0,prior?.newest||0),cancelled:data.cancelled||0,cancelledSeq:data.cancelledSeq};
  }catch{/* Keep the last known counts until the next successful refresh. */}
  finally{fetching=false;if(scope!==current&&current)check()}
 }
 function watch(options){
  if(current&&options&&current.listing===options.listing&&current.owner===options.owner&&session===options.token()){
   controls(options.controls);if(prior)render(prior);return;
  }
  clearInterval(timer);reset();current=options;session='';
  if(!current)return;
  controls(options.controls);check();timer=setInterval(check,6000);
 }
 document.addEventListener('visibilitychange',check);
 window.addEventListener('online',check);
 return {watch,announce,check,background:()=>!!current?.desktop,enabled:()=>sound||!!current?.desktop};
})();

function closeLabels(x){
 return [x('Cancelado por el cliente','Cancelled by guest','Гость отменил заказ'),x('Rechazado por la cocina','Declined by kitchen','Кухня отказала')];
}
function refusalReasons(x){
 return {stock:x('Se acabó un ingrediente','Ingredient unavailable','Закончился ингредиент'),closed:x('Cocina cerrada','Kitchen closed','Кухня закрыта'),busy:x('No podemos preparar el pedido a tiempo','We can’t prepare it in time','Не успеваем приготовить')};
}
function refusalForm(x,seq,state,demo=false){
 const label=demo?x('Demo · Rechazar','Demo · Decline','Демо · Отказать'):x('Rechazar','Decline order','Отказать в заказе');
 const reason=x('Elige el motivo','Choose a reason','Выберите причину');
 return `<details class="refusal"><summary>${label}</summary>
 <select aria-label="${reason}" required><option value="">${reason}</option>
 ${Object.entries(refusalReasons(x)).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
 <button type="button" data-refuse="${seq}" data-step="${state}">${x('Confirmar rechazo','Confirm decline','Подтвердить отказ')}</button></details>`;
}
