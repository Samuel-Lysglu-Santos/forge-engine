// ============================================================================
// IA de combate — decide a ação de um token controlado pela máquina.
// Sem UI: recebe estado, devolve intenção.
// ============================================================================
import type { AIProfileId, VTTAbility, VTTCharacter } from "@/data/vtt-characters";
import { defaultTargetType } from "./rules";

export interface AIDecision {
  kind: "attack" | "ability" | "defend";
  ability?: VTTAbility;
  targets: VTTCharacter[];
  say: string;
}

interface Ctx {
  self: VTTCharacter;
  allies: VTTCharacter[];   // vivos, mesmo lado (inclui self)
  foes: VTTCharacter[];     // vivos, lado oposto
  ready: (a: VTTAbility) => boolean;
  round: number;
  isDefending: boolean;
}

const weakest = (list: VTTCharacter[]) => list.reduce((a, b) => (a.hp < b.hp ? a : b));
const strongest = (list: VTTCharacter[]) => list.reduce((a, b) => (a.hp > b.hp ? a : b));

function targetsFor(a: VTTAbility, ctx: Ctx): VTTCharacter[] {
  const tt = defaultTargetType(a);
  if (tt === "self") return [ctx.self];
  if (tt === "ally-aoe") return ctx.allies;
  if (tt === "ally-single") return [weakest(ctx.allies)];
  if (tt === "enemy-aoe") return ctx.foes;
  return [weakest(ctx.foes)];
}

const pick = (ctx: Ctx, a: VTTAbility | undefined, verb: string): AIDecision | null =>
  a ? { kind: "ability", ability: a, targets: targetsFor(a, ctx), say: verb } : null;

export function decideAction(profile: AIProfileId, ctx: Ctx): AIDecision {
  const { self, foes, allies, ready } = ctx;
  const usable = self.abilities.filter(ready);
  const aoe = usable.find((a) => defaultTargetType(a).startsWith("enemy") && defaultTargetType(a).endsWith("aoe"));
  const single = usable.find((a) => defaultTargetType(a) === "enemy-single");
  const heal = usable.find((a) => defaultTargetType(a).startsWith("ally"));
  const selfBuff = usable.find((a) => defaultTargetType(a) === "self" && a.dice === "—");
  const selfHeal = usable.find((a) => defaultTargetType(a) === "self" && a.dice !== "—");
  const attack = (): AIDecision => ({
    kind: "attack", targets: foes.length ? [weakest(foes)] : [], say: self.basicAttack?.name ?? "Ataque",
  });
  const hpRatio = self.hp / self.maxHp;

  if (!foes.length) return { kind: "defend", targets: [self], say: "Defesa" };

  switch (profile) {
    case "caster":
      if (foes.length >= 2 && aoe) return pick(ctx, aoe, aoe.name)!;
      return pick(ctx, single, single?.name ?? "") ?? attack();

    case "guardian": {
      if (hpRatio < 0.45 && !ctx.isDefending) {
        if (selfBuff) return pick(ctx, selfBuff, selfBuff.name)!;
        return { kind: "defend", targets: [self], say: "Postura defensiva" };
      }
      return pick(ctx, single, single?.name ?? "") ?? attack();
    }

    case "corruptor": {
      const woundedAlly = allies.find((a) => a.id !== self.id && a.hp / a.maxHp < 0.5);
      if (woundedAlly && heal) {
        return { kind: "ability", ability: heal, targets: [woundedAlly], say: heal.name };
      }
      if (ctx.round % 2 === 1 && aoe) return pick(ctx, aoe, aoe.name)!;
      return pick(ctx, single, single?.name ?? "") ?? attack();
    }

    case "boss": {
      if (hpRatio < 0.25 && selfHeal) return pick(ctx, selfHeal, selfHeal.name)!;
      if (hpRatio < 0.6 && aoe && foes.length >= 2) return pick(ctx, aoe, aoe.name)!;
      if (hpRatio < 0.6 && single) {
        return { kind: "ability", ability: single, targets: [strongest(foes)], say: single.name };
      }
      return attack();
    }

    case "aggressor":
    default:
      if (single && Math.random() < 0.45) return pick(ctx, single, single.name)!;
      return attack();
  }
}
