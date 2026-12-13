import { Swords, Sparkles, Shield, SkipForward, ArrowLeft, Timer, Zap, ShieldOff } from "lucide-react";
import type { VTTAbility, VTTCharacter } from "@/data/vtt-characters";
import { basicAttackOf, defaultTargetType, themeColor, elementOfAbility, elementOfBasic } from "./rules";
import { elementInfo, hitsWeakness, type ElementId } from "@/data/elements";

export type Menu = "main" | "skills" | "target";

interface Props {
  actor: VTTCharacter | null;
  menu: Menu;
  selectedAbility: VTTAbility | null;
  enemyBusy: boolean;
  lastAction: string | null;
  cooldownOf: (tokenId: string, abilityId: string) => number;
  limitReady?: boolean;
  onLimit?: () => void;
  /** Fraquezas elementais dos inimigos vivos. */
  enemyWeaknesses?: ElementId[];
  onMenu: (m: Menu) => void;
  onPickAbility: (a: VTTAbility) => void;
  onAttack: () => void;
  onDefend: () => void;
  onPass: () => void;
  onCancel: () => void;
}

const targetLabel = (a: VTTAbility) => {
  const tt = defaultTargetType(a);
  if (tt === "self") return "Em si";
  if (tt === "ally-aoe") return "Aliados (área)";
  if (tt === "ally-single") return "Aliado";
  if (tt === "enemy-aoe") return "Inimigos (área)";
  return "Inimigo";
};

const WeakBadge = ({ color }: { color: string }) => (
  <span
    className="inline-flex items-center gap-0.5 px-1 rounded-full font-hud text-[8px] tracking-wider uppercase"
    style={{ color, border: `1px solid ${color}`, background: `${color}22` }}
    title="Explora a fraqueza de um inimigo — enche o Atordoamento mais rápido"
  >
    <ShieldOff className="w-2.5 h-2.5" /> fraq.
  </span>
);


const ActionBar = ({
  actor, menu, selectedAbility, enemyBusy, lastAction, cooldownOf, limitReady, onLimit,
  enemyWeaknesses = [],
  onMenu, onPickAbility, onAttack, onDefend, onPass, onCancel,
}: Props) => {
  const accent = actor ? themeColor[actor.theme] ?? "hsl(45 90% 60%)" : "hsl(45 90% 60%)";
  const uniqueWeak = Array.from(new Set(enemyWeaknesses));
  const exploits = (el: ElementId) => uniqueWeak.some((w) => hitsWeakness(el, w));
  const basicEl = actor ? elementOfBasic(actor) : undefined;


  return (
    <div className="relative z-20 border-t-2 border-border/60 bg-[hsl(240_30%_4%/0.94)] backdrop-blur-md px-3 sm:px-6 py-3 sm:py-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Ator atual */}
        <div className="flex items-center gap-3 sm:min-w-[210px]">
          <div
            className={`w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 overflow-hidden shrink-0 ${enemyBusy ? "animate-pulse" : ""}`}
            style={{ borderColor: accent }}
          >
            {actor?.imageUrl ? (
              <img src={actor.imageUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full grid place-items-center bg-background font-display text-xs font-black" style={{ color: accent }}>
                {actor?.name.slice(0, 2).toUpperCase() ?? "--"}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="font-hud text-[9px] tracking-[0.3em] uppercase" style={{ color: accent }}>
              {enemyBusy ? "Barras enchendo…" : "Barra cheia · sua vez"}
            </div>
            <div className="font-display text-sm sm:text-base font-bold text-foreground truncate">
              {actor?.name ?? "—"}
            </div>
            <div className="font-hud text-[10px] text-muted-foreground truncate">
              {lastAction ?? (actor ? `HP ${actor.hp}/${actor.maxHp}` : "")}
            </div>
          </div>
        </div>

        {/* Ações */}
        <div className="flex-1 min-w-0">
          {enemyBusy || !actor ? (
            <div className="font-hud text-[11px] tracking-[0.3em] text-muted-foreground uppercase">
              tempo correndo — aguarde sua barra de espera encher
            </div>
          ) : menu === "main" ? (
            <div className="space-y-2">
              {uniqueWeak.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 font-hud text-[9px] tracking-[0.2em] uppercase text-muted-foreground">
                  <ShieldOff className="w-3 h-3" /> fraquezas inimigas:
                  {uniqueWeak.map((w) => {
                    const info = elementInfo(w);
                    return (
                      <span key={w} className="inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded-full"
                        style={{ color: info.color, border: `1px solid ${info.color}66`, background: `${info.color}1f` }}>
                        <span className="text-[11px] leading-none">{info.sigil}</span> {info.name}
                      </span>
                    );
                  })}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <Btn icon={Swords} label="Atacar" sub={basicAttackOf(actor).dice} accent="hsl(15 85% 60%)" onClick={onAttack}
                  badge={basicEl && exploits(basicEl) ? <WeakBadge color={elementInfo(basicEl).color} /> : undefined} />
                <Btn icon={Sparkles} label="Habilidade" sub={`${actor.abilities.length} disponíveis`} accent="hsl(285 70% 60%)" onClick={() => onMenu("skills")}
                  badge={actor.abilities.some((a) => exploits(elementOfAbility(a))) ? <WeakBadge color="hsl(52 95% 62%)" /> : undefined} />
                <Btn icon={Shield} label="Defender" sub="−50% dano" accent="hsl(45 90% 60%)" onClick={onDefend} />
                <Btn icon={SkipForward} label="Aguardar" sub="zera a barra" accent="hsl(240 10% 55%)" onClick={onPass} />
                {limitReady && onLimit && (
                  <Btn icon={Zap} label="LIMITE" sub="dano massivo em área" accent="hsl(285 80% 65%)" onClick={onLimit} />
                )}
              </div>
            </div>
          ) : menu === "skills" ? (
            <div className="flex flex-wrap gap-2">
              {actor.abilities.map((ab) => {
                const cd = cooldownOf(actor.id, ab.id);
                const disabled = cd > 0;
                const abEl = elementInfo(elementOfAbility(ab));
                const weakHit = exploits(abEl.id);
                return (
                  <button
                    key={ab.id}
                    onClick={() => !disabled && onPickAbility(ab)}
                    disabled={disabled}
                    title={ab.description}
                    className="min-w-[150px] px-3 py-2 rounded-lg border-2 bg-background/60 text-left transition-all hover:bg-background/90 hover:-translate-y-0.5 disabled:opacity-40 disabled:translate-y-0 disabled:cursor-not-allowed"
                    style={{
                      borderColor: weakHit ? abEl.color : `${themeColor[ab.theme]}55`,
                      borderLeftColor: weakHit ? abEl.color : themeColor[ab.theme],
                      borderLeftWidth: 4,
                      boxShadow: weakHit && !disabled ? `0 0 14px ${abEl.color}66` : undefined,
                    }}
                  >
                    <div className="font-display text-xs font-bold text-foreground truncate flex items-center gap-1">
                      {ab.name}
                      {weakHit && !disabled && <WeakBadge color={abEl.color} />}
                    </div>
                    <div className="font-hud text-[9px] text-muted-foreground tracking-wider flex items-center gap-1">
                      <span style={{ color: abEl.color }}>{abEl.sigil} {abEl.name}</span> · {ab.dice} · {targetLabel(ab)}
                      {disabled && <span className="inline-flex items-center gap-0.5 text-gold"><Timer className="w-3 h-3" />{cd}</span>}
                    </div>
                  </button>
                );
              })}

              <button
                onClick={onCancel}
                className="px-3 py-2 rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30 text-xs font-display tracking-wider flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <div className="font-hud text-[11px] tracking-[0.28em] text-gold uppercase animate-pulse">
                {selectedAbility
                  ? `Escolha o alvo · ${selectedAbility.name} (${targetLabel(selectedAbility)})`
                  : "Escolha um inimigo para atacar"}
              </div>
              <button
                onClick={onCancel}
                className="px-3 py-1.5 rounded-lg border border-border/50 text-muted-foreground hover:text-foreground hover:bg-muted/30 text-xs font-display tracking-wider"
              >
                Cancelar (Esc)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface BtnProps { icon: typeof Swords; label: string; sub: string; accent: string; onClick: () => void; badge?: React.ReactNode }
const Btn = ({ icon: Icon, label, sub, accent, onClick, badge }: BtnProps) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2 py-2.5 px-3 rounded-lg border-2 bg-background/60 hover:bg-background/95 hover:-translate-y-0.5 focus-visible:-translate-y-0.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
    style={{ borderColor: `${accent}55`, borderLeftColor: accent, borderLeftWidth: 4 }}
  >
    <Icon className="w-4 h-4 shrink-0" style={{ color: accent }} />
    <span className="min-w-0 text-left">
      <span className="flex items-center gap-1 font-display text-xs font-bold tracking-wider text-foreground truncate">{label}{badge}</span>
      <span className="block font-hud text-[9px] text-muted-foreground tracking-wider truncate">{sub}</span>
    </span>
  </button>
);


export default ActionBar;
