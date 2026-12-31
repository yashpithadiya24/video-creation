// Episode-local Enriched Glossy Vinyl-Toy Miniature Rigs for `gta-maniac-cop-glitch`.
// Follows style/style-neon-diorama.md + style/visual-keywords.md (CPU-safe PBR + HDRI + Bevels + Rim + Contact AO).
// Leaves Minecraft shared/three/* untouched.

import * as THREE from "three";
import { VinylFaceController } from "./VinylFaceCanvas.js";
import {
  createBeveledBoxGeometry,
  createContactShadowDisc,
  createFresnelRimMesh,
  getBlueprintTableTextures,
} from "./VisualEnrichment.js";

const INK_COLOR = 0x1a1a1a;
const OUTLINE_SCALE = 1.055;

export const MAT_PRESETS = {
  vinyl: { roughness: 0.24, metalness: 0.06, envMapIntensity: 1.2 },
  vinylMatte: { roughness: 0.42, metalness: 0.04, envMapIntensity: 0.85 },
  fabric: { roughness: 0.86, metalness: 0.02, envMapIntensity: 0.38 },
  rubber: { roughness: 0.92, metalness: 0.04, envMapIntensity: 0.25 },
  chrome: { roughness: 0.16, metalness: 0.90, envMapIntensity: 1.45 },
  glass: { roughness: 0.09, metalness: 0.36, envMapIntensity: 1.75 },
  gold: { roughness: 0.20, metalness: 0.86, envMapIntensity: 1.45 },
  asphalt: { roughness: 0.88, metalness: 0.04, envMapIntensity: 0.45 },
};

export function createDioramaPbrMat(colorHex, opts = {}) {
  const {
    roughness = 0.32,
    metalness = 0.08,
    envMapIntensity = 1.05,
    map = null,
    normalMap = null,
    normalScale = null,
    roughnessMap = null,
    emissive = 0x000000,
    emissiveIntensity = 0.0,
    transparent = false,
    opacity = 1.0,
  } = opts;
  const params = {
    color: colorHex,
    roughness,
    metalness,
    envMapIntensity,
    emissive,
    emissiveIntensity,
    transparent,
    opacity,
  };
  if (map) params.map = map;
  if (normalMap) {
    params.normalMap = normalMap;
    params.normalScale = normalScale || new THREE.Vector2(0.8, 0.8);
  }
  if (roughnessMap) params.roughnessMap = roughnessMap;
  return new THREE.MeshStandardMaterial(params);
}

// Backwards-compatible alias while upgrading hero surfaces to full PBR + HDRI
export function createDioramaToonMat(colorHex, opts = {}) {
  return createDioramaPbrMat(colorHex, opts);
}

export function createInkedBox(size, colorHex, outlineScale = OUTLINE_SCALE, opts = {}) {
  const [w, h, d] = size;
  const bevel = opts.bevel !== undefined ? opts.bevel : 0.036;
  const group = new THREE.Group();
  const geo = createBeveledBoxGeometry(w, h, d, bevel, opts.bevelSegments || 2);
  const mat = createDioramaPbrMat(colorHex, opts);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  group.add(mesh);

  const outlineGeo = createBeveledBoxGeometry(
    w * outlineScale,
    h * outlineScale,
    d * outlineScale,
    bevel * outlineScale,
    1
  );
  const outlineMat = new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide });
  group.add(new THREE.Mesh(outlineGeo, outlineMat));

  if (opts.rimColor !== undefined) {
    group.add(
      createFresnelRimMesh(geo, opts.rimColor, opts.rimIntensity ?? 0.68, opts.rimPower ?? 2.5, 1.012)
    );
  }
  return { group, mesh, material: mat, geometry: geo };
}

export function createInkedCylinder(rTop, rBot, h, segs, colorHex, outlineScale = 1.06, opts = {}) {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  const mat = createDioramaPbrMat(colorHex, opts);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  group.add(mesh);

  const oGeo = new THREE.CylinderGeometry(rTop * outlineScale, rBot * outlineScale, h * outlineScale, segs);
  const oMat = new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide });
  group.add(new THREE.Mesh(oGeo, oMat));

  if (opts.rimColor !== undefined) {
    group.add(
      createFresnelRimMesh(geo, opts.rimColor, opts.rimIntensity ?? 0.62, opts.rimPower ?? 2.5, 1.014)
    );
  }
  return { group, mesh, material: mat, geometry: geo };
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
  const tire = createInkedCylinder(radius, radius, width, 14, 0x16181d, 1.07, MAT_PRESETS.rubber);
  tire.group.rotation.z = Math.PI / 2;
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 10),
    createDioramaPbrMat(0xe2e8f0, MAT_PRESETS.chrome)
  );
  rim.rotation.z = Math.PI / 2;
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.05, radius * 0.9, 0.06),
    createDioramaPbrMat(0x1f2937, MAT_PRESETS.vinylMatte)
  );
  pivot.add(tire.group, rim, bar);
  return pivot;
}

export function createVinylCopCar() {
  const root = new THREE.Group();
  root.name = "rig-mini_cop_car";

  // Tight ground Contact Shadow / AO disc underneath tires
  const contactShadow = createContactShadowDisc(1.12, 1.60, 0.58);
  root.add(contactShadow);

  // Separate sprung bodyGroup for secondary suspension lag & squash/stretch
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const chassis = createInkedBox([1.26, 0.42, 2.38], 0x121926, 1.045, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.05,
    rimColor: 0x00e5ff,
    rimIntensity: 0.58,
  });
  chassis.group.position.set(0, 0.44, 0);

  const whiteDoors = createInkedBox([1.30, 0.40, 1.02], 0xf8fafc, 1.03, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.04,
  });
  whiteDoors.group.position.set(0, 0.45, 0.02);

  const cabin = createInkedBox([1.10, 0.46, 1.18], 0xf8fafc, 1.045, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.055,
    rimColor: 0x00e5ff,
    rimIntensity: 0.48,
  });
  cabin.group.position.set(0, 0.86, -0.06);

  const windshield = createInkedBox([0.96, 0.34, 0.08], 0x38bdf8, 1.04, {
    ...MAT_PRESETS.glass,
    bevel: 0,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.35,
  });
  windshield.group.position.set(0, 0.86, 0.54);

  const rearGlass = createInkedBox([0.94, 0.30, 0.08], 0x1e293b, 1.04, {
    ...MAT_PRESETS.glass,
    bevel: 0,
  });
  rearGlass.group.position.set(0, 0.86, -0.66);

  // Heavy chrome front push-bar bumper (distinct metalness/roughness contrast)
  const bumper = createInkedBox([1.12, 0.24, 0.16], 0x94a3b8, 1.05, {
    ...MAT_PRESETS.chrome,
    bevel: 0.025,
  });
  bumper.group.position.set(0, 0.36, 1.24);

  const headlightL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.14, 0.08),
    new THREE.MeshBasicMaterial({ color: 0xfff3a1 })
  );
  headlightL.position.set(-0.38, 0.48, 1.21);
  const headlightR = headlightL.clone();
  headlightR.position.x = 0.38;

  // Flashing siren lightbar (#FF2E5B red + #00E5FF cyan)
  const barBase = createInkedBox([0.84, 0.08, 0.22], 0x1e293b, 1.05, {
    ...MAT_PRESETS.chrome,
    bevel: 0,
  });
  barBase.group.position.set(0, 1.14, 0.0);
  const sirenRedMat = new THREE.MeshBasicMaterial({ color: 0xff2e5b });
  const sirenCyanMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
  const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.20), sirenRedMat);
  sirenRed.position.set(-0.22, 1.24, 0.0);
  const sirenCyan = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.20), sirenCyanMat);
  sirenCyan.position.set(0.22, 1.24, 0.0);
  const glowRed = makeGlowSprite("rgba(255,46,91,0.95)", "rgba(255,46,91,0.36)", 2.1);
  glowRed.position.set(-0.26, 1.28, 0.1);
  const glowCyan = makeGlowSprite("rgba(0,229,255,0.95)", "rgba(0,229,255,0.36)", 2.1);
  glowCyan.position.set(0.26, 1.28, 0.1);

  // Subtle rear radio antenna for crisp Secondary Motion (t - 0.08s lag)
  const antennaPivot = new THREE.Group();
  antennaPivot.position.set(-0.46, 0.65, -1.02);
  const whip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.025, 0.92, 6),
    createDioramaPbrMat(0x94a3b8, MAT_PRESETS.chrome)
  );
  whip.position.y = 0.46;
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff })
  );
  tip.position.y = 0.92;
  antennaPivot.add(whip, tip);

  // Toggleable angry glowing red eyebrows on windshield (Shot 6+ psycho cops!)
  const angryBrows = new THREE.Group();
  const browMat = new THREE.MeshBasicMaterial({ color: 0xff1e3c });
  const browL = createInkedBox([0.42, 0.10, 0.08], 0xff1e3c, 1.08, {
    bevel: 0,
    emissive: 0xff1e3c,
    emissiveIntensity: 0.75,
  });
  browL.group.position.set(-0.24, 0.96, 0.62);
  browL.group.rotation.z = -0.34;
  const browR = createInkedBox([0.42, 0.10, 0.08], 0xff1e3c, 1.08, {
    bevel: 0,
    emissive: 0xff1e3c,
    emissiveIntensity: 0.75,
  });
  browR.group.position.set(0.24, 0.96, 0.62);
  browR.group.rotation.z = 0.34;
  const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), browMat);
  pupilL.position.set(-0.24, 0.80, 0.60);
  const pupilR = pupilL.clone();
  pupilR.position.x = 0.24;
  angryBrows.add(browL.group, browR.group, pupilL, pupilR);
  angryBrows.visible = false;

  bodyGroup.add(
    chassis.group, whiteDoors.group, cabin.group, windshield.group, rearGlass.group,
    bumper.group, headlightL, headlightR, barBase.group, sirenRed, sirenCyan,
    glowRed, glowCyan, antennaPivot, angryBrows
  );

  // Toggleable roof sweat drop (mounted directly on root so upside-down s11 coordinates stay exact)
  const roofSweat = new THREE.Group();
  const dropGeo = new THREE.SphereGeometry(0.20, 12, 10);
  const dropMat = createDioramaPbrMat(0x64d2ff, {
    roughness: 0.12,
    metalness: 0.15,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
  });
  const dropOut = new THREE.Mesh(dropGeo, new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide }));
  dropOut.scale.setScalar(1.12);
  roofSweat.add(new THREE.Mesh(dropGeo, dropMat), dropOut);
  roofSweat.scale.set(0.95, 1.35, 0.95);
  roofSweat.position.set(0.98, 0.42, -0.58);
  roofSweat.visible = false;
  root.add(roofSweat);

  const wheels = [];
  for (const [wx, wz] of [[-0.68, 0.72], [0.68, 0.72], [-0.68, -0.72], [0.68, -0.72]]) {
    const w = makeWheel(0.24, 0.16);
    w.position.set(wx, 0.24, wz);
    root.add(w);
    wheels.push(w);
  }

  return {
    root,
    bodyGroup,
    antennaPivot,
    contactShadow,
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
    applySuspension(pitch = 0, roll = 0, heave = 0, squashY = 1.0) {
      const invSqrt = 1.0 / Math.sqrt(Math.max(0.55, squashY));
      bodyGroup.position.y = heave;
      bodyGroup.rotation.x = pitch;
      bodyGroup.rotation.z = roll;
      bodyGroup.scale.set(invSqrt, squashY, invSqrt);
    },
  };
}

export function createVinylSportsCar() {
  const root = new THREE.Group();
  root.name = "rig-mini_sports_car";

  const contactShadow = createContactShadowDisc(1.12, 1.56, 0.58);
  root.add(contactShadow);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Glossy neon-magenta 90s vinyl coupe (#FF2E93) with beveled edges & Fresnel rim
  const lower = createInkedBox([1.28, 0.36, 2.32], 0xff2e93, 1.045, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.055,
    rimColor: 0xff7ec3,
    rimIntensity: 0.72,
    emissive: 0x3b0520,
    emissiveIntensity: 0.28,
  });
  lower.group.position.set(0, 0.40, 0);

  const cabin = createInkedBox([1.02, 0.38, 1.08], 0xd61f7a, 1.045, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.055,
    rimColor: 0x00e5ff,
    rimIntensity: 0.52,
  });
  cabin.group.position.set(0, 0.74, -0.14);

  const windshield = createInkedBox([0.92, 0.28, 0.10], 0x00e5ff, 1.04, {
    ...MAT_PRESETS.glass,
    bevel: 0,
    emissive: 0x005b73,
    emissiveIntensity: 0.38,
  });
  windshield.group.position.set(0, 0.74, 0.42);

  // Rear wing spoiler with metallic gold foil
  const wingPivot = new THREE.Group();
  wingPivot.position.set(0, 0.68, -1.04);
  const wingL = createInkedBox([0.10, 0.24, 0.14], 0x1a1a1a, 1.05, { ...MAT_PRESETS.chrome, bevel: 0 });
  wingL.group.position.set(-0.42, 0, 0);
  const wingR = createInkedBox([0.10, 0.24, 0.14], 0x1a1a1a, 1.05, { ...MAT_PRESETS.chrome, bevel: 0 });
  wingR.group.position.set(0.42, 0, 0);
  const wingTop = createInkedBox([1.22, 0.08, 0.28], 0xf5c428, 1.05, { ...MAT_PRESETS.gold, bevel: 0 });
  wingTop.group.position.set(0, 0.14, 0);
  wingPivot.add(wingL.group, wingR.group, wingTop.group);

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

  const headGlow = makeGlowSprite("rgba(255,46,147,0.68)", "rgba(255,46,147,0.22)", 2.35);
  headGlow.position.set(0, 0.52, -1.25);

  bodyGroup.add(lower.group, cabin.group, windshield.group, wingPivot, headL, headR, tailBar, headGlow);

  const wheels = [];
  for (const [wx, wz] of [[-0.68, 0.70], [0.68, 0.70], [-0.68, -0.70], [0.68, -0.70]]) {
    const w = makeWheel(0.22, 0.16);
    w.position.set(wx, 0.22, wz);
    root.add(w);
    wheels.push(w);
  }

  return {
    root,
    bodyGroup,
    wingPivot,
    contactShadow,
    wheels,
    spinWheels(angle) {
      for (const w of wheels) w.rotation.x = angle;
    },
    applySuspension(pitch = 0, roll = 0, heave = 0, squashY = 1.0) {
      const invSqrt = 1.0 / Math.sqrt(Math.max(0.55, squashY));
      bodyGroup.position.y = heave;
      bodyGroup.rotation.x = pitch;
      bodyGroup.rotation.z = roll;
      bodyGroup.scale.set(invSqrt, squashY, invSqrt);
    },
  };
}

export function createVinylDevRig(initialExpression = "deadpan") {
  const root = new THREE.Group();
  root.name = "rig-vinyl_dev";

  const contactShadow = createContactShadowDisc(0.76, 0.64, 0.54);
  root.add(contactShadow);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.20, 0.78, 0);
  const legL = createInkedBox([0.28, 0.78, 0.30], 0x1e293b, OUTLINE_SCALE, { ...MAT_PRESETS.fabric, bevel: 0.025 });
  legL.group.position.set(0, -0.39, 0);
  leftLegPivot.add(legL.group);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.20, 0.78, 0);
  const legR = createInkedBox([0.28, 0.78, 0.30], 0x1e293b, OUTLINE_SCALE, { ...MAT_PRESETS.fabric, bevel: 0.025 });
  legR.group.position.set(0, -0.39, 0);
  rightLegPivot.add(legR.group);
  root.add(rightLegPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.78, 0);
  const torso = createInkedBox([0.78, 0.90, 0.46], 0x3b82f6, OUTLINE_SCALE, {
    ...MAT_PRESETS.fabric,
    bevel: 0.04,
    rimColor: 0x00e5ff,
    rimIntensity: 0.36,
  });
  torso.group.position.set(0, 0.45, 0);
  torsoPivot.add(torso.group);
  root.add(torsoPivot);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.54, 0.80, 0);
  const armL = createInkedBox([0.24, 0.78, 0.24], 0x2563eb, OUTLINE_SCALE, { ...MAT_PRESETS.fabric, bevel: 0.025 });
  armL.group.position.set(0, -0.39, 0);
  leftArmPivot.add(armL.group);
  torsoPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.54, 0.80, 0);
  const armR = createInkedBox([0.24, 0.78, 0.24], 0x2563eb, OUTLINE_SCALE, { ...MAT_PRESETS.fabric, bevel: 0.025 });
  armR.group.position.set(0, -0.39, 0);
  const rightHand = new THREE.Group();
  rightHand.position.set(0, -0.78, 0);
  rightArmPivot.add(armR.group, rightHand);
  torsoPivot.add(rightArmPivot);

  // Oversized 1.3x beveled glossy vinyl head + Fresnel rim
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.94, 0);
  const headBox = createInkedBox([1.14, 1.12, 1.10], 0xf5f2ee, 1.055, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.045,
    rimColor: 0xfff1d0,
    rimIntensity: 0.46,
  });
  headBox.group.position.set(0, 0.56, 0);
  headPivot.add(headBox.group);

  const faceCtrl = new VinylFaceController(initialExpression);
  // Sized 1.00 x 0.98 so it sits cleanly inside the flat front face of the beveled head
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.00, 0.98),
    new THREE.MeshBasicMaterial({ map: faceCtrl.texture, transparent: true })
  );
  facePlane.position.set(0, 0.56, 0.55 + 0.004);
  headPivot.add(facePlane);
  torsoPivot.add(headPivot);

  // Metallic gold wrench prop (Shot 8)
  const wrench = new THREE.Group();
  const wHandle = createInkedBox([0.14, 0.78, 0.12], 0xf5c428, 1.06, { ...MAT_PRESETS.gold, bevel: 0 });
  wHandle.group.position.set(0, 0.35, 0.18);
  const wHead = createInkedBox([0.38, 0.24, 0.14], 0xfde047, 1.06, { ...MAT_PRESETS.gold, bevel: 0.02 });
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
    contactShadow,
    extras: { wrench },
    setExpression(expr, opts = {}) {
      faceCtrl.update(expr, opts);
      wrench.visible = Boolean(opts.wrench);
    },
  };
}

export function createBlueprintTable() {
  const { map, roughnessMap, normalMap } = getBlueprintTableTextures();
  const geo = new THREE.PlaneGeometry(54, 48);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    map,
    roughnessMap,
    normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.72,
    metalness: 0.24,
    envMapIntensity: 1.15,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.position.y = 0;
  return mesh;
}

export function createThumbtackPin(x, z, colorHex = 0xff2e5b) {
  const g = new THREE.Group();
  g.add(createContactShadowDisc(0.36, 0.36, 0.52));
  const needle = createInkedCylinder(0.04, 0.02, 0.36, 8, 0xd1d5db, 1.04, MAT_PRESETS.chrome);
  needle.group.position.y = 0.18;
  const cap = createInkedCylinder(0.22, 0.18, 0.18, 12, colorHex, 1.06, {
    ...MAT_PRESETS.vinyl,
    emissive: colorHex,
    emissiveIntensity: 0.36,
  });
  cap.group.position.y = 0.42;
  const glow = makeGlowSprite("rgba(255,46,91,0.85)", "rgba(255,46,91,0.24)", 1.45);
  glow.position.y = 0.48;
  g.add(needle.group, cap.group, glow);
  g.position.set(x, 0, z);
  return g;
}

export function createConspiracyString(points, colorHex = 0xff2e5b) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], Math.max(0.18, p[1]), p[2])));
  const geo = new THREE.TubeGeometry(curve, 48, 0.055, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.25,
    metalness: 0.08,
    emissive: colorHex,
    emissiveIntensity: 0.65,
  });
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
