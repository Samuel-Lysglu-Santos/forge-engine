import { motion } from "framer-motion";
import { Move, X } from "lucide-react";

interface MovePanelProps {
  onSelectDistance: (d: number) => void;
  onCancel: () => void;
  activeDistance: number | null;
}

const MovePanel = ({ onSelectDistance, onCancel, activeDistance }: MovePanelProps) => {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-card border border-border rounded-lg p-3 shadow-lg z-20"
    >
      <div className="flex items-center gap-2 mb-2">
        <Move className="w-3.5 h-3.5 text-life" />
        <span className="text-xs font-display font-bold text-foreground">Mover</span>
        <button onClick={onCancel} className="ml-auto p-0.5 hover:bg-muted rounded">
          <X className="w-3 h-3 text-muted-foreground" />
        </button>
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            onClick={() => onSelectDistance(d)}
            className={`w-8 h-8 rounded-md text-xs font-display font-bold transition-all ${
              activeDistance === d
                ? "bg-life text-background"
                : "bg-surface border border-border text-muted-foreground hover:text-foreground hover:bg-surface-hover"
            }`}
          >
            {d}m
          </button>
        ))}
      </div>
    </motion.div>
  );
};

export default MovePanel;
