import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { MetricEngine } from '@/lib/metrics/engine';
import { AnimatedCounter } from '@/components/client-report/AnimatedCounter';
import { ContentGallery } from '@/components/client-report/ContentGallery';
import { ChevronRight, Users, CheckCircle2, Clock, Activity, Video } from 'lucide-react';

interface CampaignDetailPageProps {
  params: Promise<{ secureSlug: string; campaignSlug: string }>;
}

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const { secureSlug, campaignSlug } = await params;
  const campaignData = ClientReportResolver.resolveCampaign(secureSlug, campaignSlug);

  if (!campaignData) {
    notFound();
  }

  const { campaign, brand, content, creators, snapshot } = campaignData;
  const meta = campaign.metadata || {};
  const metrics = campaign.metrics;

  return (
    <div className="shell py-10 space-y-10">
      {/* Breadcrumb Hierarchy */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-3)]">
        <Link href={`/report/${secureSlug}`} className="hover:text-[var(--brand)] transition-colors">
          {snapshot.client.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/report/${secureSlug}/campaigns`} className="hover:text-[var(--brand)] transition-colors">
          Campaigns
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[var(--text)] font-bold">{campaign.name}</span>
      </div>

      {/* Campaign Header */}
      <div className="card p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-t-4 border-t-[var(--brand)]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-bold uppercase text-[var(--brand-ink)] bg-[var(--brand-050)] px-3 py-1 rounded-lg border border-[var(--brand-100)]">
              {brand?.name}
            </span>
            <span className="text-xs font-semibold px-3 py-0.5 rounded-full bg-[var(--ok-050)] text-[var(--ok)] border border-[var(--ok-100)]">
              {campaign.status}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-black text-[var(--text)] tracking-tight">{campaign.name}</h1>
          <div className="flex items-center gap-3 text-xs text-[var(--text-3)] mt-2 font-medium">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[var(--brand)]" />
              {campaign.start_date} → {campaign.end_date}
            </span>
            <span>•</span>
            <span>Flight: {meta.daysLive || 11} Days Live</span>
          </div>
        </div>
      </div>

      {/* Flight Execution KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi purple p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Target vs Visited</span>
            <Users className="w-4 h-4 text-[var(--purple)]" />
          </div>
          <div className="kpi-val">
            {metrics.visited} / {metrics.targetInfluencers}
          </div>
          <div className="kpi-sub">Target Activation Quota</div>
        </div>

        <div className="kpi ok p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Confirmations</span>
            <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
          </div>
          <div className="kpi-val">
            {metrics.confirmations} ({metrics.confirmationRate}%)
          </div>
          <div className="kpi-sub">Booking Conversion Rate</div>
        </div>

        <div className="kpi brand p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Estimated Views</span>
            <Activity className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="kpi-val">
            <AnimatedCounter value={metrics.views} />
          </div>
          <div className="kpi-sub">Campaign Impression Footprint</div>
        </div>

        <div className="kpi info p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Media Deliverables</span>
            <Video className="w-4 h-4 text-[var(--info)]" />
          </div>
          <div className="kpi-val">
            {meta.totalMedia ? Number(meta.totalMedia).toLocaleString() : `${metrics.totalList} Profiles`}
          </div>
          <div className="kpi-sub">Reels, Stories, Posts & Reviews</div>
        </div>
      </div>

      {/* Campaign Content Gallery */}
      {content.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-black text-[var(--text)] tracking-tight">
            Campaign Media & Deliverables ({content.length})
          </h2>
          <ContentGallery content={content} />
        </section>
      )}
    </div>
  );
}
