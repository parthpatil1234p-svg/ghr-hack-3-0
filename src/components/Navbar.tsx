import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { EVENT_META } from '../data/eventData';
import { useTheme } from '../lib/useTheme';
import { SpotlightNav } from './ui/spotlight-nav';

const NAV_LINKS = [
  { label: 'Format', href: '#format' },
  { label: 'Tracks', href: '#tracks' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'Prizes', href: '#prizes' },
  { label: 'FAQ', href: '#faq' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <>
    <div aria-hidden="true" className="progressive-blur-top">
      <div />
      <div />
    </div>
    <header className="material-chrome sticky inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between px-6 py-4 lg:px-12">
        <a href="#top" className="flex items-center gap-3 focus:outline-none">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border rule-hairline bg-[var(--bg-deep)]">
            {/* Inspired subtle hexagonal code-bracket emblem */}
            <svg className="h-5 w-5 text-[var(--accent-coral)]" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true">
              <polygon points="7.5 3 16.5 3 21.5 12 16.5 21 7.5 21 2.5 12" />
              <path d="M9.5 9.5L7 12l2.5 2.5M14.5 9.5L17 12l-2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-display text-2xl tracking-wide text-[var(--text)]">
            GHR Hack 3.0
          </span>
        </a>

        <SpotlightNav items={NAV_LINKS} />

        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light warm ash theme' : 'Switch to dark last light theme'}
            title={theme === 'dark' ? 'Warm Ash (Light)' : 'Last Light (Dark)'}
            className="btn-secondary inline-flex h-9 w-9 cursor-pointer items-center justify-center p-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[var(--accent-amber)]" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent-coral)]" strokeWidth={1.6} />
            )}
          </button>
          <a
            href={EVENT_META.unstopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium"
          >
            Register on Unstop
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </a>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light warm ash theme' : 'Switch to dark last light theme'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border rule-hairline bg-[var(--bg-deep)] text-[var(--text)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[var(--accent-amber)]" strokeWidth={1.6} />
            ) : (
              <Moon className="h-4 w-4 text-[var(--accent-coral)]" strokeWidth={1.6} />
            )}
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border rule-hairline bg-[var(--bg-deep)] text-[var(--text)]"
          >
            {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t rule-hairline bg-[var(--bg-deep)] px-6 py-4 md:hidden">
          <div className="flex flex-col divide-y divide-[var(--rule)]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-sm text-[var(--text)]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-4">
            <a
              href={EVENT_META.unstopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex w-full items-center justify-center gap-1.5 py-2.5 text-sm font-medium"
            >
              Register on Unstop
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      )}
    </header>
    </>
  );
}
