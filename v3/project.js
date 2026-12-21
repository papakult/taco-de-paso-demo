'use strict';
// This is a platform action. Never inherit a merchant's checkout, phone or payment address.
function installProjectInfo(host, lang) {
  const x = (es, en, ru) => ({es, en, ru})[lang] || es;
  // Only a reviewed, one-time project payment link may be set here.
  const oneTimeSupportUrl = null;
  // Review-only route. No credentials, payment activity or personal information.
  const previewSupport=new URLSearchParams(location.search).get('support')==='preview';
  function contribution(ways){
    const panel=document.createElement('section');
    panel.className='support-demo';
    const methods=['PayPal','Apple Pay',x('Tarjeta de crédito','Credit card','Банковская карта')];
    const customLabel=x('Otra cantidad','Other amount','Своя сумма');
    const choices=(name,labels,defaultIndex)=>labels.map((label,i)=>
      '<label><input type="radio" name="'+name+'" value="'+i+'" '+(i===defaultIndex?'checked':'')+'><span>'+label+'</span></label>').join('');
    panel.innerHTML=`
     <p class="support-demo-label">${x('Vista previa. No se harán cargos.','Preview only. You won’t be charged.','Предпросмотр. Деньги не списываются.')}</p>
     <h3>${x('Aporte único','One-time support','Разовый взнос')}</h3>
     <fieldset><legend>${x('Elige el monto en dólares','Choose an amount in USD','Выберите сумму в долларах')}</legend>
       <div class="support-choices">${choices('fts-sum',['$5','$10','$20',customLabel],2)}</div>
       <label class="support-custom" hidden>USD <input inputmode="decimal" type="text" aria-label="${customLabel}" placeholder="0.00" autocomplete="off"></label>
     </fieldset>
     <fieldset><legend>${x('Forma de pago','Payment method','Способ оплаты')}</legend>
       <div class="support-choices methods">${choices('fts-method',methods,0)}</div>
     </fieldset>
     <output aria-live="polite"></output>`;
    ways.prepend(panel);
    const get=s=>panel.querySelector(s),custom=get('.support-custom'),input=get('.support-custom input');
    const refresh=()=>{
      const amount=get('[name=fts-sum]:checked').value;
      const method=methods[get('[name=fts-method]:checked').value];
      custom.hidden=amount!=='3';
      const value=custom.hidden?['5','10','20'][amount]:input.value.trim().replace(',','.');
      const valid=/^\d{1,5}(\.\d{1,2})?$/.test(value)&&Number(value)>0;
      input.setAttribute('aria-invalid',String(!valid&&!!value));
      get('output').textContent=valid?'Food Truck Stop · $'+Number(value).toFixed(2)+' · '+method:
        x('Escribe una cantidad válida, como 12.50','Enter an amount like 12.50','Укажите сумму, например 12,50');
    };
    panel.onchange=e=>{refresh();if(e.target.name==='fts-sum'&&!custom.hidden)input.focus()};
    input.oninput=refresh;refresh();
  }
  const title = x('El proyecto', 'About us', 'О проекте');
  const close = x('Cerrar', 'Close', 'Закрыть');
  const entry = document.createElement('a');
  entry.className = 'project-link';
  entry.href = '#about';
  entry.textContent = title;
  entry.setAttribute('aria-haspopup', 'dialog');
  entry.setAttribute('aria-controls', 'fts-project');
  if (host.classList.contains('project-tools')) host.prepend(entry);
  else host.append(entry);

  const dialog = document.createElement('dialog');
  dialog.id = 'fts-project';
  dialog.setAttribute('aria-labelledby', 'project-title');
  document.body.append(dialog);

  // The dialog is built on demand so the photo never competes with the menu at startup.
  const svg = paths => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
  function build() {
    const goals = [
      [
        svg('<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
        x('Más lugares en el mapa', 'More spots on the map', 'Больше мест на карте'),
        x('Sumar food trucks y restaurantes familiares de otras ciudades y países.',
          'Add food trucks and family restaurants in more cities and countries.',
          'Добавить фудтраки и семейные кафе из других городов и стран.')
      ], [
        svg('<path d="M3 21 16 8m-8 8 1-5m3 1 5-1M6 18C-2 6 13 5 21 3c-1 9-2 23-15 15Z"/>'),
        x('Menos comida desperdiciada', 'Less food waste', 'Меньше еды на выброс'),
        x('Avisar a los vecinos cuando haya ofertas en las últimas porciones.',
          'Let neighbors know when the last few servings go on sale.',
          'Вовремя рассказывать соседям о скидках на последние порции.')
      ], [
        svg('<path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/><path d="M12 16c-6-4-2-7 0-5 2-2 6 1 0 5Z"/>'),
        x('Tu pedido de siempre', 'Your usual, faster', 'Заказ в одно касание'),
        x('Volver a poner tu platillo favorito en el carrito con un toque, tal como lo pediste.',
          'Put a favorite dish back in your cart with one tap, just the way you ordered it.',
          'Вернуть любимое блюдо в корзину и запомнить, что вы просили без лука.')
      ]
    ];
    dialog.innerHTML = `
      <div class="project-bar">
        <img src="./fts.svg?v=fts74" alt="" width="42" height="34">
        <strong id="project-title">${title}</strong>
        <button type="button" class="project-close" aria-label="${close}" autofocus>${svg('<path d="M6 6 18 18M6 18 18 6"/>')}</button>
      </div>
      <div class="project-scroll" tabindex="0" role="region" aria-label="Food Truck Stop">
        <div class="project-hero">
          <div class="project-art" aria-hidden="true">
            <img class="project-photo" src="./assets/truck.jpg" alt="">
          </div>
          <div class="project-copy">
            <h2>${x('¡Nos vemos en la ventanilla!', 'See you at the window!', 'Увидимся у окошка!')}</h2>
            <p>${x('Creamos Food Truck Stop para apoyar a los negocios del barrio. Le pides directo a quien cocina y cada negocio decide qué vende y a qué precio.',
                'We built Food Truck Stop for the neighborhood spots that know your order by heart. You order directly from the people who cook your food. They set their own menus and prices.',
                'Мы сделали Food Truck Stop для тех, кто любит местные кафе и фудтраки. Вы заказываете прямо у тех, кто готовит. Хозяин сам выбирает блюда и ставит цены.')}</p>
          </div>
        </div>
        <div class="project-body">
          <h3>${x('Nuestras metas', 'Our goals', 'Наши цели')}</h3>
          <ul>${goals.map(([icon,name,copy])=>`<li>${icon}<div><strong>${name}</strong><p>${copy}</p></div></li>`).join('')}</ul>
          <button type="button" class="project-support" aria-expanded="false" aria-controls="ways-to-help">
            ${svg('<path d="M12 21 3.8 13A5.8 5.8 0 0 1 12 4.8 5.8 5.8 0 0 1 20.2 13Z"/>')}
            ${x('Apoyar el proyecto','Support the project','Поддержать проект')}
          </button>
          <div id="ways-to-help" hidden>
            <p>${x('Ayúdanos a dar a conocer los negocios del barrio. Comparte el mapa con tus amigos.',
                 'Help neighbors discover local food trucks. Share the map with a friend.',
                 'Помогите местным кафе и фудтракам найти гостей. Поделитесь картой с друзьями.')}</p>
            <div class="project-actions">
              <button type="button" data-share>${x('Compartir el mapa','Share the map','Поделиться каталогом')}</button>
              <button type="button" data-copy>${x('Copiar enlace','Copy link','Скопировать ссылку')}</button>
            </div>
            <p class="project-status" role="status"></p>
            <p class="project-note"></p>
            <section class="project-tastings">
              <strong>${x('Para repartidores y clientes','For drivers and guests','Курьерам и гостям')}</strong>
              <p>${x('Comparte el mapa con los negocios de tu ruta. Revisa las invitaciones en el chat de cada lugar. El negocio decide cuántas muestras ofrece y cuándo.',
                  'Share the map with places on your route. Check each spot’s chat for tasting invites. The business sets the time and number of samples.',
                  'Расскажите о карте местным кафе. В чате каждой точки можно посмотреть приглашения на дегустации. Условия и количество порций определяет заведение.')}</p>
              <a data-tastings></a>
            </section>
          </div>
        </div>
      </div>`;
    const get = selector => dialog.querySelector(selector);
    get('.project-close').onclick = () => dialog.close();
    const support = get('.project-support'), ways = get('#ways-to-help');
    const status = get('.project-status'), share = get('[data-share]');
    const link = new URL('./directory.html',location.href);
    link.searchParams.set('lang',lang);
    link.hash = 'catalog';
    const note = get('.project-note');
    const locationId=new URLSearchParams(location.search).get('listing');
    const spot=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(locationId||'');
    const taste=get('[data-tastings]');
    taste.href=spot?'./messenger/?lang='+encodeURIComponent(lang)+'&listing='+locationId.toLowerCase()+'&channel=tastings':link.href;
    taste.textContent=spot?x('Ver degustaciones','See tastings','Посмотреть дегустации'):x('Elegir un lugar','Pick a spot','Выбрать заведение');
    if(previewSupport)contribution(ways);
    if(previewSupport){note.hidden=true}
    else if (oneTimeSupportUrl && new URL(oneTimeSupportUrl).protocol === 'https:') {
      const give = document.createElement('a');
      give.href = oneTimeSupportUrl;
      give.target = '_blank';
      give.rel = 'noopener noreferrer';
      give.textContent = x('Hacer un aporte único', 'Make a one-time contribution', 'Сделать разовый взнос');
      note.before(give);
      note.textContent = x('El aporte es voluntario y no afecta tu pedido.', 'Contributions are optional and separate from your order.', 'Взнос добровольный и не влияет на заказ.');
    } else {
      note.textContent = x('Compartir es gratis. Por ahora no aceptamos donaciones.', 'Sharing is free. We’re not taking donations yet.', 'Это бесплатно. Денежные переводы пока не подключены.');
    }
    const reveal = () => ways.scrollIntoView({block:'nearest'});
    function manual() {
      const field = document.createElement('input');
      field.type = 'text';
      field.readOnly = true;
      field.value = link.href;
      field.setAttribute('aria-label',x('Enlace al mapa','Map link','Ссылка на каталог'));
      status.replaceChildren(x('Copia este enlace','Copy this link','Скопируйте эту ссылку'),field);
      field.focus();
      field.select();
      reveal();
    }
    support.onclick = () => {
      ways.hidden = !ways.hidden;
      support.setAttribute('aria-expanded',String(!ways.hidden));
      status.replaceChildren();
      if (!ways.hidden) reveal();
    };
    if (typeof navigator.share !== 'function') share.hidden = true;
    share.onclick = async () => {
      status.replaceChildren();
      try { await navigator.share({title:'Food Truck Stop',url:link.href}); }
      catch (err) { if (err.name !== 'AbortError') manual(); }
    };
    get('[data-copy]').onclick = async () => {
      try {
        await navigator.clipboard.writeText(link.href);
        status.textContent = x('Enlace copiado', 'Link copied', 'Ссылка скопирована');
        reveal();
      } catch { manual(); }
    };
  }

  function open() {
    if (!dialog.childElementCount) build();
    if (dialog.open) return;
    dialog.querySelector('#ways-to-help').hidden = true;
    dialog.querySelector('.project-support').setAttribute('aria-expanded','false');
    dialog.showModal();
    dialog.querySelector('.project-scroll').scrollTop = 0;
    if(previewSupport){
      dialog.querySelector('.project-support').click();
      requestAnimationFrame(()=>{
        const target=dialog.querySelector('.project-scroll').clientHeight>=690?'.project-support':'.support-demo';
        dialog.querySelector(target).scrollIntoView({block:'start'});
      });
    }
  }
  entry.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== '#about') history.pushState({...history.state,ftsAbout:true},'','#about');
    open();
  };
  dialog.addEventListener('click', event => {if (event.target === dialog) dialog.close()});
  dialog.addEventListener('close', () => {
    if (dialog.open || location.hash !== '#about') return;
    if (history.state?.ftsAbout) history.back();
    else history.replaceState(history.state,'',location.pathname+location.search);
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#about') open();
    else if (dialog.open) dialog.close();
  });
  if (location.hash === '#about') requestAnimationFrame(() => {
    if (location.hash === '#about' && !document.querySelector('dialog[open]')) open();
  });
}
