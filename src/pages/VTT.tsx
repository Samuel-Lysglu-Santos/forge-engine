import { useState } from "react";
import SplashScreen from "@/components/vtt/SplashScreen";
import CharacterSelectScreen from "@/components/vtt/CharacterSelectScreen";
import VTTLayout from "@/components/vtt/VTTLayout";
import { vttCharacters, type VTTCharacter } from "@/data/vtt-characters";
import { clearLysgluPersistence } from "@/hooks/usePersistedState";

const VTT = () => {
  const [stage, setStage] = useState<"splash" | "select" | "play">("splash");
  const [squad, setSquad] = useState<VTTCharacter[] | null>(null);
  // Remonta a sessão do zero após um reinício (garante seleção livre outra vez).
  const [sessionKey, setSessionKey] = useState(0);

  const restart = () => {
    clearLysgluPersistence();
    setSquad(null);
    setSessionKey((k) => k + 1);
    setStage("select");
  };

  if (stage === "splash") return <SplashScreen onEnter={() => setStage("select")} />;
  if (stage === "select")
    return (
      <CharacterSelectScreen
        key={sessionKey}
        onConfirm={(picked) => { setSquad(picked); setStage("play"); }}
        onSkip={() => { setSquad(null); setStage("play"); }}
      />
    );
  // squad === null → keep persisted tokens; squad provided → seed with selected heroes + boss
  const initial = squad ? [...squad, ...vttCharacters.filter((c) => c.side === "enemy")] : undefined;
  return <VTTLayout key={sessionKey} seedTokens={initial} onRestart={restart} />;
};

export default VTT;
