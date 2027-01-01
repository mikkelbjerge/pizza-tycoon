const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const key = 'pizza-tycoon-camera-settings-v1';
const defaults = { invertHorizontal: false, invertVertical: false };

export function createCameraSettings(storage) {
  let values = { ...defaults };
  try {
    const saved = JSON.parse(storage.getItem(key));
    for (const name of Object.keys(defaults)) {
      if (typeof saved?.[name] === 'boolean') values[name] = saved[name];
    }
  } catch { /* Settings also work without storage. */ }
  return {
    get values() { return values; },
    set(name, value) {
      if (!(name in defaults) || typeof value !== 'boolean') return false;
      values = { ...values, [name]: value };
      try { storage.setItem(key, JSON.stringify(values)); return true; }
      catch { return false; }
    }
  };
}

export const initialCamera = () => ({ yaw: Math.PI, pitch: .67, zoom: 1 });
const firstPersonBlend = zoom => Math.max(0, 1 - zoom / .8);

export function updateCamera(view, controls) {
  const zoom = clamp(view.zoom + controls.zoom, 0, 1.7);
  const blend = firstPersonBlend(zoom);
  return {
    yaw: view.yaw + controls.yaw,
    pitch: clamp(view.pitch + controls.pitch, .22 - .4 * blend, 1.05 + .6 * blend),
    zoom
  };
}

export function cameraPose(position, mounted, view) {
  const { yaw, zoom } = view;
  const blend = firstPersonBlend(zoom);
  const pitch = view.pitch - .67 * blend;
  const eyeHeight = mounted ? 2.24 : 1.62;
  const firstPerson = zoom <= .12;
  const forward = {
    x: Math.sin(yaw) * Math.cos(pitch),
    y: -Math.sin(pitch),
    z: Math.cos(yaw) * Math.cos(pitch)
  };
  if (firstPerson) {
    const eye = { x: position.x, y: eyeHeight, z: position.z };
    return {
      firstPerson, position: eye,
      target: { x: eye.x + forward.x, y: eye.y + forward.y, z: eye.z + forward.z }
    };
  }
  const height = 1.15 + (eyeHeight - 1.15) * blend;
  const radius = (mounted ? 9.5 : 8) * zoom;
  return {
    firstPerson,
    target: { x: position.x, y: height, z: position.z },
    position: { x: position.x - forward.x * radius, y: height - forward.y * radius, z: position.z - forward.z * radius }
  };
}
