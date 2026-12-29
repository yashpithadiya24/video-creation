// Isolated Cel-Shaded R6 Plastic Toy Character Rigs for `in-this-town-roblox-parody`.
// Leaves Minecraft shared/three/VoxelRigFactory.js & style/characters.json untouched.

import * as THREE from "three";
import { RobloxFaceController } from "./RobloxFaceCanvas.js";

const INK_COLOR = 0x1a1a1a;
const OUTLINE_SCALE = 1.06;

let sharedGradMap = null;

export function getRobloxToonGradientMap() {
  if (sharedGradMap) return sharedGradMap;
  const data = new Uint8Array([
    94, 94, 112, 255,
    180, 180, 192, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedGradMap = tex;
  return tex;
}

export function createRobloxToonMat(colorHex, opts = {}) {
  return new THREE.MeshToonMaterial({
    color: colorHex,
    gradientMap: getRobloxToonGradientMap(),
    ...opts,
  });
}

export function createInkedToyBox(size, colorHex, outlineScale = OUTLINE_SCALE, opts = {}) {
  const [w, h, d] = size;
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = createRobloxToonMat(colorHex, opts);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const outline = new THREE.Mesh(
    new THREE.BoxGeometry(w * outlineScale, h * outlineScale, d * outlineScale),
    new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
  );
  group.add(outline);
  return { group, mesh, outline, material: mat };
}

export function createInkedCylinder(rTop, rBot, h, segs, colorHex, outlineScale = 1.065) {
  const group = new THREE.Group();
  const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  const mat = createRobloxToonMat(colorHex);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const outline = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop * outlineScale, rBot * outlineScale, h * 1.055, segs),
    new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
  );
  group.add(outline);
  return { group, mesh, outline, material: mat };
}

function buildEarSteamGroup() {
  const steamGroup = new THREE.Group();
  const puffMat = createRobloxToonMat(0xffffff);
  const outMat = new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide });

  const addPuff = (r, x, y, z) => {
    const g = new THREE.SphereGeometry(r, 12, 10);
    const m = new THREE.Mesh(g, puffMat);
    const o = new THREE.Mesh(g, outMat);
    o.scale.setScalar(1.14);
    m.position.set(x, y, z);
    o.position.set(x, y, z);
    steamGroup.add(m, o);
  };

  // Left ear puffs
  addPuff(0.18, -0.58, 0.14, 0.04);
  addPuff(0.13, -0.82, 0.28, 0.02);
  addPuff(0.09, -1.00, 0.42, 0.0);
  // Right ear puffs
  addPuff(0.18, 0.58, 0.14, 0.04);
  addPuff(0.13, 0.82, 0.28, 0.02);
  addPuff(0.09, 1.00, 0.42, 0.0);

  steamGroup.visible = false;
  return steamGroup;
}

function buildBaseR6Rig(opts) {
  const {
    headHex = 0xfacc15,
    headFillStr = "#FACC15",
    torsoHex = 0x2563eb,
    armHex = 0xfacc15,
    legHex = 0x22c55e,
  } = opts;

  const root = new THREE.Group();

  // Legs (pivot at hip y = 0.94)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.23, 0.94, 0);
  const leftLeg = createInkedToyBox([0.42, 0.92, 0.44], legHex);
  leftLeg.group.position.set(0, -0.46, 0);
  leftLegPivot.add(leftLeg.group);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.23, 0.94, 0);
  const rightLeg = createInkedToyBox([0.42, 0.92, 0.44], legHex);
  rightLeg.group.position.set(0, -0.46, 0);
  rightLegPivot.add(rightLeg.group);

  root.add(leftLegPivot, rightLegPivot);

  // Torso (pivot at waist y = 0.94)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.94, 0);
  const torso = createInkedToyBox([0.92, 0.96, 0.48], torsoHex);
  torso.group.position.set(0, 0.48, 0);
  torsoPivot.add(torso.group);
  root.add(torsoPivot);

  // Arms (pivot at shoulder y = 0.86 relative to torsoPivot)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.68, 0.86, 0);
  const leftArm = createInkedToyBox([0.40, 0.88, 0.40], armHex);
  leftArm.group.position.set(0, -0.36, 0);
  leftArmPivot.add(leftArm.group);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.68, 0.86, 0);
  const rightArm = createInkedToyBox([0.40, 0.88, 0.40], armHex);
  rightArm.group.position.set(0, -0.36, 0);
  rightArmPivot.add(rightArm.group);

  torsoPivot.add(leftArmPivot, rightArmPivot);

  // Cylindrical R6 head with subtle beveled caps (instantly reads classic Roblox!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.98, 0);

  const headRadius = 0.46;
  const headHeight = 0.72;
  const headCyl = createInkedCylinder(headRadius, headRadius, headHeight, 24, headHex, 1.07);
  headCyl.group.position.set(0, 0.46, 0);

  const topCap = createInkedCylinder(headRadius * 0.86, headRadius * 0.98, 0.12, 24, headHex, 1.07);
  topCap.group.position.set(0, 0.86, 0);

  const botCap = createInkedCylinder(headRadius * 0.98, headRadius * 0.86, 0.10, 24, headHex, 1.07);
  botCap.group.position.set(0, 0.06, 0);

  headPivot.add(headCyl.group, topCap.group, botCap.group);

  // Curved front face decal wrapped tightly onto cylinder (+0.009 radius offset = zero z-fighting)
  const faceCtrl = new RobloxFaceController(THREE, headFillStr);
  const faceArcGeo = new THREE.CylinderGeometry(
    headRadius + 0.009,
    headRadius + 0.009,
    headHeight * 0.90,
    24,
    1,
    true,
    -0.86,
    1.72
  );
  const faceMat = new THREE.MeshBasicMaterial({
    map: faceCtrl.texture,
    side: THREE.FrontSide,
    toneMapped: false,
  });
  const facePlane = new THREE.Mesh(faceArcGeo, faceMat);
  facePlane.position.set(0, 0.46, 0);
  headPivot.add(facePlane);

  const accessoryGroup = new THREE.Group();
  accessoryGroup.position.set(0, 0.46, 0);
  headPivot.add(accessoryGroup);

  const earSteam = buildEarSteamGroup();
  earSteam.position.set(0, 0.46, 0);
  headPivot.add(earSteam);

  torsoPivot.add(headPivot);

  const baseColors = {
    headHex,
    torsoHex,
    armHex,
    legHex,
  };

  const setHeadTint = (hex) => {
    headCyl.material.color.setHex(hex);
    topCap.material.color.setHex(hex);
    botCap.material.color.setHex(hex);
  };

  const setExpression = (exp, mouthOpen = 0, blink = 0, sweatPhase = 0, time = 0) => {
    if (exp === "rage_purple_steam") {
      setHeadTint(0x6d2b8c);
    } else {
      setHeadTint(baseColors.headHex);
    }
    faceCtrl.update({ expression: exp, mouthOpen, blink, sweatPhase, time });
  };

  const reset = () => {
    root.visible = true;
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    root.scale.set(1, 1, 1);
    torsoPivot.rotation.set(0, 0, 0);
    torsoPivot.position.set(0, 0.94, 0);
    headPivot.rotation.set(0, 0, 0);
    headPivot.position.set(0, 0.98, 0);
    leftArmPivot.rotation.set(0, 0, 0);
    rightArmPivot.rotation.set(0, 0, 0);
    leftLegPivot.rotation.set(0, 0, 0);
    rightLegPivot.rotation.set(0, 0, 0);
    earSteam.visible = false;
    earSteam.scale.set(1, 1, 1);
    setHeadTint(baseColors.headHex);
    faceCtrl.update({ expression: "deadpan", mouthOpen: 0, blink: 0, sweatPhase: 0, time: 0 });
  };

  return {
    root,
    torsoPivot,
    headPivot,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    accessoryGroup,
    earSteam,
    faceCtrl,
    facePlane,
    torso,
    setExpression,
    setHeadTint,
    reset,
    headWorldCenterY: 1.92 + 0.46,
  };
}

export function createNoobHustlerRig() {
  const rig = buildBaseR6Rig({
    headHex: 0xfacc15,
    headFillStr: "#FACC15",
    torsoHex: 0x2563eb,
    armHex: 0xfacc15,
    legHex: 0x22c55e,
  });

  // Signature item: Red sweatband around forehead with rear knot tails
  const band = createInkedCylinder(0.492, 0.492, 0.14, 24, 0xef4444, 1.055);
  band.group.position.set(0, 0.25, 0);
  rig.accessoryGroup.add(band.group);

  const stripe = createInkedCylinder(0.498, 0.498, 0.036, 24, 0xffffff, 1.02);
  stripe.group.position.set(0, 0.25, 0);
  rig.accessoryGroup.add(stripe.group);

  const tailL = createInkedToyBox([0.11, 0.28, 0.05], 0xef4444, 1.09);
  tailL.group.position.set(-0.08, 0.14, -0.52);
  tailL.group.rotation.set(0.35, 0, -0.28);
  const tailR = createInkedToyBox([0.11, 0.26, 0.05], 0xef4444, 1.09);
  tailR.group.position.set(0.09, 0.15, -0.52);
  tailR.group.rotation.set(0.30, 0, 0.26);
  rig.accessoryGroup.add(tailL.group, tailR.group);

  // Detachable chunky cartoon red boxing gloves
  const makeGlove = () => {
    const g = new THREE.Group();
    const fist = createInkedToyBox([0.48, 0.44, 0.50], 0xdc2626, 1.08);
    const cuff = createInkedToyBox([0.42, 0.16, 0.44], 0xffffff, 1.07);
    cuff.group.position.set(0, 0.26, 0);
    g.add(fist.group, cuff.group);
    g.position.set(0, -0.78, 0.04);
    g.visible = false;
    return g;
  };
  const leftGlove = makeGlove();
  const rightGlove = makeGlove();
  rig.leftArmPivot.add(leftGlove);
  rig.rightArmPivot.add(rightGlove);

  const baseReset = rig.reset;
  rig.reset = () => {
    baseReset();
    leftGlove.visible = false;
    rightGlove.visible = false;
  };
  rig.setGlovesVisible = (v) => {
    leftGlove.visible = v;
    rightGlove.visible = v;
  };

  return rig;
}

export function createBaconPartierRig() {
  const rig = buildBaseR6Rig({
    headHex: 0xeab676,
    headFillStr: "#EAB676",
    torsoHex: 0x7c3aed,
    armHex: 0xeab676,
    legHex: 0x1e293b,
  });

  // Neon party stripe on jacket torso
  const neonTrim = createInkedToyBox([0.28, 0.90, 0.50], 0xff5ea8, 1.02);
  neonTrim.group.position.set(0, 0.48, 0);
  rig.torsoPivot.add(neonTrim.group);

  // Iconic spiky brown Bacon Hair slabs
  const baconHair = new THREE.Group();
  const baconMatColor = 0x5c3419;
  const hairCap = createInkedCylinder(0.51, 0.50, 0.26, 20, baconMatColor, 1.06);
  hairCap.group.position.set(0, 0.34, -0.02);
  baconHair.add(hairCap.group);

  const strips = [
    { pos: [-0.34, 0.36, 0.24], rot: [0.35, -0.2, 0.28], size: [0.24, 0.16, 0.54] },
    { pos: [-0.14, 0.44, 0.26], rot: [0.25, -0.05, 0.10], size: [0.24, 0.18, 0.58] },
    { pos: [0.10, 0.45, 0.25], rot: [0.22, 0.08, -0.12], size: [0.24, 0.18, 0.58] },
    { pos: [0.32, 0.35, 0.22], rot: [0.32, 0.22, -0.32], size: [0.24, 0.16, 0.52] },
    { pos: [-0.46, 0.18, -0.10], rot: [0.1, 0.15, 0.18], size: [0.20, 0.48, 0.44] },
    { pos: [0.46, 0.18, -0.10], rot: [0.1, -0.15, -0.18], size: [0.20, 0.48, 0.44] },
    { pos: [0.0, 0.14, -0.44], rot: [-0.12, 0, 0], size: [0.84, 0.52, 0.24] },
  ];
  strips.forEach((s) => {
    const piece = createInkedToyBox(s.size, baconMatColor, 1.07);
    piece.group.position.set(...s.pos);
    piece.group.rotation.set(...s.rot);
    baconHair.add(piece.group);
  });
  rig.accessoryGroup.add(baconHair);

  // Striped party hat tilted jauntily on top of hair
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.14, 0.56, 0.02);
  hatGroup.rotation.set(0.08, 0, -0.22);
  const coneGeo = new THREE.ConeGeometry(0.28, 0.62, 16);
  const coneMat = createRobloxToonMat(0x38bdf8);
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.y = 0.28;
  cone.castShadow = true;
  const coneOut = new THREE.Mesh(
    new THREE.ConeGeometry(0.305, 0.66, 16),
    new THREE.MeshBasicMaterial({ color: INK_COLOR, side: THREE.BackSide })
  );
  coneOut.position.y = 0.28;
  const hatStripe = createInkedCylinder(0.20, 0.26, 0.12, 16, 0xff5ea8, 1.05);
  hatStripe.group.position.y = 0.16;
  const pom = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    createRobloxToonMat(0xfacc15)
  );
  pom.position.y = 0.60;
  hatGroup.add(cone, coneOut, hatStripe.group, pom);
  rig.accessoryGroup.add(hatGroup);

  // Detachable Neon Shades (cyan/pink frames — knocked off in Shot 2!)
  const shadesGroup = new THREE.Group();
  shadesGroup.position.set(0, 0.04, 0.49);
  const lensL = createInkedToyBox([0.32, 0.17, 0.06], 0x22d3ee, 1.12, {
    emissive: 0x0891b2,
    emissiveIntensity: 0.45,
  });
  lensL.group.position.set(-0.20, 0, 0);
  const lensR = createInkedToyBox([0.32, 0.17, 0.06], 0xff5ea8, 1.12, {
    emissive: 0xdb2777,
    emissiveIntensity: 0.45,
  });
  lensR.group.position.set(0.20, 0, 0);
  const bridge = createInkedToyBox([0.14, 0.05, 0.06], 0x1a1a1a, 1.05);
  bridge.group.position.set(0, 0.02, 0);
  shadesGroup.add(lensL.group, lensR.group, bridge.group);
  rig.accessoryGroup.add(shadesGroup);

  const baseReset = rig.reset;
  rig.reset = () => {
    baseReset();
    shadesGroup.visible = true;
    shadesGroup.position.set(0, 0.04, 0.49);
    shadesGroup.rotation.set(0, 0, 0);
  };
  rig.shadesGroup = shadesGroup;
  return rig;
}

export function createTownCrowdRig(variantIndex = 0) {
  const palettes = [
    { headHex: 0xffd1dc, headFillStr: "#FFD1DC", torsoHex: 0xff85c0, armHex: 0xffd1dc, legHex: 0x38bdf8, capHex: 0xfacc15 },
    { headHex: 0xbae6fd, headFillStr: "#BAE6FD", torsoHex: 0x38bdf8, armHex: 0xbae6fd, legHex: 0x6366f1, capHex: 0xff5ea8 },
    { headHex: 0xd8b4fe, headFillStr: "#D8B4FE", torsoHex: 0xa855f7, armHex: 0xd8b4fe, legHex: 0x0f172a, capHex: 0x34d399 },
    { headHex: 0xa7f3d0, headFillStr: "#A7F3D0", torsoHex: 0x10b981, armHex: 0xa7f3d0, legHex: 0x1e3a8a, capHex: 0xfb7185 },
    { headHex: 0xfef08a, headFillStr: "#FEF08A", torsoHex: 0xf59e0b, armHex: 0xfef08a, legHex: 0x475569, capHex: 0x22d3ee },
    { headHex: 0xfecdd3, headFillStr: "#FECDD3", torsoHex: 0xf43f5e, armHex: 0xfecdd3, legHex: 0x1e293b, capHex: 0xa78bfa },
  ];
  const p = palettes[variantIndex % palettes.length];
  const rig = buildBaseR6Rig(p);

  const cap = createInkedCylinder(0.49, 0.51, 0.22, 18, p.capHex, 1.07);
  cap.group.position.set(0, 0.34, 0);
  rig.accessoryGroup.add(cap.group);

  if (variantIndex % 2 === 0) {
    const brim = createInkedToyBox([0.62, 0.08, 0.38], p.capHex, 1.08);
    brim.group.position.set(0, 0.26, 0.36);
    rig.accessoryGroup.add(brim.group);
  } else {
    const bow = createInkedToyBox([0.46, 0.20, 0.16], 0xffffff, 1.08);
    bow.group.position.set(0, 0.48, 0.12);
    rig.accessoryGroup.add(bow.group);
  }
  return rig;
}

export function createBannedSilhouetteCue() {
  const root = new THREE.Group();
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x050810 });
  const rimMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.BackSide });

  const addPart = (size, pos) => {
    const geo = new THREE.BoxGeometry(...size);
    const mesh = new THREE.Mesh(geo, darkMat);
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(size[0] * 1.05, size[1] * 1.05, size[2] * 1.05),
      rimMat
    );
    mesh.position.set(...pos);
    rim.position.set(...pos);
    root.add(mesh, rim);
  };

  addPart([1.2, 1.25, 1.15], [0, 2.55, 0]);
  addPart([1.1, 1.35, 0.72], [0, 1.35, 0]);
  addPart([0.36, 1.35, 0.36], [-0.78, 1.35, 0]);
  addPart([0.36, 1.35, 0.36], [0.78, 1.35, 0]);
  addPart([0.42, 0.75, 0.44], [-0.28, 0.38, 0]);
  addPart([0.42, 0.75, 0.44], [0.28, 0.38, 0]);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.08), eyeMat);
  eyeL.position.set(-0.26, 2.55, 0.59);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.08), eyeMat);
  eyeR.position.set(0.26, 2.55, 0.59);
  root.add(eyeL, eyeR);

  return { root, eyeMat, rimMat };
}
