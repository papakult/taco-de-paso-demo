(() => {
  'use strict';
  const base = document.currentScript.src;
  const labels = {
    tomato: ['Tomate', 'Tomato', 'Помидор'],
    carrot: ['Zanahoria', 'Carrot', 'Морковь'],
    cucumber: ['Pepino', 'Cucumber', 'Огурец'],
    broccoli: ['Brócoli', 'Broccoli', 'Брокколи'],
    beet: ['Betabel', 'Beet', 'Свекла'],
    chili: ['Chiles', 'Chilies', 'Чили'],
    radish: ['Rábano', 'Radish', 'Редис'],
    peppers: ['Pimientos', 'Bell peppers', 'Перцы'],
    pumpkin: ['Calabaza', 'Pumpkin', 'Тыква'],
    artichoke: ['Alcachofa', 'Artichoke', 'Артишок'],
    corn: ['Elote', 'Corn', 'Кукуруза']
  };
  const names = Object.keys(labels);
  const src = name => new URL('./messenger/avatars/'+name+'.jpg', base).href;
  const label = (name, lang) => 'Sir Purple · '+labels[name][lang==='es'?0:lang==='ru'?2:1];
  // Use the ordinary photo endpoint so older clients can display the new portraits too.
  async function payload(name, image) {
    if (!names.includes(name)) return {avatar:name, ...(image?{image}:{})};
    const response = await fetch(src(name));
    if (!response.ok) throw Error('avatar');
    const blob = await response.blob();
    if (blob.type !== 'image/jpeg' || blob.size > 89000) throw Error('avatar');
    const data = await new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(Error('avatar'));
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
    return {avatar:'photo', image:data};
  }
  window.guestAvatars = Object.freeze({names,src,label,payload});
})();
