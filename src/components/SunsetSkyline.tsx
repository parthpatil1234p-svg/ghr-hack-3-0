import { HeroAccent3D } from './hero/HeroAccent3D';

const EMBER_MOTES = [
  { left: '10%', bottom: '20%', size: 2, dur: '19s', delay: '0s' },
  { left: '22%', bottom: '16%', size: 3, dur: '22s', delay: '-6s' },
  { left: '36%', bottom: '24%', size: 2, dur: '17s', delay: '-3s' },
  { left: '50%', bottom: '18%', size: 2, dur: '24s', delay: '-11s' },
  { left: '63%', bottom: '22%', size: 3, dur: '20s', delay: '-4s' },
  { left: '77%', bottom: '19%', size: 2, dur: '18s', delay: '-9s' },
  { left: '89%', bottom: '23%', size: 2, dur: '23s', delay: '-14s' },
];

/**
 * Full-bleed Fractured Convergence Hero Backdrop.
 * Flat 2D city skyscraper silhouettes are completely removed so the
 * full-viewport 3D displaced terrain, glowing rift cracks, and tilted
 * containment rings command the entire hero canvas.
 */
export function SunsetSkyline() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--bg)]"
    >
      {/* Subtle deep atmospheric base gradient */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--sky-gradient)' }}
      />

      {/* Full-bleed 3D / perspective SVG fractured world canvas */}
      <div className="pointer-events-auto absolute inset-0 h-full w-full">
        <HeroAccent3D />
      </div>

      {/* Subtle atmospheric dust / signal motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden tactical-scanlines">
        {EMBER_MOTES.map((m, i) => (
          <span
            key={i}
            className="ember-mote"
            style={
              {
                left: m.left,
                bottom: m.bottom,
                width: `${m.size}px`,
                height: `${m.size}px`,
                '--dur': m.dur,
                '--delay': m.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Soft center vignette strictly for headline legibility (never hiding the 3D terrain) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 42% at 50% 42%, var(--bg) 0%, transparent 100%)',
          opacity: 0.42,
        }}
      />

      {/* Clean horizon ground fade into facts bar */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
        style={{ background: 'var(--sky-bottom-fade)' }}
      />
    </div>
  );
}
