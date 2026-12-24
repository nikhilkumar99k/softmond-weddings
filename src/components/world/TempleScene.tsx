import Sprite from "./Sprite";

/** Sacred Mandir, built from its pieces: dawn rays behind a sandstone temple, a kalash inside, lamps on the steps. */
export default function TempleScene({ lit = true, className = "" }: { lit?: boolean; className?: string }) {
  return (
    <div aria-hidden="true" className={`temple-scene ${className}`} data-lit={lit || undefined}>
      <div className="temple-rays" />
      <div className="temple-sun" />
      <div className="temple-build">
        <Sprite name="mandir-kalash" priority className="absolute bottom-[11%] left-1/2 h-auto w-[25%] -translate-x-1/2" />
        <Sprite name="mandir-temple" priority className="relative h-full w-full" />
        {[8, 27, 73, 92].map((x, i) => (
          <span key={x} className="temple-diya" style={{ left: `${x}%`, transitionDelay: `${0.5 + i * 0.22}s` }}>
            <Sprite name="mandir-diya" className="h-auto w-full" />
          </span>
        ))}
      </div>
      <Sprite name="mandir-toran" priority className="absolute -top-2 left-1/2 h-auto w-[min(78%,30rem)] -translate-x-1/2" />
    </div>
  );
}
