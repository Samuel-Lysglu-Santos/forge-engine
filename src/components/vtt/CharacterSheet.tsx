import { motion } from "framer-motion";
import { X, Sword, Shield, Heart, Zap } from "lucide-react";
import type { VTTCharacter, VTTAbility } from "@/data/vtt-characters";

const themeColors: Record<string, string> = {
  flame: "text-flame border-flame/30 bg-flame/10",
  life: "text-life border-life/30 bg-life/10",
  veil: "text-veil border-veil/30 bg-veil/10",
  gold: "text-gold border-gold/30 bg-gold/10",
};

interface CharacterSheetProps {
  character: VTTCharacter;
  onClose: () => void;
  onUseAbility: (ability: VTTAbility) => void;
  activeAbility: VTTAbility | null;
}

const CharacterSheet = ({ character, onClose, onUseAbility, activeAbility }: CharacterSheetProps) => {
  const tc = themeColors[character.theme] || themeColors.flame;

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
      className="w-72 h-full bg-card border-l border-border flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-border flex items-start justify-between">
        <div>
          <h3 className="font-display font-bold text-foreground">{character.name}</h3>
          <p className="text-[10px] text-muted-foreground">{character.title}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded hover:bg-muted transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hidden p-4 space-y-4">
        {/* HP Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground font-display flex items-center gap-1">
              <Heart className="w-3 h-3 text-crimson" /> HP
            </span>
            <span className="font-display font-bold text-foreground">
              {character.hp}/{character.maxHp}
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-crimson rounded-full transition-all"
              style={{ width: `${(character.hp / character.maxHp) * 100}%` }}
            />
          </div>
        </div>

        {/* Attributes */}
        <div>
          <h4 className="text-[10px] font-display font-bold text-muted-foreground mb-2 tracking-wider">
            ATRIBUTOS
          </h4>
          <div className="grid grid-cols-3 gap-1.5">
            {character.attributes.map((attr) => (
              <div
                key={attr.name}
                className="bg-surface border border-border rounded-md p-2 text-center"
              >
                <div className="text-[9px] text-muted-foreground font-display">
                  {attr.name.slice(0, 3).toUpperCase()}
                </div>
                <div className="text-sm font-display font-bold text-foreground">
                  {attr.value}
                </div>
                <div className="text-[10px] text-gold font-display">
                  {attr.mod >= 0 ? "+" : ""}{attr.mod}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Abilities */}
        <div>
          <h4 className="text-[10px] font-display font-bold text-muted-foreground mb-2 tracking-wider">
            HABILIDADES
          </h4>
          <div className="space-y-2">
            {character.abilities.map((ability) => {
              const isActive = activeAbility?.id === ability.id;
              const abilityTheme = themeColors[ability.theme] || tc;
              return (
                <button
                  key={ability.id}
                  onClick={() => onUseAbility(ability)}
                  className={`w-full text-left p-3 rounded-md border transition-all ${
                    isActive
                      ? `${abilityTheme} ring-1 ring-current`
                      : "bg-surface border-border hover:bg-surface-hover"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-display font-bold text-foreground">
                      {ability.name}
                    </span>
                    {ability.dice !== "—" && (
                      <span className="text-[10px] font-display text-flame">{ability.dice}</span>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    {ability.description}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[9px] text-muted-foreground flex items-center gap-0.5">
                      <Sword className="w-2.5 h-2.5" /> {ability.range}m
                    </span>
                    {ability.cost !== "—" && (
                      <span className="text-[9px] text-muted-foreground flex items-center gap-0.5">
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
  );
};

export default CharacterSheet;
