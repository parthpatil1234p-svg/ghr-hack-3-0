import { useEffect, useRef, useState } from 'react';
import { registerHeroVideo } from '../../lib/heroVideo';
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
 * (`public/video/hero-clash-loop.webm`, ~1.04 MiB VP9 + Opus, 8s loop).
 * Always starts muted for autoplay compliance; the floating audio toggle
 * drives `video.muted` directly (zero separate MP3 download).
 * Falls back to `public/video/hero-clash-poster.jpg` (~30 kB) under
 * prefers-reduced-motion or Data Saver.
 */
export function HeroAccent3D() {
  const { theme } = useTheme();
  const [playVideo, setPlayVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setPlayVideo(shouldPlayHeroVideo());
  }, []);

  useEffect(() => {
    if (!playVideo) {
      registerHeroVideo(null);
      return;
    }
    const video = videoRef.current;
    registerHeroVideo(video);
    return () => {
      registerHeroVideo(null);
    };
  }, [playVideo]);

  const isLight = theme === 'light';
  const mediaClass = isLight
    ? 'h-full w-full object-cover opacity-[0.34] brightness-[1.22] contrast-[0.94] saturate-[0.78] transition-[filter,opacity] duration-300'
    : 'h-full w-full object-cover opacity-92 transition-[filter,opacity] duration-300';

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={isLight ? { backgroundColor: '#e8efeb' } : undefined}
    >
      {playVideo ? (
        <video
          ref={videoRef}
          src="./video/hero-clash-loop.webm"
          poster="./video/hero-clash-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className={mediaClass}
        />
      ) : (
        <img
          src="./video/hero-clash-poster.jpg"
          alt=""
          aria-hidden="true"
          className={mediaClass}
        />
      )}

      {/* Light-mode atmospheric edge fade so the video melts cleanly into the #e8efeb sky */}
      {isLight && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #e8efeb 0%, rgba(232,239,235,0.28) 20%, rgba(232,239,235,0.16) 76%, #e8efeb 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 88% 78% at 50% 46%, transparent 28%, rgba(232,239,235,0.68) 76%, #e8efeb 100%)',
            }}
          />
        </>
      )}

      {/* Soft radial readability scrim so bright energy arcs never wash out hero copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 68% 52% at 50% 42%, rgba(232,239,235,0.84) 0%, rgba(232,239,235,0.42) 60%, rgba(232,239,235,0.08) 100%)'
            : 'radial-gradient(ellipse 62% 46% at 50% 42%, rgba(9,11,10,0.62) 0%, rgba(9,11,10,0.08) 100%)',
        }}
      />
    </div>
  );
}
