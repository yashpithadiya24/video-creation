/* Deterministic 3D Minecraft Voxel & Sift Dimension Engine for HyperFrames */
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

    // Overworld
    T.dirt = pxGrid(201, ["#6D4C34", "#5B3E2A", "#7A563C", "#4E3523"]);
    T.grass_top = pxGrid(202, ["#4EA145", "#5DB353", "#418E39", "#6BC25F"]);
    T.grass_side = pxGrid(203, ["#6D4C34", "#5B3E2A", "#7A563C"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 3 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#63B858" : "#448B3C";
          g.fillRect(x, y, 1, 1);
        }
      }
    });
    T.oak_log = pxGrid(204, ["#5C4128", "#4B341F", "#6B4C30"], (g, s) => {
      g.fillStyle = "#362313";
      g.fillRect(3, 0, 2, s);
      g.fillRect(10, 0, 2, s);
    });
    T.oak_leaves = pxGrid(205, ["#2C6B29", "#235820", "#388034", "#1C481A"]);

    // Nether
    T.netherrack = pxGrid(210, ["#6A2226", "#581B1E", "#7B2B30", "#4A1518"]);
    T.lava = pxGrid(211, ["#E85A1B", "#FF8C24", "#D93D14", "#FFB833"], (g, s) => {
      g.fillStyle = "#FFE780";
      g.fillRect(2, 4, 4, 2);
      g.fillRect(9, 10, 5, 2);
    });
    T.nether_brick = pxGrid(212, ["#3B1D24", "#2E151B", "#49252D"], (g, s) => {
      g.fillStyle = "#1E0D11";
      g.fillRect(0, 7, s, 1);
      g.fillRect(0, 15, s, 1);
      g.fillRect(7, 0, 1, 7);
      g.fillRect(14, 8, 1, 7);
    });
    T.glowstone = pxGrid(213, ["#D49A35", "#F0BE59", "#B87E24", "#FFE08A"]);

    // End
    T.end_stone = pxGrid(220, ["#D8D6A2", "#CAC78F", "#E3E0B2", "#BDB980"]);
    T.obsidian = pxGrid(221, ["#171226", "#231B3B", "#100C1C", "#2F244F"], (g) => {
      g.fillStyle = "#5B3B96";
      g.fillRect(3, 3, 2, 2);
      g.fillRect(10, 9, 2, 2);
    });

    // The Sift: bright neon/pastel pink grass + stark white trees
    T.sift_soil = pxGrid(230, ["#52375E", "#422C4D", "#61426E", "#382442"]);
    T.pink_grass_top = pxGrid(231, ["#FF6BB5", "#FF52A8", "#FF85C4", "#EC4096"], (g, s, rng) => {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = "#FFB3DC";
        g.fillRect(Math.floor(rng() * s), Math.floor(rng() * s), 1, 1);
      }
    });
    T.pink_grass_side = pxGrid(232, ["#52375E", "#422C4D", "#61426E"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 4 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#FF8AC7" : "#F04B9D";
          g.fillRect(x, y, 1, 1);
        }
      }
    });
    T.white_log = pxGrid(233, ["#F2EFE9", "#E6E2DA", "#FAF8F5", "#D7D2C8"], (g, s) => {
      g.fillStyle = "#B9C3CC";
      g.fillRect(3, 2, 2, 5);
      g.fillRect(11, 8, 2, 6);
    });
    T.white_leaves = pxGrid(234, ["#E0FAF8", "#C4F2EE", "#F4FFFE", "#A7E6E0"], (g, s, rng) => {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = "#7FFFD4";
        g.fillRect(Math.floor(rng() * s), Math.floor(rng() * s), 1, 1);
      }
    });

    // Meadow & Souls
    T.meadow_top = pxGrid(240, ["#3AD99B", "#2EC287", "#52E8AE", "#26AD77"], (g, s, rng) => {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = "#9BFFDF";
        g.fillRect(Math.floor(rng() * s), Math.floor(rng() * s), 1, 1);
      }
    });
    T.meadow_side = pxGrid(241, ["#3C2E47", "#30243A", "#4A3957"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 3 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#5AE8B0" : "#27A876";
          g.fillRect(x, y, 1, 1);
        }
      }
    });

    // Carapace desert & bones
    T.carapace_sand = pxGrid(250, ["#B5946B", "#A2825B", "#C4A37A", "#8F704B"]);
    T.bone = pxGrid(251, ["#EAE4D3", "#DCD5C2", "#F5F0E4", "#C7BFA9"], (g, s) => {
      g.fillStyle = "#9E957F";
      g.fillRect(0, 0, s, 1);
      g.fillRect(0, 15, s, 1);
    });

    // Ancient City & Crystal Portal
    T.deepslate = pxGrid(260, ["#222838", "#2B3246", "#1A1F2C", "#333C52"], (g, s) => {
      g.fillStyle = "rgba(8,12,20,0.4)";
      g.fillRect(0, 4, s, 1);
      g.fillRect(0, 11, s, 1);
    });
    T.reinforced = pxGrid(261, ["#263242", "#1B2431", "#334357"], (g, s) => {
      g.fillStyle = "#62C2B9";
      g.fillRect(2, 2, 12, 2);
      g.fillRect(2, 12, 12, 2);
      g.fillStyle = "#101720";
      g.fillRect(4, 5, 8, 6);
    });
    T.crystal_pale = pxGrid(262, ["#D8FCFA", "#8CF5EA", "#FFFFFF", "#4ADBC8"], (g, s) => {
      g.fillStyle = "#FFFFFF";
      g.fillRect(2, 2, 4, 4);
      g.fillRect(10, 9, 3, 3);
    });
    T.rift_glow = pxGrid(263, ["#14D8C4", "#38F6FF", "#0E9FA3", "#7FFFD4"]);
    T.amber_rift = pxGrid(264, ["#E04F26", "#FF7B42", "#B8251E", "#FFB057"]);

    return T;
  }

  let TEXTURES = null;
  function getTextures() {
    if (!TEXTURES) TEXTURES = buildTextures();
    return TEXTURES;
  }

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

  function drawTexturedQuad(ctx, img, pts, shadeAlpha, tintColor, outlineAlpha) {
    const [p0, p1, p2, p3] = pts;
    const w = img.width;
    const h = img.height;
    drawTriTex(ctx, img, p0, p1, p2, 0, 0, w, 0, w, h);
    drawTriTex(ctx, img, p0, p2, p3, 0, 0, w, h, 0, h);

    if (shadeAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = tintColor || `rgba(10, 14, 26, ${shadeAlpha.toFixed(3)})`;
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
      ctx.strokeStyle = `rgba(15, 20, 32, ${outlineAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  const FACES = [
    { name: "top",    nx: 0,  ny: 1,  nz: 0,  shade: 0.0,  corners: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
    { name: "bottom", nx: 0,  ny: -1, nz: 0,  shade: 0.48, corners: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] },
    { name: "front",  nx: 0,  ny: 0,  nz: -1, shade: 0.16, corners: [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5]] },
    { name: "back",   nx: 0,  ny: 0,  nz: 1,  shade: 0.24, corners: [[0.5, 0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5]] },
    { name: "left",   nx: -1, ny: 0,  nz: 0,  shade: 0.30, corners: [[-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5]] },
    { name: "right",  nx: 1,  ny: 0,  nz: 0,  shade: 0.22, corners: [[0.5, 0.5, -0.5], [0.5, 0.5, 0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5]] },
  ];

  function resolveFaceTex(T, kind, faceName) {
    if (kind === "grass") return faceName === "top" ? T.grass_top : faceName === "bottom" ? T.dirt : T.grass_side;
    if (kind === "oak_log") return T.oak_log;
    if (kind === "oak_leaves") return T.oak_leaves;
    if (kind === "netherrack") return T.netherrack;
    if (kind === "lava") return T.lava;
    if (kind === "nether_brick") return T.nether_brick;
    if (kind === "glowstone") return T.glowstone;
    if (kind === "end_stone") return T.end_stone;
    if (kind === "obsidian") return T.obsidian;
    if (kind === "pink_grass") return faceName === "top" ? T.pink_grass_top : faceName === "bottom" ? T.sift_soil : T.pink_grass_side;
    if (kind === "white_log") return T.white_log;
    if (kind === "white_leaves") return T.white_leaves;
    if (kind === "meadow_grass") return faceName === "top" ? T.meadow_top : faceName === "bottom" ? T.sift_soil : T.meadow_side;
    if (kind === "carapace_sand") return T.carapace_sand;
    if (kind === "bone") return T.bone;
    if (kind === "deepslate") return T.deepslate;
    if (kind === "reinforced") return T.reinforced;
    if (kind === "crystal_pale") return T.crystal_pale;
    if (kind === "rift_glow") return T.rift_glow;
    if (kind === "amber_rift") return T.amber_rift;
    return T.deepslate;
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

        const minX = Math.min(pts[0].x, pts[1].x, pts[2].x, pts[3].x);
        const maxX = Math.max(pts[0].x, pts[1].x, pts[2].x, pts[3].x);
        const minY = Math.min(pts[0].y, pts[1].y, pts[2].y, pts[3].y);
        const maxY = Math.max(pts[0].y, pts[1].y, pts[2].y, pts[3].y);
        if (maxX < -80 || minX > 1160 || maxY < -80 || minY > 2000) continue;

        const avgZ = zSum * 0.25;
        const dist = Math.hypot(toCamX, toCamY, toCamZ);
        const isEmissive =
          b.type === "lava" ||
          b.type === "glowstone" ||
          b.type === "rift_glow" ||
          b.type === "amber_rift" ||
          b.type === "crystal_pale";
        faceQueue.push({
          dist,
          avgZ,
          pts,
          tex: resolveFaceTex(T, b.type, fc.name),
          shade: fc.shade,
          alpha: b.alpha != null ? b.alpha : 1,
          glow: isEmissive,
          highlight: b.highlight || false,
        });
      }
    }

    faceQueue.sort((a, b) => b.dist - a.dist);

    for (let i = 0; i < faceQueue.length; i++) {
      const q = faceQueue[i];
      let fogA = 0;
      if (fogColor && fogEnd > fogStart) {
        fogA = clamp((q.avgZ - fogStart) / (fogEnd - fogStart), 0, 0.78);
      }
      ctx.save();
      if (q.alpha < 1) ctx.globalAlpha = q.alpha;
      const shadeA = q.glow ? q.shade * 0.28 : q.shade;
      drawTexturedQuad(ctx, q.tex, q.pts, shadeA, null, q.highlight ? 0.50 : 0.25);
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

  function drawSky(ctx, theme, t, rect) {
    const rx = rect ? rect.x : 0;
    const ry = rect ? rect.y : 0;
    const rw = rect ? rect.w : 1080;
    const rh = rect ? rect.h : 1920;

    const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
    if (theme === "overworld") {
      grad.addColorStop(0, "#3C8CE7");
      grad.addColorStop(0.55, "#7CC3F7");
      grad.addColorStop(1, "#2A598A");
    } else if (theme === "nether") {
      grad.addColorStop(0, "#2B0B0D");
      grad.addColorStop(0.55, "#5E1914");
      grad.addColorStop(1, "#B83B14");
    } else if (theme === "end_void") {
      grad.addColorStop(0, "#090612");
      grad.addColorStop(0.55, "#1E1438");
      grad.addColorStop(1, "#120B24");
    } else if (theme === "sift_day") {
      grad.addColorStop(0, "#087F8C");
      grad.addColorStop(0.45, "#14D8C4");
      grad.addColorStop(0.76, "#2C9C9E");
      grad.addColorStop(1, "#2A1B3D");
    } else if (theme === "sift_dark_amber") {
      grad.addColorStop(0, "#1E0B0D");
      grad.addColorStop(0.45, "#5E1E16");
      grad.addColorStop(0.78, "#94351C");
      grad.addColorStop(1, "#16090B");
    } else if (theme === "meadow_soul") {
      grad.addColorStop(0, "#0B3A54");
      grad.addColorStop(0.48, "#168E8C");
      grad.addColorStop(1, "#13293D");
    } else if (theme === "carapace_desert") {
      grad.addColorStop(0, "#2E2119");
      grad.addColorStop(0.48, "#6E4F36");
      grad.addColorStop(1, "#2B1E14");
    } else {
      // deep_dark
      grad.addColorStop(0, "#060912");
      grad.addColorStop(0.5, "#0D1A2B");
      grad.addColorStop(1, "#070C14");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(rx, ry, rw, rh);

    if (theme === "sift_day" || theme === "overworld") {
      const sunX = rx + rw * 0.5 + Math.sin(t * 0.25) * 40;
      const sunY = ry + rh * 0.28;
      const sg = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, rw * 0.42);
      sg.addColorStop(0, theme === "sift_day" ? "rgba(180,255,248,0.88)" : "rgba(255,250,210,0.85)");
      sg.addColorStop(0.45, theme === "sift_day" ? "rgba(56,246,255,0.28)" : "rgba(255,220,140,0.25)");
      sg.addColorStop(1, "rgba(56,246,255,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(rx, ry, rw, rh);

      // Blocky sky clouds
      ctx.fillStyle = theme === "sift_day" ? "rgba(220,255,252,0.55)" : "rgba(255,255,255,0.72)";
      for (let i = 0; i < 4; i++) {
        const cx = rx + (((i * 330 + t * (34 + i * 8)) % (rw + 320)) - 160);
        const cy = ry + rh * (0.12 + (i % 2) * 0.08);
        ctx.fillRect(cx, cy, 170, 32);
        ctx.fillRect(cx + 34, cy - 20, 102, 20);
      }
    }

    if (theme === "sift_day" || theme === "meadow_soul") {
      // Surreal pale distant crystalline peaks
      ctx.fillStyle = theme === "sift_day" ? "rgba(42, 34, 72, 0.42)" : "rgba(14, 38, 56, 0.55)";
      const off = Math.sin(t * 0.2) * 18;
      const base = ry + rh * 0.62;
      ctx.beginPath();
      ctx.moveTo(rx, base);
      ctx.lineTo(rx + 180 + off, base - 220);
      ctx.lineTo(rx + 360 + off, base - 90);
      ctx.lineTo(rx + 560 + off, base - 260);
      ctx.lineTo(rx + 790 + off, base - 110);
      ctx.lineTo(rx + 960 + off, base - 230);
      ctx.lineTo(rx + rw, base - 120);
      ctx.lineTo(rx + rw, ry + rh);
      ctx.lineTo(rx, ry + rh);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawParticles(ctx, cam, t, kind, count, seed) {
    const rng = mulberry32(seed || 909);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const bx = (rng() - 0.5) * 11;
      const by0 = (rng() - 0.5) * 7 + 1.2;
      const bz = rng() * 11 - 0.5;
      const spd = 0.65 + rng() * 1.1;
      const phase = rng() * 10;
      let wy = by0;
      let wx = bx;
      if (kind === "souls") {
        wy = ((by0 + t * spd + 100) % 7) - 1.5;
        wx = bx + Math.sin(t * 1.7 + phase) * 0.35;
      } else if (kind === "ember" || kind === "sparks") {
        wy = ((by0 + t * (spd * 1.3) + 100) % 6.5) - 1.5;
        wx = bx + Math.cos(t * 2.4 + phase) * 0.30;
      } else if (kind === "dust") {
        wx = ((bx + t * (spd * 1.4) + 100) % 10) - 5;
        wy = by0 + Math.sin(t * 1.2 + phase) * 0.15;
      } else {
        wy = by0 + Math.sin(t * 1.5 + phase) * 0.25;
      }
      const p = transformPoint(wx, wy, bz, cam);
      if (!p.visible || p.x < -20 || p.x > 1100 || p.y < -20 || p.y > 1940) continue;
      const size = clamp(p.scale * (kind === "souls" ? 0.075 : 0.045), 4, 18);
      if (kind === "souls") {
        ctx.fillStyle = "rgba(127, 255, 212, 0.26)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 1.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#E4FFFA";
        ctx.fillRect(p.x - size * 0.35, p.y - size * 0.35, size * 0.7, size * 0.7);
      } else if (kind === "ember") {
        ctx.fillStyle = "rgba(255, 165, 70, 0.80)";
        ctx.fillRect(p.x - size * 0.5, p.y - size * 0.5, size, size);
      } else if (kind === "sparks") {
        ctx.fillStyle = "rgba(56, 246, 255, 0.88)";
        ctx.fillRect(p.x - size * 0.5, p.y - size * 0.5, size, size);
      } else {
        ctx.fillStyle = "rgba(226, 210, 175, 0.62)";
        ctx.fillRect(p.x - size * 0.5, p.y - size * 0.5, size, size * 0.7);
      }
    }
    ctx.restore();
  }

  function drawPortalSwirl(ctx, cx, cy, rX, rY, t, palette) {
    ctx.save();
    const c1 = palette === "amber" ? "#FF7B42" : "#38F6FF";
    const c2 = palette === "amber" ? "#B8251E" : "#0E8F9A";
    const g = ctx.createRadialGradient(cx, cy, rX * 0.1, cx, cy, Math.max(rX, rY) * 1.25);
    g.addColorStop(0, "#FFFFFF");
    g.addColorStop(0.28, c1);
    g.addColorStop(0.75, c2);
    g.addColorStop(1, "rgba(10, 20, 30, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rX, rY, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swirling energy rings
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 4; i++) {
      const k = 0.25 + ((i * 0.25 + t * 0.55) % 0.85);
      ctx.globalAlpha = (1 - k) * 0.75;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rX * k, rY * k, t * 1.2 + i, 0, Math.PI * 1.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRiftPolygonPath(ctx, spreadPx, seed, t) {
    const rng = mulberry32(seed || 515);
    const steps = 18;
    const leftPts = [];
    const rightPts = [];
    for (let i = 0; i <= steps; i++) {
      const y = (i / steps) * 1920;
      const midFactor = Math.sin((i / steps) * Math.PI);
      const jitterL = (rng() - 0.5) * 48 + Math.sin(t * 24 + i * 1.7) * 10;
      const jitterR = (rng() - 0.5) * 48 + Math.cos(t * 24 + i * 1.9) * 10;
      const halfW = Math.max(4, spreadPx * (0.35 + 0.65 * midFactor));
      leftPts.push({ x: 540 - halfW + jitterL, y });
      rightPts.push({ x: 540 + halfW + jitterR, y });
    }
    ctx.beginPath();
    ctx.moveTo(leftPts[0].x, leftPts[0].y);
    for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
    for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
    ctx.closePath();
  }

  function drawSpeedLines(ctx, cx, cy, intensity, t, color) {
    if (intensity <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = clamp(intensity, 0, 0.85);
    ctx.strokeStyle = color || "#FFFFFF";
    const lines = 28;
    for (let i = 0; i < lines; i++) {
      const ang = (i / lines) * Math.PI * 2 + Math.floor(t * 16) * 0.13;
      const rIn = 340 + ((i * 53) % 160);
      const rOut = 1280;
      ctx.lineWidth = 2 + (i % 3) * 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
      ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBottomScrim(ctx) {
    const g = ctx.createLinearGradient(0, 960, 0, 1460);
    g.addColorStop(0, "rgba(8, 12, 22, 0)");
    g.addColorStop(0.45, "rgba(8, 12, 22, 0.56)");
    g.addColorStop(1, "rgba(6, 10, 18, 0.86)");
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

  function buildScene1Presets() {
    const overworld = [];
    for (let x = -3; x <= 3; x++) {
      for (let z = 3; z <= 7; z++) {
        overworld.push({ x, y: -1, z, type: "grass" });
      }
    }
    overworld.push({ x: -2, y: 0, z: 5, type: "oak_log" });
    overworld.push({ x: -2, y: 1, z: 5, type: "oak_log" });
    for (let lx = -3; lx <= -1; lx++) {
      for (let lz = 4; lz <= 6; lz++) {
        overworld.push({ x: lx, y: 2, z: lz, type: "oak_leaves" });
      }
    }

    const nether = [];
    for (let x = -3; x <= 3; x++) {
      for (let z = 3; z <= 7; z++) {
        nether.push({ x, y: -1.4, z, type: Math.abs(x) <= 1 ? "nether_brick" : "lava" });
      }
    }
    nether.push({ x: -2.4, y: 0, z: 5, type: "netherrack" });
    nether.push({ x: -2.4, y: 1, z: 5, type: "glowstone" });
    nether.push({ x: 2.4, y: 0, z: 5, type: "netherrack" });

    const end = [];
    for (let x = -3; x <= 3; x++) {
      for (let z = 4; z <= 7; z++) {
        end.push({ x, y: -1, z, type: "end_stone" });
      }
    }
    for (let py = 0; py <= 3; py++) {
      end.push({ x: 2, y: py, z: 6, type: "obsidian" });
    }
    end.push({ x: 2, y: 4, z: 6, type: "crystal_pale", highlight: true });

    const sift = [];
    for (let x = -4; x <= 4; x++) {
      for (let z = 2; z <= 8; z++) {
        const hill = Math.abs(x) >= 2 && z >= 5 ? 1 : 0;
        sift.push({ x, y: -1 + hill * 0.4, z, type: "pink_grass" });
      }
    }
    for (let ty = 0; ty <= 2; ty++) {
      sift.push({ x: -2.2, y: ty, z: 5, type: "white_log" });
      sift.push({ x: 2.5, y: ty, z: 6.5, type: "white_log" });
    }
    for (let lx = -3; lx <= -1; lx++) {
      for (let lz = 4; lz <= 6; lz++) {
        sift.push({ x: lx - 0.2, y: 3, z: lz, type: "white_leaves" });
      }
    }
    sift.push({ x: -2.2, y: 4, z: 5, type: "white_leaves" });
    for (let lx = 2; lx <= 3; lx++) {
      for (let lz = 6; lz <= 7; lz++) {
        sift.push({ x: lx + 0.2, y: 3, z: lz, type: "white_leaves" });
      }
    }

    const pinkMacro = [];
    for (let x = -2; x <= 2; x++) {
      for (let z = 2; z <= 5; z++) {
        pinkMacro.push({ x, y: -0.6, z, type: "pink_grass", highlight: x === 0 && z === 3 });
      }
    }

    return { overworld, nether, end, sift, pinkMacro };
  }

  function drawBootStomp(ctx, dt) {
    const stepY = Math.max(0, 1 - Math.min(1, dt * 3.8)) * 220;
    const stompSquash = stepY < 10 ? 1.06 : 1;
    ctx.save();
    ctx.translate(540, 995 - stepY);
    ctx.scale(stompSquash, 2 - stompSquash);
    ctx.fillStyle = "#189A82";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 8;
    ctx.fillRect(-130, -190, 95, 150);
    ctx.strokeRect(-130, -190, 95, 150);
    ctx.fillRect(35, -170, 95, 130);
    ctx.strokeRect(35, -170, 95, 130);
    ctx.fillStyle = "#2A3242";
    ctx.fillRect(-142, -50, 116, 52);
    ctx.strokeRect(-142, -50, 116, 52);
    ctx.fillRect(26, -50, 116, 52);
    ctx.strokeRect(26, -50, 116, 52);
    ctx.restore();
  }

  function renderSiftPanel(ctx, t, mode, tm, p) {
    if (mode === "pink_cut") {
      drawSky(ctx, "sift_day", t);
      const dt = t - tm.tPink;
      const cam = {
        x: 0.15 * Math.sin(dt * 2),
        y: 1.05 - Math.min(0.45, dt * 0.55),
        z: 0.35 + dt * 0.4,
        pitch: -0.46,
        yaw: 0.06,
        fov: 1320,
        cx: 540,
        cy: 980,
      };
      renderBlocks(ctx, cam, p.pinkMacro, "#14D8C4", 5.5, 11);
      drawParticles(ctx, cam, t, "souls", 18, 911);
      drawBootStomp(ctx, dt);
    } else if (mode === "white_cut") {
      drawSky(ctx, "sift_day", t);
      const dt = t - tm.tWhite;
      const cam = {
        x: -2.0,
        y: 0.4 + dt * 1.45,
        z: 2.3 - dt * 0.15,
        pitch: 0.34 + dt * 0.22,
        yaw: -0.05,
        fov: 1260,
        cx: 540,
        cy: 980,
      };
      renderBlocks(ctx, cam, p.sift, "#14D8C4", 5.5, 12);
      drawParticles(ctx, cam, t, "souls", 22, 912);
    } else if (mode === "teal_cut") {
      drawSky(ctx, "sift_day", t);
      const dt = t - tm.tTeal;
      const cam = {
        x: 0.2 * Math.sin(dt * 1.4),
        y: 2.1 + dt * 0.35,
        z: 0.2 + dt * 0.4,
        pitch: 0.48,
        yaw: -0.14 + dt * 0.25,
        fov: 1080,
        cx: 540,
        cy: 920,
      };
      renderBlocks(ctx, cam, p.sift, "#14D8C4", 6, 13);
      drawParticles(ctx, cam, t, "souls", 32, 913);
    } else {
      drawSky(ctx, "sift_day", t);
      const frac = clamp((t - tm.tTear) / 4.5, 0, 1);
      const cam = {
        x: lerp(-0.4, 0.35, frac),
        y: 1.55,
        z: lerp(0.6, 1.35, frac),
        pitch: -0.08,
        yaw: lerp(0.14, -0.08, frac),
        fov: 1120,
        cx: 540,
        cy: 920,
      };
      renderBlocks(ctx, cam, p.sift, "#14D8C4", 6, 13);
      drawParticles(ctx, cam, t, "souls", 26, 910);
    }
  }

  function drawScene1Canvas(ctx, t, tm, p) {
    ctx.clearRect(0, 0, 1080, 1920);
    if (t < tm.tFourth) {
      const drift = Math.min(1, t / Math.max(0.1, tm.tFourth));
      const panels = [
        { y: 0, sky: "overworld", cam: { x: -0.2 + drift * 0.5, y: 1.15, z: 0.2 + drift * 0.6, pitch: -0.1, yaw: 0.08, fov: 900, cx: 540, cy: 360 }, blocks: p.overworld, fog: "#56A6E8", fs: 5, fe: 11 },
        { y: 640, sky: "nether", cam: { x: 0.3 - drift * 0.5, y: 1.1, z: 0.4 + drift * 0.55, pitch: -0.14, yaw: -0.06, fov: 920, cx: 540, cy: 960 }, blocks: p.nether, fog: "#701C14", fs: 4.5, fe: 10, ember: true },
        { y: 1280, sky: "end_void", cam: { x: 0.0, y: 1.4, z: 0.5 + drift * 0.6, pitch: -0.08, yaw: 0.12 - drift * 0.18, fov: 920, cx: 540, cy: 1580 }, blocks: p.end, fog: "#150D29", fs: 5, fe: 11 },
      ];
      for (let i = 0; i < panels.length; i++) {
        const pn = panels[i];
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, pn.y, 1080, 640);
        ctx.clip();
        drawSky(ctx, pn.sky, t, { x: 0, y: pn.y, w: 1080, h: 640 });
        renderBlocks(ctx, pn.cam, pn.blocks, pn.fog, pn.fs, pn.fe);
        if (pn.ember) drawParticles(ctx, pn.cam, t, "ember", 16, 404);
        ctx.restore();
      }
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 636, 1080, 8);
      ctx.fillRect(0, 1276, 1080, 8);

      const tearP = t < tm.tTear
        ? 0.02 + 0.04 * clamp(t / Math.max(0.1, tm.tTear), 0, 1)
        : clamp((t - tm.tTear) / Math.max(0.2, tm.tFourth - tm.tTear), 0.06, 1.0);
      const spread = Math.pow(tearP, 1.45) * 680 + 8;

      ctx.save();
      drawRiftPolygonPath(ctx, spread, 505, t);
      ctx.clip();
      renderSiftPanel(ctx, t, "pan", tm, p);
      ctx.restore();

      ctx.save();
      drawRiftPolygonPath(ctx, spread, 505, t);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 10;
      ctx.shadowColor = "#38F6FF";
      ctx.shadowBlur = 24;
      ctx.stroke();
      ctx.strokeStyle = "#38F6FF";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    } else {
      let mode = "pan";
      if (t >= tm.tPink && t < tm.tWhite) mode = "pink_cut";
      else if (t >= tm.tWhite && t < tm.tTeal) mode = "white_cut";
      else if (t >= tm.tTeal) mode = "teal_cut";
      renderSiftPanel(ctx, t, mode, tm, p);

      const burst =
        t < tm.tFourth + 0.35
          ? 1 - (t - tm.tFourth) / 0.35
          : t >= tm.tPink && t < tm.tPink + 0.20
          ? 1 - (t - tm.tPink) / 0.20
          : t >= tm.tWhite && t < tm.tWhite + 0.20
          ? 1 - (t - tm.tWhite) / 0.20
          : t >= tm.tTeal && t < tm.tTeal + 0.20
          ? 1 - (t - tm.tTeal) / 0.20
          : 0;
      if (burst > 0) drawSpeedLines(ctx, 540, 860, burst * 0.65, t, "#E0FFFF");
    }
    drawBottomScrim(ctx);
  }

  global.MC4D3D = {
    clamp,
    lerp,
    transformPoint,
    renderBlocks,
    drawSky,
    drawParticles,
    drawPortalSwirl,
    drawRiftPolygonPath,
    drawSpeedLines,
    drawBottomScrim,
    drawBootStomp,
    drawScene1Canvas,
    placeOverlayChar,
    presets: {
      scene1: buildScene1Presets,
    },
  };
})(window);
