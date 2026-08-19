// TryGC Dynamic Reporting Platform - Domain Model (20 Core Entities)

export type EntityStatus = 'draft' | 'internal_review' | 'approved' | 'published' | 'archived';
export type ActiveStatus = 'active' | 'inactive' | 'paused' | 'completed';
export type AccessType = 'secret_link' | 'password' | 'expiring' | 'login' | 'domain';
export type InsightSource = 'ai' | 'manual';
export type InsightStatus = 'draft' | 'approved' | 'hidden';

export interface Client {
  id: string;
  name: string;
  slug: string;
  logo_url: string;
  industry: string;
  country: string;
  status: ActiveStatus;
  primary_accent: string;
  created_at: string;
  updated_at: string;
}

export interface Brand {
  id: string;
  client_id: string;
  name: string;
  slug: string;
  logo_url: string;
  status: ActiveStatus;
  metadata: {
    type?: string;
    origin?: string;
    venues?: number;
    cities?: string[];
    countries?: string[];
    cityCountry?: Record<string, string>;
    [key: string]: any;
  };
  created_at: string;
  updated_at: string;
}

export interface Campaign {
  id: string;
  brand_id: string;
  name: string;
  slug: string;
  start_date: string;
  end_date: string;
  country: string;
  region: string;
  city: string;
  campaign_type: string;
  status: ActiveStatus;
  source_reference: string;
  metadata: {
    daysLive?: number;
    velocity?: number;
    targetInfluencers?: number;
    totalList?: number;
    visited?: number;
    confirmations?: number;
    approved?: number;
    pendingApproval?: number;
    missedVisit?: number;
    reject?: number;
    [key: string]: any;
  };
  created_at: string;
  updated_at: string;
}

export interface Influencer {
  id: string;
  username: string;
  display_name: string;
  primary_platform: string;
  followers: number;
  country: string;
  city: string;
  niche: string;
  profile_image_url: string;
  metadata: {
    vip?: boolean;
    elit?: boolean;
    tier?: 'Nano' | 'Micro' | 'Mid' | 'Macro' | 'Mega';
    platforms?: string[];
    brandNames?: string[];
    [key: string]: any;
  };
  created_at: string;
  updated_at: string;
}

export interface CampaignInfluencer {
  id: string;
  campaign_id: string;
  influencer_id: string;
  status: string;
  content_count: number;
  views: number;
  likes: number;
  comments: number;
  engagements: number;
  engagement_rate: number;
  reach: number;
  source_reference: string;
  source_updated_at: string;
}

export interface ContentItem {
  id: string;
  campaign_id: string;
  influencer_id: string;
  brand_id?: string;
  platform: string;
  content_type: string;
  url: string;
  thumbnail_url: string;
  media_url: string;
  views: number;
  likes: number;
  comments: number;
  engagements: number;
  engagement_rate: number;
  published_at: string;
  source_reference: string;
  source_updated_at: string;
}

export interface Report {
  id: string;
  client_id: string;
  name: string;
  slug: string;
  template_id: string;
  reporting_period_start: string;
  reporting_period_end: string;
  status: EntityStatus;
  latest_published_version_id: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ReportSection {
  id: string;
  report_id: string;
  section_key: string;
  enabled: boolean;
  display_order: number;
  configuration: Record<string, any>;
}

export interface ReportKpi {
  id: string;
  report_id: string;
  metric_key: string;
  enabled: boolean;
  display_order: number;
  custom_label?: string;
}

export interface ReportBrand {
  report_id: string;
  brand_id: string;
  visible: boolean;
  featured: boolean;
  display_order: number;
}

export interface ReportCampaign {
  report_id: string;
  campaign_id: string;
  visible: boolean;
  featured: boolean;
  display_order: number;
}

export interface ReportInfluencer {
  report_id: string;
  influencer_id: string;
  visible: boolean;
  featured: boolean;
  pinned: boolean;
  feature_homepage: boolean;
  display_order: number;
  brand_id?: string | null;
  campaign_id?: string | null;
}

export interface ReportContent {
  report_id: string;
  content_id: string;
  visible: boolean;
  featured: boolean;
  pinned: boolean;
  display_order: number;
  brand_id?: string | null;
  campaign_id?: string | null;
}

export interface ReportInsight {
  id: string;
  report_id: string;
  version_id: string | null;
  insight_type: string;
  source: InsightSource;
  title: string;
  body: string;
  evidence: {
    metric_keys?: string[];
    values?: Record<string, any>;
    entities?: { type: string; id: string; name: string }[];
    notes?: string;
  };
  status: InsightStatus;
  pinned: boolean;
  display_order: number;
  created_by: string;
  approved_by: string | null;
  approved_at: string | null;
}

export interface MonthlyTrend {
  month: string;
  deliverables: number;
  videos: number;
  images: number;
  activeCreators: number;
  activeBrands: number;
}

export interface BranchInfo {
  name: string;
  city: string;
  state: string;
  creatorCheckins: number;
  campaignCount: number;
}

export interface PublishedSnapshot {
  report: Report;
  client: Client;
  period: {
    start: string;
    end: string;
    label: string;
  };
  template: {
    id: string;
    name: string;
    density: 'spacious' | 'balanced' | 'dense';
    colorScheme: string;
  };
  branding: {
    primaryColor: string;
    accentColor: string;
    logoUrl: string;
    agencyName: string;
  };
  sections: ReportSection[];
  kpis: ReportKpi[];
  brands: (Brand & {
    metrics: {
      uniqueCreators: number;
      views: number;
      reach: number;
      engagements: number;
      engagementRate: number;
      campaignsCount: number;
      tiers: Record<string, number>;
      platforms: Record<string, number>;
      totalMedia?: number;
      videos?: number;
      images?: number;
    };
  })[];
  campaigns: (Campaign & {
    brandName: string;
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
      videos?: number;
      images?: number;
    };
  })[];
  creators: (Influencer & {
    metrics: {
      views: number;
      engagementRate: number;
      clientCampaignsCount: number;
      clientContentCount: number;
      brands: string[];
      videosCount?: number;
      imagesCount?: number;
      totalMedia?: number;
    };
    curation: {
      featured: boolean;
      pinned: boolean;
      featureHomepage: boolean;
    };
  })[];
  content: (ContentItem & {
    creatorName: string;
    creatorHandle: string;
    creatorAvatar: string;
    brandName: string;
    campaignName: string;
    featured: boolean;
    videos?: number;
    images?: number;
    total_media?: number;
  })[];
  insights: ReportInsight[];
  branches?: BranchInfo[];
  monthlyTrends?: MonthlyTrend[];
  aggregates: {
    totalViews: number;
    totalReach: number;
    uniqueCreators: number;
    totalEngagements: number;
    avgEngagementRate: number;
    totalCampaigns: number;
    totalBrands: number;
    totalContent: number;
    totalVideos?: number;
    totalImages?: number;
    totalMediaDeliverables?: number;
    platformShare: { platform: string; count: number; percentage: number }[];
    formatShare?: { format: string; count: number; percentage: number }[];
    tierDistribution: { tier: string; count: number; percentage: number }[];
    cityCoverage: { city: string; country: string; brandCount: number; brands: string[]; creatorCount?: number }[];
    branchesCount?: number;
    monthlyTrends?: MonthlyTrend[];
  };
  lineageSnapshotId: string;
}

export interface ReportVersion {
  id: string;
  report_id: string;
  version_number: number;
  snapshot: PublishedSnapshot;
  calculation_snapshot_id: string;
  published_by: string;
  published_at: string;
}

export interface ReportAccess {
  id: string;
  report_id: string;
  access_type: AccessType;
  secret_hash: string;
  password_hash: string | null;
  expires_at: string | null;
  allowed_domains: string[] | null;
  active: boolean;
}

export interface ReportView {
  id: string;
  report_id: string;
  version_id: string;
  session_hash: string;
  section_key: string | null;
  entity_type: string | null;
  entity_id: string | null;
  viewed_at: string;
}

export interface AuditLogEvent {
  id: string;
  actor_id: string;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface DataSource {
  id: string;
  source_type: string;
  source_name: string;
  source_reference: string;
  last_synced_at: string;
  metadata: Record<string, any>;
}

export interface MetricSnapshot {
  id: string;
  report_id: string;
  source_version: string;
  generated_at: string;
  metric_payload: Record<string, any>;
  lineage_payload: Record<string, any>;
}
