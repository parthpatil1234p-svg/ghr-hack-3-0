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
 * Pre-rendered looping Blender 5.3 "Coders vs. Coders" Clash hero video
 * (`public/video/hero-clash-loop.webm`, muted, 15s seamless loop, zero baked-in text).
 * Falls back to `public/video/hero-clash-poster.jpg` under prefers-reduced-motion
 * or Data Saver. Includes a subtle readability scrim so the HTML hero lockup
 * stays WCAG AA legible in both Dark and Light modes.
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
            isLight ? 'opacity-28 invert hue-rotate-180' : 'opacity-82'
          }`}
        />
      ) : (
        <img
          src="./video/hero-clash-poster.jpg"
          alt=""
          aria-hidden="true"
          className={`h-full w-full object-cover ${
            isLight ? 'opacity-28 invert hue-rotate-180' : 'opacity-82'
          }`}
        />
      )}

      {/* Soft radial readability scrim so bright beam collisions never overpower hero text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 68% 52% at 50% 42%, rgba(243,246,244,0.68) 0%, rgba(243,246,244,0.18) 100%)'
            : 'radial-gradient(ellipse 64% 48% at 50% 42%, rgba(9,11,10,0.62) 0%, rgba(9,11,10,0.14) 100%)',
        }}
      />
    </div>
  );
}
