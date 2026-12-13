import { motion } from "framer-motion";
import type { TimelineEvent } from "@/data/lore";

const themeAccent: Record<string, string> = {
  flame: "text-flame", life: "text-life", veil: "text-veil-glow", gold: "text-gold", neutral: "text-foreground",
};
const themeBg: Record<string, string> = {
  flame: "bg-flame", life: "bg-life", veil: "bg-veil-glow", gold: "bg-gold", neutral: "bg-muted-foreground",
};
const themeBgSoft: Record<string, string> = {
  flame: "bg-flame/10", life: "bg-life/10", veil: "bg-veil/10", gold: "bg-gold/10", neutral: "bg-muted",
};

interface TimelineViewProps {
  events: TimelineEvent[];
}

const TimelineView = ({ events }: TimelineViewProps) => {
  const eras = [...new Set(events.map((e) => e.era))];

  return (
    <div className="space-y-8">
      {eras.map((era) => (
        <div key={era}>
          <motion.h3
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider mb-4"
          >
            {era}
          </motion.h3>
          <div className="relative pl-6 border-l border-border space-y-6">
            {events
              .filter((e) => e.era === era)
              .map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="relative"
                >
                  {/* Dot on timeline */}
                  <div
                    className={`absolute -left-[calc(1.5rem+5px)] top-1 w-2.5 h-2.5 rounded-full ${themeBg[event.theme]} ring-2 ring-background`}
                  />

                  <h4 className={`font-display font-bold text-sm ${themeAccent[event.theme]} mb-1`}>
                    {event.title}
                  </h4>
                  <p className="text-xs text-foreground/70 leading-relaxed mb-2">{event.description}</p>

                  {event.characters.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {event.characters.map((c) => (
                        <span key={c} className={`text-[10px] px-1.5 py-0.5 rounded ${themeBgSoft[event.theme]} ${themeAccent[event.theme]}`}>
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TimelineView;
