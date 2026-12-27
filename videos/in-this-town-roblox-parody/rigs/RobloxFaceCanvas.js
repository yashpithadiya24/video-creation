// Isolated 512x512 2D CanvasTexture face renderer for Roblox R6 toy rigs.
// Keeps Minecraft shared/three/FaceCanvas.js untouched.

const DEFAULT_INK = "#1A1A1A";

function drawSweatDrop(ctx, cx, cy, scale = 1, slideT = 0) {
  const y = cy + slideT * 42;
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.bezierCurveTo(18, -2, 22, 20, 0, 26);
  ctx.bezierCurveTo(-22, 20, -18, -2, 0, -28);
  ctx.closePath();
  ctx.fillStyle = "#64D2FF";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = DEFAULT_INK;
  ctx.stroke();

  // Tiny crisp specular highlight
  ctx.beginPath();
  ctx.ellipse(-6, 5, 4, 8, -0.35, 0, Math.PI * 2);
  ctx.fillStyle = "#E0F2FE";
  ctx.fill();
  ctx.restore();
}

function drawAngerVein(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(10, -20);
    ctx.quadraticCurveTo(10, -10, 20, -10);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawRoundedMouth(ctx, cx, cy, w, h, openFill = "#3B0A16", teeth = true) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cx - w * 0.5, cy - h * 0.5, w, h, Math.min(w, h) * 0.42);
  ctx.fillStyle = openFill;
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = DEFAULT_INK;
  ctx.stroke();

  if (teeth && h > 28) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(cx - w * 0.45, cy - h * 0.5, w * 0.9, Math.min(18, h * 0.30));
    ctx.restore();
  }
  ctx.restore();
}

function drawSpiralEye(ctx, cx, cy, r, phase = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(phase * Math.PI * 2);
  ctx.strokeStyle = DEFAULT_INK;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  const turns = 2.2;
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const ang = p * Math.PI * 2 * turns;
    const rad = p * r;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawRobloxFace(ctx, opts = {}) {
  const {
    baseFill = "#FACC15",
    expression = "deadpan",
    mouthOpen = 0, // 0..1 — strictly driven by quoted lines / [SFX:HUSS]
    blink = 0, // 0..1
    sweatPhase = 0,
    time = 0,
  } = opts;

  const W = 512;
  const H = 512;
  ctx.clearRect(0, 0, W, H);

  if (expression === "silhouette") {
    ctx.fillStyle = "#0B1020";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#22D3EE";
    ctx.shadowColor = "#22D3EE";
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.roundRect(128, 210, 96, 36, 14);
    ctx.roundRect(288, 210, 96, 36, 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    return;
  }

  const isRage = expression === "rage_purple_steam";
  ctx.fillStyle = isRage ? "#6D2B8C" : baseFill;
  ctx.fillRect(0, 0, W, H);

  // Subtle cartoon cheek blush for party/warm vibes
  if (expression === "party_hype" || expression === "warm_grin") {
    ctx.save();
    ctx.fillStyle = "rgba(255, 94, 168, 0.34)";
    ctx.beginPath();
    ctx.ellipse(122, 294, 38, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(390, 294, 38, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const leftEyeX = 186;
  const rightEyeX = 326;
  const eyeY = 232;
  const openMouth = Math.max(0, Math.min(1, mouthOpen));
  const isBlinking = blink > 0.65 && !isRage && expression !== "headache_infected";

  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Eyes
  if (isBlinking) {
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 24, eyeY + 6);
    ctx.lineTo(leftEyeX + 24, eyeY + 6);
    ctx.moveTo(rightEyeX - 24, eyeY + 6);
    ctx.lineTo(rightEyeX + 24, eyeY + 6);
    ctx.stroke();
  } else if (isRage) {
    // Glowing cartoon rage eyes with tiny intense pupils
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, eyeY, 34, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = DEFAULT_INK;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(ex, eyeY + 2, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#1A1A1A";
      ctx.fill();
    });
  } else if (expression === "headache_infected") {
    drawSpiralEye(ctx, leftEyeX, eyeY, 34, time * 1.4);
    drawSpiralEye(ctx, rightEyeX, eyeY, 34, -time * 1.4);
  } else if (expression === "party_hype") {
    // Classic playful Roblox happy tall ovals with bright shine
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 22, 34, 0, 0, Math.PI * 2);
      ctx.fillStyle = DEFAULT_INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex - 6, eyeY - 12, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    });
  } else if (expression === "shocked_sweat") {
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, eyeY, 32, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 9;
      ctx.strokeStyle = DEFAULT_INK;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, eyeY, 10, 0, Math.PI * 2);
      ctx.fillStyle = DEFAULT_INK;
      ctx.fill();
    });
  } else if (expression === "sweat_grind") {
    // Determined narrowed pill eyes
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 6, 22, 26, 0, 0, Math.PI * 2);
      ctx.fillStyle = DEFAULT_INK;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex - 5, eyeY - 3, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fill();
    });
  } else {
    // Deadpan & warm grin classic Roblox dot eyes
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 19, 28, 0, 0, Math.PI * 2);
      ctx.fillStyle = DEFAULT_INK;
      ctx.fill();
      if (expression === "warm_grin") {
        ctx.beginPath();
        ctx.arc(ex - 5, eyeY - 10, 7, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
      }
    });
  }

  // 2. Eyebrows
  ctx.strokeStyle = isRage ? "#FFFFFF" : DEFAULT_INK;
  ctx.lineWidth = isRage ? 20 : 16;
  ctx.beginPath();
  if (isRage) {
    ctx.moveTo(leftEyeX - 44, eyeY - 62);
    ctx.lineTo(leftEyeX + 36, eyeY - 30);
    ctx.moveTo(rightEyeX + 44, eyeY - 62);
    ctx.lineTo(rightEyeX - 36, eyeY - 30);
  } else if (expression === "sweat_grind") {
    ctx.moveTo(leftEyeX - 38, eyeY - 52);
    ctx.lineTo(leftEyeX + 32, eyeY - 32);
    ctx.moveTo(rightEyeX + 38, eyeY - 52);
    ctx.lineTo(rightEyeX - 32, eyeY - 32);
  } else if (expression === "headache_infected") {
    ctx.moveTo(leftEyeX - 36, eyeY - 40);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 68, leftEyeX + 34, eyeY - 46);
    ctx.moveTo(rightEyeX + 36, eyeY - 40);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 68, rightEyeX - 34, eyeY - 46);
  } else if (expression === "party_hype" || expression === "warm_grin") {
    ctx.moveTo(leftEyeX - 34, eyeY - 54);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 78, leftEyeX + 30, eyeY - 56);
    ctx.moveTo(rightEyeX - 30, eyeY - 56);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 78, rightEyeX + 34, eyeY - 54);
  } else if (expression === "shocked_sweat") {
    ctx.moveTo(leftEyeX - 34, eyeY - 66);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 88, leftEyeX + 32, eyeY - 66);
    ctx.moveTo(rightEyeX - 32, eyeY - 66);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 88, rightEyeX + 34, eyeY - 66);
  } else {
    // Deadpan flat brows
    ctx.moveTo(leftEyeX - 34, eyeY - 48);
    ctx.lineTo(leftEyeX + 30, eyeY - 46);
    ctx.moveTo(rightEyeX - 30, eyeY - 46);
    ctx.lineTo(rightEyeX + 34, eyeY - 48);
  }
  ctx.stroke();

  // 3. Mouth (static unless mouthOpen > 0 strictly on quoted lines / [SFX:HUSS])
  const mouthY = 342;
  if (isRage) {
    const h = 44 + openMouth * 68;
    const w = 136 + openMouth * 24;
    drawRoundedMouth(ctx, 256, mouthY + 8, w, h, "#2A081E", true);
    // Comic anger veins on forehead
    drawAngerVein(ctx, 378, 126, 0.92);
    drawAngerVein(ctx, 134, 138, 0.68);
  } else if (openMouth > 0.08) {
    const h = 24 + openMouth * 58;
    const w = 78 + openMouth * 44;
    drawRoundedMouth(ctx, 256, mouthY, w, h, "#3B0A16", true);
  } else if (expression === "party_hype") {
    ctx.beginPath();
    ctx.arc(256, mouthY - 22, 62, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.lineTo(256 - 56, mouthY - 4);
    ctx.closePath();
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = DEFAULT_INK;
    ctx.stroke();
  } else if (expression === "warm_grin") {
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(256, mouthY - 36, 58, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (expression === "headache_infected") {
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(192, mouthY + 6);
    ctx.bezierCurveTo(216, mouthY - 20, 236, mouthY + 26, 256, mouthY + 4);
    ctx.bezierCurveTo(276, mouthY - 20, 296, mouthY + 26, 320, mouthY + 6);
    ctx.stroke();
  } else if (expression === "sweat_grind") {
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.roundRect(212, mouthY - 12, 88, 28, 12);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(214, mouthY + 2);
    ctx.lineTo(298, mouthY + 2);
    ctx.lineWidth = 6;
    ctx.stroke();
  } else if (expression === "shocked_sweat") {
    drawRoundedMouth(ctx, 256, mouthY + 6, 48, 52, "#3B0A16", false);
  } else {
    // Classic deadpan flat line mouth
    ctx.strokeStyle = DEFAULT_INK;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(208, mouthY);
    ctx.lineTo(304, mouthY - 2);
    ctx.stroke();
  }

  // 4. Sliding cyan sweat drop(s)
  if (
    expression === "sweat_grind" ||
    expression === "headache_infected" ||
    expression === "shocked_sweat" ||
    isRage
  ) {
    drawSweatDrop(ctx, 404, 174, isRage ? 1.15 : 0.96, sweatPhase);
    if (isRage) {
      drawSweatDrop(ctx, 114, 198, 0.88, (sweatPhase + 0.5) % 1);
    }
  }
}

export class RobloxFaceController {
  constructor(THREE, baseFill = "#FACC15") {
    this.baseFill = baseFill;
    this.canvas = document.createElement("canvas");
    this.canvas.width = 512;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext("2d");
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.needsUpdate = true;
    this.lastKey = "";
    this.update({ expression: "deadpan", mouthOpen: 0, blink: 0, sweatPhase: 0, time: 0 });
  }

  update(opts) {
    const exp = opts.expression || "deadpan";
    const mo = Math.round((opts.mouthOpen || 0) * 20) / 20;
    const bl = (opts.blink || 0) > 0.65 ? 1 : 0;
    const sw = Math.round((opts.sweatPhase || 0) * 30) / 30;
    const tBucket = exp === "headache_infected" ? Math.round((opts.time || 0) * 30) : 0;
    const key = `${this.baseFill}|${exp}|${mo}|${bl}|${sw}|${tBucket}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    drawRobloxFace(this.ctx, {
      baseFill: this.baseFill,
      expression: exp,
      mouthOpen: mo,
      blink: bl,
      sweatPhase: sw,
      time: opts.time || 0,
    });
    this.texture.needsUpdate = true;
  }
}
