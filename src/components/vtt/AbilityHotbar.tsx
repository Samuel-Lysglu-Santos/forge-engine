import type { VTTCharacter, VTTAbility } from "@/data/vtt-characters";
import { Sparkles } from "lucide-react";

interface Props {
  character: VTTCharacter;
  activeAbility: VTTAbility | null;
  onUse: (a: VTTAbility) => void;
}

const themeMap: Record<string, string> = {
  flame: "border-flame/50 text-flame hover:bg-flame/10 hover:shadow-[0_0_24px_hsl(var(--flame)/0.6)]",
  life: "border-life/50 text-life hover:bg-life/10 hover:shadow-[0_0_24px_hsl(var(--life)/0.6)]",
  veil: "border-veil/50 text-veil-glow hover:bg-veil/10 hover:shadow-[0_0_24px_hsl(var(--veil-glow)/0.6)]",
  gold: "border-gold/50 text-gold hover:bg-gold/10 hover:shadow-[0_0_24px_hsl(var(--gold)/0.6)]",
};

const AbilityHotbar = ({ character, activeAbility, onUse }: Props) => (
  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 anim-fade-in">
    <div className="glow-frame-strong px-3 py-2.5 flex items-center gap-2">
      <div className="flex flex-col items-center pr-3 border-r border-border/60">
        <span className="font-display text-[9px] tracking-[0.2em] text-muted-foreground uppercase">{character.theme}</span>
        <span className="font-display text-[12px] font-bold text-mystic-gradient">{character.name}</span>
      </div>
      {character.abilities.map((a, i) => {
        const active = activeAbility?.id === a.id;
        return (
          <button
            key={a.id}
            onClick={() => onUse(a)}
            className={`group relative w-16 h-16 rounded-md border-2 bg-[hsl(240_14%_5%)] transition-all flex flex-col items-center justify-center gap-0.5 ${themeMap[a.theme]} ${active ? "scale-105 anim-veil-pulse" : ""}`}
            title={a.description}
          >
            <Sparkles className="w-4 h-4" />
            <span className="font-hud text-[8px] uppercase truncate max-w-[56px]">{a.name.split(" ")[0]}</span>
            <span className="font-hud text-[8px] text-muted-foreground">{a.dice}</span>
            <span className="absolute top-0.5 left-1 font-hud text-[8px] text-muted-foreground">{i + 1}</span>
            <span className="absolute bottom-0.5 right-1 font-hud text-[8px] text-gold">{a.range}m</span>
          </button>
        );
      })}
    </div>
  </div>
);

export default AbilityHotbar;
