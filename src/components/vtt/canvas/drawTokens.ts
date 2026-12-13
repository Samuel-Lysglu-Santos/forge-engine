import type { VTTCharacter } from "@/data/vtt-characters";
import { CELL, getCachedImage } from "./imageCache";

export type AnimPos = { x: number; y: number; targetX: number; targetY: number };
export type AnimMap = Record<string, AnimPos>;

const themeColor: Record<string, string> = {
  flame: "hsl(15, 85%, 60%)",
  life: "hsl(80, 60%, 55%)",
  veil: "hsl(285, 70%, 60%)",
  gold: "hsl(45, 90%, 60%)",
};

export function syncTokenPositions(tokens: VTTCharacter[], anim: AnimMap) {
  for (const token of tokens) {
    const tx = token.gridX * CELL + CELL / 2;
    const ty = token.gridY * CELL + CELL / 2;
    const pos = anim[token.id];
    if (!pos) anim[token.id] = { x: tx, y: ty, targetX: tx, targetY: ty };
    else { pos.targetX = tx; pos.targetY = ty; }
  }
}

/** Steps animations and returns true when more frames are needed. */
export function stepTokenAnimations(tokens: VTTCharacter[], anim: AnimMap): boolean {
  let needsAnim = false;
  for (const token of tokens) {
    const pos = anim[token.id];
    if (!pos) continue;
    const dx = pos.targetX - pos.x, dy = pos.targetY - pos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 0.5) {
      const speed = 4;
      pos.x += (dx / dist) * Math.min(speed, dist);
      pos.y += (dy / dist) * Math.min(speed, dist);
      needsAnim = true;
    } else { pos.x = pos.targetX; pos.y = pos.targetY; }
  }
  return needsAnim;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Desenha os tokens. Com `tilt` > 0 os personagens viram "standees" 3D:
 * a base fica achatada no chão e o retrato é esticado verticalmente para
 * compensar a perspectiva da mesa, parecendo em pé sobre o tabuleiro.
 */
export function drawTokens(
  ctx: CanvasRenderingContext2D,
  tokens: VTTCharacter[],
  anim: AnimMap,
  selectedTokenId: string | null,
  activeTurnTokenId: string | null,
  tilt = 0,
): boolean {
  let activeAnim = false;
  const t = Date.now() / 1000;
  const a = (tilt * Math.PI) / 180;
  const cosA = Math.max(0.2, Math.cos(a));
  // Fator de "levantar": 0 no topo puro, 1 na inclinação máxima.
  const up = Math.min(1, tilt / 52);
  const stand = 1 / cosA; // esticamento vertical para o sprite ficar em pé

  // Ordena por Y para que tokens à frente cubram os de trás (profundidade).
  const ordered = [...tokens].sort((p, q) => ((p.layer ?? 0) - (q.layer ?? 0)) || (anim[p.id]?.y ?? 0) - (anim[q.id]?.y ?? 0));

  for (const token of ordered) {
    const pos = anim[token.id];
    if (!pos) continue;
    const cx = pos.x, cy = pos.y;
    const radius = CELL * 0.38;
    const isSelected = token.id === selectedTokenId;
    const isActiveTurn = token.id === activeTurnTokenId;
    const isEnemy = (token.side ?? "hero") === "enemy";
    const accent = isEnemy ? "hsl(0, 80%, 58%)" : (themeColor[token.theme] ?? token.color);
    const rotation = ((token.rotation ?? 0) * Math.PI) / 180;

    // ---------- Chão: base elíptica + sombra de contato ----------
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * (0.16 + up * 0.1), radius * (0.95 + up * 0.1), radius * (0.26 + up * 0.1), 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.filter = "blur(3px)";
    ctx.fill();
    ctx.restore();

    if (up > 0.02) {
      // Disco de base do standee, no plano da mesa.
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 0.86, radius * 0.86 * cosA, 0, 0, Math.PI * 2);
      ctx.fillStyle = "hsla(240, 24%, 8%, 0.85)";
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    }

    // Halo de turno ativo — anel no chão (elíptico quando inclinado).
    if (isActiveTurn) {
      const pulse = 0.5 + Math.sin(t * 2.4) * 0.5;
      const rr = radius + 6 + pulse * 5;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr, up > 0.02 ? rr * cosA : rr, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `hsla(45, 95%, 68%, ${0.25 + pulse * 0.45})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = "hsla(45, 95%, 60%, 0.9)";
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
      activeAnim = true;
    }

    // Marcador de orientação do objeto 3D.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.moveTo(0, -radius * (up > 0.02 ? 0.9 : 1.18));
    ctx.lineTo(-radius * 0.16, -radius * 0.52);
    ctx.lineTo(radius * 0.16, -radius * 0.52);
    ctx.closePath();
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();

    // ---------- Corpo em pé ----------
    // Espaço "levantado": ancorado no ponto do chão e esticado verticalmente.
    ctx.save();
    if (up > 0.02) {
      ctx.translate(cx, cy);
      ctx.scale(1, stand);
      ctx.translate(-cx, -cy);
    }
    // Deslocamento do centro do retrato acima do chão.
    const bodyY = cy - radius * 1.05 * up;

    // Portrait disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, bodyY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = "hsl(240, 22%, 8%)";
    ctx.fill();
    ctx.clip();
    const img = token.imageUrl ? getCachedImage(token.imageUrl) : null;
    if (img) {
      const ar = img.width / img.height;
      if (token.standeeUrl) {
        // Full-body sprite: zoom on head and shoulders.
        const dh = radius * 7;
        const dw = dh * ar;
        ctx.drawImage(img, cx - dw / 2, bodyY - radius * 1.25, dw, dh);
      } else {
        const dh = radius * 2.2;
        const dw = dh * ar;
        ctx.drawImage(img, cx - dw / 2, bodyY - dh / 2 - radius * 0.06, dw, dh);
      }
    } else {
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.7;
      ctx.fillRect(cx - radius, bodyY - radius, radius * 2, radius * 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 12px 'Inter', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(token.name.slice(0, 2).toUpperCase(), cx, bodyY + 4);
    }
    // Luz superior para dar volume.
    const lift = ctx.createLinearGradient(cx, bodyY - radius, cx, bodyY + radius);
    lift.addColorStop(0, "rgba(255,255,255,0.18)");
    lift.addColorStop(0.55, "rgba(255,255,255,0)");
    lift.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = lift;
    ctx.fillRect(cx - radius, bodyY - radius, radius * 2, radius * 2);
    ctx.restore();

    // Crisp accent rim
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, bodyY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = isSelected ? "hsl(0, 0%, 100%)" : accent;
    ctx.lineWidth = isSelected ? 2.5 : 1.75;
    ctx.shadowColor = isSelected ? "hsla(0,0%,100%,0.8)" : accent;
    ctx.shadowBlur = isSelected ? 14 : 7;
    ctx.stroke();
    ctx.restore();

    // Retículo de seleção (quatro cantos).
    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = "hsla(0,0%,100%,0.75)";
      ctx.lineWidth = 1.5;
      const r2 = radius + 7;
      for (let i = 0; i < 4; i++) {
        const a0 = i * (Math.PI / 2) + Math.PI / 4 - 0.22;
        ctx.beginPath();
        ctx.arc(cx, bodyY, r2, a0, a0 + 0.44);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Haste ligando o retrato à base (só no modo 3D).
    if (up > 0.05) {
      ctx.save();
      const g = ctx.createLinearGradient(cx, bodyY + radius, cx, cy);
      g.addColorStop(0, `hsla(0,0%,100%,${0.1 * up})`);
      g.addColorStop(1, "hsla(0,0%,100%,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - radius * 0.16, bodyY + radius * 0.8, radius * 0.32, Math.max(0, cy - bodyY - radius * 0.8));
      ctx.restore();
    }

    // HP bar acima da base, acompanhando o corpo.
    const hpRatio = Math.max(0, Math.min(1, token.hp / token.maxHp));
    const barW = radius * 2, barH = 3.5;
    const barX = cx - barW / 2;
    const barY = up > 0.02 ? bodyY - radius - 9 : bodyY + radius + 4;
    ctx.save();
    roundRect(ctx, barX, barY, barW, barH, barH / 2);
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fill();
    if (hpRatio > 0) {
      roundRect(ctx, barX, barY, Math.max(barH, barW * hpRatio), barH, barH / 2);
      ctx.fillStyle = hpRatio > 0.5 ? "hsl(140, 65%, 50%)" : hpRatio > 0.25 ? "hsl(45, 92%, 58%)" : "hsl(0, 82%, 56%)";
      ctx.shadowColor = ctx.fillStyle as string;
      ctx.shadowBlur = 6;
      ctx.fill();
    }
    ctx.restore();

    // Name chip.
    ctx.save();
    ctx.font = "600 9px 'Inter', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const crowded = tokens.some(
      (o) => o.id !== token.id && o.gridY === token.gridY && Math.abs(o.gridX - token.gridX) === 1,
    );
    const maxChars = crowded ? 7 : 12;
    const label = token.name.length > maxChars ? `${token.name.slice(0, maxChars - 1)}…` : token.name;
    const tw = ctx.measureText(label).width;
    const chipW = tw + 10, chipH = 13;
    const chipY = up > 0.02 ? barY - chipH - 3 : barY + barH + 3;
    roundRect(ctx, cx - chipW / 2, chipY, chipW, chipH, chipH / 2);
    ctx.fillStyle = "rgba(6,5,14,0.78)";
    ctx.fill();
    ctx.strokeStyle = isActiveTurn ? "hsla(45,95%,65%,0.6)" : "hsla(0,0%,100%,0.12)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isActiveTurn ? "hsl(45, 95%, 74%)" : "rgba(255,255,255,0.92)";
    ctx.fillText(label, cx, chipY + chipH / 2 + 0.5);
    ctx.restore();

    ctx.restore(); // fim do espaço levantado
  }
  return activeAnim;
}
