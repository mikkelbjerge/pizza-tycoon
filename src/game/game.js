import { makeOrder, matchesOrder } from '../pizza/orders.js';
import { deliveryReward } from '../delivery/rewards.js';
import { buyUpgrade, nextDay, recordDelivery } from '../progression/progress.js';
import { rules } from '../config/content.js';

export function createGame(progress, save) {
  let phase = 'ready';
  let order = makeOrder(progress.totalOrders);
  let seconds = 0;
  let condition = 100;
  const commit = updated => { progress = updated; save(progress); };
  return {
    get progress() { return progress; },
    get order() { return order; },
    get phase() { return phase; },
    get seconds() { return seconds; },
    get condition() { return condition; },
    bake(selection) {
      if (phase !== 'ready' || !matchesOrder(order, selection)) return false;
      phase = 'delivery'; seconds = 0; condition = 100;
      return true;
    },
    tick(dt) { if (phase === 'delivery') seconds += dt; },
    collision() { if (phase === 'delivery') condition = Math.max(0, condition - rules.collisionDamage); },
    deliver() {
      if (phase !== 'delivery') return null;
      const reward = deliveryReward(seconds, condition);
      const result = { ...reward, condition, seconds, customer: order.customer.name };
      phase = 'ready';
      commit(recordDelivery(progress, reward, condition));
      order = makeOrder(progress.totalOrders);
      return result;
    },
    buy(id) {
      const updated = buyUpgrade(progress, id);
      if (updated === progress) return false;
      commit(updated); return true;
    },
    selectVehicle(id) {
      if (id !== 'rusty' && (id !== 'sport' || !progress.purchased.includes(id))) return false;
      if (progress.vehicle !== id) commit({ ...progress, vehicle: id });
      return true;
    },
    closeDay() {
      if (phase !== 'ready') return false;
      const updated = nextDay(progress);
      if (updated === progress) return false;
      commit(updated); return true;
    }
  };
}
