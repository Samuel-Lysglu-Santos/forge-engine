import { Flame, Heart, Shield, Eye, Music, Swords, BookOpen, Crown, Ghost, Sparkles, Scale, Sun, Flower2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { EngineTheme } from "@/components/EngineCard";

export interface Character {
  id: string;
  name: string;
  title: string;
  description: string;
  appearance: string;
  power?: string;
  powerDescription?: string;
  aura?: string;
  relationships: string[];
  theme: EngineTheme;
  icon: LucideIcon;
  status: "vivo" | "espírito" | "desconhecido" | "guardião";
}

export interface Dimension {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  climate: string;
  features: string[];
  creatures?: string[];
  theme: EngineTheme;
}

export interface Power {
  id: string;
  name: string;
  origin: string;
  wielder: string;
  effect: string;
  visualForm: string;
  cost: string;
  theme: EngineTheme;
  icon: LucideIcon;
}

export interface TimelineEvent {
  id: string;
  era: string;
  title: string;
  description: string;
  characters: string[];
  theme: EngineTheme;
}

// ─── CHARACTERS ────────────────────────────────────

export const characters: Character[] = [
  {
    id: "leoni",
    name: "Leoni",
    title: "Portador da Chama Primordial",
    description: "Guerreiro que carrega a herança espiritual da Chama. Passou séculos querendo proteger suas irmãs, até entender que eram elas que o protegiam de si mesmo. Parceiro de Aysha, caminha pelo deserto eterno enfrentando medos em todas as realidades.",
    appearance: "Cabelo branco com mechas vermelhas. Olhos vermelho carmesim. Estilo modern tactical mystic.",
    power: "Chama Primordial",
    powerDescription: "Fogo dourado carmesim — purificação e destruição",
    aura: "Chama dourada com faíscas de luz",
    relationships: ["Aysha (parceira)", "Hanna (irmã)", "Yuna (irmã)"],
    theme: "flame",
    icon: Flame,
    status: "vivo",
  },
  {
    id: "aysha",
    name: "Aysha",
    title: "Guardiã do Deserto Eterno",
    description: "Parceira de Leoni e guardiã do templo que leva seu nome. Firme e sábia, entende que a Graça não é sobre esquecer o medo, mas saber que ele não vence. Carrega em segredo a esperança do próximo herdeiro.",
    appearance: "Guerreira de presença imponente. Olhos que brilham com esperança ancestral.",
    aura: "Luz dourada quente como areia ao pôr do sol",
    relationships: ["Leoni (parceiro)", "Próximo herdeiro (gestação secreta)"],
    theme: "gold",
    icon: Crown,
    status: "vivo",
  },
  {
    id: "hanna",
    name: "Hanna",
    title: "Portadora da Vida Ancestral",
    description: "Irmã de Leoni. Cura e restauração são sua essência primordial. Afetuosa e protetora — é ela quem lembra Leoni de que proteger nem sempre é lutar.",
    appearance: "Energia verde dourada emanando ao redor. Olhar acolhedor.",
    power: "Vida Ancestral",
    powerDescription: "Essência primordial da vida — cura e restauração",
    aura: "Energia verde dourada",
    relationships: ["Leoni (irmão)", "Yuna (irmã)"],
    theme: "life",
    icon: Heart,
    status: "vivo",
  },
  {
    id: "yuna",
    name: "Yuna",
    title: "Herdeira da Luz",
    description: "Irmã de Leoni. Sensível e perceptiva, foi uma das primeiras a sentir a Canção de Peyton dentro de si. Cuida dos seus com carinho e humor.",
    appearance: "Olhos brilhantes, presença luminosa.",
    aura: "Brilho suave prateado",
    relationships: ["Leoni (irmão)", "Hanna (irmã)"],
    theme: "gold",
    icon: Sparkles,
    status: "vivo",
  },
  {
    id: "samuel",
    name: "Samuel",
    title: "O Julgado pela Graça",
    description: "Filho de Orion, pai de Leoni, Regente do Último Véu. No Salão do Julgamento Final, o Rei do Medo o acusou de matar o próprio filho, abandonar os vivos e carregar o peso de milhares de mortes. Samuel não negou — mas recusou o julgamento. Coberto pelo Lótus Negro da Morte e pelo sangue de todos que perdeu, foi defendido pelo Justo Renovo, enviado pelo Pai da Eternidade. A balança parou no centro: nem culpado, nem inocente — além do julgamento.",
    appearance: "Olhar transformado — peso compreendido, não removido. Marcas de tudo que carregou. Olhos vermelhos mas com paz estranha.",
    power: "Absolutum",
    powerDescription: "A espada que jurou usar apenas contra o mal — mas usou para parar a dor do filho",
    aura: "Lótus Negro desfeito pela luz do Justo Renovo",
    relationships: ["Yasmim (parceira)", "Leoni (filho)", "Orion (pai)", "Kaed (juiz)", "Justo Renovo (defensor)"],
    theme: "flame",
    icon: Shield,
    status: "vivo",
  },
  {
    id: "yasmim",
    name: "Yasmim",
    title: "A que Sempre Soube",
    description: "Parceira de Samuel. Sempre soube a verdade sobre a Graça, mas precisava que Samuel a descobrisse por si mesmo. Seu amor é paciente e eterno.",
    appearance: "Rosto que se ilumina com verdade e ternura.",
    relationships: ["Samuel (parceiro)"],
    theme: "gold",
    icon: Heart,
    status: "vivo",
  },
  {
    id: "peyton",
    name: "Peyton",
    title: "A Voz da Graça",
    description: "Guardiã da Biblioteca do Primeiro Medo. Após séculos de silêncio, compreendeu que o medo existe para ser vencido — não pela força, não pela fuga, mas pela Graça que superabunda. Sua canção atravessa todas as dimensões.",
    appearance: "Sentada entre livros infinitos. Lágrimas de entendimento. Voz suave mas poderosa.",
    power: "A Canção da Graça",
    powerDescription: "Verdade que atravessa dimensões — desperta o que sempre esteve dentro de todos",
    aura: "Luz dourada que transforma medo em beleza",
    relationships: ["Biblioteca do Primeiro Medo (guardiã)"],
    theme: "gold",
    icon: Music,
    status: "guardião",
  },
  {
    id: "jason-jovem",
    name: "Jason (Jovem)",
    title: "O Músico Desperto",
    description: "Toca a Canção de Peyton sem nunca tê-la ouvido — porque a Graça está inscrita no coração. Entendeu que não precisa ser perfeito; o ponto é continuar.",
    appearance: "Jovem com violão. Dedos que sabem melodias que a mente não conhece.",
    relationships: ["Jayne (próxima)", "Herdeiros (família)"],
    theme: "gold",
    icon: Music,
    status: "vivo",
  },
  {
    id: "jason-guardiao",
    name: "Jason (Guardião)",
    title: "Guardião das Realidades",
    description: "Observa as linhas de todas as realidades no Salão das Realidades. A linha dourada brilha, e outras pequenas e frágeis começam a existir. Cuida de todas — da Terra, do Véu, das dimensões.",
    appearance: "Presença solene entre linhas brilhantes de realidades.",
    relationships: ["Todas as realidades (proteção)"],
    theme: "veil",
    icon: Eye,
    status: "guardião",
  },
  {
    id: "jayne",
    name: "Jayne",
    title: "A Cantora da Verdade",
    description: "Emocionada e intuitiva. Canta a Canção da Graça sem tê-la aprendido — reconhece que não é uma canção comum, mas verdade sobre o medo e a Graça.",
    appearance: "Expressão emocionada, voz que se junta à melodia do universo.",
    relationships: ["Jason jovem (próximo)", "Herdeiros (família)"],
    theme: "life",
    icon: Music,
    status: "vivo",
  },
  {
    id: "fenix",
    name: "Fênix Carmesim",
    title: "Espírito da Chama",
    description: "Gira ao redor de Samuel e Yasmim. Manifestação espiritual da Chama Primordial em forma de ave eterna.",
    appearance: "Ave de fogo carmesim e dourado, girando em espiral.",
    aura: "Fogo vivo carmesim",
    relationships: ["Samuel (vínculo)", "Chama Primordial (manifestação)"],
    theme: "flame",
    icon: Flame,
    status: "espírito",
  },
  {
    id: "tigre-veu",
    name: "Tigre do Véu",
    title: "Ancestral do Véu",
    description: "Observador ancestral. Antes carregava inquietação em seus olhos, mas após a Canção da Graça, há paz. Guardião silencioso entre dimensões.",
    appearance: "Olhos ancestrais agora em paz. Presença imponente e silenciosa.",
    aura: "Sombra roxa com brilho dourado nos olhos",
    relationships: ["O Véu (origem)", "Samuel e Yasmim (observa)"],
    theme: "veil",
    icon: Ghost,
    status: "espírito",
  },
  {
    id: "rei-medo",
    name: "Rei do Medo",
    title: "O Acusador Eterno",
    description: "A força antagonista primordial e acusador pessoal no Julgamento de Samuel. Não tem forma fixa — é a ausência de forma, o vazio que sorri, o medo que se tornou consciência. Reclamou o direito de acusar e apresentou quatro acusações contra Samuel: o assassinato do filho, a negligência com os aliados, o abandono dos vivos e o peso de milhares de mortes. Sempre se levantará, mas sempre cairá — porque a Graça já venceu.",
    appearance: "Não tem forma fixa — é a ausência de forma. Vazio que sorri. Das sombras que não existiam, emerge. Não anda — a distância simplesmente desaparece.",
    power: "Voz da Acusação",
    powerDescription: "Apresenta acusações em forma de visões — cada símbolo no ar é uma verdade distorcida pelo medo",
    aura: "Trevas que cedem à luz do Justo Renovo",
    relationships: ["Todos os herdeiros (antagonista)", "A Graça (oposição eterna)", "Samuel (acusado)", "Justo Renovo (silenciado por)"],
    theme: "veil",
    icon: Swords,
    status: "desconhecido",
  },
  {
    id: "kaed",
    name: "Kaed",
    title: "Juiz do Silêncio",
    description: "Juiz do Salão do Julgamento Final na Biblioteca do Primeiro Medo. Silhueta instável — ora humana, ora colossal. Fragmentos de catedrais em ruínas flutuam ao redor. Porta a Pena do Juiz Silencioso e a Balança do Destino. Após o julgamento de Samuel, recebeu do Justo Renovo dois livros sagrados para entregar a Peyton.",
    appearance: "Silhueta instável entre humano e colossal. Fragmentos de catedrais em ruínas flutuam ao redor. A Balança do Destino oscila atrás dele.",
    power: "Julgamento Absoluto",
    powerDescription: "A Balança do Destino pesa o contexto completo de uma alma — não apenas atos, mas motivações",
    aura: "Silêncio que pesa como gravidade",
    relationships: ["Samuel (julgado)", "Justo Renovo (recebeu os livros)", "Peyton (destinatária dos livros)", "Biblioteca do Primeiro Medo (domínio)"],
    theme: "veil",
    icon: Scale,
    status: "guardião",
  },
  {
    id: "justo-renovo",
    name: "Justo Renovo",
    title: "O Consolador",
    description: "Enviado pelo Pai da Eternidade para falar no julgamento de Samuel. Aparência simples — roupas modestas, rosto que poderia ser qualquer um. Olhos que contêm o começo de tudo. Não flutua, não impõe — apenas ESTÁ. Mostrou o contexto por trás de cada escolha de Samuel e entregou a Kaed dois livros sagrados: o Livro de Luz e o Livro de Sombra. Seu nome é como um respirar — o primeiro ar nos pulmões de uma vida nova.",
    appearance: "Roupas modestas, luminosas sem brilho próprio. Rosto comum que poderia ser todos. Olhos que contêm o começo de tudo.",
    power: "Graça do Justo",
    powerDescription: "Mostra o contexto completo — transforma acusações em compreensão. Silencia o medo com a verdade",
    aura: "Luz suave como o primeiro raio de sol depois da tempestade",
    relationships: ["Pai da Eternidade (enviado por)", "Samuel (defendido)", "Kaed (entregou os livros)", "Rei do Medo (silenciado)"],
    theme: "gold",
    icon: Sun,
    status: "guardião",
  },
];

// ─── DIMENSIONS ────────────────────────────────────

export const dimensions: Dimension[] = [
  {
    id: "trono",
    name: "Dimensão do Trono",
    subtitle: "O Trono da Morte",
    description: "Onde a Chama arde eternamente. Local do reencontro de Samuel e Yasmim. A luz que transforma e julga — não com culpa, mas com contexto.",
    climate: "Luz intensa, calor espiritual, silêncio sagrado",
    features: ["A Chama Eterna", "Portal de retorno", "Presença da Fênix Carmesim"],
    theme: "flame",
  },
  {
    id: "biblioteca",
    name: "Biblioteca do Primeiro Medo",
    subtitle: "Onde o Medo se Torna Lição",
    description: "Biblioteca infinita que guardava todos os medos do universo. Após a Canção de Peyton, as estantes sombrias ganham vida — flores brotam entre livros, luz entra por janelas que não existiam, e o silêncio pesado se transforma em paz.",
    climate: "Transformado: de sombrio e opressivo para sereno e florido",
    features: ["Livro de Luz — histórias de amor vencendo medo", "Livro de Sombra — momentos em que o medo quase venceu mas não venceu", "Estantes infinitas que florescem", "A Canção ecoa pelos corredores"],
    theme: "gold",
  },
  {
    id: "templo-aysha",
    name: "Templo de Aysha",
    subtitle: "Pátio Principal",
    description: "Ponto de reunião dos herdeiros. Não para batalha, mas para comunhão. Onde a Canção de Peyton é sentida por todos, e onde a verdade sobre a Graça desperta nos corações.",
    climate: "Noite quente, brisa suave, senso de comunidade",
    features: ["Pátio central de reunião", "Colina com vista panorâmica", "Círculo de herdeiros"],
    theme: "life",
  },
  {
    id: "deserto-aysha",
    name: "Deserto de Aysha",
    subtitle: "O Deserto Eterno",
    description: "Horizonte infinito onde Leoni e Aysha caminham juntos. Antes vazio e desolado, agora carrega esperança. O vento sopra areia, mas o deserto parece menos vazio — mais esperançoso.",
    climate: "Vento quente, areia dourada, horizonte infinito",
    features: ["Horizonte sem fim", "Caminho para próximas batalhas", "A esperança do próximo herdeiro"],
    theme: "flame",
  },
  {
    id: "dimensao-jason",
    name: "Dimensão de Jason",
    subtitle: "O Salão das Realidades",
    description: "Onde Jason (guardião) observa as linhas de todas as realidades. A linha dourada brilha forte, mas outras pequenas e frágeis começam a existir — cada uma precisando de cuidado.",
    climate: "Etéreo, linhas de luz flutuando no vazio",
    features: ["Linha dourada principal", "Linhas frágeis emergentes", "Visão panorâmica de todas as dimensões"],
    theme: "veil",
  },
  {
    id: "o-veu",
    name: "O Véu",
    subtitle: "A Fronteira Entre Mundos",
    description: "A barreira primordial entre dimensões. Fonte de poder e corrupção. De onde vêm as aberrações e onde a Graça precisa penetrar mais profundamente.",
    climate: "Névoa roxa, distorção temporal, ecos de outras realidades",
    features: ["Aberrações do Véu", "Portais dimensionais", "Energia primordial corrompida"],
    creatures: ["Aberração do Véu — sombra com olhos vermelhos, movimento distorcido"],
    theme: "veil",
  },
  {
    id: "dimensao-graca",
    name: "Dimensão da Graça",
    subtitle: "Onde a Canção Nasceu",
    description: "A fonte de toda a Graça. Não é um lugar físico — é uma verdade que permeia todas as realidades. A Canção de Peyton veio daqui, mesmo que ela não soubesse.",
    climate: "Luz dourada infinita, paz absoluta, silêncio que canta",
    features: ["Origem da Canção", "Fonte de renovação", "Verdade universal"],
    theme: "gold",
  },
];

// ─── POWERS ────────────────────────────────────────

export const powers: Power[] = [
  {
    id: "chama-primordial",
    name: "Chama Primordial",
    origin: "Herança espiritual ancestral",
    wielder: "Leoni",
    effect: "Purificação e destruição. Queima o que corrompe, preserva o que é verdadeiro.",
    visualForm: "Fogo dourado carmesim com faíscas de luz. Fluido e vivo.",
    cost: "Custo espiritual — cada uso consome parte da essência do portador",
    theme: "flame",
    icon: Flame,
  },
  {
    id: "vida-ancestral",
    name: "Vida Ancestral",
    origin: "Essência primordial da vida",
    wielder: "Hanna",
    effect: "Cura, restauração e renovação. Traz de volta o que foi corrompido à sua forma original.",
    visualForm: "Energia verde dourada que flui como água viva",
    cost: "Empatia profunda — absorve parte da dor que cura",
    theme: "life",
    icon: Heart,
  },
  {
    id: "cancao-graca",
    name: "A Canção da Graça",
    origin: "Verdade fundamental do universo, canalizada por Peyton",
    wielder: "Peyton (e todos que a ouvem)",
    effect: "Não é som — é verdade. Desperta o que sempre esteve dentro de todos. Transforma medo em compreensão, escuridão em beleza.",
    visualForm: "Não tem forma visual — é sentida. Mas onde ecoa, flores brotam e luz nasce.",
    cost: "Séculos de silêncio e compreensão do medo",
    theme: "gold",
    icon: Music,
  },
  {
    id: "corrupcao-medo",
    name: "Corrupção / O Medo",
    origin: "O Véu — a sombra entre dimensões",
    wielder: "Rei do Medo",
    effect: "Corrompe ambientes, distorce realidades, paralisa corações. Mas nunca definitivamente.",
    visualForm: "Sombras com olhos vermelhos, distorção do espaço, clima opressivo",
    cost: "Auto-destrutivo — o medo consome a si mesmo quando confrontado",
    theme: "veil",
    icon: Ghost,
  },
  {
    id: "guardiao-realidades",
    name: "Visão das Realidades",
    origin: "Dom ancestral dos guardiões",
    wielder: "Jason (Guardião)",
    effect: "Ver e cuidar de todas as linhas de realidade simultaneamente. Cada linha é uma dimensão que precisa de proteção.",
    visualForm: "Linhas douradas e frágeis flutuando no vazio etéreo",
    cost: "Solidão eterna — vigiar todas as realidades é um fardo que não se divide",
    theme: "veil",
    icon: Eye,
  },
  {
    id: "fenix-carmesim",
    name: "Espírito da Fênix",
    origin: "Manifestação da Chama em forma espiritual",
    wielder: "Fênix Carmesim (ligada a Samuel)",
    effect: "Renascimento, proteção espiritual, vínculo entre vivos e espíritos",
    visualForm: "Ave de fogo carmesim e dourado em espiral eterna",
    cost: "Ciclo eterno de morte e renascimento",
    theme: "flame",
    icon: Flame,
  },
  {
    id: "voz-acusacao",
    name: "Voz da Acusação",
    origin: "Poder primordial do Rei do Medo no Salão do Julgamento",
    wielder: "Rei do Medo",
    effect: "Apresenta acusações em forma de visões — imagens do passado distorcidas pelo medo, cada uma um símbolo flutuando no ar. Força o acusado a reviver seus piores momentos.",
    visualForm: "Símbolos surgem no ar — imagens vivas dos momentos mais dolorosos do acusado",
    cost: "Só funciona com verdades parciais — a verdade completa o destrói",
    theme: "veil",
    icon: Swords,
  },
  {
    id: "graca-justo",
    name: "Graça do Justo",
    origin: "Pai da Eternidade, canalizada pelo Justo Renovo",
    wielder: "Justo Renovo",
    effect: "Mostra o CONTEXTO por trás de cada escolha. Não defende com argumentos — revela o que estava por trás. Transforma acusações em compreensão. Silencia o medo com a verdade completa.",
    visualForm: "Luz suave que toma forma humana. Imagens do passado mostradas com amor — não como arma, mas como entendimento.",
    cost: "Nenhum — a Graça é gratuita. Sempre foi.",
    theme: "gold",
    icon: Sun,
  },
  {
    id: "julgamento-absoluto",
    name: "Julgamento Absoluto",
    origin: "Poder ancestral dos Juízes do Silêncio",
    wielder: "Kaed",
    effect: "A Balança do Destino pesa não apenas atos, mas o contexto completo. A Pena do Juiz registra o veredito final. Quando a balança para no centro — nem culpado nem inocente — a alma transcende o julgamento.",
    visualForm: "Balança dourada que oscila violentamente antes de encontrar equilíbrio perfeito",
    cost: "Solidão do juiz — carregar o peso de todos os vereditos",
    theme: "veil",
    icon: Scale,
  },
  {
    id: "lotus-negro",
    name: "Lótus Negro da Morte",
    origin: "Manifestação da culpa e do sacrifício",
    wielder: "Samuel (involuntário)",
    effect: "Flor negra feita de sombra e ausência que brota das mãos de quem carrega culpa por mortes. Cobre o portador em escuridão — o sangue de todos que morreram por suas escolhas escorre junto.",
    visualForm: "Flor negra que se expande dos punhos, cobrindo braços e peito. Sangue escorre sem ferida.",
    cost: "Auto-imposta — desaparece quando a culpa é compreendida, não removida",
    theme: "veil",
    icon: Flower2,
  },
];

// ─── TIMELINE ──────────────────────────────────────

export const timeline: TimelineEvent[] = [
  {
    id: "t1",
    era: "Era Primordial",
    title: "A Criação do Véu",
    description: "As forças primordiais — Vida, Chama e Corrupção — se manifestam. O Véu surge como fronteira entre dimensões, e com ele, o primeiro medo.",
    characters: [],
    theme: "veil",
  },
  {
    id: "t2",
    era: "Era Primordial",
    title: "Nascimento da Biblioteca",
    description: "A Biblioteca do Primeiro Medo é criada para conter e registrar todos os medos do universo. Peyton se torna sua guardiã eterna.",
    characters: ["Peyton"],
    theme: "gold",
  },
  {
    id: "t3",
    era: "Era dos Herdeiros",
    title: "O Despertar dos Herdeiros",
    description: "Os portadores de poderes primordiais surgem. Leoni recebe a Chama Primordial, Hanna a Vida Ancestral. A linhagem dos herdeiros começa.",
    characters: ["Leoni", "Hanna", "Yuna"],
    theme: "flame",
  },
  {
    id: "t4",
    era: "Era dos Herdeiros",
    title: "O Reinado do Medo",
    description: "O Rei do Medo se levanta pela primeira vez. Aberrações do Véu invadem as realidades. Os herdeiros são forçados a lutar.",
    characters: ["Rei do Medo"],
    theme: "veil",
  },
  {
    id: "t5",
    era: "Era da Guerra",
    title: "Séculos de Batalha",
    description: "Leoni passa séculos protegendo suas irmãs e lutando contra as forças do Véu. Sacrifícios são feitos. Heróis caem. Mas a luta continua.",
    characters: ["Leoni", "Hanna", "Yuna"],
    theme: "flame",
  },
  {
    id: "t5b",
    era: "Era da Guerra",
    title: "As Quatro Acusações",
    description: "O Rei do Medo reclama o direito de acusar Samuel no Salão do Julgamento Final. Apresenta quatro visões: o assassinato de Leoni com Absolutum, a negligência com os aliados caídos, o abandono dos vivos pelo Trono da Morte, e o peso de milhares de mortes.",
    characters: ["Rei do Medo", "Samuel", "Kaed"],
    theme: "veil",
  },
  {
    id: "t6",
    era: "Era da Guerra",
    title: "O Julgamento de Samuel",
    description: "Samuel recusa o julgamento — não por inocência, mas porque as acusações ignoram o contexto. Coberto pelo Lótus Negro da Morte e pelo sangue de todos que perdeu, reconhece sua culpa mas rejeita a condenação.",
    characters: ["Samuel", "Kaed", "Rei do Medo"],
    theme: "flame",
  },
  {
    id: "t6b",
    era: "Era da Guerra",
    title: "A Intervenção do Justo Renovo",
    description: "Todas as vozes se calam. Uma luz suave toma forma humana — o Justo Renovo, enviado pelo Pai da Eternidade. Ele mostra o contexto: Samuel criança sobrevivendo sozinho, segurando Leoni recém-nascido, a espada atravessando o filho por amor. A Balança para no centro. Nem culpado, nem inocente — além do julgamento.",
    characters: ["Justo Renovo", "Samuel", "Kaed", "Rei do Medo"],
    theme: "gold",
  },
  {
    id: "t6c",
    era: "Era da Guerra",
    title: "Os Dois Livros Sagrados",
    description: "O Justo Renovo entrega a Kaed dois livros para Peyton: o Livro de Luz — todas as vezes que o amor venceu o medo — e o Livro de Sombra — todas as vezes que o medo quase venceu, mas não venceu. A Biblioteca do Primeiro Medo os guardará.",
    characters: ["Justo Renovo", "Kaed", "Peyton"],
    theme: "gold",
  },
  {
    id: "t7",
    era: "Era da Graça",
    title: "A Canção de Peyton",
    description: "Após séculos de silêncio, Peyton compreende a verdade sobre o medo e canta pela primeira vez. A canção atravessa todas as dimensões. A Biblioteca do Primeiro Medo se transforma em beleza.",
    characters: ["Peyton"],
    theme: "gold",
  },
  {
    id: "t8",
    era: "Era da Graça",
    title: "O Despertar Universal",
    description: "A Canção alcança todos os seres. Uma criança sente paz no escuro. Um guerreiro encontra forças. Um casal se reconcilia. Um velho aceita o fim sorrindo.",
    characters: [],
    theme: "gold",
  },
  {
    id: "t9",
    era: "Era da Graça",
    title: "A Reunião dos Herdeiros",
    description: "Todos os herdeiros se reúnem no Templo de Aysha. Não para batalha — para comunhão. Jason toca a Canção sem conhecê-la. Jayne canta sem tê-la aprendido.",
    characters: ["Hanna", "Yuna", "Jayne", "Jason (Jovem)", "Leoni"],
    theme: "life",
  },
  {
    id: "t10",
    era: "Era da Graça",
    title: "A Esperança do Próximo Herdeiro",
    description: "Aysha guarda em segredo a gestação do próximo herdeiro. Leoni e Aysha caminham juntos pelo deserto eterno, prontos para a próxima batalha. O ciclo não é de morte — é de renovação.",
    characters: ["Aysha", "Leoni"],
    theme: "gold",
  },
  {
    id: "t11",
    era: "Eterno",
    title: "A Promessa Eterna",
    description: "O Rei do Medo se levantará de novo. Ele sempre se levantará. Mas cairá de novo. Porque a Graça não luta para vencer — a Graça já venceu. E só espera que todos vejam.",
    characters: ["Rei do Medo"],
    theme: "veil",
  },
];

// ─── THE SONG ──────────────────────────────────────

export const songOfGrace = {
  title: "A Canção da Graça",
  singer: "Peyton",
  verses: [
    "O medo só existe para ser vencido.",
    "Não pela força.",
    "Não pela fuga.",
    "Mas pela Graça que superabunda",
    "onde o medo pensava reinar.",
    "",
    "E no fim...",
    "o que resta não é o vazio do medo vencido.",
    "É a plenitude do amor que sempre esteve lá.",
    "Esperando.",
    "Apenas esperando.",
    "Para ser visto.",
  ],
  finalProphecy: [
    "O Rei do Medo se levantará de novo.",
    "Ele sempre se levantará.",
    "Mas cairá de novo.",
    "Porque a Graça não luta para vencer.",
    "A Graça já venceu.",
    "E só espera...",
    "que todos vejam.",
  ],
  source: "Dos Arquivos da Biblioteca do Primeiro Medo, anexado à Canção de Peyton",
};
