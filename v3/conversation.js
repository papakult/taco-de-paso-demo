'use strict';
window.orderConversation=(title,x,send,demo=false)=>{
 const d=document.createElement('dialog');
 d.className='order-talk';
 d.innerHTML='<header><b></b><button type="button" aria-label="'+x('Cerrar','Close','Закрыть')+'">×</button></header><section aria-live="polite"></section><form><input maxlength="400" required autocomplete="off"><button type="submit">'+x('Enviar','Send','Отправить')+'</button></form><small role="status"></small>';
 document.body.append(d);
 const form=d.querySelector('form'),field=form.querySelector('input'),log=d.querySelector('section'),hint=d.querySelector('small');
 d.querySelector('b').textContent=title;
 d.setAttribute('aria-label',title);
 d.querySelector('header button').onclick=()=>d.close();
 field.placeholder=x('Mensaje','Message','Сообщение');field.setAttribute('aria-label',field.placeholder);
 if(demo){
  const label=document.createElement('label');
  label.innerHTML='<input type="checkbox"> '+x('Contestar como cocina de prueba','Reply as demo kitchen','Ответить за демо-кухню');
  form.before(label);
 }
 // A refresh can be slow. Snapshot the confirmed message at the tap, and
 // never let an older poll overwrite the send result or a newer draft.
 const submit=form.querySelector('button[type=submit]');
 let pending,last='',reading=false,sending=false,revision=0,edit=0;
 field.addEventListener('input',()=>edit++);
 async function sync(post){
  if(!d.open||sending||!post&&reading||post&&(form.hidden||!field.value.trim()))return;
  const sentAt=edit,stamp=++revision;
  if(post){sending=true;submit.disabled=true}else reading=true;
  const text=field.value.trim(),demoKitchen=!!d.querySelector('label input:checked');
  try{
   if(post&&(!pending||pending.text!==text||pending.demoKitchen!==demoKitchen))pending={text,demoKitchen,nonce:crypto.randomUUID().replaceAll('-','')};
   const r=await send(post?pending:{});
   if(!d.open||revision!==stamp)return;
   if(post){if(edit===sentAt&&field.value.trim()===text)field.value='';pending=null}
   const version=JSON.stringify(r.messages);
   if(last!==version){
    log.replaceChildren();
    for(const m of r.messages){
     const p=document.createElement('p');p.className=m.side;
     const b=document.createElement('b');b.textContent=m.side==='guest'?x('Cliente','Guest','Гость'):x('Cocina','Kitchen','Кухня');
     p.append(b,document.createTextNode(m.content));log.append(p);
    }
    if(!r.messages.length)log.textContent=x('Escribe sobre este pedido.','Ask about this order.','Здесь можно уточнить детали заказа.');
    last=version;log.scrollTop=log.scrollHeight;
   }
   form.hidden=r.closed; if(demo)d.querySelector('label').hidden=r.closed;
   hint.textContent=r.closed?x('Pedido cerrado','Order closed','Заказ закрыт'):'';
   if(r.closed)clearInterval(timer);
  }catch{if(d.open&&revision===stamp)hint.textContent=x('Sin conexión o chat cerrado','Offline or chat closed','Нет связи или чат закрыт')}
  finally{if(post){sending=false;submit.disabled=false}else reading=false}
 }
 d.showModal();const timer=setInterval(()=>sync(false),4500);d.onclose=()=>{clearInterval(timer);d.remove()};
 form.onsubmit=e=>{e.preventDefault();sync(true)};
 sync(false);
};
