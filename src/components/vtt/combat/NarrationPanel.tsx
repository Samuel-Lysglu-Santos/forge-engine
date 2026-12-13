import { useState } from "react";
import { Feather, Loader2, X } from "lucide-react";
import { invokeAI } from "@/lib/ai";

export interface NarrationFighter {
  name: string; side: "hero" | "enemy"; hp: number; maxHp: number; weakness?: string | null; staggered?: boolean;
  title?: string | null; bio?: string | null;
}

interface Props {
  sceneName?: string;
  round: number;
  actorName?: string | null;
  lastAction?: string | null;
  fighters: NarrationFighter[];
  onNarrated?: (text: string) => void;
}

const NarrationPanel = ({ sceneName, round, actorName, lastAction, fighters, onNarrated }: Props) => {
  const [open, setOpen] = useState(false);
  const [actions, setActions] = useState("");
  const [loading, setLoading] = useState(false);
  const [narration, setNarration] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const narrate = async () => {
    if (!actions.trim() || loading) return;
    setLoading(true); setError(null);
    const { data, message } = await invokeAI("narrate-turn", { actions, sceneName, round, actorName, lastAction, fighters });
    setLoading(false);
    if (message || !data?.narration) {
      setError(message ?? "Não foi possível gerar a narração."); return;
    }
    setNarration(data.narration);
    onNarrated?.(data.narration);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-veil/40 bg-veil/10 text-veil-glow font-display text-[10px] tracking-[0.18em] hover:bg-veil/20 transition-colors shrink-0"
        title="Narrar o turno com IA"
      >
        <Feather className="w-3.5 h-3.5" /> <span className="hidden sm:inline">NARRAR</span>
      </button>
    );
  }

  return (
    <div className="fixed right-3 top-16 z-[60] w-[min(92vw,26rem)] rounded-lg border border-veil/40 bg-background/95 backdrop-blur p-3 shadow-2xl">
      <div className="flex items-center justify-between mb-2">
        <div className="font-hud text-[10px] tracking-[0.3em] text-veil-glow uppercase">Narração · Rodada {round}</div>
        <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
      </div>
      <textarea
        value={actions}
        onChange={(e) => setActions(e.target.value)}
        maxLength={2000}
        rows={4}
        placeholder="Descreva as ações do turno: Samuel invoca a Chama contra o Rei do Medo, Kaelen protege Yasmim..."
        className="w-full rounded-md border border-border bg-background/70 p-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-veil"
      />
      <button
        onClick={narrate}
        disabled={loading || !actions.trim()}
        className="mt-2 w-full flex items-center justify-center gap-2 rounded-md border border-gold/50 bg-gold/15 py-2 font-display text-xs tracking-[0.2em] text-gold hover:bg-gold/25 disabled:opacity-50"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Feather className="w-4 h-4" />}
        {loading ? "NARRANDO..." : "GERAR NARRAÇÃO"}
      </button>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      {narration && (
        <div className="mt-3 max-h-64 overflow-y-auto whitespace-pre-line rounded-md border border-border/60 bg-background/60 p-3 text-sm leading-relaxed text-foreground font-body">
          {narration}
        </div>
      )}
    </div>
  );
};

export default NarrationPanel;
