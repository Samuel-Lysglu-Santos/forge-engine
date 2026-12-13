import { motion } from "framer-motion";
import { songOfGrace } from "@/data/lore";

const SongSection = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.3 }}
    className="border border-gold/20 rounded-lg bg-card p-6 md:p-8 space-y-6"
  >
    <div className="text-center space-y-1">
      <h3 className="font-display font-bold text-lg text-gold text-glow-gold">{songOfGrace.title}</h3>
      <p className="text-xs text-muted-foreground italic">Cantada por {songOfGrace.singer}</p>
    </div>

    {/* Main verses */}
    <div className="text-center space-y-1 py-4">
      {songOfGrace.verses.map((line, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 + i * 0.08 }}
          className={`text-sm font-body italic ${line === "" ? "h-3" : "text-foreground/80"}`}
        >
          {line}
        </motion.p>
      ))}
    </div>

    {/* Divider */}
    <div className="flex items-center gap-4">
      <div className="flex-1 h-px bg-gold/10" />
      <span className="text-gold text-xs">✦</span>
      <div className="flex-1 h-px bg-gold/10" />
    </div>

    {/* Final prophecy */}
    <div className="text-center space-y-1 py-2">
      {songOfGrace.finalProphecy.map((line, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 + i * 0.08 }}
          className="text-sm font-body italic text-veil-glow/80"
        >
          {line}
        </motion.p>
      ))}
    </div>

    {/* Source */}
    <p className="text-center text-[10px] text-muted-foreground pt-4 border-t border-border">
      — {songOfGrace.source}
    </p>
  </motion.div>
);

export default SongSection;
