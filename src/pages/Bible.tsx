import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import type { BookOpen} from "lucide-react";
import { Users, MapPin, Sparkles, Clock, Music, ArrowLeft, Map } from "lucide-react";
import { characters, dimensions, powers, timeline } from "@/data/lore";
import CharacterCard from "@/components/CharacterCard";
import DimensionCard from "@/components/DimensionCard";
import DimensionMap from "@/components/DimensionMap";
import PowerCard from "@/components/PowerCard";
import TimelineView from "@/components/TimelineView";
import SongSection from "@/components/SongSection";
import BackgroundEffects from "@/components/BackgroundEffects";

type Tab = "personagens" | "dimensoes" | "mapa" | "poderes" | "timeline" | "cancao";

const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "personagens", label: "Personagens", icon: Users },
  { id: "dimensoes", label: "Dimensões", icon: MapPin },
  { id: "mapa", label: "Mapa", icon: Map },
  { id: "poderes", label: "Poderes", icon: Sparkles },
  { id: "timeline", label: "Timeline", icon: Clock },
  { id: "cancao", label: "A Canção", icon: Music },
];

const Bible = () => {
  const [activeTab, setActiveTab] = useState<Tab>("personagens");

  return (
    <div className="relative min-h-screen bg-background">
      <BackgroundEffects />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors font-display"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          LYSGLU ENGINE
        </Link>

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-display font-bold bg-gold/10 text-gold border border-gold/20 tracking-wider">
              BÍBLIA DO UNIVERSO
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-glow-gold">
            CHAMA QUE QUEIMA DUAS VEZES
          </h1>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            A saga completa do universo Lysglu. Personagens, dimensões, poderes e a timeline da Graça.
          </p>
        </motion.header>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto scrollbar-hidden pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-display font-semibold transition-all shrink-0 ${
                  isActive
                    ? "bg-gold/15 text-gold border border-gold/30"
                    : "bg-muted text-muted-foreground border border-border hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "personagens" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {characters.map((char, i) => (
                <CharacterCard key={char.id} character={char} index={i} />
              ))}
            </div>
          )}

          {activeTab === "dimensoes" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dimensions.map((dim, i) => (
                <DimensionCard key={dim.id} dimension={dim} index={i} />
              ))}
            </div>
          )}

          {activeTab === "mapa" && <DimensionMap />}

          {activeTab === "poderes" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {powers.map((pow, i) => (
                <PowerCard key={pow.id} power={pow} index={i} />
              ))}
            </div>
          )}

          {activeTab === "timeline" && <TimelineView events={timeline} />}

          {activeTab === "cancao" && (
            <div className="max-w-2xl mx-auto">
              <SongSection />
            </div>
          )}
        </motion.div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center py-8 border-t border-border"
        >
          <p className="text-xs text-muted-foreground font-display">
            UNIVERSO LYSGLU — CHAMA QUE QUEIMA DUAS VEZES — Drakin Studios
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Bible;
