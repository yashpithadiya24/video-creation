import * as THREE from "three";
import { FaceTextureController } from "./FaceCanvas.js";

const INK_COLOR = 0x1a1a1a;
const DEFAULT_OUTLINE_SCALE = 1.06;

let sharedGradientMap = null;

export function getToonGradientMap() {
  if (sharedGradientMap) return sharedGradientMap;
  const data = new Uint8Array([
    82, 82, 95, 255,
    170, 170, 180, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedGradientMap = tex;
  return tex;
}

export function createToonMaterial(colorHex, opts = {}) {
  return new THREE.MeshToonMaterial({
    color: colorHex,
    gradientMap: getToonGradientMap(),
    ...opts,
  });
}

export function createInkedBox(size, colorHex, outlineScale = DEFAULT_OUTLINE_SCALE) {
  const [w, h, d] = size;
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = createToonMaterial(colorHex);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const outlineGeo = new THREE.BoxGeometry(
    w * outlineScale,
    h * outlineScale,
    d * outlineScale
  );
  const outlineMat = new THREE.MeshBasicMaterial({
    color: INK_COLOR,
    side: THREE.BackSide,
  });
  const outlineMesh = new THREE.Mesh(outlineGeo, outlineMat);
  group.add(outlineMesh);

  return { group, mesh, outlineMesh, material: mat };
}

export const CHARACTER_SPECS = {
  steve: {
    head: [1.08, 1.08, 1.08],
    torso: [0.75, 0.95, 0.42],
    arm: [0.24, 0.85, 0.24],
    leg: [0.28, 0.85, 0.28],
    colors: { face: 0xf5f5f5, hair: 0x3b2618, torso: 0x18a8b8, legs: 0x2b3a67 },
  },
  markus: {
    head: [1.12, 1.12, 1.12],
    torso: [0.8, 0.92, 0.46],
    arm: [0.24, 0.82, 0.24],
    leg: [0.28, 0.82, 0.28],
    colors: { face: 0xf5f5f5, torso: 0x2e3440, legs: 0x1f242d, accessory: 0x111111 },
  },
  c418: {
    head: [1.08, 1.08, 1.08],
    torso: [0.76, 0.94, 0.44],
    arm: [0.23, 0.84, 0.23],
    leg: [0.27, 0.84, 0.27],
    colors: { face: 0xf5f5f5, torso: 0x334155, legs: 0x1e293b, accessory: 0xe11d48 },
  },
  villager: {
    head: [0.98, 1.18, 0.98],
    torso: [0.78, 1.0, 0.50],
    arm: [0.25, 0.78, 0.25],
    leg: [0.28, 0.82, 0.28],
    colors: { face: 0xf5f5f5, torso: 0x8c6239, legs: 0x5c4033 },
  },
  enderman: {
    head: [0.92, 0.92, 0.92],
    torso: [0.58, 1.05, 0.36],
    arm: [0.16, 1.55, 0.16],
    leg: [0.18, 1.65, 0.18],
    colors: { face: 0x111116, torso: 0x111116, legs: 0x111116 },
  },
  pink_pig: {
    head: [0.80, 0.80, 0.80],
    torso: [0.75, 0.65, 1.15],
    arm: [0.22, 0.45, 0.22],
    leg: [0.22, 0.45, 0.22],
    colors: { face: 0xf48fb1, torso: 0xf48fb1, legs: 0xf06292 },
  },
  pink_sheep: {
    head: [0.76, 0.76, 0.82],
    torso: [0.96, 0.88, 1.28],
    arm: [0.24, 0.52, 0.24],
    leg: [0.24, 0.52, 0.24],
    colors: { face: 0xf48fb1, torso: 0xf48fb1, legs: 0xf9a8d4 },
  },
  blue_axolotl: {
    head: [0.78, 0.56, 0.66],
    torso: [0.64, 0.42, 0.96],
    arm: [0.16, 0.26, 0.16],
    leg: [0.16, 0.26, 0.16],
    colors: { face: 0x38bdf8, torso: 0x38bdf8, legs: 0x1d4ed8 },
  },
  baby_zombie_villager: {
    head: [0.92, 1.08, 0.92],
    torso: [0.62, 0.76, 0.38],
    arm: [0.20, 0.64, 0.20],
    leg: [0.22, 0.56, 0.22],
    colors: { face: 0x65a30d, torso: 0x785236, legs: 0x4d7c0f },
  },
  creeper_pig: {
    head: [0.90, 0.90, 0.90],
    torso: [0.56, 1.2, 0.42],
    arm: [0.24, 0.48, 0.24],
    leg: [0.24, 0.48, 0.24],
    colors: { face: 0x2ecc71, torso: 0x2ecc71, legs: 0x1e6f3d },
  },
  blub: {
    head: [0.68, 0.68, 0.68],
    torso: [0.5, 0.45, 0.6],
    arm: [0.16, 0.25, 0.16],
    leg: [0.16, 0.25, 0.16],
    colors: { face: 0x38bdf8, torso: 0x38bdf8, legs: 0x7dd3fc },
  },
  giant_zombie: {
    head: [1.08, 1.08, 1.08],
    torso: [0.75, 0.95, 0.42],
    arm: [0.24, 0.85, 0.24],
    leg: [0.28, 0.85, 0.28],
    colors: { face: 0x4c9a2a, skin: 0x52a832, torso: 0x18a8b8, legs: 0x2b3a67 },
  },
};

function buildEarSteamGroup() {
  const steamGroup = new THREE.Group();
  const puffMat = new THREE.MeshToonMaterial({
    color: 0xffffff,
    gradientMap: getToonGradientMap(),
  });
  const outlineMat = new THREE.MeshBasicMaterial({
    color: INK_COLOR,
    side: THREE.BackSide,
  });

  const makePuff = (r, x, y, z) => {
    const g = new THREE.SphereGeometry(r, 12, 10);
    const m = new THREE.Mesh(g, puffMat);
    const o = new THREE.Mesh(g, outlineMat);
    o.scale.setScalar(1.14);
    m.position.set(x, y, z);
    o.position.set(x, y, z);
    steamGroup.add(m, o);
  };

  makePuff(0.20, -0.78, 0.18, 0);
  makePuff(0.14, -1.04, 0.34, 0);
  makePuff(0.20, 0.78, 0.18, 0);
  makePuff(0.14, 1.04, 0.34, 0);
  steamGroup.visible = false;
  return steamGroup;
}

export function createCharacterRig(charId, initialExpression = "deadpan") {
  const spec = CHARACTER_SPECS[charId] || CHARACTER_SPECS.steve;
  const root = new THREE.Group();
  root.name = `rig-${charId}`;

  const [hw, hh, hd] = spec.head;
  const [tw, th, td] = spec.torso;
  const [aw, ah, ad] = spec.arm;
  const [lw, lh, ld] = spec.leg;

  // Legs pivot at hip (y = lh)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-tw * 0.24, lh, 0);
  const leftLegBox = createInkedBox([lw, lh, ld], spec.colors.legs);
  leftLegBox.group.position.set(0, -lh / 2, 0);
  leftLegPivot.add(leftLegBox.group);
  root.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(tw * 0.24, lh, 0);
  const rightLegBox = createInkedBox([lw, lh, ld], spec.colors.legs);
  rightLegBox.group.position.set(0, -lh / 2, 0);
  rightLegPivot.add(rightLegBox.group);
  root.add(rightLegPivot);

  // Torso pivot at hip (y = lh)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, lh, 0);
  const torsoBox = createInkedBox([tw, th, td], spec.colors.torso);
  torsoBox.group.position.set(0, th / 2, 0);
  torsoPivot.add(torsoBox.group);
  root.add(torsoPivot);

  // Arms pivot at shoulder (y = th - 0.1)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-(tw / 2 + aw / 2 + 0.03), th - 0.1, 0);
  const leftArmColor = charId === "steve" ? 0xf2ccb0 : charId === "giant_zombie" ? spec.colors.skin : spec.colors.torso;
  const leftArmBox = createInkedBox([aw, ah, ad], leftArmColor);
  leftArmBox.group.position.set(0, -ah / 2, 0);
  leftArmPivot.add(leftArmBox.group);
  const leftHandSocket = new THREE.Group();
  leftHandSocket.position.set(0, -ah, 0);
  leftArmPivot.add(leftHandSocket);
  torsoPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(tw / 2 + aw / 2 + 0.03, th - 0.1, 0);
  const rightArmColor = charId === "steve" ? 0xf2ccb0 : charId === "giant_zombie" ? spec.colors.skin : spec.colors.torso;
  const rightArmBox = createInkedBox([aw, ah, ad], rightArmColor);
  rightArmBox.group.position.set(0, -ah / 2, 0);
  rightArmPivot.add(rightArmBox.group);
  const rightHandSocket = new THREE.Group();
  rightHandSocket.position.set(0, -ah, 0);
  rightArmPivot.add(rightHandSocket);
  torsoPivot.add(rightArmPivot);

  // Head pivot at neck (y = th + 0.02)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, th + 0.02, 0);
  const headBox = createInkedBox([hw, hh, hd], spec.colors.face);
  headBox.group.position.set(0, hh / 2, 0);
  headPivot.add(headBox.group);
  torsoPivot.add(headPivot);

  // 2D Expressive Face Plane (+0.004 z offset to prevent z-fighting)
  const faceCtrl = new FaceTextureController(charId, initialExpression);
  const faceGeo = new THREE.PlaneGeometry(hw * 0.96, hh * 0.96);
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceCtrl.texture,
    transparent: true,
  });
  const facePlane = new THREE.Mesh(faceGeo, faceMat);
  facePlane.position.set(0, hh / 2, hd / 2 + 0.004);
  headPivot.add(facePlane);

  // Signature Accessories
  const accessoryGroup = new THREE.Group();
  accessoryGroup.position.set(0, hh / 2, 0);
  headPivot.add(accessoryGroup);

  const extras = {};

  if (charId === "steve") {
    const hairCap = createInkedBox([hw + 0.06, 0.24, hd + 0.06], spec.colors.hair, 1.04);
    hairCap.group.position.set(0, hh / 2 - 0.04, 0);
    accessoryGroup.add(hairCap.group);

    const hairBack = createInkedBox([hw + 0.06, hh * 0.72, 0.14], spec.colors.hair, 1.04);
    hairBack.group.position.set(0, 0.08, -hd / 2 - 0.02);
    accessoryGroup.add(hairBack.group);

    const earSteam = buildEarSteamGroup();
    accessoryGroup.add(earSteam);
    extras.earSteam = earSteam;
  }

  if (charId === "villager") {
    // Signature oversized voxel nose protruding cleanly in front of facePlane
    const nose = createInkedBox([0.22, 0.34, 0.24], 0xe2b49a, 1.08);
    nose.group.position.set(0, -0.14, hd / 2 + 0.11);
    accessoryGroup.add(nose.group);

    // Translucent cyan-white cartoon snot bubble anchored at right nostril
    const snotGeo = new THREE.SphereGeometry(0.16, 14, 12);
    const snotMat = new THREE.MeshBasicMaterial({
      color: 0xbef2ff,
      transparent: true,
      opacity: 0.78,
    });
    const snotOutline = new THREE.Mesh(
      snotGeo,
      new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
    );
    snotOutline.scale.setScalar(1.09);
    const snotBubble = new THREE.Group();
    snotBubble.add(new THREE.Mesh(snotGeo, snotMat), snotOutline);
    snotBubble.position.set(0.08, -0.26, hd / 2 + 0.24);
    snotBubble.visible = false;
    accessoryGroup.add(snotBubble);
    extras.snotBubble = snotBubble;
  }

  if (charId === "markus") {
    const brim = createInkedBox([hw + 0.48, 0.10, hd + 0.48], 0x111111, 1.04);
    brim.group.position.set(0, hh / 2 + 0.04, 0);
    const band = createInkedBox([hw * 0.94, 0.12, hd * 0.94], 0x64748b, 1.04);
    band.group.position.set(0, hh / 2 + 0.14, 0);
    const crown = createInkedBox([hw * 0.90, 0.34, hd * 0.90], 0x111111, 1.04);
    crown.group.position.set(0, hh / 2 + 0.36, 0);
    accessoryGroup.add(brim.group, band.group, crown.group);

    // Optional 3D voxel sunglasses (toggled via opts.sunglasses)
    const glasses = new THREE.Group();
    const lensL = createInkedBox([0.38, 0.22, 0.08], 0x111827, 1.06);
    lensL.group.position.set(-0.24, 0.01, hd / 2 + 0.05);
    const lensR = createInkedBox([0.38, 0.22, 0.08], 0x111827, 1.06);
    lensR.group.position.set(0.24, 0.01, hd / 2 + 0.05);
    const bridge = createInkedBox([0.14, 0.08, 0.06], 0x111827, 1.06);
    bridge.group.position.set(0, 0.04, hd / 2 + 0.05);
    const glintL = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.14, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
    );
    glintL.position.set(-0.30, 0.02, hd / 2 + 0.10);
    glintL.rotation.z = -0.55;
    const glintR = glintL.clone();
    glintR.position.set(0.18, 0.02, hd / 2 + 0.10);
    glasses.add(lensL.group, lensR.group, bridge.group, glintL, glintR);
    glasses.visible = false;
    accessoryGroup.add(glasses);
    extras.sunglasses = glasses;

    const earSteam = buildEarSteamGroup();
    accessoryGroup.add(earSteam);
    extras.earSteam = earSteam;
  }

  if (charId === "giant_zombie") {
    // Classic zombie cyan-green shoulder sleeves
    const sleeveL = createInkedBox([aw + 0.04, 0.28, ad + 0.04], 0x18a8b8, 1.05);
    sleeveL.group.position.set(0, -0.14, 0);
    leftArmPivot.add(sleeveL.group);
    const sleeveR = createInkedBox([aw + 0.04, 0.28, ad + 0.04], 0x18a8b8, 1.05);
    sleeveR.group.position.set(0, -0.14, 0);
    rightArmPivot.add(sleeveR.group);

    // Classic zombie tattered brown shirt hem patches
    const ripL = createInkedBox([0.24, 0.22, 0.06], 0x5c4033, 1.04);
    ripL.group.position.set(-0.18, 0.14, td / 2 + 0.01);
    const ripR = createInkedBox([0.20, 0.16, 0.06], 0x5c4033, 1.04);
    ripR.group.position.set(0.22, 0.10, td / 2 + 0.01);
    torsoPivot.add(ripL.group, ripR.group);

    // Hinged top-head lid for Shot 7 brain-removal gag
    const headLidPivot = new THREE.Group();
    headLidPivot.position.set(0, hh, -hd / 2);
    const lid = createInkedBox([hw + 0.03, 0.16, hd + 0.03], 0x2e6a1e, 1.04);
    lid.group.position.set(0, 0.08, hd / 2);
    headLidPivot.add(lid.group);
    headPivot.add(headLidPivot);
    extras.headLidPivot = headLidPivot;

    // Dark hollow interior cavity revealed when lid opens
    const cavity = new THREE.Mesh(
      new THREE.BoxGeometry(hw * 0.84, 0.08, hd * 0.84),
      new THREE.MeshBasicMaterial({ color: 0x0b120d })
    );
    cavity.position.set(0, hh + 0.01, 0);
    cavity.visible = false;
    headPivot.add(cavity);
    extras.headCavity = cavity;

    // Additive-friendly glowing red eye blocks for Shot 10 climax
    const redEyeMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
    const redEyeCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff0a8 });
    const redEyesGroup = new THREE.Group();
    for (const ex of [-hw * 0.19, hw * 0.19]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.03), redEyeMat);
      bar.position.set(ex, 0.0, hd / 2 + 0.02);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.02), redEyeCoreMat);
      core.position.set(ex, 0.0, hd / 2 + 0.038);
      redEyesGroup.add(bar, core);
    }
    redEyesGroup.visible = false;
    accessoryGroup.add(redEyesGroup);
    extras.redEyesGroup = redEyesGroup;
    extras.redEyeMat = redEyeMat;
  }

  if (charId === "c418") {
    const arch = createInkedBox([hw + 0.28, 0.16, 0.22], 0x1f2937, 1.05);
    arch.group.position.set(0, hh / 2 + 0.10, 0);
    const cupL = createInkedBox([0.18, 0.44, 0.36], 0xe11d48, 1.06);
    cupL.group.position.set(-hw / 2 - 0.09, 0, 0);
    const cupR = createInkedBox([0.18, 0.44, 0.36], 0xe11d48, 1.06);
    cupR.group.position.set(hw / 2 + 0.09, 0, 0);
    accessoryGroup.add(arch.group, cupL.group, cupR.group);
  }

  if (charId === "baby_zombie_villager") {
    const nose = createInkedBox([0.20, 0.30, 0.22], 0x4d7c0f, 1.08);
    nose.group.position.set(0, -0.14, hd / 2 + 0.10);
    accessoryGroup.add(nose.group);
    extras.nose = nose;
  }

  return {
    charId,
    root,
    torsoPivot,
    headPivot,
    headBox,
    facePlane,
    faceCtrl,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    leftHandSocket,
    rightHandSocket,
    accessoryGroup,
    extras,
    setExpression(expression, opts = {}) {
      faceCtrl.update(expression, opts);
      if (headBox && headBox.material) {
        const isSil = expression === "silhouette";
        const isRage = expression === "rage_purple_steam" || opts.rage > 0.5;
        headBox.material.color.setHex(isSil ? 0x090b14 : isRage ? 0x6d2b8c : spec.colors.face);
      }
      if (extras.earSteam) {
        extras.earSteam.visible = Boolean(opts.earSteam || expression === "rage_purple_steam");
        if (extras.earSteam.visible && opts.steamPulse !== undefined) {
          const s = 0.85 + Math.sin(opts.steamPulse * Math.PI * 2) * 0.22;
          extras.earSteam.scale.set(s, s, s);
        }
      }
      if (extras.snotBubble) {
        const sb = opts.snotScale || 0;
        extras.snotBubble.visible = sb > 0.05;
        if (extras.snotBubble.visible) {
          extras.snotBubble.scale.setScalar(sb);
        }
      }
      if (extras.sunglasses) {
        extras.sunglasses.visible = Boolean(opts.sunglasses);
      }
      if (extras.redEyesGroup) {
        const awake = expression === "red_eyes_awake" || (opts.redEyes || 0) > 0.5;
        extras.redEyesGroup.visible = awake;
        if (awake && opts.redEyePulse !== undefined && extras.redEyeMat) {
          const p = 0.78 + 0.22 * Math.sin(opts.redEyePulse * Math.PI * 2);
          extras.redEyeMat.color.setRGB(1.0 * p, 0.10 * p, 0.08 * p);
        }
      }
      if (extras.headLidPivot) {
        const open = Math.max(0, Math.min(1, opts.lidOpen || 0));
        extras.headLidPivot.rotation.x = -open * 1.92;
        if (extras.headCavity) extras.headCavity.visible = open > 0.08;
      }
    },
  };
}

export function createVoxelBed(colorHex = 0xe10600) {
  const bed = new THREE.Group();
  // 4 wooden legs
  for (const [lx, lz] of [
    [-0.42, -0.82],
    [0.42, -0.82],
    [-0.42, 0.82],
    [0.42, 0.82],
  ]) {
    const leg = createInkedBox([0.16, 0.24, 0.16], 0x8c6239, 1.07);
    leg.group.position.set(lx, 0.12, lz);
    bed.add(leg.group);
  }
  // Wooden base frame
  const base = createInkedBox([1.06, 0.16, 1.92], 0x9b6b43, 1.04);
  base.group.position.set(0, 0.30, 0);
  bed.add(base.group);

  // Red blanket body
  const blanket = createInkedBox([1.08, 0.28, 1.38], colorHex, 1.04);
  blanket.group.position.set(0, 0.50, 0.28);
  bed.add(blanket.group);

  // White pillow at head end
  const pillow = createInkedBox([1.06, 0.30, 0.54], 0xf8fafc, 1.04);
  pillow.group.position.set(0, 0.51, -0.68);
  bed.add(pillow.group);

  bed.userData.blanket = blanket;
  bed.userData.pillow = pillow;
  return bed;
}

export function createEnderDragonRig() {
  const dragon = new THREE.Group();
  const body = createInkedBox([1.2, 1.0, 2.8], 0x161622, 1.05);
  body.group.position.set(0, 0, 0);
  dragon.add(body.group);

  const neck = createInkedBox([0.48, 0.48, 1.2], 0x161622, 1.06);
  neck.group.position.set(0, 0.28, 1.85);
  dragon.add(neck.group);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.42, 2.65);
  const head = createInkedBox([0.92, 0.80, 0.96], 0x1e1e2e, 1.06);
  headPivot.add(head.group);

  const snout = createInkedBox([0.62, 0.42, 0.56], 0x161622, 1.06);
  snout.group.position.set(0, -0.14, 0.65);
  headPivot.add(snout.group);

  const faceCtrl = new FaceTextureController("ender_dragon", "angry");
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.72),
    new THREE.MeshBasicMaterial({ map: faceCtrl.texture, transparent: true })
  );
  facePlane.position.set(0, 0.04, 0.49);
  headPivot.add(facePlane);
  dragon.add(headPivot);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.62, 0.35, 0.3);
  const leftWing = createInkedBox([2.4, 0.08, 1.35], 0x262638, 1.03);
  leftWing.group.position.set(-1.2, 0, -0.1);
  leftWingPivot.add(leftWing.group);
  dragon.add(leftWingPivot);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.62, 0.35, 0.3);
  const rightWing = createInkedBox([2.4, 0.08, 1.35], 0x262638, 1.03);
  rightWing.group.position.set(1.2, 0, -0.1);
  rightWingPivot.add(rightWing.group);
  dragon.add(rightWingPivot);

  const tail = createInkedBox([0.36, 0.36, 1.8], 0x161622, 1.06);
  tail.group.position.set(0, 0.05, -2.1);
  dragon.add(tail.group);

  return {
    root: dragon,
    headPivot,
    leftWingPivot,
    rightWingPivot,
    faceCtrl,
    setSpiralEyes(spiral) {
      faceCtrl.update(spiral ? "spiral_eyed" : "angry", {});
    },
  };
}

export function createPinkSheepRig() {
  const root = new THREE.Group();
  root.name = "rig-pink_sheep";

  const legs = [];
  for (const [lx, lz] of [
    [-0.30, 0.42],
    [0.30, 0.42],
    [-0.30, -0.42],
    [0.30, -0.42],
  ]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.50, lz);
    const legBox = createInkedBox([0.24, 0.50, 0.24], 0xfbcfe8, 1.07);
    legBox.group.position.set(0, -0.25, 0);
    legPivot.add(legBox.group);
    root.add(legPivot);
    legs.push(legPivot);
  }

  const body = createInkedBox([0.98, 0.86, 1.32], 0xf48fb1, 1.05);
  body.group.position.set(0, 0.92, 0);
  root.add(body.group);

  const woolCollar = createInkedBox([0.84, 0.72, 0.20], 0xf9a8d4, 1.05);
  woolCollar.group.position.set(0, 1.04, 0.60);
  root.add(woolCollar.group);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.12, 0.86);
  const headBox = createInkedBox([0.74, 0.74, 0.76], 0xf48fb1, 1.06);
  headBox.group.position.set(0, 0.08, 0.28);
  headPivot.add(headBox.group);

  const faceCtrl = new FaceTextureController("pink_sheep", "happy_chewing");
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.70, 0.70),
    new THREE.MeshBasicMaterial({ map: faceCtrl.texture, transparent: true })
  );
  facePlane.position.set(0, 0.08, 0.28 + 0.38 + 0.004);
  headPivot.add(facePlane);
  root.add(headPivot);

  return {
    root,
    headPivot,
    legs,
    setExpression(expr, opts = {}) {
      faceCtrl.update(expr, opts);
    },
  };
}

export function createBlueAxolotlRig() {
  const root = new THREE.Group();
  root.name = "rig-blue_axolotl";

  const body = createInkedBox([0.62, 0.38, 0.92], 0x38bdf8, 1.06);
  body.group.position.set(0, 0.34, 0);
  root.add(body.group);

  const dorsalFin = createInkedBox([0.08, 0.16, 0.85], 0x1d4ed8, 1.08);
  dorsalFin.group.position.set(0, 0.56, -0.1);
  root.add(dorsalFin.group);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.34, -0.46);
  const tailFin = createInkedBox([0.10, 0.32, 0.72], 0x2563eb, 1.07);
  tailFin.group.position.set(0, 0, -0.36);
  tailPivot.add(tailFin.group);
  root.add(tailPivot);

  for (const [lx, lz] of [
    [-0.36, 0.28],
    [0.36, 0.28],
    [-0.36, -0.28],
    [0.36, -0.28],
  ]) {
    const leg = createInkedBox([0.18, 0.24, 0.18], 0x1d4ed8, 1.08);
    leg.group.position.set(lx, 0.12, lz);
    root.add(leg.group);
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.42, 0.54);
  const headBox = createInkedBox([0.80, 0.54, 0.62], 0x38bdf8, 1.06);
  headBox.group.position.set(0, 0, 0.24);
  headPivot.add(headBox.group);

  for (const side of [-1, 1]) {
    for (let g = 0; g < 3; g++) {
      const gill = createInkedBox([0.28, 0.11, 0.10], 0x1d4ed8, 1.08);
      gill.group.position.set(side * 0.50, -0.10 + g * 0.14, 0.20);
      gill.group.rotation.z = side * (g - 1) * 0.25;
      headPivot.add(gill.group);
    }
  }

  const faceCtrl = new FaceTextureController("blue_axolotl", "curious_tilt");
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.50),
    new THREE.MeshBasicMaterial({ map: faceCtrl.texture, transparent: true })
  );
  facePlane.position.set(0, 0, 0.24 + 0.31 + 0.004);
  headPivot.add(facePlane);
  root.add(headPivot);

  return {
    root,
    headPivot,
    tailPivot,
    setExpression(expr, opts = {}) {
      faceCtrl.update(expr, opts);
    },
  };
}

export function createChickenMountRig() {
  const root = new THREE.Group();
  root.name = "rig-chicken";

  for (const lx of [-0.18, 0.18]) {
    const leg = createInkedBox([0.12, 0.42, 0.12], 0xf59e0b, 1.08);
    leg.group.position.set(lx, 0.21, 0);
    const foot = createInkedBox([0.22, 0.08, 0.24], 0xf59e0b, 1.08);
    foot.group.position.set(lx, 0.04, 0.06);
    root.add(leg.group, foot.group);
  }

  const body = createInkedBox([0.66, 0.54, 0.86], 0xffffff, 1.05);
  body.group.position.set(0, 0.68, 0);
  root.add(body.group);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.36, 0.88, 0);
  const wingL = createInkedBox([0.12, 0.38, 0.62], 0xf1f5f9, 1.06);
  wingL.group.position.set(-0.04, -0.16, 0);
  leftWingPivot.add(wingL.group);
  root.add(leftWingPivot);

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.36, 0.88, 0);
  const wingR = createInkedBox([0.12, 0.38, 0.62], 0xf1f5f9, 1.06);
  wingR.group.position.set(0.04, -0.16, 0);
  rightWingPivot.add(wingR.group);
  root.add(rightWingPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.92, 0.44);
  const headBox = createInkedBox([0.46, 0.56, 0.44], 0xffffff, 1.06);
  headBox.group.position.set(0, 0.20, 0.14);
  headPivot.add(headBox.group);

  const beak = createInkedBox([0.36, 0.18, 0.24], 0xf59e0b, 1.08);
  beak.group.position.set(0, 0.14, 0.44);
  const wattle = createInkedBox([0.18, 0.20, 0.16], 0xef4444, 1.08);
  wattle.group.position.set(0, -0.02, 0.40);
  headPivot.add(beak.group, wattle.group);

  const faceCtrl = new FaceTextureController("chicken", "deadpan");
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.43, 0.52),
    new THREE.MeshBasicMaterial({ map: faceCtrl.texture, transparent: true })
  );
  facePlane.position.set(0, 0.20, 0.14 + 0.22 + 0.004);
  headPivot.add(facePlane);
  root.add(headPivot);

  const saddleSocket = new THREE.Group();
  saddleSocket.position.set(0, 0.94, -0.04);
  root.add(saddleSocket);

  return {
    root,
    headPivot,
    leftWingPivot,
    rightWingPivot,
    saddleSocket,
    facePlane,
    bodyMat: body.material,
    headMat: headBox.material,
    setExpression(expr, opts = {}) {
      faceCtrl.update(expr, opts);
    },
  };
}

export function createUltimateJockeyRig() {
  const root = new THREE.Group();
  root.name = "rig-ultimate_jockey";

  const chicken = createChickenMountRig();
  root.add(chicken.root);

  // Mount rider independently from chicken.root so chickenVisible=false never hides the rider
  const riderMount = new THREE.Group();
  riderMount.position.set(0, 0.94, -0.04);
  root.add(riderMount);

  const rider = createCharacterRig("baby_zombie_villager", "deadpan");
  rider.root.scale.setScalar(0.84);
  riderMount.add(rider.root);

  const bootL = createInkedBox([0.28, 0.28, 0.28], 0x38bdf8, 1.06);
  bootL.group.position.set(0, -0.44, 0);
  const bootR = createInkedBox([0.28, 0.28, 0.28], 0x38bdf8, 1.06);
  bootR.group.position.set(0, -0.44, 0);
  rider.leftLegPivot.add(bootL.group);
  rider.rightLegPivot.add(bootR.group);

  const legPlateL = createInkedBox([0.26, 0.34, 0.26], 0x0ea5e9, 1.06);
  legPlateL.group.position.set(0, -0.18, 0);
  const legPlateR = createInkedBox([0.26, 0.34, 0.26], 0x0ea5e9, 1.06);
  legPlateR.group.position.set(0, -0.18, 0);
  rider.leftLegPivot.add(legPlateL.group);
  rider.rightLegPivot.add(legPlateR.group);

  const chestGroup = new THREE.Group();
  const chestPlate = createInkedBox([0.72, 0.80, 0.46], 0x38bdf8, 1.05);
  chestPlate.group.position.set(0, 0.38, 0);
  const pauldronL = createInkedBox([0.26, 0.26, 0.26], 0x7dd3fc, 1.06);
  pauldronL.group.position.set(-0.46, 0.68, 0);
  const pauldronR = createInkedBox([0.26, 0.26, 0.26], 0x7dd3fc, 1.06);
  pauldronR.group.position.set(0.46, 0.68, 0);
  chestGroup.add(chestPlate.group, pauldronL.group, pauldronR.group);
  rider.torsoPivot.add(chestGroup);

  const helmetGroup = new THREE.Group();
  const helmTop = createInkedBox([1.02, 0.36, 1.02], 0x38bdf8, 1.05);
  helmTop.group.position.set(0, 0.96, 0);
  const helmBack = createInkedBox([1.02, 0.80, 0.24], 0x0ea5e9, 1.05);
  helmBack.group.position.set(0, 0.62, -0.44);
  const helmNose = createInkedBox([0.16, 0.24, 0.14], 0x7dd3fc, 1.06);
  helmNose.group.position.set(0, 0.72, 0.50);
  helmetGroup.add(helmTop.group, helmBack.group, helmNose.group);
  rider.headPivot.add(helmetGroup);

  const swordGroup = new THREE.Group();
  const hilt = createInkedBox([0.12, 0.26, 0.12], 0x785236, 1.08);
  hilt.group.position.set(0, 0.04, 0.14);
  const guard = createInkedBox([0.32, 0.10, 0.12], 0x94a3b8, 1.08);
  guard.group.position.set(0, 0.18, 0.24);
  const blade = createInkedBox([0.14, 0.14, 0.95], 0xe2e8f0, 1.06);
  blade.group.position.set(0, 0.20, 0.76);
  const glintTrim = createInkedBox([0.16, 0.16, 0.92], 0xa855f7, 1.04);
  glintTrim.material.transparent = true;
  glintTrim.material.opacity = 0.42;
  glintTrim.group.position.set(0, 0.20, 0.76);
  swordGroup.add(hilt.group, guard.group, blade.group, glintTrim.group);
  swordGroup.rotation.x = -0.35;
  rider.leftHandSocket.add(swordGroup);

  // Cache original toon material colors so silhouette mode darkens every visible part uniformly
  const shadedMats = [];
  root.traverse((obj) => {
    if (obj.isMesh && obj.material && obj.material.isMeshToonMaterial && obj.material !== glintTrim.material) {
      shadedMats.push({ mat: obj.material, hex: obj.material.color.getHex() });
    }
  });

  const armorParts = {
    boots: [bootL.group, bootR.group],
    leggings: [legPlateL.group, legPlateR.group],
    chest: [chestGroup],
    helmet: [helmetGroup],
    sword: [swordGroup],
  };

  return {
    root,
    chicken,
    rider,
    riderMount,
    armorParts,
    setConfig({
      chickenVisible = true,
      boots = false,
      leggings = false,
      chest = false,
      helmet = false,
      sword = false,
      silhouette = false,
      riderExpression = "deadpan",
      chickenExpression = "deadpan",
      sweatPhase = 0,
    } = {}) {
      chicken.root.visible = chickenVisible;
      riderMount.position.set(0, chickenVisible ? 0.94 : 0, chickenVisible ? -0.04 : 0);
      for (const g of armorParts.boots) g.visible = boots;
      for (const g of armorParts.leggings) g.visible = leggings;
      for (const g of armorParts.chest) g.visible = chest;
      for (const g of armorParts.helmet) g.visible = helmet;
      for (const g of armorParts.sword) g.visible = sword;

      if (silhouette) {
        for (const item of shadedMats) item.mat.color.setHex(0x090b14);
        chicken.facePlane.visible = false;
        rider.setExpression("silhouette", {});
      } else {
        for (const item of shadedMats) item.mat.color.setHex(item.hex);
        chicken.facePlane.visible = true;
        rider.setExpression(riderExpression, {});
        chicken.setExpression(chickenExpression, { sweatPhase });
      }
    },
  };
}

export function createBannedMobSilhouette() {
  const root = new THREE.Group();
  root.name = "rig-banned_silhouette";

  const robe = createInkedBox([1.45, 2.35, 0.95], 0x0b0e1c, 1.04);
  robe.group.position.set(0, 1.18, 0);
  const cloakTrim = createInkedBox([1.50, 0.22, 0.98], 0x1e293b, 1.04);
  cloakTrim.group.position.set(0, 2.26, 0.02);
  const armL = createInkedBox([0.42, 1.55, 0.42], 0x0b0e1c, 1.05);
  armL.group.position.set(-1.02, 1.65, 0.25);
  armL.group.rotation.set(-0.55, 0, 0.22);
  const armR = createInkedBox([0.42, 1.55, 0.42], 0x0b0e1c, 1.05);
  armR.group.position.set(1.02, 1.65, 0.25);
  armR.group.rotation.set(-0.55, 0, -0.22);

  const hood = createInkedBox([1.22, 1.32, 1.22], 0x0b0e1c, 1.04);
  hood.group.position.set(0, 2.95, 0.08);
  const hoodPeak = createInkedBox([0.85, 0.45, 0.95], 0x11172a, 1.05);
  hoodPeak.group.position.set(0, 3.68, 0.02);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), eyeMat);
  eyeL.position.set(-0.27, 2.96, 0.71);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.06), eyeMat);
  eyeR.position.set(0.27, 2.96, 0.71);

  const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.02), pupilMat);
  pupilL.position.set(-0.27, 2.96, 0.745);
  const pupilR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.02), pupilMat);
  pupilR.position.set(0.27, 2.96, 0.745);

  root.add(robe.group, cloakTrim.group, armL.group, armR.group, hood.group, hoodPeak.group, eyeL, eyeR, pupilL, pupilR);
  return { root, eyeMat, pupilMat };
}
