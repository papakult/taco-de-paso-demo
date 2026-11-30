export const catalogDefaults={address:'',hidden:[],custom:[],plates:{}};
export function allDishes(base,state){
 return [...base.dishes,...state.custom];
}
export function menuDishes(base,state,options){
 return allDishes(base,state).filter(item=>!state.hidden.includes(item.id)).map(item=>{
   const material=state.plates[item.id];
   const photo=(material&&options[item.id]?.[material])||(material&&item.variants?.[material])||item.photo;
   return {...item,price:state.prices[item.id]??item.price,photo};
 });
}
