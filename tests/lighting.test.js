import { expect,it } from 'vitest';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { createWorld } from '../src/world/world.js';
import { createPlayer } from '../src/player/player.js';
import { createLighting } from '../src/world/lighting.js';

it('lights the world with one fixed, bounded shadow map without adding colliders or opaque meshes',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const camera=new FreeCamera('view',new Vector3(0,7,0),scene);camera.setTarget(Vector3.Zero());
  const world=createWorld(scene),player=createPlayer(world);
  const before=scene.meshes.length,colliders=scene.meshes.filter(m=>m.checkCollisions);
  const {sky,sun,shadows}=createLighting(scene,world);
  expect(scene.lights).toEqual([sky,sun]);
  expect(scene.meshes).toHaveLength(before);
  expect(scene.meshes.filter(m=>m.checkCollisions)).toEqual(colliders);
  expect(shadows.getShadowMap().getSize().width).toBe(1024);
  expect(sun.shadowFrustumSize).toBe(138);
  const casters=shadows.getShadowMap().renderList;
  for(const house of scene.meshes.filter(m=>m.name==='house'))expect(casters).toContain(house);
  expect(casters.some(m=>m.name.startsWith('roof slope'))).toBe(true);
  expect(casters.some(m=>m.material?.name==='#438b55')).toBe(true);
  expect(casters).toContain(scene.getMeshByName('counter'));
  expect(casters).toContain(scene.getMeshByName('head'));
  expect(casters.some(m=>m.name==='wheel')).toBe(true);
  expect(casters.length).toBeLessThan(100);
  expect(casters.every(m=>!m.isDisposed())).toBe(true);
  expect(casters.some(m=>m.name==='player collider'||m.parent===world.marker||m.name.startsWith('road')||m.name.startsWith('grass'))).toBe(false);
  expect(scene.meshes.find(m=>m.name.startsWith('road')).receiveShadows).toBe(true);
  expect(world.marker.getChildMeshes().every(m=>!m.receiveShadows&&!m.material.fogEnabled)).toBe(true);
  // Verify map construction/render path and that the camera/vehicle switches do not alter its size.
  scene.render();
  player.setVehicle('car');world.setUpgrades({day:20,purchased:['sign','counter','oven','renovation','expansion']});camera.position.x=30;
  scene.render();expect(sun.shadowFrustumSize).toBe(138);
  scene.dispose();engine.dispose();
});
