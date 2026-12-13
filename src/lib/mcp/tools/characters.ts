import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import type { VTTCharacter } from "../../../data/vtt-characters";
import roster from "../roster.json";

// Image-free snapshot of src/data/vtt-characters.ts (MCP bundles cannot import frontend images).
const vttCharacters = roster as unknown as VTTCharacter[];

const summary = (c: VTTCharacter) => ({
  id: c.id,
  name: c.name,
  title: c.title,
  side: c.side ?? (c.id === "rei-medo" ? "enemy" : "hero"),
  theme: c.theme,
  maxHp: c.maxHp,
  element: c.element ?? null,
  weakness: c.weakness ?? null,
});

const detail = (c: VTTCharacter) => ({
  ...summary(c),
  bio: c.bio ?? null,
  attributes: c.attributes.map((a) => ({ name: a.name, value: a.value, mod: a.mod })),
  abilities: c.abilities.map((a) => ({
    id: a.id, name: a.name, description: a.description, range: a.range, dice: a.dice,
    cost: a.cost, theme: a.theme, cooldown: a.cooldown ?? 0, element: a.element ?? null, limit: !!a.limit,
  })),
  basicAttack: c.basicAttack ? { name: c.basicAttack.name, dice: c.basicAttack.dice, range: c.basicAttack.range } : null,
});

export const listCharacters = defineTool({
  name: "list_characters",
  title: "List characters",
  description: "List every hero and enemy in the Lysglu RPG roster with faction, element and weakness.",
  inputSchema: { side: z.enum(["hero", "enemy", "all"]).default("all").describe("Filter by faction.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ side }) => {
    const characters = vttCharacters.map(summary).filter((c) => side === "all" || c.side === side);
    return { content: [{ type: "text", text: JSON.stringify(characters) }], structuredContent: { characters } };
  },
});

export const getCharacter = defineTool({
  name: "get_character",
  title: "Get character sheet",
  description: "Get the full character sheet (bio, attributes, abilities) for one Lysglu RPG character by id.",
  inputSchema: { id: z.string().min(1).describe("Character id, e.g. samuel, kaelen, rei-medo.") },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ id }) => {
    const c = vttCharacters.find((x) => x.id === id.trim().toLowerCase());
    if (!c) throw new ToolError(`Personagem "${id}" não encontrado.`);
    const character = detail(c);
    return { content: [{ type: "text", text: JSON.stringify(character) }], structuredContent: { character } };
  },
});
