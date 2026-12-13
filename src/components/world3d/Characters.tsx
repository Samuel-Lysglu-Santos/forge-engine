import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Html, useAnimations, useGLTF, useTexture } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";
import * as THREE from "three";
import { WORLD_HALF, type MapProp } from "@/data/world3d-maps";

const HEIGHT = 1.8;

function useModel(url: string, tint?: string) {
  const { scene, animations } = useGLTF(url);
  const object = useMemo(() => {
    const o = SkeletonUtils.clone(scene);
    const tc = tint ? new THREE.Color(tint) : null;
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      if (tc) {
        const mat = (m.material as THREE.MeshStandardMaterial).clone();
        mat.color = mat.color.clone().lerp(tc, 0.35);
        mat.emissive = tc.clone();
        mat.emissiveIntensity = 0.12;
        m.material = mat;
      }
    });
    const box = new THREE.Box3().setFromObject(o);
    const size = box.getSize(new THREE.Vector3());
    o.scale.setScalar(HEIGHT / (size.y || 1));
    const b2 = new THREE.Box3().setFromObject(o);
    o.position.y -= b2.min.y;
    return o;
  }, [scene, tint]);
  return { object, animations };
}

function useClip(animations: THREE.AnimationClip[], root: React.RefObject<THREE.Group>, name: string) {
  const { actions } = useAnimations(animations, root);
  const current = useRef<string>("");
  useEffect(() => {
    if (current.current === name) return;
    const next = actions[name] ?? actions.idle;
    const prev = actions[current.current];
    next?.reset().fadeIn(0.2).play();
    prev?.fadeOut(0.2);
    current.current = name;
  }, [actions, name]);
  return actions;
}

function Label({ name, color, enemy }: { name: string; color: string; enemy?: boolean }) {
  return (
    <Html position={[0, HEIGHT + 0.45, 0]} center distanceFactor={12} zIndexRange={[10, 0]}>
      <div
        className="pointer-events-none whitespace-nowrap rounded-md border bg-background/80 px-2 py-0.5 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-foreground"
        style={{ borderColor: color }}
      >
        {enemy ? "☠ " : ""}{name}
      </div>
    </Html>
  );
}

function Aura({ color }: { color: string }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
      <ringGeometry args={[0.5, 0.7, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}

export interface PlayerControls {
  keys: Set<string>;
  yaw: { current: number };
}

const ACCEL = 14;
const SPEED = 4.2;
const SPRINT = 7.5;

export function Player({
  url, standee, name, color, start, obstacles, controls, playerRef, onMove,
}: {
  url: string; standee?: string; name: string; color: string; start: [number, number];
  obstacles: MapProp[]; controls: PlayerControls;
  playerRef: React.RefObject<THREE.Group>;
  onMove?: (x: number, z: number) => void;
}) {
  const { object, animations } = useModel(url, color);
  const vel = useRef(new THREE.Vector3());
  const anim = useRef("idle");
  const actions = useClip(animations, playerRef, "idle");

  useFrame((_, raw) => {
    const g = playerRef.current;
    if (!g) return;
    const dt = Math.min(raw, 0.05);
    const k = controls.keys;
    const f = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0);
    const s = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0);
    const yaw = controls.yaw.current;
    // camera-relative: forward is where the camera looks
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const dir = new THREE.Vector3(fx * f + rx * s, 0, fz * f + rz * s);
    const moving = dir.lengthSq() > 0;
    const sprint = k.has("ShiftLeft") || k.has("ShiftRight");
    if (moving) dir.normalize().multiplyScalar(sprint ? SPRINT : SPEED);
    vel.current.lerp(dir, 1 - Math.exp(-ACCEL * dt));

    let nx = g.position.x + vel.current.x * dt;
    let nz = g.position.z + vel.current.z * dt;
    for (const o of obstacles) {
      if (o.radius <= 0) continue;
      const dx = nx - o.x, dz = nz - o.z;
      const min = o.radius + 0.4;
      const d = Math.hypot(dx, dz);
      if (d < min && d > 1e-4) { nx = o.x + (dx / d) * min; nz = o.z + (dz / d) * min; }
    }
    const lim = WORLD_HALF - 0.8;
    g.position.x = THREE.MathUtils.clamp(nx, -lim, lim);
    g.position.z = THREE.MathUtils.clamp(nz, -lim, lim);

    if (vel.current.lengthSq() > 0.05) {
      const target = Math.atan2(vel.current.x, vel.current.z);
      let delta = target - g.rotation.y;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      g.rotation.y += delta * (1 - Math.exp(-12 * dt));
    }
    const want = !moving ? "idle" : sprint ? "sprint" : "walk";
    if (want !== anim.current) {
      actions[anim.current]?.fadeOut(0.2);
      actions[want]?.reset().fadeIn(0.2).play();
      anim.current = want;
    }
    onMove?.(g.position.x, g.position.z);
  });

  return (
    <group ref={playerRef} position={[start[0], 0, start[1]]}>
      {standee ? <StandeeBody url={standee} /> : <primitive object={object} />}
      <Aura color={color} />
      <Label name={name} color={color} />
    </group>
  );
}

export function Npc({ url, name, color, position, enemy, playerRef }: {
  url: string; name: string; color: string; position: [number, number]; enemy?: boolean;
  playerRef: React.RefObject<THREE.Group>;
}) {
  const ref = useRef<THREE.Group>(null);
  const { object, animations } = useModel(url, color);
  useClip(animations, ref, enemy ? "holding-both" : "idle");
  useFrame((_, dt) => {
    const g = ref.current, p = playerRef.current;
    if (!g || !p) return;
    const dx = p.position.x - g.position.x, dz = p.position.z - g.position.z;
    if (dx * dx + dz * dz < 100) {
      const t = Math.atan2(dx, dz);
      let d = t - g.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      g.rotation.y += d * (1 - Math.exp(-4 * dt));
    }
  });
  return (
    <group ref={ref} position={[position[0], 0, position[1]]} scale={enemy ? 1.35 : 1}>
      <primitive object={object} />
      <Aura color={color} />
      {enemy && <pointLight position={[0, 1.2, 0]} color={color} intensity={4} distance={5} />}
      <Label name={name} color={color} enemy={enemy} />
    </group>
  );
}

/** Canon-art standee: a full-body sprite that always faces the camera. */
function StandeeBody({ url }: { url: string }) {
  const tex = useTexture(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = tex.image as { width: number; height: number } | undefined;
  const h = HEIGHT * 1.15;
  const w = h * ((img?.width ?? 768) / (img?.height ?? 1344));
  return (
    <Billboard lockX lockZ position={[0, h / 2, 0]}>
      <mesh castShadow>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.4} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}

export function StandeeNpc({ url, name, color, position }: { url: string; name: string; color: string; position: [number, number] }) {
  return (
    <group position={[position[0], 0, position[1]]}>
      <StandeeBody url={url} />
      <Aura color={color} />
      <Label name={name} color={color} />
    </group>
  );
}

export { StandeeBody };
