import { useState } from "react";
import { Music, Play, Pause, Volume2 } from "lucide-react";

interface Track {
  id: string;
  name: string;
  emoji: string;
  theme: "flame" | "life" | "veil" | "gold";
}

const TRACKS: Track[] = [
  { id: "ambient-rain", name: "Chuva Sombria", emoji: "🌧️", theme: "veil" },
  { id: "ambient-temple", name: "Templo Antigo", emoji: "🕯️", theme: "gold" },
  { id: "combat", name: "Combate Heroico", emoji: "⚔️", theme: "flame" },
  { id: "horror", name: "Terror Cósmico", emoji: "👁️", theme: "veil" },
  { id: "sanctuary", name: "Santuário da Vida", emoji: "🌿", theme: "life" },
];

const SoundboardPanel = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [volume, setVolume] = useState(60);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-display flex items-center gap-1">
          <Music className="w-3 h-3" /> Trilha Sonora
        </span>
      </div>
      <div className="space-y-1">
        {TRACKS.map((t) => {
          const isPlaying = playingId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setPlayingId(isPlaying ? null : t.id)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded border text-[10px] font-display transition-colors ${
                isPlaying
                  ? `bg-${t.theme}/15 text-${t.theme}-glow border-${t.theme}/40`
                  : "bg-card border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <span className="text-sm">{t.emoji}</span>
              <span className="flex-1 text-left truncate">{t.name}</span>
              {isPlaying ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5 px-1">
        <Volume2 className="w-3 h-3 text-muted-foreground" />
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="flex-1 h-1 accent-gold"
        />
        <span className="text-[9px] text-muted-foreground w-6 text-right">{volume}</span>
      </div>
    </div>
  );
};

export default SoundboardPanel;
