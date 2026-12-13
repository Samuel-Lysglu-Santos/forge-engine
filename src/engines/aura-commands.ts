// AURA FLOW AGENT SYSTEM v1.0 — protocolo de comandos que roda por trás da Lysglu Engine.
// Princípio: IDEA → INTENT → STRATEGY → DIRECTION → CREATION → VALIDATION → DELIVERY → MEMORY

export type AuraStage = "setup" | "canon" | "creation" | "motion" | "validation" | "delivery" | "system";

export interface AuraCommand {
  id: string;
  stage: AuraStage;
  purpose: string;
}

export const AURA_PIPELINE = ["IDEA", "INTENT", "STRATEGY", "DIRECTION", "CREATION", "VALIDATION", "DELIVERY", "MEMORY"] as const;

export const auraCommands: AuraCommand[] = [
  { id: "AURA INIT", stage: "setup", purpose: "Lê o projeto, identifica objetivo, público e lacunas antes de criar." },
  { id: "AURA BIBLE", stage: "canon", purpose: "Monta a Creative Bible: tom, paleta, luz, linguagem visual e regras." },
  { id: "AURA CANON", stage: "canon", purpose: "Separa fatos canônicos, decisões, hipóteses e sugestões." },
  { id: "AURA CHARACTER", stage: "canon", purpose: "Ficha visual fixa do personagem: rosto, corpo, roupa, cores, proibições." },
  { id: "AURA ENVIRONMENT", stage: "canon", purpose: "Ficha do ambiente: arquitetura, clima, luz, escala e atmosfera." },
  { id: "AURA SHOT", stage: "creation", purpose: "Plano único: sujeito, ação, ambiente, composição, câmera, luz." },
  { id: "AURA VIDEO", stage: "motion", purpose: "Vídeo curto com início, meio e fim e movimento de câmera definido." },
  { id: "AURA MOTION", stage: "motion", purpose: "Direção de movimento: ritmo, peso, física e intenção do gesto." },
  { id: "AURA TRANSITION", stage: "motion", purpose: "Transição entre cenas mantendo continuidade de forma, cor e luz." },
  { id: "AURA VARIATIONS", stage: "creation", purpose: "Variações controladas de um asset sem quebrar a identidade." },
  { id: "AURA BRAND", stage: "canon", purpose: "Sistema de marca: logo, tipografia, cores e tom de voz." },
  { id: "AURA LYSGLU SYMBOLS", stage: "canon", purpose: "Símbolos do universo: Chama, Vida, Véu, Livro de Luz e de Sombra." },
  { id: "AURA IMAGE", stage: "creation", purpose: "Imagem final de alta qualidade seguindo Bible e Canon." },
  { id: "AURA POSTER", stage: "creation", purpose: "Pôster com hierarquia, título e composição cinematográfica." },
  { id: "AURA CAROUSEL", stage: "creation", purpose: "Carrossel em sequência narrativa para redes sociais." },
  { id: "AURA QA", stage: "validation", purpose: "Checa qualidade técnica, anatomia, texto e erros de geração." },
  { id: "AURA CONTINUITY", stage: "validation", purpose: "Confere consistência de personagem, figurino, luz e cenário entre peças." },
  { id: "AURA COMPARE", stage: "validation", purpose: "Compara versões e indica a melhor com motivo." },
  { id: "AURA REFINE", stage: "validation", purpose: "Corrige só o que falhou, preservando o que funciona." },
  { id: "AURA BATCH", stage: "creation", purpose: "Produção em lote com as mesmas regras e nomenclatura." },
  { id: "AURA ORGANIZE", stage: "delivery", purpose: "Organiza assets em coleções e nomes padronizados." },
  { id: "AURA STORYBOARD", stage: "creation", purpose: "Storyboard do episódio quadro a quadro." },
  { id: "AURA SHOTLIST", stage: "creation", purpose: "Lista de planos com câmera, lente e duração." },
  { id: "AURA SOUND", stage: "motion", purpose: "Direção sonora: trilha, ambiência e efeitos por cena." },
  { id: "AURA TEXT", stage: "creation", purpose: "Textos, legendas e diálogos no tom do universo." },
  { id: "AURA CAMPAIGN", stage: "delivery", purpose: "Campanha completa com peças, calendário e mensagens." },
  { id: "AURA CASE", stage: "delivery", purpose: "Estudo de caso do projeto para portfólio." },
  { id: "AURA MEMORY", stage: "system", purpose: "Registra decisões aprovadas para as próximas sessões." },
  { id: "AURA RELEASE", stage: "delivery", purpose: "Checklist final e entrega dos assets aprovados." },
  { id: "AURA RESET", stage: "system", purpose: "Volta ao estado limpo mantendo Bible e Canon." },
  { id: "AURA TOOL BUILDER", stage: "system", purpose: "Cria ferramentas personalizadas por linguagem natural." },
  { id: "AURA SUPERVISOR", stage: "system", purpose: "Supervisiona outros agentes e bloqueia saídas fora do Canon." },
  { id: "AURA AUTOPILOT", stage: "system", purpose: "Autonomia controlada: executa a cadeia inteira com pontos de aprovação." },
];

/** Fluxos recomendados. */
export const auraFlows = {
  audiovisual: ["AURA INIT", "AURA BIBLE", "AURA CHARACTER", "AURA ENVIRONMENT", "AURA CANON", "AURA STORYBOARD", "AURA SHOTLIST", "AURA SHOT", "AURA VIDEO", "AURA CONTINUITY", "AURA QA", "AURA REFINE", "AURA VARIATIONS", "AURA COMPARE", "AURA RELEASE"],
  marca: ["AURA INIT", "AURA BRAND", "AURA BIBLE", "AURA LYSGLU SYMBOLS", "AURA CAMPAIGN", "AURA CAROUSEL"],
} as const;
