'use client';

import React, { useState } from 'react';
import { Eye, Heart, Play, Image as ImageIcon, Video, Sparkles } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';

export interface ContentItem {
  id: string;
  campaign_id: string;
  influencer_id: string;
  brand_id?: string;
  platform: string;
  content_type: string;
  url: string;
  thumbnail_url: string;
  media_url: string;
  videos?: number;
  images?: number;
  total_media?: number;
  views: number;
  likes: number;
  comments: number;
  engagements: number;
  engagement_rate: number;
  published_at: string;
  creatorName: string;
  creatorHandle: string;
  creatorAvatar: string;
  brandName: string;
  campaignName: string;
  featured?: boolean;
}

interface ContentCardProps {
  item: ContentItem;
  onClick: () => void;
}

export const ContentCard: React.FC<ContentCardProps> = ({ item, onClick }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const isVideo =
    item.content_type?.toLowerCase().includes('reel') ||
    item.content_type?.toLowerCase().includes('video') ||
    item.platform?.toLowerCase() === 'tiktok';

  const totalAssets = item.total_media || ((item.videos || 0) + (item.images || 0)) || 1;
  const hasThumb = Boolean(item.thumbnail_url) && !imgFailed;

  return (
    <div
      onClick={onClick}
      className="card rounded-2xl overflow-hidden cursor-pointer group flex flex-col justify-between p-0 border border-[var(--border)] bg-[var(--surface)] hover:-translate-y-1 transition-all duration-200 shadow-xs hover:shadow-md will-change-transform"
    >
      {/* Media Thumbnail Container (4:5 Aspect Ratio) */}
      <div className="relative aspect-4/5 w-full bg-[var(--surface-3)] overflow-hidden flex items-center justify-center">
        {hasThumb ? (
          <img
            src={item.thumbnail_url}
            alt={`${item.creatorName} — ${item.brandName} ${item.content_type}`}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-[var(--purple-ink)] via-[var(--surface-3)] to-[var(--brand-ink)] opacity-90 group-hover:scale-105 transition-transform duration-500" />
        )}

        {/* Bottom gradient scrim for legibility */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

        {/* Top-Left Platform & Type Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white border border-white/15 shadow-sm">
            {item.platform}
          </span>
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-[var(--brand)] text-white shadow-sm">
            {item.content_type}
          </span>
        </div>

        {/* Top-Right Total Assets Deliverables Badge */}
        {totalAssets > 1 && (
          <div className="absolute top-3 right-3 z-10">
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[var(--brand-ink)] text-white shadow-sm flex items-center gap-1">
              <Video className="w-3 h-3" />
              {totalAssets} Assets
            </span>
          </div>
        )}

        {/* Center Play / Photo Action Button Indicator */}
        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-[var(--brand)] group-hover:border-[var(--brand)] transition-all duration-300 shadow-xl z-10">
          {isVideo ? (
            <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
          ) : (
            <ImageIcon className="w-5 h-5" />
          )}
        </div>

        {/* Bottom Overlay Info on Thumbnail */}
        <div className="absolute bottom-0 inset-x-0 p-3 text-white z-10">
          <div className="flex items-center justify-between text-xs font-bold font-mono">
            <span className="flex items-center gap-1 text-white">
              <Eye className="w-3.5 h-3.5 text-[var(--purple-100)]" />
              {MetricEngine.formatCompact(item.views)}
            </span>
            <span className="flex items-center gap-1 text-slate-200">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              {MetricEngine.formatCompact(item.likes || item.engagements)}
            </span>
          </div>
        </div>
      </div>

      {/* Creator & Brand Details Body */}
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[var(--brand-ink)] uppercase tracking-wider truncate">
            {item.brandName}
          </span>
          <span className="text-[10px] font-semibold text-[var(--text-3)] font-mono">
            {item.published_at?.substring(0, 10)}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[var(--purple)] to-[var(--brand)] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
            {item.creatorName ? item.creatorName.substring(0, 2).toUpperCase() : 'CR'}
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-heading font-bold text-[var(--text)] truncate group-hover:text-[var(--brand)] transition-colors">
              {item.creatorName}
            </h4>
            <p className="text-[10.5px] font-medium text-[var(--text-3)] truncate">
              @{item.creatorHandle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
