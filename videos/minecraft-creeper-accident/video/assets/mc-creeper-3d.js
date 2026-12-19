/* Deterministic Cel-Shaded 3D Voxel Engine for minecraft-creeper-accident */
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

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const x = clamp(t, 0, 1) - 1;
    return 1 + c3 * x * x * x + c1 * x * x;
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

    // Vibrant Emerald Overworld
    T.dirt = pxGrid(101, ["#785236", "#66432B", "#865D3E", "#5A3A24"]);
    T.grass_top = pxGrid(102, ["#44C452", "#55D663", "#38B045", "#6AE376"], (g, s, rng) => {
      for (let i = 0; i < 14; i++) {
        g.fillStyle = "#8AF592";
        g.fillRect(Math.floor(rng() * s), Math.floor(rng() * s), 1, 1);
      }
    });
    T.grass_side = pxGrid(103, ["#785236", "#66432B", "#865D3E"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 3 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#6AE376" : "#3DB84A";
          g.fillRect(x, y, 1, 1);
        }
      }
    });

    // Oak wood & leaves
    T.oak_log = pxGrid(104, ["#6B4A2C", "#593D23", "#7A5634"], (g, s) => {
      g.fillStyle = "#3E2816";
      g.fillRect(3, 0, 2, s);
      g.fillRect(10, 0, 2, s);
    });
    T.oak_planks = pxGrid(105, ["#BA8A4D", "#AC7D42", "#C9985A", "#9C7038"], (g, s) => {
      g.fillStyle = "#7D5629";
      g.fillRect(0, 3, s, 1);
      g.fillRect(0, 7, s, 1);
      g.fillRect(0, 11, s, 1);
      g.fillRect(0, 15, s, 1);
      g.fillRect(7, 0, 1, 4);
      g.fillRect(12, 4, 1, 4);
      g.fillRect(4, 8, 1, 4);
      g.fillRect(10, 12, 1, 4);
    });
    T.oak_leaves = pxGrid(106, ["#2E8F38", "#24762C", "#3CA646", "#1C5E22"]);
    T.cobble = pxGrid(107, ["#7B818C", "#686E78", "#8D939E", "#565B64"], (g, s) => {
      g.fillStyle = "#43474F";
      g.fillRect(0, 5, s, 1);
      g.fillRect(0, 12, s, 1);
      g.fillRect(6, 0, 1, 5);
      g.fillRect(11, 5, 1, 7);
    });

    // Cozy bedroom & PC props (strictly icons/squiggles only, zero text)
    T.dark_wall = pxGrid(108, ["#26293B", "#212435", "#2D3147"]);
    T.desk_wood = pxGrid(109, ["#6F472B", "#5D3B23", "#7E5233"]);
    T.bookshelf = pxGrid(110, ["#8C6038", "#7A522E"], (g, s) => {
      g.fillStyle = "#3B2316";
      g.fillRect(0, 7, s, 2);
      const colors = ["#E05A47", "#48A8E8", "#F5C428", "#4CD964", "#B266FF"];
      for (let x = 1; x < 15; x += 3) {
        g.fillStyle = colors[x % colors.length];
        g.fillRect(x, 1, 2, 6);
        g.fillRect(x, 9, 2, 6);
      }
    });
    T.monitor_code = pxGrid(111, ["#091D14", "#0C261A"], (g) => {
      // Glowing green squiggle bars only — zero readable characters
      g.fillStyle = "#39FF5A";
      g.fillRect(2, 2, 7, 1);
      g.fillRect(4, 4, 9, 1);
      g.fillRect(3, 6, 5, 1);
      g.fillStyle = "#8AFF9E";
      g.fillRect(2, 9, 10, 1);
      g.fillRect(4, 11, 6, 1);
      g.fillStyle = "#FF6A1A";
      g.fillRect(3, 13, 4, 1);
    });

    // Pink Pig & Creeper Camo & TNT
    T.pink_pig = pxGrid(112, ["#FF9BB8", "#FFA8C2", "#F284A5", "#FFB5CB"]);
    T.creeper_camo = pxGrid(113, ["#39FF5A", "#26C942", "#4CFF6B", "#1FA336", "#8DFF9E"]);
    T.creeper_flash = pxGrid(114, ["#FFFFFF", "#E8FFF0", "#D0FFE0"]);
    T.tnt_side = pxGrid(115, ["#FF4D1A", "#E6390F", "#FF6A1A"], (g, s) => {
      // White center band with icon stripe (no letters)
      g.fillStyle = "#F5F2EB";
      g.fillRect(0, 5, s, 6);
      g.fillStyle = "#3B2316";
      g.fillRect(2, 7, 3, 2);
      g.fillRect(7, 6, 2, 4);
      g.fillRect(11, 7, 3, 2);
    });
    T.tnt_top = pxGrid(116, ["#E6390F", "#FF5E2B"], (g) => {
      g.fillStyle = "#3B2316";
      g.fillRect(6, 6, 4, 4);
      g.fillStyle = "#FFD23F";
      g.fillRect(7, 7, 2, 2);
    });

    T.soot_stone = pxGrid(117, ["#353238", "#272429", "#47424A", "#1E1B20"]);
    T.flower_yellow = pxGrid(118, ["#FFE14D", "#FFD000", "#FFF08A"]);
    T.carrot = pxGrid(119, ["#FF7B1A", "#FF9338", "#E0610B"]);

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

    const fov = cam.fov || 1100;
    const cx = cam.cx != null ? cam.cx : 540;
    const cyScr = cam.cy != null ? cam.cy : 920;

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
      return { x: p.x + (vx / len) * 0.8, y: p.y + (vy / len) * 0.8 };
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

  function drawTexturedQuad(ctx, img, pts, shadeAlpha, tintColor, outlineAlpha, glossAlpha) {
    const [p0, p1, p2, p3] = pts;
    const w = img.width;
    const h = img.height;
    drawTriTex(ctx, img, p0, p1, p2, 0, 0, w, 0, w, h);
    drawTriTex(ctx, img, p0, p2, p3, 0, 0, w, h, 0, h);

    // Glossy cel-shaded top sheen
    if (glossAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = `rgba(255, 255, 240, ${glossAlpha.toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }

    if (shadeAlpha > 0.01 || tintColor) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      // Cool violet-blue shadows per claude-animated-shorts STYLE_BIBLE (never muddy grey-black)
      ctx.fillStyle = tintColor || `rgba(42, 36, 92, ${(shadeAlpha * 0.92).toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }

    // Crisp cartoon ink outline on 3D geometry (~2.6px dark ink)
    if (outlineAlpha > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.strokeStyle = `rgba(36, 20, 18, ${Math.min(0.92, outlineAlpha * 1.85).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  const FACES = [
    { name: "top",    nx: 0,  ny: 1,  nz: 0,  shade: 0.0,  corners: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
    { name: "bottom", nx: 0,  ny: -1, nz: 0,  shade: 0.44, corners: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] },
    { name: "front",  nx: 0,  ny: 0,  nz: -1, shade: 0.14, corners: [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5]] },
    { name: "back",   nx: 0,  ny: 0,  nz: 1,  shade: 0.22, corners: [[0.5, 0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5]] },
    { name: "left",   nx: -1, ny: 0,  nz: 0,  shade: 0.28, corners: [[-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5]] },
    { name: "right",  nx: 1,  ny: 0,  nz: 0,  shade: 0.18, corners: [[0.5, 0.5, -0.5], [0.5, 0.5, 0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5]] },
  ];

  function resolveFaceTex(T, kind, faceName) {
    if (kind === "grass") return faceName === "top" ? T.grass_top : faceName === "bottom" ? T.dirt : T.grass_side;
    if (kind === "dirt") return T.dirt;
    if (kind === "oak_log") return T.oak_log;
    if (kind === "oak_planks") return T.oak_planks;
    if (kind === "oak_leaves") return T.oak_leaves;
    if (kind === "cobble") return T.cobble;
    if (kind === "dark_wall") return T.dark_wall;
    if (kind === "desk_wood") return T.desk_wood;
    if (kind === "bookshelf") return T.bookshelf;
    if (kind === "monitor_code") return faceName === "front" ? T.monitor_code : T.dark_wall;
    if (kind === "pink_pig") return T.pink_pig;
    if (kind === "creeper_camo") return T.creeper_camo;
    if (kind === "creeper_flash") return T.creeper_flash;
    if (kind === "tnt") return faceName === "top" || faceName === "bottom" ? T.tnt_top : T.tnt_side;
    if (kind === "soot_stone") return T.soot_stone;
    if (kind === "flower_yellow") return T.flower_yellow;
    if (kind === "carrot") return T.carrot;
    return T.grass_top;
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
        if (maxX < -120 || minX > 1200 || maxY < -120 || minY > 2040) continue;

        const avgZ = zSum * 0.25;
        const dist = Math.hypot(toCamX, toCamY, toCamZ);
        const isEmissive = b.type === "monitor_code" || b.type === "creeper_flash" || b.glow;
        faceQueue.push({
          dist,
          avgZ,
          pts,
          tex: resolveFaceTex(T, b.type, fc.name),
          shade: fc.shade,
          gloss: fc.name === "top" ? 0.14 : 0.0,
          alpha: b.alpha != null ? b.alpha : 1,
          glow: isEmissive,
          tint: b.tint || null,
          outline: b.outline != null ? b.outline : 0.42,
        });
      }
    }

    faceQueue.sort((a, b) => b.dist - a.dist);

    for (let i = 0; i < faceQueue.length; i++) {
      const q = faceQueue[i];
      let fogA = 0;
      if (fogColor && fogEnd > fogStart) {
        fogA = clamp((q.avgZ - fogStart) / (fogEnd - fogStart), 0, 0.72);
      }
      ctx.save();
      if (q.alpha < 1) ctx.globalAlpha = q.alpha;
      const shadeA = q.glow ? q.shade * 0.15 : q.shade;
      drawTexturedQuad(ctx, q.tex, q.pts, shadeA, q.tint, q.outline, q.gloss);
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

  function drawGodRays(ctx, sunX, sunY, color, alpha, t) {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const ang = 0.25 + i * 0.16 + Math.sin(t * 0.7 + i) * 0.03;
      const dx = Math.cos(ang) * 2200;
      const dy = Math.sin(ang) * 2200;
      const w = 90 + (i % 2) * 55;
      const grad = ctx.createLinearGradient(sunX, sunY, sunX + dx * 0.65, sunY + dy * 0.65);
      grad.addColorStop(0, `rgba(${color}, ${(alpha * 0.85).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${color}, ${(alpha * 0.28).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sunX - w * 0.2, sunY);
      ctx.lineTo(sunX + w * 0.2, sunY);
      ctx.lineTo(sunX + dx + w * 2.2, sunY + dy);
      ctx.lineTo(sunX + dx - w * 2.2, sunY + dy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWorldBackdrop(ctx, theme, t) {
    const W = 1080;
    const H = 1920;
    const grad = ctx.createLinearGradient(0, 0, 0, H);

    if (theme === "sunny_overworld") {
      grad.addColorStop(0, "#3E7FD2");
      grad.addColorStop(0.45, "#7EB8F0");
      grad.addColorStop(0.76, "#B8D0EC");
      grad.addColorStop(1, "#3B944B");
    } else if (theme === "dark_emerald") {
      grad.addColorStop(0, "#061A0E");
      grad.addColorStop(0.52, "#0E3820");
      grad.addColorStop(1, "#071E11");
    } else if (theme === "cozy_bedroom") {
      grad.addColorStop(0, "#15192B");
      grad.addColorStop(0.55, "#241E36");
      grad.addColorStop(1, "#181324");
    } else if (theme === "golden_house") {
      grad.addColorStop(0, "#8A6F8A");
      grad.addColorStop(0.40, "#FFC47C");
      grad.addColorStop(0.78, "#FFD08A");
      grad.addColorStop(1, "#3D8E46");
    } else {
      grad.addColorStop(0, "#2A2024");
      grad.addColorStop(0.55, "#5A3524");
      grad.addColorStop(1, "#221C1E");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (theme === "sunny_overworld" || theme === "golden_house") {
      const sunX = theme === "golden_house" ? 210 : 810;
      const sunY = theme === "golden_house" ? 310 : 280;
      // Warm sun bloom
      const sg = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 540);
      sg.addColorStop(0, "rgba(255, 250, 210, 0.95)");
      sg.addColorStop(0.32, theme === "golden_house" ? "rgba(255, 195, 100, 0.45)" : "rgba(255, 236, 155, 0.34)");
      sg.addColorStop(1, "rgba(255, 220, 120, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, W, H);

      // Crisp voxel sun
      ctx.fillStyle = "#FFF7CC";
      ctx.fillRect(sunX - 48, sunY - 48, 96, 96);

      // Volumetric god rays
      drawGodRays(ctx, sunX, sunY, theme === "golden_house" ? "255, 216, 130" : "255, 248, 195", theme === "golden_house" ? 0.24 : 0.16, t);

      // Soft blurred distant hills (depth-of-field backdrop)
      ctx.save();
      ctx.fillStyle = theme === "golden_house" ? "rgba(52, 132, 68, 0.45)" : "rgba(58, 168, 82, 0.42)";
      for (let i = 0; i < 6; i++) {
        const bx = i * 210 - 30;
        const bh = 180 + ((i * 73) % 140);
        ctx.fillRect(bx, 1050 - bh, 220, bh + 300);
      }
      ctx.restore();

      // Blocky white sky clouds
      ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 340 + t * (28 + i * 7)) % (W + 320)) - 160;
        const cy = 150 + (i % 2) * 95;
        ctx.fillRect(cx, cy, 180, 36);
        ctx.fillRect(cx + 38, cy - 22, 104, 22);
      }
    } else if (theme === "dark_emerald") {
      // Dramatic emerald Creeper rim glow
      const eg = ctx.createRadialGradient(540, 880, 40, 540, 880, 560);
      eg.addColorStop(0, "rgba(57, 255, 90, 0.34)");
      eg.addColorStop(0.5, "rgba(18, 110, 45, 0.22)");
      eg.addColorStop(1, "rgba(4, 18, 9, 0)");
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function addTree(blocks, tx, gy, tz) {
    for (let y = 1; y <= 3; y++) {
      blocks.push({ x: tx, y: gy + y, z: tz, type: "oak_log" });
    }
    for (let lx = -1; lx <= 1; lx++) {
      for (let lz = -1; lz <= 1; lz++) {
        blocks.push({ x: tx + lx, y: gy + 4, z: tz + lz, type: "oak_leaves" });
        if (Math.abs(lx) + Math.abs(lz) <= 1) {
          blocks.push({ x: tx + lx, y: gy + 5, z: tz + lz, type: "oak_leaves" });
        }
      }
    }
  }

  function addOakHouse(blocks, cx, gy, cz) {
    // Cozy oak plank cottage with open doorway facing -Z (camera POV)
    for (let x = cx - 2; x <= cx + 2; x++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        blocks.push({ x, y: gy, z, type: "cobble" });
        for (let y = 1; y <= 3; y++) {
          const isEdgeX = x === cx - 2 || x === cx + 2;
          const isEdgeZ = z === cz - 2 || z === cz + 2;
          if (!isEdgeX && !isEdgeZ) continue;
          // Leave doorway open on front wall (z === cz - 2, x === cx, y <= 2)
          if (z === cz - 2 && x === cx && y <= 2) continue;
          const isCorner = isEdgeX && isEdgeZ;
          blocks.push({ x, y: gy + y, z, type: isCorner ? "oak_log" : "oak_planks" });
        }
        // Roof
        blocks.push({ x, y: gy + 4, z, type: "oak_planks" });
      }
    }
  }

  function drawCreeperShadowSilhouette(ctx, cx, baseY, heightPx, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#041A0B";
    ctx.strokeStyle = "#39FF5A";
    ctx.lineWidth = 4;
    const w = heightPx * 0.34;
    const headS = w * 1.15;
    const bodyH = heightPx * 0.52;
    const legH = heightPx * 0.24;
    const topY = baseY - heightPx;

    // Jagged Creeper shadow silhouette
    ctx.beginPath();
    ctx.rect(cx - headS * 0.5, topY, headS, headS);
    ctx.rect(cx - w * 0.48, topY + headS, w * 0.96, bodyH);
    ctx.rect(cx - w * 0.65, baseY - legH, w * 0.45, legH);
    ctx.rect(cx + w * 0.20, baseY - legH, w * 0.45, legH);
    ctx.fill();
    ctx.stroke();

    // Glowing ominous Creeper eyes inside shadow
    ctx.fillStyle = "#39FF5A";
    const eyeS = headS * 0.22;
    ctx.fillRect(cx - headS * 0.28, topY + headS * 0.26, eyeS, eyeS);
    ctx.fillRect(cx + headS * 0.06, topY + headS * 0.26, eyeS, eyeS);
    ctx.fillRect(cx - headS * 0.14, topY + headS * 0.52, headS * 0.28, headS * 0.32);
    ctx.restore();
  }

  function drawSpeedLines(ctx, intensity, seed, color) {
    if (intensity <= 0.01) return;
    const rng = mulberry32(seed);
    const cx = 540;
    const cy = 860;
    ctx.save();
    ctx.strokeStyle = color || "#FFFFFF";
    ctx.globalAlpha = clamp(intensity * 0.72, 0, 0.85);
    for (let i = 0; i < 34; i++) {
      const ang = (i / 34) * Math.PI * 2 + rng() * 0.12;
      const rIn = 280 + rng() * 240;
      const rOut = 920 + rng() * 340;
      ctx.lineWidth = 3 + rng() * 7;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
      ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSunBloomOverlay(ctx, alpha, tint) {
    if (alpha <= 0.01) return;
    ctx.save();
    const g = ctx.createRadialGradient(540, 760, 80, 540, 760, 860);
    g.addColorStop(0, tint || `rgba(255, 245, 195, ${alpha.toFixed(3)})`);
    g.addColorStop(1, "rgba(255, 245, 195, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.restore();
  }

  function drawCartoonExplosion(ctx, cx, cy, progress, seed) {
    if (progress <= 0 || progress >= 1) return;
    const rng = mulberry32(seed || 515);
    const p = clamp(progress, 0, 1);
    const r = lerp(40, 540, easeOutCubic(Math.min(1, p * 1.4)));
    const alpha = p < 0.65 ? 1 : clamp(1 - (p - 0.65) / 0.35, 0, 1);

    ctx.save();
    ctx.globalAlpha = alpha;

    // Outer fiery TNT orange starburst
    ctx.fillStyle = "#FF6A1A";
    ctx.strokeStyle = "#3B2316";
    ctx.lineWidth = 8;
    ctx.beginPath();
    const spikes = 16;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.62;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright yellow-white core
    ctx.fillStyle = "#FFE66D";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Cartoon smoke puffs
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.25;
      const dist = r * (0.52 + rng() * 0.32);
      const puffR = 65 + rng() * 55;
      ctx.fillStyle = i % 2 === 0 ? "#FFF4D6" : "#FFB84D";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, puffR * (0.6 + p * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  global.MC3D = {
    mulberry32,
    clamp,
    lerp,
    easeOutCubic,
    easeOutBack,
    transformPoint,
    renderBlocks,
    drawWorldBackdrop,
    drawGodRays,
    addTree,
    addOakHouse,
    drawCreeperShadowSilhouette,
    drawSpeedLines,
    drawSunBloomOverlay,
    drawCartoonExplosion,
  };
})(window);
