/* Formatting preferences stay on this screen. Price, stock, QR and the print action
   remain owned by the live menu. Works as a deferred script or a WKUserScript. */
(() => {
  'use strict';
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  if (!local && location.origin !== 'https://papakult.github.io') return;
  const part = location.pathname.match(local ? /\/(tv|print-live)\.html$/ : /^\/taco-de-paso-demo\/v3\/(tv|print-live)\.html$/);
  if (!part) return;
  const args = new URLSearchParams(location.search);
  const key = 'fts3:formats:' + (args.get('listing') || (args.has('draftView')?'draft':'07')) + ':';
  function choose(id,title,entries,select) {
    const label = document.createElement('label');
    label.className = 'format31-choice';
    label.textContent = title;
    const el = select || document.createElement('select');
    el.id = id;
    el.setAttribute('aria-label',title);
    if (!select) {
      for(const [value,name] of Object.entries(entries)) el.add(new Option(name,value));
      try {
        const previous = localStorage.getItem(key+id);
        if (previous && Object.hasOwn(entries,previous)) el.value = previous;
      } catch {}
      el.addEventListener('change',()=>{try{localStorage.setItem(key+id,el.value)}catch{}});
    } else {
      for (const option of el.options) if (entries[option.value]) option.text = entries[option.value];
      el.before(label);
    }
    label.append(el);
    return label;
  }
  function style(doc,id) {
    const s = doc.createElement('style');
    s.id = id;
    doc.head.append(s);
    return s;
  }
  const controls = `
    @media screen {
      .print-nav,#tv-shell .tv-toolbar {gap:8px 12px;padding:.5rem;align-items:center}
      .format31-choice {display:grid;gap:4px;text-align:start;color:inherit;min-width:0;font:650 .78rem/1.15 system-ui}
      .format31-choice select,.print-nav .format31-choice select {
        font:600 1rem/1.2 system-ui;cursor:pointer;min-height:44px;height:44px;
        padding:.4rem 21px .4rem 7px;color:#193b2c;appearance:none;-webkit-appearance:none;
        background:linear-gradient(45deg,transparent 50%,#193b2c 50%) right 12px center/5px 5px no-repeat,
                   linear-gradient(135deg,#193b2c 50%,transparent 50%) right 7px center/5px 5px no-repeat,white;
        border:1px solid #aaa090;border-radius:10px;max-width:100%;min-width:0
      }
      @media(max-width:590px) {
        #tv-shell .tv-toolbar,.print-nav {gap:6px;justify-content:center}
        .print-nav .format31-choice select {width:100%}
        .print-nav .format31-choice {flex:1 0 33%}
        #tv-shell .tv-toolbar .format31-choice {order:5;flex:1 0 30%;max-width:32%}
        #tv-shell .tv-toolbar .format31-choice select {font-size:clamp(13px,4vw,16px)}
        #tv-shell .tv-toolbar #tv-full {min-height:44px;font-size:.87rem;flex:1}
        #tv-shell .tv-toolbar:has(.tv-exit[hidden]) #tv-full {flex-basis:75%}
      }
    }
    @media print {.format31-choice {display:none!important}}
  `;
  function paperSizes(paper) {
    const letter = paper === 'letter';
    const w = letter?'215.9mm':'210mm', h = letter?'279.4mm':'297mm';
    return `
      @page {size:${letter?'letter':'A4'} portrait;margin:0}
      @media print, screen and (min-width:835px) {
        :is(#print-main,#guest-print-root) .page {
          box-sizing:border-box;width:${w};max-width:100%;height:calc(${h} - 1mm);min-height:0;
          padding:6mm 7mm;color-scheme:light;color:#172e24;background:white;
        }
        :is(#print-main,#guest-print-root) .print-grid {
          min-height:0;flex:1 1 0;grid-auto-rows:minmax(0,1fr);
        }
        :is(#print-main,#guest-print-root) :is(.print-header,.print-footer,h1) {flex:none}
        :is(#print-main,#guest-print-root) .page .print-item {min-height:0;align-content:stretch}
        :is(#print-main,#guest-print-root) .page.sheet:not(.short-menu) .print-item {
          grid-template-rows:3.5mm minmax(0,1fr) auto 3.8mm;padding:.4mm;
        }
        :is(#print-main,#guest-print-root) .sheet:not(.short-menu) .print-photo {max-height:17mm;align-self:center}
        :is(#print-main,#guest-print-root) .large:not(.short-menu) .print-item {
          grid-template-rows:4.5mm minmax(0,1fr) auto 5mm auto;padding:1mm;
        }
        :is(#print-main,#guest-print-root) .large:not(.short-menu) .print-item h2 {font-size:12pt}
        :is(#print-main,#guest-print-root) .large:not(.short-menu) .print-number {min-height:4.5mm}
        :is(#print-main,#guest-print-root) .short-menu .print-item {
          grid-template-rows:5mm minmax(0,1fr) auto 7mm auto;
        }
        :is(#print-main,#guest-print-root) .short-menu.sheet .print-photo {max-height:36mm}
        :is(#print-main,#guest-print-root) .page:is(.large,.short-menu) .print-description {
          display:block;overflow:visible;-webkit-line-clamp:unset;font-size:8.8pt;max-width:none;
        }
        :is(#print-main,#guest-print-root) .page .print-photo {min-width:0;min-height:0;overflow:hidden}
        :is(#print-main,#guest-print-root) .page .print-photo img {object-fit:contain;max-height:100%;max-width:100%}
      }
      @media print {
        :is(#print-main,#guest-print-root) .page {margin:0;max-width:none;break-after:page}
        :is(#print-main,#guest-print-root) .page:last-child {break-after:auto}
      }
    `;
  }
  function printPrefs(t,css) {
    const format = document.querySelector('#format');
    if (!format) return;
    const paper = choose('fts-paper',t('Бумага','Paper','Papel'),{a4:'A4',letter:'Letter'});
    const size = choose('format',t('Фото','Photos','Fotos'),{sheet:t('Компактно','Compact','Compactas'),large:t('Крупно','Large','Grandes')},format);
    size.before(paper);
    const select = paper.querySelector('select');
    // Safari prints a duplicate of the sheets in the host document when the guest
    // viewer is open. Apply the identical page size there only for this viewer.
    const frame = window.frameElement;
    let hostStyle;
    if (frame?.closest('dialog.guest-view')) {
      const doc = frame.ownerDocument;
      doc.getElementById('fts-paper-host')?.remove();
      hostStyle = style(doc,'fts-paper-host');
      hostStyle.media = 'print';
      const cleanup = () => {hostStyle.remove();observer.disconnect()};
      const observer = new MutationObserver(()=>{if (!frame.isConnected) cleanup()});
      observer.observe(frame.parentElement,{childList:true});
      window.addEventListener('pagehide',cleanup,{once:true});
    }
    function apply(){
      const sizing = paperSizes(select.value);
      css.textContent = controls + sizing;
      if (hostStyle) hostStyle.textContent = sizing;
    }
    select.onchange = apply;
    apply();
  }
  const screen = `
    #tv-shell #tv-stage {
      aspect-ratio:16/9;
      --type:1.78cqw;--art:10.5cqw;
      --scale:1;--photo-scale:1;
    }
    #tv-shell #tv-stage[data-direction=tall] {
      aspect-ratio:9/16;width:min(100%,max(175px,calc((100svh - 210px)*9/16)));
      grid-template-rows:10% 78% 12%;
      --type:4.1cqw;--art:26cqw;
    }
    #tv-shell:fullscreen #tv-stage[data-direction=tall] {width:min(100vw,calc(100svh*9/16))}
    #tv-shell #tv-stage[data-type=large] {--scale:1.25}
    #tv-shell #tv-stage[data-photo=small] {--photo-scale:.7}
    #tv-shell #tv-stage[data-photo=large] {--photo-scale:1.22}
    #tv-stage .tv-sections {grid-template-rows:minmax(0,1fr);gap:1cqw}
    #tv-stage .tv-section {
      grid-row:auto;min-height:0;display:flex;flex-direction:column;align-items:stretch;
      justify-content:center;overflow-wrap:anywhere;--fit:1;
    }
    #tv-stage .tv-section-photo {height:calc(var(--art) * var(--photo-scale));min-height:3cqw;flex:0 1 auto}
    #tv-stage .tv-category {font-size:calc(var(--type)*.86*var(--scale)*var(--fit));letter-spacing:.03em;margin:.5cqw 0}
    #tv-stage .tv-line {
      font-size:calc(var(--type)*var(--scale)*var(--fit));
      line-height:1.1;padding:.42cqw 0;gap:.5cqw;flex:none;align-items:center;
    }
    #tv-stage .tv-line small {font-size:.7em}
    #tv-stage .tv-line b {font-size:1.025em}
    #tv-stage[data-direction=tall] .tv-sections {
      grid-template-columns:100%;grid-template-rows:repeat(var(--columns),minmax(0,1fr));gap:1.7cqw;padding:2cqw;
    }
    #tv-stage[data-direction=tall] .tv-section {
      display:grid;grid-template-rows:repeat(4,auto);grid-template-columns:calc(var(--art)*var(--photo-scale)) minmax(0,1fr);
      gap:.6cqw 2cqw;align-content:center;padding:1.5cqw 2cqw;border-radius:2.2cqw;
    }
    #tv-stage[data-direction=tall] .tv-section:not(:has(.tv-section-photo)) {grid-template-columns:minmax(0,1fr)}
    #tv-stage[data-direction=tall] .tv-section-photo {grid-column:1;grid-row:1/-1;align-self:center}
    #tv-stage[data-direction=tall] .tv-heading h1 {font-size:6.2cqw;line-height:1.1}
    #tv-stage[data-direction=tall] .tv-heading p {font-size:2.4cqw}
    #tv-stage[data-direction=tall] .tv-footer b {font-size:3.3cqw}
    #tv-stage[data-direction=tall] .tv-footer small {font-size:2.2cqw}
    #tv-stage[data-direction=tall] .tv-line {padding:.72cqw 0}
  `;
  function tvPrefs(t,css) {
    const board = document.getElementById('tv-stage');
    const bar = document.querySelector('.tv-toolbar');
    if(!board || !bar) return;
    css.textContent = controls + screen;
    const direction = choose('fts-tv-direction',t('Экран','Screen','Pantalla'),{wide:'16:9',tall:'9:16'});
    const large = t('Крупно','Large','Grande');
    const size = choose('fts-tv-type',t('Текст','Text','Texto'),{normal:t('Обычно','Normal','Normal'),large});
    const art = choose('fts-tv-photo',t('Фото','Photo','Foto'),{normal:t('Обычно','Normal','Normal'),small:t('Мелко','Small','Pequeña'),large});
    bar.querySelector('span')?.remove();
    bar.querySelector('#tv-full').before(direction,size,art);
    function fit(){
      if (!board.clientWidth) return;
      for (const section of board.querySelectorAll('.tv-section')) {
        section.style.removeProperty('--fit');
        for(let percent=95;percent>=45 && (section.scrollHeight>section.clientHeight+1 || section.scrollWidth>section.clientWidth+1);percent-=5)
          section.style.setProperty('--fit',String(percent/100));
      }
    }
    const notice = document.querySelector('#tv-notice');
    function ratio(){
      const aspect = board.dataset.direction === 'tall' ? '9:16' : '16:9';
      board.setAttribute('aria-label',t('Меню','Menu','Menú')+' '+aspect);
      if (/16:9|9:16/.test(notice.textContent) && !notice.textContent.includes(aspect))
        notice.textContent = notice.textContent.replace(/16:9|9:16/,aspect);
    }
    for(const [label,key] of [[direction,'direction'],[size,'type'],[art,'photo']]){
      const el=label.querySelector('select');
      el.onkeydown=e=>e.stopPropagation();
      el.onchange=()=>{board.dataset[key]=el.value;ratio();fit()};
      el.onchange();
    }
    new MutationObserver(ratio).observe(notice,{childList:true});
    new MutationObserver(fit).observe(board,{childList:true});
    new ResizeObserver(fit).observe(board);
    document.fonts.ready.then(fit);
  }
  function init(){
    if (document.getElementById('formats31-css')) return;
    const locale = (document.querySelector('.view-language')?.value || args.get('lang') || document.documentElement.lang).slice(0,2);
    const t = (ru,en,es)=>locale==='ru'?ru:locale==='en'?en:es;
    const css = style(document,'formats31-css');
    if (part[1] === 'tv') tvPrefs(t,css);
    else printPrefs(t,css);
  }
  if (document.readyState === 'loading' ||
      (document.readyState === 'interactive' && !document.querySelector('#format option,.tv-toolbar .view-language')))
    document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
