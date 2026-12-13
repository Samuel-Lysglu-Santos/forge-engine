import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Character } from "@/data/lore";
import { AspectRatio } from "@/components/ui/aspect-ratio";

import leoniArt from "@/assets/characters/leoni-card.webp";
import ayshaArt from "@/assets/characters/aysha-card.webp";
import hannaArt from "@/assets/characters/hanna-card.webp";
import peytonArt from "@/assets/characters/peyton-card.webp";
import reiDoMedoArt from "@/assets/characters/rei-do-medo-card.webp";
import samuelArt from "@/assets/characters/samuel-card.webp";
import yasmimArt from "@/assets/characters/yasmim-card.webp";
import yunaArt from "@/assets/characters/yuna-card.webp";
import jasonArt from "@/assets/characters/jason-card.webp";
import jayneArt from "@/assets/characters/jayne-card.webp";
import kaedArt from "@/assets/characters/kaed-card.webp";
import justoRenovoArt from "@/assets/characters/justo-renovo-card.webp";
import fenixArt from "@/assets/characters/fenix-card.webp";
import tigreArt from "@/assets/characters/tigre-card.webp";
import kaelenArt from "@/assets/characters/kaelen-card.webp";

const characterArt: Record<string, string> = {
  leoni: leoniArt,
  aysha: ayshaArt,
  hanna: hannaArt,
  peyton: peytonArt,
  "rei-medo": reiDoMedoArt,
  samuel: samuelArt,
  yasmim: yasmimArt,
  yuna: yunaArt,
  "jason-jovem": jasonArt,
  "jason-guardiao": jasonArt,
  jayne: jayneArt,
  kaed: kaedArt,
  "justo-renovo": justoRenovoArt,
  fenix: fenixArt,
  "tigre-veu": tigreArt,
  kaelen: kaelenArt,
};

const themeAccent: Record<string, string> = {
  flame: "text-flame",
  life: "text-life",
  veil: "text-veil-glow",
  gold: "text-gold",
  neutral: "text-foreground",
};
const themeBorder: Record<string, string> = {
  flame: "border-flame/20 hover:border-flame/40",
  life: "border-life/20 hover:border-life/40",
  veil: "border-veil/20 hover:border-veil/40",
  gold: "border-gold/20 hover:border-gold/40",
  neutral: "border-border",
};
const themeBg: Record<string, string> = {
  flame: "bg-flame/10",
  life: "bg-life/10",
  veil: "bg-veil/10",
  gold: "bg-gold/10",
  neutral: "bg-muted",
};
const statusLabels: Record<string, { label: string; color: string }> = {
  vivo: { label: "Vivo", color: "bg-life/20 text-life" },
  "espírito": { label: "Espírito", color: "bg-veil/20 text-veil-glow" },
  desconhecido: { label: "???", color: "bg-muted text-muted-foreground" },
  "guardião": { label: "Guardião", color: "bg-gold/20 text-gold" },
};

interface CharacterCardProps {
  character: Character;
  index: number;
}

const CharacterCard = ({ character, index }: CharacterCardProps) => {
  const Icon = character.icon;
  const status = statusLabels[character.status];
  const art = characterArt[character.id];
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`border rounded-lg bg-card overflow-hidden transition-colors ${themeBorder[character.theme]} group cursor-pointer`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Concept Art */}
      {art && (
        <div className="relative">
          <AspectRatio ratio={3 / 4} className="bg-black">
            <img loading="lazy" decoding="async"
              src={art}
              alt={`${character.name} concept art`}
              className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 transition-opacity"
            />
          </AspectRatio>
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <h3 className={`font-display font-bold text-lg ${themeAccent[character.theme]} drop-shadow-lg`}>
              {character.name}
            </h3>
            <p className="text-xs text-foreground/80 italic drop-shadow">{character.title}</p>
          </div>
          <span className={`absolute top-3 right-3 text-[10px] font-display font-bold px-2 py-0.5 rounded ${status.color} backdrop-blur-sm`}>
            {status.label}
          </span>
        </div>
      )}

      <div className="p-5">
        {/* No-art fallback header */}
        {!art && (
          <div className="flex items-start justify-between mb-3">
            <div className={`w-10 h-10 rounded-md ${themeBg[character.theme]} flex items-center justify-center`}>
              <Icon className={`w-5 h-5 ${themeAccent[character.theme]}`} />
            </div>
            <span className={`text-[10px] font-display font-bold px-2 py-0.5 rounded ${status.color}`}>
              {status.label}
            </span>
          </div>
        )}

        {!art && (
          <>
            <h3 className={`font-display font-bold text-base ${themeAccent[character.theme]} mb-0.5`}>
              {character.name}
            </h3>
            <p className="text-xs text-muted-foreground mb-3 italic">{character.title}</p>
          </>
        )}

        <p className="text-xs text-foreground/80 mb-3 leading-relaxed">{character.description}</p>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              {/* Appearance */}
              <div className="mb-2">
                <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Aparência</span>
                <p className="text-xs text-foreground/70 mt-0.5">{character.appearance}</p>
              </div>

              {/* Power */}
              {character.power && (
                <div className="mb-2">
                  <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Poder</span>
                  <p className={`text-xs ${themeAccent[character.theme]} font-semibold mt-0.5`}>{character.power}</p>
                  {character.powerDescription && (
                    <p className="text-xs text-foreground/60">{character.powerDescription}</p>
                  )}
                </div>
              )}

              {/* Aura */}
              {character.aura && (
                <div className="mb-2">
                  <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Aura</span>
                  <p className="text-xs text-foreground/60 mt-0.5">{character.aura}</p>
                </div>
              )}

              {/* Relationships */}
              <div className="mt-3 pt-3 border-t border-border">
                <span className="text-[10px] font-display font-semibold text-muted-foreground uppercase tracking-wider">Vínculos</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {character.relationships.map((r) => (
                    <span key={r} className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expand hint */}
        <p className="text-[10px] text-muted-foreground mt-2 text-center font-display">
          {expanded ? "▲ recolher" : "▼ expandir detalhes"}
        </p>
      </div>
    </motion.div>
  );
};

export default CharacterCard;
