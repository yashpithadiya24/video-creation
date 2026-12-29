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
  grad.addColorStop(0.42, midHex);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildInstancedGrid(cols, rows, startX, startZ, yLevel, paletteHex, seed, blockSize = 1) {
  const count = cols * rows;
  const geo = new THREE.BoxGeometry(blockSize, 1, blockSize);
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
      dummy.position.set(startX + c * blockSize, yLevel, startZ + r * blockSize);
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

export function buildVoxelHeart(colorHex = 0xe10600, scale = 1) {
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
  // Crisp white pixel gleam on upper-left lobe
  const glint = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  glint.position.set(-0.22, 0.16, 0.08);
  heart.add(glint);
  heart.scale.setScalar(scale);
  return heart;
}

export function buildVoxelSun() {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 3.4, 0.4),
    new THREE.MeshBasicMaterial({ color: 0xfff3a1 })
  );
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(3.9, 3.9, 0.2),
    new THREE.MeshBasicMaterial({ color: 0xf5c428 })
  );
  rim.position.z = -0.18;
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,244,160,0.85)", "rgba(245,196,40,0.34)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  halo.scale.set(11, 11, 1);
  halo.position.z = 0.25;
  group.add(rim, core, halo);
  return group;
}

export function buildVoxelCloud(scale = 1) {
  const group = new THREE.Group();
  const mat = new THREE.MeshToonMaterial({ color: 0xf8fafc, emissive: 0xdbeafe, emissiveIntensity: 0.2 });
  const parts = [
    [3.2, 0.65, 1.4, 0, 0, 0],
    [1.8, 0.55, 1.1, -0.4, 0.45, 0],
    [1.2, 0.45, 1.0, 0.85, 0.35, 0.05],
  ];
  for (const [w, h, d, x, y, z] of parts) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    group.add(m);
  }
  group.scale.setScalar(scale);
  return group;
}

export function buildVillageHouse(scale = 1) {
  const house = new THREE.Group();
  // Cobblestone foundation
  const base = createInkedBox([2.4, 0.45, 2.2], 0x7c858e, 1.03);
  base.group.position.set(0, 0.225, 0);
  // Oak plank walls
  const walls = createInkedBox([2.3, 1.55, 2.1], 0x8c6239, 1.03);
  walls.group.position.set(0, 1.22, 0);
  // Corner timber beams
  for (const [bx, bz] of [[-1.12, 1.02], [1.12, 1.02], [-1.12, -1.02], [1.12, -1.02]]) {
    const beam = createInkedBox([0.24, 1.7, 0.24], 0x5c3c20, 1.04);
    beam.group.position.set(bx, 1.25, bz);
    house.add(beam.group);
  }
  // Stepped wooden roof
  const roof1 = createInkedBox([2.8, 0.32, 2.6], 0x5c3c20, 1.03);
  roof1.group.position.set(0, 2.12, 0);
  const roof2 = createInkedBox([2.0, 0.32, 2.1], 0x6f4828, 1.03);
  roof2.group.position.set(0, 2.44, 0);
  const roof3 = createInkedBox([1.1, 0.28, 1.6], 0x7c5330, 1.03);
  roof3.group.position.set(0, 2.74, 0);
  // Simple icon door & warm glass pane (zero text)
  const door = createInkedBox([0.52, 0.96, 0.1], 0x4b2f19, 1.05);
  door.group.position.set(-0.35, 0.72, 1.06);
  const win = createInkedBox([0.46, 0.46, 0.08], 0x93c5fd, 1.04);
  win.group.position.set(0.55, 1.32, 1.06);
  house.add(base.group, walls.group, roof1.group, roof2.group, roof3.group, door.group, win.group);
  house.scale.setScalar(scale);
  return house;
}

export function buildVoxelTree(scale = 1) {
  const tree = new THREE.Group();
  const trunk = createInkedBox([0.55, 2.0, 0.55], 0x6b4423, 1.04);
  trunk.group.position.set(0, 1.0, 0);
  const leaf1 = createInkedBox([2.0, 1.0, 2.0], 0x2f8527, 1.03);
  leaf1.group.position.set(0, 2.35, 0);
  const leaf2 = createInkedBox([1.3, 0.7, 1.3], 0x3ea634, 1.03);
  leaf2.group.position.set(0, 3.15, 0);
  tree.add(trunk.group, leaf1.group, leaf2.group);
  tree.scale.setScalar(scale);
  return tree;
}

export function buildStickProp() {
  const g = new THREE.Group();
  const shaft = createInkedBox([0.11, 1.45, 0.11], 0xa16207, 1.08);
  shaft.group.position.set(0, 0.65, 0);
  g.add(shaft.group);
  return g;
}

export function buildIconBannedCage() {
  // Translucent floating containment cage + bold icon-only red X stamp (zero readable prop text)
  const root = new THREE.Group();
  const barMat = new THREE.MeshBasicMaterial({
    color: 0xe10600,
    transparent: true,
    opacity: 0.78,
  });
  const glassMat = new THREE.MeshBasicMaterial({
    color: 0xff2b2b,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const w = 4.2;
  const h = 8.1;
  const d = 3.2;

  // 4 corner pillars
  for (const [cx, cz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.18), barMat);
    col.position.set(cx, h / 2, cz);
    root.add(col);
  }
  // Vertical front/side bars
  for (const bx of [-w * 0.25, 0, w * 0.25]) {
    const barF = new THREE.Mesh(new THREE.BoxGeometry(0.11, h, 0.11), barMat);
    barF.position.set(bx, h / 2, d / 2);
    const barB = barF.clone();
    barB.position.z = -d / 2;
    root.add(barF, barB);
  }
  // Top & bottom frame rings + mid collar
  for (const ry of [0.1, h * 0.5, h - 0.1]) {
    const front = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.2, 0.2), barMat);
    front.position.set(0, ry, d / 2);
    const back = front.clone();
    back.position.z = -d / 2;
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, d + 0.2), barMat);
    left.position.set(-w / 2, ry, 0);
    const right = left.clone();
    right.position.x = w / 2;
    root.add(front, back, left, right);
  }
  // Subtle translucent energy shell
  const shell = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassMat);
  shell.position.set(0, h / 2, 0);
  root.add(shell);

  // Bold icon-only red X stamp frame (zero letters)
  const stamp = new THREE.Group();
  const stampZ = d / 2 + 0.35;
  stamp.position.set(0, h * 0.56, stampZ);

  const frameTop = createInkedBox([3.7, 0.30, 0.24], 0xe10600, 1.05);
  frameTop.group.position.set(0, 1.65, 0);
  const frameBot = createInkedBox([3.7, 0.30, 0.24], 0xe10600, 1.05);
  frameBot.group.position.set(0, -1.65, 0);
  const frameL = createInkedBox([0.30, 3.6, 0.24], 0xe10600, 1.05);
  frameL.group.position.set(-1.7, 0, 0);
  const frameR = createInkedBox([0.30, 3.6, 0.24], 0xe10600, 1.05);
  frameR.group.position.set(1.7, 0, 0);

  const xBar1 = createInkedBox([3.4, 0.52, 0.28], 0xff1e1e, 1.05);
  xBar1.group.rotation.z = Math.PI / 4;
  const xBar2 = createInkedBox([3.4, 0.52, 0.28], 0xff1e1e, 1.05);
  xBar2.group.rotation.z = -Math.PI / 4;

  // Center padlock icon silhouette (reinforces "banned / locked" with zero words)
  const lockBody = createInkedBox([0.92, 0.72, 0.22], 0xfacc15, 1.06);
  lockBody.group.position.set(0, -0.18, 0.22);
  const lockShackleL = createInkedBox([0.16, 0.44, 0.16], 0xe2e8f0, 1.06);
  lockShackleL.group.position.set(-0.24, 0.34, 0.22);
  const lockShackleR = createInkedBox([0.16, 0.44, 0.16], 0xe2e8f0, 1.06);
  lockShackleR.group.position.set(0.24, 0.34, 0.22);
  const lockShackleTop = createInkedBox([0.64, 0.16, 0.16], 0xe2e8f0, 1.06);
  lockShackleTop.group.position.set(0, 0.54, 0.22);

  stamp.add(
    frameTop.group,
    frameBot.group,
    frameL.group,
    frameR.group,
    xBar1.group,
    xBar2.group,
    lockBody.group,
    lockShackleL.group,
    lockShackleR.group,
    lockShackleTop.group
  );
  stamp.rotation.z = -0.12;
  root.add(stamp);

  return { root, stamp, barMat, glassMat };
}

export function buildShockwaveRing() {
  const geo = new THREE.RingGeometry(0.65, 1.25, 24);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.08;
  return { mesh, mat };
}

export function buildDevStudio() {
  const group = new THREE.Group();
  // Full-bleed warm oak floor extending forward past camera dolly edge
  const floor = buildInstancedGrid(14, 18, -9.5, -11, -0.5, [0x7c5330, 0x8c6239, 0x6f4828], 501, 1.5);
  group.add(floor);

  // Cozy studio back wall + warm accent panels (zero text)
  const backWall = createInkedBox([18, 12, 0.5], 0x334155, 1.01);
  backWall.group.position.set(0, 5.5, -6.2);
  const woodTrim = createInkedBox([18, 0.35, 0.6], 0x8c6239, 1.01);
  woodTrim.group.position.set(0, 1.25, -6.1);
  const shelf = createInkedBox([5.6, 0.24, 0.85], 0x6f4828, 1.03);
  shelf.group.position.set(-1.6, 4.4, -5.6);
  const shelfBlock1 = createInkedBox([0.55, 0.55, 0.55], 0x4c9a2a, 1.05);
  shelfBlock1.group.position.set(-2.9, 4.8, -5.55);
  const shelfBlock2 = createInkedBox([0.55, 0.55, 0.55], 0xe10600, 1.05);
  shelfBlock2.group.position.set(-2.1, 4.8, -5.55);
  const shelfBlock3 = createInkedBox([0.55, 0.55, 0.55], 0xf5c428, 1.05);
  shelfBlock3.group.position.set(-0.4, 4.8, -5.55);
  group.add(backWall.group, woodTrim.group, shelf.group, shelfBlock1.group, shelfBlock2.group, shelfBlock3.group);

  // Dev chair behind Markus
  const chair = new THREE.Group();
  const seat = createInkedBox([1.15, 0.2, 1.05], 0x1e293b, 1.04);
  seat.group.position.set(0, 0.72, -1.75);
  const back = createInkedBox([1.12, 1.35, 0.2], 0x1e293b, 1.04);
  back.group.position.set(0, 1.48, -2.22);
  const stem = createInkedBox([0.22, 0.68, 0.22], 0x64748b, 1.05);
  stem.group.position.set(0, 0.34, -1.75);
  chair.add(seat.group, back.group, stem.group);
  group.add(chair);

  // Grounded desk ledge in front of Markus
  const desk = new THREE.Group();
  const deskTop = createInkedBox([4.4, 0.22, 1.55], 0x8c6239, 1.03);
  deskTop.group.position.set(0, 1.05, -0.35);
  const legL = createInkedBox([0.28, 1.0, 1.35], 0x5c3c20, 1.04);
  legL.group.position.set(-1.95, 0.5, -0.35);
  const legR = createInkedBox([0.28, 1.0, 1.35], 0x5c3c20, 1.04);
  legR.group.position.set(1.95, 0.5, -0.35);
  desk.add(deskTop.group, legL.group, legR.group);

  // Warm grounded desk lamp on left edge
  const lampBase = createInkedBox([0.48, 0.14, 0.48], 0x475569, 1.05);
  lampBase.group.position.set(-1.62, 1.22, -0.25);
  const lampNeck = createInkedBox([0.12, 0.92, 0.12], 0x64748b, 1.06);
  lampNeck.group.position.set(-1.62, 1.68, -0.25);
  const lampShade = createInkedBox([0.52, 0.38, 0.52], 0xfde047, 1.05);
  lampShade.group.position.set(-1.42, 2.08, -0.15);
  lampShade.group.rotation.z = -0.32;
  const lampHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,244,160,0.72)", "rgba(245,196,40,0.28)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  lampHalo.position.set(-1.35, 2.02, 0.05);
  lampHalo.scale.set(2.4, 2.4, 1);
  desk.add(lampBase.group, lampNeck.group, lampShade.group, lampHalo);

  // Voxel keyboard directly in front of Markus
  const kbBase = createInkedBox([1.28, 0.12, 0.48], 0x1f2937, 1.05);
  kbBase.group.position.set(0, 1.22, -0.58);
  desk.add(kbBase.group);
  const keycaps = [];
  for (let i = 0; i < 8; i++) {
    const k = createInkedBox([0.14, 0.10, 0.14], i % 3 === 0 ? 0x38bdf8 : 0xe2e8f0, 1.06);
    const kx = -0.45 + (i % 4) * 0.30;
    const kz = -0.46 - Math.floor(i / 4) * 0.24;
    k.group.position.set(kx, 1.32, kz);
    desk.add(k.group);
    keycaps.push({ group: k.group, baseX: kx, baseY: 1.32, baseZ: kz });
  }

  // Icon-only monitor on right half of desk (ZERO readable text: mini green Giant swipes mini cyan Steve!)
  const monitor = new THREE.Group();
  monitor.position.set(1.38, 1.92, -0.05);
  monitor.rotation.y = -0.46;
  const bezel = createInkedBox([1.56, 1.16, 0.18], 0x1e293b, 1.04);
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 0.96, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  screen.position.z = 0.095;
  const stand = createInkedBox([0.24, 0.48, 0.22], 0x475569, 1.05);
  stand.group.position.set(0, -0.58, -0.04);

  // Mini ground bar + mini Giant green icon + mini Steve cyan dot icon inside screen
  const scrGrass = new THREE.Mesh(
    new THREE.BoxGeometry(1.28, 0.14, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x4c9a2a })
  );
  scrGrass.position.set(0, -0.34, 0.125);
  const miniGiant = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.62, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x2ecc71 })
  );
  miniGiant.position.set(-0.24, -0.02, 0.13);
  const miniGiantArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.10, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x4ade80 })
  );
  miniGiantArm.position.set(0.02, 0.06, 0.135);
  const miniSteve = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.22, 0.03),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  miniSteve.position.set(0.28, -0.18, 0.135);
  const alertBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.03),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  alertBar.position.set(0.42, 0.30, 0.14);
  monitor.add(bezel.group, screen, stand.group, scrGrass, miniGiant, miniGiantArm, miniSteve, alertBar);
  desk.add(monitor);

  group.add(desk);
  return { group, chair, keycaps, miniGiantArm, miniSteve, alertBar, lampHalo };
}

export function buildSplitLightStage() {
  const group = new THREE.Group();
  // Exact x = 0 seam alignment so gold floor & midnight floor match the back wall pixel-for-pixel
  const floorL = buildInstancedGrid(8, 16, -11.25, -10, -0.5, [0xf5c428, 0xfde047, 0xeab308], 601, 1.5);
  const floorR = buildInstancedGrid(8, 16, 0.75, -10, -0.5, [0x0f172a, 0x1e293b, 0x172554], 602, 1.5);
  group.add(floorL, floorR);

  const wallL = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 18),
    new THREE.MeshBasicMaterial({ color: 0x7a5901 })
  );
  wallL.position.set(-7, 6.5, -6.5);
  const wallR = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 18),
    new THREE.MeshBasicMaterial({ color: 0x0b1121 })
  );
  wallR.position.set(7, 6.5, -6.5);
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 18, 0.2),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  seam.position.set(0, 6.5, -6.3);
  group.add(wallL, wallR, seam);

  // Left glowing voxel Torch
  const torch = new THREE.Group();
  const handle = createInkedBox([0.36, 2.2, 0.36], 0x8c6239, 1.05);
  handle.group.position.set(0, 1.1, 0);
  const flameOuter = createInkedBox([0.62, 0.68, 0.62], 0xff7a00, 1.04);
  flameOuter.group.position.set(0, 2.48, 0);
  const flameCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.48, 0.42),
    new THREE.MeshBasicMaterial({ color: 0xfff3a1 })
  );
  flameCore.position.set(0, 2.52, 0);
  const torchHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,235,120,0.92)", "rgba(255,122,0,0.40)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  torchHalo.position.set(0, 2.55, 0.35);
  torchHalo.scale.set(4.5, 4.5, 1);
  torch.add(handle.group, flameOuter.group, flameCore, torchHalo);
  group.add(torch);

  // Right dark midnight glowing voxel Moon crescent (crisp iconic C-crescent blocks)
  const moon = new THREE.Group();
  const moonAura = createInkedBox([1.72, 1.72, 0.65], 0x172554, 1.05);
  moonAura.group.position.set(0, 0, -0.18);
  const mCol = 0xbae6fd;
  const moonPixels = [
    [-0.22, 0.56, 0.76, 0.30],
    [-0.48, 0.28, 0.44, 0.32],
    [-0.52, 0.0, 0.38, 0.32],
    [-0.48, -0.28, 0.44, 0.32],
    [-0.22, -0.56, 0.76, 0.30],
    [0.24, 0.44, 0.32, 0.26],
    [0.24, -0.44, 0.32, 0.26],
  ];
  moon.add(moonAura.group);
  for (const [mx, my, mw, mh] of moonPixels) {
    const blk = createInkedBox([mw, mh, 0.30], mCol, 1.05);
    blk.group.position.set(mx + 0.08, my, 0.26);
    moon.add(blk.group);
  }
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(186,230,253,0.82)", "rgba(56,189,248,0.34)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  moonHalo.scale.set(4.8, 4.8, 1);
  moonHalo.position.z = 0.42;
  moon.add(moonHalo);
  group.add(moon);

  // Floating chunky voxel '?' icon (no letters, pure icon paradox symbol)
  const qMark = new THREE.Group();
  const qParts = [
    [-0.36, 0.72, 0.36, 0.32], [0, 0.72, 0.36, 0.32], [0.36, 0.72, 0.36, 0.32],
    [0.36, 0.36, 0.36, 0.36], [0, 0.06, 0.36, 0.32], [0, -0.26, 0.36, 0.32],
    [0, -0.78, 0.36, 0.36],
  ];
  for (const [qx, qy, qw, qh] of qParts) {
    const blk = createInkedBox([qw, qh, 0.36], 0xfacc15, 1.06);
    blk.group.position.set(qx, qy, 0);
    qMark.add(blk.group);
  }
  qMark.position.set(0, 4.1, -1.6);
  group.add(qMark);

  // Short-circuit electric spark cubes
  const sparks = [];
  const sRng = mulberry32(609);
  for (let i = 0; i < 16; i++) {
    const sp = createInkedBox([0.24, 0.24, 0.24], i % 2 === 0 ? 0x22d3ee : 0xfef08a, 1.08);
    sp.group.visible = false;
    group.add(sp.group);
    const ang = (i / 16) * Math.PI * 2;
    const spd = 2.8 + sRng() * 3.2;
    sparks.push({ group: sp.group, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, vz: (sRng() - 0.5) * 2.5 });
  }

  return { group, torch, moon, qMark, sparks, flameOuter };
}

export function buildDungeonSpawnerStage() {
  const group = new THREE.Group();
  const floor = buildInstancedGrid(12, 16, -8, -10, -0.5, [0x334155, 0x3f4f63, 0x2f4f38, 0x475569], 701, 1.5);
  group.add(floor);

  const wall = createInkedBox([16, 12, 0.5], 0x2d3748, 1.01);
  wall.group.position.set(0, 5.5, -5.8);
  const mossStrip = createInkedBox([16, 1.4, 0.55], 0x365314, 1.01);
  mossStrip.group.position.set(0, 0.7, -5.75);
  group.add(wall.group, mossStrip.group);

  const plinth = createInkedBox([2.8, 0.9, 2.8], 0x475569, 1.03);
  plinth.group.position.set(0, 0.45, -1.6);
  group.add(plinth.group);

  // Iron dungeon monster spawner cage
  const cage = new THREE.Group();
  cage.position.set(0, 2.25, -1.6);
  const ironMat = createToonMaterial(0x1f2937);
  const s = 2.15;
  for (const [cx, cz] of [[-s / 2, -s / 2], [s / 2, -s / 2], [-s / 2, s / 2], [s / 2, s / 2]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, s, 0.18), ironMat);
    p.position.set(cx, 0, cz);
    cage.add(p);
  }
  for (const bx of [-0.55, 0, 0.55]) {
    const bF = new THREE.Mesh(new THREE.BoxGeometry(0.12, s, 0.12), ironMat);
    bF.position.set(bx, 0, s / 2);
    const bB = bF.clone();
    bB.position.z = -s / 2;
    cage.add(bF, bB);
  }
  for (const ry of [-s / 2, 0, s / 2]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(s + 0.2, 0.18, 0.18), ironMat);
    f.position.set(0, ry, s / 2);
    const b = f.clone();
    b.position.z = -s / 2;
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, s + 0.2), ironMat);
    l.position.set(-s / 2, ry, 0);
    const r = l.clone();
    r.position.x = s / 2;
    cage.add(f, b, l, r);
  }
  // Subtle teal corner rune lights
  for (const [cx, cy, cz] of [[-s / 2, s / 2, s / 2], [s / 2, s / 2, s / 2], [-s / 2, -s / 2, s / 2], [s / 2, -s / 2, s / 2]]) {
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    glow.position.set(cx, cy, cz);
    cage.add(glow);
  }

  // Spinning mini zombie inside cage
  const mini = new THREE.Group();
  const mHead = createInkedBox([0.55, 0.55, 0.55], 0x4c9a2a, 1.06);
  mHead.group.position.set(0, 0.45, 0);
  const mTorso = createInkedBox([0.46, 0.56, 0.28], 0x18a8b8, 1.06);
  mTorso.group.position.set(0, -0.05, 0);
  const mLegs = createInkedBox([0.42, 0.42, 0.24], 0x2b3a67, 1.06);
  mLegs.group.position.set(0, -0.52, 0);
  mini.add(mHead.group, mTorso.group, mLegs.group);
  cage.add(mini);
  group.add(cage);

  // Sad grey smoke cubes puffing out
  const smokePuffs = [];
  const sRng = mulberry32(707);
  for (let i = 0; i < 10; i++) {
    const puff = createInkedBox([0.36, 0.36, 0.36], i % 2 === 0 ? 0x94a3b8 : 0xcbd5e1, 1.07);
    puff.group.visible = false;
    group.add(puff.group);
    smokePuffs.push({
      group: puff.group,
      vx: (sRng() - 0.5) * 2.2,
      vy: 1.0 + sRng() * 1.4,
      vz: 0.4 + sRng() * 1.1,
    });
  }

  return { group, cage, mini, smokePuffs };
}

export function buildBrainAndClaw() {
  // Glowing pink voxel brain
  const brain = new THREE.Group();
  const lobes = [
    [-0.18, 0.10, 0.0], [0.18, 0.10, 0.0],
    [-0.18, -0.06, 0.08], [0.18, -0.06, -0.06],
    [0.0, 0.18, 0.04], [0.0, 0.0, -0.10],
  ];
  for (const [bx, by, bz] of lobes) {
    const c = createInkedBox([0.34, 0.32, 0.36], 0xf472b6, 1.06);
    c.group.position.set(bx, by, bz);
    brain.add(c.group);
  }
  const brainHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,150,210,0.92)", "rgba(244,114,182,0.42)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  brainHalo.scale.set(2.4, 2.4, 1);
  brain.add(brainHalo);

  // Cartoon mechanical claw descending from overhead
  const claw = new THREE.Group();
  const armRod = createInkedBox([0.28, 4.8, 0.28], 0x94a3b8, 1.05);
  armRod.group.position.set(0, 2.85, 0);
  const wrist = createInkedBox([0.62, 0.42, 0.62], 0xf5c428, 1.05);
  wrist.group.position.set(0, 0.42, 0);
  const prongL = createInkedBox([0.16, 0.85, 0.22], 0xcbd5e1, 1.06);
  prongL.group.position.set(-0.36, -0.05, 0);
  prongL.group.rotation.z = -0.25;
  const prongR = createInkedBox([0.16, 0.85, 0.22], 0xcbd5e1, 1.06);
  prongR.group.position.set(0.36, -0.05, 0);
  prongR.group.rotation.z = 0.25;
  claw.add(armRod.group, wrist.group, prongL.group, prongR.group);

  // Metal trash can perched cleanly on a side wooden platform
  const trashGroup = new THREE.Group();
  const platform = createInkedBox([1.75, 0.24, 1.75], 0x8c6239, 1.04);
  platform.group.position.set(0, -0.12, 0);
  const canBody = createInkedBox([1.28, 1.38, 1.28], 0x64748b, 1.05);
  canBody.group.position.set(0, 0.69, 0);
  const canRim = createInkedBox([1.42, 0.16, 1.42], 0x94a3b8, 1.05);
  canRim.group.position.set(0, 1.42, 0);
  const hole = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.08, 1.1),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  hole.position.set(0, 1.49, 0);
  trashGroup.add(platform.group, canBody.group, canRim.group, hole);

  return { brain, claw, prongL, prongR, trashGroup };
}

export function buildLightningBolt() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const segs = [
    [0.55, 2.8, 0.55, 0.0, 9.2, 0.0, 0.22],
    [0.48, 2.8, 0.48, -0.5, 6.6, 0.1, -0.28],
    [0.44, 2.8, 0.44, 0.3, 4.0, -0.1, 0.24],
    [0.42, 2.8, 0.42, -0.1, 1.4, 0.0, -0.12],
  ];
  for (const [w, h, d, x, y, z, rz] of segs) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    g.add(m);
  }
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(224,242,254,0.9)", "rgba(56,189,248,0.4)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  halo.position.set(0, 5.2, 0.4);
  halo.scale.set(5.5, 11.5, 1);
  g.add(halo);
  return g;
}

export function buildVoxelBird() {
  const bird = new THREE.Group();
  const body = createInkedBox([0.46, 0.38, 0.62], 0x38bdf8, 1.07);
  const head = createInkedBox([0.36, 0.34, 0.34], 0x7dd3fc, 1.07);
  head.group.position.set(0, 0.28, 0.22);
  const beak = createInkedBox([0.16, 0.10, 0.22], 0xfacc15, 1.08);
  beak.group.position.set(0, 0.26, 0.46);
  const wingL = createInkedBox([0.12, 0.22, 0.42], 0x0284c7, 1.07);
  wingL.group.position.set(-0.28, 0.04, 0);
  const wingR = createInkedBox([0.12, 0.22, 0.42], 0x0284c7, 1.07);
  wingR.group.position.set(0.28, 0.04, 0);
  bird.add(body.group, head.group, beak.group, wingL.group, wingR.group);
  return { bird, wingL, wingR };
}
