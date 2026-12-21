(()=>{
 'use strict';
 const baseURL=new URL('.',document.currentScript.src);
 const valid=s=>typeof s==='string'&&/^[A-Z]{2}$/.test(s);
 function name(cc,lang){
  if(!valid(cc))return '';
  try{return new Intl.DisplayNames([lang||'en'],{type:'region'}).of(cc)}catch{return cc}
 }
 const flag=cc=>valid(cc)?String.fromCodePoint(...[...cc].map(c=>127397+c.charCodeAt(0))):'';
 const globe='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" width="23" height="23"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg>';
 let load;
 function borders(){
  if(window.countryCoder)return Promise.resolve(window.countryCoder);
  if(!load)load=new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   s.onload=()=>window.countryCoder?resolve(window.countryCoder):reject(Error());
   s.onerror=()=>reject(Error());
   s.src=new URL('geo-v1/country-coder.js',baseURL).href;
   document.head.append(s);
  }).catch(err=>{load=null;throw err});
  return load;
 }
 function position(){
  return new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,{enableHighAccuracy:false,timeout:10000,maximumAge:60000}));
 }
 function mount(heading,{base='',lang='en',token='',key='',current=()=>true}={}){
  if(!heading||(!token&&!key)||heading.querySelector('.countryButton'))return;
  const x=(es,en,ru)=>lang.startsWith('ru')?ru:lang.startsWith('es')?es:en;
  const label=x('País del pedido','Order country','Страна заказа');
  const button=document.createElement('button');
  button.type='button';button.className='countryButton';button.setAttribute('aria-haspopup','dialog');
  heading.append(button);
  let pref=null,dialog,rev=0;
  const live=()=>button.isConnected&&current();
  const active=()=>live()&&dialog?.open;
  const request=async data=>{
   const r=await fetch(base+'/api/v3/country',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(token?data:{key,...data}),cache:'no-store',signal:AbortSignal.timeout(14000)});
   if(!r.ok)throw Error('save');
   return r.json();
  };
  const display=()=>{
   const cc=pref?.country;
   button.setAttribute('aria-label',label+(cc?', '+name(cc,lang):''));
   button.title=button.getAttribute('aria-label');
   button.innerHTML=flag(cc)||globe;
   button.dataset.country=cc||'';
   button.dataset.mode=pref?.mode||'';
  };
  display();
  const first=request({}).then(data=>{if(live()&&!rev){pref=data;display()}}).catch(()=>{});
  button.onclick=async event=>{
   event.stopPropagation();event.preventDefault();
   if(!live()||document.getElementById('countrySheet'))return;
   const d=dialog=document.createElement('dialog');
   d.id='countrySheet';d.setAttribute('aria-labelledby','countryHeading');d.lang=lang;
   d.innerHTML='<div class="geoInner"><div class="geoTop"><h2 id="countryHeading"></h2><button type="button" class="geoClose">×</button></div><div class="geoSummary"><span aria-hidden="true"></span><strong></strong></div><p class="geoMode"></p><p class="geoNote"></p><button type="button" data-locate></button><button type="button" data-network hidden></button><button type="button" data-hide hidden></button><div class="geoMessage" role="status" aria-live="polite"></div></div>';
   const q=s=>d.querySelector(s),loc=q('[data-locate]'),net=q('[data-network]'),off=q('[data-hide]'),status=q('.geoMessage');
   q('h2').textContent=label;
   q('.geoClose').setAttribute('aria-label',x('Cerrar','Close','Закрыть'));
   q('.geoClose').onclick=()=>d.close();
   q('.geoNote').textContent=x('Si aceptas, se usa tu país para estadísticas de platos. Las coordenadas se quedan en tu teléfono.','Share your country for dish statistics. Coordinates stay on your device.','Для статистики блюд передаём только страну. Координаты остаются на устройстве.');
   const busy=b=>{for(const n of [loc,net,off])n.disabled=b};
   const paint=()=>{
    const {mode,country:cc,network}=pref||{};
    q('.geoSummary span').innerHTML=flag(cc)||globe;
    q('.geoSummary strong').textContent=name(cc,lang)||x('Sin país','No country','Без страны');
    q('.geoMode').textContent=({
     preview:cc?x('País aproximado según tu conexión. Solo tú lo ves.','Estimated from your connection. Only you can see it.','По сети. Пока видите только вы.'):x('Elige si quieres compartir tu país.','Choose whether to share your country.','Вы можете указать страну для новых заказов.'),
     location:x('Se usará este país en tus próximos pedidos. Si viajas, actualízalo aquí.','This country applies to new orders. Update it here when you travel.','Сменили страну? Обновите её здесь.'),
     network:x('Se estima el país con tu conexión en cada pedido.','Estimated from your connection on each order.','Определяем по сети при каждом заказе.'),
     off:x('Los nuevos pedidos no incluirán tu país.','New orders won’t include your country.','Новые заказы будут без страны.')
    })[mode]||'';
    loc.textContent=mode==='location'?x('Actualizar mi ubicación','Update location','Обновить по геопозиции'):x('Usar mi ubicación','Use my location','Определить по геопозиции');
    net.hidden=!network||mode==='network';
    net.textContent=x('Usar mi conexión','Use my network','По сети')+' · '+name(network,lang);
    off.hidden=mode==='off'||!mode;
    off.textContent=x('Ocultar bandera y desactivar','Hide flag and turn off','Отключить и скрыть флаг');
   };
   d.addEventListener('countrychange',paint);
   const watch=new MutationObserver(()=>{if(!live()&&d.open)d.close()});
   d.onclose=()=>{watch.disconnect();d.remove()};
   d.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
   d.onclick=e=>{if(e.target===d)d.close()};
   document.body.append(d);paint();busy(true);d.showModal();
   watch.observe(document.body,{subtree:true,childList:true});
   const save=async mode=>{
    if(!active()||d!==dialog||loc.disabled)return;
    const run=++rev;busy(true);
    let params={mode},locating=mode==='location';
    status.textContent=locating?x('Buscando el país…','Finding your country…','Определяю страну…'):'…';
    try{
     if(locating){
      const {coords}=await position();
      if(!active()||d!==dialog)return;
      const coder=await borders();
      params.country=coder.iso1A2Code([coords.longitude,coords.latitude]);
      if(!valid(params.country))throw Error();
      locating=false;
     }
     if(!active()||d!==dialog)return;
     const data=await request(params);
     if(!live()||run!==rev)return;
     pref=data;display();if(active()&&d!==dialog)dialog.dispatchEvent(new Event('countrychange'));
     if(active()&&d===dialog){
      paint();status.textContent=x('Guardado','Saved','Сохранено');
     }
    }catch(err){
     if(!active()||d!==dialog)return;
     status.textContent=locating?x('No pudimos ubicarte. Revisa el permiso de ubicación o vuelve a intentarlo.','Couldn’t locate you. Check location access or try again.','Не удалось определить страну. Проверьте доступ к геопозиции и попробуйте ещё раз.'):x('No se guardó. Inténtalo otra vez.','Couldn’t save. Try again.','Не удалось сохранить. Попробуйте ещё раз.');
    }finally{busy(false)}
   };
   loc.onclick=()=>save('location');net.onclick=()=>save('network');off.onclick=()=>save('off');
   status.textContent='…';
   await first;
   if(active()&&d===dialog){paint();busy(false);status.textContent=pref?'':x('No se pudo cargar el país.','Could not load country.','Не удалось загрузить страну.')}
  };
 }
 window.ftsCountry={mount,flag,name};
})();
