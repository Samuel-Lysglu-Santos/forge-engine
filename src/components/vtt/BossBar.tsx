import { useCallback, useRef, useState } from "react";
import type { VTTCharacter } from "@/data/vtt-characters";
import { Skull } from "lucide-react";

const SEGMENTS = 24;

const BossBar = ({ boss, offset, onOffsetChange }: { boss: VTTCharacter; offset: { x: number; y: number }; onOffsetChange: React.Dispatch<React.SetStateAction<{ x: number; y: number }>> }) => {
  const ratio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
  const filled = Math.round(ratio * SEGMENTS);

  // Ficha do chefe arrastável (pointer capture garante liberação limpa).
  const dragRef = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragRef.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }, [offset]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    onOffsetChange({ x: d.ox + (e.clientX - d.px), y: d.oy + (e.clientY - d.py) });
  }, [onOffsetChange]);

  const endDrag = useCallback((e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    dragRef.current = null;
  }, []);

  return (
    <div className="absolute top-3 left-0 right-0 mx-auto w-[min(620px,72%)] z-30 anim-fade-in pointer-events-none">
      <div
        className="rounded-xl border border-blood/30 hover:border-gold/70 hover:shadow-[0_0_0_2px_hsl(45_95%_60%/0.35),0_18px_50px_-18px_hsl(0_80%_40%/0.7)] bg-[hsl(240_18%_4%_/_0.72)] backdrop-blur-md px-4 py-2.5 shadow-[0_18px_50px_-18px_hsl(0_80%_40%/0.7)] pointer-events-auto cursor-grab active:cursor-grabbing touch-none select-none transition-shadow"
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`, touchAction: "none" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={() => { dragRef.current = null; }}
        onDoubleClick={() => onOffsetChange({ x: 0, y: 0 })}
        title="Arraste para reposicionar · duplo clique para centralizar"
      >
        <div className="flex items-baseline justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Skull className="w-3.5 h-3.5 text-blood-glow shrink-0" />
            <span className="font-display text-[11px] font-black tracking-[0.28em] text-mystic-gradient uppercase truncate">
              {boss.name}
            </span>
            <span className="font-hud text-[9px] tracking-[0.18em] uppercase text-muted-foreground truncate hidden sm:inline">
              · {boss.title}
            </span>
          </div>
          <span className="font-hud text-[11px] tabular-nums text-blood-glow shrink-0">
            {boss.hp}
            <span className="text-muted-foreground">/{boss.maxHp}</span>
          </span>
        </div>

        {/* Segmented health track — reads faster than a solid bar */}
        <div className="flex items-center gap-[2px] h-2">
          {Array.from({ length: SEGMENTS }).map((_, i) => (
            <div
              key={i}
              className="flex-1 h-full rounded-[1px] transition-all duration-300"
              style={
                i < filled
                  ? {
                      background: "linear-gradient(180deg, hsl(350 92% 62%), hsl(0 82% 38%))",
                      boxShadow: "0 0 10px hsl(0 85% 52% / 0.65)",
                    }
                  : { background: "hsl(240 16% 12%)" }
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default BossBar;
