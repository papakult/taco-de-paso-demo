const size = 2100;
const center = size / 2;

function badge(ctx, accent, top, height) {
  ctx.beginPath();
  ctx.roundRect(365, top, 1370, height, 95);
  ctx.fillStyle = '#fffdf6';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 15;
  ctx.stroke();
}

function text(ctx, value, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.fillText(value, center, y, 1130);
}

function loadLogo(source) {
  const img = new Image();
  const url = new URL(source, location.href);
  if (['http:', 'https:'].includes(url.protocol) && url.origin !== location.origin) img.crossOrigin = 'anonymous';
  img.src = url.href;
  return img.decode().then(() => img);
}

async function drawAd(ctx, {business, cuisine, ad, logoSource, accent}) {
  const logo = logoSource ? await loadLogo(logoSource) : null;
  badge(ctx, accent, 478, 1144);
  if (logo) {
    const scale = Math.min(350 / logo.naturalWidth, 320 / logo.naturalHeight);
    const width = logo.naturalWidth * scale;
    const height = logo.naturalHeight * scale;
    ctx.drawImage(logo, center - width / 2, 755 - height / 2, width, height);
  }
  text(ctx, business, logo ? 1050 : 888, '700 118px Georgia, serif', '#203e31');
  text(ctx, cuisine, logo ? 1190 : 1055, '600 72px system-ui, sans-serif', '#365143');
  text(ctx, ad, logo ? 1385 : 1300, '600 66px system-ui, sans-serif', '#26382d');
}

function drawQr(ctx, code, accent) {
  badge(ctx, accent, 400, 1300);
  const count = code.getModuleCount();
  const cell = Math.floor(1010 / (count + 8));
  const x = Math.floor((size - cell * count) / 2);
  const y = Math.floor(1000 - cell * count / 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 4 * cell, y - 4 * cell, (count + 8) * cell, (count + 8) * cell);
  ctx.fillStyle = '#000';
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (code.isDark(row, col)) ctx.fillRect(x + col * cell, y + row * cell, cell, cell);
    }
  }
  text(ctx, 'Escanea el QR', 1510, '700 74px system-ui, sans-serif', '#203e31');
}

export async function downloadPackagingArtwork(side, settings) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (side === 'qr') drawQr(ctx, settings.qr, settings.accent);
  else await drawAd(ctx, settings);
  const file = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!file) throw new Error('PNG export failed');
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${settings.productId}-${side === 'qr' ? 'qr' : 'anuncio'}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
