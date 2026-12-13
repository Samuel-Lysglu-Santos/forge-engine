interface Props {
  bars?: boolean;
  intensity?: number; // 0-1
}

const CinematicVignette = ({ bars = false, intensity = 0.85 }: Props) => (
  <>
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ background: `radial-gradient(ellipse at center, transparent 45%, hsl(240 30% 0% / ${intensity}) 100%)` }}
    />
    <div className="absolute inset-0 pointer-events-none bg-film-grain mix-blend-overlay opacity-60" />
    {bars && (
      <>
        <div className="absolute top-0 left-0 right-0 h-8 bg-[hsl(240_30%_2%)] z-50 pointer-events-none shadow-[0_8px_24px_hsl(240_30%_0%/0.7)]" />
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-[hsl(240_30%_2%)] z-50 pointer-events-none shadow-[0_-8px_24px_hsl(240_30%_0%/0.7)]" />
      </>
    )}
  </>
);

export default CinematicVignette;
