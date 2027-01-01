import { describe, expect, it } from 'vitest';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { createWorld } from '../src/world/world.js';
import { createPlayer, distance } from '../src/player/player.js';
import { customers } from '../src/config/content.js';

describe('Babylon world and movement', () => {
  it('walks, mounts the nearby bike, rides, brakes and dismounts', () => {
    const engine = new NullEngine();
    const scene = new Scene(engine);
    scene.collisionsEnabled = true;
    const world = createWorld(scene);
    const player = createPlayer(world);
    scene.meshes.forEach(m => m.computeWorldMatrix(true));
    const neutral = {x:0,y:0,run:false};
    const walk = {x:1,y:0,run:false};
    expect(player.toggleMount()).toBe(false);
    for(let i=0;i<78;i++)player.update(1/60,walk,0,'rusty',()=>{});
    expect(distance(player.position,player.bikePosition)).toBeLessThan(2.5);
    expect(player.toggleMount()).toBe(true);
    const start=player.position.clone();
    for(let i=0;i<60;i++)player.update(1/60,walk,0,'rusty',()=>{});
    expect(distance(player.position,start)).toBeGreaterThan(1);
    expect(distance(player.position,player.bikePosition)).toBeLessThan(.001);
    for(let i=0;i<90;i++)player.update(1/60,neutral,0,'rusty',()=>{});
    const stopped=player.position.clone();
    player.update(1/60,neutral,0,'rusty',()=>{});
    expect(distance(player.position,stopped)).toBeLessThan(.01);
    expect(player.toggleMount()).toBe(true);
    expect(player.mounted).toBe(false);
    scene.dispose();engine.dispose();
  });
  it('prevents movement through a solid wall', () => {
    const engine=new NullEngine(),scene=new Scene(engine);
    scene.collisionsEnabled=true;
    const world=createWorld(scene),player=createPlayer(world);
    world.box('test wall',-12,1, -2,5,2,.4,'#aabbcc',true);
    scene.meshes.forEach(m=>m.computeWorldMatrix(true));
    let bumps=0;
    for(let i=0;i<180;i++)player.update(1/60,{x:0,y:1,run:false},0,'rusty',()=>bumps++);
    expect(player.position.z).toBeLessThan(-2);
    expect(bumps).toBeGreaterThan(0);
    scene.dispose();engine.dispose();
  });
});

it('batches static decorations and animates upgrades and wheels without moving colliders',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const world=createWorld(scene),player=createPlayer(world);
  expect(scene.meshes.filter(m=>m.isEnabled()&&m.isVisible).length).toBeLessThan(140);
  const seating=scene.getTransformNodeByName('outdoor seating');
  const trophy=scene.getTransformNodeByName('day 20 celebration');
  expect(seating.isEnabled()).toBe(false);
  expect(trophy.isEnabled()).toBe(false);
  world.setUpgrades({day:20,purchased:['expansion','sign','oven','counter','renovation']});
  expect(seating.isEnabled()).toBe(true);
  expect(trophy.isEnabled()).toBe(true);
  const pin=scene.getMeshByName('destination pin'),y=pin.position.y;
  world.animate(.4);
  expect(pin.position.y).not.toBe(y);
  scene.meshes.forEach(m=>m.computeWorldMatrix(true));
  for(let i=0;i<78;i++)player.update(1/60,{x:1,y:0,run:false},0,'rusty',()=>{});
  expect(player.toggleMount()).toBe(true);
  const axle=scene.getTransformNodeByName('wheel axle');
  for(let i=0;i<60;i++)player.update(1/60,{x:1,y:0,run:false},0,'rusty',()=>{});
  expect(axle.rotation.x).not.toBe(0);
  player.setFirstPerson(true);expect(scene.getTransformNodeByName('avatar').isEnabled()).toBe(false);
  player.setFirstPerson(false);expect(scene.getTransformNodeByName('avatar').isEnabled()).toBe(true);
  scene.dispose();engine.dispose();
});

it('keeps every house and its roof clear of the street grid and its delivery marker usable',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const world=createWorld(scene),houses=scene.meshes.filter(m=>m.name==='house');
  expect(houses.length).toBe(customers.length);
  for(const customer of customers){
    const house=houses.find(m=>m.position.x===customer.x&&Math.abs(m.position.z-customer.z-4.8)<.001);
    expect(house).toBeDefined();
    for(const centre of [-30,0,30]){
      // Include roof overhang, not just the wall collision volume.
      expect(Math.abs(house.position.x-centre)).toBeGreaterThanOrEqual(3.5+4.1);
      expect(Math.abs(house.position.z-centre)).toBeGreaterThanOrEqual(3.5+3.35);
    }
    world.setDestination(customer);
    expect(world.marker.position.x).toBe(customer.x);
    expect(world.marker.position.z).toBe(customer.z);
    for(const other of houses){
      expect(Math.abs(other.position.x-customer.x)>3.5||Math.abs(other.position.z-customer.z)>3).toBe(true);
    }
  }
  scene.dispose();engine.dispose();
});

it('keeps a seated scooter rider still while the wheels turn, then restores walking and cycling',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  scene.collisionsEnabled=true;
  const world=createWorld(scene),player=createPlayer(world);
  scene.meshes.forEach(m=>m.computeWorldMatrix(true));
  const move={x:1,y:0,run:false},neutral={x:0,y:0,run:false};
  for(let i=0;i<78;i++)player.update(1/60,move,0,'rusty',()=>{});
  player.setVehicle('scooter');
  expect(player.toggleMount()).toBe(true);
  const hips=scene.transformNodes.filter(n=>n.name==='hip');
  const knees=scene.transformNodes.filter(n=>n.name==='knee');
  const axle=scene.transformNodes.find(n=>n.name==='wheel axle'&&n.parent.name==='scooter model');
  const avatar=scene.getTransformNodeByName('avatar');
  player.update(1/60,neutral,0,'scooter',()=>{});
  const pose=hips.map(h=>h.rotation.x),kneePose=knees.map(k=>k.rotation.x);
  expect(pose).toEqual([-1.32,-1.32]);expect(kneePose).toEqual([1.32,1.32]);
  const start=player.position.clone();
  for(let i=0;i<60;i++){
    player.update(1/60,move,0,'scooter',()=>{});
    expect(hips.map(h=>h.rotation.x)).toEqual(pose);
    expect(knees.map(k=>k.rotation.x)).toEqual(kneePose);
  }
  expect(distance(player.position,start)).toBeGreaterThan(1);
  expect(axle.rotation.x).not.toBe(0);
  expect(distance(avatar.position,player.bikePosition)).toBeCloseTo(.34);
  expect(player.toggleMount()).toBe(true);
  player.update(1/60,neutral,0,'scooter',()=>{});
  expect(knees.every(k=>k.rotation.x===0)).toBe(true);
  player.setVehicle('rusty');
  expect(player.toggleMount()).toBe(true);
  for(let i=0;i<45;i++)player.update(1/60,move,0,'rusty',()=>{});
  expect(hips[0].rotation.x).not.toBeCloseTo(hips[1].rotation.x,3);
  scene.dispose();engine.dispose();
});
