import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { customers, streets } from '../config/content.js';

import { createShop } from './shop.js';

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
  box('grass', 0, -.19, 0, 94, .35, 94, '#89bb79');
  // A connected street grid with generous grass verges and sidewalks.
  for (const n of streets.centres) {
    box('sidewalk', n, .012, 0, streets.sidewalkWidth, .06, 92, '#d6d3bc');
    box('sidewalk', 0, .014, n, 92, .06, streets.sidewalkWidth, '#d6d3bc');
    box('road', n, .03, 0, streets.width, .07, 92, '#687c88');
    box('road', 0, .04, n, 92, .08, streets.width, '#687c88');
    for (let k = -43; k <= 43; k += 5) {
      if (streets.centres.some(c => Math.abs(c-k) < 5)) continue;
      box('dash', n, .09, k, .13, .025, 2, '#fff0bd');
      box('dash', k, .09, n, 2, .025, .13, '#fff0bd');
    }
  }
  for (const x of [-47,47]) box('boundary', x, 1, 0, 1, 2, 95, '#6d995b', true);
  for (const z of [-47,47]) box('boundary', 0, 1, z, 95, 2, 1, '#6d995b', true);
  function tree(x,z) {
    const trunk = cylinder('trunk',x, .85,z,.5,1.7,'#997454'); trunk.checkCollisions = true;
    ball('tree crown',x,2.45,z,2.5,'#438b55');
    ball('tree leaves',x-.65,2.9,z+.2,1.5,'#6ab76b');
    ball('tree leaves',x+.6,3,z-.2,1.5,'#5ca65e');
  }
  function house(customer) {
    const {houseX,houseZ,color,front}=customer;
    const {dx,dz}=front, yaw=Math.atan2(-dx,-dz);
    // Rotate the whole facade and its details in local house coordinates,
    // but keep the meshes independent so static decoration can still be batched.
    const point=(x,z)=>[houseX-dz*x-dx*z,houseZ+dx*x-dz*z];
    function part(name,x,y,z,w,h,d,shade,solid=false){
      const [wx,wz]=point(x,z);
      const mesh=box(name,wx,y,wz,w,h,d,shade,solid);mesh.rotation.y=yaw;return mesh;
    }
    const pathEnd=front.distance-streets.sidewalkWidth/2+.05;
    part('front path',0,.045,-(3.05+pathEnd)/2,1.5,.04,pathEnd-3.05,'#c7c6bb');
    part('garden',0,.008,0,9.2,.045,10,'#9cc78a');
    part('house foundation',0,.14,0,7.3,.28,6.3,'#e1cfb9');
    part('house',0,1.65,0,7,3.3,6,color,true);
    for(const side of [-1,1]){
      const roof=part('roof slope',side*1.94,3.9,0,4.2,.25,6.7,'#40586a');
      roof.rotation.z=-side*.34;
    }
    part('roof gable',0,3.52,0,6.85,.45,5.9,color);
    part('chimney',2.25,4.08,.9,.68,1.4,.7,'#a96b54');
    part('chimney cap',2.25,4.83,.9,.84,.16,.86,'#e6c6a9');
    part('door trim',0,1.08,-3.04,1.38,2.15,.12,'#fff0d6');
    part('door',0,1.0,-3.13,1.05,1.88,.1,'#655347');
    part('knob',.37,1,-3.21,.08,.08,.07,'#efca75');
    for (const offset of [-2,2]){
      part('window frame',offset,1.97,-3.05,1.63,1.5,.1,'#fff3dc');
      part('window glass',offset,1.97,-3.12,1.33,1.2,.07,'#91c7d6');
      part('window mullion',offset,1.97,-3.17,.085,1.2,.05,'#fff3dc');
      part('window sill',offset,1.25,-3.14,1.8,.12,.27,'#f8e6c8');
      part('planter',offset,.3,-3.55,1.6,.54,.52,'#a66e54');
      for (let i=0;i<3;i++){
        const [x,z]=point(offset+(i-1)*.45,-3.55);
        ball('flowers',x,.65,z,.38,i===1?'#f8d77b':'#eb8b90');
      }
    }
    part('front step',0,.08,-3.7,2.1,.16,1.5,'#c7c6bb');
  }
  customers.forEach(house);
  [[-39,-38],[-39,18],[-18,38],[38,12],[39,-19],[10,40],[21,-16],[-24,6],[9,9],[-8,19],[38,38],[-16,-39]].forEach(([x,z])=>tree(x,z));
  const shop=createShop({scene,box,cylinder,ball,material});
  // Batch non-interactive static decoration by material to limit iPad draw calls.
  const movable=new Set(shop.dynamic);
  const batches=new Map();
  for(const m of scene.meshes){
    if(m.parent||m.checkCollisions||movable.has(m))continue;
    const batch=batches.get(m.material)||[];batch.push(m);batches.set(m.material,batch);
  }
  for(const batch of batches.values())if(batch.length>1)Mesh.MergeMeshes(batch,true,true);
  const marker = new TransformNode('destination',scene);
  const ring = CreateTorus('delivery circle',{diameter:2.5,thickness:.15,tessellation:24},scene);
  ring.material = material('#ffdf68'); ring.parent=marker; ring.position.y=.13;
  const beacon = cylinder('destination pin',0,2.6,0,.7,1.2,'#ffb62e',marker,0);
  beacon.rotation.z=Math.PI;
  marker.setEnabled(false);
  return { box, ball, cylinder, material, scene, marker,
    setDestination(customer) { marker.setEnabled(!!customer); if (customer) marker.position.set(customer.x,0,customer.z); },
    animate(time){beacon.position.y=2.6+Math.sin(time*3)*.22;ring.scaling.setAll(1+Math.sin(time*3)*.06);},
    setUpgrades:shop.setUpgrades
  };
}
