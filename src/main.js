import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color.js';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight.js';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight.js';
import { createWorld } from './world/world.js';
import { createPlayer, distance } from './player/player.js';
import { createInput } from './player/input.js';
import { createCameraSettings, initialCamera, updateCamera, cameraPose } from './player/camera.js';
import { createGame } from './game/game.js';
import { createUI } from './ui/interface.js';
import { loadProgress, saveProgress } from './persistence/save.js';
import { createFeedback } from './audio/feedback.js';
import { shop } from './config/content.js';
import './ui/style.css';

const $=id=>document.getElementById(id);
function start() {
  const canvas=$('world');
  const engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false, disableWebGL2Support:false});
  if(engine.webGLVersion<2)throw new Error('WebGL 2 is required.');
  engine.setHardwareScalingLevel(Math.max(1,window.devicePixelRatio/1.5));
  const scene=new Scene(engine); scene.clearColor=new Color4(.64,.82,.91,1); scene.collisionsEnabled=true;
  const camera=new FreeCamera('view',new Vector3(0,7,0),scene);camera.minZ=.2;camera.maxZ=180;camera.fov=1.05;camera.inputs.clear();
  const sky=new HemisphericLight('sky',new Vector3(0,1,0),scene);sky.intensity=.93;sky.groundColor=Color3.FromHexString('#8f9d99');
  const sun=new DirectionalLight('sun',new Vector3(-1,-2,1),scene);sun.intensity=.48;
  const world=createWorld(scene),player=createPlayer(world);
  let saveError=false;
  let storage;try{storage=window.localStorage;}catch{storage=null;}
  const game=createGame(loadProgress(storage),p=>{saveError=!saveProgress(storage,p);});
  const settings=createCameraSettings(storage),feedback=createFeedback(storage);
  document.addEventListener('pointerdown',()=>feedback.unlock(),{passive:true});
  document.addEventListener('keydown',()=>feedback.unlock());
  document.addEventListener('click',event=>{if(event.target.closest('button:not(:disabled)'))feedback.play('tap');},true);
  const input=createInput(canvas,$('joystick'),$('knob'),$('run'),()=>settings.values);
  let view=initialCamera();
  function refresh(){world.setDestination(game.phase==='delivery'?game.order.customer:shopPoint);player.setVehicle(game.progress.vehicle);world.setUpgrades(game.progress);if(saveError)ui.toast('Progress could not be saved on this device.');}
  const ui=createUI(game,refresh,()=>input.reset(),settings,feedback);
  const shopPoint={x:shop.x,z:shop.z+3.1};
  let context={}, time=0;
  function act(){
    if(ui.open)return;
    if(game.phase==='delivery' && context.atCustomer){const result=game.deliver();if(result){feedback.play('reward');refresh();ui.deliveryResult(result);}}
    else if(game.phase==='ready' && context.atShop && !player.mounted)ui.shopPanel();
  }
  $('options').onclick=()=>{if(!ui.open)ui.optionsPanel();};
  $('action').onclick=act;$('mount').onclick=()=>{if(!ui.open)player.toggleMount();};
  function frame(dt) {
    const controls=input.sample(dt);
    if(!ui.open){
      view=updateCamera(view,controls);
      player.update(dt,controls,view.yaw,game.progress.vehicle,()=>{game.collision();feedback.play('bump');if(game.phase==='delivery')ui.toast('Bump! Pizza condition dropped.');});
      game.tick(dt);
    }
    time+=dt;world.animate(time);
    const p=player.position, target=game.phase==='delivery'?game.order.customer:shopPoint;
    const bearing=Math.atan2(target.x-p.x,target.z-p.z)-view.yaw;
    context={atShop:distance(p,shopPoint)<3.1,atCustomer:!!game.order&&distance(p,game.order.customer)<2.2,nearBike:distance(p,player.bikePosition)<2.5,mounted:player.mounted,bearing};
    if(controls.interact){if(!ui.open && game.phase==='ready'&&!context.atShop && context.nearBike)player.toggleMount();else act();}
    ui.update(context);
    if(ui.open && context.atShop && (ui.mode==='shop' || ui.mode==='pizza')) {
      player.setFirstPerson(false);
      const preparing=ui.mode==='pizza';
      camera.position.set(shop.x+(preparing?2:9),preparing?5:11,shop.z+(preparing?3:12));
      camera.setTarget(new Vector3(shop.x,preparing?1:0,shop.z-1));
    } else {
      const pose=cameraPose(p,player.mounted,view);
      player.setFirstPerson(pose.firstPerson);
      camera.position.set(pose.position.x,pose.position.y,pose.position.z);
      camera.setTarget(new Vector3(pose.target.x,pose.target.y,pose.target.z));
    }
  }
  refresh();frame(0); $('loading').hidden=true;
  engine.runRenderLoop(()=>{frame(Math.min(.05,engine.getDeltaTime()/1000));scene.render();});
  window.addEventListener('resize',()=>engine.resize());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)input.reset();});
}
try{start();}catch(error){console.error(error);$('loading').textContent='The 3D game could not start. Try Safari or another WebGL 2 browser.';}

// Only production builds have a complete, versioned offline cache.
if(import.meta.env.PROD && 'serviceWorker' in navigator){
  window.addEventListener('load',()=>{
    navigator.serviceWorker.register(new URL('./sw.js',document.baseURI)).then(async()=>{
      await navigator.serviceWorker.ready;
      document.documentElement.dataset.offlineReady='true';
    }).catch(error=>console.warn('Offline setup unavailable',error));
  });
}
