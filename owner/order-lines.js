export function orderLines(dishes, data) {
  const byId = new Map(dishes.map(dish=>[dish.id,dish]));
  const totals = {};
  const entries = Object.entries(data.items || {});
  if (!entries.length || entries.length>100) throw Error('Elige al menos un platillo.');
  for (const [id,qty] of entries) {
    if (!byId.has(id) || !Number.isInteger(qty) || qty<1 || qty>99) throw Error('Revisa las porciones.');
  }
  const preparations = data.preparations ?? entries.map(([id,qty])=>({id,qty,omit:[]}));
  if (!Array.isArray(preparations) || !preparations.length || preparations.length>100) throw Error('Revisa las porciones.');
  const lines = preparations.map(line=>{
    const dish = byId.get(line?.id);
    if (!dish || !Number.isInteger(line.qty) || line.qty<1 || line.qty>99 || !Array.isArray(line.omit)) throw Error('Revisa las porciones.');
    const ingredients = dish.ingredients || [];
    if (line.omit.length>ingredients.length || new Set(line.omit).size!==line.omit.length || line.omit.some(value=>!ingredients.includes(value))) throw Error('Revisa los ingredientes.');
    totals[dish.id] = (totals[dish.id]||0) + line.qty;
    return {id:dish.id,number:dish.displayNumber?'#'+dish.displayNumber:dish.number,name:dish.name,price:dish.price,qty:line.qty,omit:line.omit};
  });
  if (entries.length!==Object.keys(totals).length || entries.some(([id,qty])=>totals[id]!==qty)) throw Error('Revisa las porciones.');
  return lines;
}
