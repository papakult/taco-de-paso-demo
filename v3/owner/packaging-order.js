import {mountFieldHelp} from './form-help.js?v=1';
import {t} from './i18n.js?v=20';
import {qrcode} from './qr-generator.js?v=1';
import {downloadPackagingArtwork} from './packaging-export.js?v=1';

const assets = '../assets/packaging/';
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
const money = cents => usd.format(cents/100);

function buildQr(address) {
  const url = new URL(address);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Escribe un enlace que empiece con https:// o http://.');
  if (url.href.length > 300) throw new Error('Usa un enlace más corto para el QR.');
  const code = qrcode(0, 'M');
  code.addData(url.href);
  code.make();
  return {code, image:'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.createSvgTag(3,12))};
}

export async function mountPackagingOrder(root, {brand,logo,menuUrl,draft,cuisine='Mexican Food'}, escape) {
  try {
    const defaults = {business:brand, cuisine, ad:({en:'Order again',ru:'Заказать ещё',es:'Pide otra vez'})[document.documentElement.lang.slice(0,2)]||'Pide otra vez'};
    const textField = (name, label, limit) => `<label>${t(label)}
      <input name="${name}" value="${escape(defaults[name])}" maxlength="${limit}" aria-describedby="ware-help-${name}"${name==='cuisine'?' list="ware-cuisines"':''}>
      <small class="ware-hint" id="ware-help-${name}">${escape(t('Ejemplo: {value}',{value:defaults[name]}))}</small>
    </label>`;
    const response = await fetch('./packaging-catalog.json?v=1',{cache:'no-store'});
    if (!response.ok) throw Error();
    const {products,finishes} = await response.json();
    if (!root.isConnected) return;
    root.innerHTML = `
      <h2 id="packaging-order-title">${t("Diseña tu vajilla")}</h2>
      <p>${t("Escoge el producto, el color y lo que quieres imprimir.")}</p>
      <form id="packaging-order-form">
        <fieldset><legend>${t("Producto")}</legend><div class="ware-products">
          ${products.map((item,i)=>`<label><input type="radio" name="product" value="${escape(item.id)}" ${i===0?'checked':''}>
            <img src="${assets+escape(item.photo)}" alt="" loading="lazy"><strong>${escape(t(item.name))}</strong>
            <small>${t('Desde {price} por {count} piezas',{price:money(item.minimum*item.unitCents),count:item.minimum})}</small></label>`).join('')}
        </div></fieldset>
        <fieldset><legend>${t("Color")}</legend><div class="ware-colors">
          ${finishes.map((item,i)=>`<label><input type="radio" name="finish" value="${escape(item.id)}" ${i===0?'checked':''}>
            <span class="ware-swatch" style="--swatch:${escape(item.color)}"></span>${escape(t(item.name))}</label>`).join('')}
        </div></fieldset>
        <div class="ware-config">
          <div class="ware-preview">
            <div class="ware-toggle" aria-label="${t("Vista previa")}"><button type="button" data-design="brand" aria-pressed="true">${t("Anuncio")}</button><button type="button" data-design="qr" aria-pressed="false">QR</button></div>
            <div class="ware-scene">
              <div class="ware-product" data-finish="white"><img alt=""></div>
              <div class="ware-print">
                <div class="ware-brand"><img alt=""><strong></strong><span></span><small></small></div>
                <div class="ware-qr" hidden><img alt="${t("Código QR personalizado")}"><span></span></div>
              </div>
            </div>
            <small>${t("Vista previa del impreso")}</small>
          </div>
          <div class="ware-fields">
            ${textField('business','Nombre de tu negocio',55)}
            ${textField('cuisine','Tipo de comida',45)}
            <datalist id="ware-cuisines"><option value="Mexican Food"><option value="${t("Comida mexicana")}"><option value="${t("Comida salvadoreña")}"><option value="${t("Mariscos")}"><option value="${t("Comida casera")}"></datalist>
            ${textField('ad','Texto del anuncio',65)}
            <label>${t("Logo")}<select name="logo"><option value="current">${t("Usar el logo de mi menú")}</option><option value="upload">${t("Subir otro logo")}</option><option value="none">${t("Solo texto")}</option></select></label>
            <label class="ware-logo-field" hidden>${t("Archivo del logo")}<input type="file" name="logoFile" accept="image/png,image/jpeg,image/webp" disabled></label>
            <label>${t("Código QR")}<select name="qr"><option value="menu">${t("Mi menú")}</option><option value="custom">${t("Otro enlace")}</option><option value="none">${t("Sin QR")}</option></select></label>
            <label class="ware-url-field" hidden>${t("Enlace para el QR")}<input type="url" name="qrUrl" maxlength="300" placeholder="https://" disabled></label>
            <label>${t("Cantidad de piezas")}<input type="number" name="quantity" inputmode="numeric" step="1" required></label>
          </div>
        </div>
        <section class="ware-downloads" aria-labelledby="ware-download-title">
          <h3 id="ware-download-title">${t("Descarga para imprimir")}</h3>
          <p>${t("Usa los archivos PNG en la imprenta que prefieras. Si dejas un campo vacío, usamos el texto de ejemplo.")}</p>
          <div>
            <button type="button" data-download="brand">${t("Descargar anuncio")}</button>
            <button type="button" data-download="qr">${t("Descargar QR")}</button>
          </div>
          <p class="ware-download-status" role="status"></p>
        </section>
        <details class="ware-references"><summary>${t("Ver los ejemplos de color")}</summary><div>
          ${finishes.filter(item=>item.photo).map(item=>`<figure><img src="${assets+escape(item.photo)}" alt="" loading="lazy"><figcaption>${escape(t(item.name))}</figcaption></figure>`).join('')}
        </div></details>
        <div class="ware-quote">
          <div><small>${t("Estimado en USD")}</small><output name="estimate"></output><small class="ware-minimum"></small></div>
          <button class="primary" type="submit">${t("Preparar pedido")}</button>
        </div>
        <p class="ware-footnote">${t("Precios de referencia. Envío y precio final por confirmar.")}</p>
        <section class="ware-result" aria-live="polite" hidden>
          <h3 tabindex="-1">${t("Pedido preparado")}</h3><p></p>
          <small>${t("Borrador de pedido. Aún no se ha enviado.")}</small>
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
    let side=draft.side||'brand';
    let shownQrAddress='';
    let shownQr=null;
    const labelValue=name=>control(name).value.trim()||defaults[name];
    const logoSource=()=>({current:logo,upload:draft.logoUpload})[control('logo').value]||'';
    const downloadState=find('.ware-download-status');
    const fieldNames=['product','finish','business','cuisine','ad','logo','qr','qrUrl','quantity'];

    for(const name of fieldNames){
      if(Object.hasOwn(draft,name))control(name).value=draft[name];
    }
    if(!Object.hasOwn(draft,'quantity'))control('quantity').value=product().minimum;
    const remember=()=>{
      for(const name of fieldNames)draft[name]=control(name).value;
      draft.side=side;
    };
    const references=find('.ware-references');
    references.open=Boolean(draft.referencesOpen);
    references.addEventListener('toggle',()=>{draft.referencesOpen=references.open;});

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
      find('.ware-minimum').textContent=t('Mínimo {count} piezas',{count:item.minimum});
      const mode=control('logo').value;
      control('logoFile').disabled=mode!=='upload';
      control('logoFile').required=mode==='upload'&&!draft.logoUpload;
      find('.ware-logo-field').hidden=mode!=='upload';
      const logoSrc=logoSource();
      const mark=find('.ware-brand img');
      mark.hidden=!logoSrc;
      if(logoSrc&&mark.getAttribute('src')!==logoSrc)mark.src=logoSrc;
      find('.ware-brand strong').textContent=labelValue('business');
      find('.ware-brand span').textContent=labelValue('cuisine');
      find('.ware-brand small').textContent=labelValue('ad');
      const qr=control('qr').value;
      const urlInput=control('qrUrl');
      urlInput.disabled=qr!=='custom';
      urlInput.required=qr==='custom';
      find('.ware-url-field').hidden=qr!=='custom';
      const address=qr==='menu'?menuUrl:qr==='custom'?urlInput.value.trim():'';
      urlInput.setCustomValidity('');
      if(address!==shownQrAddress){
        shownQrAddress=address;
        try{shownQr=address?buildQr(address):null}
        catch{shownQr=null}
      }
      if(qr==='custom'&&address&&!shownQr)urlInput.setCustomValidity(t('Escribe un enlace web válido de hasta 300 caracteres.'));
      const qrPreview=find('.ware-qr img');
      qrPreview.hidden=!shownQr;
      if(shownQr&&qrPreview.getAttribute('src')!==shownQr.image)qrPreview.src=shownQr.image;
      find('.ware-qr span').textContent=qr==='none'?t('Sin QR'):shownQr?'':t('Escribe el enlace para ver el QR.');
      find('[data-download="qr"]').disabled=!shownQr;
      find('.ware-brand').hidden=side!=='brand';
      find('.ware-qr').hidden=side!=='qr';
      for(const button of form.querySelectorAll('[data-design]'))button.setAttribute('aria-pressed',String(button.dataset.design===side));
    }

    form.addEventListener('input',event=>{
      if(event.target.name==='product'&&control('quantity').valueAsNumber<product().minimum)control('quantity').value=product().minimum;
      if(['qr','qrUrl'].includes(event.target.name))side='qr';
      if(['business','cuisine','ad','logo'].includes(event.target.name))side='brand';
      result.hidden=true;
      update();
      remember();
    });
    control('logoFile').addEventListener('change',event=>{
      event.stopPropagation();
      const file=event.target.files[0];
      draft.logoUpload='';
      draft.logoName='';
      event.target.setCustomValidity('');
      if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5_000_000)){
        event.target.setCustomValidity(t('Elige una imagen JPG, PNG o WebP de hasta 5 MB.'));
        event.target.reportValidity();
      }else if(file){
        const reader=new FileReader();
        reader.onload=()=>{
          if(event.target.files[0]!==file)return;
          draft.logoUpload=String(reader.result);
          draft.logoName=file.name;
          draft.side=side='brand';
          if(root.isConnected)update();
        };
        reader.readAsDataURL(file);
      }
      update();
    });
    form.addEventListener('click',async event=>{
      const button=event.target.closest('[data-design]');
      if(button){side=button.dataset.design;update();remember()}
      const download=event.target.closest('[data-download]');
      if(!download || download.disabled)return;
      const selected=download.dataset.download;
      if(selected==='brand' && control('logo').value==='upload' && !draft.logoUpload) {
        downloadState.textContent=t('Sube el archivo de tu logo antes de descargar.');
        return;
      }
      download.disabled=true;
      try{
        await downloadPackagingArtwork(selected, {
          business:labelValue('business'), cuisine:labelValue('cuisine'), ad:labelValue('ad'),
          logoSource:logoSource(), accent:finish().color, qr:shownQr?.code, productId:product().id,
        });
        downloadState.textContent=t('Descarga lista.');
      }catch{
        downloadState.textContent=t('No se pudo descargar. Prueba con otro archivo de logo.');
      }finally{
        download.disabled=selected==='qr'&&!shownQr;
      }
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();
      event.stopPropagation();
      if(!validQuantity())return;
      const qr=control('qr').value;
      const selectedLogo=control('logo').value;
      const parts=[
        t('{count} piezas de {product}',{count:control('quantity').valueAsNumber,product:t(product().name)}),
        t(finish().name),
        labelValue('business'),
        labelValue('cuisine'),
        selectedLogo==='upload'?draft.logoName:selectedLogo==='current'?t('Logo del menú'):t('Solo texto'),
        labelValue('ad'),
        qr==='menu'?t('QR al menú'):qr==='custom'?t('QR a {url}',{url:control('qrUrl').value}):t('Sin QR'),
        t('{price} USD estimados',{price:money(price())}),
      ];
      result.querySelector('p').textContent=parts.filter(Boolean).join(' · ');
      result.hidden=false;
      result.querySelector('h3').focus();
    });
    update();
    mountFieldHelp(root);
  }catch{
    if(root.isConnected)root.textContent=t('No pudimos abrir las opciones de vajilla. Recarga para intentarlo de nuevo.');
  }
}
