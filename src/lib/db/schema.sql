-- TryGC Client-Facing Dynamic Reporting Platform
-- PostgreSQL Schema Definition (20 Core Entities)
-- Version: 1.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 9.1 clients
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    logo_url TEXT,
    industry VARCHAR(100),
    country VARCHAR(100),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'paused')),
    primary_accent VARCHAR(50) DEFAULT '#5842E3',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.2 brands
CREATE TABLE IF NOT EXISTS brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    logo_url TEXT,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(client_id, slug)
);

-- 9.3 campaigns
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    start_date DATE,
    end_date DATE,
    country VARCHAR(100),
    region VARCHAR(100),
    city VARCHAR(100),
    campaign_type VARCHAR(100) DEFAULT 'Creator Activation',
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'draft', 'paused')),
    source_reference TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.4 influencers
CREATE TABLE IF NOT EXISTS influencers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    display_name VARCHAR(255) NOT NULL,
    primary_platform VARCHAR(50) NOT NULL,
    followers BIGINT DEFAULT 0,
    country VARCHAR(100),
    city VARCHAR(100),
    niche VARCHAR(100),
    profile_image_url TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.5 campaign_influencers
CREATE TABLE IF NOT EXISTS campaign_influencers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    influencer_id UUID NOT NULL REFERENCES influencers(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'confirmed',
    content_count INT DEFAULT 0,
    views BIGINT DEFAULT 0,
    likes BIGINT DEFAULT 0,
    comments BIGINT DEFAULT 0,
    engagements BIGINT DEFAULT 0,
    engagement_rate NUMERIC(6,3) DEFAULT 0,
    reach BIGINT DEFAULT 0,
    source_reference TEXT,
    source_updated_at TIMESTAMPTZ,
    UNIQUE(campaign_id, influencer_id)
);

-- 9.6 content
CREATE TABLE IF NOT EXISTS content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    influencer_id UUID NOT NULL REFERENCES influencers(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    content_type VARCHAR(50) NOT NULL,
    url TEXT,
    thumbnail_url TEXT,
    media_url TEXT,
    views BIGINT DEFAULT 0,
    likes BIGINT DEFAULT 0,
    comments BIGINT DEFAULT 0,
    engagements BIGINT DEFAULT 0,
    engagement_rate NUMERIC(6,3) DEFAULT 0,
    published_at TIMESTAMPTZ,
    source_reference TEXT,
    source_updated_at TIMESTAMPTZ
);

-- 9.7 reports
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    template_id VARCHAR(100) DEFAULT 'executive',
    reporting_period_start DATE,
    reporting_period_end DATE,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'internal_review', 'approved', 'published', 'archived')),
    latest_published_version_id UUID,
    created_by VARCHAR(255) DEFAULT 'internal_admin',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.8 report_sections
CREATE TABLE IF NOT EXISTS report_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    section_key VARCHAR(100) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    display_order INT NOT NULL,
    configuration JSONB DEFAULT '{}'::jsonb,
    UNIQUE(report_id, section_key)
);

-- 9.9 report_kpis
CREATE TABLE IF NOT EXISTS report_kpis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    metric_key VARCHAR(100) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    display_order INT NOT NULL,
    custom_label VARCHAR(255),
    UNIQUE(report_id, metric_key)
);

-- 9.10 report_brands
CREATE TABLE IF NOT EXISTS report_brands (
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    visible BOOLEAN DEFAULT TRUE,
    featured BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    PRIMARY KEY(report_id, brand_id)
);

-- 9.11 report_campaigns
CREATE TABLE IF NOT EXISTS report_campaigns (
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    visible BOOLEAN DEFAULT TRUE,
    featured BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    PRIMARY KEY(report_id, campaign_id)
);

-- 9.12 report_influencers
CREATE TABLE IF NOT EXISTS report_influencers (
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    influencer_id UUID NOT NULL REFERENCES influencers(id) ON DELETE CASCADE,
    visible BOOLEAN DEFAULT TRUE,
    featured BOOLEAN DEFAULT FALSE,
    pinned BOOLEAN DEFAULT FALSE,
    feature_homepage BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    PRIMARY KEY(report_id, influencer_id)
);

-- 9.13 report_content
CREATE TABLE IF NOT EXISTS report_content (
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    content_id UUID NOT NULL REFERENCES content(id) ON DELETE CASCADE,
    visible BOOLEAN DEFAULT TRUE,
    featured BOOLEAN DEFAULT FALSE,
    pinned BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    PRIMARY KEY(report_id, content_id)
);

-- 9.14 report_insights
CREATE TABLE IF NOT EXISTS report_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    version_id UUID,
    insight_type VARCHAR(50) DEFAULT 'executive_summary',
    source VARCHAR(50) DEFAULT 'manual' CHECK (source IN ('ai', 'manual')),
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    evidence JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'hidden')),
    pinned BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    created_by VARCHAR(255) DEFAULT 'analyst',
    approved_by VARCHAR(255),
    approved_at TIMESTAMPTZ
);

-- 9.15 report_versions
CREATE TABLE IF NOT EXISTS report_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    snapshot JSONB NOT NULL,
    calculation_snapshot_id UUID,
    published_by VARCHAR(255) NOT NULL,
    published_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(report_id, version_number)
);

-- 9.16 report_access
CREATE TABLE IF NOT EXISTS report_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    access_type VARCHAR(50) DEFAULT 'secret_link' CHECK (access_type IN ('secret_link', 'password', 'expiring', 'login', 'domain')),
    secret_hash VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255),
    expires_at TIMESTAMPTZ,
    allowed_domains TEXT[],
    active BOOLEAN DEFAULT TRUE
);

-- 9.17 report_views
CREATE TABLE IF NOT EXISTS report_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    version_id UUID NOT NULL REFERENCES report_versions(id) ON DELETE CASCADE,
    session_hash VARCHAR(255) NOT NULL,
    section_key VARCHAR(100),
    entity_type VARCHAR(50),
    entity_id UUID,
    viewed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.18 audit_log
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9.19 data_sources
CREATE TABLE IF NOT EXISTS data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_type VARCHAR(100) NOT NULL,
    source_name VARCHAR(255) NOT NULL,
    source_reference TEXT,
    last_synced_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- 9.20 metric_snapshots
CREATE TABLE IF NOT EXISTS metric_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    source_version VARCHAR(100) NOT NULL,
    generated_at TIMESTAMPTZ DEFAULT NOW(),
    metric_payload JSONB NOT NULL,
    lineage_payload JSONB NOT NULL
);

-- Indexes for high-speed lookups
CREATE INDEX IF NOT EXISTS idx_brands_client_id ON brands(client_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_brand_id ON campaigns(brand_id);
CREATE INDEX IF NOT EXISTS idx_content_campaign_id ON content(campaign_id);
CREATE INDEX IF NOT EXISTS idx_content_influencer_id ON content(influencer_id);
CREATE INDEX IF NOT EXISTS idx_reports_slug ON reports(slug);
CREATE INDEX IF NOT EXISTS idx_report_versions_report_id ON report_versions(report_id);
CREATE INDEX IF NOT EXISTS idx_report_views_report_id ON report_views(report_id);
