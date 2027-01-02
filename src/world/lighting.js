import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator.js';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent.js';
import { Scene } from '@babylonjs/core/scene.js';

// A single warm sun plus cool sky fill, fixed throughout a gameplay day.
// A world-sized orthographic map avoids flicker as the camera moves or zooms.
export function createLighting(scene,world) {
  const skyColor=Color3.FromHexString('#b9deec');
  scene.clearColor=new Color4(skyColor.r,skyColor.g,skyColor.b,1);
  scene.fogMode=Scene.FOGMODE_LINEAR;
  scene.fogColor=skyColor;scene.fogStart=55;scene.fogEnd=125;
  const sky=new HemisphericLight('sky',new Vector3(0,1,0),scene);
  sky.diffuse=Color3.FromHexString('#e8f4ff');
  sky.groundColor=Color3.FromHexString('#b0bcb2');sky.intensity=.78;
  const direction=new Vector3(-1,-1.7,1).normalize();
  const sun=new DirectionalLight('sun',direction,scene);
  sun.diffuse=Color3.FromHexString('#fff0d6');sun.intensity=.72;
  sun.position=direction.scale(-80);
  sun.shadowFrustumSize=138;sun.shadowMinZ=1;sun.shadowMaxZ=166;
  sun.autoUpdateExtends=false;

  // One 1024px map and simple PCF filtering: no extra light passes, cascades,
  // post-processing or shadow-casting grass/roads. Small objects share batches.
  const shadows=new ShadowGenerator(1024,sun);
  shadows.usePercentageCloserFiltering=true;
  shadows.filteringQuality=ShadowGenerator.QUALITY_MEDIUM;
  shadows.bias=.0006;shadows.normalBias=.035;shadows.darkness=.18;
  shadows.frustumEdgeFalloff=.05;
  for(const mesh of world.shadowCasters)shadows.addShadowCaster(mesh,false);
  // Only actual body/vehicle parts cast; inactive vehicle variants are skipped by
  // the engine. The invisible physics collider and destination never cast shadows.
  const characterParts=/^(shirt|head|cap|thigh|lower leg|shoe|sleeve|arm|hand|apron|frame|wheel|seat|pizza box|scooter deck|scooter front|scooter seat|car body|car roof|car cabin)$/;
  for(const node of ['avatar','vehicle']){
    const root=scene.getTransformNodeByName(node);
    for(const mesh of root?.getChildMeshes()??[])if(characterParts.test(mesh.name)||mesh.metadata?.partNames?.some(name=>characterParts.test(name)))shadows.addShadowCaster(mesh,false);
  }
  for(const mesh of scene.meshes){
    const marker=mesh.parent===world.marker;
    if(marker){mesh.material.fogEnabled=false;continue;}
    if(mesh.isVisible)mesh.receiveShadows=true;
  }
  return {sky,sun,shadows};
}
