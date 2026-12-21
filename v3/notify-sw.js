'use strict';
// No fetch interception. The worker only handles encrypted alerts and same-origin links.
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
 const d=e.data?.json()||{};
 const owner=d.role==='owner',lang=['en','ru','es'].includes(d.lang)?d.lang:'en';
 const tr=(es,en,ru)=>({es,en,ru})[lang];
 const deal=d.kind==='deal'&&d.role==='guest';
 const expired=deal&&!(d.expires>Date.now()/1000);
 const preview=deal&&d.preview===true;
 if(deal&&(!d.listing||!Number.isInteger(d.percent)||d.percent<1||d.percent>90))return;
 const chat=d.kind==='message'||d.kind==='invite';
 const target=new URL(owner?(chat?'messenger.html':'studio/'):(chat?'messenger/index.html':'./'),self.registration.scope);
 target.searchParams.set('lang',lang);
 if(d.listing&&d.listing!=='el-jefe')target.searchParams.set(owner&&!chat?'manage':'listing',d.listing);
 if(owner&&chat)target.searchParams.set('mode','owner');
 if(owner&&!chat&&d.kind!=='test')target.searchParams.set('kitchen','1');
 if(!owner&&!chat&&d.order)target.hash='tickets';
 if(deal)target.hash='menu-items';
 const titles={
  deal:d.name+' · '+tr(d.percent+'% de descuento',d.percent+'% off','Скидка '+d.percent+'%'),
  test:tr('Avisos activados','Notifications enabled','Уведомления включены'),
  new:tr('Nuevo pedido','New order','Новый заказ'),
  preparing:tr('Estamos preparando tu pedido','Your order is being prepared','Заказ готовится'),
  ready:tr('Tu pedido está listo','Ready for pickup','Можно забирать'),
  served:tr('Pedido entregado','Order picked up','Заказ выдан'),
  reject:tr('La cocina rechazó el pedido','Order declined','Кухня отказала в заказе'),
  cancel:tr('El cliente canceló el pedido','Guest cancelled','Гость отменил заказ'),
  message:tr('Nuevo mensaje','New message','Новое сообщение'),
  invite:tr('Te invitaron a probar un platillo','Tasting invitation','Приглашение на дегустацию')
 };
 const action=chat?tr('Abrir chats','Open chats','Открыть чаты'):owner?tr('Ver pedidos','View orders','Открыть заказы'):tr('Abrir menú','Open menu','Открыть меню');
 const title=expired?d.name+' · '+tr('Oferta terminada','Offer ended','Акция завершилась'):titles[d.kind]||action;
 const detail=preview?tr('Solo una prueba. No aplica el descuento.','Test only. No discount applies.','Это проверка. Цена в меню не меняется.'):
  expired?'':tr('Hasta las ','Until ','До ')+d.end+tr(' hora local',' local time',' по местному времени');
 const tag=[d.role,d.listing,preview?'trial':deal?'deal':chat?'chat':d.order||'test'].join(':');
 e.waitUntil(self.registration.showNotification(title+(d.order?' #'+d.order:''),{
  body:deal?[detail,action].filter(Boolean).join(' · '):[d.name,action].filter(Boolean).join(' · '),lang,tag,renotify:true,data:{url:target.href}
 }));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil((async()=>{
  const url=new URL(e.notification.data.url);
  if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(w=>w.url===url.href);
  if(existing)return existing.focus();
  return clients.openWindow(url.href);
 })());
});
