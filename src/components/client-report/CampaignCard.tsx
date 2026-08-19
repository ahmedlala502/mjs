'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Users, ArrowRight, Activity, Video } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';

interface CampaignCardProps {
  campaign: {
    id: string;
    brand_id: string;
    brandName: string;
    name: string;
    slug: string;
    status: string;
    start_date: string;
    end_date: string;
    metadata: any;
    metrics: {
      targetInfluencers: number;
      totalList: number;
      visited: number;
      coverageRate: number;
      confirmations: number;
      confirmationRate: number;
      velocity: number;
      views: number;
      engagements: number;
      totalMedia?: number;
    };
  };
  slug: string;
}

export const CampaignCard: React.FC<CampaignCardProps> = ({ campaign, slug }) => {
  const meta = campaign.metadata || {};
  const metrics = campaign.metrics;

  return (
    <div className="card-luxury flex flex-col justify-between p-5 rounded-2xl group border-t-3 border-t-[var(--brand)]">
      <div>
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--brand-ink)] bg-[var(--brand-050)] px-2.5 py-0.5 rounded-md border border-[var(--brand-100)]">
            {campaign.brandName}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--ok-050)] text-[var(--ok)] border border-[var(--ok-100)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)] animate-pulse" />
            {campaign.status}
          </span>
        </div>

        {/* Campaign Name */}
        <h3 className="text-base font-heading font-bold text-[var(--text)] tracking-tight mb-1.5 group-hover:text-[var(--brand)] transition-colors line-clamp-2">
          {campaign.name}
        </h3>

        {/* Dates */}
        <div className="flex items-center gap-2 text-xs text-[var(--text-3)] mb-4 font-medium">
          <Clock className="w-3.5 h-3.5 text-[var(--brand)]" />
          <span>{campaign.start_date} — {campaign.end_date}</span>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] mb-4">
          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Users className="w-3 h-3 text-[var(--purple)]" />
              Visited / Target
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {metrics.visited} / {metrics.targetInfluencers}
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[var(--ok)]" />
              Confirmations
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {metrics.confirmationRate}% ({metrics.confirmations})
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3 h-3 text-[var(--brand)]" />
              Est. Views
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {MetricEngine.formatCompact(metrics.views)}
            </div>
          </div>

          <div>
            <div className="text-[9.5px] font-bold text-[var(--text-3)] uppercase tracking-wider flex items-center gap-1">
              <Video className="w-3 h-3 text-[var(--info)]" />
              Total Media
            </div>
            <div className="text-sm font-heading font-black text-[var(--text)] mt-0.5">
              {meta.totalMedia ? Number(meta.totalMedia).toLocaleString() : `${metrics.totalList} Profiles`}
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <Link
        href={`/report/${slug}/campaigns/${campaign.slug || campaign.id}`}
        className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--border-strong)] text-[var(--text)] text-xs font-bold hover:bg-[var(--brand)] hover:text-white hover:border-[var(--brand)] transition-all group/btn"
      >
        <span>Flight Performance</span>
        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
};
