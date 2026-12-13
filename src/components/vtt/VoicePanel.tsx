import { useState } from "react";
import { Mic, MicOff, Phone, PhoneOff } from "lucide-react";

const VoicePanel = () => {
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(true);

  return (
    <div className="bg-surface border border-border rounded-md p-2.5 space-y-2">
      <button
        onClick={() => setConnected((c) => !c)}
        className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-[11px] font-display font-bold transition-colors ${
          connected
            ? "bg-crimson/20 text-crimson border border-crimson/30 hover:bg-crimson/30"
            : "bg-muted text-muted-foreground border border-border hover:bg-muted/80"
        }`}
      >
        {connected ? <PhoneOff className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
        {connected ? "Desconectar Áudio" : "Conectar ao Áudio"}
      </button>

      {connected && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${muted ? "bg-crimson" : "bg-life shadow-[0_0_6px] shadow-life"}`} />
              <span className="text-[10px] text-foreground">Você (Jogador)</span>
            </div>
            <button
              onClick={() => setMuted((m) => !m)}
              className={`p-1.5 rounded text-[9px] font-bold transition-colors ${
                muted
                  ? "bg-crimson/20 text-crimson"
                  : "bg-life/20 text-life"
              }`}
            >
              {muted ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
            </button>
          </div>
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-life shadow-[0_0_6px] shadow-life" />
              <span className="text-[10px] text-foreground">Mestre da Mesa</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoicePanel;
