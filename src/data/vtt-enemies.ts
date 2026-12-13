// ============================================================================
// BESTIÁRIO — uma criatura por elemento em cada bioma do mapa.
// Cada criatura tem elemento natural, fraqueza (enche o Stagger) e perfil de IA.
// Para criar novas: copie um bloco e ajuste stats/habilidades/elemento.
// ============================================================================
import { makeCharacter, normalizeCharacter, type CharacterTemplate } from "./character-template";
import { vttCharacters, type VTTCharacter } from "./vtt-characters";
import { biomeElement, elementFromTheme, type ElementId } from "./elements";

type Theme = "flame" | "life" | "veil" | "gold";

const enemyTemplates: CharacterTemplate[] = [
  // ---------------------------------------------------------------- BIBLIOTECA (Véu)
  {
    id: "eco-faminto", name: "Eco Faminto", title: "Resto de um grito",
    side: "enemy", theme: "veil", color: "#5b2fa8", hp: 46, ai: "aggressor",
    biome: "biblioteca", element: "veu", weakness: "luz",
    bio: "Investe no alvo mais fraco sem hesitar.",
    stats: { str: 16, dex: 15, con: 13, int: 6, wis: 8, cha: 5 },
    basicAttack: { name: "Dentada Sombria", dice: "1d8+3" },
    animation: { idle: "float", attack: "lunge", hurt: "shake" },
    abilities: [
      { name: "Fome do Véu", description: "Mordida dupla no alvo mais ferido", dice: "2d6+3", range: 2, cooldown: 2, theme: "veil", targetType: "enemy-single" },
    ],
  },
  {
    id: "coralista-do-veu", name: "Coralista do Véu", title: "Voz que rasga o ar",
    side: "enemy", theme: "veil", color: "#7a3ad6", hp: 52, ai: "caster",
    biome: "biblioteca", element: "veu", weakness: "luz",
    bio: "Prioriza magias em área quando há vários alvos.",
    stats: { str: 8, dex: 13, con: 11, int: 17, wis: 16, cha: 15 },
    basicAttack: { name: "Sussurro Cortante", dice: "1d6+2", range: 6 },
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Coro Dissonante", description: "Onda sonora atinge todo o esquadrão", dice: "2d6", range: 7, cooldown: 3, theme: "veil", targetType: "enemy-aoe" },
      { name: "Nota Perfurante", description: "Agulha psíquica em alvo único", dice: "2d8+2", range: 6, cooldown: 1, theme: "veil", targetType: "enemy-single" },
    ],
  },
  {
    id: "tomo-vivo", name: "Tomo Vivo", title: "Página que morde",
    side: "enemy", theme: "gold", color: "#b08a2e", hp: 40, ai: "aggressor",
    biome: "biblioteca", element: "vento", weakness: "fogo",
    bio: "Rasga o ar com folhas afiadas e some entre estantes.",
    stats: { str: 12, dex: 18, con: 10, int: 12, wis: 10, cha: 8 },
    basicAttack: { name: "Corte de Papel", dice: "1d6+4", element: "vento" },
    animation: { idle: "float", attack: "slash", hurt: "flash" },
    abilities: [
      { name: "Vendaval de Folhas", description: "Rajada corta o esquadrão", dice: "2d4+2", range: 5, cooldown: 2, theme: "gold", targetType: "enemy-aoe", element: "vento" },
    ],
  },

  // -------------------------------------------------------------------- TRONO (Luz)
  {
    id: "vigia-cego", name: "Vigia Cego", title: "Muralha de carne e ferro",
    side: "enemy", theme: "gold", color: "#8a6a20", hp: 78, ai: "guardian",
    biome: "trono", element: "luz", weakness: "veu",
    bio: "Defende quando ferido e protege os aliados.",
    stats: { str: 17, dex: 9, con: 18, int: 8, wis: 12, cha: 6 },
    basicAttack: { name: "Escudo Pesado", dice: "1d10+3" },
    animation: { idle: "still", attack: "slam", hurt: "recoil" },
    abilities: [
      { name: "Postura de Ferro", description: "Reduz o dano recebido por 2 turnos", dice: "—", range: 0, cooldown: 3, theme: "gold", targetType: "self" },
      { name: "Golpe de Contenção", description: "Ataque lento e devastador", dice: "3d6", range: 2, cooldown: 2, theme: "gold", targetType: "enemy-single" },
    ],
  },
  {
    id: "serafim-quebrado", name: "Serafim Quebrado", title: "Asas de vidro sujo",
    side: "enemy", theme: "gold", color: "#d9b34a", hp: 66, ai: "caster",
    biome: "trono", element: "luz", weakness: "veu",
    bio: "Julga com feixes de luz e cega o esquadrão.",
    stats: { str: 12, dex: 15, con: 13, int: 16, wis: 18, cha: 14 },
    basicAttack: { name: "Feixe Sentencial", dice: "1d8+3", range: 7 },
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Sentença de Luz", description: "Coluna luminosa sobre todos", dice: "2d8", range: 8, cooldown: 3, theme: "gold", targetType: "enemy-aoe" },
      { name: "Auréola Vigilante", description: "Reforça o aliado mais ferido", dice: "2d6+3", range: 5, cooldown: 3, theme: "gold", targetType: "ally-single" },
    ],
  },
  {
    id: "estatua-tonitruante", name: "Estátua Tonitruante", title: "Guarda do salão alto",
    side: "enemy", theme: "gold", color: "#c8c23a", hp: 70, ai: "aggressor",
    biome: "trono", element: "raio", weakness: "terra",
    bio: "Descarrega o raio acumulado nas correntes do trono.",
    stats: { str: 18, dex: 12, con: 16, int: 9, wis: 11, cha: 7 },
    basicAttack: { name: "Punho Estático", dice: "1d10+4", element: "raio" },
    animation: { idle: "still", attack: "slam", hurt: "recoil" },
    abilities: [
      { name: "Descarga Sagrada", description: "Arco elétrico salta entre heróis", dice: "3d6", range: 5, cooldown: 3, theme: "gold", targetType: "enemy-aoe", element: "raio" },
    ],
  },

  // ------------------------------------------------------------------ DESERTO (Terra)
  {
    id: "verme-de-areia", name: "Verme de Areia", title: "O que anda sob o pó",
    side: "enemy", theme: "gold", color: "#a97a3c", hp: 84, ai: "aggressor",
    biome: "deserto", element: "terra", weakness: "agua",
    bio: "Emerge sob o herói mais próximo e engole tudo.",
    stats: { str: 19, dex: 10, con: 18, int: 5, wis: 9, cha: 4 },
    basicAttack: { name: "Investida de Areia", dice: "2d6+4", element: "terra" },
    animation: { idle: "pulse", attack: "slam", hurt: "recoil" },
    abilities: [
      { name: "Terremoto Menor", description: "Solo racha sob o esquadrão", dice: "3d6", range: 4, cooldown: 3, theme: "gold", targetType: "enemy-aoe", element: "terra" },
    ],
  },
  {
    id: "miragem-ardente", name: "Miragem Ardente", title: "Sede que engana",
    side: "enemy", theme: "flame", color: "#d4652a", hp: 48, ai: "caster",
    biome: "deserto", element: "fogo", weakness: "agua",
    bio: "Ilude e queima quem persegue a imagem.",
    stats: { str: 9, dex: 17, con: 11, int: 16, wis: 14, cha: 16 },
    basicAttack: { name: "Sopro Seco", dice: "1d8+2", range: 6, element: "fogo" },
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Espelho de Cinzas", description: "Chamas falsas ferem todos", dice: "2d6+2", range: 6, cooldown: 2, theme: "flame", targetType: "enemy-aoe" },
    ],
  },
  {
    id: "semeador-corrupcao", name: "Semeador da Corrupção", title: "Raiz do apodrecimento",
    side: "enemy", theme: "life", color: "#4b6b2a", hp: 62, ai: "corruptor",
    biome: "deserto", element: "vida", weakness: "fogo",
    bio: "Alterna maldições e dano direto, e regenera aliados corrompidos.",
    stats: { str: 13, dex: 11, con: 16, int: 14, wis: 15, cha: 10 },
    basicAttack: { name: "Espinho Pútrido", dice: "1d8+1", range: 3 },
    animation: { idle: "pulse", attack: "cast", hurt: "shake" },
    abilities: [
      { name: "Maldição da Seiva", description: "Corrói o esquadrão inimigo", dice: "2d4+2", range: 5, cooldown: 2, theme: "life", targetType: "enemy-aoe" },
      { name: "Seiva Negra", description: "Regenera o aliado mais ferido", dice: "2d6+2", range: 4, cooldown: 3, theme: "life", targetType: "ally-single" },
    ],
  },

  // ------------------------------------------------------------------- TEMPLO (Água)
  {
    id: "guardia-das-aguas", name: "Guardiã das Águas", title: "Sentinela da fonte",
    side: "enemy", theme: "veil", color: "#2f6fb8", hp: 74, ai: "guardian",
    biome: "templo", element: "agua", weakness: "raio",
    bio: "Fecha a passagem e cura o que protege.",
    stats: { str: 15, dex: 12, con: 18, int: 13, wis: 17, cha: 12 },
    basicAttack: { name: "Chicote de Maré", dice: "1d10+2", range: 4, element: "agua" },
    animation: { idle: "float", attack: "slam", hurt: "recoil" },
    abilities: [
      { name: "Manto Líquido", description: "Reduz o dano recebido por 2 turnos", dice: "—", range: 0, cooldown: 3, theme: "veil", targetType: "self", element: "agua" },
      { name: "Correnteza Sagrada", description: "Jato pesado em alvo único", dice: "3d8", range: 5, cooldown: 3, theme: "veil", targetType: "enemy-single", element: "agua" },
    ],
  },
  {
    id: "cristal-gelido", name: "Cristal Gélido", title: "Lágrima congelada de Aysha",
    side: "enemy", theme: "veil", color: "#5ec8e8", hp: 54, ai: "caster",
    biome: "templo", element: "gelo", weakness: "fogo",
    bio: "Congela o esquadrão para atrasar as barras de espera.",
    stats: { str: 10, dex: 14, con: 12, int: 18, wis: 15, cha: 11 },
    basicAttack: { name: "Estilhaço", dice: "1d8+2", range: 6, element: "gelo" },
    animation: { idle: "pulse", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Sudário de Gelo", description: "Névoa congelante sobre todos", dice: "2d6+2", range: 6, cooldown: 2, theme: "veil", targetType: "enemy-aoe", element: "gelo" },
      { name: "Lança de Cristal", description: "Perfura o herói mais forte", dice: "2d10", range: 6, cooldown: 2, theme: "veil", targetType: "enemy-single", element: "gelo" },
    ],
  },
  {
    id: "coro-de-aysha", name: "Coro de Aysha", title: "Sopro que sustenta",
    side: "enemy", theme: "life", color: "#5d9c4a", hp: 58, ai: "corruptor",
    biome: "templo", element: "vida", weakness: "veu",
    bio: "Mantém o grupo em pé com cânticos torcidos.",
    stats: { str: 11, dex: 13, con: 14, int: 15, wis: 18, cha: 16 },
    basicAttack: { name: "Verso Cortante", dice: "1d8+2", range: 5 },
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Cântico Restaurador", description: "Cura todos os aliados", dice: "2d6+2", range: 6, cooldown: 4, theme: "life", targetType: "ally-aoe" },
      { name: "Hino Sufocante", description: "Aperta o peito do esquadrão", dice: "2d6", range: 6, cooldown: 2, theme: "life", targetType: "enemy-aoe" },
    ],
  },

  // ---------------------------------------------------------------------- VÉU (Véu)
  {
    id: "arauto-do-medo", name: "Arauto do Medo", title: "Anuncia o que se levanta",
    side: "enemy", theme: "flame", color: "#a8241f", hp: 88, ai: "boss",
    biome: "veu", element: "fogo", weakness: "agua",
    bio: "Muda de tática conforme perde vida.",
    stats: { str: 18, dex: 14, con: 17, int: 15, wis: 13, cha: 17 },
    basicAttack: { name: "Lâmina de Cinzas", dice: "2d6+4" },
    animation: { idle: "breathe", attack: "slash", hurt: "recoil" },
    abilities: [
      { name: "Sentença Ardente", description: "Explosão de fogo em área", dice: "3d6", range: 6, cooldown: 3, theme: "flame", targetType: "enemy-aoe" },
      { name: "Selo do Terror", description: "Marca dolorosa no alvo mais forte", dice: "3d8+2", range: 5, cooldown: 2, theme: "veil", targetType: "enemy-single" },
      { name: "Brasa Interna", description: "Recupera a própria vitalidade", dice: "3d8", range: 0, cooldown: 4, theme: "flame", targetType: "self" },
    ],
  },
  {
    id: "andarilho-sem-face", name: "Andarilho Sem Face", title: "Passo entre dimensões",
    side: "enemy", theme: "veil", color: "#8b4ae0", hp: 60, ai: "aggressor",
    biome: "veu", element: "veu", weakness: "luz",
    bio: "Aparece atrás do herói mais ferido.",
    stats: { str: 17, dex: 18, con: 13, int: 12, wis: 12, cha: 9 },
    basicAttack: { name: "Corte Silencioso", dice: "2d6+3" },
    animation: { idle: "float", attack: "slash", hurt: "flash" },
    abilities: [
      { name: "Passo do Véu", description: "Golpe duplo sem aviso longo", dice: "2d8+3", range: 3, cooldown: 2, theme: "veil", targetType: "enemy-single" },
    ],
  },
  {
    id: "sopro-do-abismo", name: "Sopro do Abismo", title: "Vento que apaga nomes",
    side: "enemy", theme: "veil", color: "#3f8f80", hp: 50, ai: "caster",
    biome: "veu", element: "vento", weakness: "fogo",
    bio: "Rajadas que empurram e cortam o esquadrão.",
    stats: { str: 10, dex: 19, con: 11, int: 16, wis: 14, cha: 12 },
    basicAttack: { name: "Lâmina de Ar", dice: "1d8+3", range: 7, element: "vento" },
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Vórtice Vazio", description: "Sucção corta todos os heróis", dice: "2d8", range: 7, cooldown: 3, theme: "veil", targetType: "enemy-aoe", element: "vento" },
    ],
  },

  // ------------------------------------------------------------------- JASON (Fogo)
  {
    id: "carrasco-em-brasa", name: "Carrasco em Brasa", title: "Ferro que nunca esfria",
    side: "enemy", theme: "flame", color: "#c23a1c", hp: 92, ai: "guardian",
    biome: "jason", element: "fogo", weakness: "agua",
    bio: "Aguenta o castigo e devolve em golpes lentos.",
    stats: { str: 20, dex: 8, con: 19, int: 7, wis: 10, cha: 8 },
    basicAttack: { name: "Machado Ardente", dice: "2d8+5", element: "fogo" },
    animation: { idle: "breathe", attack: "slam", hurt: "recoil" },
    abilities: [
      { name: "Casca de Brasa", description: "Reduz o dano recebido por 2 turnos", dice: "—", range: 0, cooldown: 3, theme: "flame", targetType: "self" },
      { name: "Decapitação Lenta", description: "Golpe telegrafado altíssimo", dice: "4d8", range: 2, cooldown: 4, theme: "flame", targetType: "enemy-single" },
    ],
  },
  {
    id: "chama-tagarela", name: "Chama Tagarela", title: "Riso na fornalha",
    side: "enemy", theme: "flame", color: "#e08a2a", hp: 44, ai: "aggressor",
    biome: "jason", element: "fogo", weakness: "gelo",
    bio: "Salta rápido e queima em sequência.",
    stats: { str: 13, dex: 18, con: 10, int: 11, wis: 9, cha: 14 },
    basicAttack: { name: "Lambida de Fogo", dice: "1d8+4", element: "fogo" },
    animation: { idle: "pulse", attack: "lunge", hurt: "flash" },
    abilities: [
      { name: "Faísca Tripla", description: "Três estouros no mesmo alvo", dice: "3d4+3", range: 4, cooldown: 2, theme: "flame", targetType: "enemy-single" },
    ],
  },
  {
    id: "escoria-fundida", name: "Escória Fundida", title: "Poça que se levanta",
    side: "enemy", theme: "flame", color: "#8e4a1e", hp: 68, ai: "corruptor",
    biome: "jason", element: "terra", weakness: "agua",
    bio: "Endurece aliados com crosta de metal quente.",
    stats: { str: 16, dex: 9, con: 17, int: 12, wis: 13, cha: 8 },
    basicAttack: { name: "Respingo", dice: "1d10+3", range: 4, element: "terra" },
    animation: { idle: "pulse", attack: "cast", hurt: "shake" },
    abilities: [
      { name: "Crosta Viva", description: "Recompõe o aliado mais ferido", dice: "2d8+2", range: 4, cooldown: 3, theme: "flame", targetType: "ally-single", element: "terra" },
      { name: "Maré de Escória", description: "Onda quente sobre o esquadrão", dice: "2d6+3", range: 5, cooldown: 3, theme: "flame", targetType: "enemy-aoe", element: "terra" },
    ],
  },

  // -------------------------------------------------------------------- GRAÇA (Vida)
  {
    id: "jardineiro-cinzas", name: "Jardineiro de Cinzas", title: "Poda o que floresce",
    side: "enemy", theme: "life", color: "#6a8f3a", hp: 72, ai: "corruptor",
    biome: "graca", element: "vida", weakness: "fogo",
    bio: "Arranca a graça pela raiz e sustenta os seus.",
    stats: { str: 15, dex: 12, con: 17, int: 14, wis: 16, cha: 11 },
    basicAttack: { name: "Foice de Seiva", dice: "1d10+3" },
    animation: { idle: "breathe", attack: "slash", hurt: "shake" },
    abilities: [
      { name: "Poda Cruel", description: "Corte profundo no mais forte", dice: "3d8", range: 3, cooldown: 3, theme: "life", targetType: "enemy-single" },
      { name: "Enxerto", description: "Cura todos os aliados", dice: "2d6+3", range: 6, cooldown: 4, theme: "life", targetType: "ally-aoe" },
    ],
  },
  {
    id: "orvalho-tempestade", name: "Orvalho de Tempestade", title: "Chuva que fere",
    side: "enemy", theme: "life", color: "#3f9ad6", hp: 56, ai: "caster",
    biome: "graca", element: "raio", weakness: "terra",
    bio: "Gotas eletrizadas atrasam a barra de espera dos heróis.",
    stats: { str: 9, dex: 16, con: 12, int: 18, wis: 15, cha: 13 },
    basicAttack: { name: "Gota Elétrica", dice: "1d8+2", range: 7, element: "raio" },
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    abilities: [
      { name: "Chuva Condutora", description: "Descarga em todo o esquadrão", dice: "2d8", range: 7, cooldown: 3, theme: "life", targetType: "enemy-aoe", element: "raio" },
    ],
  },
];

export const vttEnemies: VTTCharacter[] = enemyTemplates.map(makeCharacter);

/** Rei do Medo continua vindo do canon, com IA de chefe. */
const reiDoMedo = (() => {
  const boss = vttCharacters.find((c) => c.id === "rei-medo");
  return boss
    ? normalizeCharacter({ ...boss, ai: "boss", element: "veu", weakness: "luz", biome: "graca" })
    : null;
})();

export function getEnemy(id: string): VTTCharacter | null {
  if (id === "rei-medo") return reiDoMedo;
  return vttEnemies.find((e) => e.id === id) ?? null;
}

/** Criaturas nativas de um bioma — usado pelo bestiário e pelos encontros. */
export function creaturesOfBiome(biome: string): VTTCharacter[] {
  return vttEnemies.filter((e) => e.biome === biome);
}

/** Grupo de inimigos por cena — variedade elemental garantida. */
const encounters: Record<string, string[]> = {
  biblioteca: ["eco-faminto", "tomo-vivo", "coralista-do-veu"],
  trono: ["vigia-cego", "estatua-tonitruante", "serafim-quebrado"],
  deserto: ["verme-de-areia", "miragem-ardente", "semeador-corrupcao"],
  templo: ["guardia-das-aguas", "cristal-gelido", "coro-de-aysha"],
  veu: ["arauto-do-medo", "andarilho-sem-face", "sopro-do-abismo"],
  jason: ["carrasco-em-brasa", "chama-tagarela", "escoria-fundida"],
  graca: ["rei-medo", "jardineiro-cinzas", "orvalho-tempestade"],
};

/** Elemento dominante da cena — mostrado no HUD de combate. */
export function sceneElement(sceneId: string | undefined): ElementId {
  return biomeElement[sceneId ?? "biblioteca"] ?? elementFromTheme("gold" as Theme);
}

/** Instancia o encontro de uma cena (HP cheio e posições distintas). */
export function buildEncounter(sceneId: string | undefined): VTTCharacter[] {
  const ids = (sceneId && encounters[sceneId]) || encounters.biblioteca;
  return ids.map((id, i) => {
    const base = getEnemy(id) ?? vttEnemies[0];
    return {
      ...base,
      id: `${base.id}#${i + 1}`,
      name: ids.filter((x) => x === id).length > 1 ? `${base.name} ${i + 1}` : base.name,
      hp: base.maxHp,
      gridX: 11 + (i % 2),
      gridY: 3 + i * 2,
    };
  });
}
