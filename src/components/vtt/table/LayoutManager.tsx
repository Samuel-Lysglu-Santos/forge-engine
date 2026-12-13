import { Save, Trash2, Upload } from "lucide-react";
import type { SavedTableLayout, TableSnapshot } from "./types";

interface LayoutManagerProps {
  layouts: SavedTableLayout[];
  currentSceneName: string;
  snapshot: TableSnapshot;
  onSave: (name: string) => void;
  onLoad: (layout: SavedTableLayout) => void;
  onDelete: (id: string) => void;
}

const LayoutManager = ({ layouts, currentSceneName, onSave, onLoad, onDelete }: LayoutManagerProps) => {
  const save = () => {
    const fallback = `${currentSceneName} · ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    const name = window.prompt("Nome do layout", fallback)?.trim();
    if (!name) return;
    onSave(name);
  };

  return (
    <div className="space-y-2 rounded-lg border border-border/60 bg-card/35 p-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Layouts</span>
        <button
          onClick={save}
          className="flex items-center gap-1 rounded-md border border-gold/30 bg-gold/10 px-2 py-1 font-display text-[9px] font-bold uppercase tracking-[0.14em] text-gold transition-colors hover:bg-gold/20"
        >
          <Save className="h-3 w-3" /> Salvar
        </button>
      </div>

      {layouts.length === 0 ? (
        <div className="rounded border border-border/40 bg-background/35 px-2 py-2 font-hud text-[9px] leading-relaxed text-muted-foreground">
          Nenhum layout salvo para esta mesa.
        </div>
      ) : (
        <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
          {layouts.map((layout) => (
            <div key={layout.id} className="flex items-center gap-1 rounded-md border border-border/40 bg-background/40 p-1.5">
              <button onClick={() => onLoad(layout)} className="min-w-0 flex-1 text-left">
                <div className="truncate font-display text-[10px] font-bold text-foreground">{layout.name}</div>
                <div className="truncate font-hud text-[8px] text-muted-foreground">
                  {new Date(layout.updatedAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  {` · ${layout.snapshot.tokens.length} peças · ${layout.snapshot.walls.length} barreiras`}
                </div>
              </button>
              <button onClick={() => onLoad(layout)} className="rounded p-1 text-life transition-colors hover:bg-life/10" title="Carregar layout">
                <Upload className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onDelete(layout.id)} className="rounded p-1 text-destructive transition-colors hover:bg-destructive/10" title="Excluir layout">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LayoutManager;
