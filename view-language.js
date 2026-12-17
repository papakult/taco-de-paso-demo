'use strict';
{
  const bar=document.querySelector('.tv-toolbar,.print-nav');
  if(bar&&!draftMode){
    const select=document.createElement('select');
    select.className='view-language';
    select.setAttribute('aria-label',({es:'Idioma',en:'Language',ru:'Язык'})[guestLanguage.code]);
    for(const [code,name] of Object.entries(guestLanguage.names))select.add(new Option(name,code,false,code===guestLanguage.code));
    select.onchange=()=>{
      if(window.parent===window)return guestLanguage.use(select.value);
      // The menu owns the single history entry that closes this overlay.
      const current=new URL(location.href);
      current.searchParams.set('lang',select.value);
      location.replace(current.href);
    };
    bar.firstElementChild.after(select);
  }
}
