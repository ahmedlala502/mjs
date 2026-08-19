'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  Filter,
} from 'lucide-react';
import { ContentCard, ContentItem } from './ContentCard';
import { ContentLightbox } from './ContentLightbox';

interface ContentGalleryProps {
  content: ContentItem[];
  itemsPerPage?: number;
  showControls?: boolean;
}

export const ContentGallery: React.FC<ContentGalleryProps> = ({
  content,
  itemsPerPage = 16,
  showControls = true,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'views' | 'engagements' | 'latest' | 'media'>('views');
  const [visibleCount, setVisibleCount] = useState<number>(itemsPerPage);
  const [activeItem, setActiveItem] = useState<ContentItem | null>(null);

  const platforms = useMemo(
    () => ['all', ...Array.from(new Set(content.map(c => c.platform?.toLowerCase()).filter(Boolean)))],
    [content]
  );
  const contentTypes = useMemo(
    () => ['all', ...Array.from(new Set(content.map(c => c.content_type).filter(Boolean)))],
    [content]
  );
  const brands = useMemo(
    () => ['all', ...Array.from(new Set(content.map(c => c.brandName).filter(Boolean)))],
    [content]
  );

  // Filter and sort items efficiently
  const filtered = useMemo(() => {
    return content
      .filter(c => {
        if (platformFilter !== 'all' && c.platform?.toLowerCase() !== platformFilter) return false;
        if (typeFilter !== 'all' && c.content_type?.toLowerCase() !== typeFilter.toLowerCase()) return false;
        if (brandFilter !== 'all' && c.brandName?.toLowerCase() !== brandFilter.toLowerCase()) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchesHandle = c.creatorHandle?.toLowerCase().includes(q);
          const matchesName = c.creatorName?.toLowerCase().includes(q);
          const matchesBrand = c.brandName?.toLowerCase().includes(q);
          const matchesCamp = c.campaignName?.toLowerCase().includes(q);
          if (!matchesHandle && !matchesName && !matchesBrand && !matchesCamp) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'views') return b.views - a.views;
        if (sortBy === 'engagements') return b.engagements - a.engagements;
        if (sortBy === 'media') return (b.total_media || 1) - (a.total_media || 1);
        return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
      });
  }, [content, platformFilter, typeFilter, brandFilter, searchQuery, sortBy]);

  const visibleItems = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = visibleCount < filtered.length;

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>, val: string) => {
    setter(val);
    setVisibleCount(itemsPerPage);
  };

  return (
    <div className="space-y-6">
      {/* Search & Control Bar */}
      {showControls && (
        <div className="card p-5 rounded-2xl space-y-3.5 bg-[var(--surface)] border border-[var(--border)]">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-3)] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search across verified media deliverables by creator (@handle), brand, or campaign..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setVisibleCount(itemsPerPage);
              }}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text)] focus:outline-hidden focus:border-[var(--brand)] transition-colors"
            />
          </div>

          {/* Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
            {/* Platforms */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <span className="text-[10px] font-bold text-[var(--text-3)] uppercase mr-1">Platform:</span>
              {platforms.map(p => (
                <button
                  key={p}
                  onClick={() => handleFilterChange(setPlatformFilter, p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                    platformFilter === p
                      ? 'bg-[var(--brand-050)] text-[var(--brand-ink)] border border-[var(--brand-100)] shadow-xs'
                      : 'bg-[var(--surface-2)] text-[var(--text-2)] hover:bg-[var(--surface-3)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Format, Brand & Sort Dropdowns */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={typeFilter}
                onChange={e => handleFilterChange(setTypeFilter, e.target.value)}
                className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
                aria-label="Filter by Format"
              >
                {contentTypes.map(t => (
                  <option key={t} value={t}>{t === 'all' ? 'All Formats' : t}</option>
                ))}
              </select>

              <select
                value={brandFilter}
                onChange={e => handleFilterChange(setBrandFilter, e.target.value)}
                className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
                aria-label="Filter by Brand"
              >
                {brands.map(b => (
                  <option key={b} value={b}>{b === 'all' ? 'All Brands' : b}</option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
                aria-label="Sort by"
              >
                <option value="views">Most Views</option>
                <option value="engagements">Highest Engagement</option>
                <option value="media">Total Deliverables</option>
                <option value="latest">Latest Published</option>
              </select>
            </div>
          </div>

          {/* Counter */}
          <div className="flex items-center justify-between text-xs text-[var(--text-3)] pt-2 border-t border-[var(--border)]">
            <div>
              Showing <span className="font-bold text-[var(--text)]">{visibleItems.length.toLocaleString()}</span> of <span className="font-bold text-[var(--brand-ink)]">{filtered.length.toLocaleString()}</span> items
            </div>
          </div>
        </div>
      )}

      {/* Grid of Rich Content Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {visibleItems.map(item => (
          <ContentCard
            key={item.id}
            item={item}
            onClick={() => setActiveItem(item)}
          />
        ))}
      </div>

      {/* Load More — grows the grid in place instead of jumping to a new page */}
      {hasMore && (
        <div className="flex flex-col items-center gap-2 pt-2">
          <button
            onClick={() => setVisibleCount(prev => prev + itemsPerPage)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-2)] hover:shadow-xs transition-all cursor-pointer min-h-[44px]"
          >
            <span>Load {Math.min(itemsPerPage, filtered.length - visibleCount)} more items</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <span className="text-[11px] text-[var(--text-3)]">
            {filtered.length - visibleCount} more available
          </span>
        </div>
      )}

      {/* Lightbox Modal */}
      {activeItem && (
        <ContentLightbox item={activeItem} onClose={() => setActiveItem(null)} />
      )}
    </div>
  );
};
