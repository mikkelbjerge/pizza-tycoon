import { availableCustomers, availableIngredients, doughs, sauces, toppings, rules, shop, shopBonus } from '../config/content.js';

export function makeOrders(p) {
  const people=availableCustomers(p), dough=availableIngredients(doughs,p), sauce=availableIngredients(sauces,p), top=availableIngredients(toppings,p);
  const number=p.totalOrders, count=p.day>=4?3:1;
  return Array.from({length:count},(_,i)=>{
    const customer=people[(number+i)%people.length];
    const max=p.day>=11?4:p.day>=6&&p.purchased.includes('counter')?3:2;
    const min=p.day>=11?2:1;
    const amount=p.day===1?2:Math.min(top.length,min+((number+i+p.day)%(max-min+1)));
    const chosen=Array.from({length:amount},(_,j)=>top[(number+i*2+j)%top.length].id);
    const distance=Math.hypot(shop.x-customer.x,shop.z-customer.z);
    const base=rules.baseReward+shopBonus(p)+(p.day>=4?Math.floor(distance/12)+amount*3:0);
    return {id:i,customer,dough:dough[(number+i)%dough.length].id,sauce:sauce[(number+i)%sauce.length].id,toppings:chosen,base};
  });
}
export function matchesOrder(order, selection) {
  return !!order && selection.dough === order.dough && selection.sauce === order.sauce
    && selection.toppings.length === order.toppings.length
    && order.toppings.every(t => selection.toppings.includes(t));
}
