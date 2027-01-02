import { describe, expect, it } from 'vitest';
import { createGame } from '../src/game/game.js';
import { initialProgress, initialTestProgress } from '../src/progression/progress.js';
import { loadProgress, saveProgress } from '../src/persistence/save.js';
import { availableIngredients, availableCustomers, toppings, doughs, sauces, upgrades, vehicles } from '../src/config/content.js';
import { achievements, collectObjectives, dailyObjective } from '../src/progression/objectives.js';

function setup(p=initialProgress()) {return createGame(p,()=>{});}
function deliver(game,index=0) {
  expect(game.selectOrder(index)).toBe(true);
  expect(game.bake(game.order)).toBe(true);
  return game.deliver();
}
describe('content expansion',()=>{
  it('unlocks only available ingredients and three selectable orders on day 4',()=>{
    const game=setup();
    expect(game.offers).toHaveLength(1);
    expect(availableIngredients(toppings,game.progress)).toHaveLength(3);
    for(let i=1;i<=3;i++){
      for(let j=0;j<3;j++)deliver(game);
      expect(game.closeDay()).toBe(true);
    }
    expect(game.progress.day).toBe(4);
    expect(game.offers).toHaveLength(3);
    expect(game.order).toBeNull();
    expect(game.bake({dough:'classic',sauce:'tomato',toppings:['cheese']})).toBe(false);
    expect(new Set(game.offers.map(o=>o.customer.id)).size).toBe(3);
    expect(game.selectOrder(2)).toBe(true);
    expect(game.bake(game.order)).toBe(true);
    expect(game.selectOrder(0)).toBe(false);
    const result=game.deliver();
    expect(result.base).toBeGreaterThan(20);
    expect(game.deliver()).toBeNull();
  });
  it('grants one-time achievement and daily rewards, resets daily progress only',()=>{
    const game=setup({...initialProgress(),day:3});
    const result=deliver(game);
    expect(result.events).toContainEqual(expect.objectContaining({name:'First delivery',coins:10}));
    expect(deliver(game).events.some(e=>e.name==='First delivery')).toBe(false);
    let p={...game.progress,dailyStats:{perfect:5,fast:5,pepperoni:5,customers:['blue','green','yellow']}};
    const earned=collectObjectives(p);
    expect(earned.events.filter(e=>e.daily)).toHaveLength(1);
    expect(collectObjectives(earned.progress).events).toEqual([]);
    const g=setup({...earned.progress,dailyOrders:3,totalOrders:3});
    expect(g.closeDay()).toBe(true);
    expect(g.progress.dailyClaimed).toBe(false);
    expect(g.progress.dailyStats.customers).toEqual([]);
    expect(g.progress.completed).toContain('first');
    expect(dailyObjective({...initialProgress(),day:2})).toBeNull();
  });
  it('allows premium ingredients and vehicles only after achievement plus payment',()=>{
    const game=setup({...initialProgress(),coins:2000,lifetimeEarnings:2000,day:20});
    expect(game.buy('car')).toBe(false);
    expect(game.buy('olives')).toBe(false);
    expect(game.buy('sourdough')).toBe(false);
    expect(game.buy('electric')).toBe(true);
    expect(game.progress.vehicle).toBe('electric');
    const g=setup({...game.progress,totalOrders:30,perfectDeliveries:10});
    for(const id of ['car','olives','sourdough'])expect(g.buy(id)).toBe(true);
    expect(g.buy('car')).toBe(false);
    expect(availableIngredients(doughs,g.progress)).toHaveLength(4);
    expect(availableIngredients(toppings,g.progress)).toHaveLength(10);
    expect(availableIngredients(sauces,g.progress)).toHaveLength(3);
    expect(availableCustomers(g.progress)).toHaveLength(8);
    expect(Object.keys(vehicles)).toHaveLength(5);
    expect(upgrades.filter(u=>u.category==='shop')).toHaveLength(5);
    expect(achievements).toHaveLength(10);
  });
  it('simulates all 20 days and continues indefinitely with valid orders',()=>{
    const game=setup();
    for(let day=1;day<=21;day++){
      expect(game.progress.day).toBe(day);
      for(let i=0;i<3;i++){
        for(const o of game.offers){
          expect(availableIngredients(doughs,game.progress).some(d=>d.id===o.dough)).toBe(true);
          expect(availableIngredients(sauces,game.progress).some(s=>s.id===o.sauce)).toBe(true);
          expect(o.toppings.every(t=>availableIngredients(toppings,game.progress).some(a=>a.id===t))).toBe(true);
          expect(availableCustomers(game.progress).some(c=>c.id===o.customer.id)).toBe(true);
        }
        deliver(game,i%game.offers.length);
      }
      expect(game.closeDay()).toBe(true);
    }
    expect(game.progress.day).toBe(22);
    expect(game.progress.totalOrders).toBe(63);
    expect(game.progress.completed).toContain('veteran');
    expect(game.progress.coins).toBeGreaterThan(2000);
  });
  it('migrates the existing v1 save and preserves upgrades, coins and counts',()=>{
    const old={coins:85,day:5,dailyOrders:1,dailyEarnings:40,totalOrders:13,perfectDeliveries:3,purchased:['sport','sign'],vehicle:'sport'};
    const storage={value:JSON.stringify({version:1,progress:old}),getItem(){return this.value;},setItem(k,v){this.value=v;}};
    const migrated=loadProgress(storage);
    expect(migrated).toMatchObject(old);
    expect(migrated.lifetimeEarnings).toBe(220);
    expect(migrated.visited).toEqual([]);
    const game=createGame(migrated,p=>saveProgress(storage,p));
    const coins=game.progress.coins;
    expect(coins).toBeGreaterThanOrEqual(old.coins);
    const restored=createGame(loadProgress(storage),p=>saveProgress(storage,p));
    expect(restored.progress.coins).toBe(coins);
    expect(restored.progress.purchased).toEqual(old.purchased);
    expect(restored.progress.vehicle).toBe('sport');
  });
});

it('restores persisted progress at every milestone through day 21 with purchased upgrades',()=>{
  const storage={value:null,getItem(){return this.value;},setItem(k,v){this.value=v;}};
  const restore=()=>createGame(loadProgress(storage),p=>expect(saveProgress(storage,p)).toBe(true));
  let game=restore();
  function reload(){
    const saved=game.progress;game=restore();
    expect(game.progress).toEqual(saved);
    expect(game.phase).toBe('ready');
  }
  for(let day=1;day<=21;day++){
    expect(game.progress.day).toBe(day);
    for(let i=0;i<3;i++){
      const index=i%game.offers.length;
      expect(game.selectOrder(index)).toBe(true);
      expect(game.bake(game.order)).toBe(true);
      game.tick(24+i*12);
      if(i===2)game.collision();
      const before=game.progress.coins;
      const result=game.deliver();
      expect(game.progress.coins).toBe(before+result.total+result.bonus);
      expect(game.deliver()).toBeNull();
      reload();
    }
    for(const upgrade of upgrades){
      if(upgrade.available(game.progress)&&!game.progress.purchased.includes(upgrade.id)&&game.progress.coins>=upgrade.price){
        expect(game.buy(upgrade.id)).toBe(true);
        reload();
      }
    }
    expect(game.closeDay()).toBe(true);
    reload();
  }
  expect(game.progress.day).toBe(22);
  expect(game.progress.totalOrders).toBe(63);
  expect(game.progress.completed).toContain('veteran');
  expect([...game.progress.purchased].sort()).toEqual(upgrades.map(u=>u.id).sort());
});

it('unlocks every upgrade in a separately persisted, resettable testing profile',()=>{
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const normal={...initialProgress(),day:4,coins:99,lifetimeEarnings:99};
  expect(saveProgress(storage,normal)).toBe(true);
  const original=JSON.stringify([...data]);
  const test=createGame(loadProgress(storage,true),p=>saveProgress(storage,p,true));
  expect(test.progress).toEqual(initialTestProgress());
  expect(JSON.stringify([...data])).toBe(original);
  expect(test.progress.day).toBe(20);
  expect(test.progress.purchased).toEqual([]);
  expect(achievements.every(a=>a.value(test.progress)>=a.target)).toBe(true);
  for(const u of upgrades){
    expect(u.available(test.progress)).toBe(true);
    expect(test.buy(u.id)).toBe(true);
  }
  expect(test.progress.coins).toBe(1000);
  expect(loadProgress(storage,true)).toEqual(test.progress);
  expect(availableIngredients(toppings,test.progress)).toEqual(toppings);
  expect(availableCustomers(test.progress)).toEqual(availableCustomers({...initialProgress(),day:20}));
  expect(loadProgress(storage)).toEqual(normal);
  expect(saveProgress(storage,initialTestProgress(),true)).toBe(true);
  expect(loadProgress(storage,true)).toEqual(initialTestProgress());
  expect(loadProgress(storage)).toEqual(normal);
  expect(JSON.stringify([...data].filter(([k])=>k==='pizza-tycoon-save-v1'))).toBe(original);
  expect(loadProgress(null,true)).toEqual(initialTestProgress());
});
