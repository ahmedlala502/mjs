'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublishedSnapshot } from '@/lib/types/schema';
import { MetricEngine } from '@/lib/metrics/engine';
import { ArrowRight, MapPin, TrendingUp, ShieldCheck } from 'lucide-react';

interface BrandSectionProps {
  snapshot: PublishedSnapshot;
  slug: string;
}

export const BrandSection: React.FC<BrandSectionProps> = ({ snapshot, slug }) => {
  const { brands } = snapshot;
  const totalViews = snapshot.aggregates.totalViews || 1;
  const topBrand = [...brands].sort((a, b) => (b.metrics?.views || 0) - (a.metrics?.views || 0))[0] || brands[0];

  const [selectedBrandName, setSelectedBrandName] = useState(brands[0]?.name || '');
  const [currentTab, setCurrentTab] = useState<'summary' | 'drivers' | 'mix' | 'learnings'>('summary');

  const selectedBrand = brands.find(b => b.name === selectedBrandName) || brands[0];
  const bMetrics = selectedBrand?.metrics || { views: 0, reach: 0, uniqueCreators: 0, engagements: 0, engagementRate: 4.1, campaignsCount: 1 };
  const bViews = bMetrics.views || 0;
  const bER = bMetrics.engagementRate || 4.1;
  const topBrandViews = topBrand?.metrics?.views || 1;
  const bScore = Math.min(96, Math.max(65, Math.round(70 + (bViews / topBrandViews) * 25)));
  const contributionPct = ((bViews / totalViews) * 100).toFixed(1);
  const totalMedia = selectedBrand?.metadata?.totalMedia || bMetrics.totalMedia || ((bMetrics.videos || 0) + (bMetrics.images || 0));

  return (
    <section id="brands" className="report-section">
      <div className="sechead flex justify-between gap-4 items-start mb-5">
        <div className="secintro flex gap-3 items-start">
          <span className="secnum font-mono text-xs font-bold text-[var(--purple-ink)] bg-[var(--purple-050)] border border-[var(--purple-100)] rounded-lg px-2 py-1">
            03
          </span>
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-[var(--text)]">
              Brand portfolio intelligence
            </h2>
            <p className="text-sm text-[var(--text-2)] max-w-3xl">
              Rank brands by contribution, scale, efficiency and momentum, then drill into the selected brand.
            </p>
          </div>
        </div>
        <Link
          href={`/report/${slug}/brands`}
          className="sectiontag inline-flex items-center gap-1 hover:brightness-95 transition-all"
        >
          <span>{brands.length}-brand portfolio catalog</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>

      {/* 5-Column Brand Switcher Grid */}
      <div className="brandcards grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        {brands.slice(0, 10).map((b, idx) => {
          const isActive = b.name === selectedBrandName;
          const score = Math.min(96, Math.max(65, Math.round(70 + ((b.metrics?.views || 0) / (topBrand.metrics?.views || 1)) * 25)));
          return (
            <button
              key={b.id}
              onClick={() => setSelectedBrandName(b.name)}
              className={`brandcard text-left p-3 rounded-xl border transition-all cursor-pointer ${
                isActive
                  ? 'bg-[var(--purple-050)] border-[var(--purple-100)] shadow-xs -translate-y-0.5'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:bg-[var(--surface-2)]'
              }`}
            >
              <div className="bt flex justify-between items-start gap-2">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center font-heading font-black text-white text-xs shrink-0">
                  {b.name.substring(0, 2).toUpperCase()}
                </div>
                <span className="rankpill font-bold">#{idx + 1}</span>
              </div>
              <h4 className="font-heading font-bold text-xs mt-2 text-[var(--text)] truncate">{b.name}</h4>
              <div className="bmeta text-[10px] text-[var(--text-3)] truncate">
                {b.metadata?.cities?.[0] || 'Riyadh'} · {b.metadata?.type || 'Fine Dining'}
              </div>
              <div className="bm grid grid-cols-3 gap-1 mt-2 pt-2 border-t border-[var(--border)]">
                <div>
                  <b className="block text-[11px] text-[var(--text)]">{MetricEngine.formatCompact(b.metrics?.views || 0)}</b>
                  <span className="text-[8px] uppercase tracking-wider text-[var(--text-3)] font-bold">Views</span>
                </div>
                <div>
                  <b className="block text-[11px] text-[var(--text)]">{(b.metrics?.engagementRate || 4.1).toFixed(1)}%</b>
                  <span className="text-[8px] uppercase tracking-wider text-[var(--text-3)] font-bold">ER</span>
                </div>
                <div>
                  <b className="block text-[11px] text-[var(--text)]">{score}</b>
                  <span className="text-[8px] uppercase tracking-wider text-[var(--text-3)] font-bold">Score</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Inline Detail Hero & Tabs */}
      <div className="detail grid grid-cols-1 lg:grid-cols-12 gap-4 mb-5">
        {/* Left Hero Card */}
        <div className="lg:col-span-5 detailhero bg-gradient-to-br from-[var(--purple-050)] to-[var(--brand-050)] border border-[var(--border)] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="detailhead flex items-center gap-3.5 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center font-heading font-black text-white text-base shadow-sm shrink-0">
                {selectedBrand.name.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-widest text-[var(--text-3)] font-extrabold">Selected Brand</div>
                <h3 className="text-xl font-heading font-black text-[var(--text)]">{selectedBrand.name}</h3>
                <p className="text-xs text-[var(--text-2)] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-[var(--brand)]" />
                  <span>{selectedBrand.metadata?.cities?.join(', ') || 'Riyadh, KSA'}</span>
                </p>
              </div>
            </div>

            <div className="metricstrip grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <b>{bMetrics.campaignsCount || 1}</b>
                <span>Campaigns</span>
              </div>
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <b>{bMetrics.uniqueCreators.toLocaleString()}</b>
                <span>Creators</span>
              </div>
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <b>{MetricEngine.formatCompact(bViews)}</b>
                <span>Views</span>
              </div>
              <div className="metric p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                <b>{bScore}/100</b>
                <span>Score</span>
              </div>
            </div>

            <div className="insight ok p-3 rounded-xl border-l-4 border-[var(--ok)] bg-[var(--ok-050)] text-xs text-[var(--text-2)] leading-relaxed">
              <h4 className="font-bold text-xs text-[var(--text)] mb-1">Brand Performance Readout</h4>
              <p>
                {selectedBrand.name} contributes {contributionPct}% of total portfolio consumption with an engagement efficiency of {bER.toFixed(2)}% ER and {totalMedia ? totalMedia.toLocaleString() : '1,500+'} media deliverables.
              </p>
            </div>
          </div>

          <Link
            href={`/report/${slug}/brands/${selectedBrand.slug || selectedBrand.id}`}
            className="btn pri mt-4 inline-flex items-center justify-between w-full text-xs font-bold"
          >
            <span>Deep Dive: {selectedBrand.name} Full Performance Story</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Right Tabbed Detail Card */}
        <div className="lg:col-span-7 card flex flex-col justify-between">
          <div>
            {/* Tab Buttons */}
            <div className="tabs flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-[var(--border)]">
              {(['summary', 'drivers', 'mix', 'learnings'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setCurrentTab(tab)}
                  className={`tab px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    currentTab === tab
                      ? 'bg-[var(--brand-050)] text-[var(--brand-ink)] border border-[var(--brand-100)]'
                      : 'bg-[var(--surface)] text-[var(--text-2)] border border-[var(--border-strong)] hover:bg-[var(--surface-3)]'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            {currentTab === 'summary' && (
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--text)] mb-3">{selectedBrand.name} Performance Benchmark</h3>
                <div className="barlist space-y-3">
                  <div className="barrow grid grid-cols-[130px_1fr_60px] gap-2 items-center text-xs">
                    <span>Portfolio views</span>
                    <div className="bartrack h-5 border border-[var(--border)] bg-[var(--surface-3)] rounded-md overflow-hidden">
                      <div className="barfill h-full bg-gradient-to-r from-[var(--purple)] to-[var(--purple-ink)]" style={{ width: `${Math.min(100, (bViews / (topBrand.metrics.views || 1)) * 100)}%` }} />
                    </div>
                    <span className="barval font-mono font-bold text-right">{MetricEngine.formatCompact(bViews)}</span>
                  </div>

                  <div className="barrow grid grid-cols-[130px_1fr_60px] gap-2 items-center text-xs">
                    <span>Efficiency score</span>
                    <div className="bartrack h-5 border border-[var(--border)] bg-[var(--surface-3)] rounded-md overflow-hidden">
                      <div className="barfill brand h-full bg-gradient-to-r from-[var(--brand-ink)] to-[var(--brand)]" style={{ width: `${bScore}%` }} />
                    </div>
                    <span className="barval font-mono font-bold text-right">{bScore}/100</span>
                  </div>

                  <div className="barrow grid grid-cols-[130px_1fr_60px] gap-2 items-center text-xs">
                    <span>Engagement rate</span>
                    <div className="bartrack h-5 border border-[var(--border)] bg-[var(--surface-3)] rounded-md overflow-hidden">
                      <div className="barfill ok h-full bg-gradient-to-r from-[var(--ok)] to-[var(--ok)]" style={{ width: `${Math.min(100, (bER / 6) * 100)}%` }} />
                    </div>
                    <span className="barval font-mono font-bold text-right">{bER.toFixed(2)}%</span>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'drivers' && (
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--text)] mb-3">Performance Drivers</h3>
                <div className="insightband grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="insight ok p-3 rounded-lg border-l-4 border-[var(--ok)] bg-[var(--ok-050)] text-xs">
                    <h4 className="font-bold text-xs text-[var(--text)] mb-1">Scale</h4>
                    <p>{bMetrics.uniqueCreators.toLocaleString()} creators generated {totalMedia ? totalMedia.toLocaleString() : '1,200+'} verified deliverables.</p>
                  </div>
                  <div className="insight brand p-3 rounded-lg border-l-4 border-[var(--brand)] bg-[var(--brand-050)] text-xs">
                    <h4 className="font-bold text-xs text-[var(--text)] mb-1">Reach</h4>
                    <p>{MetricEngine.formatCompact(bMetrics.reach || bViews * 0.2)} unique audience reach across KSA & UAE.</p>
                  </div>
                  <div className="insight purple p-3 rounded-lg border-l-4 border-[var(--purple)] bg-[var(--purple-050)] text-xs">
                    <h4 className="font-bold text-xs text-[var(--text)] mb-1">Efficiency</h4>
                    <p>{MetricEngine.formatCompact(Math.round(bViews / (totalMedia || 1)))} average views per content unit.</p>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'mix' && (
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--text)] mb-3">Brand Delivery Mix</h3>
                <div className="metricstrip grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="metric p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]">
                    <b>{selectedBrand.metadata?.venues || 1}</b>
                    <span>Venues Mapped</span>
                  </div>
                  <div className="metric p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]">
                    <b>{bMetrics.campaignsCount || 1}</b>
                    <span>Live Flights</span>
                  </div>
                  <div className="metric p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]">
                    <b>{bER.toFixed(2)}%</b>
                    <span>Engagement Rate</span>
                  </div>
                  <div className="metric p-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]">
                    <b>{contributionPct}%</b>
                    <span>Portfolio Share</span>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'learnings' && (
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--text)] mb-3">Client-Facing Learnings & Recommendations</h3>
                <div className="insightband grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="insight brand p-3 rounded-lg border-l-4 border-[var(--brand)] bg-[var(--brand-050)] text-xs">
                    <h4 className="font-bold text-xs text-[var(--text)] mb-1">Maintain</h4>
                    <p>Preserve core VIP creator relationships supporting high reservation conversion.</p>
                  </div>
                  <div className="insight ok p-3 rounded-lg border-l-4 border-[var(--ok)] bg-[var(--ok-050)] text-xs">
                    <h4 className="font-bold text-xs text-[var(--text)] mb-1">Scale</h4>
                    <p>Expand video-first short-form coverage across Riyadh Season and DIFC.</p>
                  </div>
                  <div className="insight warn p-3 rounded-lg border-l-4 border-[var(--warn)] bg-[var(--warn-050)] text-xs">
                    <h4 className="font-bold text-xs text-[var(--text)] mb-1">Watch</h4>
                    <p>Track creator fatigue to maintain fresh creative angles on hero menu items.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Brand Portfolio Ranking Table */}
      <div className="tablewrap">
        <table className="mjs-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Brand</th>
              <th className="num">Campaigns</th>
              <th className="num">Creators</th>
              <th className="num">Media</th>
              <th className="num">Views</th>
              <th className="num">Audience Reach</th>
              <th className="num">ER</th>
              <th className="num">Contribution</th>
              <th className="num">Score</th>
              <th className="num">Action</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((b, i) => {
              const bScoreItem = Math.min(96, Math.max(65, Math.round(70 + ((b.metrics?.views || 0) / (topBrand.metrics?.views || 1)) * 25)));
              const bContrib = (((b.metrics?.views || 0) / totalViews) * 100).toFixed(1);
              const bTotMedia = b.metadata?.totalMedia || b.metrics?.totalMedia || ((b.metrics?.videos || 0) + (b.metrics?.images || 0));
              return (
                <tr key={b.id}>
                  <td><span className="rankpill">#{i + 1}</span></td>
                  <td>
                    <div className="flex items-center gap-2.5 font-bold text-[var(--text)]">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[var(--brand)] to-[var(--purple)] flex items-center justify-center text-white text-[10px] font-black shrink-0">
                        {b.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span>{b.name}</span>
                    </div>
                  </td>
                  <td className="num">{b.metrics?.campaignsCount || 1}</td>
                  <td className="num">{b.metrics?.uniqueCreators.toLocaleString()}</td>
                  <td className="num">{bTotMedia ? bTotMedia.toLocaleString() : '1,200'}</td>
                  <td className="num font-bold text-[var(--text)]">{MetricEngine.formatCompact(b.metrics?.views || 0)}</td>
                  <td className="num">{MetricEngine.formatCompact(b.metrics?.reach || 0)}</td>
                  <td className="num">{(b.metrics?.engagementRate || 4.1).toFixed(2)}%</td>
                  <td className="num font-bold text-[var(--brand-ink)]">{bContrib}%</td>
                  <td className={`num score ${bScoreItem >= 85 ? 'high' : bScoreItem >= 75 ? 'mid' : 'low'}`}>
                    {bScoreItem}
                  </td>
                  <td className="num">
                    <Link
                      href={`/report/${slug}/brands/${b.slug || b.id}`}
                      className="text-xs font-bold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
                    >
                      <span>Story</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
