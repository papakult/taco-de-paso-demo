/* Built-in menu translations. Owner-entered descriptions are retained verbatim. */
const guestDishes = (() => {
  const rows = `
cg-fish|Fish tacos|Crispy fish, red cabbage, crema and lime.|Рыба в кляре, красная капуста, сметана и лайм.|玉米饼、酥炸鱼、紫甘蓝、酸奶油、青柠|옥수수 토르티야, 생선튀김, 적양배추, 사워크림, 라임
cg-prawn|Shrimp tacos|Grilled shrimp, avocado and mango salsa.|Креветки на гриле с авокадо и сальсой из манго.|玉米饼、虾仁、牛油果、芒果莎莎酱|옥수수 토르티야, 새우, 아보카도, 망고 살사
cg-smoke|Brisket tacos|Smoked brisket with pickled onion and cilantro.|Копченая говяжья грудинка, маринованный лук и кинза.|玉米饼、烟熏牛胸肉、腌洋葱、香菜|옥수수 토르티야, 훈제 소 양지, 양파 피클, 고수
cg-mushroom|Portobello tacos|Grilled portobello with peppers and cotija.|Портобелло на гриле, сладкий перец и сыр котиха.|玉米饼、大褐菇、彩椒、科蒂哈芝士|옥수수 토르티야, 포토벨로 버섯, 피망, 코티하 치즈
cg-bbq|Pulled pork tacos|Slow-cooked pork, slaw and BBQ sauce.|Томленая свинина с коул слоу и соусом барбекю.|玉米饼、手撕猪肉、凉拌卷心菜、烧烤酱|옥수수 토르티야, 풀드 포크, 코울슬로, 바비큐 소스
cg-double|Costa double|Two beef patties, cheddar, lettuce, tomato and pickles on brioche.|Две говяжьи котлеты, чеддер, салат, помидор и огурчики в бриоши.|布里欧修面包、牛肉、切达芝士、生菜、番茄、酸黄瓜|브리오슈 번, 소고기, 체더 치즈, 양상추, 토마토, 피클
cg-pork-roll|BBQ pork sandwich|Pulled pork, slaw and BBQ sauce on toasted brioche.|Томленая свинина с коул слоу и соусом барбекю в бриоши.|布里欧修面包、手撕猪肉、凉拌卷心菜、烧烤酱|브리오슈 번, 풀드 포크, 코울슬로, 바비큐 소스
cg-crisp|Crispy chicken|Crispy chicken on brioche with pickles and chipotle mayo.|Хрустящее куриное филе, огурчики и майонез с чипотле.|布里欧修面包、脆皮鸡、酸黄瓜、烟熏辣椒蛋黄酱|브리오슈 번, 크리스피 치킨, 피클, 치폴레 마요
cg-mahi|Mahi sandwich|Grilled mahi-mahi, lettuce, tomato and tartar sauce.|Филе махи-махи на гриле с салатом, помидором и тартаром.|布里欧修面包、鲯鳅鱼、生菜、番茄、塔塔酱|브리오슈 번, 만새기, 양상추, 토마토, 타르타르소스
cg-portobello|Portobello burger|Grilled portobello, avocado, lettuce and tomato.|Портобелло на гриле с авокадо, салатом и помидором.|布里欧修面包、大褐菇、牛油果、生菜、番茄|브리오슈 번, 포토벨로 버섯, 아보카도, 양상추, 토마토
cg-sub|Brisket sandwich|Smoked brisket and grilled onions on a toasted roll.|Копченая грудинка и жареный лук в поджаренной булочке.|烤面包、烟熏牛胸肉、洋葱|토스트, 훈제 소 양지, 양파
cg-ribs|BBQ ribs|BBQ pork ribs with slaw and fries.|Свиные ребрышки барбекю с коул слоу и картофелем фри.|猪肋排、烧烤酱、凉拌卷心菜、薯条|돼지갈비, 바비큐 소스, 코울슬로, 감자튀김
cg-brisket|Smoked brisket|Sliced brisket with beans, pickles and toast.|Ломтики говяжьей грудинки с фасолью, огурчиками и тостом.|烟熏牛胸肉、豆子、酸黄瓜、烤面包|훈제 소 양지, 콩, 피클, 토스트
cg-chicken|Chicken skewers|Two chicken skewers with peppers, onion and rice.|Два куриных шашлычка с перцем, луком и рисом.|鸡肉、彩椒、洋葱、米饭|닭고기, 피망, 양파, 밥
cg-salmon|Grilled salmon|Grilled salmon with roasted potatoes and asparagus.|Лосось на гриле с печеным картофелем и спаржей.|三文鱼、烤土豆、芦笋|연어, 구운 감자, 아스파라거스
cg-garlic|Garlic shrimp|Grilled shrimp with garlic butter, lime and rice.|Креветки с чесночным маслом, лаймом и рисом.|虾仁、蒜香黄油、青柠、米饭|새우, 마늘 버터, 라임, 밥
cg-steak|Chimichurri steak|Grilled steak with chimichurri and zucchini.|Говяжий стейк с соусом чимичурри и кабачком на гриле.|烤牛肉、阿根廷青酱、西葫芦|구운 소고기, 치미추리, 주키니
cg-chicken-bowl|Chicken bowl|Grilled chicken over rice with black beans and salsa.|Курица на гриле с рисом, черной фасолью и сальсой.|鸡肉、米饭、豆子、莎莎酱|닭고기, 밥, 콩, 살사
cg-shrimp-bowl|Shrimp bowl|Shrimp over rice with mango, cucumber and avocado.|Креветки на рисе с манго, огурцом и авокадо.|虾仁、米饭、芒果、黄瓜、牛油果|새우, 밥, 망고, 오이, 아보카도
cg-steak-bowl|Steak bowl|Sliced steak over rice with roasted corn and peppers.|Ломтики стейка с рисом, кукурузой и сладким перцем.|烤牛肉、米饭、玉米、彩椒|구운 소고기, 밥, 옥수수, 피망
cg-veggie|Cauliflower bowl|Roasted cauliflower, brown rice, black beans and avocado.|Запеченная цветная капуста, бурый рис, черная фасоль и авокадо.|花椰菜、糙米、豆子、牛油果|콜리플라워, 현미밥, 콩, 아보카도
cg-caesar|Chicken Caesar|Romaine, grilled chicken, Parmesan, croutons and Caesar dressing.|Салат романо с курицей, пармезаном, гренками и соусом цезарь.|鸡肉、生菜、帕玛森芝士、面包丁、凯撒酱|닭고기, 양상추, 파르메산, 크루통, 시저 드레싱
cg-fish-fries|Fish and chips|Crispy fish with fries, tartar sauce and lemon.|Рыба в кляре с картофелем фри, соусом тартар и лимоном.|酥炸鱼、薯条、塔塔酱、柠檬|생선튀김, 감자튀김, 타르타르소스, 레몬
cg-fries|Chipotle fries|Golden fries with chipotle mayo on the side.|Картофель фри с майонезом чипотле в отдельном соуснике.|薯条、烟熏辣椒蛋黄酱|감자튀김, 치폴레 마요
cg-loaded|Brisket fries|Fries with smoked brisket, cheddar, scallions and BBQ sauce.|Картофель фри с грудинкой, чеддером, зеленым луком и барбекю.|薯条、烟熏牛胸肉、切达芝士、香葱、烧烤酱|감자튀김, 훈제 소 양지, 체더 치즈, 쪽파, 바비큐 소스
cg-rings|Onion rings|Crunchy onion rings with ranch on the side.|Луковые кольца в хрустящей панировке с соусом ранч.|洋葱圈、牧场酱|어니언 링, 랜치 드레싱
cg-wings|Buffalo wings|Buffalo wings with celery and ranch dip.|Куриные крылышки в соусе баффало с сельдереем и соусом ранч.|鸡翅、水牛城辣酱、芹菜、牧场酱|닭날개, 버팔로 소스, 셀러리, 랜치 드레싱
cg-nachos|Pork nachos|Tortilla chips with pulled pork, cheddar, jalapeños and pico de gallo.|Кукурузные чипсы с томленой свининой, чеддером, халапеньо и пико-де-гайо.|玉米片、手撕猪肉、切达芝士、墨西哥辣椒、番茄莎莎酱|토르티야 칩, 풀드 포크, 체더 치즈, 할라피뇨, 피코 데 가요
cg-churros|Churros|Cinnamon sugar churros with chocolate dip.|Чуррос с сахаром и корицей. Шоколад подаем отдельно.|西班牙油条、糖、肉桂、巧克力|추로스, 설탕, 계피, 초콜릿
cg-lemonade|Lemonade|House lemonade over ice with a slice of lemon.|Домашний лимонад со льдом и долькой лимона.|水、柠檬、糖、冰|물, 레몬, 설탕, 얼음
cg-melon|Watermelon drink|Fresh watermelon agua fresca over ice.|Прохладный напиток из мякоти арбуза со льдом.|西瓜、水、冰|수박, 물, 얼음
cg-tea|Iced tea|Unsweetened iced black tea with lemon.|Черный чай со льдом и лимоном, без сахара.|红茶、水、冰、柠檬|홍차, 물, 얼음, 레몬
cg-mango|Mango smoothie|Mango blended with plain yogurt, milk and ice.|Манго с натуральным йогуртом, молоком и льдом.|芒果、酸奶、牛奶、冰|망고, 요거트, 우유, 얼음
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
birria|Birria Quesadilla with Broth|Griddled tortilla, melted cheese and a small cup of consommé.|Поджаренная лепёшка, расплавленный сыр и чашка бульона.|煎烤饼夹融化芝士，配一小杯清汤。|노릇하게 구운 토르티야에 녹인 치즈를 넣고 작은 국물 컵을 곁들입니다.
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
Pescado crujiente|Crispy fish|Рыба в кляре|酥炸鱼|생선튀김
Col morada|Red cabbage|Красная капуста|紫甘蓝|적양배추
Crema|Crema|Сметана|酸奶油|사워크림
Camarones|Shrimp|Креветки|虾仁|새우
Salsa de mango|Mango salsa|Сальса из манго|芒果莎莎酱|망고 살사
Brisket ahumado|Smoked brisket|Копченая грудинка|烟熏牛胸肉|훈제 소 양지
Cebolla encurtida|Pickled onion|Маринованный лук|腌洋葱|양파 피클
Portobello|Portobello|Грибы портобелло|大褐菇|포토벨로 버섯
Cerdo deshebrado|Pulled pork|Томленая свинина|手撕猪肉|풀드 포크
Ensalada de col|Coleslaw|Коул слоу|凉拌卷心菜|코울슬로
Salsa BBQ|BBQ sauce|Соус барбекю|烧烤酱|바비큐 소스
Pan brioche|Brioche bun|Булочка бриошь|布里欧修面包|브리오슈 번
Cheddar|Cheddar|Чеддер|切达芝士|체더 치즈
Pepinillos|Pickles|Маринованные огурцы|酸黄瓜|피클
Pollo crujiente|Crispy chicken|Курица в панировке|脆皮鸡|크리스피 치킨
Mayo de chipotle|Chipotle mayo|Майонез с чипотле|烟熏辣椒蛋黄酱|치폴레 마요
Dorado|Mahi-mahi|Махи-махи|鲯鳅鱼|만새기
Salsa tártara|Tartar sauce|Соус тартар|塔塔酱|타르타르소스
Pan tostado|Toasted bread|Поджаренный хлеб|烤面包|토스트
Costillas de cerdo|Pork ribs|Свиные ребрышки|猪肋排|돼지갈비
Salmón|Salmon|Лосось|三文鱼|연어
Papas al horno|Roasted potatoes|Печеный картофель|烤土豆|구운 감자
Espárragos|Asparagus|Спаржа|芦笋|아스파라거스
Mantequilla de ajo|Garlic butter|Чесночное масло|蒜香黄油|마늘 버터
Chimichurri|Chimichurri|Чимичурри|阿根廷青酱|치미추리
Calabacita|Zucchini|Кабачок|西葫芦|주키니
Mango|Mango|Манго|芒果|망고
Pepino|Cucumber|Огурец|黄瓜|오이
Coliflor|Cauliflower|Цветная капуста|花椰菜|콜리플라워
Arroz integral|Brown rice|Бурый рис|糙米|현미밥
Parmesano|Parmesan|Пармезан|帕玛森芝士|파르메산
Crutones|Croutons|Гренки|面包丁|크루통
Aderezo César|Caesar dressing|Соус цезарь|凯撒酱|시저 드레싱
Limón amarillo|Lemon|Лимон|柠檬|레몬
Cebollín|Scallions|Зеленый лук|香葱|쪽파
Aros de cebolla|Onion rings|Луковые кольца|洋葱圈|어니언 링
Aderezo ranch|Ranch|Соус ранч|牧场酱|랜치 드레싱
Alitas de pollo|Chicken wings|Куриные крылья|鸡翅|닭날개
Apio|Celery|Сельдерей|芹菜|셀러리
Salsa búfalo|Buffalo sauce|Соус баффало|水牛城辣酱|버팔로 소스
Jalapeños|Jalapeños|Халапеньо|墨西哥辣椒|할라피뇨
Pico de gallo|Pico de gallo|Пико-де-гайо|番茄莎莎酱|피코 데 가요
Churros|Churros|Чуррос|西班牙油条|추로스
Sandía|Watermelon|Арбуз|西瓜|수박
Té negro|Black tea|Черный чай|红茶|홍차
Yogur|Yogurt|Йогурт|酸奶|요거트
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
  const localNames = `Тако с рыбой|炸鱼塔可|생선 타코
Тако с креветками|鲜虾塔可|새우 타코
Тако с грудинкой|牛胸肉塔可|브리스킷 타코
Тако с грибами|蘑菇塔可|버섯 타코
Тако со свининой|烤猪肉塔可|풀드 포크 타코
Двойной Коста|双层牛肉堡|코스타 더블 버거
Сэндвич барбекю|手撕猪肉堡|바비큐 포크 샌드위치
Чикенбургер|脆鸡堡|크리스피 치킨버거
Фишбургер|烤鱼堡|생선 버거
Бургер портобелло|蘑菇堡|포토벨로 버거
Сэндвич с грудинкой|牛胸肉三明治|브리스킷 샌드위치
Ребрышки BBQ|烧烤猪肋排|바비큐 폭립
Копченая грудинка|烟熏牛胸肉|훈제 브리스킷
Шашлычки из курицы|烤鸡肉串|닭꼬치
Лосось на гриле|烤三文鱼|연어구이
Креветки с чесноком|蒜香虾|갈릭 새우
Стейк чимичурри|青酱牛排|치미추리 스테이크
Боул с курицей|鸡肉饭碗|치킨 라이스볼
Боул с креветками|鲜虾饭碗|새우 라이스볼
Боул со стейком|牛排饭碗|스테이크 라이스볼
Овощной боул|花椰菜饭碗|콜리플라워 볼
Цезарь с курицей|鸡肉凯撒沙拉|치킨 시저 샐러드
Рыба с картофелем|炸鱼薯条|피시 앤 칩스
Фри с чипотле|辣酱薯条|치폴레 감자튀김
Фри с грудинкой|牛胸肉薯条|브리스킷 감자튀김
Луковые кольца|洋葱圈|어니언 링
Крылья баффало|辣鸡翅|버팔로 윙
Начос со свининой|猪肉玉米片|포크 나초
Чуррос|西班牙油条|추로스
Лимонад|柠檬水|레모네이드
Арбузный напиток|西瓜饮|수박 음료
Холодный чай|冰红茶|아이스티
Смузи из манго|芒果奶昔|망고 스무디
Фруктовый напиток|冰果饮|과일 음료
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
  const additions={"item-lc-1":["Combo de hamburguesa","Burger combo","Бургер и картофель фри"],"item-lc-2":["Combo con tocino","Bacon burger combo","Бургер с беконом и фри"],"item-lc-3":["Taco regular","Street taco","Тако"],"item-lc-4":["Taco de camarón","Shrimp taco","Тако с креветками"],"item-lc-5":["Taco de pescado","Fish taco","Тако с рыбой"],"item-lc-6":["Taco de cecina","Cecina taco","Тако с вяленой говядиной"],"item-lc-7":["Taco de birria","Birria taco","Тако биррия"],"item-lc-8":["3 tacos de birria","3 birria tacos","3 тако биррия"],"item-lc-9":["Torta","Torta sandwich","Торта"],"item-lc-10":["Torta cubana","Cuban torta","Кубинская торта"],"item-lc-11":["Torta de pescado","Fish torta","Торта с рыбой"],"item-lc-12":["Torta oaxaqueña","Oaxacan torta","Торта с сыром оахака"],"item-lc-13":["Cemita","Cemita sandwich","Семита"],"item-lc-14":["Burrito","Burrito","Буррито"],"item-lc-15":["Burrito mojado","Wet burrito","Буррито в соусе"],"item-lc-16":["Burrito supremo","Supreme burrito","Буррито суприм"],"item-lc-17":["Burrito vegetariano","Veggie burrito","Овощной буррито"],"item-lc-18":["Burrito con Hot Cheetos","Hot Cheeto burrito","Буррито с Hot Cheetos"],"item-lc-19":["Burrito California","California burrito","Буррито Калифорния"],"item-lc-20":["Burrito de camarón","Shrimp burrito","Буррито с креветками"],"item-lc-21":["Carne asada","Grilled steak plate","Стейк на гриле"],"item-lc-22":["Pollo a la plancha","Grilled chicken plate","Курица на гриле"],"item-lc-23":["Pescado a la plancha","Grilled fish plate","Рыба на гриле"],"item-lc-24":["Bistec encebollado","Steak and onions","Стейк с луком"],"item-lc-25":["Taquitos de pollo","Chicken taquitos","Такитос с курицей"],"item-lc-26":["Camarones a la plancha","Grilled shrimp","Креветки на гриле"],"item-lc-27":["Camarones a la diabla","Spicy shrimp","Креветки в остром соусе"],"item-lc-28":["Enchiladas de pollo","Chicken enchiladas","Энчиладас с курицей"],"item-lc-29":["Fajitas de pollo","Chicken fajitas","Фахитас с курицей"],"item-world-0":["Brochetas de pollo","Chicken skewers","Шашлык из курицы"],"item-world-1":["Falafel","Falafel","Фалафель"],"item-world-2":["Hummus","Hummus","Хумус"],"item-world-3":["Tabule","Tabbouleh","Табуле"],"item-world-4":["Kofta de cordero","Lamb kofta","Кюфта из баранины"],"item-world-5":["Baklava de pistache","Pistachio baklava","Пахлава с фисташками"],"item-world-6":["Pad thai con camarón","Shrimp pad thai","Пад-тай с креветками"],"item-world-7":["Arroz frito","Fried rice","Жареный рис"],"item-world-8":["Rollitos de primavera","Spring rolls","Спринг-роллы"],"item-world-9":["Pollo a la naranja","Orange chicken","Курица в апельсиновом соусе"],"item-world-10":["Dumplings al vapor","Steamed dumplings","Димсамы на пару"],"item-world-11":["Curry rojo tailandés","Thai red curry","Красный тайский карри"],"item-world-12":["Roll de salmón y aguacate","Salmon avocado roll","Ролл с лососем и авокадо"],"item-world-13":["Sopa de miso","Miso soup","Мисо-суп"],"item-world-14":["Ramen con huevo","Egg ramen","Рамен с яйцом"],"item-world-15":["Pollo teriyaki","Teriyaki chicken","Курица терияки"],"item-world-16":["Tempura de camarón","Shrimp tempura","Креветки темпура"],"item-world-17":["Edamame","Edamame","Эдамаме"],"item-world-18":["Borsch","Borscht","Борщ"],"item-world-19":["Pelmeni","Pelmeni","Пельмени"],"item-world-20":["Blini","Blini","Блины"],"item-world-21":["Stroganoff de res","Beef stroganoff","Бефстроганов с лапшой"],"item-world-22":["Syrniki con fruta","Syrniki with berries","Сырники с ягодами"],"item-world-23":["Ensalada Olivier","Olivier salad","Салат оливье"],"item-world-24":["Pollo con arroz amarillo","Chicken over rice","Курица с жёлтым рисом"],"item-world-25":["Cordero con arroz","Lamb over rice","Баранина с рисом"],"item-world-26":["Plato mixto","Chicken and lamb combo","Курица и баранина с рисом"],"item-world-27":["Falafel con arroz","Falafel over rice","Фалафель с рисом"],"item-world-28":["Pita de pollo shawarma","Chicken shawarma pita","Пита с куриной шаурмой"],"item-world-29":["Ensalada de pepino y tomate","Cucumber tomato salad","Салат с огурцами и помидорами"],"item-world-30":["Döner de res","Beef döner pita","Донер с говядиной"],"item-world-31":["Döner de pollo","Chicken döner pita","Донер с курицей"],"item-world-32":["Dürüm","Döner wrap","Донер в лаваше"],"item-world-33":["Papas con döner","Döner fries","Картофель фри с донером"],"item-world-34":["Plato de döner","Döner platter","Донер на тарелке"],"item-world-35":["Pita de verduras","Grilled vegetable pita","Пита с овощами гриль"]};
  function translate(dish) {
    const known=Object.hasOwn(additions,dish.id)&&additions[dish.id];
    if(known&&known[0]===dish.name&&(index===0||index===1))return {...dish,name:known[index+1]};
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
  const costaCategories={tacos:'Tacos',sandwiches:'Hamburguesas y sándwiches',parrilla:'Parrilla',bowls:'Bowls y platos',antojitos:'Para compartir',bebidas:'Bebidas',sweet:'Postre y bebidas'};
  translate.isCosta=menu=>menu.point?.sample && menu.point.number==='12';
  translate.costaCategory=key=>guestLanguage.tr(costaCategories[key]||key);
  return translate;
})();
