import { useRef } from "react";
import { Upload } from "lucide-react";
import type { VTTCharacter, VTTAbility } from "@/data/vtt-characters";

interface ImportPanelProps {
  onImport: (character: VTTCharacter) => void;
}

const ImportPanel = ({ onImport }: ImportPanelProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);

        const char: VTTCharacter = {
          id: data.id || `token_${Date.now()}`,
          name: data.name || "Desconhecido",
          title: data.title || data.class || "Importado",
          hp: data.hp ?? 20,
          maxHp: data.maxHp ?? data.hp ?? 20,
          attributes: data.attributes || [
            { name: "Força", value: 10, mod: 0 },
            { name: "Destreza", value: 10, mod: 0 },
            { name: "Constituição", value: 10, mod: 0 },
            { name: "Inteligência", value: 10, mod: 0 },
            { name: "Sabedoria", value: 10, mod: 0 },
            { name: "Carisma", value: 10, mod: 0 },
          ],
          // eslint-disable-next-line @typescript-eslint/no-explicit-any -- JSON externo sem esquema fixo
          abilities: (data.abilities || data.skills || []).map((s: Record<string, any>): VTTAbility => ({
            id: s.id || `skill_${Date.now()}_${Math.random()}`,
            name: s.name || "Sem Nome",
            description: s.description || s.desc || "",
            range: s.range ?? 1,
            dice: s.dice || s.damage || s.healing || "—",
            cost: s.cost || "—",
            theme: s.theme || "flame",
          })),
          theme: data.theme || "flame",
          color: data.color || "#4fa3ff",
          gridX: data.gridX ?? data.x ? Math.floor((data.x || 150) / 50) : 2,
          gridY: data.gridY ?? data.y ? Math.floor((data.y || 150) / 50) : 2,
          imageUrl: data.image || data.imageUrl,
        };

        onImport(char);
      } catch {
        // Error handled silently — toast from parent
      }
    };
    reader.readAsText(file);
    // Reset for re-import
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFile}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-[11px] font-display font-bold bg-life/10 text-life border border-life/20 hover:bg-life/20 transition-colors"
      >
        <Upload className="w-3.5 h-3.5" /> Importar Ficha (.json)
      </button>
    </div>
  );
};

export default ImportPanel;
