/* Password access remains independent of the SMS provider. Only a guest can link a number. */
(() => {
 'use strict';
 const copy = {
  login: ['Entrar por SMS', 'Sign in by text', 'Войти по SMS'],
  link: ['Vincular mi número', 'Link my number', 'Привязать номер'],
  unlink: ['Quitar número', 'Remove number', 'Отвязать номер'],
  linked: ['Número vinculado', 'Linked number', 'Номер привязан'],
  removed: ['Quitaste tu número.', 'Number removed.', 'Номер отвязан.'],
  phone_off: ['El acceso por SMS aún no está disponible.', 'SMS sign-in is currently unavailable.', 'Вход по SMS пока недоступен.'],
  loginHint: ['Usa el número que vinculaste en tu perfil. Si es tu primera vez, entra con tu usuario.', 'Use the number linked in your profile. First time? Sign in with your username.', 'Введите номер из профиля чата. Если вы его еще не привязали, войдите по нику.'],
  linkHint: ['La próxima vez podrás entrar con un código por SMS. Nadie en el chat verá tu número.', 'Next time, sign in with a text code. Nobody in chat will see your number.', 'В следующий раз можно будет войти по коду из SMS. Собеседники не увидят ваш номер.'],
  unlinkHint: ['Después de quitar tu número, usa tu nombre de usuario y contraseña para entrar.', 'After removing this number, sign in with your username and password.', 'После отвязки используйте для входа ник и пароль.'],
  password: ['Tu contraseña actual', 'Current password', 'Текущий пароль'],
  number: ['Celular de EE. UU.', 'U.S. mobile number', 'Мобильный номер США'],
  agree: ['Acepto recibir un código por SMS. Pueden aplicar tarifas de mi operador.', 'I agree to receive a text code. Message and data rates may apply.', 'Хочу получить код по SMS. Оператор может взять плату по тарифу.'],
  privacy: ['Google recibe y guarda tu número para prevenir el spam y el abuso.', 'Google receives and stores your number to prevent spam and abuse.', 'Google получает и хранит номер для защиты от спама и злоупотреблений.'],
  policy: ['Privacidad', 'Privacy', 'Конфиденциальность'],
  terms: ['Términos', 'Terms', 'Условия'],
  send: ['Enviarme un código', 'Send code', 'Получить код'],
  verify: ['Confirmar', 'Confirm', 'Подтвердить'],
  code: ['Código de 6 dígitos', '6-digit code', 'Код из 6 цифр'],
  sent: ['Enviamos un SMS al', 'We sent a text to', 'Отправили SMS на'],
  resend: ['Reenviar código', 'Resend code', 'Получить новый код'],
  edit: ['Cambiar número', 'Change number', 'Изменить номер'],
  back: ['Entrar con mi usuario', 'Use my username', 'Войти по нику и паролю'],
  cancel: ['Cancelar', 'Cancel', 'Отмена'],
  pending: ['Un momento…', 'One moment…', 'Секунду…'],
  consent: ['Confirma que quieres recibir el SMS.', 'Please agree to receive the text code.', 'Подтвердите согласие на получение SMS.'],
  credentials: ['Revisa tu contraseña actual.', 'Check your current password.', 'Проверьте текущий пароль.'],
  signin: ['Vuelve a entrar con tu usuario y contraseña.', 'Sign in again with your username and password.', 'Войдите заново по нику и паролю.'],
  limit: ['Demasiados intentos. Inténtalo más tarde.', 'Too many attempts. Try again later.', 'Слишком много попыток. Попробуйте позже.'],
  phone_invalid: ['Ingresa los 10 dígitos de tu celular de EE. UU.', 'Enter a 10-digit U.S. mobile number.', 'Введите 10 цифр мобильного номера США.'],
  phone_expired: ['El código venció. Pide otro.', 'This code expired. Request a new one.', 'Срок действия кода истек. Запросите новый.'],
  phone_taken: ['Este número ya está vinculado.', 'This number is already linked.', 'Этот номер уже привязан.'],
  phone_missing: ['Primero entra con tu usuario y vincula el número en tu perfil del chat.', 'Sign in with your username first, then link this number in your chat profile.', 'Сначала войдите по нику и привяжите номер в профиле мессенджера.'],
  phone_code: ['Revisa el código del último SMS.', 'Check the code in your latest text.', 'Проверьте код из последнего SMS.'],
  phone_busy: ['Espera un minuto antes de pedir otro código.', 'Wait a minute before requesting another code.', 'Подождите минуту перед новым запросом.'],
  phone_cancel: ['Se canceló la verificación. Inténtalo de nuevo.', 'Verification canceled. Try again.', 'Проверка отменена. Попробуйте еще раз.'],
  phone_provider: ['No pudimos verificar tu número. Inténtalo más tarde.', 'We couldn’t verify your number. Try again later.', 'Не удалось проверить номер. Попробуйте позже.'],
  offline: ['Revisa tu conexión e inténtalo de nuevo.', 'Check your connection and try again.', 'Проверьте подключение к интернету и попробуйте снова.'],
  storage: ['Permite que el navegador guarde datos para entrar.', 'Allow browser storage to sign in.', 'Разрешите браузеру сохранять данные для входа.']
 };
 const icon = '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-6 4z"/><path d="M7 11h.2m4.7 0h.2m4.7 0h.2" stroke-width="2.6"/></svg>';
 const api = location.hostname === 'papakult.github.io' ? 'https://fts-compact-v3.trenershelest.workers.dev' : '';
 async function request(path, data, token, signal) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (data) headers['Content-Type'] = 'application/json';
  const timer = new AbortController();
  const abort = () => timer.abort();
  const task = setTimeout(abort, 16000);
  signal?.addEventListener('abort', abort);
  try {
   const r = await fetch(api + '/api/chat/phone/' + path, {
    method: data ? 'POST' : 'GET', headers, credentials:'same-origin', cache:'no-store',
    body: data ? JSON.stringify(data) : undefined, signal:timer.signal
   });
   const result = await r.json();
   if (!r.ok) throw Error(result.error || 'offline');
   return result;
  } finally {
   clearTimeout(task);
   signal?.removeEventListener('abort', abort);
  }
 }
 const mask = last => /^\d{4}$/.test(last) ? '+1 (***) *** ' + last : '';
 const by = id => document.getElementById(id);
 function phoneNumber(value) {
  if (!/^\+?[\d ().-]+$/.test(value.trim())) return '';
  const digits=value.replace(/\D/g,'');
  const local = digits.length === 11 && digits[0] === '1' ? digits.slice(1) : digits;
  if (value.includes('+') && digits !== '1' + local) return '';
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(local) ? '+1' + local : '';
 }

 window.ftsPhoneAccess = async ({after, lang, token='', onLogin, onSignedOut}) => {
  if (!after || (!token && !onLogin)) return;
  const text = key => copy[key][['es','en','ru'].indexOf(lang)] || copy[key][0];
  const entry = document.createElement('div');
  entry.className='phone-entry';
  after.after(entry);
  let status;
  try { status = await request('status', null, token); }
  catch { entry.remove(); return; }
  if (!entry.isConnected) return;

  function show(feedback) {
   entry.replaceChildren();
   if (feedback) {
    const confirmation = document.createElement('span');
    confirmation.setAttribute('role','status');
    confirmation.textContent=text(feedback);
    entry.append(confirmation);
   }
   const linked = Boolean(token && status?.linked === true);
   if (linked) {
    const note = document.createElement('strong');
    const ending=document.createElement('span');
    ending.className='phone-mask';
    ending.textContent=mask(status.last4);
    note.append(text('linked')+' ',ending);
    entry.append(note);
   } else if (status?.enabled !== true || !window.ftsPhoneProvider) {
    if (status?.enabled === false) {
     const info = document.createElement('span');
     info.id='phoneUnavailable';info.textContent=text('phone_off');
     entry.append(info);
    }
    return;
   }
   const intent = !token ? 'login' : linked ? 'unlink' : 'link';
   const button = document.createElement('button');
   button.type='button';
   button.id='phone'+intent[0].toUpperCase()+intent.slice(1);
   button.innerHTML=icon+'<span>'+text(intent)+'</span>';
   button.onclick=()=>{
    if (by('phonePanel') || !entry.isConnected || after.querySelector('[type=submit]:disabled') || after.closest('[aria-busy=true]')) return;
    showPanel({intent,entry,status,text,token,lang,onLogin,update:next=>{
     if (next.signedOut && onSignedOut) { onSignedOut(); return; }
     status = {...status,...next};
     show(status.linked ? null : 'removed');
    }});
   };
   entry.append(button);
  }
  show();
 };

 function showPanel({intent,entry,status,text,token,lang,onLogin,update}) {
  const link=intent==='link', login=intent==='login', unlink=intent==='unlink';
  const profile=entry.closest('dialog[open]');
  const y=scrollY;
  const panel=document.createElement('section');
  panel.className='phone-panel';
  panel.id='phonePanel';
  panel.setAttribute('aria-labelledby','phoneTitle');
  const shell=entry.closest('.shell');
  const color=shell && [...shell.classList].find(name=>name.startsWith('theme-'));
  if (color) panel.classList.add(color);
  // A native dialog in the top layer would trap focus away from the provider's challenge.
  profile?.close();
  const stage=document.querySelector('#messenger') || document.querySelector('.ftsGuestPage > main');
  stage?.setAttribute('hidden','');
  document.body.append(panel);
  const controller = new AbortController();
  let active,challenge,expiresAt,number,timer,resendAt=0,pending=false;
  const provider=window.ftsPhoneProvider;
  const alive=()=>!controller.signal.aborted && entry.isConnected;
  panel.innerHTML=`
    <div class="phone-card">
     <header><span class="phone-stamp">FTS</span><button id="phoneBack" type="button">${text(login?'back':'cancel')}</button></header>
     <h2 tabindex="-1" id="phoneTitle">${text(intent)}</h2>
     <form id="phoneForm" novalidate method="post">
      <div id="phoneDetails">
       <p>${text(intent+'Hint')}</p>
       ${unlink ? '<strong>'+mask(status.last4)+'</strong>' : `
       <label for="phoneInput">${text('number')}</label>
       <div class="phone-number"><span>+1</span><input id="phoneInput" inputmode="tel" type="tel" autocomplete="tel-national" placeholder="(213) 555-0123" required maxlength="24"></div>`}
       ${login ? '' : `<label for="phonePassword">${text('password')}</label>
       <input id="phonePassword" required type="password" maxlength="128" autocomplete="current-password">`}
       ${unlink ? '' : `
       <label class="phone-consent"><input type="checkbox" id="phoneConsent" required aria-describedby="phonePrivacy"><span>${text('agree')}</span></label>
       <p id="phonePrivacy">${text('privacy')} <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">${text('policy')}</a> / <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">${text('terms')}</a></p>`}
      </div>
      <div id="phoneCheck" hidden>
       <p role="status">${text('sent')} <strong id="phoneMask"></strong></p>
       <label for="phoneCode">${text('code')}</label>
       <input id="phoneCode" inputmode="numeric" autocomplete="one-time-code" type="text" maxlength="6" pattern="[0-9]{6}" required>
      </div>
      <div id="phoneChallenge"></div>
      <p role="alert" id="phoneError"></p>
      <button type="submit" class="phone-submit" id="${unlink?'phoneRemove':'phoneSend'}">${text(unlink?'unlink':'send')}</button>
      <button type="submit" class="phone-submit" id="phoneVerify" hidden>${text(login?'login':'verify')}</button>
     </form>
     <div id="phoneActions" hidden>
      <button type="button" id="phoneResend">${text('resend')}</button>
      <button type="button" id="phoneEdit">${text('edit')}</button>
     </div>
    </div>`;
  const form=by('phoneForm'), phone=by('phoneInput'), password=by('phonePassword'), consent=by('phoneConsent'), code=by('phoneCode');
  const send=by(unlink?'phoneRemove':'phoneSend'),verify=by('phoneVerify'),resend=by('phoneResend');
  const error=by('phoneError');
  function clean() {
   clearInterval(timer);
   active?.clear();
   active=null;challenge=null;
   provider?.cancel();
   const challengeBox=by('phoneChallenge');
   challengeBox.replaceWith(challengeBox.cloneNode(false));
   code.value='';
  }
  function finish(data) {
   if (controller.signal.aborted) return;
   observer.disconnect();
   controller.abort();
   clean();
   if (password) password.value='';
   if (phone) phone.value='';
   document.removeEventListener('keydown',escape,true);
   window.removeEventListener('pagehide',leave);
   panel.remove();
   stage?.removeAttribute('hidden');
   if (!entry.isConnected) return;
   if (data) update(data);
   if (!entry.isConnected) return;
   if (profile?.isConnected && !profile.open) profile.showModal();
   window.scrollTo(0,y);
   entry.querySelector('button')?.focus({preventScroll:true});
  }
  function escape(e) {
   if (e.key!=='Escape') return;
   e.stopImmediatePropagation();
   e.preventDefault();
   finish();
  }
  const leave=()=>finish();
  // Rendering a new login screen must not leave the old challenge active.
  const observer=new MutationObserver(()=>{if(!entry.isConnected) leave()});
  observer.observe(entry.closest('#messenger,#ftsGuest') || document.body, {subtree:true, childList:true});
  if(phone) phone.oninput=()=>{
   const value=phoneNumber(phone.value);
   if(value && phone.value.replace(/\D/g,'').length===11) phone.value=value.slice(2);
  };
  code.oninput=()=>{code.value=code.value.replace(/\D/g,'').slice(0,6)};
  document.addEventListener('keydown',escape,true);
  window.addEventListener('pagehide',leave);
  by('phoneBack').onclick=leave;
  window.scrollTo(0,0);
  by('phoneTitle').focus({preventScroll:true});
  function alertUser(key='',input) {
   for(const el of form.querySelectorAll('[aria-invalid]')) el.removeAttribute('aria-invalid');
   error.textContent=key ? text(key) : '';
   if(input) {
    input.setAttribute('aria-invalid','true');
    input.focus();
   }
   if(key) error.scrollIntoView({block:'nearest'});
  }
  form.oninput=()=>alertUser();
  function tick() {
   const seconds=Math.max(0,Math.ceil((resendAt-Date.now())/1000));
   resend.disabled=pending||seconds>0;
   resend.textContent=text('resend')+(seconds?' ('+seconds+')':'');
   if (!seconds) clearInterval(timer);
  }
  function busy(value) {
   pending=value;
   for (const el of [phone, password, consent, code, send, verify, by('phoneEdit')]) if(el) el.disabled=value;
   form.setAttribute('aria-busy',String(value));
   send.textContent=text(value?'pending':unlink?'unlink':'send');
   verify.textContent=text(value?'pending':login?'login':'verify');
   tick();
  }
  function inputStep() {
   clean();
   by('phoneDetails').hidden=send.hidden=false;
   by('phoneActions').hidden=by('phoneCheck').hidden=verify.hidden=true;
   alertUser();
   phone?.focus();
  }
  by('phoneEdit').onclick=()=>{consent.checked=false;inputStep();phone.select()};
  resend.onclick=()=>{
   if (pending || Date.now()<resendAt) return;
   if (link) {
    inputStep();
    password.focus();
   } else sendCode();
  };

  async function sendCode() {
   if (pending) return;
   const next=unlink ? '' : phoneNumber(phone.value);
   if (!unlink && !next) return alertUser('phone_invalid',phone);
   if (number===next && Date.now()<resendAt) return alertUser('phone_busy');
   if (password && !password.value) return alertUser('credentials',password);
   if (consent && !consent.checked) return alertUser('consent',consent);
   if (login) {
    try {sessionStorage.setItem('fts3:'+ 'fts-check','1');sessionStorage.removeItem('fts3:'+ 'fts-check')}
    catch {return alertUser('storage')}
   }
   busy(true);alertUser();
   try {
    if (unlink) {
     const result=await request('unlink',{password:password.value},token,controller.signal);
     if (!alive()) return;
     if (result.linked!==false) throw Error('offline');
     return finish(result);
    }
    const startedAt=Date.now();
    const start=await request('start',{intent,phone:next,...(link?{password:password.value}:{})},token,controller.signal);
    if (!alive()) return;
    if (password) password.value='';
    clean();
    const session=await provider.send({config:start.config,phone:next,lang,container:by('phoneChallenge')});
    if (!alive()) {session.clear();return}
    active=session;
    challenge=start.challenge;
    expiresAt=startedAt+start.expiresIn*1000;
    if (Date.now()>=expiresAt) {inputStep();return alertUser('phone_expired')}
    number=next;resendAt=Date.now()+60000;
    by('phoneMask').textContent=mask(number.slice(-4));
    by('phoneDetails').hidden=send.hidden=true;
    by('phoneActions').hidden=by('phoneCheck').hidden=verify.hidden=false;
    code.value='';
    timer=setInterval(tick,1000);
    window.scrollTo(0,0);
   } catch(e) {
    if (!alive()) return;
    if (!active && !unlink) inputStep();
    busy(false);
    const key=Object.hasOwn(copy,e.message)?e.message:'offline';
    alertUser(key,key==='credentials'?password:key==='phone_invalid'?phone:null);
   } finally {
    if (alive()) {
     busy(false);
     if (active && !error.textContent) code.focus();
    }
   }
  }
  async function confirmCode() {
   if (pending || !active) return;
   const digits=code.value.replace(/[ -]/g,'');
   if (!/^\d{6}$/.test(digits)) return alertUser('phone_code',code);
   if (Date.now()>=expiresAt) {inputStep();return alertUser('phone_expired')}
   busy(true);alertUser();
   let providerConfirmed=false;
   try {
    const idToken=await active.confirm(digits);
    if (!alive()) return;
    providerConfirmed=true;
    const result=await request('verify',{challenge,idToken},token,controller.signal);
    if (!alive()) return;
    if (login) {
     if (!result.token || !result.user) throw Error('offline');
     try {sessionStorage.setItem('fts3:'+ 'naproboo-token',result.token)}
     catch {throw Error('storage')}
     finish();
     await onLogin(result);
    } else {
     if (result.linked!==true) throw Error('offline');
     finish(result);
    }
   } catch(e) {
    if (!alive()) return;
    busy(false);
    if (providerConfirmed || e.message!=='phone_code') inputStep();
    else {code.value=''}
    alertUser(Object.hasOwn(copy,e.message)?e.message:'offline',active?code:null);
   } finally {
    if (alive()) {busy(false);if (active) code.focus()}
   }
  }
  form.onsubmit=e=>{
   e.preventDefault();
   if (!pending) (active ? confirmCode() : sendCode());
  };
 }
})();
