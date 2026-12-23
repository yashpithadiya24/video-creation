/* Deterministic Cel-Shaded 3D Voxel Engine for enderman-reversed-voice
 * Palette: ancient_city + #A855F7 neon Enderman purple + warm lamp studio
 * Follows style/tokens.json lighting3D: warm key #FFF1D0, cool fill #4A6FA5, bloom 0.30
 */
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

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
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

    // Moonlit forest & Ancient City palette
    T.dirt = pxGrid(201, ["#5E4332", "#51392A", "#6A4C38", "#473124"]);
    T.grass_night_top = pxGrid(202, ["#2E5F47", "#366E52", "#26503C", "#3E7D5D"], (g, s, rng) => {
      for (let i = 0; i < 14; i++) {
        g.fillStyle = "#5AA17D";
        g.fillRect(Math.floor(rng() * s), Math.floor(rng() * s), 1, 1);
      }
    });
    T.grass_night_side = pxGrid(203, ["#5E4332", "#51392A", "#6A4C38"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 3 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#4C916F" : "#2D6148";
          g.fillRect(x, y, 1, 1);
        }
      }
    });
    T.grass_warm_top = pxGrid(204, ["#4C9A2A", "#58AD32", "#3F8422", "#68BD40"]);
    T.grass_warm_side = pxGrid(205, ["#785236", "#66432B", "#865D3E"], (g, s, rng) => {
      for (let x = 0; x < s; x++) {
        const h = 3 + Math.floor(rng() * 3);
        for (let y = 0; y < h; y++) {
          g.fillStyle = y === 0 ? "#72C74B" : "#438F24";
          g.fillRect(x, y, 1, 1);
        }
      }
    });
    T.dark_oak_log = pxGrid(206, ["#3C2B22", "#32231B", "#473329"], (g, s) => {
      g.fillStyle = "#221712";
      g.fillRect(3, 0, 2, s);
      g.fillRect(11, 0, 2, s);
    });
    T.dark_oak_leaves = pxGrid(207, ["#1F4736", "#18382B", "#265742", "#2D664D"]);
    T.deepslate = pxGrid(208, ["#334155", "#293548", "#3E4E66", "#232E3F"], (g, s) => {
      g.fillStyle = "#18212E";
      g.fillRect(0, 5, s, 1);
      g.fillRect(0, 11, s, 1);
      g.fillRect(6, 0, 1, 5);
      g.fillRect(11, 5, 1, 6);
    });
    T.sculk_accent = pxGrid(209, ["#0F172A", "#132238", "#0D9488"], (g) => {
      g.fillStyle = "#22D3EE";
      g.fillRect(3, 4, 2, 2);
      g.fillRect(10, 10, 3, 2);
      g.fillRect(11, 3, 2, 1);
    });

    // Cozy warm lamp-lit studio textures (zero text on props!)
    T.studio_wall = pxGrid(210, ["#2A314A", "#252B42", "#313A57"]);
    T.studio_floor = pxGrid(211, ["#7C5436", "#6E492E", "#8A5E3D"], (g, s) => {
      g.fillStyle = "#523521";
      g.fillRect(0, 7, s, 1);
      g.fillRect(0, 15, s, 1);
      g.fillRect(5, 0, 1, 7);
      g.fillRect(12, 8, 1, 7);
    });
    T.desk_oak = pxGrid(212, ["#9C6A3E", "#8C5E36", "#AD7647"]);
    T.bookshelf = pxGrid(213, ["#7A522E", "#694526"], (g, s) => {
      g.fillStyle = "#3A2316";
      g.fillRect(0, 7, s, 2);
      const colors = ["#A855F7", "#22D3EE", "#F59E0B", "#4ADE80", "#F472B6"];
      for (let x = 1; x < 15; x += 3) {
        g.fillStyle = colors[x % colors.length];
        g.fillRect(x, 1, 2, 6);
        g.fillRect(x, 9, 2, 6);
      }
    });
    T.soundboard_glow = pxGrid(214, ["#111827", "#152033"], (g) => {
      // Glowing equalizer / slider bars ONLY (zero text)
      g.fillStyle = "#22D3EE";
      g.fillRect(2, 10, 2, 4);
      g.fillRect(5, 6, 2, 8);
      g.fillStyle = "#A855F7";
      g.fillRect(8, 3, 2, 11);
      g.fillRect(11, 7, 2, 7);
      g.fillStyle = "#F59E0B";
      g.fillRect(2, 3, 4, 2);
      g.fillRect(11, 3, 3, 2);
    });
    T.lamp_glow = pxGrid(215, ["#FFF1D0", "#FCD34D", "#F59E0B"]);
    T.portal_violet = pxGrid(216, ["#A855F7", "#9333EA", "#C084FC", "#7E22CE"]);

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

  function drawQuadTextured(ctx, img, p0, p1, p2, p3, shadeAlpha, shadeTint, edgeInk) {
    // Affine canvas approximation using 2 clipped triangles
    const drawTri = (a, b, c, u0, v0, u1, v1, u2, v2) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.clip();

      const det = u0 * (v1 - v2) - v0 * (u1 - u2) + (u1 * v2 - u2 * v1);
      if (Math.abs(det) > 1e-4) {
        const ix = (a.x * (v1 - v2) - v0 * (b.x - c.x) + (b.x * v2 - c.x * v1)) / det;
        const iy = (a.y * (v1 - v2) - v0 * (b.y - c.y) + (b.y * v2 - c.y * v1)) / det;
        const jx = (u0 * (b.x - c.x) - a.x * (u1 - u2) + (u1 * c.x - u2 * b.x)) / det;
        const jy = (u0 * (b.y - c.y) - a.y * (u1 - u2) + (u1 * c.y - u2 * b.y)) / det;
        const kx = (u0 * (v1 * c.x - v2 * b.x) - v0 * (u1 * c.x - u2 * b.x) + a.x * (u1 * v2 - u2 * v1)) / det;
        const ky = (u0 * (v1 * c.y - v2 * b.y) - v0 * (u1 * c.y - u2 * b.y) + a.y * (u1 * v2 - u2 * v1)) / det;
        ctx.imageSmoothingEnabled = false;
        ctx.setTransform(ix, iy, jx, jy, kx, ky);
        ctx.drawImage(img, 0, 0);
      }
      ctx.restore();
    };

    const S = img.width;
    drawTri(p0, p1, p2, 0, 0, S, 0, S, S);
    drawTri(p0, p2, p3, 0, 0, S, S, 0, S);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();

    if (shadeAlpha > 0.005) {
      ctx.fillStyle = shadeTint || `rgba(30, 42, 74, ${shadeAlpha.toFixed(3)})`;
      ctx.globalAlpha = shadeAlpha;
      ctx.fill();
    }
    if (edgeInk) {
      ctx.globalAlpha = 0.24;
      ctx.strokeStyle = "#111622";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderBlocks(ctx, blocks, cam, opts) {
    opts = opts || {};
    const T = getTextures();
    const faces = [];

    const faceDefs = [
      // +Y top
      { key: "top", n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], shade: 0.02, tint: "#FFF1D0" },
      // -Z front (facing default camera at -Z)
      { key: "side", n: [0, 0, -1], c: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]], shade: 0.14, tint: "#1E2A4A" },
      // +Z back
      { key: "side", n: [0, 0, 1], c: [[1, 1, 1], [0, 1, 1], [0, 0, 1], [1, 0, 1]], shade: 0.24, tint: "#1E2A4A" },
      // -X left
      { key: "side", n: [-1, 0, 0], c: [[0, 1, 1], [0, 1, 0], [0, 0, 0], [0, 0, 1]], shade: 0.30, tint: "#1E2A4A" },
      // +X right
      { key: "side", n: [1, 0, 0], c: [[1, 1, 0], [1, 1, 1], [1, 0, 1], [1, 0, 0]], shade: 0.10, tint: "#4A6FA5" },
    ];

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const bx = b.x - 0.5;
      const by = b.y - 0.5;
      const bz = b.z - 0.5;
      const sX = b.sx || 1;
      const sY = b.sy || 1;
      const sZ = b.sz || 1;

      for (let f = 0; f < faceDefs.length; f++) {
        const fd = faceDefs[f];
        // Backface cull relative to camera
        const fcX = b.x + fd.n[0] * 0.5 * sX;
        const fcY = b.y + fd.n[1] * 0.5 * sY;
        const fcZ = b.z + fd.n[2] * 0.5 * sZ;
        const vx = cam.x - fcX;
        const vy = cam.y - fcY;
        const vz = cam.z - fcZ;
        if (vx * fd.n[0] + vy * fd.n[1] + vz * fd.n[2] <= 0) continue;

        const pts = fd.c.map((v) => transformPoint(bx + v[0] * sX, by + v[1] * sY, bz + v[2] * sZ, cam));
        if (pts.some((p) => !p.visible)) continue;

        const avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25;
        let texName = b.type;
        if (b.type === "grass_night") texName = fd.key === "top" ? "grass_night_top" : "grass_night_side";
        if (b.type === "grass_warm") texName = fd.key === "top" ? "grass_warm_top" : "grass_warm_side";
        const img = T[texName] || T.deepslate;

        let shadeAlpha = fd.shade;
        if (opts.fogDist && avgZ > opts.fogStart) {
          shadeAlpha = Math.min(0.68, shadeAlpha + ((avgZ - opts.fogStart) / opts.fogDist) * 0.35);
        }
        if (b.emissive) shadeAlpha = 0.0;

        faces.push({
          pts,
          avgZ,
          img,
          shadeAlpha,
          shadeTint: opts.fogTint || fd.tint,
          edgeInk: opts.edgeInk !== false,
          emissive: !!b.emissive,
        });
      }
    }

    faces.sort((a, b) => b.avgZ - a.avgZ);
    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      drawQuadTextured(ctx, f.img, f.pts[0], f.pts[1], f.pts[2], f.pts[3], f.shadeAlpha, f.shadeTint, f.edgeInk);
    }
  }

  function drawSkyBackdrop(ctx, preset, timeSec) {
    const t = timeSec || 0;
    const g = ctx.createLinearGradient(0, 0, 0, 1920);
    if (preset === "moonlit_forest") {
      // Rich indigo-navy with bright luminous teal-blue horizon (luma >= 45!)
      g.addColorStop(0.0, "#1D2B53");
      g.addColorStop(0.36, "#2C4878");
      g.addColorStop(0.68, "#3B6B91");
      g.addColorStop(1.0, "#1E2E4A");
    } else if (preset === "warm_moon_flip") {
      // Cheerful twilight-gold flip for Shot 2 "just saying hello"
      g.addColorStop(0.0, "#2E4073");
      g.addColorStop(0.38, "#5A6CA8");
      g.addColorStop(0.68, "#9EC5E8");
      g.addColorStop(1.0, "#3D6E59");
    } else if (preset === "cozy_studio") {
      // Warm amber lamp-lit studio wall
      g.addColorStop(0.0, "#2B324E");
      g.addColorStop(0.45, "#424869");
      g.addColorStop(0.76, "#5C4742");
      g.addColorStop(1.0, "#2D2322");
    } else if (preset === "rage_climax") {
      // High-energy purple-magenta electric storm for Shot 12 sting
      g.addColorStop(0.0, "#2F154D");
      g.addColorStop(0.42, "#5E238C");
      g.addColorStop(0.74, "#8B36B8");
      g.addColorStop(1.0, "#2A1242");
    } else {
      // Plains clearing purple twilight
      g.addColorStop(0.0, "#1C2545");
      g.addColorStop(0.45, "#3E3C75");
      g.addColorStop(0.74, "#614A99");
      g.addColorStop(1.0, "#24334C");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1920);

    // Deterministic voxel stars (except studio)
    if (preset !== "cozy_studio") {
      const rng = mulberry32(901);
      for (let i = 0; i < 48; i++) {
        const sx = rng() * 1080;
        const sy = rng() * 880;
        const sz = 4 + Math.floor(rng() * 6);
        const tw = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.3);
        ctx.fillStyle = i % 5 === 0 ? "#E9D5FF" : "#FFF8DC";
        ctx.globalAlpha = tw * 0.85;
        ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
      }
      ctx.globalAlpha = 1;

      // Big stylized Minecraft square moon with soft bloom
      const mx = preset === "warm_moon_flip" ? 720 : 760;
      const my = preset === "warm_moon_flip" ? 410 : 390;
      const bloom = ctx.createRadialGradient(mx, my, 30, mx, my, 320);
      bloom.addColorStop(0, preset === "rage_climax" ? "rgba(192,132,252,0.52)" : "rgba(255,245,205,0.48)");
      bloom.addColorStop(1, "rgba(255,245,205,0)");
      ctx.fillStyle = bloom;
      ctx.fillRect(mx - 320, my - 320, 640, 640);

      ctx.fillStyle = preset === "rage_climax" ? "#E9D5FF" : "#FFF6D6";
      ctx.fillRect(mx - 62, my - 62, 124, 124);
      ctx.fillStyle = "rgba(168,85,247,0.16)";
      ctx.fillRect(mx - 40, my - 18, 28, 28);
      ctx.fillRect(mx + 14, my + 12, 24, 24);
    } else {
      // Cozy warm lamp glow pool
      const lamp = ctx.createRadialGradient(820, 560, 20, 820, 560, 680);
      lamp.addColorStop(0, "rgba(255, 224, 145, 0.48)");
      lamp.addColorStop(0.5, "rgba(245, 158, 11, 0.16)");
      lamp.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, 1080, 1920);
    }
  }

  function addDarkOakTree(blocks, tx, gy, tz) {
    for (let y = 1; y <= 5; y++) {
      blocks.push({ x: tx, y: gy + y, z: tz, type: "dark_oak_log" });
    }
    for (let lx = -2; lx <= 2; lx++) {
      for (let lz = -2; lz <= 2; lz++) {
        if (Math.abs(lx) === 2 && Math.abs(lz) === 2) continue;
        blocks.push({ x: tx + lx, y: gy + 5, z: tz + lz, type: "dark_oak_leaves" });
        if (Math.abs(lx) + Math.abs(lz) <= 2) {
          blocks.push({ x: tx + lx, y: gy + 6, z: tz + lz, type: "dark_oak_leaves" });
        }
      }
    }
  }

  function drawPurpleParticles(ctx, timeSec, count, cx, cy, spreadX, spreadY, seed) {
    const rng = mulberry32(seed || 777);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const baseX = (rng() - 0.5) * spreadX * 2;
      const baseY = (rng() - 0.5) * spreadY * 2;
      const speed = 0.5 + rng() * 0.9;
      const driftY = ((timeSec * 55 * speed + rng() * 200) % 240) - 120;
      const driftX = Math.sin(timeSec * 2.2 + i) * 26;
      const px = cx + baseX + driftX;
      const py = cy + baseY - driftY * 0.45;
      const sz = 8 + rng() * 14;
      const a = 0.45 + 0.45 * Math.sin(timeSec * 4.5 + i * 1.9);

      ctx.globalAlpha = a;
      ctx.fillStyle = i % 3 === 0 ? "#E9D5FF" : i % 2 === 0 ? "#A855F7" : "#C084FC";
      ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
    }
    ctx.restore();
  }

  function drawSoundwaves(ctx, cx, cy, timeSec, color, intensity) {
    if (intensity <= 0.01) return;
    ctx.save();
    ctx.strokeStyle = color || "#A855F7";
    ctx.lineCap = "round";
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < 4; i++) {
        const phase = ((timeSec * 2.8 + i * 0.25) % 1);
        const r = 70 + phase * 260;
        const alpha = (1 - phase) * intensity * 0.92;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 10 - phase * 5;
        ctx.beginPath();
        const a0 = side > 0 ? -0.62 : Math.PI - 0.62;
        const a1 = side > 0 ? 0.62 : Math.PI + 0.62;
        ctx.arc(cx, cy, r, a0, a1);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawBloomHalo(ctx, cx, cy, radius, colorRGBA) {
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
    g.addColorStop(0, colorRGBA || "rgba(168, 85, 247, 0.42)");
    g.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function drawSpeedLines(ctx, intensity, seed, color, cx, cy) {
    if (intensity <= 0.01) return;
    const rng = mulberry32(seed || 313);
    const ox = cx != null ? cx : 540;
    const oy = cy != null ? cy : 860;
    ctx.save();
    ctx.strokeStyle = color || "#FFFFFF";
    ctx.globalAlpha = clamp(intensity * 0.80, 0, 0.92);
    for (let i = 0; i < 38; i++) {
      const ang = (i / 38) * Math.PI * 2 + rng() * 0.14;
      const rIn = 230 + rng() * 210;
      const rOut = 920 + rng() * 380;
      ctx.lineWidth = 3 + rng() * 8;
      ctx.beginPath();
      ctx.moveTo(ox + Math.cos(ang) * rIn, oy + Math.sin(ang) * rIn);
      ctx.lineTo(ox + Math.cos(ang) * rOut, oy + Math.sin(ang) * rOut);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSlapStarburst(ctx, cx, cy, progress, seed) {
    if (progress <= 0 || progress >= 1) return;
    const rng = mulberry32(seed || 818);
    const p = clamp(progress, 0, 1);
    const r = lerp(55, 490, easeOutCubic(Math.min(1, p * 1.45)));
    const alpha = p < 0.68 ? 1 : clamp(1 - (p - 0.68) / 0.32, 0, 1);

    ctx.save();
    ctx.globalAlpha = alpha;
    // Outer purple-magenta comic burst
    ctx.fillStyle = "#A855F7";
    ctx.strokeStyle = "#1A1A1A";
    ctx.lineWidth = 10;
    ctx.beginPath();
    const spikes = 14;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2 + 0.1;
      const rad = i % 2 === 0 ? r * 1.05 : r * 0.56;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright yellow-white core
    ctx.fillStyle = "#FFF066";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Cartoon comic impact shards (no readable text)
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.3;
      const dist = r * (0.65 + rng() * 0.42);
      const sz = 22 + rng() * 24;
      ctx.fillStyle = i % 2 === 0 ? "#FFFFFF" : "#C084FC";
      ctx.fillRect(cx + Math.cos(ang) * dist - sz / 2, cy + Math.sin(ang) * dist - sz / 2, sz, sz);
      ctx.strokeRect(cx + Math.cos(ang) * dist - sz / 2, cy + Math.sin(ang) * dist - sz / 2, sz, sz);
    }
    ctx.restore();
  }

  function shakeOffset(timeSec, hitTime, dur, amp) {
    const dt = timeSec - hitTime;
    if (dt < 0 || dt > dur) return { x: 0, y: 0 };
    const decay = 1 - dt / dur;
    const mag = amp * decay * decay;
    return {
      x: Math.sin(dt * 95) * mag,
      y: Math.cos(dt * 78) * mag * 0.72,
    };
  }

  global.MCEnder3D = {
    mulberry32,
    clamp,
    lerp,
    easeOutCubic,
    easeInOutCubic,
    easeOutBack,
    transformPoint,
    renderBlocks,
    drawSkyBackdrop,
    addDarkOakTree,
    drawPurpleParticles,
    drawSoundwaves,
    drawBloomHalo,
    drawSpeedLines,
    drawSlapStarburst,
    shakeOffset,
  };
})(window);
