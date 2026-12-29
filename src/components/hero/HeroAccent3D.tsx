import { useEffect, useState } from 'react';
import { useTheme } from '../../lib/useTheme';

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

function shouldPlayHeroVideo(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType && ['slow-2g', '2g'].includes(conn.effectiveType)) return false;
  return true;
}

/**
 * Hero backdrop powered by the compressed Veo "Coders Duel" clip
 * (`public/video/hero-clash-loop.webm`, ~979 kB muted, 8s loop, audio stripped).
 * Falls back to `public/video/hero-clash-poster.jpg` (< 80 kB) under
 * prefers-reduced-motion or Data Saver. Zero Three.js / WebGL chunk overhead.
 */
export function HeroAccent3D() {
  const { theme } = useTheme();
  const [playVideo, setPlayVideo] = useState(false);

  useEffect(() => {
    setPlayVideo(shouldPlayHeroVideo());
  }, []);

  const isLight = theme === 'light';

  return (
    <div className="relative h-full w-full overflow-hidden">
      {playVideo ? (
        <video
          src="./video/hero-clash-loop.webm"
          poster="./video/hero-clash-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className={`h-full w-full object-cover transition-[filter,opacity] duration-300 ${
            isLight ? 'opacity-36 invert hue-rotate-180' : 'opacity-92'
          }`}
        />
      ) : (
        <img
          src="./video/hero-clash-poster.jpg"
          alt=""
          aria-hidden="true"
          className={`h-full w-full object-cover ${
            isLight ? 'opacity-36 invert hue-rotate-180' : 'opacity-92'
          }`}
        />
      )}

      {/* Soft radial readability scrim so bright energy arcs never wash out hero copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 66% 50% at 50% 42%, rgba(243,246,244,0.72) 0%, rgba(243,246,244,0.14) 100%)'
            : 'radial-gradient(ellipse 62% 46% at 50% 42%, rgba(9,11,10,0.62) 0%, rgba(9,11,10,0.08) 100%)',
        }}
      />
    </div>
  );
}
