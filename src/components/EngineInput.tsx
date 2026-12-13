import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Sparkles } from "lucide-react";

const EngineInput = () => {
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [output, setOutput] = useState<string | null>(null);

  const handleActivate = () => {
    if (!input.trim()) return;
    setIsProcessing(true);
    setOutput(null);

    // Simulate engine processing
    setTimeout(() => {
      setIsProcessing(false);
      setOutput(
        `🎬 LYSGLU ENGINE v3 — PROCESSANDO\n\n` +
        `📖 LORE: Verificando coerência com o Véu...\n` +
        `🌍 WORLD: Gerando ambiente noturno...\n` +
        `🔮 POWER: Chama Primordial ativada...\n` +
        `🧍 CHARACTER: Leoni — estilo tactical mystic...\n` +
        `📖 STORY: Estrutura dramática montada...\n` +
        `🎨 VISUAL: Dark fantasy anime — cinematic lighting...\n` +
        `🎞️ ANIMATION: Gennga + Douga definidos...\n` +
        `⚡ VFX: Partículas de chama configuradas...\n` +
        `🎵 SOUND: Ambiente noturno + chama crescente...\n` +
        `🎬 EDIT: 4 planos sequenciados...\n\n` +
        `✅ Pipeline completo. Episódio pronto para renderização.`
      );
    }, 3000);
  };

  return (
    <div className="space-y-4">
      {/* Input area */}
      <div className="relative">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Descreva sua cena... Ex: Leoni treina sozinho à noite e sente a presença espiritual de seus pais."
          className="w-full h-28 bg-muted border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-flame/50 focus:border-flame/30 font-body"
        />
        <button
          onClick={handleActivate}
          disabled={isProcessing || !input.trim()}
          className="absolute bottom-3 right-3 flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground font-display text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              Processando...
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5" />
              Ativar Engine
            </>
          )}
        </button>
      </div>

      {/* Processing animation */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-muted border border-flame/20"
          >
            <div className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.4, 1], opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                  className="w-2 h-2 rounded-full bg-flame"
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground font-display">
              Pipeline ativo — 12 motores processando...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Output */}
      <AnimatePresence>
        {output && (
          <motion.pre
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-deep border border-border rounded-lg p-4 text-xs text-foreground font-body whitespace-pre-wrap leading-relaxed overflow-auto max-h-80"
          >
            {output}
          </motion.pre>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EngineInput;
