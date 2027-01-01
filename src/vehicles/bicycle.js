import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { vehicles } from '../config/content.js';

export function createBicycle(world) {
  const {scene,box,material}=world;
  const root=new TransformNode('vehicle',scene);
  const bike=new TransformNode('bike model',scene);bike.parent=root;
  const scooter=new TransformNode('scooter model',scene);scooter.parent=root;
  const car=new TransformNode('car model',scene);car.parent=root;
  const frames=[], rotating=[];
  const colored=(parent,name,x,y,z,w,h,d,color='#b8683a',angle=0)=>{
    const mesh=box(name,x,y,z,w,h,d,color,false,parent);mesh.rotation.x=angle;frames.push(mesh);return mesh;
  };
  function wheels(parent,positions,diameter){
    for(const [x,z] of positions){
      const axle=new TransformNode('wheel axle',scene);
      axle.parent=parent;axle.position.set(x,diameter/2+.03,z);
      rotating.push({axle,diameter});
      const wheel=CreateTorus('wheel',{diameter,thickness:.13,tessellation:16},scene);
      wheel.parent=axle;wheel.rotation.z=Math.PI/2;wheel.material=material('#333b42');
      const hub=CreateCylinder('hub',{diameter:.14,height:.16,tessellation:10},scene);
      hub.parent=axle;hub.rotation.z=Math.PI/2;hub.material=material('#b8c2c7');
      for(let i=0;i<3;i++){
        const spoke=box('wheel spoke',0,0,0,.035,diameter-.12,.04,'#b8c2c7',false,axle);
        spoke.rotation.x=i*Math.PI/3;
      }
    }
  }
  wheels(bike,[[0,-.8],[0,.8]],.8);
  colored(bike,'frame',0,.68,0,.14,.12,1.55);
  colored(bike,'frame',0,.84,-.35,.13,.8,.13,'#b8683a',-.45);
  colored(bike,'frame',0,.85,.58,.13,.9,.13,'#b8683a',.28);
  box('seat',0,1.17,-.36,.35,.13,.48,'#323c46',false,bike);
  box('handlebar',0,1.28,.68,.85,.12,.13,'#323c46',false,bike);
  box('pizza box',0,.95,-.75,.65,.28,.59,'#f7d097',false,bike);
  box('pedal axle',0,.55,0,.57,.09,.09,'#a5a9a8',false,bike);
  for(const x of [-.3,.3])box('pedal',x,.55,0,.18,.08,.23,'#34414a',false,bike);
  box('front lamp',0,1.18,.79,.22,.19,.15,'#ffecb3',false,bike);
  const battery=box('battery',0,.88,.06,.24,.28,.55,'#263f42',false,bike);
  wheels(scooter,[[0,-.8],[0,.8]],.75);
  colored(scooter,'scooter deck',0,.59,0,.62,.22,1.75);
  colored(scooter,'scooter front',0,.9,.65,.5,.75,.35);
  box('scooter seat',0,1.12,-.34,.5,.15,.65,'#323c46',false,scooter);
  box('scooter steering column',0,1.31,.51,.13,.36,.13,'#323c46',false,scooter).rotation.x=-.9;
  box('handlebar',0,1.42,.37,.85,.13,.15,'#323c46',false,scooter);
  box('pizza box',0,1,-.85,.7,.42,.6,'#f7d097',false,scooter);
  wheels(car,[[-.83,-.95],[.83,-.95],[-.83,.95],[.83,.95]],.72);
  colored(car,'car body',0,.62,0,1.65,.62,2.75);
  colored(car,'car roof',0,1.35,-.1,1.35,.18,1.45);
  box('car cabin',0,1.07,-.1,1.2,.46,1.35,'#9cc1d0',false,car);
  box('pizza box',0,1.58,-.2,.72,.24,.62,'#f7d097',false,car);
  for(const x of [-.54,.54])box('headlight',x,.65,1.39,.27,.25,.08,'#fff0c1',false,car);
  for(const x of [-.55,.55])box('tail light',x,.66,-1.4,.28,.16,.07,'#c74a3e',false,car);
  box('bumper',0,.35,1.39,1.65,.16,.13,'#617781',false,car);
  box('bumper',0,.35,-1.39,1.65,.16,.13,'#617781',false,car);
  for(const [parent,y,z] of [[bike,.95,-.75],[scooter,1,-.85],[car,1.58,-.2]]){
    box('carton band',0,y+.15,z,.14,.035,.55,'#d95d40',false,parent);
  }
  function setVehicle(id){
    const type=vehicles[id].type;
    bike.setEnabled(type==='bike'||type==='electric');scooter.setEnabled(type==='scooter');car.setEnabled(type==='car');
    battery.setEnabled(type==='electric');frames.forEach(m=>m.material=material(vehicles[id].color));
  }
  setVehicle('rusty');
  return {root,setVehicle,animate(step){for(const {axle,diameter} of rotating)if(axle.isEnabled())axle.rotation.x=(axle.rotation.x+step/(diameter/2))%(2*Math.PI);}};
}
