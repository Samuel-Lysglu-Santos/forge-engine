import { describe, it, expect } from "vitest";
import { hitsWeakness } from "@/data/elements";
import { rollDice, STAGGER, ATB, defaultTargetType, isHealing } from "../rules";
import type { VTTAbility, VTTCharacter } from "@/data/vtt-characters";

const ab = (p: Partial<VTTAbility>) => ({ id: "a", name: "a", description: "", range: 1, dice: "1d6", cost: "", theme: "flame", ...p }) as VTTAbility;

describe("combat rules", () => {
  it("Chama hits a Vida weakness", () => expect(hitsWeakness("fogo", "vida")).toBe(true));
  it("Luz breaks the Véu", () => expect(hitsWeakness("luz", "veu")).toBe(true));
  it("Chama does not hit a Terra weakness", () => expect(hitsWeakness("fogo", "terra")).toBe(false));
  it("weakness hits fill stagger more than normal hits", () => expect(STAGGER.onWeakness).toBeGreaterThan(STAGGER.onNormal));
  it("staggered targets take 1.7x damage", () => expect(STAGGER.bonus).toBe(1.7));
  it("tactical pause slows time to 10%", () => expect(ATB.slowFactor).toBe(0.1));
  it("Destreza speeds up the ATB bar", () => {
    const c = (mod: number) => ({ attributes: [{ name: "Destreza", value: 10, mod }] }) as unknown as VTTCharacter;
    expect(ATB.ratePerSec(c(3))).toBe(36);
    expect(ATB.ratePerSec(c(0))).toBe(24);
  });
  it("2d6+3 rolls between 5 and 18 (with crit)", () => {
    for (let i = 0; i < 200; i++) {
      const { total } = rollDice("2d6+3");
      expect(total).toBeGreaterThanOrEqual(5);
      expect(total).toBeLessThanOrEqual(22);
    }
  });
  it("Vida abilities target allies and heal", () => {
    expect(defaultTargetType(ab({ theme: "life" }))).toBe("ally-single");
    expect(isHealing(ab({ theme: "life" }))).toBe(true);
  });
  it("Chama abilities target a single enemy", () => expect(defaultTargetType(ab({}))).toBe("enemy-single"));
});
