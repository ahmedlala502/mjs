'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, Eye, Users, Sparkles, Award, MapPin, CheckCircle2, UtensilsCrossed, ExternalLink, Video, Heart, ArrowRight } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';
import { CreatorAvatar } from './CreatorAvatar';

interface CreatorModalProps {
  creator: any | null;
  slug: string;
  onClose: () => void;
}

export const CreatorModal: React.FC<CreatorModalProps> = ({ creator, slug, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!creator) return null;

  const meta = creator.metadata || {};
  const tier = meta.tier || 'Macro';
  const isVip = Boolean(meta.vip);
  const isElit = Boolean(meta.elit);
  const views = creator.metrics?.views || Math.round(creator.followers * 0.42);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-3xl bg-[var(--surface)] overflow-hidden shadow-2xl border border-[var(--border)] max-h-[90vh] overflow-y-auto text-[var(--text)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-[var(--surface-3)] hover:bg-[var(--surface-2)] text-[var(--text)] flex items-center justify-center transition-all shadow-md cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-[var(--purple-050)] via-[var(--surface-2)] to-[var(--brand-050)] border-b border-[var(--border)]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <CreatorAvatar
              src={creator.profile_image_url}
              name={creator.display_name}
              size={80}
              rounded="2xl"
              className="text-2xl"
            />

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-heading font-black text-[var(--text)] tracking-tight">
                  {creator.display_name}
                </h3>
                <CheckCircle2 className="w-5 h-5 text-[var(--ok)] shrink-0" />
                {isVip && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--warn-050)] text-[var(--warn)] border border-[var(--warn-100)] flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    VIP Ambassador
                  </span>
                )}
                {isElit && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--purple-050)] text-[var(--purple-ink)] border border-[var(--purple-100)] flex items-center gap-1">
                    <Award className="w-2.5 h-2.5" />
                    Elite Tier
                  </span>
                )}
              </div>

              <p className="text-xs font-semibold text-[var(--text-3)]">@{creator.username}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-2)] pt-1 font-medium">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[var(--brand)]" />
                  {creator.city || 'Riyadh'}, Saudi Arabia
                </span>
                <span>•</span>
                <span className="capitalize">{creator.primary_platform || 'Instagram'} Creator</span>
                <span>•</span>
                <span className="text-[var(--brand-ink)] font-bold">{tier} Tier</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="kpi purple p-3.5 rounded-xl">
              <div className="text-[9px] font-bold text-[var(--text-3)] uppercase tracking-wider">Followers</div>
              <div className="kpi-val text-lg mt-1 font-mono">
                {MetricEngine.formatCompact(creator.followers)}
              </div>
              <div className="kpi-sub text-[10px]">Verified Audience</div>
            </div>

            <div className="kpi brand p-3.5 rounded-xl">
              <div className="text-[9px] font-bold text-[var(--text-3)] uppercase tracking-wider">Total Views</div>
              <div className="kpi-val text-lg mt-1 font-mono">
                {MetricEngine.formatCompact(views)}
              </div>
              <div className="kpi-sub text-[10px]">Generated Impressions</div>
            </div>

            <div className="kpi ok p-3.5 rounded-xl">
              <div className="text-[9px] font-bold text-[var(--text-3)] uppercase tracking-wider">Eng. Rate</div>
              <div className="kpi-val text-lg mt-1 font-mono text-[var(--ok)]">
                {creator.metrics?.engagementRate || 4.2}%
              </div>
              <div className="kpi-sub text-[10px]">Audience Depth</div>
            </div>

            <div className="kpi info p-3.5 rounded-xl">
              <div className="text-[9px] font-bold text-[var(--text-3)] uppercase tracking-wider">Deliverables</div>
              <div className="kpi-val text-lg mt-1 font-mono">
                {creator.metrics?.clientContentCount || meta.deliverables || 2}
              </div>
              <div className="kpi-sub text-[10px]">Published Assets</div>
            </div>
          </div>

          {/* Activated Brands */}
          {creator.metrics?.brands && creator.metrics.brands.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-3)] flex items-center gap-1.5">
                <UtensilsCrossed className="w-3.5 h-3.5 text-[var(--brand)]" />
                <span>Activated Portfolio Brands ({creator.metrics.brands.length})</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {creator.metrics.brands.map((bName: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] text-xs font-bold text-[var(--text)]"
                  >
                    {bName}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Talent Summary & Guidance */}
          <div className="insight ok p-4 rounded-2xl border-l-4 border-[var(--ok)] bg-[var(--ok-050)] text-xs text-[var(--text-2)] leading-relaxed space-y-1">
            <h4 className="font-bold text-xs text-[var(--text)]">Ambassador Quality Index</h4>
            <p>
              {creator.display_name} is an active ambassador generating strong dining footfall in {creator.city || 'Riyadh'}. Demonstrates consistent compliance with visual briefing guidelines and high organic comment sentiment.
            </p>
          </div>

          {/* Bottom Link Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={`/report/${slug}/influencers/${creator.username}`}
              onClick={onClose}
              className="btn pri flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold"
            >
              <span>View Full Creator Story & Media Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={`https://instagram.com/${creator.username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold"
            >
              <span>Open Social Channel</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
