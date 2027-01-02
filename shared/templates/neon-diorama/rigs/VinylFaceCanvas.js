// Episode-local 512x512 2D CanvasTexture face renderer for `gta-maniac-cop-glitch`.
// Leaves Minecraft shared/three/FaceCanvas.js completely untouched.

import * as THREE from "three";

export const FACE_SIZE = 512;
const INK = "#1A1A1A";
const SWEAT_CYAN = "#64D2FF";

function drawSweatDrop(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = SWEAT_CYAN;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.bezierCurveTo(22, -4, 24, 24, 0, 30);
  ctx.bezierCurveTo(-24, 24, -22, -4, 0, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.ellipse(-6, 6, 5, 10, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawVinylDevFace(ctx, expression = "deadpan", opts = {}) {
  const { mouthOpen = 0, sweatPhase = 0, blink = 0 } = opts;
  ctx.clearRect(0, 0, FACE_SIZE, FACE_SIZE);

  // Soft glossy vinyl-toy skin base
  ctx.fillStyle = "#F5F2EE";
  ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);

  // Subtle cool right-side toon band & warm forehead sheen
  ctx.fillStyle = "rgba(30, 58, 95, 0.14)";
  ctx.fillRect(FACE_SIZE * 0.78, 0, FACE_SIZE * 0.22, FACE_SIZE);
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillRect(46, 36, 170, 26);

  // Hair bangs (retro 90s game-dev silhouette)
  ctx.fillStyle = "#2A1F2D";
  ctx.fillRect(0, 0, FACE_SIZE, 90);
  ctx.fillRect(0, 90, 54, 58);
  ctx.fillRect(FACE_SIZE - 54, 90, 54, 58);
  ctx.fillStyle = "#FF2E93"; // subtle neon magenta rim glint on hair
  ctx.fillRect(0, 0, FACE_SIZE, 14);

  // Thick expressive eyebrows
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 20;
  ctx.lineCap = "round";
  let lAng = 0;
  let rAng = 0;
  let ly = 204;
  let ry = 204;
  if (expression === "shocked_sweat") {
    lAng = -0.25;
    rAng = 0.25;
    ly = 186;
    ry = 186;
  } else if (expression === "cheeky_grin") {
    lAng = 0.16;
    rAng = -0.22;
    ly = 206;
    ry = 186;
  } else if (expression === "focused_squint") {
    lAng = 0.18;
    rAng = -0.18;
    ly = 212;
    ry = 212;
  }
  for (const [cx, cy, ang] of [[168, ly, lAng], [344, ry, rAng]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(-48, 0);
    ctx.lineTo(48, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Crisp Rick's Clips dot / shocked eyes
  if (blink > 0.5) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    for (const cx of [168, 344]) {
      ctx.beginPath();
      ctx.moveTo(cx - 34, 266);
      ctx.lineTo(cx + 34, 266);
      ctx.stroke();
    }
  } else if (expression === "shocked_sweat") {
    for (const cx of [168, 344]) {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(cx, 266, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(cx, 266, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = INK;
    for (const cx of [168, 344]) {
      ctx.beginPath();
      ctx.ellipse(cx, 266, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx - 6, 256, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
    }
  }

  // Mouth (animates ONLY on explicitly quoted line!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 14;
  ctx.lineCap = "round";
  if (mouthOpen > 0.05) {
    const h = 16 + mouthOpen * 40;
    const w = 44 + mouthOpen * 16;
    ctx.fillStyle = "#B9382C";
    ctx.beginPath();
    ctx.ellipse(256, 382, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(256 - w * 0.55, 382 - h + 6, w * 1.1, Math.min(14, h * 0.44));
  } else if (expression === "cheeky_grin") {
    ctx.beginPath();
    ctx.moveTo(206, 384);
    ctx.quadraticCurveTo(266, 408, 314, 370);
    ctx.stroke();
  } else if (expression === "shocked_sweat") {
    ctx.fillStyle = "#7F1D1D";
    ctx.beginPath();
    ctx.ellipse(256, 386, 22, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(214, 382);
    ctx.lineTo(298, 382);
    ctx.stroke();
  }

  if (sweatPhase > 0 && expression === "shocked_sweat") {
    drawSweatDrop(ctx, 428, 152 + sweatPhase * 68, 1.0);
  }
}

export class VinylFaceController {
  constructor(initialExpression = "deadpan") {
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
      expression,
      Math.round((opts.mouthOpen || 0) * 20),
      Math.round((opts.sweatPhase || 0) * 20),
      opts.blink > 0.5 ? 1 : 0,
    ]);
    if (key === this._lastKey) return;
    this._lastKey = key;
    drawVinylDevFace(this.ctx, expression, opts);
    this.texture.needsUpdate = true;
  }
}
