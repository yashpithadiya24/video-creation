/* Deterministic 3D Voxel / Minecraft-style Software Canvas Engine for HyperFrames */
(function (global) {
  "use strict";

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function makeTex(size, drawFn) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    drawFn(g, size);
    return c;
  }

  function buildTextures() {
    const T = {};
    const pxGrid = (seed, palette, overlayFn) =>
      makeTex(16, (g, s) => {
        const rng = mulberry32(seed);
        for (let y = 0; y < s; y++) {
          for (let x = 0; x < s; x++) {
            g.fillStyle = palette[Math.floor(rng() * palette.length)];
            g.fillRect(x, y, 1, 1);
          }
        }
        if (overlayFn) overlayFn(g, s, rng);
      });

    T.stone = pxGrid(101, ["#626B7A", "#6E7787", "#565F6D", "#788294"]);
    T.deepslate = pxGrid(102, ["#252E42", "#2D374F", "#1E2536", "#35415C"], (g, s) => {
      g.fillStyle = "rgba(10,14,24,0.35)";
      g.fillRect(0, 4, s, 1);
      g.fillRect(0, 11, s, 1);
    });
    T.dirt = pxGrid(103, ["#6D4C34", "#5B3E2A", "#7A563C", "#4E3523"]);
    T.snow_top = pxGrid(104, ["#EEF5FC", "#E1ECF8", "#F7FAFF", "#D5E4F4"]);
    T.snow_side = pxGrid(105, ["#6D4C34", "#5B3E2A", "#7A563C"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 4 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === h - 1 ? "#C9DCF0" : "#EDF5FD";
          g.fillRect(x, y, 1, 1);
        }
      }
    });
    T.grass_top = pxGrid(106, ["#4B8E4A", "#579D55", "#3F7E3E", "#62AA5F"]);
    T.grass_side = pxGrid(107, ["#6D4C34", "#5B3E2A", "#7A563C"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 3 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#5AA558" : "#448543";
          g.fillRect(x, y, 1, 1);
        }
      }
    });
    T.spruce_log = pxGrid(108, ["#4A3321", "#3D291A", "#573D28"], (g, s) => {
      g.fillStyle = "#2E1E12";
      g.fillRect(3, 0, 2, s);
      g.fillRect(10, 0, 2, s);
    });
    T.spruce_leaves = pxGrid(109, ["#224D3B", "#1B3E30", "#2B5E49", "#173528"], (g, s, rng) => {
      for (let i = 0; i < 18; i++) {
        g.fillStyle = "rgba(235,245,255,0.45)";
        g.fillRect(Math.floor(rng() * s), Math.floor(rng() * 5), 1, 1);
      }
    });
    T.wood = pxGrid(110, ["#9B7244", "#8C6338", "#AA7F4E"], (g, s) => {
      g.fillStyle = "#6B4925";
      g.fillRect(0, 7, s, 1);
      g.fillRect(0, 15, s, 1);
    });
    T.ice = pxGrid(111, ["#6FAEB0", "#7EC0C2", "#629FA3", "#8BCECF"], (g, s) => {
      g.fillStyle = "rgba(255,255,255,0.55)";
      for (let i = 0; i < 6; i++) g.fillRect(2 + i, 5 - Math.floor(i * 0.5), 1, 1);
      for (let i = 0; i < 5; i++) g.fillRect(8 + i, 12 - Math.floor(i * 0.5), 1, 1);
      g.fillStyle = "rgba(255,255,255,0.28)";
      g.fillRect(0, 0, s, 1);
      g.fillRect(0, 0, 1, s);
    });
    T.brittle = pxGrid(112, ["#5EA8A4", "#72BDB8", "#519793", "#84CDC8"], (g, s) => {
      g.fillStyle = "rgba(255,255,255,0.60)";
      for (let i = 0; i < 5; i++) g.fillRect(3 + i, 4 - Math.floor(i * 0.4), 1, 1);
      g.fillStyle = "rgba(220,255,255,0.25)";
      g.fillRect(0, 0, s, 1);
      g.fillRect(0, 0, 1, s);
    });
    T.blue_ice = pxGrid(113, ["#274E96", "#315EB0", "#1F3F7A", "#3D70C7"], (g, s) => {
      g.fillStyle = "rgba(165,210,255,0.55)";
      for (let i = 0; i < 7; i++) g.fillRect(2 + i, 6 - Math.floor(i * 0.5), 1, 1);
      g.fillStyle = "rgba(195,230,255,0.35)";
      g.fillRect(0, 0, s, 1);
      g.fillRect(0, 0, 1, s);
    });
    T.water = pxGrid(114, ["#1F8E9B", "#26A4B2", "#1A7D8A", "#33BAC7"], (g, s) => {
      g.fillStyle = "rgba(215,250,255,0.6)";
      g.fillRect(2, 3, 5, 1);
      g.fillRect(9, 8, 5, 1);
      g.fillRect(4, 13, 6, 1);
    });
    T.glowstone = pxGrid(115, ["#D49A35", "#F0BE59", "#B87E24", "#FFE08A"]);
    T.crack1 = makeTex(16, (g) => {
      g.strokeStyle = "#16202E";
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(7, 2);
      g.lineTo(9, 6);
      g.lineTo(6, 10);
      g.moveTo(9, 6);
      g.lineTo(12, 8);
      g.stroke();
    });
    T.crack2 = makeTex(16, (g) => {
      g.strokeStyle = "#141D29";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(3, 2);
      g.lineTo(8, 7);
      g.lineTo(5, 13);
      g.moveTo(8, 7);
      g.lineTo(14, 5);
      g.moveTo(8, 7);
      g.lineTo(12, 14);
      g.stroke();
    });
    T.crack3 = makeTex(16, (g) => {
      g.strokeStyle = "#0F1620";
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(1, 3);
      g.lineTo(8, 8);
      g.lineTo(2, 14);
      g.moveTo(14, 2);
      g.lineTo(8, 8);
      g.lineTo(15, 13);
      g.moveTo(8, 1);
      g.lineTo(8, 15);
      g.stroke();
    });
    return T;
  }

  let TEXTURES = null;
  function getTextures() {
    if (!TEXTURES) TEXTURES = buildTextures();
    return TEXTURES;
  }

  // Transform world point (wx, wy, wz) into camera space & screen space
  // World coords: +X right, +Y up, +Z forward (into screen)
  function transformPoint(wx, wy, wz, cam) {
    const dx = wx - cam.x;
    const dy = wy - cam.y;
    const dz = wz - cam.z;

    const cy = Math.cos(cam.yaw || 0);
    const sy = Math.sin(cam.yaw || 0);
    const x1 = dx * cy - dz * sy;
    const z1 = dx * sy + dz * cy;

    const cp = Math.cos(cam.pitch || 0);
    const sp = Math.sin(cam.pitch || 0);
    const y2 = dy * cp - z1 * sp;
    const z2 = dy * sp + z1 * cp;

    const fov = cam.fov || 1050;
    const cx = cam.cx != null ? cam.cx : 540;
    const cyScr = cam.cy != null ? cam.cy : 860;

    if (z2 <= 0.15) {
      return { x: cx, y: cyScr, z: z2, scale: 0, visible: false };
    }
    const s = fov / z2;
    let sx = cx + x1 * s;
    let syScr = cyScr - y2 * s;

    if (cam.roll) {
      const cr = Math.cos(cam.roll);
      const sr = Math.sin(cam.roll);
      const rx = sx - cx;
      const ry = syScr - cyScr;
      sx = cx + rx * cr - ry * sr;
      syScr = cyScr + rx * sr + ry * cr;
    }

    return { x: sx, y: syScr, z: z2, scale: s, visible: true };
  }

  function drawTriTex(ctx, img, p0, p1, p2, u0, v0, u1, v1, u2, v2) {
    // Slightly expand triangle vertices from centroid to eliminate diagonal seam
    const gx = (p0.x + p1.x + p2.x) / 3;
    const gy = (p0.y + p1.y + p2.y) / 3;
    const exp = (p) => {
      const vx = p.x - gx;
      const vy = p.y - gy;
      const len = Math.hypot(vx, vy) || 1;
      return { x: p.x + (vx / len) * 0.75, y: p.y + (vy / len) * 0.75 };
    };
    const e0 = exp(p0);
    const e1 = exp(p1);
    const e2 = exp(p2);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(e0.x, e0.y);
    ctx.lineTo(e1.x, e1.y);
    ctx.lineTo(e2.x, e2.y);
    ctx.closePath();
    ctx.clip();

    const denom = u0 * (v1 - v2) - v0 * (u1 - u2) + (u1 * v2 - u2 * v1);
    if (Math.abs(denom) < 1e-6) {
      ctx.restore();
      return;
    }
    const a = (p0.x * (v1 - v2) - v0 * (p1.x - p2.x) + (p1.x * v2 - p2.x * v1)) / denom;
    const c = (u0 * (p1.x - p2.x) - p0.x * (u1 - u2) + (u1 * p2.x - u2 * p1.x)) / denom;
    const e = (u0 * (v1 * p2.x - v2 * p1.x) - v0 * (u1 * p2.x - u2 * p1.x) + p0.x * (u1 * v2 - u2 * v1)) / denom;

    const b = (p0.y * (v1 - v2) - v0 * (p1.y - p2.y) + (p1.y * v2 - p2.y * v1)) / denom;
    const d = (u0 * (p1.y - p2.y) - p0.y * (u1 - u2) + (u1 * p2.y - u2 * p1.y)) / denom;
    const f = (u0 * (v1 * p2.y - v2 * p1.y) - v0 * (u1 * p2.y - u2 * p1.y) + p0.y * (u1 * v2 - u2 * v1)) / denom;

    ctx.setTransform(a, b, c, d, e, f);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  function drawTexturedQuad(ctx, img, pts, shadeAlpha, tintColor, crackImg, outlineAlpha) {
    const [p0, p1, p2, p3] = pts;
    const w = img.width;
    const h = img.height;
    drawTriTex(ctx, img, p0, p1, p2, 0, 0, w, 0, w, h);
    drawTriTex(ctx, img, p0, p2, p3, 0, 0, w, h, 0, h);

    if (crackImg) {
      drawTriTex(ctx, crackImg, p0, p1, p2, 0, 0, crackImg.width, 0, crackImg.width, crackImg.height);
      drawTriTex(ctx, crackImg, p0, p2, p3, 0, 0, crackImg.width, crackImg.height, 0, crackImg.height);
    }

    if (shadeAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = tintColor || `rgba(10, 15, 28, ${shadeAlpha.toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }

    if (outlineAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.strokeStyle = `rgba(18, 24, 38, ${outlineAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Face definitions around block center (bx, by, bz) with size (sx, sy, sz)
  const FACES = [
    { name: "top",    nx: 0,  ny: 1,  nz: 0,  shade: 0.0,  corners: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
    { name: "bottom", nx: 0,  ny: -1, nz: 0,  shade: 0.48, corners: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] },
    { name: "front",  nx: 0,  ny: 0,  nz: -1, shade: 0.16, corners: [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5]] },
    { name: "back",   nx: 0,  ny: 0,  nz: 1,  shade: 0.24, corners: [[0.5, 0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5]] },
    { name: "left",   nx: -1, ny: 0,  nz: 0,  shade: 0.30, corners: [[-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5]] },
    { name: "right",  nx: 1,  ny: 0,  nz: 0,  shade: 0.22, corners: [[0.5, 0.5, -0.5], [0.5, 0.5, 0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5]] },
  ];

  function resolveFaceTex(T, kind, faceName) {
    if (kind === "snow") return faceName === "top" ? T.snow_top : faceName === "bottom" ? T.dirt : T.snow_side;
    if (kind === "grass") return faceName === "top" ? T.grass_top : faceName === "bottom" ? T.dirt : T.grass_side;
    if (kind === "spruce_log") return T.spruce_log;
    if (kind === "spruce_leaves") return T.spruce_leaves;
    if (kind === "deepslate") return T.deepslate;
    if (kind === "stone") return T.stone;
    if (kind === "wood") return T.wood;
    if (kind === "ice") return T.ice;
    if (kind === "brittle") return T.brittle;
    if (kind === "blue_ice") return T.blue_ice;
    if (kind === "water") return T.water;
    if (kind === "glowstone") return T.glowstone;
    return T.stone;
  }

  function renderBlocks(ctx, cam, blocks, fogColor, fogStart, fogEnd) {
    const T = getTextures();
    const faceQueue = [];

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.alpha === 0) continue;
      const sx = b.sx != null ? b.sx : 1;
      const sy = b.sy != null ? b.sy : 1;
      const sz = b.sz != null ? b.sz : 1;
      const rotY = b.rotY || 0;
      const rotZ = b.rotZ || 0;
      const cy = Math.cos(rotY);
      const syR = Math.sin(rotY);
      const cz = Math.cos(rotZ);
      const szR = Math.sin(rotZ);

      for (let f = 0; f < FACES.length; f++) {
        const fc = FACES[f];
        // Transform face center to world for culling
        let nx = fc.nx, ny = fc.ny, nz = fc.nz;
        if (rotZ) {
          const tnx = nx * cz - ny * szR;
          const tny = nx * szR + ny * cz;
          nx = tnx; ny = tny;
        }
        if (rotY) {
          const tnx = nx * cy + nz * syR;
          const tnz = -nx * syR + nz * cy;
          nx = tnx; nz = tnz;
        }
        const fcx = b.x + nx * sx * 0.5;
        const fcy = b.y + ny * sy * 0.5;
        const fcz = b.z + nz * sz * 0.5;
        const toCamX = cam.x - fcx;
        const toCamY = cam.y - fcy;
        const toCamZ = cam.z - fcz;
        // Backface cull
        if (nx * toCamX + ny * toCamY + nz * toCamZ <= 0) continue;

        const pts = [];
        let allVis = true;
        let zSum = 0;
        for (let k = 0; k < 4; k++) {
          let lx = fc.corners[k][0] * sx;
          let ly = fc.corners[k][1] * sy;
          let lz = fc.corners[k][2] * sz;
          if (rotZ) {
            const rx = lx * cz - ly * szR;
            const ry = lx * szR + ly * cz;
            lx = rx; ly = ry;
          }
          if (rotY) {
            const rx = lx * cy + lz * syR;
            const rz = -lx * syR + lz * cy;
            lx = rx; lz = rz;
          }
          const p = transformPoint(b.x + lx, b.y + ly, b.z + lz, cam);
          if (!p.visible) {
            allVis = false;
            break;
          }
          pts.push(p);
          zSum += p.z;
        }
        if (!allVis) continue;

        // Rough screen bounds cull
        const minX = Math.min(pts[0].x, pts[1].x, pts[2].x, pts[3].x);
        const maxX = Math.max(pts[0].x, pts[1].x, pts[2].x, pts[3].x);
        const minY = Math.min(pts[0].y, pts[1].y, pts[2].y, pts[3].y);
        const maxY = Math.max(pts[0].y, pts[1].y, pts[2].y, pts[3].y);
        if (maxX < -60 || minX > 1140 || maxY < -60 || minY > 1980) continue;

        const avgZ = zSum * 0.25;
        const dist = Math.hypot(toCamX, toCamY, toCamZ);
        faceQueue.push({
          dist,
          avgZ,
          pts,
          tex: resolveFaceTex(T, b.type, fc.name),
          shade: fc.shade,
          crackTex: b.crack ? T["crack" + b.crack] : null,
          alpha: b.alpha != null ? b.alpha : 1,
          glow: b.type === "glowstone" || b.type === "water",
          highlight: b.highlight || false,
        });
      }
    }

    // Painter's sort: farthest first
    faceQueue.sort((a, b) => b.dist - a.dist);

    for (let i = 0; i < faceQueue.length; i++) {
      const q = faceQueue[i];
      let fogA = 0;
      if (fogColor && fogEnd > fogStart) {
        fogA = clamp((q.avgZ - fogStart) / (fogEnd - fogStart), 0, 0.78);
      }
      ctx.save();
      if (q.alpha < 1) ctx.globalAlpha = q.alpha;
      const shadeA = q.glow ? q.shade * 0.35 : q.shade;
      drawTexturedQuad(ctx, q.tex, q.pts, shadeA, null, q.crackTex, q.highlight ? 0.55 : 0.28);
      if (fogA > 0.02 && fogColor) {
        ctx.beginPath();
        ctx.moveTo(q.pts[0].x, q.pts[0].y);
        ctx.lineTo(q.pts[1].x, q.pts[1].y);
        ctx.lineTo(q.pts[2].x, q.pts[2].y);
        ctx.lineTo(q.pts[3].x, q.pts[3].y);
        ctx.closePath();
        ctx.fillStyle = fogColor;
        ctx.globalAlpha = fogA * (q.alpha < 1 ? q.alpha : 1);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawSky(ctx, theme, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, 1920);
    if (theme === "day_taiga") {
      grad.addColorStop(0, "#4B86C9");
      grad.addColorStop(0.46, "#8EC0EB");
      grad.addColorStop(0.75, "#243B6B");
      grad.addColorStop(1, "#0F1526");
    } else if (theme === "sunset_cliff") {
      grad.addColorStop(0, "#2C4278");
      grad.addColorStop(0.32, "#7C6AA6");
      grad.addColorStop(0.55, "#E89354");
      grad.addColorStop(0.72, "#24355E");
      grad.addColorStop(1, "#101624");
    } else if (theme === "canyon_sun") {
      grad.addColorStop(0, "#3D73B5");
      grad.addColorStop(0.36, "#8BB8E8");
      grad.addColorStop(0.54, "#E9B568");
      grad.addColorStop(0.72, "#1D2A4D");
      grad.addColorStop(1, "#0B101D");
    } else if (theme === "storm_twilight") {
      grad.addColorStop(0, "#191536");
      grad.addColorStop(0.45, "#2F2458");
      grad.addColorStop(0.78, "#161B2E");
      grad.addColorStop(1, "#0B0E18");
    } else {
      // cavern / deep ice cave
      grad.addColorStop(0, "#121A33");
      grad.addColorStop(0.45, "#1E305C");
      grad.addColorStop(0.75, "#141D36");
      grad.addColorStop(1, "#090D18");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Sun / moon / distant glow
    if (theme === "day_taiga" || theme === "canyon_sun" || theme === "sunset_cliff") {
      const sunX = theme === "sunset_cliff" ? 760 : 540 + Math.sin(t * 0.2) * 30;
      const sunY = theme === "sunset_cliff" ? 560 : 420;
      const sg = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 360);
      sg.addColorStop(0, theme === "sunset_cliff" ? "rgba(255,215,130,0.9)" : "rgba(255,248,205,0.85)");
      sg.addColorStop(0.45, theme === "sunset_cliff" ? "rgba(232,125,75,0.35)" : "rgba(232,185,100,0.28)");
      sg.addColorStop(1, "rgba(232,185,100,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, 1080, 1100);

      // Blocky clouds drifting horizontally
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 340 + t * (28 + i * 7)) % 1400) - 180;
        const cy = 190 + (i % 2) * 95;
        ctx.fillRect(cx, cy, 180, 34);
        ctx.fillRect(cx + 35, cy - 22, 105, 22);
      }
    }

    // Distant blocky mountain silhouettes
    if (theme !== "cavern") {
      ctx.fillStyle = theme === "storm_twilight" ? "rgba(20, 16, 44, 0.72)" : "rgba(28, 44, 84, 0.62)";
      const off = Math.sin(t * 0.15) * 20;
      ctx.beginPath();
      ctx.moveTo(0, 760);
      ctx.lineTo(140 + off, 540);
      ctx.lineTo(310 + off, 690);
      ctx.lineTo(540 + off, 490);
      ctx.lineTo(760 + off, 670);
      ctx.lineTo(950 + off, 520);
      ctx.lineTo(1080, 660);
      ctx.lineTo(1080, 1150);
      ctx.lineTo(0, 1150);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawTorchLight(ctx, cam, wx, wy, wz, t, color) {
    const p = transformPoint(wx, wy, wz, cam);
    if (!p.visible) return;
    const flicker = 1 + Math.sin(t * 17 + wx * 3) * 0.08 + Math.cos(t * 23 + wz) * 0.05;
    const r = p.scale * 2.2 * flicker;
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, r);
    g.addColorStop(0, color || "rgba(255, 225, 130, 0.88)");
    g.addColorStop(0.32, "rgba(240, 145, 70, 0.35)");
    g.addColorStop(1, "rgba(240, 145, 70, 0)");
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawParticles(ctx, cam, t, kind, count, seed) {
    const rng = mulberry32(seed || 777);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const bx = (rng() - 0.5) * 11;
      const by0 = (rng() - 0.5) * 8 + 1;
      const bz = rng() * 11 - 1;
      const spd = 0.7 + rng() * 1.1;
      const phase = rng() * 10;
      let wy = by0;
      let wx = bx;
      if (kind === "snow") {
        wy = ((by0 - t * spd + 100) % 8) - 2.5;
        wx = bx + Math.sin(t * 1.8 + phase) * 0.35;
      } else if (kind === "ember") {
        wy = ((by0 + t * spd + 100) % 7) - 2.0;
        wx = bx + Math.cos(t * 2.5 + phase) * 0.25;
      } else {
        wy = by0 + Math.sin(t * 1.5 + phase) * 0.25;
      }
      const p = transformPoint(wx, wy, bz, cam);
      if (!p.visible || p.x < -20 || p.x > 1100 || p.y < -20 || p.y > 1940) continue;
      const size = clamp(p.scale * 0.045, 3, 14);
      ctx.fillStyle =
        kind === "ember"
          ? "rgba(255, 195, 95, 0.72)"
          : kind === "snow"
          ? "rgba(245, 250, 255, 0.78)"
          : "rgba(155, 230, 240, 0.52)";
      ctx.fillRect(p.x - size * 0.5, p.y - size * 0.5, size, size);
    }
    ctx.restore();
  }

  function drawChasmVignette(ctx) {
    // Deep shadow vignette at lower band (y=1050..1920) so white captions pop effortlessly
    const g = ctx.createLinearGradient(0, 960, 0, 1450);
    g.addColorStop(0, "rgba(10, 14, 24, 0)");
    g.addColorStop(0.45, "rgba(10, 14, 24, 0.58)");
    g.addColorStop(1, "rgba(9, 12, 20, 0.88)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 960, 1080, 960);
  }

  function placeOverlayChar(el, wx, wy, wz, cam, baseScale, extraX, extraY, rotDeg) {
    if (!el) return;
    const p = transformPoint(wx, wy, wz, cam);
    if (!p.visible) {
      el.style.opacity = "0";
      return;
    }
    const sc = (p.scale / 210) * (baseScale || 1);
    const w = el.offsetWidth || 260;
    const h = el.offsetHeight || 320;
    const px = p.x - w * 0.5 + (extraX || 0);
    const py = p.y - h * 0.92 + (extraY || 0);
    el.style.transformOrigin = "50% 92%";
    el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${(rotDeg || 0).toFixed(2)}deg)`;
  }

  global.MC3D = {
    clamp,
    lerp,
    transformPoint,
    renderBlocks,
    drawSky,
    drawTorchLight,
    drawParticles,
    drawChasmVignette,
    placeOverlayChar,
  };
})(window);

