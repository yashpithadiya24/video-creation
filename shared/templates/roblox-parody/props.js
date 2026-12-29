// Lightweight CPU-safe Three.js props & studded plastic toy-town sets
// for `in-this-town-roblox-parody`. Uses InstancedMesh (< 50 draw calls).

import * as THREE from "three";
import { createInkedToyBox, createInkedCylinder, createRobloxToonMat } from "./rigs/RobloxRigFactory.js";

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

export function makeGlowTexture(innerRgba, outerRgba) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.5, outerRgba);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeSkyGradientTexture(topHex, midHex, botHex) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, topHex);
  g.addColorStop(0.52, midHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildStuddedBaseplate({
  cols = 14,
  rows = 16,
  tileSize = 1.0,
  startX = -7,
  startZ = -10,
  yTop = 0,
  colors = [0x38bdf8, 0x60a5fa, 0x7dd3fc, 0x93c5fd],
  seed = 42,
  withStuds = true,
}) {
  const group = new THREE.Group();
  const rng = mulberry32(seed);
  const totalTiles = cols * rows;

  const tileGeo = new THREE.BoxGeometry(tileSize * 0.992, 0.36, tileSize * 0.992);
  const tileMat = createRobloxToonMat(0xffffff);
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, totalTiles);
  tiles.receiveShadow = true;

  const studGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.09, 10);
  const studMat = createRobloxToonMat(0xffffff);
  const studs = withStuds
    ? new THREE.InstancedMesh(studGeo, studMat, totalTiles * 4)
    : null;
  if (studs) studs.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let tIdx = 0;
  let sIdx = 0;
  const offs = [-0.25, 0.25];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + (c + 0.5) * tileSize;
      const z = startZ + (r + 0.5) * tileSize;
      dummy.position.set(x, yTop - 0.18, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tiles.setMatrixAt(tIdx, dummy.matrix);
      const picked = colors[(r + c + Math.floor(rng() * 2)) % colors.length];
      color.setHex(picked);
      tiles.setColorAt(tIdx, color);
      tIdx++;

      if (studs) {
        for (const ox of offs) {
          for (const oz of offs) {
            dummy.position.set(x + ox * tileSize, yTop + 0.045, z + oz * tileSize);
            dummy.updateMatrix();
            studs.setMatrixAt(sIdx, dummy.matrix);
            studs.setColorAt(sIdx, color);
            sIdx++;
          }
        }
      }
    }
  }
  tiles.instanceMatrix.needsUpdate = true;
  if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  group.add(tiles);

  if (studs) {
    studs.instanceMatrix.needsUpdate = true;
    if (studs.instanceColor) studs.instanceColor.needsUpdate = true;
    group.add(studs);
  }
  return group;
}

export function buildToyHouse({
  wallHex = 0xffb3d9,
  roofHex = 0xff5ea8,
  trimHex = 0xffffff,
  winHex = 0x38bdf8,
  width = 3.2,
  height = 2.8,
  depth = 2.8,
}) {
  const g = new THREE.Group();
  const body = createInkedToyBox([width, height, depth], wallHex, 1.03);
  body.group.position.y = height * 0.5;
  g.add(body.group);

  const roof = createInkedToyBox([width + 0.45, 0.42, depth + 0.45], roofHex, 1.04);
  roof.group.position.y = height + 0.18;
  g.add(roof.group);

  const roofCap = createInkedToyBox([width - 0.5, 0.36, depth - 0.5], roofHex, 1.05);
  roofCap.group.position.y = height + 0.54;
  g.add(roofCap.group);

  // Glowing plastic window (zero text!)
  const frame = createInkedToyBox([1.05, 1.05, 0.16], trimHex, 1.06);
  frame.group.position.set(0, height * 0.62, depth * 0.5 + 0.04);
  const pane = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.84, 0.20),
    new THREE.MeshBasicMaterial({ color: winHex })
  );
  pane.position.set(0, height * 0.62, depth * 0.5 + 0.05);
  g.add(frame.group, pane);

  // Chunky door
  const door = createInkedToyBox([0.78, 1.25, 0.16], trimHex, 1.06);
  door.group.position.set(-width * 0.26, 0.62, depth * 0.5 + 0.04);
  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    createRobloxToonMat(0xfacc15)
  );
  knob.position.set(-width * 0.26 + 0.22, 0.62, depth * 0.5 + 0.16);
  g.add(door.group, knob);

  return g;
}

export function buildDiscoBall() {
  const group = new THREE.Group();

  const cord = createInkedCylinder(0.05, 0.05, 2.2, 8, 0x1a1a1a, 1.0);
  cord.group.position.y = 1.1;
  group.add(cord.group);

  const ball = new THREE.Group();
  const sphereGeo = new THREE.IcosahedronGeometry(0.82, 1);
  const sphereMat = createRobloxToonMat(0xe2e8f0, {
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
  });
  const mesh = new THREE.Mesh(sphereGeo, sphereMat);
  const out = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.87, 1),
    new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide })
  );
  ball.add(mesh, out);

  const tileColors = [0xff5ea8, 0x38bdf8, 0xfacc15, 0xa855f7];
  for (let i = 0; i < 16; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const patch = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.20, 0.08),
      new THREE.MeshBasicMaterial({ color: tileColors[i % tileColors.length] })
    );
    patch.position.set(
      0.83 * Math.sin(phi) * Math.cos(theta),
      0.83 * Math.cos(phi),
      0.83 * Math.sin(phi) * Math.sin(theta)
    );
    patch.lookAt(0, 0, 0);
    ball.add(patch);
  }
  group.add(ball);

  const beams = new THREE.Group();
  const beamColors = [0xff5ea8, 0x38bdf8, 0xfacc15, 0xa855f7];
  for (let i = 0; i < 4; i++) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 7.2, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: beamColors[i],
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const pivot = new THREE.Group();
    cone.position.y = -3.6;
    pivot.add(cone);
    pivot.rotation.set(0.45, (i * Math.PI) / 2, 0.35);
    beams.add(pivot);
  }
  group.add(beams);

  return { group, ball, beams };
}

export function buildViewCounterPillar() {
  const group = new THREE.Group();
  const colors = [0x38bdf8, 0xa855f7, 0xff5ea8, 0xfacc15, 0x34d399, 0x38bdf8, 0xff5ea8, 0xfacc15];
  const segH = 1.25;
  colors.forEach((hex, idx) => {
    const seg = createInkedToyBox([1.75, segH, 1.75], hex, 1.045, {
      emissive: hex,
      emissiveIntensity: 0.16,
    });
    seg.group.position.y = idx * segH + segH * 0.5;
    group.add(seg.group);
  });

  const crown = buildUpArrowProp(1.0);
  crown.position.y = colors.length * segH + 0.55;
  group.add(crown);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(250,204,21,0.85)", "rgba(255,94,168,0.28)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  glow.scale.set(4.8, 4.8, 1);
  glow.position.y = colors.length * segH + 0.55;
  group.add(glow);

  return { group, height: colors.length * segH + 1.4 };
}

export function buildUpArrowProp(scale = 1) {
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 1.28);
  arrowShape.lineTo(1.08, 0.14);
  arrowShape.lineTo(0.42, 0.14);
  arrowShape.lineTo(0.42, -0.78);
  arrowShape.lineTo(-0.42, -0.78);
  arrowShape.lineTo(-0.42, 0.14);
  arrowShape.lineTo(-1.08, 0.14);
  arrowShape.closePath();

  const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  arrowGeo.center();
  const group = new THREE.Group();
  const arrowMesh = new THREE.Mesh(
    arrowGeo,
    createRobloxToonMat(0xfacc15, { emissive: 0xf59e0b, emissiveIntensity: 0.45 })
  );
  const arrowOut = new THREE.Mesh(
    arrowGeo,
    new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide })
  );
  arrowOut.scale.setScalar(1.09);
  group.add(arrowMesh, arrowOut);
  group.scale.setScalar(scale);
  return group;
}

export function buildBoxingGloveProp(scale = 1) {
  const g = new THREE.Group();
  const fist = createInkedToyBox([1.15, 0.96, 1.12], 0xef4444, 1.07, {
    emissive: 0xb91c1c,
    emissiveIntensity: 0.18,
  });
  const thumb = createInkedToyBox([0.42, 0.46, 0.48], 0xdc2626, 1.08);
  thumb.group.position.set(0.62, -0.05, 0.18);
  const cuff = createInkedToyBox([0.92, 0.38, 0.92], 0xf8fafc, 1.07);
  cuff.group.position.set(0, -0.62, 0);
  g.add(fist.group, thumb.group, cuff.group);
  g.scale.setScalar(scale);
  return g;
}

export function buildMusicNoteProp(scale = 1) {
  const g = new THREE.Group();
  const mat = createRobloxToonMat(0x22d3ee, {
    emissive: 0x0891b2,
    emissiveIntensity: 0.42,
  });
  const outMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide });

  const addInked = (geo, pos, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, mat);
    const o = new THREE.Mesh(geo, outMat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    o.position.set(...pos);
    o.rotation.set(...rot);
    o.scale.setScalar(1.12);
    g.add(m, o);
  };

  // Double beamed eighth note (classic icon, zero text!)
  addInked(new THREE.SphereGeometry(0.32, 14, 12), [-0.46, -0.58, 0]);
  addInked(new THREE.SphereGeometry(0.32, 14, 12), [0.44, -0.42, 0]);
  addInked(new THREE.BoxGeometry(0.18, 1.32, 0.18), [-0.24, 0.04, 0]);
  addInked(new THREE.BoxGeometry(0.18, 1.32, 0.18), [0.66, 0.20, 0]);
  addInked(new THREE.BoxGeometry(1.12, 0.24, 0.20), [0.21, 0.72, 0], [0, 0, 0.18]);
  g.scale.setScalar(scale);
  return g;
}

export function buildHeartIcon(scale = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.36);
  s.bezierCurveTo(0.18, -0.22, 0.48, 0.04, 0.48, 0.28);
  s.bezierCurveTo(0.48, 0.50, 0.24, 0.58, 0.0, 0.36);
  s.bezierCurveTo(-0.24, 0.58, -0.48, 0.50, -0.48, 0.28);
  s.bezierCurveTo(-0.48, 0.04, -0.18, -0.22, 0, -0.36);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  geo.center();
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(
    geo,
    createRobloxToonMat(0xef4444, { emissive: 0xdc2626, emissiveIntensity: 0.32 })
  );
  const out = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide })
  );
  out.scale.setScalar(1.12);
  group.add(mesh, out);
  group.scale.setScalar(scale);
  return group;
}

export function buildSoundWaveRing(colorHex = 0x22d3ee) {
  const g = new THREE.Group();
  const torus = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.065, 10, 36),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
    })
  );
  g.add(torus);
  return g;
}

export function buildBasketballProp() {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.42, 16, 14);
  const mesh = new THREE.Mesh(
    geo,
    createRobloxToonMat(0xf97316, { emissive: 0xea580c, emissiveIntensity: 0.28 })
  );
  mesh.castShadow = true;
  const out = new THREE.Mesh(
    new THREE.SphereGeometry(0.455, 16, 14),
    new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide })
  );
  const seam = new THREE.Mesh(
    new THREE.TorusGeometry(0.422, 0.024, 6, 24),
    new THREE.MeshBasicMaterial({ color: 0x1a1a1a })
  );
  const seam2 = seam.clone();
  seam2.rotation.y = Math.PI / 2;
  g.add(mesh, out, seam, seam2);
  return g;
}

export function buildSparkBurst(count = 10, colorHex = 0xfacc15) {
  const rng = mulberry32(414);
  const items = [];
  const group = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const s = 0.08 + rng() * 0.09;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(s, s, s),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? colorHex : 0xf97316 })
    );
    const angle = (i / count) * Math.PI * 2 + rng() * 0.35;
    const speed = 1.1 + rng() * 1.4;
    const up = 1.4 + rng() * 1.2;
    group.add(m);
    items.push({ mesh: m, angle, speed, up });
  }
  return { group, items };
}

export function buildBurgerProp(wrapped = false) {
  const g = new THREE.Group();
  if (wrapped) {
    const wrap = createInkedToyBox([0.74, 0.42, 0.74], 0xfef3c7, 1.07);
    wrap.group.position.y = 0.21;
    const stripe = createInkedToyBox([0.76, 0.12, 0.76], 0xef4444, 1.04);
    stripe.group.position.y = 0.21;
    g.add(wrap.group, stripe.group);
    return g;
  }
  const bunB = createInkedCylinder(0.40, 0.36, 0.16, 14, 0xd97706, 1.07);
  bunB.group.position.y = 0.08;
  const patty = createInkedCylinder(0.42, 0.42, 0.14, 14, 0x5c3419, 1.07);
  patty.group.position.y = 0.22;
  const cheese = createInkedToyBox([0.74, 0.06, 0.74], 0xfacc15, 1.08);
  cheese.group.position.y = 0.30;
  const lettuce = createInkedCylinder(0.43, 0.40, 0.08, 14, 0x22c55e, 1.07);
  lettuce.group.position.y = 0.35;
  const bunT = createInkedCylinder(0.28, 0.42, 0.22, 14, 0xf59e0b, 1.07);
  bunT.group.position.y = 0.48;
  g.add(bunB.group, patty.group, cheese.group, lettuce.group, bunT.group);
  return g;
}

export function buildPlayTriangleButton() {
  const g = new THREE.Group();
  const tile = createInkedToyBox([1.75, 1.24, 0.38], 0x22c55e, 1.06, {
    emissive: 0x16a34a,
    emissiveIntensity: 0.38,
  });
  const triShape = new THREE.Shape();
  triShape.moveTo(-0.26, -0.32);
  triShape.lineTo(0.38, 0);
  triShape.lineTo(-0.26, 0.32);
  triShape.closePath();
  const triGeo = new THREE.ExtrudeGeometry(triShape, { depth: 0.12, bevelEnabled: false });
  triGeo.center();
  const tri = new THREE.Mesh(triGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  tri.position.z = 0.22;
  g.add(tile.group, tri);
  return g;
}

export function buildPlasticShatterShards(count = 18) {
  const rng = mulberry32(2027);
  const group = new THREE.Group();
  const colors = [0x22c55e, 0x4ade80, 0x16a34a, 0xffffff];
  const shards = [];
  for (let i = 0; i < count; i++) {
    const isStud = i % 3 === 0;
    const col = colors[i % colors.length];
    const obj = isStud
      ? createInkedCylinder(0.14, 0.14, 0.12, 10, col, 1.12).group
      : createInkedToyBox([0.24 + rng() * 0.22, 0.22 + rng() * 0.18, 0.18], col, 1.09).group;
    group.add(obj);
    shards.push({
      mesh: obj,
      vx: (rng() - 0.5) * 5.6,
      vy: 2.0 + rng() * 3.8,
      vz: (rng() - 0.35) * 4.2,
      rx: (rng() - 0.5) * 14,
      ry: (rng() - 0.5) * 14,
      rz: (rng() - 0.5) * 14,
    });
  }
  return { group, shards };
}

export function buildTownGateArch() {
  const g = new THREE.Group();
  const postL = createInkedToyBox([0.65, 3.6, 0.65], 0xff85c0, 1.05);
  postL.group.position.set(-2.1, 1.8, 0);
  const postR = createInkedToyBox([0.65, 3.6, 0.65], 0x38bdf8, 1.05);
  postR.group.position.set(2.1, 1.8, 0);
  const top = createInkedToyBox([5.2, 0.85, 0.85], 0xfacc15, 1.045, {
    emissive: 0xf59e0b,
    emissiveIntensity: 0.18,
  });
  top.group.position.set(0, 3.9, 0);
  // Blank pastel panel inside arch header (zero text per QA rule!)
  const blank = createInkedToyBox([3.8, 0.48, 0.92], 0xf8fafc, 1.03);
  blank.group.position.set(0, 3.9, 0);

  // Subtle floating sparkle star gems above arch
  const starGeo = new THREE.OctahedronGeometry(0.24, 0);
  const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const sL = new THREE.Mesh(starGeo, starMat);
  sL.position.set(-2.4, 4.7, 0.2);
  const sR = new THREE.Mesh(starGeo, starMat);
  sR.position.set(2.4, 4.7, 0.2);
  g.add(postL.group, postR.group, top.group, blank.group, sL, sR);
  return { group: g, sL, sR };
}

export function buildSpotlightCone(colorHex = 0xfff1d0) {
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(2.1, 6.2, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  return cone;
}

export function buildBedroomSet() {
  const group = new THREE.Group();

  const floor = buildStuddedBaseplate({
    cols: 12,
    rows: 12,
    tileSize: 1.0,
    startX: -6,
    startZ: -5,
    yTop: 0,
    colors: [0x6b4a33, 0x5c3d2a, 0x7a563b, 0x62422d],
    seed: 109,
    withStuds: false,
  });
  group.add(floor);

  const wallColor = 0x26294a;
  const leftWall = createInkedToyBox([3.6, 6.4, 0.4], wallColor, 1.02);
  leftWall.group.position.set(-4.2, 3.2, -3.2);
  const rightWall = createInkedToyBox([3.6, 6.4, 0.4], wallColor, 1.02);
  rightWall.group.position.set(4.2, 3.2, -3.2);
  const lowerWall = createInkedToyBox([4.8, 1.55, 0.4], wallColor, 1.02);
  lowerWall.group.position.set(0, 0.775, -3.2);
  const upperWall = createInkedToyBox([4.8, 1.9, 0.4], wallColor, 1.02);
  upperWall.group.position.set(0, 5.45, -3.2);
  const sideL = createInkedToyBox([0.4, 6.4, 11.0], 0x1e2140, 1.01);
  sideL.group.position.set(-6.0, 3.2, 1.5);
  const sideR = createInkedToyBox([0.4, 6.4, 11.0], 0x1e2140, 1.01);
  sideR.group.position.set(6.0, 3.2, 1.5);

  group.add(leftWall.group, rightWall.group, lowerWall.group, upperWall.group, sideL.group, sideR.group);

  const sill = createInkedToyBox([5.0, 0.22, 0.65], 0xe2e8f0, 1.04);
  sill.group.position.set(0, 1.62, -3.15);
  const windowGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.65, 2.95),
    new THREE.MeshBasicMaterial({
      map: makeSkyGradientTexture("#FF85C0", "#A855F7", "#38BDF8"),
      transparent: true,
      opacity: 0.78,
    })
  );
  windowGlow.position.set(0, 3.05, -3.22);
  group.add(sill.group, windowGlow);

  // Venetian blind slats behind window plane (lowered cleanly on Shot 6B)
  const blinds = new THREE.Group();
  blinds.position.set(0, 4.45, -3.02);
  for (let i = 0; i < 8; i++) {
    const slat = createInkedToyBox([4.6, 0.14, 0.08], 0xf1f5f9, 1.04);
    slat.group.position.set(0, -i * 0.34, 0);
    blinds.add(slat.group);
  }
  blinds.scale.y = 0.22;
  group.add(blinds);

  const lampGroup = new THREE.Group();
  lampGroup.position.set(0, 5.2, 0.1);
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6),
    new THREE.MeshBasicMaterial({ color: 0x1a1a1a })
  );
  cord.position.y = 0.4;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.68, 0.46, 16),
    createRobloxToonMat(0x334155)
  );
  shade.position.y = -0.15;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff1d0 })
  );
  bulb.position.y = -0.32;
  const lampCone = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 5.2, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfff1d0,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lampCone.position.y = -2.85;
  lampGroup.add(cord, shade, bulb, lampCone);
  group.add(lampGroup);

  const bedFrame = createInkedToyBox([2.1, 0.55, 2.8], 0x475569, 1.03);
  bedFrame.group.position.set(-3.4, 0.275, -1.3);
  const blanket = createInkedToyBox([2.0, 0.28, 2.0], 0x3b82f6, 1.03);
  blanket.group.position.set(-3.4, 0.65, -0.95);
  const pillow = createInkedToyBox([1.5, 0.24, 0.65], 0xf8fafc, 1.04);
  pillow.group.position.set(-3.4, 0.68, -2.25);
  group.add(bedFrame.group, blanket.group, pillow.group);

  const mat = createInkedToyBox([2.4, 0.08, 1.8], 0x1e293b, 1.03);
  mat.group.position.set(0, 0.04, 0.0);
  const dbBar = createInkedCylinder(0.06, 0.06, 0.86, 8, 0x94a3b8, 1.04);
  dbBar.group.rotation.z = Math.PI / 2;
  dbBar.group.position.set(2.9, 0.22, -1.5);
  const dbL = createInkedToyBox([0.24, 0.42, 0.42], 0x334155, 1.06);
  dbL.group.position.set(2.55, 0.22, -1.5);
  const dbR = createInkedToyBox([0.24, 0.42, 0.42], 0x334155, 1.06);
  dbR.group.position.set(3.25, 0.22, -1.5);
  group.add(mat.group, dbBar.group, dbL.group, dbR.group);

  return { group, blinds, windowGlow, lampCone };
}
