import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronDown, X, Heart, Sword, Zap } from "lucide-react";
import type { VTTCharacter, VTTAbility } from "@/data/vtt-characters";

const themeColors: Record<string, string> = {
  flame: "border-flame/30 bg-flame/10 text-flame",
  life: "border-life/30 bg-life/10 text-life",
  veil: "border-veil/30 bg-veil/10 text-veil",
  gold: "border-gold/30 bg-gold/10 text-gold",
};

interface BottomDrawerProps {
  character: VTTCharacter;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onUseAbility: (ability: VTTAbility) => void;
  activeAbility: VTTAbility | null;
}

const BottomDrawer = ({
  character,
  isOpen,
  onToggle,
  onClose,
  onUseAbility,
  activeAbility,
}: BottomDrawerProps) => {
  const hpRatio = character.hp / character.maxHp;

  return (
    <motion.div
      initial={{ y: 200 }}
      animate={{ y: 0 }}
      exit={{ y: 300 }}
      className="absolute bottom-0 left-0 right-0 z-20 bg-card border-t-2 border-border shadow-[0_-5px_30px_rgba(0,0,0,0.5)]"
    >
      {/* Handle bar */}
      <button
        onClick={onToggle}
        className="w-full h-10 flex items-center justify-between px-4 bg-card hover:bg-muted/50 transition-colors border-b border-border"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-background"
            style={{ backgroundColor: character.color }}
          >
            {character.name[0]}
          </div>
          <span className="font-display font-bold text-sm text-foreground">
            {character.name}
          </span>
          <span className="text-[10px] text-muted-foreground">
            {character.title}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Mini HP bar in handle */}
          <div className="flex items-center gap-1.5">
            <Heart className="w-3 h-3 text-crimson" />
            <span className="text-[10px] font-display font-bold text-foreground">
              {character.hp}/{character.maxHp}
            </span>
            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${hpRatio * 100}%`,
                  backgroundColor:
                    hpRatio > 0.5
                      ? "hsl(80, 60%, 50%)"
                      : hpRatio > 0.25
                      ? "hsl(45, 90%, 60%)"
                      : "hsl(0, 70%, 50%)",
                }}
              />
            </div>
          </div>
          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-0.5 hover:bg-muted rounded"
          >
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
      </button>

      {/* Expandable content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="p-4 grid grid-cols-[180px_1fr] gap-4 max-h-[220px]">
              {/* Left: attributes */}
              <div className="border-r border-border pr-4 space-y-3">
                <h4 className="text-[9px] font-display font-bold text-muted-foreground tracking-wider uppercase">
                  Atributos
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {character.attributes.map((attr) => (
                    <div
                      key={attr.name}
                      className="bg-surface border border-border rounded px-2 py-1 text-center"
                    >
                      <div className="text-[8px] text-muted-foreground font-display">
                        {attr.name.slice(0, 3).toUpperCase()}
                      </div>
                      <div className="text-xs font-display font-bold text-foreground">
                        {attr.value}
                      </div>
                      <div className="text-[9px] text-gold font-display">
                        {attr.mod >= 0 ? "+" : ""}
                        {attr.mod}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: abilities */}
              <div className="overflow-y-auto scrollbar-hidden">
                <h4 className="text-[9px] font-display font-bold text-muted-foreground tracking-wider uppercase mb-2">
                  Habilidades — Clique para usar
                </h4>
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-2">
                  {character.abilities.map((ability) => {
                    const isActive = activeAbility?.id === ability.id;
                    const tc = themeColors[ability.theme] || themeColors.flame;
                    return (
                      <button
                        key={ability.id}
                        onClick={() => onUseAbility(ability)}
                        className={`text-left p-2.5 rounded-md border transition-all ${
                          isActive
                            ? `${tc} ring-1 ring-current`
                            : "bg-surface border-border hover:border-muted-foreground hover:translate-y-[-1px]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-[11px] font-display font-bold text-foreground">
                            {ability.name}
                          </span>
                          {ability.dice !== "—" && (
                            <span className="text-[9px] font-display text-flame">
                              {ability.dice}
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-muted-foreground leading-relaxed line-clamp-2">
                          {ability.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center gap-0.5 text-[8px] bg-muted px-1.5 py-0.5 rounded font-display font-bold text-flame">
                            <Sword className="w-2.5 h-2.5" /> {ability.range}m
                          </span>
                          {ability.cost !== "—" && (
                            <span className="text-[8px] text-muted-foreground flex items-center gap-0.5">
                              <Zap className="w-2.5 h-2.5" /> {ability.cost}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default BottomDrawer;
