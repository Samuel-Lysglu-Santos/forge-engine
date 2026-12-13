import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen, Globe, Sparkles, Bug, User, PenTool,
  Palette, Film, Zap, Music, Clapperboard, Brain,
} from "lucide-react";
import type { EngineTheme } from "@/components/EngineCard";
import EngineCard from "@/components/EngineCard";
import PipelineFlow from "@/components/PipelineFlow";
import EngineInput from "@/components/EngineInput";
import SecretEngines from "@/components/SecretEngines";
import BackgroundEffects from "@/components/BackgroundEffects";

const engines: {
  number: string; title: string; subtitle: string;
  icon: typeof BookOpen; theme: EngineTheme; details: string[];
}[] = [
  { number: "01", title: "LORE ENGINE", subtitle: "Guardião da continuidade", icon: BookOpen, theme: "veil", details: ["Bíblia do mundo", "Linha do tempo", "Regras do Véu"] },
  { number: "02", title: "WORLD ENGINE", subtitle: "Criador de mundos", icon: Globe, theme: "life", details: ["Geografia", "Clima espiritual", "Arquitetura"] },
  { number: "03", title: "POWER ENGINE", subtitle: "Sistema de poderes", icon: Sparkles, theme: "flame", details: ["Origem", "Manifestação visual", "Evolução"] },
  { number: "04", title: "CREATURE ENGINE", subtitle: "Criador de monstros", icon: Bug, theme: "veil", details: ["Aberrações", "Espíritos", "Entidades"] },
  { number: "05", title: "CHARACTER ENGINE", subtitle: "Forja de personagens", icon: User, theme: "flame", details: ["Aparência", "Aura", "Paleta"] },
  { number: "06", title: "STORY ENGINE", subtitle: "Motor narrativo", icon: PenTool, theme: "gold", details: ["Roteiro", "Diálogo", "Estrutura dramática"] },
  { number: "07", title: "VISUAL ENGINE", subtitle: "Direção de arte", icon: Palette, theme: "flame", details: ["Concept art", "Storyboard", "Dark fantasy anime"] },
  { number: "08", title: "ANIMATION ENGINE", subtitle: "Motor de movimento", icon: Film, theme: "gold", details: ["Gennga", "Douga", "Timing"] },
  { number: "09", title: "VFX ENGINE", subtitle: "Supervisor de efeitos", icon: Zap, theme: "flame", details: ["Partículas", "Distorções", "Energia"] },
  { number: "10", title: "SOUND ENGINE", subtitle: "Design sonoro", icon: Music, theme: "life", details: ["Trilha", "Efeitos", "Ambiente"] },
  { number: "11", title: "EDIT ENGINE", subtitle: "Direção final", icon: Clapperboard, theme: "gold", details: ["Cortes", "Ritmo", "Transições"] },
  { number: "12", title: "PROMPT ENGINE", subtitle: "Cérebro da IA", icon: Brain, theme: "veil", details: ["Style system", "Prompt automático", "16K output"] },
];

const Index = () => {
  const [activeEngine, setActiveEngine] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen bg-background">
      <BackgroundEffects />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-3"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-display font-bold bg-flame/10 text-flame border border-flame/20 tracking-wider">
              STUDIO GRADE
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-display font-bold bg-muted text-muted-foreground border border-border tracking-wider">
              v4.2
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-glow-flame">
            LYSGLU ENGINE
          </h1>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            15 motores integrados. Da ideia ao episódio cinematográfico.
            <br />
            Um estúdio automático de anime.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            <Link
              to="/biblia"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-gold/10 text-gold border border-gold/20 text-xs font-display font-semibold hover:bg-gold/20 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Bíblia do Universo
            </Link>
            <Link
              to="/vtt"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-veil/10 text-veil-glow border border-veil/20 text-xs font-display font-semibold hover:bg-veil/20 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              Herança do Véu — VTT
            </Link>
            <Link
              to="/mundo"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-flame/10 text-flame border border-flame/20 text-xs font-display font-semibold hover:bg-flame/20 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              Mundo 3D
            </Link>
          </div>
        </motion.header>

        {/* Pipeline Flow */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <PipelineFlow />
        </motion.section>

        {/* Engine Grid */}
        <section>
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="font-display text-lg font-bold mb-4 text-foreground"
          >
            <span className="text-flame">⚙️</span> Motores do Pipeline
          </motion.h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {engines.map((engine, i) => (
              <EngineCard
                key={engine.number}
                {...engine}
                index={i}
                isActive={activeEngine === i}
                onClick={() => setActiveEngine(activeEngine === i ? null : i)}
              />
            ))}
          </div>
        </section>

        {/* Engine Input */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="font-display text-lg font-bold mb-4 text-foreground">
            <span className="text-gold">🚀</span> Ativar LYSGLU ENGINE
          </h2>
          <EngineInput />
        </motion.section>

        {/* Secret Engines */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <h2 className="font-display text-lg font-bold mb-4 text-foreground">
            <span className="text-gold">🔒</span> Motores Secretos — v4 Preview
          </h2>
          <SecretEngines />
        </motion.section>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="text-center py-8 border-t border-border"
        >
          <p className="text-xs text-muted-foreground font-display">
            LYSGLU ENGINE v4.2 — STUDIO PIPELINE — Drakin Studios
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Index;
