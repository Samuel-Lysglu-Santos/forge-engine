import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FileText, Users, MapPin, Plus, Clock } from "lucide-react";
import {
  initialClues, initialNPCs, initialLocations,
  type Clue, type NPC, type Location, type ClueType,
} from "@/data/campaign-clues";

interface CampaignHubProps {
  isOpen: boolean;
  onClose: () => void;
  onClueAdded?: (clue: Clue) => void;
}

type Tab = "evidence" | "npcs" | "locations";

const CampaignHub = ({ isOpen, onClose, onClueAdded }: CampaignHubProps) => {
  const [tab, setTab] = useState<Tab>("evidence");
  const [clues, setClues] = useState<Clue[]>(initialClues);
  const [npcs] = useState<NPC[]>(initialNPCs);
  const [locations] = useState<Location[]>(initialLocations);
  const [selectedClue, setSelectedClue] = useState<Clue | null>(null);
  const [tension, setTension] = useState(4); // 0-12
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", type: "core" as ClueType });

  const coreCount = clues.filter((c) => c.type === "core").length;
  const meetsRule = coreCount >= 3;

  const handleAddClue = () => {
    if (!form.title.trim()) return;
    const newClue: Clue = {
      id: `clue-${Date.now()}`,
      title: form.title,
      description: form.description,
      type: form.type,
      discoveredAt: "Sessão atual",
    };
    setClues((prev) => [newClue, ...prev]);
    onClueAdded?.(newClue);
    setForm({ title: "", description: "", type: "core" });
    setShowForm(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: "spring", duration: 0.4 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl h-[80vh] bg-deep border border-veil/30 rounded-lg shadow-2xl overflow-hidden grid grid-cols-[220px_1fr]"
            style={{ boxShadow: "0 0 60px hsl(var(--veil) / 0.3), inset 0 0 30px hsl(var(--gold) / 0.05)" }}
          >
            {/* Sidebar */}
            <div className="border-r border-border p-4 flex flex-col gap-2 bg-card/30">
              <h2 className="font-display text-sm font-bold text-gold mb-2 text-glow-gold">Dossiê do Véu</h2>
              {[
                { id: "evidence" as Tab, icon: FileText, label: "Evidências", count: clues.length },
                { id: "npcs" as Tab, icon: Users, label: "NPCs & Âncoras", count: npcs.length },
                { id: "locations" as Tab, icon: MapPin, label: "Locais & Lore", count: locations.length },
              ].map(({ id, icon: Icon, label, count }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded text-[11px] font-display font-semibold transition-colors text-left ${
                    tab === id
                      ? "bg-veil/15 text-veil-glow border-l-2 border-veil"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </span>
                  <span className="text-[9px] opacity-70">{count}</span>
                </button>
              ))}

              {/* Tension Clock */}
              <div className="mt-auto pt-4 border-t border-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-display flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Tensão
                  </span>
                  <span className="text-[10px] font-display font-bold text-veil-glow">{tension}/12</span>
                </div>
                <div className="h-2 bg-card rounded-full overflow-hidden border border-border">
                  <motion.div
                    className="h-full bg-gradient-to-r from-life via-gold to-veil-glow"
                    animate={{ width: `${(tension / 12) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setTension((t) => Math.max(0, t - 1))}
                    className="flex-1 px-2 py-1 rounded text-[10px] font-display bg-life/10 text-life border border-life/30 hover:bg-life/20"
                  >
                    −
                  </button>
                  <button
                    onClick={() => setTension((t) => Math.min(12, t + 1))}
                    className="flex-1 px-2 py-1 rounded text-[10px] font-display bg-veil/10 text-veil-glow border border-veil/30 hover:bg-veil/20"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="overflow-y-auto p-6 relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded hover:bg-muted text-muted-foreground"
              >
                <X className="w-4 h-4" />
              </button>

              {tab === "evidence" && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-display text-lg font-light text-foreground">Evidências Coletadas</h3>
                      <p className={`text-[10px] mt-1 font-display ${meetsRule ? "text-life" : "text-flame"}`}>
                        Regra das Três Pistas: {coreCount}/3 pistas core {meetsRule ? "✓" : "(insuficiente)"}
                      </p>
                    </div>
                    <button
                      onClick={() => setShowForm((s) => !s)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded bg-gold/15 text-gold border border-gold/30 text-[10px] font-display font-bold hover:bg-gold/25"
                    >
                      <Plus className="w-3 h-3" /> Nova pista
                    </button>
                  </div>

                  <AnimatePresence>
                    {showForm && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 p-3 rounded border border-border bg-card/50 space-y-2 overflow-hidden"
                      >
                        <input
                          value={form.title}
                          onChange={(e) => setForm({ ...form, title: e.target.value })}
                          placeholder="Título da pista"
                          className="w-full px-2 py-1.5 rounded bg-deep border border-border text-xs text-foreground"
                        />
                        <textarea
                          value={form.description}
                          onChange={(e) => setForm({ ...form, description: e.target.value })}
                          placeholder="Descrição..."
                          rows={2}
                          className="w-full px-2 py-1.5 rounded bg-deep border border-border text-xs text-foreground resize-none"
                        />
                        <div className="flex gap-2">
                          {(["core", "elite"] as ClueType[]).map((t) => (
                            <button
                              key={t}
                              onClick={() => setForm({ ...form, type: t })}
                              className={`px-2 py-1 rounded text-[10px] font-display font-bold border ${
                                form.type === t
                                  ? t === "core"
                                    ? "bg-life/20 text-life border-life/50"
                                    : "bg-veil/20 text-veil-glow border-veil/50"
                                  : "bg-card text-muted-foreground border-border"
                              }`}
                            >
                              {t.toUpperCase()}
                            </button>
                          ))}
                          <button
                            onClick={handleAddClue}
                            className="ml-auto px-3 py-1 rounded text-[10px] font-display font-bold bg-flame/20 text-flame border border-flame/40 hover:bg-flame/30"
                          >
                            Adicionar
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3">
                    {clues.map((c) => (
                      <motion.button
                        key={c.id}
                        layout
                        onClick={() => setSelectedClue(c)}
                        className="text-left p-3 rounded border border-border bg-card/50 hover:border-gold/40 transition-colors group"
                      >
                        <div className="aspect-video rounded bg-gradient-to-br from-deep via-card to-veil/20 mb-2 flex items-center justify-center text-3xl opacity-60 group-hover:opacity-100 transition-opacity">
                          {c.imageUrl ? (
                            <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover rounded" />
                          ) : (
                            "📜"
                          )}
                        </div>
                        <span
                          className={`inline-block text-[8px] font-display font-bold px-1.5 py-0.5 rounded mb-1 ${
                            c.type === "core" ? "bg-life/20 text-life" : "bg-veil/20 text-veil-glow"
                          }`}
                        >
                          {c.type.toUpperCase()}
                        </span>
                        <h4 className="font-display text-xs font-bold text-foreground mb-1">{c.title}</h4>
                        <p className="text-[10px] text-muted-foreground line-clamp-2">{c.description}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {tab === "npcs" && (
                <div>
                  <h3 className="font-display text-lg font-light text-foreground mb-4">NPCs & Âncoras Encontradas</h3>
                  <div className="space-y-2">
                    {npcs.map((n) => (
                      <div key={n.id} className={`p-3 rounded border bg-card/50 border-${n.theme}/30`}>
                        <div className="flex items-center justify-between mb-1">
                          <h4 className={`font-display text-sm font-bold text-${n.theme}-glow`}>{n.name}</h4>
                          <span className="text-[9px] uppercase font-display text-muted-foreground">{n.status}</span>
                        </div>
                        <p className="text-[10px] text-gold/80 italic mb-1">{n.title}</p>
                        <p className="text-[11px] text-muted-foreground">{n.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "locations" && (
                <div>
                  <h3 className="font-display text-lg font-light text-foreground mb-4">Locais & Lore</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {locations.map((l) => (
                      <div key={l.id} className="p-3 rounded border border-border bg-card/50">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-display text-xs font-bold text-foreground">{l.name}</h4>
                          {l.visited && (
                            <span className="text-[8px] font-display text-life bg-life/15 px-1.5 py-0.5 rounded">
                              VISITADO
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground">{l.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Clue detail modal */}
            <AnimatePresence>
              {selectedClue && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 z-10 bg-black/90 flex items-center justify-center p-8"
                  onClick={() => setSelectedClue(null)}
                >
                  <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    onClick={(e) => e.stopPropagation()}
                    className="max-w-2xl w-full bg-card border border-gold/40 rounded-lg p-6"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <span
                          className={`inline-block text-[9px] font-display font-bold px-2 py-0.5 rounded mb-2 ${
                            selectedClue.type === "core" ? "bg-life/20 text-life" : "bg-veil/20 text-veil-glow"
                          }`}
                        >
                          {selectedClue.type.toUpperCase()}
                        </span>
                        <h3 className="font-display text-2xl font-bold text-gold text-glow-gold">
                          {selectedClue.title}
                        </h3>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Descoberta em: {selectedClue.discoveredAt}
                        </p>
                      </div>
                      <button onClick={() => setSelectedClue(null)} className="p-1 hover:bg-muted rounded">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{selectedClue.description}</p>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CampaignHub;
