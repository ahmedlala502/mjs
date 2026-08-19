'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PublishedSnapshot } from '@/lib/types/schema';
import { ThemeToggle } from '../ThemeToggle';
import { CommandPalette } from './CommandPalette';
import { ExportMenu } from './ExportMenu';
import { Presentation, Printer, Share2, Check, ChevronDown, UtensilsCrossed, Search, Download } from 'lucide-react';

interface ClientHeaderProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const ClientHeader: React.FC<ClientHeaderProps> = ({ snapshot, slug }) => {
  const pathname = usePathname();
  const basePath = `/report/${slug}`;
  const isOverview = pathname === basePath;
  const [copied, setCopied] = useState(false);
  const [showBrandMenu, setShowBrandMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 8);

  // Scroll Progress Bar + Header Elevation — rAF-throttled so a fast scroll
  // (esp. on the long, fully-scrollable report page) doesn't force a layout
  // read + React re-render on every single scroll event.
  useEffect(() => {
    const prog = document.getElementById('prog');
    let ticking = false;
    let lastScrolled = window.scrollY > 8;

    const measure = () => {
      ticking = false;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
      if (prog) prog.style.width = pct + '%';
      const isScrolled = window.scrollY > 8;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        setScrolled(isScrolled);
      }
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ⌘K / Ctrl+K command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Every section with its own dedicated route always links straight to that page —
  // only "Overview" and "Delivery" (no standalone route yet) stay as in-page anchors.
  const navLinks = [
    { label: 'Overview', href: basePath, path: basePath },
    { label: 'Trend', href: `${basePath}/performance`, path: `${basePath}/performance` },
    { label: 'Brands', href: `${basePath}/brands`, path: `${basePath}/brands` },
    { label: 'Campaigns', href: `${basePath}/campaigns`, path: `${basePath}/campaigns` },
    { label: 'Creators', href: `${basePath}/influencers`, path: `${basePath}/influencers` },
    { label: 'Content', href: `${basePath}/content`, path: `${basePath}/content` },
    { label: 'Delivery', href: `${basePath}#operations`, path: `${basePath}#operations` },
    { label: 'Compare', href: `${basePath}/compare`, path: `${basePath}/compare` },
    { label: 'Insights', href: `${basePath}/insights`, path: `${basePath}/insights` },
  ];

  const handleCopy = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <>
      <header className={`topbar glass${scrolled ? ' is-scrolled' : ''}`}>
        <div className="topbar-inner">
          {/* Brand Lockup */}
          <Link href={basePath} className="lockup hover:opacity-90 transition-opacity">
            <div className="trygc shimmer">GC</div>
            <span className="cross">×</span>
            <div className="mjslogo flex items-center justify-center font-heading font-black text-xs px-2 tracking-tight text-[var(--text)] bg-[var(--surface)] border border-[var(--border)] rounded-lg">
              {snapshot.client.name}
            </div>
            <div className="lock-text hidden md:block">
              <b>{snapshot.client.name} Performance</b>
              <span>TryGC Client Intelligence</span>
            </div>
          </Link>

          {/* Navigation Bar */}
          <nav className="nav" id="nav" aria-label="Main navigation">
            {navLinks.map(item => {
              const isActive = pathname === item.path || (item.label === 'Overview' && isOverview);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={isActive ? 'active' : ''}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Tools & Actions */}
          <div className="tools flex items-center gap-2">
            {/* ⌘K Search */}
            <button
              onClick={() => setShowPalette(true)}
              className="btn hidden md:inline-flex"
              title="Command palette (⌘K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden lg:inline text-[9px] font-mono font-bold text-[var(--text-3)] bg-[var(--surface-3)] border border-[var(--border)] rounded px-1.5 py-0.5">⌘K</kbd>
            </button>

            {/* Brand Switcher Quick Menu */}
            <div className="relative">
              <button
                onClick={() => setShowBrandMenu(!showBrandMenu)}
                className="btn hidden lg:inline-flex"
              >
                <UtensilsCrossed className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>{snapshot.brands.length} Brands</span>
                <ChevronDown className="w-3 h-3 text-[var(--text-3)]" />
              </button>

              {showBrandMenu && (
                <div
                  className="absolute right-0 mt-2 w-64 p-2 bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150 max-h-80 overflow-y-auto"
                  onMouseLeave={() => setShowBrandMenu(false)}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-3)] px-3 py-1.5">Direct Brand Jump</div>
                  {snapshot.brands.map(b => (
                    <Link
                      key={b.id}
                      href={`${basePath}/brands/${b.slug || b.id}`}
                      onClick={() => setShowBrandMenu(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-3)] transition-colors"
                    >
                      <span>{b.name}</span>
                      <span className="text-[10px] font-medium text-[var(--text-3)]">
                        {b.metrics?.views ? (b.metrics.views / 1e9).toFixed(1) + 'B' : '—'}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleCopy}
              className="btn"
              title="Share report link"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                  <span className="text-[var(--ok)] font-bold">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            {/* Export Menu */}
            <div className="relative">
              <button
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="btn pri"
                title="Export options"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export</span>
              </button>
              {showExportMenu && (
                <ExportMenu slug={slug} onClose={() => setShowExportMenu(false)} />
              )}
            </div>

            <ThemeToggle />

            <Link
              href={`${basePath}/presentation`}
              className="btn hidden xl:inline-flex bg-[var(--purple-050)] text-[var(--purple-ink)] border-[var(--purple-100)] hover:bg-[var(--purple-100)]"
            >
              <Presentation className="w-3.5 h-3.5 text-[var(--purple)]" />
              <span>Deck Mode</span>
            </Link>
          </div>
        </div>
      </header>

      {showPalette && (
        <CommandPalette slug={slug} onClose={() => setShowPalette(false)} />
      )}
    </>
  );
};
