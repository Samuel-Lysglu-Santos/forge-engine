export interface Wall {
  id: string;
  x1: number; // grid coords
  y1: number;
  x2: number;
  y2: number;
  type: "solid" | "door" | "window";
  open?: boolean; // for doors
}

// Ray-segment intersection. Returns true if segment AB blocks ray from P to Q.
function segmentsIntersect(
  ax: number, ay: number, bx: number, by: number,
  px: number, py: number, qx: number, qy: number
): boolean {
  const d1x = bx - ax, d1y = by - ay;
  const d2x = qx - px, d2y = qy - py;
  const denom = d1x * d2y - d1y * d2x;
  if (Math.abs(denom) < 1e-9) return false;
  const t = ((px - ax) * d2y - (py - ay) * d2x) / denom;
  const u = ((px - ax) * d1y - (py - ay) * d1x) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

export function isBlocked(
  walls: Wall[],
  px: number, py: number, qx: number, qy: number,
  blockMovement = false
): boolean {
  for (const w of walls) {
    if (w.type === "door" && w.open) continue;
    if (w.type === "window" && blockMovement === false) continue; // window blocks movement only
    if (segmentsIntersect(w.x1, w.y1, w.x2, w.y2, px, py, qx, qy)) return true;
  }
  return false;
}
