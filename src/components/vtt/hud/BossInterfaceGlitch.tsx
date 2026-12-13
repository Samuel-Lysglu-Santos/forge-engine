// Glitchy boss banner that invades the HUD when Rei do Medo (or similar) is on field.
const BossInterfaceGlitch = ({ name }: { name: string }) => (
  <div className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-30 anim-fade-in">
    <div className="relative font-display text-2xl font-black tracking-[0.4em] text-blood-glow text-glow-blood">
      <span className="absolute inset-0 mix-blend-screen text-veil-glow translate-x-[2px] translate-y-[1px] opacity-70">{name}</span>
      <span className="absolute inset-0 mix-blend-screen text-gold -translate-x-[2px] -translate-y-[1px] opacity-50">{name}</span>
      <span className="relative">{name}</span>
    </div>
    <div className="font-hud text-[9px] tracking-[0.4em] text-blood-glow uppercase text-center mt-1 anim-veil-pulse">Está observando você</div>
  </div>
);

export default BossInterfaceGlitch;
