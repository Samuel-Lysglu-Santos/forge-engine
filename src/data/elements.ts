// ============================================================================
// ELEMENTOS — usados para fraquezas, Stagger e telégrafos.
// ============================================================================
export type ElementId =
  | "fogo" | "gelo" | "raio" | "terra" | "agua" | "vento" | "luz" | "veu" | "vida";

export interface ElementInfo {
  id: ElementId;
  name: string;
  sigil: string;      // glifo curto exibido no HUD
  color: string;      // hsl()
  /** Elementos que este elemento fura (dano elemental forte). */
  counters: ElementId[];
}

export const elements: Record<ElementId, ElementInfo> = {
  fogo:  { id: "fogo",  name: "Chama",   sigil: "▲", color: "hsl(15 88% 58%)",  counters: ["gelo", "vento", "vida"] },
  gelo:  { id: "gelo",  name: "Gelo",    sigil: "❊", color: "hsl(195 80% 62%)", counters: ["agua", "terra"] },
  raio:  { id: "raio",  name: "Raio",    sigil: "⚡", color: "hsl(52 95% 62%)",  counters: ["agua", "vento"] },
  terra: { id: "terra", name: "Terra",   sigil: "◆", color: "hsl(30 45% 48%)",  counters: ["raio", "fogo"] },
  agua:  { id: "agua",  name: "Água",    sigil: "≈", color: "hsl(210 75% 58%)", counters: ["fogo", "terra"] },
  vento: { id: "vento", name: "Vento",   sigil: "≋", color: "hsl(160 55% 60%)", counters: ["terra", "veu"] },
  luz:   { id: "luz",   name: "Luz",     sigil: "✦", color: "hsl(45 92% 62%)",  counters: ["veu"] },
  veu:   { id: "veu",   name: "Véu",     sigil: "☾", color: "hsl(285 70% 62%)", counters: ["luz", "vida"] },
  vida:  { id: "vida",  name: "Vida",    sigil: "❧", color: "hsl(80 60% 55%)",  counters: ["veu"] },
};

const themeToElement: Record<string, ElementId> = {
  flame: "fogo", life: "vida", veil: "veu", gold: "luz",
};

export function elementFromTheme(theme: string): ElementId {
  return themeToElement[theme] ?? "luz";
}

export function elementInfo(id: ElementId | undefined): ElementInfo {
  return elements[id ?? "luz"];
}

/** Fraqueza atingida? (elemento do golpe fura a resistência do alvo) */
export function hitsWeakness(attack: ElementId | undefined, weakness: ElementId | undefined): boolean {
  if (!attack || !weakness) return false;
  return attack === weakness || elements[attack].counters.includes(weakness);
}

/** Biomas do mapa — cada cena tem seu elemento dominante. */
export const biomeElement: Record<string, ElementId> = {
  biblioteca: "veu",
  trono: "luz",
  deserto: "terra",
  templo: "agua",
  veu: "veu",
  jason: "fogo",
  graca: "vida",
};
