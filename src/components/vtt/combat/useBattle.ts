// ============================================================================
// useBattle — motor de combate ATB (inspirado em FF VII / Remake).
//  • Barra de Espera (ATB) enche em tempo real por personagem.
//  • Pausa tática: com um herói pronto, o tempo quase congela.
//  • Stagger: acertar a fraqueza elemental enche a barra de atordoamento.
//  • Limit Break: liberado ao acumular dano sofrido.
//  • Telégrafos sincronizados frame a frame com a execução.
// ============================================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { VTTAbility, VTTCharacter } from "@/data/vtt-characters";
import type { BattleStats } from "../PostBattleScreen";
import { useAudioBus } from "@/hooks/useAudioBus";
import { hitsWeakness, type ElementId } from "@/data/elements";
import { decideAction } from "./ai";
import {
  ATB, STAGGER, basicAttackOf, defaultTargetType, elementOfAbility, elementOfBasic,
  isHealing, limitBreakOf, rollDice, sideOf,
} from "./rules";
import { telegraphFor, type TelegraphKind, type TelegraphPattern } from "./telegraph";

export interface DamagePop {
  id: string;
  targetId: string;
  value: number;
  kind: "damage" | "crit" | "heal" | "weak" | "stagger";
}

export type { TelegraphKind };

export interface Telegraph {
  actorId: string;
  actorName: string;
  label: string;
  kind: TelegraphKind;
  targetIds: string[];
  windup: number;
  /** 0..1 — avança no mesmo frame que a execução. */
  progress: number;
  caption: string;
  color: string;
}

type LogType = "info" | "success" | "error" | "skill";

interface Options {
  isOpen: boolean;
  tokens: VTTCharacter[];
  setTokens: React.Dispatch<React.SetStateAction<VTTCharacter[]>>;
  sceneName?: string;
  onLog: (text: string, type?: LogType) => void;
}

const emptyStats = (): BattleStats => ({
  turns: 0, dmgDealt: 0, dmgTaken: 0, crits: 0, heals: 0, kos: 0, startedAt: Date.now(),
});

interface PendingAction {
  actorId: string;
  intent: "attack" | "ability" | "defend";
  ability: VTTAbility | null;
  targetIds: string[];
  pattern: TelegraphPattern;
  elapsed: number;
  beats: number;
}

export function useBattle({ isOpen, tokens, setTokens, sceneName, onLog }: Options) {
  const [atb, setAtb] = useState<Record<string, number>>({});
  const [stagger, setStagger] = useState<Record<string, number>>({});
  const [staggered, setStaggered] = useState<Record<string, number>>({});
  const [limit, setLimit] = useState<Record<string, number>>({});
  const [round, setRound] = useState(1);
  const [cooldowns, setCooldowns] = useState<Record<string, Record<string, number>>>({});
  const [defending, setDefending] = useState<Record<string, number>>({});
  const [pops, setPops] = useState<DamagePop[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<"victory" | "defeat" | null>(null);
  const [stats, setStats] = useState<BattleStats>(emptyStats);
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [telegraph, setTelegraph] = useState<Telegraph | null>(null);
  const { playSfx } = useAudioBus();

  /* ------------------------------- refs -------------------------------- */
  const tokensRef = useRef(tokens); tokensRef.current = tokens;
  const defendingRef = useRef(defending); defendingRef.current = defending;
  const cooldownsRef = useRef(cooldowns); cooldownsRef.current = cooldowns;
  const atbRef = useRef<Record<string, number>>({});
  const staggerRef = useRef<Record<string, number>>({});
  const staggeredRef = useRef<Record<string, number>>({});
  const limitRef = useRef<Record<string, number>>({});
  const limitAnnouncedRef = useRef<Record<string, boolean>>({});
  const pendingRef = useRef<PendingAction | null>(null);
  const actionCountRef = useRef(0);
  const outcomeRef = useRef<"victory" | "defeat" | null>(null);
  const initedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => { timersRef.current.forEach(window.clearTimeout); timersRef.current = []; };
  const later = (fn: () => void, ms: number) => { timersRef.current.push(window.setTimeout(fn, ms)); };

  const alive = useMemo(() => tokens.filter((t) => t.hp > 0), [tokens]);
  const heroes = useMemo(() => alive.filter((t) => sideOf(t) === "hero"), [alive]);
  const enemies = useMemo(() => alive.filter((t) => sideOf(t) === "enemy"), [alive]);

  /** Herói com a barra cheia → é a vez dele (o tempo congela). */
  const actor = useMemo(
    () => heroes.find((h) => (atb[h.id] ?? 0) >= ATB.full) ?? null,
    [heroes, atb],
  );
  const isPlayerTurn = !!actor && !outcome;
  const enemyBusy = !!telegraph || !actor;

  /** Ordem exibida na faixa de iniciativa: quem está mais perto de agir. */
  const order = useMemo(
    () => [...alive].sort((a, b) => (atb[b.id] ?? 0) - (atb[a.id] ?? 0)).map((t) => t.id),
    [alive, atb],
  );
  const turnIdx = actor ? order.indexOf(actor.id) : -1;

  /* ------------------------------- setup ------------------------------- */

  const start = useCallback((healAll: boolean) => {
    clearTimers();
    const list = healAll ? tokensRef.current.map((t) => ({ ...t, hp: t.maxHp })) : tokensRef.current;
    if (healAll) setTokens(list);

    const a: Record<string, number> = {};
    list.filter((t) => t.hp > 0).forEach((t) => {
      // início escalonado: quem tem mais Destreza começa mais adiantado
      const dex = t.attributes.find((x) => x.name.toLowerCase().startsWith("des"))?.mod ?? 0;
      a[t.id] = Math.min(92, 25 + dex * 5 + Math.random() * 12);
    });
    atbRef.current = a;
    staggerRef.current = {};
    staggeredRef.current = {};
    limitRef.current = {};
    limitAnnouncedRef.current = {};
    pendingRef.current = null;
    actionCountRef.current = 0;
    outcomeRef.current = null;

    setAtb(a);
    setStagger({});
    setStaggered({});
    setLimit({});
    setRound(1);
    setCooldowns({});
    setDefending({});
    setPops([]);
    setShakeId(null);
    setOutcome(null);
    setLastAction(null);
    setTelegraph(null);
    setStats(emptyStats());
    onLog(`⚔ ${sceneName ?? "Encontro"} iniciado — barras de espera enchendo`, "info");
  }, [onLog, sceneName, setTokens]);

  useEffect(() => {
    if (!isOpen) { initedRef.current = false; clearTimers(); return; }
    if (initedRef.current) return;
    initedRef.current = true;
    start(false);
  }, [isOpen, start]);

  useEffect(() => clearTimers, []);

  const reset = useCallback(() => { start(true); }, [start]);

  /* ------------------------------ outcome ------------------------------ */

  useEffect(() => {
    if (!isOpen || outcome) return;
    if (!tokens.length) return;
    if (heroes.length === 0) { setOutcome("defeat"); outcomeRef.current = "defeat"; onLog("✖ Esquadrão caiu.", "error"); }
    else if (enemies.length === 0) { setOutcome("victory"); outcomeRef.current = "victory"; onLog("✔ Encontro vencido!", "success"); }
  }, [isOpen, heroes.length, enemies.length, outcome, tokens.length, onLog]);

  /* ------------------------------- pops -------------------------------- */

  const pushPop = useCallback((targetId: string, value: number, kind: DamagePop["kind"]) => {
    const id = `${Date.now()}-${Math.random()}`;
    setPops((p) => [...p, { id, targetId, value, kind }]);
    setShakeId(targetId);
    later(() => setPops((p) => p.filter((x) => x.id !== id)), 900);
    later(() => setShakeId((s) => (s === targetId ? null : s)), 260);
  }, []);

  /* -------------------------- fim da ação de um ator -------------------- */

  const finishAction = useCallback((actorId: string, usedAbility?: VTTAbility) => {
    atbRef.current = { ...atbRef.current, [actorId]: 0 };
    setAtb({ ...atbRef.current });

    if (usedAbility && (usedAbility.cooldown ?? 0) > 0 && !usedAbility.limit) {
      setCooldowns((prev) => ({
        ...prev,
        [actorId]: { ...(prev[actorId] ?? {}), [usedAbility.id]: usedAbility.cooldown! },
      }));
    }
    // recargas e defesa do ator descem ao final da própria ação
    setCooldowns((prev) => {
      const mine = prev[actorId];
      if (!mine) return prev;
      const next: Record<string, number> = {};
      Object.entries(mine).forEach(([ab, v]) => {
        if (usedAbility && ab === usedAbility.id) { next[ab] = v; return; }
        if (v > 1) next[ab] = v - 1;
      });
      return { ...prev, [actorId]: next };
    });
    setDefending((prev) => {
      const v = prev[actorId];
      if (!v) return prev;
      const next = { ...prev };
      if (v <= 1) delete next[actorId]; else next[actorId] = v - 1;
      return next;
    });

    actionCountRef.current += 1;
    setStats((s) => ({ ...s, turns: s.turns + 1 }));
    const per = Math.max(1, tokensRef.current.filter((t) => t.hp > 0).length);
    setRound(Math.floor(actionCountRef.current / per) + 1);
  }, []);

  /* --------------------------- resolução de dano ------------------------ */

  const resolve = useCallback((
    source: VTTCharacter,
    dice: string,
    targets: VTTCharacter[],
    healing: boolean,
    label: string,
    element: ElementId,
  ) => {
    const current = tokensRef.current;
    const deltas: Record<string, number> = {};
    let dealt = 0, taken = 0, healed = 0, crits = 0, kos = 0;
    const parts: string[] = [];
    const fromHero = sideOf(source) === "hero";

    targets.forEach((tgt) => {
      const live = current.find((t) => t.id === tgt.id);
      if (!live || live.hp <= 0) return;
      const { total, crit } = rollDice(dice);
      if (crit) crits += 1;

      if (healing) {
        const amount = Math.max(1, total);
        const gain = Math.min(live.maxHp - live.hp, amount);
        deltas[tgt.id] = (deltas[tgt.id] ?? 0) + gain;
        healed += gain;
        pushPop(tgt.id, gain, "heal");
        parts.push(`${live.name} +${gain}`);
        return;
      }

      const guarded = (defendingRef.current[tgt.id] ?? 0) > 0;
      const weak = hitsWeakness(element, live.weakness);
      const isStaggered = (staggeredRef.current[tgt.id] ?? 0) > 0;
      let dmg = total;
      if (weak) dmg = Math.round(dmg * 1.35);
      if (isStaggered) dmg = Math.round(dmg * STAGGER.bonus);
      if (guarded) dmg = Math.floor(dmg * 0.5);
      dmg = Math.max(1, dmg);

      deltas[tgt.id] = (deltas[tgt.id] ?? 0) - dmg;
      if (fromHero) dealt += dmg; else taken += dmg;
      if (live.hp - dmg <= 0) kos += 1;
      pushPop(tgt.id, dmg, crit ? "crit" : weak ? "weak" : "damage");

      // Stagger só se acumula nos inimigos (foco do sistema).
      if (fromHero && sideOf(live) === "enemy" && !isStaggered) {
        const max = live.staggerMax ?? 100;
        const gainS = weak ? STAGGER.onWeakness : STAGGER.onNormal;
        const next = Math.min(max, (staggerRef.current[tgt.id] ?? 0) + gainS);
        staggerRef.current = { ...staggerRef.current, [tgt.id]: next };
        if (next >= max) {
          staggerRef.current = { ...staggerRef.current, [tgt.id]: 0 };
          staggeredRef.current = { ...staggeredRef.current, [tgt.id]: STAGGER.durationMs };
          setStaggered({ ...staggeredRef.current });
          pushPop(tgt.id, 0, "stagger");
          playSfx("stagger", 0.5);
          onLog(`✷ ${live.name} ATORDOADO — dano aumentado!`, "success");
        }
        setStagger({ ...staggerRef.current });
      }

      // Limit Break dos heróis enche com o dano sofrido.
      if (!fromHero && sideOf(live) === "hero") {
        const gainL = Math.min(60, (dmg / live.maxHp) * 150);
        const next = Math.min(100, (limitRef.current[tgt.id] ?? 0) + gainL);
        limitRef.current = { ...limitRef.current, [tgt.id]: next };
        setLimit({ ...limitRef.current });
        if (next >= 100 && !limitAnnouncedRef.current[tgt.id]) {
          limitAnnouncedRef.current[tgt.id] = true;
          playSfx("limit-ready", 0.4);
          onLog(`★ Limite de ${live.name} pronto!`, "skill");
        }
      }

      if (weak) playSfx("weakness", 0.35);
      parts.push(`${live.name} −${dmg}${crit ? " CRIT" : ""}${weak ? " FRAQUEZA" : ""}${isStaggered ? " ★STAGGER" : ""}${guarded ? " (def)" : ""}`);
    });

    if (Object.keys(deltas).length) {
      setTokens((prev) => prev.map((t) => deltas[t.id] !== undefined
        ? { ...t, hp: Math.max(0, Math.min(t.maxHp, t.hp + deltas[t.id])) }
        : t));
    }
    setStats((s) => ({
      ...s,
      dmgDealt: s.dmgDealt + dealt,
      dmgTaken: s.dmgTaken + taken,
      heals: s.heals + healed,
      crits: s.crits + crits,
      kos: s.kos + (fromHero ? kos : 0),
    }));
    setLastAction(`${source.name} · ${label}`);
    onLog(
      `${source.name} → ${label}: ${parts.length ? parts.join(", ") : "sem efeito"}`,
      fromHero ? "success" : "error",
    );
  }, [onLog, pushPop, setTokens, playSfx]);

  /* -------------------------- execução de uma ação ---------------------- */

  const execute = useCallback((p: PendingAction) => {
    const src = tokensRef.current.find((t) => t.id === p.actorId);
    if (!src || src.hp <= 0) return;
    const targets = p.targetIds
      .map((id) => tokensRef.current.find((t) => t.id === id))
      .filter((t): t is VTTCharacter => !!t && t.hp > 0);

    if (p.intent === "defend" || (p.ability && p.ability.dice === "—")) {
      setDefending((d) => ({ ...d, [p.actorId]: 2 }));
      onLog(`${src.name} ${p.ability ? `ativou ${p.ability.name}` : "assumiu postura defensiva"} — dano reduzido.`, "skill");
      setLastAction(`${src.name} · ${p.ability?.name ?? "Defender"}`);
      finishAction(p.actorId, p.ability ?? undefined);
      return;
    }

    if (p.ability) {
      if (p.ability.limit) {
        limitRef.current = { ...limitRef.current, [p.actorId]: 0 };
        limitAnnouncedRef.current[p.actorId] = false;
        setLimit({ ...limitRef.current });
        playSfx("limit-break", 0.6);
      }
      resolve(src, p.ability.dice, targets, isHealing(p.ability), p.ability.name, elementOfAbility(p.ability));
      finishAction(p.actorId, p.ability);
      return;
    }

    const atk = basicAttackOf(src);
    resolve(src, atk.dice, targets, false, atk.name, elementOfBasic(src));
    finishAction(p.actorId);
  }, [finishAction, onLog, resolve, playSfx]);

  /* ------------------------- loop ATB (frame a frame) ------------------- */

  useEffect(() => {
    if (!isOpen) return;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const rawDt = Math.min(120, now - last);
      last = now;

      if (outcomeRef.current) { raf = requestAnimationFrame(frame); return; }

      const live = tokensRef.current.filter((t) => t.hp > 0);
      const heroReady = live.some((t) => sideOf(t) === "hero" && (atbRef.current[t.id] ?? 0) >= ATB.full);
      const dt = rawDt * (heroReady ? ATB.slowFactor : 1);
      const sec = dt / 1000;

      /* -- atordoamento e decaimento do stagger -- */
      let staggerChanged = false;
      const nextStaggered = { ...staggeredRef.current };
      Object.keys(nextStaggered).forEach((id) => {
        const left = nextStaggered[id] - dt;
        if (left <= 0) {
          delete nextStaggered[id];
          staggerChanged = true;
          const t = live.find((x) => x.id === id);
          if (t) onLog(`${t.name} recuperou a postura.`, "info");
        } else nextStaggered[id] = left;
      });
      if (staggerChanged || Object.keys(nextStaggered).length) {
        staggeredRef.current = nextStaggered;
        if (staggerChanged) setStaggered({ ...nextStaggered });
      }
      const nextStagger = { ...staggerRef.current };
      let decayed = false;
      Object.keys(nextStagger).forEach((id) => {
        if ((staggeredRef.current[id] ?? 0) > 0) return;
        const v = Math.max(0, nextStagger[id] - STAGGER.decayPerSec * sec);
        if (v !== nextStagger[id]) { nextStagger[id] = v; decayed = true; }
      });
      if (decayed) { staggerRef.current = nextStagger; setStagger({ ...nextStagger }); }

      /* -- enchimento das barras -- */
      const nextAtb = { ...atbRef.current };
      live.forEach((t) => {
        const cur = nextAtb[t.id] ?? 0;
        if (cur >= ATB.full) return;
        if ((staggeredRef.current[t.id] ?? 0) > 0) return; // atordoado não carrega
        const before = cur;
        const v = Math.min(ATB.full, cur + ATB.ratePerSec(t) * sec);
        nextAtb[t.id] = v;
        if (before < ATB.full && v >= ATB.full && sideOf(t) === "hero") playSfx("atb-ready", 0.25);
      });
      Object.keys(nextAtb).forEach((id) => { if (!live.some((t) => t.id === id)) delete nextAtb[id]; });
      atbRef.current = nextAtb;
      setAtb(nextAtb);

      /* -- telégrafo em andamento: progresso no MESMO frame da execução -- */
      const p = pendingRef.current;
      if (p) {
        p.elapsed += dt;
        const progress = Math.min(1, p.elapsed / p.pattern.windup);
        // batidas sonoras do padrão da habilidade
        while (p.beats < p.pattern.beats.length && progress >= p.pattern.beats[p.beats]) {
          playSfx(p.pattern.sfx, 0.3);
          p.beats += 1;
        }
        setTelegraph((prev) => (prev ? { ...prev, progress } : prev));
        if (progress >= 1) {
          pendingRef.current = null;
          setTelegraph(null);
          execute(p);
        }
        raf = requestAnimationFrame(frame);
        return;
      }

      /* -- inimigo pronto → decide e telegrafa -- */
      const enemyReady = live.find(
        (t) => sideOf(t) === "enemy"
          && (atbRef.current[t.id] ?? 0) >= ATB.full
          && (staggeredRef.current[t.id] ?? 0) <= 0,
      );
      if (enemyReady) {
        const allies = live.filter((t) => sideOf(t) === sideOf(enemyReady));
        const foes = live.filter((t) => sideOf(t) !== sideOf(enemyReady));
        if (foes.length) {
          const decision = decideAction(enemyReady.ai ?? "aggressor", {
            self: enemyReady, allies, foes,
            ready: (a) => (cooldownsRef.current[enemyReady.id]?.[a.id] ?? 0) === 0,
            round,
            isDefending: (defendingRef.current[enemyReady.id] ?? 0) > 0,
          });
          const ability = decision.kind === "ability" ? decision.ability ?? null : null;
          const intent = decision.kind;
          const pattern = telegraphFor(enemyReady, ability, intent);
          const targetIds = intent === "defend" ? [enemyReady.id] : decision.targets.map((t) => t.id);
          const label = intent === "defend" ? "Defender" : ability ? ability.name : basicAttackOf(enemyReady).name;

          pendingRef.current = {
            actorId: enemyReady.id, intent, ability, targetIds, pattern, elapsed: 0, beats: 0,
          };
          setTelegraph({
            actorId: enemyReady.id, actorName: enemyReady.name, label,
            kind: pattern.kind, targetIds, windup: pattern.windup, progress: 0,
            caption: pattern.caption, color: pattern.color,
          });
          playSfx(pattern.sfx, 0.4);
          onLog(`⟢ ${enemyReady.name} prepara ${label} — ${pattern.caption}`, "info");
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [isOpen, execute, onLog, playSfx, round]);

  /* ------------------------------ player API ---------------------------- */

  const cooldownOf = useCallback(
    (tokenId: string, abilityId: string) => cooldowns[tokenId]?.[abilityId] ?? 0,
    [cooldowns],
  );

  const targetsFor = useCallback((ability: VTTAbility | null): VTTCharacter[] => {
    if (!ability) return enemies;
    const tt = defaultTargetType(ability);
    if (tt === "self") return actor ? [actor] : [];
    return tt.startsWith("ally") ? heroes : enemies;
  }, [actor, enemies, heroes]);

  const isAoe = (ability: VTTAbility | null) => !!ability && defaultTargetType(ability).endsWith("aoe");

  const limitReady = useCallback((id: string) => (limit[id] ?? 0) >= 100, [limit]);

  const basicAttack = useCallback((target: VTTCharacter) => {
    if (!actor || !isPlayerTurn) return;
    execute({
      actorId: actor.id, intent: "attack", ability: null, targetIds: [target.id],
      pattern: telegraphFor(actor, null, "attack"), elapsed: 0, beats: 0,
    });
  }, [actor, isPlayerTurn, execute]);

  const useAbility = useCallback((ability: VTTAbility, target: VTTCharacter) => {
    if (!actor || !isPlayerTurn) return;
    if (!ability.limit && cooldownOf(actor.id, ability.id) > 0) return;
    if (ability.limit && !limitReady(actor.id)) return;
    const tt = defaultTargetType(ability);
    const group = tt.endsWith("aoe") ? (tt.startsWith("ally") ? heroes : enemies) : [target];
    execute({
      actorId: actor.id, intent: "ability", ability, targetIds: group.map((t) => t.id),
      pattern: telegraphFor(actor, ability, "ability"), elapsed: 0, beats: 0,
    });
  }, [actor, isPlayerTurn, cooldownOf, limitReady, heroes, enemies, execute]);

  const defend = useCallback(() => {
    if (!actor || !isPlayerTurn) return;
    execute({
      actorId: actor.id, intent: "defend", ability: null, targetIds: [actor.id],
      pattern: telegraphFor(actor, null, "defend"), elapsed: 0, beats: 0,
    });
  }, [actor, isPlayerTurn, execute]);

  const pass = useCallback(() => {
    if (!actor || !isPlayerTurn) return;
    onLog(`${actor.name} aguarda — barra de espera reiniciada.`, "info");
    finishAction(actor.id);
  }, [actor, isPlayerTurn, onLog, finishAction]);

  const limitBreak = useCallback(() => {
    if (!actor || !isPlayerTurn || !limitReady(actor.id)) return;
    const ab = limitBreakOf(actor);
    execute({
      actorId: actor.id, intent: "ability", ability: ab, targetIds: enemies.map((t) => t.id),
      pattern: telegraphFor(actor, ab, "ability"), elapsed: 0, beats: 0,
    });
  }, [actor, isPlayerTurn, limitReady, enemies, execute]);

  return {
    order, turnIdx, round, actor, heroes, enemies, tokens,
    pops, shakeId, outcome, stats, enemyBusy, lastAction,
    defending, isPlayerTurn, telegraph,
    atb, stagger, staggered, limit,
    cooldownOf, targetsFor, isAoe, limitReady, limitBreakOf,
    basicAttack, useAbility, defend, pass, limitBreak, reset,
    setOutcome,
  };
}
