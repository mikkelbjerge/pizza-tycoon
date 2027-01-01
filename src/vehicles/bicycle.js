import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { vehicles } from '../config/content.js';

export function createBicycle(world) {
  const { scene, box, material } = world;
  const root = new TransformNode('bicycle', scene);
  const frame = [];
  for (const z of [-.8,.8]) {
    const wheel = CreateTorus('wheel', { diameter: .8, thickness: .12, tessellation: 16 }, scene);
    wheel.parent = root; wheel.position.set(0,.43,z); wheel.rotation.z=Math.PI/2;
    wheel.material=material('#333b42');
    const hub = CreateCylinder('hub',{diameter:.12,height:.16},scene);
    hub.parent=root; hub.position.set(0,.43,z); hub.rotation.z=Math.PI/2; hub.material=material('#b8c2c7');
  }
  const bar=(x,y,z,w,h,d,angle=0)=>{
    const b=box('frame',x,y,z,w,h,d,'#b8683a',false,root);b.rotation.x=angle;frame.push(b); return b;
  };
  bar(0,.68,0,.14,.12,1.55);
  bar(0,.84,-.35,.13,.8,.13,-.45);
  bar(0,.85,.58,.13,.9,.13,.28);
  box('seat',0,1.17,-.36,.35,.13,.48,'#323c46',false,root);
  box('handlebar',0,1.28,.68,.85,.12,.13,'#323c46',false,root);
  box('pizza box',0,.95,-.75,.65,.28,.59,'#f7d097',false,root);
  box('box stripe',0,1.10,-.75,.65,.025,.13,'#e66e49',false,root);
  return { root, setVehicle(id) { frame.forEach(m=>m.material=material(vehicles[id].color)); } };
}
