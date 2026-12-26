const WORDS = [
  "3D worlds",
  "Game engines",
  "MCP bridges",
  "Physics",
  "Shaders",
  "Particles",
  "Spatial audio",
  "AI assets",
  "Auto-rigging",
  "Auto-playtest",
];

export function Marquee() {
  const row = [...WORDS, ...WORDS];
  return (
    <div
      className="relative overflow-hidden border-y border-white/[0.06] py-8"
      style={{
        maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
      }}
      aria-hidden="true"
    >
      <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10 text-[clamp(1.6rem,3.6vw,2.8rem)] font-semibold tracking-[-0.03em]">
            <span className="bg-gradient-to-b from-white/55 to-white/15 bg-clip-text text-transparent">{w}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
          </span>
        ))}
      </div>
    </div>
  );
}
