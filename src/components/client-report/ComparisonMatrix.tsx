'use client';

import React, { useState } from 'react';
import { GitCompare, Trophy, Users, Eye, CheckCircle2, Clock, Video } from 'lucide-react';
import { MetricEngine } from '@/lib/metrics/engine';

interface CampaignComparisonProps {
  campaigns: {
    id: string;
    brandName: string;
    name: string;
    slug: string;
    status: string;
    start_date: string;
    end_date: string;
    metadata: any;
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
    };
  }[];
}

export const ComparisonMatrix: React.FC<CampaignComparisonProps> = ({ campaigns }) => {
  // Select initial 2-3 campaigns
  const [selectedIds, setSelectedIds] = useState<string[]>(
    campaigns.slice(0, Math.min(3, campaigns.length)).map(c => c.id)
  );

  const toggleCampaign = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 2) {
        setSelectedIds(selectedIds.filter(i => i !== id));
      }
    } else {
      if (selectedIds.length < 5) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  const activeCampaigns = campaigns.filter(c => selectedIds.includes(c.id));

  // Determine leaders
  const maxViews = Math.max(...activeCampaigns.map(c => c.metrics.views || 0));
  const maxConfirmations = Math.max(...activeCampaigns.map(c => c.metrics.confirmations || 0));
  const maxVisited = Math.max(...activeCampaigns.map(c => c.metrics.visited || 0));
  const maxRate = Math.max(...activeCampaigns.map(c => c.metrics.confirmationRate || 0));

  return (
    <div className="space-y-8">
      {/* Campaign Selector Pills */}
      <div className="card-luxury p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-[var(--purple)]" />
            <h3 className="text-sm font-heading font-black text-[var(--text)]">Select 2 to 5 Flights to Compare</h3>
          </div>
          <span className="text-xs font-semibold text-[var(--text-3)]">
            {selectedIds.length} Selected (Max 5)
          </span>
        </div>

        <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
          {campaigns.map(c => {
            const isSelected = selectedIds.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => toggleCampaign(c.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--purple)] text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--text-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                <span className="truncate max-w-[200px]">{c.brandName} — {c.name}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Grid Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse bg-[var(--surface)] rounded-2xl overflow-hidden border border-[var(--border)] shadow-xs">
          <thead>
            <tr className="bg-[var(--surface-2)] border-b border-[var(--border)] text-left">
              <th className="p-5 text-xs font-extrabold uppercase text-[var(--text-3)] w-1/4">Metric Category</th>
              {activeCampaigns.map(c => (
                <th key={c.id} className="p-5 text-left border-l border-[var(--border)] min-w-[220px]">
                  <span className="text-[10px] font-extrabold uppercase text-[var(--purple-ink)] bg-[var(--purple-050)] px-2 py-0.5 rounded-md border border-[var(--purple-100)]">
                    {c.brandName}
                  </span>
                  <div className="text-sm font-heading font-black text-[var(--text)] mt-1 line-clamp-2">{c.name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] text-xs">
            {/* Status */}
            <tr>
              <td className="p-5 font-semibold text-[var(--text-2)] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[var(--text-3)]" />
                Activation Status
              </td>
              {activeCampaigns.map(c => (
                <td key={c.id} className="p-5 border-l border-[var(--border)]">
                  <span className="font-semibold px-2.5 py-1 rounded-full bg-[var(--ok-050)] text-[var(--ok)] border border-[var(--ok-100)]">
                    {c.status}
                  </span>
                </td>
              ))}
            </tr>

            {/* Total Estimated Views */}
            <tr className="bg-[var(--purple-050)]/40">
              <td className="p-5 font-heading font-black text-[var(--text)] flex items-center gap-2">
                <Eye className="w-4 h-4 text-[var(--purple)]" />
                Estimated Views
              </td>
              {activeCampaigns.map(c => {
                const isLeader = c.metrics.views > 0 && c.metrics.views === maxViews;
                return (
                  <td key={c.id} className="p-5 border-l border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-heading font-black text-[var(--text)]">
                        {MetricEngine.formatCompact(c.metrics.views)}
                      </span>
                      {isLeader && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--purple)] text-white flex items-center gap-1">
                          <Trophy className="w-2.5 h-2.5 text-amber-300" />
                          Leader
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Target Influencers vs Visited */}
            <tr>
              <td className="p-5 font-semibold text-[var(--text-2)] flex items-center gap-2">
                <Users className="w-4 h-4 text-[var(--text-3)]" />
                Visited / Target
              </td>
              {activeCampaigns.map(c => {
                const isLeader = c.metrics.visited > 0 && c.metrics.visited === maxVisited;
                return (
                  <td key={c.id} className="p-5 font-bold text-[var(--text)] border-l border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <span>{c.metrics.visited} / {c.metrics.targetInfluencers}</span>
                      {isLeader && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--ok-050)] text-[var(--ok)]">
                          Top
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Confirmation Rate */}
            <tr>
              <td className="p-5 font-semibold text-[var(--text-2)] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--ok)]" />
                Confirmation Rate
              </td>
              {activeCampaigns.map(c => {
                const isLeader = c.metrics.confirmationRate > 0 && c.metrics.confirmationRate === maxRate;
                return (
                  <td key={c.id} className="p-5 font-bold text-[var(--text)] border-l border-[var(--border)]">
                    <div className="flex items-center gap-2">
                      <span>{c.metrics.confirmationRate}% ({c.metrics.confirmations})</span>
                      {isLeader && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--ok-050)] text-[var(--ok)]">
                          Highest
                        </span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Total Media Deliverables */}
            <tr>
              <td className="p-5 font-semibold text-[var(--text-2)] flex items-center gap-2">
                <Video className="w-4 h-4 text-[var(--purple)]" />
                Media Deliverables
              </td>
              {activeCampaigns.map(c => (
                <td key={c.id} className="p-5 font-bold text-[var(--text)] border-l border-[var(--border)]">
                  {c.metadata?.totalMedia ? Number(c.metadata.totalMedia).toLocaleString() : `${c.metrics.totalList} items`}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
