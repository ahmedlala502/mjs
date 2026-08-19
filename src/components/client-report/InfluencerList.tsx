'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  ChevronDown,
  Sparkles,
  Award,
  MapPin,
  CheckCircle2,
  Eye,
  Users,
  UtensilsCrossed,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';
import { getCreatorSampleImages } from '@/lib/metrics/creator-samples';
import { CreatorModal } from './CreatorModal';
import { CreatorAvatar } from './CreatorAvatar';
import { PublishedSnapshot } from '@/lib/types/schema';

interface InfluencerListProps {
  creators: any[];
  slug: string;
  /** Optional published snapshot used to resolve each creator's sample image deliverables. */
  snapshot?: PublishedSnapshot;
}

const SampleImage: React.FC<{ src: string; name: string }> = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={src}
      alt={`${name} sample`}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
    />
  );
};

export const InfluencerList: React.FC<InfluencerListProps> = ({ creators, slug, snapshot }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [tierFilter, setTierFilter] = useState<string>('all');
  const [tagFilter, setTagFilter] = useState<'all' | 'vip' | 'elit'>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'views' | 'followers' | 'er' | 'deliverables'>('views');
  const [visibleCount, setVisibleCount] = useState<number>(18);
  const [activeCreator, setActiveCreator] = useState<any | null>(null);

  const pageSize = 18;

  const tiers = ['all', 'Mega', 'Macro', 'Mid', 'Micro', 'Nano'];
  const platforms = ['all', 'Instagram', 'TikTok', 'Snapchat', 'YouTube'];
  const cities = useMemo(() => ['all', ...Array.from(new Set(creators.map(c => c.city).filter(Boolean)))], [creators]);

  // Extract all unique brand names
  const allBrands = useMemo(() => {
    const set = new Set<string>();
    for (const c of creators) {
      if (c.metrics?.brands) {
        for (const b of c.metrics.brands) set.add(b);
      }
    }
    return ['all', ...Array.from(set).sort()];
  }, [creators]);

  const filtered = useMemo(() => {
    return creators
      .filter(cr => {
        const tier = cr.metadata?.tier || 'Macro';
        if (tierFilter !== 'all' && tier.toLowerCase() !== tierFilter.toLowerCase()) return false;
        if (tagFilter === 'vip' && !cr.metadata?.vip) return false;
        if (tagFilter === 'elit' && !cr.metadata?.elit) return false;
        if (cityFilter !== 'all' && cr.city?.toLowerCase() !== cityFilter.toLowerCase()) return false;
        if (brandFilter !== 'all' && !cr.metrics?.brands?.includes(brandFilter)) return false;
        if (platformFilter !== 'all' && (cr.primary_platform || 'Instagram').toLowerCase() !== platformFilter.toLowerCase()) return false;

        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchesHandle = cr.username?.toLowerCase().includes(q);
          const matchesName = cr.display_name?.toLowerCase().includes(q);
          const matchesCity = cr.city?.toLowerCase().includes(q);
          const matchesNiche = cr.metadata?.niche?.toLowerCase().includes(q);
          if (!matchesHandle && !matchesName && !matchesCity && !matchesNiche) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aViews = a.metrics?.views || Math.round(a.followers * 0.42);
        const bViews = b.metrics?.views || Math.round(b.followers * 0.42);
        if (sortBy === 'views') return bViews - aViews;
        if (sortBy === 'followers') return b.followers - a.followers;
        if (sortBy === 'er') return (b.metrics?.engagementRate || 4.2) - (a.metrics?.engagementRate || 4.2);
        const aDel = a.metrics?.clientContentCount || a.metadata?.deliverables || 2;
        const bDel = b.metrics?.clientContentCount || b.metadata?.deliverables || 2;
        return bDel - aDel;
      });
  }, [creators, tierFilter, tagFilter, cityFilter, brandFilter, platformFilter, searchQuery, sortBy]);

  // Grows in place ("Load more") instead of jumping to a new page — keeps
  // everything already loaded visible while pulling in more media.
  const visibleItems = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = visibleCount < filtered.length;

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<any>>, val: any) => {
    setter(val);
    setVisibleCount(pageSize);
  };

  return (
    <div className="space-y-6">
      {/* Search & Control Filter Bar */}
      <div className="card p-5 rounded-2xl space-y-4 bg-[var(--surface)] border border-[var(--border)]">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-3)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search across verified creators by name, @handle, city, or niche specialization..."
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setVisibleCount(pageSize);
            }}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text)] focus:outline-hidden focus:border-[var(--brand)] transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border)]">
          {/* Tier Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="text-[10px] font-bold text-[var(--text-3)] uppercase mr-1">Tier:</span>
            {tiers.map(t => (
              <button
                key={t}
                onClick={() => handleFilterChange(setTierFilter, t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  tierFilter === t
                    ? 'bg-[var(--brand-050)] text-[var(--brand-ink)] border border-[var(--brand-100)] shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--text-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {t === 'all' ? 'All Tiers' : t}
              </button>
            ))}
          </div>

          {/* Badges, Brand, City & Sort Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            {/* VIP / Elite Quick Tags */}
            <button
              onClick={() => handleFilterChange(setTagFilter, tagFilter === 'vip' ? 'all' : 'vip')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                tagFilter === 'vip'
                  ? 'bg-[var(--warn-050)] text-[var(--warn)] border-[var(--warn)] shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border)] hover:bg-[var(--surface-3)]'
              }`}
            >
              <Sparkles className="w-3 h-3 text-[var(--warn)]" />
              <span>VIP</span>
            </button>
            <button
              onClick={() => handleFilterChange(setTagFilter, tagFilter === 'elit' ? 'all' : 'elit')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                tagFilter === 'elit'
                  ? 'bg-[var(--purple-050)] text-[var(--purple-ink)] border-[var(--purple-100)] shadow-xs'
                  : 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border)] hover:bg-[var(--surface-3)]'
              }`}
            >
              <Award className="w-3 h-3 text-[var(--purple)]" />
              <span>Elite</span>
            </button>

            {/* Platform Dropdown */}
            <select
              value={platformFilter}
              onChange={e => handleFilterChange(setPlatformFilter, e.target.value)}
              className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
              aria-label="Filter by Platform"
            >
              {platforms.map(p => (
                <option key={p} value={p}>{p === 'all' ? 'All Platforms' : p}</option>
              ))}
            </select>

            {/* Brand Dropdown */}
            <select
              value={brandFilter}
              onChange={e => handleFilterChange(setBrandFilter, e.target.value)}
              className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
              aria-label="Filter by Brand"
            >
              {allBrands.map(b => (
                <option key={b} value={b}>{b === 'all' ? 'All Brands' : b}</option>
              ))}
            </select>

            {/* City Dropdown */}
            <select
              value={cityFilter}
              onChange={e => handleFilterChange(setCityFilter, e.target.value)}
              className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
              aria-label="Filter by City"
            >
              {cities.map(c => (
                <option key={c} value={c}>{c === 'all' ? 'All Cities' : c}</option>
              ))}
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="text-xs font-bold text-[var(--text)] bg-[var(--surface-2)] border border-[var(--border-strong)] rounded-lg px-2.5 py-1.5 focus:outline-hidden focus:border-[var(--brand)]"
              aria-label="Sort Creators"
            >
              <option value="views">Most Views</option>
              <option value="followers">Most Followers</option>
              <option value="er">Highest Eng. Rate</option>
              <option value="deliverables">Most Deliverables</option>
            </select>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-[var(--text-3)] pt-2 border-t border-[var(--border)]">
          <div>
            Showing <span className="font-bold text-[var(--text)]">{visibleItems.length.toLocaleString()}</span> of <span className="font-bold text-[var(--brand-ink)]">{filtered.length.toLocaleString()}</span> creators
          </div>
        </div>
      </div>

      {/* Grid of Large Detailed Creator Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {visibleItems.map(creator => {
          const meta = creator.metadata || {};
          const tier = meta.tier || 'Macro';
          const isVip = Boolean(meta.vip);
          const isElit = Boolean(meta.elit);
          const views = creator.metrics?.views || Math.round(creator.followers * 0.42);
          const deliverables = creator.metrics?.clientContentCount || meta.deliverables || 2;
          const activatedBrands = creator.metrics?.brands || [];
          const samples = getCreatorSampleImages(snapshot, creator.id, 4);

          return (
            <div
              key={creator.id}
              onClick={() => setActiveCreator(creator)}
              className="card rounded-3xl p-7 flex flex-col justify-between cursor-pointer group hover:-translate-y-1.5 transition-all duration-200 shadow-xs hover:shadow-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
            >
              <div>
                {/* Header Lockup */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-4">
                    <CreatorAvatar
                      src={creator.profile_image_url}
                      name={creator.display_name}
                      size={72}
                      rounded="2xl"
                      className="text-xl shadow-lg group-hover:scale-105 transition-transform"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-heading font-black text-lg text-[var(--text)] truncate group-hover:text-[var(--brand)] transition-colors">
                          {creator.display_name}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-[var(--ok)] shrink-0" />
                      </div>
                      <p className="text-xs font-semibold text-[var(--text-3)] truncate">
                        @{creator.username}
                      </p>
                      <div className="flex items-center gap-1 text-xs font-bold text-[var(--text-2)] mt-1">
                        <Users className="w-3.5 h-3.5 text-[var(--purple)]" />
                        <span>{MetricEngine.formatCompact(creator.followers)} followers</span>
                      </div>
                    </div>
                  </div>

                  {/* Tier Badge */}
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-[var(--brand-050)] text-[var(--brand-ink)] border border-[var(--brand-100)] shrink-0">
                    {tier}
                  </span>
                </div>

                {/* Badges & Location Line */}
                <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-medium text-[var(--text-2)]">
                  <span className="flex items-center gap-1 bg-[var(--surface-2)] px-2 py-0.5 rounded-md">
                    <MapPin className="w-3 h-3 text-[var(--brand)]" />
                    {creator.city || 'Riyadh'}
                  </span>
                  <span className="bg-[var(--surface-2)] px-2 py-0.5 rounded-md capitalize">
                    {creator.primary_platform || 'Instagram'}
                  </span>
                  {meta.niche || creator.niche ? (
                    <span className="bg-[var(--surface-2)] px-2 py-0.5 rounded-md">
                      {meta.niche || creator.niche}
                    </span>
                  ) : null}
                  {isVip && (
                    <span className="bg-[var(--warn-050)] text-[var(--warn)] border border-[var(--warn-100)] px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5" /> VIP
                    </span>
                  )}
                  {isElit && (
                    <span className="bg-[var(--purple-050)] text-[var(--purple-ink)] border border-[var(--purple-100)] px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1">
                      <Award className="w-2.5 h-2.5" /> Elite
                    </span>
                  )}
                </div>

                {/* 4-KPI Grid */}
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] mb-4 text-center">
                  <div>
                    <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Followers</div>
                    <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5 font-mono">
                      {MetricEngine.formatCompact(creator.followers)}
                    </div>
                  </div>

                  <div>
                    <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Total Views</div>
                    <div className="text-sm font-heading font-black text-[var(--purple-ink)] mt-0.5 font-mono">
                      {MetricEngine.formatCompact(views)}
                    </div>
                  </div>

                  <div>
                    <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Eng. Rate</div>
                    <div className="text-sm font-heading font-black text-[var(--ok)] mt-0.5 font-mono">
                      {creator.metrics?.engagementRate || 4.2}%
                    </div>
                  </div>

                  <div>
                    <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Deliverables</div>
                    <div className="text-sm font-heading font-black text-[var(--brand-ink)] mt-0.5 font-mono">
                      {deliverables} Assets
                    </div>
                  </div>
                </div>

                {/* Activated Brands Chips */}
                {activatedBrands.length > 0 && (
                  <div className="space-y-1.5 mb-2">
                    <div className="text-[10px] font-bold uppercase text-[var(--text-3)] flex items-center gap-1">
                      <UtensilsCrossed className="w-3 h-3 text-[var(--brand)]" />
                      Activated Brands ({activatedBrands.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {activatedBrands.slice(0, 4).map((b: string, i: number) => (
                        <span
                          key={i}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--text)]"
                        >
                          {b}
                        </span>
                      ))}
                      {activatedBrands.length > 4 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--brand-050)] text-[var(--brand-ink)]">
                          +{activatedBrands.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Sample Image Strip — creator's photo deliverables */}
                {samples.length > 0 && (
                  <div className="space-y-1.5 mb-2">
                    <div className="text-[10px] font-bold uppercase text-[var(--text-3)] flex items-center gap-1">
                      <Eye className="w-3 h-3 text-[var(--brand)]" />
                      Sample Work ({samples.length})
                    </div>
                    <div className="grid grid-cols-4 gap-1 rounded-xl overflow-hidden border border-[var(--border)]">
                      {samples.map((src, i) => (
                        <div key={i} className="relative aspect-square bg-[var(--surface-3)] overflow-hidden">
                          <SampleImage src={src} name={creator.display_name} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs font-bold text-[var(--brand)] group-hover:text-[var(--brand-ink)]">
                <span>View Full Profile & Deliverables</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Load More — grows the grid in place instead of jumping to a new page */}
      {hasMore && (
        <div className="flex flex-col items-center gap-2 pt-6">
          <button
            onClick={() => setVisibleCount(prev => prev + pageSize)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-bold text-[var(--text)] hover:bg-[var(--surface-2)] hover:shadow-xs transition-all cursor-pointer min-h-[44px]"
          >
            <span>Load {Math.min(pageSize, filtered.length - visibleCount)} more creators</span>
            <ChevronDown className="w-4 h-4" />
          </button>
          <span className="text-[11px] text-[var(--text-3)]">
            {filtered.length - visibleCount} more available
          </span>
        </div>
      )}

      {/* Creator Detail Inspector Modal */}
      {activeCreator && (
        <CreatorModal
          creator={activeCreator}
          slug={slug}
          onClose={() => setActiveCreator(null)}
        />
      )}
    </div>
  );
};
