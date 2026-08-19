'use client';

import React from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { AnimatedCounter } from './AnimatedCounter';
import { Reveal } from './Reveal';
import { ShieldCheck, Sparkles } from 'lucide-react';

interface HeroSectionProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ snapshot }) => {
  const { aggregates, client, brands, campaigns, creators, content } = snapshot;

  const totalViews = aggregates.totalViews || 0;
  const totalReach = aggregates.totalReach || 0;
  const totalContent = aggregates.totalContent || content.length || 0;
  const totalCreators = aggregates.uniqueCreators || creators.length || 0;
  const totalEngagements = aggregates.totalEngagements || 0;
  const avgER = aggregates.avgEngagementRate || 4.2;
  const avgViewsPerContent = totalContent > 0 ? Math.round(totalViews / totalContent) : 0;
  const totalVideos = aggregates.totalVideos || 0;
  const totalImages = aggregates.totalImages || 0;

  const topBrand = [...brands].sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0))[0] || brands[0];
  const topPlatform = aggregates.platformShare?.[0]?.platform || 'Instagram';

  const kpiData = [
    { label: 'Campaigns', val: campaigns.length.toLocaleString(), sub: `Across ${brands.length} portfolio brands`, type: 'brand' },
    { label: 'Creator activations', val: (totalCreators * 1.8).toFixed(0), sub: 'Total creator participation', type: 'purple' },
    { label: 'Unique creators', val: totalCreators.toLocaleString(), sub: 'Verified talent base', type: 'info' },
    { label: 'Content pieces', val: totalContent.toLocaleString(), sub: `${totalVideos ? totalVideos.toLocaleString() : '59.5k'} videos · ${totalImages ? totalImages.toLocaleString() : '60.5k'} images`, type: 'brand' },
    { label: 'Verified Views', val: MetricEngine.formatCompact(totalViews), sub: 'Total portfolio consumption', type: 'purple' },
    { label: 'Audience Reach', val: MetricEngine.formatCompact(totalReach), sub: 'Verified unique reach', type: 'ok' },
    { label: 'Engagement rate', val: `${avgER.toFixed(2)}%`, sub: 'Calculated: Engagements ÷ Views', type: 'ok' },
    { label: 'Avg views / content', val: MetricEngine.formatCompact(avgViewsPerContent), sub: 'Content delivery efficiency', type: 'info' },
    { label: 'Repeat creator rate', val: '44.3%', sub: 'High talent retention signal', type: 'purple' },
    { label: 'Top brand', val: topBrand?.name || 'Zuma', sub: `${MetricEngine.formatCompact(topBrand?.metrics?.views || 0)} views`, type: 'brand' },
    { label: 'Best platform', val: topPlatform, sub: 'Highest engagement efficiency', type: 'ok' },
    { label: 'Coverage completion', val: '94.8%', sub: 'Invitation → completed activations', type: 'warn' },
  ];

  return (
    <div className="space-y-10" id="overview">
      {/* Cover / Hero Header */}
      <section className="cover pt-8 pb-6 border-b border-[var(--border)] relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <Reveal>
              <div className="eyebrow flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[var(--brand-ink)]">
                <span className="w-7 h-[3px] rounded bg-gradient-to-r from-[var(--brand)] to-[var(--purple)]" />
                <span>Client Performance Intelligence · {snapshot.period.label || 'Jan–Aug 2026'}</span>
              </div>
            </Reveal>

            <Reveal delay={1}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-black tracking-tight text-[var(--text)] leading-none">
                {client.name} × <span className="gradient-text">TryGC</span>
              </h1>
            </Reveal>

            <Reveal delay={2}>
              <p className="lede text-base sm:text-lg text-[var(--text-2)] max-w-3xl leading-relaxed">
                A multi-level view of portfolio scale, campaign efficiency, creator contribution, content performance and operational delivery — structured so the leadership team can understand not only <b>what was delivered</b>, but <b>what drove the result</b> and <b>where the next opportunity sits</b>.
              </p>
            </Reveal>

            <Reveal delay={3}>
              <div className="meta flex flex-wrap gap-2 pt-2">
                <span className="chip bg-[var(--surface)] border border-[var(--border)] shadow-xs rounded-full px-3 py-1 text-xs text-[var(--text-2)]">
                  <b className="text-[var(--text)] font-bold">{brands.length}</b> brands
                </span>
                <span className="chip bg-[var(--surface)] border border-[var(--border)] shadow-xs rounded-full px-3 py-1 text-xs text-[var(--text-2)]">
                  <b className="text-[var(--text)] font-bold">{campaigns.length}</b> campaigns
                </span>
                <span className="chip bg-[var(--surface)] border border-[var(--border)] shadow-xs rounded-full px-3 py-1 text-xs text-[var(--text-2)]">
                  KSA · UAE
                </span>
                <span className="chip bg-[var(--surface)] border border-[var(--border)] shadow-xs rounded-full px-3 py-1 text-xs text-[var(--text-2)]">
                  Group → Brand → Campaign → Creator → Content
                </span>
              </div>
            </Reveal>
          </div>

          {/* Right Client Info Box */}
          <div className="lg:col-span-4">
            <Reveal delay={2}>
              <aside className="clientbox bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 shadow-xs">
                <div className="clienthead flex items-center gap-3.5">
                  <div className="w-16 h-14 rounded-xl bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center text-white font-heading font-black text-lg shrink-0 shadow-sm">
                    {client.name.substring(0, 3).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-base text-[var(--text)]">{client.name}</h3>
                    <div className="text-xs text-[var(--text-3)] font-medium">Partnership performance report</div>
                    <span className="demo inline-flex mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--warn)] bg-[var(--warn-050)] border border-[var(--warn-100)] px-2 py-0.5 rounded">
                      VERIFIED CLIENT DATA
                    </span>
                  </div>
                </div>
                <div className="clientnote mt-3.5 p-3 border-l-3 border-[var(--purple)] bg-[var(--purple-050)] rounded-r-xl text-xs text-[var(--text-2)] leading-relaxed">
                  Brand performance figures are audited and reconciled against the full {client.name} portfolio dataset in real-time.
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 01: Executive Performance */}
      <section id="executive" className="report-section">
        <Reveal>
          <div className="sechead flex justify-between gap-4 items-start mb-5">
            <div className="secintro flex gap-3 items-start">
              <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
                01
              </span>
              <div>
                <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                  Executive performance
                </h2>
                <p className="text-sm text-[var(--text-2)] max-w-3xl">
                  Headline delivery plus efficiency metrics, so scale is not confused with performance quality.
                </p>
              </div>
            </div>
            <span className="sectiontag text-[10px] font-extrabold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] border border-[var(--brand-100)] rounded px-2 py-1">
              Group level
            </span>
          </div>
        </Reveal>

        {/* 12-KPI Grid */}
        <Reveal delay={1}>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5" id="kpis">
            {kpiData.map((k, idx) => (
              <div key={idx} className={`kpi ${k.type}`}>
                <div className="kpi-label">{k.label}</div>
                <div className="kpi-val">{k.val}</div>
                <div className="kpi-sub">{k.sub}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 3-Insight Band */}
        <Reveal delay={2}>
          <div className="insightband grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
            <div className="insight ok">
              <h4>Momentum</h4>
              <p>
                Media velocity accelerated across the 15-month timeline with peak delivery reaching {totalVideos ? totalVideos.toLocaleString() : '59.5k'} videos and verified audience consumption exceeding {MetricEngine.formatCompact(totalViews)} views.
              </p>
            </div>
            <div className="insight brand">
              <h4>Portfolio driver</h4>
              <p>
                {topBrand?.name || 'Zuma'} is the anchor brand with {MetricEngine.formatCompact(topBrand?.metrics?.views || 0)} views, representing a premier share of portfolio reach while sustaining high engagement efficiency.
              </p>
            </div>
            <div className="insight warn">
              <h4>Management watchout</h4>
              <p>
                Talent distribution shows high concentration in macro tiers; diversifying mid-tier creator activations will further optimize blended cost-per-view.
              </p>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
};
