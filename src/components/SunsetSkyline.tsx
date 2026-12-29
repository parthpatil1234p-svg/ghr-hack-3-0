import { HeroAccent3D } from './hero/HeroAccent3D';

const EMBER_MOTES = [
  { left: '12%', bottom: '18%', size: 2, dur: '19s', delay: '0s' },
  { left: '24%', bottom: '15%', size: 3, dur: '22s', delay: '-6s' },
  { left: '38%', bottom: '20%', size: 2, dur: '17s', delay: '-3s' },
  { left: '52%', bottom: '16%', size: 2, dur: '24s', delay: '-11s' },
  { left: '64%', bottom: '22%', size: 3, dur: '20s', delay: '-4s' },
  { left: '76%', bottom: '17%', size: 2, dur: '18s', delay: '-9s' },
  { left: '88%', bottom: '21%', size: 2, dur: '23s', delay: '-14s' },
  { left: '31%', bottom: '12%', size: 2, dur: '21s', delay: '-8s' },
  { left: '70%', bottom: '14%', size: 2, dur: '25s', delay: '-17s' },
];

/**
 * Original procedural "Last Light" skyline backdrop.
 * Centered sinking GLSL sun behind monumental full-bleed hero typography,
 * layered ridge silhouettes, and slow CSS-only drifting ember motes.
 */
export function SunsetSkyline() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--bg)]"
      style={{ perspective: '1000px' }}
    >
      {/* Dim sunset / ash sky gradient */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--sky-gradient)' }}
      />

      {/* Subtle architectural HUD grid texture */}
      <div
        className="tactical-grid absolute inset-0 opacity-65"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 42%, black 20%, transparent 100%)',
        }}
      />

      {/* Centered reserved-size GLSL sun slot */}
      <div className="pointer-events-auto absolute left-1/2 top-[16%] h-[280px] w-[280px] -translate-x-1/2 sm:top-[12%] sm:h-[380px] sm:w-[380px] lg:top-[10%] lg:h-[440px] lg:w-[440px]">
        <HeroAccent3D />
      </div>

      {/* Layered silhouettes with subtle CSS 3D depth offset */}
      <div className="absolute inset-x-0 bottom-[12%]" style={{ transform: 'translateZ(-60px) scale(1.06)' }}>
        <svg
          viewBox="0 0 1440 260"
          className="h-[155px] w-full sm:h-[215px] lg:h-[260px]"
          preserveAspectRatio="xMidYMax slice"
        >
          <path
            fill="var(--tower-back)"
            opacity="0.78"
            d="M0,260 L0,190 L52,190 L52,140 L94,140 L94,178 L140,178 L140,116 L186,116 L186,162 L242,162 L242,98 L286,98 L286,174 L348,174 L348,136 L402,136 L402,188 L478,188 L478,162 L560,162 L560,198 L720,198 L720,158 L792,158 L792,184 L868,184 L868,118 L924,118 L924,170 L990,170 L990,94 L1048,94 L1048,144 L1112,144 L1112,82 L1164,82 L1164,158 L1234,158 L1234,122 L1292,122 L1292,172 L1358,172 L1358,138 L1440,138 L1440,260 Z"
          />
          <path
            fill="var(--tower-front)"
            d="M0,260 L0,212 L68,212 L68,166 L112,166 L112,216 L172,216 L172,132 L188,132 L188,98 L198,98 L198,132 L222,132 L222,194 L282,194 L282,126 L334,126 L334,208 L404,208 L404,172 L462,172 L462,226 L584,226 L584,202 L646,202 L646,236 L784,236 L784,218 L856,218 L856,176 L918,176 L918,218 L978,218 L978,146 L1034,146 L1034,200 L1102,200 L1102,118 L1146,118 L1146,84 L1158,84 L1158,118 L1178,118 L1178,194 L1234,194 L1234,148 L1288,148 L1288,210 L1354,210 L1354,164 L1410,164 L1410,204 L1440,204 L1440,260 Z"
          />
          {[
            [188, 94, 4, 4, '#d9483b'],
            [190, 148, 4, 34, '#2ee59d'],
            [992, 162, 18, 2, '#2ee59d'],
            [1146, 80, 4, 4, '#d9483b'],
            [1116, 134, 4, 44, '#27b97a'],
            [1246, 166, 20, 2, '#2ee59d'],
            [1366, 180, 18, 2, '#27b97a'],
          ].map(([x, y, w, h, fill], i) => (
            <rect key={i} x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={String(fill)} opacity="0.72" />
          ))}
        </svg>
      </div>

      {/* Slow CSS-only drifting dust / ember motes */}
      <div className="absolute inset-0 overflow-hidden tactical-scanlines">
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

      {/* Base ground + thin ember horizon line */}
      <div className="absolute inset-x-0 bottom-0 h-[13%] bg-[var(--bg)]" />
      <div
        className="absolute inset-x-0 bottom-[12.8%] h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--accent-coral), transparent)',
          opacity: 0.65,
        }}
      />

      {/* Subtle edge vignette — clean on both Dark and Light themes */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--sky-scrim)' }}
      />
      <div
        className="absolute inset-0 md:hidden"
        style={{ background: 'var(--sky-scrim-mobile)' }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-36"
        style={{ background: 'var(--sky-bottom-fade)' }}
      />
    </div>
  );
}
