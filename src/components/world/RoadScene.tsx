import type { CSSProperties, ReactNode } from "react";

/**
 * Road to Forever, drawn as an old travel poster: a paper sun, hills with a fort, palms, a road and a small vintage car.
 * Everything is vector, in the palette's own colours (--r-* in globals.css). The layers roll at different speeds while `moving`.
 * All sizes are shares of the scene's height (cqh), so it fits a phone, a laptop or a short strip.
 */

/** a strip that repeats sideways: `w`×`h` is the drawing, `size` its height in % of the scene */
function Strip({ w, h, size, bottom, seconds, children }: { w: number; h: number; size: number; bottom: number; seconds: number; children: ReactNode }) {
  const tile = (size * w) / h;
  const n = Math.min(14, Math.ceil(330 / tile) + 1);
  return (
    <div className="road-strip" style={{ bottom: `${bottom}cqh`, height: `${size}cqh`, "--tile": `${tile}cqh`, "--t": `${seconds}s` } as CSSProperties}>
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} viewBox={`0 0 ${w} ${h}`} style={{ width: `calc(${tile}cqh + 1px)`, height: "100%", flex: "none", marginRight: -1 }} preserveAspectRatio="none">
          {children}
        </svg>
      ))}
    </div>
  );
}

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-5 0C-3 -46 2 -92 14 -140l7 2C11 -92 7 -46 7 0Z" fill="var(--r-trunk)" />
      <path d="M-4 -22l11 3M-3 -44l11 3M0 -66l10 3M3 -88l10 3M8 -110l9 3" stroke="var(--r-far)" strokeWidth="1.6" opacity=".6" />
      <g fill="var(--r-palm)">
        <path d="M17 -140C-6 -168 -40 -166 -58 -140C-34 -152 -8 -150 17 -136Z" />
        <path d="M17 -140C2 -182 -30 -194 -52 -184C-26 -178 -2 -164 17 -136Z" />
        <path d="M17 -140C16 -184 40 -204 62 -202C44 -186 30 -166 21 -136Z" />
        <path d="M17 -140C40 -170 72 -168 90 -144C66 -154 42 -152 19 -136Z" />
        <path d="M17 -141C44 -148 70 -132 76 -104C60 -124 40 -134 17 -135Z" />
        <path d="M17 -141C-8 -146 -34 -130 -40 -100C-24 -122 -4 -134 17 -135Z" />
      </g>
      <circle cx="13" cy="-134" r="5" fill="var(--r-trunk)" />
      <circle cx="22" cy="-132" r="5" fill="var(--r-trunk)" />
    </g>
  );
}

export function Car({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const wheel = (x: number) => (
    <g>
      <circle cx={x} cy="132" r="27" fill="#2b2622" />
      <circle cx={x} cy="132" r="18.5" fill="#fbf4e4" />
      <g className="road-wheel" style={{ transformOrigin: `${x}px 132px` }}>
        <circle cx={x} cy="132" r="13" fill="#cfc7b4" />
        <path d={`M${x} 120v24M${x - 12} 132h24M${x - 8.5} 123.500l17 17M${x + 8.5} 123.500l-17 17`} stroke="#8d8471" strokeWidth="1.8" />
        <circle cx={x} cy="132" r="4.500" fill="#fbf4e4" />
      </g>
    </g>
  );
  return (
    <svg viewBox="-34 -34 474 196" className={className} style={style} aria-hidden="true">
      {/* tins and a ribbon on a string */}
      <g className="road-tins" stroke="#7b6a55" strokeWidth="1.4" fill="none">
        <path d="M14 122Q-6 138 -14 148M14 122Q-14 128 -26 142" />
        <rect x="-21" y="146" width="12" height="9" rx="1.500" fill="var(--r-terra)" stroke="none" />
        <rect x="-33" y="140" width="11" height="9" rx="1.500" fill="var(--r-sun)" stroke="none" />
      </g>
      <g className="road-body">
        {/* luggage on the roof */}
        <path d="M150 26h108" stroke="#8d8471" strokeWidth="3" />
        <rect x="158" y="-4" width="56" height="28" rx="4" fill="var(--r-terra)" />
        <path d="M172 -4v28M200 -4v28" stroke="#fbf4e4" strokeWidth="2.600" opacity=".8" />
        <path d="M180 -4q6 -9 12 0" stroke="#7b4a30" strokeWidth="3" fill="none" />
        <rect x="219" y="5" width="34" height="19" rx="3.500" fill="#e8d3a6" />
        <path d="M219 14h34" stroke="#b3905c" strokeWidth="2.400" />
        {/* cabin */}
        <path d="M112 80C128 48 148 30 186 28h44c34 1 56 22 72 52Z" fill="#fbf4e4" />
        <path d="M128 78c12 -24 28 -38 56 -40h14v40Z" fill="var(--r-glass)" />
        <path d="M206 38h22c26 1 42 16 54 40h-76Z" fill="var(--r-glass)" />
        <path d="M140 74l22 -30M218 74l16 -32" stroke="#fff" strokeWidth="5" opacity=".45" strokeLinecap="round" />
        {/* body */}
        <path d="M10 118C8 98 22 88 52 83L112 77h190l52 6c34 4 50 14 52 35v8c0 5 -3 8 -8 8H18c-5 0 -8 -3 -8 -8Z" fill="var(--r-car)" />
        <path d="M14 104C60 92 120 90 202 90s150 2 190 14" stroke="#fff" strokeWidth="3" opacity=".45" fill="none" />
        <path d="M202 80v52M118 82c-6 18 -6 34 -2 50M290 82c6 18 8 34 4 50" stroke="#000" strokeWidth="1.400" opacity=".22" fill="none" />
        <rect x="178" y="97" width="17" height="3.600" rx="1.800" fill="#fbf4e4" />
        <rect x="266" y="97" width="17" height="3.600" rx="1.800" fill="#fbf4e4" />
        {/* wings over the wheels */}
        <path d="M44 132a40 40 0 0 1 80 0ZM288 132a40 40 0 0 1 80 0Z" fill="#000" opacity=".2" />
        {/* lamps, grille, bumpers */}
        <circle cx="394" cy="100" r="9" fill="#fff3c9" stroke="#cfc7b4" strokeWidth="3" />
        <path d="M404 112v14" stroke="#cfc7b4" strokeWidth="6" />
        <rect x="380" y="127" width="36" height="8" rx="4" fill="#ddd5c2" />
        <rect x="0" y="127" width="34" height="8" rx="4" fill="#ddd5c2" />
        <rect x="8" y="102" width="7" height="12" rx="3" fill="var(--r-terra)" />
        {/* marigold garland along the side */}
        <g fill="#f0a02c">
          {Array.from({ length: 27 }, (_, i) => {
            const t = i / 26;
            return <circle key={i} cx={118 + t * 256} cy={82 + Math.abs(Math.sin(t * Math.PI * 4)) * 13 + (t > 0.72 ? (t - 0.72) * 14 : 0)} r={i % 2 ? 4 : 4.8} opacity={i % 2 ? 0.85 : 1} />;
          })}
        </g>
      </g>
      {wheel(84)}
      {wheel(328)}
    </svg>
  );
}

export default function RoadScene({ moving = false, car = true, className = "", children }: { moving?: boolean; car?: boolean; className?: string; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className={`road-scene ${className}`} data-moving={moving || undefined}>
      {/* the paper sun and its rays */}
      <svg viewBox="-200 -200 400 400" className="road-sun">
        <g className="road-rays" fill="var(--r-ray)">
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d="M0 0L-9 -200H9Z" transform={`rotate(${i * 15})`} />
          ))}
        </g>
        <circle r="72" fill="var(--r-sun)" />
      </svg>
      <Strip w={900} h={190} size={17} bottom={27} seconds={150}>
        <path d="M0 190V96C70 60 130 52 200 84S330 140 410 96S560 20 660 62S820 128 900 96V190Z" fill="var(--r-far)" />
        {/* a hill fort */}
        <path d="M578 40v-22h8v6h8v-6h8v6h10v-14q12 -14 24 0v14h10v-6h8v6h8v-6h8v26Z" fill="var(--r-far)" />
      </Strip>
      <Strip w={800} h={150} size={13} bottom={25} seconds={80}>
        <path d="M0 150V84C90 34 170 30 260 70S420 118 520 74S710 34 800 84V150Z" fill="var(--r-mid)" />
      </Strip>
      <div className="absolute inset-x-0 bottom-0 h-[26.5cqh] bg-[var(--r-land)]" />
      <Strip w={760} h={230} size={31} bottom={23} seconds={30}>
        <Palm x={90} y={226} s={1.05} />
        <Palm x={158} y={228} s={0.72} flip />
        <Palm x={420} y={228} s={0.9} flip />
        <Palm x={640} y={227} s={1.02} />
        <g fill="var(--r-palm)" opacity=".85">
          <path d="M240 230q16 -28 34 -8q14 -24 34 -2q14 -10 22 10ZM520 230q12 -22 28 -6q14 -18 30 6Z" />
        </g>
      </Strip>
      <div className="absolute inset-x-0 bottom-[7cqh] h-[15cqh] bg-[var(--r-road)] shadow-[inset_0_.5cqh_0_var(--r-edge),inset_0_-.5cqh_0_var(--r-edge)]" />
      <Strip w={200} h={10} size={1.1} bottom={11.4} seconds={3.4}>
        <rect x="20" y="0" width="110" height="10" rx="2" fill="var(--r-edge)" />
      </Strip>
      {car && <Car className="road-car" />}
      {children}
      <Strip w={600} h={60} size={6.500} bottom={0} seconds={9}>
        <path d="M0 60V26q30 -18 50 0q24 -22 54 2q40 -14 66 4q34 -26 64 -2q50 -12 76 2q30 -20 62 -2q36 -16 70 2q40 -20 66 -2q44 -16 92 -4V60Z" fill="var(--r-mid)" />
        <g fill="var(--r-terra)">
          <circle cx="60" cy="22" r="4" /><circle cx="196" cy="26" r="4.500" /><circle cx="330" cy="20" r="4" /><circle cx="470" cy="22" r="4.500" />
        </g>
      </Strip>
    </div>
  );
}
