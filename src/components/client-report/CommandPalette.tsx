'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  LayoutDashboard,
  TrendingUp,
  UtensilsCrossed,
  Flag,
  Users,
  Image as ImageIcon,
  GitCompare,
  Lightbulb,
  Presentation,
  MapPin,
  ShieldCheck,
  CornerDownLeft,
} from 'lucide-react';

interface CommandPaletteProps {
  slug: string;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

/**
 * ⌘K command palette — instant keyboard navigation across the report surface.
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({ slug, onClose }) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const base = `/report/${slug}`;

  const commands: CommandItem[] = useMemo(() => [
    { id: 'overview', label: 'Executive Overview', hint: 'Full performance story', href: base, icon: LayoutDashboard },
    { id: 'trend', label: 'Performance Trend', hint: '15-month trajectory', href: `${base}/performance`, icon: TrendingUp },
    { id: 'brands', label: 'Brand Portfolio', hint: '17 hospitality brands', href: `${base}/brands`, icon: UtensilsCrossed },
    { id: 'campaigns', label: 'Campaign Flights', hint: '97 activations', href: `${base}/campaigns`, icon: Flag },
    { id: 'creators', label: 'Creator Directory', hint: '4,100 verified creators', href: `${base}/influencers`, icon: Users },
    { id: 'content', label: 'Content Gallery', hint: '24,701 media assets', href: `${base}/content`, icon: ImageIcon },
    { id: 'compare', label: 'Campaign Comparison', hint: 'Side-by-side matrix', href: `${base}/compare`, icon: GitCompare },
    { id: 'insights', label: 'Strategic Insights', hint: 'Recommendations', href: `${base}/insights`, icon: Lightbulb },
    { id: 'deck', label: 'Presentation Deck', hint: 'Fullscreen executive mode', href: `${base}/presentation`, icon: Presentation },
  ], [base]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(c => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on query change
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex(prev => Math.min(filtered.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex(prev => Math.max(0, prev - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = filtered[activeIndex];
        if (item) {
          onClose();
          router.push(item.href);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filtered, activeIndex, onClose, router]);

  return (
    <>
      <div className="cmd-backdrop" onClick={onClose} />
      <div className="cmd-panel" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--border)]">
          <Search className="w-4 h-4 text-[var(--text-3)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Jump to a section, brand, campaign, or creator…"
            className="flex-1 bg-transparent outline-none text-sm font-semibold text-[var(--text)] placeholder:text-[var(--text-3)]"
          />
          <kbd className="text-[10px] font-mono font-bold text-[var(--text-3)] bg-[var(--surface-3)] border border-[var(--border)] rounded-md px-2 py-1">ESC</kbd>
        </div>

        <div className="p-2.5 max-h-[46vh] overflow-y-auto">
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-xs font-semibold text-[var(--text-3)]">
              No matching destinations for “{query}”
            </div>
          )}
          {filtered.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`cmd-item ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  onClose();
                  router.push(item.href);
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex flex-col min-w-0">
                  <span className="truncate">{item.label}</span>
                  <span className="text-[10px] font-medium opacity-70 truncate">{item.hint}</span>
                </span>
                {idx === activeIndex && <CornerDownLeft className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 px-5 py-3 border-t border-[var(--border)] text-[10px] font-bold text-[var(--text-3)]">
          <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" /> KSA · UAE</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3 text-[var(--ok)]" /> Verified snapshot</span>
          <span className="ml-auto">↑↓ navigate · ↵ open</span>
        </div>
      </div>
    </>
  );
};
