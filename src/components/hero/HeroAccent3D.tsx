import { Component, type ReactNode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTheme } from '../../lib/useTheme';

const NeonSunScene = lazy(() => import('./NeonSunScene'));

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

function canUseDesktopWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (!window.matchMedia('(min-width: 1024px)').matches) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;

  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) return false;

  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function shouldPlayFallbackVideo(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return false;
  return true;
}

/**
 * Desktop (>= 1024px): lazy-loads the upgraded 3D WebGL scene (`NeonSunScene.tsx`)
 * with PBR materials, procedural bump/roughness maps, 220-shard InstancedMesh,
 * PCFSoftShadowMap shadows, HDR emissive bloom, and Bokeh depth-of-field.
 * Mobile / reduced-motion / saveData: lightweight muted `hero-clash-loop.webm`
 * video or `hero-clash-poster.jpg` static fallback.
 */
export function HeroAccent3D() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [playVideo, setPlayVideo] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setPlayVideo(shouldPlayFallbackVideo());
    if (!canUseDesktopWebGL()) return;
    const raf = window.requestAnimationFrame(() => setMount3D(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !mount3D) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mount3D]);

  const isLight = theme === 'light';

  const fallback = playVideo ? (
    <video
      src="./video/hero-clash-loop.webm"
      poster="./video/hero-clash-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      className={`h-full w-full object-cover ${isLight ? 'opacity-28 invert hue-rotate-180' : 'opacity-82'}`}
    />
  ) : (
    <img
      src="./video/hero-clash-poster.jpg"
      alt=""
      aria-hidden="true"
      className={`h-full w-full object-cover ${isLight ? 'opacity-28 invert hue-rotate-180' : 'opacity-82'}`}
    />
  );

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      {mount3D ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <NeonSunScene active={isVisible} theme={theme} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}

      {/* Soft radial readability scrim so bright HDR blooms never wash out hero copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 68% 52% at 50% 42%, rgba(243,246,244,0.68) 0%, rgba(243,246,244,0.18) 100%)'
            : 'radial-gradient(ellipse 64% 48% at 50% 42%, rgba(9,11,10,0.60) 0%, rgba(9,11,10,0.12) 100%)',
        }}
      />
    </div>
  );
}
