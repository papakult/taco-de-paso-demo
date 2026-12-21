import {qrcode} from './qr-generator.js?v=1';
import {language,selectLanguage,t} from './i18n.js?v=20';
import {packagingView} from './packaging.js?v=garage16';
import {mountPackagingOrder} from './packaging-order.js?v=garage16';

const root = document.getElementById('main');
const menuUrl = new URL('../#menu-items', location.href);
const picker = document.getElementById('language');
const draft = {};
const requested = new URLSearchParams(location.search).get('lang');
if(['es','en','ru'].includes(requested))selectLanguage(requested);
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
}[character]));

async function openPackaging() {
  const id=new URL(location.href).searchParams.get('listing');
  if(id!==null){
    if(!/^[a-f0-9-]{36}$/.test(id))throw Error();
    const res=await fetch(ownerURL+'/api/menu?listing='+encodeURIComponent(id),{credentials:'same-origin',cache:'no-store'});
    if(!res.ok)throw Error();
    const data=await res.json();
    if(data.listing!==id)throw Error();
    menuUrl.searchParams.set('listing',id);
    const code=qrcode(0,'M');code.addData(menuUrl.href);code.make();
    const brand=document.querySelector('.brand');brand.textContent=data.name;brand.href=menuUrl.href;
    return {brand:data.name,logo:data.truck?.logo||data.logo||'',cuisine:data.point?.cuisine||'',menuUrl:menuUrl.href,menuQr:code.createDataURL(6,20),draft};
  }
  const [catalog, published] = await Promise.all([
    fetch('../sample.json?v=19').then(response => {
      if (!response.ok) throw new Error('No pudimos abrir el catálogo.');
      return response.json();
    }),
    fetch(ownerURL + '/api/menu', {credentials:'same-origin', signal:AbortSignal.timeout(2500)})
      .then(response => response.ok ? response.json() : null).catch(() => null),
  ]);
  const logo = published?.logo ?? catalog.logo;
  return {brand:catalog.name, logo:logo ? new URL(logo, menuUrl).href : '', menuUrl:menuUrl.href, draft};
}
function updateHeader() {
  picker.value=language();
  picker.setAttribute('aria-label',t('Idioma'));
  document.documentElement.lang=language()==='es'?'es-US':language();
  document.title=t('Platos con tu marca')+' · El Jefe Tacos';
}
const settings=openPackaging();
let renderRequest=0;
async function render() {
  const request=++renderRequest;
  updateHeader();
  const status=await settings;
  if(request!==renderRequest)return;
  document.title=t('Platos con tu marca')+' · '+status.brand;
  root.innerHTML = packagingView(status,escape);
  await mountPackagingOrder(root.querySelector('#packaging-order'),status,escape);
  if (request===renderRequest&&location.hash === '#packaging-order') document.getElementById('packaging-order').scrollIntoView();
}
const show=()=>render().catch(()=>{root.textContent=t('No pudimos abrir el catálogo.');});
picker.addEventListener('change',()=>{selectLanguage(picker.value);show();});
show();
