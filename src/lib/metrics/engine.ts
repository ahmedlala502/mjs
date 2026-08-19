// TryGC Dynamic Reporting Platform - Centralized Metric Engine
// Rule: 0 !== missing. Missing values must never silently coerce to 0.

import { Brand, Campaign, Influencer, ContentItem, CampaignInfluencer } from '../types/schema';
import { MetricResult, MetricScope, MetricLineageItem } from './types';

export class MetricEngine {
  /**
   * Helper to format missing vs numerical zero
   */
  static formatValue(res: MetricResult<number>): string {
    if (res.availability !== 'available' || res.value === null || Number.isNaN(res.value)) {
      return '—';
    }
    return res.value.toLocaleString();
  }

  /**
   * Format numbers into K / M / B with decimals
   */
  static formatCompact(num: number | null | undefined): string {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    if (num === 0) return '0';
    const abs = Math.abs(num);
    if (abs >= 1e9) {
      return (num / 1e9).toFixed(abs >= 10e9 ? 1 : 2).replace(/\.0$/, '') + 'B';
    }
    if (abs >= 1e6) {
      return (num / 1e6).toFixed(abs >= 10e6 ? 1 : 2).replace(/\.0$/, '') + 'M';
    }
    if (abs >= 1e3) {
      return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toLocaleString();
  }

  /**
   * Format percentage
   */
  static formatPercent(num: number | null | undefined, decimals = 1): string {
    if (num === null || num === undefined || Number.isNaN(num)) return '—';
    return `${num.toFixed(decimals)}%`;
  }

  /**
   * Calculate Total Brands in Scope
   */
  static totalBrands(brands: Brand[], scope?: MetricScope): MetricResult<number> {
    const filtered = this.filterBrands(brands, scope);
    return {
      value: filtered.length,
      availability: 'available',
      source: ['brands'],
      calculation: 'COUNT(DISTINCT brands.id)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Total Campaigns in Scope
   */
  static totalCampaigns(campaigns: Campaign[], scope?: MetricScope): MetricResult<number> {
    const filtered = this.filterCampaigns(campaigns, scope);
    return {
      value: filtered.length,
      availability: 'available',
      source: ['campaigns'],
      calculation: 'COUNT(DISTINCT campaigns.id)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Total Views across brands or content
   */
  static totalViews(brands: Brand[], content: ContentItem[] = [], scope?: MetricScope): MetricResult<number> {
    const filteredBrands = this.filterBrands(brands, scope);
    
    // Sum views from brand metadata or content items
    let sum = 0;
    let hasData = false;

    if (filteredBrands.length > 0 && filteredBrands.some(b => (b.metadata as any)?.views !== undefined)) {
      for (const b of filteredBrands) {
        const v = (b.metadata as any)?.views;
        if (typeof v === 'number') {
          sum += v;
          hasData = true;
        }
      }
    } else if (content.length > 0) {
      const filteredContent = this.filterContent(content, scope);
      for (const c of filteredContent) {
        if (typeof c.views === 'number') {
          sum += c.views;
          hasData = true;
        }
      }
    }

    if (!hasData) {
      return {
        value: null,
        availability: 'missing',
        source: ['brands', 'content'],
        calculation: 'SUM(views)',
        lastUpdated: null,
        qualityWarnings: ['No views data available in current scope']
      };
    }

    return {
      value: sum,
      availability: 'available',
      source: ['brands.metadata.views', 'content.views'],
      calculation: 'SUM(views)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Total Reach
   */
  static totalReach(brands: Brand[], scope?: MetricScope): MetricResult<number> {
    const filteredBrands = this.filterBrands(brands, scope);
    let sum = 0;
    let hasData = false;

    for (const b of filteredBrands) {
      const r = (b.metadata as any)?.reach;
      if (typeof r === 'number') {
        sum += r;
        hasData = true;
      }
    }

    if (!hasData) {
      return {
        value: null,
        availability: 'missing',
        source: ['brands.metadata.reach'],
        calculation: 'SUM(brands.reach)',
        lastUpdated: null,
        qualityWarnings: ['No reach data recorded for selected scope']
      };
    }

    return {
      value: sum,
      availability: 'available',
      source: ['brands.metadata.reach'],
      calculation: 'SUM(brands.reach)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Unique Influencers Count
   */
  static uniqueInfluencers(brands: Brand[], influencers: Influencer[] = [], scope?: MetricScope): MetricResult<number> {
    if (influencers.length > 0) {
      const filtered = this.filterInfluencers(influencers, scope);
      return {
        value: filtered.length,
        availability: 'available',
        source: ['influencers'],
        calculation: 'COUNT(DISTINCT influencers.id)',
        lastUpdated: new Date().toISOString()
      };
    }

    const filteredBrands = this.filterBrands(brands, scope);
    let sum = 0;
    let hasData = false;
    for (const b of filteredBrands) {
      const u = (b.metadata as any)?.unique;
      if (typeof u === 'number') {
        sum += u;
        hasData = true;
      }
    }

    if (!hasData) {
      return {
        value: null,
        availability: 'missing',
        source: ['influencers', 'brands.metadata.unique'],
        calculation: 'COUNT(DISTINCT influencers)',
        lastUpdated: null
      };
    }

    return {
      value: sum,
      availability: 'available',
      source: ['brands.metadata.unique'],
      calculation: 'SUM(brands.unique_creators)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Total Engagements
   */
  static totalEngagements(brands: Brand[], content: ContentItem[] = [], scope?: MetricScope): MetricResult<number> {
    const filteredBrands = this.filterBrands(brands, scope);
    let sum = 0;
    let hasData = false;

    for (const b of filteredBrands) {
      const e = (b.metadata as any)?.engagementsEstimated;
      if (typeof e === 'number') {
        sum += e;
        hasData = true;
      }
    }

    if (!hasData && content.length > 0) {
      const filteredContent = this.filterContent(content, scope);
      for (const c of filteredContent) {
        if (typeof c.engagements === 'number') {
          sum += c.engagements;
          hasData = true;
        }
      }
    }

    if (!hasData) {
      return {
        value: null,
        availability: 'missing',
        source: ['brands.metadata.engagementsEstimated', 'content.engagements'],
        calculation: 'SUM(engagements)',
        lastUpdated: null
      };
    }

    return {
      value: sum,
      availability: 'available',
      source: ['brands.metadata.engagementsEstimated', 'content.engagements'],
      calculation: 'SUM(engagements)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Engagement Rate
   */
  static engagementRate(brands: Brand[], content: ContentItem[] = [], scope?: MetricScope): MetricResult<number> {
    const filteredBrands = this.filterBrands(brands, scope);
    const rates: number[] = [];

    for (const b of filteredBrands) {
      const rate = (b.metadata as any)?.engagementRate;
      if (typeof rate === 'number') {
        rates.push(rate);
      }
    }

    if (rates.length === 0) {
      return {
        value: null,
        availability: 'missing',
        source: ['brands.metadata.engagementRate'],
        calculation: 'AVG(engagement_rate)',
        lastUpdated: null
      };
    }

    const avg = rates.reduce((a, b) => a + b, 0) / rates.length;
    return {
      value: Number(avg.toFixed(2)),
      availability: 'available',
      source: ['brands.metadata.engagementRate'],
      calculation: 'AVG(brands.engagement_rate)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Total Content Items
   */
  static totalContent(content: ContentItem[], scope?: MetricScope): MetricResult<number> {
    const filtered = this.filterContent(content, scope);
    return {
      value: filtered.length,
      availability: 'available',
      source: ['content'],
      calculation: 'COUNT(content.id)',
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Calculate Platform Breakdown Share
   */
  static platformBreakdown(brands: Brand[], content: ContentItem[] = []): { platform: string; count: number; percentage: number }[] {
    const platformTotals: Record<string, number> = {};

    for (const b of brands) {
      const pMap = (b.metadata as any)?.platforms;
      if (pMap && typeof pMap === 'object') {
        for (const [p, count] of Object.entries(pMap)) {
          platformTotals[p] = (platformTotals[p] || 0) + (Number(count) || 0);
        }
      }
    }

    if (Object.keys(platformTotals).length === 0 && content.length > 0) {
      for (const c of content) {
        if (c.platform) {
          platformTotals[c.platform] = (platformTotals[c.platform] || 0) + 1;
        }
      }
    }

    const total = Object.values(platformTotals).reduce((a, b) => a + b, 0);
    if (total === 0) return [];

    return Object.entries(platformTotals)
      .map(([platform, count]) => ({
        platform,
        count,
        percentage: Number(((count / total) * 100).toFixed(1))
      }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Calculate Tier Distribution
   */
  static tierDistribution(brands: Brand[], influencers: Influencer[] = []): { tier: string; count: number; percentage: number }[] {
    const tierTotals: Record<string, number> = {
      Mega: 0,
      Macro: 0,
      Mid: 0,
      Micro: 0,
      Nano: 0
    };

    if (influencers.length > 0) {
      for (const inf of influencers) {
        const t = inf.metadata?.tier || 'Micro';
        tierTotals[t] = (tierTotals[t] || 0) + 1;
      }
    } else {
      for (const b of brands) {
        const tiers = (b.metadata as any)?.tiers;
        if (tiers) {
          tierTotals.Nano += tiers.nano || 0;
          tierTotals.Micro += tiers.micro || 0;
          tierTotals.Mid += tiers.mid || 0;
          tierTotals.Macro += tiers.macro || 0;
          tierTotals.Mega += tiers.mega || 0;
        }
      }
    }

    const total = Object.values(tierTotals).reduce((a, b) => a + b, 0);
    if (total === 0) return [];

    return Object.entries(tierTotals).map(([tier, count]) => ({
      tier,
      count,
      percentage: Number(((count / total) * 100).toFixed(1))
    }));
  }

  /**
   * Calculate content format share (video vs image) across the content corpus.
   */
  static formatShare(content: ContentItem[]): { format: string; count: number; percentage: number }[] {
    const formatTotals: Record<string, number> = {};

    for (const c of content) {
      const type = (c.content_type || '').toLowerCase();
      let format = 'Image';
      if (type.includes('reel') || type.includes('video') || type.includes('tiktok') || type.includes('story')) {
        format = 'Video';
      }
      formatTotals[format] = (formatTotals[format] || 0) + 1;
    }

    const total = Object.values(formatTotals).reduce((a, b) => a + b, 0);
    if (total === 0) return [];

    return Object.entries(formatTotals)
      .map(([format, count]) => ({
        format,
        count,
        percentage: Number(((count / total) * 100).toFixed(1))
      }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Build a monthly production trend from content publish timestamps.
   * Months with no data are skipped; the series is chronological.
   */
  static monthlyTrends(content: ContentItem[]): { month: string; deliverables: number; videos: number; images: number; activeCreators: number; activeBrands: number }[] {
    const buckets = new Map<string, { deliverables: number; videos: number; images: number; creators: Set<string>; brands: Set<string> }>();

    for (const c of content) {
      const date = c.published_at ? new Date(c.published_at) : null;
      if (!date || Number.isNaN(date.getTime())) continue;

      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { deliverables: 0, videos: 0, images: 0, creators: new Set(), brands: new Set() };
        buckets.set(key, bucket);
      }

      bucket.deliverables += 1;
      const type = (c.content_type || '').toLowerCase();
      if (type.includes('reel') || type.includes('video') || type.includes('tiktok') || type.includes('story')) {
        bucket.videos += 1;
      } else {
        bucket.images += 1;
      }
      if (c.influencer_id) bucket.creators.add(c.influencer_id);
      if (c.brand_id) bucket.brands.add(c.brand_id);
    }

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, bucket]) => {
        const [year, month] = key.split('-').map(Number);
        return {
          month: `${monthNames[month - 1]} ${String(year).slice(2)}`,
          deliverables: bucket.deliverables,
          videos: bucket.videos,
          images: bucket.images,
          activeCreators: bucket.creators.size,
          activeBrands: bucket.brands.size
        };
      });
  }

  /**
   * Calculate Geographic Coverage
   */
  static geographicCoverage(brands: Brand[]): { city: string; country: string; brandCount: number; brands: string[] }[] {
    const cityMap: Record<string, { country: string; brands: Set<string> }> = {};

    for (const b of brands) {
      const cities = (b.metadata as any)?.cities || [];
      const cityCountry = (b.metadata as any)?.cityCountry || {};
      for (const city of cities) {
        const country = cityCountry[city] || 'Saudi Arabia';
        if (!cityMap[city]) {
          cityMap[city] = { country, brands: new Set() };
        }
        cityMap[city].brands.add(b.name);
      }
    }

    return Object.entries(cityMap)
      .map(([city, data]) => ({
        city,
        country: data.country,
        brandCount: data.brands.size,
        brands: Array.from(data.brands)
      }))
      .sort((a, b) => b.brandCount - a.brandCount);
  }

  /**
   * Compute percentile thresholds for a numeric series.
   * Returns { p10, p25, median, p75, p90 }.
   */
  static percentiles(values: number[]): { p10: number; p25: number; median: number; p75: number; p90: number } {
    const sorted = [...values].filter(v => typeof v === 'number' && !Number.isNaN(v)).sort((a, b) => a - b);
    if (sorted.length === 0) return { p10: 0, p25: 0, median: 0, p75: 0, p90: 0 };

    const at = (p: number) => {
      const idx = (sorted.length - 1) * p;
      const lo = Math.floor(idx);
      const hi = Math.ceil(idx);
      if (lo === hi) return sorted[lo];
      return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
    };

    return {
      p10: Math.round(at(0.1)),
      p25: Math.round(at(0.25)),
      median: Math.round(at(0.5)),
      p75: Math.round(at(0.75)),
      p90: Math.round(at(0.9))
    };
  }

  /**
   * Share of total volume driven by the top N% of a series (concentration).
   */
  static concentrationShare(values: number[], topFraction = 0.1): number {
    const sorted = [...values].filter(v => typeof v === 'number' && !Number.isNaN(v)).sort((a, b) => b - a);
    const total = sorted.reduce((a, b) => a + b, 0);
    if (total === 0) return 0;
    const topCount = Math.max(1, Math.round(sorted.length * topFraction));
    const topSum = sorted.slice(0, topCount).reduce((a, b) => a + b, 0);
    return Number(((topSum / total) * 100).toFixed(1));
  }

  // --- Filtering Helpers ---

  private static filterBrands(brands: Brand[], scope?: MetricScope): Brand[] {
    if (!scope) return brands;
    return brands.filter(b => {
      if (scope.brandIds && scope.brandIds.length > 0 && !scope.brandIds.includes(b.id)) return false;
      if (scope.clientId && b.client_id !== scope.clientId) return false;
      return true;
    });
  }

  private static filterCampaigns(campaigns: Campaign[], scope?: MetricScope): Campaign[] {
    if (!scope) return campaigns;
    return campaigns.filter(c => {
      if (scope.campaignIds && scope.campaignIds.length > 0 && !scope.campaignIds.includes(c.id)) return false;
      if (scope.brandIds && scope.brandIds.length > 0 && !scope.brandIds.includes(c.brand_id)) return false;
      return true;
    });
  }

  private static filterInfluencers(influencers: Influencer[], scope?: MetricScope): Influencer[] {
    if (!scope) return influencers;
    return influencers.filter(inf => {
      if (scope.influencerIds && scope.influencerIds.length > 0 && !scope.influencerIds.includes(inf.id)) return false;
      if (scope.platform && inf.primary_platform.toLowerCase() !== scope.platform.toLowerCase()) return false;
      if (scope.city && inf.city.toLowerCase() !== scope.city.toLowerCase()) return false;
      return true;
    });
  }

  private static filterContent(content: ContentItem[], scope?: MetricScope): ContentItem[] {
    if (!scope) return content;
    return content.filter(c => {
      if (scope.campaignIds && scope.campaignIds.length > 0 && !scope.campaignIds.includes(c.campaign_id)) return false;
      if (scope.brandIds && scope.brandIds.length > 0 && c.brand_id && !scope.brandIds.includes(c.brand_id)) return false;
      if (scope.influencerIds && scope.influencerIds.length > 0 && !scope.influencerIds.includes(c.influencer_id)) return false;
      if (scope.platform && c.platform.toLowerCase() !== scope.platform.toLowerCase()) return false;
      return true;
    });
  }
}
