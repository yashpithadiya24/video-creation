// Episode-local Tactile Macro Cutaway 3D models for `creeper-broken-pig-cutaway`
// Built strictly with Style 02 clay-resin PBR + Brass gears + 35-deg local clipping plane.

import * as THREE from "three";
import {
  STYLE02_PALETTE,
  lerp,
  mulberry32,
  createClayMaterial,
  createCreeperCamoTexture,
  createTntSideTexture,
  createTntTopTexture,
  createGrassTopTexture,
  createGrassSideTexture,
  createBeveledBox,
  createBrassGearMesh,
  createClockDialMesh,
  createGlowSprite,
  createContactShadow,
  getMicroGrainBump,
} from "./three/CutawayHelpers.js";

// 1. Matte Clay-Resin Creeper with animated 35-degree anatomical cutaway plane
export function createClayCreeperCutaway() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Single animated 35-deg clipping plane slicing front-right exterior shell only
  const cutPlane = new THREE.Plane(new THREE.Vector3(-0.78, -0.28, -0.56).normalize(), 2.2);
  const sliceEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xd91a2a,
    emissive: 0xff5900,
    emissiveIntensity: 1.6,
    roughness: 0.4,
    transparent: true,
    opacity: 0.0,
  });

  const camoTex = createCreeperCamoTexture(404, false);
  const camoFaceTex = createCreeperCamoTexture(404, true);
  const bumpTex = getMicroGrainBump(707);

  const shellMat = new THREE.MeshStandardMaterial({
    map: camoTex,
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.80,
    metalness: 0.0,
    clippingPlanes: [cutPlane],
    clipShadows: true,
    side: THREE.DoubleSide,
  });

  const headFaceMat = new THREE.MeshStandardMaterial({
    map: camoFaceTex,
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.82,
    metalness: 0.0,
    clippingPlanes: [cutPlane],
    clipShadows: true,
    side: THREE.DoubleSide,
  });

  const solidCamoMat = new THREE.MeshStandardMaterial({
    map: camoTex,
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.80,
    metalness: 0.0,
  });

  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x2c3338,
    bumpMap: bumpTex,
    bumpScale: 0.015,
    roughness: 0.88,
    metalness: 0.08,
    side: THREE.FrontSide,
  });

  // Back & Left structural walls (remain intact behind the cutaway slice!)
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0x455841,
    roughness: 0.78,
    metalness: 0.05,
  });

  // --- Feet (4 stubby blocks resting at y = 0.0) ---
  const feetCoords = [
    [-0.25, 0.34, 0.31],  // front-left
    [0.25, 0.34, 0.31],   // front-right (sliced cleanly!)
    [-0.25, 0.34, -0.31], // back-left
    [0.25, 0.34, -0.31],  // back-right
  ];
  const feet = [];
  feetCoords.forEach(([fx, fy, fz], idx) => {
    const fg = new THREE.Group();
    const isSlicedFoot = idx === 1;
    const fMesh = new THREE.Mesh(
      createBeveledBox(0.42, 0.68, 0.42, 0.018),
      isSlicedFoot ? shellMat : solidCamoMat
    );
    fMesh.castShadow = true;
    fMesh.receiveShadow = true;
    fg.add(fMesh);
    if (isSlicedFoot) {
      // Exposed brass capacitor cell inside front-right foot cavity
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.54, 0.28), cavityMat);
      inner.position.set(0, 0.02, -0.02);
      fg.add(inner);
      const cell = new THREE.Mesh(
        createBeveledBox(0.16, 0.24, 0.16, 0.015),
        new THREE.MeshStandardMaterial({ color: 0xc99738, roughness: 0.34, metalness: 0.78 })
      );
      cell.position.set(0.02, -0.04, 0.05);
      fg.add(cell);
    }
    fg.position.set(fx, fy, fz);
    body.add(fg);
    feet.push(fg);
  });

  // --- Torso: outer shell (clipped) + solid recessed dark cavity walls ---
  const torsoOuter = new THREE.Mesh(createBeveledBox(0.92, 1.44, 0.54, 0.024), shellMat);
  torsoOuter.position.set(0, 1.40, 0);
  torsoOuter.castShadow = true;
  torsoOuter.receiveShadow = true;
  body.add(torsoOuter);

  // Inner torso dark clay walls (Back, Left, Floor, Roof)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.38, 0.08), cavityMat);
  backWall.position.set(0, 1.40, -0.22);
  body.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 0.48), cavityMat);
  leftWall.position.set(-0.39, 1.40, -0.01);
  body.add(leftWall);

  const floorWall = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.48), cavityMat);
  floorWall.position.set(0, 0.72, -0.01);
  body.add(floorWall);

  const rightRib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.36, 0.22), ribMat);
  rightRib.position.set(0.39, 1.40, -0.11);
  body.add(rightRib);

  // Dry-leaf internal structural shelf ribs
  for (const ry of [1.14, 1.76]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.34), ribMat);
    rib.position.set(0, ry, -0.04);
    body.add(rib);
  }

  // --- Head: intact left-front with Creeper face + clipped shell exposing upper clock cavity ---
  const headMats = [
    shellMat, // +X right
    shellMat, // -X left
    shellMat, // +Y top
    shellMat, // -Y bottom
    headFaceMat, // +Z front (Creeper face!)
    shellMat, // -Z back
  ];
  const headOuter = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.00, 1.00), headMats);
  headOuter.position.set(0, 2.60, 0);
  headOuter.castShadow = true;
  headOuter.receiveShadow = true;
  body.add(headOuter);

  // Thick clay inner head shell (Back, Left, Top-left corner) so cutaway looks carved & solid
  const headBack = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.92, 0.14), cavityMat);
  headBack.position.set(0, 2.60, -0.40);
  body.add(headBack);

  const headLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.92), solidCamoMat);
  headLeft.position.set(-0.37, 2.60, 0);
  headLeft.castShadow = true;
  body.add(headLeft);

  const headLeftInner = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.86, 0.84), cavityMat);
  headLeftInner.position.set(-0.20, 2.60, 0);
  body.add(headLeftInner);

  const headFloor = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.065, 0.72), ribMat);
  headFloor.position.set(0, 2.13, -0.06);
  body.add(headFloor);

  // Solid emerald top roof lip framing the clock cavity (matches style-sheet.png)
  const headRoof = new THREE.Mesh(createBeveledBox(1.04, 0.12, 1.00, 0.018), solidCamoMat);
  headRoof.position.set(0, 3.04, 0);
  headRoof.castShadow = true;
  body.add(headRoof);

  // Solid front-left Creeper face overlay (unclipped on left half so eyes/frown stay unmistakable!)
  const faceHalfGeo = new THREE.PlaneGeometry(0.42, 0.92);
  const faceTexLeft = camoFaceTex.clone();
  faceTexLeft.repeat.set(0.404, 0.92);
  faceTexLeft.offset.set(0.0, 0.04);
  faceTexLeft.needsUpdate = true;
  const faceLeftMesh = new THREE.Mesh(
    faceHalfGeo,
    new THREE.MeshStandardMaterial({
      map: faceTexLeft,
      bumpMap: bumpTex,
      bumpScale: 0.02,
      roughness: 0.82,
    })
  );
  faceLeftMesh.position.set(-0.31, 2.60, 0.506);
  body.add(faceLeftMesh);

  // Crisp sleek glowing laser-slice plane bar shown only while cutting open
  const sliceBar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.022, 0.036), sliceEdgeMat);
  sliceBar.position.set(0.08, 2.0, 0.52);
  sliceBar.rotation.z = -0.56;
  body.add(sliceBar);

  // --- INTERNAL MECHANICS (NEVER CLIPPED!) ---
  // 1) Round cream analog clock dial inside upper head (right-of-center)
  const clockDial = createClockDialMesh(0.22);
  clockDial.position.set(0.05, 2.66, 0.08);
  clockDial.rotation.y = 0.08;
  body.add(clockDial);

  // 2) Intermeshing brass clockwork gears inside head & lower chest
  const gears = [];
  const gearSpecs = [
    { x: 0.30, y: 2.38, z: 0.04, outerR: 0.21, innerR: 0.16, holeR: 0.045, teeth: 12, speed: 1.5, phase: 0.0 },
    { x: 0.06, y: 2.25, z: 0.11, outerR: 0.15, innerR: 0.11, holeR: 0.035, teeth: 9, speed: -2.0, phase: 0.34 },
    { x: 0.26, y: 1.98, z: 0.08, outerR: 0.17, innerR: 0.13, holeR: 0.04, teeth: 10, speed: 1.8, phase: 0.15 },
    { x: 0.12, y: 0.96, z: 0.06, outerR: 0.22, innerR: 0.17, holeR: 0.045, teeth: 12, speed: -1.45, phase: 0.2 },
    { x: -0.15, y: 0.92, z: 0.04, outerR: 0.14, innerR: 0.105, holeR: 0.032, teeth: 8, speed: 2.18, phase: 0.4 },
  ];
  for (const gs of gearSpecs) {
    const g = createBrassGearMesh(gs);
    g.position.set(gs.x, gs.y, gs.z);
    body.add(g);
    gears.push({ mesh: g, speed: gs.speed, phase: gs.phase });
  }

  // 3) Central Pulsing TNT Core Block + Fuse + Spark!
  const tntGroup = new THREE.Group();
  tntGroup.position.set(0.06, 1.46, 0.05);
  const tntSideMat = new THREE.MeshStandardMaterial({
    map: createTntSideTexture(),
    bumpMap: bumpTex,
    bumpScale: 0.012,
    roughness: 0.68,
    metalness: 0.0,
    emissive: 0xff3b00,
    emissiveIntensity: 0.14,
  });
  const tntTopMat = new THREE.MeshStandardMaterial({
    map: createTntTopTexture(),
    roughness: 0.72,
    metalness: 0.0,
  });
  // Depth 0.38 (z=-0.15..+0.23) stays tucked cleanly 0.04 inside torsoOuter (+0.27) when closed!
  const tntMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.38), [
    tntSideMat,
    tntSideMat,
    tntTopMat,
    tntTopMat,
    tntSideMat,
    tntSideMat,
  ]);
  tntMesh.castShadow = true;
  tntGroup.add(tntMesh);

  // Curling fuse cord atop TNT
  const fuseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.28, 0.0),
    new THREE.Vector3(0.04, 0.39, 0.04),
    new THREE.Vector3(0.09, 0.45, 0.09),
  ]);
  const fuseMesh = new THREE.Mesh(
    new THREE.TubeGeometry(fuseCurve, 10, 0.022, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.9 })
  );
  tntGroup.add(fuseMesh);

  const fuseGlow = createGlowSprite(STYLE02_PALETTE.moltenOrange, 0.58, 0.92);
  fuseGlow.position.set(0.09, 0.47, 0.09);
  tntGroup.add(fuseGlow);

  const sparkCore = createGlowSprite(0xfff4a8, 0.26, 0.98);
  sparkCore.position.set(0.09, 0.47, 0.09);
  tntGroup.add(sparkCore);

  body.add(tntGroup);

  // 4) Rich molten-orange #FF5900 Redstone Conduit Pipes (stays vivid orange under ACESFilmic!)
  const conduitMat = new THREE.MeshStandardMaterial({
    color: 0xff3b00,
    emissive: 0xff3300,
    emissiveIntensity: 1.75,
    roughness: 0.3,
    metalness: 0.12,
  });
  const conduitPaths = [
    [
      new THREE.Vector3(-0.20, 2.86, 0.19),
      new THREE.Vector3(0.36, 2.86, 0.19),
      new THREE.Vector3(0.41, 2.50, 0.19),
      new THREE.Vector3(0.38, 1.98, 0.20),
      new THREE.Vector3(0.34, 1.50, 0.22),
      new THREE.Vector3(0.36, 0.78, 0.22),
      new THREE.Vector3(0.28, 0.34, 0.29),
    ],
    [
      new THREE.Vector3(-0.18, 2.28, 0.20),
      new THREE.Vector3(-0.29, 1.92, 0.21),
      new THREE.Vector3(-0.30, 1.48, 0.21),
      new THREE.Vector3(-0.16, 1.46, 0.22),
    ],
    [
      new THREE.Vector3(-0.30, 1.48, 0.21),
      new THREE.Vector3(-0.30, 0.80, 0.22),
      new THREE.Vector3(0.08, 0.76, 0.22),
    ],
  ];
  const conduitGlows = [];
  for (const pts of conduitPaths) {
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.024, 6, false), conduitMat);
    body.add(tube);
    // Lightweight additive glow dots at bends
    for (let i = 1; i < pts.length - 1; i += 2) {
      const sp = createGlowSprite(STYLE02_PALETTE.moltenOrange, 0.30, 0.42);
      sp.position.copy(pts[i]);
      body.add(sp);
      conduitGlows.push(sp);
    }
  }

  // Deterministic fuse spark particles (THREE.Points)
  const sparkCount = 18;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkSeeds = [];
  const sRng = mulberry32(902);
  for (let i = 0; i < sparkCount; i++) {
    sparkSeeds.push({
      vx: (sRng() - 0.35) * 0.9,
      vy: 0.45 + sRng() * 1.15,
      vz: 0.25 + sRng() * 0.85,
      phase: sRng(),
    });
  }
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      color: 0xffd25a,
      size: 0.048,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  body.add(sparks);

  // Soft internal warm point light inside chest cavity illuminating brass gears!
  const coreLight = new THREE.PointLight(STYLE02_PALETTE.moltenOrange, 1.8, 3.6, 1.4);
  coreLight.position.set(0.14, 1.62, 0.56);
  body.add(coreLight);

  const contactShadow = createContactShadow(0.86, 0.72, 0.36);
  root.add(contactShadow);

  function setCutawayProgress(p, showSliceEdge = false) {
    // p = 0 -> closed shell; p = 1 -> fully sliced open revealing head clock, gears & TNT
    const c = Math.max(0, Math.min(1, p));
    cutPlane.constant = 2.05 - c * 1.63;
    if (showSliceEdge && c > 0.02 && c < 0.98) {
      sliceEdgeMat.opacity = Math.sin(c * Math.PI) * 0.9;
      sliceBar.visible = true;
      sliceBar.position.set(0.32 - c * 0.45, 2.88 - c * 1.48, 0.54);
    } else {
      sliceBar.visible = false;
      sliceEdgeMat.opacity = 0;
    }
  }

  function updateInternals(t, pulseAmp = 1.0, gearScale = 1.0, tntDropOffset = 0.0, conduitPower = 1.0) {
    clockDial.userData.setTime(t);
    for (const g of gears) {
      g.mesh.rotation.z = t * g.speed * gearScale + g.phase;
    }
    tntGroup.position.set(0.06, 1.46 + tntDropOffset, 0.05);
    const pulse = 1.0 + Math.sin(t * 7.2) * 0.045 * pulseAmp;
    tntMesh.scale.setScalar(pulse);
    tntSideMat.emissiveIntensity = (0.14 + Math.max(0, Math.sin(t * 7.2)) * 0.42 * pulseAmp) * conduitPower;
    const flick = 0.85 + 0.3 * Math.abs(Math.sin(t * 23.0 + Math.sin(t * 11.0)));
    fuseGlow.scale.setScalar(0.56 * flick * (0.85 + 0.25 * pulseAmp));
    sparkCore.scale.setScalar(0.24 * flick);
    conduitMat.emissiveIntensity = (1.55 + 0.45 * Math.sin(t * 8.5)) * conduitPower;
    coreLight.intensity = (1.4 + 0.9 * flick * pulseAmp) * conduitPower;
    for (let i = 0; i < conduitGlows.length; i++) {
      conduitGlows[i].material.opacity = Math.min(1.0, (0.28 + 0.2 * Math.sin(t * 8.5 + i)) * conduitPower);
    }
    // Update deterministic fuse sparks
    const arr = sparkGeo.attributes.position.array;
    const originX = 0.15;
    const originY = 1.93 + tntDropOffset;
    const originZ = 0.14;
    for (let i = 0; i < sparkCount; i++) {
      const s = sparkSeeds[i];
      const age = (t * 2.1 + s.phase) % 1.0;
      arr[i * 3] = originX + s.vx * age * 0.55;
      arr[i * 3 + 1] = originY + s.vy * age * 0.52 - 0.8 * age * age;
      arr[i * 3 + 2] = originZ + s.vz * age * 0.45;
    }
    sparkGeo.attributes.position.needsUpdate = true;
  }

  return {
    root,
    body,
    feet,
    headOuter,
    tntGroup,
    coreLight,
    contactShadow,
    setCutawayProgress,
    updateInternals,
  };
}

// 2. Matte Pink Clay-Resin Voxel Pig (morphable into tall proto-Creeper!)
export function createClayPigMorph() {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  const pinkMat = createClayMaterial(STYLE02_PALETTE.clayPink, {
    roughness: 0.82,
    bumpScale: 0.02,
    seed: 202,
    edgeAO: 0.12,
  });
  const snoutMat = createClayMaterial(0xdc7f90, {
    roughness: 0.78,
    bumpScale: 0.016,
    seed: 205,
    edgeAO: 0.1,
  });
  const darkMat = createClayMaterial(0x1a1d21, { roughness: 0.6, seed: 209, edgeAO: 0.0 });
  const eyeWhiteMat = createClayMaterial(0xf7f5f3, { roughness: 0.55, seed: 210, edgeAO: 0.0 });
  const nostrilMat = createClayMaterial(0x7e3746, { roughness: 0.72, seed: 211, edgeAO: 0.0 });

  // Torso (centered above legs)
  const torso = new THREE.Mesh(createBeveledBox(0.92, 0.76, 1.38, 0.028), pinkMat);
  torso.position.set(0, 0.80, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  rig.add(torso);

  // Subtle decorative horizontal clay mold seam
  const seam = new THREE.Mesh(
    new THREE.BoxGeometry(0.935, 0.016, 1.395),
    createClayMaterial(0xd48594, { roughness: 0.86, seed: 215, edgeAO: 0 })
  );
  seam.position.set(0, 0.80, 0);
  rig.add(seam);

  // Head assembly
  const head = new THREE.Group();
  const headBox = new THREE.Mesh(createBeveledBox(0.76, 0.72, 0.72, 0.026), pinkMat);
  headBox.castShadow = true;
  headBox.receiveShadow = true;
  head.add(headBox);

  // Protruding snout
  const snout = new THREE.Mesh(createBeveledBox(0.38, 0.24, 0.16, 0.016), snoutMat);
  snout.position.set(0, -0.09, 0.40);
  snout.castShadow = true;
  head.add(snout);

  for (const nx of [-0.095, 0.095]) {
    const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.085, 0.03), nostrilMat);
    nostril.position.set(nx, -0.08, 0.478);
    head.add(nostril);
  }

  // Crisp blocky clay eyes
  for (const side of [-1, 1]) {
    const ew = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.03), eyeWhiteMat);
    ew.position.set(side * 0.24, 0.09, 0.362);
    head.add(ew);
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.095, 0.036), darkMat);
    ep.position.set(side * 0.265, 0.09, 0.365);
    head.add(ep);
  }

  // Carved little clay frown (hidden until Shot 7!)
  const frown = new THREE.Group();
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.04), darkMat);
  f1.position.set(0, -0.14, 0.365);
  const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.04), darkMat);
  f2.position.set(-0.10, -0.19, 0.365);
  const f3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.04), darkMat);
  f3.position.set(0.10, -0.19, 0.365);
  frown.add(f1, f2, f3);
  frown.visible = false;
  head.add(frown);

  // Cute tiny ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(createBeveledBox(0.18, 0.14, 0.09, 0.014), pinkMat);
    ear.position.set(side * 0.31, 0.36, 0.08);
    ear.rotation.z = side * -0.25;
    head.add(ear);
  }

  head.position.set(0, 1.02, 0.80);
  rig.add(head);

  // 4 stubby clay legs resting cleanly at y = 0.0
  const legs = [];
  const legPos = [
    [-0.27, 0.24, 0.44],
    [0.27, 0.24, 0.44],
    [-0.27, 0.24, -0.44],
    [0.27, 0.24, -0.44],
  ];
  for (const [lx, ly, lz] of legPos) {
    const l = new THREE.Mesh(createBeveledBox(0.28, 0.48, 0.28, 0.016), pinkMat);
    l.position.set(lx, ly, lz);
    l.castShadow = true;
    l.receiveShadow = true;
    rig.add(l);
    legs.push(l);
  }

  // Little curly clay tail
  const tail = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.032, 8, 12, Math.PI * 1.45),
    snoutMat
  );
  tail.position.set(0, 0.92, -0.73);
  tail.rotation.y = Math.PI / 2;
  rig.add(tail);

  const contactShadow = createContactShadow(0.95, 1.15, 0.34);
  root.add(contactShadow);

  function setMorph(m) {
    // m = 0 (short horizontal pig), m = 1 (tall vertical proto-Creeper tower!)
    // Locked clay joints: zero floating gap between legs, torso, and head at every m in [0, 1].
    const c = Math.max(0, Math.min(1, m));
    const sy = 1 + c * 1.05;
    torso.scale.set(1 - c * 0.14, sy, 1 - c * 0.62);
    const halfTorsoH = (0.76 * sy) * 0.5;
    const torsoY = 0.48 + halfTorsoH - 0.04; // solidly seated 0.04 inside top of 0.48 legs!
    torso.position.y = torsoY;
    seam.scale.copy(torso.scale);
    seam.position.y = torsoY;
    const headScale = 1 + c * 0.12;
    const headY = lerp(torsoY + 0.22, torsoY + halfTorsoH + 0.36 * headScale - 0.03, c);
    head.position.set(0, headY, 0.80 * (1 - c));
    head.scale.setScalar(headScale);
    snout.visible = c < 0.88;
    snout.scale.setScalar(Math.max(0.01, 1 - c * 1.12));
    tail.visible = c < 0.65;
    legs[0].position.set(-0.25, 0.24, 0.44 - c * 0.20);
    legs[1].position.set(0.25, 0.24, 0.44 - c * 0.20);
    legs[2].position.set(-0.25, 0.24, -0.44 + c * 0.20);
    legs[3].position.set(0.25, 0.24, -0.44 + c * 0.20);
    contactShadow.scale.set(1 - c * 0.24, 1 - c * 0.38, 1);
  }

  return {
    root,
    rig,
    torso,
    head,
    snout,
    frown,
    legs,
    contactShadow,
    setMorph,
  };
}

// 3. Minimalist 3D Wireframe Bounding Cube (X/Y/Z axis ticks) + Foreground Brushed-Iron Keycap (Shot 3)
export function createWireframeBboxAndKey() {
  const root = new THREE.Group();

  const boxGeo = new THREE.BoxGeometry(1.48, 1.56, 2.08);
  const edges = new THREE.EdgesGeometry(boxGeo);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x2a2e33, transparent: true, opacity: 0.72 });
  const wire = new THREE.LineSegments(edges, lineMat);
  wire.position.set(0, 0.79, 0.12);
  root.add(wire);

  // Colored corner axis arrows (X = crimson, Y = emerald, Z = slate-blue)
  const makeAxis = (dir, len, colorHex) => {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, len, 8),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.044, 0.12, 8),
      new THREE.MeshBasicMaterial({ color: colorHex })
    );
    shaft.position.y = len * 0.5;
    tip.position.y = len + 0.04;
    g.add(shaft, tip);
    if (dir === "x") g.rotation.z = -Math.PI / 2;
    if (dir === "z") g.rotation.x = Math.PI / 2;
    return g;
  };
  const axisOrigin = new THREE.Group();
  axisOrigin.position.set(-0.74, 0.01, -0.92);
  axisOrigin.add(
    makeAxis("x", 1.72, STYLE02_PALETTE.crimsonAlert),
    makeAxis("y", 1.82, STYLE02_PALETTE.matteEmerald),
    makeAxis("z", 2.34, 0x2563eb)
  );
  root.add(axisOrigin);

  // Tiny measurement tick notches along Y edge
  const tickMat = new THREE.MeshBasicMaterial({ color: STYLE02_PALETTE.matteEmerald });
  for (let i = 1; i <= 5; i++) {
    const tk = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.014, 0.014), tickMat);
    tk.position.set(-0.74, i * 0.30, -0.92);
    root.add(tk);
  }

  // Brushed-iron miniature mechanical keyboard keycap floating in foreground
  const keyGroup = new THREE.Group();
  const keyBaseMat = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    metalness: 0.72,
    roughness: 0.36,
  });
  const keyCapMat = new THREE.MeshStandardMaterial({
    color: 0x9aa0a6,
    metalness: 0.80,
    roughness: 0.28,
    bumpMap: getMicroGrainBump(818),
    bumpScale: 0.008,
  });
  const keyHousing = new THREE.Mesh(createBeveledBox(0.58, 0.14, 0.58, 0.016), keyBaseMat);
  keyHousing.position.y = 0.07;
  keyGroup.add(keyHousing);

  const keyCap = new THREE.Mesh(createBeveledBox(0.46, 0.24, 0.46, 0.022), keyCapMat);
  keyCap.position.y = 0.26;
  keyCap.castShadow = true;
  keyGroup.add(keyCap);

  // Subtle crimson legend notch on keycap (icon bar, zero readable text)
  const capStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.014, 0.045),
    new THREE.MeshStandardMaterial({ color: STYLE02_PALETTE.crimsonAlert, roughness: 0.4 })
  );
  capStripe.position.set(0, 0.382, 0.0);
  keyCap.add(capStripe);

  keyGroup.position.set(-1.12, 0.22, 1.65);
  keyGroup.rotation.set(0.22, 0.48, -0.06);
  keyGroup.scale.setScalar(0.84);
  root.add(keyGroup);

  return { root, wire, keyGroup, keyCap };
}

// 4. Studio 7x7 Matte-Resin Grass Plinth + Miniature Starter Base + Frozen InstancedMesh Blast Cloud (Shot 11!)
export function createMiniBaseExplosionDiorama() {
  const root = new THREE.Group();
  const bumpTex = getMicroGrainBump(999);

  const grassTopMat = new THREE.MeshStandardMaterial({
    map: createGrassTopTexture(),
    bumpMap: bumpTex,
    bumpScale: 0.018,
    roughness: 0.82,
    metalness: 0.0,
  });
  const grassSideMat = new THREE.MeshStandardMaterial({
    map: createGrassSideTexture(),
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.86,
    metalness: 0.0,
  });
  const oakMat = createClayMaterial(0xc49560, { roughness: 0.82, seed: 501, pixelGrid: 8 });
  const logMat = createClayMaterial(0x7d5836, { roughness: 0.86, seed: 502, pixelGrid: 8 });
  const cobbleMat = createClayMaterial(0x9ea3a8, { roughness: 0.85, seed: 503, pixelGrid: 8 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeeff,
    roughness: 0.22,
    metalness: 0.05,
    transparent: true,
    opacity: 0.65,
  });
  const tableMat = createClayMaterial(0xd29758, { roughness: 0.78, seed: 504, pixelGrid: 4 });

  // Clean studio white ceramic base plate under plinth (matches style-sheet.png swatches!)
  const plinthPlate = new THREE.Mesh(
    createBeveledBox(3.52, 0.16, 3.52, 0.024),
    createClayMaterial(0xf2eeec, { roughness: 0.65, seed: 509, edgeAO: 0.08 })
  );
  plinthPlate.position.y = 0.08;
  plinthPlate.receiveShadow = true;
  plinthPlate.castShadow = true;
  root.add(plinthPlate);

  // 7x7 InstancedMesh matte-resin grass blocks (crisp BoxGeometry UVs matching style-sheet.png!)
  const intactBlocks = [];
  const blockGeo = new THREE.BoxGeometry(0.45, 0.44, 0.45);
  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -3; gz <= 3; gz++) {
      const dist = Math.hypot(gx + 0.4, gz - 0.35);
      // Crater hole right at explosion epicenter (-0.4, 0.35)
      if (dist < 1.05) continue;
      intactBlocks.push([gx * 0.46, 0.38, gz * 0.46]);
    }
  }
  const grassInst = new THREE.InstancedMesh(
    blockGeo,
    [grassSideMat, grassSideMat, grassTopMat, grassSideMat, grassSideMat, grassSideMat],
    intactBlocks.length
  );
  grassInst.castShadow = true;
  grassInst.receiveShadow = true;
  const dm = new THREE.Object3D();
  intactBlocks.forEach(([x, y, z], i) => {
    dm.position.set(x, y, z);
    dm.updateMatrix();
    grassInst.setMatrixAt(i, dm.matrix);
  });
  grassInst.instanceMatrix.needsUpdate = true;
  root.add(grassInst);

  // Half-remaining miniature oak & cobblestone starter house (standing behind right of blast!)
  const house = new THREE.Group();
  const bs = 0.36;
  const put = (x, y, z, mat) => {
    const m = new THREE.Mesh(createBeveledBox(bs, bs, bs, 0.012), mat);
    m.position.set(x * bs, 0.60 + bs * 0.5 + y * bs, z * bs);
    m.castShadow = true;
    m.receiveShadow = true;
    house.add(m);
  };
  // Right & back cobble foundation + oak walls
  for (let x = 0; x <= 3; x++) put(x - 1, 0, -3, cobbleMat);
  for (let z = -3; z <= 0; z++) put(2, 0, z, cobbleMat);
  for (let y = 1; y <= 2; y++) {
    for (let x = -1; x <= 2; x++) {
      if (x === 0 && y === 1) put(x, y, -3, glassMat);
      else put(x, y, -3, x === 2 ? logMat : oakMat);
    }
    put(2, y, -2, oakMat);
    if (y === 1) put(2, y, -1, glassMat);
    else put(2, y, -1, oakMat);
    put(2, y, 0, logMat);
  }
  // Pitched oak roof remnant
  for (let x = -1; x <= 2; x++) {
    put(x, 3, -3, logMat);
    put(x, 3, -2, oakMat);
  }
  // Cute surviving crafting table on front-right plinth corner
  const craftTable = new THREE.Mesh(createBeveledBox(0.36, 0.36, 0.36, 0.014), tableMat);
  craftTable.position.set(1.06, 0.78, 0.92);
  craftTable.castShadow = true;
  house.add(craftTable);
  root.add(house);

  // Dark scorch crater decal on white plinth inside the crater
  const craterCanvas = document.createElement("canvas");
  craterCanvas.width = 128;
  craterCanvas.height = 128;
  const cctx = craterCanvas.getContext("2d");
  const cg = cctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  cg.addColorStop(0.0, "rgba(26,29,33,0.92)");
  cg.addColorStop(0.55, "rgba(42,46,51,0.56)");
  cg.addColorStop(1.0, "rgba(42,46,51,0)");
  cctx.fillStyle = cg;
  cctx.fillRect(0, 0, 128, 128);
  const craterTex = new THREE.CanvasTexture(craterCanvas);
  const craterDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.55),
    new THREE.MeshBasicMaterial({ map: craterTex, transparent: true, depthWrite: false })
  );
  craterDecal.rotation.x = -Math.PI / 2;
  craterDecal.position.set(-0.20, 0.165, 0.16);
  root.add(craterDecal);

  // Glowing blast core epicenter + additive bloom ring
  const blastCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({
      color: 0xffa828,
      emissive: STYLE02_PALETTE.moltenOrange,
      emissiveIntensity: 3.2,
      roughness: 0.35,
    })
  );
  blastCore.position.set(-0.22, 1.38, 0.18);
  root.add(blastCore);
  const blastGlow = createGlowSprite(STYLE02_PALETTE.moltenOrange, 2.55, 0.85);
  blastGlow.position.copy(blastCore.position);
  root.add(blastGlow);
  const blastLight = new THREE.PointLight(STYLE02_PALETTE.moltenOrange, 6.2, 8.5, 1.2);
  blastLight.position.copy(blastCore.position);
  root.add(blastLight);

  // Thin glowing crimson DESTRUCTION RADIUS 3D wireframe ring on plinth
  const ringGeo = new THREE.RingGeometry(1.22, 1.27, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const radiusRing = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({ color: STYLE02_PALETTE.crimsonAlert, side: THREE.DoubleSide })
  );
  radiusRing.position.set(-0.22, 0.62, 0.18);
  root.add(radiusRing);

  // Seeded InstancedMesh shattered clay-resin micro-debris cloud (136 cubes, ZERO ground shadow discs!)
  const debrisCount = 136;
  const debrisGeo = createBeveledBox(0.24, 0.24, 0.24, 0.015);
  const debrisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    bumpMap: bumpTex,
    bumpScale: 0.015,
    roughness: 0.78,
    metalness: 0.05,
  });
  const debrisInst = new THREE.InstancedMesh(debrisGeo, debrisMat, debrisCount);
  debrisInst.castShadow = true;

  const dRng = mulberry32(2009);
  const paletteChoices = [
    new THREE.Color(0x2a6e48), // Creeper emerald
    new THREE.Color(0x52a862), // Creeper light leaf
    new THREE.Color(0x9b7042), // Oak plank
    new THREE.Color(0x7d8084), // Cobblestone
    new THREE.Color(0xc99738), // Brass gear fragment
    new THREE.Color(0xd93a2b), // TNT red
    new THREE.Color(0xff5900), // Molten ember cube
    new THREE.Color(0x6b4b33), // Resin soil
  ];
  const debrisSeeds = [];
  for (let i = 0; i < debrisCount; i++) {
    const theta = dRng() * Math.PI * 2;
    const phi = Math.acos(2 * dRng() - 1) * 0.76; // mostly outward/upward hemisphere
    const speed = 0.75 + dRng() * 2.15;
    const col = paletteChoices[Math.floor(dRng() * paletteChoices.length)];
    debrisInst.setColorAt(i, col);
    debrisSeeds.push({
      dx: Math.sin(phi) * Math.cos(theta) * speed,
      dy: Math.abs(Math.cos(phi)) * speed * 1.15 + 0.15,
      dz: Math.sin(phi) * Math.sin(theta) * speed,
      rx: (dRng() - 0.5) * 6.0,
      ry: (dRng() - 0.5) * 6.0,
      rz: (dRng() - 0.5) * 6.0,
      scale: 0.42 + dRng() * 0.96,
    });
  }
  debrisInst.instanceColor.needsUpdate = true;
  root.add(debrisInst);

  // Soft sculpted clay-cream smoke puffs in outer halo so molten blast core shines clearly!
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xd8d3cf,
    roughness: 0.94,
    metalness: 0.0,
    transparent: true,
    opacity: 0.82,
  });
  const smokePuffs = [];
  const pRng = mulberry32(420);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + pRng() * 0.28;
    const r = 1.05 + pRng() * 0.75; // outer halo ring (keeps front epicenter open!)
    const s = 0.16 + pRng() * 0.16;
    const pm = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), smokeMat);
    pm.position.set(-0.22 + Math.cos(a) * r, 1.32 + pRng() * 1.15, 0.18 + Math.sin(a) * r);
    pm.castShadow = true;
    root.add(pm);
    smokePuffs.push({ mesh: pm, base: pm.position.clone(), seed: i * 1.3 });
  }

  // Only the grounded plinth plate casts a soft studio shadow on #EAE5E3 (zero floating debris shadows!)
  const plinthShadow = createContactShadow(2.25, 2.25, 0.32);
  root.add(plinthShadow);

  const dummy = new THREE.Object3D();
  function updateExplosion(burstTime) {
    // Freeze-frame bullet-time uses small slow-mo drift around burstTime ~ 0.65s!
    const bt = Math.max(0.05, burstTime);
    blastCore.visible = true;
    blastGlow.visible = true;
    blastLight.intensity = 6.2;
    radiusRing.visible = true;
    house.visible = true;
    for (let i = 0; i < debrisCount; i++) {
      const s = debrisSeeds[i];
      dummy.position.set(
        -0.22 + s.dx * bt,
        Math.max(0.28, 1.28 + s.dy * bt - 0.52 * bt * bt),
        0.18 + s.dz * bt
      );
      dummy.rotation.set(s.rx * bt, s.ry * bt, s.rz * bt);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      debrisInst.setMatrixAt(i, dummy.matrix);
    }
    debrisInst.instanceMatrix.needsUpdate = true;

    const corePulse = 1.0 + Math.sin(bt * 12.0) * 0.06;
    blastCore.scale.setScalar(corePulse);
    blastGlow.scale.setScalar(2.45 * corePulse);
    for (const p of smokePuffs) {
      p.mesh.visible = true;
      p.mesh.scale.setScalar(1.0);
      p.mesh.position.set(
        p.base.x + Math.sin(bt * 2.0 + p.seed) * 0.06,
        p.base.y + bt * 0.12,
        p.base.z + Math.cos(bt * 2.0 + p.seed) * 0.06
      );
    }
  }

  // Shot 12: Time snaps back to full speed — debris rains & settles onto clean #EAE5E3 floor!
  function updateDebrisFall(fallTime) {
    const ft = Math.max(0.0, fallTime);
    blastCore.visible = false;
    blastGlow.visible = false;
    blastLight.intensity = Math.max(0, 2.2 * (1 - ft * 1.4));
    radiusRing.visible = false;
    house.visible = true;
    for (let i = 0; i < debrisCount; i++) {
      const s = debrisSeeds[i];
      const startX = -0.22 + s.dx * 0.78;
      const startY = Math.max(0.28, 1.28 + s.dy * 0.78 - 0.52 * 0.78 * 0.78);
      const startZ = 0.18 + s.dz * 0.78;
      const cubeHalf = 0.12 * s.scale;
      // On plinth plate vs dropped onto studio floor
      const landX = startX + s.dx * Math.min(ft, 0.85) * 0.72;
      const landZ = startZ + s.dz * Math.min(ft, 0.85) * 0.72;
      const onPlinth = Math.abs(landX) < 1.62 && Math.abs(landZ) < 1.62;
      const groundY = (onPlinth ? 0.60 : 0.0) + cubeHalf;
      // Gravity fall with damped bounce
      const drop = startY - 4.8 * ft * ft;
      let y = drop;
      let rotAmt = 1.0 + Math.min(ft, 0.9) * 1.1;
      if (drop <= groundY) {
        const hitT = Math.sqrt(Math.max(0, (startY - groundY) / 4.8));
        const after = ft - hitT;
        const bounce = Math.abs(Math.sin(after * 9.5)) * 0.28 * Math.exp(-after * 4.8);
        y = groundY + bounce;
        rotAmt = 1.0 + hitT * 1.1;
      }
      dummy.position.set(landX, y, landZ);
      dummy.rotation.set(s.rx * 0.78 * rotAmt, s.ry * 0.78 * rotAmt, s.rz * 0.78 * rotAmt);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      debrisInst.setMatrixAt(i, dummy.matrix);
    }
    debrisInst.instanceMatrix.needsUpdate = true;

    // Gentle wispy smoke drifting off surviving crafting table at (1.06, 0.98, 0.92)
    for (let i = 0; i < smokePuffs.length; i++) {
      const p = smokePuffs[i];
      if (i < 5) {
        p.mesh.visible = true;
        const cycle = ((ft * 0.58 + i * 0.20) % 1.0);
        p.mesh.position.set(
          1.06 + Math.sin(ft * 2.2 + i * 1.8) * 0.16 * cycle + (i % 2 === 0 ? -0.06 : 0.06) * cycle,
          1.04 + cycle * 1.25,
          0.92 + Math.cos(ft * 2.0 + i * 1.4) * 0.12 * cycle
        );
        p.mesh.scale.setScalar(0.28 + cycle * 0.44);
      } else {
        p.mesh.visible = false;
      }
    }
  }

  return {
    root,
    house,
    craftTable,
    blastCore,
    blastGlow,
    blastLight,
    radiusRing,
    debrisInst,
    smokePuffs,
    plinthShadow,
    updateExplosion,
    updateDebrisFall,
  };
}

// 6. Magnetic Clay-Resin Tile Assembly onto Brass Internal Skeleton (Shot 4!)
export function createPigAssemblySkeleton() {
  const root = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: STYLE02_PALETTE.brassGear,
    metalness: 0.85,
    roughness: 0.28,
  });
  const pinkMat = createClayMaterial(STYLE02_PALETTE.clayPink, {
    roughness: 0.80,
    bumpScale: 0.02,
    seed: 610,
    edgeAO: 0.12,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a2e33, roughness: 0.65, metalness: 0.5 });

  // Brass internal spine + 3 cross ribs
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.36), brassMat);
  spine.position.set(0, 0.82, 0);
  root.add(spine);
  for (const rz of [-0.46, 0.0, 0.46]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.07), brassMat);
    rib.position.set(0, 0.82, rz);
    root.add(rib);
  }
  const gearCenter = createBrassGearMesh({ outerR: 0.22, innerR: 0.16, teeth: 10, thickness: 0.06 });
  gearCenter.rotation.y = Math.PI / 2;
  gearCenter.position.set(0, 0.82, 0);
  root.add(gearCenter);

  // Stubby leg pins resting on studio floor
  for (const [lx, lz] of [[-0.27, 0.44], [0.27, 0.44], [-0.27, -0.44], [0.27, -0.44]]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 10), darkMat);
    pin.position.set(lx, 0.31, lz);
    root.add(pin);
  }

  // 12 heavy magnetic clay voxel tiles flying inward tightly inside macro frame
  const tiles = [];
  const specs = [
    // Legs
    { tx: -0.27, ty: 0.24, tz: 0.44, w: 0.28, h: 0.46, d: 0.28, dx: -0.75, dy: -0.1, dz: 0.65 },
    { tx: 0.27, ty: 0.24, tz: 0.44, w: 0.28, h: 0.46, d: 0.28, dx: 0.75, dy: -0.1, dz: 0.65 },
    { tx: -0.27, ty: 0.24, tz: -0.44, w: 0.28, h: 0.46, d: 0.28, dx: -0.75, dy: 0.0, dz: -0.65 },
    { tx: 0.27, ty: 0.24, tz: -0.44, w: 0.28, h: 0.46, d: 0.28, dx: 0.75, dy: 0.0, dz: -0.65 },
    // Lower torso side plates
    { tx: -0.32, ty: 0.64, tz: -0.30, w: 0.30, h: 0.36, d: 0.64, dx: -0.9, dy: 0.15, dz: -0.2 },
    { tx: 0.32, ty: 0.64, tz: -0.30, w: 0.30, h: 0.36, d: 0.64, dx: 0.9, dy: 0.15, dz: -0.2 },
    { tx: -0.32, ty: 0.64, tz: 0.32, w: 0.30, h: 0.36, d: 0.64, dx: -0.9, dy: 0.15, dz: 0.3 },
    { tx: 0.32, ty: 0.64, tz: 0.32, w: 0.30, h: 0.36, d: 0.64, dx: 0.9, dy: 0.15, dz: 0.3 },
    // Upper torso blocks
    { tx: 0.0, ty: 1.00, tz: -0.32, w: 0.90, h: 0.38, d: 0.64, dx: 0.0, dy: 0.85, dz: -0.35 },
    { tx: 0.0, ty: 1.00, tz: 0.32, w: 0.90, h: 0.38, d: 0.64, dx: 0.0, dy: 0.85, dz: 0.35 },
    // Head + snout
    { tx: 0.0, ty: 1.04, tz: 0.82, w: 0.72, h: 0.68, d: 0.68, dx: 0.0, dy: 0.65, dz: 0.95 },
    { tx: 0.0, ty: 0.94, tz: 1.22, w: 0.36, h: 0.22, d: 0.16, dx: 0.0, dy: 0.08, dz: 1.15 },
  ];
  for (const sp of specs) {
    const m = new THREE.Mesh(createBeveledBox(sp.w, sp.h, sp.d, 0.018), pinkMat);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    tiles.push({ mesh: m, ...sp });
  }

  const contactShadow = createContactShadow(0.95, 1.15, 0.34);
  root.add(contactShadow);

  function updateAssembly(progress01, t) {
    gearCenter.rotation.x = t * 1.6;
    const total = tiles.length;
    for (let i = 0; i < total; i++) {
      const tl = tiles[i];
      const startP = (i / total) * 0.78;
      const local = Math.max(0, Math.min(1, (progress01 - startP) / 0.20));
      // Crisp easeOutBack magnetic snap
      const c1 = 1.70158;
      const c3 = c1 + 1;
      const x = local - 1;
      const snap = local <= 0 ? 0 : Math.min(1.06, 1 + c3 * x * x * x + c1 * x * x);
      const off = 1 - snap;
      tl.mesh.visible = local > 0.01;
      tl.mesh.position.set(
        tl.tx + tl.dx * off,
        tl.ty + tl.dy * off,
        tl.tz + tl.dz * off
      );
      tl.mesh.rotation.set(off * 0.45, off * 0.35, off * 0.25);
    }
  }

  return { root, gearCenter, tiles, updateAssembly };
}

// 7. Cascading Dry-Leaf Green Voxel Tile Wave (Shot 8!)
export function createLeafDominoWave() {
  const count = 48;
  const tileGeo = createBeveledBox(0.32, 0.32, 0.09, 0.012);
  const bumpTex = getMicroGrainBump(707);
  const tileMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.80,
    metalness: 0.0,
  });
  const inst = new THREE.InstancedMesh(tileGeo, tileMat, count);
  inst.castShadow = true;

  const swatches = [
    new THREE.Color(0x2a6e48),
    new THREE.Color(0x398a54),
    new THREE.Color(0x4ea65f),
    new THREE.Color(0x7bc269),
    new THREE.Color(0x1e5536),
  ];
  const rng = mulberry32(808);
  const placements = [];
  // Wrap front, back, left, right faces of the tall Creeper silhouette from y=3.0 down to y=0.3
  const rings = 8;
  const around = 6;
  for (let r = 0; r < rings; r++) {
    const y = 2.95 - r * 0.36;
    const isHead = r < 3;
    const hw = isHead ? 0.56 : 0.48;
    const hd = isHead ? 0.54 : 0.32;
    for (let k = 0; k < around; k++) {
      const a = (k / around) * Math.PI * 2;
      const x = Math.cos(a) * hw;
      const z = Math.sin(a) * hd;
      const idx = r * around + k;
      inst.setColorAt(idx, swatches[Math.floor(rng() * swatches.length)]);
      placements.push({ x, y, z, yaw: -a + Math.PI / 2, order: r / rings + rng() * 0.08 });
    }
  }
  inst.instanceColor.needsUpdate = true;

  const dm = new THREE.Object3D();
  function updateWave(progress01) {
    for (let i = 0; i < count; i++) {
      const pl = placements[i];
      const local = Math.max(0, Math.min(1, (progress01 - pl.order * 0.72) / 0.24));
      if (local <= 0.01) {
        dm.scale.setScalar(0.001);
        dm.position.set(pl.x, pl.y, pl.z);
        dm.updateMatrix();
        inst.setMatrixAt(i, dm.matrix);
        continue;
      }
      const flip = (1 - local) * Math.PI * 0.92;
      const pop = Math.min(1.06, local < 0.75 ? local / 0.75 * 1.06 : 1.06 - (local - 0.75) / 0.25 * 0.06);
      dm.position.set(pl.x * (1 + (1 - local) * 0.32), pl.y, pl.z * (1 + (1 - local) * 0.32));
      dm.rotation.set(flip, pl.yaw, 0);
      dm.scale.setScalar(pop);
      dm.updateMatrix();
      inst.setMatrixAt(i, dm.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }

  return { mesh: inst, updateWave };
}

// 8. Intact 7x7 Matte-Resin Grass Plinth + Cozy Oak/Cobble Starter House (Shot 10 before blast!)
export function createIntactStarterDiorama() {
  const root = new THREE.Group();
  const bumpTex = getMicroGrainBump(998);
  const grassTopMat = new THREE.MeshStandardMaterial({
    map: createGrassTopTexture(),
    bumpMap: bumpTex,
    bumpScale: 0.018,
    roughness: 0.82,
    metalness: 0.0,
  });
  const grassSideMat = new THREE.MeshStandardMaterial({
    map: createGrassSideTexture(),
    bumpMap: bumpTex,
    bumpScale: 0.02,
    roughness: 0.86,
    metalness: 0.0,
  });
  const oakMat = createClayMaterial(0xc49560, { roughness: 0.82, seed: 521, pixelGrid: 8 });
  const logMat = createClayMaterial(0x7d5836, { roughness: 0.86, seed: 522, pixelGrid: 8 });
  const cobbleMat = createClayMaterial(0x9ea3a8, { roughness: 0.85, seed: 523, pixelGrid: 8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xdbeeff, roughness: 0.22, transparent: true, opacity: 0.65 });
  const tableMat = createClayMaterial(0xd29758, { roughness: 0.78, seed: 524, pixelGrid: 4 });

  const plate = new THREE.Mesh(
    createBeveledBox(3.52, 0.16, 3.52, 0.024),
    createClayMaterial(0xf2eeec, { roughness: 0.65, seed: 529, edgeAO: 0.08 })
  );
  plate.position.y = 0.08;
  plate.castShadow = true;
  plate.receiveShadow = true;
  root.add(plate);

  // Full 7x7 InstancedMesh grass plinth (crisp BoxGeometry UVs matching style-sheet.png!)
  const grassInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.45, 0.44, 0.45),
    [grassSideMat, grassSideMat, grassTopMat, grassSideMat, grassSideMat, grassSideMat],
    49
  );
  grassInst.castShadow = true;
  grassInst.receiveShadow = true;
  const dm = new THREE.Object3D();
  let idx = 0;
  for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -3; gz <= 3; gz++) {
      dm.position.set(gx * 0.46, 0.38, gz * 0.46);
      dm.updateMatrix();
      grassInst.setMatrixAt(idx++, dm.matrix);
    }
  }
  grassInst.instanceMatrix.needsUpdate = true;
  root.add(grassInst);

  // Complete cozy miniature oak-and-cobble starter house
  const bs = 0.36;
  const put = (x, y, z, mat) => {
    const m = new THREE.Mesh(createBeveledBox(bs, bs, bs, 0.012), mat);
    m.position.set(x * bs, 0.60 + bs * 0.5 + y * bs, z * bs);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
  };
  for (let x = -2; x <= 2; x++) {
    put(x, 0, -2, cobbleMat);
    put(x, 0, 1, cobbleMat);
  }
  for (let z = -1; z <= 0; z++) {
    put(-2, 0, z, cobbleMat);
    put(2, 0, z, cobbleMat);
  }
  for (let y = 1; y <= 2; y++) {
    for (let x = -2; x <= 2; x++) {
      put(x, y, -2, Math.abs(x) === 2 ? logMat : oakMat);
      if (x === 0) continue; // doorway
      if (Math.abs(x) === 1 && y === 1) put(x, y, 1, glassMat);
      else put(x, y, 1, Math.abs(x) === 2 ? logMat : oakMat);
    }
    for (let z = -1; z <= 0; z++) {
      put(-2, y, z, y === 1 && z === -1 ? glassMat : oakMat);
      put(2, y, z, y === 1 && z === -1 ? glassMat : oakMat);
    }
  }
  // Pitched roof
  for (let x = -2; x <= 2; x++) {
    put(x, 3, -2, logMat);
    put(x, 3, -1, oakMat);
    put(x, 3, 0, oakMat);
    put(x, 3, 1, logMat);
    put(x, 4, -1, logMat);
    put(x, 4, 0, oakMat);
  }
  // Front-right crafting table
  const craftTable = new THREE.Mesh(createBeveledBox(0.36, 0.36, 0.36, 0.014), tableMat);
  craftTable.position.set(1.06, 0.78, 0.92);
  craftTable.castShadow = true;
  root.add(craftTable);

  const shadow = createContactShadow(2.25, 2.25, 0.32);
  root.add(shadow);

  return { root, craftTable };
}

// 5. Clean seamless #EAE5E3 studio cyclorama floor + curved backdrop wall (CPU SwiftShader fast!)
export function createStudioCyclorama() {
  const group = new THREE.Group();

  // Fast Lambert ground plane receiving crisp PCF soft shadows
  const floorMat = new THREE.MeshLambertMaterial({ color: STYLE02_PALETTE.studioBg });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle radial-gradient seamless studio backdrop dome (unlit, super fast on CPU!)
  const gradC = document.createElement("canvas");
  gradC.width = 256;
  gradC.height = 512;
  const ctx = gradC.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, "#DED8D5");
  g.addColorStop(0.45, "#EAE5E3");
  g.addColorStop(0.75, "#F2EEEC");
  g.addColorStop(1.0, "#E3DDDA");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  const bgTex = new THREE.CanvasTexture(gradC);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  const wall = new THREE.Mesh(
    new THREE.SphereGeometry(28, 24, 16),
    new THREE.MeshBasicMaterial({ map: bgTex, side: THREE.BackSide, depthWrite: false })
  );
  group.add(wall);

  return group;
}
