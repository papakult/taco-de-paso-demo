import {t} from './i18n.js?v=6';

const base = '../assets/packaging/';
const menuQr = '../qr.svg?v=14';
const frames = [
  ['the-plate', 'Terminó sus tacos. El plato quedó en el carro.'],
  ['the-memory', 'Va a tirar el plato y se acuerda del sabor.'],
  ['the-scan', 'Escanea el QR del plato con su cel.'],
  ['the-order', 'Abre tu menú y vuelve a pedir.'],
];

export function packagingTeaser(step) {
  return `<aside class="packaging-teaser" aria-labelledby="packaging-teaser-title">
    <img src="${base}the-memory.webp" alt="" width="660" height="440">
    <div>
      <h2 id="packaging-teaser-title">${t('Platos con tu marca')}</h2>
      <p>${t('El sabor les queda en la memoria. Tu QR los lleva al menú.')}</p>
      <button type="button" data-step="${step}">${t('Ver el cómic')}</button>
    </div>
  </aside>`;
}

export function packagingView({brand, logo, menuUrl}, escape) {
  return `<section class="packaging-view" aria-labelledby="packaging-title">
    <h1 id="packaging-title" tabindex="-1">${t('Platos con tu marca')}</h1>
    <p class="packaging-intro">${t('Una forma de que quien te compra por primera vez recuerde tu nombre y encuentre tu menú.')}</p>
    <ol class="packaging-comic" role="list">
      ${frames.map(([asset, caption]) => `<li><figure>
        <div class="packaging-comic-image">
          <img class="packaging-frame" src="${base}${asset}.webp" width="660" height="440" alt="" loading="lazy">
          ${asset==='the-scan' ? `<img class="packaging-scan-code" src="${menuQr}" alt="" loading="lazy">` : ''}
        </div>
        <figcaption>${t(caption)}</figcaption>
      </figure></li>`).join('')}
    </ol>
    <section class="packaging-sample" aria-labelledby="packaging-sample-title">
      <div class="packaging-plate">
        <div class="packaging-print">
          ${logo ? `<img class="packaging-logo" src="${escape(logo)}" alt="">` : ''}
          <strong>${escape(brand)}</strong>
          <span lang="en">Mexican Food</span>
          <img class="packaging-qr" src="${menuQr}" width="92" height="92" alt="${t('Código QR del menú público')}">
        </div>
      </div>
      <div class="packaging-sample-copy">
        <h2 id="packaging-sample-title">${t('Así se vería tu plato')}</h2>
        <p>${t('Plato blanco, tu nombre bien visible y un QR que abre el menú de tu punto.')}</p>
        <a class="btn" href="${escape(menuUrl)}" target="_blank" rel="noopener">${t('Abrir el menú del QR')}</a>
      </div>
    </section>
  </section>`;
}
