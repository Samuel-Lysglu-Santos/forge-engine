import { motion } from "framer-motion";

const PipelineFlow = () => {
  const steps = [
    "IDEIA", "LORE", "WORLD", "POWER", "CREATURE", "CHARACTER",
    "STYLE", "CLOTHING", "STORY", "VISUAL", "ANIMATION", "VFX", "SOUND", "EDIT", "EPISÓDIO"
  ];

  return (
    <div className="flex items-center gap-1 overflow-x-auto scrollbar-hidden py-4 px-2">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center shrink-0">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className={`px-3 py-1.5 rounded-md text-xs font-display font-semibold transition-all ${
              i === 0
                ? "bg-flame/20 text-flame border border-flame/30"
                : i === steps.length - 1
                ? "bg-gold/20 text-gold border border-gold/30"
                : "bg-muted text-muted-foreground border border-border hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            {step}
          </motion.div>
          {i < steps.length - 1 && (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.06 + 0.3, duration: 0.3 }}
              className="w-4 h-px bg-border mx-0.5 origin-left"
            />
          )}
        </div>
      ))}
    </div>
  );
};

export default PipelineFlow;
