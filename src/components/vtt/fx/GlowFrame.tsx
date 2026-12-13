import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  title?: string;
  accent?: "veil" | "flame" | "life" | "gold";
}

const accentMap = {
  veil: "from-veil/40 to-transparent text-veil-glow",
  flame: "from-flame/40 to-transparent text-flame-glow",
  life: "from-life/40 to-transparent text-life-glow",
  gold: "from-gold/40 to-transparent text-gold",
};

const GlowFrame = ({ children, className = "", strong, title, accent = "veil" }: Props) => (
  <div className={`${strong ? "glow-frame-strong" : "glow-frame"} relative overflow-hidden ${className}`}>
    {title && (
      <div className={`flex items-center gap-2 px-3 py-1.5 border-b border-border/60 bg-gradient-to-r ${accentMap[accent]}`}>
        <span className="w-1 h-3 bg-current rounded-full" />
        <span className="font-display text-[10px] font-bold tracking-[0.2em] uppercase">{title}</span>
      </div>
    )}
    <div className="relative">{children}</div>
  </div>
);

export default GlowFrame;
