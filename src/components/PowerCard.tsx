import { motion } from "framer-motion";
import type { Power } from "@/data/lore";

const themeAccent: Record<string, string> = {
  flame: "text-flame", life: "text-life", veil: "text-veil-glow", gold: "text-gold", neutral: "text-foreground",
};
const themeBorder: Record<string, string> = {
  flame: "border-flame/20", life: "border-life/20", veil: "border-veil/20", gold: "border-gold/20", neutral: "border-border",
};
const themeBg: Record<string, string> = {
  flame: "bg-flame/10", life: "bg-life/10", veil: "bg-veil/10", gold: "bg-gold/10", neutral: "bg-muted",
};

interface PowerCardProps {
  power: Power;
  index: number;
}

const PowerCard = ({ power, index }: PowerCardProps) => {
  const Icon = power.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`border rounded-lg bg-card p-5 ${themeBorder[power.theme]}`}
    >
      <div className={`w-10 h-10 rounded-md ${themeBg[power.theme]} flex items-center justify-center mb-3`}>
        <Icon className={`w-5 h-5 ${themeAccent[power.theme]}`} />
      </div>

      <h3 className={`font-display font-bold text-base ${themeAccent[power.theme]} mb-1`}>{power.name}</h3>
      <p className="text-xs text-muted-foreground mb-3">Portador: <span className="text-foreground/80">{power.wielder}</span></p>

      <div className="space-y-2">
        <div>
          <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Origem</span>
          <p className="text-xs text-foreground/70 mt-0.5">{power.origin}</p>
        </div>
        <div>
          <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Efeito</span>
          <p className="text-xs text-foreground/80 mt-0.5">{power.effect}</p>
        </div>
        <div>
          <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Forma Visual</span>
          <p className={`text-xs ${themeAccent[power.theme]} mt-0.5`}>{power.visualForm}</p>
        </div>
        <div>
          <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Custo</span>
          <p className="text-xs text-crimson mt-0.5">{power.cost}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default PowerCard;
