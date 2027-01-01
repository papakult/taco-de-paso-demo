'use strict';
window.mountCompact=function(c){
 guestUsage(c);
 const x=pickupText, el=s=>app.querySelector(s),all=s=>[...app.querySelectorAll(s)],pt=c.point,id=c.listing,lang=guestLanguage.code;
 const ui=(tag,cls,html)=>{const a=document.createElement(tag);a.className=cls;a.innerHTML=html;return a};
 const glyph=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 menu:'<path d="M3 11h18M4 15h16M2 19h20M4 11a8 7 0 0 1 16 0M9 8h.1m3-2h.1m3 2h.1"/>',
 heart:'<path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z"/>',
 map:'<path d="M12 21s-7-7.3-7-12a7 7 0 0 1 14 0c0 4.7-7 12-7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
 bag:'<path d="M4.5 7h15L21 21H3L4.5 7ZM9 10V6a3 3 0 0 1 6 0v4"/>',
 radio:'<rect x="2" y="7" width="20" height="14" rx="3"/><path d="m4 7 15-5M6 12h4m-4 4h3"/><circle cx="16" cy="14" r="3"/>',
 more:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 chat:'<path d="M21 5v10a3 3 0 0 1-3 3H9l-6 4V5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3ZM7 8h10M7 12h6"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 trophy:'<path d="M6 3h12v5a6 6 0 0 1-12 0V3ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10"/>'
 }[name]||'')+'</svg>';
 const mascot='<img alt="" src="./messenger/sir-purple.png">';
 const storage=(k,f)=>{try{return JSON.parse(localStorage.getItem('fts3:'+ 'v3:'+k))??f}catch{return f}};
 function put(k,v){try{localStorage.setItem('fts3:'+ 'v3:'+k,JSON.stringify(v))}catch{}}
 const session=()=>{try{return sessionStorage.getItem('fts3:naproboo-token')||''}catch{return ''}};
 let auth=session(),version=0,loads=0,returnProfile=false,ready=!auth;
 let queue=Promise.resolve();
 const freshKey=()=>{const v=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');put('key',v);return v};
 let key=storage('key','');if(!/^[a-f0-9]{64}$/.test(key))key=freshKey();
 const ref=(new URLSearchParams(location.search).get('ref')||storage('ref','')).slice(0,12);
 if(/^[A-F0-9]{12}$/.test(ref))put('ref',ref);
 const guestGroups=()=>{
  const groups=[];
  try{for(const k of Object.keys(localStorage)){
   if(!k.startsWith('fts3:v3:saved:'))continue;
   const listing=k.slice('fts3:v3:saved:'.length),list=storage('saved:'+listing,[]);
   if(Array.isArray(list)&&list.length)groups.push([listing,list]);
  }}catch{}
  return groups;
 };
 function retireGuest(old){
  if(storage('key','')!==old){key=storage('key','')||freshKey();return}
  try{
   for(const k of Object.keys(localStorage))if(k.startsWith('fts3:v3:saved:')||k.startsWith('fts3:taco-tickets:'))localStorage.removeItem(k);
   localStorage.removeItem('fts3:v3:ref');
  }catch{}
  key=freshKey();
 }
 const saved=new Set(auth?[]:storage('saved:'+id,[])),busyHearts=new Set();
 const heartButtons=new Map();
 function paint(){
  for(const [item,button] of heartButtons){
   button.setAttribute('aria-pressed',String(saved.has(item)));
   button.disabled=!ready||busyHearts.has(item);
  }
 }
 function setSaved(items){saved.clear();for(const item of items)saved.add(item);paint()}
 function ticketWarning(message){
  const holder=el('#tickets');
  if(!holder)return;
  let warning=holder.querySelector('.ticket-link-error');
  if(!message){warning?.remove();return}
  if(!warning){warning=ui('p','ticket-link-error','');warning.setAttribute('role','alert');holder.prepend(warning)}
  warning.textContent=message;
 }
 function clearTickets(){
  ticketWarning('');
  for(const t of receipts.values())t.card?.remove();
  receipts.clear();const btn=el('#showTickets');if(btn)btn.hidden=true;
 }
 function discardAccountCart(){
  try{
   for(const k of Object.keys(sessionStorage)){
    if(/^fts3:(active-cart$|taco-cart:|v3-note:|pending:)/.test(k))sessionStorage.removeItem(k);
   }
  }catch{}
 }
 function sessionChanged(){
  const next=session();if(next===auth)return;
  const previous=auth;auth=next;version++;loads++;queue=Promise.resolve();
  clearTickets();busyHearts.clear();ready=!next;setSaved(next?[]:storage('saved:'+id,[]));
  if(panel.open)panel.close();
  if(previous){
   discardAccountCart();
   // An account switch also discards notes and any outstanding order dialogs.
   if(!document.querySelector('.guest-view[open]'))location.reload();
   else reloadOnReturn=true;
  }else if(next)sync();
 }
 let reloadOnReturn=false;
 function expired(){
  if(auth&&auth===session()){
   sessionStorage.removeItem('fts3:naproboo-token');
   sessionStorage.setItem('fts3:expired','1');
  }
  sessionChanged();
 }
 window.addEventListener('v3-expired',expired);
 async function profile(payload={},expected=auth){
  if(expected!==session()||auth!==expected)throw Error('session');
  const stamp=version,old=key;
  const r=await fetch(ownerURL+'/api/v3/profile',{method:'POST',headers:{'Content-Type':'application/json',...(expected?{Authorization:'Bearer '+expected}:{})},
   body:JSON.stringify({listing:id,key:old,ref,member:!!expected,...payload}),keepalive:payload.action==='save',signal:AbortSignal.timeout(12000)});
  const data=await r.json();
  if(version!==stamp||expected!==session())throw Error('session');
  if(r.status===401){expired();throw Error('session')}
  if(data.error==='retired'){
   retireGuest(old);clearTickets();
   if(!expected){setSaved([]);return profile()}
  }
  if(!r.ok||expected&&!(data.nick||payload.action==='save'))throw Error('offline');
  if(payload.action==='import')retireGuest(old);
  return data;
 }
 async function loadProfile(){
  const start=++loads,stamp=version;
  await queue;
  if(version!==stamp)throw Error('session');
  const data=await profile();
  const wanted=location.hash.match(/^#ticket-(\d+)$/)?.[1];
  if(!auth&&wanted)ticketWarning(x('Entra en tu cuenta para ver este pedido.','Sign in to see this order.','Войдите в свой профиль, чтобы открыть заказ.'));
  if(auth&&start===loads){
   syncNotice.hidden=true;
   ready=true;setSaved(data.saved);
   const pending=[...new Set([...data.active,...(wanted?[Number(wanted)]:[])])];
   for(const seq of pending){
    const request='acct:'+seq;
    if(receipts.has(request)&&seq!==Number(wanted))continue;
    ticketRequest('status',{listing:id,request}).then(ticket=>{
     if(version!==stamp||session()!==auth)return;
     showPickup(ticket);
     if(seq===Number(wanted)){
      ticketWarning('');
      history.replaceState(history.state,'',location.pathname+location.search+'#tickets');
      receipts.get(request)?.card.scrollIntoView({block:'center'});
     }
    }).catch(error=>{
     if(seq===Number(wanted)&&version===stamp&&session()===auth)ticketWarning(error.message);
    });
   }
  }
  return data;
 }
 function sync(){loadProfile().catch(()=>{if(auth&&!ready)syncNotice.hidden=false})}
 const url=(page,venue=id)=>'./'+page+'?lang='+lang+'&listing='+encodeURIComponent(venue);
 const menu=x('Menú','Menu','Меню'),map=x('Mapa','Map','Карта'),basket=x('Carrito','Cart','Корзина'),me=x('Perfil','Profile','Профиль');
 const wait=pt.prep?pt.prep+' '+x('min','min','мин'):'';
 const venue='<b>#'+escape(pt.number)+' · '+escape(c.name)+'</b><small>'+escape(pt.address||c.location)+'</small>';
 const mapURL=url('directory.html')+'#map';
 const header=ui('header','v3top',`<a href="${mapURL}" class="v3where">${glyph('map')}<span>${venue}</span>${glyph('down')}</a><a href="${url('messenger/')}" aria-label="${gt('Chats')}">${glyph('chat')}</a><button type="button" aria-expanded="false" aria-controls="v3tools" aria-label="${x('Radio y ajustes','Radio and settings','Радио и настройки')}">${glyph('more')}</button>`);
 const tools=ui('div','v3tools','');tools.id='v3tools';tools.hidden=true;
 const store=el('.store'),bar=el('.mapLink'),ticket=el('#showTickets');
 store.prepend(header);header.after(tools);
 if(ticket)header.after(ticket);
 const tickets=el("#tickets");if(tickets)ticket.after(tickets);
 tools.append(el('.store-top'),bar,el('.store-hero'));
 el('.pickup-actions')?.remove();
 const radio=el('.store-top-radio'),radioBtn=ui('button','v3radio',glyph('radio'));
 radioBtn.setAttribute('aria-label',gt('Radio'));radioBtn.setAttribute('aria-expanded','false');
 header.querySelector('a+a').before(radioBtn);
 const cmd=header.lastElementChild;
 header.querySelector('a+a,button+a').onclick=e=>{e.preventDefault();el('.guest-chat-link').click()};
 function toggle(on,soundOnly){
   tools.hidden=!on;tools.classList.toggle('radio-only',!!soundOnly);
   cmd.setAttribute('aria-expanded',on&&!soundOnly);radioBtn.setAttribute('aria-expanded',on&&soundOnly);
 }
 cmd.onclick=()=>toggle(tools.hidden||tools.classList.contains('radio-only'),false);
 radioBtn.onclick=()=>toggle(tools.hidden||!tools.classList.contains('radio-only'),true);
 el('#guest-radio-stream')?.addEventListener('playing',()=>radioBtn.classList.add('live'));
 el('#guest-radio-stream')?.addEventListener('pause',()=>radioBtn.classList.remove('live'));
 const promo=el('#fts-promo');if(promo&&promo.parentElement===store)el('.dish-area').after(promo);
 const finder=el('.fts-find'),field=el('#dish-find');
 const rowSwitch=el('#list-mode');
 if(rowSwitch && bar){
   bar.append(rowSwitch);
   rowSwitch.addEventListener('click',()=>{toggle(false,false);el('.dish-area').scrollIntoView({block:'start',behavior:'instant'})});
 }
 const mainTitle=ui('div','v3row',`<h1>${menu} <small>${c.dishes.length}</small></h1><span>${glyph('clock')}${wait}</span>`);
 const search=ui('label','v3search',glyph('search'));search.htmlFor=field.id;
 field.placeholder=x('Busca un platillo','Find a dish','Найти блюдо');
 search.append(field);mainTitle.append(search);finder.before(mainTitle);
 for(const btn of all('.filter-row button')){
  const dish=c.dishes.find(d=>categoryOf(d)===btn.dataset.filter&&d.photo);
  btn.prepend(dish?ui('span','v3thumb',image(dish.photo,'')):ui('span','v3thumb',glyph('menu')));
 }
 const notice=el('.catalog-note');if(notice)el('.menu-grid').after(notice);
 const star=d=>{const r=c.dishRatings?.[d.id];return r?.n?'★ '+Number(r.stars).toFixed(1)+' ('+Number(r.n)+')':''};
 const syncNotice=ui('button','v3retry',x('No se guardó. Toca para actualizar.','Couldn’t sync. Tap to retry.','Нет синхронизации. Обновить'));
 syncNotice.hidden=true;mainTitle.after(syncNotice);
 syncNotice.onclick=()=>{syncNotice.hidden=true;sync()};
 function heart(b,d){
   heartButtons.set(d.id,b);
   b.setAttribute('aria-label',x('Favorito','Favorite','В избранное')+' · '+d.name);
   b.onclick=()=>{
    if(auth!==session()){sessionChanged();return}
    const value=!saved.has(d.id);
    if(!auth){
     // Merge only this tap, including choices made in another tab.
     const latest=storage('saved:'+id,[]);
     if(Array.isArray(latest))setSaved(latest);
     if(value)saved.add(d.id);else saved.delete(d.id);
     put('saved:'+id,[...saved]);paint();return;
    }
    const stamp=version,expected=auth;busyHearts.add(d.id);loads++;paint();
    queue=queue.then(async()=>{
     if(stamp!==version)return;
     try{
      await profile({action:'save',item:d.id,saved:value},expected);
      if(stamp!==version)return;
      if(value)saved.add(d.id);else saved.delete(d.id);
     }catch{if(stamp===version)syncNotice.hidden=false}
     finally{if(stamp===version){busyHearts.delete(d.id);paint()}}
    });
   };
 }
 all('.dish').forEach((a,i)=>{
   const d=c.dishes[i],b=ui('button','v3heart',glyph('heart'));heart(b,d);a.append(b);
   const p=a.querySelector('.dish-price'),foot=a.querySelector('.dish-foot'),add=foot.querySelector('[data-add]');
   foot.prepend(p);
   if(add&&!add.disabled)add.textContent=cartButtonText();
   const kcal=d.nutrition?.kcal;const meta=[star(d),kcal!=null?Math.round(kcal)+' '+x('kcal','kcal','ккал'):''].filter(Boolean).join(' · ');
   if(meta)foot.before(ui('small','v3meta',escape(meta)));
   const pic=a.querySelector('.dish-picture');
   if(i<6&&pic.querySelector('img'))pic.querySelector('img').loading='eager';
   a.querySelector('h3').onclick=()=>pic.click();
 });
 const dock=ui('nav','v3dock',`<button class="active">${glyph('menu')}${menu}</button><a href="${mapURL}">${glyph('map')}${map}</a><button class="v3cart">${glyph('bag')}<span>${basket}</span><b hidden></b></button><button class="v3me">${mascot}${me}</button>`);
 dock.setAttribute('aria-label',x('Navegación','Navigation','Навигация'));app.append(dock);
 dock.firstElementChild.onclick=()=>{toggle(false,false);window.scrollTo({top:0,behavior:'instant'})};
 const panel=ui('dialog','v3sheet','');app.append(panel);
 const open=(title,html)=>{panel.classList.toggle('is-profile',title===me);panel.innerHTML='<header><h2>'+title+'</h2><button aria-label="'+gt('Cerrar')+'">×</button></header><section>'+html+'</section>';panel.querySelector('button').onclick=()=>panel.close();if(!panel.open)panel.showModal();panel.scrollTop=0};
 panel.addEventListener('click',closeOnBackdrop);
 const cart=dock.querySelector('.v3cart');
 let qty=0;
 window.v3Bag=(n,total)=>{qty=n;const b=cart.querySelector('b');b.hidden=!n;b.textContent=n;cart.querySelector('span').textContent=n?money(total):basket};
 cart.onclick=()=>{if(qty)el('#cart-open').click();else open(basket,'<div class="v3venue">'+venue+'</div><p>'+x('Tu carrito está vacío. Elige un platillo.','Your cart is empty. Choose a dish.','Здесь пока пусто. Выберите блюдо в меню.')+'</p><form method="dialog"><button class="v3go">'+menu+'</button></form>')};
 const draftKey='v3-note:'+id;
 let draft={delay:0,note:''};try{Object.assign(draft,JSON.parse(sessionStorage.getItem('fts3:'+ draftKey)||'{}'))}catch{}
 const update=()=>{try{sessionStorage.setItem('fts3:'+ draftKey,JSON.stringify(draft))}catch{}};
 window.v3Order=()=>{
  if(session()!==auth){sessionChanged();throw Error(x('Vuelve a abrir el carrito.','Reopen the cart.','Откройте корзину еще раз.'))}
  return {...draft,ref,...(auth?{member:true}:{key})};
 };
 window.v3Reset=()=>{draft={delay:0,note:''};update()};
 window.v3Checkout=(holder,n,rerender)=>{
  if(!n)return;
  const pickup=holder.querySelector('.cart-pickup');
  pickup.innerHTML=venue+'<small>'+x('Ventanilla','Window','Окно')+' '+escape(pt.window||'1')+' · '+wait+'</small>';
  const slots=[0,15,30,45].filter(d=>!Array.isArray(c.point.pickupDelays)||c.point.pickupDelays.includes(d));
  const expired=!!c.point.accepting&&!slots.includes(draft.delay);
  const notes=ui('section','v3request',`<fieldset><legend>${x('¿Para cuándo?','Pickup time','Когда забрать?')}</legend>${slots.map(n=>`<label><input type="radio" name="delay" value="${n}" ${draft.delay===n?'checked':''}><span>${n?'+'+n:x('Ya','ASAP','Сразу')}</span></label>`).join('')}</fieldset><small>${x('Minutos desde el pedido. La cocina confirma.','Minutes from order. Wait for confirmation.','Минуты с момента заказа. Дождитесь подтверждения кухни.')}</small><label>${x('Nota para la cocina','Kitchen note','Комментарий для кухни')}<textarea maxlength="180" rows="2"></textarea></label>`);
  pickup.after(notes);const input=notes.querySelector('textarea');input.value=draft.note;
  input.oninput=()=>{draft.note=input.value;update()};
  if(expired){
   const alert=ui('p','','');
   alert.textContent=pickupTimeWarning();alert.setAttribute('role','alert');
   notes.querySelector('fieldset').after(alert);
   holder.querySelector('#send-order').disabled=true;
  }
  notes.onchange=e=>{
   if(!e.target.matches('input[name=delay]:checked'))return;
   draft.delay=Number(e.target.value);update();
   if(expired)rerender?.();
  };
  return expired;
 };
 window.v3Ticket=(t,card)=>{
  const box=ui('div','v3ticket','<b>'+escape(t.delay?x('Hora solicitada','Requested time','К выдаче')+' '+new Date(t.created+t.delay*60000).toLocaleTimeString(guestLanguage.locale,{timeZone:pt.zone,hour:'2-digit',minute:'2-digit'}):x('Lo antes posible','ASAP','Как можно скорее'))+'</b><p>'+escape(t.note)+'</p><button>'+glyph('chat')+x('Chat del pedido','Order chat','Чат заказа')+'</button>');
  card.querySelector('strong').after(box);
  box.querySelector('button').onclick=()=>window.orderConversation('#'+t.id+' · '+t.location,x,data=>ticketRequest('conversation',{listing:id,request:t.request,...data}),t.sample);
 };
 window.v3Facts=(holder,d)=>{
   const text=ui('div','v3facts','<b>'+escape([wait,star(d)].filter(Boolean).join(' · '))+'</b><small>'+x('Si tienes alergias, confirma los ingredientes con la cocina.','For allergies, check ingredients with the kitchen.','При аллергии уточните состав у кухни.')+'</small>');
   const names=(d.originalIngredients||[]).join(' ').toLowerCase();
   const flags=[[/leche|queso|crema|cheddar|cotija|mozzarella|yogur|butter|mantequilla/,x('leche','milk','молоко')],[/huevo|mayonesa|mayo\b/,x('huevo','egg','яйцо')],[/trigo|brioche|bolillo|pan de|tortilla de harina/,x('trigo','wheat','пшеница')],[/pescado|salm[oó]n|at[uú]n|mahi/,x('pescado','fish','рыба')],[/camar[oó]n|camarones/,x('mariscos','shellfish','ракообразные')],[/soya|soja/,x('soya','soy','соя')],[/cacahuate|man[ií]/,x('cacahuate','peanut','арахис')],[/s[eé]samo|ajonjol[ií]/,x('ajonjolí','sesame','кунжут')]].filter(([r])=>r.test(names)).map(a=>a[1]);
   if(flags.length)text.prepend(ui('small','allergen',x('Posibles alérgenos','Possible allergens','Возможные аллергены')+' · '+flags.join(', ')));
   if(c.dishRatings?.[d.id]?.n)text.append(ui('small','',x('Reseñas de pedidos con este platillo','Ratings from orders containing this dish','Оценки заказов с этим блюдом')));
   const title=holder.querySelector('#nutrition-title');if(title)title.after(text);else holder.prepend(text);
 };
 const status=[x('Recibido','Received','Принят'),x('En cocina','Cooking','Готовится'),x('Listo','Ready','Готов'),x('Entregado','Picked up','Выдан'),x('Cancelado','Cancelled','Отменен'),x('Rechazado','Declined','Отказ')];
 async function myProfile(){
  if(auth!==session()){sessionChanged();if(reloadOnReturn)return}
  open(me,'<p>…</p>');
  let data;
  const view=panel.querySelector('section');
  try{data=await loadProfile()}catch{
   if(panel.open&&view.isConnected){
    view.innerHTML='<button class="v3go">'+x('Intenta de nuevo','Try again','Загрузить еще раз')+'</button>';
    view.querySelector('button').onclick=myProfile;
   }return
  }
  if(!panel.open||!view.isConnected)return;
  const {n,unique,trucks,friends,orders,code}=data;
  const points=n*10+friends*25;
  const titles=[x('Explorador','Explorer','Исследователь'),x('Foodie','Foodie','Гурман'),x('Leyenda','Legend','Легенда')],tier=points<50?0:points<150?1:2;
  const badges=[[n,1,x('Primer pedido','First pickup','Первый заказ')],[unique,5,x('5 platillos','5 dishes','5 блюд')],[trucks,2,x('Dos paradas','Two stops','Две точки')],[n,10,x('10 pedidos','10 pickups','10 заказов')]];
  const historyRow=(o,i)=>`<button class="v3line" data-history="${i}" data-venue="${escape(o.listing)}"><span><b>${escape(o.location)} · #${o.seq}</b><small>${status[o.state]} · ${new Date(o.created).toLocaleDateString(guestLanguage.locale)}</small><small>${o.lines.map(l=>escape(l.name)).join(', ')}</small></span><b>${money(o.total)}</b></button>`;
  const favs=c.dishes.filter(d=>saved.has(d.id));
  const share=new URL(url(''),location.href);share.searchParams.set('ref',code);
  const inAccount=!!data.nick,groups=guestGroups(),count=groups.reduce((n,g)=>n+g[1].length,0);
  const connect=inAccount?x('Abrir chats','Open chats','Открыть чаты'):x('Entrar como cliente','Guest sign-in','Вход для гостя');
  const help=inAccount?x('Tus favoritos son privados. En el chat eliges qué compartir.','Favorites are private. Choose what to share in chat.','Избранное видно только вам. В чате можно указать свои предпочтения.'):x('Entra con tu nick del chat para ver tus pedidos y puntos en otro teléfono.','Use your chat login to see orders and points on another phone.','Войдите с ником из чата, чтобы открыть заказы и баллы на другом телефоне.');
  const ask=inAccount&&(data.pending||count);
  const merge=ask?`<aside class="v3import"><b>${x('¿Son tuyos estos datos?','Is this your activity?','Это ваши данные?')}</b>
   <p>${x('Pedidos','Orders','Заказы')} · ${data.pending}<br>${x('Favoritos','Favorites','Избранное')} · ${count}</p>
   <button class="v3go" data-import>${x('Pasar a','Move to','Перенести в')} @${escape(data.nick)}</button>
   <button data-skip>${x('Ahora no','Not now','Позже')}</button></aside>`:'';
  open(me,`<div class="v3rank">${mascot}<div><small data-identity>${inAccount?'@'+escape(data.nick):x('Invitado · este dispositivo','Guest · this device','Гость · на этом устройстве')}</small><strong>${titles[tier]} · ${points} ${x('pts','pts','бал.')}</strong><progress value="${points}" max="${tier===0?50:150}"></progress><small>${tier<2?(tier===0?50:150)-points+' '+x('para','to','до уровня')+' '+titles[tier+1]:titles[tier]}</small></div></div>
  <div class="v3member"><button class="v3go" data-chats>${glyph('chat')}${connect}</button>${inAccount?'<button data-logout>'+x('Salir','Sign out','Выйти')+'</button>':''}</div>
  <a class="v3owner" href="${ownerURL}/studio/?owner=1&intent=login&lang=${lang}">${x('Acceso del dueño','Owner sign-in','Вход владельца')}</a>
  <p class="v3hint">${help}</p>${merge}<div data-issue role="status"></div>
  <div class="v3badges">${badges.map(([v,target,label])=>`<div class="${v>=target?'earned':''}">${glyph('trophy')}<b>${label}</b><small>${Math.min(v,target)}/${target}</small></div>`).join('')}</div>
  <p>${x('10 puntos por cada pedido recogido.','10 points per pickup.','За каждый выданный заказ 10 баллов.')}</p>
  <h3>${x('Favoritos','Favorites','Избранное')} · #${escape(pt.number)}</h3>
  ${favs.map(d=>`<button class="v3line" data-fav="${escape(d.id)}">${image(d.photo,'')}<b>${escape(d.name)}</b><span>${money(d.price)}</span></button>`).join('')||x('Toca el corazón del platillo.','Tap a heart to save a dish.','Нажмите на сердечко у блюда.')}
  <div class="v3invite"><h3>${x('Invita a un amigo','Invite a friend','Пригласить друга')}</h3>
  <p>${x('25 puntos cuando recoja su primer pedido.','25 points after their first pickup.','25 баллов, когда друг заберет первый заказ.')} ${x('Amigos','Friends','Друзей')}: ${friends}</p>
  <button class="v3go" id="invite-link">${x('Copiar enlace','Copy link','Скопировать ссылку')} · ${escape(code)}</button></div>
  <h3>${x('Mis pedidos','My orders','Мои заказы')}</h3>
  <div data-orders>${orders.map(historyRow).join('')||x('Sin pedidos.','No orders yet.','Заказов пока нет.')}</div>
  <button class="v3go" data-older ${data.more?'':'hidden'}>${x('Ver pedidos anteriores','Show older orders','Показать предыдущие заказы')}</button>`);
  const identity=auth,device=key;
  window.ftsCountry?.mount(panel.querySelector('header h2'),{base:ownerURL,lang,token:identity,key:device,current:()=>panel.open&&identity===session()&&(!!identity||device===key)});
  panel.querySelector('[data-chats]').onclick=()=>{
   panel.close();returnProfile=true;
   const link=el('.guest-chat-link');link.dataset.backProfile='1';link.click();delete link.dataset.backProfile;
  };
  panel.querySelector('[data-skip]')?.addEventListener('click',()=>panel.querySelector('.v3import').remove());
  const run=async(btn,task)=>{
   btn.disabled=true;
   try{await task()}catch{btn.disabled=false;const warning=panel.querySelector('[data-issue]');if(warning)warning.textContent=x('No se pudo guardar. Intenta de nuevo.','Couldn’t save. Try again.','Не удалось сохранить. Повторите попытку.')}
  };
  panel.querySelector('[data-import]')?.addEventListener('click',e=>run(e.currentTarget,async()=>{
   await profile({action:'import',groups});
   await myProfile();
  }));
  panel.querySelector('[data-logout]')?.addEventListener('click',e=>run(e.currentTarget,async()=>{
   const before=auth;
   const r=await fetch(ownerURL+'/api/chat/logout?listing='+encodeURIComponent(id),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+before},body:'{}',signal:AbortSignal.timeout(10000)});
   if(!r.ok&&r.status!==401)throw Error('offline');
   if(session()===before)sessionStorage.removeItem('fts3:naproboo-token');
   sessionChanged();
  }));
  panel.querySelector('#invite-link').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(share.href);b.textContent=x('Enlace copiado','Copied','Ссылка скопирована')}catch{const input=document.createElement('input');input.value=share.href;b.after(input);input.select()}};
  for(const b of panel.querySelectorAll('[data-fav]'))b.onclick=()=>{panel.close();window.dispatchEvent(new CustomEvent('guest-open-dish',{detail:b.dataset.fav}))};
  const list=panel.querySelector('[data-orders]');
  panel.querySelector('[data-older]').onclick=e=>run(e.currentTarget,async()=>{
   const btn=e.target,more=await profile({before:orders.at(-1).seq});
   if(!list.isConnected)return;
   list.insertAdjacentHTML('beforeend',more.orders.map((o,i)=>historyRow(o,orders.length+i)).join(''));
   orders.push(...more.orders);btn.hidden=!more.more;btn.disabled=false;
  });
  list.onclick=e=>{
   const b=e.target.closest('[data-history]');if(!b)return;
   const o=orders[b.dataset.history];panel.close();
   const t=[...receipts.values()].find(t=>t.seq===o.seq);
   if(!t&&inAccount&&o.state<3){
    if(id!==o.listing){location.href=url('',o.listing)+'#ticket-'+o.seq;return}
    ticketRequest('status',{listing:id,request:'acct:'+o.seq}).then(ticket=>{
     showPickup(ticket);receipts.get(ticket.request)?.card.scrollIntoView({block:'center'});
    }).catch(error=>ticketWarning(error.message));return;
   }
   if(!t&&o.state>=3){
    open('#'+o.seq+' · '+escape(o.location),'<p>'+escape(o.address)+'</p><p>'+status[o.state]+'</p>'+o.lines.map(l=>'<p>'+l.qty+' × '+escape(l.name)+' · '+money(l.qty*l.price)+'</p>').join('')+'<h3>'+money(o.total)+'</h3>');return;
   }
   if(!t||id!==o.listing)location.href=url('',o.listing)+'#tickets';else{t.card.hidden=false;t.card.scrollIntoView({block:'center'})}
  };
 }
 dock.querySelector('.v3me').onclick=myProfile;
 paint();sync();
 addEventListener('storage',e=>{
  if(e.storageArea===sessionStorage&&e.key==='fts3:naproboo-token')sessionChanged();
  if(!auth&&e.storageArea===localStorage&&e.key==='fts3:v3:saved:'+id){
   const list=storage('saved:'+id,[]);
   if(Array.isArray(list))setSaved(list);
  }
  if(e.storageArea===localStorage&&e.key==='fts3:v3:key'&&key!==storage('key','')){
   if(!auth)location.reload();else key=storage('key','')||freshKey();
  }
 });
 addEventListener('popstate',()=>{
  if(history.state?.guestMenuView)return;
  sessionChanged();
  if(reloadOnReturn){location.reload();return}
  if(returnProfile){
   returnProfile=false;
   if(!document.querySelector('dialog[open]'))myProfile();
  }else if(auth)sync();
 });
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 addEventListener('online',()=>{if(auth)sync()});
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&auth&&!history.state?.guestMenuView){
   if(panel.open&&panel.querySelector('.v3rank'))myProfile();else sync();
  }
 });
 try{if(sessionStorage.getItem('fts3:expired')){
  sessionStorage.removeItem('fts3:expired');myProfile();
 }}catch{}

 document.body.classList.add('compact-v3');
 function offer(){
  const deal=el('.daily-offer'); if(!deal||deal.querySelector('.v3cat'))return;
  deal.append(ui('div','v3cat',mascot));const photo=deal.querySelector('.promo-photo');
  if(photo)photo.onclick=()=>deal.querySelector('.promo-details')?.click();
 }
 offer();new MutationObserver(offer).observe(store,{childList:true});
 
 function profileLink(){
  if(location.hash!=='#profile'||history.state?.guestMenuView)return;
  history.replaceState(history.state,'',location.pathname+location.search);
  myProfile();
 }
 addEventListener('hashchange',profileLink);
 profileLink();
 if(location.hash==='#tickets')setTimeout(()=>el('#showTickets')?.click(),500);
};

// Count only actual taps on named features. No form values, profile keys or order details.
function guestUsage(c){
 guestUsage.off?.();
 if(!c.listing||c.preview||c.point?.previewOnly||window.self!==window.top||
    navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const keys=[
  ['.v3where,.v3dock a,.mapLink','map'],['.v3top a:not(.v3where),.guest-chat-link,[data-chats]','chat'],
  ['.v3cart,#cart-open,#hero-cart','cart'],['.v3me','profile'],['.tv-link','tv'],
  ['a[href*="print-live.html"]','pdf'],['.project-link','project'],
  ['.v3radio,#guest-radio','radio'],['[data-nutrition],.dish h3,[data-cover-dish]','dish']
 ];
 const endpoint=ownerURL+'/api/v3/usage/guest?listing='+encodeURIComponent(c.listing);
 const onTap=e=>{
  if(!e.isTrusted||!(e.target instanceof Element))return;
  const entry=keys.find(([selector])=>e.target.closest(selector));
  if(!entry)return;
  fetch(endpoint,{method:'POST',body:entry[1],credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
 };
 document.addEventListener('click',onTap,true);
 guestUsage.off=()=>document.removeEventListener('click',onTap,true);
}
