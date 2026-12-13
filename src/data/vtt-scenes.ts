import bibliotecaImg from "@/assets/dimensions/biblioteca-primeiro-medo.webp";
import desertoImg from "@/assets/dimensions/deserto-eterno.webp";
import gracaImg from "@/assets/dimensions/dimensao-graca.webp";
import jasonImg from "@/assets/dimensions/dimensao-jason.webp";
import tronoImg from "@/assets/dimensions/dimensao-trono.webp";
import veuImg from "@/assets/dimensions/o-veu.webp";
import temploImg from "@/assets/dimensions/templo-aysha.webp";

export interface VTTScene {
  id: string;
  name: string;
  theme: "flame" | "life" | "veil" | "gold";
  imageUrl: string;
}

export const vttScenes: VTTScene[] = [
  { id: "biblioteca", name: "Biblioteca do Primeiro Medo", theme: "veil", imageUrl: bibliotecaImg },
  { id: "trono", name: "Dimensão do Trono", theme: "gold", imageUrl: tronoImg },
  { id: "deserto", name: "Deserto de Aysha", theme: "gold", imageUrl: desertoImg },
  { id: "templo", name: "Templo de Aysha", theme: "gold", imageUrl: temploImg },
  { id: "veu", name: "O Véu", theme: "veil", imageUrl: veuImg },
  { id: "jason", name: "Dimensão de Jason", theme: "flame", imageUrl: jasonImg },
  { id: "graca", name: "Dimensão da Graça", theme: "life", imageUrl: gracaImg },
];
