import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { WORLD_HALF, type MapProp, type World3DMap } from "@/data/world3d-maps";

function groundTexture(map: World3DMap) {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const { base, accent, pattern } = map.ground;
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  if (pattern === "tiles" || pattern === "stone") {
    const n = pattern === "tiles" ? 8 : 6;
    const step = size / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        g.fillStyle = accent;
        g.globalAlpha = 0.15 + r() * 0.25;
        g.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
      }
    g.globalAlpha = 0.6;
    g.strokeStyle = "#000";
    g.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      g.beginPath(); g.moveTo(i * step, 0); g.lineTo(i * step, size); g.stroke();
      g.beginPath(); g.moveTo(0, i * step); g.lineTo(size, i * step); g.stroke();
    }
  } else {
    const dots = pattern === "grass" ? 5000 : 3000;
    for (let i = 0; i < dots; i++) {
      g.globalAlpha = 0.1 + r() * 0.35;
      g.fillStyle = r() > 0.5 ? accent : "#000";
      const w = pattern === "grass" ? 1.5 : 2 + r() * 3;
      g.fillRect(r() * size, r() * size, w, pattern === "grass" ? 5 : w);
    }
    if (pattern === "void" || pattern === "ash") {
      g.globalAlpha = 0.7;
      g.strokeStyle = map.glow;
      g.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        g.beginPath();
        let x = r() * size, y = r() * size;
        g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); }
        g.stroke();
      }
    }
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function Prop({ p, glow }: { p: MapProp; glow: string }) {
  const ref = useRef<THREE.Group>(null);
  const float = p.kind === "crystal" || p.kind === "candle";
  useFrame(({ clock }) => {
    if (float && ref.current) {
      ref.current.position.y = (p.kind === "candle" ? 2.2 : 1.2) + Math.sin(clock.elapsedTime * 1.2 + p.x) * 0.25;
      if (p.kind === "crystal") ref.current.rotation.y += 0.004;
    }
  });
  const s = p.scale;
  let body: JSX.Element;
  switch (p.kind) {
    case "bookshelf":
      body = (
        <group>
          <mesh castShadow receiveShadow position={[0, 1.8, 0]}><boxGeometry args={[3.2, 3.6, 0.9]} /><meshStandardMaterial color="#3b2416" roughness={0.9} /></mesh>
          {[0.6, 1.5, 2.4, 3.2].map((y, i) => (
            <mesh key={i} position={[0, y, 0.38]}><boxGeometry args={[2.9, 0.6, 0.2]} /><meshStandardMaterial color={["#6b2a3a", "#2a3a6b", "#4a3a1a", "#3a1a5a"][i]} roughness={0.8} /></mesh>
          ))}
        </group>
      );
      break;
    case "candle":
      body = (
        <group>
          <mesh><cylinderGeometry args={[0.06, 0.06, 0.35, 8]} /><meshStandardMaterial color="#efe3c8" /></mesh>
          <mesh position={[0, 0.26, 0]}><sphereGeometry args={[0.08, 8, 8]} /><meshBasicMaterial color="#ffd27a" /></mesh>
        </group>
      );
      break;
    case "pillar":
      body = (
        <group>
          <mesh castShadow receiveShadow position={[0, 3, 0]}><cylinderGeometry args={[0.7, 0.85, 6, 12]} /><meshStandardMaterial color="#cbb894" roughness={0.7} /></mesh>
          <mesh position={[0, 6.2, 0]}><boxGeometry args={[2, 0.4, 2]} /><meshStandardMaterial color="#a8946c" /></mesh>
          <mesh position={[0, 0.2, 0]}><boxGeometry args={[2, 0.4, 2]} /><meshStandardMaterial color="#a8946c" /></mesh>
        </group>
      );
      break;
    case "throne":
      body = (
        <group>
          <mesh castShadow position={[0, 0.5, 0]}><boxGeometry args={[4, 1, 3]} /><meshStandardMaterial color="#3a2a14" metalness={0.4} roughness={0.5} /></mesh>
          <mesh castShadow position={[0, 1.6, 0]}><boxGeometry args={[1.6, 1.2, 1.4]} /><meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.3} /></mesh>
          <mesh castShadow position={[0, 3.4, -0.6]}><boxGeometry args={[1.8, 3.6, 0.3]} /><meshStandardMaterial color="#c9a227" metalness={0.8} roughness={0.3} emissive={glow} emissiveIntensity={0.15} /></mesh>
        </group>
      );
      break;
    case "stairs":
      body = (
        <group>
          {[0, 1, 2].map((i) => (
            <mesh key={i} receiveShadow position={[0, 0.12 + i * 0.24, -i * 0.8]}><boxGeometry args={[7 - i, 0.24, 1]} /><meshStandardMaterial color="#8a7550" /></mesh>
          ))}
        </group>
      );
      break;
    case "dune":
      body = <mesh receiveShadow castShadow scale={[2, 0.45, 1.3]}><sphereGeometry args={[1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c9955a" roughness={1} /></mesh>;
      break;
    case "rock":
      body = <mesh castShadow receiveShadow position={[0, 0.4, 0]}><dodecahedronGeometry args={[0.9, 0]} /><meshStandardMaterial color="#5a4a3e" roughness={1} flatShading /></mesh>;
      break;
    case "obelisk":
      body = (
        <group>
          <mesh castShadow position={[0, 3, 0]}><cylinderGeometry args={[0.3, 0.8, 6, 4]} /><meshStandardMaterial color="#2a2018" roughness={0.6} /></mesh>
          <mesh position={[0, 6.3, 0]}><octahedronGeometry args={[0.4]} /><meshBasicMaterial color={glow} /></mesh>
        </group>
      );
      break;
    case "brazier":
      body = (
        <group>
          <mesh castShadow position={[0, 0.6, 0]}><cylinderGeometry args={[0.5, 0.25, 1.2, 10]} /><meshStandardMaterial color="#2a2018" metalness={0.6} /></mesh>
          <mesh position={[0, 1.4, 0]}><coneGeometry args={[0.4, 0.9, 8]} /><meshBasicMaterial color="#ff9a3a" /></mesh>
          <pointLight position={[0, 1.8, 0]} color="#ff9a3a" intensity={6} distance={7} />
        </group>
      );
      break;
    case "crystal":
      body = <mesh castShadow><octahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.4} transparent opacity={0.85} flatShading /></mesh>;
      break;
    case "spike":
      body = <mesh castShadow position={[0, 1, 0]}><coneGeometry args={[0.45, 2, 5]} /><meshStandardMaterial color="#1a0c0a" roughness={0.8} emissive="#ff3a1a" emissiveIntensity={0.15} flatShading /></mesh>;
      break;
    case "lava":
      body = <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}><circleGeometry args={[1, 18]} /><meshBasicMaterial color="#ff5a1a" /></mesh>;
      break;
    case "tree":
      body = (
        <group>
          <mesh castShadow position={[0, 1, 0]}><cylinderGeometry args={[0.18, 0.28, 2, 8]} /><meshStandardMaterial color="#5a3a22" /></mesh>
          <mesh castShadow position={[0, 2.8, 0]}><coneGeometry args={[1.3, 2.4, 9]} /><meshStandardMaterial color="#3f7a34" flatShading /></mesh>
          <mesh castShadow position={[0, 3.9, 0]}><coneGeometry args={[0.9, 1.8, 9]} /><meshStandardMaterial color="#4f9440" flatShading /></mesh>
        </group>
      );
      break;
    case "flower":
      body = (
        <group>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.02, 0.02, 0.4, 4]} /><meshStandardMaterial color="#3a6a2a" /></mesh>
          <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.09, 8, 8]} /><meshBasicMaterial color={glow} /></mesh>
        </group>
      );
      break;
  }
  return (
    <group ref={ref} position={[p.x, float ? 1.2 : 0, p.z]} rotation-y={p.rot} scale={s}>
      {body}
    </group>
  );
}

export function MapLayers({ map }: { map: World3DMap }) {
  const tex = useMemo(() => groundTexture(map), [map]);
  return (
    <>
      <color attach="background" args={[map.sky]} />
      <fog attach="fog" args={[map.fog.color, map.fog.near, map.fog.far]} />
      <hemisphereLight args={[map.ambient.color, map.ground.base, map.ambient.intensity]} />
      <ambientLight intensity={0.25} />
      <directionalLight
        castShadow
        position={map.sun.position}
        color={map.sun.color}
        intensity={map.sun.intensity}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
      />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[WORLD_HALF * 2 + 40, WORLD_HALF * 2 + 40]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>
      {/* borda arcana do mapa */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
        <ringGeometry args={[WORLD_HALF - 0.2, WORLD_HALF, 64]} />
        <meshBasicMaterial color={map.glow} transparent opacity={0.5} />
      </mesh>
      {map.props.map((p, i) => <Prop key={i} p={p} glow={map.glow} />)}
    </>
  );
}
