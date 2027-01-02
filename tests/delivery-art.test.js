import { expect,it } from 'vitest';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { createWorld } from '../src/world/world.js';
import { createPlayer } from '../src/player/player.js';
import { vehicles } from '../src/config/content.js';

it('keeps textured delivery models distinct, aligned and within the mesh budget',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const world=createWorld(scene),player=createPlayer(world);
  const model=name=>scene.getTransformNodeByName(name+' model');
  const visible=()=>scene.meshes.filter(m=>m.isEnabled()&&m.isVisible).length;
  const mesh=name=>scene.getMeshByName(name);
  expect(mesh('face').material.diffuseTexture.name).toBe('delivery:face');
  expect(mesh('shirt').material.diffuseTexture.name).toBe('delivery:fabric');
  expect(mesh('frame').material.diffuseTexture.name).toBe('delivery:rust');
  // Rigid merges must retain the local positions of animated limbs and wheels.
  const arm=mesh('arm');arm.computeWorldMatrix(true);
  expect(arm.getBoundingInfo().boundingBox.centerWorld.y).toBeCloseTo(.9,1);
  expect(visible()).toBeLessThan(140);
  world.setUpgrades({day:20,purchased:['sign','counter','oven','renovation','expansion']});
  for(const [id,vehicle] of Object.entries(vehicles)){
    player.setVehicle(id);
    const type=vehicle.type==='electric'?'bike':vehicle.type;
    expect(['bike','scooter','car'].filter(n=>model(n).isEnabled())).toEqual([type]);
    expect(mesh('battery').isEnabled()).toBe(id==='electric');
    expect(mesh('electric motor').isEnabled()).toBe(id==='electric');
    expect(mesh('sport stripe').isEnabled()).toBe(id==='sport');
    const wheels=model(type).getChildMeshes().filter(m=>m.name==='wheel');
    expect(wheels).toHaveLength(id==='car'?4:2);
    for(const wheel of wheels){
      wheel.computeWorldMatrix(true);
      const rim=wheel.parent.getChildMeshes().find(m=>m.name==='wheel rim');
      rim.computeWorldMatrix(true);
      expect(rim.getBoundingInfo().boundingBox.centerWorld.subtract(wheel.getAbsolutePosition()).length()).toBeLessThan(.001);
      expect(wheel.material.diffuseTexture.name).toBe('delivery:rubber');
    }
    expect(model(type).getChildMeshes().some(m=>m.material.diffuseTexture?.name==='delivery:carton')).toBe(true);
    expect(visible()).toBeLessThan(180);
  }
  scene.dispose();engine.dispose();
});
