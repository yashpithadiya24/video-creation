// CPU-safe 3D Visual Enrichment Toolkit for `gta-maniac-cop-glitch`
// Implements style/visual-keywords.md strictly under HyperFrames hf-seek determinism
// and Codespaces SwiftShader software-WebGL constraints (zero CDN, zero post-passes).

import * as THREE from "three";

export function enrichMulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePeriodicNoiseGrid(gridSize, seed) {
  const rng = enrichMulberry32(seed);
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) grid[i] = rng();
  return function sample(u, v) {
    const x = ((u % 1) + 1) % 1 * gridSize;
    const y = ((v % 1) + 1) % 1 * gridSize;
    const x0 = Math.floor(x) % gridSize;
    const y0 = Math.floor(y) % gridSize;
    const x1 = (x0 + 1) % gridSize;
    const y1 = (y0 + 1) % gridSize;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n00 = grid[y0 * gridSize + x0];
    const n10 = grid[y0 * gridSize + x1];
    const n01 = grid[y1 * gridSize + x0];
    const n11 = grid[y1 * gridSize + x1];
    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };
}

function fbmPeriodic(u, v, g1, g2, g3) {
  return g1(u, v) * 0.56 + g2(u * 2, v * 2) * 0.30 + g3(u * 4, v * 4) * 0.14;
}

function heightsToNormalTexture(heights, size, strength = 1.6, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const i = (y * size + x) * 4;
      d[i] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

// ===== 1. PROCEDURAL STUDIO HDRI ENVIRONMENT MAP (PMREMGenerator) =====
export function createProceduralHDRI(renderer) {
  const w = 512;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  // Obsidian studio dome with rich navy horizon & cool bounce floor
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.0, "#1d273b");
  bg.addColorStop(0.32, "#111927");
  bg.addColorStop(0.50, "#1b2c48");
  bg.addColorStop(0.75, "#0d1117");
  bg.addColorStop(1.0, "#090c12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft overhead warm tungsten key softbox
  const key = ctx.createRadialGradient(w * 0.52, h * 0.16, 4, w * 0.52, h * 0.16, 95);
  key.addColorStop(0.0, "rgba(255, 244, 214, 1.0)");
  key.addColorStop(0.45, "rgba(255, 232, 180, 0.52)");
  key.addColorStop(1.0, "rgba(255, 232, 180, 0)");
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // Crisp cyan left rim strip (#00E5FF)
  const rimL = ctx.createLinearGradient(w * 0.08, 0, w * 0.30, 0);
  rimL.addColorStop(0.0, "rgba(0, 229, 255, 0)");
  rimL.addColorStop(0.5, "rgba(0, 229, 255, 0.92)");
  rimL.addColorStop(1.0, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = rimL;
  ctx.fillRect(w * 0.06, h * 0.16, w * 0.26, h * 0.36);

  // Crisp magenta neon right strip (#FF2E93)
  const rimR = ctx.createLinearGradient(w * 0.70, 0, w * 0.94, 0);
  rimR.addColorStop(0.0, "rgba(255, 46, 147, 0)");
  rimR.addColorStop(0.5, "rgba(255, 46, 147, 0.90)");
  rimR.addColorStop(1.0, "rgba(255, 46, 147, 0)");
  ctx.fillStyle = rimR;
  ctx.fillRect(w * 0.68, h * 0.18, w * 0.28, h * 0.36);

  // Warm gold back accent
  const gold = ctx.createRadialGradient(w * 0.50, h * 0.42, 4, w * 0.50, h * 0.42, 62);
  gold.addColorStop(0.0, "rgba(253, 224, 71, 0.72)");
  gold.addColorStop(1.0, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, w, h);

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

// ===== 2. CACHED BEVELED / CHAMFERED BOX GEOMETRY =====
const bevelCache = new Map();

export function createBeveledBoxGeometry(w, h, d, bevel = 0.032, segments = 2) {
  const minDim = Math.min(w, h, d);
  if (minDim < 0.14 || bevel <= 0.002) {
    const key = `box_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
    if (bevelCache.has(key)) return bevelCache.get(key);
    const geo = new THREE.BoxGeometry(w, h, d);
    bevelCache.set(key, geo);
    return geo;
  }
  const b = Math.min(bevel, minDim * 0.16);
  const key = `bev_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${b.toFixed(3)}_${segments}`;
  if (bevelCache.has(key)) return bevelCache.get(key);

  const iw = Math.max(0.02, w - 2 * b);
  const ih = Math.max(0.02, h - 2 * b);
  const id = Math.max(0.02, d - 2 * b);
  const hw = iw * 0.5;
  const hh = ih * 0.5;
  const r = Math.min(b * 0.65, hw * 0.45, hh * 0.45);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: id,
    bevelEnabled: true,
    bevelSegments: segments,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 2,
  });
  geo.center();
  geo.computeVertexNormals();
  bevelCache.set(key, geo);
  return geo;
}

// ===== 3. PROCEDURAL NOISE + NORMAL MAP + AO SURFACE TEXTURES =====
const surfaceTexCache = new Map();

export function getSurfaceTextures(kind = "asphalt", baseHex = 0x1e293b, seed = 101, repeatX = 1, repeatY = 1) {
  const key = `${kind}_${baseHex}_${seed}_${repeatX}_${repeatY}`;
  if (surfaceTexCache.has(key)) return surfaceTexCache.get(key);

  const size = 256;
  const heights = new Float32Array(size * size);
  const g1 = makePeriodicNoiseGrid(8, seed);
  const g2 = makePeriodicNoiseGrid(16, seed + 17);
  const g3 = makePeriodicNoiseGrid(32, seed + 41);

  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const baseColor = new THREE.Color(baseHex);
  const br = baseColor.r * 255;
  const bg = baseColor.g * 255;
  const bb = baseColor.b * 255;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let n = fbmPeriodic(u, v, g1, g2, g3);
      let ao = 1.0;

      if (kind === "asphalt" || kind === "track") {
        const grit = ((x * 73 + y * 139 + seed) % 29) / 29;
        n = n * 0.72 + grit * 0.28;
        // Subtle perimeter AO darkening
        const edge = Math.min(u, 1 - u, v, 1 - v);
        ao = 0.78 + 0.22 * Math.min(1, edge / 0.14);
      } else if (kind === "brick") {
        const row = Math.floor(v * 4);
        const mu = (u * 2 + (row % 2) * 0.5) % 1;
        const mv = (v * 4) % 1;
        const mortar = mu < 0.06 || mu > 0.94 || mv < 0.08 || mv > 0.92;
        if (mortar) {
          n = 0.15;
          ao = 0.58;
        }
      } else if (kind === "pcb") {
        const gx = Math.abs(((u * 8) % 1) - 0.5);
        const gy = Math.abs(((v * 8) % 1) - 0.5);
        const trace = gx < 0.035 || gy < 0.035;
        n = trace ? 0.85 : n * 0.35 + 0.25;
      } else if (kind === "building") {
        const panel = Math.abs(((v * 6) % 1) - 0.5) < 0.04;
        ao = panel ? 0.76 : 0.96;
      }

      heights[y * size + x] = n;
      const shade = (0.80 + n * 0.38) * ao;
      const i = (y * size + x) * 4;
      data[i] = Math.min(255, Math.max(0, Math.round(br * shade)));
      data[i + 1] = Math.min(255, Math.max(0, Math.round(bg * shade)));
      data[i + 2] = Math.min(255, Math.max(0, Math.round(bb * shade)));
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.needsUpdate = true;

  const strength = kind === "brick" ? 2.4 : kind === "pcb" ? 1.8 : 1.35;
  const normalMap = heightsToNormalTexture(heights, size, strength, repeatX, repeatY);
  const res = { map, normalMap };
  surfaceTexCache.set(key, res);
  return res;
}

let blueprintTexBundle = null;

export function getBlueprintTableTextures() {
  if (blueprintTexBundle) return blueprintTexBundle;
  const size = 512;
  const g1 = makePeriodicNoiseGrid(10, 709);
  const g2 = makePeriodicNoiseGrid(20, 733);
  const g3 = makePeriodicNoiseGrid(40, 757);
  const heights = new Float32Array(size * size);

  const colC = document.createElement("canvas");
  colC.width = size;
  colC.height = size;
  const ctx = colC.getContext("2d");
  const img = ctx.createImageData(size, size);

  const roughC = document.createElement("canvas");
  roughC.width = size;
  roughC.height = size;
  const rctx = roughC.getContext("2d");
  const rimg = rctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n = fbmPeriodic(u, v, g1, g2, g3);
      heights[y * size + x] = n;
      const shade = 0.78 + n * 0.48;
      const i = (y * size + x) * 4;
      img.data[i] = Math.round(13 * shade);
      img.data[i + 1] = Math.round(19 * shade);
      img.data[i + 2] = Math.round(29 * shade);
      img.data[i + 3] = 255;

      // Satin obsidian sheen with matte grain patches (subtle planar reflection look)
      const rVal = Math.round(115 + n * 75);
      rimg.data[i] = rVal;
      rimg.data[i + 1] = rVal;
      rimg.data[i + 2] = rVal;
      rimg.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  rctx.putImageData(rimg, 0, 0);

  // Minor grid lines (matte ink on satin desk)
  ctx.strokeStyle = "rgba(38, 56, 78, 0.85)";
  ctx.lineWidth = 1.5;
  rctx.strokeStyle = "rgba(210, 210, 210, 0.9)";
  rctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
  }

  // Major blueprint lines
  ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= size; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
    rctx.beginPath(); rctx.moveTo(i, 0); rctx.lineTo(i, size); rctx.stroke();
    rctx.beginPath(); rctx.moveTo(0, i); rctx.lineTo(size, i); rctx.stroke();
  }

  // Concentric detective evidence target arcs + tiny subtle AO pool centers
  ctx.strokeStyle = "rgba(255, 46, 91, 0.30)";
  ctx.lineWidth = 2.5;
  for (const [cx, cy, r] of [[160, 260, 75], [160, 260, 105], [360, 210, 65], [360, 340, 80]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  const normalMap = heightsToNormalTexture(heights, size, 1.05, 2, 2);
  blueprintTexBundle = { map, roughnessMap, normalMap };
  return blueprintTexBundle;
}

// ===== 4. CONTACT SHADOWS / SOFT AO DISCS =====
let sharedContactTex = null;

function getContactShadowTexture() {
  if (sharedContactTex) return sharedContactTex;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0.0, "rgba(0, 0, 0, 0.92)");
  grad.addColorStop(0.45, "rgba(0, 0, 0, 0.56)");
  grad.addColorStop(0.78, "rgba(0, 0, 0, 0.16)");
  grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  sharedContactTex = new THREE.CanvasTexture(c);
  sharedContactTex.needsUpdate = true;
  return sharedContactTex;
}

export function createContactShadowDisc(rx = 1.0, rz = 1.0, opacity = 0.55) {
  const geo = new THREE.PlaneGeometry(rx * 2, rz * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getContactShadowTexture(),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.012;
  mesh.renderOrder = 1;
  return mesh;
}

// ===== 5. FRESNEL RIM LIGHT SHELL (Additive single-pass ShaderMaterial) =====
export function createFresnelRimMesh(geometry, colorHex = 0x00e5ff, intensity = 0.72, power = 2.6, scale = 1.012) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    },
    vertexShader: `
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vViewNormal;
      varying vec3 vViewDir;
      void main() {
        float ndotv = max(dot(normalize(vViewNormal), normalize(vViewDir)), 0.0);
        float fres = pow(max(1.0 - ndotv, 0.0001), uPower);
        float a = fres * uIntensity;
        gl_FragColor = vec4(uColor * a, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.scale.setScalar(scale);
  mesh.renderOrder = 4;
  return mesh;
}

// ===== 6. VOLUMETRIC FOG / GOD RAY CONES =====
let sharedConeTex = null;

function getVolumetricConeTexture() {
  if (sharedConeTex) return sharedConeTex;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 0.90)");
  grad.addColorStop(0.28, "rgba(255, 255, 255, 0.42)");
  grad.addColorStop(0.80, "rgba(255, 255, 255, 0.08)");
  grad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);
  sharedConeTex = new THREE.CanvasTexture(c);
  sharedConeTex.needsUpdate = true;
  return sharedConeTex;
}

export function createVolumetricCone(topR, botR, height, colorHex = 0xfff1d0, opacity = 0.14) {
  const geo = new THREE.CylinderGeometry(topR, botR, height, 20, 1, true);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    alphaMap: getVolumetricConeTexture(),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 6;
  return mesh;
}

// ===== 7. STORY DECALS (Skid Marks, Scorch Cracks, Donut Scuffs, Boot Prints) =====
const decalTexCache = new Map();

function getDecalTexture(kind, seed = 42) {
  const key = `${kind}_${seed}`;
  if (decalTexCache.has(key)) return decalTexCache.get(key);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const rng = enrichMulberry32(seed);
  ctx.clearRect(0, 0, 256, 256);

  if (kind === "skid") {
    // Paired rubber tire braking skid streaks with feathered ends
    for (const cx of [74, 182]) {
      const grad = ctx.createLinearGradient(0, 12, 0, 244);
      grad.addColorStop(0.0, "rgba(8, 10, 14, 0)");
      grad.addColorStop(0.18, "rgba(8, 10, 14, 0.72)");
      grad.addColorStop(0.84, "rgba(8, 10, 14, 0.80)");
      grad.addColorStop(1.0, "rgba(8, 10, 14, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 16, 12, 32, 232);
      // Tread streaks
      ctx.fillStyle = "rgba(30, 41, 59, 0.35)";
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(cx - 12 + i * 4.5, 22, 1.5, 212);
      }
    }
  } else if (kind === "scorch") {
    // Impact soot burst + jagged crack spokes
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
    grad.addColorStop(0.0, "rgba(5, 7, 11, 0.92)");
    grad.addColorStop(0.45, "rgba(18, 12, 20, 0.56)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.86)";
    ctx.lineCap = "round";
    for (let i = 0; i < 11; i++) {
      let a = (i / 11) * Math.PI * 2 + (rng() - 0.5) * 0.25;
      let px = 128;
      let py = 128;
      ctx.lineWidth = 2.5 + rng() * 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let s = 0; s < 4; s++) {
        a += (rng() - 0.5) * 0.45;
        const step = 18 + rng() * 20;
        px += Math.cos(a) * step;
        py += Math.sin(a) * step;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (kind === "boot") {
    // Subtle dark rubber boot-scuff prints
    ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
    for (const [bx, by, rot] of [[96, 128, -0.18], [160, 140, 0.14]]) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, -14, 18, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 24, 14, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === "scorch_glow") {
    // Cyan/black electrical scorch mark under wire snap
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 118);
    grad.addColorStop(0.0, "rgba(0, 229, 255, 0.42)");
    grad.addColorStop(0.32, "rgba(6, 10, 18, 0.85)");
    grad.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(0, 229, 255, 0.65)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      let a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128 + Math.cos(a) * (48 + rng() * 52), 128 + Math.sin(a) * (48 + rng() * 52));
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  decalTexCache.set(key, tex);
  return tex;
}

export function createDecalPlane(kind, w = 2.4, h = 2.4, seed = 42, opacity = 0.88) {
  const geo = new THREE.PlaneGeometry(w, h);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getDecalTexture(kind, seed),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.016;
  mesh.renderOrder = 2;
  return mesh;
}

// ===== 8. DETERMINISTIC GPU PARTICLES (THREE.Points) =====
let sharedParticleTex = null;

function getParticleTexture() {
  if (sharedParticleTex) return sharedParticleTex;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
  grad.addColorStop(0.35, "rgba(255, 255, 255, 0.72)");
  grad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  sharedParticleTex = new THREE.CanvasTexture(c);
  sharedParticleTex.needsUpdate = true;
  return sharedParticleTex;
}

export function createDeterministicParticles({
  count = 80,
  seed = 901,
  mode = "dust",
  colorA = 0xfff1d0,
  colorB = 0x00e5ff,
  spread = 9.0,
  height = 7.0,
  size = 0.16,
  opacity = 0.75,
}) {
  const rng = enrichMulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cA = new THREE.Color(colorA);
  const cB = new THREE.Color(colorB);
  const meta = [];

  for (let i = 0; i < count; i++) {
    const mix = rng();
    colors[i * 3] = cA.r + (cB.r - cA.r) * mix;
    colors[i * 3 + 1] = cA.g + (cB.g - cA.g) * mix;
    colors[i * 3 + 2] = cA.b + (cB.b - cA.b) * mix;

    const theta = rng() * Math.PI * 2;
    const speed = mode === "sparks" ? (2.2 + rng() * 4.4) : (0.18 + rng() * 0.45);
    meta.push({
      ox: (rng() - 0.5) * spread,
      oy: rng() * height,
      oz: (rng() - 0.5) * spread,
      vx: Math.cos(theta) * speed,
      vy: mode === "sparks" ? (2.0 + rng() * 3.8) : (0.35 + rng() * 0.65),
      vz: Math.sin(theta) * speed,
      phase: rng() * Math.PI * 2,
      period: 2.2 + rng() * 2.2,
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size,
    map: getParticleTexture(),
    transparent: true,
    opacity,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 8;

  return {
    points,
    update(t) {
      if (mode === "sparks") {
        if (t <= 0 || t > 1.35) {
          points.visible = false;
          return;
        }
        points.visible = true;
        mat.opacity = opacity * Math.max(0, 1 - t / 1.35);
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          positions[i * 3] = m.vx * t;
          positions[i * 3 + 1] = Math.max(0.05, m.vy * t - 5.2 * t * t);
          positions[i * 3 + 2] = m.vz * t;
        }
      } else if (mode === "embers") {
        points.visible = true;
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          const cyc = ((t / m.period) + (m.phase / (Math.PI * 2))) % 1;
          positions[i * 3] = m.ox + Math.sin(t * 1.8 + m.phase) * 0.45;
          positions[i * 3 + 1] = cyc * height;
          positions[i * 3 + 2] = m.oz + Math.cos(t * 1.5 + m.phase) * 0.45;
        }
      } else {
        // Floating tungsten dust motes
        points.visible = true;
        for (let i = 0; i < count; i++) {
          const m = meta[i];
          positions[i * 3] = m.ox + Math.sin(t * 0.55 + m.phase) * 0.55;
          positions[i * 3 + 1] = 0.4 + ((m.oy + t * m.vy * 0.35) % height);
          positions[i * 3 + 2] = m.oz + Math.cos(t * 0.48 + m.phase) * 0.55;
        }
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// ===== 9. PARALLAX FOREGROUND FRAMING (Edge-only blurred silhouettes) =====
function makeForegroundCornerTex(side) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 256, 256);

  if (side === "topLeft") {
    // Blurred desk-lamp rim hood arc entering extreme top-left corner
    const g = ctx.createRadialGradient(18, 18, 30, 18, 18, 220);
    g.addColorStop(0.0, "rgba(4, 6, 10, 0.92)");
    g.addColorStop(0.58, "rgba(6, 9, 15, 0.55)");
    g.addColorStop(0.84, "rgba(6, 9, 15, 0.14)");
    g.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  } else {
    // Blurred coiled wire / foreground bokeh silhouette entering extreme bottom-right
    const g = ctx.createRadialGradient(232, 232, 24, 232, 232, 200);
    g.addColorStop(0.0, "rgba(4, 6, 10, 0.88)");
    g.addColorStop(0.55, "rgba(10, 14, 22, 0.42)");
    g.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createParallaxForegroundFrame() {
  const group = new THREE.Group();
  const topLeft = new THREE.Mesh(
    new THREE.PlaneGeometry(0.50, 0.50),
    new THREE.MeshBasicMaterial({
      map: makeForegroundCornerTex("topLeft"),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      depthTest: false,
    })
  );
  // Calibrated for fov=42°, 9:16 at z=-1.6 (halfW=0.345, halfH=0.614)
  topLeft.position.set(-0.29, 0.56, -1.6);
  topLeft.renderOrder = 25;

  const botRight = new THREE.Mesh(
    new THREE.PlaneGeometry(0.50, 0.50),
    new THREE.MeshBasicMaterial({
      map: makeForegroundCornerTex("botRight"),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      depthTest: false,
    })
  );
  botRight.position.set(0.29, -0.56, -1.6);
  botRight.renderOrder = 25;

  group.add(topLeft, botRight);
  group.frustumCulled = false;

  return {
    group,
    update(camera, tSmooth) {
      group.position.copy(camera.position);
      group.quaternion.copy(camera.quaternion);
      // Fast corner parallax drift strictly outside hero center/caption zones
      topLeft.position.x = -0.29 + Math.sin(tSmooth * 0.85) * 0.032;
      topLeft.position.y = 0.56 + Math.cos(tSmooth * 0.65) * 0.022;
      botRight.position.x = 0.29 - Math.sin(tSmooth * 0.95) * 0.034;
      botRight.position.y = -0.56 + Math.sin(tSmooth * 0.72) * 0.022;
    },
  };
}
