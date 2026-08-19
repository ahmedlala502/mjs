'use client';

import React, { useState, useMemo } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { CampaignCard } from './CampaignCard';

interface CampaignListProps {
  campaigns: any[];
  slug: string;
}

export const CampaignList: React.FC<CampaignListProps> = ({ campaigns, slug }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState<number>(24);

  const pageSize = 24;

  const brands = useMemo(() => ['all', ...Array.from(new Set(campaigns.map(c => c.brandName).filter(Boolean)))], [campaigns]);
  const statuses = useMemo(() => ['all', ...Array.from(new Set(campaigns.map(c => c.status).filter(Boolean)))], [campaigns]);

  const filtered = useMemo(() => {
    return campaigns.filter(c => {
      if (brandFilter !== 'all' && c.brandName.toLowerCase() !== brandFilter.toLowerCase()) return false;
      if (statusFilter !== 'all' && c.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesName = c.name?.toLowerCase().includes(q);
        const matchesBrand = c.brandName?.toLowerCase().includes(q);
        if (!matchesName && !matchesBrand) return false;
      }
      return true;
    });
  }, [campaigns, brandFilter, statusFilter, searchQuery]);

  const visibleItems = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = visibleCount < filtered.length;

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>, val: string) => {
    setter(val);
    setVisibleCount(pageSize);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="card-luxury p-6 rounded-2xl space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-3)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search across 97 campaign flights by name or brand..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setVisibleCount(pageSize);
            }}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-sm font-semibold text-[var(--text)] focus:outline-hidden focus:border-[var(--brand)] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-3">
            {/* Brand Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--text-3)] uppercase">Brand:</span>
              <select
                value={brandFilter}
                onChange={e => handleFilterChange(setBrandFilter, e.target.value)}
                className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-xl px-3 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
              >
                {brands.map(b => (
                  <option key={b} value={b}>{b === 'all' ? 'All Brands' : b}</option>
                ))}
              </select>
            </div>

            {/* Status Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--text-3)] uppercase">Status:</span>
              <select
                value={statusFilter}
                onChange={e => handleFilterChange(setStatusFilter, e.target.value)}
                className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-xl px-3 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
              >
                {statuses.map(s => (
                  <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-xs text-[var(--text-3)]">
            Showing <span className="font-bold text-[var(--text)]">{visibleItems.length}</span> of <span className="font-bold text-[var(--brand-ink)]">{filtered.length}</span> flights
          </div>
        </div>
      </div>

      {/* Grid of Campaign Flights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleItems.map(campaign => (
          <CampaignCard key={campaign.id} campaign={campaign} slug={slug} />
        ))}
      </div>

      {/* Load More — grows the grid in place instead of jumping to a new page */}
      {hasMore && (
        <div className="flex flex-col items-center gap-2 pt-6">
          <button
            onClick={() => setVisibleCount(prev => prev + pageSize)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-2)] hover:shadow-xs transition-all cursor-pointer min-h-[44px]"
          >
            <span>Load {Math.min(pageSize, filtered.length - visibleCount)} more flights</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <span className="text-[11px] text-[var(--text-3)]">
            {filtered.length - visibleCount} more available
          </span>
        </div>
      )}
    </div>
  );
};
