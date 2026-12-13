import leoniImg from "@/assets/characters/leoni-card.webp";
import ayshaImg from "@/assets/characters/aysha-card.webp";
import hannaImg from "@/assets/characters/hanna-card.webp";
import peytonImg from "@/assets/characters/peyton-card.webp";
import reiMedoImg from "@/assets/characters/rei-do-medo-card.webp";
import samuelImg from "@/assets/characters/official/samuel-official.webp";
import fredImg from "@/assets/characters/official/fred-official.webp";
import yasmimImg from "@/assets/characters/official/yasmim-official.webp";
import arthurImg from "@/assets/characters/official/arthur-official.webp";
import kaelenImg from "@/assets/characters/official/kaelen-official.webp";
import laurentStandee from "@/assets/characters/standees/laurent-standee.webp";
import lauraStandee from "@/assets/characters/standees/laura-standee.webp";
import theoStandee from "@/assets/characters/standees/theo-standee.webp";
import kaedStandee from "@/assets/characters/standees/kaed-standee.webp";
import ameliaStandee from "@/assets/characters/standees/amelia-standee.webp";
import type { ElementId } from "./elements";

export interface VTTAttribute {
  name: string;
  value: number;
  mod: number;
}

export type AbilityTargetType = "enemy-single" | "enemy-aoe" | "ally-single" | "ally-aoe" | "self";

/** Perfis de IA disponíveis para tokens controlados pela máquina. */
export type AIProfileId = "aggressor" | "caster" | "guardian" | "corruptor" | "boss" | "player";

/** Poses/animações do token — usado pelo HUD de combate. */
export interface AnimationProfile {
  idle: "breathe" | "float" | "pulse" | "still";
  attack: "lunge" | "cast" | "slam" | "slash";
  hurt: "shake" | "flash" | "recoil";
}

export interface VTTAbility {
  id: string;
  name: string;
  description: string;
  range: number; // in meters / cells
  dice: string;
  cost: string;
  theme: "flame" | "life" | "veil" | "gold";
  targetType?: AbilityTargetType; // defaults: life→ally-single; veil→enemy-single
  cooldown?: number; // turnos de recarga após o uso (0/undefined = sem recarga)
  element?: ElementId; // elemento do golpe (padrão: derivado do tema)
  limit?: boolean;     // Limit Break — liberado pelo medidor, ignora recarga
}

export interface BasicAttack {
  name: string;
  dice: string;
  range: number;
  element?: ElementId;
}

export interface VTTCharacter {
  id: string;
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  attributes: VTTAttribute[];
  abilities: VTTAbility[];
  theme: "flame" | "life" | "veil" | "gold";
  color: string;
  gridX: number;
  gridY: number;
  imageUrl?: string;
  /** Full-body transparent sprite used as a standee in the 3D world. */
  standeeUrl?: string;
  side?: "hero" | "enemy"; // explicit faction; falls back to id heuristic
  bio?: string;
  ai?: AIProfileId;
  basicAttack?: BasicAttack;
  animation?: AnimationProfile;
  element?: ElementId;   // elemento natural da criatura
  weakness?: ElementId;  // elemento que enche o Stagger rápido
  biome?: string;        // cena/bioma de origem
  staggerMax?: number;   // limiar de atordoamento (padrão 100)
  rotation?: number;     // orientação visual na mesa 3D
  layer?: number;        // camada/profundidade manual da mesa
}


export const vttCharacters: VTTCharacter[] = [
  {
    id: "samuel", name: "Samuel", title: "O Portador do Absolutum",
    hp: 95, maxHp: 95, side: "hero", theme: "veil", color: "#6b3aff", gridX: 2, gridY: 4, imageUrl: samuelImg,
    animation: { idle: "breathe", attack: "slash", hurt: "recoil" },
    bio: "Jovem agente do paranormal. O Véu o reconheceu antes da Ordem.",
    attributes: [
      { name: "Força", value: 15, mod: 2 }, { name: "Destreza", value: 17, mod: 3 },
      { name: "Constituição", value: 14, mod: 2 }, { name: "Inteligência", value: 14, mod: 2 },
      { name: "Sabedoria", value: 16, mod: 3 }, { name: "Carisma", value: 13, mod: 1 },
    ],
    abilities: [
      { id: "absolutum-corte", name: "Corte do Absolutum", description: "Lâmina azul-fria atravessa o espaço", range: 2, dice: "3d8+3", cost: "—", theme: "veil", targetType: "enemy-single" },
      { id: "veu-fenda", name: "Fenda do Véu", description: "Rasgo dimensional que corta inimigos em linha", range: 6, dice: "2d10", cost: "12 Essência", theme: "veil", targetType: "enemy-aoe" },
      { id: "olhar-tigre", name: "Olhar do Tigre do Véu", description: "Aterroriza inimigos próximos", range: 4, dice: "2d6", cost: "8 Essência", theme: "veil", targetType: "enemy-aoe" },
    ],
  },
  {
    id: "yasmim", name: "Yasmim Forkz", title: "A Fênix — Âncora Humana",
    hp: 75, maxHp: 75, side: "hero", theme: "flame", color: "#ff3a8a", gridX: 3, gridY: 4, imageUrl: yasmimImg,
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    bio: "Esposa de Samuel. Chama psíquica rosa-violeta. Estabiliza o paranormal ao redor.",
    attributes: [
      { name: "Força", value: 12, mod: 1 }, { name: "Destreza", value: 14, mod: 2 },
      { name: "Constituição", value: 13, mod: 1 }, { name: "Inteligência", value: 15, mod: 2 },
      { name: "Sabedoria", value: 17, mod: 3 }, { name: "Carisma", value: 18, mod: 4 },
    ],
    abilities: [
      { id: "fenix-chama", name: "Chama da Fênix", description: "Projétil rosa-violeta com bordas negras", range: 5, dice: "2d8+4", cost: "—", theme: "flame", targetType: "enemy-single" },
      { id: "fenix-renascer", name: "Renascer da Fênix", description: "Cura intensa e remove status", range: 3, dice: "3d8+4", cost: "15 Essência", theme: "life", targetType: "ally-single" },
      { id: "ancora-humana", name: "Âncora Humana", description: "Estabiliza aliados em área (cura leve)", range: 4, dice: "1d8+3", cost: "10 Essência", theme: "life", targetType: "ally-aoe" },
    ],
  },
  {
    id: "fred", name: "Fred Verríssimo Morgan", title: "O Fundador da Ordo",
    hp: 110, maxHp: 110, side: "hero", theme: "flame", color: "#c41e3a", gridX: 4, gridY: 4, imageUrl: fredImg,
    animation: { idle: "pulse", attack: "lunge", hurt: "shake" },
    bio: "57 anos. Tapa-olho esconde o olho carmesim do combate. Líder veterano.",
    attributes: [
      { name: "Força", value: 18, mod: 4 }, { name: "Destreza", value: 14, mod: 2 },
      { name: "Constituição", value: 16, mod: 3 }, { name: "Inteligência", value: 17, mod: 3 },
      { name: "Sabedoria", value: 16, mod: 3 }, { name: "Carisma", value: 17, mod: 3 },
    ],
    abilities: [
      { id: "carmesim-soco", name: "Soco Carmesim", description: "Manopla infundida com chama de sangue", range: 1, dice: "3d10+4", cost: "—", theme: "flame", targetType: "enemy-single" },
      { id: "olho-julgamento", name: "Olho do Julgamento", description: "Remove tapa-olho — onda de fogo carmesim", range: 6, dice: "4d8", cost: "20 Essência", theme: "flame", targetType: "enemy-aoe" },
      { id: "comando-veterano", name: "Comando Veterano", description: "Inspira aliados — concede ataque extra", range: 8, dice: "2d6", cost: "10 Essência", theme: "gold", targetType: "ally-aoe" },
    ],
  },
  {
    id: "arthur", name: "Arthur Volkov", title: "The Nail — Comandante",
    hp: 100, maxHp: 100, side: "hero", theme: "veil", color: "#3a4a6b", gridX: 5, gridY: 4, imageUrl: arthurImg,
    animation: { idle: "still", attack: "slash", hurt: "recoil" },
    bio: "Imóvel como objeto. Espada na cintura. Frio, pragmático.",
    attributes: [
      { name: "Força", value: 17, mod: 3 }, { name: "Destreza", value: 15, mod: 2 },
      { name: "Constituição", value: 17, mod: 3 }, { name: "Inteligência", value: 16, mod: 3 },
      { name: "Sabedoria", value: 14, mod: 2 }, { name: "Carisma", value: 12, mod: 1 },
    ],
    abilities: [
      { id: "espada-prego", name: "Espada do Prego", description: "Corte vertical, perfura armadura", range: 2, dice: "3d8+3", cost: "—", theme: "veil", targetType: "enemy-single" },
      { id: "muralha", name: "Muralha", description: "Postura defensiva — reduz dano em 50% no próximo turno", range: 0, dice: "—", cost: "—", theme: "gold", targetType: "self" },
      { id: "comando-tatico", name: "Comando Tático", description: "Marca inimigo — aliados causam +50% nele", range: 7, dice: "1d4", cost: "5 Essência", theme: "veil", targetType: "enemy-single" },
    ],
  },
  {
    id: "leoni", name: "Leoni", title: "Portador da Chama Primordial",
    hp: 85, maxHp: 85, side: "hero", theme: "flame", color: "#e8621c", gridX: 3, gridY: 5, imageUrl: leoniImg,
    animation: { idle: "breathe", attack: "slam", hurt: "shake" },
    attributes: [
      { name: "Força", value: 16, mod: 3 }, { name: "Destreza", value: 14, mod: 2 },
      { name: "Constituição", value: 15, mod: 2 }, { name: "Inteligência", value: 12, mod: 1 },
      { name: "Sabedoria", value: 10, mod: 0 }, { name: "Carisma", value: 13, mod: 1 },
    ],
    abilities: [
      { id: "chama-golpe", name: "Golpe da Chama", description: "Ataque corpo a corpo infundido com Chama Primordial", range: 1, dice: "2d8+3", cost: "—", theme: "flame", targetType: "enemy-single" },
      { id: "chama-explosao", name: "Explosão Primordial", description: "Onda de fogo dourado carmesim", range: 5, dice: "3d6", cost: "10 Essência", theme: "flame", targetType: "enemy-aoe" },
      { id: "chama-escudo", name: "Escudo de Fogo", description: "Barreira defensiva", range: 0, dice: "—", cost: "5 Essência", theme: "flame", targetType: "self" },
      { id: "chama-purificacao", name: "Purificação", description: "Remove corrupção do Véu em área", range: 3, dice: "1d12", cost: "15 Essência", theme: "gold", targetType: "ally-aoe" },
    ],
  },
  {
    id: "aysha", name: "Aysha", title: "Guardiã do Deserto Eterno",
    hp: 70, maxHp: 70, side: "hero", theme: "gold", color: "#d4a030", gridX: 5, gridY: 5, imageUrl: ayshaImg,
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    attributes: [
      { name: "Força", value: 13, mod: 1 }, { name: "Destreza", value: 15, mod: 2 },
      { name: "Constituição", value: 14, mod: 2 }, { name: "Inteligência", value: 16, mod: 3 },
      { name: "Sabedoria", value: 17, mod: 3 }, { name: "Carisma", value: 14, mod: 2 },
    ],
    abilities: [
      { id: "areia-golpe", name: "Lâmina de Areia", description: "Projétil cortante de areia dourada", range: 4, dice: "2d6+2", cost: "—", theme: "gold", targetType: "enemy-single" },
      { id: "areia-tempestade", name: "Tempestade do Deserto", description: "Tempestade que cega e fere em área", range: 6, dice: "2d8", cost: "12 Essência", theme: "gold", targetType: "enemy-aoe" },
      { id: "areia-cura", name: "Calor Restaurador", description: "Cura aliados próximos", range: 2, dice: "2d6", cost: "8 Essência", theme: "life", targetType: "ally-aoe" },
    ],
  },
  {
    id: "hanna", name: "Hanna", title: "Portadora da Vida Ancestral",
    hp: 60, maxHp: 60, side: "hero", theme: "life", color: "#6aaa3a", gridX: 4, gridY: 7, imageUrl: hannaImg,
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    attributes: [
      { name: "Força", value: 10, mod: 0 }, { name: "Destreza", value: 12, mod: 1 },
      { name: "Constituição", value: 13, mod: 1 }, { name: "Inteligência", value: 14, mod: 2 },
      { name: "Sabedoria", value: 18, mod: 4 }, { name: "Carisma", value: 16, mod: 3 },
    ],
    abilities: [
      { id: "vida-cura", name: "Cura Ancestral", description: "Restaura a vitalidade de um aliado", range: 3, dice: "3d8+4", cost: "—", theme: "life", targetType: "ally-single" },
      { id: "vida-renovacao", name: "Renovação", description: "Cura em área", range: 5, dice: "2d6+4", cost: "15 Essência", theme: "life", targetType: "ally-aoe" },
      { id: "vida-barreira", name: "Barreira Vital", description: "Escudo absorve dano", range: 2, dice: "—", cost: "10 Essência", theme: "life", targetType: "ally-single" },
    ],
  },
  {
    id: "peyton", name: "Peyton", title: "A Voz da Graça",
    hp: 50, maxHp: 50, side: "hero", theme: "gold", color: "#d4a030", gridX: 4, gridY: 3, imageUrl: peytonImg,
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    attributes: [
      { name: "Força", value: 8, mod: -1 }, { name: "Destreza", value: 10, mod: 0 },
      { name: "Constituição", value: 11, mod: 0 }, { name: "Inteligência", value: 20, mod: 5 },
      { name: "Sabedoria", value: 20, mod: 5 }, { name: "Carisma", value: 18, mod: 4 },
    ],
    abilities: [
      { id: "cancao-graca", name: "Canção da Graça", description: "Verdade que atravessa dimensões", range: 9, dice: "4d6", cost: "Séculos", theme: "gold", targetType: "ally-aoe" },
      { id: "cancao-paz", name: "Sussurro de Paz", description: "Acalma inimigos", range: 6, dice: "—", cost: "5 Essência", theme: "gold", targetType: "enemy-aoe" },
      { id: "cancao-despertar", name: "Despertar", description: "Desperta o potencial em um aliado", range: 4, dice: "2d10", cost: "20 Essência", theme: "gold", targetType: "ally-single" },
    ],
  },
  {
    id: "kaelen", name: "Kaelen", title: "A Lâmina do Véu",
    hp: 90, maxHp: 90, side: "hero", theme: "veil", color: "#7a5cff", gridX: 2, gridY: 5, imageUrl: kaelenImg,
    animation: { idle: "float", attack: "slash", hurt: "recoil" },
    bio: "Espadachim silencioso, marcado pelo Véu. Caminha entre dimensões com a Lâmina Obsidiana.",
    attributes: [
      { name: "Força", value: 16, mod: 3 }, { name: "Destreza", value: 18, mod: 4 },
      { name: "Constituição", value: 15, mod: 2 }, { name: "Inteligência", value: 13, mod: 1 },
      { name: "Sabedoria", value: 15, mod: 2 }, { name: "Carisma", value: 11, mod: 0 },
    ],
    abilities: [
      { id: "kaelen-corte-veu", name: "Corte do Véu", description: "Lâmina obsidiana atravessa dimensões", range: 2, dice: "3d8+4", cost: "—", theme: "veil", targetType: "enemy-single" },
      { id: "kaelen-passo-sombrio", name: "Passo Sombrio", description: "Teleporte curto deixando rastro de runas", range: 6, dice: "2d6", cost: "8 Essência", theme: "veil", targetType: "enemy-single" },
      { id: "kaelen-runas-purpuras", name: "Runas Púrpuras", description: "Marca inimigos em área — sangram a cada turno", range: 5, dice: "3d6", cost: "12 Essência", theme: "veil", targetType: "enemy-aoe" },
    ],
  },
  {
    id: "laurent", name: "Laurent", title: "O Estrategista da Ordo",
    hp: 85, maxHp: 85, side: "hero", theme: "gold", color: "#d4a73a", gridX: 1, gridY: 2, imageUrl: laurentStandee, standeeUrl: laurentStandee,
    animation: { idle: "still", attack: "cast", hurt: "recoil" },
    bio: "Mente fria da Ordo. Lê o campo de batalha como um tabuleiro e move aliados antes do inimigo agir.",
    attributes: [
      { name: "Força", value: 12, mod: 1 }, { name: "Destreza", value: 15, mod: 2 },
      { name: "Constituição", value: 13, mod: 1 }, { name: "Inteligência", value: 18, mod: 4 },
      { name: "Sabedoria", value: 16, mod: 3 }, { name: "Carisma", value: 14, mod: 2 },
    ],
    abilities: [
      { id: "laurent-sentenca", name: "Sentença Dourada", description: "Selo de luz que perfura defesas", range: 5, dice: "2d8+3", cost: "—", theme: "gold", targetType: "enemy-single" },
      { id: "laurent-xeque", name: "Xeque", description: "Expõe a fraqueza de todos os inimigos", range: 7, dice: "1d6", cost: "8 Essência", theme: "gold", targetType: "enemy-aoe" },
      { id: "laurent-formacao", name: "Formação", description: "Reposiciona aliados — escudo leve", range: 6, dice: "1d8+2", cost: "10 Essência", theme: "life", targetType: "ally-aoe" },
    ],
  },
  {
    id: "laura", name: "Laura", title: "A Luz que Cuida",
    hp: 75, maxHp: 75, side: "hero", theme: "life", color: "#4fbf72", gridX: 1, gridY: 6, imageUrl: lauraStandee, standeeUrl: lauraStandee,
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    bio: "Curandeira ligada à Vida. Onde ela passa, a Corrupção recua.",
    attributes: [
      { name: "Força", value: 10, mod: 0 }, { name: "Destreza", value: 14, mod: 2 },
      { name: "Constituição", value: 13, mod: 1 }, { name: "Inteligência", value: 14, mod: 2 },
      { name: "Sabedoria", value: 18, mod: 4 }, { name: "Carisma", value: 16, mod: 3 },
    ],
    abilities: [
      { id: "laura-raio-vida", name: "Raio de Vida", description: "Feixe verde-dourado que queima a Corrupção", range: 5, dice: "2d6+3", cost: "—", theme: "life", targetType: "enemy-single" },
      { id: "laura-cuidado", name: "Mãos que Cuidam", description: "Cura forte em um aliado", range: 3, dice: "3d8+3", cost: "10 Essência", theme: "life", targetType: "ally-single" },
      { id: "laura-jardim", name: "Jardim da Graça", description: "Cura contínua em área", range: 4, dice: "2d6+2", cost: "14 Essência", theme: "life", targetType: "ally-aoe" },
    ],
  },
  {
    id: "theo", name: "Theo", title: "O Escudo Inquebrável",
    hp: 130, maxHp: 130, side: "hero", theme: "flame", color: "#c2412d", gridX: 3, gridY: 3, imageUrl: theoStandee, standeeUrl: theoStandee,
    animation: { idle: "breathe", attack: "slam", hurt: "shake" },
    bio: "Gigante gentil que fica na frente de todos. Carrega a Chama como armadura.",
    attributes: [
      { name: "Força", value: 19, mod: 4 }, { name: "Destreza", value: 11, mod: 0 },
      { name: "Constituição", value: 19, mod: 4 }, { name: "Inteligência", value: 11, mod: 0 },
      { name: "Sabedoria", value: 13, mod: 1 }, { name: "Carisma", value: 12, mod: 1 },
    ],
    abilities: [
      { id: "theo-impacto", name: "Impacto Flamejante", description: "Golpe de escudo em brasa", range: 1, dice: "2d10+4", cost: "—", theme: "flame", targetType: "enemy-single" },
      { id: "theo-provocar", name: "Brado", description: "Atrai a fúria dos inimigos próximos", range: 3, dice: "1d6", cost: "5 Essência", theme: "flame", targetType: "enemy-aoe" },
      { id: "theo-bastiao", name: "Bastião", description: "Reduz o dano recebido no próximo turno", range: 0, dice: "—", cost: "—", theme: "gold", targetType: "self" },
    ],
  },
  {
    id: "kaed", name: "Kaed", title: "O Caçador de Fendas",
    hp: 88, maxHp: 88, side: "hero", theme: "veil", color: "#5b4bd6", gridX: 3, gridY: 7, imageUrl: kaedStandee, standeeUrl: kaedStandee,
    animation: { idle: "breathe", attack: "lunge", hurt: "recoil" },
    bio: "Rastreador que fecha as fendas do Véu antes que algo atravesse.",
    attributes: [
      { name: "Força", value: 14, mod: 2 }, { name: "Destreza", value: 18, mod: 4 },
      { name: "Constituição", value: 14, mod: 2 }, { name: "Inteligência", value: 13, mod: 1 },
      { name: "Sabedoria", value: 16, mod: 3 }, { name: "Carisma", value: 10, mod: 0 },
    ],
    abilities: [
      { id: "kaed-flecha", name: "Flecha de Fenda", description: "Disparo que atravessa o Véu", range: 8, dice: "2d8+4", cost: "—", theme: "veil", targetType: "enemy-single" },
      { id: "kaed-chuva", name: "Chuva Sombria", description: "Saraivada sobre a área", range: 7, dice: "3d6", cost: "12 Essência", theme: "veil", targetType: "enemy-aoe" },
      { id: "kaed-selar", name: "Selar Fenda", description: "Fecha a fenda — ganha proteção", range: 0, dice: "—", cost: "6 Essência", theme: "gold", targetType: "self" },
    ],
  },
  {
    id: "amelia", name: "Amélia", title: "A Guardiã das Memórias",
    hp: 78, maxHp: 78, side: "hero", theme: "gold", color: "#e0b85c", gridX: 2, gridY: 8, imageUrl: ameliaStandee, standeeUrl: ameliaStandee,
    animation: { idle: "float", attack: "cast", hurt: "flash" },
    bio: "Guarda as memórias do Livro de Luz. Suas palavras reescrevem o medo em coragem.",
    attributes: [
      { name: "Força", value: 9, mod: -1 }, { name: "Destreza", value: 14, mod: 2 },
      { name: "Constituição", value: 12, mod: 1 }, { name: "Inteligência", value: 17, mod: 3 },
      { name: "Sabedoria", value: 17, mod: 3 }, { name: "Carisma", value: 15, mod: 2 },
    ],
    abilities: [
      { id: "amelia-pagina", name: "Página de Luz", description: "Folha do Livro de Luz corta como lâmina", range: 5, dice: "2d8+2", cost: "—", theme: "gold", targetType: "enemy-single" },
      { id: "amelia-lembranca", name: "Lembrança", description: "Devolve a coragem — cura e remove medo", range: 4, dice: "2d8+3", cost: "10 Essência", theme: "life", targetType: "ally-single" },
      { id: "amelia-capitulo", name: "Último Capítulo", description: "Luz dourada em área sobre inimigos", range: 6, dice: "4d6", cost: "18 Essência", theme: "gold", targetType: "enemy-aoe" },
    ],
  },
  {
    id: "rei-medo", name: "Rei do Medo", title: "O que Sempre se Levanta",
    hp: 220, maxHp: 220, side: "enemy", theme: "veil", color: "#6b21a8", gridX: 8, gridY: 3, imageUrl: reiMedoImg,
    animation: { idle: "pulse", attack: "slam", hurt: "recoil" },
    attributes: [
      { name: "Força", value: 22, mod: 6 }, { name: "Destreza", value: 16, mod: 3 },
      { name: "Constituição", value: 22, mod: 6 }, { name: "Inteligência", value: 18, mod: 4 },
      { name: "Sabedoria", value: 14, mod: 2 }, { name: "Carisma", value: 20, mod: 5 },
    ],
    abilities: [
      { id: "medo-garras", name: "Garras da Sombra", description: "Ataque corpo a corpo", range: 2, dice: "3d8+5", cost: "—", theme: "veil", targetType: "enemy-single" },
      { id: "medo-corrupcao", name: "Onda de Corrupção", description: "AOE de corrupção", range: 7, dice: "4d6", cost: "—", theme: "veil", targetType: "enemy-aoe" },
      { id: "medo-paralisia", name: "Olhar do Medo", description: "Paralisa um alvo (dano direto)", range: 5, dice: "2d8+3", cost: "—", theme: "veil", targetType: "enemy-single" },
      { id: "medo-ressurgir", name: "Ressurgir", description: "Recupera HP — o Medo sempre se levanta", range: 0, dice: "5d10", cost: "—", theme: "veil", targetType: "self" },
    ],
  },
];

export const HERO_IDS = ["samuel", "kaelen", "yasmim", "fred", "arthur", "leoni", "aysha", "hanna", "peyton"] as const;
export const ENEMY_IDS = ["rei-medo"] as const;
