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
  info.textContent=[pt.sample?x('Demo','Demo','Демо'):'',pt.number?'#'+pt.number:'',pt.address,pt.window?x('Ventanilla ','Window ','Окно ')+pt.window:'',pt.configured?(pt.start===pt.end?x('24 h','24 h','24 ч'):(pt.next==null?'':pt.next===0?x('Hoy ','Today ','Сегодня '):x('Mañana ','Tomorrow ','Завтра '))+pt.start+'–'+pt.end+' '+pt.zone.split('/')[1].replaceAll('_',' ')):'',pt.paused?x('En pausa','Paused','Прием на паузе'):pt.accepting&&paidPickup(pt)?pickupMethods(pt):pt.accepting?x('Solo pruebas','Test orders only','Только пробные заказы'):x('Sin pedidos','Orders closed','Прием заказов закрыт')].filter(Boolean).join(' · ');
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
 }catch{throw Error(action==='create'?x('Sin conexión. Reintenta el mismo pedido.','Connection lost. Retry the same order.','Связь прервалась. Повторите тот же заказ.'):x('Sin conexión. Vuelve a revisar el pedido.','Connection lost. Check your order again.','Связь прервалась. Проверьте заказ еще раз.'))}
 if(!response.ok){
  const messages={
   missing:missingTicket(),
   request:missingTicket(),
   signin:x('Vuelve a entrar.','Sign in again.','Войдите еще раз.'),
   state:x('El estado cambió. Revisa el pedido.','Status changed. Check your order.','Статус изменился. Проверьте заказ.'),
   closed:x('No se aceptan pedidos.','Orders are closed.','Прием закрыт.'),
   pickupTime:pickupTimeWarning(),
   changed:x('Cambió el menú. Actualiza.','Menu changed. Refresh.','Меню изменилось. Обновите страницу.'),
   stock:x('No hay suficientes porciones. Actualiza el menú.','Not enough portions left. Refresh.','Не хватает порций. Обновите меню.'),
   limit:x('Espera un minuto.','Wait a minute.','Подождите минуту.'),
   items:x('Revisa las cantidades. Máximo 50 platos distintos.','Check amounts. Up to 50 different dishes.','Проверьте количество. До 50 разных блюд.')
  };
  const e=Error(messages[t.error]||x('Vuelve a intentar.','Please retry.','Повторите попытку.'));
  e.status=response.status;e.code=t.error;throw e;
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
function pickupTimeWarning(){
 return pickupText('El local estará cerrado a esa hora. Elige una hora más temprana.','This location will be closed then. Choose an earlier pickup.','К этому времени точка закроется. Выберите время пораньше.');
}
function missingTicket(){
 return pickupText('Este enlace ya no funciona. Abre tus pedidos en el perfil. No vuelvas a pagar.','This link is unavailable. Open your orders in your profile. Don’t pay again.','Ссылка на заказ недоступна. Откройте заказы в профиле. Повторно платить не нужно.');
}
const pickupBanks=['zelle','paypal'];
function bankName(method){return method==='paypal'?'PayPal':'Zelle'}
function paidPickup(point){
 return !!point&&!point.sample&&(point.cash===true||point.zelle===true||point.paypal===true);
}
function pickupMethods(point){
 const x=pickupText,z=point.zelle===true,p=point.paypal===true;
 if(point.cash===false){
  const how=z&&p?x('Zelle o PayPal','Zelle or PayPal','Zelle или PayPal'):p?'PayPal':z?'Zelle':'';
  return how?x(how+' al recoger',how+' at pickup',how+' при получении'):invalidTransfer();
 }
 if(z&&p)return x('Efectivo, Zelle o PayPal al recoger','Cash, Zelle or PayPal at pickup','При получении наличными, через Zelle или PayPal');
 if(z||p){
  const method=p?'PayPal':'Zelle';
  return x('Efectivo o '+method+' al recoger','Cash or '+method+' at pickup','Наличные или '+method+' при получении');
 }
 return x('Efectivo al recoger','Cash at pickup','Наличными при получении');
}
function orderButton(point,total){
 const x=pickupText;
 const label=x('Pedir','Place order','Заказать')+' · '+money(total);
 const hint=total===0?x('Sin costo','No charge','Без оплаты'):pickupMethods(point);
 return label+'<small>'+hint+'</small>';
}
function cashInstructions(point,total){
 const x=pickupText;
 if((!paidPickup(point)&&!point?.sample)||total===0)return '';
 if(point.sample)return '<p class="cash-note">'+x('Prueba el pago en efectivo, con Zelle o con PayPal. No envíes dinero.','Try cash, Zelle or PayPal at pickup. Don’t send money.','Демо выдачи с наличными, Zelle или PayPal. Деньги переводить не нужно.')+'</p>';
 if(point.zelle||point.paypal)return '<p class="cash-note">'+x('Cuando el pedido esté listo, elige cómo pagar y copia el monto. Confirma el pago en tu app.','When your order is ready, choose how to pay and copy the amount. Confirm the payment in your app.','Когда заказ будет готов, выберите способ перевода и скопируйте сумму. Подтвердите перевод в своем приложении.')+'</p>';
 return '<p class="cash-note">'+
 x('Paga en efectivo al recoger. Muestra tu número en la ventanilla.','Pay cash at pickup. Show your order number at the window.','Оплата наличными у окна. Покажите номер заказа при получении.')+'</p>';
}
// Payment apps accept plain dollars and cents where pasting is supported.
function zelleDollars(cents){
 if(!Number.isSafeInteger(cents)||cents<=0)return '';
 return Math.floor(cents/100)+'.'+String(cents%100).padStart(2,'0');
}
function realPickup(t){
 // Old demo clients did not always include a reliable sample flag.
 return t.sample===false&&!!pointId&&!/^00000000-0000-4000-8000-0000000000(07|12|16)$/.test(pointId);
}
function destinationPreview(t){
 if(!realPickup(t)||t.payment!=='cash'||t.state>2||!t.paymentOptions||!zelleDollars(t.total))return '';
 const x=pickupText;
 const lines=pickupBanks.map(method=>{
  const info=t.paymentOptions[method];
  if(!info||!validPayee(info,method))return '';
  return `<div class="destination-row"><b>${bankName(method)}</b> · ${escape(info.recipient)}<br><bdi dir="ltr">${escape(info.account)}</bdi></div>`;
 }).join('');
 if(!lines)return '';
 const note=t.state<2?x('Espera a que diga Listo para recoger antes de pagar.','Wait for Ready for pickup before paying.','Дождитесь готовности заказа. Сейчас платить не нужно.'):
   x('Elige un método antes de enviar dinero.','Choose a method before sending money.','Выберите способ до перевода.');
 return `<div class="destinations"><small>${note}</small>${lines}</div>`;
}
function changeMethod(t){
 if(!t.paymentOptions||!Number.isSafeInteger(t.paymentRevision)||!realPickup(t)||t.state!==2||t[t.payment]?.reportedAt)return '';
 const x=pickupText;
 const methods=pickupBanks.filter(k=>k!==t.payment&&validPayee(t.paymentOptions[k],k));
 if(t.paymentOptions.cash&&t.cashAllowed!==false)methods.push('cash');
 if(!methods.length)return '';
 return `<details class="switch-payment"><summary>${x('Cambiar método de pago','Change payment method','Сменить способ оплаты')}</summary>
 <small>${x('Cámbialo solo si aún no has pagado.','Only switch if you haven’t paid yet.','Меняйте способ только до оплаты.')}</small>
 ${methods.map(k=>`<button type="button" data-switch="${k}">${k==='cash'?x('Efectivo','Cash','Наличные'):bankName(k)}</button>`).join('')}</details>`;
}
function transferChoices(t){
 const x=pickupText,value=zelleDollars(t.total);
 if(t.state!==2||!value)return '';
 const demo=t.sample===true&&t.payment==='demo';
 if(!demo&&(!realPickup(t)||t.payment!=='cash'||t.zelle||t.paypal))return '';
 const methods=pickupBanks.filter(k=>demo||t[k+'Available']===true);
 if(!methods.length)return '';
 const warning=demo?'':x('Toca para elegir y copiar el total.','Tap to choose and copy the total.','Нажмите, чтобы выбрать способ и скопировать сумму.');
 return '<div class="payment-options">'+(warning?'<small>'+warning+'</small>':'')+methods.map(method=>
  `<button type="button" data-transfer="${method}" class="${demo?'demo':'choose'}-${method}"${demo?' aria-pressed="false"':''}>${demo?x('Demo ','Demo ','Демо '):''}${bankName(method)} · ${x('Copiar','Copy','Скопировать')} <bdi dir="ltr">$${value}</bdi></button>`
 ).join('')+(demo?'<div class="copy-feedback" aria-live="polite"></div>':'')+'</div>';
}
function invalidTransfer(){
 return pickupText('Los datos de pago cambiaron o no están disponibles. No envíes dinero. Pregunta en la caja.','Payment details changed or are unavailable. Don’t send money. Check with the cashier.','Реквизиты изменились или недоступны. Не переводите деньги, уточните у кассира.');
}
function validTransfer(t){
 if(t.state!==2||!realPickup(t)||!pickupBanks.includes(t.payment)||!zelleDollars(t.total)||t.bankConflict)return false;
 const offer=t[t.payment];
 if(!offer||pickupBanks.some(k=>k!==t.payment&&t[k]))return false;
 return validPayee(offer,t.payment)&&(Number.isSafeInteger(offer.version)||typeof offer.version==='string'&&offer.version.length>0);
}
function validPayee(info,method){
 if(!info)return false;
 const {account,recipient}=info;
 return typeof account==='string'&&account.length<=120&&
  (/^\+1\d{10}$/.test(account)||/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(account)||
   method==='zelle'&&/^(?=.*[a-zA-Z])[a-zA-Z0-9-]{6,40}$/.test(account))&&
  typeof recipient==='string'&&recipient.trim()===recipient&&recipient.length>=(method==='zelle'?1:2)&&recipient.length<=80&&!/[<>\u0000-\u001F\u202A-\u202E\u2066-\u2069]/.test(recipient);
}
function sameRecipient(a,b){
 const k=a.payment;
 return a.payment===b.payment&&a[k]?.recipient===b[k]?.recipient&&a[k]?.account===b[k]?.account&&a[k]?.version===b[k]?.version;
}
function bankPanel(t,receipt){
 const x=pickupText,method=bankName(t.payment),{account,recipient,reportedAt}=t[t.payment];
 const qr=t.payment==='zelle'&&t.zelle.qr?.length<=72000&&/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(t.zelle.qr)?t.zelle.qr:'';
 if(reportedAt)return `<div class="cash-note bank-details">${receipt}<p role="status">${x('Ya avisaste a la caja. No vuelvas a pagar. Espera la confirmación.','Cashier notified. Don’t pay again. Wait for confirmation.','Кассир получил вашу отметку. Повторно платить не нужно. Дождитесь подтверждения.')}</p></div>`;
 const copyLabel=account.includes('@')?x('Copiar correo','Copy email','Скопировать почту'):account.startsWith('+')?x('Copiar teléfono','Copy phone number','Скопировать телефон'):x('Copiar etiqueta','Copy tag','Скопировать тег');
 return `<div class="cash-note bank-details">
   <strong dir="ltr">${method} · #${escape(t.id)}</strong>
   ${changeMethod(t)}
   <button type="button" class="copy-amount">${x('Copiar monto','Copy amount','Скопировать сумму')} <bdi dir="ltr">$${zelleDollars(t.total)}</bdi></button>
   <div class="copy-feedback" aria-live="polite"></div>
   <p class="bank-how">${qr?x('Escanea el QR de la caja con Zelle o usa estos datos.','In Zelle, scan the QR at the counter or use these details.','В Zelle отсканируйте QR у кассира или введите реквизиты ниже.'):x('Busca a este destinatario en ','Find this recipient in ','Найдите получателя в ')+method+'.'}</p>
   <strong>${escape(recipient)}</strong>
   <div dir="ltr" class="bank-account">${escape(account)}</div>
   <button type="button" class="copy-account copy-${t.payment}">${copyLabel}</button>
   ${qr?`<details class="bank-qr"><summary>${x('Ver QR para otro teléfono','Show QR for another phone','Показать QR для другого телефона')}</summary><img width="220" src="${escape(qr)}" alt="Zelle QR"></details>`:''}
   <p>${x('Verifica el nombre y el monto en tu app. En la nota pon','Check the name and amount in your app. In the memo, put','В приложении сверьте имя и сумму. В комментарии укажите')} <b>#${escape(t.id)}</b>.</p>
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
function bankFeedback(t,job,method,account=false){
 const x=pickupText,attempt=++bankCopyAttempt;
 for(const el of document.querySelectorAll('#tickets .copy-feedback'))el.textContent='';
 job.then(ok=>{
  const current=receipts.get(t.request),el=t.card.querySelector('.copy-feedback');
  if(attempt!==bankCopyAttempt||!el?.isConnected||current?.state!==2||current.reconnecting||current.total!==t.total||current.seq!==t.seq)return;
  if(!current.sample&&(current.payment!==method||!validTransfer(current)||current[method].reportedAt))return;
  const amount=zelleDollars(t.total);
  if(!ok){
   el.textContent=x('Mantén presionado para copiar','Press and hold to copy','Удерживайте, чтобы скопировать')+' ';
   const raw=document.createElement('bdi');raw.dir='ltr';raw.textContent=account?current[method].account:amount;el.append(raw);
   if(current.sample)el.append(' '+x('No pagues.','Don’t pay.','Не платите.'));
  }else if(account){
   el.textContent=x('Dato copiado. Vuelve a copiar el monto si lo necesitas.','Contact copied. Copy the amount again if needed.','Реквизиты скопированы. При необходимости снова скопируйте сумму.');
  }else{
   el.textContent=bankName(method)+' · '+x('Copiado','Copied','Скопировано')+' '+amount+'. '+(t.sample?
    x('Es una prueba. No pagues.','Demo only. Don’t pay.','Это демо. Платить не нужно.'):
    x('Pega el monto en tu app o escríbelo.','Paste the amount in your app or enter it manually.','Вставьте сумму в приложении или введите вручную.'));
  }
 });
}
function bindBankPayment(t,card){
 const x=pickupText,amount=zelleDollars(t.total);
 const key={listing:pointId,request:t.request},payload={...key,orderId:t.id,amount:t.total,paymentRevision:t.paymentRevision};
 const choices=card.querySelectorAll('[data-transfer]'),sent=card.querySelector('.mark-sent');
 const active=()=>receipts.get(t.request)===t&&!t.reconnecting&&t.state===2&&!!amount;
 const matches=next=>next.seq===t.seq&&next.id===t.id&&next.total===t.total&&next.request===t.request&&next.sample===t.sample;
 const controls=card.querySelectorAll('[data-transfer],[data-switch],.copy-amount,.copy-account,.mark-sent');
 function busy(value){
  t.bankBusy=value;
  for(const el of controls)el.disabled=value;
 }
 async function recover(error){
  if(receipts.get(t.request)!==t)return;
  try{
   const fresh=await ticketRequest('status',key);
   if(receipts.get(t.request)!==t)return;
   if(!matches(fresh))return paymentOffline(t,invalidTransfer());
   showPickup(fresh);
   if(receipts.get(t.request)===t){
    if(error.status===404)return paymentOffline(t,missingTicket());
    card.querySelector(':scope > span').textContent=invalidTransfer();
   }
  }catch(e){if(receipts.get(t.request)===t)paymentOffline(t,e.status===404?missingTicket():null)}
 }
 async function copyVerified(method,account=false){
  if(!active()||t.bankBusy)return;
  const choosing=t.payment==='cash';
  if(choosing?t[method+'Available']!==true:!validTransfer(t)||t.payment!==method||t[method].reportedAt)return;
  busy(true);
  const verified=ticketRequest(choosing?method:'status',choosing?{...payload,method}:key).then(next=>{
   if(!active()||!matches(next)||next.payment!==method||!validTransfer(next)||next[method].reportedAt||
      !choosing&&!sameRecipient(t,next))throw Error(invalidTransfer());
   showPickup(next);
   const current=receipts.get(t.request);
   if(!current||!validTransfer(current)||!sameRecipient(current,next)||current.reconnecting)throw Error(invalidTransfer());
  });
  const copied=copyBankText(account?t[method].account:amount,verified);
  bankFeedback(t,verified.then(()=>copied,()=>false),method,account);
  try{await verified}catch(e){await recover(e)}finally{busy(false)}
 }
 for(const choice of choices){
  const method=choice.dataset.transfer;
  if(!pickupBanks.includes(method))continue;
  choice.onclick=()=>{
   if(choice.disabled||!active())return;
   if(!t.sample)return copyVerified(method);
   // A sample selection never requests a payee or reports a real transfer.
   for(const el of choices)el.setAttribute('aria-pressed',String(el===choice));
   bankFeedback(t,copyBankText(amount),method);
  };
 }
 for(const btn of card.querySelectorAll('[data-switch]')){
  btn.onclick=async()=>{
   const method=btn.dataset.switch;
   if(!active()||t.bankBusy||!changeMethod(t)||!['cash',...pickupBanks].includes(method))return;
   if(!confirm(x('¿Todavía no has pagado? Confirma para cambiar de método.','You haven’t paid yet? Confirm to change methods.','Еще не платили? Подтвердите смену способа оплаты.')))return;
   busy(true);
   try{
    const next=await ticketRequest(method,{...payload,method});
    if(!active())return;
    if(!matches(next)||next.state!==2||next.payment!==method||!(next.paymentRevision>t.paymentRevision)||
      (method==='cash'?next.cashAllowed!==true:!validTransfer(next)))throw Error(invalidTransfer());
    showPickup(next);
    card.scrollIntoView({block:'nearest'});
   }catch(e){await recover(e)}finally{busy(false)}
  };
 }
 const retry=card.querySelector('.copy-amount'),account=card.querySelector('.copy-account');
 if(retry)retry.onclick=()=>copyVerified(t.payment);
 if(account)account.onclick=()=>copyVerified(t.payment,true);
 if(sent)sent.onclick=async()=>{
  if(sent.disabled||!active()||t.bankBusy||!validTransfer(t)||t[t.payment].reportedAt)return;
  busy(true);
  try{
   const next=await ticketRequest(t.payment,{...payload,method:t.payment,reportSent:true});
   if(!active())return;
   if(!matches(next)||next.state<2||next.state===2&&(!sameRecipient(t,next)||!next[t.payment]?.reportedAt))throw Error(invalidTransfer());
   showPickup(next);
  }catch(e){await recover(e)}finally{busy(false)}
 };
}
function paymentOffline(t,message){
 t.reconnecting=true;
 for(const el of t.card.querySelectorAll('.payment-options,.bank-details,.destinations'))el.hidden=true;
 const transfer=t.state<=2&&!t.sample&&(t.payment==='cash'||pickupBanks.includes(t.payment));
 t.card.querySelector(':scope > span').textContent=message||(transfer?
  pickupText('Reconectando. No envíes dinero hasta verificar los datos.','Reconnecting. Wait for verified details before paying.','Восстанавливаем связь. Не переводите деньги до проверки реквизитов.'):
  pickupText('Reconectando…','Reconnecting…','Восстанавливаем связь…'));
}
function ticketPayment(t){
 const x=pickupText;
 if(t.state>=4)return '<p>'+x('No hay que pagar.','Nothing due.','Платить не нужно.')+'</p>';
 if(pickupBanks.includes(t.payment)){
  const method=bankName(t.payment),receipt='<strong>'+method+' · #'+escape(t.id)+' · '+money(t.total)+'</strong>';
  if(t.state===3&&realPickup(t)&&t.total>0&&t[t.payment+'Received']===t.total)return '<div class="cash-note">'+receipt+x('Pago recibido','Payment received','Оплата получена')+'</div>';
  if(!validTransfer(t))return '<div class="cash-note bank-details">'+receipt+invalidTransfer()+changeMethod(t)+'</div>';
  return bankPanel(t,receipt);
 }
 if(t.bankConflict||t.zelle||t.paypal||t.payment==='cash'&&!realPickup(t)||!['cash','demo','test'].includes(t.payment))return '<div class="cash-note">'+invalidTransfer()+'</div>';
 if(t.payment==='test')return '';
 const label=t.total===0&&t.payment==='cash'?x('Sin costo','No charge','Без оплаты'):t.state<3?
  (t.sample?x('Total de prueba','Demo total','Пробная сумма'):pickupMethods({cash:t.cashAllowed!==false,zelle:t.zelleAvailable||t.zelleAtPickup,paypal:t.paypalAvailable||t.paypalAtPickup})):
  t.sample?x('Entrega de prueba','Demo pickup','Пробная выдача'):x('Efectivo recibido','Cash received','Наличные получены');
 return `<div class="cash-note">${t.sample?x('Demo sin cobro','Demo · no charge','Демо без оплаты'):''}
 <strong>${label} · ${money(t.total)}</strong>
 ${t.state===2?x('Muestra este número','Show this number','Покажите этот номер')+' <b>#'+escape(t.id)+'</b>':''}
 ${destinationPreview(t)}${transferChoices(t)}</div>`;
}
function showPickup(t){
 const x=pickupText,holder=document.getElementById('tickets');
 if(!holder)return;
 const previous=receipts.get(t.request);
 if(previous){
  if(previous.state>t.state)return;
  if(previous.seq!==t.seq||previous.id!==t.id||previous.total!==t.total||previous.sample!==t.sample){
   paymentOffline(previous,invalidTransfer());return;
  }
  if(previous.state===t.state){
   const k=previous.payment;
   // Only a newer server-confirmed revision may change a selected method.
   const revisionChanged=Number.isSafeInteger(t.paymentRevision)&&Number.isSafeInteger(previous.paymentRevision)&&t.paymentRevision>previous.paymentRevision;
   if((t.paymentRevision??0)<(previous.paymentRevision??0))return;
   if(t.state===2&&previous.bankConflict&&!revisionChanged)t.bankConflict=true;
   if(t.state===2&&pickupBanks.includes(k)){
    // Never substitute a fresh payee on a previously shown transfer, even after reconnecting.
    if(!revisionChanged&&!sameRecipient(previous,t))t.bankConflict=true;
    if(!t.bankConflict&&previous[k]?.reportedAt&&!t[k]?.reportedAt)return;
   }
   if(!previous.reconnecting&&!revisionChanged&&previous.cashAllowed===t.cashAllowed&&
    JSON.stringify(previous.paymentOptions)===JSON.stringify(t.paymentOptions)&&previous.payment===t.payment&&previous.bankConflict===t.bankConflict&&
    pickupBanks.every(key=>previous[key+'Available']===t[key+'Available']&&previous[key+'AtPickup']===t[key+'AtPickup']&&
     previous[key]?.account===t[key]?.account&&previous[key]?.recipient===t[key]?.recipient&&previous[key]?.version===t[key]?.version&&
     previous[key]?.reportedAt===t[key]?.reportedAt&&previous[key]?.qr===t[key]?.qr))return;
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
 // A delayed response for a previous visit must not hide the latest order.
 if(!previous||previous.state!==t.state){
  const newer=(a,b)=>(a.state<3)!==(b.state<3)?a.state<3:a.created>b.created||a.created===b.created&&a.seq>b.seq;
  const next=[...receipts.values()].filter(o=>o!==t&&newer(t,o)).sort((a,b)=>newer(a,b)?-1:1)[0];
  holder.insertBefore(card,next?.card||null);
  if(!previous&&t.state<3&&!card.previousElementSibling)holder.scrollTop=0;
 }
 const link=document.getElementById('showTickets');
 link.hidden=false;
 const active=Array.from(receipts.values()).filter(o=>o.state<3).sort((a,b)=>b.created-a.created);
 link.textContent=active.length?('#'+active[0].id+' · '+steps[active[0].state]):x('Mis pedidos','My orders','Мои заказы');
 if(!previous&&t.state<3&&(!location.hash||location.hash==='#tickets')&&!document.querySelector('dialog[open]'))requestAnimationFrame(()=>{
  if(card.isConnected&&card===holder.querySelector('.ticket'))card.scrollIntoView({block:'start',behavior:'instant'});
 });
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
 const checking=new Set();
 async function read(request,old){
  checking.add(request);
  try{
   const t=await ticketRequest('status',{request,listing:pointId});
   if(receipts.get(request)!==old||old?.bankBusy||!old&&!storedTickets().includes(request))return;
   showPickup(t);
  }catch(e){
   if(old&&receipts.get(request)===old&&!old.bankBusy)paymentOffline(old,e.status===404?missingTicket():null);
  }finally{checking.delete(request)}
 }
 const check=()=>{
  if(document.hidden&&!serviceAlerts.background())return;
  // Each receipt has its own in-flight guard. Older requests can time out
  // without stopping the next refresh of an order that is ready to collect.
  const keys=[...new Set([...storedTickets(),...receipts.keys()])];
  for(const request of keys){
   const old=receipts.get(request);
   if(old?.state>=3||old?.bankBusy||checking.has(request))continue;
   read(request,old);
  }
 };
 window.addEventListener('storage',e=>{
  if(e.storageArea===localStorage&&e.key==='fts3:'+ticketKey()&&!v3Token())check();
 });
 window.addEventListener('offline',()=>{for(const t of receipts.values())if(t.state<3&&!t.sample)paymentOffline(t)});
 window.addEventListener('online',check);
 check();setInterval(check,5000);document.addEventListener('visibilitychange',check);
}

function mountReview(ticket,card,listing=pointId){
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
 const note=form.querySelector('textarea');
 let stars=0,submitting=false;
 function lockReview(locked){
  submitting=locked;
  note.readOnly=locked;
  submit.disabled=locked||!stars;
  for(const star of buttons)star.disabled=locked;
  form.setAttribute('aria-busy',String(locked));
 }
 for(const b of buttons)b.onclick=()=>{
  if(submitting)return;
  stars=Number(b.dataset.rate);submit.disabled=false;
  for(const s of buttons){
   s.classList.toggle('filled',Number(s.dataset.rate)<=stars);
   s.setAttribute('aria-pressed',String(Number(s.dataset.rate)===stars));
  }
 };
 form.onsubmit=async ev=>{
  ev.preventDefault();if(submitting||!stars||submit.disabled)return;
  lockReview(true);const msg=form.querySelector('p');msg.textContent='…';
  const data={listing,request:ticket.request};
  try{
   const r=await ticketRequest('review',{...data,stars,note:note.value.trim()});
   done(r.review);
  }catch(err){
   try{const t=await ticketRequest('status',data);if(t.review)return done(t.review)}catch{}
   msg.textContent=x('Revisa la conexión y vuelve a intentar.','Check your connection and retry.','Проверьте связь и попробуйте снова.');
   lockReview(false);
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
 (document.querySelector('.v3tools') || document.querySelector('.store-hero')).after(panel);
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
