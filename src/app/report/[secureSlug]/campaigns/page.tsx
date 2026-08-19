import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { CampaignList } from '@/components/client-report/CampaignList';
import { Flag } from 'lucide-react';

interface CampaignsPageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function CampaignsPage({ params }: CampaignsPageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  const { snapshot } = result;

  return (
    <div className="shell py-10 space-y-8">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--brand-ink)] uppercase tracking-wider mb-2">
          <Flag className="w-4 h-4 text-[var(--brand)]" />
          <span>Active & Historical Flights</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          {snapshot.campaigns.length} Campaign Flights
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          Monitor live influencer booking velocity, target coverage rates, confirmed venue visits, and verified media deliverables across all 17 hospitality brands.
        </p>
      </div>

      <CampaignList campaigns={snapshot.campaigns} slug={secureSlug} />
    </div>
  );
}
