import { customers } from '../config/content.js';
const goal = (id,name,target,value,coins=0,unlock='',description='') => ({id,name,target,value,coins,unlock,description});
export const achievements = [
  goal('first','First delivery',1,p=>p.totalOrders,10,'','Deliver a pizza'),
  goal('careful','Careful driver',3,p=>p.perfectDeliveries,0,'Golden pizza sign','Make 3 perfect deliveries'),
  goal('speed','Speedy delivery',5,p=>p.fastDeliveries,25,'','Make 5 fast deliveries'),
  goal('chef','Pizza chef',15,p=>p.totalOrders,0,'Sourdough','Deliver 15 pizzas'),
  goal('experienced','Experienced driver',25,p=>p.totalOrders,45,'','Deliver 25 pizzas'),
  goal('precision','Precision driver',10,p=>p.perfectDeliveries,0,'Olives','Make 10 perfect deliveries'),
  goal('explorer','Exploring the town',customers.length,p=>p.visited.length,45,'','Deliver to all 8 customers'),
  goal('millionaire','Pizza entrepreneur',1000,p=>p.lifetimeEarnings,50,'','Earn 1,000 coins in total'),
  goal('expert','Delivery expert',30,p=>p.totalOrders,0,'Delivery car','Deliver 30 pizzas'),
  goal('veteran','Business veteran',20,p=>p.day,75,'','Reach day 20')
];
export const emptyDailyStats = () => ({ perfect:0, fast:0, pepperoni:0, customers:[] });
const dailyGoals = [
  goal('perfect','Deliver 2 perfect pizzas',2,p=>p.dailyStats.perfect,20),
  goal('fast','Make 1 fast delivery',1,p=>p.dailyStats.fast,15),
  goal('pepperoni','Deliver 3 pepperoni pizzas',3,p=>p.dailyStats.pepperoni,25),
  goal('variety','Deliver to 3 different customers',3,p=>p.dailyStats.customers.length,25)
];
export function dailyObjective(p) {
  return p.day < 3 ? null : dailyGoals[((Math.imul(p.day, 0x9e3779b1) >>> 16) % dailyGoals.length)];
}
export function collectObjectives(p) {
  const events=[];
  let progress={...p,completed:[...p.completed]};
  const daily=dailyObjective(progress);
  if(daily&&!progress.dailyClaimed&&daily.value(progress)>=daily.target){
    progress.dailyClaimed=true;progress.coins+=daily.coins;progress.dailyEarnings+=daily.coins;progress.lifetimeEarnings+=daily.coins;
    events.push({name:daily.name,coins:daily.coins,daily:true});
  }
  for(const a of achievements) {
    if(progress.completed.includes(a.id)||a.value(progress)<a.target)continue;
    progress.completed.push(a.id);
    progress.coins+=a.coins;progress.dailyEarnings+=a.coins;progress.lifetimeEarnings+=a.coins;
    events.push({name:a.name,coins:a.coins,unlock:a.unlock});
  }
  return {progress:events.length?progress:p,events,bonus:events.reduce((sum,e)=>sum+e.coins,0)};
}
