import { useState, useCallback } from "react";
import { Check, ChevronRight, X, Users } from "lucide-react";
import { vttCharacters, type VTTCharacter } from "@/data/vtt-characters";

interface Props { onConfirm: (squad: VTTCharacter[]) => void; onSkip: () => void }

const themeBorder: Record<string, string> = {
  flame: "hsl(15 85% 55%)",
  life: "hsl(80 60% 50%)",
  veil: "hsl(285 75% 60%)",
  gold: "hsl(45 90% 60%)",
};

const CharacterSelectScreen = ({ onConfirm, onSkip }: Props) => {
  const heroes = vttCharacters.filter((c) => c.side !== "enemy");
  const [selected, setSelected] = useState<Set<string>>(
    new Set(["samuel", "yasmim", "fred", "arthur"].filter((id) => heroes.some((h) => h.id === id))),
  );
  const [focusId, setFocusId] = useState<string>(heroes[0]?.id ?? "");

  const toggle = useCallback((id: string) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else if (n.size < 6) n.add(id);
      return n;
    });
    setFocusId(id);
  }, []);

  const focus = heroes.find((h) => h.id === focusId) ?? heroes[0];
  const confirm = () => {
    const squad = heroes.filter((h) => selected.has(h.id));
    if (squad.length > 0) onConfirm(squad);
  };

  return (
    <div className="fixed inset-0 z-40 bg-[hsl(240_30%_4%)] overflow-hidden">
      {/* Static backdrop (pointer-events-none, no re-render on hover) */}
      {focus?.imageUrl && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${focus.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(24px) brightness(0.35) saturate(1.1)",
            transform: "scale(1.1)",
          }}
        />
      )}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[hsl(240_30%_4%)] via-[hsl(240_30%_4%/0.7)] to-[hsl(240_30%_4%)]" />
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,hsl(240_30%_2%)_85%)]" />

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-5 pointer-events-none">
        <div className="pointer-events-auto">
          <div className="font-hud text-[10px] tracking-[0.5em] text-veil-glow uppercase">Lysglu RPG · Herança do Véu</div>
          <div className="font-display text-xl tracking-[0.3em] text-foreground mt-1">SELEÇÃO DE ESQUADRÃO</div>
        </div>
        <button
          onClick={onSkip}
          className="pointer-events-auto p-2.5 rounded-md border border-border/60 bg-background/60 backdrop-blur-sm text-muted-foreground hover:text-foreground hover:border-veil transition-colors"
          title="Pular"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main content */}
      <div className="relative z-10 h-full flex flex-col lg:flex-row gap-6 px-8 pt-24 pb-8">
        {/* Focus panel */}
        <div className="flex-1 flex flex-col justify-end max-w-2xl min-h-0">
          {focus && (
            <>
              <div
                className="font-hud text-[10px] tracking-[0.4em] uppercase mb-2"
                style={{ color: themeBorder[focus.theme] }}
              >
                {focus.theme} · {focus.title}
              </div>
              <h1 className="font-display text-5xl md:text-6xl font-black text-foreground leading-none tracking-tight">
                {focus.name}
              </h1>
              {focus.bio && (
                <p className="font-lore text-base italic text-foreground/75 mt-4 max-w-xl line-clamp-3">
                  {focus.bio}
                </p>
              )}

              <div className="grid grid-cols-6 gap-1.5 mt-5 max-w-xl">
                {focus.attributes.map((a) => (
                  <div key={a.name} className="border border-border/60 bg-background/40 backdrop-blur-sm px-2 py-1.5 rounded-sm">
                    <div className="font-hud text-[8px] tracking-[0.2em] text-muted-foreground uppercase">
                      {a.name.slice(0, 3)}
                    </div>
                    <div className="font-display text-sm font-bold text-foreground">
                      {a.value}
                      <span className="text-[9px] text-gold ml-1">
                        ({a.mod >= 0 ? "+" : ""}{a.mod})
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4 max-w-xl">
                {focus.abilities.slice(0, 4).map((ab) => (
                  <div
                    key={ab.id}
                    className="border border-border/50 bg-background/40 backdrop-blur-sm px-2.5 py-1.5 rounded-sm"
                    style={{ borderLeftColor: themeBorder[ab.theme], borderLeftWidth: 2 }}
                  >
                    <div className="font-display text-[11px] font-bold text-foreground">{ab.name}</div>
                    <div className="font-hud text-[9px] text-muted-foreground tracking-wider">
                      {ab.dice} · {ab.range}m
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              onClick={confirm}
              disabled={selected.size === 0}
              className="px-6 py-3 rounded-md border-2 border-veil bg-veil/15 hover:bg-veil/30 font-display text-sm tracking-[0.25em] text-foreground transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 shadow-[0_0_24px_hsl(285_75%_60%/0.4)]"
            >
              <Users className="w-4 h-4" />
              ENTRAR NO MUNDO
              <span className="text-gold">({selected.size}/6)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onSkip}
              className="font-hud text-[10px] tracking-[0.3em] text-muted-foreground uppercase hover:text-foreground transition-colors"
            >
              Pular
            </button>
          </div>
        </div>

        {/* Grid */}
        <div className="w-full lg:w-[560px] shrink-0 overflow-y-auto pr-1">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3">
            {heroes.map((c) => {
              const sel = selected.has(c.id);
              const isFocus = c.id === focusId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggle(c.id)}
                  onMouseEnter={() => setFocusId(c.id)}
                  className="relative aspect-[3/4] rounded-md overflow-hidden border-2 transition-transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-veil"
                  style={{
                    borderColor: sel ? themeBorder[c.theme] : isFocus ? "hsl(240 8% 30%)" : "hsl(240 8% 16%)",
                    boxShadow: sel
                      ? `0 0 20px ${themeBorder[c.theme]}, inset 0 0 24px ${themeBorder[c.theme]}44`
                      : "0 4px 14px hsl(240 30% 0% / 0.6)",
                  }}
                >
                  {c.imageUrl ? (
                    <img
                      src={c.imageUrl}
                      alt={c.name}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                      loading="lazy"
                      draggable={false}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-background to-deep" />
                  )}
                  <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/95 via-black/25 to-transparent" />
                  <div className="absolute bottom-1.5 left-1.5 right-1.5 pointer-events-none">
                    <div className="font-display text-[11px] font-black tracking-wider text-foreground truncate">
                      {c.name}
                    </div>
                    <div
                      className="font-hud text-[8px] tracking-[0.2em] uppercase"
                      style={{ color: themeBorder[c.theme] }}
                    >
                      {c.theme}
                    </div>
                  </div>
                  {sel && (
                    <div
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full grid place-items-center pointer-events-none"
                      style={{ background: themeBorder[c.theme] }}
                    >
                      <Check className="w-3.5 h-3.5 text-[hsl(240_30%_4%)]" strokeWidth={3} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CharacterSelectScreen;
