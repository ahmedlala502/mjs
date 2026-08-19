// TryGC Dynamic Reporting Platform - Quality Control & Validation Engine
// Implements the 12 core checks from Section 30 of the specification.

import { Report, Brand, Campaign, Influencer, ContentItem, ReportInsight, ReportSection, ReportKpi } from '../types/schema';

export interface QualityCheckResult {
  id: string;
  name: string;
  category: 'metadata' | 'assets' | 'integrity' | 'security' | 'completeness';
  severity: 'critical' | 'warning' | 'info';
  passed: boolean;
  message: string;
  details?: string[];
}

export interface QualityReport {
  score: number; // 0 to 100
  canPublish: boolean;
  totalChecks: number;
  passedChecks: number;
  criticalFailures: number;
  warningFailures: number;
  checks: QualityCheckResult[];
  evaluatedAt: string;
}

export class QualityValidator {
  static validate(params: {
    report: Report;
    brands: Brand[];
    campaigns: Campaign[];
    influencers: Influencer[];
    content: ContentItem[];
    insights: ReportInsight[];
    sections: ReportSection[];
    kpis: ReportKpi[];
  }): QualityReport {
    const { report, brands, campaigns, influencers, content, insights, sections, kpis } = params;
    const checks: QualityCheckResult[] = [];

    // Check 1: Missing campaign names
    const unnamedCampaigns = campaigns.filter(c => !c.name || c.name.trim() === '');
    checks.push({
      id: 'check-campaign-names',
      name: 'Campaign Name Integrity',
      category: 'metadata',
      severity: 'critical',
      passed: unnamedCampaigns.length === 0,
      message: unnamedCampaigns.length === 0 ? 'All campaigns have valid names' : `${unnamedCampaigns.length} campaigns missing names`,
      details: unnamedCampaigns.map(c => `Campaign ID: ${c.id}`)
    });

    // Check 2: Missing brand names
    const unnamedBrands = brands.filter(b => !b.name || b.name.trim() === '');
    checks.push({
      id: 'check-brand-names',
      name: 'Brand Name Integrity',
      category: 'metadata',
      severity: 'critical',
      passed: unnamedBrands.length === 0,
      message: unnamedBrands.length === 0 ? 'All brands have valid names' : `${unnamedBrands.length} brands missing names`,
      details: unnamedBrands.map(b => `Brand ID: ${b.id}`)
    });

    // Check 3: Missing creator profile images / handles
    const invalidCreators = influencers.filter(i => !i.username || i.username.trim() === '');
    checks.push({
      id: 'check-creator-profiles',
      name: 'Creator Identity Verification',
      category: 'assets',
      severity: 'warning',
      passed: invalidCreators.length === 0,
      message: invalidCreators.length === 0 ? 'All curated creators have usernames' : `${invalidCreators.length} creators missing handles`,
      details: invalidCreators.map(i => `Creator: ${i.display_name || i.id}`)
    });

    // Check 4: Broken / Invalid Content URLs
    const invalidContentUrls = content.filter(c => !c.url || (!c.url.startsWith('http://') && !c.url.startsWith('https://') && !c.url.startsWith('/')));
    checks.push({
      id: 'check-content-urls',
      name: 'Content Link Verification',
      category: 'integrity',
      severity: 'warning',
      passed: invalidContentUrls.length === 0,
      message: invalidContentUrls.length === 0 ? 'All content items have valid URLs' : `${invalidContentUrls.length} content items have invalid URLs`,
      details: invalidContentUrls.map(c => `Content ID: ${c.id}`)
    });

    // Check 5: Duplicate Creators
    const seenUsernames = new Set<string>();
    const duplicateCreators: string[] = [];
    for (const i of influencers) {
      const u = (i.username || '').toLowerCase();
      if (u) {
        if (seenUsernames.has(u)) {
          duplicateCreators.push(u);
        } else {
          seenUsernames.add(u);
        }
      }
    }
    checks.push({
      id: 'check-duplicate-creators',
      name: 'Creator Deduplication',
      category: 'integrity',
      severity: 'critical',
      passed: duplicateCreators.length === 0,
      message: duplicateCreators.length === 0 ? 'No duplicate creators found' : `${duplicateCreators.length} duplicate creator handles detected`,
      details: Array.from(new Set(duplicateCreators))
    });

    // Check 6: Duplicate Content Items
    const seenContentIds = new Set<string>();
    const duplicateContent: string[] = [];
    for (const c of content) {
      if (seenContentIds.has(c.id)) {
        duplicateContent.push(c.id);
      } else {
        seenContentIds.add(c.id);
      }
    }
    checks.push({
      id: 'check-duplicate-content',
      name: 'Content Deduplication',
      category: 'integrity',
      severity: 'critical',
      passed: duplicateContent.length === 0,
      message: duplicateContent.length === 0 ? 'No duplicate content items found' : `${duplicateContent.length} duplicate content records detected`
    });

    // Check 7: KPI Consistency & Activation
    const activeKpis = kpis.filter(k => k.enabled);
    checks.push({
      id: 'check-kpi-selection',
      name: 'KPI Configuration Check',
      category: 'completeness',
      severity: 'critical',
      passed: activeKpis.length > 0,
      message: activeKpis.length > 0 ? `${activeKpis.length} KPIs configured for client presentation` : 'No KPIs enabled for this report'
    });

    // Check 8: Section Configuration Check
    const activeSections = sections.filter(s => s.enabled);
    checks.push({
      id: 'check-sections-enabled',
      name: 'Report Sections Enabled',
      category: 'completeness',
      severity: 'critical',
      passed: activeSections.length > 0,
      message: activeSections.length > 0 ? `${activeSections.length} sections enabled in report structure` : 'No sections enabled'
    });

    // Check 9: Insights Approval Verification (Zero unapproved insights published)
    const unapprovedInsights = insights.filter(ins => ins.status === 'draft');
    checks.push({
      id: 'check-unapproved-insights',
      name: 'Insight Approval Gate',
      category: 'security',
      severity: 'critical',
      passed: unapprovedInsights.length === 0,
      message: unapprovedInsights.length === 0 ? 'All included insights are approved' : `${unapprovedInsights.length} draft insights must be approved or hidden before publishing`,
      details: unapprovedInsights.map(ins => ins.title)
    });

    // Check 10: Brand Inclusion
    checks.push({
      id: 'check-brands-included',
      name: 'Brand Portfolio Coverage',
      category: 'completeness',
      severity: 'critical',
      passed: brands.length > 0,
      message: brands.length > 0 ? `${brands.length} brands included in report` : 'At least one brand must be included in report'
    });

    // Check 11: Client Assignment
    checks.push({
      id: 'check-client-assignment',
      name: 'Client Linkage',
      category: 'security',
      severity: 'critical',
      passed: Boolean(report.client_id),
      message: report.client_id ? 'Report is properly assigned to a client organization' : 'Report missing client ID'
    });

    // Check 12: Reporting Period Validity
    const hasValidPeriod = Boolean(report.reporting_period_start && report.reporting_period_end);
    checks.push({
      id: 'check-period-dates',
      name: 'Reporting Period Validity',
      category: 'metadata',
      severity: 'critical',
      passed: hasValidPeriod,
      message: hasValidPeriod ? 'Reporting period dates are valid' : 'Reporting start and end dates are required'
    });

    // Compute quality score
    const total = checks.length;
    const passed = checks.filter(c => c.passed).length;
    const criticalFailures = checks.filter(c => !c.passed && c.severity === 'critical').length;
    const warningFailures = checks.filter(c => !c.passed && c.severity === 'warning').length;
    
    // Severity weighted score
    const deductions = (criticalFailures * 15) + (warningFailures * 5);
    const score = Math.max(0, Math.min(100, 100 - deductions));
    const canPublish = criticalFailures === 0;

    return {
      score,
      canPublish,
      totalChecks: total,
      passedChecks: passed,
      criticalFailures,
      warningFailures,
      checks,
      evaluatedAt: new Date().toISOString()
    };
  }
}
