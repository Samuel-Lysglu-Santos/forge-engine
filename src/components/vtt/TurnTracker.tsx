import { motion, AnimatePresence } from "framer-motion";
import { SkipForward, Swords, X, Dices } from "lucide-react";
import type { VTTCharacter } from "@/data/vtt-characters";

export interface TurnEntry {
  tokenId: string;
  initiative: number;
}

interface TurnTrackerProps {
  inCombat: boolean;
  order: TurnEntry[];
  activeIndex: number;
  tokens: VTTCharacter[];
  onRollInitiative: () => void;
  onNextTurn: () => void;
  onEndCombat: () => void;
}

const TurnTracker = ({
  inCombat, order, activeIndex, tokens,
  onRollInitiative, onNextTurn, onEndCombat,
}: TurnTrackerProps) => {
  if (!inCombat) {
    return (
      <button
        onClick={onRollInitiative}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-flame/10 text-flame border border-flame/20 text-[10px] font-display font-bold hover:bg-flame/20 transition-colors"
      >
        <Swords className="w-3 h-3" /> Iniciar Combate
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-card/80 border border-border max-w-[420px] overflow-x-auto scrollbar-hidden">
        <AnimatePresence>
          {order.map((entry, i) => {
            const token = tokens.find((t) => t.id === entry.tokenId);
            if (!token) return null;
            const isActive = i === activeIndex;
            return (
              <motion.div
                key={entry.tokenId}
                layout
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`relative flex flex-col items-center shrink-0 px-1.5 py-1 rounded transition-all ${
                  isActive ? "bg-gold/15 ring-1 ring-gold" : "opacity-60"
                }`}
                title={`${token.name} — Iniciativa ${entry.initiative}`}
              >
                <div
                  className="w-7 h-7 rounded-full border flex items-center justify-center text-[9px] font-display font-bold text-white"
                  style={{ backgroundColor: token.color, borderColor: isActive ? "hsl(var(--gold))" : "transparent" }}
                >
                  {token.name.slice(0, 2)}
                </div>
                <span className="text-[8px] font-display text-muted-foreground mt-0.5">{entry.initiative}</span>
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-gold rounded-full"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <button
        onClick={onNextTurn}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gold/10 text-gold border border-gold/30 text-[10px] font-display font-bold hover:bg-gold/20 transition-colors"
        title="Próximo turno (Espaço)"
      >
        <SkipForward className="w-3 h-3" /> Próximo
      </button>
      <button
        onClick={onRollInitiative}
        className="p-1.5 rounded hover:bg-muted text-muted-foreground transition-colors"
        title="Re-rolar iniciativa"
      >
        <Dices className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={onEndCombat}
        className="p-1.5 rounded hover:bg-muted text-muted-foreground transition-colors"
        title="Encerrar combate"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default TurnTracker;
