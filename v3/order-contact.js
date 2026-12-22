'use strict';
// A handoff never submits a kitchen ticket or changes checkout state.
function orderContactPanel(app,config,readLines,omissions,remember,isBusy){
 const x=pickupText;
 const label={call:x('Llamar','Call','Позвонить'),sms:'SMS',whatsapp:'WhatsApp'};
 const icons={
  call:'<path d="M5 3h3l2 5-2.4 2.4a14 14 0 0 0 6 6L16 14l5 2v3a2 2 0 0 1-2 2C10.5 20.5 3.5 13.5 3 5a2 2 0 0 1 2-2Z"/>',
  sms:'<path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M6 9h12M6 13h7"/>',
  whatsapp:'<path d="M3.5 16.7A9.8 9.8 0 1 1 7.6 21L2 22.4Z"/><path fill="currentColor" stroke="none" d="M8.4 6.6c-.8 0-1.8 1.3-1.8 2.5 0 3.4 5.1 8.4 8.5 8.4 1.5 0 2.8-1.1 2.8-2.4 0-.4-2.8-1.9-3.2-1.8l-1.2 1.4a8.2 8.2 0 0 1-4.2-4.1l1.2-1.3-1.2-2.7Z"/>'
 };
 const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const end=document.createElement('div');
 end.className='contact-end';
 app.querySelector('.store-footer .pickup-top')?.remove();
 app.querySelector('.fixed-cart').after(end);
 finishPickup(app,config,end);
 const preview=document.createElement('dialog');
 preview.id='order-handoff';preview.setAttribute('aria-labelledby','handoff-title');
 preview.innerHTML=`<form method="dialog"><h2 id="handoff-title">${x('Revisa tu pedido','Review your order','Проверьте заказ')}</h2>
  <button aria-label="${gt('Cerrar')}" type="submit">×</button></form>
  <p>${x('Envía el mensaje en tu app. Espera a que el local confirme tu pedido y la hora de recogida.','Send the message in your app. Wait for the restaurant to confirm your order and pickup time.','Отправьте сообщение в приложении. Дождитесь подтверждения заказа и времени выдачи от заведения.')}</p>
  <label id="handoff-include" hidden><input type="checkbox"> ${x('Incluir mi nota para la cocina','Include my kitchen note','Добавить комментарий для кухни')}</label>
  <textarea id="order-text" rows="7" readonly aria-labelledby="handoff-title"></textarea>
  <div id="handoff-links"></div>
  <button type="button" id="copy-order">${x('Copiar pedido','Copy order','Скопировать заказ')}</button>
  <p role="status"></p><p id="handoff-tip"></p>`;
 app.append(preview);
 const text=preview.querySelector('textarea'),links=preview.querySelector('#handoff-links'),tip=preview.querySelector('#handoff-tip'),status=preview.querySelector('[role=status]');
 const noteLabel=preview.querySelector('#handoff-include'),include=noteLabel.querySelector('input');
 const kitchenNote=()=>app.querySelector('.v3request textarea')?.value.trim().slice(0,180)||'';
 const channels=()=>Object.keys(label).filter(k=>!config.syncNotice&&/^\+[1-9]\d{7,14}$/.test(config.contacts?.[k]));
 function href(k,body=''){
  const phone=config.contacts[k];
  if(k==='call')return 'tel:'+phone;
  const url=k==='sms'?'sms:'+phone:'https://wa.me/'+phone.slice(1);
  if(!body)return url;
  return url+(k==='sms'?(apple?'&body=':'?body='):'?text=')+encodeURIComponent(body);
 }
 function external(k,link){
  link.rel='noopener noreferrer';
  if(k==='whatsapp')link.target='_blank';
  return link;
 }
 function message(lines){
  const rows=[x('Hola, quisiera pedir para recoger en ','Hi, I’d like to order for pickup at ','Хочу заказать с собой в ')+config.name,''];
  let total=0;
  for(const line of lines){
   const subtotal=line.qty*line.price;
   total+=subtotal;
   rows.push(line.qty+' × '+line.name+' · '+money(subtotal));
   if(line.omit?.length)rows.push('  '+gt('Sin: {ingredients}',{ingredients:omissions(line)}));
   if(line.addOns?.length)rows.push('  + '+line.addOns.join(', '));
   if(line.heat)rows.push('  '+spiceLabels()[line.heat]);
  }
  rows.push('',x('Total','Total','Итого')+' '+money(total)+' USD');
  const delay=Number(app.querySelector('.v3request input:checked')?.value);
  if(delay)rows.push(x('Recoger en ','Pickup in ','Забрать через ')+delay+x(' min',' min',' мин'));
  if(include.checked&&kitchenNote())rows.push(x('Nota','Note','Комментарий')+' · '+kitchenNote());
  rows.push(x('¿Me confirman el pedido y a qué hora puedo pasar?','Can you confirm my order and pickup time?','Подтвердите заказ и время выдачи, пожалуйста.'));
  return rows.join('\n');
 }
 function open(k){
  if(isBusy()||!channels().includes(k))return;
  const lines=readLines();
  if(!lines.length)return;
  noteLabel.hidden=!kitchenNote();include.checked=false;
  include.onchange=()=>paint(k,readLines());
  paint(k,lines);
  preview.showModal();preview.scrollTop=0;
  text.style.height=Math.min(310,text.scrollHeight+4)+'px';
 }
 function paint(k,lines){
  const stored=remember();
  text.style.height='auto';text.value=message(lines);
  status.textContent=stored?'':x('Copia el pedido antes de salir.','Copy your order before leaving.','Скопируйте заказ перед выходом.');
  links.replaceChildren();
  for(const key of [k,...channels().filter(a=>a!==k&&a!=='call')]){
   const a=external(key,document.createElement('a'));
   a.href=href(key,text.value);
   const long=a.href.length>1800;
   if(long)a.href=href(key);
   a.dataset.via=key;
   a.textContent=(long?x('Abrir sin texto','Open without text','Открыть без текста'):x('Abrir','Open','Открыть'))+' '+label[key];
   a.onclick=e=>{
    if(!channels().includes(key)||message(readLines())!==text.value||a.href!==new URL(href(key,long?'':text.value)).href){
     e.preventDefault();preview.close();app.querySelector('#cart-open').click();
    }
   };
   links.append(a);
  }
  tip.textContent=(links.firstElementChild.getAttribute('href').includes('=')?'':x('Pedido largo. Copia el texto primero. ','Long order. Copy the text first. ','Длинный заказ. Сначала скопируйте текст. '))+
    x('Si no se abre o falta el texto, copia el pedido y pégalo en el chat.','If the app doesn’t open or the text is missing, copy your order and paste it in the chat.','Если приложение не открылось или текст не появился, скопируйте заказ и вставьте в чат.');
  if(preview.open)text.style.height=Math.min(310,text.scrollHeight+4)+'px';
 }
 preview.querySelector('#copy-order').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(text.value);
   status.textContent=x('Pedido copiado.','Order copied.','Заказ скопирован.');
  }catch{
   text.focus();text.select();text.setSelectionRange(0,text.value.length);
   status.textContent=x('Elige Copiar en tu teléfono.','Choose Copy on your phone.','Нажмите Копировать на телефоне.');
  }
 };
 function buttons(full,invalid){
  const group=document.createElement('div');group.className='contact-row';
  for(const k of channels()){
   const review=full&&k!=='call';
   const el=document.createElement(review?'button':'a');
   el.dataset.channel=k;el.innerHTML=svg(icons[k])+'<span>'+label[k]+'</span>';
   if(review){
    el.type='button';el.setAttribute('aria-haspopup','dialog');
    el.onclick=()=>{if(invalid){if(!app.querySelector('#cart').open)app.querySelector('#cart-open').click();return}open(k)};
   }else{
    external(k,el);el.href=href(k);
   }
   group.append(el);
  }
  return group;
 }
 return (cart,full,invalid)=>{
  end.querySelector('.contact-row')?.remove();
  cart.querySelector('.contact-row')?.remove();
  const phone=app.querySelector('.pickup-panel .point-phone');
  if(phone){
   const call=channels().includes('call')?config.contacts.call:'';
   phone.hidden=!call;
   if(call){phone.href='tel:'+call;phone.textContent=call.replace(/^\+1(\d{3})(\d{3})(\d{4})$/,'+1 ($1) $2-$3')}
   else{phone.textContent='';phone.removeAttribute('href')}
  }
  if(!channels().length)return;
  end.prepend(buttons(full,invalid));
  cart.append(buttons(full,invalid));
 };
}

function finishPickup(app,config,end){
 const pickup=app.querySelector('.pickup-panel'),details=pickup.firstElementChild;
 const x=pickupText,label=details.querySelector('h2'),[address,hours]=details.querySelectorAll('p');
 const place=config.point||{},raw=(config.location||config.address||place.address||'').trim();
 const [street,...region]=raw.split(/\s+·\s+/);
 const city=region.join(' · ')||config.city||'';
 label.replaceChildren();
 const pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 23C10 20 3.5 13 3.5 9a8.5 8.5 0 1 1 17 0c0 4-6.5 11-8.5 14Zm0-11a3 3 0 1 0 0-6 3 3 0 1 0 0 6Z"/></svg>';
 label.innerHTML=pin;
 label.append(x('Recoge aquí','Pickup','Самовывоз'));
 if(street){
  const a=document.createElement('a');
  const gps=Number.isFinite(place.lat)&&Number.isFinite(place.lng)&&Math.abs(place.lat)<=90&&Math.abs(place.lng)<=180&&(place.lat||place.lng);
  const target=gps?place.lat+','+place.lng:[street,city].filter(Boolean).join(', ');
  a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(target);
  a.target='_blank';a.rel='noopener noreferrer';a.textContent=street;
  a.insertAdjacentHTML('beforeend','<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>');
  label.append(' · ',a);
 }
 address.remove();
 hours.textContent=[city,hours.textContent].filter(Boolean).join(' · ');
 const phone=document.createElement('a');phone.className='point-phone';phone.hidden=true;
 hours.after(phone);
 const actions=pickup.querySelector('.pickup-actions');
 end.after(actions);
 const promo=app.querySelector('#fts-promo');
 const costa=guestDishes.isCosta(config);
 const jefe=place.sample&&place.number==='07'||!config.listing&&config.name==='El Jefe Tacos';
 if(!(jefe||costa)||!promo)return;
 const card=document.createElement('aside');
 card.className='chef-poster'+(costa?' chef-costa':'');
 const heading=x('Consejo del chef','Chef’s tip','Совет шефа');
 const tip=costa?x('Agrega limón a los camarones antes de servir.','Add a squeeze of lime to grilled shrimp before serving.','Сбрызните креветки соком лайма перед подачей.'):
 x('Prueba tus tacos con un poco de limón recién exprimido.','Squeeze fresh lime over your tacos before the first bite.','Выжмите немного лайма на тако перед первым укусом.');
 const art=costa?
  '<div class="grill-triptych"><img src="./assets/costa/03.webp" alt=""><img src="./assets/costa/07.webp" alt=""><img src="./assets/costa/20.webp" alt=""><img class="grill-cat" src="./assets/pickup/sir-purple.jpg" alt=""></div>':
  '<img class="chef-photos" src="./assets/pickup/chef-tacos.jpg" alt="" loading="lazy">';
 card.innerHTML=art+'<div class="chef-speech"><strong></strong><span></span></div><button type="button" class="chef-hide"></button>';
 card.querySelector('strong').textContent=heading;
 card.querySelector('span').textContent=tip;
 const close=card.querySelector('button');
 close.setAttribute('aria-label',gt('Cerrar')+' · '+heading);
 // Keep the owner’s content first. Only one expanded placement at the bottom.
 const key='dismiss-chef:'+(config.listing||'00000000-0000-4000-8000-000000000007');
 const adBox=document.createElement('section'),facts=document.createElement('details');
 const labelFact=document.createElement('summary'),adClose=close.cloneNode(true);
 labelFact.textContent=x('Datos sobre la comida','Food facts','Факты о еде');
 facts.className='pickup-facts';facts.append(labelFact);actions.after(facts);
 adBox.className='pickup-sponsor';adClose.setAttribute('aria-label',gt('Cerrar'));
 adBox.append(adClose);pickup.before(card,adBox);
 const hide=()=>{
  try{sessionStorage.setItem(key,'1')}catch{}
  watch.disconnect();card.remove();adBox.hidden=facts.hidden=true;
  label.querySelector('a')?.focus({preventScroll:true});
 };
 const paint=()=>{
  const mode=promo.dataset.mode,paid=mode==='ad';
  card.hidden=paid||mode==='off';
  adBox.hidden=!paid;facts.hidden=mode!=='facts';
  const host=paid?adBox:facts;
  if(promo.parentNode!==host)host.append(promo);
 };
 const watch=new MutationObserver(paint);
 watch.observe(promo,{attributes:true,attributeFilter:['data-mode']});
 close.onclick=adClose.onclick=hide;
 paint();
 try{if(sessionStorage.getItem(key)){watch.disconnect();card.remove();adBox.hidden=facts.hidden=true}}catch{}
}
