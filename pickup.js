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
  language:()=>guestLanguage.code,listing:pointId,endpoint:ownerURL+'/api/chat',token:()=>sessionStorage.getItem('naproboo-token'),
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
function storedTickets(){
 try{return JSON.parse(localStorage.getItem(ticketKey())||'[]').filter(t=>/^[0-9a-f]{32}$/.test(t)).slice(0,12)}catch{return []}
}
async function ticketRequest(action,data){
 const x=pickupText;
 let response,t;
 try{
  const token=action==='review'&&sessionStorage.getItem('naproboo-token');
  response=await fetch(ownerURL+'/api/pickup/'+action,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(13000)});
  t=await response.json();
 }catch{throw Error(x('Sin conexión. Reintenta el mismo pedido.','Connection lost. Retry the same order.','Связь прервалась. Повторите тот же заказ.'))}
 if(!response.ok){
  const messages={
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
 const key='pending:'+listing,signature=JSON.stringify([revision,Object.entries(items).sort(),preparations]);
 try{
  const prev=JSON.parse(sessionStorage.getItem(key)||'null');
  if(prev?.signature===signature)request=prev.request;
  sessionStorage.setItem(key,JSON.stringify({signature,request}));
 }catch{}
 const result=await ticketRequest('create',{listing,request,revision,items,preparations,payment,pushDevice:appPush.device()});
 try{localStorage.setItem(ticketKey(),JSON.stringify([request,...storedTickets().filter(s=>s!==request)].slice(0,12)));sessionStorage.removeItem(key)}catch{}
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
 if(point.sample)return '<p class="cash-note">'+x('Demo de pago en efectivo en ventanilla. No tienes que pagar.','Cash pickup demo. No payment needed.','Пробный расчет наличными у окна. Платить не нужно.')+'</p>';
 if(total===0)return '';
 if(point.zelle)return '<p class="cash-note">'+x('Cuando esté listo, puedes elegir Zelle en la ventanilla. Haz el pago en la app de tu banco. La caja confirma el depósito.','When your order is ready, you can choose Zelle at the window. Send the payment in your bank app. The cashier will confirm it.','Когда заказ будет готов, у окна можно выбрать Zelle. Перевод сделайте в приложении банка. Кассир проверит зачисление.')+'</p>';
 return '<p class="cash-note">'+
 x('Paga en efectivo al recoger. Muestra tu número en la ventanilla.','Pay cash at pickup. Show your order number at the window.','Оплата наличными у окна. Покажите номер заказа при получении.')+'</p>';
}
function ticketPayment(t){
 const x=pickupText;
 if(t.state>=4)return '<p>'+x('No hay que pagar.','Nothing due.','Платить не нужно.')+'</p>';
 if(t.payment==='zelle'){
  const receipt='<strong>#'+escape(t.id)+' · '+money(t.total)+'</strong>';
  if(t.state===3)return '<div class="cash-note">'+x('Zelle recibido','Zelle received','Получено через Zelle')+receipt+'</div>';
  if(!t.zelle)return '<div class="cash-note">'+receipt+x('Los datos cambiaron. No envíes dinero. Habla con la caja.','Details changed. Do not send money. Check with the cashier.','Реквизиты изменились. Не переводите деньги, уточните у кассира.')+'</div>';
  const {account,recipient,qr}=t.zelle;
  return `<div class="cash-note bank-details"><strong>Zelle · ${t.zelle.reportedAt?x('Por verificar','Awaiting verification','Ждем проверки кассиром'):x('Pago en la app de tu banco','Pay in your bank app','Перевод в приложении банка')}</strong>${receipt}
   <p>${x('Verifica el nombre en tu banco antes de enviar.','Check the recipient in your bank before sending.','Сверьте получателя в приложении банка перед переводом.')}</p>
   <strong>${escape(recipient)}</strong><div dir="ltr">${escape(account)}</div>
   <button type="button" class="copy-amount">${x('Copiar monto','Copy amount','Скопировать сумму')} · ${(t.total/100).toFixed(2)}</button>
   <button type="button" class="copy-zelle" >${x('Copiar correo o etiqueta','Copy email or tag','Скопировать почту или тег')}</button>
   ${qr?`<img width="220" src="${escape(qr)}" alt="Zelle QR">`:''}
   <p>${x('En tu banco, agrega el número de pedido en la nota. Si ya pagaste, no vuelvas a enviar dinero. La caja confirma el depósito.','In your bank app, put the order number in the memo. If you already paid, do not send again. The cashier verifies the deposit.','Укажите номер заказа в сообщении к переводу. Если уже оплатили, не отправляйте деньги повторно. Кассир проверит зачисление.')}</p>
   ${t.zelle.reportedAt?`<p role="status">${x('Avisaste a la caja. Espera la verificación.','Cashier notified. Wait for verification.','Кассир видит вашу отметку. Дождитесь проверки.')}</p>`:`<button type="button" class="mark-sent">${x('Ya envié el pago','I sent the payment','Я отправил перевод')}</button>`}
  </div>`;
 }
 if(!['cash','demo'].includes(t.payment))return '';
 const label=t.total===0&&t.payment==='cash'?x('Sin costo','No charge','Без оплаты'):t.zelleAvailable||t.zelleAtPickup?x('Efectivo o Zelle','Cash or Zelle','Наличные или Zelle'):t.state<3?(t.sample?x('Total de prueba','Demo total','Пробная сумма'):x('Efectivo en ventanilla','Cash at pickup','Наличными у окна')):
   t.sample?x('Entrega de prueba','Demo pickup','Пробная выдача'):x('Efectivo recibido','Cash received','Наличные получены');
 return `<div class="cash-note">${t.sample?x('Demo sin cobro','Demo · no charge','Демо без оплаты'):''}
 <strong>${label} · ${money(t.total)}</strong>
 ${t.state===2?x('Muestra este número','Show this number','Покажите этот номер')+' <b>#'+escape(t.id)+'</b>':''}
 ${t.zelleAvailable?`<button type="button" class="choose-zelle">${x('Elegir Zelle en ventanilla','Choose Zelle at the window','Выбрать Zelle у окна')}</button>`:''}</div>`;
}
function showPickup(t){
 const x=pickupText,holder=document.getElementById('tickets');
 if(!holder)return;
 const previous=receipts.get(t.request);
 if(previous){
  if(previous.state>t.state)return;
  if(previous.state===t.state){
   if(previous.zelle?.reportedAt&&!t.zelle?.reportedAt&&t.zelle)return;
   if(t.state!==2&&previous.zelleAtPickup===t.zelleAtPickup||previous.payment==='zelle'&&t.payment!=='zelle')return;
   if(previous.payment===t.payment&&previous.zelleAvailable===t.zelleAvailable&&previous.zelleAtPickup===t.zelleAtPickup&&
      previous.zelle?.account===t.zelle?.account&&previous.zelle?.reportedAt===t.zelle?.reportedAt&&previous.zelle?.qr===t.zelle?.qr)return;
  }
 }
 receipts.set(t.request,t);
 const focusTicket=()=>{
  const panel=document.querySelector('.guest-view[open]');
  if(panel)panel.close();
  requestAnimationFrame(()=>{holder.scrollIntoView({block:'center'});holder.scrollTop=t.card.offsetTop-holder.offsetTop});
 };
 const card=previous?.card||document.createElement('section');t.card=card;
 const steps=[x('Recibido','Received','Принят'),x('En preparación','Preparing','Готовится'),x('Listo para recoger','Ready for pickup','Можно забирать'),x('Entregado','Picked up','Выдан'),...closeLabels(x)];
 const acts=[x('Empezar a cocinar','Start cooking','Начать готовить'),x('Marcar listo','Mark ready','Готово'),t.payment==='demo'?x('Simular pago y entrega','Simulate cash & pickup','Проверить оплату и выдачу'):x('Entregar','Hand over','Выдать')];
 const statusKey='seen:'+pointId+':'+t.seq;
 let seen=previous?.state;
 try{
  seen??=sessionStorage.getItem(statusKey);
  sessionStorage.setItem(statusKey,String(t.state));
 }catch{}
 if(seen!=null&&Number(seen)<t.state)serviceAlerts.announce('order'+t.seq+'-'+t.state,'#'+t.id+' · '+steps[t.state],focusTicket);
 card.className='ticket step-'+t.state;card.dataset.step=t.state;
 card.innerHTML=`<strong>#${escape(t.id)} · ${steps[t.state]}</strong>${t.state<4?`<progress max="4" value="${t.state+1}" aria-label="${steps[t.state]}"></progress>`:t.state===5?`<p>${refusalReasons(x)[t.reason]||''}</p>`:''}
 <p>${escape(t.location)} · ${escape(t.address)} ${t.window?' · '+x('Ventanilla','Window','Окно')+' '+escape(t.window):''}</p>
 ${ticketPayment(t)}
 <a class="receipt-link" href="#tickets">${x('Estado en este navegador','Status in this browser','Статус в этом браузере')}</a><details><summary>${money(t.total)} · ${t.payment==='test'?x('Prueba sin cobro','Test · no charge','Тест без оплаты'):x('Ver pedido','Order details','Состав заказа')}</summary>${t.lines.map(l=>`<p>${l.qty} × ${escape(l.name)} · ${money(l.qty*l.price)}${addOnMarkup(l)}${l.omit?.length?`<strong class="order-omissions">${escape(gt('Sin: {ingredients}',{ingredients:l.omit.map(v=>t.sample?guestDishes.ingredient(v):v).join(', ')}))}</strong>`:''}</p>`).join('')}</details>
 ${t.sample&&t.lines.some(l=>l.omit?.length||l.addOns?.length||l.heat)?`<div class="sample-preps">${t.lines.map(l=>`<p>${l.qty} × ${escape(l.name)} · <b>${l.omit?.length?escape(gt('Sin: {ingredients}',{ingredients:l.omit.map(guestDishes.ingredient).join(', ')})):l.heat||l.addOns?.length?'':x('Normal','Regular','Обычная порция')}</b>${addOnMarkup(l)}</p>`).join('')}</div>`:''}
 ${t.sample&&t.state<3?`<button>${x('Cocina demo','Demo kitchen','Демо-кухня')} · ${acts[t.state]}</button>`:''}
 ${t.state===0?`<div><button type="button" class="cancel-ticket">${x('Cancelar pedido','Cancel order','Отменить заказ')}</button><small class="cancel-help">${x('Solo antes de empezar a cocinar.','Only before cooking starts.','Пока кухня не начала готовить.')}</small></div>`:''}
 ${t.sample&&t.state<3?refusalForm(x,t.seq,t.state,true):''}
 ${t.state>=3?`<button>${x('Ocultar','Hide','Скрыть')}</button>`:''}<span role="status"></span>`;
 if(t.state===3)mountReview(t,card);
 if(!previous){holder.prepend(card);holder.scrollTop=0}
 const link=document.getElementById('showTickets');
 link.hidden=false;
 const active=Array.from(receipts.values()).filter(o=>o.state<3).sort((a,b)=>b.created-a.created);
 link.textContent=active.length?('#'+active[0].id+' · '+steps[active[0].state]):x('Mis pedidos','My orders','Мои заказы');
 if(!previous&&t.state<3&&(!location.hash||location.hash==='#tickets')&&!document.querySelector('dialog[open]'))requestAnimationFrame(()=>card.scrollIntoView({block:'start',behavior:'instant'}));
 const btn=card.querySelector(':scope > button');
 const cancel=card.querySelector('.cancel-ticket'),reject=card.querySelector('[data-refuse]');
 async function closeTicket(action,reason){
  const buttons=card.querySelectorAll('button');
  buttons.forEach(b=>b.disabled=true);
  try{showPickup(await ticketRequest(action,{listing:pointId,request:t.request,state:t.state,reason}))}
  catch(e){
   if(e.status===409)try{showPickup(await ticketRequest('status',{listing:pointId,request:t.request}))}catch{}
   card.querySelector('span').textContent=e.message;buttons.forEach(b=>b.disabled=false);
  }
 }
 const choose=card.querySelector('.choose-zelle'),copy=card.querySelector('.copy-zelle');
 const amount=card.querySelector('.copy-amount');
 if(amount)amount.onclick=async()=>{
  const text=(t.total/100).toFixed(2);
  try{await navigator.clipboard.writeText(text);amount.textContent=x('Copiado','Copied','Скопировано')+' · '+text}
  catch{amount.textContent=text;amount.style.userSelect='all'}
 };
 const sent=card.querySelector('.mark-sent');
 if(sent)sent.onclick=async()=>{
  if(sent.disabled)return;
  sent.disabled=true;
  try{showPickup(await ticketRequest('zelle',{listing:pointId,request:t.request,orderId:t.id,amount:t.total,reportSent:true}))}
  catch(e){if(sent.isConnected){card.querySelector('span').textContent=e.message;sent.disabled=false}}
 };
 if(choose)choose.onclick=async()=>{
  if(choose.disabled)return;
  choose.disabled=true;
  const key={listing:pointId,request:t.request};
  try{showPickup(await ticketRequest('zelle',{...key,orderId:t.id,amount:t.total}))}
  catch(e){
   try{showPickup(await ticketRequest('status',key))}catch{}
   if(choose.isConnected){card.querySelector('span').textContent=e.message;choose.disabled=false}
  }
 };
 if(copy)copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(t.zelle.account);copy.textContent=x('Copiado','Copied','Скопировано')}
  catch{copy.textContent=x('Mantén pulsado el texto para copiar','Press and hold the text to copy','Удерживайте текст, чтобы скопировать')}
 };
 if(cancel)cancel.onclick=()=>{
  if(confirm(x('¿Cancelar el pedido','Cancel order','Отменить заказ')+' #'+t.id+'?'))closeTicket('cancel');
 };
 if(reject)reject.onclick=()=>{
  const field=card.querySelector('select');
  if(field.reportValidity())closeTicket('simulate-reject',field.value);
 };
 card.querySelector('.receipt-link').onclick=()=>{holder.scrollTop=card.offsetTop-holder.offsetTop};
 if(btn)btn.onclick=async()=>{
  if(t.state>=3){
   try{localStorage.setItem(ticketKey(),JSON.stringify(storedTickets().filter(n=>n!==t.request)))}catch{}
   receipts.delete(t.request);card.remove();link.hidden=!holder.children.length;return;
  }
  const cash=t.state===2&&t.payment==='demo';
  if(cash&&!confirm(x('Simular entrega sin cobro','Simulate pickup without a charge','Проверить выдачу без реальной оплаты')+' #'+t.id+' · '+money(t.total)+'?'))return;
  btn.disabled=true;
  try{showPickup(await ticketRequest('simulate',{request:t.request,listing:pointId,state:t.state,...(cash?{cashConfirmed:true,amount:t.total,orderId:t.id}:{})}))}
  catch(e){card.querySelector('span').textContent=e.message;btn.disabled=false}
 };
}
function trackPickup(bar){
 const holder=document.createElement('div');holder.id='tickets';holder.setAttribute('aria-live','polite');bar.after(holder);
 const link=document.createElement('button');link.id='showTickets';link.hidden=true;
 link.onclick=()=>{holder.scrollTop=0;holder.scrollIntoView({block:'start'})};
 document.querySelector('.fixed-cart').prepend(link);
 let checking=false;
 const check=async()=>{
  if(checking||document.hidden&&!serviceAlerts.background())return;
  checking=true;
  try{
   const keys=[...new Set([...storedTickets(),...receipts.keys()])].reverse();
   for(const request of keys){
    const old=receipts.get(request);
    if(old?.state>=3)continue;
    try{
     const t=await ticketRequest('status',{request,listing:pointId});
     if(old?.reconnecting){old.card.querySelector('span').textContent='';old.reconnecting=false}
     showPickup(t);
    }catch(e){if(old)old.reconnecting=true;if(old)old.card.querySelector('span').textContent=pickupText('Reconectando…','Reconnecting…','Восстанавливаем связь…')}
   }
  }finally{checking=false}
 };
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
 document.querySelector('.store-hero').after(panel);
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
