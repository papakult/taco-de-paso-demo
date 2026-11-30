import {demoState,saveDemoState} from './demo-store.js';
import {allDishes,menuDishes} from './catalog-tools.js';
import {catalogView} from './catalog-view.js';
import {reportView,loadReport,saveSale} from './report-view.js';
let base,options;
import {pages,sheet,scan} from './sheet.js';
const main=document.querySelector('#main'),paper=document.querySelector('#paper');
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'$'+(n/100).toFixed(2);
let original,state,catalog,shop,sets,step=0,busy=false,manual=false;
const rows=new Map();
const LOGIN_KEY='taco-preview-entered';
const labels=['Fotos','Precios','Publicar','Catálogo','Reporte mensual'];
function notice(s,error=false){const n=$('note');if(n){n.textContent=s;n.className='status '+(error?'error':'ok')}}
function basePrice(d){return original.prices[d.id]??d.price}
function changes(){
 const prices={...original.prices};
 for(const [id,row] of rows){
 if(row.value===''||!catalog.dishes.some(d=>d.id===id))continue;
 if(!/^\d{1,4}([.,]\d{1,2})?$/.test(row.value.trim()))throw Error('Revisa el precio de '+catalog.dishes.find(d=>d.id===id).name+'.');
 if(row.weak&&!row.checked)throw Error('Confirma las cifras marcadas antes de publicar.');
 const cents=Math.round(Number(row.value.replace(',','.'))*100);
 if(cents===catalog.dishes.find(d=>d.id===id).price)delete prices[id];else prices[id]=cents;
 }
 return prices;
}
const imageURL=v=>v===catalog.hero?'./cover.jpg':v===catalog.logo?'./brand.svg':v?new URL(v,shop).href:'';
const input=(label,id,accept='image/*',camera=false,multiple=false)=>'<label class="upload">'+label+'<input type="file" id="'+id+'" accept="'+accept+'" '+(camera?'capture="environment" ':'')+(multiple?'multiple':'')+'></label>';
function visual(){
 const photoList=state.photos.map((src,i)=>'<figure><img src="'+esc(src)+'" alt="Foto '+(i+1)+' de la ubicación"><button data-remove="'+i+'">Quitar foto '+(i+1)+'</button></figure>').join('');
 const logo=state.logo===null?imageURL(catalog.logo):state.logo;
 return '<h1>Fotos de tu food truck</h1><p>La primera foto va en la portada. Todas aparecen al pie del menú junto a la dirección.</p><label>Dirección de la ventanilla <input id="address" maxlength="240" value="'+esc(state.address)+'" placeholder="'+esc(base.location)+'"></label><div class="visuals">'+(photoList||'<figure><img src="'+esc(imageURL(catalog.hero))+'" alt="Portada actual"></figure>')+'</div><div class="tools">'+input('Tomar foto','photoCam','image/*',true)+input('Elegir fotos','photos','image/*',false,true)+'</div><h2>Tu logo</h2><p>Aparece en las fotos de tus platillos y al pie del menú.</p>'+(logo?'<img class="logopreview" src="'+esc(logo)+'" alt="Logo actual">':'')+'<div class="tools">'+input('Cambiar logo','logo')+(logo?'<button id="removeLogo">Quitar logo</button>':'')+'</div>';
}
function table(){
 const visible=catalog.dishes.filter(d=>manual||rows.has(d.id));
 if(!visible.length)return '';
 return '<table class="review"><thead><tr><th>Platillo</th><th>Actual</th><th>Nuevo (USD)</th></tr></thead><tbody>'+visible.map(d=>{const row=rows.get(d.id);return '<tr><td>'+esc(d.name)+(row?.weak?'<img class="ink-row" src="'+esc(row.sample)+'" alt="Precio escrito en la hoja"><label class="weak"><input type="checkbox"  data-ok="'+d.id+'" '+(row.checked?'checked':'')+'> Revisé la cifra</label>':'')+'</td><td>'+money(basePrice(d))+'</td><td><input aria-label="Precio nuevo de '+esc(d.name)+'" inputmode="decimal" autocomplete="off" data-price="'+d.id+'" value="'+esc(row?.value||'')+'" placeholder="Sin cambio"></td></tr>'}).join('')+'</tbody></table>';
}
function prices(){return '<h1>Precios con una foto</h1><p>Imprime el formato, escribe una cifra por casilla y fotografía la hoja completa. Deja en blanco los precios que siguen igual.</p><button id="print">Imprimir formato A4</button><h2>Leer una hoja</h2><p>Puedes agregar las hojas en cualquier orden. Revisa las cifras antes de publicar.</p><div class="tools">'+input('Tomar foto','camera','image/*',true)+input('Elegir de la galería','gallery','image/*',false,true)+'</div><button id="manual">'+(manual?'Ver solo los cambios':'Editar precios a mano')+'</button>'+table()}
function review(){
 const p=changes(), edited=catalog.dishes.filter(d=>(p[d.id]??d.price)!==basePrice(d));
 const photoChange=JSON.stringify(original.photos)!==JSON.stringify(state.photos),logoChange=original.logo!==state.logo;
 const extra=['address','custom','hidden','plates'].filter(k=>JSON.stringify(original[k])!==JSON.stringify(state[k]));
 return {dirty:!!(edited.length||photoChange||logoChange||extra.length),html:'<h1>Revisa tu menú</h1><div class="summary">'+(edited.map(d=>'<p>'+esc(d.name)+'<br><s>'+money(basePrice(d))+'</s> &nbsp; <strong>'+money(p[d.id]??d.price)+'</strong></p>').join(''))+(photoChange?'<p>Fotos de la ubicación: '+state.photos.length+'</p>':'')+(logoChange?'<p>Logo actualizado</p>':'')+extra.map(k=>'<p>'+({address:'Dirección: '+esc(state.address||base.location),custom:'Platillos propios: '+state.custom.length,hidden:'Platillos visibles: '+catalog.dishes.length,plates:'Presentaciones actualizadas'})[k]+'</p>').join('')+(!edited.length&&!photoChange&&!logoChange&&!extra.length?'<p>Tu menú está al día.</p>':'')+'</div>'};
}
function draw(msg='',error=false){
 catalog={...base,dishes:menuDishes(base,{...state,prices:{}},options)};sets=pages(catalog.dishes);
 const summary=step===2?review():null;
 main.innerHTML='<p class="demo-banner">Modo de prueba. Los cambios se guardan en este navegador. <a href="../?preview=1#menu-items" target="_blank" rel="noopener">Abrir vista previa del menú</a></p><nav class="nav" aria-label="Pasos">'+labels.map((v,i)=>'<button data-step="'+i+'" '+(i===step?'aria-current="step"':'')+'>'+v+'</button>').join('')+'</nav>'+(step===0?visual():step===1?prices():step===2?summary.html:step===3?catalogView(allDishes(base,state),state,options,shop,esc,money):reportView(menuDishes(base,original,options),esc))+'<p role="status" id="note" class="status"></p><div class="actions">'+(step>0&&step<=2?'<button data-step="'+(step-1)+'">Atrás</button>':'')+(step<2?'<button class="primary" data-step="'+(step+1)+'">'+(step===0?'Seguir a precios':'Revisar cambios')+'</button><button data-skip="'+step+'">Omitir</button>':step===3?'<button class="primary" data-step="2">Revisar cambios</button>':step===4?'':summary.dirty?'<button class="primary" id="publish">Guardar en la vista previa</button>':'<a class="btn primary" href="../?preview=1#menu-items">Ver vista previa</a>')+'</div><p class="account"><a href="'+shop+'">Ver menú público</a> · <button type="button" id="exit">Salir del panel</button></p>';
 notice(msg,error);if(step===4)loadReport(esc);
}
async function prep(file,logo){
 if(file.size>24000000)throw Error('Elige una imagen de menos de 24 MB.');
 const bmp=await createImageBitmap(file);
 try{for(const side of (logo?[340,250,170]:[1000,800,620])){
 const ratio=Math.min(1,side/Math.max(bmp.width,bmp.height)),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bmp.width*ratio));cv.height=Math.max(1,Math.round(bmp.height*ratio));const c=cv.getContext('2d');
 if(!logo){c.fillStyle='white';c.fillRect(0,0,cv.width,cv.height)}
 c.drawImage(bmp,0,0,cv.width,cv.height);const data=cv.toDataURL(logo?'image/png':'image/jpeg',.75);
 if(data.length<=246000)return data;
 }throw Error('La imagen es demasiado grande. Recórtala y vuelve a elegirla.')}finally{bmp.close()}
}
main.addEventListener('input',e=>{const el=e.target,id=el.dataset.price;if(el.id==='address')state.address=el.value;
 if(el.id==='catalog-search')for(const r of main.querySelectorAll('[data-key]'))r.hidden=!r.dataset.key.includes(el.value.trim().toLocaleLowerCase());
 if(!id)return;const row=rows.get(id)||{};rows.set(id,{...row,value:el.value});notice('')});
main.addEventListener('change',async e=>{
 const el=e.target;
 if(el.id==='report-month'||el.id==='report-source'){await loadReport(esc);return}
 if(el.dataset.visible){const id=el.dataset.visible;if(!el.checked&&allDishes(base,state).length-state.hidden.length===1){el.checked=true;notice('Deja un platillo visible.',true);return}state.hidden=state.hidden.filter(v=>v!==id);if(!el.checked)state.hidden.push(id);main.querySelector('h1+p').textContent=(allDishes(base,state).length-state.hidden.length)+' de '+allDishes(base,state).length+' platillos en tu menú.';notice('Cambio listo para revisar.');return}
 if(el.dataset.plate){const id=el.dataset.plate;if(el.value)state.plates[id]=el.value;else delete state.plates[id];const d=allDishes(base,state).find(d=>d.id===id),src=(options[id]||d.variants||{})[el.value]||d.photo;const img=el.closest('article').querySelector('img');if(img&&src)img.src=new URL(src,shop).href;notice('Foto seleccionada.');return}
 if(el.closest('#new-dish'))return;
 if(el.dataset.ok){rows.get(el.dataset.ok).checked=el.checked;return}
 if(!el.files?.length||busy)return;
 const files=Array.from(el.files);el.value='';busy=true;main.inert=true;notice('Procesando…');
 try{
 if(el.id==='logo'){state.logo=await prep(files[0],true);draw('Logo listo para revisar.')}
 else if(['photos','photoCam'].includes(el.id)){
 if(state.photos.length+files.length>3)throw Error('Puedes guardar hasta tres fotos. Quita una para reemplazarla.');
 state.photos.push(...await Promise.all(files.map(f=>prep(f,false))));draw('Fotos listas para revisar.');
 }else{
 let count=0,done=0;
 for(const f of files){if(f.size>24000000)throw Error('Reduce el tamaño de la foto.');const out=await scan(f,sets);done++;
 for(const item of out.changes){rows.set(item.id,{value:(item.cents/100).toFixed(2),weak:item.weak,sample:item.sample,checked:false});count++}}
 draw('Hojas leídas: '+done+'. Precios para revisar: '+count+'.');
 }
 }catch(err){draw(err.message||'No pudimos leer la foto. Prueba con un JPG o PNG.',true)}finally{busy=false;main.inert=false}
});
main.addEventListener('click',async e=>{
 const el=e.target.closest('button');if(!el||busy)return;
 try{
 if(el.id==='exit'){sessionStorage.removeItem(LOGIN_KEY);loginScreen();return}
 if(el.id==='another-line'){const line=main.querySelector('.sale-line').cloneNode(true);line.querySelector('input').value=1;main.querySelector('#sale-rows').append(line);return}
 if(el.id==='print'){paper.innerHTML=sets.map((items,i)=>'<div class="sheet">'+sheet(items,i,sets.length,catalog.name)+'</div>').join('');window.print();return}
 if(el.id==='manual'){manual=!manual;draw();return}
 if(el.id==='removeLogo'){state.logo='';draw();return}
 if(el.dataset.remove!==undefined){state.photos.splice(Number(el.dataset.remove),1);draw();return}
 if(el.dataset.skip!==undefined){if(step===0){state.photos=[...original.photos];state.logo=original.logo;state.address=original.address}else rows.clear()}
 if(el.dataset.step!==undefined||el.dataset.skip!==undefined){const n=el.dataset.step===undefined?step+1:Number(el.dataset.step);if(n===2)changes();step=n;draw();window.scrollTo(0,0);return}
 if(el.id==='publish'){
 busy=true;main.inert=true;notice('Guardando…');const next={...state,prices:changes()};
 const revision=saveDemoState(next);
 original={...next,revision};state=structuredClone(original);rows.clear();draw('Cambios guardados. Ya puedes abrir la vista previa.');
 }
 }catch(err){notice(err.message,true)}finally{main.inert=false;busy=false}
});
main.addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id==='panel-login'){
   if(!new FormData(e.target).get('code').trim()){notice('Escribe un código.',true);return}
   sessionStorage.setItem(LOGIN_KEY,'yes');
   start().catch(err=>notice(err.message,true));return
 }
 if(busy)return;busy=true;main.inert=true;
 try{
 if(e.target.id==='sale'){const id=await saveSale(e.target,menuDishes(base,original,options));notice('Venta guardada. Folio '+id);return}
 if(e.target.id!=='new-dish')return;
 const fd=new FormData(e.target),name=fd.get('name').trim(),price=fd.get('price').trim();
 if(!name||!/^\d{1,4}([.,]\d{1,2})?$/.test(price))throw Error('Revisa el nombre y el precio.');
 const d={id:'custom-'+crypto.randomUUID(),number:'FT-'+String(state.custom.length+1).padStart(3,'0'),name,price:Math.round(Number(price.replace(',','.'))*100),category:fd.get('category'),description:fd.get('description').trim(),photo:'',variants:{}};
 for(const key of ['photo','paper','plastic']){const file=fd.get(key);if(!file?.size)continue;
 const photo=await prep(file,false);
 if(key==='photo')d.photo=photo;else d.variants[key]=photo}
 d.photo||=d.variants.paper||d.variants.plastic||'';state.custom.push(d);draw('Agregado al borrador: '+d.number+' · '+d.name);
 }catch(err){notice(err.message,true)}finally{busy=false;main.inert=false}
});
function loginScreen(message){
 main.innerHTML='<h1>Panel del dueño</h1><p>Prueba el editor de Taco de Paso. Escribe cualquier código para entrar.</p><form class="panel-login" id="panel-login"><label>Código de acceso <input name="code" required maxlength="80" autocomplete="off"></label><button class="primary">Entrar al panel</button></form><p id="note" class="status" role="status"></p><p><a href="../">Ver menú público</a></p>';
 if(message)notice(message,true);
}
async function start(){
 if(sessionStorage.getItem(LOGIN_KEY)!=='yes'){loginScreen();return}
 const responses=await Promise.all([fetch('../sample.json?v=11'),fetch('../plate-options.json')]);
 if(responses.some(response=>!response.ok))throw Error('No pudimos abrir el catálogo. Recarga la página.');
 [base,options]=await Promise.all(responses.map(response=>response.json()));
 shop=new URL('../',location.href).href;original=demoState();state=structuredClone(original);step=0;rows.clear();draw();
}
start().catch(err=>loginScreen(err.message));
