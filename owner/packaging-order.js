import {qrcode} from './qr-generator.js?v=1';

const assets = '../assets/packaging/';
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
const money = cents => usd.format(cents/100);

function qrImage(address) {
  const url = new URL(address);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Escribe un enlace que empiece con https:// o http://.');
  if (url.href.length > 300) throw new Error('Usa un enlace más corto para el QR.');
  const code = qrcode(0, 'M');
  code.addData(url.href);
  code.make();
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.createSvgTag(3,12));
}

export async function mountPackagingOrder(root, {brand,logo,menuUrl}, escape) {
  try {
    const response = await fetch('./packaging-catalog.json?v=1',{cache:'no-store'});
    if (!response.ok) throw Error();
    const {products,finishes} = await response.json();
    if (!root.isConnected) return;
    root.innerHTML = `
      <h2 id="packaging-order-title">Pide tu vajilla</h2>
      <p>Escoge el producto, el color y lo que quieres imprimir.</p>
      <form id="packaging-order-form">
        <fieldset><legend>Producto</legend><div class="ware-products">
          ${products.map((item,i)=>`<label><input type="radio" name="product" value="${escape(item.id)}" ${i===0?'checked':''}>
            <img src="${assets+escape(item.photo)}" alt="" loading="lazy"><strong>${escape(item.name)}</strong>
            <small>Desde ${money(item.minimum*item.unitCents)} por ${item.minimum} piezas</small></label>`).join('')}
        </div></fieldset>
        <fieldset><legend>Color</legend><div class="ware-colors">
          ${finishes.map((item,i)=>`<label><input type="radio" name="finish" value="${escape(item.id)}" ${i===0?'checked':''}>
            <span class="ware-swatch" style="--swatch:${escape(item.color)}"></span>${escape(item.name)}</label>`).join('')}
        </div></fieldset>
        <div class="ware-config">
          <div class="ware-preview">
            <div class="ware-toggle" aria-label="Vista previa"><button type="button" data-design="brand" aria-pressed="true">Anuncio</button><button type="button" data-design="qr" aria-pressed="false">QR</button></div>
            <div class="ware-scene">
              <div class="ware-product" data-finish="white"><img alt=""></div>
              <div class="ware-print">
                <div class="ware-brand"><img alt=""><strong></strong><span></span><small></small></div>
                <div class="ware-qr" hidden><img alt="Código QR personalizado"><span></span></div>
              </div>
            </div>
            <small>Vista previa del impreso</small>
          </div>
          <div class="ware-fields">
            <label>Nombre de tu negocio<input name="business" value="${escape(brand)}" maxlength="55" required></label>
            <label>Tipo de comida<input name="cuisine" list="ware-cuisines" value="Mexican Food" maxlength="45" required></label>
            <datalist id="ware-cuisines"><option value="Mexican Food"><option value="Comida mexicana"><option value="Comida salvadoreña"><option value="Mariscos"><option value="Comida casera"></datalist>
            <label>Texto del anuncio<input name="ad" value="¿Se te antojaron más tacos?" maxlength="65"></label>
            <label>Logo<select name="logo"><option value="current">Usar el logo de mi menú</option><option value="upload">Subir otro logo</option><option value="none">Solo texto</option></select></label>
            <label class="ware-logo-field" hidden>Archivo del logo<input type="file" name="logoFile" accept="image/png,image/jpeg,image/webp" disabled></label>
            <label>Código QR<select name="qr"><option value="menu">Mi menú</option><option value="custom">Otro enlace</option><option value="none">Sin QR</option></select></label>
            <label class="ware-url-field" hidden>Enlace para el QR<input type="url" name="qrUrl" placeholder="https://" disabled></label>
            <label>Cantidad de piezas<input type="number" name="quantity" inputmode="numeric" step="1" required></label>
          </div>
        </div>
        <details class="ware-references"><summary>Ver los ejemplos de color</summary><div>
          ${finishes.filter(item=>item.photo).map(item=>`<figure><img src="${assets+escape(item.photo)}" alt="" loading="lazy"><figcaption>${escape(item.name)}</figcaption></figure>`).join('')}
        </div></details>
        <div class="ware-quote">
          <div><small>Estimado en USD</small><output name="estimate"></output><small class="ware-minimum"></small></div>
          <button class="primary" type="submit">Preparar pedido</button>
        </div>
        <p class="ware-footnote">Precios de referencia. Envío y precio final por confirmar.</p>
        <section class="ware-result" aria-live="polite" hidden>
          <h3 tabindex="-1">Pedido preparado</h3><p></p>
          <small>Borrador de pedido. Aún no se ha enviado.</small>
        </section>
      </form>`;
    const form=root.querySelector('form');
    const control=name=>form.elements.namedItem(name);
    const find=selector=>form.querySelector(selector);
    const product=()=>products.find(item=>item.id===control('product').value);
    const finish=()=>finishes.find(item=>item.id===control('finish').value);
    const validQuantity=()=>Number.isSafeInteger(control('quantity').valueAsNumber) &&
      control('quantity').valueAsNumber>=product().minimum &&
      control('quantity').valueAsNumber<=Math.floor(Number.MAX_SAFE_INTEGER/(product().unitCents+finish().extraCents));
    const price=()=>control('quantity').valueAsNumber*(product().unitCents+finish().extraCents);
    const result=find('.ware-result');
    let side='brand';
    let logoUpload='';
    let shownQrAddress='';
    let shownQrImage='';

    function update() {
      const item=product();
      const color=finish();
      const image=find('.ware-product img');
      const photo=assets+item.photo;
      if(image.getAttribute('src')!==photo)image.src=photo;
      find('.ware-product').dataset.finish=color.id;
      find('.ware-scene').dataset.product=item.id;
      control('quantity').min=item.minimum;
      control('estimate').value=validQuantity()?money(price()):'—';
      find('.ware-minimum').textContent=`Mínimo ${item.minimum} piezas`;
      const mode=control('logo').value;
      control('logoFile').disabled=mode!=='upload';
      control('logoFile').required=mode==='upload';
      find('.ware-logo-field').hidden=mode!=='upload';
      const logoSrc=mode==='current'?logo:mode==='upload'?logoUpload:'';
      const mark=find('.ware-brand img');
      mark.hidden=!logoSrc;
      if(logoSrc&&mark.getAttribute('src')!==logoSrc)mark.src=logoSrc;
      find('.ware-brand strong').textContent=control('business').value;
      find('.ware-brand span').textContent=control('cuisine').value;
      find('.ware-brand small').textContent=control('ad').value;
      const qr=control('qr').value;
      const urlInput=control('qrUrl');
      urlInput.disabled=qr!=='custom';
      urlInput.required=qr==='custom';
      find('.ware-url-field').hidden=qr!=='custom';
      const address=qr==='menu'?menuUrl:qr==='custom'?urlInput.value:'';
      urlInput.setCustomValidity('');
      if(address!==shownQrAddress){
        shownQrAddress=address;
        try{shownQrImage=address?qrImage(address):''}
        catch{shownQrImage=''}
      }
      if(qr==='custom'&&address&&!shownQrImage)urlInput.setCustomValidity('Escribe un enlace web válido de hasta 300 caracteres.');
      const qrPreview=find('.ware-qr img');
      qrPreview.hidden=!shownQrImage;
      if(shownQrImage&&qrPreview.getAttribute('src')!==shownQrImage)qrPreview.src=shownQrImage;
      find('.ware-qr span').textContent=qr==='none'?'Sin QR':shownQrImage?'':'Escribe el enlace para ver el QR.';
      find('.ware-brand').hidden=side!=='brand';
      find('.ware-qr').hidden=side!=='qr';
      for(const button of form.querySelectorAll('[data-design]'))button.setAttribute('aria-pressed',String(button.dataset.design===side));
    }

    control('quantity').value=product().minimum;
    form.addEventListener('input',event=>{
      if(event.target.name==='product'&&control('quantity').valueAsNumber<product().minimum)control('quantity').value=product().minimum;
      if(['qr','qrUrl'].includes(event.target.name))side='qr';
      if(['business','cuisine','ad','logo'].includes(event.target.name))side='brand';
      result.hidden=true;
      update();
    });
    control('logoFile').addEventListener('change',event=>{
      event.stopPropagation();
      const file=event.target.files[0];
      logoUpload='';
      event.target.setCustomValidity('');
      if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5_000_000)){
        event.target.setCustomValidity('Elige una imagen JPG, PNG o WebP de hasta 5 MB.');
        event.target.reportValidity();
      }else if(file){
        const reader=new FileReader();
        reader.onload=()=>{
          if(event.target.files[0]!==file)return;
          logoUpload=String(reader.result);
          side='brand';
          update();
        };
        reader.readAsDataURL(file);
      }
      update();
    });
    form.addEventListener('click',event=>{
      const button=event.target.closest('[data-design]');
      if(button){side=button.dataset.design;update()}
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      event.stopPropagation();
      if(!validQuantity())return;
      const qr=control('qr').value;
      const selectedLogo=control('logo').value;
      const parts=[
        `${control('quantity').valueAsNumber} piezas de ${product().name.toLowerCase()}`,
        finish().name,
        control('business').value.trim(),
        control('cuisine').value.trim(),
        selectedLogo==='upload'?control('logoFile').files[0]?.name:selectedLogo==='current'?'Logo del menú':'Solo texto',
        control('ad').value.trim(),
        qr==='menu'?'QR al menú':qr==='custom'?`QR a ${control('qrUrl').value}`:'Sin QR',
        money(price())+' USD estimados',
      ];
      result.querySelector('p').textContent=parts.filter(Boolean).join(' · ');
      result.hidden=false;
      result.querySelector('h3').focus();
    });
    update();
  }catch{
    if(root.isConnected)root.textContent='No pudimos abrir las opciones de vajilla. Recarga para intentarlo de nuevo.';
  }
}
