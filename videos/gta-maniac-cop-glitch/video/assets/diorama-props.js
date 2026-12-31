// Lightweight CPU-safe miniature diorama props for `gta-maniac-cop-glitch`.
// Zero readable prop text, zero copyrighted logos, InstancedMesh for repeated geometry.

import * as THREE from "three";
import { createInkedBox, createInkedCylinder, createDioramaToonMat, makeGlowSprite } from "./rigs/DioramaRigFactory.js";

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

export function buildBrickWallExplosion() {
  const group = new THREE.Group();
  const rng = mulberry32(301);
  const colors = [0xb91c1c, 0xdc2626, 0x991b1b, 0xc2410c, 0x7f1d1d];
  const bricks = [];

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 6; col++) {
      const bx = (col - 2.5) * 0.56 + (row % 2 ? 0.14 : -0.14);
      const by = 0.22 + row * 0.34;
      const bz = 0.0;
      const b = createInkedBox([0.52, 0.30, 0.32], colors[(row * 3 + col) % colors.length], 1.055);
      b.group.position.set(bx, by, bz);
      group.add(b.group);
      bricks.push({
        group: b.group,
        bx,
        by,
        bz,
        vx: (bx * 1.45) + (rng() - 0.5) * 2.2,
        vy: 1.8 + row * 0.8 + rng() * 1.6,
        vz: 2.2 + rng() * 3.8,
        rx: (rng() - 0.5) * 10,
        ry: (rng() - 0.5) * 10,
        rz: (rng() - 0.5) * 10,
      });
    }
  }
  return {
    group,
    update(explodeT) {
      const e = Math.max(0, explodeT);
      for (const b of bricks) {
        b.group.position.set(
          b.bx + b.vx * e,
          Math.max(0.16, b.by + b.vy * e - 4.8 * e * e),
          b.bz + b.vz * e
        );
        b.group.rotation.set(b.rx * e, b.ry * e, b.rz * e);
      }
    },
  };
}

export function buildGoldCrownStar() {
  // Iconic golden 3D crown & star (zero copyrighted logos!)
  const g = new THREE.Group();
  const base = createInkedBox([1.85, 0.42, 0.52], 0xf5c428, 1.05);
  base.group.position.y = 0.55;
  const pL = createInkedBox([0.42, 0.72, 0.48], 0xfde047, 1.05);
  pL.group.position.set(-0.72, 1.08, 0);
  const pM = createInkedBox([0.46, 0.98, 0.50], 0xfde047, 1.05);
  pM.group.position.set(0, 1.22, 0);
  const pR = createInkedBox([0.42, 0.72, 0.48], 0xfde047, 1.05);
  pR.group.position.set(0.72, 1.08, 0);
  const gem = createInkedBox([0.32, 0.32, 0.58], 0xff2e5b, 1.06);
  gem.group.position.set(0, 0.58, 0);
  gem.group.rotation.z = Math.PI / 4;
  const glow = makeGlowSprite("rgba(253,224,71,0.92)", "rgba(245,196,40,0.34)", 4.6);
  glow.position.y = 1.0;
  g.add(base.group, pL.group, pM.group, pR.group, gem.group, glow);
  return g;
}

export function buildOvalRacetrack() {
  const group = new THREE.Group();
  const base = createInkedCylinder(3.4, 3.55, 0.24, 32, 0x374151, 1.02);
  base.group.scale.set(1.0, 1.0, 1.32);
  base.group.position.y = 0.12;
  const innerGrass = createInkedCylinder(1.85, 1.85, 0.27, 28, 0x4b5563, 1.02);
  innerGrass.group.scale.set(1.0, 1.0, 1.38);
  innerGrass.group.position.y = 0.13;
  group.add(base.group, innerGrass.group);

  // Dashed grey-white centerline markers
  const dashMat = new THREE.MeshBasicMaterial({ color: 0x9ca3af });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.42), dashMat);
    d.position.set(Math.cos(a) * 2.62, 0.26, Math.sin(a) * 3.45);
    d.rotation.y = -a;
    group.add(d);
  }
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
  for (const [hx, hy] of pixels) {
    const px = createInkedBox([0.19, 0.19, 0.16], colorHex, 1.06);
    px.group.position.set(hx, hy, 0);
    heart.add(px.group);
  }
  const glow = makeGlowSprite("rgba(255,46,147,0.85)", "rgba(255,46,147,0.22)", 1.9);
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
  const geo = new THREE.ExtrudeGeometry(starShape, { depth: 0.18, bevelEnabled: false });
  geo.center();
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(geo, createDioramaToonMat(0xfde047));
  const out = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1a1a1a, side: THREE.BackSide }));
  out.scale.setScalar(1.1);
  const glow = makeGlowSprite("rgba(253,224,71,0.95)", "rgba(245,196,40,0.32)", 2.1);
  g.add(mesh, out, glow);
  g.scale.setScalar(scale);
  return g;
}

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
  for (const [x, z, w, h, d, bodyHex, neonHex] of specs) {
    const b = createInkedBox([w, h, d], bodyHex, 1.03);
    b.group.position.set(x, h / 2, z);
    group.add(b.group);
    // Glowing neon trim strip across roofline & vertical window stripes
    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.08, 0.14, d + 0.08),
      new THREE.MeshBasicMaterial({ color: neonHex })
    );
    roofTrim.position.set(x, h - 0.12, z);
    group.add(roofTrim);
    for (let wy = 1.0; wy < h - 0.6; wy += 0.9) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.72, 0.14, 0.06),
        new THREE.MeshBasicMaterial({ color: wy % 1.8 < 0.9 ? neonHex : 0xfde047 })
      );
      strip.position.set(x, wy, z + d / 2 + 0.02);
      group.add(strip);
    }
  }
  return group;
}

export function buildCoinStacks() {
  // 4 glossy rising gold vinyl coin towers (animated via position.y, never flat scale.y!)
  const root = new THREE.Group();
  const stacks = [];
  const positions = [
    [-2.1, -0.2, 10],
    [-1.4, 0.7, 7],
    [1.6, 0.5, 9],
    [2.3, -0.3, 12],
  ];
  for (const [sx, sz, count] of positions) {
    const col = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const c = createInkedCylinder(0.46, 0.46, 0.22, 14, i % 2 === 0 ? 0xf5c428 : 0xfde047, 1.05);
      c.group.position.y = i * 0.26 + 0.12;
      col.add(c.group);
    }
    col.position.set(sx, 0, sz);
    root.add(col);
    stacks.push({ col, height: count * 0.26 });
  }
  return { root, stacks };
}

export function buildLaunchRamp() {
  const g = new THREE.Group();
  const deck = createInkedBox([1.75, 0.22, 2.8], 0x1e293b, 1.04);
  deck.group.position.set(0, 0.58, 0);
  deck.group.rotation.x = -0.36;
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.06, 2.5),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff })
  );
  stripe.position.set(0, 0.70, 0);
  stripe.rotation.x = -0.36;
  g.add(deck.group, stripe);
  return g;
}

export function buildNeonPalmTree() {
  const tree = new THREE.Group();
  const trunkSegs = [
    [0.0, 0.55, 0.0, 0.08],
    [-0.12, 1.5, 0.0, 0.14],
    [-0.32, 2.45, 0.0, 0.12],
    [-0.45, 3.35, 0.0, 0.04],
  ];
  for (const [tx, ty, tz, rz] of trunkSegs) {
    const seg = createInkedCylinder(0.22, 0.26, 1.05, 8, 0x7c2d12, 1.05);
    seg.group.position.set(tx, ty, tz);
    seg.group.rotation.z = rz;
    tree.add(seg.group);
  }
  // Glowing magenta-cyan neon palm fronds at top (-0.45, 3.9, 0)
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const frond = createInkedBox([0.48, 0.12, 1.75], i % 2 === 0 ? 0xff2e93 : 0x00e5ff, 1.05);
    const pivot = new THREE.Group();
    pivot.position.set(-0.45, 3.85, 0);
    pivot.rotation.y = ang;
    frond.group.position.set(0, -0.18, 0.85);
    frond.group.rotation.x = 0.34;
    pivot.add(frond.group);
    tree.add(pivot);
  }
  const glow = makeGlowSprite("rgba(255,46,147,0.75)", "rgba(0,229,255,0.28)", 4.4);
  glow.position.set(-0.45, 3.95, 0.2);
  tree.add(glow);
  return tree;
}

export function buildStampHammer() {
  // Heavy glossy red X rubber-stamp hammer (zero readable text!)
  const g = new THREE.Group();
  const handle = createInkedCylinder(0.24, 0.30, 2.4, 12, 0x1e293b, 1.05);
  handle.group.position.set(0, 1.85, 0);
  const block = createInkedBox([2.4, 0.72, 1.8], 0xff2e5b, 1.05);
  block.group.position.set(0, 0.50, 0);
  const pad = createInkedBox([2.6, 0.22, 1.98], 0x991b1b, 1.04);
  pad.group.position.set(0, 0.08, 0);

  // Bold white/red X emblem on front face (zero text)
  const x1 = createInkedBox([1.5, 0.24, 0.14], 0xffffff, 1.05);
  x1.group.position.set(0, 0.50, 0.94);
  x1.group.rotation.z = Math.PI / 4;
  const x2 = createInkedBox([1.5, 0.24, 0.14], 0xffffff, 1.05);
  x2.group.position.set(0, 0.50, 0.94);
  x2.group.rotation.z = -Math.PI / 4;
  g.add(handle.group, block.group, pad.group, x1.group, x2.group);
  return g;
}

export function buildCircuitWireSnap() {
  const g = new THREE.Group();
  const pcb = createInkedBox([7.2, 0.24, 5.2], 0x0f172a, 1.02);
  pcb.group.position.y = 0.12;
  g.add(pcb.group);

  // Brass terminal posts left & right
  const termL = createInkedBox([0.65, 0.85, 0.65], 0x475569, 1.05);
  termL.group.position.set(-2.3, 0.52, 0);
  const termR = createInkedBox([0.65, 0.85, 0.65], 0x475569, 1.05);
  termR.group.position.set(2.3, 0.52, 0);
  g.add(termL.group, termR.group);

  // Left & right halves of the golden circuit wire (pivot inward so they whip apart on snap!)
  const wireLPivot = new THREE.Group();
  wireLPivot.position.set(-2.0, 0.72, 0);
  const wireL = createInkedBox([2.05, 0.22, 0.22], 0xf5c428, 1.06);
  wireL.group.position.set(1.02, 0, 0);
  wireLPivot.add(wireL.group);
  g.add(wireLPivot);

  const wireRPivot = new THREE.Group();
  wireRPivot.position.set(2.0, 0.72, 0);
  const wireR = createInkedBox([2.05, 0.22, 0.22], 0xf5c428, 1.06);
  wireR.group.position.set(-1.02, 0, 0);
  wireRPivot.add(wireR.group);
  g.add(wireRPivot);

  // Cyan lightning bolt spark & spark cubes
  const bolt = new THREE.Group();
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.5, 0.24), new THREE.MeshBasicMaterial({ color: 0x00e5ff }));
  b1.position.set(-0.2, 1.5, 0);
  b1.rotation.z = -0.3;
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.2, 0.22), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  b2.position.set(0.18, 0.9, 0);
  b2.rotation.z = 0.35;
  const glow = makeGlowSprite("rgba(0,229,255,0.95)", "rgba(0,229,255,0.35)", 4.2);
  glow.position.set(0, 0.95, 0.35);
  bolt.add(b1, b2, glow);
  bolt.visible = false;
  g.add(bolt);

  const sparks = [];
  const rng = mulberry32(555);
  for (let i = 0; i < 14; i++) {
    const sp = createInkedBox([0.22, 0.22, 0.22], i % 2 === 0 ? 0x00e5ff : 0xfde047, 1.08);
    sp.group.visible = false;
    g.add(sp.group);
    const a = (i / 14) * Math.PI * 2;
    const spd = 2.4 + rng() * 2.8;
    sparks.push({ group: sp.group, vx: Math.cos(a) * spd, vy: 1.8 + rng() * 2.8, vz: (rng() - 0.5) * 2.2 });
  }

  return { g, wireLPivot, wireRPivot, bolt, sparks };
}

export function buildChaseRoad() {
  const g = new THREE.Group();
  const road = createInkedBox([8.2, 0.16, 28], 0x111827, 1.01);
  road.group.position.set(0, 0.08, -2);
  g.add(road.group);
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf5c428 });
  for (let z = -14; z <= 10; z += 2.2) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.1), stripeMat);
    s.position.set(0, 0.18, z);
    g.add(s);
  }
  const edgeMatL = new THREE.MeshBasicMaterial({ color: 0xff2e5b });
  const edgeMatR = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
  const eL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 28), edgeMatL);
  eL.position.set(-4.0, 0.20, -2);
  const eR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 28), edgeMatR);
  eR.position.set(4.0, 0.20, -2);
  g.add(eL, eR);
  return g;
}

export function buildWaypointAndSkids() {
  const g = new THREE.Group();
  // Glowing green "mission waypoint" pillar ignored off to the left
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 5.2, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })
  );
  pillar.position.set(-2.3, 2.7, -1.6);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.72, 24),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(-2.3, 0.20, -1.6);
  const marker = createInkedBox([0.55, 0.55, 0.55], 0x22c55e, 1.06);
  marker.group.position.set(-2.3, 3.6, -1.6);
  marker.group.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  g.add(pillar, ring, marker.group);

  // Glowing pink donut skid marks around center
  const skidRing = new THREE.Mesh(
    new THREE.RingGeometry(1.45, 1.92, 32),
    new THREE.MeshBasicMaterial({ color: 0xff2e93, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  skidRing.rotation.x = -Math.PI / 2;
  skidRing.position.set(0.35, 0.20, 0.4);
  g.add(skidRing);

  return { g, marker };
}

export function buildTableFlipTile() {
  // Double-sided flippable diorama tile: TOP (+Y) = grey oval, BOTTOM (-Y) = glowing Vice skyline!
  const pivot = new THREE.Group();
  const slab = createInkedBox([8.6, 0.55, 8.6], 0x1f2937, 1.02);
  pivot.add(slab.group);

  const topTrack = buildOvalRacetrack();
  topTrack.scale.setScalar(0.88);
  topTrack.position.y = 0.28;
  pivot.add(topTrack);

  // Underside neon Vice City mounted flipped along -Y so rotating pivot.x = PI reveals it upright!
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
