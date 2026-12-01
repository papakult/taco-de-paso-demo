import {packagingView} from './packaging.js?v=3';
import {mountPackagingOrder} from './packaging-order.js?v=2';

const root = document.getElementById('main');
const menuUrl = new URL('../#menu-items', location.href);
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
}[character]));

async function openPackaging() {
  const [catalog, published] = await Promise.all([
    fetch('../sample.json?v=19').then(response => {
      if (!response.ok) throw new Error('No pudimos abrir el catálogo.');
      return response.json();
    }),
    fetch(ownerURL + '/api/menu', {credentials:'omit', signal:AbortSignal.timeout(2500)})
      .then(response => response.ok ? response.json() : null).catch(() => null),
  ]);
  const logo = published?.logo ?? catalog.logo;
  const status = {brand:catalog.name, logo:logo ? new URL(logo, menuUrl).href : '', menuUrl:menuUrl.href};
  root.innerHTML = packagingView(status,escape);
  await mountPackagingOrder(root.querySelector('#packaging-order'),status,escape);
  if (location.hash === '#packaging-order') document.getElementById('packaging-order').scrollIntoView();
}
openPackaging().catch(error => {root.textContent = error.message;});
