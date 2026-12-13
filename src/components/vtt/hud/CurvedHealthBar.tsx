interface Props { hp: number; maxHp: number; size?: number; label?: string }

const CurvedHealthBar = ({ hp, maxHp, size = 120, label }: Props) => {
  const ratio = Math.max(0, Math.min(1, hp / maxHp));
  const radius = size / 2 - 8;
  const cx = size / 2, cy = size / 2;
  // Arc from 200° to -20° (240° total) opening downward
  const startAngle = 160 * Math.PI / 180;
  const endAngle = (160 + 220 * ratio) * Math.PI / 180;
  const fullEnd = (160 + 220) * Math.PI / 180;

  const arc = (sa: number, ea: number) => {
    const x1 = cx + radius * Math.cos(sa), y1 = cy + radius * Math.sin(sa);
    const x2 = cx + radius * Math.cos(ea), y2 = cy + radius * Math.sin(ea);
    const large = ea - sa > Math.PI ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
  };
  const color = ratio > 0.6 ? "hsl(45 90% 60%)" : ratio > 0.3 ? "hsl(25 90% 55%)" : "hsl(0 90% 55%)";
  const critical = ratio < 0.25;

  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <svg width={size} height={size} className={critical ? "anim-veil-pulse" : ""}>
        <defs>
          <filter id={`hp-glow-${size}`}>
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>
        <path d={arc(startAngle, fullEnd)} stroke="hsl(240 10% 14%)" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d={arc(startAngle, endAngle)} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round" filter={`url(#hp-glow-${size})`} style={{ transition: "all .25s" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="font-hud text-[9px] tracking-[0.2em] text-muted-foreground uppercase">{label ?? "HP"}</div>
        <div className="font-display text-base font-black" style={{ color }}>{Math.max(0, hp)}</div>
        <div className="font-hud text-[9px] text-muted-foreground">/{maxHp}</div>
      </div>
    </div>
  );
};

export default CurvedHealthBar;
