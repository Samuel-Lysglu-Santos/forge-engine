import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { VTTCharacter } from "@/data/vtt-characters";
import type { Wall } from "@/data/vtt-walls";
import type { VTTScene } from "@/data/vtt-scenes";
import type { VTTAbility } from "@/data/vtt-characters";
import type { DiceResult } from "@/components/vtt/DiceRoller";
import type { LogEntry } from "@/components/vtt/ActionLog";
import type { TurnEntry } from "@/components/vtt/TurnTracker";
import type { TableSnapshot, SavedTableLayout, TableHistoryEntry } from "@/components/vtt/table/types";

const GRID_COLS = 16;
const GRID_ROWS = 12;

interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

interface VisualState {
  sceneId: string;
  camera: CameraState;
  tilt3d: number;
  debugPick: boolean;
  fogEnabled: boolean;
  wallEditing: boolean;
  pendingWallStart: { x: number; y: number } | null;
  bossCard: { x: number; y: number };
}

interface UIState {
  sidePanelOpen: boolean;
  sideTab: "mesa" | "audio" | "log";
  hudVisible: boolean;
  showDice: boolean;
  showMovePanel: boolean;
  moveDistance: number | null;
  drawerOpen: boolean;
  selectedTokenId: string | null;
  activeAbility: VTTAbility | null;
  activeTurnTokenId: string | null;
  inCombat: boolean;
  tacticalOpen: boolean;
  hubOpen: boolean;
  cutscene: { id: string; title: string; narration: string } | null;
}

export interface VTTState {
  // Core data
  tokens: VTTCharacter[];
  walls: Wall[];
  sceneId: string;
  completedEpisodes: string[];

  // Camera & visual
  visual: VisualState;

  // UI state
  ui: UIState;

  // Combat
  turnOrder: TurnEntry[];
  activeTurnIndex: number;

  // History
  logEntries: LogEntry[];
  diceHistory: DiceResult[];

  // Layouts & undo
  savedLayouts: SavedTableLayout[];
  undoHistory: TableHistoryEntry[];
  redoHistory: TableHistoryEntry[];

  // Actions - Core
  setTokens: (tokens: VTTCharacter[] | ((prev: VTTCharacter[]) => VTTCharacter[])) => void;
  setWalls: (walls: Wall[] | ((prev: Wall[]) => Wall[])) => void;
  setSceneId: (sceneId: string) => void;
  addCompletedEpisode: (sceneId: string) => void;

  // Actions - Visual
  setCamera: (camera: CameraState | ((prev: CameraState) => CameraState)) => void;
  setTilt3d: (tilt: number) => void;
  setDebugPick: (debug: boolean) => void;
  setFogEnabled: (enabled: boolean) => void;
  setWallEditing: (editing: boolean) => void;
  setPendingWallStart: (start: { x: number; y: number } | null) => void;
  setBossCardOffset: (offset: { x: number; y: number }) => void;

  // Actions - UI
  setSidePanelOpen: (open: boolean) => void;
  setSideTab: (tab: "mesa" | "audio" | "log") => void;
  setHudVisible: (visible: boolean) => void;
  setShowDice: (show: boolean) => void;
  setShowMovePanel: (show: boolean) => void;
  setMoveDistance: (distance: number | null) => void;
  setDrawerOpen: (open: boolean) => void;
  setSelectedTokenId: (id: string | null) => void;
  setActiveAbility: (ability: VTTAbility | null) => void;
  setActiveTurnTokenId: (id: string | null) => void;
  setInCombat: (inCombat: boolean) => void;
  setTacticalOpen: (open: boolean) => void;
  setHubOpen: (open: boolean) => void;
  setCutscene: (cutscene: { id: string; title: string; narration: string } | null) => void;

  // Actions - Combat
  setTurnOrder: (order: TurnEntry[]) => void;
  setActiveTurnIndex: (index: number) => void;
  nextTurn: () => void;

  // Actions - History
  addLog: (text: string, type: LogEntry["type"]) => void;
  addDiceResult: (result: DiceResult) => void;

  // Actions - Layouts
  saveLayout: (name: string, snapshot: TableSnapshot) => void;
  loadLayout: (layout: SavedTableLayout) => void;
  deleteLayout: (id: string) => void;

  // Actions - Undo/Redo
  pushHistory: (entry: TableHistoryEntry) => void;
  undo: () => TableHistoryEntry | null;
  redo: () => TableHistoryEntry | null;

  // Computed
  getActiveScene: (scenes: VTTScene[]) => VTTScene;
  getSelectedToken: () => VTTCharacter | null;
  getActiveTurnToken: () => VTTCharacter | null;
  getBossToken: () => VTTCharacter | null;
}

const initialVisual: VisualState = {
  sceneId: "biblioteca",
  camera: { x: 40, y: 20, zoom: 1 },
  tilt3d: 0,
  debugPick: false,
  fogEnabled: false,
  wallEditing: false,
  pendingWallStart: null,
  bossCard: { x: 0, y: 0 },
};

const initialUI: UIState = {
  sidePanelOpen: true,
  sideTab: "mesa",
  hudVisible: true,
  showDice: false,
  showMovePanel: false,
  moveDistance: null,
  drawerOpen: false,
  selectedTokenId: null,
  activeAbility: null,
  activeTurnTokenId: null,
  inCombat: false,
  tacticalOpen: false,
  hubOpen: false,
  cutscene: null,
};

export const useVTTStore = create<VTTState>()(
  persist(
    (set, get) => ({
      // Core data
      tokens: [],
      walls: [],
      sceneId: "biblioteca",
      completedEpisodes: [],

      // Camera & visual
      visual: initialVisual,

      // UI state
      ui: initialUI,

      // Combat
      turnOrder: [],
      activeTurnIndex: 0,

      // History
      logEntries: [
        { id: "init", text: "Engine carregada. Fases 8-13 ativas.", type: "info", timestamp: new Date() },
      ],
      diceHistory: [],

      // Layouts & undo
      savedLayouts: [],
      undoHistory: [],
      redoHistory: [],

      // Actions - Core
      setTokens: (tokensOrUpdater) =>
        set((state) => ({
          tokens: typeof tokensOrUpdater === "function" ? tokensOrUpdater(state.tokens) : tokensOrUpdater,
        })),

      setWalls: (wallsOrUpdater) =>
        set((state) => ({
          walls: typeof wallsOrUpdater === "function" ? wallsOrUpdater(state.walls) : wallsOrUpdater,
        })),

      setSceneId: (sceneId) =>
        set((state) => ({
          sceneId,
          visual: { ...state.visual, sceneId },
        })),

      addCompletedEpisode: (sceneId) =>
        set((state) => ({
          completedEpisodes: state.completedEpisodes.includes(sceneId)
            ? state.completedEpisodes
            : [...state.completedEpisodes, sceneId],
        })),

      // Actions - Visual
      setCamera: (cameraOrUpdater) =>
        set((state) => ({
          visual: {
            ...state.visual,
            camera: typeof cameraOrUpdater === "function"
              ? cameraOrUpdater(state.visual.camera)
              : cameraOrUpdater,
          },
        })),

      setTilt3d: (tilt3d) =>
        set((state) => ({ visual: { ...state.visual, tilt3d } })),

      setDebugPick: (debugPick) =>
        set((state) => ({ visual: { ...state.visual, debugPick } })),

      setFogEnabled: (fogEnabled) =>
        set((state) => ({ visual: { ...state.visual, fogEnabled } })),

      setWallEditing: (wallEditing) =>
        set((state) => ({ visual: { ...state.visual, wallEditing } })),

      setPendingWallStart: (pendingWallStart) =>
        set((state) => ({ visual: { ...state.visual, pendingWallStart } })),

      setBossCardOffset: (bossCard) =>
        set((state) => ({ visual: { ...state.visual, bossCard } })),

      // Actions - UI
      setSidePanelOpen: (sidePanelOpen) =>
        set((state) => ({ ui: { ...state.ui, sidePanelOpen } })),

      setSideTab: (sideTab) =>
        set((state) => ({ ui: { ...state.ui, sideTab } })),

      setHudVisible: (hudVisible) =>
        set((state) => ({ ui: { ...state.ui, hudVisible } })),

      setShowDice: (showDice) =>
        set((state) => ({ ui: { ...state.ui, showDice } })),

      setShowMovePanel: (showMovePanel) =>
        set((state) => ({ ui: { ...state.ui, showMovePanel } })),

      setMoveDistance: (moveDistance) =>
        set((state) => ({ ui: { ...state.ui, moveDistance } })),

      setDrawerOpen: (drawerOpen) =>
        set((state) => ({ ui: { ...state.ui, drawerOpen } })),

      setSelectedTokenId: (selectedTokenId) =>
        set((state) => ({ ui: { ...state.ui, selectedTokenId } })),

      setActiveAbility: (activeAbility) =>
        set((state) => ({ ui: { ...state.ui, activeAbility } })),

      setActiveTurnTokenId: (activeTurnTokenId) =>
        set((state) => ({ ui: { ...state.ui, activeTurnTokenId } })),

      setInCombat: (inCombat) =>
        set((state) => ({ ui: { ...state.ui, inCombat } })),

      setTacticalOpen: (tacticalOpen) =>
        set((state) => ({ ui: { ...state.ui, tacticalOpen } })),

      setHubOpen: (hubOpen) =>
        set((state) => ({ ui: { ...state.ui, hubOpen } })),

      setCutscene: (cutscene) =>
        set((state) => ({ ui: { ...state.ui, cutscene } })),

      // Actions - Combat
      setTurnOrder: (turnOrder) =>
        set({ turnOrder, activeTurnIndex: 0 }),

      setActiveTurnIndex: (activeTurnIndex) =>
        set({ activeTurnIndex }),

      nextTurn: () =>
        set((state) => ({
          activeTurnIndex: (state.activeTurnIndex + 1) % state.turnOrder.length,
        })),

      // Actions - History
      addLog: (text, type = "info") =>
        set((state) => ({
          logEntries: [
            ...state.logEntries,
            { id: crypto.randomUUID(), text, type, timestamp: new Date() },
          ],
        })),

      addDiceResult: (result) =>
        set((state) => ({
          diceHistory: [result, ...state.diceHistory],
        })),

      // Actions - Layouts
      saveLayout: (name, snapshot) =>
        set((state) => {
          const now = new Date().toISOString();
          const layout: SavedTableLayout = {
            id: crypto.randomUUID(),
            name,
            sceneId: state.sceneId,
            snapshot,
            createdAt: now,
            updatedAt: now,
          };
          return {
            savedLayouts: [layout, ...state.savedLayouts.filter((l) => l.name !== name)].slice(0, 16),
          };
        }),

      loadLayout: (_layout) => {
        // Handled by component with applySnapshot
      },

      deleteLayout: (id) =>
        set((state) => ({
          savedLayouts: state.savedLayouts.filter((l) => l.id !== id),
        })),

      // Actions - Undo/Redo
      pushHistory: (entry) =>
        set((state) => {
          const newUndo = [...state.undoHistory, entry].slice(-40);
          return { undoHistory: newUndo, redoHistory: [] };
        }),

      undo: () =>
        set((state) => {
          const entry = state.undoHistory[state.undoHistory.length - 1];
          if (!entry) return { undoHistory: state.undoHistory };
          const newUndo = state.undoHistory.slice(0, -1);
          const newRedo = [...state.redoHistory, entry].slice(-40);
          return { undoHistory: newUndo, redoHistory: newRedo };
        }),

      redo: () =>
        set((state) => {
          const entry = state.redoHistory[state.redoHistory.length - 1];
          if (!entry) return { redoHistory: state.redoHistory };
          const newRedo = state.redoHistory.slice(0, -1);
          const newUndo = [...state.undoHistory, entry].slice(-40);
          return { undoHistory: newUndo, redoHistory: newRedo };
        }),

      // Computed
      getActiveScene: (scenes) =>
        scenes.find((s) => s.id === get().sceneId) ?? scenes[0],

      getSelectedToken: () => {
        const { tokens, ui } = get();
        return tokens.find((t) => t.id === ui.selectedTokenId) ?? null;
      },

      getActiveTurnToken: () => {
        const { tokens, turnOrder, activeTurnIndex } = get();
        if (!turnOrder[activeTurnIndex]) return null;
        return tokens.find((t) => t.id === turnOrder[activeTurnIndex].tokenId) ?? null;
      },

      getBossToken: () => {
        const { tokens } = get();
        return tokens.find((t) => t.id === "rei-medo" && t.hp > 0) ?? null;
      },
    }),
    {
      name: "lysglu-vtt-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tokens: state.tokens,
        walls: state.walls,
        sceneId: state.sceneId,
        completedEpisodes: state.completedEpisodes,
        visual: state.visual,
        savedLayouts: state.savedLayouts,
        undoHistory: state.undoHistory,
        redoHistory: state.redoHistory,
      }),
    }
  )
);

// Selectors for common use cases
export const useTokens = () => useVTTStore((s) => s.tokens);
export const useWalls = () => useVTTStore((s) => s.walls);
export const useSceneId = () => useVTTStore((s) => s.sceneId);
export const useVisual = () => useVTTStore((s) => s.visual);
export const useUI = () => useVTTStore((s) => s.ui);
export const useTurnOrder = () => useVTTStore((s) => s.turnOrder);
export const useActiveTurnIndex = () => useVTTStore((s) => s.activeTurnIndex);
export const useLogEntries = () => useVTTStore((s) => s.logEntries);
export const useDiceHistory = () => useVTTStore((s) => s.diceHistory);
export const useSavedLayouts = () => useVTTStore((s) => s.savedLayouts);
export const useUndoHistory = () => useVTTStore((s) => s.undoHistory);
export const useRedoHistory = () => useVTTStore((s) => s.redoHistory);

// Action selectors
export const useSetTokens = () => useVTTStore((s) => s.setTokens);
export const useSetWalls = () => useVTTStore((s) => s.setWalls);
export const useSetSceneId = () => useVTTStore((s) => s.setSceneId);
export const useSetCamera = () => useVTTStore((s) => s.setCamera);
export const useAddLog = () => useVTTStore((s) => s.addLog);
export const useAddDiceResult = () => useVTTStore((s) => s.addDiceResult);
export const usePushHistory = () => useVTTStore((s) => s.pushHistory);
export const useUndo = () => useVTTStore((s) => s.undo);
export const useRedo = () => useVTTStore((s) => s.redo);
export const useSaveLayout = () => useVTTStore((s) => s.saveLayout);
export const useDeleteLayout = () => useVTTStore((s) => s.deleteLayout);