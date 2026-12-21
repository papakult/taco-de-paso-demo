'use strict';
const pickupText=(es,en,ru)=>({es,en,ru})[guestLanguage.code]||en;
function mountPickup(config){
 const x=pickupText,pt=config.point,bar=document.createElement('div');
 bar.className='mapLink';
 const back=document.createElement('a');
 back.href='./directory.html?lang='+guestLanguage.code+(config.listing?'&listing='+config.listing:'');
 back.textContent=x('Catálogo y mapa','Directory & map','Каталог и карта');
 bar.append(back);
 const play=document.createElement('a');
 play.href='./play.html?lang='+guestLanguage.code+(config.listing?'&listing='+encodeURIComponent(config.listing):'');
 play.textContent=x('Jugar','Play','Игра');play.setAttribute('aria-label','Truck Studio · '+play.textContent);bar.append(play);
 if(!config.preview)window.installProjectInfo?.(bar,guestLanguage.code);
 if(pt){
  const info=document.createElement('span');
  info.textContent=[pt.sample?x('Demo','Demo','Демо'):'',pt.number?'#'+pt.number:'',pt.address,pt.window?x('Ventanilla ','Window ','Окно ')+pt.window:'',pt.configured?(pt.start===pt.end?x('24 h','24 h','24 ч'):(pt.next==null?'':pt.next===0?x('Hoy ','Today ','Сегодня '):x('Mañana ','Tomorrow ','Завтра '))+pt.start+'–'+pt.end+' '+pt.zone.split('/')[1].replaceAll('_',' ')):'',pt.paused?x('En pausa','Paused','Прием на паузе'):pt.accepting&&pt.zelle?x('Efectivo o Zelle al recoger','Cash or Zelle at pickup','Наличные или Zelle у окна'):pt.accepting&&pt.cash?x('Efectivo en ventanilla','Cash at pickup','Наличные у окна'):pt.accepting?x('Solo pruebas','Test orders only','Только пробные заказы'):x('Sin pedidos','Orders closed','Прием заказов закрыт')].filter(Boolean).join(' · ');
  info.className='point-summary';
  bar.append(info);
  if(config.rating?.n){
   const label=document.createElement('strong');
   label.textContent=config.rating.stars+' / 5 · '+x('Pedidos calificados','Rated orders','Оценок за заказы')+' '+config.rating.n;
   bar.append(label);
  }
 }
 const settings=document.createElement('details');
 settings.className='guest-alert-settings';
 const label=document.createElement('summary');
 label.textContent=x('Avisos','Alerts','Уведомления');
 settings.append(label);bar.append(settings);
 app.prepend(bar);if(pt)trackPickup(bar);
 window.nearbyDeals?.(bar,guestLanguage.code);
 serviceAlerts.watch({
  language:()=>guestLanguage.code,listing:pointId,endpoint:ownerURL+'/api/chat',token:()=>sessionStorage.getItem('fts3:'+ 'naproboo-token'),
  controls:settings,chat:'.guest-chat-link',
  openChat:()=>{
   if(history.state?.guestMenuView==='chat'){
    document.querySelector('.guest-view iframe')?.contentDocument?.querySelector('.nav-item[data-tab=chats]')?.click();
   }else document.querySelector('.guest-chat-link')?.click();
  }
 });
}

const receipts=new Map();
const ticketKey=()=> 'taco-tickets:'+pointId;
const v3Token=()=>{try{return sessionStorage.getItem('fts3:naproboo-token')||''}catch{return ''}};
function storedTickets(){
 if(v3Token())return [];
 try{return JSON.parse(localStorage.getItem('fts3:'+ ticketKey())||'[]').filter(t=>/^[0-9a-f]{32}$/.test(t)).slice(0,12)}catch{return []}
}
async function ticketRequest(action,data){
 const x=pickupText;
 let response,t;
 try{
  const token=v3Token();
  response=await fetch(ownerURL+'/api/pickup/'+action,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(13000)});
  t=await response.json();
  if(token!==v3Token())throw Error('session');
  if(response.status===401&&token)window.dispatchEvent(new Event('v3-expired'));
 }catch{throw Error(x('Sin conexión. Reintenta el mismo pedido.','Connection lost. Retry the same order.','Связь прервалась. Повторите тот же заказ.'))}
 if(!response.ok){
  const messages={
   signin:x('Vuelve a entrar.','Sign in again.','Войдите еще раз.'),
   state:x('El estado cambió. Revisa el pedido.','Status changed. Check your order.','Статус изменился. Проверьте заказ.'),
   closed:x('No se aceptan pedidos.','Orders are closed.','Прием закрыт.'),
   changed:x('Cambió el menú. Actualiza.','Menu changed. Refresh.','Меню изменилось. Обновите страницу.'),
   stock:x('No hay suficientes porciones. Actualiza el menú.','Not enough portions left. Refresh.','Не хватает порций. Обновите меню.'),
   limit:x('Espera un minuto.','Wait a minute.','Подождите минуту.'),
   items:x('Revisa las cantidades. Máximo 50 platos distintos.','Check amounts. Up to 50 different dishes.','Проверьте количество. До 50 разных блюд.')
  };
  const e=Error(messages[t.error]||x('Vuelve a intentar.','Please retry.','Повторите попытку.'));
  e.status=response.status;throw e;
 }
 return {...t,request:data.request};
}
async function submitPickup(listing,{request,revision,items,preparations,payment}){
 const opts=window.v3Order?.()||{};
 const key='pending:'+listing,signature=JSON.stringify([revision,Object.entries(items).sort(),preparations,opts]);
 try{
  const prev=JSON.parse(sessionStorage.getItem('fts3:'+ key)||'null');
  if(prev?.signature===signature)request=prev.request;
  sessionStorage.setItem('fts3:'+ key,JSON.stringify({signature,request}));
 }catch{}
 const result=await ticketRequest('create',{listing,request,revision,items,preparations,payment,...opts,pushDevice:appPush.device()});
 if(opts.member){
  try{sessionStorage.removeItem('fts3:'+ key)}catch{}
  return {...result,request:'acct:'+result.seq};
 }
 try{localStorage.setItem('fts3:'+ ticketKey(),JSON.stringify([request,...storedTickets().filter(s=>s!==request)].slice(0,12)));sessionStorage.removeItem('fts3:'+ key)}catch{}
 return result;
}
function orderButton(point,total){
 const x=pickupText;
 const label=x('Pedir','Place order','Заказать')+' · '+money(total);
 const hint=total===0?x('Sin costo','No charge','Без оплаты'):point.zelle?
  x('Efectivo o Zelle al recoger','Cash or Zelle at pickup','Наличные или Zelle при получении'):
  x('Efectivo al recoger','Cash at pickup','Наличными при получении');
 return label+'<small>'+hint+'</small>';
}
function cashInstructions(point,total){
 const x=pickupText;
 if(!point?.cash&&!point?.sample)return '';
 if(point.sample)return '<p class="cash-note">'+x('Demo de efectivo y Zelle al recoger. No pagues.','Cash and Zelle pickup demo. No payment needed.','При выдаче можно попробовать Zelle или наличные. Платить не нужно.')+'</p>';
 if(total===0)return '';
 if(point.zelle)return '<p class="cash-note">'+x('Cuando esté listo, toca Zelle para copiar el monto. Confirma el pago en tu banco.','When ready, tap Zelle to copy the amount. Confirm the transfer in your bank app.','Когда заказ готов, нажмите Zelle, чтобы скопировать сумму. Подтвердите перевод в банке.')+'</p>';
 return '<p class="cash-note">'+
 x('Paga en efectivo al recoger. Muestra tu número en la ventanilla.','Pay cash at pickup. Show your order number at the window.','Оплата наличными у окна. Покажите номер заказа при получении.')+'</p>';
}
// Banking apps accept plain dollars and cents where pasting is supported.
function zelleDollars(cents){
 if(!Number.isSafeInteger(cents)||cents<=0)return '';
 return Math.floor(cents/100)+'.'+String(cents%100).padStart(2,'0');
}
function zelleChoice(t){
 const x=pickupText,value=zelleDollars(t.total);
 if(t.state!==2||!value)return '';
 const demo=t.sample&&t.payment==='demo';
 if(!demo&&!(t.zelleAvailable&&!t.sample&&t.payment==='cash'))return '';
 return `<button type="button" class="${demo?'demo-zelle':'choose-zelle'}">${demo?x('Demo ','Demo ','Демо '):''}Zelle · ${x('Copiar','Copy','Скопировать')} <bdi dir="ltr">$${value}</bdi></button>
 ${demo?'<div class="copy-feedback" aria-live="polite"></div>':''}`;
}
function bankPanel(t,receipt){
 const x=pickupText,{account,recipient,qr,reportedAt}=t.zelle;
 if(reportedAt)return `<div class="cash-note bank-details">${receipt}<p role="status">${x('Ya avisaste a la caja. No vuelvas a pagar. Espera la confirmación.','Cashier notified. Don’t pay again. Wait for confirmation.','Кассир получил вашу отметку. Повторно платить не нужно. Дождитесь подтверждения.')}</p></div>`;
 return `<div class="cash-note bank-details">
   <strong dir="ltr">Zelle · #${escape(t.id)}</strong>
   <button type="button" class="copy-amount">${x('Copiar monto','Copy amount','Скопировать сумму')} <bdi dir="ltr">$${zelleDollars(t.total)}</bdi></button>
   <div class="copy-feedback" aria-live="polite"></div>
   <p class="bank-how">${qr?x('Escanea el QR de la caja con Zelle o usa estos datos.','In Zelle, scan the QR at the counter or use these details.','В Zelle отсканируйте QR у кассира или введите реквизиты ниже.'):x('Busca a este destinatario en Zelle.','Find this recipient in Zelle.','Найдите получателя в Zelle.')}</p>
   <strong>${escape(recipient)}</strong>
   <div dir="ltr" class="bank-account">${escape(account)}</div>
   <button type="button" class="copy-zelle">${x('Copiar correo o etiqueta','Copy email or tag','Скопировать почту или тег')}</button>
   ${qr?`<details class="bank-qr"><summary>${x('Ver QR para otro teléfono','Show QR for another phone','Показать QR для другого телефона')}</summary><img width="220" src="${escape(qr)}" alt="Zelle QR"></details>`:''}
   <p>${x('Revisa el nombre y el monto en tu banco. En la nota pon','Check the name and amount in your bank app. In the memo, put','В банке сверьте имя и сумму. В комментарии укажите')} <b>#${escape(t.id)}</b>.</p>
   <button type="button" class="mark-sent">${x('Ya envié el pago','I sent the payment','Я отправил перевод')}</button>
   <small>${x('Si ya pagaste, no vuelvas a pagar. La caja verifica el depósito.','Already paid? Don’t pay again. The cashier checks the deposit.','Если уже оплатили, не переводите повторно. Кассир проверит зачисление.')}</small>
  </div>`;
}
// Start clipboard.write in the tap itself. Only resolve its payload once the
// server returns an active offer matching this order, point and final total.
async function copyBankText(value,verified){
 try{
  const clip=navigator.clipboard;
  if(verified&&clip?.write&&window.ClipboardItem){
   const text=verified.then(()=>new Blob([value],{type:'text/plain'}));
   text.catch(()=>{}); // Permission can be denied before the order request completes.
   await clip.write([new ClipboardItem({'text/plain':text})]);
  }else{
   if(verified)await verified;
   await clip.writeText(value);
  }
  return true;
 }catch{return false}
}
let bankCopyAttempt=0;
function bankFeedback(t,job,account=false){
 const x=pickupText,attempt=++bankCopyAttempt;
 for(const el of document.querySelectorAll('#tickets .copy-feedback'))el.textContent='';
 job.then(ok=>{
  const current=receipts.get(t.request),el=t.card.querySelector('.copy-feedback');
  if(attempt!==bankCopyAttempt||!el||!el.isConnected||current?.state!==2||current.reconnecting||current.total!==t.total)return;
  const amount=zelleDollars(t.total);
  if(!ok){
   el.textContent=x('Mantén presionado para copiar','Press and hold to copy','Удерживайте, чтобы скопировать')+' ';
   const raw=document.createElement('bdi');raw.dir='ltr';raw.textContent=account?t.zelle.account:amount;el.append(raw);
  }else if(account){
   el.textContent=x('Dato copiado. Vuelve a copiar el monto si lo necesitas.','Contact copied. Copy the amount again if needed.','Реквизиты скопированы. При необходимости снова скопируйте сумму.');
  }else{
   el.textContent=x('Copiado','Copied','Скопировано')+' '+amount+'. '+(t.sample?
    x('Es una prueba. No pagues.','Demo only. Don’t pay.','Это демо. Платить не нужно.'):
    x('Pega el monto en tu banco o escríbelo.','Paste the amount in your bank app or enter it manually.','Вставьте сумму в банке или введите вручную.'));
  }
 });
}
function bindBankPayment(t,card){
 const x=pickupText,amount=zelleDollars(t.total);
 const key={listing:pointId,request:t.request},payload={...key,orderId:t.id,amount:t.total};
 const choose=card.querySelector('.choose-zelle'),sent=card.querySelector('.mark-sent');
 const active=()=>receipts.get(t.request)===t&&!t.reconnecting&&t.state===2&&!!amount;
 const retry=card.querySelector('.copy-amount,.demo-zelle'),account=card.querySelector('.copy-zelle');
 if(retry)retry.onclick=()=>{if(active())bankFeedback(t,copyBankText(amount))};
 if(account)account.onclick=()=>{if(active())bankFeedback(t,copyBankText(t.zelle.account),true)};
 async function recover(error){
  if(receipts.get(t.request)!==t)return;
  try{
   const fresh=await ticketRequest('status',key);
   if(receipts.get(t.request)===t)showPickup(fresh);
  }catch{paymentOffline(t)}
  if(active())card.querySelector(':scope > span').textContent=error.message;
 }
 if(choose)choose.onclick=async()=>{
  if(choose.disabled||!active())return;
  choose.disabled=true;t.selectingZelle=true;
  const verified=ticketRequest('zelle',payload).then(next=>{
   if(!active()||next.seq!==t.seq||next.id!==t.id||next.total!==t.total||next.state!==2||
    next.payment!=='zelle'||!next.zelle||next.zelle.reportedAt)throw Error(x('Revisa el pedido.','Check your order.','Проверьте заказ.'));
   showPickup(next);
  });
  const copied=copyBankText(amount,verified);
  bankFeedback(t,verified.then(()=>copied,()=>false));
  try{await verified}catch(e){await recover(e)}finally{choose.disabled=false;t.selectingZelle=false}
 };
 if(sent)sent.onclick=async()=>{
  if(sent.disabled||!active())return;
  sent.disabled=true;
  try{
   const next=await ticketRequest('zelle',{...payload,reportSent:true});
   if(active())showPickup(next);
  }catch(e){await recover(e)}finally{sent.disabled=false}
 };
}
function paymentOffline(t){
 t.reconnecting=true;
 for(const el of t.card.querySelectorAll('.choose-zelle,.bank-details:has(.mark-sent)'))el.hidden=true;
 t.card.querySelector(':scope > span').textContent=pickupText('Reconectando…','Reconnecting…','Восстанавливаем связь…');
}
function ticketPayment(t){
 const x=pickupText;
 if(t.state>=4)return '<p>'+x('No hay que pagar.','Nothing due.','Платить не нужно.')+'</p>';
 if(t.payment==='zelle'){
  const receipt='<strong>#'+escape(t.id)+' · '+money(t.total)+'</strong>';
  if(t.state===3)return '<div class="cash-note">'+x('Zelle recibido','Zelle received','Получено через Zelle')+receipt+'</div>';
  if(!t.zelle)return '<div class="cash-note">'+receipt+x('Los datos cambiaron. No envíes dinero. Habla con la caja.','Details changed. Do not send money. Check with the cashier.','Реквизиты изменились. Не переводите деньги, уточните у кассира.')+'</div>';
  return bankPanel(t,receipt);
 }
 if(!['cash','demo'].includes(t.payment))return '';
 const label=t.total===0&&t.payment==='cash'?x('Sin costo','No charge','Без оплаты'):t.zelleAvailable||t.zelleAtPickup?x('Efectivo o Zelle','Cash or Zelle','Наличные или Zelle'):t.state<3?(t.sample?x('Total de prueba','Demo total','Пробная сумма'):x('Efectivo en ventanilla','Cash at pickup','Наличными у окна')):
   t.sample?x('Entrega de prueba','Demo pickup','Пробная выдача'):x('Efectivo recibido','Cash received','Наличные получены');
 return `<div class="cash-note">${t.sample?x('Demo sin cobro','Demo · no charge','Демо без оплаты'):''}
 <strong>${label} · ${money(t.total)}</strong>
 ${t.state===2?x('Muestra este número','Show this number','Покажите этот номер')+' <b>#'+escape(t.id)+'</b>':''}
 ${zelleChoice(t)}</div>`;
}
function showPickup(t){
 const x=pickupText,holder=document.getElementById('tickets');
 if(!holder)return;
 const previous=receipts.get(t.request);
 if(previous){
  if(previous.state>t.state)return;
  if(previous.state===t.state){
   if(previous.zelle?.reportedAt&&!t.zelle?.reportedAt&&t.zelle)return;
   if((t.state!==2&&previous.zelleAtPickup===t.zelleAtPickup)||(previous.payment==='zelle'&&t.payment!=='zelle'))return;
   if(!previous.reconnecting&&previous.total===t.total&&previous.payment===t.payment&&previous.zelleAvailable===t.zelleAvailable&&previous.zelleAtPickup===t.zelleAtPickup&&
      previous.zelle?.recipient===t.zelle?.recipient&&previous.zelle?.version===t.zelle?.version&&
      previous.zelle?.account===t.zelle?.account&&previous.zelle?.reportedAt===t.zelle?.reportedAt&&previous.zelle?.qr===t.zelle?.qr)return;
  }
 }
 receipts.set(t.request,t);
 const focusTicket=()=>{
  t.card.hidden=false;
  const panel=document.querySelector('.guest-view[open]');
  if(panel)panel.close();
  requestAnimationFrame(()=>{holder.scrollIntoView({block:'center'});holder.scrollTop=t.card.offsetTop});
 };
 const card=previous?.card||document.createElement('section');t.card=card;
 const steps=[x('Recibido','Received','Принят'),x('En preparación','Preparing','Готовится'),x('Listo para recoger','Ready for pickup','Можно забирать'),x('Entregado','Picked up','Выдан'),...closeLabels(x)];
 const acts=[x('Empezar a cocinar','Start cooking','Начать готовить'),x('Marcar listo','Mark ready','Готово'),t.payment==='demo'?x('Simular pago y entrega','Simulate cash & pickup','Проверить оплату и выдачу'):x('Entregar','Hand over','Выдать')];
 const statusKey='seen:'+pointId+':'+t.seq;
 let seen=previous?.state;
 try{
  seen??=sessionStorage.getItem('fts3:'+ statusKey);
  sessionStorage.setItem('fts3:'+ statusKey,String(t.state));
 }catch{}
 if(seen!=null&&Number(seen)<t.state)serviceAlerts.announce('order'+t.seq+'-'+t.state,'#'+t.id+' · '+steps[t.state],focusTicket);
 card.className='ticket step-'+t.state;card.dataset.step=t.state;
 if(previous?.state!==t.state)card.hidden=false;
 card.innerHTML=`<div class="ticket-corner"><button type="button" data-close-ticket aria-label="${x('Ocultar pedido','Hide order','Скрыть заказ')}">×</button></div><strong>#${escape(t.id)} · ${steps[t.state]}</strong>${t.state<4?`<progress max="4" value="${t.state+1}" aria-label="${steps[t.state]}"></progress>`:t.state===5?`<p>${refusalReasons(x)[t.reason]||''}</p>`:''}
 <p>${escape(t.location)} · ${escape(t.address)} ${t.window?' · '+x('Ventanilla','Window','Окно')+' '+escape(t.window):''}</p>
 ${ticketPayment(t)}
 <a class="receipt-link" href="#tickets">${t.request.startsWith('acct:')?x('Mis pedidos','My orders','Мои заказы'):x('Estado en este navegador','Status in this browser','Статус в этом браузере')}</a><details><summary>${money(t.total)} · ${t.payment==='test'?x('Prueba sin cobro','Test · no charge','Тест без оплаты'):x('Ver pedido','Order details','Состав заказа')}</summary>${t.lines.map(l=>`<p>${l.qty} × ${escape(l.name)} · ${money(l.qty*l.price)}${addOnMarkup(l)}${l.omit?.length?`<strong class="order-omissions">${escape(gt('Sin: {ingredients}',{ingredients:l.omit.map(v=>t.sample?guestDishes.ingredient(v):v).join(', ')}))}</strong>`:''}</p>`).join('')}</details>
 ${t.sample&&t.lines.some(l=>l.omit?.length||l.addOns?.length||l.heat)?`<div class="sample-preps">${t.lines.map(l=>`<p>${l.qty} × ${escape(l.name)} · <b>${l.omit?.length?escape(gt('Sin: {ingredients}',{ingredients:l.omit.map(guestDishes.ingredient).join(', ')})):l.heat||l.addOns?.length?'':x('Normal','Regular','Обычная порция')}</b>${addOnMarkup(l)}</p>`).join('')}</div>`:''}
 ${t.sample&&t.state<3?`<button>${x('Cocina demo','Demo kitchen','Демо-кухня')} · ${acts[t.state]}</button>`:''}
 ${t.state===0?`<div><button type="button" class="cancel-ticket">${x('Cancelar pedido','Cancel order','Отменить заказ')}</button><small class="cancel-help">${x('Solo antes de empezar a cocinar.','Only before cooking starts.','Пока кухня не начала готовить.')}</small></div>`:''}
 ${t.sample&&t.state<3?refusalForm(x,t.seq,t.state,true):''}
 ${t.state>=3?`<button>${x('Ocultar','Hide','Скрыть')}</button>`:''}<span role="status"></span>`;
 window.v3Ticket?.(t,card);
 if(t.state===3)mountReview(t,card);
 if(!previous){holder.prepend(card);holder.scrollTop=0}
 const link=document.getElementById('showTickets');
 link.hidden=false;
 const active=Array.from(receipts.values()).filter(o=>o.state<3).sort((a,b)=>b.created-a.created);
 link.textContent=active.length?('#'+active[0].id+' · '+steps[active[0].state]):x('Mis pedidos','My orders','Мои заказы');
 if(!previous&&t.state<3&&(!location.hash||location.hash==='#tickets')&&!document.querySelector('dialog[open]'))requestAnimationFrame(()=>card.scrollIntoView({block:'start',behavior:'instant'}));
 card.querySelector('[data-close-ticket]').onclick=()=>{card.hidden=true;link.focus({preventScroll:true})};
 const btn=card.querySelector(':scope > button');
 const cancel=card.querySelector('.cancel-ticket'),reject=card.querySelector('[data-refuse]');
 async function closeTicket(action,reason){
  const buttons=card.querySelectorAll('button');
  buttons.forEach(b=>b.disabled=true);
  try{showPickup(await ticketRequest(action,{listing:pointId,request:t.request,state:t.state,reason}))}
  catch(e){
   if(e.status===409)try{showPickup(await ticketRequest('status',{listing:pointId,request:t.request}))}catch{}
   card.querySelector(':scope > span').textContent=e.message;buttons.forEach(b=>b.disabled=false);
  }
 }
 bindBankPayment(t,card);
 if(cancel)cancel.onclick=()=>{
  if(confirm(x('¿Cancelar el pedido','Cancel order','Отменить заказ')+' #'+t.id+'?'))closeTicket('cancel');
 };
 if(reject)reject.onclick=()=>{
  const field=card.querySelector('select');
  if(field.reportValidity())closeTicket('simulate-reject',field.value);
 };
 card.querySelector('.receipt-link').onclick=()=>{holder.scrollTop=card.offsetTop};
 if(btn)btn.onclick=async()=>{
  if(t.state>=3){
   if(!v3Token())try{localStorage.setItem('fts3:'+ ticketKey(),JSON.stringify(storedTickets().filter(n=>n!==t.request)))}catch{}
   receipts.delete(t.request);card.remove();link.hidden=!holder.children.length;return;
  }
  const cash=t.state===2&&t.payment==='demo';
  if(cash&&!confirm(x('Simular entrega sin cobro','Simulate pickup without a charge','Проверить выдачу без реальной оплаты')+' #'+t.id+' · '+money(t.total)+'?'))return;
  btn.disabled=true;
  try{showPickup(await ticketRequest('simulate',{request:t.request,listing:pointId,state:t.state,...(cash?{cashConfirmed:true,amount:t.total,orderId:t.id}:{})}))}
  catch(e){card.querySelector(':scope > span').textContent=e.message;btn.disabled=false}
 };
}
function trackPickup(bar){
 const holder=document.createElement('div');holder.id='tickets';holder.setAttribute('aria-live','polite');bar.after(holder);
 const link=document.createElement('button');link.id='showTickets';link.hidden=true;
 link.onclick=()=>{
  for(const entry of receipts.values())entry.card.hidden=false;
  const latest=[...receipts.values()].filter(o=>o.state<3).sort((a,b)=>b.created-a.created)[0];
  holder.scrollTop=latest?.card.offsetTop||0;holder.scrollIntoView({block:'start'});
 };
 document.querySelector('.fixed-cart').prepend(link);
 let checking=false;
 const check=async()=>{
  if(checking||document.hidden&&!serviceAlerts.background())return;
  checking=true;
  try{
   const keys=[...new Set([...storedTickets(),...receipts.keys()])].reverse();
   for(const request of keys){
    const old=receipts.get(request);
    if(old?.state>=3||old?.selectingZelle)continue;
    try{
     const t=await ticketRequest('status',{request,listing:pointId});
     if(receipts.get(request)!==old||old?.selectingZelle)continue;
     if(old?.reconnecting&&old.state!==2){
      old.card.querySelector(':scope > span').textContent='';old.reconnecting=false;
     }
     showPickup(t);
    }catch{if(old&&receipts.get(request)===old&&!old.selectingZelle)paymentOffline(old)}
   }
  }finally{checking=false}
 };
 window.addEventListener('offline',()=>{for(const t of receipts.values())if(t.state===2&&!t.sample)paymentOffline(t)});
 window.addEventListener('online',check);
 check();setInterval(check,5000);document.addEventListener('visibilitychange',check);
}

function mountReview(ticket,card){
 const x=pickupText,box=document.createElement('div');
 box.className='order-review';
 card.insertBefore(box,card.querySelector(':scope > button'));
 function done(r){
  ticket.review=r;
  box.innerHTML='<b>'+x('Gracias por tu opinión','Thanks for your review','Спасибо за отзыв')+' · '+r.stars+'/5</b>';
  if(r.note){const p=document.createElement('p');p.textContent=r.note;box.append(p)}
 }
 if(ticket.review)return done(ticket.review);
 box.innerHTML=`<form>
  <b>${x('¿Cómo estuvo tu pedido?','How was your order?','Как вам заказ?')}</b>
  <div class="order-stars">${[1,2,3,4,5].map(i=>`<button type="button" aria-label="${i} / 5" aria-pressed="false" data-rate="${i}">★</button>`).join('')}</div>
  <label>${x('Comentario opcional para el dueño','Optional note for the owner','Комментарий для владельца по желанию')}<textarea maxlength="400" rows="2"></textarea></label>
  <button type="submit" disabled>${x('Enviar reseña','Send review','Отправить отзыв')}</button>
  <p role="status"></p></form>`;
 const form=box.querySelector('form'),submit=form.querySelector('button[type=submit]'),buttons=form.querySelectorAll('[data-rate]');
 let stars=0;
 for(const b of buttons)b.onclick=()=>{
  stars=Number(b.dataset.rate);submit.disabled=false;
  for(const s of buttons){
   s.classList.toggle('filled',Number(s.dataset.rate)<=stars);
   s.setAttribute('aria-pressed',String(Number(s.dataset.rate)===stars));
  }
 };
 form.onsubmit=async ev=>{
  ev.preventDefault();if(!stars||submit.disabled)return;
  submit.disabled=true;const msg=form.querySelector('p');msg.textContent='…';
  const data={listing:pointId,request:ticket.request};
  try{
   const r=await ticketRequest('review',{...data,stars,note:form.querySelector('textarea').value.trim()});
   done(r.review);
  }catch(err){
   try{const t=await ticketRequest('status',data);if(t.review)return done(t.review)}catch{}
   msg.textContent=x('Revisa la conexión y vuelve a intentar.','Check your connection and retry.','Проверьте связь и попробуйте снова.');
   submit.disabled=false;
  }
 };
}
function closingPrice(dish){
 return (dish.closingPercent?`<small class="was"><del>${money(dish.original)}</del> −${dish.closingPercent}%</small>`:'')+money(dish.price);
}
function showClosing(config,expired){
 const deal=config.closing,x=pickupText;
 document.querySelector('.closing-price')?.remove();
 if(!deal)return ()=>{};
 const panel=document.createElement('section');
 panel.className='closing-price';
 const title=document.createElement('strong'),time=document.createElement('time');
 title.textContent=x('Antes del cierre','Closing special','Перед закрытием')+' · −'+deal.percent+'%';
 panel.append(title,time);
 (document.querySelector('#fts-promo') || document.querySelector('.store-hero')).after(panel);
 const end=Date.now()+deal.seconds*1000;
 const paint=()=>{
  const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
  if(!seconds){
   clearInterval(timer);panel.remove();expired();return;
  }
  time.textContent=x('Hasta las ','Until ','До ')+deal.end+' · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 };
 const timer=setInterval(paint,1000);paint();
 return ()=>{clearInterval(timer);panel.remove()};
}
