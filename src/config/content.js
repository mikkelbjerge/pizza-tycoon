export const doughs = [
  { id: 'classic', label: 'Classic', icon: '🥖' },
  { id: 'thin', label: 'Thin', icon: '🫓' }
];
export const sauces = [{ id: 'tomato', label: 'Tomato', icon: '🍅' }];
export const toppings = [
  { id: 'cheese', label: 'Cheese', icon: '🧀' },
  { id: 'ham', label: 'Ham', icon: '🍖' },
  { id: 'mushroom', label: 'Mushroom', icon: '🍄' }
];
export const customers = [
  { name: 'Blue House', x: 16, z: -7, color: '#58a8ff' },
  { name: 'Green House', x: 15, z: 23, color: '#73d49c' },
  { name: 'Yellow House', x: -23, z: 15, color: '#f5bc51' }
];
export const shop = { x: -12, z: -9, bikeX: -7, bikeZ: -3 };
export const vehicles = {
  rusty: { name: 'Rusty bike', maxSpeed: 6, acceleration: 3, braking: 7, turnSpeed: 3.2, color: '#b8683a' },
  sport: { name: 'Sport bike', maxSpeed: 9, acceleration: 6, braking: 10, turnSpeed: 4.8, color: '#25a9d8' }
};
export const rules = { ordersPerDay: 3, baseReward: 20, speedBonus: 10, conditionBonus: 10, fastSeconds: 30, collisionDamage: 15 };
export const upgrades = [
  { id: 'sport', name: 'Sport bike', icon: '🚲', price: 90, description: 'Faster, easier to steer', requirement: 'Day 2', available: s => s.day >= 2 },
  { id: 'sign', name: 'Golden pizza sign', icon: '⭐', price: 45, description: 'A golden sign for your shop', requirement: '3 perfect deliveries', available: s => s.perfectDeliveries >= 3 }
];
