import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VTTAbility, VTTCharacter } from "@/data/vtt-characters";
import { type Wall, isBlocked } from "@/data/vtt-walls";
import { CELL } from "./canvas/imageCache";
import { drawSceneAndGrid } from "./canvas/drawScene";
import { drawTokens, stepTokenAnimations, syncTokenPositions, type AnimMap } from "./canvas/drawTokens";
import { drawWalls, drawWallPreview } from "./canvas/drawWalls";
import { drawFog } from "./canvas/drawFog";
import { drawRangeOverlay } from "./canvas/drawRange";
import { LAYER, buildTokenShapes, pickTop, type PickHit } from "./canvas/hitTest";
import { drawDebugOverlay, drawTokenHover, drawWallHover } from "./canvas/drawDebug";

interface MapCanvasProps {
  tokens: VTTCharacter[];
  selectedTokenId: string | null;
  activeAbility: VTTAbility | null;
  moveDistance: number | null;
  onSelectToken: (id: string | null) => void;
  onMoveToken: (id: string, gx: number, gy: number) => void;
  onTargetCell: (gx: number, gy: number) => void;
  gridCols: number;
  gridRows: number;
  camera: { x: number; y: number; zoom: number };
  walls: Wall[];
  fogEnabled: boolean;
  wallEditing: boolean;
  pendingWallStart: { x: number; y: number } | null;
  onWallPoint: (gx: number, gy: number) => void;
  activeTurnTokenId: string | null;
  visionRangeMeters: number;
  sceneImageUrl?: string;
  /** Inclinação 3D da mesa em graus (0 = topo puro). */
  tilt3d?: number;
  /** Reporta o tamanho útil da mesa (para enquadramento automático). */
  onViewportSize?: (w: number, h: number) => void;
  /** Permite arrastar (pan) e zoom com a roda do mouse. */
  onCameraChange?: (next: { x: number; y: number; zoom: number }) => void;
  /** Modo de diagnóstico: mostra raio, plano de arraste, formas e camadas. */
  debug?: boolean;
}


const FRAME_BUDGET_MS = 1000 / 30;

const PERSPECTIVE = 1400;

const TILT_DURATION = 900;
const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

const MapCanvas = ({
  tokens, selectedTokenId, activeAbility, moveDistance,
  onSelectToken, onMoveToken, onTargetCell,
  gridCols, gridRows, camera,
  walls, fogEnabled, wallEditing, pendingWallStart, onWallPoint,
  activeTurnTokenId, visionRangeMeters, sceneImageUrl, tilt3d = 0, onViewportSize, onCameraChange,
  debug = false,
}: MapCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const animRef = useRef<AnimMap>({});
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const visibleRef = useRef(true);
  const drawRef = useRef<() => void>(() => {});

  // Objeto sob o cursor (mesmo hit-test com profundidade usado no clique).
  const [hover, setHover] = useState<PickHit | null>(null);
  const hoverKeyRef = useRef<string | null>(null);


  // Inclinação animada (2D ⇄ 3D) com easing — usada no render e no hit-test.
  const [tilt, setTilt] = useState(tilt3d);
  const tiltRafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = tilt;
    const to = tilt3d;
    if (Math.abs(to - from) < 0.01) { setTilt(to); return; }
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / TILT_DURATION);
      setTilt(from + (to - from) * easeInOutCubic(p));
      if (p < 1) tiltRafRef.current = requestAnimationFrame(tick);
    };
    tiltRafRef.current = requestAnimationFrame(tick);
    return () => { if (tiltRafRef.current) cancelAnimationFrame(tiltRafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tilt3d]);

  /** Converte um ponto da tela em coordenadas do canvas, desfazendo o tilt 3D. */
  const unproject = useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const sx = clientX - rect.left, sy = clientY - rect.top;
    if (!tilt) return { x: sx, y: sy };
    const cx = rect.width / 2, cy = rect.height / 2;
    const dx = sx - cx, dy = sy - cy;
    const a = (tilt * Math.PI) / 180;
    const uy = (dy * PERSPECTIVE) / (PERSPECTIVE * Math.cos(a) + dy * Math.sin(a));
    const scale = PERSPECTIVE / (PERSPECTIVE - uy * Math.sin(a));
    return { x: cx + dx / scale, y: cy + uy };
  }, [tilt]);

  // Sync target positions when tokens change.
  useEffect(() => { syncTokenPositions(tokens, animRef.current); }, [tokens]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // um único loop: cancela o frame pendente antes de redesenhar
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const w = canvas.width, h = canvas.height;
    const z = camera.zoom;
    const mouse = mouseRef.current;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(camera.x, camera.y);
    ctx.scale(z, z);

    drawSceneAndGrid(ctx, gridCols, gridRows, sceneImageUrl, () => drawRef.current());

    // Range overlay (selected + move/ability mode)
    const anim = animRef.current;
    const selected = selectedTokenId ? tokens.find((t) => t.id === selectedTokenId) : null;
    const selPos = selected ? anim[selected.id] : null;
    if (selPos && !wallEditing) {
      const range = activeAbility ? activeAbility.range : moveDistance;
      if (range !== null && range !== undefined) {
        const mgx = (mouse.x - camera.x) / z;
        const mgy = (mouse.y - camera.y) / z;
        drawRangeOverlay(ctx, selPos.x, selPos.y, range, activeAbility, mgx, mgy);
      }
    }

    let needsAnim = stepTokenAnimations(tokens, anim);
    const shapes = buildTokenShapes(tokens, anim, tilt);

    // Realce de hover (por profundidade) antes do token, para virar contorno.
    if (hover?.kind === "token") {
      const hs = shapes.find((s) => s.id === hover.id);
      if (hs) drawTokenHover(ctx, hs, hover.layer);
    }
    if (hover?.kind === "wall") {
      const hw = walls.find((w) => w.id === hover.id);
      if (hw) drawWallHover(ctx, hw);
    }

    needsAnim = drawTokens(ctx, tokens, anim, selectedTokenId, activeTurnTokenId, tilt) || needsAnim;

    drawWalls(ctx, walls);
    if (wallEditing && pendingWallStart) {
      const mgx = (mouse.x - camera.x) / z;
      const mgy = (mouse.y - camera.y) / z;
      drawWallPreview(ctx, pendingWallStart, mgx, mgy);
    }

    if (fogEnabled) drawFog(ctx, gridCols, gridRows, tokens, anim, visionRangeMeters);

    if (debug) {
      const td = tokenDragRef.current;
      drawDebugOverlay(
        ctx,
        {
          pointer: { x: (mouse.x - camera.x) / z, y: (mouse.y - camera.y) / z },
          hit: hover,
          shapes,
          dragPlane: td
            ? { x: td.freeX, y: td.freeY, offX: td.offX, offY: td.offY, snapX: td.gx * CELL + 1, snapY: td.gy * CELL + 1 }
            : null,
          tilt,
          activeLayers: [
            "TOKEN_BODY", "TOKEN_BASE", wallEditing ? "WALL" : "WALL(off)",
            "SCENE(static, ignorado)",
          ],
        },
        z,
      );
    }

    ctx.restore();

    if (needsAnim && visibleRef.current) {
      rafRef.current = requestAnimationFrame((ts) => {
        if (ts - lastFrameRef.current < FRAME_BUDGET_MS) {
          rafRef.current = requestAnimationFrame(() => { lastFrameRef.current = performance.now(); drawRef.current(); });
        } else {
          lastFrameRef.current = ts;
          drawRef.current();
        }
      });
    }
  }, [tokens, selectedTokenId, moveDistance, activeAbility, camera, gridCols, gridRows, walls, fogEnabled, wallEditing, pendingWallStart, activeTurnTokenId, visionRangeMeters, sceneImageUrl, tilt, hover, debug]);


  useEffect(() => { drawRef.current = draw; }, [draw]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ro = new ResizeObserver(() => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      onViewportSize?.(container.clientWidth, container.clientHeight);
      draw();
    });
    ro.observe(container);
    onViewportSize?.(container.clientWidth, container.clientHeight);
    return () => ro.disconnect();
  }, [draw, onViewportSize]);

  // Zoom com a roda do mouse, ancorado no cursor.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !onCameraChange) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { x: sx, y: sy } = unproject(e.clientX, e.clientY);
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const zoom = Math.min(3, Math.max(0.3, camera.zoom * Math.exp(-dy * 0.0015)));
      const k = zoom / camera.zoom;
      onCameraChange({ x: sx - (sx - camera.x) * k, y: sy - (sy - camera.y) * k, zoom });
    };
    container.addEventListener("wheel", onWheel, { passive: false });
    return () => container.removeEventListener("wheel", onWheel);
  }, [camera, onCameraChange, unproject]);



  useEffect(() => {
    draw();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [draw]);

  useEffect(() => {
    const onVis = () => {
      visibleRef.current = !document.hidden;
      if (visibleRef.current) drawRef.current();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const screenToGrid = useCallback(
    (sx: number, sy: number) => ({
      gx: Math.floor((sx - camera.x) / (CELL * camera.zoom)),
      gy: Math.floor((sy - camera.y) / (CELL * camera.zoom)),
    }),
    [camera]
  );

  /** Ponto de tela → coordenadas de cena (o "plano de apoio" da mesa). */
  const toScene = useCallback(
    (sx: number, sy: number) => ({ x: (sx - camera.x) / camera.zoom, y: (sy - camera.y) / camera.zoom }),
    [camera]
  );

  const dragRef = useRef<{ sx: number; sy: number; cx: number; cy: number; moved: boolean } | null>(null);
  /** Arraste de token: plano de apoio no chão + offset de pega + célula com snap. */
  const tokenDragRef = useRef<{
    id: string; offX: number; offY: number; moved: boolean; pointerId: number;
    freeX: number; freeY: number; gx: number; gy: number;
  } | null>(null);

  const ignoredLayers = useMemo(
    () => (wallEditing ? [] : [LAYER.WALL]),
    [wallEditing],
  );

  const pickAt = useCallback(
    (clientX: number, clientY: number) => {
      const { x: sx, y: sy } = unproject(clientX, clientY);
      const p = toScene(sx, sy);
      return pickTop(p.x, p.y, {
        tokenShapes: buildTokenShapes(tokens, animRef.current, tilt),
        walls,
        // Barreiras só são interativas no editor; cenário/grid nunca entram.
        ignoreLayers: ignoredLayers,
        wallTolerance: 7 / Math.max(0.3, camera.zoom),
      });
    },
    [tokens, tilt, walls, ignoredLayers, unproject, toScene, camera.zoom]
  );

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    const isTouch = e.pointerType !== "mouse";
    // Bloqueia gestos do navegador (scroll/zoom/long-press) no toque.
    if (isTouch) e.preventDefault();

    const hit = (e.button === 0 || isTouch) ? pickAt(e.clientX, e.clientY) : null;
    const canGrab = hit?.kind === "token" && !wallEditing && !activeAbility && moveDistance === null;

    if (canGrab && hit) {
      const { x: sx, y: sy } = unproject(e.clientX, e.clientY);
      const p = toScene(sx, sy);
      tokenDragRef.current = {
        id: hit.id,
        offX: hit.groundX - p.x,
        offY: hit.groundY - p.y,
        moved: false,
        pointerId: e.pointerId,
        freeX: hit.groundX, freeY: hit.groundY,
        gx: Math.floor(hit.groundX / CELL), gy: Math.floor(hit.groundY / CELL),
      };
      // Desacopla o pan/órbita da mesa enquanto o objeto está sendo movido.
      dragRef.current = null;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      onSelectToken(hit.id);
      return;
    }

    // Botão do meio/direito (ou um dedo em área vazia) arrastam a mesa.
    if (e.button === 1 || e.button === 2 || (isTouch && !canGrab)) {
      e.preventDefault();
      dragRef.current = { sx: e.clientX, sy: e.clientY, cx: camera.x, cy: camera.y, moved: false };
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    }
  }, [camera.x, camera.y, wallEditing, activeAbility, moveDistance, pickAt, unproject, toScene, onSelectToken]);

  const releasePointer = useCallback((e?: React.PointerEvent) => {
    if (e) (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    dragRef.current = null;
    tokenDragRef.current = null;
  }, []);

  const commitTokenDrag = useCallback(() => {
    const td = tokenDragRef.current;
    if (!td?.moved) return;
    const source = tokens.find((t) => t.id === td.id);
    if (source && (source.gridX !== td.gx || source.gridY !== td.gy)
      && !isBlocked(walls, source.gridX, source.gridY, td.gx, td.gy, true)) {
      onMoveToken(td.id, td.gx, td.gy);
    } else {
      syncTokenPositions(tokens, animRef.current);
    }
    drawRef.current();
  }, [tokens, walls, onMoveToken]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    commitTokenDrag();
    releasePointer(e);
  }, [commitTokenDrag, releasePointer]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    mouseRef.current = unproject(e.clientX, e.clientY);

    const td = tokenDragRef.current;
    if (td) {
      e.preventDefault();
      const { x: sx, y: sy } = unproject(e.clientX, e.clientY);
      const p = toScene(sx, sy);
      const pos = animRef.current[td.id];
      if (pos) {
        // Mantém o offset de pega e faz snap na célula, com histerese anti-jitter.
        td.freeX = p.x + td.offX;
        td.freeY = p.y + td.offY;
        const cgx = Math.floor(td.freeX / CELL), cgy = Math.floor(td.freeY / CELL);
        const margin = CELL * 0.18;
        const fx = td.freeX - cgx * CELL, fy = td.freeY - cgy * CELL;
        if (cgx !== td.gx && fx > margin && fx < CELL - margin) td.gx = cgx;
        if (cgy !== td.gy && fy > margin && fy < CELL - margin) td.gy = cgy;
        const nx = td.gx * CELL + CELL / 2, ny = td.gy * CELL + CELL / 2;
        if (nx !== pos.x || ny !== pos.y) td.moved = true;
        pos.x = nx; pos.y = ny; pos.targetX = nx; pos.targetY = ny;
        drawRef.current();
      }
      return;
    }

    const drag = dragRef.current;
    if (drag && onCameraChange) {
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      const tiltFix = tilt ? 1 / Math.cos((tilt * Math.PI) / 180) : 1;
      onCameraChange({ x: drag.cx + dx, y: drag.cy + dy * tiltFix, zoom: camera.zoom });
      return;
    }

    // Hover com o mesmo hit-testing por profundidade.
    const hit = pickAt(e.clientX, e.clientY);
    const key = hit ? `${hit.kind}:${hit.id}:${hit.layer}` : null;
    if (key !== hoverKeyRef.current) {
      hoverKeyRef.current = key;
      setHover(hit);
    } else if (debug) {
      drawRef.current();
    }
  }, [camera.zoom, onCameraChange, unproject, toScene, tilt, pickAt, debug]);


  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const { x: sx, y: sy } = unproject(e.clientX, e.clientY);
      const { gx, gy } = screenToGrid(sx, sy);

      if (wallEditing) { onWallPoint(gx, gy); return; }

      // Seleção por profundidade: pega o objeto mais próximo da câmera.
      const hit = pickAt(e.clientX, e.clientY);
      const clickedToken = hit?.kind === "token" ? tokens.find((t) => t.id === hit.id) : undefined;

      if (activeAbility && selectedTokenId) {
        const source = tokens.find((t) => t.id === selectedTokenId);
        const tgx = clickedToken ? clickedToken.gridX : gx;
        const tgy = clickedToken ? clickedToken.gridY : gy;
        if (source && isBlocked(walls, source.gridX, source.gridY, tgx, tgy)) {
          onTargetCell(-1, -1); return;
        }
        onTargetCell(tgx, tgy); return;
      }

      if (moveDistance !== null && selectedTokenId) {
        const source = tokens.find((t) => t.id === selectedTokenId);
        if (source && isBlocked(walls, source.gridX, source.gridY, gx, gy, true)) {
          onMoveToken(selectedTokenId, -1, -1); return;
        }
        onMoveToken(selectedTokenId, gx, gy); return;
      }

      onSelectToken(clickedToken ? clickedToken.id : null);
    },
    [tokens, screenToGrid, unproject, pickAt, activeAbility, selectedTokenId, moveDistance, walls, wallEditing, onSelectToken, onMoveToken, onTargetCell, onWallPoint]
  );

  const cursorClass = hover ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair";

  // Memoize the surface element so it doesn't re-render when only refs change.
  const surface = useMemo(() => (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 touch-none select-none ${cursorClass}`}
      style={{ touchAction: "none" }}
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={releasePointer}
      onPointerLeave={() => { if (!tokenDragRef.current) { hoverKeyRef.current = null; setHover(null); } }}
      onLostPointerCapture={() => { dragRef.current = null; tokenDragRef.current = null; }}
      onContextMenu={(e) => e.preventDefault()}
    />
  ), [cursorClass, handleClick, handlePointerMove, handlePointerDown, handlePointerUp, releasePointer]);




  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden bg-deep">
      <div
        className="absolute inset-0"
        style={{
          transform: tilt
            ? `perspective(${PERSPECTIVE}px) rotateX(${tilt}deg) scale(${1 - (tilt / 52) * 0.06})`
            : undefined,
          transformOrigin: "50% 50%",
          filter: tilt
            ? `drop-shadow(0 ${20 + (tilt / 52) * 26}px ${30 + (tilt / 52) * 34}px hsl(240 60% 2% / ${0.4 + (tilt / 52) * 0.45}))`
            : undefined,
          willChange: "transform",
        }}
      >
        {surface}
      </div>
    </div>
  );
};


export default memo(MapCanvas);
