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
 * Lightweight pre-rendered looping Blender hero video (`public/video/hero-loop.webm`,
 * 1.40 MiB, muted, 15s seamless loop) replacing the heavy 973 kB Three.js chunk.
 * Falls back to `public/video/hero-poster.jpg` (45.9 kB) under prefers-reduced-motion
 * or Data Saver.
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
          src="./video/hero-loop.webm"
          poster="./video/hero-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className={`h-full w-full object-cover transition-[filter,opacity] duration-300 ${
            isLight ? 'opacity-30 invert hue-rotate-180' : 'opacity-90'
          }`}
        />
      ) : (
        <img
          src="./video/hero-poster.jpg"
          alt=""
          aria-hidden="true"
          className={`h-full w-full object-cover ${
            isLight ? 'opacity-30 invert hue-rotate-180' : 'opacity-90'
          }`}
        />
      )}
    </div>
  );
}
