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

/**
 * Full-bleed perspective-angled fractured rift & monolith SVG fallback
 * for mobile (<1024px), reduced-motion, saveData, and pre-hydration paint.
 */
function ConvergenceHorizonBackdrop({ theme }: { theme: 'dark' | 'light' }) {
  const isLight = theme === 'light';
  const emerald = isLight ? '#157347' : '#2ee59d';
  const emeraldDim = isLight ? '#198754' : '#1f8a5b';
  const obsidianFar = isLight ? '#b4c4bc' : '#101b16';
  const obsidianMid = isLight ? '#8ea097' : '#0b1410';
  const obsidianNear = isLight ? '#6a7e74' : '#060a08';
  const lineCol = isLight ? 'rgba(21,115,71,0.28)' : 'rgba(46,229,157,0.22)';

  return (
    <svg
      viewBox="0 0 1440 820"
      className="h-full w-full"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="riftAura" cx="50%" cy="48%" r="45%">
          <stop offset="0%" stopColor={emerald} stopOpacity={isLight ? '0.20' : '0.26'} />
          <stop offset="55%" stopColor={emeraldDim} stopOpacity="0.06" />
          <stop offset="100%" stopColor={emeraldDim} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="monolithShadeL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isLight ? '#9eb0a7' : '#1a2d24'} />
          <stop offset="100%" stopColor={obsidianNear} />
        </linearGradient>
        <linearGradient id="monolithShadeR" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isLight ? '#8fa298' : '#162820'} />
          <stop offset="100%" stopColor={obsidianNear} />
        </linearGradient>
      </defs>

      {/* Atmospheric rift glow behind the horizon */}
      <rect width="1440" height="820" fill="url(#riftAura)" />

      {/* Perspective floor wireframe grid receding toward the rift vanishing point */}
      <g stroke={lineCol} strokeWidth="1" fill="none">
        {[-680, -480, -310, -170, -60, 60, 170, 310, 480, 680].map((dx, i) => (
          <line key={i} x1={720 + dx * 0.25} y1="455" x2={720 + dx * 1.55} y2="820" />
        ))}
        {[475, 515, 565, 625, 695, 775].map((y, i) => (
          <line key={i} x1="0" y1={y} x2="1440" y2={y} opacity={0.35 + i * 0.1} />
        ))}
      </g>

      {/* Tilted interlocking perspective trajectory rings */}
      <ellipse
        cx="720"
        cy="340"
        rx="420"
        ry="92"
        fill="none"
        stroke={emerald}
        strokeWidth="2"
        opacity="0.48"
        transform="rotate(-9 720 340)"
      />
      <ellipse
        cx="720"
        cy="340"
        rx="330"
        ry="74"
        fill="none"
        stroke={emeraldDim}
        strokeWidth="1.5"
        opacity="0.55"
        transform="rotate(11 720 340)"
      />

      {/* Dramatic jagged fractured monolith flanks (perspective framing) */}
      <polygon points="0,820 0,310 185,390 295,520 420,470 530,620 660,820" fill="url(#monolithShadeL)" />
      <polyline points="0,310 185,390 295,520 420,470 530,620 660,820" fill="none" stroke={emerald} strokeWidth="2" opacity="0.65" />

      <polygon points="1440,820 1440,285 1245,380 1120,515 995,460 885,615 775,820" fill="url(#monolithShadeR)" />
      <polyline points="1440,285 1245,380 1120,515 995,460 885,615 775,820" fill="none" stroke={emerald} strokeWidth="2" opacity="0.65" />

      {/* Midground fractured tectonic ridges */}
      <polygon points="0,820 0,535 190,468 380,585 595,505 720,635 845,498 1065,575 1265,455 1440,540 1440,820" fill={obsidianFar} opacity="0.88" />
      <polygon points="0,820 0,620 260,555 510,670 720,580 940,668 1190,548 1440,625 1440,820" fill={obsidianMid} />

      {/* Bright forged-emerald central fault-line rift cutting through the valley */}
      <polyline
        points="720,175 706,295 734,420 710,550 728,675 718,820"
        fill="none"
        stroke={emerald}
        strokeWidth="3.5"
        opacity="0.82"
      />
      <polyline
        points="720,175 706,295 734,420 710,550 728,675 718,820"
        fill="none"
        stroke="#b8ffde"
        strokeWidth="1.2"
        opacity="0.9"
      />
    </svg>
  );
}

export function HeroAccent3D() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!canUseDesktopWebGL()) return;
    // Mount promptly after first paint on desktop (no slow 2.5s idle stall)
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

  const fallback = <ConvergenceHorizonBackdrop theme={theme} />;

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {mount3D ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <NeonSunScene active={isVisible} theme={theme} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
