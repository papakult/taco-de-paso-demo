const dailySpecial = (() => {
  const calendar = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'
  });
  function dayKey(date = new Date()) {
    return calendar.format(date);
  }
  function apply(dishes, choice = 'auto', day = dayKey()) {
    const available = dishes.filter(dish => Number.isInteger(dish.price) && dish.price >= 5);
    const food = available.filter(dish => dish.category !== 'bebidas');
    const rotation = (food.length ? food : available).slice().sort((a, b) => a.id.localeCompare(b.id, 'en'));
    const offset = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
    const item = available.find(dish => dish.id === choice) || rotation[offset % rotation.length];
    if (!item) return { dishes, special: null, day };
    const price = Math.round(item.price * 9 / 10);
    return {
      dishes: dishes.map(dish => dish.id === item.id ? { ...dish, price } : dish),
      special: { id: item.id, original: item.price, price },
      day
    };
  }
  return { dayKey, apply };
})();
