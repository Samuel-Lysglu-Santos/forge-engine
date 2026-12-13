export type ClueType = "core" | "elite";
export type NPCStatus = "alive" | "dead" | "missing" | "unknown";

export interface Clue {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  type: ClueType;
  discoveredAt: string;
}

export interface NPC {
  id: string;
  name: string;
  title: string;
  status: NPCStatus;
  description: string;
  theme: "flame" | "life" | "veil" | "gold";
}

export interface Location {
  id: string;
  name: string;
  description: string;
  visited: boolean;
  imageUrl?: string;
}

// === Fase 13 — Lore Lysglu pré-populada ===

export const initialClues: Clue[] = [
  {
    id: "ancora-ampulheta",
    title: "Ampulheta do Último Suspiro",
    description:
      "Primeira das Sete Âncoras do Destino. Ligada à Morte e ao tempo final. Quem a possui pode adiar a hora final — mas a cada uso, devora um pedaço da própria alma do portador.",
    type: "core",
    discoveredAt: "Origem",
  },
  {
    id: "ancora-espelho",
    title: "Espelho da Verdade Velada",
    description:
      "Segunda Âncora. Reflete não a aparência, mas a alma — revelando a corrupção oculta sob a Graça aparente. Aysha o guardou no Templo do Deserto Eterno.",
    type: "core",
    discoveredAt: "Origem",
  },
  {
    id: "livro-luz",
    title: "Livro de Luz",
    description:
      "Registro vivo das vitórias do amor sobre o Medo. Cada página escrita ali brilha quando alguém, em qualquer dimensão, escolhe a Graça.",
    type: "elite",
    discoveredAt: "Origem",
  },
  {
    id: "livro-sombra",
    title: "Livro de Sombra",
    description:
      "Crônica dos medos superados pela Graça. Suas páginas são feitas das próprias sombras que foram derrotadas — um arquivo de redenções.",
    type: "elite",
    discoveredAt: "Origem",
  },
  {
    id: "lotus-negro",
    title: "Lótus Negro da Morte",
    description:
      "Símbolo que cobriu Samuel em seu julgamento — marca dos que tomaram vidas, mesmo que necessárias. Floresce sobre os culpados, exigindo confissão antes do perdão.",
    type: "core",
    discoveredAt: "Julgamento de Samuel",
  },
];

export const initialNPCs: NPC[] = [
  {
    id: "pai-eternidade",
    name: "Pai da Eternidade",
    title: "Fonte Primordial",
    status: "alive",
    description: "Entidade suprema, fonte de toda Vida e Graça no universo Lysglu.",
    theme: "gold",
  },
  {
    id: "justo-renovo",
    name: "Justo Renovo",
    title: "O Advogado da Graça",
    status: "alive",
    description:
      "Enviado pelo Pai da Eternidade. Não defende com argumentos — revela o contexto por trás de cada escolha, transformando julgamento em compreensão.",
    theme: "life",
  },
  {
    id: "rei-medo",
    name: "Rei do Medo",
    title: "O que Sempre se Levanta",
    status: "alive",
    description:
      "Acusador pessoal. Não é apenas força abstrata — apresenta as acusações nominais contra cada alma que ousou amar.",
    theme: "veil",
  },
  {
    id: "samuel",
    name: "Samuel",
    title: "O Coberto pelo Lótus Negro",
    status: "alive",
    description:
      "Reconheceu sua falha sem aceitar a condenação. Foi defendido pelo Justo Renovo — sua balança parou no centro.",
    theme: "flame",
  },
];

export const initialLocations: Location[] = [
  {
    id: "biblioteca-primeiro-medo",
    name: "Biblioteca do Primeiro Medo",
    description:
      "Onde repousam todos os medos primordiais transcritos por mãos esquecidas. Suas estantes se reorganizam para esconder verdades de quem não está pronto.",
    visited: false,
  },
  {
    id: "dimensao-trono",
    name: "Dimensão do Trono",
    description: "Sede do Pai da Eternidade. Lugar onde a Graça se manifesta em forma — luz que não cega, fogo que não queima.",
    visited: false,
  },
  {
    id: "deserto-aysha",
    name: "Deserto de Aysha",
    description: "Areias douradas que guardam o Templo. Cada grão carrega a memória de uma promessa cumprida.",
    visited: true,
  },
  {
    id: "templo-aysha",
    name: "Templo de Aysha",
    description: "Santuário do Espelho da Verdade Velada. Apenas os que aceitam ver-se como são podem cruzar seus portões.",
    visited: false,
  },
  {
    id: "o-veu",
    name: "O Véu",
    description: "Membrana entre dimensões. Onde o Rei do Medo opera, sussurrando acusações através dos rasgos.",
    visited: false,
  },
];
