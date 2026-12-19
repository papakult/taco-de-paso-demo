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
  // Earlier profiles store these options as regular JPEG uploads.
  const sizes = {"chili": 19650, "corn": 23414, "beet": 24251, "carrot": 22069, "artichoke": 24789, "tomato": 22652, "cucumber": 20518, "peppers": 24784, "pumpkin": 22766, "radish": 24109, "broccoli": 23089};
  async function identify(blob) {
    const candidates = names.filter(name => sizes[name] === blob.size);
    if (!candidates.length) return null;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    for (const name of candidates) {
      const r = await fetch(src(name));
      if (!r.ok) continue;
      const original = new Uint8Array(await r.arrayBuffer());
      if (bytes.length === original.length && bytes.every((v,i) => v === original[i])) return name;
    }
    return null;
  }
  window.guestAvatars = Object.freeze({names,src,label,payload,identify});
})();
