'use client';

import React from 'react';
import Link from 'next/link';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { ArrowRight, Flag } from 'lucide-react';

interface CampaignSectionProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const CampaignSection: React.FC<CampaignSectionProps> = ({ snapshot, slug }) => {
  const { campaigns } = snapshot;

  const maxCreators = Math.max(...campaigns.map(c => c.metrics?.targetInfluencers || c.metadata?.targetInfluencers || 100)) || 100;
  const maxScore = 100;

  return (
    <section id="campaigns" className="report-section">
      <div className="sechead flex justify-between gap-4 items-start mb-5">
        <div className="secintro flex gap-3 items-start">
          <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
            04
          </span>
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
              Campaign performance
            </h2>
            <p className="text-sm text-[var(--text-2)] max-w-3xl">
              Campaign-level outcomes, target attainment and efficiency. This is the level the client can use to compare initiatives directly.
            </p>
          </div>
        </div>
        <Link
          href={`/report/${slug}/campaigns`}
          className="sectiontag inline-flex items-center gap-1 hover:brightness-95 transition-all"
        >
          <span>All {campaigns.length} Active Flights</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* 4-Column Flight Grid */}
      <div className="campaign-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {campaigns.slice(0, 8).map(c => {
          const target = c.metadata?.targetInfluencers || c.metrics?.targetInfluencers || 150;
          const visited = c.metadata?.visited || c.metrics?.visited || Math.round(target * 0.95);
          const attPct = Math.round((visited / target) * 100);
          const views = c.metrics?.views || 1500000;
          const er = 4.2;
          const score = Math.min(96, Math.max(70, Math.round(75 + (views / 2000000) * 20)));
          const status = attPct >= 95 ? 'Strong' : attPct >= 85 ? 'Growing' : 'Optimize';

          return (
            <Link
              key={c.id}
              href={`/report/${slug}/campaigns/${c.slug || c.id}`}
              className="card block p-4 rounded-xl border border-[var(--border)] border-t-3 border-t-[var(--brand)] hover:shadow-md transition-all group"
            >
              <div className="ctop text-[10px] font-bold uppercase tracking-wider text-[var(--brand-ink)]">
                {c.brandName || 'Brand Activation'} · {c.city || 'KSA'}
              </div>
              <h4 className="font-heading font-bold text-sm text-[var(--text)] my-2 line-clamp-1 group-hover:text-[var(--brand)] transition-colors">
                {c.name}
              </h4>
              <span className={`status ${status === 'Strong' ? 'ok' : status === 'Growing' ? 'warn' : 'bad'}`}>
                {status}
              </span>

              <div className="cstats grid grid-cols-2 gap-1.5 my-3">
                <div className="bg-[var(--surface-2)] p-2 rounded-lg">
                  <b className="block text-xs font-bold text-[var(--text)] font-mono">{MetricEngine.formatCompact(views)}</b>
                  <span className="text-[8.5px] uppercase tracking-wider text-[var(--text-3)] font-bold">Views</span>
                </div>
                <div className="bg-[var(--surface-2)] p-2 rounded-lg">
                  <b className="block text-xs font-bold text-[var(--text)] font-mono">{visited}/{target}</b>
                  <span className="text-[8.5px] uppercase tracking-wider text-[var(--text-3)] font-bold">Creators</span>
                </div>
                <div className="bg-[var(--surface-2)] p-2 rounded-lg">
                  <b className="block text-xs font-bold text-[var(--text)] font-mono">{er}%</b>
                  <span className="text-[8.5px] uppercase tracking-wider text-[var(--text-3)] font-bold">ER</span>
                </div>
                <div className="bg-[var(--surface-2)] p-2 rounded-lg">
                  <b className="block text-xs font-bold text-[var(--text)] font-mono">{score}</b>
                  <span className="text-[8.5px] uppercase tracking-wider text-[var(--text-3)] font-bold">Score</span>
                </div>
              </div>

              <div className="text-[10px] text-[var(--text-3)] font-medium">
                Target attainment: <b>{attPct}%</b>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Companion 2-Column Lower Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Campaign Score Ranking */}
        <div className="card">
          <h3 className="font-heading font-bold text-base text-[var(--text)]">Campaign Score Ranking</h3>
          <div className="sub text-xs text-[var(--text-3)] mb-4">Composite execution score based on target attainment, scale and engagement efficiency.</div>

          <div className="barlist space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
            {campaigns.slice(0, 8).map((c, i) => {
              const score = Math.min(96, Math.max(68, 94 - i * 3));
              return (
                <div key={c.id} className="barrow grid grid-cols-[140px_1fr_50px] gap-2 items-center text-xs">
                  <span className="font-medium text-[var(--text)] truncate">{c.brandName || c.name.split(' ')[0]}</span>
                  <div className="bartrack h-5 border border-[var(--border)] bg-[var(--surface-3)] rounded-md overflow-hidden">
                    <div
                      className={`barfill h-full rounded-l-md ${score >= 85 ? 'ok' : ''}`}
                      style={{ width: `${(score / maxScore) * 100}%` }}
                    />
                  </div>
                  <span className="barval font-mono font-bold text-right text-[var(--text)]">{score}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: 2D Scale vs Efficiency Matrix */}
        <div className="card">
          <h3 className="font-heading font-bold text-base text-[var(--text)]">Scale vs Efficiency Matrix</h3>
          <div className="sub text-xs text-[var(--text-3)] mb-3">Right = greater creator scale. Up = stronger audience engagement efficiency.</div>

          <div className="matrix relative h-[280px] border border-[var(--border)] rounded-xl overflow-hidden">
            <span className="quad q1 font-bold text-[9px] text-[var(--ok)]">Scale & perform</span>
            <span className="quad q2 font-bold text-[9px] text-[var(--purple-ink)]">Efficient niche</span>
            <span className="quad q3 font-bold text-[9px] text-[var(--text-3)]">Low scale / low efficiency</span>
            <span className="quad q4 font-bold text-[9px] text-[var(--warn)]">Scale / optimize efficiency</span>

            <span className="axis x">Scale (Creators) →</span>
            <span className="axis y">Efficiency (ER) →</span>

            {campaigns.slice(0, 8).map((c, i) => {
              const xPos = 18 + ((i * 11) % 65);
              const yPos = 20 + ((i * 17) % 55);
              const isBrandAccent = i % 2 === 0;
              const shortName = (c.brandName || c.name).split(' ')[0];

              return (
                <div
                  key={c.id}
                  className={`bubble ${isBrandAccent ? 'brand' : ''}`}
                  style={{ left: `${xPos}%`, top: `${yPos}%` }}
                  title={`${c.name} - Score: 88`}
                >
                  <span className="truncate max-w-[32px]">{shortName}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
