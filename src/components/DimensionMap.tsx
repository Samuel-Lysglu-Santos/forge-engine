import { useState } from "react";
import { motion } from "framer-motion";
import { dimensions } from "@/data/lore";

import tronoArt from "@/assets/dimensions/dimensao-trono.webp";
import bibliotecaArt from "@/assets/dimensions/biblioteca-primeiro-medo.webp";
import desertoArt from "@/assets/dimensions/deserto-eterno.webp";
import veuArt from "@/assets/dimensions/o-veu.webp";

const dimensionArt: Record<string, string> = {
  trono: tronoArt,
  biblioteca: bibliotecaArt,
  "deserto-aysha": desertoArt,
  "o-veu": veuArt,
};

const themeColor: Record<string, string> = {
  flame: "hsl(15 85% 55%)",
  life: "hsl(80 60% 50%)",
  veil: "hsl(270 50% 35%)",
  gold: "hsl(45 90% 60%)",
  neutral: "hsl(0 0% 50%)",
};

// Positions for each dimension node on the map (percentage-based)
const nodePositions: Record<string, { x: number; y: number }> = {
  trono: { x: 50, y: 15 },
  biblioteca: { x: 20, y: 35 },
  "templo-aysha": { x: 75, y: 40 },
  "deserto-aysha": { x: 85, y: 70 },
  "dimensao-jason": { x: 15, y: 70 },
  "o-veu": { x: 50, y: 85 },
  "dimensao-graca": { x: 50, y: 50 },
};

// Connections between dimensions
const connections: [string, string][] = [
  ["dimensao-graca", "trono"],
  ["dimensao-graca", "biblioteca"],
  ["dimensao-graca", "templo-aysha"],
  ["dimensao-graca", "o-veu"],
  ["dimensao-graca", "dimensao-jason"],
  ["trono", "o-veu"],
  ["templo-aysha", "deserto-aysha"],
  ["biblioteca", "o-veu"],
  ["dimensao-jason", "o-veu"],
];

const DimensionMap = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedDim = dimensions.find((d) => d.id === selected);

  return (
    <div className="space-y-4">
      <h3 className="font-display text-sm font-bold text-gold flex items-center gap-2">
        🗺️ MAPA DAS DIMENSÕES
      </h3>

      <div className="relative bg-deep rounded-lg border border-border overflow-hidden" style={{ aspectRatio: "16/9" }}>
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-veil/5 via-transparent to-flame/5" />

        {/* SVG Connections */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {connections.map(([from, to], i) => {
            const a = nodePositions[from];
            const b = nodePositions[to];
            if (!a || !b) return null;
            const isActive = selected === from || selected === to;
            return (
              <motion.line
                key={i}
                x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={isActive ? "hsl(45 90% 60%)" : "hsl(0 0% 30%)"}
                strokeWidth={isActive ? 0.4 : 0.15}
                strokeDasharray={isActive ? "none" : "1 1"}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.5, delay: i * 0.1 }}
              />
            );
          })}
        </svg>

        {/* Dimension Nodes */}
        {dimensions.map((dim, i) => {
          const pos = nodePositions[dim.id];
          if (!pos) return null;
          const art = dimensionArt[dim.id];
          const isSelected = selected === dim.id;
          const color = themeColor[dim.theme];

          return (
            <motion.div
              key={dim.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.1, type: "spring" }}
              onClick={() => setSelected(isSelected ? null : dim.id)}
              className={`absolute cursor-pointer transition-all duration-300 ${isSelected ? "z-20" : "z-10"}`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <div
                className={`rounded-full overflow-hidden border-2 transition-all ${
                  isSelected ? "w-16 h-16 sm:w-20 sm:h-20 shadow-lg" : "w-10 h-10 sm:w-12 sm:h-12 hover:scale-110"
                }`}
                style={{ borderColor: color }}
              >
                {art ? (
                  <img loading="lazy" decoding="async" src={art} alt={dim.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] font-display font-bold" style={{ backgroundColor: `${color}20`, color }}>
                    {dim.name.charAt(0)}
                  </div>
                )}
              </div>
              <p className={`text-center mt-1 font-display font-bold transition-all ${
                isSelected ? "text-[10px] sm:text-xs" : "text-[8px] sm:text-[10px]"
              }`} style={{ color }}>
                {dim.name.replace("Dimensão ", "").replace("Deserto de ", "").replace("Templo de ", "")}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Selected dimension detail */}
      {selectedDim && (
        <motion.div
          key={selectedDim.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border rounded-lg p-4 space-y-2"
          style={{ borderColor: `${themeColor[selectedDim.theme]}40` }}
        >
          <h4 className="font-display font-bold text-sm" style={{ color: themeColor[selectedDim.theme] }}>
            {selectedDim.name}
          </h4>
          <p className="text-xs text-muted-foreground italic">{selectedDim.subtitle}</p>
          <p className="text-xs text-foreground/80 leading-relaxed">{selectedDim.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {selectedDim.features.map((f) => (
              <span key={f} className="px-2 py-0.5 rounded text-[9px] font-display bg-muted text-muted-foreground border border-border">
                {f}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default DimensionMap;
