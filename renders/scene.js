import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const P = new URLSearchParams(location.search);
const MODE = P.get('mode') || 'hero';
const Wpx = +(P.get('w') || 1600), Hpx = +(P.get('h') || 1200);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(2);
renderer.setSize(Wpx, Hpx);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 1.1;

/* ---------- materials ---------- */
const M = {
  alu: new THREE.MeshPhysicalMaterial({ color: 0xd4d7db, metalness: 1, roughness: 0.26, clearcoat: 0.3, clearcoatRoughness: 0.2 }),
  aluDark: new THREE.MeshStandardMaterial({ color: 0x8d9196, metalness: 1, roughness: 0.4 }),
  anod: new THREE.MeshStandardMaterial({ color: 0x2b2d31, metalness: 0.6, roughness: 0.45 }),
  black: new THREE.MeshStandardMaterial({ color: 0x141518, metalness: 0.2, roughness: 0.55 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xe2e4e6, metalness: 1, roughness: 0.15 }),
  white: new THREE.MeshPhysicalMaterial({ color: 0xf1f1ef, metalness: 0, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xd8e4e6, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.07, envMapIntensity: 2.0, depthWrite: false, side: THREE.DoubleSide }),
  tube: new THREE.MeshPhysicalMaterial({ color: 0xeef4f6, roughness: 0.05, transparent: true, opacity: 0.38, envMapIntensity: 2.0, depthWrite: false }),
  red: new THREE.MeshStandardMaterial({ color: 0xe3301b, roughness: 0.4 }),
  led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x6be38f, emissiveIntensity: 2.5 }),
  liquids: [0x2f7fd8, 0xe9b43a, 0x3fae7a, 0xd94a3d].map(c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 })),
};

const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
const box = (w, h, d, mat, r = 0) => sh(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat));
const cyl = (rt, rb, h, mat, seg = 32) => sh(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat));
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };

/* front label texture */
function labelTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#1a1b1e'; g.fillRect(0, 0, 1024, 128);
  g.fillStyle = '#e8e8e6'; g.font = '800 64px Arial'; g.textBaseline = 'middle';
  g.fillText('LAS', 40, 66);
  g.fillStyle = '#e3301b'; g.fillRect(170, 80, 14, 14);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* stepper motor */
function motor() {
  const g = new THREE.Group();
  g.add(box(0.042, 0.042, 0.04, M.black, 0.003));
  g.add(at(box(0.043, 0.043, 0.006, M.aluDark, 0.002), 0, 0, 0.022));
  g.add(at(box(0.043, 0.043, 0.006, M.aluDark, 0.002), 0, 0, -0.022));
  return g;
}

/* tube with liquid */
function tube(liq, h = 0.085) {
  const g = new THREE.Group();
  g.add(at(cyl(0.0065, 0.0065, h, M.tube, 24), 0, h / 2, 0));
  g.add(at(cyl(0.0056, 0.0056, h * 0.5, liq, 20), 0, h * 0.27, 0));
  g.add(at(cyl(0.0074, 0.0074, 0.012, M.white, 24), 0, h + 0.006, 0));
  return g;
}

/* ---------- one LAS kit ---------- */
function makeKit({ openSide = 0, toolDown = 0.0, holding = true } = {}) {
  const k = new THREE.Group();
  const W = 0.60, D = 0.46, hb = 0.085, H = 0.43, p = 0.028;
  // base plinth
  k.add(at(box(W + 0.012, hb, D + 0.012, M.alu, 0.01), 0, hb / 2, 0));
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.025), new THREE.MeshStandardMaterial({ map: labelTex(), roughness: 0.5 }));
  k.add(at(strip, -W / 2 + 0.13, hb / 2, D / 2 + 0.0065));
  k.add(at(cyl(0.006, 0.006, 0.004, M.led), W / 2 - 0.06, hb / 2, D / 2 + 0.007).rotateX(Math.PI / 2));
  k.add(at(box(W - 0.02, 0.004, D - 0.02, M.anod), 0, hb + 0.002, 0));
  // posts + rails
  const y0 = hb, y1 = hb + H;
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    k.add(at(box(p, H, p, M.alu, 0.003), sx * (W / 2 - p / 2), y0 + H / 2, sz * (D / 2 - p / 2)));
  for (const y of [y0 + p / 2, y1 - p / 2]) {
    for (const sz of [-1, 1]) k.add(at(box(W - 2 * p, p, p, M.alu, 0.003), 0, y, sz * (D / 2 - p / 2)));
    for (const sx of [-1, 1]) k.add(at(box(p, p, D - 2 * p, M.alu, 0.003), sx * (W / 2 - p / 2), y, 0));
  }
  // glass
  const gT = 0.004, gy = y0 + H / 2, gh = H - 2 * p;
  k.add(at(box(W - 2 * p, gh, gT, M.glass), 0, gy, -D / 2 + p / 2));
  k.add(at(box(W - 2 * p, gT, D - 2 * p, M.glass), 0, y1 - p / 2, 0));
  const front = at(box(W - 2 * p, gh, gT, M.glass), 0, gy, D / 2 - p / 2 + 0.006); k.add(front);
  for (const sx of [-1, 1]) {
    if (sx === openSide) {
      // side port: glass above an opening for the robot arm
      const oh = 0.20; const ug = gh - oh;
      k.add(at(box(gT, ug, D - 2 * p, M.glass), sx * (W / 2 - p / 2), y0 + p + oh + ug / 2, 0));
      k.add(at(box(p * 0.7, p * 0.7, D - 2 * p, M.aluDark, 0.003), sx * (W / 2 - p / 2), y0 + p + oh, 0));
    } else k.add(at(box(gT, gh, D - 2 * p, M.glass), sx * (W / 2 - p / 2), gy, 0));
  }
  // bed plate on standoffs
  const by = hb + 0.03;
  k.add(at(box(0.44, 0.01, 0.32, M.alu, 0.003), 0, by, 0.0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(at(cyl(0.007, 0.007, 0.026, M.steel, 16), sx * 0.2, hb + 0.014, sz * 0.14));
  // module 1: tube rack
  const rack = new THREE.Group();
  rack.add(at(box(0.17, 0.035, 0.11, M.white, 0.004), 0, 0.0175, 0));
  let n = 0;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    if (holding && i === 3 && j === 1) continue;
    const t = tube(M.liquids[(i + j * 2) % 4]);
    rack.add(at(t, -0.0675 + i * 0.027, 0.006, -0.0375 + j * 0.025)); n++;
  }
  k.add(at(rack, -0.1, by + 0.005, 0.02));
  // module 2: heater block with vials
  const heat = new THREE.Group();
  heat.add(at(box(0.13, 0.05, 0.11, M.anod, 0.005), 0, 0.025, 0));
  heat.add(at(box(0.13, 0.004, 0.11, M.red), 0, 0.052, 0).translateY(-0.0005));
  heat.add(at(box(0.122, 0.004, 0.102, M.aluDark, 0.001), 0, 0.054, 0));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const v = new THREE.Group();
    v.add(at(cyl(0.011, 0.011, 0.045, M.tube, 28), 0, 0.0225, 0));
    v.add(at(cyl(0.0098, 0.0098, 0.02, M.liquids[1], 24), 0, 0.011, 0));
    v.add(at(cyl(0.0115, 0.0115, 0.01, M.black, 28), 0, 0.05, 0));
    heat.add(at(v, -0.036 + i * 0.036, 0.03, -0.034 + j * 0.034));
  }
  k.add(at(heat, 0.11, by + 0.005, 0.02));
  // gantry
  const yg = y1 - 0.1;
  for (const sx of [-1, 1]) {
    k.add(at(box(0.03, 0.03, D - 2 * p - 0.01, M.black, 0.002), sx * 0.245, yg, 0));
    k.add(at(box(0.016, 0.008, D - 2 * p - 0.02, M.steel), sx * 0.245, yg + 0.019, 0));
    const m = motor(); k.add(at(m, sx * 0.245, yg, -D / 2 + p + 0.03));
  }
  const zc = -0.044;
  k.add(at(box(0.52, 0.036, 0.042, M.alu, 0.004), 0, yg + 0.04, zc));
  k.add(at(box(0.5, 0.008, 0.014, M.steel), 0, yg + 0.04, zc + 0.024));
  const mx = motor(); mx.rotation.y = Math.PI / 2; k.add(at(mx, 0.285, yg + 0.04, zc));
  // carriage + Z axis + tool head
  const cx = -0.0865, cz = 0.0075;
  const car = new THREE.Group();
  car.add(at(box(0.08, 0.075, 0.016, M.aluDark, 0.003), 0, 0, 0.034));
  car.add(at(box(0.03, 0.2, 0.028, M.black, 0.003), 0, -0.07, 0.056));
  car.add(at(box(0.016, 0.19, 0.006, M.steel), 0, -0.07, 0.072));
  const mz = motor(); mz.rotation.x = Math.PI / 2; car.add(at(mz, 0, 0.032, 0.056));
  // tool head (gripper)
  const th = new THREE.Group();
  th.add(at(box(0.056, 0.05, 0.05, M.white, 0.008), 0, 0, 0));
  th.add(at(box(0.058, 0.006, 0.052, M.red, 0.002), 0, -0.022, 0));
  th.add(at(cyl(0.012, 0.012, 0.012, M.anod), 0, -0.031, 0));
  for (const s of [-1, 1]) th.add(at(box(0.007, 0.05, 0.018, M.alu, 0.002), s * 0.0105, -0.062, 0));
  if (holding) { const t = tube(M.liquids[0]); t.position.set(0, -0.135, 0); th.add(t); }
  car.add(at(th, 0, -0.175 - toolDown, 0.056));
  k.add(at(car, cx, yg + 0.04, cz - 0.056));
  // cable carrier
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cx, yg + 0.08, zc - 0.01), new THREE.Vector3(cx + 0.05, yg + 0.12, zc - 0.06),
    new THREE.Vector3(0.12, yg + 0.1, -0.12), new THREE.Vector3(0.23, yg + 0.03, -0.17)]);
  k.add(sh(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.006, 12), M.black)));
  return k;
}

/* ---------- robot arm ---------- */
function makeArm() {
  const a = new THREE.Group();
  a.add(at(cyl(0.085, 0.095, 0.03, M.anod, 48), 0, 0.015, 0));
  const turret = new THREE.Group(); turret.position.y = 0.03; a.add(turret);
  turret.add(at(cyl(0.065, 0.07, 0.12, M.white, 48), 0, 0.06, 0));
  turret.add(at(cyl(0.071, 0.071, 0.01, M.anod, 48), 0, 0.005, 0));
  const shoulder = new THREE.Group(); shoulder.position.set(0, 0.16, 0); turret.add(shoulder);
  shoulder.add(at(cyl(0.058, 0.058, 0.12, M.white, 48), 0, 0, 0).rotateX(Math.PI / 2));
  shoulder.add(at(cyl(0.06, 0.06, 0.012, M.anod, 48), 0, 0, 0.062).rotateX(Math.PI / 2));
  turret.rotation.y = 0;
  shoulder.rotation.z = 0.35;
  const L1 = 0.30;
  const up = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.042, L1, 8, 32), M.white)); up.position.y = L1 / 2; shoulder.add(up);
  const elbow = new THREE.Group(); elbow.position.y = L1; shoulder.add(elbow);
  elbow.add(at(cyl(0.048, 0.048, 0.1, M.white, 48), 0, 0, 0).rotateX(Math.PI / 2));
  elbow.add(at(cyl(0.05, 0.05, 0.01, M.anod, 48), 0, 0, 0.052).rotateX(Math.PI / 2));
  elbow.add(at(cyl(0.0495, 0.0495, 0.006, M.red, 48), 0, 0, 0.043).rotateX(Math.PI / 2));
  elbow.rotation.z = 2.01;
  const L2 = 0.26;
  const fo = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.034, L2, 8, 32), M.white)); fo.position.y = L2 / 2; elbow.add(fo);
  const wrist = new THREE.Group(); wrist.position.y = L2; elbow.add(wrist);
  wrist.add(at(cyl(0.036, 0.036, 0.075, M.white, 40), 0, 0, 0).rotateX(Math.PI / 2));
  wrist.add(at(cyl(0.038, 0.038, 0.008, M.anod, 40), 0, 0, 0.04).rotateX(Math.PI / 2));
  wrist.rotation.z = -0.79;
  wrist.add(at(cyl(0.03, 0.03, 0.05, M.anod, 32), 0, 0.045, 0));
  wrist.add(at(box(0.07, 0.02, 0.03, M.aluDark, 0.004), 0, 0.08, 0));
  for (const s of [-1, 1]) wrist.add(at(box(0.008, 0.05, 0.02, M.alu, 0.002), s * 0.012, 0.11, 0));
  const t = tube(M.liquids[2]); t.rotation.z = Math.PI; t.position.set(0, 0.2, 0); wrist.add(t);
  return a;
}

/* ---------- ground + lights ---------- */
const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: MODE === 'hero' ? 0.14 : 0.2 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(-0.9, 3.6, 1.5); key.castShadow = true;
key.shadow.mapSize.set(4096, 4096); key.shadow.radius = 20; key.shadow.blurSamples = 25; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.01;
Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
scene.add(key);
const fill = new THREE.DirectionalLight(0xffffff, 0.6); fill.position.set(2.5, 1.5, 1.5); scene.add(fill);
const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(0.5, 2, -3); scene.add(rim);

const cam = new THREE.PerspectiveCamera(MODE === 'hero' ? 26 : 24, Wpx / Hpx, 0.05, 30);

if (MODE === 'hero') {
  scene.add(makeKit({ toolDown: -0.035 }));
  cam.position.set(0.95, 0.62, 1.85); cam.lookAt(0, 0.245, 0);
} else {
  // bench
  const kA = makeKit({ openSide: 1, holding: false, toolDown: -0.01 }); kA.position.x = -0.62; scene.add(kA);
  const kB = makeKit({ openSide: -1, holding: false, toolDown: 0.03 }); kB.position.x = 0.62; scene.add(kB);
  const arm = makeArm(); arm.position.set(0, 0, 0.0); arm.rotation.y = 0.0; scene.add(arm);
  cam.position.set(0.45, 1.2, 2.9); cam.lookAt(0, 0.22, 0);
  key.position.set(-1.2, 3.4, 2.6);
}
const comp = new EffectComposer(renderer);
comp.setPixelRatio(2); comp.setSize(Wpx, Hpx);
comp.addPass(new RenderPass(scene, cam));
const ao = new GTAOPass(scene, cam, Wpx * 2, Hpx * 2);
ao.updateGtaoMaterial({ radius: 0.06, distanceExponent: 1, thickness: 1, scale: 1.2, samples: 16 });
ao.blendIntensity = 0.8;

comp.addPass(new OutputPass());
renderer.render(scene, cam); renderer.render(scene, cam);
window.__done = true;
