'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Calendar,
  UtensilsCrossed,
  Flag,
  BarChart3,
  Users,
  Image as ImageIcon,
  Layout,
  Eye,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Award,
  Pin,
  Lock
} from 'lucide-react';
import { QualityValidator, QualityReport } from '@/lib/publishing/quality-validator';
import { QualityScorecard } from './QualityScorecard';
import { MetricEngine } from '@/lib/metrics/engine';

interface ReportBuilderWizardProps {
  initialReport?: any;
  clients: any[];
  allBrands: any[];
  allCampaigns: any[];
  allInfluencers: any[];
  allContent: any[];
  allInsights: any[];
}

export const ReportBuilderWizard: React.FC<ReportBuilderWizardProps> = ({
  initialReport,
  clients,
  allBrands,
  allCampaigns,
  allInfluencers,
  allContent,
  allInsights
}) => {
  const router = useRouter();

  // Wizard state across 10 steps
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || 'client_mgs');
  const [reportName, setReportName] = useState<string>(initialReport?.name || 'MGS Group Q3 2026 Executive Performance');
  const [reportSlug, setReportSlug] = useState<string>(initialReport?.slug || 'mgs-q3-2026');
  const [startDate, setStartDate] = useState<string>(initialReport?.reporting_period_start || '2026-06-01');
  const [endDate, setEndDate] = useState<string>(initialReport?.reporting_period_end || '2026-08-31');

  // Step 3: Brands
  const [selectedBrandIds, setSelectedBrandIds] = useState<string[]>(allBrands.map(b => b.id));

  // Step 4: Campaigns
  const [selectedCampaignIds, setSelectedCampaignIds] = useState<string[]>(allCampaigns.map(c => c.id));

  // Step 5: Metrics & KPIs
  const [enabledKpis, setEnabledKpis] = useState<Record<string, boolean>>({
    total_views: true,
    total_reach: true,
    unique_creators: true,
    total_engagements: true,
    avg_engagement_rate: true,
    active_campaigns: true,
    total_brands: true,
    total_content: true
  });

  // Step 6: Creator Curation
  const [creatorCuration, setCreatorCuration] = useState<Record<string, { visible: boolean; featured: boolean; pinned: boolean }>>(
    Object.fromEntries(
      allInfluencers.map(inf => [
        inf.id,
        {
          visible: true,
          featured: Boolean(inf.metadata?.elit),
          pinned: Boolean(inf.metadata?.vip)
        }
      ])
    )
  );

  // Step 7: Content Curation
  const [contentCuration, setContentCuration] = useState<Record<string, boolean>>(
    Object.fromEntries(allContent.map(c => [c.id, true]))
  );

  // Step 8: Template Preset
  const [templateDensity, setTemplateDensity] = useState<'spacious' | 'balanced' | 'dense'>('balanced');
  const [colorScheme, setColorScheme] = useState<string>('trygc-purple');

  // Step 10: Publish state
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [publishSuccess, setPublishSuccess] = useState<boolean>(false);

  // Filtered entities for validation & preview
  const selectedBrands = allBrands.filter(b => selectedBrandIds.includes(b.id));
  const selectedCampaigns = allCampaigns.filter(c => selectedCampaignIds.includes(c.id));
  const selectedInfluencers = allInfluencers.filter(inf => creatorCuration[inf.id]?.visible);
  const selectedContent = allContent.filter(cnt => contentCuration[cnt.id]);

  const sectionsMock = [
    { id: 'sec_1', report_id: 'rep_1', section_key: 'hero', enabled: true, display_order: 1, configuration: {} },
    { id: 'sec_2', report_id: 'rep_1', section_key: 'executive_summary', enabled: true, display_order: 2, configuration: {} },
    { id: 'sec_3', report_id: 'rep_1', section_key: 'group_performance', enabled: true, display_order: 3, configuration: {} },
    { id: 'sec_4', report_id: 'rep_1', section_key: 'brand_portfolio', enabled: true, display_order: 4, configuration: {} },
    { id: 'sec_5', report_id: 'rep_1', section_key: 'campaign_performance', enabled: true, display_order: 5, configuration: {} },
    { id: 'sec_6', report_id: 'rep_1', section_key: 'creator_network', enabled: true, display_order: 6, configuration: {} },
    { id: 'sec_7', report_id: 'rep_1', section_key: 'content_gallery', enabled: true, display_order: 7, configuration: {} },
  ];

  const kpisMock = Object.entries(enabledKpis).map(([key, enabled], idx) => ({
    id: `kpi_${idx}`,
    report_id: 'rep_1',
    metric_key: key,
    enabled,
    display_order: idx + 1
  }));

  const qualityReport: QualityReport = QualityValidator.validate({
    report: {
      id: 'rep_builder',
      client_id: selectedClientId,
      name: reportName,
      slug: reportSlug,
      template_id: 'executive',
      reporting_period_start: startDate,
      reporting_period_end: endDate,
      status: 'draft',
      latest_published_version_id: null,
      created_by: 'lead_analyst',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    brands: selectedBrands,
    campaigns: selectedCampaigns,
    influencers: selectedInfluencers,
    content: selectedContent,
    insights: allInsights,
    sections: sectionsMock,
    kpis: kpisMock
  });

  const steps = [
    { num: 1, title: 'Client Selection', icon: Building2 },
    { num: 2, title: 'Period & Metadata', icon: Calendar },
    { num: 3, title: 'Brands Inclusion', icon: UtensilsCrossed },
    { num: 4, title: 'Campaigns Selection', icon: Flag },
    { num: 5, title: 'KPIs & Metrics', icon: BarChart3 },
    { num: 6, title: 'Creator Curation', icon: Users },
    { num: 7, title: 'Content Curation', icon: ImageIcon },
    { num: 8, title: 'Template Preset', icon: Layout },
    { num: 9, title: 'Live Preview', icon: Eye },
    { num: 10, title: 'Quality & Publish', icon: ShieldCheck },
  ];

  const handlePublish = async () => {
    setIsPublishing(true);
    // Simulate transaction execution
    setTimeout(() => {
      setIsPublishing(false);
      setPublishSuccess(true);
    }, 1000);
  };

  return (
    <div className="space-y-8">
      {/* Wizard Progress Bar */}
      <div className="p-6 rounded-3xl bg-white border border-gray-200/80 shadow-xs">
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
          {steps.map(s => {
            const Icon = s.icon;
            const isCurrent = currentStep === s.num;
            const isCompleted = currentStep > s.num;
            return (
              <button
                key={s.num}
                onClick={() => setCurrentStep(s.num)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isCurrent
                    ? 'bg-[#5842E3] text-white shadow-xs'
                    : isCompleted
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{s.num}. {s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wizard Step Body */}
      <div className="p-8 rounded-3xl bg-white border border-gray-200/80 shadow-sm min-h-[420px] flex flex-col justify-between">
        <div>
          {/* Step 1: Client Selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 1: Select Owning Client / Group</h3>
                <p className="text-xs text-gray-500 mt-1">Assign the client organization that owns this dynamic performance report.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {clients.map(cl => (
                  <div
                    key={cl.id}
                    onClick={() => setSelectedClientId(cl.id)}
                    className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                      selectedClientId === cl.id
                        ? 'border-[#5842E3] bg-[#5842E3]/5'
                        : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#5842E3] text-white flex items-center justify-center font-black text-sm">
                        {cl.name.substring(0, 3).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-gray-950">{cl.name}</h4>
                        <p className="text-xs text-gray-500">{cl.industry} • {cl.country}</p>
                      </div>
                    </div>
                    {selectedClientId === cl.id && <CheckCircle2 className="w-5 h-5 text-[#5842E3]" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Period & Metadata */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 2: Reporting Period & Identification</h3>
                <p className="text-xs text-gray-500 mt-1">Configure flight date boundaries and client URL slug.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Report Name</label>
                  <input
                    type="text"
                    value={reportName}
                    onChange={e => setReportName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 font-medium text-sm focus:outline-hidden focus:border-[#5842E3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Client Secure Slug</label>
                  <input
                    type="text"
                    value={reportSlug}
                    onChange={e => setReportSlug(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 font-mono text-sm focus:outline-hidden focus:border-[#5842E3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Period Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-[#5842E3]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-2">Period End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-hidden focus:border-[#5842E3]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Brands Inclusion */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-gray-950">Step 3: Select Included Brands</h3>
                  <p className="text-xs text-gray-500 mt-1">Toggle which brand entities should be rendered in the published portfolio.</p>
                </div>
                <button
                  onClick={() => setSelectedBrandIds(selectedBrandIds.length === allBrands.length ? [] : allBrands.map(b => b.id))}
                  className="text-xs font-bold text-[#5842E3] hover:underline"
                >
                  {selectedBrandIds.length === allBrands.length ? 'Deselect All' : 'Select All 15 Brands'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {allBrands.map(b => {
                  const isChecked = selectedBrandIds.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      onClick={() => setSelectedBrandIds(prev => isChecked ? prev.filter(id => id !== b.id) : [...prev, b.id])}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isChecked
                          ? 'bg-[#5842E3]/10 border-[#5842E3] text-gray-950 font-bold'
                          : 'bg-gray-50 border-gray-200 text-gray-400 opacity-60'
                      }`}
                    >
                      <div className="text-xs">{b.name}</div>
                      <div className="text-[10px] font-mono text-gray-500 mt-1">
                        {MetricEngine.formatCompact(b.metadata.views)} Views
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 4: Campaigns Selection */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 4: Select Included Campaign Activations</h3>
                <p className="text-xs text-gray-500 mt-1">Choose which live and completed flights are displayed.</p>
              </div>

              <div className="space-y-3">
                {allCampaigns.map(c => {
                  const isChecked = selectedCampaignIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedCampaignIds(prev => isChecked ? prev.filter(id => id !== c.id) : [...prev, c.id])}
                      className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isChecked ? 'bg-white border-[#5842E3] shadow-xs' : 'bg-gray-50 border-gray-200 opacity-60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-gray-900">{c.name}</h4>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                            {c.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{c.start_date} — {c.end_date}</p>
                      </div>
                      {isChecked && <CheckCircle2 className="w-5 h-5 text-[#5842E3]" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: KPIs & Metrics */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 5: Configure Executive KPIs</h3>
                <p className="text-xs text-gray-500 mt-1">Enable or disable metrics presented on the client hero row.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(enabledKpis).map(([key, enabled]) => (
                  <div
                    key={key}
                    onClick={() => setEnabledKpis(prev => ({ ...prev, [key]: !enabled }))}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      enabled ? 'bg-[#5842E3]/5 border-[#5842E3]' : 'bg-gray-50 border-gray-200 opacity-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-extrabold text-gray-900 capitalize">
                        {key.replace(/_/g, ' ')}
                      </div>
                      <div className="text-xs text-gray-500">TryGC Metric Engine Lineage: Active</div>
                    </div>
                    {enabled && <CheckCircle2 className="w-5 h-5 text-[#5842E3]" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Creator Curation */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 6: Creator Network Curation</h3>
                <p className="text-xs text-gray-500 mt-1">Manage visibility, VIP pinning, and Elite showcase badges.</p>
              </div>

              <div className="max-h-80 overflow-y-auto space-y-2 pr-2">
                {allInfluencers.slice(0, 20).map(inf => {
                  const curation = creatorCuration[inf.id] || { visible: true, featured: false, pinned: false };
                  return (
                    <div key={inf.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-gray-900">{inf.display_name}</span>
                          <span className="text-xs text-gray-500">@{inf.username}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {inf.metadata.tier || 'Micro'} • {MetricEngine.formatCompact(inf.followers)} Followers
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCreatorCuration(prev => ({
                            ...prev,
                            [inf.id]: { ...curation, pinned: !curation.pinned }
                          }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            curation.pinned ? 'bg-amber-500 text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          VIP
                        </button>
                        <button
                          onClick={() => setCreatorCuration(prev => ({
                            ...prev,
                            [inf.id]: { ...curation, featured: !curation.featured }
                          }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            curation.featured ? 'bg-[#5842E3] text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          Elite
                        </button>
                        <button
                          onClick={() => setCreatorCuration(prev => ({
                            ...prev,
                            [inf.id]: { ...curation, visible: !curation.visible }
                          }))}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                            curation.visible ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {curation.visible ? 'Visible' : 'Hidden'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 7: Content Curation */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 7: Content Assets Curation</h3>
                <p className="text-xs text-gray-500 mt-1">Review approved video and photo deliverables.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-h-80 overflow-y-auto pr-2">
                {allContent.slice(0, 12).map(c => {
                  const isVisible = contentCuration[c.id];
                  return (
                    <div
                      key={c.id}
                      onClick={() => setContentCuration(prev => ({ ...prev, [c.id]: !isVisible }))}
                      className={`relative rounded-2xl overflow-hidden border-2 cursor-pointer ${
                        isVisible ? 'border-[#5842E3]' : 'border-gray-200 opacity-40'
                      }`}
                    >
                      <img src={c.thumbnail_url || c.media_url} alt="media" className="w-full h-28 object-cover" />
                      <div className="p-2 bg-white">
                        <div className="text-[11px] font-black text-gray-900 truncate">{c.content_type}</div>
                        <div className="text-[10px] text-gray-500">{MetricEngine.formatCompact(c.views)} views</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 8: Template Preset */}
          {currentStep === 8 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 8: Template & Visual Layout</h3>
                <p className="text-xs text-gray-500 mt-1">Select typography density and visual style preset.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(['spacious', 'balanced', 'dense'] as const).map(density => (
                  <div
                    key={density}
                    onClick={() => setTemplateDensity(density)}
                    className={`p-6 rounded-2xl border-2 transition-all cursor-pointer text-center ${
                      templateDensity === density
                        ? 'border-[#5842E3] bg-[#5842E3]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h4 className="font-extrabold capitalize text-gray-950 mb-1">{density}</h4>
                    <p className="text-xs text-gray-500">
                      {density === 'balanced' ? 'Standard executive layout' : density === 'spacious' ? 'High visual breathing room' : 'High information density'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 9: Live Preview */}
          {currentStep === 9 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-gray-950">Step 9: Client Authorization Preview</h3>
                  <p className="text-xs text-gray-500 mt-1">Exact simulation of what the client sees upon report publication.</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Client Sandbox Boundary
                </span>
              </div>

              <div className="p-6 rounded-3xl bg-gray-50 border border-gray-200 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                  <div className="font-extrabold text-sm text-gray-900">{reportName}</div>
                  <div className="text-xs font-mono text-gray-500">/report/{reportSlug}</div>
                </div>

                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-3 bg-white rounded-xl border border-gray-200">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Views</div>
                    <div className="text-lg font-black text-gray-950">74.5B</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-200">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Reach</div>
                    <div className="text-lg font-black text-gray-950">2.37B</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-200">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Creators</div>
                    <div className="text-lg font-black text-gray-950">{selectedInfluencers.length}</div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-gray-200">
                    <div className="text-[10px] text-gray-400 font-bold uppercase">Brands</div>
                    <div className="text-lg font-black text-gray-950">{selectedBrands.length}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 10: Quality & Publish */}
          {currentStep === 10 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-black text-gray-950">Step 10: Automated Quality Checks & Publication</h3>
                <p className="text-xs text-gray-500 mt-1">Pre-publish integrity verification and immutable version creation.</p>
              </div>

              <QualityScorecard qualityReport={qualityReport} />

              {publishSuccess ? (
                <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-base">Report Published Successfully!</h4>
                      <p className="text-xs text-emerald-700">Immutable version snapshot created and published to live URL.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push(`/report/${reportSlug}`)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    View Live Client Report
                  </button>
                </div>
              ) : (
                <div className="pt-4 flex justify-end">
                  <button
                    onClick={handlePublish}
                    disabled={!qualityReport.canPublish || isPublishing}
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#5842E3] text-white font-extrabold text-sm hover:bg-[#4330B8] disabled:opacity-40 disabled:pointer-events-none transition-all shadow-xl shadow-[#5842E3]/25"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    <span>{isPublishing ? 'Executing Publish Transaction...' : 'Publish Immutable Report Version'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation */}
        <div className="flex items-center justify-between pt-8 border-t border-gray-100 mt-8">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 disabled:opacity-40 disabled:pointer-events-none transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous Step</span>
          </button>

          <div className="text-xs font-bold text-gray-400">
            Step {currentStep} of {steps.length}
          </div>

          {currentStep < 10 ? (
            <button
              onClick={() => setCurrentStep(prev => Math.min(10, prev + 1))}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#5842E3] text-white text-xs font-bold hover:bg-[#4330B8] transition-all shadow-md shadow-[#5842E3]/20"
            >
              <span>Next: {steps[currentStep].title}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
