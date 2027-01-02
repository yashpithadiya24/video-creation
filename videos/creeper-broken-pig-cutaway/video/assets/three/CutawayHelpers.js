// Reusable Style 02: Tactile Macro Cutaway helpers (Zack D. Films x Clay-Resin Minecraft)
// Pure local Three.js, CPU-SwiftShader friendly, strict hf-seek determinism (zero Math.random/Clock).

import * as THREE from "three";

export const STYLE02_PALETTE = {
  studioBg: 0xeae5e3,
  matteEmerald: 0x2a6e48,
  moltenOrange: 0xff5900,
  slateShadow: 0x2a2e33,
  crimsonAlert: 0xd91a2a,
  brassGear: 0xc99738,
  clayPink: 0xe89ca8,
  captionPill: 0x1a1d21,
};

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

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

export function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

export function hitStopTime(t, impactT, hold = 0.08) {
  if (t < impactT) return t;
  if (t < impactT + hold) return impactT;
  return t - hold;
}

// Bright studio softbox HDRI matching #EAE5E3 cyclorama + 3200K warm key + dual 5600K cool rims
export function createStudioHDRI(renderer) {
  const w = 512;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.0, "#f7f4f2");
  bg.addColorStop(0.35, "#ece7e4");
  bg.addColorStop(0.55, "#dfd9d6");
  bg.addColorStop(0.85, "#cfcac7");
  bg.addColorStop(1.0, "#b8b2af");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm 3200K top-left softbox
  const key = ctx.createRadialGradient(w * 0.28, h * 0.2, 8, w * 0.28, h * 0.2, 110);
  key.addColorStop(0.0, "rgba(255, 240, 214, 1.0)");
  key.addColorStop(0.5, "rgba(255, 228, 196, 0.55)");
  key.addColorStop(1.0, "rgba(255, 228, 196, 0)");
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // Dual 5600K cool rim strips
  for (const cx of [0.12, 0.84]) {
    const rim = ctx.createLinearGradient(w * (cx - 0.1), 0, w * (cx + 0.1), 0);
    rim.addColorStop(0.0, "rgba(216, 238, 255, 0)");
    rim.addColorStop(0.5, "rgba(216, 238, 255, 0.95)");
    rim.addColorStop(1.0, "rgba(216, 238, 255, 0)");
    ctx.fillStyle = rim;
    ctx.fillRect(w * (cx - 0.11), h * 0.12, w * 0.22, h * 0.55);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(tex);
    pmrem.dispose();
    tex.dispose();
    return envRT.texture;
  } catch {
    return tex;
  }
}

// Micro-grain clay-resin bump texture (cached per seed)
const bumpCache = new Map();
export function getMicroGrainBump(seed = 77, size = 128) {
  const key = `${seed}_${size}`;
  if (bumpCache.has(key)) return bumpCache.get(key);
  const rng = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < size * size; i++) {
    const n = 96 + Math.floor(rng() * 96);
    const fine = 0.72 + 0.28 * (((i * 29 + (i >> 7) * 53) % 17) / 17);
    const v = Math.min(255, Math.floor(n * fine));
    const idx = i * 4;
    d[idx] = v;
    d[idx + 1] = v;
    d[idx + 2] = v;
    d[idx + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  bumpCache.set(key, tex);
  return tex;
}

// Matte clay-resin PBR material with subtle procedural tonal grain
const clayTexCache = new Map();
export function getClayColorTexture(baseHex, seed = 11, pixelGrid = 0, edgeAO = 0.14) {
  const key = `${baseHex}_${seed}_${pixelGrid}_${edgeAO}`;
  if (clayTexCache.has(key)) return clayTexCache.get(key);
  const size = 128;
  const rng = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const base = new THREE.Color(baseHex);
  const br = Math.round(base.r * 255);
  const bg = Math.round(base.g * 255);
  const bb = Math.round(base.b * 255);

  ctx.fillStyle = `rgb(${br},${bg},${bb})`;
  ctx.fillRect(0, 0, size, size);

  if (pixelGrid > 0) {
    const cell = size / pixelGrid;
    for (let py = 0; py < pixelGrid; py++) {
      for (let px = 0; px < pixelGrid; px++) {
        const shade = (rng() - 0.5) * 0.18;
        const r = clamp(Math.round(br * (1 + shade)), 0, 255);
        const g = clamp(Math.round(bg * (1 + shade)), 0, 255);
        const b = clamp(Math.round(bb * (1 + shade)), 0, 255);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(px * cell, py * cell, cell + 0.5, cell + 0.5);
      }
    }
  } else {
    // Tactile hand-sculpted subtle mottling (silky matte clay, never blotchy)
    for (let i = 0; i < 360; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const rad = 1.5 + rng() * 4.0;
      const dark = rng() > 0.5;
      ctx.fillStyle = dark ? "rgba(0,0,0,0.016)" : "rgba(255,255,255,0.016)";
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle baked perimeter AO so voxel faces feel tactile
  if (edgeAO > 0) {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.25, size * 0.5, size * 0.5, size * 0.72);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, `rgba(20,22,26,${edgeAO})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  clayTexCache.set(key, tex);
  return tex;
}

export function createClayMaterial(hex, opts = {}) {
  const {
    roughness = 0.80,
    metalness = 0.0,
    bumpScale = 0.018,
    seed = 19,
    pixelGrid = 0,
    edgeAO = 0.14,
    clippingPlanes = null,
    side = THREE.FrontSide,
    emissive = 0x000000,
    emissiveIntensity = 0.0,
  } = opts;
  const mat = new THREE.MeshStandardMaterial({
    map: getClayColorTexture(hex, seed, pixelGrid, edgeAO),
    bumpMap: getMicroGrainBump(seed + 100),
    bumpScale,
    roughness,
    metalness,
    side,
    emissive,
    emissiveIntensity,
  });
  if (clippingPlanes) {
    mat.clippingPlanes = clippingPlanes;
    mat.clipShadows = true;
  }
  return mat;
}

// Mottled crunchy dry-leaf emerald Creeper voxel texture matching style-sheet.png
export function createCreeperCamoTexture(seed = 404, withFace = false) {
  const size = 256;
  const cells = 8;
  const cell = size / cells;
  const rng = mulberry32(seed);
  const swatches = [
    "#2A6E48",
    "#398A54",
    "#4EA65F",
    "#7BC269",
    "#1E5536",
    "#317A4B",
    "#5FAE5D",
    "#9AD47D",
  ];
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = swatches[Math.floor(rng() * swatches.length)];
      ctx.fillRect(x * cell, y * cell, cell, cell);
      // subtle micro-seam bevel between clay pixel tiles
      ctx.strokeStyle = "rgba(0,0,0,0.08)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(x * cell + 2, y * cell + 2, cell - 4, 3);
    }
  }

  if (withFace) {
    // Iconic carved dark Creeper face (eyes, nose, frown)
    ctx.fillStyle = "#121714";
    const fill = (gx, gy, gw, gh) => {
      ctx.fillRect(gx * cell, gy * cell, gw * cell, gh * cell);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 2;
      ctx.strokeRect(gx * cell + 1, gy * cell + 1, gw * cell - 2, gh * cell - 2);
    };
    fill(1, 2, 2, 2); // left eye
    fill(5, 2, 2, 2); // right eye
    fill(3, 4, 2, 2); // nose bridge
    fill(2, 5, 1, 3); // left mouth leg
    fill(5, 5, 1, 3); // right mouth leg
    fill(3, 5, 2, 2); // center mouth
  }

  // Fine matte grain overlay
  const grainRng = mulberry32(seed + 911);
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = grainRng() > 0.5 ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.04)";
    ctx.fillRect(grainRng() * size, grainRng() * size, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// Matte tactile TNT block texture (approved Style 02 label band matching style-sheet.png)
export function createTntSideTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  // Vertical dynamite sticks
  const stickW = size / 4;
  const reds = ["#D93A2B", "#C82E22", "#E04434", "#BE2A1F"];
  for (let i = 0; i < 4; i++) {
    const g = ctx.createLinearGradient(i * stickW, 0, (i + 1) * stickW, 0);
    g.addColorStop(0, "#9E2218");
    g.addColorStop(0.28, reds[i]);
    g.addColorStop(0.72, reds[i]);
    g.addColorStop(1, "#8A1C14");
    ctx.fillStyle = g;
    ctx.fillRect(i * stickW, 0, stickW, size);
  }

  // Center cream-white paper band
  ctx.fillStyle = "#F0EBE6";
  ctx.fillRect(0, size * 0.34, size, size * 0.32);
  ctx.fillStyle = "#2A2E33";
  ctx.fillRect(0, size * 0.33, size, 4);
  ctx.fillRect(0, size * 0.66, size, 4);

  // Bold TNT lettering
  ctx.fillStyle = "#1A1D21";
  ctx.font = "900 72px 'Archivo Black', 'Inter', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TNT", size * 0.5, size * 0.505);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createTntTopTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#B83024";
  ctx.fillRect(0, 0, size, size);
  const rng = mulberry32(55);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? "#D93A2B" : "#B0281D";
      ctx.beginPath();
      ctx.arc(x * 32 + 16, y * 32 + 16, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rng() > 0.5 ? "#7C1E16" : "#8F261C";
      ctx.beginPath();
      ctx.arc(x * 32 + 16, y * 32 + 16, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Matte resin grass & soil textures matching style-sheet.png swatch
export function createGrassTopTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const rng = mulberry32(311);
  const greens = ["#5C8F3F", "#6B9F4B", "#4E7D34", "#7CB055", "#436E2C"];
  const cells = 16;
  const cell = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = greens[Math.floor(rng() * greens.length)];
      ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createGrassSideTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const rng = mulberry32(312);
  const soils = ["#6B4B33", "#7D583D", "#5B3E2A", "#8C6649", "#4E3422"];
  const greens = ["#5C8F3F", "#6B9F4B", "#4E7D34", "#7CB055"];
  const cells = 16;
  const cell = size / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      const grassDepth = 3 + ((x * 5 + 2) % 3);
      ctx.fillStyle =
        y < grassDepth
          ? greens[Math.floor(rng() * greens.length)]
          : soils[Math.floor(rng() * soils.length)];
      ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Cached lightly beveled box geometry (CPU SwiftShader safe, bevelSegments: 1)
const bevCache = new Map();
export function createBeveledBox(w, h, d, bevel = 0.022) {
  const minDim = Math.min(w, h, d);
  if (minDim < 0.09 || bevel <= 0.002) {
    const k = `box_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
    if (bevCache.has(k)) return bevCache.get(k);
    const g = new THREE.BoxGeometry(w, h, d);
    bevCache.set(k, g);
    return g;
  }
  const b = Math.min(bevel, minDim * 0.14);
  const k = `bev_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${b.toFixed(3)}`;
  if (bevCache.has(k)) return bevCache.get(k);
  const iw = Math.max(0.01, w - 2 * b);
  const ih = Math.max(0.01, h - 2 * b);
  const id = Math.max(0.01, d - 2 * b);
  const hw = iw * 0.5;
  const hh = ih * 0.5;
  const r = Math.min(b * 0.6, hw * 0.4, hh * 0.4);
  const sh = new THREE.Shape();
  sh.moveTo(-hw + r, -hh);
  sh.lineTo(hw - r, -hh);
  sh.quadraticCurveTo(hw, -hh, hw, -hh + r);
  sh.lineTo(hw, hh - r);
  sh.quadraticCurveTo(hw, hh, hw - r, hh);
  sh.lineTo(-hw + r, hh);
  sh.quadraticCurveTo(-hw, hh, -hw, hh - r);
  sh.lineTo(-hw, -hh + r);
  sh.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: id,
    bevelEnabled: true,
    bevelSegments: 1,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  // Box-project UVs cleanly into [0,1] on all 6 axes so clay/pixel textures never stretch on sides!
  const posAttr = geo.attributes.position;
  const normAttr = geo.attributes.normal;
  const uvAttr = geo.attributes.uv;
  if (posAttr && normAttr && uvAttr) {
    const hwFull = Math.max(0.001, w * 0.5);
    const hhFull = Math.max(0.001, h * 0.5);
    const hdFull = Math.max(0.001, d * 0.5);
    for (let i = 0; i < posAttr.count; i++) {
      const nx = Math.abs(normAttr.getX(i));
      const ny = Math.abs(normAttr.getY(i));
      const nz = Math.abs(normAttr.getZ(i));
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const pz = posAttr.getZ(i);
      let u = 0;
      let v = 0;
      if (ny >= nx && ny >= nz) {
        u = (px + hwFull) / (hwFull * 2);
        v = (pz + hdFull) / (hdFull * 2);
      } else if (nx >= ny && nx >= nz) {
        u = (pz + hdFull) / (hdFull * 2);
        v = (py + hhFull) / (hhFull * 2);
      } else {
        u = (px + hwFull) / (hwFull * 2);
        v = (py + hhFull) / (hhFull * 2);
      }
      uvAttr.setXY(i, clamp(u, 0, 1), clamp(v, 0, 1));
    }
    uvAttr.needsUpdate = true;
  }
  bevCache.set(k, geo);
  return geo;
}

// Extruded toothed brass clockwork gear matching style-sheet.png
export function createBrassGearMesh({
  outerR = 0.22,
  innerR = 0.17,
  holeR = 0.045,
  teeth = 12,
  thickness = 0.055,
  colorHex = STYLE02_PALETTE.brassGear,
  metalness = 0.85,
  roughness = 0.28,
} = {}) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.74;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  // Central axle hole + 4 decorative spoke cutouts
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  if (innerR > holeR * 2.5) {
    const spokeR0 = holeR * 1.45;
    const spokeR1 = innerR * 0.76;
    for (let s = 0; s < 4; s++) {
      const sa = s * (Math.PI / 2) + 0.18;
      const ea = (s + 1) * (Math.PI / 2) - 0.18;
      const cutout = new THREE.Path();
      cutout.absarc(0, 0, spokeR1, sa, ea, false);
      cutout.absarc(0, 0, spokeR0, ea, sa, true);
      cutout.closePath();
      shape.holes.push(cutout);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
    curveSegments: 6,
  });
  geo.center();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness,
    roughness,
  });
  const group = new THREE.Group();
  const gearMesh = new THREE.Mesh(geo, mat);
  gearMesh.castShadow = true;
  gearMesh.receiveShadow = true;
  group.add(gearMesh);

  // Dark bronze center pin
  const pinGeo = new THREE.CylinderGeometry(holeR * 0.85, holeR * 0.85, thickness + 0.032, 12);
  pinGeo.rotateX(Math.PI / 2);
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0x4b3b24,
    metalness: 0.75,
    roughness: 0.35,
  });
  group.add(new THREE.Mesh(pinGeo, pinMat));

  return group;
}

// Round cream analog clock dial inside upper Creeper head matching style-sheet.png
export function createClockDialMesh(radius = 0.21) {
  const group = new THREE.Group();

  const rimGeo = new THREE.CylinderGeometry(radius, radius, 0.075, 24);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: STYLE02_PALETTE.brassGear,
    metalness: 0.82,
    roughness: 0.28,
  });
  group.add(new THREE.Mesh(rimGeo, rimMat));

  const faceSize = 128;
  const c = document.createElement("canvas");
  c.width = faceSize;
  c.height = faceSize;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#F3ECE0";
  ctx.beginPath();
  ctx.arc(64, 64, 64, 0, Math.PI * 2);
  ctx.fill();
  // Subtle inner vignette
  const vg = ctx.createRadialGradient(64, 64, 24, 64, 64, 64);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(80,68,52,0.18)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, faceSize, faceSize);
  // 12 clock ticks
  ctx.strokeStyle = "#2A2E33";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
    ctx.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56);
    ctx.stroke();
  }
  const faceTex = new THREE.CanvasTexture(c);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const faceGeo = new THREE.CircleGeometry(radius * 0.86, 24);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.55,
    metalness: 0.0,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.z = 0.04;
  group.add(faceMesh);

  // Pivots for deterministic minute & hour hands
  const handMat = new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.4, metalness: 0.5 });
  const minPivot = new THREE.Group();
  minPivot.position.z = 0.048;
  const minBar = new THREE.Mesh(new THREE.BoxGeometry(0.016, radius * 0.62, 0.01), handMat);
  minBar.position.y = radius * 0.24;
  minPivot.add(minBar);
  group.add(minPivot);

  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.052;
  const hourBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, radius * 0.40, 0.01), handMat);
  hourBar.position.y = radius * 0.14;
  hourPivot.add(hourBar);
  group.add(hourPivot);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.022, 10, 10),
    new THREE.MeshStandardMaterial({ color: STYLE02_PALETTE.crimsonAlert, roughness: 0.35 })
  );
  cap.position.z = 0.056;
  group.add(cap);

  group.userData.setTime = (t) => {
    minPivot.rotation.z = -t * 1.45;
    hourPivot.rotation.z = -t * 0.22 + 0.9;
  };
  return group;
}

// CPU-safe additive glow sprite for molten orange conduits & TNT sparks
const glowTexCache = new Map();
export function createGlowSprite(hexColor = STYLE02_PALETTE.moltenOrange, size = 0.65, opacity = 0.72) {
  const key = `${hexColor}`;
  let tex = glowTexCache.get(key);
  if (!tex) {
    const s = 128;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const ctx = c.getContext("2d");
    const col = new THREE.Color(hexColor);
    const r = Math.round(col.r * 255);
    const g = Math.round(col.g * 255);
    const b = Math.round(col.b * 255);
    const grd = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
    grd.addColorStop(0.0, `rgba(255,245,215,1)`);
    grd.addColorStop(0.24, `rgba(${r},${g},${b},0.92)`);
    grd.addColorStop(0.58, `rgba(${r},${g},${b},0.32)`);
    grd.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, s, s);
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    glowTexCache.set(key, tex);
  }
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(size, size, 1);
  return sp;
}

// Grounded soft radial studio contact shadow disc
let contactShadowTex = null;
export function createContactShadow(rx = 1.0, rz = 1.0, opacity = 0.34) {
  if (!contactShadowTex) {
    const s = 128;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const ctx = c.getContext("2d");
    const grd = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2);
    grd.addColorStop(0.0, "rgba(42,46,51,0.72)");
    grd.addColorStop(0.52, "rgba(42,46,51,0.28)");
    grd.addColorStop(1.0, "rgba(42,46,51,0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, s, s);
    contactShadowTex = new THREE.CanvasTexture(c);
    contactShadowTex.needsUpdate = true;
  }
  const geo = new THREE.PlaneGeometry(rx * 2, rz * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.005;
  return mesh;
}
