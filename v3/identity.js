(()=>{
'use strict';
let sdk;
const api=path=>path+'/identity/';
async function request(path,data){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),14500);
 try{
  const res=await fetch(path,{method:data?'POST':'GET',credentials:'omit',cache:'no-store',signal:ctrl.signal,
    redirect:'error',headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});
  const result=await res.json();
  if(!res.ok)throw Error(result.error||'offline');
  return result;
 }finally{clearTimeout(timer)}
}
const copy={
 nextStep:['Siguiente','Next','Далее'],
 stepOne:['Paso 1 de 2','Step 1 of 2','Шаг 1 из 2'],
 stepTwo:['Paso 2 de 2','Step 2 of 2','Шаг 2 из 2'],
 finishJoin:['Crear cuenta y entrar','Create account and sign in','Создать и войти'],

 title:['O entra con','Or sign in with','Или войдите через'],
 enter:['Continuar con','Continue with','Продолжить с'],
 intro:['¿Ya tienes cuenta en FTS?','Already on FTS?','У вас уже есть аккаунт FTS?'],
 explain:['Vincula tu cuenta para conservar tus pedidos y tu menú. Solo tendrás que hacerlo una vez.','Link your account to keep your orders and menu. You only need to do this once.','Привяжите свой аккаунт, чтобы сохранить заказы и меню. Это нужно сделать один раз.'],
 confirm:['Vincular mi cuenta','Link my account','Привязать мой аккаунт'],
 create:['Crear cuenta de FTS','Create an FTS account','Создать аккаунт FTS'],
 newHint:['Elige un usuario. Vuelve a entrar con tu proveedor y guarda tu código de recuperación.','Choose a nickname. Use this provider next time and keep your recovery code.','Придумайте ник. В следующий раз войдите тем же способом. Сохраните код восстановления.'],
 nick:['Usuario de FTS o correo vinculado','FTS nickname or linked email','Ник FTS или привязанная почта'],
 newNick:['Usuario de FTS','FTS nickname','Ник FTS'],
 password:['Contraseña de FTS','FTS password','Пароль FTS'],
 passHint:['De 12 a 128 caracteres','12 to 128 characters','От 12 до 128 знаков'],
 nameHint:['De 3 a 24 letras (a-z), números o _','3 to 24 letters (a-z), numbers or _','От 3 до 24 знаков, латиница, цифры или _'],
 cancel:['Cancelar','Cancel','Отмена'],
 back:['Ya tengo cuenta','I already have an account','У меня есть аккаунт'],
 credentials:['Revisa tu usuario y contraseña de FTS.','Check your FTS sign-in details.','Проверьте логин и пароль от FTS.'],
 externalProof:['Vuelve a entrar con tu proveedor.','Sign in with your provider again.','Закройте окно и повторите вход.'],
 externalConflict:['Esta cuenta ya está vinculada o el acceso venció. Intenta de nuevo.','This account is already linked or the sign-in expired. Try again.','Аккаунт уже привязан или время входа истекло. Повторите вход.'],
 taken:['Ese usuario ya existe. ¿Quieres vincular tu cuenta?','Nickname already taken. Link your existing account instead?','Ник уже занят. Если это ваш аккаунт, привяжите его.'],
 rate:['Espera unos minutos e intenta de nuevo.','Wait a few minutes and try again.','Повторите через несколько минут.'],
 blocked:['Permite ventanas emergentes o entra con tu usuario.','Allow pop-ups or use your nickname.','Разрешите всплывающие окна или войдите по нику.'],
 offline:['No se pudo iniciar sesión. Intenta con tu usuario.','Could not sign in. Try your nickname.','Войти не удалось. Попробуйте войти по нику.']
};
const brand={
 google:'<svg viewBox="0 0 18 18" width="19" height="19" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.13 4.13 0 0 1-1.8 2.71v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.61Z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.81 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86a5.4 5.4 0 0 1-5.06-3.73H.93v2.33A9 9 0 0 0 9 18Z"/><path fill="#FBBC05" d="M3.94 10.69A5.4 5.4 0 0 1 3.94 7.3V4.97H.93a9 9 0 0 0 0 8.05Z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.45 1.35l2.59-2.58A8.68 8.68 0 0 0 9 0 9 9 0 0 0 .93 4.97L3.94 7.3A5.4 5.4 0 0 1 9 3.58Z"/></svg>',
 apple:'<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path fill="currentColor" d="M17.2.4c.2 1.4-.5 3-1.3 4a4.7 4.7 0 0 1-3.7 1.8c-.2-1.3.5-2.9 1.4-3.9A5.7 5.7 0 0 1 17.2.4Zm3.9 8a5.4 5.4 0 0 0-2.6 4.6 5.3 5.3 0 0 0 3.3 4.9 14 14 0 0 1-2 4c-1.1 1.4-2.2 2.5-4 1.8-2.3-.9-3.4-1-5.7 0-1.9.8-3.2-.4-4.3-2C3.6 18.5 2 13.8 3.5 10.2 4.6 7.6 7 6.3 9.1 6.5c1.4.1 2.5 1 3.5 1 1.1 0 2.6-1.2 4.4-1.1 1.6 0 3 .6 4.1 2Z"/></svg>'
};
function chatRegistration(form,t){
 const pw=form.elements.password,nick=form.elements.nick,submit=form.querySelector('[type=submit]');
 const marker=document.createElement('div');marker.className='ftsStage';marker.setAttribute('role','status');form.prepend(marker);
 const show=second=>{
  form.dataset.signup=second?'2':'1';
  pw.disabled=!second;nick.enterKeyHint=second?'done':'next';
  marker.textContent=t(second?'stepTwo':'stepOne');
  submit.textContent=t(second?'finishJoin':'nextStep');
 };
 show(form.dataset.signup==='2');
 pw.oninput=()=>{pw.closest('label').querySelector('small').textContent=t('passHint')+(pw.value.length<12?' ('+pw.value.length+'/12)':'')};
 pw.oninput();
 form.addEventListener('submit',e=>{
  if(form.dataset.signup==='2')return;
  e.preventDefault();e.stopPropagation();
  show(true);pw.focus();
 });
}
function setup(exchange,t,provider,create){
 return new Promise(resolve=>{
  const dlg=document.createElement('dialog');
  dlg.className='ftsBind';dlg.setAttribute('aria-labelledby','ftsBindTitle');
  dlg.innerHTML='<form><strong id="ftsBindTitle"></strong><p></p><label><span></span><input name="nick" type="text" required autocomplete="username" autocapitalize="off" spellcheck="false"><small></small></label><label>'+t('password')+'<input name="password" type="password" required minlength="12" maxlength="128"><small>'+t('passHint')+'</small></label><div role="alert"></div><button type="submit"></button><button type="button" class="switch"></button><button type="button" class="exit">'+t('cancel')+'</button></form>';
  const form=dlg.querySelector('form'),get=s=>form.querySelector(s),pw=form.elements.password,nick=form.elements.nick;
  let sending=false;
  const draw=()=>{
   get('strong').textContent=t(create?'create':'intro');
   get('p').textContent=t(create?'newHint':'explain');
   get('span').textContent=t(create?'newNick':'nick');
   get('small').textContent=create?t('nameHint'):'';
   get('[type=submit]').textContent=t(create?'create':'confirm')+' · '+provider;
   get('.switch').textContent=t(create?'back':'create');
   get('[role=alert]').textContent='';
   pw.value='';pw.disabled=create;pw.required=!create;pw.closest('label').hidden=create;pw.autocomplete='current-password';
   if(create&&nick.value.includes('@'))nick.value='';
  };
  get('.switch').onclick=()=>{create=!create;draw();nick.focus()};
  get('.exit').onclick=()=>dlg.close();
  dlg.oncancel=e=>{if(sending)e.preventDefault()};
  dlg.onclose=()=>{form.reset();dlg.remove();resolve(null)};
  form.onsubmit=async e=>{
   e.preventDefault();if(sending)return;
   sending=true;for(const b of form.elements)b.disabled=true;
   try{
    const result=await exchange(create?'create':'link',{nick:nick.value,...(create?{quick:true}:{password:pw.value})});
    resolve(result);dlg.close();
   }catch(e){
    const err=({nick:'nameHint',email:'credentials',password:'passHint'})[e.message]||e.message;
    get('[role=alert]').textContent=t(err);
   }finally{sending=false;for(const b of form.elements)b.disabled=b===pw&&create}
  };
  draw();document.body.append(dlg);dlg.showModal();
 });
}
window.ftsIdentity=async({after,base,lang,onLogin,isBusy})=>{
 const t=k=>(Object.hasOwn(copy,k)?copy[k]:copy.offline)[({es:0,en:1,ru:2})[lang]??1];
 const registering=!!after.querySelector('input[autocomplete=new-password]');
 if(registering&&after.id==='auth')chatRegistration(after,t);
 let info;
 try{info=await request(api(base)+'config')}catch{return}
 if(!info?.enabled?.length||!info.config||!after.isConnected)return;
 const wrap=document.createElement('div');wrap.className='ftsProviders';
 const error=document.createElement('span');error.setAttribute('role','alert');
 const title=document.createElement('span');title.textContent=t('title');wrap.append(title);
 let modules,working=false;
 const load=()=>sdk??=Promise.all([import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js')]).catch(e=>{sdk=null;throw e});
 try{modules=await load()}catch{if(after.isConnected){error.textContent=t('offline');after.after(error)}return}
 if(!after.isConnected)return;
 const [apps,authSdk]=modules;
 for(const provider of ['google','apple']){
  if(!info.enabled.includes(provider))continue;
  const name=provider==='google'?'Google':'Apple',b=document.createElement('button');
  b.type='button';b.dataset.provider=provider;b.innerHTML=brand[provider]+'<span>'+t('enter')+' '+name+'</span>';wrap.append(b);
  b.onclick=async()=>{
   if(working||isBusy())return;
   const inert=after.inert;after.inert=true;working=true;error.textContent='';
   wrap.querySelectorAll('button').forEach(el=>el.disabled=true);
   let app,auth;
   try{
    sessionStorage.setItem('fts-test-storage','1');sessionStorage.removeItem('fts-test-storage');
    app=apps.initializeApp(info.config,'fts-'+crypto.randomUUID());
    auth=authSdk.initializeAuth(app,{persistence:authSdk.inMemoryPersistence,popupRedirectResolver:authSdk.browserPopupRedirectResolver});
    auth.languageCode=lang;
    const client=provider==='google'?new authSdk.GoogleAuthProvider():new authSdk.OAuthProvider('apple.com');
    if(provider==='google')client.setCustomParameters({prompt:'select_account'});
    const {user}=await authSdk.signInWithPopup(auth,client);
    if(!after.isConnected||isBusy())return;
    const idToken=await user.getIdToken();
    const exchange=(action,extra={})=>request(api(base)+'session',{action,idToken,provider,...extra});
    let result=await exchange('enter');
    if(result.setup&&after.isConnected&&!isBusy())result=await setup(exchange,t,name,registering);
    if(result?.token&&after.isConnected&&!isBusy())await onLogin(result);
   }catch(e){
    if(!['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code))
     error.textContent=t(e.code==='auth/popup-blocked'?'blocked':e.message);
   }finally{
    if(auth)await authSdk.signOut(auth).catch(()=>{});
    if(app)await apps.deleteApp(app).catch(()=>{});
    after.inert=inert;working=false;wrap.querySelectorAll('button').forEach(el=>el.disabled=false);
   }
  };
 }
 wrap.append(error);after.after(wrap);
};
})();
