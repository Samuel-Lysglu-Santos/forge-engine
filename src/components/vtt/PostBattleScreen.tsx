// Post-battle summary: performance, episode chain, auto-continue countdown.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Skull, ArrowRight, RotateCcw, X, Swords, Heart, Flame, Clock, Star } from "lucide-react";
import { getEpisode } from "@/data/vtt-episodes";

export interface BattleStats {
  turns: number;
  dmgDealt: number;
  dmgTaken: number;
  crits: number;
  heals: number;
  kos: number;
  startedAt: number;
}

interface Props {
  outcome: "victory" | "defeat";
  stats: BattleStats;
  currentSceneId?: string;
  onAdvance?: (nextSceneId?: string) => void;   // load next episode
  onReplay: () => void;                          // retry / clear snapshot
  onClose: () => void;                           // back to map
  autoAdvanceSeconds?: number;                   // default 10
}

const fmtTime = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function rate(stats: BattleStats, outcome: "victory" | "defeat") {
  if (outcome === "defeat") return { rank: "D", label: "QUEDA", tone: "hsl(0 85% 55%)" };
  let score = 0;
  score += stats.kos * 18;
  score += stats.crits * 12;
  score += Math.max(0, 60 - stats.dmgTaken / 4);
  score += Math.max(0, 40 - stats.turns * 2);
  if (score >= 110) return { rank: "SSS", label: "CANÇÃO PERFEITA", tone: "hsl(285 90% 70%)" };
  if (score >= 90)  return { rank: "SS",  label: "GRAÇA PLENA",     tone: "hsl(45 95% 60%)" };
  if (score >= 70)  return { rank: "S",   label: "DESPERTO",         tone: "hsl(45 80% 55%)" };
  if (score >= 50)  return { rank: "A",   label: "CONTROLE",         tone: "hsl(80 60% 55%)" };
  if (score >= 30)  return { rank: "B",   label: "CICATRIZ",         tone: "hsl(15 80% 55%)" };
  return { rank: "C", label: "SOBREVIVENTE", tone: "hsl(285 50% 55%)" };
}

const PostBattleScreen = ({
  outcome, stats, currentSceneId, onAdvance, onReplay, onClose, autoAdvanceSeconds = 10,
}: Props) => {
  const ep = getEpisode(currentSceneId);
  const nextEp = ep?.nextEpisodeId ? getEpisode(ep.nextEpisodeId) : undefined;
  const ranking = rate(stats, outcome);
  const duration = Math.max(0, Date.now() - stats.startedAt);
  const canAdvance = outcome === "victory" && !!nextEp && !!onAdvance;

  const [count, setCount] = useState(autoAdvanceSeconds);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!canAdvance || paused) return;
    if (count <= 0) { onAdvance?.(nextEp!.id); return; }
    const id = window.setTimeout(() => setCount((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [count, canAdvance, paused, onAdvance, nextEp]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="absolute inset-0 z-50 grid place-items-center bg-black/85 backdrop-blur-md p-6"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 22 }}
        className="relative w-full max-w-3xl glow-frame-strong bg-deep/95 px-8 py-7"
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-veil/10"
          title="Fechar"
        ><X className="w-4 h-4" /></button>

        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className={`w-14 h-14 rounded-full grid place-items-center ${outcome === "victory" ? "bg-gold/15 text-gold" : "bg-blood/15 text-blood-glow"}`}>
            {outcome === "victory" ? <Trophy className="w-7 h-7" /> : <Skull className="w-7 h-7" />}
          </div>
          <div className="flex-1">
            <div className="font-hud text-[10px] tracking-[0.4em] uppercase text-muted-foreground">
              {ep ? `${ep.title}` : "Encontro"}
            </div>
            <div
              className="font-display text-4xl font-black tracking-[0.18em]"
              style={{
                background: outcome === "victory" ? "var(--gradient-mystic)" : "var(--gradient-blood)",
                WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
              }}
            >
              {outcome === "victory" ? "VITÓRIA" : "DERROTA"}
            </div>
            <div className="font-lore text-sm italic text-muted-foreground">
              {outcome === "victory"
                ? (ep?.rewardLine ?? "A Aliança do Véu prevaleceu.")
                : "O Medo se levanta novamente. Tente outra abordagem."}
            </div>
          </div>
          <div className="text-right">
            <div className="font-hud text-[9px] tracking-[0.3em] uppercase text-muted-foreground">Rank</div>
            <div className="font-display text-5xl font-black leading-none" style={{ color: ranking.tone, textShadow: `0 0 24px ${ranking.tone}66` }}>
              {ranking.rank}
            </div>
            <div className="font-hud text-[9px] tracking-[0.25em] uppercase mt-0.5" style={{ color: ranking.tone }}>
              {ranking.label}
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
          <Stat icon={<Clock className="w-3.5 h-3.5" />} label="Tempo" value={fmtTime(duration)} />
          <Stat icon={<RotateCcw className="w-3.5 h-3.5" />} label="Turnos" value={stats.turns} />
          <Stat icon={<Swords className="w-3.5 h-3.5" />} label="Dano dado" value={stats.dmgDealt} accent="hsl(45 95% 60%)" />
          <Stat icon={<Flame className="w-3.5 h-3.5" />} label="Dano sofrido" value={stats.dmgTaken} accent="hsl(0 85% 60%)" />
          <Stat icon={<Star className="w-3.5 h-3.5" />} label="Críticos" value={stats.crits} accent="hsl(285 80% 65%)" />
          <Stat icon={<Heart className="w-3.5 h-3.5" />} label="Cura" value={stats.heals} accent="hsl(120 60% 55%)" />
        </div>

        {/* Next objective */}
        {outcome === "victory" && (
          <div className="glow-frame px-4 py-3 mb-5">
            <div className="font-hud text-[9px] tracking-[0.35em] uppercase text-veil-glow mb-1">Próximo objetivo</div>
            {nextEp ? (
              <>
                <div className="font-display text-base font-bold text-mystic-gradient">{nextEp.title}</div>
                <div className="font-lore text-sm italic text-muted-foreground mt-0.5">{nextEp.objective}</div>
              </>
            ) : (
              <div className="font-display text-base font-bold text-gold">Final da Campanha — Aguarde o próximo Ato.</div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded font-display text-[11px] tracking-[0.2em] border border-border text-muted-foreground hover:text-foreground hover:bg-veil/10 transition-colors"
          >
            VOLTAR AO MAPA
          </button>
          {outcome === "defeat" && (
            <button
              onClick={onReplay}
              className="px-4 py-2 rounded font-display text-[11px] tracking-[0.2em] border-2 border-blood/60 text-blood-glow hover:bg-blood/10 transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" /> TENTAR NOVAMENTE
            </button>
          )}
          {canAdvance && (
            <button
              onClick={() => onAdvance?.(nextEp!.id)}
              className="px-5 py-2 rounded font-display text-[11px] tracking-[0.25em] border-2 border-gold/70 text-gold hover:bg-gold/10 transition-colors flex items-center gap-2"
            >
              CONTINUAR <ArrowRight className="w-3.5 h-3.5" />
              <span className="ml-2 px-1.5 py-0.5 rounded bg-gold/15 font-hud text-[9px] tracking-[0.15em]">
                {paused ? "‖" : `${count}s`}
              </span>
            </button>
          )}
        </div>

        {canAdvance && (
          <div className="mt-2 text-right font-hud text-[9px] tracking-[0.25em] text-muted-foreground/70 uppercase">
            passe o mouse para pausar contagem
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

const Stat = ({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: number | string; accent?: string }) => (
  <div className="glow-frame px-2.5 py-2">
    <div className="flex items-center gap-1 font-hud text-[8px] tracking-[0.25em] uppercase text-muted-foreground">
      {icon} {label}
    </div>
    <div className="font-display text-lg font-black mt-0.5" style={{ color: accent ?? "hsl(45 25% 85%)" }}>
      {value}
    </div>
  </div>
);

export default PostBattleScreen;
