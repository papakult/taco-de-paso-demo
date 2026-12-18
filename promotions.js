'use strict';

// Source notes for the six illustrations and the short menu facts:
// https://crops.extension.iastate.edu/encyclopedia/corn-yield-estimates
// https://ask.ifas.ufl.edu/publication/MG213
// https://ucanr.edu/sites/default/files/2026-04/Peppers%202026.04.pdf
// https://extension.illinois.edu/herbs/cilantro
// https://www.arboretum.purdue.edu/explorer/definitions/fruit/
// https://extension.illinois.edu/blogs/simply-nutritious-quick-and-delicious/2024-03-01-citrus-zest-packs-bright-powerful-punch
function mountPromotions(slot, listing) {
  if (!slot || !listing) return;
  const t = pickupText;
  const facts = [
    ['corn', t('Las mazorcas suelen tener un número par de filas de granos.', 'Most ears of corn have an even number of rows.', 'У кукурузы обычно четное число рядов зерен.')],
    ['avocado', t('El aguacate madura después de cosecharlo.', 'Avocados ripen after they leave the tree.', 'Авокадо дозревает уже после сбора.')],
    ['pepper', t('El chipotle es un jalapeño seco y ahumado.', 'A chipotle is a smoked, dried jalapeño.', 'Чипотле делают из халапеньо. Его коптят и сушат.')],
    ['herb', t('El cilantro y el coriandro son la misma planta.', 'Cilantro and coriander come from one plant.', 'Семена кинзы мы знаем как кориандр.')],
    ['tomato', t('Para la botánica, los tomates y pepinos son frutos.', 'Botanists count tomatoes and cucumbers as fruits.', 'Ботаники считают и помидор, и огурец плодами.')],
    ['lime', t('La parte blanca de la cáscara del limón puede amargar.', 'The white part of a lime peel can taste bitter.', 'Белый слой под цедрой лайма может горчить.')]
  ];
  const url = ownerURL + '/api/promotions';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new Map();
  let active, shown = false, rotation, timer, recheck, controller;
  let paused = motion.matches;

  function report(type) {
    if (!active || !crypto.randomUUID) return;
    let delivery = events.get(active.key);
    if (!delivery) {
      delivery = { id: crypto.randomUUID() };
      events.set(active.key, delivery);
    }
    if (delivery[type]) return;
    delivery[type] = true;
    const body = JSON.stringify({ listing, key: active.key, type, eventId: delivery.id });
    // No persistent visitor identifier. Keep the link functional even if metrics fail.
    fetch(url + '/event', { method:'POST', credentials:'omit', referrerPolicy:'strict-origin',
      body, keepalive:true }).catch(() => {});
  }

  function schedule() {
    clearTimeout(timer);
    clearInterval(rotation);
    if (!active || !shown || document.hidden || document.querySelector('dialog[open]')) return;
    if (!events.get(active.key)?.view) timer = setTimeout(() => report('view'), 1000);
    if (!paused && active.lines.length > 1) rotation = setInterval(() => advance(), 6500);
  }

  function advance() {
    const { lines, index } = active;
    lines[index].hidden = true;
    active.index = (index + 1) % lines.length;
    lines[active.index].hidden = false;
  }

  function syncPause() {
    const button = active?.pause;
    if (!button) return;
    button.setAttribute('aria-label', paused
      ? t('Reanudar rotación', 'Resume rotation', 'Продолжить смену фраз')
      : t('Pausar rotación', 'Pause rotation', 'Приостановить смену фраз'));
    button.dataset.paused = String(paused);
    schedule();
  }

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = 'fts-promo-' + cls;
    if (text) el.textContent = text;
    return el;
  }

  function render(data) {
    const { mode, key, campaign: ad } = data;
    if (mode === 'off') {
      slot.hidden = true;
      slot.replaceChildren();
      active = null;
      schedule();
      return;
    }
    if (active?.key === key) return;
    const paid = mode === 'ad';
    if (paid && (!ad?.lines?.length || !/^https:\/\//i.test(ad.url))) throw Error('Invalid promotion');
    if (!paid && mode !== 'facts') throw Error('Unknown promotion');
    const label = paid ? t('Patrocinado','Sponsored','Реклама') : t('¿Sabías que?', 'Food fact', 'Факт о еде');
    const badge = element('span', 'label', label);
    const panel = element(paid ? 'a' : 'button', 'main');
    const list = element('span', 'deck');
    if (paid) {
      panel.href = ad.url;
      panel.target = '_blank';
      panel.rel = 'sponsored noopener noreferrer';
      panel.onclick = panel.onauxclick = e => {
        if (e.isTrusted && e.button <= 1) {
          report('view');
          report('click');
        }
      };
    } else {
      panel.type = 'button';
      panel.append(element('span','hint',t('Otro dato', 'Next fact', 'Следующий факт')));
      panel.onclick = () => { advance(); schedule(); };
    }
    const items = paid ? ad.lines.map(line => ['', line]) : facts;
    const lines = items.map(([picture, copy]) => {
      const row = element('span','row');
      const art = element('span','art');
      if (paid) {
        art.textContent = ad.brand;
        if (ad.logo && /^data:image\/(?:png|jpeg|webp);base64,/.test(ad.logo)) {
          const image = new Image();
          image.alt = ad.brand;
          image.onerror = () => { art.textContent = ad.brand; };
          image.src = ad.logo;
          art.replaceChildren(image);
        }
      } else {
        const image = new Image();
        image.alt = '';
        image.src = './assets/facts/' + picture + '.svg?v=fts81';
        art.append(image);
      }
      const message = element('span','copy',copy);
      if (paid) message.append(element('span', 'learn', t('Más info', 'Learn more', 'Подробнее')));
      row.append(art, message);
      list.append(row);
      return row;
    });
    const pause = element('button','pause');
    pause.type = 'button';
    pause.onclick = () => { paused = !paused; syncPause(); };
    pause.hidden = lines.length < 2;
    panel.append(list);
    slot.dataset.mode = mode;
    const index = 0;
    lines.forEach((row,i) => { row.hidden = i !== index; });
    slot.replaceChildren(badge, panel, pause);
    slot.hidden = false;
    active = { key, index, lines, pause };
    syncPause();
  }

  // Recheck the schedule when a tab comes back. Never leave a stale sponsor on screen offline.
  async function refresh() {
    clearTimeout(recheck);
    controller?.abort();
    if (document.hidden || !slot.isConnected) return;
    const request = controller = new AbortController();
    const timeout = setTimeout(() => request.abort(), 8000);
    let next = 30000;
    try {
      const res = await fetch(url + '?listing=' + encodeURIComponent(listing), {
        credentials:'omit', cache:'no-store', signal:request.signal
      });
      if (!res.ok) throw Error('Unavailable');
      const data = await res.json();
      if (controller !== request) return;
      render(data);
      next = Math.max(1000, Math.min(Number(data.refreshAfterMs) || 60000, 60000));
    } catch {
      if (controller === request) render({mode:'off'});
    } finally {
      clearTimeout(timeout);
      if (controller === request && !document.hidden) recheck = setTimeout(refresh, next);
    }
  }

  new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting && entry.intersectionRatio >= .5;
    schedule();
  }, {threshold:[.5]}).observe(slot);
  const dialogs = new MutationObserver(schedule);
  dialogs.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  motion.addEventListener('change', () => { paused = motion.matches; syncPause(); });
  document.addEventListener('visibilitychange', () => { schedule(); refresh(); });
  window.addEventListener('online', refresh);
  refresh();
}
