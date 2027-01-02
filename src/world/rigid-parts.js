import { Mesh } from '@babylonjs/core/Meshes/mesh.js';

// Merge only rigid siblings sharing a material; preserve independent pivots,
// visibility groups and named parts used by tests.
export function batchRigidParts(node, preserve=[]) {
  const groups=new Map();
  for(const mesh of node.getChildMeshes(true)){
    if(preserve.includes(mesh.name))continue;
    const list=groups.get(mesh.material)||[];
    list.push(mesh);groups.set(mesh.material,list);
  }
  for(const list of groups.values()){
    if(list.length<2)continue;
    const names=list.map(m=>m.name);
    const merged=Mesh.MergeMeshes(list,true,true);
    merged.name=names[0];
    merged.metadata={partNames:names};
    merged.setParent(node);
  }
}
