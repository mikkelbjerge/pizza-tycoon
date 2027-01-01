import { rules, upgrades } from '../config/content.js';

export function initialProgress() {
  return { coins: 0, day: 1, dailyOrders: 0, dailyEarnings: 0, totalOrders: 0, perfectDeliveries: 0, purchased: [], vehicle: 'rusty' };
}

export function recordDelivery(progress, reward, condition) {
  return { ...progress, coins: progress.coins + reward.total, dailyOrders: progress.dailyOrders + 1,
    dailyEarnings: progress.dailyEarnings + reward.total, totalOrders: progress.totalOrders + 1, perfectDeliveries: progress.perfectDeliveries + (condition === 100 ? 1 : 0) };
}

export function nextDay(progress) {
  return progress.dailyOrders < rules.ordersPerDay ? progress : { ...progress, day: progress.day + 1, dailyOrders: 0, dailyEarnings: 0 };
}

export function buyUpgrade(progress, id) {
  const upgrade = upgrades.find(u => u.id === id);
  if (!upgrade || progress.purchased.includes(id) || !upgrade.available(progress) || progress.coins < upgrade.price) return progress;
  return { ...progress, coins: progress.coins - upgrade.price, purchased: [...progress.purchased, id],
    vehicle: id === 'sport' ? 'sport' : progress.vehicle };
}
