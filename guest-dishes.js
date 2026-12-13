/* Built-in menu translations. Owner-entered descriptions are retained verbatim. */
const guestDishes = (() => {
  const rows = `
ej-aguas|Agua fresca|Pineapple fruit drink served over ice.|Фруктовый напиток со льдом, здесь ананасовый.|菠萝果饮，加冰供应。|파인애플 과일 음료에 얼음을 넣어 제공합니다.
ej-cemita|Cemita|Sesame bun with meat, avocado and cheese.|Булочка с кунжутом, мясом, авокадо и сыром.|芝麻面包夹肉、牛油果和芝士。|참깨 번에 고기, 아보카도, 치즈를 넣은 샌드위치입니다.
ej-sopes|Sopes|Thick corn rounds with beans, meat, lettuce and fresh cheese.|Толстые кукурузные лепёшки с фасолью, мясом, салатом и свежим сыром.|厚玉米饼搭配豆子、肉、生菜和鲜芝士。|두꺼운 옥수수 반죽에 콩, 고기, 양상추, 프레시 치즈를 올렸습니다.
ej-birriaplate|Beef Birria Plate|Shredded beef in its juices with rice and beans.|Томлёная говядина в собственном соку с рисом и фасолью.|手撕炖牛肉配原汁、米饭和豆子。|육즙에 익힌 찢은 소고기에 밥과 콩을 곁들입니다.
ej-chicharron|Chicharrón in Green Salsa|Pork rinds simmered in green salsa, served with rice and beans.|Свиные шкварки в зелёной сальсе с рисом и фасолью.|青莎莎酱炖炸猪皮，配米饭和豆子。|그린 살사에 조린 돼지껍질에 밥과 콩을 곁들입니다.
ej-asadaplate|Carne Asada Plate|Chopped grilled beef with rice, beans and salsa.|Рубленая говядина на гриле с рисом, фасолью и сальсой.|切碎的烤牛肉配米饭、豆子和莎莎酱。|잘게 썬 구운 소고기에 밥, 콩, 살사를 곁들입니다.
ej-tacocombo|Taco Combo|Meat tacos on corn tortillas with rice and beans.|Тако с мясом в кукурузных лепёшках, с рисом и фасолью.|玉米饼肉塔可配米饭和豆子。|옥수수 토르티야 고기 타코에 밥과 콩을 곁들입니다.
ej-mulita|Mulita|Meat and melted cheese between two crisp corn tortillas.|Мясо и расплавленный сыр между двумя хрустящими кукурузными лепёшками.|两张酥香玉米饼夹肉和融化芝士。|바삭하게 구운 옥수수 토르티야 두 장 사이에 고기와 녹인 치즈를 넣었습니다.
ej-quesacombo|Quesadilla Combo|Griddled quesadilla with rice and beans.|Поджаренная кесадилья с рисом и фасолью.|煎烤芝士饼配米饭和豆子。|노릇하게 구운 케사디야에 밥과 콩을 곁들입니다.
ej-burrito|Burrito|Flour tortilla wrapped around meat, rice and beans.|Пшеничная лепёшка с мясом, рисом и фасолью.|面粉饼卷肉、米饭和豆子。|밀가루 토르티야에 고기, 밥, 콩을 넣어 말았습니다.
ej-alambres|Alambres|Griddled meat, onion and bell pepper topped with melted cheese.|Мясо с жареным луком, сладким перцем и расплавленным сыром.|铁板肉、洋葱和彩椒，上面覆融化芝士。|철판에 구운 고기, 양파, 피망에 녹인 치즈를 올렸습니다.
ej-vaso|Beef Birria Cup|Birria broth with shredded beef, served in a cup.|Бульон для биррии с томлёной говядиной. Подаётся в стакане.|杯装比里亚汤，配手撕牛肉。|찢은 소고기를 넣은 비리아 국물을 컵에 담았습니다.
ej-torta|Torta|Toasted telera roll with meat, lettuce, tomato and avocado.|Тостированная булочка телера с мясом, салатом, помидором и авокадо.|烤特莱拉面包夹肉、生菜、番茄和牛油果。|구운 텔레라 빵에 고기, 양상추, 토마토, 아보카도를 넣었습니다.
ej-veggie|Vegetable Tacos|Corn tortillas with sautéed mushrooms, bell peppers and onion.|Кукурузные лепёшки с обжаренными грибами, сладким перцем и луком.|玉米饼配炒蘑菇、彩椒和洋葱。|옥수수 토르티야에 볶은 버섯, 피망, 양파를 넣었습니다.
ej-birriaquesadilla|Beef Birria Quesadilla|Griddled flour tortilla with beef birria and melted cheese.|Поджаренная пшеничная лепёшка с биррией из говядины и расплавленным сыром.|煎烤面粉饼夹炖牛肉和融化芝士。|노릇하게 구운 밀가루 토르티야에 소고기 비리아와 녹인 치즈를 넣었습니다.
ej-huaraches|Huaraches|Oval corn masa with beans, lettuce, salsa and fresh cheese.|Продолговатая кукурузная лепёшка с фасолью, салатом, сальсой и свежим сыром.|椭圆玉米饼配豆子、生菜、莎莎酱和鲜芝士。|길쭉한 옥수수 반죽에 콩, 양상추, 살사, 프레시 치즈를 올렸습니다.
ej-dorados|Crispy Taquitos|Rolled, fried corn tortillas topped with lettuce and cheese.|Жареные рулетики из кукурузных лепёшек с салатом и сыром.|油炸玉米饼卷，撒生菜和芝士。|옥수수 토르티야를 말아 튀긴 뒤 양상추와 치즈를 올렸습니다.
ej-nachos|Carne Asada Nachos|Tortilla chips with grilled beef, melted cheese and guacamole.|Кукурузные чипсы с говядиной на гриле, расплавленным сыром и гуакамоле.|玉米片配烤牛肉、融化芝士和牛油果酱。|토르티야 칩에 구운 소고기, 녹인 치즈, 과카몰리를 올렸습니다.
ej-fries|Carne Asada Fries|Fries topped with grilled beef, cheese and guacamole.|Картофель фри с говядиной на гриле, сыром и гуакамоле.|薯条配烤牛肉、芝士和牛油果酱。|감자튀김에 구운 소고기, 치즈, 과카몰리를 올렸습니다.
ej-quesadilla|Quesadilla|Griddled flour tortilla filled with melted cheese.|Пшеничная лепёшка, поджаренная на плите, с расплавленным сыром.|铁板煎面粉饼夹融化芝士。|밀가루 토르티야에 녹인 치즈를 넣어 철판에 구웠습니다.
ej-tacos|Meat Tacos|Corn tacos with chopped meat, onion and cilantro. The sample uses grilled beef.|Тако с рубленым мясом, луком и кинзой. В примере говядина на гриле.|玉米饼夹碎肉、洋葱和香菜，示例使用烤牛肉。|옥수수 타코에 다진 고기, 양파, 고수를 넣었습니다. 예시에는 구운 소고기가 들어갑니다.
ej-birriadorados|Crispy Beef Birria Tacos|Crisp corn tortillas with beef birria, onion and cilantro.|Хрустящие кукурузные лепёшки с биррией из говядины, луком и кинзой.|酥脆玉米饼夹炖牛肉、洋葱和香菜。|바삭한 옥수수 토르티야에 소고기 비리아, 양파, 고수를 넣었습니다.
ej-doradoscombo|Crispy Taquito Combo|Crispy taquitos with lettuce and cheese, served with rice and beans.|Хрустящие такитос с салатом и сыром, с рисом и фасолью.|酥脆塔基托配生菜、芝士、米饭和豆子。|바삭한 타키토에 양상추와 치즈를 올리고 밥과 콩을 곁들입니다.
ej-quesabirria|Quesabirria|Crispy birria tacos with melted cheese and consommé for dipping.|Хрустящие тако с биррией и расплавленным сыром. Подаются с бульоном.|酥脆比里亚塔可夹融化芝士，配蘸用清汤。|바삭한 비리아 타코에 녹인 치즈를 넣고 찍어 먹는 국물을 곁들입니다.
tacos|Tacos al Pastor|Three tacos with pineapple, onion and cilantro.|Три тако с ананасом, луком и кинзой.|三份塔可，搭配菠萝、洋葱和香菜。|파인애플, 양파, 고수를 넣은 타코 세 개입니다.
asada|Carne Asada Tacos|Grilled beef, onion, cilantro and red salsa.|Говядина на гриле, лук, кинза и красная сальса.|烤牛肉、洋葱、香菜和红莎莎酱。|구운 소고기, 양파, 고수, 레드 살사가 들어갑니다.
pollo|Chicken Tacos|Griddled chicken with green salsa, onion and cilantro.|Курица на гриле с зелёной сальсой, луком и кинзой.|铁板鸡肉配青莎莎酱、洋葱和香菜。|철판에 구운 닭고기에 그린 살사, 양파, 고수를 넣었습니다.
hongos|Mushroom Tacos|Sautéed mushrooms with onion, cilantro and green salsa.|Обжаренные грибы с луком, кинзой и зелёной сальсой.|炒蘑菇配洋葱、香菜和青莎莎酱。|볶은 버섯에 양파, 고수, 그린 살사를 넣었습니다.
birria|Birria Quesadilla|Griddled tortilla, melted cheese and a small cup of consommé.|Поджаренная лепёшка, расплавленный сыр и чашка бульона.|煎烤饼夹融化芝士，配一小杯清汤。|노릇하게 구운 토르티야에 녹인 치즈를 넣고 작은 국물 컵을 곁들입니다.
queso|Cheese Quesadilla|Griddled flour tortilla with Oaxaca cheese.|Поджаренная пшеничная лепёшка с сыром Оахака.|煎烤面粉饼夹瓦哈卡芝士。|밀가루 토르티야에 오아하카 치즈를 넣어 구웠습니다.
burrito|Carne Asada Burrito|Grilled beef, rice and beans in a flour tortilla.|Говядина на гриле, рис и фасоль в пшеничной лепёшке.|面粉饼卷烤牛肉、米饭和豆子。|밀가루 토르티야에 구운 소고기, 밥, 콩을 넣었습니다.
elote|Esquites|Corn in a cup with cotija, chile, mayonnaise and lime.|Кукуруза в стакане с сыром котиха, чили, майонезом и лаймом.|杯装玉米配科蒂哈芝士、辣椒、蛋黄酱和青柠。|컵에 담은 옥수수에 코티하 치즈, 칠리, 마요네즈, 라임을 넣었습니다.
horchata|House Horchata|Chilled horchata with cinnamon. 473 mL.|Охлаждённая орчата с корицей. 473 мл.|冰欧洽塔饮料，加入肉桂。473 毫升。|계피를 넣은 차가운 오르차타입니다. 473mL.
jamaica|Hibiscus Agua fresca|Chilled hibiscus drink served over ice.|Напиток из гибискуса со льдом.|冰镇洛神花饮料，加冰供应。|히비스커스 음료에 얼음을 넣어 제공합니다.
ej-champurrado-chocolate|Hot Chocolate Champurrado|Hot chocolate-flavored drink. 473 mL.|Горячий напиток со вкусом шоколада. 473 мл.|热巧克力玉米饮，473 毫升。|따뜻한 초콜릿 옥수수 음료. 473mL.
ej-champurrado-vainilla|Hot Vanilla Champurrado|Hot vanilla-flavored drink. 473 mL.|Горячий напиток со вкусом ванили. 473 мл.|热香草玉米饮，473 毫升。|따뜻한 바닐라 옥수수 음료. 473mL.`.trim().split('\n').map(x=>x.split('|'));
  const index=['en','ru','zh','ko'].indexOf(guestLanguage.code);
  const translations=new Map(rows.map(([id,en,...descriptions])=>[id,{en,description:descriptions[index]}]));
  const ingredientWords=`
Agua|Water|Вода|水|물
Leche|Milk|Молоко|牛奶|우유
Azúcar|Sugar|Сахар|糖|설탕
Chocolate|Chocolate|Шоколад|巧克力|초콜릿
Vainilla|Vanilla|Ваниль|香草|바닐라
Canela|Cinnamon|Корица|肉桂|계피
Flor de jamaica|Hibiscus|Гибискус|洛神花|히비스커스
Hielo|Ice|Лёд|冰|얼음
Pan con ajonjolí|Sesame bun|Булочка с кунжутом|芝麻面包|참깨 번
Carne|Meat|Мясо|肉|고기
Aguacate|Avocado|Авокадо|牛油果|아보카도
Queso|Cheese|Сыр|芝士|치즈
Masa de maíz|Corn masa|Кукурузное тесто|玉米面团|옥수수 반죽
Frijoles|Beans|Фасоль|豆子|콩
Lechuga|Lettuce|Листовой салат|生菜|양상추
Queso fresco|Fresh cheese|Свежий сыр|鲜芝士|프레시 치즈
Birria de res|Beef birria|Биррия из говядины|比里亚炖牛肉|소고기 비리아
Arroz|Rice|Рис|米饭|밥
Chicharrón|Pork rinds|Свиные шкварки|炸猪皮|돼지껍질
Salsa verde|Green salsa|Зелёная сальса|青莎莎酱|그린 살사
Carne asada|Grilled beef|Говядина на гриле|烤牛肉|구운 소고기
Salsa|Salsa|Сальса|莎莎酱|살사
Tortillas de maíz|Corn tortillas|Кукурузные лепёшки|玉米饼|옥수수 토르티야
Quesadilla|Quesadilla|Кесадилья|芝士饼|케사디야
Tortilla de harina|Flour tortilla|Пшеничная лепёшка|面粉饼|밀가루 토르티야
Cebolla|Onion|Лук|洋葱|양파
Pimiento|Bell pepper|Сладкий перец|彩椒|피망
Pimientos|Bell peppers|Сладкий перец|彩椒|피망
Caldo de birria|Birria broth|Бульон для биррии|比里亚汤|비리아 국물
Carne de res|Beef|Говядина|牛肉|소고기
Pan telera|Telera roll|Булочка телера|特莱拉面包|텔레라 빵
Tomate|Tomato|Помидор|番茄|토마토
Champiñones|Mushrooms|Шампиньоны|蘑菇|양송이버섯
Totopos|Tortilla chips|Кукурузные чипсы|玉米片|토르티야 칩
Guacamole|Guacamole|Гуакамоле|牛油果酱|과카몰리
Papas fritas|Fries|Картофель фри|薯条|감자튀김
Cilantro|Cilantro|Кинза|香菜|고수
Taquitos|Taquitos|Такитос|塔基托|타키토
Birria|Birria|Биррия|比里亚炖肉|비리아
Consomé|Consommé|Бульон|清汤|콘소메
Al pastor|Al pastor|Мясо аль пастор|阿尔帕斯托烤肉|알 파스토르 고기
Piña|Pineapple|Ананас|菠萝|파인애플
Salsa roja|Red salsa|Красная сальса|红莎莎酱|레드 살사
Pollo|Chicken|Курица|鸡肉|닭고기
Hongos|Mushrooms|Грибы|蘑菇|버섯
Tortilla|Tortilla|Лепёшка|薄饼|토르티야
Queso Oaxaca|Oaxaca cheese|Сыр Оахака|瓦哈卡芝士|오아하카 치즈
Elote|Corn|Кукуруза|玉米|옥수수
Queso cotija|Cotija cheese|Сыр котиха|科蒂哈芝士|코티하 치즈
Chile|Chile|Чили|辣椒|칠리
Mayonesa|Mayonnaise|Майонез|蛋黄酱|마요네즈
Limón|Lime|Лайм|青柠|라임`.trim().split('\n').map(line=>line.split('|'));
  const ingredients=new Map(ingredientWords.map(([es,...words])=>[es,words[index]]));
  const localNames = `Фруктовый напиток|冰果饮|과일 음료
Семита|塞米塔面包|세미타
Сопес|索佩斯厚玉米饼|소페스
Биррия с гарниром|比里亚炖牛肉拼盘|소고기 비리아 플레이트
Шкварки в зелёной сальсе|青莎莎酱炖猪皮|그린 살사 치차론
Говядина на гриле с гарниром|烤牛肉拼盘|구운 소고기 플레이트
Комбо с тако|塔可套餐|타코 세트
Мулита|穆利塔夹饼|물리타
Комбо с кесадильей|芝士饼套餐|케사디야 세트
Буррито|墨西哥卷|부리토
Аламбрес|阿兰布雷斯铁板肉|알람브레스
Бульон для биррии|杯装比里亚牛肉汤|컵 소고기 비리아
Торта|墨西哥三明治|토르타
Овощные тако|蔬菜塔可|채소 타코
Кесадилья с биррией из говядины|炖牛肉芝士饼|소고기 비리아 케사디야
Уарачес|瓦拉切斯玉米饼|우아라체스
Хрустящие такитос|酥脆塔基托|바삭한 타키토
Начос с говядиной|烤牛肉玉米片|구운 소고기 나초
Картофель фри с говядиной|烤牛肉薯条|구운 소고기 감자튀김
Кесадилья|墨西哥芝士饼|케사디야
Тако с мясом|肉塔可|고기 타코
Хрустящие тако с биррией из говядины|酥脆炖牛肉塔可|바삭한 소고기 비리아 타코
Комбо с хрустящими такитос|酥脆塔基托套餐|바삭한 타키토 세트
Кесабиррия|芝士比里亚塔可|케사비리아
Тако аль пастор|阿尔帕斯托塔可|알 파스토르 타코
Тако с говядиной на гриле|烤牛肉塔可|구운 소고기 타코
Тако с курицей|鸡肉塔可|닭고기 타코
Тако с грибами|蘑菇塔可|버섯 타코
Кесадилья с биррией и бульоном|比里亚芝士饼|비리아 케사디야
Кесадилья с сыром|芝士夹饼|치즈 케사디야
Буррито с говядиной|烤牛肉卷|구운 소고기 부리토
Эскитес|杯装玉米|에스키테스
Домашняя орчата|自制欧洽塔|수제 오르차타
Напиток из гибискуса|洛神花饮|히비스커스 음료
Шоколадный чампуррадо|巧克力玉米饮|초콜릿 참푸라도
Ванильный чампуррадо|香草玉米饮|바닐라 참푸라도`.split('\n').map(line=>line.split('|'));
  const names = new Map(rows.map(([id,en],i)=>[id,[en,...localNames[i]]]));
  function translate(dish) {
    if(index<0)return dish;
    const id=dish.recipeId||dish.id;
    const row=translations.get(id);
    if(!row)return dish;
    return {...dish,name:names.get(id)[index]||dish.name,description:row.description||dish.description,ingredients:dish.ingredients?.map(value=>ingredients.get(value)??value)};
  }
  translate.portion = value => {
    if(!value)return value;
    if(index===1)value=value.replace(/mL/g,'мл').replace(/([0-9]) g/g,'$1 г');
    if(index<0)return value;
    const units={vaso:['cup','стакан','杯','컵'],tacos:['tacos','тако','份塔可','개 타코'],
      porción:['serving','порция','份','인분'],piezas:['pieces','шт.','件','개'],
      plato:['plate','блюдо','盘','접시'],combo:['combo','комбо','套','세트'],
      'con guarnición':['with sides','с гарниром','配小菜','사이드 포함'],
      'con consomé':['with broth','с бульоном','配清汤','국물 포함'],
      cemita:['cemita','семита','塞米塔','세미타'],
      sopes:['sopes','сопес','索佩斯','소페스'],
      mulita:['mulita','мулита','穆利塔','물리타'],
      quesadilla:['quesadilla','кесадилья','芝士饼','케사디야'],
      burrito:['burrito','буррито','墨西哥卷','부리토'],
      torta:['torta sandwich','сэндвич торта','墨西哥三明治','토르타 샌드위치'],
      huaraches:['huaraches','уарачес','瓦拉切斯','우아라체스'],
      taquitos:['taquitos','такитос','酥脆塔基托','타키토'],
      orden:['serving','порция','份','인분']};
    const match=new RegExp(Object.keys(units).join('|'),'g');
    return value.replace(match,unit=>units[unit][index]);
  };
  translate.ingredient=value=>ingredients.get(value)??value;
  return translate;
})();
