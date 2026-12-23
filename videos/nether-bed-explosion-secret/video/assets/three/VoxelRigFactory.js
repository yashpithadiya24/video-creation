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
  const leftArmColor = charId === "steve" ? 0xf2ccb0 : spec.colors.torso;
  const leftArmBox = createInkedBox([aw, ah, ad], leftArmColor);
  leftArmBox.group.position.set(0, -ah / 2, 0);
  leftArmPivot.add(leftArmBox.group);
  const leftHandSocket = new THREE.Group();
  leftHandSocket.position.set(0, -ah, 0);
  leftArmPivot.add(leftHandSocket);
  torsoPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(tw / 2 + aw / 2 + 0.03, th - 0.1, 0);
  const rightArmColor = charId === "steve" ? 0xf2ccb0 : spec.colors.torso;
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
        const isRage = expression === "rage_purple_steam" || opts.rage > 0.5;
        headBox.material.color.setHex(isRage ? 0x6d2b8c : spec.colors.face);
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
