// Campaign episodes — chains scenes together with objectives + cinematic continuity.
// Each entry binds a scene ID (from vtt-scenes) to a narrative beat and the next episode.
import { vttScenes } from "./vtt-scenes";

export interface CampaignEpisode {
  id: string;                  // matches a sceneId
  index: number;               // 1..N (display)
  act: 1 | 2 | 3;
  title: string;
  subtitle: string;
  objective: string;           // current objective shown in HUD/post-battle
  nextObjective: string;       // teaser for what comes after victory
  nextEpisodeId?: string;      // sceneId to load on auto-continue (undefined = finale)
  rewardLine: string;          // narrative reward flavor
}

export const campaignEpisodes: CampaignEpisode[] = [
  {
    id: "biblioteca", index: 1, act: 1,
    title: "Episódio I — A Primeira Ruptura",
    subtitle: "Biblioteca do Primeiro Medo",
    objective: "Investigue os Ecos e contenha a presença do Véu.",
    nextObjective: "Atravessar a fenda dimensional rumo ao Trono.",
    nextEpisodeId: "trono",
    rewardLine: "A Nex Mortis sussurra. Ela reconheceu seu nome.",
  },
  {
    id: "trono", index: 2, act: 1,
    title: "Episódio II — O Trono Vazio",
    subtitle: "Dimensão do Trono",
    objective: "Derrote os guardiões do Trono e recupere a Âncora Dourada.",
    nextObjective: "Cruzar o Deserto até o Templo de Aysha.",
    nextEpisodeId: "deserto",
    rewardLine: "Você ouve a Canção da Graça pela primeira vez.",
  },
  {
    id: "deserto", index: 3, act: 2,
    title: "Episódio III — Travessia do Deserto",
    subtitle: "Deserto de Aysha",
    objective: "Sobreviva à tempestade e proteja o grupo da Corrupção.",
    nextObjective: "Selar o pacto com Aysha em seu Templo.",
    nextEpisodeId: "templo",
    rewardLine: "O calor restaurador de Aysha estabiliza o esquadrão.",
  },
  {
    id: "templo", index: 4, act: 2,
    title: "Episódio IV — O Pacto",
    subtitle: "Templo de Aysha",
    objective: "Vença o ritual e firme aliança com a Guardiã.",
    nextObjective: "Mergulhar no Véu e enfrentar o que se levanta.",
    nextEpisodeId: "veu",
    rewardLine: "Uma Bênção dourada permanece em sua aura.",
  },
  {
    id: "veu", index: 5, act: 3,
    title: "Episódio V — Sob o Véu",
    subtitle: "O Véu",
    objective: "Confronte o Rei do Medo em sua morada e impeça a Ruptura final.",
    nextObjective: "Selar o Véu — para sempre.",
    nextEpisodeId: "graca",
    rewardLine: "A Lâmina do Véu desperta. Você não é mais o mesmo.",
  },
  {
    id: "graca", index: 6, act: 3,
    title: "Episódio VI — Canção Final",
    subtitle: "Dimensão da Graça",
    objective: "Restaure a Graça e selai a fenda com a última Canção.",
    nextObjective: "—",
    nextEpisodeId: undefined,
    rewardLine: "A Graça responde. O ciclo se fecha. Por enquanto.",
  },
];

// Safety: only keep episodes whose scene exists.
const sceneIds = new Set(vttScenes.map((s) => s.id));
export const validEpisodes = campaignEpisodes.filter((e) => sceneIds.has(e.id));

export function getEpisode(sceneId: string | undefined): CampaignEpisode | undefined {
  if (!sceneId) return undefined;
  return validEpisodes.find((e) => e.id === sceneId);
}
