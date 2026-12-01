export const catalogDefaults={address:'',hidden:[],custom:[],plates:{}};
export function allDishes(base,state){
 const lastNumber=base.dishes.reduce((last,dish)=>Math.max(last,dish.displayNumber||0),0);
 return [...base.dishes,...state.custom.map((dish,index)=>({...dish,displayNumber:lastNumber+index+1}))];
}
export function menuDishes(base,state,options){
 return allDishes(base,state).filter(item=>!state.hidden.includes(item.id)).map(item=>{
   const material=state.plates[item.id];
   const photo=(material&&options[item.id]?.[material])||(material&&item.variants?.[material])||item.paperPhoto||item.photo;
   return {...item,price:state.prices[item.id]??item.price,photo};
 });
}
