// Modelo leve de efeitos temporários de combate (buffs / debuffs / condições).
// Cada efeito tem duração total e turnos restantes, exibidos na tela de status.

export type EffectKind = "buff" | "debuff" | "condition";

export interface ActiveEffect {
  id: string;              // identificador único da instância
  targetId: string;        // id do token afetado
  name: string;            // nome legível
  kind: EffectKind;        // categoria
  icon: string;            // emoji para exibição rápida
  desc: string;            // descrição curta do efeito
  duration: number;        // duração total em turnos
  turnsLeft: number;       // turnos restantes
  source?: string;         // origem (habilidade/ação que aplicou o efeito)
  durationRule?: string;   // regra de duração (quando/como expira)
}

// Chaves e direção de ordenação do painel de status.
export type EffectSortKey = "turnsLeft" | "duration";
export type EffectSortDir = "asc" | "desc";
export type EffectFilter = "all" | EffectKind;

export const effectMeta: Record<EffectKind, { label: string; color: string; ring: string }> = {
  buff: { label: "Buffs", color: "text-life-glow", ring: "border-life/40 bg-life/10" },
  debuff: { label: "Debuffs", color: "text-blood-glow", ring: "border-blood/40 bg-blood/10" },
  condition: { label: "Condições", color: "text-veil-glow", ring: "border-veil/40 bg-veil/10" },
};

// Adiciona/renova um efeito (substitui instância de mesmo nome no mesmo alvo).
export function upsertEffect(list: ActiveEffect[], eff: Omit<ActiveEffect, "id">): ActiveEffect[] {
  const filtered = list.filter((e) => !(e.targetId === eff.targetId && e.name === eff.name));
  return [...filtered, { ...eff, id: crypto.randomUUID() }];
}

// Remove por alvo + nome (ex.: defesa que expira no próprio turno).
export function removeEffect(list: ActiveEffect[], targetId: string, name: string): ActiveEffect[] {
  return list.filter((e) => !(e.targetId === targetId && e.name === name));
}

// Decrementa 1 turno de todos os efeitos e remove os expirados.
export function tickEffects(list: ActiveEffect[]): ActiveEffect[] {
  return list
    .map((e) => ({ ...e, turnsLeft: e.turnsLeft - 1 }))
    .filter((e) => e.turnsLeft > 0);
}

// Remove efeitos de tokens que já saíram de combate (hp <= 0).
export function pruneEffects(list: ActiveEffect[], aliveIds: Set<string>): ActiveEffect[] {
  return list.filter((e) => aliveIds.has(e.targetId));
}

// Ordena por turnos restantes ou duração total, na direção pedida.
export function sortEffects(
  list: ActiveEffect[],
  key: EffectSortKey,
  dir: EffectSortDir,
): ActiveEffect[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...list].sort((a, b) => {
    const diff = a[key] - b[key];
    if (diff !== 0) return diff * sign;
    // desempate estável por nome
    return a.name.localeCompare(b.name);
  });
}
