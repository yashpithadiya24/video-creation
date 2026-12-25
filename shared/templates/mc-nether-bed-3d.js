import * as THREE from "three";
import {
  createCharacterRig,
  createVoxelBed,
  createEnderDragonRig,
  createToonMaterial,
  createInkedBox,
} from "./three/VoxelRigFactory.js";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

function makeGlowTexture(innerHex, midHex) {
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

function buildInstancedGrid(cols, rows, startX, startZ, yLevel, paletteHex, seed, jitterY = 0) {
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
      const dy = jitterY ? (rng() - 0.5) * jitterY : 0;
      dummy.position.set(startX + c, yLevel + dy, startZ + r);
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

function buildExplosionBurst(seed, count = 26) {
  const group = new THREE.Group();
  const rng = mulberry32(seed);
  const colors = [0xff7a00, 0xffd000, 0xe10600, 0xffffff, 0x333333];
  const particles = [];

  for (let i = 0; i < count; i++) {
    const sz = 0.22 + rng() * 0.34;
    const col = colors[i % colors.length];
    const box = createInkedBox([sz, sz, sz], col, 1.08);
    const theta = rng() * Math.PI * 2;
    const phi = rng() * Math.PI * 0.62;
    const speed = 2.6 + rng() * 4.8;
    const vx = Math.cos(theta) * Math.sin(phi) * speed;
    const vy = Math.cos(phi) * speed + 1.8;
    const vz = Math.sin(theta) * Math.sin(phi) * speed;
    group.add(box.group);
    particles.push({
      group: box.group,
      vx,
      vy,
      vz,
      spinX: (rng() - 0.5) * 14,
      spinY: (rng() - 0.5) * 14,
    });
  }

  const flashMat = new THREE.SpriteMaterial({
    map: makeGlowTexture("rgba(255,255,220,1)", "rgba(255,122,0,0.72)"),
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const flashSprite = new THREE.Sprite(flashMat);
  flashSprite.scale.set(6, 6, 1);
  group.add(flashSprite);

  return {
    group,
    update(dt) {
      if (dt < 0 || dt > 1.2) {
        group.visible = false;
        return;
      }
      group.visible = true;
      const life = clamp(dt / 1.05, 0, 1);
      const shrink = 1 - Math.pow(life, 1.8);
      for (const p of particles) {
        p.group.position.set(
          p.vx * dt,
          Math.max(-0.2, p.vy * dt - 4.8 * dt * dt),
          p.vz * dt
        );
        p.group.rotation.set(p.spinX * dt, p.spinY * dt, 0);
        p.group.scale.setScalar(Math.max(0.01, shrink));
      }
      const flashS = dt < 0.16 ? lerp(1.5, 8.5, dt / 0.16) : lerp(8.5, 0.01, (dt - 0.16) / 0.5);
      flashSprite.scale.set(flashS, flashS, 1);
      flashMat.opacity = dt < 0.12 ? 0.95 : clamp(1 - (dt - 0.12) / 0.45, 0, 1);
    },
  };
}

function makeIconCanvasTexture(drawFn) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  drawFn(c.getContext("2d"), 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initNetherBedEngine({ canvas, timing, words }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2a0c12);

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 100);

  // 3-Point Cel Lighting (style/tokens.json)
  const keyLight = new THREE.DirectionalLight(0xfff1d0, 1.45);
  keyLight.position.set(4.5, 8.5, 6.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -7;
  keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xfff1d0, 0x4a6fa5, 0.85);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xff7a00, 1.8, 18);
  rimLight.position.set(-2.5, 2.2, -3.5);
  scene.add(rimLight);

  // =========================================================================
  // WORLD 1: NETHER CAVE & FLOATING BED (Shots 1, 2, 3, 4, 6, 9)
  // =========================================================================
  const netherGroup = new THREE.Group();
  scene.add(netherGroup);

  const netherFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x722328, 0x8b2328, 0x5c1a1e, 0x6b2025],
    101
  );
  netherGroup.add(netherFloor);

  const netherWall = buildInstancedGrid(
    14,
    7,
    -6.5,
    -7.8,
    0.5,
    [0x5c1a1e, 0x4a1418, 0x3b1820, 0x722328],
    102
  );
  netherWall.rotation.x = Math.PI / 2;
  netherWall.position.set(0, 4.5, -1.2);
  netherGroup.add(netherWall);

  // Nether bedrock ceiling (used in Shot 6)
  const netherCeiling = buildInstancedGrid(
    14,
    10,
    -6.5,
    -8.5,
    4.6,
    [0x272a34, 0x3b404e, 0x1a1d24, 0x4b5563],
    103,
    0.16
  );
  netherCeiling.visible = false;
  netherGroup.add(netherCeiling);

  const lavaMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 3.2),
    new THREE.MeshBasicMaterial({ color: 0xff7a00 })
  );
  lavaMesh.rotation.x = -Math.PI / 2;
  lavaMesh.position.set(0, 0.03, -4.6);
  netherGroup.add(lavaMesh);

  const lavaGlowTex = makeGlowTexture("rgba(255,215,110,0.85)", "rgba(255,95,0,0.45)");
  const lavaGlowSprites = [];
  for (let i = -2; i <= 2; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: lavaGlowTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      })
    );
    sp.position.set(i * 2.1, 0.9, -4.4);
    sp.scale.set(3.2, 2.2, 1);
    netherGroup.add(sp);
    lavaGlowSprites.push(sp);
  }

  const heroBed = createVoxelBed(0xe10600);
  heroBed.position.set(0.35, 0, -0.9);
  heroBed.rotation.y = -0.35;
  netherGroup.add(heroBed);

  // Angry cartoon eyebrows on bed pillow (Shot 4)
  const bedBrows = new THREE.Group();
  const browL = createInkedBox([0.36, 0.09, 0.08], 0x1a1a1a, 1.05);
  browL.group.position.set(-0.22, 0.72, -0.40);
  browL.group.rotation.z = -0.38;
  const browR = createInkedBox([0.36, 0.09, 0.08], 0x1a1a1a, 1.05);
  browR.group.position.set(0.22, 0.72, -0.40);
  browR.group.rotation.z = 0.38;
  bedBrows.add(browL.group, browR.group);
  bedBrows.visible = false;
  heroBed.add(bedBrows);

  const bedFlashMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
  });
  const bedFlashMesh = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.65, 2.02), bedFlashMat);
  bedFlashMesh.position.set(0, 0.36, 0);
  heroBed.add(bedFlashMesh);

  const steveNether = createCharacterRig("steve", "deadpan");
  netherGroup.add(steveNether.root);

  // Poke stick in Steve's right hand (Shot 4)
  const pokeStick = createInkedBox([0.08, 0.08, 1.15], 0x9b6b43, 1.06);
  pokeStick.group.position.set(0, -0.05, 0.55);
  pokeStick.group.visible = false;
  steveNether.rightHandSocket.add(pokeStick.group);

  // Dual shoulder bed launchers on Steve (Shot 9)
  const launcherBedL = createVoxelBed(0xe10600);
  launcherBedL.scale.setScalar(0.58);
  launcherBedL.position.set(-0.62, 0.92, 0.08);
  launcherBedL.rotation.set(0.18, 0.08, 0.06);
  launcherBedL.visible = false;
  steveNether.torsoPivot.add(launcherBedL);

  const launcherBedR = createVoxelBed(0xe10600);
  launcherBedR.scale.setScalar(0.58);
  launcherBedR.position.set(0.62, 0.92, 0.08);
  launcherBedR.rotation.set(0.18, -0.08, -0.06);
  launcherBedR.visible = false;
  steveNether.torsoPivot.add(launcherBedR);

  // Rising embers for Shot 9
  const emberRng = mulberry32(909);
  const embersGroup = new THREE.Group();
  const emberSpecs = [];
  for (let i = 0; i < 16; i++) {
    const eb = createInkedBox([0.12, 0.12, 0.12], i % 2 === 0 ? 0xff7a00 : 0xffd000, 1.08);
    const sx = (emberRng() - 0.5) * 4.5;
    const sz = -2.8 + emberRng() * 3.0;
    const sp = 1.4 + emberRng() * 2.2;
    const ph = emberRng() * 2.0;
    embersGroup.add(eb.group);
    emberSpecs.push({ group: eb.group, sx, sz, sp, ph });
  }
  embersGroup.visible = false;
  netherGroup.add(embersGroup);

  const villagerNether = createCharacterRig("villager", "sleeping_snore");
  netherGroup.add(villagerNether.root);

  const netherExplosion = buildExplosionBurst(404, 28);
  netherExplosion.group.position.set(0.35, 0.45, -0.9);
  netherGroup.add(netherExplosion.group);

  // Shot 6: Haywire 3D Minecraft Clock + sparks
  const clockGroup = new THREE.Group();
  clockGroup.visible = false;
  const clockRim = createInkedBox([1.45, 1.45, 0.24], 0xf5c428, 1.05);
  clockGroup.add(clockRim.group);
  const clockTex = makeIconCanvasTexture((g, s) => {
    g.fillStyle = "#1E293B";
    g.fillRect(0, 0, s, s);
    g.fillStyle = "#64B5F6";
    g.beginPath();
    g.arc(s / 2, s / 2, 102, Math.PI, Math.PI * 2);
    g.fill();
    // Sun half (gold square) + Moon half (pale crescent block) - zero text
    g.fillStyle = "#F5C428";
    g.fillRect(s / 2 - 26, 48, 52, 52);
    g.fillStyle = "#E2E8F0";
    g.fillRect(s / 2 - 22, 154, 44, 44);
    g.strokeStyle = "#1A1A1A";
    g.lineWidth = 10;
    g.strokeRect(12, 12, s - 24, s - 24);
  });
  const clockDial = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.18),
    new THREE.MeshBasicMaterial({ map: clockTex })
  );
  clockDial.position.set(0, 0, 0.125);
  clockGroup.add(clockDial);
  const clockHand = createInkedBox([0.10, 0.56, 0.06], 0xe10600, 1.08);
  clockHand.group.position.set(0, 0.20, 0.16);
  const clockHandPivot = new THREE.Group();
  clockHandPivot.position.set(0, 0, 0);
  clockHandPivot.add(clockHand.group);
  clockGroup.add(clockHandPivot);

  const clockSparks = [];
  for (let i = 0; i < 10; i++) {
    const sp = createInkedBox([0.14, 0.14, 0.14], i % 2 === 0 ? 0xfef08a : 0x22d3ee, 1.1);
    clockGroup.add(sp.group);
    clockSparks.push(sp.group);
  }
  netherGroup.add(clockGroup);

  // =========================================================================
  // WORLD 2: OVERWORLD PLAINS (Shot 5)
  // =========================================================================
  const overworldGroup = new THREE.Group();
  overworldGroup.visible = false;
  scene.add(overworldGroup);

  const owFloor = buildInstancedGrid(
    16,
    14,
    -7.5,
    -9.5,
    -0.5,
    [0x4c9a2a, 0x3e8522, 0x5ab034, 0x459125],
    505
  );
  overworldGroup.add(owFloor);

  // Cozy oak tree on left
  const owTrunk = createInkedBox([0.55, 2.2, 0.55], 0x7c5329, 1.05);
  owTrunk.group.position.set(-2.4, 1.1, -3.5);
  const owLeaves = createInkedBox([2.1, 1.5, 2.1], 0x3d8a22, 1.04);
  owLeaves.group.position.set(-2.4, 2.75, -3.5);
  overworldGroup.add(owTrunk.group, owLeaves.group);

  const owBed = createVoxelBed(0xe10600);
  owBed.position.set(0.15, 0, -1.2);
  owBed.rotation.y = -0.3;
  overworldGroup.add(owBed);

  // Blocky Moon & Sun
  const owMoon = createInkedBox([1.05, 1.05, 0.35], 0xe2e8f0, 1.06);
  overworldGroup.add(owMoon.group);

  const owSun = createInkedBox([1.25, 1.25, 0.35], 0xf5c428, 1.06);
  const sunGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,244,180,0.95)", "rgba(245,196,40,0.45)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  sunGlow.scale.set(4.5, 4.5, 1);
  owSun.group.add(sunGlow);
  overworldGroup.add(owSun.group);

  // Glowing Spawn Pin Icon (zero text!)
  const spawnPin = new THREE.Group();
  const pinHead = createInkedBox([0.46, 0.46, 0.46], 0x2dd4bf, 1.07);
  pinHead.group.rotation.set(0.6, 0.75, 0.4);
  pinHead.group.position.set(0, 0.42, 0);
  const pinTip = createInkedBox([0.16, 0.38, 0.16], 0x2dd4bf, 1.08);
  pinTip.group.position.set(0, 0.12, 0);
  spawnPin.add(pinHead.group, pinTip.group);
  overworldGroup.add(spawnPin);

  // =========================================================================
  // WORLD 3: STUDIO (Shot 7 Error Swat, Shot 8 Markus Desk, Shot 10 Crafting)
  // =========================================================================
  const studioGroup = new THREE.Group();
  studioGroup.visible = false;
  scene.add(studioGroup);

  const studioFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x1e293b, 0x243146, 0x192231],
    707
  );
  studioGroup.add(studioFloor);

  // Shot 7: Sterile grey 3D UI popup with red X icon (zero readable words!)
  const errorPopup = new THREE.Group();
  const errPanel = createInkedBox([2.35, 1.55, 0.22], 0xdbe2ea, 1.04);
  errorPopup.add(errPanel.group);
  const errTex = makeIconCanvasTexture((g, s) => {
    g.fillStyle = "#E2E8F0";
    g.fillRect(0, 0, s, s);
    // Title bar
    g.fillStyle = "#94A3B8";
    g.fillRect(0, 0, s, 44);
    // Red square X button on top right
    g.fillStyle = "#EF4444";
    g.fillRect(s - 40, 6, 32, 32);
    g.strokeStyle = "#FFFFFF";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(s - 32, 14);
    g.lineTo(s - 16, 30);
    g.moveTo(s - 16, 14);
    g.lineTo(s - 32, 30);
    g.stroke();
    // Abstract squiggle placeholder bars (zero readable text!)
    g.fillStyle = "#94A3B8";
    g.fillRect(36, 92, 184, 18);
    g.fillRect(54, 130, 148, 18);
    g.fillStyle = "#64748B";
    g.fillRect(88, 184, 80, 34);
  });
  const errFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.22, 1.44),
    new THREE.MeshBasicMaterial({ map: errTex })
  );
  errFace.position.set(0, 0, 0.116);
  errorPopup.add(errFace);
  studioGroup.add(errorPopup);

  // Cartoon voxel swat hand
  const swatHand = new THREE.Group();
  const palm = createInkedBox([0.62, 0.72, 0.28], 0xf5d0b5, 1.06);
  const cuff = createInkedBox([0.46, 0.52, 0.28], 0x18a8b8, 1.06);
  cuff.group.position.set(0.55, -0.1, 0);
  swatHand.add(palm.group, cuff.group);
  studioGroup.add(swatHand);

  // Shot 8: Markus Dev Desk + Lamp + Monitor (icon squiggles only) + Giant Red Detonator Button
  const deskGroup = new THREE.Group();
  const deskTop = createInkedBox([3.8, 0.24, 1.6], 0x7c5329, 1.03);
  deskTop.group.position.set(0, 1.05, 0.25);
  deskGroup.add(deskTop.group);

  const deskLampBase = createInkedBox([0.38, 0.10, 0.38], 0x334155, 1.06);
  deskLampBase.group.position.set(-1.35, 1.22, 0.1);
  const deskLampArm = createInkedBox([0.12, 0.68, 0.12], 0x475569, 1.06);
  deskLampArm.group.position.set(-1.35, 1.56, 0.1);
  const deskLampShade = createInkedBox([0.46, 0.30, 0.46], 0xf5c428, 1.06);
  deskLampShade.group.position.set(-1.18, 1.88, 0.18);
  deskLampShade.group.rotation.z = -0.45;
  deskGroup.add(deskLampBase.group, deskLampArm.group, deskLampShade.group);

  const lampGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,241,208,0.85)", "rgba(245,196,40,0.35)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  lampGlow.position.set(-1.05, 1.72, 0.24);
  lampGlow.scale.set(2.4, 2.4, 1);
  deskGroup.add(lampGlow);

  // Giant Red Detonator Button on desk (offset right so Markus's arm never crosses his face)
  const btnPedestal = createInkedBox([0.82, 0.22, 0.82], 0x334155, 1.05);
  btnPedestal.group.position.set(0.86, 1.28, 0.48);
  const btnCap = createInkedBox([0.58, 0.26, 0.58], 0xe10600, 1.06);
  btnCap.group.position.set(0.86, 1.48, 0.48);
  deskGroup.add(btnPedestal.group, btnCap.group);

  const markusRig = createCharacterRig("markus", "mischievous_smirk");
  markusRig.root.position.set(-0.22, 0.22, -0.58);
  deskGroup.add(markusRig.root);
  studioGroup.add(deskGroup);

  // Shot 10: Top-down 3D Crafting Table + 3 Wool + 3 Planks + Gleaming Red Bed + Sad TNT
  const craftGroup = new THREE.Group();
  const craftBoard = createInkedBox([3.3, 0.24, 3.3], 0x9b6b43, 1.03);
  craftBoard.group.position.set(0, 0.12, -0.8);
  craftGroup.add(craftBoard.group);

  // 3x3 crafting grid tiles (visual slots)
  const gridSlots = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const tile = createInkedBox([0.84, 0.06, 0.84], 0xc49566, 1.04);
      tile.group.position.set((c - 1) * 0.96, 0.26, -0.8 + (r - 1) * 0.96);
      craftGroup.add(tile.group);
      gridSlots.push(tile.group);
    }
  }

  const woolBlocks = [];
  for (let c = 0; c < 3; c++) {
    const w = createInkedBox([0.74, 0.74, 0.74], 0xf8fafc, 1.06);
    craftGroup.add(w.group);
    woolBlocks.push(w.group);
  }
  const plankBlocks = [];
  for (let c = 0; c < 3; c++) {
    const p = createInkedBox([0.74, 0.74, 0.74], 0xb47b44, 1.06);
    craftGroup.add(p.group);
    plankBlocks.push(p.group);
  }

  const craftBed = createVoxelBed(0xe10600);
  craftBed.position.set(0, 0.35, -0.8);
  craftGroup.add(craftBed);

  // Sad TNT block (classic red/white striped TNT with sad eyes — ZERO readable letters!)
  const sadTnt = new THREE.Group();
  const tntTop = createInkedBox([0.86, 0.30, 0.86], 0xdc2626, 1.05);
  tntTop.group.position.set(0, 0.28, 0);
  const tntMid = createInkedBox([0.86, 0.28, 0.86], 0xf1f5f9, 1.05);
  tntMid.group.position.set(0, 0, 0);
  const tntBot = createInkedBox([0.86, 0.30, 0.86], 0xdc2626, 1.05);
  tntBot.group.position.set(0, -0.28, 0);
  const tntFaceTex = makeIconCanvasTexture((g, s) => {
    g.fillStyle = "#F1F5F9";
    g.fillRect(0, 0, s, s);
    // Sad eyes + frown on white middle band (no letters!)
    g.fillStyle = "#1A1A1A";
    g.beginPath();
    g.arc(76, 118, 22, 0, Math.PI * 2);
    g.arc(180, 118, 22, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#1A1A1A";
    g.lineWidth = 14;
    g.beginPath();
    g.arc(128, 198, 36, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  });
  const tntFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.80, 0.26),
    new THREE.MeshBasicMaterial({ map: tntFaceTex })
  );
  tntFace.position.set(0, 0, 0.435);
  sadTnt.add(tntTop.group, tntMid.group, tntBot.group, tntFace);
  craftGroup.add(sadTnt);
  studioGroup.add(craftGroup);

  // =========================================================================
  // WORLD 4: END ISLAND (Shots 11 & 12)
  // =========================================================================
  const endGroup = new THREE.Group();
  endGroup.visible = false;
  scene.add(endGroup);

  const endFloor = buildInstancedGrid(
    18,
    14,
    -8.5,
    -9.5,
    -0.5,
    [0xe5dfb3, 0xd8d09e, 0xcac089, 0xeee8c6],
    202
  );
  endGroup.add(endFloor);

  for (const [ox, oz, oh] of [
    [-3.6, -6.2, 6.2],
    [3.8, -6.8, 7.2],
    [-1.6, -8.2, 5.4],
    [1.9, -8.4, 5.8],
  ]) {
    const tower = createInkedBox([1.15, oh, 1.15], 0x1a1528, 1.04);
    tower.group.position.set(ox, oh / 2, oz);
    endGroup.add(tower.group);

    const crystal = createInkedBox([0.46, 0.46, 0.46], 0xe879f9, 1.08);
    crystal.group.position.set(ox, oh + 0.55, oz);
    crystal.group.rotation.set(0.5, 0.6, 0.4);
    endGroup.add(crystal.group);
  }

  const endGlowTex = makeGlowTexture("rgba(233,213,255,0.85)", "rgba(168,85,247,0.45)");
  const endHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: endGlowTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  endHalo.position.set(0, 3.2, -5.5);
  endHalo.scale.set(9.5, 9.5, 1);
  endGroup.add(endHalo);

  const steveEnd = createCharacterRig("steve", "wild_grin");
  endGroup.add(steveEnd.root);

  const endBed = createVoxelBed(0xe10600);
  endGroup.add(endBed);

  // Row of placed speedrun beds for Shot 11
  const trapBeds = [];
  for (let i = 0; i < 4; i++) {
    const b = createVoxelBed(0xe10600);
    b.position.set(-1.8 + i * 1.4, 0, -1.6);
    b.rotation.y = 0.2;
    b.scale.setScalar(0.85);
    b.visible = false;
    endGroup.add(b);
    trapBeds.push(b);
  }

  const dragonRig = createEnderDragonRig();
  endGroup.add(dragonRig.root);

  const endExplosion = buildExplosionBurst(808, 32);
  endExplosion.group.position.set(0.55, 0.55, -0.85);
  endGroup.add(endExplosion.group);

  const fallingPillow = createInkedBox([0.96, 0.34, 0.62], 0xffffff, 1.06);
  fallingPillow.group.visible = false;
  endGroup.add(fallingPillow.group);

  // =========================================================================
  // SCENE TIMINGS FROM data/timing.json & data/words.json
  // =========================================================================
  const sceneMap = {};
  for (const sc of timing.scenes || []) sceneMap[sc.id] = sc;

  const s01 = sceneMap.s01_hook_explode || { start: 0, end: 3.8544 };
  const s02 = sceneMap.s02_villager_sleep || { start: 3.8544, end: 5.6337 };
  const s03 = sceneMap.s03_rage_disbelief || { start: 5.6337, end: 9.4899 };
  const s04 = sceneMap.s04_bed_hate || { start: 9.4899, end: 11.9309 };
  const s05 = sceneMap.s05_overworld_spawn || { start: 11.9309, end: 14.4191 };
  const s06 = sceneMap.s06_nether_clock || { start: 14.4191, end: 18.2516 };
  const s07 = sceneMap.s07_error_swat || { start: 18.2516, end: 20.8696 };
  const s08 = sceneMap.s08_mojang_button || { start: 20.8696, end: 24.5252 };
  const s09 = sceneMap.s09_flipped_script || { start: 24.5252, end: 27.4969 };
  const s10 = sceneMap.s10_crafting_math || { start: 27.4969, end: 32.096 };
  const s11 = sceneMap.s11_dragon_trap || { start: 32.096, end: 34.9852 };
  const s12 = sceneMap.s12_dragon_mattress || { start: 34.9852, end: 38.88 };

  const wExplodes = (words[9] && words[9].start) || 1.9986;
  const wWhile = (words[27] && words[27].start) || 8.4462;
  const wBedHate = (words[35] && words[35].start) || 10.3212;
  const wSpawnPin = (words[43] && words[43].start) || 13.0807;
  const wStopYou = (words[58] && words[58].start) || 17.5972;
  const wErrorSwat = (words[66] && words[66].start) || 19.9675;
  const wBlowButton = (words[74] && words[74].start) || 23.4226;
  const wFlipped = (words[86] && words[86].start) || 26.5948;
  const wCheaper = (words[100] && words[100].start) || 30.7575;
  const wDefeated = (words[117] && words[117].start) || 36.925;
  const wMattress = (words[120] && words[120].start) || 37.9156;

  function applyShake(hitTime, t, dur = 0.35, amp = 0.22) {
    const dt = t - hitTime;
    if (dt < 0 || dt > dur) return { x: 0, y: 0 };
    const decay = 1 - dt / dur;
    const mag = amp * decay * decay;
    return {
      x: Math.sin(dt * 88) * mag,
      y: Math.cos(dt * 72) * mag * 0.7,
    };
  }

  function resetNetherProps() {
    netherCeiling.visible = false;
    clockGroup.visible = false;
    bedBrows.visible = false;
    pokeStick.group.visible = false;
    launcherBedL.visible = false;
    launcherBedR.visible = false;
    embersGroup.visible = false;
    bedFlashMat.opacity = 0;
    netherExplosion.update(-1);
    steveNether.torsoPivot.rotation.set(0, 0, 0);
    steveNether.headPivot.rotation.set(0, 0, 0);
    steveNether.leftLegPivot.rotation.set(0, 0, 0);
    steveNether.rightLegPivot.rotation.set(0, 0, 0);
    steveNether.leftArmPivot.rotation.set(0, 0, 0);
    steveNether.rightArmPivot.rotation.set(0, 0, 0);
    camera.rotation.set(0, 0, 0);
  }

  function renderFrame(t) {
    for (let i = 0; i < lavaGlowSprites.length; i++) {
      const pulse = 0.85 + Math.sin(t * 4.2 + i * 1.1) * 0.15;
      lavaGlowSprites[i].scale.set(3.2 * pulse, 2.2 * pulse, 1);
    }

    camera.up.set(0, 1, 0);

    // ===== SHOT 1: HOOK EXPLOSION =====
    if (t < s01.end) {
      netherGroup.visible = true;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = false;
      resetNetherProps();
      scene.background.setHex(0x2a0c12);
      rimLight.color.setHex(0xff7a00);
      rimLight.intensity = 2.1;

      steveNether.root.visible = true;
      villagerNether.root.visible = false;
      heroBed.visible = true;

      const tapPhase = clamp(t / 0.55, 0, 1);
      const exploded = t >= wExplodes;

      if (!exploded) {
        steveNether.root.position.set(-1.12, 0, -0.35);
        steveNether.root.rotation.set(0, 0.78, 0);
        steveNether.torsoPivot.rotation.set(0.18, 0, 0);
        steveNether.rightArmPivot.rotation.set(-1.25 - Math.sin(tapPhase * Math.PI) * 0.35, 0, -0.25);
        steveNether.leftArmPivot.rotation.set(0.25, 0, 0.18);
        steveNether.headPivot.rotation.set(0.12, 0.18, 0);
        steveNether.setExpression("deadpan", { mouthOpen: 0 });

        const swellP = clamp((t - 0.625) / (wExplodes - 0.625), 0, 1);
        const pulse = swellP > 0 ? 0.5 + 0.5 * Math.sin(swellP * Math.PI * 10) : 0;
        const scaleS = 1 + swellP * 0.42 + Math.sin(swellP * Math.PI * 12) * 0.08 * swellP;
        heroBed.scale.set(scaleS, scaleS * (1 + swellP * 0.15), scaleS);
        heroBed.position.set(0.35, swellP * 0.08, -0.9);
        heroBed.rotation.set(0, -0.35, Math.sin(t * 28) * 0.04 * swellP);
        bedFlashMat.opacity = swellP * (0.28 + pulse * 0.62);
      } else {
        const dtExp = t - wExplodes;
        heroBed.visible = false;
        netherExplosion.update(dtExp);
        const blastP = easeOutCubic(clamp(dtExp / 0.85, 0, 1));
        steveNether.root.position.set(
          lerp(-1.12, -2.55, blastP),
          Math.sin(blastP * Math.PI) * 1.35,
          lerp(-0.35, 0.85, blastP)
        );
        steveNether.root.rotation.set(-blastP * 1.4, 0.78 - blastP * 0.9, blastP * 1.2);
        steveNether.rightArmPivot.rotation.set(-2.2, 0, -0.6);
        steveNether.leftArmPivot.rotation.set(-2.1, 0, 0.6);
        steveNether.setExpression("soot_covered", { soot: 1 });
      }

      const whipP = easeInOutCubic(clamp((t - 0.625) / 0.35, 0, 1));
      const drift = clamp(t / s01.end, 0, 1);
      const shake = applyShake(wExplodes, t, 0.35, 0.24);
      camera.fov = lerp(46, 38, whipP) - drift * 1.5;
      camera.updateProjectionMatrix();
      camera.position.set(
        lerp(-0.25, 0.15, whipP) + shake.x,
        lerp(2.15, 1.65, whipP) + shake.y,
        lerp(5.85, 4.15, whipP) - drift * 0.2
      );
      camera.lookAt(lerp(-0.25, 0.25, whipP), 1.05, -0.75);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 2: VILLAGER SLEEPING UNBOTHERED =====
    if (t < s02.end) {
      netherGroup.visible = true;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = false;
      resetNetherProps();
      scene.background.setHex(0x2a0c12);
      rimLight.color.setHex(0xff7a00);

      steveNether.root.visible = false;
      villagerNether.root.visible = true;
      heroBed.visible = true;
      heroBed.scale.set(1, 1, 1);
      heroBed.position.set(0.0, 0, -0.9);
      heroBed.rotation.set(0, 0.58, 0);

      // Lie Villager supine on the rotated bed (0.72 scale -> head lands dead-center on pillow zLocal=-0.68)
      const localT = t - s02.start;
      const p = clamp(localT / (s02.end - s02.start), 0, 1);
      villagerNether.root.scale.setScalar(0.72);
      villagerNether.root.position.set(0.575, 0.66, -0.02);
      villagerNether.root.rotation.set(-Math.PI / 2, 0.58, 0, "YXZ");
      villagerNether.headPivot.rotation.set(0.18, Math.sin(localT * 2.5) * 0.04, 0);
      villagerNether.leftArmPivot.rotation.set(-0.35, 0, 0.35);
      villagerNether.rightArmPivot.rotation.set(-0.35, 0, -0.35);

      const snotScale = 0.72 + 0.68 * Math.abs(Math.sin(localT * 2.6));
      villagerNether.setExpression("sleeping_snore", { snotScale });

      const bounce = easeOutBack(clamp(localT / 0.38, 0, 1));
      camera.fov = lerp(42, 37, bounce) - p * 2.2;
      camera.updateProjectionMatrix();
      camera.position.set(1.35, lerp(2.95, 2.55, p), lerp(1.55, 1.25, p));
      camera.lookAt(-0.37, 0.78, -1.47);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 3: VILLAGER SNUG -> RAGE-PURPLE STEVE =====
    if (t < s03.end) {
      netherGroup.visible = true;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = false;
      resetNetherProps();

      if (t < wWhile) {
        scene.background.setHex(0x2a0c12);
        steveNether.root.visible = false;
        villagerNether.root.visible = true;
        heroBed.visible = true;
        heroBed.scale.set(1, 1, 1);
        heroBed.position.set(0, 0, -0.9);
        heroBed.rotation.set(0, 0.58, 0);

        const p = clamp((t - s03.start) / (wWhile - s03.start), 0, 1);
        villagerNether.root.scale.setScalar(0.72);
        villagerNether.root.position.set(0.575, 0.66, -0.02);
        villagerNether.root.rotation.set(-Math.PI / 2, 0.58, Math.sin(p * Math.PI) * 0.10, "YXZ");
        villagerNether.headPivot.rotation.set(0.18, Math.sin(p * Math.PI) * 0.18, 0);
        villagerNether.setExpression("snug_smile", { snotScale: 0 });

        const ang = lerp(-0.35, 0.55, p);
        camera.fov = 39;
        camera.updateProjectionMatrix();
        camera.position.set(0.85 + Math.sin(ang) * 1.45, 2.55, -1.25 + Math.cos(ang) * 2.65);
        camera.lookAt(-0.37, 0.78, -1.47);
      } else {
        scene.background.setHex(0x3b134e);
        rimLight.color.setHex(0xc084fc);
        villagerNether.root.visible = false;
        heroBed.visible = false;
        steveNether.root.visible = true;

        const dt = t - wWhile;
        const p = clamp(dt / (s03.end - wWhile), 0, 1);
        steveNether.root.position.set(0, 0, -0.4);
        steveNether.root.rotation.set(0, 0.08, 0);
        steveNether.torsoPivot.rotation.set(-0.08, 0, 0);
        steveNether.leftArmPivot.rotation.set(-0.4, 0, 0.55);
        steveNether.rightArmPivot.rotation.set(-0.4, 0, -0.55);
        steveNether.headPivot.rotation.set(0.05, Math.sin(dt * 45) * 0.06, Math.cos(dt * 38) * 0.04);
        steveNether.setExpression("rage_purple_steam", {
          rage: 1,
          soot: 1,
          earSteam: true,
          steamPulse: dt * 2.8,
        });

        const shake = applyShake(wWhile, t, 0.35, 0.16);
        const crash = easeOutCubic(clamp(dt / 0.28, 0, 1));
        camera.fov = lerp(45, 38, crash) - p * 2.0;
        camera.updateProjectionMatrix();
        camera.position.set(shake.x, 1.85 + shake.y, lerp(5.1, 3.85, crash) - p * 0.18);
        camera.lookAt(0, 1.72, -0.4);
      }
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 4: WHY DOES A WOODEN MATTRESS HATE YOU =====
    if (t < s04.end) {
      netherGroup.visible = true;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = false;
      resetNetherProps();
      scene.background.setHex(0x160a14);
      rimLight.color.setHex(0xff7a00);

      villagerNether.root.visible = false;
      steveNether.root.visible = true;
      pokeStick.group.visible = true;
      heroBed.visible = true;

      const localT = t - s04.start;
      const p = clamp(localT / (s04.end - s04.start), 0, 1);
      const isMad = t >= wBedHate;
      bedBrows.visible = isMad;

      const pokeCycle = Math.sin(localT * 6.5);
      steveNether.root.position.set(-1.12, 0, -0.35);
      steveNether.root.rotation.set(0, 0.82, 0);
      steveNether.torsoPivot.rotation.set(0.22, 0, 0);
      steveNether.rightArmPivot.rotation.set(-1.32 - pokeCycle * 0.18, 0, -0.15);
      steveNether.leftArmPivot.rotation.set(0.2, 0, 0.2);
      steveNether.setExpression("confused_blink", {
        sweatPhase: (localT * 1.4) % 1,
        blink: Math.sin(localT * 5.2) > 0.9 ? 1 : 0,
      });

      const growlHop = isMad ? Math.abs(Math.sin((t - wBedHate) * 14)) * 0.14 : 0;
      heroBed.position.set(0.55, 0.55 + Math.sin(localT * 3) * 0.08 + growlHop, -0.85);
      heroBed.rotation.set(isMad ? 0.14 : 0.04, -0.45, isMad ? Math.sin(t * 26) * 0.07 : 0);
      heroBed.scale.setScalar(isMad ? 1.08 : 1.0);

      camera.fov = lerp(45, 41, p);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.25, 0.05, p), 1.95, lerp(5.45, 4.75, p));
      camera.lookAt(-0.05, 1.35, -0.65);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 5: OVERWORLD NIGHT SKIP & SPAWN PIN =====
    if (t < s05.end) {
      netherGroup.visible = false;
      overworldGroup.visible = true;
      studioGroup.visible = false;
      endGroup.visible = false;

      const localT = t - s05.start;
      const p = clamp(localT / (s05.end - s05.start), 0, 1);
      const skyP = easeInOutCubic(clamp(localT / 1.15, 0, 1));

      // Sky transitions swiftly from dark night indigo (#1E293B) -> bright Overworld blue (#64B5F6)
      const nightCol = new THREE.Color(0x1e293b);
      const dayCol = new THREE.Color(0x64b5f6);
      scene.background = nightCol.clone().lerp(dayCol, skyP);
      rimLight.color.setHex(0xf5c428);

      // Moon rockets up/left while Sun rockets up into center sky
      owMoon.group.position.set(lerp(0.2, -3.5, skyP), lerp(3.4, 7.2, skyP), -6.2);
      owMoon.group.visible = skyP < 0.85;
      owSun.group.position.set(lerp(3.2, 0.4, skyP), lerp(1.6, 3.85, skyP), -6.0);
      owSun.group.scale.setScalar(lerp(0.4, 1.15, skyP));

      // Spawn pin drops onto Overworld bed on "set Overworld spawn"
      const pinT = clamp((t - wSpawnPin) / 0.55, 0, 1);
      spawnPin.visible = t >= wSpawnPin - 0.15;
      const pinBounce = easeOutBack(pinT);
      spawnPin.position.set(0.15, lerp(2.8, 0.92, pinBounce) + Math.sin(localT * 5) * 0.05, -1.2);
      spawnPin.rotation.y = localT * 2.4;

      camera.fov = lerp(44, 39, p);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.9, 0.35, p), lerp(2.55, 1.85, p), lerp(4.8, 4.1, p));
      camera.lookAt(0, lerp(2.1, 0.95, skyP), -1.6);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 6: NETHER HAS NO SUN OR NIGHT (HAYWIRE CLOCK) =====
    if (t < s06.end) {
      netherGroup.visible = true;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = false;
      resetNetherProps();
      scene.background.setHex(0x360b12);
      rimLight.color.setHex(0xf5c428);

      steveNether.root.visible = false;
      villagerNether.root.visible = false;
      heroBed.visible = false;
      netherCeiling.visible = true;
      clockGroup.visible = true;

      const localT = t - s06.start;
      const whipP = easeOutCubic(clamp(localT / 0.33, 0, 1));
      const p = clamp(localT / (s06.end - s06.start), 0, 1);

      clockGroup.position.set(Math.sin(localT * 24) * 0.06, 1.65 + Math.cos(localT * 19) * 0.05, -0.9);
      clockGroup.rotation.set(0, Math.sin(localT * 4) * 0.16, Math.sin(localT * 30) * 0.12);
      clockHandPivot.rotation.z = -localT * 28;

      const sparkActive = t >= wStopYou - 0.55;
      for (let i = 0; i < clockSparks.length; i++) {
        clockSparks[i].visible = sparkActive;
        if (sparkActive) {
          const ang = (i / clockSparks.length) * Math.PI * 2 + localT * 9;
          const rad = 0.92 + ((localT * 3.5 + i * 0.3) % 0.65);
          clockSparks[i].position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.2);
          clockSparks[i].rotation.set(localT * 8, localT * 7, i);
        }
      }

      const shake = applyShake(wStopYou, t, 0.35, 0.18);
      camera.fov = lerp(42, 34, p);
      camera.updateProjectionMatrix();
      camera.position.set(
        shake.x,
        lerp(4.2, 1.85, whipP) - p * 0.15 + shake.y,
        lerp(4.6, 3.25, p)
      );
      camera.lookAt(0, lerp(3.8, 1.65, whipP), -0.9);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 7: BORING ERROR BOX SWATTED BY CARTOON HAND =====
    if (t < s07.end) {
      netherGroup.visible = false;
      overworldGroup.visible = false;
      studioGroup.visible = true;
      endGroup.visible = false;
      deskGroup.visible = false;
      craftGroup.visible = false;
      errorPopup.visible = true;
      swatHand.visible = true;

      scene.background.setHex(0x1e293b);
      rimLight.color.setHex(0x94a3b8);

      const localT = t - s07.start;
      const p = clamp(localT / (s07.end - s07.start), 0, 1);
      const popP = easeOutBack(clamp(localT / 0.32, 0, 1));

      if (t < wErrorSwat) {
        errorPopup.position.set(0, 1.55, -0.4);
        errorPopup.rotation.set(0, 0, 0);
        errorPopup.scale.setScalar(popP * 0.82);
        swatHand.position.set(3.4, 1.55, -0.2);
        swatHand.rotation.set(0, 0, 0.2);
      } else {
        const dt = t - wErrorSwat;
        const flyP = easeOutCubic(clamp(dt / 0.45, 0, 1));
        errorPopup.position.set(lerp(0, -4.6, flyP), 1.55 + flyP * 0.85, -0.4);
        errorPopup.rotation.set(0, flyP * 1.1, flyP * 0.9);
        errorPopup.scale.setScalar(0.82);

        const swingP = clamp(dt / 0.24, 0, 1);
        swatHand.position.set(lerp(2.6, -0.4, swingP), 1.55, -0.15);
        swatHand.rotation.set(0, 0, lerp(-0.35, 0.45, swingP));
      }

      const whip = t >= wErrorSwat ? easeOutCubic(clamp((t - wErrorSwat) / 0.33, 0, 1)) : 0;
      camera.fov = lerp(44, 41, p);
      camera.updateProjectionMatrix();
      camera.position.set(-whip * 0.65, 1.58, 5.4 - p * 0.25);
      camera.lookAt(-whip * 0.95, 1.55, -0.4);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 8: MARKUS DEV DESK + RED BUTTON + QUOTED MOUTH =====
    if (t < s08.end) {
      netherGroup.visible = false;
      overworldGroup.visible = false;
      studioGroup.visible = true;
      endGroup.visible = false;
      errorPopup.visible = false;
      swatHand.visible = false;
      craftGroup.visible = false;
      deskGroup.visible = true;

      scene.background.setHex(0x231a16);
      rimLight.color.setHex(0xf5c428);
      rimLight.intensity = 2.2;

      const localT = t - s08.start;
      const p = clamp(localT / (s08.end - s08.start), 0, 1);

      // Mouth animates STRICTLY across quoted line w73..w77 ("Nah, blow them up instead.")
      let mouthOpen = 0;
      const quoteStart = (words[73] && words[73].start) || 22.8448;
      const quoteEnd = (words[77] && words[77].end) || 24.3542;
      if (t >= quoteStart && t <= quoteEnd) {
        mouthOpen = 0.28 + 0.68 * Math.abs(Math.sin((t - quoteStart) * 14.0));
        for (let wi = 73; wi <= 77; wi++) {
          const w = words[wi];
          if (w && t >= w.start - 0.03 && t <= w.end + 0.03) {
            const wp = clamp((t - w.start) / Math.max(0.05, w.end - w.start), 0, 1);
            mouthOpen = Math.max(0.35, Math.sin(wp * Math.PI) * 0.98);
            break;
          }
        }
      }
      markusRig.setExpression("mischievous_smirk", { mouthOpen });

      // Right arm swings outward-sideways (z = -0.58) so it NEVER blocks Markus's face, then smashes button at wBlowButton
      const smashDt = t - wBlowButton;
      if (smashDt < -0.25) {
        markusRig.rightArmPivot.rotation.set(-1.65, 0, -0.58);
        btnCap.group.position.y = 1.48;
      } else if (smashDt < 0.08) {
        const sp = clamp((smashDt + 0.25) / 0.33, 0, 1);
        markusRig.rightArmPivot.rotation.set(lerp(-1.65, -0.88, sp), 0, lerp(-0.58, -0.35, sp));
        btnCap.group.position.y = lerp(1.48, 1.36, sp);
      } else {
        markusRig.rightArmPivot.rotation.set(-0.88, 0, -0.35);
        btnCap.group.position.y = 1.36;
      }
      markusRig.leftArmPivot.rotation.set(-0.45, 0, 0.28);
      markusRig.torsoPivot.rotation.set(smashDt >= 0 ? 0.14 : -0.06, 0, 0);
      markusRig.headPivot.rotation.set(0.04, 0.12, -0.04);

      // 15 deg Dutch angle + full fedora headroom + slow push-in + smash micro-shake
      const shake = applyShake(wBlowButton, t, 0.26, 0.14);
      camera.up.set(Math.sin(-0.22), Math.cos(-0.22), 0);
      camera.fov = lerp(45, 41, p);
      camera.updateProjectionMatrix();
      camera.position.set(0.22 + shake.x, 2.28 + shake.y, lerp(5.15, 4.55, p));
      camera.lookAt(0.06, 1.88, -0.18);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 9: SUNGLASSES HERO STEVE + DUAL BED LAUNCHERS =====
    if (t < s09.end) {
      netherGroup.visible = true;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = false;
      resetNetherProps();
      scene.background.setHex(0x220912);
      rimLight.color.setHex(0xff7a00);
      rimLight.intensity = 2.4;

      villagerNether.root.visible = false;
      heroBed.visible = false;
      steveNether.root.visible = true;
      launcherBedL.visible = true;
      launcherBedR.visible = true;
      embersGroup.visible = true;

      const localT = t - s09.start;
      const p = clamp(localT / (s09.end - s09.start), 0, 1);

      for (const eb of emberSpecs) {
        const y = (localT * eb.sp + eb.ph) % 3.6;
        eb.group.position.set(eb.sx + Math.sin(localT * 3 + eb.ph) * 0.18, y, eb.sz);
        eb.group.rotation.set(localT * 2, localT * 3, 0);
      }

      const dropP = easeOutBack(clamp(localT / 0.36, 0, 1));
      steveNether.root.position.set(0, lerp(2.2, 0, dropP), -0.45);
      steveNether.root.rotation.set(0, lerp(-0.32, 0.28, p), 0);
      steveNether.leftArmPivot.rotation.set(-1.35, 0, 0.42);
      steveNether.rightArmPivot.rotation.set(-1.35, 0, -0.42);
      steveNether.setExpression("sunglasses_hero", { mouthOpen: 0 });

      const glintZoom = easeInOutCubic(clamp((t - wFlipped) / 0.33, 0, 1));
      camera.fov = lerp(45, 36, glintZoom);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.45, 0.18, p), lerp(1.35, 1.85, glintZoom), lerp(4.85, 3.65, glintZoom));
      camera.lookAt(0, lerp(1.52, 1.85, glintZoom), -0.45);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 10: TOP-DOWN CRAFTING TABLE (3 WOOL + 3 PLANKS VS SAD TNT) =====
    if (t < s10.end) {
      netherGroup.visible = false;
      overworldGroup.visible = false;
      studioGroup.visible = true;
      endGroup.visible = false;
      errorPopup.visible = false;
      swatHand.visible = false;
      deskGroup.visible = false;
      craftGroup.visible = true;

      scene.background.setHex(0x1f1712);
      rimLight.color.setHex(0xf5c428);

      const localT = t - s10.start;
      const p = clamp(localT / (s10.end - s10.start), 0, 1);
      const morphed = t >= wCheaper - 0.35;

      craftGroup.position.set(-0.35, 0, 0);

      if (!morphed) {
        craftBed.visible = false;
        sadTnt.visible = true;
        sadTnt.position.set(1.68, 0.45, 0.25);
        sadTnt.scale.setScalar(0.88);

        for (let i = 0; i < 3; i++) {
          const dropW = easeOutBack(clamp((localT - (0.35 + i * 0.28)) / 0.24, 0, 1));
          woolBlocks[i].visible = localT >= 0.35 + i * 0.28;
          woolBlocks[i].position.set((i - 1) * 0.96, lerp(2.2, 0.65, dropW), -0.8);

          const dropP = easeOutBack(clamp((localT - (1.45 + i * 0.28)) / 0.24, 0, 1));
          plankBlocks[i].visible = localT >= 1.45 + i * 0.28;
          plankBlocks[i].position.set((i - 1) * 0.96, lerp(2.2, 0.65, dropP), 0.16);
        }
      } else {
        for (let i = 0; i < 3; i++) {
          woolBlocks[i].visible = false;
          plankBlocks[i].visible = false;
        }
        const popB = easeOutBack(clamp((t - (wCheaper - 0.35)) / 0.35, 0, 1));
        craftBed.visible = true;
        craftBed.scale.setScalar(1.25 * popB);
        craftBed.rotation.y = (t - (wCheaper - 0.35)) * 0.8;

        const shrinkP = clamp((t - wCheaper) / 0.55, 0, 1);
        sadTnt.visible = true;
        sadTnt.position.set(lerp(1.68, 1.38, shrinkP), 0.38, lerp(0.25, 0.48, shrinkP));
        sadTnt.scale.setScalar(lerp(0.88, 0.32, shrinkP));
      }

      camera.fov = lerp(47, 42, p);
      camera.updateProjectionMatrix();
      camera.position.set(0.32, lerp(6.25, 5.55, p), lerp(3.45, 3.05, p));
      camera.lookAt(0.22, 0.35, -0.65);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 11: SPEEDRUNNERS ARM THE END (BED ROW + SWOOPING DRAGON) =====
    if (t < s11.end) {
      netherGroup.visible = false;
      overworldGroup.visible = false;
      studioGroup.visible = false;
      endGroup.visible = true;
      fallingPillow.group.visible = false;
      endExplosion.update(-1);
      endBed.visible = false;

      scene.background.setHex(0x120b24);
      rimLight.color.setHex(0xa855f7);
      rimLight.intensity = 2.4;

      const localT = t - s11.start;
      const p = clamp(localT / (s11.end - s11.start), 0, 1);

      steveEnd.root.visible = true;
      const sx = lerp(-2.3, 1.8, p);
      steveEnd.root.position.set(sx, Math.abs(Math.sin(localT * 14)) * 0.14, -0.6);
      steveEnd.root.rotation.set(0, 1.35, 0);
      steveEnd.torsoPivot.rotation.set(0.22, 0, 0);
      steveEnd.leftLegPivot.rotation.x = Math.sin(localT * 16) * 0.75;
      steveEnd.rightLegPivot.rotation.x = -Math.sin(localT * 16) * 0.75;
      steveEnd.leftArmPivot.rotation.x = -Math.sin(localT * 16) * 0.75;
      steveEnd.rightArmPivot.rotation.x = Math.sin(localT * 16) * 0.75;
      steveEnd.setExpression("wild_grin", { mouthOpen: 0 });

      for (let i = 0; i < trapBeds.length; i++) {
        trapBeds[i].visible = localT >= i * 0.52;
      }

      dragonRig.root.visible = true;
      dragonRig.setSpiralEyes(false);
      dragonRig.root.position.set(lerp(2.4, -1.4, p), 2.55 + Math.sin(localT * 4) * 0.25, -2.9);
      dragonRig.root.rotation.set(0.22, -1.25, Math.sin(localT * 6) * 0.12);
      dragonRig.root.scale.setScalar(0.75);
      dragonRig.leftWingPivot.rotation.z = Math.sin(t * 10) * 0.48;
      dragonRig.rightWingPivot.rotation.z = -Math.sin(t * 10) * 0.48;

      camera.fov = lerp(46, 42, p);
      camera.updateProjectionMatrix();
      camera.position.set(sx * 0.55 - 0.4, 1.75, 5.95 - p * 0.35);
      camera.lookAt(sx * 0.55, 1.45, -1.2);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 12: CLIMAX — ENDER DRAGON DEFEATED BY A MATTRESS =====
    netherGroup.visible = false;
    overworldGroup.visible = false;
    studioGroup.visible = false;
    endGroup.visible = true;
    for (const b of trapBeds) b.visible = false;
    steveEnd.leftLegPivot.rotation.set(0, 0, 0);
    steveEnd.rightLegPivot.rotation.set(0, 0, 0);
    steveEnd.torsoPivot.rotation.set(0, 0, 0);

    scene.background.setHex(0x120b24);
    rimLight.color.setHex(0xa855f7);
    rimLight.intensity = 2.4;

    const exploded = t >= wDefeated;
    const snapPillow = t >= wMattress - 0.18;

    if (!exploded) {
      const p = clamp((t - s12.start) / (wDefeated - s12.start), 0, 1);
      endExplosion.update(-1);
      fallingPillow.group.visible = false;
      endBed.visible = true;
      endBed.position.set(0.55, 0, -0.85);
      endBed.rotation.set(0, -0.32, 0);
      endBed.scale.setScalar(1 + p * 0.18);

      steveEnd.root.visible = true;
      steveEnd.root.position.set(-0.95, 0, -0.45);
      steveEnd.root.rotation.set(0, 0.55, 0);
      steveEnd.rightArmPivot.rotation.set(-1.35, 0, -0.25);
      steveEnd.leftArmPivot.rotation.set(0.25, 0, 0.25);
      steveEnd.setExpression("wild_grin", { mouthOpen: 0 });

      dragonRig.root.visible = true;
      dragonRig.setSpiralEyes(false);
      dragonRig.root.position.set(lerp(2.2, 0.5, p), lerp(3.4, 1.55, p), lerp(-4.5, -1.6, p));
      dragonRig.root.rotation.set(0.28, -0.35, Math.sin(t * 7) * 0.08);
      dragonRig.root.scale.setScalar(0.88);
      dragonRig.leftWingPivot.rotation.z = Math.sin(t * 10) * 0.45;
      dragonRig.rightWingPivot.rotation.z = -Math.sin(t * 10) * 0.45;

      camera.fov = lerp(46, 42, p);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.4, 0.1, p), lerp(1.85, 1.65, p), lerp(5.75, 4.75, p));
      camera.lookAt(0.05, 1.25, -0.9);
    } else if (!snapPillow) {
      const dt = t - wDefeated;
      endBed.visible = false;
      endExplosion.update(dt);
      fallingPillow.group.visible = false;

      steveEnd.root.visible = true;
      steveEnd.root.position.set(-1.1, 0, -0.35);
      steveEnd.leftArmPivot.rotation.set(-2.3, 0, 0.4);
      steveEnd.rightArmPivot.rotation.set(-2.3, 0, -0.4);
      steveEnd.setExpression("wild_grin", { mouthOpen: 0 });

      const launchP = easeOutCubic(clamp(dt / 0.85, 0, 1));
      dragonRig.root.visible = true;
      dragonRig.setSpiralEyes(true);
      dragonRig.root.position.set(lerp(0.5, 1.4, launchP), lerp(1.55, 6.8, launchP), lerp(-1.6, -7.2, launchP));
      dragonRig.root.rotation.set(-launchP * 3.5, launchP * 4.2, launchP * 2.5);
      dragonRig.root.scale.setScalar(lerp(0.85, 0.25, launchP));

      const shake = applyShake(wDefeated, t, 0.35, 0.28);
      camera.fov = 44;
      camera.updateProjectionMatrix();
      camera.position.set(shake.x, 1.85 + shake.y, 5.25);
      camera.lookAt(0.2, 1.45, -1.0);
    } else {
      const dtP = t - (wMattress - 0.18);
      endExplosion.update(-1);
      endBed.visible = false;

      dragonRig.root.visible = true;
      dragonRig.setSpiralEyes(true);
      dragonRig.root.position.set(1.45, 3.35 + dtP * 0.9, -6.2);
      dragonRig.root.rotation.set(dtP * 6, dtP * 7, 0);
      dragonRig.root.scale.setScalar(0.20);

      steveEnd.root.visible = true;
      steveEnd.root.position.set(0, 0, -0.5);
      steveEnd.root.rotation.set(0, 0.08, 0);
      steveEnd.leftArmPivot.rotation.set(0.12, 0, 0.18);
      steveEnd.rightArmPivot.rotation.set(0.12, 0, -0.18);
      steveEnd.headPivot.rotation.set(0, 0, 0);
      steveEnd.setExpression("deadpan", { mouthOpen: 0 });

      const fallP = clamp(dtP / 0.52, 0, 1);
      const landBounce = dtP > 0.52 ? Math.sin(clamp((dtP - 0.52) / 0.22, 0, 1) * Math.PI) : 0;
      fallingPillow.group.visible = true;
      fallingPillow.group.position.set(
        Math.sin(fallP * Math.PI * 2) * 0.16 * (1 - fallP),
        lerp(3.95, 3.12, easeInOutCubic(fallP)) - landBounce * 0.08,
        -0.5
      );
      fallingPillow.group.rotation.set(0, 0.12, Math.sin(fallP * Math.PI * 2) * 0.14 * (1 - fallP));
      fallingPillow.group.scale.set(1 + landBounce * 0.18, 1 - landBounce * 0.22, 1 + landBounce * 0.14);

      camera.fov = 44 - clamp(dtP, 0, 1) * 2.0;
      camera.updateProjectionMatrix();
      camera.position.set(0, 2.05, 5.55 - clamp(dtP, 0, 1) * 0.25);
      camera.lookAt(0, 1.92, -0.5);
    }

    renderer.render(scene, camera);
  }

  window.addEventListener("hf-seek", (e) => {
    const t = e && e.detail ? Number(e.detail.time || 0) : 0;
    renderFrame(t);
  });

  renderFrame(0);
  return { renderFrame };
}
