import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { createSurfaceMaterials } from '../world/shop-materials.js';
import { batchRigidParts } from '../world/rigid-parts.js';
import { vehicles } from '../config/content.js';

export function createBicycle(world) {
  const {scene,box,material}=world;
  const root=new TransformNode('vehicle',scene);
  const bike=new TransformNode('bike model',scene);bike.parent=root;
  const scooter=new TransformNode('scooter model',scene);scooter.parent=root;
  const car=new TransformNode('car model',scene);car.parent=root;
  const rotating=[];
  const {surface}=createSurfaceMaterials(scene,'delivery');
  const carton=surface('carton'),tire=surface('rubber');
  const coloredParts=[bike,scooter,car];
  const baseColor='#b8683a';
  const colored=(parent,name,x,y,z,w,h,d,color='#b8683a',angle=0)=>{
    const mesh=box(name,x,y,z,w,h,d,color,false,parent);mesh.rotation.x=angle;return mesh;
  };
  function tube(parent,name,y1,z1,y2,z2,width,color=baseColor,x=0){
    const m=CreateCylinder(name,{height:Math.hypot(y2-y1,z2-z1),diameter:width,tessellation:8},scene);
    m.parent=parent;m.position.set(x,(y1+y2)/2,(z1+z2)/2);
    m.rotation.x=Math.atan2(z2-z1,y2-y1);m.material=material(color);return m;
  }
  function wheels(parent,positions,diameter){
    for(const [x,z] of positions){
      const axle=new TransformNode('wheel axle',scene);
      axle.parent=parent;axle.position.set(x,diameter/2+.03,z);
      rotating.push({axle,diameter});
      const wheel=CreateTorus('wheel',{diameter,thickness:.13,tessellation:16},scene);
      wheel.parent=axle;wheel.rotation.z=Math.PI/2;wheel.material=tire;
      const rim=CreateTorus('wheel rim',{diameter:diameter-.15,thickness:.035,tessellation:16},scene);
      rim.parent=axle;rim.rotation.z=Math.PI/2;rim.material=material('#b8c2c7');
      const hub=CreateCylinder('hub',{diameter:.14,height:.16,tessellation:10},scene);
      hub.parent=axle;hub.rotation.z=Math.PI/2;hub.material=material('#b8c2c7');
      for(let i=0;i<3;i++){
        const spoke=box('wheel spoke',0,0,0,.035,diameter-.12,.04,'#b8c2c7',false,axle);
        spoke.rotation.x=i*Math.PI/3;
      }
      batchRigidParts(axle,['wheel']);
    }
  }
  wheels(bike,[[0,-.8],[0,.8]],.8);
  // Diamond-frame bicycle with rear stays, front fork and seat tube.
  for(const [a,b,c,d] of [[.43,-.8,.59,0],[.43,-.8,1.08,-.32],[.59,0,1.08,-.32],[1.08,-.32,1.05,.53],[.59,0,1.05,.53],[1.05,.53,.43,.8]])
    tube(bike,'frame',a,b,c,d,.095);
  tube(bike,'frame',1.05,.53,1.30,.64,.075);
  tube(bike,'frame',.95,-.32,1.18,-.36,.075);
  box('seat',0,1.17,-.36,.35,.13,.48,'#323c46',false,bike);
  box('handlebar',0,1.28,.68,.85,.12,.13,'#323c46',false,bike);
  box('pizza box',0,.95,-.75,.65,.28,.59,'#f7d097',false,bike).material=carton;
  box('rear rack',0,.79,-.75,.61,.06,.65,'#323c46',false,bike);
  box('pedal axle',0,.55,0,.57,.09,.09,'#a5a9a8',false,bike);
  for(const x of [-.3,.3])box('pedal',x,.55,0,.18,.08,.23,'#34414a',false,bike);
  box('front lamp',0,1.18,.79,.22,.19,.15,'#ffecb3',false,bike);
  const battery=box('battery',0,.88,.06,.24,.28,.55,'#263f42',false,bike);
  const motor=CreateCylinder('electric motor',{diameter:.27,height:.18,tessellation:12},scene);
  motor.parent=bike;motor.position.set(0,.43,-.8);motor.rotation.z=Math.PI/2;motor.material=material('#263f42');
  const stripe=box('sport stripe',0,1.07,.1,.105,.04,.5,'#fff0d6',false,bike);
  wheels(scooter,[[0,-.8],[0,.8]],.75);
  colored(scooter,'scooter deck',0,.59,0,.62,.22,1.75);
  colored(scooter,'scooter front',0,.9,.65,.5,.75,.35);
  box('scooter seat',0,1.12,-.34,.5,.15,.65,'#323c46',false,scooter);
  box('scooter steering column',0,1.31,.51,.13,.36,.13,'#323c46',false,scooter).rotation.x=-.9;
  box('handlebar',0,1.42,.37,.85,.13,.15,'#323c46',false,scooter);
  box('pizza box',0,1,-.85,.7,.42,.6,'#f7d097',false,scooter).material=carton;
  colored(scooter,'scooter rear',0,.81,-.52,.62,.34,.65);
  box('footboard',0,.72,.01,.59,.05,.79,'#323c46',false,scooter);
  box('headlight',0,1.17,.85,.35,.18,.07,'#fff0c1',false,scooter);
  box('tail light',0,.79,-.87,.34,.11,.08,'#c74a3e',false,scooter);
  wheels(car,[[-.83,-.95],[.83,-.95],[-.83,.95],[.83,.95]],.72);
  colored(car,'car body',0,.62,0,1.65,.62,2.75);
  colored(car,'car roof',0,1.35,-.1,1.35,.18,1.45);
  box('car cabin',0,1.07,-.1,1.2,.46,1.35,'#9cc1d0',false,car);
  box('pizza box',0,1.58,-.2,.72,.24,.62,'#f7d097',false,car).material=carton;
  // Window pillars and door handles give the delivery car a readable cabin.
  for(const x of [-.61,.61]){
    colored(car,'window pillar',x,1.07,-.12,.06,.46,.085);
    box('door handle',x*1.35,.86,.07,.07,.06,.20,'#617781',false,car);
    const panel=box('delivery panel',x*1.36,.65,-.52,.025,.36,.48,'#f7d097',false,car);
    panel.material=carton;
  }
  box('grille',0,.62,1.39,.66,.23,.09,'#323c46',false,car);
  for(const x of [-.54,.54])box('headlight',x,.65,1.39,.27,.25,.08,'#fff0c1',false,car);
  for(const x of [-.55,.55])box('tail light',x,.66,-1.4,.28,.16,.07,'#c74a3e',false,car);
  box('bumper',0,.35,1.39,1.65,.16,.13,'#617781',false,car);
  box('bumper',0,.35,-1.39,1.65,.16,.13,'#617781',false,car);
  // Merge materials within each model, but keep independently enabled parts.
  for(const model of coloredParts)batchRigidParts(model,['battery','electric motor','sport stripe']);
  const frames=coloredParts.flatMap(model=>model.getChildMeshes(true).filter(m=>m.material===material(baseColor)));
  const rust=surface('rust');
  function setVehicle(id){
    const type=vehicles[id].type;
    bike.setEnabled(type==='bike'||type==='electric');scooter.setEnabled(type==='scooter');car.setEnabled(type==='car');
    battery.setEnabled(type==='electric');motor.setEnabled(type==='electric');stripe.setEnabled(id==='sport');
    frames.forEach(m=>m.material=id==='rusty'?rust:material(vehicles[id].color));
  }
  setVehicle('rusty');
  return {root,setVehicle,animate(step){for(const {axle,diameter} of rotating)if(axle.isEnabled())axle.rotation.x=(axle.rotation.x+step/(diameter/2))%(2*Math.PI);}};
}
