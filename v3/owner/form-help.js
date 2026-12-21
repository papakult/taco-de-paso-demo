import {t} from './i18n.js?v=20';
let serial=0;
const watched='input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), textarea, select';
const metadata=new WeakMap();
const bound=new WeakSet();
function description(input){
 if(input.matches('#new-dish [name="name"]')){input.placeholder=t('Tacos de asada');return 'Nombre corto, como Tacos de asada. Máximo 75 caracteres.'}
 if(input.matches('#new-dish [name="description"]')){input.placeholder=t('3 tacos con carne asada, cebolla y cilantro.');return 'Cuenta qué incluye la porción. Es opcional. Máximo 250 caracteres.'}
 if(input.matches('[data-price], #new-dish [name="price"]'))return 'Escribe 1250 para $12.50. De $0.00 a $9,999.99.';
 if(input.matches('#new-dish [name="category"]'))return 'La categoría indica dónde aparece el platillo en el menú.';
 if(input.id==='address')return 'Escribe la calle y una referencia para encontrar tu food truck. Máximo 240 caracteres.';
 if(input.id==='local-city')return 'Este nombre aparece en el menú. La estación de abajo define la hora y el clima.';
 if(input.id==='catalog-search'){input.maxLength=75;return 'Busca un platillo por su nombre o número.'}
 if(input.matches('#sale [name="qty"]'))return 'Usa números enteros del 1 al 99.';
 if(input.closest('#packaging-order-form')){
  if(input.maxLength>0)return 'Máximo {max} caracteres.';
  if(input.name==='logoFile')return 'Elige una imagen JPG, PNG o WebP de hasta 5 MB.';
 }
 if(input.type==='file'&&!input.closest('#packaging-order-form'))return 'JPG, PNG o WebP. Menos de 24 MB por imagen.';
 return '';
}
function message(input){
 if(input.disabled)return '';
 if(input.closest('#packaging-order-form')&&input.validity.customError)return input.validationMessage;
 if(input.dataset.cashError)return t(input.dataset.cashError);
 if(input.type==='file'&&!input.closest('#packaging-order-form')){
  for(const file of input.files||[]){
   if(file.size>=24000000)return t('Elige una imagen de menos de 24 MB.');
   if(file.type&&!file.type.startsWith('image/'))return t('No pudimos abrir la imagen. Prueba con JPG, PNG o WebP.');
  }
 }
 if(input.required&&!input.value.trim())return t(input.name==='name'?'Escribe un nombre, no solo espacios.':'Completa este campo.');
 if(input.maxLength>0&&input.value.length>input.maxLength)return t('Máximo {max} caracteres.',{max:input.maxLength});
 if(input.matches('#sale [name="qty"]')&&(!Number.isInteger(Number(input.value))||Number(input.value)<1||Number(input.value)>99))return t('Usa números enteros del 1 al 99.');
 if(input.matches('[data-price], #new-dish [name="price"]')&&input.value&&!/^\$\d{1,4}\.\d{2}$/.test(input.value))return t('Escribe solo cifras. Para $12.50, escribe 1250.');
 return '';
}
function refresh(input,show=false){
 const meta=metadata.get(input);if(!meta)return true;
 const error=message(input);
 if(!input.closest('#packaging-order-form'))input.setCustomValidity(error);
 if(meta.counter)meta.counter.textContent=t('{count} de {max} caracteres',{count:input.value.length,max:input.maxLength});
 if(show)meta.touched=true;
 meta.error.textContent=meta.touched?error:'';
 input.setAttribute('aria-invalid',String(Boolean(meta.touched&&error)));
 return !error;
}
export function mountFieldHelp(root){
 root.querySelector('#new-cash-price-hint')?.remove();
 for(const form of root.querySelectorAll('#new-dish, #sale'))form.noValidate=true;
 for(const input of root.querySelectorAll(watched)){
  if(metadata.has(input)){refresh(input);continue}
  const key=description(input);if(!key)continue;
  if(!input.hasAttribute('aria-label')&&input.labels?.[0])input.setAttribute('aria-label',input.labels[0].textContent.trim());
  const id='field-help-'+(++serial),box=document.createElement('span');
  box.className='field-guide';box.id=id;
  const hint=document.createElement('span');hint.className='field-hint';hint.textContent=t(key,{max:input.maxLength});
  if(input.hasAttribute('data-price'))hint.textContent+=' '+t('Deja el precio vacío para conservar el actual.');
  if(['photos','photoCam'].includes(input.id))hint.textContent+=' '+t('Elige hasta 10 fotos en total. Se muestran en el orden en que las agregas.');
  if(input.type==='file'&&input.name==='photo'&&input.closest('#new-dish'))hint.textContent+=' '+t('Foto opcional. Puedes agregar una imagen distinta para cada tipo de plato.');
  box.append(hint);
  let counter;
  if(input.maxLength>0&&input.type!=='search'){counter=document.createElement('span');counter.className='field-count';box.append(counter)}
  const error=document.createElement('span');error.className='field-error';error.setAttribute('aria-live','polite');box.append(error);
  // Upload labels overlay a transparent file input; keep guidance outside their click target.
  const anchor=input.closest('.upload')||input;anchor.insertAdjacentElement('afterend',box);
  input.setAttribute('aria-describedby',[input.getAttribute('aria-describedby')?.replace('new-cash-price-hint','').trim(),id].filter(Boolean).join(' '));
  metadata.set(input,{counter,error,touched:false});refresh(input);
 }
 if(bound.has(root))return;bound.add(root);
 root.addEventListener('input',event=>refresh(event.target,true));
 root.addEventListener('change',event=>refresh(event.target,true));
 root.addEventListener('focusout',event=>refresh(event.target,true));
 root.addEventListener('invalid',event=>refresh(event.target,true),true);
}
export function validateFields(root){
 let first;
 for(const input of root.querySelectorAll(watched))if(!refresh(input,true)&&!first)first=input;
 if(first){first.focus();first.scrollIntoView({block:'center',behavior:'smooth'});return false}
 return true;
}
export function captureDishDraft(root,previous){
 const form=root.querySelector('#new-dish');if(!form)return previous;
 return {open:form.closest('details').open,values:Object.fromEntries([...form.elements].filter(el=>el.name).map(el=>[el.name,el.type==='file'?el.files:el.value]))};
}
export function restoreDishDraft(root,draft){
 const form=root.querySelector('#new-dish');if(!form||!draft)return;
 form.closest('details').open=draft.open;
 for(const [name,value] of Object.entries(draft.values)){
  const input=form.elements.namedItem(name);if(!input)continue;
  if(input.type==='file')input.files=value;else input.value=value;
 }
}
