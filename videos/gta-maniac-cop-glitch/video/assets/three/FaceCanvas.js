import * as THREE from "three";

export const FACE_SIZE = 512;

const DEFAULT_INK = "#1A1A1A";
const RAGE_PURPLE = "#6D2B8C";
const SWEAT_CYAN = "#64D2FF";

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawSweatDrop(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = SWEAT_CYAN;
  ctx.strokeStyle = DEFAULT_INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.bezierCurveTo(22, -4, 24, 24, 0, 32);
  ctx.bezierCurveTo(-24, 24, -22, -4, 0, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.ellipse(-6, 8, 5, 10, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAngerVein(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const arcs = [
    [-22, -6, -8, -8, -6, -22],
    [22, -6, 8, -8, 6, -22],
    [-22, 6, -8, 8, -6, 22],
    [22, 6, 8, 8, 6, 22],
  ];
  for (const [x0, y0, cx, cy, x1, y1] of arcs) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBrows(ctx, style, lx = 166, rx = 346, y = 212) {
  ctx.save();
  ctx.strokeStyle = DEFAULT_INK;
  ctx.lineWidth = 18;
  ctx.lineCap = "round";

  if (style === "unibrow") {
    ctx.fillStyle = "#3B2618";
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 8;
    roundRectPath(ctx, 112, y - 22, 288, 34, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  let lAngle = 0;
  let rAngle = 0;
  let lOff = 0;
  let rOff = 0;

  if (style === "angry") {
    lAngle = 0.34;
    rAngle = -0.34;
    lOff = 8;
    rOff = 8;
  } else if (style === "confused") {
    lAngle = -0.18;
    rAngle = 0.25;
    lOff = -12;
    rOff = 10;
  } else if (style === "smirk") {
    lAngle = 0.14;
    rAngle = -0.22;
    lOff = 6;
    rOff = -10;
  } else if (style === "wild") {
    lAngle = -0.24;
    rAngle = 0.24;
    lOff = -14;
    rOff = -14;
  } else if (style === "sleep") {
    lAngle = -0.08;
    rAngle = 0.08;
    lOff = 6;
    rOff = 6;
  }

  for (const [cx, ang, dy] of [
    [lx, lAngle, lOff],
    [rx, rAngle, rOff],
  ]) {
    ctx.save();
    ctx.translate(cx, y + dy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.lineTo(46, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawEyes(ctx, mode, lx = 166, rx = 346, y = 266) {
  ctx.save();
  if (mode === "sleep" || mode === "snug_smile") {
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    for (const cx of [lx, rx]) {
      ctx.beginPath();
      if (mode === "snug_smile") {
        ctx.arc(cx, y + 6, 30, Math.PI * 1.15, Math.PI * 1.85);
      } else {
        ctx.arc(cx, y - 6, 30, Math.PI * 0.15, Math.PI * 0.85);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (mode === "blink") {
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    for (const cx of [lx, rx]) {
      ctx.beginPath();
      ctx.moveTo(cx - 34, y);
      ctx.lineTo(cx + 34, y);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (mode === "wide_rage" || mode === "shocked") {
    for (const cx of [lx, rx]) {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = DEFAULT_INK;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, y, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = DEFAULT_INK;
      ctx.beginPath();
      ctx.arc(cx, y, mode === "wide_rage" ? 13 : 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (mode === "sunglasses") {
    ctx.fillStyle = "#111827";
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 12;
    roundRectPath(ctx, 84, y - 34, 152, 74, 14);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 276, y - 34, 152, 74, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillRect(232, y - 16, 48, 20);
    ctx.fillRect(46, y - 16, 42, 18);
    ctx.fillRect(424, y - 16, 42, 18);

    // Crisp cartoon diagonal lens glint
    ctx.strokeStyle = "#67E8F9";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    for (const gx of [118, 310]) {
      ctx.beginPath();
      ctx.moveTo(gx, y + 18);
      ctx.lineTo(gx + 34, y - 16);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (mode === "spiral") {
    ctx.strokeStyle = "#E879F9";
    ctx.lineWidth = 10;
    for (const cx of [lx, rx]) {
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.25) {
        const r = 3.2 * a;
        const px = cx + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Rick's Clips crisp dot/oval eyes
  ctx.fillStyle = DEFAULT_INK;
  for (const cx of [lx, rx]) {
    ctx.beginPath();
    ctx.ellipse(cx, y, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx - 6, y - 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = DEFAULT_INK;
  }
  ctx.restore();
}

function drawMouth(ctx, style, mouthOpen = 0, y = 378) {
  ctx.save();
  ctx.strokeStyle = DEFAULT_INK;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Quoted-line speaking mouth (only active when mouthOpen > 0.05)
  if (mouthOpen > 0.05) {
    const h = 16 + mouthOpen * 42;
    const w = 44 + mouthOpen * 16;
    ctx.fillStyle = "#B9382C";
    ctx.beginPath();
    ctx.ellipse(256, y, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(256 - w * 0.55, y - h + 6, w * 1.1, Math.min(14, h * 0.45));
    ctx.restore();
    return;
  }

  if (style === "grit") {
    ctx.fillStyle = "#FFFFFF";
    roundRectPath(ctx, 184, y - 22, 144, 48, 14);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(188, y + 2);
    ctx.lineTo(324, y + 2);
    for (const vx of [220, 256, 292]) {
      ctx.moveTo(vx, y - 20);
      ctx.lineTo(vx, y + 24);
    }
    ctx.stroke();
  } else if (style === "smirk" || style === "wild_grin" || style === "snug_smile") {
    if (style === "wild_grin") {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.moveTo(192, y - 10);
      ctx.quadraticCurveTo(256, y + 54, 320, y - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(206, y + 4);
      ctx.quadraticCurveTo(262, y + 24, 310, y - 10);
      ctx.stroke();
    }
  } else if (style === "snore_o") {
    ctx.fillStyle = "#7F1D1D";
    ctx.beginPath();
    ctx.ellipse(256, y + 6, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Minimal deadpan mouth
    ctx.beginPath();
    ctx.moveTo(212, y);
    ctx.lineTo(300, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFace(ctx, charId, expression = "deadpan", opts = {}) {
  const {
    mouthOpen = 0,
    sweatPhase = 0,
    blink = 0,
    soot = 0,
    rage = 0,
  } = opts;

  ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);

  // Special non-humanoid casts
  if (charId === "enderman") {
    ctx.fillStyle = rage > 0.5 || expression === "rage_purple_steam" ? RAGE_PURPLE : "#111116";
    ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);
    const glow = expression === "scary_open_jaw" ? "#F0ABFC" : "#C084FC";
    ctx.fillStyle = glow;
    ctx.fillRect(72, 232, 136, 48);
    ctx.fillRect(304, 232, 136, 48);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(114, 240, 52, 32);
    ctx.fillRect(346, 240, 52, 32);
    if (expression === "awkward_tiny_smile") {
      ctx.strokeStyle = "#E9D5FF";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(256, 360, 42, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    if (sweatPhase > 0) drawSweatDrop(ctx, 434, 150 + sweatPhase * 75, 0.95);
    return;
  }

  if (charId === "ender_dragon") {
    ctx.fillStyle = "#161622";
    ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);
    if (expression === "spiral_eyed") {
      drawEyes(ctx, "spiral", 156, 356, 240);
    } else {
      ctx.fillStyle = "#C084FC";
      ctx.fillRect(88, 212, 124, 48);
      ctx.fillRect(300, 212, 124, 48);
      ctx.fillStyle = "#F5D0FE";
      ctx.fillRect(126, 222, 48, 28);
      ctx.fillRect(338, 222, 48, 28);
    }
    return;
  }

  if (charId === "giant_zombie") {
    // Cel-shaded zombie-green face (#4C9A2A / #2ECC71 highlight) with blank staring dot eyes
    // or blazing red awake eyes for the climax.
    const isRedAwake = expression === "red_eyes_awake" || opts.redEyes > 0.5;
    ctx.fillStyle = "#52A832";
    ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);

    // Subtle Rick's Clips cool shadow band on right edge & sunlit top-left pixel rim
    ctx.fillStyle = "rgba(30, 56, 24, 0.24)";
    ctx.fillRect(FACE_SIZE * 0.78, 0, FACE_SIZE * 0.22, FACE_SIZE);
    ctx.fillStyle = "rgba(46, 204, 113, 0.35)";
    ctx.fillRect(0, 0, FACE_SIZE * 0.65, 36);

    // Darker zombie forehead brow patch (gives unmistakable Minecraft zombie read)
    ctx.fillStyle = "#2E6A1E";
    ctx.fillRect(0, 0, FACE_SIZE, 64);
    ctx.fillRect(0, 64, 52, 44);
    ctx.fillRect(FACE_SIZE - 52, 64, 52, 44);
    ctx.fillRect(198, 64, 116, 26);

    // Subtle zombie pixel cheek speckles (minimal, crisp)
    ctx.fillStyle = "#3F8226";
    ctx.fillRect(68, 304, 34, 24);
    ctx.fillRect(410, 290, 38, 28);
    ctx.fillRect(228, 316, 56, 20);

    // Blank staring dot eyes vs glowing red climax eyes
    if (isRedAwake) {
      drawBrows(ctx, "angry", 162, 350, 194);
      for (const cx of [162, 350]) {
        ctx.fillStyle = "#3B0A0A";
        ctx.fillRect(cx - 52, 232, 104, 62);
        ctx.fillStyle = "#FF1A1A";
        ctx.fillRect(cx - 42, 242, 84, 42);
        ctx.fillStyle = "#FFF0A8";
        ctx.fillRect(cx - 18, 252, 36, 22);
      }
      drawMouth(ctx, "grit", 0, 392);
    } else {
      // Iconic unbothered blank staring dots (zero brows for deadpan statue comedy)
      ctx.fillStyle = "#121810";
      ctx.fillRect(118, 236, 86, 58);
      ctx.fillRect(308, 236, 86, 58);
      // Tiny blank staring highlight dot inside dark sockets
      ctx.fillStyle = "#E8F5E9";
      ctx.fillRect(150, 252, 18, 18);
      ctx.fillRect(340, 252, 18, 18);
      // Static deadpan flat mouth (never animates — narrator only)
      ctx.fillStyle = "#1F4D16";
      ctx.fillRect(190, 378, 132, 26);
      ctx.strokeStyle = DEFAULT_INK;
      ctx.lineWidth = 10;
      ctx.strokeRect(190, 378, 132, 26);
    }
    return;
  }

  // Humanoid & mob cartoon face fill
  const isRage = expression === "rage_purple_steam" || rage > 0.5;
  let baseFill = "#F5F5F5";
  if (charId === "pink_pig" || charId === "pink_sheep") baseFill = "#F48FB1";
  if (charId === "blue_axolotl" || charId === "blub") baseFill = "#38BDF8";
  if (charId === "baby_zombie_villager") baseFill = "#65A30D";
  if (charId === "chicken") baseFill = "#F8FAFC";
  if (charId === "creeper_pig") baseFill = expression === "flashing_white_explode" ? "#FFFFFF" : "#2ECC71";
  if (isRage) baseFill = RAGE_PURPLE;

  ctx.fillStyle = baseFill;
  ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);

  // Subtle Rick's Clips cool shadow band on right edge
  ctx.fillStyle = isRage ? "rgba(30, 10, 45, 0.24)" : "rgba(74, 111, 165, 0.10)";
  ctx.fillRect(FACE_SIZE * 0.78, 0, FACE_SIZE * 0.22, FACE_SIZE);

  if (charId === "pink_sheep") {
    // Fluffy pink wool tuft along top forehead + wide cute derpy sheep eyes
    ctx.fillStyle = "#F9A8D4";
    ctx.fillRect(0, 0, FACE_SIZE, 92);
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 92);
    ctx.lineTo(FACE_SIZE, 92);
    ctx.stroke();

    for (const cx of [144, 368]) {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = DEFAULT_INK;
      ctx.lineWidth = 12;
      ctx.fillRect(cx - 52, 198, 104, 72);
      ctx.strokeRect(cx - 52, 198, 104, 72);
      ctx.fillStyle = DEFAULT_INK;
      ctx.fillRect(cx > 256 ? cx - 44 : cx + 4, 212, 40, 46);
    }
    ctx.fillStyle = "#FBCFE8";
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 10;
    roundRectPath(ctx, 176, 336, 160, 86, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1A1A1A";
    ctx.fillRect(216, 376, 80, 14);
    if (expression === "shocked_sweat") drawSweatDrop(ctx, 434, 150 + sweatPhase * 70, 1);
    return;
  }

  if (charId === "blue_axolotl") {
    // Bright blue axolotl with cute wide-set dot eyes & tiny grin
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(0, 0, FACE_SIZE, 64);
    drawEyes(ctx, "dot", 128, 384, 250);
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.arc(128, 250, 10, 0, Math.PI * 2);
    ctx.arc(384, 250, 10, 0, Math.PI * 2);
    ctx.fill();
    drawMouth(ctx, "snug_smile", mouthOpen, 344);
    return;
  }

  if (charId === "chicken") {
    // Blocky white chicken face: wide popped eyes when shocked + sweat drop
    drawBrows(ctx, expression === "chicken_shocked_sweat" ? "wild" : "flat", 150, 362, 152);
    drawEyes(ctx, expression === "chicken_shocked_sweat" ? "shocked" : "dot", 150, 362, 224);
    if (expression === "chicken_shocked_sweat") {
      drawSweatDrop(ctx, 444, 155 + sweatPhase * 75, 0.95);
    }
    return;
  }

  if (charId === "baby_zombie_villager") {
    // Undead green villager zombie: crossed angry unibrow + piercing red/white eyes
    if (expression === "silhouette") {
      ctx.fillStyle = "#090B14";
      ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);
      ctx.fillStyle = "#A855F7";
      ctx.fillRect(114, 222, 86, 42);
      ctx.fillRect(312, 222, 86, 42);
      ctx.fillStyle = "#F5D0FE";
      ctx.fillRect(138, 230, 38, 26);
      ctx.fillRect(336, 230, 38, 26);
      return;
    }
    ctx.fillStyle = "#3F6212";
    ctx.fillRect(0, 0, FACE_SIZE, 64);
    drawBrows(ctx, "unibrow", 166, 346, 186);
    drawEyes(ctx, expression === "wild_grin" ? "wide_rage" : "dot", 166, 346, 250);
    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.arc(166, 250, 9, 0, Math.PI * 2);
    ctx.arc(346, 250, 9, 0, Math.PI * 2);
    ctx.fill();
    drawMouth(ctx, expression === "wild_grin" ? "grit" : "deadpan", mouthOpen, 404);
    return;
  }

  // Soot blast smudges on Steve
  if (soot > 0 || expression === "soot_covered" || isRage) {
    const sootAlpha = expression === "soot_covered" || isRage ? 0.34 : soot * 0.34;
    ctx.fillStyle = `rgba(26, 26, 26, ${sootAlpha})`;
    ctx.beginPath();
    ctx.ellipse(140, 326, 68, 36, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(386, 306, 54, 30, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(0, 0, FACE_SIZE, 44);
  }

  // Steve hair bangs along top of face
  if (charId === "steve") {
    ctx.fillStyle = "#3B2618";
    ctx.fillRect(0, 0, FACE_SIZE, 86);
    ctx.fillRect(0, 86, 64, 52);
    ctx.fillRect(FACE_SIZE - 64, 86, 64, 52);
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 86);
    ctx.lineTo(64, 86);
    ctx.lineTo(64, 138);
    ctx.moveTo(FACE_SIZE - 64, 138);
    ctx.lineTo(FACE_SIZE - 64, 86);
    ctx.lineTo(FACE_SIZE, 86);
    ctx.moveTo(64, 86);
    ctx.lineTo(FACE_SIZE - 64, 86);
    ctx.stroke();
  }

  // Villager specific brow & rosy sleep cheeks
  if (charId === "villager") {
    const sleepy = expression === "sleeping_snore" || expression === "snug_smile";
    if (sleepy) {
      ctx.fillStyle = "rgba(244, 114, 182, 0.35)";
      ctx.beginPath();
      ctx.ellipse(122, 322, 36, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(390, 322, 36, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBrows(ctx, "unibrow", 166, 346, 198);
    drawEyes(
      ctx,
      expression === "snug_smile" ? "snug_smile" : sleepy ? "sleep" : blink > 0.5 ? "blink" : "dot",
      166,
      346,
      258
    );
    drawMouth(
      ctx,
      expression === "snug_smile" ? "snug_smile" : expression === "sleeping_snore" ? "snore_o" : "deadpan",
      mouthOpen,
      404
    );
    return;
  }

  // Markus subtle beard trim
  if (charId === "markus") {
    ctx.fillStyle = "#5C4033";
    ctx.fillRect(156, 396, 200, 96);
    ctx.fillRect(128, 356, 32, 112);
    ctx.fillRect(352, 356, 32, 112);
  }

  // Determine eye / brow / mouth styles
  let browStyle = "flat";
  let eyeStyle = blink > 0.5 ? "blink" : "dot";
  let mouthStyle = "deadpan";

  if (expression === "rage_purple_steam") {
    browStyle = "angry";
    eyeStyle = "wide_rage";
    mouthStyle = "grit";
    drawAngerVein(ctx, 418, 152);
  } else if (expression === "confused_blink" || expression === "shocked_sweat") {
    browStyle = "confused";
    eyeStyle = expression === "shocked_sweat" ? "shocked" : blink > 0.5 ? "blink" : "dot";
  } else if (expression === "mischievous_smirk" || expression === "smirk") {
    browStyle = "smirk";
    mouthStyle = "smirk";
  } else if (expression === "sunglasses_hero") {
    browStyle = "smirk";
    eyeStyle = "sunglasses";
    mouthStyle = "smirk";
  } else if (expression === "wild_grin") {
    browStyle = "wild";
    mouthStyle = "wild_grin";
  } else if (expression === "soot_covered") {
    browStyle = "confused";
    eyeStyle = "shocked";
  }

  drawBrows(ctx, browStyle, 166, 346, 202);
  drawEyes(ctx, eyeStyle, 166, 346, 266);
  drawMouth(ctx, mouthStyle, mouthOpen, 384);

  if (sweatPhase > 0 && (expression === "shocked_sweat" || expression === "confused_blink")) {
    drawSweatDrop(ctx, 428, 164 + sweatPhase * 70, 1);
  }
}

export class FaceTextureController {
  constructor(charId, initialExpression = "deadpan") {
    this.charId = charId;
    this.canvas = document.createElement("canvas");
    this.canvas.width = FACE_SIZE;
    this.canvas.height = FACE_SIZE;
    this.ctx = this.canvas.getContext("2d");

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;

    this._lastKey = "";
    this.update(initialExpression, {});
  }

  update(expression = "deadpan", opts = {}) {
    const key = JSON.stringify([
      this.charId,
      expression,
      Math.round((opts.mouthOpen || 0) * 20),
      Math.round((opts.sweatPhase || 0) * 20),
      opts.blink > 0.5 ? 1 : 0,
      Math.round((opts.soot || 0) * 10),
      opts.rage > 0.5 ? 1 : 0,
      opts.redEyes > 0.5 ? 1 : 0,
    ]);
    if (key === this._lastKey) return;
    this._lastKey = key;
    drawFace(this.ctx, this.charId, expression, opts);
    this.texture.needsUpdate = true;
  }
}
