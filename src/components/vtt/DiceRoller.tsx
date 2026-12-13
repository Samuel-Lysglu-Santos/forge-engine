import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dices, Send } from "lucide-react";

export interface DiceResult {
  id: string;
  input: string;
  rolls: number[];
  modifier: number;
  total: number;
  timestamp: Date;
  source?: string;
}

export function parseDice(input: string): { count: number; sides: number; modifier: number } | null {
  const match = input.trim().match(/^(\d+)?d(\d+)([+-]\d+)?$/i);
  if (!match) return null;
  return {
    count: parseInt(match[1] || "1"),
    sides: parseInt(match[2]),
    modifier: parseInt(match[3] || "0"),
  };
}

export function rollDice(input: string, source?: string): DiceResult | null {
  const parsed = parseDice(input);
  if (!parsed) return null;
  const rolls: number[] = [];
  for (let i = 0; i < parsed.count; i++) {
    rolls.push(Math.floor(Math.random() * parsed.sides) + 1);
  }
  const total = rolls.reduce((a, b) => a + b, 0) + parsed.modifier;
  return {
    id: crypto.randomUUID(),
    input,
    rolls,
    modifier: parsed.modifier,
    total,
    timestamp: new Date(),
    source,
  };
}

interface DiceRollerProps {
  history: DiceResult[];
  onRoll: (result: DiceResult) => void;
}

const DiceRoller = ({ history, onRoll }: DiceRollerProps) => {
  const [input, setInput] = useState("");

  const handleRoll = useCallback(() => {
    if (!input.trim()) return;
    const result = rollDice(input.trim());
    if (result) {
      onRoll(result);
      setInput("");
    }
  }, [input, onRoll]);

  const quickRoll = useCallback((notation: string) => {
    const result = rollDice(notation, "Rolagem rápida");
    if (result) onRoll(result);
  }, [onRoll]);

  return (
    <div className="flex flex-col h-full">
      {/* Quick dice buttons */}
      <div className="flex flex-wrap gap-1.5 p-3 border-b border-border">
        {["1d20", "1d12", "1d10", "1d8", "1d6", "1d4", "2d6"].map((d) => (
          <button
            key={d}
            onClick={() => quickRoll(d)}
            className="px-2.5 py-1 rounded text-[10px] font-display font-bold bg-surface hover:bg-surface-hover text-muted-foreground hover:text-foreground border border-border transition-colors"
          >
            {d}
          </button>
        ))}
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hidden">
        <AnimatePresence initial={false}>
          {history.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-2 rounded-md bg-surface border border-border"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground font-display">
                  {r.source || r.input}
                </span>
                <span className="text-lg font-display font-bold text-flame">
                  {r.total}
                </span>
              </div>
              <div className="flex gap-1 mt-1">
                {r.rolls.map((v, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center justify-center w-6 h-6 rounded bg-muted text-[10px] font-bold text-foreground"
                  >
                    {v}
                  </span>
                ))}
                {r.modifier !== 0 && (
                  <span className="text-[10px] text-gold self-center ml-1 font-display">
                    {r.modifier > 0 ? "+" : ""}{r.modifier}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {history.length === 0 && (
          <div className="text-center text-muted-foreground text-xs py-8">
            <Dices className="w-8 h-8 mx-auto mb-2 opacity-30" />
            Nenhuma rolagem ainda
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleRoll()}
            placeholder="1d20+5"
            className="flex-1 bg-surface border border-border rounded-md px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-flame font-display"
          />
          <button
            onClick={handleRoll}
            className="p-2 rounded-md bg-flame/20 text-flame hover:bg-flame/30 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiceRoller;
