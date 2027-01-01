import { afterEach, describe, expect, it, vi } from 'vitest';
import { createInput } from '../src/player/input.js';
import { createCameraSettings, initialCamera, updateCamera, cameraPose } from '../src/player/camera.js';

class Target {
  callbacks = {};
  style = {};
  classList = { toggle() {} };
  clientHeight = 600;
  addEventListener(name, fn) { this.callbacks[name] = fn; }
  setPointerCapture() {}
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
  emit(name, event) { this.callbacks[name]?.(event); }
}

function setup() {
  const canvas = new Target(), joystick = new Target(), window = new Target();
  vi.stubGlobal('window', window);
  vi.stubGlobal('HTMLButtonElement', class {});
  const storage = { value: null, getItem() { return this.value; }, setItem(k,v) { this.value=v; } };
  const settings = createCameraSettings(storage);
  const input = createInput(canvas, joystick, new Target(), new Target(), () => settings.values);
  const event = (name, id, x, y, type = 'touch') => canvas.emit(name, {
    pointerId:id, clientX:x, clientY:y, pointerType:type, button:0
  });
  return { canvas, joystick, window, storage, settings, input, event };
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
