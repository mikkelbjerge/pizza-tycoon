export function createInput(canvas, joystick, knob, runButton) {
  const keys = new Set();
  let pointer = null, cameraPointer = null, x = 0, y = 0, yaw = 0, pitch = 0, running = false, lastX=0,lastY=0;
  let interact = false;
  function reset() { pointer = cameraPointer = null; x = y = yaw = pitch = 0; keys.clear(); interact=false; knob.style.transform = ''; }
  function joystickMove(e) {
    const r=joystick.getBoundingClientRect(), radius=r.width*.36;
    const dx=(e.clientX-r.left-r.width/2)/radius, dy=(e.clientY-r.top-r.height/2)/radius;
    const norm=Math.max(1,Math.hypot(dx,dy));
    x=dx/norm; y=-dy/norm;
    knob.style.transform='translate('+x*radius+'px,'+(-y*radius)+'px)';
  }
  joystick.addEventListener('pointerdown', e=>{ if(pointer!==null)return; pointer=e.pointerId; joystick.setPointerCapture(pointer);joystickMove(e); });
  joystick.addEventListener('pointermove', e=>{ if(e.pointerId===pointer)joystickMove(e); });
  for(const event of ['pointerup','pointercancel','lostpointercapture']) joystick.addEventListener(event,e=>{if(e.pointerId===pointer){pointer=null;x=y=0;knob.style.transform='';}});
  canvas.addEventListener('pointerdown',e=>{ if(cameraPointer!==null)return; cameraPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(cameraPointer); });
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===cameraPointer){const horizontal=e.clientX-lastX;yaw+=(e.pointerType==='touch'?-horizontal:horizontal)*.006;pitch+=(e.clientY-lastY)*.003;lastX=e.clientX;lastY=e.clientY;}});
  for(const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,e=>{if(e.pointerId===cameraPointer)cameraPointer=null;});
  window.addEventListener('keydown', e=>{
    if(e.target instanceof HTMLButtonElement && ['Enter',' '].includes(e.key))return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
    keys.add(e.key.toLowerCase()); if(e.key.toLowerCase()==='e' && !e.repeat)interact=true;
  });
  window.addEventListener('keyup', e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',reset);
  runButton.addEventListener('click',()=>{running=!running;runButton.classList.toggle('selected',running);runButton.textContent=running?'Walk':'Run';});
  return { reset, sample(dt) {
    const k=(...names)=>names.some(n=>keys.has(n))?1:0;
    const dx=x+k('d','arrowright')-k('a','arrowleft'), dy=y+k('w','arrowup')-k('s','arrowdown');
    const norm=Math.max(1,Math.hypot(dx,dy));
    const result={ x:dx/norm,y:dy/norm,yaw:yaw+(k('r')-k('q'))*dt*1.6,pitch,run:running||keys.has('shift'),interact };
    yaw=pitch=0;interact=false;return result;
  } };
}
