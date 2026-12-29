import { HeroAccent3D } from './hero/HeroAccent3D';

/**
 * Original procedural coastal sunset backdrop with layered SVG depth offsets
 * and a single lazy-loaded low-poly WebGL hero object (static SVG poster fallback).
 * Zero external URLs, zero scroll parallax, zero copyrighted names or motifs.
 */
export function SunsetSkyline() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--bg)]"
      style={{ perspective: '1000px' }}
    >
      {/* Theme-aware coastal sunset sky gradient */}
      <div
        className="absolute inset-0 transition-[background] duration-300"
        style={{ background: 'var(--sky-gradient)' }}
      />

      {/* Reserved-size slot positioned cleanly in upper-right sky clear of countdown card */}
      <div className="pointer-events-auto absolute right-[4%] top-[4%] h-[220px] w-[220px] sm:right-[7%] sm:top-[4%] sm:h-[300px] sm:w-[300px] lg:right-[9%] lg:top-[5%] lg:h-[340px] lg:w-[340px]">
        <HeroAccent3D />
      </div>

      {/* Layered SVG waterfront skyline with subtle CSS 3D depth offsets (no scroll parallax) */}
      <div className="absolute inset-x-0 bottom-[13%]" style={{ transform: 'translateZ(-60px) scale(1.06)' }}>
        <svg
          viewBox="0 0 1440 260"
          className="h-[155px] w-full sm:h-[215px] lg:h-[255px]"
          preserveAspectRatio="xMidYMax slice"
        >
          <path
            fill="var(--tower-back)"
            opacity="0.78"
            d="M0,260 L0,180 L60,180 L60,144 L110,144 L110,192 L166,192 L166,120 L220,120 L220,164 L276,164 L276,102 L332,102 L332,176 L392,176 L392,140 L452,140 L452,192 L530,192 L530,168 L612,168 L612,204 L760,204 L760,164 L836,164 L836,190 L904,190 L904,124 L958,124 L958,176 L1022,176 L1022,96 L1082,96 L1082,150 L1144,148 L1144,86 L1196,86 L1196,162 L1264,162 L1264,128 L1318,128 L1318,174 L1382,174 L1382,144 L1440,144 L1440,260 Z"
          />
          <path
            fill="var(--tower-front)"
            d="M0,260 L0,208 L74,208 L74,162 L122,162 L122,212 L180,212 L180,134 L198,134 L198,110 L212,110 L212,134 L236,134 L236,190 L294,190 L294,126 L344,126 L344,204 L412,204 L412,168 L470,168 L470,222 L590,222 L590,198 L652,198 L652,232 L788,232 L788,214 L860,214 L860,174 L922,174 L922,214 L982,214 L982,144 L1038,144 L1038,198 L1106,198 L1106,118 L1150,118 L1150,94 L1164,94 L1164,118 L1182,118 L1182,192 L1238,192 L1238,146 L1292,146 L1292,208 L1358,208 L1358,162 L1412,162 L1412,202 L1440,202 L1440,260 Z"
          />
          {[
            [190, 148, 5, 42, '#ffae42'],
            [308, 144, 16, 3, '#ff5e7e'],
            [308, 160, 10, 3, '#28e0d8'],
            [996, 162, 22, 3, '#28e0d8'],
            [1120, 136, 4, 52, '#ffae42'],
            [1250, 164, 24, 3, '#ff5e7e'],
            [1370, 180, 22, 3, '#28e0d8'],
          ].map(([x, y, w, h, fill], i) => (
            <rect key={i} x={Number(x)} y={Number(y)} width={Number(w)} height={Number(h)} fill={String(fill)} opacity="0.72" />
          ))}
        </svg>
      </div>

      {/* Coastal shoreline base + aqua horizon rule */}
      <div className="absolute inset-x-0 bottom-0 h-[14%] bg-[var(--bg)]" />
      <div
        className="absolute inset-x-0 bottom-[13.8%] h-px"
        style={{
          background: 'linear-gradient(90deg, transparent, var(--accent-aqua), transparent)',
          opacity: 0.72,
        }}
      />

      {/* Right-flank palm silhouette */}
      <svg
        viewBox="0 0 260 360"
        className="absolute -right-10 bottom-[6%] hidden h-[340px] w-[240px] opacity-95 md:block lg:h-[430px] lg:w-[300px]"
        fill="var(--palm-fill)"
      >
        <g transform="translate(260,0) scale(-1,1)">
          <path d="M56,360 C54,280 62,190 98,108 L112,112 C78,195 72,282 76,360 Z" />
          <path d="M104,112 C62,84 22,86 0,118 C28,104 60,104 96,122 Z" />
          <path d="M104,108 C72,56 36,36 4,48 C38,52 68,72 94,114 Z" />
          <path d="M108,106 C102,48 118,12 152,0 C130,30 118,62 118,108 Z" />
          <path d="M110,110 C150,74 198,68 242,92 C202,84 162,92 116,122 Z" />
          <path d="M110,116 C152,114 188,136 212,172 C180,148 148,130 108,126 Z" />
          <path d="M98,118 C64,132 34,160 18,198 C44,170 72,146 104,128 Z" />
        </g>
      </svg>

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
