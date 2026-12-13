import type { VTTCharacter } from "@/data/vtt-characters";

interface Props { tokens: VTTCharacter[]; cols?: number; rows?: number; corruption: number }

const MiniMap = ({ tokens, cols = 16, rows = 12, corruption }: Props) => {
  const distort = corruption / 100;
  return (
    <div
      className="relative w-32 h-24 glow-frame overflow-hidden"
      style={{ filter: `blur(${distort * 1.5}px) hue-rotate(${distort * 60}deg)` }}
      title="Mini-mapa"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,hsl(275_60%_22%/0.5),hsl(240_18%_4%))]" />
      <svg viewBox={`0 0 ${cols} ${rows}`} className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
        {tokens.filter(t => t.hp > 0).map((t) => {
          const isBoss = t.id === "rei-medo";
          return (
            <circle
              key={t.id}
              cx={t.gridX + 0.5}
              cy={t.gridY + 0.5}
              r={isBoss ? 0.6 : 0.4}
              fill={isBoss ? "hsl(0 90% 55%)" : t.theme === "flame" ? "hsl(15 85% 60%)" : t.theme === "life" ? "hsl(80 60% 55%)" : t.theme === "veil" ? "hsl(285 75% 60%)" : "hsl(45 90% 60%)"}
              opacity={0.95}
            />
          );
        })}
      </svg>
      <div className="absolute top-0.5 left-1 font-hud text-[7px] tracking-[0.2em] text-muted-foreground uppercase">Mini-Map</div>
    </div>
  );
};

export default MiniMap;
