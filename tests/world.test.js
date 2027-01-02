import { describe, expect, it } from 'vitest';
import { NullEngine } from '@babylonjs/core/Engines/nullEngine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { createWorld } from '../src/world/world.js';
import { createPlayer, distance } from '../src/player/player.js';
import { customers, streets, shop } from '../src/config/content.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';

describe('Babylon world and movement', () => {
  it('walks, mounts the nearby bike, rides, brakes and dismounts', () => {
    const engine = new NullEngine();
    const scene = new Scene(engine);
    scene.collisionsEnabled = true;
    const world = createWorld(scene);
    const player = createPlayer(world);
    scene.meshes.forEach(m => m.computeWorldMatrix(true));
    const neutral = {x:0,y:0,run:false};
    const walk = {x:1,y:0,run:false};
    expect(player.toggleMount()).toBe(false);
    for(let i=0;i<78;i++)player.update(1/60,walk,0,'rusty',()=>{});
    expect(distance(player.position,player.bikePosition)).toBeLessThan(2.5);
    expect(player.toggleMount()).toBe(true);
    const start=player.position.clone();
    for(let i=0;i<60;i++)player.update(1/60,walk,0,'rusty',()=>{});
    expect(distance(player.position,start)).toBeGreaterThan(1);
    expect(distance(player.position,player.bikePosition)).toBeLessThan(.001);
    for(let i=0;i<90;i++)player.update(1/60,neutral,0,'rusty',()=>{});
    const stopped=player.position.clone();
    player.update(1/60,neutral,0,'rusty',()=>{});
    expect(distance(player.position,stopped)).toBeLessThan(.01);
    expect(player.toggleMount()).toBe(true);
    expect(player.mounted).toBe(false);
    scene.dispose();engine.dispose();
  });
  it('prevents movement through a solid wall', () => {
    const engine=new NullEngine(),scene=new Scene(engine);
    scene.collisionsEnabled=true;
    const world=createWorld(scene),player=createPlayer(world);
    world.box('test wall',-12,1, -2,5,2,.4,'#aabbcc',true);
    scene.meshes.forEach(m=>m.computeWorldMatrix(true));
    let bumps=0;
    for(let i=0;i<180;i++)player.update(1/60,{x:0,y:1,run:false},0,'rusty',()=>bumps++);
    expect(player.position.z).toBeLessThan(-2);
    expect(bumps).toBeGreaterThan(0);
    scene.dispose();engine.dispose();
  });
});

it('batches static decorations and animates upgrades and wheels without moving colliders',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const world=createWorld(scene),player=createPlayer(world);
  expect(scene.meshes.filter(m=>m.isEnabled()&&m.isVisible).length).toBeLessThan(140);
  const seating=scene.getTransformNodeByName('outdoor seating');
  const trophy=scene.getTransformNodeByName('day 20 celebration');
  expect(seating.isEnabled()).toBe(false);
  expect(trophy.isEnabled()).toBe(false);
  world.setUpgrades({day:20,purchased:['expansion','sign','oven','counter','renovation']});
  expect(seating.isEnabled()).toBe(true);
  expect(trophy.isEnabled()).toBe(true);
  const pin=scene.getMeshByName('destination pin'),y=pin.position.y;
  world.animate(.4);
  expect(pin.position.y).not.toBe(y);
  scene.meshes.forEach(m=>m.computeWorldMatrix(true));
  for(let i=0;i<78;i++)player.update(1/60,{x:1,y:0,run:false},0,'rusty',()=>{});
  expect(player.toggleMount()).toBe(true);
  const axle=scene.getTransformNodeByName('wheel axle');
  for(let i=0;i<60;i++)player.update(1/60,{x:1,y:0,run:false},0,'rusty',()=>{});
  expect(axle.rotation.x).not.toBe(0);
  player.setFirstPerson(true);expect(scene.getTransformNodeByName('avatar').isEnabled()).toBe(false);
  player.setFirstPerson(false);expect(scene.getTransformNodeByName('avatar').isEnabled()).toBe(true);
  scene.dispose();engine.dispose();
});

it('keeps every rotated house and its roof clear of the street grid and its delivery marker usable',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const world=createWorld(scene),houses=scene.meshes.filter(m=>m.name==='house');
  expect(houses.length).toBe(customers.length);
  for(const customer of customers){
    const house=houses.find(m=>m.position.x===customer.houseX&&m.position.z===customer.houseZ);
    expect(house).toBeDefined();
    for(const centre of streets.centres){
      // Rotate the roof overhang along with the house.
      const roofX=customer.front.dx?3.35:4.1,roofZ=customer.front.dx?4.1:3.35;
      expect(Math.abs(house.position.x-centre)).toBeGreaterThanOrEqual(streets.width/2+roofX);
      expect(Math.abs(house.position.z-centre)).toBeGreaterThanOrEqual(streets.width/2+roofZ);
      expect(Math.abs(customer.x-centre)).toBeGreaterThan(streets.width/2);
      expect(Math.abs(customer.z-centre)).toBeGreaterThan(streets.width/2);
    }
    world.setDestination(customer);
    expect(world.marker.position.x).toBe(customer.x);
    expect(world.marker.position.z).toBe(customer.z);
    for(const other of houses){
      other.computeWorldMatrix(true);
      const {minimumWorld:min,maximumWorld:max}=other.getBoundingInfo().boundingBox;
      expect(customer.x<min.x||customer.x>max.x||customer.z<min.z||customer.z>max.z).toBe(true);
    }
  }
  scene.dispose();engine.dispose();
});

it('faces every physical door toward the nearest sidewalk and connects the entrance with a path',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  createWorld(scene);
  // Decoration is batched by material. Recover each box centre from its 24 vertices.
  function boxCentres(shade){
    const mesh=scene.meshes.find(m=>m.material?.name===shade&&!m.parent);
    const matrix=mesh.computeWorldMatrix(true),positions=mesh.getVerticesData('position');
    const centres=[];
    for(let i=0;i<positions.length;i+=72){
      const p=Vector3.Zero();
      for(let j=i;j<i+72;j+=3)p.addInPlace(Vector3.TransformCoordinates(Vector3.FromArray(positions,j),matrix));
      centres.push(p.scale(1/24));
    }
    return centres;
  }
  const doors=boxCentres('#655347'),paths=boxCentres('neighbourhood:pavers:#ffffff');
  expect(doors.length).toBe(customers.length);
  for(const c of customers){
    const {dx,dz,distance:frontDistance}=c.front;
    const nearest=Math.min(...streets.centres.flatMap(n=>[Math.abs(n-c.houseX),Math.abs(n-c.houseZ)]));
    expect(frontDistance).toBe(nearest);
    const door=new Vector3(c.houseX+dx*3.13,1,c.houseZ+dz*3.13);
    expect(doors.some(p=>Vector3.Distance(door,p)<.01)).toBe(true);
    const pathEnd=frontDistance-streets.sidewalkWidth/2+.05;
    const mid=(3.05+pathEnd)/2;
    const path=new Vector3(c.houseX+dx*mid,.045,c.houseZ+dz*mid);
    expect(paths.some(p=>Vector3.Distance(path,p)<.01)).toBe(true);
    expect((c.x-c.houseX)*dx+(c.z-c.houseZ)*dz).toBeGreaterThan(3.13);
  }
  scene.dispose();engine.dispose();
});

it('keeps a seated scooter rider still while the wheels turn, then restores walking and cycling',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  scene.collisionsEnabled=true;
  const world=createWorld(scene),player=createPlayer(world);
  scene.meshes.forEach(m=>m.computeWorldMatrix(true));
  const move={x:1,y:0,run:false},neutral={x:0,y:0,run:false};
  for(let i=0;i<78;i++)player.update(1/60,move,0,'rusty',()=>{});
  player.setVehicle('scooter');
  expect(player.toggleMount()).toBe(true);
  const hips=scene.transformNodes.filter(n=>n.name==='hip');
  const knees=scene.transformNodes.filter(n=>n.name==='knee');
  const axle=scene.transformNodes.find(n=>n.name==='wheel axle'&&n.parent.name==='scooter model');
  const avatar=scene.getTransformNodeByName('avatar');
  player.update(1/60,neutral,0,'scooter',()=>{});
  const pose=hips.map(h=>h.rotation.x),kneePose=knees.map(k=>k.rotation.x);
  expect(pose).toEqual([-1.32,-1.32]);expect(kneePose).toEqual([1.32,1.32]);
  const start=player.position.clone();
  for(let i=0;i<60;i++){
    player.update(1/60,move,0,'scooter',()=>{});
    expect(hips.map(h=>h.rotation.x)).toEqual(pose);
    expect(knees.map(k=>k.rotation.x)).toEqual(kneePose);
  }
  expect(distance(player.position,start)).toBeGreaterThan(1);
  expect(axle.rotation.x).not.toBe(0);
  expect(distance(avatar.position,player.bikePosition)).toBeCloseTo(.34);
  expect(player.toggleMount()).toBe(true);
  player.update(1/60,neutral,0,'scooter',()=>{});
  expect(knees.every(k=>k.rotation.x===0)).toBe(true);
  player.setVehicle('rusty');
  expect(player.toggleMount()).toBe(true);
  for(let i=0;i<45;i++)player.update(1/60,move,0,'rusty',()=>{});
  expect(hips[0].rotation.x).not.toBeCloseTo(hips[1].rotation.x,3);
  scene.dispose();engine.dispose();
});

it('shows each shop upgrade independently without changing the solid shop footprint',()=>{
  const engine=new NullEngine(),scene=new Scene(engine);
  const world=createWorld(scene),player=createPlayer(world);
  const groups={sign:'golden sign details',counter:'improved counter details',oven:'better oven details',renovation:'renovation trim',expansion:'outdoor seating'};
  const colliders=()=>scene.meshes.filter(m=>m.checkCollisions).map(m=>[m.name,m.position.asArray(),m.getBoundingInfo().boundingBox.extendSize.asArray()]);
  const before=colliders();
  for(const [id,name] of Object.entries(groups)){
    world.setUpgrades({day:1,purchased:[id]});
    for(const [key,label] of Object.entries(groups)){
      const node=scene.getTransformNodeByName(label);
      expect(node.isEnabled()).toBe(key===id);
      expect(node.getChildMeshes().length).toBeGreaterThan(0);
    }
    expect(colliders()).toEqual(before);
  }
  world.setUpgrades({day:20,purchased:Object.keys(groups)});
  expect(scene.meshes.filter(m=>m.isEnabled()&&m.isVisible).length).toBeLessThan(180);
  // Walk straight into the open entrance and reach the original counter area.
  scene.collisionsEnabled=true;
  scene.meshes.forEach(m=>m.computeWorldMatrix(true));
  for(let i=0;i<50;i++)player.update(1/60,{x:0,y:-1,run:false},0,'rusty',()=>{});
  expect(player.position.z).toBeLessThan(-5);
  expect(Math.abs(player.position.x+12)).toBeLessThan(.65);
  scene.dispose();engine.dispose();
});


it('keeps pizza wallpaper on inward-facing wall planes, brick outside and a continuous checkerboard after upgrades',()=>{
  const engine=new NullEngine(),scene=new Scene(engine),world=createWorld(scene);
  const centre=new Vector3(shop.x,1.9,shop.z);
  const paper=scene.meshes.filter(m=>m.material?.diffuseTexture?.name==='shop:wallpaper');
  expect(paper).toHaveLength(3);
  for(const mesh of paper){
    const normal=Vector3.TransformNormal(Vector3.FromArray(mesh.getVerticesData('normal')),mesh.computeWorldMatrix(true));
    expect(Vector3.Dot(normal,centre.subtract(mesh.position))).toBeGreaterThan(0);
    expect(mesh.material.backFaceCulling).toBe(true);
    expect(mesh.checkCollisions).toBe(false);
    expect(mesh.getTotalVertices()).toBe(4);
  }
  const walls=['shop back','shop left','shop right'].map(name=>scene.getMeshByName(name));
  const floor=scene.meshes.filter(m=>m.material?.diffuseTexture?.name==='shop:checker');
  expect(floor).toHaveLength(1);
  expect(floor[0].name).toBe('continuous checkerboard');
  const uv=Array.from(floor[0].getVerticesData('uv'));
  expect(new Set(uv.filter((_,i)=>i%2===0))).toEqual(new Set([0,5]));
  expect(new Set(uv.filter((_,i)=>i%2===1))).toEqual(new Set([0,4]));
  const bounds=floor[0].getBoundingInfo().boundingBox;
  expect(bounds.extendSize.x).toBeCloseTo(5);
  expect(bounds.extendSize.z).toBeCloseTo(4);
  for(const purchased of [[],['sign','counter','oven','renovation','expansion']]){
    world.setUpgrades({day:20,purchased});
    for(const wall of walls){
      expect(wall.material.diffuseTexture.name).toBe('shop:brick');
      expect(wall.checkCollisions).toBe(true);
    }
    expect(paper.every(m=>m.material.diffuseTexture.name==='shop:wallpaper')).toBe(true);
    expect(floor[0].material.diffuseTexture.name).toBe('shop:checker');
    expect(floor[0].isEnabled()).toBe(true);
  }
  scene.dispose();engine.dispose();
});


it('retains the original neighbourhood collision footprint and uses distinct textured house colours',()=>{
  const engine=new NullEngine(),scene=new Scene(engine),world=createWorld(scene);
  const solids=scene.meshes.filter(m=>m.checkCollisions);
  expect(solids.filter(m=>m.name==='boundary')).toHaveLength(4);
  expect(solids.filter(m=>m.name==='trunk')).toHaveLength(12);
  expect(solids.filter(m=>m.name==='house')).toHaveLength(8);
  expect(solids).toHaveLength(29);
  const tints=new Set();
  for(const customer of customers){
    const house=solids.find(m=>m.name==='house'&&m.position.x===customer.houseX&&m.position.z===customer.houseZ);
    expect(house.material.diffuseTexture.name).toBe('neighbourhood:siding');
    expect(house.getBoundingInfo().boundingBox.extendSize.asArray()).toEqual([3.5,1.65,3]);
    tints.add(house.material.diffuseColor.toHexString());
  }
  expect(tints.size).toBe(8);
  expect(scene.textures.filter(t=>t.name.startsWith('neighbourhood:')).map(t=>t.name).sort()).toEqual(['neighbourhood:asphalt','neighbourhood:glass','neighbourhood:grass','neighbourhood:pavers','neighbourhood:shingles','neighbourhood:siding']);
  // Crossings are decorative: no new solid objects or changes to delivery markers.
  for(const c of customers){world.setDestination(c);expect(world.marker.position.asArray()).toEqual([c.x,0,c.z]);}
  scene.dispose();engine.dispose();
});
