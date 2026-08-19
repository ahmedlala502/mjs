'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, Sparkles, MapPin, ArrowRight, Users, Radio, Images } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';
import { CreatorAvatar } from './CreatorAvatar';

interface CreatorCardProps {
  creator: {
    id: string;
    username: string;
    display_name: string;
    primary_platform: string;
    followers: number;
    city: string;
    country: string;
    niche: string;
    profile_image_url: string;
    metadata: any;
    metrics: {
      views: number;
      engagementRate: number;
      clientCampaignsCount: number;
      clientContentCount: number;
      brands: string[];
    };
    curation: {
      featured: boolean;
      pinned: boolean;
      featureHomepage: boolean;
    };
  };
  slug: string;
  /** Optional sample image thumbnails of the creator's photo deliverables (non-video). */
  sampleImages?: string[];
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
      className="w-full h-full object-cover"
    />
  );
};

export const CreatorCard: React.FC<CreatorCardProps> = ({ creator, slug, sampleImages }) => {
  const meta = creator.metadata || {};
  const tier = meta.tier || 'Micro';
  const isVip = Boolean(meta.vip);
  const isElit = Boolean(meta.elit);
  const images = sampleImages?.slice(0, 4) ?? [];
  const hasCover = images.length > 0;

  const getTierColor = (t: string) => {
    switch (t) {
      case 'Mega': return 'bg-[var(--purple-050)] text-[var(--purple-ink)] border-[var(--purple-100)]';
      case 'Macro': return 'bg-[var(--info-050)] text-[var(--info)] border-[var(--info-100)]';
      case 'Mid': return 'bg-[var(--ok-050)] text-[var(--ok)] border-[var(--ok-100)]';
      case 'Micro': return 'bg-[var(--warn-050)] text-[var(--warn)] border-[var(--warn-100)]';
      default: return 'bg-[var(--surface-2)] text-[var(--text-2)] border-[var(--border)]';
    }
  };

  return (
    <div className="card-luxury flex flex-col justify-between p-6 rounded-3xl group border-t-3 border-t-[var(--purple)]">
      <div>
        {/* Profile Cover Strip with sample images + overlapping avatar */}
        {hasCover && (
          <div className="relative -mx-6 -mt-6 mb-5 h-28 overflow-hidden rounded-t-3xl">
            <div className="grid grid-cols-4 gap-0.5 h-full w-full">
              {images.map((src, i) => (
                <div key={i} className="relative bg-[var(--surface-3)] overflow-hidden">
                  <SampleImage src={src} name={creator.display_name} />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-[var(--surface)]/40 to-transparent pointer-events-none" />
          </div>
        )}

        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className={`text-[10.5px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md border ${getTierColor(tier)}`}>
            {tier}
          </span>
          <div className="flex items-center gap-1">
            {isVip && (
              <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-md bg-[var(--warn-050)] text-[var(--warn)] border border-[var(--warn-100)] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[var(--warn)]" />
                VIP
              </span>
            )}
            {isElit && (
              <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-md bg-[var(--purple-050)] text-[var(--purple-ink)] border border-[var(--purple-100)] flex items-center gap-1">
                <Award className="w-3 h-3 text-[var(--purple)]" />
                Elite
              </span>
            )}
          </div>
        </div>

        {/* Creator Identity */}
        <div className="flex items-center gap-4 mb-4">
          <CreatorAvatar
            src={creator.profile_image_url}
            name={creator.display_name}
            size={64}
            rounded="2xl"
            className="text-lg group-hover:scale-105 transition-transform duration-300"
          />
          <div className="min-w-0">
            <h4 className="text-base font-heading font-bold text-[var(--text)] truncate group-hover:text-[var(--brand)] transition-colors">
              {creator.display_name}
            </h4>
            <p className="text-xs font-medium text-[var(--text-3)] truncate">@{creator.username}</p>
            <div className="flex items-center gap-1 text-xs font-bold text-[var(--text-2)] mt-1">
              <Users className="w-3.5 h-3.5 text-[var(--purple)]" />
              <span>{MetricEngine.formatCompact(creator.followers)} followers</span>
            </div>
          </div>
        </div>

        {/* Location, Platform & Niche */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-3)] mb-4 font-medium">
          <span className="flex items-center gap-1 bg-[var(--surface-2)] px-2 py-1 rounded-md">
            <MapPin className="w-3.5 h-3.5 text-[var(--brand)]" />
            {creator.city || 'Riyadh'}, Saudi Arabia
          </span>
          <span className="flex items-center gap-1 bg-[var(--surface-2)] px-2 py-1 rounded-md capitalize">
            <Radio className="w-3.5 h-3.5 text-[var(--brand)]" />
            {creator.primary_platform || 'Instagram'}
          </span>
          {creator.niche && (
            <span className="bg-[var(--surface-2)] px-2 py-1 rounded-md">
              {creator.niche}
            </span>
          )}
        </div>

        {/* Creator Metrics */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] mb-4 text-center">
          <div>
            <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Deliverables</div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {creator.metrics.clientContentCount || meta.deliverables || 1}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Views</div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {MetricEngine.formatCompact(creator.metrics.views)}
            </div>
          </div>
          <div>
            <div className="text-[9px] font-bold text-[var(--text-3)] uppercase">Eng. Rate</div>
            <div className="text-sm font-heading font-black text-[var(--ok)] mt-0.5">
              {creator.metrics.engagementRate}%
            </div>
          </div>
        </div>

        {/* Associated Brands */}
        {creator.metrics.brands.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {creator.metrics.brands.slice(0, 3).map((bName, idx) => (
              <span key={idx} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[var(--surface-3)] text-[var(--text-2)]">
                {bName}
              </span>
            ))}
            {creator.metrics.brands.length > 3 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--brand-050)] text-[var(--brand-ink)]">
                +{creator.metrics.brands.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <Link
        href={`/report/${slug}/influencers/${creator.username}`}
        className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text)] text-xs font-bold hover:bg-[var(--brand)] hover:text-white hover:border-[var(--brand)] transition-all group/btn"
      >
        <span className="flex items-center gap-1.5">
          {hasCover ? <Images className="w-3.5 h-3.5" /> : null}
          {hasCover ? 'View Profile & Samples' : 'View Profile & Content'}
        </span>
        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
};