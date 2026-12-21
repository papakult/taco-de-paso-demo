'use strict';
function clubText(es,en,ru){return ({es,en,ru})[lang]||es}
async function showClub(data){
 const box=document.getElementById('tacoClub'),x=clubText;
 if(!box)return;
 try{
  const d=data||await api('/club');
  if(!box.isConnected)return;
  const points=d.visits+d.reviews+2*d.places;
  const level=points>=20?3:points>=10?2:points>=4?1:0;
  const names=x(['Curioso','Catador','Explorador','Chef del barrio'],['Curious','Taster','Explorer','Neighborhood chef'],['Новичок','Дегустатор','Исследователь','Шеф района']);
  const chip=(kind,no,yes)=>{const m=d.marks[kind];return '<button type="button" data-mark-club="'+kind+'" aria-pressed="'+!!m?.mine+'">'+(m?.mine?yes:no)+' · '+(m?.n||0)+'</button>'};
  const stars=d.votes?'★ '+d.stars+' / 5 · '+d.votes+' '+x('reseñas','reviews','оценок'):x('Sin reseñas todavía','No reviews yet','Оценок пока нет');
  box.innerHTML='<div class="club-row">'+(user.owner?'<b>'+x('Seguidores','Followers','Подписчики')+' '+(d.marks.follow?.n||0)+' · ♥ '+(d.marks.heart?.n||0)+'</b>':chip('heart','♡ '+x('Me gusta','Like','Нравится'),'♥ '+x('Me gusta','Liked','Нравится'))+chip('follow',x('Seguir','Follow','Подписаться'),x('Siguiendo','Following','Вы подписаны')))+'</div><small>'+stars+' · '+x('Degustaciones verificadas','Verified tastings','Проверенные дегустации')+'</small>'+
   (user.owner?'':'<details><summary><img class="evo evo'+level+'" src="./sir-purple.png" alt="Sir Purple">'+names[level]+' · '+points+' XP · '+x('Mis trucks','My trucks','Мои точки')+' ('+d.following.length+')</summary>'+
    '<progress max="20" value="'+Math.min(20,points)+'"></progress><p>'+x('Visita +1, reseña +1, lugar nuevo +2.','Visit +1, review +1, new place +2.','Визит +1, отзыв +1, новое место +2.')+' '+(level<3?names[level+1]+' · '+[4,10,20][level]+' XP':'')+'</p>'+
    d.following.map(r=>'<a class="club-news" href="?lang='+lang+(r.place==='el-jefe'?'':'&listing='+encodeURIComponent(r.place))+'"><b>'+esc(r.name)+'</b><br>'+esc(r.news||x('Ver chat','View chat','Открыть чат'))+'</a>').join('')+'</details>');
  box.onclick=async e=>{
   const b=e.target.closest('[data-mark-club]');if(!b||box.inert)return;
   box.inert=true;
   try{const r=await api('/club',{kind:b.dataset.markClub,on:b.getAttribute('aria-pressed')!=='true'});if(box.isConnected)await showClub(r)}
   catch(err){box.textContent=x('Vuelve a abrir el chat.','Reopen the chat.','Откройте чат заново.')}finally{box.inert=false}
  };
 }catch(err){box.textContent=x('Vuelve a abrir el chat.','Reopen the chat.','Откройте чат заново.')}
}
function postReaction(p,feed){
 if(['sample-tastings','business'].includes(feed))return '';
 return user.owner?'<span> ♥ '+p.hearts+'</span>':'<button type="button" class="heart-post" data-heart="'+p.id+'" aria-pressed="'+!!p.liked+'" aria-label="'+clubText('Me gusta','Like','Нравится')+'">'+(p.liked?'♥ ':'♡ ')+p.hearts+'</button>';
}

// A petal per verified review. Long days are grouped into full rosettes.
function clubMandala(n,key){
 const seed=Array.from(key).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
 const count=n>0?1+(n-1)%60:0,rounds=(n-count)/60;
 const petals=['#ffbd5b','#fc738b','#55dcca','#b8a1ff','#fadd85'];
 let design='<circle r="57" fill="#351955" stroke="#ad82ca" stroke-width="1"/>';
 for(let i=0;i<60;i++){
  const ring=Math.floor(i/12),angle=((i*(seed%2?5:7))%12)*30+15*(ring%2)+seed%30,color=i<count?petals[(ring+i%3+seed)%5]:'#533677';
  design+='<path transform="rotate('+angle+') translate(0 -'+(9+ring*9)+') scale('+(0.52+ring*.18)+' 1)" d="M0 0Q-7-4 0-10Q7-4 0 0Z" fill="'+color+'"/>';
 }
 return '<svg class="club-art" aria-hidden="true" viewBox="-60 -60 120 120">'+design+'<circle r="7" fill="#fff3cd"/><circle r="4" fill="#db586c"/></svg>'+
  (rounds?'<small>'+rounds+' × 60 + '+count+'</small>':'');
}
function guestMosaic(history){
 const total=history.length,colors=['#fa995f','#ffcf69','#a28af4','#ed709d','#75d2c1','#68b9f1'];
 let texture='';
 for(const [index,row] of history.slice(0,20).entries()){
  const hue=Array.from(row.place).reduce((a,c)=>(a*31+c.charCodeAt(0))%colors.length,0);
  const height=110/Math.min(Math.max(5,total),20);
  let strip='<rect width="100" height="'+height+'" fill="'+colors[hue]+'"/>';
  for(let j=0;j<7;j++){
   strip+='<g transform="translate('+(j*16+2)+' '+height/2+') scale('+Math.min(1,height/16)+')"><path d="M0-7L7 0 0 7 -7 0Z" fill="'+colors[(hue+2)%6]+'"/><circle r="3" fill="#fff2ce"/></g>';
  }
  texture+='<g transform="translate(0 '+(110-height*(index+1))+')">'+strip+'</g>';
 }
 return '<svg class="club-art" aria-hidden="true" viewBox="0 0 100 110"><defs><clipPath id="profile-stencil"><circle cx="50" cy="29" r="25"/><path d="M5 89Q10 57 50 57Q90 57 95 89Q95 106 50 106Q5 106 5 89"/></clipPath></defs><g clip-path="url(#profile-stencil)"><rect width="100" height="110" fill="#654889"/>'+texture+'</g></svg>';
}
function pinCounter(d){
 const t=clubText;
 const button=(action,label,tier='')=>'<button type="button" class="secondary" data-pin="'+action+'" data-tier="'+tier+'">'+esc(label)+'</button>';
 if(user.owner){
  const help=t('Activa solo si tienes pines. Entrégalos en persona al revisar el código.','Turn on only when pins are in stock. Hand out the pin in person after checking the code.','Включайте выдачу, только когда значки есть в наличии. Подтвердите код при передаче значка.');
  return '<p>'+help+'</p><p>'+t('Por recoger','Pending','Ждут выдачи')+' '+(d.totals.pending||0)+' · '+t('Entregados','Issued','Выдано')+' '+d.totals.issued+'</p>'+
   button(d.enabled?'off':'on',d.enabled?t('Pausar entregas','Pause pickup','Остановить выдачу'):t('Activar entregas','Enable pickup','Включить выдачу'))+
   (d.enabled?'<label>'+t('Código del cliente','Guest code','Код гостя')+'<input data-pin-code maxlength="14" autocomplete="off" placeholder="ABCD 1234 EFGH"></label>'+button('issue',t('Confirmar entrega','Confirm handoff','Подтвердить выдачу')):'');
 }
 const eligible=d.enabled&&d.here&&!d.sample;
 let result='<p>'+t('Un pin por logro. Pídelo en un lugar que ya visitaste y recógelo ahí.','One pin per milestone. Request it at a place you visited and pick it up there.','Каждый значок можно получить один раз. Подай заявку там, где уже был, и забери его у стойки.')+'</p>';
 if(!eligible)result+='<p class="muted">'+(d.sample?t('La demo no entrega pines.','No pin pickups in demo mode.','В демоверсии значки не выдают.'):!d.enabled?t('Aquí no hay entregas por ahora.','Pickup is paused here.','Здесь выдача пока закрыта.'):t('Primero confirma una visita aquí.','Confirm a visit here first.','Сначала нужен подтвержденный визит сюда.'))+'</p>';
 for(const tier of [1,5,10]){
  const claim=d.claims.find(c=>c.tier===tier);
  result+='<div class="pin-line"><strong>'+tr('badge'+tier)+'</strong><span>'+Math.min(d.history.length,tier)+' / '+tier+'</span>';
  if(claim){
   result+='<small>'+esc(claim.name||claim.place)+'</small>';
   if(claim.issued)result+='<b>'+t('Recogido','Picked up','Получен')+'</b>';
   else result+='<code>'+esc(claim.code.match(/.{4}/g).join(' '))+'</code><small>'+t('Hasta','Valid until','До')+' '+esc(new Date(claim.expires*1000).toLocaleString(lang))+'</small>'+button('cancel',t('Cancelar solicitud','Cancel request','Отменить заявку'),tier);
  }else if(eligible&&tier<=d.history.length)result+=button('request',t('Pedir pin','Request pin','Запросить значок'),tier);
  result+='</div>';
 }
 return result;
}
async function mountKarma(){
 const box=app.querySelector('[data-karma]'),portrait=app.querySelector('[data-portrait]');
 if(!box&&!portrait)return;
 const t=clubText;
 function draw(d){
  if(portrait?.isConnected){
   portrait.innerHTML=guestMosaic(d.history)+'<div><strong>'+t('Mi ruta','My trail','Мой маршрут')+' · '+d.history.length+'</strong><small>'+t('Cada lugar nuevo agrega su propio diseño. Cuenta una degustación o un pedido recogido con reseña.','Each new place adds a pattern. Complete a tasting or review a pickup order.','Каждая новая точка добавляет узор. Получи дегустацию или оставь отзыв о выданном заказе.')+'</small></div>';
  }
  if(!box?.isConnected)return;
  box.innerHTML='<section class="day-flower"><div>'+clubMandala(d.n,place+":"+d.date)+'</div><div><small>'+esc(placeName())+' · '+esc(d.date)+'</small><h3>'+t('Mandala del día','Today’s mandala','Мандала дня')+'</h3><b>'+t('Reseñas','Reviews','Отзывов')+' · '+d.n+'</b><p>'+t('Cada reseña agrega un pétalo. Cada día empezamos de nuevo.','Every review adds a petal. A new pattern starts each day.','Каждый отзыв добавляет лепесток. В полночь начинается новый узор.')+'</p></div></section>'+
    '<section class="pin-desk"><h3>'+t('Pines coleccionables','Collectible pins','Коллекционные значки')+'</h3>'+pinCounter(d)+'<p role="status" data-pin-status>'+(d.handed?t('Entregado','Issued','Выдан')+' · '+tr('badge'+d.handed):'')+'</p><button type="button" class="link-button" data-pin="reload">'+tr('refresh')+'</button></section>';
  box.onclick=async event=>{
   const button=event.target.closest('button[data-pin]');
   if(!button||box.inert)return;
   const action=button.dataset.pin,tier=Number(button.dataset.tier);
   if(action==='issue'&&!confirm(t('¿Entregar este pin ahora?','Hand over this pin now?','Выдать значок сейчас?')))return;
   const payload=action==='reload'?undefined:['off','on'].includes(action)?{action:'enable',enabled:action==='on'}:{action,tier,code:action==='cancel'?d.claims.find(c=>c.tier===tier)?.code:box.querySelector('[data-pin-code]')?.value};
   box.inert=true;
   try{draw(await api('/karma',payload))}
   catch(error){
    const text=error.message==='code'?t('Código inválido, vencido o ya usado.','Invalid, expired or used code.','Код неверный, просрочен или уже использован.'):t('Actualiza para confirmar el estado.','Refresh to check the status.','Обновите, чтобы проверить статус.');
    box.querySelector('[data-pin-status]').textContent=text;
   }finally{box.inert=false}
  };
 }
 try{draw(await api('/karma'))}
 catch(error){
  if(box?.isConnected){box.innerHTML='<button class="secondary" type="button">'+tr('refresh')+'</button>';box.onclick=mountKarma}
  if(portrait?.isConnected)portrait.hidden=true;
 }
}
