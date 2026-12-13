import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollText } from "lucide-react";

export interface LogEntry {
  id: string;
  text: string;
  type: "info" | "success" | "error" | "skill";
  timestamp: Date;
}

interface ActionLogProps {
  entries: LogEntry[];
}

const typeColors: Record<string, string> = {
  info: "text-muted-foreground",
  success: "text-life",
  error: "text-crimson",
  skill: "text-flame",
};

const ActionLog = ({ entries }: ActionLogProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-border">
        <ScrollText className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-[10px] font-display font-bold text-muted-foreground tracking-wider uppercase">
          Log de Ações
        </span>
      </div>
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-hidden p-2 space-y-1 font-mono text-[11px]"
      >
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`px-2 py-1 rounded border-l-2 ${
                entry.type === "error"
                  ? "border-l-crimson"
                  : entry.type === "success"
                  ? "border-l-life"
                  : entry.type === "skill"
                  ? "border-l-flame"
                  : "border-l-border"
              }`}
            >
              <span className={typeColors[entry.type]}>{entry.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {entries.length === 0 && (
          <div className="text-center text-muted-foreground text-[10px] py-4 opacity-50">
            Nenhuma ação registrada
          </div>
        )}
      </div>
    </div>
  );
};

export default ActionLog;
