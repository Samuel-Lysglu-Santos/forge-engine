import { defineMcp } from "@lovable.dev/mcp-js";
import { getCharacter, listCharacters } from "./tools/characters";

export default defineMcp({
  name: "creative-studio-engine",
  title: "Creative Studio Engine",
  version: "0.1.0",
  instructions: "Read-only tools for the Lysglu RPG. Use `list_characters` to browse the roster and `get_character` for a full sheet.",
  tools: [listCharacters, getCharacter],
});
