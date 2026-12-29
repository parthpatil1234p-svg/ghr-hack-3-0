import { HeroAccent3D } from './hero/HeroAccent3D';

/**
 * Original procedural Doomsday skyline backdrop.
 * Industrial monolith ridge silhouettes, scorched ember horizon line,
 * and a single lazy-loaded GLSL eclipsed sun shader.
 */
export function SunsetSkyline() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--bg)]"
      style={{ perspective: '1000px' }}
    >
      {/* Overcast ash & ember sky gradient */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--sky-gradient)' }}
      />

      {/* Reserved-size slot for eclipsed GLSL sun shader */}
      <div className="pointer-events-auto absolute right-[4%] top-[4%] h-[220px] w-[220px] sm:right-[7%] sm:top-[4%] sm:h-[300px] sm:w-[300px] lg:right-[9%] lg:top-[5%] lg:h-[340px] lg:w-[340px]">
        <HeroAccent3D />
      </div>

      {/* Layered industrial monolith skyline with subtle CSS 3D depth offset */}
      <div className="absolute inset-x-0 bottom-[13%]" style={{ transform: 'translateZ(-60px) scale(1.06)' }}>
        <svg
          viewBox="0 0 1440 260"
          className="h-[155px] w-full sm:h-[215px] lg:h-[255px]"
          preserveAspectRatio="xMidYMax slice"
        >
          {/* Distant ridge & antenna towers */}
          <path
            fill="var(--tower-back)"
            opacity="0.78"
            d="M0,260 L0,190 L52,190 L52,140 L94,140 L94,178 L140,178 L140,116 L186,116 L186,162 L242,162 L242,98 L286,98 L286,174 L348,174 L348,136 L402,136 L402,188 L478,188 L478,162 L560,162 L560,198 L720,198 L720,158 L792,158 L792,184 L868,184 L868,118 L924,118 L924,170 L990,170 L990,94 L1048,94 L1048,144 L1112,144 L1112,82 L1164,82 L1164,158 L1234,158 L1234,122 L1292,122 L1292,172 L1358,172 L1358,138 L1440,138 L1440,260 Z"
          />
          {/* Foreground heavy industrial silhouettes */}
          <path
            fill="var(--tower-front)"
            d="M0,260 L0,212 L68,212 L68,166 L112,166 L112,216 L172,216 L172,132 L188,132 L188,98 L198,98 L198,132 L222,132 L222,194 L282,194 L282,126 L334,126 L334,208 L404,208 L404,172 L462,172 L462,226 L584,226 L584,202 L646,202 L646,236 L784,236 L784,218 L856,218 L856,176 L918,176 L918,218 L978,218 L978,146 L1034,146 L1034,200 L1102,200 L1102,118 L1146,118 L1146,84 L1158,84 L1158,118 L1178,118 L1178,194 L1234,194 L1234,148 L1288,148 L1288,210 L1354,210 L1354,164 L1410,164 L1410,204 L1440,204 L1440,260 Z"
          />
          {/* Sparse hazard-ember warning lights */}
          {[
            [188, 94, 4, 4, '#ff4d2e'],
            [190, 148, 4, 34, '#f5a524'],
            [1146, 80, 4, 4, '#ff4d2e'],
            [1116, 134, 4, 44, '#ff4d2e'],
            [1246, 166, 20, 2, '#f5a524'],
            [1366, 180, 18, 2, '#ff4d2e'],
          ].map(([x, y, w, h, fill], i) => (
            <rect key={i} x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={String(fill)} opacity="0.78" />
          ))}
        </svg>
      </div>

      {/* Scorched base + thin ember horizon rule */}
      <div className="absolute inset-x-0 bottom-0 h-[14%] bg-[var(--bg)]" />
      <div
        className="absolute inset-x-0 bottom-[13.8%] h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--accent-coral), transparent)',
          opacity: 0.72,
        }}
      />

      {/* Reading contrast scrims */}
      <div
        className="absolute inset-0 md:hidden"
        style={{ background: 'var(--sky-scrim-mobile)' }}
      />
      <div className="absolute inset-0" style={{ background: 'var(--sky-scrim)' }} />
      <div
        className="absolute inset-x-0 bottom-0 h-32"
        style={{ background: 'var(--sky-bottom-fade)' }}
      />
    </div>
  );
}
