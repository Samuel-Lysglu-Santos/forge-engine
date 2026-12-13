import { Eye, Zap, Heart } from "lucide-react";

interface Props { fear: number; corruption: number; empathy: number; compact?: boolean }

const Meter = ({ icon, label, value, color, glowClass }: { icon: React.ReactNode; label: string; value: number; color: string; glowClass: string }) => (
  <div className="flex items-center gap-2 min-w-[120px]">
    <div className={`w-7 h-7 rounded-full grid place-items-center ${glowClass}`} style={{ background: `radial-gradient(circle at center, ${color}33, transparent 70%)`, color }}>
      {icon}
    </div>
    <div className="flex-1">
      <div className="flex items-baseline justify-between">
        <span className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">{label}</span>
        <span className="font-hud text-[10px]" style={{ color }}>{Math.round(value)}</span>
      </div>
      <div className="relative h-1 mt-0.5 bg-[hsl(240_10%_10%)] rounded-full overflow-hidden">
        <div className="absolute inset-y-0 left-0 transition-all duration-500" style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}, ${color}aa)`, boxShadow: `0 0 8px ${color}` }} />
      </div>
    </div>
  </div>
);

const EmotionMeters = ({ fear, corruption, empathy, compact }: Props) => (
  <div className={`flex ${compact ? "gap-2" : "gap-3"} glow-frame px-3 py-2`}>
    <Meter icon={<Eye className="w-3.5 h-3.5" />} label="Fear" value={fear} color="hsl(0 85% 55%)" glowClass={fear > 65 ? "anim-veil-pulse" : ""} />
    <Meter icon={<Zap className="w-3.5 h-3.5" />} label="Corruption" value={corruption} color="hsl(285 75% 60%)" glowClass={corruption > 60 ? "anim-veil-pulse" : ""} />
    <Meter icon={<Heart className="w-3.5 h-3.5" />} label="Empathy" value={empathy} color="hsl(200 90% 60%)" glowClass="" />
  </div>
);

export default EmotionMeters;
