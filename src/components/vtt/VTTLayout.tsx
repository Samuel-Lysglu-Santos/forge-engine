import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Move, Maximize, ZoomIn, ZoomOut, Home, Dices, Skull, BookOpen, Film, RotateCcw, RotateCw, Swords,
  PanelRightClose, PanelRightOpen, Eye, EyeOff, Undo2, Redo2,
} from "lucide-react";
import { CELL } from "./canvas/imageCache";

import MapCanvas from "./MapCanvas";
import BossBar from "./BossBar";
import AbilityHotbar from "./AbilityHotbar";
import TurnBattleOverlay from "./TurnBattleOverlay";
import VeilParticles from "./fx/VeilParticles";
import BottomDrawer from "./BottomDrawer";
import DiceRoller, { rollDice, type DiceResult } from "./DiceRoller";
import MovePanel from "./MovePanel";
import ActionLog, { type LogEntry } from "./ActionLog";
import VoicePanel from "./VoicePanel";
import ImportPanel from "./ImportPanel";
import TurnTracker, { type TurnEntry } from "./TurnTracker";
import WallEditor from "./WallEditor";
import CutsceneOverlay, { type Cutscene } from "./CutsceneOverlay";
import SoundboardPanel from "./SoundboardPanel";
import CampaignHub from "./CampaignHub";
import { vttCharacters, type VTTCharacter, type VTTAbility } from "@/data/vtt-characters";
import { buildEncounter } from "@/data/vtt-enemies";
import { vttScenes } from "@/data/vtt-scenes";
import type { Wall } from "@/data/vtt-walls";
import { toast } from "@/hooks/use-toast";
import { usePersistedState, clearLysgluPersistence } from "@/hooks/usePersistedState";
import { useHudState } from "@/hooks/useHudState";
import EmotionMeters from "./hud/EmotionMeters";
import MiniMap from "./hud/MiniMap";
import WeaponSwitcher from "./hud/WeaponSwitcher";
import StyleRankDisplay from "./hud/StyleRankDisplay";
import LayoutManager from "./table/LayoutManager";
import AIScenePanel from "./table/AIScenePanel";
import type { GeneratedSceneConfig, SavedTableLayout, TableHistoryEntry, TableSnapshot } from "./table/types";
import { applySnapshot, buildSnapshotFromGeneratedScene, cloneSnapshot, makeHistoryEntry, pushHistory } from "./table/tableState";

const GRID_COLS = 16;
const GRID_ROWS = 12;
const VISION_RANGE_M = 5;

interface VTTLayoutProps { seedTokens?: VTTCharacter[]; onRestart?: () => void }

const VTTLayout = ({ seedTokens, onRestart }: VTTLayoutProps = {}) => {
  const [tokens, setTokens] = usePersistedState<VTTCharacter[]>("tokens", seedTokens ?? vttCharacters);
  const seededRef = useRef(false);
  useEffect(() => {
    if (seedTokens && !seededRef.current) { seededRef.current = true; setTokens(seedTokens); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { state: hud, setWeapon } = useHudState();
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [moveDistance, setMoveDistance] = useState<number | null>(null);
  const [showMovePanel, setShowMovePanel] = useState(false);
  const [sceneId, setSceneId] = usePersistedState<string>("sceneId", vttScenes[0].id);
  const [completedEpisodes, setCompletedEpisodes] = usePersistedState<string[]>("completedEpisodes", []);
  const activeScene = vttScenes.find((s) => s.id === sceneId) ?? vttScenes[0];
  const [activeAbility, setActiveAbility] = useState<VTTAbility | null>(null);
  const [diceHistory, setDiceHistory] = useState<DiceResult[]>([]);
  const [showDice, setShowDice] = useState(false);
  const [camera, setCamera] = useState({ x: 40, y: 20, zoom: 1 });
  const [tilt3d, setTilt3d] = useState(0);
  const [debugPick, setDebugPick] = useState(false);
  const [bossCardOffset, setBossCardOffset] = usePersistedState("bossCardOffset", { x: 0, y: 0 });
  const [savedLayouts, setSavedLayouts] = usePersistedState<SavedTableLayout[]>("tableLayouts", []);
  const [undoHistory, setUndoHistory] = usePersistedState<TableHistoryEntry[]>("tableUndoHistory", []);
  const [redoHistory, setRedoHistory] = usePersistedState<TableHistoryEntry[]>("tableRedoHistory", []);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Mesa: enquadramento automático, painel lateral e HUD diegético
  const viewSizeRef = useRef({ w: 0, h: 0 });
  const fittedRef = useRef(false);
  const [sidePanelOpen, setSidePanelOpen] = useState(true);
  const [hudVisible, setHudVisible] = useState(true);
  const [sideTab, setSideTab] = useState<"mesa" | "audio" | "log">("mesa");

  const fitToView = useCallback(() => {
    const { w, h } = viewSizeRef.current;
    if (!w || !h) return;
    const mapW = GRID_COLS * CELL, mapH = GRID_ROWS * CELL;
    const zoom = Math.min(w / mapW, h / mapH) * 0.94;
    setCamera({ x: (w - mapW * zoom) / 2, y: (h - mapH * zoom) / 2, zoom });
  }, []);

  const handleViewportSize = useCallback((w: number, h: number) => {
    viewSizeRef.current = { w, h };
    if (!fittedRef.current && w > 0 && h > 0) { fittedRef.current = true; fitToView(); }
  }, [fitToView]);

  const zoomAtCenter = useCallback((factor: number) => {
    const { w, h } = viewSizeRef.current;
    setCamera((c) => {
      const zoom = Math.min(3, Math.max(0.3, c.zoom * factor));
      const k = zoom / c.zoom;
      const cx = w / 2, cy = h / 2;
      return { x: cx - (cx - c.x) * k, y: cy - (cy - c.y) * k, zoom };
    });
  }, []);

  const [logEntries, setLogEntries] = useState<LogEntry[]>([
    { id: "init", text: "Engine carregada. Fases 8-13 ativas.", type: "info", timestamp: new Date() },
  ]);

  // Phase 8 — Turns
  const [inCombat, setInCombat] = useState(false);
  const [turnOrder, setTurnOrder] = useState<TurnEntry[]>([]);
  const [activeTurnIndex, setActiveTurnIndex] = useState(0);

  // Phase 9-10 — Fog & Walls
  const [walls, setWalls] = usePersistedState<Wall[]>("walls", []);
  const [fogEnabled, setFogEnabled] = useState(false);
  const [wallEditing, setWallEditing] = useState(false);
  const [pendingWallStart, setPendingWallStart] = useState<{ x: number; y: number } | null>(null);

  // Phase 11 — Cutscene
  const [cutscene, setCutscene] = useState<Cutscene | null>(null);

  // Phase 12 — Hub
  const [hubOpen, setHubOpen] = useState(false);

  // v3 — Tactical Combat overlay (FF/Ragnarok style)
  const [tacticalOpen, setTacticalOpen] = useState(false);

  // Inicia o combate com o grupo de inimigos do episódio atual (variedade por cena).
  const openTacticalCombat = useCallback(() => {
    setTokens((prev) => [
      ...prev.filter((t) => (t.side ?? "hero") === "hero").map((t) => ({ ...t, hp: t.maxHp })),
      ...buildEncounter(sceneId),
    ]);
    setTacticalOpen(true);
  }, [sceneId, setTokens]);


  const selectedToken = tokens.find((t) => t.id === selectedTokenId) || null;
  const activeTurnTokenId = inCombat && turnOrder[activeTurnIndex] ? turnOrder[activeTurnIndex].tokenId : null;
  const bossToken = tokens.find((t) => t.id === "rei-medo" && t.hp > 0) ?? null;

  const addLog = useCallback((text: string, type: LogEntry["type"] = "info") => {
    setLogEntries((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text, type, timestamp: new Date() },
    ]);
  }, []);

  const currentSnapshot = useCallback((): TableSnapshot => ({
    tokens: cloneSnapshot({
      tokens,
      walls,
      visual: {
        sceneId,
        camera,
        tilt3d,
        debugPick,
        fogEnabled,
        wallEditing,
        pendingWallStart,
        bossCard: bossCardOffset,
      },
    }).tokens,
    walls: cloneSnapshot({
      tokens,
      walls,
      visual: {
        sceneId,
        camera,
        tilt3d,
        debugPick,
        fogEnabled,
        wallEditing,
        pendingWallStart,
        bossCard: bossCardOffset,
      },
    }).walls,
    visual: {
      sceneId,
      camera: { ...camera },
      tilt3d,
      debugPick,
      fogEnabled,
      wallEditing,
      pendingWallStart: pendingWallStart ? { ...pendingWallStart } : null,
      bossCard: { ...bossCardOffset },
    },
  }), [tokens, walls, sceneId, camera, tilt3d, debugPick, fogEnabled, wallEditing, pendingWallStart, bossCardOffset]);

  const applyTableSnapshot = useCallback((snapshot: TableSnapshot) => {
    applySnapshot(snapshot, {
      setTokens,
      setWalls,
      setSceneId,
      setCamera,
      setTilt3d,
      setDebugPick,
      setFogEnabled,
      setWallEditing,
      setPendingWallStart,
      setBossCardOffset,
    });
  }, [setTokens, setWalls, setSceneId, setBossCardOffset]);

  const recordTableAction = useCallback((label: string, before: TableSnapshot, after: TableSnapshot) => {
    const entry = makeHistoryEntry(label, before, after);
    setUndoHistory((prev) => pushHistory(prev, setRedoHistory, entry));
  }, []);

  const undoTableAction = useCallback(() => {
    setUndoHistory((prev) => {
      const entry = prev[prev.length - 1];
      if (!entry) return prev;
      applyTableSnapshot(entry.before);
      setRedoHistory((redo) => [...redo, entry].slice(-40));
      addLog(`↶ Desfeito: ${entry.label}`, "info");
      return prev.slice(0, -1);
    });
  }, [addLog, applyTableSnapshot]);

  const redoTableAction = useCallback(() => {
    setRedoHistory((prev) => {
      const entry = prev[prev.length - 1];
      if (!entry) return prev;
      applyTableSnapshot(entry.after);
      setUndoHistory((undo) => [...undo, entry].slice(-40));
      addLog(`↷ Refeito: ${entry.label}`, "info");
      return prev.slice(0, -1);
    });
  }, [addLog, applyTableSnapshot]);

  const persistLayout = useCallback((name: string) => {
    const now = new Date().toISOString();
    const snapshot = currentSnapshot();
    const layout: SavedTableLayout = {
      id: crypto.randomUUID(),
      name,
      sceneId,
      snapshot,
      createdAt: now,
      updatedAt: now,
    };
    setSavedLayouts((prev) => [layout, ...prev.filter((item) => item.name !== name)].slice(0, 16));
    addLog(`Layout salvo: ${name}`, "success");
  }, [addLog, currentSnapshot, sceneId, setSavedLayouts]);

  const loadLayout = useCallback((layout: SavedTableLayout) => {
    const before = currentSnapshot();
    applyTableSnapshot(layout.snapshot);
    recordTableAction(`Carregar layout ${layout.name}`, before, layout.snapshot);
    addLog(`Layout carregado: ${layout.name}`, "success");
  }, [addLog, applyTableSnapshot, currentSnapshot, recordTableAction]);

  const deleteLayout = useCallback((id: string) => {
    setSavedLayouts((prev) => prev.filter((item) => item.id !== id));
    addLog("Layout removido.", "info");
  }, [addLog, setSavedLayouts]);

  const applyGeneratedScene = useCallback((config: GeneratedSceneConfig) => {
    const before = currentSnapshot();
    const next = buildSnapshotFromGeneratedScene(config, before, GRID_COLS, GRID_ROWS);
    applyTableSnapshot(next);
    recordTableAction(`Cena IA: ${config.title}`, before, next);
    addLog(`IA aplicou cena jogável: ${config.title}`, "success");
    if (config.cameraDirection) addLog(`Direção: ${config.cameraDirection}`, "skill");
  }, [addLog, applyTableSnapshot, currentSnapshot, recordTableAction]);

  const sceneLayouts = useMemo(
    () => savedLayouts.filter((layout) => layout.sceneId === sceneId || layout.snapshot.visual.sceneId === sceneId),
    [savedLayouts, sceneId],
  );


  const handleSelectToken = useCallback((id: string | null) => {
    setSelectedTokenId(id);
    setMoveDistance(null);
    setShowMovePanel(false);
    setActiveAbility(null);
    if (id) {
      const t = vttCharacters.find((c) => c.id === id);
      if (t) addLog(`Token selecionado: ${t.name}`);
      setDrawerOpen(true);
    } else {
      setDrawerOpen(false);
    }
  }, [addLog]);

  const handleMoveToken = useCallback(
    (id: string, gx: number, gy: number) => {
      // Wall block signal
      if (gx === -1 && gy === -1) {
        toast({ title: "Caminho bloqueado", description: "Há uma parede entre o token e o destino", variant: "destructive" });
        addLog("Movimento bloqueado por parede!", "error");
        return;
      }
      // Turn enforcement
      if (inCombat && activeTurnTokenId && id !== activeTurnTokenId) {
        toast({ title: "Não é seu turno", description: "Aguarde o turno deste token", variant: "destructive" });
        return;
      }
      const token = tokens.find((t) => t.id === id);
      if (!token) return;
      const dx = gx - token.gridX, dy = gy - token.gridY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (moveDistance !== null && dist > moveDistance) {
        toast({ title: "Fora de alcance", description: `Distância: ${dist.toFixed(1)}m. Máximo: ${moveDistance}m`, variant: "destructive" });
        addLog(`Alvo fora de alcance! (${dist.toFixed(1)}m > ${moveDistance}m)`, "error");
        return;
      }
      if (tokens.some((t) => t.id !== id && t.gridX === gx && t.gridY === gy)) {
        toast({ title: "Posição ocupada", description: "Há outro token nesta posição", variant: "destructive" });
        addLog("Posição ocupada!", "error");
        return;
      }

      const before = currentSnapshot();
      const nextTokens = tokens.map((t) => (t.id === id ? { ...t, gridX: gx, gridY: gy } : t));
      const after: TableSnapshot = { ...before, tokens: nextTokens };
      setTokens(nextTokens);
      recordTableAction(`Mover ${token.name}`, before, after);
      addLog(`${token.name} moveu ${dist.toFixed(1)}m`, "success");
      setMoveDistance(null);
      setShowMovePanel(false);
    },
    [tokens, moveDistance, addLog, inCombat, activeTurnTokenId, currentSnapshot, recordTableAction, setTokens]
  );

  const rotateSelectedToken = useCallback((delta: number) => {
    if (!selectedTokenId) return;
    const token = tokens.find((t) => t.id === selectedTokenId);
    if (!token) return;
    const before = currentSnapshot();
    const nextTokens = tokens.map((t) => {
      if (t.id !== selectedTokenId) return t;
      const current = Number.isFinite(t.rotation) ? t.rotation ?? 0 : 0;
      return { ...t, rotation: (current + delta + 360) % 360 };
    });
    const after: TableSnapshot = { ...before, tokens: nextTokens };
    setTokens(nextTokens);
    recordTableAction(`Rotacionar ${token.name}`, before, after);
    addLog(`${token.name} rotacionou ${delta > 0 ? "+" : ""}${delta}°`, "info");
  }, [addLog, currentSnapshot, recordTableAction, selectedTokenId, setTokens, tokens]);

  const shiftSelectedLayer = useCallback((delta: number) => {
    if (!selectedTokenId) return;
    const token = tokens.find((t) => t.id === selectedTokenId);
    if (!token) return;
    const layer = Math.max(0, Math.min(9, (Number.isFinite(token.layer) ? token.layer ?? 2 : 2) + delta));
    const before = currentSnapshot();
    const nextTokens = tokens.map((t) => (t.id === selectedTokenId ? { ...t, layer } : t));
    setTokens(nextTokens);
    recordTableAction(`Camada ${token.name}`, before, { ...before, tokens: nextTokens });
    addLog(`${token.name} agora na camada ${layer}`, "info");
  }, [addLog, currentSnapshot, recordTableAction, selectedTokenId, setTokens, tokens]);

  const handleUseAbility = useCallback((ability: VTTAbility) => {
    if (inCombat && activeTurnTokenId && selectedTokenId !== activeTurnTokenId) {
      toast({ title: "Não é seu turno", variant: "destructive" });
      return;
    }
    setActiveAbility((prev) => (prev?.id === ability.id ? null : ability));
    setMoveDistance(null);
    setShowMovePanel(false);
    addLog(`Mirando ${ability.name} (Alcance: ${ability.range}m). Clique no alvo.`, "skill");
    setDrawerOpen(false);
  }, [addLog, inCombat, activeTurnTokenId, selectedTokenId]);

  const handleTargetCell = useCallback(
    (gx: number, gy: number) => {
      if (gx === -1 && gy === -1) {
        toast({ title: "Linha de visão bloqueada", description: "Uma parede impede a habilidade", variant: "destructive" });
        addLog("Linha de visão bloqueada por parede!", "error");
        setActiveAbility(null);
        return;
      }
      if (!activeAbility || !selectedTokenId) return;
      const source = tokens.find((t) => t.id === selectedTokenId);
      if (!source) return;

      const dx = gx - source.gridX, dy = gy - source.gridY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > activeAbility.range) {
        toast({ title: "Fora de alcance", variant: "destructive" });
        addLog(`${activeAbility.name} — Alvo fora de alcance!`, "error");
        setActiveAbility(null);
        return;
      }

      if (activeAbility.dice !== "—") {
        const result = rollDice(activeAbility.dice, `${source.name} → ${activeAbility.name}`);
        if (result) {
          setDiceHistory((prev) => [result, ...prev]);
          toast({ title: `${activeAbility.name} — ${result.total}` });
          addLog(`► ${source.name} lançou ${activeAbility.name}: [${result.rolls.join(",")}] = ${result.total}`, "skill");

          const target = tokens.find((t) => t.gridX === gx && t.gridY === gy && t.id !== selectedTokenId);
          if (target) {
            setTokens((prev) =>
              prev.map((t) => (t.id === target.id ? { ...t, hp: Math.max(0, t.hp - result.total) } : t))
            );
            addLog(`${target.name} recebeu ${result.total} de dano!`, "error");
          }
        }
      } else {
        addLog(`${source.name} usa ${activeAbility.name}`, "skill");
      }
      setActiveAbility(null);
    },
    [activeAbility, selectedTokenId, tokens, addLog, setTokens]
  );

  const handleDiceRoll = useCallback((result: DiceResult) => {
    setDiceHistory((prev) => [result, ...prev]);
    addLog(`Dados: ${result.input} → [${result.rolls.join(",")}] = ${result.total}`, "info");
  }, [addLog]);

  const handleImportCharacter = useCallback((char: VTTCharacter) => {
    const occupied = new Set(tokens.map((t) => `${t.gridX},${t.gridY}`));
    let gx = char.gridX, gy = char.gridY;
    while (occupied.has(`${gx},${gy}`)) { gx = (gx + 1) % GRID_COLS; if (gx === 0) gy = (gy + 1) % GRID_ROWS; }
    const before = currentSnapshot();
    const nextTokens = [...tokens, { ...char, gridX: gx, gridY: gy }];
    setTokens(nextTokens);
    recordTableAction(`Importar ${char.name}`, before, { ...before, tokens: nextTokens });
    addLog(`Ficha importada: ${char.name}`, "success");
    toast({ title: "Ficha importada", description: `${char.name} adicionado ao mapa` });
  }, [tokens, addLog, currentSnapshot, recordTableAction, setTokens]);

  const handleServerSimulation = useCallback(() => {
    const monster = tokens.find((t) => t.id === "rei-medo");
    const hero = tokens.find((t) => t.id !== "rei-medo");
    if (!monster || !hero) { addLog("[Rede] Sem entidades suficientes.", "error"); return; }
    addLog("[Rede] Recebendo ação do Mestre...", "info");
    setTimeout(() => {
      const dx = hero.gridX > monster.gridX ? 1 : hero.gridX < monster.gridX ? -1 : 0;
      const dy = hero.gridY > monster.gridY ? 1 : hero.gridY < monster.gridY ? -1 : 0;
      const before = currentSnapshot();
      const nextTokens = tokens.map((t) => t.id === monster.id ? { ...t, gridX: t.gridX + dx, gridY: t.gridY + dy } : t);
      setTokens(nextTokens);
      recordTableAction(`[Servidor] Mover ${monster.name}`, before, { ...before, tokens: nextTokens });
      addLog(`[Rede] Mestre moveu ${monster.name}.`, "info");
      setTimeout(() => {
        const result = rollDice("3d8+5", `${monster.name} → Garras da Sombra`);
        if (result) {
          setDiceHistory((prev) => [result, ...prev]);
          setTokens((prev) => prev.map((t) => t.id === hero.id ? { ...t, hp: Math.max(0, t.hp - result.total) } : t));
          addLog(`[Rede] ☠️ ${monster.name} atacou ${hero.name} por ${result.total} de dano!`, "error");
        }
      }, 800);
    }, 500);
  }, [tokens, addLog, currentSnapshot, recordTableAction, setTokens]);

  // === Phase 8: Turn system ===
  const handleRollInitiative = useCallback(() => {
    const order: TurnEntry[] = tokens
      .map((t) => {
        const dexMod = t.attributes.find((a) => a.name === "Destreza")?.mod ?? 0;
        const roll = Math.floor(Math.random() * 20) + 1 + dexMod;
        return { tokenId: t.id, initiative: roll };
      })
      .sort((a, b) => b.initiative - a.initiative);
    setTurnOrder(order);
    setActiveTurnIndex(0);
    setInCombat(true);
    addLog(`⚔️ Combate iniciado! Iniciativa rolada para ${order.length} tokens.`, "skill");
    const first = tokens.find((t) => t.id === order[0].tokenId);
    if (first) addLog(`Turno de ${first.name} (Iniciativa: ${order[0].initiative})`, "info");
  }, [tokens, addLog]);

  const handleNextTurn = useCallback(() => {
    if (!inCombat || turnOrder.length === 0) return;
    const next = (activeTurnIndex + 1) % turnOrder.length;
    setActiveTurnIndex(next);
    const token = tokens.find((t) => t.id === turnOrder[next].tokenId);
    if (token) addLog(`Turno de ${token.name} (Iniciativa: ${turnOrder[next].initiative})`, "info");
  }, [inCombat, turnOrder, activeTurnIndex, tokens, addLog]);

  const handleEndCombat = useCallback(() => {
    setInCombat(false);
    setTurnOrder([]);
    setActiveTurnIndex(0);
    addLog("Combate encerrado.", "info");
  }, [addLog]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (e.code === "Space" && inCombat) { e.preventDefault(); handleNextTurn(); }
      if (e.key === "h" || e.key === "H") setHubOpen((v) => !v);
      if (e.key === "Escape") {
        setHubOpen(false);
        setCutscene(null);
        setActiveAbility(null);
        setShowMovePanel(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [inCombat, handleNextTurn]);

  // === Phase 10: Wall editing ===
  const handleWallPoint = useCallback((gx: number, gy: number) => {
    if (!pendingWallStart) {
      setPendingWallStart({ x: gx, y: gy });
      addLog(`Parede: primeiro ponto em (${gx},${gy})`, "info");
    } else {
      const newWall: Wall = {
        id: `wall-${Date.now()}`,
        x1: pendingWallStart.x, y1: pendingWallStart.y,
        x2: gx, y2: gy,
        type: "solid",
      };
      const before = currentSnapshot();
      const nextWalls = [...walls, newWall];
      setWalls(nextWalls);
      const after: TableSnapshot = { ...before, walls: nextWalls, visual: { ...before.visual, pendingWallStart: null } };
      recordTableAction("Criar barreira", before, after);
      setPendingWallStart(null);
      addLog(`Parede criada de (${newWall.x1},${newWall.y1}) a (${newWall.x2},${newWall.y2})`, "success");
    }
  }, [pendingWallStart, addLog, currentSnapshot, recordTableAction, setWalls, walls]);

  const handleClearWalls = useCallback(() => {
    const before = currentSnapshot();
    const after: TableSnapshot = { ...before, walls: [], visual: { ...before.visual, pendingWallStart: null } };
    setWalls([]);
    setPendingWallStart(null);
    recordTableAction("Limpar barreiras", before, after);
    addLog("Todas as paredes removidas.", "info");
  }, [addLog, currentSnapshot, recordTableAction, setWalls]);

  const handleToggleDoor = useCallback((id: string) => {
    const before = currentSnapshot();
    const nextWalls = walls.map((w) => w.id === id ? { ...w, open: !w.open } : w);
    setWalls(nextWalls);
    recordTableAction("Alterar porta", before, { ...before, walls: nextWalls });
  }, [currentSnapshot, recordTableAction, setWalls, walls]);

  const toggleFogWithHistory = useCallback(() => {
    const before = currentSnapshot();
    const nextFog = !fogEnabled;
    setFogEnabled(nextFog);
    recordTableAction(nextFog ? "Ativar fog" : "Desativar fog", before, { ...before, visual: { ...before.visual, fogEnabled: nextFog } });
  }, [currentSnapshot, fogEnabled, recordTableAction]);

  const toggleTiltWithHistory = useCallback(() => {
    const before = currentSnapshot();
    const nextTilt = tilt3d > 0 ? 0 : 52;
    setTilt3d(nextTilt);
    recordTableAction(nextTilt > 0 ? "Vista 3D" : "Vista topo", before, { ...before, visual: { ...before.visual, tilt3d: nextTilt } });
  }, [currentSnapshot, recordTableAction, tilt3d]);

  // === Phase 11: Demo cutscene ===
  const handleTriggerCutscene = useCallback(() => {
    setCutscene({
      id: "demo",
      title: "O Julgamento de Samuel",
      narration:
        "O Rei do Medo apresenta as acusações. Samuel não nega, mas recusa a condenação. O Lótus Negro da Morte e o sangue cobrem seus ombros — então o Justo Renovo se levanta. A balança para no centro.",
    });
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden relative">
      {/* Ambient particles behind everything */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <VeilParticles density={28} />
      </div>

      {/* Toolbar */}
      <div className="h-14 flex items-center px-4 gap-2 shrink-0 relative z-20 border-b border-border/60 bg-[hsl(240_18%_4%_/_0.82)] backdrop-blur-xl shadow-[0_10px_30px_-20px_hsl(285_80%_60%/0.8)]">
        <Link to="/" className="p-1.5 rounded hover:bg-muted transition-colors">
          <Home className="w-4 h-4 text-muted-foreground" />
        </Link>
        <div className="w-px h-6 bg-border" />
        <div className="flex flex-col leading-tight">
          <span className="font-display text-sm font-black tracking-[0.18em] text-mystic-gradient">HERANÇA DO VÉU</span>
          <span className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">Lysglu RPG · v3</span>
        </div>
        <select
          value={sceneId}
          onChange={(e) => { setSceneId(e.target.value); addLog(`Cenário: ${vttScenes.find(s=>s.id===e.target.value)?.name}`, "info"); }}
          className="ml-3 bg-[hsl(240_14%_5%)] border border-veil/30 rounded px-2 py-1 text-[10px] font-hud text-veil-glow focus:outline-none focus:ring-1 focus:ring-veil"
          title="Cenário"
        >
          {vttScenes.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <div className="flex-1" />

        <TurnTracker
          inCombat={inCombat}
          order={turnOrder}
          activeIndex={activeTurnIndex}
          tokens={tokens}
          onRollInitiative={handleRollInitiative}
          onNextTurn={handleNextTurn}
          onEndCombat={handleEndCombat}
        />

        <button
          onClick={openTacticalCombat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blood/20 text-blood-glow border border-blood/40 text-[10px] font-display font-black tracking-[0.15em] hover:bg-blood/30 hover:shadow-[0_0_20px_hsl(var(--blood-glow)/0.6)] transition-all"
          title="Combate Tático (FF/Ragnarok)"
        >
          <Swords className="w-3.5 h-3.5" /> COMBATE
        </button>


        {selectedTokenId && (
          <button
            onClick={() => { setShowMovePanel(true); setActiveAbility(null); setDrawerOpen(false); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-life/10 text-life border border-life/30 text-[10px] font-display font-bold tracking-[0.1em] hover:bg-life/20 transition-colors"
          >
            <Move className="w-3 h-3" /> MOVER
          </button>
        )}
        {/* Grupo: ferramentas do mestre */}
        <div className="flex items-center gap-0.5 rounded-lg border border-border/60 bg-muted/20 p-0.5">
          <button onClick={() => setHubOpen(true)} className="p-1.5 rounded-md hover:bg-veil/15 text-veil-glow transition-colors" title="Dossiê (H)">
            <BookOpen className="w-4 h-4" />
          </button>
          <button onClick={handleTriggerCutscene} className="p-1.5 rounded-md hover:bg-gold/15 text-gold transition-colors" title="Cutscene">
            <Film className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDice(!showDice)}
            className={`p-1.5 rounded-md transition-colors ${showDice ? "bg-flame/20 text-flame" : "hover:bg-muted/60 text-muted-foreground"}`}
            title="Dados"
          >
            <Dices className="w-4 h-4" />
          </button>
        </div>

        {/* Grupo: visão da interface */}
        <div className="flex items-center gap-0.5 rounded-lg border border-border/60 bg-muted/20 p-0.5">
          <button
            onClick={() => setHudVisible((v) => !v)}
            className={`p-1.5 rounded-md transition-colors ${hudVisible ? "hover:bg-muted/60 text-muted-foreground" : "bg-veil/20 text-veil-glow"}`}
            title={hudVisible ? "Ocultar HUD" : "Mostrar HUD"}
          >
            {hudVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setSidePanelOpen((v) => !v)}
            className="p-1.5 rounded-md hover:bg-muted/60 text-muted-foreground transition-colors"
            title={sidePanelOpen ? "Recolher painel" : "Abrir painel"}
          >
            {sidePanelOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              if (confirm("Resetar sessão?")) { clearLysgluPersistence(); window.location.reload(); }
            }}
            className="p-1.5 rounded-md hover:bg-muted/60 text-muted-foreground transition-colors"
            title="Resetar sessão"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 relative">
          <MapCanvas
            tokens={tokens}
            selectedTokenId={selectedTokenId}
            activeAbility={activeAbility}
            moveDistance={moveDistance}
            onSelectToken={handleSelectToken}
            onMoveToken={handleMoveToken}
            onTargetCell={handleTargetCell}
            gridCols={GRID_COLS}
            gridRows={GRID_ROWS}
            camera={camera}
            walls={walls}
            fogEnabled={fogEnabled}
            wallEditing={wallEditing}
            pendingWallStart={pendingWallStart}
            onWallPoint={handleWallPoint}
            activeTurnTokenId={activeTurnTokenId}
            visionRangeMeters={VISION_RANGE_M}
            sceneImageUrl={activeScene.imageUrl}
            tilt3d={tilt3d}
            onViewportSize={handleViewportSize}
            onCameraChange={setCamera}
            debug={debugPick}
          />

          {/* Dock flutuante de câmera */}
          <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-1 rounded-xl border border-border/60 bg-[hsl(240_18%_4%_/_0.75)] backdrop-blur-md p-1 shadow-[0_16px_40px_-16px_hsl(240_60%_2%/0.9)]">
            <button onClick={undoTableAction} disabled={undoHistory.length === 0} className="p-2 rounded-lg hover:bg-gold/15 text-muted-foreground hover:text-gold transition-colors disabled:opacity-30 disabled:hover:bg-transparent" title="Desfazer ação da mesa">
              <Undo2 className="w-4 h-4" />
            </button>
            <button onClick={redoTableAction} disabled={redoHistory.length === 0} className="p-2 rounded-lg hover:bg-gold/15 text-muted-foreground hover:text-gold transition-colors disabled:opacity-30 disabled:hover:bg-transparent" title="Refazer ação da mesa">
              <Redo2 className="w-4 h-4" />
            </button>
            <div className="h-px mx-1 bg-border/60" />
            <button onClick={() => zoomAtCenter(1.2)} className="p-2 rounded-lg hover:bg-veil/15 text-muted-foreground hover:text-veil-glow transition-colors" title="Aproximar">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={() => zoomAtCenter(1 / 1.2)} className="p-2 rounded-lg hover:bg-veil/15 text-muted-foreground hover:text-veil-glow transition-colors" title="Afastar">
              <ZoomOut className="w-4 h-4" />
            </button>
            <div className="h-px mx-1 bg-border/60" />
            <button
              onClick={toggleTiltWithHistory}
              className={`p-2 rounded-lg transition-colors font-hud text-[9px] font-bold tracking-widest ${
                tilt3d > 0 ? "bg-veil/25 text-veil-glow" : "text-muted-foreground hover:bg-veil/15 hover:text-veil-glow"
              }`}
              title={tilt3d > 0 ? "Vista de topo" : "Vista 3D da mesa"}
            >
              3D
            </button>
            <div className="h-px mx-1 bg-border/60" />
            <button
              onClick={() => setDebugPick((d) => !d)}
              className={`p-2 rounded-lg transition-colors font-hud text-[9px] font-bold tracking-widest ${
                debugPick ? "bg-gold/25 text-gold" : "text-muted-foreground hover:bg-gold/15 hover:text-gold"
              }`}
              title="Modo de diagnóstico: raio, plano de arraste, formas e camadas"
            >
              DBG
            </button>
            <div className="h-px mx-1 bg-border/60" />
            {selectedTokenId && (
              <>
                <button onClick={() => rotateSelectedToken(45)} className="p-2 rounded-lg hover:bg-life/15 text-muted-foreground hover:text-life transition-colors" title="Rotacionar token selecionado">
                  <RotateCw className="w-4 h-4" />
                </button>
                <button onClick={() => shiftSelectedLayer(1)} className="p-2 rounded-lg hover:bg-gold/15 text-muted-foreground hover:text-gold transition-colors font-display text-[10px] font-bold" title="Subir camada">
                  C+
                </button>
                <button onClick={() => shiftSelectedLayer(-1)} className="p-2 rounded-lg hover:bg-gold/15 text-muted-foreground hover:text-gold transition-colors font-display text-[10px] font-bold" title="Descer camada">
                  C−
                </button>
              </>
            )}
            <button onClick={fitToView} className="p-2 rounded-lg hover:bg-gold/15 text-muted-foreground hover:text-gold transition-colors" title="Enquadrar mesa">

              <Maximize className="w-4 h-4" />
            </button>
            <span className="text-center font-hud text-[8px] tabular-nums text-muted-foreground/80 pb-0.5">
              {Math.round(camera.zoom * 100)}%
            </span>
          </div>


          {/* Dica de navegação da mesa */}
          <div className="absolute bottom-4 left-4 z-10 pointer-events-none rounded-full border border-border/50 bg-[hsl(240_18%_4%_/_0.7)] backdrop-blur-md px-3 py-1.5 font-hud text-[9px] tracking-[0.16em] uppercase text-muted-foreground/80">
            Roda = zoom · botão direito = arrastar
          </div>


          <AnimatePresence>
            {showMovePanel && selectedTokenId && (
              <MovePanel
                activeDistance={moveDistance}
                onSelectDistance={setMoveDistance}
                onCancel={() => { setShowMovePanel(false); setMoveDistance(null); }}
              />
            )}
          </AnimatePresence>

          {activeAbility && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-card border border-flame/30 rounded-lg px-4 py-2 z-20">
              <span className="text-xs font-display text-flame font-bold">
                🎯 {activeAbility.name} — Clique no alvo (alcance: {activeAbility.range}m)
              </span>
            </div>
          )}

          <AnimatePresence>
            {selectedToken && (
              <BottomDrawer
                character={selectedToken}
                isOpen={drawerOpen}
                onToggle={() => setDrawerOpen((p) => !p)}
                onClose={() => handleSelectToken(null)}
                onUseAbility={handleUseAbility}
                activeAbility={activeAbility}
              />
            )}
          </AnimatePresence>

          {bossToken && <BossBar boss={bossToken} offset={bossCardOffset} onOffsetChange={setBossCardOffset} />}
          {selectedToken && !drawerOpen && (
            <AbilityHotbar character={selectedToken} activeAbility={activeAbility} onUse={handleUseAbility} />
          )}
          <div className="absolute inset-0 pointer-events-none vignette" />
        </div>
        {sidePanelOpen && (
          <div className="w-80 shrink-0 flex flex-col overflow-hidden border-l border-border/60 bg-[hsl(240_18%_4%_/_0.86)] backdrop-blur-xl">
            {/* Abas do painel do Mestre */}
            <div className="flex shrink-0 border-b border-border">
              {([
                { id: "mesa", label: "Mesa" },
                { id: "audio", label: "Áudio" },
                { id: "log", label: "Log" },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSideTab(tab.id)}
                  className={`flex-1 py-2 font-display text-[10px] font-black tracking-[0.2em] uppercase transition-colors ${
                    sideTab === tab.id
                      ? "text-gold bg-gold/10 border-b-2 border-gold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-0 flex flex-col overflow-y-auto scrollbar-thin">
              {sideTab === "mesa" && (
                <>
                  <div className="p-2 space-y-2 border-b border-border">
                    <ImportPanel onImport={handleImportCharacter} />
                    <button
                      onClick={handleServerSimulation}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-[11px] font-display font-bold bg-veil/10 text-veil border border-veil/20 hover:bg-veil/20 transition-colors"
                    >
                      <Skull className="w-3.5 h-3.5" /> [Servidor] Mover Monstro
                    </button>
                    <AIScenePanel sceneName={activeScene.name} onApply={applyGeneratedScene} onLog={addLog} />
                    <LayoutManager
                      layouts={sceneLayouts}
                      currentSceneName={activeScene.name}
                      snapshot={currentSnapshot()}
                      onSave={persistLayout}
                      onLoad={loadLayout}
                      onDelete={deleteLayout}
                    />
                  </div>
                  <div className="p-2">
                    <WallEditor
                      walls={walls}
                      fogEnabled={fogEnabled}
                      editing={wallEditing}
                      pendingStart={pendingWallStart}
                      onToggleFog={() => setFogEnabled((v) => !v)}
                      onToggleEdit={() => { setWallEditing((v) => !v); setPendingWallStart(null); }}
                      onClear={handleClearWalls}
                      onToggleDoor={handleToggleDoor}
                    />
                  </div>
                </>
              )}

              {sideTab === "audio" && (
                <>
                  <div className="p-2 border-b border-border">
                    <SoundboardPanel />
                  </div>
                  <div className="p-2">
                    <VoicePanel />
                  </div>
                </>
              )}

              {sideTab === "log" && (
                <div className="flex-1 min-h-0 flex flex-col">
                  <ActionLog entries={logEntries} />
                </div>
              )}
            </div>

            <AnimatePresence>
              {showDice && (
                <div className="border-t border-border h-[40%] shrink-0">
                  <DiceRoller history={diceHistory} onRoll={handleDiceRoll} />
                </div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>


      {/* Phase 11: Cutscene overlay */}
      <CutsceneOverlay cutscene={cutscene} onClose={() => setCutscene(null)} />

      {/* Phase 12: Campaign Hub */}
      <CampaignHub
        isOpen={hubOpen}
        onClose={() => setHubOpen(false)}
        onClueAdded={(clue) => addLog(`🔍 NOVA PISTA: ${clue.title}`, "skill")}
      />

      {/* v3: Tactical turn-based combat (FF/Ragnarok) */}
      <TurnBattleOverlay
        isOpen={tacticalOpen}
        tokens={tokens}
        setTokens={setTokens}
        sceneImageUrl={activeScene.imageUrl}
        sceneId={activeScene.id}
        sceneName={activeScene.name}
        onClose={() => setTacticalOpen(false)}
        onLog={addLog}
        onRestart={onRestart ? () => { setTacticalOpen(false); onRestart(); } : undefined}
        onAdvance={(nextId) => {
          // Mark current scene as completed (campaign progress save).
          setCompletedEpisodes((prev) => prev.includes(activeScene.id) ? prev : [...prev, activeScene.id]);
          if (!nextId) { addLog("🏆 Campanha concluída — Ato Final.", "success"); return; }
          // Heal squad to full and load next episode/scene
          setTokens((prev) => prev.map((t) => ({ ...t, hp: t.maxHp })));
          setSceneId(nextId);
          const next = vttScenes.find((s) => s.id === nextId);
          addLog(`▶ Avançando para: ${next?.name ?? nextId} (${completedEpisodes.length + 1} concluídos)`, "skill");
          setTimeout(() => setTacticalOpen(true), 800);
        }}
      />

      {/* HUD diegético v4 — coluna recolhível no canto superior esquerdo */}
      {!tacticalOpen && hudVisible && (
        <div className="absolute top-16 left-3 z-30 flex flex-col gap-2 pointer-events-auto scale-[0.92] origin-top-left">

          <MiniMap tokens={tokens} cols={GRID_COLS} rows={GRID_ROWS} corruption={hud.corruption} />
          <EmotionMeters fear={hud.fear} corruption={hud.corruption} empathy={hud.empathy} compact />
          <WeaponSwitcher slot={hud.weaponSlot} onChange={setWeapon} />
          <StyleRankDisplay score={hud.styleScore} />
        </div>
      )}
    </div>
  );
};

export default VTTLayout;
