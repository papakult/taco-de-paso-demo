// The hosted chat is also displayed inside the menu frame. Intercept only
// these two actions, keeping the application's session, drafts and transport.
(() => {
  'use strict';
  const guest = location.origin === 'https://papakult.github.io' &&
    /^\/taco-de-paso-demo\/v3\/messenger\/(?:index\.html)?$/.test(location.pathname);
  const owner = location.origin === 'https://fts-compact-v3.trenershelest.workers.dev' &&
    location.pathname === '/messenger.html';
  if ((!guest && !owner) || window.ftsChatActions31) return;
  window.ftsChatActions31 = true;
  // WKUserScript can run before the deferred chat bundle. Resolve its
  // bindings only when an actual action occurs.
  const ready = () => typeof api === 'function' && typeof render === 'function' &&
    typeof persistDrafts === 'function' && typeof roomVersion === 'number' &&
    typeof user === 'object' && user?.id;
  function consume(e) { e.preventDefault(); e.stopImmediatePropagation(); }

  document.addEventListener('click', async event => {
    const button = event.target.closest?.('#messenger button[data-tab],#messenger .thread-top button[data-action="back"]');
    if (!button || !ready() || !active || event.defaultPrevented) return;
    consume(event);
    const id = user.id, identity = token, version = ++roomVersion;
    const current = () => version === roomVersion && user?.id === id && token === identity;
    const next = button.dataset.tab || tab;
    const previousRoom = active.id;
    roomLoading = false;
    try {
      // Keep the thread and the destination of every keystroke intact until
      // the new screen is ready. A later navigation cancels this one.
      const list = await api('/rooms');
      if (!current()) return;
      let history, summary;
      if (['visits','badges'].includes(next)) {
        history = await api('/visits');
        if (!current()) return;
        if (!Array.isArray(history?.visits) || !history.stats || typeof history.stats !== 'object') throw Error('unavailable');
        if (user.owner) {
          summary = await api('/summary?year='+(annual?.year || new Date().getFullYear()));
          if (!current()) return;
          if (!Number.isInteger(summary?.year)) throw Error('unavailable');
        }
      }
      if (!Array.isArray(list?.rooms) || active?.id !== previousRoom) throw Error('unavailable');
      const previousRooms = rooms;
      const previousHistory = history && {visits,stats,annual};
      rooms = list.rooms;
      if (history) { visits = history.visits; stats = history.stats; }
      if (summary) annual = summary;
      // A partial response from the optional community feed must not
      // disable an otherwise valid inbox.
      if (typeof communityLinks === 'function' && !communityCounts) communityCounts = {};
      const previous = active, previousTab = tab;
      active = null;
      tab = next;
      try { render(); }
      catch (error) {
        rooms = previousRooms;
        if (previousHistory) {
          visits = previousHistory.visits;
          stats = previousHistory.stats;
          annual = previousHistory.annual;
        }
        active = previous;
        tab = previousTab;
        throw error;
      }
    } catch (error) {
      if (current()) notice(error.message);
    }
  },true);

  document.addEventListener('submit',async event => {
    const form = event.target;
    if (!form.matches?.('#messenger form') || !ready() || event.defaultPrevented) return;
    // Never submit an orphaned form to the messages endpoint.
    if (form.id === 'compose' && (!active?.id || roomLoading)) {
      consume(event); notice('unavailable'); return;
    }
    const id = form.dataset.review;
    if (!id) return;
    consume(event);
    if (busy) return;
    const who = user.id, identity = token, version = roomVersion;
    const current = () => user?.id === who && identity === token;
    const snapshot = Object.fromEntries(new FormData(form));
    const button = event.submitter || form.querySelector('button.primary');
    const original = reviewDrafts[id];
    busy = true;
    if (button) button.disabled = true;
    try {
      await api('/review',{id,rating:Number(snapshot.rating),text:snapshot.text});
      if (!current()) return;
      // The input listener replaces the draft on every edit, including rating
      // changes. Clear only the exact draft acknowledged by the server.
      const saved = reviewDrafts[id] === original;
      if (saved) delete reviewDrafts[id];
      persistDrafts();
      if (version !== roomVersion || !form.isConnected) return;
      for (const list of [invites,visits]) {
        const item=list.find(i=>String(i.id)===id);
        if(item){item.review=snapshot.text;item.rating=Number(snapshot.rating);}
      }
      if (saved) {
        if (typeof inviteCard === 'function') {
          const card=form.closest('[data-invite-id]');
          const item=[...invites,...visits].find(i=>String(i.id)===id);
          if (card && item) card.outerHTML=inviteCard(item);
        }
        notice('reviewSaved');
      } else {
        const hint=document.querySelector('#notice');
        if (hint) {
          clearTimeout(notice.timer);
          hint.textContent=({
            ru:'Первый вариант отправлен. Новые правки остались в черновике.',
            es:'Se envió la primera versión. Tus cambios siguen en el borrador.',
            en:'The first version was sent. Your latest changes are still in the draft.'
          })[document.documentElement.lang.split('-')[0]] || 'New changes saved as a draft.';
          notice.timer=setTimeout(()=>{hint.textContent=''},6500);
        }
      }
    } catch (error) {
      if (current()) notice(error.message);
    } finally {
      if (button) button.disabled = false;
      busy = false;
    }
  },true);
})();
