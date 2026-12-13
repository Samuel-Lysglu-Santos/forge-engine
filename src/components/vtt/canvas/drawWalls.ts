import type { Wall } from "@/data/vtt-walls";
import { CELL } from "./imageCache";

export function drawWalls(ctx: CanvasRenderingContext2D, walls: Wall[]) {
  for (const wall of walls) {
    const x1 = wall.x1 * CELL + CELL / 2;
    const y1 = wall.y1 * CELL + CELL / 2;
    const x2 = wall.x2 * CELL + CELL / 2;
    const y2 = wall.y2 * CELL + CELL / 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    if (wall.type === "door") {
      ctx.strokeStyle = wall.open ? "hsla(80, 60%, 50%, 0.6)" : "hsl(45, 90%, 60%)";
      ctx.setLineDash([6, 4]);
    } else if (wall.type === "window") {
      ctx.strokeStyle = "hsla(200, 70%, 60%, 0.7)";
      ctx.setLineDash([2, 3]);
    } else {
      ctx.strokeStyle = "hsl(0, 0%, 90%)";
    }
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawWallPreview(
  ctx: CanvasRenderingContext2D,
  start: { x: number; y: number },
  mouseGridX: number,
  mouseGridY: number,
) {
  const x1 = start.x * CELL + CELL / 2;
  const y1 = start.y * CELL + CELL / 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(mouseGridX, mouseGridY);
  ctx.strokeStyle = "hsla(15, 85%, 55%, 0.6)";
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
}
