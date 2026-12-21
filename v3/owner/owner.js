import {mountFieldHelp,validateFields,captureDishDraft,restoreDishDraft} from './form-help.js?v=1';
import {money,pasteCashPrice,readPrice,updateCashPrice} from './cash-price.js?v=4';
import {dishCount,language,selectLanguage,t} from './i18n.js?v=20';
import {demoState,saveDemoState} from './demo-store.js?v=12';
import {allDishes,dishPhoto,menuDishes} from './catalog-tools.js?v=6';
import {catalogView} from './catalog-view.js?v=17';
import {packagingTeaser,packagingView} from './packaging.js?v=5';
import {mountPackagingOrder} from './packaging-order.js?v=4';
import {reportView,loadReport,saveSale} from './report-view.js?v=15';
let base,options;
import {pages,sheet,scan} from './sheet.js?v=13';
const main=document.querySelector('#main'),paper=document.querySelector('#paper');
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let original,state,catalog,shop,sets,step=0,busy=false,manual=false;
const rows=new Map();
let dishDraft=null;
const packagingDraft={};
const panelLogo=$('panel-logo');
const brandName=$('panel-brand-name').textContent;
const LOGIN_KEY='taco-preview-entered';
const PACKAGING_STEP=5;
const MAX_GALLERY_PHOTOS=10;
const GALLERY_PHOTO_LENGTH=145000;
const labels=['Fotos','Precios','Publicar','Catálogo','Reporte mensual','Platos con tu marca'];
function notice(s,error=false){const n=$('note');if(n){n.textContent=s;n.className='status '+(error?'error':'ok')}}
function basePrice(d){return original.prices[d.id]??d.price}
function changes(dishes=allDishes(base,state)){
 const prices={...original.prices};
 const byId=new Map(dishes.map(dish=>[dish.id,dish]));
 for(const [id,row] of rows){
 const dish=byId.get(id);
 if(row.value===''||!dish)continue;
 const cents=readPrice(row.value);
 if(cents===null)throw Error(t('Revisa el precio de {dish}.',{dish:dish.name}));
 if(row.weak&&!row.checked)throw Error(t('Confirma las cifras marcadas antes de publicar.'));
 if(cents===dish.price)delete prices[id];else prices[id]=cents;
 }
 return prices;
}
const imageURL=source=>source ? new URL(source,shop).href : '';
const input=(label,id,accept='image/*',camera=false,multiple=false)=>'<label class="upload">'+label+'<input type="file" id="'+id+'" accept="'+accept+'" '+(camera?'capture="environment" ':'')+(multiple?'multiple':'')+'></label>';
function visual(){
 const photoList=state.photos.map((src,i)=>'<figure><img src="'+esc(src)+'" alt="'+t('Foto {number} de la ubicación',{number:i+1})+'"><button data-remove="'+i+'">'+t('Quitar foto {number}',{number:i+1})+'</button></figure>').join('');
 const logo=state.logo===null?imageURL(catalog.logo):state.logo;
 const settings=localSettings(state,base.location,t,esc)+ '<p class="local-examples"><a href="../?preview=1&holiday=independence">'+t('Vista previa: Día de la Independencia')+'</a> · <a href="../?preview=1&holiday=thanksgiving">'+t('Vista previa: Día de Acción de Gracias')+'</a></p>';
 return ('<h1>'+t("Fotos de tu food truck")+'</h1><p>'+t("Sube hasta 10 fotos. Se alternan con las de tus platillos en la portada y aparecen en la galería de la ubicación.")+'</p><label>'+t("Dirección de la ventanilla")+' <input id="address" maxlength="240" value="')+esc(state.address)+'" placeholder="'+esc(base.location)+'"></label>'+settings+'<div class="visuals">'+(photoList||'<figure><img src="'+esc(imageURL(catalog.hero))+('" alt="'+t("Portada actual")+'"></figure>'))+'</div><div class="tools">'+input(t('Tomar foto'),'photoCam','image/*',true)+input(t('Elegir fotos'),'photos','image/*',false,true)+('</div><p class="gallery-count" role="status">'+t('{count} de {max} fotos',{count:state.photos.length,max:MAX_GALLERY_PHOTOS})+'</p><p class="gallery-count"><a href="https://papakult.github.io/taco-de-paso-demo/v3/" target="_blank" rel="noopener">'+t('Abrir el panel para publicar fotos')+'</a></p><h2>'+t("Tu logo")+'</h2>')+(logo?'<img class="logopreview" src="'+esc(logo)+('" alt="'+t("Logo actual")+'">'):'')+'<div class="tools">'+input(t('Cambiar logo'),'logo')+(logo?('<button id="removeLogo">'+t("Quitar logo")+'</button>'):'')+'</div>';
}
function table(){
 const visible=catalog.dishes.filter(d=>manual||rows.has(d.id));
 if(!visible.length)return '';
 return ('<table class="review"><thead><tr><th>'+t("Platillo")+'</th><th>'+t("Actual")+'</th><th>'+t("Nuevo (USD)")+'</th></tr></thead><tbody>')+visible.map(d=>{const row=rows.get(d.id);return '<tr><td><small>#'+d.displayNumber+'</small> '+esc(d.name)+(row?.weak?'<img class="ink-row" src="'+esc(row.sample)+('" alt="'+t("Precio escrito en la hoja")+'"><label class="weak"><input type="checkbox"  data-ok="')+d.id+'" '+(row.checked?'checked':'')+('> '+t("Revisé la cifra")+'</label>'):'')+'</td><td>'+money(basePrice(d))+'</td><td><input aria-label="'+esc(t('Precio nuevo de {dish}',{dish:d.name}))+'" inputmode="numeric" autocomplete="off" aria-describedby="cash-price-hint" data-price="'+d.id+'" value="'+esc(row?.value||'')+('" placeholder="'+t("Sin cambio")+'"></td></tr>')}).join('')+'</tbody></table>';
}
function specialSettings(){
 const tr = t;
 const dishes = menuDishes(base,state,options).filter(dish=>dish.price>=5);
 const choices = dishes.map(dish=>'<option value="'+esc(dish.id)+'" '+(state.specialDish===dish.id?'selected':'')+'>'+esc(dish.name)+'</option>');
 return '<label class="special-setting">'+tr('Especial del día')+'<select id="special-dish"><option value="auto">'+tr('Rotación automática')+'</option>'+choices.join('')+'</select><small>'+tr('10% de descuento. El especial automático cambia a medianoche en Los Ángeles.')+'</small></label>';
}
function prices(){
 const manualButton='<button id="manual" aria-expanded="'+manual+'">'+(manual?t('Ver solo los cambios'):t('Editar precios a mano'))+'</button>';
 const instructions='<div class="price-sheet"><h2>'+t('Precios con una foto')+'</h2><p>'+t('Imprime el formato, escribe una cifra por casilla y fotografía la hoja completa. Deja en blanco los precios que siguen igual.')+'</p><div class="tools"><button id="print">'+t('Imprimir formato A4')+'</button></div><p>'+t('Puedes agregar las hojas en cualquier orden. Revisa las cifras antes de publicar.')+'</p><div class="tools">'+input(t('Tomar foto'),'camera','image/*',true)+input(t('Elegir de la galería'),'gallery','image/*',false,true)+'</div></div>';
 const editor='<p id="cash-price-hint" class="muted cash-price-hint">'+t('Escribe 1250 para $12.50.')+'</p>'+table();
 return '<h1>'+t('Precios')+'</h1><div class="tools">'+manualButton+'</div>'+(manual?editor+instructions:instructions+editor);
}
function review(){
 const dishes=allDishes(base,state);
 const p=changes(dishes), edited=dishes.filter(d=>(p[d.id]??d.price)!==basePrice(d));
 const photoChange=JSON.stringify(original.photos)!==JSON.stringify(state.photos),logoChange=original.logo!==state.logo;
 const extra=['address','city','weatherStation','weatherTheme','weatherOrnaments','ornamentTheme','custom','hidden','plates','specialDish'].filter(k=>JSON.stringify(original[k])!==JSON.stringify(state[k]));
 return {dirty:!!(edited.length||photoChange||logoChange||extra.length),html:('<h1>'+t("Revisa tu menú")+'</h1><div class="summary">')+(edited.map(d=>'<p>'+esc(d.name)+'<br><s>'+money(basePrice(d))+'</s> &nbsp; <strong>'+money(p[d.id]??d.price)+'</strong></p>').join(''))+(photoChange?'<p>'+t('Fotos de la ubicación: {count}',{count:state.photos.length})+'</p>':'')+(logoChange?('<p>'+t("Logo actualizado")+'</p>'):'')+extra.map(k=>'<p>'+({address:esc(t('Dirección: {address}',{address:state.address||base.location})),city:t('Ciudad, hora y clima'),weatherStation:t('Estación cercana y zona horaria'),weatherTheme:t('Diseño según el clima'),weatherOrnaments:t('Mostrar adornos según el clima'),ornamentTheme:t('Ornamento de portada'),custom:t('Platillos propios: {count}',{count:state.custom.length}),hidden:t('Platillos visibles: {count}',{count:catalog.dishes.length}),specialDish:t('Especial del día'),plates:t('Presentaciones actualizadas')})[k]+'</p>').join('')+(!edited.length&&!photoChange&&!logoChange&&!extra.length?('<p>'+t("Tu menú está al día.")+'</p>'):'')+'</div>'};
}
const panelLabels={
 es:{sections:'Secciones',previews:'Vistas previas',chats:'Chats'},
 en:{sections:'Sections',previews:'Previews',chats:'Chats'},
 ru:{sections:'Разделы',previews:'Предпросмотр',chats:'Чаты'},
};
function mobileDisclosure(panel,id,label) {
 if(!panel)return;
 const button=document.createElement('button');
 button.type='button';
 button.className='panel-disclosure';
 button.textContent=label;
 button.setAttribute('aria-controls',id);
 button.setAttribute('aria-expanded','false');
 button.addEventListener('click',()=>button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true')));
 panel.id=id;
 panel.before(button);
}
function draw(msg='',error=false,refreshReport=true){
 dishDraft=captureDishDraft(main,dishDraft);
 catalog={...base,dishes:menuDishes(base,{...state,prices:{}},options)};sets=pages(catalog.dishes);
 const logo=state.logo ?? catalog.logo;
 panelLogo.hidden=!logo;
 if(logo)panelLogo.src=imageURL(logo);
 const summary=step===2?review():null;
 const packaging={brand:catalog.name,logo:imageURL(logo),menuUrl:new URL('#menu-items',shop).href,draft:packagingDraft};
 main.innerHTML=('<div class="demo-banner"><p>'+t("Modo de prueba. Los cambios se guardan en este navegador.")+'</p><div class="demo-preview-links"><a href="../?preview=1#menu-items" target="_blank" rel="noopener">'+t("Abrir vista previa del menú")+'</a><a href="../print-live.html?preview=1" target="_blank" rel="noopener">'+t("PDF de la vista previa")+'</a><a href="../tv.html?preview=1" target="_blank" rel="noopener">'+t("TV de la vista previa")+'</a></div></div><nav class="nav" aria-label="'+t("Pasos")+'">')+[0,3,1,2,4,PACKAGING_STEP].map(i=>'<button data-step="'+i+'" '+(i===step?'aria-current="step"':'')+'>'+t(labels[i])+'</button>').join('')+'<a class="btn" href="./audio.html" target="_blank" rel="noopener">'+t('Radio y micrófono')+'</a></nav>'+(step===0?packagingTeaser(PACKAGING_STEP)+visual():step===1?prices():step===2?summary.html:step===3?specialSettings()+catalogView(allDishes(base,state),state,options,shop,esc,money):step===PACKAGING_STEP?packagingView(packaging,esc):reportView(menuDishes(base,original,options),esc))+'<p role="status" id="note" class="status"></p><div class="actions">'+(step>0&&step<=2?'<button data-step="'+(step-1)+('">'+t("Atrás")+'</button>'):'')+(step<2?'<button class="primary" data-step="'+(step+1)+'">'+(step===0?t('Seguir a precios'):t('Revisar cambios'))+'</button>':step===3?('<button class="primary" data-step="2">'+t("Revisar cambios")+'</button>'):step>=4?'':summary.dirty?('<button class="primary" id="publish">'+t("Guardar en la vista previa")+'</button>'):('<a class="btn primary" href="../?preview=1#menu-items">'+t("Ver vista previa")+'</a>'))+'</div><p class="account"><a href="'+shop+('">'+t("Ver menú público")+'</a> · <button type="button" id="exit">'+t("Salir del panel")+'</button></p>');
 notice(msg,error);
 if(step===3){main.querySelector('#special-dish').addEventListener('change',event=>{state.specialDish=event.target.value});}
 if(step===0)mountLocalSettings(main,state,document.documentElement.lang,t);
 if(step===PACKAGING_STEP)mountPackagingOrder($('packaging-order'),packaging,esc);
 if(step===4&&refreshReport)loadReport(esc);
 mobileDisclosure(main.querySelector('.nav'),'owner-sections',panelLabels[language()].sections+' · '+t(labels[step]));
 mobileDisclosure(main.querySelector('.demo-preview-links'),'preview-links',panelLabels[language()].previews);
 restoreDishDraft(main,dishDraft);
 mountFieldHelp(main);
 if(step===3)main.querySelector('#new-dish').insertAdjacentHTML('beforeend','<p class="draft-hint">'+t('Primero toca Agregar al borrador. Luego revisa y guarda los cambios.')+'</p>');
}
async function prep(file,logo,maxLength=246000){
 if(file.size>=24000000)throw Error(t('Elige una imagen de menos de 24 MB.'));
 let bmp;try{bmp=await createImageBitmap(file)}catch{throw Error(t('No pudimos abrir la imagen. Prueba con JPG, PNG o WebP.'))}
 try{for(const side of (logo?[340,250,170]:[1000,800,620,490,380])){
 const ratio=Math.min(1,side/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bmp.width*ratio));cv.height=Math.max(1,Math.round(bmp.height*ratio));const c=cv.getContext('2d');
 if(!logo){c.fillStyle='white';c.fillRect(0,0,cv.width,cv.height)}
 c.drawImage(bmp,0,0,cv.width,cv.height);const data=cv.toDataURL(logo?'image/png':'image/jpeg',.75);
 if(data.length<=maxLength)return data;
 }throw Error(t('La imagen es demasiado grande. Recórtala y vuelve a elegirla.'))}finally{bmp.close()}
}
main.addEventListener('paste',pasteCashPrice);
function filterCatalog(){
 const term=$('catalog-search').value.trim().toLocaleLowerCase();
 const number=term.match(/^[#№]?\s*(\d+)$/);
 const onlyHidden=$('catalog-hidden').checked;
 for(const row of main.querySelectorAll('[data-key]')){
   const matches=number ? Number(row.dataset.number)===Number(number[1]) : row.dataset.key.includes(term);
   row.hidden=!matches||(onlyHidden&&row.querySelector('[data-visible]').checked);
 }
}
main.addEventListener('input',e=>{updateCashPrice(e);const el=e.target,id=el.dataset.price;if(el.id==='address')state.address=el.value;
 if(el.id==='catalog-search'||el.id==='catalog-hidden')filterCatalog();
 if(!id)return;const row=rows.get(id)||{};rows.set(id,{...row,value:el.value});notice('')});
main.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='report-month'||el.id==='report-source'){await loadReport(esc);return}
 if(el.dataset.visible){const id=el.dataset.visible;if(!el.checked&&allDishes(base,state).length-state.hidden.length===1){el.checked=true;notice(t('Deja un platillo visible.'),true);return}state.hidden=state.hidden.filter(v=>v!==id);if(!el.checked){
  state.hidden.push(id);
  if(state.specialDish===id)state.specialDish='auto';
 }
 const picker=$('special-dish');
 const choices=document.createElement('template');
 choices.innerHTML=specialSettings();
 picker.replaceChildren(...choices.content.querySelector('select').children);
 picker.value=[...picker.options].some(option=>option.value===state.specialDish)?state.specialDish:'auto';main.querySelector('h1+p').textContent=dishCount(allDishes(base,state),state);filterCatalog();if(el.closest('[data-key]').hidden)$('catalog-hidden').focus();notice(t('Cambio listo para revisar.'));return}
 if(el.dataset.plate){
 const id=el.dataset.plate, material=el.value;
 if(material)state.plates[id]=material;
 else delete state.plates[id];
 const dish=allDishes(base,state).find(d=>d.id===id);
 const source=dishPhoto(dish,material,options);
 const img=el.closest('article').querySelector('img');
 if(img&&source)img.src=new URL(source,shop).href;
 notice(t('Foto seleccionada.'));
 return
 }
 if(el.closest('#new-dish'))return;
 if(el.dataset.ok){rows.get(el.dataset.ok).checked=el.checked;return}
 if(!el.files?.length||busy)return;
 const files=Array.from(el.files);el.value='';busy=true;main.inert=true;notice(t('Procesando…'));
 try{
 if(el.id==='logo'){state.logo=await prep(files[0],true);draw(t('Logo listo para revisar.'))}
 else if(['photos','photoCam'].includes(el.id)){
 if(state.photos.length+files.length>MAX_GALLERY_PHOTOS)throw Error(t('Puedes guardar hasta {max} fotos. Quita una para reemplazarla.',{max:MAX_GALLERY_PHOTOS}));
 const photos=[];
 for(const file of files)photos.push(await prep(file,false,GALLERY_PHOTO_LENGTH));
 state.photos.push(...photos);draw(t('Fotos listas para revisar.'));
 }else{
 let count=0,done=0;
 for(const f of files){if(f.size>24000000)throw Error(t('Reduce el tamaño de la foto.'));const out=await scan(f,sets);done++;
 for(const item of out.changes){rows.set(item.id,{value:money(item.cents),weak:item.weak,sample:item.sample,checked:false});count++}}
 draw(t('Hojas leídas: {pages}. Precios para revisar: {count}.',{pages:done,count}));
 }
 }catch(err){draw(t(err.message)||t('No pudimos leer la foto. Prueba con un JPG o PNG.'),true)}finally{busy=false;main.inert=false}
});
main.addEventListener('click',async e=>{
 const el=e.target.closest('button');if(!el||busy)return;
 try{
 if(el.id==='exit'){sessionStorage.removeItem('fts3:'+ LOGIN_KEY);loginScreen();return}
 if(el.id==='another-line'){const line=main.querySelector('.sale-line').cloneNode(true);line.querySelector('input').value=1;line.querySelectorAll('.field-guide').forEach(el=>el.remove());line.querySelector('input').removeAttribute('aria-describedby');main.querySelector('#sale-rows').append(line);mountFieldHelp(main);return}
 if(el.id==='print'){paper.innerHTML=sets.map((items,i)=>'<div class="sheet">'+sheet(items,i,sets.length,catalog.name)+'</div>').join('');window.print();return}
 if(el.id==='manual'){manual=!manual;draw();return}
 if(el.id==='removeLogo'){state.logo='';draw();return}
 if(el.dataset.remove!==undefined){state.photos.splice(Number(el.dataset.remove),1);draw();return}
 if(el.dataset.step!==undefined){if(el.dataset.skip===undefined&&[0,1].includes(step)&&!validateFields(main)){notice(t('Los campos marcados necesitan una corrección. Tus datos siguen aquí.'),true);return}
  const next=Number(el.dataset.step);
  if(next===2)changes();
  step=next;draw();window.scrollTo(0,0);
  if(step===PACKAGING_STEP)$('packaging-title').focus({preventScroll:true});
  return;
 }
 if(el.id==='publish'){
 busy=true;main.inert=true;notice(t('Guardando…'));const next={...state,prices:changes()};
 const revision=saveDemoState(next);
 original={...next,revision};state=structuredClone(original);rows.clear();draw(t('Cambios guardados. Ya puedes abrir la vista previa.'));
 }
 }catch(err){notice(t(err.message),true)}finally{main.inert=false;busy=false}
});
main.addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id==='panel-login'){
   if(!new FormData(e.target).get('code').trim()){notice(t('Escribe un código.'),true);return}
   sessionStorage.setItem('fts3:'+ LOGIN_KEY,'yes');
   start().catch(err=>notice(t(err.message),true));return
 }
 if(busy)return;
 if(!validateFields(e.target)){notice(t('Los campos marcados necesitan una corrección. Tus datos siguen aquí.'),true);return}
 busy=true;main.inert=true;
 try{
 if(e.target.id==='sale'){const id=await saveSale(e.target,menuDishes(base,original,options));mountFieldHelp(main);notice(t('Venta guardada. Folio {id}',{id}));return}
 if(e.target.id!=='new-dish')return;
 if(state.custom.length>=100)throw Error(t('Puedes agregar hasta 100 platillos propios.'));
 const fd=new FormData(e.target),name=fd.get('name').trim(),price=readPrice(fd.get('price'));
 if(!name||price===null)throw Error(t('Revisa el nombre y el precio.'));
 const d={id:'custom-'+crypto.randomUUID(),number:'FT-'+String(state.custom.length+1).padStart(3,'0'),name,price,category:fd.get('category'),description:fd.get('description').trim(),photo:'',variants:{}};
 for(const key of ['photo','paper','plastic','kraft']){const file=fd.get(key);if(!file?.size)continue;
 const photo=await prep(file,false);
 if(key==='photo')d.photo=photo;else d.variants[key]=photo}
 d.photo||=d.variants.paper||d.variants.plastic||d.variants.kraft||'';state.custom.push(d);e.target.reset();dishDraft=null;draw(t('Agregado al borrador: {dish}',{dish:d.number+' · '+d.name}));
 }catch(err){notice(t(err.message),true)}finally{busy=false;main.inert=false}
});
function loginScreen(message){
 main.innerHTML=('<h1>'+t("Panel del dueño")+'</h1><p>'+t("Prueba el editor de {brand}. Escribe cualquier código para entrar.",{brand:brandName})+'</p><form class="panel-login" id="panel-login"><label>'+t("Código de acceso")+' <input name="code" required maxlength="80" autocomplete="off"></label><button class="primary">'+t("Entrar al panel")+'</button></form><p id="note" class="status" role="status"></p><p><a href="../">'+t("Ver menú público")+'</a></p>');
 if(message)notice(message,true);
}
async function start(){
 if(sessionStorage.getItem('fts3:'+ LOGIN_KEY)!=='yes'){loginScreen();return}
 const responses=await Promise.all([fetch('../sample.json?v=21'),fetch('../plate-options.json?v=15')]);
 if(responses.some(response=>!response.ok))throw Error(t('No pudimos abrir el catálogo. Recarga la página.'));
 [base,options]=await Promise.all(responses.map(response=>response.json()));
 shop=new URL('../',location.href).href;original=demoState();state=structuredClone(original);
 step=new URLSearchParams(location.search).get('section')==='packaging'?PACKAGING_STEP:0;
 rows.clear();draw();
}
const picker=$('language');
function updateHeader(){
  const value=language();
  document.documentElement.lang=value==='es'?'es-US':value;
  document.title=t('Panel del dueño')+' · '+brandName;
  $('panel-title').textContent=t('Panel del dueño');
 document.querySelector('.owner-chat').textContent=panelLabels[language()].chats;
  picker.setAttribute('aria-label',t('Idioma'));
  picker.value=value;
}

function redrawInLanguage(){
  if(busy){picker.value=language();return}
  const oldForm=main.querySelector('form');
  const search=$('catalog-search')?.value;
  const onlyHidden=$('catalog-hidden')?.checked;
  const wasOpen=main.querySelector('details')?.open;
  const saleRows=oldForm?.id==='sale'?oldForm.querySelectorAll('.sale-line').length:0;
  const reportMonth=$('report-month')?.value;
  const reportSource=$('report-source')?.value;

  selectLanguage(picker.value);
  updateHeader();
  if(!state||sessionStorage.getItem('fts3:'+ LOGIN_KEY)!=='yes')loginScreen();
  else draw('',false,false);

  const newForm=main.querySelector('form');
  if(oldForm&&newForm?.id===oldForm.id){
    const line=newForm.querySelector('.sale-line');
    for(let i=1;i<saleRows;i++)$('sale-rows').append(line.cloneNode(true));
    const controls=[...oldForm.elements];
    [...newForm.elements].forEach((control,i)=>{
      if(!control.name)return;
      if(control.type==='file')control.files=controls[i].files;
      else control.value=controls[i].value;
    });
  }
  const newDetails=main.querySelector('details');
  if(wasOpen&&newDetails)newDetails.open=true;
  if(search!==undefined){
    $('catalog-search').value=search;
    $('catalog-hidden').checked=onlyHidden;
    filterCatalog();
  }
  mountFieldHelp(main);
  if(reportMonth!==undefined){
    $('report-month').value=reportMonth;
    $('report-source').value=reportSource;
    loadReport(esc);
  }
}
picker.addEventListener('change',redrawInLanguage);
updateHeader();
start().catch(err=>loginScreen(t(err.message)));
