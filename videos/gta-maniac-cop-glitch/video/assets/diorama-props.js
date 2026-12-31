// Lightweight CPU-safe Enriched Miniature Diorama Props for `gta-maniac-cop-glitch`.
// Applies style/visual-keywords.md: GPU Instancing (InstancedMesh), Beveled Edges,
// Procedural Noise + Normal Maps, PBR Material Contrast, Contact Shadows, Decals, SSS glow.
// Zero readable prop text, zero copyrighted logos.

import * as THREE from "three";
import {
  createInkedBox,
  createInkedCylinder,
  createDioramaPbrMat,
  makeGlowSprite,
  MAT_PRESETS,
} from "./rigs/DioramaRigFactory.js";
import {
  createBeveledBoxGeometry,
  createContactShadowDisc,
  createDecalPlane,
  createFresnelRimMesh,
  getSurfaceTextures,
  enrichMulberry32,
} from "./rigs/VisualEnrichment.js";

export function mulberry32(seed) {
  return enrichMulberry32(seed);
}

// ===== GPU INSTANCED BRICK WALL EXPLOSION (60 -> 2 draw calls!) =====
export function buildBrickWallExplosion() {
  const group = new THREE.Group();
  const rng = mulberry32(301);
  const palette = [0xb91c1c, 0xdc2626, 0x991b1b, 0xc2410c, 0x7f1d1d];
  const rows = 5;
  const cols = 6;
  const count = rows * cols;

  const brickTex = getSurfaceTextures("brick", 0xffffff, 309, 1, 1);
  const geo = createBeveledBoxGeometry(0.52, 0.30, 0.32, 0.025, 1);
  const mat = createDioramaPbrMat(0xffffff, {
    roughness: 0.78,
    metalness: 0.04,
    map: brickTex.map,
    normalMap: brickTex.normalMap,
    normalScale: new THREE.Vector2(1.1, 1.1),
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.castShadow = true;
  inst.receiveShadow = true;

  const outGeo = createBeveledBoxGeometry(0.52 * 1.055, 0.30 * 1.055, 0.32 * 1.055, 0.026, 1);
  const outMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide });
  const outInst = new THREE.InstancedMesh(outGeo, outMat, count);

  const bricks = [];
  const cObj = new THREE.Color();
  let idx = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const bx = (col - 2.5) * 0.56 + (row % 2 ? 0.14 : -0.14);
      const by = 0.22 + row * 0.34;
      const bz = 0.0;
      cObj.setHex(palette[(row * 3 + col) % palette.length]);
      inst.setColorAt(idx, cObj);
      bricks.push({
        idx,
        bx,
        by,
        bz,
        vx: bx * 1.45 + (rng() - 0.5) * 2.2,
        vy: 1.8 + row * 0.8 + rng() * 1.6,
        vz: 2.2 + rng() * 3.8,
        rx: (rng() - 0.5) * 10,
        ry: (rng() - 0.5) * 10,
        rz: (rng() - 0.5) * 10,
      });
      idx++;
    }
  }
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

  const wallShadow = createContactShadowDisc(1.9, 0.72, 0.50);
  group.add(wallShadow, inst, outInst);

  const dummy = new THREE.Object3D();
  return {
    group,
    update(explodeT) {
      const e = Math.max(0, explodeT);
      for (const b of bricks) {
        dummy.position.set(
          b.bx + b.vx * e,
          Math.max(0.16, b.by + b.vy * e - 4.8 * e * e),
          b.bz + b.vz * e
        );
        dummy.rotation.set(b.rx * e, b.ry * e, b.rz * e);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        inst.setMatrixAt(b.idx, dummy.matrix);
        outInst.setMatrixAt(b.idx, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      outInst.instanceMatrix.needsUpdate = true;
      wallShadow.material.opacity = Math.max(0.12, 0.50 - e * 0.25);
    },
  };
}

export function buildGoldCrownStar() {
  // Iconic golden beveled metallic 3D crown & star (zero copyrighted logos!)
  const g = new THREE.Group();
  g.add(createContactShadowDisc(1.15, 0.65, 0.45));
  const crownOpts = { ...MAT_PRESETS.gold, bevel: 0.04, rimColor: 0xfde047, rimIntensity: 0.58 };
  const base = createInkedBox([1.85, 0.42, 0.52], 0xf5c428, 1.05, crownOpts);
  base.group.position.y = 0.55;
  const pL = createInkedBox([0.42, 0.72, 0.48], 0xfde047, 1.05, crownOpts);
  pL.group.position.set(-0.72, 1.08, 0);
  const pM = createInkedBox([0.46, 0.98, 0.50], 0xfde047, 1.05, crownOpts);
  pM.group.position.set(0, 1.22, 0);
  const pR = createInkedBox([0.42, 0.72, 0.48], 0xfde047, 1.05, crownOpts);
  pR.group.position.set(0.72, 1.08, 0);
  const gem = createInkedBox([0.32, 0.32, 0.58], 0xff2e5b, 1.06, {
    ...MAT_PRESETS.glass,
    bevel: 0.03,
    emissive: 0xff2e5b,
    emissiveIntensity: 0.55,
  });
  gem.group.position.set(0, 0.58, 0);
  gem.group.rotation.z = Math.PI / 4;
  const glow = makeGlowSprite("rgba(253,224,71,0.92)", "rgba(245,196,40,0.36)", 4.8);
  glow.position.y = 1.0;
  g.add(base.group, pL.group, pM.group, pR.group, gem.group, glow);
  return g;
}

export function buildOvalRacetrack() {
  const group = new THREE.Group();
  const trackTex = getSurfaceTextures("track", 0x374151, 412, 2, 2);
  const innerTex = getSurfaceTextures("asphalt", 0x4b5563, 419, 2, 2);

  const base = createInkedCylinder(3.4, 3.55, 0.24, 36, 0xffffff, 1.02, {
    roughness: 0.86,
    metalness: 0.05,
    map: trackTex.map,
    normalMap: trackTex.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
  base.group.scale.set(1.0, 1.0, 1.32);
  base.group.position.y = 0.12;

  const innerGrass = createInkedCylinder(1.85, 1.85, 0.27, 30, 0xffffff, 1.02, {
    roughness: 0.92,
    metalness: 0.02,
    map: innerTex.map,
    normalMap: innerTex.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
  });
  innerGrass.group.scale.set(1.0, 1.0, 1.38);
  innerGrass.group.position.y = 0.13;

  // Instanced dashed centerline markers (14 -> 1 draw call!)
  const dashCount = 14;
  const dashGeo = new THREE.BoxGeometry(0.14, 0.04, 0.42);
  const dashMat = createDioramaPbrMat(0xb8c1cc, { roughness: 0.72, metalness: 0.02 });
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < dashCount; i++) {
    const a = (i / dashCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 2.62, 0.26, Math.sin(a) * 3.45);
    dummy.rotation.set(0, -a, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dashes.setMatrixAt(i, dummy.matrix);
  }
  dashes.instanceMatrix.needsUpdate = true;

  // Subtle boot-scuff decal near left track apron where dev stands in s04
  const boots = createDecalPlane("boot", 1.15, 1.15, 444, 0.52);
  boots.position.set(-1.2, 0.26, 3.75);

  group.add(createContactShadowDisc(3.8, 4.9, 0.42), base.group, innerGrass.group, dashes, boots);
  return group;
}

export function buildNeonHeart(colorHex = 0xff2e93, scale = 1) {
  const heart = new THREE.Group();
  const pixels = [
    [-0.20, 0.24], [0.20, 0.24],
    [-0.34, 0.10], [-0.12, 0.10], [0.12, 0.10], [0.34, 0.10],
    [-0.26, -0.05], [0, -0.02], [0.26, -0.05],
    [-0.14, -0.20], [0.14, -0.20],
    [0, -0.34],
  ];
  const pOpts = {
    ...MAT_PRESETS.vinyl,
    bevel: 0.02,
    emissive: colorHex,
    emissiveIntensity: 0.42,
  };
  for (const [hx, hy] of pixels) {
    const px = createInkedBox([0.19, 0.19, 0.16], colorHex, 1.06, pOpts);
    px.group.position.set(hx, hy, 0);
    heart.add(px.group);
  }
  const glow = makeGlowSprite("rgba(255,46,147,0.88)", "rgba(255,46,147,0.24)", 2.0);
  heart.add(glow);
  heart.scale.setScalar(scale);
  return heart;
}

export function buildWantedStar(scale = 1) {
  const starShape = new THREE.Shape();
  const outer = 0.52;
  const inner = 0.23;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const geo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.024,
    bevelSegments: 2,
  });
  geo.center();
  geo.computeVertexNormals();
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(
    geo,
    createDioramaPbrMat(0xfde047, {
      ...MAT_PRESETS.gold,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.28,
    })
  );
  const out = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide }));
  out.scale.setScalar(1.09);
  const rim = createFresnelRimMesh(geo, 0xfff8b5, 0.58, 2.2, 1.015);
  const glow = makeGlowSprite("rgba(253,224,71,0.95)", "rgba(245,196,40,0.34)", 2.2);
  g.add(mesh, out, rim, glow);
  g.scale.setScalar(scale);
  return g;
}

// ===== NEON CITY CLUSTER WITH INSTANCED WINDOW STRIPS + NOISE NORMAL MAPS =====
export function buildNeonCityCluster() {
  const group = new THREE.Group();
  const specs = [
    [-2.7, -2.5, 1.4, 5.2, 1.3, 0x1e1b4b, 0xff2e93],
    [-1.2, -3.2, 1.5, 6.8, 1.4, 0x172554, 0x00e5ff],
    [0.5, -3.4, 1.6, 5.8, 1.4, 0x311042, 0xff2e93],
    [2.2, -2.8, 1.4, 7.2, 1.3, 0x1e1b4b, 0x00e5ff],
    [-3.1, -0.8, 1.1, 3.6, 1.2, 0x231942, 0xf5c428],
    [3.0, -0.9, 1.2, 4.1, 1.2, 0x1b263b, 0xff2e93],
  ];

  const windowRecords = [];
  for (let s = 0; s < specs.length; s++) {
    const [x, z, w, h, d, bodyHex, neonHex] = specs[s];
    const bTex = getSurfaceTextures("building", bodyHex, 601 + s * 13, 1, 2);
    const b = createInkedBox([w, h, d], 0xffffff, 1.03, {
      roughness: 0.44,
      metalness: 0.22,
      envMapIntensity: 1.1,
      bevel: 0.045,
      map: bTex.map,
      normalMap: bTex.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
    });
    b.group.position.set(x, h / 2, z);
    group.add(b.group);

    // Subtle roof trim strip (glowing neon)
    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, 0.14, d + 0.08),
      new THREE.MeshBasicMaterial({ color: neonHex })
    );
    roofTrim.position.set(x, h - 0.12, z);
    group.add(roofTrim);

    for (let wy = 1.0; wy < h - 0.6; wy += 0.9) {
      windowRecords.push({
        x,
        y: wy,
        z: z + d / 2 + 0.02,
        w: w * 0.72,
        hex: wy % 1.8 < 0.9 ? neonHex : 0xfde047,
      });
    }
  }

  // GPU Instanced glowing window strips (30+ -> 1 draw call!)
  const winGeo = new THREE.BoxGeometry(1, 0.14, 0.06);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const winInst = new THREE.InstancedMesh(winGeo, winMat, windowRecords.length);
  const dummy = new THREE.Object3D();
  const cObj = new THREE.Color();
  windowRecords.forEach((rec, i) => {
    dummy.position.set(rec.x, rec.y, rec.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(rec.w, 1, 1);
    dummy.updateMatrix();
    winInst.setMatrixAt(i, dummy.matrix);
    cObj.setHex(rec.hex);
    winInst.setColorAt(i, cObj);
  });
  winInst.instanceMatrix.needsUpdate = true;
  if (winInst.instanceColor) winInst.instanceColor.needsUpdate = true;
  group.add(winInst);

  return group;
}

// ===== GPU INSTANCED RISING GOLD COIN TOWERS (76 -> 2 draw calls!) =====
export function buildCoinStacks() {
  const root = new THREE.Group();
  const specs = [
    [-2.1, -0.2, 10],
    [-1.4, 0.7, 7],
    [1.6, 0.5, 9],
    [2.3, -0.3, 12],
  ];
  const totalCoins = specs.reduce((acc, s) => acc + s[2], 0);
  const coinGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.22, 16);
  const coinMat = createDioramaPbrMat(0xffffff, {
    ...MAT_PRESETS.gold,
    emissive: 0x3b2a00,
    emissiveIntensity: 0.25,
  });
  const inst = new THREE.InstancedMesh(coinGeo, coinMat, totalCoins);
  inst.castShadow = true;
  inst.receiveShadow = true;

  const outGeo = new THREE.CylinderGeometry(0.46 * 1.05, 0.46 * 1.05, 0.22 * 1.05, 16);
  const outMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide });
  const outInst = new THREE.InstancedMesh(outGeo, outMat, totalCoins);

  const stackMeta = [];
  const cObj = new THREE.Color();
  let idx = 0;
  for (const [sx, sz, count] of specs) {
    const sh = createContactShadowDisc(0.56, 0.56, 0.54);
    sh.position.set(sx, 0.02, sz);
    root.add(sh);
    const items = [];
    for (let i = 0; i < count; i++) {
      cObj.setHex(i % 2 === 0 ? 0xf5c428 : 0xfde047);
      inst.setColorAt(idx, cObj);
      items.push({ idx, baseY: i * 0.26 + 0.12 });
      idx++;
    }
    stackMeta.push({ sx, sz, height: count * 0.26, items, yOffset: 0 });
  }
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

  root.add(inst, outInst);
  const dummy = new THREE.Object3D();

  function setRise(riseOffsets) {
    stackMeta.forEach((st, sIdx) => {
      const yo = Array.isArray(riseOffsets) ? riseOffsets[sIdx] : riseOffsets;
      for (const it of st.items) {
        dummy.position.set(st.sx, it.baseY + yo, st.sz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        inst.setMatrixAt(it.idx, dummy.matrix);
        outInst.setMatrixAt(it.idx, dummy.matrix);
      }
    });
    inst.instanceMatrix.needsUpdate = true;
    outInst.instanceMatrix.needsUpdate = true;
  }

  setRise(0);
  return { root, stacks: stackMeta, setRise };
}

export function buildLaunchRamp() {
  const g = new THREE.Group();
  const rampTex = getSurfaceTextures("asphalt", 0x1e293b, 619, 1, 1);
  const deck = createInkedBox([1.75, 0.22, 2.8], 0xffffff, 1.04, {
    roughness: 0.72,
    metalness: 0.15,
    bevel: 0.03,
    map: rampTex.map,
    normalMap: rampTex.normalMap,
  });
  deck.group.position.set(0, 0.58, 0);
  deck.group.rotation.x = -0.36;
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.06, 2.5),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff })
  );
  stripe.position.set(0, 0.70, 0);
  stripe.rotation.x = -0.36;
  g.add(createContactShadowDisc(1.1, 1.5, 0.52), deck.group, stripe);
  return g;
}

export function buildNeonPalmTree() {
  const tree = new THREE.Group();
  tree.add(createContactShadowDisc(0.95, 0.95, 0.52));
  const trunkSegs = [
    [0.0, 0.55, 0.0, 0.08],
    [-0.12, 1.5, 0.0, 0.14],
    [-0.32, 2.45, 0.0, 0.12],
    [-0.45, 3.35, 0.0, 0.04],
  ];
  for (const [tx, ty, tz, rz] of trunkSegs) {
    const seg = createInkedCylinder(0.22, 0.26, 1.05, 8, 0x7c2d12, 1.05, {
      roughness: 0.85,
      metalness: 0.04,
    });
    seg.group.position.set(tx, ty, tz);
    seg.group.rotation.z = rz;
    tree.add(seg.group);
  }
  // Subsurface-scattering neon palm fronds (emissive glow tint)
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const hex = i % 2 === 0 ? 0xff2e93 : 0x00e5ff;
    const frond = createInkedBox([0.48, 0.12, 1.75], hex, 1.05, {
      ...MAT_PRESETS.vinyl,
      bevel: 0,
      emissive: hex,
      emissiveIntensity: 0.34,
    });
    const pivot = new THREE.Group();
    pivot.position.set(-0.45, 3.85, 0);
    pivot.rotation.y = ang;
    frond.group.position.set(0, -0.18, 0.85);
    frond.group.rotation.x = 0.34;
    pivot.add(frond.group);
    tree.add(pivot);
  }
  const glow = makeGlowSprite("rgba(255,46,147,0.78)", "rgba(0,229,255,0.30)", 4.6);
  glow.position.set(-0.45, 3.95, 0.2);
  tree.add(glow);
  return tree;
}

export function buildStampHammer() {
  // Heavy glossy beveled red X rubber-stamp hammer (zero readable text!)
  const g = new THREE.Group();
  const handle = createInkedCylinder(0.24, 0.30, 2.4, 12, 0x1e293b, 1.05, MAT_PRESETS.chrome);
  handle.group.position.set(0, 1.85, 0);
  const block = createInkedBox([2.4, 0.72, 1.8], 0xff2e5b, 1.05, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.055,
    rimColor: 0xff9eb5,
    rimIntensity: 0.45,
  });
  block.group.position.set(0, 0.50, 0);
  const pad = createInkedBox([2.6, 0.22, 1.98], 0x991b1b, 1.04, {
    ...MAT_PRESETS.rubber,
    bevel: 0.03,
  });
  pad.group.position.set(0, 0.08, 0);

  const x1 = createInkedBox([1.5, 0.24, 0.14], 0xffffff, 1.05, { ...MAT_PRESETS.vinyl, bevel: 0 });
  x1.group.position.set(0, 0.50, 0.94);
  x1.group.rotation.z = Math.PI / 4;
  const x2 = createInkedBox([1.5, 0.24, 0.14], 0xffffff, 1.05, { ...MAT_PRESETS.vinyl, bevel: 0 });
  x2.group.position.set(0, 0.50, 0.94);
  x2.group.rotation.z = -Math.PI / 4;
  g.add(handle.group, block.group, pad.group, x1.group, x2.group);
  return g;
}

export function buildCircuitWireSnap() {
  const g = new THREE.Group();
  const pcbTex = getSurfaceTextures("pcb", 0x132238, 555, 2, 2);
  const pcb = createInkedBox([7.2, 0.24, 5.2], 0xffffff, 1.02, {
    roughness: 0.52,
    metalness: 0.22,
    bevel: 0.04,
    map: pcbTex.map,
    normalMap: pcbTex.normalMap,
    normalScale: new THREE.Vector2(1.2, 1.2),
  });
  pcb.group.position.y = 0.12;
  g.add(pcb.group);

  // Electrical scorch decal visible on snap
  const scorchDecal = createDecalPlane("scorch_glow", 2.9, 2.9, 559, 0.92);
  scorchDecal.position.set(0, 0.255, 0);
  scorchDecal.visible = false;
  g.add(scorchDecal);

  // Brass/steel metallic terminal posts left & right
  const termOpts = { ...MAT_PRESETS.chrome, bevel: 0.04 };
  const termL = createInkedBox([0.65, 0.85, 0.65], 0x64748b, 1.05, termOpts);
  termL.group.position.set(-2.3, 0.52, 0);
  const termR = createInkedBox([0.65, 0.85, 0.65], 0x64748b, 1.05, termOpts);
  termR.group.position.set(2.3, 0.52, 0);
  g.add(createContactShadowDisc(0.52, 0.52, 0.52), termL.group, termR.group);

  const wireLPivot = new THREE.Group();
  wireLPivot.position.set(-2.0, 0.72, 0);
  const wireL = createInkedBox([2.05, 0.22, 0.22], 0xf5c428, 1.06, {
    ...MAT_PRESETS.gold,
    bevel: 0.03,
    emissive: 0x7a5400,
    emissiveIntensity: 0.35,
  });
  wireL.group.position.set(1.02, 0, 0);
  wireLPivot.add(wireL.group);
  g.add(wireLPivot);

  const wireRPivot = new THREE.Group();
  wireRPivot.position.set(2.0, 0.72, 0);
  const wireR = createInkedBox([2.05, 0.22, 0.22], 0xf5c428, 1.06, {
    ...MAT_PRESETS.gold,
    bevel: 0.03,
    emissive: 0x7a5400,
    emissiveIntensity: 0.35,
  });
  wireR.group.position.set(-1.02, 0, 0);
  wireRPivot.add(wireR.group);
  g.add(wireRPivot);

  const bolt = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.5, 0.24), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
  b1.position.set(-0.2, 1.5, 0);
  b1.rotation.z = -0.3;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  b2.position.set(0.18, 0.9, 0);
  b2.rotation.z = 0.35;
  const glow = makeGlowSprite("rgba(0,229,255,0.95)", "rgba(0,229,255,0.38)", 4.6);
  glow.position.set(0, 0.95, 0.35);
  bolt.add(b1, b2, glow);
  bolt.visible = false;
  g.add(bolt);

  const sparks = [];
  const rng = mulberry32(555);
  for (let i = 0; i < 14; i++) {
    const sp = createInkedBox([0.22, 0.22, 0.22], i % 2 === 0 ? 0x00e5ff : 0xfde047, 1.08, {
      bevel: 0,
      emissive: i % 2 === 0 ? 0x00e5ff : 0xfde047,
      emissiveIntensity: 0.72,
    });
    sp.group.visible = false;
    g.add(sp.group);
    const a = (i / 14) * Math.PI * 2;
    const spd = 2.4 + rng() * 2.8;
    sparks.push({ group: sp.group, vx: Math.cos(a) * spd, vy: 1.8 + rng() * 2.8, vz: (rng() - 0.5) * 2.2 });
  }

  return { g, wireLPivot, wireRPivot, bolt, scorchDecal, sparks };
}

export function buildChaseRoad() {
  const g = new THREE.Group();
  const roadTex = getSurfaceTextures("asphalt", 0x162030, 811, 2, 6);
  const road = createInkedBox([8.2, 0.16, 28], 0xffffff, 1.01, {
    roughness: 0.72,
    metalness: 0.12,
    bevel: 0.02,
    map: roadTex.map,
    normalMap: roadTex.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
  road.group.position.set(0, 0.08, -2);
  g.add(road.group);

  // GPU Instanced yellow dashed center markers
  const zVals = [];
  for (let z = -14; z <= 10; z += 2.2) zVals.push(z);
  const dashInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.18, 0.04, 1.1),
    createDioramaPbrMat(0xf5c428, { roughness: 0.5, metalness: 0.05 }),
    zVals.length
  );
  const dummy = new THREE.Object3D();
  zVals.forEach((z, i) => {
    dummy.position.set(0, 0.18, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    dashInst.setMatrixAt(i, dummy.matrix);
  });
  dashInst.instanceMatrix.needsUpdate = true;
  g.add(dashInst);

  // Subtle tire skid decals along fleeing lanes
  for (const sx of [-1.7, 0.0, 1.7]) {
    const sk = createDecalPlane("skid", 1.1, 4.4, 821 + Math.round(sx * 10), 0.56);
    sk.position.set(sx, 0.175, -1.5);
    g.add(sk);
  }

  const eL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 28), new THREE.MeshBasicMaterial({ color: 0xff2e5b }));
  eL.position.set(-4.0, 0.20, -2);
  const eR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 28), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
  eR.position.set(4.0, 0.20, -2);
  g.add(eL, eR);
  return g;
}

export function buildWaypointAndSkids() {
  const g = new THREE.Group();
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 5.2, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.44, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  pillar.position.set(-2.3, 2.7, -1.6);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(-2.3, 0.20, -1.6);
  const marker = createInkedBox([0.55, 0.55, 0.55], 0x22c55e, 1.06, {
    ...MAT_PRESETS.vinyl,
    bevel: 0.04,
    emissive: 0x22c55e,
    emissiveIntensity: 0.5,
  });
  marker.group.position.set(-2.3, 3.6, -1.6);
  marker.group.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  g.add(pillar, ring, marker.group);

  // Dark rubber donut scuff ring under neon pink skid mark
  const darkScuff = new THREE.Mesh(
    new THREE.RingGeometry(1.36, 2.02, 32),
    new THREE.MeshBasicMaterial({ color: 0x05070a, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
  );
  darkScuff.rotation.x = -Math.PI / 2;
  darkScuff.position.set(0.35, 0.175, 0.4);
  const skidRing = new THREE.Mesh(
    new THREE.RingGeometry(1.48, 1.90, 32),
    new THREE.MeshBasicMaterial({ color: 0xff2e93, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  skidRing.rotation.x = -Math.PI / 2;
  skidRing.position.set(0.35, 0.20, 0.4);
  g.add(darkScuff, skidRing);

  return { g, marker };
}

export function buildTableFlipTile() {
  const pivot = new THREE.Group();
  const slabTex = getSurfaceTextures("asphalt", 0x1f2937, 901, 2, 2);
  const slab = createInkedBox([8.6, 0.55, 8.6], 0xffffff, 1.02, {
    roughness: 0.72,
    metalness: 0.16,
    bevel: 0.05,
    map: slabTex.map,
    normalMap: slabTex.normalMap,
  });
  pivot.add(slab.group);

  const topTrack = buildOvalRacetrack();
  topTrack.scale.setScalar(0.88);
  topTrack.position.y = 0.28;
  pivot.add(topTrack);

  const underside = new THREE.Group();
  underside.rotation.x = Math.PI;
  underside.position.y = -0.28;
  const miniCity = buildNeonCityCluster();
  miniCity.scale.setScalar(0.76);
  miniCity.position.set(0, 0, 1.1);
  underside.add(miniCity);
  pivot.add(underside);

  return pivot;
}
