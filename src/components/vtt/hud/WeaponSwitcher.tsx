import { Sword, Crosshair, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { useAudioBus } from "@/hooks/useAudioBus";

const WEAPONS = [
  { id: "void-blade", name: "Void Blade", icon: Sword, color: "hsl(285 75% 60%)", desc: "Lâmina rápida — combos emocionais" },
  { id: "cerberus", name: "Cerberus Revolver", icon: Crosshair, color: "hsl(0 90% 55%)", desc: "Tiros perfurantes (fear scaling)" },
  { id: "veil-catalyst", name: "Veil Catalyst", icon: Sparkles, color: "hsl(45 90% 60%)", desc: "Magia psicológica" },
];

interface Props { slot: 0 | 1 | 2; onChange: (s: 0 | 1 | 2) => void }

const WeaponSwitcher = ({ slot, onChange }: Props) => {
  const { playSfx } = useAudioBus();
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName?.match(/INPUT|TEXTAREA/)) return;
      if (e.key === "1") { onChange(0); playSfx("select"); }
      if (e.key === "2") { onChange(1); playSfx("select"); }
      if (e.key === "3") { onChange(2); playSfx("select"); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onChange, playSfx]);

  return (
    <div className="flex gap-1.5 glow-frame px-2 py-1.5">
      {WEAPONS.map((w, i) => {
        const Icon = w.icon;
        const active = slot === i;
        return (
          <button
            key={w.id}
            onClick={() => { onChange(i as 0 | 1 | 2); playSfx("select"); }}
            title={`${w.name} (${i + 1}) — ${w.desc}`}
            className={`relative w-10 h-10 rounded border transition-all flex items-center justify-center ${active ? "scale-110" : "opacity-60 hover:opacity-100"}`}
            style={{
              borderColor: active ? w.color : "hsl(240 8% 18%)",
              background: active ? `radial-gradient(circle at center, ${w.color}33, transparent 80%)` : "hsl(240 12% 7%)",
              boxShadow: active ? `0 0 16px ${w.color}, inset 0 0 12px ${w.color}33` : "none",
            }}
          >
            <Icon className="w-4 h-4" style={{ color: active ? w.color : "hsl(240 6% 55%)" }} />
            <span className="absolute top-0 left-1 font-hud text-[8px] text-muted-foreground">{i + 1}</span>
          </button>
        );
      })}
    </div>
  );
};

export default WeaponSwitcher;
