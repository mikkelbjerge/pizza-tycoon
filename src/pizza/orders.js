import { customers, doughs, toppings } from '../config/content.js';

export function makeOrder(number) {
  return {
    customer: customers[number % customers.length],
    dough: doughs[number % doughs.length].id,
    sauce: 'tomato',
    toppings: [toppings[number % toppings.length].id, toppings[(number + 1) % toppings.length].id]
  };
}

export function matchesOrder(order, selection) {
  return selection.dough === order.dough && selection.sauce === order.sauce
    && selection.toppings.length === order.toppings.length
    && order.toppings.every(t => selection.toppings.includes(t));
}
