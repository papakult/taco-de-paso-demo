/* Shared by the website and the iOS menu web view. Only enhance the V3 guest screen. */
(() => {
  'use strict';
  const here = location.pathname;
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (window.self !== window.top || (!local && location.origin !== 'https://papakult.github.io')) return;
  if (!/^\/taco-de-paso-demo\/v3(?:\/(?:index\.html)?)?$/.test(here) &&
      !(local && /^\/(?:v3\/|guest\/)?(?:index\.html)?$/.test(here))) return;

  // V3 only reloads open member receipts. A closed history entry opens a
  // summary instead. Restore the existing review form only after the service
  // confirms this account, this location and a completed handoff.
  if (!window.ftsHistoryReview31) {
    window.ftsHistoryReview31 = true;
    document.addEventListener('click', event => {
      const row = event.target.closest?.('[data-orders] [data-history]');
      if (!row || typeof v3Token !== 'function' || typeof mountReview !== 'function' ||
          typeof ticketRequest !== 'function' || typeof pointId !== 'string') return;
      const panel = row.closest('dialog.v3sheet');
      const token = v3Token(), current = pointId;
      // History spans all venues. Resolve the receipt against the venue
      // that took this order, without switching the guest's current cart.
      const listing = row.dataset.venue || current;
      const match = row.querySelector('span b')?.textContent.match(/^(.+) · #([1-9][0-9]{0,14})$/s);
      if (!panel || !token || !match) return;
      const [,place,number] = match;
      const title = '#'+number+' · '+place;
      setTimeout(async () => {
        const section = panel.querySelector(':scope > section');
        const valid = () => section?.isConnected && panel.open && token === v3Token() &&
          current === pointId && panel.querySelector('header h2')?.textContent === title &&
          !section.querySelector('.order-review');
        if (!valid()) return;
        try {
          const request = 'acct:'+number;
          const ticket = await ticketRequest('status',{listing,request});
          if (!valid() || ticket.request !== request || ticket.seq !== Number(number) ||
              ticket.location !== place || ticket.state !== 3) return;
          const holder = document.createElement('div');
          holder.className = 'history-review31';
          mountReview(ticket,holder,listing);
          holder.addEventListener('submit',e=>{
            if (token !== v3Token() || current !== pointId || !panel.open || !holder.isConnected) {
              e.stopImmediatePropagation(); e.preventDefault();
            }
          },true);
          section.append(holder);
        } catch { /* Leave the original offline order summary readable. */ }
      },0);
    },true);
  }

  // The hosted Guest31 may have mounted its styles before the native script
  // runs. Install the iOS navigation fix independently and only once.
  if (!window.ftsGuestState31) {
    window.ftsGuestState31 = true;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',guestState,{once:true});
    else guestState();
  }
  if (!window.ftsChatNavigation31) {
    window.ftsChatNavigation31 = true;
    document.addEventListener('load', event => {
      const frame = event.target;
      if (!frame.matches?.('dialog.guest-view[data-view=chat] > iframe')) return;
      const doc = frame.contentDocument;
      if (!doc) return;
      // The form's own "Menu" link otherwise loads a second storefront
      // inside the chat frame, with its own dock and a second cart dialog.
      if (doc.location.pathname.endsWith('/access.html')) {
        doc.addEventListener('click', e => {
          if (e.defaultPrevented || !e.target.closest('a#ftsExit') || frame.contentDocument !== doc) return;
          e.preventDefault();
          frame.closest('dialog[open]')?.close();
        },true);
        const roles = doc.getElementById('roles');
        if (roles) roles.target = '_top';
        return;
      }
      if (!/\/messenger\/(?:index\.html)?$/.test(doc.location.pathname)) return;
      // Registration and recovery are part of the chat dialog. Adding an
      // iframe history entry makes the dialog's Back button close the frame
      // but leave the page in chat mode, so a second open silently fails.
      doc.addEventListener('click', e => {
        const action = e.target.closest('button[data-mode]')?.dataset.mode;
        if (e.defaultPrevented || !['register', 'recover'].includes(action) ||
            !frame.closest('dialog[open]') || frame.contentDocument !== doc) return;
        const current = new URL(doc.location.href);
        if (current.searchParams.get('mode') === 'owner') return;
        const target = new URL('../access.html', current);
        const language = doc.querySelector('#chat-language')?.value || doc.documentElement.lang.split('-')[0];
        target.search = new URLSearchParams({role:'guest', from:'chat', intent:action, lang:language});
        for (const key of ['listing','channel']) {
          if (current.searchParams.has(key)) target.searchParams.set(key,current.searchParams.get(key));
        }
        e.preventDefault();
        e.stopPropagation();
        doc.location.replace(target.href);
      },true);
    },true);
  }

  // The storefront runs from the hosted bundle. Reuse its authenticated
  // transport and the server's receipt key, including pending R3 checkouts.
  function protectCheckout(listing) {
    const submit = window.submitPickup;
    if (typeof submit !== 'function' || submit.ftsReconcile || typeof window.ticketRequest !== 'function') return;
    const key = 'fts3:pending:' + listing;
    const tickets = 'fts3:taco-tickets:' + listing;
    // Keep an unclaimed guest receipt local to this tab, never append it to
    // the account's history. Account switches clear the pending: namespace.
    const guestReceipt = 'fts3:pending:receipt:' + listing;
    const guestKey = () => JSON.parse(localStorage.getItem('fts3:v3:key') || 'null');
    const stored = window.storedTickets;
    if (typeof stored === 'function') window.storedTickets = () => {
      const ids = stored();
      try {
        const previous = JSON.parse(sessionStorage.getItem(guestReceipt) || 'null');
        if (previous && sessionStorage.getItem('fts3:naproboo-token') &&
            previous.key === guestKey() && /^[a-f0-9]{32}$/.test(previous.request)) {
          return [...new Set([previous.request,...ids])];
        }
      } catch {}
      return ids;
    };
    const language = () => document.documentElement.lang.split('-')[0];
    const warning = () => ({
      ru:'Не удалось проверить предыдущий заказ. Проверьте соединение и повторите попытку.',
      es:'No pudimos verificar tu pedido anterior. Revisa tu conexión y vuelve a intentarlo.',
      en:'We could not verify your previous order. Check your connection and try again.'
    })[language()] || 'Could not verify the order. Try again.';
    const found = () => ({
      ru:'Заказ уже принят. Повторно его не отправляли. Проверьте состав и время в чеке.',
      es:'Ya recibimos tu pedido. No se envió otra vez. Revisa el pedido y la hora en el recibo.',
      en:'We already received your order. It was not sent again. Check the items and pickup time on your receipt.'
    })[language()] || 'Order found. Check the receipt.';

    function pending() {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (!saved) return null;
      if (!/^[\da-f]{32}$/.test(saved.request)) throw Error(warning());
      const [,items,parts,guest] = JSON.parse(saved.signature);
      return {request:saved.request, items, parts, guest};
    }

    async function lookup(saved, order, guest) {
      // The first sign-in keeps this tab's guest basket. Never discard an
      // unresolved request just because subsequent orders will use a member.
      if (saved.guest.member ? !guest.member : !guest.member && saved.guest.key !== guest.key) throw Error(warning());
      let ticket;
      try {
        ticket = await window.ticketRequest('status',{listing,request:saved.request});
      } catch (error) {
        // A missing receipt is the only result that allows another create.
        // Reuse the same key even then, in case the first request is in flight.
        if (error.status === 404 && pending()?.request === saved.request) return null;
        throw error.status === 401 ? error : Error(warning());
      }
      if (!Number.isSafeInteger(ticket.seq) || !ticket.id || !Array.isArray(ticket.lines) ||
          ticket.request !== saved.request || pending()?.request !== saved.request) throw Error(warning());
      if (saved.guest.member) {
        ticket.request = 'acct:' + ticket.seq;
      } else if (guest.member) {
        if (saved.guest.key === guestKey()) {
          sessionStorage.setItem(guestReceipt, JSON.stringify({key:saved.guest.key,request:saved.request}));
        }
      } else {
        const ids = window.storedTickets().filter(id => id !== saved.request);
        localStorage.setItem(tickets,JSON.stringify([saved.request,...ids].slice(0,12)));
      }
      if (!order) {
        // A message preview is not a retry. Keep the receipt key so the
        // checkout button can still reconcile this order without a new POST.
        window.showPickup(ticket);
        return ticket;
      }
      sessionStorage.removeItem(key);
      // A 404 can race a late first submission. By the time that submission
      // wins, the local pending record may already describe a revised retry.
      // Compare the kitchen's receipt, including modifiers, to the active draft.
      const choices = lines => lines.map(({id,qty,omit=[],addOns=[],heat=''}) =>
        JSON.stringify([id,qty,[...omit].sort(),[...addOns].sort(),heat])).sort();
      const requested = order.preparations ?? Object.entries(order.items).map(([id,qty])=>({id,qty}));
      const changedLines = JSON.stringify(choices(ticket.lines)) !== JSON.stringify(choices(requested));
      const changedInstructions = (ticket.note ?? '').trim() !== (guest.note ?? '').trim() ||
        (ticket.delay ?? 0) !== (guest.delay ?? 0);
      if (changedLines || changedInstructions) {
        window.showPickup(ticket);
        const reason=changedInstructions ? cartText(
          'Ya recibimos tu pedido anterior. Los cambios de horario o de la nota no se enviaron. Revisa el recibo antes de volver a pedir.',
          'Your earlier order was received. Changes to the pickup time or kitchen note were not sent. Check the receipt before ordering again.',
          'Прежний заказ уже принят. Изменения времени или комментария на кухню не ушли. Проверьте чек до нового заказа.'
        ) : found();
        throw Object.assign(Error(reason),{status:409,receiptRecovered:true});
      }
      requestAnimationFrame(() => {
        const card = ticket.card || [...document.querySelectorAll('#tickets .ticket')].find(
          el => el.querySelector('strong')?.textContent.startsWith('#' + ticket.id + ' '));
        if (!card) return;
        card.hidden=false;
        const message = document.createElement('p');
        message.setAttribute('role','status');
        message.textContent=found();
        card.querySelector('.v3ticket')?.before(message);
      });
      return ticket;
    }

    async function reconcile(venue,order) {
      const guest = window.v3Order();
      const previous = pending();
      if (previous) {
        const recovered = await lookup(previous,order,guest);
        if (recovered) return recovered;
        order = {...order, request:previous.request};
      }
      // Never send if the browser cannot remember the pending request.
      const signature = JSON.stringify([order.revision,Object.entries(order.items).sort(),order.preparations,guest]);
      try {
        sessionStorage.setItem(key,JSON.stringify({signature,request:order.request}));
      } catch { throw Error(warning()); }
      try {
        return await submit(venue,order);
      } catch (error) {
        if (error.status === 401) throw error;
        const saved = pending();
        if (saved && saved.request === order.request) {
          if (!error.status || error.status >= 500 || error.status === 409) {
            const recovered = await lookup(saved,order,guest);
            if (recovered) return recovered;
          }
          if (error.status >= 400 && error.status < 500) sessionStorage.removeItem(key);
        }
        throw error;
      }
    }

    window.submitPickup = async (venue,order) => {
      if (venue !== listing) return submit(venue,order);
      const cart = document.getElementById('cart');
      const fields = cart?.querySelectorAll('.v3request textarea:enabled,.v3request input:enabled,[data-qty]:enabled') || [];
      fields.forEach(el => {el.disabled=true;});
      try {
        return await reconcile(venue,order);
      } finally {
        fields.forEach(el => {el.disabled=false;});
      }
    };
    window.submitPickup.ftsCheckHandoff = async isCurrent => {
      const previous=pending();
      if (!previous) return;
      const guest=window.v3Order();
      try {
        if (await lookup(previous,null,guest) && isCurrent()) {
          return found();
        }
      } catch { return warning(); }
    };
    // After selling the final portion the hosted menu removes the line.
    // There may be no checkout button left to trigger a status check.
    let checking=false, retry, shownPaused;
    const empty=()=>!document.querySelector('#cart-content .cart-line');
    const blocked=()=>!!document.querySelector('#cart .service-change31');
    async function restore() {
      if (checking || document.hidden || !document.getElementById('tickets') || (!empty()&&!blocked())) return;
      checking=true;
      clearTimeout(retry);
      try {
        const previous=pending();
        if (!previous) return;
        if (!empty() && shownPaused===previous.request) return;
        const ticket=await lookup(previous,null,window.v3Order());
        // A paused venue can still have accepted an earlier request. Keep
        // the basket for reconciliation and make that receipt accessible.
        if (ticket && !empty() && blocked()) {
          shownPaused=previous.request;
          document.getElementById('cart')?.close();
          document.getElementById('showTickets')?.click();
          return;
        }
        if (ticket && empty() && previous.request===pending()?.request) {
          const review=document.querySelector('#cart .stock-review31');
          if (review && !review.dismissAccepted?.(previous.parts)) return;
          sessionStorage.removeItem(key);
          document.getElementById('cart')?.close();
          document.getElementById('showTickets')?.click();
        }
      } catch {
        retry=setTimeout(restore,5000);
      } finally { checking=false; }
    }
    window.addEventListener('online',restore);
    window.addEventListener('pageshow',restore);
    document.addEventListener('visibilitychange',restore);
    window.submitPickup.ftsRestore=restore;
    window.submitPickup.ftsReconcile = true;
  }

  function cartText(es,en,ru) {
    return ({es,en,ru})[document.documentElement.lang.split('-')[0]] || en;
  }

  function basketStore(listing) {
    const key='fts3:taco-cart:'+listing, backup=key+':review31';
    const read = name => {
      try { return JSON.parse(sessionStorage.getItem(name) || 'null'); } catch { return null; }
    };
    const saved = () => read(key);
    // The hosted loader discards a whole row if today's stock is lower.
    // Keep only the item choices in the same session and venue. The prefix
    // also places them under the existing account-change cleanup.
    const before = read(backup) || saved()?.selections || {};
    function remember(choices) {
      try {
        if (Object.keys(choices).length) sessionStorage.setItem(backup,JSON.stringify(choices));
        else sessionStorage.removeItem(backup);
      } catch {}
    }
    function replace(choices) {
      const current=saved();
      if (!current) return;
      sessionStorage.setItem(key,JSON.stringify({...current,selections:choices}));
      remember(choices);
      if (!Object.keys(choices).length) window.v3Reset?.();
      history.replaceState({...history.state,fts31Panel:'cart'},'');
      location.reload();
    }
    return {before,saved,remember,replace};
  }

  function reviewStock(app,cart,store,listing) {
    const current=store.saved()?.selections || {};
    const missing=Object.entries(store.before).filter(([id,line])=>
      !Object.hasOwn(current,id) && line?.id && Number.isInteger(line.qty) && line.qty>0 && line.qty<=20);
    const update=()=>store.remember(store.saved()?.selections || {});
    if (!missing.length) {
      update();
      new MutationObserver(update).observe(cart.querySelector('#cart-content'),{childList:true});
      return;
    }
    // Do not change quantities on the guest's behalf. Leave valid lines
    // alone. Let the menu loader validate the adjusted lines on reload.
    const box=document.createElement('section');
    box.className='stock-review31 cart-limit31';
    box.setAttribute('role','alert');
    const intro=document.createElement('p');
    intro.textContent=cartText('Revisando el menú…','Checking the menu…','Проверяем остатки…');
    box.append(intro);
    cart.querySelector('.cart-head').after(box);
    const contents=cart.querySelector('#cart-content');
    contents.inert=true;
    const disable=()=>{ for(const b of contents.querySelectorAll('#send-order,[data-channel]')) b.disabled=true; };
    disable();
    const lock=new MutationObserver(disable);
    lock.observe(contents,{childList:true});
    const hold=event=>{
      if (!event.target.closest?.('.v3cart,[data-channel],#send-order,[data-add],[data-standard],#nutrition-add')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      app.querySelector('#nutrition[open]')?.close();
      if (!cart.open) cart.showModal();
      cart.scrollTop=0;
    };
    app.addEventListener('click',hold,true);
    if (!document.querySelector('dialog[open]') && !history.state?.guestMenuView) cart.showModal();
    cart.scrollTop=0;
    const button=(label,fn)=>{
      const b=document.createElement('button');
      b.type='button'; b.textContent=label; b.onclick=fn;
      box.append(b);
      return b;
    };
    const skus=[...new Set(missing.map(([,line])=>line.id))];
    let version=0, committing=false, displayed;
    const load=async (choices,discard=false)=>{
      if (!box.isConnected || committing) return;
      const read=++version;
      if (choices) {
        committing=true;
        box.inert=true;
      }
      try {
        const fresh=await window.readLiveMenu();
        if (read!==version || !box.isConnected) return;
        if (fresh.listing!==listing || !store.saved()) throw Error();
        // A live menu update can repopulate sold-out stock while the
        // dialog is open. Apply only choices based on the same quantities
        // and options. Unrelated stock changes must not reset selections.
        const snapshot=JSON.stringify(skus.map(id=>{
          const d=fresh.dishes.find(item=>item.id===id);
          return d && [d.stock,d.removable,d.extras?.map(e=>e.name),d.allowHeat];
        }));
        // Dropping a line is independent of stock. The kitchen may have
        // restocked it during this tap, but the guest explicitly removed it.
        if (discard || snapshot===displayed) {
          if (choices) store.replace(choices);
          return;
        }
        const changed=displayed!==undefined;
        displayed=snapshot;
        box.replaceChildren(intro);
        const next={...current}, unchanged={...current}, groups=[];
        intro.textContent=cartText('Cambió la disponibilidad. Revisa tu pedido.','Availability changed. Review your order.','Остатки изменились. Проверьте заказ.');
        let kept=0;
        const fallback=cartText('Platillo','Dish','Блюдо');
        const left=qty=>cartText(qty===1?'Queda ':'Quedan ','Left ','Осталось ')+qty;
        const unavailable=cartText('Ya no disponible','No longer available','Больше недоступно');
        for (const sku of skus) {
          const dish=fresh.dishes.find(d=>d.id===sku);
          const translated=dish && typeof guestDishes==='function' ? guestDishes(dish) : dish;
          const title=translated?.name || fallback;
          const available=Math.max(0,dish?.stock||0);
          const variants=[...Object.entries(current),...missing].filter(([,v])=>v.id===sku);
          const compatible=line=>dish && (line.omit||[]).every(v=>dish.removable?.includes(v)) &&
            (line.addOns||[]).every(name=>dish.extras?.some(e=>e.name===name)) && (!line.heat || dish.allowHeat);
          const valid=variants.filter(([,v])=>compatible(v));
          // All preparations share the same stock. When there is not enough
          // for every variant, only the customer can choose which to keep.
          const choose=available && valid.length>1 && valid.reduce((sum,[,v])=>sum+v.qty,0)>available;
          const controls=[];
          if (choose) {
            const heading=document.createElement('p');
            heading.textContent=title+' · '+left(available)+'. '+cartText('Elige las cantidades.','Choose quantities.','Выберите количество.');
            box.append(heading);
            groups.push({available,controls});
          }
          for (const [id,line] of variants) {
            if (!choose && Object.hasOwn(current,id)) continue;
            const omitted=(line.omit||[]).map(v=>translated?.ingredients?.[dish.ingredients?.indexOf(v)]||v);
            const description=[omitted.length ? cartText('Sin ','Without ','Убрать: ')+omitted.join(', ') : '',
              line.addOns?.length ? '+ '+line.addOns.join(', ') : '',line.heat ? window.spiceLabels?.()[line.heat]||line.heat : ''].filter(Boolean).join(' · ');
            const row=document.createElement('label');
            row.className='cart-line';
            const label=description || cartText('Normal','Regular','Обычная');
            const qty=compatible(line) ? Math.min(line.qty,available) : 0;
            if (choose && qty) {
              delete next[id];
              delete unchanged[id];
              row.textContent=line.qty+' × '+label;
              const select=document.createElement('select');
              select.dataset.variant31='';
              for(let i=0;i<=qty;i++)select.add(new Option(String(i),String(i)));
              controls.push({select,id,line});
              row.append(select);
            } else {
              if (qty) {
                next[id]={...line,qty};
                kept+=qty;
              }
              const stock=qty===line.qty?cartText('Disponible otra vez','Available again','Снова в наличии') : qty?left(qty):unavailable;
              row.textContent=[line.qty+' × '+title,description,stock].filter(Boolean).join(' · ');
            }
            box.append(row);
          }
        }
        if (changed && !groups.length && missing.every(([id,line])=>next[id]?.qty===line.qty)) {
          // All original portions are available again. No reduction needed.
          store.replace(next);
          return;
        }
        if (kept || groups.length) {
          const apply=button(!groups.length && missing.length===1 ? (kept===missing[0][1].qty ? cartText('Restaurar ','Restore ','Вернуть ') :
          cartText('Reducir a ','Reduce to ','Уменьшить до '))+kept :
          cartText('Ajustar cantidades','Adjust quantities','Изменить количество'),()=>load(next));
          apply.dataset.accept31='';
          function adjust() {
            apply.disabled=false;
            for (const {available,controls} of groups) {
              const used=controls.reduce((sum,{select})=>sum+Number(select.value),0);
              if (!used || used>available) apply.disabled=true;
              for(const {select,id,line} of controls) {
                const qty=Number(select.value);
                for(const option of select.options)option.disabled=Number(option.value)>available-used+qty;
                if (qty) next[id]={...line,qty};
                else delete next[id];
              }
            }
          }
          for (const {controls} of groups)for(const {select} of controls)select.onchange=adjust;
          adjust();
        }
        button(cartText('Quitar del pedido','Remove from order','Убрать из заказа'),()=>load(unchanged,true));
      } catch {
        if (read!==version || !box.isConnected) return;
        displayed=undefined;
        box.replaceChildren(intro);
        intro.textContent=cartText('No se pudo verificar el menú.','Could not check the menu.','Не удалось проверить меню.');
        button(cartText('Reintentar','Retry','Повторить'),()=>{box.replaceChildren(intro);load();});
      } finally {
        if (choices) {
          committing=false;
          box.inert=false;
        }
      }
    };
    const refresh=()=>{if (!document.hidden) load();};
    document.addEventListener('visibilitychange',refresh);
    window.addEventListener('online',refresh);
    const watch=new MutationObserver(refresh);
    watch.observe(contents,{childList:true});
    box.dismissAccepted=parts=>{
      // Only retire the sold-out review if the original guest choices
      // exactly match this accepted receipt. Preserve later cart edits.
      const signature=rows=>JSON.stringify(rows.map(r=>JSON.stringify([r.id,r.qty,r.omit||[],r.addOns||[],r.heat||''])).sort());
      if (!Array.isArray(parts) || Object.keys(current).length ||
          signature(parts)!==signature(missing.map(([,row])=>row))) return false;
      watch.disconnect();
      lock.disconnect();
      document.removeEventListener('visibilitychange',refresh);
      window.removeEventListener('online',refresh);
      app.removeEventListener('click',hold,true);
      contents.inert=false;
      box.remove();
      window.v3Reset?.();
      update();
      new MutationObserver(update).observe(contents,{childList:true});
      return true;
    };
    load();
  }

  // The host may announce a pause via .refresh-point outside the modal
  // without changing the price revision. Keep a refresh action in the cart.
  function watchService(app,cart,contents,listing) {
    const read=window.readLiveMenu, reload=cart.querySelector('#reload-menu');
    if (!reload || typeof read!=='function') return;
    let closed=false, sequence=0, applied=0;
    const notice=document.createElement('p');
    notice.className='service-change31 cart-limit31';
    notice.setAttribute('role','alert');
    function sync() {
      const stale=app.querySelector('.refresh-point:not([hidden])');
      const submit=contents.querySelector('#send-order');
      if (!submit || (!closed&&!stale&&!notice.isConnected)) return;
      for (const b of contents.querySelectorAll('#send-order,[data-channel]')) b.disabled=true;
      const label=closed ? cartText('No se aceptan pedidos.','Orders are closed.','Прием закрыт.') :
        cartText('Cambió el menú. Actualiza.','Menu changed. Refresh.','Меню изменилось. Обновите страницу.');
      if (notice.textContent!==label) notice.textContent=label;
      reload.hidden=false;
      if (!notice.isConnected) {
        submit.before(notice);
        window.submitPickup?.ftsRestore?.();
        if (cart.open && !cart.querySelector('textarea:focus,input:focus,.stock-review31')) {
          notice.scrollIntoView({block:'nearest'});
        }
      }
    }
    window.readLiveMenu=async function(...args) {
      const order=++sequence;
      const fresh=await read.apply(this,args);
      if (order>applied && fresh.listing===listing && typeof fresh.point?.accepting==='boolean') {
        applied=order;
        closed=!fresh.point.accepting;
        sync();
      }
      return fresh;
    };
    const observer=new MutationObserver(sync);
    observer.observe(contents,{childList:true,subtree:true});
    observer.observe(app,{childList:true});
    sync();
  }

  function protectHandoff(app,cart,store,listing) {
    const preview=app.querySelector('#order-handoff');
    if (!preview) return;
    const links=preview.querySelector('#handoff-links'),copy=preview.querySelector('#copy-order');
    const status=preview.querySelector('[role=status]');
    const total=()=>cart.querySelector('.cart-total b:last-child')?.textContent.trim();
    const prices=()=>[...cart.querySelectorAll('#cart-content .cart-line > div:first-child')].map(e=>e.lastChild?.textContent.trim());
    const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
    const snapshot=()=>JSON.stringify([store.saved()?.selections,prices(),total()]);
    const invalid=()=>!!cart.querySelector('#send-order:disabled,.stock-review31') ||
      !cart.querySelector('#send-order') || !!app.querySelector('.refresh-point:not([hidden])')?.getClientRects().length;
    const ttl=15000;
    let signature,check=0,verified=false,timer,expires=0;
    function reject(offline=false,message='') {
      clearTimeout(timer);
      ++check;
      verified=false;
      for (const link of links.querySelectorAll('a')) link.removeAttribute('href');
      copy.disabled=true;
      preview.close();
      if (!cart.open) cart.showModal();
      const warning=cart.querySelector('#cart-status');
      if (!offline) cart.querySelector('#reload-menu').hidden=false;
      warning.textContent=message || (offline ? cartText('No pudimos verificar el menú. Inténtalo otra vez.','Could not verify the menu. Try again.','Не удалось проверить меню. Повторите попытку.') :
        cartText('Cambió el menú. Revisa los precios y las cantidades antes de compartir.','The menu changed. Review prices and quantities before sharing.','Меню изменилось. Проверьте цены и количество перед отправкой.'));
      warning.scrollIntoView({block:'nearest'});
    }
    // Preserve a real user tap for SMS and WhatsApp on iOS. Check the
    // current menu while the preview opens, before exposing either link.
    async function verify() {
      clearTimeout(timer);
      const token=++check;
      if (!preview.open) return;
      if (invalid()) return reject();
      signature=snapshot();verified=false;
      links.inert=true;copy.disabled=true;
      const old=status.textContent;
      status.textContent=cartText('Revisando el menú…','Checking the menu…','Проверяем меню…');
      try {
        const prior=await window.submitPickup?.ftsCheckHandoff?.(()=>token===check && preview.open);
        if (token!==check || !preview.open) return;
        if (prior) return reject(true,prior);
        const fresh=await window.readLiveMenu();
        const contacts=await (fresh.contactRequest || fresh.contacts);
        if (token!==check || !preview.open) return;
        const saved=store.saved();
        if (fresh.listing!==listing || !fresh.point?.accepting || fresh.revision!==saved?.revision ||
            invalid() || signature!==snapshot()) return reject();
        const delay=cart.querySelector('.v3request input:checked');
        if (Array.isArray(fresh.point?.pickupDelays) && (!delay || !fresh.point.pickupDelays.includes(Number(delay.value)))) {
          return reject(false,window.pickupTimeWarning?.());
        }
        for (const a of links.querySelectorAll('a')) {
          const channel=a.dataset.via;
          const phone=contacts?.[channel];
          const expected=channel==='sms' ? 'sms:'+phone : 'https://wa.me/'+phone?.slice(1);
          if (!phone || a.getAttribute('href')?.split(/[?&]/,1)[0]!==expected) {
            return reject(false,cartText('Cambió el contacto. Actualiza el menú.','Contact changed. Refresh the menu.','Контакт изменился. Обновите меню.'));
          }
        }
        let cents=0;
        const amounts=prices();
        const used=new Map();
        for (const line of Object.values(saved.selections)) {
          const dish=fresh.dishes.find(d=>d.id===line.id);
          const qty=(used.get(line.id)||0)+line.qty;
          if (!dish || qty>dish.stock || line.omit.some(v=>!dish.removable?.includes(v)) ||
              line.addOns.some(name=>!dish.extras?.some(e=>e.name===name)) || (line.heat&&!dish.allowHeat)) return reject();
          used.set(line.id,qty);
          const subtotal=line.qty*window.unitCost(dish,line.addOns);
          if (dollars.format(subtotal/100)!==amounts.shift()) return reject();
          cents+=subtotal;
        }
        if (!used.size || amounts.length || dollars.format(cents/100)!==total()) return reject();
        verified=true;links.inert=false;copy.disabled=false;status.textContent=old;
        expires=Date.now()+ttl;
        timer=setTimeout(verify,ttl);
      } catch {
        if (token===check && preview.open) reject(true);
      }
    }
    new MutationObserver(verify).observe(preview,{attributeFilter:['open']});
    document.addEventListener('visibilitychange',()=>{
      if (!preview.open) return;
      if (document.hidden) {
        ++check;clearTimeout(timer);
        verified=false;links.inert=true;copy.disabled=true;
      } else verify();
    });
    window.addEventListener('offline',()=>{if(preview.open)reject(true);});
    new MutationObserver(()=>{
      if(preview.open && (invalid() || signature!==snapshot())) reject();
    }).observe(cart.querySelector('#cart-content'),{childList:true});
    preview.addEventListener('click',event=>{
      if (!event.target.closest?.('#handoff-links a,#copy-order')) return;
      if (preview.open && verified && Date.now()>=expires) {
        event.preventDefault();event.stopImmediatePropagation();
        verify();
        return;
      }
      if (!verified || !preview.open || invalid() || signature!==snapshot()) {
        event.preventDefault();event.stopImmediatePropagation();
        if (preview.open && verified) reject();
      }
    },true);
  }

  function guestState() {
    const app = document.querySelector('body[data-page=menu] #app');
    const query = new URLSearchParams(location.search);
    if (!app || query.has('draftView') || query.has('preview')) return;
    const listing = query.get('listing');
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(listing)) return;
    const store=basketStore(listing);
    protectCheckout(listing);
    if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded',()=>protectCheckout(listing),{once:true});
    const rules = document.createElement('style');
    rules.textContent = `
      .compact-v3 #app #cart #send-order{position:static}
      .v3sheet .history-review31{margin-top:16px;border-top:1px solid currentColor;padding-block:12px}
      .v3sheet .history-review31 textarea{display:block;width:100%;margin:8px 0;min-height:64px;font-size:16px;box-sizing:border-box}
      .v3sheet .history-review31 button{min-height:44px}
      .v3sheet .history-review31 .order-stars{display:flex;gap:2px;justify-content:center;flex-wrap:wrap}
      .v3sheet .history-review31 .order-stars button{flex:1;min-width:40px;padding:2px;font-size:22px}
      .v3sheet .history-review31 .order-stars .filled{background:#ffcd5c;color:#26143d}
      .compact-v3 #app #cart .stock-review31 ~ :is(#cart-content,#cart-status,#reload-menu){display:none!important}
      .compact-v3 #app #cart .v3request :disabled+span,.compact-v3 #app #cart .v3request textarea:disabled{opacity:.62;cursor:wait}
      .compact-v3 #app #cart .stock-review31 button{display:block;width:100%;margin-top:8px;
        font:650 16px/1.3 system-ui;border-radius:12px;padding:10px;min-height:44px;background:#472466;color:#fff}
      .compact-v3 #app #cart .stock-review31 .cart-line{display:block;color:#422305;overflow-wrap:anywhere}
      .compact-v3 #app #cart .stock-review31 .cart-line:has(select){display:flex;align-items:center;justify-content:space-between;gap:8px}
      .compact-v3 #app #cart .stock-review31 select{flex:0 0 70px;height:44px;font:600 16px system-ui;color:#422305;background:white;border-radius:10px}
      .compact-v3 #app #cart .stock-review31 button:disabled{opacity:.55}
      .compact-v3 #app .v3invite input[data-copy31]{width:100%;box-sizing:border-box;font:16px system-ui}
      .compact-v3 #app .cart-limit31{
        display:block;font:650 15px/1.3 system-ui;background:#ffedb9;color:#422305;
        margin:6px auto;padding:10px 12px;border-radius:12px;text-align:center;overflow-wrap:anywhere
      }
      .compact-v3 #app > .cart-limit31{
        position:fixed;left:5%;right:5%;bottom:calc(80px + env(safe-area-inset-bottom));
        z-index:52;max-width:380px;box-shadow:0 3px 14px #21132e23;pointer-events:none
      }
    `;
    document.head.append(rules);
    // The guest app consumes its cart/profile deep links immediately. Keep
    // just the panel name in this history entry, never any account data.
    const previous = history.state?.fts31Panel;
    const returning = history.state?.guestMenuView === 'chat' && history.state?.v3FromProfile;
    if (returning) {
      function back() {
        if (history.state?.guestMenuView) return;
        removeEventListener('popstate',back);
        requestAnimationFrame(() => {
          if (!document.querySelector('dialog[open]')) app.querySelector('.v3me')?.click();
        });
      }
      addEventListener('popstate',back);
    }
    let active,restored=false;
    function install() {
      const sheet = app.querySelector('dialog.v3sheet'),cart = app.querySelector('dialog#cart');
      if (!sheet || !cart || active === sheet) return;
      active = sheet;
      function sync() {
        if (active !== sheet || !sheet.isConnected || history.state?.guestMenuView) return;
        const panel = sheet.open && sheet.classList.contains('is-profile') ? 'profile' :
          cart.open && !cart.querySelector('.order-receipt') ? 'cart' : null;
        if (panel === (history.state?.fts31Panel || null)) return;
        const state = {...history.state};
        if (panel) state.fts31Panel=panel;
        else delete state.fts31Panel;
        history.replaceState(state,'');
      }
      const observer = new MutationObserver(sync);
      observer.observe(sheet,{attributeFilter:['open','class']});
      observer.observe(cart,{attributeFilter:['open']});
      const contents = app.querySelector('#cart-content');
      if (contents) observer.observe(contents,{childList:true});
      if (contents) {
        watchService(app,cart,contents,listing);
        reviewStock(app,cart,store,listing);
        protectHandoff(app,cart,store,listing);
        window.submitPickup?.ftsRestore?.();
      }
      if (!restored && !document.querySelector('dialog[open]') && !history.state?.guestMenuView) {
        if (previous === 'profile') app.querySelector('.v3me')?.click();
        if (previous === 'cart' && contents?.querySelector('.cart-line')) app.querySelector('.v3cart')?.click();
      }
      restored=true;
      sync();
      new MutationObserver(() => {
        const owner = sheet.querySelector('a.v3owner[href]');
        if (owner) {
          const target = new URL(owner.href);
          target.searchParams.set('returnListing',listing);
          if (owner.href !== target.href) owner.href = target.href;
        }
        // The fallback runs on each tap if clipboard access is unavailable.
        const fields = [...sheet.querySelectorAll('.v3invite input')];
        const latest = fields.shift();
        if (!latest || latest.hasAttribute('data-copy31')) return;
        fields.forEach(node=>node.remove());
        latest.dataset.copy31='';
        latest.readOnly=true;
        latest.setAttribute('aria-labelledby','invite-link');
        latest.select();
      }).observe(sheet,{childList:true,subtree:true});
      // The service already enforces limits across variants. Surface its
      // existing warning in the visible dialog as well as the live region.
      const feedback = app.querySelector('#menu-feedback');
      if (!feedback) return;
      let timeout,tapped;
      cart.addEventListener('click',event=>{
        tapped = event.target.closest?.('[data-qty]')?.closest('.cart-line');
      },true);
      const notice = document.createElement('div');
      notice.className='cart-limit31';
      notice.setAttribute('role','status');
      new MutationObserver(() => {
        const text = feedback.textContent;
        notice.remove();clearTimeout(timeout);
        if (!['Máximo 20 por platillo.','Up to 20 per dish.','До 20 порций одного блюда.',
              'Agotado','Sold out','Нет в наличии'].includes(text)) return;
        notice.textContent=text;
        if (cart.open) {
          const row = tapped?.isConnected ? tapped : cart.querySelector('.cart-line:focus-within') || cart.querySelector('.cart-line');
          if (row) row.after(notice);
          else cart.append(notice);
          notice.scrollIntoView({block:'nearest'});
        } else app.append(notice);
        timeout=setTimeout(()=>notice.remove(),4400);
      }).observe(feedback,{childList:true});
    }
    new MutationObserver(install).observe(app,{childList:true});
    install();
    // Run after app.js has applied a removal. Never clear a note merely
    // because the user closed the cart, changed language or switched venues.
    document.addEventListener('click',event=>{
      if (!event.target.closest?.('button[data-qty][data-delta="-1"]')) return;
      app.querySelector('.cart-limit31:not(.service-change31,.stock-review31)')?.remove();
      if (app.querySelector('#count')?.textContent === '0') window.v3Reset?.();
    });
  }

})();
