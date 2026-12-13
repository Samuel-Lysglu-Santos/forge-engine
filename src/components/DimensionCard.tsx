import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import type { Dimension } from "@/data/lore";

import tronoArt from "@/assets/dimensions/dimensao-trono.webp";
import bibliotecaArt from "@/assets/dimensions/biblioteca-primeiro-medo.webp";
import desertoArt from "@/assets/dimensions/deserto-eterno.webp";
import veuArt from "@/assets/dimensions/o-veu.webp";
import temploArt from "@/assets/dimensions/templo-aysha.webp";
import jasonArt from "@/assets/dimensions/dimensao-jason.webp";
import gracaArt from "@/assets/dimensions/dimensao-graca.webp";

const dimensionArt: Record<string, string> = {
  trono: tronoArt,
  biblioteca: bibliotecaArt,
  "deserto-aysha": desertoArt,
  "o-veu": veuArt,
  "templo-aysha": temploArt,
  "dimensao-jason": jasonArt,
  "dimensao-graca": gracaArt,
};

const themeAccent: Record<string, string> = {
  flame: "text-flame", life: "text-life", veil: "text-veil-glow", gold: "text-gold", neutral: "text-foreground",
};
const themeBorder: Record<string, string> = {
  flame: "border-flame/20", life: "border-life/20", veil: "border-veil/20", gold: "border-gold/20", neutral: "border-border",
};
const themeBg: Record<string, string> = {
  flame: "bg-flame/10", life: "bg-life/10", veil: "bg-veil/10", gold: "bg-gold/10", neutral: "bg-muted",
};

interface DimensionCardProps {
  dimension: Dimension;
  index: number;
}

const DimensionCard = ({ dimension, index }: DimensionCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const art = dimensionArt[dimension.id];

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`border rounded-lg bg-card overflow-hidden cursor-pointer transition-all ${themeBorder[dimension.theme]} ${expanded ? "shadow-lg" : ""}`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Art */}
      {art && (
        <div className="relative">
          <AspectRatio ratio={16 / 9}>
            <img loading="lazy" decoding="async" src={art} alt={dimension.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          </AspectRatio>
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <div>
              <h3 className={`font-display font-bold text-base ${themeAccent[dimension.theme]} drop-shadow-lg`}>
                {dimension.name}
              </h3>
              <p className="text-[10px] text-foreground/80 italic drop-shadow-md">{dimension.subtitle}</p>
            </div>
            {expanded ? (
              <ChevronUp className={`w-4 h-4 ${themeAccent[dimension.theme]} shrink-0`} />
            ) : (
              <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
            )}
          </div>
        </div>
      )}

      <div className="p-4">
        {!art && (
          <>
            <div className={`w-10 h-10 rounded-md ${themeBg[dimension.theme]} flex items-center justify-center mb-3`}>
              <MapPin className={`w-5 h-5 ${themeAccent[dimension.theme]}`} />
            </div>
            <h3 className={`font-display font-bold text-base ${themeAccent[dimension.theme]} mb-0.5`}>
              {dimension.name}
            </h3>
            <p className="text-xs text-muted-foreground italic mb-3">{dimension.subtitle}</p>
          </>
        )}

        <p className="text-xs text-foreground/80 leading-relaxed mb-3">{dimension.description}</p>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden space-y-3"
            >
              <div>
                <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Clima</span>
                <p className="text-xs text-foreground/70 mt-0.5">{dimension.climate}</p>
              </div>

              <div>
                <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Características</span>
                <ul className="mt-1 space-y-0.5">
                  {dimension.features.map((f) => (
                    <li key={f} className="text-xs text-foreground/60 flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${themeBg[dimension.theme]}`} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              {dimension.creatures && (
                <div className="pt-2 border-t border-border">
                  <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Criaturas</span>
                  {dimension.creatures.map((c) => (
                    <p key={c} className="text-xs text-crimson mt-0.5">{c}</p>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default DimensionCard;
