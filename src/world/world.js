import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';

import { createShop } from './shop.js';
import { createNeighbourhood } from './neighbourhood.js';

export function createWorld(scene) {
  const materials = new Map();
  function material(color) {
    if (!materials.has(color)) {
      const m = new StandardMaterial(color, scene);
      m.diffuseColor = Color3.FromHexString(color);
      m.specularColor = Color3.Black();
      materials.set(color, m);
    }
    return materials.get(color);
  }
  function box(name, x, y, z, w, h, d, color, solid = false, parent = null) {
    const mesh = CreateBox(name, { width: w, height: h, depth: d }, scene);
    mesh.position.set(x, y, z);
    mesh.material = material(color); mesh.checkCollisions = solid;
    if (parent) mesh.parent = parent;
    return mesh;
  }
  function cylinder(name, x, y, z, diameter, height, color, parent = null, top = diameter) {
    const m = CreateCylinder(name, { diameterBottom: diameter, diameterTop: top, height, tessellation: 12 }, scene);
    m.position.set(x, y, z); m.material = material(color);
    if (parent) m.parent = parent;
    return m;
  }
  function ball(name, x, y, z, diameter, color, parent = null) {
    const m = CreateSphere(name, { diameter, segments: 8 }, scene);
    m.position.set(x, y, z); m.material = material(color);
    if (parent) m.parent = parent;
    return m;
  }
  createNeighbourhood({scene,box,cylinder,ball});
  const shop=createShop({scene,box,cylinder,ball,material});
  // Batch non-interactive static decoration by material to limit iPad draw calls.
  const movable=new Set(shop.dynamic);
  // Collect a small caster list before batching, so opaque ground and road
  // meshes do not enter the shadow pass. Keep the original material batches.
  const casterName=/^(house|roof slope|roof gable|chimney|trunk|tree crown|tree leaves|shop back|shop left|shop right|front pilaster|fascia|striped front canopy|pizza sign|rear cornice|counter|oven|table umbrella|brick oven arch)(?:_merged)?$/;
  const shadowCasters=new Set();
  const batches=new Map();
  for(const m of scene.meshes){
    if(m.parent||m.checkCollisions||movable.has(m)){if(casterName.test(m.name))shadowCasters.add(m);continue;}
    const batch=batches.get(m.material)||[];batch.push(m);batches.set(m.material,batch);
  }
  for(const batch of batches.values()){
    const casts=batch.some(m=>casterName.test(m.name));
    const mesh=batch.length>1?Mesh.MergeMeshes(batch,true,true):batch[0];
    if(casts&&mesh)shadowCasters.add(mesh);
  }
  const marker = new TransformNode('destination',scene);
  const ring = CreateTorus('delivery circle',{diameter:2.5,thickness:.15,tessellation:24},scene);
  ring.material = material('#ffdf68'); ring.parent=marker; ring.position.y=.13;
  const beacon = cylinder('destination pin',0,2.6,0,.7,1.2,'#ffb62e',marker,0);
  beacon.rotation.z=Math.PI;
  marker.setEnabled(false);
  return { box, ball, cylinder, material, scene, marker, shadowCasters,
    setDestination(customer) { marker.setEnabled(!!customer); if (customer) marker.position.set(customer.x,0,customer.z); },
    animate(time){beacon.position.y=2.6+Math.sin(time*3)*.22;ring.scaling.setAll(1+Math.sin(time*3)*.06);},
    setUpgrades:shop.setUpgrades
  };
}
