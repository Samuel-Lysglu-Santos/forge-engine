import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export interface Cutscene {
  id: string;
  imageUrl?: string;
  title: string;
  narration: string;
}

interface CutsceneOverlayProps {
  cutscene: Cutscene | null;
  onClose: () => void;
}

const CutsceneOverlay = ({ cutscene, onClose }: CutsceneOverlayProps) => {
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (!cutscene) {
      setTyped("");
      return;
    }
    setTyped("");
    let i = 0;
    const text = cutscene.narration;
    const interval = setInterval(() => {
      i++;
      setTyped(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 25);
    return () => clearInterval(interval);
  }, [cutscene]);

  return (
    <AnimatePresence>
      {cutscene && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-8"
        >
          <motion.div
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="relative w-full max-w-5xl aspect-video rounded-lg overflow-hidden shadow-2xl"
            style={{ boxShadow: "0 0 80px hsl(var(--veil) / 0.4)" }}
          >
            {cutscene.imageUrl ? (
              <img src={cutscene.imageUrl} alt={cutscene.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-veil/30 via-deep to-flame/20" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8">
              <h2 className="font-display text-3xl font-bold text-gold mb-3 text-glow-gold">
                {cutscene.title}
              </h2>
              <p className="text-foreground/90 text-base leading-relaxed font-body min-h-[3em]">
                {typed}
                <span className="inline-block w-2 h-4 bg-gold/60 animate-pulse ml-1" />
              </p>
            </div>
          </motion.div>
          <button
            onClick={onClose}
            className="mt-6 px-6 py-2.5 rounded-md bg-gold/15 text-gold border border-gold/40 font-display font-bold text-sm hover:bg-gold/25 transition-colors"
          >
            Continuar →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CutsceneOverlay;
