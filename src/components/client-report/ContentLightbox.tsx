'use client';

import React, { useEffect, useState } from 'react';
import { X, Eye, Heart, MessageCircle, ExternalLink, Play, Sparkles, CheckCircle2, Video, Image as ImageIcon } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';
import { ContentItem } from './ContentCard';

interface ContentLightboxProps {
  item: ContentItem | null;
  onClose: () => void;
}

export const ContentLightbox: React.FC<ContentLightboxProps> = ({ item, onClose }) => {
  const [mediaFailed, setMediaFailed] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on item change
    setMediaFailed(false);
  }, [item?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!item) return null;

  const isVideo =
    item.content_type?.toLowerCase().includes('reel') ||
    item.content_type?.toLowerCase().includes('video') ||
    item.platform?.toLowerCase() === 'tiktok';

  const totalAssets = item.total_media || ((item.videos || 0) + (item.images || 0)) || 1;
  const mediaSrc = item.media_url || item.thumbnail_url;
  const hasMedia = Boolean(mediaSrc) && !mediaFailed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-3xl bg-[var(--surface)] overflow-hidden shadow-2xl border border-[var(--border)] flex flex-col md:flex-row max-h-[90vh] text-[var(--text)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition-all shadow-md cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Media Side (Left) */}
        <div className="md:w-1/2 bg-[var(--surface-3)] flex items-center justify-center relative overflow-hidden min-h-[320px]">
          {hasMedia ? (
            isVideo ? (
              <video
                src={mediaSrc}
                poster={item.thumbnail_url || undefined}
                controls
                playsInline
                preload="metadata"
                onError={() => setMediaFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={mediaSrc}
                alt={`${item.creatorName} — ${item.brandName}`}
                onError={() => setMediaFailed(true)}
                className="absolute inset-0 w-full h-full object-cover"
              />
            )
          ) : (
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--purple-ink)] via-[var(--surface-3)] to-[var(--brand-ink)] opacity-95 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shadow-2xl">
                {isVideo ? <Play className="w-7 h-7 ml-1" fill="currentColor" /> : <ImageIcon className="w-7 h-7" />}
              </div>
            </div>
          )}

          <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[var(--brand)] text-white flex items-center gap-1.5 shadow-md">
              {isVideo ? <Play className="w-3 h-3 fill-current" /> : <ImageIcon className="w-3 h-3" />}
              {item.content_type}
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-black/70 text-white capitalize">
              {item.platform}
            </span>
          </div>

          {totalAssets > 1 && (
            <div className="absolute bottom-4 left-4 z-10">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-black/70 text-white flex items-center gap-1.5 shadow-md">
                <Video className="w-3 h-3 text-[var(--brand)]" />
                {totalAssets} Deliverables in Flight
              </span>
            </div>
          )}
        </div>

        {/* Info & Metrics Side (Right) */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Brand & Campaign */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] px-2.5 py-1 rounded-lg border border-[var(--brand-100)]">
                {item.brandName}
              </span>
              <span className="text-xs font-bold text-[var(--text-3)]">•</span>
              <span className="text-xs font-bold text-[var(--text-2)] truncate">
                {item.campaignName}
              </span>
            </div>

            {/* Creator Identity */}
            <div className="flex items-center gap-3 mb-5 p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)]">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[var(--purple)] to-[var(--brand)] flex items-center justify-center font-heading font-black text-white text-sm overflow-hidden shrink-0 shadow-xs">
                {item.creatorName.substring(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-heading font-bold text-[var(--text)] truncate">{item.creatorName}</h4>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[var(--ok)]" />
                </div>
                <p className="text-xs font-semibold text-[var(--text-3)] truncate">@{item.creatorHandle}</p>
              </div>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--border)] mb-5 text-center">
              <div>
                <div className="text-[10px] font-bold text-[var(--text-3)] uppercase flex items-center justify-center gap-1">
                  <Eye className="w-3 h-3 text-[var(--purple)]" />
                  Views
                </div>
                <div className="text-base font-heading font-black text-[var(--text)] mt-1 font-mono">
                  {MetricEngine.formatCompact(item.views)}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold text-[var(--text-3)] uppercase flex items-center justify-center gap-1">
                  <Heart className="w-3 h-3 text-rose-500" />
                  Likes
                </div>
                <div className="text-base font-heading font-black text-[var(--text)] mt-1 font-mono">
                  {MetricEngine.formatCompact(item.likes)}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold text-[var(--text-3)] uppercase flex items-center justify-center gap-1">
                  <MessageCircle className="w-3 h-3 text-[var(--brand)]" />
                  Comments
                </div>
                <div className="text-base font-heading font-black text-[var(--text)] mt-1 font-mono">
                  {MetricEngine.formatCompact(item.comments)}
                </div>
              </div>
            </div>

            {/* Engagement Rate Badge */}
            <div className="p-3.5 rounded-2xl bg-[var(--ok-050)] border border-[var(--ok-100)] mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--ok)]" />
                <span className="text-xs font-bold text-[var(--text)]">Engagement Rate</span>
              </div>
              <span className="text-sm font-heading font-black text-[var(--ok)]">{item.engagement_rate}%</span>
            </div>
          </div>

          {/* External Link CTA */}
          <a
            href={item.url || `https://instagram.com/${item.creatorHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn pri inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl text-xs font-bold"
          >
            <span>Open Verified Deliverable on {item.platform}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
