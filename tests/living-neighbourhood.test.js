import { expect,it } from 'vitest';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { createLighting } from '../src/world/lighting.js';
import { Scene } from '@babylonjs/core/scene.js';
import { createWorld } from '../src/world/world.js';
import { createPlayer } from '../src/player/player.js';
import { createLivingNeighbourhood,sidewalkLoop,routePose,segmentDistance } from '../src/world/living-neighbourhood.js';
import { createGame } from '../src/game/game.js';
import { initialProgress } from '../src/progression/progress.js';
import { customers, streets } from '../src/config/content.js';

it('keeps walkers on sidewalks and detects swept encounters rather than stationary overlaps',()=>{
  for(const x of [-30,0])for(const z of [-30,0]){
    const loop=sidewalkLoop(x,z),length=4*Math.abs(loop[0].x-loop[1].x);
    for(let d=-1;d<length*2;d+=.3){
      const p=routePose(loop,d);
      const offset=Math.min(...streets.centres.flatMap(c=>[Math.abs(p.x-c),Math.abs(p.z-c)]));
      expect(offset).toBeGreaterThan(streets.width/2);
      expect(offset).toBeLessThan(streets.sidewalkWidth/2);
    }
    expect(routePose(loop,0)).toEqual(routePose(loop,length));
  }
  expect(segmentDistance({x:-2,z:0},{x:2,z:0},{x:0,z:.2})).toBeCloseTo(.2);
  expect(segmentDistance({x:-2,z:0},{x:-1,z:0},{x:0,z:.2})).toBeGreaterThan(1);
});

it('drops pizza, requires a nearby dismounted pickup, and forfeits the speed bonus exactly once',()=>{
  const game=createGame(initialProgress(),()=>{});
  const p={x:2,z:3};
  expect(game.dropPizza(p)).toBe(false);
  expect(game.bake(game.order)).toBe(true);
  expect(game.dropPizza(p)).toBe(true);
  expect(game.phase).toBe('dropped');
  expect(game.condition).toBe(70);
  expect(game.dropPizza(p)).toBe(false);
  expect(game.deliver()).toBeNull();
  expect(game.pickupPizza(p,true)).toBe(false);
  expect(game.pickupPizza({x:20,z:20},false)).toBe(false);
  expect(game.closeDay()).toBe(false);
  expect(game.pickupPizza(p,false)).toBe(true);
  expect(game.pickupPizza(p,false)).toBe(false);
  const result=game.deliver();
  expect(result.speed).toBe(0);
  expect(result.quality).toBe(7);
  expect(game.progress.totalOrders).toBe(1);
  expect(game.progress.fastDeliveries).toBe(0);
  expect(game.deliver()).toBeNull();
});

it('requires a free replacement of the same order after a dog eats the pizza, without resetting the lost bonus',()=>{
  const game=createGame({...initialProgress(),day:4,coins:100},()=>{});
  game.selectOrder(1);const order=game.order;
  game.bake(order);game.tick(9);
  expect(game.dropPizza({x:5,z:6},true)).toBe(true);
  expect(game.phase).toBe('dogEating');
  expect(game.pickupPizza({x:5,z:6},false)).toBe(false);
  expect(game.pizzaEaten()).toBe(true);
  expect(game.phase).toBe('replacing');
  expect(game.progress.coins).toBe(100);
  expect(game.selectOrder(0)).toBe(false);
  expect(game.order).toBe(order);
  expect(game.closeDay()).toBe(false);
  expect(game.bake({dough:'wrong',sauce:'tomato',toppings:[]})).toBe(false);
  expect(game.bake(order)).toBe(true);
  expect(game.condition).toBe(100);
  expect(game.seconds).toBe(9);
  expect(game.deliver().speed).toBe(0);
  expect(game.progress.totalOrders).toBe(1);
});

it('animates six pedestrians, two dogs, birds, drop marker and customer while keeping the existing colliders',()=>{
  const engine=new NullEngine(),scene=new Scene(engine),world=createWorld(scene),player=createPlayer(world);
  const colliders=scene.meshes.filter(m=>m.checkCollisions);
  const life=createLivingNeighbourhood(world);
  const camera=new FreeCamera('view',new Vector3(0,7,0),scene);camera.setTarget(Vector3.Zero());
  createLighting(scene,world);scene.render();
  expect(life.residents).toHaveLength(8);
  expect(life.residents.filter(r=>r.pet)).toHaveLength(2);
  expect(scene.meshes.filter(m=>m.checkCollisions)).toEqual(colliders);
  const r=life.residents[1],start={...r.p};
  life.update(1,player.position,null,'ready',null);
  expect(r.p.x!==start.x||r.p.z!==start.z).toBe(true);
  const pet={...r.dogP};
  expect(life.contact(pet,pet,false,'rusty')).toBeNull();
  const before={x:pet.x-1,z:pet.z},after={x:pet.x+1,z:pet.z};
  expect(life.contact(before,after,false,'rusty')).toBe(r);
  expect(life.contact(before,after,false,'rusty')).toBeNull();
  life.dogEncounter(r,after);
  let eaten=0;
  for(let i=0;i<50;i++)if(life.update(.05,after,null,'dogEating',after))eaten++;
  expect(eaten).toBe(1);
  expect(r.encounter).toBeNull();
  expect(scene.getTransformNodeByName('dropped pizza').isEnabled()).toBe(true);
  life.update(.1,customers[0],customers[0],'delivery',null);
  expect(scene.getTransformNodeByName('dropped pizza').isEnabled()).toBe(false);
  expect(scene.getTransformNodeByName('waiting customer').isEnabled()).toBe(true);
  life.thankCustomer();life.update(.1,customers[0],null,'ready',null);
  expect(scene.getTransformNodeByName('customer pizza').isEnabled()).toBe(true);
  life.update(3,customers[0],null,'ready',null);
  expect(scene.getTransformNodeByName('waiting customer').isEnabled()).toBe(false);
  world.setUpgrades({day:20,purchased:['sign','counter','oven','renovation','expansion']});
  player.setVehicle('car');
  expect(scene.meshes.filter(m=>m.isEnabled()&&m.isVisible).length).toBeLessThan(235);
  scene.render();
  scene.dispose();engine.dispose();
});
