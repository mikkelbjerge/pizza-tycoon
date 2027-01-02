import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js';
import { createSurfaceMaterials } from '../world/shop-materials.js';
import { batchRigidParts } from '../world/rigid-parts.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import '@babylonjs/core/Collisions/collisionCoordinator.js';
import { vehicles, shop } from '../config/content.js';
import { createBicycle } from '../vehicles/bicycle.js';

const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const approach = (a,b,step) => a+Math.sign(b-a)*Math.min(Math.abs(b-a),step);
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

export function createPlayer(world) {
  const { scene, box } = world;
  const {surface,paint}=createSurfaceMaterials(scene,'delivery');
  const cloth=(name,x,y,z,w,h,d,color,parent)=>paint(box(name,x,y,z,w,h,d,color,false,parent),surface('fabric',color),.16,.16);
  function decal(name,y,z,w,h,id,parent){
    const m=CreatePlane(name,{width:w,height:h},scene);m.parent=parent;
    m.position.set(0,y,z);m.rotation.y=Math.PI;m.material=surface(id);return m;
  }
  const body=CreateBox('player collider',{width:.7,height:1.55,depth:.7},scene);
  body.isVisible=false;body.position.set(shop.x,.8,shop.z+5);
  body.ellipsoid=new Vector3(.38,.75,.38);
  const avatar=new TransformNode('avatar',scene);
  const torso=new TransformNode('torso pivot',scene);torso.parent=avatar;torso.position.y=.73;
  cloth('shirt',0,.32,0,.64,.65,.36,'#d94e39',torso);
  cloth('apron',0,.25,.195,.44,.49,.07,'#fff0d6',torso);
  cloth('apron pocket',0,.1,.24,.25,.13,.035,'#e4cbae',torso);
  box('head',0,1.62,0,.48,.48,.47,'#ecc098',false,avatar);
  box('hair',0,1.8,-.08,.49,.13,.33,'#674c3c',false,avatar);
  cloth('cap',0,1.91,0,.58,.17,.53,'#d94e39',avatar);
  cloth('cap brim',0,1.85,.29,.45,.065,.24,'#d94e39',avatar);
  decal('cap badge',1.927,.268,.14,.12,'badge',avatar);
  const knees=[];
  const legs=[-.17,.17].map(x=>{
    const leg=new TransformNode('hip',scene);leg.parent=avatar;leg.position.set(x,.76,0);
    const knee=new TransformNode('knee',scene);knee.parent=leg;knee.position.y=-.32;knees.push(knee);
    cloth('thigh',0,-.15,0,.25,.32,.27,'#35566b',leg);
    cloth('lower leg',0,-.13,0,.25,.31,.27,'#35566b',knee);
    box('shoe',0,-.32,.045,.28,.18,.38,'#3f424b',false,knee);
    box('sole',0,-.4,.045,.29,.045,.39,'#f3e5cb',false,knee);return leg;
  });
  const arms=[-.43,.43].map(x=>{
    const arm=new TransformNode('shoulder',scene);arm.parent=avatar;arm.position.set(x,1.27,0);
    cloth('sleeve',0,-.11,0,.24,.24,.26,'#d94e39',arm);
    box('arm',0,-.34,0,.21,.23,.23,'#ecc098',false,arm);
    box('hand',0,-.51,0,.22,.16,.24,'#ecc098',false,arm);return arm;
  });
  decal('face',1.62,.241,.48,.48,'face',avatar);
  decal('apron logo',.35,.233,.15,.15,'badge',torso);
  for(const x of [-.25,.25])box('ear',x,1.61,0,.065,.13,.12,'#ecc098',false,avatar);
  for(const node of [avatar,torso,...legs,...knees,...arms])batchRigidParts(node,['head']);
  const bike=createBicycle(world);bike.root.position.set(shop.bikeX,0,shop.bikeZ);
  let currentVehicle='rusty',firstPerson=false,mounted=false,speed=0,heading=0,collisionCooldown=0,walkCycle=0;
  function sync() {
    avatar.setEnabled(!firstPerson&&!(mounted&&currentVehicle==='car'));
    const scooter=mounted&&vehicles[currentVehicle].type==='scooter';
    // The scooter saddle is behind its wheelbase centre; feet rest on the deck.
    const seatOffset=scooter?-.34:0;
    avatar.position.set(body.position.x+Math.sin(heading)*seatOffset,
      scooter ? .44 : mounted ? .46 : Math.abs(Math.sin(walkCycle))*Math.min(speed,.6)*.07,
      body.position.z+Math.cos(heading)*seatOffset);
    avatar.rotation.y=heading;
    if(mounted){bike.root.position.set(body.position.x,0,body.position.z);bike.root.rotation.y=heading;}
  }
  sync();
  return {
    get position(){return body.position;},get mounted(){return mounted;},stop(){speed=0;},get bikePosition(){return bike.root.position;},
    toggleMount() {
      if(!mounted && distance(body.position,bike.root.position)>2.5)return false;
      if(!mounted){body.position.x=bike.root.position.x;body.position.z=bike.root.position.z;heading=bike.root.rotation.y;}
      mounted=!mounted;speed=0;body.ellipsoid.x=mounted ? (currentVehicle==='car'?1:.55) : .38;body.ellipsoid.z=mounted ? (currentVehicle==='car'?1.25:.7) : .38;
      if(!mounted){body.moveWithCollisions(new Vector3(Math.cos(heading)*(currentVehicle==='car'?1.5:.8),0,-Math.sin(heading)*(currentVehicle==='car'?1.5:.8)));}
      sync(); return true;
    },
    setVehicle(id){currentVehicle=id;bike.setVehicle(id);sync();},
    setFirstPerson(active){firstPerson=active;avatar.setEnabled(!active&&!(mounted&&currentVehicle==='car'));},
    update(dt,input,yaw,vehicle,onCollision){
      collisionCooldown=Math.max(0,collisionCooldown-dt);
      const magnitude=Math.hypot(input.x,input.y);
      const desired=Math.atan2(input.x,input.y)+yaw;
      const config=vehicles[vehicle];
      if(magnitude>.04){
        const turn=wrap(desired-heading);
        heading+=Math.max(-dt*(mounted?config.turnSpeed:12),Math.min(dt*(mounted?config.turnSpeed:12),turn));
      }
      const target=magnitude>.04?magnitude*(mounted?config.maxSpeed:(input.run?5.1:3.3)):0;
      speed=approach(speed,target,dt*(target>speed?(mounted?config.acceleration:18):(mounted?config.braking:24)));
      const step=speed*dt;
      body.computeWorldMatrix(true);
      const before=body.position.clone();
      if(step>0)body.moveWithCollisions(new Vector3(Math.sin(heading)*step,0,Math.cos(heading)*step));
      if(step>.018 && distance(before,body.position)<step*.55 && collisionCooldown===0){
        speed*=.35;collisionCooldown=.85;onCollision();
      }
      walkCycle+=dt*speed*3;
      const scooter=mounted&&config.type==='scooter';
      legs.forEach((m,i)=>{
        m.rotation.x=scooter ? -1.32 : mounted ? -.65+Math.sin(walkCycle*1.35+i*Math.PI)*Math.min(.3,speed*.045) : Math.sin(walkCycle+i*Math.PI)*Math.min(.65,speed*.2);
        knees[i].rotation.x=scooter?1.32:0;
      });
      arms.forEach((m,i)=>{
        m.position.z=scooter ? .18 : 0;
        m.position.y=scooter?1.23:1.27;
        m.rotation.x=scooter?-1.12:mounted?-1.05:-legs[i].rotation.x;
      });
      torso.rotation.x=scooter ? 0 : mounted ? .18 : 0;
      bike.animate(mounted?step:0);
      sync();
    }
  };
}
