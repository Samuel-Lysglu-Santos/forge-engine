// ============================================================================
// TELÉGRAFOS — padrão consistente por habilidade (visual + som + legenda).
// A mesma habilidade sempre produz o mesmo aviso: cor, ritmo, windup e texto.
// ============================================================================
import type { VTTAbility, VTTCharacter } from "@/data/vtt-characters";
import type { SfxName } from "@/hooks/useAudioBus";
import { elementInfo } from "@/data/elements";
import { defaultTargetType, isHealing } from "./rules";

export type TelegraphKind = "light" | "heavy" | "support" | "guard";

export interface TelegraphPattern {
  kind: TelegraphKind;
  /** Duração total do aviso em ms — igual à espera antes da execução. */
  windup: number;
  /** Som inicial. */
  sfx: SfxName;
  /** Batidas extras (fração 0..1 do windup) — ritmo próprio de cada tipo. */
  beats: number[];
  color: string;
  /** Rótulo curto do tipo (topo do banner). */
  title: string;
  /** Legenda explicando o que vai acontecer (funciona sem áudio). */
  caption: string;
}

const base: Record<TelegraphKind, Omit<TelegraphPattern, "caption">> = {
  light: {
    kind: "light", windup: 700, sfx: "telegraph", beats: [],
    color: "hsl(45 92% 60%)", title: "Golpe rápido",
  },
  heavy: {
    kind: "heavy", windup: 1400, sfx: "telegraph-heavy", beats: [0.45, 0.8],
    color: "hsl(8 88% 56%)", title: "Golpe pesado",
  },
  support: {
    kind: "support", windup: 1000, sfx: "telegraph-support", beats: [0.6],
    color: "hsl(150 60% 55%)", title: "Apoio inimigo",
  },
  guard: {
    kind: "guard", windup: 800, sfx: "telegraph-guard", beats: [0.55],
    color: "hsl(205 75% 60%)", title: "Postura defensiva",
  },
};

const targetWord = (a: VTTAbility) => {
  const tt = defaultTargetType(a);
  if (tt === "enemy-aoe") return "todo o esquadrão";
  if (tt === "ally-aoe") return "todos os aliados dele";
  if (tt === "ally-single") return "um aliado ferido";
  if (tt === "self") return "ele mesmo";
  return "um herói";
};

/** Classifica a intenção e monta o aviso. */
export function telegraphFor(
  actor: VTTCharacter,
  ability: VTTAbility | null,
  intent: "attack" | "ability" | "defend",
): TelegraphPattern {
  if (intent === "defend" || (ability && ability.dice === "—")) {
    return {
      ...base.guard,
      caption: "Vai reduzir o dano que recebe — troque de alvo ou prepare um golpe pesado.",
    };
  }

  if (ability && isHealing(ability)) {
    return {
      ...base.support,
      caption: `Vai reforçar ${targetWord(ability)} — interrompa com dano alto agora.`,
    };
  }

  if (ability) {
    const heavy = defaultTargetType(ability).endsWith("aoe") || diceWeight(ability.dice) >= 16;
    const el = elementInfo(ability.element);
    const pattern = heavy ? base.heavy : base.light;
    return {
      ...pattern,
      color: el.color,
      caption: heavy
        ? `Dano ${el.name} alto em ${targetWord(ability)} — defenda ou cure antes do fim da barra.`
        : `Dano ${el.name} em ${targetWord(ability)} — dá tempo de agir se sua barra encher.`,
    };
  }

  const el = elementInfo(actor.basicAttack?.element ?? actor.element);
  return {
    ...base.light,
    color: el.color,
    caption: `Ataque básico ${el.name} em um herói — dano baixo, mas quebra defesa.`,
  };
}

/** Peso aproximado do dado, para separar leve de pesado. */
export function diceWeight(dice: string): number {
  const m = dice.match(/^(\d+)d(\d+)(?:\+(\d+))?$/);
  if (!m) return 0;
  const [, n, sides, bonus] = m;
  return (+n * (+sides + 1)) / 2 + parseInt(bonus || "0");
}
