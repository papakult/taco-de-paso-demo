/* The Firebase client lives only during a user-initiated SMS challenge. */
(() => {
 'use strict';
 let current=null;
 const error=key=>new Error(key);
 function check(job) {
  if(job!==current) throw error('phone_cancel');
 }
 function translated(e) {
  switch(e?.code) {
   case 'auth/invalid-verification-code':
   case 'auth/missing-verification-code':return error('phone_code');
   case 'auth/code-expired':
   case 'auth/session-expired':
   case 'auth/invalid-verification-id':return error('phone_expired');
   case 'auth/invalid-phone-number':return error('phone_invalid');
   case 'auth/quota-exceeded':
   case 'auth/too-many-requests':return error('limit');
   case 'auth/cancelled-popup-request':
   case 'auth/captcha-check-failed':return error('phone_cancel');
   default:return error('phone_provider');
  }
 }
 function close(job) {
  if(!job || job.closed)return;
  job.closed=true;
  if(current===job)current=null;
  try {job.verifier?.clear()}catch{}
  job.confirmation=null;
  if(job.app)job.sdk.deleteApp(job.app).catch(()=>{});
 }
 function cancel(){ close(current) }
 async function send({config,phone,lang,container}){
  cancel();
  if(!config?.apiKey||!container?.isConnected)throw error('phone_provider');
  const job=current={busy:false,closed:false};
  try {
   // Pin both modules to one version. A blocked provider never prevents password sign-in.
   const [sdk,authSdk]=await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js')
   ]);
   check(job);
   if(!container.isConnected)throw error('phone_cancel');
   job.sdk=sdk;
   job.app=sdk.initializeApp(config,'fts-phone-'+crypto.randomUUID());
   const auth=authSdk.initializeAuth(job.app,{persistence:authSdk.inMemoryPersistence});
   auth.languageCode=['en','es','ru'].includes(lang)?lang:'en';
   job.verifier=new authSdk.RecaptchaVerifier(auth,container,{size:'invisible'});
   job.confirmation=await authSdk.signInWithPhoneNumber(auth,phone,job.verifier);
   check(job);
   return {
    clear:()=>close(job),
    async confirm(code) {
     check(job);
     if(job.busy)throw error('phone_busy');
     if(!/^\d{6}$/.test(code))throw error('phone_code');
     job.busy=true;
     try {
      const result=await job.confirmation.confirm(code);
      check(job);
      const token=await result.user.getIdToken();
      await authSdk.signOut(auth);
      check(job);
      close(job);
      return token;
     } catch(e) {
      if(job.closed)throw error('phone_cancel');
      const issue=translated(e);
      if(issue.message!=='phone_code')close(job);
      throw issue;
     } finally{job.busy=false}
    }
   };
  } catch(e) {
   if(job.closed)throw error('phone_cancel');
   close(job);
   throw translated(e);
  }
 }
 window.ftsPhoneProvider=Object.freeze({send,cancel});
 window.addEventListener('pagehide',cancel);
})();
