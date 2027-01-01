import { describe, expect, it } from 'vitest';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { createWorld } from '../src/world/world.js';
import { createPlayer, distance } from '../src/player/player.js';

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
