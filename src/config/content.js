export const doughs = [
  { id: 'classic', label: 'Classic', icon: '🥖', day: 1 },
  { id: 'thin', label: 'Thin', icon: '🫓', day: 1 },
  { id: 'thick', label: 'Thick', icon: '🍞', day: 6 },
  { id: 'sourdough', label: 'Sourdough', icon: '🥐', premium: true }
];
export const sauces = [
  { id: 'tomato', label: 'Tomato', icon: '🍅', day: 1 },
  { id: 'bbq', label: 'BBQ', icon: '🥫', day: 4 },
  { id: 'garlic', label: 'Garlic', icon: '🧄', day: 10 }
];
export const toppings = [
  { id: 'cheese', label: 'Cheese', icon: '🧀', day: 1 },
  { id: 'ham', label: 'Ham', icon: '🍖', day: 1 },
  { id: 'mushroom', label: 'Mushroom', icon: '🍄', day: 1 },
  { id: 'pepperoni', label: 'Pepperoni', icon: '🥩', day: 2 },
  { id: 'pineapple', label: 'Pineapple', icon: '🍍', day: 4 },
  { id: 'bacon', label: 'Bacon', icon: '🥓', day: 6 },
  { id: 'chicken', label: 'Chicken', icon: '🍗', day: 8 },
  { id: 'onion', label: 'Onion', icon: '🧅', day: 10 },
  { id: 'pepper', label: 'Pepper', icon: '🫑', day: 12 },
  { id: 'olives', label: 'Olives', icon: '🫒', premium: true }
];
// Shared street layout and house entrances. x/z on customers remain delivery coordinates.
export const streets = {centres:[-30,0,30], width:7, sidewalkWidth:9.1};
function customer(id,name,houseX,houseZ,color,day) {
  const candidates=streets.centres.flatMap(centre=>[
    {dx:Math.sign(centre-houseX),dz:0,distance:Math.abs(centre-houseX)},
    {dx:0,dz:Math.sign(centre-houseZ),distance:Math.abs(centre-houseZ)}
  ]).sort((a,b)=>a.distance-b.distance);
  const front=candidates[0];
  const offset=Math.min(4.8,front.distance-(streets.width+streets.sidewalkWidth)/4);
  return {id,name,houseX,houseZ,color,day,front,
    x:houseX+front.dx*offset,z:houseZ+front.dz*offset};
}
export const customers = [
  customer('blue','Blue House',16,-10.2,'#58a8ff',1),
  customer('green','Green House',9,21.8,'#73d49c',1),
  customer('yellow','Yellow House',-22,19.8,'#f5bc51',1),
  customer('pink','Pink House',-11,22,'#d99e8e',4),
  customer('cream','Cream House',18,12,'#e0c49b',8),
  customer('teal','Teal House',-14,-21.5,'#95b9c9',12),
  customer('purple','Purple House',15,-21.7,'#d0a6d9',14),
  customer('orange','Orange House',-22,-15,'#edc879',17)
];
export const shop = { x: -12, z: -9, bikeX: -7, bikeZ: -3 };
export const vehicles = {
  rusty: { name: 'Rusty bike', maxSpeed: 6, acceleration: 3, braking: 7, turnSpeed: 3.2, color: '#b8683a', type: 'bike' },
  sport: { name: 'Sport bike', maxSpeed: 9, acceleration: 6, braking: 10, turnSpeed: 4.8, color: '#25a9d8', type: 'bike' },
  electric: { name: 'Electric bike', maxSpeed: 11, acceleration: 7, braking: 11, turnSpeed: 4.6, color: '#58bd7c', type: 'electric' },
  scooter: { name: 'Motor scooter', maxSpeed: 13, acceleration: 8, braking: 12, turnSpeed: 4.2, color: '#e2674f', type: 'scooter' },
  car: { name: 'Delivery car', maxSpeed: 16, acceleration: 9, braking: 13, turnSpeed: 3.6, color: '#efb942', type: 'car' }
};
export const rules = { ordersPerDay: 3, baseReward: 20, speedBonus: 10, conditionBonus: 10, fastSeconds: 30, collisionDamage: 15, pedestrianDamage: 30, pickupRadius: 2.2, npcImmunity: 2.0 };
const upgrade = (id,name,icon,price,description,requirement,available,category,bonus=0) =>
  ({id,name,icon,price,description,requirement,available,category,bonus});
export const upgrades = [
  upgrade('sport','Sport bike','🚲',90,'Faster, easier to steer','Day 2',s=>s.day>=2,'vehicle'),
  upgrade('electric','Electric bike','🚲',200,'Faster acceleration','Day 4',s=>s.day>=4,'vehicle'),
  upgrade('scooter','Motor scooter','🛵',400,'Higher top speed','Day 8',s=>s.day>=8,'vehicle'),
  upgrade('car','Delivery car','🚗',650,'Fastest delivery vehicle','30 deliveries',s=>s.totalOrders>=30,'vehicle'),
  upgrade('sign','Golden pizza sign','⭐',45,'+2 coins per delivery','3 perfect deliveries',s=>s.perfectDeliveries>=3,'shop',2),
  upgrade('counter','Improved counter','🍕',110,'Unlock 3-topping orders early; +2 coins per delivery','Day 6',s=>s.day>=6,'shop',2),
  upgrade('oven','Better oven','🔥',145,'+3 coins per delivery','Day 8',s=>s.day>=8,'shop',3),
  upgrade('renovation','Shop renovation','🎨',190,'+4 coins per delivery','Day 10',s=>s.day>=10,'shop',4),
  upgrade('expansion','Shop expansion','🏠',290,'+6 coins per delivery and seating','Day 14',s=>s.day>=14,'shop',6),
  upgrade('sourdough','Sourdough','🥐',60,'Premium dough for new orders','15 correct deliveries',s=>s.totalOrders>=15,'ingredient'),
  upgrade('olives','Olives','🫒',65,'Premium topping','10 perfect deliveries',s=>s.perfectDeliveries>=10,'ingredient')
];
export const availableIngredients = (items,p) => items.filter(i=>i.premium?p.purchased.includes(i.id):p.day>=i.day);
export const availableCustomers = p => customers.filter(c=>p.day>=c.day);
export const shopBonus = p => upgrades.filter(u=>p.purchased.includes(u.id)).reduce((sum,u)=>sum+u.bonus,0);
