import { type ReactNode, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

interface SpotlightSurfaceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Subtle cursor-tracked amber surface sheen (21st.dev / Vengeance UI pattern).
 * Quiet at rest; reacts only on fine-pointer hover.
 */
export function SpotlightSurface({ children, className }: SpotlightSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      className={cn('relative overflow-hidden', className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, rgba(var(--spotlight-rgb), var(--spotlight-alpha)), transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
