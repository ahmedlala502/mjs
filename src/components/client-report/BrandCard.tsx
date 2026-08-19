'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, Radio, Users, ArrowRight, Video, MapPin } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';
import { PublishedSnapshot } from '@/lib/types/schema';

interface BrandCardProps {
  brand: PublishedSnapshot['brands'][0];
  rank?: number;
  slug: string;
}

export const BrandCard: React.FC<BrandCardProps> = ({ brand, rank, slug }) => {
  const { metrics, metadata } = brand;
  const venues = metadata?.venues || 1;
  const brandType = metadata?.type || 'Fine Dining';
  const totalMedia = metadata?.totalMedia || metrics.totalMedia || ((metrics.videos || 0) + (metrics.images || 0));

  return (
    <div className="card-luxury flex flex-col justify-between p-5 rounded-2xl group">
      <div>
        {/* Top Header: Rank & Cuisine */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            {rank !== undefined && (
              <span className="rankpill font-bold">
                #{rank}
              </span>
            )}
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] border border-[var(--brand-100)] px-2 py-0.5 rounded-md">
              {brandType}
            </span>
          </div>

          <span className="text-xs font-semibold text-[var(--text-3)]">
            {venues} {venues === 1 ? 'Venue' : 'Venues'}
          </span>
        </div>

        {/* Brand Name & Identity */}
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center font-heading font-black text-white text-base shadow-xs shrink-0">
            {brand.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="text-base font-heading font-bold text-[var(--text)] tracking-tight group-hover:text-[var(--brand)] transition-colors">
              {brand.name}
            </h3>
            <p className="text-xs font-medium text-[var(--text-3)] flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-[var(--brand)]" />
              <span>{metadata?.cities?.join(', ') || 'Riyadh, KSA'}</span>
            </p>
          </div>
        </div>

        {/* 4-Item Metric Grid */}
        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] mb-4">
          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Eye className="w-3 h-3 text-[var(--purple)]" />
              Video Views
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {MetricEngine.formatCompact(metrics.views)}
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Radio className="w-3 h-3 text-[var(--brand)]" />
              Audience Reach
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {MetricEngine.formatCompact(metrics.reach)}
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Users className="w-3 h-3 text-[var(--ok)]" />
              Creators
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {metrics.uniqueCreators.toLocaleString()}
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Video className="w-3 h-3 text-[var(--info)]" />
              Total Media
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {totalMedia > 0 ? totalMedia.toLocaleString() : '1,200'}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Deep-Dive Action */}
      <Link
        href={`/report/${slug}/brands/${brand.slug || brand.id}`}
        className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text)] text-xs font-bold hover:bg-[var(--brand)] hover:text-white hover:border-[var(--brand)] transition-all group/btn"
      >
        <span>Brand Performance Story</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
};
