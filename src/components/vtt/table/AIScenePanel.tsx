import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";
import { invokeAI } from "@/lib/ai";
import type { GeneratedSceneConfig } from "./types";

interface AIScenePanelProps {
  sceneName: string;
  onApply: (config: GeneratedSceneConfig) => void;
  onLog: (text: string, type?: "info" | "success" | "error" | "skill") => void;
}

const AIScenePanel = ({ sceneName, onApply, onLog }: AIScenePanelProps) => {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastConfig, setLastConfig] = useState<GeneratedSceneConfig | null>(null);

  const generate = async () => {
    const text = description.trim();
    if (!text || loading) return;
    setLoading(true);
    setLastConfig(null);
    onLog("IA preparando configuração jogável da mesa...", "skill");
    const { data, message } = await invokeAI("generate-vtt-scene", { description: text, sceneName });
    setLoading(false);
    if (message) {
      onLog(`IA: ${message}`, "error");
      return;
    }
    const config = (data?.config ?? data) as GeneratedSceneConfig | null;
    if (!config?.tokens?.length || !config?.walls) {
      onLog("IA retornou uma cena incompleta.", "error");
      return;
    }
    setLastConfig(config);
    onApply(config);
  };

  return (
    <div className="space-y-2 rounded-lg border border-veil/30 bg-veil/5 p-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[10px] uppercase tracking-[0.18em] text-veil-glow">Cena por IA</span>
        {loading && <Sparkles className="h-3.5 w-3.5 animate-spin text-veil-glow" />}
      </div>
      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Descreva a cena: objetivo, clima, personagens, ameaça, barreiras e ritmo cinematográfico."
        className="h-24 w-full resize-none rounded-md border border-border bg-background/60 px-2 py-2 font-body text-[10px] leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-veil/50 focus:outline-none focus:ring-1 focus:ring-veil/40"
      />
      <button
        onClick={generate}
        disabled={loading || !description.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-veil/30 bg-veil/15 px-3 py-2 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-veil-glow transition-colors hover:bg-veil/25 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Wand2 className="h-3.5 w-3.5" /> Gerar e aplicar cena
      </button>
      {lastConfig && (
        <div className="rounded-md border border-border/50 bg-background/45 px-2 py-1.5 font-hud text-[9px] leading-relaxed text-muted-foreground">
          <span className="text-foreground">{lastConfig.title}</span> · {lastConfig.mood}
        </div>
      )}
    </div>
  );
};

export default AIScenePanel;
