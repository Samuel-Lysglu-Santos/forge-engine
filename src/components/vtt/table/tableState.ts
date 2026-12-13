import type { Dispatch, SetStateAction } from "react";
import { vttCharacters, type VTTCharacter } from "@/data/vtt-characters";
import type { Wall } from "@/data/vtt-walls";
import type { GeneratedSceneConfig, TableHistoryEntry, TableSnapshot, TableVisualState } from "./types";

const MAX_HISTORY = 40;

export function cloneSnapshot(snapshot: TableSnapshot): TableSnapshot {
  return JSON.parse(JSON.stringify(snapshot)) as TableSnapshot;
}

export function sameSnapshot(a: TableSnapshot, b: TableSnapshot) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function makeHistoryEntry(label: string, before: TableSnapshot, after: TableSnapshot): TableHistoryEntry | null {
  if (sameSnapshot(before, after)) return null;
  return {
    id: crypto.randomUUID(),
    label,
    before: cloneSnapshot(before),
    after: cloneSnapshot(after),
    createdAt: new Date().toISOString(),
  };
}

export function pushHistory(
  undoStack: TableHistoryEntry[],
  redoSetter: Dispatch<SetStateAction<TableHistoryEntry[]>>,
  entry: TableHistoryEntry | null,
) {
  if (!entry) return undoStack;
  redoSetter([]);
  return [...undoStack, entry].slice(-MAX_HISTORY);
}

export function applySnapshot(
  snapshot: TableSnapshot,
  setters: {
    setTokens: Dispatch<SetStateAction<VTTCharacter[]>>;
    setWalls: Dispatch<SetStateAction<Wall[]>>;
    setSceneId: Dispatch<SetStateAction<string>>;
    setCamera: Dispatch<SetStateAction<{ x: number; y: number; zoom: number }>>;
    setTilt3d: Dispatch<SetStateAction<number>>;
    setDebugPick: Dispatch<SetStateAction<boolean>>;
    setFogEnabled: Dispatch<SetStateAction<boolean>>;
    setWallEditing: Dispatch<SetStateAction<boolean>>;
    setPendingWallStart: Dispatch<SetStateAction<{ x: number; y: number } | null>>;
    setBossCardOffset: Dispatch<SetStateAction<{ x: number; y: number }>>;
  },
) {
  const next = cloneSnapshot(snapshot);
  setters.setTokens(next.tokens);
  setters.setWalls(next.walls);
  setters.setSceneId(next.visual.sceneId);
  setters.setCamera(next.visual.camera);
  setters.setTilt3d(next.visual.tilt3d);
  setters.setDebugPick(next.visual.debugPick);
  setters.setFogEnabled(next.visual.fogEnabled);
  setters.setWallEditing(next.visual.wallEditing);
  setters.setPendingWallStart(next.visual.pendingWallStart);
  setters.setBossCardOffset(next.visual.bossCard);
}

export function clampGrid(value: number, max: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max - 1, Math.round(value)));
}

export function rotationOf(value: number) {
  if (!Number.isFinite(value)) return 0;
  const normalized = Math.round(value) % 360;
  return normalized < 0 ? normalized + 360 : normalized;
}

function sourceToken(sourceId: string, role: "hero" | "enemy") {
  const lower = sourceId.toLowerCase();
  return vttCharacters.find((token) => token.id === lower) ?? vttCharacters.find((token) => (token.side ?? "hero") === role) ?? vttCharacters[0];
}

export function buildSnapshotFromGeneratedScene(config: GeneratedSceneConfig, fallback: TableSnapshot, gridCols: number, gridRows: number): TableSnapshot {
  const used = new Set<string>();
  const positioned: VTTCharacter[] = [];

  for (const item of config.tokens) {
    const base = sourceToken(item.sourceId, item.role);
    const id = used.has(base.id) ? `${base.id}-${used.size}` : base.id;
    used.add(base.id);
    positioned.push({
      ...base,
      id,
      name: item.name || base.name,
      side: item.role,
      gridX: clampGrid(item.gridX, gridCols),
      gridY: clampGrid(item.gridY, gridRows),
      rotation: rotationOf(item.rotation),
      layer: Number.isFinite(item.layer) ? Math.round(item.layer) : item.role === "enemy" ? 3 : 2,
      hp: base.maxHp,
    });
  }

  const bossBase = sourceToken(config.boss.sourceId, "enemy");
  const bossExists = positioned.some((token) => token.id === bossBase.id || token.name === config.boss.name);
  if (!bossExists) {
    positioned.push({
      ...bossBase,
      name: config.boss.name || bossBase.name,
      side: "enemy",
      gridX: clampGrid(config.boss.gridX, gridCols),
      gridY: clampGrid(config.boss.gridY, gridRows),
      rotation: rotationOf(config.boss.rotation),
      layer: Number.isFinite(config.boss.layer) ? Math.round(config.boss.layer) : 4,
      hp: bossBase.maxHp,
    });
  }

  const walls: Wall[] = config.walls.map((wall, index) => ({
    id: `ai-wall-${Date.now()}-${index}`,
    x1: clampGrid(wall.x1, gridCols),
    y1: clampGrid(wall.y1, gridRows),
    x2: clampGrid(wall.x2, gridCols),
    y2: clampGrid(wall.y2, gridRows),
    type: wall.type,
    open: wall.open,
  }));

  const visual: TableVisualState = {
    ...fallback.visual,
    sceneId: config.sceneId || fallback.visual.sceneId,
    camera: config.visual.camera ?? fallback.visual.camera,
    tilt3d: Math.max(0, Math.min(52, config.visual.tilt3d)),
    fogEnabled: config.visual.fogEnabled,
    wallEditing: false,
    pendingWallStart: null,
  };

  return { tokens: positioned, walls, visual };
}
