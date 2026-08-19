import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { MetricEngine } from '@/lib/metrics/engine';
import { AnimatedCounter } from '@/components/client-report/AnimatedCounter';
import { CreatorCard } from '@/components/client-report/CreatorCard';
import { ContentGallery } from '@/components/client-report/ContentGallery';
import { CampaignCard } from '@/components/client-report/CampaignCard';
import { getCreatorSampleImages } from '@/lib/metrics/creator-samples';
import { ChevronRight, Eye, Radio, Users, MessageSquare, MapPin } from 'lucide-react';

interface BrandDetailPageProps {
  params: Promise<{ secureSlug: string; brandSlug: string }>;
}

export default async function BrandDetailPage({ params }: BrandDetailPageProps) {
  const { secureSlug, brandSlug } = await params;
  const brandData = ClientReportResolver.resolveBrand(secureSlug, brandSlug);

  if (!brandData) {
    notFound();
  }

  const { brand, campaigns, content, creators, snapshot } = brandData;
  const meta = brand.metadata || {};
  const cities = meta.cities || ['Riyadh'];

  return (
    <div className="shell py-10 space-y-10">
      {/* Breadcrumb Hierarchy */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-3)]">
        <Link href={`/report/${secureSlug}`} className="hover:text-[var(--brand)] transition-colors">
          {snapshot.client.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/report/${secureSlug}/brands`} className="hover:text-[var(--brand)] transition-colors">
          Brands
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[var(--text)] font-bold">{brand.name}</span>
      </div>

      {/* Brand Hero Header */}
      <div className="card p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-t-4 border-t-[var(--brand)]">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center font-heading font-black text-white text-xl shadow-xs shrink-0">
            {brand.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-heading font-black text-[var(--text)] tracking-tight">{brand.name}</h1>
              <span className="text-xs font-bold px-3 py-1 rounded-md bg-[var(--brand-050)] text-[var(--brand-ink)] border border-[var(--brand-100)]">
                {meta.type || 'Fine Dining'}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--text-3)] mt-1 font-medium">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[var(--brand)]" />
                {cities.join(', ')}
              </span>
              <span>•</span>
              <span>Origin: {meta.origin || 'International'}</span>
              <span>•</span>
              <span>{meta.venues || 1} {meta.venues === 1 ? 'Venue' : 'Venues'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Brand KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="kpi purple p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Video Views</span>
            <Eye className="w-4 h-4 text-[var(--purple)]" />
          </div>
          <div className="kpi-val">
            <AnimatedCounter value={brand.metrics.views} />
          </div>
          <div className="kpi-sub">Verified audience consumption</div>
        </div>

        <div className="kpi brand p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Total Reach</span>
            <Radio className="w-4 h-4 text-[var(--brand)]" />
          </div>
          <div className="kpi-val">
            <AnimatedCounter value={brand.metrics.reach} />
          </div>
          <div className="kpi-sub">Unique audience footprint</div>
        </div>

        <div className="kpi info p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Unique Creators</span>
            <Users className="w-4 h-4 text-[var(--info)]" />
          </div>
          <div className="kpi-val">
            <AnimatedCounter value={brand.metrics.uniqueCreators} />
          </div>
          <div className="kpi-sub">Active talent ambassadors</div>
        </div>

        <div className="kpi ok p-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-3)] uppercase mb-2">
            <span>Est. Engagements</span>
            <MessageSquare className="w-4 h-4 text-[var(--ok)]" />
          </div>
          <div className="kpi-val">
            <AnimatedCounter value={brand.metrics.engagements} />
          </div>
          <div className="kpi-sub">Audience interactions</div>
        </div>
      </div>

      {/* Brand Campaigns */}
      {campaigns.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-black text-[var(--text)] tracking-tight">Active Flights</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {campaigns.map(camp => (
              <CampaignCard key={camp.id} campaign={camp} slug={secureSlug} />
            ))}
          </div>
        </section>
      )}

      {/* Brand Top Creators */}
      {creators.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-black text-[var(--text)] tracking-tight">
            Top Creators for {brand.name} ({creators.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {creators.slice(0, 8).map(creator => (
              <CreatorCard key={creator.id} creator={creator} slug={secureSlug} sampleImages={getCreatorSampleImages(snapshot, creator.id, 4)} />
            ))}
          </div>
        </section>
      )}

      {/* Brand Content Gallery */}
      {content.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-black text-[var(--text)] tracking-tight">
            Verified Media for {brand.name} ({content.length})
          </h2>
          <ContentGallery content={content} />
        </section>
      )}
    </div>
  );
}
