'use client';

import React, { useState, useMemo } from 'react';
import { PublishedSnapshot } from '@/lib/types/schema';
import { HeroSection } from './HeroSection';
import { FilterBar } from './FilterBar';
import { PerformanceCharts } from './PerformanceCharts';
import { BrandSection } from './BrandSection';
import { CampaignSection } from './CampaignSection';
import { CreatorSection } from './CreatorSection';
import { ContentPerformance } from './ContentPerformance';
import { GeographicPerformance } from './GeographicPerformance';
import { OperationalFunnel } from './OperationalFunnel';
import { PortfolioQuality } from './PortfolioQuality';
import { InsightsFeed } from './InsightsFeed';
import { Methodology } from './Methodology';
import { ExecutiveSummary } from './ExecutiveSummary';
import { PaginatedReportDeck } from './PaginatedReportDeck';

interface ReportOverviewClientProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

const SECTION_RAIL = [
  { id: 'overview', label: 'Overview' },
  { id: 'trend', label: 'Trend' },
  { id: 'brands', label: 'Brands' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'creators', label: 'Creators' },
  { id: 'content', label: 'Content' },
  { id: 'geography', label: 'Geography' },
  { id: 'operations', label: 'Delivery' },
  { id: 'portfolio', label: 'Quality' },
  { id: 'insights', label: 'Insights' },
  { id: 'methodology', label: 'Method' },
];

export const ReportOverviewClient: React.FC<ReportOverviewClientProps> = ({ snapshot, slug }) => {
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedPeriod, setSelectedPeriod] = useState('Jan–Aug 2026');

  // Identify target selected brand
  const targetBrand = useMemo(() => {
    if (selectedBrand === 'All') return null;
    return snapshot.brands.find(
      b => b.name.toLowerCase() === selectedBrand.toLowerCase() || b.id === selectedBrand
    ) || null;
  }, [snapshot.brands, selectedBrand]);

  // Strict Brand & Platform Filtering
  const filteredBrands = useMemo(() => {
    if (selectedBrand === 'All') return snapshot.brands;
    return snapshot.brands.filter(
      b => b.name.toLowerCase() === selectedBrand.toLowerCase() || b.id === selectedBrand
    );
  }, [snapshot.brands, selectedBrand]);

  const filteredCampaigns = useMemo(() => {
    if (selectedBrand === 'All') return snapshot.campaigns;
    return snapshot.campaigns.filter(c => {
      const matchBrandName = c.brandName && c.brandName.toLowerCase() === selectedBrand.toLowerCase();
      const matchBrandId = targetBrand && c.brand_id === targetBrand.id;
      const matchTitle = c.name && c.name.toLowerCase().includes(selectedBrand.toLowerCase());
      return matchBrandName || matchBrandId || matchTitle;
    });
  }, [snapshot.campaigns, selectedBrand, targetBrand]);

  const filteredCreators = useMemo(() => {
    return snapshot.creators.filter(cr => {
      const matchPlatform =
        selectedPlatform === 'All' ||
        (cr.primary_platform && cr.primary_platform.toLowerCase() === selectedPlatform.toLowerCase());

      const matchBrand =
        selectedBrand === 'All' ||
        (cr.metrics?.brands &&
          cr.metrics.brands.some((b: string) => b.toLowerCase() === selectedBrand.toLowerCase()));

      return matchPlatform && matchBrand;
    });
  }, [snapshot.creators, selectedBrand, selectedPlatform]);

  const filteredContent = useMemo(() => {
    return snapshot.content.filter(cnt => {
      const matchPlatform =
        selectedPlatform === 'All' ||
        (cnt.platform && cnt.platform.toLowerCase() === selectedPlatform.toLowerCase());

      const matchBrand =
        selectedBrand === 'All' ||
        (cnt.brandName && cnt.brandName.toLowerCase() === selectedBrand.toLowerCase()) ||
        (targetBrand && cnt.brand_id === targetBrand.id);

      return matchPlatform && matchBrand;
    });
  }, [snapshot.content, selectedBrand, selectedPlatform, targetBrand]);

  // Reconciled active aggregates for single brand drill-down
  const activeAggregates = useMemo(() => {
    if (selectedBrand === 'All') return snapshot.aggregates;

    const brandViews = targetBrand?.metrics?.views || 
      filteredCampaigns.reduce((sum, c) => sum + (c.metrics?.views || 0), 0) || 
      snapshot.aggregates.totalViews;

    const brandReach = targetBrand?.metrics?.reach || snapshot.aggregates.totalReach;
    const brandCreators = targetBrand?.metrics?.uniqueCreators || filteredCreators.length || snapshot.aggregates.uniqueCreators;
    const brandContent = filteredContent.length || snapshot.aggregates.totalMediaDeliverables;
    const brandEngagements = targetBrand?.metrics?.engagements || snapshot.aggregates.totalEngagements;

    return {
      ...snapshot.aggregates,
      totalViews: brandViews,
      totalReach: brandReach,
      uniqueCreators: brandCreators,
      totalMediaDeliverables: brandContent,
      totalCampaigns: filteredCampaigns.length,
      totalEngagements: brandEngagements,
    };
  }, [snapshot.aggregates, selectedBrand, targetBrand, filteredCampaigns, filteredCreators, filteredContent]);

  const activeSnapshot: PublishedSnapshot = useMemo(() => ({
    ...snapshot,
    brands: selectedBrand === 'All' ? snapshot.brands : filteredBrands,
    campaigns: selectedBrand === 'All' ? snapshot.campaigns : filteredCampaigns,
    creators: (selectedBrand === 'All' && selectedPlatform === 'All') ? snapshot.creators : filteredCreators,
    content: (selectedBrand === 'All' && selectedPlatform === 'All') ? snapshot.content : filteredContent,
    aggregates: activeAggregates,
  }), [snapshot, selectedBrand, selectedPlatform, filteredBrands, filteredCampaigns, filteredCreators, filteredContent, activeAggregates]);

  // Section renderers — one per page. The overview page bundles the cover header,
  // executive KPIs and filter bar so the cover context stays with page 1.
  const renderers = useMemo<Record<string, () => React.ReactNode>>(() => ({
    overview: () => (
      <>
        <HeroSection snapshot={activeSnapshot} slug={slug} />
        <ExecutiveSummary snapshot={activeSnapshot} />
        <FilterBar
          brands={snapshot.brands}
          selectedBrand={selectedBrand}
          onBrandChange={setSelectedBrand}
          selectedPlatform={selectedPlatform}
          onPlatformChange={setSelectedPlatform}
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
        />
      </>
    ),
    trend: () => <PerformanceCharts snapshot={activeSnapshot} />,
    brands: () => <BrandSection snapshot={activeSnapshot} slug={slug} />,
    campaigns: () => <CampaignSection snapshot={activeSnapshot} slug={slug} />,
    creators: () => <CreatorSection snapshot={activeSnapshot} slug={slug} />,
    content: () => <ContentPerformance snapshot={activeSnapshot} slug={slug} />,
    geography: () => <GeographicPerformance snapshot={activeSnapshot} slug={slug} />,
    operations: () => <OperationalFunnel snapshot={activeSnapshot} slug={slug} />,
    portfolio: () => <PortfolioQuality snapshot={activeSnapshot} slug={slug} />,
    insights: () => <InsightsFeed snapshot={activeSnapshot} slug={slug} />,
    methodology: () => <Methodology snapshot={activeSnapshot} slug={slug} />,
  }), [activeSnapshot, snapshot.brands, selectedBrand, selectedPlatform, selectedPeriod, slug]);

  return (
    <div className="shell">
      <PaginatedReportDeck
        snapshot={activeSnapshot}
        slug={slug}
        sections={SECTION_RAIL}
        renderers={renderers}
      />
    </div>
  );
};
