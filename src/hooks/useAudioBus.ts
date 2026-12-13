// Lightweight Web Audio bus with procedural SFX (no external assets).
// Usage: const { playSfx, startHeartbeat, stopHeartbeat } = useAudioBus();
import { useCallback, useEffect, useRef } from "react";

let _ctx: AudioContext | null = null;
function getCtx(): AudioContext {
  if (typeof window === "undefined") throw new Error("no window");
  if (!_ctx) _ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  return _ctx;
}

export type SfxName = "attack" | "crit" | "heal" | "damage" | "boss-roar" | "victory" | "defeat" | "click" | "select" | "deny" | "telegraph" | "telegraph-heavy" | "telegraph-support" | "telegraph-guard"
  | "stagger" | "limit-ready" | "limit-break" | "weakness" | "atb-ready";

function envelope(g: GainNode, ctx: AudioContext, peak: number, attack = 0.005, decay = 0.25) {
  g.gain.cancelScheduledValues(ctx.currentTime);
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(peak, ctx.currentTime + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + attack + decay);
}

function playSfxImpl(name: SfxName, volume = 0.5) {
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);

    const tone = (freq: number, type: OscillatorType, dur: number, peak = 1) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      o.connect(g); g.connect(master);
      envelope(g, ctx, peak, 0.005, dur);
      o.start(t); o.stop(t + dur + 0.05);
      return o;
    };
    const noise = (dur: number, peak = 0.4, lp = 4000) => {
      const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp;
      const g = ctx.createGain(); envelope(g, ctx, peak, 0.005, dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t);
    };

    switch (name) {
      case "attack": {
        const o = tone(420, "square", 0.18, 0.6);
        o.frequency.exponentialRampToValueAtTime(120, t + 0.18);
        noise(0.1, 0.25, 2200);
        break;
      }
      case "crit": {
        tone(880, "sawtooth", 0.25, 0.7);
        tone(440, "sawtooth", 0.3, 0.5);
        noise(0.18, 0.4, 6000);
        break;
      }
      case "damage": noise(0.22, 0.5, 1800); tone(180, "triangle", 0.2, 0.4); break;
      case "heal": {
        const o = tone(660, "sine", 0.45, 0.55);
        o.frequency.exponentialRampToValueAtTime(1320, t + 0.4);
        tone(990, "sine", 0.3, 0.3);
        break;
      }
      case "boss-roar": {
        const o = tone(80, "sawtooth", 0.9, 0.7);
        o.frequency.exponentialRampToValueAtTime(45, t + 0.9);
        noise(0.7, 0.45, 600);
        break;
      }
      case "victory": [523, 659, 784, 1046].forEach((f, i) => { const o = tone(f, "triangle", 0.4, 0.45); o.frequency.value = f; setTimeout(() => {}, i * 100); }); break;
      case "defeat": {
        const o = tone(220, "sawtooth", 1.1, 0.55);
        o.frequency.exponentialRampToValueAtTime(60, t + 1.1);
        break;
      }
      case "click": tone(900, "square", 0.04, 0.25); break;
      case "select": tone(1320, "triangle", 0.1, 0.35); break;
      case "deny": tone(180, "sawtooth", 0.18, 0.4); break;
      case "telegraph": {
        const o = tone(300, "triangle", 0.3, 0.35);
        o.frequency.exponentialRampToValueAtTime(620, t + 0.28);
        break;
      }
      case "telegraph-heavy": {
        const o = tone(140, "sawtooth", 0.55, 0.45);
        o.frequency.exponentialRampToValueAtTime(360, t + 0.5);
        noise(0.4, 0.18, 900);
        break;
      }
      case "telegraph-support": {
        const o = tone(520, "sine", 0.35, 0.3);
        o.frequency.exponentialRampToValueAtTime(780, t + 0.32);
        break;
      }
      case "telegraph-guard": {
        const o = tone(240, "square", 0.28, 0.28);
        o.frequency.exponentialRampToValueAtTime(180, t + 0.26);
        break;
      }
      case "weakness": {
        const o = tone(1100, "triangle", 0.16, 0.4);
        o.frequency.exponentialRampToValueAtTime(1700, t + 0.14);
        break;
      }
      case "stagger": {
        const o = tone(90, "sawtooth", 0.7, 0.6);
        o.frequency.exponentialRampToValueAtTime(320, t + 0.5);
        noise(0.5, 0.35, 1500);
        break;
      }
      case "limit-ready": {
        tone(880, "sine", 0.35, 0.35);
        tone(1320, "sine", 0.45, 0.25);
        break;
      }
      case "limit-break": {
        const o = tone(180, "sawtooth", 0.9, 0.6);
        o.frequency.exponentialRampToValueAtTime(1200, t + 0.7);
        noise(0.6, 0.4, 8000);
        break;
      }
      case "atb-ready": tone(1560, "sine", 0.09, 0.22); break;
    }
  } catch { /* ignore — autoplay or no audio context */ }
}

let _heartbeatId: number | null = null;
function startHeartbeatImpl(bpm = 90) {
  if (_heartbeatId !== null) return;
  const period = 60_000 / bpm;
  const beat = () => {
    try {
      const ctx = getCtx();
      const t = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = 60;
      const g = ctx.createGain(); envelope(g, ctx, 0.6, 0.005, 0.18);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.25);
      setTimeout(() => {
        const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = 50;
        const g2 = ctx.createGain(); envelope(g2, ctx, 0.5, 0.005, 0.16);
        o2.connect(g2); g2.connect(ctx.destination); o2.start(); o2.stop(ctx.currentTime + 0.22);
      }, 140);
    } catch { /* ignore */ }
  };
  beat();
  _heartbeatId = window.setInterval(beat, period);
}
function stopHeartbeatImpl() {
  if (_heartbeatId !== null) { window.clearInterval(_heartbeatId); _heartbeatId = null; }
}

export function useAudioBus() {
  const playSfx = useCallback((name: SfxName, volume?: number) => playSfxImpl(name, volume), []);
  const startHeartbeat = useCallback((bpm?: number) => startHeartbeatImpl(bpm), []);
  const stopHeartbeat = useCallback(() => stopHeartbeatImpl(), []);
  // Resume on first user gesture
  const wokeRef = useRef(false);
  useEffect(() => {
    const wake = () => { if (wokeRef.current) return; wokeRef.current = true; try { getCtx().resume(); } catch { /* */ } };
    window.addEventListener("pointerdown", wake, { once: true });
    return () => window.removeEventListener("pointerdown", wake);
  }, []);
  return { playSfx, startHeartbeat, stopHeartbeat };
}
