import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { customers, shop, streets } from '../config/content.js';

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
  // Open-front shop: accessible interior, counter and a visible upgrade sign.
  box('shop floor',shop.x,.05,shop.z,10,.1,8,'#e5d7af');
  const back=box('shop back',shop.x,1.5,shop.z-4,10,3,.35,'#f3db9e',true);
  const left=box('shop left',shop.x-5,1.5,shop.z,.35,3,8,'#f3db9e',true);
  const right=box('shop right',shop.x+5,1.5,shop.z,.35,3,8,'#f3db9e',true);
  box('awning',shop.x,3.1,shop.z-3.7,10,.35,1.4,'#e76744');
  for(let i=0;i<10;i++)box('striped canopy',shop.x-4.5+i,3.12,shop.z-2.9,1,.22,1.6,i%2?'#fff0ca':'#d94f38');
  for(const x of [-4.6,4.6])box('corner trim',shop.x+x,1.52,shop.z+3.9,.26,3.04,.26,'#ce7750');
  // Tile the accessible interior without adding colliders.
  for(let i=0;i<10;i++)for(let j=0;j<8;j++)box('floor tile',shop.x-4.5+i,.106,shop.z-3.5+j,.97,.015,.97,(i+j)%2?'#f5e3bd':'#e9cfa2');
  const sign = box('pizza sign',shop.x,3.6,shop.z-3.5,3.6,.8,.25,'#f4cb76');
  const pizza = cylinder('pizza emblem',shop.x,3.65,shop.z-3.31,.7,.13,'#ea9547');
  pizza.rotation.x = Math.PI/2;
  for(const [x,y] of [[-.17,.13],[.15,.08],[.02,-.16]]) {
    const topping=cylinder('pizza logo topping',shop.x+x,3.65+y,shop.z-3.22,.13,.06,'#ba4934');
    topping.rotation.x=Math.PI/2;
  }
  for(const x of [-1.15,1.15])box('sign accent',shop.x+x,3.65,shop.z-3.32,.68,.12,.05,'#b85c33');
  box('counter',shop.x,.55,shop.z-1.6,5.5,1.1,1.2,'#d78557',true);
  const counterTop=box('counter top',shop.x,1.15,shop.z-1.6,5.65,.18,1.4,'#f9eee2');
  const oven=box('oven',shop.x-3.6,.8,shop.z-2.8,1.4,1.6,1.2,'#526675',true);
  box('oven door',shop.x-3.6,.8,shop.z-2.15,1,.65,.1,'#243444');
  box('oven handle',shop.x-3.6,1.04,shop.z-2.08,.75,.08,.12,'#bcc6c8');
  for(let i=0;i<3;i++)box('ingredient tray',shop.x-1.6+i*.8,1.29,shop.z-1.75,.65,.13,.55,['#e7c457','#d76550','#9aae64'][i]);
  for(let i=0;i<3;i++)box('takeout carton',shop.x+1.9,1.28+i*.1,shop.z-1.7,.74,.1,.69,'#e8c99a');
  box('register',shop.x+2.1,1.44,shop.z-1.12,.47,.42,.3,'#354f58');
  for (let i=0;i<5;i++) box('parking stripe',shop.bikeX+i*.45-1,.04,shop.bikeZ+1.5,.15,.07,1,'#f3e8b6');
  const seating=new TransformNode('outdoor seating',scene);
  seating.position.set(shop.x+3.1,0,shop.z+2.2);
  cylinder('table pedestal',0,.43,0,.2,.86,'#795a45',seating);
  cylinder('table top',0,.9,0,1.3,.14,'#f3bd61',seating);
  for(const x of [-.9,.9]){
    box('chair seat',x,.43,0,.5,.13,.55,'#d46c47',false,seating);
    box('chair back',x,.7,-.23,.5,.52,.11,'#d46c47',false,seating);
    for(const dx of [-.17,.17])for(const z of [-.18,.18])box('chair leg',x+dx,.19,z,.09,.38,.09,'#835d43',false,seating);
  }
  seating.setEnabled(false);
  const celebration=new TransformNode('day 20 celebration',scene);
  celebration.position.set(shop.x,4.2,shop.z-3.5);
  cylinder('trophy foot',0,.06,0,.6,.12,'#db9d30',celebration);
  cylinder('trophy stem',0,.24,0,.16,.25,'#f5c34a',celebration);
  cylinder('trophy cup',0,.53,0,.35,.42,'#f5c34a',celebration,.8);
  for(const x of [-.47,.47])ball('trophy handle',x,.55,0,.23,'#f5c34a',celebration);
  celebration.setEnabled(false);
  // Batch non-interactive static decoration by material to limit iPad draw calls.
  const movable=new Set([sign,counterTop,oven,back,left,right]);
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
