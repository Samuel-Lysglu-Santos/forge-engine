import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight, Home, RefreshCw, Swords, Target } from "lucide-react";
import MapCanvas from "@/components/vtt/MapCanvas";
import TurnBattleOverlay from "@/components/vtt/TurnBattleOverlay";
import VeilParticles from "@/components/vtt/fx/VeilParticles";
import CinematicVignette from "@/components/vtt/fx/CinematicVignette";
import { vttCharacters, type VTTCharacter } from "@/data/vtt-characters";
import { buildEncounter } from "@/data/vtt-enemies";
import { vttScenes } from "@/data/vtt-scenes";
import { validEpisodes, getEpisode } from "@/data/vtt-episodes";
import { usePersistedState } from "@/hooks/usePersistedState";
import { toast } from "@/hooks/use-toast";

type HeroId = "samuel" | "kaelen";
const GRID_COLS = 16;
const GRID_ROWS = 12;
const DEFAULT_SCENE = validEpisodes[0]?.id ?? vttScenes[0].id;

type ByHero<T> = Partial<Record<HeroId, T>>;

const Campaign2D = () => {
  const [heroId, setHeroId] = usePersistedState<HeroId | null>("campaign2d:hero", null);
  // Per-hero campaign state — switching characters preserves each lineage's progress.
  const [scenesByHero, setScenesByHero] = usePersistedState<ByHero<string>>("campaign2d:scenesByHero", {});
  const [completedByHero, setCompletedByHero] = usePersistedState<ByHero<string[]>>("campaign2d:completedByHero", {});
  // Last open (unfinished) battle per hero — enables "Continuar batalha" after switching characters.
  const [lastBattleByHero, setLastBattleByHero] = usePersistedState<ByHero<{ sceneId: string; openedAt: number }>>("campaign2d:lastBattleByHero", {});

  const sceneId = (heroId && scenesByHero[heroId]) || DEFAULT_SCENE;
  const completed = (heroId && completedByHero[heroId]) || [];

  const setSceneId = (next: string) => {
    if (!heroId) return;
    setScenesByHero((prev) => ({ ...prev, [heroId]: next }));
  };
  const markCompleted = (id: string) => {
    if (!heroId) return;
    setCompletedByHero((prev) => {
      const list = prev[heroId] ?? [];
      if (list.includes(id)) return prev;
      return { ...prev, [heroId]: [...list, id] };
    });
  };

  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(null);
  const [moveDistance, setMoveDistance] = useState<number | null>(6);
  const [camera] = useState({ x: 40, y: 20, zoom: 1 });
  const [battleOpen, setBattleOpen] = useState(false);

  const episode = getEpisode(sceneId) ?? validEpisodes[0];
  const scene = useMemo(() => vttScenes.find((s) => s.id === episode?.id) ?? vttScenes[0], [episode]);

  const [tokens, setTokens] = useState<VTTCharacter[]>(() => buildTokens(heroId, sceneId));

  // Rebuild tokens when hero or scene changes (fresh placement + encontro da cena).
  useEffect(() => { setTokens(buildTokens(heroId, sceneId)); }, [heroId, sceneId]);

  if (!heroId) return <HeroPick onPick={(id) => setHeroId(id)} />;

  const handleMove = (id: string, gx: number, gy: number) => {
    if (gx < 0 || gy < 0) return;
    setTokens((prev) => prev.map((t) => (t.id === id ? { ...t, gridX: gx, gridY: gy } : t)));
  };

  const startEpisodeBattle = () => {
    if (!episode) return;
    toast({ title: episode.title, description: `Combate iniciado: ${episode.subtitle}` });
    setTokens(buildTokens(heroId, episode.id));
    setBattleOpen(true);
  };

  // Reiniciar: limpa combate e volta para a seleção de personagens.
  const restartAll = () => {
    setBattleOpen(false);
    setTokens([]);
    setLastBattleByHero({});
    setScenesByHero((prev) => ({ ...prev, [heroId]: DEFAULT_SCENE }));
    setHeroId(null);
    toast({ title: "Combate reiniciado", description: "Escolha novamente sua linhagem." });
  };

  const isLast = !episode?.nextEpisodeId;


  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden relative">
      {/* Toolbar */}
      <div className="h-14 glow-frame-strong rounded-none border-x-0 border-t-0 flex items-center px-4 gap-3 shrink-0 relative z-20">
        <Link to="/" className="p-1.5 rounded hover:bg-muted transition-colors" aria-label="Início">
          <Home className="w-4 h-4 text-muted-foreground" />
        </Link>
        <div className="w-px h-6 bg-border" />
        <div className="flex flex-col leading-tight">
          <span className="font-display text-sm font-black tracking-[0.18em] text-mystic-gradient">CAMPANHA · LYSGLU</span>
          <span className="font-hud text-[8px] tracking-[0.3em] text-muted-foreground uppercase">
            2D · {heroId.toUpperCase()} · {completed.length}/{validEpisodes.length} concluídos
          </span>
        </div>
        <select
          value={sceneId}
          onChange={(e) => setSceneId(e.target.value)}
          className="ml-3 bg-[hsl(240_14%_5%)] border border-veil/30 rounded px-2 py-1 text-[10px] font-hud text-veil-glow focus:outline-none focus:ring-1 focus:ring-veil"
        >
          {validEpisodes.map((ep) => (
            <option key={ep.id} value={ep.id}>
              {ep.index.toString().padStart(2, "0")} — {ep.subtitle}{completed.includes(ep.id) ? " ✓" : ""}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <button
          onClick={() => setHeroId(null)}
          className="px-3 py-1.5 rounded-md text-[10px] font-display tracking-[0.15em] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          Trocar herói
        </button>
        <button
          onClick={restartAll}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-life/15 text-life border border-life/40 text-[10px] font-display font-black tracking-[0.15em] hover:bg-life/25 transition-all"
          title="Limpar o combate e voltar para a seleção de personagens"
        >
          <RefreshCw className="w-3.5 h-3.5" /> REINICIAR
        </button>

        <button
          onClick={startEpisodeBattle}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gold/15 text-gold border border-gold/40 text-[10px] font-display font-black tracking-[0.15em] hover:bg-gold/25 transition-all"
        >
          <Swords className="w-3.5 h-3.5" /> {isLast ? "BATALHA FINAL" : "INICIAR COMBATE"} <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        <MapCanvas
          tokens={tokens}
          selectedTokenId={selectedTokenId}
          activeAbility={null}
          moveDistance={moveDistance}
          onSelectToken={(id) => { setSelectedTokenId(id); if (!id) setMoveDistance(null); else setMoveDistance(6); }}
          onMoveToken={handleMove}
          onTargetCell={() => {}}
          gridCols={GRID_COLS}
          gridRows={GRID_ROWS}
          camera={camera}
          walls={[]}
          fogEnabled={false}
          wallEditing={false}
          pendingWallStart={null}
          onWallPoint={() => {}}
          activeTurnTokenId={selectedTokenId}
          visionRangeMeters={5}
          sceneImageUrl={scene.imageUrl}
        />

        {/* Objective banner */}
        {episode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 max-w-[640px] w-[90%] glow-frame-strong rounded-md px-4 py-3 z-20 backdrop-blur-md bg-deep/70">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-3.5 h-3.5 text-gold" />
              <span className="font-hud text-[9px] tracking-[0.3em] text-gold uppercase">{episode.title}</span>
              {completed.includes(episode.id) && <Check className="w-3 h-3 text-life" />}
            </div>
            <div className="font-display text-sm text-foreground font-bold leading-tight">{episode.objective}</div>
            <div className="font-hud text-[10px] text-muted-foreground mt-1">Próximo: {episode.nextObjective}</div>
          </div>
        )}

        <div className="absolute inset-0 pointer-events-none vignette" />
      </div>

      {/* Battle overlay — drives campaign advancement */}
      <TurnBattleOverlay
        isOpen={battleOpen}
        tokens={tokens}
        setTokens={setTokens}
        sceneImageUrl={scene.imageUrl}
        sceneId={scene.id}
        sceneName={scene.name}
        onClose={() => setBattleOpen(false)}
        onLog={() => {}}
        onRestart={restartAll}
        onAdvance={(nextId) => {
          markCompleted(scene.id);
          setLastBattleByHero((prev) => { const next = { ...prev }; delete next[heroId]; return next; });
          if (!nextId) {
            toast({ title: "🏆 Campanha concluída", description: "O ciclo se fecha. Por enquanto." });
            setBattleOpen(false);
            return;
          }
          setTokens((prev) => prev.map((t) => ({ ...t, hp: t.maxHp })));
          setSceneId(nextId);
          setBattleOpen(false);
        }}
      />
    </div>
  );
};

function buildTokens(heroId: HeroId | null, sceneId?: string): VTTCharacter[] {
  if (!heroId) return [];
  const hero = vttCharacters.find((c) => c.id === heroId);
  if (!hero) return [];
  const placedHero: VTTCharacter = { ...hero, gridX: 3, gridY: 6, hp: hero.maxHp };
  return [placedHero, ...buildEncounter(sceneId)];
}

const heroes: { id: HeroId; name: string; title: string; img: string; bio: string }[] = [
  {
    id: "samuel",
    name: "Samuel",
    title: "O Portador do Absolutum",
    img: vttCharacters.find((c) => c.id === "samuel")!.imageUrl!,
    bio: "Jovem agente do paranormal. O Véu o reconheceu antes da Ordem.",
  },
  {
    id: "kaelen",
    name: "Kaelen",
    title: "A Lâmina do Véu",
    img: vttCharacters.find((c) => c.id === "kaelen")!.imageUrl!,
    bio: "Espadachim silencioso. Caminha entre dimensões com a Lâmina Obsidiana.",
  },
];

const HeroPick = ({ onPick }: { onPick: (id: HeroId) => void }) => {
  const [hover, setHover] = useState<HeroId>("samuel");
  const focus = heroes.find((h) => h.id === hover)!;
  return (
    <div className="fixed inset-0 z-40 bg-deep anim-fade-in">
      <div
        className="absolute inset-0 anim-ken-burns transition-opacity duration-500"
        style={{ backgroundImage: `url(${focus.img})`, backgroundSize: "cover", backgroundPosition: "center", filter: "blur(8px) brightness(0.45) saturate(1.05)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-deep via-deep/40 to-deep" />
      <VeilParticles density={45} />
      <CinematicVignette bars />

      <Link to="/" className="absolute top-6 left-6 z-20 p-2 rounded-md glow-frame text-muted-foreground hover:text-foreground transition-colors" aria-label="Início">
        <Home className="w-4 h-4" />
      </Link>

      <div className="relative z-10 h-full grid grid-cols-[1fr_auto] gap-8 px-10 py-16 items-stretch">
        <div className="flex flex-col justify-end max-w-2xl">
          <div className="font-hud text-[10px] tracking-[0.5em] text-veil-glow uppercase mb-2">Campanha · Escolha sua linhagem</div>
          <h1 className="font-display text-6xl font-black text-mystic-gradient leading-tight">{focus.name}</h1>
          <div className="font-display text-base tracking-[0.2em] text-gold mt-1">{focus.title}</div>
          <p className="font-lore text-lg italic text-foreground/80 mt-4 max-w-xl">{focus.bio}</p>
          <button
            onClick={() => onPick(focus.id)}
            className="mt-8 self-start px-6 py-3 rounded-md glow-frame-strong font-display text-sm tracking-[0.2em] hover:bg-veil/20 transition-all flex items-center gap-2"
          >
            ENTRAR NA CAMPANHA <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 content-end max-w-[420px]">
          {heroes.map((c) => {
            const sel = c.id === hover;
            return (
              <button
                key={c.id}
                onMouseEnter={() => setHover(c.id)}
                onClick={() => setHover(c.id)}
                onDoubleClick={() => onPick(c.id)}
                className="relative aspect-[9/16] w-[180px] rounded-md overflow-hidden border-2 transition-all hover:-translate-y-1"
                style={{
                  borderColor: sel ? "hsl(285 75% 60%)" : "hsl(240 8% 16%)",
                  boxShadow: sel ? "0 0 24px hsl(285 75% 60%), inset 0 0 20px hsl(285 75% 60% / 0.2)" : "0 6px 20px hsl(240 30% 0% / 0.7)",
                }}
              >
                <img src={c.img} alt={c.name} className="w-full h-full object-cover" loading="lazy" width={1024} height={1024} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="font-display text-sm font-black tracking-[0.1em] text-foreground">{c.name}</div>
                  <div className="font-hud text-[8px] tracking-[0.2em] uppercase text-veil-glow">{c.title}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Campaign2D;
