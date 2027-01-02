export function createInput(canvas, joystick, knob, runButton, settings = () => ({})) {
  const keys = new Set();
  const cameraPointers = new Map();
  let pointer = null, pointerType = null, touchId = null;
  let x = 0, y = 0, yaw = 0, pitch = 0, zoom = 0, running = false, interact = false;
  function releaseJoystick() {
    const id = pointer;
    pointer = pointerType = touchId = null;
    x = y = 0; knob.style.transform = '';
    if (id !== null && joystick.hasPointerCapture(id)) joystick.releasePointerCapture(id);
  }
  function reset() {
    releaseJoystick(); cameraPointers.clear(); yaw = pitch = zoom = 0;
    keys.clear(); interact = false;
  }
  function nearScreenEdge(e) {
    // Stop before iOS can take over a touch at a system-gesture edge.
    const margin = pointerType === 'touch' ? 8 : 0;
    return e.clientX <= margin || e.clientY <= margin ||
      e.clientX >= window.innerWidth-margin || e.clientY >= window.innerHeight-margin;
  }
  function joystickMove(e) {
    if (nearScreenEdge(e)) { releaseJoystick(); return; }
    const r=joystick.getBoundingClientRect(), radius=r.width*.36;
    const dx=(e.clientX-r.left-r.width/2)/radius, dy=(e.clientY-r.top-r.height/2)/radius;
    const norm=Math.max(1,Math.hypot(dx,dy));
    x=dx/norm; y=-dy/norm;
    knob.style.transform='translate('+x*radius+'px,'+(-y*radius)+'px)';
  }
  joystick.addEventListener('pointerdown', e=>{
    if(pointer!==null || (e.pointerType==='mouse' && e.button!==0))return;
    pointer=e.pointerId; pointerType=e.pointerType;
    // Global listeners still work if Safari has already lost pointer capture.
    try { joystick.setPointerCapture(pointer); } catch { /* capture unavailable */ }
    joystickMove(e);
  });
  window.addEventListener('pointermove', e=>{ if(e.pointerId===pointer)joystickMove(e); }, true);
  const endPointer = e=>{ if(e.pointerId===pointer)releaseJoystick(); };
  for(const event of ['pointerup','pointercancel']) window.addEventListener(event,endPointer,true);
  joystick.addEventListener('lostpointercapture',endPointer);
  window.addEventListener('pointerout',e=>{ if(e.relatedTarget===null)endPointer(e); },true);
  window.addEventListener('resize',releaseJoystick);

  // Safari can terminate a touch without delivering its matching pointer event.
  // Track only the finger that began on this joystick, not camera touches.
  joystick.addEventListener('touchstart',e=>{ if(touchId===null)touchId=e.changedTouches[0]?.identifier??null; },{passive:true});
  window.addEventListener('touchmove',e=>{
    if(pointerType!=='touch' || touchId===null)return;
    const touch=Array.from(e.changedTouches).find(t=>t.identifier===touchId);
    if(touch && nearScreenEdge(touch))releaseJoystick();
  },{capture:true,passive:true});
  for(const event of ['touchend','touchcancel']) window.addEventListener(event,e=>{
    if(touchId!==null && Array.from(e.changedTouches).some(t=>t.identifier===touchId)){
      if(pointerType==='touch')releaseJoystick();else touchId=null;
    }
  },{capture:true,passive:true});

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
  runButton.addEventListener('click',()=>{running=!running;runButton.classList.toggle('selected',running);runButton.textContent=running?'Walk':'Run';runButton.setAttribute('aria-pressed',String(running));});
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
