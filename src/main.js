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
import { createGame } from './game/game.js';
import { createUI } from './ui/interface.js';
import { loadProgress, saveProgress } from './persistence/save.js';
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
  const sky=new HemisphericLight('sky',new Vector3(0,1,0),scene);sky.intensity=.86;sky.groundColor=Color3.FromHexString('#8f9d99');
  const sun=new DirectionalLight('sun',new Vector3(-1,-2,1),scene);sun.intensity=.32;
  const world=createWorld(scene),player=createPlayer(world);
  const input=createInput(canvas,$('joystick'),$('knob'),$('run'));
  let saveError=false;
  let storage;try{storage=window.localStorage;}catch{storage=null;}
  const game=createGame(loadProgress(storage),p=>{saveError=!saveProgress(storage,p);});
  let yaw=Math.PI,pitch=.67;
  function refresh(){world.setDestination(game.phase==='delivery'?game.order.customer:shopPoint);player.setVehicle(game.progress.vehicle);world.setPremium(game.progress.purchased.includes('sign'));if(saveError)ui.toast('Progress could not be saved on this device.');}
  const ui=createUI(game,refresh,()=>input.reset());
  const shopPoint={x:shop.x,z:shop.z+3.1};
  let context={};
  function act(){
    if(ui.open)return;
    if(game.phase==='delivery' && context.atCustomer){const result=game.deliver();if(result){refresh();ui.deliveryResult(result);}}
    else if(game.phase==='ready' && context.atShop && !player.mounted)ui.shopPanel();
  }
  $('action').onclick=act;$('mount').onclick=()=>{if(!ui.open)player.toggleMount();};
  function frame(dt) {
    const controls=input.sample(dt);
    if(!ui.open){
      yaw+=controls.yaw;pitch=Math.max(.22,Math.min(1.05,pitch+controls.pitch));
      player.update(dt,controls,yaw,game.progress.vehicle,()=>{game.collision();if(game.phase==='delivery')ui.toast('Bump! Pizza condition dropped.');});
      game.tick(dt);
    }
    const p=player.position, target=game.phase==='delivery'?game.order.customer:shopPoint;
    const bearing=Math.atan2(target.x-p.x,target.z-p.z)-yaw;
    context={atShop:distance(p,shopPoint)<3.1,atCustomer:distance(p,game.order.customer)<2.2,nearBike:distance(p,player.bikePosition)<2.5,mounted:player.mounted,bearing};
    if(controls.interact){if(!ui.open && game.phase==='ready'&&!context.atShop && context.nearBike)player.toggleMount();else act();}
    ui.update(context);
    const focus=new Vector3(p.x,1.15,p.z);
    const radius=player.mounted?9.5:8;
    const cameraPos=new Vector3(p.x-Math.sin(yaw)*Math.cos(pitch)*radius,1.65+Math.sin(pitch)*radius,p.z-Math.cos(yaw)*Math.cos(pitch)*radius);
    if(ui.open&&context.atShop) {
      const preparing=ui.mode==='pizza';
      camera.position.set(shop.x+(preparing?2:9),preparing?5:11,shop.z+(preparing?3:12));
      camera.setTarget(new Vector3(shop.x,preparing?1:0,shop.z-1));
    }
    else { camera.position.copyFrom(cameraPos);camera.setTarget(focus); }
  }
  refresh();frame(0); $('loading').hidden=true;
  engine.runRenderLoop(()=>{frame(Math.min(.05,engine.getDeltaTime()/1000));scene.render();});
  window.addEventListener('resize',()=>engine.resize());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)input.reset();});
}
try{start();}catch(error){console.error(error);$('loading').textContent='The 3D game could not start. Try Safari or another WebGL 2 browser.';}
