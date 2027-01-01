import { makeOrders, matchesOrder } from '../pizza/orders.js';
import { deliveryReward } from '../delivery/rewards.js';
import { buyUpgrade, nextDay, recordDelivery } from '../progression/progress.js';
import { achievements, collectObjectives, dailyObjective } from '../progression/objectives.js';
import { rules, vehicles } from '../config/content.js';

export function createGame(progress, save) {
  let phase='ready', offers=[], order=null, seconds=0, condition=100;
  const commit = updated => {progress=updated;save(progress);};
  function newOffers(){offers=makeOrders(progress);order=offers.length===1?offers[0]:null;}
  const existing=collectObjectives(progress);
  if(existing.progress!==progress)commit(existing.progress);
  newOffers();
  return {
    get progress(){return progress;},get order(){return order;},get offers(){return offers;},
    get phase(){return phase;},get seconds(){return seconds;},get condition(){return condition;},
    get achievements(){return achievements;},get dailyObjective(){return dailyObjective(progress);},
    selectOrder(id){if(phase!=='ready'||!offers.some(o=>o.id===id))return false;order=offers.find(o=>o.id===id);return true;},
    bake(selection){
      if(phase!=='ready'||!matchesOrder(order,selection))return false;
      phase='delivery';seconds=0;condition=100;return true;
    },
    tick(dt){if(phase==='delivery')seconds+=dt;},
    collision(){if(phase==='delivery')condition=Math.max(0,condition-rules.collisionDamage);},
    deliver(){
      if(phase!=='delivery')return null;
      const reward=deliveryReward(seconds,condition,order.base);
      const scored=collectObjectives(recordDelivery(progress,reward,condition,order));
      const result={...reward,bonus:scored.bonus,events:scored.events,condition,seconds,customer:order.customer.name};
      phase='ready';commit(scored.progress);newOffers();return result;
    },
    buy(id){
      if(phase!=='ready')return false;
      const updated=buyUpgrade(progress,id);
      if(updated===progress)return false;
      commit(updated);newOffers();return true;
    },
    selectVehicle(id){
      if(!Object.hasOwn(vehicles,id)||(id!=='rusty'&&!progress.purchased.includes(id)))return false;
      if(progress.vehicle!==id)commit({...progress,vehicle:id});return true;
    },
    closeDay(){
      if(phase!=='ready')return false;
      const updated=nextDay(progress);
      if(updated===progress)return false;
      const scored=collectObjectives(updated);commit(scored.progress);newOffers();return true;
    }
  };
}
