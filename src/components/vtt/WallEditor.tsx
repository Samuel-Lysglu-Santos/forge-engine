import { motion } from "framer-motion";
import { Eye, EyeOff, Hammer, Trash2, DoorOpen, DoorClosed } from "lucide-react";
import type { Wall } from "@/data/vtt-walls";

interface WallEditorProps {
  walls: Wall[];
  fogEnabled: boolean;
  editing: boolean;
  pendingStart: { x: number; y: number } | null;
  onToggleFog: () => void;
  onToggleEdit: () => void;
  onClear: () => void;
  onToggleDoor: (id: string) => void;
}

const WallEditor = ({
  walls, fogEnabled, editing, pendingStart,
  onToggleFog, onToggleEdit, onClear, onToggleDoor,
}: WallEditorProps) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-display">Visão & Paredes</span>
        <span className="text-[9px] text-muted-foreground">{walls.length}</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          onClick={onToggleFog}
          className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[10px] font-display font-bold border transition-colors ${
            fogEnabled
              ? "bg-veil/15 text-veil-glow border-veil/40"
              : "bg-card text-muted-foreground border-border hover:bg-muted"
          }`}
        >
          {fogEnabled ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
          Fog
        </button>
        <button
          onClick={onToggleEdit}
          className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded text-[10px] font-display font-bold border transition-colors ${
            editing
              ? "bg-flame/15 text-flame border-flame/40"
              : "bg-card text-muted-foreground border-border hover:bg-muted"
          }`}
        >
          <Hammer className="w-3 h-3" />
          Paredes
        </button>
      </div>
      {editing && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="text-[9px] text-flame/80 font-display px-2"
        >
          {pendingStart ? "Clique no segundo ponto" : "Clique no primeiro ponto"}
        </motion.div>
      )}
      {walls.length > 0 && (
        <div className="max-h-24 overflow-y-auto space-y-1">
          {walls.map((w) => (
            <div key={w.id} className="flex items-center justify-between text-[9px] px-1.5 py-1 rounded bg-card/40">
              <span className="text-muted-foreground capitalize">{w.type}</span>
              {w.type === "door" && (
                <button onClick={() => onToggleDoor(w.id)} className="p-0.5 hover:text-foreground text-muted-foreground">
                  {w.open ? <DoorOpen className="w-2.5 h-2.5" /> : <DoorClosed className="w-2.5 h-2.5" />}
                </button>
              )}
            </div>
          ))}
          <button
            onClick={onClear}
            className="w-full flex items-center justify-center gap-1 px-2 py-1 rounded text-[9px] text-destructive hover:bg-destructive/10 transition-colors"
          >
            <Trash2 className="w-2.5 h-2.5" /> Limpar todas
          </button>
        </div>
      )}
    </div>
  );
};

export default WallEditor;
