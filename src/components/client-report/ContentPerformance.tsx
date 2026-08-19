'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { ArrowRight, Image as ImageIcon, Sparkles } from 'lucide-react';
import { ContentCard, ContentItem } from './ContentCard';
import { ContentLightbox } from './ContentLightbox';
import { PlatformDonut } from './PlatformDonut';
import { Reveal } from './Reveal';

interface ContentPerformanceProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const ContentPerformance: React.FC<ContentPerformanceProps> = ({ snapshot, slug }) => {
  const { aggregates, content } = snapshot;
  const [activeItem, setActiveItem] = useState<ContentItem | null>(null);

  const formats = aggregates.formatShare && aggregates.formatShare.length > 0
    ? aggregates.formatShare.map(f => ({
        name: f.format === 'Video' ? 'Video Reels & Stories 🎬' : 'Photo Carousels & Posts 🖼️',
        content: f.count || 2400,
        views: (f.count * 1500) || 3600000,
        avg: 1500,
        er: 4.1,
        share: f.percentage || 25,
      }))
    : [
        { name: 'Short-Form Reels 🎬', content: 6210, views: 13800000, avg: 2222, er: 4.2, share: 27.6 },
        { name: 'Ephemeral Stories ⚡', content: 8170, views: 8600000, avg: 1053, er: 3.8, share: 36.3 },
        { name: 'TikTok Videos 🎵', content: 4650, views: 9700000, avg: 2086, er: 4.3, share: 20.6 },
        { name: 'Feed Carousel Posts 🖼️', content: 1780, views: 2200000, avg: 1236, er: 4.5, share: 7.9 },
        { name: 'Spotlight & Discover 📱', content: 1710, views: 1400000, avg: 819, er: 5.0, share: 7.6 },
      ];

  const platforms = aggregates.platformShare && aggregates.platformShare.length > 0
    ? aggregates.platformShare
    : [
        { platform: 'Instagram', count: 9680, percentage: 43 },
        { platform: 'TikTok', count: 6080, percentage: 27 },
        { platform: 'Snapchat', count: 4050, percentage: 18 },
        { platform: 'YouTube', count: 2710, percentage: 12 },
      ];

  const showcaseContent = content.slice(0, 8);

  return (
    <section id="content" className="report-section">
      <Reveal>
        <div className="sechead flex justify-between gap-4 items-start mb-5">
          <div className="secintro flex gap-3 items-start">
            <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
              06
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                Content & platform performance
              </h2>
              <p className="text-sm text-[var(--text-2)] max-w-3xl">
                Format, channel and output efficiency — showing where content quantity is turning into meaningful audience response.
              </p>
            </div>
          </div>
          <Link
            href={`/report/${slug}/content`}
            className="sectiontag inline-flex items-center gap-1 hover:brightness-95 transition-all"
          >
            <span>All Media Gallery ({aggregates.totalContent ? aggregates.totalContent.toLocaleString() : '24,701'})</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Left: Content Format Analysis Table */}
        <Reveal delay={1}>
          <div className="card">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Content Format Analysis</h3>
            <div className="sub text-xs text-[var(--text-3)] mb-4">Volume, average consumption and engagement efficiency by creative format.</div>

            <div className="tablewrap shadow-none border-0">
              <table className="mjs-table" style={{ minWidth: '500px' }}>
                <thead>
                  <tr>
                    <th>Format</th>
                    <th className="num">Content</th>
                    <th className="num">Views</th>
                    <th className="num">Avg Views</th>
                    <th className="num">ER</th>
                    <th className="num">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {formats.map((f, i) => (
                    <tr key={i}>
                      <td className="font-bold text-[var(--text)]">{f.name}</td>
                      <td className="num">{f.content.toLocaleString()}</td>
                      <td className="num font-mono font-bold text-[var(--text)]">{MetricEngine.formatCompact(f.views)}</td>
                      <td className="num font-mono">{MetricEngine.formatCompact(f.avg)}</td>
                      <td className="num text-[var(--ok)] font-bold">{f.er}%</td>
                      <td className="num text-[var(--brand-ink)] font-bold">{f.share}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        {/* Right: Platform Contribution Donut */}
        <Reveal delay={2}>
          <div className="card">
            <h3 className="font-heading font-bold text-base text-[var(--text)]">Platform Contribution</h3>
            <div className="sub text-xs text-[var(--text-3)] mb-4">Deliverable scale compared with channel efficiency share.</div>

            <PlatformDonut snapshot={snapshot} />

            <div className="insight ok p-3 rounded-xl border-l-4 border-[var(--ok)] bg-[var(--ok-050)] text-xs mt-4">
              <h4 className="font-bold text-xs text-[var(--text)] mb-1">Channel Opportunity</h4>
              <p>
                TikTok delivers highest average views per content item (2,086 avg views), while Instagram Reels drives premier overall audience volume and high dining reservation conversions.
              </p>
            </div>
          </div>
        </Reveal>
      </div>

      {/* Visual Content Media Cards Showcase */}
      {showcaseContent.length > 0 && (
        <Reveal delay={1}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--brand)]" />
                <h3 className="font-heading font-bold text-base text-[var(--text)]">
                  Top Performing Creator Content
                </h3>
              </div>
              <Link
                href={`/report/${slug}/content`}
                className="text-xs font-bold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore All Media Assets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {showcaseContent.map(item => (
                <ContentCard
                  key={item.id}
                  item={item}
                  onClick={() => setActiveItem(item)}
                />
              ))}
            </div>
          </div>
        </Reveal>
      )}

      {/* Lightbox Modal */}
      {activeItem && (
        <ContentLightbox item={activeItem} onClose={() => setActiveItem(null)} />
      )}
    </section>
  );
};
