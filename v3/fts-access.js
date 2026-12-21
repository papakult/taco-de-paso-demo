/* Shared between the menu and Studio. Do not put credentials in the URL or in browser history. */
(()=>{
'use strict';
const text={
 nextStep:['Siguiente','Next','Далее'],
 stepOne:['Paso 1 de 2','Step 1 of 2','Шаг 1 из 2'],
 stepTwo:['Paso 2 de 2','Step 2 of 2','Шаг 2 из 2'],
 finishJoin:['Crear cuenta y entrar','Create account and sign in','Создать и войти'],

 guest:['Invitado','Guest','Гость'],
 owner:['Mi negocio','My business','Владелец'],
 staff:['Mi turno','My shift','Моя смена'],
 guestIntro:['Guarda tus favoritos y chatea con los negocios.','Save favorites and chat with restaurants.','Сохраняйте любимые блюда и пишите заведениям.'],
 ownerIntro:['Primero crea tu cuenta. Después elige tu truck y arma tu menú.','Create your account, then pick your truck and build your menu.','Создайте аккаунт, затем выберите фудтрак и соберите меню.'],
 staffIntro:['Pídele al dueño que te agregue con tu usuario.','Ask the owner to add your username to the team.','Передайте владельцу свой ник, чтобы он добавил вас в команду.'],
 existing:['Si ya tienes cuenta en FTS, usa el mismo usuario y contraseña.','Already on FTS? Use your usual username and password.','Уже есть аккаунт FTS? Введите тот же ник и пароль.'],
 login:['Entrar','Sign in','Войти'],
 register:['Crear cuenta','Sign up','Создать аккаунт'],
 new:['¿Primera vez? Crea tu cuenta','New here? Create an account','Впервые здесь? Создать аккаунт'],
 back:['Ya tengo cuenta','I already have an account','У меня есть аккаунт'],
 lost:['Olvidé mi contraseña','Forgot password?','Забыли пароль?'],
 reset:['Cambiar contraseña','Reset password','Сменить пароль'],
 smsReset:['Si vinculaste tu número, tendrás que volver a vincularlo en tu perfil del chat.','If you linked a number, link it again in your chat profile after you reset your password.','После сброса пароля номер для входа по SMS нужно привязать заново в профиле чата.'],
 recoverHint:['Usa el código que guardaste al crear tu cuenta. Se cerrarán las otras sesiones.','Use your saved recovery code. Other sessions will be signed out.','Введите сохранённый код. На остальных устройствах понадобится войти заново.'],
 nick:['Usuario','Username','Ник'],
 nickHint:['De 3 a 24 caracteres. Usa letras de la A a la Z, números o _.','3 to 24 characters. Use A to Z, numbers or _.','От 3 до 24 знаков. Латинские буквы, цифры или _.'],
 pass:['Contraseña','Password','Пароль'],
 newPass:['Nueva contraseña','New password','Новый пароль'],
 passHint:['De 12 a 128 caracteres.','12 to 128 characters.','От 12 до 128 знаков.'],
 show:['Mostrar contraseña','Show password','Показать пароль'],
 hide:['Ocultar contraseña','Hide password','Скрыть пароль'],
 key:['Código de recuperación','Recovery code','Код восстановления'],
 keyHint:['Pega los 48 caracteres de tu código.','Paste your 48-character code.','Вставьте код из 48 знаков.'],
 taken:['Ese usuario ya existe. Prueba otro o entra con tu contraseña.','That name is taken. Pick another or sign in.','Ник уже занят. Выберите другой или войдите со своим паролем.'],
 credentials:['Revisa tu usuario y contraseña.','Check your username and password.','Проверьте ник и пароль.'],
 wrongKey:['Revisa tu usuario y el último código que guardaste.','Check your username and your most recent code.','Проверьте ник и последний сохранённый код.'],
 rate:['Demasiados intentos. Espera un rato y vuelve a intentar.','Too many attempts. Wait a while and try again.','Слишком много попыток. Попробуйте позже.'],
 offline:['No pudimos conectar. Revisa tu conexión y vuelve a intentar.','Couldn’t connect. Check your connection and try again.','Не удалось подключиться. Проверьте интернет и попробуйте снова.'],
 storage:['Activa el almacenamiento de este navegador para entrar.','Allow browser storage to sign in.','Разрешите браузеру сохранять данные для входа.'],
 savedTitle:['Guarda este código','Save this code','Сохраните код'],
 refreshed:['Guarda el nuevo código','Save your new code','Сохраните новый код'],
 saveHint:['Lo vas a necesitar si olvidas tu contraseña. Solo se muestra una vez. Guárdalo en un lugar seguro.','You’ll need it if you forget your password. It’s only shown once. Keep it somewhere safe.','Код пригодится, если забудете пароль. Он показывается один раз. Сохраните его в надёжном месте.'],
 copy:['Copiar código','Copy code','Скопировать код'],
 copied:['Código copiado','Copied','Код скопирован'],
 manual:['Mantén presionado el código y elige Copiar.','Press and hold the code, then choose Copy.','Зажмите код и нажмите Копировать.'],
 next:['Ya lo guardé. Continuar','Saved it. Continue','Код сохранён. Дальше'],
 again:['Volver a intentar','Try again','Попробовать снова'],
 pending:['Un momento…','One moment…','Секунду…'],
 keep:['Continuar con esta cuenta','Continue with this account','Продолжить с этим аккаунтом'],
 change:['Salir y usar otra cuenta','Sign out and switch accounts','Выйти и сменить аккаунт'],
 missing:['Esta cuenta no administra ese negocio. Puedes abrir tu panel o entrar con otra cuenta.','This account can’t manage that location. Open your own dashboard or switch accounts.','У этого аккаунта нет доступа к выбранной точке. Откройте свой кабинет или смените аккаунт.'],
 mine:['Ir a mi panel','Open my dashboard','Открыть свой кабинет'],
 newPlace:['Crear mi negocio','Set up my business','Создать свою точку'],
 roles:['Cambiar de perfil','Switch roles','Выбрать роль'],
 menu:['Volver al menú','Back to menu','К меню'],
 map:['Ver el mapa sin entrar','Browse without signing in','На карту без входа']
};
const by=id=>document.getElementById(id);
const tokenKey='naproboo-token';
const allowed=['login','register','recover'];
const translated=(lang,key)=>text[key][['es','en','ru'].indexOf(lang)]||text[key][0];
async function request(path,data,token){
 const api=location.hostname==='papakult.github.io'?'https://fts-compact-v3.trenershelest.workers.dev':'';
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),16000);
 try{
  const r=await fetch(api+'/api/chat'+path,{method:data?'POST':'GET',headers:{...(data?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:data?JSON.stringify(data):undefined,signal:ctrl.signal,credentials:'same-origin',cache:'no-store'});
  const result=await r.json();if(!r.ok)throw Error(result.error||'offline');return result;
 }finally{clearTimeout(timer)}
}
function mount({root,role,lang,intent,onSession,finish,back,exit,initial}){
 let mode=allowed.includes(intent)?intent:'login',busy=false,step=initial||'form',code='',user=null,feedback='',error='',field='';
 const t=k=>translated(lang,k);
 const setBusy=val=>{
  busy=val;
  root.querySelectorAll('button,input').forEach(el=>{el.disabled=val});
  root.setAttribute('aria-busy',String(val));
  const btn=by('ftsProceed');if(btn)btn.textContent=t(val?'pending':btn.dataset.label);
 };
 const outcome=(name='',input='')=>{
  error=name;field=input;
  if(by('ftsError'))by('ftsError').textContent=error?t(error):'';
  root.querySelectorAll('input').forEach(el=>el.removeAttribute('aria-invalid'));
  if(input&&by(input)){by(input).setAttribute('aria-invalid','true');by(input).focus()}
 };
 const focusTitle=()=>root.querySelector('h1')?.focus({preventScroll:true});
 let passwordStep=false;
 const action=k=>`<button type="button" class="faPrimary" id="ftsProceed" data-label="${k}">${t(k)}</button>`;
 const message='<p id="ftsError" role="alert"></p>';
 function render(){
  const nick=root.querySelector('#nickname')?.value||'',pw=root.querySelector('#pass')?.value||'',rec=root.querySelector('#accessCode')?.value||'';
  const register=mode==='register',reset=mode==='recover',primary=reset?'reset':mode;
  const title=step==='form'?primary:step==='backup'?reset?'refreshed':'savedTitle':role;
  const brand=`<div class="faBrand"><strong>FTS</strong> <span>${role==='owner'?'Truck Studio':t(role)}</span></div>`;
  root.dataset.role=role;root.dataset.step=step;
  root.innerHTML=brand+`<h1 tabindex="-1">${t(title)}</h1>`;
  if(step==='backup'){
   root.insertAdjacentHTML('beforeend',`<p id="ftsNick"></p><p>${t('saveHint')}</p>
    <div class="faCode"><code id="ftsCode"></code><button type="button" id="ftsCopy">${t('copy')}</button></div>
    <p role="status" id="ftsCopyStatus"></p>${message}${action('next')}`);
   by('ftsNick').textContent='@'+user.nick;by('ftsCode').textContent=code;
   by('ftsCopyStatus').textContent=feedback?t(feedback):'';
   by('ftsCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText(code);feedback='copied'}
    catch{feedback='manual';const selection=window.getSelection();selection?.selectAllChildren(by('ftsCode'))}
    if(by('ftsCopyStatus'))by('ftsCopyStatus').textContent=t(feedback);
   };
   by('ftsProceed').onclick=complete;
  }else if(step==='form'){
   root.insertAdjacentHTML('beforeend',`<p class="faIntro">${t(reset?'recoverHint':register?role+'Intro':'existing')}${reset&&role==='guest'?' '+t('smsReset'):''}</p>
    <form id="signin" method="post" novalidate>
     <label for="nickname">${t('nick')}</label>
     <input id="nickname" name="username" type="text" placeholder="taco_24" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="username" required aria-describedby="ftsNickHint ftsError">
     <small id="ftsNickHint">${mode==='login'?'':t('nickHint')}</small>
     ${reset?`<label for="accessCode">${t('key')}</label><input id="accessCode" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" required aria-describedby="ftsKeyHint ftsError"><small id="ftsKeyHint">${t('keyHint')}</small>`:''}
     <label for="pass">${t(reset?'newPass':'pass')}</label>
     <div class="faPwd"><input id="pass" type="password" name="password" required autocomplete="${mode==='login'?'current':'new'}-password" aria-describedby="ftsPassHint ftsError">
     <button type="button" id="ftsShow" aria-label="${t('show')}" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="23" height="23" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.3"/><path id="ftsEye" visibility="hidden" d="M3 3L21 21"/></svg></button></div>
     <small id="ftsPassHint">${mode==='login'?'':t('passHint')}</small>
     ${message}
     <button type="submit" class="faPrimary" value="${mode}" data-label="${primary}" id="ftsProceed">${t(primary)}</button>
    </form>
    <button type="button" class="faLink" id="ftsMode">${t(mode==='login'?'new':'back')}</button>
    ${mode==='login'?`<button type="button" class="faLink" id="ftsForgot">${t('lost')}</button>`:''}
    <a class="faBack" id="ftsExit"></a>`);
   const target=back(lang);
   by('ftsExit').textContent=t(target.label);by('ftsExit').href=target.href;
   by('nickname').value=nick;by('pass').value=pw;if(reset)by('accessCode').value=rec;
   by('ftsShow').onclick=()=>{
    const show=by('pass').type==='password';by('pass').type=show?'text':'password';
    by('ftsShow').setAttribute('aria-label',t(show?'hide':'show'));by('ftsShow').setAttribute('aria-pressed',String(show));by('ftsEye').setAttribute('visibility',show?'visible':'hidden');
   };
   by('ftsMode').onclick=()=>switchMode(mode==='login'?'register':'login');
   if(by('ftsForgot'))by('ftsForgot').onclick=()=>switchMode('recover');
   const showLength=()=>{
    if(!register)return;
    const n=by('pass').value.length;
    by('ftsPassHint').textContent=t('passHint')+(n<12?' ('+n+'/12)':'');
   };
   showLength();by('signin').oninput=()=>{if(error)outcome();showLength()};
   if(register){
    const form=by('signin'),marker=document.createElement('div');
    marker.className='ftsStage';marker.setAttribute('role','status');form.prepend(marker);
    root.querySelector('.faIntro')?.remove();
    form.dataset.signup=passwordStep?'2':'1';
    marker.textContent=t(passwordStep?'stepTwo':'stepOne');
    by('ftsProceed').dataset.label=passwordStep?'finishJoin':'nextStep';
    by('nickname').enterKeyHint=passwordStep?'done':'next';
    by('pass').enterKeyHint='done';
    if(!passwordStep)by('pass').removeAttribute('required');
   }
   by('signin').onsubmit=submit;
   if(!reset)window.ftsIdentity?.({
    after:by('signin'),base:(location.hostname==='papakult.github.io'?'https://fts-compact-v3.trenershelest.workers.dev':'')+'/api/chat',lang,isBusy:()=>busy,
    onLogin:async result=>{mode=result.recovery?'register':'login';await accept(result)}
   });
   if(role==='guest'&&mode==='login')window.ftsPhoneAccess?.({
    after:by('signin'),lang,
    onLogin:async result=>{
     user=result.user;onSession(result.token,mode);by('pass').value='';
     await complete();
    }
   });
  }else{
   if(user){
    root.insertAdjacentHTML('beforeend','<p id="ftsNick"></p>');
    by('ftsNick').textContent='@'+user.nick;
   }
   if(step==='foreign')root.insertAdjacentHTML('beforeend',`<p>${t('missing')}</p>`);
   root.insertAdjacentHTML('beforeend',message+action(step==='foreign'?user.hasPlaces?'mine':'newPlace':step==='retry'?'again':'keep')+(exit?`<button type="button" class="faLink" id="ftsSwitch">${t('change')}</button>`:''));
   by('ftsProceed').onclick=complete;
   if(exit)by('ftsSwitch').onclick=async()=>{
    if(busy)return;
    setBusy(true);
    try{await exit()}catch{setBusy(false);outcome('offline')}
   };
  }
  outcome(error,field);setBusy(busy);
 }
 function switchMode(next){
  if(busy)return;
  passwordStep=false;mode=next;error=field='';by('pass').value='';
  const here=new URL(location.href);here.searchParams.set('intent',mode);
  if(mode!=='register')here.searchParams.delete('truck');
  history.replaceState(null,'',here);render();focusTitle();
 }
 async function complete(){
  if(busy)return;
  setBusy(true);outcome();
  try{await finish({mode,user,step,lang});code=''}
  catch{code='';step='retry';error='offline';render()}
  finally{setBusy(false)}
 }
 async function accept(result){
   if(!result.user||!result.token)throw Error('offline');
   user=result.user;code=result.recovery||'';
   sessionStorage.setItem('fts3:'+ tokenKey,result.token);
   onSession(result.token,mode);by('pass').value='';
   if(code){step='backup';render();setBusy(false);focusTitle();return}
   setBusy(false);await complete();
 }
 async function submit(e){
  e.preventDefault();if(busy)return;
  const nick=by('nickname').value.trim().replace(/^@/,'').toLowerCase(),password=by('pass').value;
  const recovery=by('accessCode')?.value.trim().toLowerCase();
  if(!/^[a-z0-9_]{3,24}$/.test(nick))return outcome('nickHint','nickname');
  if(mode==='register'&&!passwordStep){
   passwordStep=true;outcome();render();by('pass').focus();return;
  }
  if(mode==='recover'&&!/^[a-f0-9]{48}$/.test(recovery))return outcome('keyHint','accessCode');
  if(password.length<12||password.length>128)return outcome('passHint','pass');
  try{sessionStorage.setItem('fts3:'+ 'fts-check','1');sessionStorage.removeItem('fts3:'+ 'fts-check')}catch{return outcome('storage')}
  setBusy(true);outcome();
  try{
   const result=await request('/'+mode,{nick,password,...(mode==='recover'?{recovery}:{})});
   await accept(result);
  }catch(err){
   const key=err.message;
   setBusy(false);
   outcome(key==='credentials'&&mode==='recover'?'wrongKey':({password:'passHint',nick:'nickHint',taken:'taken',rate:'rate',credentials:'credentials'})[key]||'offline',
    key==='credentials'?(mode==='recover'?'accessCode':'pass'):key==='taken'||key==='nick'?'nickname':'');
  }
 }
 render();
 return {
  changeLanguage(value){lang=value;render()},
  show(stage,who){step=stage;user=who;error=stage==='retry'?'offline':'';field='';render();focusTitle()},
  destroy(){code='';root.replaceChildren()}
 };
}
window.ftsAccess=mount;
window.ftsAuthRequest=request;
})();
