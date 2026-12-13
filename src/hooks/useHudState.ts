// Global HUD emotion state (Fear / Corruption / Empathy 0-100), persisted, broadcasts via body classes.
import { useEffect, useCallback } from "react";
import { usePersistedState } from "./usePersistedState";

export interface HudState {
  fear: number;
  corruption: number;
  empathy: number;
  weaponSlot: 0 | 1 | 2;
  styleScore: number; // 0-100, decays over time
}

const INITIAL: HudState = { fear: 20, corruption: 10, empathy: 60, weaponSlot: 0, styleScore: 0 };

export function useHudState() {
  const [state, setState] = usePersistedState<HudState>("hud-state", INITIAL);

  useEffect(() => {
    const b = document.body;
    b.classList.toggle("hud-fear", state.fear > 65);
    b.classList.toggle("hud-fear-extreme", state.fear > 85);
    b.classList.toggle("hud-corruption", state.corruption > 60);
    b.classList.toggle("hud-empathy", state.empathy > 70);
    return () => { b.classList.remove("hud-fear", "hud-fear-extreme", "hud-corruption", "hud-empathy"); };
  }, [state.fear, state.corruption, state.empathy]);

  // Style score decay
  useEffect(() => {
    const id = window.setInterval(() => {
      setState((s) => ({ ...s, styleScore: Math.max(0, s.styleScore - 1.2) }));
    }, 800);
    return () => window.clearInterval(id);
  }, [setState]);

  const adjust = useCallback((patch: Partial<HudState>) => setState((s) => {
    const merged = { ...s, ...patch };
    if ("fear" in patch) merged.fear = Math.max(0, Math.min(100, merged.fear));
    if ("corruption" in patch) merged.corruption = Math.max(0, Math.min(100, merged.corruption));
    if ("empathy" in patch) merged.empathy = Math.max(0, Math.min(100, merged.empathy));
    if ("styleScore" in patch) merged.styleScore = Math.max(0, Math.min(100, merged.styleScore));
    return merged;
  }), [setState]);

  const bumpStyle = useCallback((amount: number) => adjust({ styleScore: state.styleScore + amount }), [adjust, state.styleScore]);
  const setWeapon = useCallback((slot: 0 | 1 | 2) => adjust({ weaponSlot: slot }), [adjust]);

  return { state, adjust, bumpStyle, setWeapon, setState };
}

export function styleRank(score: number): { rank: string; label: string; color: string } {
  if (score >= 95) return { rank: "SSS", label: "PSYCHOTIC", color: "hsl(285 90% 65%)" };
  if (score >= 80) return { rank: "SS", label: "MERCILESS", color: "hsl(0 90% 60%)" };
  if (score >= 65) return { rank: "S", label: "UNBROKEN", color: "hsl(45 95% 60%)" };
  if (score >= 50) return { rank: "A", label: "ALIVE", color: "hsl(45 80% 55%)" };
  if (score >= 35) return { rank: "B", label: "BURNING", color: "hsl(15 80% 55%)" };
  if (score >= 20) return { rank: "C", label: "CRACKED", color: "hsl(285 50% 50%)" };
  return { rank: "D", label: "DREAD", color: "hsl(240 6% 55%)" };
}
