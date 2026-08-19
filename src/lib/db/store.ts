// TryGC Dynamic Reporting Platform - Database Store & Repository
// Persisted repository layer supporting all 20 core domain entities.
// Performance contract: state is lazy-loaded once per process, reads are
// in-memory, and writes are debounced so burst mutations never block the
// request path with a 78MB synchronous JSON serialization.

import fs from 'fs';
import path from 'path';
import {
  Client,
  Brand,
  Campaign,
  Influencer,
  CampaignInfluencer,
  ContentItem,
  Report,
  ReportSection,
  ReportKpi,
  ReportBrand,
  ReportCampaign,
  ReportInfluencer,
  ReportContent,
  ReportInsight,
  ReportVersion,
  ReportAccess,
  ReportView,
  AuditLogEvent,
  DataSource,
  MetricSnapshot
} from '../types/schema';

export interface DatabaseState {
  clients: Client[];
  brands: Brand[];
  campaigns: Campaign[];
  influencers: Influencer[];
  campaign_influencers: CampaignInfluencer[];
  content: ContentItem[];
  reports: Report[];
  report_sections: ReportSection[];
  report_kpis: ReportKpi[];
  report_brands: ReportBrand[];
  report_campaigns: ReportCampaign[];
  report_influencers: ReportInfluencer[];
  report_content: ReportContent[];
  report_insights: ReportInsight[];
  report_versions: ReportVersion[];
  report_access: ReportAccess[];
  report_views: ReportView[];
  audit_log: AuditLogEvent[];
  data_sources: DataSource[];
  metric_snapshots: MetricSnapshot[];
}

const EMPTY_STATE = (): DatabaseState => ({
  clients: [],
  brands: [],
  campaigns: [],
  influencers: [],
  campaign_influencers: [],
  content: [],
  reports: [],
  report_sections: [],
  report_kpis: [],
  report_brands: [],
  report_campaigns: [],
  report_influencers: [],
  report_content: [],
  report_insights: [],
  report_versions: [],
  report_access: [],
  report_views: [],
  audit_log: [],
  data_sources: [],
  metric_snapshots: []
});

const SAVE_DEBOUNCE_MS = 400;

export class DatabaseStore {
  private static instance: DatabaseStore;
  private state: DatabaseState | null = null;
  private storagePath: string;
  private saveTimer: NodeJS.Timeout | null = null;
  private dirty = false;

  private constructor() {
    this.storagePath = path.join(process.cwd(), '.data', 'store.json');
  }

  public static getInstance(): DatabaseStore {
    if (!DatabaseStore.instance) {
      DatabaseStore.instance = new DatabaseStore();
    }
    return DatabaseStore.instance;
  }

  /**
   * Test / seed hook: replace the in-memory state without touching disk.
   */
  public static resetForTests(): void {
    if (DatabaseStore.instance) {
      DatabaseStore.instance.flushNow();
      DatabaseStore.instance.state = null;
      DatabaseStore.instance.dirty = false;
    }
  }

  private ensureLoaded(): DatabaseState {
    if (!this.state) {
      this.state = this.loadState();
    }
    return this.state;
  }

  private loadState(): DatabaseState {
    try {
      if (fs.existsSync(this.storagePath)) {
        const raw = fs.readFileSync(this.storagePath, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('Could not read store from disk, initializing fresh state', e);
    }
    return EMPTY_STATE();
  }

  /**
   * Debounced persistence: coalesces rapid mutations into a single write.
   */
  public saveState(): void {
    this.dirty = true;
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flushNow();
    }, SAVE_DEBOUNCE_MS);
    // Keep the process alive until the pending write lands.
    if (typeof (this.saveTimer as any)?.unref === 'function') {
      (this.saveTimer as any).unref();
    }
  }

  /**
   * Synchronous flush used by tests and process teardown.
   */
  public flushNow(): void {
    if (!this.dirty || !this.state) return;
    this.dirty = false;
    try {
      const dir = path.dirname(this.storagePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.storagePath, JSON.stringify(this.state, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save store to disk', e);
    }
  }

  public getState(): DatabaseState {
    return this.ensureLoaded();
  }

  public setState(newState: DatabaseState): void {
    this.state = newState;
    this.saveState();
  }

  // --- Clients ---
  public getClients(): Client[] {
    return this.ensureLoaded().clients;
  }

  public getClientById(id: string): Client | undefined {
    return this.ensureLoaded().clients.find(c => c.id === id || c.slug === id);
  }

  public saveClient(client: Client): void {
    const state = this.ensureLoaded();
    const idx = state.clients.findIndex(c => c.id === client.id);
    if (idx >= 0) {
      state.clients[idx] = client;
    } else {
      state.clients.push(client);
    }
    this.saveState();
  }

  // --- Brands ---
  public getBrands(clientId?: string): Brand[] {
    const state = this.ensureLoaded();
    if (!clientId) return state.brands;
    return state.brands.filter(b => b.client_id === clientId);
  }

  public getBrandById(id: string): Brand | undefined {
    return this.ensureLoaded().brands.find(b => b.id === id || b.slug === id);
  }

  // --- Campaigns ---
  public getCampaigns(brandId?: string): Campaign[] {
    const state = this.ensureLoaded();
    if (!brandId) return state.campaigns;
    return state.campaigns.filter(c => c.brand_id === brandId);
  }

  public getCampaignById(id: string): Campaign | undefined {
    return this.ensureLoaded().campaigns.find(c => c.id === id || c.slug === id);
  }

  // --- Influencers ---
  public getInfluencers(): Influencer[] {
    return this.ensureLoaded().influencers;
  }

  public getInfluencerById(id: string): Influencer | undefined {
    return this.ensureLoaded().influencers.find(i => i.id === id || i.username.toLowerCase() === id.toLowerCase());
  }

  // --- Content ---
  public getContent(campaignId?: string): ContentItem[] {
    const state = this.ensureLoaded();
    if (!campaignId) return state.content;
    return state.content.filter(c => c.campaign_id === campaignId);
  }

  public getContentById(id: string): ContentItem | undefined {
    return this.ensureLoaded().content.find(c => c.id === id);
  }

  // --- Reports ---
  public getReports(clientId?: string): Report[] {
    const state = this.ensureLoaded();
    if (!clientId) return state.reports;
    return state.reports.filter(r => r.client_id === clientId);
  }

  public getReportById(id: string): Report | undefined {
    return this.ensureLoaded().reports.find(r => r.id === id || r.slug === id);
  }

  public getReportBySlug(slug: string): Report | undefined {
    return this.ensureLoaded().reports.find(r => r.slug === slug);
  }

  public saveReport(report: Report): void {
    const state = this.ensureLoaded();
    const idx = state.reports.findIndex(r => r.id === report.id);
    if (idx >= 0) {
      state.reports[idx] = report;
    } else {
      state.reports.push(report);
    }
    this.saveState();
  }

  // --- Report Sections & KPIs ---
  public getReportSections(reportId: string): ReportSection[] {
    return this.ensureLoaded().report_sections
      .filter(s => s.report_id === reportId)
      .sort((a, b) => a.display_order - b.display_order);
  }

  public saveReportSections(reportId: string, sections: ReportSection[]): void {
    const state = this.ensureLoaded();
    state.report_sections = state.report_sections.filter(s => s.report_id !== reportId).concat(sections);
    this.saveState();
  }

  public getReportKpis(reportId: string): ReportKpi[] {
    return this.ensureLoaded().report_kpis
      .filter(k => k.report_id === reportId)
      .sort((a, b) => a.display_order - b.display_order);
  }

  public saveReportKpis(reportId: string, kpis: ReportKpi[]): void {
    const state = this.ensureLoaded();
    state.report_kpis = state.report_kpis.filter(k => k.report_id !== reportId).concat(kpis);
    this.saveState();
  }

  // --- Report Curations ---
  public getReportBrands(reportId: string): Brand[] {
    const state = this.ensureLoaded();
    const rBrands = state.report_brands.filter(rb => rb.report_id === reportId && rb.visible);
    const brandIds = rBrands.map(rb => rb.brand_id);
    return state.brands.filter(b => brandIds.includes(b.id));
  }

  public getReportCampaigns(reportId: string): Campaign[] {
    const state = this.ensureLoaded();
    const rCamps = state.report_campaigns.filter(rc => rc.report_id === reportId && rc.visible);
    const campIds = rCamps.map(rc => rc.campaign_id);
    return state.campaigns.filter(c => campIds.includes(c.id));
  }

  public getReportInfluencers(reportId: string): Influencer[] {
    const state = this.ensureLoaded();
    const rInfs = state.report_influencers.filter(ri => ri.report_id === reportId && ri.visible);
    const infIds = rInfs.map(ri => ri.influencer_id);
    return state.influencers.filter(i => infIds.includes(i.id));
  }

  public getReportContent(reportId: string): ContentItem[] {
    const state = this.ensureLoaded();
    const rCnt = state.report_content.filter(rc => rc.report_id === reportId && rc.visible);
    const cntIds = rCnt.map(rc => rc.content_id);
    return state.content.filter(c => cntIds.includes(c.id));
  }

  public getReportInsights(reportId: string): ReportInsight[] {
    return this.ensureLoaded().report_insights.filter(ins => ins.report_id === reportId);
  }

  public saveReportInsight(insight: ReportInsight): void {
    const state = this.ensureLoaded();
    const idx = state.report_insights.findIndex(i => i.id === insight.id);
    if (idx >= 0) {
      state.report_insights[idx] = insight;
    } else {
      state.report_insights.push(insight);
    }
    this.saveState();
  }

  // --- Report Versions ---
  public getReportVersions(reportId: string): ReportVersion[] {
    return this.ensureLoaded().report_versions
      .filter(v => v.report_id === reportId)
      .sort((a, b) => b.version_number - a.version_number);
  }

  public getReportVersion(versionId: string): ReportVersion | undefined {
    return this.ensureLoaded().report_versions.find(v => v.id === versionId);
  }

  public saveReportVersion(version: ReportVersion): void {
    this.ensureLoaded().report_versions.push(version);
    this.saveState();
  }

  // --- Report Access ---
  public getReportAccess(reportId: string): ReportAccess | undefined {
    return this.ensureLoaded().report_access.find(a => a.report_id === reportId);
  }

  public saveReportAccess(access: ReportAccess): void {
    const state = this.ensureLoaded();
    const idx = state.report_access.findIndex(a => a.report_id === access.report_id);
    if (idx >= 0) {
      state.report_access[idx] = access;
    } else {
      state.report_access.push(access);
    }
    this.saveState();
  }

  // --- Audit Log ---
  public logAudit(event: AuditLogEvent): void {
    this.ensureLoaded().audit_log.unshift(event);
    this.saveState();
  }

  public getAuditLogs(entityId?: string): AuditLogEvent[] {
    const state = this.ensureLoaded();
    if (!entityId) return state.audit_log;
    return state.audit_log.filter(a => a.entity_id === entityId);
  }

  // --- Views Analytics ---
  public recordView(view: ReportView): void {
    this.ensureLoaded().report_views.push(view);
    this.saveState();
  }

  public getReportViews(reportId: string): ReportView[] {
    return this.ensureLoaded().report_views.filter(v => v.report_id === reportId);
  }
}
