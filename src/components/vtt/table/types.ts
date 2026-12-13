import type { VTTCharacter } from "@/data/vtt-characters";
import type { Wall } from "@/data/vtt-walls";

export interface TableCameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface BossCardState {
  x: number;
  y: number;
}

export interface TableVisualState {
  sceneId: string;
  camera: TableCameraState;
  tilt3d: number;
  debugPick: boolean;
  fogEnabled: boolean;
  wallEditing: boolean;
  pendingWallStart: { x: number; y: number } | null;
  bossCard: BossCardState;
}

export interface TableSnapshot {
  tokens: VTTCharacter[];
  walls: Wall[];
  visual: TableVisualState;
}

export interface TableHistoryEntry {
  id: string;
  label: string;
  before: TableSnapshot;
  after: TableSnapshot;
  createdAt: string;
}

export interface SavedTableLayout {
  id: string;
  name: string;
  sceneId: string;
  snapshot: TableSnapshot;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedSceneToken {
  sourceId: string;
  name: string;
  gridX: number;
  gridY: number;
  rotation: number;
  layer: number;
  role: "hero" | "enemy";
}

export interface GeneratedSceneWall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  type: "solid" | "door" | "window";
  open: boolean;
}

export interface GeneratedSceneConfig {
  title: string;
  sceneId: string;
  mood: string;
  cameraDirection: string;
  consistencyNotes: string[];
  tokens: GeneratedSceneToken[];
  walls: GeneratedSceneWall[];
  boss: {
    sourceId: string;
    name: string;
    gridX: number;
    gridY: number;
    rotation: number;
    layer: number;
  };
  visual: {
    tilt3d: number;
    fogEnabled: boolean;
    camera: TableCameraState;
  };
}
