import { animate } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface SpotlightNavItem {
  label: string;
  href: string;
}

interface SpotlightNavProps {
  items: SpotlightNavItem[];
  className?: string;
}

/**
 * Adapted from Vengeance UI `spotlight-navbar`.
 * Tracks cursor position horizontally and springs back to the active link.
 */
export function SpotlightNav({ items, className }: SpotlightNavProps) {
  const navRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const spotlightX = useRef(0);
  const ambienceX = useRef(0);

  // Scroll-spy: update active nav indicator as sections enter the viewport
  useEffect(() => {
    const sections = items
      .map((item, idx) => {
        const id = item.href.replace(/^#/, '');
        const el = id ? document.getElementById(id) : null;
        return el ? { el, idx } : null;
      })
      .filter((entry): entry is { el: HTMLElement; idx: number } => entry !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length === 0) return;
        const match = sections.find((s) => s.el === visible[0].target);
        if (match) setActiveIndex(match.idx);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.25] }
    );

    sections.forEach((s) => observer.observe(s.el));
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const moveToActive = (targetIndex: number) => {
      const el = nav.querySelector<HTMLElement>(`[data-nav-index="${targetIndex}"]`);
      if (!el) return;
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const targetX = elRect.left - navRect.left + elRect.width / 2;

      animate(ambienceX.current, targetX, {
        type: 'spring',
        stiffness: 240,
        damping: 26,
        onUpdate: (v) => {
          ambienceX.current = v;
          nav.style.setProperty('--ambience-x', `${v}px`);
        },
      });
    };

    moveToActive(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const handleMove = (e: MouseEvent) => {
      const rect = nav.getBoundingClientRect();
      const x = e.clientX - rect.left;
      setHovered(true);
      spotlightX.current = x;
      nav.style.setProperty('--spotlight-x', `${x}px`);
    };

    const handleLeave = () => {
      setHovered(false);
      const el = nav.querySelector<HTMLElement>(`[data-nav-index="${activeIndex}"]`);
      if (!el) return;
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const targetX = elRect.left - navRect.left + elRect.width / 2;
      animate(spotlightX.current, targetX, {
        type: 'spring',
        stiffness: 220,
        damping: 24,
        onUpdate: (v) => {
          spotlightX.current = v;
          nav.style.setProperty('--spotlight-x', `${v}px`);
        },
      });
    };

    nav.addEventListener('mousemove', handleMove);
    nav.addEventListener('mouseleave', handleLeave);
    return () => {
      nav.removeEventListener('mousemove', handleMove);
      nav.removeEventListener('mouseleave', handleLeave);
    };
  }, [activeIndex]);

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className={cn(
        'relative hidden h-10 items-center overflow-hidden rounded-lg border rule-hairline bg-[var(--nav-bg)] px-1.5 md:flex',
        className
      )}
    >
      <ul className="relative z-10 flex h-full items-center gap-0.5">
        {items.map((item, idx) => (
          <li key={item.href} className="flex h-full items-center">
            <a
              href={item.href}
              data-nav-index={idx}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                'rounded-md px-3.5 py-1.5 text-sm transition-colors duration-150',
                activeIndex === idx
                  ? 'text-[var(--text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>

      {/* Cursor-tracking hover light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        style={{
          opacity: hovered ? 1 : 0,
          background:
            'radial-gradient(110px circle at var(--spotlight-x, 50%) 100%, rgba(var(--spotlight-rgb), var(--spotlight-alpha)) 0%, transparent 65%)',
        }}
      />

      {/* Spring-tracked bottom indicator hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px]"
        style={{
          background:
            'radial-gradient(48px circle at var(--ambience-x, 40px) 0%, var(--accent-coral) 0%, transparent 100%)',
        }}
      />
    </nav>
  );
}
