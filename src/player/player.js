import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import '@babylonjs/core/Collisions/collisionCoordinator.js';
import { vehicles, shop } from '../config/content.js';
import { createBicycle } from '../vehicles/bicycle.js';

const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const approach = (a,b,step) => a+Math.sign(b-a)*Math.min(Math.abs(b-a),step);
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

export function createPlayer(world) {
  const { scene, box, ball } = world;
  const body=CreateBox('player collider',{width:.7,height:1.55,depth:.7},scene);
  body.isVisible=false;body.position.set(shop.x,.8,shop.z+5);
  body.ellipsoid=new Vector3(.38,.75,.38);
  const avatar=new TransformNode('avatar',scene);
  const torso=box('shirt',0,1.05,0,.64,.65,.36,'#e86a43',false,avatar);
  box('head',0,1.62,0,.48,.48,.47,'#ecc098',false,avatar);
  box('hat',0,1.9,0,.58,.14,.53,'#f9e6c1',false,avatar);
  const legs=[-.17,.17].map(x=>box('leg',x,.42,0,.25,.68,.28,'#35566b',false,avatar));
  const arms=[-.43,.43].map(x=>box('arm',x,1.02,0,.23,.65,.25,'#ecc098',false,avatar));
  for (const x of [-.10,.10]) box('eye',x,1.65,.24,.046,.048,.02,'#35424a',false,avatar);
  const bike=createBicycle(world);bike.root.position.set(shop.bikeX,0,shop.bikeZ);
  let currentVehicle='rusty',firstPerson=false,mounted=false,speed=0,heading=0,collisionCooldown=0,walkCycle=0;
  function sync() {
    avatar.setEnabled(!firstPerson&&!(mounted&&currentVehicle==='car'));
    avatar.position.set(body.position.x, mounted ? .62 : 0,body.position.z);
    avatar.rotation.y=heading;
    if(mounted){bike.root.position.set(body.position.x,0,body.position.z);bike.root.rotation.y=heading;}
  }
  sync();
  return {
    get position(){return body.position;},get mounted(){return mounted;},get bikePosition(){return bike.root.position;},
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
      legs.forEach((m,i)=>m.rotation.x=mounted?-.55:Math.sin(walkCycle+i*Math.PI)*Math.min(.65,speed*.2));
      arms.forEach((m,i)=>m.rotation.x=mounted?-1.05:-legs[i].rotation.x);
      torso.rotation.x=mounted ? .18 : 0;
      sync();
    }
  };
}
