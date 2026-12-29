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

function canUseWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;

  // Respect Data Saver and slow mobile connections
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

/**
 * Reserved-size static poster SVG fallback (zero layout shift).
 * Shows immediately on first paint and remains on reduced-motion / slow-network / no-WebGL devices.
 */
function StaticSunPoster() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="coastalSunPoster" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b8ffde" />
          <stop offset="38%" stopColor="#2ee59d" />
          <stop offset="72%" stopColor="#1f8a5b" />
          <stop offset="100%" stopColor="#0b1f17" />
        </linearGradient>
        <mask id="coastalSlicesPoster">
          <rect width="400" height="400" fill="white" />
          <rect x="0" y="232" width="400" height="7" fill="black" />
          <rect x="0" y="260" width="400" height="10" fill="black" />
          <rect x="0" y="294" width="400" height="14" fill="black" />
          <rect x="0" y="332" width="400" height="20" fill="black" />
        </mask>
      </defs>
      <circle cx="200" cy="186" r="134" fill="url(#coastalSunPoster)" mask="url(#coastalSlicesPoster)" />
      <ellipse cx="200" cy="192" rx="168" ry="38" fill="none" stroke="#2ee59d" strokeWidth="2.5" opacity="0.68" transform="rotate(-10 200 192)" />
      <ellipse cx="200" cy="192" rx="188" ry="52" fill="none" stroke="#27b97a" strokeWidth="1.25" opacity="0.38" transform="rotate(8 200 192)" />
      {/* Low-poly fractured horizon fallback ridges */}
      <path d="M0,330 L68,268 L138,308 L194,352 L252,296 L326,258 L400,322 L400,400 L0,400 Z" fill="#0d1713" opacity="0.92" />
      <path d="M0,330 L68,268 L138,308 L194,352 L252,296 L326,258 L400,322" fill="none" stroke="#2ee59d" strokeWidth="1.5" opacity="0.55" />
    </svg>
  );
}

export function HeroAccent3D() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!canUseWebGL()) return;
    // Load WebGL chunk only when the browser is idle (after paint, fonts, and interactivity)
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(() => setMount3D(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }

    const timeoutId = window.setTimeout(() => setMount3D(true), 1200);
    return () => window.clearTimeout(timeoutId);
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
            <NeonSunScene active={isVisible} theme={theme} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        <StaticSunPoster />
      )}
    </div>
  );
}
