import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { InfluencerList } from '@/components/client-report/InfluencerList';
import { Users } from 'lucide-react';

interface InfluencersPageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function InfluencersPage({ params }: InfluencersPageProps) {
  const { secureSlug } = await params;
  const result = ClientReportResolver.resolvePublishedReport(secureSlug);

  if (result.status !== 'ok' || !result.snapshot) {
    notFound();
  }

  const { snapshot } = result;
  // Full verified creator roster — every creator in the published snapshot is browsable here
  const creators = snapshot.creators;

  return (
    <div className="shell py-10 space-y-8">
      <div className="border-b border-[var(--border)] pb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--purple-ink)] uppercase tracking-wider mb-2">
          <Users className="w-4 h-4 text-[var(--purple)]" />
          <span>Curated Influencer Network</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          {snapshot.creators.length.toLocaleString()} Verified Creators
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          Elite and VIP hospitality content creators, food critics, and lifestyle influencers active across the {snapshot.client.name} portfolio.
        </p>
      </div>

      <InfluencerList creators={creators} slug={secureSlug} snapshot={snapshot} />
    </div>
  );
}
