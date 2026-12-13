# LYSGLU RPG — Bíblia & Manual Técnico

> Documento mestre que unifica **lore**, **mecânica de RPG**, **identidade visual** e **arquitetura técnica** do universo Lysglu — Herança do Véu.
> Versão 1.0 — gerado a partir do estado atual do projeto.

---

## 1. Cosmologia

O universo Lysglu se sustenta em três forças primordiais e uma corrupção:

| Força | Símbolo | Cor canônica | Manifestação |
|---|---|---|---|
| **Vida** | folha + raiz dourada | verde + dourado | Renovação, cura, crescimento ancestral |
| **Chama** | brasa carmesim | carmesim + dourado | Purificação, julgamento, fogo divino |
| **Véu** | rasgo violeta | roxo + abismo | Limite entre dimensões, mistério |
| **Corrupção** | mancha viscosa | violeta apagado | Quando o Véu invade Vida e Chama |
| **Canção da Graça** | nota dourada | ouro + marfim | Verdade que atravessa todas as dimensões |

A **Canção da Graça** é a meta-mecânica narrativa: ela cura, inspira e revela — e custa "séculos de compreensão".

---

## 2. Entidades Supremas

- **Pai da Eternidade** — origem de toda Vida; voz silenciosa que sustenta a Canção.
- **Justo Renovo** — encarnação da Justiça; equilibra a balança quando Samuel é julgado.
- **Rei do Medo** — *"O que sempre se levanta"*; arquétipo do terror cósmico, antagonista principal.

---

## 3. As 7 Dimensões

| # | Dimensão | Tema | Asset | Descrição curta |
|---|---|---|---|---|
| 1 | Biblioteca do Primeiro Medo | Véu | `dimensions/biblioteca-primeiro-medo.jpg` | Onde nasceu o medo arquivado em livros vivos |
| 2 | Dimensão do Trono | Ouro | `dimensions/dimensao-trono.jpg` | Sede da Justiça e do Renovo |
| 3 | Deserto de Aysha | Ouro | `dimensions/deserto-eterno.jpg` | Dunas eternas, calor restaurador |
| 4 | Templo de Aysha | Ouro | `dimensions/templo-aysha.jpg` | Santuário da guardiã |
| 5 | O Véu | Véu | `dimensions/o-veu.jpg` | A própria membrana cósmica |
| 6 | Dimensão de Jason | Chama | `dimensions/dimensao-jason.jpg` | Forja de Chama, julgamentos pessoais |
| 7 | Dimensão da Graça | Vida | `dimensions/dimensao-graca.jpg` | Refúgio luminoso, fonte da Canção |

Cada cenário pode ser carregado como **background do mapa** no VTT (`/vtt` → seletor "Cenário" no toolbar).

---

## 4. Personagens Canônicos (resumo VTT)

| ID | Nome | Tema | HP | Habilidade-marca |
|---|---|---|---|---|
| `leoni` | Leoni — Portador da Chama Primordial | Chama | 85 | Explosão Primordial (5m, 3d6) |
| `aysha` | Aysha — Guardiã do Deserto Eterno | Ouro | 70 | Tempestade do Deserto (6m, 2d8) |
| `hanna` | Hanna — Portadora da Vida Ancestral | Vida | 60 | Cura Ancestral (3m, 3d8+4) |
| `peyton` | Peyton — A Voz da Graça | Ouro | 50 | Canção da Graça (9m, 4d6) |
| `rei-medo` | Rei do Medo — O que Sempre se Levanta | Véu | 150 | Garras da Sombra (2m, 3d8+5) |

Retratos canônicos em `src/assets/characters/*-card.jpg` — usados como **token 2D circular** no mapa.

---

## 5. As 7 Âncoras do Destino

Artefatos que prendem a história à realidade. Cada Âncora vincula um **portador** a uma **dimensão**:

1. **Livro de Luz** — Peyton — Dimensão da Graça
2. **Livro de Sombra** — ? — Biblioteca do Primeiro Medo
3. **Espada da Chama** — Leoni — Dimensão de Jason
4. **Coroa do Deserto** — Aysha — Templo de Aysha
5. **Cálice da Vida** — Hanna — Dimensão da Graça
6. **Trono Vazio** — Justo Renovo — Dimensão do Trono
7. **Fragmento do Véu** — Rei do Medo — O Véu

---

## 6. Sistema de Regras

### Atributos (D20-like)
Força, Destreza, Constituição, Inteligência, Sabedoria, Carisma — valor 8–20, modificador `(valor-10)/2`.

### Iniciativa
`1d20 + mod(Destreza)` — VTT já implementa em `TurnTracker`.

### Habilidades
Cada habilidade tem `range` (em metros), `dice` (notação `XdY±Z`), `cost` (essência ou —), `theme` (chama/vida/véu/ouro).

### Métricas narrativas (Emotion Engine)
Cada token carrega 3 estados 0–100:
- **Fear** — corrupção do Véu invadindo a mente.
- **Grace** — proximidade da Canção.
- **Corruption** — manchas físicas do Véu.

Tier `>70` muda o anel do token (`fearful` vermelho, `graceful` dourado, `corrupted` violeta).

### Relógio de Tensão (0–12)
Mestre avança no Hub. Em 12, o Véu se rompe — evento mundial.

### Pistas Core / Elite
- **Core** (verde): sem ela a história trava.
- **Elite** (roxa): expande, conecta, recompensa investigação.
Validação automática da "Regra das Três Pistas" no `CampaignHub`.

---

## 7. Bestiário e Aliados

- **Aliados-base:** Leoni, Aysha, Hanna, Peyton, Samuel, Jason.
- **Antagonista principal:** Rei do Medo (boss recorrente — "sempre se levanta").
- **Aliados ocultos:** Justo Renovo (só em momentos de julgamento).
- Lista completa em `src/data/lore.ts` (15 personagens).

---

## 8. Manual do Mestre

1. Escolha cenário (toolbar do `/vtt`).
2. Posicione tokens — arrastando do `ImportPanel` ou usando os já carregados.
3. Inicie combate (`Iniciar Combate` no `TurnTracker`) — Espaço avança turno.
4. Use **paredes** (`WallEditor`) e **fog** para suspense.
5. Dispare **cutscenes** (ícone Filme) nos beats narrativos.
6. Revele **pistas** no `CampaignHub` (tecla `H`) e mova o **Relógio de Tensão**.
7. Sessão é **persistida** automaticamente; botão `RotateCcw` reseta tudo.

Atalhos:
- `Espaço` — próximo turno
- `H` — abrir/fechar Dossiê
- `Esc` — cancelar mira / fechar overlays

---

## 9. Arquitetura Técnica

### Stack
- React 18 + Vite 5 + TypeScript 5 + Tailwind v3
- Canvas 2D para o mapa, `framer-motion` para overlays
- `localStorage` versionado (`lysglu:v1:*`) via `usePersistedState`

### Estrutura de pastas
```
src/
  pages/          # Index, Bible, VTT, NotFound
  data/
    lore.ts             # Personagens, dimensões, poderes (Bíblia)
    vtt-characters.ts   # Tokens jogáveis (com retratos)
    vtt-scenes.ts       # 7 cenários canônicos (background do mapa)
    vtt-walls.ts        # Tipos + raycasting
    campaign-clues.ts   # Pistas iniciais do Dossiê
  engines/
    index.ts            # Style DNA, Cinematography, Emotion, Dialogue
  components/vtt/
    SplashScreen, MapCanvas, VTTLayout,
    BottomDrawer, CharacterSheet, MovePanel,
    DiceRoller, ActionLog,
    ImportPanel, VoicePanel, SoundboardPanel,
    TurnTracker, WallEditor,
    CutsceneOverlay, CampaignHub
  hooks/
    usePersistedState.ts
```

### Motores (`src/engines/index.ts`)
| Motor | Função | API |
|---|---|---|
| **Style DNA** | Prompts visuais por tema | `getStyleDNA(theme)` |
| **Cinematography** | Presets de câmera | `cinematography[preset]` |
| **Emotion Engine** | Estado emocional do token | `classifyEmotion`, `emotionRingColor` |
| **Dialogue Agent** | Construção de prompt RAG | `buildDialoguePrompt(ctx, line)` |

### Fluxo de dados do VTT
```
vtt-characters.ts ──┐
vtt-scenes.ts   ───┤
vtt-walls.ts    ───┼──► VTTLayout (estado + persistência)
campaign-clues  ───┤        │
engines/        ───┘        ▼
                          MapCanvas (render canvas 2D)
                          BottomDrawer / TurnTracker / CampaignHub
```

### Persistência
Chave `lysglu:v1:<slot>` em `localStorage`. Slots ativos: `tokens`, `walls`, `sceneId`. Reset via toolbar (ícone ↺).

---

## 10. Roadmap

### Concluído
- Fases 1–7: splash, mapa, movimento, ficha, dados, importação, voz, mock servidor.
- Fases 8–13: turnos & iniciativa, fog, paredes, cutscenes, soundboard, Dossiê do Véu, conexão Lore.
- **Esta iteração**: tokens 2D canônicos, backgrounds das 7 dimensões, motores TS, persistência, doc mestre.

### Próximas iterações
- **Fase 14** — Multiplayer real via Lovable Cloud (Realtime + RLS).
- **Fase 15** — Dialogue Agent ligado ao Lovable AI Gateway (NPCs falantes).
- **Fase 16** — Editor visual de cenários (drag & drop de assets).
- **Fase 17** — Exportar Dossiê / sessão como PDF.
- **Fase 18** — Progressão (XP, níveis, Âncoras desbloqueáveis).

---

*Lysglu RPG — Herança do Véu. "O Medo sempre se levanta — mas a Graça canta mais alto."*
