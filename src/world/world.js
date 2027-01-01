import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { customers, shop } from '../config/content.js';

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
  box('grass', 0, -.19, 0, 94, .35, 94, '#91bd78');
  // A connected street grid with generous grass verges and sidewalks.
  for (const n of [-30, 0, 30]) {
    box('road', n, .03, 0, 7, .07, 92, '#647786');
    box('road', 0, .04, n, 92, .08, 7, '#647786');
    for (let k = -43; k <= 43; k += 5) {
      if ([-30, 0, 30].some(c => Math.abs(c-k) < 5)) continue;
      box('dash', n, .09, k, .13, .025, 2, '#fff0bd');
      box('dash', k, .09, n, 2, .025, .13, '#fff0bd');
    }
  }
  for (const x of [-47,47]) box('boundary', x, 1, 0, 1, 2, 95, '#6d995b', true);
  for (const z of [-47,47]) box('boundary', 0, 1, z, 95, 2, 1, '#6d995b', true);
  function tree(x,z) {
    const trunk = cylinder('trunk',x, .85,z,.5,1.7,'#997454'); trunk.checkCollisions = true;
    ball('tree crown',x,2.4,z,2.5,'#4e9b65');
  }
  function house(x,z,color) {
    box('house',x,1.65,z,7,3.3,6,color,true);
    const roof = box('roof',x,3.5,z,7.6,.6,6.6,'#465b72');
    box('door',x,.9,z-3.03,1,1.8,.08,'#78533c');
    for (const offset of [-2,2]) box('window',x+offset,1.9,z-3.04,1.35,1.2,.09,'#e6f5f4');
    box('front step',x,.08,z-3.7,2.1,.16,1.5,'#c7c6bb');
    return roof;
  }
  customers.forEach(c => house(c.x, c.z+4.8,c.color));
  [[-39,-38],[-39,18],[-18,38],[38,12],[39,-19],[10,40],[21,-16],[-24,6],[9,9],[-8,19],[38,38],[-16,-39]].forEach(([x,z])=>tree(x,z));
  // Open-front shop: accessible interior, counter and a visible upgrade sign.
  box('shop floor',shop.x,.05,shop.z,10,.1,8,'#e5d7af');
  const back=box('shop back',shop.x,1.5,shop.z-4,10,3,.35,'#f3db9e',true);
  const left=box('shop left',shop.x-5,1.5,shop.z,.35,3,8,'#f3db9e',true);
  const right=box('shop right',shop.x+5,1.5,shop.z,.35,3,8,'#f3db9e',true);
  box('awning',shop.x,3.1,shop.z-3.7,10,.35,1.4,'#e76744');
  const sign = box('pizza sign',shop.x,3.6,shop.z-3.5,3.6,.8,.25,'#f4cb76');
  const pizza = cylinder('pizza emblem',shop.x,3.65,shop.z-3.31,.7,.13,'#ea9547');
  pizza.rotation.x = Math.PI/2;
  box('counter',shop.x,.55,shop.z-1.6,5.5,1.1,1.2,'#d78557',true);
  const counterTop=box('counter top',shop.x,1.15,shop.z-1.6,5.65,.18,1.4,'#f9eee2');
  const oven=box('oven',shop.x-3.6,.8,shop.z-2.8,1.4,1.6,1.2,'#526675',true);
  box('oven door',shop.x-3.6,.8,shop.z-2.15,1,.65,.1,'#243444');
  for (let i=0;i<5;i++) box('parking stripe',shop.bikeX+i*.45-1,.04,shop.bikeZ+1.5,.15,.07,1,'#f3e8b6');
  const seating=box('outdoor seating',shop.x+3.1,.4,shop.z+2.2,1.6,.8,.65,'#efb942');seating.setEnabled(false);
  const celebration=box('day 20 celebration',shop.x,4.35,shop.z-3.5,2.4,.4,.3,'#e6b747');celebration.setEnabled(false);
  const marker = new TransformNode('destination',scene);
  const ring = CreateTorus('delivery circle',{diameter:2.5,thickness:.15,tessellation:24},scene);
  ring.material = material('#ffdf68'); ring.parent=marker; ring.position.y=.13;
  const beacon = cylinder('destination pin',0,2.6,0,.7,1.2,'#ffb62e',marker,0);
  beacon.rotation.z=Math.PI;
  marker.setEnabled(false);
  return { box, ball, cylinder, material, scene, marker,
    setDestination(customer) { marker.setEnabled(!!customer); if (customer) marker.position.set(customer.x,0,customer.z); },
    setUpgrades(p) {
      const owned=id=>p.purchased.includes(id);
      sign.material=material(owned('sign')?'#ffbf2f':'#f4cb76');
      counterTop.material=material(owned('counter')?'#b8e3d8':'#f9eee2');
      oven.material=material(owned('oven')?'#e26f43':'#526675');
      for(const wall of [back,left,right])wall.material=material(owned('renovation')?'#ace0b7':'#f3db9e');
      seating.setEnabled(owned('expansion'));celebration.setEnabled(p.day>=20);
    }
  };
}
