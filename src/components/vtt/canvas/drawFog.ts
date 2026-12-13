import type { VTTCharacter } from "@/data/vtt-characters";
import { CELL } from "./imageCache";
import type { AnimMap } from "./drawTokens";

export function drawFog(
  ctx: CanvasRenderingContext2D,
  cols: number,
  rows: number,
  tokens: VTTCharacter[],
  anim: AnimMap,
  visionRangeMeters: number,
) {
  ctx.save();
  ctx.fillStyle = "hsla(240, 20%, 3%, 0.92)";
  ctx.fillRect(0, 0, cols * CELL, rows * CELL);
  ctx.globalCompositeOperation = "destination-out";
  const visionPx = visionRangeMeters * CELL;
  for (const token of tokens) {
    if (token.side === "enemy" || token.id === "rei-medo") continue;
    const pos = anim[token.id];
    if (!pos) continue;
    const grad = ctx.createRadialGradient(pos.x, pos.y, visionPx * 0.3, pos.x, pos.y, visionPx);
    grad.addColorStop(0, "rgba(0,0,0,1)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, visionPx, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
