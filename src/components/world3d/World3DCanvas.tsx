import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, useProgress } from "@react-three/drei";
import * as THREE from "three";
import { vttCharacters } from "@/data/vtt-characters";
import { characterModels, fallbackModel, world3DMaps, WORLD_HALF } from "@/data/world3d-maps";
import { MapLayers } from "./MapLayers";
import { Npc, Player, StandeeNpc, type PlayerControls } from "./Characters";

const GRID_W = 16, GRID_H = 12;
export const toWorld = (gx: number, gy: number): [number, number] => [
  ((gx + 0.5) / GRID_W - 0.5) * (WORLD_HALF * 1.6),
  ((gy + 0.5) / GRID_H - 0.5) * (WORLD_HALF * 1.6),
];

export function npcPosition(c: { side?: string; gridX: number; gridY: number }): [number, number] {
  return c.side === "enemy" ? [0, -6] : toWorld(c.gridX, c.gridY);
}

function Loader() {
  const { progress } = useProgress();
  return <Html center><div className="font-display text-sm text-foreground">{Math.round(progress)}%</div></Html>;
}

const _target = new THREE.Vector3();
const _look = new THREE.Vector3();

function ThirdPersonCamera({ playerRef, controls }: { playerRef: React.RefObject<THREE.Group>; controls: PlayerControls & { pitch: { current: number }; dist: { current: number } } }) {
  useFrame(({ camera }, raw) => {
    const p = playerRef.current;
    if (!p) return;
    const dt = Math.min(raw, 0.05);
    const k = controls.keys;
    if (k.has("KeyQ")) controls.yaw.current += 1.8 * dt;
    if (k.has("KeyE")) controls.yaw.current -= 1.8 * dt;
    const yaw = controls.yaw.current, pitch = controls.pitch.current, d = controls.dist.current;
    _target.set(
      p.position.x + Math.sin(yaw) * Math.cos(pitch) * d,
      p.position.y + 1.4 + Math.sin(pitch) * d,
      p.position.z + Math.cos(yaw) * Math.cos(pitch) * d,
    );
    camera.position.lerp(_target, 1 - Math.exp(-8 * dt));
    _look.set(p.position.x, p.position.y + 1.3, p.position.z);
    camera.lookAt(_look);
  });
  return null;
}

export default function World3DCanvas({ sceneId, heroId, onMove }: { sceneId: string; heroId: string; onMove?: (x: number, z: number) => void }) {
  const map = world3DMaps[sceneId] ?? world3DMaps.biblioteca;
  const playerRef = useRef<THREE.Group>(null);
  const controls = useMemo(() => ({
    keys: new Set<string>(),
    yaw: { current: 0 },
    pitch: { current: 0.42 },
    dist: { current: 7 },
  }), []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { controls.keys.add(e.code); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault(); };
    const up = (e: KeyboardEvent) => controls.keys.delete(e.code);
    const blur = () => controls.keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); };
  }, [controls]);

  const drag = useRef<{ x: number; y: number } | null>(null);
  const hero = vttCharacters.find((c) => c.id === heroId) ?? vttCharacters[0];
  const others = vttCharacters.filter((c) => c.id !== hero.id);

  return (
    <div
      className="absolute inset-0 touch-none"
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        controls.yaw.current -= (e.clientX - drag.current.x) * 0.006;
        controls.pitch.current = THREE.MathUtils.clamp(controls.pitch.current + (e.clientY - drag.current.y) * 0.004, 0.1, 1.2);
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => { drag.current = null; }}
      onWheel={(e) => { controls.dist.current = THREE.MathUtils.clamp(controls.dist.current + e.deltaY * 0.01, 3.5, 14); }}
    >
      <Canvas shadows dpr={[1, 1.75]} camera={{ fov: 55, position: [0, 6, 10], near: 0.1, far: 200 }}>
        <MapLayers map={map} />
        <Suspense fallback={<Loader />}>
          <Player
            key={`${hero.id}-${sceneId}`}
            url={characterModels[hero.id] ?? fallbackModel}
            standee={hero.standeeUrl}
            name={hero.name.split(" ")[0]}
            color={hero.color}
            start={[0, 6]}
            obstacles={map.props}
            controls={controls}
            playerRef={playerRef}
            onMove={onMove}
          />
          {others.map((c) => {
            const enemy = c.side === "enemy";
            const pos = npcPosition(c);
            if (c.standeeUrl) return <StandeeNpc key={c.id} url={c.standeeUrl} name={c.name.split(" ")[0]} color={c.color} position={pos} />;
            return (
              <Npc
                key={c.id}
                url={characterModels[c.id] ?? fallbackModel}
                name={c.name.split(" ")[0]}
                color={c.color}
                position={pos}
                enemy={enemy}
                playerRef={playerRef}
              />
            );
          })}
        </Suspense>
        <ThirdPersonCamera playerRef={playerRef} controls={controls} />
      </Canvas>
    </div>
  );
}
