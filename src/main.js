import { Engine } from '@babylonjs/core/Engines/engine.js';
import { Scene } from '@babylonjs/core/scene.js';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera.js';
import { Vector3 } from '@babylonjs/core/Maths/math.vector.js';
import { createLivingNeighbourhood } from './world/living-neighbourhood.js';
import { createLighting } from './world/lighting.js';
import { createWorld } from './world/world.js';
import { createPlayer, distance } from './player/player.js';
import { createInput } from './player/input.js';
import { createCameraSettings, initialCamera, updateCamera, cameraPose } from './player/camera.js';
import { createGame } from './game/game.js';
import { createUI } from './ui/interface.js';
import { loadProgress, saveProgress } from './persistence/save.js';
import { initialTestProgress } from './progression/progress.js';
import { createFeedback } from './audio/feedback.js';
import { shop, rules } from './config/content.js';
import './ui/style.css';

const $=id=>document.getElementById(id);
function start() {
  const canvas=$('world');
  const engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:false, disableWebGL2Support:false});
  if(engine.webGLVersion<2)throw new Error('WebGL 2 is required.');
  engine.setHardwareScalingLevel(Math.max(1,window.devicePixelRatio/1.5));
  const scene=new Scene(engine); scene.collisionsEnabled=true;
  const camera=new FreeCamera('view',new Vector3(0,7,0),scene);camera.minZ=.2;camera.maxZ=180;camera.fov=1.05;camera.inputs.clear();
  const world=createWorld(scene),player=createPlayer(world),life=createLivingNeighbourhood(world);
  createLighting(scene,world);
  let saveError=false;
  let storage;try{storage=window.localStorage;}catch{storage=null;}
  const testMode=new URLSearchParams(window.location.search).get('test')==='1';
  const testing={
    active:testMode,
    switchMode(){
      const url=new URL(window.location.href);
      if(testMode)url.searchParams.delete('test');else url.searchParams.set('test','1');
      window.location.replace(url.href);
    },
    reset(){
      if(!testMode||!saveProgress(storage,initialTestProgress(),true))return false;
      window.location.reload();return true;
    }
  };
  const game=createGame(loadProgress(storage,testMode),p=>{saveError=!saveProgress(storage,p,testMode);});
  const settings=createCameraSettings(storage),feedback=createFeedback(storage);
  document.addEventListener('pointerdown',()=>feedback.unlock(),{passive:true});
  document.addEventListener('keydown',()=>feedback.unlock());
  document.addEventListener('click',event=>{if(event.target.closest('button:not(:disabled)'))feedback.play('tap');},true);
  const input=createInput(canvas,$('joystick'),$('knob'),$('run'),()=>settings.values);
  let view=initialCamera();
  function targetPoint(){return game.droppedPizza||(game.phase==='delivery'?game.order.customer:shopPoint);}
  function syncDestination(){world.setDestination(targetPoint());}
  function refresh(){syncDestination();player.setVehicle(game.progress.vehicle);world.setUpgrades(game.progress);if(saveError)ui.toast('Progress could not be saved on this device.');}
  const ui=createUI(game,refresh,()=>input.reset(),settings,feedback,testing);
  const shopPoint={x:shop.x,z:shop.z+3.1};
  let context={}, time=0, nextAmbient=7;
  function act(){
    if(ui.open)return;
    if(game.phase==='delivery' && context.atCustomer){const result=game.deliver();if(result){life.thankCustomer();feedback.play('reward');refresh();ui.deliveryResult(result);}}
    else if(game.phase==='dropped'&&game.pickupPizza(player.position,player.mounted)){syncDestination();feedback.play('pickup');ui.toast('Pizza picked up! Keep delivering.');}
    else if(game.phase==='replacing'&&context.atShop&&!player.mounted)ui.pizzaPanel();
    else if(game.phase==='ready' && context.atShop && !player.mounted)ui.shopPanel();
  }
  $('options').onclick=()=>{if(!ui.open)ui.optionsPanel();};
  $('action').onclick=act;$('mount').onclick=()=>{if(!ui.open)player.toggleMount();};
  function frame(dt) {
    const controls=input.sample(dt);
    if(life.update(dt,player.position,game.order?.customer,game.phase,game.droppedPizza)&&game.pizzaEaten()){
      syncDestination();feedback.play('dog');ui.toast('DOG ATE THE PIZZA!');
    }
    if(!ui.open){
      view=updateCamera(view,controls);
      const before=player.position.clone();
      player.update(dt,controls,view.yaw,game.progress.vehicle,()=>{game.collision();feedback.play('bump');if(game.phase==='delivery')ui.toast('Bump! Pizza condition dropped.');});
      const contact=life.contact(before,player.position,player.mounted,game.progress.vehicle);
      if(contact){
        player.stop();input.reset();feedback.play('bump');
        if(game.dropPizza(before,!!contact.pet)){
          syncDestination();
          if(contact.pet){life.dogEncounter(contact,game.droppedPizza);feedback.play('dog');ui.toast('Oh no! The dog found your pizza!');}
          else ui.toast('Pizza dropped! Pick it up. Speed bonus lost.');
        }
      }
      game.tick(dt);
      if(time>=nextAmbient){
        nextAmbient=time+12+Math.sin(time)*3;
        const dogNearby=life.residents.some(r=>r.pet&&distance(r.p,player.position)<11);
        feedback.play(dogNearby?'distantDog':'bird');
      }
    }
    time+=dt;world.animate(time);
    const p=player.position, target=targetPoint();
    const bearing=Math.atan2(target.x-p.x,target.z-p.z)-view.yaw;
    context={atPizza:!!game.droppedPizza&&distance(p,game.droppedPizza)<=rules.pickupRadius,atShop:distance(p,shopPoint)<3.1,atCustomer:!!game.order&&distance(p,game.order.customer)<2.2,nearBike:distance(p,player.bikePosition)<2.5,mounted:player.mounted,bearing};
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
