import { Component, type ReactNode, Suspense, lazy, useEffect, useRef, useState } from 'react';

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

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Avoid spinning up WebGL on very constrained devices
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Reserved-size static poster SVG fallback (zero layout shift).
 * Shows immediately on first paint and remains on reduced-motion / low-power / no-WebGL devices.
 */
function StaticSunPoster() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="coastalSunPoster" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff0a6" />
          <stop offset="38%" stopColor="#ffae42" />
          <stop offset="72%" stopColor="#ff4d8d" />
          <stop offset="100%" stopColor="#a82479" />
        </linearGradient>
        <mask id="coastalSlicesPoster">
          <rect width="400" height="400" fill="white" />
          <rect x="0" y="232" width="400" height="7" fill="black" />
          <rect x="0" y="260" width="400" height="10" fill="black" />
          <rect x="0" y="294" width="400" height="14" fill="black" />
          <rect x="0" y="332" width="400" height="20" fill="black" />
        </mask>
      </defs>
      <circle cx="200" cy="200" r="156" fill="url(#coastalSunPoster)" mask="url(#coastalSlicesPoster)" />
      <ellipse cx="200" cy="206" rx="184" ry="42" fill="none" stroke="#ff5e7e" strokeWidth="3" opacity="0.7" transform="rotate(-12 200 206)" />
    </svg>
  );
}

export function HeroAccent3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!canUseWebGL()) return;
    // Defer WebGL chunk load strictly until after first paint
    const id = window.setTimeout(() => setMount3D(true), 160);
    return () => window.clearTimeout(id);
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

  return (
    <div
      ref={containerRef}
      className="animate-sun-glow relative h-full w-full"
    >
      {mount3D ? (
        <WebGLErrorBoundary fallback={<StaticSunPoster />}>
          <Suspense fallback={<StaticSunPoster />}>
            <NeonSunScene active={isVisible} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <StaticSunPoster />
      )}
    </div>
  );
}
