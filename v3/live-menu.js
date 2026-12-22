'use strict';
const ownerURL='https://fts-compact-v3.trenershelest.workers.dev';
const draftKey=new URLSearchParams(location.search).get('draftView');
const draftMode=!!draftKey;
const previewHost=['localhost','127.0.0.1'].includes(location.hostname)?location.origin:ownerURL;
function draftEvent(type){window.parent.postMessage({type,key:draftKey},previewHost)}
async function loadDraft(){
 if(window.parent===window||!/^[a-f0-9-]{36}$/.test(draftKey))throw Error('Missing editor');
 const data=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{removeEventListener('message',receive);reject(Error('Editor timed out'))},16000);
  function receive(e){
   if(e.origin!==previewHost||e.source!==window.parent||e.data?.type!=='draft-menu'||e.data.key!==draftKey)return;
   removeEventListener('message',receive);clearTimeout(timer);resolve(e.data.snapshot);
  }
  addEventListener('message',receive);draftEvent('menu-ready');
 });
 const {dishes,day,specialDish}=data;
 const active=specialDish==='auto'||dishes.some(d=>d.id===specialDish&&d.price>=5);
 if(active){
  const deal=dailySpecial.apply(dishes,specialDish,day);
  if(deal.special&&deal.dishes.some(d=>d.id===deal.special.id&&d.stock>0))Object.assign(data,deal);
 }
 return {...data,previewOnly:true,listing:'draft',revision:'draft',closing:null};
}
function drinksLast(menu){
 const drinks=[];
 const food=[];
 for(const dish of menu.dishes)(dish.category==='bebidas' ? drinks : food).push(dish);
 return {...menu,dishes:[...food,...drinks].map((dish,i)=>({...dish,displayNumber:i+1}))};
}
const pointId = new URLSearchParams(location.search).get('listing');
async function pointQR(){
 if(pointId===null)return './qr.svg?v=14';
 const {qrcode}=await import('./owner/qr-generator.js?v=1');
 const code=qrcode(0,'M'),url=new URL('./',location.href);
 url.searchParams.set('listing',pointId);
 code.addData(url.href);code.make();
 return code.createDataURL(5,20);
}
// One palette for the storefront, both print layouts and the TV screen.
// Blend the owner's exact paints with ink and paper for readable small labels.
function menuIdentity(target,doc){
 const car=doc.truck||({'07':{body:'#ffcf69',accent:'#932621',awning:'#fcaf33',rim:'#28715b'},'12':{body:'#89dcdb',accent:'#006278',awning:'#ed8245',rim:'#166661'}}[doc.point?.number]);
 if(!car){target.classList.remove('has-paint');return}
 for(const key of ['body','accent','awning','rim']){
  if(!/^#[a-f0-9]{6}$/i.test(car[key]))return;
  target.style.setProperty('--paint-'+key,car[key]);
 }
 target.classList.add('has-paint');
}
// Cloudflare cannot always reach the demo editor. Read its public buttons
// directly from the phone, with no cookies and no order data.
async function sharedButtons(id){
 try{
  const r=await fetch('https://taco-de-paso-menu-owner.zanystarling6.chatgpt.site/api/menu/contacts?listing='+encodeURIComponent(id),
   {credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(22000)});
  if(!r.ok)return {};
  const data=await r.json();
  return data.listing===id&&data.contacts||{};
 }catch{return {}}
}
async function readLiveMenu(){
 const sharedId=pointId??'00000000-0000-4000-8000-000000000007';
 const buttons=!draftMode&&!/\/(tv|print-live)\.html$/.test(location.pathname)&&/^00000000-0000-4000-8000-0000000000(07|12)$/.test(sharedId)?sharedButtons(sharedId):null;
 if(pointId!==null||draftMode){
  const doc=draftMode?await loadDraft():await fetchPublished();
  async function fetchPublished(){
  if(!/^[a-f0-9-]{36}$/.test(pointId))throw Error('Invalid listing');
  const opening=window.ftsOpeningMenu;
  delete window.ftsOpeningMenu;
  const initial=opening?.id===pointId?await opening.result:null;
  let doc;
  if(initial&&performance.now()-initial.at<15000)doc=initial.doc;
  else{
   const res=await fetch(ownerURL+'/api/menu?listing='+pointId,{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(22000)});
   if(!res.ok)throw Error('Missing menu');
   doc=await res.json();
  }
  if(doc?.listing!==pointId||!Array.isArray(doc.dishes)||!doc.dishes.length)throw Error('Missing menu');
  if(doc.contactSource==="shared"&&buttons){
   doc.contacts={};
   doc.contactRequest=buttons;
  }
  return doc;
  }
  for(const d of doc.dishes)if(d.photo)d.photo=new URL(d.photo,ownerURL+'/studio/').href;
  if(doc.truck){
   await import('./truck-images.js?v=truck14');
   doc.hero=truckImage(doc.truck,doc.name);doc.logo=doc.logo||doc.truck.logo||truckImage(doc.truck,doc.name,false);
  }
  if(doc.hero&&doc.locationPhotos?.length)doc.locationPhotos=[doc.hero,...doc.locationPhotos];
  return drinksLast(doc);
 }
 const base=await fetch('./sample.json?v=macro13',{cache:'no-store'});
 if(!base.ok)throw Error('No se pudo abrir el menú.');
 const menu=await base.json();
 if(new URLSearchParams(location.search).has('preview')){
   const [demo, options]=await Promise.all([import('./owner/demo-store.js?v=recipe13'),fetch('./plate-options.json?v=15')]);
   if(!options.ok)throw Error('No pudimos abrir la vista previa.');
   const preview=demo.demoMenu(menu,await options.json());
   const offer=dailySpecial.apply(preview.dishes,preview.specialDish);
   return drinksLast({...preview,...offer,revision:preview.revision+':'+offer.day});
 }
 const cache='taco-live-'+menu.revision;
 let update;
 try{
 const response=await fetch(ownerURL+'/api/menu?catalog='+encodeURIComponent(menu.revision),{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(6500)});
 if(!response.ok)throw Error();
 update=await response.json();
 if(!update.revision||!update.prices||!Array.isArray(update.photos))throw Error();
 try{localStorage.setItem('fts3:'+ cache,JSON.stringify(update))}catch{}
 }catch{
 try{update=JSON.parse(localStorage.getItem('fts3:'+ cache)||'null')}catch{}
 menu.syncNotice='No pudimos comprobar los precios actuales. Confírmalos en la ventanilla.';
 }
 if(update){
 menu.contacts=update.contactSource==='shared'&&buttons?await buttons:update.contacts??{};
 menu.serverRevision=update.revision;
 menu.revision+=':'+update.revision;
 menu.updated=update.revision!=='initial';
 menu.special=menu.syncNotice ? null : update.special;
 menu.day=update.day;
 if(update.day)menu.revision+=':'+update.day;
 if(Array.isArray(update.dishes)){
   const defaults=new Map(menu.dishes.map(dish=>[dish.id,dish]));
   menu.dishes=update.dishes.map(dish=>{
     const original=defaults.get(dish.id);
     if(!original)return dish;
     return {
       ...dish,
       name:dish.name?.toLocaleLowerCase('es-US')===original.name.toLocaleLowerCase('es-US') ? original.name : dish.name,
       nutrition:dish.nutrition ?? original.nutrition,
       ingredients:dish.ingredients ?? original.ingredients,
       nutritionParts:dish.nutritionParts ?? original.nutritionParts,
       photo:dish.photo===original.photo || (original.legacyPhoto && dish.photo===original.legacyPhoto)
         ? (original.paperPhoto || original.photo) : dish.photo,
     };
   });
 }
 if(update.address)menu.location=update.address;
 if(update.city)menu.city=update.city;
 if(update.ornamentTheme)menu.ornamentTheme=update.ornamentTheme;
 if(update.weatherStation)menu.weatherStation=update.weatherStation;
 if(typeof update.weatherOrnaments==='boolean')menu.weatherOrnaments=update.weatherOrnaments;
 if(typeof update.weatherTheme==='boolean')menu.weatherTheme=update.weatherTheme;
 for(const dish of menu.dishes)if(dish.id!==menu.special?.id&&Object.hasOwn(update.prices,dish.id))dish.price=update.prices[dish.id];
 if(menu.syncNotice&&update.special){
   const discounted=menu.dishes.find(d=>d.id===update.special.id);
   if(discounted)discounted.price=update.special.original;
 }
 if(update.logo!==null)menu.logo=update.logo;
 if(update.photos.length){
   menu.hero=update.photos[0];
   menu.heroGallery=[...update.photos, ...(menu.heroGallery || [])];
 }
 menu.locationPhotos=update.photos;
 }else{
   menu.dishes=menu.dishes.map(dish=>({...dish,photo:dish.paperPhoto||dish.photo}));
 }
 return drinksLast(menu);
}
