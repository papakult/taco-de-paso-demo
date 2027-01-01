(()=>{
 'use strict';
 const url=new URL(location.href),param=url.searchParams;
 const root=document.getElementById('ftsGuest'),locale=document.getElementById('locale');
 let lang=['es','en','ru'].includes(param.get('lang'))?param.get('lang'):'es';
 const id=param.get('listing')||'';
 const place=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)?'&listing='+id.toLowerCase():'';
 const toChat=param.get('from')==='chat';
 const map=()=>'./directory.html?lang='+lang+place;
 const menu=()=>'./?lang='+lang+place;
 const next=()=>toChat?'./messenger/?lang='+lang+place+(param.get('channel')==='tastings'?'&channel=tastings':''):place?menu():map()+'&welcome=guest';
 const key='naproboo-token';
 let token='',control,avatarOpen=false;
 try{token=sessionStorage.getItem('fts3:'+ key)||''}catch{}
 const update=()=>{
  document.documentElement.lang=lang;
  document.title=({es:'Cuenta de invitado',en:'Guest profile',ru:'Профиль гостя'})[lang]+' | FTS';
  const link=document.getElementById('roles');
  link.href=map()+'&entry=1';
  link.textContent=({es:'Cambiar de perfil',en:'Switch roles',ru:'Выбрать роль'})[lang];
  locale.value=lang;
 };
 update();
 locale.onchange=()=>{
  lang=locale.value;param.set('lang',lang);history.replaceState(null,'',url);update();if(!avatarOpen)control?.changeLanguage(lang);
 };
 if(!window.ftsAccess){root.textContent=({es:'Recarga la página para entrar.',en:'Reload to sign in.',ru:'Обновите страницу для входа.'})[lang];return}
 function bind(){
  control=window.ftsAccess({
   root,role:'guest',lang,intent:param.get('intent'),
   back:()=>place?{label:'menu',href:menu()}:{label:'map',href:map()+'&nearby=0'},
   onSession(value){token=value},
   async exit(){
    const leaving=token;
    try{if(leaving)await window.ftsAuthRequest('/logout',{},leaving)}catch(e){if(e.message!=='signin')throw e}
    window.ftsGuestSignOut(leaving);token='';location.reload();
   },
   async finish({mode,user,step}){
    if(step==='retry'){await start();return}
    if(mode==='register'&&step==='backup'&&window.ftsGuestPicture){
     control.destroy();avatarOpen=true;locale.hidden=true;
     root.classList.remove('faMount');
     window.ftsGuestPicture({root,lang,user,request:(path,body)=>window.ftsAuthRequest(path,body,token),
      done:()=>location.replace(toChat?next():map()+'&welcome=guest')});
     return;
    }
    location.replace(next());
   }
  });
 }
 async function start(){
  if(!token){bind();return}
  try{
   const result=await window.ftsAuthRequest('/me',null,token);
   bind();control.show('session',result.user);
  }catch(e){
   if(e.message==='signin'){
    window.ftsGuestSignOut(token);token='';bind();
   }else{bind();control.show('retry')}
  }
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 start();
})();
