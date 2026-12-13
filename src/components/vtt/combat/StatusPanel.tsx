import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, X, ArrowDownAz, ArrowUpAz, Info } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import GlowFrame from "../fx/GlowFrame";
import {
  effectMeta,
  sortEffects,
  type ActiveEffect,
  type EffectKind,
  type EffectFilter,
  type EffectSortKey,
  type EffectSortDir,
} from "./effects";
import type { VTTCharacter } from "@/data/vtt-characters";

interface Props {
  open: boolean;
  onClose: () => void;
  effects: ActiveEffect[];
  tokens: VTTCharacter[];
  sceneName?: string;
}

const ORDER: EffectKind[] = ["buff", "debuff", "condition"];

const FILTERS: { key: EffectFilter; label: string }[] = [
  { key: "all", label: "Todos" },
  { key: "buff", label: "Buffs" },
  { key: "debuff", label: "Debuffs" },
  { key: "condition", label: "Condições" },
];

const SORTS: { key: EffectSortKey; label: string }[] = [
  { key: "turnsLeft", label: "Turnos restantes" },
  { key: "duration", label: "Duração total" },
];

const EffectRow = ({ eff, name, color, ring }: { eff: ActiveEffect; name: string; color: string; ring: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div
          role="button"
          tabIndex={0}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onClick={() => setOpen((o) => !o)}
          className={`group flex items-center gap-3 rounded-md border px-3 py-2 cursor-help outline-none focus-visible:ring-1 focus-visible:ring-veil ${ring}`}
        >
          <span className="text-lg leading-none">{eff.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-hud text-sm text-foreground truncate">{eff.name}</span>
              <span className="font-lore text-[11px] text-muted-foreground truncate">· {name}</span>
              <Info className="w-3 h-3 text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            </div>
            <div className="font-lore text-[11px] text-muted-foreground truncate">{eff.desc}</div>
          </div>
          <div className="text-right shrink-0">
            <div className={`font-hud text-base leading-none ${color}`}>{eff.turnsLeft}</div>
            <div className="font-hud text-[8px] tracking-[0.15em] text-muted-foreground uppercase">
              de {eff.duration} turnos
            </div>
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent
        side="left"
        align="start"
        className="w-72 border-veil/40"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg leading-none">{eff.icon}</span>
          <div>
            <div className="font-hud text-sm text-foreground">{eff.name}</div>
            <div className={`font-hud text-[9px] tracking-[0.25em] uppercase ${color}`}>{effectMeta[eff.kind].label.replace(/s$/, "")}</div>
          </div>
        </div>
        <dl className="space-y-2">
          <div>
            <dt className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">Alvo</dt>
            <dd className="font-lore text-[12px] text-foreground">{name}</dd>
          </div>
          <div>
            <dt className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">Origem</dt>
            <dd className="font-lore text-[12px] text-foreground">{eff.source ?? "Desconhecida"}</dd>
          </div>
          <div>
            <dt className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">Descrição</dt>
            <dd className="font-lore text-[12px] text-muted-foreground">{eff.desc}</dd>
          </div>
          <div>
            <dt className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">Regra de duração</dt>
            <dd className="font-lore text-[12px] text-muted-foreground">
              {eff.durationRule ?? `Dura ${eff.duration} turnos; perde 1 por turno de combate.`}
            </dd>
          </div>
          <div className={`font-hud text-[11px] ${color}`}>
            {eff.turnsLeft} de {eff.duration} turnos restantes
          </div>
        </dl>
      </PopoverContent>
    </Popover>
  );
};

const StatusPanel = ({ open, onClose, effects, tokens, sceneName }: Props) => {
  const [filter, setFilter] = useState<EffectFilter>("all");
  const [sortKey, setSortKey] = useState<EffectSortKey>("turnsLeft");
  const [sortDir, setSortDir] = useState<EffectSortDir>("asc");

  const nameOf = (id: string) => tokens.find((t) => t.id === id)?.name ?? "—";

  const visibleKinds = filter === "all" ? ORDER : [filter];

  const counts = useMemo(() => {
    const c: Record<EffectKind, number> = { buff: 0, debuff: 0, condition: 0 };
    for (const e of effects) c[e.kind] += 1;
    return c;
  }, [effects]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-40 grid place-items-center bg-deep/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-[min(560px,92vw)] max-h-[80vh] overflow-hidden"
          >
            <GlowFrame strong className="px-5 py-4">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-veil-glow" />
                  <div>
                    <div className="font-hud text-[9px] tracking-[0.3em] text-muted-foreground uppercase">
                      Estado de Combate
                    </div>
                    <div className="font-display text-base font-bold text-mystic-gradient">
                      {sceneName ?? "Encontro atual"}
                    </div>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-md glow-frame text-muted-foreground hover:text-foreground transition-colors"
                  title="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Filtros + ordenação */}
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <div className="flex items-center gap-1">
                  {FILTERS.map((f) => {
                    const active = filter === f.key;
                    const n = f.key === "all" ? effects.length : counts[f.key as EffectKind];
                    return (
                      <button
                        key={f.key}
                        onClick={() => setFilter(f.key)}
                        className={`px-2 py-1 rounded font-hud text-[9px] tracking-[0.15em] uppercase border transition-colors ${
                          active
                            ? "bg-veil/20 text-veil-glow border-veil/50"
                            : "text-muted-foreground border-border/60 hover:text-foreground hover:border-border"
                        }`}
                      >
                        {f.label} · {n}
                      </button>
                    );
                  })}
                </div>
                <div className="flex-1" />
                <div className="flex items-center gap-1">
                  <select
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value as EffectSortKey)}
                    className="bg-[hsl(240_14%_5%)] border border-border/60 rounded px-2 py-1 text-[9px] font-hud tracking-[0.1em] text-foreground focus:outline-none focus:ring-1 focus:ring-veil"
                    aria-label="Ordenar por"
                  >
                    {SORTS.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                    className="p-1.5 rounded glow-frame text-muted-foreground hover:text-foreground transition-colors"
                    title={sortDir === "asc" ? "Crescente (menor primeiro)" : "Decrescente (maior primeiro)"}
                  >
                    {sortDir === "asc" ? <ArrowUpAz className="w-3.5 h-3.5" /> : <ArrowDownAz className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-4 overflow-y-auto max-h-[52vh] pr-1">
                {effects.length === 0 && (
                  <div className="font-lore italic text-sm text-muted-foreground text-center py-6">
                    Nenhum buff, debuff ou condição ativa neste momento.
                  </div>
                )}

                {effects.length > 0 && visibleKinds.every((k) => counts[k] === 0) && (
                  <div className="font-lore italic text-sm text-muted-foreground text-center py-6">
                    Nenhum efeito nesta categoria.
                  </div>
                )}

                {visibleKinds.map((kind) => {
                  const items = sortEffects(effects.filter((e) => e.kind === kind), sortKey, sortDir);
                  if (items.length === 0) return null;
                  const meta = effectMeta[kind];
                  return (
                    <div key={kind}>
                      <div className={`font-hud text-[10px] tracking-[0.3em] uppercase mb-1.5 ${meta.color}`}>
                        {meta.label} · {items.length}
                      </div>
                      <div className="space-y-1.5">
                        {items.map((e) => (
                          <EffectRow
                            key={e.id}
                            eff={e}
                            name={nameOf(e.targetId)}
                            color={meta.color}
                            ring={meta.ring}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlowFrame>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StatusPanel;
