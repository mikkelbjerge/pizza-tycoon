import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { CreateLines } from '@babylonjs/core/Meshes/Builders/linesBuilder.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';
import { CreateTorus } from '@babylonjs/core/Meshes/Builders/torusBuilder.js';
import { batchRigidParts } from './rigid-parts.js';
import { streets, rules } from '../config/content.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lerp=(a,b,t)=>a+(b-a)*t;
const near=(a,b,r)=>distance(a,b)<r;
const sidewalk=(streets.width+streets.sidewalkWidth)/4;

// Eight walkers share the four inner block loops; all route points lie on
// sidewalk strips, and no route crosses a junction or a private garden.
export function sidewalkLoop(x,z){
  const loX=x+sidewalk,hiX=x+30-sidewalk,loZ=z+sidewalk,hiZ=z+30-sidewalk;
  return [{x:loX,z:loZ},{x:hiX,z:loZ},{x:hiX,z:hiZ},{x:loX,z:hiZ}];
}
export function routePose(route,travel){
  const size=distance(route[0],route[1]),length=size*route.length;
  const n=((travel%length)+length)%length,segment=Math.floor(n/size),t=n/size-segment;
  const a=route[segment],b=route[(segment+1)%route.length];
  return {x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),yaw:Math.atan2(b.x-a.x,b.z-a.z)};
}
export function segmentDistance(a,b,p){
  const dx=b.x-a.x,dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
}

export function createLivingNeighbourhood(world){
  const {scene,box,ball,cylinder,material}=world;
  const root=name=>new TransformNode(name,scene);
  const pivot=(parent,name,x,y,z)=>{const n=root(name);n.parent=parent;n.position.set(x,y,z);return n;};
  // Vertex colours let each rigid body/joint batch use one shared material,
  // avoiding a draw call for every eye, shoe or differently coloured patch.
  function batch(node){
    for(const mesh of node.getChildMeshes(true)){
      const c=mesh.material.diffuseColor,colors=[];
      for(let i=0;i<mesh.getTotalVertices();i++)colors.push(c.r,c.g,c.b,1);
      mesh.setVerticesData(VertexBuffer.ColorKind,colors);
      mesh.material=material('#ffffff');
    }
    batchRigidParts(node);
  }
  function person(name,shirt,skin,hair,pants){
    const model=root(name);
    box('resident torso',0,1.03,0,.57,.60,.34,shirt,false,model);
    box('resident head',0,1.55,0,.43,.45,.43,skin,false,model);
    box('resident hair',0,1.77,-.03,.46,.13,.46,hair,false,model);
    box('resident hair back',0,1.60,-.18,.44,.28,.10,hair,false,model);
    for(const x of [-.09,.09])box('eye',x,1.59,.219,.045,.05,.025,'#303a3e',false,model);
    box('smile',0,1.45,.22,.11,.025,.02,'#8e5147',false,model);
    const legs=[-.15,.15].map(x=>{
      const n=pivot(model,'resident leg',x,.76,0);
      box('trousers',0,-.30,0,.23,.60,.25,pants,false,n);
      box('shoe',0,-.65,.045,.26,.17,.35,'#343c42',false,n);batch(n);return n;
    });
    const arms=[-.39,.39].map(x=>{
      const n=pivot(model,'resident arm',x,1.28,0);
      box('sleeve',0,-.14,0,.21,.27,.25,shirt,false,n);
      box('hand',0,-.39,0,.18,.24,.20,skin,false,n);batch(n);return n;
    });
    batch(model);
    for(const m of model.getChildMeshes(true))world.shadowCasters.add(m);
    return {model,legs,arms,walk(t,moving,react=false){
      for(let i=0;i<2;i++){
        legs[i].rotation.x=moving?Math.sin(t*7+i*Math.PI)*.52:0;
        arms[i].rotation.x=react?-1.35:moving?-legs[i].rotation.x*.8:0;
        arms[i].rotation.z=react?(i===0?-.3:.3):0;
      }
    }};
  }
  function dog(name,color){
    const model=root(name);
    box('dog body',0,.30,-.04,.34,.33,.62,color,false,model);
    box('dog chest',0,.32,.20,.31,.32,.26,'#f1dfbf',false,model);
    const tail=pivot(model,'dog tail',0,.34,-.36);
    box('tail',0,.10,-.13,.09,.09,.32,color,false,tail);tail.rotation.x=.65;batch(tail);
    const head=pivot(model,'dog head',0,.40,.25);
    box('dog face',0,.055,.10,.33,.33,.30,color,false,head);
    box('dog muzzle',0,-.04,.29,.24,.16,.17,'#f1dfbf',false,head);
    box('nose',0,-.015,.38,.10,.07,.07,'#343033',false,head);
    for(const side of [-1,1]){
      box('dog ear',side*.17,.045,.02,.10,.25,.13,'#76503a',false,head);
      box('dog eye',side*.105,.10,.254,.045,.045,.025,'#282e33',false,head);
    }
    box('collar',0,-.105,.075,.36,.065,.30,'#d94f38',false,head);
    batch(head);
    const legs=[-.18,.16].map(z=>{
      const n=pivot(model,'dog legs',0,.22,z);
      for(const x of [-.11,.11])box('paw',x,-.10,0,.105,.23,.12,color,false,n);
      batch(n);return n;
    });
    batch(model);
    for(const m of model.getChildMeshes(true))world.shadowCasters.add(m);
    return {model,head,tail,legs,animate(t,moving,eating){
      head.rotation.x=eating?.65+Math.sin(t*18)*.14:0;
      tail.rotation.y=Math.sin(t*11)*.48;
      legs.forEach((n,i)=>n.rotation.x=moving?Math.sin(t*12+i*Math.PI)*.42:0);
    }};
  }
  const styles=[
    ['#db785a','#e8bd93','#594438','#49758c'],['#5599b3','#b9815c','#453733','#57835f'],
    ['#e6b951','#efc4a0','#ac784c','#5e6995'],['#9882ba','#986747','#332d32','#526b78'],
    ['#79a45f','#ddab85','#855c3c','#715d89'],['#d3849b','#f2cea8','#553c2e','#577c87'],
    ['#467f9a','#b98560','#47352c','#9c7353'],['#e3a459','#f1c59c','#70503d','#477963']
  ];
  const origins=[[-30,-30],[0,-30],[-30,0],[0,0]];
  const residents=styles.map((style,i)=>{
    const route=sidewalkLoop(...origins[i%4]);
    const walker=person('resident '+(i+1),...style);
    const pet=i===1||i===6?dog('dog '+(i+1),i===1?'#bd8959':'#b89b7b'):null;
    const leash=pet?CreateLines('dog leash',{points:[Vector3.Zero(),Vector3.Up()],updatable:true},scene):null;
    if(leash)leash.color=Color3.FromHexString('#694b36');
    return {walker,pet,leash,route,travel:i<4?i*3+5:48+(i-4)*3,speed:1.04+(i%3)*.10,react:0,encounter:null,p:{x:0,z:0},dogP:null};
  });
  const customer=person('waiting customer','#dcac5c','#e4b68f','#60483b','#657f8b');
  customer.model.setEnabled(false);
  const received=root('customer pizza');
  box('received carton',0,.11,0,.45,.12,.43,'#f1d39c',false,received);
  box('received stripe',0,.18,0,.45,.025,.08,'#c84c38',false,received);batch(received);received.setEnabled(false);
  const dropped=root('dropped pizza');
  box('dropped carton',0,.10,0,.69,.105,.65,'#efca8f',false,dropped);
  box('carton front stripe',0,.10,.329,.50,.045,.015,'#c94d35',false,dropped);
  batch(dropped);
  const lid=pivot(dropped,'pizza box lid',0,.16,-.325);
  box('carton lid',0,.015,.325,.69,.04,.65,'#efca8f',false,lid);
  box('carton lid stripe',0,.039,.325,.69,.015,.10,'#c94d35',false,lid);batch(lid);
  const pizza=pivot(dropped,'pizza inside box',0,0,0);
  cylinder('pizza crust',0,.156,0,.57,.047,'#d59d57',pizza);
  cylinder('pizza cheese',0,.18,0,.49,.023,'#f3d982',pizza);
  for(const [x,z] of [[-.12,.06],[.12,.01],[.02,-.14]])cylinder('pepperoni',x,.199,z,.09,.014,'#b74735',pizza);
  batch(pizza);pizza.setEnabled(false);dropped.setEnabled(false);
  const pickupRing=CreateTorus('pizza pickup ring',{diameter:1.45,thickness:.075,tessellation:16},scene);
  pickupRing.parent=dropped;pickupRing.position.y=.10;pickupRing.material=material('#ffdf68');
  const birds=Array.from({length:3},(_,i)=>{
    const model=root('bird '+i);
    ball('bird body',0,0,0,.29,'#6c7f87',model).scaling.z=1.6;
    ball('bird head',0,.06,.17,.18,'#81939a',model);
    const wings=[-1,1].map(side=>{const n=pivot(model,'bird wing',side*.11,0,0);box('wing',side*.17,0,-.035,.40,.06,.25,'#4e6770',false,n);batch(n);return n;});
    batch(model);return {model,wings};
  });
  const latched=new Set();
  let time=0,immunity=0,waiting=null,thanks=0,consumed=false;
  function place(model,p,y=.08){model.position.set(p.x,y,p.z);model.rotation.y=p.yaw??0;}
  function update(dt,playerPosition,activeCustomer,carryPhase,pizzaPoint){
    time+=dt;immunity=Math.max(0,immunity-dt);consumed=false;
    for(const r of residents){
      r.react=Math.max(0,r.react-dt);
      if(!r.react&&!r.encounter)r.travel+=dt*r.speed;
      r.p=routePose(r.route,r.travel);
      place(r.walker.model,r.p);r.walker.walk(time,!r.react&&!r.encounter,!!r.react||!!r.encounter);
      const visible=near(r.p,playerPosition,42)||!!r.encounter;r.walker.model.setEnabled(visible);
      if(r.pet){
        const follow=routePose(r.route,r.travel-.85);
        let petPose=follow,moving=!r.react,eating=false;
        if(r.encounter){
          const e=r.encounter;e.time+=dt;
          if(e.time<.65){
            const t=e.time/.65;petPose={x:lerp(e.start.x,e.goal.x,t),z:lerp(e.start.z,e.goal.z,t),yaw:e.yaw};moving=true;
          }else if(e.time<1.6){petPose={...e.goal,yaw:e.yaw};moving=false;eating=true;}
          else{
            if(!e.ate){e.ate=true;consumed=true;}
            const t=Math.min(1,(e.time-1.6)/.7);
            petPose={x:lerp(e.goal.x,follow.x,t),z:lerp(e.goal.z,follow.z,t),yaw:Math.atan2(follow.x-e.goal.x,follow.z-e.goal.z)};
            moving=true;if(t===1)r.encounter=null;
          }
        }
        r.dogP=petPose;place(r.pet.model,petPose);r.pet.animate(time,moving,eating);r.pet.model.setEnabled(visible);
        r.leash.setEnabled(visible);
        if(visible)CreateLines('dog leash',{points:[new Vector3(r.p.x+Math.cos(r.p.yaw)*.35,1.02,r.p.z-Math.sin(r.p.yaw)*.35),new Vector3(petPose.x,.42,petPose.z)],instance:r.leash},scene);
      }
      if(!near(r.p,playerPosition,2.1)&&(!r.dogP||!near(r.dogP,playerPosition,2.1)))latched.delete(r);
    }
    if(activeCustomer&&carryPhase==='delivery'){
      waiting=activeCustomer;thanks=0;
    }else if(thanks>0){thanks=Math.max(0,thanks-dt);if(!thanks)waiting=null;}else waiting=null;
    const customerVisible=!!waiting&&near(waiting,playerPosition,42);
    customer.model.setEnabled(customerVisible);received.setEnabled(customerVisible&&thanks>0);
    if(waiting){
      const p={x:waiting.x-waiting.front.dx*1.35,z:waiting.z-waiting.front.dz*1.35};
      p.yaw=Math.atan2(playerPosition.x-p.x,playerPosition.z-p.z);
      place(customer.model,p);customer.walk(time,false);
      if(near(p,playerPosition,5)||thanks){customer.arms[1].rotation.x=-2.5+Math.sin(time*8)*.25;customer.arms[1].rotation.z=.34;}
      if(thanks){customer.arms[0].rotation.x=-.96;received.position.set(p.x+Math.sin(p.yaw)*.42-Math.cos(p.yaw)*.30,.95,p.z+Math.cos(p.yaw)*.42+Math.sin(p.yaw)*.30);received.rotation.y=p.yaw;}
    }
    dropped.setEnabled(!!pizzaPoint);
    if(pizzaPoint){
      dropped.position.set(pizzaPoint.x,0,pizzaPoint.z);pickupRing.setEnabled(carryPhase==='dropped');pickupRing.scaling.setAll(1+Math.sin(time*5)*.09);
      const eating=carryPhase==='dogEating'&&residents.some(r=>r.encounter?.time>=.65&&r.encounter.time<1.6);
      lid.rotation.x=eating?-1.35:0;pizza.setEnabled(eating);
    }
    birds.forEach(({model,wings},i)=>{
      const a=time*.18+i*2.1;
      model.position.set(-11+Math.cos(a)*(9+i*3),5.4+i*.7+Math.sin(time*1.5+i)*.3,-4+Math.sin(a)*(9+i*3));
      model.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));wings.forEach((n,j)=>n.rotation.z=Math.sin(time*12+i)*(j?-.65:.65));
      model.setEnabled(near(model.position,playerPosition,40));
    });
    return consumed;
  }
  function contact(before,after,mounted,vehicle){
    if(immunity>0||distance(before,after)<.012)return null;
    const radius=mounted?(vehicle==='car'?1.10:.71):.40;
    const r=residents.find(r=>!latched.has(r)&&!r.encounter&&(segmentDistance(before,after,r.p)<radius+.33||r.dogP&&segmentDistance(before,after,r.dogP)<radius+.24));
    if(!r)return null;
    latched.add(r);immunity=rules.npcImmunity;r.react=1.1;return r;
  }
  function dogEncounter(resident,point){
    if(!resident.pet)return false;
    const start={...resident.dogP},yaw=distance(start,point)>.05?Math.atan2(point.x-start.x,point.z-start.z):start.yaw;
    const goal={x:point.x-Math.sin(yaw)*.54,z:point.z-Math.cos(yaw)*.54};
    resident.encounter={goal,start,yaw,time:0,ate:false};return true;
  }
  update(0,{x:0,z:0},null,'ready',null);
  return {residents,update,contact,dogEncounter,thankCustomer(){thanks=2.8;}};
}
