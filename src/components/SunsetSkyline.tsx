import { useEffect, useRef, useState } from 'react';
import { registerHeroVideo } from '../lib/heroVideo';

const EMBER_MOTES = [
  { left: '10%', bottom: '20%', size: 2, dur: '19s', delay: '0s' },
  { left: '22%', bottom: '16%', size: 3, dur: '22s', delay: '-6s' },
  { left: '36%', bottom: '24%', size: 2, dur: '17s', delay: '-3s' },
  { left: '50%', bottom: '18%', size: 2, dur: '24s', delay: '-11s' },
  { left: '63%', bottom: '22%', size: 3, dur: '20s', delay: '-4s' },
  { left: '77%', bottom: '19%', size: 2, dur: '18s', delay: '-9s' },
  { left: '89%', bottom: '23%', size: 2, dur: '23s', delay: '-14s' },
];

function shouldDisableMotionVideo(): boolean {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  const saveData = Boolean(nav.connection?.saveData);
  return reduced || saveData;
}

/**
 * Full-bleed Hero Clash Backdrop.
 * Renders the 8-second seamless WebM battle loop with a first-frame poster
 * fallback for reduced-motion and data-saver preferences.
 */
export function SunsetSkyline() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [staticFallback, setStaticFallback] = useState<boolean>(shouldDisableMotionVideo);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setStaticFallback(shouldDisableMotionVideo());
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (staticFallback) {
      registerHeroVideo(null);
      return;
    }
    registerHeroVideo(videoRef.current);
    return () => registerHeroVideo(null);
  }, [staticFallback]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--bg-deep)]"
    >
      {/* Subtle deep atmospheric base gradient */}
      <div
        className="absolute inset-0"
        style={{ background: 'var(--sky-gradient)' }}
      />

      {/* Full-bleed hero clash video or reduced-motion/saveData poster fallback */}
      {staticFallback ? (
        <img
          src="/video/hero-clash-poster.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-85"
          decoding="async"
        />
      ) : (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-88"
          src="/video/hero-clash-loop.webm"
          poster="/video/hero-clash-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      )}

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

      {/* Theme-aware center scrim preserving WCAG AA contrast for title, subtitle & co-organizers */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 52% at 50% 42%, var(--bg) 0%, transparent 100%)',
          opacity: 0.62,
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-36"
        style={{
          background: 'linear-gradient(to bottom, var(--bg) 0%, transparent 100%)',
          opacity: 0.72,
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
