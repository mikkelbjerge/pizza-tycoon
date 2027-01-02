import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInput } from '../src/player/input.js';
import { createCameraSettings, initialCamera, updateCamera, cameraPose } from '../src/player/camera.js';

class Target {
  callbacks = {};
  style = {};
  classList = { toggle() {} };
  clientHeight = 600;
  innerWidth = 800;
  innerHeight = 400;
  captured = new Set();
  addEventListener(name, fn) { this.callbacks[name] = fn; }
  setPointerCapture(id) { this.captured.add(id); }
  hasPointerCapture(id) { return this.captured.has(id); }
  releasePointerCapture(id) { this.captured.delete(id); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
  emit(name, event) { this.callbacks[name]?.(event); }
}

function setup() {
  const canvas = new Target(), joystick = new Target(), window = new Target();
  vi.stubGlobal('window', window);
  vi.stubGlobal('HTMLButtonElement', class {});
  const storage = { value: null, getItem() { return this.value; }, setItem(k,v) { this.value=v; } };
  const settings = createCameraSettings(storage);
  const knob = new Target();
  const input = createInput(canvas, joystick, knob, new Target(), () => settings.values);
  const event = (name, id, x, y, type = 'touch') => canvas.emit(name, {
    pointerId:id, clientX:x, clientY:y, pointerType:type, button:0
  });
  return { canvas, joystick, knob, window, storage, settings, input, event };
}

afterEach(() => vi.unstubAllGlobals());

describe('camera controls', () => {
  it('inverts horizontal and vertical rotation independently, not movement', () => {
    const { input, settings, event, window } = setup();
    event('pointerdown',1,20,20,'mouse');event('pointermove',1,40,40,'mouse');
    expect(input.sample(.1)).toMatchObject({yaw:.12,pitch:.06});
    settings.set('invertHorizontal',true);
    event('pointermove',1,60,60,'mouse');
    expect(input.sample(.1)).toMatchObject({yaw:-.12,pitch:.06});
    settings.set('invertVertical',true);
    event('pointermove',1,80,80,'mouse');
    window.emit('keydown',{key:'w'});
    expect(input.sample(.1)).toMatchObject({yaw:-.12,pitch:-.06,y:1});
    window.emit('keydown',{key:'r'});
    expect(input.sample(.1).yaw).toBeCloseTo(-.16);
  });

  it('spreading pinches zooms in, closing zooms out and releases cleanly', () => {
    const { input, event } = setup();
    event('pointerdown',1,50,100);
    event('pointerdown',2,100,100);
    event('pointermove',2,150,100);
    const spread = input.sample(.1);
    expect(spread.zoom).toBeLessThan(0);
    expect(spread.yaw).toBe(0);
    event('pointermove',2,100,100);
    expect(input.sample(.1).zoom).toBeCloseTo(-spread.zoom);
    event('pointerup',2,100,100);
    event('pointermove',1,60,100);
    const drag = input.sample(.1);
    expect(drag.yaw).toBeCloseTo(-.06);
    expect(drag.zoom).toBe(0);
    input.reset();
    event('pointermove',1,100,100);
    expect(input.sample(.1).yaw).toBe(0);
  });

  it('wheel zoom is directional and prevents scrolling', () => {
    const { input, canvas } = setup();
    const preventDefault = vi.fn();
    canvas.emit('wheel',{deltaY:-100,deltaMode:0,preventDefault});
    expect(input.sample(.1).zoom).toBeCloseTo(-.18);
    canvas.emit('wheel',{deltaY:3,deltaMode:1,preventDefault});
    expect(input.sample(.1).zoom).toBeCloseTo(.0864);
    expect(preventDefault).toHaveBeenCalledTimes(2);
  });

  it('persists options and tolerates invalid or unavailable storage', () => {
    const { settings, storage } = setup();
    expect(settings.set('invertHorizontal',true)).toBe(true);
    expect(createCameraSettings(storage).values).toEqual({invertHorizontal:true,invertVertical:false});
    storage.value='invalid';
    expect(createCameraSettings(storage).values).toEqual({invertHorizontal:false,invertVertical:false});
    const blocked=createCameraSettings(null);
    expect(blocked.set('invertVertical',true)).toBe(false);
    expect(blocked.values.invertVertical).toBe(true);
  });

  it('zooms to eye-level first person walking and mounted, and out again', () => {
    const p={ x:4,y:.8,z:7 };
    const close = updateCamera(initialCamera(),{zoom:-10,yaw:0,pitch:0});
    expect(close.zoom).toBe(0);
    const walking = cameraPose(p,false,close);
    expect(walking.firstPerson).toBe(true);
    expect(walking.position).toEqual({x:4,y:1.62,z:7});
    expect(walking.target.y).toBeCloseTo(walking.position.y);
    expect(walking.target.z).toBeLessThan(walking.position.z);
    const mounted = cameraPose(p,true,close);
    expect(mounted.position.y).toBe(2.24);
    const far=updateCamera(close,{zoom:10,yaw:0,pitch:0});
    expect(far.zoom).toBe(1.7);
    expect(cameraPose(p,false,far).firstPerson).toBe(false);
    const lookUp=updateCamera(close,{zoom:0,yaw:0,pitch:-10});
    const pose=cameraPose(p,false,lookUp);
    expect(pose.target.y).toBeGreaterThan(pose.position.y);
  });
});


describe('joystick controls', () => {
  const pointer = (id, x, y, type='touch') => ({pointerId:id, clientX:x, clientY:y, pointerType:type, button:0});
  const touch = (id,x,y) => ({identifier:id,clientX:x,clientY:y});
  function start(joystick,id=1) {
    joystick.emit('pointerdown',pointer(id,80,50));
    joystick.emit('touchstart',{changedTouches:[touch(id+100,80,50)]});
  }
  function stopped(input,joystick,knob,id=1) {
    expect(input.sample(.1)).toMatchObject({x:0,y:0});
    expect(knob.style.transform).toBe('');
    expect(joystick.hasPointerCapture(id)).toBe(false);
  }

  it.each([[5,100],[795,100],[100,5],[100,395],[-20,100],[100,450]])('releases at screen edge (%s,%s) and accepts a new touch', (x,y) => {
    const {input,joystick,window,knob}=setup();
    start(joystick);
    // Leaving the joystick itself does not stop movement.
    window.emit('pointermove',pointer(1,150,50));
    expect(input.sample(.1).x).toBe(1);
    window.emit('pointermove',pointer(1,x,y));
    stopped(input,joystick,knob);
    window.emit('pointermove',pointer(1,80,50));
    stopped(input,joystick,knob);
    start(joystick,2);
    expect(input.sample(.1).x).toBeGreaterThan(0);
  });

  it.each(['pointerup','pointercancel','pointerout','lostpointercapture','blur','resize'])('releases on %s without needing a joystick-local pointerup', name => {
    const {input,joystick,window,knob}=setup();
    start(joystick);
    const target=name==='lostpointercapture'?joystick:window;
    target.emit(name,{...pointer(1,80,50),relatedTarget:null});
    stopped(input,joystick,knob);
  });

  it.each(['touchend','touchcancel','touchmove'])('handles Safari %s fallback without stopping on another finger', name => {
    const {input,joystick,window,knob,event}=setup();
    start(joystick);
    event('pointerdown',2,300,120);
    window.emit(name,{changedTouches:[touch(102,2,100)]});
    window.emit('pointerup',pointer(2,300,120));
    expect(input.sample(.1).x).toBeGreaterThan(0);
    window.emit(name,{changedTouches:[touch(101,2,100)]});
    stopped(input,joystick,knob);
  });

  it('handles a mouse drag with no pointer capture and releases outside the joystick', () => {
    const {input,joystick,window,knob}=setup();
    joystick.setPointerCapture=()=>{throw new Error('capture lost');};
    joystick.emit('pointerdown',pointer(1,80,50,'mouse'));
    window.emit('pointermove',pointer(1,150,50,'mouse'));
    expect(input.sample(.1).x).toBe(1);
    window.emit('pointerup',pointer(1,150,50,'mouse'));
    stopped(input,joystick,knob);
  });
});
