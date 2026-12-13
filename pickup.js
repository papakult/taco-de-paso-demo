'use strict';
const pickupText=(es,en,ru)=>({es,en,ru})[guestLanguage.code]||en;
function mountPickup(config){
 const x=pickupText,pt=config.point,bar=document.createElement('div');
 bar.className='mapLink';
 const back=document.createElement('a');
 back.href='./directory.html?lang='+guestLanguage.code+(config.listing?'&listing='+config.listing:'');
 back.textContent=x('Catálogo y mapa','Directory & map','Каталог и карта');
 bar.append(back);
 if(pt){
  const info=document.createElement('span');
  info.textContent=[pt.sample?x('Demo','Demo','Демо'):'',pt.number?'#'+pt.number:'',pt.address,pt.window?x('Ventanilla ','Window ','Окно ')+pt.window:'',pt.configured?(pt.start===pt.end?x('24 h','24 h','24 ч'):(pt.next==null?'':pt.next===0?x('Hoy ','Today ','Сегодня '):x('Mañana ','Tomorrow ','Завтра '))+pt.start+'–'+pt.end+' '+pt.zone.split('/')[1].replaceAll('_',' ')):'',pt.paused?x('En pausa','Paused','Прием на паузе'):pt.accepting?x('Solo pruebas','Test orders only','Только пробные заказы'):x('Sin pedidos','Orders closed','Прием заказов закрыт')].filter(Boolean).join(' · ');
  bar.append(info);
 }
 app.prepend(bar);if(pt)trackPickup(bar);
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
  response=await fetch(ownerURL+'/api/pickup/'+action,{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(13000)});
  t=await response.json();
 }catch{throw Error(x('Sin conexión. Reintenta el mismo pedido.','Connection lost. Retry the same order.','Связь прервалась. Повторите тот же заказ.'))}
 if(!response.ok){
  const messages={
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
async function submitPickup(listing,{request,revision,items,preparations}){
 const key='pending:'+listing,signature=JSON.stringify([revision,Object.entries(items).sort(),preparations]);
 try{
  const prev=JSON.parse(sessionStorage.getItem(key)||'null');
  if(prev?.signature===signature)request=prev.request;
  sessionStorage.setItem(key,JSON.stringify({signature,request}));
 }catch{}
 const result=await ticketRequest('create',{listing,request,revision,items,preparations});
 try{localStorage.setItem(ticketKey(),JSON.stringify([request,...storedTickets().filter(s=>s!==request)].slice(0,12)));sessionStorage.removeItem(key)}catch{}
 return result;
}
function showPickup(t){
 const x=pickupText,holder=document.getElementById('tickets');
 if(!holder)return;
 const previous=receipts.get(t.request);
 if(previous&&previous.state>=t.state)return;
 receipts.set(t.request,t);
 const card=previous?.card||document.createElement('section');t.card=card;
 const steps=[x('Recibido','Received','Принят'),x('En preparación','Preparing','Готовится'),x('Listo para recoger','Ready for pickup','Можно забирать'),x('Entregado','Picked up','Выдан')];
 const acts=[x('Empezar a cocinar','Start cooking','Начать готовить'),x('Marcar listo','Mark ready','Готово'),x('Entregar','Hand over','Выдать')];
 card.className='ticket step-'+t.state;card.dataset.step=t.state;
 card.innerHTML=`<strong>#${escape(t.id)} · ${steps[t.state]}</strong><progress max="4" value="${t.state+1}" aria-label="${steps[t.state]}"></progress>
 <p>${escape(t.location)} · ${escape(t.address)} ${t.window?' · '+x('Ventanilla','Window','Окно')+' '+escape(t.window):''}</p>
 <a class="receipt-link" href="#tickets">${x('Estado en este navegador','Status in this browser','Статус в этом браузере')}</a><details><summary>${money(t.total)} · ${x('Prueba sin cobro','Test · no charge','Тест без оплаты')}</summary>${t.lines.map(l=>`<p>${l.qty} × ${escape(l.name)} · ${money(l.qty*l.price)}${l.omit?.length?`<strong class="order-omissions">${escape(gt('Sin: {ingredients}',{ingredients:l.omit.map(v=>t.sample?guestDishes.ingredient(v):v).join(', ')}))}</strong>`:''}</p>`).join('')}</details>
 ${t.sample&&t.lines.some(l=>l.omit?.length)?`<div class="sample-preps">${t.lines.map(l=>`<p>${l.qty} × ${escape(l.name)} · <b>${l.omit?.length?escape(gt('Sin: {ingredients}',{ingredients:l.omit.map(guestDishes.ingredient).join(', ')})):x('Normal','Regular','Обычная порция')}</b></p>`).join('')}</div>`:''}
 ${t.sample&&t.state<3?`<button>${x('Cocina demo','Demo kitchen','Демо-кухня')} · ${acts[t.state]}</button>`:''}
 ${t.state===3?`<button>${x('Ocultar','Hide','Скрыть')}</button>`:''}<span role="status"></span>`;
 if(!previous){holder.prepend(card);holder.scrollTop=0}
 const link=document.getElementById('showTickets');
 link.hidden=false;
 const active=Array.from(receipts.values()).filter(o=>o.state<3).sort((a,b)=>b.created-a.created);
 link.textContent=active.length?('#'+active[0].id+' · '+steps[active[0].state]):x('Mis pedidos','My orders','Мои заказы');
 if(!previous&&t.state<3&&(!location.hash||location.hash==='#tickets')&&!document.querySelector('dialog[open]'))requestAnimationFrame(()=>card.scrollIntoView({block:'start',behavior:'instant'}));
 const btn=card.querySelector('button');
 card.querySelector('.receipt-link').onclick=()=>{holder.scrollTop=card.offsetTop-holder.offsetTop};
 if(btn)btn.onclick=async()=>{
  if(t.state===3){
   try{localStorage.setItem(ticketKey(),JSON.stringify(storedTickets().filter(n=>n!==t.request)))}catch{}
   card.remove();link.hidden=!holder.children.length;return;
  }
  btn.disabled=true;
  try{showPickup(await ticketRequest('simulate',{request:t.request,listing:pointId,state:t.state}))}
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
  if(checking||document.hidden)return;
  checking=true;
  try{
   const keys=[...new Set([...storedTickets(),...receipts.keys()])].reverse();
   for(const request of keys){
    const old=receipts.get(request);
    if(old?.state===3)continue;
    try{
     const t=await ticketRequest('status',{request,listing:pointId});
     if(old)old.card.querySelector('span').textContent='';
     showPickup(t);
    }catch(e){if(old)old.card.querySelector('span').textContent=pickupText('Reconectando…','Reconnecting…','Восстанавливаем связь…')}
   }
  }finally{checking=false}
 };
 check();setInterval(check,5000);document.addEventListener('visibilitychange',check);
}
