import { CELL } from "./imageCache";
import type { PickHit, TokenShape } from "./hitTest";
import { LAYER } from "./hitTest";

/** Realce de hover usando exatamente a geometria do hit-test. */
export function drawTokenHover(ctx: CanvasRenderingContext2D, shape: TokenShape, layer: number) {
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "hsla(45, 95%, 70%, 0.9)";
  ctx.shadowColor = "hsla(45, 95%, 60%, 0.8)";
  ctx.shadowBlur = 12;
  ctx.beginPath();
  if (layer === LAYER.TOKEN_BODY) {
    ctx.ellipse(shape.groundX, shape.bodyY, shape.radius + 3, shape.bodyRy + 3, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(shape.groundX, shape.groundY, shape.baseRx + 3, shape.baseRy + 3, 0, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawWallHover(
  ctx: CanvasRenderingContext2D,
  wall: { x1: number; y1: number; x2: number; y2: number },
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wall.x1 * CELL + CELL / 2, wall.y1 * CELL + CELL / 2);
  ctx.lineTo(wall.x2 * CELL + CELL / 2, wall.y2 * CELL + CELL / 2);
  ctx.strokeStyle = "hsla(45, 95%, 70%, 0.95)";
  ctx.lineWidth = 6;
  ctx.shadowColor = "hsla(45, 95%, 60%, 0.9)";
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.restore();
}

export interface DebugInfo {
  /** Ponto do cursor projetado no plano da mesa (coordenadas de cena). */
  pointer: { x: number; y: number };
  hit: PickHit | null;
  shapes: TokenShape[];
  /** Plano de arraste ativo (altura do objeto + offset de pega). */
  dragPlane: { x: number; y: number; offX: number; offY: number; snapX: number; snapY: number } | null;
  tilt: number;
  activeLayers: string[];
}

/**
 * Overlay de diagnóstico: mostra o "raio" (cursor → plano), o plano de arraste,
 * as formas de colisão de cada token, o objeto intersectado e as camadas ativas.
 */
export function drawDebugOverlay(ctx: CanvasRenderingContext2D, info: DebugInfo, zoom: number) {
  const px = info.pointer.x, py = info.pointer.y;

  // Formas de colisão (base + corpo) de todos os candidatos.
  ctx.save();
  ctx.lineWidth = 1 / Math.max(0.3, zoom);
  for (const s of info.shapes) {
    ctx.strokeStyle = "hsla(190, 90%, 60%, 0.55)";
    ctx.beginPath();
    ctx.ellipse(s.groundX, s.groundY, s.baseRx, s.baseRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "hsla(285, 90%, 68%, 0.55)";
    ctx.beginPath();
    ctx.ellipse(s.groundX, s.bodyY, s.radius, s.bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Vetor corpo → chão (eixo vertical do standee).
    ctx.strokeStyle = "hsla(285, 90%, 68%, 0.35)";
    ctx.beginPath();
    ctx.moveTo(s.groundX, s.bodyY);
    ctx.lineTo(s.groundX, s.groundY);
    ctx.stroke();
  }
  ctx.restore();

  // Plano de arraste: célula alvo + linha de offset de pega.
  if (info.dragPlane) {
    const d = info.dragPlane;
    ctx.save();
    ctx.fillStyle = "hsla(140, 80%, 55%, 0.14)";
    ctx.strokeStyle = "hsla(140, 80%, 60%, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(Math.floor(d.snapX / CELL) * CELL, Math.floor(d.snapY / CELL) * CELL, CELL, CELL);
    ctx.strokeRect(Math.floor(d.snapX / CELL) * CELL, Math.floor(d.snapY / CELL) * CELL, CELL, CELL);
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = "hsla(140, 80%, 70%, 0.7)";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + d.offX, py + d.offY);
    ctx.stroke();
    ctx.restore();
  }

  // "Raio": cursor projetado no plano da mesa.
  ctx.save();
  ctx.strokeStyle = "hsla(45, 95%, 65%, 0.95)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(px - 10, py); ctx.lineTo(px + 10, py);
  ctx.moveTo(px, py - 10); ctx.lineTo(px, py + 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(px, py, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Marca do objeto intersectado + rótulo.
  const lines = [
    `pointer ${px.toFixed(0)}, ${py.toFixed(0)} · cell ${Math.floor(px / CELL)},${Math.floor(py / CELL)}`,
    `tilt ${info.tilt.toFixed(1)}° · zoom ${(zoom * 100).toFixed(0)}%`,
    info.hit
      ? `hit ${info.hit.kind}:${info.hit.id} layer=${info.hit.layer} d=${info.hit.distance.toFixed(1)}`
      : "hit —",
    `layers ${info.activeLayers.join(", ")}`,
  ];

  if (info.hit) {
    ctx.save();
    ctx.strokeStyle = "hsla(0, 85%, 62%, 0.95)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(info.hit.groundX, info.hit.groundY, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  const s = 1 / Math.max(0.3, zoom);
  ctx.translate(px + 14 * s, py + 14 * s);
  ctx.scale(s, s);
  ctx.font = "500 10px ui-monospace, monospace";
  ctx.textBaseline = "top";
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 12;
  ctx.fillStyle = "hsla(240, 30%, 3%, 0.85)";
  ctx.fillRect(0, 0, w, lines.length * 13 + 8);
  ctx.strokeStyle = "hsla(45, 95%, 65%, 0.5)";
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, w, lines.length * 13 + 8);
  ctx.fillStyle = "hsla(45, 90%, 82%, 0.95)";
  lines.forEach((l, i) => ctx.fillText(l, 6, 5 + i * 13));
  ctx.restore();
}
