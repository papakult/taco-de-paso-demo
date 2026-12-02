import {catalogDefaults,menuDishes} from './catalog-tools.js?v=6';

const stateKey = 'taco-de-paso-editor-preview-v1';
const ordersKey = 'taco-de-paso-editor-preview-orders-v1';
const dateLA = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function demoState() {
  return {
    ...catalogDefaults, prices: {}, photos: [], logo: null, city: '', weatherStation: 'lax', weatherTheme: false, weatherOrnaments: true, ornamentTheme: 'mandala', revision: 'initial',
    ...JSON.parse(localStorage.getItem(stateKey) || '{}'),
  };
}

export function saveDemoState(changes) {
  if (changes.revision !== demoState().revision) throw Error('El borrador cambió en otra pestaña. Recarga para revisarlo.');
  const revision = crypto.randomUUID();
  try { localStorage.setItem(stateKey, JSON.stringify({...changes, revision})); }
  catch { throw Error('El navegador no pudo guardar el borrador. Prueba con menos fotos.'); }
  return revision;
}

export function demoMenu(catalog, options) {
  const state = demoState();
  return {
    ...catalog, preview: true, updated: true, revision: state.revision,
    dishes: menuDishes(catalog,state,options),
    location: state.address || catalog.location,
    specialDish: state.specialDish, ornamentTheme:state.ornamentTheme,
    city: state.city, weatherStation: state.weatherStation, weatherTheme:state.weatherTheme, weatherOrnaments:state.weatherOrnaments,
    hero: state.photos[0] || catalog.hero,
    heroGallery:[...state.photos, ...(catalog.heroGallery || [])],
    logo: state.logo ?? catalog.logo,
    locationPhotos: state.photos,
  };
}

function orders() {
  return JSON.parse(localStorage.getItem(ordersKey) || '[]');
}

export function savePreviewOrder(menu, data, source) {
  const previous = orders();
  const id = data.request.slice(0,8).toUpperCase();
  if (previous.some(order => order.request === data.request && order.source === source)) return {id};
  const available = new Map(menu.dishes.map(dish => [dish.id,dish]));
  const lines = Object.entries(data.items).map(([key,qty])=>{
    const item = available.get(key);
    if (!item || !Number.isInteger(qty) || qty<1 || qty>99) throw Error('Revisa las porciones.');
    const number=item.displayNumber ? '#'+item.displayNumber : item.number;
    return {id:key,number,name:item.name,qty,price:item.price};
  });
  if (!lines.length) throw Error('Elige un platillo.');
  previous.push({request:data.request, source, day:dateLA.format(new Date()), lines});
  try { localStorage.setItem(ordersKey,JSON.stringify(previous)); }
  catch { throw Error('El navegador no pudo guardar el pedido.'); }
  return {id};
}

function monthTotals(entries, month) {
  const totals = {orders:0, units:0, cents:0};
  const dishes = new Map();
  for (const {day,lines} of entries) {
    if (!day.startsWith(month+'-')) continue;
    totals.orders++;
    for (const line of lines) {
      const item = dishes.get(line.id) || {id:line.id, number:line.number, name:line.name, orders:0, units:0};
      item.orders++;
      item.units += line.qty;
      dishes.set(item.id,item);
      totals.units += line.qty;
      totals.cents += line.qty*line.price;
    }
  }
  return {...totals, dishes:[...dishes.values()].sort((a,b)=>b.units-a.units||a.name.localeCompare(b.name))};
}

export function previewReport(month, source) {
  const [year,number] = month.split('-').map(Number);
  const prior = new Date(Date.UTC(year,number-2,1)).toISOString().slice(0,7);
  const entries = orders().filter(order=>order.source===source);
  return {prior, selected:monthTotals(entries,month), previous:monthTotals(entries,prior)};
}
