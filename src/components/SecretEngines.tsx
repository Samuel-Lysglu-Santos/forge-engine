import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Fingerprint, Camera, Heart, ChevronDown, ChevronUp,
  Palette, Eye, Layers, Focus, Move, Clapperboard,
  Smile, Frown, Flame, Snowflake, Zap, Music, Shirt,
  Ruler, ImageIcon, Copy, Check,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

/* ── STYLE DNA ENGINE v2 ─────────────────────────────── */

const styleDnaProfiles = [
  { label: "Paleta Primária", colors: ["hsl(15 85% 55%)", "hsl(45 90% 60%)", "hsl(0 70% 45%)", "hsl(240 10% 8%)"], desc: "Chama, Ouro, Carmesim, Profundo" },
  { label: "Paleta Espiritual", colors: ["hsl(270 50% 35%)", "hsl(80 60% 50%)", "hsl(280 60% 50%)", "hsl(90 70% 60%)"], desc: "Véu, Vida, Brilho Véu, Brilho Vida" },
];

const styleRules = [
  { rule: "Line Weight", value: "Fino para personagens, grosso para sombras", pct: 92 },
  { rule: "Shading Style", value: "Cel-shading com gradiente suave", pct: 88 },
  { rule: "Eye Detail", value: "Alta complexidade com reflexo de chama/aura", pct: 95 },
  { rule: "Clothing Folds", value: "Realismo moderado, estilizado", pct: 85 },
  { rule: "Background Depth", value: "3+ camadas de parallax atmosférico", pct: 90 },
];

const proportionRules = [
  { label: "Personagens", ratio: "9:16", desc: "Vertical — capas, posters, reels, cenas cinematográficas", icon: Ruler },
  { label: "Mapas & Mundos", ratio: "16:9", desc: "Horizontal — paisagens, dimensões, reinos, panorâmicas", icon: ImageIcon },
];

const clothingStyles = [
  { personality: "Líder", style: "Moderno Tático", example: "Casaco técnico, luvas, botas funcionais", color: "hsl(var(--flame))" },
  { personality: "Espiritual", style: "Leve Místico", example: "Tecidos fluidos, símbolos espirituais, aparência calma", color: "hsl(var(--gold))" },
  { personality: "Rebelde", style: "Streetwear Sobrenatural", example: "Jaqueta moderna, roupas urbanas, detalhes sobrenaturais", color: "hsl(var(--veil))" },
  { personality: "Observador", style: "Minimalista Elegante", example: "Linhas limpas, tons neutros, presença discreta", color: "hsl(var(--life))" },
  { personality: "Combatente", style: "Híbrido Moderno", example: "Armadura leve estilizada, funcional e estético", color: "hsl(var(--flame))" },
];

const CopyBlock = ({ text, borderClass }: { text: string; borderClass: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group">
      <pre className={`bg-deep rounded-lg p-3 pr-10 border ${borderClass} text-[10px] text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed`}>
        {text}
      </pre>
      <button
        onClick={(e) => { e.stopPropagation(); handleCopy(); }}
        className="absolute top-2 right-2 p-1.5 rounded-md bg-muted/80 border border-border opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface-hover"
        title="Copiar prompt"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-life" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
      </button>
    </div>
  );
};

const StyleDNAContent = () => (
  <div className="space-y-5">
    <Tabs defaultValue="palettes">
      <TabsList className="bg-deep border border-border">
        <TabsTrigger value="palettes" className="font-display text-xs data-[state=active]:text-gold">Paletas</TabsTrigger>
        <TabsTrigger value="proportions" className="font-display text-xs data-[state=active]:text-gold">Proporções</TabsTrigger>
        <TabsTrigger value="clothing" className="font-display text-xs data-[state=active]:text-gold">Figurino</TabsTrigger>
        <TabsTrigger value="rules" className="font-display text-xs data-[state=active]:text-gold">Regras</TabsTrigger>
        <TabsTrigger value="prompt" className="font-display text-xs data-[state=active]:text-gold">Prompt Base</TabsTrigger>
      </TabsList>

      {/* Palettes tab */}
      <TabsContent value="palettes">
        <div className="mt-3">
          <h5 className="font-display text-xs font-bold text-gold mb-3">🎨 PALETAS REGISTRADAS</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {styleDnaProfiles.map((p) => (
              <div key={p.label} className="bg-muted rounded-lg p-3 border border-border">
                <p className="text-xs font-display font-semibold text-foreground mb-2">{p.label}</p>
                <div className="flex gap-2 mb-1.5">
                  {p.colors.map((c, i) => (
                    <div key={i} className="w-8 h-8 rounded-md border border-border" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </TabsContent>

      {/* Proportions tab */}
      <TabsContent value="proportions">
        <div className="space-y-3 mt-3">
          <h5 className="font-display text-xs font-bold text-gold mb-3">📐 PROPORÇÕES PADRÃO</h5>
          {proportionRules.map((p, i) => (
            <motion.div
              key={p.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-muted rounded-lg p-4 border border-border flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-md bg-gold/10 flex items-center justify-center shrink-0">
                <p.icon className="w-5 h-5 text-gold" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-display font-bold text-foreground">{p.label}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-display font-bold bg-flame/10 text-flame border border-flame/20">
                    {p.ratio}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground">{p.desc}</p>
              </div>
            </motion.div>
          ))}
          <div className="bg-muted rounded-lg p-3 border border-gold/20 mt-2">
            <p className="text-[10px] text-muted-foreground italic">
              <span className="text-gold font-bold">Regra:</span> Sempre incluir{" "}
              <code className="text-[9px] bg-deep px-1 py-0.5 rounded">vertical/horizontal composition, aspect ratio</code>{" "}
              e <code className="text-[9px] bg-deep px-1 py-0.5 rounded">full character portrait</code> nos prompts.
            </p>
          </div>
        </div>
      </TabsContent>

      {/* Clothing tab */}
      <TabsContent value="clothing">
        <div className="space-y-3 mt-3">
          <h5 className="font-display text-xs font-bold text-gold mb-3">
            <Shirt className="w-3.5 h-3.5 inline mr-1.5" />
            DESIGN DE FIGURINO — ROUPA = PERSONALIDADE + FUNÇÃO
          </h5>
          <p className="text-[10px] text-muted-foreground mb-2">
            Cada figurino nasce de três fatores: <span className="text-gold font-semibold">personalidade</span>,{" "}
            <span className="text-gold font-semibold">função na história</span> e{" "}
            <span className="text-gold font-semibold">ambiente onde vive</span>.
          </p>
          <div className="space-y-2">
            {clothingStyles.map((c, i) => (
              <motion.div
                key={c.personality}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-muted rounded-lg p-3 border border-border flex items-center gap-3"
              >
                <div className="w-1 h-10 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-display font-bold text-foreground">{c.personality}</span>
                    <span className="text-[10px] text-gold font-display">→ {c.style}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">{c.example}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </TabsContent>

      {/* Style rules tab */}
      <TabsContent value="rules">
        <div className="mt-3">
          <h5 className="font-display text-xs font-bold text-gold mb-3">📐 REGRAS DE ESTILO</h5>
          <div className="space-y-2.5">
            {styleRules.map((r) => (
              <div key={r.rule} className="bg-muted rounded-lg p-3 border border-border">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-display font-semibold text-foreground">{r.rule}</span>
                  <span className="text-[10px] font-display font-bold text-gold">{r.pct}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-deep overflow-hidden mb-1.5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${r.pct}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: "var(--gradient-flame)" }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">{r.value}</p>
              </div>
            ))}
          </div>
        </div>
      </TabsContent>

      {/* Prompt Base tab */}
      <TabsContent value="prompt">
        <div className="space-y-4 mt-3">
          <div>
            <h5 className="font-display text-xs font-bold text-gold mb-2">✅ PROMPT POSITIVO UNIVERSAL</h5>
            <CopyBlock
              borderClass="border-gold/20"
              text={`(masterpiece:3.0), best quality, ultra-detailed,\ntrue 16k resolution,\ncinematic dark anime realism,\nmodern anime character design,\ndark fantasy aesthetic,\nvertical composition,\n9:16 aspect ratio,\nfull character portrait,\ndramatic lighting,\nunreal engine 5 cinematic lighting,\nanime artbook illustration`}
            />
          </div>
          <div>
            <h5 className="font-display text-xs font-bold text-flame mb-2">❌ PROMPT NEGATIVO PADRÃO</h5>
            <CopyBlock
              borderClass="border-flame/20"
              text={`low quality, worst quality,\nbad anatomy, extra arms, extra fingers,\ndeformed hands, blurry, grainy,\nduplicate body, mutated limbs,\nbad proportions,\ncartoon childish style`}
            />
          </div>
          <div className="bg-muted rounded-lg p-3 border border-border">
            <h5 className="font-display text-[10px] font-bold text-gold mb-2">⚡ PIPELINE DE GERAÇÃO</h5>
            <div className="flex flex-wrap items-center gap-1">
              {["CHARACTER DATA", "STYLE SYSTEM", "CLOTHING DESIGN", "PROMPT ENGINE", "VISUAL ENGINE", "ANIMATION ENGINE", "VFX ENGINE"].map((step, i) => (
                <div key={step} className="flex items-center">
                  <span className="px-2 py-1 rounded text-[9px] font-display font-semibold bg-deep text-muted-foreground border border-border">
                    {step}
                  </span>
                  {i < 6 && <span className="text-gold mx-1 text-[10px]">→</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </TabsContent>
    </Tabs>

    {/* DNA fingerprint */}
    <div className="bg-muted rounded-lg p-4 border border-gold/20">
      <div className="flex items-center gap-2 mb-2">
        <Fingerprint className="w-4 h-4 text-gold" />
        <span className="font-display text-xs font-bold text-gold">DNA VISUAL HASH — v2</span>
      </div>
      <code className="text-[10px] text-muted-foreground font-mono block break-all">
        LYSGLU::DNA::v4.2::style_system_v2::9_16_portrait::16_9_landscape::clothing_personality::flame_cel_shading::parallax_3L::eye_complex_95::fold_moderate::ue5_lighting
      </code>
      <p className="text-[10px] text-muted-foreground mt-2 italic">
        Style System v2 — Proporções, figurino e prompt base padronizados para consistência profissional.
      </p>
    </div>
  </div>
);

/* ── CINEMATOGRAPHY ENGINE ────────────────────────────── */

const shotTypes = [
  { name: "Extreme Close-Up", icon: Eye, desc: "Olhos, detalhes de poder, emoção intensa", usage: "Revelações, ativação de poder" },
  { name: "Medium Shot", icon: Focus, desc: "Personagem do peito pra cima, diálogos", usage: "Conversas, momentos dramáticos" },
  { name: "Wide Shot", icon: Layers, desc: "Personagem no ambiente, escala e contexto", usage: "Entrada em cenário, batalhas" },
  { name: "Tracking Shot", icon: Move, desc: "Câmera acompanha movimento do personagem", usage: "Perseguições, treinos, explorações" },
  { name: "Overhead / Crane", icon: Clapperboard, desc: "Visão aérea dramática, revelação de escala", usage: "Fins de ato, panorâmicas épicas" },
];

const lightingPresets = [
  { name: "Chama Noturna", desc: "Luz quente de fogo contra escuridão profunda", mood: "Tensão mística", color: "hsl(15 85% 55%)" },
  { name: "Graça Dourada", desc: "Luz suave dourada envolvente, sem sombras duras", mood: "Esperança, redenção", color: "hsl(45 90% 60%)" },
  { name: "Véu Corrompido", desc: "Luz roxa fria com distorções nas bordas", mood: "Horror cósmico, medo", color: "hsl(270 50% 35%)" },
  { name: "Vida Ancestral", desc: "Verde luminoso orgânico, partículas flutuantes", mood: "Cura, natureza sagrada", color: "hsl(80 60% 50%)" },
];

const CinematographyContent = () => (
  <div className="space-y-5">
    <Tabs defaultValue="shots">
      <TabsList className="bg-deep border border-border">
        <TabsTrigger value="shots" className="font-display text-xs data-[state=active]:text-gold">Planos</TabsTrigger>
        <TabsTrigger value="lighting" className="font-display text-xs data-[state=active]:text-gold">Iluminação</TabsTrigger>
        <TabsTrigger value="rules" className="font-display text-xs data-[state=active]:text-gold">Regras</TabsTrigger>
      </TabsList>

      <TabsContent value="shots">
        <div className="space-y-2.5 mt-3">
          {shotTypes.map((shot, i) => (
            <motion.div
              key={shot.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-start gap-3 bg-muted rounded-lg p-3 border border-border group hover:border-gold/30 transition-colors"
            >
              <div className="w-9 h-9 rounded-md bg-gold/10 flex items-center justify-center shrink-0">
                <shot.icon className="w-4 h-4 text-gold" />
              </div>
              <div>
                <p className="text-xs font-display font-bold text-foreground">{shot.name}</p>
                <p className="text-[10px] text-muted-foreground">{shot.desc}</p>
                <p className="text-[10px] text-gold/70 mt-0.5">Uso: {shot.usage}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="lighting">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          {lightingPresets.map((preset, i) => (
            <motion.div
              key={preset.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-muted rounded-lg p-3 border border-border overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-30" style={{ backgroundColor: preset.color }} />
              <div className="relative">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.color }} />
                  <p className="text-xs font-display font-bold text-foreground">{preset.name}</p>
                </div>
                <p className="text-[10px] text-muted-foreground">{preset.desc}</p>
                <p className="text-[10px] text-gold/70 mt-1">Mood: {preset.mood}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </TabsContent>

      <TabsContent value="rules">
        <div className="space-y-2 mt-3">
          {[
            "Nunca cortar no meio de uma expressão facial — esperar o beat emocional",
            "Usar regra dos terços com personagem deslocado para criar tensão",
            "Profundidade de campo rasa em close-ups emocionais, ampla em wide shots épicos",
            "Transições por elemento visual: chama → próxima cena com luz quente",
            "Mínimo 3 ângulos por cena de diálogo importante",
            "Câmera estática para momentos de paz; câmera instável para caos/medo",
          ].map((rule, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-start gap-2 text-[11px] text-muted-foreground"
            >
              <span className="text-gold font-bold mt-0.5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
              <span>{rule}</span>
            </motion.div>
          ))}
        </div>
      </TabsContent>
    </Tabs>
  </div>
);

/* ── EMOTION ENGINE ───────────────────────────────────── */

const emotionProfiles = [
  { name: "Tensão", icon: Zap, color: "hsl(var(--flame))", techniques: ["Câmera apertada", "Silêncio antes do impacto", "Sombras dominantes"], music: "Cordas dissonantes, baixo contínuo" },
  { name: "Esperança", icon: Flame, color: "hsl(var(--gold))", techniques: ["Luz crescente", "Plano aberto no horizonte", "Sorriso sutil"], music: "Piano suave, cordas ascendentes" },
  { name: "Medo Cósmico", icon: Frown, color: "hsl(var(--veil))", techniques: ["Distorção visual", "Ângulo holandês", "Eco de voz"], music: "Drones graves, sons reversos" },
  { name: "Amor / Conexão", icon: Heart, color: "hsl(var(--life))", techniques: ["Foco suave", "Luz quente lateral", "Respiração sincronizada"], music: "Voz feminina etérea, harpa" },
  { name: "Tristeza", icon: Snowflake, color: "hsl(210 30% 50%)", techniques: ["Chuva/neve", "Cores dessaturadas", "Personagem pequeno no frame"], music: "Piano solo, violino legato" },
  { name: "Êxtase / Poder", icon: Smile, color: "hsl(var(--flame-glow))", techniques: ["Explosão de luz", "Speed lines", "Câmera girando"], music: "Percussão épica, coro crescente" },
];

const EmotionContent = () => {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="space-y-5">
      <p className="text-[11px] text-muted-foreground">
        O Emotion Engine analisa cada cena e aplica automaticamente técnicas visuais, sonoras e narrativas para maximizar impacto emocional.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {emotionProfiles.map((em, i) => (
          <motion.div
            key={em.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            onClick={() => setActive(active === i ? null : i)}
            className={`cursor-pointer rounded-lg p-3 border transition-all ${
              active === i
                ? "border-gold/50 bg-surface shadow-[var(--shadow-gold)]"
                : "border-border bg-muted hover:border-gold/20"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <em.icon className="w-4 h-4" style={{ color: em.color }} />
              <span className="font-display text-xs font-bold text-foreground">{em.name}</span>
            </div>
            <div className="flex gap-1 mb-1">
              {[1, 2, 3, 4, 5].map((bar) => (
                <div
                  key={bar}
                  className="h-1 flex-1 rounded-full"
                  style={{
                    backgroundColor: bar <= 3 + (i % 3) ? em.color : "hsl(var(--border))",
                    opacity: bar <= 3 + (i % 3) ? 0.8 : 0.3,
                  }}
                />
              ))}
            </div>
            <p className="text-[10px] text-muted-foreground">
              {em.techniques[0]}
            </p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {active !== null && (
          <motion.div
            key={active}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-muted rounded-lg p-4 border border-gold/20 space-y-3">
              <div className="flex items-center gap-2">
                {(() => { const Icon = emotionProfiles[active].icon; return <Icon className="w-5 h-5" style={{ color: emotionProfiles[active].color }} />; })()}
                <h5 className="font-display text-sm font-bold text-foreground">
                  {emotionProfiles[active].name} — Detalhes
                </h5>
              </div>

              <div>
                <p className="text-[10px] font-display font-bold text-gold mb-1.5">TÉCNICAS VISUAIS</p>
                <ul className="space-y-1">
                  {emotionProfiles[active].techniques.map((t) => (
                    <li key={t} className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-gold opacity-60" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[10px] font-display font-bold text-gold mb-1">🎵 TRILHA SONORA</p>
                <p className="text-[11px] text-muted-foreground">{emotionProfiles[active].music}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emotion flow diagram */}
      <div className="bg-muted rounded-lg p-4 border border-border">
        <p className="text-[10px] font-display font-bold text-gold mb-2">FLUXO DE EMOÇÃO POR CENA</p>
        <div className="flex items-end gap-1 h-12">
          {[30, 45, 60, 50, 80, 95, 70, 40, 55, 75, 90, 100, 85, 60, 35].map((v, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${v}%` }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              className="flex-1 rounded-t"
              style={{
                background: v > 80
                  ? "var(--gradient-flame)"
                  : v > 55
                  ? "hsl(var(--gold) / 0.6)"
                  : "hsl(var(--muted-foreground) / 0.3)",
              }}
            />
          ))}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[9px] text-muted-foreground">Início</span>
          <span className="text-[9px] text-muted-foreground">Clímax</span>
          <span className="text-[9px] text-muted-foreground">Resolução</span>
        </div>
      </div>
    </div>
  );
};

/* ── MAIN COMPONENT ───────────────────────────────────── */

const engines = [
  {
    icon: Fingerprint,
    title: "STYLE DNA ENGINE",
    desc: "Style System v2 — Proporções, figurino, paletas e prompt base padronizados. Studio Grade.",
    status: "v4.2",
    content: <StyleDNAContent />,
  },
  {
    icon: Camera,
    title: "CINEMATOGRAPHY ENGINE",
    desc: "Simula direção de câmera de cinema — planos, ângulos, iluminação e transições.",
    status: "v4",
    content: <CinematographyContent />,
  },
  {
    icon: Heart,
    title: "EMOTION ENGINE",
    desc: "Garante impacto emocional em cada cena — técnicas visuais, sonoras e narrativas.",
    status: "v4",
    content: <EmotionContent />,
  },
];

const SecretEngines = () => {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {engines.map((s, i) => (
          <motion.div
            key={s.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.1 }}
            onClick={() => setExpanded(expanded === i ? null : i)}
            className={`relative border rounded-lg p-5 bg-card overflow-hidden group cursor-pointer transition-all ${
              expanded === i
                ? "border-gold/40 shadow-[var(--shadow-gold)]"
                : "border-gold/10 hover:border-gold/30"
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-deep/50 pointer-events-none" />

            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded text-[10px] font-display font-bold bg-gold/10 text-gold border border-gold/20">
                {s.status}
              </span>
              {expanded === i ? (
                <ChevronUp className="w-3.5 h-3.5 text-gold" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </div>

            <s.icon className="w-8 h-8 text-gold/50 mb-3 group-hover:text-gold transition-colors relative" />
            <h4 className="font-display font-bold text-sm text-gold/70 group-hover:text-gold transition-colors mb-1 relative">
              {s.title}
            </h4>
            <p className="text-xs text-muted-foreground relative">{s.desc}</p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {expanded !== null && (
          <motion.div
            key={expanded}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="bg-card border border-gold/20 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                {(() => { const Icon = engines[expanded].icon; return <Icon className="w-5 h-5 text-gold" />; })()}
                <h3 className="font-display text-base font-bold text-gold">
                  {engines[expanded].title}
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-display font-bold bg-gold/10 text-gold border border-gold/20 ml-auto">
                  ATIVO
                </span>
              </div>
              {engines[expanded].content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SecretEngines;
