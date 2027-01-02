import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial.js';
import { Texture } from '@babylonjs/core/Materials/Textures/texture.js';
import { Color3 } from '@babylonjs/core/Maths/math.color.js';
import { VertexBuffer } from '@babylonjs/core/Buffers/buffer.js';

// All repeat counts are baked into geometry UVs, so differently sized meshes can
// share and batch the same material. The small, mipmapped textures load locally.
export function createSurfaceMaterials(scene,area) {
  const textures=new Map(),materials=new Map();
  function surface(id,tint='#ffffff',shine=0) {
    const name=`${area}:${id}:${tint}`;
    if(materials.has(name))return materials.get(name);
    if(!textures.has(id)){
      const texture=new Texture(`${import.meta.env.BASE_URL}textures/${area}/${id}.webp`,scene);
      texture.name=`${area}:${id}`;
      texture.wrapU=texture.wrapV=Texture.WRAP_ADDRESSMODE;
      texture.anisotropicFilteringLevel=4;
      textures.set(id,texture);
    }
    const material=new StandardMaterial(name,scene);
    material.diffuseTexture=textures.get(id);
    material.diffuseColor=Color3.FromHexString(tint);
    material.specularColor=new Color3(shine,shine,shine);
    material.specularPower=48;
    materials.set(name,material);
    return material;
  }
  // Box UV projection uses the dimensions of each face (rather than stretching
  // one repeat across an entire face). For flat cladding the same projection is used.
  function paint(mesh,material,repeatW=1,repeatH=1) {
    mesh.material=material;
    const positions=mesh.getVerticesData(VertexBuffer.PositionKind);
    const normals=mesh.getVerticesData(VertexBuffer.NormalKind);
    const uv=[];
    for(let i=0;i<positions.length;i+=3){
      const [x,y,z]=positions.slice(i,i+3);
      const nx=Math.abs(normals[i]),ny=Math.abs(normals[i+1]);
      // Offset each face to align the material pattern about the object's centre.
      if(ny>.5)uv.push((x/repeatW)+.5,(z/repeatH)+.5);
      else if(nx>.5)uv.push((z/repeatW)+.5,(y/repeatH)+.5);
      else uv.push((x/repeatW)+.5,(y/repeatH)+.5);
    }
    mesh.setVerticesData(VertexBuffer.UVKind,uv);
    return mesh;
  }
  return {surface,paint};
}

export const createShopMaterials=scene=>createSurfaceMaterials(scene,'shop');
