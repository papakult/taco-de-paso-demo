export const catalogDefaults={address:'',hidden:[],custom:[],plates:{},specialDish:'auto'};
export function allDishes(base,state){
 const lastNumber=base.dishes.reduce((last,dish)=>Math.max(last,dish.displayNumber||0),0);
 return [...base.dishes,...state.custom.map((dish,index)=>({...dish,displayNumber:lastNumber+index+1}))];
}
export function dishPhoto(item,material,options){
 return options[item.id]?.[material]||item.variants?.[material]||item.paperPhoto||item.photo;
}
export function menuDishes(base,state,options){
 return allDishes(base,state).filter(item=>!state.hidden.includes(item.id)).map(item=>{
   const photo=dishPhoto(item,state.plates[item.id],options);
   return {...item,price:state.prices[item.id]??item.price,photo};
 }).sort((a,b)=>Number(a.category==="bebidas")-Number(b.category==="bebidas")).map((item,i)=>({...item,displayNumber:i+1}));
}
