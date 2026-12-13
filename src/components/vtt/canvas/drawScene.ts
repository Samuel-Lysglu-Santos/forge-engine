import { CELL, getCachedImage } from "./imageCache";

const MAJOR_EVERY = 5;

export function drawSceneAndGrid(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  sceneImageUrl: string | undefined,
  onImageReady: () => void,
) {
  const mapW = cols * CELL, mapH = rows * CELL;

  // Base surface
  ctx.fillStyle = "hsl(240, 16%, 5%)";
  ctx.fillRect(0, 0, mapW, mapH);

  if (sceneImageUrl) {
    const img = getCachedImage(sceneImageUrl, onImageReady);
    if (img) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.drawImage(img, 0, 0, mapW, mapH);
      ctx.restore();

      // Cinematic edge falloff keeps focus at the centre of the table.
      const grad = ctx.createRadialGradient(mapW / 2, mapH / 2, mapW * 0.22, mapW / 2, mapH / 2, mapW * 0.72);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(4,3,10,0.6)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, mapW, mapH);
    }
  }

  // Grid — thin minor lines, brighter major lines every 5 cells.
  ctx.save();
  ctx.lineWidth = 1;
  for (let x = 0; x <= cols; x++) {
    const major = x % MAJOR_EVERY === 0;
    ctx.strokeStyle = major ? "hsla(45, 60%, 70%, 0.16)" : "hsla(220, 20%, 80%, 0.07)";
    ctx.beginPath(); ctx.moveTo(x * CELL, 0); ctx.lineTo(x * CELL, mapH); ctx.stroke();
  }
  for (let y = 0; y <= rows; y++) {
    const major = y % MAJOR_EVERY === 0;
    ctx.strokeStyle = major ? "hsla(45, 60%, 70%, 0.16)" : "hsla(220, 20%, 80%, 0.07)";
    ctx.beginPath(); ctx.moveTo(0, y * CELL); ctx.lineTo(mapW, y * CELL); ctx.stroke();
  }
  ctx.restore();

  // Table frame with a soft arcane glow.
  ctx.save();
  ctx.strokeStyle = "hsla(285, 70%, 65%, 0.35)";
  ctx.lineWidth = 2;
  ctx.shadowColor = "hsla(285, 80%, 60%, 0.5)";
  ctx.shadowBlur = 18;
  ctx.strokeRect(1, 1, mapW - 2, mapH - 2);
  ctx.restore();
}
