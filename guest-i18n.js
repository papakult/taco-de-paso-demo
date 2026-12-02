const guestLanguage = (() => {
  const names={es:'Español',en:'English',ru:'Русский'};
  const locales={es:'es-US',en:'en-US',ru:'ru-RU'};
  const strings = {
    'Especial del día':['Today’s special','Акция дня'],
    'Los Ángeles, CA':['Los Angeles, CA','Лос-Анджелес, Калифорния'],
    'Se te antoja algo rico. Pídelo desde el cel.':['Craving a bite? Order from your phone.','Захотелось вкусного? Закажите с телефона.'],
    'Escoge lo que se te antoje y recógelo en la ventanilla.':['Pick your favorites and grab them at the window.','Выберите любимые блюда и заберите у окна выдачи.'],
    '{name}: {qty} en tu pedido.':['{name}: {qty} in your order.','{name}, количество в заказе: {qty}.'],
    'Volver a intentar':['Try again','Повторить'],
    'Menú en formato 16:9':['16:9 menu','Меню в формате 16:9'],
    'g':['g','г'],
    'Descargar PDF base':['Download base PDF','Скачать базовое меню PDF'],
    'El PDF base muestra los precios sin especial del día.':['The base PDF shows regular prices.','В базовом PDF указаны обычные цены.'],
    'Menú': ['Menu','Меню','菜单','메뉴'],
    'Sitio':['Site navigation','Навигация сайта','网站导航','사이트 탐색'],
    'Idioma':['Language','Язык','语言','언어'],
    'Tema oscuro':['Dark mode','Тёмная тема','深色模式','어두운 모드'],
    'Volver al tema claro':['Switch to light mode','Включить светлую тему','切换浅色模式','밝은 모드로 전환'],
    'Activar tema oscuro':['Switch to dark mode','Включить тёмную тему','开启深色模式','어두운 모드로 전환'],
    'Tacos para el antojo.':['Tacos worth craving.','Когда хочется тако.','想吃塔可，就来这里。','타코가 당기는 순간.'],
    'Pide desde el cel y recoge en la ventanilla.':['Order on your phone and pick up at the window.','Закажите с телефона и заберите у окна выдачи.','手机下单，到窗口取餐。','휴대폰으로 주문하고 창구에서 픽업하세요.'],
    'Ver el menú':['View menu','Смотреть меню','查看菜单','메뉴 보기'],
    'El menú':['The menu','Меню','菜单','메뉴'],
    'Fotos ilustrativas.':['Photos are illustrative.','Фото для примера.','图片仅供参考。','사진은 예시입니다.'],
    'Filtrar el menú':['Filter menu','Фильтровать меню','筛选菜单','메뉴 필터'],
    'Todo':['All','Всё','全部','전체'],
    'Tacos':['Tacos','Тако','塔可','타코'],
    'Quesadillas':['Quesadillas','Кесадильи','芝士饼','케사디야'],
    'Bebidas':['Drinks','Напитки','饮品','음료'],
    'Burritos':['Burritos','Буррито','墨西哥卷','부리토'],
    'Antojitos':['Mexican snacks','Мексиканские закуски','墨西哥小吃','멕시코 간식'],
    'Platos y combos':['Plates and combos','Блюда и комбо','主餐与套餐','메인 요리 및 세트'],
    'Tortas y cemitas':['Mexican sandwiches','Мексиканские сэндвичи','墨西哥三明治','멕시코 샌드위치'],
    'Más del menú':['More from the menu','Другие блюда','更多菜品','기타 메뉴'],
    'Otros':['Other items','Прочее','其他','기타'],
    'Ver detalles':['View details','Подробнее','查看详情','자세히 보기'],
    'Ver nutrición':['View nutrition','Пищевая ценность','查看营养','영양 정보'],
    'Ver detalles de {name}':['View details for {name}','Подробнее о блюде {name}','查看{name}的详情','{name} 자세히 보기'],
    'Agregar al carrito':['Add to order','В корзину','加入订单','주문에 추가'],
    'Agregar al carrito: {name}':['Add {name} to order','В корзину: {name}','将{name}加入订单','{name} 주문에 추가'],
    'Agregado':['Added','Добавлено','已加入','추가됨'],
    'En la ventanilla':['Pickup window','Окно выдачи','取餐窗口','픽업 창구'],
    'Horario por confirmar.':['Hours to be confirmed.','Часы работы уточняются.','营业时间待确认。','영업시간 확인 중입니다.'],
    'Menú en PDF':['PDF menu','Меню в PDF','PDF 菜单','PDF 메뉴'],
    'Formatos del menú':['Menu formats','Форматы меню'],
    'Menú para TV':['TV menu','Меню для ТВ','电视菜单','TV 메뉴'],
    'Órdenes por teléfono':['Phone orders','Заказы по телефону','电话订餐','전화 주문'],
    'Servicio de taquizas':['Taco catering','Кейтеринг с тако','塔可餐饮服务','타코 케이터링'],
    'Llamar':['Call','Позвонить'],
    'Escribir por WhatsApp':['Message on WhatsApp','Написать в WhatsApp'],
    'Volver arriba':['Back to top','Наверх','返回顶部','맨 위로'],
    'Panel del dueño':['Owner dashboard','Кабинет владельца','店主管理面板','점주 대시보드'],
    'Vista previa':['Preview','Предпросмотр','预览','미리보기'],
    'Vista previa del editor · Cambios de este navegador':['Editor preview · Changes from this browser','Предпросмотр · Правки из этого браузера','编辑预览 · 此浏览器中的更改','편집 미리보기 · 이 브라우저에서 변경됨'],
    'No pudimos comprobar los precios actuales. Confírmalos en la ventanilla.':['Current prices are unavailable. Confirm them at the window.','Цены не удалось проверить. Уточните их у окна выдачи.','无法确认当前价格，请到取餐窗口核实。','현재 가격을 확인할 수 없습니다. 창구에서 확인해 주세요.'],
    'Fotos de portada':['Cover photos','Фото на главной','封面照片','표지 사진'],
    'Foto de portada del menú':['Menu cover photo','Фото на обложке меню','菜单封面照片','메뉴 표지 사진'],
    'Foto de portada {n}':['Cover photo {n}','Фото на главной № {n}','封面照片 {n}','표지 사진 {n}'],
    'Foto anterior':['Previous photo','Предыдущее фото','上一张','이전 사진'],
    'Siguiente foto':['Next photo','Следующее фото','下一张','다음 사진'],
    'Pausar fotos':['Pause photos','Приостановить фото','暂停轮播','사진 일시정지'],
    'Reproducir fotos':['Play photos','Запустить фото','播放轮播','사진 재생'],
    'Mi pedido':['My order','Мой заказ','我的订单','내 주문'],
    'Tu pedido':['Your order','Ваш заказ','您的订单','주문 내역'],
    'Cerrar':['Close','Закрыть','关闭','닫기'],
    'Cerrar información nutricional':['Close nutrition details','Закрыть пищевую ценность','关闭营养信息','영양 정보 닫기'],
    'Volver al menú':['Back to menu','Назад в меню','返回菜单','메뉴로 돌아가기'],
    'Actualizar menú':['Refresh menu','Обновить меню','刷新菜单','메뉴 새로고침'],
    'Ubicación de la ventanilla':['Pickup window location','Место выдачи','取餐窗口的位置','픽업 창구 위치'],
    'Recoge en la ventanilla':['Pick up at the window','Заберите у окна выдачи','请到窗口取餐','창구에서 픽업하세요'],
    'Quitar una porción de {name}':['Remove one serving of {name}','Убрать одну порцию: {name}','减少一份{name}','{name} 한 인분 빼기'],
    'Agregar una porción de {name}':['Add one serving of {name}','Добавить одну порцию: {name}','增加一份{name}','{name} 한 인분 추가'],
    'Total de muestra':['Sample total','Пробная сумма','示例合计','예시 합계'],
    'Mandar pedido de prueba':['Place test order','Отправить пробный заказ','提交测试订单','테스트 주문 보내기'],
    'Agrega algo del menú y aquí aparecerá tu pedido.':['Add something from the menu to start your order.','Добавьте блюдо из меню, чтобы собрать заказ.','从菜单中添加菜品以开始点餐。','메뉴에서 음식을 선택해 주문을 시작하세요.'],
    'Ingredientes':['Ingredients','Ингредиенты','配料','재료'],
    'Ingredientes por confirmar.':['Ingredients to be confirmed.','Состав уточняется.','配料待确认。','재료 확인 중입니다.'],
    'Proteína':['Protein','Белки','蛋白质','단백질'],
    'Grasa':['Fat','Жиры','脂肪','지방'],
    'Carbohidratos':['Carbs','Углеводы','碳水化合物','탄수화물'],
    'Calorías':['Calories','Калории','热量','칼로리'],
    'Calorías totales':['Total calories','Всего калорий','总热量','총 칼로리'],
    'Por porción':['Per serving','На порцию','每份','1인분 기준'],
    'Estimación de muestra. La receta y el tamaño de la porción pueden variar.':['Sample estimate. Recipes and serving sizes may vary.','Примерная оценка. Рецепт и размер порции могут различаться.','数据为估算值，配方和份量可能有所不同。','예상 수치입니다. 조리법과 양은 달라질 수 있습니다.'],
    'Mandando el pedido…':['Sending order…','Отправляем заказ…','正在提交订单…','주문을 보내는 중…'],
    'Platillos del pedido':['Ordered items','Блюда в заказе','已点菜品','주문한 메뉴'],
    'Pedido simulado. Folio {id}.':['Test order. Reference {id}.','Пробный заказ. Номер {id}.','测试订单，编号 {id}。','테스트 주문 번호 {id}.'],
    'El menú cambió o está sin conexión. Actualiza y revisa los precios.':['The menu changed or is offline. Refresh it and check prices.','Меню изменилось или недоступно. Обновите страницу и проверьте цены.','菜单已更新或离线，请刷新并核对价格。','메뉴가 변경되었거나 연결이 끊겼습니다. 새로고침 후 가격을 확인하세요.'],
    'No se pudo registrar el pedido. Vuelve a intentar.':['Could not place the order. Try again.','Не удалось оформить заказ. Попробуйте ещё раз.','无法提交订单，请重试。','주문을 보낼 수 없습니다. 다시 시도하세요.'],
    'El demo no se pudo abrir.':['The demo could not load.','Не удалось открыть демо.','无法加载演示。','데모를 열 수 없습니다.'],
    'Página {n}':['Page {n}','Страница {n}','第 {n} 页','{n}페이지'],
    '{n} páginas · A4':['{n} pages · A4','Страниц A4: {n}','{n} 页 · A4','{n}페이지 · A4'],
    'Descargar PDF':['Download PDF','Скачать PDF','下载 PDF','PDF 다운로드'],
    'Hora local':['Local time','Местное время','当地时间','현지 시간'],
    'Clima no disponible':['Weather unavailable','Погода недоступна','天气暂不可用','날씨 정보 없음'],
    'Día de la Independencia':['Independence Day','День независимости США','美国独立日','미국 독립기념일'],
    'Día de Acción de Gracias':['Thanksgiving','День благодарения','感恩节','추수감사절'],
    'Precios de muestra en USD':['Sample prices in USD','Пробные цены в USD','美元示例价格','예시 가격(USD)'],
    'Escanea para ver el menú':['Scan to open the menu','Сканируйте, чтобы открыть меню','扫码查看菜单','스캔하여 메뉴 보기'],
    'Código QR del menú':['Menu QR code','QR-код меню','菜单二维码','메뉴 QR 코드'],
    'Menú de muestra · Precios en USD':['Sample menu · Prices in USD','Пробное меню · Цены в USD','示例菜单 · 美元价格','예시 메뉴 · USD 가격'],
    'Página {n} de {total}':['Page {n} of {total}','Страница {n} из {total}','第 {n} 页，共 {total} 页','{total}페이지 중 {n}페이지'],
    'Pantalla completa':['Full screen','Полный экран','全屏','전체 화면'],
    'Salir de pantalla completa':['Exit full screen','Выйти из полного экрана','退出全屏','전체 화면 종료'],
    'El menú mantiene el formato 16:9. Usa la pantalla completa del navegador si está disponible.':['The menu stays in 16:9. Use the browser’s full-screen option if available.','Меню остаётся в формате 16:9. Можно включить полный экран в браузере.','菜单保持 16:9；如浏览器支持，可开启全屏。','메뉴는 16:9를 유지합니다. 가능한 경우 브라우저 전체 화면을 사용하세요.'],
    'Anterior':['Previous','Назад','上一页','이전'],
    'Siguiente':['Next','Далее','下一页','다음'],
    'No se pudo cargar el menú. Recarga la página.':['Could not load the menu. Refresh the page.','Меню не загрузилось. Обновите страницу.','菜单加载失败，请刷新。','메뉴를 불러오지 못했습니다. 새로고침하세요.'],
    'Imprimir / Guardar PDF':['Print / Save PDF','Печать / Сохранить PDF','打印 / 保存 PDF','인쇄 / PDF 저장'],
    'Menú para imprimir':['Print menu','Меню для печати','打印菜单','인쇄용 메뉴'],
    'Aún no hay platillos para imprimir.':['There are no dishes to print yet.','Пока нет блюд для печати.','暂无可打印菜品。','아직 인쇄할 메뉴가 없습니다.'],
  };
  const requested=new URLSearchParams(location.search).get('lang');
  let saved;
  try{saved=localStorage.getItem('taco-guest-language')}catch{}
  const code=Object.hasOwn(names,requested)?requested:Object.hasOwn(names,saved)?saved:'es';
  const index=['en','ru'].indexOf(code);
  const tr=(message,params={})=>(strings[message]?.[index]??message).replace(/\{(\w+)\}/g,(token,key)=>Object.hasOwn(params,key)?String(params[key]):token);
  const link=source=>{
    const target=new URL(source,location.href);
    target.searchParams.set('lang',code);
    return target.href;
  };
  function use(next){
    if(!Object.hasOwn(names,next))return;
    try{localStorage.setItem('taco-guest-language',next)}catch{}
    const target=new URL(location.href);
    target.searchParams.set('lang',next);
    location.assign(target);
  }
  document.documentElement.lang=locales[code];
  return {code,locale:locales[code],names,tr,link,use};
})();
