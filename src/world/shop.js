import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { shop } from '../config/content.js';
import { createShopMaterials } from './shop-materials.js';
import { CreatePlane } from '@babylonjs/core/Meshes/Builders/planeBuilder.js';
import { CreateGround } from '@babylonjs/core/Meshes/Builders/groundBuilder.js';

export function createShop({scene,box,cylinder,ball,material}){
  const cream='#fff0d6',red='#d94e39',dark='#354f58',wood='#a66e54',gold='#efca75',teal='#438b55';
  const b=(name,x,y,z,w,h,d,color,solid=false,parent=null)=>box(name,shop.x+x,y,shop.z+z,w,h,d,color,solid,parent);
  const c=(name,x,y,z,diameter,h,color,parent=null,top=diameter)=>cylinder(name,shop.x+x,y,shop.z+z,diameter,h,color,parent,top);
  const {surface,paint}=createShopMaterials(scene);
  const brick=surface('brick'),paper=surface('wallpaper'),renovatedPaper=surface('wallpaper','#e3ffd9');
  const timber=surface('wood'),redWood=surface('wood','#c56b58'),stone=surface('stone');
  const metal=surface('steel','#ffffff',.22),bronze=surface('steel','#e2b974',.16);
  const greenTile=surface('glaze','#ffffff',.09),floorMat=surface('checker','#ffffff',.04);
  const awning=[surface('fabric','#c6503f'),surface('fabric')];
  const signMat=surface('sign'),wordmark=surface('wordmark'),premiumWordmark=surface('wordmark','#ffdf99');
  const group=name=>new TransformNode(name,scene);
  const dynamic=[];
  const keep=mesh=>{dynamic.push(mesh);return mesh;};
  function batch(group){
    // Group origins are at zero: merged geometry keeps world coordinates.
    const bins=new Map();
    for(const mesh of group.getChildMeshes()){
      const list=bins.get(mesh.material)||[];list.push(mesh);bins.set(mesh.material,list);
    }
    for(const list of bins.values())if(list.length>1){
      const merged=Mesh.MergeMeshes(list,true,true);if(merged)merged.parent=group;
    }
    group.setEnabled(false);
  }

  // Existing collision footprint, open-front cutaway and free central entrance.
  // One continuous checker texture: 10 by 8 tiles, never a per-mesh random pattern.
  b('shop floor',0,.05,0,10,.1,8,'#d9b795');
  const floor=CreateGround('continuous checkerboard',{width:10,height:8,subdivisions:1},scene);
  floor.position.set(shop.x,.111,shop.z);
  floor.material=floorMat;
  // Ground UVs span five full horizontal and four full vertical two-tile repeats.
  floor.setVerticesData('uv',floor.getVerticesData('uv').map((v,i)=>v*(i%2?4:5)));
  const walls=[
    b('shop back',0,1.5,-4,10,3,.35,'#f3db9e',true),
    b('shop left',-5,1.5,0,.35,3,8,'#f3db9e',true),
    b('shop right',5,1.5,0,.35,3,8,'#f3db9e',true)
  ];
  for(const wall of walls)paint(wall,brick,2,2);
  // Paper is on three separate *one-sided* interior planes. It cannot appear on
  // the exterior wall faces, which remain red brick even after the renovation.
  const interior=[];
  function facing(name,x,y,z,w,h,yaw,mat,repeatW,repeatH){
    const plane=CreatePlane(name,{width:w,height:h},scene);
    plane.position.set(shop.x+x,y,shop.z+z);plane.rotation.y=yaw;
    return paint(plane,mat,repeatW,repeatH);
  }
  interior.push(keep(facing('interior wallpaper back',0,2.035,-3.817,9.64,1.93,Math.PI,paper,2.4,2.4)));
  interior.push(keep(facing('interior wallpaper left',-4.817,2.035,.087,7.82,1.93,-Math.PI/2,paper,2.4,2.4)));
  interior.push(keep(facing('interior wallpaper right',4.817,2.035,.087,7.82,1.93,Math.PI/2,paper,2.4,2.4)));
  for(const x of [-4.6,4.6]){
    paint(b('front pilaster',x,1.55,3.8,.47,3.1,.42,red),brick,2,2);
    paint(b('pilaster base',x,.18,3.8,.65,.36,.61,wood),stone,.8,.8);
    paint(b('pilaster cap',x,3.02,3.8,.69,.22,.59,cream),stone,.8,.8);
  }
  b('entry threshold',0,.071,4.14,9.5,.1,.54,'#c7c6bb');
  b('shop path',0,.045,4.25,2.4,.04,.5,'#c7c6bb');
  paint(b('fascia',0,3.15,3.78,10,.38,.48,red),redWood,.8,1.6);
  for(let i=0;i<10;i++){
    const canopy=b('striped front canopy',-4.5+i,3.08,4.05,1,.16,.78,i%2?cream:red);
    canopy.rotation.x=.16;paint(canopy,awning[i%2],.55,.55);
    paint(b('canopy valance',-4.5+i,2.94,4.44,1,.23,.09,i%2?cream:red),awning[i%2],.55,.55);
  }
  const sign=b('pizza sign',0,3.67,3.69,5.9,.85,.25,dark);
  paint(sign,signMat,2,1);
  paint(b('sign surround',0,3.67,3.51,6.12,1.02,.16,wood),timber,1,1);
  const signFace=keep(CreatePlane('pizza wordmark',{width:5.82,height:.82},scene));
  signFace.position.set(shop.x,3.67,shop.z+3.82);signFace.rotation.y=Math.PI;signFace.material=wordmark;
  for(const x of [-3.9,3.9]){
    b('front lantern',x,2.56,4.04,.27,.39,.2,dark);
    const lamp=b('lantern glass',x,2.58,4.16,.19,.25,.06,'#ffd582');
    lamp.material.emissiveColor=Color3.FromHexString('#f0b955').scale(.44);
  }
  // The cutaway stays roofless; a narrow rear cornice frames the kitchen.
  paint(b('rear cornice',0,3.11,-3.84,10,.23,.6,red),redWood,.8,1.6);
  // Wood cladding below the wallpaper; panel grooves provide visible relief.
  paint(b('rear wainscot',0,.57,-3.8,9.64,1.1,.07,wood),redWood,.8,1.4);
  for(const x of [-4.79,4.79]){
    paint(b('side wainscot',x,.57,.087,.07,1.1,7.82,wood),redWood,.8,1.4);
    paint(b('side wainscot cap',x,1.105,.087,.11,.08,7.82,red),redWood,.8,1.4);
  }
  paint(b('rear wainscot cap',0,1.105,-3.77,9.64,.08,.11,red),redWood,.8,1.4);
  for(let i=0;i<12;i++){
    const x=-4.4+i*.8;
    b('rear panel seam',x,.57,-3.756,.022,.98,.014,'#954b3e');
  }
  for(const side of [-1,1])for(let i=0;i<9;i++)b('side panel seam',side*4.746,.57,-3.4+i*.8,.014,.98,.022,'#954b3e');
  paint(b('kitchen backsplash',.18,1.53,-3.764,9.15,.84,.105,cream),greenTile,1.6,1.6);
  // Counter, register, preparation tools, ingredient bins and takeaway cartons.
  paint(b('counter',0,.55,-1.6,5.5,1.1,1.2,'#d78557',true),timber,.9,1.3);
  const counterTop=keep(paint(b('counter top',0,1.15,-1.6,5.65,.18,1.4,'#f9eee2'),stone,1.4,1.4));
  b('counter kickboard',0,.14,-.96,5.45,.21,.08,wood);
  for(let i=0;i<6;i++)paint(b('counter wood panel',-2.25+i*.9,.58,-.974,.82,.65,.052,wood),timber,.7,1);
  b('counter trim',0,.985,-.96,5.5,.13,.08,cream);
  // Actual little food pieces sit inside the trays; static material batching
  // keeps the extra geometry cheap. The upgraded counter gains two more pans.
  function tray(x,y,z,i,parent=null,w=.57,d=.47){
    paint(b('ingredient pan',x,y,z,w+.11,.12,d+.11,dark,false,parent),metal,.5,.5);
    const fill=[gold,red,teal,'#d6b79c','#c68aac'][i];
    b('ingredient tray',x,y+.065,z,w,.06,d,fill,false,parent);
    for(let n=0;n<12;n++){
      const px=x+(n%4-1.5)*w*.21,pz=z+(Math.floor(n/4)-1)*d*.27;
      if(i===1)c('pepperoni slice',px,y+.108,pz,w*.2,.018,'#b9442a',parent);
      else if(i===3){
        c('mushroom cap',px,y+.108,pz,w*.19,.024,'#f1dfc4',parent);
        b('mushroom stem',px,y+.112,pz-.04,w*.065,.02,.08,'#f1dfc4',false,parent);
      }else{
        const piece=b('topping piece',px,y+.108,pz,w*.17,.025,d*.11,[cream,'#b9442a','#70ad57','#f1dfc4','#f3cbdc'][i],false,parent);
        piece.rotation.y=n*2.39;
      }
    }
  }
  for(let i=0;i<3;i++)tray(-1.85+i*.76,1.3,-1.78,i);
  b('prep board',.38,1.265,-1.36,.78,.07,.53,wood);
  c('dough disk',.38,1.32,-1.36,.46,.05,'#e9cfa2');
  for(let i=0;i<3;i++){
    b('takeout carton',1.25,1.29+i*.11,-1.82,.74,.1,.69,'#e8c99a');
    b('carton label',1.25,1.346+i*.11,-1.82,.18,.012,.64,red);
  }
  b('register',2.13,1.41,-1.27,.64,.34,.47,dark);
  b('register display',2.13,1.47,-1.015,.42,.16,.04,'#b8e3d8');
  b('register buttons',2.13,1.59,-1.27,.43,.018,.23,cream);
  // Shelving and a readable menu on the back wall.
  for(const y of [2.05,2.62])paint(b('kitchen shelf',2.53,y,-3.53,2.75,.12,.58,wood),timber,1,1);
  for(let i=0;i<4;i++){
    const x=1.48+i*.63;
    c('sauce jar',x,2.31,-3.56,.31,.39,i%2?red:gold);
    c('jar lid',x,2.53,-3.56,.34,.07,dark);
    b('shelf carton',x,2.83,-3.55,.47,.29,.45,'#e8c99a');
  }
  paint(b('menu frame',-.5,2.68,-3.792,2.79,1.03,.15,wood),timber,1,1);
  paint(b('menu board',-.5,2.68,-3.72,2.65,.95,.12,dark),signMat,1,1);
  const menuFace=CreatePlane('illustrated menu',{width:2.62,height:.92},scene);
  menuFace.position.set(shop.x-.5,2.68,shop.z-3.654);menuFace.rotation.y=Math.PI;menuFace.material=surface('menu');
  // Original modest oven, reserving precisely its original solid bounds.
  const oven=paint(b('oven',-3.6,.8,-2.8,1.4,1.6,1.2,'#526675',true),metal,1,1);
  b('oven base',-3.6,.16,-2.8,1.37,.28,1.18,dark);
  b('oven door',-3.6,.91,-2.15,1.08,.7,.1,'#243444');
  b('oven window',-3.6,.91,-2.09,.77,.44,.03,'#bd6738');
  b('oven window glow',-3.6,.89,-2.067,.65,.31,.016,'#f6a14a');
  material('#f6a14a').emissiveColor=Color3.FromHexString('#f6a14a').scale(.38);
  b('oven handle',-3.6,1.19,-2.03,.82,.08,.12,'#bcc6c8');
  for(const x of [-3.94,-3.6,-3.26])c('oven control',x,1.43,-2.17,.13,.12,dark).rotation.x=Math.PI/2;
  b('oven flue',-3.6,2.03,-3.02,.46,.88,.45,dark);

  // Every purchased upgrade changes the silhouette or adds permanent furnishings.
  const premiumSign=group('golden sign details');
  paint(b('gold sign border',0,3.67,3.555,6.32,1.16,.11,gold,false,premiumSign),bronze,1,1);
  for(const x of [-2.77,2.77]){
    const sparkle=b('gold sign sparkle',x,3.68,3.86,.22,.22,.12,gold,false,premiumSign);
    sparkle.rotation.z=Math.PI/4;
  }
  const betterCounter=group('improved counter details');
  paint(b('chilled topping station',-.93,1.48,-1.91,2.7,.35,.69,dark,false,betterCounter),metal,.8,.8);
  for(let i=0;i<5;i++)tray(-2+i*.53,1.67,-1.91,i,betterCounter,.40,.42);
  b('counter badge',0,.62,-.91,1.1,.35,.08,teal,false,betterCounter);
  const betterOven=group('better oven details');
  paint(b('brick oven arch',-3.6,1.02,-2.045,1.3,1.1,.1,red,false,betterOven),brick,1.6,1.6);
  b('upgraded oven opening',-3.6,.94,-1.98,.93,.6,.06,'#243444',false,betterOven);
  b('warm oven glow',-3.6,.74,-1.94,.76,.14,.04,'#f58b43',false,betterOven);
  material('#f58b43').emissiveColor=Color3.FromHexString('#f58b43').scale(.45);
  for(const x of [-4.16,-3.04])for(let i=0;i<4;i++)b('stone brick',x,.58+i*.245,-1.97,.2,.17,.12,cream,false,betterOven);
  b('oven mantle',-3.6,1.62,-2.01,1.4,.17,.29,wood,false,betterOven);
  c('upgraded flue',-3.6,2.39,-3.02,.48,.35,dark,betterOven);
  const renovation=group('renovation trim');
  for(const y of [.51,2.25])for(const x of [-4.77,4.77])b('renovated side trim',x,y,0,.08,.12,7.6,cream,false,renovation);
  b('renovated rear trim',0,2.22,-3.71,9.5,.12,.08,cream,false,renovation);
  for(const x of [-4.45,4.45]){
    b('renovated pillar',x,1.55,3.96,.21,2.7,.12,teal,false,renovation);
    c('planted pot',x,.27,3.46,.43,.45,wood,renovation,.55);
    ball('planted foliage',shop.x+x,.76,shop.z+3.46,.62,teal,renovation);
  }

  const seating=group('outdoor seating');
  // Patio stays against the right wall and leaves the delivery lane clear.
  // Keep the continuous chess pattern beneath expansion furniture (no extra rug).
  c('table pedestal',3.3,.43,1.98,.2,.86,wood,seating);
  c('table top',3.3,.9,1.98,1.25,.14,gold,seating);
  c('table umbrella pole',3.3,1.64,1.98,.08,1.5,dark,seating);
  c('table umbrella',3.3,2.38,1.98,1.75,.22,red,seating,.15);
  for(const z of [1.01,2.95]){
    b('chair seat',3.3,.43,z,.5,.13,.55,teal,false,seating);
    b('chair back',3.3,.7,z+(z<1.98?-.23:.23),.5,.52,.11,teal,false,seating);
    for(const dx of [-.17,.17])for(const dz of [-.18,.18])b('chair leg',3.3+dx,.19,z+dz,.09,.38,.09,wood,false,seating);
  }
  const celebration=group('day 20 celebration');
  c('trophy foot',0,4.26,3.51,.6,.12,'#db9d30',celebration);
  c('trophy stem',0,4.44,3.51,.16,.25,gold,celebration);
  c('trophy cup',0,4.73,3.51,.35,.42,gold,celebration,.8);
  for(const x of [-.47,.47])ball('trophy handle',shop.x+x,4.75,shop.z+3.51,.23,gold,celebration);

  for(let i=0;i<5;i++)box('parking stripe',shop.bikeX+i*.45-1,.04,shop.bikeZ+1.5,.15,.07,1,'#f3e8b6');
  const upgrades={sign:premiumSign,counter:betterCounter,oven:betterOven,renovation,expansion:seating};
  for(const node of [...Object.values(upgrades),celebration])batch(node);
  return {dynamic,setUpgrades(p){
    const owned=id=>p.purchased.includes(id);
    for(const [id,node] of Object.entries(upgrades))node.setEnabled(owned(id));
    signFace.material=owned('sign')?premiumWordmark:wordmark;
    counterTop.material=owned('counter')?metal:stone;
    oven.material=owned('oven')?bronze:metal;
    for(const wall of interior)wall.material=owned('renovation')?renovatedPaper:paper;
    celebration.setEnabled(p.day>=20);
  }};
}
