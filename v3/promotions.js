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
  let deck = [], active, delivery, line = 0, shown = false;
  let rotation, viewTimer, expiry, recheck, controller;
  let paused = motion.matches;

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = 'fts-promo-' + cls;
    if (text) el.textContent = text;
    return el;
  }

  const badge = element('span', 'label');
  const panels = element('div', 'panels');
  const pause = element('button', 'pause');
  pause.type = 'button';
  pause.onclick = () => { paused = !paused; syncPause(); };
  slot.replaceChildren(badge, panels, pause);

  function visible() {
    return active && shown && slot.isConnected && !document.hidden &&
      !document.querySelector('dialog[open]') && active.until > Date.now();
  }

  function report(type) {
    if (!active || !crypto.randomUUID || delivery[type]) return;
    delivery.id ||= crypto.randomUUID();
    delivery[type] = true;
    const body = JSON.stringify({ listing, key: active.key, type, eventId: delivery.id });
    // The receipt belongs to one turn, even when the schedule is refreshed mid-turn.
    fetch(url + '/event', { method:'POST', credentials:'same-origin', referrerPolicy:'strict-origin',
      body, keepalive:true }).catch(() => {});
  }

  function schedule() {
    clearTimeout(viewTimer);
    clearTimeout(rotation);
    if (!visible()) return;
    if (!delivery.view) viewTimer = setTimeout(() => {
      if (visible()) report('view');
    }, 1000);
    if (!paused && !pause.hidden) {
      rotation = setTimeout(() => {
        if (!visible()) return;
        // Hold the original target through a touch, long press or keyboard navigation.
        if (active.paid && active.panel.matches(':active,:focus-visible')) schedule();
        else advance();
      }, active.paid ? (active.lines.length === 1 ? 6000 : 3000) : 6500);
    }
  }

  function syncPause() {
    pause.setAttribute('aria-label', paused
      ? t('Reanudar rotación', 'Resume rotation', 'Продолжить смену фраз')
      : t('Pausar rotación', 'Pause rotation', 'Приостановить смену фраз'));
    pause.dataset.paused = String(paused);
    schedule();
  }

  function show(item) {
    if (active) {
      active.panel.hidden = true;
      if (active.row) active.row.hidden = true;
    }
    if (active?.key !== item.key) delivery = {};
    active = item;
    line = 0;
    active.panel.hidden = false;
    if (active.row) active.row.hidden = false;
    active.lines.forEach((el, i) => { el.hidden = i !== 0; });
    schedule();
  }

  function advance() {
    if (!active) return;
    if (active.until <= Date.now()) return prune();
    const { lines } = active;
    if (line + 1 === lines.length && deck.length > 1) {
      return show(deck[(deck.indexOf(active) + 1) % deck.length]);
    }
    lines[line].hidden = true;
    line = (line + 1) % lines.length;
    lines[line].hidden = false;
    schedule();
  }

  function makePanel(ad) {
    const paid = !!ad;
    const panel = element(paid ? 'a' : 'button', 'main');
    const item = { key: paid ? ad.id : 'facts', paid, ad, panel, lines: [], until: Infinity };
    panel.hidden = true;
    if (paid) {
      const row = item.row = element('span', 'row');
      row.hidden = true;
      // Never change a link's destination in place when the next brand takes over.
      panel.href = ad.url;
      panel.target = '_blank';
      panel.rel = 'sponsored noopener noreferrer';
      panel.onclick = panel.onauxclick = e => {
        if (item !== active || item.until <= Date.now() || !panel.isConnected) {
          e.preventDefault();
          return;
        }
        if (e.isTrusted && e.button <= 1) {
          // A fast click is also a view according to the server's receipt rules.
          report('click');
          delivery.view = true;
        }
      };
      const art = element('span','art',ad.brand);
      if (/^data:image\/(?:png|jpeg|webp);base64,/.test(ad.logo)) {
        const image = new Image();
        image.alt = ad.brand;
        image.onerror = () => { art.textContent = ad.brand; };
        image.src = ad.logo;
        art.replaceChildren(image);
      }
      const copy = element('span', 'copy');
      const phrases = element('span', 'deck');
      item.lines = ad.lines.map(line => element('span', 'phrase', line));
      phrases.append(...item.lines);
      copy.append(phrases, element('span', 'learn', t('Más info', 'Learn more', 'Подробнее')));
      row.append(art, copy);
      panel.append(row);
    } else {
      panel.type = 'button';
      panel.append(element('span','hint',t('Otro dato', 'Next fact', 'Следующий факт')));
      panel.onclick = advance;
      const list = element('span', 'deck');
      item.lines = facts.map(([picture, copy]) => {
        const fact = element('span','row');
        const art = element('span','art');
        const image = new Image();
        image.alt = '';
        image.src = './assets/facts/' + picture + '.svg?v=fts81';
        art.append(image);
        fact.append(art, element('span','copy',copy));
        return fact;
      });
      list.append(...item.lines);
      panel.append(list);
    }
    return item;
  }

  function update(items) {
    clearTimeout(expiry);
    const previous = deck;
    deck = items;
    for (const item of previous) if (!deck.includes(item)) item.panel.remove();
    for (const item of deck) if (!item.panel.parentNode) panels.append(item.panel);
    slot.hidden = !deck.length;
    if (!deck.length) {
      active = null;
      slot.dataset.mode = 'off';
      schedule();
      return;
    }
    const paid = deck[0].paid;
    const mode = paid ? 'ad' : 'facts';
    if (slot.dataset.mode !== mode) {
      badge.textContent = paid ? t('Patrocinado','Sponsored','Реклама') : t('¿Sabías que?', 'Food fact', 'Факт о еде');
      slot.dataset.mode = mode;
    }
    const single = deck.length === 1 && deck[0].lines.length === 1;
    const changed = pause.hidden !== single;
    pause.hidden = single;
    // Keep the current phrase, timer, focus and impression across routine GETs.
    if (!deck.includes(active)) {
      const after = previous.indexOf(active) + 1;
      const edited = deck.find(item => item.key === active?.key);
      show(edited || previous.slice(after).find(item => deck.includes(item)) || deck[0]);
    } else if (changed) schedule();
    const deadline = Math.min(...deck.map(item => item.until));
    if (Number.isFinite(deadline)) expiry = setTimeout(prune, Math.min(2147483647, Math.max(0, deadline - Date.now())));
  }

  function prune() {
    const current = deck.filter(item => item.until > Date.now());
    update(current.length ? current : [makePanel(null)]);
  }

  function render(data, requested) {
    if (data.mode === 'off') return update([]);
    if (data.mode === 'facts') return update([deck.find(item => !item.paid) || makePanel(null)]);
    if (data.mode !== 'ad') throw Error('Unknown promotion');
    const ads = data.campaigns ?? [{...data.campaign, id:data.key}];
    const current = [];
    for (const ad of ads) {
      if (!ad?.id || !ad.lines?.length || !/^https:\/\//i.test(ad.url)) continue;
      // Use relative server time so a visitor's clock or timezone need not match the point.
      const until = ad.expiresInMs == null ? Infinity : requested + ad.expiresInMs;
      if (!(until > Date.now())) continue;
      // Copy, logo and destination may change without resetting the advertiser's totals.
      const prior = deck.find(entry => entry.key === ad.id);
      const old = prior?.ad;
      const unchanged = old && old.brand === ad.brand && old.url === ad.url && old.logo === ad.logo &&
        old.lines.length === ad.lines.length && old.lines.every((text,i) => text === ad.lines[i]);
      const item = unchanged ? prior : makePanel(ad);
      item.until = until;
      current.push(item);
    }
    update(current.length ? current : [deck.find(item => !item.paid) || makePanel(null)]);
  }

  async function refresh() {
    clearTimeout(recheck);
    controller?.abort();
    controller = null;
    if (document.hidden || !slot.isConnected) return;
    const request = controller = new AbortController();
    const timeout = setTimeout(() => request.abort(), 8000);
    const requested = Date.now();
    let next = 30000;
    try {
      const res = await fetch(url + '?listing=' + encodeURIComponent(listing), {
        credentials:'same-origin', cache:'no-store', signal:request.signal
      });
      if (!res.ok) throw Error('Unavailable');
      const data = await res.json();
      if (controller !== request || !slot.isConnected) return;
      render(data, requested);
      next = Math.max(1000, Math.min(Number(data.refreshAfterMs) || 60000, 60000) - (Date.now() - requested));
    } catch {
      if (controller === request && active?.paid) prune();
    } finally {
      clearTimeout(timeout);
      if (controller === request && !document.hidden && slot.isConnected) recheck = setTimeout(refresh, next);
    }
  }

  new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting && entry.intersectionRatio >= .5;
    schedule();
  }, {threshold:[.5]}).observe(slot);
  const dialogs = new MutationObserver(schedule);
  dialogs.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  motion.addEventListener('change', () => { paused = motion.matches; syncPause(); });
  document.addEventListener('visibilitychange', () => {
    if (active?.paid) prune();
    schedule();
    refresh();
  });
  window.addEventListener('online', refresh);
  syncPause();
  refresh();
}
