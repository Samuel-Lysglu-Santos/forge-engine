import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export type EngineTheme = "flame" | "life" | "veil" | "gold" | "neutral";

interface EngineCardProps {
  number: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  theme: EngineTheme;
  details: string[];
  index: number;
  isActive?: boolean;
  onClick?: () => void;
}

const themeStyles: Record<EngineTheme, { border: string; glow: string; iconBg: string; accent: string }> = {
  flame: {
    border: "border-flame/20 hover:border-flame/50",
    glow: "shadow-[var(--shadow-flame)]",
    iconBg: "bg-flame/10",
    accent: "text-flame",
  },
  life: {
    border: "border-life/20 hover:border-life/50",
    glow: "shadow-[var(--shadow-life)]",
    iconBg: "bg-life/10",
    accent: "text-life",
  },
  veil: {
    border: "border-veil/20 hover:border-veil/50",
    glow: "shadow-[var(--shadow-veil)]",
    iconBg: "bg-veil/10",
    accent: "text-veil-glow",
  },
  gold: {
    border: "border-gold/20 hover:border-gold/50",
    glow: "shadow-[var(--shadow-gold)]",
    iconBg: "bg-gold/10",
    accent: "text-gold",
  },
  neutral: {
    border: "border-border hover:border-muted-foreground/30",
    glow: "",
    iconBg: "bg-muted",
    accent: "text-foreground",
  },
};

const EngineCard = ({ number, title, subtitle, icon: Icon, theme, details, index, isActive, onClick }: EngineCardProps) => {
  const styles = themeStyles[theme];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.02, y: -4 }}
      onClick={onClick}
      className={`relative cursor-pointer rounded-lg border bg-card p-5 transition-colors ${styles.border} ${isActive ? styles.glow : ""} group`}
    >
      {/* Number badge */}
      <div className={`absolute -top-3 -left-2 font-display text-xs font-bold px-2 py-0.5 rounded ${styles.iconBg} ${styles.accent}`}>
        {number}
      </div>

      {/* Icon */}
      <div className={`w-10 h-10 rounded-md ${styles.iconBg} flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${styles.accent}`} />
      </div>

      {/* Title */}
      <h3 className={`font-display font-bold text-sm mb-0.5 ${styles.accent}`}>{title}</h3>
      <p className="text-muted-foreground text-xs mb-3">{subtitle}</p>

      {/* Details */}
      <ul className="space-y-1">
        {details.map((d, i) => (
          <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
            <span className={`w-1 h-1 rounded-full ${styles.accent} opacity-60`} style={{ backgroundColor: 'currentColor' }} />
            {d}
          </li>
        ))}
      </ul>

      {/* Active indicator line */}
      {isActive && (
        <motion.div
          layoutId="activeEngine"
          className={`absolute bottom-0 left-3 right-3 h-0.5 rounded-full`}
          style={{ background: `var(--gradient-${theme === "neutral" ? "flame" : theme})` }}
        />
      )}
    </motion.div>
  );
};

export default EngineCard;
