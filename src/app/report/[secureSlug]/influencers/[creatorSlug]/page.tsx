import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { MetricEngine } from '@/lib/metrics/engine';
import { AnimatedCounter } from '@/components/client-report/AnimatedCounter';
import { ContentGallery } from '@/components/client-report/ContentGallery';
import { CreatorAvatar } from '@/components/client-report/CreatorAvatar';
import { ChevronRight, Eye, Sparkles, Award, MapPin, CheckCircle2, UtensilsCrossed, Images } from 'lucide-react';

interface CreatorDetailPageProps {
  params: Promise<{ secureSlug: string; creatorSlug: string }>;
}

export default async function CreatorDetailPage({ params }: CreatorDetailPageProps) {
  const { secureSlug, creatorSlug } = await params;
  const creatorData = ClientReportResolver.resolveCreator(secureSlug, creatorSlug);

  if (!creatorData) {
    notFound();
  }

  const { creator, content, brands, snapshot } = creatorData;
  const meta = creator.metadata || {};

  // Sample of the creator's image-format deliverables (non-video content), same card treatment as the verified gallery
  const sampleImages = content.filter(item => {
    const type = item.content_type?.toLowerCase() || '';
    const isVideo = type.includes('reel') || type.includes('video') || item.platform?.toLowerCase() === 'tiktok';
    return !isVideo;
  }).slice(0, 12);

  return (
    <div className="shell py-10 space-y-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-3)]">
        <Link href={`/report/${secureSlug}`} className="hover:text-[var(--brand)] transition-colors">
          {snapshot.client.name}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/report/${secureSlug}/influencers`} className="hover:text-[var(--brand)] transition-colors">
          Influencers
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[var(--text)] font-bold">{creator.display_name}</span>
      </div>

      {/* Creator Header Card */}
      <div className="card p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-t-4 border-t-[var(--purple)]">
        <div className="flex items-center gap-5">
          <CreatorAvatar
            src={creator.profile_image_url}
            name={creator.display_name}
            size={80}
            rounded="2xl"
            className="text-2xl shadow-xs"
          />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-heading font-black text-[var(--text)] tracking-tight">
                {creator.display_name}
              </h1>
              <CheckCircle2 className="w-5 h-5 text-[var(--purple)]" />
              {meta.vip && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[var(--warn-050)] text-[var(--warn)] border border-[var(--warn-100)] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[var(--warn)]" />
                  VIP
                </span>
              )}
              {meta.elit && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-[var(--purple-050)] text-[var(--purple-ink)] border border-[var(--purple-100)] flex items-center gap-1">
                  <Award className="w-3 h-3 text-[var(--purple)]" />
                  Elite
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[var(--text-3)] mt-0.5">@{creator.username}</p>
            <div className="flex items-center gap-3 text-xs text-[var(--text-3)] mt-2 font-medium">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[var(--brand)]" />
                {creator.city || 'Riyadh'}, Saudi Arabia
              </span>
              <span>•</span>
              <span className="capitalize">{creator.primary_platform} Ambassador</span>
              <span>•</span>
              <span>{creator.niche || 'Luxury Hospitality'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Creator Performance Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="kpi purple p-5">
          <div className="text-xs font-bold text-[var(--text-3)] uppercase mb-1">Total Followers</div>
          <div className="kpi-val">
            {MetricEngine.formatCompact(creator.followers)}
          </div>
          <div className="kpi-sub">Verified Audience Reach</div>
        </div>

        <div className="kpi brand p-5">
          <div className="text-xs font-bold text-[var(--text-3)] uppercase mb-1">Total Views Generated</div>
          <div className="kpi-val">
            <AnimatedCounter value={creator.metrics.views} />
          </div>
          <div className="kpi-sub">Video Impressions for {snapshot.client.name}</div>
        </div>

        <div className="kpi ok p-5">
          <div className="text-xs font-bold text-[var(--text-3)] uppercase mb-1">Engagement Rate</div>
          <div className="kpi-val text-[var(--ok)]">
            {creator.metrics.engagementRate}%
          </div>
          <div className="kpi-sub">High Interaction Depth</div>
        </div>
      </div>

      {/* Associated Portfolio Brands */}
      {brands.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-heading font-black text-[var(--text)] tracking-tight flex items-center gap-2">
            <UtensilsCrossed className="w-4 h-4 text-[var(--brand)]" />
            <span>Activated Brands ({brands.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {brands.map(b => (
              <Link
                key={b.id}
                href={`/report/${secureSlug}/brands/${b.slug || b.id}`}
                className="px-4 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all shadow-xs"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Sample Image Gallery */}
      {sampleImages.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-black text-[var(--text)] tracking-tight flex items-center gap-2">
            <Images className="w-5 h-5 text-[var(--brand)]" />
            <span>Sample Images by {creator.display_name} ({sampleImages.length})</span>
          </h2>
          <ContentGallery content={sampleImages} showControls={false} itemsPerPage={sampleImages.length} />
        </section>
      )}

      {/* Creator Media Gallery */}
      {content.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-heading font-black text-[var(--text)] tracking-tight">
            Verified Content Deliverables by {creator.display_name} ({content.length})
          </h2>
          <ContentGallery content={content} />
        </section>
      )}
    </div>
  );
}
