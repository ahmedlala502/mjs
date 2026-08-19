import React from 'react';
import { notFound } from 'next/navigation';
import { ClientReportResolver } from '@/lib/resolvers/client-report-resolver';
import { BrandCard } from '@/components/client-report/BrandCard';
import { UtensilsCrossed } from 'lucide-react';

interface BrandsPageProps {
  params: Promise<{ secureSlug: string }>;
}

export default async function BrandsPage({ params }: BrandsPageProps) {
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
          <UtensilsCrossed className="w-4 h-4 text-[var(--brand)]" />
          <span>Brand Portfolio Overview</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-heading font-black text-[var(--text)] tracking-tight">
          {snapshot.brands.length} Hospitality Brands
        </h1>
        <p className="text-sm text-[var(--text-2)] max-w-3xl mt-2 leading-relaxed font-normal">
          Explore individual brand footprints, verified video views, unique creator rosters, and localized branch activations across Saudi Arabia and the UAE.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {snapshot.brands.map((brand, idx) => (
          <BrandCard key={brand.id} brand={brand} rank={idx + 1} slug={secureSlug} />
        ))}
      </div>
    </div>
  );
}
