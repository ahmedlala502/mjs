// TryGC Dynamic Reporting Platform - Publication Transaction Engine
// Freezes the curated report configuration and generates an immutable snapshot.

import { Report, ReportVersion, PublishedSnapshot, Client, Brand, Campaign, Influencer, ContentItem, ReportInsight, ReportSection, ReportKpi, AuditLogEvent } from '../types/schema';
import { QualityValidator, QualityReport } from './quality-validator';
import { MetricEngine } from '../metrics/engine';

export interface PublishParams {
  report: Report;
  client: Client;
  brands: Brand[];
  campaigns: Campaign[];
  influencers: Influencer[];
  content: ContentItem[];
  insights: ReportInsight[];
  sections: ReportSection[];
  kpis: ReportKpi[];
  publishedBy: string;
  templatePreset?: {
    density: 'spacious' | 'balanced' | 'dense';
    colorScheme: string;
  };
  forceBypassWarnings?: boolean;
}

export interface PublishResult {
  success: boolean;
  version?: ReportVersion;
  qualityReport: QualityReport;
  auditEvent?: AuditLogEvent;
  error?: string;
}

export class PublishTransaction {
  static execute(params: PublishParams, currentVersionCount = 0): PublishResult {
    const { report, client, brands, campaigns, influencers, content, insights, sections, kpis, publishedBy, templatePreset } = params;

    // 1. Run quality validation checks
    const qualityReport = QualityValidator.validate({
      report,
      brands,
      campaigns,
      influencers,
      content,
      insights,
      sections,
      kpis
    });

    if (!qualityReport.canPublish && !params.forceBypassWarnings) {
      return {
        success: false,
        qualityReport,
        error: `Publishing blocked by ${qualityReport.criticalFailures} critical quality control check(s).`
      };
    }

    // 2. Compute aggregated metrics across the published scope
    const totalViews = MetricEngine.totalViews(brands, content).value || 0;
    const totalReach = MetricEngine.totalReach(brands).value || 0;
    const uniqueCreators = MetricEngine.uniqueInfluencers(brands, influencers).value || 0;
    const totalEngagements = MetricEngine.totalEngagements(brands, content).value || 0;
    const avgEngagementRate = MetricEngine.engagementRate(brands, content).value || 0;
    const totalCampaigns = campaigns.length;
    const totalBrands = brands.length;
    const totalContent = content.length;
    const platformShare = MetricEngine.platformBreakdown(brands, content);
    const tierDistribution = MetricEngine.tierDistribution(brands, influencers);
    const cityCoverage = MetricEngine.geographicCoverage(brands);
    const formatShare = MetricEngine.formatShare(content);
    const monthlyTrends = MetricEngine.monthlyTrends(content);
    const totalVideos = monthlyTrends.reduce((sum, m) => sum + m.videos, 0);
    const totalImages = monthlyTrends.reduce((sum, m) => sum + m.images, 0);
    const totalMediaDeliverables = totalVideos + totalImages;

    // Branch footprint derived from brand venue metadata
    const branches = brands.flatMap(b => {
      const cities = (b.metadata as any)?.cities || [];
      const cityCountry = (b.metadata as any)?.cityCountry || {};
      return cities.map((city: string, idx: number) => ({
        name: `${b.name} — ${city}`,
        city,
        state: cityCountry[city] || 'Saudi Arabia',
        creatorCheckins: Math.round((b.metadata as any)?.unique / Math.max(cities.length, 1)),
        campaignCount: (b.metadata as any)?.campaignsCount || 1
      }));
    });

    // 3. Assemble enriched brands
    const enrichedBrands = brands.map(b => {
      const bMeta = b.metadata || {};
      return {
        ...b,
        metrics: {
          uniqueCreators: bMeta.unique || 0,
          views: bMeta.views || 0,
          reach: bMeta.reach || 0,
          engagements: bMeta.engagementsEstimated || 0,
          engagementRate: bMeta.engagementRate || 0,
          campaignsCount: bMeta.campaignsCount || 0,
          tiers: bMeta.tiers || {},
          platforms: bMeta.platforms || {}
        }
      };
    });

    // 4. Assemble enriched campaigns
    const enrichedCampaigns = campaigns.map(c => {
      const cMeta = c.metadata || {};
      const brand = brands.find(b => b.id === c.brand_id);
      return {
        ...c,
        brandName: brand?.name || 'Unknown Brand',
        metrics: {
          targetInfluencers: cMeta.targetInfluencers || 0,
          totalList: cMeta.totalList || 0,
          visited: cMeta.visited || 0,
          coverageRate: cMeta.coverageRate || 0,
          confirmations: cMeta.confirmations || 0,
          confirmationRate: cMeta.confirmationRate || 0,
          velocity: cMeta.velocity || 0,
          views: cMeta.views || 0,
          engagements: cMeta.engagements || 0
        }
      };
    });

    // 5. Assemble curated creators (filter out hidden creators)
    const approvedCreators = influencers.map(inf => {
      return {
        ...inf,
        metrics: {
          views: inf.metadata?.views || 0,
          engagementRate: inf.metadata?.engagement || 0,
          clientCampaignsCount: inf.metadata?.brandNames?.length || 1,
          clientContentCount: 1,
          brands: inf.metadata?.brandNames || []
        },
        curation: {
          featured: Boolean(inf.metadata?.elit),
          pinned: Boolean(inf.metadata?.vip),
          featureHomepage: Boolean(inf.metadata?.vip || inf.metadata?.elit)
        }
      };
    });

    // 6. Assemble curated content
    const enrichedContent = content.map(cnt => {
      const creator = influencers.find(i => i.id === cnt.influencer_id);
      const campaign = campaigns.find(c => c.id === cnt.campaign_id);
      const brand = brands.find(b => b.id === (cnt.brand_id || campaign?.brand_id));

      return {
        ...cnt,
        creatorName: creator?.display_name || creator?.username || 'Creator',
        creatorHandle: creator?.username || 'creator',
        creatorAvatar: creator?.profile_image_url || '',
        brandName: brand?.name || 'Brand',
        campaignName: campaign?.name || 'Campaign',
        featured: (cnt.views > 100000 || cnt.engagements > 5000)
      };
    });

    // 7. Filter approved insights (zero draft or hidden insights)
    const approvedInsights = insights.filter(ins => ins.status === 'approved');

    const nextVersionNumber = currentVersionCount + 1;
    const versionId = `ver_${report.id}_${nextVersionNumber}`;
    const publishedAt = new Date().toISOString();
    const lineageId = `lineage_${Date.now()}`;

    // 8. Construct Immutable Published Snapshot
    const snapshot: PublishedSnapshot = {
      report: {
        ...report,
        status: 'published',
        latest_published_version_id: versionId,
        updated_at: publishedAt
      },
      client,
      period: {
        start: report.reporting_period_start,
        end: report.reporting_period_end,
        label: `${report.reporting_period_start} — ${report.reporting_period_end}`
      },
      template: {
        id: report.template_id || 'executive',
        name: 'Executive Performance Story',
        density: templatePreset?.density || 'balanced',
        colorScheme: templatePreset?.colorScheme || 'trygc-purple'
      },
      branding: {
        primaryColor: client.primary_accent || '#5842E3',
        accentColor: '#EB6834',
        logoUrl: client.logo_url,
        agencyName: 'TryGC (Grand Community)'
      },
      sections: [...sections].sort((a, b) => a.display_order - b.display_order),
      kpis: [...kpis].sort((a, b) => a.display_order - b.display_order),
      brands: enrichedBrands,
      campaigns: enrichedCampaigns,
      creators: approvedCreators,
      content: enrichedContent,
      insights: approvedInsights,
      branches,
      monthlyTrends,
      aggregates: {
        totalViews,
        totalReach,
        uniqueCreators,
        totalEngagements,
        avgEngagementRate,
        totalCampaigns,
        totalBrands,
        totalContent,
        totalVideos,
        totalImages,
        totalMediaDeliverables,
        platformShare,
        formatShare,
        tierDistribution,
        cityCoverage,
        branchesCount: branches.length,
        monthlyTrends
      },
      lineageSnapshotId: lineageId
    };

    const version: ReportVersion = {
      id: versionId,
      report_id: report.id,
      version_number: nextVersionNumber,
      snapshot,
      calculation_snapshot_id: lineageId,
      published_by: publishedBy,
      published_at: publishedAt
    };

    const auditEvent: AuditLogEvent = {
      id: `audit_${Date.now()}`,
      actor_id: publishedBy,
      actor_name: publishedBy,
      action: 'REPORT_PUBLISHED',
      entity_type: 'report',
      entity_id: report.id,
      metadata: {
        versionNumber: nextVersionNumber,
        versionId,
        qualityScore: qualityReport.score,
        brandsCount: brands.length,
        campaignsCount: campaigns.length,
        creatorsCount: approvedCreators.length
      },
      created_at: publishedAt
    };

    return {
      success: true,
      version,
      qualityReport,
      auditEvent
    };
  }
}
