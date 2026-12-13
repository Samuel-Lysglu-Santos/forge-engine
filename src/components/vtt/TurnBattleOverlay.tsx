import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { X, RotateCcw } from "lucide-react";
import PostBattleScreen from "./PostBattleScreen";
import CombatCard from "./combat/CombatCard";
import ActionBar, { type Menu } from "./combat/ActionBar";
import { elementOfAbility, elementOfBasic } from "./combat/rules";
import { hitsWeakness } from "@/data/elements";
import { useBattle } from "./combat/useBattle";
import NarrationPanel from "./combat/NarrationPanel";
import { defaultTargetType, sideOf } from "./combat/rules";
import type { VTTAbility, VTTCharacter } from "@/data/vtt-characters";

interface Props {
  isOpen: boolean;
  tokens: VTTCharacter[];
  setTokens: React.Dispatch<React.SetStateAction<VTTCharacter[]>>;
  sceneImageUrl?: string;
  sceneId?: string;
  sceneName?: string;
  onClose: () => void;
  onLog: (text: string, type?: "info" | "success" | "error" | "skill") => void;
  onAdvance?: (nextSceneId?: string) => void;
  /** Reiniciar tudo: limpa o combate e volta para a seleção de personagens. */
  onRestart?: () => void;
}

const TurnBattleOverlay = ({
  isOpen, tokens, setTokens, sceneImageUrl, sceneId, sceneName, onClose, onLog, onAdvance, onRestart,
}: Props) => {
  const battle = useBattle({ isOpen, tokens, setTokens, sceneName, onLog });
  const [menu, setMenu] = useState<Menu>("main");
  const [selectedAbility, setSelectedAbility] = useState<VTTAbility | null>(null);
  const arenaViewportRef = useRef<HTMLDivElement>(null);
  const arenaStageRef = useRef<HTMLDivElement>(null);
  const [arenaScale, setArenaScale] = useState(1);

  const cancel = useCallback(() => { setMenu("main"); setSelectedAbility(null); }, []);

  // Novo turno → menu limpo.
  useEffect(() => { cancel(); }, [battle.actor?.id, cancel]);

  // Esc cancela a seleção de alvo (nunca fecha a batalha sem intenção).
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, cancel]);

  // Enquadra todo o elenco no espaço disponível. Durante golpes, abre uma
  // margem adicional para que avanço, impacto e números de dano não cortem.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const viewport = arenaViewportRef.current;
    const stage = arenaStageRef.current;
    if (!viewport || !stage) return;

    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const safeActionMargin = battle.telegraph || battle.pops.length > 0 || battle.shakeId ? 0.88 : 0.94;
        const availableWidth = Math.max(1, viewport.clientWidth * safeActionMargin);
        const availableHeight = Math.max(1, viewport.clientHeight * safeActionMargin);
        const contentWidth = Math.max(1, stage.scrollWidth);
        const contentHeight = Math.max(1, stage.scrollHeight);
        const next = Math.min(1, availableWidth / contentWidth, availableHeight / contentHeight);
        setArenaScale((current) => Math.abs(current - next) > 0.005 ? next : current);
      });
    };

    const observer = new ResizeObserver(fit);
    observer.observe(viewport);
    observer.observe(stage);
    fit();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [isOpen, battle.heroes.length, battle.enemies.length, battle.telegraph, battle.pops.length, battle.shakeId]);

  if (!isOpen) return null;

  const validTargets = menu === "target" ? battle.targetsFor(selectedAbility) : [];
  const targetable = (id: string) => validTargets.some((v) => v.id === id);

  const confirmTarget = (token: VTTCharacter) => {
    if (!targetable(token.id)) return;
    if (selectedAbility) battle.useAbility(selectedAbility, token);
    else battle.basicAttack(token);
    cancel();
  };

  const pickAbility = (ab: VTTAbility) => {
    setSelectedAbility(ab);
    const tt = defaultTargetType(ab);
    const auto = battle.targetsFor(ab);
    // Alvo único e óbvio (self / área) resolve direto.
    if (tt === "self" || tt.endsWith("aoe")) {
      const first = auto[0];
      if (first) { battle.useAbility(ab, first); cancel(); return; }
    }
    setMenu("target");
  };

  const restart = () => {
    if (onRestart) { onRestart(); return; }
    battle.reset();
    cancel();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[hsl(240_30%_3%)] flex flex-col overflow-hidden">
      {sceneImageUrl && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${sceneImageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "brightness(0.32) saturate(1.15)",
          }}
        />
      )}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[hsl(240_30%_3%/0.5)] via-[hsl(240_30%_3%/0.55)] to-[hsl(240_30%_3%)]" />

      {/* Topo */}
      <div className="relative z-20 flex items-center gap-3 px-3 sm:px-6 py-3 border-b border-border/40">
        <div className="min-w-0">
          <div className="font-hud text-[9px] sm:text-[10px] tracking-[0.35em] text-veil-glow uppercase">
            Batalha · Rodada {battle.round}
          </div>
          <div className="font-display text-sm sm:text-lg tracking-[0.16em] text-foreground truncate">
            {sceneName ?? "Encontro"}
          </div>
        </div>

        {/* Iniciativa */}
        <div className="flex-1 flex gap-1.5 overflow-x-auto no-scrollbar justify-center px-2">
          {battle.order.map((id, i) => {
            const t = tokens.find((x) => x.id === id);
            if (!t) return null;
            const current = i === battle.turnIdx;
            return (
              <div
                key={id}
                title={`${t.name} — ${t.hp}/${t.maxHp}`}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-md overflow-hidden border-2 shrink-0 transition-transform"
                style={{
                  borderColor: current ? "hsl(45 90% 60%)" : sideOf(t) === "enemy" ? "hsl(0 60% 30%)" : "hsl(240 8% 22%)",
                  transform: current ? "scale(1.12)" : "scale(1)",
                  filter: t.hp <= 0 ? "grayscale(1) opacity(0.3)" : undefined,
                  boxShadow: current ? "0 0 14px hsl(45 90% 60% / 0.65)" : undefined,
                }}
              >
                {t.imageUrl ? (
                  <img src={t.imageUrl} alt="" className="w-full h-full object-cover" draggable={false} />
                ) : (
                  <div className="w-full h-full grid place-items-center bg-background text-[9px] font-display font-black text-muted-foreground">
                    {t.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <NarrationPanel
          sceneName={sceneName}
          round={battle.round}
          actorName={battle.actor?.name}
          lastAction={typeof battle.lastAction === "string" ? battle.lastAction : null}
          fighters={[...battle.heroes, ...battle.enemies].map((t) => ({
            name: t.name, side: sideOf(t) === "enemy" ? "enemy" : "hero", hp: t.hp, maxHp: t.maxHp,
            weakness: t.weakness ? String(t.weakness) : null, staggered: (battle.staggered[t.id] ?? 0) > 0,
            title: t.title ?? null, bio: t.bio ?? null,
          }))}
          onNarrated={(text) => onLog(`📜 ${text.slice(0, 160)}${text.length > 160 ? "…" : ""}`, "skill")}
        />
        <button
          onClick={restart}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-life/40 bg-life/10 text-life font-display text-[10px] tracking-[0.18em] hover:bg-life/20 transition-colors shrink-0"
          title="Reiniciar: limpa o combate e volta para a seleção"
        >
          <RotateCcw className="w-3.5 h-3.5" /> <span className="hidden sm:inline">REINICIAR</span>
        </button>
        <button
          onClick={onClose}
          className="p-2 rounded-md border border-border/60 bg-background/60 text-muted-foreground hover:text-foreground transition-colors shrink-0"
          title="Sair"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Arena */}
      <div ref={arenaViewportRef} className="relative z-10 flex-1 min-h-0 overflow-hidden" data-arena-scale={arenaScale.toFixed(3)}>
        <div
          ref={arenaStageRef}
          className="absolute left-1/2 top-1/2 grid w-[calc(100%-1.5rem)] grid-cols-1 items-center justify-center gap-3 px-3 py-3 transition-transform duration-500 ease-out sm:w-[calc(100%-4rem)] sm:px-4 md:grid-cols-[minmax(18rem,28rem)_minmax(4rem,10rem)_minmax(18rem,28rem)] md:gap-6"
          style={{ transform: `translate(-50%, -50%) scale(${arenaScale})`, transformOrigin: "center" }}
        >
        <div className="flex max-h-full w-full max-w-md flex-col justify-center gap-2.5 overflow-hidden justify-self-center">
          <div className="font-hud text-[10px] tracking-[0.3em] text-veil-glow uppercase">Esquadrão</div>
          {battle.heroes.map((h) => (
            <CombatCard
              key={h.id}
              token={h}
              align="left"
              isActor={battle.actor?.id === h.id}
              isTargetable={targetable(h.id)}
              guardTurns={battle.defending[h.id] ?? 0}
              onSelect={() => confirmTarget(h)}
              pops={battle.pops.filter((p) => p.targetId === h.id)}
              shake={battle.shakeId === h.id}
              atb={battle.atb[h.id] ?? 0}
              limit={battle.limit[h.id] ?? 0}
              telegraphLabel={battle.telegraph?.actorId === h.id ? battle.telegraph.label : null}
              telegraphIncoming={!!battle.telegraph?.targetIds.includes(h.id)}
              telegraphProgress={battle.telegraph?.progress ?? 0}
              telegraphColor={battle.telegraph?.color}
            />
          ))}
        </div>

        <div className="pointer-events-none hidden h-full min-h-0 items-center justify-center md:flex">
          <div className="h-[68%] w-px bg-gradient-to-b from-transparent via-gold/35 to-transparent" />
        </div>

        <div className="flex max-h-full w-full max-w-md flex-col justify-center gap-2.5 overflow-hidden justify-self-center">
          <div className="font-hud text-[10px] tracking-[0.3em] text-[hsl(15_85%_60%)] uppercase md:text-right">Inimigos</div>
          {battle.enemies.map((e) => (
            <CombatCard
              key={e.id}
              token={e}
              align="right"
              isActor={battle.actor?.id === e.id}
              isTargetable={targetable(e.id)}
              guardTurns={battle.defending[e.id] ?? 0}
              onSelect={() => confirmTarget(e)}
              pops={battle.pops.filter((p) => p.targetId === e.id)}
              shake={battle.shakeId === e.id}
              atb={battle.atb[e.id] ?? 0}
              stagger={battle.stagger[e.id] ?? 0}
              staggerMax={e.staggerMax ?? 100}
              staggered={(battle.staggered[e.id] ?? 0) > 0}
              exploitable={!!battle.actor && !!e.weakness && e.hp > 0 && hitsWeakness(
                selectedAbility ? elementOfAbility(selectedAbility) : elementOfBasic(battle.actor),
                e.weakness,
              )}
              telegraphLabel={battle.telegraph?.actorId === e.id ? battle.telegraph.label : null}
              telegraphIncoming={!!battle.telegraph?.targetIds.includes(e.id)}
              telegraphProgress={battle.telegraph?.progress ?? 0}
              telegraphColor={battle.telegraph?.color}
            />
          ))}

        </div>
        </div>
      </div>

      {battle.telegraph && (
        <div
          className="relative z-30 mx-auto mb-1 w-[min(94%,38rem)] rounded-lg border-2 bg-[hsl(240_30%_4%/0.94)] px-4 py-2 text-center"
          style={{ borderColor: battle.telegraph.color, boxShadow: `0 0 28px ${battle.telegraph.color}` }}
        >
          <div className="font-hud text-[9px] tracking-[0.32em] uppercase" style={{ color: battle.telegraph.color }}>
            {battle.telegraph.kind === "heavy" ? "Golpe pesado" : battle.telegraph.kind === "support" ? "Apoio inimigo" : battle.telegraph.kind === "guard" ? "Postura defensiva" : "Golpe rápido"}
          </div>
          <div className="font-display text-sm sm:text-base tracking-[0.12em] text-foreground">
            {battle.telegraph.actorName} → {battle.telegraph.label}
          </div>
          <div className="font-hud text-[10px] text-muted-foreground mt-0.5">{battle.telegraph.caption}</div>
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-background/70">
            <div className="h-full" style={{ width: `${battle.telegraph.progress * 100}%`, background: battle.telegraph.color }} />
          </div>
        </div>
      )}

      <ActionBar
        actor={battle.actor}
        menu={menu}
        selectedAbility={selectedAbility}
        enemyBusy={battle.enemyBusy || !battle.isPlayerTurn}
        lastAction={battle.lastAction}
        cooldownOf={battle.cooldownOf}
        limitReady={!!battle.actor && battle.limitReady(battle.actor.id)}
        enemyWeaknesses={battle.enemies.filter((e) => e.hp > 0 && e.weakness).map((e) => e.weakness!)}
        onLimit={() => { battle.limitBreak(); cancel(); }}
        onMenu={setMenu}
        onPickAbility={pickAbility}
        onAttack={() => { setSelectedAbility(null); setMenu("target"); }}
        onDefend={() => { battle.defend(); cancel(); }}
        onPass={() => { battle.pass(); cancel(); }}
        onCancel={cancel}
      />

      {battle.outcome && (
        <PostBattleScreen
          outcome={battle.outcome}
          stats={battle.stats}
          currentSceneId={sceneId}
          onAdvance={(nextId) => onAdvance?.(nextId)}
          onReplay={() => { battle.reset(); cancel(); }}
          onClose={onClose}
        />
      )}

      <style>{`
        @keyframes telegraphWindup { from{width:0%} to{width:100%} }
        @keyframes telegraphPulse { 0%,100%{filter:brightness(1)} 50%{filter:brightness(1.28)} }
        @keyframes combatPop { 0%{transform:translate(-50%,0);opacity:1} 100%{transform:translate(-50%,-34px);opacity:0} }
        .no-scrollbar::-webkit-scrollbar { display:none }
        .no-scrollbar { scrollbar-width:none }
      `}</style>
    </div>
  );
};

export default TurnBattleOverlay;
