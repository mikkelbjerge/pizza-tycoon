import { Mesh } from '@babylonjs/core/Meshes/mesh.js';
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData.js';
import { customers, streets } from '../config/content.js';
import { createSurfaceMaterials } from './shop-materials.js';

// Visual dressing only: existing house/road coordinates and colliders stay intact.
export function createNeighbourhood({scene,box,cylinder,ball}) {
  const {surface,paint}=createSurfaceMaterials(scene,'neighbourhood');
  const lawn=surface('grass','#9ac580'),garden=surface('grass','#b0d48f');
  const road=surface('asphalt'),paving=surface('pavers');
  const roofing=surface('shingles'),glass=surface('glass','#ffffff',.12);
  paint(box('grass',0,-.19,0,94,.35,94,'#89bb79'),lawn,5,5);
  // A connected street grid with generous grass verges and sidewalks.
  for (const n of streets.centres) {
    paint(box('sidewalk',n,.012,0,streets.sidewalkWidth,.06,92,'#d6d3bc'),paving,2.4,2.4);
    paint(box('sidewalk',0,.014,n,92,.06,streets.sidewalkWidth,'#d6d3bc'),paving,2.4,2.4);
    paint(box('road',n,.03,0,streets.width,.07,92,'#687c88'),road,4,4);
    paint(box('road',0,.04,n,92,.08,streets.width,'#687c88'),road,4,4);
    for (let k = -43; k <= 43; k += 5) {
      if (streets.centres.some(c => Math.abs(c-k) < 5)) continue;
      box('dash', n, .09, k, .13, .025, 2, '#fff0bd');
      box('dash', k, .09, n, 2, .025, .13, '#fff0bd');
    }
  }
  // Painted zebra crossings sit completely inside the existing road footprint.
  for(const x of streets.centres)for(const z of streets.centres)for(const side of [-1,1])for(let i=-3;i<=3;i++){
    box('crosswalk stripe',x+i*.89,.093,z+side*4.25,.5,.014,1.05,'#fff0bd');
    box('crosswalk stripe',x+side*4.25,.093,z+i*.89,1.05,.014,.5,'#fff0bd');
  }
  // Kerbs between junctions, never across an intersection or a delivery path.
  const edges=[-46,...streets.centres,46];
  for(const n of streets.centres)for(const side of [-1,1])for(let i=0;i<edges.length-1;i++){
    const a=edges[i]+(i===0?0:streets.sidewalkWidth/2),b=edges[i+1]-(i===edges.length-2?0:streets.sidewalkWidth/2);
    const mid=(a+b)/2,length=b-a,offset=n+side*(streets.width/2+.13);
    box('road kerb',offset,.057,mid,.22,.11,length,'#d6d3bc');
    box('road kerb',mid,.057,offset,length,.11,.22,'#d6d3bc');
  }
  for (const x of [-47,47]) box('boundary', x, 1, 0, 1, 2, 95, '#6d995b', true);
  for (const z of [-47,47]) box('boundary', 0, 1, z, 95, 2, 1, '#6d995b', true);
  function tree(x,z) {
    const trunk = cylinder('trunk',x, .85,z,.5,1.7,'#997454'); trunk.checkCollisions = true;
    ball('tree crown',x,2.45,z,2.5,'#438b55');
    ball('tree leaves',x-.65,2.9,z+.2,1.5,'#6ab76b');
    ball('tree leaves',x+.6,3,z-.2,1.5,'#5ca65e');
    ball('tree leaves',x-.15,3.55,z+.12,1.24,'#6ab76b');
    ball('tree leaves',x+.25,2.36,z+.72,1.2,'#5ca65e');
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
    paint(part('front path',0,.045,-(3.05+pathEnd)/2,1.5,.04,pathEnd-3.05,'#c7c6bb'),paving,2.4,2.4);
    paint(part('garden',0,.008,0,9.2,.045,10,'#9cc78a'),garden,5,5);
    part('house foundation',0,.14,0,7.3,.28,6.3,'#e1cfb9');
    const siding=surface('siding',color);
    paint(part('house',0,1.65,0,7,3.3,6,color,true),siding,2.4,2.4);
    for(const side of [-1,1]){
      const roof=part('roof slope',side*1.94,3.9,0,4.2,.25,6.7,'#40586a');
      roof.rotation.z=-side*.34;paint(roof,roofing,2.4,2.4);
      for(const z of [-3.34,3.34]){const fascia=part('roof fascia',side*1.94,3.9,z,4.18,.27,.03,'#fff0d6');fascia.rotation.z=-side*.34;}
    }
    // Fill each triangular gable under the sloped roof with matching siding.
    for(const z of [-2.95,2.95]){
      const [x,wz]=point(0,z),gable=new Mesh('roof gable',scene),data=new VertexData();
      data.positions=[-3.425,0,0,3.425,0,0,0,1.22,0];
      data.indices=z<0?[0,1,2]:[2,1,0];
      data.normals=[];VertexData.ComputeNormals(data.positions,data.indices,data.normals);
      data.uvs=[0,0,1,0,.5,1];data.applyToMesh(gable);
      gable.position.set(x,3.3,wz);gable.rotation.y=yaw;paint(gable,siding,2.4,2.4);
    }
    // Contrasting trim stays flush with the building, preserving the original clearance.
    for(const side of [-1,1])for(const z of [-2.96,2.96])part('corner trim',side*3.47,1.68,z,.10,3.15,.10,'#fff0d6');
    part('chimney',2.25,4.08,.9,.68,1.4,.7,'#a96b54');
    part('chimney cap',2.25,4.83,.9,.84,.16,.86,'#e6c6a9');
    part('door trim',0,1.08,-3.04,1.38,2.15,.12,'#fff0d6');
    part('door',0,1.0,-3.13,1.05,1.88,.1,'#655347');
    part('knob',.37,1,-3.21,.08,.08,.07,'#efca75');
    for(const y of [.57,1.39])part('door inset',-.04,y,-3.187,.70,.58,.019,'#a66e54');
    part('door lintel',0,2.19,-3.10,1.56,.14,.18,'#fff0d6');
    for (const offset of [-2,2]){
      part('window frame',offset,1.97,-3.05,1.63,1.5,.1,'#fff3dc');
      paint(part('window glass',offset,1.97,-3.12,1.33,1.2,.07,'#91c7d6'),glass,1.33,1.2);
      for(const wing of [-1,1]){
        part('window shutter',offset+wing*.97,1.97,-3.12,.28,1.28,.09,'#40586a');
        for(const y of [1.50,1.81,2.12,2.43])part('shutter slat',offset+wing*.97,y,-3.18,.25,.035,.02,'#fff0d6');
      }
      part('window crossbar',offset,1.97,-3.17,1.2,.085,.05,'#fff3dc');
      part('window mullion',offset,1.97,-3.17,.085,1.2,.05,'#fff3dc');
      part('window sill',offset,1.25,-3.14,1.8,.12,.27,'#f8e6c8');
      part('planter',offset,.3,-3.55,1.6,.54,.52,'#a66e54');
      for (let i=0;i<3;i++){
        const [x,z]=point(offset+(i-1)*.45,-3.55);
        ball('flowers',x,.65,z,.38,i===1?'#f8d77b':'#eb8b90');
      }
    }
    // Side/rear windows make the houses convincing when seen from any road.
    for(const side of [-1,1])for(const z of [-1.4,1.4]){
      part('side window frame',side*3.51,1.92,z,.10,1.35,1.36,'#fff3dc');
      paint(part('side window glass',side*3.57,1.92,z,.06,1.08,1.1,'#91c7d6'),glass,1.1,1.08);
      part('side window mullion',side*3.61,1.92,z,.035,1.12,.07,'#fff3dc');
      part('side window sill',side*3.57,1.21,z,.21,.11,1.51,'#f8e6c8');
    }
    for(const x of [-1.8,1.8]){
      part('rear window frame',x,1.92,3.04,1.36,1.35,.10,'#fff3dc');
      paint(part('rear window glass',x,1.92,3.10,1.1,1.08,.06,'#91c7d6'),glass,1.1,1.08);
      part('rear window mullion',x,1.92,3.145,.07,1.12,.035,'#fff3dc');
      part('rear window sill',x,1.21,3.12,1.51,.11,.21,'#f8e6c8');
    }
    part('front step',0,.08,-3.7,2.1,.16,1.5,'#c7c6bb');
    // Low ornamental shrubs hug the facade, far from the central delivery path.
    for(const x of [-3.15,3.15]){
      const [wx,wz]=point(x,-3.52);
      ball('garden shrub',wx,.43,wz,.70,'#438b55');
      ball('garden shrub',wx,.58,wz,.48,'#6ab76b');
    }
  }
  customers.forEach(house);
  [[-39,-38],[-39,18],[-18,38],[38,12],[39,-19],[10,40],[21,-16],[-24,6],[9,9],[-8,19],[38,38],[-16,-39]].forEach(([x,z])=>tree(x,z));
}
