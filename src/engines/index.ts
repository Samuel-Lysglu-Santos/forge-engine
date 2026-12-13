/**
 * Lysglu Engines — TS modules exposing the documented engines as runtime APIs.
 * Stubs are intentionally pure & dependency-free so the VTT can consume them safely.
 */

export type LysgluTheme = "flame" | "life" | "veil" | "gold";

// ─── Style DNA ────────────────────────────────────────────────────────────
export interface StyleDNA {
  palette: string;
  lighting: string;
  mood: string;
  positivePrompt: string;
  negativePrompt: string;
}

const NEGATIVE = "low quality, blurry, deformed, extra fingers, watermark, text, nsfw";

export function getStyleDNA(theme: LysgluTheme): StyleDNA {
  const base = "masterpiece, ultra-detailed, UE5 cinematic lighting, dark fantasy anime, cosmic horror";
  switch (theme) {
    case "flame":
      return { palette: "crimson + gold", lighting: "ember backlight", mood: "purifying wrath",
        positivePrompt: `${base}, crimson and gold palette, ember sparks, divine fire`, negativePrompt: NEGATIVE };
    case "life":
      return { palette: "verdant green + gold", lighting: "soft sunbeams", mood: "ancestral renewal",
        positivePrompt: `${base}, verdant green and gold palette, sacred grove`, negativePrompt: NEGATIVE };
    case "veil":
      return { palette: "deep violet + abyssal black", lighting: "rift glow", mood: "eldritch dread",
        positivePrompt: `${base}, violet and black palette, eldritch fog, abyssal rift`, negativePrompt: NEGATIVE };
    case "gold":
      return { palette: "warm gold + ivory", lighting: "throne radiance", mood: "sovereign grace",
        positivePrompt: `${base}, golden ivory palette, regal radiance`, negativePrompt: NEGATIVE };
  }
}

// ─── Cinematography ───────────────────────────────────────────────────────
export type CameraPreset = "establishing" | "close-up" | "dutch" | "low-angle" | "god-view";
export const cinematography: Record<CameraPreset, { fov: number; description: string }> = {
  establishing: { fov: 35, description: "Wide reveal of the dimension" },
  "close-up":   { fov: 85, description: "Emotional facial focus, shallow DoF" },
  dutch:        { fov: 50, description: "Tilted frame for unease" },
  "low-angle":  { fov: 28, description: "Heroic upward shot" },
  "god-view":   { fov: 22, description: "Top-down divine perspective" },
};

// ─── Emotion Engine ───────────────────────────────────────────────────────
export interface EmotionState {
  fear: number;       // 0-100
  grace: number;      // 0-100
  corruption: number; // 0-100
}

export function emptyEmotion(): EmotionState {
  return { fear: 0, grace: 0, corruption: 0 };
}

export type EmotionTier = "neutral" | "fearful" | "graceful" | "corrupted";

export function classifyEmotion(state: EmotionState): EmotionTier {
  if (state.corruption > 70) return "corrupted";
  if (state.fear > 70) return "fearful";
  if (state.grace > 70) return "graceful";
  return "neutral";
}

export function emotionRingColor(tier: EmotionTier): string {
  switch (tier) {
    case "fearful":   return "hsla(0, 80%, 55%, 0.9)";
    case "graceful":  return "hsla(45, 90%, 60%, 0.9)";
    case "corrupted": return "hsla(280, 70%, 55%, 0.9)";
    default:          return "hsla(0, 0%, 100%, 0.35)";
  }
}

// ─── Dialogue Agent (stub) ────────────────────────────────────────────────
export interface DialogueContext {
  speaker: string;
  persona: string;
  history: string[];
}

export function buildDialoguePrompt(ctx: DialogueContext, userLine: string): string {
  return [
    `Persona: ${ctx.persona}`,
    `Histórico recente:\n${ctx.history.slice(-5).join("\n")}`,
    `Fala do jogador: ${userLine}`,
    `Responda como ${ctx.speaker}, no tom da Lore Lysglu.`,
  ].join("\n\n");
}

export const engines = { getStyleDNA, cinematography, emptyEmotion, classifyEmotion, emotionRingColor, buildDialoguePrompt };
export * from "./aura-commands";
export * from "./aura-orchestrator";
