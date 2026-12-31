// Episode-local Glossy Vinyl-Toy Miniature Rigs for `gta-maniac-cop-glitch`.
// Follows style/style-neon-diorama.md; leaves Minecraft shared/three/* untouched.

import * as THREE from "three";
import { VinylFaceController } from "./VinylFaceCanvas.js";

const INK_COLOR = 0x1a1a1a;
const OUTLINE_SCALE = 1.055;

let sharedToonGrad = null;

export function getDioramaToonGradient() {
  if (sharedToonGrad) return sharedToonGrad;
  const data = new Uint8Array([
    86, 92, 118, 255,
    176, 178, 192, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedToonGrad = tex;
  return tex;
}

export function createDioramaToonMat(colorHex, opts = {}) {
  return new THREE.MeshToonMaterial({
    color: colorHex,
    gradientMap: getDioramaToonGradient(),
    ...opts,
  });
}

export function createInkedBox(size, colorHex, outlineScale = OUTLINE_SCALE) {
  const [w, h, d] = size;
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = createDioramaToonMat(colorHex);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const outlineGeo = new THREE.BoxGeometry(w * outlineScale, h * outlineScale, d * outlineScale);
  const outlineMat = new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide });
  group.add(new THREE.Mesh(outlineGeo, outlineMat));
  return { group, mesh, material: mat };
}

export function createInkedCylinder(rTop, rBot, h, segs, colorHex, outlineScale = 1.06) {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  const mat = createDioramaToonMat(colorHex);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const oGeo = new THREE.CylinderGeometry(rTop * outlineScale, rBot * outlineScale, h * outlineScale, segs);
  const oMat = new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide });
  group.add(new THREE.Mesh(oGeo, oMat));
  return { group, mesh, material: mat };
}

export function makeGlowSprite(innerRgba, midRgba, scale = 2.0) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.42, midRgba);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  sp.scale.set(scale, scale, 1);
  return sp;
}

function makeWheel(radius = 0.24, width = 0.16) {
  const pivot = new THREE.Group();
  const tire = createInkedCylinder(radius, radius, width, 12, 0x18181b, 1.07);
  tire.group.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 8),
    createDioramaToonMat(0xe2e8f0)
  );
  rim.rotation.z = Math.PI / 2;
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.05, radius * 0.9, 0.06),
    new THREE.MeshBasicMaterial({ color: 0x1f2937 })
  );
  pivot.add(tire.group, rim, bar);
  return pivot;
}

export function createVinylCopCar() {
  const root = new THREE.Group();
  root.name = "rig-mini_cop_car";

  // Chunky black-and-white stylized vinyl cruiser (+Z = front)
  const chassis = createInkedBox([1.26, 0.42, 2.38], 0x111827, 1.045);
  chassis.group.position.set(0, 0.44, 0);
  const whiteDoors = createInkedBox([1.30, 0.40, 1.02], 0xf8fafc, 1.03);
  whiteDoors.group.position.set(0, 0.45, 0.02);
  const cabin = createInkedBox([1.10, 0.46, 1.18], 0xf8fafc, 1.045);
  cabin.group.position.set(0, 0.86, -0.06);
  const windshield = createInkedBox([0.96, 0.34, 0.08], 0x38bdf8, 1.04);
  windshield.group.position.set(0, 0.86, 0.54);
  const rearGlass = createInkedBox([0.94, 0.30, 0.08], 0x1e293b, 1.04);
  rearGlass.group.position.set(0, 0.86, -0.66);

  // Heavy front push-bar bumper (unmistakable cop car read)
  const bumper = createInkedBox([1.12, 0.24, 0.16], 0x64748b, 1.05);
  bumper.group.position.set(0, 0.36, 1.24);
  const headlightL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.14, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xfff3a1 })
  );
  headlightL.position.set(-0.38, 0.48, 1.21);
  const headlightR = headlightL.clone();
  headlightR.position.x = 0.38;

  // Flashing siren lightbar (#FF2E5B red + #00E5FF cyan)
  const barBase = createInkedBox([0.84, 0.08, 0.22], 0x1e293b, 1.05);
  barBase.group.position.set(0, 1.14, 0.0);
  const sirenRedMat = new THREE.MeshBasicMaterial({ color: 0xff2e5b });
  const sirenCyanMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
  const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.20), sirenRedMat);
  sirenRed.position.set(-0.22, 1.24, 0.0);
  const sirenCyan = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.20), sirenCyanMat);
  sirenCyan.position.set(0.22, 1.24, 0.0);
  const glowRed = makeGlowSprite("rgba(255,46,91,0.95)", "rgba(255,46,91,0.35)", 1.9);
  glowRed.position.set(-0.26, 1.28, 0.1);
  const glowCyan = makeGlowSprite("rgba(0,229,255,0.95)", "rgba(0,229,255,0.35)", 1.9);
  glowCyan.position.set(0.26, 1.28, 0.1);

  // Toggleable angry glowing red eyebrows on windshield (Shot 6+ psycho cops!)
  const angryBrows = new THREE.Group();
  const browMat = new THREE.MeshBasicMaterial({ color: 0xff1e3c });
  const browL = createInkedBox([0.42, 0.10, 0.08], 0xff1e3c, 1.08);
  browL.group.position.set(-0.24, 0.96, 0.62);
  browL.group.rotation.z = -0.34;
  const browR = createInkedBox([0.42, 0.10, 0.08], 0xff1e3c, 1.08);
  browR.group.position.set(0.24, 0.96, 0.62);
  browR.group.rotation.z = 0.34;
  const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), browMat);
  pupilL.position.set(-0.24, 0.80, 0.60);
  const pupilR = pupilL.clone();
  pupilR.position.x = 0.24;
  angryBrows.add(browL.group, browR.group, pupilL, pupilR);
  angryBrows.visible = false;

  // Toggleable roof sweat drop (Shot 11 upside-down palm tree gag!)
  const roofSweat = new THREE.Group();
  const dropGeo = new THREE.SphereGeometry(0.20, 12, 10);
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x64d2ff });
  const dropOut = new THREE.Mesh(dropGeo, new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide }));
  dropOut.scale.setScalar(1.12);
  roofSweat.add(new THREE.Mesh(dropGeo, dropMat), dropOut);
  roofSweat.scale.set(0.95, 1.35, 0.95);
  roofSweat.position.set(0.98, 0.42, -0.58);
  roofSweat.visible = false;

  root.add(
    chassis.group, whiteDoors.group, cabin.group, windshield.group, rearGlass.group,
    bumper.group, headlightL, headlightR, barBase.group, sirenRed, sirenCyan,
    glowRed, glowCyan, angryBrows, roofSweat
  );

  const wheels = [];
  for (const [wx, wz] of [[-0.68, 0.72], [0.68, 0.72], [-0.68, -0.72], [0.68, -0.72]]) {
    const w = makeWheel(0.24, 0.16);
    w.position.set(wx, 0.24, wz);
    root.add(w);
    wheels.push(w);
  }

  return {
    root,
    wheels,
    angryBrows,
    roofSweat,
    setSirens(phase) {
      const redOn = Math.floor(phase * 2) % 2 === 0;
      sirenRedMat.color.setHex(redOn ? 0xff2e5b : 0x551020);
      sirenCyanMat.color.setHex(redOn ? 0x003344 : 0x00e5ff);
      glowRed.visible = redOn;
      glowCyan.visible = !redOn;
    },
    spinWheels(angle) {
      for (const w of wheels) w.rotation.x = angle;
    },
  };
}

export function createVinylSportsCar() {
  const root = new THREE.Group();
  root.name = "rig-mini_sports_car";

  // Glossy neon-magenta 90s vinyl coupe (#FF2E93)
  const lower = createInkedBox([1.28, 0.36, 2.32], 0xff2e93, 1.045);
  lower.group.position.set(0, 0.40, 0);
  const cabin = createInkedBox([1.02, 0.38, 1.08], 0xd61f7a, 1.045);
  cabin.group.position.set(0, 0.74, -0.14);
  const windshield = createInkedBox([0.92, 0.28, 0.10], 0x00e5ff, 1.04);
  windshield.group.position.set(0, 0.74, 0.42);
  // Iconic rear wing spoiler
  const wingL = createInkedBox([0.10, 0.24, 0.14], 0x1a1a1a, 1.05);
  wingL.group.position.set(-0.42, 0.68, -1.04);
  const wingR = createInkedBox([0.10, 0.24, 0.14], 0x1a1a1a, 1.05);
  wingR.group.position.set(0.42, 0.68, -1.04);
  const wingTop = createInkedBox([1.22, 0.08, 0.28], 0xf5c428, 1.05);
  wingTop.group.position.set(0, 0.82, -1.04);

  const headL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.12, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xfff3a1 })
  );
  headL.position.set(-0.38, 0.46, 1.18);
  const headR = headL.clone();
  headR.position.x = 0.38;
  const tailBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.10, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xff2e5b })
  );
  tailBar.position.set(0, 0.46, -1.18);

  const headGlow = makeGlowSprite("rgba(255,46,147,0.6)", "rgba(255,46,147,0.18)", 2.2);
  headGlow.position.set(0, 0.52, -1.25);

  root.add(lower.group, cabin.group, windshield.group, wingL.group, wingR.group, wingTop.group, headL, headR, tailBar, headGlow);

  const wheels = [];
  for (const [wx, wz] of [[-0.68, 0.70], [0.68, 0.70], [-0.68, -0.70], [0.68, -0.70]]) {
    const w = makeWheel(0.22, 0.16);
    w.position.set(wx, 0.22, wz);
    root.add(w);
    wheels.push(w);
  }

  return {
    root,
    wheels,
    spinWheels(angle) {
      for (const w of wheels) w.rotation.x = angle;
    },
  };
}

export function createVinylDevRig(initialExpression = "deadpan") {
  const root = new THREE.Group();
  root.name = "rig-vinyl_dev";

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.20, 0.78, 0);
  const legL = createInkedBox([0.28, 0.78, 0.30], 0x1e293b);
  legL.group.position.set(0, -0.39, 0);
  leftLegPivot.add(legL.group);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.20, 0.78, 0);
  const legR = createInkedBox([0.28, 0.78, 0.30], 0x1e293b);
  legR.group.position.set(0, -0.39, 0);
  rightLegPivot.add(legR.group);
  root.add(rightLegPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);
  const torso = createInkedBox([0.78, 0.90, 0.46], 0x3b82f6);
  torso.group.position.set(0, 0.45, 0);
  torsoPivot.add(torso.group);
  root.add(torsoPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.54, 0.80, 0);
  const armL = createInkedBox([0.24, 0.78, 0.24], 0x2563eb);
  armL.group.position.set(0, -0.39, 0);
  leftArmPivot.add(armL.group);
  torsoPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.54, 0.80, 0);
  const armR = createInkedBox([0.24, 0.78, 0.24], 0x2563eb);
  armR.group.position.set(0, -0.39, 0);
  const rightHand = new THREE.Group();
  rightHand.position.set(0, -0.78, 0);
  rightArmPivot.add(armR.group, rightHand);
  torsoPivot.add(rightArmPivot);

  // Oversized 1.3x rounded vinyl head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.94, 0);
  const headBox = createInkedBox([1.14, 1.12, 1.10], 0xf5f2ee, 1.055);
  headBox.group.position.set(0, 0.56, 0);
  headPivot.add(headBox.group);

  const faceCtrl = new VinylFaceController(initialExpression);
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 1.06),
    new THREE.MeshBasicMaterial({ map: faceCtrl.texture, transparent: true })
  );
  facePlane.position.set(0, 0.56, 0.55 + 0.004);
  headPivot.add(facePlane);
  torsoPivot.add(headPivot);

  // Optional glowing gold wrench prop (Shot 8)
  const wrench = new THREE.Group();
  const wHandle = createInkedBox([0.14, 0.78, 0.12], 0xf5c428, 1.06);
  wHandle.group.position.set(0, 0.35, 0.18);
  const wHead = createInkedBox([0.38, 0.24, 0.14], 0xfde047, 1.06);
  wHead.group.position.set(0, 0.76, 0.18);
  wrench.add(wHandle.group, wHead.group);
  wrench.visible = false;
  rightHand.add(wrench);

  return {
    root,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    extras: { wrench },
    setExpression(expr, opts = {}) {
      faceCtrl.update(expr, opts);
      wrench.visible = Boolean(opts.wrench);
    },
  };
}

export function createBlueprintTable() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#0D1117";
  ctx.fillRect(0, 0, 1024, 1024);

  // Minor grid lines
  ctx.strokeStyle = "rgba(31, 41, 55, 0.9)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 1024; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Major blueprint lines
  ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Concentric detective evidence target arcs
  ctx.strokeStyle = "rgba(255, 46, 91, 0.25)";
  ctx.lineWidth = 4;
  for (const [cx, cy, r] of [[320, 520, 150], [320, 520, 210], [720, 420, 130], [720, 680, 160]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);

  const geo = new THREE.PlaneGeometry(54, 48);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.72,
    metalness: 0.12,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.position.y = 0;
  return mesh;
}

export function createThumbtackPin(x, z, colorHex = 0xff2e5b) {
  const g = new THREE.Group();
  const needle = createInkedCylinder(0.04, 0.02, 0.36, 8, 0xe2e8f0, 1.04);
  needle.group.position.y = 0.18;
  const cap = createInkedCylinder(0.22, 0.18, 0.18, 12, colorHex, 1.06);
  cap.group.position.y = 0.42;
  const glow = makeGlowSprite("rgba(255,46,91,0.8)", "rgba(255,46,91,0.22)", 1.35);
  glow.position.y = 0.48;
  g.add(needle.group, cap.group, glow);
  g.position.set(x, 0, z);
  return g;
}

export function createConspiracyString(points, colorHex = 0xff2e5b) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], Math.max(0.18, p[1]), p[2])));
  const geo = new THREE.TubeGeometry(curve, 48, 0.055, 8, false);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  const mesh = new THREE.Mesh(geo, mat);
  const totalIndices = geo.index ? geo.index.count : geo.attributes.position.count;
  return {
    mesh,
    setProgress(p) {
      const clamped = Math.max(0, Math.min(1, p));
      geo.setDrawRange(0, Math.floor(totalIndices * clamped));
    },
  };
}
