import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { shop } from '../config/content.js';

// Small, original block-letter graphics; geometry batches with the other scenery.
const letters={
  P:['1110','1001','1110','1000','1000'],
  I:['111','010','010','010','111'],
  Z:['1111','0001','0110','1000','1111'],
  A:['0110','1001','1111','1001','1001'],
  M:['10001','11011','10101','10001','10001'],
  E:['1111','1000','1110','1000','1111'],
  N:['1001','1101','1011','1001','1001'],
  U:['1001','1001','1001','1001','0110']
};

export function createShop({scene,box,cylinder,ball,material}){
  const cream='#fff0d6',red='#d94e39',dark='#354f58',wood='#a66e54',gold='#efca75',teal='#438b55';
  const b=(name,x,y,z,w,h,d,color,solid=false,parent=null)=>box(name,shop.x+x,y,shop.z+z,w,h,d,color,solid,parent);
  const c=(name,x,y,z,diameter,h,color,parent=null,top=diameter)=>cylinder(name,shop.x+x,y,shop.z+z,diameter,h,color,parent,top);
  const group=name=>new TransformNode(name,scene);
  const dynamic=[];
  const keep=mesh=>{dynamic.push(mesh);return mesh;};
  function text(word,x,y,z,unit,color,parent=null){
    const width=[...word].reduce((n,ch)=>n+letters[ch][0].length+1,0)-1;
    let column=0;
    for(const ch of word){
      letters[ch].forEach((row,j)=>{
        for(let i=0;i<row.length;i++)if(row[i]==='1')b('letter '+ch,x-(column+i-(width-1)/2)*unit,y+(2-j)*unit,z,unit*.97,unit*.97,.035,color,false,parent);
      });
      column+=letters[ch][0].length+1;
    }
  }
  function pizzaLogo(x,y,z,diameter,parent=null){
    const disk=(name,xx,yy,zz,r,col)=>{const m=c(name,xx,yy,zz,r,.09,col,parent);m.rotation.x=Math.PI/2;};
    disk('pizza crust',x,y,z,diameter,'#d99646');
    disk('pizza cheese',x,y,z+.055,diameter*.82,'#f3bd61');
    for(const [dx,dy] of [[-.19,.17],[.17,.12],[.02,-.2]])disk('pizza topping',x+dx*diameter,y+dy*diameter,z+.11,diameter*.17,red);
  }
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
  b('shop floor',0,.05,0,10,.1,8,'#e5d7af');
  const walls=[
    b('shop back',0,1.5,-4,10,3,.35,'#f3db9e',true),
    b('shop left',-5,1.5,0,.35,3,8,'#f3db9e',true),
    b('shop right',5,1.5,0,.35,3,8,'#f3db9e',true)
  ];
  for(const x of [-4.6,4.6]){
    b('front pilaster',x,1.55,3.8,.47,3.1,.42,red);
    b('pilaster base',x,.18,3.8,.65,.36,.61,wood);
    b('pilaster cap',x,3.02,3.8,.69,.22,.59,cream);
  }
  b('entry threshold',0,.071,4.14,9.5,.1,.54,'#c7c6bb');
  b('shop path',0,.045,4.25,2.4,.04,.5,'#c7c6bb');
  b('fascia',0,3.15,3.78,10,.38,.48,red);
  for(let i=0;i<10;i++){
    const canopy=b('striped front canopy',-4.5+i,3.08,4.05,1,.16,.78,i%2?cream:red);
    canopy.rotation.x=.16;
    b('canopy valance',-4.5+i,2.94,4.44,1,.23,.09,i%2?cream:red);
  }
  const sign=keep(b('pizza sign',0,3.67,3.69,5.9,.85,.25,dark));
  b('sign surround',0,3.67,3.51,6.12,1.02,.16,wood);
  text('PIZZA',-.35,3.66,3.837,.115,cream);
  pizzaLogo(2.16,3.67,3.83,.72);
  for(const x of [-3.9,3.9]){
    b('front lantern',x,2.56,4.04,.27,.39,.2,dark);
    b('lantern glass',x,2.58,4.16,.19,.25,.06,gold);
  }
  // The cutaway stays roofless; a narrow rear cornice frames the kitchen.
  b('rear cornice',0,3.11,-3.84,10,.23,.6,red);
  for(let i=0;i<10;i++)for(let j=0;j<8;j++)b('floor tile',-4.5+i,.106,-3.5+j,.97,.015,.97,(i+j)%2?'#f5e3bd':'#e9cfa2');
  b('rear wainscot',0,.57,-3.8,9.5,1.1,.07,wood);
  for(const x of [-4.79,4.79])b('side wainscot',x,.57,0,.07,1.1,7.6,wood);
  b('kitchen backsplash',.65,1.66,-3.79,6.9,.95,.1,cream);
  for(let i=0;i<13;i++)b('backsplash grout',-2.55+i*.52,1.66,-3.726,.022,.95,.012,'#e1cfb9');
  b('backsplash grout',.65,1.65,-3.726,6.9,.025,.012,'#e1cfb9');
  // Counter, register, preparation tools, ingredient bins and takeaway cartons.
  b('counter',0,.55,-1.6,5.5,1.1,1.2,'#d78557',true);
  const counterTop=keep(b('counter top',0,1.15,-1.6,5.65,.18,1.4,'#f9eee2'));
  b('counter kickboard',0,.14,-.96,5.45,.21,.08,wood);
  for(let i=0;i<6;i++)b('counter wood panel',-2.25+i*.9,.58,-.974,.82,.65,.052,wood);
  b('counter trim',0,.985,-.96,5.5,.13,.08,cream);
  for(let i=0;i<3;i++){
    const x=-1.85+i*.76;
    b('ingredient bin',x,1.3,-1.78,.68,.14,.58,dark);
    b('ingredient tray',x,1.385,-1.78,.57,.06,.47,[gold,red,teal][i]);
  }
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
  for(const y of [2.05,2.62])b('kitchen shelf',2.53,y,-3.53,2.75,.12,.58,wood);
  for(let i=0;i<4;i++){
    const x=1.48+i*.63;
    c('sauce jar',x,2.31,-3.56,.31,.39,i%2?red:gold);
    c('jar lid',x,2.53,-3.56,.34,.07,dark);
    b('shelf carton',x,2.83,-3.55,.47,.29,.45,'#e8c99a');
  }
  b('menu board',-.5,2.68,-3.77,2.65,.95,.12,dark);
  text('MENU',-.5,2.86,-3.695,.068,cream);
  for(const x of [-1.25,-.5,.25])pizzaLogo(x,2.48,-3.68,.37);
  // Original modest oven, reserving precisely its original solid bounds.
  const oven=b('oven',-3.6,.8,-2.8,1.4,1.6,1.2,'#526675',true);
  b('oven base',-3.6,.16,-2.8,1.37,.28,1.18,dark);
  b('oven door',-3.6,.91,-2.15,1.08,.7,.1,'#243444');
  b('oven window',-3.6,.91,-2.09,.77,.44,.03,'#a96b54');
  b('oven handle',-3.6,1.19,-2.03,.82,.08,.12,'#bcc6c8');
  for(const x of [-3.94,-3.6,-3.26])c('oven control',x,1.43,-2.17,.13,.12,dark).rotation.x=Math.PI/2;
  b('oven flue',-3.6,2.03,-3.02,.46,.88,.45,dark);

  // Every purchased upgrade changes the silhouette or adds permanent furnishings.
  const premiumSign=group('golden sign details');
  b('gold sign border',0,3.67,3.555,6.18,1.08,.11,gold,false,premiumSign);
  for(const x of [-2.77,2.77]){
    const sparkle=b('gold sign sparkle',x,3.68,3.86,.22,.22,.12,gold,false,premiumSign);
    sparkle.rotation.z=Math.PI/4;
  }
  const betterCounter=group('improved counter details');
  b('chilled topping station',-.93,1.48,-1.91,2.7,.35,.69,dark,false,betterCounter);
  for(let i=0;i<5;i++){
    b('chilled topping pan',-2+i*.53,1.69,-1.91,.45,.09,.49,[gold,red,teal,cream,wood][i],false,betterCounter);
    b('pan rim',-2+i*.53,1.72,-2.16,.45,.025,.045,cream,false,betterCounter);
  }
  b('counter badge',0,.62,-.91,1.1,.35,.08,teal,false,betterCounter);
  const betterOven=group('better oven details');
  b('brick oven arch',-3.6,1.02,-2.045,1.3,1.1,.1,red,false,betterOven);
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
  b('patio tiles',3.31,.132,1.9,2.92,.025,3.15,'#c7c6bb',false,seating);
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
    sign.material=material(owned('sign')?'#8f6129':dark);
    counterTop.material=material(owned('counter')?'#b8e3d8':'#f9eee2');
    oven.material=material(owned('oven')?'#a96b54':'#526675');
    for(const wall of walls)wall.material=material(owned('renovation')?'#ace0b7':'#f3db9e');
    celebration.setEnabled(p.day>=20);
  }};
}
