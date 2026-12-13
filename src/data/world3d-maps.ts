// Camadas 3D de cada mapa: chão, céu, luz, névoa e cenário.
// Cada dimensão do Lysglu vira um espaço explorável em terceira pessoa.

export type PropKind =
  | "bookshelf" | "candle" | "pillar" | "throne" | "dune" | "rock" | "obelisk"
  | "brazier" | "crystal" | "spike" | "lava" | "tree" | "flower" | "stairs";

export interface MapProp {
  kind: PropKind;
  x: number;
  z: number;
  scale: number;
  rot: number;
  /** raio de colisão (0 = atravessável) */
  radius: number;
}

export interface World3DMap {
  sceneId: string;
  ground: { base: string; accent: string; pattern: "tiles" | "sand" | "stone" | "void" | "grass" | "ash" };
  sky: string;
  fog: { color: string; near: number; far: number };
  ambient: { color: string; intensity: number };
  sun: { color: string; intensity: number; position: [number, number, number] };
  glow: string;
  props: MapProp[];
}

export const WORLD_HALF = 22;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function ring(kind: PropKind, count: number, radius: number, scale: number, col: number): MapProp[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return { kind, x: Math.cos(a) * radius, z: Math.sin(a) * radius, scale, rot: -a, radius: col };
  });
}

function scatter(seed: number, kind: PropKind, count: number, min: number, max: number, col: number, keepClear = 5): MapProp[] {
  const r = rng(seed);
  const out: MapProp[] = [];
  let guard = 0;
  while (out.length < count && guard++ < count * 20) {
    const x = (r() * 2 - 1) * (WORLD_HALF - 2);
    const z = (r() * 2 - 1) * (WORLD_HALF - 2);
    if (Math.hypot(x, z) < keepClear) continue;
    const scale = min + r() * (max - min);
    out.push({ kind, x, z, scale, rot: r() * Math.PI * 2, radius: col * scale });
  }
  return out;
}

function corridor(kind: PropKind, rows: number[], spacing: number, col: number): MapProp[] {
  const out: MapProp[] = [];
  for (const z of rows) {
    for (let x = -WORLD_HALF + 4; x <= WORLD_HALF - 4; x += spacing) {
      if (Math.abs(x) < 3) continue;
      out.push({ kind, x, z, scale: 1, rot: z > 0 ? Math.PI : 0, radius: col });
    }
  }
  return out;
}

export const world3DMaps: Record<string, World3DMap> = {
  biblioteca: {
    sceneId: "biblioteca",
    ground: { base: "#1c1426", accent: "#3a2850", pattern: "tiles" },
    sky: "#0d0816",
    fog: { color: "#140c22", near: 10, far: 48 },
    ambient: { color: "#8a6cff", intensity: 0.55 },
    sun: { color: "#d9c8ff", intensity: 1.1, position: [8, 18, 6] },
    glow: "#9b6bff",
    props: [
      ...corridor("bookshelf", [-14, -7, 7, 14], 4.2, 1.6),
      ...scatter(11, "candle", 26, 0.8, 1.2, 0),
    ],
  },
  trono: {
    sceneId: "trono",
    ground: { base: "#2a2114", accent: "#6b5326", pattern: "stone" },
    sky: "#120d06",
    fog: { color: "#1d1508", near: 14, far: 60 },
    ambient: { color: "#ffd88a", intensity: 0.5 },
    sun: { color: "#ffe2a0", intensity: 1.5, position: [-6, 22, 10] },
    glow: "#f2c14e",
    props: [
      ...ring("pillar", 12, 15, 1.3, 1.1),
      { kind: "throne", x: 0, z: -12, scale: 1.4, rot: 0, radius: 2.6 },
      { kind: "stairs", x: 0, z: -8.5, scale: 1, rot: 0, radius: 0 },
      ...ring("brazier", 6, 9, 1, 0.6),
    ],
  },
  deserto: {
    sceneId: "deserto",
    ground: { base: "#b8874d", accent: "#d9a866", pattern: "sand" },
    sky: "#e9b97a",
    fog: { color: "#e3b07a", near: 16, far: 70 },
    ambient: { color: "#ffd9a8", intensity: 0.7 },
    sun: { color: "#fff0d0", intensity: 2.0, position: [16, 20, -8] },
    glow: "#ffcc66",
    props: [
      ...scatter(23, "dune", 10, 2.5, 5, 0.9, 7),
      ...scatter(37, "rock", 14, 0.6, 1.6, 0.9),
      ...ring("obelisk", 4, 10, 1.2, 0.9),
    ],
  },
  templo: {
    sceneId: "templo",
    ground: { base: "#5c4a33", accent: "#8f7650", pattern: "stone" },
    sky: "#2b1f14",
    fog: { color: "#3a2a1a", near: 12, far: 55 },
    ambient: { color: "#ffcf9a", intensity: 0.55 },
    sun: { color: "#ffd8a8", intensity: 1.4, position: [10, 20, 8] },
    glow: "#ff9a3a",
    props: [
      ...corridor("pillar", [-6, 6], 5, 1.1),
      ...ring("brazier", 8, 13, 1.1, 0.6),
      { kind: "stairs", x: 0, z: -15, scale: 1.4, rot: 0, radius: 0 },
      { kind: "obelisk", x: 0, z: -19, scale: 1.8, rot: 0, radius: 1.6 },
    ],
  },
  veu: {
    sceneId: "veu",
    ground: { base: "#0c0a18", accent: "#3b1e6b", pattern: "void" },
    sky: "#06040e",
    fog: { color: "#0d0820", near: 8, far: 42 },
    ambient: { color: "#7a4dff", intensity: 0.6 },
    sun: { color: "#b89cff", intensity: 0.9, position: [0, 20, 0] },
    glow: "#a46bff",
    props: [
      ...scatter(53, "crystal", 22, 0.7, 2.2, 0.7),
      ...scatter(59, "rock", 8, 1, 2, 0.9),
    ],
  },
  jason: {
    sceneId: "jason",
    ground: { base: "#1d0f0c", accent: "#4a1812", pattern: "ash" },
    sky: "#160604",
    fog: { color: "#2a0a06", near: 9, far: 46 },
    ambient: { color: "#ff6a4a", intensity: 0.5 },
    sun: { color: "#ff9a6a", intensity: 1.1, position: [-10, 16, 6] },
    glow: "#ff4a1f",
    props: [
      ...scatter(71, "spike", 24, 0.7, 2, 0.6),
      ...scatter(79, "lava", 9, 1.5, 3.5, 0, 6),
    ],
  },
  graca: {
    sceneId: "graca",
    ground: { base: "#2f4a24", accent: "#5f8a3c", pattern: "grass" },
    sky: "#a8d8b0",
    fog: { color: "#9ccfa6", near: 16, far: 64 },
    ambient: { color: "#e6ffd0", intensity: 0.8 },
    sun: { color: "#fff6d0", intensity: 1.8, position: [12, 24, 10] },
    glow: "#8dff9a",
    props: [
      ...scatter(97, "tree", 20, 0.9, 1.6, 0.8),
      ...scatter(101, "flower", 40, 0.6, 1.2, 0),
    ],
  },
};

/** Modelo 3D (CC0, Kenney Mini Characters) usado para cada personagem. */
export const characterModels: Record<string, string> = {
  samuel: "/models/character-male-a.glb",
  kaelen: "/models/character-male-b.glb",
  yasmim: "/models/character-female-a.glb",
  fred: "/models/character-male-c.glb",
  arthur: "/models/character-male-d.glb",
  leoni: "/models/character-male-e.glb",
  aysha: "/models/character-female-b.glb",
  hanna: "/models/character-female-c.glb",
  peyton: "/models/character-female-d.glb",
  "rei-medo": "/models/character-male-f.glb",
};

export const fallbackModel = "/models/character-female-e.glb";
