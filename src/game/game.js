import { makeOrders, matchesOrder } from '../pizza/orders.js';
import { deliveryReward } from '../delivery/rewards.js';
import { buyUpgrade, nextDay, recordDelivery } from '../progression/progress.js';
import { achievements, collectObjectives, dailyObjective } from '../progression/objectives.js';
import { rules, vehicles } from '../config/content.js';

export function createGame(progress, save) {
  let phase='ready', offers=[], order=null, seconds=0, condition=100, speedEligible=true, droppedPizza=null;
  const commit = updated => {progress=updated;save(progress);};
  function newOffers(){offers=makeOrders(progress);order=offers.length===1?offers[0]:null;}
  const existing=collectObjectives(progress);
  if(existing.progress!==progress)commit(existing.progress);
  newOffers();
  return {
    get progress(){return progress;},get order(){return order;},get offers(){return offers;},
    get phase(){return phase;},get seconds(){return seconds;},get condition(){return condition;},get droppedPizza(){return droppedPizza;},get speedEligible(){return speedEligible;},
    get achievements(){return achievements;},get dailyObjective(){return dailyObjective(progress);},
    selectOrder(id){if(phase!=='ready'||!offers.some(o=>o.id===id))return false;order=offers.find(o=>o.id===id);return true;},
    bake(selection){
      if(!['ready','replacing'].includes(phase)||!matchesOrder(order,selection))return false;
      if(phase==='ready'){seconds=0;speedEligible=true;}
      phase='delivery';condition=100;droppedPizza=null;return true;
    },
    tick(dt){if(phase!=='ready')seconds+=dt;},
    dropPizza(position,withDog=false){
      if(phase!=='delivery')return false;
      droppedPizza={x:position.x,z:position.z};
      condition=Math.max(0,condition-rules.pedestrianDamage);speedEligible=false;
      phase=withDog?'dogEating':'dropped';return true;
    },
    pickupPizza(position,mounted){
      if(phase!=='dropped'||mounted||Math.hypot(position.x-droppedPizza.x,position.z-droppedPizza.z)>rules.pickupRadius)return false;
      droppedPizza=null;phase='delivery';return true;
    },
    pizzaEaten(){
      if(phase!=='dogEating')return false;
      droppedPizza=null;phase='replacing';return true;
    },
    collision(){if(phase==='delivery')condition=Math.max(0,condition-rules.collisionDamage);},
    deliver(){
      if(phase!=='delivery')return null;
      const reward=deliveryReward(seconds,condition,order.base,speedEligible);
      const scored=collectObjectives(recordDelivery(progress,reward,condition,order));
      const result={...reward,bonus:scored.bonus,events:scored.events,condition,seconds,customer:order.customer.name};
      phase='ready';droppedPizza=null;commit(scored.progress);newOffers();return result;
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
