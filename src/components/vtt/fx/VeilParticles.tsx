import { useEffect, useRef } from "react";

interface Props {
  density?: number;
  className?: string;
}

const COLORS = [
  "rgba(180, 100, 255, 0.55)", // veil violet
  "rgba(220, 60, 90, 0.45)",   // crimson
  "rgba(240, 190, 80, 0.45)",  // amber/gold
];

const VeilParticles = ({ density = 60, className = "" }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf = 0;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const r = c.parentElement!.getBoundingClientRect();
      c.width = r.width * dpr;
      c.height = r.height * dpr;
      c.style.width = r.width + "px";
      c.style.height = r.height + "px";
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c.parentElement!);

    const parts = Array.from({ length: density }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      r: 0.6 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.4,
      life: Math.random(),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    const tick = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.life += 0.004;
        if (p.y < -10 || p.life > 1) {
          p.x = Math.random() * c.width;
          p.y = c.height + 10;
          p.life = 0;
        }
        const alpha = Math.sin(p.life * Math.PI);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace(/[\d.]+\)$/, `${0.5 * alpha})`);
        ctx.shadowBlur = 12 * dpr;
        ctx.shadowColor = p.color;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [density]);

  return <canvas ref={ref} className={`absolute inset-0 pointer-events-none ${className}`} />;
};

export default VeilParticles;
