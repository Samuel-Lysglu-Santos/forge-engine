import { lazy, Suspense, useEffect, useState } from "react";
import TurnBattleOverlay from "@/components/vtt/TurnBattleOverlay";
import { toast } from "@/hooks/use-toast";
import type { VTTCharacter } from "@/data/vtt-characters";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { vttScenes } from "@/data/vtt-scenes";
import { HERO_IDS, vttCharacters } from "@/data/vtt-characters";
import { usePersistedState } from "@/hooks/usePersistedState";

const World3DCanvas = lazy(() => import("@/components/world3d/World3DCanvas"));

const WORLD_SPAN = 22 * 1.6;
const npcPos = (c: { side?: string; gridX: number; gridY: number }): [number, number] =>
  c.side === "enemy" ? [0, -6] : [((c.gridX + 0.5) / 16 - 0.5) * WORLD_SPAN, ((c.gridY + 0.5) / 12 - 0.5) * WORLD_SPAN];

const SHORT: Record<string, string> = { biblioteca: "Biblioteca", trono: "Trono", deserto: "Deserto", templo: "Templo", veu: "Véu", jason: "Jason", graca: "Graça" };

const World3D = () => {
  const [sceneId, setSceneId] = useState(vttScenes[0].id);
  const [heroId, setHeroId] = useState<string>("samuel");
  const [pos, setPos] = useState({ x: 0, z: 0 });
  const heroes = vttCharacters.filter((c) => (HERO_IDS as readonly string[]).includes(c.id) || c.id === "kaelen" || !!c.standeeUrl);
  const [tokens, setTokens] = useState<VTTCharacter[]>(() => vttCharacters.map((c) => ({ ...c })));
  const [battleOpen, setBattleOpen] = useState(false);
  const [cleared, setCleared] = usePersistedState<Record<string, boolean>>("world3dCleared", {});
  const near = vttCharacters
    .filter((c) => c.id !== heroId)
    .map((c) => { const [x, z] = npcPos(c); return { c, d: Math.hypot(x - pos.x, z - pos.z) }; })
    .filter((n) => n.d < 3.2)
    .sort((a, b) => a.d - b.d)[0]?.c;
  const canFight = near?.side === "enemy" && !cleared[sceneId] && !battleOpen;
  const startBattle = () => {
    setTokens(vttCharacters.map((c) => ({ ...c })));
    setBattleOpen(true);
  };
  useEffect(() => {
    if (!canFight) return;
    const onKey = (e: KeyboardEvent) => { if (e.code === "KeyF") startBattle(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canFight]);
  const scene = vttScenes.find((s) => s.id === sceneId)!;

  return (
    <div className="fixed inset-0 bg-background">
      <Suspense fallback={<div className="grid h-full place-items-center font-display text-muted-foreground">Abrindo a dimensão…</div>}>
        <World3DCanvas sceneId={sceneId} heroId={heroId} onMove={(x, z) => {
          setPos((p) => (Math.abs(x - p.x) + Math.abs(z - p.z) > 0.4 ? { x, z } : p));
        }} />
      </Suspense>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-border/60 bg-background/70 p-2 backdrop-blur">
          <Link to="/vtt" className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" title="Voltar à mesa">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Dimensão</div>
            <div className="font-display text-sm font-bold text-gold">{scene.name}</div>
          </div>
        </div>
        <div className="pointer-events-auto flex max-w-[60vw] flex-wrap justify-end gap-1 rounded-xl border border-border/60 bg-background/70 p-2 backdrop-blur">
          {vttScenes.map((s) => (
            <button
              key={s.id}
              onClick={() => setSceneId(s.id)}
              className={`rounded-md px-2 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${s.id === sceneId ? "bg-gold/20 text-gold" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
            >
              {SHORT[s.id] ?? s.name}
            </button>
          ))}
        </div>
      </div>

      {near && (
        <aside className="absolute right-4 top-20 w-72 overflow-hidden rounded-xl border border-gold/40 bg-background/85 backdrop-blur">
          {near.imageUrl && <img src={near.imageUrl} alt={near.name} className="h-40 w-full object-cover object-top" />}
          <div className="space-y-2 p-3">
            <div className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Bíblia do Universo</div>
            <div className="font-display text-lg font-bold text-gold">{near.name}</div>
            <div className="font-display text-xs text-foreground">{near.title}</div>
            {near.bio && <p className="font-hud text-[11px] leading-relaxed text-muted-foreground line-clamp-5">{near.bio}</p>}
            <div className="flex flex-wrap gap-1">
              {near.abilities.slice(0, 3).map((a) => (
                <span key={a.id} className="rounded border border-border/60 px-1.5 py-0.5 font-hud text-[10px] text-foreground">{a.name}</span>
              ))}
            </div>
            {near.weakness && <div className="font-hud text-[10px] text-flame">Fraqueza: {near.weakness}</div>}
            {near.side === "enemy" && (cleared[sceneId] ? (
              <div className="rounded-md border border-life/40 bg-life/10 px-2 py-1.5 text-center font-display text-[11px] font-bold uppercase tracking-[0.14em] text-life">Vencido nesta dimensão</div>
            ) : (
              <button onClick={startBattle} className="w-full rounded-md border border-flame/60 bg-flame/20 px-2 py-2 font-display text-xs font-bold uppercase tracking-[0.18em] text-flame transition-colors hover:bg-flame/30">
                ⚔ Enfrentar <span className="ml-1 rounded border border-flame/50 px-1 text-[10px]">F</span>
              </button>
            ))}
          </div>
        </aside>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="pointer-events-auto flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-xl border border-border/60 bg-background/70 p-2 backdrop-blur">
          {heroes.map((h) => (
            <button
              key={h.id}
              onClick={() => setHeroId(h.id)}
              title={h.name}
              className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition-transform hover:scale-105 ${h.id === heroId ? "border-gold" : "border-border/40 opacity-70"}`}
            >
              <img src={h.imageUrl} alt={h.name} className="h-full w-full object-cover object-top" />
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 rounded-xl border border-border/60 bg-background/70 px-3 py-2 font-hud sm:block text-[10px] leading-relaxed text-muted-foreground backdrop-blur">
          <div><b className="text-foreground">WASD</b> andar · <b className="text-foreground">Shift</b> correr</div>
          <div><b className="text-foreground">Arrastar</b> / <b className="text-foreground">Q E</b> girar câmera · <b className="text-foreground">Roda</b> zoom</div>
          <div className="text-gold">x {pos.x.toFixed(1)} · z {pos.z.toFixed(1)}</div>
        </div>
      </div>
      <TurnBattleOverlay
        isOpen={battleOpen}
        tokens={tokens}
        setTokens={setTokens}
        sceneImageUrl={scene.imageUrl}
        sceneId={scene.id}
        sceneName={scene.name}
        onClose={() => setBattleOpen(false)}
        onLog={() => {}}
        onRestart={startBattle}
        onAdvance={() => {
          setCleared((prev) => ({ ...prev, [sceneId]: true }));
          setBattleOpen(false);
          toast({ title: "Vitória", description: `${scene.name} foi libertada do Medo.` });
        }}
      />
    </div>
  );
};

export default World3D;
