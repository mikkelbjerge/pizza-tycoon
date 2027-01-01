export function createInput(canvas, joystick, knob, runButton, settings = () => ({})) {
  const keys = new Set();
  const cameraPointers = new Map();
  let pointer = null, x = 0, y = 0, yaw = 0, pitch = 0, zoom = 0, running = false, interact = false;
  function reset() {
    pointer = null; cameraPointers.clear(); x = y = yaw = pitch = zoom = 0;
    keys.clear(); interact = false; knob.style.transform = '';
  }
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

  const pointerPosition = e => ({ x: e.clientX, y: e.clientY, type: e.pointerType });
  function pinchDistance() {
    const [a,b] = cameraPointers.values();
    return Math.max(12, Math.hypot(a.x-b.x, a.y-b.y));
  }
  canvas.addEventListener('pointerdown', e => {
    if (cameraPointers.size >= 2 || (cameraPointers.size && (e.pointerType !== 'touch' || [...cameraPointers.values()][0].type !== 'touch'))) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cameraPointers.set(e.pointerId, pointerPosition(e));
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const previous = cameraPointers.get(e.pointerId);
    if (!previous) return;
    if (cameraPointers.size === 2) {
      const before = pinchDistance();
      cameraPointers.set(e.pointerId, pointerPosition(e));
      zoom += Math.log(before / pinchDistance()) * 1.1;
    } else {
      const horizontal = e.clientX - previous.x;
      yaw += (previous.type === 'touch' ? -horizontal : horizontal) * .006;
      pitch += (e.clientY - previous.y) * .003;
      cameraPointers.set(e.pointerId, pointerPosition(e));
    }
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    canvas.addEventListener(event, e => cameraPointers.delete(e.pointerId));
  }
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1;
    zoom += e.deltaY * scale * .0018;
  }, { passive: false });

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
    const { invertHorizontal, invertVertical } = settings();
    const result={
      x:dx/norm,y:dy/norm,
      yaw:(yaw+(k('r')-k('q'))*dt*1.6)*(invertHorizontal ? -1 : 1),
      pitch:pitch*(invertVertical ? -1 : 1),
      zoom,run:running||keys.has('shift'),interact
    };
    yaw=pitch=zoom=0;interact=false;return result;
  } };
}
