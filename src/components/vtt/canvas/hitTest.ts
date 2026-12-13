import type { VTTCharacter } from "@/data/vtt-characters";
import type { Wall } from "@/data/vtt-walls";
import { CELL } from "./imageCache";
import type { AnimMap } from "./drawTokens";

/**
 * Hit-testing com profundidade para a mesa "3D".
 *
 * A mesa é um canvas 2D inclinado por CSS (rotateX + perspective), então em vez
 * de um raycaster usamos o equivalente matemático: as coordenadas do cursor são
 * desprojetadas do tilt (ver MapCanvas.unproject) e testadas contra as formas
 * exatas usadas no render (base elíptica no chão + corpo "standee" levantado).
 *
 * Camadas: elementos estáticos do cenário (grid, fog, imagem) nunca entram na
 * lista de candidatos — apenas objetos interativos.
 */
export const LAYER = {
  TOKEN_BODY: 3,
  TOKEN_BASE: 2,
  WALL: 1,
} as const;

export type PickLayer = (typeof LAYER)[keyof typeof LAYER];

export interface PickHit {
  kind: "token" | "wall";
  id: string;
  layer: PickLayer;
  /** Profundidade aproximada em relação à câmera (menor = mais perto). */
  distance: number;
  /** Ponto de ancoragem no plano do chão (coordenadas de cena). */
  groundX: number;
  groundY: number;
}

export interface TokenShape {
  id: string;
  /** Centro no plano do chão. */
  groundX: number;
  groundY: number;
  /** Centro do corpo levantado, já no espaço de cena (pós-esticamento). */
  bodyY: number;
  radius: number;
  /** Semi-eixo vertical do corpo (o sprite fica esticado no modo 3D). */
  bodyRy: number;
  baseRx: number;
  baseRy: number;
}

/** Geometria dos tokens espelhando exatamente o que drawTokens desenha. */
export function buildTokenShapes(tokens: VTTCharacter[], anim: AnimMap, tilt = 0): TokenShape[] {
  const a = (tilt * Math.PI) / 180;
  const cosA = Math.max(0.2, Math.cos(a));
  const up = Math.min(1, tilt / 52);
  const stand = 1 / cosA;
  const radius = CELL * 0.38;

  const shapes: TokenShape[] = [];
  for (const token of tokens) {
    const pos = anim[token.id];
    if (!pos) continue;
    // No render o corpo é desenhado num espaço escalado em Y a partir do chão.
    const bodyY = pos.y - radius * 1.05 * up * stand;
    shapes.push({
      id: token.id,
      groundX: pos.x,
      groundY: pos.y,
      bodyY,
      radius,
      bodyRy: radius * (up > 0.02 ? stand : 1),
      baseRx: radius * (up > 0.02 ? 0.95 : 1),
      baseRy: radius * (up > 0.02 ? 0.86 * cosA : 1),
    });
  }
  return shapes;
}

const inEllipse = (px: number, py: number, cx: number, cy: number, rx: number, ry: number) => {
  const dx = (px - cx) / Math.max(0.001, rx);
  const dy = (py - cy) / Math.max(0.001, ry);
  return dx * dx + dy * dy <= 1;
};

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  const nx = x1 + t * dx, ny = y1 + t * dy;
  return Math.hypot(px - nx, py - ny);
}

/**
 * Retorna todos os objetos interativos sob o ponto (coordenadas de cena),
 * ordenados por profundidade — o primeiro é o mais próximo da câmera.
 * A câmera olha a mesa de cima/frente, então Y maior = mais perto; o corpo
 * levantado tem prioridade sobre a base e sobre as barreiras.
 */
export function pickAll(
  px: number,
  py: number,
  opts: {
    tokenShapes: TokenShape[];
    walls?: Wall[];
    /** Camadas ignoradas (ex.: barreiras quando não se está editando). */
    ignoreLayers?: PickLayer[];
    wallTolerance?: number;
  },
): PickHit[] {
  const ignore = new Set(opts.ignoreLayers ?? []);
  const hits: PickHit[] = [];

  for (const s of opts.tokenShapes) {
    const base = { groundX: s.groundX, groundY: s.groundY, kind: "token" as const, id: s.id };
    if (!ignore.has(LAYER.TOKEN_BODY) && inEllipse(px, py, s.groundX, s.bodyY, s.radius, s.bodyRy)) {
      hits.push({ ...base, layer: LAYER.TOKEN_BODY, distance: -s.groundY - 0.5 });
    } else if (!ignore.has(LAYER.TOKEN_BASE) && inEllipse(px, py, s.groundX, s.groundY, s.baseRx, s.baseRy)) {
      hits.push({ ...base, layer: LAYER.TOKEN_BASE, distance: -s.groundY });
    }
  }

  if (opts.walls && !ignore.has(LAYER.WALL)) {
    const tol = opts.wallTolerance ?? 6;
    for (const w of opts.walls) {
      const x1 = w.x1 * CELL + CELL / 2, y1 = w.y1 * CELL + CELL / 2;
      const x2 = w.x2 * CELL + CELL / 2, y2 = w.y2 * CELL + CELL / 2;
      if (distToSegment(px, py, x1, y1, x2, y2) <= tol) {
        const mid = (y1 + y2) / 2;
        hits.push({
          kind: "wall", id: w.id, layer: LAYER.WALL,
          distance: -mid + 0.25,
          groundX: (x1 + x2) / 2, groundY: mid,
        });
      }
    }
  }

  // Ordenação por profundidade e, em empate, pela camada mais interativa.
  return hits.sort((h1, h2) => h1.distance - h2.distance || h2.layer - h1.layer);
}

/** Objeto topo a topo mais próximo da câmera, ou null. */
export function pickTop(...args: Parameters<typeof pickAll>): PickHit | null {
  return pickAll(...args)[0] ?? null;
}

export const sceneToGrid = (x: number, y: number) => ({
  gx: Math.floor(x / CELL),
  gy: Math.floor(y / CELL),
});
