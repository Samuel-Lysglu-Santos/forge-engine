// ============================================================================
// TEMPLATE DE PERSONAGEM (data-driven)
// ----------------------------------------------------------------------------
// Para criar um novo personagem/inimigo, copie um bloco e ajuste os campos.
// `makeCharacter()` converte o template em um VTTCharacter válido para o combate.
// ============================================================================
import type {
  AbilityTargetType, AIProfileId, AnimationProfile,
  BasicAttack, VTTAbility, VTTCharacter,
} from "./vtt-characters";
import type { ElementId } from "./elements";
import { elementFromTheme } from "./elements";

export type { AbilityTargetType, AIProfileId, AnimationProfile };

export interface StatBlock {
  str: number; dex: number; con: number; int: number; wis: number; cha: number;
}

export interface AbilitySpec {
  id?: string;                    // gerado a partir do nome quando omitido
  name: string;
  description: string;
  dice: string;                   // "3d8+3" | "—"
  range?: number;                 // metros/células (padrão 2)
  cost?: string;                  // "12 Essência" | "—"
  cooldown?: number;              // turnos de recarga (padrão 0)
  theme: "flame" | "life" | "veil" | "gold";
  targetType: AbilityTargetType;
  element?: ElementId;            // padrão: derivado do tema
  limit?: boolean;                // Limit Break
}

export interface CharacterTemplate {
  id: string;
  name: string;
  title: string;
  bio?: string;
  side: "hero" | "enemy";
  theme: "flame" | "life" | "veil" | "gold";
  color: string;                  // cor de destaque do token
  hp: number;
  imageUrl?: string;
  stats: StatBlock;
  basicAttack?: Partial<BasicAttack>;
  abilities: AbilitySpec[];
  ai?: AIProfileId;               // padrão: hero→player, enemy→aggressor
  animation?: Partial<AnimationProfile>;
  grid?: { x: number; y: number };
  element?: ElementId;            // elemento natural (padrão: do tema)
  weakness?: ElementId;           // fraqueza que enche o Stagger
  biome?: string;                 // cena de origem
  staggerMax?: number;            // limiar de atordoamento (padrão 100)
}

const mod = (v: number) => Math.floor((v - 10) / 2);

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function makeCharacter(t: CharacterTemplate): VTTCharacter {
  const s = t.stats;
  const bestMelee = Math.max(mod(s.str), mod(s.dex));
  const basic: BasicAttack = {
    name: t.basicAttack?.name ?? "Ataque",
    dice: t.basicAttack?.dice ?? `1d6+${Math.max(0, bestMelee)}`,
    range: t.basicAttack?.range ?? 2,
    element: t.basicAttack?.element ?? t.element ?? elementFromTheme(t.theme),
  };

  const abilities: VTTAbility[] = t.abilities.map((a) => ({
    id: a.id ?? `${t.id}-${slug(a.name)}`,
    name: a.name,
    description: a.description,
    range: a.range ?? 2,
    dice: a.dice,
    cost: a.cost ?? "—",
    cooldown: a.cooldown ?? 0,
    theme: a.theme,
    targetType: a.targetType,
    element: a.element ?? elementFromTheme(a.theme),
    limit: a.limit,
  }));

  return {
    id: t.id,
    name: t.name,
    title: t.title,
    bio: t.bio,
    hp: t.hp,
    maxHp: t.hp,
    side: t.side,
    theme: t.theme,
    color: t.color,
    gridX: t.grid?.x ?? 4,
    gridY: t.grid?.y ?? 4,
    imageUrl: t.imageUrl,
    ai: t.ai ?? (t.side === "hero" ? "player" : "aggressor"),
    element: t.element ?? elementFromTheme(t.theme),
    weakness: t.weakness,
    biome: t.biome,
    staggerMax: t.staggerMax ?? 100,
    abilities,
    basicAttack: basic,
    animation: {
      idle: t.animation?.idle ?? "breathe",
      attack: t.animation?.attack ?? "lunge",
      hurt: t.animation?.hurt ?? "shake",
    },
    attributes: [
      { name: "Força", value: s.str, mod: mod(s.str) },
      { name: "Destreza", value: s.dex, mod: mod(s.dex) },
      { name: "Constituição", value: s.con, mod: mod(s.con) },
      { name: "Inteligência", value: s.int, mod: mod(s.int) },
      { name: "Sabedoria", value: s.wis, mod: mod(s.wis) },
      { name: "Carisma", value: s.cha, mod: mod(s.cha) },
    ],
  };
}

/** Garante que personagens legados (sem template) tenham ataque básico/IA/animação. */
export function normalizeCharacter(c: VTTCharacter): VTTCharacter {
  const side = c.side ?? (c.id === "rei-medo" ? "enemy" : "hero");
  const strMod = c.attributes.find((a) => a.name.startsWith("For"))?.mod ?? 0;
  const dexMod = c.attributes.find((a) => a.name.startsWith("Des"))?.mod ?? 0;
  return {
    ...c,
    side,
    ai: c.ai ?? (side === "hero" ? "player" : "boss"),
    basicAttack: c.basicAttack ?? {
      name: "Ataque",
      dice: `1d6+${Math.max(0, strMod, dexMod)}`,
      range: 2,
    },
    animation: c.animation ?? { idle: "breathe", attack: "lunge", hurt: "shake" },
    abilities: c.abilities.map((a) => ({ ...a, cooldown: a.cooldown ?? (a.dice === "—" ? 2 : 2) })),
  };
}
