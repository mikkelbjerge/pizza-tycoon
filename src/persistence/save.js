import { initialProgress } from '../progression/progress.js';
import { customers, upgrades, vehicles } from '../config/content.js';
import { achievements } from '../progression/objectives.js';
const key='pizza-tycoon-save-v1';
const number=n=>Number.isSafeInteger(n)&&n>=0;
const ids=(list,valid)=>Array.isArray(list)&&new Set(list).size===list.length&&list.every(id=>valid.includes(id));
export function loadProgress(storage){
  try{
    const saved=JSON.parse(storage.getItem(key));
    if(![1,2].includes(saved?.version))return initialProgress();
    const old=saved.progress;
    const counters=['coins','day','dailyOrders','dailyEarnings','totalOrders','perfectDeliveries'];
    if(!old||!counters.every(k=>number(old[k]))||old.day<1||old.dailyOrders>old.totalOrders||old.perfectDeliveries>old.totalOrders
      ||!ids(old.purchased,upgrades.map(u=>u.id))||!Object.hasOwn(vehicles,old.vehicle)||(old.vehicle!=='rusty'&&!old.purchased.includes(old.vehicle)))return initialProgress();
    if(saved.version===1){
      return {...initialProgress(),...old,lifetimeEarnings:old.coins+upgrades.filter(u=>old.purchased.includes(u.id)).reduce((sum,u)=>sum+u.price,0)};
    }
    const p=old, customerIds=customers.map(c=>c.id);
    if(!number(p.fastDeliveries)||p.fastDeliveries>p.totalOrders||!number(p.lifetimeEarnings)||p.lifetimeEarnings<p.coins
      ||!ids(p.visited,customerIds)||!ids(p.completed,achievements.map(a=>a.id))||typeof p.dailyClaimed!=='boolean'
      ||!p.dailyStats||!['perfect','fast','pepperoni'].every(k=>number(p.dailyStats[k])&&p.dailyStats[k]<=p.dailyOrders)
      ||!ids(p.dailyStats.customers,customerIds))return initialProgress();
    return p;
  }catch{return initialProgress();}
}
export function saveProgress(storage,progress){
  try{storage.setItem(key,JSON.stringify({version:2,progress}));return true;}catch{return false;}
}
