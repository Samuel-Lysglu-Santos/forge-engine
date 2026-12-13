// Regras puras compartilhadas pelo combate.
import type { AbilityTargetType, VTTAbility, VTTCharacter } from "@/data/vtt-characters";
import { elementFromTheme, type ElementId } from "@/data/elements";

export function rollDice(dice: string): { total: number; crit: boolean } {
  if (!dice || dice === "—") return { total: 0, crit: false };
  const m = dice.match(/^(\d+)d(\d+)(?:\+(\d+))?$/);
  if (!m) return { total: 0, crit: false };
  const [, n, sides, bonus] = m;
  let total = parseInt(bonus || "0");
  let crit = false;
  for (let i = 0; i < +n; i++) {
    const r = 1 + Math.floor(Math.random() * +sides);
    if (r === +sides) crit = true;
    total += r;
  }
  if (crit) total = Math.floor(total * 1.5);
  return { total, crit };
}

export function sideOf(t: VTTCharacter): "hero" | "enemy" {
  return t.side ?? (t.id.startsWith("rei-medo") ? "enemy" : "hero");
}

export function defaultTargetType(a: VTTAbility): AbilityTargetType {
  if (a.targetType) return a.targetType;
  if (a.theme === "life") return "ally-single";
  return "enemy-single";
}

export function isHealing(a: VTTAbility): boolean {
  const tt = defaultTargetType(a);
  return tt.startsWith("ally") || (tt === "self" && a.dice !== "—");
}

/** Dado do ataque básico, com fallback derivado dos atributos. */
export function basicAttackOf(t: VTTCharacter) {
  if (t.basicAttack) return t.basicAttack;
  const str = t.attributes.find((a) => a.name.startsWith("For"))?.mod ?? 0;
  const dex = t.attributes.find((a) => a.name.startsWith("Des"))?.mod ?? 0;
  return { name: "Ataque", dice: `1d6+${Math.max(0, str, dex)}`, range: 2 };
}

export const themeColor: Record<string, string> = {
  flame: "hsl(15 85% 60%)",
  life: "hsl(80 60% 55%)",
  veil: "hsl(285 70% 60%)",
  gold: "hsl(45 90% 60%)",
};

/* ------------------------- elementos / stagger / limit ------------------------ */

/** Elemento efetivo de uma habilidade. */
export function elementOfAbility(a: VTTAbility): ElementId {
  return a.element ?? elementFromTheme(a.theme);
}

/** Elemento do ataque básico. */
export function elementOfBasic(t: VTTCharacter): ElementId {
  return t.basicAttack?.element ?? t.element ?? elementFromTheme(t.theme);
}

/** Constantes do sistema de Stagger (atordoamento). */
export const STAGGER = {
  onWeakness: 26,   // fraqueza atingida
  onNormal: 7,      // dano comum
  decayPerSec: 5,   // esvaziamento fora do atordoamento
  durationMs: 6500, // tempo atordoado
  bonus: 1.7,       // multiplicador de dano enquanto atordoado
};

/** Constantes da Barra de Espera (ATB). */
export const ATB = {
  full: 100,
  /** Enchimento por segundo — Destreza acelera. */
  ratePerSec: (t: VTTCharacter) => {
    const dex = t.attributes.find((a) => a.name.toLowerCase().startsWith("des"))?.mod ?? 0;
    return 24 + dex * 4;
  },
  /** Fator de tempo durante a pausa tática (menu aberto). */
  slowFactor: 0.1,
};

/** Limit Break gerado a partir do herói — liberado pelo dano sofrido. */
export function limitBreakOf(t: VTTCharacter): VTTAbility {
  const el = elementOfBasic(t);
  return {
    id: `${t.id}-limit`,
    name: limitNames[t.id] ?? "Limite: Ruptura",
    description: "Limit Break — dano massivo em todos os inimigos. Consome o medidor.",
    range: 8,
    dice: "6d8+6",
    cost: "Limite",
    theme: t.theme,
    targetType: "enemy-aoe",
    element: el,
    limit: true,
  };
}

const limitNames: Record<string, string> = {
  samuel: "Limite: Absolutum Total",
  fred: "Limite: Fúria Contida",
  yasmim: "Limite: Canto da Graça",
  arthur: "Limite: Juízo de Ferro",
  kaelen: "Limite: Eco do Véu",
};
