import { customers, rules, upgrades, vehicles } from '../config/content.js';
import { achievements, emptyDailyStats } from './objectives.js';
const addUnique=(list,value)=>list.includes(value)?list:[...list,value];
export function initialProgress() {
  return {coins:0,day:1,dailyOrders:0,dailyEarnings:0,totalOrders:0,perfectDeliveries:0,fastDeliveries:0,
    lifetimeEarnings:0,visited:[],completed:[],dailyStats:emptyDailyStats(),dailyClaimed:false,purchased:[],vehicle:'rusty'};
}
// A repeatable late-game starting point for the separate testing save.
export function initialTestProgress() {
  const coins=upgrades.reduce((sum,u)=>sum+u.price,1000);
  return {...initialProgress(),day:20,coins,lifetimeEarnings:coins,totalOrders:57,
    perfectDeliveries:10,fastDeliveries:5,visited:customers.map(c=>c.id),completed:achievements.map(a=>a.id)};
}
export function recordDelivery(p,reward,condition,order) {
  const perfect=condition===100?1:0,fast=reward.speed===rules.speedBonus?1:0;
  return {...p,coins:p.coins+reward.total,dailyOrders:p.dailyOrders+1,dailyEarnings:p.dailyEarnings+reward.total,
    totalOrders:p.totalOrders+1,perfectDeliveries:p.perfectDeliveries+perfect,fastDeliveries:p.fastDeliveries+fast,
    lifetimeEarnings:p.lifetimeEarnings+reward.total,visited:addUnique(p.visited,order.customer.id),
    dailyStats:{perfect:p.dailyStats.perfect+perfect,fast:p.dailyStats.fast+fast,
      pepperoni:p.dailyStats.pepperoni+(order.toppings.includes('pepperoni')?1:0),
      customers:addUnique(p.dailyStats.customers,order.customer.id)}};
}
export function nextDay(p) {
  return p.dailyOrders<rules.ordersPerDay?p:{...p,day:p.day+1,dailyOrders:0,dailyEarnings:0,dailyStats:emptyDailyStats(),dailyClaimed:false};
}
export function buyUpgrade(p,id) {
  const u=upgrades.find(u=>u.id===id);
  if(!u||p.purchased.includes(id)||!u.available(p)||p.coins<u.price)return p;
  return {...p,coins:p.coins-u.price,purchased:[...p.purchased,id],vehicle:Object.hasOwn(vehicles,id)?id:p.vehicle};
}
