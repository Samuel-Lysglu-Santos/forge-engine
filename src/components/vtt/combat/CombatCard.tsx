import { Shield, Heart, Crosshair, AlertTriangle, Zap, ShieldOff } from "lucide-react";
import type { VTTCharacter } from "@/data/vtt-characters";
import type { DamagePop } from "./useBattle";
import { themeColor } from "./rules";
import { elementInfo } from "@/data/elements";

interface Props {
  token: VTTCharacter;
  isActor: boolean;
  isTargetable: boolean;
  guardTurns: number;
  onSelect: () => void;
  pops: DamagePop[];
  shake: boolean;
  align: "left" | "right";
  /** Barra de Espera (ATB) 0..100 */
  atb: number;
  /** Barra de atordoamento 0..max */
  stagger?: number;
  staggerMax?: number;
  staggered?: boolean;
  /** Medidor de Limit Break 0..100 (heróis) */
  limit?: number;
  telegraphLabel?: string | null;
  telegraphIncoming?: boolean;
  /** 0..1 — sincronizado frame a frame com a execução. */
  telegraphProgress?: number;
  telegraphColor?: string;
  /** A ação/habilidade selecionada explora a fraqueza deste alvo. */
  exploitable?: boolean;
}

const CombatCard = ({
  token, isActor, isTargetable, guardTurns, onSelect, pops, shake, align,
  atb, stagger = 0, staggerMax = 100, staggered = false, limit,
  telegraphLabel, telegraphIncoming, telegraphProgress = 0, telegraphColor = "hsl(15 90% 58%)",
  exploitable = false,
}: Props) => {
  const accent = themeColor[token.theme] ?? "hsl(45 90% 60%)";
  const ratio = Math.max(0, token.hp / token.maxHp);
  const hpColor = ratio > 0.5 ? "hsl(80 60% 55%)" : ratio > 0.25 ? "hsl(45 90% 60%)" : "hsl(0 80% 55%)";
  const down = token.hp <= 0;
  const el = elementInfo(token.element);
  const weak = token.weakness ? elementInfo(token.weakness) : null;
  const atbFull = atb >= 100;

  // Poses do sprite vindas do perfil de animação do personagem.
  const anim = token.animation;
  const attacking = !!telegraphLabel; // o ator está em windup/execução
  const spriteClass = down
    ? ""
    : shake
      ? `anim-sprite-hurt-${anim?.hurt ?? "shake"}`
      : attacking
        ? `anim-sprite-${anim?.attack ?? "lunge"}`
        : anim && anim.idle !== "still"
          ? `anim-sprite-${anim.idle}`
          : "";

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={!isTargetable}
      aria-label={`${token.name} — ${token.hp} de ${token.maxHp} de vida`}
      className={`relative flex items-center gap-3 w-full p-2.5 sm:p-3 rounded-lg border-2 bg-[hsl(240_30%_5%/0.88)] backdrop-blur-sm transition-all duration-200
        ${isTargetable ? "cursor-crosshair hover:scale-[1.02] focus-visible:scale-[1.02]" : "cursor-default"}
        ${down ? "opacity-40 grayscale" : ""}
        ${align === "right" ? "flex-row-reverse text-right" : ""}`}
      style={{
        borderColor: telegraphLabel
          ? telegraphColor
          : staggered
            ? "hsl(45 95% 62%)"
            : telegraphIncoming
              ? "hsl(0 80% 55%)"
              : isTargetable ? "hsl(45 90% 60%)" : isActor ? accent : "hsl(240 8% 18%)",
        boxShadow: telegraphLabel
          ? `0 0 26px ${telegraphColor}`
          : staggered
            ? "0 0 26px hsl(45 95% 62% / 0.7)"
            : telegraphIncoming
              ? "0 0 22px hsl(0 80% 55% / 0.6)"
              : isTargetable
                ? "0 0 22px hsl(45 90% 60% / 0.55)"
                : isActor ? `0 0 18px ${accent}77` : undefined,
        animation: telegraphIncoming && !telegraphLabel ? "telegraphPulse 0.55s ease-in-out infinite" : undefined,
        transform: shake ? "translateX(-5px)" : undefined,
      }}
    >
      {/* Sprite do combatente: busto maior, com pose de espera/ataque/dano */}
      <div
        className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-lg border-2 overflow-hidden shrink-0"
        style={{
          borderColor: accent,
          background: `linear-gradient(180deg, ${accent}2e, hsl(240 30% 4%) 75%)`,
          boxShadow: isActor ? `0 0 16px ${accent}66, inset 0 -18px 24px ${accent}22` : `inset 0 -18px 24px ${accent}1a`,
        }}
      >
        <div className={`absolute inset-0 ${spriteClass}`} style={{ transformOrigin: "50% 90%" }}>
          {token.imageUrl ? (
            <img
              src={token.imageUrl}
              alt=""
              className="w-full h-full object-cover object-top"
              draggable={false}
              loading="lazy"
              style={{ filter: down ? "grayscale(1)" : undefined }}
            />
          ) : (
            <div
              className="w-full h-full grid place-items-center font-display text-xl sm:text-2xl font-black"
              style={{
                color: accent,
                textShadow: `0 0 14px ${accent}`,
                background: `radial-gradient(circle at 50% 30%, ${accent}33, transparent 70%)`,
              }}
            >
              {token.name.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        {/* Brilho de fraqueza explorável por trás do sprite */}
        {exploitable && weak && (
          <span className="absolute inset-0 pointer-events-none animate-pulse" style={{ boxShadow: `inset 0 0 18px ${weak.color}` }} />
        )}
        {guardTurns > 0 && (
          <span className="absolute inset-0 grid place-items-center bg-[hsl(45_90%_60%/0.28)]">
            <Shield className="w-5 h-5 text-gold" />
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5" style={{ flexDirection: align === "right" ? "row-reverse" : "row" }}>
          <span className="font-display text-[13px] sm:text-sm font-bold text-foreground truncate">{token.name}</span>
          <span className="font-hud text-[9px] px-1 rounded shrink-0" style={{ color: el.color, border: `1px solid ${el.color}55` }}>
            {el.sigil} {el.name}
          </span>
          {isActor && <Crosshair className="w-3 h-3 shrink-0" style={{ color: accent }} />}
          {guardTurns > 0 && (
            <span className="font-hud text-[8px] tracking-[0.15em] text-gold uppercase shrink-0">def {guardTurns}</span>
          )}
        </div>

        {/* HP */}
        <div className="mt-1.5 h-2 rounded-full bg-background/70 overflow-hidden border border-border/40">
          <div className="h-full transition-all duration-300 rounded-full" style={{ width: `${ratio * 100}%`, background: hpColor }} />
        </div>

        {/* ATB */}
        <div className="mt-1 h-1.5 rounded-full bg-background/70 overflow-hidden border border-border/30">
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(100, atb)}%`,
              background: atbFull ? "hsl(45 95% 62%)" : "hsl(200 80% 58%)",
              boxShadow: atbFull ? "0 0 10px hsl(45 95% 62% / 0.8)" : undefined,
            }}
          />
        </div>

        {/* Stagger (inimigos) / Limit (heróis) */}
        {limit === undefined ? (
          <div className="mt-1 h-1.5 rounded-full bg-background/70 overflow-hidden border border-border/30">
            <div
              className="h-full rounded-full transition-[width] duration-200"
              style={{
                width: staggered ? "100%" : `${Math.min(100, (stagger / staggerMax) * 100)}%`,
                background: staggered ? "hsl(45 95% 62%)" : "hsl(15 80% 55%)",
              }}
            />
          </div>
        ) : (
          <div className="mt-1 h-1.5 rounded-full bg-background/70 overflow-hidden border border-border/30">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, limit)}%`,
                background: limit >= 100 ? "hsl(285 80% 65%)" : "hsl(285 40% 45%)",
                boxShadow: limit >= 100 ? "0 0 10px hsl(285 80% 65% / 0.8)" : undefined,
              }}
            />
          </div>
        )}

        <div className="font-hud text-[9px] sm:text-[10px] text-muted-foreground tracking-wider mt-0.5 flex items-center gap-2"
          style={{ flexDirection: align === "right" ? "row-reverse" : "row" }}>
          <span>{token.hp}/{token.maxHp} HP</span>
          {atbFull && <span className="text-gold">PRONTO</span>}
          {staggered && <span className="text-gold">★ ATORDOADO</span>}
          {limit !== undefined && limit >= 100 && (
            <span className="inline-flex items-center gap-0.5 text-veil-glow"><Zap className="w-3 h-3" />LIMITE</span>
          )}
          {limit === undefined && weak && (
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-[1px] rounded-full font-hud text-[9px] uppercase tracking-wider ${exploitable ? "animate-pulse" : ""}`}
              title={`Fraqueza elemental: ${weak.name} — acerte com ${weak.name} para enchar o Atordoamento mais rápido`}
              style={{
                color: weak.color,
                border: `1px solid ${weak.color}${exploitable ? "" : "66"}`,
                background: `${weak.color}1f`,
                boxShadow: exploitable ? `0 0 12px ${weak.color}` : undefined,
              }}
            >
              <ShieldOff className="w-3 h-3" />
              <span className="text-[11px] leading-none">{weak.sigil}</span>
              {weak.name}
            </span>
          )}
        </div>

      </div>

      {telegraphLabel && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[hsl(240_30%_4%/0.95)] whitespace-nowrap"
          style={{ border: `1px solid ${telegraphColor}` }}>
          <AlertTriangle className="w-3 h-3" style={{ color: telegraphColor }} />
          <span className="font-hud text-[8px] sm:text-[9px] tracking-[0.2em] uppercase" style={{ color: telegraphColor }}>
            {telegraphLabel}
          </span>
        </span>
      )}

      {telegraphLabel && (
        <span className="absolute left-0 bottom-0 h-[3px] rounded-full pointer-events-none"
          style={{ width: `${telegraphProgress * 100}%`, background: telegraphColor }} />
      )}

      {telegraphIncoming && !telegraphLabel && (
        <span className="absolute inset-0 rounded-lg pointer-events-none border border-[hsl(0_80%_55%/0.6)]" />
      )}

      {pops.map((pop, i) => (
        <span
          key={pop.id}
          className="absolute left-1/2 -top-4 -translate-x-1/2 font-display font-black pointer-events-none whitespace-nowrap"
          style={{
            color: pop.kind === "heal" ? "hsl(80 70% 60%)"
              : pop.kind === "crit" ? "hsl(15 90% 62%)"
              : pop.kind === "weak" ? "hsl(52 95% 62%)"
              : pop.kind === "stagger" ? "hsl(45 95% 62%)"
              : "hsl(0 0% 100%)",
            fontSize: pop.kind === "crit" || pop.kind === "stagger" ? "1.6rem" : "1.15rem",
            textShadow: "0 2px 8px rgba(0,0,0,0.9)",
            animation: "combatPop 0.9s ease-out forwards",
            animationDelay: `${i * 60}ms`,
          }}
        >
          {pop.kind === "heal" ? (
            <span className="inline-flex items-center gap-1"><Heart className="w-4 h-4" />+{pop.value}</span>
          ) : pop.kind === "stagger" ? (
            "★ STAGGER"
          ) : (
            <>{pop.kind === "crit" ? "★ " : pop.kind === "weak" ? "⚡ " : ""}{pop.value}</>
          )}
        </span>
      ))}
    </button>
  );
};

export default CombatCard;
