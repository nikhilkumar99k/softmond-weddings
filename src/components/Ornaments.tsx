import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

/** Layered mandala drawn from rotated petals — used as watermark & loader. */
export function Mandala({ className, ...p }: P) {
  const ring = (n: number, r: number, len: number, w: number, key: string) =>
    Array.from({ length: n }, (_, i) => (
      <path
        key={`${key}${i}`}
        transform={`rotate(${(360 / n) * i} 100 100)`}
        d={`M100 ${100 - r} C ${100 + w} ${100 - r - len * 0.35}, ${100 + w * 0.6} ${100 - r - len * 0.85}, 100 ${100 - r - len} C ${100 - w * 0.6} ${100 - r - len * 0.85}, ${100 - w} ${100 - r - len * 0.35}, 100 ${100 - r}Z`}
      />
    ));
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className} {...p}>
      <g fill="none" stroke="currentColor" strokeWidth="0.6">
        <circle cx="100" cy="100" r="8" />
        <circle cx="100" cy="100" r="14" strokeDasharray="1.5 2.5" />
        {ring(8, 14, 18, 7, "a")}
        <circle cx="100" cy="100" r="36" />
        {ring(16, 36, 22, 6, "b")}
        <circle cx="100" cy="100" r="60" strokeDasharray="0.5 3" />
        {ring(24, 60, 24, 5, "c")}
        <circle cx="100" cy="100" r="86" />
        {Array.from({ length: 48 }, (_, i) => (
          <circle key={i} cx="100" cy="11" r="1.4" transform={`rotate(${7.5 * i} 100 100)`} />
        ))}
      </g>
    </svg>
  );
}
