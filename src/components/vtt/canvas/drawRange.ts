import type { VTTAbility } from "@/data/vtt-characters";
import { CELL } from "./imageCache";

export function drawRangeOverlay(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  rangeMeters: number,
  activeAbility: VTTAbility | null,
  mouseGridX: number,
  mouseGridY: number,
) {
  const rangePixels = rangeMeters * CELL;
  ctx.beginPath();
  ctx.arc(centerX, centerY, rangePixels, 0, Math.PI * 2);
  if (activeAbility) {
    ctx.fillStyle = "hsla(15, 85%, 55%, 0.08)";
    ctx.strokeStyle = "hsla(15, 85%, 55%, 0.35)";
  } else {
    ctx.fillStyle = "hsla(200, 70%, 50%, 0.08)";
    ctx.strokeStyle = "hsla(200, 70%, 50%, 0.35)";
  }
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.stroke();

  const dx = mouseGridX - centerX, dy = mouseGridY - centerY;
  const distPixels = Math.sqrt(dx * dx + dy * dy);
  const distMeters = distPixels / CELL;
  const isValid = distPixels <= rangePixels;

  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  ctx.lineTo(mouseGridX, mouseGridY);
  ctx.strokeStyle = isValid
    ? activeAbility ? "hsla(15, 85%, 55%, 0.9)" : "hsla(120, 50%, 50%, 0.9)"
    : "hsla(0, 70%, 50%, 0.9)";
  ctx.lineWidth = 2;
  if (!isValid) ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = isValid ? "#ffffff" : "hsl(0, 70%, 60%)";
  ctx.font = "bold 11px 'Space Grotesk', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${distMeters.toFixed(1)}m`, mouseGridX + 10, mouseGridY - 10);
}
