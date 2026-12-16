'use strict';
// A fresh, public URL only, never a draft token, order reference or current browser state.
function installMenuSharing(config){
  const lang=guestLanguage.code;
  const sample={'07':'el-jefe','12':'costa-grill'}[config.point?.number];
  const slug=!config.listing?'menu':config.point?.sample&&sample;
  const link=slug?new URL('./share/'+slug+'-'+lang+'.html',location.href):new URL('/api/share-menu',ownerURL);
  if(!slug){
    link.searchParams.set('listing',config.listing);
    link.searchParams.set('lang',lang);
  }
  const nav=document.querySelector('.pickup-actions');
  const button=document.createElement('button'),status=document.createElement('p');
  button.type='button';button.className='share-menu';
  button.textContent=pickupText('Compartir menú','Share menu','Поделиться меню');
  status.className='share-result';status.setAttribute('role','status');
  button.onclick=async()=>{
    status.replaceChildren();
    if(navigator.share){
      try{await navigator.share({title:document.title,url:link.href});return}
      catch(e){if(e.name==='AbortError')return}
    }
    try{
      await navigator.clipboard.writeText(link.href);
      status.textContent=pickupText('Enlace copiado','Menu link copied','Ссылка на меню скопирована');
    }catch{
      const a=document.createElement('a');a.href=link.href;a.textContent=link.href;
      status.append(pickupText('Copia este enlace','Copy this link','Скопируйте ссылку'),document.createElement('br'),a);
    }
  };
  nav.append(button,status);
}
