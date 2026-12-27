import * as THREE from "three";
import { createInkedBox, createToonMaterial } from "./three/VoxelRigFactory.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeGlowTexture(innerHex, midHex) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildInstancedGrid(cols, rows, startX, startZ, yLevel, paletteHex, seed) {
  const count = cols * rows;
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = createToonMaterial(0xffffff);
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.receiveShadow = true;
  inst.castShadow = false;

  const rng = mulberry32(seed);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let idx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      dummy.position.set(startX + c, yLevel, startZ + r);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      color.setHex(paletteHex[Math.floor(rng() * paletteHex.length)]);
      inst.setColorAt(idx, color);
      idx++;
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  return inst;
}

export function buildVoxelHeart(colorHex = 0xe10600) {
  const heart = new THREE.Group();
  const pixels = [
    [-0.18, 0.22], [0.18, 0.22],
    [-0.30, 0.10], [-0.12, 0.10], [0.12, 0.10], [0.30, 0.10],
    [-0.24, -0.04], [0, 0.0], [0.24, -0.04],
    [-0.12, -0.18], [0.12, -0.18],
    [0, -0.30],
  ];
  for (const [hx, hy] of pixels) {
    const px = createInkedBox([0.16, 0.16, 0.14], colorHex, 1.07);
    px.group.position.set(hx, hy, 0);
    heart.add(px.group);
  }
  return heart;
}

export function buildVoxelRedX() {
  const group = new THREE.Group();
  const bar1 = createInkedBox([2.1, 0.34, 0.24], 0xe10600, 1.05);
  bar1.group.rotation.z = Math.PI / 4;
  const bar2 = createInkedBox([2.1, 0.34, 0.24], 0xe10600, 1.05);
  bar2.group.rotation.z = -Math.PI / 4;
  group.add(bar1.group, bar2.group);
  return group;
}

export function buildZeroRing() {
  const ring = new THREE.Group();
  const barTop = createInkedBox([0.56, 0.14, 0.14], 0xf5c428, 1.06);
  barTop.group.position.set(0, 0.36, 0);
  const barBot = createInkedBox([0.56, 0.14, 0.14], 0xf5c428, 1.06);
  barBot.group.position.set(0, -0.36, 0);
  const barL = createInkedBox([0.14, 0.72, 0.14], 0xf5c428, 1.06);
  barL.group.position.set(-0.24, 0, 0);
  const barR = createInkedBox([0.14, 0.72, 0.14], 0xf5c428, 1.06);
  barR.group.position.set(0.24, 0, 0);
  ring.add(barTop.group, barBot.group, barL.group, barR.group);
  return ring;
}

export function buildWaterBucket() {
  const bucket = new THREE.Group();
  const base = createInkedBox([0.92, 0.16, 0.92], 0x94a3b8, 1.05);
  base.group.position.set(0, 0.08, 0);
  bucket.add(base.group);

  const wallSpecs = [
    [1.06, 0.76, 0.12, 0, 0.48, 0.47],
    [1.06, 0.76, 0.12, 0, 0.48, -0.47],
    [0.12, 0.76, 0.96, -0.47, 0.48, 0],
    [0.12, 0.76, 0.96, 0.47, 0.48, 0],
  ];
  for (const [w, h, d, x, y, z] of wallSpecs) {
    const wall = createInkedBox([w, h, d], 0xcbd5e1, 1.05);
    wall.group.position.set(x, y, z);
    bucket.add(wall.group);
  }

  const water = createInkedBox([0.84, 0.16, 0.84], 0x0ea5e9, 1.02);
  water.material.transparent = true;
  water.material.opacity = 0.86;
  water.group.position.set(0, 0.68, 0);
  bucket.add(water.group);
  return bucket;
}

export function buildDevDeskPC() {
  const group = new THREE.Group();
  const top = createInkedBox([2.8, 0.18, 1.25], 0x64748b, 1.03);
  top.group.position.set(0, 0.76, 0);
  const legL = createInkedBox([0.22, 0.76, 1.05], 0x334155, 1.04);
  legL.group.position.set(-1.18, 0.38, 0);
  const legR = createInkedBox([0.22, 0.76, 1.05], 0x334155, 1.04);
  legR.group.position.set(1.18, 0.38, 0);
  group.add(top.group, legL.group, legR.group);

  // PC tower & sizzling monitor on right half of desk (no readable text)
  const tower = createInkedBox([0.42, 0.76, 0.66], 0x1e293b, 1.05);
  tower.group.position.set(1.06, 1.22, -0.10);
  group.add(tower.group);

  const monitor = new THREE.Group();
  monitor.position.set(0.45, 1.38, 0.05);
  monitor.rotation.y = -0.35;
  const bezel = createInkedBox([0.96, 0.72, 0.14], 0x334155, 1.05);
  const screen = createInkedBox([0.82, 0.56, 0.04], 0x090d16, 1.02);
  screen.group.position.set(0, 0, 0.075);
  const stand = createInkedBox([0.20, 0.32, 0.18], 0x475569, 1.05);
  stand.group.position.set(0, -0.44, -0.02);

  // Non-text syntax-error warning bars & exclamation symbol
  const bar1 = createInkedBox([0.52, 0.08, 0.02], 0xef4444, 1.02);
  bar1.group.position.set(-0.08, 0.14, 0.10);
  const bar2 = createInkedBox([0.38, 0.08, 0.02], 0x38bdf8, 1.02);
  bar2.group.position.set(-0.14, 0.0, 0.10);
  const exTop = createInkedBox([0.10, 0.22, 0.03], 0xef4444, 1.04);
  exTop.group.position.set(0.24, 0.08, 0.105);
  const exDot = createInkedBox([0.10, 0.10, 0.03], 0xef4444, 1.04);
  exDot.group.position.set(0.24, -0.14, 0.105);
  monitor.add(bezel.group, screen.group, stand.group, bar1.group, bar2.group, exTop.group, exDot.group);
  group.add(monitor);

  const smokePuffs = [];
  for (let i = 0; i < 6; i++) {
    const puff = createInkedBox([0.22, 0.22, 0.22], i % 2 === 0 ? 0x94a3b8 : 0x64748b, 1.08);
    group.add(puff.group);
    smokePuffs.push(puff.group);
  }

  return { group, monitor, tower, smokePuffs };
}

export function buildSlotToken(kind) {
  const token = new THREE.Group();
  const backing = createInkedBox([0.92, 0.92, 0.24], 0x1e293b, 1.06);
  token.add(backing.group);

  if (kind === "zombie") {
    const face = createInkedBox([0.56, 0.56, 0.28], 0x65a30d, 1.06);
    const nose = createInkedBox([0.16, 0.24, 0.18], 0x4d7c0f, 1.07);
    nose.group.position.set(0, -0.06, 0.18);
    const brow = createInkedBox([0.44, 0.10, 0.06], 0x1a1a1a, 1.04);
    brow.group.position.set(0, 0.14, 0.16);
    token.add(face.group, nose.group, brow.group);
  } else if (kind === "chicken") {
    const head = createInkedBox([0.50, 0.54, 0.30], 0xffffff, 1.06);
    const beak = createInkedBox([0.32, 0.16, 0.18], 0xf59e0b, 1.07);
    beak.group.position.set(0, -0.02, 0.20);
    const wattle = createInkedBox([0.16, 0.18, 0.14], 0xef4444, 1.07);
    wattle.group.position.set(0, -0.16, 0.18);
    token.add(head.group, beak.group, wattle.group);
  } else if (kind === "diamond") {
    const gem = createInkedBox([0.46, 0.46, 0.30], 0x38bdf8, 1.07);
    gem.group.rotation.z = Math.PI / 4;
    const core = createInkedBox([0.24, 0.24, 0.34], 0xe0f2fe, 1.06);
    core.group.rotation.z = Math.PI / 4;
    token.add(gem.group, core.group);
  } else {
    // Enchanted sword icon
    const blade = createInkedBox([0.16, 0.58, 0.22], 0xa855f7, 1.07);
    blade.group.position.set(0, 0.08, 0.08);
    blade.group.rotation.z = -0.35;
    const guard = createInkedBox([0.34, 0.10, 0.24], 0xf59e0b, 1.07);
    guard.group.position.set(-0.08, -0.14, 0.10);
    guard.group.rotation.z = -0.35;
    token.add(blade.group, guard.group);
  }

  return { token, backingMat: backing.material };
}

export function buildSpyglass() {
  const spy = new THREE.Group();
  const handle = createInkedBox([0.14, 0.14, 0.54], 0xc2410c, 1.07);
  handle.group.position.set(0, 0, 0.24);
  const collar = createInkedBox([0.18, 0.18, 0.14], 0xf59e0b, 1.07);
  collar.group.position.set(0, 0, 0.54);
  const lens = createInkedBox([0.16, 0.16, 0.10], 0x38bdf8, 1.06);
  lens.group.position.set(0, 0, 0.64);
  spy.add(handle.group, collar.group, lens.group);
  return spy;
}

export function buildSkeletonHorseProp() {
  const horse = new THREE.Group();
  for (const [lx, lz] of [[-0.22, 0.34], [0.22, 0.34], [-0.22, -0.34], [0.22, -0.34]]) {
    const leg = createInkedBox([0.14, 0.55, 0.14], 0xe2e8f0, 1.07);
    leg.group.position.set(lx, 0.275, lz);
    horse.add(leg.group);
  }
  const body = createInkedBox([0.56, 0.44, 0.96], 0xcbd5e1, 1.06);
  body.group.position.set(0, 0.72, 0);
  const neck = createInkedBox([0.26, 0.52, 0.28], 0xe2e8f0, 1.06);
  neck.group.position.set(0, 1.06, 0.36);
  neck.group.rotation.x = 0.28;
  const skull = createInkedBox([0.36, 0.32, 0.56], 0xf8fafc, 1.06);
  skull.group.position.set(0, 1.32, 0.56);
  const eyeL = createInkedBox([0.08, 0.08, 0.04], 0x0f172a, 1.02);
  eyeL.group.position.set(-0.14, 1.36, 0.84);
  const eyeR = createInkedBox([0.08, 0.08, 0.04], 0x0f172a, 1.02);
  eyeR.group.position.set(0.14, 1.36, 0.84);
  horse.add(body.group, neck.group, skull.group, eyeL.group, eyeR.group);
  return horse;
}
