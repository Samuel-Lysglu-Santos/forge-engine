import { styleRank } from "@/hooks/useHudState";

const StyleRankDisplay = ({ score }: { score: number }) => {
  const { rank, label, color } = styleRank(score);
  if (score < 5) return null;
  return (
    <div className="flex flex-col items-end glow-frame px-3 py-1.5 anim-fade-in">
      <div className="flex items-baseline gap-2">
        <span className="font-hud text-[9px] tracking-[0.3em] text-muted-foreground uppercase">Style</span>
        <span className="font-display text-2xl font-black" style={{ color, textShadow: `0 0 18px ${color}` }}>{rank}</span>
      </div>
      <span className="font-display text-[9px] tracking-[0.3em]" style={{ color }}>{label}</span>
      <div className="w-full h-0.5 bg-[hsl(240_10%_10%)] rounded-full mt-1 overflow-hidden">
        <div className="h-full transition-all" style={{ width: `${score}%`, background: color, boxShadow: `0 0 6px ${color}` }} />
      </div>
    </div>
  );
};

export default StyleRankDisplay;
