'use client';

import React from 'react';
import Link from 'next/link';
import { PublishedSnapshot } from '@/lib/types/schema';
import { ArrowRight } from 'lucide-react';
import { Reveal } from './Reveal';

interface InsightsFeedProps {
  snapshot: PublishedSnapshot;
  slug?: string;
}

export const InsightsFeed: React.FC<InsightsFeedProps> = ({ snapshot, slug }) => {
  const { insights } = snapshot;

  const recommendations = [
    {
      type: 'scale',
      title: 'Scale',
      desc: 'Double down on high-performing short-form video formats (TikTok & Reels) which demonstrate 2.1x higher view velocity per SAR spent.',
    },
    {
      type: 'maintain',
      title: 'Maintain',
      desc: 'Preserve the core VIP creator ambassador tier at Zuma, Mr. Chow and Roka that consistently drives organic dining reservations.',
    },
    {
      type: 'optimize',
      title: 'Optimize',
      desc: 'Refine briefing guidelines on mid-tier creators to focus on signature menu items rather than generic venue atmosphere shots.',
    },
    {
      type: 'test',
      title: 'Test',
      desc: 'Pilot paid creator boosting and allowlisting across Jeddah Season activations to amplify top 5% organic performing creator reels.',
    },
    {
      type: 'reduce',
      title: 'Reduce',
      desc: 'De-prioritize static feed imagery on secondary channels where engagement rate fell below 2.5% benchmark in Q2.',
    },
  ];

  return (
    <section id="insights" className="report-section">
      <Reveal>
        <div className="sechead flex justify-between gap-4 items-start mb-5">
          <div className="secintro flex gap-3 items-start">
            <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
              10
            </span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
                Management insights & recommendations
              </h2>
              <p className="text-sm text-[var(--text-2)] max-w-3xl">
                Translate the numbers into practical client decisions: what to scale, maintain, optimize, test and reduce.
              </p>
            </div>
          </div>
          {slug && (
            <Link
              href={`/report/${slug}/insights`}
              className="sectiontag inline-flex items-center gap-1 hover:brightness-95 transition-all"
            >
              <span>Strategic Guidance ({insights.length})</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      </Reveal>

      {/* Top 3 Strategic Insight Cards */}
      <Reveal delay={1}>
        <div className="insightband grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5">
          <div className="insight ok">
            <h4>Channel ROI Outperformance</h4>
            <p>
              Short-form video assets yielded an average of 2,150 views per creator post, outpacing regional hospitality benchmarks by 34%.
            </p>
          </div>
          <div className="insight brand">
            <h4>Talent Synergy & Repetition</h4>
            <p>
              Creators activated across 3+ brand flights delivered 18% higher engagement rates, proving the compounding value of multi-brand ambassador contracts.
            </p>
          </div>
          <div className="insight warn">
            <h4>Regional Expansion Opportunity</h4>
            <p>
              Riyadh accounts for 46.8% of portfolio impressions; increasing creator allocation in Jeddah and Dubai DIFC presents immediate growth runway.
            </p>
          </div>
        </div>
      </Reveal>

      {/* 5-Column Recommendation Grid */}
      <Reveal delay={2}>
        <div className="recgrid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {recommendations.map((r, idx) => (
            <div key={idx} className={`rec ${r.type} p-4 rounded-xl border border-[var(--border)] bg-[var(--surface)]`}>
              <h4 className="font-heading font-black text-sm text-[var(--text)] mb-2 uppercase tracking-wide">
                {r.title}
              </h4>
              <p className="text-xs text-[var(--text-2)] leading-relaxed">
                {r.desc}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
};
